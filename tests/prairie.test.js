import {test} from 'node:test';
import assert from 'node:assert/strict';
import {RACE,PLAYERS} from '../tools/race-players.js';
const prairie=RACE.createRace(true);
function run(name,herd=false,rotate=false){
 const g=prairie.newRace();
 while(!g.over){
  if(g.charge>=1){
    let a=PLAYERS[name](g);
    if(herd && g.t>=60){
      if(rotate && prairie.canDo(g,'rotate'))a='rotate';
      else if(!a && g.pop.bison<22)a='bison';
      else if(!a && g.pop.ferret<14)a='ferret';
    }
    if(a)prairie.act(g,a);
  }
  prairie.step(g);
  assert.ok(g.water>=0 && g.water<=100);
 }
 return g;
}
test('Prairie supports Steward and shares no species settings with Flatwoods',()=>{
 const g=run('Careful builder',true,true);
 assert.equal(prairie.thriving(g).length,8);
 assert.equal(prairie.report(run('Careful builder')).score,1);
 const continuous=run('Careful builder',true,false);
 assert.equal(prairie.report(continuous).score,2);
 assert.ok(continuous.reserve<g.reserve);
 assert.equal(prairie.report(g).score,3);
 assert.ok(g.events.some(e=>e.type==='drought'));
 assert.equal(RACE.SPECIES.mouse.name,'Mouse');
 g.reserve=59;
 assert.equal(prairie.report(g).score,2);
});
test('Heavy grazing depletes the reserve',()=>{
 assert.ok(run('Too many mice').reserve<run('Careful builder').reserve);
});
