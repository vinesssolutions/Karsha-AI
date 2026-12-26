<<<<<<< HEAD
const API_BASE = import.meta.env.VITE_API_BASE || '';
const TOKEN_KEY = 'karsha_auth_token';

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setAuthToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request(path, options = {}) {
  const token = getAuthToken();
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
=======
const API_BASE = (import.meta.env.VITE_API_BASE || '/api').replace(/\/$/, '');

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
>>>>>>> daf9f0c8887935f11177ed9d1db56f6b2bae8587
      ...(options.headers || {}),
    },
    ...options,
  });
<<<<<<< HEAD
  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try {
      const err = await res.json();
      msg = err.detail || err.message || msg;
    } catch {
      // ignore non-JSON body
    }
    throw new Error(msg);
  }
  return res.json();
}

export const api = {
  health: () => request('/api/health'),

  // Auth
  signup: (payload) =>
    request('/api/auth/signup', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request('/api/auth/me'),
  logout: () => request('/api/auth/logout', { method: 'POST' }),

  // Location & Live Snapshot
  reverseGeocode: (lat, lon) => request(`/api/location/reverse?lat=${lat}&lon=${lon}`),
  searchPlaces: (q) => request(`/api/location/search?q=${encodeURIComponent(q)}`),
  liveSnapshot: (lat, lon) => request(`/api/live/snapshot?lat=${lat}&lon=${lon}`),
  liveWeather: (lat, lon) => request(`/api/weather/live?lat=${lat}&lon=${lon}`),
  liveSoil: (lat, lon, state = '') =>
    request(`/api/soil/live?lat=${lat}&lon=${lon}&state=${encodeURIComponent(state)}`),

  // Soil Analysis & History
  analyzeSoil: (payload) =>
    request('/api/soil/analyze', { method: 'POST', body: JSON.stringify(payload) }),
  getSoilReports: () => request('/api/soil/reports'),
  deleteSoilReport: (id) => request(`/api/soil/reports/${id}`, { method: 'DELETE' }),

  // Crops & Crop Plans
  recommendCrops: (payload) =>
    request('/api/crops/recommend', { method: 'POST', body: JSON.stringify(payload) }),
  getCropPlans: () => request('/api/crops/plans'),
  saveCropPlan: (payload) =>
    request('/api/crops/plans', { method: 'POST', body: JSON.stringify(payload) }),
  deleteCropPlan: (id) => request(`/api/crops/plans/${id}`, { method: 'DELETE' }),

  // Live Local & Global Market Prices
  getMarketPrices: (state = 'Tamil Nadu', district = '', q = '') =>
    request(
      `/api/market/prices?state=${encodeURIComponent(state)}&district=${encodeURIComponent(
        district,
      )}&q=${encodeURIComponent(q)}`,
    ),

  // Govt Schemes & Loans
  getSchemes: (state = 'Tamil Nadu', category = 'All', q = '') =>
    request(
      `/api/schemes?state=${encodeURIComponent(state)}&category=${encodeURIComponent(
        category,
      )}&q=${encodeURIComponent(q)}`,
    ),

  // Crop Disease / Health Scan
  analyzeDisease: (payload) =>
    request('/api/disease/analyze', { method: 'POST', body: JSON.stringify(payload) }),
  getDiseaseScans: () => request('/api/disease/scans'),
  deleteDiseaseScan: (id) => request(`/api/disease/scans/${id}`, { method: 'DELETE' }),

  // AI Chatbot
  getChatHistory: (sessionId = 'default') =>
    request(`/api/chat/history?session_id=${encodeURIComponent(sessionId)}`),
  sendChat: (payload) =>
    request('/api/chat', { method: 'POST', body: JSON.stringify(payload) }),
  clearChat: (sessionId = 'default') =>
    request(`/api/chat/history?session_id=${encodeURIComponent(sessionId)}`, {
      method: 'DELETE',
    }),

  // Marketplace & Enquiries
  getListings: (cat = 'All', q = '') =>
    request(`/api/marketplace/listings?cat=${encodeURIComponent(cat)}&q=${encodeURIComponent(q)}`),
  createListing: (payload) =>
    request('/api/marketplace/listings', { method: 'POST', body: JSON.stringify(payload) }),
  deleteListing: (id) => request(`/api/marketplace/listings/${id}`, { method: 'DELETE' }),
  getEnquiries: () => request('/api/enquiries'),
  createEnquiry: (payload) =>
    request('/api/enquiries', { method: 'POST', body: JSON.stringify(payload) }),
  updateEnquiryStatus: (id, status) =>
    request(`/api/enquiries/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),

  // Knowledge Hub Articles
  getArticles: (cat = 'All', q = '') =>
    request(`/api/articles?cat=${encodeURIComponent(cat)}&q=${encodeURIComponent(q)}`),
  toggleBookmark: (id) => request(`/api/articles/${id}/bookmark`, { method: 'PATCH' }),

  // Profile, Farms & Tasks
  getProfile: () => request('/api/profile'),
  saveProfile: (payload) =>
    request('/api/profile', { method: 'POST', body: JSON.stringify(payload) }),
  getFarms: () => request('/api/farms'),
  createFarm: (payload) =>
    request('/api/farms', { method: 'POST', body: JSON.stringify(payload) }),
  deleteFarm: (id) => request(`/api/farms/${id}`, { method: 'DELETE' }),
  getTasks: () => request('/api/tasks'),
  createTask: (payload) =>
    request('/api/tasks', { method: 'POST', body: JSON.stringify(payload) }),
  updateTaskStatus: (id, status) =>
    request(`/api/tasks/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  deleteTask: (id) => request(`/api/tasks/${id}`, { method: 'DELETE' }),
=======

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const data = await response.json();
      if (typeof data?.detail === 'string') {
        message = data.detail;
      }
    } catch {
      // keep default error message
    }
    throw new Error(message);
  }

  if (response.status === 204) return null;
  return response.json();
}

