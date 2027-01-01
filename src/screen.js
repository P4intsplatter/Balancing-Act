// The playable screen. It only shows and calls the engine; no game rules live here.
// Never explain Resilience or mention backup species on screen: students work that out.

import { newGame, playSeason, canDo, present, established, healthy, forecast, warnings, explainLoss, score, seasonName, recentlyBurned } from './engine.js';
import { SPECIES, NICHES, RULES } from './flatwoods.js';
import { SCENARIOS } from './scenarios.js';

const app = document.getElementById('app');
const SAVE = 'balancing-act-game';
const ALL = Object.keys(SPECIES);
const total = (list) => list.reduce((a, b) => a + b, 0);
const pct = (x) => Math.round(x * 100);
const names = (ids) => {
  const n = ids.map((id) => SPECIES[id].name);
  return n.length < 2 ? n.join('') : `${n.slice(0, -1).join(', ')} and ${n.at(-1)}`;
};

let game = null;
let plan = []; // this season's chosen actions, each used at most once

// ---------- Saving, so a closed tab does not lose a game ----------

function save() {
  try { localStorage.setItem(SAVE, JSON.stringify({ game, plan })); } catch { /* private browsing: play on without saving */ }
}
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE));
    return saved?.game?.schedule && saved.game.species ? saved : null;
  } catch { return null; }
}

// ---------- Words ----------

const NICHE_INFO = {
  producer: 'Make food from sunlight', 'primary consumer': 'Eat plants', 'insect eater': 'Eat insects',
  predator: 'Hunt other animals', decomposer: 'Return nitrogen to the soil', scavenger: 'Eat animal remains',
};
const LAND = {
  burn: { label: 'Prescribed burn', help: 'Clears fuel and shrubs' },
  thin: { label: 'Thin shrubs', help: 'Cuts back Yaupon' },
  fertilize: { label: 'Add fertilizer', help: 'Raises soil nitrogen' },
};
const EVENT = { hurricane: 'Hurricane', flood: 'Flood', drought: 'Drought', lightning: 'Lightning fire' };
const FORECASTS = {
  hurricane: ['A tropical storm is forming offshore.', 'Forecasters are tracking a storm in the Gulf.'],
  flood: ['Heavy rain is expected.', 'Rivers upstream are already rising.'],
  drought: ['Long-range forecasts look very dry.', 'Little rain is expected.'],
};
const WARNINGS = {
  fuel: 'Fuel is building up. A fire now would be severe.',
  'still recovering from fire': 'Groundcover is still recovering from fire. Burning again would set it back.',
  shade: 'Shrubs and trees are shading out the groundcover.',
  'dead matter': 'Dead matter is piling up faster than it breaks down.',
  'low nitrogen': 'Soil nitrogen is low.',
  'high nitrogen': 'Soil nitrogen is too high.',
};

const eats = (id) => {
  const s = SPECIES[id];
  if (s.niche === 'producer') return s.fixesNitrogen ? 'Adds nitrogen to the soil' : 'Makes its own food';
  if (s.decay) return 'Breaks down dead matter';
  if (s.carrion) return 'Eats animal remains';
  if (id === 'squirrel') return 'Eats acorns and pine seeds';
  return `Eats ${names(Object.keys(s.diet))}`;
};

function reason(cause, id) {
  if (cause === 'eaten') {
    const by = ALL.filter((e) => SPECIES[e].diet?.[id] && present(game, e));
    return by.length ? `eaten by ${names(by)}` : 'eaten';
  }
  return {
    'not enough food': 'not enough food', 'reduced by player': 'you reduced it', thinned: 'you thinned it',
    'prescribed burn': 'your prescribed burn', 'burned again too soon': 'burned again before it could regrow',
    'lightning fire': 'the lightning fire', hurricane: 'the hurricane', flood: 'the flood', drought: 'the drought',
    crowding: 'it ran out of room', 'too little nitrogen': 'too little nitrogen in the soil',
  }[cause] ?? cause;
}

