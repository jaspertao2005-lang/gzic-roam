import * as T from 'three'
import {PI,TAU,clamp,mix} from './plan.js'
import {F,piece,both,palette as P} from './roomkit.js'
import {chair,cup,book,screen} from './furnish.js'

// Sections are defined in metres. Duplicate the hard profile corners but
// share longitudinal normals, so grazing light flows around the parapet.
function sweep(profile,curve,segments=56){
 const geometry=new T.BufferGeometry(),pos=[],uv=[],ids=[]
 for(let side=0;side<profile.length;side++){
  const a=profile[side],b=profile[(side+1)%profile.length]
  for(let i=0;i<=segments;i++){
   const j=pos.length/3,u=i/segments
   pos.push(...curve(u,...a),...curve(u,...b))
   uv.push(u,0,u,1)
   if(i)ids.push(j-2,j,j+1,j-2,j+1,j-1)
  }
 }
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geometry.setIndex(ids);geometry.computeVertexNormals()
 return geometry
}
const start=-36.305,end=34.11,center=(start+end)/2,span=end-start
function edge(L,u){
 const t=2*u-1
 return 8.761+(L===3?-.441:L===4?.381:-.211)*Math.cos(2*PI*t)+.175*Math.sin(PI*t)-.111*Math.cos(3*PI*t)
}
function ledge(L,t,x,y){
 const p=edge(L,t)
 const asym=Math.sin(2*PI*t+L*.442)
 return [x===2?9.823:p+x,y<-.33?y-.141*asym:y,(t-.5)*span]
}
export function balcony(f,s,L){
 const isTop=L===5,a=s>0?0:PI
 const shape=(name,profile,col,material)=>{
  const id=piece('arch:'+name+L,()=>sweep(profile,(u,x,y)=>ledge(L,u,x,y)))
  f.item(id,0,0,center,1,1,1,col,material,a)
 }
 const bottom=L===3?-.79:-.866
 shape('base',[[.011,bottom],[.338,0],[2,0],[2,bottom+.061]],0xebe7de,F.stone)
 shape('lip',[[-.013,bottom-.047],[-.013,bottom+.038],[.151,bottom+.044],[.151,bottom-.047]],0x3c342e,F.metal)
 shape('light',[[.102,bottom-.055],[.108,bottom-.038],[.171,bottom-.039],[.171,bottom-.052]],0xffe3ae,F.light)
 if(!isTop){
  shape('parapet',[[.012,bottom+.033],[.46,.821],[.598,.821],[.495,.012],[.442,bottom+.011]],0xf6f3ec,F.stone)
  shape('cap',[[.444,.817],[.451,.864],[.608,.864],[.615,.817]],0x9b8870,F.metal)
 }else{
  shape('short',[[.012,bottom+.029],[.331,.144],[.572,.144],[.52,.008],[.389,bottom+.029]],0xe6e1d7,F.stone)
 }
 shape('rail',[[.49,1.078],[.492,1.121],[.602,1.121],[.605,1.078]],0xc3a57f,F.wood)
 const point=u=>[s*edge(L,u),center+s*(u-.5)*span]
 const count=36
 for(let j=0;j<count;j++){
  const [x,z]=point(j/count),[X,Z]=point((j+1)/count)
  const mx=.5*(x+X),mz=.5*(z+Z),length=Math.hypot(X-x,Z-z)+.014
  const angle=Math.atan2(X-x,Z-z)
  const low=isTop?.124:.865
  f.box(mx+s*.552,(low+1.09)*.5,mz,.028,1.09-low,length,0x9db5b3,F.glass,angle)
  f.box(x+s*.536,(1.089+low)*.5,z,.039,1.089-low,.034,0x8c8171,F.metal,angle)
  f.block(mx+s*.474,mz,.31,length+.059,angle,1.145,0)
  if(j%2===1){
   f.cyl(mx+s*1.32,bottom-.18,mz,.065,.048,0xffedcc,F.light)
   f.pool(mx+s*1.02,mz,4.228,2.841,.401)
  }
 }
 if(!isTop)readingCounter(f,s,L,point)
}
// Place reading chairs on the room side of the continuous, curved desk.
function readingCounter(f,s,L,point){
 for(let j=0;j<14;j++){
  const u=(j+.5)/14,[x,z]=point(u)
  if(Math.abs(z)<6||Math.abs(z)>32)continue
  const [x0,z0]=point(j/14),[X,Z]=point((j+1)/14)
  const a=Math.atan2(X-x0,Z-z0)+PI/2
  const at=f.at(x+s*.941,z,a),w=Math.hypot(X-x0,Z-z0)-.035
  f.box(...at(0,.748,0),w,.083,.754,0xd9b488,F.wood,a)
  f.box(...at(0,.823,-.308),w,.072,.144,0xb69778,F.wood,a)
  for(let i of both)f.box(...at(i*(w*.5-.123),.369,0),.076,.73,.641,0xbd9f81,F.wood,a)
  f.block(x+s*.941,z,w,.704,a,.817,.178)
  for(let k=-1;k<=1;k++){
   const t=k*w*.317
   let [cx,,cz]=at(t,0,.724)
   const busy=(j*7+L+k+s)%5===0
   chair(f,cx,cz,a,0xae9a78,0,busy,true)
   if(busy)screen(f,...at(t,.796,-.011),a,true,j%3===0)
   else if((k+j+L)%3===1)book(f,...at(t,.798,.116),a+.146)
   if(k===1&&j%2===1)cup(f,...at(t+.237,.787,.057),0x344941)
   if(k===0&&j%3===0){
    f.cyl(...at(t+.533,.946,-.276),.014,.233,0x383632,F.metal)
    f.box(...at(t+.533,1.065,-.219),.497,.041,.125,0x45484a,F.metal,a)
    f.box(...at(t+.533,1.041,-.219),.449,.011,.116,0xffe6ad,F.light,a)
   }
  }
 }
}

