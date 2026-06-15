using SecureChain.Domain.Enums;

namespace SecureChain.Domain.Entities;

public class AccessPermission : BaseEntity
{
    public Guid DocumentId { get; set; }
    public Document Document { get; set; } = null!;

    // Owner who grants/revokes
    public string OwnerId { get; set; } = string.Empty;
    public ApplicationUser Owner { get; set; } = null!;

    // Company / entity requesting access
    public string RequesterId { get; set; } = string.Empty;
    public ApplicationUser Requester { get; set; } = null!;

    public AccessStatus Status { get; set; } = AccessStatus.Pending;
    public string? RequestReason { get; set; }
    public DateTime? GrantedAt { get; set; }
    public DateTime? RevokedAt { get; set; }
    public DateTime? ExpiresAt { get; set; }

    // Blockchain record of permission grant
    public string? BlockchainTxHash { get; set; }
}
