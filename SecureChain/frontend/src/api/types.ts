export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T | null;
  errors?: string[];
}

export interface AuthResponse {
  success: boolean;
  message: string;
  accessToken?: string;
  refreshToken?: string;
  expiresAt?: string;
  user?: UserProfile;
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  role: 'Individual' | 'Company' | 'Admin';
  organization?: string;
  isKYCVerified: boolean;
  walletAddress?: string;
  createdAt: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  phoneNumber: string;
  role: number; // 1=Individual, 2=Company
  organization?: string;
  walletAddress?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface Document {
  id: string;
  title: string;
  description: string;
  type: string;
  status: string;
  originalFileName: string;
  fileSizeBytes: number;
  documentHash: string;
  uniqueVerificationCode: string;
  blockchainTxHash?: string;
  blockNumber?: string;
  blockchainTimestamp?: string;
  ipfsCid?: string;
  ipfsUrl?: string;
  isPublic: boolean;
  expiryDate?: string;
  createdAt: string;
  ownerName: string;
}

export interface VerificationResult {
  isAuthentic: boolean;
  message: string;
  documentTitle?: string;
  ownerName?: string;
  documentHash?: string;
  blockchainTxHash?: string;
  blockchainTimestamp?: string;
  issuedAt?: string;
  expiryDate?: string;
  isExpired: boolean;
}

export interface AccessPermission {
  id: string;
  documentId: string;
  documentTitle: string;
  requesterName: string;
  requesterOrganization: string;
  status: 'Pending' | 'Granted' | 'Revoked' | 'Denied';
  requestReason?: string;
  grantedAt?: string;
  expiresAt?: string;
  blockchainTxHash?: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  action: string;
  description: string;
  actorName: string;
  ipAddress?: string;
  timestamp: string;
}
