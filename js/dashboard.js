import { CATEGORIES, LOW_STOCK_LIMIT, PAGES } from './config.js';
import { candleApi } from './api.js';
import { getSession, clearSession } from './session.js';
import { $, showError, hideError, setLoading, escapeHtml, money, stockStatus } from './helpers.js';

let candles = [];
let searchText = '';
let selectedCategory = '';
let sortField = '';
let sortDirection = 'asc';

const tableBody = $('#candle-body');
const emptyMessage = $('#empty-row');
const pageError = $('#page-error');
const dialog = $('#candle-dialog');
const dialogForm = $('#candle-form');
const dialogError = $('#dialog-error');
const saveButton = $('#save-btn');

function getVisibleCandles() {
  const text = searchText.toLowerCase();

  const list = candles.filter((candle) => {
    const inCategory = !selectedCategory || candle.category === selectedCategory;
    const searchable = [candle.name, candle.scent, candle.sku].join(' ').toLowerCase();
    return inCategory && searchable.includes(text);
  });

  if (sortField) {
    list.sort((a, b) => {
      const first = a[sortField];
      const second = b[sortField];
      const result = typeof first === 'number' ? first - second : String(first).localeCompare(String(second));
      return sortDirection === 'asc' ? result : -result;
    });
  }

  return list;
}

function buildRow(candle) {
  const status = stockStatus(candle.stock);
  const id = escapeHtml(candle.id);

  return `
    <tr>
      <td>
        <div class="product">
          <div class="thumb">${escapeHtml(candle.name.charAt(0).toUpperCase())}</div>
          <div>
            <div class="product-name">${escapeHtml(candle.name)}</div>
            <div class="product-sku">${escapeHtml(candle.sku)}</div>
          </div>
        </div>
      </td>
      <td>${escapeHtml(candle.scent)}</td>
      <td>${escapeHtml(candle.category)}</td>
      <td>${money.format(candle.price)}</td>
      <td>${candle.stock}</td>
      <td><span class="badge ${status.className}">${status.label}</span></td>
      <td>
        <button class="action" type="button" data-action="edit" data-id="${id}">Edit</button>
        <button class="action danger" type="button" data-action="delete" data-id="${id}">Delete</button>
      </td>
    </tr>`;
}

function showStats() {
  const outOfStock = candles.filter((candle) => candle.stock <= 0).length;
  const lowStock = candles.filter((candle) => candle.stock > 0 && candle.stock <= LOW_STOCK_LIMIT).length;

  $('#stat-total').textContent = candles.length;
  $('#stat-in').textContent = candles.length - outOfStock - lowStock;
  $('#stat-low').textContent = lowStock;
  $('#stat-out').textContent = outOfStock;
}

function showSortArrows() {
  document.querySelectorAll('th[data-sort]').forEach((header) => {
    const arrow = header.querySelector('.sort-arrow');

    if (header.dataset.sort !== sortField) {
      arrow.textContent = '';
      header.setAttribute('aria-sort', 'none');
    } else if (sortDirection === 'asc') {
      arrow.textContent = '▲';
      header.setAttribute('aria-sort', 'ascending');
    } else {
      arrow.textContent = '▼';
      header.setAttribute('aria-sort', 'descending');
    }
  });
}

function render() {
  const list = getVisibleCandles();
  tableBody.innerHTML = list.map(buildRow).join('');
  emptyMessage.hidden = list.length > 0;
  showStats();
  showSortArrows();
}

async function loadCandles() {
  emptyMessage.textContent = 'Loading candles...';
  emptyMessage.hidden = false;

  try {
    candles = await candleApi.list();
    hideError(pageError);
  } catch (error) {
    candles = [];
    showError(pageError, error.message);
  }

  emptyMessage.textContent = 'No candles found.';
  render();
}

function makeSku() {
  let highest = 1000;
  candles.forEach((candle) => {
    const number = parseInt(String(candle.sku).replace('CND-', ''), 10);
    if (number > highest) highest = number;
  });
  return `CND-${highest + 1}`;
}

function openDialog(candle) {
  hideError(dialogError);
  dialogForm.reset();
  $('#dialog-title').textContent = candle ? 'Edit candle' : 'Add candle';
  $('#candle-id').value = candle ? candle.id : '';

  if (candle) {
    $('#candle-name').value = candle.name;
    $('#candle-scent').value = candle.scent;
    $('#candle-category').value = candle.category;
    $('#candle-price').value = candle.price;
    $('#candle-stock').value = candle.stock;
  }

  dialog.showModal();
}

async function saveCandle(event) {
  event.preventDefault();
  hideError(dialogError);

  const formData = new FormData(dialogForm);
  const id = formData.get('id');
  const values = {
    name: formData.get('name').trim(),
    scent: formData.get('scent').trim(),
    category: formData.get('category'),
    price: Number(formData.get('price')),
    stock: parseInt(formData.get('stock'), 10),
  };

  setLoading(saveButton, true, 'Saving...');
  try {
    if (id) {
      const oldCandle = candles.find((candle) => String(candle.id) === id);
      await candleApi.update(id, { ...oldCandle, ...values });
    } else {
      await candleApi.create({ ...values, sku: makeSku() });
    }
    dialog.close();
    await loadCandles();
  } catch (error) {
    showError(dialogError, error.message);
  } finally {
    setLoading(saveButton, false);
  }
}

async function handleTableClick(event) {
  const button = event.target.closest('[data-action]');
  if (!button) return;

  const candle = candles.find((item) => String(item.id) === button.dataset.id);
  if (!candle) return;

  if (button.dataset.action === 'edit') {
    openDialog(candle);
    return;
  }

  if (!confirm(`Delete "${candle.name}"?`)) return;

  try {
    await candleApi.remove(candle.id);
    await loadCandles();
  } catch (error) {
    showError(pageError, error.message);
  }
}

function sortBy(field) {
  if (sortField !== field) {
    sortField = field;
    sortDirection = 'asc';
  } else if (sortDirection === 'asc') {
    sortDirection = 'desc';
  } else {
    sortField = '';
  }
  render();
}

function setupPage(session) {
  $('#user-email').textContent = session.email;
  $('#user-avatar').textContent = (session.name || session.email).charAt(0).toUpperCase();

  const options = CATEGORIES.map((category) => `<option>${escapeHtml(category)}</option>`).join('');
  $('#category-filter').insertAdjacentHTML('beforeend', options);
  $('#candle-category').innerHTML = options;
}

function setupEvents() {
  $('#logout-btn').addEventListener('click', () => {
    clearSession();
    location.href = PAGES.login;
  });

  $('#add-btn').addEventListener('click', () => openDialog(null));
  $('#cancel-btn').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialogForm.addEventListener('submit', saveCandle);
  tableBody.addEventListener('click', handleTableClick);

  $('#search-input').addEventListener('input', (event) => {
    searchText = event.target.value.trim();
    render();
  });

  $('#category-filter').addEventListener('change', (event) => {
    selectedCategory = event.target.value;
    render();
  });

  document.querySelectorAll('th[data-sort]').forEach((header) => {
    header.querySelector('.sort-btn').addEventListener('click', () => sortBy(header.dataset.sort));
  });
}

const session = getSession();

if (!session) {
  location.replace(PAGES.login);
} else if (session.role !== 'admin') {
  location.replace(PAGES.storefront);
} else {
  setupPage(session);
  setupEvents();
  loadCandles();
}
