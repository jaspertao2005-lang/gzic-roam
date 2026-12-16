import * as T from 'three'
import {botanical,crown,limits} from './botany.js'
import {atmosphere,shadow,worldVert,depthVert} from './shaders.js'

const entries=[],borderPlants=[]
const cube=new T.Matrix4()
function decal(x,y,z,a,w,h,d,c,r,mid){
 const transform=cube.makeRotationY(a).scale(new T.Vector3(w,h,d)).setPosition(x,y,z)
 const bounds=new T.Sphere(new T.Vector3(x,y+mid,z),r)
 return {transform:new Float32Array(transform.elements),color:[c>>16&255,c>>8&255,c&255,18],bounds}
}
export function canopy(x,y,z,a,width,height,c,variant,style){
 const {h}=limits[variant]
 let w=width/h/(variant?.691:.951)
 const t=decal(x,y-.048,z,a,w,height/h,w*.962,c,Math.max(width*.74,height*.65),height*.5)
 t.id=variant
 if(style==='pink')t.color[3]=1
 if(style==='red')t.color[3]=2
 entries.push(t)
}
export function underplant(kind,x,y,z,a,w,h,d,c=0xffffff){
 const t=decal(x,y,z,a,w,h,d,c,Math.max(1,w*.75,h*.54),.145*h)
 t.kind=kind
 borderPlants.push(t)
}
const canopyVert=worldVert.replace('attribute vec4 paint;',`
 attribute vec4 paint;
 attribute vec3 sliceAxis;
 varying float vAngle;
 `).replace('vNormal=normalize(mat3(modelMatrix)*n);',`
 vNormal=normalize(mat3(modelMatrix)*n);
 vec3 slice=normalize(mat3(modelMatrix)*im*sliceAxis);
 vAngle=dot(slice,normalize(cameraPosition-vPos));
 `)
