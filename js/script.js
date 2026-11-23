/* =========================================================
   Rayan Albakistani — Portfolio (Assignment 4: Personal Web Application)

   Main script. The Café Queue Lab (Assignment 4's new feature) lives in
   js/queue-lab.js and is started from here with initQueueLab().

   Carried over from Assignments 1–2:
     1) Dark / light theme (saved in localStorage)
     2) Mobile navigation
     3) Time-of-day greeting with a remembered visitor name
     9) Scroll reveal, active nav link, back-to-top button

   New / extended in Assignment 3:
     4) Projects — level picker + type tabs + debounced search + sort,
        all combined in one pipeline; every choice is remembered
     5) Live weather (Open-Meteo API) with a time-out and a fallback message
     6) GitHub repositories (GitHub API) — loaded only when the section is
        near the screen, cached for 10 minutes, filter by language + sort
     7) Multi-step contact form — each step validated before the next,
        topic-specific hints, draft kept in sessionStorage, review step
     8) Visit timer that pauses while the tab is hidden

   New in Assignment 4:
    10) Café Queue Lab — queue simulation + Erlang C staffing table
        (js/queue-lab.js), scenario saved in localStorage
   ========================================================= */

const STORAGE_KEYS = {
  theme: 'theme',
  visitorName: 'visitorName',
  projectPrefs: 'projectPrefs', // { filter, level, sort }
  githubPrefs: 'githubPrefs',   // { language, sort }
  githubCache: 'githubCache',   // sessionStorage: { savedAt, repos }
  contactDraft: 'contactDraft', // sessionStorage: { name, email, topic, message }
  labPrefs: 'labPrefs',         // { arrivals, service, servers, hours } — used in queue-lab.js
};

const GITHUB_USER = 'RayanAlba1';
const GITHUB_CACHE_MS = 10 * 60 * 1000; // 10 minutes
const DHAHRAN = { lat: 26.29, lon: 50.11 };

document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initMobileNav();
  initGreeting();
  initProjects();
  initQueueLab();
  initWeather();
  initGitHubFeed();
  initContactForm();
  initVisitTimer();
  initScrollEffects();
  document.getElementById('year').textContent = new Date().getFullYear();
});

/* ---------- helpers ---------- */

// Browser storage can throw (private mode, blocked storage) — never let that break the page.
function storageGet(key, store = localStorage) {
  try { return store.getItem(key); } catch { return null; }
}
function storageSet(key, value, store = localStorage) {
  try { store.setItem(key, value); } catch { /* ignore */ }
}
function storageRemove(key, store = localStorage) {
  try { store.removeItem(key); } catch { /* ignore */ }
}
function readJSON(key, fallback, store = localStorage) {
  try { return JSON.parse(storageGet(key, store)) ?? fallback; } catch { return fallback; }
}
function writeJSON(key, value, store = localStorage) {
  storageSet(key, JSON.stringify(value), store);
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Run `fn` only after the user stops typing for `wait` ms (fewer re-renders).
function debounce(fn, wait = 150) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}

// fetch() with a time-out and explicit HTTP error handling, shared by both APIs.
async function fetchJSON(url, { timeoutMs = 8000, headers = {} } = {}) {
  if (!navigator.onLine) throw new Error('You appear to be offline.');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { headers, signal: controller.signal });
    if (response.status === 403 || response.status === 429) {
      throw new Error('The service is rate-limiting requests right now. Try again in a few minutes.');
    }
    if (!response.ok) throw new Error(`The service responded with status ${response.status}.`);
    return await response.json();
  } catch (error) {
    if (error.name === 'AbortError') throw new Error('The request took too long.');
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

/* ---------- 1) Theme toggle ---------- */
function initThemeToggle() {
  const toggleBtn = document.getElementById('themeToggle');
  const icon = document.getElementById('themeIcon');
  const root = document.documentElement;

  const saved = storageGet(STORAGE_KEYS.theme);
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(saved || (prefersDark ? 'dark' : 'light'));

  toggleBtn.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    storageSet(STORAGE_KEYS.theme, next);
  });

  function applyTheme(theme) {
    if (theme === 'dark') {
      root.setAttribute('data-theme', 'dark');
      icon.textContent = '☀️';
    } else {
      root.removeAttribute('data-theme');
      icon.textContent = '🌙';
    }
  }
}

