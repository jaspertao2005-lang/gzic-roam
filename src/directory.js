import {icon} from './icons.js'
import {local,world} from './sites.js'
import {PI,TAU,clamp,len,mix} from './plan.js'

const el=id=>document.getElementById(id)
const classFor=f=>f.site.kind==='library'?'图书馆':f.site.kind==='shops'?'凌云街':'一楼大厅'
const labels={B1:'停车区','1F':'展厅与古籍','2F':'中庭与咖啡','3F':'自然科学','4F':'社会科学','5F':'研讨与花园'}
function drawPlan(g,f){
 const {w,d}=f,W=f.hx,D=f.hz
 g.save()
 g.fillStyle='#efece1';g.fillRect(-W,-D,w,d)
 g.strokeStyle='#445e5a';g.lineWidth=.286;g.strokeRect(-W,-D,w,d)
 if(f.site.kind==='library'&&f.y>6){
  g.fillStyle='#cddbd7';g.fillRect(-8.61,-36.34,17.22,70.43)
  g.strokeStyle='#fff8';g.lineWidth=.128
  for(let j=0;j<14;j++){g.beginPath();g.moveTo(-8.61,j*4.11-34.7);g.lineTo(8.61,j*4.11-25.14);g.stroke()}
 }else if(f.site.kind==='library'&&f.id==='2F'){
  g.fillStyle='#cdc8b9';g.fillRect(-7.88,-32.42,15.76,64.84)
 }
 for(let q of f.blocks){
  g.save();g.translate(q.x,q.z);g.rotate(-Math.atan2(q.s,q.c))
  g.fillStyle=q.h>2.5?'#768b84':q.h>1.77?'#b29472':q.w*q.d>2?'#90a27c':'#bba98e'
  g.fillRect(-q.w,-q.d,q.w*2,q.d*2);g.restore()
 }
 if(f.site.kind==='library'){
  g.fillStyle='#768b84'
  for(let i=0;i<11;i++)g.fillRect(22+i*.96,-2.41,.45,4.821)
  g.fillStyle='#47483e';g.font='bold 2.3px Arial';g.textAlign='center';g.fillText('↑ ↓',30,.838)
 }
 for(let d of f.site.doors){
  if(d.level!==f.id)continue
  g.save();g.translate(d.x,d.z);g.rotate(-d.a)
  g.fillStyle='#20796c';g.fillRect(-d.span,-.45,d.span*2,.93)
  g.beginPath();g.moveTo(-1.33,1.91);g.lineTo(1.33,1.91);g.lineTo(0,.47);g.closePath();g.fill()
  g.restore()
 }
 g.restore()
}
function arrow(g,x,z,yaw,n){
 g.save();g.translate(x,z);g.rotate(yaw)
 g.fillStyle='#e35d36';g.strokeStyle='white';g.lineWidth=.161*n
 g.beginPath();g.moveTo(0,-n);g.lineTo(.733*n,n*.813);g.lineTo(0,n*.533);g.lineTo(-.733*n,n*.813);g.closePath();g.fill();g.stroke()
 g.restore()
}
function drawMini(rooms){
 const f=rooms.active,p=rooms.p,s=f.site
 const cv=el('mini'),N=cv.width,g=cv.getContext('2d'),[x,z]=local(s,p.x,p.z)
 const scale=N/Math.min(51,Math.max(f.w,f.d)+3)
 g.fillStyle='#d2ded9';g.fillRect(0,0,N,N)
 g.save();g.translate(N/2,N/2);g.rotate(-s.angle);g.scale(scale,scale);g.translate(-x,-z)
 drawPlan(g,f)
 g.restore()
 arrow(g,N/2,N/2,p.yaw,N*.082)
}
export function createDirectory(rooms,act,toggle){
 const p=rooms.p,siteList=el('buildings'),text=el('indoorSearch'),cv=el('floorPlan'),g=cv.getContext('2d')
 let hall,floor,focus=-1,transform,lastSheet='',dotList=[]
 const categories=site=>site.kind==='library'?'星巴克 咖啡 古籍 自习 书架 研讨 音乐坊 电子阅览 文化馆 天井':site.kind==='shops'?'凌云街 商铺 麦当劳 小面 面馆 健身房 小元 瑞幸 西亚兴安 超市 烘培 三味果园 华园云鲤 优剪 打印':site.kind==='sports'?'体育 游泳馆 篮球':site.code.startsWith('D5')?'餐厅 超市 水果 便利 乒乓球 健身房':''
 function redraw(){
  const f=floor
  if(!f)return
  const W=cv.width,H=cv.height,ox=W/2,oz=H/2,r=Math.min((W-146)/f.w,(H-146)/f.d)
  transform={ox,oz,r}
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H)
  g.save();g.translate(ox,oz);g.scale(r,r);drawPlan(g,f);g.restore()
  dotList=[]
  for(let [index,d] of f.hotspots.entries()){
   const active=focus===index
   const x=ox+d.x*r,z=oz+d.z*r,R=active?29:22
   dotList.push({x,z,index})
   g.save()
   g.fillStyle=active?'#ca562d':'#11655f';g.strokeStyle='#fffbed';g.lineWidth=3
   g.beginPath();g.arc(x,z,R,0,TAU);g.fill();g.stroke()
   g.fillStyle='#fffbed';g.font='bold '+(active?29:23)+'px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(String(index+1),x,z+.9)
   g.restore()
  }
  if(f===rooms.active){
   let [x,z]=local(rooms.site,p.x,p.z)
   arrow(g,ox+x*r,oz+z*r,p.yaw+rooms.site.angle,22.2)
  }
  const d=focus>=0&&f.hotspots[focus]
  el('planText').textContent=d?d.note||d.name:'点击编号前往，也可以直接点选室内位置'
  for(let b of el('destinations').children)b.classList.toggle('hot',Number(b.dataset.idx)===focus)
 }
 function goto(dest){
  act(()=>rooms.enter(hall.site.id,floor.id,dest))
 }
 function setFloor(f){
  floor=f;focus=-1
  if(!f)return
  for(let item of el('floorTabs').children)item.classList.toggle('active',item.dataset.id===f.id)
  el('floorCaption').textContent=f.id+'   '+f.title
  el('destinations').replaceChildren()
  for(let [i,d] of f.hotspots.entries()){
   const b=document.createElement('button')
   b.className='dest';b.dataset.idx=i
   b.innerHTML='<b>'+(i+1)+'</b><span>'+d.name+'</span>'+icon('right',14);b.title=d.note||d.name
   b.onmouseenter=b.onfocus=()=>{focus=i;redraw()}
   b.onmouseleave=b.onblur=()=>{if(focus===i){focus=-1;redraw()}}
   b.onclick=()=>goto(d)
   el('destinations').append(b)
  }
  el('destinations').scrollTop=0
  redraw()
 }
 cv.onclick=e=>{
  const rect=cv.getBoundingClientRect()
  const X=(e.clientX-rect.left)*cv.width/rect.width,Y=(e.clientY-rect.top)*cv.height/rect.height
  const closest=dotList.find(q=>len(X-q.x,Y-q.z)<36)
  if(closest){goto(floor.hotspots[closest.index]);return}
  const x=(X-transform.ox)/transform.r,z=(Y-transform.oz)/transform.r
  if(Math.abs(x)>floor.hx||Math.abs(z)>floor.hz)return
  goto({x,z,tx:x*.63,tz:z*.63-1.04,name:floor.title})
 }
 cv.onpointermove=e=>{
  if(e.pointerType==='touch')return
  const rect=cv.getBoundingClientRect()
  const X=(e.clientX-rect.left)*cv.width/rect.width,Y=(e.clientY-rect.top)*cv.height/rect.height
  const closest=dotList.find(q=>len(X-q.x,Y-q.z)<36)?.index??-1
  if(closest!==focus){focus=closest;redraw()}
 }
 cv.onpointerleave=()=>{focus=-1;redraw()}
 function select(id,level){
  hall=rooms.load(id)
  el('floorName').textContent=hall.site.id+'   '+hall.site.name
  for(let item of siteList.children)item.classList.toggle('active',item.dataset.site===id)
  el('floorTabs').replaceChildren()
  for(let f of hall.floors){
   const b=document.createElement('button')
   b.dataset.id=f.id;b.textContent=f.id;b.title=labels[f.id]||f.title
   b.onclick=()=>setFloor(f);el('floorTabs').append(b)
  }
  el('floorTabs').hidden=hall.floors.length===1
  setFloor(hall.get(level)||hall.get('2F')||hall.floors[0])
 }
 function search(){
  const terms=text.value.trim().toLowerCase().split(/\s+/)
  let first,count=0
  for(let btn of siteList.children){
   const valid=terms.every(k=>btn.dataset.tags.includes(k))
   if(valid&&!first)first=btn
   count+=valid;btn.hidden=!valid
  }
  el('noBuilding').hidden=count>0
  if(terms[0]&&first){
   const id=first.dataset.site
   if(id!==hall?.site.id)select(id)
   if(id==='E3'){
    for(let f of hall.floors)if(f.hotspots.some(q=>terms.every(k=>(q.name+q.note).toLowerCase().includes(k)))){setFloor(f);break}
   }
  }
 }
 function open(id){
  const s=rooms.site||rooms.near?.door.site
  let preferred=id||s?.id||'E3'
  text.value=''
  const sorted=[...rooms.sites].sort((a,b)=>{
   const score=q=>({E3:-6,E5:-5,D6:-4,D3e:-3,D5:-2,F3:-1})[q.id]??len(p.x-q.x,p.z-q.z)
   return score(a)-score(b)
  })
  siteList.replaceChildren()
  for(let site of sorted){
   const b=document.createElement('button')
   b.className='bld';b.dataset.site=site.id
   b.dataset.tags=(site.id+' '+site.name+' '+categories(site)).toLowerCase()
   b.innerHTML='<b>'+site.id+'</b><span>'+site.name+'</span>'
   b.onclick=()=>select(site.id)
   siteList.append(b)
  }
  el('noBuilding').hidden=true
  select(preferred,rooms.active?.id)
  siteList.scrollTop=0
  const b=Array.from(siteList.children).find(k=>k.dataset.site===preferred)
  if(b&&b.offsetTop>siteList.clientHeight)siteList.scrollTop=b.offsetTop-siteList.offsetTop
 }
 text.oninput=search
 text.onkeydown=e=>{
  if(e.key==='Enter'){
   const q=text.value.toLowerCase()
   const d=floor.hotspots.find(d=>(d.name+d.note).toLowerCase().includes(q))
   if(!el('noBuilding').hidden)return
   goto(d)
  }
 }
 el('enterFloor').onclick=()=>goto()
 el('visitDoor').onclick=()=>{
  const d=hall.site.doors[0]
  act(()=>{
   rooms.release();rooms.m.mode('walk',false)
   Object.assign(p,{x:d.exitX,z:d.exitZ,yaw:-d.A,pitch:.014,third:false,zoom:0})
   rooms.m.goTo(d.exitX,d.exitZ);rooms.m.updateCamera()
  })
 }
 function change(){
  const f=rooms.active
  document.body.classList.toggle('indoor',!!f)
  el('floorQuick').hidden=!f;el('floorQuick').replaceChildren()
  if(f){
   const add=(label,action,tooltip,side='',active=false)=>{
    const b=document.createElement('button');b.innerHTML=label;b.title=tooltip
    b.className='quickFloor '+side+(active?' active':'');b.onclick=action;b.setAttribute('aria-label',tooltip)
    el('floorQuick').append(b)
   }
   add(icon('building',18)+'<span>'+rooms.site.code+' · '+f.id+'</span>',toggle,'室内导览 · U','doorShortcut')
   if(rooms.hall.floors.length>1)for(let q of rooms.hall.floors){
    add(q.id,()=>rooms.enter(f.site.id,q.id),q.title,'',q===f)
   }
  }
 }
 rooms.onChange=change
 function update(){
  if(rooms.active)drawMini(rooms)
 }
 return {open,update,select,get floor(){return floor}}
}

