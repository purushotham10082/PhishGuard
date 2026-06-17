import apiClient from '@/utils/apiClient';
import type { AnalyzeRequest, ScanResponse, DashboardStats, ModelMetrics } from '@/types/analysis';

export const analysisApi = {
  analyzeText: (payload: AnalyzeRequest) =>
    apiClient.post<ScanResponse>('/analyze/text', payload).then(r => r.data),

  analyzeFile: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return apiClient.post<ScanResponse>('/analyze/file', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then(r => r.data);
  },
};

export const dashboardApi = {
  getStats: () => apiClient.get<DashboardStats>('/dashboard/stats').then(r => r.data),
  getCharts: (days = 30) => apiClient.get('/dashboard/charts', { params: { days } }).then(r => r.data),
};

export const historyApi = {
  list: (page = 1, size = 20, search?: string, verdict?: string) =>
    apiClient.get('/history', { params: { page, size, search, verdict } }).then(r => r.data),
  getById: (id: string) => apiClient.get(`/history/${id}`).then(r => r.data),
  delete: (id: string) => apiClient.delete(`/history/${id}`),
};

export const modelApi = {
  getMetrics: () => apiClient.get<ModelMetrics>('/model/metrics').then(r => r.data),
};
