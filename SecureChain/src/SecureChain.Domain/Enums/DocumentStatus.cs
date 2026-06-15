namespace SecureChain.Domain.Enums;

public enum DocumentStatus
{
    Pending = 0,
    Verified = 1,
    Rejected = 2,
    Revoked = 3
}

public enum DocumentType
{
    Identity = 1,
    Certificate = 2,
    Contract = 3,
    License = 4,
    Other = 5
}

public enum UserRole
{
    Individual = 1,
    Company = 2,
    Admin = 3
}

public enum AccessStatus
{
    Pending = 0,
    Granted = 1,
    Revoked = 2,
    Denied = 3
}

public enum AuditAction
{
    DocumentUploaded = 1,
    DocumentVerified = 2,
    DocumentViewed = 3,
    AccessGranted = 4,
    AccessRevoked = 5,
    DocumentDownloaded = 6,
    QRCodeGenerated = 7,
    UserRegistered = 8
}
