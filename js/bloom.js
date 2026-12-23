'use strict';
/* 泛光（Bloom）：把畫面中特別亮的地方（火把、岩漿、法術、太陽、發光方塊、月光下的雪……）抽出來模糊後疊回去，
   讓光源周圍有柔和的光暈；同一道後製也負責調色、水下畫面波動、受擊時的紅藍色散，岩漿與火焰上方的熱浪扭曲，高速移動時的動態模糊、讓材質更清晰的銳化、下雨時鏡頭上的水珠、寒冷地帶的鏡頭結霜、秘境裡飄動的散景光斑、異界的全畫面熱浪與偏紅調色、面對強光時被照亮的鏡頭髒污，還有從太陽（夜晚是月亮）放射出的光束（被地形擋住時會出現一道道陰影）（偵測畫面下方的橘紅高溫像素）。夜晚與秘境的光暈較強。設定中可以關閉；省電畫質時自動停用 */
let bloomOn=localStorage.getItem('bloom')!==null?localStorage.getItem('bloom')==='1':!matchMedia('(pointer:coarse)').matches;
const blm={rtS:null,rtA:null,rtB:null,w:0,h:0,v:new THREE.Vector2(),str:0};
const blCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),blScene=new THREE.Scene(),blQuad=new THREE.Mesh(new THREE.PlaneGeometry(2,2));blQuad.frustumCulled=false;blScene.add(blQuad);
const BL_VS='varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}';
const blBright=new THREE.ShaderMaterial({uniforms:{tD:{value:null},uThr:{value:.8}},vertexShader:BL_VS,depthTest:false,depthWrite:false,
  fragmentShader:'uniform sampler2D tD;uniform float uThr;varying vec2 vU;void main(){vec3 c=texture2D(tD,vU).rgb;float l=dot(c,vec3(.2126,.7152,.0722));float w=smoothstep(uThr,uThr+.15,l);gl_FragColor=vec4(c*w,1.);}'});
const blBlur=new THREE.ShaderMaterial({uniforms:{tD:{value:null},uDir:{value:new THREE.Vector2()}},vertexShader:BL_VS,depthTest:false,depthWrite:false,
  fragmentShader:'uniform sampler2D tD;uniform vec2 uDir;varying vec2 vU;void main(){vec3 s=texture2D(tD,vU).rgb*.2270;s+=(texture2D(tD,vU+uDir*1.3846).rgb+texture2D(tD,vU-uDir*1.3846).rgb)*.3162;s+=(texture2D(tD,vU+uDir*3.2308).rgb+texture2D(tD,vU-uDir*3.2308).rgb)*.0703;gl_FragColor=vec4(s,1.);}'});
