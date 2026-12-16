import {mix,smooth,clamp,PI,len} from './plan.js'

// Smooth dolly moves separated by deliberate cuts. All target coordinates are local.
export const stops=[
 ['南门与校前广场',[-17,33,482, 3,10,347,58],[4,19,409,0,13,306,56],11],
 ['礼仪广场 · 图书馆',[0,32,356,0,12,155,55],[0,11,269,0,15,158,61],13],
 ['红砖拱门',[155,3.1,232,155,11,188,67],[155,2.3,211,155,6,188,72],7],
 ['绿瓦书院',[155,2.65,162,155,11,93,69],[155,4.18,123,155,8,86,70],8],
 ['碧河与钟楼',[138,12,-27,188,11,54,64],[82,7,-9,175,14,56,57],11],
 ['临水书山',[-138,28,-34,15,9,73,60],[-74,17,-24,18,13,93,56],12],
 ['双创中心',[45,52,45,-8,9,-136,52],[-41,67,-39,8,4,-150,61],11],
 ['体育馆与田径场',[-209,84,-218,-98,7,-366,63],[-107,104,-236,-87,3,-356,66],10],
 ['书院上空',[-122,81,-309,-158,10,-130,55],[-237,76,-226,-137,8,-89,62],11],
 ['榕岛与水岸剧场',[-355,27,-16,-314,3,41,58],[-274,15,-7,-326,3,40,57],10],
 ['西廊桥',[-255,18,4,-156,6,-3,62],[-212,9,7,-120,5,5,61],9],
 ['双桥映水',[-146,18,7,24,5,4,60],[-73,11,2,82,6,1,64],12],
 ['广州国际校区',[-282,293,352,-106,3,-31,72],[-114,227,309,-14,3,-17,71],14]
]
export class Tour{
 constructor(motion,onChange){this.motion=motion;this.onChange=onChange;this.active=false;this.index=-1;this.paused=false}
 start(){
  this.motion.clear();this.motion.mode('fly',false)
  this.active=true;this.next(0)
 }
 next(idx=this.index+1){
  if(idx>=stops.length){this.stop(true);return}
  this.index=idx;this.time=0;this.paused=false;this.step(0)
  this.onChange(this)
 }
 pause(){this.paused=!this.paused;this.onChange(this)}
 stop(complete=false){
  if(!this.active)return
  this.active=false;this.paused=false;this.motion.stop();this.onChange(this,complete)
 }
 step(dt){
  if(!this.active||this.paused)return
  this.time+=dt
  const [,a,b,duration]=stops[this.index]
  if(this.time>=duration){this.next();return}
  let u=this.time/duration
  this.progress=(this.index+u)/stops.length
  u=.28*u+.72*smooth(0,1,u)
  this.motion.pose(...a.map((c,i)=>mix(c,b[i],u)))
  this.motion.updateCamera()
 }
}

