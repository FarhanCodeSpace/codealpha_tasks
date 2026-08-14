import axios from 'axios';
import { toast } from 'sonner';

export const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
});

// ── Request interceptor: inject access token & handle FormData ──
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('nexus_access_token');
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
    delete config.headers['content-type'];
  }
  return config;
});

// ── Response interceptor: refresh token on 401 ───────────────
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}> = [];

function processQueue(error: unknown, token: string | null = null) {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token!);
    }
  });
  failedQueue = [];
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers['Authorization'] = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const response = await axios.post(
          '/api/auth/refresh',
          {},
          { withCredentials: true }
        );
        const { accessToken } = response.data as { accessToken: string };
        localStorage.setItem('nexus_access_token', accessToken);
        processQueue(null, accessToken);
        originalRequest.headers['Authorization'] = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        localStorage.removeItem('nexus_access_token');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export async function downloadSharedFile(downloadUrl: string, originalName: string) {
  try {
    const token = localStorage.getItem('nexus_access_token');

    // Strip leading '/api' if present since api instance has baseURL: '/api'
    let requestPath = downloadUrl;
    if (requestPath.startsWith('/api/')) {
      requestPath = requestPath.slice(4); // e.g. '/api/files/123/download' -> '/files/123/download'
    } else if (requestPath.startsWith('api/')) {
      requestPath = requestPath.slice(3);
    }

    const urlWithToken = requestPath.includes('?') || !token
      ? requestPath
      : `${requestPath}?token=${encodeURIComponent(token)}`;

    const res = await api.get(urlWithToken, {
      responseType: 'blob',
    });

    const contentType = typeof res.headers['content-type'] === 'string' ? res.headers['content-type'] : 'application/octet-stream';
    const blob = new Blob([res.data], { type: contentType });
    const blobUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.setAttribute('download', originalName);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(blobUrl);
    toast.success(`Downloaded ${originalName}`);
  } catch (err) {
    console.error('File download error:', err);
    const token = localStorage.getItem('nexus_access_token');
    let fullUrl = downloadUrl.startsWith('/') ? downloadUrl : `/${downloadUrl}`;
    if (!fullUrl.startsWith('/api')) {
      fullUrl = `/api${fullUrl}`;
    }
    if (token) {
      fullUrl = fullUrl.includes('?')
        ? `${fullUrl}&token=${encodeURIComponent(token)}`
        : `${fullUrl}?token=${encodeURIComponent(token)}`;
    }
    const link = document.createElement('a');
    link.href = fullUrl;
    link.setAttribute('download', originalName);
    document.body.appendChild(link);
    link.click();
    link.remove();
  }
}

