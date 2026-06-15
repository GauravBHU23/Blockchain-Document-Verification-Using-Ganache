using SecureChain.Application.DTOs.Response;
using SecureChain.Domain.Enums;

namespace SecureChain.Application.Interfaces;

public interface IAuditService
{
    Task LogAsync(AuditAction action, string actorId, string description, Guid? documentId = null, string? ipAddress = null, string? userAgent = null, string? additionalData = null);
    Task<IEnumerable<AuditLogResponse>> GetDocumentAuditTrailAsync(Guid documentId, string requesterId);
    Task<IEnumerable<AuditLogResponse>> GetUserActivityAsync(string userId);
}
