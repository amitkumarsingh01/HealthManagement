import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle token expiration
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export interface User {
  id: number;
  email: string;
  username: string;
  role: 'citizen' | 'doctor' | 'admin' | string;
  created_at: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface SignupData {
  email: string;
  username: string;
  password: string;
  role?: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
}

export const authAPI = {
  login: async (data: LoginData): Promise<AuthResponse> => {
    const response = await apiClient.post('/login', data);
    return response.data;
  },
  aadhaarLogin: async (identifier: string, role: string = 'citizen'): Promise<AuthResponse> => {
    const response = await apiClient.post('/login/aadhaar', { identifier, role });
    return response.data;
  },
  
  signup: async (data: SignupData): Promise<User> => {
    const response = await apiClient.post('/signup', data);
    return response.data;
  },
  
  getCurrentUser: async (): Promise<User> => {
    const response = await apiClient.get('/me');
    return response.data;
  },
  
  getUsers: async (): Promise<User[]> => {
    const response = await apiClient.get('/users');
    return response.data;
  },
};

export const featureAPI = {
  weather: async () => (await apiClient.get('/weather')).data,
  announcements: async () => (await apiClient.get('/announcements')).data,
  hospitals: async () => (await apiClient.get('/hospitals')).data,
  rewards: async () => (await apiClient.get('/rewards')).data,
  submitReport: async (payload: any) => (await apiClient.post('/reports', payload)).data,
  waterSafetyIndex: async (payload: any) => (await apiClient.post('/water_safety_index', payload)).data,
  analytics: async () => (await apiClient.get('/analytics')).data,
  awareness: async () => (await apiClient.get('/awareness')).data,
  healthRecords: async () => (await apiClient.get('/health_records')).data,
};
