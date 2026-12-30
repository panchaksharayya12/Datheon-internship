# SkyPulse — Live Weather Forecast & Climate Telemetry Dashboard

A responsive, atmospheric live weather dashboard built with semantic HTML5, modern CSS3 glassmorphism, and vanilla ES6+ JavaScript. Powered directly by the **OpenWeatherMap Current Weather** and **5 Day / 3 Hour Forecast** REST APIs—with **zero mock fallback weather data** and **zero exposed secrets**.

---

## Project Overview

SkyPulse streams real-time atmospheric telemetry for any city worldwide or your browser's detected coordinates. Its deep midnight-blue glassmorphism interface adapts dynamically to live weather conditions (`sunny`, `clear-night`, `clouds`, `rain`, `snow`, `mist`) and the location's actual local day/night cycle (`dt` vs `sunrise`/`sunset`).

---

## Features

- **Dynamic Atmospheric UI**: Smooth gradient and CSS accent transitions responding to live weather conditions and local day/night phase (respects `prefers-reduced-motion`).
- **Custom Animated Inline SVG Icons**: Crisp vector weather icons for clear day/night, partly cloudy day/night, clouds, overcast, drizzle, rain, heavy rain, thunderstorm, snow, and mist—no blurry low-res PNG sprites.
- **City-Accurate Local Time**: Displays live local date, time, UTC offset, sunrise, and sunset computed directly from OpenWeatherMap's `timezone` offset in seconds (immune to the user's browser timezone).
- **6 Glassmorphism Telemetry Cards**:
  - Humidity (`%`) with comfort band & progress meter
  - Wind speed (`km/h` + `m/s` secondary in metric, `mph` in imperial) with rotating SVG compass bearing arrow & gusts
  - Atmospheric pressure (`hPa`) with normalized bar & Low/Normal/High label
  - Visibility (`km` / `mi`, gracefully handles missing fields)
  - Sunrise (city local time)
  - Sunset (city local time + daylight duration)
- **Hero Telemetry & Daylight Progress Bar**: Displays current temp, feels-like, H/L range, condition summary, and live solar progress between sunrise and sunset.
- **5-Day Local Forecast with 3-Hour Drill-Down**:
  - Groups `/data/2.5/forecast` intervals strictly by each city's local calendar day (`YYYY-MM-DD`).
  - Displays visual min–max thermal range bars scaled across the entire 5-day span.
  - Clicking any day expands its 3-hour local interval breakdown (time, icon, temperature, precipitation probability `pop`, wind speed & bearing).
- **Instant Unit Toggle (`°C` / `°F`)**: Pure client-side conversion of temperature, wind speed, and visibility with zero redundant API requests (persisted in `localStorage`).
- **Geolocation Support**: One-click "Location" button using `navigator.geolocation` with clear handling for permission denied, unavailable, and timeout errors.
- **Recent Searches**: Persists up to 6 unique cities in `localStorage` with one-click re-fetch, individual removal, and Clear All.
- **In-App API Key Settings Modal**: Accessible modal (`Escape` close, focus trap, show/hide key toggle, validation, clear button) storing your key locally in `weather_owm_api_key`.
- **Full Async Error Resilience**: Uses `async`/`await`, `AbortController` timeouts (10s), `Promise.allSettled` partial-failure isolation, shimmer skeletons, accessible toasts, and explicit Retry actions for missing key, 401, 404, 429, 5xx, offline, timeout, and malformed JSON payloads. Never overwrites valid live weather with fake data.

---

## Technology Stack

- **HTML5**: Semantic landmarks, accessible modal dialog, ARIA live status notifications
- **CSS3**: Custom properties, CSS Grid & Flexbox, `backdrop-filter` glassmorphism, keyframe SVG & atmosphere animations, responsive breakpoints
- **JavaScript (ES6+)**: Modular classic scripts (`config.example.js`, `weatherApi.js`, `forecast.js`, `ui.js`, `app.js`) — works over HTTP servers and `file://` without CORS module errors; `js/forecast.js` also exports cleanly for Node.js unit checks
- **APIs**:
  - Current Weather API: `https://api.openweathermap.org/data/2.5/weather`
  - 5 Day / 3 Hour Forecast API: `https://api.openweathermap.org/data/2.5/forecast`
