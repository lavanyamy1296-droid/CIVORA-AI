
const API_BASE = '/api';
const TOKEN_KEY = 'civora_access_token';

function getToken() {
  return sessionStorage.getItem(TOKEN_KEY);
}

function setToken(token) {
  sessionStorage.setItem(TOKEN_KEY, token);
}

function clearToken() {
  sessionStorage.removeItem(TOKEN_KEY);
}

async function request(path, options = {}) {
  const token = getToken();

  const headers = {
    ...options.headers,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data?.detail) message = data.detail;
    } catch {
      // Ignore JSON parse failure
    }
    throw new Error(message);
  }

  return res.json();
}

export const api = {
  // Authentication
  register: (payload) =>
    request('/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  login: async (payload) => {
    const data = await request('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    setToken(data.access_token);
    return data;
  },

  getMe: () => request('/auth/me'),

  logout: () => clearToken(),

  // Existing APIs
  health: () => request('/health'),

  getNotifications: () => request('/notifications'),

  getNotification: (id) =>
    request(`/notifications/${encodeURIComponent(id)}`),

  searchNotifications: (payload) =>
    request('/notifications/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  toggleSaveNotification: (id) =>
    request(`/notifications/${encodeURIComponent(id)}/toggle-save`, {
      method: 'POST',
    }),

  uploadNotice: (file) => {
    const form = new FormData();
    form.append('file', file);
    return request('/analyze/upload', {
      method: 'POST',
      body: form,
    });
  },

  explainText: (text, language = 'en') =>
    request('/analyze/explain', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, language }),
    }),

  translateText: (text, target_language) =>
    request('/analyze/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, target_language }),
    }),

  chat: (message, language = 'en', context_notice_id = null) =>
    request('/analyze/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, language, context_notice_id }),
    }),

  getDeadlines: () => request('/deadlines'),

  saveDeadline: (payload) =>
    request('/deadlines', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  updateDeadline: (id, payload) =>
    request(`/deadlines/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  generateObjection: (payload) =>
    request('/objections/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
};
