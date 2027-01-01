// Tipping Point turn-based engine. No randomness: the same schedule and the same choices
// always give the same result. Runs unchanged in Node and in a browser.

import { SPECIES, NICHES, RULES, SEASONS } from './flatwoods.js';

const IDS = Object.keys(SPECIES);
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
const sum = (list) => list.reduce((a, b) => a + b, 0);
const R = RULES;

// ---------- Setup ----------

export function newGame(schedule) {
  const species = {};
  for (const id of IDS) {
    const start = SPECIES[id].start ?? 0;
    // settled counts good seasons; starting species are already established.
    species[id] = { pop: start, settled: start ? R.settleSeasons : 0 };
  }
  const game = {
    turn: 0, schedule, species, ...R.start, boost: 0,
    points: { species: 0, niches: 0, nutrients: 0 },
    checks: [], history: [], over: false,
  };
  game.bars = bars(game);
  return game;
}

// ---------- Questions the player (or the screen) can ask ----------

export const present = (g, id) => g.species[id].pop > 0;
export const established = (g, id) => present(g, id) && g.species[id].settled >= R.settleSeasons;
export const healthy = (g, id) => established(g, id) && g.species[id].pop >= R.minHealthy;
export const recentlyBurned = (g) => g.lastFire !== undefined && g.turn - g.lastFire < R.burnRest;
export const seasonName = (turn) => SEASONS[turn % 4];

const healthyIn = (g, niche) => IDS.filter((id) => SPECIES[id].niche === niche && healthy(g, id));
const backedUpNiches = (g) => NICHES.filter((n) => healthyIn(g, n).length >= 2).length;

export function bars(g) {
  const count = IDS.filter((id) => healthy(g, id)).length / IDS.length;
  const niches = NICHES.filter((n) => healthyIn(g, n).length).length / NICHES.length;
  const readings = nitrogenReadings(g);
  return {
    speciesShare: count,
    nicheShare: niches,
    biodiversity: (count + niches) / 2,
    nutrients: sum(Object.values(readings).map((r) => r.score)) / 3,
    readings,
    resilience: resilience(g),
  };
}

// Highs and lows are both scored as distance from healthy, so they never cancel.
function nitrogenReadings(g) {
  const read = (value, [lo, hi]) => {
    const off = value < lo ? (lo - value) / lo : value > hi ? (value - hi) / hi : 0;
    return { value, status: value < lo ? 'low' : value > hi ? 'high' : 'healthy', score: clamp(1 - 2.4 * off, 0, 1) };
  };
  return {
    soil: read(g.soil, R.soilBand),
    plants: read(g.plantN, R.tissueBand),
    animals: read(g.animalN, R.tissueBand),
  };
}

// Mystery bar. The formula must never be shown to students.
function resilience(g) {
  const backup = Math.min(1, backedUpNiches(g) / 4);
  const eaters = IDS.filter((id) => SPECIES[id].diet && healthy(g, id));
  const options = eaters.length
    ? sum(eaters.map((id) => Math.min(1, (Object.keys(SPECIES[id].diet).filter((p) => healthy(g, p)).length) / 2))) / eaters.length
    : 0;
  const all = IDS.filter((id) => established(g, id));
  const buffer = all.length ? sum(all.map((id) => clamp((g.species[id].pop - R.minHealthy) / 50, 0, 1))) / all.length : 0;
  return 0.45 * backup + 0.25 * options + 0.3 * buffer;
}

export function forecast(g) {
  const out = [];
  const now = g.schedule.events.find((e) => e.turn === g.turn);
  const next = g.schedule.events.find((e) => e.turn === g.turn + 1);
  // Forecasts give the kind of event and a rough strength, never exact effects.
  if (now && now.type !== 'lightning') out.push({ when: 'this season', type: now.type, strong: now.strength === 'major' });
  if (next && next.type !== 'lightning') out.push({ when: 'next season', type: next.type, strong: next.strength === 'major' });
  if ([1, 2].includes(g.turn % 4)) out.push({ when: 'this season', type: 'lightning season' });
  return out;
}

