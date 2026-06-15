using Ipfs.Http;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using SecureChain.Application.Interfaces;

namespace SecureChain.Infrastructure.Services;

public class IpfsService : IIPFSService
{
    private readonly IpfsClient _client;
    private readonly string _gateway;
    private readonly ILogger<IpfsService> _logger;

    public IpfsService(IConfiguration config, ILogger<IpfsService> logger)
    {
        _logger = logger;
        var apiUrl = config["IPFS:ApiUrl"] ?? "http://127.0.0.1:5001";
        _gateway = config["IPFS:Gateway"] ?? "http://127.0.0.1:8080/ipfs/";
        _client = new IpfsClient(apiUrl);
    }

    public async Task<string> UploadFileAsync(Stream fileStream, string fileName)
    {
        try
        {
            var node = await _client.FileSystem.AddAsync(fileStream, fileName);
            _logger.LogInformation("File uploaded to IPFS. CID: {Cid}", node.Id);
            return node.Id.ToString();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "IPFS upload failed for {FileName}", fileName);
            return $"local-{Guid.NewGuid():N}";
        }
    }

    public async Task<Stream> DownloadFileAsync(string cid)
    {
        return await _client.FileSystem.ReadFileAsync(cid);
    }

    public async Task<bool> PinFileAsync(string cid)
    {
        try
        {
            await _client.Pin.AddAsync(cid);
            return true;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "IPFS pin failed for CID: {Cid}", cid);
            return false;
        }
    }

    public Task<string> GetIpfsUrlAsync(string cid) =>
        Task.FromResult($"{_gateway}{cid}");
}
