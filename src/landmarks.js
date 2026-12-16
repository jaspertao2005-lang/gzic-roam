import {register} from './sites.js'
import * as T from 'three'
import {PI,TAU,clamp,len,mix,rand,range,pick,block,land} from './plan.js'
import {C,P,box,cyl,primitive,beam,plank,rod,rect,quad,flat,surface,shape,facePanel,ring,mid,sign,glow,pool,shade,footprint,color} from './geometry.js'

const both=[-1,1]
export function createLibrary(){
 const z=134,bottom=8.15,top=29.6
 register('E3','library',0,z,90,88,0,24.74,4.59)
 const glass=0x466675,metal=0xa8b0ae,red=0xc17053
 // Two reading wings, a traversable skylit atrium and an open terrace.
 rect(0,4.535,z,108,111,0xd8d3c6,P.pave)
 block(0,z,112.6,110,31.18,28.8)
 block(0,z-50.2,47,8,18.27,12.06)
 for(let s of both){
  footprint(27.7*s,z,35.4,88,top,0,4.1)
  // Match the outward rake of the fins while leaving the ground-floor opening clear.
  for(let i=0;i<8;i++){
   const h=mix(bottom,top,i/8),off=(i+1)*1.3
   block(0,z+s*(44.55+off),92+off*2,3.2,h+2.8,h)
   block(s*(45.65+off),z,3.2,90+off*2,h+2.8,h)
  }
  box(27.7*s,6.23,z,35.35,3.45,87.9,glass,P.curtain)
  box(27.7*s,17.6,z,35.35,19.4,87.9,0x334f5a,P.glass)
  for(let q of both){
   box(s*27.7,6.18,z+q*44,35.2,3.3,.15,0x617883,P.curtain)
   for(let j=0;j<=14;j++)box(s*(10.2+j*2.48),6.23,z+q*44.13,.13,3.42,.14,metal,P.metal)
   for(let j=0;j<=7;j++)cyl(s*(10.4+j*4.95),6.23,z+q*45.5,.19,3.5,C.white)
   // The plates lean out in both horizontal directions. Each fin is a solid blade.
   const f=(i,t,off=0)=>[s*(5.6+39.9*i+10.55*t),mix(bottom,top,t),z+q*(44.3+10.4*t+off)]
   quad(f(0,0),f(1,0),f(1,1),f(0,1),glass,P.curtain,[0,-.426,q*.905])
   for(let i=0;i<=21;i++){
    const t=i/21
    const a=f(t,0,1.3),b=f(t,1,1.3),b2=f(t,1,0),a2=f(t,0,0)
    const tint=color(red,range(.91,1.09))
    beam(a,b,.38,.41,tint,P.blade)
    quad(a,b,b2,a2,color(tint,.89),P.blade,[s*.91,-.42,0])
    beam(a2,b2,.22,.24,0x884834,P.metal)
   }
   for(let i=0;i<=4;i++){
    const t=i/4
    beam(f(0,t,.14),f(1,t,.14),.25,.33,i===4?red:0x97614d,P.blade)
   }
   // Plane facing east / west, with a broad glass opening on each side.
   const side=(u,t,off=0)=>[s*(45.5+10.55*t+off),mix(bottom,top,t),z+q*(6.5+37.8*u+10.4*t)]
   quad(side(0,0),side(1,0),side(1,1),side(0,1),glass,P.curtain,[s*.905,-.426,0])
   for(let i=0;i<=21;i++){
    const t=i/21,a=side(t,0,1.17),b=side(t,1,1.17)
    const tint=color(red,range(.92,1.08))
    beam(a,b,.4,.4,tint,P.blade)
    quad(a,b,side(t,1),side(t,0),color(tint,.86),P.blade,[0,-.42,q*.91])
   }
   beam(side(0,1,1.13),side(1,1,1.13),.42,.5,red,P.blade)
   for(let i=0;i<5;i++)box(s*(15+i*7.1),6.1,z+q*45.7,.64,3.12,.62,0xd1c9b6,P.stone)
  }
  // Recessed reflected glazing in the two notches.
  quad([s*45.5,bottom,z-6.55],[s*45.5,bottom,z+6.55],[s*56.05,top,z+16.95],[s*56.05,top,z-16.95],0x88abb3,P.curtain,[s*.906,-.424,0])
  box(27.35*s,8.04,z,36,.44,90,0xede3d4,P.metal)
  box(27.6*s,28.9,z,36.3,1.1,88,0xddd9ce,P.stone)
  box(35.96*s,29.24,z,40.15,.51,109.5,0xb3b2a9,P.slate)
  box(35.5*s,29.63,z,41,.45,1.2,C.white)
  for(let a of both)box(35.6*s,29.62,z+a*54.5,41,.55,.54,red,P.blade)
  box(s*55.9,29.62,z,.52,.55,109.5,red,P.blade)
  for(let i=0;i<4;i++){
   box(s*33.5,30,z-36+24*i,30,1.2,11.8,0xe0dbcf,P.stone)
   box(s*33.5,30.68,z-36+24*i,30.35,.26,12.2,0xf7f2e8)
   box(s*39,30.25,z-29+24*i,8,1.4,2,0xacbabc,P.rib)
  }
  for(let i=0;i<4;i++){
   const y=9.26+i*4.88
   box(s*9.3,y,z,4.45,.62,86,C.chalk,P.stone)
   box(s*7.12,y+.65,z,.15,1.05,86,0xb2b8b6,P.frost)
   box(s*7.12,y+1.24,z,.24,.11,86,C.white)
   box(s*7.33,y-.29,z,.11,.15,85,C.warm,P.lamp)
   for(let j=-3;j<=3;j++)box(s*9.93,y+2.22,z+j*12,.31,4.65,.42,0xede7d8)
  }
  for(let j=-4;j<=4;j++){
   const zz=z+j*9.4
   box(s*9.2,6.94,zz,.52,5.1,.52,0xf3efdc)
   block(s*9.2,zz,.52,.52,9.51,4.2)
   box(s*9.92,6.51,zz+4.3,.19,3.8,6.65,0x6c8793,P.window)
   pool(s*6,zz,7,.62)
   if(j%2===0){
    block(s*6,zz,1.7,4.75,5.18,4.32)
    box(s*6,4.76,zz,1.7,.5,4.7,C.wood,P.wood)
    box(s*6,5.07,zz,1.76,.15,4.78,C.chalk)
   }
  }
  box(s*7.4,6.37,z+44,3.5,3.65,.2,glass,P.curtain)
  box(s*7.4,6.37,z-44,3.5,3.65,.2,glass,P.curtain)
  const f=(i,t,o=0)=>[s*(5.6+10.55*t)*i,mix(bottom,top,t),z+s*0+o]
  for(let q of both){
   const pt=(i,t)=>f(i,t,q*(43.76+10.4*t))
   quad(pt(0,0),pt(1,0),pt(1,1),pt(0,1),0x7799a6,P.curtain,[0,-.43,q*.9])
   for(let j=0;j<=6;j++)beam(pt(j/6,0),pt(j/6,1),.115,.15,0xa3b4b5,P.metal)
   beam(pt(0,1),pt(1,1),.38,.55,C.stone)
  }
 }
 box(0,8.1,z+44,14.6,.67,3.6,0xbfb8ae,P.metal)
 sign(0,7.36,z+45.87,10.2,.96,'图 书 馆    LIBRARY',0,'#ffefcd','#27373c')
 for(let i=0;i<=28;i++){
  const zz=z-53.8+3.85*i
  box(0,30.3,zz,32.9,1.67,.67,0xf8f4eb)
  if(i<28)box(0,29.73,zz+1.92,32.3,.09,3.19,0xccdadc,P.frost)
 }
 // North observation lounge, terrace and garden stairs
 box(0,15.3,z-50.1,46.4,6,6.2,C.white)
 box(0,15.5,z-53.25,44,4.56,.22,0x25434c,P.curtain)
 box(0,12.38,z-53,47,.5,4.65,C.white)
 box(0,17.94,z-53,47,.59,4.65,C.white)
 // Two real walkable levels share the north forecourt. A recessed glass foyer
 // faces the water under the reading terrace, which has independent upper doors.
 box(0,4.397,79.116,46,.338,22.29,0xe8e3d9,P.pave)
 rect(0,.096,67.49,24.946,46.26,0xbfc1b2,P.pave)
 for(let k of both){
  const x=k*12.671
  box(x,2.142,79.19,.22,4.236,22.482,0x749083,P.stone)
  box(k*13.12,2.134,68.109,2.814,4.363,.561,0x73938c,P.metal)
  const o=k*14.2,a=k*18.4
  quad([o,4.58,68.21],[a,.045,68.21],[k*12.687,.045,68.21],[k*12.687,4.58,68.21],0x719589,P.stone,[0,0,-1])
  beam([k*14.4,4.589,67.981],[k*18.811,.044,67.981],.406,.628,0xefead4,P.stone)
  for(let j=0;j<5;j++){
   const u=k*(2.12+j*2.097)
   box(u,2.129,90.461,.083,4.168,.18,0x464e4e,P.metal)
   box(u+k*1.038,2.08,90.474,2.053,4.098,.052,0x42636a,P.curtain)
  }
  for(let j=0;j<6;j++){
   const u=k*(2.05+j*1.804)
   box(u,4.18,69.91,.092,.073,1.94,0xffe9bb,P.lamp)
   pool(u,70.4,3.85,.56)
  }
  // Twin flights are set into the lawn, each with a steel handrail.
  for(let j=0;j<29;j++){
   const y=(j+1)*4.5/29,zz=46+(j+.5)*22/29
   box(k*20.833,y-.054,zz,3.862,.198,.784,0xd3d1bf,P.stone)
  }
  for(let edge of [-1,1]){
   const x=k*20.833+edge*1.897
   rod([x,1.057,46.04],[x,5.553,68.102],.042,0x56493b,P.metal)
   for(let n=0;n<=10;n++)rod([x,.039+n*.45,46+n*2.2],[x,1.042+n*.45,46+n*2.2],.032,0x737e7b,P.metal)
  }
 }
 box(0,4.292,68,29.172,.633,.638,0xe3dfcd,P.stone)
 box(0,1.638,90.444,4.168,3.282,.049,0x2d4850,P.curtain)
 box(0,3.56,90.273,5.13,.477,.481,0x324e49,P.metal)
 sign(0,3.549,89.99,4.442,.372,'图书馆   1F   LIBRARY',PI,'#f6eacd')
 box(0,7.478,89.67,8.12,.611,.61,0x274440,P.metal)
 sign(0,7.47,89.342,6.44,.528,'图书馆   2F   LIBRARY',PI,'#f6eacd')
 for(let s of both){
  for(let j=0;j<17;j++){
   let x=s*(.344+j*1.145)
   rod([x,4.48,68],[x,5.527,68],.036,0x723c24,P.metal)
  }
  block(s*9.421,67.96,18.891,.151,5.573,4.49)
  rod([0,5.545,68],[s*18.852,5.545,68],.057,0x614d38,P.wood)
 }
 for(let s of both){
  box(22.8*s,4.99,78,.22,1.1,19,C.stone)
  plank([s*22.8,4.44,68],[s*27,.04,46],1.1,.55,0xe1dcd1)
  // Walkways transition to the flanking staircases outside the railing.
 }
 for(let i=0;i<30;i++){
  const y=.15*(i+1),zz=218-(i+.5)*28/30,w=38-i*.59
  box(0,y-.108,zz,w,.25,.964,i%5===4?0xd0c8b8:0xe3ddd1,P.stone)
  if(i%5===4)box(0,y+.023,zz+.4,w-.5,.025,.06,0xfbeacf,P.lamp)
 }
 for(let s of both){
  plank([s*19,.33,218],[s*10.7,4.81,190],.6,.63,C.white)
  for(let j=0;j<11;j++){
   const t=j/10;rod([s*(18-8*t),.1+4.5*t,218-28*t],[s*(18-8*t),1.08+4.5*t,218-28*t],.04,C.metal)
  }
  rod([18*s,1.08,218],[10*s,5.58,190],.055,C.metal)
  for(let j=0;j<=10;j++){
   const xx=s*(11+j*4.1)
   rod([xx,4.5,189],[xx,5.52,189],.035,C.metal)
  }
  rod([10.9*s,5.52,189],[52*s,5.52,189],.06,C.metal)
 }
 for(let s of both)for(let z0 of [87,103,120,137,154,171]){
  pool(s*47,z0,12,.67);glow(s*45.6,7.86,z0,.84)
 }
 for(let i=-4;i<=4;i++)pool(i*10,187,10,.63)
}

