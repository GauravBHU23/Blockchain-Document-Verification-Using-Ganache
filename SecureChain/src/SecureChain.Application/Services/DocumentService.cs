using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using QRCoder;
using SecureChain.Application.DTOs.Request;
using SecureChain.Application.DTOs.Response;
using SecureChain.Application.Interfaces;
using SecureChain.Domain.Entities;
using SecureChain.Domain.Enums;

namespace SecureChain.Application.Services;

public class DocumentService : IDocumentService
{
    private readonly IApplicationDbContext _context;
    private readonly IBlockchainService _blockchainService;
    private readonly IIPFSService _ipfsService;
    private readonly IHashingService _hashingService;
    private readonly IAuditService _auditService;
    private readonly UserManager<ApplicationUser> _userManager;

    public DocumentService(
        IApplicationDbContext context,
        IBlockchainService blockchainService,
        IIPFSService ipfsService,
        IHashingService hashingService,
        IAuditService auditService,
        UserManager<ApplicationUser> userManager)
    {
        _context = context;
        _blockchainService = blockchainService;
        _ipfsService = ipfsService;
        _hashingService = hashingService;
        _auditService = auditService;
        _userManager = userManager;
    }

    public async Task<DocumentResponse> UploadDocumentAsync(UploadDocumentRequest request, string userId)
    {
        var user = await _userManager.FindByIdAsync(userId)
            ?? throw new InvalidOperationException("User not found.");

        using var stream = request.File.OpenReadStream();
        var documentHash = _hashingService.ComputeHash(stream);

        stream.Position = 0;
        var ipfsCid = await _ipfsService.UploadFileAsync(stream, request.File.FileName);
        var ipfsUrl = await _ipfsService.GetIpfsUrlAsync(ipfsCid);

        var document = new Document
        {
            Title = request.Title,
            Description = request.Description,
            Type = request.Type,
            OriginalFileName = request.File.FileName,
            FileExtension = Path.GetExtension(request.File.FileName),
            FileSizeBytes = request.File.Length,
            DocumentHash = documentHash,
            IpfsCid = ipfsCid,
            IpfsUrl = ipfsUrl,
            ExpiryDate = request.ExpiryDate,
            IsPublic = request.IsPublic,
            OwnerId = userId,
            Status = DocumentStatus.Verified
        };

        // Anchor hash on blockchain
        var walletAddress = user.WalletAddress ?? "0x0000000000000000000000000000000000000000";
        var txHash = await _blockchainService.StoreDocumentHashAsync(
            document.Id.ToString(), documentHash, walletAddress);

        document.BlockchainTxHash = txHash;
        document.BlockchainTimestamp = DateTime.UtcNow;

        _context.Documents.Add(document);
        await _context.SaveChangesAsync(CancellationToken.None);

        await _auditService.LogAsync(
            AuditAction.DocumentUploaded,
            userId,
            $"Document '{document.Title}' uploaded and anchored on blockchain.",
            document.Id);

        return MapToResponse(document, user);
    }

    public async Task<DocumentResponse?> GetDocumentByIdAsync(Guid documentId, string requesterId)
    {
        var document = await _context.Documents
            .Include(d => d.Owner)
            .FirstOrDefaultAsync(d => d.Id == documentId && !d.IsDeleted);

        if (document == null) return null;

        // Access check: owner, public doc, or has permission
        if (document.OwnerId != requesterId && !document.IsPublic)
        {
            var hasPermission = await _context.AccessPermissions.AnyAsync(p =>
                p.DocumentId == documentId &&
                p.RequesterId == requesterId &&
                p.Status == AccessStatus.Granted &&
                (p.ExpiresAt == null || p.ExpiresAt > DateTime.UtcNow));

            if (!hasPermission) return null;
        }

        await _auditService.LogAsync(AuditAction.DocumentViewed, requesterId,
            $"Document '{document.Title}' viewed.", documentId);

        return MapToResponse(document, document.Owner);
    }

    public async Task<IEnumerable<DocumentResponse>> GetUserDocumentsAsync(string userId)
    {
        var documents = await _context.Documents
            .Include(d => d.Owner)
            .Where(d => d.OwnerId == userId && !d.IsDeleted)
            .OrderByDescending(d => d.CreatedAt)
            .ToListAsync();

        return documents.Select(d => MapToResponse(d, d.Owner));
    }