export function warnings(g) {
  const pop = (id) => g.species[id].pop;
  const last = g.history.at(-1);
  const out = [];
  if (g.fuel >= 55) out.push('fuel');
  if (recentlyBurned(g)) out.push('still recovering from fire');
  if (shade(g) > 0.25) out.push('shade');
  if (g.deadMatter > 75) out.push('dead matter');
  if (g.soil < R.soilBand[0]) out.push('low nitrogen');
  if (g.soil > R.soilBand[1]) out.push('high nitrogen');
  if (last) {
    const pressure = (ids) => ids.some((id) => (last.pressure[id] ?? 0) > 1);
    if (pressure(['wiregrass', 'pea', 'oak', 'yaupon'])) out.push('overgrazing');
    for (const id of IDS) if (present(g, id) && SPECIES[id].niche !== 'producer' && last.fed[id] < 0.85) out.push(`hungry: ${id}`);
  }
  for (const id of IDS) if (established(g, id) && pop(id) < R.minHealthy + 12) out.push(`low: ${id}`);
  return out;
}

export function canDo(g, action) {
  if (g.over) return false;
  const [kind, id] = action;
  if (!(kind in R.costs) || g.freedom < R.costs[kind]) return false;
  if (kind === 'introduce') return id in SPECIES && !present(g, id);
  if (kind === 'reduce') return id in SPECIES && present(g, id);
  return true;
}

// ---------- One season ----------

export function playSeason(g, actions = []) {
  if (g.over) throw new Error('This game is over.');
  if (actions.length > R.actionsPerSeason) throw new Error(`Only ${R.actionsPerSeason} actions are allowed per season.`);

  const before = pops(g);
  const log = { turn: g.turn, season: seasonName(g.turn), actions, causes: {}, heldBack: {}, fed: {}, pressure: {}, event: null, lost: [] };
  const note = (id, cause, change) => {
    if (Math.abs(change) < 0.01) return;
    (log.causes[id] ??= {})[cause] = (log.causes[id][cause] ?? 0) + change;
  };

  for (const action of actions) act(g, action, note);
  liveAndEat(g, log, note);

  const event = g.schedule.events.find((e) => e.turn === g.turn);
  if (event) {
    const counted = event.strength !== 'minor';
    const start = pops(g);
    const members = IDS.filter((id) => established(g, id));
    log.event = { ...event, ...strike(g, event, note) };
    if (counted) {
      g.checks.push({
        turn: g.turn, type: event.type, start, members,
        survived: members.length ? members.filter((id) => g.species[id].pop >= R.minHealthy).length / members.length : 0,
        recovered: null,
      });
    }
  }

  for (const id of IDS) {
    const s = g.species[id];
    if (s.pop > 0 && s.pop < R.lostBelow) {
      g.deadMatter += s.pop * 0.02;
      s.pop = 0;
      s.settled = 0;
      log.lost.push(id);
    }
  }
  settle(g, log);

  for (const c of g.checks) {
    if (g.turn === c.turn + 3) {
      c.recovered = c.members.length
        ? sum(c.members.map((id) => Math.min(1, g.species[id].pop / Math.max(c.start[id], R.recoveryFloor)))) / c.members.length : 0;
    }
  }

  g.bars = bars(g);
  g.points.species += 2 * g.bars.speciesShare;
  g.points.niches += 2 * g.bars.nicheShare;
  g.points.nutrients += sum(Object.values(g.bars.readings).map((r) => r.score));

  const backed = backedUpNiches(g);
  g.freedom += R.income + (backed >= 3 ? 1 : 0) + (backed >= 4 ? 1 : 0);

  Object.assign(log, {
    before, after: pops(g), bars: g.bars, soil: g.soil, fuel: g.fuel, deadMatter: g.deadMatter, freedom: g.freedom,
  });
  g.history.push(log);
  g.turn += 1;
  g.over = g.turn >= R.turns;
  return log;
}

const pops = (g) => Object.fromEntries(IDS.map((id) => [id, g.species[id].pop]));

function act(g, action, note) {
  if (!canDo(g, action)) throw new Error(`Not allowed: ${action.join(' ')}`);
  const [kind, id] = action;
  g.freedom -= R.costs[kind];
  if (kind === 'introduce') g.species[id] = { pop: R.introducedAt, settled: 0 };
  if (kind === 'reduce') lose(g, id, 0.3, 'reduced by player', note);
  if (kind === 'thin') { lose(g, 'yaupon', 0.25, 'thinned', note); g.fuel = Math.max(0, g.fuel - 10); }
  if (kind === 'fertilize') g.soil += 16;
  if (kind === 'burn') burn(g, 0.6, recentlyBurned(g) ? 'burned again too soon' : 'prescribed burn', note, recentlyBurned(g));
}

function lose(g, id, share, cause, note) {
  const s = g.species[id];
  const drop = s.pop * clamp(share, 0, 0.95);
  s.pop -= drop;
  note(id, cause, -drop);
  return drop;
}