// 合成時順便做電影調色：飽和度、S 曲線對比、色溫偏移（日落偏暖、夜晚偏藍、秘境偏紫、地底略灰）
const blComp=new THREE.ShaderMaterial({uniforms:{tS:{value:null},tB:{value:null},tR:{value:null},uRay:{value:0},uRayC:{value:new THREE.Vector3(1,.9,.7)},uStr:{value:.5},uSat:{value:1.08},uCon:{value:.12},uTint:{value:new THREE.Vector3(1,1,1)},uT:{value:0},uW:{value:0},uCA:{value:0},uF:{value:0},uMB:{value:0},uRn:{value:0},uFr:{value:0},uBk:{value:0},uHg:{value:0},uLd:{value:.6},uBl:{value:0},uWa:{value:0},uFl:{value:0},uCs:{value:0},uLf:{value:0},uSwK:{value:0},uSwT:{value:0},uSwP:{value:new THREE.Vector2(.5,.5)},uFlP:{value:new THREE.Vector2(.5,.5)},uWg:{value:new THREE.Color(0)},uSh:{value:.3},uPx:{value:new THREE.Vector2()}},vertexShader:BL_VS,depthTest:false,depthWrite:false,
  fragmentShader:'uniform sampler2D tS;uniform sampler2D tB;uniform sampler2D tR;uniform float uRay;uniform vec3 uRayC;uniform float uStr;uniform float uSat;uniform float uCon;uniform vec3 uTint;uniform float uT;uniform float uW;uniform float uCA;uniform float uF;uniform float uMB;uniform float uRn;uniform float uFr;uniform float uBk;uniform float uHg;uniform float uLd;uniform float uBl;uniform float uWa;uniform float uFl;uniform float uCs;uniform float uLf;uniform float uSwK;uniform float uSwT;uniform vec2 uSwP;uniform vec2 uFlP;uniform vec3 uWg;uniform float uSh;uniform vec2 uPx;varying vec2 vU;void main(){vec2 uv=vU;'
   +'if(uSwK>0.){vec2 a=vec2(uPx.y/uPx.x,1.);vec2 dv=(vU-uSwP)/a;float d=length(dv);float r=uSwT*.9;float w=exp(-pow((d-r)*14.,2.));uv-=normalize(dv+1e-5)*a*w*uSwK*.025;}'
   +'if(uW>0.){uv+=vec2(sin(vU.y*24.+uT*2.1),cos(vU.x*19.+uT*1.7))*.0035*uW;uv=clamp(uv,.001,.999);}'
   +'float heat=0.;for(int i=1;i<=3;i++){vec3 h=texture2D(tS,vU-vec2(0.,.018*float(i))).rgb;heat+=clamp((h.r-.65)*4.,0.,1.)*clamp((h.r-h.b-.45)*4.,0.,1.)*clamp((.7-h.g)*4.,0.,1.);}heat=min(1.,heat*.5+uHg*(.35+.25*sin(vU.y*6.+uT*.7)));if(heat>.01){uv+=vec2(sin(vU.y*90.+uT*7.)+sin(vU.y*53.-uT*5.),cos(vU.x*70.+uT*6.))*.0011*heat;}'
   +'float dA=0.;if(uRn>0.){vec2 g=vec2(13.,7.5);for(int k=0;k<2;k++){vec2 q=vU*g*(1.+float(k)*.6)+float(k)*3.7;vec2 ci=floor(q);float h=fract(sin(dot(ci,vec2(127.1,311.7)))*43758.5);float ph=fract(uT*(.18+h*.2)+h*7.);vec2 ce=vec2(.3+.4*fract(h*13.),.75-ph*.25-.2*fract(h*29.));vec2 r=fract(q)-ce;r.x*=1.3;float rad=.16+.1*fract(h*5.);float dd=length(r);float on=step(h,uRn*.4)*smoothstep(rad,rad*.7,dd)*(1.-smoothstep(.75,1.,ph));uv-=r/g*on*2.4;dA=max(dA,on*(.5+.5*smoothstep(rad*.4,rad*.9,dd)));}uv=clamp(uv,.001,.999);}'
   +'vec3 c=texture2D(tS,uv).rgb;c=c*(1.+dA*.18)+dA*.04;if(uCA>0.){vec2 o=(uv-.5)*uCA*.018;c.r=texture2D(tS,uv+o).r;c.b=texture2D(tS,uv-o).b;}if(uSh>0.&&uMB<.01){vec3 n=texture2D(tS,uv+vec2(uPx.x,0.)).rgb+texture2D(tS,uv-vec2(uPx.x,0.)).rgb+texture2D(tS,uv+vec2(0.,uPx.y)).rgb+texture2D(tS,uv-vec2(0.,uPx.y)).rgb;c=max(c+(c-n*.25)*uSh,0.);}if(uMB>0.){vec2 dv=(uv-.5)*uMB*.035;vec3 acc=c;for(int i=1;i<7;i++)acc+=texture2D(tS,uv-dv*float(i)/6.).rgb;c=acc/7.;}if(uBl>0.){vec3 acc=c;float tw=1.;for(int i=0;i<12;i++){float a=float(i)*2.39996;float r=(1.+float(i))*.55;acc+=texture2D(tS,uv+vec2(cos(a),sin(a))*r*uPx*uBl*3.).rgb;tw+=1.;}c=acc/tw*(1.-.12*uBl);}vec3 b=texture2D(tB,uv).rgb;c=c+b*uStr*(1.-c*.5);if(uLd>0.){vec2 a=vec2(uPx.y/uPx.x,1.);float dirt=0.;for(int k=0;k<3;k++){vec2 q=vU*a*(2.5+float(k)*2.3)+float(k)*5.1;vec2 ci=floor(q);float h=fract(sin(dot(ci,vec2(41.3,289.1)))*43758.5);vec2 ce=vec2(.25+.5*fract(h*17.),.25+.5*fract(h*59.));float r=.18+.22*fract(h*31.);dirt+=smoothstep(r,0.,length(fract(q)-ce))*(.4+.6*fract(h*7.))*step(.6,h);}vec3 big=texture2D(tB,vec2(.5)).rgb*.5+texture2D(tB,uv).rgb;c+=big*dirt*uLd*.9;}if(uRay>0.)c+=texture2D(tR,uv).rgb*uRayC*uRay*(1.-c*.6);'
   +'if(uBk>0.){vec2 a=vec2(uPx.y/uPx.x,1.);for(int k=0;k<2;k++){float sc=4.+float(k)*3.;vec2 q=vU*a*sc+vec2(sin(uT*.07+float(k))*.5,-uT*(.025+float(k)*.015));vec2 ci=floor(q);float h=fract(sin(dot(ci+float(k)*17.,vec2(127.1,311.7)))*43758.5);if(h<.3){vec2 ce=vec2(.2+.6*fract(h*37.),.2+.6*fract(h*91.));float r=.12+.1*fract(h*53.);float dd=length(fract(q)-ce);float bk=smoothstep(r,r*.82,dd)*(.55+.45*sin(uT*.8+h*40.));vec3 bc=mix(vec3(.75,.45,1.),vec3(.4,.9,1.),fract(h*7.));c+=bc*bk*uBk*(.18-float(k)*.06);}}}if(uFr>0.){vec2 e=vU-.5;e.x*=1.4;float m=smoothstep(.42,.78,length(e));vec2 q=vU*vec2(170.,115.);vec2 i=floor(q);float n=fract(sin(dot(i,vec2(12.9898,78.233)))*43758.5)*.6+fract(sin(dot(floor(q*.31),vec2(39.3,11.7)))*24634.6)*.4;float fr=smoothstep(.35,.75,n+m*.9-.55)*m*uFr;c=mix(c,vec3(.86,.94,1.),fr*.65);}float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,uSat);c*=uTint;c=clamp(c,0.,1.);c=mix(c,c*c*(3.-2.*c),uCon);'
   +'if(uLf>0.){c=c*(1.+uLf*1.3)+vec3(.55,.65,1.)*uLf*.18;}'
   +'if(uCs>0.){vec2 q=vU*vec2(uPx.y/uPx.x,1.)*7.;float w=0.;for(int k=0;k<3;k++){float fk=float(k);vec2 o=vec2(uT*(.13+fk*.05),uT*(.09-fk*.04));w+=abs(sin(q.x*(1.+fk*.6)+sin(q.y*1.3+o.y*6.)+o.x*5.)*sin(q.y*(1.1+fk*.5)+sin(q.x*1.2+o.x*6.)+o.y*5.));}float cs=pow(clamp(1.-w/3.,0.,1.),4.)*(1.-vU.y*.5);c+=vec3(.55,.85,1.)*cs*uCs*.5;}'
   +'if(uFl>0.){vec2 a=vec2(uPx.y/uPx.x,1.);float lit=clamp(dot(texture2D(tB,uFlP).rgb,vec3(.33))*1.6,0.,1.);if(lit>.01){vec3 fl=vec3(0.);for(int k=0;k<5;k++){float t=k==0?-.55:k==1?-.2:k==2?.3:k==3?.62:-1.;float rr=k==0?.05:k==1?.025:k==2?.07:k==3?.035:.11;vec2 gp=.5+(uFlP-.5)*t;float dd=length((vU-gp)/a);float ring=smoothstep(rr,rr*.7,dd)*(k==4?smoothstep(rr*.6,rr,dd):.6+.4*dd/rr);vec3 tc=k==0?vec3(.4,.8,1.):k==1?vec3(1.,.6,.3):k==2?vec3(.5,1.,.6):k==3?vec3(.9,.5,1.):vec3(1.,.85,.6);fl+=tc*ring;}c+=fl*lit*uFl*.09;}}'
   +'if(uWa>0.){vec2 e=abs(vU-.5)*2.;float ed=pow(max(e.x,e.y),4.)*(.75+.25*sin(uT*2.5+vU.y*9.));c+=uWg*ed*uWa*.38;}'
   +'if(uF>.5){float g=dot(c,vec3(.299,.587,.114));vec2 d=vU-.5;float vg=1.-dot(d,d)*1.1;'
   +'if(uF<1.5)c=vec3(g)*vg;'
   +'else if(uF<2.5){c=vec3(g*1.07+.04,g*.92+.02,g*.72)*vg;c+=(fract(sin(dot(vU*913.,vec2(12.9898,78.233))+uT)*43758.5)-.5)*.05;}'
   +'else if(uF<3.5){c=mix(c,vec3(g),.25);c=vec3(c.r*.9,c.g*1.0,c.b*1.12);c=mix(c,c*c*(3.-2.*c),.5)*vg;}'
   +'else{c=c+b*.9+vec3(.06,.03,.08);c=mix(c,vec3(g),-.2);c=clamp(c,0.,1.);c=mix(c,vec3(1.,.9,.97),.08);}}'
   +'gl_FragColor=vec4(c,1.);}'});
