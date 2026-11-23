# AI Usage Report — Assignment 3 (Advanced Functionality)

## Tools used and use cases

| Tool | Model | How I used it |
|---|---|---|
| Claude (Anthropic), in the Claude desktop app (Cowork) | `claude-opus-5-5` | Read the Assignment 3 guideline and my Assignment 2 code, proposed the feature set, wrote the HTML/CSS/JS changes, wrote the README and both docs, tested the site with Playwright (Chromium) and Lighthouse, and fixed the problems those tests found. |

No other AI tools (Copilot, ChatGPT, autocomplete) were used for this assignment.

## Usage Log

| ID | Tool (model) | Date | Purpose | Files affected | What you changed and how you verified it |
|---|---|---|---|---|---|
| C01 | Claude (`claude-opus-5-5`) | 2026-11-23 | Build Assignment 3 on top of Assignment 2: Open-Meteo weather + extended GitHub API (language filter, sort, cache, lazy load), projects level/type/search/sort pipeline, multi-step contact form, visit timer, saved preferences, performance work; README, technical documentation and this report; automated tests and Lighthouse | `index.html`, `css/styles.css`, `js/script.js`, `assets/images/project5.svg`, `README.md`, `docs/technical-documentation.md`, `docs/ai-usage-report.md` | I asked for the assignment to be completed and submitted, reviewed the result and pushed it from my own GitHub account. Verification was done in the same conversation: Playwright tests of every feature (including both APIs failing), a 390 px phone check, and Lighthouse (Performance 98, Accessibility 100, Best Practices 96, SEO 100). The code is Claude's version; I did not rewrite it by hand. |
| A01 | Claude (`claude-opus-5-5`) | 2026-11-23 | The generated site files (in the evidence ZIP under `artifacts/`) | same as C01 | The committed files are the generated version without manual edits. |

The complete conversation (C01) and the artifacts (A01) are in
`202168230-rayanalbakistani-assignment3-ai-evidence.zip`, submitted on Blackboard and not committed here.
Every commit in this repository that contains code is marked `Assisted-by: Claude (claude-opus-5-5)`.

## Benefits and challenges

**Benefits**
- Turning the guideline into a concrete plan quickly: one feature per requirement, built on the Assignment 2 code instead of starting over.
- Automated testing found real bugs before submission:
  - all three contact-form steps were visible at once, because the CSS `display: flex` overrode the `hidden` attribute (fixed with `.form-step[hidden] { display: none; }`);
  - project images were stretched on phones, because the new `height` attribute was not paired with `height: auto` in CSS;
  - Lighthouse flagged low colour contrast on the small teal text in light mode (fixed with a darker teal).

**Challenges / limitations**
- The test environment could not reach the Open-Meteo API, so the weather widget was only verified on its fallback path there; the live site has to be checked in a normal browser.
- AI output needs checking against reality: project start dates on the cards are shown by year only, and the thumbnails are still placeholders.
- The assignment was submitted after the deadline, which AI could not change.

## Learning outcomes

- **Combining conditions in one pipeline**: filtering by level, then type, then search, then sorting what is left — and saving all four choices as one JSON object that is validated when it is read back.
- **Shared API helper**: one `fetchJSON()` with `AbortController` time-out, offline detection and status-specific messages serves two different APIs.
- **Performance techniques**: lazy-loading an API call with `IntersectionObserver`, caching it in `sessionStorage`, debouncing input, throttling scroll with `requestAnimationFrame`, and `defer` on the script.
- **Multi-step forms**: validating only the current step, rules that depend on another field (message length depends on the topic), a review step, and a draft that survives a refresh.
- **Why `hidden` can fail**: any CSS `display` rule on the element wins over the `hidden` attribute.

## Responsible use and modifications

- The AI-generated code was tested automatically before it was committed (results above and in `docs/technical-documentation.md`), and the bugs the tests found were fixed before submission.
- All API text is escaped before it is inserted into the page, and no API keys or secrets are used.
- The report states plainly that the code is AI-generated and that I did not rewrite it; the full conversation is provided as evidence.

## Declaration

> I declare that this report and the attached evidence document all of my AI use in this assignment, with complete and unedited conversations, and that I understand and can explain all the code I submitted. I understand that undeclared AI use or a false declaration will be treated as plagiarism according to KFUPM regulations.

**Name:** Rayan Yasir Albakistani  
**ID:** 202168230  
**Date:** 23 November 2026
