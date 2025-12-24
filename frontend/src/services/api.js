import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// Determine the correct API URL based on platform
const getBaseURL = () => {
    // For physical devices, use your computer's local IP
    // Make sure backend is running and firewall allows connections
    const LOCAL_IP = '192.168.29.117';

    if (Platform.OS === 'android') {
        // Check if running on emulator vs physical device
        // On physical device, use local IP
        return `http://${LOCAL_IP}:5000/api`;
    } else if (Platform.OS === 'ios') {
        return `http://${LOCAL_IP}:5000/api`;
    }
    return `http://${LOCAL_IP}:5000/api`;
};

// Create axios instance
const api = axios.create({
    baseURL: getBaseURL(),
    timeout: 15000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor
api.interceptors.request.use(
    async (config) => {
        const token = await AsyncStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        if (error.response?.status === 401) {
            // Token expired or invalid
            await AsyncStorage.removeItem('token');
            // Optionally redirect to login
        }
        return Promise.reject(error);
    }
);

// API Methods

// Auth
export const authAPI = {
    login: (data) => api.post('/auth/login', data),
    register: (data) => api.post('/auth/register', data),
    getMe: () => api.get('/auth/me'),
};

// Users
export const usersAPI = {
    getProfile: () => api.get('/users/profile'),
    updateProfile: (data) => api.put('/users/profile', data),
    updateSkills: (data) => api.put('/users/skills', data),
    getUserById: (id) => api.get(`/users/${id}`),
    rateUser: (id, data) => api.post(`/users/${id}/rate`, data),
};

// Skills
export const skillsAPI = {
    getAll: (params) => api.get('/skills', { params }),
    getCategories: () => api.get('/skills/categories'),
    getMatches: () => api.get('/skills/matches'),
};

// Requests
export const requestsAPI = {
    create: (data) => api.post('/requests', data),
    getAll: (params) => api.get('/requests', { params }),
    getById: (id) => api.get(`/requests/${id}`),
    update: (id, data) => api.put(`/requests/${id}`, data),
    complete: (id) => api.put(`/requests/${id}/complete`),
    cancel: (id) => api.put(`/requests/${id}/cancel`),
};

// Messages
export const messagesAPI = {
    getByRequest: (requestId, params) => api.get(`/messages/${requestId}`, { params }),
    send: (data) => api.post('/messages', data),
    getUnreadCount: () => api.get('/messages/unread/count'),
    getConversations: () => api.get('/messages/conversations/list'),
};

export default api;
