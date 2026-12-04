import { LOW_STOCK_LIMIT } from './config.js';

export const $ = (selector) => document.querySelector(selector);

export function showError(box, message) {
  box.textContent = message;
  box.hidden = false;
}

export function hideError(box) {
  box.textContent = '';
  box.hidden = true;
}

export function setLoading(button, isLoading, loadingText) {
  if (!button.dataset.label) {
    button.dataset.label = button.textContent;
  }
  button.disabled = isLoading;
  button.textContent = isLoading ? loadingText : button.dataset.label;
}

export function escapeHtml(value) {
  const replacements = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value).replace(/[&<>"']/g, (char) => replacements[char]);
}

export const money = new Intl.NumberFormat('en-EG', { style: 'currency', currency: 'EGP' });

export function stockStatus(stock) {
  if (stock <= 0) return { className: 'out', label: 'Out of stock' };
  if (stock <= LOW_STOCK_LIMIT) return { className: 'low', label: 'Low stock' };
  return { className: 'in-stock', label: 'In stock' };
}
