namespace SecureChain.Application.DTOs.Response;

public class AuthResponse
{
    public bool Success { get; set; }
    public string Message { get; set; } = string.Empty;
    public string? AccessToken { get; set; }
    public string? RefreshToken { get; set; }
    public DateTime? ExpiresAt { get; set; }
    public UserProfileResponse? User { get; set; }
}

public class UserProfileResponse
{
    public string Id { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public string? Organization { get; set; }
    public bool IsKYCVerified { get; set; }
    public string? WalletAddress { get; set; }
    public DateTime CreatedAt { get; set; }
}
