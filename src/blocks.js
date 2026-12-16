import {C,P,box,cyl,rod,beam,plank,rect,ring,quad,surface,shape,sign,glow,pool,shade,footprint,color} from './geometry.js'
import {PI,TAU,range,rand,pick,block,mix,land} from './plan.js'
import {register} from './sites.js'
import {hipRoof} from './landmarks.js'
const both=[-1,1]
// Facade measurements are local to a block. Y rotation also applies to collision and map outlines.
export function wing(x,z,w,d,floors,tag='',style='lab',angle=0,brick,offset=0){
 const c=Math.cos(angle),s=Math.sin(angle),home=style==='res'||style==='apart',lab=style==='lab'||style==='tall',white=style==='white',stucco=style==='apart'
 const H=(home?3.32:4.17)*floors+.68
 const col=brick||(white?0xe3e0d8:stucco?0xb9b7ab:pick([0xb36751,0xbb705c,0xa9614e,0xb66b54,0xb4634f]))
 const glass=home?0x48616c:0x476976
 const loc=(u,v,y)=>[x+c*u+s*v,y+offset,z-s*u+c*v]
 const bx=(u,y,v,W,h,D,k,p=0)=>box(...loc(u,v,y),W,h,D,k,p,angle)
 const podium=offset>0?0:home?3.56:4.58
 if(!offset){
  let kind=tag.startsWith('F1')?'service':tag==='F5'?'cafe':style
  let actual=tag
  if(!tag&&style==='res')actual=x<0?'D5f':'F5f'
  if(!tag&&style==='apart')actual='G5'
  if(!tag&&z< -280)actual=x>245?'G6':'F6'
  register(actual,kind,x,z,w,d,angle,home?3.35:4.25)
 }
 footprint(x,z,w,d,H+offset,angle,offset||-2)
 bx(0,H/2,0,w,H,d,col,P.brick)
 if(podium){
  bx(0,podium*.49,0,w+.15,podium*.98,d+.15,0x3c515c,P.darkGlass)
  for(let j=0;j<w/6;j++)for(let k of both)bx(-w/2+1+j*5.88,podium/2,k*d/2,.88,podium,.88,col,P.brick)
  for(let k of both)for(let j=0;j<d/6;j++)bx(k*w/2,podium/2,-d/2+1+j*5.88,.88,podium,.88,col,P.brick)
 }
 for(let i=0;i<4;i++){
  const a=i*PI/2,A=a+angle,nx=Math.round(Math.sin(a)),nz=Math.round(Math.cos(a)),L=i%2?d:w,D=i%2?w:d
  const at=(u,y,r)=>loc(nx*(D/2+r)+nz*u,nz*(D/2+r)-nx*u,y)
  const panel=(u,y,r,W,h,th,k,p=0)=>box(...at(u,y,r),W,h,th,k,p,A)
  const margin=home?1:style==='tall'?Math.min(L*.185,6.1):1.36
  const hh=H-podium-.95, span=L-margin*2, count=Math.max(3,Math.round(span/(home?3.28:2.37)))
  const sideWall=(style==='tall'&&i%2&&d<35)||(home&&(L<21||i%2&&d<29))
  if(sideWall){
   panel(0,H/2,.075,Math.min(5,L*.28),H-.5,.16,glass,P.window)
   panel(-L*.21,H/2,.08,.32,H-.64,.16,color(col,.69))
   panel(L*.21,H/2,.08,.32,H-.64,.16,color(col,.69))
  }else{
   const facade=home?P.tower:lab?P.glass:P.window
   panel(0,podium+hh/2,.063,span,hh,.132,glass,facade)
   for(let j=0;j<=count;j++){
    const u=span*(j/count-.5)
    if(lab){
     panel(u,podium+hh/2,.49,.39,hh,.99,col,P.brick)
     panel(u-.197,podium+hh/2,.4,.082,hh,.76,color(col,.68))
    }else if(home){
     panel(u,podium+hh/2,.26,.27,hh,.53,stucco?0xe1ded2:col,P.stone)
    }else panel(u,podium+hh/2,.31,.8,hh,.62,col,P.brick)
   }
   for(let j=0;j<=floors-(podium?1:0);j++){
    const y=podium+hh*(j/(floors-(podium?1:0)))
    if(lab){
     if(!(j%2)||style==='tall')panel(0,y,.41,span+.37,j===0?.71:.32,.86,col,P.brick)
     else panel(0,y,.13,span,.32,.2,0x394552)
    }else{
     panel(0,y,.44,span+.13,home?.85:.69,.88,stucco||white||style==='apart'?0xe1dbce:col,P.brick)
     if(home){
      panel(0,y+.49,.66,span,.073,.082,stucco?0xf8f3ed:0x6b6662)
      if(j%3===0)panel(0,y-.42,.45,span,.18,1,stucco?C.white:color(col,.8))
     }
    }
   }
   if(lab&&L>=30){
    panel(-L*.115,podium*.66,.94,Math.min(13,span*.5),.43,3.4,0x888e8b,P.metal)
    for(let j of both)panel(-L*.115+j*4.16,1.46,2.1,.18,2.92,.21,C.metal)
   }
   if(home&&floors>=11&&i%2===0&&L>35){
    let u=(i===0?1:-1)*span*.216,y=H*.55
    panel(u,y,.94,8.7,8.8,.47,0x454d51,P.darkGlass)
    panel(u,y,1.21,6.78,6.87,.22,stucco?0xce9065:0x7a5941,P.wood)
    for(let q of both){
     panel(u+q*4.21,y,1.27,.54,9.02,1.5,C.white)
     panel(u,y+q*4.25,1.27,8.73,.5,1.5,C.white)
    }
   }
  }
  if(tag&&(i===0||i===2||sideWall&&i===1)){
   const wide=tag.length>3?3.7:tag.length*1.12
   const u=-L/2+wide*.5+.74
   panel(u,H-1.8,.84,wide+.68,2.78,.41,col,P.brick)
   sign(...at(u,H-1.68,1.09),wide,1.64,tag,A)
  }
  panel(0,H+.28,.05,L+.45,.73,.39,col,P.brick)
 }
 bx(0,H+.02,0,w-.24,.15,d-.24,home?0x779384:0xbab7ae,home?P.grass:P.stone)
 bx(.15*w,H+.89,0,w*.29,1.7,d*.46,0x8d9290,P.stone)
 bx(.15*w,H+1.8,0,w*.3,.14,d*.49,0xd5d4c8)
 for(let j=0;j<Math.min(5,Math.floor(d/4));j++){
  const zz=-d/2+3.1+j*3.25
  bx(-w*.23,H+.65,zz,3.32,1.3,2.22,0xe1e1d7,P.rib)
  bx(-w*.23,H+1.33,zz,2.84,.05,1.78,0x606d74,P.rib)
 }
 return H
}
function connector(x,z,w,d,y=6,h=4.4){
 box(x,y+h/2,z,w,h,d,0x496677,P.curtain)
 for(let k of [y,y+h])box(x,k,z,w+.45,.46,d+.55,0xc2b6a5,P.stone)
 for(let i=0;i<w/3;i++)box(x-w*.5+i*3,y+h/2,z,.3,h,d+.26,0x924e3e,P.brick)
 block(x,z,w,d,y+h,y-.27,0,true)
}
function mainGate(z,dir){
 for(let s of both){
  const x=s*31
  for(let q of both){
   box(x+q*10,2.85,z,5.3,5.7,7.6,0xb56850,P.brick)
   footprint(x+q*10,z,5.3,7.6,5.71)
   for(let m of both){
    box(x+q*10+m*1.67,2.9,z,.54,5.8,8.1,0x874836,P.brick)
    box(x+q*10+m*1.67,5.8,z,.68,.24,8.52,0xf0e7d8)
   }
  }
  box(x,6.08,z,27.2,.7,9.3,0xaaa9a1,P.stone)
  box(x,6.54,z,27.47,.24,9.43,0xf1eee5)
  box(x,5.62,z,18,.23,6.47,C.wood,P.wood)
  block(x,z,27.2,9.3,6.68,5.45,0,true)
  for(let k=-2;k<=2;k++){box(x+k*2.67,5.49,z,.25,.06,4.75,C.warm,P.lamp);pool(x+k*2.67,z,7,.44)}
  sign(x,6.08,z+dir*4.692,12,.59,'GUANGZHOU   INTERNATIONAL   CAMPUS',dir>0?0:PI,'#333e42')
  box(x+s*19,1.19,z,12,2.38,5.25,0x5e777b,P.glass)
  box(x+s*19,2.85,z,12,.95,5.29,0xb87157,P.brick)
  footprint(x+s*19,z,12,5.3,3.31)
  register(dir>0?'E1':'E7','visitor',x+s*19,z,12,5.3,0,3.046)
 }
 box(0,1.77,z,35,3.54,1.74,0xaf6047,P.brick)
 box(0,3.57,z,35.5,.18,1.96,C.stone)
 for(let s of both){
  sign(0,2.22,z+s*.916,23,1.85,'华 南 理 工 大 学',s>0?0:PI,'#f4d8a2','','bold')
  sign(0,.89,z+s*.916,19,.57,'SOUTH  CHINA  UNIVERSITY  OF  TECHNOLOGY',s>0?0:PI,'#efdbb8')
 }
 footprint(0,z,35,1.7,3.7)
 for(let j=-2;j<=2;j++)pool(j*6,z+1,6,.72)
}
function sculpture(){
 const z=368
 box(0,.16,z,12,.31,12,0x605956,P.slate)
 box(0,.37,z,5.6,.18,5.6,0x794f38,P.metal)
 for(let k=0;k<4;k++){
  const a=k*PI/2+.23,h=6.6+(k%3)*1.1
  const pt=(r,b,y)=>[r*Math.sin(a+b),.48+y,z+r*Math.cos(a+b)]
  for(let i=0;i<10;i++){
   const t=i*.1,T=t+.1
   const edge=t=>pt(1.4-t*.84+2.2*t*t,1.35*t,h*t)
   const inner=t=>pt(.64+.8*t*t,1.35*t+1.4,h*t*.76)
   quad(edge(t),edge(T),inner(T),inner(t),k%2?0xb35e32:0xa04e2a,P.metal)
   quad(inner(t),inner(T),pt(.72,t*1.34,h*T*.91),pt(.72,t*1.34,h*t*.91),0x7d3a26,P.metal)
  }
 }
 footprint(0,z,5.6,5.6,8.1)
}
export function createDistricts(){
 mainGate(435,1);mainGate(-497,-1);sculpture()
 for(let x of [-12,-6,0,6,12]){
  cyl(x,7.85,314,.092,15.7,0xb9beb7,P.metal)
  cyl(x,15.76,314,.13,.24,0xb99e60,P.metal)
  cyl(x,.28,314,.41,.56,0x929794)
 }
 box(0,.19,314,33,.31,5.1,C.stone,P.pave)
 // Southern entrance court and the two groups directly flanking it.
 wing(-152,389,104,24,5,'D1','lab')
 wing(-183,344,40,49,6,'D1a','lab')
 wing(-113,344,24,62,5,'D1b','lab')
 connector(-142,336,40,9,6)
 cyl(-125,23.19,351,10,2.36,0xa0a9a9,P.rib,0,'round')
 wing(114,361,27,85,5,'F1','lab')
 wing(159,393,64,22,4,'','lab')
 wing(196,358,20,87,5,'F1b','lab')
 wing(149,330,44,21,4,'F1a','lab')
 connector(167,350,53,9)
 // Academic courtyards and western service buildings.
 wing(-318,381,73,21,6,'C1','lab')
 wing(-256,360,31,74,12,'C1','tall')
 wing(-316,333,70,23,5,'C1a')
 connector(-285,357,33,9)
 wing(-476,377,42,34,8,'B1','lab',-.08)
 wing(-409,395,51,22,6,'B1b')
 wing(-403,349,30,62,11,'B1a','tall')
 connector(-441,378,40,8)
 wing(-268,119,45,54,10,'C3','tall')
 wing(-329,146,42,29,6,'C3a')
 wing(-342,196,19,57,6,'C3b')
 wing(-266,184,43,27,6,'C3c')
 wing(-321,260,52,26,7,'C2')
 wing(-258,245,29,64,6,'C2b')
 connector(-296,152,32,8)
 connector(-297,207,79,6)
 connector(-285,259,36,7)
 for(let x of [-364,-229,-84,85,226])connector(x,386,45,4.4,6.05,3.1)
 wing(286,394,88,22,6,'G1')
 wing(315,347,33,60,11,'G1b','tall')
 wing(266,249,28,62,7,'G2')
 wing(310,205,47,23,6,'G2b')
 wing(329,162,20,67,6,'G3')
 wing(277,120,44,32,10,'G3a','tall')
 connector(289,159,71,5.62)
 wing(-629,295,44,29,9,'A2','tall',-.51)
 wing(-681,349,56,20,5,'A2a','lab',-.48)
 wing(-597,376,32,43,6,'A2b','lab',-.04)
 wing(-730,395,40,23,6,'A1','lab',-.04)
 // North bank living quarters, two low shops, four dormitory slabs per side.
 for(let s of both){
  const tag=s<0?'D5':'F5',k=s<0?0xb46851:0x9b5c4e
  wing(126*s,-229,54,21,14,tag+'c','res',0,k)
  wing(185*s,-200,47,22,16,tag+'d','res',0,k)
  wing(125*s,-165,50,20,14,tag+'b','res',0,k)
  wing(183*s,-143,46,17,10,tag+'e','res',0,k)
  wing(122*s,-95,47,22,5,tag+'a','res',0,k)
  wing(140*s,-119,20,27,5,'','res',0,k)
  wing(182*s,-97,42,34,4,tag,s<0?'cafe':'white',0,s<0?0xaf5f48:0xe4e2d4)
  sign(182*s,3.32,-79.76,12,1.23,s<0?'D5   餐 厅':'F5   餐 厅',0,'#ffeecc','#4d4035')
  for(let t of [1,-1])connector(s*153,-190+37*t,30,5,4.78,3.28)
 }
 // Western A4 diagonal street follows the angled boundary.
 for(let i=0;i<4;i++){
  const z=-66-i*43.5,x=-399+i*23.85
  wing(x,z,36,17.8,12,'A4'+'abcd'[i],'res',-.51,0xa86955)
  if(i<3)wing(x-34,z-26,33,19,10,'A4','apart',-.51)
 }
 wing(-285,-301,28,29,6,'A5a','white',-.43)
 wing(-261,-385,33,23,5,'A5b','white',-.43)
 // Teachers' residences with a stepped pair of wings on either side.
 for(let j=0;j<4;j++)for(let k of both){
  const x=k<0?257:318,z=-51-j*64+(k>0?12:0),f=15+((j+(k===1?1:0))%3)*2
  wing(x,z,28,18,f,'G5','apart',0,0xbbad9c)
  wing(x-6,z-13.7,14,11,f,'','apart',0,0xb8ab97)
 }
 // Primary school and kindergarten on the northern lots.
 wing(74,-386,34,20,4,'F6','white')
 wing(64,-347,19,57,4,'F6a','white')
 wing(104,-317,53,18,4,'','white')
 wing(171,-382,72,27,4,'F6b','white')
 wing(269,-354,30,81,5,'G6','white')
 wing(315,-376,43,28,4,'','white')
 wing(301,-296,72,25,4,'G6b','white')
 wing(113,-463,104,19,4,'F7','white')
}


