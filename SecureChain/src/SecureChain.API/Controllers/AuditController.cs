using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SecureChain.Application.DTOs.Response;
using SecureChain.Application.Interfaces;
using System.Security.Claims;

namespace SecureChain.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
[Produces("application/json")]
public class AuditController : ControllerBase
{
    private readonly IAuditService _auditService;

    public AuditController(IAuditService auditService)
    {
        _auditService = auditService;
    }

    /// <summary>Get immutable audit trail for a specific document.</summary>
    [HttpGet("document/{documentId:guid}")]
    public async Task<IActionResult> GetDocumentAudit(Guid documentId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        var logs = await _auditService.GetDocumentAuditTrailAsync(documentId, userId);
        return Ok(ApiResponse<IEnumerable<AuditLogResponse>>.Ok(logs));
    }

    /// <summary>Get my personal activity log.</summary>
    [HttpGet("my-activity")]
    public async Task<IActionResult> GetMyActivity()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        var logs = await _auditService.GetUserActivityAsync(userId);
        return Ok(ApiResponse<IEnumerable<AuditLogResponse>>.Ok(logs));
    }
}