// Two burnished forms at the north end of the valley. Their profiles use an
// elliptical loft with a continuous tangent through the narrow neck.
function cast(s){
 const points=s<0?[
  [.498,.018,-.07,.348,.284],[.602,.079,-.084,.39,.347],[.786,.356,-.067,.382,.331],
  [.792,.72,.036,.318,.261],[.578,1.13,.058,.253,.226],[.387,1.411,.033,.187,.168],
  [.172,1.514,.02,.108,.117],[.089,1.438,.06,.068,.067],[.051,1.325,.069,.018,.013]
 ]:[
  [.609,.018,.12,.296,.314],[.657,.163,.126,.349,.337],[.676,.514,.066,.318,.291],
  [.528,.853,-.024,.361,.343],[.469,1.106,-.141,.409,.335],[.554,1.368,-.162,.441,.329],
  [.618,1.533,-.086,.266,.222],[.521,1.576,.057,.088,.104],[.421,1.549,.133,.002,.003]
 ]
 const curve=new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x*s,y,z)))
 const widths=new T.CatmullRomCurve3(points.map(([,,,w,d],i)=>new T.Vector3(w,d,i)))
 const stations=51,segments=44,pos=[],uv=[],ids=[]
 for(let i=0;i<=stations;i++){
  const u=i/stations,p=curve.getPoint(u),t=curve.getTangent(u)
  const lateral=new T.Vector3(t.y,-t.x,0).normalize()
  const front=lateral.clone().cross(t).normalize()
  const dim=widths.getPoint(u)
  for(let j=0;j<segments;j++){
   const v=j*TAU/segments,theta=v+.99*u
   const warp=1+.095*Math.cos(3*v+2.1*u)+.038*Math.sin(2*v+3.92*u)
   const q=p.clone().addScaledVector(lateral,Math.cos(theta)*dim.x*warp).addScaledVector(front,Math.sin(theta)*dim.y*warp)
   pos.push(q.x,Math.max(.006,q.y),q.z);uv.push(j/segments,u)
   if(i>0){
    const b=i*segments,a=b-segments,n=(j+1)%segments
    ids.push(a+j,b+j,b+n,a+j,b+n,a+n)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(ids);g.computeVertexNormals();return g
}
export function sculpture(f){
 const z=-9.58
 for(let s of both){
  const id=piece('arch:duet'+s,()=>cast(s))
  f.item(id,0,.023,z,1.245,1.245,1.245,0x887451,F.bronze)
  f.block(s*.756,z,.945,.917,0,1.92,.791)
  f.shadow(s*.742,z,.643,.571,.93)
 }
 f.pool(.35,z,3.82,3.19,.47)
}