function shade(g) {
  const woody = sum(IDS.map((id) => (SPECIES[id].shade ?? 0) * g.species[id].pop));
  return clamp((woody - 95) / 100, 0, 0.85);
}

function liveAndEat(g, log, note) {
  const season = R.seasonGrowth[g.turn % 4];
  const pop = pops(g);
  const change = Object.fromEntries(IDS.map((id) => [id, 0]));
  // Small populations struggle to bounce back, so losing most of a species matters.
  const add = (id, cause, amount) => {
    if (cause === 'growth') amount *= clamp(pop[id] / R.smallBelow, 0.35, 1);
    change[id] += amount;
    note(id, cause, amount);
  };

  // 1. Who eats what. Only 10% of the energy in food reaches the eater.
  const usable = (id) => (SPECIES[id].energy ?? 0) * (pop[id] / 100) * 0.1;
  const claims = {}; // claims[food][eater]
  for (const id of IDS) {
    const { diet, energy } = SPECIES[id];
    if (!diet || !pop[id]) continue;
    const need = energy * (pop[id] / 100);
    const pull = Object.entries(diet).map(([food, like]) => [food, like * usable(food)]);
    const total = sum(pull.map(([, p]) => p));
    for (const [food, p] of pull) if (p > 0) (claims[food] ??= {})[id] = need * (p / total);
  }
  const supply = {};
  for (const [food, eaters] of Object.entries(claims)) {
    const wanted = sum(Object.values(eaters));
    log.pressure[food] = wanted / usable(food);
    for (const [id, claim] of Object.entries(eaters)) supply[id] = (supply[id] ?? 0) + usable(food) * (claim / wanted) * SPECIES[id].diet[food] ** 0.6;
  }

  // 2. Plants grow, limited by nitrogen, light, and crowding.
  const light = 1 - shade(g);
  const buried = clamp((g.deadMatter - 75) / 100, 0, 0.6); // thick debris smothers groundcover
  const rich = clamp((g.soil - 60) / 70, 0, 0.7); // too much nitrogen favors yaupon
  const nitrogen = clamp(g.soil / 28, 0.15, 1);
  for (const id of IDS) {
    const s = SPECIES[id];
    if (s.niche !== 'producer' || !pop[id]) continue;
    const room = s.cap * (s.groundcover ? light * (1 - rich) * (1 - buried) : 1);
    const lift = s.groundcover && g.boost > 0 ? 1.4 : id === 'yaupon' ? 1 + rich : 1;
    const crowd = 1 - pop[id] / Math.max(room, 1);
    const fed = s.fixesNitrogen ? 1 : nitrogen;
    log.fed[id] = Math.min(fed, s.groundcover ? light * (1 - rich) * (1 - buried) + 0.2 : 1);
    if (crowd >= 0) add(id, 'growth', pop[id] * s.grow * season * fed * lift * crowd);
    // Whatever is limiting this plant the most gets the blame.
    const limits = { 'too little nitrogen': 1 - fed };
    if (s.groundcover) Object.assign(limits, { 'shaded out': 1 - light, 'crowded out by too much nitrogen': rich, 'buried under dead matter': buried });
    const [main, size] = Object.entries(limits).sort((a, b) => b[1] - a[1])[0];
    if (crowd < 0) add(id, size > 0.1 ? main : 'crowding', pop[id] * clamp(s.grow * 0.5 * crowd, -0.25, 0));
    if (fed < 0.8) add(id, 'too little nitrogen', -pop[id] * 0.1 * (1 - fed));
    const pressure = log.pressure[id] ?? 0;
    // Growth this plant missed out on, blamed on whatever held it back the most.
    const missed = pop[id] * s.grow * season * Math.max(0, (1 - pop[id] / s.cap) - fed * Math.max(0, crowd));
    if (size > 0.05) log.heldBack[id] = { [main]: -missed };
    // Normal grazing is mild. Past the point where plants keep up, it does real damage.
    add(id, 'eaten', -pop[id] * (s.browse ?? 1) * (0.14 * Math.min(pressure, 1) ** 1.3 + 0.35 * clamp(pressure - 1, 0, 1)));
  }

  // Scarce prey are harder to find, so hunting alone rarely wipes a species out.
  const hiding = (n) => clamp(n / 45, 0.2, 1);

  // 3. Animals grow when there is spare food and shrink when there is not.
  let deaths = 0;
  const weak = clamp(g.animalN / 0.8, 0.3, 1); // nitrogen-poor food slows reproduction
  for (const id of IDS) {
    const s = SPECIES[id];
    if (!s.diet || !pop[id]) continue;
    const ratio = (supply[id] ?? 0) / (s.energy * (pop[id] / 100));
    log.fed[id] = ratio;
    if (ratio >= 1) add(id, 'growth', pop[id] * s.grow * season * weak * Math.min(1, 2.5 * (ratio - 1)) * (1 - pop[id] / s.cap));
    else { const drop = pop[id] * 0.7 * (1 - ratio); add(id, 'not enough food', -drop); deaths += drop * s.energy / 26; }
    const pressure = log.pressure[id] ?? 0;
    if (pressure) add(id, 'eaten', -pop[id] * 0.26 * hiding(pop[id]) * Math.min(pressure, 2) ** 1.2);
    deaths += pop[id] * 0.05 * s.energy / 26;
  }

  // 4. Decomposers and scavengers live on dead matter and remains.
  const rotters = IDS.filter((id) => SPECIES[id].decay && pop[id]);
  const appetite = sum(rotters.map((id) => SPECIES[id].decay * pop[id]));
  for (const id of rotters) {
    const ratio = (g.deadMatter * 0.95) / Math.max(appetite, 1);
    log.fed[id] = ratio;
    const s = SPECIES[id];
    if (ratio >= 1) add(id, 'growth', pop[id] * s.grow * season * Math.min(1, ratio - 1) * (1 - pop[id] / s.cap));
    else add(id, 'not enough food', -pop[id] * 0.35 * (1 - ratio));
    if (log.pressure[id]) add(id, 'eaten', -pop[id] * 0.2 * Math.min(log.pressure[id], 2) ** 1.2);
  }
  const remains = deaths + (g.remains ?? 0);
  if (pop.vulture) {
    const ratio = remains / (0.055 * pop.vulture);
    log.fed.vulture = ratio;
    if (ratio >= 1) add('vulture', 'growth', pop.vulture * SPECIES.vulture.grow * season * Math.min(1, ratio - 1) * (1 - pop.vulture / SPECIES.vulture.cap));
    else add('vulture', 'not enough food', -pop.vulture * 0.25 * (1 - ratio));
  }
  g.remains = 0;

  // 5. Apply changes, with a limit so nothing crashes for no reason.
  for (const id of IDS) {
    const limit = pop[id] * R.maxNormalChange;
    g.species[id].pop = pop[id] + clamp(change[id], -limit, limit);
  }

  // 6. Nitrogen cycle: dead matter -> decomposers -> soil -> plants -> animals.
  const cleaned = remains * 0.5 * (pop.vulture / 100);
  const litter = sum(IDS.map((id) => (SPECIES[id].litter ?? 0) * pop[id] / 100)) * 0.95 + remains - cleaned;
  const rotted = g.deadMatter * Math.min(0.6, sum(rotters.map((id) => SPECIES[id].decay * pop[id] / 100)));
  g.deadMatter = Math.max(0, g.deadMatter + litter - rotted - g.deadMatter * 0.02 - Math.max(0, g.deadMatter - 45) * 0.12);
  const cover = sum(IDS.filter((id) => SPECIES[id].niche === 'producer').map((id) => pop[id])) / 300;
  const fixed = sum(IDS.map((id) => (SPECIES[id].fixesNitrogen ?? 0) * pop[id] / 100));
  g.soil = Math.max(0, g.soil + rotted * 0.45 + cleaned * 0.5 + fixed - g.soil * (0.11 * cover + 0.05));
  g.plantN += 0.45 * (clamp(g.soil / 36, 0, 2.2) - g.plantN);
  const grazers = IDS.filter((id) => SPECIES[id].niche === 'primary consumer' && pop[id]);
  const eating = grazers.length ? sum(grazers.map((id) => Math.min(1, log.fed[id]))) / grazers.length : 0;
  g.animalN += 0.4 * (g.plantN * (0.4 + 0.6 * eating) - g.animalN);

  // 7. Fuel builds from needles, shrubs, and leftover dead matter.
  g.fuel = Math.min(130, g.fuel + sum(IDS.map((id) => (SPECIES[id].fuel ?? 0) * pop[id] / 100)) + Math.max(0, g.deadMatter - 55) * 0.05);
  g.boost = Math.max(0, g.boost - 1);
}