/* ---------- 2) Mobile nav ---------- */
function initMobileNav() {
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  navToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

/* ---------- 3) Dynamic greeting + remembered visitor name ---------- */
function initGreeting() {
  const greeting = document.getElementById('greeting');
  const form = document.getElementById('visitorForm');
  const input = document.getElementById('visitorName');
  const forgetBtn = document.getElementById('visitorForget');
  const status = document.getElementById('visitorStatus');

  function timeOfDay() {
    const hour = new Date().getHours();
    if (hour < 5) return 'Good night';
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }

  function render() {
    const name = storageGet(STORAGE_KEYS.visitorName);
    if (name) {
      greeting.textContent = `${timeOfDay()}, ${name} 👋 — welcome back. My name is`;
      input.value = name;
      forgetBtn.hidden = false;
    } else {
      greeting.textContent = `${timeOfDay()} 👋 — my name is`;
      forgetBtn.hidden = true;
    }
  }

  function setStatus(text, isError = false) {
    status.textContent = text;
    status.classList.toggle('is-error', isError);
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = input.value.trim().replace(/\s+/g, ' ');

    if (!name) {
      setStatus('Type a name first so I know what to call you.', true);
      input.focus();
      return;
    }
    if (name.length > 30) {
      setStatus('That name is a bit long — 30 characters max.', true);
      return;
    }

    storageSet(STORAGE_KEYS.visitorName, name);
    setStatus(`Saved. I'll greet you as ${name} next time you visit.`);
    render();
  });

  forgetBtn.addEventListener('click', () => {
    storageRemove(STORAGE_KEYS.visitorName);
    input.value = '';
    setStatus('Done — I forgot your name.');
    render();
  });

  render();
}

