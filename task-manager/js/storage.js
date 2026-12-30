/**
 * TaskFlow — Local Storage Persistence Layer
 * Exposes reusable top-level helpers (`saveToLocalStorage`, `loadFromLocalStorage`)
 * and the `window.TaskStorage` namespace. Works over both file:// and HTTP servers.
 */
(function (global) {
  'use strict';

  var KEYS = {
    TASKS: 'taskflow_tasks_v1',
    SETTINGS: 'taskflow_settings_v1',
    THEME: 'taskflow_theme_v1',
    TASKS_BACKUP: 'taskflow_tasks_v1_corrupted_backup'
  };

  var VALID_CATEGORIES = ['Work', 'Personal', 'Study'];
  var VALID_PRIORITIES = ['Low', 'Medium', 'High'];
  var DEFAULT_DISPLAY_NAME = 'Panchaksharayya';
  var MAX_TITLE_LENGTH = 120;
  var MAX_DESCRIPTION_LENGTH = 2000;

  /**
   * Checks whether localStorage is available and writable in the current context.
   * @returns {boolean}
   */
  function isStorageAvailable() {
    try {
      var probeKey = '__taskflow_storage_probe__';
      global.localStorage.setItem(probeKey, '1');
      global.localStorage.removeItem(probeKey);
      return true;
    } catch (_err) {
      return false;
    }
  }

  /**
   * Safely serializes and saves a JSON value to localStorage.
   * @param {string} key
   * @param {*} value
   * @returns {boolean} true if saved successfully, false otherwise
   */
  function saveToLocalStorage(key, value) {
    if (typeof key !== 'string' || !key.trim()) {
      return false;
    }
    try {
      var serialized = JSON.stringify(value);
      global.localStorage.setItem(key, serialized);
      return true;
    } catch (err) {
      console.warn('[TaskFlow] Failed to save key "' + key + '" to localStorage:', err);
      return false;
    }
  }

  /**
   * Safely reads and parses a JSON value from localStorage.
   * Returns `fallback` if the key does not exist or if parsing fails.
   * @param {string} key
   * @param {*} fallback
   * @returns {*}
   */
  function loadFromLocalStorage(key, fallback) {
    if (typeof key !== 'string' || !key.trim()) {
      return fallback;
    }
    try {
      var raw = global.localStorage.getItem(key);
      if (raw === null) {
        return fallback;
      }
      var parsed = JSON.parse(raw);
      return parsed === undefined ? fallback : parsed;
    } catch (err) {
      console.warn('[TaskFlow] Failed to parse key "' + key + '" from localStorage:', err);
      return fallback;
    }
  }

  function removeFromLocalStorage(key) {
    try {
      global.localStorage.removeItem(key);
      return true;
    } catch (_err) {
      return false;
    }
  }

  function getRawItem(key) {
    try {
      return global.localStorage.getItem(key);
    } catch (_err) {
      return null;
    }
  }

  /**
   * Returns YYYY-MM-DD formatted in the user's local timezone.
   * @param {Date} [date]
   * @returns {string}
   */
  function formatLocalDateISO(date) {
    var d = date instanceof Date && !isNaN(date.getTime()) ? date : new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  /**
   * Returns YYYY-MM-DD offset by `daysOffset` from today (local timezone).
   * @param {number} daysOffset
   * @returns {string}
   */
  function getRelativeDateISO(daysOffset) {
    var d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + (Number(daysOffset) || 0));
    return formatLocalDateISO(d);
  }

  /**
   * Strict validator for YYYY-MM-DD calendar dates.
   * @param {string} value
   * @returns {boolean}
   */
  function isValidDateString(value) {
    if (typeof value !== 'string') return false;
    var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
    if (!match) return false;
    var year = Number(match[1]);
    var month = Number(match[2]);
    var day = Number(match[3]);
    if (month < 1 || month > 12 || day < 1 || day > 31) return false;
    var test = new Date(year, month - 1, day);
    return (
      test.getFullYear() === year &&
      test.getMonth() === month - 1 &&
      test.getDate() === day
    );
  }

  /**
   * Strict validator for 24-hour HH:MM time strings.
   * @param {string} value
   * @returns {boolean}
   */
  function isValidTimeString(value) {
    if (typeof value !== 'string') return false;
    var trimmed = value.trim();
    if (!trimmed) return false;
    return /^([01]\d|2[0-3]):([0-5]\d)$/.test(trimmed);
  }

  /**
   * Generates a collision-resistant client ID.
   * @param {string} [prefix]
   * @returns {string}
   */
  function generateId(prefix) {
    var head = prefix || 'task';
    if (global.crypto && typeof global.crypto.randomUUID === 'function') {
      return head + '_' + global.crypto.randomUUID();
    }
    return head + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 9);
  }

  /**
   * Sanitizes a potentially malformed task record loaded from storage.
   * Returns `null` if the record cannot be recovered (e.g., non-object or missing title).
   * @param {*} raw
   * @param {number} fallbackOrder
   * @returns {{ task: Object|null, modified: boolean }}
   */
  function sanitizeTask(raw, fallbackOrder) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return { task: null, modified: true };
    }

    var modified = false;

    var rawTitle = typeof raw.title === 'string' ? raw.title.trim() : '';
    if (!rawTitle) {
      return { task: null, modified: true };
    }
    var title = rawTitle.slice(0, MAX_TITLE_LENGTH);
    if (title !== raw.title) modified = true;

    var id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : generateId('task');
    if (id !== raw.id) modified = true;

    var description = typeof raw.description === 'string' ? raw.description.trim().slice(0, MAX_DESCRIPTION_LENGTH) : '';
    if (raw.description !== undefined && description !== raw.description) modified = true;

    var category = VALID_CATEGORIES.indexOf(raw.category) !== -1 ? raw.category : 'Work';
    if (category !== raw.category) modified = true;

    var priority = VALID_PRIORITIES.indexOf(raw.priority) !== -1 ? raw.priority : 'Medium';
    if (priority !== raw.priority) modified = true;

    var dueDate = isValidDateString(raw.dueDate) ? raw.dueDate.trim() : formatLocalDateISO(new Date());
    if (dueDate !== raw.dueDate) modified = true;

    var dueTime = '';
    if (typeof raw.dueTime === 'string' && raw.dueTime.trim()) {
      if (isValidTimeString(raw.dueTime)) {
        dueTime = raw.dueTime.trim();
      } else {
        modified = true;
      }
    }

    var completed = typeof raw.completed === 'boolean' ? raw.completed : Boolean(raw.completed);
    if (completed !== raw.completed) modified = true;

    var nowIso = new Date().toISOString();
    var createdAt = nowIso;
    if (typeof raw.createdAt === 'string' && !isNaN(Date.parse(raw.createdAt))) {
      createdAt = raw.createdAt;
    } else {
      modified = true;
    }

    var updatedAt = createdAt;
    if (typeof raw.updatedAt === 'string' && !isNaN(Date.parse(raw.updatedAt))) {
      updatedAt = raw.updatedAt;
    } else {
      modified = true;
    }

    var completedAt = null;
    if (completed) {
      if (typeof raw.completedAt === 'string' && !isNaN(Date.parse(raw.completedAt))) {
        completedAt = raw.completedAt;
      } else {
        completedAt = updatedAt;
        modified = true;
      }
    }

    var order = Number.isFinite(raw.order) ? raw.order : fallbackOrder;
    if (order !== raw.order) modified = true;

    return {
      task: {
        id: id,
        title: title,
        description: description,
        category: category,
        priority: priority,
        dueDate: dueDate,
        dueTime: dueTime,
        completed: completed,
        completedAt: completedAt,
        createdAt: createdAt,
        updatedAt: updatedAt,
        order: order
      },
      modified: modified
    };
  }

  /**
   * Builds 5 balanced starter tasks relative to today's local date.
   * Used only on first-ever visit (when storage key is null) or via "Load Sample Tasks".
   * @param {boolean} [freshIds]
   * @returns {Array<Object>}
   */
  function getStarterTasks(freshIds) {
    var now = Date.now();
    var hour = 3600000;
    var makeId = function (slug) {
      return freshIds ? generateId('sample_' + slug) : 'starter_' + slug;
    };

    return [
      {
        id: makeId('roadmap'),
        title: 'Finalize sprint planning slides',
        description: 'Review milestone timelines, highlight blockers for the API integration, and export a clean PDF before the team sync.',
        category: 'Work',
        priority: 'High',
        dueDate: getRelativeDateISO(-1),
        dueTime: '17:00',
        completed: false,
        completedAt: null,
        createdAt: new Date(now - 72 * hour).toISOString(),
        updatedAt: new Date(now - 24 * hour).toISOString(),
        order: 0
      },
      {
        id: makeId('api_pr'),
        title: 'Review API documentation PR and leave notes',
        description: 'Check request/response examples for the task endpoints and verify pagination parameter descriptions.',
        category: 'Work',
        priority: 'Medium',
        dueDate: getRelativeDateISO(0),
        dueTime: '18:00',
        completed: false,
        completedAt: null,
        createdAt: new Date(now - 48 * hour).toISOString(),
        updatedAt: new Date(now - 12 * hour).toISOString(),
        order: 1
      },
      {
        id: makeId('js_async'),
        title: 'Practice JavaScript async patterns & event loop',
        description: 'Work through Promise combinators, error handling with async/await, and microtask vs macrotask scheduling exercises.',
        category: 'Study',
        priority: 'High',
        dueDate: getRelativeDateISO(2),
        dueTime: '20:30',
        completed: false,
        completedAt: null,
        createdAt: new Date(now - 36 * hour).toISOString(),
        updatedAt: new Date(now - 10 * hour).toISOString(),
        order: 2
      },
      {
        id: makeId('desk_reset'),
        title: 'Organize weekly reading list and desk setup',
        description: 'Bookmark key frontend architecture articles, tidy workspace cables, and pick one chapter to read this weekend.',
        category: 'Personal',
        priority: 'Low',
        dueDate: getRelativeDateISO(4),
        dueTime: '',
        completed: false,
        completedAt: null,
        createdAt: new Date(now - 20 * hour).toISOString(),
        updatedAt: new Date(now - 20 * hour).toISOString(),
        order: 3
      },
      {
        id: makeId('css_notes'),
        title: 'Complete CSS Grid & Flexbox layout notes',
        description: 'Summarized responsive auto-fit card grids, sticky sidebar patterns, and fluid spacing tokens for future projects.',
        category: 'Study',
        priority: 'Medium',
        dueDate: getRelativeDateISO(-1),
        dueTime: '10:00',
        completed: true,
        completedAt: new Date(now - 18 * hour).toISOString(),
        createdAt: new Date(now - 96 * hour).toISOString(),
        updatedAt: new Date(now - 18 * hour).toISOString(),
        order: 4
      }
    ];
  }

  /**
   * Loads tasks from localStorage with first-visit seeding and safe corruption recovery.
   * Never wipes unrelated localStorage keys.
   * @returns {{ tasks: Array<Object>, seeded: boolean, recovered: boolean, message: string, storageAvailable: boolean }}
   */
  function loadTasksState() {
    var available = isStorageAvailable();
    if (!available) {
      return {
        tasks: getStarterTasks(false),
        seeded: true,
        recovered: true,
        message: 'Browser storage is unavailable. Changes will stay in memory for this session.',
        storageAvailable: false
      };
    }

    var raw = getRawItem(KEYS.TASKS);

    // First-ever visit: key does not exist yet
    if (raw === null) {
      var starters = getStarterTasks(false);
      saveToLocalStorage(KEYS.TASKS, starters);
      return {
        tasks: starters,
        seeded: true,
        recovered: false,
        message: '',
        storageAvailable: true
      };
    }

    // Attempt to parse existing data
    var parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (_err) {
      // Preserve corrupted payload separately so nothing is silently lost
      try {
        global.localStorage.setItem(KEYS.TASKS_BACKUP, raw);
      } catch (_backupErr) {
        // Ignore backup write failures (e.g., quota full)
      }
      saveToLocalStorage(KEYS.TASKS, []);
      return {
        tasks: [],
        seeded: false,
        recovered: true,
        message: 'Saved task data was corrupted and safely reset. Your theme and settings were preserved.',
        storageAvailable: true
      };
    }

    if (!Array.isArray(parsed)) {
      try {
        global.localStorage.setItem(KEYS.TASKS_BACKUP, raw);
      } catch (_backupErr) {
        // Ignore
      }
      saveToLocalStorage(KEYS.TASKS, []);
      return {
        tasks: [],
        seeded: false,
        recovered: true,
        message: 'Unexpected task data format was detected and safely reset. Other settings were preserved.',
        storageAvailable: true
      };
    }

    // Sanitize each entry and preserve valid tasks
    var sanitizedTasks = [];
    var seenIds = Object.create(null);
    var anyModified = false;
    var droppedCount = 0;

    for (var i = 0; i < parsed.length; i++) {
      var res = sanitizeTask(parsed[i], sanitizedTasks.length);
      if (!res.task) {
        droppedCount++;
        anyModified = true;
        continue;
      }
      if (seenIds[res.task.id]) {
        res.task.id = generateId('task');
        anyModified = true;
      }
      seenIds[res.task.id] = true;
      if (res.modified) anyModified = true;
      sanitizedTasks.push(res.task);
    }

    // Normalize contiguous order numbers
    sanitizedTasks.sort(function (a, b) {
      return a.order - b.order;
    });
    for (var j = 0; j < sanitizedTasks.length; j++) {
      if (sanitizedTasks[j].order !== j) {
        sanitizedTasks[j].order = j;
        anyModified = true;
      }
    }

    if (anyModified) {
      saveToLocalStorage(KEYS.TASKS, sanitizedTasks);
    }

    var recoveryMsg = '';
    if (droppedCount > 0) {
      recoveryMsg = 'Recovered ' + sanitizedTasks.length + ' valid task' + (sanitizedTasks.length === 1 ? '' : 's') +
        ' and skipped ' + droppedCount + ' invalid record' + (droppedCount === 1 ? '' : 's') + '.';
    } else if (anyModified) {
      recoveryMsg = 'Normalized outdated task fields automatically.';
    }

    return {
      tasks: sanitizedTasks,
      seeded: false,
      recovered: anyModified,
      message: recoveryMsg,
      storageAvailable: true
    };
  }

  function saveTasks(tasks) {
    return saveToLocalStorage(KEYS.TASKS, Array.isArray(tasks) ? tasks : []);
  }

  function loadSettings() {
    var fallback = { displayName: DEFAULT_DISPLAY_NAME };
    var loaded = loadFromLocalStorage(KEYS.SETTINGS, fallback);
    if (!loaded || typeof loaded !== 'object' || Array.isArray(loaded)) {
      return fallback;
    }
    var name = typeof loaded.displayName === 'string' && loaded.displayName.trim()
      ? loaded.displayName.trim().slice(0, 48)
      : DEFAULT_DISPLAY_NAME;
    return { displayName: name };
  }

  function saveSettings(settings) {
    var name = settings && typeof settings.displayName === 'string' && settings.displayName.trim()
      ? settings.displayName.trim().slice(0, 48)
      : DEFAULT_DISPLAY_NAME;
    return saveToLocalStorage(KEYS.SETTINGS, { displayName: name });
  }

  function loadTheme() {
    var saved = loadFromLocalStorage(KEYS.THEME, 'light');
    return saved === 'dark' ? 'dark' : 'light';
  }

  function saveTheme(theme) {
    var normalized = theme === 'dark' ? 'dark' : 'light';
    return saveToLocalStorage(KEYS.THEME, normalized);
  }

  // Expose top-level reusable helpers required by spec
  global.saveToLocalStorage = saveToLocalStorage;
  global.loadFromLocalStorage = loadFromLocalStorage;

  // Expose clean namespace
  global.TaskStorage = {
    KEYS: KEYS,
    CATEGORIES: VALID_CATEGORIES.slice(),
    PRIORITIES: VALID_PRIORITIES.slice(),
    DEFAULT_DISPLAY_NAME: DEFAULT_DISPLAY_NAME,
    MAX_TITLE_LENGTH: MAX_TITLE_LENGTH,
    MAX_DESCRIPTION_LENGTH: MAX_DESCRIPTION_LENGTH,
    isStorageAvailable: isStorageAvailable,
    saveToLocalStorage: saveToLocalStorage,
    loadFromLocalStorage: loadFromLocalStorage,
    removeFromLocalStorage: removeFromLocalStorage,
    formatLocalDateISO: formatLocalDateISO,
    getRelativeDateISO: getRelativeDateISO,
    isValidDateString: isValidDateString,
    isValidTimeString: isValidTimeString,
    generateId: generateId,
    sanitizeTask: sanitizeTask,
    getStarterTasks: getStarterTasks,
    loadTasksState: loadTasksState,
    saveTasks: saveTasks,
    loadSettings: loadSettings,
    saveSettings: saveSettings,
    loadTheme: loadTheme,
    saveTheme: saveTheme
  };
})(window);
