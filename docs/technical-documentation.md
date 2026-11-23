# Technical Documentation — Assignment 4 (Personal Web Application)

## Overview

Single-page static portfolio (About, Projects, Café Queue Lab, GitHub, Contact). No backend, no
framework and no build tooling: semantic HTML, one stylesheet and two deferred scripts. Runtime network
dependencies are two public APIs (GitHub REST, Open-Meteo) and Google Fonts; the Queue Lab runs
entirely in the browser.

## Architecture

```
index.html         page structure; all project cards are real HTML (readable without JS)
css/styles.css     A1 styles → "Assignment 2 additions" → "Assignment 3 additions" → "Assignment 4 additions"
js/queue-lab.js    Café Queue Lab: pure simulation/formula functions + initQueueLab()
js/script.js       shared helpers + init functions called on DOMContentLoaded (incl. initQueueLab)
assets/images/     avatar + five 640×360 SVG placeholders
docs/              this file, the user guide and the AI usage report
presentation/      slides.pdf + demo-video.mp4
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
| `initQueueLab()` *(queue-lab.js)* | Sliders → simulation → result cards, SVG chart, verdict, Erlang C staffing table | `localStorage.labPrefs` |
| `initWeather()` | Current temperature + condition for Dhahran | Open-Meteo `GET /v1/forecast` |
| `initGitHubFeed()` | Lazy load, 10-minute cache, language filter, sort, loading/error/empty states | GitHub `GET /users/RayanAlba1/repos`, `sessionStorage.githubCache`, `localStorage.githubPrefs` |
| `initContactForm()` | Three-step form with per-step validation, topic rules, review, confirmation, draft | `sessionStorage.contactDraft` |
| `initVisitTimer()` | Seconds on page; stops on `visibilitychange` | — |
| `initScrollEffects()` | Reveal on scroll, active nav link, rAF-throttled back-to-top | — |

## Feature details

### Café Queue Lab (Assignment 4 innovation feature)

`js/queue-lab.js` is split into pure functions (no DOM, easy to test) and one UI function.

| Function | What it does |
|---|---|
| `createRandom(seed)` | Seeded random generator (mulberry32). The seed is derived from the "day" number, so a day can be replayed exactly |
| `sampleExponential(mean, random)` | Inverse-transform sample: `-mean · ln(1 − u)` |
| `simulateRush(scenario, seed)` | Discrete-event simulation of one rush (see below) |
| `summarise(result)` | Average wait, 90th-percentile wait, share waiting over 5 minutes |
| `erlangC(arrivalsPerHour, serviceMinutes, servers)` | M/M/c formula: utilisation, expected wait, P(wait ≤ 5 min) |
| `recommendStaff(...)` | Smallest team (1–5) with P(wait ≤ 5 min) ≥ 90%, or `null` |
| `initQueueLab()` | Reads/validates the sliders, saves them, renders cards, chart, verdict and table |

**Simulation model.** Inter-arrival times are exponential with mean `60 / arrivals` minutes and
prep times exponential with mean `service` minutes (Poisson arrivals, M/M/c). Customers are
generated until the rush ends. Each customer goes to the barista who becomes free first:
`start = max(arrival, freeAt[b])`, `end = start + prep`, `wait = start − arrival`. Customers who
arrive before the end are all served. Queue length is sampled at every whole minute
(arrived but not yet started), and utilisation is barista busy time inside the rush divided by
`servers × duration`.

**Formula.** With λ = arrivals/60, μ = 1/service, offered load a = λ/μ and ρ = a/c:
if ρ ≥ 1 the system is unstable (the line grows without limit — shown as "Overloaded");
otherwise the Erlang C probability of waiting is
`C = (aᶜ/c! · 1/(1−ρ)) / (Σₖ₌₀^{c−1} aᵏ/k! + aᶜ/c! · 1/(1−ρ))`,
the expected wait is `Wq = C / (cμ − λ)` and `P(wait > t) = C · e^{−(cμ−λ)t}`.
The sums are built term by term (`term *= a / k`) to avoid large factorials.

**Verification.** M/M/1 with λ = 0.5/min and μ = 1/min gives Wq = 1.0 min, matching the textbook
result ρ/(μ − λ). For 40 customers/hour, 2.5 min and 3 baristas, the average simulated wait over
200 four-hour days was 0.54 min against the formula's 0.56 min.

**Rendering.** The chart is an inline SVG built from a path string (line + filled area, three
gridlines, hour labels); `<title>`/`<desc>` are kept for screen readers and `<desc>` is updated
with the longest queue. Slider input is debounced (60 ms) so dragging stays smooth. Saved values
are clamped to each slider's range when read back.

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
| `labPrefs` | local | `{ arrivals, service, servers, hours }` |

## Performance

- `<script defer>` for both scripts; no libraries (the Queue Lab chart is hand-drawn SVG).
- GitHub request deferred until the section is within 300 px of the viewport; 10-minute cache.
- Debounced search; `requestAnimationFrame`-throttled scroll handler; event delegation for cards.
- SVG images with explicit `width`/`height` (no layout shift), `loading="lazy"`, `decoding="async"`;
  the avatar uses `fetchpriority="high"`.
- Lighthouse 12, local server (Assignment 4 build): **desktop — Performance 100, Accessibility 100,
  Best Practices 96, SEO 100** (LCP 0.7 s, CLS 0, TBT 0 ms); **mobile — Performance 97,
  Accessibility 100, Best Practices 96, SEO 100** (LCP 2.5 s). Best Practices loses points only because
  the test sandbox blocked Google Fonts and the APIs, which logs console errors.

## Accessibility

`aria-live` on every status area (greeting, results, level message, weather, Queue Lab results,
GitHub status, field errors, form status); labelled sliders with `<output>` values; the Queue Lab chart
has `<title>`/`<desc>` and a text verdict, and the staffing table uses proper `th scope` headers; radio-button level picker inside a `fieldset/legend`; visible focus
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
- Queue Lab: default scenario numbers, 1 barista → "Overloaded" verdict and red workload line,
  *Simulate another day* changes the day and customer count, scenario restored after reload,
  *Reset* restores the defaults; formula checked against known M/M/1 values and a 200-day
  simulation average (see above).

## Known limitations / next steps

- The contact form does not send anything yet (backend planned with Node/Express).
- Project dates are shown by year and the thumbnails are illustrations, not real screenshots.
- The Queue Lab assumes exponential arrival and prep times and a single shared line; real cafés
  have batching, mobile orders and different drink times (possible next step: drink mix and a
  second line for mobile orders).
- The GitHub list is subject to the unauthenticated rate limit (60 requests/hour per IP);
  the cache and the error message soften this.