/* ---------- 4) Projects: level + type + search + sort (one pipeline) ---------- */
function initProjects() {
  const grid = document.getElementById('projectsGrid');
  const tabs = Array.from(document.querySelectorAll('.filter-tab'));
  const levelInputs = Array.from(document.querySelectorAll('input[name="level"]'));
  const sortSelect = document.getElementById('projectSort');
  const search = document.getElementById('projectSearch');
  const cards = Array.from(grid.querySelectorAll('.project-card'));
  const count = document.getElementById('resultsCount');
  const levelMessage = document.getElementById('levelMessage');
  const empty = document.getElementById('projectsEmpty');
  const clearBtn = document.getElementById('clearFilters');

  const LEVEL_MESSAGES = {
    all: 'Showing projects of every level.',
    beginner: 'Beginner: projects that are easy to follow — a good place to start if you are new to my work.',
    intermediate: 'Intermediate: real-world projects with data, users and a team behind them.',
    advanced: 'Advanced: the deepest work — modelling, optimisation and running a product end to end.',
  };
  const STATUS_ORDER = { active: 0, progress: 1, done: 2 };
  const DEFAULT_PREFS = { filter: 'all', level: 'all', sort: 'newest' };

  // Restore saved choices, but ignore values that no longer exist on the page
  const saved = readJSON(STORAGE_KEYS.projectPrefs, {});
  const prefs = { ...DEFAULT_PREFS, ...saved };
  if (!tabs.some((t) => t.dataset.filter === prefs.filter)) prefs.filter = 'all';
  if (!levelInputs.some((i) => i.value === prefs.level)) prefs.level = 'all';
  if (![...sortSelect.options].some((o) => o.value === prefs.sort)) prefs.sort = 'newest';

  // Add a small "level · year" line to each card from its data attributes
  cards.forEach((card) => {
    const meta = document.createElement('p');
    meta.className = 'project-meta';
    const level = card.dataset.level;
    meta.textContent = `${level.charAt(0).toUpperCase()}${level.slice(1)} · started ${card.dataset.date.slice(0, 4)}`;
    card.querySelector('.project-head').after(meta);
  });

  function savePrefs() {
    writeJSON(STORAGE_KEYS.projectPrefs, prefs);
  }

  function syncControls() {
    tabs.forEach((tab) => {
      const on = tab.dataset.filter === prefs.filter;
      tab.classList.toggle('is-active', on);
      tab.setAttribute('aria-selected', String(on));
    });
    levelInputs.forEach((input) => { input.checked = input.value === prefs.level; });
    sortSelect.value = prefs.sort;
    levelMessage.textContent = LEVEL_MESSAGES[prefs.level];
  }

  function compare(a, b) {
    switch (prefs.sort) {
      case 'oldest': return a.dataset.date.localeCompare(b.dataset.date);
      case 'az': return a.querySelector('h3').textContent.localeCompare(b.querySelector('h3').textContent);
      case 'status': return (STATUS_ORDER[a.dataset.status] - STATUS_ORDER[b.dataset.status])
        || b.dataset.date.localeCompare(a.dataset.date);
      case 'newest':
      default: return b.dataset.date.localeCompare(a.dataset.date);
    }
  }

  // Step 1: filter by level, Step 2: by type, Step 3: by search text, Step 4: sort what is left.
  function render() {
    const query = search.value.trim().toLowerCase();

    const visible = cards.filter((card) => {
      const matchesLevel = prefs.level === 'all' || card.dataset.level === prefs.level;
      const matchesType = prefs.filter === 'all' || card.dataset.category.split(' ').includes(prefs.filter);
      const haystack = `${card.dataset.keywords} ${card.textContent}`.toLowerCase();
      const matchesQuery = query === '' || haystack.includes(query);
      return matchesLevel && matchesType && matchesQuery;
    });

    // Re-order the DOM so the visual order matches the sort (one append per card)
    const fragment = document.createDocumentFragment();
    [...cards].sort(compare).forEach((card) => fragment.appendChild(card));
    grid.appendChild(fragment);

    cards.forEach((card) => card.classList.toggle('is-hidden', !visible.includes(card)));
    empty.hidden = visible.length !== 0;

    const label = visible.length === 1 ? 'project' : 'projects';
    const parts = [];
    if (prefs.level !== 'all') parts.push(`level “${prefs.level}”`);
    if (prefs.filter !== 'all') parts.push(`type “${prefs.filter}”`);
    if (query) parts.push(`search “${query}”`);
    count.textContent = parts.length
      ? `${visible.length} ${label} match ${parts.join(', ')} · ${sortSelect.selectedOptions[0].text.toLowerCase()}`
      : `Showing all ${cards.length} projects · ${sortSelect.selectedOptions[0].text.toLowerCase()}`;
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      prefs.filter = tab.dataset.filter;
      savePrefs(); syncControls(); render();
    });
  });

  levelInputs.forEach((input) => {
    input.addEventListener('change', () => {
      prefs.level = input.value;
      savePrefs(); syncControls(); render();
    });
  });

  sortSelect.addEventListener('change', () => {
    prefs.sort = sortSelect.value;
    savePrefs(); render();
  });

  // Debounced live search: waits 150 ms after the last key press
  search.addEventListener('input', debounce(render, 150));

  clearBtn.addEventListener('click', () => {
    Object.assign(prefs, DEFAULT_PREFS);
    search.value = '';
    savePrefs(); syncControls(); render();
    search.focus();
  });

  // Expand / collapse details (event delegation: one listener for all cards)
  grid.addEventListener('click', (event) => {
    const btn = event.target.closest('.toggle-details');
    if (!btn) return;
    const details = btn.closest('.project-body').querySelector('.project-details');
    const isOpen = !details.hidden;
    details.hidden = isOpen;
    btn.setAttribute('aria-expanded', String(!isOpen));
    btn.textContent = isOpen ? 'Read more ↓' : 'Show less ↑';
  });

  syncControls();
  render();
}

