# Rayan Albakistani — Personal Portfolio (Assignment 3: Advanced Functionality)

The third iteration of my portfolio website for **SWE 363 – Web Engineering & Development**,
Assignment 3: *Advanced Functionality*.

It builds on Assignment 2
([`202168230-rayanalbakistani-assignment2`](https://github.com/RayanAlba1/202168230-rayanalbakistani-assignment2))
and adds two live APIs, combined filter-and-sort logic, a multi-step contact form,
remembered preferences and a set of performance optimisations — still with plain
HTML, CSS and JavaScript, no frameworks and no build step.

## Live demo

**https://rayanalba1.github.io/202168230-rayanalbakistani-assignment3/** — deployed with GitHub Pages from the `main` branch.

## What's new in Assignment 3

| Requirement | What I built | Where |
|---|---|---|
| **API integration** | (1) **GitHub API** — my public repositories, with a **language filter** built from the returned data and **sorting** (recently updated / most stars / A–Z). (2) **Open-Meteo API** — the current temperature and conditions in Dhahran in the hero. Both use one shared `fetchJSON()` helper with an 8-second time-out, offline detection, rate-limit and HTTP-error messages, and a friendly fallback (the GitHub list shows a **Try again** button). | `js/script.js` → `fetchJSON()`, `initGitHubFeed()`, `initWeather()` |
| **Complex logic** | **Projects pipeline**: level picker (Everyone / Beginner / Intermediate / Advanced) → type tabs → debounced search → sort (newest, oldest, A–Z, status). All four work together; the level choice also changes the explanatory message. **Multi-step contact form**: details → message → review; each step is validated before the next opens, the minimum message length depends on the chosen topic, topic-specific hints, and a confirmation tick-box before sending. **Visit timer** that pauses while the tab is hidden. | `initProjects()`, `initContactForm()`, `initVisitTimer()` |
| **State management** | Remembered in `localStorage`: theme, visitor name, project level/type/sort, GitHub language/sort. Kept in `sessionStorage`: the contact-form draft (survives a refresh) and the GitHub API cache. All storage access is wrapped in `try/catch`. | `storageGet()`, `readJSON()`, `writeJSON()` |
| **Performance** | GitHub API is only called when its section approaches the screen (`IntersectionObserver`) and is cached for 10 minutes; search is debounced (150 ms); the scroll handler is throttled with `requestAnimationFrame`; the script uses `defer`; images are SVG with `width`/`height`, `loading="lazy"` and `decoding="async"`; one delegated click listener for all project cards. Lighthouse (desktop, local): **Performance 98 · Accessibility 100 · Best Practices 96 · SEO 100**. | `index.html`, `js/script.js` |
| **AI integration** | Claude used to build, test and document the assignment — fully declared in `docs/ai-usage-report.md`. | `docs/` |

Everything from Assignments 1–2 still works: responsive layout, dark/light theme,
mobile menu, time-of-day greeting, scroll reveal, back-to-top and the navy/teal identity.

## Project structure

```
202168230-rayanalbakistani-assignment3/
├── README.md
├── index.html
├── css/
│   └── styles.css              # A1 styles + "Assignment 2 additions" + "Assignment 3 additions"
├── js/
│   └── script.js               # one init function per feature + shared helpers
├── assets/
│   └── images/                 # avatar + five project placeholder SVGs
├── docs/
│   ├── ai-usage-report.md
│   └── technical-documentation.md
└── .gitignore
```

## Running it locally

No build step and no dependencies.

1. Clone the repository:
   ```bash
   git clone https://github.com/RayanAlba1/202168230-rayanalbakistani-assignment3.git
   cd 202168230-rayanalbakistani-assignment3
   ```
2. Serve the folder (recommended, so `fetch()` and storage behave as on the live site):
   ```bash
   python3 -m http.server 8080
   # or
   npx serve .
   ```
3. Open `http://localhost:8080`.

Opening `index.html` directly also works in current browsers. The weather pill and the
GitHub section need an internet connection; without it they show a clear message.

## Trying the features

- **Projects**: choose *Advanced*, then the *Data* tab, then sort *Name (A–Z)*. Type `react`
  to search. Pick a combination with no results to see the empty state, then **Clear filters**.
  Reload the page — your level, type and sort are still selected.
- **GitHub**: scroll to *Live from GitHub*; change *Language* and *Sort by*. Reload within
  10 minutes and the header says *cached*. Press **Refresh** to force a new request.
- **Weather**: the pill under my tagline shows the current conditions in Dhahran.
- **Contact form**: press *Next* with empty fields (step 1 errors), continue to step 2, choose
  *Job or internship opportunity* and type a short message (it asks for at least 30 characters
  for that topic), go to the review step, press *Send* without ticking the box, then tick it and send.
  Refresh half-way through — your draft is still there.
- **Theme / name / timer**: switch theme, save your name in the hero, and watch the visit timer in the footer
  (it pauses when you switch tabs).

## AI usage

I used **Claude** (Anthropic) to plan the features against the assignment guideline, write the
code changes, test them in a headless browser and Lighthouse, and draft the documentation.
The Usage Log, the declaration and what I checked are in
[`docs/ai-usage-report.md`](docs/ai-usage-report.md); the full conversation is in the AI Evidence ZIP on Blackboard.

## Tech stack

- HTML5, CSS3 (custom properties, Grid, Flexbox, media queries, keyframes)
- Vanilla JavaScript (ES2020+): `fetch` + `AbortController`, `IntersectionObserver`,
  `localStorage` / `sessionStorage`, `requestAnimationFrame`, Page Visibility API
- GitHub REST API and Open-Meteo API (both public, no keys)
- Google Fonts: Sora (headings) + Inter (body)

## Browser support

Tested in Chromium (desktop 1366 px and a 390 px phone viewport, light and dark) with no
horizontal overflow and no console errors. Uses only widely supported APIs, so current Chrome,
Edge, Firefox and Safari are supported; if `IntersectionObserver` is missing the content and the
GitHub list load immediately, and if storage is blocked the site works without remembering choices.