// Low fuel makes a gentle fire. High fuel makes a severe one.
// Setting another fire too soon hurts plants that are still regrowing.
function burn(g, scale, cause, note, tooSoon = false) {
  const severity = clamp((g.fuel * scale - 28) / 50, 0, 1);
  for (const id of IDS) {
    const s = g.species[id];
    if (!s.pop) continue;
    const delicate = s.settled < R.settleSeasons;
    let share;
    if (id === 'yaupon') share = 0.4 + 0.3 * severity;
    else if (id === 'oak') share = delicate ? 0.45 + 0.4 * severity : 0.06 + 0.5 * severity;
    else if (id === 'pine') share = 0.02 + 0.5 * severity;
    else if (SPECIES[id].groundcover) share = 0.12 + 0.45 * severity + (tooSoon ? 0.3 : 0);
    else share = (0.03 + 0.6 * severity) * (delicate ? R.delicateHit : 1);
    if (id === 'vulture' || id === 'coyote') share *= 0.3;
    lose(g, id, share, cause, note);
  }
  g.soil *= 1 - (0.05 + 0.25 * severity);
  g.deadMatter *= 0.75 - 0.3 * severity;
  g.fuel = 8;
  g.boost = severity < 0.3 && !tooSoon ? 3 : 0;
  g.lastFire = g.turn;
  return severity;
}

