/**
 * SkyPulse — UI Rendering, Inline Animated Weather SVGs, States & Modal View Helpers
 * Pure view layer with strict HTML escaping so untrusted API/search text never executes.
 */
(function (root) {
  'use strict';

  const F = () => root.SkyPulseForecast;
  let svgUidCounter = 0;

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* ── Custom Inline Animated SVG Weather Icons ────────────────────────── */

  function getWeatherIconSvg(iconKey, sizeClass = 'wx-icon-md', label = '') {
    svgUidCounter += 1;
    const uid = `wx${svgUidCounter}`;
    const aria = label
      ? `role="img" aria-label="${escapeHtml(label)}"`
      : 'aria-hidden="true"';

    const commonDefs = `
      <linearGradient id="${uid}-sun" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FEF08A"/>
        <stop offset="55%" stop-color="#FACC15"/>
        <stop offset="100%" stop-color="#F59E0B"/>
      </linearGradient>
      <linearGradient id="${uid}-cloud-light" x1="15%" y1="10%" x2="85%" y2="95%">
        <stop offset="0%" stop-color="#F8FAFC"/>
        <stop offset="100%" stop-color="#93C5FD"/>
      </linearGradient>
      <linearGradient id="${uid}-cloud-dark" x1="15%" y1="10%" x2="85%" y2="95%">
        <stop offset="0%" stop-color="#CBD5E1"/>
        <stop offset="100%" stop-color="#475569"/>
      </linearGradient>
      <linearGradient id="${uid}-moon" x1="20%" y1="10%" x2="80%" y2="90%">
        <stop offset="0%" stop-color="#F1F5F9"/>
        <stop offset="100%" stop-color="#93C5FD"/>
      </linearGradient>
    `;

    let body = '';
    switch (iconKey) {
      case 'sun':
        body = `
          <g class="anim-spin-slow" transform-origin="32 32">
            <line x1="32" y1="6" x2="32" y2="13" stroke="#FDE047" stroke-width="3" stroke-linecap="round"/>
            <line x1="32" y1="51" x2="32" y2="58" stroke="#FACC15" stroke-width="3" stroke-linecap="round"/>
            <line x1="6" y1="32" x2="13" y2="32" stroke="#FDE047" stroke-width="3" stroke-linecap="round"/>
            <line x1="51" y1="32" x2="58" y2="32" stroke="#FACC15" stroke-width="3" stroke-linecap="round"/>
            <line x1="13.6" y1="13.6" x2="18.6" y2="18.6" stroke="#FDE047" stroke-width="3" stroke-linecap="round"/>
            <line x1="45.4" y1="45.4" x2="50.4" y2="50.4" stroke="#F59E0B" stroke-width="3" stroke-linecap="round"/>
            <line x1="50.4" y1="13.6" x2="45.4" y2="18.6" stroke="#FDE047" stroke-width="3" stroke-linecap="round"/>
            <line x1="18.6" y1="45.4" x2="13.6" y2="50.4" stroke="#F59E0B" stroke-width="3" stroke-linecap="round"/>
          </g>
          <circle cx="32" cy="32" r="14" fill="url(#${uid}-sun)" class="anim-pulse-glow"/>
          <circle cx="32" cy="32" r="18" fill="#FDE047" opacity="0.16" class="anim-pulse-halo"/>
        `;
        break;

      case 'moon':
        body = `
          <circle cx="31" cy="32" r="20" fill="#38BDF8" opacity="0.12" class="anim-pulse-halo"/>
          <path d="M40.5 39.2A14.5 14.5 0 0 1 24.8 18a15.5 15.5 0 1 0 15.7 21.2Z" fill="url(#${uid}-moon)"/>
          <circle cx="45" cy="18" r="2" fill="#E0F2FE" class="anim-twinkle"/>
          <circle cx="51" cy="28" r="1.4" fill="#7DD3FC" class="anim-twinkle-delay"/>
          <path d="M16 18l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1Z" fill="#BAE6FD" class="anim-twinkle-delay"/>
        `;
        break;

      case 'partly-cloudy-day':
        body = `
          <g class="anim-float-slow">
            <circle cx="40" cy="22" r="10.5" fill="url(#${uid}-sun)"/>
            <g class="anim-spin-slow" transform-origin="40 22" opacity="0.85">
              <line x1="40" y1="6.5" x2="40" y2="9.5" stroke="#FDE047" stroke-width="2.4" stroke-linecap="round"/>
              <line x1="55.5" y1="22" x2="52.5" y2="22" stroke="#FACC15" stroke-width="2.4" stroke-linecap="round"/>
              <line x1="51" y1="11" x2="48.8" y2="13.2" stroke="#FDE047" stroke-width="2.4" stroke-linecap="round"/>
              <line x1="29" y1="11" x2="31.2" y2="13.2" stroke="#FDE047" stroke-width="2.4" stroke-linecap="round"/>
            </g>
          </g>
          <path class="anim-drift" d="M17 48h26a9 9 0 0 0 1.4-17.9A12.2 12.2 0 0 0 21 26.6a9.5 9.5 0 0 0-4 21.4Z" fill="url(#${uid}-cloud-light)"/>
        `;
        break;

      case 'partly-cloudy-night':
        body = `
          <path d="M47.2 27.6A9.8 9.8 0 0 1 36.8 13.5 10.6 10.6 0 1 0 47.2 27.6Z" fill="url(#${uid}-moon)"/>
          <circle cx="52" cy="14" r="1.5" fill="#E0F2FE" class="anim-twinkle"/>
          <path class="anim-drift" d="M16 49h27a9 9 0 0 0 1.3-17.9 12 12 0 0 0-23-3.6A9.4 9.4 0 0 0 16 49Z" fill="url(#${uid}-cloud-light)"/>
        `;
        break;

      case 'overcast':
        body = `
          <path class="anim-drift-alt" d="M23 36h25a7.2 7.2 0 0 0 1.1-14.3 9.7 9.7 0 0 0-18.6-2.9A7.6 7.6 0 0 0 23 36Z" fill="url(#${uid}-cloud-dark)" opacity="0.88"/>
          <path class="anim-drift" d="M15 48h29a8.6 8.6 0 0 0 1.3-17.1 11.6 11.6 0 0 0-22.2-3.4A9 9 0 0 0 15 48Z" fill="url(#${uid}-cloud-dark)"/>
        `;
        break;

      case 'drizzle':
        body = `
          <path class="anim-drift" d="M16 40h29a8.5 8.5 0 0 0 1.3-16.9A11.5 11.5 0 0 0 24 19.6a9 9 0 0 0-8 20.4Z" fill="url(#${uid}-cloud-light)"/>
          <g stroke="#38BDF8" stroke-width="2.4" stroke-linecap="round">
            <line x1="22" y1="45" x2="20" y2="51" class="anim-drop-1"/>
            <line x1="32" y1="46" x2="30" y2="52" class="anim-drop-2"/>
            <line x1="42" y1="45" x2="40" y2="51" class="anim-drop-3"/>
          </g>
        `;
        break;

      case 'rain':
        body = `
          <path class="anim-drift" d="M16 39h30a8.5 8.5 0 0 0 1.2-16.9 11.5 11.5 0 0 0-22.1-3.5A9 9 0 0 0 16 39Z" fill="url(#${uid}-cloud-dark)"/>
          <g stroke="#22D3EE" stroke-width="2.6" stroke-linecap="round">
            <line x1="21" y1="44" x2="17" y2="54" class="anim-drop-1"/>
            <line x1="30" y1="44" x2="26" y2="54" class="anim-drop-2"/>
            <line x1="39" y1="44" x2="35" y2="54" class="anim-drop-3"/>
            <line x1="47" y1="44" x2="43" y2="54" class="anim-drop-1"/>
          </g>
        `;
        break;

      case 'heavy-rain':
        body = `
          <path class="anim-drift-alt" d="M25 32h23a6.5 6.5 0 0 0 1-12.9A8.8 8.8 0 0 0 32.1 16.5a6.8 6.8 0 0 0-7.1 15.5Z" fill="#475569" opacity="0.8"/>
          <path class="anim-drift" d="M15 39h31a8.5 8.5 0 0 0 1.2-16.9A11.4 11.4 0 0 0 25.1 18.7a9 9 0 0 0-10.1 20.3Z" fill="url(#${uid}-cloud-dark)"/>
          <g stroke="#38BDF8" stroke-width="2.8" stroke-linecap="round">
            <line x1="19" y1="43" x2="14" y2="55" class="anim-drop-1"/>
            <line x1="27" y1="43" x2="22" y2="55" class="anim-drop-2"/>
            <line x1="35" y1="43" x2="30" y2="55" class="anim-drop-3"/>
            <line x1="43" y1="43" x2="38" y2="55" class="anim-drop-1"/>
            <line x1="49" y1="43" x2="44" y2="55" class="anim-drop-2"/>
          </g>
        `;
        break;

      case 'thunderstorm':
        body = `
          <path class="anim-drift" d="M15 38h31a8.4 8.4 0 0 0 1.2-16.7 11.4 11.4 0 0 0-22-3.6A8.8 8.8 0 0 0 15 38Z" fill="url(#${uid}-cloud-dark)"/>
          <polygon points="34,37 25,49 32,49 28,59 41,45 34,45" fill="#FDE047" class="anim-lightning"/>
          <g stroke="#22D3EE" stroke-width="2.4" stroke-linecap="round">
            <line x1="19" y1="43" x2="16" y2="52" class="anim-drop-1"/>
            <line x1="46" y1="43" x2="43" y2="52" class="anim-drop-2"/>
          </g>
        `;
        break;

      case 'snow':
        body = `
          <path class="anim-drift" d="M16 39h30a8.5 8.5 0 0 0 1.2-16.9A11.5 11.5 0 0 0 25 18.6a9 9 0 0 0-9 20.4Z" fill="url(#${uid}-cloud-light)"/>
          <g fill="#E0F2FE">
            <circle cx="21" cy="46" r="2.6" class="anim-snow-1"/>
            <circle cx="31" cy="50" r="2.2" class="anim-snow-2"/>
            <circle cx="40" cy="45" r="2.7" class="anim-snow-3"/>
            <circle cx="47" cy="52" r="2" class="anim-snow-1"/>
          </g>
        `;
        break;

      case 'mist':
        body = `
          <g fill="none" stroke-linecap="round" stroke-width="3.6">
            <path d="M12 22h34" stroke="#CBD5E1" opacity="0.8" class="anim-mist-1"/>
            <path d="M18 31h34" stroke="#93C5FD" opacity="0.9" class="anim-mist-2"/>
            <path d="M10 40h38" stroke="#CBD5E1" opacity="0.72" class="anim-mist-1"/>
            <path d="M19 49h28" stroke="#7DD3FC" opacity="0.75" class="anim-mist-2"/>
          </g>
        `;
        break;

      case 'clouds':
      default:
        body = `
          <path class="anim-drift-alt" d="M24 35h24a7 7 0 0 0 1-13.9A9.4 9.4 0 0 0 31 18.3a7.2 7.2 0 0 0-7 16.7Z" fill="url(#${uid}-cloud-dark)" opacity="0.72"/>
          <path class="anim-drift" d="M15 47h29a8.6 8.6 0 0 0 1.3-17.1 11.6 11.6 0 0 0-22.2-3.4A9 9 0 0 0 15 47Z" fill="url(#${uid}-cloud-light)"/>
        `;
        break;
    }

    return `<svg class="wx-icon ${sizeClass}" viewBox="0 0 64 64" fill="none" ${aria}><defs>${commonDefs}</defs>${body}</svg>`;
  }

  function getCompassArrowSvg(deg) {
    const valid = F().isFiniteNumber(deg);
    const rotation = valid ? Math.round(deg) : 0;
    return `
      <svg class="compass-svg" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-opacity="0.25" stroke-width="1.5" fill="none"/>
        <g transform="rotate(${rotation} 12 12)">
          <path d="M12 4.5l3.2 8.2L12 11l-3.2 1.7L12 4.5Z" fill="#22D3EE"/>
          <path d="M12 19.5l-2.3-6 2.3 1.2 2.3-1.2-2.3 6Z" fill="#94A3B8" opacity="0.65"/>
        </g>
      </svg>
    `;
  }

  /* ── Metric Card Icons ───────────────────────────────────────────────── */

  const METRIC_ICONS = {
    humidity: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.6S5.5 10 5.5 14.5a6.5 6.5 0 0 0 13 0C18.5 10 12 2.6 12 2.6Z"/></svg>`,
    wind: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.6 4.6A2.5 2.5 0 1 1 12 8H3"/><path d="M15.8 19.4A2.5 2.5 0 1 0 18 16H3"/><path d="M18.7 8.4A2.8 2.8 0 1 1 21 12H3"/></svg>`,
    pressure: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 14l4-4"/><path d="M3.3 19a10 10 0 1 1 17.4 0"/><circle cx="12" cy="14" r="1.5"/></svg>`,
    visibility: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.8-7 10-7 10 7 10 7-3.8 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`,
    sunrise: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2v5"/><path d="m4.9 10.9 1.4 1.4"/><path d="M19.1 10.9l-1.4 1.4"/><path d="M2 18h20"/><path d="M8 18a4 4 0 0 1 8 0"/><path d="m9 5 3-3 3 3"/></svg>`,
    sunset: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 10V3"/><path d="m9 7 3 3 3-3"/><path d="m4.9 10.9 1.4 1.4"/><path d="M19.1 10.9l-1.4 1.4"/><path d="M2 18h20"/><path d="M8 18a4 4 0 0 1 8 0"/></svg>`
  };

  function getHumidityLabel(pct) {
    if (!F().isFiniteNumber(pct)) return 'Unavailable';
    if (pct < 30) return 'Dry Air';
    if (pct <= 60) return 'Comfortable';
    if (pct <= 80) return 'Humid';
    return 'Very Humid';
  }

  function getPressureLabel(hpa) {
    if (!F().isFiniteNumber(hpa)) return { label: 'Unavailable', percent: 0 };
    const percent = Math.max(0, Math.min(100, ((hpa - 950) / 100) * 100));
    if (hpa < 1000) return { label: 'Low Pressure', percent: Math.round(percent) };
    if (hpa <= 1022) return { label: 'Normal', percent: Math.round(percent) };
    return { label: 'High Pressure', percent: Math.round(percent) };
  }

  /* ── Theme & Top-Level State Helpers ─────────────────────────────────── */

  function setAtmosphereTheme(themeName) {
    const allowed = new Set(['default', 'sunny', 'clear-night', 'clouds', 'rain', 'snow', 'mist']);
    const safeTheme = allowed.has(themeName) ? themeName : 'default';
    document.body.dataset.theme = safeTheme;
  }

  function updateKeyStatusIndicator(source) {
    const dot = document.getElementById('apiKeyStatusDot');
    const btn = document.getElementById('apiKeyBtn');
    const label = document.getElementById('apiKeyBtnLabel');
    if (!dot || !btn) return;

    dot.classList.remove('status-connected', 'status-missing');
    if (source === 'localStorage' || source === 'config') {
      dot.classList.add('status-connected');
      if (label) label.textContent = 'API Key';
      btn.setAttribute(
        'title',
        source === 'localStorage'
          ? 'API key connected (saved in browser)'
          : 'API key connected (loaded from config)'
      );
    } else {
      dot.classList.add('status-missing');
      if (label) label.textContent = 'Set API Key';
      btn.setAttribute('title', 'OpenWeatherMap API key not configured');
    }
  }

  function renderRecentSearches(cities, activeCity) {
    const container = document.getElementById('recentSearchesSection');
    const list = document.getElementById('recentSearchesList');
    if (!container || !list) return;

    if (!Array.isArray(cities) || cities.length === 0) {
      container.hidden = true;
      list.innerHTML = '';
      return;
    }

    container.hidden = false;
    const activeLower = (activeCity || '').toLowerCase();
    list.innerHTML = cities
      .map((city) => {
        const isActive = activeLower && city.toLowerCase() === activeLower;
        return `
          <div class="recent-chip ${isActive ? 'is-active' : ''}">
            <button type="button" class="recent-chip-select" data-city="${escapeHtml(city)}" aria-label="Load weather for ${escapeHtml(city)}">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
              <span>${escapeHtml(city)}</span>
            </button>
            <button type="button" class="recent-chip-remove" data-remove-city="${escapeHtml(city)}" aria-label="Remove ${escapeHtml(city)} from recent searches" title="Remove">&times;</button>
          </div>
        `;
      })
      .join('');
  }

  /* ── Primary Workspace Views ─────────────────────────────────────────── */

  function renderSetupState() {
    setAtmosphereTheme('default');
    const slot = document.getElementById('dashboardContent');
    if (!slot) return;

    slot.innerHTML = `
      <section class="state-card setup-card glass-panel" aria-labelledby="setupHeading">
        <div class="state-icon-wrap setup-emblem">
          ${getWeatherIconSvg('partly-cloudy-day', 'wx-icon-xl', 'SkyPulse atmospheric emblem')}
        </div>
        <span class="eyebrow-badge">Live Telemetry Ready · Zero Mock Data</span>
        <h1 id="setupHeading" class="state-title">Connect Your OpenWeatherMap API Key</h1>
        <p class="state-description">
          SkyPulse streams real-time weather conditions and 5-day local forecasts directly from OpenWeatherMap.
          No fabricated fallback data is ever shown—add your free API key to launch live monitoring.
        </p>
        <div class="setup-steps" role="list">
          <div class="setup-step" role="listitem">
            <span class="step-num">1</span>
            <div>
              <strong>Get a Free Key</strong>
              <span>Create an account at openweathermap.org and generate an API key.</span>
            </div>
          </div>
          <div class="setup-step" role="listitem">
            <span class="step-num">2</span>
            <div>
              <strong>Save Locally</strong>
              <span>Paste it into SkyPulse Settings (stored only in your browser's localStorage).</span>
            </div>
          </div>
          <div class="setup-step" role="listitem">
            <span class="step-num">3</span>
            <div>
              <strong>Explore Live Weather</strong>
              <span>Search any city worldwide or use geolocation for instant atmospheric telemetry.</span>
            </div>
          </div>
        </div>
        <div class="state-actions">
          <button type="button" class="btn btn-primary" data-action="open-api-modal">
            <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.3-9.3"/><path d="m17 6 3 3"/><path d="m14 9 2 2"/></svg>
            Configure API Key
          </button>
          <a href="https://home.openweathermap.org/api_keys" target="_blank" rel="noopener noreferrer" class="btn btn-ghost">
            Get Free API Key
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6"/><path d="M10 14 21 3"/></svg>
          </a>
        </div>
        <p class="setup-footnote">
          Prefer file-based configuration? Copy <code>js/config.example.js</code> to <code>js/config.js</code> (gitignored) — see <code>README.md</code> for details.
        </p>
      </section>
    `;
  }

  function renderReadyEmptyState() {
    setAtmosphereTheme('default');
    const slot = document.getElementById('dashboardContent');
    if (!slot) return;

    slot.innerHTML = `
      <section class="state-card glass-panel" aria-labelledby="readyHeading">
        <div class="state-icon-wrap">
          ${getWeatherIconSvg('sun', 'wx-icon-lg', 'Ready for live weather')}
        </div>
        <span class="eyebrow-badge status-live-badge"><span class="live-dot"></span> API Key Connected</span>
        <h1 id="readyHeading" class="state-title">Search Any City Worldwide</h1>
        <p class="state-description">
          Enter a city name above (for example, <strong>Bengaluru</strong>, <strong>Tokyo</strong>, or <strong>London, GB</strong>) or detect your current coordinates to inspect live conditions and a 5-day forecast.
        </p>
        <div class="state-actions">
          <button type="button" class="btn btn-primary" data-action="use-location">
            <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>
            Use My Location
          </button>
          <button type="button" class="btn btn-ghost" data-action="focus-search">Focus Search</button>
        </div>
      </section>
    `;
  }

  function renderSkeletonLoader() {
    const slot = document.getElementById('dashboardContent');
    if (!slot) return;

    slot.innerHTML = `
      <div class="skeleton-layout" aria-busy="true" aria-label="Loading live weather telemetry">
        <div class="hero-card glass-panel skeleton-card">
          <div class="skeleton-hero-top">
            <div>
              <div class="shimmer sk-pill"></div>
              <div class="shimmer sk-city"></div>
              <div class="shimmer sk-date"></div>
              <div class="shimmer sk-temp"></div>
            </div>
            <div class="shimmer sk-icon-lg"></div>
          </div>
          <div class="shimmer sk-bar-wide"></div>
        </div>

        <div class="metrics-grid">
          ${Array.from({ length: 6 })
            .map(
              () => `
            <div class="metric-card glass-panel skeleton-card">
              <div class="shimmer sk-label"></div>
              <div class="shimmer sk-value"></div>
              <div class="shimmer sk-bar-sm"></div>
            </div>`
            )
            .join('')}
        </div>

        <div class="forecast-section glass-panel skeleton-card">
          <div class="shimmer sk-label"></div>
          <div class="forecast-skeleton-rows">
            ${Array.from({ length: 5 })
              .map(() => `<div class="shimmer sk-forecast-row"></div>`)
              .join('')}
          </div>
        </div>
      </div>
    `;
  }

  function renderErrorState(error) {
    const slot = document.getElementById('dashboardContent');
    if (!slot) return;

    const code = error && error.code ? error.code : 'UNKNOWN';
    const title = (error && error.title) || 'Unable to Load Weather Data';
    const message = (error && error.userMessage) || (error && error.message) || 'An unexpected error occurred.';
    const hint = (error && error.actionHint) || '';
    const statusBadge = error && error.status ? `HTTP ${error.status}` : code.replace(/_/g, ' ');
    const showKeyButton = code === 'INVALID_KEY' || code === 'MISSING_KEY';

    slot.innerHTML = `
      <section class="state-card error-card glass-panel" role="alert">
        <div class="error-icon-ring" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
            <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/>
            <path d="M12 9v4"/>
            <path d="M12 17h.01"/>
          </svg>
        </div>
        <span class="error-code-badge">${escapeHtml(statusBadge)}</span>
        <h2 class="state-title">${escapeHtml(title)}</h2>
        <p class="state-description">${escapeHtml(message)}</p>
        ${hint ? `<p class="error-hint">${escapeHtml(hint)}</p>` : ''}
        <div class="state-actions">
          ${
            showKeyButton
              ? `<button type="button" class="btn btn-primary" data-action="open-api-modal">Update API Key</button>`
              : `<button type="button" class="btn btn-primary" data-action="retry-last">Retry Request</button>`
          }
          ${
            showKeyButton
              ? `<button type="button" class="btn btn-ghost" data-action="retry-last">Retry</button>`
              : `<button type="button" class="btn btn-ghost" data-action="focus-search">Search Another City</button>`
          }
        </div>
      </section>
    `;
  }

  function renderInlineBanner(error) {
    const banner = document.getElementById('inlineErrorBanner');
    if (!banner) return;
    if (!error) {
      banner.hidden = true;
      banner.innerHTML = '';
      return;
    }
    const showKeyBtn = error.code === 'INVALID_KEY' || error.code === 'MISSING_KEY';
    banner.hidden = false;
    banner.innerHTML = `
      <div class="inline-alert" role="alert">
        <div class="inline-alert-text">
          <strong>${escapeHtml(error.title || 'Request Failed')}:</strong>
          <span>${escapeHtml(error.userMessage || error.message)}</span>
        </div>
        <div class="inline-alert-actions">
          ${
            showKeyBtn
              ? `<button type="button" class="btn btn-xs btn-primary" data-action="open-api-modal">Update Key</button>`
              : `<button type="button" class="btn btn-xs btn-ghost" data-action="retry-last">Retry</button>`
          }
          <button type="button" class="icon-dismiss" data-action="dismiss-banner" aria-label="Dismiss error">&times;</button>
        </div>
      </div>
    `;
  }

  /* ── Full Live Weather Dashboard ─────────────────────────────────────── */

  function renderForecastSection(forecastData, current, unit, expandedDateKey, forecastError) {
    const f = F();
    if (forecastError && !forecastData) {
      return `
        <section class="forecast-section glass-panel" aria-labelledby="forecastHeading">
          <div class="section-header">
            <div>
              <h2 id="forecastHeading" class="section-title">5-Day Forecast</h2>
              <p class="section-subtitle">Grouped by city local calendar day</p>
            </div>
          </div>
          <div class="forecast-error-box" role="alert">
            <p><strong>Forecast unavailable:</strong> ${escapeHtml(forecastError.userMessage || forecastError.message)}</p>
            <button type="button" class="btn btn-xs btn-primary" data-action="retry-last">Retry Forecast</button>
          </div>
        </section>
      `;
    }

    const tzOffset =
      (forecastData && forecastData.city && f.isFiniteNumber(forecastData.city.timezone)
        ? forecastData.city.timezone
        : current.timezone) || 0;

    const grouped = f.groupForecastByLocalDay(
      forecastData ? forecastData.list : [],
      tzOffset,
      current.dt,
      5
    );

    if (!grouped.days.length) {
      return `
        <section class="forecast-section glass-panel" aria-labelledby="forecastHeading">
          <div class="section-header">
            <h2 id="forecastHeading" class="section-title">5-Day Forecast</h2>
          </div>
          <p class="empty-muted">No upcoming 3-hour forecast intervals were returned for this location.</p>
        </section>
      `;
    }

    const rowsHtml = grouped.days
      .map((day) => {
        const isExpanded = expandedDateKey === day.dateKey;
        const minLabel = f.formatTemperature(day.minTempC, unit);
        const maxLabel = f.formatTemperature(day.maxTempC, unit);
        const popHtml =
          day.maxPopPct >= 10
            ? `<span class="pop-pill" title="Peak precipitation probability">
                <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true"><path d="M12 2.6S6 9.5 6 14a6 6 0 0 0 12 0c0-4.5-6-11.4-6-11.4Z"/></svg>
                ${day.maxPopPct}%
              </span>`
            : `<span class="pop-pill pop-dry" title="Low precipitation probability">${day.maxPopPct}%</span>`;

        const slotsHtml = day.slots
          .map((slot) => {
            const w = f.formatWindSpeed(slot.windMs, unit);
            const dir = f.degToCompass(slot.windDeg);
            return `
              <div class="interval-card">
                <span class="interval-time">${escapeHtml(slot.timeLabel)}</span>
                ${getWeatherIconSvg(slot.iconKey, 'wx-icon-xs', slot.description)}
                <span class="interval-temp tabular">${escapeHtml(f.formatTemperature(slot.tempC, unit))}</span>
                <span class="interval-desc">${escapeHtml(slot.description)}</span>
                <div class="interval-meta">
                  <span title="Precipitation chance">${Math.round(slot.pop * 100)}% rain</span>
                  <span title="Wind speed ${escapeHtml(dir)}">${escapeHtml(w.text)} ${escapeHtml(dir)}</span>
                </div>
              </div>
            `;
          })
          .join('');

        return `
          <article class="forecast-day-item ${isExpanded ? 'is-expanded' : ''}">
            <button
              type="button"
              class="forecast-day-row"
              data-forecast-date="${escapeHtml(day.dateKey)}"
              aria-expanded="${isExpanded ? 'true' : 'false'}"
              aria-controls="breakdown-${escapeHtml(day.dateKey)}"
            >
              <div class="fc-col-day">
                <span class="fc-day-name">${escapeHtml(day.dayLabel)}</span>
                <span class="fc-day-date">${escapeHtml(day.formattedDate)}</span>
              </div>
              <div class="fc-col-condition">
                ${getWeatherIconSvg(day.iconKey, 'wx-icon-sm', day.description)}
                <span class="fc-desc">${escapeHtml(day.description)}</span>
              </div>
              <div class="fc-col-pop">${popHtml}</div>
              <div class="fc-col-range">
                <span class="fc-temp-min tabular">${escapeHtml(minLabel)}</span>
                <div class="thermal-track" aria-label="Temperature range from ${escapeHtml(minLabel)} to ${escapeHtml(maxLabel)}">
                  <div class="thermal-fill" style="left: ${day.rangeStartPct}%; width: ${day.rangeWidthPct}%;"></div>
                </div>
                <span class="fc-temp-max tabular">${escapeHtml(maxLabel)}</span>
              </div>
              <div class="fc-col-chevron" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
              </div>
            </button>
            <div id="breakdown-${escapeHtml(day.dateKey)}" class="forecast-breakdown" ${isExpanded ? '' : 'hidden'}>
              <div class="breakdown-header">
                <span>${escapeHtml(day.weekdayLong)}, ${escapeHtml(day.formattedDate)} · ${day.slotCount} local 3-hour interval${day.slotCount === 1 ? '' : 's'}</span>
                ${day.avgHumidity !== null ? `<span>Avg Humidity ${day.avgHumidity}%</span>` : ''}
              </div>
              <div class="interval-scroller">${slotsHtml}</div>
            </div>
          </article>
        `;
      })
      .join('');

    return `
      <section class="forecast-section glass-panel" aria-labelledby="forecastHeading">
        <div class="section-header">
          <div>
            <h2 id="forecastHeading" class="section-title">5-Day Forecast</h2>
            <p class="section-subtitle">Click any day to inspect its 3-hour local interval breakdown (${escapeHtml(f.formatUtcOffset(tzOffset))})</p>
          </div>
          <span class="range-legend tabular">
            Range: ${escapeHtml(f.formatTemperatureWithUnit(grouped.globalMinC, unit))} – ${escapeHtml(f.formatTemperatureWithUnit(grouped.globalMaxC, unit))}
          </span>
        </div>
        <div class="forecast-list">${rowsHtml}</div>
      </section>
    `;
  }

  function renderDashboard(bundle, unit, expandedDateKey) {
    const slot = document.getElementById('dashboardContent');
    if (!slot || !bundle || !bundle.current) return;

    const f = F();
    const c = bundle.current;
    const weather = c.weather[0] || {};
    const tzOffset = f.isFiniteNumber(c.timezone) ? c.timezone : 0;
    const sunrise = c.sys && f.isFiniteNumber(c.sys.sunrise) ? c.sys.sunrise : null;
    const sunset = c.sys && f.isFiniteNumber(c.sys.sunset) ? c.sys.sunset : null;
    const isNight = f.isNightTime(c.dt, sunrise, sunset, weather.icon);
    const theme = f.getWeatherTheme(weather.id, weather.main, isNight);
    const iconKey = f.getIconKey(weather.id, isNight, weather.main);

    setAtmosphereTheme(theme);

    const country = c.sys && c.sys.country ? c.sys.country : '';
    const liveNowUnix = Math.floor(Date.now() / 1000);
    const localNow = f.formatCityDateTime(liveNowUnix, tzOffset);
    const offsetLabel = f.formatUtcOffset(tzOffset);
    const tempDisplay = f.formatTemperature(c.main.temp, unit);
    const feelsDisplay = f.formatTemperatureWithUnit(c.main.feels_like, unit);
    const highDisplay = f.formatTemperature(c.main.temp_max, unit);
    const lowDisplay = f.formatTemperature(c.main.temp_min, unit);
    const unitSuffix = unit === 'imperial' ? 'F' : 'C';
    const description = f.capitalizeDescription(weather.description || weather.main || '');

    const dayProgress = f.getDayProgress(c.dt, sunrise, sunset);
    const humidityVal = f.isFiniteNumber(c.main.humidity) ? Math.round(c.main.humidity) : null;
    const pressureVal = f.isFiniteNumber(c.main.pressure) ? Math.round(c.main.pressure) : null;
    const pressureInfo = getPressureLabel(pressureVal);
    const wind = f.formatWindSpeed(c.wind ? c.wind.speed : null, unit);
    const windGust =
      c.wind && f.isFiniteNumber(c.wind.gust) ? f.formatWindSpeed(c.wind.gust, unit) : null;
    const windCompass = f.degToCompass(c.wind ? c.wind.deg : null);
    const windDegText =
      c.wind && f.isFiniteNumber(c.wind.deg) ? `${Math.round(c.wind.deg)}°` : '';
    const visibility = f.formatVisibility(c.visibility, unit);
    const sunriseLabel = f.formatCityTime(sunrise, tzOffset);
    const sunsetLabel = f.formatCityTime(sunset, tzOffset);
    const updatedLabel = f.formatCityTime(c.dt, tzOffset);

    let solarStateText = 'Daylight Window';
    if (dayProgress.state === 'pre-dawn') solarStateText = 'Before Sunrise';
    else if (dayProgress.state === 'post-dusk') solarStateText = 'After Sunset';
    else if (dayProgress.state === 'day') solarStateText = `${dayProgress.percent}% through daylight`;

    const sunMarkerLeft = Math.max(2, Math.min(98, dayProgress.percent));

    slot.innerHTML = `
      <div class="dashboard-grid">
        <!-- HERO WEATHER SECTION -->
        <section class="hero-card glass-panel" aria-label="Current weather overview">
          <div class="hero-main">
            <div class="hero-info">
              <div class="location-row">
                <span class="location-pin" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
                </span>
                <h1 class="hero-city">${escapeHtml(c.name)}</h1>
                ${country ? `<span class="country-badge">${escapeHtml(country)}</span>` : ''}
                <span class="day-phase-badge">${isNight ? 'Night' : 'Day'}</span>
              </div>

              <p class="hero-localtime" id="liveCityClock" data-tz-offset="${tzOffset}">
                <span>${escapeHtml(localNow.formattedDateLong)}</span>
                <span class="clock-sep">·</span>
                <span class="tabular" id="liveCityClockTime">${escapeHtml(localNow.formattedTime)}</span>
                <span class="offset-pill">${escapeHtml(offsetLabel)}</span>
              </p>

              <div class="hero-temp-group">
                <div class="hero-temp tabular" aria-label="Current temperature ${escapeHtml(tempDisplay)}${unitSuffix}">
                  ${escapeHtml(tempDisplay)}<span class="hero-temp-unit">${unitSuffix}</span>
                </div>
                <div class="hero-condition-meta">
                  <span class="condition-main">${escapeHtml(weather.main || '')}</span>
                  <span class="condition-desc">${escapeHtml(description)}</span>
                  <div class="hero-chips">
                    <span class="stat-chip tabular">Feels like <strong>${escapeHtml(feelsDisplay)}</strong></span>
                    <span class="stat-chip tabular">H <strong>${escapeHtml(highDisplay)}</strong> · L <strong>${escapeHtml(lowDisplay)}</strong></span>
                  </div>
                </div>
              </div>
            </div>

            <div class="hero-visual">
              <div class="hero-icon-orb">
                ${getWeatherIconSvg(iconKey, 'wx-icon-hero', description)}
              </div>
              <span class="obs-timestamp">Observed ${escapeHtml(updatedLabel)} local</span>
            </div>
          </div>

          <!-- QUICK TELEMETRY & SOLAR PROGRESS BAR -->
          <div class="hero-telemetry-bar">
            <div class="telemetry-quick-stats">
              <div class="quick-stat">
                <span class="qs-label">Humidity</span>
                <span class="qs-val tabular">${humidityVal !== null ? `${humidityVal}%` : 'N/A'}</span>
              </div>
              <div class="quick-stat">
                <span class="qs-label">Wind</span>
                <span class="qs-val tabular">${escapeHtml(wind.text)}</span>
              </div>
              <div class="quick-stat">
                <span class="qs-label">Pressure</span>
                <span class="qs-val tabular">${pressureVal !== null ? `${pressureVal} hPa` : 'N/A'}</span>
              </div>
            </div>

            <div class="solar-progress">
              <div class="solar-meta">
                <span>${escapeHtml(solarStateText)}</span>
                <span class="tabular">Daylight ${escapeHtml(dayProgress.daylightLabel)}</span>
              </div>
              <div class="solar-track" role="progressbar" aria-label="Daylight progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${dayProgress.percent}">
                <div class="solar-fill" style="width: ${dayProgress.percent}%;"></div>
                <span class="solar-dot ${dayProgress.isDaytime ? 'is-day' : ''}" style="left: ${sunMarkerLeft}%;"></span>
              </div>
              <div class="solar-times tabular">
                <span>Sunrise ${escapeHtml(sunriseLabel)}</span>
                <span>Sunset ${escapeHtml(sunsetLabel)}</span>
              </div>
            </div>
          </div>
        </section>

        <!-- 6 GLASSMORPHISM METRIC CARDS -->
        <section class="metrics-section" aria-label="Atmospheric telemetry metrics">
          <div class="metrics-grid">
            <!-- 1. Humidity -->
            <article class="metric-card glass-panel">
              <div class="metric-head">
                <span class="metric-icon">${METRIC_ICONS.humidity}</span>
                <span class="metric-label">Humidity</span>
              </div>
              <div class="metric-value-row tabular">
                <span class="metric-value">${humidityVal !== null ? humidityVal : 'N/A'}</span>
                ${humidityVal !== null ? `<span class="metric-unit">%</span>` : ''}
              </div>
              <div class="meter-track" aria-hidden="true">
                <div class="meter-fill meter-cyan" style="width: ${humidityVal !== null ? humidityVal : 0}%;"></div>
              </div>
              <p class="metric-sub">${escapeHtml(getHumidityLabel(humidityVal))}</p>
            </article>

            <!-- 2. Wind Speed -->
            <article class="metric-card glass-panel">
              <div class="metric-head">
                <span class="metric-icon">${METRIC_ICONS.wind}</span>
                <span class="metric-label">Wind Speed</span>
              </div>
              <div class="metric-value-row wind-row tabular">
                <span class="metric-value">${escapeHtml(wind.value)}</span>
                <span class="metric-unit">${escapeHtml(wind.unitLabel)}</span>
                <span class="compass-pill" title="Wind bearing ${escapeHtml(windDegText || 'unavailable')}">
                  ${getCompassArrowSvg(c.wind ? c.wind.deg : null)}
                  <span>${escapeHtml(windCompass)}</span>
                </span>
              </div>
              <p class="metric-sub">
                ${escapeHtml(wind.secondary || 'Live wind telemetry')}
                ${windGust ? ` · Gusts ${escapeHtml(windGust.text)}` : ''}
              </p>
            </article>

            <!-- 3. Atmospheric Pressure -->
            <article class="metric-card glass-panel">
              <div class="metric-head">
                <span class="metric-icon">${METRIC_ICONS.pressure}</span>
                <span class="metric-label">Pressure</span>
              </div>
              <div class="metric-value-row tabular">
                <span class="metric-value">${pressureVal !== null ? pressureVal : 'N/A'}</span>
                ${pressureVal !== null ? `<span class="metric-unit">hPa</span>` : ''}
              </div>
              <div class="meter-track" aria-hidden="true">
                <div class="meter-fill meter-blue" style="width: ${pressureInfo.percent}%;"></div>
              </div>
              <p class="metric-sub">${escapeHtml(pressureInfo.label)} · Standard 1013 hPa</p>
            </article>

            <!-- 4. Visibility -->
            <article class="metric-card glass-panel">
              <div class="metric-head">
                <span class="metric-icon">${METRIC_ICONS.visibility}</span>
                <span class="metric-label">Visibility</span>
              </div>
              <div class="metric-value-row tabular">
                <span class="metric-value">${escapeHtml(visibility.value)}</span>
                ${visibility.unitLabel ? `<span class="metric-unit">${escapeHtml(visibility.unitLabel)}</span>` : ''}
              </div>
              <div class="meter-track" aria-hidden="true">
                <div class="meter-fill meter-teal" style="width: ${visibility.percent}%;"></div>
              </div>
              <p class="metric-sub">${escapeHtml(visibility.label)}</p>
            </article>

            <!-- 5. Sunrise -->
            <article class="metric-card glass-panel">
              <div class="metric-head">
                <span class="metric-icon icon-amber">${METRIC_ICONS.sunrise}</span>
                <span class="metric-label">Sunrise</span>
              </div>
              <div class="metric-value-row tabular">
                <span class="metric-value metric-value-time">${escapeHtml(sunriseLabel)}</span>
              </div>
              <p class="metric-sub">City local time (${escapeHtml(offsetLabel)})</p>
            </article>

            <!-- 6. Sunset -->
            <article class="metric-card glass-panel">
              <div class="metric-head">
                <span class="metric-icon icon-orange">${METRIC_ICONS.sunset}</span>
                <span class="metric-label">Sunset</span>
              </div>
              <div class="metric-value-row tabular">
                <span class="metric-value metric-value-time">${escapeHtml(sunsetLabel)}</span>
              </div>
              <p class="metric-sub">Daylight span ${escapeHtml(dayProgress.daylightLabel)}</p>
            </article>
          </div>
        </section>

        <!-- 5-DAY FORECAST -->
        ${renderForecastSection(bundle.forecast, c, unit, expandedDateKey, bundle.forecastError)}
      </div>
    `;
  }

  function updateLiveCityClock() {
    const clockEl = document.getElementById('liveCityClock');
    if (!clockEl) return;
    const offset = Number(clockEl.dataset.tzOffset);
    if (!Number.isFinite(offset)) return;
    const now = F().formatCityDateTime(Math.floor(Date.now() / 1000), offset);
    clockEl.innerHTML = `
      <span>${escapeHtml(now.formattedDateLong)}</span>
      <span class="clock-sep">·</span>
      <span class="tabular" id="liveCityClockTime">${escapeHtml(now.formattedTime)}</span>
      <span class="offset-pill">${escapeHtml(F().formatUtcOffset(offset))}</span>
    `;
  }

  /* ── Toast Notifications ─────────────────────────────────────────────── */

  function showToast(message, type = 'info', durationMs = 4200) {
    const stack = document.getElementById('toastStack');
    if (!stack || !message) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.setAttribute('role', type === 'error' ? 'alert' : 'status');
    toast.innerHTML = `
      <span class="toast-msg">${escapeHtml(message)}</span>
      <button type="button" class="toast-close" aria-label="Close notification">&times;</button>
    `;

    const dismiss = () => {
      toast.classList.add('is-leaving');
      setTimeout(() => toast.remove(), 220);
    };

    toast.querySelector('.toast-close').addEventListener('click', dismiss);
    stack.appendChild(toast);

    while (stack.children.length > 4) {
      stack.firstElementChild.remove();
    }

    if (durationMs > 0) {
      setTimeout(dismiss, durationMs);
    }
  }

  root.SkyPulseUI = {
    escapeHtml,
    getWeatherIconSvg,
    setAtmosphereTheme,
    updateKeyStatusIndicator,
    renderRecentSearches,
    renderSetupState,
    renderReadyEmptyState,
    renderSkeletonLoader,
    renderErrorState,
    renderInlineBanner,
    renderDashboard,
    updateLiveCityClock,
    showToast
  };
})(typeof window !== 'undefined' ? window : globalThis);
