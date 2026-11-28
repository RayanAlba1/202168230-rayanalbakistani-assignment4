/* =========================================================
   Café Queue Lab — Assignment 4 innovation feature
   ---------------------------------------------------------
   A small Industrial Engineering tool: how many baristas does
   a café need at rush hour?

   1. simulateRush()  discrete-event simulation of one rush
                      (random arrivals, random prep times,
                      first-come-first-served, c baristas)
   2. erlangC()       the M/M/c queueing formula, used to check
                      the simulation and to build a staffing table
   3. initQueueLab()  connects both to the page: sliders, chart,
                      result cards, table and saved preferences

   No libraries and no network: everything runs in the browser.
   Times are in minutes inside this file.
   ========================================================= */

const LAB_TARGET_WAIT = 5;          // "served within 5 minutes" service target
const LAB_TARGET_SHARE = 0.9;       // ...for at least 90% of customers
const LAB_DEFAULTS = { arrivals: 40, service: 2.5, servers: 2, hours: 2 };
const LAB_LIMITS = {
  arrivals: [10, 120],
  service: [1, 6],
  servers: [1, 6],
  hours: [1, 4]
};

/* ---------- Pure functions (no DOM) ---------- */

/** Seeded random generator (mulberry32): the same seed gives the same "day". */
function createRandom(seed) {
  let state = seed >>> 0;
  return function random() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Exponentially distributed value with the given mean. */
function sampleExponential(mean, random) {
  return -mean * Math.log(1 - random());
}

/**
 * Simulates one rush.
 * @param {{arrivals:number, service:number, servers:number, hours:number}} scenario
 *        arrivals = customers per hour, service = mean prep time (min)
 * @param {number} seed
 * @returns {{customers:Array, queueByMinute:number[], duration:number, busyShare:number}}
 */
function simulateRush(scenario, seed) {
  const random = createRandom(seed);
  const duration = scenario.hours * 60;                 // minutes
  const meanGap = 60 / scenario.arrivals;               // minutes between arrivals
  const freeAt = new Array(scenario.servers).fill(0);   // when each barista is next free
  const customers = [];

  let clock = sampleExponential(meanGap, random);
  while (clock < duration) {
    // First come, first served: the customer goes to the barista who is free first.
    let barista = 0;
    for (let i = 1; i < freeAt.length; i++) {
      if (freeAt[i] < freeAt[barista]) barista = i;
    }
    const start = Math.max(clock, freeAt[barista]);
    const end = start + sampleExponential(scenario.service, random);
    freeAt[barista] = end;
    customers.push({ arrival: clock, start, end, wait: start - clock });

    clock += sampleExponential(meanGap, random);
  }

  // Line length at every whole minute = arrived but not yet being served.
  const queueByMinute = [];
  for (let minute = 0; minute <= duration; minute++) {
    let waiting = 0;
    for (const c of customers) {
      if (c.arrival <= minute && c.start > minute) waiting++;
    }
    queueByMinute.push(waiting);
  }

  // Share of barista time spent preparing orders during the rush.
  let busy = 0;
  for (const c of customers) {
    busy += Math.max(0, Math.min(c.end, duration) - Math.min(c.start, duration));
  }
  const busyShare = busy / (scenario.servers * duration);

  return { customers, queueByMinute, duration, busyShare };
}

/** Summary numbers for the result cards. */
function summarise(result) {
  const waits = result.customers.map((c) => c.wait).sort((a, b) => a - b);
  const count = waits.length;
  if (count === 0) return { count: 0, avgWait: 0, p90: 0, lateShare: 0 };
  const total = waits.reduce((sum, w) => sum + w, 0);
  const p90 = waits[Math.min(count - 1, Math.ceil(count * 0.9) - 1)];
  const late = waits.filter((w) => w > LAB_TARGET_WAIT).length;
  return { count, avgWait: total / count, p90, lateShare: late / count };
}

/**
 * M/M/c (Erlang C) formula.
 * @returns {{load:number, stable:boolean, avgWait:number, withinTarget:number}}
 *          load = utilisation per barista (0–1+), avgWait in minutes,
 *          withinTarget = probability of waiting at most LAB_TARGET_WAIT minutes
 */
function erlangC(arrivalsPerHour, serviceMinutes, servers) {
  const lambda = arrivalsPerHour / 60;      // customers per minute
  const mu = 1 / serviceMinutes;            // orders per minute per barista
  const offered = lambda / mu;              // workload in "baristas' worth"
  const load = offered / servers;
  if (load >= 1) return { load, stable: false, avgWait: Infinity, withinTarget: 0 };

  // Sum_{k=0}^{c-1} a^k / k!  and  a^c / c!, built step by step to avoid big factorials.
  let term = 1;
  let sum = 1;
  for (let k = 1; k < servers; k++) {
    term *= offered / k;
    sum += term;
  }
  const last = (term * offered) / servers;              // a^c / c!
  const waitProb = (last / (1 - load)) / (sum + last / (1 - load));
  const rate = servers * mu - lambda;
  return {
    load,
    stable: true,
    avgWait: waitProb / rate,
    withinTarget: 1 - waitProb * Math.exp(-rate * LAB_TARGET_WAIT)
  };
}

/** Smallest number of baristas (1–6) that meets the 90%-within-5-minutes target, or null. */
function recommendStaff(arrivalsPerHour, serviceMinutes) {
  for (let c = LAB_LIMITS.servers[0]; c <= LAB_LIMITS.servers[1]; c++) {
    if (erlangC(arrivalsPerHour, serviceMinutes, c).withinTarget >= LAB_TARGET_SHARE) return c;
  }
  return null;
}

/* ---------- Formatting helpers ---------- */

function formatMinutes(minutes) {
  if (!Number.isFinite(minutes)) return '∞';
  if (minutes < 1) return `${Math.round(minutes * 60)} s`;
  return `${minutes.toFixed(1)} min`;
}

function formatPercent(share) {
  return `${Math.round(share * 100)}%`;
}

function clamp(value, [min, max], fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, number));
}

