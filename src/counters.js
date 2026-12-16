import {F,palette as P,both,printColor} from './roomkit.js'
import {PI,TAU,clamp} from './plan.js'
import {cup,book,screen,pendant,pot,sofa,table,roundTable,storefront} from './furnish.js'

export const cafes={
 star:{title:'STARBUCKS',sub:'星巴克咖啡',color:0x006241,ink:'#faf9e8',wood:0xb07743,menu:['浓缩咖啡','榛果拿铁','焦糖玛奇朵','冰摇红茶','抹茶星冰乐','冷萃咖啡'],en:'COFFEE  /  TEA',back:'#243731'},
 tea:{title:'华园云鲤',sub:'云县茶  ·  华工情',color:0x995330,ink:'#fff5d3',wood:0xd8a16b,menu:['鲜奶茶','云县红茶','青柠茶','鲜果茶','滇茶拿铁','高山古树茶'],en:'TEA  /  MILK',back:'#593e2d'},
 luck:{title:'luckin coffee',sub:'瑞幸咖啡',color:0x143f9c,ink:'#fffeef',wood:0xe1d7c6,menu:['生椰拿铁','丝绒拿铁','橙 C 美式','厚乳拿铁','标准美式','摩卡'],en:'FRESH  COFFEE',back:'#1c367f'},
 mc:{title:"McDonald’s",sub:'麦当劳',color:0xb92025,ink:'#fff3b1',wood:0xd5aa72,menu:['双层吉士汉堡','麦辣鸡腿汉堡','巨无霸','麦乐鸡','薯条','麦旋风'],en:'BURGERS   &   FRIES',back:'#272324'},
 noodle:{title:'遇 见 小 面',sub:'XIAO NOODLES',color:0xcd3027,ink:'#fff6ed',wood:0x8c5736,menu:['红碗豌杂面','重庆小面','金碗酸辣粉','牛肉小面','老麻抄手','冰豆浆'],en:'CHONGQING NOODLES',back:'#6f3024'},
 bake:{title:'小元气烘培',sub:'BAKERY',color:0x93613f,ink:'#fff1c5',wood:0xe0ad77,menu:['可颂','碱水结','全麦吐司','蛋挞','鲜奶面包','生乳卷'],en:'DAILY   /   BREAD',back:'#573c2a'},
 fruit:{title:'三味果园',sub:'FRESH FRUIT',color:0x367346,ink:'#fff9cc',wood:0xc2a272,menu:['西瓜','西柚','柠檬','荔枝','葡萄','青提'],en:'FRUIT  &  JUICE',back:'#274c35'},
 food:{title:'华 园 餐 厅',sub:'CAMPUS DINING',color:0x7d3e30,ink:'#ffeab6',wood:0xc09b69,menu:['云吞面','烧鹅饭','白切鸡','牛腩面','肠粉','糖水'],en:'岭 南 风 味',back:'#4b342b'}
}
function brandArt(b,x,y,z,r,a,key,brand){
 const {color,ink}=brand
 b.panel(x,y,z,r,r,a,'icon'+key,(c,w,h)=>{
  c.translate(w/2,h/2);c.fillStyle=printColor(color);c.beginPath();c.arc(0,0,w*.492,0,TAU);c.fill()
  c.strokeStyle=key==='mc'?'#ffd548':ink;c.lineWidth=.024*w
  if(key==='mc'){
   c.lineWidth=.078*w
   for(let s of both){c.beginPath();c.ellipse(s*w*.147,w*.205,w*.143,w*.474,0,PI,TAU);c.stroke()}
  }else{
   c.beginPath();c.arc(0,0,w*.422,0,TAU);c.stroke()
   c.font='bold '+w*(key==='star'?.421:.284)+'px "Microsoft YaHei",Arial';c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink
   c.fillText(key==='star'?'★':key==='luck'?'lk':brand.title.slice(0,1),0,.003*w)
   c.font='600 '+w*.091+'px Arial';c.fillText(key==='star'?'COFFEE':brand.sub,0,.265*w,w*.513)
  }
 },true,192)
}
export function shopSign(b,x,y,z,w,h,key,a=0){
 const j=cafes[key],at=b.at(x,z,a),back=key==='mc'||key==='noodle'?0x292728:key==='star'?0x154a3f:j.color
 const left=-w*.5+Math.max(h*.73,(w-h*9)*.5)
 b.box(x,y,z,w,h,.159,back,0,a)
 brandArt(b,...at(left,y,.096),h*.829,a,key,j)
 b.label(...at(.449*h,y,.094),Math.min(w-2.53*h,h*6.735),h*.894,j.title,a,j.ink,'',j.sub,true)
 b.lamp(x,y-h*.5,z,w*.962,.035,0xffebc3,.39,a)
}
function menu(b,x,y,z,w,h,key,k,a=0){
 const brand=cafes[key]
 b.box(x,y,z,w+.051,h+.052,.067,0x171919,0,a)
 const at=b.at(x,z,a)
 b.panel(...at(0,y,.038),w,h,a,'menu'+key+k,(c,W,H)=>{
  c.fillStyle=brand.back;c.fillRect(0,0,W,H)
  c.fillStyle=brand.ink;c.font='600 '+H*.107+'px Arial,"Microsoft YaHei"'
  c.fillText(brand.en,W*.067,H*.184,W*.865)
  c.fillStyle='#ddd1a5';c.fillRect(W*.064,H*.24,W*.86,2)
  for(let n=0;n<3;n++){
   const txt=brand.menu[(k*3+n)%6],Y=H*(.343+n*.225)
   c.fillStyle='#fff7ed';c.font='bold '+H*.106+'px "Microsoft YaHei"';c.fillText(txt,W*.063,Y+.05*H,.59*W)
   c.fillStyle='#ffdbb5';c.font=H*.049+'px Arial'
   c.fillText((k*3+n+1).toString().padStart(2,'0')+'      •      '+brand.sub,W*.07,Y+.124*H,W*.728)
   c.fillStyle=brand.ink;c.beginPath();c.arc(W*.811,Y+.043*H,H*.087,0,TAU);c.fill()
   c.fillStyle=['#e39448','#af6b29','#c94d24'][n];c.beginPath();c.arc(W*.811,Y+.043*H,H*.068,0,TAU);c.fill()
   c.fillStyle='#d9d753';c.fillRect(W*.776,Y+.023*H,W*.058,H*.032)
  }
 },true,223)
}
function espresso(b,x,z,y=1.012,a=0){
 const p=b.at(x,z,a)
 b.box(x,y+.087,z,.866,.122,.554,0x5c6666,F.metal,a)
 b.box(...p(0,y+.287,-.181),.843,.492,.172,0x45464a,F.metal,a)
 b.box(...p(0,y+.495,.016),.916,.274,.511,0xb6bab6,F.metal,a)
 b.box(...p(0,y+.496,.275),.889,.107,.012,0x1e252a,F.gloss,a)
 for(let j=-1;j<=1;j++){
  b.cyl(...p(j*.281,y+.328,.133),.051,.083,0xc2c4bf,F.metal)
  b.box(...p(j*.281+.062,y+.333,.21),.039,.04,.223,P.black,0,a+.3)
  b.cyl(...p(j*.281,y+.209,.114),.06,.124,P.cream,0,0,'vas')
  b.ball(...p(j*.281,y+.494,.284),.023,.021,.016,0xffc656,F.light,a)
 }
 for(let j=-2;j<=2;j++)b.cyl(...p(j*.154,y+.706,-.043),.064,.144,P.white)
}
export function cabinet(b,x,z,w=2.24,kind='bake',a=0){
 const p=b.at(x,z,a)
 const bx=(u,v,d,W,H,D,t,k)=>b.box(...p(u,v,d),W,H,D,t,k,a)
 bx(0,.437,0,w,.865,.73,0x41362f,F.wood)
 for(let i=0;i<3;i++){
  const y=.883+i*.227
  bx(0,y,0,w,.026,.719,0xbbb4ac,F.metal)
  for(let j=0;j<Math.round(w/.314);j++){
   const X=-w*.5+.164+j*.313,food=kind==='fruit'?b.pick([0xc3472e,0xabc141,0xe89b36]):b.pick([0xb66a30,0xd39954,0xf0c387,0xc7814a])
   if(X>w/2-.109)continue
   for(let s of both)b.ball(...p(X,y+.083,s*.131),.122,.079,kind==='fruit'?.107:.093,food,F.gloss,a+.23*j)
   bx(X,y+.057,.339,.166,.092,.009,0xffeedb)
   bx(X,y+.071,.344,.121,.016,.004,0x886547)
  }
 }
 for(let s of both){
  bx(s*w*.5,1.194,0,.039,.711,.76,0x3d3733,F.metal)
  bx(0,1.208,s*.348,w,.671,.025,0x78b4b2,F.glass)
  bx(0,1.558,s*.328,w,.038,.052,0x37382e,F.metal)
 }
 bx(0,1.531,0,w,.034,.72,0xe6e3cd,F.glass)
 b.block(x,z,w,.795,a,1.62,.428)
}
function trays(b,x,y,z,key,a){
 const p=b.at(x,z,a)
 b.box(x,y+.021,z,.511,.042,.342,0x3d3a38,F.gloss,a)
 if(key==='mc'){
  b.cyl(...p(-.09,y+.08,0),.122,.074,0xd88934)
  b.cyl(...p(-.09,y+.116,0),.123,.041,0x583523)
  b.box(...p(-.09,y+.136,0),.207,.011,.194,0xf6c454,0,a+.19)
  b.ball(...p(-.09,y+.166,0),.121,.057,.126,0xe9a34d)
  b.box(...p(.129,y+.109,.062),.131,.136,.075,0xdd492f,0,a)
  for(let i=-2;i<=2;i++)b.box(...p(.129+i*.027,y+.181,.062),.02,.103+.052*Math.sin(97*i),.023,0xffcc5e,0,[0,a,-i*.109])
  cup(b,...p(.135,y+.041,-.079),0xd13528,false,a)
 }else{
  b.cyl(x,y+.106,z,.139,.139,P.cream,F.gloss,0,'vas')
  b.cyl(x,y+.172,z,.128,.014,0xd36f28)
  for(let j=0;j<9;j++)b.ball(...p(Math.cos(j)*.076,y+.19,Math.sin(j)*.083),.039,.021,.036,[0x8b4d2c,0x459548,0xe2a54c][j%3])
  for(let s of both)b.rod(p(.136+s*.011,y+.048,.155),p(.189+s*.014,y+.048,-.166),.006,P.walnut)
 }
}
export function counter(b,x,z,width=10,key='star',a=0,h=3.65){
 const q=cafes[key],at=b.at(x,z,a),coffee=key==='star'||key==='luck'||key==='tea',food=key==='mc'||key==='noodle'||key==='food'
 const bx=(u,y,v,W,H,D,t,k=0)=>b.box(...at(u,y,v),W,H,D,t,k,a)
 const block=(u,v,w,d,H,shade=.42)=>{const [X,,Z]=at(u,0,v);b.block(X,Z,w,d,a,H,shade)}
 bx(0,h/2,-2.46,width,h,.203,coffee?0x493932:0xab9175,F.wood)
 bx(0,.533,-2.143,width-.1,1.037,.661,0x574638,F.wood)
 bx(0,1.073,-2.122,width,.076,.78,0xe6d6bf,F.stone)
 for(let j=-2;j<=2;j++)bx(j*width*.199,.53,-1.797,.018,.89,.038,0xc6aa89)
 block(0,-2.143,width,.829,h)
 for(let s of both){
  const u=width*.417*s
  for(let j=0;j<4;j++){
   const y=1.32+.476*j
   bx(u,y,-2.175,width*.131,.045,.346,0xd9b181,F.wood)
   for(let i=0;i<5;i++)bx(u+width*(i-2)*.021,y+.137,-2.136,.128,.218,.139,[0xa85b28,0x584939,0x3d664c,0xe0ba73][(i+j)%4],F.matte)
   bx(u,y-.033,-2.041,width*.112,.026,.044,0xffe5b3,F.light)
  }
  menu(b,...at(s*width*.153,h-.96,-2.324),Math.min(2.97,width*.287),Math.min(1.42,h*.366),key,s<0?0:1,a)
 }
 bx(0,.519,0,width,.94,.862,q.wood,F.wood)
 bx(0,.164,.439,width-.034,.227,.052,0x453630,F.metal)
 bx(0,.994,0,width+.087,.094,1.037,coffee?0x483d33:0xf1ebdd,F.stone)
 bx(0,.938,.46,width-.11,.026,.038,0xfde5bb,F.light)
 for(let j=0;j<width/.118;j++)bx(-width*.5+.053+j*.118,.589,.442,.019,.667,.03,coffee?0x95623d:0xb38f68,F.wood)
 block(0,0,width+.067,.986,1.21,.69)
 brandArt(b,...at(0,.611,.463),.616,a,key,q)
 for(let s of both){
  const u=s*width*.237
  pendant(b,...[at(u,0,.307)[0],at(u,0,.307)[2]],h,2.466,.19,coffee?0xdeaa62:0x302e29)
 }
 let till=-width*.239
 bx(till,1.187,0,.073,.31,.061,P.black,F.metal)
 bx(till,1.381,0,.568,.349,.057,0x302f30,F.metal)
 b.label(...at(till,1.383,.037),.528,.314,q.sub,a,q.ink,q.color,'WELCOME',true)
 if(coffee){
  const [X,,Z]=at(width*.143,0,.011)
  espresso(b,X,Z,1.042,a)
  for(let j=0;j<5;j++)cup(b,...at(width*.292+j*.146,1.043,.215),q.color,j%2===0,a)
  for(let j=-4;j<5;j++){
   const pos=at(j*.236,1.11,-1.997)
   b.cyl(pos[0],1.265,pos[2],.077,.308,j%2?0x87451f:0xd7ba8c)
   b.cyl(pos[0],1.461,pos[2],.027,.127,0xe0d4c3)
  }
 }else if(food){
  trays(b,...at(.493,1.04,.109),key,a);trays(b,...at(1.278,1.04,.071),key,a)
  if(key==='noodle'){
   for(let j=0;j<4;j++){
    const u=width*.223-j*.314
    b.cyl(...at(u,1.243,-2),.141,.289,0xb73724,F.gloss,0,'vas')
    b.cyl(...at(u,1.398,-2),.149,.026,0xffe8d9)
    b.cyl(...at(u,1.47,-2),.121,.122,0xdf4227,F.gloss,0,'vas')
   }
   bx(-width*.176,1.277,-2.03,1.417,.276,.68,0x444947,F.metal)
   b.label(...at(-width*.176,1.739,-2.235),1.917,.481,'出 餐 口',a,'#fff2cd','#8d3527')
  }else{
  bx(width*.22,1.782,-1.991,1.391,1.29,.56,0x67635c,F.metal)
  for(let j=0;j<4;j++)bx(width*.22+(j-1.5)*.304,1.864,-1.654,.206,.513,.07,[0xd14335,0xe39741,0x426b81,0xc43b24][j])
  }
 }
 if(key!=='mc'&&key!=='noodle'&&width>7.6){
  let [X,,Z]=at(-width*.5+1.077,0,.486)
  cabinet(b,X,Z,1.916,key,a)
 }
 b.pool(x,z,width*.651,4.76,.917,a)
}
export function starRoom(b){
 // NW second-floor cafe E3-213. Two entries link the reading room and north lobby.
 b.box(-35.48,.009,-35.926,18.96,.018,15.92,0xb28254,F.wood)
 b.wall(-35.44,-27.889,19.04,.211,0x604c3b,F.wood)
 storefront(b,-26,-35.949,15.92,3.91,PI/2,3.53,0x233e36)
 shopSign(b,-25.88,3.433,-35.949,12.83,.962,'star',PI/2)
 b.box(-35.48,4.238,-35.88,19.04,.208,16.18,0x493127,F.slats)
 for(let z=-43;z< -28;z+=1.341)b.box(-35.49,4.061,z,18.85,.157,.094,0xaa7949,F.wood)
 counter(b,-37.65,-40.13,11.122,'star',0,4.108)
 shopSign(b,-37.65,3.795,-39.822,10.214,.656,'star')
 for(let j=0;j<4;j++){
  const x=-43.337+j*3.139
  roundTable(b,x,-34.733,.564,.615,3)
  pendant(b,x,-34.733,4.11,2.37,.262,0xc18447)
 }
 sofa(b,-39.682,-28.629,5.729,PI,0x345b50)
 sofa(b,-31.863,-28.629,4.788,PI,0x80563e)
 for(let x of [-41.05,-38.22,-33.2,-30.61]){
  b.cyl(x,.284,-29.904,.456,.051,P.oak,F.wood);b.cyl(x,.148,-29.904,.084,.272,P.black)
  b.block(x,-29.904,.829,.824,0,.32);cup(b,x,.314,-29.904)
 }
 for(let [x,z] of [[-43.81,-30.2],[-27.43,-42.59],[-27.6,-29.96],[-35.313,-28.824]])pot(b,x,z,1.648)
 b.spot(-32.184,-36.65,'星巴克',-37.33,-40.63,'E3-213 · 西北角咖啡厅',.056,'咖啡')
}

