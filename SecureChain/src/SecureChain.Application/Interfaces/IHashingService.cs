namespace SecureChain.Application.Interfaces;

public interface IHashingService
{
    string ComputeHash(Stream stream);
    string ComputeHash(byte[] data);
    bool VerifyHash(Stream stream, string expectedHash);
}
