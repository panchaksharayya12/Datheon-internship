/**
 * TaskFlow — Task Domain Store & Live Statistics
 * Exposes `window.TaskStore` for CRUD operations, validation, ordering, and stats.
 */
(function (global) {
  'use strict';

  var Storage = global.TaskStorage;
  var _tasks = [];

  function cloneTask(task) {
    return Object.assign({}, task);
  }

  function reindex() {
    for (var i = 0; i < _tasks.length; i++) {
      _tasks[i].order = i;
    }
  }

  function persist() {
    return Storage.saveTasks(_tasks);
  }

  /**
   * Initializes store state from localStorage.
   * @returns {{ tasks: Array<Object>, seeded: boolean, recovered: boolean, message: string, storageAvailable: boolean }}
   */
  function init() {
    var state = Storage.loadTasksState();
    _tasks = state.tasks.slice().sort(function (a, b) {
      return a.order - b.order;
    });
    reindex();
    return state;
  }

  function getAll() {
    return _tasks.map(cloneTask);
  }

  function getById(id) {
    for (var i = 0; i < _tasks.length; i++) {
      if (_tasks[i].id === id) {
        return cloneTask(_tasks[i]);
      }
    }
    return null;
  }

  /**
   * Computes a local Date object representing when the task is due.
   * When no time is supplied, defaults to 23:59:59.999 of the due date so tasks
   * due today aren't flagged overdue before the day finishes.
   * @param {Object} task
   * @returns {Date}
   */
  function getDueDateObject(task) {
    if (!task || !Storage.isValidDateString(task.dueDate)) {
      return new Date(8640000000000000);
    }
    var parts = task.dueDate.split('-').map(Number);
    if (task.dueTime && Storage.isValidTimeString(task.dueTime)) {
      var timeParts = task.dueTime.split(':').map(Number);
      return new Date(parts[0], parts[1] - 1, parts[2], timeParts[0], timeParts[1], 0, 0);
    }
    return new Date(parts[0], parts[1] - 1, parts[2], 23, 59, 59, 999);
  }

  function isOverdue(task, now) {
    if (!task || task.completed) return false;
    var ref = now instanceof Date ? now : new Date();
    return getDueDateObject(task).getTime() < ref.getTime();
  }

  function isDueToday(task, now) {
    if (!task) return false;
    var ref = now instanceof Date ? now : new Date();
    return task.dueDate === Storage.formatLocalDateISO(ref);
  }

  function getStatus(task, now) {
    if (!task) return 'active';
    if (task.completed) return 'completed';
    if (isOverdue(task, now)) return 'overdue';
    return 'active';
  }

  /**
   * Validates create/edit form input and returns field-level errors.
   * @param {Object} input
   * @returns {{ valid: boolean, errors: Object, sanitized: Object|null }}
   */
  function validate(input) {
    var data = input && typeof input === 'object' ? input : {};
    var errors = {};

    var title = typeof data.title === 'string' ? data.title.trim() : '';
    if (!title) {
      errors.title = 'Please enter a task title.';
    } else if (title.length > Storage.MAX_TITLE_LENGTH) {
      errors.title = 'Title must be ' + Storage.MAX_TITLE_LENGTH + ' characters or fewer.';
    }

    var description = typeof data.description === 'string' ? data.description.trim() : '';
    if (description.length > Storage.MAX_DESCRIPTION_LENGTH) {
      errors.description = 'Description must be ' + Storage.MAX_DESCRIPTION_LENGTH + ' characters or fewer.';
    }

    var category = typeof data.category === 'string' ? data.category.trim() : '';
    if (Storage.CATEGORIES.indexOf(category) === -1) {
      errors.category = 'Please choose Work, Personal, or Study.';
    }

    var priority = typeof data.priority === 'string' ? data.priority.trim() : '';
    if (Storage.PRIORITIES.indexOf(priority) === -1) {
      errors.priority = 'Please select Low, Medium, or High priority.';
    }

    var dueDate = typeof data.dueDate === 'string' ? data.dueDate.trim() : '';
    if (!dueDate) {
      errors.dueDate = 'Please select a due date.';
    } else if (!Storage.isValidDateString(dueDate)) {
      errors.dueDate = 'Please enter a valid calendar date.';
    }

    var dueTime = typeof data.dueTime === 'string' ? data.dueTime.trim() : '';
    if (dueTime && !Storage.isValidTimeString(dueTime)) {
      errors.dueTime = 'Please enter a valid time (HH:MM).';
    }

    var valid = Object.keys(errors).length === 0;
    return {
      valid: valid,
      errors: errors,
      sanitized: valid
        ? {
            title: title,
            description: description,
            category: category,
            priority: priority,
            dueDate: dueDate,
            dueTime: dueTime
          }
        : null
    };
  }

  function create(input) {
    var result = validate(input);
    if (!result.valid) {
      return { ok: false, errors: result.errors, task: null, saved: false };
    }
    var nowIso = new Date().toISOString();
    var newTask = Object.assign(
      {
        id: Storage.generateId('task'),
        completed: false,
        completedAt: null,
        createdAt: nowIso,
        updatedAt: nowIso,
        order: 0
      },
      result.sanitized
    );

    // Prepend so newly added tasks appear immediately at the top in Manual Order
    _tasks.unshift(newTask);
    reindex();
    var saved = persist();
    return { ok: true, errors: {}, task: cloneTask(newTask), saved: saved };
  }

  function update(id, input) {
    var index = _tasks.findIndex(function (t) {
      return t.id === id;
    });
    if (index === -1) {
      return { ok: false, errors: { form: 'Task not found.' }, task: null, saved: false };
    }
    var result = validate(input);
    if (!result.valid) {
      return { ok: false, errors: result.errors, task: null, saved: false };
    }
    var existing = _tasks[index];
    var updated = Object.assign({}, existing, result.sanitized, {
      updatedAt: new Date().toISOString()
    });
    _tasks[index] = updated;
    var saved = persist();
    return { ok: true, errors: {}, task: cloneTask(updated), saved: saved };
  }

  function toggleComplete(id) {
    var index = _tasks.findIndex(function (t) {
      return t.id === id;
    });
    if (index === -1) {
      return { ok: false, task: null, saved: false };
    }
    var nowIso = new Date().toISOString();
    var current = _tasks[index];
    var nextCompleted = !current.completed;
    var updated = Object.assign({}, current, {
      completed: nextCompleted,
      completedAt: nextCompleted ? nowIso : null,
      updatedAt: nowIso
    });
    _tasks[index] = updated;
    var saved = persist();
    return { ok: true, task: cloneTask(updated), saved: saved };
  }

  function remove(id) {
    var index = _tasks.findIndex(function (t) {
      return t.id === id;
    });
    if (index === -1) {
      return { ok: false, deleted: null, previousIndex: -1, saved: false };
    }
    var deleted = _tasks.splice(index, 1)[0];
    reindex();
    var saved = persist();
    return { ok: true, deleted: cloneTask(deleted), previousIndex: index, saved: saved };
  }

  function restore(task, index) {
    if (!task || !task.id) return { ok: false, saved: false };
    if (_tasks.some(function (t) { return t.id === task.id; })) {
      return { ok: false, saved: false };
    }
    var targetIdx = Number.isInteger(index) ? Math.max(0, Math.min(index, _tasks.length)) : 0;
    _tasks.splice(targetIdx, 0, cloneTask(task));
    reindex();
    var saved = persist();
    return { ok: true, saved: saved };
  }

  function restoreMany(tasksList) {
    if (!Array.isArray(tasksList) || tasksList.length === 0) {
      return { ok: false, restoredCount: 0, saved: false };
    }
    var existingIds = Object.create(null);
    _tasks.forEach(function (t) { existingIds[t.id] = true; });
    var restoredCount = 0;

    tasksList
      .slice()
      .sort(function (a, b) { return (a.order || 0) - (b.order || 0); })
      .forEach(function (task) {
        if (task && task.id && !existingIds[task.id]) {
          _tasks.push(cloneTask(task));
          existingIds[task.id] = true;
          restoredCount++;
        }
      });

    _tasks.sort(function (a, b) { return a.order - b.order; });
    reindex();
    var saved = persist();
    return { ok: restoredCount > 0, restoredCount: restoredCount, saved: saved };
  }

  function clearCompleted() {
    var removed = [];
    var remaining = [];
    for (var i = 0; i < _tasks.length; i++) {
      if (_tasks[i].completed) {
        removed.push(cloneTask(_tasks[i]));
      } else {
        remaining.push(_tasks[i]);
      }
    }
    if (removed.length === 0) {
      return { ok: true, removedCount: 0, removedTasks: [], saved: true };
    }
    _tasks = remaining;
    reindex();
    var saved = persist();
    return { ok: true, removedCount: removed.length, removedTasks: removed, saved: saved };
  }

  function resetAll() {
    _tasks = [];
    var saved = persist();
    return { ok: true, saved: saved };
  }

  function loadSamples() {
    var samples = Storage.getStarterTasks(true);
    _tasks = _tasks.concat(samples);
    reindex();
    var saved = persist();
    return { ok: true, addedCount: samples.length, saved: saved };
  }

  /**
   * Reorders `draggedId` relative to `targetId` (`'before'` or `'after'`).
   * @param {string} draggedId
   * @param {string} targetId
   * @param {'before'|'after'} position
   */
  function reorder(draggedId, targetId, position) {
    if (!draggedId || !targetId || draggedId === targetId) {
      return { ok: false, saved: false };
    }
    var fromIndex = _tasks.findIndex(function (t) { return t.id === draggedId; });
    var toIndex = _tasks.findIndex(function (t) { return t.id === targetId; });
    if (fromIndex === -1 || toIndex === -1) {
      return { ok: false, saved: false };
    }
    var moved = _tasks.splice(fromIndex, 1)[0];
    var newTargetIndex = _tasks.findIndex(function (t) { return t.id === targetId; });
    var insertIndex = position === 'after' ? newTargetIndex + 1 : newTargetIndex;
    _tasks.splice(insertIndex, 0, moved);
    reindex();
    var saved = persist();
    return { ok: true, saved: saved };
  }

  function moveByOffset(id, delta) {
    var index = _tasks.findIndex(function (t) { return t.id === id; });
    if (index === -1) return { ok: false, saved: false };
    var nextIndex = index + delta;
    if (nextIndex < 0 || nextIndex >= _tasks.length) {
      return { ok: false, saved: false };
    }
    var moved = _tasks.splice(index, 1)[0];
    _tasks.splice(nextIndex, 0, moved);
    reindex();
    var saved = persist();
    return { ok: true, saved: saved };
  }

  /**
   * Computes live dashboard statistics and category/priority breakdowns.
   * @param {Array<Object>} [tasksList]
   * @param {Date} [now]
   * @returns {Object}
   */
  function getStats(tasksList, now) {
    var list = Array.isArray(tasksList) ? tasksList : _tasks;
    var ref = now instanceof Date ? now : new Date();

    var stats = {
      total: list.length,
      active: 0,
      completed: 0,
      overdue: 0,
      dueToday: 0,
      completionRate: 0,
      byCategory: {
        Work: { total: 0, active: 0, completed: 0, overdue: 0 },
        Personal: { total: 0, active: 0, completed: 0, overdue: 0 },
        Study: { total: 0, active: 0, completed: 0, overdue: 0 }
      },
      byPriority: {
        High: { total: 0, active: 0, completed: 0 },
        Medium: { total: 0, active: 0, completed: 0 },
        Low: { total: 0, active: 0, completed: 0 }
      }
    };

    for (var i = 0; i < list.length; i++) {
      var task = list[i];
      var cat = stats.byCategory[task.category] || stats.byCategory.Work;
      var prio = stats.byPriority[task.priority] || stats.byPriority.Medium;

      cat.total++;
      prio.total++;

      if (task.completed) {
        stats.completed++;
        cat.completed++;
        prio.completed++;
      } else {
        stats.active++;
        cat.active++;
        prio.active++;
        if (isOverdue(task, ref)) {
          stats.overdue++;
          cat.overdue++;
        }
        if (isDueToday(task, ref)) {
          stats.dueToday++;
        }
      }
    }

    stats.completionRate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;
    return stats;
  }

  function exportPayload(settings, theme) {
    return {
      app: 'TaskFlow',
      version: 1,
      exportedAt: new Date().toISOString(),
      settings: settings || Storage.loadSettings(),
      theme: theme || Storage.loadTheme(),
      tasks: getAll()
    };
  }

  global.TaskStore = {
    init: init,
    getAll: getAll,
    getById: getById,
    getDueDateObject: getDueDateObject,
    isOverdue: isOverdue,
    isDueToday: isDueToday,
    getStatus: getStatus,
    validate: validate,
    create: create,
    update: update,
    toggleComplete: toggleComplete,
    remove: remove,
    restore: restore,
    restoreMany: restoreMany,
    clearCompleted: clearCompleted,
    resetAll: resetAll,
    loadSamples: loadSamples,
    reorder: reorder,
    moveByOffset: moveByOffset,
    getStats: getStats,
    exportPayload: exportPayload
  };
})(window);
