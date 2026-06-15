import api from './client';
import type { ApiResponse, AuditLog } from './types';

export const getDocumentAudit = (documentId: string) =>
  api.get<ApiResponse<AuditLog[]>>(`/Audit/document/${documentId}`);

export const getMyActivity = () =>
  api.get<ApiResponse<AuditLog[]>>('/Audit/my-activity');
