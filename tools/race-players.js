// Simulated players for race.html. Use: node tools/race-players.js

import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const page = readFileSync(new URL('../race.html', import.meta.url), 'utf8');
const rules = page.match(/<script id="rules">([\s\S]*?)<\/script>/)[1];
export const RACE = new Function(`${rules}; return RACE;`)();

const { IDS } = RACE;
const upTo = (g, goals) => Object.entries(goals).find(([id, goal]) => g.open[id] && g.pop[id] < goal)?.[0];
const careful = { pea: 35, wiregrass: 45, mouse: 30, grasshopper: 30, yaupon: 30, coyote: 25 };

// Each player looks at the game and names one action, or nothing.
export const PLAYERS = {
  'Does nothing': () => null,
  'Careful builder': (g) => (!RACE.regrowing(g) && (g.fuel > 45 || g.pop.yaupon > 55) ? 'burn' : upTo(g, careful)),
  'Careful but slow (acts every 10 s)': (g) => (g.t % 10 ? null : PLAYERS['Careful builder'](g)),
  'Never burns': (g) => upTo(g, careful),
  'Plants only': (g) => (g.fuel > 45 ? 'burn' : upTo(g, { pea: 60, wiregrass: 90, yaupon: 30 })),
  'Skips partridge pea': (g) => (g.fuel > 45 ? 'burn' : upTo(g, { ...careful, pea: 0 })),
  'Too many mice': (g) => (g.fuel > 45 ? 'burn' : g.open.mouse ? 'mouse' : upTo(g, careful)),
  'Too many coyotes': (g) => (g.fuel > 45 ? 'burn' : g.open.coyote ? 'coyote' : upTo(g, careful)),
  'Burns constantly': (g) => (RACE.canDo(g, 'burn') ? 'burn' : upTo(g, careful)),
  'Clicks each card in turn': (g, n) => [...IDS, 'burn'].filter((a) => RACE.canDo(g, a))[n % 7],
};

export function clicker(seed) { // random clicks, repeatable by seed
  let s = seed * 7919 + 1;
  return (g) => {
    s = (s * 48271) % 2147483647;
    const open = [...IDS, 'burn'].filter((a) => RACE.canDo(g, a));
    return open[s % open.length];
  };
}

export function play(player, watch = () => {}) {
  const g = RACE.newRace();
  let n = 0;
  while (!g.over) {
    if (g.charge >= 1) { const a = player(g, n); if (a && RACE.act(g, a)) n += 1; }
    RACE.step(g);
    if (g.t === RACE.STORM - RACE.STEP) g.ready = RACE.resilience(g);
    watch(g);
  }
  return g;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const show = (g) => `${RACE.thriving(g).length}/6  resilience ${g.ready.toFixed(2)}  ${IDS.map((id) => `${id.slice(0, 5)} ${Math.round(g.beforeStorm[id])}>${Math.round(g.pop[id])}`).join('  ')}  soil ${Math.round(g.soil)}  [${g.crashes.map((c) => `${Math.round(c.t)}s ${c.id} ${c.cause}`).join(', ')}]  wildfires ${g.events.filter((e) => e.type === 'wildfire').length}`;
  for (const [name, player] of Object.entries(PLAYERS)) console.log(`${name}\n   ${show(play(player))}`);
  const random = Array.from({ length: 200 }, (_, i) => play(clicker(i + 1)));
  const counts = [0, 0, 0, 0, 0, 0, 0];
  for (const g of random) counts[RACE.thriving(g).length] += 1;
  console.log(`Random clicking, 200 games: thriving 0-6 = ${counts.join(', ')}`);
  const c = play(PLAYERS['Careful builder']);
  console.log(`Unlocks (careful): ${c.events.filter((e) => e.type === 'unlock').map((e) => `${e.id} ${e.t}s`).join(', ')}`);
  // Does a fuller bar before the storm go with a better finish?
  const xs = random.map((g) => g.ready), ys = random.map((g) => RACE.thriving(g).length);
  const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  const mx = mean(xs), my = mean(ys), cov = mean(xs.map((x, i) => (x - mx) * (ys[i] - my)));
  const sd = (a, m) => Math.sqrt(mean(a.map((x) => (x - m) ** 2)));
  console.log(`Resilience before storm vs species thriving: correlation ${(cov / (sd(xs, mx) * sd(ys, my))).toFixed(2)}`);
}
