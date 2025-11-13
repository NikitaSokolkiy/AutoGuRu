import axios from 'axios';
import toast from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: false,
});

// 🧠 Request interceptor - добавляем токен к каждому запросу
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Логируем запросы в dev режиме
    if (import.meta.env.DEV) {
      console.log(`[API] ${config.method?.toUpperCase()} ${config.url}`, config.data);
    }
    
    return config;
  },
  (error) => {
    console.error('[API Request Error]', error);
    return Promise.reject(error);
  }
);

// ⚠️ Response interceptor - централизованная обработка ошибок
api.interceptors.response.use(
  (response) => {
    // Логируем успешные ответы в dev режиме
    if (import.meta.env.DEV) {
      console.log(`[API Response] ${response.config.url}`, response.data);
    }
    return response;
  },
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.message || 'Ошибка при выполнении запроса';
    const url = error.config?.url || '';

    // Логируем ошибку
    console.error(`[API Error] ${status} ${url}`, error.response?.data);

    // Обработка различных статусов ошибок
    if (status === 401) {
      // 401 при логине — показываем реальное сообщение, не сбрасываем токен и не редиректим
      if (url.includes('/auth/login')) {
        toast.error(message || 'Неверный email или пароль');
      } else {
        // Неавторизован — токен истёк или невалиден
        toast.error('Сессия истекла. Авторизуйтесь снова.');
        localStorage.removeItem('token');
        if (!window.location.pathname.includes('/login')) {
          window.location.href = '/login';
        }
      }
    } else if (status === 403) {
      // Доступ запрещён
      toast.error('Недостаточно прав для выполнения операции');
    } else if (status === 404) {
      // Ресурс не найден
      toast.error('Запрашиваемый ресурс не найден');
    } else if (status === 422) {
      // Ошибка валидации
      const validationErrors = error.response?.data?.errors;
      if (validationErrors && typeof validationErrors === 'object') {
        Object.values(validationErrors).forEach((err) => {
          toast.error(String(err));
        });
      } else {
        toast.error(message);
      }
    } else if (status >= 500) {
      // Ошибка сервера
      toast.error('Ошибка сервера. Попробуйте позже.');
    } else if (error.code === 'ECONNABORTED' || error.message === 'Network Error') {
      // Проблемы с сетью
      toast.error('Проблема с подключением к серверу');
    } else {
      // Остальные ошибки
      toast.error(message);
    }

    return Promise.reject(error);
  }
);

export default api;