const gdT=new THREE.Vector3(1,1,1),gdW=new THREE.Vector3(),GD_SET=new THREE.Vector3(1.06,.98,.9),GD_NIGHT=new THREE.Vector3(.92,.97,1.08),GD_MAG=new THREE.Vector3(1.03,.96,1.07),GD_CAVE=new THREE.Vector3(.98,.98,1),GD_NETH=new THREE.Vector3(1.1,.93,.82),GD_VOID=new THREE.Vector3(.9,.88,1.12);
let blHp=null,blCA=0,blW=0,blMB=0,blRn=0,blFr=0,blBk=0,blHg=0,blBl=0,blWa=0,blCs=0,blLf=0,blLfT=0,blSw={k:0,t:0,x:.5,y:.5},lensFx=localStorage.getItem('lensfx')!=='0';
let blSlowT=0,blAuto=localStorage.getItem('bloomAuto')!=='0';
function tickPostFx(dt){const u=blComp.uniforms;
  // 效能保護：遊玩中 FPS 連續 12 秒低於 20（且分頁在前景），自動關閉泛光並提示；手動再打開後就不再自動關
  if(blAuto&&ui===null&&started&&!document.hidden&&fps<20)blSlowT+=dt;else blSlowT=Math.max(0,blSlowT-dt*2);
  if(blSlowT>12){blSlowT=0;bloomOn=false;$('#bloomchk').checked=false;localStorage.setItem('bloom',0);toast('畫面較卡，已自動關閉「泛光與電影調色」，可在設定重新開啟');return}u.uT.value+=dt;if(blHp!==null&&P.hp<blHp&&!dead)blCA=Math.min(1,blCA+.6+(blHp-P.hp)*.08);blHp=P.hp;
  blCA=Math.max(0,blCA-dt*1.6);const lowHp=survival()&&P.hp<=4&&!dead?.25+.15*Math.sin(u.uT.value*5):0;u.uCA.value=Math.max(blCA,lowHp);
  blW+=((P.eyeWater||P.eyeLava?1:0)-blW)*Math.min(1,dt*4);u.uW.value=blW;
  // 高速移動（飛行、滑翔、掃帚、坐騎）時畫面邊緣出現放射狀動態模糊
  const sp=Math.hypot(P.v.x,P.v.y,P.v.z),mb=clamp((sp-12)/18,0,.8);blMB+=(mb-blMB)*Math.min(1,dt*5);u.uMB.value=blMB<.02?0:blMB;
  // 鏡頭雨滴：下雨且頭頂是露天時，鏡頭上會出現慢慢滑落、折射背景的水珠；躲進室內或水下就慢慢消失
  const open=!P.eyeWater&&groundAt(Math.floor(P.p.x),Math.floor(P.p.z))<=P.p.y+1.7&&!inNether(P.p.x)&&!snowy,rn=open?clamp(rainAmt*1.3,0,1):0;blRn+=(rn-blRn)*Math.min(1,dt*(rn>blRn?.8:.35));u.uRn.value=blRn<.02?0:blRn;
  // 鏡頭結霜：在寒冷地帶（針葉林、高山、冰刺）或高空中，畫面邊緣慢慢結出冰霜，下雪時更厚；離開後慢慢融化
  const cold=P.eyeWater||inNether(P.p.x)?0:Math.max(snowy?(rainAmt>.3?.9:.4):0,P.p.y>110?.4:0);blFr+=(cold-blFr)*Math.min(1,dt*(cold>blFr?.15:.4));u.uFr.value=blFr<.02?0:blFr;
  // 打開背包、箱子、設定等介面時，背景遊戲畫面柔和失焦並稍微變暗，讓介面更好閱讀（拍照模式除外）
  const bl=ui!==null&&!document.body.classList.contains('photo')?1:0;blBl+=(bl-blBl)*Math.min(1,dt*8);u.uBl.value=blBl<.02?0:blBl;
  // 手持法杖時，畫面邊緣浮現該法術顏色的微光，法力不足時熄滅（過載時更亮）
  {const it=inv[slot],sp=it&&SPELLS[it.id];const tw=sp&&ui===null&&!document.body.classList.contains('photo')?(P.mana>=(sp.cost||0)||creative?1:0)*(typeof ocArmed!=='undefined'&&ocArmed?2:1):0;
   blWa+=(tw-blWa)*Math.min(1,dt*3);u.uWa.value=blWa<.02?0:blWa;if(sp)u.uWg.value.setHex(sp.col)}
  // 白天潛水時，畫面上浮動著水面折射下來的焦散光紋，越接近水面越亮
  const cs=P.eyeWater&&!inNether(P.p.x)?clamp(daylight,0,1)*clamp(1-(SEA-camera.position.y)/14,0,1):0;blCs+=(cs-blCs)*Math.min(1,dt*2);u.uCs.value=blCs<.02?0:blCs;
  // 閃電：打雷瞬間整個畫面過曝閃白並快速閃爍兩下，越近越亮
  if(blLf>0){blLfT+=dt;blLf=Math.max(0,blLf-dt*2.6);u.uLf.value=blLf*(blLfT>.07&&blLfT<.13?.25:1)}else u.uLf.value=0;
  // 衝擊波：爆炸或元素反應時，從畫面上的爆點擴散出一圈空氣扭曲
  if(blSw.k>0){blSw.t+=dt;const k=blSw.k*Math.max(0,1-blSw.t/.55);u.uSwK.value=lensFx?k:0;u.uSwT.value=blSw.t;u.uSwP.value.set(blSw.x,blSw.y);if(k<=0)blSw.k=0}else u.uSwK.value=0;
  // 異界：整個畫面都有輕微的熱浪晃動
  const hg=inNether(P.p.x)&&lensFx?1:0;blHg+=(hg-blHg)*Math.min(1,dt*.8);u.uHg.value=blHg<.02?0:blHg;
  // 秘境散景：失焦的紫色與青色魔力光斑在畫面上緩緩往上飄（屬於氛圍效果，不受鏡頭特效開關影響）
  const bk=inMagic(P.p.x)&&!P.eyeWater?1:0;blBk+=(bk-blBk)*Math.min(1,dt*.5);u.uBk.value=blBk<.02?0:blBk;
  u.uLd.value=lensFx?.35:0;
  if(!lensFx){u.uCA.value=0;u.uW.value=0;u.uMB.value=0;u.uRn.value=0;u.uFr.value=0}}
