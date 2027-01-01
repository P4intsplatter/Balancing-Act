import {test} from 'node:test';
import assert from 'node:assert/strict';
import {RACE as r,play,PLAYERS} from '../tools/race-players.js';
test('Careful play earns Steward at either pace',()=>{
 for(const name of Object.keys(PLAYERS).filter(n=>n.startsWith('Careful')))
   assert.equal(r.report(play(PLAYERS[name])).score,3);
});
test('Repeated burns during regrowth cap stars at two',()=>{
 const g=play(PLAYERS['Burns constantly']);
 assert.equal(r.thriving(g).length,6);
 assert.ok(r.report(g).early>0);
 assert.equal(r.report(g).score,2);
});
test('Steward requires every soil process during recovery',()=>{
 for(const key of Object.keys(r.targets)){
   const g=play(PLAYERS['Careful builder']);
   g.recovery[key]=0;
   assert.equal(r.report(g).score,2);
 }
});
