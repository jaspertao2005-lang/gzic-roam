import * as T from 'three'
import {PI,TAU,mix,clamp} from './plan.js'
import {vec,both,graphite,night,teal,orange,ivory,steel,lit,group,put,cube,ball,drum,hoop,stretch,tube,slab,tag} from './model.js'

const skin=0xd99c71,navy=0x103049,suit=0x154d61,oak=0xb97136
function limb(parent,c,r,ratio=.76){
 const m=drum(parent,0,0,0,1,1,c,'y',ratio)
 return (a,b)=>stretch(m,a,b,r)
}
function arms(parent,c,lowerColor=skin){
 return both.map(s=>{
  const arm=limb(parent,c,.069),wrist=limb(parent,lowerColor,.05,.71)
  const joint=ball(parent,0,0,0,.054,.055,.053,lowerColor),hand=ball(parent,0,0,0,.042,.042,.074,skin)
  const shoulder=ball(parent,0,0,0,.074,.076,.076,c)
  return (a,e,h)=>{
   arm(a,e);wrist(e,h);joint.position.set(...e);hand.position.set(...h);shoulder.position.set(...a)
   hand.quaternion.setFromUnitVectors(vec(0,0,1),vec(...h).sub(vec(...e)).normalize())
  }
 })
}
function headgear(head,goggles){
 const cap=goggles?0xff8a28:teal
 ball(head,0,0,0,.111,.142,.124,skin)
 ball(head,0,.04,.025,.121,.123,.118,0x382e29)
 ball(head,0,.088,.007,.127,.092,.138,cap)
 if(!goggles)ball(head,0,.082,-.083,.126,.021,.152,cap)
 else{
  ball(head,0,.059,.048,.125,.124,.115,cap)
  tube(head,[-.04,.012,-.122],[.04,.012,-.122],.0095,navy)
 }
 for(let s of both){
  ball(head,s*.108,-.012,.009,.02,.032,.017,skin)
  if(goggles){
   tube(head,[s*.126,.025,.032],[s*.075,.011,-.118],.009,navy)
   ball(head,s*.046,.012,-.114,.049,.032,.023,navy)
   ball(head,s*.046,.012,-.13,.041,.023,.017,0x428f9d)
  }else ball(head,s*.045,.007,-.114,.009,.011,.009,night)
 }
 ball(head,0,-.018,-.123,.017,.022,.027,skin)
}
export function swimmer(root){
 const actor=group(root),body=group(actor),head=group(body,0,.115,-.345)
 headgear(head,true)
 // Trunk and shoulders roll as each arm emerges from the water.
 const chest=drum(body,0,0,.103,.162,.516,suit,'z',.139)
 chest.scale.z*=.74
 ball(body,0,0,-.126,.216,.136,.158,suit)
 ball(body,0,-.014,.394,.168,.116,.138,navy)
 ball(body,0,.046,-.208,.082,.088,.137,skin)
 for(let s of both)tube(body,[s*.148,.09,-.201],[s*.069,.109,.193],.013,0x75dacf)
 for(let i=0;i<3;i++)tube(body,[-.057,.131,-.114+i*.034],[.057,.131,-.114+i*.034],.007,ivory)
 const a=arms(actor,suit,suit)
 const legs=both.map(s=>{
  const hip=limb(actor,navy,.092),knee=limb(actor,skin,.065,.62),foot=ball(actor,0,0,0,.049,.04,.11,skin)
  return (k,w)=>{
   hip([s*.086,-.027,.39],k);knee(k,w);foot.position.set(w[0],w[1],w[2]+.055)
  }
 })
 return (p,t)=>{
  const f=p.phase,u=clamp(Math.abs(p.speed)/.95,0,1)
  actor.position.set(0,-.032+.014*Math.sin(2*f)*u,.03)
  actor.rotation.x=.89*(1-u)+.048
  body.rotation.z=Math.sin(f-.24)*.274*u
  head.rotation.y=-Math.max(0,Math.sin(f+.18))*.89*u
  head.rotation.x=-.72*(1-u)-.19+.29*u
  head.position.y=.148-u*.046
  for(let i=0;i<2;i++){
   const s=both[i],theta=f+PI*i
   const rot=body.rotation.z,dx=s*.197*Math.cos(rot),dy=s*.197*Math.sin(rot)
   const shoulder=[dx,dy,-.139]
   const sn=Math.sin(theta),cs=Math.cos(theta),high=Math.max(0,sn)
   const elbow=[s*(.29+.095*high+.039*(1-u)),dy+mix(-.101,sn*.24+.059*high,u),-.127+mix(.188,.282*cs,u)]
   const hand=[s*(.338+.117*high),mix(-.04+.067*Math.cos(t*2.4+s),.406*sn-.092,u),-.116+mix(.384,.581*Math.cos(theta-.32),u)]
   a[i](shoulder,elbow,hand)
   const kick=Math.sin(f*3+PI*i)
   legs[i]([s*.097,-.084+u*kick*.062,.793],[s*.121,-.103+u*.134*Math.sin(f*3-.68+PI*i),1.168])
  }
 }
}
function strip(parent,line1,line2,c){
 const pos=[],idx=[],uv=[]
 for(let j=0;j<line1.length;j++){
  pos.push(...line1[j],...line2[j]);uv.push(j/line1.length,0,j/line1.length,1)
  if(j>0){let k=j*2;idx.push(k-2,k-1,k,k,k-1,k+1)}
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(idx);geo.computeVertexNormals()
 return put(parent,geo,c,0,0,0)
}
export function rowboat(root){
 const model=group(root),deck=group(model),oars=[],trim=0x0e5758,paint=0x0a4647
 // Curved clinker hull with a fine raised bow, transom, ribs and a brass rubbing strake.
 const width=z=>.771*Math.sqrt(clamp(1-((z-.265)/2.48)**2,0,1))*clamp((z+2.22)*1.64,0,1)*(1-.089*Math.max(0,z-.82))
 const rim=z=>.282+.036*z*z-.024*z
 for(let s of both){
  let rings=[]
  for(let [a,b] of [[.0,-.197],[.74,-.145],[.879,-.036],[.95,.107],[1,-.033],[1,0],[.955,0],[.827,-.081],[.62,-.094],[0,-.107]]){
   const line=[]
   for(let j=0;j<=30;j++){
    const z=mix(-2.22,1.998,j/30)
    line.push([s*a*width(z),rings.length<=3||rings.length>=7?b+.024*z*z:rim(z)+b,z])
   }
   rings.push(line)
  }
  for(let j=0;j<rings.length-1;j++)strip(deck,rings[j],rings[j+1],[paint,trim,ivory,trim,0xf9c87e,oak,0xb77540,0x9b5a37,oak][j])
  for(let j=0;j<30;j++)tube(deck,rings[5][j],rings[5][j+1],.021,0xe6b36c)
  for(let z=-1.78;z<1.96;z+=.304){
   const w=s*width(z)
   tube(deck,[w*.731,-.019+.024*z*z,z],[w*.948,rim(z)-.006,z],.018,0xf2ce96)
  }
  for(let i=0;i<5;i++)cube(deck,s*(.051+i*.103),.06,.112,.098,.043,3.5-i*.239,i%2?0xc08b59:0xb97a48,.009)
  const eye=group(model,s*.737,.324,.206)
  drum(eye,0,0,0,.045,.14,0xd1b06e)
  hoop(eye,0,.073,0,.052,.013,0xffd79a,'z')
  const lever=group(eye,0,.067,0)
  drum(lever,s*.346,0,0,.029,1.993,0xe3ad6f,'x',.024)
  drum(lever,-s*.573,0,0,.035,.178,navy,'x')
  drum(lever,s*.901,0,0,.033,.255,trim,'x')
  cube(lever,s*1.331,0,0,.602,.196,.048,0xd39456,.023)
  cube(lever,s*1.584,0,0,.096,.198,.051,trim,.019)
  cube(lever,s*1.493,0,0,.031,.196,.052,ivory,.012)
  oars.push(lever)
 }
 for(let z of [-1.19,-.238,1.128])cube(deck,0,.241,z,width(z)*1.87,.072,.284,0xe4b076,.018)
 cube(deck,0,.162,1.981,width(2)*2,.445,.062,0x965533,.029)
 cube(deck,0,.375,2,width(2)*2,.038,.074,oak,.019)
 tag(model,0,.221,2.016,.596,.142,'B I H E    07','#f6ddaf','#134a49')
 slab(deck,[[0,rim(-2.22),-2.22],[-width(-1.578),rim(-1.578),-1.578],[width(-1.578),rim(-1.578),-1.578]],oak,.048)
 hoop(deck,0,.418,-1.76,.058,.014,0xe5c186)
 // A seated rower faces the stern. Both hands stay attached to the handles.
 const rower=group(model,0,.366,-.24),upper=group(rower),head=group(upper,0,.633,-.011)
 head.rotation.y=PI;headgear(head,false)
 ball(rower,0,0,0,.189,.114,.146,navy)
 drum(upper,0,.236,0,.173,.442,0xece2ce,'y',.212).scale.z*=.659
 ball(upper,0,.431,0,.229,.1,.148,ivory)
 drum(upper,0,.515,0,.069,.137,skin)
 cube(upper,0,.278,-.118,.372,.397,.098,orange,.044)
 for(let s of both){
  cube(upper,s*.111,.267,.107,.165,.396,.102,orange,.036)
  cube(upper,s*.113,.439,.01,.127,.1,.255,orange,.033)
  for(let h of [.18,.287])cube(upper,0,h,0,.398,.033,.337,navy,.012)
  tube(rower,[s*.116,0,0],[s*.145,.106,.392],.082,navy)
  tube(rower,[s*.145,.106,.392],[s*.126,-.221,.639],.065,navy)
  cube(rower,s*.124,-.204,.674,.14,.115,.215,ivory,.047)
 }
 const a=arms(model,ivory),v=vec()
 return (p,t)=>{
  const rate=clamp(Math.abs(p.speed)/1.6,0,1)
  model.rotation.z=.009*Math.sin(t*1.39)-.044*p.steer*rate
  head.visible=p.third&&!p.hideModel
  upper.rotation.x=-.055+.265*rate*Math.cos(p.phase)
  model.updateWorldMatrix(true,true)
  for(let i=0;i<2;i++){
   const s=both[i],o=oars[i],theta=p.phase+p.steer*s*.14
   o.rotation.order='YXZ'
   o.rotation.y=s*mix(-.592,-.697*Math.cos(theta),rate)
   o.rotation.z=s*mix(-.064,-.159-.21*Math.sin(theta),rate)
   o.rotation.x=.34+s*.67*(1-clamp(Math.sin(theta)*3,0,1))
   const h=model.worldToLocal(o.localToWorld(v.set(-s*.581,0,0))).toArray()
   const sh=model.worldToLocal(upper.localToWorld(v.set(s*.194,.431,0))).toArray()
   const bend=Math.sqrt(Math.max(.001,.326**2-((sh[1]-h[1])**2+(sh[2]-h[2])**2)/4))
   const e=[s*(.243+.34*bend),(h[1]+sh[1])*.5-.548*bend,(h[2]+sh[2])*.5-.829*bend]
   a[i](sh,e,h)
  }
 }
}

