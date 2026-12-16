import * as T from 'three'
import {PI,TAU,len,clamp} from './plan.js'
import {F,palette as P,both} from './roomkit.js'
import {color} from './geometry.js'

const soft=[0x78978b,0x9c7461,0x567080,0xc99a6d]
const green=[0x5c7f42,0x37563b,0x507848,0x678e59,0x3a683c,0x306049]
const covers=[0xb96f47,0x8da8a2,0xeebd61,0x47595b,0x236872,0x1c314e,0xab5f48,0x8a4849]
export function leaf(b,A,B,w,t){
 const v=new T.Vector3(...B).sub(new T.Vector3(...A))
 const pt=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize())
 b.item('pinna',(A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2,w,.52*v.length(),w*.24,t,0,pt)
}
export function foliage(b,x,z,y=0,k=1,n=10){
 for(let j=0;j<n;j++){
  const a=j*2.4,reach=b.rand(.29,.59)*k,h=b.rand(.37,.78)*k
  const u=reach*Math.cos(a),v=reach*Math.sin(a)
  let A=[x+u*.18,y+h*.302,z+v*.18],B=[x+u,y+h,z+v]
  b.rod([x,y,z],A,.009*k,0x62783f)
  leaf(b,A,B,k*b.rand(.071,.105),b.pick(green))
 }
}
export function pot(b,x,z,k=1,y=0,t=0xe3e1d6){
 b.cyl(x,y+.238*k,z,.253*k,.476*k,t,F.stone,0,'vas')
 b.cyl(x,y+.452*k,z,.265*k,.046*k,t,F.stone)
 b.cyl(x,y+.481*k,z,.229*k,.019*k,0x433929)
 b.block(x,z,.437*k,.437*k,0,y+.7*k,.52)
 foliage(b,x,z,y+.49*k,k,14)
}
export function palm(b,x,z,y=0,h=9.2,r=3.41){
 const top=h+y
 const wood=0x887153
 b.cyl(x,y+h/2,z,.173,h,wood,F.ribs,0,'taper')
 b.cyl(x,top-.6,z,.179,1.48,0x6a7939,F.ribs)
 for(let j=0;j<14;j++){
  const angle=2.4*j,u=Math.cos(angle),v=Math.sin(angle),lift=.24+j/14*1.47,L=r*b.rand(.81,1.19)*(1-.38*j/14)
  const H=top+b.rand(-.3,.37),off=b.rand(-.4,.4)
  const point=(q,w=0)=>[x+L*q*u-v*(w+q*q*off),H+L*(q*lift-q*q*(.81+lift*.193))-.52*Math.abs(w),z+L*q*v+u*(w+q*q*off)]
  const tint=b.pick(green)
  for(let k=0;k<8;k++)b.rod(point(k/8),point((k+1)/8),.023*(1-.09*k),0x888c49)
  for(let k=0;k<19;k++){
   const t=(k+1)/21
   const wide=L*(.067+.126*Math.sin(t*PI))*(1-.39*t)
   for(let s of both)leaf(b,point(t),point(t+.128,s*wide),.054*L/2.49,color(tint,b.rand(.874,1.18)))
  }
 }
 b.shadow(x,z,r,r,.165)
}
export function tree(b,x,z,y=0,k=1){
 b.cyl(x,y+1.05*k,z,.116*k,2.1*k,0x816b55,F.ribs,0,'taper')
 for(let i=0;i<9;i++){
  const t=i*2.4,u=Math.cos(t)*b.rand(.518,1.27)*k,v=Math.sin(t)*b.rand(.5,1.34)*k
  const end=[x+u,y+k*(2.81+Math.sin(2*t)*.771),z+v]
  b.rod([x,y+1.37*k,z],end,.043*k,0x715740)
  for(let l=0;l<7;l++){
   b.item('leaf',end[0]+.31*k*Math.sin(l),end[1]+.172*k*Math.cos(l),end[2]+.31*k*Math.cos(l),1.785*k,1.689*k,.3,b.pick(green),F.leaf,[b.rand(-.77,.72),2.4*l,.61*l])
  }
  for(let j=0;j<10;j++){
   let a=[end[0]+k*b.rand(-.61,.61),end[1]+k*b.rand(-.61,.6),end[2]+k*b.rand(-.59,.59)]
   leaf(b,a,[a[0]+.32*k*Math.cos(j),a[1]+.3*k,a[2]+.26*k*Math.sin(j)],.069*k,b.pick(green))
  }
 }
 b.block(x,z,.5*k,.5*k,0,y+2.1*k)
 b.shadow(x,z,2.5*k,2.5*k,.23)
}
export function cup(b,x,y,z,ink=0x245c49,hot=true,a=0){
 const K=b.at(x,z,a)
 b.cyl(x,y+.078,z,.054,.156,0xfff8ee,0,0,'vas')
 b.cyl(x,y+.163,z,.058,.02,hot?0x262827:0xfff8ee)
 b.cyl(x,y+.176,z,.053,.015,hot?0x262827:0xfaf9e7)
 b.cyl(...K(0,y+.087,.052),.024,.008,ink,F.gloss,[PI/2,a,0])
 if(!hot)b.rod([x,y+.177,z],[x+.031,y+.29,z],.005,ink)
}
export function book(b,x,y,z,a=0,t=b.pick(covers),scale=1){
 b.box(x,y+.019*scale,z,.204*scale,.037*scale,.282*scale,0xebe2cc,0,a)
 b.box(x,y+.039*scale,z,.212*scale,.007*scale,.289*scale,t,0,a)
 const K=b.at(x,z,a)
 b.box(...K(-.101*scale,y+.021*scale,0),.017*scale,.039*scale,.282*scale,t,0,a)
 b.box(...K(0,y+.043*scale,-.067*scale),.136*scale,.003*scale,.03*scale,0xe9d2a9,0,a)
}
export function screen(b,x,y,z,a=0,laptop=false,coding=false){
 const f=b.at(x,z,a),w=laptop?.365:.556,h=w*.6
 const px=(u,Y,v)=>f(u,y+Y,v)
 if(laptop){
  b.box(...px(0,.015,.102),w,.027,.253,0x9ea4a7,F.metal,a)
  b.box(...px(0,.031,.091),w*.9,.008,.142,0x2e383f,0,a)
  b.box(...px(0,.03,.196),.144,.006,.076,0x808484,0,a)
 }else{
  b.box(x,y+.013,z,.231,.026,.154,0x43474b,0,a)
  b.box(x,y+.133,z,.075,.26,.05,0x44484b,0,a)
  b.box(...px(0,.019,.33),.421,.038,.132,0x303336,0,a)
  b.box(...px(0,.037,.33),.395,.013,.119,0x545559,F.ribs,a)
  b.ball(...px(.292,.029,.31),.036,.021,.056,P.black,0,a)
 }
 let yc=y+(laptop?.139:.329)
 b.box(x,yc,z,w+.018,h+.024,.029,0x22282b,0,a)
 b.panel(...f(0,yc,.017),w,h,a,coding?'code':'openlib',(c,W,H)=>{
  c.fillStyle=coding?'#182838':'#e0ecf0';c.fillRect(0,0,W,H)
  c.fillStyle=coding?'#244352':'#186363';c.fillRect(0,0,W,H*.23)
  c.fillStyle='#fffcf0';c.font='bold 18px Arial';c.fillText(coding?'LAB    /    Workspace':'SCUT   |   华南理工大学图书馆',11,H*.16,W-20)
  for(let j=0;j<8;j++){
   c.fillStyle=coding?['#e8af76','#afbadd','#7fc2c0'][j%3]:'#8ba5ad';c.fillRect(W*.11,H*(.308+j*.079),W*(.31+.34*Math.abs(Math.sin(j*1.4))),3)
  }
  if(!coding){c.fillStyle='#276b6c';c.fillRect(W*.72,H*.29,W*.21,H*.31)}
 },true,144)
}
function reader(b,x,z,a,y=0){
 const at=b.at(x,z,a),shirt=b.pick([0xf1e7cf,0x385453,0xa9876d,0x8998ae,0xd5b9b5]),skin=0xe3b48f
 b.ball(...at(0,y+.732,-.062),.211,.36,.131,shirt,F.cloth,[-.16,a,0])
 b.cyl(...at(0,y+1.04,-.119),.067,.149,skin)
 b.ball(...at(0,y+1.191,-.167),.114,.153,.137,skin,0,[-.268,a,0])
 b.ball(...at(0,y+1.222,-.136),.12,.144,.131,0x362e2b,0,[-.268,a,0])
 b.ball(...at(0,y+1.316,-.207),.114,.065,.112,0x332b26,F.cloth,a)
 for(let s of both){
  b.rod(at(s*.185,y+.924,-.084),at(s*.236,y+.799,-.246),.063,shirt)
  b.rod(at(s*.236,y+.799,-.246),at(s*.127,y+.803,-.487),.046,skin)
  b.rod(at(s*.107,y+.516,0),at(s*.138,y+.47,-.422),.075,0x344452)
  b.rod(at(s*.138,y+.47,-.422),at(s*.16,y+.09,-.437),.065,0x344452)
  b.box(...at(s*.16,y+.072,-.48),.146,.126,.247,0xebe2cd,0,a)
 }
}
export function chair(b,x,z,a=0,t=0xaa815e,y=0,person=false,arms=false){
 const at=b.at(x,z,a)
 b.box(x,y+.444,z,.492,.075,.462,t,F.cloth,a)
 b.box(...at(0,y+.731,.211),.492,.318,.046,t,F.cloth,[.107,a,0])
 for(let s of both){
  b.box(...at(s*.202,y+.223,-.174),.035,.451,.039,0x584e42,F.wood,a)
  b.box(...at(s*.202,y+.376,.189),.035,.759,.039,0x584e42,F.wood,a)
  if(arms)b.box(...at(s*.251,y+.639,0),.053,.043,.446,P.oak,F.wood,a)
 }
 b.block(x,z,.445,.407,a,.91+y,.42)
 if(person)reader(b,x,z,a,y)
}
export function sofa(b,x,z,w=2.48,a=0,t=0x56867e){
 const at=b.at(x,z,a)
 b.box(x,.172,z,w,.248,.765,0x644f3c,F.wood,a)
 b.box(x,.388,z,w,.244,.776,t,F.cloth,a)
 b.box(...at(0,.665,-.34),w,.587,.195,color(t,.79),F.cloth,a)
 for(let s of both){
  b.box(...at(s*(w/2-.094),.49,0),.188,.53,.81,color(t,.818),F.cloth,a)
  b.box(...at(s*(w/4-.05),.73,-.22),w/2-.219,.474,.11,t,F.cloth,[-.145,a,0])
  b.box(...at(s*(w/2-.399),.67,-.038),.343,.321,.158,s<0?0xedca93:0xbd7045,F.cloth,[-.31,a,.17*s])
 }
 b.block(x,z,w,.889,a,1,.44)
}
export function table(b,x,z,w=3.2,d=1.39,a=0,kind='study',n=3,wood=P.ash,y=0){
 const at=b.at(x,z,a),top=y+.761,study=kind==='study'||kind==='pc',eat=kind==='eat'||kind==='coffee'
 b.box(x,top-.038,z,w,.076,d,wood,F.wood,a)
 for(let s of both){
  if(study)b.box(...at(s*(w*.5-.106),y+.364,0),.082,.721,d*.865,0xbfa17f,F.wood,a)
  else for(let j of both)b.box(...at(s*(w*.5-.13),y+.364,j*(d*.5-.09)),.061,.719,.061,0x525556,F.metal,a)
 }
 b.block(x,z,w,d,a,top,.49)
 if(study){
  for(let s of both)b.cyl(...at(s*w*.323,top+.223,0),.018,.45,P.pewter,F.metal)
  b.box(...at(0,top+.481,0),w*.871,.057,.099,0xf0e6d4,F.metal,a)
  b.lamp(...at(0,top+.448,0),w*.859,.087,0xffebba,.57,a)
  b.box(...at(0,top+.049,0),w*.746,.071,.106,P.black,0,a)
 }
 for(let i=0;i<n;i++)for(let s of both){
  const u=w*((i+.5)/n-.5),dir=a+(s>0?0:PI)
  let [X,,Z]=at(u,0,s*(d*.5+.281))
  const guest=study&&b.rng()<.158||eat&&b.rng()<.104
  chair(b,X,Z,dir,study?0xc49768:kind==='coffee'?b.pick(soft):0xae693f,y,guest)
  if(kind==='pc'||kind==='study'&&(guest||b.rng()<.183))screen(b,...at(u,top,s*.199),dir,kind!=='pc',b.rng()<.5)
  else if(kind==='study'&&(guest||b.rng()<.409))book(b,...at(u-.078,top,s*d*.32),b.rand(-.35,.35)+a)
  if(eat&&b.rng()<.27||study&&b.rng()<.216)cup(b,...at(u+(study?.301:.171),top,s*d*.217),eat?0x26795e:0x48536a,b.rng()<.65,dir)
 }
}
export function roundTable(b,x,z,r=.59,a=0,n=3,t=P.ash){
 b.cyl(x,.721,z,r,.061,t,F.wood)
 b.cyl(x,.358,z,.047,.683,P.black,F.metal)
 b.cyl(x,.04,z,.31,.063,P.black,F.metal)
 b.block(x,z,r*1.61,r*1.61,0,.76,.351)
 for(let i=0;i<n;i++){
  let angle=i*TAU/n+a
  chair(b,x+Math.sin(angle)*(r+.362),z+Math.cos(angle)*(r+.362),angle,b.pick(soft),0,b.rng()<.109)
  if(b.rng()<.47)cup(b,x+Math.sin(angle)*r*.54,.754,z+Math.cos(angle)*r*.54,0x2e7156,true,angle)
 }
}
export function shelf(b,x,z,w=7.111,a=0,h=2.19,wood=0xc3976a,tag=''){
 const at=b.at(x,z,a),d=.586
 b.box(x,.073,z,w,.144,d-.083,0x65584b,F.wood,a)
 b.box(x,(h+.109)/2,z,w-.053,h-.177,d-.07,color(0xe4d2b8,b.rand(.085,.99)),F.books,a)
 b.box(x,h-.043,z,w,.089,d+.015,wood,F.wood,a)
 const n=Math.max(1,Math.round(w/1.164))
 for(let j=0;j<=n;j++){
  const edge=j===0||j===n
  b.box(...at(-w*.5+j*w/n,h/2,0),edge?.069:.039,h,d,wood,F.wood,a)
 }
 for(let j=1;j<6;j++)b.box(x,.139+j*(h-.174)/6,z,w,.024,d-.011,wood,F.wood,a)
 if(tag)for(let s of both){
  b.label(...at(s*(w*.5+.039),h-.42,0),.417,.269,tag,a+s*PI/2,'#42392f','#f6efdd')
 }
 b.block(x,z,w+.05,d,a,h,.629)
}
export function lampGrid(b,fromX,toX,fromZ,toZ,ceiling=b.h,nx=3,nz=4,style=0){
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
  const dx=(toX-fromX)/nx,dz=(toZ-fromZ)/nz,x=fromX+dx*(i+.5),z=fromZ+dz*(j+.5)
  if(style===1){
   b.cyl(x,ceiling-.032,z,.148,.056,0x504c49)
   b.cyl(x,ceiling-.066,z,.104,.031,0xffedbf,F.light)
   b.pool(x,z,dx*.61,dz*.61,.55)
  }else{
   b.box(x,ceiling-.019,z,.141,.064,dz*.82,0x554e46)
   b.lamp(x,ceiling-.064,z,.073,dz*.789,0xfff1d7,.637)
  }
 }
}
export function pendant(b,x,z,top=3.81,h=2.23,r=.22,t=P.black){
 b.rod([x,h+.11,z],[x,top,z],.011,0x382f27)
 b.cyl(x,h+.125,z,r,.25,t,F.metal,0,'taper')
 b.cyl(x,h,z,r*.934,.023,0xffe5ae,F.light)
 b.pool(x,z,2.84,2.84,1.03)
}
export function storefront(b,x,z,w,h=3.46,a=0,door=2.9,fr=0x353737){
 const at=b.at(x,z,a)
 const box=(u,y,v,W,H,D,c,k=0)=>b.box(...at(u,y,v),W,H,D,c,k,a)
 for(let s of both){
  const L=(w-door)/2,u=s*(door/2+L/2),N=Math.ceil(L/2.12)
  const [X,,Z]=at(u,0,0)
  box(u,h/2,0,L,h,.034,0x779ca2,F.glass)
  b.block(X,Z,L,.111,a,h,.27)
  for(let j=0;j<=N;j++)box(s*(door/2+L*j/N),h*.5,0,.058,h,.083,fr,F.metal)
  box(u,.076,0,L,.152,.106,fr,F.metal)
  box(u,1.39,0,L,.062,.055,0xbcc9b5)
  box(s*(door/2+.2),1.135,.113,.039,.71,.058,0xf3d697,F.metal)
 }
 box(0,h-.05,0,w,.094,.117,fr,F.metal)
}

