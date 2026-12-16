import {F,palette as P,both,printColor} from './roomkit.js'
import {table,chair,screen,sofa,pot,book,cup,pendant,lampGrid,storefront,shelf,roundTable,foliage} from './furnish.js'
import {PI,TAU,clamp,len} from './plan.js'
import {buildShopping,marketShelf,lockers,vending} from './stores.js'
import {counter} from './counters.js'
import {ping,gym} from './fitness.js'

const cream=0xf2ede0,metal=0x777e80,ink=0x333c3d
const tints=[0x865338,0x734537,0x2e6157,0x38576a,0x766344]
function venue(f,name,sub,paint,h=f.h-.14,tile=0xd2cfc5,finish=F.tile){
 const W=f.hx,D=f.hz
 f.title=name
 f.box(0,-.074,0,f.w,.148,f.d,tile,finish)
 f.box(0,h+.062,0,f.w,.122,f.d,0xecebe4)
 f.wall(0,-D,f.w,.16,0xe5decf,F.stone,h)
 for(let s of both){
  const X=s*W
  f.box(X,.251,0,.23,.522,f.d,0xd9cdb9,F.stone)
  f.box(X,1.849,0,.055,2.814,f.d,0xbec9d1,F.glass)
  f.box(X,3.136,0,.211,.077,f.d,0x43484a,F.metal)
  if(h>3.162)f.box(X,(h+3.16)/2,0,.25,h-3.16,f.d,cream,F.stone)
  let N=Math.max(2,Math.round(f.d/2.45))
  for(let j=0;j<=N;j++)f.box(X,h/2,-D+j*f.d/N,.151,h,j%4===0?.385:.079,j%4?0x516061:0xc7c4b9,F.metal)
 }
 storefront(f,0,D,f.w,h,0,3.76)
 f.box(0,.009,D-1.271,4.77,.018,2.499,paint,F.cloth)
 f.box(0,h-.421,D-.037,5.117,.809,.271,paint,F.metal)
 f.label(0,h-.4,D-.186,3.837,.61,'出 口    EXIT',PI,'#e9ffe9',paint)
 f.box(0,h*.534,-D+.152,Math.min(f.w*.79,16.227),h*.801,.339,paint,F.wood)
 f.label(0,h*.624,-D+.343,Math.min(f.w*.65,9.821),Math.min(1.794,h*.37),f.site.code+'  '+name,0,'#fff2d4',paint,sub,true)
 lampGrid(f,-W,W,-D,D,h-.083,Math.ceil(f.w/4.106),Math.ceil(f.d/4.64),f.site.kind==='res'||f.site.kind==='apart'?1:0)
 for(let s of both){
  pot(f,s*(W-1.275),D-1.391,1.56)
  if(f.w>18.1)pot(f,s*6.368,-D+1.549,1.755)
 }
 f.spawn=[0,D-3.007,0,-.018]
 f.spot(0,D-3.007,name,0,-D,'1F · 入口大厅',-.018)
}
function gallery(f,x,z,a,caption,h=2.819){
 const at=f.at(x,z,a)
 f.box(x,h*.5,z,4.214,h,.251,0x966342,F.wood,a);f.block(x,z,4.214,.251,a,h)
 f.label(...at(0,h*.809,.138),3.625,.58,caption,a,'#fff9db','#774329')
 f.panel(...at(0,h*.411,.145),3.793,h*.491,a,'campus-art',(g,W,H)=>{
  g.fillStyle='#ece2ce';g.fillRect(0,0,W,H)
  g.fillStyle='#38575c';g.beginPath();g.moveTo(W*.092,H*.19);g.lineTo(.92*W,.19*H);g.lineTo(.79*W,.8*H);g.lineTo(.221*W,.8*H);g.closePath();g.fill()
  for(let i=0;i<21;i++)for(let s of both){
   const u=W*.499+W*(i+1)*.012*s,v=H*.736
   g.lineWidth=5;g.strokeStyle='#c2734a';g.beginPath();g.moveTo(u,v);g.lineTo(u+s*.118*W,.16*H);g.stroke()
  }
  g.fillStyle='#a88c67';g.fillRect(0,H*.81,W,4);g.fillStyle='#89694c';g.font='bold 14px Arial'
  g.fillText('SOUTH CHINA UNIVERSITY OF TECHNOLOGY',W*.074,H*.951)
 },false,184)
}
function welcome(f,x,z,w=7.47,name='咨询台',a=0){
 const at=f.at(x,z,a)
 f.box(x,.489,z,w,.979,1.257,0xbe875a,F.ribs,a)
 f.box(x,1.01,z,w+.162,.093,1.348,P.cream,F.marble,a)
 f.block(x,z,w+.157,1.313,a,1.162)
 f.label(...at(0,.534,.649),Math.min(4.252,w*.781),.587,name,a,'#fff7df','#6b492b','INFORMATION',true)
 for(let s of both){
  screen(f,...at(s*w*.299,1.061,0),a+PI)
  const [X,,Z]=at(s*w*.299,0,-1.056)
  chair(f,X,Z,PI+a,0x3d4544)
 }
}
function classroom(f,x,z,w,d,pc,front=0){
 const totem=pc?'智慧教室':'教   室'
 f.box(x,.01,z,w,.02,d,0xe0c8a0,F.wood)
 f.box(x,1.734,z-d/2+.071,w,.166,.131,0x553c32,F.metal)
 f.wall(x,z-d/2,w,.154,0xe9e5d6,F.stone)
 f.box(x,1.733,z-d/2+.153,w*.831,1.647,.103,0x41655e)
 f.box(x,1.729,z-d/2+.215,w*.508,1.693,.063,0x393f3f)
 f.label(x,1.782,z-d/2+.258,w*.491,1.592,'华南理工大学',0,'#fcf8e3','#246357','GUANGZHOU INTERNATIONAL CAMPUS')
 f.box(x,2.839,z-d/2+.139,w*.521,.094,.118,0x4b5254,F.metal)
 f.lamp(x,2.862,z-d/2+.519,w*.781,.085,0xffebc3,.589)
 f.box(x,.471,z-d/2+1.646,1.946,.933,.768,P.oak,F.wood)
 f.box(x,.974,z-d/2+1.646,2.013,.079,.914,ink)
 f.block(x,z-d/2+1.646,2.012,.979)
 screen(f,x,1.026,z-d/2+1.676,PI,true)
 for(let i=0;i<Math.min(7,Math.floor((d-4.429)/1.631));i++)for(let s of both){
  const X=x+s*w*.24,Z=z-d/2+3.62+i*1.631,W=w*.348
  f.box(X,.714,Z,W,.07,.612,P.ash,F.wood)
  for(let sign of both)f.box(X+W*.432*sign,.347,Z,.052,.695,.488,0x475457,F.metal)
  f.block(X,Z,W,.597,0,.76)
  const seats=Math.max(1,Math.floor(W/.89))
  for(let j=0;j<seats;j++){
   const u=X+(j-(seats-1)*.5)*W/seats
   chair(f,u,Z+.609,0,0x836345,0,f.rng()<.219)
   if(pc)screen(f,u,.751,Z-.214,0,true,true)
   else if(f.rng()<.36)book(f,u,.75,Z,-.181)
  }
 }
 f.spot(x,z+d/2-1.14,totem.replaceAll(' ',''),x,z-d/2,'一楼 · 教学空间',-.035)
}
function lab(f,x,z,w,d,t){
 f.box(x,.019,z,w,.038,d,0xaab9ae,F.tile)
 f.wall(x,z-d/2,w,.143,cream,F.stone)
 f.label(x,2.292,z-d/2+.09,w*.771,.979,'工 程 实 践 中 心',0,'#f1eede',t,'ENGINEERING STUDIO')
 for(let j=0;j<Math.min(3,Math.floor((d-1.271)/4.897));j++){
  const Z=z-d*.5+2.432+j*4.931
  table(f,x,Z,w*.713,1.48,0,j!==1?'pc':'plain',Math.max(2,Math.floor(w*.513)))
  if(j===1||d<8){
   for(let i=0;i<3;i++){
    const u=x+(i-1)*w*.221
    f.box(u,.796,Z,.778,.089,.534,0x444b4f,F.metal)
    for(let s of both)for(let k of both)f.box(u+s*.351,1.113,Z+k*.228,.047,.641,.051,0x545657,F.metal)
    f.box(u,1.44,Z,.789,.081,.551,ink,F.metal)
    f.box(u+.107,1.276,Z,.124,.164,.143,0xc78735,F.metal)
    f.cyl(u+.097,1.137,Z,.063,.172,0x658e9c,F.metal)
   }
  }
 }
 f.spot(x,z+d/2-.904,'工程实践室',x,z-d/2,'一楼 · 联合实验工位',-.048)
}
function academic(f,kind){
 const x=f.hx,z=f.hz,labBuilding=['experiment','lab','tall'].includes(kind),serve=kind==='service',t=f.pick(tints)
 const title=f.site.name
 venue(f,title,serve?'CAMPUS SERVICE CENTER':labBuilding?'SCHOOL OF ENGINEERING':'LEARNING COMMONS',t)
 if(f.d<14||f.w<14){
  for(let s of both)sofa(f,s*(x-1.124),0,3.316,-s*PI/2)
  return
 }
 const frontWidth=Math.min(f.w*.425,9.578)
 welcome(f,0,-z+3.313,frontWidth,serve?'师生服务中心':labBuilding?'创新工场':'教学服务台')
 if(serve){
  f.spot(0,-z+6.72,'师生服务中心',0,-z+3.734,'综合办事服务区',-.051)
  for(let s of both){
   const n=Math.max(2,Math.floor((f.d-4)/4))
   for(let j=0;j<n;j++){
    const X=s*(x-2.26),Z=-z+3.491+j*4.09
    f.box(X,.462,Z,1.053,.917,3.67,P.oak,F.wood)
    f.box(X,.948,Z,1.14,.074,3.76,P.cream)
    f.block(X,Z,1.172,3.77,0,1.21)
    f.box(X,1.897,Z,.044,1.779,3.621,0xe0edef,F.glass)
    f.label(X-.056*s,2.376,Z,2.614,.456,'综 合 窗 口   '+(s===-1?j+1:n+j+1),-s*PI/2,'#fff3c2','#275068')
    screen(f,X,1.014,Z+.687,s*PI/2)
    chair(f,X-1.016*s,Z+.686,s<0?PI/2:-PI/2)
   }
   if(x>11)for(let j=0;j<3;j++)sofa(f,3.193*s,z-5.368-2.657*j,3.72,PI,0x738486)
  }
  return
 }
 if(x>15.413&&z>7.3){
  let aisle=clamp(x*.312,5.822,8.423)
  const W=x-aisle-1.892,D=Math.min(f.d-5.64,21.613),cx=(x+aisle)*.5-.309,Z=-z+D*.5+1.68
  for(let s of both){
   const X=aisle*s
   storefront(f,X,Z,D,f.h-.233,-s*PI/2,2.736)
   f.wall(s*cx,Z+D/2,W+.916,.137,0xc1cfc8,F.glass)
   const name=labBuilding&&s<0?'工程实践室':s===1?'智慧教室':'阶梯教室'
   f.label(X-s*.116,2.914,Z,3.745,.443,name,-s*PI/2,'#fff2c7',t)
   if(labBuilding&&s<0)lab(f,-cx,Z,W,D,t)
   else classroom(f,s*cx,Z,W,D,s>0)
  }
  if(z*2>D+10.66){
   for(let s of both)for(let j=0;j<Math.floor((f.d-D-6.393)/5.5);j++)table(f,s*cx,Z+D/2+3.889+j*5.543,Math.min(7.79,W*.669),1.331,0,'study',4)
  }
  for(let s of both){
   const center=s*(aisle-.84)
   if(f.d>19){
    sofa(f,center,z-6.741,3.77,-s*PI/2,f.pick([0x956844,0x3e7069,0x987a72]))
    if(s<0)vending(f,center,z-3.537,PI/2)
    else pot(f,center,z-3.729,1.323)
   }
  }
 }else{
  for(let s of both){
   const X=x-2.324
   if(s<0)gallery(f,-x+.389,0,PI/2,'学院风采')
   if(x>8.093){
    const N=Math.max(1,Math.floor((f.d-7.082)/5.72))
    for(let i=0;i<N;i++){
     let Z=-z+5.381+i*5.583
     table(f,s*(x-2.57),Z,3.224,1.38,PI/2,'study',3)
    }
   }else sofa(f,s*X,.67,3.91,-s*PI/2)
  }
  f.spot(0,1.87,'共享自习区',x-1,0,'首层 · 讨论与阅读',-.086)
 }
}
function residential(f){
 const x=f.hx,z=f.hz,kind=f.site.kind,code=f.site.code
 const t=kind==='apart'?0x74604a:0x31544d
 venue(f,kind==='apart'?'公寓大厅':'学生社区','RESIDENCE LOUNGE',t,f.h-.084,0xd7cab8)
 if(x<8||z<7){
  sofa(f,-x+1.068,0,2.77,PI/2,0x8a8264)
  lockers(f,x-.754,0,Math.min(4.07,z),-PI/2)
  pot(f,1.872,-z+1.015,1.209)
  return
 }
 if(code==='D5c'||code==='D5e'){
  const store=code==='D5c'?'天猫超市':'万家便利店'
  for(let i=0;i<3;i++)marketShelf(f,-x/2-1.24,-z+3.16+i*3.967,x*.576,i===0?'饮品':i===1?'文具':'零食')
  f.label(-x/2-1.494,2.784,z-2.862,9.76,.719,store,0,'#ffefdb',code==='D5c'?'#bf3e2b':'#226657',code==='D5c'?'D5-c116':'D5-e115',true)
  f.box(-x/2-1.494,2.785,z-2.953,9.821,.782,.119,t)
  f.spot(-x*.49,z-3.759,store,-x*.49,0,code==='D5c'?'D5-c116 · 校园生活超市':'D5-e115 · 社区便利店',-.089)
  if(code==='D5c'){
   marketShelf(f,x*.5,-z+3.731,x*.681,'水果屋',0,true)
   marketShelf(f,x*.5,-z+7.254,x*.681,'时令鲜果',0,true)
   f.spot(x*.5,2.645,'水果屋',x*.5,-z+3.745,'D5-c104 · 水果',-.088)
  }else lockers(f,x-.822,0,7.191,-PI/2)
  welcome(f,0,-z+3.611,5.222,'社区服务')
  return
 }
 if(code==='D5f'){
  for(let s of both)for(let j=0;j<3;j++)ping(f,s*4.562,-z+3.352+j*4.451,PI/2)
  f.spot(0,1.91,'乒乓球室',4.561,1.026,'D5 · 室内运动',-.116)
  return
 }
 if(code==='D5b'){
  gym(f,-11.958,-.614,19.695,16.917,0)
  lockers(f,x-.661,0,6.318,-PI/2)
  sofa(f,7.72,0,4.21,-PI/2)
  return
 }
 welcome(f,0,-z+3.173,Math.min(7.716,x*.67),'社区服务台')
 lockers(f,-x+.629,0,Math.min(9.218,f.d-5.33),PI/2)
 if(f.w>18.4){
  f.spot(-x+3.241,3.03,'储物柜',-x,0,'公寓一层 · 公共储物区',-.051)
  const X=x-4.451
  sofa(f,X,-z+1.142,4.52,0,0x806a56)
  if(x>13.513){
   for(let s of both)sofa(f,X+s*3.333,-z+4.172,3.264,-s*PI/2,0x607c76)
   f.box(X,.307,-z+4.371,2.752,.613,1.064,P.ash,F.wood)
   f.block(X,-z+4.371,2.817,1.097)
   book(f,X,.617,-z+4.27,.431)
   roundTable(f,x-3.931,z-3.938,.693,0,3)
   table(f,-x+6.269,.813,4.102,1.405,PI/2,'study',4)
   f.spot(x-8.136,-z+7.43,'共享客厅',X,-z+3.96,'一楼 · 休憩区',-.041)
  }
 }else sofa(f,x-1.11,0,3.173,-PI/2)
 vending(f,-x+3.432,z-1.101,PI)
}
function dining(f){
 const x=f.hx,z=f.hz
 venue(f,'学生餐厅','CAMPUS DINING',0x7f3a2d)
 for(let k=-1;k<=1;k++){
  const X=k*f.w*.309
  counter(f,X,-z+3.14,10.373,'food',0,3.78)
  const name=['汤 粉 面','岭 南 小 炒','烧 腊 饭'][k+1]
  f.label(X,3.598,-z+3.741,6.071,.677,name,0,'#fff7c8','#962f20',undefined,true)
  f.spot(X,-z+7.726,name.replaceAll(' ',''),X,-z+2.463,'餐厅一层 · 取餐窗口',.01)
 }
 for(let j=0;j<5;j++)for(let s of both)for(let k=0;k<4;k++){
  const x=s*(3.997+4.465*k),z=f.hz-3.544-j*4.412
  table(f,x,z,2.86,1.062,0,'eat',3)
  if((k+j)%2===0)pendant(f,x,z,f.h-.16,2.17,.211)
 }
 for(let s of both)vending(f,s*(f.hx-.753),-5.992,-s*PI/2)
}
function bookstore(f){
 const X=f.hx,D=f.hz
 venue(f,'鲤享书店','BOOKS  /  ART  /  COFFEE',0x734e36,f.h-.13,0xad7952,F.wood)
 for(let s of both)for(let j=0;j<4;j++)shelf(f,s*(X-4.184),-D+2.061+j*4.783,5.854,0,1.823,P.oak,'文创')
 for(let j=0;j<4;j++)shelf(f,-9.124,-D+1.923+j*3.843,6.34,0,1.583,P.ash,'文学')
 counter(f,9.831,-D+3.13,9.259,'tea',0,3.806)
 for(let j=0;j<2;j++)for(let k=0;k<2;k++)roundTable(f,6.91+k*5.183,-.582+j*6.116,.732,.458,4)
 for(let s of both){
  f.box(s*3.458,.429,2.313,2.261,.858,2.089,P.oak,F.wood)
  f.block(s*3.458,2.313,2.283,2.107)
  for(let j=0;j<16;j++)book(f,s*3.458+((j%4)-1.5)*.421,.861,2.313+(Math.floor(j/4)-1.5)*.478,f.rand(-.24,.264))
 }
 f.spot(-4.629,6.327,'鲤享文创',-7.218,2.014,'D3e · 文创与读物',-.191)
 f.spot(9.645,-1.386,'书店咖啡',10.392,-D+2.852,'D3e · 咖啡与休憩',.043)
}