export const api = {
  health: () => request('/health'),
  getSystemStatus: () => request('/system/status'),

  getProfile: () => request('/auth/profile'),
  saveProfile: (payload) =>
    request('/auth/profile', { method: 'POST', body: JSON.stringify(payload) }),

  getMessages: () => request('/assistant/messages'),
  sendMessage: (payload) =>
    request('/assistant/messages', { method: 'POST', body: JSON.stringify(payload) }),
  clearMessages: (lang = 'en') =>
    request(`/assistant/messages?lang=${encodeURIComponent(lang)}`, { method: 'DELETE' }),

  getWeather: ({ location, lat, lon } = {}) => {
    const params = new URLSearchParams();
    if (typeof lat === 'number' && typeof lon === 'number') {
      params.set('lat', String(lat));
      params.set('lon', String(lon));
    } else if (location) {
      params.set('location', location);
    }
    return request(`/weather?${params.toString()}`);
  },

  getSoilRecords: () => request('/soil/records'),
  analyzeSoil: (payload) =>
    request('/soil/analyze', { method: 'POST', body: JSON.stringify(payload) }),

  getCropPlans: () => request('/crops/plans'),
  recommendCrops: (payload) =>
    request('/crops/recommend', { method: 'POST', body: JSON.stringify(payload) }),

  getDiseaseReports: () => request('/disease/reports'),
  createDiseaseReport: (payload) =>
    request('/disease/reports', { method: 'POST', body: JSON.stringify(payload) }),
  deleteDiseaseReport: (id) =>
    request(`/disease/reports/${id}`, { method: 'DELETE' }),

  getProducts: (category = 'All', search = '') => {
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    if (search.trim()) params.set('search', search.trim());
    return request(`/marketplace/products?${params.toString()}`);
  },
  createProduct: (payload) =>
    request('/marketplace/products', { method: 'POST', body: JSON.stringify(payload) }),
  getEnquiries: () => request('/marketplace/enquiries'),
  createEnquiry: (payload) =>
    request('/marketplace/enquiries', { method: 'POST', body: JSON.stringify(payload) }),

  getArticles: () => request('/learn/articles'),
  getArticle: (id) => request(`/learn/articles/${id}`),

  getWorkspaceSummary: (kind) =>
    request(`/workspace/summary?kind=${encodeURIComponent(kind)}`),
  createTask: (payload) =>
    request('/workspace/tasks', { method: 'POST', body: JSON.stringify(payload) }),
  updateTask: (id, completed) =>
    request(`/workspace/tasks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ completed }),
    }),

  getAdminOverview: () => request('/admin/overview'),
>>>>>>> daf9f0c8887935f11177ed9d1db56f6b2bae8587
};
