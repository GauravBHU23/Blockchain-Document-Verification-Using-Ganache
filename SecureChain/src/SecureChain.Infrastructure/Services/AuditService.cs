using Microsoft.EntityFrameworkCore;
using SecureChain.Application.DTOs.Response;
using SecureChain.Application.Interfaces;
using SecureChain.Domain.Entities;
using SecureChain.Domain.Enums;

namespace SecureChain.Infrastructure.Services;

public class AuditService : IAuditService
{
    private readonly IApplicationDbContext _context;

    public AuditService(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task LogAsync(AuditAction action, string actorId, string description,
        Guid? documentId = null, string? ipAddress = null, string? userAgent = null, string? additionalData = null)
    {
        var log = new AuditLog
        {
            Action = action,
            ActorId = actorId,
            Description = description,
            DocumentId = documentId,
            IpAddress = ipAddress,
            UserAgent = userAgent,
            AdditionalData = additionalData
        };

        _context.AuditLogs.Add(log);
        await _context.SaveChangesAsync(CancellationToken.None);
    }

    public async Task<IEnumerable<AuditLogResponse>> GetDocumentAuditTrailAsync(Guid documentId, string requesterId)
    {
        var logs = await _context.AuditLogs
            .Include(l => l.Actor)
            .Where(l => l.DocumentId == documentId)
            .OrderByDescending(l => l.CreatedAt)
            .ToListAsync();

        return logs.Select(l => new AuditLogResponse
        {
            Id = l.Id,
            Action = l.Action.ToString(),
            Description = l.Description,
            ActorName = l.Actor.FullName,
            IpAddress = l.IpAddress,
            Timestamp = l.CreatedAt
        });
    }

    public async Task<IEnumerable<AuditLogResponse>> GetUserActivityAsync(string userId)
    {
        var logs = await _context.AuditLogs
            .Include(l => l.Actor)
            .Where(l => l.ActorId == userId)
            .OrderByDescending(l => l.CreatedAt)
            .Take(100)
            .ToListAsync();

        return logs.Select(l => new AuditLogResponse
        {
            Id = l.Id,
            Action = l.Action.ToString(),
            Description = l.Description,
            ActorName = l.Actor.FullName,
            IpAddress = l.IpAddress,
            Timestamp = l.CreatedAt
        });
    }
}