export function hipRoof(x,y,z,w,d,h=3,paint=C.roof){
 const along=w>=d,u=along?w/2:d/2,v=along?d/2:w/2,r=Math.max(.02,u-v*.7)
 const point=(a,b,t=0)=>along?[x+a,y+t,z+b]:[x+b,y+t,z+a]
 box(x,y-.4,z,w-.8,.6,d-.8,0x384b4c,P.wood)
 box(x,y-.13,z,w,.23,d,0xdfdaca)
 for(let s of both){
  quad(point(-u,v*s),point(u,v*s),point(r,0,h),point(-r,0,h),paint,P.tile,along?[0,.96,s*.28]:[s*.28,.96,0])
  surface([point(s*u,v),point(s*u,-v),point(s*r,0,h)],color(paint,.92),P.tile,along?[s*.32,.94,0]:[0,.94,s*.32])
  for(let q of both)rod(point(s*u,q*v,.04),point(s*r,0,h+.03),.135,0x649486,P.tile)
  beam(point(-u,s*v),point(u,s*v),.22,.23,0x90ac98)
 }
 rod(point(-r,0,h+.07),point(r,0,h+.07),.23,0x638b7a,P.tile)
}
const hands=[]
export function clockTower(x,z,base=0,scale=1){
 const brick=0xb86b52,sc=scale
 const bx=(dx,y,dz,w,h,d,c,p)=>box(x+dx*sc,base+sc*y,z+dz*sc,w*sc,h*sc,d*sc,c,p)
 bx(0,13,0,4.52,26,4.52,brick,P.brick)
 bx(0,.33,0,5,.66,5,0x93513c,P.brick)
 footprint(x,z,4.58*sc,4.58*sc,base+35.2*sc)
 register((x<0?'D':'F')+(z<100?'4':'2'),'clock',x,z,4.55*sc,4.55*sc,0,3.46)
 bx(0,26,0,4.7,.4,4.7,brick,P.brick)
 bx(0,28.45,0,3.73,5,3.73,0x2f2925)
 for(let q of both){
  for(let s of both){
   bx(2*q,28.4,2*s,.54,5.2,.54,brick,P.brick)
   bx(.76*q,28.99,2.045*s,.43,6,.46,brick,P.brick)
   bx(2.045*q,28.99,.76*s,.46,6,.43,brick,P.brick)
   const a=[x+q*2.37*sc,base+sc*30.8,z+s*2.37*sc]
   beam(a,[x,base+sc*33,z+s*2.37*sc],.43,.48,brick,P.brick)
   beam(a,[x+q*2.37*sc,base+sc*33,z],.46,.46,brick,P.brick)
  }
  for(let h of [5.6,11.7,17.8]){
   bx(0,h,2.265*q,.22,1.86,.065,0x352d2b)
   bx(2.265*q,h,0,.065,1.86,.22,0x352d2b)
  }
  bx(0,25.9,2.37*q,2.15,.25,.73,0x565650)
  bx(2.37*q,25.9,0,.73,.25,2.15,0x565650)
  bx(0,28.83,2*q,.075,4.3,.05,C.warm,P.lamp)
  bx(2*q,28.83,0,.05,4.3,.075,C.warm,P.lamp)
  const roof=(a,b)=>[x+a*sc,base+(33.22-Math.abs(a*b)*.39)*sc,z+b*sc]
  const tip=[x,base+35.1*sc,z]
  for(let s of both){
   surface([roof(q*2.48,s*2.48),roof(0,s*2.48),tip],C.roof,P.tile,[q*.58,.72,s*.38])
   surface([roof(q*2.48,s*2.48),roof(q*2.48,0),tip],C.roof,P.tile,[q*.38,.72,s*.58])
   rod(roof(q*2.48,s*2.48),tip,.065,0x739787)
  }
 }
 for(let i=0;i<4;i++){
  const a=PI*i/2,nx=Math.sin(a),nz=Math.cos(a),y=base+23.14*sc
  const cx=x+2.31*sc*nx,cz=z+2.31*sc*nz
  sign(cx,y,cz,2.64*sc,2.64*sc,'clock',a,'#fff','',null,(ctx,w,h)=>{
   ctx.translate(w/2,h/2);ctx.scale(w/2,h/2)
   ctx.beginPath();ctx.arc(0,0,.96,0,TAU);ctx.fillStyle='#fff7e0';ctx.fill();ctx.lineWidth=.041;ctx.strokeStyle='#594c41';ctx.stroke()
   ctx.fillStyle='#473e39';for(let j=0;j<60;j++){ctx.rotate(TAU/60);const t=j%5===4;ctx.fillRect(t?-.026:-.008,-.88,t?.052:.016,t?.21:.054)}
  })
  hands.push([cx+.047*nx,y,cz+.047*nz,a,sc])
  glow(x+nx*2.82,y,z+nz*2.82,1.62,0xffedc0)
 }
 cyl(x,base+35.53*sc,z,.062,1.29*sc,C.dark)
 pool(x,z,11,.8)
}
export function clockHands(scene){
 const arms=[],material=new T.MeshBasicMaterial({color:0x402e2b})
 for(let [x,y,z,angle,s] of hands){
  const local=new T.Group();local.position.set(x,y,z);local.rotation.y=angle;scene.add(local)
  for(let k=0;k<2;k++){
   const l=(k?.9:.62)*s,mesh=new T.Mesh(new T.BoxGeometry((k?.084:.112)*s,l,.05).translate(0,l*.41,.05*k),material)
   local.add(mesh);arms.push({k,mesh})
  }
 }
 return t=>{for(let {k,mesh} of arms)mesh.rotation.z=-TAU*(k?t:t/12)}
}


