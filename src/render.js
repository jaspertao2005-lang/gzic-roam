import {buildForest} from './forest.js'
import {prepareStatic,visibleStatic,drawShadowCasters} from './staticWorld.js'
import {cullRoom} from './interiorBatches.js'
import {linkPaths} from './paths.js'
import {putEntrances} from './sites.js'
import * as T from 'three'
import * as shader from './shaders.js'
import {PI,TAU,mix,clamp,smooth,rand,reseed,north,south,westEnd,eastEnd,WATER,treeLog,buildings,bridges,pathLog,obstacles} from './plan.js'
import {surfaces} from './textures.js'
import {bake} from './geometry.js'
import {createLibrary,createColleges,createCenter,clockHands} from './landmarks.js'
import {createDistricts,createSports} from './blocks.js'
import {createTerrain,createPaths,createWaterfront,wayfinding} from './grounds.js'
import {createGarden,paintLeaves} from './garden.js'
import {createSurroundings} from './surroundings.js'
export const weathers=[
 {key:'sun',name:'晴朗',cloud:.08,rain:0,mist:0,wind:.21},
 {key:'cloudSun',name:'多云',cloud:.37,rain:0,mist:0,wind:.4},
 {key:'cloud',name:'阴天',cloud:.89,rain:0,mist:.08,wind:.57},
 {key:'fog',name:'薄雾',cloud:.46,rain:0,mist:.84,wind:.09},
 {key:'rain',name:'小雨',cloud:.78,rain:.58,mist:.24,wind:.67},
 {key:'storm',name:'雷雨',cloud:1,rain:1,mist:.34,wind:1}
]
function noiseMap(){
 const data=new Uint8Array(256*256)
 for(let i=0;i<data.length;i++)data[i]=Math.floor(rand()*256)
 let t=new T.DataTexture(data,256,256,T.RedFormat)
 t.magFilter=t.minFilter=T.LinearFilter;t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true;return t
}
const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
function uniforms(){
 let u={}
 for(let k of ['Time','Day','Dusk','Twilight','Cloud','Rain','Wet','Night','Mist','Density','Flash','Star','Height','Mirror','Sun','SunColor','Ambient','Zenith','Horizon','Moon','ShadowDetail','LocalSize','FarSize','ReflectOn','Wind'])u['u'+k]={value:0}
 for(let k of ['Map','Atlas','Leaves','Noise','Shadow','FarShadow','Reflect'])u['u'+k]={value:null}
 for(let k of ['LightMatrix','FarMatrix','Reflection'])u['u'+k]={value:new T.Matrix4()}
 for(let k of ['Sun','Moon','SunColor','Ambient','Zenith','Horizon'])u['u'+k]={value:vec()}
 u.uNoise.value=noiseMap();u.uLeaves.value=paintLeaves()
 for(const k of ['garden','forest','normal','bark','grass','brick','paving','asphalt','wood','blue','storm','evening','gloam'])u[k+'Map']={value:surfaces[k]}
 u.uFloorImage={value:null};u.uFloorMatrix={value:new T.Matrix4()};u.uReflectLevel={value:0}
 u.uFloorMirror={value:0};u.uReflectFloor={value:0}
 u.uWake={value:new T.Vector4()};u.uStroke={value:new T.Vector4()}
 u.uCut={value:new T.Vector4()};u.uCutFrame={value:new T.Vector4()}
 u.uPortal={value:new T.Vector4()};u.uAperture={value:new T.Vector4()}
 return u
}
function materials(u){
 const mat=(vertexShader,fragmentShader,defines={},options={})=>new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:u,defines,side:T.DoubleSide,...options})
 const world=(d={},opts={})=>mat(shader.worldVert,shader.worldFrag,d,opts)
 return {
  uniforms:u,
  bulk:world({},{side:T.FrontSide}),
  solid:world({UNBROKEN:1},{side:T.FrontSide}),
  solidMesh:world({UNBROKEN:1}),
  meshFar:mat(shader.worldVert,shader.horizonFrag),
  bulkFar:mat(shader.worldVert,shader.horizonFrag,{},{side:T.FrontSide}),
  leafFar:mat(shader.worldVert,shader.horizonFrag,{LEAF:1},{alphaToCoverage:true}),
  mesh:world(),leaf:world({LEAF:1},{alphaToCoverage:true}),sign:world({SIGN:1},{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),
  sky:mat(shader.skyVert,shader.skyFrag,{},{depthWrite:false,side:T.BackSide}),
  halo:mat(shader.haloVert,shader.haloFrag,{},{transparent:true,depthWrite:false,blending:T.AdditiveBlending}),
  water:mat(shader.waterVert,shader.waterFrag),
  depth:mat(shader.depthVert,shader.depthFrag,{},{colorWrite:false}),
  depthLeaves:mat(shader.depthVert,shader.depthFrag,{LEAF:1},{colorWrite:false})
 }
}
function waterMesh(mat){
 const geo=new T.BufferGeometry(),pos=[],id=[]
 for(let x=westEnd;x<=eastEnd;x+=2){
  const i=pos.length/3;pos.push(x,WATER,north(x),x,WATER,south(x))
  if(i>0)id.push(i-2,i-1,i,i,i-1,i+1)
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(id)
 const mesh=new T.Mesh(geo,mat);mesh.name='碧河';mesh.renderOrder=2;return mesh
}
function createShadow(dim,radius,depth){
 const tex=new T.DepthTexture(dim,dim,T.UnsignedIntType)
 tex.magFilter=tex.minFilter=T.LinearFilter
 tex.compareFunction=T.LessEqualCompare
 const target=new T.WebGLRenderTarget(dim,dim,{depthTexture:tex,depthBuffer:true,stencilBuffer:false})
 const camera=new T.OrthographicCamera(-radius,radius,radius,-radius,2,depth)
 const last=vec(5000,0,5000),sun=vec()
 return {target,camera,dim,radius,depth,last,sun}
}
function setShadow(data,look,sun,mat){
 const {camera,depth}=data
 camera.position.copy(look).addScaledVector(sun,depth*.5)
 camera.lookAt(look);camera.updateMatrixWorld()
 mat.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
 data.last.copy(look);data.sun.copy(sun)
}
function updateSky(u,clock,weather,sec,flash){
 const {cloud,rain,mist,wind}=weather,h=clock,theta=(h-6)*PI/12
 const sun=u.uSun.value.set(Math.cos(theta),Math.sin(theta)*.884,.36+.12*Math.sin(theta)).normalize()
 const moon=u.uMoon.value.set(-Math.cos(theta),-Math.sin(theta)*.91,-.11).normalize()
 const day=smooth(-.136,.23,sun.y),dusk=Math.exp(-(((sun.y-.032)/.22)**2))*(1-.69*cloud)
 const twilight=Math.exp(-(((sun.y+.058)/.122)**2))*(1-.878*cloud)
 const night=1-smooth(-.115,.107,sun.y)
 const overcast=clamp((cloud-.29)*1.32,0,1)
 u.uTwilight.value=twilight;u.uDay.value=day;u.uNight.value=night;u.uDusk.value=dusk
 u.uCloud.value=cloud;u.uRain.value=rain;u.uWind.value=wind;u.uWet.value=rain
 u.uStar.value=(1-smooth(-.41,-.18,sun.y))*(1-cloud)
 u.uMist.value=mist;u.uTime.value=sec;u.uFlash.value=flash
 u.uDensity.value=.000885+(.00021*(1-day))+.00053*overcast+.0136*mist*mist+.00079*rain+.00011*dusk
 const z=u.uZenith.value,H=u.uHorizon.value
 z.set(.03,.068,.164).lerp(vec(.139,.472,.829),day).lerp(vec(.227,.317,.55),dusk*.78)
 H.set(.168,.24,.37).lerp(vec(.814,.916,.966),day).lerp(vec(1.,.616,.387),dusk*.97)
 z.lerp(vec(.074,.107,.326),twilight)
 H.lerp(vec(1.014,.553,.542),twilight)
 z.lerp(vec(.54,.598,.681).multiplyScalar(.31+.69*day),overcast).multiplyScalar(1.-.46*rain)
 H.lerp(vec(.81,.86,.878).multiplyScalar(.45+.55*day),overcast).multiplyScalar(1.-.39*rain)
 H.lerp(vec(.844,.882,.89).multiplyScalar(.43+.57*day),mist)
 u.uSunColor.value.set(.622,.57,.508).lerp(vec(.918,.381,.114),dusk*.96)
  .multiplyScalar(smooth(-.065,.135,sun.y)*(1-.85*overcast)*(1-.56*mist)*(1-.68*rain))
 u.uAmbient.value.set(.201,.283,.437).lerp(vec(.566,.638,.769),day)
  .lerp(vec(.56,.497,.516),dusk*.46)
  .lerp(vec(.436,.417,.659),twilight*.94)
  .lerp(vec(.808,.851,.884).multiplyScalar(.31+.69*day),overcast*.7)
  .multiplyScalar(1.-.34*rain)
}
export function createRenderer(canvas,quality=2){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',alpha:false,preserveDrawingBuffer:false})
 renderer.info.autoReset=false
 const scene=new T.Scene(),staticScene=new T.Scene()
 const camera=new T.PerspectiveCamera(59,1,.125,4100),mirror=new T.PerspectiveCamera()
 const ctx=renderer.getContext(),hw=ctx.getExtension('WEBGL_debug_renderer_info')
 const gpu=hw?ctx.getParameter(hw.UNMASKED_RENDERER_WEBGL):''
 const u=uniforms(),mat=materials(u)
 const sky=new T.Mesh(new T.SphereGeometry(1,26,16),mat.sky);sky.frustumCulled=false;sky.renderOrder=24;sky.name='岭南天光'
 const water=waterMesh(mat.water)
 scene.add(sky,water,staticScene)
 const hemi=new T.HemisphereLight(0xe1efff,0xad9367,1.77),direct=new T.DirectionalLight(0xfff0d6,2.05)
 scene.add(hemi,direct)
 const target=new T.WebGLRenderTarget(640,360,{depthBuffer:true,generateMipmaps:false})
 u.uReflect.value=target.texture
 const weather={...weathers[0]}
 let prepareTrees=()=>{},nodes=[],local,far,clockTick=()=>{},counts={},size=2,rtw=1,rth=1,reflectFrame=0,lastRef=false
 let frame=0,room=null,outside=false
 const floorTarget=new T.WebGLRenderTarget(512,256,{depthBuffer:true})
 const floorCamera=new T.PerspectiveCamera()
 let floorFrame=-5,priorLevel='',priorDir=vec(),priorPos=vec()
 function visit(venue,preview=false,door){
  room=venue;outside=preview
  priorLevel='';floorFrame=-6
  if(!room){u.uCut.value.z=0;u.uReflectFloor.value=0}
  else{
   const s=room.site,library=s.kind==='library'
   const arcade=s.kind==='shops'
   const d=door||s.doors[0]
   u.uCut.value.set(s.x,s.z,library?(preview?45.77:57):s.w/2+.79,library?(preview?44.803:55):s.d/2+.79)
   u.uCutFrame.value.set(s.c,-s.s,library?(preview?Math.max(.106,d.Y-.021):-9):s.y-.065,library?(preview?(d.level==='1F'?4.142:27):31.99):s.y+s.h+.054)
   u.uPortal.value.set(d.X,d.Z,d.c,d.s)
   u.uAperture.value.set(d.span,d.Y+d.height,d.Y,preview&&!library&&!arcade?1:0)
  }
 }
 function resize(W=innerWidth,H=innerHeight){
  camera.aspect=W/H;camera.updateProjectionMatrix()
  const scale=[.73,1,1.36,1.85][size]
  const density=Math.min(devicePixelRatio*scale,Math.sqrt([830000,1600000,2740000,5500000][size]/(W*H)))
  renderer.setPixelRatio(density);renderer.setSize(W,H,false)
  u.uHeight.value=H*density
  rtw=Math.min(1540,Math.round(W*density*[.265,.375,.53,.72][size]));rth=Math.round(rtw*H/W)
  target.setSize(Math.max(1,rtw),Math.max(1,rth));lastRef=false
  floorTarget.setSize(Math.max(1,rtw),Math.max(1,rth));floorFrame=-6
 }
 function setQuality(q){
  size=clamp(q,0,3)
  if(local)local.target.dispose()
  if(far)far.target.dispose()
  local=createShadow([512,1536,2048,3072][size],131,820)
  far=createShadow([1536,2048,3072,4096][size],784,2540)
  u.uShadow.value=local.target.depthTexture;u.uFarShadow.value=far.target.depthTexture
  u.uLocalSize.value=1/local.dim;u.uFarSize.value=1/far.dim;u.uShadowDetail.value=size===0?1:2
  resize()
 }
 setQuality(quality)
 function build(){
  reseed(193411)
  createTerrain();createLibrary();createColleges();createCenter();createDistricts();createSports()
  createWaterfront();createPaths();wayfinding();putEntrances();linkPaths();createGarden();createSurroundings()
  counts=bake(staticScene,mat);nodes=prepareStatic(staticScene);prepareTrees=buildForest(staticScene,mat);clockTick=clockHands(scene)
  Object.assign(counts,{trees:treeLog.length,structures:buildings.length,paths:pathLog.length,obstacles:obstacles.length})
  console.info('GZIC',counts)
 }
 function shadows(){
  if(u.uDay.value<.02)return
  const sun=u.uSun.value,spot=vec(-200,8,-32),nearPos=camera.position.clone()
  nearPos.y=clamp(nearPos.y*.55,3,78)
  nearPos.addScaledVector(camera.getWorldDirection(vec()).setY(0),39)
  const updateNear=size>0&&(local.last.distanceTo(nearPos)>39||local.sun.distanceTo(sun)>.019)
  const updateFar=far.sun.distanceTo(sun)>.031
  if(!updateFar&&!updateNear)return
  if(updateFar){
   setShadow(far,spot,sun,u.uFarMatrix.value)
   drawShadowCasters(nodes,mat,far.camera,true);prepareTrees(far.camera,size,true)
   renderer.setRenderTarget(far.target);renderer.render(staticScene,far.camera)
  }
  if(updateNear){
   setShadow(local,nearPos,sun,u.uLightMatrix.value)
   drawShadowCasters(nodes,mat,local.camera,false);prepareTrees(local.camera,size,true)
   renderer.setRenderTarget(local.target);renderer.render(staticScene,local.camera)
  }
  renderer.setRenderTarget(null)
 }
 const matrix=new T.Matrix4(),frustum=new T.Frustum()
 const waterBox=new T.Box3(vec(westEnd,WATER-.3,-52),vec(eastEnd,WATER+.3,68))
 const waterRegions=Array.from({length:34},(_,i)=>{
  const x=mix(westEnd,eastEnd,i/34),X=mix(westEnd,eastEnd,(i+1)/34)
  return new T.Box3(vec(x,WATER-.4,Math.min(north(x),north(X))-3),vec(X,WATER+.4,Math.max(south(x),south(X))+3))
 })
 const surfacePlane=[new T.Plane(vec(0,1,0),-WATER-.002)]
 function reflections(){
  matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  frustum.setFromProjectionMatrix(matrix)
  const nearRiver=Math.abs(camera.position.z)<(size===0?160:470)+camera.position.y
  let show=nearRiver&&frustum.intersectsBox(waterBox)&&waterRegions.some(b=>frustum.intersectsBox(b))
  u.uReflectOn.value=show?1:0
  if(!show){lastRef=false;return}
  if(lastRef&&!u.uStroke.value.x&&frame-reflectFrame<(size<2?3:1))return
  lastRef=true;reflectFrame=frame
  mirror.copy(camera)
  const dir=camera.getWorldDirection(vec());dir.y*=-1
  mirror.position.y=2*WATER-camera.position.y
  mirror.up.set(0,-1,0);mirror.lookAt(mirror.position.clone().add(dir));mirror.updateMatrixWorld()
  u.uReflection.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
  const saved=u.uHeight.value;u.uHeight.value=rth;u.uMirror.value=1
  if(u.uStroke.value.x)renderer.clippingPlanes=surfacePlane
  visibleStatic(nodes,mat,mirror,size,room,true,outside);prepareTrees(mirror,size,false,true)
  if(room)cullRoom(room,mirror,size,true,outside)
  renderer.setRenderTarget(target);water.visible=false;renderer.render(scene,mirror)
  renderer.clippingPlanes=[]
  renderer.setRenderTarget(null);water.visible=true;u.uMirror.value=0;u.uHeight.value=saved
 }
 function reflectInterior(){
  const f=room?.active
  if(!f||!size||f.y<0||!['library','shops','sports'].includes(f.site.kind)||camera.position.y<f.y+.18||camera.position.y-f.y>5.8){
   u.uReflectFloor.value=0;return
  }
  const dir=camera.getWorldDirection(vec())
  if(dir.y>.66){u.uReflectFloor.value=0;return}
  u.uReflectFloor.value=1
  if(f.id===priorLevel&&frame-floorFrame<(size>1?1:2)&&priorPos.distanceTo(camera.position)<.24&&priorDir.distanceTo(dir)<.048)return
  if(f.id===priorLevel&&frame-floorFrame<16&&priorPos.distanceTo(camera.position)<.001&&priorDir.distanceTo(dir)<.0001)return
  priorLevel=f.id;floorFrame=frame;priorDir.copy(dir);priorPos.copy(camera.position)
  u.uReflectLevel.value=f.y
  const m=floorCamera
  m.copy(camera);m.position.y=2*f.y-camera.position.y
  dir.y*=-1;m.up.set(0,-1,0);m.lookAt(m.position.clone().add(dir));m.updateMatrixWorld()
  u.uFloorMatrix.value.multiplyMatrices(m.projectionMatrix,m.matrixWorldInverse)
  u.uFloorMirror.value=1;u.uFloorImage.value=null
  renderer.setRenderTarget(floorTarget)
  // Reflect the same architecture and daylight, clipped at the polished floor.
  const prev=staticScene.visible
  staticScene.visible=false;water.visible=false
  const skip=[]
  for(let child of scene.children)if(child!==room.root&&child!==sky&&child.visible){
   child.visible=false;skip.push(child)
  }
  cullRoom(room,m,size,true)
  renderer.render(scene,m)
  for(let child of skip)child.visible=true
  water.visible=true;staticScene.visible=prev
  renderer.setRenderTarget(null)
  u.uFloorMirror.value=0;u.uFloorImage.value=floorTarget.texture
 }
 function draw(clock,idx,time,dt,flash=0,instant=false){
  frame++;renderer.info.reset()
  const next=weathers[idx]||weathers[0]
  for(let key of ['cloud','mist','rain','wind'])weather[key]=mix(weather[key],next[key],instant?1:1-Math.exp(-dt*1.58))
  updateSky(u,clock,weather,time,flash)
  hemi.intensity=(.54+1.38*u.uDay.value)*(1-.34*weather.rain)
  direct.intensity=3.75*u.uSunColor.value.x;direct.position.copy(u.uSun.value).multiplyScalar(244)
  clockTick(clock);camera.updateMatrixWorld()
  shadows()
  if(room&&!outside){u.uReflectOn.value=0;reflectInterior();lastRef=false}
  else {u.uReflectFloor.value=0;reflections()}
  visibleStatic(nodes,mat,camera,size,room,false,outside);prepareTrees(camera,size,false,false,room&&!outside)
  if(room)cullRoom(room,camera,size,false,outside)
  renderer.render(scene,camera)
 }
 return {scene,staticScene,camera,build,draw,visit,get indoors(){return !!room&&!outside},resize,renderer,setQuality,weather,mat,u,gpu,get counts(){return counts},get quality(){return size},get frame(){return frame}}
}