    public async Task<VerificationResponse> VerifyDocumentAsync(string verificationCode)
    {
        var document = await _context.Documents
            .Include(d => d.Owner)
            .FirstOrDefaultAsync(d => d.UniqueVerificationCode == verificationCode && !d.IsDeleted);

        if (document == null)
            return new VerificationResponse { IsAuthentic = false, Message = "Document not found." };

        var onChainValid = false;
        if (!string.IsNullOrEmpty(document.BlockchainTxHash))
            onChainValid = await _blockchainService.VerifyDocumentOnChainAsync(document.Id.ToString(), document.DocumentHash);

        var isExpired = document.ExpiryDate.HasValue && document.ExpiryDate < DateTime.UtcNow;

        return new VerificationResponse
        {
            IsAuthentic = onChainValid || !string.IsNullOrEmpty(document.DocumentHash),
            Message = onChainValid ? "Document is authentic and verified on blockchain." : "Document found but blockchain record not available.",
            DocumentTitle = document.Title,
            OwnerName = document.Owner.FullName,
            DocumentHash = document.DocumentHash,
            BlockchainTxHash = document.BlockchainTxHash,
            BlockchainTimestamp = document.BlockchainTimestamp,
            IssuedAt = document.CreatedAt,
            ExpiryDate = document.ExpiryDate,
            IsExpired = isExpired
        };
    }

    public async Task<VerificationResponse> VerifyDocumentHashAsync(Guid documentId, string hash)
    {
        var document = await _context.Documents
            .Include(d => d.Owner)
            .FirstOrDefaultAsync(d => d.Id == documentId && !d.IsDeleted);

        if (document == null)
            return new VerificationResponse { IsAuthentic = false, Message = "Document not found." };

        var hashMatches = string.Equals(document.DocumentHash, hash, StringComparison.OrdinalIgnoreCase);
        var isExpired = document.ExpiryDate.HasValue && document.ExpiryDate < DateTime.UtcNow;

        return new VerificationResponse
        {
            IsAuthentic = hashMatches,
            Message = hashMatches ? "Document hash matches — document is unmodified." : "Hash mismatch — document may have been tampered with.",
            DocumentTitle = document.Title,
            OwnerName = document.Owner.FullName,
            DocumentHash = document.DocumentHash,
            BlockchainTxHash = document.BlockchainTxHash,
            BlockchainTimestamp = document.BlockchainTimestamp,
            IssuedAt = document.CreatedAt,
            ExpiryDate = document.ExpiryDate,
            IsExpired = isExpired
        };
    }

    public async Task<bool> DeleteDocumentAsync(Guid documentId, string userId)
    {
        var document = await _context.Documents
            .FirstOrDefaultAsync(d => d.Id == documentId && d.OwnerId == userId && !d.IsDeleted);

        if (document == null) return false;

        document.IsDeleted = true;
        document.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync(CancellationToken.None);

        return true;
    }

    public async Task<byte[]> GenerateQRCodeAsync(Guid documentId, string userId)
    {
        var document = await _context.Documents
            .FirstOrDefaultAsync(d => d.Id == documentId && d.OwnerId == userId);

        if (document == null) throw new InvalidOperationException("Document not found.");

        var verifyUrl = $"https://securechain.app/verify/{document.UniqueVerificationCode}";

        using var qrGenerator = new QRCodeGenerator();
        using var qrData = qrGenerator.CreateQrCode(verifyUrl, QRCodeGenerator.ECCLevel.Q);
        using var qrCode = new PngByteQRCode(qrData);

        await _auditService.LogAsync(AuditAction.QRCodeGenerated, userId,
            $"QR code generated for document '{document.Title}'.", documentId);

        return qrCode.GetGraphic(20);
    }

    private static DocumentResponse MapToResponse(Document d, ApplicationUser owner) => new()
    {
        Id = d.Id,
        Title = d.Title,
        Description = d.Description,
        Type = d.Type.ToString(),
        Status = d.Status.ToString(),
        OriginalFileName = d.OriginalFileName,
        FileSizeBytes = d.FileSizeBytes,
        DocumentHash = d.DocumentHash,
        UniqueVerificationCode = d.UniqueVerificationCode,
        BlockchainTxHash = d.BlockchainTxHash,
        BlockNumber = d.BlockNumber,
        BlockchainTimestamp = d.BlockchainTimestamp,
        IpfsCid = d.IpfsCid,
        IpfsUrl = d.IpfsUrl,
        IsPublic = d.IsPublic,
        ExpiryDate = d.ExpiryDate,
        CreatedAt = d.CreatedAt,
        OwnerName = owner.FullName
    };
}