/* ---------- 5) Live weather in Dhahran (Open-Meteo API, no key) ---------- */
function initWeather() {
  const box = document.getElementById('weather');
  const text = document.getElementById('weatherText');

  // WMO weather codes → short words (only the groups we need)
  function describe(code) {
    if (code === 0) return 'clear sky';
    if (code <= 3) return 'partly cloudy';
    if (code <= 48) return 'foggy';
    if (code <= 67) return 'rainy';
    if (code <= 77) return 'snowy';
    if (code <= 82) return 'showers';
    return 'stormy';
  }

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${DHAHRAN.lat}&longitude=${DHAHRAN.lon}`
    + '&current=temperature_2m,weather_code&timezone=Asia%2FRiyadh';

  fetchJSON(url, { timeoutMs: 6000 })
    .then((data) => {
      const current = data && data.current;
      if (!current || typeof current.temperature_2m !== 'number') throw new Error('Unexpected response.');
      text.textContent = `Right now in Dhahran: ${Math.round(current.temperature_2m)}°C, ${describe(current.weather_code)}.`;
      box.classList.add('is-ready');
    })
    .catch(() => {
      // Friendly fallback: the page keeps working without the widget
      text.textContent = 'Based in Dhahran, Saudi Arabia (live weather is unavailable right now).';
      box.classList.add('is-error');
    });
}

/* ---------- 6) GitHub repositories (GitHub API) ---------- */
function initGitHubFeed() {
  const section = document.getElementById('github');
  const list = document.getElementById('ghList');
  const status = document.getElementById('ghStatus');
  const meta = document.getElementById('ghMeta');
  const refreshBtn = document.getElementById('ghRefresh');
  const languageSelect = document.getElementById('ghLanguage');
  const sortSelect = document.getElementById('ghSort');

  const endpoint = `https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=30`;
  const prefs = { language: 'all', sort: 'updated', ...readJSON(STORAGE_KEYS.githubPrefs, {}) };
  let repos = [];
  let fetchedAt = null;
  let fromCache = false;

  sortSelect.value = [...sortSelect.options].some((o) => o.value === prefs.sort) ? prefs.sort : 'updated';

  function showSkeletons() {
    list.innerHTML = Array.from({ length: 3 }, () => `
      <li class="gh-item skeleton" aria-hidden="true">
        <div class="skeleton-line w60"></div>
        <div class="skeleton-line w90"></div>
        <div class="skeleton-line w40"></div>
      </li>`).join('');
  }

  function formatDate(iso) {
    return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  // Build the language dropdown from the data that actually came back
  function fillLanguages() {
    const languages = [...new Set(repos.map((r) => r.language).filter(Boolean))].sort();
    languageSelect.innerHTML = '<option value="all">All languages</option>'
      + languages.map((lang) => `<option value="${escapeHtml(lang)}">${escapeHtml(lang)}</option>`).join('');
    if (!languages.includes(prefs.language)) prefs.language = 'all';
    languageSelect.value = prefs.language;
    languageSelect.disabled = languages.length === 0;
  }

  function render() {
    let shown = repos.filter((r) => prefs.language === 'all' || r.language === prefs.language);
    shown = [...shown].sort((a, b) => {
      if (prefs.sort === 'stars') return b.stargazers_count - a.stargazers_count || a.name.localeCompare(b.name);
      if (prefs.sort === 'name') return a.name.localeCompare(b.name);
      return new Date(b.updated_at) - new Date(a.updated_at);
    });

    status.className = 'gh-status';
    if (!repos.length) {
      list.innerHTML = '';
      status.textContent = 'No public repositories yet — check back soon.';
    } else if (!shown.length) {
      list.innerHTML = '';
      status.textContent = `No repositories use ${prefs.language} yet.`;
    } else {
      status.textContent = '';
      list.innerHTML = shown.map((repo, i) => `
        <li class="gh-item" style="animation-delay:${Math.min(i, 8) * 50}ms">
          <h3><a href="${escapeHtml(repo.html_url)}" target="_blank" rel="noopener">${escapeHtml(repo.name)}</a></h3>
          <p>${escapeHtml(repo.description || 'No description yet.')}</p>
          <div class="gh-foot">
            ${repo.language ? `<span class="gh-lang">${escapeHtml(repo.language)}</span>` : ''}
            <span>★ ${repo.stargazers_count}</span>
            <span>Updated ${formatDate(repo.updated_at)}</span>
          </div>
        </li>`).join('');
    }

    const time = fetchedAt ? new Date(fetchedAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : '';
    meta.textContent = repos.length
      ? `${shown.length} of ${repos.length} repositories · ${fromCache ? 'cached' : 'fetched'} ${time}`
      : '';
  }

  async function load({ force = false } = {}) {
    // Use the cached copy if it is younger than 10 minutes (no network request)
    const cache = readJSON(STORAGE_KEYS.githubCache, null, sessionStorage);
    if (!force && cache && Date.now() - cache.savedAt < GITHUB_CACHE_MS && Array.isArray(cache.repos)) {
      repos = cache.repos; fetchedAt = cache.savedAt; fromCache = true;
      fillLanguages(); render();
      return;
    }

    refreshBtn.disabled = true;
    status.className = 'gh-status is-loading';
    status.innerHTML = '<span class="spinner" aria-hidden="true"></span> Loading repositories…';
    meta.textContent = '';
    showSkeletons();

    try {
      const data = await fetchJSON(endpoint, { headers: { Accept: 'application/vnd.github+json' } });
      if (!Array.isArray(data)) throw new Error('Unexpected response from GitHub.');
      // Keep only the fields we display — smaller cache, less memory
      repos = data.map(({ name, html_url, description, language, stargazers_count, updated_at }) =>
        ({ name, html_url, description, language, stargazers_count, updated_at }));
      fetchedAt = Date.now(); fromCache = false;
      writeJSON(STORAGE_KEYS.githubCache, { savedAt: fetchedAt, repos }, sessionStorage);
      fillLanguages(); render();
    } catch (error) {
      list.innerHTML = '';
      status.className = 'gh-status is-error';
      status.innerHTML = `Couldn't load repositories. ${escapeHtml(error.message || 'Something went wrong.')} `
        + '<button class="btn btn-outline btn-small" id="ghRetry">Try again</button>';
      document.getElementById('ghRetry').addEventListener('click', () => load({ force: true }));
    } finally {
      refreshBtn.disabled = false;
    }
  }

  languageSelect.addEventListener('change', () => {
    prefs.language = languageSelect.value;
    writeJSON(STORAGE_KEYS.githubPrefs, prefs);
    render();
  });
  sortSelect.addEventListener('change', () => {
    prefs.sort = sortSelect.value;
    writeJSON(STORAGE_KEYS.githubPrefs, prefs);
    render();
  });
  refreshBtn.addEventListener('click', () => load({ force: true }));

  // Performance: only call the API when the section gets close to the screen
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        observer.disconnect();
        load();
      }
    }, { rootMargin: '300px 0px' });
    observer.observe(section);
  } else {
    load();
  }
}

