// Checks the rules and the "ready for class" goals in DESIGN.md. Run with: npm test

import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, playSeason, warnings, present, established, explainLoss, score } from '../src/engine.js';
import { SPECIES, RULES, NICHES } from '../src/flatwoods.js';
import { SCENARIOS } from '../src/scenarios.js';
import { PLAYERS, randomPlayer, play } from '../tools/players.js';

const calm = { code: 'NONE', events: [] };
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const totals = (name) => SCENARIOS.map((s) => play(PLAYERS[name], s).score.total);
const pop = (g, id) => g.species[id].pop;

// Plays seasons with fixed actions and remembers when each warning first appeared.
function run(schedule, turns, choose = () => []) {
  const g = newGame(schedule);
  const firstWarning = {};
  const firstLow = {};
  for (let i = 0; i < turns; i++) {
    playSeason(g, choose(g));
    for (const w of warnings(g)) firstWarning[w] ??= i;
    for (const id of Object.keys(SPECIES)) if (pop(g, id) < RULES.minHealthy) firstLow[id] ??= i;
  }
  return { g, firstWarning, firstLow };
}

// ---------- Rules ----------

test('16 species in 6 niches, 8 present at the start', () => {
  assert.equal(Object.keys(SPECIES).length, 16);
  assert.equal(NICHES.length, 6);
  assert.equal(Object.values(SPECIES).filter((s) => s.start).length, 8);
});

test('every schedule follows the fairness rules', () => {
  assert.ok(SCENARIOS.length >= 20);
  for (const { code, events } of SCENARIOS) {
    const count = (s) => events.filter((e) => e.strength === s).length;
    assert.deepEqual([count('major'), count('moderate'), count('minor')], [1, 2, 2], code);
    for (const e of events) {
      if (e.strength === 'major') assert.ok(e.turn >= 4, `${code}: major event in Year 1`);
      if (e.strength !== 'minor') assert.ok(e.turn <= 16, `${code}: no time to recover`);
      if (e.type === 'hurricane') assert.ok([2, 3].includes(e.turn % 4), `${code}: hurricane out of season`);
      if (e.type === 'lightning') assert.ok([1, 2].includes(e.turn % 4), `${code}: lightning out of season`);
    }
  }
});

test('the same choices always give the same result', () => {
  for (const s of SCENARIOS) assert.deepEqual(play(randomPlayer(42), s).game, play(randomPlayer(42), s).game);
});

test('points can be banked without limit, but only 4 actions are allowed', () => {
  const { g } = run(calm, 12);
  assert.ok(g.freedom >= 12);
  assert.throws(() => playSeason(g, [['burn'], ['thin'], ['fertilize'], ['reduce', 'deer'], ['reduce', 'mouse']]), /Only 4/);
  playSeason(g, [['burn'], ['thin'], ['fertilize'], ['reduce', 'deer']]);
});

test('students cannot spend points they do not have, or add a species twice', () => {
  const g = newGame(calm);
  assert.throws(() => playSeason(g, [['introduce', 'pea'], ['burn']]), /Not allowed/);
  assert.throws(() => playSeason(newGame(calm), [['introduce', 'pine']]), /Not allowed/);
});

test('a new species counts only after two good seasons', () => {
  const g = newGame(calm);
  const niches = () => g.bars.nicheShare;
  playSeason(g);
  const before = niches();
  playSeason(g, [['introduce', 'toad']]);
  assert.ok(present(g, 'toad') && !established(g, 'toad'));
  assert.equal(niches(), before);
  playSeason(g);
  assert.ok(established(g, 'toad'));
});

test('hungry seasons do not count toward settling in', () => {
  const g = newGame(calm);
  playSeason(g, [['introduce', 'squirrel']]);
  g.species.pine.pop = 10; // almost nothing for Squirrel to eat
  for (let i = 0; i < 3; i++) playSeason(g);
  assert.ok(!established(g, 'squirrel'));
});

