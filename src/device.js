// The adapter is obtained from the game's real WebGL2 context. The
// high-performance launcher requests a GPU. It cannot guarantee the choice.
const $=id=>document.getElementById(id)
export function devicePanel(game,ui){
 const en=document.documentElement.lang.startsWith('en')
 const raw=game.gpu||''
 const fallback=en?'Adapter not reported':'浏览器未提供显卡型号'
 const model=(raw.match(/ANGLE \([^,]*,\s*(.+?)(?:\s+\(0x|\s+Direct3D|, D3D|, Vulkan)/)?.[1]||raw||fallback).replace(/\(TM\)|\(R\)/g,'').trim()
 const software=/swiftshader|llvmpipe|basic render/i.test(raw)
 const shared=/AMD Radeon\(TM\) Graphics|Intel\(R\) (UHD|Iris|HD)/i.test(raw)
 const label=software?(en?'Software renderer':'软件渲染'):shared?(en?'Integrated GPU':'集成显卡'):/NVIDIA GeForce|Radeon RX /i.test(raw)?(en?'Dedicated GPU':'独立显卡'):'WebGL 2'
 const tip=software?(en?'Enable graphics acceleration in the browser.':'请开启浏览器的图形加速。'):shared?(en?'Try Play English.cmd to request the high-performance GPU.':'可用「独显启动.cmd」请求高性能显卡。'):''
 const style=document.createElement('style')
 style.textContent=`
 #metrics{position:fixed;z-index:13;right:max(22px,env(safe-area-inset-right));top:88px;pointer-events:none;font-family:Inter,"Segoe UI","Microsoft YaHei UI",sans-serif;min-width:248px;max-width:calc(100vw - 38px);color:#f5faf8;background:rgba(11,26,29,.89);border-radius:12px;padding:13px 16px;border:1px solid #ffffff22;text-shadow:none;box-shadow:0 4px 30px #09172524;font-size:12px;line-height:1.55;font-variant-numeric:tabular-nums}
 #metrics[hidden]{display:none}#metrics small{display:block;color:#cfddd8;letter-spacing:.05em;font-size:11px}#metrics strong{font-size:13px;font-weight:550;display:block}
 #metrics .stats{font-size:13px;color:#91ebc0;border-top:1px solid #ffffff22;margin-top:9px;padding-top:8px}
 #metrics em{font-style:normal;font-size:11px;color:#ffda9f;display:block;max-width:280px}
 #metrics svg{display:block;overflow:hidden;width:100%;height:30px;margin-top:5px}
 #deviceData{padding-top:12px;font-size:12px;line-height:1.6;overflow-wrap:anywhere}
 #deviceData b{display:block;font-size:13px}#deviceData span{display:block;opacity:.79}
 @media(max-width:760px){#metrics{top:72px;right:14px;min-width:206px}}
 `
 document.head.append(style)
 const panel=document.createElement('aside')
 panel.id='metrics';panel.hidden=true
 panel.innerHTML=`<small></small><strong></strong><div class="stats"></div><svg viewBox="0 0 240 30" preserveAspectRatio="none"><path d="M0 18H240" stroke="#ffffff38" stroke-dasharray="2 3"/><polyline fill="none" stroke="#82DEBB" stroke-width="1.3"/></svg><small></small><small></small><em></em>`
 const [tag,name,stats,graph,detail,extra,note]=panel.children
 tag.textContent=label+'   ·   WEBGL 2   /   F3'
 name.textContent=model;note.textContent=tip
 document.body.append(panel)
 const check=$('showfps'),info=$('deviceData')
 if(info){
  const item=document.createElement('b'),help=document.createElement('span')
  item.textContent=label+' · '+model
  help.textContent=tip+' '+(en?'F3   Performance overlay':'F3   显示或隐藏帧率面板')
  info.replaceChildren(item,help)
 }
 const bits=new URLSearchParams(location.search)
 let open=!!check?.checked,peek=bits.has('gpu')?7600:0
 const periods=new Float32Array(240)
 let total=0,n=0,idx=0,first=0,accum=0,slowest=0
 const set=a=>{
  open=a;peek=0;accum=999
  if(check)check.checked=a
  panel.hidden=!open
  if($('fps'))$('fps').hidden=true
 }
 check?.addEventListener('change',()=>set(check.checked))
 window.addEventListener('keydown',e=>{
  if(e.code!=='F3'||e.repeat)return
  e.preventDefault();e.stopImmediatePropagation();set(!(open||peek>0))
 },true)
 document.addEventListener('visibilitychange',()=>{first=0;total=n=0})
 function sample(t){
  if(!first){first=t;return}
  const d=t-first;first=t
  if(d<=0||d>1500)return
  if(peek>0)peek-=d
  const show=(open||peek>0)&&!ui.hidden
  if(panel.hidden===show)panel.hidden=!show
  if(!show){n=0;total=0;slowest=0;return}
  periods[idx++%240]=d
  n++;total+=d;accum+=d;slowest=Math.max(slowest,d)
  if(accum<400)return
  const fps=n*1000/total
  stats.textContent=fps.toFixed(1)+' FPS   ·   '+(total/n).toFixed(1)+' ms   ·   '+game.renderer.domElement.width+' × '+game.renderer.domElement.height
  const draw=game.renderer.info.render
  detail.textContent=(en?'Slowest frame  ':'最慢帧  ')+slowest.toFixed(1)+' ms   ·   '+(en?'Guide  ':'虚线  ')+'16.7 ms'
  extra.textContent=draw.calls+(en?' calls    ·    ':' 次绘制    ·    ')+Math.round(draw.triangles/1000)+'k '+(en?'triangles':'三角面')
  let pts=''
  for(let i=0;i<120;i++)pts+=2*i+','+(29-Math.min(28,periods[(idx+120+i)%240]*.66)).toFixed(1)+' '
  graph.lastElementChild.setAttribute('points',pts)
  total=0;n=0;slowest=0;accum=0
 }
 return {model,label,sample,set}
}