function tickGrade(nightK,magic){const set=clamp(1-Math.abs(sunDir.y)/.3,0,1)*(sunDir.y>-.1?1:0),cave=P.p.y<SEA-12&&!inNether(P.p.x)&&!inVoid(P.p.x)?1:0,want=gdW.set(1,1,1),vd=inVoid(P.p.x)?1:0;
  // 虛空：偏冷紫、去飽和、對比拉高，營造空洞的終局氛圍
  want.lerp(GD_NIGHT,nightK*(1-set)).lerp(GD_SET,set*.9).lerp(GD_MAG,magic*.8).lerp(GD_CAVE,cave*.7*(1-(typeof nvK!=='undefined'?nvK:0))).lerp(GD_NETH,inNether(P.p.x)?1:0).lerp(GD_VOID,vd);gdT.lerp(want,.05);blComp.uniforms.uTint.value.copy(gdT);
  gdV+=(vd-gdV)*.05;blComp.uniforms.uSat.value=1.1-cave*.15-nightK*.06+magic*.05-gdV*.35;blComp.uniforms.uCon.value=.14-nightK*.05+gdV*.08}
let gdV=0;
// 太陽光束：把亮部朝太陽在螢幕上的位置做放射狀模糊（被山或樹擋住的地方自然就沒有光）
const blRays=new THREE.ShaderMaterial({uniforms:{tD:{value:null},uSun:{value:new THREE.Vector2(.5,.5)}},vertexShader:BL_VS,depthTest:false,depthWrite:false,
  fragmentShader:'uniform sampler2D tD;uniform vec2 uSun;varying vec2 vU;void main(){vec2 d=(vU-uSun)*(1./40.)*.95;vec2 uv=vU;float il=1.;vec3 s=vec3(0.);for(int i=0;i<40;i++){uv-=d;s+=texture2D(tD,uv).rgb*il;il*=.965;}gl_FragColor=vec4(s/40.,1.);}'});
