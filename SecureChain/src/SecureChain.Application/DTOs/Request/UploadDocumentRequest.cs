using Microsoft.AspNetCore.Http;
using SecureChain.Domain.Enums;

namespace SecureChain.Application.DTOs.Request;

public class UploadDocumentRequest
{
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DocumentType Type { get; set; }
    public IFormFile File { get; set; } = null!;
    public DateTime? ExpiryDate { get; set; }
    public bool IsPublic { get; set; } = false;
}

public class AccessRequest
{
    public Guid DocumentId { get; set; }
    public string RequestReason { get; set; } = string.Empty;
    public DateTime? ExpiresAt { get; set; }
}