test('Squirrel does well only with Oak', () => {
  const without = run(calm, 14, (g) => (g.turn === 6 ? [['introduce', 'squirrel']] : [])).g;
  const withOak = run(calm, 14, (g) => (g.turn === 1 ? [['introduce', 'oak']] : g.turn === 6 ? [['introduce', 'squirrel']] : [])).g;
  assert.ok(pop(withOak, 'squirrel') > pop(without, 'squirrel') * 1.4,
    `with Oak ${pop(withOak, 'squirrel').toFixed(0)}, without ${pop(without, 'squirrel').toFixed(0)}`);
});

test('normal seasons never change a population by more than the limit', () => {
  const g = newGame(calm);
  while (!g.over) {
    const log = playSeason(g);
    for (const [id, was] of Object.entries(log.before)) {
      if (was && !log.lost.includes(id)) assert.ok(Math.abs(log.after[id] / was - 1) <= RULES.maxNormalChange + 1e-9, id);
    }
  }
});

test('nothing breaks in 1,000 random games, and scores stay between 0 and 200', () => {
  for (let seed = 1; seed <= 50; seed++) for (const s of SCENARIOS) {
    const { game, score: result } = play(randomPlayer(seed * 104729), s);
    assert.ok(result.total >= 0 && result.total <= 200);
    for (const h of game.history) for (const [id, p] of Object.entries(h.after)) assert.ok(Number.isFinite(p) && p >= 0 && p < 250, `${id} ${p}`);
    assert.equal(score(game).total, result.total);
  }
});

// ---------- Design goals ----------

test('doing nothing leads to a gradual decline, not a sudden collapse', () => {
  const g = newGame(calm);
  const bio = [];
  while (!g.over) { playSeason(g); bio.push(g.bars.biodiversity); }
  assert.ok(bio.at(-1) < bio[0] - 0.1);
  for (let i = 1; i < bio.length; i++) assert.ok(bio[i] > bio[i - 1] - 0.2, `sudden drop in season ${i}`);
});

test('at least two different strategies score well, far ahead of doing nothing', () => {
  const nothing = mean(totals('Does nothing'));
  const good = ['Food web builder', 'Fire and soil manager', 'Steady planner'].map((n) => mean(totals(n)));
  assert.ok(nothing < 100, `doing nothing scores ${nothing}`);
  assert.ok(good.filter((x) => x > 150 && x > nothing + 60).length >= 2, `${nothing} vs ${good}`);
});

test('random clicking scores well below planned play', () => {
  const random = mean([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].flatMap((k) => SCENARIOS.map((s) => play(randomPlayer(k * 7919), s).score.total)));
  const planned = mean(['Food web builder', 'Fire and soil manager', 'Steady planner'].map((n) => mean(totals(n))));
  assert.ok(random < 115 && planned > random + 40, `${random.toFixed(0)} vs ${planned.toFixed(0)}`);
});

test('burning once a year helps groundcover, but burning every season harms it', () => {
  const yearly = run(calm, 20, (g) => (g.turn % 4 === 0 ? [['burn']] : [])).g;
  const constant = run(calm, 20, () => [['burn']]).g;
  const never = run(calm, 20).g;
  assert.ok(pop(yearly, 'wiregrass') > pop(never, 'wiregrass') + 20);
  assert.ok(pop(constant, 'wiregrass') < RULES.minHealthy);
  assert.equal(explainLoss(constant, 'wiregrass'), 'burned again too soon');
});

test('lightning soon after a planned burn is mild, not a penalty', () => {
  const { g } = run({ code: 'TEST', events: [{ turn: 5, type: 'lightning', strength: 'major' }] }, 6, (x) => (x.turn === 4 ? [['burn']] : []));
  assert.ok(g.history[5].event.severity < 0.1);
  assert.ok(g.history[5].causes.wiregrass['lightning fire'] > -0.2 * g.history[5].before.wiregrass);
});

test('preparing beats banking points and rebuilding', () => {
  assert.ok(mean(totals('Food web builder')) > mean(totals('Banks, then rebuilds')) + 20);
});

test('schedules are similar in difficulty', () => {
  const names = ['Food web builder', 'Fire and soil manager', 'Steady planner', 'Reacts to warnings'];
  const bySchedule = SCENARIOS.map((s) => mean(names.map((n) => play(PLAYERS[n], s).score.total)));
  const m = mean(bySchedule);
  bySchedule.forEach((x, i) => assert.ok(Math.abs(x - m) <= 10, `${SCENARIOS[i].code}: ${x.toFixed(0)} vs average ${m.toFixed(0)}`));
});

