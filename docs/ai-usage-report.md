# AI Usage Report — Assignment 4 (Personal Web Application)

## Tools used and use cases

| Tool | Model | How I used it |
|---|---|---|
| Claude (Anthropic), Claude desktop app (Cowork) | `claude-opus-5-5` | Read the Assignment 4 guideline and planned the work with me; I chose the innovation feature (a café queue simulator, from my ISE background) out of four options it proposed. It wrote the Queue Lab code, the page changes, the README, the user guide and the technical documentation, tested everything in a headless browser and Lighthouse, and prepared the presentation slides and a recording guide with a full spoken script for the video. I recorded and narrated the video myself, reading from that script. |

No other AI tools were used.

## Usage Log

| ID | Tool (model) | Date | Purpose | Files affected | What you changed and how you verified it |
|---|---|---|---|---|---|
| C01 | Claude (`claude-opus-5-5`) | 2026-11-23 | Plan and build Assignment 4 on top of Assignment 3: Café Queue Lab (simulation + Erlang C), polish, documentation, tests | `index.html`, `css/styles.css`, `js/queue-lab.js`, `js/script.js`, `README.md`, `docs/*` | I picked the feature and the café scenario. Verified by: checking the formula against the textbook M/M/1 result (average wait 1.0 min), comparing the simulation with the formula over 200 simulated days (0.54 vs 0.56 min), Playwright tests of every control and of the Assignment 3 features, a 390 px dark-mode check, and Lighthouse (desktop 100/100/96/100). |
| A01 | Claude (`claude-opus-5-5`) | 2026-11-23 | Generated site files, first version (evidence ZIP, `artifacts/`) | same as C01 | Kept as generated, for comparison with the final repository. |
| A02 | Claude (`claude-opus-5-5`) | 2026-11-25 | Presentation slides (`presentation/slides.pdf`) and the video guide with a full spoken script (not committed; in the evidence ZIP) | `presentation/slides.pdf`, `presentation/demo-video.mp4` | I reviewed the slides; I recorded and narrated the video myself, reading from Claude's script (8:00 raw). At my request Claude trimmed it to 6:53 to fit the 5–7 minute limit: long pauses (over 2 s) shortened, played 8% faster, volume normalised, resized to 1920 px; no content was added. |
| C01 (cont.) | Claude (`claude-opus-5-5`) | 2026-11-28 | Queue Lab changes I asked for: my motivation paragraph and up to 6 baristas | `index.html`, `js/queue-lab.js`, `README.md`, `docs/*` | **The motivation paragraph is my own text.** Claude had suggested example sentences; I wrote my own version and Claude inserted it into the page. The change from 5 to 6 baristas (slider `max`, `LAB_LIMITS.servers`, the "Even 6 baristas" message) was suggested and made by Claude at my request; I checked it on a local server (six table rows, the slider reaches 6, recommendation can be 6) and can explain why all three places had to change. |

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
- Before accepting AI output I made sure I could explain it: for example, `LAB_LIMITS` is the single source for the barista range in JavaScript, but the slider's `max` in HTML and one fixed message had to be changed by hand.

## Declaration

> I declare that this report and the attached evidence document all of my AI use in this assignment, with complete and unedited conversations, and that I understand and can explain all the code I submitted. I understand that undeclared AI use or a false declaration will be treated as plagiarism according to KFUPM regulations.

**Name:** Rayan Yasir Albakistani  
**ID:** 202168230  
**Date:** 28 November 2026
