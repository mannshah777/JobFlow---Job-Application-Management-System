import { apiClient } from './client';
import type {
  ApiResponse,
  ApplicationTrend,
  ConversionRates,
  DashboardSummary,
  StatusDistribution,
} from '@/types';

export const analyticsApi = {
  getSummary: () =>
    apiClient.get<ApiResponse<DashboardSummary>>('/analytics/summary').then((res) => res.data),

  getStatusDistribution: () =>
    apiClient
      .get<ApiResponse<StatusDistribution[]>>('/analytics/status-distribution')
      .then((res) => res.data),

  getApplicationTrends: (days: number = 30) =>
    apiClient
      .get<ApiResponse<ApplicationTrend[]>>('/analytics/application-trends', {
        params: { days },
      })
      .then((res) => res.data),

  getConversionRates: () =>
    apiClient
      .get<ApiResponse<ConversionRates>>('/analytics/conversion-rates')
      .then((res) => res.data),
};
