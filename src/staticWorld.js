import * as T from 'three'
import {clamp,mix} from './plan.js'

const v=new T.Vector3(),sphere=new T.Sphere(),slice=new T.Box3()
const matrix=new T.Matrix4(),frustum=new T.Frustum()
const limits=[0,.081,.215,.49,1.075,2.17]
// A fixed cell has one matrix buffer per primitive. Sort once at build time,
// so that far views can use a shorter prefix instead of streaming matrices.
export function gridBuffer(group){
 const {transforms:mat,colors:col,k}=group,n=col.length/4
 const order=new Array(n),area=new Float32Array(n)
 const span=i=>Math.sqrt(mat[i]*mat[i]+mat[i+1]*mat[i+1]+mat[i+2]*mat[i+2])
 const family=k.startsWith('tree'),fac=family||k==='rock'?3.2:k==='box'?1:1.54
 for(let i=0;i<n;i++){
  const j=i*16
  let x=span(j),y=span(j+4),z=span(j+8)
  const large=Math.max(x,y,z),mid=Math.max(Math.min(x,y),Math.min(y,z),Math.min(z,x))
  let measure=Math.sqrt(large*mid)*fac
  const paint=col[i*4+3]
  if(paint===8||paint===16)measure*=2.1
  if(k==='box'&&large>3.5)measure=Math.max(measure,large*.319)
  if(k==='pole'||k==='taper')measure=Math.min(measure,mid*(k==='taper'?6:5))
  area[i]=measure;order[i]=i
 }
 order.sort((a,b)=>area[b]-area[a])
 const data=new Float32Array(n*16),paint=new Uint8Array(n*4)
 const counts=limits.map(()=>0)
 for(let i=0;i<n;i++){
  let j=order[i]
  for(let t=0;t<16;t++)data[16*i+t]=mat[16*j+t]
  for(let t=0;t<4;t++)paint[4*i+t]=col[4*j+t]
  for(let t=0;t<limits.length&&area[j]>=limits[t];t++)counts[t]++
 }
 counts[0]=n
 return {paint,data,counts}
}
export function prepareStatic(scene){
 const nodes=[]
 for(const obj of scene.children){
  const g=obj.geometry
  if(!g)continue
  if(obj.isInstancedMesh){
   obj.computeBoundingBox()
   obj.boundingSphere=obj.boundingBox.getBoundingSphere(new T.Sphere())
  }else g.computeBoundingBox()
  const bounds=obj.boundingBox||g.boundingBox
  const kind=obj.userData.surface
  const base=obj.material
  const sphere=bounds.getBoundingSphere(new T.Sphere())
  const item={obj,kind,name:obj.name.split('#')[0],bounds,center:sphere.center,r:sphere.radius,base,cost:g.index?.count||g.attributes.position.count}
  nodes.push(item);obj.frustumCulled=false
 }
 return nodes
}

export function visibleStatic(nodes,mat,camera,quality,room,mirror=false,preview=false){
 const eye=camera.position
 const nearFactor=[.81,1,1.24,1.65][quality]*clamp(62/camera.fov,.71,2.07)
 const indoors=room&&!preview&&room.active
 const zoom=nearFactor*(mirror?.408:indoors?.624:1)
 const closeBy=indoors&&room.site.kind==='library'&&room.active.y<1
 const peak=mirror?1.72:1
 const night=mat.uniforms.uNight.value
 matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
 frustum.setFromProjectionMatrix(matrix)
 for(let i=0;i<nodes.length;i++){
  const n=nodes[i],{obj:o,bounds,kind,name,center}=n
  if((kind==='halo'&&night<.008)||!frustum.intersectsBox(bounds)){o.visible=false;continue}
  if(closeBy&&room.active.y<0){o.visible=false;continue}
  const gap=bounds.distanceToPoint(eye)
  const distance=(gap+Math.min(53,n.r)*.384)/zoom
  if((kind==='sign'&&distance>266)||(name==='treeTuft'&&distance>163)||
   ((kind==='taper'||kind==='pole')&&distance>357)||
   (kind==='rock'&&distance>341)||(kind==='oval'&&distance>246)||
   (closeBy&&gap>250)){o.visible=false;continue}
  const counts=o.userData.counts
  if(counts){
   let rank=distance<49?0:distance<109?1:distance<206?2:distance<423?3:distance<686?4:5
   if(kind==='leaf'){
    rank=Math.max(0,rank-1)
    const reduce=name==='tree0'||name==='tree1'
    if(reduce)o.geometry.setDrawRange(0,distance<74?n.cost:distance<144?108:distance<248?72:54)
    else if(name==='treePalm')o.geometry.setDrawRange(0,distance<148?n.cost:distance<280?450:330)
    else if(name==='treeWillow')o.geometry.setDrawRange(0,distance<115?n.cost:126)
   }
   if(!counts[rank]){o.visible=false;continue}
   o.count=counts[rank]
  }
  o.visible=true
  const distant=mirror||distance>Math.max(178,quality>=2?231:171)||indoors&&gap>49
  if(kind==='sign'||kind==='halo'){o.material=n.base;continue}
  if(kind==='leaf'){
   o.material=distance>106||mirror?mat.leafFar:mat.leaf
   o.renderOrder=1
  }else if(mirror||distant){
   o.material=o.isInstancedMesh?mat.bulkFar:mat.meshFar
   o.renderOrder=0
  }else{
   o.material=room?(o.isInstancedMesh?mat.bulk:mat.mesh):(o.isInstancedMesh?mat.solid:mat.solidMesh)
   o.renderOrder=kind==='box'?-3:-1
  }
 }
}
export function drawShadowCasters(nodes,mat,camera,broad){
 matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
 frustum.setFromProjectionMatrix(matrix)
 for(let n of nodes){
  const {obj:o,kind,name,cost}=n
  if(kind==='sign'||kind==='halo'||name==='treeTuft'||kind==='pole'&&broad||!frustum.intersectsBox(n.bounds)){
   o.visible=false;continue
  }
  const counts=o.userData.counts
  if(counts)o.count=counts[broad?3:0]
  o.visible=true;o.material=kind==='leaf'?mat.depthLeaves:mat.depth
  if(kind==='leaf')o.geometry.setDrawRange(0,broad&&['tree1','tree0'].includes(name)?96:cost)
 }
}
