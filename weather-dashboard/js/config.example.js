/**
 * SkyPulse — Local Weather Configuration Template
 *
 * Copy this file to `js/config.js` (which is gitignored) if you prefer
 * configuring an API key via file instead of the in-app Settings modal.
 * NEVER commit a real API key to source control.
 *
 * Note: To avoid 404 console errors when `js/config.js` is absent,
 * `index.html` loads `js/config.example.js` by default. You can either:
 *   1. Paste your key directly in the in-app API Key Settings modal
 *      (stored in browser localStorage under `weather_owm_api_key`), OR
 *   2. Copy this file to `js/config.js`, add your key, and switch the
 *      script tag in `index.html` locally (do not commit `js/config.js`).
 */
window.WEATHER_CONFIG = {
  API_KEY: 'YOUR_OPENWEATHER_API_KEY',
  DEFAULT_CITY: '',
  UNITS: 'metric',
  REQUEST_TIMEOUT_MS: 10000
};
