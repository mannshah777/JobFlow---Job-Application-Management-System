import { apiClient } from './client';
import type {
  ApiResponse,
  Application,
  ApplicationRequest,
  ApplicationStatus,
  EmploymentType,
  PageResponse,
  StatusHistory,
} from '@/types';
import { downloadBlob } from '@/utils/download';

export interface ApplicationQueryParams {
  search?: string;
  status?: ApplicationStatus;
  location?: string;
  employmentType?: EmploymentType;
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
}

export const applicationApi = {
  getApplications: (params?: ApplicationQueryParams) =>
    apiClient
      .get<ApiResponse<PageResponse<Application>>>('/applications', { params })
      .then((res) => res.data),

  getPipelineApplications: () =>
    apiClient
      .get<ApiResponse<Application[]>>('/applications/pipeline')
      .then((res) => res.data),

  getApplication: (id: string) =>
    apiClient.get<ApiResponse<Application>>(`/applications/${id}`).then((res) => res.data),

  createApplication: (data: ApplicationRequest) =>
    apiClient.post<ApiResponse<Application>>('/applications', data).then((res) => res.data),

  updateApplication: (id: string, data: ApplicationRequest) =>
    apiClient.put<ApiResponse<Application>>(`/applications/${id}`, data).then((res) => res.data),

  changeStatus: (id: string, status: ApplicationStatus, note?: string) =>
    apiClient
      .patch<ApiResponse<Application>>(`/applications/${id}/status`, { status, note })
      .then((res) => res.data),

  toggleStar: (id: string) =>
    apiClient.patch<ApiResponse<Application>>(`/applications/${id}/star`).then((res) => res.data),

  addNote: (id: string, note: string) =>
    apiClient
      .post<ApiResponse<Application>>(`/applications/${id}/notes`, { note })
      .then((res) => res.data),

  getStatusHistory: (id: string) =>
    apiClient
      .get<ApiResponse<StatusHistory[]>>(`/applications/${id}/history`)
      .then((res) => res.data),

  deleteApplication: (id: string) =>
    apiClient.delete(`/applications/${id}`).then((res) => res.data),

  exportCsv: async () => {
    const response = await apiClient.get<Blob>('/applications/export', { responseType: 'blob' });
    downloadBlob(response.data, `jobflow-applications-${new Date().toISOString().slice(0, 10)}.csv`);
  },
};
