import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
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

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth services
export const authService = {
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
  getCurrentUser: () => api.get('/auth/me'),
};

// User services
export const userService = {
  getUserByUsername: (username) => api.get(`/users/${username}`),
  searchUsers: (query) => api.get(`/users/search?query=${query}`),
  getFriends: () => api.get('/users/friends'),
  getFriendRequests: () => api.get('/users/friend-requests'),
};

// Friend request services
export const friendRequestService = {
  sendFriendRequest: (receiverId) => api.post('/friend-requests', { receiverId }),
  acceptFriendRequest: (requestId) => api.put(`/friend-requests/${requestId}/accept`),
  rejectFriendRequest: (requestId) => api.put(`/friend-requests/${requestId}/reject`),
  getPendingRequests: () => api.get('/friend-requests/pending'),
};

export default api;