function courtyardWing(x,z,w,d,h,brick,roof=true){
 const base=x<0?'D3':'F3',store=x<0&&x> -145&&z===191
 register(store?'D3e':base,store?'books':x<0?'experiment':'teaching',x,z,w,d,0,4.02)
 footprint(x,z,w,d,h+(roof?3:0))
 box(x,h*.5,z,w,h,d,brick,P.brick)
 const height=h-5.82
 box(x,h-1.62,z,w+.04,3.12,d+.04,0x416073,P.curtain)
 for(let i=0;i<4;i++){
  const a=i*PI/2,nx=Math.sin(a),nz=Math.cos(a),L=(i%2?d:w),D=(i%2?w:d),n=Math.round((L-1)/3.18),step=(L-1)/n
  const panel=(u,y,out,W,H,th,c,p=0)=>box(x+nx*(D/2+out)+nz*u,y,z+nz*(D/2+out)-nx*u,W,H,th,c,p,a)
  panel(0,h-2.88,.23,L+.48,.3,.68,0x924939,P.brick)
  panel(0,h-3.17,.15,L-.56,.2,.47,0x663d2f)
  for(let j=0;j<n;j++){
   const u=-L/2+.5+(j+.5)*step
   panel(u,(h-3.8+4.3)/2,.055,step*.70,h-8.1,.115,0x537582,P.window)
   panel(u-step*.38,(h-3.8+4.3)/2,.25,.22,h-8.12,.48,color(brick,.86),P.brick)
   panel(u+step*.38,(h-3.8+4.3)/2,.25,.24,h-8.12,.48,brick,P.brick)
   panel(u,1.77,.07,step*.53,3.46,.13,0x314e5b,P.darkGlass)
   panel(u,3.72,.11,.16,.58,.18,C.dark)
   panel(u,h-1.42,.09,.111,2.64,.22,0x354044)
  }
  const rows=Math.round(height/4.5)
  for(let j=0;j<=rows;j++){
   const y=4.26+(h-8.2)*j/rows
   panel(0,y,.2,L-.2,.52,.48,brick,P.brick)
   if(j>0)panel(0,y-.33,.42,L-.36,.105,.64,0xb7aaa0,P.metal)
  }
 }
 if(roof)hipRoof(x,h,z,w+2.8,d+2.8,3.45)
 else box(x,h,z,w+.7,.5,d+.7,C.stone)
}
function archPortal(x,z,orient=1){
 const brick=0xb4644b,dep=14
 const arch=[[-10,0],[-5.3,0]]
 for(let i=0;i<=22;i++){const a=PI*(1-i/22);arch.push([5.3*Math.cos(a),.73+5.05*Math.sin(a)])}
 arch.push([5.3,0],[10,0],[10,9.86],[-10,9.86])
 shape(arch,[],dep,x,0,z,brick,P.brick)
 for(let s of both){
  footprint(x+s*7.74,z,4.94,dep,28)
  box(x+s*9.56,17.69,z,1.84,17.42,14.2,brick,P.brick)
  const zz=z+s*(dep/2+.4)
  for(let i=0;i<23;i++){
   const pt=(a,r)=>[x+Math.cos(a)*r,.72+(r-.23)*Math.sin(a),zz]
   const t=i*PI/23,t2=(i+1)*PI/23
   quad(pt(t,5.31),pt(t2,5.31),pt(t2,5.72),pt(t,5.72),color(brick,.77+(i%2)*.09),P.brick,[0,0,s])
  }
  box(x,9.34,zz,6,.46,1.8,0xd5c3af)
  box(x,8.96,zz,4.25,.25,1.02,0x734537)
  box(x,18.05,z+s*6.8,16.78,16.4,.47,0x446677,P.curtain)
  for(let j=-3;j<=3;j++){
   let high=30.1-Math.abs(j)*1.51
   box(x+j*2.48,(high+10)/2,z+s*8,.61,high-10,1.28,brick,P.brick)
  }
  for(let j of both)beam([x+j*7.48,25.4,z+s*8],[x,30.23,z+s*8],.72,1.32,brick,P.brick)
  box(x,8.28,z+s*7.16,.38,.43,.28,0x886349,P.metal)
  glow(x,5.35,z+5.9*s,1.05)
  pool(x,z+7*s,12,.77)
 }
 block(x,z,11,14,29,5.73,0,true)
 box(x,18.1,z,17.3,16.42,13.8,0x4a5c61,P.curtain)
 box(x,26.45,z,17.25,.4,13.9,C.stone)
 for(let s of both){
  quad([x,30,z-7.1],[x,30,z+7.1],[x+s*7.45,25.6,z+7.1],[x+s*7.45,25.6,z-7.1],0xa65946,P.tile,[s*.51,.85,0])
  surface([[x,30,z+7*s],[x+7.5,25.5,z+s*7],[x-7.5,25.5,z+s*7]],0x5e7f87,P.glass,[0,0,s])
 }
 for(let i=0;i<7;i++){
  const zz=z-6+i*2
  box(x,5.71,zz,2.1,.06,.07,C.warm,P.lamp)
 }
}
function moonWindow(x,z,h,tag,angle){
 const circle=Array.from({length:48},(_,i)=>[4.13*Math.cos(i*TAU/48),h-6.2+4.13*Math.sin(i*TAU/48)])
 const brick=0xac6049,s=Math.sin(angle),c=Math.cos(angle)
 shape([[-7,0],[7,0],[7,h],[-7,h]],[circle],1.2,x,0,z,brick,P.brick,angle)
 const at=(u,y,d)=>[x+s*d+c*u,y,z+c*d-s*u]
 for(let k=0;k<3;k++){
  const t=k%2?1:-1,y=h-10.2+k*2.7
  plank(at(t*4,y,-1.66),at(-t*4,y+2.7,-1.66),.54,1.12,C.stone)
  rod(at(t*4,y+.64,-1.66),at(-t*4,y+3.34,-1.66),.045,C.metal)
 }
 sign(...at(-5.04,h-1.6,.67),2.89,1.46,tag,angle)
 block(x,z,14,1.3,h,0,angle)
}
export function createColleges(){
 for(let s of both){
  const x=155*s,tag=s<0?'D3':'F3'
  const brick=s<0?0xba6b4f:0xc17157
  for(let q of both){
   const z=q<0?91:191
   archPortal(x,z)
   for(let k of both){
    courtyardWing(x+k*31,z,41.8,23,24,brick)
    if(q===-1)moonWindow(x+k*43,z-14.4,19.1,tag,PI)
   }
   if(q>0){
    sign(x-48,21.84,z+11.83,4,1.7,tag,0)
    sign(x,7.4,z+7.46,7.6,1.08,s===-1?'公共实验楼':'公共教学楼',0,'#fbe2ac')
   }
   for(let k of both){
    const xp=x+k*44
    courtyardWing(xp,z-q*22.1,16,21,17.65,color(brick,.93),false)
    box(xp,17.9,z-q*22,16.6,.19,21.45,0x7c8465,P.grass)
   }
  }
  for(let k of both){
   const xx=x+44*k
   for(let q of both){
    box(xx+q*6,8.7,141,1.5,5.35,36,brick,P.brick)
    for(let j=0;j<6;j++)box(xx+q*6,3,125+j*6.4,1.15,6,1.03,brick,P.brick)
    box(xx+q*6,9.3,141,1.58,2.7,34,0x476674,P.glass)
   }
   box(xx,6.4,141,13.5,.88,36,brick,P.brick)
   box(xx,11.47,141,13.5,.6,36,C.stone)
   block(xx,141,13.5,36,12,5.7,0,true)
   box(x+k*52.8,18.65,91,1.25,3,19,0x6d8d92,P.darkGlass)
  }
  // Four bell towers face the riverside and the ceremonial square.
  clockTower(s*192,52,0,1.04)
  clockTower(s*125.5,242,0,.99)
  for(let q of [-1,1]){
   const a=q<0?177*s:125*s,b=q<0?58:263,rotate=q<0
   const w=rotate?22:16.7,d=rotate?14.4:27
   box(a,3.46,b,w,6.92,d,brick,P.brick)
   register(tag, s<0?'experiment':'teaching',a,b,w,d,0,5.64)
   footprint(a,b,w,d,9.4)
   hipRoof(a,7,b,w+3.58,d+3.6,2.7)
   for(let k of both){
    for(let i=-2;i<=2;i++){
     box(a+k*(w/2+.09),3.46,b+i*d/5, .2,4.9,d/9,0x40545d,P.window)
     box(a+i*w/5,3.46,b+k*(d/2+.09),w/9,5,.19,0x485864,P.window)
    }
    box(a+k*(w/2-.6),6.36,b,1,.85,d+.25,0xc08c70,P.brick)
   }
  }
 }
}

