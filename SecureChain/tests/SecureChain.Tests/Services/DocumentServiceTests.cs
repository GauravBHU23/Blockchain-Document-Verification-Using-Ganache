using FluentAssertions;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Moq;
using SecureChain.Application.DTOs.Request;
using SecureChain.Application.Interfaces;
using SecureChain.Application.Services;
using SecureChain.Domain.Entities;
using SecureChain.Domain.Enums;
using System.Text;
using Xunit;

namespace SecureChain.Tests.Services;

public class DocumentServiceTests
{
    private readonly Mock<IApplicationDbContext> _dbContextMock = new();
    private readonly Mock<IBlockchainService> _blockchainMock = new();
    private readonly Mock<IIPFSService> _ipfsMock = new();
    private readonly Mock<IHashingService> _hashingMock = new();
    private readonly Mock<IAuditService> _auditMock = new();
    private readonly Mock<UserManager<ApplicationUser>> _userManagerMock;

    private readonly DocumentService _sut;

    public DocumentServiceTests()
    {
        _userManagerMock = new Mock<UserManager<ApplicationUser>>(
            Mock.Of<IUserStore<ApplicationUser>>(),
            null!, null!, null!, null!, null!, null!, null!, null!);

        _sut = new DocumentService(
            _dbContextMock.Object,
            _blockchainMock.Object,
            _ipfsMock.Object,
            _hashingMock.Object,
            _auditMock.Object,
            _userManagerMock.Object);
    }

    [Fact]
    public async Task UploadDocument_ValidRequest_ReturnsDocumentResponse()
    {
        // Arrange
        var userId = Guid.NewGuid().ToString();
        var user = new ApplicationUser
        {
            Id = userId,
            FullName = "Test User",
            Email = "test@example.com",
            WalletAddress = "0xABC"
        };

        var fileMock = new Mock<IFormFile>();
        var fileContent = "test document content";
        var stream = new MemoryStream(Encoding.UTF8.GetBytes(fileContent));
        fileMock.Setup(f => f.OpenReadStream()).Returns(stream);
        fileMock.Setup(f => f.FileName).Returns("test.pdf");
        fileMock.Setup(f => f.Length).Returns(stream.Length);

        var request = new UploadDocumentRequest
        {
            Title = "Test Document",
            Description = "Test description",
            Type = DocumentType.Certificate,
            File = fileMock.Object
        };

        var documentList = new List<Document>();
        var mockDocSet = MockDbSetHelper.CreateMockDbSet(documentList);

        _userManagerMock.Setup(m => m.FindByIdAsync(userId)).ReturnsAsync(user);
        _hashingMock.Setup(h => h.ComputeHash(It.IsAny<Stream>())).Returns("fakehash123");
        _ipfsMock.Setup(i => i.UploadFileAsync(It.IsAny<Stream>(), It.IsAny<string>()))
            .ReturnsAsync("Qmfakecid");
        _ipfsMock.Setup(i => i.GetIpfsUrlAsync("Qmfakecid"))
            .ReturnsAsync("http://ipfs/Qmfakecid");
        _blockchainMock.Setup(b => b.StoreDocumentHashAsync(It.IsAny<string>(), It.IsAny<string>(), It.IsAny<string>()))
            .ReturnsAsync("0xfaketxhash");
        _dbContextMock.Setup(c => c.Documents).Returns(mockDocSet.Object);
        _dbContextMock.Setup(c => c.SaveChangesAsync(It.IsAny<CancellationToken>())).ReturnsAsync(1);
        _auditMock.Setup(a => a.LogAsync(It.IsAny<AuditAction>(), It.IsAny<string>(), It.IsAny<string>(),
            It.IsAny<Guid?>(), null, null, null)).Returns(Task.CompletedTask);

        // Act
        var result = await _sut.UploadDocumentAsync(request, userId);

        // Assert
        result.Should().NotBeNull();
        result.Title.Should().Be("Test Document");
        result.DocumentHash.Should().Be("fakehash123");
        result.BlockchainTxHash.Should().Be("0xfaketxhash");
        result.IpfsCid.Should().Be("Qmfakecid");
    }

    [Fact]
    public async Task UploadDocument_UserNotFound_ThrowsException()
    {
        _userManagerMock.Setup(m => m.FindByIdAsync(It.IsAny<string>()))
            .ReturnsAsync((ApplicationUser?)null);

        var request = new UploadDocumentRequest
        {
            Title = "Test",
            File = Mock.Of<IFormFile>()
        };

        await Assert.ThrowsAsync<InvalidOperationException>(
            () => _sut.UploadDocumentAsync(request, "non-existent-user"));
    }
}
