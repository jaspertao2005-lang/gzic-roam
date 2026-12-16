import {clamp,len,land,mix,valid,hit,inside,PI,pathLog} from './plan.js'
import {entrances} from './sites.js'
import {path} from './grounds.js'
import {rect,box,rod,pool,shade,P,C} from './geometry.js'

// Connect the last few metres of pavement to each lobby before planting.
// Prefer a nearby true path over stepping into the middle of a traffic lane.
function routeTo(d,segments){
 const possible=[]
 for(const {start:[x,z],end:[X,Z],road,half} of segments){
  const dx=X-x,dz=Z-z,L=dx*dx+dz*dz
  if(L<.002)continue
  const u=d.X+3.81*d.s-x,v=d.Z+3.81*d.c-z
  const n=clamp((dx*u+dz*v)/L,0,1)
  for(let t of [n,n+.14,n-.14]){
   if(t<0||t>1)continue
   let a=x+dx*t,b=z+dz*t
   let f=(a-d.X)*d.s+(b-d.Z)*d.c,w=(a-d.X)*d.c-(b-d.Z)*d.s
   if(f<-.045||f>48||Math.abs(w)>36)continue
   const distance=len(f,w)
   if(distance>47)continue
   let score=distance+Math.abs(w)*.17+(road?3.6:0)
   if(f<2)score+=7-f
   if(road){
    const sign=((d.X-a)*dz-(d.Z-b)*dx)>0?1:-1
    a+=dz/Math.sqrt(L)*6.82*sign;b-=dx/Math.sqrt(L)*6.82*sign
   }
   possible.push({a,b,score})
  }
 }
 possible.sort((a,b)=>a.score-b.score)
 for(const {a,b} of possible){
  const x=d.X+3.38*d.s,z=d.Z+3.38*d.c
  let l=len(a-x,b-z),clear=true
  for(let t=0;t<1;t+=.54/Math.max(.55,l)){
   const X=mix(x,a,t),Z=mix(z,b,t)
   if(!valid(X,Z,.429)||hit(X,Z,.884,land(X,Z)+.15,.69)){clear=false;break}
  }
  if(clear)return [[d.X,d.Z],[x,z],[a,b]]
 }
 let last=1
 while(last<8&&valid(d.X+d.s*(last+.46),d.Z+d.c*(last+.46),.57))last+=.46
 return [[d.X,d.Z],[d.X+d.s*last,d.Z+d.c*last]]
}
export function linkPaths(){
 const pieces=pathLog.flatMap(s=>s.pts.slice(1).map((b,i)=>({start:s.pts[i],end:b,road:s.kind==='road',half:s.w*.5})))
 for(let i=0;i<entrances.length;i++){
  const d=entrances[i],{site:s}=d
  if(s.kind==='library')continue
  const route=routeTo(d,pieces)
  const clock=s.kind==='clock',h=land(d.X,d.Z),a=d.A
  const w=d.open?4.7:clock?2.46:3.91
  path(route,w,i%3?0xbfb8aa:0xb3b2ac,'entry',.0222+.00011*i)
  const Z=d.Z+d.c*1.703,X=d.X+d.s*1.703
  if(!d.open){
   rect(X,h+.071,Z,Math.min(w+2.135,s.w-.065),3.4,0xb6b2a2,P.pave,a)
   for(let v of [.65,.861,2.771]){
    rect(d.X+d.s*v,h+.077,d.Z+d.c*v,w+.044,.083,0x837e72,P.stone,a)
   }
   for(let j of [-1,1]){
    let x=X+j*(w*.5+.239)*d.c,z=Z-j*(w*.5+.239)*d.s
    rect(x,h+.079,z,.066,3.193,0x7e8179,P.metal,a)
    shade(x,z,.641,1.31,.38)
   }
   if(!clock){
    for(let j=-4;j<=4;j++)rect(X+.135*j*d.c,h+.078,Z-.135*j*d.s,.068,.762,0x787572,P.metal,a)
   }
  }
 }
}