function changes(log) {
  const list = [];
  for (const id of ALL) {
    const was = log.before[id];
    const now = log.after[id];
    if (log.lost.includes(id)) { list.push({ id, size: 1000, text: `<b>${SPECIES[id].name} is gone:</b> ${reason(mainCause(log, id), id)}.` }); continue; }
    if (!was) continue;
    const diff = now - was;
    if (Math.abs(diff) < 6 || Math.abs(diff) / was < 0.08) continue;
    const from = `from ${Math.round(was)} to ${Math.round(now)}`;
    list.push({ id, size: Math.abs(diff), text: diff > 0 ? `<b>${SPECIES[id].name} grew</b> ${from}.` : `<b>${SPECIES[id].name} fell</b> ${from}: ${reason(mainCause(log, id), id)}.` });
  }
  return list.sort((a, b) => b.size - a.size).slice(0, 5);
}

function mainCause(log, id) {
  const sums = { ...(log.causes[id] ?? {}) };
  for (const [c, v] of Object.entries(log.heldBack[id] ?? {})) sums[c] = (sums[c] ?? 0) + v;
  return Object.entries(sums).filter(([, v]) => v < 0).sort((a, b) => a[1] - b[1])[0]?.[0] ?? 'crowding';
}

function nitrogenCause(where, status) {
  if (status === 'healthy') return 'This is in the healthy range.';
  const last = game.history.at(-1);
  const recent = game.history.slice(-3);
  if (where === 'soil') {
    if (status === 'high') {
      return recent.some((h) => h.actions.some((a) => a[0] === 'fertilize'))
        ? 'Likely cause: recent fertilizer.' : 'Likely cause: more nitrogen is being returned than plants can use.';
    }
    if (recent.some((h) => h.event?.type === 'flood')) return 'Likely cause: the flood washed nitrogen away.';
    if (game.deadMatter > 60) return 'Likely cause: nitrogen is locked in dead matter that has not broken down.';
    return 'Likely cause: less nitrogen is being returned than plants are using.';
  }
  if (where === 'plants') return `Likely cause: soil nitrogen has been too ${status}.`;
  if (status === 'high') return 'Likely cause: the plants they eat hold too much nitrogen.';
  const hungry = last && ALL.some((id) => SPECIES[id].niche === 'primary consumer' && present(game, id) && last.fed[id] < 0.9);
  return hungry ? 'Likely cause: animals are not finding enough to eat.' : 'Likely cause: the plants they eat are low in nitrogen.';
}

// ---------- Pieces of the screen ----------

const key = (a) => a.join(':');
const chosen = (a) => plan.some((p) => key(p) === key(a));
const spent = () => total(plan.map((a) => RULES.costs[a[0]]));
const allowed = (a) => chosen(a) || (canDo(game, a) && plan.length < RULES.actionsPerSeason && spent() + RULES.costs[a[0]] <= game.freedom);
const label = (a) => ({ introduce: `Introduce ${SPECIES[a[1]]?.name}`, reduce: `Reduce ${SPECIES[a[1]]?.name}` }[a[0]] ?? LAND[a[0]].label);

const actionButton = (a, text) => `<button data-act="${key(a)}" aria-pressed="${chosen(a)}" aria-label="${label(a)}, costs ${RULES.costs[a[0]]}" ${allowed(a) ? '' : 'disabled'}>${text}</button>`;
const meter = (value, kind = '', mark = null) => `<div class="meter ${kind}" aria-hidden="true"><b style="width:${Math.max(0, Math.min(100, value))}%"></b>${mark === null ? '' : `<em style="left:${mark}%"></em>`}</div>`;

function speciesRow(id) {
  const s = game.species[id];
  const last = game.history.at(-1);
  const pop = Math.round(s.pop);
  if (!s.pop) {
    const lost = game.history.some((h) => h.lost.includes(id));
    return `<div class="sp away"><div><div class="name">${SPECIES[id].name}</div><div class="small soft">${lost ? 'Gone. ' : ''}${eats(id)}</div></div>${actionButton(['introduce', id], 'Add (2)')}</div>`;
  }
  const was = last?.before[id];
  const move = !was ? '' : s.pop > was * 1.04 ? ', rising' : s.pop < was * 0.96 ? ', falling' : ', steady';
  let state = `<span class="state">Population ${pop}${move}</span>`;
  if (!established(game, id)) state = `<span class="state new">Settling in: ${s.settled} of ${RULES.settleSeasons} seasons</span> <span class="state">(${pop}${move})</span>`;
  else if (!healthy(game, id)) state = `<span class="state bad">Too few to count: ${pop}${move}</span>`;
  return `<div class="sp"><div><div class="name">${SPECIES[id].name}</div>${meter(s.pop / 1.6, '', RULES.minHealthy / 1.6)}<div>${state}</div><div class="small soft">${eats(id)}</div></div>${actionButton(['reduce', id], 'Reduce (1)')}</div>`;
}

