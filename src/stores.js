import {F,palette as P,both,printColor} from './roomkit.js'
import {PI,TAU,len,clamp} from './plan.js'
import {chair,table,screen,sofa,pot,lampGrid,tree,foliage,pendant,roundTable,storefront,cup,book} from './furnish.js'
import {counter,shopSign,cabinet,cafes} from './counters.js'
import {gym} from './fitness.js'

const dark=0x242629,wood=0xca8b47,stone=0xe6e2d8,ink='#f8f2e6'
function signboard(b,x,y,z,w,h,label,sub,a=0,t=0x27443d,fg=ink){
 const at=b.at(x,z,a)
 b.box(x,y,z,w,h,.16,t,0,a)
 b.label(...at(0,y,.091),w*.96,h*.881,label,a,fg,t,sub,true)
 b.lamp(...at(0,y-h*.523,0),w*.93,.056,0xffe2ac,.28,a)
}
export function vending(b,x,z,a=0,t=0xb93327){
 const at=b.at(x,z,a)
 b.box(x,1.066,z,1.252,2.132,.757,t,F.metal,a)
 b.box(...at(-.091,1.326,.382),.927,1.264,.077,0xf1f0e6,F.stone,a)
 b.box(...at(.467,1.333,.419),.126,.381,.069,0x252c2f,F.gloss,a)
 b.box(...at(-.012,.399,.396),.817,.318,.047,0x222a2b,0,a)
 for(let j=0;j<5;j++)for(let i=0;i<7;i++){
  const u=-.471+i*.126,h=.848+.247*j
  b.cyl(...at(u,h,.446),.046,.175,[0xb12326,0x449654,0xf19a30,0x3074a1,0xbad7d9][(i+3*j)%5],0,0,'rod')
  b.cyl(...at(u,h+.09,.446),.031,.024,0xeff1ed,0,0,'rod')
  b.cyl(...at(u,h-.01,.446),.0467,.053,0xdeebdf,0,0,'rod')
 }
 b.label(...at(-.088,2.015,.393),.806,.141,'饮 料   /   DRINKS',a,'#fff6dc',t,undefined,true)
 b.block(x,z,1.266,.95,a,2.15)
}
export function lockers(b,x,z,w=4.4,a=0,food=false){
 const at=b.at(x,z,a),H=food?1.25:2.288,rows=food?2:5,columns=Math.max(2,Math.floor(w/.583)),t=food?0xe89b39:0x248790
 b.box(x,H*.5,z,w,H,.568,t,0,a)
 for(let j=0;j<columns;j++)for(let i=0;i<rows;i++){
  const u=-w/2+(j+.5)*w/columns,y=(i+.5)*H/rows
  b.box(...at(u,y,.298),w/columns-.017,H/rows-.021,.044,food?j%2?0xeea72b:0xea8544:0xe7edec,F.metal,a)
  b.box(...at(u+w/columns*.386,y,.343),.042,.156,.028,P.black,0,a)
  if(food)b.label(...at(u,y,.324),.381,.161,'取餐 '+(j+1+i*columns),a,'#32241f',j%2?'#eea72b':'#ea8544')
 }
 if(food){
  b.box(...at(0,H+.037,0),w+.128,.074,.769,0x352f25,F.wood,a)
  for(let i=0;i<3;i++){
   b.box(...at((i-1)*w*.296,H+.27,0),.26,.4,.19,0xd4a572,F.wood,a)
   b.box(...at((i-1)*w*.296,H+.27,.102),.083,.197,.023,0xcf3c25,0,a)
  }
 }
 b.block(x,z,w,.767,a,H+.21)
}
function selfOrder(b,x,z,a=0){
 const at=b.at(x,z,a)
 b.box(x,.053,z,.685,.106,.549,0x272a29,F.metal,a)
 b.box(x,.757,z,.182,1.456,.163,0x3d4142,F.metal,a)
 b.box(x,1.362,z,.65,1.418,.136,0xf3efeb,F.gloss,a)
 b.box(...at(0,2.161,0),.648,.239,.14,0xce2226,0,a)
 b.label(...at(0,2.166,.074),.541,.172,'M   点餐',a,'#ffde52','#ce2226',undefined,true)
 b.box(...at(0,1.436,.068),.594,1.067,.023,0x1b1b1b,0,a)
 b.panel(...at(0,1.44,.088),.531,.992,a,'order-menu',(g,w,h)=>{
  g.fillStyle='#fff3e7';g.fillRect(0,0,w,h)
  g.fillStyle='#ecac2d';g.fillRect(0,h*.54,w,h*.46)
  g.textAlign='center';g.font='bold 20px Arial,"Microsoft YaHei"';g.fillStyle='#472215';g.fillText('自助点餐',w/2,h*.139,w*.916)
  g.font='bold 10px Arial';g.fillText('ORDER HERE',w*.5,h*.211,w*.818)
  g.fillStyle='#e79c38';g.beginPath();g.ellipse(w*.5,h*.44,.298*w,h*.128,0,0,TAU);g.fill()
  for(let j=0;j<5;j++){
   g.fillStyle=['#92a831','#754424','#ffb92b','#854727','#d48e45'][j]
   g.fillRect(w*.223,h*(.41+j*.041),w*.554,h*.042)
  }
  g.fillStyle='#fff8ea';g.fillRect(w*.129,h*.742,w*.742,h*.172)
  g.fillStyle='#502324';g.font='bold 14px Arial';g.fillText('开始   START',w*.5,h*.845,w*.664)
 },true,262)
 b.box(...at(.107,.803,.116),.181,.079,.11,0x252529,F.gloss,a)
 b.block(x,z,.639,.539,a,2.273)
}
function diner(b,x,z,w,d,key,number){
 const h=4.096,mc=key==='mc',coff=['tea','luck'].includes(key),q=cafes[key]
 const front=z+d/2,back=z-d/2
 b.box(x,.023,z,w,.046,d,mc?0xcfc5b7:coff?0xb58d69:0x938476,coff?F.wood:F.tile)
 b.box(x,h,z,w+.154,.123,d,mc||key==='noodle'?0x4c3625:0xf0e9dc,mc||key==='noodle'?F.slats:0)
 for(let s of both){
  b.wall(x+s*w/2,z,.143,d,mc?0xc8843e:coff?0xe1cbb3:0x87664b,F.wood,h)
  b.box(x+s*(w/2-.088),.36,z,.045,.682,d,0x452d1d,F.wood)
 }
 b.wall(x,back,w,.147,0x785539,F.wood,h)
 storefront(b,x,front,w,3.149,0,3.159,0x24282a)
 shopSign(b,x,3.628,front+.125,w,.903,key)
 const width=Math.min(w-1.518,10.857)
 counter(b,x,back+2.878,width,key,0,h-.085)
 const CX=x+(mc?.52:-.422),CZ=back+7.757
 b.spot(mc?x+1.34:key==='noodle'?x-1.26:CX,mc?front-2.931:key==='noodle'?front-5.054:CZ,q.sub==='麦当劳'?'麦当劳':key==='noodle'?'遇见小面':key==='luck'?'瑞幸咖啡':q.title,mc?x-2.306:key==='noodle'?x+1.028:x-.516,mc?back+6.841:key==='noodle'?back+8.547:back+2.781,number+' · '+(mc?'自助点餐与取餐区':key==='noodle'?'重庆小面':'饮品与休息区'),mc?-.051:key==='noodle'?-.079:.045)
 for(let s of both){
  const u=x+s*(w*.5-1.992)
  for(let j=0;j<(d>22?4:2);j++){
   const v=back+9.637+j*3.88
   if(v>front-2.1)continue
   if(!coff)table(b,u,v,2.15,1.006,0,'eat',2,0xe0ad72)
   else roundTable(b,u,v,.628,.338,3)
   if(mc){
    for(let k of both){
     b.cyl(u+.239*k,2.667,v,.046,1.647,0xffefcc,F.light)
     b.cyl(u+.239*k,3.774,v,.032,.619,dark,F.metal)
    }
    b.pool(u,v,2.787,2.662,.651)
    b.cyl(u,.765,v,.098,.013,0x565552,F.metal)
   }else pendant(b,u,v,h,2.55,.244,key==='noodle'?0x5f3923:0x234454)
   if(key==='noodle'){
    b.cyl(u,.861,v,.142,.17,0xc3281d,F.gloss,0,'vas')
    b.cyl(u,.95,v,.137,.018,0xfcb34c)
    b.box(u+.363,.913,v,.204,.303,.156,P.oak,F.wood)
    for(let k=-2;k<=2;k++)b.cyl(u+.363+k*.021,1.092,v,.008,.19,P.cream,0,0,'rod')
   }
  }
  b.box(x+2.051*s,4.017,z,.062,.075,d*.907,0x2d2a28)
  for(let j=0;j<7;j++){
   const v=back+2.86+j*(d-4.131)/7
   b.cyl(x+2.051*s,3.898,v,.066,.206,dark)
   b.cyl(x+2.051*s,3.784,v,.054,.023,0xffe2b4,F.light)
   b.pool(x+2.051*s,v,2.911,2.798,.513)
  }
 }
 if(mc){
  for(let s of both)selfOrder(b,x+w*.5-2.183+s*.863,front-1.361)
  lockers(b,x-w*.5+2.119,front-1.027,3.381,0,true)
  b.label(x-w*.5+2.127,2.34,front-.564,2.532,.369,'取餐  /  PICK UP',0,'#ffe2a6','#242626',undefined,true)
  const X=x-w/2+.144
  b.box(X,2.071,front+.172,1.266,4.098,.392,0x373734)
  b.panel(X,2.368,front+.433,1.221,1.43,0,'arch',(g,W,H)=>{
   g.fillStyle='#252725';g.fillRect(0,0,W,H);g.strokeStyle='#ffca32';g.lineWidth=W*.089
   for(let s of both){g.beginPath();g.ellipse(W*(.5+s*.182),H*.818,.186*W,.688*H,0,PI,TAU);g.stroke()}
  },true,198)
 }else if(key==='noodle'){
  for(let j=0;j<3;j++){
   const u=x-w*.5+.152
   b.label(u,1.94,z+3.879*(j-1),1.576,2.132,['川 渝 风 味','一 碗 小 面','红 碗 豌 杂'][j],PI/2,'#5e291b','#ead1ac','遇见小面')
  }
  for(let s of both)pot(b,x+s*w*.367,front-1.238,1.361)
 }
}
export function marketShelf(b,x,z,w,tag='',a=0,fruit=false){
 const at=b.at(x,z,a)
 const level=fruit?3:5,h=.142+level*.343
 b.box(x,h*.5,z,w,h,.059,0xa9a6a1,F.metal,a)
 const inks=fruit?[0xd74c26,0xccbd2f,0x92ae32,0xf29e42]:[0xc43b23,0xe86f22,0xffe478,0x6d9740,0xebd3ad,0x7f452b,0x33719b,0xd3dcd3]
 for(let s of both)b.box(...at(s*w*.5,h*.5,0),.065,h,.862,0xd7cab5,F.stone,a)
 for(let i=0;i<=level;i++){
  const H=.143+i*.34
  b.box(x,H,z,w,.042,.84,0xf7f0d9,F.metal,a)
  if(i===level)break
  for(let s of both){
   const N=Math.floor(w/.234)
   let t=b.pick(inks)
   for(let j=0;j<N;j++){
    const u=(j+.5)*w/N-w/2
    if(j%4===0)t=b.pick(inks)
    let dh=b.rand(.19,.294)
    if(fruit)b.ball(...at(u,H+.135,.222*s),.107,.108,.133,t,F.gloss,a)
    else{
     b.box(...at(u,H+dh/2+.022,.218*s),w/N-.023,dh,.296,t,0,a)
     b.box(...at(u,H+dh*.667,.369*s),w/N*.66,.066,.012,i%3===1?P.black:0xffedc4,0,a)
    }
   }
   for(let j=0;j<N/3;j++)b.box(...at((j*3+.62)*w/N-w/2,H,.423*s),.174,.079,.008,0xeabb57,0,a)
  }
 }
 if(tag){
  for(let s of both)b.label(...at(0,h+.328,.196*s),Math.min(w,3.67),.551,tag,a+(s<0?PI:0),'#fdf8dc','#675444')
  b.box(x,h+.327,z,Math.min(w,3.761),.598,.353,0x66503a,F.wood,a)
 }
 b.block(x,z,w+.091,.874,a,h,.473)
}
function cooler(b,x,z,a=0){
 const at=b.at(x,z,a)
 b.box(x,1.145,z,3.414,2.29,.766,0x4d5050,F.metal,a)
 b.box(...at(0,1.238,.397),3.11,1.774,.078,0xece9da,F.stone,a)
 for(let j=0;j<5;j++){
  const h=.44+.317*j
  b.box(...at(0,h,.57),3.082,.028,.292,P.cream,0,a)
  for(let n=0;n<18;n++){
   const u=(n-8.5)*.161,t=[0xe58d1e,0xf9e8bd,0x5ea850,0xb6392a,0xddcdc0][(Math.floor(n/3)+j)%5]
   b.cyl(...at(u,h+.146,.546),.056,.246,t,0,0,'rod')
   b.cyl(...at(u,h+.244,.546),.059,.044,P.cream,0,0,'rod')
  }
 }
 for(let s of [-1.5,-.5,.5,1.5])b.box(...at(s*1.039,1.21,.738),.048,1.9,.044,0x40403e,F.metal,a)
 b.box(...at(0,1.239,.733),3.062,1.755,.016,0xd4d7da,F.glass,a)
 b.lamp(...at(0,2.093,.553),3.102,.139,0xf4fff9,1,a)
 b.block(x,z,3.455,1.463,a,2.266)
}
function sunshine(b){
 const x=31.077,z=-.326,w=36.881,d=30.651,front=z+d/2
 b.box(x,.024,z,w,.048,d,0xb88863,F.wood)
 b.box(x,4.071,z,w,.12,d,0xe6e2d9)
 for(let s of both)b.wall(x+s*w/2,z,.12,d,0xe1e4d7,F.stone,4.127)
 b.wall(x,z-d/2,w,.18,0xf0ebe4,F.stone)
 storefront(b,x,front,w,3.136,0,5.251,0x454843)
 signboard(b,x,3.618,front+.089,w,.945,'S U N S H I N E    西亚兴安超市','E5  /  b101',0,0xc88952)
 b.spot(31.069,11.916,'西亚兴安超市',26.991,2.669,'E5-b101 · 食品、生鲜和生活百货',-.049)
 lampGrid(b,14.201,48.44,-15.51,14.89,3.956,7,5)
 for(let i=0;i<8;i++)cooler(b,17.646+i*3.616,-14.997)
 for(let s of both){
  for(let i=0;i<5;i++){
   const z=-10.61+i*3.641
   const name=[['日用百货','生活用品','文具用品','零食休闲','每日生鲜'],['谷物食品','饼干糖果','面包糕点','茶饮冲调','蔬果生鲜']][s>0?1:0][i]
   marketShelf(b,x+s*8.625,z,9.073,name,0,i===4)
  }
  for(let i=0;i<3;i++){
   const u=x+s*(6.422+3.17*i)
   b.box(u,.477,10.469,1.979,.954,1.061,0xc99763,F.wood)
   b.box(u,.994,10.469,2.133,.081,1.251,P.white,F.stone)
   b.block(u,10.469,2.086,1.218,0,1.484)
   screen(b,u,1.041,10.369,PI)
   b.label(u,2.571,10.563,1.827,.351,'收银 '+(i+1+(s>0?3:0)),0,'#fff6dd','#89572e')
  }
  b.box(x+s*8.073,.356,front+.876,8.22,.689,1.111,0x905335,F.wood)
  b.block(x+s*8.073,front+.876,8.237,1.118,0,.763)
  for(let j=0;j<10;j++)foliage(b,x+s*8.073+(j-4.5)*.783,front+.876,.644,.982)
 }
}

