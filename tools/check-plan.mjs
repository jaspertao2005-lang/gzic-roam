import {bridges,roads,land,valid,hit,places,safe,inside,len,inWater,locationAt} from '../src/plan.js'
import assert from 'node:assert/strict'
for(const b of bridges){
 const ends=[b.at(0),b.at(1)]
 const er=ends.map(([x,y,z])=>inWater(x,z)?'water':'dry')
 console.log(b.name,er)
 assert.ok(b.y(.5)>0)
}
for(let p of places)console.log(p.code,p.name,locationAt(p.sx,p.sz).join('/'),valid(p.sx,p.sz))
for(let i=0;i<roads.length;i++){
 const a=roads[i];let bad=[]
 for(let j=1;j<a.length;j++){
  let [x,z]=a[j-1],[X,Z]=a[j],l=len(X-x,Z-z)
  for(let k=0;k<=l;k++){
   let u=x+(X-x)*k/l,v=z+(Z-z)*k/l
   if(!valid(u,v,1.35))bad.push([u.toFixed(1),v.toFixed(1)])
  }
 }
 if(bad.length)console.log('road',i,bad[0],bad.at(-1),bad.length)
}
