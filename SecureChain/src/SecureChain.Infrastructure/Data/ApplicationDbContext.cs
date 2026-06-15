using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using SecureChain.Application.Interfaces;
using SecureChain.Domain.Entities;

namespace SecureChain.Infrastructure.Data;

public class ApplicationDbContext : IdentityDbContext<ApplicationUser>, IApplicationDbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options) { }

    public DbSet<Document> Documents => Set<Document>();
    public DbSet<AccessPermission> AccessPermissions => Set<AccessPermission>();
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        builder.Entity<Document>(e =>
        {
            e.HasKey(d => d.Id);
            e.Property(d => d.Title).IsRequired().HasMaxLength(200);
            e.Property(d => d.DocumentHash).IsRequired().HasMaxLength(128);
            e.Property(d => d.UniqueVerificationCode).IsRequired().HasMaxLength(32);
            e.HasIndex(d => d.UniqueVerificationCode).IsUnique();
            e.HasIndex(d => d.DocumentHash);
            e.HasOne(d => d.Owner)
                .WithMany(u => u.Documents)
                .HasForeignKey(d => d.OwnerId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        builder.Entity<AccessPermission>(e =>
        {
            e.HasKey(p => p.Id);
            e.HasOne(p => p.Document)
                .WithMany(d => d.AccessPermissions)
                .HasForeignKey(p => p.DocumentId)
                .OnDelete(DeleteBehavior.Cascade);
            e.HasOne(p => p.Owner)
                .WithMany(u => u.GrantedPermissions)
                .HasForeignKey(p => p.OwnerId)
                .OnDelete(DeleteBehavior.Restrict);
            e.HasOne(p => p.Requester)
                .WithMany(u => u.ReceivedPermissions)
                .HasForeignKey(p => p.RequesterId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        builder.Entity<AuditLog>(e =>
        {
            e.HasKey(a => a.Id);
            e.HasOne(a => a.Actor)
                .WithMany(u => u.AuditLogs)
                .HasForeignKey(a => a.ActorId)
                .OnDelete(DeleteBehavior.Restrict);
            e.HasOne(a => a.Document)
                .WithMany(d => d.AuditLogs)
                .HasForeignKey(a => a.DocumentId)
                .OnDelete(DeleteBehavior.SetNull);
        });
    }
}
