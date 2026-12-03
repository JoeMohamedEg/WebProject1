# Login, Register and Dashboard: how to connect them to the rest of the project

## Folder structure

```
index.html            <- landing page (teammates)
pages/
  login.html
  register.html
  dashboard.html
css/
  global.css          <- colors (CSS variables), fonts, reset, .btn, .field, .form-error. Link it on EVERY page, first.
  auth.css            <- login + register only
  dashboard.css       <- dashboard only
js/
  config.js           <- API_URL, categories, page names. The only place to change settings.
  api.js              <- every request to the server (authApi, candleApi)
  session.js          <- getSession(), isLoggedIn(), saveSession(), clearSession()
  helpers.js          <- $, show, hide, setLoading, escapeHtml, money, stockStatus
  login.js / register.js / dashboard.js   <- one file per page
```

Merge by copying these folders into the main project. Other pages should add their own files
(for example `css/landing.css`, `js/landing.js`) and not edit the files above.

## Linking from the landing page (index.html is in the root, so links start with `pages/`)

```html
<a href="pages/login.html">Login</a>
<a href="pages/register.html">Register</a>
<a href="pages/dashboard.html">Dashboard</a>
```

Show Login or Dashboard in the navbar depending on the user:

```html
<script type="module">
  import { isLoggedIn } from './js/session.js';
  if (isLoggedIn()) { /* show "Dashboard", hide "Login" */ }
</script>
```

## Rules for everyone

- Every page uses `<script type="module">`. Use it for your own scripts too, so you can `import` the shared files.
- Use the colors from `global.css` (`var(--button-brown)`, `var(--primary-bg)`, ...) and not hard-coded colors.
  This makes the Dark Mode bonus a matter of redefining these variables.
- All server requests go through `js/api.js`. Add new endpoints there.
- `<link>` Google Fonts (Roboto) on any new page, `global.css` expects it.

## Before deploying

`API_URL` in `js/config.js` is `http://localhost:3000`, which only works on your own computer.
For GitHub Pages / Vercel, host the API online (MockAPI.io, or json-server deployed on a service like Render)
and put its URL in `API_URL`. The API needs two resources: `users` and `candles`.

## Data shapes

- user: `{ id, name, email, password }`
- candle: `{ id, name, scent, category, price, stock, sku }`