- **Typography**: `Plus Jakarta Sans` & `Inter` with system font fallbacks and tabular numerals

---

## API Setup & Security

> **Security Rule:** Never commit real API keys to GitHub or any public repository. Both `js/config.js` and `.env` are excluded in `.gitignore`.

### Step 1: Obtain a Free OpenWeatherMap API Key

1. Visit [https://openweathermap.org/](https://openweathermap.org/) and create a free account.
2. Verify your email address (OpenWeatherMap requires email verification before activating keys).
3. Navigate to **API keys**: [https://home.openweathermap.org/api_keys](https://home.openweathermap.org/api_keys).
4. Copy the default active key (or generate a new one named `SkyPulse`).
5. **Important:** Newly created OpenWeatherMap API keys can take **10–120 minutes** to activate. Until then, API calls may return `HTTP 401`.

### Step 2: Configure Locally (3 Supported Options)

1. **In-App API Key Settings Modal (Recommended for local/static use):**
   - Open `index.html`, click **Set API Key** in the top navigation bar (or **Configure API Key** on the setup card), paste your key, and click **Save & Connect**.
   - Saved strictly in your browser's `localStorage` under `weather_owm_api_key`. Click **Clear Saved Key** anytime to remove it.
2. **`js/config.example.js` → `js/config.js` (File-based template):**
   - `index.html` loads `js/config.example.js` by default so there are **zero 404 console errors** when `js/config.js` is absent.
   - To use a local file instead, copy `js/config.example.js` to `js/config.js` (gitignored), set your `API_KEY`, and temporarily update the `<script src="js/config.example.js">` tag in `index.html` to `js/config.js` (do **not** commit `js/config.js` or expose your key).
3. **`.env.example` (Environment variable documentation):**
   - Documents `OPENWEATHER_API_KEY=your_api_key_here` for developers adapting SkyPulse behind a Node/serverless proxy or bundler. Static browser pages cannot read `.env` files directly.

---

## Installation & Running Instructions

No build step or package installation is required.

```bash
# 1. Clone the repository
git clone https://github.com/panchaksharayya12/weather-dashboard.git
cd weather-dashboard

# 2. Option A — Open directly in your browser (classic scripts work on file://)
# Double-click index.html

# 3. Option B — Serve via a local HTTP server (recommended for Geolocation API)
python -m http.server 8080
# or: npx serve .
# Then visit http://localhost:8080
```

> **Note:** Most browsers restrict `navigator.geolocation` on insecure `file://` URLs. Use `http://localhost` (or HTTPS) when testing **Use My Location**.

---

## Project Structure

```text
weather-dashboard/
├── index.html             # Semantic layout, navbar, modal, toast stack, script order
├── css/
│   ├── style.css          # Midnight glassmorphism theme, atmospheres, animated SVGs
│   └── responsive.css     # Tablet & mobile breakpoints
├── js/
│   ├── config.example.js  # Placeholder config template (window.WEATHER_CONFIG)
│   ├── weatherApi.js      # Async OpenWeatherMap client + AbortController + error mapping
│   ├── forecast.js        # Pure timezone, day-grouping, unit math & validation helpers
│   ├── ui.js              # Escaped DOM renderers, inline weather SVGs, states & toasts
│   └── app.js             # Controller: state, storage, search, geolocation, modal & events
├── assets/
│   ├── favicon.svg        # Custom vector favicon
│   └── logo.svg           # SkyPulse brand mark
├── .env.example           # Environment variable template (OPENWEATHER_API_KEY)
├── .gitignore             # Excludes js/config.js, .env, .env.local, OS/editor files
└── README.md
```

---

## Forecast Day-Grouping Logic

OpenWeatherMap's `/data/2.5/forecast` endpoint returns up to 40 intervals spaced 3 hours apart in UTC Unix timestamps (`item.dt`). Grouping strictly by the browser's local date would misalign days for cities in distant time zones (for example, Tokyo `UTC+9` or New York `UTC-5`).

`js/forecast.js` solves this cleanly via `getCityDateParts(unixSec, timezoneOffsetSec)`:

1. Shifts the timestamp by the city's offset: `(item.dt + city.timezone) * 1000`.
2. Reads **only UTC getters** (`getUTCFullYear`, `getUTCMonth`, `getUTCDate`, `getUTCHours`, `getUTCMinutes`) so the viewer's OS timezone never leaks into date keys or clock displays.
3. Buckets upcoming slots (`item.dt >= current.dt`) by local `YYYY-MM-DD`, naturally skipping stale past intervals.
4. Selects up to 5 upcoming/current days, calculates daily `minTempC` / `maxTempC`, peak precipitation probability (`maxPopPct`), and a representative midday condition (closest to `12:00` local time, falling back to most frequent condition for late-night-only partial days).
5. Normalizes each day's thermal range bar relative to the 5-day global min/max span, clamping `rangeStartPct + rangeWidthPct <= 100`.

---

## Verification & Testing Checklist

### Verified Without an API Key
- [x] `node --check` syntax validation on all JS files (`config.example.js`, `weatherApi.js`, `forecast.js`, `ui.js`, `app.js`)
- [x] Pure unit checks on `js/forecast.js`:
  - Day-grouping across `UTC+5:30` (Bengaluru), `UTC-5` (New York), and `UTC+9` (Tokyo)
  - Past-slot exclusion & 5-day cap
  - Temperature (`°C` ↔ `°F`), wind (`m/s` → `km/h` / `mph`), visibility (`m` → `km` / `mi`), and 16-point compass math
  - Weather ID & day/night condition-to-theme mapping (`sunny`, `clear-night`, `clouds`, `rain`, `snow`, `mist`)
  - Input & API key validation
- [x] Setup state renders cleanly in headless Edge with zero 404 console errors (no missing `config.js` script tag)
- [x] API key modal opens, validates inputs, saves to `localStorage`, clears key, and closes cleanly
- [x] Invalid API key produces crisp HTTP 401 error card against the live OpenWeatherMap endpoint with **Update API Key** CTA

### Requires a Live OpenWeatherMap API Key
- [ ] Live search for multiple cities (e.g., Bengaluru, Tokyo, London, New York) returns accurate local clock, sunrise/sunset, metrics, and dynamic theme
- [ ] Nonexistent city produces HTTP 404 message without wiping previous valid live weather
- [ ] Clicking **°C / °F** converts hero, metrics, and 5-day forecast + expanded 3-hour rows instantaneously with zero extra network calls
- [ ] **Location** button resolves browser coordinates on `http://localhost` / HTTPS
- [ ] Forecast day rows expand/collapse to show 3-hour interval breakdown
- [ ] Recent searches persist across page reload, support remove `×` and Clear All

---

## Screenshots

> Authentic captures from headless Edge without a live API key. Add a live forecast screenshot (`assets/weather-desktop.png`) after configuring your own OpenWeatherMap API key.

| View | Preview |
| --- | --- |
| Onboarding Setup State | ![SkyPulse Setup](assets/weather-setup.png) |
| Live HTTP 401 Invalid Key Handling | ![SkyPulse HTTP 401 Handling](assets/weather-error.png) |
| Mobile Responsive View | ![SkyPulse Mobile](assets/weather-mobile.png) |

---

## Developer

- **Developer:** Panchaksharayya
- **GitHub:** [@panchaksharayya12](https://github.com/panchaksharayya12)

### Publishing to GitHub

```bash
git init
git add .
git status   # Confirm js/config.js and .env are NOT listed
git commit -m "Add SkyPulse live weather forecast & climate telemetry dashboard"
git branch -M main
git remote add origin https://github.com/panchaksharayya12/weather-dashboard.git
git push -u origin main
```
