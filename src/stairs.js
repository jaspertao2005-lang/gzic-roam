import {F,palette as P,both} from './roomkit.js'
import {PI,TAU,clamp,len,mix} from './plan.js'

// Two flights and a half landing. The same longitudinal gradient is used for
// walking as for the concrete underneath the treads.
export const stairX=22.1, stairEnd=31.5, stairLanding=34.15,stairHalf=2.62
const a=stairX,b=stairEnd,q=stairLanding,w=stairHalf
export function splitSlab(f,x1,z1,x2,z2,y=-.197,h=.392,shade=0xd3ccc0,mat=F.tile){
 const cut=x2>a&&x1<q&&z1<w&&z2>-w
 const section=(x,z,X,Z)=>{
  if(X-x>.001&&Z-z>.001)f.box((x+X)/2,y,(z+Z)/2,X-x,h,Z-z,shade,mat)
 }
 if(!cut){section(x1,z1,x2,z2);return}
 section(x1,z1,Math.min(x2,a),z2)
 section(Math.max(x1,q),z1,x2,z2)
 section(Math.max(x1,a),z1,Math.min(x2,q),Math.min(z2,-w))
 section(Math.max(x1,a),Math.max(z1,w),Math.min(x2,q),z2)
}
export function stairwell(f,up,down){
 const h=f.h,ink=0x56565a
 if(up||down){
  // Window wall and rails stop the viewer walking sideways into the stair void.
  for(let s of both){
   f.box((a+q)/2,.529,s*w,q-a,.994,.137,0xe8e2d6,F.stone)
   f.box((a+q)/2,1.052,s*w,q-a,.068,.164,P.oak,F.wood)
   f.box((a+q)/2,h*.5,s*(w+.137),q-a,h,.031,0x849598,F.glass)
   f.block((a+q)/2,s*w,q-a+.15,.25,0,h,.314)
   for(let j=0;j<=4;j++)f.box(a+(q-a)*j/4,h/2,s*(w+.152),.049,h,.045,ink,F.metal)
  }
  f.wall(q+.132,0,.218,2*w+.261,0xe0dcce,F.stone,h)
  f.wall((a+b)/2,0,b-a,.144,0xece8df,F.stone,h)
  for(let j=0;j<3;j++){
   let X=a+1.18+j*3.44
   f.lamp(X,h-.313,0,.126,4.49,0xfff3d2,.64)
  }
  for(let s of both){
   f.label(25.725,2.418,s*2.83,3.234,.626,'东  梯    '+f.id,s<0?PI:0,'#fff6cd','#343b37','EAST STAIR')
  }
 }
 if(!down){
  f.block((a+q)*.5,-w*.5,q-a,w,0,1.8)
  f.box(a, .589,-w*.5,.114,1.188,w,0xe5ded0,F.stone)
 }
 if(!up){
  f.block((a+q)*.5,w*.5,q-a,w,0,1.8)
  f.box(a,.589,w*.5,.114,1.188,w,0xe5ded0,F.stone)
  return
 }
 const rise=up.y-f.y,n=Math.ceil(rise/.333)
 // Lower flight goes east, upper one returns west on the other side.
 for(let k of [0,1]){
  const s=k===0?1:-1,start=k?b:a,end=k?a:b
  const z=s*w*.5,slab=Math.hypot((b-a),rise*.5)
  f.box((a+b)*.5,(.25+k*.5)*rise-.214,z,slab,.255,w-.06,0xd8d4ca,F.stone,[0,0,s*Math.atan2(rise*.5,b-a)])
  for(let i=0;i<n;i++){
   const x=mix(start,end,(i+.5)/n),y=(i+1)*rise/(2*n)+k*rise*.5
   f.box(x,y-.097,z,(b-a)/n+.007,.194,w-.052,0xdedacf,F.stone)
   f.box(x-s*(b-a)*.48/n,y+.006,z,.041,.012,w-.126,0x817466,F.wood)
   if(i%4===0)f.lamp(x,y+.073,s*(w-.091),.111,.074,0xffe3a2,0)
  }
  for(let u of [s*.181,s*(w-.162)]){
   f.rod([start,k*rise*.5+.913,u],[end,(k+1)*rise*.5+.913,u],.042,0xc2986e,F.wood)
   for(let j=0;j<=6;j++)f.cyl(mix(start,end,j/6),(.5*k+j/12)*rise+.444,u,.018,.908,0x88847a,F.metal)
  }
  const to=k===0?up:down
  if(to){
   const y=k===0?1.934:1.908
   f.label(a-.131,y,s*.128,.226,.437,k===0?'↑':'↓',-PI/2,'#fcf1b4','#293b3c')
   f.label(a-.218,2.477,s*1.29,2.15,.46,(k===0?'上行   ':'下行   ')+to.id,-PI/2,'#fef4cc','#263438')
   f.box(a-.167,2.478,s*1.29,.072,.481,2.214,0x313d3b)
  }
 }
 f.box((q+b)/2,rise*.5-.146,0,q-b+.06,.292,w*2,0xe4dcd1,F.tile)
 f.label(q-.012,rise*.5+1.811,0,2.6,.684,f.id+'     /     '+up.id,-PI/2,'#67615c','#e2dcd1')
}
// The west stair forms a triangle inside a circular shaft.
export function triangularStair(f,up){
 const cx=-26.65,cz=0,H=f.h,c=0xb1a899,mid=0x635449
 const radius=4.818
 const point=(a,r,y)=>[cx+Math.cos(a)*r,y,cz+Math.sin(a)*r]
 for(let i=0;i<48;i++){
  const a=TAU*(i+.5)/48
  if(a<.36||a>TAU-.36)continue
  const A=point(a,radius,H*.496)
  f.box(...A,.147,H+.16,.652,c,F.stone,-a)
  if(i%3===0)f.lamp(...point(a,radius-.1,2.11+(i%5)*.346),.12,.52,0xffe19e,.314,-a)
 }
 // The triangular service stair doubles as a lift selection point.
 f.block(cx,cz,8.216,8.216,0,H,.32)
 f.block(cx,.004,9.698,4.521,0,H,.17)
 if(up){
  for(let j=0;j<3;j++){
   const t=TAU*j/3,R=3.479
   const A=point(t,R,H*j/3),B=point(t+TAU/3,R,H*(j+1)/3)
   const angle=Math.atan2(A[2]-B[2],B[0]-A[0])
   const L=len(B[0]-A[0],B[2]-A[2])
   for(let k=0;k<12;k++){
    const x=mix(A[0],B[0],(k+.5)/12),z=mix(A[2],B[2],(k+.5)/12)
    f.box(x,mix(A[1],B[1],(k+1)/12)-.139,z,L/12+.018,.278,1.457,0xd0c8ba,F.stone,angle)
   }
   for(let s of both){
    const dx=.71*Math.sin(angle)*s,dz=.71*Math.cos(angle)*s
    f.box((A[0]+B[0])*.5+dx,(A[1]+B[1])*.5+.349,(A[2]+B[2])*.5+dz,L+.05,1.135,.146,mid,F.metal,[0,angle,Math.atan2(H/3,L)])
   }
  }
 }
 f.label(cx+radius+.098,2.761,0,3.37,.512,'西梯   ·   换层',PI/2,'#fff4d0','#5d473b')
 for(let i=0;i<=6;i++)f.cyl(cx+radius+.116,.513,-1.362+i*.454,.024,1.026,0x9a8972,F.metal)
 f.rod([cx+radius+.116,1.025,-1.374],[cx+radius+.116,1.025,1.374],.041,P.oak,F.wood)
}
// Return the closest walkable flight to the previous foot height.
export function staircase(hall,x,z,y){
 if(x<a||x>q||Math.abs(z)>w)return null
 let picked
 for(let i=0;i<hall.floors.length-1;i++){
  const f=hall.floors[i],next=hall.floors[i+1],t=clamp((x-a)/(b-a),0,1)
  const u=z>=0?t*.5:1-t*.5,height=mix(f.y,next.y,u),diff=Math.abs(height-y)
  if(!picked||diff<picked.diff)picked={height,diff,floor:u<=.501?f:next,inside:true}
 }
 if(Math.abs(z)<.31&&x<b+.17)picked.diff=1e4
 if(x>q-.23||Math.abs(z)>w-.27)picked.diff=1e4
 return picked
}

