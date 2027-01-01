import {test} from 'node:test';
import assert from 'node:assert/strict';
import {RACE as r} from '../tools/race-players.js';
test('Rhizobia require peas and introductions spend a move',()=>{
 const g=r.newRace();
 assert.ok(r.act(g,'rhizobia'));
 assert.ok(!r.act(g,'pea'));
 const start=g.biota.rhizobia;
 for(let i=0;i<80;i++) r.step(g);
 assert.equal(g.fixation,0);
 assert.ok(g.biota.rhizobia<start);
 assert.ok(r.act(g,'pea'));
 r.step(g);
 assert.ok(g.fixation>0);
});
test('Detritivores fragment litter and fungi recycle it',()=>{
 const g=r.newRace();
 g.fragments=0;
 r.step(g);
 assert.ok(g.fragments>0 && g.litter<18 && g.recycling>0);
 g.fragments=g.litter=0;
 r.step(g);
 assert.equal(g.recycling,0);
});
test('Carrion attracts a visitor that leaves after feeding',()=>{
 const g=r.newRace();
 g.carrion=7;
 r.step(g);
 assert.ok(g.vulture);
 for(let i=0;i<40;i++) r.step(g);
 assert.ok(!g.vulture && g.visits===1);
 g.t=r.STORM;
 assert.ok(!r.act(g,'fungi'));
});
