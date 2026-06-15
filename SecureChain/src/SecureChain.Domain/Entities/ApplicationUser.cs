using Microsoft.AspNetCore.Identity;
using SecureChain.Domain.Enums;

namespace SecureChain.Domain.Entities;

public class ApplicationUser : IdentityUser
{
    public string FullName { get; set; } = string.Empty;
    public string? Organization { get; set; }
    public UserRole Role { get; set; } = UserRole.Individual;
    public string? WalletAddress { get; set; }
    public bool IsKYCVerified { get; set; } = false;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }

    public ICollection<Document> Documents { get; set; } = new List<Document>();
    public ICollection<AccessPermission> GrantedPermissions { get; set; } = new List<AccessPermission>();
    public ICollection<AccessPermission> ReceivedPermissions { get; set; } = new List<AccessPermission>();
    public ICollection<AuditLog> AuditLogs { get; set; } = new List<AuditLog>();
}
