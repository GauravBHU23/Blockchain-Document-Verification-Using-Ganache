import api from './client';
import type { ApiResponse, AuthResponse, LoginRequest, RegisterRequest, UserProfile } from './types';

export const register = (data: RegisterRequest) =>
  api.post<ApiResponse<AuthResponse>>('/Auth/register', data);

export const login = (data: LoginRequest) =>
  api.post<ApiResponse<AuthResponse>>('/Auth/login', data);

export const logout = () =>
  api.post<ApiResponse<boolean>>('/Auth/logout');

export const changePassword = (data: { currentPassword: string; newPassword: string; confirmPassword: string }) =>
  api.post<ApiResponse<boolean>>('/Auth/change-password', data);

export const getProfile = () =>
  api.get<ApiResponse<UserProfile>>('/Auth/profile');