const blSunV=new THREE.Vector3();
function blSize(){renderer.getDrawingBufferSize(blm.v);const w=blm.v.x|0,h=blm.v.y|0;if(w===blm.w&&h===blm.h&&blm.rtS)return;blm.w=w;blm.h=h;
  for(const k of['rtS','rtA','rtB','rtC'])if(blm[k])blm[k].dispose();
  const ms=gfxQ>=2&&renderer.capabilities.isWebGL2&&THREE.WebGLMultisampleRenderTarget;
  blm.rtS=ms?new THREE.WebGLMultisampleRenderTarget(w,h,{samples:4}):new THREE.WebGLRenderTarget(w,h);
  const q=Math.max(1,w>>2),r=Math.max(1,h>>2);blm.rtA=new THREE.WebGLRenderTarget(q,r);blm.rtB=new THREE.WebGLRenderTarget(q,r);blm.rtC=new THREE.WebGLRenderTarget(q,r)}
function blPass(m,to){blQuad.material=m;renderer.setRenderTarget(to);renderer.render(blScene,blCam)}
// 取代原本的 renderer.render(scene,camera)
// 顯示卡資源剛被收回、事件還沒送到的那一瞬間不能畫，不然 three.js 會出錯
function renderFrame(){if(renderer.getContext().isContextLost())return;if(!bloomOn||gfxQ===0){renderer.setRenderTarget(null);renderer.render(scene,camera);return}
  blSize();renderer.setRenderTarget(blm.rtS);renderer.render(scene,camera);
  // 白天門檻高、強度低，避免整片天空和雪地發白；夜晚與秘境的光源更明顯
  const nightK=1-clamp(daylight,0,1),magic=inMagic(P.p.x)?1:0;blBright.uniforms.uThr.value=.55+.38*(1-nightK)-magic*.05;
  blm.str+=(((.25+.6*nightK+magic*.15)*(P.eyeWater?.4:1))-blm.str)*.1;blComp.uniforms.uStr.value=blm.str;tickGrade(nightK,magic);tickPostFx(Math.min(.1,(performance.now()-(blm.last||performance.now()))/1000));blm.last=performance.now();
  blBright.uniforms.tD.value=blm.rtS.texture;blPass(blBright,blm.rtA);
  // 白天追太陽，夜晚改追月亮（月光光束偏藍、較弱）
  const isMoon=sunDir.y<-.05,lsg=isMoon?-1:1;blSunV.copy(camera.position).addScaledVector(sunDir,600*lsg).project(camera);const sx=blSunV.x*.5+.5,sy=blSunV.y*.5+.5,inV=blSunV.z<1&&sx>-.4&&sx<1.4&&sy>-.4&&sy<1.4;
  const rayK=inV&&!P.eyeWater&&!inNether(P.p.x)&&!inVoid(P.p.x)?clamp(sunDir.y*lsg*6,0,1)*(isMoon?.55:1)*(1-clamp(rainAmt*2,0,1))*clamp(1.6-Math.hypot(sx-.5,sy-.5)*1.4,0,1):0;
  blm.ray=(blm.ray||0)+(rayK-(blm.ray||0))*.15;blComp.uniforms.uRay.value=blm.ray*.9;
  // 鏡頭光暈鬼影：直視太陽時沿著「太陽—畫面中心」連線出現幾顆彩色光環，太陽被擋住就跟著消失（只有太陽，月光不產生）
  blComp.uniforms.uFl.value=!isMoon&&lensFx&&rayK>0?blm.ray:0;blComp.uniforms.uFlP.value.set(sx,sy);
  if(blm.ray>.01){blRays.uniforms.tD.value=blm.rtA.texture;blRays.uniforms.uSun.value.set(sx,sy);blPass(blRays,blm.rtC);blComp.uniforms.tR.value=blm.rtC.texture;
    const set=clamp(1-sunDir.y*3,0,1);if(isMoon)blComp.uniforms.uRayC.value.set(.62,.75,1);else blComp.uniforms.uRayC.value.set(1,.92-set*.25,.75-set*.4)}
  for(let i=0;i<2;i++){const s=1+i*1.5;blBlur.uniforms.tD.value=blm.rtA.texture;blBlur.uniforms.uDir.value.set(s/blm.rtA.width,0);blPass(blBlur,blm.rtB);
    blBlur.uniforms.tD.value=blm.rtB.texture;blBlur.uniforms.uDir.value.set(0,s/blm.rtA.height);blPass(blBlur,blm.rtA)}
  blComp.uniforms.uPx.value.set(1/blm.w,1/blm.h);blComp.uniforms.uSh.value=gfxQ>=3?.2:.32;blComp.uniforms.tS.value=blm.rtS.texture;blComp.uniforms.tB.value=blm.rtA.texture;blPass(blComp,null)}
