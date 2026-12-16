import * as T from 'three'
import {canopy,underplant} from './forest.js'
import {PI,TAU,mix,clamp,range,pick,rand,land,roads,border,inside,inWater,islands,bridges,north,south,block,hit,treeLog,onPath,places,distanceTo} from './plan.js'
import {C,P,box,plank,beam,rod,cyl,color,rock,registerPrimitive,primitive,canvas,shade,rect,glow,ring,quad,surface,pool,mid} from './geometry.js'

// Procedural foliage sheets. Silhouettes, veins and luminance are drawn once locally.
export function paintLeaves(){
 const el=canvas(1024),g=el.getContext('2d')
 function grey(t){const a=Math.round(t*255);return 'rgb('+a+','+a+','+a+')'}
 function stroke(x,y,X,Y,r,s){
  g.lineWidth=r;g.strokeStyle=grey(s);g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()
 }
 function leaf(x,y,a,R,r,s){
  g.fillStyle=grey(s);g.beginPath();g.ellipse(x,y,R,r,a,0,TAU);g.fill()
 }
 // Broadleaf clusters.
 for(let j=0;j<26;j++){
  const a=range(-PI,PI),r=range(75,199),X=256+r*Math.cos(a),Y=256+r*Math.sin(a)
  stroke(256,335,X,Y,3,.43)
  for(let k=0;k<107;k++){
   const b=range(0,TAU),l=Math.sqrt(rand())*range(35,71),x=X+l*Math.cos(b),y=Y+l*Math.sin(b)
   leaf(x,y,a+b,range(5,16),range(2.5,9),range(.54,1.02))
  }
 }
 for(let k=0;k<1450;k++){
  const a=rand()*TAU,r=205*Math.sqrt(rand())
  leaf(256+r*Math.cos(a),256+r*Math.sin(a),a,range(6,15),range(2,7),range(.55,1.03))
 }
 // Palm: one curved pinna from every rib position on a long midrib.
 g.save();g.translate(512,0);stroke(256,516,256,0,6,.78)
 for(let s of [-1,1])for(let i=0;i<78;i++){
  const t=i/78,y=509*(1-t),l=217*Math.sin(Math.pow(t,.88)*PI)**.62*range(.7,1)
  g.fillStyle=grey(range(.56,1))
  g.beginPath();g.moveTo(256,y);g.quadraticCurveTo(256+s*l*.64,y-75,256+s*l,Math.max(2,y+range(-49,45)))
  g.quadraticCurveTo(256+s*l*.67,y-47,256,y+11);g.fill()
 }
 g.restore()
 // Willow streamers.
 g.save();g.translate(0,512)
 for(let i=0;i<17;i++){
  const x0=range(172,333),x1=range(31,483),y1=range(255,488);let last
  for(let j=0;j<44;j++){
   let t=j/43,x=mix(x0,x1,Math.sqrt(t))+8*Math.sin(j*.18+i),y=y1*t
   if(last)stroke(...last,x,y,1.76,.43)
   leaf(x+(rand()-.5)*12,y+3,range(1,2.13),range(12,21),range(3.7,7),range(.55,1))
   last=[x,y]
  }
 }
 g.restore()
 // Ornamental grass and reeds.
 g.save();g.translate(512,512)
 for(let i=0;i<100;i++){
  const x=range(92,420),X=clamp(x+range(-176,176),8,506),y=range(16,390)
  g.fillStyle=grey(range(.64,1));g.beginPath();g.moveTo(x-6,512)
  g.quadraticCurveTo(x,287,X,y);g.quadraticCurveTo(x+10,301,x+8,512);g.fill()
 }
 g.restore()
 const tex=new T.CanvasTexture(el);tex.anisotropy=2
 return tex
}
function leafModel(k,build){
 const p=[],uv=[],n=[],ix=[]
 const card=(a,b,c,d,normal,t=0,bot=0,top=1)=>{
  let i=p.length/3
  for(const [j,v] of [a,b,c,d].entries()){
   p.push(...v);n.push(...(typeof normal[0]==='number'?normal:normal[j]))
   uv.push((t%2+.016+(j===1||j===2?.968:0))*.5,(1-Math.floor(t/2)+.012+(j>=2?top:bot)*.976)*.5)
  }
  ix.push(i,i+1,i+2,i,i+2,i+3)
 }
 build(card)
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('normal',new T.Float32BufferAttribute(n,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(ix);geo.computeBoundingSphere();registerPrimitive(k,geo)
}
function buildModels(){
 for(let i=0;i<3;i++)leafModel('tree'+i,card=>{
  const count=i===2?7:i?26:33
  for(let j=0;j<count;j++){
   let a=j*2.39996,r=Math.sqrt(rand())*.69,xx=r*Math.cos(a),zz=r*Math.sin(a),yy=range(-.42,.73)*(1-.5*r)
   let b=range(0,PI),w=range(.39,.63)*(i===2?1.52:1),sx=Math.sin(b)*w,sz=Math.cos(b)*w,tilt=range(-.84,.84),h=Math.sqrt(1-tilt*tilt)*w
   const at=(s,t)=>[xx+sx*s+sz*t*tilt,yy+h*t,zz+sz*s-sx*t*tilt]
   const verts=[at(-1,-1),at(1,-1),at(1,1),at(-1,1)]
   card(...verts,verts.map(v=>[v[0],v[1]+.24,v[2]]))
  }
 })
 leafModel('treePalm',card=>{
  for(let j=0;j<21;j++){
   const a=j*2.39996,b=range(.88,1.26),rise=range(.16,.84),fall=range(.08,.59)
   const q=(t,k)=>{
    const u=(1.15-rise*.69)*t*b
    return [Math.cos(a)*u+Math.sin(a)*.256*k,Math.sin(t*2.34)*rise-t*t*fall-.026*Math.abs(k),Math.sin(a)*u-Math.cos(a)*.256*k]
   }
   for(let i=0;i<5;i++){
    const t=i/5,T=t+.2
    card(q(t,-1),q(t,1),q(T,1),q(T,-1),[Math.cos(a)*t,.84,Math.sin(a)*t],1,t,T)
   }
  }
 })
 leafModel('treeWillow',card=>{
  for(let j=0;j<39;j++){
   let a=j*2.39996,b=range(.32,.89),c=Math.cos(a),s=Math.sin(a),r=range(.23,1.05)
   const pt=(k,t)=>[c*b+s*k*.37+.096*c*t,.42-t*r*1.85,s*b-c*k*.37+.096*s*t]
   card(pt(-1,1),pt(1,1),pt(1,0),pt(-1,0),[c,.23,s],2)
  }
 })
 leafModel('treeTuft',card=>{
  for(let j=0;j<3;j++){
   let a=j*PI/3,dx=Math.cos(a),dz=Math.sin(a)
   card([-dx,0,-dz],[dx,0,dz],[dx,1,dz],[-dx,1,-dz],[dz*.33,.81,-dx*.33],3)
  }
 })
}
const green=[0x809740,0x607941,0x5e8149,0x798b43,0x62774b,0x657535,0x466c3d,0x637e44,0x819b44,0x497040]
const bark=[0x716249,0x6a5949,0x594b3e,0x77634b,0x645241]
const blossoms=[0xf8a4b6,0xffb8c3,0xf0a6bc,0xffcad1]
const trunks=[]
function L(k,x,y,z,w,h,d,c,a=0){primitive('tree'+k,x,y,z,w,h,d,c,P.leaves,a)}
function free(x,z,r=1){
 if(!inside(x,z)||inWater(x,z,1.2)||hit(x,z,r)||bridges.some(b=>distanceTo(x,z,[b.x,b.z],[b.X,b.Z])<b.w*.5+1.7))return false
 for(let p of places)if(Math.hypot(p.sx-x,p.sz-z)<3.6)return false
 if(Math.abs(x)<84&&z>=40&&z<211)return false
 if(Math.abs(x)<55&&z<=-76&&z>-232)return false
 if(x>-456&&x< -364&&z>107&&z<284||x>-131&&x<0&&z>-477&&z< -277||x>=-585&&x< -461&&z>94&&z<244)return false
 if(Math.abs(x)<54&&z>209&&z<304||Math.abs(x)<29&&z>=304&&z<440)return false
 if(Math.abs(Math.abs(x)-166)<19&&z>224&&z<266)return false
 if(Math.abs(x)<36&&z<-271&&z>-483||x>140&&x<200&&z<-290&&z>-403)return false
 if(x> -345&&x< -291&&z< -29&&z> -66)return false
 if(onPath(x,z,r))return false
 for(let p of trunks){let dx=x-p[0],dz=z-p[1];if(dx*dx+dz*dz<Math.max(17,p[2]*p[2]*1.46))return false}
 return true
}
function tree(x,z,type='tree',h=range(5.9,10.3),force=false){
 if(!force&&!free(x,z,1.44))return
 const y=land(x,z),wood=pick(bark),a=range(0,TAU),palm=type==='palm',willow=type==='willow',fir=type==='fir'
 const r=palm?h*.26:fir?h*.16:h*range(.344,.482),trunk=h*range(.017,.027),k=type==='pink'?pick(blossoms):type==='red'?pick([0xd66944,0xf88c4b,0xe65b37]):pick(green)
 trunks.push([x,z,r]);treeLog.push([x,z,r,k,type])
 block(x,z,trunk*1.85,trunk*1.85,y+h*.63)
 shade(x,z,r*1.32,r*1.23,.57)
 shade(x,z,r*.43,r*.43,.56)
 let top=y+h*.68,xx=x+Math.cos(a)*h*.046,zz=z+Math.sin(a)*h*.046
 if(palm){
  const H=y+h*.83
  rod([x,y,z],[xx,H,zz],.214,0x95846b,P.trunk,'taper')
  rod([xx,H-.86,zz],[xx,H+.16,zz],.26,0x799042,P.trunk)
  L('Palm',xx,H,zz,r*1.31,r*1.21,r*1.31,pick([0x426638,0x47652d,0x5f722a,0x556d35]),a)
  return
 }
 if(!fir&&!willow){
  const variant=rand()>.465?1:0
  const tone=type==='pink'||type==='red'?k:color(k,variant?.887:1.19)
  canopy(x,y,z,a,r*(variant?1.657:2.041),h,tone,variant,type)
  if(h>6.25&&rand()<.57)for(let j=0;j<5;j++){
   let t=a+j*1.258,xx=x+Math.cos(t)*trunk*3.1,zz=z+Math.sin(t)*trunk*3.1
   if(onPath(xx,zz,.26))continue
   let s=range(.76,1.74)
   underplant(j%3?'fern':'bracken',xx,land(xx,zz)-.014,zz,t,s,s,s,0xbddd86)
  }
  return
 }
 rod([x,y-.065,z],[xx,top,zz],trunk,wood,P.trunk,'taper')
 if(fir){
  for(let j=0;j<4;j++){
   let w=r*(1-j*.226)
   L(2,xx,y+h*(.39+.163*j),zz,w,w*.88,w,color(0x4b7843,.94+j*.066),a+j)
  }
  return
 }
 const centre=[xx,top,zz]
 for(let j=0;j<4;j++){
  const b=a+j*2.39996,t=range(.39,.83),start=mid([x,y,z],centre,t)
  const tip=[xx+Math.cos(b)*r*(willow?.82:.55),top+r*range(-.17,.34),zz+Math.sin(b)*r*(willow?.82:.55)]
  rod(start,tip,trunk*.53,wood,P.trunk,'taper')
 }
 if(willow){
  L('Willow',xx,top-.16,zz,r*1.1,r*.91,r*1.1,0x82ab47,a)
  L(1,xx,top+.68,zz,r,.47*r,r,0x74a043,a*.82)
 }else{
  L(pick([0,1]),xx,top,zz,r,h*.301,r*.97,k,a)
  if(type==='red'||type==='pink')L(2,xx,top-1.27,zz,r*.9,r*.47,r*.91,pick(green),a+1.5)
 }
}
function shrub(x,z,h,w,c){
 L(2,x,land(x,z)+h*.43,z,w,h*.63,w*.9,c,rand()*PI)
 shade(x,z,w*1.15,w,.46)
}
export function createGarden(){
 buildModels()
 for(let s of [-1,1]){
  // Royal palms at the main entrance, and the two tree-lined side avenues.
  for(let j=0;j<=9;j++){
   tree(s*25.8,320+j*10.2,'palm',range(9.9,13.3),true)
   tree(s*38.3,320+j*10.2,'palm',range(10.2,12.4),true)
   for(let q=0;q<4;q++){
    shrub(s*25.55,319.5+j*10.25+q*1.8,.74,1.14,q===0?0xd56555:pick(green))
   }
  }
  for(let j=0;j<=14;j++)tree(s*96,60+15.6*j,'tree',range(7.4,11.8))
  for(let j=0;j<11;j++){
   const z=210+j*7.6
   tree(s*(55+range(2,13)),z,j%4===0?'red':'tree',range(5.44,8.3))
  }
  for(let j=0;j<6;j++){
   const x=s*(16+j*10.7),z=38.4+1.1*Math.sin(j)
   tree(x,z,j%2?'fir':'palm',range(5.6,8.1))
  }
  for(let j=0;j<4;j++)for(let q of [-1,1])tree(s*155+q*24,116+j*15.5,j===2?'pink':'tree',range(5.1,7.5))
  for(let j=0;j<28;j++){
   const x=s*(70+10*j)
   for(let k of [-1,1]){
    const z=(k>0?south:north)(x)+k*range(12,24)
    const type=(x<-305&&k===-1?'pink':x>234&&j%2===0?'willow':j%7===0?'red':j%4===0?'fir':'tree')
    tree(x,z,type,range(6,10.1))
   }
  }
 }
 for(let i=0;i<39;i++){
  const x=range(-387,-259),z=range(-91,-47)
  tree(x,z,rand()<.62?'pink':'tree',range(5.8,9.4))
 }
 for(let [x,z,rx,rz] of islands){
  for(let i=0;i<12;i++){
   const a=i*TAU/12,xx=x+Math.cos(a)*rx*.74,zz=z+Math.sin(a)*rz*.72
   if(i%4===1)tree(xx,zz,'willow',range(5.2,7.4))
   else if(!hit(xx,zz,1.6))shrub(xx,zz,range(.68,1.43),1.45,pick(green))
  }
 }
 for(let [x,z] of [[-85,64],[85,64],[-226,66],[-85,-62],[85,-62],[-226,-126]]){
  tree(x,z,'tree',9.3,true)
  for(let i=0;i<24;i++){
   const a=i*TAU/24
   shrub(x+3.9*Math.sin(a),z+3.9*Math.cos(a),.94,1.03,i%2?0xe66e53:0xe8965a)
  }
 }
 // Street alignments. Nothing planted across a path or in a doorway.
 for(let pts of roads)for(let i=1;i<pts.length;i++){
  const [x,z]=pts[i-1],[X,Z]=pts[i],L=Math.hypot(X-x,Z-z),a=Math.atan2(X-x,Z-z)
  for(let j=13.5;j<L-9;j+=range(9,14.1))for(let s of [-1,1]){
   const xx=x+j*Math.sin(a)+s*11.63*Math.cos(a),zz=z+j*Math.cos(a)-s*11.63*Math.sin(a)
   tree(xx,zz,rand()<.06?'red':'tree',range(6.2,10.9))
  }
 }
 for(let i=0;i<5350;i++){
  let x=range(-816,365),z=range(-509,424)
  if(Math.abs(x)<67&&z>-72&&z<444||Math.abs(x)<210&&Math.abs(z)<45)continue
  tree(x,z,pick(['tree','tree','tree','tree','tree','tree','tree','red','fir','tree','tree','pink']),range(5,10.7))
 }
 // A low bank with consistently open paths, framed views across the main axis
 // and taller pockets of shade around the outer bends of the river.
 for(let s of [-1,1]){
  const edge=s===1?south:north
  for(let x=-476;x<349;x+=range(5.2,13.4)){
   const z=edge(x)+s*range(1.84,4.61)
   if(Math.abs(x)<30||Math.abs(x+323)<34||Math.abs(x-115)<13)continue
   if(rand()<.26)continue
   tree(x,z,rand()<.31?'willow':rand()<.18?'palm':'tree',range(5.6,10.7))
  }
  for(let i=0;i<580;i++){
   const x=range(-486,343),z=edge(x)+s*range(.62,3.15)
   if(onPath(x,z,1.08)||hit(x,z,.51)||Math.abs(x)<21)continue
   const h=range(.41,1.04)
   if(rand()<.41)shrub(x,z,h,range(.54,1.1),pick(green))
   const jMax=rand()<.56?2:4
   for(let j=0;j<jMax;j++){
    let xx=x+range(-1.38,1.38),zz=z+range(-.62,.62)
    let kind=rand()<.29?'bush':rand()<.61?'fern':'bracken'
    let w=kind==='bush'?range(3.2,5.9):range(1.02,1.92)
    underplant(kind,xx,land(xx,zz)-.044,zz,rand()*TAU,w,kind==='bush'?range(1.55,2.46):w*.98,w,kind==='bush'?0x80b592:0xd2d995)
   }
  }
 }
 for(let i=0;i<2650;i++){
  const x=range(-498,349),s=pick([-1,1]),z=(s>0?south:north)(x)+range(-.64,.56)*s
  const h=range(.29,.92)
  L('Tuft',x,-.21,z,h*.91,h,h*.91,pick([0x9eaf44,0x839344,0x5e963d,0x548133]),range(0,TAU))
 }
 for(let i=0;i<1720;i++){
  const x=range(-669,361),z=range(-465,419)
  if(!free(x,z,.8)||Math.abs(x)<77&&z> -72&&z<441)continue
  const k=pick(green)
  for(let j=0;j<3;j++)shrub(x+range(-1.2,1.25),z+range(-1.17,1.29),range(.46,1.37),range(.65,1.62),j===2&&rand()<.09?pick(blossoms):k)
 }
 // Flower beds deliberately kept to the outside of the central sight line.
 for(let s of [-1,1])for(let j=0;j<78;j++){
  const x=s*(24+j*.48),z=282+Math.sin(j*.08)*.72
  if(Math.abs(x)<39.5)continue
  shrub(x,z,range(.49,.78),.73,rand()<.56?0xec8359:0xf3ad64)
  shrub(x,z+.88,.69,.8,0x578a3a)
 }
}

