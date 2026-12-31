// Plays many full games and reports how the design goals are holding up.
// Run with: npm run balance
// See one game in detail: node tools/balance.js "Steady planner" PINE-01   (or NONE for no events)

import { PLAYERS, randomPlayer, play } from './players.js';
import { SCENARIOS } from '../src/scenarios.js';
import { SPECIES } from '../src/flatwoods.js';
import { newGame, playSeason } from '../src/engine.js';

const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const spread = (a) => { const m = mean(a); return Math.sqrt(mean(a.map((x) => (x - m) ** 2))); };
const pad = (x, n) => String(typeof x === 'number' ? x.toFixed(0) : x).padStart(n);
const IDS = Object.keys(SPECIES);

const [, , who, code] = process.argv;
if (who) showGame(who, code);
else report();

function showGame(name, wanted) {
  const schedule = wanted === 'NONE' ? { code: 'NONE', events: [] } : SCENARIOS.find((s) => s.code === wanted) ?? SCENARIOS[0];
  const { game, score } = play(PLAYERS[name], schedule);
  console.log(`${name} on ${schedule.code}`);
  console.log(`turn  ${IDS.map((i) => pad(i.slice(0, 5), 6)).join('')}  soil dead fuel free  bio nut res`);
  for (const h of game.history) {
    console.log(`${pad(h.turn, 2)} ${h.season.slice(0, 2)} ${IDS.map((i) => pad(h.after[i], 6)).join('')} ${pad(h.soil, 5)}${pad(h.deadMatter, 5)}${pad(h.fuel, 5)}${pad(h.freedom, 5)} ${pad(h.bars.biodiversity * 100, 4)}${pad(h.bars.nutrients * 100, 4)}${pad(h.bars.resilience * 100, 4)}  ${h.event ? `${h.event.type} ${h.event.strength} (${h.event.severity.toFixed(2)})` : ''} ${h.actions.map((a) => a.join(' ')).join(', ')}`);
  }
  console.log(Object.entries(score).map(([k, v]) => `${k} ${v.toFixed(0)}`).join('  '));
}

function report() {
  console.log(`${'Player'.padEnd(26)} mean  low high   sd | spec nich nutr surv reco | species lost, points unspent`);
  const row = (name, games) => {
    const t = games.map((x) => x.score.total);
    const part = (k) => pad(mean(games.map((x) => x.score[k])), 5);
    const lost = mean(games.map((x) => x.game.history.reduce((n, h) => n + h.lost.length, 0)));
    console.log(`${name.padEnd(26)} ${pad(mean(t), 4)} ${pad(Math.min(...t), 4)} ${pad(Math.max(...t), 4)} ${spread(t).toFixed(1).padStart(4)} |${['species', 'niches', 'nutrients', 'survival', 'recovery'].map(part).join('')} | ${lost.toFixed(1)}  ${pad(mean(games.map((x) => x.game.freedom)), 4)}`);
  };
  const all = [];
  for (const [name, player] of Object.entries(PLAYERS)) {
    const games = SCENARIOS.map((s) => play(player, s));
    row(name, games);
    all.push(...games);
  }
  const random = [];
  for (let seed = 1; seed <= 100; seed++) for (const s of SCENARIOS) random.push(play(randomPlayer(seed * 7919), s));
  row('Clicks at random (2,000)', random);

  const good = ['Food web builder', 'Fire and soil manager', 'Steady planner', 'Reacts to warnings'];
  const difficulty = SCENARIOS.map((s) => [s.code, mean(good.map((n) => play(PLAYERS[n], s).score.total))]);
  console.log(`\nAverage score by schedule, good players: ${difficulty.map(([c, x]) => `${c.slice(5)}:${x.toFixed(0)}`).join('  ')}`);

  resilienceTrend([...all, ...random]);
  backupExperiment();
}

// Does Resilience just before an event predict how well the ecosystem comes through it?
// Events differ in harshness, so each result is compared with the average for the same event.
export function resilienceTrend(games, quiet = false) {
  const groups = {};
  for (const { game } of games) for (const c of game.checks) {
    (groups[`${game.schedule.code}:${c.turn}`] ??= []).push([game.history[c.turn - 1].bars.resilience, (c.survived + c.recovered) / 2]);
  }
  const points = Object.values(groups).flatMap((g) => {
    const m = mean(g.map((p) => p[1]));
    return g.map(([x, y]) => [x, y - m]);
  });
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const mx = mean(xs);
  const r = mean(xs.map((x, i) => (x - mx) * ys[i])) / (spread(xs) * spread(ys));
  if (quiet) return r;
  points.sort((a, b) => a[0] - b[0]);
  const third = Math.floor(points.length / 3);
  const thirds = [0, 1, 2].map((k) => (100 * mean(points.slice(k * third, (k + 1) * third).map((o) => o[1]))).toFixed(0));
  console.log(`\nResilience before an event vs. coming through it: correlation ${r.toFixed(2)} (${xs.length} events)`);
  console.log(`Result against the average, lowest to highest third of resilience: ${thirds.join(' / ')} points`);
  return r;
}

// Controlled experiment: the same ecosystem with and without backups, hit by the same event.
function backupExperiment() {
  console.log('\nThe 8 starting species, three seasons after the same major event:');
  const core = IDS.filter((id) => SPECIES[id].start);
  for (const type of ['hurricane', 'flood', 'drought', 'lightning']) {
    const run = (backups) => {
      const g = newGame({ code: 'TEST', events: [{ turn: 1, type, strength: 'major' }] });
      if (backups) for (const id of IDS) if (!SPECIES[id].start) g.species[id] = { pop: 70, settled: 2 };
      for (let i = 0; i < 5; i++) playSeason(g);
      return `${core.filter((id) => g.species[id].pop >= 40).length} healthy, average size ${mean(core.map((id) => g.species[id].pop)).toFixed(0)}`;
    };
    console.log(`  ${type.padEnd(10)} alone: ${run(false).padEnd(28)} with backups: ${run(true)}`);
  }
}