/* ---------- Page wiring ---------- */

function initQueueLab() {
  const form = document.getElementById('labForm');
  if (!form) return;

  const inputs = {
    arrivals: document.getElementById('labArrivals'),
    service: document.getElementById('labService'),
    servers: document.getElementById('labServers'),
    hours: document.getElementById('labHours')
  };
  const outputs = {
    arrivals: document.getElementById('labArrivalsOut'),
    service: document.getElementById('labServiceOut'),
    servers: document.getElementById('labServersOut'),
    hours: document.getElementById('labHoursOut')
  };
  const ui = {
    load: document.getElementById('labLoad'),
    day: document.getElementById('labDay'),
    avgWait: document.getElementById('labAvgWait'),
    p90: document.getElementById('labP90'),
    late: document.getElementById('labLate'),
    util: document.getElementById('labUtil'),
    chart: document.getElementById('labChart'),
    chartDesc: document.getElementById('labChartDesc'),
    verdict: document.getElementById('labVerdict'),
    table: document.getElementById('labTable')
  };

  let day = 1;   // "Simulate another day" changes the random seed

  // Restore the last scenario (validated, so a broken value can't break the page).
  const saved = readJSON(STORAGE_KEYS.labPrefs, {});
  Object.keys(inputs).forEach((key) => {
    inputs[key].value = clamp(saved[key], LAB_LIMITS[key], LAB_DEFAULTS[key]);
  });

  function readScenario() {
    const scenario = {};
    Object.keys(inputs).forEach((key) => {
      scenario[key] = clamp(inputs[key].value, LAB_LIMITS[key], LAB_DEFAULTS[key]);
    });
    return scenario;
  }

  function render() {
    const scenario = readScenario();
    Object.keys(outputs).forEach((key) => { outputs[key].textContent = scenario[key]; });
    writeJSON(STORAGE_KEYS.labPrefs, scenario);

    const theory = erlangC(scenario.arrivals, scenario.service, scenario.servers);
    const workload = (scenario.arrivals * scenario.service) / 60;
    ui.load.textContent =
      `Workload: ${workload.toFixed(1)} baristas' worth of orders for ${scenario.servers} ` +
      `on shift (${formatPercent(theory.load)} of capacity).`;
    ui.load.classList.toggle('is-over', !theory.stable);

    const result = simulateRush(scenario, 20261128 + day * 7919);
    const stats = summarise(result);

    ui.day.textContent = `Simulated day ${day} · ${stats.count} customers`;
    ui.avgWait.textContent = formatMinutes(stats.avgWait);
    ui.p90.textContent = formatMinutes(stats.p90);
    ui.late.textContent = formatPercent(stats.lateShare);
    ui.util.textContent = formatPercent(result.busyShare);

    drawChart(result);
    ui.verdict.innerHTML = buildVerdict(scenario, stats, theory);
    renderTable(scenario);
  }

  function buildVerdict(scenario, stats, theory) {
    const best = recommendStaff(scenario.arrivals, scenario.service);
    const bestText = best === null
      ? 'Even 6 baristas are not enough for this demand.'
      : `The smallest team that meets the target is <strong>${best} barista${best > 1 ? 's' : ''}</strong>.`;

    if (!theory.stable) {
      return `<span class="lab-flag is-bad">Overloaded</span> Orders arrive faster than
        ${scenario.servers} barista${scenario.servers > 1 ? 's' : ''} can make them, so the line keeps growing
        until the rush ends. ${bestText}`;
    }
    const ok = 1 - stats.lateShare >= LAB_TARGET_SHARE;
    return `<span class="lab-flag ${ok ? 'is-good' : 'is-warn'}">${ok ? 'Target met' : 'Target missed'}</span>
      ${formatPercent(1 - stats.lateShare)} of customers were served within ${LAB_TARGET_WAIT} minutes on this
      simulated day (target ${formatPercent(LAB_TARGET_SHARE)}). The formula expects an average wait of
      ${formatMinutes(theory.avgWait)}; the simulation gave ${formatMinutes(stats.avgWait)}. ${bestText}`;
  }

  function renderTable(scenario) {
    const best = recommendStaff(scenario.arrivals, scenario.service);
    const rows = [];
    for (let c = LAB_LIMITS.servers[0]; c <= LAB_LIMITS.servers[1]; c++) {
      const t = erlangC(scenario.arrivals, scenario.service, c);
      const classes = [c === best ? 'is-best' : '', c === scenario.servers ? 'is-current' : ''].join(' ').trim();
      rows.push(`<tr class="${classes}">
        <th scope="row">${c}${c === scenario.servers ? ' <span class="lab-tag">your choice</span>' : ''}</th>
        <td>${t.stable ? formatPercent(t.load) : 'over 100%'}</td>
        <td>${t.stable ? formatMinutes(t.avgWait) : 'line keeps growing'}</td>
        <td>${t.stable ? formatPercent(t.withinTarget) : '–'}</td>
      </tr>`);
    }
    ui.table.innerHTML = rows.join('');
  }

  // Line chart of the queue length, drawn as plain SVG (no chart library).
  function drawChart(result) {
    const width = 600, height = 220, padLeft = 34, padBottom = 24, padTop = 12;
    const plotW = width - padLeft - 8;
    const plotH = height - padTop - padBottom;
    const series = result.queueByMinute;
    const peak = Math.max(4, ...series);
    const x = (minute) => padLeft + (minute / result.duration) * plotW;
    const y = (value) => padTop + plotH - (value / peak) * plotH;

    const line = series.map((v, m) => `${m === 0 ? 'M' : 'L'}${x(m).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
    const area = `${line} L${x(result.duration).toFixed(1)},${y(0)} L${x(0)},${y(0)} Z`;

    const grid = [0, Math.round(peak / 2), peak].map((v) =>
      `<line class="lab-grid-line" x1="${padLeft}" x2="${width - 8}" y1="${y(v)}" y2="${y(v)}"/>
       <text class="lab-axis" x="${padLeft - 6}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('');
    const hours = [];
    for (let h = 0; h <= result.duration / 60; h++) {
      const anchor = h === 0 ? 'start' : h * 60 >= result.duration ? 'end' : 'middle';
      hours.push(`<text class="lab-axis" x="${x(h * 60)}" y="${height - 6}" text-anchor="${anchor}">${h === 0 ? 'start' : `${h} h`}</text>`);
    }

    const longest = Math.max(...series);
    ui.chartDesc.textContent = `The longest line during this rush was ${longest} ${longest === 1 ? 'person' : 'people'}.`;
    // Keep <title>/<desc> and replace only the drawing.
    ui.chart.querySelectorAll('.lab-drawing').forEach((node) => node.remove());
    ui.chart.insertAdjacentHTML('beforeend',
      `<g class="lab-drawing">${grid}${hours.join('')}
        <path class="lab-area" d="${area}"/>
        <path class="lab-line" d="${line}"/></g>`);
  }

  // Live update while sliding (debounced so dragging stays smooth).
  const update = debounce(render, 60);
  Object.values(inputs).forEach((input) => input.addEventListener('input', update));
  form.addEventListener('submit', (event) => { event.preventDefault(); render(); });

  document.getElementById('labNewDay').addEventListener('click', () => {
    day += 1;
    render();
  });
  document.getElementById('labReset').addEventListener('click', () => {
    Object.keys(inputs).forEach((key) => { inputs[key].value = LAB_DEFAULTS[key]; });
    day = 1;
    render();
  });

  render();
}
