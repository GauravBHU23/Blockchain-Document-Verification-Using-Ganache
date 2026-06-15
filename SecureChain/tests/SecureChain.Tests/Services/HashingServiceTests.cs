using FluentAssertions;
using SecureChain.Infrastructure.Services;
using System.Text;
using Xunit;

namespace SecureChain.Tests.Services;

public class HashingServiceTests
{
    private readonly HashingService _sut = new();

    [Fact]
    public void ComputeHash_SameInput_ReturnsSameHash()
    {
        var data = Encoding.UTF8.GetBytes("SecureChain test document content");
        var hash1 = _sut.ComputeHash(new MemoryStream(data));
        var hash2 = _sut.ComputeHash(new MemoryStream(data));

        hash1.Should().Be(hash2);
    }

    [Fact]
    public void ComputeHash_DifferentInput_ReturnsDifferentHash()
    {
        var hash1 = _sut.ComputeHash(new MemoryStream(Encoding.UTF8.GetBytes("original")));
        var hash2 = _sut.ComputeHash(new MemoryStream(Encoding.UTF8.GetBytes("tampered")));

        hash1.Should().NotBe(hash2);
    }

    [Fact]
    public void VerifyHash_CorrectHash_ReturnsTrue()
    {
        var data = Encoding.UTF8.GetBytes("document data");
        var hash = _sut.ComputeHash(new MemoryStream(data));

        var isValid = _sut.VerifyHash(new MemoryStream(data), hash);

        isValid.Should().BeTrue();
    }

    [Fact]
    public void VerifyHash_WrongHash_ReturnsFalse()
    {
        var data = Encoding.UTF8.GetBytes("document data");
        var isValid = _sut.VerifyHash(new MemoryStream(data), "wronghash");
        isValid.Should().BeFalse();
    }

    [Fact]
    public void ComputeHash_IsHexLowercase_And64Chars()
    {
        var hash = _sut.ComputeHash(Encoding.UTF8.GetBytes("test"));
        hash.Should().HaveLength(64).And.MatchRegex("^[0-9a-f]+$");
    }
}
