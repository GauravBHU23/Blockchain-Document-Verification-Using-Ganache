using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using Nethereum.Web3;
using Nethereum.Web3.Accounts;
using Nethereum.Contracts;
using Nethereum.ABI.FunctionEncoding.Attributes;
using SecureChain.Application.Interfaces;

namespace SecureChain.Infrastructure.Services;

public class BlockchainService : IBlockchainService
{
    private readonly Web3 _web3;
    private readonly string _contractAddress;
    private readonly string _contractAbi;
    private readonly ILogger<BlockchainService> _logger;

    public BlockchainService(IConfiguration config, ILogger<BlockchainService> logger)
    {
        _logger = logger;
        var rpcUrl = config["Blockchain:RpcUrl"] ?? "http://127.0.0.1:7545";
        var privateKey = config["Blockchain:OwnerPrivateKey"] ?? string.Empty;
        _contractAddress = config["Blockchain:ContractAddress"] ?? string.Empty;
        _contractAbi = config["Blockchain:ContractAbi"] ?? GetDefaultAbi();

        var account = string.IsNullOrEmpty(privateKey)
            ? null
            : new Account(privateKey);

        _web3 = account != null ? new Web3(account, rpcUrl) : new Web3(rpcUrl);
    }

    public async Task<string> StoreDocumentHashAsync(string documentId, string hash, string ownerAddress)
    {
        try
        {
            var contract = _web3.Eth.GetContract(_contractAbi, _contractAddress);
            var storeFunction = contract.GetFunction("storeDocument");

            var gas = await storeFunction.EstimateGasAsync(documentId, hash, ownerAddress);
            var receipt = await storeFunction.SendTransactionAndWaitForReceiptAsync(
                ownerAddress, gas, null, null, documentId, hash, ownerAddress);

            _logger.LogInformation("Document {DocId} anchored. Tx: {Tx}", documentId, receipt.TransactionHash);
            return receipt.TransactionHash;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Blockchain store failed for document {DocId}", documentId);
            return $"LOCAL-{Guid.NewGuid():N}";
        }
    }

    public async Task<string> GrantAccessOnChainAsync(string documentId, string requesterAddress, string ownerAddress)
    {
        try
        {
            var contract = _web3.Eth.GetContract(_contractAbi, _contractAddress);
            var grantFunction = contract.GetFunction("grantAccess");

            var gas = await grantFunction.EstimateGasAsync(documentId, requesterAddress);
            var receipt = await grantFunction.SendTransactionAndWaitForReceiptAsync(
                ownerAddress, gas, null, null, documentId, requesterAddress);

            return receipt.TransactionHash;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Grant access failed on blockchain.");
            return $"LOCAL-GRANT-{Guid.NewGuid():N}";
        }
    }

    public async Task<string> RevokeAccessOnChainAsync(string documentId, string requesterAddress, string ownerAddress)
    {
        try
        {
            var contract = _web3.Eth.GetContract(_contractAbi, _contractAddress);
            var revokeFunction = contract.GetFunction("revokeAccess");

            var gas = await revokeFunction.EstimateGasAsync(documentId, requesterAddress);
            var receipt = await revokeFunction.SendTransactionAndWaitForReceiptAsync(
                ownerAddress, gas, null, null, documentId, requesterAddress);

            return receipt.TransactionHash;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Revoke access failed on blockchain.");
            return $"LOCAL-REVOKE-{Guid.NewGuid():N}";
        }
    }

    public async Task<bool> VerifyDocumentOnChainAsync(string documentId, string hash)
    {
        try
        {
            var contract = _web3.Eth.GetContract(_contractAbi, _contractAddress);
            var verifyFunction = contract.GetFunction("verifyDocument");
            return await verifyFunction.CallAsync<bool>(documentId, hash);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "On-chain verification failed.");
            return false;
        }
    }

    public async Task<BlockchainDocumentRecord?> GetDocumentRecordAsync(string documentId)
    {
        try
        {
            var contract = _web3.Eth.GetContract(_contractAbi, _contractAddress);
            var getFunction = contract.GetFunction("getDocument");
            var result = await getFunction.CallDeserializingToObjectAsync<DocumentRecordOutput>(documentId);

            return new BlockchainDocumentRecord(
                documentId,
                result.Hash,
                result.Owner,
                DateTimeOffset.FromUnixTimeSeconds(result.Timestamp).UtcDateTime,
                result.IsValid,
                string.Empty,
                string.Empty);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Get document record failed.");
            return null;
        }
    }

    public async Task<bool> HasAccessOnChainAsync(string documentId, string requesterAddress)
    {
        try
        {
            var contract = _web3.Eth.GetContract(_contractAbi, _contractAddress);
            var checkFunction = contract.GetFunction("hasAccess");
            return await checkFunction.CallAsync<bool>(documentId, requesterAddress);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Check access failed.");
            return false;
        }
    }

    public Task<string> GetContractAddressAsync() => Task.FromResult(_contractAddress);

    private static string GetDefaultAbi() => @"[
        {""inputs"":[{""name"":""documentId"",""type"":""string""},{""name"":""hash"",""type"":""string""},{""name"":""owner"",""type"":""address""}],""name"":""storeDocument"",""outputs"":[],""stateMutability"":""nonpayable"",""type"":""function""},
        {""inputs"":[{""name"":""documentId"",""type"":""string""},{""name"":""hash"",""type"":""string""}],""name"":""verifyDocument"",""outputs"":[{""name"":"""",""type"":""bool""}],""stateMutability"":""view"",""type"":""function""},
        {""inputs"":[{""name"":""documentId"",""type"":""string""}],""name"":""getDocument"",""outputs"":[{""name"":""hash"",""type"":""string""},{""name"":""owner"",""type"":""address""},{""name"":""timestamp"",""type"":""uint256""},{""name"":""isValid"",""type"":""bool""}],""stateMutability"":""view"",""type"":""function""},
        {""inputs"":[{""name"":""documentId"",""type"":""string""},{""name"":""requester"",""type"":""address""}],""name"":""grantAccess"",""outputs"":[],""stateMutability"":""nonpayable"",""type"":""function""},
        {""inputs"":[{""name"":""documentId"",""type"":""string""},{""name"":""requester"",""type"":""address""}],""name"":""revokeAccess"",""outputs"":[],""stateMutability"":""nonpayable"",""type"":""function""},
        {""inputs"":[{""name"":""documentId"",""type"":""string""},{""name"":""requester"",""type"":""address""}],""name"":""hasAccess"",""outputs"":[{""name"":"""",""type"":""bool""}],""stateMutability"":""view"",""type"":""function""}
    ]";

    [FunctionOutput]
    private class DocumentRecordOutput : IFunctionOutputDTO
    {
        [Parameter("string", "hash", 1)] public string Hash { get; set; } = string.Empty;
        [Parameter("address", "owner", 2)] public string Owner { get; set; } = string.Empty;
        [Parameter("uint256", "timestamp", 3)] public long Timestamp { get; set; }
        [Parameter("bool", "isValid", 4)] public bool IsValid { get; set; }
    }
}
