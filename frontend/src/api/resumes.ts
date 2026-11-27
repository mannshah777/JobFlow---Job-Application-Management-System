import { apiClient } from './client';
import type { ApiResponse, ResumeVersion } from '@/types';
import { downloadBlob } from '@/utils/download';

export const resumeApi = {
  getResumes: () =>
    apiClient.get<ApiResponse<ResumeVersion[]>>('/resumes').then((res) => res.data),

  uploadResume: (file: File, label?: string, isDefault: boolean = false) => {
    const formData = new FormData();
    formData.append('file', file);
    if (label) formData.append('label', label);
    formData.append('isDefault', String(isDefault));

    return apiClient
      .post<ApiResponse<ResumeVersion>>('/resumes', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((res) => res.data);
  },

  getResumeFile: async (id: string) => {
    const response = await apiClient.get<Blob>(`/resumes/${id}/download`, { responseType: 'blob' });
    return response.data;
  },

  downloadResume: async (id: string, fileName: string) => {
    const blob = await resumeApi.getResumeFile(id);
    downloadBlob(blob, fileName || 'resume');
  },

  deleteResume: (id: string) =>
    apiClient.delete(`/resumes/${id}`).then((res) => res.data),
};
