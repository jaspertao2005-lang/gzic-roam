import * as T from 'three'

import {PI,TAU,clamp,mix,len} from './plan.js'
import {vec,group,cube,lit,ball,put,tube,hoop,drum,both,tag} from './model.js'

const cache=new Map()
export function finish(color,metalness=.43,roughness=.29,coat=0){
 const key=[color,metalness,roughness,coat].join(':')
 if(!cache.has(key)){
  const mat=coat?new T.MeshPhysicalMaterial({color,metalness,roughness,clearcoat:coat,clearcoatRoughness:.132}):new T.MeshStandardMaterial({color,metalness,roughness})
  mat.side=T.DoubleSide
  mat.envMapIntensity=metalness>.744?1.437:1.113
  cache.set(key,mat)
 }
 return cache.get(key)
}
export const autoPaint=c=>finish(c,.438,.259,1)
export const metal=finish(0xacaeb1,.887,.243),chrome=finish(0xdee0e1,.934,.146),rubber=finish(0x17181a,.013,.81)
export const black=finish(0x11161b,.31,.387),carbon=finish(0x272b2e,.44,.341),grille=finish(0x090d10,.24,.631),edge=finish(0x101418,.52,.22)
export const glass=finish(0x101e27,.43,.091,1),mirror=finish(0x8aa9b7,.76,.089,.93)
export const lens=finish(0x89100c,.32,.194,.94),cream=finish(0xf3deb0,.081,.47)
export const whiteLamp=lit(0xf9fff6),redLamp=lit(0xff3224),orangeLamp=lit(0xff8e32),blueLamp=lit(0x55e9ff)
export const V=(a)=>new T.Vector3(...a)
export function strip(p,rows,mat,reverse=false){
 const verts=[],uv=[],ix=[],W=rows[0].length
 for(let i=0;i<rows.length;i++){
  const r=rows[i]
  for(let j=0;j<W;j++){
   verts.push(...r[j]);uv.push(j/(W-1),i/(rows.length-1))
   if(i*j!==0){
    const m=i*W+j
    if(reverse)ix.push(m-W-1,m-W,m-1,m-W,m,m-1)
    else ix.push(m-W-1,m-1,m-W,m-W,m-1,m)
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(ix);geo.computeVertexNormals()
 return put(p,geo,mat,0,0,0)
}
export function patch(p,A,B,C,D,m){return strip(p,[[A,B],[D,C]],m)}
export function face(p,points,m,base=0){
 const ix=[]
 for(let i=1;i<points.length-1;i++)ix.push(base,(base+i)%points.length,(base+i+1)%points.length)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3))
 g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(points.length*2),2))
 g.setIndex(ix);g.computeVertexNormals()
 return put(p,g,m,0,0,0)
}
export function cable(p,list,r,t,smooth=false,closed=false,segments=7){
 if(list.length===2&&!closed)return tube(p,...list,r,t)
 const pts=list.map(u=>vec(...u))
 let curve
 if(smooth)curve=new T.CatmullRomCurve3(pts,closed,'centripetal')
 else {
  curve=new T.CurvePath()
  for(let j=1;j<pts.length;j++)curve.add(new T.LineCurve3(pts[j-1],pts[j]))
  if(closed)curve.add(new T.LineCurve3(pts[pts.length-1],pts[0]))
 }
 if(!smooth){
  let last
  for(let j=0;j<list.length-1+(closed?1:0);j++)last=tube(p,list[j],list[(j+1)%list.length],r,t)
  return last
 }
 return put(p,new T.TubeGeometry(curve,Math.max(9,pts.length*3),r,segments,closed),t,0,0,0)
}
export function loop(p,center,sx,sy,r,c,rx=0,ry=0){
 const rot=new T.Euler(rx,ry,0,'YXZ'),C=V(center)
 const row=Array.from({length:24},(_,i)=>vec(Math.cos(i*TAU/24)*sx,Math.sin(i*TAU/24)*sy,0).applyEuler(rot).add(C).toArray())
 return cable(p,row,r,c,true,true)
}
export function arc(n,f){return Array.from({length:n+1},(_,i)=>f(i/n,i))}
export function spline(keys){
 // Monotone cubic Hermite interpolation keeps highlights continuous without a bulge at extrema.
 let slopes=[]
 for(let i=0;i<keys.length;i++){
  let a=keys[Math.max(0,i-1)],b=keys[i],c=keys[Math.min(i+1,keys.length-1)]
  slopes.push(b.map((v,j)=>{
   const l=(v-a[j])/(b[0]-a[0]),r=(c[j]-v)/(c[0]-b[0])
   if(!i)return r
   if(i===keys.length-1)return l
   return l*r<=0?0:(2*l*r)/(l+r)
  }))
 }
 return x=>{
  let i=0
  while(i<keys.length-2&&keys[i+1][0]<x)i++
  let a=keys[i],b=keys[i+1],d=b[0]-a[0],t=clamp((x-a[0])/d,0,1)
  return a.map((v,j)=>mix(v,b[j],t*t*(3-2*t))+d*t*(1-t)*((1-t)*slopes[i][j]-t*slopes[i+1][j]))
 }
}
function combine(parts){
 let nv=0,ni=0
 for(const g of parts){nv+=g.attributes.position.count;ni+=g.index.count}
 const merged=new T.BufferGeometry(),ix=nv>65535?new Uint32Array(ni):new Uint16Array(ni)
 for(const [name,width] of [['position',3],['normal',3],['uv',2]]){
  let data=new Float32Array(nv*width),cursor=0
  for(const g of parts){data.set(g.attributes[name].array,cursor);cursor+=g.attributes[name].count*width}
  merged.setAttribute(name,new T.BufferAttribute(data,width))
 }
 let base=0,p=0
 for(const g of parts){
  for(const i of g.index.array)ix[p++]=base+i
  base+=g.attributes.position.count
 }
 merged.setIndex(new T.BufferAttribute(ix,1));return merged
}
export function mergeParts(root){
 // Collapse static geometry by material in one rigid coordinate frame. Wheels, lights
 // and other moving pieces are batched separately to keep independent animation.
 root.updateWorldMatrix(true,true)
 const inv=root.matrixWorld.clone().invert(),groups=new Map()
 root.traverse(m=>{
  if(!m.isMesh||Array.isArray(m.material)||m.material.transparent)return
  if(!groups.has(m.material))groups.set(m.material,[])
  groups.get(m.material).push(m)
 })
 for(let [mat,meshes] of groups){
  if(meshes.length<2)continue
  let parts=[]
  for(let m of meshes){
   const geo=m.geometry.clone()
   if(!geo.index)geo.setIndex(Array.from({length:geo.attributes.position.count},(_,i)=>i))
   if(!geo.attributes.uv)geo.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(geo.attributes.position.count*2),2))
   if(!geo.attributes.normal)geo.computeVertexNormals()
   for(let n of Object.keys(geo.attributes))if(!['normal','position','uv'].includes(n))geo.deleteAttribute(n)
   geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,m.matrixWorld))
   parts.push(geo)
  }
  const combined=combine(parts)
  if(combined){
   for(let m of meshes)m.removeFromParent()
   const out=new T.Mesh(combined,mat);root.add(out)
  }
  for(let g of parts)g.dispose()
 }
 // Empty transform nodes have no animation once their geometry has been merged.
 function prune(group){
  for(let i=group.children.length-1;i>=0;i--){
   const child=group.children[i]
   if(!child.isGroup)continue
   prune(child);if(!child.children.length)group.remove(child)
  }
 }
 prune(root)
 return root
}
export function plate(p,x,y,z,w,id,rear=true){
 const holder=group(p,x,y,z)
 holder.rotation.y=rear?0:PI
 cube(holder,0,0,0,w+.033,w*.287,.043,black,.012)
 tag(holder,0,0,.023,w,w*.237,'粤 A · '+id,'#e4f7ff','#134585')
 return holder
}
export function pipe(p,x,y,z,r,m=chrome){
 const h=group(p,x,y,z)
 drum(h,0,0,0,r,.164,m,'z')
 drum(h,0,0,.083,r*.843,.009,grille,'z')
 hoop(h,0,0,.087,.894*r,.076*r,m,'z')
 return h
}
const holeDisc=new T.CircleGeometry(.005,7)
export function wheel(parent,s,R,W,id,count,split,trim,spare=false){
 const rotate=group(parent),low=id==='g63',saloon=id==='rolls'
 const rad=R*(low?.647:saloon?.703:.744)
 const side=W*.5,hold=rad/R
 // Tire revolved around X with grooved tread, a rounded shoulder and raised sidewalls.
 const rim=finish(id==='porsche'||saloon?0xb9b9b6:id==='g63'?0x494746:0x707174,.861,.221)
 const profile=[[-.98,hold],[-1.045,hold+.086],[-1.051,.874],[-.978,.944],[-.932,.982],[-.821,.998]]
 for(let j=-2;j<=2;j++)profile.push([j*.295-.046,1],[j*.295-.027,.982],[j*.295+.026,.982],[j*.295+.049,1])
 profile.push([.821,.999],[.936,.977],[.987,.938],[1.058,.856],[1.046,hold+.06],[1,hold])
 strip(rotate,arc(48,t=>profile.map(([x,r])=>[x*side,R*r*Math.cos(TAU*t),R*r*Math.sin(TAU*t)])),rubber)
 drum(rotate,0,0,0,rad*.983,W*.784,grille,'x')
 hoop(rotate,side*.967*s,0,0,rad,.012,rim)
 hoop(rotate,side*1.049*s,0,0,rad+.021,.0031,0x2b2c2c)
 hoop(rotate,side*1.048*s,0,0,rad+.033,.0025,black)
 drum(rotate,side*.812*s,0,0,rad*.833,.031,metal,'x')
 drum(rotate,side*.902*s,0,0,rad*.45,.019,carbon,'x')
 for(let i=0;i<27;i++){
  const a=i*TAU/27,dist=rad*(i%2?.701:.64)
  const hole=put(rotate,holeDisc,grille,side*.817*s+.017*s,dist*Math.sin(a),dist*Math.cos(a))
  hole.rotation.y=s*PI*.5
 }
 if(!spare){
  const brake=finish(['porsche','ferrari'].includes(id)?0xf8b020:id==='lambo'?0xeb6c22:0xd32924,.21,.3)
  cube(parent,s*side*.893,.012,-rad*.71,.053,rad*.812,rad*.267,brake,.016)
 }
 for(let i=0;i<count;i++){
  let a=i*TAU/count,arm=group(rotate,0,0,0)
  arm.rotation.x=a
  const slim=low?.021:saloon?.042:split?.023:.031
  for(let k of split?both:[0]){
   const from=[s*side*1.021,rad*.199,k*.013]
   const mid=[s*side*.99,rad*.618,k*(id==='lambo'?.017:.026)]
   const end=[s*side*1.033,rad*.997,k*(id==='lambo'?.067:.037)]
   const wide=saloon?slim*1.22:slim
   const border=(arr,h)=>[arr[0],arr[1],arr[2]+h]
   const surface=[[border(from,-wide*.37),border(from,wide*.37)],[border(mid,-wide*.497),border(mid,wide*.497)],[border(end,-wide*.59),border(end,wide*.59)]]
   if(!split&&id==='tesla')surface[2][0][2]-=.101
   strip(arm,surface,rim)
   tube(arm,from,mid,.0083,rim);tube(arm,mid,end,.0094,rim)
  }
 }
 drum(rotate,side*s,0,0,.068,.071,rim,'x')
 drum(rotate,(side+.041)*s,0,0,.038,.016,id==='ferrari'?0xf3bf3c:black,'x')
 for(let j=0;j<5;j++)drum(rotate,(side+.04)*s,.051*Math.cos(j*TAU/5),.051*Math.sin(j*TAU/5),.007,.012,chrome,'x')
 if(id==='lambo'||id==='bugatti')hoop(rotate,s*side*1.033,0,0,rad*.976,.0048,trim)
 if(saloon)hoop(rotate,s*side*1.046,0,0,rad+.034,.006,0xe5e2d8)
 mergeParts(rotate)
 return rotate
}

