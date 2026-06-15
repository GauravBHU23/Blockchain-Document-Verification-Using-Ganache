using System.Security.Cryptography;
using SecureChain.Application.Interfaces;

namespace SecureChain.Infrastructure.Services;

public class HashingService : IHashingService
{
    public string ComputeHash(Stream stream)
    {
        using var sha256 = SHA256.Create();
        var hashBytes = sha256.ComputeHash(stream);
        return Convert.ToHexString(hashBytes).ToLowerInvariant();
    }

    public string ComputeHash(byte[] data)
    {
        using var sha256 = SHA256.Create();
        return Convert.ToHexString(sha256.ComputeHash(data)).ToLowerInvariant();
    }

    public bool VerifyHash(Stream stream, string expectedHash)
    {
        var actual = ComputeHash(stream);
        return string.Equals(actual, expectedHash, StringComparison.OrdinalIgnoreCase);
    }
}
