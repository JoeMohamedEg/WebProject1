import { PAGES } from './config.js';
import { authApi } from './api.js';
import { getSession, saveSession } from './session.js';
import { $, showError, hideError, setLoading } from './helpers.js';

function setupLoginForm() {
  const form = $('#login-form');
  const errorBox = $('#form-error');
  const submitButton = form.querySelector('.submit');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    hideError(errorBox);

    const formData = new FormData(form);
    const email = formData.get('email').trim().toLowerCase();
    const password = formData.get('password');
    const remember = formData.get('remember') === 'on';

    setLoading(submitButton, true, 'Logging in...');
    try {
      const users = await authApi.findByEmail(email);
      const user = users[0];
      if (!user || user.password !== password) {
        throw new Error('Wrong email or password.');
      }
      saveSession(user, remember);
      location.href = user.role === 'admin' ? PAGES.dashboard : PAGES.storefront;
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
  setupLoginForm();
}