function nicheCard(n) {
  const members = ALL.filter((id) => SPECIES[id].niche === n);
  const filled = members.some((id) => healthy(game, id));
  return `<section class="card niche ${filled ? '' : 'empty'}"><h3>${n}${n.endsWith('s') ? '' : 's'}</h3><p class="small soft">${NICHE_INFO[n]}${filled ? '' : '. <b>This niche is not filled.</b>'}</p>${members.map(speciesRow).join('')}</section>`;
}

function barsCard() {
  const b = game.bars;
  const healthyCount = ALL.filter((id) => healthy(game, id)).length;
  const niches = Math.round(b.nicheShare * NICHES.length);
  const card = (title, value, text, kind) => `<section class="card"><div class="bar-head"><span>${title}</span><span>${pct(value)}%</span></div>${meter(pct(value), kind)}<p class="small soft">${text}</p></section>`;
  return `<div class="bars">
    ${card('Biodiversity', b.biodiversity, `${healthyCount} of ${ALL.length} species thriving, ${niches} of ${NICHES.length} niches filled`)}
    ${card('Nutrient Balance', b.nutrients, 'Nitrogen in soil, plants, and animals')}
    ${card('Resilience', b.resilience, 'What do you think this bar is measuring?', 'mystery')}
  </div>`;
}

function outlook() {
  const items = forecast(game).map((f) => {
    if (f.type === 'lightning season') return 'Lightning is possible this season.';
    const line = FORECASTS[f.type][(game.turn + game.schedule.events[0].turn) % 2];
    return `<b>${f.when === 'this season' ? 'This season' : 'Next season'}:</b> ${line}${f.strong ? ' <b>It could be severe.</b>' : ''}`;
  });
  const season = game.turn % 4;
  items.unshift(season >= 2 ? 'Hurricane season is here.' : `Hurricane season starts in ${2 - season} season${season === 1 ? '' : 's'}.`);
  return `<section class="card"><h2>Forecast</h2><ul class="plain">${items.map((i) => `<li>${i}</li>`).join('')}</ul></section>`;
}

function warningCard() {
  const w = warnings(game);
  const group = (prefix) => w.filter((x) => x.startsWith(prefix)).map((x) => x.slice(prefix.length));
  const hungry = group('hungry: ');
  const low = group('low: ');
  const tooFew = low.filter((id) => !healthy(game, id));
  const close = low.filter((id) => healthy(game, id));
  const last = game.history.at(-1);
  const grazed = ALL.filter((id) => SPECIES[id].niche === 'producer' && present(game, id) && (last?.pressure[id] ?? 0) > 1);
  const lines = w.filter((x) => WARNINGS[x]).map((x) => WARNINGS[x]);
  if (hungry.length) lines.push(`Short of food: ${names(hungry)}.`);
  if (grazed.length) lines.push(`Being eaten faster than it can regrow: ${names(grazed)}.`);
  if (tooFew.length) lines.push(`Too few to count: ${names(tooFew)}.`);
  if (close.length) lines.push(`Close to too few: ${names(close)}.`);
  return lines.length ? `<section class="card warn"><h2>Warnings</h2><ul class="plain">${lines.map((l) => `<li>${l}</li>`).join('')}</ul></section>` : '';
}

function landCard() {
  return `<section class="card"><h2>Manage the land</h2>
    <div class="land">${Object.entries(LAND).map(([k, v]) => `<div>${actionButton([k], `${v.label} (1)`)}<p class="small soft">${v.help}</p></div>`).join('')}</div>
    <div class="bar-head" style="margin-top:10px"><span>Fuel for fire</span><span>${game.fuel < 35 ? 'Low' : game.fuel < 55 ? 'Medium' : 'High'}</span></div>${meter(game.fuel / 1.3, 'fuel')}
  </section>`;
}

function nitrogenCard() {
  const where = { soil: 'Soil', plants: 'Plants', animals: 'Animals' };
  const word = { low: 'Too low', high: 'Too high', healthy: 'Healthy' };
  return `<section class="card"><h2>Nitrogen samples</h2>${Object.entries(game.bars.readings).map(([k, r]) => `<details data-keep="${k}"><summary>${where[k]}: <span class="state ${r.status === 'healthy' ? '' : 'bad'}">${word[r.status]}</span></summary><p class="small">${nitrogenCause(k, r.status)}</p></details>`).join('')}</section>`;
}

