import axios from 'axios';
import { useAdminStore } from '../store/adminStore';

const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000';

const api = axios.create({
  baseURL: apiUrl,
});

api.interceptors.request.use((config) => {
  const token = useAdminStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;

// Asset Types
export interface CollarStyle {
  id: string;
  name: string;
  description?: string;
  imageUrl: string;
  createdAt: string;
}

export interface CuffStyle {
  id: string;
  name: string;
  description?: string;
  imageUrl: string;
  createdAt: string;
}

export interface Fabric {
  id: string;
  name: string;
  description?: string;
  color?: string;
  imageUrl: string;
  createdAt: string;
}

export interface CompositeImage {
  id: string;
  collarId: string;
  cuffId: string;
  fabricId: string;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
}

// Helper to construct image URLs
export function getImageUrl(folder: string, filename: string): string {
  return `${apiUrl}/uploads/${folder}/${filename}`;
}
