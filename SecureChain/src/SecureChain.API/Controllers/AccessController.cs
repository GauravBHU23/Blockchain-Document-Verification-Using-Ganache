using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SecureChain.Application.DTOs.Request;
using SecureChain.Application.DTOs.Response;
using SecureChain.Application.Interfaces;
using System.Security.Claims;

namespace SecureChain.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
[Produces("application/json")]
public class AccessController : ControllerBase
{
    private readonly IAccessPermissionService _accessService;

    public AccessController(IAccessPermissionService accessService)
    {
        _accessService = accessService;
    }

    /// <summary>Request access to a document.</summary>
    [HttpPost("request")]
    public async Task<IActionResult> RequestAccess([FromBody] AccessRequest request)
    {
        var requesterId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        var result = await _accessService.RequestAccessAsync(request, requesterId);
        return Ok(ApiResponse<AccessPermissionResponse>.Ok(result, "Access request submitted."));
    }

    /// <summary>Grant a pending access request (document owner only).</summary>
    [HttpPost("{permissionId:guid}/grant")]
    public async Task<IActionResult> Grant(Guid permissionId)
    {
        var ownerId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        var result = await _accessService.GrantAccessAsync(permissionId, ownerId);
        return Ok(ApiResponse<AccessPermissionResponse>.Ok(result, "Access granted and recorded on blockchain."));
    }

    /// <summary>Revoke a previously granted permission.</summary>
    [HttpPost("{permissionId:guid}/revoke")]
    public async Task<IActionResult> Revoke(Guid permissionId)
    {
        var ownerId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        var result = await _accessService.RevokeAccessAsync(permissionId, ownerId);
        return Ok(ApiResponse<AccessPermissionResponse>.Ok(result, "Access revoked."));
    }

    /// <summary>List pending access requests for documents I own.</summary>
    [HttpGet("pending")]
    public async Task<IActionResult> GetPendingRequests()
    {
        var ownerId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        var results = await _accessService.GetPendingRequestsAsync(ownerId);
        return Ok(ApiResponse<IEnumerable<AccessPermissionResponse>>.Ok(results));
    }

    /// <summary>List my own outgoing access requests.</summary>
    [HttpGet("my-requests")]
    public async Task<IActionResult> GetMyRequests()
    {
        var requesterId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        var results = await _accessService.GetMyAccessRequestsAsync(requesterId);
        return Ok(ApiResponse<IEnumerable<AccessPermissionResponse>>.Ok(results));
    }
}
