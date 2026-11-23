# Rayan Albakistani — Personal Web Application (Assignment 4)

The final version of my personal portfolio, built for **SWE 363 – Web Engineering & Development**
(Assignment 4: *Personal Web Application*). It brings together everything from Assignments 1–3 and adds
one feature that is "uniquely me": the **Café Queue Lab**, a small Industrial Engineering tool that
simulates a café rush and tells you how many baristas you need.

Plain HTML, CSS and JavaScript — no frameworks, no build step, no API keys.

**Live site:** https://rayanalba1.github.io/202168230-rayanalbakistani-assignment4/

---

## Contents

- [Features](#features)
- [What's new in Assignment 4](#whats-new-in-assignment-4)
- [Run it locally](#run-it-locally)
- [Deploy your own copy](#deploy-your-own-copy)
- [Project structure](#project-structure)
- [Documentation](#documentation)
- [Presentation](#presentation)
- [AI usage (summary)](#ai-usage-summary)
- [Tech stack and browser support](#tech-stack-and-browser-support)

## Features

| Area | What it does |
|---|---|
| **About** | Time-of-day greeting that remembers your name, live weather in Dhahran (Open-Meteo API) |
| **Projects** | Five project cards with a level picker, type tabs, debounced search and sorting — all combined, all remembered after a reload |
| **Café Queue Lab** *(new)* | Move four sliders and a café rush is simulated instantly: results, a queue chart, and a staffing table from queueing theory |
| **Live from GitHub** | My public repositories from the GitHub API: language filter, sorting, 10-minute cache, loaded only when you scroll near it |
| **Contact** | Three-step form (details → message → review) with per-step validation and a draft that survives a refresh |
| **Everywhere** | Dark/light theme, responsive layout from 360 px up, keyboard focus styles, `prefers-reduced-motion`, friendly error messages when an API is down |

## What's new in Assignment 4

1. **Café Queue Lab** — the innovation feature (`js/queue-lab.js`).
   - A *discrete-event simulation*: customers arrive at random, each order takes a random time,
     and the next free barista serves the next person in line (first come, first served).
   - A *formula check*: the same scenario is solved with the M/M/c (Erlang C) queueing model, and
     the simulation's average wait is shown next to the formula's.
   - A *staffing table* for 1–5 baristas that highlights the smallest team serving at least 90%
     of customers within 5 minutes.
   - A queue-length chart drawn as plain SVG, and a "Simulate another day" button (seeded random
     numbers, so every day can be replayed exactly).
2. **Polish** — new section in the navigation, updated project card, Open Graph tags and a favicon,
   a `<noscript>` message, code comments on every module, and a final cross-device test pass.
3. **Documentation** — a user guide (`docs/user-guide.md`), updated technical documentation and the
   presentation (`presentation/`).

## Run it locally

No dependencies and no build step.

```bash
git clone https://github.com/RayanAlba1/202168230-rayanalbakistani-assignment4.git
cd 202168230-rayanalbakistani-assignment4
python3 -m http.server 8080      # or: npx serve .
```

Open **http://localhost:8080**.

- A local server is recommended so `fetch()` and browser storage behave exactly as on the live site.
  Opening `index.html` directly also works in current browsers.
- The weather pill and the GitHub list need an internet connection; without it they show a clear
  message and the rest of the page keeps working. The Queue Lab works fully offline.

## Deploy your own copy

1. Fork or push this repository to GitHub.
2. **Settings → Pages → Build and deployment → Source: Deploy from a branch**, branch `main`, folder `/ (root)`.
3. After about a minute the site is live at `https://<user>.github.io/<repository>/`.

Any static host works the same way (Netlify, Vercel): there is nothing to build.

## Project structure

```
202168230-rayanalbakistani-assignment4/
├── README.md
├── index.html                  # all page content (readable without JavaScript)
├── css/
│   └── styles.css              # A1 base → A2 → A3 → "Assignment 4 additions"
├── js/
│   ├── queue-lab.js            # Café Queue Lab: simulation, Erlang C, chart, UI
│   └── script.js               # everything else: theme, nav, projects, APIs, form, timer
├── assets/
│   └── images/                 # avatar + five project illustrations (SVG)
├── docs/
│   ├── user-guide.md           # how to use every part of the site
│   ├── technical-documentation.md
│   └── ai-usage-report.md
├── presentation/
│   ├── slides.pdf
│   └── demo-video.mp4
└── .gitignore
```

## Documentation

- **[User guide](docs/user-guide.md)** — what each section does and how to use it, step by step.
- **[Technical documentation](docs/technical-documentation.md)** — architecture, module map, the
  simulation and formula, state, error handling, performance, accessibility and testing.
- **[AI usage report](docs/ai-usage-report.md)** — tools, usage log and declaration.

## Presentation

`presentation/slides.pdf` and `presentation/demo-video.mp4` — a 5–7 minute walkthrough: introduction,
live demo, architecture, the hardest parts, and what comes next.

## AI usage (summary)

I used **Claude (Anthropic)** to build this assignment: planning, writing the code and documentation,
testing in a headless browser, and preparing the slides. My own changes, how I verified the work, and the
full declaration are in [`docs/ai-usage-report.md`](docs/ai-usage-report.md); the complete conversation is in
the AI Evidence ZIP on Blackboard.

## Tech stack and browser support

- HTML5, CSS3 (custom properties, Grid, Flexbox), vanilla JavaScript (ES2020+), inline SVG
- `fetch` + `AbortController`, `IntersectionObserver`, `localStorage` / `sessionStorage`, Page Visibility API
- GitHub REST API and Open-Meteo API (public, no keys) · Google Fonts (Sora, Inter)

Lighthouse 12 (local build): desktop 100 / 100 / 96 / 100 and mobile 97 / 100 / 96 / 100
(Performance / Accessibility / Best Practices / SEO). Tested in Chromium at 1366 px and 390 px, light and dark, with no horizontal scrolling. Only widely
supported APIs are used, so current Chrome, Edge, Firefox and Safari are supported. If storage is blocked
the site still works (it just doesn't remember choices); if `IntersectionObserver` is missing, content
loads immediately.
