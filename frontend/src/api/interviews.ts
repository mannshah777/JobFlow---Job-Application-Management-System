import { apiClient } from './client';
import type { ApiResponse, Interview, InterviewRequest } from '@/types';

export const interviewApi = {
  getInterviewsByApplication: (applicationId: string) =>
    apiClient
      .get<ApiResponse<Interview[]>>(`/applications/${applicationId}/interviews`)
      .then((res) => res.data),

  scheduleInterview: (applicationId: string, data: InterviewRequest) =>
    apiClient
      .post<ApiResponse<Interview>>(`/applications/${applicationId}/interviews`, data)
      .then((res) => res.data),

  getAllUserInterviews: () =>
    apiClient.get<ApiResponse<Interview[]>>('/interviews').then((res) => res.data),

  getUpcomingInterviews: () =>
    apiClient.get<ApiResponse<Interview[]>>('/interviews/upcoming').then((res) => res.data),

  updateInterview: (id: string, data: InterviewRequest) =>
    apiClient.put<ApiResponse<Interview>>(`/interviews/${id}`, data).then((res) => res.data),

  cancelInterview: (id: string) =>
    apiClient.patch<ApiResponse<Interview>>(`/interviews/${id}/cancel`).then((res) => res.data),

  deleteInterview: (id: string) =>
    apiClient.delete(`/interviews/${id}`).then((res) => res.data),
};