export function createCenter(){
 const w=111,d=138,z=-154
 register('E5','shops',0,z,w,d,0,4.12,1.452)
 // Stone apron follows the slope of the lawn up to the square by Lingyun Street.
 rect(0,1.41,z,110,131,0xd3cfc0,P.pave)
 for(let j=0;j<19;j++){
  const za=-67-j*1.34,zb=za-1.34,a=58-j*.14,b=a-.14
  flat([-a,land(-a,za)+.07,za],[-b,land(-b,zb)+.07,zb],[b,land(b,zb)+.07,zb],[a,land(a,za)+.07,za],0xd9d7d0,P.pave)
 }
 for(let s of both){
  for(let i=0;i<9;i++){
   const x=s*(9+i*5.2)
   const y=land(x,-77)
   box(x,y+.354,-77,.18,.68,.18,C.dark,P.metal)
   box(x,y+.715,-77,.193,.096,.2,C.warm,P.lamp)
   pool(x,-77,5.7,.61)
  }
  for(let i of [93,120,149,179,206]){
   rect(s*52,1.449,-i,2.5,14.35,0x83a251,P.grass)
   box(s*50.9,1.645,-i,.39,.43,13.91,0xaa907b,P.wood)
  }
  box(0,6.01,z+s*(d/2+3.14),w+5,.19,.22,0xffe3aa,P.lamp)
  box(s*(w/2+3.09),6.02,z,.17,.21,d+2,0xffdf9a,P.lamp)
  for(let i=-6;i<=6;i++){
   const x=8.5*i
   glow(x,5.65,z+s*(d/2+3.61),.71)
   pool(s*w/2,z+i*10.5,8.8,.68)
  }
 }
 // The outer white ribbon floats above open colonnades.
 for(let s of both){
  for(let q of both){
   if(q===1){
    box(0,6.11,z+s*d/2,w+5,1.12,6.2,C.white,P.stone)
    box(0,9.13,z+s*d/2,w+5,5.15,6.2,0xd7e8e9,P.frost)
    box(0,11.89,z+s*d/2,w+5,.69,6.45,C.white,P.stone)
    block(0,z+s*d/2,w+5,6.45,12.2,5.45,0,true)
   }else{
    box(s*w/2,6.06,z,6,1.1,d,C.white)
    box(s*w/2,9.15,z,6,5.16,d,0xcce2e3,P.frost)
    box(s*w/2,11.88,z,6.5,.67,d+3,C.white)
    block(s*w/2,z,6.5,d,12.2,5.45,0,true)
   }
  }
  for(let i=-6;i<=6;i++){
   const X=i===0?-3.8:i===1?4.2:8.5*i,Z=z+10.5*i
   cyl(X,3.27,z+s*d/2,.34,5.12,C.chalk)
   cyl(s*w/2,3.27,Z,.34,5.12,C.chalk)
   block(X,z+s*d/2,.72,.72,6);block(s*w/2,Z,.72,.72,6)
   pool(X,z+s*d/2,8,.61)
   box(X,5.51,z+s*d/2,.7,.08,.7,0xffe8c7,P.lamp)
  }
  for(let i=-26;i<=26;i++){
   box(i*2.14,9.12,z+s*(d/2+3.17),.15,5.22,.57,0x869395,P.metal)
   box(s*(w/2+3.1),9.12,z+i*2.57,.24,5.22,.15,0x87979a,P.metal)
  }
 }
 // Pavilions: a café, hall, black glass theatre and the open round court.
 const halls=[[-32,-193,34,43,22.52],[22,-196,51,33,24.7],[-32,-148,33,39,25.4],[-25,-111,46,26,20.3],[28,-158,42,26,21.5]]
 for(let [x,b,W,D,H] of halls){
  footprint(x,b,W,D,H)
  box(x,H/2,b,W,H,D,0xeeeadd,P.stone)
  box(x,7.2,b,W+.2,9.8,D+.2,0x324c55,P.darkGlass)
  box(x,H-5.6,b,W+.16,7.5,D+.2,0x455861,P.curtain)
  box(x,H-.9,b,W+.33,2,D+.31,C.white)
  for(let t of both){
   const n=Math.floor(W/2.5)
   for(let j=0;j<n;j++)box(x+(j-(n-1)/2)*2.5,H-5.66,b+t*(D/2+.32),.24,7.56,.53,0xaaa997,P.metal)
   box(x+t*(W/2+.22),H-5.66,b,.49,7.93,D*.54,C.white,P.stone)
   for(let j=-2;j<=2;j++)box(x+t*(W/2+.51),H-5.7,b+j*2.54,.11,.8,.72,C.dark)
  }
  for(let j=-3;j<=3;j++)box(x+j*2.41,H+.28,b,1.67,.41,11.2,0x9aadb5,P.rib)
 }
 box(0,11.88,-170,107,.7,88,0xefece2,P.stone)
 box(0,11.87,-218,107,.73,9,0xefece2,P.stone)
 box(-20,11.88,-110,65,.71,38,0xf2f1e8)
 block(0,-174,107,97,12.22,11.5,0,true)
 block(-20,-110,65,38,12.22,11.5)
 rect(-18,12.26,-109,59.5,38.3,0xbfc3b8,P.pave)
 const ox=26,oz=-111,r=13.6
 for(let i=0;i<72;i++){
  const t=i/72*TAU,m=(i+1)/72*TAU
  const at=(a,R,y)=>[ox+Math.cos(a)*R,y,oz+Math.sin(a)*R]
  const edge=a=>{
   const x=Math.cos(a),z=Math.sin(a)
   return Math.min(Math.abs((x<0?13.8:27.4)/(x||1e-6)),Math.abs((z<0?15.5:22.9)/(z||1e-6)))
  }
  flat(at(t,r,12.28),at(t,edge(t),12.28),at(m,edge(m),12.28),at(m,r,12.28),0x859351,P.grass)
  quad(at(t,r,5.2),at(m,r,5.2),at(m,r,13.9),at(t,r,13.9),0xd2d5c9,P.stone,[-Math.cos(t),0,-Math.sin(t)])
  plank(at(t,r+.23,13.87),at(m,r+.23,13.87),.77,.35,C.white)
  plank(at(t,r-.035,13.57),at(m,r-.035,13.57),.21,.18,C.warm,P.lamp)
  plank(at(t,r-.18,5.21),at(m,r-.18,5.21),.51,.14,C.warm,P.lamp)
  const a=(t+m)*.5
  block(...[ox+r*Math.cos(a),oz+r*Math.sin(a)],.68,1.34,14.1,5.14,-a)
  if(i%6===0){
   const [X,Y,Z]=at(t,r,3.29)
   cyl(X,Y,Z,.25,5.28,C.white);block(X,Z,.5,.5,6)
   glow(...at(t,r-.23,5.12),1.22);pool(X,Z,10,.83)
  }
 }
 // A planted roof slopes to the rim. The seating terraces below face one another.
 for(let i=0;i<15;i++){
  let x=ox+(i+.5)*.9
  for(let q of both){
   let rz=Math.sqrt(Math.max(0,r*r-(x-ox)**2))
   let len=q===1?22.6:15.1
   if(len>rz)block(x,oz+q*(len+rz)/2,.9,len-rz,12.32,11.6)
   if(len>rz)block(2*ox-x,oz+q*(len+rz)/2,.9,len-rz,12.32,11.6)
  }
 }
 block(46.4,-107,13.64,37.6,12.31,11.6)
 for(let s of both){
  box(ox+s*8.75,1.94,oz,3,1.01,10.55,0xc2c0a9,P.stone)
  block(ox+s*8.75,oz,3,10.55,2.47)
  box(ox+s*8.75,2.48,oz,2.96,.12,10.52,0x679248,P.grass)
  for(let j=0;j<4;j++){
   const x=ox+s*(4.16+j*.79)
   box(x,1.45+j*.154,oz,.78,.44+j*.31,9.6,0xae7950,P.plank)
   box(x-.388*s,1.57+j*.31,oz,.052,.07,9.61,C.warm,P.lamp)
  }
 }
 ring(ox,1.446,oz,11.5,1.9,0xe9e7e2,P.pave)
 ring(ox,12.39,oz,14.32,1.18,0xb3ae9f,P.pave)
 for(let i=0;i<16;i++){
  let t=TAU*i/16,x=ox+15.51*Math.cos(t),zz=oz+15.51*Math.sin(t)
  box(x,12.62,zz,.23,.59,.23,C.metal);box(x,12.95,zz,.26,.146,.26,C.warm,P.lamp)
  glow(x,13.18,zz,.87)
 }
 // The large white upper halls curve up at the ends of their spans.
 for(let [x,b,W,D,H] of halls){
  const lift=u=>Math.pow(2*u/W,2)*1.78
  for(let j=0;j<18;j++){
   const l=-W*.5+W*j/18,u=l+W/18,A=H+1.14+lift(l),B=H+1.14+lift(u)
   const corner=(a,y,s)=>[x+a,y,b+s*(D/2+.42)]
   flat(corner(l,A,-1),corner(l,A,1),corner(u,B,1),corner(u,B,-1),0xf5f4ef,P.slate)
   for(let s of both){
    quad(corner(l,A,s),corner(u,B,s),corner(u,H-1.4,s),corner(l,H-1.4,s),0xeeeae0,P.stone,[0,0,s])
    beam(corner(l,A,s),corner(u,B,s),.125,.19,0xe8e5dd)
   }
   if(j>4&&j<13&&j%2===0)box(x+l,H+1.19+lift(l),b,.83,.14,D*.61,0x3d555d,P.darkGlass)
  }
  for(let s of both)box(x+s*W/2,H+1.04,b,.27,3.72,D+.71,C.white,P.stone)
  block(x,b,W+1,D+1,H+2.96,H-1.51)
 }
 box(0,9.54,-81.49,17.28,2.72,.23,0xd9ded8,P.stone)
 sign(0,9.58,-81.34,15.1,1.31,'E5    双 创 中 心',0,'#263940')
 for(let s of both){
  box(7*s,4.41,-153,5.9,6.02,18,0x927352,P.wood)
  box(7*s,3.28,-143.9,5.78,3.7,.22,0x68898c,P.window)
  sign(7*s,6.15,-143.7,5.2,.94,s<0?'凌 云 街':'C A F É',0,'#fff4ce','#514234')
  block(7*s,-153,6,18,7.51)
 }
}
