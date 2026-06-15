using SecureChain.Domain.Enums;

namespace SecureChain.Domain.Entities;

public class AuditLog : BaseEntity
{
    public AuditAction Action { get; set; }
    public string Description { get; set; } = string.Empty;
    public string? IpAddress { get; set; }
    public string? UserAgent { get; set; }
    public string? AdditionalData { get; set; }

    public string ActorId { get; set; } = string.Empty;
    public ApplicationUser Actor { get; set; } = null!;

    public Guid? DocumentId { get; set; }
    public Document? Document { get; set; }
}
