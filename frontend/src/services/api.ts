import axios from 'axios';

const api = axios.create({
  baseURL: (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_API_URL) || '/api/v1',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor untuk menambahkan token ke setiap request
api.interceptors.request.use((config) => {
  try {
    // 1. Coba baca dari Zustand persist storage (auth-storage)
    const authStorage = localStorage.getItem('auth-storage');
    if (authStorage) {
      const parsed = JSON.parse(authStorage);
      const accessToken = parsed?.state?.accessToken;
      if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
        return config;
      }
    }

    // 2. Fallback: Coba baca langsung dari localStorage 'accessToken'
    const accessToken = localStorage.getItem('accessToken');
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
  } catch (error) {
    console.error('Error reading auth token from storage:', error);
  }
  return config;
});

// Interceptor untuk handle token expired (401)
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Jika error 401 dan bukan request refresh itu sendiri
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        try {
          // Gunakan axios langsung agar tidak masuk ke interceptor ini lagi secara rekursif jika refresh gagal
          const { data } = await axios.post('/api/v1/auth/refresh', { refreshToken });
          
          const newAccessToken = data.accessToken;
          localStorage.setItem('accessToken', newAccessToken);

          // Update Zustand storage jika ada
          try {
            const authStorage = localStorage.getItem('auth-storage');
            if (authStorage) {
              const parsed = JSON.parse(authStorage);
              if (parsed?.state) {
                parsed.state.accessToken = newAccessToken;
                localStorage.setItem('auth-storage', JSON.stringify(parsed));
              }
            }
          } catch (e) {
            console.error('Failed to update Zustand storage:', e);
          }

          // Retry request asli dengan token baru
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return api(originalRequest);
        } catch (refreshError) {
          // Jika refresh gagal, logout paksa
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('auth-storage');
          window.location.href = '/admin/login';
          return Promise.reject(refreshError);
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;
