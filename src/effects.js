import * as T from 'three'
import {PI,TAU,mix,clamp,smooth,len,land,deckAt,floorY,hit,north,south,range,rand,pick,inWater} from './plan.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

function rainCurtain(scene,u){
 const g=new T.BufferGeometry(),drops=7700,a=[],attr=[]
 for(let i=0;i<drops;i++){
  const x=rand(),y=rand(),z=rand(),k=rand()
  a.push(x,y,z,x,y,z);attr.push(k,0,k,1)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(a,3))
 g.setAttribute('lineInfo',new T.Float32BufferAttribute(attr,2))
 const m=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,
 vertexShader:`
  uniform float uTime,uRain,uWind;
  attribute vec2 lineInfo;
  varying float strength;
  void main(){
   vec3 v=position*vec3(35.,27.,35.);
   float d=lineInfo.x;
   v.y-=uTime*(12.+d*6.);
   v.x+=uTime*3.4*uWind;
   v=mod(v-cameraPosition+vec3(17.5,13.5,17.5),vec3(35.,27.,35.))-vec3(17.5,13.5,17.5);
   v+=vec3(.085*uWind,-.42-.31*d,.044)*lineInfo.y;
   strength=(.086+.28*lineInfo.y)*uRain*(1.-smoothstep(7.,17.,length(v)))*step(d,uRain);
   v+=cameraPosition;
   if(v.y<-.55)strength=0.;
   gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);
  }`,fragmentShader:`
   varying float strength;
   uniform float uDay;
   void main(){gl_FragColor=vec4(vec3(.75,.85,.95)*(.71+.29*uDay),strength);}
  `})
 const mesh=new T.LineSegments(g,m)
 mesh.frustumCulled=false;mesh.renderOrder=10;mesh.visible=false
 mesh.onBeforeRender=(_r,_s,c)=>{m.uniforms.uRain.value}
 scene.add(mesh);return mesh
}
function birds(scene){
 const points=[],cells=[]
 for(let flock=0;flock<3;flock++)for(let i=0;i<8;i++){
  const j=points.length/3
  for(let k=0;k<7;k++)points.push(0,0,0)
  cells.push(j,j+1,j+2,j+2,j+1,j+3,j,j+4,j+5,j+5,j+4,j+6)
 }
 const geo=new T.BufferGeometry(),p=new T.Float32BufferAttribute(points,3)
 geo.setAttribute('position',p);geo.setIndex(cells)
 const mat=new T.MeshBasicMaterial({color:0x48545a,side:T.DoubleSide})
 const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;scene.add(mesh)
 return (t,day,rain)=>{
  mesh.visible=day>.14&&rain<.62
  for(let j=0;j<24;j++){
   const group=Math.floor(j/8),i=j%8,k=j*7
   const a=t*.050+group*2.114+i*.027,x=-69+Math.sin(a)*(231+group*38)+(i%3)*4.4,y=33+group*12+4*Math.sin(a*2.63)+Math.sin(i*4+t*.74),z=Math.cos(a)*42+(i%3)*5+group*11
   const flap=Math.sin(t*6.36+i*5)*.245
   p.setXYZ(k,x+.41,y,z)
   for(let q=0;q<2;q++){
    const s=q?1:-1,b=k+q*3
    p.setXYZ(b+1,x-.36,y,z+s*.13);p.setXYZ(b+2,x+.13,y+.14+flap*.37,z+s*.38)
    p.setXYZ(b+3,x-.31,y+flap,z+s*.817)
   }
  }
  p.needsUpdate=true
 }
}
function pedestrians(scene){
 const outfits=[0xdee6de,0xf4dbbc,0xe7b441,0xe7e4df,0x466678,0xb95b40,0x508a85,0x798e7a]
 const routes=[
  [-57,-54,-57,37,3],[57,44,57,-48,3],[-165,-38,-175,34,3],[169,-38,150,33,3],
  [3,275,3,185,5],[-4,275,-4,220,3],[-155,210,-155,80,4],[155,216,155,84,5],
  [31,408,31,322,4],[-31,408,-31,318,3],[79,283,79,90,3],
  [-152,0,127,0,12,'north'],[-154,0,148,0,14,'south'],[-311,0,-202,0,5,'north'],
  [12,0,120,0,3,'south'],[-74,-239,74,-239,5],
  [-4,171,-4,96,3],[-45,-70,47,-70,4],[1.4,-74,1.4,-140,4],[-157,-61,-157,-162,4],[155,-61,155,-172,4]
 ]
 const everyone=[]
 for(let [x,z,X,Z,n,kind] of routes){
  for(let i=0;i<n;i++)everyone.push({x,z,X,Z,kind,length:len(X-x,Z-z),phase:rand()*2,speed:range(1.13,1.79),side:range(-.97,.97),shirt:pick(outfits),legs:pick([0x223541,0x535e5c,0x3d4b5b,0x526877]),bag:pick([0x894d2e,0x284443,0x353d4d,0x18384a]),skin:pick([0xb97a59,0xe5b18a,0xcd956a]),height:range(.9,1.045)})
 }
 for(const [i,b] of everyone.entries()){
  b.hair=[0x221e1e,0x402921,0x311b15,0x24201c][i%4];b.long=i%3===0;b.bagged=i%4!==2
  if(b.x===-57||b.x===57)b.side=(i%2?1:-1)*1.3
 }
 const mat=new T.MeshLambertMaterial()
 const cubes=new T.InstancedMesh(new RoundedBoxGeometry(1,1,1,1,.17),mat,everyone.length*23)
 const heads=new T.InstancedMesh(new T.SphereGeometry(1,10,7),mat,everyone.length*18)
 const flat=new T.InstancedMesh(new T.CircleGeometry(1,10),new T.MeshBasicMaterial({color:0x1c2622,transparent:true,opacity:.31,depthWrite:false}),everyone.length)
 cubes.frustumCulled=heads.frustumCulled=flat.frustumCulled=false
 scene.add(cubes,heads,flat)
 let anchor=new T.Object3D(),piece=new T.Object3D(),mat4=new T.Matrix4(),color=new T.Color()
 function limb(mesh,x,y,z,w,h,d,c,a=0,b=0){
  piece.position.set(x,y,z);piece.scale.set(w,h,d);piece.rotation.set(a,b,0);piece.updateMatrix()
  mat4.multiplyMatrices(anchor.matrix,piece.matrix)
  mesh.setMatrixAt(mesh.count,mat4);mesh.setColorAt(mesh.count++,color.setHex(c))
 }
 return (t,camera,day,rain,show)=>{
  const active=show&&rain<.82&&camera.position.y<205
  cubes.visible=heads.visible=flat.visible=active
  if(!active)return
  cubes.count=heads.count=flat.count=0
  for(let b of everyone){
   if(day<.2&&b.phase>1.12)continue
   let f=(t*b.speed/b.length+b.phase)%2,dir=f>1?-1:1
   if(f>1)f=2-f
   let x=mix(b.x,b.X,f),z=mix(b.z,b.Z,f),yaw=Math.atan2(b.X-b.x,b.z-b.Z)
   if(b.kind){
    const fn=b.kind==='north'?north:south
    z=fn(x)+(b.kind==='north'?-1:1)*(8.8+Math.sin(x*.042)*1.33)
    yaw=Math.atan2(2,fn(x-1)-fn(x+1))
   }
   x+=b.side*Math.cos(yaw);z+=b.side*Math.sin(yaw)
   if(dir<0)yaw+=PI
   const h=floorY(x,z),d=len(x-camera.position.x,z-camera.position.z)
   if(d>209||d<2.45||hit(x,z,.16,h+.06,1.67))continue
   const a=t*b.speed*4.13+b.phase*3,k=Math.sin(a),bob=Math.sin(a*2)*.018
   anchor.position.set(x,h,z);anchor.rotation.set(0,-yaw,0);anchor.scale.setScalar(b.height);anchor.updateMatrix()
   const wet=rain>.24,near=d<33
   const sway=.037*Math.cos(a),hip=.918+bob,waist=hip+.22
   const segment=(x,y,z,Y,Z,w,col)=>limb(cubes,x,.5*(y+Y),.5*(z+Z),w,Math.hypot(Y-y,Z-z)+.05,w*1.06,col,Math.atan2(z-Z,y-Y))
   // A light contrapposto and bent knees keep both feet on the surface.
   limb(cubes,0,waist,-.015,.381,.523,.226,b.shirt,-.078,sway)
   limb(heads,0,hip+.438,-.024,.213,.1,.115,b.shirt)
   limb(heads,0,hip-.016,.006,.174,.118,.114,b.legs)
   limb(heads,0,hip+.667,-.052,.126,.155,.129,b.skin)
   limb(heads,0,hip+.741,-.023,.14,.119,.142,b.hair,-.143)
   if(b.long){
    limb(heads,0,hip+.606,.039,.143,.199,.1,b.hair,-.1)
    limb(heads,0,hip+.754,.105,.084,.084,.084,b.hair)
   }
   if(near){
    limb(cubes,0,hip+.526,-.027,.132,.142,.142,b.skin)
    limb(heads,0,hip+.651,-.172,.027,.029,.024,b.skin)
    limb(cubes,0,hip+.589,-.16,.044,.008,.009,0x9f5a4c)
   }
   if(b.bagged){
    limb(cubes,0,hip+.245,.164,.299,.399,.156,b.bag,-.056)
    if(near){
     limb(cubes,0,hip+.194,.242,.224,.15,.057,b.bag)
     limb(cubes,0,hip+.239,.272,.171,.013,.009,0xd3ba91)
     limb(cubes,0,hip+.344,.242,.067,.043,.013,0xcc9768)
    }
   }
   for(let s of [-1,1]){
    const f=s*k,w=.103*s,arm=s*.223,step=Math.max(0,Math.cos(a)*s)
    const fy=.091+step*.127,fz=f*.297,kz=fz*.49-.042-step*.16
    const ky=hip-.406+Math.abs(f)*.022
    segment(w,hip,0,ky,kz,.148,b.legs);segment(w,ky,kz,fy,fz,.123,b.legs)
    limb(cubes,w,fy-.023,fz-.045,.139,.113,.249,0xf1eee3,step*.355)
    const hold=wet&&s===1,ez=hold?-.116:-f*.115,hy=hip+(hold?.397:-.101),hz=hold?-.201:ez-.096-f*.089
    segment(arm,hip+.446,-.016,hip+.193,ez,.126,b.shirt)
    segment(arm,hip+.193,ez,hy,hz,.088,b.skin)
    if(near){
     limb(heads,arm,hy-.003,hz,.048,.072,.057,b.skin)
     limb(heads,s*.045,hip+.681,-.173,.011,.014,.008,0x34201b)
     limb(heads,s*.119,hip+.654,-.038,.021,.035,.023,b.skin)
     if(b.bagged)limb(cubes,s*.131,hip+.312,-.092,.043,.34,.093,b.bag,-.13)
    }
   }
   if(wet){
    limb(cubes,.214,1.58,-.202,.022,.888,.022,graphite)
    limb(heads,.127,1.992,-.083,.646,.154,.651,b.shirt)
    limb(heads,.127,2.14,-.083,.032,.055,.032,graphite)
   }
   limb(flat,0,.065,0,.321,.46,1,0xffffff,-PI/2)
  }
  for(let mesh of [cubes,heads,flat]){mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true}
 }
}
const graphite=0x33444d
export function createEffects(game){
 const {scene,camera,u,weather}=game
 const drops=rainCurtain(scene,u),flock=birds(scene),students=pedestrians(scene)
 let nextStorm=0,thunder=0,storm=false
 return (t,dt,people,sound)=>{
  const rain=weather.rain,p=camera.position
  const covered=deckAt(p.x,p.z)
  const indoors=game.indoors||!!hit(p.x,p.z,.06,p.y+.52,35)||Math.abs(p.x)<11&&p.z>89&&p.z<178&&p.y<29||covered?.b.kind==='covered'&&p.y<covered.h+3.88
  drops.visible=rain>.025&&!indoors
  flock(t,u.uDay.value,rain)
  students(t,camera,u.uDay.value,rain,people)
  if(rain>.914&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   if(!storm){nextStorm=t+1.44;storm=true}
   if(t>nextStorm){thunder=.53;nextStorm=t+range(8,17);sound.thunder()}
  }else storm=false
  thunder*=Math.exp(-dt*8.9)
  return thunder
 }
}

