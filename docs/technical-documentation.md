# Technical Documentation — Assignment 3

## Overview

Single-page static portfolio (About, Projects, GitHub, Contact). No backend, no framework
and no build tooling: semantic HTML, one stylesheet and one deferred script. Runtime network
dependencies are two public APIs (GitHub REST, Open-Meteo) and Google Fonts.

## Architecture

```
index.html         page structure; all project cards are real HTML (readable without JS)
css/styles.css     A1 styles → "Assignment 2 additions" → "Assignment 3 additions"
js/script.js       shared helpers + nine init functions called on DOMContentLoaded
assets/images/     avatar + five 640×360 SVG placeholders
docs/              this file + the AI usage report
```

### `js/script.js` — module map

| Function | Responsibility | State / network |
|---|---|---|
| `storageGet/Set/Remove`, `readJSON/writeJSON` | Safe wrappers around `localStorage` / `sessionStorage` (`try/catch`, JSON parse fallback) | — |
| `debounce(fn, wait)` | Delays a call until input stops for `wait` ms | — |
| `fetchJSON(url, opts)` | Shared API helper: offline check, `AbortController` time-out, 403/429 rate-limit message, non-OK status message | network |
| `initThemeToggle()` | Dark/light theme on `<html data-theme>` | `localStorage.theme` |
| `initMobileNav()` | Hamburger menu | — |
| `initGreeting()` | Time-of-day greeting, save/forget visitor name | `localStorage.visitorName` |
| `initProjects()` | Level → type → search → sort pipeline, level message, results sentence, empty state, delegated expand/collapse | `localStorage.projectPrefs` |
| `initWeather()` | Current temperature + condition for Dhahran | Open-Meteo `GET /v1/forecast` |
| `initGitHubFeed()` | Lazy load, 10-minute cache, language filter, sort, loading/error/empty states | GitHub `GET /users/RayanAlba1/repos`, `sessionStorage.githubCache`, `localStorage.githubPrefs` |
| `initContactForm()` | Three-step form with per-step validation, topic rules, review, confirmation, draft | `sessionStorage.contactDraft` |
| `initVisitTimer()` | Seconds on page; stops on `visibilitychange` | — |
| `initScrollEffects()` | Reveal on scroll, active nav link, rAF-throttled back-to-top | — |

## Feature details

### Projects pipeline (complex logic)

Each card carries `data-category` (space separated), `data-level`
(`beginner | intermediate | advanced`), `data-status` (`active | progress | done`),
`data-date` (`YYYY-MM`) and `data-keywords`. A "level · started year" line is generated from
these attributes so the HTML has no duplicated text.

`render()` runs four steps in order:

1. **Level** — `prefs.level === 'all' || card.dataset.level === prefs.level`
2. **Type** — `prefs.filter === 'all' || categories.includes(prefs.filter)`
3. **Search** — case-insensitive match against keywords and card text (input is debounced 150 ms)
4. **Sort** — `newest` / `oldest` compare `data-date`; `az` compares titles; `status` uses
   `{ active: 0, progress: 1, done: 2 }` then newest first. Cards are re-appended through a
   `DocumentFragment` so the DOM is touched once.

The results sentence lists every active condition (e.g. *0 projects match level "advanced",
type "web" · name (a–z)*). The level picker also swaps an explanatory message. Choices are saved
as one JSON object and validated on load (unknown values fall back to defaults).

### APIs and error handling

`fetchJSON()` is shared by both integrations:

| Situation | Result |
|---|---|
| `navigator.onLine === false` | "You appear to be offline." |
| No response within the time-out | "The request took too long." |
| HTTP 403 / 429 | rate-limit message |
| Any other non-OK status | "The service responded with status N." |
| Unexpected JSON shape | rejected by the caller (`Array.isArray`, numeric temperature check) |

- **GitHub**: on failure the list is cleared and a red status line with **Try again** appears
  (retry forces a fresh request). The language dropdown is built from the returned repositories
  and disabled until data exists; an empty filter result shows its own message. API strings are
  escaped with `escapeHtml()` before insertion. Only six fields per repository are kept in the cache.
- **Open-Meteo**: on failure the pill switches to a neutral sentence ("live weather is unavailable
  right now") with an amber dot — the rest of the page is unaffected.

### Multi-step contact form

| Step | Fields | Rules |
|---|---|---|
| 1 — Your details | name, email | name ≥ 2 characters and no digits; email present and matches `^[^\s@]+@[^\s@]+\.[^\s@]{2,}$` |
| 2 — Your message | topic, message | topic required; minimum length depends on topic (job/project 30, question/other 10); hint text changes with the topic; live `n / 500` counter |
| 3 — Review & send | confirmation checkbox | read-only review list (values escaped); must tick the box |

*Next* validates only the current step and focuses the first invalid field. On submit every step
is re-validated (a guard against edited DOM). Fields are re-checked while typing once marked invalid.
The draft is written to `sessionStorage` on every input and cleared after a successful send.
There is still no backend: sending is simulated with a 700 ms "Sending…" state.

### State summary

| Key | Storage | Contents |
|---|---|---|
| `theme` | local | `dark` / `light` |
| `visitorName` | local | string ≤ 30 chars |
| `projectPrefs` | local | `{ filter, level, sort }` |
| `githubPrefs` | local | `{ language, sort }` |
| `githubCache` | session | `{ savedAt, repos[] }`, valid 10 minutes |
| `contactDraft` | session | `{ name, email, topic, message }` |

## Performance

- `<script defer>`; no libraries.
- GitHub request deferred until the section is within 300 px of the viewport; 10-minute cache.
- Debounced search; `requestAnimationFrame`-throttled scroll handler; event delegation for cards.
- SVG images with explicit `width`/`height` (no layout shift), `loading="lazy"`, `decoding="async"`;
  the avatar uses `fetchpriority="high"`.
- Lighthouse 12, desktop, local server: **Performance 98, Accessibility 100, Best Practices 96,
  SEO 100**; LCP 1.5–2.6 s, CLS 0. (Best Practices loses points only because the test sandbox
  blocked Google Fonts and the APIs, which logs console errors.)

## Accessibility

`aria-live` on every status area (greeting, results, level message, weather, GitHub status,
field errors, form status); radio-button level picker inside a `fieldset/legend`; visible focus
styles; darker teal for small accent text in light mode to meet WCAG AA contrast;
`prefers-reduced-motion` support from Assignment 2.

## Testing

Automated with Playwright (Chromium) against a local server:

- level/type/search/sort combinations, the empty state and Clear filters;
- preferences restored after reload;
- GitHub list, language options, name sort and the *cached* label after reload;
- API failure path (both APIs forced to HTTP 500) → error line with Try again, weather fallback text;
- contact form: step-1 errors, topic hint, topic-dependent length error, review content,
  missing confirmation, successful send and reset to step 1;
- 390 px dark-mode phone viewport: no horizontal overflow.

## Known limitations / next steps

- The contact form does not send anything yet (backend planned with Node/Express).
- Project dates are shown by year and the thumbnails are placeholders.
- The GitHub list is subject to the unauthenticated rate limit (60 requests/hour per IP);
  the cache and the error message soften this.