function serviceRow(b,x,z,w,key){
 const conf={
  hair:['优 剪','c103',0x32302d,'HAIR SALON'],
  copy:['随 身 印','c104',0x197068,'PRINT & COPY'],
  optic:['粤 明 眼 镜','c105',0x275475,'OPTICAL'],
  bake:['小元气烘培','b104',0x905737,'BAKERY'],
  fruit:['三味果园','b110',0x44793d,'FRUIT MARKET']
 }[key]
 const [name,id,col,en]=conf
 b.wall(x,z-6.577,w,.109,0xd1b48d,F.wood)
 b.box(x,.012,z-3.25,w,.031,6.6,0xdabb8e,F.wood)
 for(let s of both)b.wall(x+w*s/2,z-3.287,.142,6.575,0xeee5d7,F.stone)
 storefront(b,x,z,w,3.108,0,2.491)
 signboard(b,x,3.559,z+.114,w-.041,.932,name,en,0,col)
 b.label(x,2.516,z-6.497,w*.636,.781,name,0,'#ffebcb',col,en,true)
 b.spot(x,z+2.746,name.replaceAll(' ',''),x,z-2.302,'E5-'+id+' · 生活服务',.041)
 for(let s of both)pendant(b,x+s*w*.28,z-3.17,4.161,2.587,.233)
 if(key==='fruit'||key==='bake'){
  for(let s of both)cabinet(b,x+s*(w*.5-.978),z-2.941,4.26,key,-s*PI/2)
  cabinet(b,x,z-5.152,w*.586,key)
 }else if(key==='hair'){
  for(let i=-1;i<=1;i++){
   const X=x+i*2.142
   b.box(X,1.357,z-6.39,1.477,1.574,.113,0xb5c6d4,F.metal)
   b.box(X,.952,z-6.13,1.772,.093,.536,0x4c3830,F.wood)
   chair(b,X,z-5.147,0,0x392e26,0,false,true)
   b.cyl(X,.207,z-5.147,.139,.416,0x676765,F.metal)
  }
  sofa(b,x-2.517,z-2.091,2.131,PI/2)
 }else if(key==='optic'){
  for(let s of both){
   b.box(x+s*w*.283,.549,z-3.231,1.559,1.087,3.322,0xab936b,F.wood)
   b.block(x+s*w*.283,z-3.23,1.584,3.361)
   for(let i=-3;i<=3;i++)for(let j=-1;j<=1;j++)for(let d of both){
    b.item('ring',x+s*w*.283+j*.406+d*.064,1.131,z-3.217+i*.414,.057,.042,.041,0x383734,F.metal,[-PI/2,0,0])
   }
   b.box(x+s*w*.283,1.218,z-3.231,1.488,.262,3.198,0xc7d6d6,F.glass)
  }
 }else{
  for(let i=-1;i<=1;i++){
   const X=x+i*2.041
   b.box(X,.522,z-4.619,1.098,1.055,1.034,0xd9d9ce)
   b.box(X,.873,z-4.465,.926,.206,.831,dark)
   b.box(X,1.161,z-4.748,1.051,.234,.882,P.cream)
   b.box(X,1.319,z-4.748,.862,.131,.609,dark)
   b.block(X,z-4.619,1.075,1.136)
  }
  table(b,x+2.369,z-2.199,2.316,1.152,PI/2,'pc',1)
 }
}
function hallTheatre(b){
 const x=16.761,z=-44.682,w=43.712,d=25.817
 b.wall(x,z-d/2,w,.311,0x955631,F.wood)
 b.box(x,4.085,z,w,.213,d,0x735339,F.ribs)
 b.box(x,.015,z,w,.03,d,0x765947,F.wood)
 for(let s of both){
  b.wall(x+s*w/2,z,.282,d,0xb1875a,F.wood,4.146)
  b.wall(x+s*(w/4+1.234),z+d/2,w/2-2.37,.207,0xbb9b6c,F.wood)
 }
 b.label(x,3.363,z+d*.5+.144,8.916,.913,'剧  场    THEATRE',0,'#ffedb9','#423026',undefined,true)
 b.box(x,.426,z-9.787,28.35,.852,5.862,0xc38b5e,F.wood)
 b.block(x,z-9.787,28.35,5.862,0,.88)
 b.box(x,2.49,z-12.342,24.916,3.237,.119,0x2e1815,F.cloth)
 for(let j=-26;j<=26;j++)b.cyl(x+j*.461,2.459,z-12.069,.251,3.159,j%2?0x872822:0x81211e,F.cloth)
 for(let s of both)for(let i=0;i<8;i++)b.lamp(x+s*12.267,4.001,z-10.567+i*3.12,5.733,.063,0xffdea6,1.062)
 for(let i=0;i<9;i++)for(let s of both)for(let j=0;j<15;j++){
  const X=x+s*(2+j*.926),Z=z-4.146+i*1.652-j*j*.00217
  chair(b,X,Z,-s*.131,0x8b5034,0,false,true)
 }
 b.spot(x-1.04,z+9.832,'剧场',x,z-8.142,'北侧 · 展演空间',0)
}
function court(b){
 // Circular sunken forum facing the two banks of seats in the SE of the centre.
 const x=26,z=43,r=13.6
 for(let s of both){
  const X=x+8.77*s
  b.box(X,.516,z,3.01,1.031,10.595,0xbab3a4,F.stone)
  b.box(X,1.052,z,2.919,.061,10.465,0x71944a,F.grass)
  b.block(X,z,3.081,10.62)
  for(let i=0;i<13;i++)foliage(b,X+b.rand(-1.06,1.07),z+i*.747-4.721,1.117,.716)
  for(let j=0;j<4;j++){
   const h=.329+j*.285,u=x+s*(4.126+j*.792)
   b.box(u,h/2,z,.799,h,9.711,0x926743,F.wood)
   b.box(u,h+.025,z,.799,.058,9.711,P.oak,F.wood)
   b.lamp(u-s*.375,h-.092,z,.07,9.649,0xffcb85,.218)
   b.block(u,z,.792,9.648,0,h)
  }
 }
 for(let i=0;i<12;i++){
  const a=i*TAU/12,X=x+r*Math.cos(a),Z=z+r*Math.sin(a)
  b.cyl(X,2.011,Z,.253,4.324,0xf1ecd9,F.stone)
  b.block(X,Z,.493,.494)
 }
 b.spot(x,50.248,'圆形庭院',x,36.572,'东南侧 · 下沉庭院',.263)
}
export function buildShopping(hall){
 const {w,h,d,y}=hall.site,b=hall.add('1F',y,h)
 b.title='凌云街';b.spawn=[-36.421,-14.883,-.88,.093]
 b.box(0,-.118,0,w,.235,d,0xceccbe,F.marble)
 // Open arcades and wide paths on all four sides. Hall roofs keep their real aperture.
 for(let s of both){
  const sx=s*52.1,sz=s*66.68
  b.box(sx,4.239,0,6.88,.235,137.75,P.cream)
  b.box(0,4.084,sz,110.92,.235,4.68,P.cream)
  for(let j=-5;j<=5;j++){
   if(Math.abs(j)>0){
    b.cyl(j*9.121,2.02,sz,.321,4.124,stone)
    b.block(j*9.121,sz,.639,.633)
   }
   if(!(s<0&&j<=-2&&j>=-4)&&Math.abs(s===1?j*11.49-12:j*11.49+16)>1.52){
    b.cyl(sx,2.029,j*11.49,.33,4.124,stone)
    b.block(sx,j*11.49,.66,.66)
   }
  }
 }
 b.spot(-36.421,-14.883,'凌云街',-45.147,-23.37,'西北侧 · 餐饮街',.093)
 // Restaurant pair placed from the university's annotated overhead image of the street.
 diner(b,-48.997,-36.902,10.682,27.634,'mc','E5-a114')
 diner(b,-38.22,-36.908,10.77,27.649,'noodle','E5-a114')
 diner(b,-27.84,-.941,10.67,18.71,'luck','E5-a116')
 diner(b,-17.121,-.951,10.595,18.73,'tea','E5-a117')
 signboard(b,-23,3.465,8.827,1.224,.444,'E5 A','',0,0x363c3b)
 sunshine(b)
 gym(b,-34.55,35.734,24.791,27.865,PI/2)
 const shops=[['hair',-25.614,8.473],['copy',-16.812,8.71],['optic',-7.675,9.401],['fruit',28.666,12.906],['bake',41.715,13.15]]
 for(let [key,x,width] of shops)serviceRow(b,x,-23.59,width,key)
 // Performance hall and a recessed entrance beyond the retail front.
 hallTheatre(b);court(b)
 b.box(-32,4.178,-16.752,45.988,.193,12.278,0xc9bcac,F.slats)
 b.box(9.441,4.182,-17.378,69.37,.189,10.822,P.cream,F.stone)
 b.box(1.04,4.161,-3.202,23.421,.217,19.647,P.cream)
 b.box(-11.287,4.16,16.279,68.568,.232,14.831,0xdedbd1)
 for(let x=-51.781;x<48.199;x+=3.673){
  b.lamp(x,4.032,-16.962,.129,7.113,0xffe7b4,.51)
  if(x<21.82)b.lamp(x,4.024,14.985,.133,6.688,0xf8f1cd,.47)
 }
 for(let [x,z,r] of [[-25.932,-38.391,4.671],[-12.822,-46.011,3.251],[-8.255,32.19,5.313],[5.039,3.461,4.42],[5.32,52.309,3.44],[42.499,26.12,3.77],[-32.766,56.418,4.102]]){
  b.item('hex',x,.294,z,r,.588,r*.743,0xe6e1d6,F.stone)
  b.item('hex',x,.59,z,r-.318,.044,r*.74-.313,0x628944,F.grass)
  b.block(x,z,r*1.659,r*1.42,0,.67,.519)
  tree(b,x-.332,z,.621,1.212)
  for(let j=0;j<12;j++)foliage(b,x+Math.sin(j*.523)*r*.662,z+Math.cos(j*.523)*r*.431,.651,.794)
 }
 for(let s of both){
  vending(b,-41.437+s*.696,-10.533,PI,s<0?0xc7362d:0x226b76)
  for(let j=0;j<3;j++){
   const x=s*4.32,z=61-j*22.782
   b.box(x,.467,z,.492,.936,.528,dark,F.metal)
   b.lamp(x,.972,z,.518,.563,0xffdeb1,1)
   b.block(x,z,.5,.57)
  }
 }
 // A small exhibition entrance to the south of the gym.
 b.wall(-21.02,59.617,34.987,.293,0xa3a7a7,F.metal)
 b.box(-21.02,4.047,54.781,34.964,.203,9.793,P.cream)
 b.label(-21.024,2.39,59.377,11.475,1.613,'双 创 展 示 中 心',PI,'#fff5da','#30504c','INNOVATION  &  ENTREPRENEURSHIP',true)
 for(let j=0;j<4;j++){
  const u=-28.442+j*6.48
  b.box(u,.39,54.446,2.837,.78,1.152,0x8f5e39,F.wood)
  b.box(u,1.142,54.446,2.76,.746,1.09,P.white,F.glass)
  b.block(u,54.446,2.928,1.237)
  for(let n=-3;n<=3;n++)b.box(u+n*.291,1.008,54.446,.223,.29+.271*Math.abs(Math.cos(n*17)),.55,0xebddc7,F.stone)
  b.lamp(u,3.906,54.446,2.851,.131,0xfff4c9,1)
 }
 b.spot(-20.489,50.351,'双创展示区',-20.516,58.421,'南侧 · 文化与创意展陈',.03)
 signboard(b,0,3.368,19.191,13.267,.993,'←  餐饮街        凌 云 街        超市  →','E5    /    LINGYUN STREET',0,0x34433f)
 for(let s of both){
  b.cyl(s*5.67,3.957,19.172,.026,.892,0x3d473e)
  signboard(b,-38.277,3.271,-11.41+.046*s,8.039,.746,'E5    /    凌 云 街','LINGYUN STREET',s>0?0:PI,0x4b463a)
 }
}


