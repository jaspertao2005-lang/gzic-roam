import {PI,TAU,clamp,smooth,mix,len,rand,range,pick,land,block,roads,border,inside,north,south,islands,inWater,bridges,westEnd,eastEnd,pathLog,onPath,hit,WATER} from './plan.js'
import {C,P,box,cyl,rod,beam,primitive,plank,rect,ring,quad,flat,surface,shape,sign,glow,pool,shade,footprint,color,point,mid,rock} from './geometry.js'
import {hipRoof} from './landmarks.js'
const both=[-1,1],line=0xf1edda
const dirt=0x76694b
const roadPave=0xbebbb2
// Horizontal, z-monotone river strips share edges with the land. No water plane under the city.
export function createTerrain(){
 const base=0x88ac57
 for(let s of both){
  const z0=s>0?87:-69,z1=s>0?257:-264
  const plane=(x1,x2,za,zb)=>rect((x1+x2)/2,-.029,(za+zb)*.5,x2-x1,Math.abs(za-zb),base,P.grass)
  plane(-3600,-82,z0,z1);plane(82,3600,z0,z1);plane(-3600,3600,z1,3600*s)
  for(let i=0;i<82;i++)for(let j=0;j<100;j++){
   const p=(i,j)=>{
    const x=-82+i*2,z=mix(z0,z1,j/100)
    return [x,land(x,z)-.029,z]
   }
   const a=p(i,j),b=p(i+1,j),c=p(i+1,j+1),d=p(i,j+1)
   const px=(a[0]+c[0])*.5,pz=(a[2]+c[2])*.5
   const n=[land(px-.5,pz)-land(px+.5,pz),1,land(px,pz-.5)-land(px,pz+.5)]
   surface([a,b,c,d],base,P.grass,n)
  }
 }
 rect((-3600+westEnd)*.5,-.029,9,3600+westEnd,156,base,P.grass)
 rect((3600+eastEnd)*.5,-.029,9,3600-eastEnd,156,base,P.grass)
 for(let x=westEnd;x<eastEnd;x+=2){
  const x2=x+2
  for(let s of both){
   const fn=s>0?south:north
   const pt=(x,i,n=16)=>{
    const z=mix(fn(x),s>0?87:-69,i/n)
    return [x,land(x,z)-.029,z]
   }
   for(let j=0;j<16;j++){
    const a=pt(x,j),b=pt(x2,j),c=pt(x2,j+1),d=pt(x,j+1)
    const px=(x+x2)/2,pz=(a[2]+c[2])*.5
    surface([a,b,c,d],base,P.grass,[land(px-.5,pz)-land(px+.5,pz),1,land(px,pz-.5)-land(px,pz+.5)])
   }
   const q=(u,v,y)=>[u,y,fn(u)+s*v]
   quad(q(x,0,-.029),q(x2,0,-.029),q(x2,-1,-.99),q(x,-1,-.99),0x749346,P.grass,[0,.76,-s*.65])
   quad(q(x,-1,-.99),q(x2,-1,-.99),q(x2,-1.3,-2.38),q(x,-1.3,-2.38),0x65583d,P.stone,[0,.4,-s*.9])
  }
 }
 for(let [x,z,rx,rz] of islands){
  for(let i=0;i<48;i++){
   const p=(j,d,y)=>[x+Math.cos(j*TAU/48)*(rx+d),y,z+Math.sin(j*TAU/48)*(rz+d)]
   surface([[x,0,z],p(i,0,0),p(i+1,0,0)],0x89a747,P.grass,[0,1,0])
   quad(p(i,0,0),p(i+1,0,0),p(i+1,1.9,-2),p(i,1.9,-2),0x718344,P.grass,[Math.cos(i*TAU/48)*.7,.7,Math.sin(i*TAU/48)*.7])
  }
 }
}
// A beveled centreline, shared with the live map.
function strip(pts,w,y,c,p,offset=0,terrain=false){
 const sections=[]
 let i=0
 for(let [x,z] of pts){
  const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)]
  const normal=(dx,dz)=>{const l=len(dx,dz)||1;return [dz/l,-dx/l]}
  const n=normal(x-a[0],z-a[1]),m=normal(b[0]-x,b[1]-z),dx=n[0]+m[0],dz=n[1]+m[1],l=Math.max(.65,dx*(i?n:m)[0]+dz*(i?n:m)[1])
  const pos=t=>{
   const X=x+dx*(t+offset)/l,Z=z+dz*(t+offset)/l
   return [X,y+(terrain?land(X,Z)+.035:0),Z]
  }
  sections.push([pos(w/2),pos(-w/2)]);i++
 }
 for(let j=1;j<sections.length;j++){
  const a=sections[j-1],b=sections[j]
  flat(a[0],b[0],b[1],a[1],c,p)
 }
}
function dashes(pts,w,c,p,y,at=0,step=8,size=3){
 for(let i=1;i<pts.length;i++){
  const [x,z]=pts[i-1],[X,Z]=pts[i]
  const l=len(X-x,Z-z),a=Math.atan2(X-x,Z-z)
  for(let j=6;j<l-3;j+=step)rect(x+j*Math.sin(a)+at*Math.cos(a),y,z+j*Math.cos(a)-at*Math.sin(a),w,size,c,p,a)
 }
}
export function path(pts,w=3.6,col=0xd6d2c7,kind='path',y=.016,style=P.pave){
 pathLog.push({pts,w,kind})
 if(pts.some(([x,z])=>Math.abs(x)<80&&(z< -38&&z>-239||z>42&&z<219))){
  const q=[pts[0]]
  for(let i=1;i<pts.length;i++){
   const [x,z]=pts[i-1],[X,Z]=pts[i],n=Math.ceil(len(X-x,Z-z)/1.42)
   for(let j=1;j<=n;j++)q.push([mix(x,X,j/n),mix(z,Z,j/n)])
  }
  strip(q,w,y,col,style,0,true)
 }else strip(pts,w,y,col,style)
}
function road(pts){
 pathLog.push({pts,w:12.5,kind:'road'})
 strip(pts,16,.031,roadPave,P.pave)
 strip(pts,12,.056,C.road,P.road)
 for(let s of both){
  strip(pts,.14,.081,line,0,5.41*s)
  strip(pts,.107,.08,0xf3bc57,0,.16*s)
 }
 dashes(pts,.105,0xe3dfcc,0,.078,-3.27,7,2.7)
 dashes(pts,.105,0xe3dfcc,0,.078,3.27,7,2.7)
}
function zebra(x,z,angle=0){
 rect(x,.087,z,12,5.85,C.road,P.road,angle)
 for(let j=-6;j<=6;j++)rect(x+j*.84*Math.cos(angle),.097,z-j*.84*Math.sin(angle),.41,4.26,line,0,angle)
}
function arrow(x,z,a=0){
 rect(x,.088,z,.19,3.26,line,0,a)
 const at=(u,v)=>[x+u*Math.cos(a)+v*Math.sin(a),.096,z-u*Math.sin(a)+v*Math.cos(a)]
 surface([at(-.56,-.93),at(0,-2.72),at(.56,-.93)],line,0,[0,1,0])
}
export function lamp(x,z,h=5.8,road=false,rot=0){
 if(hit(x,z,.17))return
 const y=land(x,z),pole=road?0x656d6e:0x555d59
 cyl(x,y+h/2,z,road?.089:.068,h,pole,P.metal,0,'pole')
 cyl(x,y+.34,z,.148,.66,0x434a47)
 let xx=x,zz=z
 if(road){
  xx+=Math.sin(rot)*1.63;zz+=Math.cos(rot)*1.63
  beam([x,y+h-.54,z],[xx,y+h+.18,zz],.12,.13,0x798486,P.metal)
  box(xx,y+h+.19,zz,.48,.21,1.44,pole,P.metal,rot)
  box(xx,y+h+.064,zz,.41,.087,1.26,0xffefc9,P.lamp,rot)
 }else{
  cyl(x,y+h-.14,z,.27,.25,0xfff0cb,P.lamp)
  cyl(x,y+h+.042,z,.48,.093,pole)
 }
 shade(x,z,.87,.87,.5);pool(xx,zz,h*1.88,.94)
 glow(xx,y+h-.15,zz,road?1.52:1.24,0xffdf9c)
}
export function bench(x,z,angle){
 const y=land(x,z),pt=(a,b,t)=>[x+a*Math.cos(angle)+b*Math.sin(angle),y+t,z+b*Math.cos(angle)-a*Math.sin(angle)]
 for(let i=-2;i<=2;i++)box(...pt(0,i*.103,.525),2.15,.069,.092,0x9b5e35,P.wood,angle)
 for(let i of both){
  box(...pt(i*.84,0,.26),.14,.51,.42,0x495151,P.metal,angle)
  rod(pt(i*.84,-.21,.36),pt(i*.84,-.34,1),.039,0x4f4e43)
 }
 for(let i=0;i<3;i++)box(...pt(0,-.275-i*.021,.69+i*.119),2.13,.106,.064,C.wood,P.wood,angle)
 shade(x,z,1.63,.98,.65,angle);block(x,z,2.18,.62,y+1,0,angle)
}
export function createPaths(){
 // Paths, entry lawns and bicycle lanes first; road markings stay above the paving.
 for(let xx of [-31,31])rect(xx,.038,443,8.21,12.16,C.stone,P.pave)
 for(let x of [-155,155]){
  path([[x,39],[x,287]],5.42)
  for(let z of [141,218])path([[x-65,z],[x+65,z]],4.16)
  for(let k of both){
   path([[x+k*31,106],[x+k*31,177]],3.14)
   path([[x+k*64,53],[x+k*64,286]],3.24)
  }
  path([[x-63,283],[x+62,217]],3.91)
  path([[x+63,283],[x-62,217]],3.85)
  path([[x-61,60],[x+57,60]],3.68)
  path([[x,-65],[x,-259]],4.68)
  for(let z of [-78,-131,-185,-248])path([[x-78,z],[x+75,z]],4.53)
 }
 for(let x of [-296,280]){
  path([[x,82],[x,290]],5)
  for(let z of [94,164,224,286])path([[x-63,z],[x+62,z]],4.1)
 }
 for(let x of [-695,-495,-298,-152,154,287]){
  path([[x,313],[x,426]],4.82)
  path([[x-59,364],[x+58,364]],3.96)
 }
 for(let s of both){
  path([[s*72,206],[s*72,288]],4.5)
  path([[s*72,222],[s*16,283]],3.8)
  path([[s*12,217],[s*70,285]],3.7)
  path([[s*75,285],[s*13,285]],4.7)
  path([[s*74,313],[s*74,413]],3.95)
  path([[s*72,313],[s*38,367],[s*72,416]],3.5)
  path([[s*42,311],[s*70,368],[s*42,415]],3.5)
  path([[s*31,440],[s*31,309]],7.1)
  path([[s*69,68],[s*77,216]],2.28)
  path([[s*67,-248],[s*67,-64]],3.84)
  path([[s*82,-239],[0,-239]],6.75)
  path([[s*84,-66],[0,-66]],5.54)
  path([[s*48,-65],[s*28,-86]],4.38)
  path([[s*49,-65],[s*66,-94]],4.12)
  path([[s*67,-125],[s*50,-141]],4.55)
  path([[s*64,-181],[s*48,-205]],4.28)
  path([[s*55,-33],[s*66,-42],[s*86,-40],[s*109,-35]],3.99)
  path([[s*58,31],[s*77,39],[s*97,39],[s*120,34]],4.38)
  path([[s*50,34],[s*30,46],[s*16,65]],3.85)
  path([[s*53,72],[s*71,63],[s*72,51]],3.3)
  path([[s*55,-33],[s*8,-66]],4.48)
  path([[s*56,32],[s*34,43],[0,45]],3.72)
 }
 path([[0,-239],[0,-72]],6.75)
 path([[0,-74],[0,-66]],14.1)
 path([[0,436],[0,311]],3.72)
 path([[-80,368],[80,368]],6.14)
 path([[-80,218],[80,218]],4.56)
 path([[-70,307],[70,307]],10.7)
 path([[-38,412],[38,412]],5.13)
 path([[-36,319],[36,319]],4.73)
 path([[0,281],[0,218]],33.8,0xb5b5af,'plaza')
 flat([-18,.046,217.4],[18,.046,217.4],[40,.046,286],[-40,.046,286],0xc6c4bb,P.pave)
 rect(0,.046,288,85,6,0xc6c4bb,P.pave)
 for(let j=0;j<13;j++){
  let z=220+j*4.98,w=34+j*3.48
  rect(0,.058,z,w,.177,0xa7a69f,P.stone)
  if(j%2)rect(0,.067,z,range(4,13),.27,0xeee7c4,P.lamp)
  for(let s of both){
   let x=(w/2+1.88)*s
   box(x,.168,z,.185,.34,.185,0x767867,P.metal)
   box(x,.398,z,.198,.13,.198,0xf6ecc6,P.lamp)
   glow(x,.554,z,.58);pool(x,z,4.3,.65)
  }
 }
 for(let s of both){
  for(let j=0;j<17;j++){
   const z=223+3.6*j
   rect(47*s,.012,z,44,.07,0x667650)
  }
  for(let j=0;j<6;j++){
   const x=s*(45+j*5.3)
   for(let k of both)rect(x,.034,368+k*1.14,5.28,.26,C.stone)
  }
 }
 // Curving riverside running trails, with separate running colours and kerbs.
 for(let s of both){
  const pts=[],edge=s>0?south:north
  for(let x=westEnd+6;x<eastEnd-2;x+=4){
   const spread=s===1?9:8.6
   const z=edge(x)+s*(spread+Math.sin(x*.042)*1.33)
   pts.push([x,z])
  }
  const col=s<0?0xd6a769:0xbc715c
  path(pts,4.42,0xe1d8c7,'walk',.024)
  strip(pts,3.38,.041,col,P.track)
  dashes(pts,.091,0xf3dfab,0,.049,0,6,1.54)
  for(let j=6;j<pts.length-1;j+=6){
   const [x,z]=pts[j]
   if(!bridges.some(b=>Math.abs(x-(s>0?b.X:b.x))<b.w*.5+5)&&!inWater(x,z-3.1*s)){
    lamp(x,z-3.15*s,4.14)
    if(j%12===0&&Math.abs(x)>68)bench(x,z+4.53*s,s>0?PI:0)
   }
  }
 }
 for(let s of both){
  for(let j=0;j<6;j++){
   const a=[]
   for(let i=-25;i<=25;i++){
    const x=i*(s>0?1.71-j*.094:1.92-j*.077),z=s*((s>0?32.5:35.1)+j*(s>0?2.23:3.85)+(s>0?-1:1)*(1-(i/25)**2)*(s>0?2.5:3.1+.56*j))
    a.push([x,z])
   }
   for(let i=1;i<a.length;i++){
    const [x,z]=a[i-1],[X,Z]=a[i]
    plank([x,.046+land(x,z),z],[X,.046+land(X,Z),Z],s>0?1.03:.77,.17+j*.031,0xe4ded4,P.stone)
   }
  }
 }
 path([[-361,-61],[-338,-70],[-294,-73],[-239,-84]],4)
 path([[-343,78],[-369,104],[-379,124]],3.56)
 path([[-447,81],[-408,112],[-374,131]],4.12)
 path([[-356,244],[-289,296]],3.1)
 path([[287,-45],[292,-261]],4.32)
 path([[-220,-470],[-232,-384],[-225,-284]],5.3)
 path([[-120,-471],[-120,-279]],4.54)
 path([[43,-283],[43,-413]],4.36)
 path([[55,-301],[222,-301]],3.84)
 path([[-465,-68],[-327,-275]],3.87)
 path([[-469,-42],[-414,-23]],5)
 path([[-337,-71],[-296,-152],[-266,-233]],3.54)
 path([[-497,79],[-552,199],[-619,269]],4)
 path([[-421,289],[-373,294]],3.21)
 for(let pts of roads)road(pts)
 for(let x of [-368,-226,-85,85,225]){
  for(let s of both){
   if(x!==-368||s<0)zebra(x,296+s*11)
   if(x!==225||s<0)zebra(x+s*11,296,PI/2)
   arrow(x+s*1.88,296+s*21,s>0?0:PI)
  }
  rect(x,.099,296,12.08,12.05,C.road,P.road)
 }
 for(let z of [-267,421]){
  for(let x of [-85,85,225]){
   zebra(x,z===421?409:-254)
   rect(x,.104,z,12.1,12.14,C.road,P.road)
  }
 }
 for(let x of [-31,31])zebra(x,421,PI/2)
 for(let x of [-31,0,31])zebra(x,296,PI/2)
 for(let [x,z] of [[-85,64],[85,64],[-226,66],[-85,-62],[85,-62],[-226,-126]]){
  cyl(x,.032,z,13.3,.108,C.road,P.road,0,'round')
  ring(x,.097,z,11.7,.18,line)
  cyl(x,.108,z,5.34,.29,0xc9c7b4,P.stone,0,'round')
  cyl(x,.25,z,5,.09,0x6b9541,P.grass,0,'round')
  ring(x,.097,z,5.76,.12,line)
 }
 for(let pts of roads){
  for(let i=1;i<pts.length;i++){
   const [x,z]=pts[i-1],[X,Z]=pts[i],L=len(X-x,Z-z),a=Math.atan2(X-x,Z-z)
   for(let j=16;j<L-8;j+=27.6){
    const k=(Math.floor(j/27.6)%2?1:-1)
    const xx=x+j*Math.sin(a)+k*7.2*Math.cos(a),zz=z+j*Math.cos(a)-k*7.2*Math.sin(a)
    if(inside(xx,zz)&&!inWater(xx,zz)&&Math.abs(zz-296)>9&&Math.abs(zz+267)>8)lamp(xx,zz,8.2,true,a-k*PI/2)
   }
  }
 }
 for(let z of [232,267,330,357,386,409])for(let s of both){
  lamp((z<300?60:36)*s,z,4.85)
  if(z!==267)bench(s*(z<300?67:43),z+3.2,s>0?-PI/2:PI/2)
 }
}