test('backup species help the original species through every kind of event', () => {
  const core = Object.keys(SPECIES).filter((id) => SPECIES[id].start);
  for (const type of ['hurricane', 'flood', 'drought', 'lightning']) {
    const size = (backups) => {
      const g = newGame({ code: 'TEST', events: [{ turn: 1, type, strength: 'major' }] });
      if (backups) for (const id of Object.keys(SPECIES)) if (!SPECIES[id].start) g.species[id] = { pop: 70, settled: 2 };
      for (let i = 0; i < 5; i++) playSeason(g);
      return mean(core.map((id) => pop(g, id)));
    };
    assert.ok(size(true) > size(false) + 3, `${type}: ${size(true).toFixed(0)} vs ${size(false).toFixed(0)}`);
  }
});

// ---------- Crashes: each needs a warning first and a traceable cause ----------

test('crash: too few predators', () => {
  // Thinning shrubs keeps shade out of the picture, so predators are the only difference.
  const thin = (x) => (x.species.yaupon.pop > 75 ? [['thin']] : []);
  const remove = (x) => (present(x, 'ratsnake') && x.freedom > 1 ? [['reduce', 'ratsnake']] : []);
  const { g, firstWarning, firstLow } = run(calm, 20, (x) => [...thin(x), ...remove(x)]);
  const withSnake = run(calm, 20, thin).g;
  const at = (game, turn, id) => game.history[turn].after[id];
  assert.ok(at(g, 7, 'mouse') > at(g, 0, 'mouse') * 1.4, 'mice boom');
  assert.ok(at(g, 12, 'wiregrass') < at(withSnake, 12, 'wiregrass') * 0.75, 'groundcover is overgrazed');
  assert.ok(firstWarning.overgrazing < firstLow.grasshopper, 'warned before a species crashed');
  assert.ok(pop(g, 'grasshopper') < pop(withSnake, 'grasshopper') * 0.6, 'grazers starve');
  assert.equal(explainLoss(g, 'grasshopper'), 'not enough food');
});

test('crash: too few decomposers', () => {
  const { g, firstWarning, firstLow } = run(calm, 20, (x) => (present(x, 'fungus') ? [['reduce', 'fungus']] : []));
  assert.ok(firstWarning['dead matter'] < firstLow.wiregrass);
  assert.ok(firstWarning['low nitrogen'] < firstLow.wiregrass);
  assert.ok(g.soil < 15);
  assert.ok(pop(g, 'yaupon') < pop(run(calm, 20).g, 'yaupon') * 0.7);
});

test('crash: no fire', () => {
  const strike = { code: 'TEST', events: [{ turn: 13, type: 'lightning', strength: 'moderate' }] };
  const never = run(strike, 14);
  const burns = run(strike, 14, (g) => (g.turn % 4 === 0 && g.turn ? [['burn']] : []));
  assert.ok(never.firstWarning.fuel < 13 && never.firstWarning.shade < 13);
  assert.ok(never.g.history[13].event.severity > 0.9);
  assert.ok(burns.g.history[13].event.severity < 0.2);
  assert.ok(pop(never.g, 'pine') < pop(burns.g, 'pine') * 0.7);
});

test('crash: too much fertilizer', () => {
  const { g, firstWarning, firstLow } = run(calm, 20, (x) => Array.from({ length: Math.min(2, x.freedom) }, () => ['fertilize']));
  assert.ok(firstWarning['high nitrogen'] < firstLow.wiregrass);
  assert.equal(explainLoss(g, 'wiregrass'), 'crowded out by too much nitrogen');
  assert.ok(pop(g, 'yaupon') > pop(g, 'wiregrass') * 2);
});

test('crash: too many predators', () => {
  const { g, firstWarning, firstLow } = run(calm, 14, (x) => (x.turn === 0 ? [['introduce', 'coyote']] : []));
  assert.ok(firstWarning['hungry: ratsnake'] < firstLow.ratsnake);
  assert.equal(explainLoss(g, 'ratsnake'), 'not enough food');
});
