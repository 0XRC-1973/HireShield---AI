import axios from 'axios';
import type { JobScanResponse, JobHistoryItem, DashboardStats, UserProfile } from '../types';

const BACKEND_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
const API_BASE = `${BACKEND_URL}/api`;

const api = axios.create({
  baseURL: API_BASE,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('hireshield_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const scanJobAPI = async (payload: {
  title: string;
  company_name: string;
  description: string;
  recruiter_email?: string;
  job_url?: string;
  salary_offered?: string;
  location?: string;
}): Promise<JobScanResponse> => {
  const { data } = await api.post('/jobs/scan', payload);
  return data;
};

export const getJobHistoryAPI = async (): Promise<JobHistoryItem[]> => {
  const { data } = await api.get('/jobs/');
  return data;
};

export const getJobReportAPI = async (jobId: number): Promise<JobScanResponse> => {
  const { data } = await api.get(`/jobs/${jobId}`);
  return data;
};

export const verifyCompanyAPI = async (payload: {
  company_name: string;
  recruiter_email?: string;
  website_url?: string;
}) => {
  const { data } = await api.post('/companies/verify', payload);
  return data;
};

export const getDashboardStatsAPI = async (): Promise<DashboardStats> => {
  const { data } = await api.get('/dashboard/stats');
  return data;
};

export const loginAPI = async (payload: { email: string; password: string }) => {
  const { data } = await api.post('/auth/login', payload);
  return data;
};

export const registerAPI = async (payload: {
  full_name: string;
  email: string;
  password: string;
  role: string;
}) => {
  const { data } = await api.post('/auth/register', payload);
  return data;
};

export const getProfileAPI = async (): Promise<UserProfile> => {
  const { data } = await api.get('/auth/me');
  return data;
};

export const updateProfileAPI = async (payload: {
  full_name?: string;
  headline?: string;
  bio?: string;
}): Promise<UserProfile> => {
  const { data } = await api.put('/auth/profile', payload);
  return data;
};

export const uploadAvatarAPI = async (file: File): Promise<UserProfile> => {
  const formData = new FormData();
  formData.append('file', file);
  const token = localStorage.getItem('hireshield_token');
  const { data } = await axios.post(`${API_BASE}/auth/profile/avatar`, formData, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  return data;
};