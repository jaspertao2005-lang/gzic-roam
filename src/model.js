import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {PI,TAU,clamp,mix,floorY,land,deckAt} from './plan.js'
import {canvas} from './geometry.js'

// Local coordinates for all vehicles: nose at -Z, starboard to +X.
const vec=(...a)=>new T.Vector3(...a), up=vec(0,1,0), both=[-1,1]
const mats=new Map(),shapes=new Map()
const graphite=0x202c33,night=0x132231,teal=0x087e79,orange=0xff742d,ivory=0xf4f3e8,steel=0x899a9e
function material(c){
 if(c?.isMaterial)return c
 if(!mats.has(c))mats.set(c,new T.MeshPhongMaterial({color:c,shininess:32,specular:0x242830,side:T.DoubleSide}))
 return mats.get(c)
}
const lit=c=>new T.MeshBasicMaterial({color:c,side:T.DoubleSide})
function group(parent,x=0,y=0,z=0){
 const f=new T.Group();parent.add(f);f.position.set(x,y,z);return f
}
function put(p,g,m,x,y,z){
 const mesh=new T.Mesh(g,material(m));mesh.position.set(x,y,z);p.add(mesh);return mesh
}
function geom(key,f){if(!shapes.has(key))shapes.set(key,f());return shapes.get(key)}
function cube(p,x,y,z,w,h,d,c,r=0){
 const geo=r?geom([w,h,d,r].join(':'),()=>new RoundedBoxGeometry(w,h,d,2,r)):geom('cub',()=>new T.BoxGeometry())
 const m=put(p,geo,c,x,y,z)
 if(!r)m.scale.set(w,h,d)
 return m
}
function ball(p,x,y,z,w,h,d,c){
 const m=put(p,geom('orb',()=>new T.SphereGeometry(1,20,14)),c,x,y,z)
 m.scale.set(w,h,d);return m
}
function drum(p,x,y,z,r,h,c,axis='y',r2=r){
 const m=put(p,geom('drum'+r2/r,()=>new T.CylinderGeometry(r2/r,1,1,24)),c,x,y,z)
 m.scale.set(r,h,r)
 if(axis==='z')m.rotation.x=PI/2
 if(axis==='x')m.rotation.z=PI/2
 return m
}
function hoop(p,x,y,z,r,rr,c,axis='x'){
 const m=put(p,geom('hoop'+r+'/'+rr,()=>new T.TorusGeometry(r,rr,9,40)),c,x,y,z)
 if(axis==='x')m.rotation.y=PI*.5
 if(axis==='y')m.rotation.x=PI*.5
 return m
}
function stretch(m,a,b,r){
 const d=vec(...b).sub(vec(...a))
 m.scale.set(r,d.length()||.001,r);m.position.set(...a).addScaledVector(d,.5)
 m.quaternion.setFromUnitVectors(up,d.normalize())
 return m
}
function tube(p,a,b,r,c){
 return stretch(put(p,geom('tube',()=>new T.CylinderGeometry(1,1,1,12)),c,0,0,0),a,b,r)
}
function hull(p,rows,c,sides=14){
 // Each longitudinal station specifies z, centre height, half-width and half-height.
 const points=[],index=[]
 for(let i=0;i<rows.length;i++)for(let j=0;j<sides;j++){
  const [z,y,w,h]=rows[i],a=TAU*j/sides
  points.push(w*Math.sin(a),y+h*Math.cos(a),z)
  if(i>0){
   const a=i*sides+j,b=i*sides+(j+1)%sides
   index.push(a-sides,b-sides,a,b-sides,b,a)
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(index);g.computeVertexNormals()
 return put(p,g,c,0,0,0)
}
function slab(p,points,c,depth=.09){
 const g=new T.BufferGeometry(),pos=points.concat(points.map(([x,y,z])=>[x,y-depth,z])).flat()
 const n=points.length,idx=[]
 for(let j=2;j<n;j++)idx.push(0,j,j-1,n,n+j-1,n+j)
 for(let j=0;j<n;j++){const k=(j+1)%n;idx.push(j,k,j+n,j+n,k,k+n)}
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals()
 return put(p,g,c,0,0,0)
}
function tag(p,x,y,z,w,h,text,color='#fff',bg='#134846',a=0){
 const el=canvas(512,128),g=el.getContext('2d')
 if(bg){g.fillStyle=bg;g.fillRect(0,0,512,128)}
 g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.font='800 88px Arial';g.fillText(text,256,68,483)
 const tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const m=put(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.19}),x,y,z)
 m.rotation.y=a;return m
}
function plume(p,x,y,z,r,axis='z'){
 const g=group(p,x,y,z)
 if(axis==='y')g.rotation.x=PI/2
 for(let i=0;i<3;i++){
  const m=new T.MeshBasicMaterial({color:[0x1acdef,0x50f5ff,0xb7ffff][i],opacity:[.18,.52,.8][i],transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  const shape=new T.ConeGeometry(r*(1-i*.22),1-i*.25,20)
  const part=put(g,shape,m,0,0,.5-i*.125);part.rotation.x=PI/2
 }
 return g
}
function shapeFin(pts,w){
 const s=new T.Shape(pts.map(([z,y])=>new T.Vector2(-z,y)))
 const g=new T.ExtrudeGeometry(s,{depth:w,bevelEnabled:false})
 g.translate(0,0,-w/2);g.rotateY(PI/2);return g
}



export {vec,both,graphite,night,teal,orange,ivory,steel,material,lit,group,put,geom,cube,ball,drum,hoop,stretch,tube,hull,slab,tag,plume,shapeFin}

