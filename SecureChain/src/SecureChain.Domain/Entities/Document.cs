using SecureChain.Domain.Enums;

namespace SecureChain.Domain.Entities;

public class Document : BaseEntity
{
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DocumentType Type { get; set; }
    public DocumentStatus Status { get; set; } = DocumentStatus.Pending;

    public string OriginalFileName { get; set; } = string.Empty;
    public string FileExtension { get; set; } = string.Empty;
    public long FileSizeBytes { get; set; }

    // Cryptographic integrity
    public string DocumentHash { get; set; } = string.Empty;
    public string HashAlgorithm { get; set; } = "SHA256";

    // Blockchain anchor
    public string? BlockchainTxHash { get; set; }
    public string? BlockNumber { get; set; }
    public string? SmartContractAddress { get; set; }
    public DateTime? BlockchainTimestamp { get; set; }

    // IPFS decentralized storage
    public string? IpfsCid { get; set; }
    public string? IpfsUrl { get; set; }

    // QR code for quick verification
    public string? QRCodeData { get; set; }
    public string UniqueVerificationCode { get; set; } = Guid.NewGuid().ToString("N")[..12].ToUpper();

    // Expiry
    public DateTime? ExpiryDate { get; set; }
    public bool IsPublic { get; set; } = false;

    // Foreign key
    public string OwnerId { get; set; } = string.Empty;
    public ApplicationUser Owner { get; set; } = null!;

    public ICollection<AccessPermission> AccessPermissions { get; set; } = new List<AccessPermission>();
    public ICollection<AuditLog> AuditLogs { get; set; } = new List<AuditLog>();
}
