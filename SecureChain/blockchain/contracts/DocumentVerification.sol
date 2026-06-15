// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title DocumentVerification
 * @notice Stores document hashes on-chain and manages access permissions.
 *         This contract is the immutable trust anchor for SecureChain.
 */
contract DocumentVerification {

    struct DocumentRecord {
        string  hash;
        address owner;
        uint256 timestamp;
        bool    isValid;
    }

    // documentId (UUID string) → record
    mapping(string => DocumentRecord) private _documents;

    // documentId → requesterAddress → hasAccess
    mapping(string => mapping(address => bool)) private _accessPermissions;

    // ── Events ──────────────────────────────────────────────────────────────
    event DocumentStored(
        string  indexed documentId,
        string  hash,
        address indexed owner,
        uint256 timestamp
    );

    event DocumentRevoked(string indexed documentId, address indexed owner);

    event AccessGranted(
        string  indexed documentId,
        address indexed requester,
        address indexed owner
    );

    event AccessRevoked(
        string  indexed documentId,
        address indexed requester,
        address indexed owner
    );

    // ── Modifiers ────────────────────────────────────────────────────────────
    modifier onlyDocumentOwner(string memory documentId) {
        require(
            _documents[documentId].owner == msg.sender,
            "SecureChain: caller is not the document owner"
        );
        _;
    }

    modifier documentExists(string memory documentId) {
        require(
            _documents[documentId].isValid,
            "SecureChain: document does not exist"
        );
        _;
    }

    // ── Core Functions ───────────────────────────────────────────────────────

    /**
     * @notice Anchor a document's SHA-256 hash on the blockchain.
     * @param documentId  UUID of the document (off-chain primary key).
     * @param hash        Hex-encoded SHA-256 hash of the document bytes.
     * @param owner       Ethereum address of the document owner.
     */
    function storeDocument(
        string calldata documentId,
        string calldata hash,
        address         owner
    ) external {
        require(bytes(documentId).length > 0, "SecureChain: empty document ID");
        require(bytes(hash).length > 0,       "SecureChain: empty hash");
        require(owner != address(0),          "SecureChain: zero address");
        require(!_documents[documentId].isValid, "SecureChain: document already stored");

        _documents[documentId] = DocumentRecord({
            hash:      hash,
            owner:     owner,
            timestamp: block.timestamp,
            isValid:   true
        });

        emit DocumentStored(documentId, hash, owner, block.timestamp);
    }

    /**
     * @notice Verify a document by comparing the supplied hash with the stored hash.
     * @return True if document exists, is valid, and the hash matches.
     */
    function verifyDocument(
        string calldata documentId,
        string calldata hash
    ) external view returns (bool) {
        DocumentRecord storage rec = _documents[documentId];
        if (!rec.isValid) return false;
        return keccak256(bytes(rec.hash)) == keccak256(bytes(hash));
    }

    /**
     * @notice Retrieve the full on-chain record for a document.
     */
    function getDocument(string calldata documentId)
        external view
        returns (string memory hash, address owner, uint256 timestamp, bool isValid)
    {
        DocumentRecord storage rec = _documents[documentId];
        return (rec.hash, rec.owner, rec.timestamp, rec.isValid);
    }

    /**
     * @notice Revoke (invalidate) a document on-chain. Owner only.
     */
    function revokeDocument(string calldata documentId)
        external
        documentExists(documentId)
        onlyDocumentOwner(documentId)
    {
        _documents[documentId].isValid = false;
        emit DocumentRevoked(documentId, msg.sender);
    }

    // ── Access Control ───────────────────────────────────────────────────────

    /**
     * @notice Grant read permission to a requester. Owner only.
     */
    function grantAccess(string calldata documentId, address requester)
        external
        documentExists(documentId)
        onlyDocumentOwner(documentId)
    {
        require(requester != address(0), "SecureChain: zero requester address");
        _accessPermissions[documentId][requester] = true;
        emit AccessGranted(documentId, requester, msg.sender);
    }

    /**
     * @notice Revoke read permission from a requester. Owner only.
     */
    function revokeAccess(string calldata documentId, address requester)
        external
        documentExists(documentId)
        onlyDocumentOwner(documentId)
    {
        _accessPermissions[documentId][requester] = false;
        emit AccessRevoked(documentId, requester, msg.sender);
    }

    /**
     * @notice Check whether an address has permission to access a document.
     */
    function hasAccess(string calldata documentId, address requester)
        external view returns (bool)
    {
        // Owner always has access.
        if (_documents[documentId].owner == requester) return true;
        return _accessPermissions[documentId][requester];
    }
}
