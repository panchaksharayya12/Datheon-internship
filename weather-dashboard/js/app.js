/**
 * SkyPulse — Main Application Controller
 * Coordinates localStorage persistence, API key resolution, live search,
 * browser geolocation, instant unit conversion, recent searches, and modal UX.
 */
(function () {
  'use strict';

  const STORAGE_KEYS = {
    API_KEY: 'weather_owm_api_key',
    UNIT: 'weather_temp_unit',
    RECENT: 'weather_recent_cities',
    LAST_QUERY: 'weather_last_query'
  };

  const MAX_RECENT_CITIES = 6;
  const F = window.SkyPulseForecast;
  const Api = window.SkyPulseApi;
  const UI = window.SkyPulseUI;

  const state = {
    unit: 'metric',
    recentCities: [],
    currentBundle: null,
    expandedDateKey: null,
    lastQuery: null, // { type: 'city', value } | { type: 'coords', lat, lon }
    isLoading: false,
    clockTimerId: null,
    lastFocusedBeforeModal: null
  };

  /* ── Safe localStorage Helpers ───────────────────────────────────────── */

  function readStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (_) {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
      return true;
    } catch (_) {
      return false;
    }
  }

  function removeStorage(key) {
    try {
      window.localStorage.removeItem(key);
      return true;
    } catch (_) {
      return false;
    }
  }

  /* ── API Key Resolution (localStorage -> config.example.js / config.js) ─ */

  function resolveApiKey() {
    const saved = readStorage(STORAGE_KEYS.API_KEY);
    if (saved && !F.isPlaceholderApiKey(saved)) {
      return { key: saved.trim(), source: 'localStorage' };
    }
    const cfg = window.WEATHER_CONFIG;
    if (cfg && cfg.API_KEY && !F.isPlaceholderApiKey(cfg.API_KEY)) {
      return { key: cfg.API_KEY.trim(), source: 'config' };
    }
    return { key: '', source: 'none' };
  }

  function refreshApiKeyStatusUI() {
    const info = resolveApiKey();
    UI.updateKeyStatusIndicator(info.source);
    return info;
  }

  /* ── Unit Toggle (Zero Redundant API Calls) ──────────────────────────── */

  function loadPreferences() {
    const storedUnit = readStorage(STORAGE_KEYS.UNIT);
    const configUnit =
      window.WEATHER_CONFIG && window.WEATHER_CONFIG.UNITS === 'imperial'
        ? 'imperial'
        : 'metric';
    state.unit =
      storedUnit === 'imperial' || storedUnit === 'metric' ? storedUnit : configUnit;

    try {
      const rawRecent = readStorage(STORAGE_KEYS.RECENT);
      const parsed = rawRecent ? JSON.parse(rawRecent) : [];
      if (Array.isArray(parsed)) {
        state.recentCities = parsed
          .filter((item) => typeof item === 'string' && item.trim().length >= 2)
          .slice(0, MAX_RECENT_CITIES);
      }
    } catch (_) {
      state.recentCities = [];
    }

    syncUnitButtons();
  }

  function syncUnitButtons() {
    const btnC = document.getElementById('unitCBtn');
    const btnF = document.getElementById('unitFBtn');
    if (btnC) {
      const isC = state.unit === 'metric';
      btnC.classList.toggle('is-active', isC);
      btnC.setAttribute('aria-pressed', String(isC));
    }
    if (btnF) {
      const isF = state.unit === 'imperial';
      btnF.classList.toggle('is-active', isF);
      btnF.setAttribute('aria-pressed', String(isF));
    }
  }

  function setUnit(nextUnit) {
    if (nextUnit !== 'metric' && nextUnit !== 'imperial') return;
    if (state.unit === nextUnit) return;
    state.unit = nextUnit;
    writeStorage(STORAGE_KEYS.UNIT, nextUnit);
    syncUnitButtons();

    if (state.currentBundle) {
      UI.renderDashboard(state.currentBundle, state.unit, state.expandedDateKey);
      UI.showToast(
        nextUnit === 'imperial' ? 'Switched to Fahrenheit (°F, mph)' : 'Switched to Celsius (°C, km/h)',
        'info',
        2200
      );
    }
  }

  /* ── Recent Searches Management ──────────────────────────────────────── */

  function saveRecentCities() {
    writeStorage(STORAGE_KEYS.RECENT, JSON.stringify(state.recentCities));
  }

  function addRecentCity(cityName) {
    const clean = typeof cityName === 'string' ? cityName.trim() : '';
    if (!clean) return;
    const lower = clean.toLowerCase();
    state.recentCities = [
      clean,
      ...state.recentCities.filter((item) => item.toLowerCase() !== lower)
    ].slice(0, MAX_RECENT_CITIES);
    saveRecentCities();
    const active = state.currentBundle && state.currentBundle.current ? state.currentBundle.current.name : '';
    UI.renderRecentSearches(state.recentCities, active);
  }

  function removeRecentCity(cityName) {
    const lower = (cityName || '').toLowerCase();
    state.recentCities = state.recentCities.filter((item) => item.toLowerCase() !== lower);
    saveRecentCities();
    const active = state.currentBundle && state.currentBundle.current ? state.currentBundle.current.name : '';
    UI.renderRecentSearches(state.recentCities, active);
  }

  function clearRecentCities() {
    state.recentCities = [];
    saveRecentCities();
    UI.renderRecentSearches(state.recentCities, '');
    UI.showToast('Cleared recent searches.', 'info', 2200);
  }

  /* ── Live Weather Fetching Flow ──────────────────────────────────────── */

  function setSearchBusy(busy) {
    state.isLoading = busy;
    const searchBtn = document.getElementById('searchSubmitBtn');
    const locBtn = document.getElementById('geoLocationBtn');
    if (searchBtn) {
      searchBtn.disabled = busy;
      searchBtn.classList.toggle('is-loading', busy);
    }
    if (locBtn) {
      locBtn.disabled = busy;
    }
  }

  function setSearchValidationError(message) {
    const errEl = document.getElementById('searchFeedback');
    const form = document.getElementById('searchForm');
    if (errEl) {
      errEl.textContent = message || '';
      errEl.hidden = !message;
    }
    if (form) {
      form.classList.toggle('has-error', Boolean(message));
    }
  }

  async function executeWeatherFetch(query, options = {}) {
    const { key } = resolveApiKey();
    state.lastQuery = query;

    if (!key) {
      UI.renderInlineBanner(null);
      if (!state.currentBundle) {
        UI.renderSetupState();
      }
      openApiKeyModal('Enter your OpenWeatherMap API key to fetch live weather.');
      return;
    }

    UI.renderInlineBanner(null);
    setSearchValidationError('');
    setSearchBusy(true);

    // Show full skeleton only when no previous live dashboard is visible
    if (!state.currentBundle || options.forceSkeleton) {
      UI.renderSkeletonLoader();
    }

    try {
      let bundle;
      if (query.type === 'coords') {
        bundle = await Api.fetchWeatherBundleByCoords(query.lat, query.lon, key);
      } else {
        bundle = await Api.fetchWeatherBundleByCity(query.value, key);
      }

      state.currentBundle = bundle;
      state.expandedDateKey = null;

      // Record canonical city label from API response
      const canonicalCity = bundle.current.name;
      const country = bundle.current.sys && bundle.current.sys.country ? `, ${bundle.current.sys.country}` : '';
      const displayLabel = country ? `${canonicalCity}${country}` : canonicalCity;

      addRecentCity(displayLabel);
      writeStorage(STORAGE_KEYS.LAST_QUERY, JSON.stringify({ type: 'city', value: displayLabel }));

      UI.renderDashboard(bundle, state.unit, state.expandedDateKey);
      UI.renderRecentSearches(state.recentCities, displayLabel);
      startClockTicker();

      if (bundle.forecastError) {
        UI.showToast('Current weather loaded, but the 5-day forecast failed to load.', 'warning', 4500);
      } else if (!options.silent) {
        UI.showToast(`Live weather updated for ${displayLabel}.`, 'success', 2600);
      }
    } catch (error) {
      if (state.currentBundle) {
        // Keep last valid live weather intact — NEVER overwrite with fake data
        UI.renderInlineBanner(error);
        UI.showToast(error.userMessage || error.message, 'error', 5000);
      } else {
        UI.renderErrorState(error);
      }
    } finally {
      setSearchBusy(false);
    }
  }

  function startClockTicker() {
    if (state.clockTimerId !== null) {
      clearInterval(state.clockTimerId);
    }
    state.clockTimerId = setInterval(() => {
      UI.updateLiveCityClock();
    }, 30000);
  }

  /* ── Search Form & Geolocation ───────────────────────────────────────── */

  function handleSearchSubmit(event) {
    event.preventDefault();
    const input = document.getElementById('citySearchInput');
    if (!input) return;

    const validation = F.validateCityInput(input.value);
    if (!validation.valid) {
      setSearchValidationError(validation.error);
      input.focus();
      return;
    }

    setSearchValidationError('');
    executeWeatherFetch({ type: 'city', value: validation.value });
  }

  function syncClearSearchBtn() {
    const input = document.getElementById('citySearchInput');
    const clearBtn = document.getElementById('clearSearchBtn');
    if (!input || !clearBtn) return;
    clearBtn.hidden = input.value.length === 0;
  }

  function handleUseMyLocation() {
    const { key } = resolveApiKey();
    if (!key) {
      openApiKeyModal('Configure your API key first to look up live weather at your location.');
      return;
    }

    if (!navigator.geolocation) {
      UI.showToast('Geolocation is not supported by your browser. Please search by city name.', 'error', 4800);
      return;
    }

    const locBtn = document.getElementById('geoLocationBtn');
    if (locBtn) {
      locBtn.disabled = true;
      locBtn.classList.add('is-loading');
    }
    UI.showToast('Requesting your current location…', 'info', 2400);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (locBtn) locBtn.classList.remove('is-loading');
        const { latitude, longitude } = position.coords;
        executeWeatherFetch({ type: 'coords', lat: latitude, lon: longitude });
      },
      (geoError) => {
        if (locBtn) {
          locBtn.disabled = false;
          locBtn.classList.remove('is-loading');
        }
        let msg = 'Unable to determine your location.';
        if (geoError.code === geoError.PERMISSION_DENIED) {
          msg = 'Location access was denied. Allow permission in your browser or search a city manually.';
        } else if (geoError.code === geoError.POSITION_UNAVAILABLE) {
          msg = 'Your location is currently unavailable. Please try searching by city name.';
        } else if (geoError.code === geoError.TIMEOUT) {
          msg = 'Location lookup timed out. Please retry or enter a city name.';
        }
        UI.showToast(msg, 'error', 5200);
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 300000
      }
    );
  }

  /* ── Accessible API Key Settings Modal ───────────────────────────────── */

  function openApiKeyModal(contextNotice = '') {
    const modal = document.getElementById('apiKeyModal');
    const input = document.getElementById('apiKeyInput');
    const errorEl = document.getElementById('apiKeyModalError');
    const statusText = document.getElementById('modalKeyStatus');
    const clearBtn = document.getElementById('clearApiKeyBtn');
    if (!modal || !input) return;

    state.lastFocusedBeforeModal = document.activeElement;
    const info = resolveApiKey();
    const saved = readStorage(STORAGE_KEYS.API_KEY);

    input.value = saved && !F.isPlaceholderApiKey(saved) ? saved : '';
    input.type = 'password';
    const toggleBtn = document.getElementById('toggleKeyVisibilityBtn');
    if (toggleBtn) {
      toggleBtn.textContent = 'Show';
      toggleBtn.setAttribute('aria-label', 'Show API key');
      toggleBtn.setAttribute('aria-pressed', 'false');
    }

    if (errorEl) {
      errorEl.textContent = contextNotice;
      errorEl.hidden = !contextNotice;
      errorEl.classList.toggle('is-notice', Boolean(contextNotice));
      errorEl.classList.remove('is-error');
    }

    if (statusText) {
      if (info.source === 'localStorage') {
        statusText.innerHTML = `<span class="status-pill status-pill-ok">Connected · Stored in browser localStorage</span>`;
      } else if (info.source === 'config') {
        statusText.innerHTML = `<span class="status-pill status-pill-ok">Connected · Loaded from local config file</span>`;
      } else {
        statusText.innerHTML = `<span class="status-pill status-pill-warn">Not configured yet</span>`;
      }
    }

    if (clearBtn) {
      clearBtn.hidden = !(saved && !F.isPlaceholderApiKey(saved));
    }

    modal.hidden = false;
    document.body.classList.add('modal-open');
    setTimeout(() => input.focus(), 40);
  }

  function closeApiKeyModal() {
    const modal = document.getElementById('apiKeyModal');
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove('modal-open');
    if (state.lastFocusedBeforeModal && typeof state.lastFocusedBeforeModal.focus === 'function') {
      state.lastFocusedBeforeModal.focus();
    }
  }

  function handleSaveApiKey(event) {
    event.preventDefault();
    const input = document.getElementById('apiKeyInput');
    const errorEl = document.getElementById('apiKeyModalError');
    if (!input) return;

    const result = F.validateApiKeyInput(input.value);
    if (!result.valid) {
      if (errorEl) {
        errorEl.textContent = result.error;
        errorEl.hidden = false;
        errorEl.classList.remove('is-notice');
        errorEl.classList.add('is-error');
      }
      input.focus();
      return;
    }

    const stored = writeStorage(STORAGE_KEYS.API_KEY, result.value);
    if (!stored) {
      if (errorEl) {
        errorEl.textContent = 'Your browser blocked localStorage access. Enable storage and try again.';
        errorEl.hidden = false;
        errorEl.classList.add('is-error');
      }
      return;
    }

    refreshApiKeyStatusUI();
    closeApiKeyModal();
    UI.showToast('API key saved locally in your browser.', 'success', 2800);

    // Immediately fetch live weather if we have a pending query, search input, or saved city
    const searchVal = (document.getElementById('citySearchInput')?.value || '').trim();
    if (state.lastQuery) {
      executeWeatherFetch(state.lastQuery, { forceSkeleton: !state.currentBundle });
    } else if (searchVal.length >= 2) {
      executeWeatherFetch({ type: 'city', value: searchVal }, { forceSkeleton: true });
    } else if (state.recentCities.length > 0) {
      executeWeatherFetch({ type: 'city', value: state.recentCities[0] }, { forceSkeleton: true });
    } else if (window.WEATHER_CONFIG && window.WEATHER_CONFIG.DEFAULT_CITY) {
      executeWeatherFetch({ type: 'city', value: window.WEATHER_CONFIG.DEFAULT_CITY }, { forceSkeleton: true });
    } else {
      UI.renderReadyEmptyState();
    }
  }

  function handleClearApiKey() {
    removeStorage(STORAGE_KEYS.API_KEY);
    const info = refreshApiKeyStatusUI();
    closeApiKeyModal();
    UI.renderInlineBanner(null);

    if (info.source === 'none') {
      state.currentBundle = null;
      state.expandedDateKey = null;
      if (state.clockTimerId !== null) {
        clearInterval(state.clockTimerId);
        state.clockTimerId = null;
      }
      UI.renderSetupState();
      UI.showToast('Saved API key cleared from this browser.', 'info', 3000);
    } else {
      UI.showToast('Browser key removed; still using local config file key.', 'info', 3200);
    }
  }

  function trapModalFocus(event) {
    const modal = document.getElementById('apiKeyModal');
    if (!modal || modal.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeApiKeyModal();
      return;
    }
    if (event.key !== 'Tab') return;

    const focusables = modal.querySelectorAll(
      'button:not([disabled]):not([hidden]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    const list = Array.from(focusables).filter((el) => el.offsetParent !== null);
    if (!list.length) return;
    const first = list[0];
    const last = list[list.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /* ── Event Binding ───────────────────────────────────────────────────── */

  function bindEvents() {
    document.getElementById('searchForm')?.addEventListener('submit', handleSearchSubmit);

    const searchInput = document.getElementById('citySearchInput');
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        syncClearSearchBtn();
        setSearchValidationError('');
      });
    }

    document.getElementById('clearSearchBtn')?.addEventListener('click', () => {
      if (searchInput) {
        searchInput.value = '';
        searchInput.focus();
      }
      syncClearSearchBtn();
      setSearchValidationError('');
    });

    document.getElementById('geoLocationBtn')?.addEventListener('click', handleUseMyLocation);
    document.getElementById('unitCBtn')?.addEventListener('click', () => setUnit('metric'));
    document.getElementById('unitFBtn')?.addEventListener('click', () => setUnit('imperial'));
    document.getElementById('apiKeyBtn')?.addEventListener('click', () => openApiKeyModal());
    document.getElementById('clearRecentBtn')?.addEventListener('click', clearRecentCities);

    // Recent searches delegation
    document.getElementById('recentSearchesList')?.addEventListener('click', (event) => {
      const removeBtn = event.target.closest('[data-remove-city]');
      if (removeBtn) {
        removeRecentCity(removeBtn.dataset.removeCity);
        return;
      }
      const selectBtn = event.target.closest('[data-city]');
      if (selectBtn) {
        const city = selectBtn.dataset.city;
        if (searchInput) {
          searchInput.value = city;
          syncClearSearchBtn();
        }
        executeWeatherFetch({ type: 'city', value: city });
      }
    });

    // Main dashboard delegation (actions + expandable forecast day rows)
    document.addEventListener('click', (event) => {
      const actionEl = event.target.closest('[data-action]');
      if (actionEl) {
        const action = actionEl.dataset.action;
        if (action === 'open-api-modal') openApiKeyModal();
        else if (action === 'use-location') handleUseMyLocation();
        else if (action === 'focus-search') {
          searchInput?.focus();
          searchInput?.select();
        } else if (action === 'retry-last') {
          if (state.lastQuery) {
            executeWeatherFetch(state.lastQuery, { forceSkeleton: !state.currentBundle });
          } else {
            searchInput?.focus();
          }
        } else if (action === 'dismiss-banner') {
          UI.renderInlineBanner(null);
        }
        return;
      }

      const dayRow = event.target.closest('[data-forecast-date]');
      if (dayRow && state.currentBundle) {
        const dateKey = dayRow.dataset.forecastDate;
        state.expandedDateKey = state.expandedDateKey === dateKey ? null : dateKey;
        UI.renderDashboard(state.currentBundle, state.unit, state.expandedDateKey);
        // Restore focus gently to the toggled row button
        const nextBtn = document.querySelector(`[data-forecast-date="${CSS.escape(dateKey)}"]`);
        if (nextBtn) nextBtn.focus();
      }
    });

    // Modal controls
    document.getElementById('apiKeyForm')?.addEventListener('submit', handleSaveApiKey);
    document.getElementById('clearApiKeyBtn')?.addEventListener('click', handleClearApiKey);
    document.getElementById('closeApiKeyModalBtn')?.addEventListener('click', closeApiKeyModal);
    document.getElementById('cancelApiKeyModalBtn')?.addEventListener('click', closeApiKeyModal);
    document.getElementById('apiKeyModal')?.addEventListener('click', (event) => {
      if (event.target.id === 'apiKeyModal') closeApiKeyModal();
    });

    document.getElementById('toggleKeyVisibilityBtn')?.addEventListener('click', (event) => {
      const input = document.getElementById('apiKeyInput');
      if (!input) return;
      const isHidden = input.type === 'password';
      input.type = isHidden ? 'text' : 'password';
      event.currentTarget.setAttribute('aria-label', isHidden ? 'Hide API key' : 'Show API key');
      event.currentTarget.setAttribute('aria-pressed', String(isHidden));
      event.currentTarget.textContent = isHidden ? 'Hide' : 'Show';
    });

    document.addEventListener('keydown', trapModalFocus);
  }

  /* ── Bootstrap ───────────────────────────────────────────────────────── */

  function init() {
    loadPreferences();
    bindEvents();
    const keyInfo = refreshApiKeyStatusUI();
    UI.renderRecentSearches(state.recentCities, '');

    if (keyInfo.source === 'none') {
      UI.renderSetupState();
      return;
    }

    // Check last query or config default city
    let initialCity = '';
    try {
      const rawLast = readStorage(STORAGE_KEYS.LAST_QUERY);
      const parsed = rawLast ? JSON.parse(rawLast) : null;
      if (parsed && parsed.type === 'city' && typeof parsed.value === 'string') {
        initialCity = parsed.value;
      }
    } catch (_) {
      initialCity = '';
    }

    if (!initialCity && window.WEATHER_CONFIG && window.WEATHER_CONFIG.DEFAULT_CITY) {
      initialCity = String(window.WEATHER_CONFIG.DEFAULT_CITY).trim();
    }

    if (initialCity) {
      const searchInput = document.getElementById('citySearchInput');
      if (searchInput) {
        searchInput.value = initialCity;
        syncClearSearchBtn();
      }
      executeWeatherFetch({ type: 'city', value: initialCity }, { silent: true, forceSkeleton: true });
    } else {
      UI.renderReadyEmptyState();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
