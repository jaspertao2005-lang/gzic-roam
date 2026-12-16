// Web Audio synthesis only. The mixer stays suspended until a user requests sound.
export function createSound(){
 let ctx,master,enabled=false,wind,rain,motor,hum,engine,buffer,nextBird=0,nextStep=0,nextChime=-99
 function gainAt(value,node=master){
  const g=ctx.createGain();g.gain.value=value;g.connect(node);return g
 }
 function noise(type,freq,vol,q=.4){
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),level=gainAt(vol)
  filter.type=type;filter.frequency.value=freq;filter.Q.value=q;src.buffer=buffer;src.loop=true;src.connect(filter).connect(level);src.start()
  return level.gain
 }
 function tone(freq,end,duration,gain,delay=0,type='sine'){
  const src=ctx.createOscillator(),level=gainAt(.00001),t=ctx.currentTime+delay
  src.type=type;src.frequency.setValueAtTime(freq,t);src.frequency.exponentialRampToValueAtTime(end,t+.62*duration)
  level.gain.setValueAtTime(.0001,t);level.gain.exponentialRampToValueAtTime(gain,t+Math.min(.041,.25*duration));level.gain.exponentialRampToValueAtTime(.0001,t+duration)
  src.connect(level);src.start(t);src.stop(t+duration+.04);src.onended=()=>{level.disconnect();src.disconnect()}
 }
 function burst(hz,duration,gain,delay=0){
  const src=ctx.createBufferSource(),level=gainAt(.00001),filter=ctx.createBiquadFilter(),t=ctx.currentTime+delay
  filter.type='lowpass';filter.frequency.value=hz;src.buffer=buffer
  level.gain.setValueAtTime(.00001,t);level.gain.exponentialRampToValueAtTime(gain,t+Math.min(.064,duration*.128))
  level.gain.exponentialRampToValueAtTime(.0001,t+duration)
  src.connect(filter).connect(level);src.start(t,Math.random(),duration);src.onended=()=>{level.disconnect();filter.disconnect();src.disconnect()}
 }
 function init(){
  ctx=new AudioContext()
  master=ctx.createGain();master.gain.value=.46;master.connect(ctx.destination)
  buffer=ctx.createBuffer(2,ctx.sampleRate*8,ctx.sampleRate)
  for(let ch=0;ch<2;ch++){const a=buffer.getChannelData(ch);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
  wind=noise('lowpass',518,.11);rain=noise('bandpass',3200,0,.48)
  motor=noise('bandpass',201,0,.54);hum=gainAt(0)
  engine=ctx.createOscillator();engine.type='triangle';engine.frequency.value=52;engine.connect(hum);engine.start()
 }
 return {
  get enabled(){return enabled},
  async toggle(){
   if(!ctx)init()
   if(!enabled){await ctx.resume();enabled=true;nextBird=0;nextStep=0}
   else{enabled=false;await ctx.suspend()}
   return enabled
  },
  visibility(hide){if(enabled&&ctx){if(hide)ctx.suspend();else ctx.resume().catch(()=>{})}},
  thunder(){if(enabled){burst(210,3.4,.69,.51);tone(61,26,2.73,.167,.74);burst(124,4,.59,.93)}},
  update(p,w,hour){
   if(!enabled||ctx.state!=='running')return
   const t=ctx.currentTime,s=Math.abs(p.speed),plane=p.mode==='jet',pack=p.mode==='pack',car=p.mode==='car'
   wind.setTargetAtTime(p.indoor?.013:.057+.020*Math.sin(t*.63)+Math.min(.152,s*.0046)+w.wind*.037,t,.21)
   rain.setTargetAtTime(w.rain*(p.indoor?.055:.27),t,.25)
   motor.setTargetAtTime(plane?.123+s*.0019:pack?.103+s*.0029:car?.068+s*.002:0,t,.1)
   engine.frequency.setTargetAtTime(plane?84+s*1.47:pack?111+s*2:39+s*2.66,t,.14)
   hum.gain.setTargetAtTime(plane?.059:pack?.041:car?.037:0,t,.117)
   if(t>nextStep&&s>.41&&(p.mode==='walk'||p.mode==='run')){
    nextStep=t+Math.max(.208,.896/s)
    burst(630,.117,.112);burst(2280,.057,.041);tone(117,50,.148,.027)
   }
   if(t>nextStep&&s>.19&&(p.mode==='swim'||p.mode==='boat')){
    const boat=p.mode==='boat'
    nextStep=t+(boat?1.78:.61)/Math.sqrt(Math.max(.31,s/(boat?3.48:1.54)))
    burst(838,.59,.122);burst(2410,.34,.078,.095);burst(392,.86,.182,.22)
    for(let i=0;i<5;i++)tone(250+Math.random()*236,776+Math.random()*205,.066,.008,.13+.32*Math.random())
    if(boat)tone(245,138,.184,.017,.74)
   }
   if(!p.indoor&&t>nextBird&&w.rain<.22&&p.alt<40){
    nextBird=t+3+Math.random()*9
    if(hour>5.25&&hour<19){
     const f=1850+Math.random()*900
     for(let j=0;j<3;j++)tone(f*(1+.084*j),f*(j===2?.83:1.33),.147,.019,j*.16)
    }else for(let j=0;j<5;j++)tone(3880,4116,.081,.005,j*.142)
   }
   if(Math.floor(hour)!==nextChime){
    if(nextChime>=0&&hour%1<.007&&hour>=7&&hour<22){
     for(let i=0;i<3;i++)tone(440*2**(i/3),440*2**(i/3),2.23,.039,i*.42)
    }
    nextChime=Math.floor(hour)
   }
  }
 }
}