/* ---------- 7) Multi-step contact form ---------- */
function initContactForm() {
  const form = document.getElementById('contactForm');
  const steps = Array.from(form.querySelectorAll('.form-step'));
  const dots = Array.from(form.querySelectorAll('[data-step-dot]'));
  const status = document.getElementById('formStatus');
  const sendBtn = document.getElementById('sendBtn');
  const message = document.getElementById('message');
  const charCount = document.getElementById('charCount');
  const topicHint = document.getElementById('topicHint');
  const reviewList = document.getElementById('reviewList');
  const confirmCheck = document.getElementById('confirmCheck');
  const confirmError = document.getElementById('confirmError');

  const TOPIC_HINTS = {
    job: 'Tip: mention the role, the company and the start date.',
    project: 'Tip: describe the idea in two sentences and what you need from me.',
    question: 'Tip: tell me which project your question is about.',
    other: 'Anything goes — just keep it short and clear.',
  };
  const MIN_MESSAGE = { job: 30, project: 30, question: 10, other: 10 };

  const fields = {
    name: { input: form.name, error: document.getElementById('nameError'), step: 1 },
    email: { input: form.email, error: document.getElementById('emailError'), step: 1 },
    topic: { input: form.topic, error: document.getElementById('topicError'), step: 2 },
    message: { input: form.message, error: document.getElementById('messageError'), step: 2 },
  };

  let current = 1;

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
  }

  // Each rule returns an error message, or '' when the value is fine
  function validateField(key) {
    const { input, error } = fields[key];
    const value = input.value.trim();
    let msg = '';

    if (key === 'name') {
      if (value.length < 2) msg = 'Please enter your name (at least 2 characters).';
      else if (/\d/.test(value)) msg = 'Names usually do not contain numbers — please check.';
    }
    if (key === 'email') {
      if (!value) msg = 'Please enter your email address.';
      else if (!isValidEmail(value)) msg = 'That email address doesn’t look right — check for a typo.';
    }
    if (key === 'topic' && !value) msg = 'Please choose what your message is about.';
    if (key === 'message') {
      const min = MIN_MESSAGE[form.topic.value] || 10;
      if (value.length < min) msg = `Tell me a little more — at least ${min} characters for this topic (${value.length} so far).`;
    }

    error.textContent = msg;
    input.classList.toggle('is-invalid', Boolean(msg));
    return !msg;
  }

  function validateStep(step) {
    const keys = Object.keys(fields).filter((k) => fields[k].step === step);
    const ok = keys.map(validateField).every(Boolean);
    if (!ok) {
      const firstInvalid = steps[step - 1].querySelector('.is-invalid');
      if (firstInvalid) firstInvalid.focus();
    }
    return ok;
  }

  function showStep(step, { focus = true } = {}) {
    current = step;
    steps.forEach((el) => { el.hidden = Number(el.dataset.step) !== step; });
    dots.forEach((dot) => {
      const n = Number(dot.dataset.stepDot);
      dot.classList.toggle('is-current', n === step);
      dot.classList.toggle('is-done', n < step);
    });
    if (step === 3) buildReview();
    const firstInput = steps[step - 1].querySelector('input, select, textarea');
    if (focus && firstInput) firstInput.focus({ preventScroll: true });
  }

  function buildReview() {
    const topicText = form.topic.selectedOptions[0] ? form.topic.selectedOptions[0].text : '';
    const rows = [
      ['Name', form.name.value.trim()],
      ['Email', form.email.value.trim()],
      ['Topic', topicText],
      ['Message', form.message.value.trim()],
    ];
    reviewList.innerHTML = rows.map(([k, v]) => `<dt>${k}</dt><dd>${escapeHtml(v)}</dd>`).join('');
    confirmCheck.checked = false;
    confirmError.textContent = '';
  }

  // Draft is kept for this browser tab only (sessionStorage), so a refresh does not lose it
  function saveDraft() {
    writeJSON(STORAGE_KEYS.contactDraft, {
      name: form.name.value, email: form.email.value, topic: form.topic.value, message: form.message.value,
    }, sessionStorage);
  }
  function restoreDraft() {
    const draft = readJSON(STORAGE_KEYS.contactDraft, null, sessionStorage);
    if (!draft) return;
    Object.keys(fields).forEach((k) => { if (typeof draft[k] === 'string') fields[k].input.value = draft[k]; });
  }

  function updateTopicHint() {
    topicHint.textContent = TOPIC_HINTS[form.topic.value] || '';
  }
  function updateCount() {
    charCount.textContent = `${message.value.length} / 500`;
  }

  form.addEventListener('click', (event) => {
    if (event.target.closest('[data-next]')) {
      if (validateStep(current)) showStep(current + 1);
    }
    if (event.target.closest('[data-back]')) showStep(current - 1);
  });

  // Validate when leaving a field; re-check while typing once a field is marked invalid
  Object.keys(fields).forEach((key) => {
    const { input } = fields[key];
    input.addEventListener('blur', () => validateField(key));
    input.addEventListener('input', () => {
      if (input.classList.contains('is-invalid')) validateField(key);
      saveDraft();
    });
  });

  form.topic.addEventListener('change', () => {
    updateTopicHint();
    if (message.classList.contains('is-invalid')) validateField('message');
    saveDraft();
  });
  message.addEventListener('input', updateCount);
  confirmCheck.addEventListener('change', () => { if (confirmCheck.checked) confirmError.textContent = ''; });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    // Final guard: every step must still be valid, and the visitor must confirm
    if (!validateStep(1)) { showStep(1); return; }
    if (!validateStep(2)) { showStep(2); return; }
    if (!confirmCheck.checked) {
      confirmError.textContent = 'Please tick the box to confirm your details.';
      confirmCheck.focus();
      return;
    }

    // No backend yet — simulate sending, then confirm client-side
    const firstName = form.name.value.trim().split(' ')[0];
    sendBtn.disabled = true;
    sendBtn.textContent = 'Sending…';
    status.className = 'form-status';
    status.textContent = '';

    setTimeout(() => {
      sendBtn.disabled = false;
      sendBtn.textContent = 'Send message';
      status.className = 'form-status is-success';
      status.textContent = `Thanks, ${firstName}! Your message has been noted — I'll get back to you soon.`;
      form.reset();
      storageRemove(STORAGE_KEYS.contactDraft, sessionStorage);
      updateCount(); updateTopicHint();
      showStep(1, { focus: false });
    }, 700);
  });

  restoreDraft();
  updateCount();
  updateTopicHint();
  showStep(1, { focus: false });
}

