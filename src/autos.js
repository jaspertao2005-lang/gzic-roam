import * as T from 'three'
import {PI,TAU,clamp,mix,smooth,len} from './plan.js'
import {vec,group,cube,ball,drum,tube,hoop,both,tag,put,slab} from './model.js'
import {finish,autoPaint,metal,chrome,rubber,black,carbon,grille,edge,glass,mirror,lens,cream,whiteLamp,redLamp,orangeLamp,blueLamp,strip,patch,face,cable,loop,arc,spline,mergeParts,plate,pipe,wheel} from './autoParts.js'

// Longitudinal sections in metres. The first rail defines the belt line, hood and
// wheel shoulders. The second describes the glasshouse at its sill and drip rail.
const sections={
 porsche:[
  [[-2.275,.747,.531,.584],[-2.207,.841,.573,.681],[-1.96,.901,.619,.785],[-1.47,.944,.691,.836],[-1.216,.948,.724,.843],[-.836,.908,.779,.817],[-.52,.89,.824,.821],[.41,.908,.842,.829],[.81,.931,.847,.885],[1.31,.95,.846,.928],[1.8,.928,.802,.871],[2.15,.881,.736,.758],[2.275,.754,.701,.705]],
  [[-.949,.759,.653,.758,.63],[-.786,.79,.713,.874,.62],[-.241,.823,.745,1.218,.555],[.07,.832,.755,1.285,.552],[.396,.846,.747,1.302,.55],[.771,.852,.716,1.269,.528],[1.087,.853,.692,1.191,.509],[1.519,.835,.621,.994,.484],[1.946,.779,.569,.765,.477]],[-.238,.712,.602,1.51]
 ],
 ferrari:[
  [[-2.355,.72,.467,.514],[-2.255,.899,.531,.62],[-1.905,.953,.612,.75],[-1.336,.985,.658,.845],[-.968,.963,.68,.806],[-.66,.919,.722,.731],[.12,.905,.758,.748],[.637,.943,.776,.869],[1.38,.986,.831,.946],[1.808,.972,.85,.883],[2.21,.914,.865,.86],[2.355,.83,.859,.851]],
  [[-1.146,.657,.621,.654,.606],[-.834,.687,.717,.808,.562],[-.378,.726,.76,1.021,.561],[-.112,.748,.753,1.148,.547],[.154,.758,.727,1.184,.529],[.473,.771,.718,1.186,.516],[.727,.779,.669,1.147,.487],[1.054,.798,.602,1.021,.461],[1.535,.863,.538,.841,.389]],[-.085,.607,.518,1.18]
 ],
 g63:[
  [[-2.317,.885,1.12,1.098],[-2.264,.922,1.173,1.147],[-1.48,.933,1.195,1.143],[-.942,.932,1.24,1.193],[-.718,.939,1.237,1.217],[1.932,.941,1.231,1.21],[2.27,.929,1.226,1.207],[2.317,.887,1.223,1.203]],
  [[-.981,1.222,.901,1.23,.846],[-.93,1.221,.926,1.339,.85],[-.684,1.223,.93,1.906,.857],[-.625,1.221,.931,1.951,.856],[-.471,1.221,.931,1.964,.855],[1.899,1.22,.93,1.971,.852],[2.164,1.22,.93,1.951,.85],[2.263,1.22,.911,1.897,.85],[2.309,1.217,.896,1.23,.85]],[-.64,2.212,.214,1.392]
 ],
 tesla:[
  [[-2.455,.747,.571,.61],[-2.28,.906,.68,.726],[-1.898,.948,.733,.805],[-1.48,.983,.776,.86],[-.889,.932,.797,.84],[0,.931,.867,.851],[.944,.974,.913,.961],[1.489,.994,.944,.987],[2.111,.937,.924,.924],[2.455,.809,.862,.854]],
  [[-1.271,.787,.727,.787,.68],[-.89,.797,.772,.994,.65],[-.416,.825,.785,1.252,.628],[.014,.851,.783,1.373,.598],[.378,.872,.775,1.391,.597],[.738,.898,.745,1.331,.568],[1.179,.926,.724,1.213,.571],[1.797,.947,.692,.947,.551]],[-.171,.842,.257,1.153]
 ],
 lambo:[
  [[-2.474,.673,.409,.413],[-2.311,.913,.465,.576],[-1.927,.969,.526,.709],[-1.46,1.013,.611,.819],[-.96,.949,.684,.781],[-.341,.928,.723,.705],[.031,.911,.735,.716],[.567,.947,.788,.844],[1.35,1.016,.863,.928],[1.921,.997,.856,.91],[2.474,.882,.86,.86]],
  [[-1.363,.626,.729,.629,.723],[-.897,.685,.749,.836,.63],[-.294,.717,.746,1.074,.571],[-.122,.733,.724,1.138,.537],[.146,.745,.709,1.156,.51],[.494,.792,.697,1.16,.49],[.705,.827,.674,1.124,.473],[1.09,.867,.598,.998,.432],[1.51,.867,.529,.86,.402]],[-.098,.567,.541,1.28]
 ],
 rolls:[
  [[-2.88,.873,1.046,.993],[-2.791,.972,1.086,1.019],[-2.231,.997,1.112,1.037],[-1.866,1.007,1.122,1.056],[-1.323,.991,1.134,1.062],[-.892,.987,1.127,1.064],[.986,.978,1.088,1.088],[1.687,1.006,1.11,1.123],[2.29,.987,1.111,1.102],[2.799,.941,1.044,1.013],[2.88,.873,1.011,1.011]],
  [[-1.141,1.112,.793,1.115,.729],[-.948,1.111,.829,1.231,.712],[-.551,1.09,.881,1.551,.694],[-.392,1.064,.88,1.614,.691],[.061,1.076,.884,1.643,.694],[.937,1.096,.886,1.646,.697],[1.499,1.123,.841,1.581,.678],[1.804,1.126,.836,1.437,.676],[2.245,1.112,.786,1.105,.631]],[-.489,1.558,.36,1.713]
 ],
 bugatti:[
  [[-2.272,.738,.626,.659],[-2.141,.889,.688,.742],[-1.758,.987,.704,.825],[-1.365,1.012,.728,.866],[-.838,.964,.76,.826],[-.325,.912,.788,.766],[.351,.931,.813,.787],[.897,1.002,.858,.879],[1.42,1.019,.884,.962],[1.915,.984,.879,.905],[2.272,.866,.865,.859]],
  [[-1.06,.749,.654,.747,.63],[-.844,.759,.717,.833,.619],[-.313,.784,.776,1.103,.596],[-.137,.792,.763,1.173,.594],[.21,.809,.751,1.212,.573],[.529,.825,.727,1.209,.557],[.807,.848,.679,1.136,.496],[1.192,.87,.552,.952,.443],[1.45,.882,.538,.879,.424]],[-.146,.585,.565,1.182]
 ]
}

