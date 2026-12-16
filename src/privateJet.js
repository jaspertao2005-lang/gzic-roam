import * as T from 'three'
import {PI,TAU,mix,clamp,smooth} from './plan.js'
import {vec,both,group,cube,ball,drum,hoop,tube,tag,lit} from './model.js'
import {autoPaint,metal,chrome,black,carbon,grille,rubber,glass,whiteLamp,redLamp,arc,strip,face,cable,spline,mergeParts} from './autoParts.js'

const pearl=autoPaint(0xf0f2ee),indigo=autoPaint(0x102642),gold=autoPaint(0xbd924a)
const contour=[
 [-7.82,1.271,.006,.006],[-7.754,1.292,.149,.118],[-7.51,1.333,.333,.222],[-7.11,1.353,.513,.367],
 [-6.41,1.425,.714,.539],[-6.11,1.471,.771,.613],[-5.503,1.647,.854,.811],
 [-5.151,1.684,.907,.865],[-4.47,1.675,.939,.904],[-3.558,1.657,.942,.926],
 [-1.47,1.653,.946,.923],[1.8,1.666,.944,.917],[3.164,1.737,.883,.831],
 [4.347,1.849,.742,.704],[5.73,2.027,.547,.538],[6.954,2.217,.294,.298],
 [7.59,2.331,.116,.12],[7.82,2.357,.024,.019]
]
const profile=spline(contour)
function section(z,a,offset=0){
 const [,y,w,h]=profile(z)
 return [(w+offset)*Math.sin(a),y+(h+offset)*Math.cos(a),z]
}
function side(s,z,y,offset=.008){
 const [,m,w,h]=profile(z)
 return [s*(w*Math.sqrt(Math.max(0,1-((y-m)/h)**2))+offset),y,z]
}
function fuselage(p){
 // Revolved nose, cabin pressure hull, curved tail cone and painted cheatlines.
 strip(p,arc(166,t=>arc(56,u=>section(mix(-7.82,7.82,t),TAU*u))),pearl)
 for(const s of both){
  strip(p,arc(89,t=>{
   const z=mix(-7.801,7.768,t),a=s*(2.21+.116*Math.sin((t-.21)*PI*2)-.546*t**4)
   return arc(17,q=>section(z,mix(a,s*PI,q),.004))
  }),indigo)
  for(let i=0;i<2;i++){
   strip(p,arc(77,t=>{
    const z=mix(-7.659,7.69,t),a=s*(2.13+.119*Math.sin((t-.21)*PI*2)-.769*t**4-i*.079)
    return [section(z,a,.009),section(z,a-s*(i?.019:.052),.009)]
   }),i?indigo:gold)
  }
  // Windshield surfaces are conformed to the fuselage and split by thin pillars.
  for(const [a,b,c,d] of [[.018,.872,-6.263,-5.442],[.909,1.214,-6.21,-5.416],[1.248,1.423,-5.814,-5.016]]){
   const points=(u,v,offset=.015)=>{
    const angle=mix(a,b,u),z=mix(c,d,v)+Math.pow(angle,2)*.146
    return section(z,s*angle*(1-.317*v),offset)
   }
   strip(p,arc(14,v=>arc(8,u=>points(u,v))),glass)
   for(const k of [0,1]){
    cable(p,arc(18,t=>points(k,t,.027)),.018,indigo,true)
    cable(p,arc(18,t=>points(t,k,.027)),.016,carbon,true)
   }
  }
  for(let i=0;i<7;i++){
   const z=-3.219+i*.812,y=1.936
   const oval=(t,f=1,offset=.012)=>side(s,z+f*.199*Math.cos(TAU*t),y+.246*f*Math.sin(TAU*t),offset)
   strip(p,arc(28,t=>[oval(t,.001),oval(t,.54),oval(t)]),glass)
   cable(p,arc(23,t=>oval(t*23/24,1,.019)),.022,metal,true,true)
   cable(p,arc(23,t=>oval(t*23/24,.936,.023)),.014,indigo,true,true)
   cable(p,arc(8,t=>oval(.096+t*.21,.81,.028)),.005,chrome,true)
  }
  if(s===-1){
   const corner=(z,y,a)=>arc(5,t=>side(s,z+.112*Math.cos(a+t*PI*.5),y+.133*Math.sin(a+t*PI*.5),.022))
   const frame=[...corner(-3.836,2.246,0),...corner(-4.354,2.246,PI*.5),...corner(-4.354,1.17,PI),...corner(-3.836,1.17,1.5*PI)]
   for(let i=0;i<frame.length;i++){
    const A=frame[i],B=frame[(i+1)%frame.length]
    cable(p,arc(8,t=>side(s,mix(A[2],B[2],t),mix(A[1],B[1],t),.019)),.009,carbon)
   }
   cube(p,-.961,1.581,-3.919,.016,.043,.124,chrome,.006)
   for(let h of [1.39,1.85,2.096])cube(p,...side(s,-4.455,h,.02),.037,.059,.047,metal,.012)
  }
  tag(p,s*.96,1.58,-1.451,1.804,.074,'G U A N G Z H O U    ·    S C U T','#1c3040','',s*PI*.5)
  tag(p,s*.911,1.696,3.157,.795,.211,'B-6026','#1b2f42','',s*PI*.5)
  // Radome joint and slim navigational aerial under the cabin.
  cable(p,arc(16,t=>section(-6.74,t*s*PI,.008)),.006,metal,true)
  cable(p,arc(19,t=>section(5.446,t*s*PI,.007)),.006,metal,true)
  tube(p,[s*.549,1.486,-6.932],[s*.563,1.446,-7.18],.012,chrome)
 }
 for(const z of [-3.654,1.994]){
  ball(p,0,2.545,z,.081,.119,.295,pearl)
  face(p,[[0,2.526,z-.117],[0,2.821,z+.046],[0,2.821,z+.18],[0,2.52,z+.154]],pearl)
 }
}
function sectionAirfoil(f,thickness){
 return 5*thickness*(.2969*Math.sqrt(f)-.126*f-.3516*f*f+.2843*f**3-.1036*f**4)
}
function wing(p,s,tail=false){
 const track=spline(tail?[[.014,4.854,5.939,7.841],[.569,4.883,6.361,7.88],[2.733,4.977,7.611,8.139],[2.82,4.983,7.695,8.091]]:
 [[.431,.979,-1.695,2.894],[1.147,.962,-1.253,2.767],[2.043,1.023,-.614,2.676],[4.13,1.212,.326,2.84],[6.91,1.498,1.843,3.141],[7.51,1.619,2.239,3.239],[7.901,1.823,2.626,3.223]])
 const start=tail?.014:.431,end=tail?2.82:7.901
 const at=(x,v,b=1,off=0)=>{
  const [,y,z,Z]=track(x),depth=Z-z
  const yh=y+depth*(sectionAirfoil(v,tail?.086:.111)*b+.029*Math.sin(PI*v))+off
  return [s*x,yh,mix(z,Z,v)]
 }
 const w=arc(54,t=>mix(start,end,t))
 for(const [u,v,m] of [[0,.051,chrome],[.051,.699,tail?indigo:pearl],[.699,.709,carbon],[.709,1,pearl]]){
  for(const b of both)strip(p,w.map(x=>arc(12,t=>at(x,mix(u,v,t),b))),m)
 }
 for(const x of tail?[.81,1.99]:[1.887,2.714,3.881,4.973,5.14,6.776]){
  cable(p,arc(6,t=>at(x,.708+.292*t,1,.006)),.006,carbon,true)
  const pos=at(x,.78,-1)
  ball(p,...pos,.051,.078,.134,metal)
 }
 if(tail){
  const points=w.map(x=>at(x,.053,1,.007));cable(p,points,.012,gold,true)
  return
 }
 strip(p,arc(17,t=>{
  const x=7.862+.107*t,y=1.773+.902*t,z=2.606+.719*t,Z=3.217+.303*t
  return [[s*x,y,z],[s*(x+.03),y,Z],[s*(x-.034),y,Z],[s*(x-.061),y,z],[s*x,y,z]]
 }),indigo)
 for(let i=0;i<2;i++){
  const t=.617+i*.114
  tube(p,[s*(7.878+.105*t),1.772+.903*t,2.613+.708*t],[s*(7.887+.105*t),1.779+.906*t,3.217+.306*t],.027,gold)
 }
 ball(p,s*7.89,1.834,2.639,.069,.061,.094,lit(s<0?0xff3025:0x45ff9d))
 ball(p,s*1.782,1.036,-.823,.171,.084,.097,whiteLamp)
}
function tailfin(p){
 const chord=spline([[1.981,4.277,7.629],[2.536,4.641,7.472],[3.087,5.117,7.377],[4.781,6.371,7.724],[5.016,6.549,7.798]])
 const at=(y,t,s,off=0)=>{
  const [,a,b]=chord(y)
  return [s*((b-a)*sectionAirfoil(t,.128)+off),y,mix(a,b,t)]
 }
 for(const s of both){
  strip(p,arc(36,u=>arc(25,t=>at(2.015+u*2.985,t,s))),indigo)
  cable(p,arc(28,t=>at(2.537+t*2.443,.775,s,.009)),.011,carbon,true)
  for(let j=0;j<2;j++){
   strip(p,arc(23,t=>{
    const y=2.429+t*1.996+.176*j
    const w=.891-t*.849
    return [at(y,w,s,.016),at(y,w+.082-.067*t,s,.016)]
   }),j?pearl:gold)
  }
  tag(p,s*.119,4.288,6.975,.647,.167,'GZIC','#e6c690','',s*PI/2)
 }
}
function turbine(p,s){
 const engine=group(p,s*1.381,2.12,4.059)
 face(p,[[s*.476,2.19,3.041],[s*1.347,2.301,3.431],[s*1.344,2.119,4.831],[s*.439,1.976,4.593]],indigo)
 const casing=spline([[-1.306,.384],[-1.273,.437],[-1.128,.464],[-.811,.483],[.591,.467],[1.145,.354],[1.315,.312]])
 function tubeSkin(a,b,m){strip(engine,arc(26,t=>{
  const z=mix(a,b,t),r=casing(z)[1];return arc(39,u=>[r*Math.cos(u*TAU),r*Math.sin(u*TAU),z])
 }),m)}
 tubeSkin(-1.306,-1.187,chrome);tubeSkin(-1.187,-1.066,indigo);tubeSkin(-1.066,-1.025,gold)
 tubeSkin(-1.025,.979,pearl);tubeSkin(.979,1.315,carbon)
 drum(engine,0,0,-1.241,.366,.074,grille,'z')
 hoop(engine,0,0,-1.296,.378,.02,metal,'z')
 drum(engine,0,0,1.29,.291,.134,black,'z')
 drum(engine,0,0,1.364,.276,.048,grille,'z')
 hoop(engine,0,0,1.354,.288,.019,metal,'z')
 drum(engine,0,0,1.391,.131,.241,carbon,'z',.019)
 const rotor=group(engine,0,0,-1.29)
 for(let j=0;j<26;j++){
  const a=j*TAU/26,at=(t,r,d)=>[r*Math.cos(a+t),r*Math.sin(a+t),d]
  face(rotor,[at(0,.076,0),at(.044,.259,.027),at(.212,.36,.017),at(.337,.361,0),at(.186,.247,-.014),at(.151,.073,-.023)],metal)
 }
 ball(rotor,0,0,-.02,.089,.089,.147,chrome)
 mergeParts(rotor)
 return rotor
}
function landingGear(root,s,z){
 const leg=group(root,s*1.572,s?1.037:.977,z),tyres=[]
 const h=leg.position.y,r=s?.264:.195
 const q=[0,r-h,0]
 tube(leg,[0,.051,0],[0,-h*.487,0],.072,pearl)
 tube(leg,[0,-h*.274,0],q,.048,chrome)
 tube(leg,[0,.036,-.296],[0,-h*.57,0],.031,steelBlue())
 tube(leg,[0,-h*.47,0],[0,-h*.612,.115],.022,carbon)
 tube(leg,[0,-h*.612,.115],q,.022,carbon)
 if(s){
  cube(leg,s*.122,-.229,0,.03,.469,.437,pearl,.011)
  tube(leg,[-s*.332,0,.026],[0,-.53,.026],.029,metal)
 }
 for(const a of both){
  const x=a*(s?.103:.079)
  drum(leg,x,r-h,0,r*.943,s?.167:.118,rubber,'x')
  hoop(leg,x,r-h,0,r*.834,r*.166,rubber)
  drum(leg,x,r-h,0,r*.557,s?.173:.126,chrome,'x')
  drum(leg,x,r-h,0,r*.366,s?.181:.139,carbon,'x')
  drum(leg,x,r-h,0,r*.204,s?.19:.15,metal,'x')
 }
 mergeParts(leg)
 return leg
}
function steelBlue(){return metal}
export function privateJet(root,v){
 const fus=group(root),fixed=group(fus),fans=[],gear=[]
 fuselage(fixed)
 tailfin(fixed)
 for(const s of both){wing(fixed,s);wing(fixed,s,true)}
 mergeParts(fixed)
 for(const s of both)fans.push(turbine(fus,s))
 for(const s of [-1,0,1])gear.push(landingGear(fus,s,s?1.285:-4.974))
 const beacon=ball(fus,0,5.022,7.318,.075,.056,.08,redLamp)
 let stowed=0
 return (p,t,dt)=>{
  const cruise=clamp(Math.abs(p.speed)/v.speed,0,1)
  for(const fan of fans)fan.rotation.z+=dt*(17+cruise*115)
  stowed=mix(stowed,p.alt>6.4?1:0,1-Math.exp(-dt*4.73))
  gear.forEach((leg,i)=>{
   leg.rotation.z=(i-1)*-1.51*stowed
   leg.rotation.x=i===1?1.41*stowed:0
   leg.visible=stowed<.97
  })
  beacon.visible=(t%1.64)<.121
  fus.rotation.z=-p.tilt*.38*smooth(.8,5.7,p.alt)
  fus.rotation.x=(clamp(p.vy*.013,-.193,.173)+.022*cruise)*smooth(.1,2.57,p.alt)
  fus.position.y=Math.sin(t*1.633)*Math.min(p.alt*.013,.041)
 }
}

