using SecureChain.Application.DTOs.Request;
using SecureChain.Application.DTOs.Response;

namespace SecureChain.Application.Interfaces;

public interface IAccessPermissionService
{
    Task<AccessPermissionResponse> RequestAccessAsync(AccessRequest request, string requesterId);
    Task<AccessPermissionResponse> GrantAccessAsync(Guid permissionId, string ownerId);
    Task<AccessPermissionResponse> RevokeAccessAsync(Guid permissionId, string ownerId);
    Task<IEnumerable<AccessPermissionResponse>> GetPendingRequestsAsync(string ownerId);
    Task<IEnumerable<AccessPermissionResponse>> GetMyAccessRequestsAsync(string requesterId);
    Task<bool> HasAccessAsync(Guid documentId, string requesterId);
}
