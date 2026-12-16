import {F,palette as P,both} from './roomkit.js'
import {PI,TAU,clamp,len,mix} from './plan.js'
import {chair,table,shelf,roundTable,pendant,pot,tree,palm,foliage,sofa,cup,book,screen,lampGrid,storefront} from './furnish.js'
import {starRoom} from './counters.js'
import {splitSlab,stairwell,triangularStair} from './stairs.js'
import {color} from './geometry.js'

export const libraryLevels=[
 ['B1',-4.18,4.32,91,87,'地下车库'],
 ['1F',.14,4.45,89,87,'报告厅与中华文化馆'],
 ['2F',4.59,5.72,90,88,'主入口与总服务台'],
 ['3F',10.31,5.76,94.4,93.1,'自然科学区'],
 ['4F',16.07,5.79,100.12,98.68,'社会科学区'],
 ['5F',21.86,7.47,105.78,104.28,'研讨室与空中花园']
]
const silver=0xa5a8a6,white=0xf8f6f1,dark=0x373a39,bronze=0xaa8f6c,ash=0xe1c9aa
function perimeter(f,L){
 const H=f.h,x=f.hx,z=f.hz,delta=L<2?0:L===2?2.2:2.84
 const light=L>1
 // The real upper glazing leans away from the central void. The ground floor sits in the berm.
 for(let j=0;j<4;j++){
  const a=j*PI/2,s=Math.sin(a),c=Math.cos(a),length=j%2?f.d:f.w,r=j%2?x:z
  const at=f.at(s*r,c*r,a)
  const rect=(x,y,z,w,h,d,t,k=0,rot=0)=>f.box(...at(x,y,z),w,h,d,t,k,[rot,a,0])
  if(L===1&&j===2){
   for(let t of both){
    rect(t*(x+12.62)/2,H/2,0,x-12.62,H,.378,0xc7bfae,F.stone)
    for(let i=0;i<5;i++){
     const X=t*(2.034+i*2.093)
     rect(X,H*.5,.027,.084,H,.109,0x455152,F.metal)
     rect(X+t*1.047,H*.5,.026,2.041,H,.051,0x86a2a8,F.glass)
     rect(X+t*1.047,1.212,.026,2.076,.063,.099,silver,F.metal)
    }
   }
   rect(0,3.543,0,4.106,.687,.147,0x283e3f,F.metal)
   rect(0,H-.273,0,x*1.923,.544,.187,0xc7bfae,F.stone)
   f.label(0,3.531,-z+.081,3.517,.549,'北出口   NORTH EXIT',0,'#ebf9e3','#22553d',undefined,true)
   continue
  }
  if(!light){
   rect(0,H/2,0,length+.251,H,.378,0xc7bfae,F.stone)
   rect(0,.15,-.21,length,.3,.059,0x968a7e,F.stone)
   if(L===1){
    for(let i=-5;i<=5;i++){
     rect(i*7.67,2.86,-.23,5.85,.926,.07,0xd0e3e7,F.light)
     for(let k=-2;k<=2;k++)rect(i*7.67+k*1.461,2.86,-.281,.049,.95,.077,0x424b4d,F.metal)
    }
   }
   continue
  }
  const count=Math.round(length/2.661),rise=L===2?1.84:0,dl=H-rise
  const rounded=Math.atan2(delta,dl),extend=Math.hypot(dl,delta)
  const full=H+.12
  if(L===2&&j%2===0){
   for(let k of both)rect(k*(length+6)/4,.205,-.048,(length-6)/2,.41,.23,0xd9d7cd,F.stone)
  }else rect(0,.205,-.048,length+.041,.41,.23,0xd9d7cd,F.stone)
  rect(0,H-.126,delta,length+2*delta,.213,.25,silver,F.metal)
  for(let i=0;i<count;i++){
   const u=-length*.5+(i+.5)*length/count,step=length/count
   const isDoor=L===2&&j%2===0&&Math.abs(u)<4.111
   if(!isDoor){
    rect(u,(H+rise)/2,delta*.5,step-.047,extend,.028,0xdadfe1,F.glass,rounded)
    if(rise)rect(u,rise*.5,0,step-.047,rise,.031,0x92b7c0,F.glass)
   }
   if(!isDoor){
    rect(u-step*.5,(H+rise)*.5,delta*.5,Math.abs(u)<9?.135:.163,extend,.237,silver,F.metal,rounded)
    if(rise)rect(u-step*.5,rise*.5,0,.097,rise,.151,0x777b79,F.metal)
   }
   if(Math.abs(u)>12){
    rect(u-step*.5,(H+rise)*.5,delta*.5+.644,.302,extend+.25,1.23,0xb55d43,F.stone,rounded)
    rect(u-step*.5+.099,(H+rise)*.5,delta*.5-.083,.144,extend,.238,0x9c9a8a,F.metal,rounded)
   }
  }
  if(L===2&&!(j%2)){
   rect(0,3.49,.031,9.26,.38,.497,0x566161,F.metal)
   rect(0,.011,0,9.51,.038,.982,P.stone,F.tile)
   for(let t of both){
    rect(t*3.92,1.633,0,1.905,3.261,.075,0xadc6c3,F.glass)
    rect(t*3,1.63,0,.094,3.29,.115,0x525d5e,F.metal)
    rect(t*4.97,1.63,0,.191,3.29,.241,0x525d5e,F.metal)
   }
   f.label(...at(0,3.48,-.231),3.66,.342,j===0?'南出口    SOUTH EXIT':'北出口    NORTH EXIT',a+PI,'#dbffed','#1a7560',undefined,true)
  }
 }
}
function slab(f,L){
 const W=f.hx,D=f.hz
 const lay=(x,z,X,Z,t=0xd6d1c7,k=F.tile)=>splitSlab(f,x,z,X,Z,-.161,.322,t,k)
 if(L<=1)lay(-W,-D,W,D,L?0xc7bfae:0x86928c,L?F.tile:F.stone)
 else if(L===2){
  lay(-W,-D,W,D)
  f.box(0,.009,-.19,15.74,.018,64.431,0x373b43,F.onyx)
  for(let j of both){
   f.box(j*7.92,.01,-.196,.07,.02,65.77,0xb9945b,F.metal)
   f.box(j*18.051,.007,0,13.81,.014,65.61,0xd4bc9b,F.wood)
  }
 }else{
  for(let s of both){
   lay(s<0?-W:8.612,-D,s<0?-8.612:W,D)
   const thick=.66,lim=19.552
   splitSlab(f,s<0?-lim:10.022,-37.11,s<0?-10.022:lim,37.11,.006,.012,0xddb98f,F.wood)
   // Balcony fascia: horizontal bands with a shadow gap and a slender oak cap.
   for(let j=0;j<6;j++){
    const z=-36.3+j*11.731,band=(u)=>s*(8.616+.703*Math.sin(u*.112+L))
    const x1=band(z),x2=band(z+11.731),x=(x1+x2)*.5
    const a=Math.atan2(x2-x1,11.731),span=len(x2-x1,11.731)+.062
    const rect=(off,y,width,h,t,k=0)=>f.box(x+s*off,y,z+5.866,width,h,span,t,k,a)
    rect(.814,-.19,1.753,.379,0xf2eee9,F.stone)
    rect(0,.352,.246,1.31,L===5?0xb8c8d1:white,L===5?F.glass:F.stone)
    rect(-.089,-.334,.204,.082,0x524c46,F.metal)
    rect(-.024,1.013,.259,.077,0xd9b98f,F.wood)
    rect(-.037,-.279,.141,.062,0xfff2de,F.light)
    f.block(x,z+5.866,.389,span,a,1.22,.133)
   }
  }
  lay(-8.62,-D,8.62,-36.29)
  lay(-8.62,34.08,8.62,D)
  for(let z of [-36.29,34.08]){
   f.box(0,.484,z,18.52,1.031,.063,0xb8cdd1,F.glass)
   f.box(0,1.036,z,18.62,.075,.112,P.oak,F.wood)
   f.box(0,-.18,z,18.57,.337,.21,white,F.stone)
   for(let j=-5;j<=5;j++)f.box(j*1.691,.491,z,.032,1.053,.093,silver,F.metal)
   f.block(0,z,18.64,.118,0,1.15,.129)
  }
 }
}
function ceiling(f,L){
 const W=f.hx,D=f.hz,H=f.h-.362
 if(L===0||L===1){
  splitSlab(f,-W,-D,W,D,H,.101,P.cream)
  lampGrid(f,-W,W,-D,D,H-.084,11,11,L?1:0)
  return
 }
 for(let s of both){
  const X=L===2?10.111:8.91
  const half=(W-X)*.5,cx=(X+W)*.5*s
  splitSlab(f,cx-half,-D,cx+half,D,H,.133,0xe8e5df,F.stone)
  for(let k=-4;k<=4;k++){
   const z=8.991*k
   if(L!==5){
    for(let j of [23.44,34.612]){
     if(j===23.44&&Math.abs(z)<3)continue
     const x=j*s
     f.cyl(x,H*.5,z,.308,H,0xece6db,F.stone)
     f.cyl(x,.089,z,.329,.178,0x706452,F.metal)
     f.block(x,z,.557,.56,0,H)
    }
   }
  }
  if(L!==5){
   lampGrid(f,Math.min(10.48*s,21.84*s),Math.max(10.48*s,21.84*s),-37,37,H-.082,3,10)
   lampGrid(f,Math.min(25*s,43*s),Math.max(25*s,43*s),-D,D,H-.084,5,13,1)
   for(let u of [11.6,20.61]){
    f.box(u*s,H-.097,0,.151,.117,D*1.97,0x363636)
    f.lamp(u*s,H-.151,0,.052,D*1.95,0xfff1d8,0)
   }
   for(let z=-42;z<=42;z+=5.9)f.pool(13*s,z,6,4.21,.59)
  }
 }
 for(let z of [-1,1]){
  const y=H-.016,z0=z<0?-D:34.11,z1=z<0?-36.32:D
  f.box(0,y,(z0+z1)/2,18.114,.084,z1-z0,0xedece7)
  lampGrid(f,-8.3,8.3,z0,z1,y-.082,6,1,1)
 }
 if(L===5){
  // Long rooflights and light shelves span the full library valley.
  for(let j=-14;j<=14;j++){
   const z=j*3.571
   f.box(0,H+.486,z,25.96,1.041,.521,0xf8f5ed,F.stone)
   if(j<14)f.box(0,H+.833,z+1.789,21.44,.056,3.061,0xd5e5e9,F.glass)
  }
  for(let s of both){
   f.box(s*9.69,H+.476,0,.343,1.038,f.d,0xc6c3bd,F.metal)
   for(let j=-6;j<=6;j++)f.lamp(s*13,H-.133,j*7.431,4.23,.089,0xffecc2,1)
  }
 }
}
function verticalCore(f,x,z,label='研讨室',lift=false,w=9.451,d=7.449){
 const H=f.h-.351
 f.wall(x,z,w,d,0xded7c9,F.stone,H)
 let s=Math.sign(z),a=s>0?0:PI
 const front=z+s*(d/2+.03)
 if(lift){
  for(let u of [-1.891,1.891]){
   f.box(x+u,1.273,front,2.236,2.546,.162,0x555a5b,F.metal)
   for(let t of both)f.box(x+u+t*.474,1.122,front+.068*s,.922,2.233,.086,0xb0ada3,F.metal)
   f.label(x+u,2.396,front+.112*s,.661,.202,f.id,a,'#e8e2c1','#212324',undefined,true)
   f.box(x+u+1.386,1.187,front+.022*s,.166,.41,.064,0x5e5954,F.metal)
   f.label(x+u+1.386,1.187,front+.062*s,.151,.267,'↕',a,'#fff8bd','#464744')
  }
 }else{
  f.box(x,1.277,front,2.08,2.557,.114,0x926d51,F.wood)
  f.box(x,1.47,front+.071*s,.058,1.021,.103,0xffd6a2,F.metal)
  f.box(x,1.814,front+.06*s,1.132,.703,.061,0x47545a,F.gloss)
 }
 f.label(x,3.018,front+s*.131,3.488,.461,label,a,'#494135','#f0e9da')
}
function service(f){
 const x=12.47,z=36.35
 f.box(x,.481,z,10.41,.932,1.32,P.oak,F.wood)
 f.box(x,.993,z,10.69,.117,1.48,0xf2e9d8,F.marble)
 f.box(x,.556,z+.675,7.711,.629,.037,0x654d36,F.wood)
 f.label(x,.574,z+.702,5.116,.539,'总 服 务 台',0,'#fff3c9','#5e4b37','INFORMATION  &  SERVICES',true)
 for(let i=-1;i<=1;i++){
  const u=x+i*3.089
  screen(f,u,1.056,z,PI)
  chair(f,u,z-1.156,PI,0x474947)
  pendant(f,u,z,5.345,2.44,.197,0x937348)
 }
 f.block(x,z,10.63,1.43,0,1.159)
 for(let s of both){
  const z=40.238,u=13.975+s*4.919
  pot(f,u,z,1.93,0,0xe8e3d1)
 }
 for(let j=-2;j<=2;j++){
  if(j===0)continue
  const x=j*1.423
  f.box(x,.496,39.39,.239,.992,1.261,0xa3a8a1,F.metal)
  f.box(x,1.048,39.39,.246,.112,1.266,0x383f46,F.metal)
  f.box(x,1.115,39.751,.172,.016,.297,0x9df8da,F.light)
  f.block(x,39.39,.238,1.284,0,1.159)
 }
 f.spot(11.06,40.142,'总服务台',12.291,36.442,'南门右侧 · 服务与咨询',-.071)
}
function valley(f){
 // Irregular stone planters with seat-height oak ledges and tall indoor palms.
 const beds=[[-4.87,20.377,2.581,4.087,-.32,0],[3.71,14.42,3.113,5.074,.327,1],[-3.814,5.21,2.494,4.4,.039,1],[4.783,-2.106,2.504,3.371,-.311,0],[-4.11,-10.71,3.21,4.08,.198,1],[3.951,-17.45,2.643,3.49,.861,0]]
 for(let [x,z,w,d,a,tall] of beds){
  f.item('hex',x,.28,z,w,.56,d,0xe0ded3,F.stone,a)
  f.item('hex',x,.569,z,w-.16,.039,d-.189,0xbfc8ad,F.stone,a)
  f.item('hex',x,.594,z,w-.38,.082,d-.49,0x435630,F.grass,a)
  if(tall)palm(f,x,z,.611,f.rand(9.17,14.36),3.84)
  else tree(f,x,z,.611,1.23)
  f.block(x,z,w*1.663,d*1.754,a,1,.641)
  for(let i=0;i<13;i++){
   let p=i*2.4
   foliage(f,x+.579*w*Math.cos(p),z+.581*d*Math.sin(p),.62,f.rand(.48,1.195),8)
  }
  const X=x-Math.sign(x)*w*.772
  f.box(X,.486,z,.548,.111,d*1.047,P.ash,F.wood,.081)
  f.block(X,z,.55,d*1.093,.081,.59)
 }
 for(let s of both){
  f.pool(s*6,-2,8,42,.497)
  f.box(s*9.865,4.372,0,.167,.093,68.652,0x423d37,F.metal)
  for(let z=-29;z<=29;z+=5.4){
   f.cyl(s*9.865,4.308,z,.107,.072,0xffe5b5,F.light)
   f.pool(s*9.865,z,5.,4.22,.56)
  }
 }
}
function second(f){
 service(f);valley(f)
 f.spawn=[0,32.32,0,.117]
 f.spot(0,32.32,'智谷中庭',0,0,'南门 · 二层主入口',.117,'服务台')
 f.spot(-16.077,29.381,'新书区',-14.919,24.576,'西南 · 马列经典与新书',-.028)
 f.spot(21.57,28.821,'传统文化区',16.062,25.962,'东南 · 传统文化',0)
 f.spot(14.088,5.224,'工具书区',16.236,8.712,'东侧中部 · 工具书',0)
 f.spot(-9.419,-30.475,'新工科区',-15.235,-27.124,'北侧 · 新工科',-.038)
 for(let s of both){
  for(let u of [-1,1]){
   verticalCore(f,s*29.18,u*19.75,'电  梯    LIFT',true)
   if(s<0&&u<0)continue
   verticalCore(f,s*29.18,u*10.777,'研 讨 室',false,9.45,6.7)
   for(let i=0;i<3;i++){
    const X=s*39.44,Z=u*(8.582+i*6.619)
    table(f,X,Z,5.37,1.422,0,'study',4)
   }
  }
  for(let z of [-27.411,-23.192,-18.973,-14.754,-10.535,-6.316,6.72,10.94,15.16,19.38,23.6,27.82]){
   let name=z< -21?'新工科':s<0?(z>18?'新 书':'A  类'):(z>17?'国 学':'工 具')
   shelf(f,s*15.821,z,9.156,0,2.291,0xc79d72,name)
  }
  for(let z of [-2.449,2.246])table(f,s*15.52,z,6.387,1.36,.046*s,'study',6)
  for(let z of [-19.99,-2.96,16.721]){
   const X=s*9.12
   f.label(X-s*.043,2.798,z,3.79,.623,z< -10?'新 工 科':s<0?'新 书 阅 览':'工 具 书',-s*PI/2,'#fff2ca','#5a4d3c')
   f.box(X,2.811,z,.079,.674,3.969,0x5a4d3c)
   for(let j of both)f.cyl(X,4.043,z+j*1.406,.017,2.65,0x3c4244)
  }
 }
 for(let s of both){
  for(let k=0;k<3;k++)table(f,s*37.985,31.439+k*4.91,7.71,1.357,0,'study',6)
  if(s<0){
   shelf(f,-22.94,34.08,10.62,0,1.563,P.oak,'A 类')
   sofa(f,-12.783,37.234,3.66,.099,0x958469)
   sofa(f,-12.783,42.341,3.66,PI,0x627570)
   roundTable(f,-20.221,39.748,.836,0,4)
  }
 }
 for(let z of [-41.217,-36.81,-32.41])table(f,36.133,z,10.968,1.25,0,'study',7)
 for(let j=0;j<2;j++)shelf(f,16.3,-36.13-j*4.723,14.097,0,2.37,ash,'新工科')
 for(let j=0;j<2;j++)table(f,-15.125,-35.629-5.06*j,9.226,1.42,0,'study',7)
 starRoom(f)
 f.spot(-21.78,-35.88,'星巴克店外',-29.34,-35.88,'E3-213 · 咖啡厅入口',.064)
}

