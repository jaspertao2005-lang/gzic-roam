// All scene colours are authored in display space. Custom shaders own the final transfer.
export const atmosphere=`
 uniform float uTime,uDay,uDusk,uTwilight,uCloud,uRain,uNight,uMist,uDensity,uFlash,uStar;
 uniform vec3 uSun,uSunColor,uZenith,uHorizon,uMoon,uAmbient;
 uniform sampler2D uNoise;
 float sat(float x){return clamp(x,0.,1.);}
 float hash21(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
 }
 float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return texture2D(uNoise,(i+f+.5)/256.).r;
 }
 float fbm(vec2 uv){
  mat2 M=mat2(1.72,-1.12,1.12,1.72);
  float n=noise(uv)*.51;uv=M*uv+23.2;
  n+=noise(uv)*.25;uv=M*uv-7.8;
  n+=noise(uv)*.135;uv=M*uv+3.9;
  n+=noise(uv)*.069;uv=M*uv;
  return n+noise(uv)*.036;
 }
 vec3 fogColor(vec3 ray){
  float sunsp=pow(sat(dot(ray,uSun)),7.);
  return mix(uHorizon,uZenith,.53*smoothstep(.0,.75,ray.y))+
   (vec3(.054,.061,.072)*uDay+vec3(.32,.115,.025)*uDusk)*sunsp*(1.-uCloud*.68)+vec3(uFlash*.42);
 }
 vec3 skyBase(vec3 dir);
 vec3 haze(vec3 col,vec3 dir,float dist){
  float d=dist*uDensity*(1.-.7*smoothstep(100.,490.,cameraPosition.y)*smoothstep(.12,.8,-dir.y));
  float fog=sat(1.-exp(-d*(.54+.64*d)));
  vec3 hazeColor=mix(fogColor(dir),skyBase(dir),smoothstep(970.,1830.,dist)*.8);
  hazeColor=mix(hazeColor,vec3(.476,.401,.585),uTwilight*(1.-smoothstep(488.,1637.,dist))*.77);
  return mix(col,hazeColor,fog);
 }
 vec3 skyBase(vec3 dir){
  float k=sat(dir.y);
  float sunCos=sat(dot(dir,uSun)),moonCos=sat(dot(dir,uMoon));
  vec3 sky=mix(uHorizon,uZenith,pow(k,.53));
  sky+=vec3(1.0,.485,.168)*pow(sunCos,7.)*uDusk*.36;
  sky+=vec3(.148,.142,.127)*pow(sunCos,10.)*uDay;
  sky+=vec3(.22,.31,.54)*pow(moonCos,20.)*uNight*.53;
  sky+=vec3(.102,.134,.205)*pow(moonCos,202.)*uNight;
  return sky;
 }
`
export const skyVert=`
 varying vec3 ray;
 void main(){
  ray=position;
  vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
  gl_Position=p.xyww;
 }
`
export const skyFrag=atmosphere+`
 uniform sampler2D blueMap,stormMap,eveningMap,gloamMap;
 // The local light fades first, then the high-altitude clouds lose the
 // light of the setting sun. The cloud boundary and silver-lining texture
 // are sampled from the same equirectangular map, in sky direction space.
 vec3 lastLight(vec3 d,float u,float h,float sunDot){
  float alt=max(d.y,0.);
  float distort=h+.096*(1.-smoothstep(.126,.5,h));
  vec2 coords=vec2(u+.00087*uTime,.5+distort);
  vec3 stratus=texture2D(gloamMap,coords).rgb;
  vec2 flatCloud=d.xz/(max(alt,.0)+.215);
  vec2 layered=flatCloud*vec2(.122,.152)+vec2(.0006,-.0008)*uTime;
  vec3 roll=texture2D(gloamMap,vec2(layered.x+.71,.694+.114*sin(5.64*layered.y))).rgb;
  float bands=noise(13.4*layered+2.7*noise(4.12*layered))+.48*noise(32.4*layered)-.746;
  float mask=stratus.r*1.131-stratus.b*.421+.86*(roll.r*.88-roll.b*.63-.045)+bands*.289;
  mask=mix(mask,.35+.15*bands,smoothstep(.84,1.,alt));
  float clouds=smoothstep(.241,.515,mask);
  float light=smoothstep(.396,.769,mask);
  float around=pow(sunDot,2.25);
  float t=smoothstep(.002,.585,alt);
  vec3 shell=mix(vec3(1.068,.605,.49),vec3(.253,.322,.704),smoothstep(.0,.416,alt));
  shell=mix(shell,vec3(.048,.067,.242),smoothstep(.32,.95,alt));
  shell+=vec3(.315,.171,.032)*around*exp(-alt*6.);
  float rim=(.83+.17*around)*exp(-alt*2.76);
  vec3 hue=mix(vec3(.165,.153,.336),vec3(.095,.111,.26),t);
  hue+=vec3(.132,.133,.245)*smoothstep(.061,.455,mask);
  hue+=vec3(.931,.44,.144)*rim*light;
  hue+=vec3(.245,.067,.061)*rim*light;
  vec3 color=mix(shell,hue,.926*clouds);
  color+=vec3(.104,.103,.116)*(stratus.r*1.76-.89+roll.r-.57+bands*.28);
  color+=vec3(.15,.075,.052)*exp(-25.*(alt-.125)*(alt-.125));
  return mix(uHorizon+.086*around,color,smoothstep(.0,.153,alt));
 }
 varying vec3 ray;
 void main(){
  vec3 d=normalize(ray);
  float s=sat(dot(d,uSun)),m=sat(dot(d,uMoon));
  vec3 sky=skyBase(d);
  if(uStar>.001&&d.y>0.){
   vec2 st=d.xz/(d.y+.88)*518.;
   float id=hash21(floor(st));
   float stars=smoothstep(.985,1.,id)*smoothstep(.45,.0,length(fract(st)-.5));
   sky+=vec3(stars)*uStar*(.72+.22*sin(uTime*1.33+id*2408.))*smoothstep(0.,.2,d.y);
  }
  float sunR=length(d-uSun),moonR=length(d-uMoon);
  float sundisc=1.-smoothstep(.015,.017,sunR);
  vec3 sun=vec3(1.,.932,.75)*(.23*pow(s,105.)+.24*pow(s,530.)+.57*pow(s,2240.)+1.65*sundisc);
  sky+=sun*smoothstep(-.09,.045,uSun.y)*(1.-uCloud*.72);
  float lunar=(1.-smoothstep(.017,.0188,moonR))*(.83+noise(d.xy*350.)*.17);
  sky=mix(sky,vec3(.92,.95,.99)*lunar,lunar*uNight);
  if(d.y>-.014){
   vec2 uv=d.xz/(max(.0,d.y)+.117)*1.48;
   uv.y*=.83;
   uv+=vec2(uTime*.013,uTime*.006);
   // Large-scale movement only. High frequencies already exist in the sky panoramas.
   float n=noise(uv)*.671+noise(uv*2.51)*.329;
   float rim=sat((n-noise(uv+.116*uSun.xz+vec2(.0,.094)))*3.64+.52);
   float cumulus=smoothstep(.582-uCloud*.38,.708-uCloud*.38,n);
   vec3 bright=mix(vec3(.154,.228,.426),vec3(1.024,1.01,.954),uDay);
   vec3 dark=mix(vec3(.045,.072,.153),vec3(.597,.691,.8),uDay);
   bright=mix(bright,vec3(1.07,.69,.421),uDusk*.95);
   dark=mix(dark,vec3(.306,.292,.47),uDusk);
   vec3 cloud=mix(dark,bright,.67*rim+.115);
   cloud+=vec3(.471,.254,.097)*uDusk*pow(s,6.)*rim;
   cloud=mix(cloud,vec3(.494,.585,.681)*(.26+uDay*.74),uRain*.879);
   float cover=cumulus*smoothstep(-.012,.175,d.y);
   sky=mix(sky,cloud,cover*.64);
   // Preserve solar motion while adding real high-frequency cloud structure.
   float az=atan(d.z,d.x)-atan(uSun.z,uSun.x);
   float h=asin(clamp(d.y,-.999,.999))/3.14159265;
   vec2 uvSky=vec2(az*.15915494+.594+.004*sin(uTime*.032),.5+h);
   vec3 fair=texture2D(blueMap,uvSky).rgb;
   float over=smoothstep(.27,.86,uCloud);
   vec3 panorama=fair*vec3(1.068,1.101,1.109);
   if(uDusk>.007)panorama=mix(panorama,texture2D(eveningMap,uvSky).rgb,uDusk);
   if(over>.001)panorama=mix(panorama,texture2D(stormMap,uvSky+vec2(.00091*uTime,0.)).rgb*(1.-.39*uRain),over);
   sky=mix(sky,panorama+sun*.6,.87*smoothstep(.002,.157,d.y)*smoothstep(.06,.88,uDay+uDusk*.4));
   if(uTwilight>.012){
    vec3 late=lastLight(d,uvSky.x,h,s);
    sky=mix(sky,late+sun*.19,clamp(uTwilight*1.068,0.,1.));
    if(d.y>.2){
     vec2 uv=d.xz/(d.y+.91)*385.;
     float id=hash21(floor(uv));
     sky+=vec3(.62,.71,.99)*smoothstep(.992,1.,id)*(1.-smoothstep(.032,.391,length(fract(uv)-.5)))*smoothstep(.2,.8,d.y)*uTwilight;
    }
   }
   sky+=vec3(.56,.64,.92)*uFlash*(.45+n);
  }
  sky=mix(sky,uHorizon,uMist*.71);
  float dither=(hash21(gl_FragCoord.xy)-.5)/255.;
  gl_FragColor=vec4(sky+dither,1.);
 }
`
export const worldVert=`
 attribute vec4 paint;
 varying vec3 vPos,vNormal;
 varying vec4 vPaint;
 varying vec2 vUv;
 uniform float uTime,uWind;
 void main(){
  vec3 p=position,n=normal;
  vPaint=paint;vUv=uv;
  #ifdef USE_INSTANCING
   mat3 im=mat3(instanceMatrix);
   n=im*(n/max(vec3(.0000001),vec3(dot(im[0],im[0]),dot(im[1],im[1]),dot(im[2],im[2]))));
   p=(instanceMatrix*vec4(p,1.)).xyz;
  #endif
  #ifdef LEAF
   float a=p.x*.71+p.z*.59+uTime*1.6;
   float b=sin(a)+.4*sin(2.3*a+p.y);
   p.x+=b*(.021+uWind*.054)*satWind(p.y);
   p.y+=sin(a*1.22)*(.021+.018*uWind);
  #endif
  vPos=(modelMatrix*vec4(p,1.)).xyz;
  vNormal=normalize(mat3(modelMatrix)*n);
  gl_Position=projectionMatrix*viewMatrix*vec4(vPos,1.);
 }
`.replace('satWind(p.y)','clamp(p.y*.31,.2,1.)')
export const depthVert=`
 varying vec2 vUv;
 void main(){
  vUv=uv;
  vec4 pos=vec4(position,1.);
  #ifdef USE_INSTANCING
   pos=instanceMatrix*pos;
  #endif
  gl_Position=projectionMatrix*modelViewMatrix*pos;
 }
`
export const depthFrag=`
 varying vec2 vUv;
 uniform sampler2D uLeaves;
 void main(){
  #ifdef LEAF
   if(texture2D(uLeaves,vUv).a<.54)discard;
  #endif
  gl_FragColor=vec4(1.);
 }
`
export const shadow=`
 uniform highp sampler2DShadow uShadow,uFarShadow;
 uniform mat4 uLightMatrix,uFarMatrix;
 uniform float uShadowDetail,uLocalSize,uFarSize;
 float softShadow(highp sampler2DShadow tex,vec3 sc,float stepSize){
  vec2 e=vec2(.97,.41)*stepSize;
  float v=texture(tex,sc)*.25;
  v+=texture(tex,sc+vec3(e,0.))*.1875;
  v+=texture(tex,sc-vec3(e,0.))*.1875;
  v+=texture(tex,sc+vec3(-e.y,e.x,0.))*.1875;
  v+=texture(tex,sc+vec3(e.y,-e.x,0.))*.1875;
  return v;
 }
 float illumination(vec3 pt,vec3 n){
  if(uDay<.02||uShadowDetail<.5)return 1.;
  vec3 local=(uLightMatrix*vec4(pt+n*.084,1.)).xyz*.5+.5;
  vec3 farPt=(uFarMatrix*vec4(pt+n*.34,1.)).xyz*.5+.5;
  farPt.z-=.000113;local.z-=.000071;
  float edge=max(abs(local.x-.5),abs(local.y-.5));
  float d=1.;
  if(edge>.406||uShadowDetail<1.5){
   if(max(abs(farPt.x-.5),abs(farPt.y-.5))<.496)d=texture(uFarShadow,farPt);
  }
  if(edge<.494&&uShadowDetail>1.5){
   float near=texture(uShadow,local);
   if(near>.005&&near<.995)near=softShadow(uShadow,local,uLocalSize);
   d=mix(near,d,smoothstep(.41,.494,edge));
  }
  return d;
 }
`
export const worldFrag=atmosphere+shadow+`
 uniform sampler2D uMap,uAtlas,uLeaves,grassMap,brickMap,pavingMap,asphaltMap,woodMap,normalMap,barkMap;
 uniform vec4 uCut,uCutFrame,uPortal,uAperture;
 uniform float uMirror,uWet;
 varying vec3 vPos,vNormal;
 varying vec4 vPaint;
 varying vec2 vUv;
 float seams(vec2 coords,float width){
  vec2 fw=max(fwidth(coords),vec2(.0001));
  vec2 f=abs(fract(coords+.5)-.5);
  vec2 k=1.-smoothstep(vec2(width*.5)-fw*.47,vec2(width*.5)+fw*.47,f);
  return max(k.x,k.y)*(1.-smoothstep(.28,.85,max(fw.x,fw.y)));
 }
 // One normal/roughness atlas. Derivatives of the unwrapped planar UVs
 // keep the mip level continuous across the edges of a repeated tile.
 vec3 normalRough(vec2 coord,vec2 tile,float amplitude,inout vec3 n){
  vec2 ddx=dFdx(coord)*.5,ddy=dFdy(coord)*.5;
  vec2 offset=clamp(fract(coord),.002,.998);
  vec3 data=textureGrad(normalMap,(tile+offset)*.5,ddx,ddy).rgb;
  vec2 d=(data.rg-vec2(.502))*2.*amplitude;
  bool deckPlane=abs(n.y)>.7;
  vec3 t=deckPlane||abs(n.z)>.61?vec3(1,0,0):vec3(0,0,1);
  vec3 b=deckPlane?vec3(0,0,1):vec3(0,1,0);
  n=normalize(n+t*d.x+b*d.y);
  return data;
 }
 float specBRDF(vec3 N,vec3 V,float rough,float reflectance){
  float NoL=sat(dot(N,uSun)),NoV=sat(dot(N,V));
  vec3 H=normalize(uSun+V);
  float NoH=sat(dot(N,H)),VoH=sat(dot(V,H));
  float a=max(.0625,rough*rough),a2=a*a;
  float f=NoH*NoH*(a2-1.)+1.;
  float D=a2/(3.141593*f*f);
  float k=.5*a;
  float G=NoL/max(.004,4.*(NoV*(1.-k)+k)*(NoL*(1.-k)+k));
  return min(1.34,D*G*mix(reflectance,1.,pow(1.-VoH,5.)));
 }
 float fineNoise(vec2 p){return texture2D(uNoise,p/256.).r;}
 void main(){
  #ifndef UNBROKEN
  if(uMirror>.5&&vPos.y< -1.59)discard;
  if(uCut.z>0. && vPos.y>=uCutFrame.z && vPos.y<uCutFrame.w){
   vec2 delta=vPos.xz-uCut.xy;
   vec2 local=vec2(dot(delta,uCutFrame.xy),dot(delta,vec2(-uCutFrame.y,uCutFrame.x)));
   if(all(lessThan(abs(local),uCut.zw))){
    vec2 rel=vPos.xz-uPortal.xy;
    float front=dot(rel,uPortal.wz),crossing=abs(rel.x*uPortal.z-rel.y*uPortal.w);
    bool gate=front>-.32&&front<.81&&crossing<uAperture.x&&vPos.y<uAperture.y+.04&&vPos.y>uAperture.z-.035;
    if(uAperture.w<.5||gate||front<-.08&&all(lessThan(abs(local),uCut.zw-.82)))discard;
   }
  }
  #endif
  vec3 dir=vPos-cameraPosition;
  float dist=length(dir);dir/=max(.001,dist);
  vec3 n=normalize(vNormal);
  vec3 base=vPaint.rgb;
  int k=int(vPaint.a*255.+.5);
  vec3 emission=vec3(0.);
  float spec=0.,roughness=.79,f0=.042,film=0.;
  float leaf=0.;
  float alpha=1.;
  vec2 uv=vec2(abs(n.z)>.61?vPos.x:vPos.z,vPos.y);
  if(abs(n.y)>.7)uv=vPos.xz;
  vec2 mUV=(vPos.xz+vec2(960.,768.))/1536.;
  vec2 lm=vec2(1.,0.);
  if(abs(mUV.x-.5)<.5&&abs(mUV.y-.5)<.5)lm=texture2D(uMap,vec2(mUV.x,1.-mUV.y)).rg;
  float sun=illumination(vPos,n);
  float ao=mix(.56,1.,lm.r);
  float detail=1.-smoothstep(80.,220.,dist);
  float nearby=1.-smoothstep(19.,68.,dist);
  float wet=uWet;
  float ground=1.-smoothstep(1.4,6.7,vPos.y);
  float shine=0.;
  vec3 reflection=vec3(0.);
  #ifdef LEAF
   vec4 leafTex=texture2D(uLeaves,vUv);
   if(leafTex.a<.325)discard;
   alpha=smoothstep(.28,.59,leafTex.a);
   base*=.58+leafTex.r*.599;
   leaf=1.;
   ao=mix(ao,1.,.34);
  #elif defined(SIGN)
   vec4 m=texture2D(uAtlas,vUv);
   if(m.a<.32)discard;
   base=m.rgb;
   emission=base*.52*uNight;
  #else
  if(k==1){
   vec2 q=uv*vec2(3.65,11.);
   q.x+=.5*mod(floor(q.y),2.);
   float t=hash21(floor(q));
   float grain=fineNoise(uv*27.);
   float panel=hash21(floor(uv*vec2(.276,.33)));
   base*=.948+.055*panel+.081*grain+nearby*(t-.5)*.162;
   vec3 bricks=texture2D(brickMap,uv/3.53).rgb;
   if(dist<114.){
    vec3 packedNR=normalRough(uv/3.53,vec2(0.,1.),.82*detail,n);
    roughness=packedNR.b;
    spec=.098;
   }
   vec3 wall=clamp(bricks/vec3(.38,.227,.111),.54,1.79);
   base*=mix(vec3(1.),wall,vec3(.61,.44,.26)*detail);
   base+=vec3(.094,.098,.082)*seams(q,.058)*(1.-detail);
   base*=1.-.085*seams(uv*vec2(.516,.239),.008);
   base*=.91+.09*smoothstep(.1,3.,vPos.y);
  }else if(k==3){
   float large=noise(uv*.079),medium=noise(uv*.43),small=fineNoise(uv*21.5);
   float rich=large*.42+medium*.23+noise(uv*2.37)*.21+small*.14;
   base=mix(base*vec3(.68,.81,.65),base*vec3(1.22,1.16,1.14),rich);
   vec3 grassSample=texture2D(grassMap,uv*.387).rgb;
   if(dist<53.){
    roughness=normalRough(uv*.387,vec2(0.),.66*nearby,n).b;
    spec=.067;
   }
   float dry=dot(grassSample,vec3(.31,.6,.09));
   base*=vec3(.966,.942,.912)*(1.+(dry-.525)*1.54*detail);
   base+=vec3(.17,.046,.021)*(grassSample.r-grassSample.g-.1)*detail;
   base+=vec3(.025,.027,.018)*(small-.5)*detail;
   ao*=.94+.065*medium;
  }else if(k==4||k==11||k==25||k==20||k==21||k==15||k==5){
   float grain=fineNoise(uv*23.);
   base*=.943+.088*grain+.038*noise(uv*.25);
   if(k==4||k==25){
    vec2 q=uv*(k==4?vec2(.855,1.48):vec2(.54,.57));
    q.x+=.5*mod(floor(q.y),2.);
    base*=1.+detail*(hash21(floor(q))-.5)*.084;
    vec3 stone=texture2D(pavingMap,uv*vec2(.158,.241)).rgb;
    if(dist<118.)roughness=normalRough(uv*vec2(.158,.241),vec2(1.),.82*detail,n).b;
    base*=1.+(stone-vec3(.525,.479,.43))*.87*detail;
    base-=seams(q,.014)*.058;
    base-=seams(uv*.1428,.004)*.056;
   }
   if(k==5){
    vec3 asphalt=texture2D(asphaltMap,uv*.284).rgb;
    if(dist<105.)roughness=normalRough(uv*.284,vec2(1.,0.),.82*detail,n).b;
    base*=vec3(.922,.924,.908)*(.91+.085*noise(uv*.61)+.10*grain);
    base*=1.+(asphalt-.27)*1.94*detail;
   }
   spec=k==5?.14:k==4||k==25?.213:.079;
   if(wet>.001){
    float waterDepth=noise(uv*.47+.76*noise(uv*2.3))*.68+noise(uv*.117)*.32;
    film=wet*(.186+.81*smoothstep(.352,.672,waterDepth))*max(.0,n.y);
    roughness=mix(roughness,.107,film);
    n=normalize(mix(n,vec3(0,1,0),film*.84));
    spec+=film*.86;
    base*=1.-wet*.127;
   }
  }else if(k==2||k==9||k==14||k==22||k==24||k==28){
   bool res=k==24;
   vec2 q=uv/(res?vec2(1.65,3.32):k==9?vec2(1.86,3.91):vec2(1.58,3.17));
   vec2 id=floor(q);vec2 f=fract(q);
   float group=hash21(floor(q*vec2(.333,1.)));
   float ran=hash21(id);
   float frame=seams(q,.035);
   if(k!=28)frame=max(frame,seams(q*vec2(1.,2.),.016)*.79);
   float tint=.79+group*.23+(ran-.5)*.12;
   float facing=sat(dot(n,-dir));
   float fres=1.-facing;
   float band=smoothstep(.45,.46,f.y)-smoothstep(.9,.913,f.y);
   vec3 ray=reflect(dir,n);
   float wave=noise(ray.xz*31.+ray.y*7.+vPos.xz*.001);
   float refl=smoothstep(-.13,.21,ray.y+.047*(wave-.52));
   vec3 env=mix(vec3(.114,.188,.147),skyBase(ray),refl);
   env*=.92+.16*wave;
   if(k==28){
    base=mix(base*.893,env,.23);
    base*=1.-.24*frame;
    emission=vec3(.78,.757,.614)*uNight*(.45+.25*ran)*(1.-.67*frame);
   }else{
    base*=tint*(.77+.157*band);
    if(k==22)base*=.72;
    if(res&&f.x>.83)base*=.53;
    float curtain=step(.74,group)*step(.13,f.x);
    base=mix(base,vec3(.64,.63,.565),curtain*.37);
    base=mix(base,env,(.135+.22*refl+.23*fres)*(.72+.26*tint));
    base*=1.-.59*frame;
    float lit=smoothstep(.396,.446,group+.06*ran)*(1.-.83*frame);
    float b=k==14?.68:res?.43:.49;
    emission=mix(vec3(1.,.654,.33),vec3(.865,.916,.855),step(.677,ran))*uNight*lit*b*(.69+.37*band);
    if(k==14)emission+=uNight*vec3(.33,.203,.079)*(1.-.8*frame);
    shine=pow(sat(dot(ray,uSun)),300.)*.81;
    reflection=env*.097;
   }
  }else if(k==17){
   vec2 q=uv/vec2(2.14,3.21);
   float pane=step(.241,fract(q.x))*step(.286,fract(q.y))*step(abs(n.y),.5);
   float rnd=hash21(floor(q));
   base*=1.-pane*(.32+.14*rnd);
   emission=vec3(.75,.615,.432)*uNight*step(.704,rnd)*pane*.68;
  }else if(k==6||k==26){
   float rib=abs(n.x)>abs(n.z)?uv.y:uv.x;
   float fr=fract(rib*(k==6?5.7:2.48));
   base*=.96+detail*.11*sin(fr*6.2831)*(1.-smoothstep(.11,.38,fwidth(rib)*4.));
   spec=.16;roughness=.435;
  }else if(k==7||k==19||k==18){
   float lines=noise(uv*vec2(14.,.4));
   base*=.82+.24*lines+.109*fineNoise(uv*18.);
   if(k!=18){
    base*=1.+(texture2D(woodMap,uv*.434).rgb-vec3(.501,.38,.259))*.94*detail;
    spec=.145;roughness=.614;
   }else{
    vec2 barkUV=(vec2(vUv.x,vPos.y*.69));
    vec3 fibre=texture2D(barkMap,barkUV).rgb;
    base*=clamp(vec3(.975)+(fibre-vec3(.635,.525,.426))*2.1,.39,1.57);
    base*=.69+.31*smoothstep(.04,1.1,vPos.y);
   }
   if(k==19)base*=1.-.211*seams(uv*vec2(.34,5.1),.029);
  }else if(k==8){
   emission=base*(.22+1.01*uNight);
  }else if(k==16){emission=base*.6*uNight;}
  else if(k==10||k==12){
   spec=k==10?.24:.59;
   roughness=k==10?.47:.27;f0=k==10?.18:.56;
   if(k==10)base*=1.-.074*seams(uv*vec2(.061,.203),.005);
  }else if(k==23){
   base+=noise(uv*vec2(.25,1.24))*.063;
  }
  #endif
  float ndl=dot(n,uSun);
  float key=sat((ndl+.031)*.973);
  float hemi=.881+.144*n.y;
  if(leaf>.5){
   key=.29+.635*max(0.,ndl)+.086*n.y;
   sun=mix(sun,1.,.16);
   hemi=.95+.155*n.y;
   key+=.32*pow(sat(dot(uSun,dir)),4.);
   base*=.96+.108*n.y;
  }
  vec3 direct=uSunColor*key*sun;
  vec3 amb=uAmbient*hemi*ao;
  amb*=.872+.128*sun;
  vec3 light=amb+direct;
  vec3 col=base*light;
  if(spec>0.||shine>0.){
   vec3 ray=reflect(dir,n);
   float fres=pow(1.-sat(dot(n,-dir)),2.);
   vec3 sm=skyBase(ray);
   float glossy=spec*(1.-roughness*.61);
   float lobe=specBRDF(n,-dir,roughness,f0);
   col=mix(col,sm,glossy*(.082+.48*fres)*(.49+.51*ao));
   col+=uSunColor*sun*(lobe*min(spec*2.85,.8)+.65*shine);
   col*=1.-.151*film;
   col+=vec3(.97,.65,.34)*film*lm.g*uNight*fres*.67;
  }
  col+=reflection*(.25+.75*uDay);
  float warm=lm.y*min(1.,uNight*1.29)*ground;
  col+=base*vec3(1.,.755,.462)*warm*.91;
  col+=vec3(.123,.068,.021)*warm;
  col+=emission;
  col*=1.+.032*uDay;
  col+=vec3(.46,.54,.83)*uFlash*max(.2,n.y);
  col=haze(col,dir,dist);
  gl_FragColor=vec4(col,alpha);
 }
`


