import axios from 'axios';
import { storage } from '../store/asyncStorage';

// Production Render Backend URL
export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || 'https://lulu-app-y0vq.onrender.com/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  async (config) => {
    const token = await storage.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for logging/error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.warn('[API Error]:', error?.response?.data?.message || error.message);
    return Promise.reject(error);
  }
);