/* ---------- 8) Visit timer (pauses while the tab is hidden) ---------- */
function initVisitTimer() {
  const label = document.getElementById('visitTimer');
  let seconds = 0;
  let intervalId = null;

  function format(total) {
    const m = Math.floor(total / 60);
    const s = total % 60;
    return m ? `${m}m ${String(s).padStart(2, '0')}s` : `${s}s`;
  }
  function tick() {
    seconds += 1;
    label.textContent = `You've been here ${format(seconds)}`;
  }
  function start() { if (!intervalId) intervalId = setInterval(tick, 1000); }
  function stop() { clearInterval(intervalId); intervalId = null; }

  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  if (!document.hidden) start();
}

/* ---------- 9) Scroll effects: reveal, active nav link, back-to-top ---------- */
function initScrollEffects() {
  const revealEls = document.querySelectorAll('.reveal');
  const navLinks = document.querySelectorAll('[data-nav]');
  const sections = Array.from(navLinks).map((a) => document.querySelector(a.getAttribute('href')));
  const toTop = document.getElementById('toTop');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach((el) => revealObserver.observe(el));

    // Safety net: nothing stays invisible for long (print preview, unusual browsers)
    setTimeout(() => revealEls.forEach((el) => el.classList.add('is-visible')), 3000);

    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === `#${entry.target.id}`));
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach((s) => s && navObserver.observe(s));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // Throttle the scroll handler to one update per animation frame
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      toTop.hidden = window.scrollY < 500;
      ticking = false;
    });
  }, { passive: true });

  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}
