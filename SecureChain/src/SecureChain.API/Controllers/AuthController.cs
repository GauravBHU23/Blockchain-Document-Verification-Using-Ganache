using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using SecureChain.Application.DTOs.Request;
using SecureChain.Application.DTOs.Response;
using SecureChain.Application.Interfaces;
using System.Security.Claims;

namespace SecureChain.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Produces("application/json")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    /// <summary>Register a new user or company account.</summary>
    [HttpPost("register")]
    [EnableRateLimiting("auth")]
    [ProducesResponseType(typeof(ApiResponse<AuthResponse>), 200)]
    [ProducesResponseType(typeof(ApiResponse<object>), 400)]
    public async Task<IActionResult> Register([FromBody] RegisterRequest request)
    {
        var result = await _authService.RegisterAsync(request);
        if (!result.Success)
            return BadRequest(ApiResponse<AuthResponse>.Fail(result.Message));

        return Ok(ApiResponse<AuthResponse>.Ok(result, result.Message));
    }

    /// <summary>Login and receive JWT access token.</summary>
    [HttpPost("login")]
    [EnableRateLimiting("auth")]
    [ProducesResponseType(typeof(ApiResponse<AuthResponse>), 200)]
    [ProducesResponseType(typeof(ApiResponse<object>), 401)]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        var result = await _authService.LoginAsync(request);
        if (!result.Success)
            return Unauthorized(ApiResponse<AuthResponse>.Fail(result.Message));

        return Ok(ApiResponse<AuthResponse>.Ok(result));
    }

    /// <summary>Refresh JWT token.</summary>
    [HttpPost("refresh")]
    public async Task<IActionResult> Refresh([FromBody] string refreshToken)
    {
        var result = await _authService.RefreshTokenAsync(refreshToken);
        if (!result.Success)
            return Unauthorized(ApiResponse<AuthResponse>.Fail(result.Message));

        return Ok(ApiResponse<AuthResponse>.Ok(result));
    }

    /// <summary>Change password.</summary>
    [HttpPost("change-password")]
    [Authorize]
    public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequest request)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        var result = await _authService.ChangePasswordAsync(userId, request);

        return result
            ? Ok(ApiResponse<bool>.Ok(true, "Password changed successfully."))
            : BadRequest(ApiResponse<bool>.Fail("Password change failed."));
    }

    /// <summary>Logout.</summary>
    [HttpPost("logout")]
    [Authorize]
    public async Task<IActionResult> Logout()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        await _authService.LogoutAsync(userId);
        return Ok(ApiResponse<bool>.Ok(true, "Logged out."));
    }
}
