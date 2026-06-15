namespace SecureChain.Application.Interfaces;

public interface IBlockchainService
{
    Task<string> StoreDocumentHashAsync(string documentId, string hash, string ownerAddress);
    Task<string> GrantAccessOnChainAsync(string documentId, string requesterAddress, string ownerAddress);
    Task<string> RevokeAccessOnChainAsync(string documentId, string requesterAddress, string ownerAddress);
    Task<bool> VerifyDocumentOnChainAsync(string documentId, string hash);
    Task<BlockchainDocumentRecord?> GetDocumentRecordAsync(string documentId);
    Task<bool> HasAccessOnChainAsync(string documentId, string requesterAddress);
    Task<string> GetContractAddressAsync();
}

public record BlockchainDocumentRecord(
    string DocumentId,
    string Hash,
    string OwnerAddress,
    DateTime Timestamp,
    bool IsValid,
    string BlockNumber,
    string TxHash
);