function energyCard() {
  const held = (ids) => total(ids.map((id) => (SPECIES[id].energy ?? 0) * game.species[id].pop / 100));
  const of = (...n) => ALL.filter((id) => n.includes(SPECIES[id].niche));
  const plants = held(of('producer'));
  const grazers = held(of('primary consumer'));
  const hunters = held(of('predator', 'insect eater'));
  const n = (x) => (x < 10 ? x.toFixed(1) : Math.round(x));
  return `<section class="card"><h2>Energy</h2><div class="pyramid">
    <div>Hunters use <b>${n(hunters)}</b></div>
    <div>Plant eaters use <b>${n(grazers)}</b></div>
    <div>Producers hold <b>${n(plants)}</b></div></div>
    <p class="small soft" style="margin-top:8px">Only about 10% passes up each level: up to ${n(plants / 10)} for plant eaters, and ${n((grazers + held(['fly'])) / 10)} for hunters.</p></section>`;
}

const sizeOf = (e) => (e.type === 'lightning'
  ? (e.severity < 0.2 ? 'gentle' : e.severity < 0.6 ? 'moderate' : 'severe')
  : { minor: 'mild', moderate: 'strong', major: 'severe' }[e.strength]);

function earned(i) {
  const before = i > 0 ? game.history[i - 1].freedom : RULES.start.freedom;
  return game.history[i].freedom - before + total(game.history[i].actions.map((a) => RULES.costs[a[0]]));
}

function newsCard() {
  const log = game.history.at(-1);
  if (!log) {
    return `<section class="card news"><h2>Welcome to the flatwoods</h2><p>Eight species live here. Build a food web that can last five years. Choose up to ${RULES.actionsPerSeason} actions, or save your points, then end the season.</p></section>`;
  }
  const e = log.event;
  let head = `${log.season}, Year ${Math.floor(log.turn / 4) + 1}: no storms or fires`;
  if (e) {
    head = `${EVENT[e.type]}: ${sizeOf(e)}`;
  }
  const list = changes(log);
  const now = earned(log.turn);
  const income = now > (log.turn ? earned(log.turn - 1) : RULES.income);
  let year = '';
  if (game.turn % 4 === 0) {
    const then = game.turn > 4 ? game.history[game.turn - 5].bars : newGame(game.schedule).bars;
    const lost = [...new Set(game.history.slice(-4).flatMap((h) => h.lost))];
    year = `<p style="margin-top:10px"><b>Year ${game.turn / 4} report.</b> Biodiversity went from ${pct(then.biodiversity)}% to ${pct(log.bars.biodiversity)}%, and Nutrient Balance from ${pct(then.nutrients)}% to ${pct(log.bars.nutrients)}%.${lost.length ? ` Lost this year: ${names(lost)}.` : ' No species were lost.'}</p>`;
  }
  return `<section class="card news ${e ? 'event' : ''}"><h2>${head}</h2>${list.length ? `<ul class="plain">${list.map((c) => `<li>${c.text}</li>`).join('')}</ul>` : '<p>Populations held steady.</p>'}<p style="margin-top:8px">${income ? 'Your food web is opening up new options. ' : ''}You earned ${now} Freedom point${now === 1 ? '' : 's'}.</p>${year}</section>`;
}

function dock() {
  const left = game.freedom - spent();
  const what = plan.length ? `<b>This season (${plan.length} of ${RULES.actionsPerSeason}):</b> ${plan.map(label).join(', ')}` : `Nothing planned. Unused points are saved.`;
  return `<div class="dock"><div><div class="pts">${left} Freedom point${left === 1 ? '' : 's'}</div><div class="plan">${what}</div><button class="main" id="end">End ${seasonName(game.turn).toLowerCase()}</button></div></div>`;
}

// ---------- Pages ----------

