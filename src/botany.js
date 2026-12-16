import * as T from 'three'
import packed from '../assets/botany.dat'
import {meshes,limits} from '../assets/botany.json'
export {limits}
const src=Uint8Array.from(atob(packed),c=>c.charCodeAt(0))
const view=new DataView(src.buffer)
const templates=new Map()
export function botanical(key){
 if(templates.has(key))return templates.get(key)
 const {offset,count,length,tile}=meshes[key]
 const xyz=new Float32Array(count*3),normal=new Int8Array(count*3),uv=new Float32Array(count*2)
 const ix=new Uint16Array(view.buffer,offset+count*14,length)
 for(let i=0;i<count;i++){
  let j=offset+14*i
  for(let a=0;a<3;a++){
   xyz[3*i+a]=view.getInt16(j+2*a,true)/6000
   normal[3*i+a]=view.getInt8(j+6+a)
  }
  const u=view.getInt16(j+10,true)/8192,v=1-view.getInt16(j+12,true)/8192
  uv[i*2]=tile<0?u:((tile%2)+Math.min(1,Math.max(0,u)))*.5
  uv[i*2+1]=tile<0?v:(1-Math.floor(tile/2)+Math.min(1,Math.max(0,v)))*.5
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(xyz,3))
 g.setAttribute('normal',new T.BufferAttribute(normal,3,true))
 g.setAttribute('uv',new T.BufferAttribute(uv,2))
 g.setIndex(new T.BufferAttribute(ix,1))
 g.computeBoundingBox();g.computeBoundingSphere()
 templates.set(key,g)
 return g
}
export function isBotanical(key){return !!meshes[key]}
export function crown(id,layered=true){
 const {scale,center}=limits[id]
 const positions=[],normals=[],uv=[],axes=[],indices=[]
 for(let a=0;a<3;a++){
  const D=[2,0,1][a],U=[0,2,0][a],V=[1,1,2][a]
  for(let q=0;q<(layered?4:1);q++){
   const tile=id*16+(layered?a*4+q:12+a),dx=tile%8,dy=3-Math.floor(tile/8)
   const depth=layered?(.25*q-.375):0
   const subdivisions=layered?5:2
   const start=positions.length/3
   for(let iy=0;iy<=subdivisions;iy++)for(let ix=0;ix<=subdivisions;ix++){
    const x=ix/subdivisions,y=iy/subdivisions
    const local=[0,0,0]
    local[U]=x-.5;local[V]=y-.5;local[D]=depth
    const position=local.map((s,i)=>s*scale+center[i])
    positions.push(...position)
    local[1]+=(layered?-.056:-.096)
    local[D]+=.004
    normals.push(...local);axes.push(D===0?1:0,D===1?1:0,D===2?1:0)
    uv.push((dx+.0035+.993*x)/8,(dy+.0035+.993*y)/4)
    if(ix&&iy){
     let end=start+iy*(subdivisions+1)+ix
     indices.push(end-2-subdivisions,end-1-subdivisions,end,end-2-subdivisions,end,end-1)
    }
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 g.setAttribute('sliceAxis',new T.Float32BufferAttribute(axes,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(indices);return g
}