const forestFrag=atmosphere+shadow+`
 uniform sampler2D forestMap,gardenMap,uMap;
 #ifndef HERB
 varying float vAngle;
 #endif
 varying vec3 vPos,vNormal;
 varying vec4 vPaint;
 varying vec2 vUv;
 uniform float uMirror;
 void main(){
  vec3 v=vPos-cameraPosition;
  float dist=max(.02,length(v));vec3 dir=v/dist;
  vec3 n=normalize(vNormal),base=vPaint.rgb;
  float coverage,shade=1.,branch=0.;
  #ifdef HERB
   vec4 m=texture2D(gardenMap,vUv);
   if(m.a<.32)discard;
   coverage=smoothstep(.24,.71,m.a);
   n=normalize(n*vec3(.61,.49,.61)+vec3(.0,.71,.0));
   base*=m.rgb*1.16;
   shade=.94;
  #else
   vec4 m=texture2D(forestMap,vUv);
   float apparent=m.a*smoothstep(.12,.472,abs(vAngle));
   if(apparent<.154)discard;
   coverage=smoothstep(.109,.499,apparent);
   float grade=step(.039,vPaint.a);
   float flower=step(vPaint.a,.019);
   branch=smoothstep(.032,.239,m.b-m.g);
   float value=m.g;
   float detail=.369+1.381*value;
   if(flower>.5)base=mix(base,vec3(.223,.395,.191),smoothstep(.15,.34,.26-value)*.93);
   base=mix(base*detail,vec3(.416,.315,.229)*(.44+.97*m.g),branch);
   base=mix(base,base*vec3(1.04,.958,.832),grade);
   shade=.825+.207*n.y;
  #endif
  float facing=dot(n,uSun);
  float scatter=pow(sat(dot(dir,uSun)),5.)*(1.-branch);
  float key=.184+.663*max(.0,facing)+scatter*.32;
  vec2 lm=texture2D(uMap,vec2(vPos.x+960.,768.-vPos.z)/1536.).rg;
  float light=1.;
  if(uDay>.029){
   if(dist<89.&&uMirror<.5)light=.226+.774*illumination(vPos,n);
   else{
    vec3 tc=(uFarMatrix*vec4(vPos+n*.28,1.)).xyz*.5+.5;
    if(max(abs(tc.x-.5),abs(tc.y-.5))<.498)light=.34+.66*texture(uFarShadow,tc-vec3(0.,0.,.000155));
   }
  }
  float contact=(.57+.43*lm.r);
  vec3 bounce=uAmbient*shade*(.874+.126*light)*mix(contact,1.,smoothstep(.0,3.4,vPos.y));
  vec3 local=vec3(1.,.821,.49)*lm.g*uNight*(1.-smoothstep(.071,5.6,vPos.y));
  vec3 col=base*(bounce+uSunColor*key*light+local*.75);
  col+=vec3(.123,.179,.248)*scatter*light*uDay;
  col+=vec3(.366,.48,.71)*uFlash;
  gl_FragColor=vec4(haze(col,dir,dist),coverage);
 }
`
const depthFrag=`
 uniform sampler2D forestMap;
 varying vec2 vUv;
 void main(){if(texture2D(forestMap,vUv).a<.391)discard;gl_FragColor=vec4(1.);}
`
function stem(id){
 const {h,center}=limits[id]
 const geo=new T.CylinderGeometry(.028,.128,h*.69,5,1,true),pos=geo.attributes.position
 for(let i=0;i<pos.count;i++){
  const s=pos.getY(i)>0?1:0
  pos.setXYZ(i,pos.getX(i)+s*center[0],s*h*.69,pos.getZ(i)+s*center[2])
 }
 return geo
}
function batch(parent,key,geo,mat,capacity,woody=false){
 const g=geo
 const o=new T.InstancedMesh(g,mat,capacity)
 const attr=new T.InstancedBufferAttribute(new Uint8Array(capacity*4),4,true).setUsage(T.DynamicDrawUsage)
 g.setAttribute('paint',attr)
 o.instanceMatrix.setUsage(T.DynamicDrawUsage)
 o.name=key;o.count=0;o.renderOrder=woody?0:1;o.frustumCulled=false;o.matrixAutoUpdate=false
 parent.add(o)
 const data=o.instanceMatrix.array,colors=attr.array
 function add(t){
  let i=o.count++
  data.set(t.transform,i*16)
  if(woody){
   colors[i*4]=116;colors[i*4+1]=96;colors[i*4+2]=78;colors[i*4+3]=18
  }else colors.set(t.color,i*4)
 }
 function flush(){
  o.visible=o.count>0
  if(o.visible)for(let a of [o.instanceMatrix,attr]){
   a.clearUpdateRanges();a.addUpdateRange(0,o.count*a.itemSize);a.needsUpdate=true
  }
 }
 return {o,mat,add,flush,woody}
}
export function buildForest(scene,mat){
 const {uniforms}=mat
 const material=(vertexShader,fragmentShader,defines,options)=>new T.ShaderMaterial({vertexShader,fragmentShader,defines,uniforms,side:T.DoubleSide,...options})
 const leaves=material(canopyVert,forestFrag,{LEAF:1},{alphaToCoverage:true})
 const herb=material(worldVert,forestFrag,{LEAF:1,HERB:1},{alphaToCoverage:true})
 const shade=material(depthVert,depthFrag,{},{colorWrite:false})
 const root=new T.Group();root.name='南方常绿阔叶林';scene.add(root)
 const f=new T.Frustum(),m=new T.Matrix4()
 const groups=[],list=[]
 for(let id of [0,1]){
  const count=entries.reduce((n,t)=>n+(id===t.id?1:0),0)
  function insert(key,g,wood=false){
   const b=batch(root,key+id,g,wood?mat.bulk:leaves,Math.max(1,count),wood);groups.push(b);return b
  }
  list.push({
   full:insert('canopyDetail',crown(id)),
   proxy:insert('canopyDistant',crown(id,false)),
   trunk:insert('bark',botanical('trunk'+id).clone(),true),
   small:insert('stem',botanical('simple'+id).clone(),true),
   low:insert('trunk',stem(id),true)
  })
 }
 const plants={}
 for(let k of new Set(borderPlants.map(e=>e.kind))){
  plants[k]=batch(root,k,botanical(k).clone(),herb,borderPlants.filter(t=>t.kind===k).length)
  groups.push(plants[k])
 }
 const herbCells=new Map()
 for(let t of borderPlants){
  const {x,z}=t.bounds.center
  let key=Math.floor(x/18)*512+Math.floor(z/18)
  if(!herbCells.has(key))herbCells.set(key,[])
  herbCells.get(key).push(t)
 }
 const smallPlants=Array.from(herbCells.values()).map(group=>{
  const box=new T.Box3()
  for(let t of group)box.expandByPoint(t.bounds.center)
  return {box:box.expandByScalar(1.9),group}
 })
 return function prepare(camera,size,shadow=false,mirror=false,interior=false){
  const eye=camera.position
  m.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  f.setFromProjectionMatrix(m)
  const scale=[.68,1,1.235,1.61][size]*(interior?.52:1)*(mirror?.414:1)
  const near=scale*scale*23*23,medium=scale*scale*59*59,nearLeaf=scale*scale*48*48
  for(let g of groups)g.o.count=0
  for(let i=0;i<entries.length;i++){
   const t=entries[i],b=t.bounds
   if(!f.intersectsSphere(b))continue
   const d=shadow?Infinity:eye.distanceToSquared(b.center)
   if(!shadow&&interior&&d>290*290)continue
   const v=list[t.id]
   ;(d<nearLeaf?v.full:v.proxy).add(t)
   ;(d<near?v.trunk:d<medium?v.small:v.low).add(t)
  }
  if(!shadow&&!mirror&&eye.y<45)for(const {box,group} of smallPlants){
   if(!f.intersectsBox(box)||box.distanceToPoint(eye)>29*scale)continue
   for(let i=0;i<group.length;i++){
    const t=group[i]
    if(eye.distanceToSquared(t.bounds.center)<near&&f.intersectsSphere(t.bounds))plants[t.kind].add(t)
   }
  }
  for(let g of groups){
   g.o.material=shadow?(g.woody?mat.depth:shade):g.mat
   g.flush()
  }
 }
}

