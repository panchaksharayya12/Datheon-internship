/**
 * TaskFlow — Main Application Controller
 * Connects DOM events, modals, drag-and-drop, toasts, theme, and live views
 * to `window.TaskStorage`, `window.TaskStore`, and `window.TaskFilters`.
 */
(function (global) {
  'use strict';

  var Storage = global.TaskStorage;
  var Store = global.TaskStore;
  var Filters = global.TaskFilters;

  // Application state
  var state = {
    view: 'dashboard', // 'dashboard' | 'all' | 'active' | 'completed' | 'categories' | 'settings'
    filters: Filters.getDefaultState(),
    settings: { displayName: Storage.DEFAULT_DISPLAY_NAME },
    theme: 'light',
    activeDetailId: null,
    storageAvailable: true,
    draggedId: null,
    dragOverId: null,
    dragPosition: null
  };

  var confirmHandler = null;
  var lastFocusedBeforeModal = null;
  var openModalId = null;
  var overdueTimerId = null;
  var toastIdSeq = 0;

  // DOM Cache
  var els = {};

  function cacheDom() {
    els.sidebar = document.getElementById('sidebar');
    els.sidebarBackdrop = document.getElementById('sidebarBackdrop');
    els.sidebarCloseBtn = document.getElementById('sidebarCloseBtn');
    els.menuToggleBtn = document.getElementById('menuToggleBtn');
    els.brandLink = document.getElementById('brandLink');

    els.navItems = Array.prototype.slice.call(document.querySelectorAll('.nav-item[data-view]'));
    els.navSubItems = Array.prototype.slice.call(document.querySelectorAll('.nav-subitem[data-category-jump]'));
    els.navCountAll = document.getElementById('navCountAll');
    els.navCountActive = document.getElementById('navCountActive');
    els.navCountCompleted = document.getElementById('navCountCompleted');
    els.navCatWork = document.getElementById('navCatWork');
    els.navCatPersonal = document.getElementById('navCatPersonal');
    els.navCatStudy = document.getElementById('navCatStudy');

    els.sidebarPct = document.getElementById('sidebarPct');
    els.sidebarProgressBar = document.getElementById('sidebarProgressBar');
    els.sidebarProgressFill = document.getElementById('sidebarProgressFill');
    els.sidebarProgressCaption = document.getElementById('sidebarProgressCaption');
    els.sidebarThemeBtn = document.getElementById('sidebarThemeBtn');
    els.sidebarThemeLabel = document.getElementById('sidebarThemeLabel');

    els.greetingTitle = document.getElementById('greetingTitle');
    els.currentDate = document.getElementById('currentDate');
    els.taskSummary = document.getElementById('taskSummary');
    els.searchInput = document.getElementById('searchInput');
    els.searchKbd = document.getElementById('searchKbd');
    els.searchClearBtn = document.getElementById('searchClearBtn');
    els.themeToggleBtn = document.getElementById('themeToggleBtn');
    els.addTaskBtn = document.getElementById('addTaskBtn');

    els.workspaceView = document.getElementById('workspaceView');
    els.categoriesView = document.getElementById('categoriesView');
    els.settingsView = document.getElementById('settingsView');
    els.statsSection = document.getElementById('statsSection');
    els.insightsGrid = document.getElementById('insightsGrid');

    els.statCards = Array.prototype.slice.call(document.querySelectorAll('.stat-card[data-stat-filter]'));
    els.statTotal = document.getElementById('statTotal');
    els.statActive = document.getElementById('statActive');
    els.statActiveSub = document.getElementById('statActiveSub');
    els.statCompleted = document.getElementById('statCompleted');
    els.statCompletedSub = document.getElementById('statCompletedSub');
    els.statOverdue = document.getElementById('statOverdue');
    els.statOverdueSub = document.getElementById('statOverdueSub');
    els.statCompletionPct = document.getElementById('statCompletionPct');
    els.progressSubtitle = document.getElementById('progressSubtitle');
    els.mainProgressBar = document.getElementById('mainProgressBar');
    els.progressBarFill = document.getElementById('progressBarFill');
    els.priorityBreakdown = document.getElementById('priorityBreakdown');
    els.categoryBreakdown = document.getElementById('categoryBreakdown');
    els.openCategoriesBtn = document.getElementById('openCategoriesBtn');

    els.tasksSectionTitle = document.getElementById('tasksSectionTitle');
    els.tasksResultCount = document.getElementById('tasksResultCount');
    els.activeFilterBadge = document.getElementById('activeFilterBadge');
    els.resetFiltersBtn = document.getElementById('resetFiltersBtn');
    els.clearCompletedBtn = document.getElementById('clearCompletedBtn');
    els.statusFilterBtns = Array.prototype.slice.call(document.querySelectorAll('[data-status-filter]'));
    els.categoryFilter = document.getElementById('categoryFilter');
    els.priorityFilter = document.getElementById('priorityFilter');
    els.sortSelect = document.getElementById('sortSelect');
    els.dragHint = document.getElementById('dragHint');
    els.dragHintText = document.getElementById('dragHintText');
    els.switchManualSortBtn = document.getElementById('switchManualSortBtn');

    els.taskList = document.getElementById('taskList');
    els.emptyState = document.getElementById('emptyState');
    els.categoriesGrid = document.getElementById('categoriesGrid');

    // Settings
    els.settingsForm = document.getElementById('settingsForm');
    els.displayNameInput = document.getElementById('displayNameInput');
    els.greetingPreview = document.getElementById('greetingPreview');
    els.displayNameError = document.getElementById('displayNameError');
    els.themeLightBtn = document.getElementById('themeLightBtn');
    els.themeDarkBtn = document.getElementById('themeDarkBtn');
    els.loadSampleBtn = document.getElementById('loadSampleBtn');
    els.exportJsonBtn = document.getElementById('exportJsonBtn');
    els.settingsClearCompletedBtn = document.getElementById('settingsClearCompletedBtn');
    els.resetAllBtn = document.getElementById('resetAllBtn');
    els.storageStatusBadge = document.getElementById('storageStatusBadge');
    els.storageTaskCount = document.getElementById('storageTaskCount');

    // Task Modal
    els.taskModal = document.getElementById('taskModal');
    els.taskModalTitle = document.getElementById('taskModalTitle');
    els.taskModalSubtitle = document.getElementById('taskModalSubtitle');
    els.taskForm = document.getElementById('taskForm');
    els.taskIdInput = document.getElementById('taskIdInput');
    els.taskTitleInput = document.getElementById('taskTitleInput');
    els.titleCharCount = document.getElementById('titleCharCount');
    els.titleError = document.getElementById('titleError');
    els.taskDescInput = document.getElementById('taskDescInput');
    els.descCharCount = document.getElementById('descCharCount');
    els.descError = document.getElementById('descError');
    els.categoryError = document.getElementById('categoryError');
    els.priorityError = document.getElementById('priorityError');
    els.taskDueDateInput = document.getElementById('taskDueDateInput');
    els.dueDateError = document.getElementById('dueDateError');
    els.taskDueTimeInput = document.getElementById('taskDueTimeInput');
    els.clearTimeBtn = document.getElementById('clearTimeBtn');
    els.dueTimeError = document.getElementById('dueTimeError');
    els.taskSubmitBtn = document.getElementById('taskSubmitBtn');

    // Detail Modal
    els.detailModal = document.getElementById('detailModal');
    els.detailBadges = document.getElementById('detailBadges');
    els.detailModalTitle = document.getElementById('detailModalTitle');
    els.detailDescription = document.getElementById('detailDescription');
    els.detailDueValue = document.getElementById('detailDueValue');
    els.detailDueRelative = document.getElementById('detailDueRelative');
    els.detailCreatedValue = document.getElementById('detailCreatedValue');
    els.detailUpdatedValue = document.getElementById('detailUpdatedValue');
    els.detailCompletedItem = document.getElementById('detailCompletedItem');
    els.detailCompletedValue = document.getElementById('detailCompletedValue');
    els.detailDeleteBtn = document.getElementById('detailDeleteBtn');
    els.detailEditBtn = document.getElementById('detailEditBtn');
    els.detailToggleBtn = document.getElementById('detailToggleBtn');

    // Confirm Modal
    els.confirmModal = document.getElementById('confirmModal');
    els.confirmIcon = document.getElementById('confirmIcon');
    els.confirmTitle = document.getElementById('confirmTitle');
    els.confirmMessage = document.getElementById('confirmMessage');
    els.confirmCancelBtn = document.getElementById('confirmCancelBtn');
    els.confirmActionBtn = document.getElementById('confirmActionBtn');

    els.toastContainer = document.getElementById('toastContainer');
  }

  // ---------- Safe String & Formatting Helpers ----------

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getGreetingPrefix(now) {
    var hour = (now || new Date()).getHours();
    if (hour >= 5 && hour < 12) return 'Good morning';
    if (hour >= 12 && hour < 17) return 'Good afternoon';
    if (hour >= 17 && hour < 22) return 'Good evening';
    return 'Good night';
  }

  function formatFullDate(date) {
    try {
      return new Intl.DateTimeFormat(undefined, {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      }).format(date);
    } catch (_err) {
      return date.toDateString();
    }
  }

  function formatTimestamp(isoString) {
    if (!isoString) return '—';
    var d = new Date(isoString);
    if (isNaN(d.getTime())) return '—';
    try {
      return new Intl.DateTimeFormat(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit'
      }).format(d);
    } catch (_err) {
      return d.toLocaleString();
    }
  }

  function formatTime12(timeStr) {
    if (!timeStr || !Storage.isValidTimeString(timeStr)) return '';
    var parts = timeStr.split(':').map(Number);
    var d = new Date();
    d.setHours(parts[0], parts[1], 0, 0);
    try {
      return new Intl.DateTimeFormat(undefined, {
        hour: 'numeric',
        minute: '2-digit'
      }).format(d);
    } catch (_err) {
      return timeStr;
    }
  }

  function getCalendarDayDiff(dueDateISO, now) {
    var parts = dueDateISO.split('-').map(Number);
    var target = new Date(parts[0], parts[1] - 1, parts[2]);
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.round((target.getTime() - today.getTime()) / 86400000);
  }

  function formatDueDisplay(task, now) {
    var ref = now || new Date();
    var dayDiff = getCalendarDayDiff(task.dueDate, ref);
    var timeLabel = task.dueTime ? formatTime12(task.dueTime) : '';
    var dateLabel;

    if (dayDiff === 0) {
      dateLabel = 'Today';
    } else if (dayDiff === 1) {
      dateLabel = 'Tomorrow';
    } else if (dayDiff === -1) {
      dateLabel = 'Yesterday';
    } else {
      var parts = task.dueDate.split('-').map(Number);
      var d = new Date(parts[0], parts[1] - 1, parts[2]);
      var sameYear = d.getFullYear() === ref.getFullYear();
      try {
        dateLabel = new Intl.DateTimeFormat(undefined, {
          month: 'short',
          day: 'numeric',
          year: sameYear ? undefined : 'numeric'
        }).format(d);
      } catch (_err) {
        dateLabel = task.dueDate;
      }
    }

    var text = timeLabel ? dateLabel + ', ' + timeLabel : dateLabel;
    var relative = '';
    if (task.completed) {
      relative = 'Completed';
    } else if (Store.isOverdue(task, ref)) {
      if (dayDiff < -1) {
        relative = 'Overdue by ' + Math.abs(dayDiff) + ' days';
      } else if (dayDiff === -1) {
        relative = 'Overdue since yesterday';
      } else {
        relative = 'Overdue earlier today';
      }
    } else if (dayDiff === 0) {
      relative = 'Due today';
    } else if (dayDiff === 1) {
      relative = 'Due tomorrow';
    } else {
      relative = 'Due in ' + dayDiff + ' days';
    }

    return {
      text: text,
      relative: relative,
      isToday: dayDiff === 0 && !task.completed,
      isOverdue: Store.isOverdue(task, ref)
    };
  }

  function buildSummarySentence(stats) {
    if (stats.total === 0) {
      return 'Your workspace is clear — add your first task to get started.';
    }
    if (stats.active === 0) {
      return 'All ' + stats.total + ' task' + (stats.total === 1 ? ' is' : 's are') + ' complete. Nice work!';
    }
    var parts = ['You have ' + stats.active + ' active task' + (stats.active === 1 ? '' : 's')];
    if (stats.overdue > 0) {
      parts.push(stats.overdue + ' overdue');
    }
    if (stats.dueToday > 0) {
      parts.push(stats.dueToday + ' due today');
    }
    if (parts.length === 1) {
      return parts[0] + '.';
    }
    if (parts.length === 2) {
      return parts[0] + ', ' + parts[1] + '.';
    }
    return parts[0] + ', ' + parts[1] + ', and ' + parts[2] + '.';
  }

  function getCategoryClass(category) {
    return 'cat-' + String(category || 'work').toLowerCase();
  }

  function getPriorityClass(priority) {
    return 'prio-' + String(priority || 'medium').toLowerCase();
  }

  // ---------- Toast Notifications ----------

  function showToast(message, options) {
    var opts = options || {};
    var type = opts.type || 'info'; // 'success' | 'info' | 'warning' | 'error'
    var duration = typeof opts.duration === 'number' ? opts.duration : (opts.actionLabel ? 5500 : 3400);
    var id = 'toast_' + (++toastIdSeq);

    var iconSvg = '';
    if (type === 'success') {
      iconSvg = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>';
    } else if (type === 'warning') {
      iconSvg = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><path d="M12 9v4M12 17h.01"/></svg>';
    } else if (type === 'error') {
      iconSvg = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M15 9l-6 6M9 9l6 6"/></svg>';
    } else {
      iconSvg = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v4h1"/></svg>';
    }

    var toast = document.createElement('div');
    toast.className = 'toast toast-' + type;
    toast.id = id;
    toast.setAttribute('role', type === 'error' ? 'alert' : 'status');

    var actionHtml = opts.actionLabel
      ? '<button type="button" class="toast-action-btn">' + escapeHtml(opts.actionLabel) + '</button>'
      : '';

    toast.innerHTML =
      '<span class="toast-icon" aria-hidden="true">' + iconSvg + '</span>' +
      '<span class="toast-message">' + escapeHtml(message) + '</span>' +
      actionHtml +
      '<button type="button" class="toast-close-btn" aria-label="Dismiss notification">' +
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>' +
      '</button>';

    var dismissed = false;
    var timer = null;

    function dismiss() {
      if (dismissed) return;
      dismissed = true;
      if (timer) clearTimeout(timer);
      toast.classList.remove('is-visible');
      toast.classList.add('is-leaving');
      setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 220);
    }

    var closeBtn = toast.querySelector('.toast-close-btn');
    if (closeBtn) closeBtn.addEventListener('click', dismiss);

    if (opts.actionLabel && typeof opts.onAction === 'function') {
      var actionBtn = toast.querySelector('.toast-action-btn');
      if (actionBtn) {
        actionBtn.addEventListener('click', function () {
          opts.onAction();
          dismiss();
        });
      }
    }

    els.toastContainer.appendChild(toast);
    // Keep at most 4 toasts visible
    while (els.toastContainer.children.length > 4) {
      els.toastContainer.removeChild(els.toastContainer.firstElementChild);
    }

    global.requestAnimationFrame(function () {
      toast.classList.add('is-visible');
    });

    if (duration > 0) {
      timer = setTimeout(dismiss, duration);
    }
  }

  // ---------- Theme & Sidebar Drawer ----------

  function applyTheme(theme, persist) {
    var normalized = theme === 'dark' ? 'dark' : 'light';
    state.theme = normalized;
    document.documentElement.setAttribute('data-theme', normalized);

    var isDark = normalized === 'dark';
    els.sidebarThemeLabel.textContent = isDark ? 'Light mode' : 'Dark mode';
    els.themeToggleBtn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    els.themeToggleBtn.setAttribute('title', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    els.themeLightBtn.classList.toggle('is-active', !isDark);
    els.themeDarkBtn.classList.toggle('is-active', isDark);

    if (persist) {
      Storage.saveTheme(normalized);
    }
  }

  function toggleTheme() {
    var next = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next, true);
    showToast('Switched to ' + (next === 'dark' ? 'dark' : 'light') + ' theme.', { type: 'info', duration: 2200 });
  }

  function openMobileSidebar() {
    els.sidebar.classList.add('is-open');
    els.sidebarBackdrop.classList.add('is-open');
    els.menuToggleBtn.setAttribute('aria-expanded', 'true');
  }

  function closeMobileSidebar() {
    els.sidebar.classList.remove('is-open');
    els.sidebarBackdrop.classList.remove('is-open');
    els.menuToggleBtn.setAttribute('aria-expanded', 'false');
  }

  // ---------- Modal Helpers ----------

  function openModal(modalEl, focusTarget) {
    if (openModalId && openModalId !== modalEl.id) {
      closeModal(openModalId, true);
    }
    lastFocusedBeforeModal = document.activeElement;
    openModalId = modalEl.id;
    modalEl.hidden = false;
    document.body.classList.add('modal-open');
    global.requestAnimationFrame(function () {
      modalEl.classList.add('is-open');
      if (focusTarget && typeof focusTarget.focus === 'function') {
        focusTarget.focus();
      }
    });
  }

  function closeModal(modalId, skipFocusRestore) {
    var modalEl = document.getElementById(modalId);
    if (!modalEl || modalEl.hidden) return;
    modalEl.classList.remove('is-open');
    if (openModalId === modalId) {
      openModalId = null;
    }
    if (!openModalId) {
      document.body.classList.remove('modal-open');
    }
    setTimeout(function () {
      if (!modalEl.classList.contains('is-open')) {
        modalEl.hidden = true;
      }
    }, 180);

    if (modalId === 'detailModal') {
      state.activeDetailId = null;
    }
    if (modalId === 'confirmModal') {
      confirmHandler = null;
    }

    if (!skipFocusRestore && lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === 'function') {
      try {
        lastFocusedBeforeModal.focus();
      } catch (_err) {
        // Ignore if element left the DOM
      }
      lastFocusedBeforeModal = null;
    }
  }

  function openConfirmDialog(options) {
    var opts = options || {};
    var isDanger = opts.variant !== 'primary';

    els.confirmTitle.textContent = opts.title || 'Are you sure?';
    els.confirmMessage.textContent = opts.message || 'This action cannot be undone.';
    els.confirmActionBtn.textContent = opts.confirmLabel || 'Confirm';
    els.confirmActionBtn.className = isDanger ? 'btn btn-danger' : 'btn btn-primary';
    els.confirmIcon.className = isDanger ? 'confirm-icon confirm-icon-danger' : 'confirm-icon confirm-icon-primary';
    els.confirmIcon.innerHTML = isDanger
      ? '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><path d="M12 9v4M12 17h.01"/></svg>'
      : '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v4h1"/></svg>';

    confirmHandler = typeof opts.onConfirm === 'function' ? opts.onConfirm : null;
    openModal(els.confirmModal, els.confirmCancelBtn);
  }

  // ---------- Task Create / Edit Modal ----------

  function clearFormErrors() {
    els.titleError.textContent = '';
    els.descError.textContent = '';
    els.categoryError.textContent = '';
    els.priorityError.textContent = '';
    els.dueDateError.textContent = '';
    els.dueTimeError.textContent = '';
    els.taskTitleInput.classList.remove('is-invalid');
    els.taskDescInput.classList.remove('is-invalid');
    els.taskDueDateInput.classList.remove('is-invalid');
    els.taskDueTimeInput.classList.remove('is-invalid');
  }

  function updateCharCounters() {
    els.titleCharCount.textContent = els.taskTitleInput.value.length + '/' + Storage.MAX_TITLE_LENGTH;
    els.descCharCount.textContent = els.taskDescInput.value.length + '/' + Storage.MAX_DESCRIPTION_LENGTH;
    els.clearTimeBtn.hidden = !els.taskDueTimeInput.value;
  }

  function openCreateTaskModal(presetCategory) {
    clearFormErrors();
    els.taskForm.reset();
    els.taskIdInput.value = '';
    els.taskModalTitle.textContent = 'Add New Task';
    els.taskModalSubtitle.textContent = 'Capture the details, priority, and due date.';
    els.taskSubmitBtn.textContent = 'Create Task';

    var defaultCat = Storage.CATEGORIES.indexOf(presetCategory) !== -1
      ? presetCategory
      : (state.filters.category !== 'all' ? state.filters.category : 'Work');
    var catRadio = els.taskForm.querySelector('input[name="category"][value="' + defaultCat + '"]');
    if (catRadio) catRadio.checked = true;

    var defaultPrio = state.filters.priority !== 'all' ? state.filters.priority : 'Medium';
    var prioRadio = els.taskForm.querySelector('input[name="priority"][value="' + defaultPrio + '"]');
    if (prioRadio) prioRadio.checked = true;

    els.taskDueDateInput.value = Storage.formatLocalDateISO(new Date());
    els.taskDueTimeInput.value = '';
    updateCharCounters();
    openModal(els.taskModal, els.taskTitleInput);
  }

  function openEditTaskModal(taskId) {
    var task = Store.getById(taskId);
    if (!task) return;

    clearFormErrors();
    els.taskIdInput.value = task.id;
    els.taskModalTitle.textContent = 'Edit Task';
    els.taskModalSubtitle.textContent = 'Update task details, schedule, or priority.';
    els.taskSubmitBtn.textContent = 'Save Changes';

    els.taskTitleInput.value = task.title;
    els.taskDescInput.value = task.description || '';
    var catRadio = els.taskForm.querySelector('input[name="category"][value="' + task.category + '"]');
    if (catRadio) catRadio.checked = true;
    var prioRadio = els.taskForm.querySelector('input[name="priority"][value="' + task.priority + '"]');
    if (prioRadio) prioRadio.checked = true;
    els.taskDueDateInput.value = task.dueDate;
    els.taskDueTimeInput.value = task.dueTime || '';

    updateCharCounters();
    openModal(els.taskModal, els.taskTitleInput);
  }

  function applyFormErrors(errors) {
    clearFormErrors();
    var firstInvalid = null;
    if (errors.title) {
      els.titleError.textContent = errors.title;
      els.taskTitleInput.classList.add('is-invalid');
      firstInvalid = firstInvalid || els.taskTitleInput;
    }
    if (errors.description) {
      els.descError.textContent = errors.description;
      els.taskDescInput.classList.add('is-invalid');
      firstInvalid = firstInvalid || els.taskDescInput;
    }
    if (errors.category) {
      els.categoryError.textContent = errors.category;
    }
    if (errors.priority) {
      els.priorityError.textContent = errors.priority;
    }
    if (errors.dueDate) {
      els.dueDateError.textContent = errors.dueDate;
      els.taskDueDateInput.classList.add('is-invalid');
      firstInvalid = firstInvalid || els.taskDueDateInput;
    }
    if (errors.dueTime) {
      els.dueTimeError.textContent = errors.dueTime;
      els.taskDueTimeInput.classList.add('is-invalid');
      firstInvalid = firstInvalid || els.taskDueTimeInput;
    }
    if (firstInvalid) firstInvalid.focus();
  }

  function handleTaskFormSubmit(e) {
    e.preventDefault();
    var selectedCat = els.taskForm.querySelector('input[name="category"]:checked');
    var selectedPrio = els.taskForm.querySelector('input[name="priority"]:checked');

    var payload = {
      title: els.taskTitleInput.value,
      description: els.taskDescInput.value,
      category: selectedCat ? selectedCat.value : '',
      priority: selectedPrio ? selectedPrio.value : '',
      dueDate: els.taskDueDateInput.value,
      dueTime: els.taskDueTimeInput.value
    };

    var editId = els.taskIdInput.value.trim();
    var result = editId ? Store.update(editId, payload) : Store.create(payload);

    if (!result.ok) {
      applyFormErrors(result.errors);
      return;
    }

    closeModal('taskModal');
    renderAll();

    if (!result.saved) {
      showToast('Task updated in memory, but browser storage could not save it.', { type: 'warning' });
    } else if (editId) {
      showToast('Task updated.', { type: 'success' });
    } else {
      showToast('Task created.', { type: 'success' });
    }
  }

  // ---------- Task Detail Modal ----------

  function openDetailModal(taskId) {
    var task = Store.getById(taskId);
    if (!task) return;

    state.activeDetailId = task.id;
    var now = new Date();
    var status = Store.getStatus(task, now);
    var dueInfo = formatDueDisplay(task, now);

    var statusLabel = status === 'completed' ? 'Completed' : (status === 'overdue' ? 'Overdue' : 'Active');
    els.detailBadges.innerHTML =
      '<span class="badge status-badge status-' + status + '">' + statusLabel + '</span>' +
      '<span class="badge cat-badge ' + getCategoryClass(task.category) + '">' + escapeHtml(task.category) + '</span>' +
      '<span class="badge prio-badge ' + getPriorityClass(task.priority) + '">' + escapeHtml(task.priority) + ' priority</span>';

    els.detailModalTitle.textContent = task.title;
    if (task.description) {
      els.detailDescription.textContent = task.description;
      els.detailDescription.classList.remove('is-empty');
    } else {
      els.detailDescription.textContent = 'No description added for this task.';
      els.detailDescription.classList.add('is-empty');
    }

    els.detailDueValue.textContent = dueInfo.text;
    els.detailDueRelative.textContent = dueInfo.relative;
    els.detailDueRelative.className = 'detail-meta-sub' + (dueInfo.isOverdue ? ' is-overdue' : (dueInfo.isToday ? ' is-today' : ''));
    els.detailCreatedValue.textContent = formatTimestamp(task.createdAt);
    els.detailUpdatedValue.textContent = formatTimestamp(task.updatedAt);

    if (task.completed && task.completedAt) {
      els.detailCompletedItem.hidden = false;
      els.detailCompletedValue.textContent = formatTimestamp(task.completedAt);
    } else {
      els.detailCompletedItem.hidden = true;
    }

    els.detailToggleBtn.textContent = task.completed ? 'Reopen Task' : 'Mark Complete';
    openModal(els.detailModal, els.detailToggleBtn);
  }

  // ---------- View & Filter Navigation ----------

  function switchView(viewName, options) {
    var opts = options || {};
    var validViews = ['dashboard', 'all', 'active', 'completed', 'categories', 'settings'];
    if (validViews.indexOf(viewName) === -1) viewName = 'dashboard';

    state.view = viewName;

    if (!opts.preserveFilters) {
      if (viewName === 'all' || viewName === 'dashboard') {
        state.filters.status = 'all';
      } else if (viewName === 'active') {
        state.filters.status = 'active';
      } else if (viewName === 'completed') {
        state.filters.status = 'completed';
      }
      if (opts.resetCategory) {
        state.filters.category = 'all';
      }
    }

    closeMobileSidebar();
    renderAll();

    // Update URL hash softly (safe on file:// too)
    try {
      if (global.history && global.history.replaceState) {
        global.history.replaceState(null, '', '#' + viewName);
      }
    } catch (_err) {
      // Ignore in restricted environments
    }
  }

  function findCardElement(taskId) {
    var cards = els.taskList.querySelectorAll('.task-card');
    for (var i = 0; i < cards.length; i++) {
      if (cards[i].dataset.taskId === taskId) {
        return cards[i];
      }
    }
    return null;
  }

  function jumpToCategory(category) {
    state.view = 'all';
    state.filters.status = 'all';
    state.filters.category = category;
    closeMobileSidebar();
    renderAll();
    var tasksPanel = document.getElementById('tasksPanel');
    if (tasksPanel) {
      tasksPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function resetFilters() {
    state.filters = Filters.getDefaultState();
    els.searchInput.value = '';
    if (state.view === 'active' || state.view === 'completed') {
      state.view = 'all';
    }
    renderAll();
    showToast('Filters reset.', { type: 'info', duration: 2000 });
  }

  // ---------- Rendering Functions ----------

  function renderHeader(stats, now) {
    var greetingPrefix = getGreetingPrefix(now);
    var fullGreeting = greetingPrefix + ', ' + state.settings.displayName;
    els.greetingTitle.textContent = fullGreeting;
    els.currentDate.textContent = formatFullDate(now);
    els.taskSummary.textContent = buildSummarySentence(stats);

    var hasQuery = Boolean(els.searchInput.value);
    els.searchClearBtn.hidden = !hasQuery;
    els.searchKbd.hidden = hasQuery;
  }

  function renderSidebar(stats) {
    els.navItems.forEach(function (btn) {
      btn.classList.toggle('is-active', btn.dataset.view === state.view);
    });
    els.navSubItems.forEach(function (btn) {
      var active = (state.view !== 'categories' && state.view !== 'settings') &&
        state.filters.category === btn.dataset.categoryJump;
      btn.classList.toggle('is-active', active);
    });

    els.navCountAll.textContent = stats.total;
    els.navCountActive.textContent = stats.active;
    els.navCountCompleted.textContent = stats.completed;
    els.navCatWork.textContent = stats.byCategory.Work.active;
    els.navCatPersonal.textContent = stats.byCategory.Personal.active;
    els.navCatStudy.textContent = stats.byCategory.Study.active;

    els.sidebarPct.textContent = stats.completionRate + '%';
    els.sidebarProgressFill.style.width = stats.completionRate + '%';
    els.sidebarProgressBar.setAttribute('aria-valuenow', String(stats.completionRate));
    els.sidebarProgressCaption.textContent = stats.completed + ' of ' + stats.total + ' task' + (stats.total === 1 ? '' : 's') + ' completed';
  }

  function renderStatsAndInsights(stats) {
    var isDashboard = state.view === 'dashboard';
    els.statsSection.hidden = false;
    els.insightsGrid.hidden = !isDashboard;

    els.statTotal.textContent = stats.total;
    els.statActive.textContent = stats.active;
    els.statCompleted.textContent = stats.completed;
    els.statOverdue.textContent = stats.overdue;

    els.statActiveSub.textContent = stats.dueToday > 0
      ? stats.dueToday + ' due today'
      : (stats.active === 0 ? 'All caught up' : 'Ready to focus');

    els.statCompletedSub.textContent = stats.total > 0
      ? stats.completionRate + '% completion rate'
      : 'No tasks yet';

    els.statOverdueSub.textContent = stats.overdue > 0
      ? 'Needs attention'
      : 'Nothing past due';

    els.statCards.forEach(function (card) {
      var f = card.dataset.statFilter;
      card.classList.toggle('is-selected', state.filters.status === f && f !== 'all');
      if (f === 'overdue') {
        card.classList.toggle('has-overdue', stats.overdue > 0);
      }
    });

    // Completion card
    els.statCompletionPct.textContent = stats.completionRate + '%';
    els.progressSubtitle.textContent = stats.completed + ' of ' + stats.total + ' task' + (stats.total === 1 ? '' : 's') + ' completed';
    els.progressBarFill.style.width = stats.completionRate + '%';
    els.mainProgressBar.setAttribute('aria-valuenow', String(stats.completionRate));

    // Priority mini breakdown
    var priorities = ['High', 'Medium', 'Low'];
    els.priorityBreakdown.innerHTML = priorities.map(function (prio) {
      var count = stats.byPriority[prio].active;
      var totalCount = stats.byPriority[prio].total;
      var isSelected = state.filters.priority === prio;
      return (
        '<button type="button" class="prio-chip-stat ' + (isSelected ? 'is-selected' : '') + '" data-prio-jump="' + prio + '" title="Filter by ' + prio + ' priority">' +
        '<span class="prio-dot prio-dot-' + prio.toLowerCase() + '" aria-hidden="true"></span>' +
        '<span class="prio-chip-label">' + prio + '</span>' +
        '<span class="prio-chip-val tabular-nums">' + count + '/' + totalCount + '</span>' +
        '</button>'
      );
    }).join('');

    // Category mini breakdown
    els.categoryBreakdown.innerHTML = Storage.CATEGORIES.map(function (cat) {
      var info = stats.byCategory[cat];
      var pct = info.total > 0 ? Math.round((info.completed / info.total) * 100) : 0;
      var catKey = cat.toLowerCase();
      var isSelected = state.filters.category === cat;
      return (
        '<button type="button" class="cat-bar-row ' + (isSelected ? 'is-selected' : '') + '" data-cat-bar="' + cat + '">' +
        '<div class="cat-bar-meta">' +
        '<span class="cat-bar-name"><span class="cat-dot cat-dot-' + catKey + '" aria-hidden="true"></span>' + cat + '</span>' +
        '<span class="cat-bar-count tabular-nums">' + info.completed + '/' + info.total + ' done</span>' +
        '</div>' +
        '<div class="cat-bar-track"><div class="cat-bar-fill cat-fill-' + catKey + '" style="width:' + pct + '%"></div></div>' +
        '</button>'
      );
    }).join('');
  }

  function renderFilterControls(stats, visibleCount) {
    var titles = {
      dashboard: 'Your Tasks',
      all: 'All Tasks',
      active: 'Active Tasks',
      completed: 'Completed Tasks'
    };
    var titleText = titles[state.view] || 'Tasks';
    if (state.filters.status === 'overdue' && state.view !== 'completed') {
      titleText = 'Overdue Tasks';
    } else if (state.filters.category !== 'all' && state.view === 'all') {
      titleText = state.filters.category + ' Tasks';
    }
    els.tasksSectionTitle.textContent = titleText;
    els.tasksResultCount.textContent = visibleCount;

    els.statusFilterBtns.forEach(function (btn) {
      btn.classList.toggle('is-active', btn.dataset.statusFilter === state.filters.status);
    });

    els.categoryFilter.value = state.filters.category;
    els.priorityFilter.value = state.filters.priority;
    els.sortSelect.value = state.filters.sort;

    var activeCount = Filters.getActiveFilterCount(state.filters);
    els.activeFilterBadge.hidden = activeCount === 0;
    els.activeFilterBadge.textContent = activeCount + ' active filter' + (activeCount === 1 ? '' : 's');

    els.resetFiltersBtn.hidden = !Filters.hasActiveChanges(state.filters);
    els.clearCompletedBtn.disabled = stats.completed === 0;
    els.settingsClearCompletedBtn.disabled = stats.completed === 0;

    // Drag hint bar
    var canDrag = state.filters.sort === 'manual';
    els.dragHint.hidden = visibleCount < 2;
    if (!els.dragHint.hidden) {
      if (canDrag) {
        els.dragHintText.textContent = 'Drag task handles (or press Alt + ↑/↓) to reorder your list.';
        els.switchManualSortBtn.hidden = true;
      } else {
        els.dragHintText.textContent = 'Manual drag reordering is paused while sorting automatically.';
        els.switchManualSortBtn.hidden = false;
      }
    }
  }

  function renderEmptyState(allTasksCount) {
    var hasNoTasks = allTasksCount === 0;

    if (hasNoTasks) {
      els.emptyState.innerHTML =
        '<div class="empty-illustration" aria-hidden="true">' +
        '<svg width="128" height="104" viewBox="0 0 128 104" fill="none">' +
        '<rect x="18" y="18" width="92" height="68" rx="14" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-opacity="0.14" stroke-width="1.5"/>' +
        '<rect x="30" y="34" width="16" height="16" rx="5" fill="#4F46E5" fill-opacity="0.18"/>' +
        '<path d="M34.5 42l2.5 2.5 4.8-5" stroke="#4F46E5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<rect x="54" y="36" width="42" height="5" rx="2.5" fill="currentColor" fill-opacity="0.16"/>' +
        '<rect x="54" y="45" width="26" height="4" rx="2" fill="currentColor" fill-opacity="0.09"/>' +
        '<rect x="30" y="58" width="16" height="16" rx="5" stroke="currentColor" stroke-opacity="0.22" stroke-width="1.5"/>' +
        '<rect x="54" y="60" width="38" height="5" rx="2.5" fill="currentColor" fill-opacity="0.12"/>' +
        '<rect x="54" y="69" width="22" height="4" rx="2" fill="currentColor" fill-opacity="0.08"/>' +
        '<circle cx="102" cy="22" r="11" fill="url(#emptyGrad)"/>' +
        '<path d="M102 17.5v9M97.5 22h9" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>' +
        '<defs><linearGradient id="emptyGrad" x1="91" y1="11" x2="113" y2="33" gradientUnits="userSpaceOnUse"><stop stop-color="#4F46E5"/><stop offset="1" stop-color="#7C3AED"/></linearGradient></defs>' +
        '</svg>' +
        '</div>' +
        '<h3 class="empty-title">Your workspace is empty</h3>' +
        '<p class="empty-desc">Create your first task to start tracking priorities, due dates, and progress — or load a sample set to explore TaskFlow.</p>' +
        '<div class="empty-actions">' +
        '<button type="button" class="btn btn-primary" data-empty-action="create">Add Your First Task</button>' +
        '<button type="button" class="btn btn-secondary" data-empty-action="samples">Load Sample Tasks</button>' +
        '</div>';
    } else {
      els.emptyState.innerHTML =
        '<div class="empty-illustration" aria-hidden="true">' +
        '<svg width="128" height="104" viewBox="0 0 128 104" fill="none">' +
        '<circle cx="58" cy="48" r="26" fill="currentColor" fill-opacity="0.05" stroke="currentColor" stroke-opacity="0.18" stroke-width="2"/>' +
        '<path d="M77 67l17 17" stroke="#4F46E5" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M49 48h18M58 39v18" stroke="currentColor" stroke-opacity="0.22" stroke-width="2.2" stroke-linecap="round" transform="rotate(45 58 48)"/>' +
        '<rect x="20" y="20" width="16" height="4" rx="2" fill="#7C3AED" fill-opacity="0.35"/>' +
        '<rect x="92" y="28" width="18" height="4" rx="2" fill="#4F46E5" fill-opacity="0.28"/>' +
        '</svg>' +
        '</div>' +
        '<h3 class="empty-title">No matching tasks found</h3>' +
        '<p class="empty-desc">Try adjusting your search query or clearing active category, priority, or status filters.</p>' +
        '<div class="empty-actions">' +
        '<button type="button" class="btn btn-secondary" data-empty-action="reset">Reset Filters</button>' +
        '<button type="button" class="btn btn-primary" data-empty-action="create">Add New Task</button>' +
        '</div>';
    }

    els.emptyState.hidden = false;
  }

  function renderTaskList(allTasks, filteredTasks, now) {
    if (filteredTasks.length === 0) {
      els.taskList.innerHTML = '';
      els.taskList.hidden = true;
      renderEmptyState(allTasks.length);
      return;
    }

    els.emptyState.hidden = true;
    els.taskList.hidden = false;

    var canDrag = state.filters.sort === 'manual';
    var totalCount = allTasks.length;

    els.taskList.innerHTML = filteredTasks.map(function (task) {
      var status = Store.getStatus(task, now);
      var dueInfo = formatDueDisplay(task, now);
      var statusLabel = status === 'completed' ? 'Completed' : (status === 'overdue' ? 'Overdue' : 'Active');
      var dueClasses = 'meta-due';
      if (dueInfo.isOverdue) dueClasses += ' is-overdue';
      else if (dueInfo.isToday) dueClasses += ' is-today';

      var descSnippet = task.description
        ? '<p class="task-desc-snippet">' + escapeHtml(task.description) + '</p>'
        : '';

      var manualIdx = allTasks.findIndex(function (t) { return t.id === task.id; });
      var moveUpDisabled = !canDrag || manualIdx <= 0 ? 'disabled' : '';
      var moveDownDisabled = !canDrag || manualIdx >= totalCount - 1 ? 'disabled' : '';

      return (
        '<article class="task-card status-' + status + (task.completed ? ' is-completed' : '') + '"' +
        ' role="listitem"' +
        ' tabindex="0"' +
        ' data-task-id="' + escapeHtml(task.id) + '"' +
        ' draggable="' + (canDrag ? 'true' : 'false') + '">' +

        '<div class="task-card-leading">' +
        '<button type="button" class="drag-handle' + (canDrag ? '' : ' is-disabled') + '"' +
        ' data-action="drag-info"' +
        ' aria-label="Reorder task"' +
        ' title="' + (canDrag ? 'Drag to reorder (or Alt + ↑/↓)' : 'Switch to Manual Order to drag') + '">' +
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
        '<circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/>' +
        '<circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/>' +
        '<circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/>' +
        '</svg>' +
        '</button>' +

        '<button type="button" class="check-btn' + (task.completed ? ' is-checked' : '') + '"' +
        ' data-action="toggle"' +
        ' aria-pressed="' + (task.completed ? 'true' : 'false') + '"' +
        ' aria-label="' + (task.completed ? 'Reopen task: ' : 'Mark complete: ') + escapeHtml(task.title) + '">' +
        '<svg class="check-svg" width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">' +
        '<path d="M3.2 8.4l3.1 3.1 6.5-6.6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
        '</svg>' +
        '</button>' +
        '</div>' +

        '<div class="task-card-main" data-action="view">' +
        '<div class="task-title-row">' +
        '<h3 class="task-title"><span class="task-title-text">' + escapeHtml(task.title) + '</span></h3>' +
        '<span class="badge status-badge status-' + status + '">' + statusLabel + '</span>' +
        '</div>' +
        descSnippet +
        '<div class="task-meta-row">' +
        '<span class="badge cat-badge ' + getCategoryClass(task.category) + '">' +
        '<span class="cat-dot cat-dot-' + task.category.toLowerCase() + '" aria-hidden="true"></span>' +
        escapeHtml(task.category) +
        '</span>' +
        '<span class="badge prio-badge ' + getPriorityClass(task.priority) + '">' +
        '<span class="prio-dot prio-dot-' + task.priority.toLowerCase() + '" aria-hidden="true"></span>' +
        escapeHtml(task.priority) +
        '</span>' +
        '<span class="' + dueClasses + '" title="' + escapeHtml(dueInfo.relative) + '">' +
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<rect x="3" y="4" width="18" height="18" rx="2.5"/>' +
        '<path d="M16 2v4M8 2v4M3 10h18"/>' +
        '</svg>' +
        '<span>' + escapeHtml(dueInfo.text) + '</span>' +
        (dueInfo.isOverdue ? '<span class="due-tag">Late</span>' : (dueInfo.isToday ? '<span class="due-tag today">Today</span>' : '')) +
        '</span>' +
        '</div>' +
        '</div>' +

        '<div class="task-card-actions">' +
        (canDrag
          ? '<div class="reorder-btns">' +
            '<button type="button" class="action-icon-btn reorder-arrow" data-action="move-up" title="Move up" aria-label="Move task up" ' + moveUpDisabled + '>' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 15l-6-6-6 6"/></svg>' +
            '</button>' +
            '<button type="button" class="action-icon-btn reorder-arrow" data-action="move-down" title="Move down" aria-label="Move task down" ' + moveDownDisabled + '>' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>' +
            '</button>' +
            '</div>'
          : '') +
        '<button type="button" class="action-icon-btn" data-action="view" title="View details" aria-label="View task details">' +
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>' +
        '</button>' +
        '<button type="button" class="action-icon-btn" data-action="edit" title="Edit task" aria-label="Edit task">' +
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 113 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>' +
        '</button>' +
        '<button type="button" class="action-icon-btn action-delete" data-action="delete" title="Delete task" aria-label="Delete task">' +
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4a1 1 0 011-1h6a1 1 0 011 1v2M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/></svg>' +
        '</button>' +
        '</div>' +

        '</article>'
      );
    }).join('');
  }

  function renderCategoriesView(allTasks, stats, now) {
    var descriptions = {
      Work: 'Sprint deliverables, reviews, meetings, and engineering milestones.',
      Personal: 'Errands, reading lists, health habits, and life admin.',
      Study: 'Courses, documentation deep dives, and coding practice.'
    };

    var icons = {
      Work: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2.5"/><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2M2 12h20"/></svg>',
      Personal: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1V9.5z"/></svg>',
      Study: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/></svg>'
    };

    els.categoriesGrid.innerHTML = Storage.CATEGORIES.map(function (cat) {
      var info = stats.byCategory[cat];
      var pct = info.total > 0 ? Math.round((info.completed / info.total) * 100) : 0;
      var catKey = cat.toLowerCase();

      var previewTasks = allTasks
        .filter(function (t) { return t.category === cat && !t.completed; })
        .sort(function (a, b) {
          return Store.getDueDateObject(a).getTime() - Store.getDueDateObject(b).getTime();
        })
        .slice(0, 2);

      var previewHtml = previewTasks.length > 0
        ? '<ul class="cat-preview-list">' + previewTasks.map(function (t) {
            var due = formatDueDisplay(t, now);
            return (
              '<li>' +
              '<span class="cat-preview-title">' + escapeHtml(t.title) + '</span>' +
              '<span class="cat-preview-due' + (due.isOverdue ? ' is-overdue' : '') + '">' + escapeHtml(due.text) + '</span>' +
              '</li>'
            );
          }).join('') + '</ul>'
        : '<p class="cat-preview-empty">' + (info.total > 0 ? 'All tasks completed in this category.' : 'No tasks in this category yet.') + '</p>';

      return (
        '<div class="panel category-overview-card">' +
        '<div class="cat-card-top">' +
        '<span class="cat-card-icon cat-icon-' + catKey + '" aria-hidden="true">' + icons[cat] + '</span>' +
        (info.overdue > 0 ? '<span class="badge status-badge status-overdue">' + info.overdue + ' overdue</span>' : '<span class="badge cat-badge ' + getCategoryClass(cat) + '">' + pct + '% done</span>') +
        '</div>' +
        '<h3 class="cat-card-title">' + cat + '</h3>' +
        '<p class="cat-card-desc">' + descriptions[cat] + '</p>' +
        '<div class="cat-card-metrics">' +
        '<div><span class="metric-num tabular-nums">' + info.total + '</span><span class="metric-lbl">Total</span></div>' +
        '<div><span class="metric-num tabular-nums">' + info.active + '</span><span class="metric-lbl">Active</span></div>' +
        '<div><span class="metric-num tabular-nums">' + info.completed + '</span><span class="metric-lbl">Done</span></div>' +
        '</div>' +
        '<div class="cat-bar-track"><div class="cat-bar-fill cat-fill-' + catKey + '" style="width:' + pct + '%"></div></div>' +
        previewHtml +
        '<div class="cat-card-actions">' +
        '<button type="button" class="btn btn-secondary btn-sm" data-category-open="' + cat + '">View Tasks</button>' +
        '<button type="button" class="btn btn-primary btn-sm" data-category-add="' + cat + '">+ Add ' + cat + '</button>' +
        '</div>' +
        '</div>'
      );
    }).join('');
  }

  function renderSettingsView(stats) {
    els.displayNameInput.value = state.settings.displayName;
    els.greetingPreview.textContent = 'Preview: ' + getGreetingPrefix(new Date()) + ', ' + state.settings.displayName;
    els.storageStatusBadge.textContent = state.storageAvailable ? 'localStorage active' : 'In-memory fallback';
    els.storageStatusBadge.classList.toggle('is-warning', !state.storageAvailable);
    els.storageTaskCount.textContent = stats.total + ' task' + (stats.total === 1 ? '' : 's') + ' saved';
    els.settingsClearCompletedBtn.disabled = stats.completed === 0;
    els.resetAllBtn.disabled = stats.total === 0;
  }

  function renderAll() {
    var now = new Date();
    var allTasks = Store.getAll();
    var stats = Store.getStats(allTasks, now);
    var filteredTasks = Filters.apply(allTasks, state.filters, now);

    renderHeader(stats, now);
    renderSidebar(stats);

    var isWorkspace = ['dashboard', 'all', 'active', 'completed'].indexOf(state.view) !== -1;
    els.workspaceView.hidden = !isWorkspace;
    els.categoriesView.hidden = state.view !== 'categories';
    els.settingsView.hidden = state.view !== 'settings';

    if (isWorkspace) {
      renderStatsAndInsights(stats);
      renderFilterControls(stats, filteredTasks.length);
      renderTaskList(allTasks, filteredTasks, now);
    } else if (state.view === 'categories') {
      renderCategoriesView(allTasks, stats, now);
    } else if (state.view === 'settings') {
      renderSettingsView(stats);
    }
  }

  // ---------- Task Actions ----------

  function handleToggleTask(taskId, triggerEl) {
    var res = Store.toggleComplete(taskId);
    if (!res.ok) return;

    // Brief completion pop before re-render so the animated checkmark feels tactile
    var card = findCardElement(taskId);
    if (card && triggerEl) {
      card.classList.add('is-animating-status');
    }

    setTimeout(function () {
      renderAll();
      if (state.activeDetailId === taskId) {
        openDetailModal(taskId);
      }
      showToast(
        res.task.completed ? 'Task marked complete.' : 'Task reopened.',
        { type: res.task.completed ? 'success' : 'info', duration: 2600 }
      );
    }, card ? 180 : 0);
  }

  function requestDeleteTask(taskId) {
    var task = Store.getById(taskId);
    if (!task) return;

    openConfirmDialog({
      title: 'Delete this task?',
      message: '"' + task.title + '" will be removed from your workspace.',
      confirmLabel: 'Delete Task',
      variant: 'danger',
      onConfirm: function () {
        var res = Store.remove(taskId);
        if (!res.ok) return;
        if (state.activeDetailId === taskId) {
          closeModal('detailModal', true);
        }
        renderAll();
        showToast('Task deleted.', {
          type: 'info',
          actionLabel: 'Undo',
          onAction: function () {
            Store.restore(res.deleted, res.previousIndex);
            renderAll();
            showToast('Task restored.', { type: 'success', duration: 2200 });
          }
        });
      }
    });
  }

  function requestClearCompleted() {
    var stats = Store.getStats();
    if (stats.completed === 0) return;

    openConfirmDialog({
      title: 'Clear completed tasks?',
      message: 'This will remove ' + stats.completed + ' completed task' + (stats.completed === 1 ? '' : 's') + '. You can undo right after.',
      confirmLabel: 'Clear Completed',
      variant: 'danger',
      onConfirm: function () {
        var res = Store.clearCompleted();
        renderAll();
        if (res.removedCount > 0) {
          showToast('Cleared ' + res.removedCount + ' completed task' + (res.removedCount === 1 ? '' : 's') + '.', {
            type: 'info',
            actionLabel: 'Undo',
            onAction: function () {
              Store.restoreMany(res.removedTasks);
              renderAll();
              showToast('Completed tasks restored.', { type: 'success', duration: 2400 });
            }
          });
        }
      }
    });
  }

  function requestResetAll() {
    var stats = Store.getStats();
    if (stats.total === 0) return;

    openConfirmDialog({
      title: 'Reset all tasks?',
      message: 'All ' + stats.total + ' task' + (stats.total === 1 ? '' : 's') + ' will be permanently deleted. Your workspace will stay empty until you add new tasks.',
      confirmLabel: 'Reset All Tasks',
      variant: 'danger',
      onConfirm: function () {
        Store.resetAll();
        renderAll();
        showToast('All tasks cleared.', { type: 'warning' });
      }
    });
  }

  function handleLoadSampleTasks() {
    var existing = Store.getAll().length;
    var doLoad = function () {
      var res = Store.loadSamples();
      renderAll();
      showToast('Loaded ' + res.addedCount + ' sample tasks.', { type: 'success' });
    };

    if (existing > 0) {
      openConfirmDialog({
        title: 'Load 5 sample tasks?',
        message: 'This will append 5 starter tasks across Work, Personal, and Study to your existing list.',
        confirmLabel: 'Load Samples',
        variant: 'primary',
        onConfirm: doLoad
      });
    } else {
      doLoad();
    }
  }

  function handleExportJson() {
    var payload = Store.exportPayload(state.settings, state.theme);
    var json = JSON.stringify(payload, null, 2);
    var blob = new Blob([json], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'taskflow-backup-' + Storage.formatLocalDateISO(new Date()) + '.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    showToast('Exported tasks as JSON.', { type: 'success' });
  }

  // ---------- Drag & Drop Reordering ----------

  function clearDragIndicators() {
    var cards = els.taskList.querySelectorAll('.task-card');
    for (var i = 0; i < cards.length; i++) {
      cards[i].classList.remove('is-dragging', 'drag-over-top', 'drag-over-bottom');
    }
    state.dragOverId = null;
    state.dragPosition = null;
  }

  function bindDragAndDrop() {
    els.taskList.addEventListener('dragstart', function (e) {
      var card = e.target.closest('.task-card');
      if (!card || state.filters.sort !== 'manual') {
        e.preventDefault();
        return;
      }
      state.draggedId = card.dataset.taskId;
      card.classList.add('is-dragging');
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = 'move';
        try {
          e.dataTransfer.setData('text/plain', state.draggedId);
        } catch (_err) {
          // Ignore browsers that block custom drag payloads
        }
      }
    });

    els.taskList.addEventListener('dragover', function (e) {
      if (!state.draggedId || state.filters.sort !== 'manual') return;
      var card = e.target.closest('.task-card');
      if (!card) return;
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';

      var targetId = card.dataset.taskId;
      if (targetId === state.draggedId) {
        clearDragIndicators();
        var selfCard = findCardElement(state.draggedId);
        if (selfCard) selfCard.classList.add('is-dragging');
        return;
      }

      var rect = card.getBoundingClientRect();
      var position = (e.clientY - rect.top) < rect.height / 2 ? 'before' : 'after';

      var prev = els.taskList.querySelectorAll('.drag-over-top, .drag-over-bottom');
      for (var i = 0; i < prev.length; i++) {
        prev[i].classList.remove('drag-over-top', 'drag-over-bottom');
      }
      card.classList.add(position === 'before' ? 'drag-over-top' : 'drag-over-bottom');
      state.dragOverId = targetId;
      state.dragPosition = position;
    });

    els.taskList.addEventListener('drop', function (e) {
      if (!state.draggedId || state.filters.sort !== 'manual') return;
      e.preventDefault();
      var targetId = state.dragOverId;
      var position = state.dragPosition || 'before';
      var draggedId = state.draggedId;
      clearDragIndicators();
      state.draggedId = null;

      if (targetId && draggedId && targetId !== draggedId) {
        var res = Store.reorder(draggedId, targetId, position);
        if (res.ok) {
          renderAll();
        }
      }
    });

    els.taskList.addEventListener('dragend', function () {
      state.draggedId = null;
      clearDragIndicators();
    });
  }

  // ---------- Event Binding ----------

  function isEditableTarget(target) {
    if (!target) return false;
    var tag = (target.tagName || '').toUpperCase();
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
  }

  function bindEvents() {
    // Sidebar navigation
    els.brandLink.addEventListener('click', function (e) {
      e.preventDefault();
      switchView('dashboard');
    });

    els.navItems.forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchView(btn.dataset.view);
      });
    });

    els.navSubItems.forEach(function (btn) {
      btn.addEventListener('click', function () {
        jumpToCategory(btn.dataset.categoryJump);
      });
    });

    // Mobile sidebar drawer
    els.menuToggleBtn.addEventListener('click', openMobileSidebar);
    els.sidebarCloseBtn.addEventListener('click', closeMobileSidebar);
    els.sidebarBackdrop.addEventListener('click', closeMobileSidebar);

    // Theme toggles
    els.themeToggleBtn.addEventListener('click', toggleTheme);
    els.sidebarThemeBtn.addEventListener('click', toggleTheme);
    els.themeLightBtn.addEventListener('click', function () { applyTheme('light', true); });
    els.themeDarkBtn.addEventListener('click', function () { applyTheme('dark', true); });

    // Primary Add Task button
    els.addTaskBtn.addEventListener('click', function () {
      openCreateTaskModal();
    });

    // Search bar
    els.searchInput.addEventListener('input', function () {
      state.filters.search = els.searchInput.value;
      els.searchClearBtn.hidden = !els.searchInput.value;
      els.searchKbd.hidden = Boolean(els.searchInput.value);
      if (state.view === 'categories' || state.view === 'settings') {
        state.view = 'all';
      }
      renderAll();
    });

    els.searchClearBtn.addEventListener('click', function () {
      els.searchInput.value = '';
      state.filters.search = '';
      renderAll();
      els.searchInput.focus();
    });

    // Stat cards act as quick status filters
    els.statCards.forEach(function (card) {
      card.addEventListener('click', function () {
        var filter = card.dataset.statFilter;
        state.filters.status = filter;
        if (state.view !== 'dashboard') {
          state.view = filter === 'active' || filter === 'completed' ? filter : 'all';
        }
        renderAll();
      });
    });

    // Breakdown interactive clicks
    els.priorityBreakdown.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-prio-jump]');
      if (!btn) return;
      var prio = btn.dataset.prioJump;
      state.filters.priority = state.filters.priority === prio ? 'all' : prio;
      renderAll();
    });

    els.categoryBreakdown.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-cat-bar]');
      if (!btn) return;
      var cat = btn.dataset.catBar;
      state.filters.category = state.filters.category === cat ? 'all' : cat;
      renderAll();
    });

    els.openCategoriesBtn.addEventListener('click', function () {
      switchView('categories');
    });

    // Filter toolbar controls
    els.statusFilterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var nextStatus = btn.dataset.statusFilter;
        state.filters.status = nextStatus;
        if (state.view === 'all' || state.view === 'active' || state.view === 'completed') {
          state.view = nextStatus === 'active' || nextStatus === 'completed' ? nextStatus : 'all';
        }
        renderAll();
      });
    });

    els.categoryFilter.addEventListener('change', function () {
      state.filters.category = els.categoryFilter.value;
      renderAll();
    });

    els.priorityFilter.addEventListener('change', function () {
      state.filters.priority = els.priorityFilter.value;
      renderAll();
    });

    els.sortSelect.addEventListener('change', function () {
      state.filters.sort = els.sortSelect.value;
      renderAll();
    });

    els.switchManualSortBtn.addEventListener('click', function () {
      state.filters.sort = 'manual';
      renderAll();
      showToast('Switched to Manual Order. Drag handles to reorder.', { type: 'info', duration: 2400 });
    });

    els.resetFiltersBtn.addEventListener('click', resetFilters);
    els.clearCompletedBtn.addEventListener('click', requestClearCompleted);

    // Task list delegated interactions
    els.taskList.addEventListener('click', function (e) {
      var card = e.target.closest('.task-card');
      if (!card) return;
      var taskId = card.dataset.taskId;
      var actionEl = e.target.closest('[data-action]');
      if (!actionEl) return;

      var action = actionEl.dataset.action;
      if (action === 'toggle') {
        handleToggleTask(taskId, actionEl);
      } else if (action === 'view') {
        openDetailModal(taskId);
      } else if (action === 'edit') {
        openEditTaskModal(taskId);
      } else if (action === 'delete') {
        requestDeleteTask(taskId);
      } else if (action === 'move-up') {
        if (Store.moveByOffset(taskId, -1).ok) renderAll();
      } else if (action === 'move-down') {
        if (Store.moveByOffset(taskId, 1).ok) renderAll();
      } else if (action === 'drag-info' && state.filters.sort !== 'manual') {
        showToast('Switch sort to Manual Order to drag and reorder tasks.', { type: 'info' });
      }
    });

    // Keyboard reorder & quick open on focused task card
    els.taskList.addEventListener('keydown', function (e) {
      var card = e.target.closest('.task-card');
      if (!card || e.target !== card) return;
      var taskId = card.dataset.taskId;

      if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
        e.preventDefault();
        if (state.filters.sort !== 'manual') {
          showToast('Switch sort to Manual Order to reorder tasks.', { type: 'info' });
          return;
        }
        var delta = e.key === 'ArrowUp' ? -1 : 1;
        if (Store.moveByOffset(taskId, delta).ok) {
          renderAll();
          var movedCard = findCardElement(taskId);
          if (movedCard) movedCard.focus();
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        openDetailModal(taskId);
      }
    });

    // Empty state actions
    els.emptyState.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-empty-action]');
      if (!btn) return;
      var act = btn.dataset.emptyAction;
      if (act === 'create') openCreateTaskModal();
      else if (act === 'samples') handleLoadSampleTasks();
      else if (act === 'reset') resetFilters();
    });

    // Categories overview actions
    els.categoriesGrid.addEventListener('click', function (e) {
      var openBtn = e.target.closest('[data-category-open]');
      if (openBtn) {
        jumpToCategory(openBtn.dataset.categoryOpen);
        return;
      }
      var addBtn = e.target.closest('[data-category-add]');
      if (addBtn) {
        openCreateTaskModal(addBtn.dataset.categoryAdd);
      }
    });

    // Task form modal
    els.taskForm.addEventListener('submit', handleTaskFormSubmit);
    els.taskTitleInput.addEventListener('input', function () {
      updateCharCounters();
      if (els.titleError.textContent && els.taskTitleInput.value.trim()) {
        els.titleError.textContent = '';
        els.taskTitleInput.classList.remove('is-invalid');
      }
    });
    els.taskDescInput.addEventListener('input', updateCharCounters);
    els.taskDueDateInput.addEventListener('input', function () {
      if (els.dueDateError.textContent && els.taskDueDateInput.value) {
        els.dueDateError.textContent = '';
        els.taskDueDateInput.classList.remove('is-invalid');
      }
    });
    els.taskDueTimeInput.addEventListener('input', function () {
      els.clearTimeBtn.hidden = !els.taskDueTimeInput.value;
      if (els.dueTimeError.textContent) {
        els.dueTimeError.textContent = '';
        els.taskDueTimeInput.classList.remove('is-invalid');
      }
    });
    els.clearTimeBtn.addEventListener('click', function () {
      els.taskDueTimeInput.value = '';
      els.clearTimeBtn.hidden = true;
    });

    // Detail modal actions
    els.detailToggleBtn.addEventListener('click', function () {
      if (!state.activeDetailId) return;
      handleToggleTask(state.activeDetailId);
    });
    els.detailEditBtn.addEventListener('click', function () {
      if (!state.activeDetailId) return;
      var id = state.activeDetailId;
      closeModal('detailModal', true);
      openEditTaskModal(id);
    });
    els.detailDeleteBtn.addEventListener('click', function () {
      if (!state.activeDetailId) return;
      requestDeleteTask(state.activeDetailId);
    });

    // Confirm modal actions
    els.confirmCancelBtn.addEventListener('click', function () {
      closeModal('confirmModal');
    });
    els.confirmActionBtn.addEventListener('click', function () {
      var handler = confirmHandler;
      closeModal('confirmModal');
      if (handler) handler();
    });

    // Generic modal close triggers & click outside
    document.querySelectorAll('[data-close-modal]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        closeModal(btn.dataset.closeModal);
      });
    });

    [els.taskModal, els.detailModal, els.confirmModal].forEach(function (backdrop) {
      backdrop.addEventListener('click', function (e) {
        if (e.target === backdrop) {
          closeModal(backdrop.id);
        }
      });
    });

    // Settings form & data management
    els.displayNameInput.addEventListener('input', function () {
      var val = els.displayNameInput.value.trim() || Storage.DEFAULT_DISPLAY_NAME;
      els.greetingPreview.textContent = 'Preview: ' + getGreetingPrefix(new Date()) + ', ' + val;
      if (els.displayNameError.textContent) {
        els.displayNameError.textContent = '';
        els.displayNameInput.classList.remove('is-invalid');
      }
    });

    els.settingsForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = els.displayNameInput.value.trim();
      if (!name) {
        els.displayNameError.textContent = 'Please enter a display name.';
        els.displayNameInput.classList.add('is-invalid');
        els.displayNameInput.focus();
        return;
      }
      if (name.length > 48) {
        els.displayNameError.textContent = 'Display name must be 48 characters or fewer.';
        els.displayNameInput.classList.add('is-invalid');
        return;
      }
      state.settings.displayName = name;
      Storage.saveSettings(state.settings);
      renderAll();
      showToast('Display name saved.', { type: 'success' });
    });

    els.loadSampleBtn.addEventListener('click', handleLoadSampleTasks);
    els.exportJsonBtn.addEventListener('click', handleExportJson);
    els.settingsClearCompletedBtn.addEventListener('click', requestClearCompleted);
    els.resetAllBtn.addEventListener('click', requestResetAll);

    // Global keyboard shortcuts
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (openModalId) {
          e.preventDefault();
          closeModal(openModalId);
          return;
        }
        if (els.sidebar.classList.contains('is-open')) {
          closeMobileSidebar();
          return;
        }
        if (document.activeElement === els.searchInput) {
          if (els.searchInput.value) {
            els.searchInput.value = '';
            state.filters.search = '';
            renderAll();
          }
          els.searchInput.blur();
        }
        return;
      }

      if (openModalId || e.ctrlKey || e.metaKey || e.altKey) return;
      if (isEditableTarget(e.target)) return;

      if (e.key === '/') {
        e.preventDefault();
        els.searchInput.focus();
        els.searchInput.select();
      } else if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        openCreateTaskModal();
      }
    });

    bindDragAndDrop();
  }

  // ---------- Bootstrap ----------

  function init() {
    cacheDom();

    state.settings = Storage.loadSettings();
    state.theme = Storage.loadTheme();
    applyTheme(state.theme, false);

    var storeInit = Store.init();
    state.storageAvailable = storeInit.storageAvailable;

    // Respect initial hash if user deep-linked to a view
    var hash = (global.location.hash || '').replace(/^#/, '').toLowerCase();
    if (['dashboard', 'all', 'active', 'completed', 'categories', 'settings'].indexOf(hash) !== -1) {
      state.view = hash;
      if (hash === 'active') state.filters.status = 'active';
      else if (hash === 'completed') state.filters.status = 'completed';
    }

    bindEvents();
    renderAll();

    if (storeInit.recovered && storeInit.message) {
      showToast(storeInit.message, { type: 'warning', duration: 6000 });
    }

    // Refresh overdue indicators automatically every minute
    overdueTimerId = setInterval(function () {
      if (!document.hidden && !openModalId) {
        renderAll();
      }
    }, 60000);

    // Clean up if page unloads
    global.addEventListener('beforeunload', function () {
      if (overdueTimerId) clearInterval(overdueTimerId);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
