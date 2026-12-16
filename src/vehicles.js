import {automobile} from './autos.js'
import {privateJet} from './privateJet.js'
import * as T from 'three'
import {PI,TAU,clamp,mix,floorY,land,deckAt} from './plan.js'
import {canvas} from './geometry.js'
import {vec,both,graphite,night,teal,orange,ivory,steel,material,lit,group,put,geom,cube,ball,drum,hoop,stretch,tube,hull,slab,tag,plume,shapeFin} from './model.js'
import {swimmer,rowboat} from './aquatic.js'
function shadowTexture(){
 const el=canvas(128),g=el.getContext('2d'),grad=g.createRadialGradient(64,64,0,64,64,64)
 grad.addColorStop(0,'rgba(12,23,27,.83)');grad.addColorStop(.48,'rgba(12,23,27,.57)');grad.addColorStop(1,'rgba(12,23,27,0)')
 g.fillStyle=grad;g.fillRect(0,0,128,128)
 return new T.CanvasTexture(el)
}
function shadow(scene){
 let blob=put(scene,new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:shadowTexture(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetUnits:-2,side:T.DoubleSide}),0,0,0)
 blob.renderOrder=3;blob.rotation.x=-PI/2
 return blob
}
function jet(root){
 const model=group(root),fan=[],ports=[],jets=[],gears=group(model)
 const paint=new T.MeshPhongMaterial({color:ivory,shininess:56,specular:0x8aa2ad,side:T.DoubleSide})
 const canopy=new T.MeshPhongMaterial({color:0x204865,shininess:91,specular:0xbbeeff,side:T.DoubleSide})
 hull(model,[[-3.52,.91,.025,.026],[-3.04,.97,.36,.31],[-2.28,1,.584,.53],[-.93,1,.72,.7],[.64,.96,.781,.693],[1.81,1.01,.63,.49],[2.94,1.18,.28,.26],[3.33,1.24,.066,.113]],paint,24)
 hull(model,[[-2.59,1.16,.128,.16],[-2.09,1.47,.453,.285],[-1.47,1.57,.537,.424],[-.57,1.61,.554,.422],[.08,1.53,.519,.346],[.52,1.37,.396,.144]],canopy,24)
 hull(model,[[.33,1.38,.522,.29],[1.09,1.39,.511,.28],[2.01,1.44,.271,.134],[2.91,1.36,.14,.06]],teal,14)
 ball(model,0,.674,-2.48,.337,.159,.523,graphite)
 ball(model,0,.635,-2.88,.125,.098,.154,lit(0xffefb9))
 const fin=shapeFin([[-.26,0],[.11,1.04],[.56,1.31],[.84,1.31],[.72,.61],[.98,-.02]],.11)
 put(model,fin,teal,0,1.28,2.27)
 for(let s of both){
  const wing=[ [s*.47,1.13,-1.05],[s*2.04,1.24,-.15],[s*4.31,1.48,1.08],[s*4.38,1.53,1.81],[s*2.26,1.34,1.59],[s*.55,1.17,1.29] ]
  slab(model,wing,paint,.148)
  slab(model,[[s*3.45,1.424,.63],[s*4.345,1.516,1.058],[s*4.39,1.552,1.83],[s*3.44,1.489,1.751]],teal,.17)
  slab(model,[[s*4.254,1.522,1.11],[s*4.65,2.16,1.63],[s*4.66,2.2,1.86],[s*4.31,1.54,1.79]],orange,.09)
  tube(model,[s*3.24,1.394,.582],[s*3.24,1.467,1.66],.05,orange)
  // Hinged lift pods rotate forward in cruise.
  const pod=group(model,s*1.53,.93,.37)
  drum(pod,0,0,0,.371,1.5,graphite,'z',.298)
  drum(pod,0,0,-.21,.401,.96,paint,'z',.362)
  drum(pod,0,0,-.69,.415,.206,teal,'z')
  hoop(pod,0,0,-.81,.37,.043,steel,'z')
  drum(pod,0,0,-.797,.341,.03,night,'z')
  const blades=group(pod,0,0,-.825)
  for(let j=0;j<8;j++)cube(blades,0,0,0,.646,.021,.035,steel).rotation.z=PI*j/8
  ball(pod,0,0,-.861,.111,.111,.141,ivory)
  drum(pod,0,0,.672,.327,.27,0x384755,'z',.273)
  hoop(pod,0,0,.81,.24,.038,lit(0x52f1ff),'z')
  hoop(pod,0,0,.799,.16,.021,lit(0xeeffff),'z')
  fan.push(blades);ports.push(pod)
  jets.push(plume(pod,0,0,.811,.241))
  tube(model,[s*.46,.91,-2.63],[s*.714,.9,-.83],.067,teal)
  tube(model,[s*.735,.88,-.86],[s*.804,.914,.52],.069,teal)
  tube(model,[s*.798,.908,.52],[s*.433,1.17,2.52],.065,teal)
  tube(model,[s*.7,1.3,-.65],[s*.66,1.33,.38],.025,orange)
  // High tailplane and navigation lamps.
  slab(model,[[s*.144,1.46,1.79],[s*1.61,1.68,2.64],[s*1.65,1.72,3.04],[s*.16,1.5,2.94]],teal,.112)
  tube(model,[s*1.58,1.679,2.65],[s*1.625,1.713,3.04],.056,orange)
  cube(model,s*.069,2.38,2.855,.054,.125,.43,orange).rotation.x=.08
  ball(model,4.62*s,2.2,1.769,.06,.059,.11,lit(s===1?0x53ffb7:0xff4a3d))
  tube(gears,[s*.27,.74,.84],[s*.64,.169,.94],.059,steel)
  drum(gears,s*.642,.165,.94,.164,.14,graphite,'x')
  drum(gears,s*.642,.165,.94,.083,.17,steel,'x')
  tag(model,s*.787,1.072,-.02,.69,.166,'G Z I C','#faf9ee','',s*PI/2)
 }
 tube(gears,[0,.734,-2.12],[0,.16,-2.04],.059,steel)
 drum(gears,0,.157,-2.04,.156,.14,graphite,'x')
 drum(gears,0,.157,-2.04,.07,.167,steel,'x')
 ball(model,0,2.61,2.98,.074,.074,.072,lit(0xff6e48))
 const engine=drum(model,0,1.235,3.12,.26,.46,graphite,'z',.185)
 hoop(model,0,1.235,3.37,.169,.023,lit(0x77ffff),'z')
 const stream=plume(model,0,1.232,3.369,.15)
 return (p,t,dt)=>{
  const phase=clamp(p.speed/23,0,1),throttle=clamp((p.alt-.13)*.93+phase*.8+Math.max(0,p.vy)*.24,0,1)
  for(let v of fan)v.rotation.z+=dt*39*(.32+throttle)
  for(let v of ports)v.rotation.x=(1-phase)*1.46
  for(let v of jets)v.scale.z=(.016+throttle*(.84+.27*phase))*(1+.127*Math.sin(41*t))
  stream.scale.z=.03+phase*(1.16+.14*Math.sin(t*55))
  gears.visible=p.alt<4.5
  model.rotation.z=-p.tilt*.46
  model.rotation.x=clamp(p.vy*.018,-.19,.19)+phase*.044
  model.position.y=Math.min(1,p.alt)*Math.sin(t*2.67)*.041
 }
}
function car(root){
 const body=group(root),rubber=0x171e23,wheels=[],steer=[],rear=lit(0xe8392f)
 const paint=0xf5e8d4,glass=new T.MeshPhongMaterial({color:0x1d3846,specular:0xd4e8ed,shininess:64})
 cube(body,0,.441,0,1.84,.4,4.04,graphite,.138)
 cube(body,0,.687,.01,1.9,.56,4.2,paint,.168)
 cube(body,0,.852,.04,1.85,.36,4.12,paint,.14)
 cube(body,0,.966,.14,1.8,.26,3.87,teal,.134)
 cube(body,0,1.221,.244,1.652,.604,2.47,glass,.144)
 cube(body,0,1.482,.266,1.613,.157,2.2,paint,.085)
 cube(body,0,1.56,.211,1.235,.037,1.61,glass,.065)
 cube(body,0,1.212,-1.04,1.556,.14,1.05,glass,.067).rotation.x=-.552
 cube(body,0,1.22,1.478,1.592,.138,.823,glass,.056).rotation.x=.684
 cube(body,0,.932,1.959,1.718,.31,.239,graphite,.076)
 cube(body,0,1.49,1.367,1.67,.073,.46,teal,.03)
 for(let s of both){
  const X=s*.836
  tube(body,[X,1,-1.49],[X*.92,1.49,-.691],.045,paint)
  tube(body,[X,1,1.846],[X*.92,1.49,1.199],.067,paint)
  cube(body,X,1.26,.286,.051,.473,.124,graphite)
  cube(body,X*.8,1.578,.25,.047,.044,2.1,graphite)
  for(let k of [-1,1]){
   const p=group(root,s*.89,.366,1.36*k)
   if(k===-1)steer.push(p)
   const wheel=group(p)
   wheels.push(wheel)
   drum(wheel,0,0,0,.357,.248,rubber,'x')
   hoop(wheel,.114*s,0,0,.302,.048,0x202429)
   drum(wheel,.132*s,0,0,.244,.028,steel,'x')
   drum(wheel,.154*s,0,0,.214,.034,graphite,'x')
   for(let j=0;j<4;j++)cube(wheel,.174*s,0,0,.022,.44,.039,ivory).rotation.x=j*PI/4
   drum(wheel,.181*s,0,0,.076,.042,steel,'x')
   cube(body,s*.945,.857,.502+.589*k,.023,.044,.222,graphite,.01)
   cube(body,.958*s,.679,k*.92,.012,.4,.014,0x565e5a)
  }
  cube(body,s*.955,.485,.01,.036,.085,1.91,teal)
  cube(body,s*.983,1.048,-.832,.224,.139,.257,teal,.057)
  cube(body,s*1.001,1.057,-.704,.18,.101,.021,steel)
  cube(body,.641*s,.948,2.089,.438,.116,.073,rear,.036)
  cube(body,.704*s,.841,-2.085,.376,.129,.076,lit(0xfff7dd),.036)
  cube(body,.69*s,.351,2.028,.275,.084,.09,0xbabdbc,.026)
  cube(body,.556*s,.678,2.101,.26,.047,.042,orange)
 }
 cube(body,0,.954,2.086,1,.052,.056,rear)
 cube(body,0,.887,-2.082,.921,.206,.056,graphite,.054)
 cube(body,0,.326,-2.01,1.39,.17,.109,0x20242a,.04)
 cube(body,0,.672,2.115,.73,.211,.037,night,.023)
 tag(body,0,.675,2.138,.657,.176,'GZIC · 01','#fff','#007669')
 tag(body,0,1.171,1.659,.495,.135,'SCUT','#fff','')
 return (p,t,dt)=>{
  for(let w of wheels)w.rotation.x-=dt*p.speed/.36
  for(let f of steer)f.rotation.y=-p.steer*.51
  body.rotation.z=p.tilt*.047
  rear.color.setHex(p.brake?0xffac84:0xef382b)
 }
}
function bicycle(root){
 const frame=group(root),fork=group(frame,0,.35,-.535),wheels=[],pedals=[]
 for(let q of [-1,1]){
  const wheel=q<0?group(fork):group(frame,0,.35,.55)
  wheels.push(wheel)
  hoop(wheel,0,0,0,.326,.0265,0x172127)
  hoop(wheel,0,0,0,.298,.011,0xc3c6b9)
  for(let i=0;i<13;i++){
   const a=i*PI/13,dy=.295*Math.sin(a),dz=.295*Math.cos(a)
   tube(wheel,[0,dy,dz],[0,-dy,-dz],.0038,0x969e9b)
  }
  drum(wheel,0,0,0,.044,.131,0x414d50,'x')
  tube(frame,[.058*q,.35,.55],[.032*q,.792,.178],.017,teal)
  tube(frame,[.058*q,.35,.55],[.028*q,.323,.049],.018,teal)
  tube(fork,[.067*q,0,0],[.027*q,.46,.08],.021,orange)
  tube(fork,[.19*q,.705,.065],[.316*q,.705,.065],.022,0x213137)
  const pedal=group(frame,0,.323,.049)
  tube(pedal,[q*.06,0,0],[q*.102,-.171,0],.013,steel)
  cube(pedal,q*.132,-.171,0,.114,.024,.066,graphite)
  pedals.push(pedal)
 }
 tube(frame,[0,.322,.05],[0,.906,.205],.026,0x344148)
 tube(frame,[0,.322,.05],[0,.782,-.443],.043,teal)
 tube(frame,[0,.785,.17],[0,.808,-.437],.026,teal)
 tube(frame,[0,.322,.05],[0,.794,.175],.032,teal)
 tube(fork,[0,.404,.075],[0,.7,.12],.029,graphite)
 tube(fork,[0,.707,.12],[0,.707,.064],.023,graphite)
 tube(fork,[-.26,.707,.064],[.26,.707,.064],.018,steel)
 drum(frame,0,.322,.05,.103,.083,0x354744,'x')
 hoop(frame,.053,.322,.05,.099,.011,0xc9b38f)
 for(let y of [-1,1])tube(frame,[.061,.323+y*.095,.049],[.061,.35+y*.037,.55],.007,graphite)
 ball(frame,0,.927,.22,.107,.054,.166,0x5e4130)
 cube(frame,0,.819,.286,.069,.045,.041,lit(0xe84226))
 ball(fork,0,.61,-.024,.04,.041,.035,lit(0xfff4bd))
 return (p,t,dt)=>{
  for(let w of wheels)w.rotation.x-=p.speed*dt/.35
  fork.rotation.y=-p.steer*.41
  for(let i=0;i<2;i++)pedals[i].rotation.x=-p.phase+i*PI
 }
}
function backpack(torso){
 const pack=group(torso,0,.301,.195),jets=[]
 cube(pack,0,0,0,.375,.483,.192,0xece8d9,.049)
 cube(pack,0,-.021,.092,.3,.351,.088,graphite,.039)
 cube(pack,0,.09,.143,.183,.037,.019,lit(0x48edff))
 for(let i=0;i<4;i++)cube(pack,0,.021-.043*i,.143,.17,.015,.017,steel)
 for(let s of both){
  const m=group(pack,s*.197,0,.046)
  drum(m,0,.028,0,.086,.467,ivory)
  drum(m,0,.209,0,.089,.057,orange)
  ball(m,0,.259,0,.088,.056,.087,graphite)
  drum(m,0,-.198,0,.101,.106,graphite)
  hoop(m,0,-.247,0,.084,.012,lit(0x62efff),'y')
  jets.push(plume(m,0,-.249,0,.083,'y'))
  m.rotation.z=.127*s
 }
 return (p,t)=>{
  for(let v of jets)v.scale.z=(.36+.028*Math.abs(p.speed)+.022*Math.max(0,p.vy)+.084*Math.sin(t*63))*clamp(p.alt*3,0,1)
 }
}
function person(root,mode){
 const bike=mode==='bike',jetpack=mode==='pack',skin=0xd89d72,shirt=mode==='pack'?0xe98338:0xf4e9cd,pant=0x183747
 const pelvis=group(root),torso=group(pelvis),head=group(torso,0,.665,.007)
 ball(pelvis,0,0,0,.179,.136,.13,pant)
 drum(torso,0,.25,0,.163,.463,shirt,'y',.208).scale.z*=.68
 ball(torso,0,.46,0,.217,.12,.14,shirt)
 drum(torso,0,.541,0,.069,.196,skin)
 ball(head,0,.064,0,.125,.164,.141,skin)
 ball(head,0,.117,.023,.132,.13,.143,0x2d2728)
 ball(head,0,.052,.089,.117,.099,.076,0x292425)
 if(!bike&&!jetpack){
  cube(torso,0,.29,.149,.321,.386,.148,teal,.049)
  cube(torso,0,.219,.215,.271,.163,.065,0x164b53,.032)
  cube(torso,0,.371,.23,.087,.046,.008,0xd09151,.003)
  ball(head,0,.177,.001,.145,.094,.168,teal)
  ball(head,0,.164,-.124,.126,.016,.143,teal)
 }else{
  ball(head,0,.157,.009,.145,.128,.164,jetpack?ivory:teal)
  if(jetpack)ball(head,0,.089,-.045,.146,.093,.14,0x224d61)
  for(let s of both)cube(head,.069*s,.273,.005,.028,.02,.119,graphite,.009)
 }
 for(let s of both){
  ball(head,.123*s,.047,0,.023,.037,.023,skin)
  if(!jetpack)ball(head,.045*s,.069,-.127,.009,.011,.009,night)
  tube(torso,[.136*s,.5,.121],[.135*s,.503,-.119],.023,0x1c4450)
 }
 const packUpdate=jetpack?backpack(torso):null
 const legs=[],arms=[]
 for(let s of both){
  const thigh=drum(root,0,0,0,1,1,pant,'y',.77)
  const knee=ball(root,0,0,0,.068,.071,.071,pant)
  const shin=drum(root,0,0,0,1,1,pant,'y',.666)
  const shoe=group(root)
  cube(shoe,0,-.03,-.042,.136,.12,.255,ivory,.039)
  cube(shoe,0,-.065,-.041,.14,.04,.268,0x394341,.012)
  legs.push({thigh,knee,shin,shoe})
  const upper=drum(root,0,0,0,1,1,shirt,'y',.81),lower=drum(root,0,0,0,1,1,skin,'y',.79)
  const elbow=ball(root,0,0,0,.05,.053,.051,skin)
  const hand=ball(root,0,0,0,.043,.056,.042,skin)
  arms.push({upper,lower,elbow,hand})
 }
 return (p,t)=>{
  const run=mode==='run'||p.speed>3.2,walk=clamp(p.speed/.54,0,1)
  const bob=jetpack?.04*Math.sin(t*3.34):bike?.013*Math.sin(p.phase*2):walk*(run?.06:.028)*Math.sin(p.phase*2)
  pelvis.position.set(0,(bike?.998:.953)+bob,bike?.184:0)
  torso.rotation.x=bike?-.55:jetpack?-clamp(p.speed*.028,.05,.71):run?-.19:-.05
  head.rotation.x=-torso.rotation.x*.78
  const pitch=torso.rotation.x
  for(let i=0;i<2;i++){
   let s=i===0?-1:1,angle=p.phase+i*PI,step=Math.sin(angle)
   const {thigh,knee,shin,shoe}=legs[i],{upper,lower,elbow,hand}=arms[i]
   const hip=[s*.107,pelvis.position.y,pelvis.position.z]
   let foot=[s*.129,.086+Math.max(0,Math.cos(angle))*(run?.319:.149)*walk,step*walk*(run?.45:.294)]
   if(bike)foot=[s*.131,.323-.171*Math.cos(angle)+.086,.049+.171*Math.sin(angle)]
   if(jetpack)foot=[s*.178,.159+s*.047,.24+s*.06+Math.sin(t*3.34)*.059]
   const bend=Math.sqrt(Math.max(.002,.46**2-((hip[1]-foot[1])**2+(hip[2]-foot[2])**2)/4))
   const K=[s*.126,(hip[1]+foot[1])/2-(hip[2]-foot[2])*.14,(hip[2]+foot[2])*.5-bend]
   stretch(thigh,hip,K,.086);stretch(shin,K,foot,.069)
   knee.position.set(...K);shoe.position.set(...foot)
   const shoulder=[s*.194,pelvis.position.y+.46*Math.cos(pitch),pelvis.position.z+.46*Math.sin(pitch)]
   let e=[s*.232,shoulder[1]-.257,shoulder[2]+.026-step*walk*.173]
   let H=[s*.238,shoulder[1]-(run?.347:.498),e[2]-(run?.237:.092)-step*walk*.115]
   if(bike){e=[s*.26,1.189,-.205];H=[s*.264,1.068,-.47]}
   if(jetpack){e=[s*.327,shoulder[1]-.198,shoulder[2]+.055];H=[s*.431,shoulder[1]-.36,shoulder[2]-.134]}
   stretch(upper,shoulder,e,.069);stretch(lower,e,H,.053)
   hand.position.set(...H);elbow.position.set(...e)
  }
  if(packUpdate)packUpdate(p,t)
 }
}
export function createVehicles(scene){
 const mounts={},blob=shadow(scene)
 for(let k of ['walk','run','bike','car','jet','pack','swim','boat']){
  const root=group(scene);root.visible=false;root.name=k
  const motion=k==='car'?car(root):k==='bike'?bicycle(root):k==='jet'?jet(root):k==='boat'?rowboat(root):k==='swim'?swimmer(root):null
  const personMotion=k==='jet'||k==='car'||k==='swim'||k==='boat'?null:person(root,k)
  mounts[k]={root,motion,personMotion}
 }
 function update(p,t,dt){
  for(let k of Object.keys(mounts))mounts[k].root.visible=false
  const v=['car','jet'].includes(p.mode)&&p.ride
  const id=v&&v.id!=='vtol'?v.id:p.mode
  if(v&&!mounts[id]){
   const root=group(scene)
   root.name=id
   root.visible=false
   mounts[id]={root,motion:(v.air?privateJet:automobile)(root,v)}
  }
  const m=mounts[id]
  blob.visible=false
  if(!m||(!p.third||p.hideModel)&&p.mode!=='boat')return
  const {root,motion,personMotion}=m
  root.visible=true;root.position.set(p.x,p.y,p.z)
  root.rotation.set(p.slope,-p.yaw,p.mode==='bike'?-.215*p.tilt:p.mode==='pack'?-.22*p.tilt:0,'YXZ')
  if(motion)motion(p,t,dt)
  if(personMotion)personMotion(p,t)
  if(p.alt<58&&!['boat','swim'].includes(p.mode)){
   const h=p.indoor?p.y:floorY(p.x,p.z),jet=p.mode==='jet',car=p.mode==='car',bike=p.mode==='bike'
   blob.visible=true;blob.position.set(p.x,h+.131,p.z)
   blob.scale.set(jet?9:car?3.32:1.51,jet?7:car?5.66:bike?2.71:1.41,1)
   blob.rotation.set(-PI/2+p.slope,-p.yaw,0,'YXZ')
   blob.material.opacity=.78*(1-clamp(p.alt/58,0,1))
  }
 }
 return {mounts,update}
}
