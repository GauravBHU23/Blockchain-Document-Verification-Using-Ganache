using Microsoft.AspNetCore.Mvc;
using SecureChain.Application.DTOs.Response;
using SecureChain.Application.Interfaces;

namespace SecureChain.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Produces("application/json")]
public class VerificationController : ControllerBase
{
    private readonly IDocumentService _documentService;

    public VerificationController(IDocumentService documentService)
    {
        _documentService = documentService;
    }

    /// <summary>
    /// Public endpoint — verify document by its unique verification code (from QR scan).
    /// No authentication required so that third parties can verify.
    /// </summary>
    [HttpGet("code/{code}")]
    [ProducesResponseType(typeof(ApiResponse<VerificationResponse>), 200)]
    public async Task<IActionResult> VerifyByCode(string code)
    {
        var result = await _documentService.VerifyDocumentAsync(code);
        return Ok(ApiResponse<VerificationResponse>.Ok(result));
    }

    /// <summary>
    /// Verify document integrity by comparing a user-supplied hash against the stored hash
    /// and the blockchain record.
    /// </summary>
    [HttpPost("{id:guid}/hash")]
    [ProducesResponseType(typeof(ApiResponse<VerificationResponse>), 200)]
    public async Task<IActionResult> VerifyByHash(Guid id, [FromBody] string hash)
    {
        var result = await _documentService.VerifyDocumentHashAsync(id, hash);
        return Ok(ApiResponse<VerificationResponse>.Ok(result));
    }
}
