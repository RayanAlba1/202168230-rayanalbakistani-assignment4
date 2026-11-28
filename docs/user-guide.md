# User Guide

How to use every part of the site. Nothing needs an account, and nothing you type is sent anywhere.

## Getting around

- The **menu** at the top jumps to each section: About, Projects, Queue Lab, GitHub, Contact.
  On a phone, tap the ☰ button to open it.
- The **🌙 / ☀️ button** switches between dark and light theme. Your choice is remembered.
- The **↑ button** in the bottom corner (after you scroll) takes you back to the top.

## About

- The greeting changes with the time of day (*Good morning*, *Good evening*…).
- **Tell me your name** → type your first name → **Save**. Next visit, the greeting uses it.
  **Forget me** removes it again. An empty name, or one over 30 characters, gets a short message instead.
- The pill under the tagline shows the **current weather in Dhahran**. If the weather service is
  unavailable it says so — nothing else is affected.

## Projects

All four controls work together, in this order: level → type → search → sort.

| Control | What it does |
|---|---|
| **Level** (Everyone / Beginner / Intermediate / Advanced) | Shows projects at that technical level, with a short explanation |
| **Type tabs** (All, Product, Data, Web, Engineering) | Filters by kind of project |
| **Search box** | Matches titles, text and keywords (e.g. `React`, `POS`) |
| **Sort** | Newest, oldest, name A–Z, or status |

- The sentence under the controls tells you how many projects match and why.
- If nothing matches, press **Clear filters**.
- **Read more ↓** on a card opens the details; **Show less ↑** closes them.
- Your level, type and sort are still selected after a reload.

## Café Queue Lab

A what-if tool for a café at rush hour.

1. Set the four sliders:
   - **Customers per hour** — how busy the rush is (10–120).
   - **Average prep time per order** — minutes per drink/order (1–6).
   - **Baristas on shift** — 1 to 6.
   - **Length of the rush** — 1 to 4 hours.
2. The result updates as you slide:
   - **Average wait** and **90% waited at most** — how long people stood in line.
   - **Waited over 5 min** — the share of unhappy customers.
   - **Baristas busy** — how much of the time the team was making orders.
   - **The chart** — how many people were in line, minute by minute.
   - **The verdict** — whether the target (90% served within 5 minutes) was met, how the simulation
     compares with the formula, and the smallest team that meets the target.
3. **Simulate another day** runs the same scenario with different random customers — real days vary.
4. The **table** below shows, for 1–6 baristas, what queueing theory predicts. The ✓ row is the
   recommended team; "your choice" marks the current slider value.
5. **Reset** returns to the default scenario. Your last scenario is remembered after a reload.

**Example:** 40 customers per hour, 2.5 minutes per order. With 2 baristas the target is missed
(about 6 minutes' average wait); with 3 it is met. Try dropping the prep time to 2 minutes and see
whether 2 baristas become enough.

> If the workload line turns red ("over 100% of capacity"), orders arrive faster than the team can
> make them, and the line grows until the rush ends.

## Live from GitHub

- The list loads when you scroll near it. While loading you'll see a message; if GitHub can't be
  reached you'll see why and a **Try again** button.
- **Language** filters the repositories; **Sort by** orders them by last update, stars or name.
- Results are kept for 10 minutes (the header says *cached*). **Refresh** asks GitHub again.

## Contact

The form has three steps. **Next** checks the current step before moving on.

1. **Your details** — name (at least 2 letters, no digits) and a valid email.
2. **Your message** — choose a topic; the minimum length depends on it (30 characters for a job or
   project, 10 for a question). A counter shows `n / 500`.
3. **Review & send** — check the summary, tick the confirmation box, and press **Send**.

If you refresh half-way, your draft is still there (until you close the tab). The form is a demo:
it shows a success message but does not send email yet.

## Troubleshooting

| You see | What to do |
|---|---|
| "Live weather is unavailable right now" | The weather service is down or you're offline; the rest works |
| "The service is rate-limiting requests" (GitHub) | GitHub allows 60 requests an hour per network; wait a few minutes or use the cached list |
| Settings not remembered | Your browser blocks storage (e.g. private mode); the site still works, it just forgets |
| A message about JavaScript at the top | JavaScript is off; you can read everything, but the interactive parts need it |
