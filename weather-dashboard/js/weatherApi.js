/**
 * SkyPulse — OpenWeatherMap Live REST API Client
 * Fetches Current Weather & 5 Day / 3 Hour Forecast using async/await,
 * AbortController timeouts, parallel requests, and strict payload validation.
 * Zero mock data fallbacks — all errors surface transparently.
 */
(function (root) {
  'use strict';

  const BASE_URL = 'https://api.openweathermap.org/data/2.5';
  const DEFAULT_TIMEOUT_MS = 10000;

  class WeatherApiError extends Error {
    constructor(code, userMessage, options = {}) {
      super(userMessage);
      this.name = 'WeatherApiError';
      this.code = code;
      this.userMessage = userMessage;
      this.title = options.title || 'Weather Request Failed';
      this.status = options.status || null;
      this.actionHint = options.actionHint || '';
      this.endpoint = options.endpoint || '';
      this.cause = options.cause || null;
    }
  }

  function isFiniteNum(v) {
    return typeof v === 'number' && Number.isFinite(v);
  }

  function ensureApiKey(apiKey) {
    const helper = root.SkyPulseForecast;
    const isPlaceholder = helper ? helper.isPlaceholderApiKey(apiKey) : !apiKey || !String(apiKey).trim();
    if (isPlaceholder) {
      throw new WeatherApiError(
        'MISSING_KEY',
        'No live OpenWeatherMap API key is configured yet. Add your key in API Settings to stream real-time weather telemetry.',
        {
          title: 'API Key Required',
          actionHint: 'Get a free key from home.openweathermap.org/api_keys and save it in Settings.'
        }
      );
    }
    return apiKey.trim();
  }

  function buildUrl(endpoint, params) {
    const url = new URL(`${BASE_URL}/${endpoint}`);
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value));
      }
    });
    return url.toString();
  }

  function mapHttpError(status, apiMessage, endpoint, queryLabel) {
    const detail = apiMessage ? ` (${apiMessage})` : '';
    switch (status) {
      case 400:
        return new WeatherApiError(
          'BAD_REQUEST',
          `The weather request for "${queryLabel}" was invalid${detail}.`,
          {
            title: 'Invalid Request',
            status,
            endpoint,
            actionHint: 'Check the city name formatting and try again.'
          }
        );
      case 401:
        return new WeatherApiError(
          'INVALID_KEY',
          'OpenWeatherMap rejected your API key (HTTP 401). Please double-check the key or verify that it has been activated.',
          {
            title: 'Invalid or Inactive API Key',
            status,
            endpoint,
            actionHint: 'Newly generated OpenWeatherMap keys can take 10–120 minutes to activate.'
          }
        );
      case 404:
        return new WeatherApiError(
          'CITY_NOT_FOUND',
          `We couldn't find live weather data for "${queryLabel}".`,
          {
            title: 'Location Not Found',
            status,
            endpoint,
            actionHint: 'Check spelling or include a 2-letter country code (for example: "Bengaluru, IN" or "London, GB").'
          }
        );
      case 429:
        return new WeatherApiError(
          'RATE_LIMIT',
          'OpenWeatherMap rate limit exceeded (HTTP 429). Too many requests were sent in a short window.',
          {
            title: 'Rate Limit Reached',
            status,
            endpoint,
            actionHint: 'Wait a minute and click Retry.'
          }
        );
      default:
        if (status >= 500) {
          return new WeatherApiError(
            'SERVER_ERROR',
            `OpenWeatherMap is temporarily experiencing issues (HTTP ${status}).`,
            {
              title: 'Weather Service Unavailable',
              status,
              endpoint,
              actionHint: 'This is an upstream service error. Please retry shortly.'
            }
          );
        }
        return new WeatherApiError(
          'HTTP_ERROR',
          `Weather request failed with HTTP ${status}${detail}.`,
          {
            title: 'Unexpected API Error',
            status,
            endpoint,
            actionHint: 'Please try your request again.'
          }
        );
    }
  }

  function validateCurrentWeatherPayload(data, endpoint) {
    if (!data || typeof data !== 'object') {
      throw new WeatherApiError(
        'INVALID_RESPONSE',
        'Received an empty or malformed response from the Current Weather API.',
        { title: 'Malformed Weather Data', endpoint }
      );
    }
    const hasTemp = data.main && isFiniteNum(data.main.temp);
    const hasWeather = Array.isArray(data.weather) && data.weather.length > 0 && data.weather[0] && typeof data.weather[0].main === 'string';
    const hasName = typeof data.name === 'string' && data.name.trim().length > 0;
    const hasDt = isFiniteNum(data.dt);

    if (!hasTemp || !hasWeather || !hasDt) {
      throw new WeatherApiError(
        'INVALID_RESPONSE',
        'The Current Weather API response was missing required atmospheric fields (temperature, condition, or timestamp).',
        {
          title: 'Incomplete API Response',
          endpoint,
          actionHint: 'Please retry in a moment.'
        }
      );
    }

    return {
      ...data,
      name: hasName ? data.name.trim() : 'Current Location',
      timezone: isFiniteNum(data.timezone) ? data.timezone : 0,
      sys: data.sys && typeof data.sys === 'object' ? data.sys : {},
      wind: data.wind && typeof data.wind === 'object' ? data.wind : {}
    };
  }

  function validateForecastPayload(data, endpoint) {
    if (!data || typeof data !== 'object' || !Array.isArray(data.list)) {
      throw new WeatherApiError(
        'INVALID_RESPONSE',
        'The 5-Day Forecast API response was missing the forecast interval list.',
        {
          title: 'Incomplete Forecast Data',
          endpoint,
          actionHint: 'Retry to request the 5-day forecast again.'
        }
      );
    }
    const validItems = data.list.filter(
      (item) => item && isFiniteNum(item.dt) && item.main && isFiniteNum(item.main.temp)
    );
    if (!validItems.length) {
      throw new WeatherApiError(
        'INVALID_RESPONSE',
        'The 5-Day Forecast API returned no valid 3-hour forecast intervals.',
        {
          title: 'Empty Forecast Data',
          endpoint,
          actionHint: 'Please retry shortly.'
        }
      );
    }
    return {
      ...data,
      list: validItems,
      city: data.city && typeof data.city === 'object' ? data.city : {}
    };
  }

  async function fetchJsonWithTimeout(url, timeoutMs, endpoint, queryLabel) {
    const safeTimeout = isFiniteNum(timeoutMs) && timeoutMs > 0 ? timeoutMs : DEFAULT_TIMEOUT_MS;
    const controller = new AbortController();
    const timerId = setTimeout(() => controller.abort(), safeTimeout);

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller.signal
      });

      let payload = null;
      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        try {
          payload = await response.json();
        } catch (parseErr) {
          if (response.ok) {
            throw new WeatherApiError(
              'INVALID_RESPONSE',
              'Could not parse JSON returned by OpenWeatherMap.',
              { title: 'Invalid JSON Response', endpoint, cause: parseErr }
            );
          }
        }
      } else {
        const text = await response.text();
        try {
          payload = JSON.parse(text);
        } catch (_) {
          if (response.ok) {
            throw new WeatherApiError(
              'INVALID_RESPONSE',
              'Received a non-JSON response from OpenWeatherMap.',
              { title: 'Unexpected Response Format', endpoint }
            );
          }
        }
      }

      if (!response.ok) {
        const apiMessage = payload && typeof payload.message === 'string' ? payload.message : '';
        throw mapHttpError(response.status, apiMessage, endpoint, queryLabel);
      }

      return payload;
    } catch (error) {
      if (error instanceof WeatherApiError) {
        throw error;
      }
      if (error && error.name === 'AbortError') {
        const secs = Math.round(safeTimeout / 1000);
        throw new WeatherApiError(
          'TIMEOUT',
          `The weather request timed out after ${secs} seconds.`,
          {
            title: 'Request Timed Out',
            endpoint,
            actionHint: 'Check your network connection and click Retry.',
            cause: error
          }
        );
      }
      const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
      throw new WeatherApiError(
        'NETWORK_ERROR',
        isOffline
          ? 'You appear to be offline. Reconnect to the internet to fetch live weather data.'
          : 'Unable to reach OpenWeatherMap servers. Check your connection, firewall, or ad-blocker and try again.',
        {
          title: isOffline ? 'No Internet Connection' : 'Network Error',
          endpoint,
          actionHint: 'SkyPulse never substitutes fake weather data when offline.',
          cause: error
        }
      );
    } finally {
      clearTimeout(timerId);
    }
  }

  async function fetchCurrentWeather(params, apiKey, timeoutMs, queryLabel) {
    const key = ensureApiKey(apiKey);
    const url = buildUrl('weather', { ...params, units: 'metric', appid: key });
    const data = await fetchJsonWithTimeout(url, timeoutMs, 'weather', queryLabel);
    return validateCurrentWeatherPayload(data, 'weather');
  }

  async function fetchForecast(params, apiKey, timeoutMs, queryLabel) {
    const key = ensureApiKey(apiKey);
    const url = buildUrl('forecast', { ...params, units: 'metric', appid: key });
    const data = await fetchJsonWithTimeout(url, timeoutMs, 'forecast', queryLabel);
    return validateForecastPayload(data, 'forecast');
  }

  async function fetchWeatherBundle(params, apiKey, options = {}) {
    const key = ensureApiKey(apiKey);
    const timeoutMs =
      options.timeoutMs ||
      (root.WEATHER_CONFIG && root.WEATHER_CONFIG.REQUEST_TIMEOUT_MS) ||
      DEFAULT_TIMEOUT_MS;
    const queryLabel = options.queryLabel || params.q || 'selected coordinates';

    const [currentResult, forecastResult] = await Promise.allSettled([
      fetchCurrentWeather(params, key, timeoutMs, queryLabel),
      fetchForecast(params, key, timeoutMs, queryLabel)
    ]);

    if (currentResult.status === 'rejected') {
      throw currentResult.reason;
    }

    return {
      current: currentResult.value,
      forecast: forecastResult.status === 'fulfilled' ? forecastResult.value : null,
      forecastError: forecastResult.status === 'rejected' ? forecastResult.reason : null,
      fetchedAt: Date.now()
    };
  }

  async function fetchWeatherBundleByCity(city, apiKey, options = {}) {
    return fetchWeatherBundle({ q: city }, apiKey, {
      ...options,
      queryLabel: city
    });
  }

  async function fetchWeatherBundleByCoords(lat, lon, apiKey, options = {}) {
    if (!isFiniteNum(lat) || !isFiniteNum(lon)) {
      throw new WeatherApiError(
        'BAD_REQUEST',
        'Invalid geographic coordinates returned by your browser.',
        { title: 'Invalid Location Coordinates' }
      );
    }
    return fetchWeatherBundle(
      { lat: lat.toFixed(4), lon: lon.toFixed(4) },
      apiKey,
      {
        ...options,
        queryLabel: options.queryLabel || `${lat.toFixed(2)}, ${lon.toFixed(2)}`
      }
    );
  }

  root.SkyPulseApi = {
    WeatherApiError,
    fetchCurrentWeather,
    fetchForecast,
    fetchWeatherBundleByCity,
    fetchWeatherBundleByCoords,
    validateCurrentWeatherPayload,
    validateForecastPayload
  };
})(typeof window !== 'undefined' ? window : globalThis);
