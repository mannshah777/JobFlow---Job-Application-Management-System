import { apiClient } from './client';
import type { ApiResponse, Notification } from '@/types';

export const notificationApi = {
  getNotifications: (unreadOnly: boolean = false) =>
    apiClient
      .get<ApiResponse<Notification[]>>('/notifications', { params: { unreadOnly } })
      .then((res) => res.data),

  getUnreadCount: () =>
    apiClient
      .get<ApiResponse<{ unreadCount: number }>>('/notifications/unread-count')
      .then((res) => res.data),

  markAsRead: (id: string) =>
    apiClient.patch(`/notifications/${id}/read`).then((res) => res.data),

  markAllAsRead: () =>
    apiClient.patch('/notifications/read-all').then((res) => res.data),
};
