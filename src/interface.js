import {fleet} from './fleet.js'
import {EN,localize} from './i18n.js'
import {createDirectory} from './directory.js'
import {icon,logo} from './icons.js'
import {modes,rules} from './motion.js'
import {weathers} from './render.js'
import {clamp,PI,TAU,places,locationAt} from './plan.js'
import {createMap} from './map.js'
import {Tour,stops} from './tour.js'

const $=id=>document.getElementById(id),all=q=>Array.from(document.querySelectorAll(q))
const pad=n=>String(n).padStart(2,'0')
export const formatTime=h=>{const min=Math.floor(h*60+.000001)%1440;return pad(Math.floor(min/60))+':'+pad(min%60)}
const presets=[['清晨',6.35,'sunrise'],['正午',12,'sun'],['日落',17.8,'sunset'],['夜景',20.5,'moon']]
const tips={
 swim:[['W / S','游动'],['A / D','转向'],['Shift','加速'],['9','上船'],['1','上岸']],
 boat:[['W / S','划桨'],['A / D','转向'],['空格','停船'],['8','下水'],['1','上岸']],
 walk:[['WASD','移动'],['Shift','奔跑'],['单击','鼠标跟随'],['V','视角'],['M','地图']],
 run:[['WASD','移动'],['Shift','加速'],['单击','鼠标跟随'],['V','视角'],['M','地图']],
 bike:[['W / S','骑行'],['A / D','转向'],['空格','刹车'],['V','视角'],['M','地图']],
 car:[['W / S','油门 / 倒车'],['A / D','转向'],['空格','刹车'],['V','视角'],['M','地图']],
 fly:[['WASD','移动'],['E / Q','升降'],['单击','鼠标跟随'],['Shift','加速'],['M','地图']],
 pack:[['WASD','移动'],['E / Q','升降'],['L','起降'],['V','视角'],['M','地图']],
 jet:[['W / S','推力'],['A / D','转弯'],['E / Q','升降'],['L','起降'],['X','减速']]
}
const help=[
 ['步行、跑步、骑行、驾车','1 / 2 / 3 / 4'],['自由飞行、背包、喷气机','5 / 6 / 7'],
 ['游泳 · 划船 · 上岸','8 · 9 · 1'],['移动或驾驶 · 加速','W A S D  ·  Shift'],['转身 · 调整俯仰','← →  ·  I / O'],
 ['室内导览 · 直达图书馆','U · N'],['直接走进楼内 · 换层','PgUp / PgDn'],['跟随视角 · 缩放','单击场景 · 滚轮'],['升高 · 降低','E / Q'],
 ['垂直起降 · 喷气机减速','L · X'],['地面车辆刹车','空格'],['切换第一、第三人称','V'],
 ['地图 · 时间天气','M · T'],['导览 · 返回初始视角','G · R'],['拍照 · 隐藏界面','P · H'],['环境音 · 设置','B · ?'],['关闭面板 · 解锁鼠标','Esc']
]
const fullKeys=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight','KeyE','KeyQ','ShiftLeft','ShiftRight','ControlLeft','ControlRight','Space','PageUp','PageDown','KeyX','KeyI','KeyO'])
function drawCompass(yaw){
 const cv=$('compass'),c=cv.getContext('2d'),w=cv.width,h=cv.height
 c.clearRect(0,0,w,h)
 const az=(yaw*180/PI+3600)%360,cards=['N','NE','E','SE','S','SW','W','NW']
 c.textAlign='center';c.textBaseline='middle'
 for(let i=-11;i<=11;i++){
  const step=Math.floor(az/5)+i,deg=step*5,x=w/2+(deg-az)*6.09,k=(step+720)%72
  const major=k%9===0,mid=k%3===0
  c.fillStyle=major?'#fffeee':mid?'rgba(255,255,255,.88)':'rgba(255,255,255,.57)'
  c.fillRect(x-(major?1.4:1),51,major?3:2,major?19:mid?14:7)
  if(mid){
   c.font=major?'bold 26px system-ui':'500 18px system-ui'
   c.fillText(major?cards[k/9]:String(k*5),x,26)
  }
 }
 c.beginPath();c.moveTo(w/2-7,85);c.lineTo(w/2,72);c.lineTo(w/2+7,85);c.closePath();c.fillStyle='#ffda8d';c.fill()
}
function setIco(id,name,size=20){$(id).innerHTML=icon(name,size)}
export function createUI(game,motion,sound,state,tell){
 const p=motion.p,scene=$('scene')
 let hidden=false,panel='',map,directory,lockDrag=null,joyId=null,lastMode='',lastClock='',lastYaw=null,prevWeather='',lastPos=0,sensitivity=1
 let hintUntil=17,hintStamp=0,lastFps=0
 $('crest').innerHTML=logo
 for(let item of all('[data-ico]'))item.innerHTML=icon(item.dataset.ico,Number(item.dataset.size||21))
 $('modes').innerHTML=modes.map(m=>(m.id==='fly'||m.id==='swim'?'<span class="spacer"></span>':'')+'<button class="mode" data-mode="'+m.id+'" title="'+m.label+' · '+m.hot+'" aria-label="'+m.label+'"><span class="key">'+m.hot+'</span>'+icon(m.icon,25)+'<span>'+localize(m.label)+'</span></button>').join('')
 $('keys').innerHTML=help.map(([a,b])=>'<span>'+a+'</span><span>'+b+'</span>').join('')
 $('timePresets').innerHTML=presets.map(([a,b,c])=>'<button data-preset="'+b+'">'+icon(c,20)+a+'</button>').join('')
 $('weatherChoices').innerHTML=weathers.map((w,i)=>'<button data-weather="'+i+'">'+icon(w.key,20)+w.name+'</button>').join('')
 $('quality').value=String(game.quality)
 $('rate').value=String(state.rate)
 const tour=new Tour(motion,(t,complete=false)=>{
  $('tourBar').hidden=!t.active;$('tour').classList.toggle('active',t.active)
  if(!t.active){
   $('controls').hidden=false
   if(complete)tell('导览结束，可以继续自由飞行')
   return
  }
  $('controls').hidden=true
  $('tourNumber').textContent='校园导览   '+pad(t.index+1)+' / '+pad(stops.length)
  $('tourName').textContent=stops[t.index][0]
  $('tourPause').setAttribute('aria-label',t.paused?'继续导览':'暂停导览')
  setIco('tourPause',t.paused?'play':'pause')
 })
 function showHud(show=true){
  if(!show&&panel)setPanel('')
  hidden=!show;$('hud').classList.toggle('off',hidden)
  $('return').hidden=show||!matchMedia('(pointer: coarse)').matches
  $('fps').hidden=hidden||!$('showfps').checked
  if(hidden)$('tip').classList.remove('show')
 }
 function pointerReset(){
  if(document.pointerLockElement)document.exitPointerLock()
  lockDrag=null;joyId=null;followFallback=false;armed=false;scene.classList.remove('dragging')
  $('thumb').style.transform=''
 }
 function setPanel(next){
  pointerReset();motion.clear()
  panel=next
  if(panel)showHud(true)
  $('shade').hidden=!panel
  for(let id of ['climatePanel','settings','mapPanel','roomPanel'])$(id).hidden=panel!==id
  document.body.classList.toggle('mapping',panel==='mapPanel'||panel==='roomPanel')
  if(panel==='roomPanel')directory.open()
  $('config').setAttribute('aria-expanded',String(panel==='settings'))
  $('climate').setAttribute('aria-expanded',String(panel==='climatePanel'))
  if(panel==='mapPanel'){map.reset();map.update(p,true)}
  if(!panel){scene.focus({preventScroll:true})}
 }
 function toggle(id){setPanel(panel===id?'':id)}
 function choose(k){
  tour.stop();if(panel)setPanel('')
  motion.clear();motion.mode(k,false)
  hintUntil=state.elapsed+9;lastMode=''
  if(k==='swim')tell(p.pool?'游泳馆 · W 游动，1 回到池边':'碧河 · 按 W 游动，9 上船，1 上岸')
  if(k==='boat')tell('碧河 · 按 W 划桨，A / D 转向，1 上岸')
  if(k==='car')tell('汽车已停在车道上 · W 前进，A / D 转向')
  if(k==='jet')tell('喷气机 · 松开推力会减速悬停')
  if(k==='pack')tell('喷气背包 · 按 E 上升，Q 下降')
 }
 function toPoint(q){
  tour.stop();setPanel('');motion.teleport(q);hintUntil=state.elapsed+6
 }
 map=createMap($('mini'),$('mapFull'),$('pois'),$('placeList'),$('search'),(x,z)=>{
  if(motion.goTo(x,z)){tour.stop();setPanel('');tell('已到达 · '+locationAt(motion.p.x,motion.p.z)[1])}
 },toPoint)
 function visit(action){
  tour.stop();setPanel('');action();hintUntil=state.elapsed+8;lastMode='';lastPos=-1
 }
 directory=createDirectory(motion.rooms,visit,()=>toggle('roomPanel'))
 $('roomsBtn').onclick=$('mapRooms').onclick=()=>toggle('roomPanel')
 $('backToMap').onclick=()=>toggle('mapPanel')
 function home(){tour.stop();setPanel('');motion.home();hintUntil=state.elapsed+9;tell('已回到碧河')}
 function startTour(){setPanel('');if(tour.active)tour.stop();else tour.start()}
 function setWeather(i,manual=true){
  if(manual){state.auto=false;$('autoWeather').checked=false}
  state.weather=i;state.toWeather=state.elapsed+180+Math.random()*150;prevWeather=''
 }
 function setTime(h,rate=0){
  state.clock=((h%24)+24)%24;state.rate=rate;$('rate').value=String(rate);lastClock=''
  syncWeather()
 }
 function syncWeather(){
  const hh=state.clock,tm=formatTime(hh),night=hh<5.98||hh>=18.13
  const w=weathers[state.weather]
  if(tm!==lastClock){
   $('time').textContent=tm;$('bigTime').textContent=tm
   $('timeRange').value=Math.floor(hh*60+.000001)%1440
   $('period').textContent=hh<5?'深夜':hh<7.4?'清晨':hh<11?'上午':hh<13.5?'中午':hh<17?'午后':hh<18.75?'傍晚':'夜晚'
   lastClock=tm
   all('[data-preset]').forEach(b=>b.classList.toggle('active',Math.abs(hh-Number(b.dataset.preset))<.038))
  }
  if(prevWeather!==w.key+night){
   setIco('weatherIcon',night&&state.weather===0?'moon':night&&state.weather===1?'cloud':w.key,22)
   $('weatherText').textContent=w.name
   all('[data-weather]').forEach(b=>{const active=Number(b.dataset.weather)===state.weather;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))})
   prevWeather=w.key+night
  }
 }
 async function audio(){
  try{
   const enabled=await sound.toggle()
   setIco('audio',enabled?'volume':'mute')
   $('audio').setAttribute('aria-label',enabled?'关闭环境音':'开启环境音')
   $('audio').classList.toggle('enabled',enabled);tell(enabled?'已开启环境音':'已关闭环境音')
  }catch{tell('当前浏览器无法开启环境音')}
 }
 async function fullscreen(){
  try{
   if(document.fullscreenElement)await document.exitFullscreen()
   else await document.documentElement.requestFullscreen()
  }catch{tell('可按 F11 进入全屏')}
 }
 function picture(){
  $('tip').classList.remove('show')
  const time=formatTime(state.clock).replace(':','-'),loc=motion.rooms?.title||locationAt(p.x,p.z)[1]
  game.draw(state.clock,state.weather,state.elapsed,0)
  scene.toBlob(blob=>{
   if(!blob){tell('照片保存失败');return}
   const url=URL.createObjectURL(blob),a=document.createElement('a')
   a.download='华工漫游_'+loc+'_'+time+'.png';a.href=url;a.click()
   setTimeout(()=>URL.revokeObjectURL(url),9000)
   if(!hidden)tell('已拍照 · '+loc)
  },'image/png')
 }
 function lock(){
  setPanel('')
  const fallback=()=>{followFallback=true;tell('窗口内鼠标跟随 · Esc 退出')}
  try{scene.requestPointerLock()?.catch(fallback)}catch{fallback()}
 }
 function togglePOV(){
  if(tour.active)tour.stop()
  motion.toggleCamera()
 }
 for(let btn of all('[data-mode]'))btn.onclick=()=>choose(btn.dataset.mode)
 for(let btn of all('.close'))btn.onclick=()=>setPanel('')
 for(let btn of all('[data-weather]'))btn.onclick=()=>setWeather(Number(btn.dataset.weather))
 for(let btn of all('[data-preset]'))btn.onclick=()=>setTime(Number(btn.dataset.preset))
 $('timeRange').oninput=e=>setTime(Number(e.target.value)/60)
 $('rate').onchange=e=>{state.rate=Number(e.target.value)}
 $('localtime').onclick=()=>{
  const h=new Date(Date.now()+8*3600000)
  setTime(h.getUTCHours()+h.getUTCMinutes()/60+h.getUTCSeconds()/3600,1)
 }
 $('autoWeather').onchange=e=>{state.auto=e.target.checked;state.toWeather=state.elapsed+70}
 const garage=$('garage')
 garage.add(new Option(EN?'Choose vehicle':'选择载具',''))
 for(const v of fleet) garage.add(new Option(v.name,v.id))
 garage.onchange=()=>{
  if(!garage.value)return
  tour.stop()
  setPanel('')
  motion.selectRide(garage.value)
  garage.value=''
 }
 $('quality').onchange=e=>game.setQuality(Number(e.target.value))
 $('sense').oninput=e=>{sensitivity=Number(e.target.value)*.01}
 $('bob').onchange=e=>{motion.bob=e.target.checked?.67:0}
 $('showfps').onchange=e=>{$('fps').hidden=!e.target.checked}
 $('showtips').onchange=()=>{hintUntil=state.elapsed+12}
 $('people').onchange=e=>{state.people=e.target.checked}
 $('audio').onclick=audio;$('fs').onclick=fullscreen;$('snap').onclick=picture;$('pov').onclick=togglePOV
 $('brand').onclick=$('initial').onclick=home
 $('clean').onclick=()=>showHud(false);$('return').onclick=()=>showHud(true)
 $('climate').onclick=()=>toggle('climatePanel');$('config').onclick=()=>toggle('settings')
 $('miniBox').onclick=$('location').onclick=()=>toggle(motion.rooms.indoors?'roomPanel':'mapPanel');$('shade').onclick=()=>setPanel('')
 $('tour').onclick=startTour;$('tourStop').onclick=()=>tour.stop()
 $('tourNext').onclick=()=>tour.next();$('tourPause').onclick=()=>tour.pause()
 $('mouseLock').onclick=lock
 document.addEventListener('fullscreenchange',()=>setIco('fs',document.fullscreenElement?'min':'max'))
 scene.addEventListener('contextmenu',e=>e.preventDefault())
 let armed=false,followFallback=false
 document.addEventListener('pointerlockchange',()=>{
  const followed=document.pointerLockElement===scene
  scene.classList.toggle('following',followed);followFallback=false
  if(followed){lockDrag=null;scene.classList.remove('dragging');if(!hidden)tell('鼠标已接管视角 · Esc 释放光标')}
  else{motion.clear();armed=false}
 })
 scene.addEventListener('click',e=>{
  if(armed&&e.button===0&&!document.pointerLockElement&&!panel&&$('follow').checked&&!followFallback)lock()
  armed=false
 })
 scene.addEventListener('dblclick',e=>{if(e.pointerType!=='touch'&&!document.pointerLockElement&&!$('follow').checked)lock()})
 scene.addEventListener('pointerdown',e=>{
  if(panel)return
  if(tour.active)tour.stop()
  if(document.pointerLockElement===scene)return
  armed=e.pointerType==='mouse'&&e.button===0
  scene.setPointerCapture(e.pointerId);scene.focus()
  lockDrag={id:e.pointerId,x:e.clientX,y:e.clientY};scene.classList.add('dragging')
 })
 const endDrag=e=>{if(e.pointerId===lockDrag?.id){lockDrag=null;scene.classList.remove('dragging')}}
 for(let event of ['pointerup','pointercancel','lostpointercapture'])scene.addEventListener(event,endDrag)
 document.addEventListener('pointermove',e=>{
  if(panel)return
  if(document.pointerLockElement===scene){motion.look(e.movementX,e.movementY,sensitivity);return}
  if(followFallback&&!lockDrag&&e.target===scene&&e.pointerType==='mouse'){
   motion.look(e.movementX,e.movementY,sensitivity);return
  }
  if(e.pointerId===lockDrag?.id){
   if(Math.abs(e.movementX)+Math.abs(e.movementY)>.4)armed=false
   motion.look(e.clientX-lockDrag.x,e.clientY-lockDrag.y,sensitivity*(e.pointerType==='touch'?1.6:1))
   lockDrag.x=e.clientX;lockDrag.y=e.clientY
  }
 })
 scene.addEventListener('wheel',e=>{e.preventDefault();if(!tour.active)motion.zoom(e.deltaY*(e.deltaMode===1?14:1))},{passive:false})
 document.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey)return
  const code=e.code
  if(code==='Escape'){
   if(followFallback){followFallback=false;return}
   if(panel)setPanel('')
   else if(hidden)showHud(true)
   else if(tour.active)tour.stop()
   else if(document.pointerLockElement)document.exitPointerLock()
   return
  }
  if(e.target.matches('input[type=search]'))return
  if(e.ctrlKey&&!['ControlLeft','ControlRight','KeyW','KeyA','KeyS','KeyD','KeyE','KeyQ','Space'].includes(code))return
  if(!e.repeat){
   if(code==='KeyN'){visit(()=>motion.rooms.enter('E3','2F'));return}
   if(code==='KeyU'){toggle('roomPanel');return}
   if(!panel&&motion.rooms?.indoors&&(code==='PageUp'||code==='PageDown')){motion.rooms.change(code==='PageUp'?1:-1);return}
   if(code==='KeyM'){toggle('mapPanel');return}
   if(code==='KeyT'){toggle('climatePanel');return}
   if(code==='Slash'){toggle('settings');e.preventDefault();return}
  }
  if(panel)return
  if(fullKeys.has(code)){
   if(tour.active)tour.stop()
   e.preventDefault();motion.keys.add(code);return
  }
  if(e.repeat)return
  if(code.startsWith('Digit')||code.startsWith('Numpad')){
   let n=Number(code.at(-1))
   if(modes[n-1])choose(modes[n-1].id)
   return
  }
  const cb={KeyJ:()=>choose('jet'),KeyF:()=>choose('fly'),KeyK:()=>choose('pack'),KeyR:home,
   KeyL:()=>motion.toggleLanding(),KeyB:audio,KeyG:startTour,KeyV:togglePOV,KeyP:picture,KeyH:()=>showHud(hidden)}
  if(cb[code]){e.preventDefault();cb[code]()}
 })
 document.addEventListener('keyup',e=>motion.keys.delete(e.code))
 window.addEventListener('blur',()=>{motion.clear();pointerReset()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden){motion.clear();pointerReset()}sound.visibility(document.hidden)})
 const joy=$('joy')
 const axis=e=>{
  if(joyId!==e.pointerId)return
  const r=joy.getBoundingClientRect(),dx=e.clientX-r.left-r.width*.5,dz=e.clientY-r.top-r.height*.5
  const k=Math.max(1,Math.hypot(dx,dz)/(r.width*.34))
  motion.stick.x=dx/k/(r.width*.34);motion.stick.z=dz/k/(r.width*.34)
  $('thumb').style.transform='translate('+dx/k+'px,'+dz/k+'px)'
 }
 joy.onpointerdown=e=>{tour.stop();joy.setPointerCapture(e.pointerId);joyId=e.pointerId;axis(e)}
 joy.onpointermove=axis
 joy.onpointercancel=joy.onpointerup=joy.onlostpointercapture=e=>{if(joyId===e.pointerId){joyId=null;motion.stick.x=motion.stick.z=0;$('thumb').style.transform=''}}
 for(let [id,prop,v] of [['lift','lift',1],['drop','lift',-1],['brake','brake',true],['boost','boost',true]]){
  const el=$(id)
  el.onpointerdown=e=>{tour.stop();el.setPointerCapture(e.pointerId);motion.stick[prop]=v}
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=()=>{if(motion.stick[prop]===v)motion.stick[prop]=0}
  el.oncontextmenu=e=>e.preventDefault()
 }
 function update(dt,fps){
  if(lastMode!==p.mode){
   all('[data-mode]').forEach(b=>{const active=b.dataset.mode===p.mode;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))})
   $('hints').innerHTML=tips[p.mode].map(([k,t])=>'<span><i class="keycap">'+k+'</i>'+localize(t)+'</span>').join('')
   const air=rules[p.mode].air
   $('lift').hidden=$('drop').hidden=!air;$('brake').hidden=air&&p.mode!=='jet'
   $('altbox').hidden=!air
   $('pov').hidden=p.mode==='fly'
   lastMode=p.mode;lastPos=-1
  }
  if(state.auto&&state.elapsed>state.toWeather){
   const next=[[1,1,2,3],[0,2,3,4],[1,4,5],[0,1,4],[1,2,5],[2,4]][state.weather]
   setWeather(next[Math.floor(Math.random()*next.length)],false)
  }
  syncWeather()
  if(hidden)return
  if(tour.active)$('tourProgress').style.width=(tour.progress*100)+'%'
  $('hints').classList.toggle('fade',!$('showtips').checked||state.elapsed>hintUntil)
  if(lastYaw===null||Math.abs(lastYaw-p.yaw-p.orbit)>.0008){lastYaw=p.yaw+p.orbit;drawCompass(lastYaw)}
  if(state.elapsed-lastPos>.081){
   map.update(p,panel==='mapPanel')
   directory.update()
   const [code,loc]=locationAt(p.x,p.z)
   $('locName').textContent=motion.rooms?.title||code+' · '+loc
   $('height').textContent=Math.round(p.alt)
   $('speed').textContent=Math.round(3.6*Math.hypot(p.speed,p.vy))
   lastPos=state.elapsed
  }
  if(state.elapsed-lastFps>.52){
   if(!$('fps').hidden)$('fps').textContent=Math.round(fps)+' FPS'
   lastFps=state.elapsed
  }
 }
 update(0,0)
 return {update,tour,directory,setTime,setWeather,choose,setPanel,showHud,toPoint,picture,get panel(){return panel},get hidden(){return hidden}}
}
