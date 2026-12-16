import {PI,TAU,clamp} from './plan.js'
import {F,palette as P,both} from './roomkit.js'
import {lampGrid,pot,screen,sofa,storefront} from './furnish.js'
const steel=0x888b89,blk=0x25282a,mat=0x333638,accent=0xf9af43
function treadmill(b,x,z,a=0){
 const at=b.at(x,z,a)
 const box=(u,y,v,w,h,d,t,k=0,rx=0)=>b.box(...at(u,y,v),w,h,d,t,k,[rx,a,0])
 box(0,.139,0,.852,.226,2.131,0x53575a,F.metal)
 box(0,.263,.139,.632,.044,1.82,0x1d1f21,F.cloth)
 box(0,.301,-.883,.764,.136,.411,0x3a4142,0,.136)
 for(let s of both){
  box(.392*s,.267,0,.104,.047,2.04,0x888881,F.metal)
  b.rod(at(.358*s,.234,-.786),at(.358*s,1.302,-.549),.048,0x33383a,F.metal)
  b.rod(at(.358*s,1.243,-.619),at(.358*s,1.141,.084),.037,0x161c1d)
  b.rod(at(.358*s,1.163,-.096),at(.358*s,1.144,.053),.038,0x535555)
  box(.37*s,.31,.666,.076,.026,.29,accent)
  b.cyl(...at(.401*s,.169,.914),.079,.056,blk,F.metal,[0,a,PI/2])
 }
 box(0,1.29,-.566,.863,.144,.293,blk)
 box(0,1.515,-.654,.491,.335,.063,blk,0,-.361)
 b.panel(...at(0,1.526,-.616),.458,.296,[-.361,a,0],'fitness',(g,W,H)=>{
  g.fillStyle='#142931';g.fillRect(0,0,W,H)
  g.fillStyle='#6ef2ca';g.font='500 30px Arial';g.fillText('0.0     00:00',9,38,W-21)
  g.fillStyle='#e9c464';g.fillRect(8,61,W-25,7)
  g.fillStyle='#729395';g.fillRect(8,88,W-30,11)
 },true,116)
 for(let j=-2;j<=2;j++)b.cyl(...at(j*.064,1.375,-.492),.019,.018,j===0?0xe84232:0x7f8381)
 b.block(x,z,.882,2.239,a,1.664,.45)
}
function bell(b,x,y,z,L,r,t=blk){
 b.cyl(x,y,z,r*.17,L,0xb6b7ae,F.metal,[0,0,PI/2],'rod')
 for(let s of both){
  b.cyl(x+s*L*.349,y,z,r,L*.214,t,0,[0,0,PI/2],'rod')
  b.cyl(x+s*L*.456,y,z,r*.41,L*.026,0xe4ca8e,F.metal,[0,0,PI/2],'rod')
 }
}
function bench(b,x,z){
 b.box(x,.434,z+.113,.375,.12,.943,0x413f3e,F.cloth)
 b.box(x,.59,z-.488,.377,.12,.539,0x373734,F.cloth,[.429,0,0])
 for(let s of both){
  b.box(x,.076,z+.57*s,.622,.111,.116,steel,F.metal)
  b.box(x,.247,z+.57*s,.108,.361,.087,steel,F.metal)
  b.box(x+s*.679,.961,z-.598,.111,1.888,.118,0x2e3738,F.metal)
  b.box(x+s*.682,.078,z-.568,.193,.12,1.281,blk)
  b.box(x+s*.686,1.26,z-.491,.114,.093,.254,accent)
  for(let i=0;i<7;i++)b.box(x+s*.679,.704+i*.158,z-.528,.035,.035,.034,0x99a2a7,F.metal)
 }
 b.box(x,1.847,z-.61,1.496,.142,.117,blk)
 bell(b,x,1.473,z-.442,2.04,.191)
 b.block(x,z-.227,2.223,1.863,0,2,.44)
}
function spinBike(b,x,z,a=0){
 const pt=b.at(x,z,a)
 const beam=(A,B,s,c=0x626461)=>b.beam(pt(...A),pt(...B),s,s,c,F.metal)
 for(let s of both)beam([-.31,.081,s*.573],[.31,.081,s*.573],.067,blk)
 beam([0,.091,-.573],[0,.091,.573],.105)
 beam([0,.123,.491],[0,.824,-.378],.079)
 beam([0,.127,-.512],[0,.782,.212],.076,accent)
 beam([0,.323,0],[0,1.021,.289],.073)
 beam([0,.582,-.374],[0,1.123,-.528],.067,blk)
 beam([-.321,1.12,-.518],[.321,1.12,-.518],.044,blk)
 b.ball(...pt(0,1.018,.263),.139,.052,.196,0x2c302e,F.cloth,a)
 b.cyl(...pt(0,.359,-.392),.28,.083,0x2a2e30,0,[0,a,PI/2])
 b.cyl(...pt(0,.359,-.392),.239,.088,0x9a9b95,F.metal,[0,a,PI/2])
 b.cyl(...pt(0,.349,.071),.103,.211,blk,F.metal,[0,a,PI/2])
 for(let s of both){
  beam([s*.112,.347,.064],[s*.112,.347+.117*s,.157],.026)
  beam([s*.114,.347+.117*s,.156],[s*.218,.347+.117*s,.156],.037,blk)
  beam([s*.288,1.112,-.411],[s*.251,1.198,-.651],.041,blk)
 }
 b.block(x,z,.671,1.359,a,1.19)
}
function cable(b,x,z,a=0){
 const at=b.at(x,z,a)
 const bx=(u,y,v,w,h,d,c=blk,k=F.metal)=>b.box(...at(u,y,v),w,h,d,c,k,a)
 bx(0,.097,0,2.314,.134,.92)
 bx(0,2.373,0,2.343,.137,.443)
 for(let s of both){
  bx(s*1.089,1.23,0,.101,2.331,.311)
  for(let u of [.689,.938])b.cyl(...at(u*s,1.288,0),.023,2.14,0xd7d7d1,F.metal)
  for(let j=0;j<12;j++)bx(s*.815,.23+j*.062,0,.367,.056,.277,0x393d3f)
  b.cyl(...at(s*.815,2.184,0),.126,.058,0x979890,F.metal,[PI/2,a,0])
  b.rod(at(.815*s,2.212,0),at(.815*s,.517,0),.011,P.black)
  b.rod(at(.82*s,2.186,.099),at(.503*s,1.273,.451),.01,0xaba9a3)
  bx(s*.519,1.286,.441,.249,.087,.094,accent)
  bx(s*.779,2.471,0,.621,.041,.264,accent)
 }
 b.block(x,z,2.374,1.081,a,2.5)
}
export function gym(b,x,z,w,d,a=0){
 const at=b.at(x,z,a),H=Math.min(4.12,b.h-.06),half=d/2
 const rect=(u,y,v,W,h,D,t,k=0)=>b.box(...at(u,y,v),W,h,D,t,k,a)
 rect(0,.026,0,w,.051,d,0x3e4441,F.cloth)
 rect(0,H,0,w,.143,d,0x2a3032,F.ribs)
 for(let s of both){
  const [X,,Z]=at(s*w/2,0,0)
  b.wall(X,Z,.148,d,0x333b3d,F.stone,H,a)
  rect(s*(w*.5-.109),1.62,0,.057,2.928,d*.83,0xb4c5c8,F.metal)
  for(let k=-3;k<=3;k++)rect(s*(w*.5-.17),1.609,k*d*.117,.082,2.979,.04,0x3e403c)
 }
 let [X,,Z]=at(0,0,-d/2)
 b.wall(X,Z,w,.154,0x42454a,F.ribs,H,a)
 ;[X,,Z]=at(0,0,d/2)
 storefront(b,X,Z,w,H-.83,a,3.67)
 rect(0,H-.425,d/2,w,.884,.211,0x28292b)
 b.label(...at(0,H-.43,d/2+.121),8.66,.824,'小元健身',a,'#ffc953','#292a2a','FITNESS   /   TRAINING',true)
 b.label(...at(0,2.574,-d/2+.109),Math.min(10,w*.77),1.262,'小 元 健 身',a,'#ffca56','#2a3033','TRAIN   •   MOVE   •   RECOVER',true)
 for(let j=0;j<6;j++){
  let [X,,Z]=at(-w/2+1.167+j*1.355,0,half-3.167)
  treadmill(b,X,Z,a+PI)
 }
 for(let j=0;j<6;j++){
  const [X,,Z]=at(-w/2+2.014+j*1.353,0,half-6.411)
  spinBike(b,X,Z,a+.14)
 }
 if(d>20){
  for(let j=0;j<4;j++){
   const [X,,Z]=at(-w/2+2.078+j*3.477,0,-1.541)
   cable(b,X,Z,a)
  }
  for(let j=0;j<4;j++){
   const [X,,Z]=at(w/2-2.365,0,-half+6.673+j*2.232)
   treadmill(b,X,Z,a+PI/2)
  }
  for(let j=0;j<3;j++){
   const [X,,Z]=at(-w/2+1.476+j*3.046,0,-6.319)
   bench(b,X,Z)
  }
  for(let j=0;j<5;j++){
   const [X,,Z]=at(-w/2+2.187+j*1.32,0,half-9.42)
   spinBike(b,X,Z,a)
  }
  rect(-w/2+5.49,.059,half-6.413,9.889,.028,10.138,0x62666a,F.cloth)
  rect(w/2-5.934,.061,-half+6.874,10.353,.026,5.118,0x3e514f,F.cloth)
 }
 const number=Math.floor(w/4.769)
 for(let j=0;j<number;j++){
  const [X,,Z]=at((j-(number-1)*.5)*3.819,0,-half+4.181)
  bench(b,X,Z)
 }
 ;[X,,Z]=at(0,0,-half+1.151)
 for(let s of both){
  b.box(X,.706,Z+.138*s,5.327,.069,.09,0x7a7774,F.metal)
  b.box(X+s*2.251,.452,Z,.157,.862,.472,0x535457,F.metal)
 }
 for(let j=0;j<10;j++)bell(b,X+(j-4.5)*.493,.807,Z,.426,.085+.004*j)
 b.block(X,Z,5.438,.911)
 for(let j=0;j<4;j++){
  let cx=3.718+j*1.668
  if(cx>w*.5-1.33)break
  rect(cx,.081,2.184,.899,.049,2.372,j%2?0x926453:0x5c847b,F.cloth)
  b.ball(...at(cx,.38,3.247),.317,.317,.317,j%2?0x925448:0x87a1ba,F.gloss)
 }
 for(let j=0;j<Math.floor(w/3);j++){
  const u=(j-(Math.floor(w/3)-1)*.5)*3
  b.lamp(...at(u,H-.102,0),.092,d*.883,0xf6f4e7,.69,a)
 }
 ;[X,,Z]=at(-.074,0,half-1.654)
 b.spot(X,Z,'小元健身',...((v)=>[v[0],v[2]])(at(-w/2+2.773,0,half-6.369)),'力量训练区与跑步机',-.103,'健身房')
 if(d>20){let [u,,v]=at(-.041,0,2.764),[tx,,tz]=at(-3,0,-2.411);b.spot(u,v,'力量训练区',tx,tz,'综合训练器与卧推架',-.085)}
}
export function ping(b,x,z,a=0){
 const at=b.at(x,z,a)
 b.box(x,.753,z,1.527,.055,2.745,0x285e92,0,a)
 b.box(x,.785,z,.021,.007,2.732,P.white,0,a)
 for(let s of both){
  b.box(...at(s*.751,.785,0),.023,.007,2.739,P.white,0,a)
  b.box(...at(0,.785,1.353*s),1.509,.007,.021,P.white,0,a)
  b.cyl(...at(s*.857,.842,0),.017,.239,0x3b434a)
  for(let q of both)b.box(...at(s*.552,.37,q*1.058),.045,.744,.055,0x404750,F.metal,a)
 }
 for(let j=0;j<9;j++)b.box(x,.781+j*.019,z,1.733,.008,.017,j<8?0x364551:P.cream,0,a)
 b.cyl(...at(-.355,.791,1.11),.092,.014,0xe15b3c)
 b.box(...at(-.354,.794,1.222),.043,.027,.142,0xac834a,F.wood,a)
 b.ball(...at(-.218,.816,1.073),.021,.021,.021,P.cream)
 b.block(x,z,1.577,2.777,a,1)
}