function directory(f,x,z,h,title,sub,a=0){
 const at=f.at(x,z,a)
 f.box(x,1.382,z,2.44,2.762,.127,0x3c4140,F.metal,a)
 f.box(x,.071,z,2.482,.142,.72,0x455052,F.metal,a)
 f.label(...at(0,2.051,.081),2.364,1.223,title,a,'#ffebbb','#35423e',sub,true)
 f.panel(...at(0,.792,.076),2.097,1.122,a,'floor-plan',(g,w,h)=>{
  g.fillStyle='#ebe6da';g.fillRect(0,0,w,h)
  for(let i=0;i<2;i++){
   g.fillStyle='#d3b38a';g.fillRect((.045+i*.531)*w,.078*h,.362*w,.853*h)
   g.fillStyle='#886747';for(let j=0;j<8;j++)g.fillRect((.066+i*.528)*w,h*(.126+j*.101),.318*w,.037*h)
  }
  g.fillStyle='#913926';g.beginPath();g.arc(w*.492,h*.834,7,0,TAU);g.fill()
 },true,136)
 f.block(x,z,2.45,.49,a,2.77)
}
function tiered(f){
 const x=-38.61,z=32.204
 f.box(x,.018,z,12.8,.036,18.026,0xd4a77c,F.wood)
 for(let i=0;i<8;i++){
  const u=x-5.27+i*1.353,H=(8-i)*.364
  f.box(u,H*.5,z,1.358,H,11.285,0xb9885c,F.wood)
  f.box(u,H+.027,z,1.352,.068,11.346,0xe4bd8e,F.wood)
  for(let s of both){
   f.box(u,H+.11,z+s*3.422,.85,.154,3.506,i%3?0x788573:0x655244,F.cloth)
   f.box(u-.512,H+.32,z+s*3.422,.154,.524,3.492,0x966747,F.wood)
   if(i%2)book(f,u+.447,H+.061,z+s*1.116,-.187+i*.137)
  }
  f.lamp(u+.646,H-.081,z,.051,2.62,0xffca87,.072)
  f.block(u,z,1.318,11.28,0,H+.16,.134)
 }
 shelf(f,-44.83,32.241,15.431,PI/2,4.83,0xd6b081,'78')
 f.box(-39.267,2.36,25.514,10.659,4.779,.206,P.ash,F.wood)
 f.label(-39.26,3.471,25.658,5.845,.843,'阶 梯 阅 览',0,'#504431','#dec19d','TIERED READING')
 f.block(-39.267,25.514,10.76,.24,0,4.8)
 f.spot(-29.74,35.53,'阶梯阅览区',-40.16,31.503,'西南 · 阶梯座席与通高书墙',.111)
}
function piano(f,x,z,a){
 const at=f.at(x,z,a)
 f.box(x,.754,z,1.624,.266,1.012,0x151c21,F.gloss,a)
 f.ball(...at(-.278,.766,-.465),.516,.126,.919,0x181d21,F.gloss,a)
 for(let i=-7;i<=7;i++)f.rod(at(i*.069,.893,.32),at(i*.058-.16,.894,-.48),.0079,0xd1ae6a,F.metal)
 for(let s of both){
  f.box(...at(.649*s,.367,.319),.128,.734,.116,P.black,F.gloss,a)
  f.cyl(...at(.647*s,.041,.319),.074,.082,bronze,F.metal)
 }
 f.box(...at(-.251,.364,-.94),.141,.729,.119,P.black,F.gloss,a)
 f.box(...at(0,.784,.596),1.571,.131,.296,0x1f2224,F.gloss,a)
 for(let i=0;i<42;i++){
  const u=(i-20.5)*.0342
  f.box(...at(u,.874,.588),.033,.037,.267,P.cream,0,a)
  if(![2,6].includes(i%7))f.box(...at(u+.017,.907,.545),.019,.032,.188,P.black,0,a)
 }
 f.box(...at(0,1.029,.31),.746,.332,.067,P.black,F.gloss,[-.31,a,0])
 f.box(...at(0,1.055,.349),.579,.268,.023,P.cream,0,[-.31,a,0])
 f.box(...at(0,1.328,-.341),1.612,.077,1.59,P.black,F.gloss,[0,a,.488])
 f.rod(at(.518,.88,-.272),at(.518,1.6,-.272),.022,bronze,F.metal)
 const [X,,Z]=at(0,0,1.328)
 f.box(X,.491,Z,.871,.115,.462,0x402e28,F.cloth,a)
 for(let s of both)f.box(...at(.329*s,.245,1.322),.095,.49,.33,P.black,F.wood,a)
 f.block(x,z,1.648,2.224,a,1.61);f.block(X,Z,.931,.438,a,.569)
}
function music(f){
 const x=-40.448,z=34.389
 f.box(x,.014,z,16.627,.028,20.78,0xc69c70,F.wood)
 f.wall(x,24,16.766,.181,0xc39568,F.ribs)
 f.box(x,2.61,24.131,11.317,3.619,.137,0x745237,F.wood)
 f.label(x,3.064,24.232,6.417,1.55,'音 乐 坊',0,'#ffe3bb','#714e31','MUSIC STUDIO',true)
 f.wall(-32.284,29.26,.136,10.64,0x99adb0,F.glass)
 f.wall(-32.284,41.635,.136,6.362,0x99adb0,F.glass)
 f.box(-32.284,3.334,36.593,.176,.926,4.571,P.ash,F.wood)
 f.label(-32.143,3.336,36.593,3.416,.71,'音乐坊',PI/2,'#674832','#e0c69f','MUSIC')
 for(let s of both){
  const X=x+s*4.842
  f.box(X,1.078,25.78,.927,2.156,.927,0x282b2e)
  for(let y of [.632,1.668])f.cyl(X,y,26.278,.349,.11,0x484747,F.metal,[PI/2,0,0])
  f.block(X,25.78,1,1)
 }
 for(let j=-3;j<=3;j++)pendant(f,x+2.061*j,29.42,f.h-.35,3.978,.31,0x44392a)
 piano(f,x,30.572,-.354)
 for(let i=0;i<3;i++)for(let j=0;j<6;j++)chair(f,x+(j-2.5)*1.528,35.381+i*2,0,i%2?0x855c43:0x917660)
 sofa(f,x,43.28,5.11,PI,0x587774)
 pot(f,-46.317,42.961,2.09)
 f.spot(-35.763,33.164,'音乐坊',-40.321,29.187,'西南 · 钢琴与聆听区',.03)
}
function reading(f,L){
 const third=L===3,title=third?'自 然 科 学':'社 会 科 学'
 f.spawn=[0,39.07,0,-.091]
 f.spot(0,39.07,third?'自然科学区':'社会科学区',0,-.21,third?'开架阅览 · 中庭南端':'开架阅览 · 中庭南端',-.086)
 for(let s of both){
  // Paired stacks, cross-aisles and shared desks by the void.
  for(let j=0;j<2;j++){
   const q=both[j]
   for(let i=0;i<10;i++){
    const z=q*(8.82+i*2.812)
    const tag=third?(s<0?'Q':'T')+(128+12*i+31*j):(s<0?'I':'K')+(263+7*i+3*j)
    shelf(f,s*17.281,z,9.31,0,2.319,0xc5986c,tag)
   }
   if(third||s>0)verticalCore(f,s*28.629,q*23.486,'电  梯   LIFT',true,8.63,8.614)
   verticalCore(f,s*28.66,q*11.764,'研 讨 室',false,8.57,7.318)
  }
  for(let z of [-4.789,.45,5.474])table(f,s*16.671,z,6.183,1.453,s*.109,'study',5)
  for(let z of [-29.477,-14.422,17.282,30.515]){
   table(f,s*10.514,z,4.352,1.115,PI*.5,'study',3)
  }
  directory(f,s*14.164,36.461,3.04,title,third?'NATURAL SCIENCES':'SOCIAL SCIENCES')
  if(s>0){
   for(let i=0;i<4;i++)table(f,29.006+i*4.816,39.256,6.98,1.38,PI/2,'study',5)
  }
  for(let i=0;i<4;i++){
   const X=s*(14.6+i*8.416)
   table(f,X,-f.hz+2.718,6.524,1.31,0,'study',5)
  }
 }
 if(third){
  tiered(f)
  for(let s of both){
   for(let k=0;k<10;k++){
    const z=-34.92+k*3.64
    shelf(f,s*39.98,z,7.68,0,2.012,P.oak,k%3?'':'TP')
   }
   for(let i=0;i<3;i++)table(f,s*40.412,5.32+i*5.86,7.019,1.322,0,'study',5)
  }
  for(let i=0;i<3;i++)table(f,40.442,22.431+i*4.697,7.17,1.34,0,'study',5)
  f.spot(17.29,27.019,'自然科学书架',20.733,29.686,'东侧 · 开架书库',-.143)
 }else{
  music(f)
  f.spot(-35.751,-7.521,'电子阅览室',-42.107,-13.462,'西北 · 外文图书与电子阅览',-.062)
  f.spot(37.404,-11.457,'报刊区',40.159,-19.072,'东北 · 报纸与期刊',-.038)
  f.spot(34.66,15.73,'国际特藏',39.823,21.831,'东南 · 国际特藏阅览区',.013)
  for(let i=0;i<5;i++)for(let j=0;j<2;j++)table(f,-37.497-j*6.878,-12.753-i*5.358,5.158,1.371,0,'pc',4)
  for(let z of [-34.187,-29.953,-25.72])shelf(f,40.66,z,8.415,0,1.861,0xb58760,'期 刊')
  for(let z of [-20.113,-15.729,-1.87])table(f,40.251,z,8.33,1.493,0,'study',6)
  for(let i=0;i<3;i++)sofa(f,37.79+i*4.452,-8.23,2.85,PI,0x9a7750)
  f.label(40.665,3.054,-23.113,5.731,.951,'报 刊 区',0,'#fff7dd','#324947','NEWSPAPERS')
  f.label(-40.868,3.083,-9.641,6.22,.943,'电 子 阅 览 室',0,'#fff7dd','#384d54','E-READING ROOM')
  for(let j=0;j<5;j++)shelf(f,40.372,10.684+j*4.628,8.932,0,2.214,0x8d6846,'K'+(81+j))
  f.box(39.26,3.611,8.166,12.768,.815,.201,0x644a37,F.wood)
  f.label(39.26,3.611,8.046,6.471,.749,'国 际 特 藏',PI,'#fff6df','#654a37','SPECIAL COLLECTIONS')
  for(let j=0;j<5;j++)table(f,-40.061,-3.39+5.418*j,7.813,1.363,0,'study',5)
 }
}
function meeting(f,x,z,w=11,d=9,office=false){
 const s=Math.sign(x),a=s<0?PI/2:-PI/2,at=f.at(x,z,a)
 const wall=(X,Z,W,D,c,p)=>{let [U,,V]=at(X,0,Z);f.wall(U,V,W,D,c,p,3.34,a)}
 wall(0,-w/2,d,.142,0xe0d4c5,F.stone)
 for(let s of both)wall(s*d/2,0,.122,w,0x99724b,F.wood)
 const [X,,Z]=at(0,0,w/2)
 storefront(f,X,Z,d,3.36,a,2.019)
 f.box(x,3.43,z,w+.231,.153,d+.214,0xe9e4d9,F.stone)
 f.box(...at(0,3.056,w/2+.041),d,.638,.147,0x604b39,F.wood,a)
 f.label(...at(0,3.065,w/2+.14),3.936,.516,office?'办 公 区':'研 讨 室',a,'#fff6e2','#624f3e',office?'OFFICE':'DISCUSSION')
 table(f,x,z,Math.min(5.771,d*.64),1.366,a,office?'pc':'plain',4)
 f.box(...at(0,1.789,-w/2+.114),4.081,2.064,.097,0x292d30,0,a)
 f.label(...at(0,1.79,-w/2+.174),3.961,1.925,'广 州 国 际 校 区',a,'#fff9e7','#165452','SOUTH CHINA UNIVERSITY OF TECHNOLOGY')
 f.lamp(x,3.331,z,d*.651,.121,0xffecc1,1,a)
}
function fifth(f){
 f.spawn=[-.319,38.075,.31,-.181]
 f.spot(0,38.075,'南连廊',13.419,17.253,'五层 · 中庭上空',-.216)
 f.spot(-28.291,26.002,'研讨室',-38.89,25.236,'西侧 · 小组讨论间',-.046)
 f.spot(27.014,28.85,'办公与会议区',39.779,27.552,'东侧 · 办公与会议空间',0)
 f.spot(-21.634,-12.145,'空中花园',-37.646,-19.43,'西侧 · 庭园与休息长椅',.047)
 for(let s of both){
  for(let z of [-39.718,-28.284,25.374,37.936])meeting(f,s*40.937,z,15.871,10.123,s>0)
  verticalCore(f,s*27.273,37.293,'电 梯    LIFT',true,8.271,8.881)
  verticalCore(f,s*27.273,-33.771,'电 梯    LIFT',true,8.271,8.881)
  for(let k of both){
   const x=s*34.471,z=k*12.717
   f.box(x,.066,z,29.791,.103,10.992,0x8f9d61,F.grass)
   for(let j=-2;j<=2;j++){
    tree(f,x+j*5.777,z+1.796*Math.sin(j*7.591),.119,f.rand(.73,1.426))
    foliage(f,x+j*5.777+.789,z+2.36,.145,.866)
   }
   for(let j=-1;j<=1;j++){
    const X=x+j*10.041,Z=z-5.683*k
    f.box(X,.247,Z,3.437,.49,.691,0xb8b2a6,F.stone)
    for(let i=-2;i<=2;i++)f.box(X,.519,Z+i*.127,3.501,.079,.118,P.walnut,F.wood)
    f.block(X,Z,3.576,.769,0,.57)
   }
  }
  for(let z of [-38,-24,-10,8,22,35]){
   pot(f,11.775*s,z,1.841)
   if(Math.abs(z)>15)sofa(f,13.987*s,z+2.831,3.287,-s*PI/2,0x977756)
  }
  f.label(s*21.26,2.958,30.881,6.514,1.112,s>0?'办 公 区':'研 讨 空 间',0,'#ffefd1','#3a5149',s>0?'OFFICES':'DISCUSSION ROOMS')
 }
}

