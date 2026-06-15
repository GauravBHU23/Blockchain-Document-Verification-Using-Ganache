import api from './client';
import type { ApiResponse, Document, VerificationResult } from './types';

export const getMyDocuments = () =>
  api.get<ApiResponse<Document[]>>('/Document/my');

export const getDocument = (id: string) =>
  api.get<ApiResponse<Document>>(`/Document/${id}`);

export const uploadDocument = (formData: FormData) =>
  api.post<ApiResponse<Document>>('/Document/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const deleteDocument = (id: string) =>
  api.delete<ApiResponse<boolean>>(`/Document/${id}`);

export const getQrCode = (id: string) =>
  api.get(`/Document/${id}/qrcode`, { responseType: 'blob' });

export const verifyByCode = (code: string) =>
  api.get<ApiResponse<VerificationResult>>(`/Verification/code/${code}`);

export const verifyByHash = (id: string, hash: string) =>
  api.post<ApiResponse<VerificationResult>>(`/Verification/${id}/hash`, JSON.stringify(hash));
