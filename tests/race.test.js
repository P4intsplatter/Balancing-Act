import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RACE, PLAYERS, clicker, play } from '../tools/race-players.js';

const made = (name) => RACE.thriving(play(PLAYERS[name])).length;

test('race: the same choices give the same result', () => {
  assert.deepEqual(play(clicker(7)), play(clicker(7)));
});

test('race: a careful player can win, even acting only every 10 seconds', () => {
  assert.equal(made('Careful builder'), 6);
  assert.ok(made('Careful but slow (acts every 10 s)') >= 5);
});

test('race: each big mistake costs species', () => {
  for (const name of ['Does nothing', 'Never burns', 'Skips partridge pea', 'Too many mice', 'Plants only']) {
    assert.ok(made(name) <= 3, name);
  }
});

test('race: too many coyotes wipe out the mice, then starve', () => {
  const end = RACE.thriving(play(PLAYERS['Too many coyotes']));
  assert.ok(!end.includes('mouse') && !end.includes('coyote'));
});

test('race: every species has something it helps, and every named effect exists', () => {
  for (const x of [...Object.values(RACE.SPECIES), RACE.BURN]) {
    assert.ok(x.helps.length > 0);
    for (const t of [...x.helps, ...x.hurts]) assert.ok(t === 'soil' || RACE.IDS.includes(t), t);
  }
});

test('race: never burning leads to a wildfire', () => {
  assert.ok(play(PLAYERS['Never burns']).events.some((e) => e.type === 'wildfire'));
});

test('race: populations stay between 0 and 100, and nobody acts after the storm', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const g = play(clicker(seed), (now) => {
      for (const id of RACE.IDS) assert.ok(now.pop[id] >= 0 && now.pop[id] <= 100);
      if (now.t >= RACE.STORM) assert.equal(RACE.canDo(now, 'pea'), false);
    });
    assert.equal(g.t, RACE.END);
  }
});

test('race: a niche is filled only while one of its species thrives', () => {
  const g = RACE.newRace();
  assert.deepEqual(RACE.filled(g), []);
  g.pop.pea = 30;
  g.pop.mouse = 10;
  assert.deepEqual(RACE.filled(g), ['producer']);
  g.pop.grasshopper = 30;
  g.pop.coyote = 12;
  assert.deepEqual(RACE.filled(g), ['producer', 'consumer', 'predator']);
  assert.ok(RACE.IDS.every((id) => RACE.NICHES[RACE.SPECIES[id].niche]));
});
