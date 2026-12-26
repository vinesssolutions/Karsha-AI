const API_BASE = (import.meta.env.VITE_API_BASE || '/api').replace(/\/$/, '');

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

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
};