// 設定選單加一個勾選框
{const h=$('#hdtex').closest('label'),l=document.createElement('label');l.className='chk';l.innerHTML='<span>泛光與電影調色</span><input type="checkbox" id="bloomchk">';h.after(l);
  const c=$('#bloomchk');c.checked=bloomOn;c.addEventListener('change',e=>{bloomOn=e.target.checked;localStorage.setItem('bloom',bloomOn?1:0);if(bloomOn){blAuto=false;localStorage.setItem('bloomAuto',0)}})}
// 鏡頭特效開關：雨滴、結霜、受擊色散、動態模糊、水下波動（容易暈的玩家可以關掉）
{const h=$('#bloomchk').closest('label'),l=document.createElement('label');l.className='chk';l.innerHTML='<span>鏡頭特效（雨滴、結霜、色散、動態模糊）</span><input type="checkbox" id="lensfxchk">';h.after(l);
  const c=$('#lensfxchk');c.checked=lensFx;c.addEventListener('change',e=>{lensFx=e.target.checked;localStorage.setItem('lensfx',lensFx?1:0)})}
// 拍照濾鏡：F4 依序切換「無、黑白、懷舊、冷調電影、夢幻」，會記住上次的選擇（需要開啟泛光與電影調色）
const PFILT=['無濾鏡','黑白','懷舊','冷調電影','夢幻'];let pFilt=+(localStorage.getItem('pfilt')||0)%PFILT.length;blComp.uniforms.uF.value=pFilt;
function nextFilter(){
  if(!bloomOn||gfxQ===0){toast('濾鏡需要在設定開啟「泛光與電影調色」');return}
  pFilt=(pFilt+1)%PFILT.length;blComp.uniforms.uF.value=pFilt;localStorage.setItem('pfilt',pFilt);toast('🎞️ 濾鏡：'+PFILT[pFilt])}