function startPage() {
  const saved = load();
  const resume = saved && !saved.game.over;
  app.innerHTML = `<div class="start card"><h1>Balancing-Act</h1>
    <p>You are in charge of a small pine flatwoods. Keep it healthy for five years, through storms, floods, droughts, and fire.</p>
    <ul><li>Each turn is one season. Spend <b>Freedom points</b> on changes, or save them.</li>
    <li>Earn points for <b>Biodiversity</b> and <b>Nutrient Balance</b>, and for how well life comes through each disaster.</li>
    <li>New species start small. They count once they have settled in for two good seasons.</li></ul>
    <div class="row">${resume ? '<button class="main" id="resume">Continue your game</button>' : ''}<button class="${resume ? '' : 'main'}" id="new">Start a new game</button></div>
    <form class="row" id="codeform"><label for="code">Have a game code?</label><input id="code" autocomplete="off" placeholder="PINE-01"><button>Use code</button></form>
    <p id="codemsg" class="state bad" role="status"></p></div>`;
  document.getElementById('new').onclick = () => begin(SCENARIOS[Math.floor(Math.random() * SCENARIOS.length)]);
  if (resume) document.getElementById('resume').onclick = () => { ({ game, plan } = saved); draw(); };
  document.getElementById('codeform').onsubmit = (e) => {
    e.preventDefault();
    const match = SCENARIOS.find((s) => s.code === document.getElementById('code').value.trim().toUpperCase());
    if (match) begin(match); else document.getElementById('codemsg').textContent = 'That code was not found. Check it and try again.';
  };
}

function begin(schedule) {
  game = newGame(schedule);
  plan = [];
  save();
  draw();
  scrollTo(0, 0);
}

function draw() {
  if (game.over) return finalPage();
  const focus = document.activeElement?.dataset?.act;
  const open = [...app.querySelectorAll('details[open]')].map((d) => d.dataset.keep);
  const points = Math.round(game.points.species + game.points.niches + game.points.nutrients);
  const cells = (y) => [0, 1, 2, 3].map((s) => { const t = y * 4 + s; return `<i class="${t < game.turn ? 'done' : t === game.turn ? 'now' : ''}"></i>`; }).join('');
  app.innerHTML = `<header class="top"><h1>${seasonName(game.turn)}, Year ${Math.floor(game.turn / 4) + 1}</h1><p>Season ${game.turn + 1} of ${RULES.turns} &nbsp; <b>${points} points so far</b></p></header>
    <ol class="years" aria-hidden="true">${[0, 1, 2, 3, 4].map((y) => `<li>Year ${y + 1}<div>${cells(y)}</div></li>`).join('')}</ol>
    ${barsCard()}
    <div class="cols"><div class="stack">${newsCard()}<p class="small soft">The dark line on each population bar marks the smallest size that counts as healthy.</p><div class="niches">${NICHES.map(nicheCard).join('')}</div></div>
    <div class="stack">${outlook()}${warningCard()}${landCard()}${nitrogenCard()}${energyCard()}</div></div>${dock()}`;
  for (const d of app.querySelectorAll('details')) d.open = open.includes(d.dataset.keep);
  if (focus) app.querySelector(`[data-act="${focus}"]`)?.focus({ preventScroll: true });
}

function endSeason() {
  // Land work happens first, so a species added this season is not caught in this season's burn.
  const order = [...plan].sort((a, b) => (a[0] === 'introduce') - (b[0] === 'introduce'));
  playSeason(game, order);
  plan = [];
  save();
  draw();
  scrollTo(0, 0);
  document.getElementById('announce').textContent = app.querySelector('.news h2')?.textContent ?? 'Game over. Your final report is ready.';
  document.getElementById('end')?.focus({ preventScroll: true });
}

app.addEventListener('click', (e) => {
  const act = e.target.closest('[data-act]');
  if (act) {
    const a = act.dataset.act.split(':');
    plan = chosen(a) ? plan.filter((p) => key(p) !== key(a)) : [...plan, a];
    save();
    draw();
  } else if (e.target.closest('#end')) { if (e.detail < 2) endSeason(); } // ignore the second half of a double-click
  else if (e.target.closest('#again')) startPage();
});

// Holding down Enter should not race through seasons.
app.addEventListener('keydown', (e) => { if (e.repeat && e.key === 'Enter') e.preventDefault(); });

