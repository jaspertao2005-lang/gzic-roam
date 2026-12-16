import {clamp,angleDiff,len,mix,smooth,scenic,floorY,inside} from './plan.js'
import {startPose,roof} from './motion.js'

// The pilot flies the same vehicle the user can take over. The whole corridor is
// sampled before takeoff, including the span of the outboard navigation lights.
export class Pilot{
 constructor(motion,onChange){
  this.m=motion;this.onChange=onChange;this.active=false;this.paused=false
 }
 start(point){
  const m=this.m,p=m.p
  if(!point.code&&!inside(point.sx,point.sz)){m.tell('请选择校区内的位置');return false}
  m.clear()
  if(p.mode!=='jet')m.mode('jet',false)
  p.yaw+=p.orbit;p.orbit=0
  const target=scenic[point.code]||(point.code==='E4'?startPose:[point.sx,28,point.sz])
  const [X,Y,Z,tx,ty,tz]=target
  const h=Math.max(Y,roof(X,Z,5.7)+6,15)
  this.from=[p.x,p.y,p.z,p.yaw,p.pitch]
  const distance=len(X-p.x,Z-p.z)
  const course=distance>.2?Math.atan2(X-p.x,p.z-Z):p.yaw
  const hdg=p.yaw+angleDiff(course,p.yaw)
  this.heading=hdg
  let look=hdg,tilt=-.23
  if(tx!=null){
   look+=angleDiff(Math.atan2(tx-X,Z-tz),hdg)
   tilt=clamp(Math.atan2(ty-h,len(tx-X,tz-Z))-.074,-.85,-.12)
  }
  this.to=[X,h,Z,look,tilt]
  let high=Math.max(h,Math.min(88,p.y),Math.min(52,24+distance*.11))
  const steps=Math.max(3,Math.ceil(distance/1.9))
  for(let i=0;i<=steps;i++)high=Math.max(high,roof(mix(p.x,X,i/steps),mix(p.z,Z,i/steps),6.1)+9.2)
  this.high=high
  this.ascent=Math.max(1.28,Math.abs(hdg-p.yaw)*1.37,Math.abs(high-p.y)/12)
  this.cruise=Math.max(.3,distance*1.5/50)
  this.arrival=Math.max(1.65,Math.abs(look-hdg)*1.52,Math.abs(h-high)/10)
  this.duration=this.ascent+this.cruise+this.arrival
  this.active=true;this.paused=false;this.time=0;this.name=point.name;this.progress=0
  this.step(0);this.onChange(this)
  return true
 }
 pause(){
  if(!this.active)return
  this.paused=!this.paused
  if(this.paused)this.m.stop()
  this.onChange(this)
 }
 stop(finish=false){
  if(!this.active)return
  this.active=this.paused=false;this.m.stop();this.onChange(this,finish)
 }
 step(dt){
  if(!this.active||this.paused)return
  const p=this.m.p,[x,y,z,yaw,pitch]=this.from,[X,Y,Z,A,B]=this.to
  const t=this.time=Math.min(this.duration,this.time+dt)
  const lift=smooth(0,this.ascent,t),along=smooth(this.ascent,this.ascent+this.cruise,t)
  const approach=smooth(this.ascent+this.cruise,this.duration,t)
  this.progress=t/this.duration
  const oldX=p.x,oldZ=p.z,oldY=p.y,oldYaw=p.yaw
  p.x=mix(x,X,along);p.z=mix(z,Z,along)
  p.y=mix(mix(y,this.high,lift),Y,approach)
  p.yaw=mix(mix(yaw,this.heading,lift),A,approach)
  p.pitch=mix(mix(pitch,-.287,lift),B,approach)
  p.alt=Math.max(0,p.y-floorY(p.x,p.z))
  if(dt>0){
   p.vx=(p.x-oldX)/dt;p.vz=(p.z-oldZ)/dt;p.vy=(p.y-oldY)/dt
   p.speed=len(p.vx,p.vz);p.tilt=clamp((p.yaw-oldYaw)/dt*.382,-.5,.5)
  }
  this.m.updateCamera()
  if(t>=this.duration)this.stop(true)
 }
}

