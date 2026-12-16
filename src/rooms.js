import {entranceGlass,relative,isThrough} from './threshold.js'
import {PI,len,clamp,valid,safe,hit,floorY,angleDiff,terrace,mix} from './plan.js'
import {Hall} from './roomkit.js'
import {sites,entrances,byId,world,local,nearbyEntrance} from './sites.js'
import {buildLibrary} from './library.js'
import {staircase} from './stairs.js'
import {buildSingle} from './indoorSites.js'

export class Rooms{
 constructor(game,motion,tell){
  this.game=game;this.m=motion;this.p=motion.p;this.tell=tell
  this.sites=sites;this.entrances=entrances;this.hall=null;this.near=null
  this.cache=new Map();this.visits=0;this.preview=null;this.doors=entranceGlass(game.scene)
  this.onChange=()=>{}
 }
 get active(){return this.hall?.active||null}
 get site(){return this.hall?.site||null}
 get indoors(){return !!this.hall}
 get spot(){
  if(!this.active)return
  const [x,z]=local(this.site,this.p.x,this.p.z)
  let best=null,score=13
  for(let a of this.active.hotspots){
   const d=len(a.x-x,a.z-z)
   if(d<score){best=a;score=d}
  }
  return best
 }
 get title(){
  if(!this.site)return ''
  const place=this.spot
  return this.site.code+' · '+this.active.id+' '+(place?.name||this.site.name)
 }
 get hallKey(){return this.site?.id||''}
 load(id){
  const site=byId(id)
  if(!site)return null
  if(!this.cache.has(id)){
   const hall=new Hall(this.game,site)
   if(site.kind==='library')buildLibrary(hall)
   else buildSingle(hall)
   hall.bake()
   this.cache.set(id,hall)
  }
  const hall=this.cache.get(id)
  hall.received=++this.visits
  if(this.cache.size>4){
   // Keep the library resident, recycle one single-storey hall at a time.
   const stale=Array.from(this.cache.values()).filter(q=>q!==hall&&q!==this.hall&&q!==this.preview&&!['library','shops'].includes(q.site.kind)).sort((a,b)=>a.received-b.received)[0]
   if(stale){this.cache.delete(stale.site.id);stale.dispose()}
  }
  return hall
 }
 switchFloor(f,announce=false){
  const hall=this.hall
  hall.active=f
  if(hall.site.kind==='library'){
   for(let x of hall.floors){
    const n=hall.floors.indexOf(x),m=hall.floors.indexOf(f)
    x.root.visible=m>=2?n>=2||n===1:n<=2
   }
  }
  this.game.onFloor?.(f)
  this.p.indoor=f.id
  this.onChange()
  if(announce)this.tell(hall.site.code+'  ·  '+f.id+'   '+f.title)
 }
 poolEnter(){
  const p=this.p,m=this.m,s=this.site,pool=this.hall?.pool
  if(!pool)return false
  const [X,Z]=world(s,pool.x+1.28,pool.z+18.11)
  m.clear()
  Object.assign(p,{pool:{...pool,site:s,water:s.y+pool.H},mode:'swim',x:X,z:Z,y:s.y+pool.H,pitch:-.14,yaw:-s.angle,orbit:0,slope:0,zoom:0,speed:0,alt:0,third:m.view.swim,hideModel:false})
  m.fov=63;m.updateCamera();return true
 }
 leavePool(){
  const p=this.p,m=this.m,s=this.site,pool=this.hall.pool
  if(!p.pool)return
  const [x,z]=local(s,p.x,p.z)
  const [X,Z]=world(s,(x>0?1:-1)*(pool.w*.5+1.942),clamp(z,pool.z-pool.d*.5+1,pool.z+pool.d*.5-1))
  m.clear()
  Object.assign(p,{mode:'walk',x:X,z:Z,y:s.y,pool:null,pitch:.021,yaw:(x>0?-1:1)*PI/2-s.angle,orbit:0,slope:0,zoom:0,alt:0,third:m.view.walk,hideModel:false})
  m.fov=65;m.updateCamera()
 }
 release(){
  this.unstage()
  if(!this.hall)return
  this.hall.root.removeFromParent()
  this.hall=null;this.near=null;this.p.indoor='';this.p.pool=null
  this.game.visit(null)
  this.onChange()
 }
 exit(door=this.entry,quiet=false){
  if(!this.hall)return
  const p=this.p,m=this.m
  const {exitX,exitZ,A,site,Y}=door||this.site.doors[0]
  if(p.pool)this.leavePool()
  this.release();m.clear()
  Object.assign(p,{x:exitX,y:floorY(exitX,exitZ,Y),z:exitZ,yaw:PI-A,pitch:p.third?-.146:.004,alt:0,orbit:0,zoom:0,slope:0})
  m.fov=65;m.updateCamera()
  if(!quiet)this.tell('已走出'+site.name)
 }
 safeSpot(x,z,f,r=.316){
  const can=(a,b)=>this.sample(a,b,f.y,f,r)?.ok
  if(can(x,z))return [x,z]
  for(let d=.25;d<30;d+=.31)for(let j=0;j<24;j++){
   const a=x+d*Math.cos(2.4*j),b=z+d*Math.sin(2.4*j)
   if(can(a,b))return [a,b]
  }
  return f.spawn.slice(0,2)
 }
 enter(id,level,spotName,door,quiet=false){
  const hall=this.load(id)
  if(!hall)return false
  this.unstage()
  const site=hall.site
  const f=hall.get(level||door?.level)||hall.get(site.kind==='library'?'2F':'1F')
  if(!f)return false
  const m=this.m,p=this.p
  if(this.hall!==hall){this.release();this.entry=door||site.doors[0];this.hall=hall;this.game.scene.add(hall.root);this.game.visit(hall)}
  this.switchFloor(f)
  let [x,z,yaw,pitch]=f.spawn
  let name=f.title
  const dest=typeof spotName==='object'?spotName:f.hotspots.find(a=>a.name===spotName)
  if(dest){
   x=dest.x;z=dest.z;yaw=Math.atan2(dest.tx-x,z-dest.tz);pitch=dest.pitch||0
   name=dest.name
  }
  if(door){
   x=door.x-2.379*Math.sin(door.a);z=door.z-2.379*Math.cos(door.a)
   yaw=-door.a;pitch=site.kind==='library'?.095:-.029
   this.entry=door
  }
  const pos=this.safeSpot(x,z,f)
  const [X,Z]=world(site,...pos)
  const mode=door&&p.mode==='run'?'run':'walk'
  this.near=null;m.clear()
  Object.assign(p,{x:X,y:f.y,z:Z,pool:null,yaw:yaw-site.angle,pitch,zoom:0,orbit:0,alt:0,third:door?m.view[mode]:false,slope:0,phase:0,hideModel:false,mode,indoor:f.id})
  m.fov=68
  if(p.third)p.pitch=-.153
  m.updateCamera();this.onChange()
  if(!quiet)this.tell(site.code+' · '+f.id+'   '+name)
  return true
 }
 sample(x,z,y,f=this.active,r=.304){
  const site=f.site,lib=site.kind==='library'
  if(lib){
   const s=staircase(f.hall,x,z,y)
   if(s)return {ok:s.diff<.29,y:s.height,f:s.floor,ramp:true}
   if(Math.abs(y-f.y)>.32)return {ok:false}
   if(f.y>6&&Math.abs(x)<8.631+r&&z> -36.32-r&&z<34.14+r)return {ok:false}
  }
  let top=f.y
  if(f.elevation)top+=f.elevation(x,z)
  if(Math.abs(x)>f.hx-r-.083||Math.abs(z)>f.hz-r-.083||f.hit(x,z,r,top-f.y+.048))return {ok:false}
  if(Math.abs(top-y)>.381)return {ok:false}
  return {ok:true,y:top,f}
 }
 // Stage an entrance in world coordinates before the player reaches it. The
 // exterior and interior occupy the same threshold. Crossing only transfers
 // collision ownership, never the position, input state, lens or heading.
 unstage(){
  this.doors.step(null,this.p,0)
  if(this.preview){
   this.preview.root.removeFromParent()
   this.preview=null
   if(!this.hall)this.game.visit(null)
  }
  this.near=null
 }
 aperture(d){
  const a=this.hall||this.preview
  return a&&d&&a.site===d.site&&a.active.id===d.level
 }
 stage(d){
  if(this.hall||this.aperture(d))return
  this.unstage()
  const h=this.load(d.site.id)
  this.preview=h
  h.active=h.get(d.level)
  for(const f of h.floors)f.root.visible=d.site.kind!=='library'||(d.level==='2F'?f.y>=4.5:f.id==='1F')
  this.game.scene.add(h.root)
  this.game.visit(h,true,d)
 }
 nearest(p=this.p){
  if(!this.indoors){
   let best=nearbyEntrance(p,15.7)
   // Lingyun Street is an open ground-floor arcade. Its colonnades are
   // passable along all four sides, including gaps away from the main axis.
   const arcade=this.arcade||(this.arcade=byId('E5'))
   if(arcade&&Math.abs(p.x-arcade.x)<arcade.w/2+16&&Math.abs(p.z-arcade.z)<arcade.d/2+16){
    const a=this.arcadeDoor(arcade,p)
    if(a&&a.front>-.92&&a.front<16&&(!best||best.door.site===arcade||best.front>a.front))best=a
   }
   return best
  }
  if(this.site.kind==='shops')return this.arcadeDoor(this.site,p)
  let best
  for(let d of this.site.doors){
   if(d.level!==this.active.id)continue
   const a=relative(d,p.x,p.z)
   if(a.front< -17.7||a.front>1.27||Math.abs(a.across)>d.span+8.37)continue
   if(!best||a.front>best.front)best=a
  }
  return best
 }
 arcadeDoor(s,p){
  let best
  for(let d of s.doors){
   const a=relative(d,p.x,p.z)
   if(!best||a.front>best.front)best=a
  }
  return best
 }
 beforeMove(dt){
  const p=this.p
  if(p.mode!=='walk'&&p.mode!=='run'){
   if(!p.pool)this.unstage()
   return
  }
  const a=this.nearest()
  if(a&&!this.indoors)this.stage(a.door)
  else if(!a&&this.preview)this.unstage()
  this.near=a
  this.doors.step(a,p,dt)
 }
 passable(d,x,z,r=.312){
  if(!d.open)return isThrough(d,x,z,r)
  const f=(this.hall||this.preview)?.active
  const [a,b]=local(d.site,x,z)
  if(Math.abs(a)>d.site.w/2+1||Math.abs(b)>d.site.d/2+1)return false
  return f&&!f.hit(a,b,r,.071)
 }
 outside(x,z){
  const d=this.near?.door
  if(d&&this.aperture(d)&&this.passable(d,x,z)&&relative(d,x,z).front<.681)return true
  if(this.p.y<2.77&&Math.abs(x)<13&&z>=67&&z<90.58)return !hit(x,z,.32,.14,1.78)
  if(this.p.y>3.64&&terrace(this.p.x,this.p.z)&&!terrace(x,z)&&z<90&&Math.abs(floorY(x,z)-this.p.y)>.875)return false
  return valid(x,z,.33)
 }
 can(x,z){
  const d=this.near?.door
  if(d&&this.aperture(d)&&this.passable(d,x,z)){
   const t=relative(d,x,z).front
   if(t>=-.81&&t<=.75)return true
  }
  const [X,Z]=local(this.site,x,z)
  return this.sample(X,Z,this.p.y).ok
 }
 outsideGround(x,z){
  const h=floorY(x,z,this.p.y),a=this.near
  if(a&&this.aperture(a.door)){
   const d=a.door,t=relative(d,x,z)
   if(Math.abs(t.across)<d.span+.67||d.open)return mix(d.Y,h,clamp(t.front/2.3,0,1))
  }
  return h
 }
 ground(x,z){
  const [X,Z]=local(this.site,x,z),p=this.p
  const result=this.sample(X,Z,p.y)
  if(result.ok){
   if(this.active!==result.f)this.switchFloor(result.f,true)
   return result.y
  }
  return p.y
 }
 cameraObstacle(x,y,z){
  const d=this.near?.door
  if(d&&this.aperture(d)){
   const a=relative(d,x,z)
   if((d.open||Math.abs(a.across)<d.span-.057)&&a.front>-.49&&y>=d.Y+.078&&y<d.Y+d.height-.02){
    if(a.front<.687)return false
    return !!hit(x,z,.137,y,.113)||y<floorY(x,z,this.p.y)+.115
   }
   if(!this.indoors&&a.front<.52){
    if(y>d.Y+d.height-.02||Math.abs(a.across)>d.span||y<d.Y+.136)return true
    const [X,Z]=local(d.site,x,z)
    return !!this.preview?.active.hit(X,Z,.143,y-d.Y,.12)
   }
  }
  if(!this.indoors)return !!hit(x,z,.216,y,.13)||y<floorY(x,z,this.p.y)+.251
  const [X,Z]=local(this.site,x,z),f=this.active
  if(Math.abs(X)>f.hx-.17||Math.abs(Z)>f.hz-.17)return true
  if(y>f.y+f.h-.48||y<f.y+.11)return true
  return !!f.hit(X,Z,.189,y-f.y,.128)
 }
 afterMove(){
  const p=this.p,d=this.near?.door
  if((p.mode!=='walk'&&p.mode!=='run')||!d||!this.aperture(d))return
  const a=relative(d,p.x,p.z)
  this.near=a
  if(!this.passable(d,p.x,p.z))return
  if(!this.indoors&&a.front<-.0001){
   this.hall=this.preview;this.preview=null;this.entry=d
   this.game.visit(this.hall,false,d)
   this.switchFloor(this.hall.active)
   p.y=this.active.y;p.alt=0
  }else if(this.indoors&&a.front>.0001){
   this.preview=this.hall;this.hall=null
   p.indoor='';p.alt=0
   this.game.visit(this.preview,true,d)
   this.onChange()
  }
 }
 change(delta){
  if(!this.hall)return
  const all=this.hall.floors,next=all[all.indexOf(this.active)+delta]
  if(next)this.enter(this.site.id,next.id)
 }
}

