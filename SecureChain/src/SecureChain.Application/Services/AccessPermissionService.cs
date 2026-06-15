using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using SecureChain.Application.DTOs.Request;
using SecureChain.Application.DTOs.Response;
using SecureChain.Application.Interfaces;
using SecureChain.Domain.Entities;
using SecureChain.Domain.Enums;

namespace SecureChain.Application.Services;

public class AccessPermissionService : IAccessPermissionService
{
    private readonly IApplicationDbContext _context;
    private readonly IBlockchainService _blockchainService;
    private readonly IAuditService _auditService;
    private readonly UserManager<ApplicationUser> _userManager;

    public AccessPermissionService(
        IApplicationDbContext context,
        IBlockchainService blockchainService,
        IAuditService auditService,
        UserManager<ApplicationUser> userManager)
    {
        _context = context;
        _blockchainService = blockchainService;
        _auditService = auditService;
        _userManager = userManager;
    }

    public async Task<AccessPermissionResponse> RequestAccessAsync(AccessRequest request, string requesterId)
    {
        var document = await _context.Documents
            .FirstOrDefaultAsync(d => d.Id == request.DocumentId && !d.IsDeleted)
            ?? throw new InvalidOperationException("Document not found.");

        var existing = await _context.AccessPermissions.FirstOrDefaultAsync(p =>
            p.DocumentId == request.DocumentId &&
            p.RequesterId == requesterId &&
            p.Status == AccessStatus.Pending);

        if (existing != null)
            throw new InvalidOperationException("Access request already pending.");

        var permission = new AccessPermission
        {
            DocumentId = request.DocumentId,
            OwnerId = document.OwnerId,
            RequesterId = requesterId,
            RequestReason = request.RequestReason,
            ExpiresAt = request.ExpiresAt,
            Status = AccessStatus.Pending
        };

        _context.AccessPermissions.Add(permission);
        await _context.SaveChangesAsync(CancellationToken.None);

        return await BuildResponse(permission);
    }

    public async Task<AccessPermissionResponse> GrantAccessAsync(Guid permissionId, string ownerId)
    {
        var permission = await _context.AccessPermissions
            .Include(p => p.Document)
            .Include(p => p.Requester)
            .FirstOrDefaultAsync(p => p.Id == permissionId && p.OwnerId == ownerId)
            ?? throw new InvalidOperationException("Permission request not found.");

        permission.Status = AccessStatus.Granted;
        permission.GrantedAt = DateTime.UtcNow;

        var owner = await _userManager.FindByIdAsync(ownerId);
        var requester = permission.Requester;

        var ownerWallet = owner?.WalletAddress ?? "0x0000000000000000000000000000000000000000";
        var requesterWallet = requester.WalletAddress ?? "0x0000000000000000000000000000000000000000";

        var txHash = await _blockchainService.GrantAccessOnChainAsync(
            permission.DocumentId.ToString(), requesterWallet, ownerWallet);
        permission.BlockchainTxHash = txHash;

        await _context.SaveChangesAsync(CancellationToken.None);

        await _auditService.LogAsync(AuditAction.AccessGranted, ownerId,
            $"Access granted to {requester.FullName} for document.", permission.DocumentId);

        return await BuildResponse(permission);
    }

    public async Task<AccessPermissionResponse> RevokeAccessAsync(Guid permissionId, string ownerId)
    {
        var permission = await _context.AccessPermissions
            .Include(p => p.Requester)
            .FirstOrDefaultAsync(p => p.Id == permissionId && p.OwnerId == ownerId)
            ?? throw new InvalidOperationException("Permission not found.");

        permission.Status = AccessStatus.Revoked;
        permission.RevokedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync(CancellationToken.None);

        await _auditService.LogAsync(AuditAction.AccessRevoked, ownerId,
            $"Access revoked from {permission.Requester.FullName}.", permission.DocumentId);

        return await BuildResponse(permission);
    }

    public async Task<IEnumerable<AccessPermissionResponse>> GetPendingRequestsAsync(string ownerId)
    {
        var permissions = await _context.AccessPermissions
            .Include(p => p.Document)
            .Include(p => p.Requester)
            .Where(p => p.OwnerId == ownerId && p.Status == AccessStatus.Pending)
            .OrderByDescending(p => p.CreatedAt)
            .ToListAsync();

        var tasks = permissions.Select(BuildResponse);
        return await Task.WhenAll(tasks);
    }

    public async Task<IEnumerable<AccessPermissionResponse>> GetMyAccessRequestsAsync(string requesterId)
    {
        var permissions = await _context.AccessPermissions
            .Include(p => p.Document)
            .Include(p => p.Requester)
            .Where(p => p.RequesterId == requesterId)
            .OrderByDescending(p => p.CreatedAt)
            .ToListAsync();

        var tasks = permissions.Select(BuildResponse);
        return await Task.WhenAll(tasks);
    }

    public async Task<bool> HasAccessAsync(Guid documentId, string requesterId)
    {
        return await _context.AccessPermissions.AnyAsync(p =>
            p.DocumentId == documentId &&
            p.RequesterId == requesterId &&
            p.Status == AccessStatus.Granted &&
            (p.ExpiresAt == null || p.ExpiresAt > DateTime.UtcNow));
    }

    private async Task<AccessPermissionResponse> BuildResponse(AccessPermission p)
    {
        var document = p.Document ?? await _context.Documents.FindAsync(p.DocumentId);
        var requester = p.Requester ?? await _userManager.FindByIdAsync(p.RequesterId);

        return new AccessPermissionResponse
        {
            Id = p.Id,
            DocumentId = p.DocumentId,
            DocumentTitle = document?.Title ?? string.Empty,
            RequesterName = requester?.FullName ?? string.Empty,
            RequesterOrganization = requester?.Organization ?? string.Empty,
            Status = p.Status.ToString(),
            RequestReason = p.RequestReason,
            GrantedAt = p.GrantedAt,
            ExpiresAt = p.ExpiresAt,
            BlockchainTxHash = p.BlockchainTxHash,
            CreatedAt = p.CreatedAt
        };
    }
}
