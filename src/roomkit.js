import * as T from 'three'
import {botanical,crown,isBotanical} from './botany.js'
import {PI,TAU,clamp,len} from './plan.js'
import {canvas, color} from './geometry.js'
import {bakeRoom} from './interiorBatches.js'

export const F={matte:0,wood:1,tile:2,onyx:3,stone:4,light:5,cloth:6,metal:7,books:8,slats:9,grass:10,ribs:11,pool:12,marble:13,gloss:14,display:15,glass:16,leaf:17,bronze:18,skylight:19,bark:20,canopy:21,fern:22,paint:23,autoGlass:24,ceiling:25}
export const palette={black:0x242829,cream:0xf4efe2,white:0xfffdf9,pewter:0x828e93,walnut:0x96592d,oak:0xd8aa78,ash:0xeecfa4,stone:0xd6d2c8,teal:0x176161}
export const both=[-1,1]
export const printColor=c=>typeof c==='string'?c:'#'+c.toString(16).padStart(6,'0')
const V=(...a)=>new T.Vector3(...a)
const dir=V(0,1,0),yAxis=V(0,1,0)
const sub=(a,b)=>V(...a).sub(V(...b))
function texture(el){
 const t=new T.CanvasTexture(el)
 t.anisotropy=4
 return t
}
export function randomizer(seed=7){
 return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
}
let bindings
function books(){
 if(bindings)return bindings
 const el=canvas(2048,1024),ctx=el.getContext('2d'),rand=randomizer(357)
 const inks=['212c39','404967','43575f','17575b','93282a','6e4444','d7cdb7','f2f2dd','f0e5cf','5b654b','c58d67','f7e7c1','e8d698','e4dcd0','e6c599','6e8d8a','214471','a45f4e','db7034','376b96']
 ctx.fillStyle='#3e3024';ctx.fillRect(0,0,2048,1024)
 for(let j=0;j<6;j++){
  const h=1024/6,y=(j+1)*h-8
  let accent,uniform
  for(let u=0;u<2048;){
   if(!accent||rand()<.18){
    accent=Math.floor(rand()*inks.length)
    uniform=.61+rand()*.31
   }
   const index=rand()<.7?accent:Math.floor(rand()*inks.length)
   const W=8+rand()*14,H=h*clamp(uniform+rand()*.141-.07,.54,.934)
   ctx.fillStyle='#'+inks[index];ctx.fillRect(u,y-H,W-1,H)
   ctx.fillStyle='#ffffff59';ctx.fillRect(u+.6,y-H+1,1.3,H-1)
   ctx.fillStyle='#00000057';ctx.fillRect(u+W-2.8,y-H+1,2.5,H-1)
   ctx.fillStyle=['#fffbd9','#f2c079','#dad8bd','#533f2d'][Math.floor(rand()*4)]
   if(rand()<.25)ctx.fillRect(u+1,y-H+5,W-4,3)
   for(let m=0;m<6;m++)ctx.fillRect(u+W*.23,y-H+10+m*6,W*.23+rand()*W*.31,2.4)
   ctx.fillStyle=rand()<.84?'#eceade':'#fbad60';ctx.fillRect(u+1,y-27,W-3,17)
   ctx.fillStyle='#373635';ctx.fillRect(u+1,y-23,W-4,1.6)
   ctx.fillRect(u+2,y-18,W-6,1.1)
   u+=W
   if(rand()<.047)u+=rand()*37
  }
  const shade=ctx.createLinearGradient(0,y-h,0,y)
  shade.addColorStop(0,'rgba(30,20,12,.83)');shade.addColorStop(.43,'rgba(42,24,8,0)');shade.addColorStop(.91,'rgba(42,24,8,0)');shade.addColorStop(1,'rgba(42,24,8,.33)')
  ctx.fillStyle=shade;ctx.fillRect(0,y-h,2048,h)
  ctx.fillStyle='#a98561';ctx.fillRect(0,y,2048,8.9)
  ctx.fillStyle='#dfc09d';ctx.fillRect(0,y,2048,2.7)
 }
 bindings=texture(el);bindings.wrapS=T.RepeatWrapping
 return bindings
}
class Press{
 constructor(w=2048,h=1024){
  this.w=w;this.h=h
  this.images=new Map();this.x=1;this.y=1;this.row=0
  this.el=canvas(w,h);this.tex=texture(this.el)
 }
 register(key,ratio,draw,height=76){
  if(this.images.has(key))return this.images.get(key)
  const W=Math.min(740,Math.floor(height*ratio)),H=Math.round(W/ratio)
  if(this.x+W+5>this.w){this.x=1;this.y+=this.row+5;this.row=0}
  if(this.y+H+4>this.h){
   throw Error('室内图文图集已满 '+key)
  }
  const X=this.x,Y=this.y
  const c=this.el.getContext('2d')
  c.save();c.translate(X,Y);c.beginPath();c.rect(0,0,W,H);c.clip()
  draw(c,W,H);c.restore()
  this.row=Math.max(this.row,H);this.x+=W+5
  const data=[(X+.5)/this.w,1-(Y+H-.5)/this.h,(X+W-.5)/this.w,1-(Y+.5)/this.h]
  this.images.set(key,data)
  this.tex.needsUpdate=true
  return data
 }
}
const libraryMeshes=new Map()
export function piece(key,builder){
 if(!libraryMeshes.has(key))libraryMeshes.set(key,builder())
 return key
}
function geometry(k){
 if(libraryMeshes.has(k))return libraryMeshes.get(k)
 if(isBotanical(k))return botanical(k)
 if(k.startsWith('crown'))return crown(Number(k.at(-1)),true)
 switch(k){
  case 'pinna':{
   const p=new T.BufferGeometry()
   const xyz=[0,-1,0,-.75,-.36,-.17,0,-.36,.39,.75,-.36,-.17,-.861,.29,-.12,0,.29,.43,.861,.29,-.12,0,1,0]
   p.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   p.setAttribute('uv',new T.Float32BufferAttribute([.5,0,0,.33,.5,.33,1,.33,0,.67,.5,.67,1,.67,.5,1],2))
   p.setIndex([0,2,1,0,3,2,1,2,5,1,5,4,2,3,6,2,6,5,4,5,7,5,6,7]);p.computeVertexNormals()
   return p
  }
  case 'leaf':return new T.PlaneGeometry(1,1)
  case 'cyl':return new T.CylinderGeometry(1,1,1,14)
  case 'rod':return new T.CylinderGeometry(1,1,1,6,1,true)
  case 'taper':return new T.CylinderGeometry(.68,1,1,12)
  case 'vas':return new T.CylinderGeometry(1,.78,1,16)
  case 'hex':return new T.CylinderGeometry(1,1,1,6)
  case 'ball':return new T.SphereGeometry(1,10,6)
  case 'pebble':return new T.IcosahedronGeometry(1,0)
  case 'ring':return new T.TorusGeometry(1,.046,6,32)
  case 'art':return new T.PlaneGeometry()
  default:return new T.BoxGeometry()
 }
}
const hashCell=(x,z)=>Math.floor(x/4)*10000+Math.floor(z/4)
export class Floor{
 constructor(hall,id,y,h,w=hall.site.w,d=hall.site.d){
  this.hall=hall;this.site=hall.site;this.id=id;this.y=y;this.h=h;this.w=w;this.d=d
  this.hx=w/2;this.hz=d/2
  this.rng=randomizer(27+String(id).charCodeAt(0)*292+Math.round(w*d))
  this.root=new T.Group();this.root.name=hall.site.id+' '+id;this.root.position.y=y;hall.root.add(this.root)
  this.batches=new Map();this.reg=new Map();this.blocks=[];this.hotspots=[];this.signs=[];this.pickups=[]
  this.press=hall.press
  const res=hall.site.kind==='library'?1024:Math.max(w,d)>95?1024:512
  this.ao=canvas(res);this.ctx=this.ao.getContext('2d')
  this.ctx.fillStyle='#ff0000';this.ctx.fillRect(0,0,res,res)
  this.ctx.setTransform(res/(w+6),0,0,res/(d+6),res/2,res/2)
  const u=hall.uniforms
  this.uniforms={...u,uOcclusion:{value:texture(this.ao)},uLevel:{value:y},uBounds:{value:new T.Vector4(w/2,d/2,w+6,d+6)},uFlags:{value:V(this.site.kind==='library'&&y>4?1:0,y<1&&this.site.kind==='library'?0:1,this.site.kind==='library'?1:0)}}
  this.spawn=[0,this.hz-3,0,0]
  this.arrival=this.spawn
  this.materials={}
  hall.floors.push(this)
 }
 rand(a=0,b=1){return a+this.rng()*(b-a)}
 pick(seq){return seq[Math.floor(this.rng()*seq.length)]}
 item(k,x,y,z,w,h,d,t,f=0,a=0,art=null){
  if(f===F.glass)k='glass'
  let group=this.batches.get(k)
  if(!group){group={matrix:[],paint:[],art:[]};this.batches.set(k,group)}
  const m=new T.Matrix4()
  if(typeof a==='number')m.makeRotationY(a)
  else if(a.isQuaternion)m.makeRotationFromQuaternion(a)
  else m.makeRotationFromEuler(new T.Euler(...a,'YXZ'))
  m.scale(V(w,h,d));m.setPosition(x,y,z)
  group.matrix.push(...m.elements);group.paint.push((t>>16)/255,((t>>8)&255)/255,(t&255)/255,f)
  if(art)group.art.push(...art)
  return this
 }
 box(x,y,z,w,h,d,t,f=0,a=0){return this.item('box',x,y,z,w,h,d,t,f,a)}
 cyl(x,y,z,r,h,t,f=0,a=0,k='cyl'){return this.item(k,x,y,z,r,h,r,t,f,a)}
 ball(x,y,z,rx,ry,rz,t,f=0,a=0){return this.item('ball',x,y,z,rx,ry,rz,t,f,a)}
 beam(A,B,w,d,t,f=0,k='box'){
  const diff=sub(B,A),l=diff.length()
  if(l<.0001)return this
  let m=new T.Quaternion().setFromUnitVectors(dir,diff.normalize())
  return this.item(k,(A[0]+B[0])*.5,(A[1]+B[1])*.5,(A[2]+B[2])*.5,w,l,d,t,f,m)
 }
 rod(A,B,r,t,f=0){return this.beam(A,B,r,r,t,f,'rod')}
 panel(x,y,z,w,h,a,key,draw,bright=false,res=90){
  const uv=this.press.register(key,w/h,draw,res)
  return this.item('art',x,y,z,w,h,1,0xffffff,bright?F.display:0,a,uv)
 }
 label(x,y,z,w,h,title,a=0,ink='#f5efe5',bg='#263839',sub='',bright=false){
  let key='lbl'+title+'|'+ink+bg+sub
  this.panel(x,y,z,w,h,a,key,(c,W,H)=>{
   if(bg){c.fillStyle=printColor(bg);c.fillRect(0,0,W,H)}
   c.fillStyle=printColor(ink);c.textAlign='center';c.textBaseline='middle'
   c.font='600 '+H*(sub?.519:.679)+'px "Microsoft YaHei UI",Arial,sans-serif'
   c.fillText(title,W/2,H*(sub?.368:.512),W*.962)
   if(sub){
    c.font='500 '+H*.242+'px Arial,"Microsoft YaHei UI",sans-serif';c.fillText(sub,W/2,H*.784,W*.931)
   }
  },bright,sub?97:61)
 }
 // Positions inside an object accept a local rotation in the same convention as the site.
 at(x,z,a=0){
  const c=Math.cos(a),s=Math.sin(a)
  return (X,Y,Z)=>[x+X*c+Z*s,Y,z-X*s+Z*c]
 }
 shadow(x,z,w,d,alpha=.31,angle=0){
  const c=this.ctx;c.save();c.translate(x,z);c.rotate(-angle)
  c.fillStyle='rgba(0,0,0,'+alpha*.231+')'
  for(let i=0;i<5;i++){
   const r=i*.106
   c.fillRect(-w*.5-r,-d*.5-r,w+2*r,d+2*r)
  }
  c.restore()
 }
 pool(x,z,rx,rz,value=.72,angle=0){
  const c=this.ctx;c.save();c.translate(x,z);c.rotate(-angle);c.scale(rx,rz)
  c.globalCompositeOperation='lighter'
  const g=c.createRadialGradient(0,0,.001,0,0,1)
  g.addColorStop(0,'rgba(0,255,0,'+value+')');g.addColorStop(.45,'rgba(0,255,0,'+.49*value+')');g.addColorStop(1,'rgba(0,255,0,0)')
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
 }
 block(x,z,w,d,a=0,h=3.2,cast=.33,bottom=-.25){
  const c=Math.cos(a),s=Math.sin(a),dx=Math.abs(c*w/2)+Math.abs(s*d/2)+1,dz=Math.abs(s*w/2)+Math.abs(c*d/2)+1
  const o={x,z,w:w/2,d:d/2,c,s,h,bottom}
  this.blocks.push(o)
  for(let i=Math.floor((x-dx)/4);i<=Math.floor((x+dx)/4);i++)
   for(let j=Math.floor((z-dz)/4);j<=Math.floor((z+dz)/4);j++){
    let cell=i*10000+j;if(!this.reg.has(cell))this.reg.set(cell,[])
    this.reg.get(cell).push(o)
   }
  if(cast)this.shadow(x,z,w,d,cast,a)
  return o
 }
 hit(x,z,r=.304,y=.07,height=1.71){
  const items=this.reg.get(hashCell(x,z))
  if(!items)return null
  for(let o of items){
   if(y>o.h||y+height<o.bottom)continue
   let X=x-o.x,Z=z-o.z
   if(Math.abs(o.c*X-o.s*Z)<o.w+r&&Math.abs(o.c*Z+o.s*X)<o.d+r)return o
  }
  return null
 }
 wall(x,z,w,d,t=0xe2ddd1,f=0,h=this.h,a=0){
  this.box(x,h/2,z,w,h,d,t,f,a);this.block(x,z,w,d,a,h)
 }
 lamp(x,y,z,w,d,t=0xffebbb,glow=1,a=0){
  this.box(x,y,z,w,.034,d,t,F.light,a)
  if(glow)this.pool(x,z,Math.max(2.21,w*1.01),Math.max(2.21,d*1.01),glow*.6,a)
 }
 spot(x,z,name,tx=x,tz=z-5,note='',pitch=0,tag=''){
  this.hotspots.push({x,z,name,tx,tz,pitch,tag,note,id:this.id,place:this.site.id})
  return this
 }
 bake(){bakeRoom(this,geometry)}
 dispose(){
  for(let m of this.root.children){m.geometry?.dispose();m.dispose?.()}
  for(let m of Object.values(this.materials))m.dispose()
  this.uniforms.uOcclusion.value.dispose()
 }
}
export class Hall{
 constructor(game,site){
  this.site=site;this.game=game
  this.root=new T.Group();this.root.name=site.name
  this.root.position.set(site.x,0,site.z);this.root.rotation.y=site.angle
  this.floors=[];this.stairs=[];this.press=site.kind==='library'||site.kind==='shops'?new Press(4096,2048):new Press()
  this.uniforms={...game.u,uPaper:{value:this.press.tex},uBooks:{value:books()}}
  this.received=0
 }
 add(...args){return new Floor(this,...args)}
 get(id){return this.floors.find(f=>f.id===id)}
 bake(){for(let f of this.floors)f.bake();return this}
 dispose(){
  this.root.removeFromParent()
  for(let f of this.floors)f.dispose()
  this.press.tex.dispose();this.root.clear()
 }
}