function finalPage() {
  const s = score(game);
  const parts = [['Biodiversity: species', s.species, 40], ['Biodiversity: niches', s.niches, 40], ['Nutrient Balance', s.nutrients, 60], ['Survival', s.survival, 30], ['Recovery', s.recovery, 30]];
  const drops = ALL.map((id) => {
    const seen = game.history.map((h) => h.after[id]);
    return { id, peak: Math.max(game.history[0].before[id], ...seen), end: seen.at(-1) };
  }).sort((a, b) => (b.peak - b.end) - (a.peak - a.end));
  const worst = drops[0];
  const cause = explainLoss(game, worst.id);
  const rows = game.checks.filter((c) => c.recovered !== null).map((c) => `<tr><td>${EVENT[c.type]}</td><td>${sizeOf(game.history[c.turn].event)}</td><td>${seasonName(c.turn)}, Year ${Math.floor(c.turn / 4) + 1}</td><td class="n">${pct((game.history[c.turn - 1]?.bars ?? newGame(game.schedule).bars).resilience)}%</td><td class="n">${pct(c.survived)}%</td><td class="n">${pct(c.recovered)}%</td></tr>`).join('');
  app.innerHTML = `<div class="final"><header class="top"><h1>Your flatwoods after five years</h1><button class="main" id="again">Play again</button></header>
    <div class="pair"><section class="card"><p class="big">${s.total}</p><p class="soft">out of 200 points</p><table style="margin-top:10px"><tbody>${parts.map(([n, v, m]) => `<tr><td>${n}</td><td class="n">${v.toFixed(1)} of ${m}</td></tr>`).join('')}</tbody></table></section>
    <section class="card"><h2>Your five years</h2><div class="scroll">${chart()}</div></section></div>
    <section class="card"><h2>How life came through the biggest events</h2><div class="scroll"><table><thead><tr><th>Event</th><th>Strength</th><th>When</th><th class="n">Resilience before</th><th class="n">Species that made it</th><th class="n">Recovered after 3 seasons</th></tr></thead><tbody>${rows}</tbody></table></div></section>
    <section class="card"><h2>Biggest loss</h2><p>${worst.peak - worst.end < 10 ? 'No species ended far below its peak.' : `<b>${SPECIES[worst.id].name}</b> went from a peak of ${Math.round(worst.peak)} to ${Math.round(worst.end)}.${cause ? ` Main reason: ${reason(cause, worst.id)}.` : ''}`}</p></section>
    <p class="soft">Game code: ${game.schedule.code}</p></div>`;
  scrollTo(0, 0);
}

function chart() {
  const W = 720, H = 300, L = 44, T = 26, B = 34, right = 130;
  const x = (t) => L + (t / (RULES.turns - 1)) * (W - L - right);
  const y = (v) => T + (1 - v) * (H - T - B);
  const lines = [['Biodiversity', 'biodiversity', '#1f5c3d', ''], ['Nutrient Balance', 'nutrients', '#1f5b8f', '7 4'], ['Resilience', 'resilience', '#5b3f8c', '2 3']];
  // Keep the end labels from overlapping.
  const ends = lines.map(([n, k, c]) => ({ n, c, at: y(game.history.at(-1).bars[k]) })).sort((a, b) => a.at - b.at);
  ends.forEach((e, i) => { if (i) e.at = Math.max(e.at, ends[i - 1].at + 16); });
  const over = Math.max(0, ends.at(-1).at - (H - B));
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Biodiversity, Nutrient Balance, and Resilience over 20 seasons, with events marked">
    ${[0, 0.5, 1].map((v) => `<line x1="${L}" x2="${W - right}" y1="${y(v)}" y2="${y(v)}" stroke="#d5ddd7"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end" fill="#55635a">${v * 100}%</text>`).join('')}
    ${[0, 1, 2, 3, 4].map((i) => `<text x="${x(i * 4)}" y="${H - 10}" fill="#55635a">Year ${i + 1}</text>`).join('')}
    ${game.schedule.events.map((e, i) => `<line x1="${x(e.turn)}" x2="${x(e.turn)}" y1="${T}" y2="${H - B}" stroke="#9a3412" stroke-width="${e.strength === 'major' ? 3 : 1}" opacity=".6"/><text x="${x(e.turn)}" y="${i % 2 ? 22 : 10}" text-anchor="middle" fill="#9a3412" font-size="11">${EVENT[e.type].split(' ')[0]}</text>`).join('')}
    ${lines.map(([, k, c, dash]) => `<polyline fill="none" stroke="${c}" stroke-width="3" stroke-dasharray="${dash}" points="${game.history.map((h) => `${x(h.turn).toFixed(1)},${y(h.bars[k]).toFixed(1)}`).join(' ')}"/>`).join('')}
    ${ends.map((e) => `<text x="${W - right + 8}" y="${e.at - over + 4}" fill="${e.c}" font-weight="600">${e.n}</text>`).join('')}</svg>`;
}

startPage();
