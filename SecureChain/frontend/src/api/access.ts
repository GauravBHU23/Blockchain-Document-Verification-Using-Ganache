import api from './client';
import type { ApiResponse, AccessPermission } from './types';

export const requestAccess = (data: { documentId: string; requestReason: string }) =>
  api.post<ApiResponse<AccessPermission>>('/Access/request', data);

export const grantAccess = (permissionId: string) =>
  api.post<ApiResponse<AccessPermission>>(`/Access/${permissionId}/grant`);

export const revokeAccess = (permissionId: string) =>
  api.post<ApiResponse<AccessPermission>>(`/Access/${permissionId}/revoke`);

export const getPendingRequests = () =>
  api.get<ApiResponse<AccessPermission[]>>('/Access/pending');

export const getMyRequests = () =>
  api.get<ApiResponse<AccessPermission[]>>('/Access/my-requests');
