import { apiClient } from './client';
import type { ActivityLog, ApiResponse } from '@/types';

export const activityApi = {
  getApplicationActivity: (applicationId: string) =>
    apiClient
      .get<ApiResponse<ActivityLog[]>>(`/applications/${applicationId}/activity`)
      .then((res) => res.data),
};