function makeShell(root,v){
 const {id,front,base,radius:R}=v
 const [skirt,cabin,ids]=sections[id],side=spline(skirt),top=spline(cabin)
 const size=v.length/2,W=v.width/2,m0=autoPaint(v.color),m1=autoPaint(v.second),A=front,B=front+base
 const g=id==='g63',rr=id==='rolls',ch=id==='bugatti',lk=id==='lambo',it=id==='ferrari',te=id==='tesla',ps=id==='porsche'
 const lower=g?.334:rr?.207:te?.165:.126,rad=R+(g?.091:rr?.042:.044),nose=g?.039:rr?.108:lk?.308:ch?.268:it?.254:.194,tail=g?.009:rr?.092:lk?.185:.162
 const zAt=(z,x)=>z+Math.pow(Math.abs(x/W),2.74)*(nose*(1-smooth(0,.573,size+z))-tail*(1-smooth(0,.582,size-z)))
 const edgeAt=(s,z,y,out=.003)=>{
  const [,w,c,h]=side(z)
  const height=clamp((h-y)/(h-lower),0,1),shape=g?.012:rr?.039:ps?.076:.109
  const X=w*(1-shape*Math.pow(height,1.702)+.006*Math.sin(height*PI*2.31))+out
  return [s*X,y,zAt(z,X)]
 }
 const hoodAt=(s,z,d=0,out=0)=>{
  const [,w,c,h]=side(z),x=Math.abs(d)*w
  const y=mix(c,h,smooth(.474,.935,d))-(g||rr?.005:.016)*d*d+.028*smooth(.67,.794,d)*(1-smooth(.827,.992,d))
  return [s*x,y+out,zAt(z,x)]
 }
 const arch=(z)=>{
  let y=lower
  for(const cz of [A,B]){
   const dz=Math.abs(z-cz)
   if(dz<rad)y=Math.max(y,R+Math.sqrt(rad*rad-dz*dz))
   else if(dz<rad+.026)y=Math.max(y,mix(R,lower,(dz-rad)/.026))
  }
  return y
 }
 const stations=arc(123,t=>mix(-size,size,t)).concat(skirt.map(r=>r[0]))
 for(const z of [A,B])stations.push(...arc(32,t=>z-rad*Math.cos(PI*t)),z-rad-.026,z+rad+.026)
 const rows=Array.from(new Set(stations.map(n=>Math.round(n*10000)*.0001))).sort((a,b)=>a-b)
 const modelPaint=(z)=>ch&&z<.729?m1:m0
 for(const s of both){
  const profiles=rows.map(z=>{
   const [,w,c,h]=side(z),arcY=arch(z),y=Math.max(h,arcY+.074)
   const hood=[0,.28,.483,.556,.634,.742,.834,.883,.938].map(d=>{
    const u=hoodAt(s,z,d);u[1]=Math.max(u[1],arcY+.096-(1-smooth(.476,.867,d))*.42);return u
   })
   const at=(d,out)=>edgeAt(s,z,mix(y,arcY,d),out)
   let fl=[at(0,-.038),at(.041,-.013),at(.092,-.004),at(.132,0),at(.208,.002),at(.342,0),at(.526,-.003),at(.773,0),at(.94,.003),at(1,0)]
   if(g)fl=[at(0,-.022),at(.04,-.003),at(.091,0),at(.984,0),at(1,-.019)]
   const end=fl.at(-1)
   fl.push([s*(Math.abs(end[0])-.132),end[1]-.002,end[2]])
   return {z,hood,fl}
  })
  function skin(a,b){
   const m=modelPaint((a.z+b.z)*.5)
   const sub=profiles.filter(r=>r.z>=a.z&&r.z<=b.z)
   if(rr){
    strip(root,sub.map(row=>row.hood.slice(0,4)),m1,s<0)
    strip(root,sub.map(row=>[...row.hood.slice(3),...row.fl]),m,s<0)
   }else if(lk){
    for(let [i,j] of [[0,4],[3,8],[7,13],[12,16],[15,20]])strip(root,sub.map(row=>row.hood.concat(row.fl).slice(i,j)),m,s<0)
   }else strip(root,sub.map(row=>row.hood.concat(row.fl)),m,s<0)
  }
  const mid=profiles.find(q=>q.z>=.723)
  if(ch){skin(profiles[0],mid);skin(mid,profiles.at(-1))}
  else skin(profiles[0],profiles.at(-1))
  for(const [row,rev] of [[profiles[0],false],[profiles.at(-1),true]]){
   const col=row.hood.concat(row.fl.slice(0,-1)),z=row.z
   const outline=col.map(u=>u[0])
   const cap=col.map(([x,y,zz],ix)=>{
    const X=ix<9?x:mix(outline[8],row.fl.at(-2)[0],(ix-8)/row.fl.length)
    return [[x,y,zz],[X,lower,zAt(z,X)]]
   })
   strip(root,cap,modelPaint(z),rev===(s<0))
   face(root,[[0,lower,z],...col.slice(8).map(([x,y])=>[x,y,zAt(z,x)]),[col[8][0],lower,zAt(z,col[8][0])]],modelPaint(z))
  }
  for(const cz of [A,B]){
   const rim=(t,offset,offY=0)=>{
    const a=PI*t,dy=Math.sin(a)*rad,dz=-Math.cos(a)*rad,z=cz+dz
    return edgeAt(s,z,R+dy+offY,offset)
   }
   const lip=arc(38,t=>rim(t,g?.063:.009))
   lip.unshift(edgeAt(s,cz-rad-.026,lower,g?.088:.01));lip.push(edgeAt(s,cz+rad+.026,lower,g?.088:.01))
   const lining=lip.map(([x,y,z])=>[[x,y,z],[s*(W-.44),y-.013,z]])
   strip(root,lining,grille)
   cable(root,lip,g?.05:rr?.012:.014,g?m0:modelPaint(cz),true)
   if(g){
    const fender=arc(43,t=>[rim(t,.095),rim(t,.086,.074),rim(t,-.044,.132)])
    strip(root,fender,m0)
    for(const b of both)cube(root,s*.968,.428,cz+b*(rad+.018),.112,.283,.102,m0,.029)
   }
   drum(root,s*(W-.385),R,cz,rad-.001,.082,grille,'x')
  }
 }
 cube(root,0,lower+.042,0,(W-.38)*2,.076,2*size-.126,black,.027)
 const c0=cabin[0][0],c1=cabin.at(-1)[0],[wind,roofEnd,pillar,rear]=ids
 const cabinEdge=(s,z,f=0,out=0)=>{
  const [,y,w,h,b]=top(z)
  const gap=g?.025:rr?.052:.067,step=clamp((h-y)/.19,0,1)
  return [s*(mix(w,b,f)+Math.sin(PI*f)*.029+out),mix(y-.026,h-gap*step,f),z]
 }
 const roofPoint=(z,d,off=0)=>{
  const [,y,w,h,b]=top(z),gap=g?.025:rr?.052:.067
  return [b*d,h-gap*clamp((h-y)/.19,0,1)*d*d+off,z]
 }
 const windmat=te?glass:it||lk?autoPaint(0x181a1c):rr?m1:ch?m1:m0
 for(const [a,b,m] of [[c0,wind,glass],[wind,roofEnd,windmat],[roofEnd,c1,glass]]){
  const rails=arc(27,t=>arc(18,d=>roofPoint(mix(a,b,t),d*2-1)))
  strip(root,rails,m)
 }
 for(const s of both){
  strip(root,arc(78,t=>arc(7,d=>cabinEdge(s,mix(c0,c1,t),d))),glass)
  const start=c0+.028,end=c1-.041
  const frame=rr?chrome:it||lk?black:g?m0:edge
  const topR=arc(34,t=>cabinEdge(s,mix(start,end,t),1,.001))
  const line=arc(43,t=>cabinEdge(s,mix(start,end,t),.038,.004))
  cable(root,topR,g?.056:rr?.027:.022,frame,true)
  cable(root,line,g?.036:.018,rr?chrome:frame,true)
  // Blend each A pillar into the fender and sweep the rear haunch into the tail.
  for(let [x0,x1,m] of [[start,wind+.036,frame],[roofEnd-.024,end,rr?m1:ch?m0:it?m0:windmat]]){
   const stripRows=arc(32,t=>{
    const z=mix(x0,x1,t),low=x0<wind?Math.max(0,.994*t-.078):mix(.904,0,smooth(.0,g?.057:rr?.4:.75,t))
    const high=x0<wind?Math.min(1,.99*t+.057):1
    return arc(4,d=>cabinEdge(s,z,mix(low,high,d),.012))
   })
   strip(root,stripRows,m)
  }
  if(g||rr||te){
   const bot=g?-.079:rr?-.041:-.077
   for(let z of g?[pillar,rear]:[pillar]){
    strip(root,arc(5,t=>arc(6,d=>cabinEdge(s,z+bot*t+.017+(1-d)*.025,d,.008))),edge)
    if(g||rr)cable(root,arc(6,d=>cabinEdge(s,z,d,.015)),rr?.013:.022,rr?chrome:m0,true)
   }
  }else{
   cable(root,arc(9,t=>cabinEdge(s,pillar+(1-t)*.117,t,.017)),.025,edge,true)
   if(ps)cable(root,[cabinEdge(s,.659,.071,.011),cabinEdge(s,1.057,.641,.011)],.016,black)
  }
  if(!g){
   let ra=roofEnd-.027
   const rail=arc(28,t=>{
    let z=mix(ra,c1+.091,t),p=cabinEdge(s,z,.935,.006),q=cabinEdge(s,z,0,.064),w=edgeAt(s,z,side(z)[3],-.137)
    return [p,[s*mix(Math.abs(p[0]),Math.abs(q[0]),.42),mix(p[1],w[1],.29),z],w]
   })
   strip(root,rail,ch?m0:rr?m1:m0)
  }
  // Window base, mirrors, door seams and sill blades.
  const zl=g?-.795:rr?-.899:te?-.86:-.67, zr=g?1.406:rr?1.4:te?1.09:.628
  const mirrorZ=g?-.743:rr?-.791:ps?-.408:-.505,y=top(mirrorZ)[1]+(g?.062:.092)
  const frontX=side(mirrorZ)[1]+(g?.124:.152)
  const mc=rr?m1:g?m0:it||lk?black:modelPaint(mirrorZ)
  tube(root,cabinEdge(s,mirrorZ-.126,.041,.024),[s*frontX,y-.019,mirrorZ],g?.045:.027,black)
  if(g){
   cube(root,s*frontX,y+.015,mirrorZ,.236,.196,.163,mc,.042)
   cube(root,s*frontX,y+.026,mirrorZ+.084,.201,.157,.006,mirror,.018)
  }else{
   ball(root,s*frontX,y+.002,mirrorZ,.145,.057,.104,mc).rotation.z=-s*.144
   ball(root,s*frontX,y-.01,mirrorZ+.055,.119,.041,.054,mirror)
   ball(root,s*frontX,y-.003,mirrorZ-.088,.089,.006,.017,whiteLamp)
  }
  const cut=(z,dir)=>{
   const yt=side(z)[3],yb=lower+(g?.132:.096)
   const a=arc(15,t=>edgeAt(s,z+dir*.062*t,mix(yt-.027,yb,t),.005))
   cable(root,a,g?.009:.0048,grille,true)
  }
  cut(zl,1);cut(zr,-1)
  if(g||rr||te)cut(pillar,-.02)
  if(!ch){
   for(const z of g?[.039,1.089]:rr?[.177,.556]:te?[.077,.956]:[zr-.163]){
    const Y=side(z)[3]-(g?.131:.096),pt=edgeAt(s,z,Y,.019)
    cube(root,...pt,g?.056:.024,g?.045:.034,g?.202:.162,g?rubber:rr?chrome:te?black:modelPaint(z),.012)
    if(g)cube(root,pt[0]+s*.022,Y,z-.069,.023,.024,.036,metal,.004)
   }
  }
  const l=A+rad+.035,r=B-rad-.035
  const sill=arc(29,t=>{
   const z=mix(l,r,t),y=lower+.028,X=side(z)[1]-(g?0:.041)
   return [edgeAt(s,z,y+.058,-.032),[s*(X+.044),y+.011,z],[s*(X+.041),y-.044,z],[s*(X-.134),y-.04,z]]
  })
  strip(root,sill,g?chrome:rr?m0:carbon)
  if(rollTrim(id))cable(root,sill.map(a=>a[2]),.009,rr?chrome:m0,true)
  if(!g){
   for(let j=0;j<2;j++){
    const path=arc(27,t=>{
     const z=mix(-size+.106,c0+.068,t),k=rr?.569:lk?.386+j*.159:.518+j*.021
     return hoodAt(s,z,k*(.77+.23*t),.005)
    })
    cable(root,path,j?.004:.006,j?modelPaint(-1):rr?chrome:edge,true)
   }
  }
 }
 if(g||rr){
  for(let z of [wind,roofEnd])cable(root,arc(22,t=>roofPoint(z,2*t-1,.006)),g?.036:.014,g?m0:chrome,true)
 }
 for(const s of both){
  const z=c0+.103
  cable(root,[roofPoint(z,s<0?-.76:.044,.01),roofPoint(z+.037,s<0?-.408:.455,.012),roofPoint(z+.084,s<0?-.136:.934,.016)],.009,edge)
 }
 return {m0,m1,A,B,R,size,W,side,top,lower,edgeAt,hoodAt,cabinEdge,roofPoint,zAt,nose,tail}
}
function rollTrim(id){return ['rolls','lambo','bugatti'].includes(id)}
function details(root,v,F,brakes){
 const {m0,m1,A,B,R,size:h,W,side,top,lower,edgeAt,hoodAt,cabinEdge,roofPoint,zAt}=F
 const id=v.id,ps=id==='porsche',fe=id==='ferrari',g=id==='g63',te=id==='tesla',lk=id==='lambo',rr=id==='rolls',bu=id==='bugatti'
 const trim=rr?chrome:bu?m1:carbon,ink=bu?m1:m0
 const point=(s,x,y,d=0,back=false)=>[s*x,y,zAt(back?h:-h,x)+(back?1:-1)*(.012+d)]
 const trimPath=(s,pts,thick,m,back=false,bezier=false,close=false)=>cable(root,pts.map(([x,y,d=0])=>point(s,x,y,d,back)),thick,m,bezier,close)
 const panel=(s,pts,m,back=false)=>{
  const points=pts.map(([x,y,d=.01])=>point(s,x,y,d,back))
  const mid=points.reduce((a,u)=>a.map((v,i)=>v+u[i]/points.length),[0,0,0])
  mid[2]+=(back?1:-1)*.017
  const seq=[...points,points[0]]
  strip(root,seq.map(p=>[mid,p]),m)
 }
 const vent=(s,x,y,w,hi,back=false,bias=0,thick=.011,skin=black,slats=4)=>{
  const arr=[[x-w/2,y-hi/2],[x+w/2,y-hi/2],[x+w/2+bias,y+hi/2],[x-w/2-bias,y+hi/2]]
  panel(s,arr,grille,back);trimPath(s,arr.map(p=>[...p,.021]),thick,skin,back,false,true)
  for(let j=1;j<slats;j++){
   const t=j/slats,Y=y-hi/2+hi*t
   trimPath(s,[[x-w/2-bias*t,Y,.039],[x+w/2+bias*t,Y,.039]],.007,carbon,back)
  }
 }
 const split=(side,height,dep,t,material)=>{
  const steps=arc(36,d=>{
   const x=(d*2-1)*W*(g?.994:.92),z=zAt(side*h,x)+side*(dep-.042*Math.pow(Math.abs(d*2-1),3))
   return [[x,height,z-side*.29],[x,height,z],[x,height-t,z],[x*.912,height-t,z-side*.305]]
  })
  strip(root,steps,material)
  for(const row of [steps[0],steps.at(-1)])face(root,row,material)
 }
 split(-1,lower+(g?.225:rr?.091:.025),g?.11:.088,g?.183:rr?.109:.055,g?ink:rr?m0:carbon)
 split(1,lower+(g?.198:rr?.075:.155),g?.161:.062,g?.152:rr?.085:.168,g?ink:rr?m0:grille)
 if(!g&&!rr&&!te){
  const d=bu?.207:lk?.164:.198
  for(let i=-3;i<=3;i++){
   const x=i*d
   const fin=slab(root,[[x-.011,lower+.16,h-.38],[x+.011,lower+.16,h-.38],[x+.011,lower+.153,h+.09],[x-.011,lower+.153,h+.09]],carbon,.169)
  }
 }
 for(const s of both){
  if(ps){
   const head=group(root,s*.665,.689,-2.058)
   head.rotation.set(.579,-s*.204,-s*.124)
   ball(head,0,0,.001,.141,.187,.056,black)
   loop(head,[0,0,-.017],.132,.169,.014,chrome)
   loop(head,[0,0,-.035],.116,.149,.009,whiteLamp)
   ball(head,0,.024,-.054,.068,.064,.024,mirror)
   ball(head,0,.024,-.074,.039,.039,.009,whiteLamp)
   for(let a of both)for(let b of both)ball(head,a*.072,b*.082,-.051,.018,.018,.009,whiteLamp)
   vent(s,.632,.326,.293,.228,false,.016,.019,black,3)
   trimPath(s,[[.493,.441,.044],[.763,.456,.047]],.012,whiteLamp)
   vent(s,.206,.265,.395,.191,false,.015,.015,edge,5)
   panel(s,[[0,.612],[.62,.616],[.749,.629],[.806,.671],[.771,.715],[.516,.701],[0,.691]],edge,true)
   trimPath(s,[[0,.665,.043],[.514,.669,.045],[.712,.679,.039],[.769,.692,.036]],.012,brakes,true,true)
   trimPath(s,[[.48,.635,.047],[.751,.652,.042]],.011,brakes,true)
   pipe(root,s*.583,.249,h+.038,.084,edge);pipe(root,s*.401,.249,h+.068,.084,edge)
   cube(root,s*.504,.826,h-.26,.059,.174,.163,carbon,.017)
   const inset=[[.641,.313],[.77,.349],[.809,.602],[.502,.574],[.595,.471]].map(([z,y])=>edgeAt(s,z,y,.015))
   face(root,inset,grille);cable(root,inset,.011,black,true,true)
  }
  if(fe||lk){
   if(fe){
    panel(s,[[.021,.196],[.534,.185],[.411,.318],[.144,.354],[.053,.405]],grille)
    panel(s,[[.506,.199],[.819,.17],[.861,.427],[.684,.492],[.577,.401]],black)
    trimPath(s,[[.012,.172,.063],[.321,.174,.058],[.445,.212,.061],[.601,.415,.069]],.016,carbon)
    trimPath(s,[[.037,.427,.003],[.179,.359,.023],[.42,.343,.022],[.547,.29,.02]],.014,ink)
    const line=[point(s,.424,.541,.002),point(s,.604,.545,.016),[s*.823,.614,-2.182],[s*.877,.684,-2.071],[s*.742,.656,-2.141],[s*.556,.581,-2.251]]
    face(root,line,edge);cable(root,line,.012,black,false,true)
    cable(root,[point(s,.437,.541,.036),point(s,.642,.562,.043),[s*.828,.624,-2.207],[s*.859,.662,-2.128]],.014,whiteLamp,true)
    ball(root,s*.783,.603,-2.22,.079,.034,.048,whiteLamp)
    for(let j=0;j<3;j++)cable(root,[[s*(.642+j*.016),.468-j*.044,-2.276],[s*(.825+j*.007),.493-j*.034,-2.212]],.008,carbon)
    // Side air scoop with a raised painted blade and a dark inset.
    const intake=[[.269,.709],[.723,.819],[.913,.746],[.86,.489],[.69,.419],[.59,.544]].map(([z,y])=>edgeAt(s,z,y,.031))
    face(root,intake,grille,0);cable(root,intake.slice(0,4),.023,m0,true)
    cable(root,[edgeAt(s,-.715,.239,.006),edgeAt(s,-.104,.344,.019),edgeAt(s,.592,.542,.054),edgeAt(s,.798,.704,.04)],.032,m0,true)
    panel(s,[[0,.677],[.811,.647],[.87,.769],[.654,.803],[0,.789]],black,true)
    for(const x of [.501,.709]){
     const z=zAt(h,x)+.043
     const pod=group(root,s*x,.721,z);pod.rotation.y=s*.189
     cube(pod,0,0,0,.201,.118,.074,lens,.027)
     cube(pod,0,0,.032,.151,.071,.023,grille,.016)
     cable(pod,[[-.076,-.031,.052],[-.082,.027,.052],[-.046,.039,.052],[.073,.037,.052],[.079,-.03,.052],[.031,-.039,.052]],.009,brakes,true,true)
    }
    panel(s,[[.011,.452],[.166,.359],[.443,.391],[.611,.457],[.811,.459],[.871,.569],[.467,.632],[.012,.629]],edge,true)
    pipe(root,s*.279,.493,h+.061,.093)
    trimPath(s,[[0,.826,.015],[.459,.831,.02],[.79,.828,.024]],.026,m0,true)
    vent(s,.646,.282,.246,.102,true,.035,.01,black,2)
   }else{
    const lamp=[[s*.322,.477,-2.458],[s*.597,.483,-2.386],[s*.899,.64,-2.167],[s*.856,.675,-2.093],[s*.645,.599,-2.245]]
    face(root,lamp,edge)
    panel(s,[[.118,.146],[.577,.152],[.44,.361],[.252,.396]],grille)
    panel(s,[[.469,.366],[.626,.183],[.861,.234],[.898,.52],[.786,.597]],black)
    cable(root,[[s*.516,.221,-2.423],[s*.64,.412,-2.386],[s*.832,.555,-2.266]],.017,whiteLamp)
    cable(root,[[s*.398,.456,-2.478],[s*.633,.411,-2.391]],.015,whiteLamp)
    cable(root,[[s*.628,.526,-2.391],[s*.851,.638,-2.203]],.011,whiteLamp)
    trimPath(s,[[.011,.155,.07],[.437,.179,.048],[.651,.139,.074],[.86,.228,.031]],.021,m0)
    const blade=[[-.215,.432],[.783,.815],[.937,.76],[.86,.252],[.541,.205]].map(([z,y])=>edgeAt(s,z,y,.037))
    face(root,blade,grille);cable(root,[blade[4],blade[0],blade[1]],.017,m0)
    face(root,[edgeAt(s,-.447,.28,.017),edgeAt(s,.41,.363,.045),edgeAt(s,.778,.469,.067),edgeAt(s,.62,.23,.041)],carbon)
    panel(s,[[0,.54],[.712,.454],[.89,.632],[.899,.793],[.057,.767]],grille,true)
    trimPath(s,[[.278,.736,.064],[.489,.682,.064],[.811,.733,.05]],.015,brakes,true)
    trimPath(s,[[.481,.682,.061],[.617,.599,.062]],.015,brakes,true)
    const hex=arc(5,t=>point(s,.129+.132*Math.cos(t*5*PI/3),.57+.107*Math.sin(t*5*PI/3),.125,true))
    face(root,hex,black);cable(root,hex,.019,metal,false,true)
    trimPath(s,[[.126,.334,.026],[.57,.422,.039],[.806,.591,.062]],.039,m0,true)
    vent(s,.683,.287,.283,.178,true,-.029,.014,grille)
   }
   for(let k=0;k<9;k++){
    const z=1.33+k*.084
    const pt=hoodAt(s,z,.53,.038)
    cable(root,[[s*.503,pt[1],z],[s*.656,pt[1]+.028,z+.034]],.021,edge)
   }
   const badge=group(root,...edgeAt(s,-.817,.679,.019))
   badge.rotation.y=s*PI/2
   face(badge,[[-.044,.047,.02],[.044,.047,.02],[.036,-.019,.02],[0,-.059,.02],[-.037,-.02,.02]],fe?0xffcc25:0x191818)
   if(fe){
    cube(badge,0,.043,.024,.084,.007,.003,0x14805a)
    cube(badge,0,.035,.024,.084,.006,.003,whiteLamp)
    cube(badge,0,.028,.024,.084,.006,.003,redLamp)
   }
  }
  if(g){
   cube(root,s*.708,.922,-h-.018,.396,.423,.166,m0,.055)
   drum(root,s*.705,.936,-h-.085,.17,.087,black,'z')
   drum(root,s*.705,.936,-h-.132,.129,.026,mirror,'z')
   hoop(root,s*.705,.936,-h-.137,.14,.012,whiteLamp,'z')
   ball(root,s*.705,.958,-h-.153,.054,.047,.029,whiteLamp)
   cube(root,s*.705,.914,-h-.164,.167,.018,.013,chrome,.004)
   cube(root,s*.773,1.158,-h+.356,.142,.092,.19,black,.014)
   cube(root,s*.773,1.207,-h+.356,.113,.056,.154,orangeLamp,.017)
   vent(s,.614,.476,.419,.175,false,.016,.021,black,4)
   cube(root,s*.714,.507,h+.039,.338,.112,.044,lens,.028)
   cube(root,s*.714,.497,h+.065,.29,.036,.018,brakes,.008)
   cube(root,s*.85,1.618,h+.024,.129,.744,.08,m0,.028)
   cable(root,[[-s*.837,1.255,h+.01],[s*.837,1.255,h+.01]],.032,black)
   for(let j of [-1,1])cube(root,s*.979,.42,1.415+j*.137,.055,.04,.079,black,.013)
   cube(root,s*.964,.879,.686,.042,.076,3.035,black,.011)
   cube(root,s*.988,.882,.686,.009,.016,3.029,metal)
   for(let z of [-.765,.22,1.4])for(let y of [.667,1.098]){
    cube(root,s*.947,y,z,.052,.084,.147,m0,.012)
    drum(root,s*.973,y,z,.017,.097,black)
   }
   cube(root,s*.857,1.955,.778,.083,.052,2.965,black,.019)
   cube(root,s*.95,.302,-.038,.181,.064,1.831,metal,.017)
   for(let z of [.461,.604]){
    drum(root,s*.977,.267,z,.061,.194,chrome,'x')
    drum(root,s*1.079,.267,z,.046,.012,grille,'x')
   }
   cube(root,s*.754,1.905,h-.029,.094,.123,.152,black,.019)
  }
  if(rr){
   const head=group(root,s*.645,.914,-h+.032);head.rotation.y=-s*.114
   cube(head,0,0,0,.432,.143,.12,edge,.029)
   for(let j of both)cube(head,j*.094,0,-.061,.135,.076,.015,mirror,.012)
   cable(head,[[-s*.189,-.027,-.075],[-s*.174,.049,-.075],[s*.184,.049,-.075],[s*.193,-.022,-.075]],.014,whiteLamp)
   vent(s,.668,.492,.388,.211,false,.013,.014,chrome,6)
   trimPath(s,[[.398,.763,.022],[.836,.757,.034]],.015,chrome)
   trimPath(s,[[.437,.701,.031],[.85,.691,.037]],.009,whiteLamp)
   cube(root,s*.744,.827,h-.013,.183,.321,.13,chrome,.039)
   cube(root,s*.744,.829,h+.033,.159,.29,.072,lens,.024)
   cube(root,s*.744,.817,h+.073,.112,.167,.009,brakes,.013)
   cube(root,s*.744,.805,h+.086,.082,.106,.012,edge,.014)
   cube(root,s*.744,.765,h+.098,.066,.018,.013,whiteLamp,.007)
   cube(root,s*.593,.323,h+.021,.268,.098,.12,chrome,.026)
   cube(root,s*.593,.323,h+.088,.229,.067,.023,grille,.011)
   trimPath(s,[[0,.86,.056],[.63,.852,.041]],.018,chrome,true)
   cable(root,arc(59,t=>{let z=mix(-h+.284,h-.229,t);return edgeAt(s,z,side(z)[3]-.103,.015)}),.0038,0xc2a371,true)
   cable(root,arc(12,t=>edgeAt(s,mix(-1.26,1.095,t),.298,.011)),.013,chrome,true)
   for(let z of [-1.215,-1.163,-1.111])cable(root,[edgeAt(s,z,.752,.021),edgeAt(s,z+.018,.602,.024)],.013,chrome)
  }
  if(te){
   panel(s,[[.379,.572],[.639,.531],[.866,.597],[.795,.645],[.647,.652]],edge)
   trimPath(s,[[0,.61,.021],[.356,.61,.017],[.616,.563,.056],[.817,.627,.058]],.01,whiteLamp,false,true)
   vent(s,.332,.314,.618,.141,false,.044,.012,black,3)
   trimPath(s,[[.722,.293,.042],[.79,.429,.031],[.844,.471,.018]],.01,blueLamp)
   panel(s,[[.031,.716],[.694,.633],[.87,.712],[.841,.806],[.643,.792],[.281,.787],[0,.791]],edge,true)
   trimPath(s,[[0,.767,.052],[.391,.764,.054],[.674,.747,.056],[.798,.765,.036],[.679,.69,.071],[.545,.702,.067]],.013,brakes,true,true)
   trimPath(s,[[.508,.301,.053],[.711,.341,.046],[.866,.396,.027]],.012,blueLamp,true)
   cable(root,arc(26,t=>edgeAt(s,mix(-.846,.94,t),.242+Math.sin(t*PI)*.042,.027)),.006,blueLamp,true)
  }
  if(bu){
   panel(s,[[.246,.568],[.557,.567],[.857,.589],[.853,.735],[.598,.715],[.272,.692]],black)
   for(let j=0;j<4;j++){
    const x=.353+j*.121,z=zAt(-h,x)-.039,led=group(root,x*s,.628+j*.007,z)
    led.rotation.y=-s*(.07+.095*j)
    cube(led,0,0,0,.096,.081,.056,mirror,.012)
    cube(led,0,0,-.03,.067,.044,.019,whiteLamp,.009)
   }
   vent(s,.527,.371,.506,.224,false,.049,.019,black,3)
   trimPath(s,[[.247,.521,.057],[.457,.509,.059],[.833,.543,.077]],.027,m1)
   panel(s,[[0,.381],[.785,.367],[.876,.493],[.882,.769],[.029,.747]],grille,true)
   for(let j=1;j<7;j++)trimPath(s,[[0,.391+j*.053,.046],[.832,.389+j*.054,.067]],.005,edge,true)
   trimPath(s,[[0,.668,.082],[.281,.662,.08],[.62,.671,.081],[.867,.693,.072]],.014,brakes,true,true)
   pipe(root,s*.135,.287,h+.068,.102,chrome)
   const points=[cabinEdge(s,.117,1,.038),cabinEdge(s,.626,.885,.032),edgeAt(s,1.033,.881,.017),edgeAt(s,.897,.583,.061),edgeAt(s,.733,.411,.061),edgeAt(s,.465,.282,.071),edgeAt(s,-.068,.252,.037),edgeAt(s,-.66,.259,.022)]
   face(root,[...points.slice(1,6),edgeAt(s,.336,.456,.063),edgeAt(s,.489,.781,.033)],grille,1)
   cable(root,points,.029,m0,true)
   cable(root,points.map(([x,y,z])=>[x+s*.02,y,z]),.013,chrome,true)
  }
 }
 // Model-specific nose, deck and tail treatment. Z grows toward the rear axle.
 if(g||rr){
  const width=g?.984:.813,high=g?.57:.716,y=g?.878:.727
  const z=-h-(g?.087:.061)
  cube(root,0,y,z,width+.059,high+.034,.151,g?edge:chrome,g?.064:.024)
  cube(root,0,y,z-.064,width,high,.066,grille,g?.051:.019)
  const count=g?16:23
  for(let j=0;j<count;j++){
   const x=(j/(count-1)-.5)*(width-.05)
   cube(root,x,y,z-.103,g?.013:.019,high-.047,.023,g?metal:chrome,.003)
  }
  for(const s of both)cube(root,s*width*.5,y,z-.101,.024,high+.015,.027,g?metal:chrome,.006)
  if(g){
   drum(root,0,.883,z-.126,.165,.052,black,'z')
   hoop(root,0,.883,z-.149,.155,.01,chrome,'z')
   for(let i=0;i<3;i++){
    const a=i*TAU/3
    tube(root,[0,.883,z-.162],[.143*Math.sin(a),.883+.143*Math.cos(a),z-.159],.011,chrome)
   }
   cube(root,0,.462,-h-.056,.793,.209,.104,black,.027)
   for(let j=0;j<5;j++)cube(root,0,.406+j*.031,-h-.128,.759,.009,.016,metal)
   plate(root,0,.575,-h-.156,.458,v.plate,false)
   // Rear door, wiper, centre brake lamp and covered spare.
   cube(root,0,1.546,h+.012,1.515,.596,.058,black,.044)
   cube(root,0,1.558,h+.034,1.448,.528,.049,glass,.047)
   cube(root,0,1.887,h+.012,.515,.054,.125,edge,.014)
   cube(root,0,1.896,h+.08,.429,.031,.019,brakes,.012)
   tube(root,[.162,1.274,h+.094],[-.52,1.377,h+.09],.014,edge)
   tube(root,[-.18,1.367,h+.097],[-.651,1.361,h+.097],.013,black)
   drum(root,0,.989,h+.156,.419,.316,black,'z')
   drum(root,0,.989,h+.189,.425,.226,metal,'z')
   drum(root,0,.989,h+.299,.409,.08,m0,'z',.394)
   hoop(root,0,.989,h+.338,.38,.016,edge,'z')
   hoop(root,0,.989,h+.342,.136,.008,chrome,'z')
   for(let j=0;j<3;j++)tube(root,[0,.989,h+.347],[.133*Math.sin(j*TAU/3),.989+.133*Math.cos(j*TAU/3),h+.349],.008,chrome)
   cube(root,-.594,.949,h+.063,.209,.056,.047,black,.016)
   plate(root,0,.422,h+.171,.519,v.plate)
  }else{
   for(const s of both){
    cable(root,[[0,1.113,z-.146],[s*.418,1.038,z-.136],[s*.419,.393,z-.125]],.027,chrome)
    face(root,[[0,1.118,z-.108],[s*.417,1.052,z-.107],[0,1.049,z-.11]],chrome)
    vent(s,.227,.307,.383,.098,false,.002,.011,edge,2)
    // Silver winged ornament at the centre of the hood.
    face(root,[[0,1.124,-h+.051],[0,1.194,-h+.022],[s*.047,1.222,-h+.102],[s*.033,1.178,-h+.078]],chrome)
   }
   drum(root,0,1.102,-h+.053,.028,.072,chrome)
   cube(root,0,1.051,z-.144,.068,.082,.016,edge,.008)
   tag(root,0,1.046,z-.154,.052,.029,'RR','#fff','',PI)
   tag(root,0,.901,h+.073,.089,.056,'RR','#fff','#161f28')
   plate(root,0,.595,h+.047,.524,v.plate)
  }
 }else if(bu){
  const horseshoe=[[-.19,.211,-h-.073],...arc(24,t=>[.221*Math.cos(PI*(1-t)),.451+.221*Math.sin(t*PI),-h-.073]),[.19,.211,-h-.073]]
  face(root,horseshoe,grille)
  cable(root,horseshoe,.024,chrome)
  tube(root,[-.19,.211,-h-.073],[.19,.211,-h-.073],.018,edge)
  for(let j=-6;j<=6;j++){
   const x=.031*j
   tube(root,[x,.227,-h-.077],[x,.45+Math.sqrt(.209**2-x*x),-h-.077],.003,carbon)
  }
  ball(root,0,.593,-h-.095,.067,.035,.014,lens)
  tag(root,0,.593,-h-.111,.106,.022,'BUGATTI','#fff','',PI)
  ball(root,0,.667,h+.104,.066,.049,.024,edge)
  tag(root,0,.667,h+.13,.079,.042,'EB','#fff','')
  plate(root,0,.478,h+.064,.439,v.plate)
 }else if(ps){
  const spoiler=arc(32,t=>{
   const f=t*2-1,x=.813*f,H=.927-.027*f*f,z=h-.261-.092*f*f
   return [[x,H-.008,z-.139],[x,H+.019,z+.075],[x,H+.055,z+.124],[x,H-.011,z+.129],[x,H-.038,z-.107],[x,H-.008,z-.139]]
  })
  strip(root,spoiler,m0)
  for(const t of [spoiler[0],spoiler.at(-1)])face(root,t,m0)
  for(let i=-11;i<=11;i++){
   const x=.035*i
   tube(root,[x,.909,1.748],[x,.822,1.982],.009,black)
  }
  tag(root,0,.588,h+.055,.531,.046,'P O R S C H E','#f9eee1','')
  plate(root,0,.422,h+.043,.477,v.plate)
 }else if(te){
  cable(root,[[-.065,.548,-h-.03],[0,.529,-h-.032],[.065,.548,-h-.03]],.01,chrome)
  tube(root,[0,.529,-h-.035],[0,.467,-h-.034],.008,chrome)
  tag(root,0,.652,h+.067,.488,.042,'T E S L A','#16272e','')
  plate(root,0,.464,h+.043,.497,v.plate)
 }else{
  tag(root,0,.752,h+.067,.253,.048,fe?'Ferrari':'Lamborghini','#f4f7fa','')
  plate(root,0,fe?.318:.361,h+.093,.402,v.plate)
 }
 if(fe||lk||bu){
  const rear=lk?2.339:fe?2.247:2.151
  const engine=arc(22,t=>{
   const z=mix(1.074,rear,t),y=Math.max(side(z)[2],top(z)[3])+.024
   const w=lk?.321+t*.174:fe?.38+t*.071:.337+t*.039
   return [[-w,y-.011,z],[0,y+.011,z],[w,y-.011,z]]
  })
  strip(root,engine,lk?grille:glass)
  for(const s of both){
   cable(root,engine.map(row=>row[s+1]),.023,lk?carbon:m0,true)
   if(bu)for(let n=0;n<6;n++){
    const z=1.513+n*.082
    cube(root,s*.18,.936,z,.268,.04,.054,metal,.016)
   }
  }
  for(let n=0;n<(lk?7:4);n++){
   const row=engine[8+n*(lk?2:4)]
   cable(root,row.map(([x,y,z])=>[x,y+.016,z]),lk?.018:.01,lk?carbon:edge)
  }
  if(lk){
   for(let s of both){
    face(root,[[s*.414,.924,2.07],[s*.768,.917,2.244],[s*.803,.856,2.403],[s*.356,.885,2.284]],carbon)
    cable(root,[[s*.242,.75,-1.007],[s*.504,.772,-1.299],[s*.606,.729,-1.831]],.013,m0,true)
   }
  }
 }
 if(ps||fe||lk){
  const z=-h+.234,Y=side(z)[2]+.012
  face(root,[[-.037,Y+.02,z+.046],[.037,Y+.02,z+.046],[.033,Y-.001,z],[0,Y-.009,z-.046],[-.033,Y-.001,z]],lk?edge:0xffbf30)
 }
}
function propulsors(parent){
 const pods=[]
 for(let s of both)for(let n of both){
  const boom=group(parent,s*.825,.406,n*1.32)
  const span=group(boom),pod=group(boom,s*.894,0,0),fan=group(pod)
  cube(span,s*.382,0,0,.798,.113,.234,carbon,.038)
  cube(span,s*.395,.036,0,.738,.068,.149,chrome,.024)
  cube(span,s*.294,.072,0,.556,.007,.067,blueLamp)
  hoop(pod,0,0,0,.539,.072,autoPaint(0xd3dddf),'y')
  hoop(pod,0,-.038,0,.523,.059,black,'y')
  hoop(pod,0,.061,0,.542,.009,blueLamp,'y')
  hoop(pod,0,-.066,0,.504,.009,blueLamp,'y')
  drum(pod,0,0,0,.112,.15,carbon)
  ball(pod,0,.081,0,.095,.054,.095,metal)
  for(let j=0;j<11;j++){
   let a=j*TAU/11
   const at=(r,b,y)=>[r*Math.cos(a+b),y,r*Math.sin(a+b)]
   face(fan,[at(.078,0,.02),at(.241,.019,.046),at(.447,.096,.03),at(.468,.251,-.021),at(.188,.296,-.044),at(.078,.2,-.017)],black)
  }
  mergeParts(fan)
  pods.push({boom,span,pod,fan,s,n})
 }
 let reveal=0
 return (p,t,dt)=>{
  reveal=mix(reveal,p.mode==='jet'?1:0,1-Math.exp(-dt*6.11))
  for(let {boom,span,pod,fan,s,n} of pods){
   boom.visible=reveal>.026
   span.scale.x=reveal
   pod.position.x=s*.909*reveal
   pod.scale.setScalar(reveal)
   fan.rotation.y+=dt*s*n*(16+98*reveal+1.78*Math.abs(p.speed))
   pod.rotation.x=-.13*clamp(p.speed/15,-1,1)
  }
 }
}
export function automobile(root,v){
 const body=group(root),wheels=[],lights=new T.MeshBasicMaterial({color:0xf12b1b,side:T.DoubleSide})
 const F=makeShell(body,v)
 details(body,v,F,lights)
 mergeParts(body)
 const flying=v.id==='tesla'?propulsors(body):null
 // A pair of shared left/right wheels rotate about their own hubs. Calipers
 // turn with the hub and never follow the spin of a road wheel.
 for(const s of both){
  let frontWheel
  for(const z of [F.A,F.B]){
   const steering=group(root,0,v.radius,z)
   const width=v.id==='g63'?.294:v.id==='rolls'?.261:.285
   const widthCenter=Math.min(F.W,F.side(z)[1])-width*.437
   steering.position.x=s*widthCenter
   let roller
   if(!frontWheel){
    roller=wheel(steering,s,v.radius,width,v.id,v.spokes,v.split,F.m0)
    frontWheel=steering
   }else{
    for(const child of frontWheel.children)steering.add(child.clone())
    roller=steering.children[0]
   }
   wheels.push({steering,roller,front:z===F.A})
  }
 }
 let previousSpeed=0,pitch=0
 return (p,t,dt)=>{
  const airborne=p.mode==='jet'
  const acceleration=clamp((p.speed-previousSpeed)/Math.max(.001,dt),-14,13)
  previousSpeed=p.speed
  pitch=mix(pitch,acceleration*.00083,1-Math.exp(-dt*6.2))
  body.rotation.z=p.tilt*(v.id==='g63'?.038:.019)
  body.rotation.x=pitch
  if(airborne){
   root.rotation.z=-p.tilt*.355
   root.rotation.x=clamp(p.vy*.011,-.126,.134)
   root.position.y+=Math.sin(t*2.16)*Math.min(p.alt*.056,.042)
  }
  for(const w of wheels){
   if(w.front)w.steering.rotation.y=-p.steer*(airborne?.068:.481)
   w.roller.rotation.x-=dt*p.speed/v.radius*(airborne?.055:1)
  }
  lights.color.setHex(p.brake?0xff8a52:0xf5281b)
  if(flying)flying(p,t,dt)
 }
}



