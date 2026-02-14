import apiClient, { setAccessToken, getAccessToken } from './apiClient';

const isTokenExpired = (token) => {
  if (!token) return true;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.exp * 1000 < Date.now();
  } catch {
    return true;
  }
};

export const authService = {
  register: async (data) => {
    const response = await apiClient.post('/auth/register', data);
    setAccessToken(response.data.access_token);
    return response.data;
  },

  login: async (data) => {
    const response = await apiClient.post('/auth/login', data);
    setAccessToken(response.data.access_token);
    return response.data;
  },

  refresh: async () => {
    const response = await apiClient.post('/auth/refresh');
    setAccessToken(response.data.access_token);
    return response.data;
  },

  logout: async () => {
    await apiClient.post('/auth/logout');
    setAccessToken(null);
  },

  getMe: async () => {
    const response = await apiClient.get('/auth/me');
    return response.data;
  },
};

export const getAuthToken = () => getAccessToken();
export const isAuthenticated = () => {
  const token = getAccessToken();
  return token && !isTokenExpired(token);
};
