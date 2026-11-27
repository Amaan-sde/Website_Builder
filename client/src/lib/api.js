import axios from 'axios';

export const getBaseServerUrl = () => {
    if (typeof window !== 'undefined') {
        const hostname = window.location.hostname;
        if (hostname === 'localhost' || hostname === '127.0.0.1') {
            const envUrl = import.meta.env.VITE_SERVER_URL;
            if (envUrl && (envUrl.includes('localhost') || envUrl.includes('127.0.0.1'))) {
                return envUrl;
            }
            return 'http://localhost:3000';
        }
    }
    return import.meta.env.VITE_SERVER_URL || 'http://localhost:3000';
};

const api = axios.create({
    baseURL: getBaseServerUrl(),
    withCredentials: true,
    timeout: 10000
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            window.dispatchEvent(new Event('auth:unauthorized'));
        }
        return Promise.reject(error);
    }
);

export default api;