function pavilion(x,z,scale=1,angle=0){
 const r=4.3*scale,c=Math.cos(angle),d=Math.sin(angle)
 const point=(u,y,v)=>[x+u*c+v*d,y,z+v*c-u*d]
 const bar=(u,y,v,w,h,l,col,m)=>box(...point(u,y,v),w,h,l,col,m,angle)
 cyl(x,.18,z,r,.4,0xc9bba7,P.stone,0,'round')
 for(let s of both)for(let k of both){
  const [xx,,zz]=point(r*.54*s,0,r*.54*k)
  cyl(xx,2.05,zz,.205,3.9,0x81432b,P.wood)
  cyl(xx,.47,zz,.31,.42,0xad9989)
  box(xx,3.76,zz,.65,.35,.65,0xa6673d,P.wood)
  block(xx,zz,.43,.43,4.1)
 }
 for(let s of both){
  bar(0,3.98,r*.56*s,r*1.42,.37,.32,0x8a4628,P.wood)
  bar(r*.56*s,3.98,0,.32,.37,r*1.42,0x8a4628,P.wood)
  bar(r*.54*s,.88,0,.51,.19,r,0xa97943,P.wood)
 }
 block(x,z,r*1.74,r*1.74,7.6,3.72,angle,true)
 for(let i=0;i<4;i++){
  const a=angle+i*PI/2
  const pt=(q,t)=>{
   const u=q*r*(1-t),v=r*(1-t),y=4.11+2.92*t*t+.63*q*q*(1-t)**3
   return [x+u*Math.cos(a)+v*Math.sin(a),y,z+v*Math.cos(a)-u*Math.sin(a)]
  }
  for(let j=-8;j<8;j++)for(let k=0;k<7;k++){
   const u=j/8,v=k/7,U=u+.125,V=v+1/7
   quad(pt(u,v),pt(u,V),pt(U,V),pt(U,v),0x536575,P.tile,[Math.sin(a)*v,.7,Math.cos(a)*v])
   if(k<6)rod(pt(u,v),pt(u,V),j===-8?.135:.047,0x475462)
  }
  for(let j=-8;j<8;j++)beam(pt(j/8,0),pt(j/8+.125,0),.14,.17,0x92704c)
 }
 cyl(x,7.13,z,.14,1.25,0xa88051)
 glow(x,3.4,z,1.25);pool(x,z,8,.8)
}
export function createWaterfront(){
 for(let b of bridges){
  const {w,l,kind,at}=b
  const road=kind==='road',bow=kind==='bow',roof=kind==='covered',wood=kind==='wood'
  const deckColor=road?C.road:roof?0xb98152:wood?0x956a45:bow?0xbeb5a5:0xe5e1d8
  const cols=roof?14:road?20:wood?10:16,n=cols*2
  for(let i=0;i<n;i++){
   const a=i/n,B=(i+1)/n
   plank(at(a,0,-.265),at(B,0,-.265),w,.53,deckColor,road?P.road:wood||roof?P.plank:P.pave)
   if(road){
    for(let s of both){
     plank(at(a,s*.154,.023),at(B,s*.154,.023),.134,.03,0xe9b452)
     plank(at(a,s*5.47,.027),at(B,s*5.47,.027),.118,.03,line)
     plank(at(a,s*6.34,.016),at(B,s*6.34,.016),1.53,.16,C.stone,P.stone)
    }
   }
   for(let s of both){
    const u=s*(w*.5-.11)
    if(!wood)plank(at(a,u,-.5),at(B,u,-.5),.41,bow?1.22:.94,bow?0xf6f2e6:road?0xaa5942:0x767f82,road?P.brick:P.stone)
    if(bow){
     plank(at(a,u,.39),at(B,u,.39),.32,.58,0xfbf7ee)
     rod(at(a,u,.99),at(B,u,.99),.069,C.metal)
    }else{
     const col=roof?0x3c4746:wood?0xc4a979:0xe7e2d9
     plank(at(a,u,.99),at(B,u,.99),roof?.11:.2,roof?.12:.18,col)
     plank(at(a,u,.43),at(B,u,.43),.13,roof||wood?.09:.57,col,P.stone)
     for(let j=0;j<(roof?8:wood?3:1);j++){
      const t=a+j/(roof?8:3)/n
      rod(at(t,u,.13),at(t,u,.96),roof?.018:wood?.043:.074,col)
     }
    }
    plank(at(a,u+s*.2,.24),at(B,u+s*.2,.24),.054,.079,0xffd79d,P.lamp)
    if(roof){
     const ext=w*.5+.72
     quad(at(a,s*ext,3.69),at(B,s*ext,3.69),at(B,0,4.77),at(a,0,4.77),0x566372,P.rib,[s*b.dz*.26,.96,-s*b.dx*.26])
     plank(at(a,s*ext,3.59),at(B,s*ext,3.59),.17,.26,0x485361)
     beam(at(a,s*ext,3.71),at(a,0,4.79),.045,.069,0x74808b)
     if(i%4!==3)plank(at(a,s*(w/2-.54),.48),at(B,s*(w/2-.54),.48),.55,.12,C.wood,P.plank)
    }
   }
  }
  for(let j=0;j<=cols;j++){
   const t=j/cols
   for(let s of both){
    const u=s*(w/2-.11)
    if(roof){
     rod(at(t,u,0),at(t,u,3.95),.101,0x394345)
     beam(at(t,u,3.8),at(t,0,4.74),.145,.18,0x394345)
     beam(at(t,u,3.7),at(t,0,3.7),.105,.164,C.wood)
     box(...at(t,.83*s,3.69),.26,.085,1.77,C.warm,P.lamp)
    }else{
     const col=bow?0x818786:wood?C.wood:0xe2dfd3
     rod(at(t,u,0),at(t,u,1.08),bow?.046:wood?.096:.177,col)
    }
    if(j%2===0){
     glow(...at(t,u,.47),.69);pool(at(t)[0],at(t)[2],6,.68)
    }
   }
   if((road||roof)&&j>0&&j<cols&&j%(road?4:3)===0){
    const [x,y,z]=at(t)
    box(x,(y-3.2)/2,z,w-.44,y+2.63,road?2.72:1.04,road?0x9a553f:0xbebcb2,road?P.brick:P.stone,Math.atan2(b.dx,b.dz))
   }
  }
 }
 pavilion(-320,43,.84);pavilion(308,20,.89,.56)
 // Amphitheatre on the western bend, five terraced arcs and a low wooden stage.
 for(let i=0;i<5;i++){
  const r=26+i*2.6
  for(let j=0;j<36;j++){
   const pt=t=>[-320+r*Math.sin(t)*1.54,.147+i*.129,Math.min(-19-r*Math.cos(t),north(-320+r*Math.sin(t)*1.54)-.72-i*1.22)]
   const a=mix(-1.03,.98,j/36),B=mix(-1.03,.98,(j+1)/36)
   plank(pt(a),pt(B),1.26,.37+i*.19,0xd3c6b2,P.stone)
   if(j%3===0)glow(...pt(a),.56,0x9fc8ff)
  }
 }
 cyl(-320,-.93,-44,11,2.08,0xad7756,P.plank,0,'round')
 ring(-320,.134,-44,9,.19,0xf7e1ba,P.lamp)
 for(let j=0;j<5;j++)pool(-339+10*j,-45,12,.68)
 // Marker buoys along the central dragon boat course.
 for(let i=-137;i<148;i+=12)for(let j of both){
  cyl(i,WATER+.06,10*j,.18,.2,i%3?0xffdd90:0xca5337)
 }
 for(let j=0;j<280;j++){
  let x=range(westEnd+4,eastEnd-4),s=pick(both),z=(s>0?south:north)(x)+range(-1,1)*s
  if(bridges.some(b=>Math.abs(x-b.x)<5))continue
  if(Math.abs(x)>240&&rand()<.53){
   const w=range(.36,1.31)
   rock(x,-.65,z,w,w*range(.5,1.08),w*.88,pick([0x888271,0x736f64,0xaba895]),P.stone,rand()*PI)
  }
 }
}
export function wayfinding(){
 for(let [x,z,title,direction,a=0] of [
  [-37,405,'广州国际校区','图书馆    ↑     E3'],[38,329,'校前广场','←  D1     F1  →'],[45,281,'礼仪广场','E3   图书馆    ↑'],
  [-70,214,'公共实验楼','←  D3      E3  →'],[70,214,'公共教学楼','←  E3      F3  →'],[62,35,'东桥','E5   活动中心   ↑'],
  [-61,-38,'西桥','E3   图书馆   ↑',PI],[75,-72,'双创中心','←  E5      F5  →',PI],
  [-114,-69,'学生书院','←  D5    体育馆  ↑'],[178,39,'景观廊桥','←  E4     G4  →',PI],
  [-384,111,'运动场','B2     田径场   ↑',PI],[-40,-288,'体育馆','←   D6     北门   ↑'],[201,-116,'东书院','F5   餐厅   ←',PI],
  [236,104,'学院楼','G3    ↑    G2    ↓'],[-244,314,'学院楼','C1      D1    →'],[-412,-32,'西区书院','A4   ↑    A5   ↑']
 ]){
  const y=land(x,z)
  box(x,y+1.31,z,1.76,2.62,.22,0x354747,P.metal,a)
  box(x,y+2.61,z,1.79,.079,.25,0xd5ad73,P.metal,a)
  sign(x,y+2.26,z+.12*Math.cos(a),1.58,.34,title,a)
  sign(x,y+1.74,z+.12*Math.cos(a),1.56,.19,direction,a,'#f8db95')
  sign(x,y+.42,z+.12*Math.cos(a),1.5,.158,'S C U T      /      G Z I C',a,'#d6ddc9')
  block(x,z,1.76,.22,y+2.63,0,a);pool(x,z,4,.59)
 }
}