addEventListener('keydown',e=>{if(e.code!=='F4'||!started||(ui&&ui!=='menu'))return;e.preventDefault();nextFilter()});
// 閃電落下時觸發畫面閃白（距離越近越亮，水中不觸發）
addEventListener('load',()=>{const ol=lightning;lightning=function(tx,tz,own,...r){const v=ol(tx,tz,own,...r);
  if(bolt&&!P.eyeWater){const p=bolt.geometry.attributes.position,i=p.count-1;const d=Math.hypot(p.getX(i)-P.p.x,p.getZ(i)-P.p.z);blLf=Math.max(blLf,clamp(1.1-d/70,.25,1));blLfT=0}return v}});
// 衝擊波觸發：把世界座標投影到螢幕，在畫面內且不太遠時才觸發
const blSwV=new THREE.Vector3();
function shockwave(x,y,z,k){blSwV.set(x,y,z);const d=blSwV.distanceTo(camera.position);if(d>40)return;blSwV.project(camera);if(blSwV.z>1||Math.abs(blSwV.x)>1.2||Math.abs(blSwV.y)>1.2)return;
  blSw={k:k*Math.min(1,8/Math.max(d,4)),t:0,x:blSwV.x*.5+.5,y:blSwV.y*.5+.5}}
addEventListener('load',()=>{const oe=explode;explode=function(cx,cy,cz,r,...a){const v=oe(cx,cy,cz,r,...a);shockwave(cx+.5,cy+.5,cz+.5,Math.min(1.5,.6+r*.2));return v};
  const or=reactShow;reactShow=function(k,mb,...a){if(mb&&mb.p)shockwave(mb.p.x,mb.p.y+.8,mb.p.z,.8);return or(k,mb,...a)}});