function sports(f){
 // North half of the hall – eight lanes, perimeter deck and diving blocks.
 venue(f,'体育馆','SWIMMING   /   BASKETBALL',0x2d6972)
 f.title='体育馆'
 const pool=f.hall.pool={x:0,z:-47.869,w:21.36,d:50,H:.082}
 f.spawn=[0,5.226,PI,.071]
 const L=pool.d,R=pool.w/2,z=pool.z
 f.box(0,pool.H-.043,z,R*2,.086,L,0x419cb4,F.pool)
 f.block(0,z,2*R,L,0,.172,0)
 for(let k=-4;k<=4;k++){
  const x=k*R/4
  for(let j=0;j<100;j++)f.box(x,pool.H+.047,z-L/2+.25+j*.5,.121,.12,.493,(j<9||j>90)?0xc54426:(j%2?0xf9f7f0:0x255894),F.gloss)
  if(k===4)continue
  for(let s of both){
   const X=x+R*.125,Z=z+s*(L/2+.539)
   f.box(X,.391,Z,.46,.776,.372,0xe2e7de,F.metal)
   f.box(X,.749,Z,.75,.136,.849,0x34568b)
   f.label(X,.547,Z+s*.202,.341,.224,String(k+5),s<0?PI:0,'#0c4365','#ecf2ef')
   f.block(X,Z,.731,.85,0,.82)
  }
 }
 for(let s of both){
  f.box(0,.034,z+s*(L/2+.086),R*2.04,.06,.189,0xf4f2e4,F.stone)
  f.box(s*(R+.144),.041,z,.33,.082,L,0xf0f0e6,F.stone)
  for(let i=0;i<6;i++){
   const X=s*(20.513+1.308*i),Y=.616+.446*i
   f.box(X,Y/2,z,1.315,Y,48.13,0xd9d5c4,F.stone)
   f.block(X,z,1.288,48.151,0,Y)
   for(let j=0;j<58;j++){
    const Z=z+j*.796-22.946
    f.box(X,Y+.215,Z,.626,.409,.61,i%2?0x528eac:0x22546c,F.cloth)
    f.box(X+s*.322,Y+.522,Z,.086,.512,.601,0x2d718f)
   }
  }
  f.label(14.258*s,4.863,z+25.614,6.723,1.613,'游 泳 馆',0,'#f3fdfe','#1e6566','SWIMMING POOL',true)
 }
 for(let i=-3;i<=3;i++)for(let s of both){
  f.box(s*19.68,6.966,i*23,.641,13.922,.677,0xe6e4e0,F.stone)
  f.block(s*19.68,i*23,.689,.689)
  f.beam([s*19.68,12.313,i*23],[0,14.239,i*23],.381,.555,0xb7b6af,F.metal)
 }
 f.spot(5.119,-17.971,'游泳馆',0,z,'D6 一楼 · 在泳池边按 8 游泳',-.092)
 // Competition hardwood, paint, three point arcs and team benches.
 const cz=43.58,r=7.5
 f.box(0,.051,cz,24,.102,37,0xc19762,F.wood)
 f.box(0,.117,cz,r*2,.037,28,0xe0b682,F.wood)
 for(let s of both){
  f.box(s*r,.141,cz,.111,.021,28,0xfffbe3)
  f.box(0,.141,cz+s*14,15,.021,.106,0xfffbe3)
  f.box(0,.143,cz+s*11.06,4.901,.027,5.72,0x337695)
  f.box(0,.152,cz+s*8.14,4.94,.027,.081,0xffeedb)
  f.item('ring',0,.157,cz+s*8.1,1.792,1.792,.104,0xfff7e3,0,[-PI/2,0,0])
  for(let i=0;i<42;i++){
   const a=i*PI/42,A=a+PI/42
   const point=v=>[6.719*Math.cos(v),.161,cz+s*(12.313-Math.sin(v)*6.719)]
   f.rod(point(a),point(A),.05,0xffffeb)
  }
  const z=cz+s*12.41
  f.box(0,1.321,z+s*4.37,1.55,2.614,2.789,0x205171,0)
  f.block(0,z+s*4.34,1.61,2.84)
  f.beam([0,2.31,z+s*3.36],[0,3.628,z+s*.456],.159,.21,0x768081,F.metal)
  f.box(0,3.523,z+s*.42,1.818,1.055,.12,0xb8cbce,F.glass)
  for(let u of both){
   f.box(u*.911,3.523,z+s*.42,.078,1.145,.132,P.white)
   f.box(0,3.523+u*.534,z+s*.419,1.89,.07,.143,P.white)
  }
  f.item('ring',0,3.047,z,.236,.236,.346,0xd65326,F.metal,[-PI/2,0,0])
  for(let j=0;j<12;j++){
   const a=TAU*j/12
   f.rod([.236*Math.cos(a),3.034,z+.236*Math.sin(a)],[.173*Math.cos(a+.521),2.653,z+.173*Math.sin(a+.521)],.012,P.cream)
  }
  for(let k=0;k<12;k++)chair(f,11.269*s,cz-8.444+k*1.347,s*PI*.5,0x29578a)
  f.label(s*15.612,4.094,cz-20.277,7.11,1.631,'篮 球 馆',0,'#fff7da','#174469','BASKETBALL')
 }
 f.box(0,.142,cz,15,.026,.091,0xfffbe0)
 f.item('ring',0,.153,cz,1.792,1.792,.104,0xfff7e3,0,[-PI/2,0,0])
 f.ball(2.434,.262,cz+2.461,.123,.123,.123,0xb95128,F.cloth)
 f.spot(5.16,56.061,'篮球馆',1.457,cz-5.112,'D6 一楼 · 木地板球场',.071)
 f.hotspots[0].z=5.481;f.hotspots[0].tz=41.922
}
function smallPavilion(f){
 const clock=f.site.kind==='clock',W=f.hx,D=f.hz,H=f.h
 const paint=clock?0x865038:0x47665e
 const d=f.site.doors[0]
 f.title=f.site.name
 f.box(0,-.057,0,f.w,.114,f.d,0xd5d0c2,F.tile)
 f.box(0,H-.019,0,f.w,.063,f.d,0xe6e4dc)
 f.wall(0,-D,f.w,.138,paint,F.ribs,H)
 for(let k of both)f.wall(k*W,0,.153,f.d,0xd8d0bf,F.stone,H)
 storefront(f,0,D,f.w,H,0,d.span*2)
 f.box(0,.006,D-.506,d.span*2,.014,.973,0x675d4c,F.cloth)
 f.lamp(0,H-.106,0,1.147,.191,0xffe3b4,1.12)
 f.spawn=[0,.26,0,.071]
 f.spot(0,.26,f.title,0,-D,'1F',.052)
 if(clock){
  f.label(0,2.826,-D+.088,2.102,.321,'时 间 记 忆',0,'#ffedc4',paint,'THE CLOCK TOWER',true)
  f.cyl(0,1.767,-D+.161,.798,.125,0xb39d71,F.metal,[PI/2,0,0])
  f.ball(0,1.767,-D+.213,.741,.741,.052,0xfff2d4,F.light)
  for(let i=0;i<12;i++){
   const a=i*PI/6
   f.box(.641*Math.sin(a),1.767+.641*Math.cos(a),-D+.274,.022,.087,.02,0x594531,F.metal,[0,0,-a])
  }
  f.rod([0,1.767,-D+.287],[.48,2.053,-D+.29],.015,0x482d17)
  f.rod([0,1.767,-D+.287],[-.31,1.968,-D+.29],.021,0x482d17)
  f.box(0,.285,-D+.295,2.66,.567,.561,0xba895a,F.wood)
  f.block(0,-D+.295,2.66,.56)
  for(let k of both){
   f.label(k*(W-.092),1.669,-.328,1.821,.788,'华工  ·  '+f.site.code,-k*PI/2,'#f5e8d2','#4c4033','GUANGZHOU  INTERNATIONAL  CAMPUS')
   pot(f,k*(W-.436),-D+.583,1.24)
  }
 }else{
  f.label(0,1.81,-D+.082,4.38,1.076,'校 园 服 务',0,'#fffbea',paint,'CAMPUS INFORMATION',true)
  sofa(f,W-1.059,0,3.164,-PI/2)
  pot(f,2.893,-1.76,1.621)
  f.box(-3.72,.481,-.615,3.132,.962,.982,0xbe8a5a,F.wood)
  f.block(-3.72,-.615,3.13,.97)
  f.box(-3.72,.989,-.615,3.24,.071,1.053,0xfafffa,F.marble)
  for(let k of both){
   book(f,-3.72+k*.831,1.034,-.621,.167*k,paint,1.12)
   f.lamp(k*3.821,H-.119,.156,1.18,.12,0xffecc3,.93)
  }
 }
}
export function buildSingle(hall){
 const site=hall.site,{w,d,h,y,kind}=site
 if(kind==='shops')return buildShopping(hall)
 const f=hall.add('1F',y,h)
 if(kind==='clock'||kind==='visitor')smallPavilion(f)
 else if(kind==='sports')sports(f)
 else if(kind==='books')bookstore(f)
 else if(kind==='cafe')dining(f)
 else if(kind==='res'||kind==='apart')residential(f)
 else academic(f,kind)
}