function track(x,z,r,straight,tag,blue=false){
 const line=0xf7efe2,r2=r-8.5,half=straight/2,W=r*2,H=W+straight,paint=blue?0x449fb7:0xbc5948
 rect(x,.078,z,W+6,H+7,0x688575,P.track)
 rect(x,.101,z,W,straight,paint,P.track)
 for(let s of both){
  ring(x,.105,z+s*half,0,r,paint,P.track,52,s<0?PI:0,s<0?TAU:PI)
  for(let j=0;j<9;j++){
   const R=r-j
   rect(x+s*R,.149,z,.089,straight,line)
   ring(x,.145,z+s*half,R-.041,.082,line,0,52,s<0?PI:0,s<0?TAU:PI)
  }
  ring(x,.116,z+s*half,0,r2,0x599061,P.grass,52,s<0?PI:0,s<0?TAU:PI)
  for(let i=0;i<8;i++){
   const zz=z+s*half-s*i*1.8
   rect(x+s*(r-i-.51),.168,zz,.98,.12,line)
  }
 }
 rect(x,.119,z,r2*2,straight+.08,0x599061,P.grass)
 const Z=half+r2*.5,X=r2*.847
 for(let i=0;i<14;i++)rect(x,.128,z-Z+(i+.5)*Z/7,X*2,Z/7+.01,i%2===0?0x428556:0x538c55,P.field)
 rect(x,.167,z,2*X,.14,line)
 ring(x,.163,z,8.5,.136,line)
 for(let s of both){
  rect(x,.168,z+s*Z,2*X,.15,line)
  rect(x+s*X,.17,z,.15,2*Z,line)
  for(let j of [0,1]){
   const w=j?X*.59:X*1.23,d=j?5.6:15.7
   rect(x,.162,z+s*(Z-d),w,.14,line)
   for(let t of both)rect(x+t*w/2,.164,z+s*(Z-d*.5),.14,d,line)
  }
  const zz=z+s*Z
  for(let t of both){
   const xx=x+3.66*t
   rod([xx,.143,zz],[xx,2.6,zz],.082,line)
   rod([xx,2.6,zz],[xx,.16,zz+s*2.4],.055,line)
   block(xx,zz,.18,.18,2.61)
  }
  rod([x-3.66,2.6,zz],[x+3.66,2.6,zz],.08,line)
  for(let j=-9;j<=9;j++)rod([x+j*.4,2.54,zz],[x+j*.4,.16,zz+s*2.4],.016,0xb6c4bd)
  for(let j=0;j<=5;j++){
   const dy=2.58-.4*j,b=zz+s*j*.4
   rod([x-3.6,dy,b],[x+3.6,dy,b],.018,0xd9d7c6)
  }
  for(let q of both){
   const xx=x+(r+1.7)*q,b=z+s*(half+9)
   cyl(xx,10,b,.14,20,0x757d7a)
   box(xx,20,b,.4,2.36,4,0x454949)
   for(let i=-2;i<3;i++)for(let k of both)box(xx-.22*q,20+k*.5,b+i*.8,.2,.74,.7,0xffeac6,P.lamp)
   glow(xx-.54*q,19.9,b,2.5)
   pool(xx-q*13,b,45,.8)
  }
 }
}
export function court(x,z,basketball=false,a=0){
 const c=Math.cos(a),s=Math.sin(a),r=(u,v,h)=>[x+u*c+v*s,h,z-u*s+v*c]
 const f=(u,v,w,d,k=0xf4f6dc,h=.161)=>rect(...r(u,v,h),w,d,k,P.track,a)
 f(0,0,17.6,32.6,0x62927c,.108)
 f(0,0,14,28,basketball?0x4186a6:0x4c82a8,.131)
 f(0,0,14,.12)
 for(let k of both){
  f(k*7,0,.105,28)
  f(0,k*14,14,.105)
  f(0,k*8,13.84,.1)
  if(basketball){
   
   rod(r(0,15.1*k,.14),r(0,15.1*k,3.32),.115,0x3f6e57)
   beam(r(0,15.1*k,3.22),r(0,12.8*k,3.53),.11,.12,0x48755b)
   box(...r(0,12.8*k,3.47),1.87,1.17,.1,0xf9f9e7,P.plain,a)
   const [xx,yy,zz]=r(0,12.38*k,3.06)
   ring(xx,yy,zz,.227,.045,0xcd5231,P.plain,24)
   for(let i=0;i<12;i++){
    const ang=i*TAU/12
    rod([xx+.237*Math.cos(ang),yy,zz+.237*Math.sin(ang)],[xx+.15*Math.cos(ang+.3),yy-.36,zz+.15*Math.sin(ang+.3)],.017,C.white)
   }
  }else{
   f(0,4*k,.094,7.97)
   f(5.6*k,0,.1,28)
   rod(r(6.6*k,0,0),r(6.6*k,0,1.21),.06,C.dark)
  }
 }
 if(basketball)ring(x,.173,z,2,.07,C.white)
 else{
  for(let i=0;i<7;i++)rod(r(-6.6,0,.21+i*.15),r(6.6,0,.21+i*.15),i===6?.044:.018,i===6?C.white:C.dark)
 }
}
export function createSports(){
 track(-69,-378,42,80,'D6')
 track(-408,198,35.4,76,'B2',true)
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)court(-530-i*16+j*18,118+i*33+j*8,i!==0,-.46)
 for(let i=0;i<2;i++)court(27,-336-i*36,true)
 court(-166,245,false);court(168,249,true)
 court(168,-341,true);court(188,-341,true)
 // Low, broad gallery facing the stands and a folded silver sports roof.
 const x=-162,z=-376
 register('D6','sports',x,z,66,175,0,14.75)
 footprint(x,z,66,175,23.2)
 box(x,8.13,z,66,16.26,175,0xd7d5cb,P.stone)
 for(let k of both){
  box(x,9,z+87.68*k,56,12,.46,0x638188,P.glass)
  box(x+33.3*k,8.8,z,.66,12.7,159,0x607c89,P.glass)
  for(let i=-18;i<=18;i++){
   box(x+k*34,9,z+i*4.45,1.32,14.1,.52,0xf1efe7)
  }
 }
 for(let i=0;i<24;i++){
  const a=i/24,b=(i+1)/24
  const pt=(t,s)=>[x+77*(t-.5),16+6.43*Math.sin(PI*t),z+92*s]
  quad(pt(a,-1),pt(b,-1),pt(b,1),pt(a,1),0xd9dedb,P.rib,[.3*Math.cos(a*PI),1,0])
  beam(pt(a,-1),pt(a,1),.14,.18,0xefefec)
  for(let s of both){
   surface([pt(a,s),pt(b,s),[x,15.7,z+s*92]],0xc1c5c4,P.stone,[0,0,s])
  }
 }
 for(let i=-4;i<=4;i++)box(x,22.31,z+18*i,47,.42,2.76,0x69848e,P.rib)
 for(let j=0;j<9;j++){
  box(-126+j*1.25,4.31-j*.47,z,1.39,.48,133,0xccd0cf)
  for(let i=-7;i<=7;i++)box(-126+j*1.25,4.8-j*.47,z+i*8.7,.89,.53,7.9,i%3?0x4b859c:0x8fbdc6)
 }
 block(-121,z,11.9,133,5.85)
 sign(x,13.18,z+88.1,24,2.56,'D6    综 合 体 育 馆',0,'#f7eede')
}
