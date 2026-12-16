import {devicePanel} from './device.js'
import {loadSurfaces} from './textures.js'
import {createRenderer} from './render.js'
import {createVehicles} from './vehicles.js'
import {createEffects} from './effects.js'
import {createSound} from './sound.js'
import {createUI} from './interface.js'
import {Rooms} from './rooms.js'
import {Motion} from './motion.js'
import * as plan from './plan.js'
const canvas=document.getElementById('scene'),loading=document.getElementById('loading')
let toastTimer
function tell(message){
 const el=document.getElementById('tip')
 el.textContent=message;el.classList.add('show')
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2200)
}
function fail(error,info){
 console.error(error)
 loading.hidden=false;loading.classList.remove('done')
 document.getElementById('loadText').textContent=info||'无法启动三维场景。请用新版 Chrome 或 Edge 打开，并在浏览器中启用图形加速。'
 document.querySelector('.loadLine').hidden=true
 const retry=document.getElementById('retry');retry.hidden=false;retry.onclick=()=>location.reload()
}
const raf=()=>new Promise(cb=>requestAnimationFrame(cb))
async function boot(){
 await raf()
 await loadSurfaces()
 const game=createRenderer(canvas,1)
 game.renderer.debug.onShaderError=(gl,program,v,f)=>{
  const error=new Error([gl.getProgramInfoLog(program),gl.getShaderInfoLog(v),gl.getShaderInfoLog(f)].join('\n'))
  throw error
 }
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('WebGL context lost','图形设备连接中断，请重新加载。')})
 const sound=createSound()
 game.build()
 const motion=new Motion(game.camera,tell),vehicles=createVehicles(game.scene),fx=createEffects(game)
 const rooms=new Rooms(game,motion,tell);motion.rooms=rooms
 const state={clock:16.25,weather:0,rate:12,elapsed:0,auto:false,toWeather:220,people:true,frame:0,freeze:false}
 const ui=createUI(game,motion,sound,state,tell)
 const meter=devicePanel(game,ui)
 let last=0,fps=60,resizing=false
 function draw(dt,instant=false){
  state.elapsed+=dt
  state.clock=(state.clock+dt*state.rate/3600)%24
  if(!ui.panel){
   if(ui.tour.active)ui.tour.step(dt)
   else motion.step(dt)
  }
  const p=motion.p
  game.u.uStroke.value.set(p.mode==='boat'?2:p.mode==='swim'?1:0,p.speed,p.phase,0)
  game.u.uWake.value.set(p.x,p.z,Math.sin(p.yaw),-Math.cos(p.yaw))
  vehicles.update(p,state.elapsed,dt,game.u.uDay.value)
  const flash=fx(state.elapsed,dt,state.people,sound)
  sound.update(motion.p,game.weather,state.clock)
  game.draw(state.clock,state.weather,state.elapsed,dt,flash,instant)
  ui.update(dt,fps)
  state.frame++
 }
 window.addEventListener('resize',()=>{resizing=true})
 const onframe=t=>{
  if(!document.hidden&&!state.freeze){
   const delta=last?(t-last)*.001:.016
   fps+=.055*(1/Math.max(1/240,delta)-fps)
   last=t;meter.sample(t)
   if(resizing){resizing=false;game.resize()}
   try{draw(Math.min(.1,delta))}catch(e){fail(e,'场景运行中断，请重新加载。');return}
  }else last=0
  requestAnimationFrame(onframe)
 }
 if(location.hash==='#qa')window.gzic={game,meter,rooms,motion,vehicles,ui,sound,state,plan,draw}
 draw(0,true)
 await raf();loading.classList.add('done')
 setTimeout(()=>{loading.hidden=true},530)
 document.documentElement.dataset.ready='true'
 requestAnimationFrame(onframe)
}
boot().catch(e=>fail(e))

