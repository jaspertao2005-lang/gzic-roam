// The galleries share the exterior sun vector. Interior fill is warm even on rainy days.
export const interiorVertex=`
 attribute vec4 tint;
 #ifdef PRINTED
 attribute vec4 art;
 #endif
 varying vec3 vP,vLocal,vN,vWorldN;
 varying vec2 vTex;
 varying vec4 vTint;
 void main(){
  vec4 place=instanceMatrix*vec4(position,1.);
  vLocal=place.xyz;
  vec4 realPos=modelMatrix*place;
  vP=realPos.xyz;
  mat3 rot=mat3(instanceMatrix);
  vec3 scale2=vec3(dot(rot[0],rot[0]),dot(rot[1],rot[1]),dot(rot[2],rot[2]));
  vN=normalize(rot*(normal/max(scale2,vec3(.0000001))));
  vWorldN=normalize(mat3(modelMatrix)*vN);
  vTint=tint;
  vTex=uv;
  #ifdef PRINTED
  vTex=mix(art.xy,art.zw,uv);
  #endif
  gl_Position=projectionMatrix*viewMatrix*realPos;
 }
`
export const interiorFragment=`
 uniform sampler2D uLeaves,uOcclusion,uPaper,uBooks,woodMap,grassMap,uNoise,pavingMap,uFloorImage;
 uniform vec3 uSun,uSunColor;
 uniform float uDay,uNight,uCloud,uFlash,uRain,uTime,uFloorMirror,uReflectLevel,uReflectFloor,uLevel;
 uniform mat4 uFloorMatrix;
 uniform vec4 uBounds;
 uniform vec3 uFlags;
 uniform vec4 uStroke,uWake;
 varying vec3 vP,vLocal,vN,vWorldN;
 varying vec2 vTex;
 varying vec4 vTint;
 float sat(float u){return clamp(u,0.,1.);}
 float joints(vec2 p,float gap){
  vec2 delta=max(fwidth(p),vec2(.0001));
  vec2 tile=abs(fract(p+.5)-.5);
  vec2 grid=1.-smoothstep(vec2(gap)-.5*delta,vec2(gap)+.5*delta,tile);
  return max(grid.x,grid.y)*(1.-smoothstep(.13,.75,max(delta.x,delta.y)));
 }
 float noise(vec2 p){return texture2D(uNoise,p/256.).r;}
 void main(){
  #ifdef MIRRORED
   if(vP.y<uReflectLevel+.069)discard;
  #endif
  vec3 eye=cameraPosition-vP;
  float dist=length(eye);eye/=max(.001,dist);
  vec3 n=normalize(vN)*(gl_FrontFacing?1.:-1.);
  vec3 nWorld=normalize(vWorldN)*(gl_FrontFacing?1.:-1.);
  float fres=pow(1.-abs(dot(nWorld,eye)),3.);
  vec3 base=vTint.rgb;
  int k=int(vTint.w+.5);
  vec2 uv=abs(n.y)>.55?vLocal.xz:vec2(abs(n.z)>.53?vLocal.x:vLocal.z,vLocal.y);
  vec3 lm=texture2D(uOcclusion,vec2(vLocal.x,-vLocal.z)/uBounds.zw+.5).rgb;
  float above=abs(vLocal.y);
  float ao=mix(lm.r,1.,smoothstep(.01,1.34,above));
  float stripe=0.,gloss=.027,mirror=0.;
  float diffuse=.775+.136*n.y;
  vec2 sides=uBounds.xy-abs(vLocal.xz);
  float wall=min(sides.x,sides.y);
  float voidLight=1.-smoothstep(4.,15.,abs(vLocal.x));
  float court=uFlags.x*voidLight*(1.-smoothstep(34.,43.,abs(vLocal.z)));
  float day=uDay*(1.-uCloud*.35)*uFlags.y;
  float windowLight=max(court,1.-smoothstep(-2.,13.,wall));
  float lightSpot=lm.g;
  float lightBounce=mix(.865,1.01,day);
  float sunHit=0.;
  if(day>.04&&uSun.y>0.){
   vec3 toSun=uSun/max(.16,uSun.y);
   vec2 throughRoof=vLocal.xz+toSun.xz*(29.42-vP.y);
   float slit=abs(fract(throughRoof.y/3.85+.5)-.5);
   float skySpan=1.-smoothstep(9.,14.,abs(throughRoof.x));
   float shade=smoothstep(.056,.115,slit)*skySpan;
   float atrium=court*shade*(1.-smoothstep(38.,48.,abs(throughRoof.y)));
   float windows=(1.-smoothstep(1.,8.,wall))*smoothstep(.02,.11,abs(fract((uv.x+uv.y*.32)/2.52)-.5));
   sunHit=max(atrium,.75*windows)*sat(dot(nWorld,uSun)+.063)*day*(1.-.8*uCloud);
  }
  float grain=noise(uv*42.)-.5;
  vec3 shine=vec3(0.);
  #ifdef GLAZED
   vec3 glass=vec3(.52,.68,.74)*(.68+.29*day)+vec3(.21)*fres;
   float shimmer=.36*pow(sat(dot(reflect(-eye,nWorld),uSun)),29.);
   gl_FragColor=vec4(glass+shimmer,(.107+.39*fres)*(.67+.33*day));return;
  #endif
  #ifdef PRINTED
   vec4 paper=texture2D(uPaper,vTex);
   if(paper.a<.18)discard;
   gl_FragColor=vec4(paper.rgb*(k==15?1.16:.867+.119*day)+sunHit*vec3(.173,.148,.112),1.);
   return;
  #endif
  #ifdef FOLIAGE
  if(k==17){
   vec4 blade=texture2D(uLeaves,vTex*vec2(.467,.461)+vec2(.015,.521));
   if(blade.a<.396)discard;
   base*=.441+blade.g*.795;
   diffuse=.982;gloss=.008;
  }else
  #endif
  if(k==1){
   vec3 wood=texture2D(woodMap,vec2(uv.x*.34,uv.y*.33)).rgb;
   base*=1.+.75*(wood-vec3(.514,.388,.274));
   base*=1.+.042*(noise(vec2(uv.x*66.,uv.y*2.21))-.5);
   gloss=.121;
  }else if(k==2||k==3||k==13){
   float rate=k==13?.51:k==2?.969:.64;
   vec3 pavement=texture2D(pavingMap,uv*.39).rgb;
   float nature=noise(uv*2.66)*.081+grain*.093;
   base*=.925+nature+(pavement.r-.388)*.106;
   base*=1.-.103*joints(uv*rate,.0026);
   gloss=k==3?.61:.16;
   mirror=k==3?.46:k==2?.089:.044;
  }else if(k==4){
   base*=.981+.035*grain+.046*noise(uv*1.84);
   base*=1.-.111*joints(uv*vec2(.56,.315),.002);
   gloss=.064;
  }else if(k==5){
   gl_FragColor=vec4(min(vec3(1.),base*1.12+vec3(.076)),1.);return;
  }else if(k==6){
   base*=.916+.13*noise(uv*170.)+.039*noise(uv*1.7);
   gloss=.036;
  }else if(k==7){
   float brushed=sin(uv.x*146.71)*.021*(1.-smoothstep(7.,17.,dist));
   vec3 e=reflect(-eye,nWorld);
   base=base*(.814+brushed+.24*abs(e.y)+.12*sin(e.z*26.));
   shine+=vec3(.266,.272,.282)*pow(abs(e.y),2.)+.19*fres;
   gloss=.67;
  }else if(k==8){
   if(abs(n.z)>.52||abs(n.x)>.52){
    vec2 bookUv=vec2((abs(n.z)>.5?vLocal.x:vLocal.z)*.204+vTint.r*3.24,vTex.y);
    base=texture2D(uBooks,bookUv).rgb;
    base*=.76+.23*smoothstep(0.,.036,vTex.y);
   }
   gloss=.033;
  }else if(k==9){
   vec2 rope=fract(uv*vec2(1.42,13.3));
   base*=mix(.55,1.02,smoothstep(.1,.28,rope.y))*mix(1.,.91,smoothstep(.72,.931,rope.y));
   base*=.92+.08*noise(uv*7.2);
  }else if(k==10){
   vec3 grass=texture2D(grassMap,uv*.46).rgb;
   base*=.611+.91*grass;gloss=.026;
  }else if(k==11){
   float splits=abs(fract(uv.x*9.5)-.5);
   base*=.86+.16*smoothstep(.08,.17,splits);
   base*=.95+.087*noise(uv*vec2(.83,37.));
  }else if(k==12){
   vec2 v=uv*.85;
   float caustic=.5+.5*sin(4.5*v.y+3.1*noise(v*2.5-uTime*.6)+sin(v.x*5.+uTime));
   base=base*(.74+.23*caustic+.18*noise(v*.75+uTime*.7));
   base*=1.-.11*joints(uv*3.3,.013);
   if(uStroke.x>.1){
    float d0=distance(vP.xz,uWake.xy);
    float foam=sin(21.*d0-6.*uTime)*exp(-1.31*d0);
    base+=vec3(.7)*(.176+.124*uStroke.y)*foam;
   }
   gloss=.34;mirror=.34;
   uv+=.02*noise(v+uTime);
  }else if(k==14){
   base*=1.+grain*.048;
   gloss=.42;
  }else{
   base*=1.+.02*grain;
  }
  float edge=1.-.216*(1.-smoothstep(-.5,1.65,wall))*(1.-smoothstep(.03,1.75,above));
  float falloff=.768+.24*smoothstep(-.15,1.38,above)+.184*max(0.,n.y);
  vec3 fill=mix(vec3(.968,.889,.765),vec3(.985,.972,.958),day*(.67+.32*windowLight));
  vec3 lamp=vec3(1.,.84,.59)*lightSpot*(.437-.264*day);
  vec3 indirect=fill*diffuse*lightBounce*falloff*edge*mix(.82,1.,ao)+lamp;
  indirect+=vec3(.86,.923,1.)*windowLight*day*.146;
  indirect+=vec3(.149,.168,.288)*uFlash*windowLight;
  vec3 col=base*(indirect+uSunColor*sunHit*.71)*mix(.43,1.,ao);
  vec3 env=reflect(-eye,nWorld);
  float strip=pow(1.-abs(sin(1.13*env.z+.18)),14.);
  col+=gloss*(.32*vec3(1.,.88,.77)*strip+.21*vec3(.75,.82,.92)*fres);
  col+=shine;
  #ifndef MIRRORED
  if(mirror>.001&&uReflectFloor>.5&&uFloorMirror<.5&&abs(vP.y-uReflectLevel)<.061&&n.y>.9){
   vec4 view=uFloorMatrix*vec4(vP,1.);
   vec2 xy=.5+.5*view.xy/max(view.w,.001);
   xy+=k==12?.012*vec2(cos(uv.x+uTime),sin(uv.y+uTime)):vec2(.001*grain);
   vec2 blur=vec2(.00115,.0019);
   vec3 refl=texture2D(uFloorImage,clamp(xy,.002,.998)).rgb*.42;
   refl+=.145*(texture2D(uFloorImage,xy+blur).rgb+texture2D(uFloorImage,xy-blur).rgb
     +texture2D(uFloorImage,xy+vec2(blur.x,-blur.y)).rgb+texture2D(uFloorImage,xy-vec2(blur.x,-blur.y)).rgb);
   col=mix(col,refl,sat(mirror*(.42+.58*fres)*ao));
  }
  #endif
  float haze=.082*smoothstep(10.,95.,dist);
  gl_FragColor=vec4(mix(col,vec3(.873,.861,.832),haze),1.);
 }
`

