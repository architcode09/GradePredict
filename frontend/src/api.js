/**
 * API Configuration & Helper Functions
 * 
 * Centralized API calls to the FastAPI backend.
 * All requests include JWT token from localStorage.
 */

const API_BASE = 'http://localhost:8000';

/**
 * Get the stored JWT token
 */
function getToken() {
  return localStorage.getItem('token');
}

/**
 * Build authorization headers
 */
function authHeaders() {
  const token = getToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

/**
 * Generic fetch wrapper with error handling
 */
async function apiFetch(endpoint, options = {}) {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      ...authHeaders(),
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || 'Something went wrong');
  }

  return data;
}

// ─── AUTH API ───

export async function signup(name, email, password) {
  const data = await apiFetch('/signup', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
  localStorage.setItem('token', data.access_token);
  localStorage.setItem('user', JSON.stringify(data.user));
  return data;
}

export async function login(email, password) {
  const data = await apiFetch('/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  localStorage.setItem('token', data.access_token);
  localStorage.setItem('user', JSON.stringify(data.user));
  return data;
}

export function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

export function getStoredUser() {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
}

export function isAuthenticated() {
  return !!getToken();
}

// ─── PREDICTION API ───

export async function predict(inputData) {
  return apiFetch('/predict', {
    method: 'POST',
    body: JSON.stringify(inputData),
  });
}

// ─── HISTORY API ───

export async function getHistory() {
  return apiFetch('/history');
}

// ─── MODEL INFO API ───

export async function getModelInfo() {
  return apiFetch('/model-info');
}

// ─── USER API ───

export async function getMe() {
  return apiFetch('/me');
}
