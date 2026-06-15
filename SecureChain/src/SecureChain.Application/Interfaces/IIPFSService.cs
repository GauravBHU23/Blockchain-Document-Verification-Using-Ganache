namespace SecureChain.Application.Interfaces;

public interface IIPFSService
{
    Task<string> UploadFileAsync(Stream fileStream, string fileName);
    Task<Stream> DownloadFileAsync(string cid);
    Task<bool> PinFileAsync(string cid);
    Task<string> GetIpfsUrlAsync(string cid);
}