function strike(g, event, note) {
  const force = R.strength[event.strength];
  if (event.type === 'lightning') {
    // The schedule sets how dry it is; the player's fuel does the rest.
    const severity = burn(g, 0.75 + 0.35 * force, 'lightning fire', note);
    return { severity };
  }
  const roots = clamp((g.species.wiregrass.pop + g.species.pea.pop + g.species.oak.pop) / 200, 0, 1);
  for (const id of IDS) {
    const s = g.species[id];
    if (!s.pop) continue;
    const delicate = s.settled < R.settleSeasons ? R.delicateHit : 1;
    const shelter = event.type === 'flood' ? 1 - 0.3 * roots : 1;
    const drop = lose(g, id, SPECIES[id].hit[event.type] * force * delicate * shelter, event.type, note);
    g.deadMatter += drop * (SPECIES[id].litter ? 0.12 : 0.02);
    if (SPECIES[id].diet) g.remains = (g.remains ?? 0) + drop * (SPECIES[id].energy / 26) * 0.2;
  }
  if (event.type === 'hurricane') { g.fuel += 14 * force; g.deadMatter += 45 * force; }
  if (event.type === 'drought') g.fuel += 10 * force;
  if (event.type === 'flood') g.soil *= 1 - 0.4 * force * (1 - 0.5 * roots);
  return { severity: force };
}

function settle(g, log) {
  for (const id of IDS) {
    const s = g.species[id];
    if (!s.pop || s.settled >= R.settleSeasons) continue;
    if ((log.fed[id] ?? 0) >= 0.9) s.settled += 1; // hungry seasons do not count
  }
}

// The biggest reason a species shrank, for the yearly and final reports.
// Some feeding is normal, so each loss is compared with that species' first season.
export function explainLoss(g, id) {
  const total = {};
  const seasons = g.history.filter((h) => h.causes[id] && h.before[id] > 0);
  const amount = (h, cause) => (h.causes[id][cause] ?? 0) + (h.heldBack[id]?.[cause] ?? 0);
  const rate = (h, cause) => amount(h, cause) / h.before[id];
  for (const h of seasons) {
    if (h.after[id] >= h.before[id]) continue; // only look at seasons when it shrank
    for (const cause of new Set([...Object.keys(h.causes[id]), ...Object.keys(h.heldBack[id] ?? {})])) {
      if (cause !== 'growth') total[cause] = (total[cause] ?? 0) + Math.min(0, rate(h, cause) - rate(seasons[0], cause)) * h.before[id];
    }
  }
  const [worst] = Object.entries(total).sort((a, b) => a[1] - b[1]);
  return worst && worst[1] < 0 ? worst[0] : null;
}

// ---------- Final score: 200 points ----------

export function score(g) {
  const done = g.checks.filter((c) => c.recovered !== null);
  const mean = (key) => (done.length ? sum(done.map((c) => c[key])) / done.length : 0);
  const parts = {
    species: g.points.species, niches: g.points.niches, nutrients: g.points.nutrients,
    survival: 30 * mean('survived'), recovery: 30 * mean('recovered'),
  };
  return { ...parts, total: Math.round(sum(Object.values(parts))) };
}
