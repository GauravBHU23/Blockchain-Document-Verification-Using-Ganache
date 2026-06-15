using SecureChain.Application.DTOs.Request;
using SecureChain.Application.DTOs.Response;

namespace SecureChain.Application.Interfaces;

public interface IDocumentService
{
    Task<DocumentResponse> UploadDocumentAsync(UploadDocumentRequest request, string userId);
    Task<DocumentResponse?> GetDocumentByIdAsync(Guid documentId, string requesterId);
    Task<IEnumerable<DocumentResponse>> GetUserDocumentsAsync(string userId);
    Task<VerificationResponse> VerifyDocumentAsync(string verificationCode);
    Task<VerificationResponse> VerifyDocumentHashAsync(Guid documentId, string hash);
    Task<bool> DeleteDocumentAsync(Guid documentId, string userId);
    Task<byte[]> GenerateQRCodeAsync(Guid documentId, string userId);
}
