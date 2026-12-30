/**
 * TaskFlow — Filtering, Search & Sorting Pipeline
 * Exposes `window.TaskFilters` so filters compose cleanly across views.
 */
(function (global) {
  'use strict';

  var PRIORITY_RANK = {
    High: 3,
    Medium: 2,
    Low: 1
  };

  function getDefaultState() {
    return {
      search: '',
      status: 'all',     // 'all' | 'active' | 'completed' | 'overdue'
      category: 'all',   // 'all' | 'Work' | 'Personal' | 'Study'
      priority: 'all',   // 'all' | 'Low' | 'Medium' | 'High'
      sort: 'manual'     // 'manual' | 'dueDate' | 'priority' | 'createdAt'
    };
  }

  function compareByDueDate(a, b) {
    var da = global.TaskStore.getDueDateObject(a).getTime();
    var db = global.TaskStore.getDueDateObject(b).getTime();
    if (da !== db) return da - db;
    var pa = PRIORITY_RANK[a.priority] || 0;
    var pb = PRIORITY_RANK[b.priority] || 0;
    if (pa !== pb) return pb - pa;
    return a.order - b.order;
  }

  function compareByPriority(a, b) {
    var pa = PRIORITY_RANK[a.priority] || 0;
    var pb = PRIORITY_RANK[b.priority] || 0;
    if (pa !== pb) return pb - pa;
    var da = global.TaskStore.getDueDateObject(a).getTime();
    var db = global.TaskStore.getDueDateObject(b).getTime();
    if (da !== db) return da - db;
    return a.order - b.order;
  }

  function compareByCreatedDate(a, b) {
    var ca = Date.parse(a.createdAt) || 0;
    var cb = Date.parse(b.createdAt) || 0;
    if (ca !== cb) return cb - ca;
    return a.order - b.order;
  }

  /**
   * Filters and sorts tasks using the provided state object.
   * @param {Array<Object>} tasks
   * @param {Object} state
   * @param {Date} [now]
   * @returns {Array<Object>}
   */
  function apply(tasks, state, now) {
    var Store = global.TaskStore;
    var cfg = Object.assign(getDefaultState(), state || {});
    var ref = now instanceof Date ? now : new Date();
    var query = typeof cfg.search === 'string' ? cfg.search.trim().toLowerCase() : '';

    var filtered = (Array.isArray(tasks) ? tasks : []).filter(function (task) {
      if (query) {
        var titleText = (task.title || '').toLowerCase();
        if (titleText.indexOf(query) === -1) {
          return false;
        }
      }

      if (cfg.status === 'active' && task.completed) {
        return false;
      }
      if (cfg.status === 'completed' && !task.completed) {
        return false;
      }
      if (cfg.status === 'overdue' && !Store.isOverdue(task, ref)) {
        return false;
      }

      if (cfg.category !== 'all' && task.category !== cfg.category) {
        return false;
      }

      if (cfg.priority !== 'all' && task.priority !== cfg.priority) {
        return false;
      }

      return true;
    });

    filtered.sort(function (a, b) {
      switch (cfg.sort) {
        case 'dueDate':
          return compareByDueDate(a, b);
        case 'priority':
          return compareByPriority(a, b);
        case 'createdAt':
          return compareByCreatedDate(a, b);
        case 'manual':
        default:
          return a.order - b.order;
      }
    });

    return filtered;
  }

  /**
   * Counts active filter criteria (search, status, category, priority).
   * @param {Object} state
   * @returns {number}
   */
  function getActiveFilterCount(state) {
    var cfg = Object.assign(getDefaultState(), state || {});
    var count = 0;
    if (typeof cfg.search === 'string' && cfg.search.trim()) count++;
    if (cfg.status !== 'all') count++;
    if (cfg.category !== 'all') count++;
    if (cfg.priority !== 'all') count++;
    return count;
  }

  function hasActiveChanges(state) {
    var cfg = Object.assign(getDefaultState(), state || {});
    return getActiveFilterCount(cfg) > 0 || cfg.sort !== 'manual';
  }

  global.TaskFilters = {
    getDefaultState: getDefaultState,
    apply: apply,
    getActiveFilterCount: getActiveFilterCount,
    hasActiveChanges: hasActiveChanges
  };
})(window);
