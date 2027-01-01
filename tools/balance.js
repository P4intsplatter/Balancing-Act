import {readFileSync} from 'node:fs';
const rules=readFileSync(new URL('../race.html',import.meta.url),'utf8').match(/<script id="rules">([\s\S]*?)<\/script>/)[1];
const r=new Function(rules+';return SUCCESSION')();
let seed=66;
const random=()=> (seed=seed*16807%2147483647)/2147483647;
const seasons=Array.from({length:512},()=>r.seasons(random));
for(const [name,plan] of Object.entries({
 crust:[0,1,1,3,3,0,2,2,3,2,5,8,4,5,7,6,9,4,9,6],
 recoveryMatched:[0,1,1,3,3,0,2,2,3,2,5,8,4,5,7,6,9,4,9,6],
 lichen:[1,0,1,0,3,2,3,2,3,5,5,8,4,7,5,6,9,4,9,6],
 recovery:[4,5,8,7,6,9,6,4,5,7,9,4,6,5,7,4,9,5,4,6],
 unlock:[],wait:[-1]
})){
 const stars=[0,0,0,0],years=[],soil=[];
 for(const events of seasons){
  const g=r.start(name.startsWith('recovery'),events);
  for(let j=0;j<25;j++){
   const id=name==='unlock'?g.p.findIndex((v,k)=>!v&&!r.need(g,k)):plan[j]??-1;
   if(!r.advance(g,id))r.advance(g,-1);
  }
  stars[r.score(g)]++;
  if(g.web!==null)years.push(g.web);
  if(g.first!==null)soil.push(g.first);
 }
 const median=a=>a.sort((a,b)=>a-b)[Math.floor(a.length/2)]??'—';
 console.log(name,stars,'median soil / web',median(soil),median(years));
}
