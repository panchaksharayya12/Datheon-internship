/**
 * SkyPulse — Pure Forecast, Timezone, Unit & Theme Helpers
 * Works seamlessly in the browser (window.SkyPulseForecast) and Node.js (module.exports)
 * so timezone day-grouping, unit conversions, and condition mappings can be unit tested.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.SkyPulseForecast = api;
  }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const WEEKDAYS_LONG = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday'
  ];
  const MONTHS_SHORT = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec'
  ];
  const COMPASS_POINTS = [
    'N',
    'NNE',
    'NE',
    'ENE',
    'E',
    'ESE',
    'SE',
    'SSE',
    'S',
    'SSW',
    'SW',
    'WSW',
    'W',
    'WNW',
    'NW',
    'NNW'
  ];

  const PLACEHOLDER_KEYS = new Set([
    'your_openweather_api_key',
    'your_api_key_here',
    'your_api_key',
    'api_key_here',
    'replace_me',
    'changeme',
    'demo',
    'test'
  ]);

  function isFiniteNumber(value) {
    return typeof value === 'number' && Number.isFinite(value);
  }

  function pad2(n) {
    return String(Math.floor(Math.abs(n))).padStart(2, '0');
  }

  /* ── API Key & Input Validation ──────────────────────────────────────── */

  function isPlaceholderApiKey(key) {
    if (typeof key !== 'string') return true;
    const trimmed = key.trim();
    if (!trimmed) return true;
    const lower = trimmed.toLowerCase();
    if (PLACEHOLDER_KEYS.has(lower)) return true;
    if (lower.includes('your_openweather') || lower.includes('your_api_key')) {
      return true;
    }
    return false;
  }

  function validateApiKeyInput(raw) {
    if (typeof raw !== 'string') {
      return { valid: false, error: 'Please enter an OpenWeatherMap API key.' };
    }
    const trimmed = raw.trim();
    if (!trimmed) {
      return { valid: false, error: 'API key cannot be empty.' };
    }
    if (/[\x00-\x1F\x7F]/.test(trimmed)) {
      return { valid: false, error: 'API key contains invalid control characters.' };
    }
    if (/\s/.test(trimmed)) {
      return { valid: false, error: 'API key cannot contain spaces.' };
    }
    if (isPlaceholderApiKey(trimmed)) {
      return { valid: false, error: 'Please replace the placeholder with your real OpenWeatherMap API key.' };
    }
    if (trimmed.length < 8 || trimmed.length > 128) {
      return { valid: false, error: 'API key length looks invalid (expected 8–128 characters, typically 32).' };
    }
    return { valid: true, value: trimmed, error: null };
  }

  function validateCityInput(raw) {
    if (typeof raw !== 'string') {
      return { valid: false, error: 'Please enter a city name.' };
    }
    if (/[\x00-\x1F\x7F]/.test(raw)) {
      return { valid: false, error: 'City name contains invalid characters.' };
    }
    const trimmed = raw.trim().replace(/\s+/g, ' ');
    if (!trimmed) {
      return { valid: false, error: 'Please enter a city name to search.' };
    }
    if (trimmed.length < 2) {
      return { valid: false, error: 'Enter at least 2 characters for the city name.' };
    }
    if (trimmed.length > 100) {
      return { valid: false, error: 'City name is too long (maximum 100 characters).' };
    }
    return { valid: true, value: trimmed, error: null };
  }

  /* ── Unit Conversions ────────────────────────────────────────────────── */

  function celsiusToFahrenheit(c) {
    if (!isFiniteNumber(c)) return null;
    return (c * 9) / 5 + 32;
  }

  function fahrenheitToCelsius(f) {
    if (!isFiniteNumber(f)) return null;
    return ((f - 32) * 5) / 9;
  }

  function convertTemperature(tempC, unit) {
    if (!isFiniteNumber(tempC)) return null;
    return unit === 'imperial' ? celsiusToFahrenheit(tempC) : tempC;
  }

  function formatTemperature(tempC, unit, decimals = 0) {
    const val = convertTemperature(tempC, unit);
    if (val === null) return '--';
    const fixed = Number(val.toFixed(decimals));
    const normalized = Object.is(fixed, -0) ? 0 : fixed;
    return `${normalized}°`;
  }

  function formatTemperatureWithUnit(tempC, unit, decimals = 0) {
    const base = formatTemperature(tempC, unit, decimals);
    if (base === '--') return '--';
    return `${base}${unit === 'imperial' ? 'F' : 'C'}`;
  }

  function msToKmh(ms) {
    if (!isFiniteNumber(ms) || ms < 0) return null;
    return ms * 3.6;
  }

  function msToMph(ms) {
    if (!isFiniteNumber(ms) || ms < 0) return null;
    return ms * 2.2369362920544;
  }

  function formatWindSpeed(speedMs, unit) {
    if (!isFiniteNumber(speedMs) || speedMs < 0) {
      return { value: '--', unitLabel: unit === 'imperial' ? 'mph' : 'km/h', secondary: '', text: 'N/A' };
    }
    if (unit === 'imperial') {
      const mph = msToMph(speedMs);
      const rounded = Math.round(mph * 10) / 10;
      return {
        value: String(rounded),
        unitLabel: 'mph',
        secondary: `${(speedMs * 3.6).toFixed(1)} km/h`,
        text: `${rounded} mph`
      };
    }
    const kmh = msToKmh(speedMs);
    const rounded = Math.round(kmh * 10) / 10;
    return {
      value: String(rounded),
      unitLabel: 'km/h',
      secondary: `${speedMs.toFixed(1)} m/s`,
      text: `${rounded} km/h`
    };
  }

  function metersToKm(meters) {
    if (!isFiniteNumber(meters) || meters < 0) return null;
    return meters / 1000;
  }

  function metersToMiles(meters) {
    if (!isFiniteNumber(meters) || meters < 0) return null;
    return meters / 1609.344;
  }

  function formatVisibility(meters, unit) {
    if (!isFiniteNumber(meters) || meters < 0) {
      return { value: 'N/A', unitLabel: '', label: 'Unavailable', percent: 0, text: 'N/A' };
    }
    const ratio = Math.max(0, Math.min(100, (meters / 10000) * 100));
    let label = 'Excellent';
    if (meters < 1000) label = 'Very Poor';
    else if (meters < 4000) label = 'Poor';
    else if (meters < 8000) label = 'Moderate';
    else if (meters < 10000) label = 'Good';

    if (unit === 'imperial') {
      const mi = metersToMiles(meters);
      const formatted = mi >= 10 ? mi.toFixed(0) : mi.toFixed(1);
      return { value: formatted, unitLabel: 'mi', label, percent: Math.round(ratio), text: `${formatted} mi` };
    }
    const km = metersToKm(meters);
    const formatted = km >= 10 ? km.toFixed(0) : km.toFixed(1);
    return { value: formatted, unitLabel: 'km', label, percent: Math.round(ratio), text: `${formatted} km` };
  }

  function degToCompass(deg) {
    if (!isFiniteNumber(deg)) return '—';
    const normalized = ((deg % 360) + 360) % 360;
    const index = Math.round(normalized / 22.5) % 16;
    return COMPASS_POINTS[index];
  }

  function capitalizeDescription(text) {
    if (typeof text !== 'string') return '';
    const clean = text.trim();
    if (!clean) return '';
    return clean.replace(/\b\w/g, (ch) => ch.toUpperCase());
  }

  /* ── City-Timezone Date & Time Calculations ──────────────────────────── */

  /**
   * Converts a Unix timestamp (seconds) into calendar parts in the city's
   * local timezone using the OpenWeatherMap `timezone` offset in seconds.
   * Always reads UTC getters on the shifted Date so browser timezone never leaks in.
   */
  function getCityDateParts(unixSec, timezoneOffsetSec = 0) {
    const safeUnix = isFiniteNumber(unixSec) ? unixSec : 0;
    const safeOffset = isFiniteNumber(timezoneOffsetSec) ? timezoneOffsetSec : 0;
    const shifted = new Date((safeUnix + safeOffset) * 1000);

    const year = shifted.getUTCFullYear();
    const monthIndex = shifted.getUTCMonth();
    const month = monthIndex + 1;
    const day = shifted.getUTCDate();
    const dayOfWeek = shifted.getUTCDay();
    const hour24 = shifted.getUTCHours();
    const minutes = shifted.getUTCMinutes();
    const seconds = shifted.getUTCSeconds();

    const dateKey = `${year}-${pad2(month)}-${pad2(day)}`;
    const ampm = hour24 >= 12 ? 'PM' : 'AM';
    const hour12 = hour24 % 12 || 12;
    const formattedTime = `${hour12}:${pad2(minutes)} ${ampm}`;
    const formattedTime24 = `${pad2(hour24)}:${pad2(minutes)}`;
    const formattedDate = `${WEEKDAYS_SHORT[dayOfWeek]}, ${MONTHS_SHORT[monthIndex]} ${day}`;
    const formattedDateLong = `${WEEKDAYS_LONG[dayOfWeek]}, ${MONTHS_SHORT[monthIndex]} ${day}, ${year}`;

    return {
      dateKey,
      year,
      month,
      monthIndex,
      monthShort: MONTHS_SHORT[monthIndex],
      day,
      dayOfWeek,
      weekdayShort: WEEKDAYS_SHORT[dayOfWeek],
      weekdayLong: WEEKDAYS_LONG[dayOfWeek],
      hour24,
      hour12,
      minutes,
      seconds,
      ampm,
      formattedTime,
      formattedTime24,
      formattedDate,
      formattedDateLong,
      formattedFull: `${formattedDateLong} · ${formattedTime}`
    };
  }

  function getLocalDateKey(unixSec, timezoneOffsetSec = 0) {
    return getCityDateParts(unixSec, timezoneOffsetSec).dateKey;
  }

  function formatCityTime(unixSec, timezoneOffsetSec = 0) {
    if (!isFiniteNumber(unixSec)) return '--:--';
    return getCityDateParts(unixSec, timezoneOffsetSec).formattedTime;
  }

  function formatCityDateTime(unixSec, timezoneOffsetSec = 0) {
    return getCityDateParts(unixSec, timezoneOffsetSec);
  }

  function formatUtcOffset(timezoneOffsetSec = 0) {
    const safeOffset = isFiniteNumber(timezoneOffsetSec) ? timezoneOffsetSec : 0;
    const sign = safeOffset >= 0 ? '+' : '-';
    const absMinutes = Math.floor(Math.abs(safeOffset) / 60);
    const hrs = Math.floor(absMinutes / 60);
    const mins = absMinutes % 60;
    return mins > 0 ? `UTC${sign}${hrs}:${pad2(mins)}` : `UTC${sign}${hrs}`;
  }

  function formatDuration(seconds) {
    if (!isFiniteNumber(seconds) || seconds < 0) return '—';
    const totalMins = Math.round(seconds / 60);
    const hrs = Math.floor(totalMins / 60);
    const mins = totalMins % 60;
    return `${hrs}h ${mins}m`;
  }

  function getDayProgress(currentDt, sunrise, sunset) {
    if (!isFiniteNumber(currentDt) || !isFiniteNumber(sunrise) || !isFiniteNumber(sunset) || sunset <= sunrise) {
      return { percent: 50, isDaytime: true, state: 'unknown', daylightLabel: '—' };
    }
    const daylightSec = sunset - sunrise;
    const daylightLabel = formatDuration(daylightSec);
    if (currentDt < sunrise) {
      return { percent: 0, isDaytime: false, state: 'pre-dawn', daylightLabel };
    }
    if (currentDt >= sunset) {
      return { percent: 100, isDaytime: false, state: 'post-dusk', daylightLabel };
    }
    const rawPct = ((currentDt - sunrise) / daylightSec) * 100;
    return {
      percent: Math.round(Math.max(0, Math.min(100, rawPct))),
      isDaytime: true,
      state: 'day',
      daylightLabel
    };
  }

  /* ── Weather Condition -> Theme & Icon Mapping ───────────────────────── */

  function isNightTime(dt, sunrise, sunset, iconCode) {
    if (isFiniteNumber(dt) && isFiniteNumber(sunrise) && isFiniteNumber(sunset) && sunset > sunrise) {
      return dt < sunrise || dt >= sunset;
    }
    if (typeof iconCode === 'string' && iconCode.length >= 3) {
      return iconCode.endsWith('n');
    }
    return false;
  }

  function getWeatherTheme(weatherId, main, isNight = false) {
    const id = isFiniteNumber(weatherId) ? weatherId : -1;
    const normalizedMain = typeof main === 'string' ? main.trim().toLowerCase() : '';

    if (id >= 200 && id <= 232) return 'rain';
    if (id >= 300 && id <= 321) return 'rain';
    if (id >= 500 && id <= 531) return 'rain';
    if (id >= 600 && id <= 622) return 'snow';
    if (id >= 700 && id <= 781) return 'mist';
    if (id === 800) return isNight ? 'clear-night' : 'sunny';
    if (id >= 801 && id <= 804) return 'clouds';

    if (normalizedMain.includes('thunder') || normalizedMain.includes('rain') || normalizedMain.includes('drizzle')) {
      return 'rain';
    }
    if (normalizedMain.includes('snow') || normalizedMain.includes('sleet')) {
      return 'snow';
    }
    if (
      normalizedMain.includes('mist') ||
      normalizedMain.includes('fog') ||
      normalizedMain.includes('haze') ||
      normalizedMain.includes('smoke') ||
      normalizedMain.includes('dust') ||
      normalizedMain.includes('sand') ||
      normalizedMain.includes('ash') ||
      normalizedMain.includes('squall') ||
      normalizedMain.includes('tornado')
    ) {
      return 'mist';
    }
    if (normalizedMain.includes('cloud')) return 'clouds';
    if (normalizedMain.includes('clear')) return isNight ? 'clear-night' : 'sunny';

    return isNight ? 'clear-night' : 'default';
  }

  function getIconKey(weatherId, isNight = false, main = '') {
    const id = isFiniteNumber(weatherId) ? weatherId : -1;
    if (id >= 200 && id <= 232) return 'thunderstorm';
    if (id >= 300 && id <= 321) return 'drizzle';
    if (id === 511) return 'snow';
    if (id >= 502 && id <= 504) return 'heavy-rain';
    if (id === 522 || id === 531) return 'heavy-rain';
    if (id >= 500 && id <= 531) return 'rain';
    if (id >= 600 && id <= 622) return 'snow';
    if (id >= 700 && id <= 781) return 'mist';
    if (id === 800) return isNight ? 'moon' : 'sun';
    if (id === 801 || id === 802) return isNight ? 'partly-cloudy-night' : 'partly-cloudy-day';
    if (id === 803) return 'clouds';
    if (id === 804) return 'overcast';

    const theme = getWeatherTheme(weatherId, main, isNight);
    if (theme === 'sunny') return 'sun';
    if (theme === 'clear-night') return 'moon';
    if (theme === 'clouds') return 'clouds';
    if (theme === 'rain') return 'rain';
    if (theme === 'snow') return 'snow';
    if (theme === 'mist') return 'mist';
    return isNight ? 'moon' : 'partly-cloudy-day';
  }

  /* ── 5-Day Forecast Grouping by City Local Calendar Day ──────────────── */

  function pickRepresentativeSlot(slots) {
    if (!slots.length) return null;
    const TARGET_MINUTES = 12 * 60;

    // Frequency table for tie-breaking or overnight-only partial days
    const counts = new Map();
    for (const s of slots) {
      counts.set(s.main, (counts.get(s.main) || 0) + 1);
    }

    // Prefer slot closest to 12:00 local time if there is a reasonable midday/daytime slot
    let bestMidday = slots[0];
    let bestScore = Infinity;
    let hasDaytimeSlot = false;

    for (const slot of slots) {
      const slotMinutes = slot.hour24 * 60 + slot.minutes;
      const dist = Math.abs(slotMinutes - TARGET_MINUTES);
      if (dist <= 6 * 60) {
        hasDaytimeSlot = true;
      }
      const freqBonus = (counts.get(slot.main) || 1) * 0.01;
      const score = dist - freqBonus;
      if (score < bestScore) {
        bestScore = score;
        bestMidday = slot;
      }
    }

    if (hasDaytimeSlot) return bestMidday;

    // For a day with only late-night / pre-dawn slots, choose the most frequent condition
    let bestMain = slots[0].main;
    let maxFreq = 0;
    for (const [main, count] of counts.entries()) {
      if (count > maxFreq) {
        maxFreq = count;
        bestMain = main;
      }
    }
    return slots.find((s) => s.main === bestMain) || slots[0];
  }

  /**
   * Groups OpenWeatherMap 3-hour forecast records by the city's local calendar day.
   * Returns { days, globalMinC, globalMaxC } where `days` contains up to `maxDays` entries.
   */
  function groupForecastByLocalDay(list, timezoneOffsetSec = 0, currentUnixSec = null, maxDays = 5) {
    if (!Array.isArray(list) || list.length === 0) {
      return { days: [], globalMinC: null, globalMaxC: null };
    }

    const safeOffset = isFiniteNumber(timezoneOffsetSec) ? timezoneOffsetSec : 0;
    const cutoff = isFiniteNumber(currentUnixSec) ? currentUnixSec : null;
    const todayKey = cutoff !== null ? getLocalDateKey(cutoff, safeOffset) : null;
    const groups = new Map();

    for (const item of list) {
      if (!item || !isFiniteNumber(item.dt) || !item.main || !isFiniteNumber(item.main.temp)) {
        continue;
      }
      // Exclude strictly past 3-hour slots when current timestamp is known
      if (cutoff !== null && item.dt < cutoff) {
        continue;
      }

      const parts = getCityDateParts(item.dt, safeOffset);
      const weatherObj = Array.isArray(item.weather) && item.weather[0] ? item.weather[0] : {};
      const weatherId = isFiniteNumber(weatherObj.id) ? weatherObj.id : -1;
      const mainLabel = typeof weatherObj.main === 'string' && weatherObj.main ? weatherObj.main : 'Clear';
      const rawDesc = typeof weatherObj.description === 'string' ? weatherObj.description : mainLabel;
      const iconCode = typeof weatherObj.icon === 'string' ? weatherObj.icon : '';
      const slotIsNight = iconCode
        ? iconCode.endsWith('n')
        : parts.hour24 < 6 || parts.hour24 >= 19;

      const tempC = item.main.temp;
      const tempMinC = isFiniteNumber(item.main.temp_min) ? Math.min(item.main.temp_min, tempC) : tempC;
      const tempMaxC = isFiniteNumber(item.main.temp_max) ? Math.max(item.main.temp_max, tempC) : tempC;

      const slot = {
        dt: item.dt,
        dateKey: parts.dateKey,
        hour24: parts.hour24,
        minutes: parts.minutes,
        timeLabel: parts.formattedTime,
        timeLabel24: parts.formattedTime24,
        tempC,
        tempMinC,
        tempMaxC,
        feelsLikeC: isFiniteNumber(item.main.feels_like) ? item.main.feels_like : tempC,
        humidity: isFiniteNumber(item.main.humidity) ? item.main.humidity : null,
        pressure: isFiniteNumber(item.main.pressure) ? item.main.pressure : null,
        windMs: item.wind && isFiniteNumber(item.wind.speed) ? item.wind.speed : null,
        windDeg: item.wind && isFiniteNumber(item.wind.deg) ? item.wind.deg : null,
        pop: isFiniteNumber(item.pop) ? Math.max(0, Math.min(1, item.pop)) : 0,
        weatherId,
        main: mainLabel,
        description: capitalizeDescription(rawDesc),
        iconCode,
        isNight: slotIsNight,
        iconKey: getIconKey(weatherId, slotIsNight, mainLabel)
      };

      if (!groups.has(parts.dateKey)) {
        groups.set(parts.dateKey, {
          dateKey: parts.dateKey,
          weekdayShort: parts.weekdayShort,
          weekdayLong: parts.weekdayLong,
          formattedDate: `${parts.monthShort} ${parts.day}`,
          slots: []
        });
      }
      groups.get(parts.dateKey).slots.push(slot);
    }

    const sortedKeys = Array.from(groups.keys()).sort();
    const selectedKeys = sortedKeys.slice(0, Math.max(1, maxDays));

    let globalMinC = Infinity;
    let globalMaxC = -Infinity;

    const days = selectedKeys.map((dateKey, idx) => {
      const bucket = groups.get(dateKey);
      bucket.slots.sort((a, b) => a.dt - b.dt);

      let minTempC = Infinity;
      let maxTempC = -Infinity;
      let maxPop = 0;
      let humiditySum = 0;
      let humidityCount = 0;
      let windSum = 0;
      let windCount = 0;

      for (const s of bucket.slots) {
        if (s.tempMinC < minTempC) minTempC = s.tempMinC;
        if (s.tempMaxC > maxTempC) maxTempC = s.tempMaxC;
        if (s.pop > maxPop) maxPop = s.pop;
        if (s.humidity !== null) {
          humiditySum += s.humidity;
          humidityCount += 1;
        }
        if (s.windMs !== null) {
          windSum += s.windMs;
          windCount += 1;
        }
      }

      if (minTempC < globalMinC) globalMinC = minTempC;
      if (maxTempC > globalMaxC) globalMaxC = maxTempC;

      const rep = pickRepresentativeSlot(bucket.slots);
      const isToday = todayKey !== null ? dateKey === todayKey : idx === 0;
      let dayLabel = bucket.weekdayShort;
      if (isToday) {
        dayLabel = 'Today';
      } else if (todayKey !== null) {
        const tomorrowKey = getLocalDateKey(cutoff + 86400, safeOffset);
        if (dateKey === tomorrowKey) dayLabel = 'Tomorrow';
      }

      return {
        dateKey,
        dayLabel,
        weekdayShort: bucket.weekdayShort,
        weekdayLong: bucket.weekdayLong,
        formattedDate: bucket.formattedDate,
        isToday,
        minTempC,
        maxTempC,
        representative: rep,
        weatherId: rep.weatherId,
        main: rep.main,
        description: rep.description,
        iconKey: rep.iconKey,
        isNight: rep.isNight,
        maxPopPct: Math.round(maxPop * 100),
        avgHumidity: humidityCount ? Math.round(humiditySum / humidityCount) : null,
        avgWindMs: windCount ? Math.round((windSum / windCount) * 10) / 10 : null,
        slotCount: bucket.slots.length,
        slots: bucket.slots,
        rangeStartPct: 0,
        rangeWidthPct: 100
      };
    });

    if (!Number.isFinite(globalMinC) || !Number.isFinite(globalMaxC)) {
      return { days: [], globalMinC: null, globalMaxC: null };
    }

    const span = Math.max(globalMaxC - globalMinC, 0.001);
    for (const day of days) {
      if (globalMaxC - globalMinC < 0.01) {
        day.rangeStartPct = 20;
        day.rangeWidthPct = 60;
      } else {
        day.rangeStartPct = Math.round(((day.minTempC - globalMinC) / span) * 1000) / 10;
        const width = ((day.maxTempC - day.minTempC) / span) * 100;
        day.rangeWidthPct = Math.max(8, Math.round(width * 10) / 10);
        if (day.rangeStartPct + day.rangeWidthPct > 100) {
          day.rangeStartPct = Math.max(0, Math.round((100 - day.rangeWidthPct) * 10) / 10);
        }
      }
    }

    return { days, globalMinC, globalMaxC };
  }

  return {
    isFiniteNumber,
    isPlaceholderApiKey,
    validateApiKeyInput,
    validateCityInput,
    celsiusToFahrenheit,
    fahrenheitToCelsius,
    convertTemperature,
    formatTemperature,
    formatTemperatureWithUnit,
    msToKmh,
    msToMph,
    formatWindSpeed,
    metersToKm,
    metersToMiles,
    formatVisibility,
    degToCompass,
    capitalizeDescription,
    getCityDateParts,
    getLocalDateKey,
    formatCityTime,
    formatCityDateTime,
    formatUtcOffset,
    formatDuration,
    getDayProgress,
    isNightTime,
    getWeatherTheme,
    getIconKey,
    groupForecastByLocalDay
  };
});
