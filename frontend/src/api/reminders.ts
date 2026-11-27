import { apiClient } from './client';
import type { ApiResponse, Reminder, ReminderRequest, ReminderStatus } from '@/types';

export const reminderApi = {
  getUserReminders: (status?: ReminderStatus) =>
    apiClient
      .get<ApiResponse<Reminder[]>>('/reminders', { params: { status } })
      .then((res) => res.data),

  createReminder: (data: ReminderRequest) =>
    apiClient.post<ApiResponse<Reminder>>('/reminders', data).then((res) => res.data),

  updateReminder: (id: string, data: ReminderRequest) =>
    apiClient.put<ApiResponse<Reminder>>(`/reminders/${id}`, data).then((res) => res.data),

  markCompleted: (id: string) =>
    apiClient.patch<ApiResponse<Reminder>>(`/reminders/${id}/complete`).then((res) => res.data),

  cancelReminder: (id: string) =>
    apiClient.patch<ApiResponse<Reminder>>(`/reminders/${id}/cancel`).then((res) => res.data),

  rescheduleReminder: (id: string, dueAt: string) =>
    apiClient
      .patch<ApiResponse<Reminder>>(`/reminders/${id}/reschedule`, { dueAt })
      .then((res) => res.data),

  deleteReminder: (id: string) =>
    apiClient.delete(`/reminders/${id}`).then((res) => res.data),
};
