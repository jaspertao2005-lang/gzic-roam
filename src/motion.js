import {types,defaultCar,defaultJet} from './fleet.js'
import {disembark,riverMode,stepRiver,riverCamera} from './river.js'
import * as T from 'three'
import {PI,TAU,clamp,mix,smooth,angleDiff,valid,safe,hit,deckAt,floorY,inWater,inside,land,len,parkingNear,scenic} from './plan.js'
export const modes=[
 {id:'walk',label:'步行',speed:2.25,r:.33,eye:1.68,reach:4.5,icon:'walk',hot:'1'},
 {id:'run',label:'跑步',speed:5.95,r:.33,eye:1.68,reach:5.15,icon:'run',hot:'2'},
 {id:'bike',label:'骑行',speed:8.56,r:.48,eye:1.56,reach:5.31,icon:'bike',hot:'3'},
 {id:'car',label:'驾车',speed:16.8,r:1.07,eye:1.32,reach:8.1,icon:'car',hot:'4'},
 {id:'fly',label:'自由飞行',speed:16.5,r:.38,eye:0,reach:0,icon:'fly',hot:'5',air:true},
 {id:'pack',label:'喷气背包',speed:12.9,r:.42,eye:1.64,reach:5.6,icon:'pack',hot:'6',air:true},
 {id:'jet',label:'喷气机',speed:39.2,r:4.42,eye:1.7,reach:16.2,icon:'jet',hot:'7',air:true},
 {id:'swim',label:'游泳',speed:1.54,r:.34,eye:.34,reach:3.94,icon:'swim',hot:'8',water:true},
 {id:'boat',label:'划船',speed:3.48,r:.83,eye:1.04,reach:7.04,icon:'boat',hot:'9',water:true}
]
export const rules=Object.fromEntries(modes.map(m=>[m.id,m]))
export const startPose=[-116,22,-38,17,8,67,58]
function approach(n,target,step){return n+clamp(target-n,-step,step)}
const ease=(a,b,d,dt)=>mix(a,b,1-Math.exp(-d*dt))
function groundAt(x,z){return inside(x,z)?Math.max(-.3,floorY(x,z)):4.5}
const v3=()=>new T.Vector3()
export function roof(x,z,r=0){
 let y=groundAt(x,z)
 for(let i=0;i<12;i++){
  const o=hit(x,z,r,y+.058,150)
  if(!o||o.h<=y)break
  y=o.h
 }
 if(Math.abs(x)<58+r&&z>77-r&&z<191+r)y=Math.max(y,31.5)
 let b=deckAt(x,z,-r)
 if(b?.b.kind==='covered')y=Math.max(y,b.h+4.83)
 if(b?.b.kind==='bow')y=Math.max(y,b.h+1.1)
 return y
}
export class Motion {
 constructor(camera,onAlert=()=>{}){
  this.c=camera;this.tell=onAlert;this.carKey=defaultCar;this.jetKey=defaultJet;this.airCar=false
  this.keys=new Set();this.stick={x:0,z:0,lift:0,boost:false,brake:false}
  this.p={mode:'fly',x:0,y:26,z:0,yaw:0,pitch:0,speed:0,third:false,alt:0,slope:0,vx:0,vz:0,vy:0,brake:false,phase:0,tilt:0,steer:0,turn:0,zoom:0,orbit:0,hideModel:false}
  this.view={walk:false,run:false,bike:true,car:true,pack:true,jet:true,swim:true,boat:true}
  this.lastHint=-12;this.t=0;this.bob=.67;this.mouseIdle=0;this.assist=0;this.landing=false
  this.home()
 }
 home(){
  this.clear();this.mode('fly',false)
  this.pose(...startPose);this.updateCamera()
 }
 clear(){
  this.keys.clear();this.stick={x:0,z:0,lift:0,boost:false,brake:false}
  this.stop()
 }
 stop(){
  Object.assign(this.p,{speed:0,steer:0,tilt:0,vx:0,vz:0,vy:0,brake:false})
  this.landing=false;this.assist=0
 }
 pose(x,y,z,tx,ty,tz,fov=59){
  const p=this.p
  p.x=x;p.y=y;p.z=z;p.yaw=Math.atan2(tx-x,z-tz);p.pitch=Math.atan2(ty-y,len(tx-x,tz-z));p.orbit=0
  p.alt=Math.max(0,y-floorY(x,z))
  this.fov=fov;p.zoom=0
 }
 hint(msg){
  if(this.t-this.lastHint>3.75){this.tell(msg);this.lastHint=this.t}
 }
 selectRide(id,notify=true){
  const v=types[id]
  if(!v)return false
  if(v.air)this.jetKey=id
  else this.carKey=id
  this.clear()
  this.mode(v.air?'jet':'car',false)
  const english=typeof document!=='undefined'&&document.documentElement.lang.startsWith('en')
  if(notify)this.tell(v.name+(id==='tesla'?(english?' · L to fly or land':' · 按 L 起飞或降落'):''))
  return true
 }
 setRide(k){
  this.airCar=false
  this.p.ride=k==='jet'?types[this.jetKey]:k==='car'?types[this.carKey]:null
 }
 currentSpec(){
  const p=this.p,v=p.ride,r=rules[p.mode]
  if(!v||p.mode!=='car'&&p.mode!=='jet')return r
  const aerial=p.mode==='jet'
  const r0=aerial?v.air?v.width*.51:2.5:Math.max(1.035,.524*v.width)
  return {...r,r:r0,reach:v.back*(this.airCar?1.424:1),eye:v.eye,speed:this.airCar?32.3:v.speed,accel:v.accel,turn:this.airCar?1.33:v.turn}
 }
 mode(k,notify=true){
  if(!rules[k])return
  if(this.rooms?.preview)this.rooms.unstage()
  if(this.rooms?.indoors){
   if(k==='swim'&&this.rooms.hall.pool){this.rooms.poolEnter();return}
   if(k==='walk'||k==='run'){
    if(this.p.pool)this.rooms.leavePool()
    this.p.mode=k;this.stop();this.updateCamera();return
   }
   this.rooms.exit(undefined,true)
  }
  const p=this.p,old=this.currentSpec()
  this.setRide(k)
  const r={...rules[k],...(p.ride?{r:k==='jet'?p.ride.width*.51:1.07}:{})},prev=p.mode
  this.stop()
  p.yaw+=p.orbit;p.orbit=0;p.mode=k;p.third=!!this.view[k];p.slope=0;p.hideModel=false
  if(r.water){riverMode(this,k);if(notify)this.tell(r.label+'模式');this.updateCamera();return}
  if(old.water&&!r.air)[p.x,p.z]=disembark(p.x,p.z)
  if(r.air){
   if(k==='jet'){
    p.y=Math.max(p.y,roof(p.x,p.z,r.r)+4.3,groundAt(p.x,p.z)+12.5)
    p.pitch=-.16
   }else if(k==='pack'){
    p.y=Math.max(p.y-(prev==='fly'?1.2:0),groundAt(p.x,p.z)+2.5)
    if(hit(p.x,p.z,.56,p.y,1.85))p.y=roof(p.x,p.z,.56)+2
    p.pitch=-.14
   }else{
    p.y=clamp(p.y+(!old.air?2.46:old.eye),groundAt(p.x,p.z)+1,600)
    p.pitch=clamp(p.pitch,-.9,.62)
   }
  }else{
   const atStart=len(p.x-startPose[0],p.z-startPose[2])<.5
   if(k==='car'&&prev!=='car'){
    // A first drive starts by the central square looking along the library avenue.
    const [x,z,yaw]=atStart?[-82.9,268,0]:parkingNear(p.x,p.z,p.yaw)
    p.x=x;p.z=z;p.yaw=yaw
   }else if(k==='car'&&prev==='car'){
    if(!valid(p.x,p.z,p.ride.length*.52))[p.x,p.z,p.yaw]=parkingNear(p.x,p.z,p.yaw)
   }else if(atStart){
    p.x=-57;p.z=-36;p.yaw=PI
   }else{
    const [x,z]=safe(p.x,p.z,r.r+(k==='car'?.96:k==='bike'?.39:.04))
    p.x=x;p.z=z
   }
   p.y=floorY(p.x,p.z)
   p.pitch=p.third?-.171:prev!==k?.01:clamp(p.pitch,-.28,.31)
  }
  p.alt=Math.max(0,p.y-floorY(p.x,p.z))
  this.fov=k==='jet'?62:k==='fly'?59:65
  p.zoom=0
  if(notify)this.tell(r.label+'模式')
  this.updateCamera()
 }
 toggleCamera(){
  const p=this.p
  if(p.mode==='fly'){
   this.tell('自由飞行已是无载具视角');return
  }
  p.third=!p.third;this.view[p.mode]=p.third
  p.pitch=p.third?-.158:-.023;p.orbit=0;p.zoom=0
  this.updateCamera()
  this.tell(p.third?'第三人称':'第一人称')
 }
 teleport(point,mode=this.p.mode){
  this.rooms?.release()
  this.clear()
  const p=this.p
  this.setRide(mode);p.mode=mode;p.third=!!this.view[mode]
  const r=this.currentSpec()
  if(r.water){
   riverMode(this,mode,point.sx,point.sz,Math.atan2(point.tx-point.sx,point.sz-point.tz))
   this.updateCamera();this.tell('已到达 '+point.code+' 附近的水域');return
  }
  const [x,z,heading]=r.air?[point.sx,point.sz]:mode==='car'
   ? parkingNear(point.sx,point.sz,Math.atan2(point.tx-point.sx,point.sz-point.tz))
   :safe(point.sx,point.sz,r.r+(mode==='bike'?.39:.02))
  p.slope=0
  let y=floorY(x,z)
  if(r.air){
   y+=mode==='jet'?25:mode==='pack'?4.3:9.2
   y=Math.max(y,roof(x,z,r.r)+2)
  }
  if((mode==='fly'||mode==='jet')&&(scenic[point.code]||point.code==='E4')){
   const [X,Y,Z,tx,ty,tz,fov]=scenic[point.code]||startPose
   const h=mode==='fly'?Y:Math.max(Y,roof(X,Z,r.r)+6,groundAt(X,Z)+15)
   this.pose(X,h,Z,tx,ty,tz,mode==='jet'?64:fov)
   if(p.third)p.pitch=clamp(p.pitch-.06,-.78,-.1)
  }else{
   this.pose(x,y,z,point.tx,point.ty,point.tz,mode==='fly'?60:65)
   p.pitch=p.third?-.157:Math.atan2(point.ty-y-r.eye,len(point.tx-x,point.tz-z))*.82
   if(mode==='car'){p.yaw=heading;p.pitch=p.third?-.156:-.021}
   p.pitch=clamp(p.pitch,-.57,.26)
  }
  this.updateCamera();this.tell(point.code+' · '+point.name)
 }
 goTo(x,z){
  if(!inside(x,z)){this.tell('请选择校区内的位置');return false}
  this.rooms?.release()
  const p=this.p,r=this.currentSpec()
  this.clear()
  if(r.water){riverMode(this,p.mode,x,z);this.updateCamera();return true}
  if(p.mode==='car'){[x,z,p.yaw]=parkingNear(x,z,p.yaw);p.orbit=0}
  else if(!r.air)[x,z]=safe(x,z,r.r+(p.mode==='bike'?.39:.04))
  p.x=x;p.z=z;p.y=r.air?Math.max(roof(x,z,r.r)+2,p.y,6):floorY(x,z)
  p.alt=Math.max(0,p.y-floorY(x,z))
  this.updateCamera()
  return true
 }
 look(dx,dy,rate=1){
  const p=this.p,r=rules[p.mode]
  let d=rate*(p.zoom<0?.0029:.00336)*(this.c.fov/62)
  if(p.mode==='car'||p.mode==='bike'||p.mode==='jet'||p.mode==='boat')p.orbit=clamp(p.orbit+dx*d,-PI,PI)
  else p.yaw+=dx*d
  p.pitch=clamp(p.pitch-dy*d,p.third?-1.26:-1.551,p.third?.58:1.551)
  this.mouseIdle=0
 }
 zoom(delta){const p=this.p;p.zoom=clamp(p.zoom+delta*.032,p.third?-22:-37,p.third?40:27)}
 toggleLanding(){
  const p=this.p
  if(p.mode==='car'&&p.ride?.id==='tesla'){
   this.stop();p.mode='jet';this.airCar=true;this.assist=14;p.third=this.view.jet;p.pitch=-.166
   const english=typeof document!=='undefined'&&document.documentElement.lang.startsWith('en')
   this.tell(english?'Lift fans deployed · E / Q for altitude':'升力风扇展开 · E 上升，Q 下降')
   this.updateCamera()
   return
  }
  if(!rules[p.mode].air)return
  if(p.alt<1.66&&!this.landing&&!this.assist){
   this.landing=false;this.assist=p.mode==='jet'?23:10
   this.tell('垂直起飞');return
  }
  if(this.landing||this.assist){this.landing=false;this.assist=0;this.stop();this.tell('已悬停');return}
  if(inWater(p.x,p.z)&&!deckAt(p.x,p.z)||!inside(p.x,p.z)||roof(p.x,p.z,this.currentSpec().r)>groundAt(p.x,p.z)+.65){
   this.tell('请移到空旷的陆地上方降落');return
  }
  this.stop();this.landing=true;this.tell('正在降落')
 }
 step(dt){
  this.t+=dt;this.mouseIdle+=dt
  const p=this.p,k=p.mode,r=this.currentSpec(),car=k==='car',bike=k==='bike',jet=k==='jet',free=k==='fly',pack=k==='pack'
  const s=this.stick,D=(...codes)=>codes.some(x=>this.keys.has(x))?1:0
  const fore=clamp(D('KeyW','ArrowUp')-D('KeyS','ArrowDown')-s.z,-1,1)
  const side=clamp(D('KeyD')-D('KeyA')+s.x,-1,1)
  const arrow=D('ArrowRight')-D('ArrowLeft')
  const sprint=D('ShiftLeft','ShiftRight')||s.boost
  let lift=clamp(D('Space','KeyE','PageUp')-D('ControlLeft','ControlRight','KeyQ','PageDown')+s.lift,-1,1)
  if(r.air&&(lift||fore||side||arrow)){this.landing=false;this.assist=0}
  const brake=!!((car||bike)&&D('Space')||s.brake||jet&&D('KeyX'))
  const turn=clamp(arrow+side,-1,1)
  const pitch=D('KeyI')-D('KeyO')
  p.pitch=clamp(p.pitch+pitch*dt*.93,p.third?-1.28:-1.551,p.third?.61:1.551)
  this.rooms?.beforeMove(dt)
  if(r.water)return stepRiver(this,dt,fore,side,turn,sprint,D('Space')||s.brake)
  const factor=sprint?(k==='walk'?2.56:k==='run'?1.48:free?3.05:1.74):1
  let max=r.speed*factor
  if(car||bike||jet){
   p.steer=ease(p.steer,turn,jet?5:9,dt)
   const revMax=jet?10:bike?2.55:5.4
   const desired=brake||this.landing?0:(fore<0?revMax:max)*fore
   p.brake=brake||p.speed*fore<0
   const accel=r.accel??(jet?20:bike?5.7:8.6)
   const taper=car?1-.29*smooth(.51,1.7,Math.abs(p.speed)/r.speed):1
   const rate=brake?(jet?46:car?21:19):p.brake?Math.max(12.1,accel*1.72):fore?accel*taper:jet?14:bike?2.75:2.55+.127*Math.abs(p.speed)
   p.speed=approach(p.speed,desired,rate*dt)
   const maxTurn=r.turn??(jet?1.09:bike?1.96:1.57)
   const motion=clamp(Math.abs(p.speed)/(bike?2.1:3.8),0,1)
   const spin=jet?1.07-.3*smooth(.12,1.4,Math.abs(p.speed)/r.speed):(.52+.48*motion)/(1+.36*Math.abs(p.speed)/r.speed)
   p.yaw+=p.steer*dt*maxTurn*spin*(p.speed<-.13&&!jet?-1:1)
   p.tilt=ease(p.tilt,p.steer*(jet?.34+.66*motion:motion)*(p.speed<0?-1:1),5,dt)
   if(this.mouseIdle>.98&&Math.abs(p.speed)>.41)p.orbit=ease(p.orbit,0,3.81,dt)
   p.vx=p.speed*Math.sin(p.yaw);p.vz=-p.speed*Math.cos(p.yaw)
  }else{
   p.yaw+=arrow*dt*(r.air?1.45:1.99)
   const div=Math.max(1,len(fore,side))
   const f=fore*max/div,g=side*max/div,fast=r.air?5.7:14.3
   p.vx=ease(p.vx,f*Math.sin(p.yaw)+g*Math.cos(p.yaw),fast,dt)
   p.vz=ease(p.vz,-f*Math.cos(p.yaw)+g*Math.sin(p.yaw),fast,dt)
   p.speed=len(p.vx,p.vz)
   p.tilt=ease(p.tilt,side,7,dt)
  }
  if(r.air){
   const upSpeed=(jet?17:free?11.6:8.7)*factor,min=free?.83:0
   if(this.landing)lift=-clamp((p.alt-min)*.24,.084,1)
   if(this.assist)lift=clamp((this.assist-p.alt)*.22,.1,1)
   const floor=groundAt(p.x,p.z)
   let target=lift*upSpeed
   if(jet){
    // Preview upcoming rooftop heights and soften the approach instead of clipping facades.
    const look=len(p.vx,p.vz),above=roof(p.x,p.z,r.r)
    if(above>floor+.5&&p.y<above+1.76)target=Math.max(target,7)
    if(look>.13){
     const ahead=clamp(look*1.65,6,112)
     for(let d=3.2;d<ahead;d+=3.7){
      const x=p.x+p.vx*d/look,z=p.z+p.vz*d/look,h=roof(x,z,r.r)
      if(h>floor+.56&&h+3.8>p.y){
       target=Math.max(target,clamp((h+4-p.y)*look/(d+.58),0,27));break
      }
     }
    }
    if(p.alt<1.4&&(Math.abs(p.speed)>1||fore!==0))target=Math.max(target,6.6)
   }
   p.vy=ease(p.vy,target,this.landing?10:jet?5.1:6.6,dt)
   let newY=clamp(p.y+dt*p.vy,Math.max(floor+min,jet?floor+(p.alt>.05?.01:0):-1),600)
   if(jet){
    const high=roof(p.x,p.z,r.r)
    if(high>floor+.5)newY=Math.max(newY,high+.66)
    if(inWater(p.x,p.z)&&!deckAt(p.x,p.z))newY=Math.max(.36,newY)
   }
   if(!jet&&hit(p.x,p.z,r.r,newY,r.eye+.22)){
    p.vy=0;this.landing=false;this.assist=0
   }else p.y=newY
   if(this.airCar&&p.y<=floorY(p.x,p.z)+.147&&(this.landing||lift<0)&&!inWater(p.x,p.z)&&valid(p.x,p.z,1.17)){
    p.y=floorY(p.x,p.z);this.stop();p.mode='car';this.airCar=false;p.third=this.view.car
    this.tell(typeof document!=='undefined'&&document.documentElement.lang.startsWith('en')?'Road mode':'已切换到行驶模式')
    this.updateCamera();return
   }
   if(this.landing&&p.y<=floorY(p.x,p.z)+min+.145){
    p.y=floorY(p.x,p.z)+min;this.stop();this.tell(free?'已降至地面':'已着陆')
   }
   if(this.assist&&p.alt>=this.assist-.28){this.assist=0;p.vy=0;this.tell('已悬停')}
  }
  const dx=p.vx*dt,dz=p.vz*dt
  const steps=Math.max(1,Math.ceil(len(dx,dz)/(r.air?.54:.25)))
  const can=(x,z)=>{
   if(!r.air){
    if(this.rooms?.indoors)return this.rooms.can(x,z)
    if(!car&&!bike&&this.rooms)return this.rooms.outside(x,z)
    if(!valid(x,z,r.r))return false
    if(car||bike){
     const offset=car?(p.ride?.length??4.39)*.5-.917:.46,ox=offset*Math.sin(p.yaw),oz=-offset*Math.cos(p.yaw)
     if(!valid(x+ox,z+oz,r.r*.83)||!valid(x-ox,z-oz,r.r*.83))return false
    }
    return true
   }
   if(x< -892||x>448||z< -613||z>534)return false
   if(!inside(x,z)&&p.y<4.45)return false
   if(jet)return roof(x,z,r.r)<p.y-.46
   if(p.y<groundAt(x,z)-.1)return false
   return !hit(x,z,r.r,p.y,r.eye+.18)
  }
  let moved=0
  for(let j=0;j<steps&&(Math.abs(dx)+Math.abs(dz))>1e-7;j++){
   const x=p.x,z=p.z,X=x+dx/steps,Z=z+dz/steps
   if(can(X,Z)){p.x=X;p.z=Z}
   else if(!car&&!jet&&Math.abs(dx)>1e-6&&can(X,z))p.x=X
   else if(!car&&!jet&&Math.abs(dz)>1e-6&&can(x,Z))p.z=Z
   else{
    if(jet){
     p.speed=approach(p.speed,0,58*dt)
     if(p.y<roof(X,Z,r.r)+.8)p.vy=Math.max(p.vy,p.alt<.5?3:12)
    }else{p.speed=p.vx=p.vz=0}
    if(this.rooms?.indoors||this.rooms?.preview)break
    if(!inside(X,Z)&&(!r.air||p.y<4.45||X< -892||X>448||Z< -613||Z>534))this.hint('已到游览边界，转向即可返回')
    else if(!r.air&&inWater(X,Z))this.hint('河岸 · 8 游泳，9 划船，或从桥上通过')
    else if(!jet)this.hint(r.air?'前方有建筑，按 E 升高':'前方有障碍，转向或按 S 后退')
    break
   }
   moved+=len(p.x-x,p.z-z)
  }
  if(!r.air){
   p.y=this.rooms?.indoors?this.rooms.ground(p.x,p.z):this.rooms&&!car&&!bike?this.rooms.outsideGround(p.x,p.z):floorY(p.x,p.z)
   const span=car?1.25:bike?.5:.22,ox=span*Math.sin(p.yaw),oz=-span*Math.cos(p.yaw)
   let slope=(car||bike)?Math.atan2(floorY(p.x+ox,p.z+oz)-floorY(p.x-ox,p.z-oz),span*2):0
   p.slope=ease(p.slope,clamp(slope,-.24,.24),12,dt)
  }else p.y=Math.max(p.y,groundAt(p.x,p.z)+(free?.83:0))
  p.alt=Math.max(0,p.y-floorY(p.x,p.z))
  if(r.air&&((p.alt<.01&&p.vy<0)||(p.y>=600&&p.vy>0)))p.vy=0
  if(this.rooms?.indoors)p.alt=0
  this.rooms?.afterMove()
  p.phase+=moved*(bike?2.3:p.speed>3.2?2.74:4.16)*((bike||car)&&p.speed<0?-1:1)
  this.updateCamera()
 }
 updateCamera(){
  let p=this.p,r=this.currentSpec(),cam=this.c,jet=p.mode==='jet',car=p.mode==='car',bike=p.mode==='bike'
  let yaw=p.yaw+p.orbit,pitch=p.pitch,bodyOffset=0,hide=false
  let x=p.x,y=p.y,z=p.z
  let FOV=clamp(this.fov+(p.third?0:p.zoom),25,90)
  if(r.water){
   p.hideModel=false;riverCamera(p,cam,r.reach)
   if(cam.fov!==FOV||cam.near!==.049){cam.fov=FOV;cam.near=.049;cam.updateProjectionMatrix()}
   return
  }
  if(p.third){
   const scale=1+p.zoom*.018,reach=r.reach*scale
   const up=jet?p.ride?.id==='private'?2.113:1.53:car?.795+(p.ride?.height||1.42)*.271:1.28
   const dx=-Math.sin(yaw)*Math.cos(pitch),dz=Math.cos(yaw)*Math.cos(pitch)
   const dy=Math.sin(-pitch)+(jet?.094:car?.083:.047)
   let L=reach
   for(let s=.25;s<=reach;s+=.25){
    const X=x+dx*s,Z=z+dz*s,Y=y+up+dy*s
    if((this.rooms?.indoors||this.rooms?.preview)?this.rooms.cameraObstacle(X,Y,Z):hit(X,Z,.24,Y,.13)||Y<groundAt(X,Z)+.31){L=Math.max(0,s-.35);break}
   }
   if(L<(jet||car?(p.ride?.length||7.1)*.56+.149:.95))hide=true
   else{
    x+=L*dx;z+=L*dz;y+=up+L*dy
    if(!this.rooms?.indoors)y=Math.max(floorY(x,z,p.y)+.37,y)
    pitch-=.01
   }
  }
  if(!p.third||hide){
   y+=r.eye
   if(jet&&p.ride?.id==='private'){
    x+=4.785*Math.sin(p.yaw);z-=4.785*Math.cos(p.yaw)
   }
   if(!r.air&&!car&&!bike){
    const f=clamp(p.speed/2.56,0,1)*this.bob
    y+=Math.sin(p.phase*2)*.038*f
    x+=Math.cos(yaw)*Math.cos(p.phase)*f*.026;z+=Math.sin(yaw)*Math.cos(p.phase)*f*.026
   }
   if(car||bike)pitch+=p.slope*.66
   if(jet)pitch+=clamp(p.vy*.005,-.1,.1)
  }
  p.hideModel=hide
  cam.position.set(x,y,z)
  cam.rotation.set(pitch,-yaw,jet&&!p.third?-p.tilt*.129:0,'YXZ')
  const near=clamp(.083+cam.position.y*.00056,.079,.5)
  if(cam.fov!==FOV||Math.abs(cam.near-near)>.021){cam.fov=FOV;cam.near=near;cam.updateProjectionMatrix()}
 }
}

