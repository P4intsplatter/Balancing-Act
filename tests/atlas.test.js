import {test} from 'node:test';
import assert from 'node:assert/strict';
import {RACE} from '../tools/race-players.js';

for(const mode of [2,3]){
 const r=RACE.createRace(mode);
 function run(manage){
   const g=r.newRace();
   const aims={pea:35,wiregrass:55,yaupon:40,grasshopper:30,mouse:35,bison:24,coyote:19,ferret:12};
   while(!g.over){
     if(g.charge>=1){
       const intervene=manage && (mode===2 || g.water<50) && r.canDo(g,'rotate');
       const action=intervene?'rotate':Object.entries(aims).find(([id,n])=>g.open[id]&&g.pop[id]<n)?.[0];
       if(action)r.act(g,action);
     }
     r.step(g);
     assert.ok(g.water>=0 && g.water<=100);
     assert.equal(r.canDo(g,'burn'),false);
   }
   return g;
 }
 test('Habitat '+mode+' supports eight species and rewards local management',()=>{
   const g=run(true);
   assert.equal(r.thriving(g).length,8);
   assert.equal(r.report(g).score,3);
   assert.ok(r.report(run(false)).score<3);
   assert.ok(g.events.some(e=>e.type===(mode===3?'logging':'surge')));
   assert.equal(r.canDo(g,'rotate'),false);
 });
}
test('Logging removes trees, animals respond later, restoration takes time',()=>{
 const r=RACE.createRace(3),g=r.newRace();
 g.t=239.75;
 for(const id of r.IDS){g.pop[id]=50;g.open[id]=true;}
 r.step(g);
 assert.equal(g.events.filter(e=>e.type==='logging').length,1);
 for(const id of ['mouse','bison','ferret','grasshopper','coyote']) assert.equal(g.impact[id],g.beforeStorm[id]);
 assert.ok(g.impact.yaupon<10 && g.biota.fungi>0);
 assert.ok(!r.canDo(g,'pea'));
 while(g.t<270)r.step(g);
 assert.ok(g.observed.bison<g.impact.bison);
 const start=g.pop.yaupon;
 assert.ok(r.act(g,'yaupon'));
 assert.equal(g.pop.yaupon,start);
 while(g.t<289)r.step(g);
 assert.equal(g.plantings.length,0);
 assert.equal(r.END,360);
});
test('Rodent cards show the third food source and all named links exist locally',()=>{
 for(let mode=0;mode<4;mode++){
  const r=RACE.createRace(mode);
  assert.ok(r.SPECIES.mouse.hurts.includes('yaupon'));
  for(const species of Object.values(r.SPECIES)){
   for(const key of [...species.helps,...species.hurts]){
    assert.ok(key==='soil'||r.IDS.includes(key));
   }
  }
 }
});
