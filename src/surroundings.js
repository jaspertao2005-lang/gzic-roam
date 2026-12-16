import {C,P,box,quad,rect,plank,color,surface,primitive} from './geometry.js'
import {rand,range,pick,PI,TAU,mix,border,inside,distanceTo} from './plan.js'
export function createSurroundings(){
 const margin=([x,z])=>Math.min(...border.map((p,i)=>distanceTo(x,z,p,border[(i+1)%border.length])))
 for(let i=0;i<border.length;i++){
  const [x,z]=border[i],[X,Z]=border[(i+1)%border.length],L=Math.hypot(X-x,Z-z),a=Math.atan2(X-x,Z-z)
  const pt=(v,d,h)=>[mix(x,X,v)+Math.cos(a)*d,h,mix(z,Z,v)-Math.sin(a)*d]
  for(let j=0;j<Math.floor(L/5);j++){
   const pt1=pt(j/Math.floor(L/5),.21,0),pt2=pt((j+1)/Math.floor(L/5),.21,0)
   if(Math.abs(pt1[0])<60||z>405&&Math.abs(pt1[0]+574)<17||x>335&&Math.abs(pt1[2]-296)<14||Math.abs(pt1[2]+270)<13)continue
   plank([pt1[0],.46,pt1[2]],[pt2[0],.46,pt2[2]],.31,.92,0x995442,P.brick)
   plank([pt1[0],.98,pt1[2]],[pt2[0],.98,pt2[2]],.43,.17,C.stone)
   box(pt1[0],.74,pt1[2],.47,1.48,.47,0xa6604d,P.brick,a)
  }
  for(let s of [14,27]){
   plank(pt(-.012,s,-.001),pt(1.01,s,-.001),11,.083,0x646970,P.road)
   for(let j=0;j<L;j+=9)plank(pt(j/L,s,.064),pt((j+3)/L,s,.064),.16,.04,0xdedbd0)
  }
 }
 const palette=[0xbdb6a4,0xcac3b7,0xd4c8b7,0xa5adab,0xc5b49a,0x9eacb5,0xb7bbbd,0xe3d9c9]
 for(let i=0;i<1230;i++){
  const x=range(-2040,1780),z=range(-1720,1760)
  if(inside(x,z)||margin([x,z])<95||(z>-1112&&z< -879))continue
  let w=range(17,45),h=range(10,38)*(rand()<.17?2.24:1),d=range(18,38),a=range(-.14,.14)
  if(Math.abs(x)<500&&Math.abs(z)<728)h*=.43
  box(x,h*.5-1,z,w,h,d,pick(palette),P.city,a)
  if(h>45)box(x,h,z,w*.68,3.7,d*.69,0xb4bab8,P.stone,a)
 }
 // Distant urban clusters, low blue-green ridges and the Pearl River beyond the playing area.
 for(let i=0;i<42;i++){
  const x=range(-1720,1460),z=range(-1830,1700)
  if(inside(x,z)||margin([x,z])<258||z>-1170&&z< -831)continue
  const a=range(-.73,.73),H=range(51,134),col=pick(palette)
  for(let j=0;j<5;j++){
   const xx=x+Math.cos(a)*j*42,zz=z+Math.sin(a)*j*42,h=H*range(.87,1.06)
   box(xx,h*.5,zz,26,h,21,col,P.city,-a)
   box(xx,h,zz,18,4,15,0xc5c6c3,P.stone,-a)
  }
 }
 for(let j=0;j<56;j++){
  const a=j*TAU/56,r=range(1650,2470),h=range(139,222)
  primitive('oval',r*Math.cos(a),-131,r*Math.sin(a),range(266,500),h,range(271,510),pick([0x77947c,0x647b71,0x799284,0x6a8576]),P.plain,a)
 }
 rect(0,.017,-990,3290,208,0x6399b3,P.waterline)
 for(let x of [-945,847])box(x,8,-990,19,2,307,0xacafa8)
 for(let i=0;i<3490;i++){
  const x=range(-1224,1140),z=range(-861,936)
  if(inside(x,z)||margin([x,z])<35)continue
  const r=range(3.8,11.76)
  primitive('tree2',x,r*.68,z,r*1.48,r,r*1.42,pick([0x5e8544,0x62913f,0x558344,0x779a59]),P.leaves,range(0,PI))
 }
}

