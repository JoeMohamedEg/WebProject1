import { API_URL } from './config.js';

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(API_URL + path, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch {
    throw new Error("Can't reach the server. Is the API running?");
  }
  if (!response.ok) {
    throw new Error(`Request failed (${response.status}).`);
  }
  return response.json();
}

export const authApi = {
  async findByEmail(email) {
    const users = await request(`/users?email=${encodeURIComponent(email)}`);
    return users.filter((user) => user.email === email);
  },

  create(user) {
    return request('/users', { method: 'POST', body: JSON.stringify(user) });
  },
};

export const candleApi = {
  list() {
    return request('/candles');
  },

  create(candle) {
    return request('/candles', { method: 'POST', body: JSON.stringify(candle) });
  },

  update(id, candle) {
    return request(`/candles/${id}`, { method: 'PUT', body: JSON.stringify(candle) });
  },

  remove(id) {
    return request(`/candles/${id}`, { method: 'DELETE' });
  },
};
