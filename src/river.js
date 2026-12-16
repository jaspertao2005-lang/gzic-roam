import {PI,TAU,land,clamp,mix,len,north,south,westEnd,eastEnd,inWater,inside,islandAt,deckAt,bridges,safe,WATER} from './plan.js'

// Piers use the very same bridge centreline and station spacing as the meshes.
const piers=[]
for(const b of bridges)if(['covered','road'].includes(b.kind)){
 const road=b.kind==='road',cols=road?20:14
 for(let j=road?4:3;j<cols;j+=road?4:3){
  const [x,,z]=b.at(j/cols)
  piers.push([x,z,b.dx,b.dz,road?1.37:.54,b.w/2-.22])
 }
}
export function openWater(x,z,r=.46){
 const pad=1.74+r
 if(!inWater(x,z)||z<north(x)+pad||z>south(x)-pad||islandAt(x,z,-pad))return false
 if(len(x+320,z+44)<11+r)return false
 for(const [X,Z,a,b,h,w] of piers){
  if(Math.abs((x-X)*a+(z-Z)*b)<h+r&&Math.abs((x-X)*b-(z-Z)*a)<w+r)return false
 }
 const b=deckAt(x,z,-r)
 if(b&&b.h-WATER<.83+r)return false
 return true
}
export function afloat(x,z,boat=false,yaw=0){
 if(!openWater(x,z,boat?.83:.34))return false
 if(!boat)return true
 const ux=Math.sin(yaw)*1.62,uz=-Math.cos(yaw)*1.62
 return openWater(x+ux,z+uz,.41)&&openWater(x-ux,z-uz,.41)
}
export function launchPoint(x,z,boat,face){
 const h=Math.sin(face)>0?PI*.5:-PI*.5
 if(afloat(x,z,boat,face)&&!deckAt(x,z))return [x,z,face]
 let best=Infinity,point=[-96,-5,PI*.5]
 const start=clamp(x,westEnd+14,eastEnd-14)
 for(let d=0;d<885;d+=2.1){
  if(d*d>best+144)break
  for(let sign of [-1,1]){
   let X=start+d*sign
   if(X<westEnd+8||X>eastEnd-8)continue
   const a=north(X),b=south(X)
   let Z=clamp(z,a+7,b-7)
   for(let j of [Z,(a+b)*.5,a+7,b-8]){
    let score=(X-x)**2+(j-z)**2
    if(score>=best||deckAt(X,j,-4.5)||!afloat(X,j,boat,h))continue
    let dir=X>160?-1:X< -182?1:Math.sign(h)
    if(!openWater(X+dir*9,j,boat?.83:.38))dir*=-1
    best=score;point=[X,j,dir*PI/2]
   }
  }
 }
 return point
}
export function disembark(x,z){
 if(deckAt(x,z))return safe(x,z,.42)
 const a=north(x)-7,b=south(x)+7
 return safe(x,Math.abs(z-a)<Math.abs(z-b)?a:b,.43)
}
export function riverMode(m,mode,x=m.p.x,z=m.p.z,angle=m.p.yaw){
 const p=m.p,boat=mode==='boat'
 const first=len(x+116,z+38)<.48
 const [X,Z,Yaw]=first?[-107,-4,PI/2]:launchPoint(x,z,boat,angle)
 m.stop()
 Object.assign(p,{x:X,z:Z,y:WATER,alt:0,yaw:Yaw,orbit:0,pitch:p.third?(boat?-.179:-.14):-.042,phase:0,zoom:0,slope:0})
 m.fov=62
}
export function stepRiver(m,dt,fore,side,turn,sprint,brake){
 const p=m.p,b=p.mode==='boat',d=b?3.48:1.54
 const max=d*(sprint?(b?1.58:1.47):1)
 const desired=brake?0:fore*max*(fore<0?.64:1)
 const factor=1-Math.exp(-dt*(brake?5.8:b?(fore?1.12:.71):3.43))
 p.speed=mix(p.speed,desired,factor)
 if(Math.abs(p.speed)<.005&&!fore)p.speed=0
 p.steer=mix(p.steer,turn,1-Math.exp(-dt*5))
 const desiredYaw=p.yaw+p.steer*dt*(b?1.08:1.73)
 if(!b||afloat(p.x,p.z,true,desiredYaw))p.yaw=desiredYaw
 else if(Math.abs(p.steer)>.02)m.hint('先倒回开阔水面，再掉头')
 if(b&&m.mouseIdle>2.2&&Math.abs(p.speed)>.6)p.orbit*=Math.exp(-dt*1.41)
 const stroke=clamp(Math.abs(p.speed)/d,0,1.5)
 p.phase+=dt*(b?3.53:5.04)*Math.sqrt(stroke)*(p.speed<0?-1:1)
 const pace=p.speed*(1+(b?.079:.048)*Math.sin(p.phase*2))
 p.vx=Math.sin(p.yaw)*pace;p.vz=-Math.cos(p.yaw)*pace
 const n=Math.max(1,Math.ceil(Math.abs(pace)*dt/.23))
 for(let i=0;i<n;i++){
  const X=p.x+p.vx*dt/n,Z=p.z+p.vz*dt/n
  const allow=(x,z)=>{
   if(!p.pool)return afloat(x,z,b,p.yaw)
   const {site:s,w,d,x:cx,z:cz}=p.pool
   const U=(x-s.x)*s.c-(z-s.z)*s.s-cx,V=(x-s.x)*s.s+(z-s.z)*s.c-cz
   return Math.abs(U)<w*.5-.448&&Math.abs(V)<d*.5-.698
  }
  if(allow(X,Z)){p.x=X;p.z=Z}
  else if(!b&&allow(X,p.z))p.x=X
  else if(!b&&allow(p.x,Z))p.z=Z
  else{
   p.speed=p.vx=p.vz=0
   m.hint(p.pool?'泳池边 · 按 1 上岸':'前方是岸边或桥墩 · A / D 转向，按 1 上岸')
   break
  }
 }
 p.y=(p.pool?.water??WATER)+Math.sin(m.t*(b?1.65:3.01)+p.x*.28)*.025
 p.slope=(b?.012:.018)*Math.sin(m.t*2.72+p.z*.26)
 p.alt=0;p.vy=0
 m.updateCamera()
}
export function riverCamera(p,cam,reach){
 const b=p.mode==='boat',yaw=p.yaw+p.orbit
 let y=p.y+(b?1.26:.98),x=p.x,z=p.z,L=reach*(1+p.zoom*.018)
 if(p.third){
  let limit=y+L*(Math.sin(-p.pitch)+.114)
  let clip=Infinity
  const ux=-Math.sin(yaw)*Math.cos(p.pitch),uz=Math.cos(yaw)*Math.cos(p.pitch)
  for(let d=0;!p.pool&&d<L;d+=.24){
   const X=x+ux*d,Z=z+uz*d,bridge=deckAt(X,Z,-.1)
   if(bridge)clip=Math.min(clip,bridge.h-.81)
   if(!inWater(X,Z)&&limit<.39){L=Math.max(.18,d-.34);break}
   if(!openWater(X,Z,.08)&&inWater(X,Z)&&!islandAt(X,Z,-1.82)&&Z>north(X)+1.88&&Z<south(X)-1.88){L=Math.max(.18,d-.22);break}
  }
  const projected=y+L*(Math.sin(-p.pitch)+.114)
  const nextY=p.pool?Math.max(p.pool.water+.57,projected):clamp(Math.min(projected,clip),WATER+.29,Math.max(WATER+.3,projected))
  p.hideModel=L<(b?2.64:1.14)
  if(!p.hideModel){
   x+=ux*L;z+=uz*L;y=nextY
   if(!inWater(x,z))y=Math.max(y,.51)
   cam.position.set(x,y,z)
   const pitch=Math.atan2(p.y+(b?.65:.29)-y,len(p.x-x,p.z-z))+.12+Math.max(0,p.pitch-.066)*.79
   cam.rotation.set(pitch,-yaw,0,'YXZ')
   return
  }
 }
 const shift=b?.426:0
 cam.position.set(p.x+Math.sin(p.yaw)*shift,p.y+(b?1.061:.33),p.z-Math.cos(p.yaw)*shift)
 cam.rotation.set(p.pitch,-yaw,0,'YXZ')
}
