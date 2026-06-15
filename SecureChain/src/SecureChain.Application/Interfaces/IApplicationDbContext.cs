using Microsoft.EntityFrameworkCore;
using SecureChain.Domain.Entities;

namespace SecureChain.Application.Interfaces;

public interface IApplicationDbContext
{
    DbSet<Document> Documents { get; }
    DbSet<AccessPermission> AccessPermissions { get; }
    DbSet<AuditLog> AuditLogs { get; }

    Task<int> SaveChangesAsync(CancellationToken cancellationToken);
}
