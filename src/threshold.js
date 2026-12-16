import * as T from 'three'
import {clamp,smooth} from './plan.js'
import {both,group,cube} from './model.js'

// One reused pair at the closest glazed entrance. Open colonnades such as
// Lingyun Street have no sliding doors. Everything shares the campus frame.
export function entranceGlass(scene){
 const root=group(scene)
 root.name='感应玻璃门'
 const frame=new T.MeshStandardMaterial({color:0x455051,roughness:.34,metalness:.675})
 const rails=new T.MeshStandardMaterial({color:0xc4b9a2,roughness:.27,metalness:.74})
 const strip=new T.MeshBasicMaterial({color:0xf1f7ea,transparent:true,opacity:.542,depthWrite:false})
 const glazing=new T.MeshStandardMaterial({color:0x80b3ba,roughness:.144,metalness:.38,transparent:true,opacity:.204,depthWrite:false,side:T.FrontSide})
 const halves=[]
 for(let s of both){
  const leaf=group(root)
  const pane=cube(leaf,0,.5,0,.988,.977,.028,glazing)
  pane.renderOrder=16
  for(let t of both){
   cube(leaf,.492*t,.5,0,.016,.988,.053,frame)
   cube(leaf,0,.5+.483*t,0,.997,.026,.057,frame)
   cube(leaf,-s*.401,.451,t*.057,.012,.237,.018,rails)
   for(let h of [.342,.56])cube(leaf,-s*.401,h,t*.028,.014,.015,.067,rails)
   cube(leaf,0,.081,t*.023,.989,.065,.013,rails)
  }
  for(let h of [.365,.376,.571])cube(leaf,0,h,0,.973,h>.5?.038:.006,.033,strip).renderOrder=18
  for(let i=-3;i<=3;i++)cube(leaf,.041*i,.523,0,.019,.031,.033,strip).renderOrder=18
  halves.push(leaf)
 }
 let active=null,f=0
 root.visible=false
 return {root,get opened(){return f},get active(){return active},step(link,p,dt){
  const d=link?.door
  root.visible=!!d&&!d.open
  if(!root.visible){active=null;f=0;return}
  if(active!==d){
   active=d
   root.position.set(d.X+.119*d.s,d.Y+.013,d.Z+.119*d.c)
   root.rotation.y=d.A
   root.scale.set(d.span,d.height-.021,1)
   f=Math.abs(link.front)<1.37?1:0
  }
  const advance=Math.abs(p.vx*d.s+p.vz*d.c)
  const distance=Math.max(0,Math.abs(link.front)-advance*.398)
  const target=(1-smooth(1.55,3.92,distance))*(1-smooth(d.span+.28,d.span+1.58,Math.abs(link.across)))
  f+=clamp(target-f,-1.18*dt,3.48*dt)
  if(Math.abs(link.front)<1.36)f=Math.max(f,1-smooth(.34,1.36,Math.abs(link.front)))
  for(let i=0;i<2;i++)halves[i].position.x=both[i]*(.498+1.005*smooth(0,1,f))
 }}
}

export function relative(d,x,z){
 const dx=x-d.X,dz=z-d.Z
 return {door:d,front:dx*d.s+dz*d.c,across:dx*d.c-dz*d.s}
}
export function isThrough(d,x,z,extra=.279){
 const {across,front}=relative(d,x,z)
 return Math.abs(front)<1.11&&Math.abs(across)<d.span-extra
}
