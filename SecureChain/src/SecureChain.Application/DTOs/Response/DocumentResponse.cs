using SecureChain.Domain.Enums;

namespace SecureChain.Application.DTOs.Response;

public class DocumentResponse
{
    public Guid Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string OriginalFileName { get; set; } = string.Empty;
    public long FileSizeBytes { get; set; }
    public string DocumentHash { get; set; } = string.Empty;
    public string UniqueVerificationCode { get; set; } = string.Empty;

    // Blockchain info
    public string? BlockchainTxHash { get; set; }
    public string? BlockNumber { get; set; }
    public DateTime? BlockchainTimestamp { get; set; }

    // IPFS info
    public string? IpfsCid { get; set; }
    public string? IpfsUrl { get; set; }

    public bool IsPublic { get; set; }
    public DateTime? ExpiryDate { get; set; }
    public DateTime CreatedAt { get; set; }
    public string OwnerName { get; set; } = string.Empty;
}

public class VerificationResponse
{
    public bool IsAuthentic { get; set; }
    public string Message { get; set; } = string.Empty;
    public string? DocumentTitle { get; set; }
    public string? OwnerName { get; set; }
    public string? DocumentHash { get; set; }
    public string? BlockchainTxHash { get; set; }
    public DateTime? BlockchainTimestamp { get; set; }
    public DateTime? IssuedAt { get; set; }
    public DateTime? ExpiryDate { get; set; }
    public bool IsExpired { get; set; }
}

public class AccessPermissionResponse
{
    public Guid Id { get; set; }
    public Guid DocumentId { get; set; }
    public string DocumentTitle { get; set; } = string.Empty;
    public string RequesterName { get; set; } = string.Empty;
    public string RequesterOrganization { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string? RequestReason { get; set; }
    public DateTime? GrantedAt { get; set; }
    public DateTime? ExpiresAt { get; set; }
    public string? BlockchainTxHash { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class AuditLogResponse
{
    public Guid Id { get; set; }
    public string Action { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string ActorName { get; set; } = string.Empty;
    public string? IpAddress { get; set; }
    public DateTime Timestamp { get; set; }
}
