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
  for (const name of ['Does nothing', 'Never burns', 'Skips partridge pea', 'Too many mice', 'Too many coyotes', 'Plants only']) {
    assert.ok(made(name) <= 3, name);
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
