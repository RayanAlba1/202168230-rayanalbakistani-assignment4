# AI Usage Report — Assignment 4 (Personal Web Application)

## Tools used and use cases

| Tool | Model | How I used it |
|---|---|---|
| Claude (Anthropic), Claude desktop app (Cowork) | `claude-opus-5-5` | Read the Assignment 4 guideline and planned the work with me; I chose the innovation feature (a café queue simulator, from my ISE background) out of four options it proposed. It wrote the Queue Lab code, the page changes, the README, the user guide and the technical documentation, tested everything in a headless browser and Lighthouse, and prepared the slides and a script outline for the video. |

No other AI tools were used.

## Usage Log

| ID | Tool (model) | Date | Purpose | Files affected | What you changed and how you verified it |
|---|---|---|---|---|---|
| C01 | Claude (`claude-opus-5-5`) | 2026-11-23 | Plan and build Assignment 4 on top of Assignment 3: Café Queue Lab (simulation + Erlang C), polish, documentation, tests | `index.html`, `css/styles.css`, `js/queue-lab.js`, `js/script.js`, `README.md`, `docs/*` | I picked the feature and the café scenario. Verified by: checking the formula against the textbook M/M/1 result (average wait 1.0 min), comparing the simulation with the formula over 200 simulated days (0.54 vs 0.56 min), Playwright tests of every control and of the Assignment 3 features, a 390 px dark-mode check, and Lighthouse (desktop 100/100/96/100). |
| A01 | Claude (`claude-opus-5-5`) | 2026-11-23 | Generated site files before my edits (evidence ZIP, `artifacts/`) | same as C01 | Kept as generated, for comparison with the final repository. |

The complete conversation (C01) and the artifacts are in `202168230-rayanalbakistani-assignment4-ai-evidence.zip`,
submitted on Blackboard and not committed here. Commits with AI-assisted code end with `Assisted-by: Claude (claude-opus-5-5)`.

## Benefits and challenges

**Benefits**
- I could turn an idea from my own field (queueing theory from ISE) into a working, tested web feature quickly.
- Automated checks caught real problems: the active menu link failed the colour-contrast check in light mode,
  and the last hour label on the chart was cut off on phones. Both were fixed.

**Challenges**
- The simulation is random, so one simulated day never matches the formula exactly; it had to be checked
  over many days instead.
- The model is simplified (one line, exponential times); the documentation says so.

## Learning outcomes

- **Simulation in the browser**: generating random arrivals and prep times, a first-come-first-served
  multi-server queue, and seeded random numbers so a run can be replayed.
- **Checking code against theory**: using the Erlang C formula as a test oracle for the simulation.
- **Drawing charts without a library**: building an SVG path from data, with accessible `<title>`/`<desc>`.
- **Organising code**: keeping pure functions (no DOM) separate from the UI code in their own file.

## Responsible use and modifications

- Every AI change was tested before it was committed (results above and in `docs/technical-documentation.md`).
- No keys, passwords or personal data were shared with the AI; the site uses only public, key-less APIs.
- The project card for this site states that the code was written with AI assistance.

## Declaration

> I declare that this report and the attached evidence document all of my AI use in this assignment, with complete and unedited conversations, and that I understand and can explain all the code I submitted. I understand that undeclared AI use or a false declaration will be treated as plagiarism according to KFUPM regulations.

**Name:** Rayan Yasir Albakistani  
**ID:** 202168230  
**Date:** 23 November 2026
