// Local metric frame. The middle of the pair of E4 bridges is the origin.
// x points toward G, z points toward the main entrance. All lengths are in metres.
export const PI=Math.PI, TAU=PI*2, DEG=PI/180, WATER=-1.6
export const clamp=(n,a,b)=>Math.max(a, Math.min(b,n)), mix=(a,b,t)=>a+(b-a)*t
export function smooth(a,b,n){const t=clamp((n-a)/(b-a),0,1);return t*t*(3-2*t)}
export const len=Math.hypot, angleDiff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b))
let seed=1918
export function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
export const range=(a,b)=>mix(a,b,rand()), pick=a=>a[Math.floor(rand()*a.length)]
export function reseed(n){seed=n}
export const border=[[-818,427],[-800,396],[-634,155],[-474,-101],[-342,-390],[-277,-465],[-214,-499],[-123,-521],[0,-505],[216,-536],[340,-549],[363,-392],[371,120],[368,408],[342,440],[-520,440],[-780,442]]
export function inside(x,z,path=border){
 let ok=false
 for(let i=0,j=path.length-1;i<path.length;j=i++){
  const a=path[i],b=path[j]
  if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])ok=!ok
 }
 return ok
}
function spline(samples){
 return x=>{
  if(x<=samples[0][0])return samples[0][1]
  for(let i=1;i<samples.length;i++){
   const a=samples[i-1],b=samples[i]; if(b[0]<x) continue
   const p=samples[Math.max(0,i-2)],q=samples[Math.min(i+1,samples.length-1)],d=b[0]-a[0],t=(x-a[0])/d
   return mix(a[1],b[1],t*t*(3-2*t))+t*(1-t)*d*((1-t)*(b[1]-p[1])/(b[0]-p[0])-t*(q[1]-a[1])/(q[0]-a[0]))
  }
  return samples.at(-1)[1]
 }
}
export const westEnd=-503,eastEnd=357
export const north=spline([[-503,12],[-497,5],[-488,5],[-453,9],[-420,16],[-393,13],[-373,-5],[-359,-31],[-338,-47],[-310,-48],[-280,-41],[-245,-30],[-206,-26],[-170,-22],[-113,-21],[-57,-24],[0,-21],[46,-23],[107,-31],[160,-28],[190,-16],[221,-2],[255,1],[306,-4],[343,0],[357,12]])
export const south=spline([[-503,12],[-491,26],[-470,37],[-431,48],[-389,59],[-350,66],[-323,62],[-297,52],[-283,31],[-267,19],[-236,19],[-191,21],[-123,20],[-76,18],[0,24],[49,21],[126,16],[171,20],[212,32],[256,44],[286,48],[315,41],[348,32],[357,12]])
export const islands=[[-326,42,21,14],[-348,38,9,7],[308,20,15,9],[280,12,10,5],[-472,20,8,4]]
export function islandAt(x,z,margin=0){
 for(let a of islands)if(((x-a[0])/(a[2]-margin))**2+((z-a[1])/(a[3]-margin))**2<1)return a
}
export function inWater(x,z,margin=0){
 return x>westEnd-margin&&x<eastEnd+margin&&z>north(x)-margin&&z<south(x)+margin&&!islandAt(x,z,margin)
}
export function land(x,z){
 let y=0
 if(Math.abs(x)<79&&z>34&&z<222){
  // Library sits on a raised grass plinth with a stepped southern approach.
  const side=clamp((77-Math.abs(x))/22,0,1)
  y=4.5*Math.min(side,clamp((z-42)/34,0,1),clamp((218-z)/28,0,1))
  if(z<91.4&&Math.abs(x)<19.35){
   const k=clamp((Math.abs(x)-12.66)/6.69,0,1)
   y=Math.min(y,k*4.5+.046)
  }
 }
 if(z< -37&&z> -239&&Math.abs(x)<73)y=1.35*clamp((-z-39)/40,0,1)*clamp((73-Math.abs(x))/16,0,1)*clamp((z+236)/13,0,1)
 return y
}
// Each deck has a matching walkable surface and the same centreline on the map.
export const bridges=[
 ['西岸石桥',-487,-10,-487,40,3.8,.42,'stone'],
 ['西车行桥',-395,-9,-450,87,15,1.32,'road'],
 ['榕岛拱桥',-370,76,-339,42,3.4,2.36,'jade'],
 ['D4 廊桥',-166,-37,-175,34,6.2,1.65,'covered'],
 ['E4 西桥',-57,-36,-57,32,5.4,2.45,'bow'],
 ['E4 东桥',57,-36,57,34,5.4,2.45,'bow'],
 ['F4 廊桥',169,-38,150,33,6.2,1.7,'covered'],
 ['东车行桥',225,-32,225,68,15,1.32,'road'],
 ['兰亭栈道',290,-13,308,20,3.2,.28,'wood'],
 ['柳林栈道',308,20,327,46,3.2,.28,'wood']
].map(([name,x,z,X,Z,w,h,kind])=>{
 const l=len(X-x,Z-z),dx=(X-x)/l,dz=(Z-z)/l
 const y=t=>.12+h*(kind==='jade'?Math.max(0,1-Math.abs(t-.5)*3.2):Math.sin(clamp(t,0,1)*PI))
 const at=(t,u=0,v=0)=>[x+dx*t*l+dz*u,y(t)+v,z+dz*t*l-dx*u]
 return {name,x,z,X,Z,w,h,kind,l,dx,dz,y,at}
})
export function deckAt(x,z,margin=0){
 if(z< -45||z>95)return null
 for(let b of bridges){
  const dx=x-b.x,dz=z-b.z,t=(dx*b.dx+dz*b.dz)/b.l,u=dx*b.dz-dz*b.dx
  if(t>=-.018&&t<=1.018&&Math.abs(u)<=b.w/2-margin)return {b,t,u,h:b.y(t)}
 }
 return null
}
export function terrace(x,z){return z>=68&&z<=90.43&&Math.abs(x)<=22.94}
export function floorY(x,z,ref=Infinity){
 if(ref>2.78&&terrace(x,z))return 4.59
 if(x>=303&&x<=313&&len(x-308,z-20)<3.78)return .38
 if(x>=-324&&x<=-316&&len(x+320,z-43)<3.56)return .38
 return deckAt(x,z)?.h??(inWater(x,z)?WATER:land(x,z)+.09)
}
export const roads=[
 [[-799,421],[-570,421],[-367,421],[-226,421],[-85,421],[85,421],[225,421],[346,421],[359,408],[359,283],[359,82]],
 [[-795,416],[-676,244],[-563,80],[-461,-96],[-339,-358],[-296,-424],[-240,-475],[-188,-489],[0,-488],[219,-505],[330,-520],[347,-360],[351,-48]],
 [[-674,243],[-592,286],[-506,334],[-445,296],[-351,296],[-226,296],[-85,296],[85,296],[225,296],[359,296]],
 [[-85,421],[-85,296],[-85,64]],[ [85,421],[85,296],[85,64] ],
 [[-226,421],[-226,296],[-226,66]], [[225,421],[225,296],[225,68]],
 [[-368,421],[-368,298],[-368,128],[-380,104],[-411,93],[-450,87],[-513,206],[-552,306],[-568,422]],
 [[-595,286],[-632,350],[-640,421]],
 [[-395,-9],[-333,-118],[-270,-226],[-245,-267],[-225,-267],[0,-267],[225,-267],[351,-267]],
 [[-275,-230],[-364,-276]], [[-483,-62],[-397,-16]],
 [[-339,-358],[-295,-338],[-226,-314],[-226,-267],[-226,-126]],
 [[-85,-62],[-85,-245],[-69,-266],[-42,-279],[42,-279],[69,-266],[85,-245],[85,-62]],
 [[225,-32],[225,-267],[225,-505]], [[0,-279],[0,-488]],[[0,-421],[225,-421],[344,-421]]
]
export const crossRoads=[-368,-226,-85,85,225]
export const pathLog=[], buildings=[],obstacles=[],treeLog=[],traffic=[],lights=[]
const spatial=new Map()
const cell=(x,z)=>Math.floor(x/32)*2000+Math.floor(z/32)
export function block(x,z,w,d,h=30,base=-2,angle=0,map=false){
 const c=Math.cos(angle),s=Math.sin(angle)
 const ob={x,z,w:w*.5,d:d*.5,h,base,angle,c,s}
 const a=Math.abs(c*w*.5)+Math.abs(s*d*.5)+5.5,b=Math.abs(s*w*.5)+Math.abs(c*d*.5)+5.5
 obstacles.push(ob); if(map)buildings.push(ob)
 for(let i=Math.floor((x-a)/32);i<=Math.floor((x+a)/32);i++)for(let j=Math.floor((z-b)/32);j<=Math.floor((z+b)/32);j++){
  let k=i*2000+j;if(!spatial.has(k))spatial.set(k,[]);spatial.get(k).push(ob)
 }
 return ob
}
export function hit(x,z,r=.35,y=.16,height=1.74){
 const nearby=spatial.get(cell(x,z)); if(!nearby)return false
 for(let o of nearby){
  if(y>=o.h||y+height<o.base)continue
  const dx=x-o.x,dz=z-o.z
  if(Math.abs(o.c*dx-o.s*dz)<o.w+r&&Math.abs(o.c*dz+o.s*dx)<o.d+r)return o
 }
 return false
}
export function valid(x,z,r=.36){
 if(!inside(x,z))return false
 if(z>-45&&z<96){
  let deck=deckAt(x,z,-.22)
  if(deck){
   if((r>1&&deck.b.kind!=='road'||Math.abs(deck.u)>deck.b.w/2-r-.12)&&deck.t>.03&&deck.t<.97)return false
  }else if(inWater(x,z,r+.12))return false
 }
 return !hit(x,z,r,floorY(x,z)+.08)
}
export function safe(x,z,r=.36){
 if(valid(x,z,r))return [x,z]
 for(let d=.8;d<150;d+=1.15)for(let i=0;i<32;i++){
  const a=i*2.39996,X=x+d*Math.cos(a),Z=z+d*Math.sin(a)
  if(valid(X,Z,r))return [X,Z]
 }
 return [0,264]
}
// Project each arrival on to a clear, forward-facing lane; a parked car must
// have enough room for its length, not just for the centre of its chassis.
export function parkingNear(x,z,yaw){
 let best,score=Infinity
 const consider=(a,b,bridge=false)=>{
  const l=len(b[0]-a[0],b[1]-a[1])
  if(l<25)return
  const dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l
  const s=clamp((x-a[0])*dx+(z-a[1])*dz,bridge?3:16,l-(bridge?3:16))
  for(let dir of [1,-1]){
   const X=a[0]+dx*s-dir*dz*2.1,Z=a[1]+dz*s+dir*dx*2.1,theta=Math.atan2(dir*dx,-dir*dz)
   const reach=dir>0?l-s:s,penalty=bridge?0:Math.max(0,48-reach)*.58
   const rank=len(X-x,Z-z)+penalty+4.9*(1-Math.cos(theta-yaw))
   if(rank>=score)continue
   let clear=true
   for(let i=-2;i<=12;i+=2)if(!valid(X+dx*i*dir,Z+dz*i*dir,1.21)){clear=false;break}
   if(clear){score=rank;best=[X,Z,theta]}
  }
 }
 for(const pts of roads)for(let i=1;i<pts.length;i++)consider(pts[i-1],pts[i])
 for(const b of bridges)if(b.kind==='road')consider([b.x,b.z],[b.X,b.Z],true)
 return best||[-82.9,272,0]
}
export function distanceTo(x,z,a,b){
 const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1)
 return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)
}
export function onPath(x,z,r=0){
 for(let {pts,w} of pathLog){
  for(let i=1;i<pts.length;i++){
   let a=pts[i-1],b=pts[i],k=w/2+r
   if(x<Math.min(a[0],b[0])-k||x>Math.max(a[0],b[0])+k||z<Math.min(a[1],b[1])-k||z>Math.max(a[1],b[1])+k)continue
   if(distanceTo(x,z,a,b)<k)return true
  }
 }
 return false
}
// Markers are at the place itself. Viewpoints include an arrival point and a target.
export const places=[
 ['E3','图书馆',0,134,0,261,0,134,12,'斜向格栅围合南北通高的中庭。沿中轴拾级而上，可以穿过书山之间的智谷。'],
 ['E4','碧河',0,0,-57,-10,12,96,13,'沿景观河漫步，两座白色拱桥连接南北两岸，向西可望见榕岛与水岸剧场。'],
 ['D3','公共实验楼',-155,142,-155,235,-155,191,9,'路过创新工场，穿过红砖拱门，庭院、连廊和另一侧的拱门连成一线。'],
 ['F3','公共教学楼',155,142,155,235,155,191,9,'绿瓦坡屋顶、红砖柱廊和开敞的内庭围合成书院。'],
 ['E5','双创中心',0,-154,0,-49,0,-136,8,'文化活动中心的白色环廊临水展开，底层通向凌云街。飞到屋顶上方能看见圆形下沉庭院。'],
 ['E2','礼仪广场',0,252,0,282,0,134,12,'沿着铺地向北望，图书馆和两侧的钟楼构成中轴主景。'],
 ['E1','南门',0,434,-31,428,-31,335,6,'沿棕榈大道进入校前广场，再向北抵达礼仪广场。'],
 ['D4','西廊桥',-171,0,-175,34,-166,-37,3,'走进有顶的连廊，透过立柱看河面上的光。'],
 ['F2','钟楼草坪',126,248,97,278,128,241,17,'钟面与游戏时间同步。傍晚时分，塔尖和表盘会先后亮起来。'],
 ['C4','榕岛',-326,42,-342,44,-317,44,4,'沿白色小桥上岛，在亭子旁看水岸剧场。'],
 ['G4','兰亭',308,20,290,-13,308,20,4,'东岸有木栈道、小岛和垂柳，适合低空环游。'],
 ['D6','体育馆',-160,-371,-124,-287,-164,-377,14,'体育馆紧邻北区田径场，可从看台一侧俯瞰跑道。'],
 ['B2','西运动场',-408,200,-408,275,-408,181,3,'沿西侧跑道慢跑，向南可到学院街区。'],
 ['D5','学生社区',-153,-180,-155,-55,-153,-164,12,'北岸的宿舍和餐厅之间布置着小庭院与休憩绿地。'],
 ['F5','东区书院',151,-174,155,-55,152,-164,13,'面向碧河的生活组团，向东是教师公寓。'],
 ['A4','西区宿舍',-404,-109,-346,-112,-406,-111,23,'沿校园西侧斜向展开的宿舍区，向南连接西车行桥。'],
 ['C1','学院楼',-302,362,-270,311,-306,374,21,'红砖立面与跨街连廊构成教学科研街区。'],
 ['F4','东廊桥',159,0,150,33,169,-38,3,'从东侧廊桥过碧河，沿岸向东可以走到兰亭。'],
 ['D1','学院楼',-153,364,-147,313,-153,390,11,'楼群和跨街连廊围成庭院，向东通往棕榈大道。'],
 ['F1','校区服务中心',158,364,98,356,132,360,8,'从校前广场向东，经过连廊到达校区服务中心。'],
 ['C3','学院庭院',-295,165,-298,227,-296,152,18,'西侧学院组团围成多个小庭院，沿着连廊向南到达学院街区。'],
 ['G3','东区学院楼',282,132,237,144,288,139,17,'经过东车行桥，沿校区东边的主路游览。'],
 ['A5','西北街区',-268,-346,-290,-337,-257,-384,10,'从这里沿弯道向南，可以到西区宿舍和碧河。'],
 ['E7','北门',0,-494,-31,-474,-31,-497,5,'穿过体育区，沿主路向南就能到达双创中心。']
].map(([code,name,x,z,sx,sz,tx,tz,ty,info])=>({code,name,x,z,sx,sz,tx,tz,ty,info}))
// Set back a little for the air modes so that the subject stays in the frame.
export const scenic={
 E1:[-16,11.5,484,0,5,426,58],E2:[0,16,323,0,13,183,54],
 E3:[0,12,279,0,15,159,58],E5:[38,47,-19,0,9,-137,56],
 D3:[-145,9.5,244,-155,12,191,63],F3:[146,9.5,244,155,12,191,63],
 D4:[-211,10,16,-167,3,0,61],F4:[129,10,-16,159,4,1,62],
 D5:[-106,31,-23,-157,19,-136,61],F5:[102,31,-23,154,19,-139,61],
 D6:[-118,48,-260,-145,11,-365,62],B2:[-386,36,279,-410,0,196,65],
 F2:[101,14,293,126,13,243,60],C4:[-343,13,9,-320,3,43,65],
 G4:[289,9,-9,308,3,20,61],A4:[-340,32,-47,-397,22,-119,61],
 A5:[-305,26,-340,-260,6,-340,63],C1:[-271,34,291,-302,10,369,66],
 D1:[-113,39,286,-155,8,366,65],F1:[92,35,317,155,11,364,64],
 G3:[230,35,67,288,20,131,64],C3:[-303,44,254,-298,14,140,63],
 E7:[20,15,-535,0,6,-478,61]
}
export function locationAt(x,z){
 const bridge=deckAt(x,z)
 if(bridge&&bridge.b.kind!=='wood')return [bridge.b.name.split(' ')[0].length===2?bridge.b.name.slice(0,2):'河畔',bridge.b.name.split(' ').at(-1)]
 if(z<73&&z> -52&&x< -279&&x> -385)return ['C4',z<0?'水岸剧场':'榕岛']
 if(z<66&&z> -47&&x<=-385)return ['B4','西岸']
 if(z<55&&z> -39&&x>248)return ['G4','兰亭水岸']
 if((Math.abs(x)<144&&z> -45&&z<44)||(z<35&&z> -36))return ['E4','碧河']
 if(x>-215&&x<-93&&z< -43&&z> -266)return ['D5','学生社区']
 if(x>91&&x<220&&z< -43&&z> -266)return ['F5','东区书院']
 if(x>226&&z>47)return [z>296?'G1':z>175?'G2':'G3','东区学院楼']
 if(x>226&&z< -43)return z< -271?['G6','北区校园']:['G5','教师公寓']
 if(Math.abs(x)<83){
  if(z>307)return ['E1',z>410?'南门':'校前广场']
  if(z>198)return ['E2','礼仪广场']
  if(z>46)return ['E3','图书馆']
  if(z< -447)return ['E7','北门']
  if(z< -270)return ['D6','北运动场']
  if(z< -36)return ['E5','双创中心']
 }
 if(x< -510&&z>0)return [z<235?'A3':'A2',z<235?'西区球场':'西南街区']
 if(x< -229&&x> -366&&z>55&&z<290)return [z>218?'C2':'C3','学院庭院']
 if(x< -356&&x> -463&&z>107&&z<277)return ['B2','西运动场']
 if(x< -85&&x> -229&&z< -270)return ['D6','体育馆']
 if(x< -230&&z< -255)return ['A5','后勤服务区']
 if(x>30&&z< -282)return ['F6','北区校园']
 if(Math.abs(x)>85&&Math.abs(x)<226&&z>293)return x<0?['D1','学院楼']:['F1','校区服务中心']
 if(x< -85&&x> -226&&z>207&&z<292)return ['D2','钟楼草坪']
 let min=Infinity,place=places[0]
 for(const p of places){const d=(p.x-x)**2+(p.z-z)**2;if(d<min){place=p;min=d}}
 return [place.code,place.name]
}

