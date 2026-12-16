import {gridBuffer} from './staticWorld.js'
import * as T from 'three'
import {PI,TAU,clamp,mix,len,lights,land,block} from './plan.js'

// Material codes shared with the campus shader. A tile uses one draw per primitive.
export const P={plain:0,brick:1,glass:2,grass:3,pave:4,road:5,tile:6,wood:7,
  lamp:8,window:9,blade:10,stone:11,metal:12,leaves:13,curtain:14,asphalt:15,
  warm:16,city:17,trunk:18,plank:19,track:20,field:21,darkGlass:22,waterline:23,
  tower:24,slate:25,rib:26,screen:27,frost:28}
export const C={brick:0xbc6850,brick2:0xac5943,brick3:0xcb7c61,white:0xf8f5eb,roof:0x337d6d,
  copper:0xb26548,dark:0x25313a,metal:0x42494c,wood:0x996445,glass:0x497080,
  stone:0xdad8cb,chalk:0xf4f0df,road:0x535b65,grass:0x8bad51,warm:0xffd693}
const v=(x,y,z)=>new T.Vector3(x,y,z),vec=a=>new T.Vector3(...a)
export function color(c,br=1){
 return (clamp(Math.round(((c>>16)&255)*br),0,255)<<16)|(clamp(Math.round(((c>>8)&255)*br),0,255)<<8)|clamp(Math.round((c&255)*br),0,255)
}
export function rgb(c){return [(c>>16)&255,(c>>8)&255,c&255]}
export function canvas(w,h=w){
 const el=document.createElement('canvas');el.width=w;el.height=h;return el
}
function canvasTex(el,repeat=false){
 const t=new T.CanvasTexture(el);t.anisotropy=4
 if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping
 return t
}
const instances=new Map(), batches=new Map(), markers=[], halos=[]
const primitives={}
let tileSize=182
const keyOf=(x,z,k)=>{
 const span=k==='box'?112:k==='taper'?127:tileSize
 return k+'#'+Math.floor(x/span)+'/'+Math.floor(z/span)
}
const tmpMatrix=new T.Matrix4(),tmpQ=new T.Quaternion(),Y=v(0,1,0)
function storeInstance(k,m,c,p){
 const e=m.elements,key=keyOf(e[12],e[14],k)
 let ar=instances.get(key)
 if(!ar){ar={k,transforms:[],colors:[]};instances.set(key,ar)}
 ar.transforms.push(...e);ar.colors.push((c>>16)&255,(c>>8)&255,c&255,p)
}
export function primitive(k,x,y,z,w,h,d,c,p=0,rot=0){
 const m=tmpMatrix
 if(typeof rot==='number')m.makeRotationY(rot)
 else m.makeRotationFromQuaternion(rot)
 m.scale(v(w,h,d)).setPosition(x,y,z)
 storeInstance(k,m,c,p)
}
export const box=(x,y,z,w,h,d,c,p=0,rot=0)=>primitive('box',x,y,z,w,h,d,c,p,rot)
export const cyl=(x,y,z,r,h,c,p=0,rot=0,k='cyl')=>primitive(k,x,y,z,r,h,r,c,p,rot)
export const rock=(x,y,z,w,h,d,c,p=0,a=0)=>primitive('rock',x,y,z,w,h,d,c,p,a)
export const ellipsoid=(x,y,z,w,h,d,c,p=0,a=0)=>primitive('oval',x,y,z,w,h,d,c,p,a)
export function beam(a,b,w,d,c,p=0,k='box'){
 const bv=vec(b),av=vec(a),dir=bv.clone().sub(av),l=dir.length()
 if(l<.00001)return
 tmpQ.setFromUnitVectors(Y,dir.multiplyScalar(1/l))
 primitive(k,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,l,d,c,p,tmpQ)
}
export const rod=(a,b,r,c,p=0,k='pole')=>beam(a,b,r,r,c,p,k)
export function plank(a,b,w,h,c,p=0){
 const dir=vec(b).sub(vec(a)),l=dir.length()
 if(l<.00001)return
 dir.normalize()
 const r=v(0,1,0).cross(dir).normalize(),up=dir.clone().cross(r)
 tmpMatrix.makeBasis(r.multiplyScalar(w),up.multiplyScalar(h),dir.multiplyScalar(l)).setPosition(...mid(a,b))
 storeInstance('box',tmpMatrix,c,p)
}
export const mid=(a,b,t=.5)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]
export const offset=(a,x,y,z)=>[a[0]+x,a[1]+y,a[2]+z]
export const point=(x,z,y=.05)=>[x,land(x,z)+y,z]
export function customBatch(x,z,id='mesh'){
 const key=keyOf(x,z,id)
 if(!batches.has(key))batches.set(key,{id,pos:[],norm:[],paint:[],uv:[],indices:[]})
 return batches.get(key)
}
export function surface(points,c,p=0,n=null,id='mesh',uv=null){
 const a=customBatch(points[0][0],points[0][2],id),i=a.pos.length/3
 if(!n){
  const A=points[0],B=points[1],D=points[2]
  const normal=vec(B).sub(vec(A)).cross(vec(D).sub(vec(A))).normalize()
  n=[normal.x,normal.y,normal.z]
 }
 for(let j=0;j<points.length;j++){
  const pt=points[j],co=typeof c==='number'?c:c[j],nn=typeof n[0]==='number'?n:n[j]
  a.pos.push(...pt);a.norm.push(...nn)
  a.paint.push((co>>16)&255,(co>>8)&255,co&255,p)
  if(uv)a.uv.push(...uv[j])
 }
 for(let j=2;j<points.length;j++)a.indices.push(i,i+j-1,i+j)
}
export const quad=(a,b,c,d,paint,p=0,n=null)=>surface([a,b,c,d],paint,p,n)
export const flat=(a,b,c,d,paint,p=0)=>surface([a,b,c,d],paint,p,[0,1,0])
export function rect(x,y,z,w,d,c,p=0,a=0){
 const co=Math.cos(a),si=Math.sin(a),pt=(u,v)=>[x+u*co+v*si,y,z-u*si+v*co]
 flat(pt(-w/2,-d/2),pt(-w/2,d/2),pt(w/2,d/2),pt(w/2,-d/2),c,p)
}
export function ribbon(pts,width,c,p=0){
 for(let i=1;i<pts.length;i++)plank(pts[i-1],pts[i],width,.026,c,p)
}
export function ring(x,y,z,r,w,c,p=0,n=60,start=0,end=TAU,sz=1){
 const pt=(t,R)=>[x+R*Math.cos(t),y,z+R*sz*Math.sin(t)]
 for(let i=0;i<n;i++){
  const a=mix(start,end,i/n),b=mix(start,end,(i+1)/n)
  flat(pt(a,r),pt(a,r+w),pt(b,r+w),pt(b,r),c,p)
 }
}
export function facePanel(x,y,z,w,h,a,c,p=0){
 const dx=Math.cos(a)*w/2,dz=-Math.sin(a)*w/2
 quad([x-dx,y-h/2,z-dz],[x+dx,y-h/2,z+dz],[x+dx,y+h/2,z+dz],[x-dx,y+h/2,z-dz],c,p,[Math.sin(a),0,Math.cos(a)])
}
export function registerPrimitive(k,g){primitives[k]=g}
export function shape(pts,holes,depth,x,y,z,c,p=0,angle=0){
 const path=(s,points)=>{s.moveTo(...points[0]);for(let i=1;i<points.length;i++)s.lineTo(...points[i]);s.closePath();return s}
 const sh=path(new T.Shape(),pts)
 for(let hole of holes)sh.holes.push(path(new T.Path(),hole))
 const geo=new T.ExtrudeGeometry(sh,{depth,bevelEnabled:false,steps:1})
 geo.translate(0,0,-depth*.5);geo.rotateY(angle);geo.translate(x,y,z)
 const ar=customBatch(x,z), i=ar.pos.length/3
 const coords=geo.attributes.position.array,norms=geo.attributes.normal.array
 for(let k=0;k<coords.length;k+=3){
  ar.pos.push(coords[k],coords[k+1],coords[k+2]);ar.norm.push(norms[k],norms[k+1],norms[k+2])
  ar.paint.push(...rgb(c),p);ar.indices.push(i+k/3)
 }
 geo.dispose()
}
export function sign(x,y,z,w,h,text,angle=0,ink='#fffaf0',bg='',family='',special=null){
 markers.push({x,y,z,w,h,text,angle,ink,bg,family,special})
}
export function glow(x,y,z,r=1,c=0xffd198){
 halos.push([x,y,z,r,c])
}
export const AO_SIZE=2048
const oc=canvas(AO_SIZE),gc=oc.getContext('2d')
gc.fillStyle='#ff0000';gc.fillRect(0,0,AO_SIZE,AO_SIZE)
gc.setTransform(AO_SIZE/1536,0,0,AO_SIZE/1536,AO_SIZE*960/1536,AO_SIZE*768/1536)
export function shade(x,z,rx,rz,strength=.48,rot=0){
 gc.save();gc.translate(x,z);gc.rotate(-rot);gc.scale(rx,rz)
 const g=gc.createRadialGradient(0,0,0,0,0,1)
 g.addColorStop(0,'rgba(0,0,0,'+strength+')');g.addColorStop(.5,'rgba(0,0,0,'+strength*.57+')');g.addColorStop(1,'rgba(0,0,0,0)')
 gc.fillStyle=g;gc.fillRect(-1,-1,2,2);gc.restore()
}
export function footprint(x,z,w,d,h,angle=0,base=-2,map=true){
 block(x,z,w,d,h,base,angle,map)
 gc.save();gc.translate(x,z);gc.rotate(-angle);gc.fillStyle='rgba(0,0,0,.068)'
 for(let r=.5;r<=6;r+=.57)gc.fillRect(-w/2-r,-d/2-r,w+2*r,d+2*r)
 gc.restore()
}
export function pool(x,z,r=10,strength=.95){
 lights.push([x,z,r,strength])
}
export function lightMap(){
 gc.globalCompositeOperation='lighter'
 for(let [x,z,r,s] of lights){
  const g=gc.createRadialGradient(x,z,0,x,z,r)
  g.addColorStop(0,'rgba(0,255,0,'+s+')');g.addColorStop(.33,'rgba(0,255,0,'+s*.68+')');g.addColorStop(1,'rgba(0,255,0,0)')
  gc.fillStyle=g;gc.fillRect(x-r,z-r,r*2,r*2)
 }
 return canvasTex(oc)
}
function signAtlas(){
 const el=canvas(4096,2048),ctx=el.getContext('2d'),unique=new Map()
 let px=2,py=2,row=0
 for(let m of markers){
  const {x,y,z,w,h,text,angle,ink,bg,special}=m
  let key=text+'|'+ink+'|'+bg+'|'+m.family
  let cell=unique.get(key)
  if(!cell){
   const H=m.special?192:Math.min(116,Math.round(460*h/w)),W=Math.min(640,Math.round(w/h*H))
   if(px+W+4>4096){px=2;py+=row+6;row=0}
   if(py+H>=2048){console.warn('Sign atlas full',text);continue}
   ctx.save();ctx.translate(px,py)
   if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,W,H)}
   if(special)special(ctx,W,H)
   else{
    ctx.fillStyle=ink;ctx.font=(m.family||'bold')+' '+(H*.87)+'px "Microsoft YaHei UI","Microsoft YaHei",Arial,sans-serif'
    ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillText(text,W/2,H*.52,W*.97)
   }
   ctx.restore()
   cell=[px/4096,1-(py+H)/2048,(px+W)/4096,1-py/2048]
   unique.set(key,cell);px+=W+5;row=Math.max(H,row)
  }
  const [u,v,U,V]=cell,dx=Math.cos(angle)*w/2,dz=-Math.sin(angle)*w/2
  surface([[x-dx,y-h/2,z-dz],[x+dx,y-h/2,z+dz],[x+dx,y+h/2,z+dz],[x-dx,y+h/2,z-dz]],0xffffff,0,[Math.sin(angle),0,Math.cos(angle)],'sign',[[u,v],[U,v],[U,V],[u,V]])
 }
 return canvasTex(el)
}
export function bake(scene,mat){
 primitives.box=new T.BoxGeometry(1,1,1)
 primitives.cyl=new T.CylinderGeometry(1,1,1,16)
 primitives.pole=new T.CylinderGeometry(1,1,1,6)
 primitives.taper=new T.CylinderGeometry(.55,1,1,6,1,true)
 primitives.rock=new T.DodecahedronGeometry(1,0)
 primitives.oval=new T.SphereGeometry(1,9,6)
 primitives.cone=new T.ConeGeometry(1,1,9)
 primitives.round=new T.CylinderGeometry(1,1,1,56)
 mat.uniforms.uAtlas.value=signAtlas()
 mat.uniforms.uMap.value=lightMap()
 let counts={instances:0,tiles:0,triangles:0}
 for(let [id,a] of batches){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(a.pos,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(a.norm,3))
  if(a.uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(a.uv,2))
  g.setAttribute('paint',new T.Uint8BufferAttribute(a.paint,4,true))
  g.setIndex(a.indices);g.computeBoundingSphere()
  const m=new T.Mesh(g,mat[a.id]||mat.mesh)
  m.name=id;m.matrixAutoUpdate=false
  m.userData.surface=a.id
  scene.add(m);counts.tiles++;counts.triangles+=a.indices.length/3
 }
 for(let [id,obj] of instances){
  const {k,transforms,colors}=obj,n=colors.length/4,g=primitives[k].clone()
  const {data,paint,counts:prefix}=gridBuffer(obj)
  g.setAttribute('paint',new T.InstancedBufferAttribute(paint,4,true))
  const leaf=k.startsWith('tree')
  const m=new T.InstancedMesh(g,leaf?mat.leaf:mat.mesh,n)
  m.instanceMatrix.array.set(data);m.userData.counts=prefix
  m.name=id;m.matrixAutoUpdate=false;m.userData.surface=leaf?'leaf':k;scene.add(m)
  counts.instances+=n;counts.tiles++;counts.triangles+=n*(g.index?g.index.count:g.attributes.position.count)/3
 }
 if(halos.length){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(halos.flatMap(e=>e.slice(0,3)),3))
  g.setAttribute('paint',new T.Float32BufferAttribute(halos.flatMap(e=>[...rgb(e[4]).map(k=>k/255),e[3]]),4))
  const h=new T.Points(g,mat.halo);h.name='campus lights';h.userData.surface='halo';h.renderOrder=6;scene.add(h)
 }
 instances.clear();batches.clear()
 return counts
}