export const waterVert=`
 uniform mat4 uReflection;
 varying vec3 vPos;
 varying vec4 vMirror;
 void main(){
  vPos=position;
  vMirror=uReflection*vec4(vPos,1.);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }
`
export const waterFrag=atmosphere+`
 uniform sampler2D uReflect;
 varying vec4 vMirror;
 varying vec3 vPos;
 uniform float uReflectOn;
 uniform vec4 uWake;
 uniform vec4 uStroke;
 void main(){
  vec3 ray=vPos-cameraPosition;float d=length(ray);ray/=d;
  vec2 p=vPos.xz;
  vec2 q=p*vec2(1.21,3.17);
  vec2 ripple=vec2(noise(q*.57+vec2(.32,.6)*uTime)+.57*noise(q*1.63-uTime*.56),
   noise(q*.9+vec2(.67,.34)*uTime)+.56*noise(q*1.77-uTime*.39))-.78;
  ripple+=.28*vec2(noise(p*.48+uTime*.31)-.5,noise(p*.35-uTime*.45)-.5);
  ripple+=uRain*(vec2(noise(p*11.+uTime*7.),noise(p*13.-uTime*9.))-.5)*.73;
  float foam=0.;
  if(uStroke.x>0. && distance(p,uWake.xy)<15.){
   vec2 v=p-uWake.xy;
   float speed=uStroke.y;
   bool boat=uStroke.x>1.5;
   float back=-dot(v,uWake.zw)*(speed<0.?-1.:1.);
   float across=dot(v,vec2(-uWake.w,uWake.z));
   float front=boat?1.38:.46;
   float stretch=max(.06,abs(speed)),power=smoothstep(0.,1.32,stretch);
   float tail=back+front,width=boat?.71:.21;
   float dis=abs(across)-width-clamp(.164*back,-.4,2.7);
   float wake=smoothstep(-.53,.39,tail)*(1.-smoothstep(1.,2.8+2.84*stretch,tail))*power;
   float ring=length(v*vec2(1.,1.));
   float current=sin(14.*dis-uTime*4.4+noise(p*3.)*2.)*wake*exp(-abs(dis)*1.34);
   float idle=sin(14.*ring-uTime*4.7)*.3*(1.-smoothstep(.1,2.1+width,ring));
   float w=abs(across)-(boat?1.94:.313);
   float contact=length(vec2(w,back-(boat?.3+.95*cos(uStroke.z):-.29)));
   float paddle=power*exp(-abs(contact)*2.9)*smoothstep(-.7,.36,sin(uStroke.z*(boat?1.:2.)));
   ripple+=vec2(current+.45*idle,current*sign(across)+idle)+paddle*1.38;
   foam=clamp(wake*(exp(-abs(dis)*5.)+.31*exp(-abs(across)*1.7))*(.44+.56*current)+paddle*1.43,0.,1.);
   foam*=smoothstep(.26,.84,noise(p*9.4+uTime*1.56)+.16*noise(p*24.-uTime));
  }
  float still=.322+.196*uDay+.79*uRain;
  ripple*=mix(still,1.22,sat(foam*2.133));
  vec3 N=normalize(vec3(ripple.x*.083,1.,ripple.y*.165));
  vec3 reflected=reflect(ray,N);
  vec2 proj=vMirror.xy/max(.00001,vMirror.w)*.5+.5;
  float distort=.53+1./(1.+d*.023);
  vec2 uv=clamp(proj+ripple*vec2(.0081,.0195)*distort,.002,.998);
  vec3 refl=mix(skyBase(reflected),texture2D(uReflect,uv).rgb,uReflectOn);
  float fres=.232+.749*pow(1.-sat(-dot(N,ray)),2.48);
  float sun=pow(sat(dot(reflected,uSun)),244.);
  float glint=smoothstep(.99915,.99999,dot(reflected,uSun));
  float spark=pow(sat(dot(reflected,uMoon)),171.);
  vec3 bed=mix(vec3(.028,.089,.132),vec3(.156,.345,.319),uDay)*(.82+.24*noise(p*.1));
  bed*=1.-.32*uRain;
  vec3 col=mix(bed,refl,clamp(fres+.127,0.,.97));
  col+=vec3(1.,.89,.65)*(sun*.67+glint*.61)*uDay*(1.-.78*uCloud);
  col+=vec3(.27,.4,.52)*spark*uNight;
  col+=vec3(.1,.11,.08)*ripple.y*uDay;
  col+=vec3(.42,.5,.74)*uFlash;
  col=mix(col,vec3(.83,.963,.95)*(.39+.61*uDay),.88*foam);
  gl_FragColor=vec4(haze(col,ray,d*.73),1.);
 }
`
export const haloVert=`
 attribute vec4 paint;
 uniform float uHeight;
 varying vec3 vTint;
 varying float fall;
 void main(){
  vec4 pt=modelViewMatrix*vec4(position,1.);
  float d=length(pt.xyz);
  vTint=paint.xyz;
  fall=clamp(1.-d/950.,0.,1.);
  gl_PointSize=clamp(paint.w*uHeight/max(1.,d),4.,120.);
  gl_Position=projectionMatrix*pt;
  gl_Position.z-=.00001*gl_Position.w;
 }
`
export const haloFrag=`
 uniform float uNight;
 varying vec3 vTint;
 varying float fall;
 void main(){
  float r=length(gl_PointCoord-.5)*2.;
  float a=pow(max(0.,1.-r),3.2)*.55+max(0.,1.-6.*r);
  gl_FragColor=vec4(vTint,a*fall*uNight);
 }
`
// Rough surfaces and a single shadow tap suffice at long range. Reflections
// use this pass too, keeping beams, glass, lit rooms and foliage silhouettes.
export const horizonFrag=atmosphere+`
 varying vec3 vPos,vNormal;
 varying vec4 vPaint;
 varying vec2 vUv;
 uniform sampler2D uLeaves,uMap;
 uniform highp sampler2DShadow uFarShadow;
 uniform mat4 uFarMatrix;
 uniform float uMirror;
 uniform vec4 uCut,uCutFrame;
 void main(){
  if(uMirror>.5&&vPos.y< -1.588)discard;
  if(uCut.z>0.&&vPos.y>=uCutFrame.z&&vPos.y<uCutFrame.w){
   vec2 delta=vPos.xz-uCut.xy;
   if(all(lessThan(abs(vec2(dot(delta,uCutFrame.xy),dot(delta,vec2(-uCutFrame.y,uCutFrame.x)))),uCut.zw)))discard;
  }
  vec3 v=vPos-cameraPosition;
  float dist=max(.001,length(v));
  vec3 ray=v/dist,n=normalize(vNormal);
  float N=dot(n,uSun),luma=1.,a=1.;
  vec3 albedo=vPaint.rgb;
  vec3 glow=vec3(0.);
  float ao=1.;
  #ifdef LEAF
   vec4 mask=texture2D(uLeaves,vUv);
   if(mask.a<.217)discard;
   a=smoothstep(.18,.52,mask.a);
   albedo*=.63+.59*mask.r;
   N=.24+.68*max(N,0.)+.092*n.y;
   ao=.876+.115*n.y;
  #else
   int k=int(vPaint.a*255.+.5);
   if(k==2||k==9||k==14||k==22||k==24||k==28){
    vec2 coord=vec2(abs(n.z)>.61?vPos.x:vPos.z,vPos.y);
    vec2 unit=coord/(k==9?vec2(1.86,3.91):k==24?vec2(1.65,3.32):vec2(1.58,3.17));
    float rand=hash21(floor(unit*vec2(.333,1.)));
    vec3 ref=reflect(ray,n);
    vec3 env=mix(vec3(.104,.17,.132),mix(uHorizon,uZenith,max(ref.y,0.)),smoothstep(-.12,.22,ref.y));
    float fres=1.-sat(-dot(n,ray));
    albedo=mix(albedo*(k==22?.56:.741)+.055*rand,env,.16+.28*fres);
    albedo*=.94+.06*step(.08,fract(unit.x));
    glow=mix(vec3(.97,.697,.374),vec3(.879,.912,.916),step(.71,rand))*uNight*step(.401,rand)*.42;
    if(k==14||k==28)glow+=(k==14?vec3(.33,.216,.089):vec3(.388,.38,.348))*uNight;
   }else if(k==17){
    vec2 cell=vec2(abs(n.z)>.6?vPos.x:vPos.z,vPos.y)/vec2(2.17,3.25);
    float window=step(.26,fract(cell.x))*step(.23,fract(cell.y))*step(abs(n.y),.5);
    albedo*=1.-.38*window;
    glow=vec3(.544,.417,.29)*uNight*step(.71,hash21(floor(cell)))*window;
   }else if(k==8||k==16)glow=albedo*(k==8?.22+uNight:.61*uNight);
   if(vPos.y<3.9){
    vec2 lm=texture2D(uMap,vec2(vPos.x+960.,768.-vPos.z)/1536.).rg;
    ao=.59+.41*lm.r;glow+=(albedo+vec3(.095))*vec3(1.,.753,.467)*lm.g*uNight;
   }
  #endif
  if(uDay>.012){
   vec3 uv=(uFarMatrix*vec4(vPos+.287*n,1.)).xyz*.5+.5;
   if(max(abs(uv.x-.5),abs(uv.y-.5))<.497)luma=texture(uFarShadow,uv-vec3(0,0,.00015));
  }
  vec3 col=albedo*(uAmbient*(.875+.15*n.y)*(.887+.113*luma)*ao+uSunColor*luma*max(0.,N))+glow;
  float h=dist*uDensity*(1.-.7*smoothstep(100.,490.,cameraPosition.y)*smoothstep(.12,.8,-ray.y));
  col=mix(col,fogColor(ray),sat(1.-exp(-h*(.54+.64*h))));
  gl_FragColor=vec4(col,a);
 }
`
