import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

// Create axios instance
const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add JWT token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Token expired or invalid
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default api;

// Auth API
export const authAPI = {
    register: (data) => api.post('/api/auth/register', data),
    login: (email, password) => api.post('/api/auth/login', null, { params: { email, password } }),
    getMe: () => api.get('/api/auth/me'),
    updateMe: (data) => api.put('/api/auth/me', null, { params: data }),
};

// Skills API
export const skillsAPI = {
    create: (data) => api.post('/api/skills', data),
    getAll: (params) => api.get('/api/skills', { params }),
    search: (query) => api.get('/api/skills/search', { params: { q: query } }),
    getMy: () => api.get('/api/skills/my-skills'),
    getById: (id) => api.get(`/api/skills/${id}`),
    update: (id, data) => api.put(`/api/skills/${id}`, data),
    delete: (id) => api.delete(`/api/skills/${id}`),
};

// Requests API
export const requestsAPI = {
    create: (data) => api.post('/api/requests', data),
    getAll: (type = 'all') => api.get('/api/requests', { params: { request_type: type } }),
    getById: (id) => api.get(`/api/requests/${id}`),
    accept: (id) => api.put(`/api/requests/${id}/accept`),
    reject: (id) => api.put(`/api/requests/${id}/reject`),
    complete: (id) => api.put(`/api/requests/${id}/complete`),
    cancel: (id) => api.put(`/api/requests/${id}/cancel`),
};

// Trust API
export const trustAPI = {
    getScore: (userId) => api.get(`/api/trust/${userId}`),
    recalculate: () => api.post('/api/trust/recalculate'),
};

// Feedback API
export const feedbackAPI = {
    submit: (data) => api.post('/api/feedback', data),
    getUserFeedback: (userId, params) => api.get(`/api/feedback/${userId}`, { params }),
    getMyFeedback: () => api.get('/api/feedback/my/received'),
};

// Chat API
export const chatAPI = {
    getHistory: (requestId, params) => api.get(`/api/chat/history/${requestId}`, { params }),
};

// Location API
export const locationAPI = {
    getNearby: (params) => api.get('/api/location/nearby', { params }),
    updateLocation: (longitude, latitude) =>
        api.put('/api/location/update-location', null, { params: { longitude, latitude } }),
};

// Admin API
export const adminAPI = {
    createReport: (data) => api.post('/api/admin/reports', data),
    getReports: (status) => api.get('/api/admin/reports', { params: { status_filter: status } }),
    deactivateUser: (userId) => api.post(`/api/admin/users/${userId}/deactivate`),
    activateUser: (userId) => api.post(`/api/admin/users/${userId}/activate`),
    deleteSkill: (skillId) => api.delete(`/api/admin/skills/${skillId}`),
    getStats: () => api.get('/api/admin/stats'),
};
