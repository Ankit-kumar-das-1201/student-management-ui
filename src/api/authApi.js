import axiosClient, { API_BASE_URL, TOKEN_STORAGE_KEY } from './axiosClient';

export const GOOGLE_OAUTH_URL = `${API_BASE_URL}/oauth2/authorization/google`;

export async function registerUser({ username, password }) {
  const response = await axiosClient.post('/api/v1/auth/register', {
    username,
    password,
  });
  return response.data; // UserRegisterResponse: { username, message }
}

export async function loginUser({ username, password }) {
  const response = await axiosClient.post('/api/v1/auth/login', {
    username,
    password,
  });
  return response.data; // LoginResponse: { accessToken }
}

export async function getCurrentUser() {
  const response = await axiosClient.get('/api/v1/users/me');
  return response.data; // UserProfileResponse: { id, username, email, provider, roles }
}

export function saveAccessToken(token) {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
}

export function getAccessToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function clearAccessToken() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
}
