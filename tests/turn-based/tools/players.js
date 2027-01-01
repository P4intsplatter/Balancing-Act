// Simulated players for balance testing. They only use what a student could see:
// bars, populations, warnings, fuel, and the forecast.

import { newGame, playSeason, canDo, present, warnings, forecast, score } from '../src/engine.js';
import { SPECIES, RULES } from '../src/flatwoods.js';

const cost = (a) => RULES.costs[a[0]];

// Keeps the wishes that are affordable, in order, up to the action limit.
function afford(g, wishes, keep = 0) {
  let left = g.freedom - keep;
  const out = [];
  for (const w of wishes) {
    if (out.some((x) => x.join() === w.join())) continue;
    if (out.length < RULES.actionsPerSeason && cost(w) <= left && canDo(g, w)) { out.push(w); left -= cost(w); }
  }
  return out;
}

const missing = (g, order) => order.filter((id) => !present(g, id)).map((id) => ['introduce', id]);
const winterBurn = (g, limit) => (g.turn % 4 === 0 && g.fuel > limit ? [['burn']] : []);
const danger = (g) => forecast(g).some((f) => f.strong);

export const PLAYERS = {
  'Does nothing': () => [],

  'Food web builder': (g) => afford(g, [
    ...winterBurn(g, 40),
    ...(danger(g) ? [] : missing(g, ['earthworm', 'pea', 'toad', 'coyote', 'oak', 'fly', 'squirrel', 'vulture'])),
    ...(g.fuel > 62 ? [['burn']] : []),
  ]),

  'Fire and soil manager': (g) => afford(g, [
    ...winterBurn(g, 25),
    ...(g.species.yaupon.pop > 90 ? [['thin']] : []),
    ...(g.soil < 28 ? [['fertilize']] : []),
    ...(g.species.deer.pop > 110 ? [['reduce', 'deer']] : []),
    ...missing(g, ['pea', 'earthworm', 'toad', 'coyote', 'vulture', 'wiregrass', 'fungus', 'mouse', 'ratsnake']),
  ]),

  'Steady planner': (g) => afford(g, [
    ...(g.fuel > 48 && g.turn % 4 !== 2 ? [['burn']] : []),
    ...missing(g, ['pea', 'oak', 'earthworm', 'squirrel', 'coyote', 'toad', 'vulture', 'fly']),
  ]),

  'Reacts to warnings': (g) => {
    const w = warnings(g);
    return afford(g, [
      ...(w.includes('fuel') || w.includes('shade') ? [['burn']] : []),
      ...(w.includes('low nitrogen') ? [['fertilize']] : []),
      ...(w.includes('overgrazing') ? [['introduce', 'coyote'], ['reduce', 'deer']] : []),
      ...(w.includes('dead matter') ? [['introduce', 'earthworm'], ['introduce', 'fly']] : []),
      ...missing(g, Object.keys(SPECIES)).slice(0, 1),
    ]);
  },

  // Saves everything until the worst event has passed, then rebuilds.
  'Banks, then rebuilds': (g) => {
    const major = g.schedule.events.find((e) => e.strength === 'major').turn;
    return g.turn <= major ? [] : afford(g, [
      ...(g.fuel > 45 ? [['burn']] : []),
      ...missing(g, ['pea', 'earthworm', 'wiregrass', 'mouse', 'ratsnake', 'coyote', 'toad', 'oak', 'fly', 'squirrel', 'vulture', 'fungus', 'grasshopper', 'deer', 'pine']),
    ]);
  },

  // Never uses fire, but otherwise builds well.
  'Never burns': (g) => afford(g, missing(g, ['earthworm', 'pea', 'toad', 'coyote', 'oak', 'fly', 'squirrel', 'vulture'])),

  'Fertilizes every season': (g) => afford(g, [['fertilize'], ['fertilize']]),
};

// Clicks at random. Seeded, so results repeat. Used only for testing.
export function randomPlayer(seed) {
  let s = seed >>> 0 || 1;
  const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 2 ** 32; };
  const ids = Object.keys(SPECIES);
  return (g) => {
    const wishes = [];
    for (let i = 0; i < 6; i++) {
      const kind = ['introduce', 'introduce', 'introduce', 'burn', 'thin', 'fertilize', 'reduce'][Math.floor(rnd() * 7)];
      const w = kind === 'introduce' || kind === 'reduce' ? [kind, ids[Math.floor(rnd() * ids.length)]] : [kind];
      if (rnd() < 0.5 && !wishes.some((x) => x.join() === w.join())) wishes.push(w);
    }
    return afford(g, wishes);
  };
}

export function play(player, schedule) {
  const g = newGame(schedule);
  while (!g.over) playSeason(g, player(g));
  return { game: g, score: score(g) };
}