function first(f){
 f.spawn=[0,15.996,0,.027]
 f.spot(0,15.996,'一层展厅',0,0,'主题展陈与书库',.027)
 f.spot(-6.15,-36.194,'报告厅',0,-19.781,'北侧 · 报告与演讲',.051)
 f.spot(21.82,-26.721,'中华文化馆',31.886,-34.345,'东北 · 古籍馆',.032)
 f.spot(-20.02,15.22,'一层书库',-28.47,12.791,'开架书库',0)
 for(let s of both){
  verticalCore(f,s*29.161,31.336,'电  梯   LIFT',true,10.46,8.733)
  for(let j=0;j<4;j++){
   const z=j*7.22-8.694
   f.box(s*6.969,1.588,z,.263,3.18,4.314,P.ash,F.wood)
   f.label(s*6.969-s*.142,1.81,z,3.964,1.991,['格 物','致 知','博 学','慎 思'][j],-s*PI/2,'#fff5d7',['#69543e','#304942','#4c4343','#345867'][j],'华南理工大学   /   广州国际校区')
   f.box(5.817*s,.39,z,1.421,.788,4.107,0xa07451,F.wood)
   f.box(5.817*s,1.029,z,1.401,.5,4.032,P.white,F.glass)
   for(let i=-1;i<=1;i++)book(f,5.79*s,.796,z+i*.864,PI/2,0x743e2c,1.63)
   f.block(6.367*s,z,2.385,4.431,0,3.19)
   f.lamp(5.48*s,3.88,z,.11,4.217,0xffebbd,1)
  }
  for(let j=0;j<6;j++)for(let i=0;i<2;i++){
   if(s>0&&j===0&&i===1)continue
   shelf(f,s*(16.337+i*18.158),7.419+j*2.836,11.943,0,2.496,P.oak,'集藏')
  }
  for(let z of [-38.571,-34.49,-30.41,-26.331,-22.249]){
   if(s<0)shelf(f,-28.195,z,24.859,0,2.484,P.oak,'书库')
  }
 }
 for(let x of [-37.781,-21.23,19.631,36.63])table(f,x,-10.282,8.73,1.448,0,'study',6)
 for(let s of both)f.wall(s*13.558,-31.132,.237,24.156,0x9d714d,F.ribs)
 for(let k of both)storefront(f,k*6.78,-18.946,13.565,3.342,0,11.897)
 f.wall(0,-18.914,19.13,.137,0xa4855c,F.wood)
 f.spot(0,-40.571,'碧河北厅',0,-22.666,'1F · 北侧入口',.061)
 f.label(0,3.115,-18.824,5.371,.608,'报 告 厅',0,'#f4e8d0','#514232','AUDITORIUM')
 f.box(0,.253,-22.914,19.732,.506,4.321,0x926038,F.wood)
 f.block(0,-22.914,19.732,4.321,0,.566)
 f.box(0,2.26,-20.786,15.712,3.37,.251,0x232626)
 f.label(0,2.259,-20.919,15.423,3.125,'华南理工大学图书馆',PI,'#fdf6db','#236567','GUANGZHOU INTERNATIONAL CAMPUS',true)
 for(let s of both){
  for(let j=0;j<4;j++){
   f.box(s*11.299,1.54,-24.977-j*4.592,.272,3.062,.343,0x554535,F.wood)
   f.lamp(s*11.28,3.224,-24.977-j*4.592,1.192,.216,0xffda9f,1.27)
  }
  for(let i=0;i<8;i++)for(let j=0;j<12;j++)chair(f,s*(1.26+j*.676),-35.342+i*1.239,PI,0x9e9b57,0,false,true)
 }
 f.box(27.878,.016,-31.268,28.287,.034,22.875,P.walnut,F.wood)
 f.wall(28.687,-41.75,28.432,.47,0x804c35,F.wood)
 f.label(28.743,2.543,-41.339,9.492,1.85,'中 华 文 化 馆',0,'#f2cf8a','#753c29','古 籍 馆',true)
 for(let x of [16.716,40.539]){
  shelf(f,x,-31.004,16.368,PI/2,3.671,0x915533,'古籍')
 }
 for(let i=-1;i<=1;i++){
  const x=28.766+i*6.076
  f.box(x,.52,-34.284,3.47,1.04,1.223,0x633720,F.wood)
  f.box(x,1.303,-34.284,3.371,.553,1.224,0xcddedf,F.glass)
  f.block(x,-34.284,3.47,1.26,0,1.58)
  for(let j=0;j<3;j++)book(f,x+j-1,1.049,-34.236,.138,0x385168,1.75)
  pendant(f,x,-34.236,4.125,2.767,.376,0xd49c57)
 }
 table(f,28.743,-25.874,9.179,1.83,0,'study',6,0x9f6e46)
 for(let x of [19.264,37.946])pot(f,x,-20.197,1.864)
 directory(f,-9.071,25.395,2.61,'1 F','EXHIBITION  HALL')
}
function basement(f){
 f.spawn=[0,28.962,0,-.024]
 f.spot(0,28.962,'地下车库',0,-11,'停车区与电梯厅',-.033)
 for(let s of both){
  for(let k of both)verticalCore(f,s*26.993,k*34.687,'电梯厅   LIFT',true,8.064,8.537)
  for(let i=-4;i<=4;i++){
   const z=i*9.114
   for(let x of [7,18,37]){
    const X=x*s
    f.wall(X,z,.786,.786,0xc5c5b6,F.stone)
    f.box(X,.754,z,.82,1.489,.82,0x39726e)
    f.box(X,1.547,z,.828,.172,.826,0xedc765)
    f.label(X,2.241,z+.405,.661,.489,'B1',0,'#fff6d6','#1b645b')
   }
  }
  for(let x of [12.66,29.71]){
   f.box(x*s,.021,11.78,6.924,.038,29.142,0x4f7975,F.gloss)
   for(let i=0;i<=10;i++)f.box(x*s,.052,11.78+(i-5)*2.889,6.114,.012,.086,0xfdf3b1)
  }
  f.box(3.411*s,.024,0,.132,.013,81.41,0xffdd62)
  f.box(4.121*s,3.475,0,.244,.243,83.263,0x9c3d38,F.metal)
 }
 for(let i=0;i<4;i++){
  const z=25.1-i*15
  f.box(0,.014,z,.278,.015,3.372,0xf9f1d3)
  for(let s of both)f.box(s*.426,.015,z-1.05,.276,.017,1.764,0xf9f1d3,0,.652*s)
 }
 f.label(0,2.906,-9.247,6.916,.741,'↑   地下车库        电梯厅   →',0,'#fef9d5','#1d473d')
 f.box(0,2.915,-9.327,6.971,.819,.14,0x17473e)
}
export function buildLibrary(hall){
 for(let [id,y,h,w,d,name] of libraryLevels){
  const f=hall.add(id,y,h,w,d);f.title=name
 }
 for(let [L,f] of hall.floors.entries()){
  const up=hall.floors[L+1],down=hall.floors[L-1]
  perimeter(f,L);slab(f,L);ceiling(f,L)
  stairwell(f,up,down)
  if(L>1)triangularStair(f,up)
  if(L===0)basement(f)
  if(L===1)first(f)
  if(L===2)second(f)
  if(L===3||L===4)reading(f,L)
  if(L===5)fifth(f)
  f.spot(19.931,1.331,'东楼梯',26.81,1.37,'步行换层 · 上楼走右侧梯段，平台处折返',.184,'楼梯')
 }
}



