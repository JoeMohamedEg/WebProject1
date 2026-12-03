import { PAGES } from './config.js';
import { authApi } from './api.js';
import { getSession, saveSession } from './session.js';
import { $, showError, hideError, setLoading } from './helpers.js';

function setupRegisterForm() {
  const form = $('#register-form');
  const errorBox = $('#form-error');
  const submitButton = form.querySelector('.submit');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    hideError(errorBox);

    const formData = new FormData(form);
    const name = formData.get('name').trim();
    const email = formData.get('email').trim().toLowerCase();
    const password = formData.get('password');

    if (password !== formData.get('confirm')) {
      showError(errorBox, 'Passwords do not match.');
      return;
    }

    setLoading(submitButton, true, 'Creating account...');
    try {
      const sameEmail = await authApi.findByEmail(email);
      if (sameEmail.length > 0) {
        throw new Error('This email is already registered.');
      }
      const user = await authApi.create({ name, email, password, role: 'user' });
      saveSession(user, false);
      location.href = PAGES.storefront;
    } catch (error) {
      showError(errorBox, error.message);
    } finally {
      setLoading(submitButton, false);
    }
  });
}

const session = getSession();

if (session) {
  location.replace(session.role === 'admin' ? PAGES.dashboard : PAGES.storefront);
} else {
  setupRegisterForm();
}
