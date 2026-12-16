import {PI,len,valid,land,safe} from './plan.js'
import {box,cyl,sign,glow,pool,P,C} from './geometry.js'

export const sites=[], entrances=[]
const ordinary={clock:'钟楼展室',visitor:'访客服务站',lab:'学院楼',service:'校区服务中心',teaching:'公共教学楼',sports:'体育馆',experiment:'公共实验楼',apart:'教师公寓',res:'学生公寓',white:'综合楼',tall:'学院楼',cafe:'学生餐厅',books:'鲤享书店',library:'图书馆',shops:'双创中心 · 凌云街'}
export function register(code,kind,x,z,w,d,angle=0,h=4.1,y=.105){
 if(!code)code=z<0?(x>245?'G5':x<0?'D5':x<210?'F5':'G6'):'F1'
 const name=ordinary[kind]||'校园建筑',suffix=sites.filter(s=>s.code===code).length
 const s={id:suffix?code+'-'+(suffix+1):code,code,name,kind,x,z,w,d,angle,h,y,doors:[]}
 sites.push(s)
 return s
}
export function local(site,x,z){
 const dx=x-site.x,dz=z-site.z
 return [dx*site.c-dz*site.s,dz*site.c+dx*site.s]
}
export function world(site,x,z){
 return [site.x+site.c*x+site.s*z,site.z-site.s*x+site.c*z]
}
function addDoor(site,x,z,a,span=1.873,label=true,level=site.kind==='library'?'2F':'1F'){
 const [X,Z]=world(site,x,z),A=site.angle+a,c=Math.cos(A),s=Math.sin(A),Y=level==='1F'&&site.kind==='library'?.14:site.y
 const [exitX,exitZ]=safe(X+s*2.45,Z+c*2.45,.39)
 const door={site,x,z,a,span,X,Y,Z,A,c,s,exitX,exitZ,level,open:site.kind==='shops',height:site.kind==='library'?3.222:site.kind==='clock'?2.153:2.576}
 entrances.push(door);site.doors.push(door)
 if(!label)return
 const M=(u,y,out)=>[X+u*c+out*s,Y+y,Z-u*s+out*c]
 const b=(u,y,out,W,H,D,color,k=0)=>box(...M(u,y,out),W,H,D,color,k,A)
 const compact=site.kind==='clock',res=site.kind==='res',visitor=site.kind==='visitor'
 const accent=res?0x8c5037:site.kind==='books'?0x713f2c:compact?0x544534:0x21413f
 const h=door.height,r=span+.21
 const scale=compact?.63:visitor?.777:1
 // All the opening parts are owned by the live threshold. Only the jambs,
 // name and canopy are static. The opaquely glazed shell is cut at the opening.
 for(let k of [-1,1]){
  b(k*r*.995,h*.5,.578,.191,h+.12,.384,0xa39679,P.metal)
  b(k*(r+.313*scale),h*.5,.33,.44*scale,h+.032,.622,0x9b5743,P.brick)
  b(k*(r+.042),.18,.798,.336,.358,.152,0x5f5d54,P.stone)
  if(!compact){
   b(k*(r+.559),.227,1.096,.344,.454,.473,0x686258,P.stone)
   b(k*(r+.559),.239,1.34,.253,.141,.018,0xffedbb,P.lamp)
  }
 }
 // The distant facade glass sits behind the frame and disappears as the
 // entrance stages. It keeps the dark mullions visible from down the lane.
 b(0,h*.494,.39,span*2,h*.981,.071,0x406069,P.curtain)
 b(0,h*.497,.459,.064,h,.09,0x4c5151,P.metal)
 for(let k of [-1,1])b(k*span,h*.498,.442,.056,h,.08,0x455059,P.metal)
 b(0,h+.248,.321,2*r+1,.476,.619,0xb16a52,P.brick)
 b(0,h+.471,.775,2*r+1.531*scale,.112,1.56*scale+.58,0x42433f,P.metal)
 b(0,h+.227,.83+scale*.871,2*r+.951*scale,.438,.164,accent,P.metal)
 b(0,h+.071,1.273,2*r-.377,.061,.187,0xffebc4,P.lamp)
 const txt=site.code+'   '+site.name
 sign(...M(0,h+.229,.922+scale*.871),Math.min(2*r+.31,txt.length*.324),.293,txt,A,'#fff5d5')
 glow(...M(0,h+.041,1.446),.351);pool(X+s*1.1,Z+c*1.1,6,.84)
}
function orient(b){
 let best=-1e6,out
 for(const [q,index] of [[0,0],[2,1],[1,2],[3,3]]){
  const a=b.angle+q*PI/2,c=Math.cos(a),s=Math.sin(a)
  const w=q%2?b.d:b.w,d=q%2?b.w:b.d
  const X=b.x+s*d/2,Z=b.z+c*d/2
  let score=0
  for(let u of [-1.86,0,1.86])for(let v of [1.22,2.8,4.7,8.5]){
   if(!valid(X+u*c+v*s,Z-u*s+v*c,.355))score-=u===0&&v<4?250:13
  }
  for(let t=.48;t<=5.5;t+=.18)if(!valid(X+t*s,Z+t*c,.34))score-=t<3.25?280:24
  score-=index*.1
  if(w<d&&b.kind!=='sports')score-=.49
  if(b.kind==='sports'&&q%2)score-=2
  if(score>best){best=score;out={w,d,angle:a,c,s}}
 }
 Object.assign(b,out)
}
export function putEntrances(){
 for(let b of sites){
  if(b.kind==='library'||b.kind==='shops'){
   b.c=1;b.s=0
   const lib=b.kind==='library'
   addDoor(b,0,b.d/2,0,lib?2.937:3.26,false)
   addDoor(b,0,-b.d/2,PI,lib?2.937:3.26,false)
   if(lib)addDoor(b,0,-43.5,PI,1.967,false,'1F')
   if(!lib){
    addDoor(b,b.w/2,12,PI/2,2.37,false)
    addDoor(b,-b.w/2,-16,-PI/2,2.37,false)
   }
   continue
  }
  orient(b)
  addDoor(b,0,b.d/2,0,b.kind==='clock'?1.017:b.kind==='visitor'?1.32:1.875)
 }
}
export const byId=id=>sites.find(s=>s.id===id)
export function nearbyEntrance(p,maxRange=4){
 let result=null,best=Infinity
 for(let d of entrances){
  const x=p.x-d.X,z=p.z-d.Z
  if(Math.abs(x)>maxRange+d.span||Math.abs(z)>maxRange+d.span||Math.abs(d.Y-p.y)>2.41)continue
  const across=x*d.c-z*d.s,front=x*d.s+z*d.c
  if(front<-.86||front>maxRange||Math.abs(across)>d.span+maxRange*.42)continue
  const score=Math.hypot(front,across)+Math.abs(across)*.44+
    Math.min(3.8,Math.max(.03,front))*1.32*(1-Math.cos(p.yaw+d.A))
  if(score<best){best=score;result={door:d,front,across}}
 }
 return result
}

