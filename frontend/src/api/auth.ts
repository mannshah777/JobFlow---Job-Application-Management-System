import { apiClient } from './client';
import type { ApiResponse, AuthResponse, User } from '@/types';

export const authApi = {
  register: (data: { firstName: string; lastName: string; email: string; password: string }) =>
    apiClient.post<ApiResponse<AuthResponse>>('/auth/register', data).then((res) => res.data),

  login: (data: { email: string; password: string }) =>
    apiClient.post<ApiResponse<AuthResponse>>('/auth/login', data).then((res) => res.data),

  logout: () => apiClient.post('/auth/logout').then((res) => res.data),

  forgotPassword: (email: string) =>
    apiClient.post('/auth/forgot-password', { email }).then((res) => res.data),

  resetPassword: (data: { token: string; newPassword: string }) =>
    apiClient.post('/auth/reset-password', data).then((res) => res.data),

  getMe: () => apiClient.get<ApiResponse<User>>('/users/me').then((res) => res.data),

  updateProfile: (data: Partial<User>) =>
    apiClient.put<ApiResponse<User>>('/users/me', data).then((res) => res.data),

  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    apiClient.patch('/users/me/password', data).then((res) => res.data),
};
