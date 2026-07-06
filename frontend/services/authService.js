import axios from 'axios';

const API_BASE = 'http://localhost:5000/api/auth'; // Backend auth endpoint (port 5000)

// Save auth data to localStorage
const saveAuthData = (token, user) => {
  localStorage.setItem('authToken', token);
  localStorage.setItem('authUser', JSON.stringify(user));
};

// Clear auth data
const clearAuthData = () => {
  localStorage.removeItem('authToken');
  localStorage.removeItem('authUser');
};

// Get token
const getToken = () => localStorage.getItem('authToken');

// Get user
const getStoredUser = () => {
  const userStr = localStorage.getItem('authUser');
  return userStr ? JSON.parse(userStr) : null;
};

// Axios instance with auth header
const api = axios.create({
  baseURL: API_BASE,
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Login
export const login = async (email, password) => {
  const response = await api.post('/login', { email, password });
  if (response.data.success) {
    saveAuthData(response.data.token, response.data.user);
  }
  return response.data;
};

// Register
export const register = async (userData) => {
  const response = await api.post('/register', userData);
  if (response.data.success) {
    saveAuthData(response.data.token, response.data.user);
  }
  return response.data;
};

// Get current user
export const getCurrentUser = async () => {
  const response = await api.get('/me');
  return response.data;
};

// Logout
export const logout = () => {
  clearAuthData();
};

// Check if authenticated (token exists)
export const isAuthenticated = () => !!getToken();

// Restore auth state
export const restoreAuth = () => {
  const token = getToken();
  const user = getStoredUser();
  return { token, user };
};

