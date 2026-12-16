import {border,buildings,roads,pathLog,treeLog,bridges,islands,westEnd,eastEnd,north,south,PI,TAU,places,locationAt,inside} from './plan.js'
import {canvas} from './geometry.js'
import {icon} from './icons.js'

const X0=-875,Z0=-598,WIDTH=1312,HEIGHT=1108,zoom=1.6
const SANS='"Microsoft YaHei UI","PingFang SC",sans-serif'
function line(g,pts,col,w,fill=false){
 g.beginPath();for(let i=0;i<pts.length;i++)g[i===0?'moveTo':'lineTo'](...pts[i])
 if(fill){g.closePath();g.fillStyle=fill;g.fill()}
 if(w){g.lineWidth=w;g.strokeStyle=col;g.stroke()}
}
function oval(g,x,z,r,c,t=r){
 g.fillStyle=c;g.beginPath();g.ellipse(x,z,r,t,0,0,TAU);g.fill()
}
function text(g,t,x,z,w=11,c='#48584f',weight=600){
 g.font=weight+' '+w+'px '+SANS;g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(t,x,z)
}
function baseMap(){
 const el=canvas(Math.round(WIDTH*zoom),Math.round(HEIGHT*zoom)),g=el.getContext('2d')
 g.scale(zoom,zoom);g.translate(-X0,-Z0)
 g.fillStyle='#e7ebe3';g.fillRect(X0,Z0,WIDTH,HEIGHT)
 g.lineJoin=g.lineCap='round'
 for(let i=-900;i<500;i+=48)line(g,[[i,-600],[i,520]],'#dce5da',1)
 for(let i=-600;i<520;i+=48)line(g,[[-900,i],[500,i]],'#dce5da',1)
 line(g,border,'#fbfaf4',32,'#d4e1c8')
 line(g,border,'#aebeac',1.6)
 g.save();g.clip()
 for(let [x,z,r] of treeLog)oval(g,x,z,r*1.25,'#adca9e')
 const river=[]
 for(let x=westEnd;x<=eastEnd;x+=2)river.push([x,north(x)])
 for(let x=eastEnd;x>=westEnd;x-=2)river.push([x,south(x)])
 line(g,river,'#73b6c7',1,'#86cad8')
 for(let [x,z,rx,rz] of islands)oval(g,x,z,rx,'#96b788',rz)
 for(let {pts,w,kind} of pathLog)if(kind!=='road')line(g,pts,kind==='walk'?'#ecbe8a':'#f1f2dc',Math.max(3.9,w))
 for(let p of roads)line(g,p,'#b5c7b5',15.6)
 for(let p of roads)line(g,p,'#fffffa',12)
 for(let b of bridges){
  const pts=[[b.x,b.z],[b.X,b.Z]]
  line(g,pts,'#9eafa9',b.w+2.4)
  line(g,pts,'#f7f5e4',b.w)
 }
 for(let [x,z] of [[-85,64],[85,64],[-226,66],[-85,-62],[85,-62],[-226,-126]]){
  oval(g,x,z,12.4,'#fffdf6');oval(g,x,z,5.62,'#98bd89')
 }
 for(let [x,z,r,h] of [[-69,-378,41.8,164],[-408,198,35.4,147]]){
  const pts=[[x,z-h*.5+r],[x,z+h*.5-r]]
  line(g,pts,x<-200?'#72b4c2':'#d48e72',r*2)
  line(g,pts,'#8fc080',r*2-16)
  g.strokeStyle='#ecedd8';g.lineWidth=1.3;g.strokeRect(x-r*.68,z-h*.31,r*1.36,h*.62);g.beginPath();g.arc(x,z,8,0,TAU);g.stroke()
 }
 for(let [x,z,a] of [[-166,245,0],[168,249,0],[27,-336,0],[27,-372,0],[-527,152,.46],[-508,161,.46],[-548,142,.46]]){
  g.save();g.translate(x,z);g.rotate(a);g.fillStyle='#83b6c2';g.fillRect(-8,-15,16,30);g.restore()
 }
 for(let o of buildings){
  g.save();g.translate(o.x,o.z);g.rotate(-o.angle)
  g.fillStyle='#95a995';g.fillRect(-o.w+2,-o.d+3,o.w*2,o.d*2)
  g.fillStyle=o.h>39?'#ba9b88':o.h>18?'#d3b69f':'#ded2bf'
  g.strokeStyle='rgba(110,95,78,.32)';g.lineWidth=1.5
  g.fillRect(-o.w,-o.d,2*o.w,2*o.d);g.strokeRect(-o.w,-o.d,2*o.w,2*o.d)
  g.restore()
 }
 g.fillStyle='#bc7454';g.fillRect(-53,82,106,104)
 g.fillStyle='#e5e1ce';g.fillRect(-12,81,24,106)
 line(g,[[-18,213],[-43,290],[43,290],[18,213]],'',0,'#efebd9')
 g.fillStyle='#d7e3da';g.fillRect(-54,-222,108,133)
 g.fillStyle='#e8ede7';g.fillRect(-50,-215,40,112);g.fillRect(1,-213,46,70)
 oval(g,26,-110,15,'#81998a')
 g.restore()
 return el
}
function avatar(g,x,y,yaw,r){
 g.save();g.translate(x,y);g.rotate(yaw)
 g.beginPath();g.moveTo(0,0);g.arc(0,0,r*4,-2.105,-1.038);g.closePath()
 const grad=g.createRadialGradient(0,0,2,0,0,r*4)
 grad.addColorStop(0,'rgba(0,101,126,.4)');grad.addColorStop(1,'rgba(0,142,163,0)')
 g.fillStyle=grad;g.fill()
 g.shadowColor='#0c484a80';g.shadowBlur=6
 line(g,[[0,-r],[r*.73,r*.85],[0,r*.55],[-r*.73,r*.85]],'#fff',2.25,'#006b7c')
 g.restore()
}
export function createMap(mini,large,buttons,list,query,move,pickSpot){
 const texture=baseMap(),ctx=mini.getContext('2d'),big=large.getContext('2d'),N=mini.width,loc=[]
 large.width=texture.width;large.height=texture.height
 function update(p,open=false){
  const yaw=p.yaw+p.orbit
  ctx.fillStyle='#e6eadc';ctx.fillRect(0,0,N,N)
  const w=p.alt>70?445:p.mode==='car'||p.mode==='jet'?327:218
  ctx.drawImage(texture,(p.x-X0-w/2)*zoom,(p.z-Z0-w/2)*zoom,w*zoom,w*zoom,0,0,N,N)
  for(let q of places){
   const dx=(q.x-p.x)*N/w,dz=(q.z-p.z)*N/w
   if(Math.hypot(dx,dz)>N*.39||Math.hypot(dx,dz)<N*.091)continue
   text(ctx,q.code,N*.5+dx,N*.5+dz,N*.075,'#535b51',800)
  }
  avatar(ctx,N*.5,N*.5,yaw,N*.085)
  if(!open)return
  big.drawImage(texture,0,0);avatar(big,(p.x-X0)*zoom,(p.z-Z0)*zoom,yaw,24*zoom)
  for(let {button,row,q,distance} of loc){
   let d=Math.hypot(q.x-p.x,q.z-p.z)
   distance.textContent=Math.round(d)+' m'
   row.classList.toggle('here',d<27)
   button.classList.toggle('here',d<27)
  }
 }
 for(let q of places){
  const button=document.createElement('button'),row=document.createElement('button')
  button.type=row.type='button'
  button.className='poi';button.style.left=((q.x-X0)*100/WIDTH)+'%';button.style.top=((q.z-Z0)*100/HEIGHT)+'%'
  button.innerHTML='<b>'+q.code+'</b><span>'+q.name+'</span>'
  button.title=q.name+' · '+q.info;button.setAttribute('aria-label','前往'+q.name)
  row.className='poiRow';row.innerHTML='<b>'+q.code+'</b><span>'+q.name+'</span><small></small>'+icon('right',15);row.title=q.info
  button.onclick=row.onclick=()=>pickSpot(q)
  for(let [el,partner] of [[button,row],[row,button]]){
   el.onpointerenter=()=>partner.classList.add('linked')
   el.onpointerleave=()=>partner.classList.remove('linked')
   el.onblur=el.onpointerleave
  }
  buttons.append(button);list.append(row);loc.push({button,row,q,distance:row.querySelector('small')})
 }
 function search(){
  const key=query.value.trim().toLowerCase()
  let n=0
  for(let {row,button,q} of loc){
   const show=(q.code+q.name+q.info).toLowerCase().includes(key)
   row.hidden=button.hidden=!show;n+=Number(show)
   row.classList.remove('linked');button.classList.remove('linked')
  }
  document.getElementById('noResult').hidden=n>0
 }
 query.oninput=search
 query.onkeydown=e=>{if(e.key==='Enter'){const f=loc.find(l=>!l.row.hidden);if(f)pickSpot(f.q)}}
 large.addEventListener('click',e=>{
  const r=large.getBoundingClientRect()
  const x=X0+(e.clientX-r.left)*WIDTH/r.width,z=Z0+(e.clientY-r.top)*HEIGHT/r.height
  move(x,z)
 })
 return {update,reset(){query.value='';search();list.scrollTop=0}}
}

