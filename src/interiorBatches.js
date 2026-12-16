import * as T from 'three'
import {interiorVertex,interiorFragment} from './roomShader.js'

// Static instancing arranged by spatial cell and projected importance. The
// prefixes share one GPU buffer. LOD only changes the number of instances.
function batches(f,k,b){
 const groups=new Map(),N=b.paint.length/4,ar=b.matrix
 const bounds=f.site.kind==='shops'?23.1:Math.max(f.d,f.w)>55?22.6:17.6
 const tile=k==='box'?bounds:k==='rod'||k==='pinna'?bounds*1.24:bounds*1.64
 const partition=N>105&&Math.max(f.w,f.d)>tile*.89
 for(let i=0;i<N;i++){
  const j=i*16,x=ar[j+12],z=ar[j+14]
  const len=c=>Math.sqrt(ar[c]**2+ar[c+1]**2+ar[c+2]**2)
  const w=len(j),h=len(j+4),d=len(j+8)
  const largest=Math.max(w,h,k==='art'?0:d)
  const structure=k.startsWith('arch:')||k.startsWith('crown')||k.startsWith('simple')||k.startsWith('trunk')||largest>5.62||k==='glass'||largest>=3.261&&k==='box'&&Math.min(w,d)>.65
  const bucket=!partition||structure?'main':Math.floor(x/tile)+':'+Math.floor(z/tile)
  if(!groups.has(bucket))groups.set(bucket,[[],[],[],[]])
  const level=structure||largest>1.025||k==='art'||k==='leaf'?0:largest>.46?1:largest>.184?2:3
  groups.get(bucket)[level].push(i)
 }
 return groups
}
function material(f,k,mirror=false){
 const glass=k==='glass',art=k==='art',leaf=k==='leaf'||k==='fern'||k==='bracken'||k==='bush'||k==='rosette',canopy=k.startsWith('crown'),delicate=k==='pinna'
 const type=(glass?'glass':art?'art':canopy?'canopy':leaf?'leaf':delicate?'plant':'wall')+(mirror?'Reflection':'')
 if(!f.materials[type]){
  const defines=glass?{GLAZED:1}:art?{PRINTED:1}:canopy?{CANOPY:1}:leaf?{FOLIAGE:1}:{}
  if(mirror)defines.MIRRORED=1
  f.materials[type]=new T.ShaderMaterial({
   vertexShader:interiorVertex,fragmentShader:interiorFragment,uniforms:f.uniforms,
   side:leaf||canopy||delicate?T.DoubleSide:T.FrontSide,
   defines,transparent:glass,depthWrite:!glass,forceSinglePass:true,alphaToCoverage:leaf||canopy,
   polygonOffset:art,polygonOffsetFactor:art?-1:0,polygonOffsetUnits:art?-1:0
  })
 }
 return f.materials[type]
}
export function bakeRoom(f,shape){
 let index=0
 for(let [k,b] of f.batches){
  if(!b.paint.length)continue
  const src=shape(k),groups=batches(f,k,b)
  for(const [key,tiers] of groups){
   const counts=tiers.map((_,i)=>tiers.slice(0,i+1).reduce((n,a)=>n+a.length,0))
   const n=counts[3]
   if(!n)continue
   const g=new T.BufferGeometry()
   g.index=src.index
   for(let [attr,a] of Object.entries(src.attributes))g.setAttribute(attr,a)
   const m=new T.InstancedMesh(g,material(f,k),n)
   const paint=new Float32Array(n*4),art=b.art.length?new Float32Array(n*4):null,mat=m.instanceMatrix.array
   let next=0
   for(const tier of tiers)for(let i of tier){
    for(let j=0;j<16;j++)mat[next*16+j]=b.matrix[i*16+j]
    for(let j=0;j<4;j++){
     paint[next*4+j]=b.paint[i*4+j]
     if(art)art[next*4+j]=b.art[i*4+j]
    }
    next++
   }
   g.setAttribute('tint',new T.InstancedBufferAttribute(paint,4))
   if(art)g.setAttribute('art',new T.InstancedBufferAttribute(art,4))
   m.computeBoundingBox()
   m.boundingSphere=m.boundingBox.getBoundingSphere(new T.Sphere())
   m.frustumCulled=true
   m.renderOrder=k==='glass'?4:k==='art'?-6:key==='main'&&k==='box'?-20:k==='leaf'||k.startsWith('crown')||k==='fern'||k==='bracken'?-5:-12
   m.name=f.site.id+' '+f.id+' · '+k+' '+key
   m.matrixAutoUpdate=false
   m.userData={counts,base:m.material,mirror:material(f,k,true),k,key}
   f.root.add(m)
   index++
  }
 }
 f.batches.clear();f.root.renderOrder=-23
 return index
}
const pos=new T.Vector3(),localCam=new T.Matrix4(),clip=new T.Matrix4(),frustum=new T.Frustum()
export function cullRoom(h,camera,quality,mirror=false,preview=false){
 const s=h.site,f=h.active
 if(!f)return
 const DX=camera.position.x-s.x,DZ=camera.position.z-s.z
 const x=DX*s.c-DZ*s.s,z=DX*s.s+DZ*s.c
 const byStairs=Math.abs(z)<8.35&&(Math.abs(x-26)<12.3||Math.abs(x+26)<9.875)
 const d=quality===3?1.89:quality===2?1.43:quality===1?1:.793
 const a=(mirror?.698:1)*d
 h.root.updateMatrixWorld(true)
 clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
 for(let q of h.floors){
  const dist=Math.abs(f.y-q.y),current=f===q
  const linked=q.y>4&&f.y>4
  const seen=current||linked||!preview&&!mirror&&byStairs&&dist<6
  q.root.visible=!!seen
  if(!seen)continue
  const view=frustum.setFromProjectionMatrix(localCam.multiplyMatrices(clip,q.root.matrixWorld))
  pos.set(x,camera.position.y-q.y,z)
  const factor=a*(current?1:.68)
  for(let m of q.root.children){
   const {counts,k,key,base,mirror:cheap}=m.userData
   const bounds=m.boundingBox
   if(!counts||!bounds)continue
   m.material=mirror?cheap:base
   if(!view.intersectsBox(bounds)){m.visible=false;continue}
   const gap=bounds.distanceToPoint(pos)
   if((k==='fern'||k==='bracken'||k==='bush'||k==='rosette')&&!current&&q.y>21){m.visible=false;continue}
   let lod=gap<13.51*factor?3:gap<27.16*factor?2:gap<48.8*factor?1:0
   if(!current&&!byStairs&&gap>9)lod=0
   if(key!=='main'&&!current&&gap>60*d){m.visible=false;continue}
   if(mirror&&gap>56*a&&key!=='main'&&(k==='rod'||k==='cyl'||k==='pinna')){m.visible=false;continue}
   m.count=counts[lod];m.visible=m.count>0
  }
 }
}
