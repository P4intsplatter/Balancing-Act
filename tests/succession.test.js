import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const rules=readFileSync(new URL('../race.html',import.meta.url),'utf8').match(/<script id="rules">([\s\S]*?)<\/script>/)[1];
const r=new Function(rules+';return SUCCESSION')();
test('Bare rock lacks plants and developed soil, surviving soil supports immediate growth',()=>{
 const a=r.start(false),b=r.start(true);
 assert.equal(r.soil(a),0);
 assert.equal(r.advance(a,4),false);
 assert.equal(a.t,0);
 assert.ok(r.advance(b,4));
 for(let i=0;i<25;i++)r.advance(a,-1);
 assert.equal(r.score(a),0);
});
test('Succession supports an independent food web after intervention ends',()=>{
 const g=r.start(false,{3:"Gusts",6:"Nest building",8:"Rain",10:"Dry spell",13:"Gusts",16:"Rain",18:"Dry spell",21:"Rain"});
 for(const id of [0,1,1,3,3,0,2,2,3,2,5,8,4,5,7,6,9,4,9,6])
   assert.ok(r.advance(g,id));
 assert.equal(g.t,20);
 assert.ok(!r.advance(g,6));
 for(let i=0;i<5;i++)r.advance(g,-1);
 assert.equal(r.score(g),3);
 assert.ok(g.finds.beetle && g.finds.fir);
 assert.ok(g.first<g.web);
 assert.ok(!r.advance(g,-1));
});
test('Ground cover limits rain erosion',()=>{
 const a=r.start(true),b=r.start(true);
 a.t=b.t=7;
 a.p[2]=90;
 r.advance(a,-1);r.advance(b,-1);
 assert.ok(a.mineral>b.mineral);
});
test('Fixation needs humus and a host, generic litter cannot feed millipedes',()=>{
 const g=r.start(false,{3:"Gusts",6:"Nest building",8:"Rain",10:"Dry spell",13:"Gusts",16:"Rain",18:"Dry spell",21:"Rain"});
 g.litter=80;
 g.p[5]=18;
 assert.equal(r.advance(g,8),false);
 g.humus=25;
 g.p[5]=0;
 assert.equal(r.advance(g,8),false);
 assert.equal(r.advance(g,9),false);
 g.p[5]=20;
 g.mineral=50;
 assert.ok(r.advance(g,8));
 assert.ok(g.fixed>0);
 assert.equal(g.leaves,0);
 g.p[3]=32;
 g.p[7]=25;
 r.advance(g,-1);
 assert.ok(r.advance(g,9));
 assert.ok(g.shredded>0);
});
test('Natural losses occur on the chosen turn without a shelter action',()=>{
 for(const [event,id] of [['Gusts',1],['Nest building',2],['Dry spell',5]]){
  const exposed=r.start(true,{1:event}),control=r.start(true,{});
  exposed.p[id]=control.p[id]=30;
  assert.equal(r.advance(exposed,-2),false);
  assert.ok(r.advance(exposed,0));
  r.advance(control,0);
  assert.ok(exposed.p[id]<control.p[id]);
  assert.equal(exposed.t,1);
  assert.match(exposed.note,/−/);
 }
});
test('A lapse in year 20 rules out the continuous web award',()=>{
 const g=r.start(true);
 g.p.fill(30);
 g.history=Array.from({length:6},()=>({web:true,active:true}));
 g.history[0].active=false;
 assert.equal(r.score(g),2);
});
test('Rain cannot wash away more grains than are present',()=>{
 const g=r.start(false,{1:'Rain'});
 r.advance(g,-1);
 assert.equal(g.mineral,.28);
});
