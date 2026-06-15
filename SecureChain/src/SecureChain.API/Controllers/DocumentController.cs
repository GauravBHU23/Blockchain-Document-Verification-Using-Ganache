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
public class DocumentController : ControllerBase
{
    private readonly IDocumentService _documentService;

    public DocumentController(IDocumentService documentService)
    {
        _documentService = documentService;
    }

    /// <summary>Upload a document — hash it, store on IPFS, anchor on blockchain.</summary>
    [HttpPost("upload")]
    [RequestSizeLimit(50 * 1024 * 1024)]
    [ProducesResponseType(typeof(ApiResponse<DocumentResponse>), 201)]
    public async Task<IActionResult> Upload([FromForm] UploadDocumentRequest request)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        var result = await _documentService.UploadDocumentAsync(request, userId);
        return CreatedAtAction(nameof(GetById), new { id = result.Id },
            ApiResponse<DocumentResponse>.Ok(result, "Document uploaded and anchored on blockchain."));
    }

    /// <summary>Get a document by ID (owner or permitted requester only).</summary>
    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(ApiResponse<DocumentResponse>), 200)]
    [ProducesResponseType(404)]
    public async Task<IActionResult> GetById(Guid id)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        var result = await _documentService.GetDocumentByIdAsync(id, userId);

        return result == null
            ? NotFound(ApiResponse<DocumentResponse>.Fail("Document not found or access denied."))
            : Ok(ApiResponse<DocumentResponse>.Ok(result));
    }

    /// <summary>List all documents belonging to the authenticated user.</summary>
    [HttpGet("my")]
    [ProducesResponseType(typeof(ApiResponse<IEnumerable<DocumentResponse>>), 200)]
    public async Task<IActionResult> GetMyDocuments()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        var docs = await _documentService.GetUserDocumentsAsync(userId);
        return Ok(ApiResponse<IEnumerable<DocumentResponse>>.Ok(docs));
    }

    /// <summary>Delete a document (soft delete).</summary>
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        var result = await _documentService.DeleteDocumentAsync(id, userId);

        return result
            ? Ok(ApiResponse<bool>.Ok(true, "Document deleted."))
            : NotFound(ApiResponse<bool>.Fail("Document not found."));
    }

    /// <summary>Generate a QR code PNG for quick document verification.</summary>
    [HttpGet("{id:guid}/qrcode")]
    public async Task<IActionResult> GetQrCode(Guid id)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        var png = await _documentService.GenerateQRCodeAsync(id, userId);
        return File(png, "image/png", $"qr-{id}.png");
    }
}
