'use strict';
/* 場景：繪製器、天空、選取框、裂痕、碎屑、音效 */
const canvas=$('#c');
let gfxQ=+(localStorage.getItem('gfxQ')??1),hdTex=localStorage.getItem('hdTex')==='1';
// 有些顯示卡不接受指定的選項，失敗就用最基本的設定再試一次；還是不行就停止啟動並說明原因（見 boot.js）
const renderer=(()=>{if(typeof THREE==='undefined'){bootFail(true);throw new Error('three.js 沒有載入')}
  for(const o of[{antialias:gfxQ>=2,powerPreference:'high-performance'},{}])try{return new THREE.WebGLRenderer({canvas,...o})}catch(e){}
  bootFail();throw new Error('無法建立 WebGL')})();
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
const MAGICC=new THREE.Color();const scene=new THREE.Scene();scene.background=new THREE.Color(0x8fc8f5);scene.fog=new THREE.Fog(0x8fc8f5,60,120);
const camera=new THREE.PerspectiveCamera(75,1,.05,1200);camera.rotation.order='YXZ';
const hemi=new THREE.HemisphereLight(0xffffff,0x6b6050,.6),sunL=new THREE.DirectionalLight(0xffffff,.6);scene.add(hemi,sunL);
const sun=new THREE.Mesh(new THREE.PlaneGeometry(70,70),new THREE.MeshBasicMaterial({color:0xfff1b8,fog:false,transparent:true,depthWrite:false}));
const moon=new THREE.Mesh(new THREE.PlaneGeometry(44,44),new THREE.MeshBasicMaterial({color:0xdfe6f5,fog:false,transparent:true,depthWrite:false}));
scene.add(sun,moon);
const stars=(()=>{const r=rng(5),p=[];for(let i=0;i<1600;i++){let x=r()*2-1,y=r()*2-1,z=r()*2-1;const l=Math.hypot(x,y,z)||1;p.push(x/l*800,y/l*800,z/l*800)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  return new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:2,sizeAttenuation:false,transparent:true,fog:false,depthWrite:false}))})();
scene.add(stars);
const clouds=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),img=x.createImageData(64,64),r=rng(9),G=16,grid=Array.from({length:G*G},()=>r());
  const v=(i,j)=>grid[((j%G+G)%G)*G+((i%G+G)%G)];
  for(let y=0;y<64;y++)for(let xx=0;xx<64;xx++){const fx=xx/4,fy=y/4,i=Math.floor(fx),j=Math.floor(fy),u=fx-i,w=fy-j;
    const s=v(i,j)*(1-u)*(1-w)+v(i+1,j)*u*(1-w)+v(i,j+1)*(1-u)*w+v(i+1,j+1)*u*w,o=(y*64+xx)*4;
    img.data[o]=img.data[o+1]=img.data[o+2]=255;img.data[o+3]=s>.58?230:0}
  x.putImageData(img,0,0);const t=new THREE.CanvasTexture(c);t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1600/256,1600/256);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(1600,1600),new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:.85,depthWrite:false,side:THREE.DoubleSide}));
  m.rotation.x=-Math.PI/2;m.renderOrder=2;return m})();
scene.add(clouds);
const sel=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.004,1.004,1.004)),new THREE.LineBasicMaterial({color:0x000000,transparent:true,opacity:.6}));
sel.visible=false;scene.add(sel);
const crackTex=new THREE.CanvasTexture(crackCanvas);crackTex.magFilter=crackTex.minFilter=THREE.NearestFilter;crackTex.generateMipmaps=false;crackTex.repeat.set(1/8,1);
const crack=new THREE.Mesh(new THREE.BoxGeometry(1.006,1.006,1.006),new THREE.MeshBasicMaterial({map:crackTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));
crack.visible=false;scene.add(crack);
function setCrack(x,y,z,stage){if(stage<0){crack.visible=false;return}crack.visible=true;crack.position.set(x+.5,y+.5,z+.5);crackTex.offset.x=Math.min(7,stage)/8}

/* 碎屑粒子 */
const PN=160,parts=[],pim=new THREE.InstancedMesh(new THREE.BoxGeometry(.13,.13,.13),new THREE.MeshLambertMaterial({color:0xffffff}),PN);
pim.frustumCulled=false;const M4=new THREE.Matrix4(),ZERO=new THREE.Matrix4().makeScale(0,0,0);
for(let i=0;i<PN;i++){pim.setMatrixAt(i,ZERO);pim.setColorAt(i,new THREE.Color(1,1,1));parts.push({p:new THREE.Vector3(),v:new THREE.Vector3(),life:0})}
scene.add(pim);let pnext=0;
function burst(x,y,z,b,n=14,spread=1){const c=TCOL[FACES[b][1]];for(let i=0;i<n;i++){const q=parts[pnext],k=pnext;pnext=(pnext+1)%PN;
  q.p.set(x+.5+(Math.random()-.5)*.6*spread,y+.2+Math.random()*.6,z+.5+(Math.random()-.5)*.6*spread);q.v.set((Math.random()-.5)*4,Math.random()*4+1,(Math.random()-.5)*4);q.life=.5+Math.random()*.4;
  pim.setColorAt(k,c.clone().multiplyScalar(.75+Math.random()*.4))}pim.instanceColor.needsUpdate=true}
function stepParts(dt){for(let i=0;i<PN;i++){const q=parts[i];if(q.life<=0)continue;q.life-=dt;q.v.y-=20*dt;
  const nx=q.p.x+q.v.x*dt,ny=q.p.y+q.v.y*dt,nz=q.p.z+q.v.z*dt;
  if(SOLID[getBlock(Math.floor(nx),Math.floor(ny),Math.floor(nz))]){q.v.multiplyScalar(.3);q.v.y=0}else q.p.set(nx,ny,nz);
  const s=clamp(q.life*3,0,1);pim.setMatrixAt(i,q.life>0?M4.makeScale(s,s,s).setPosition(q.p):ZERO)}
  pim.instanceMatrix.needsUpdate=true}

/* 發光粒子（煙火）：不受日夜光線影響，往四面八方炸開、慢慢落下 */
const GN=360,gparts=[],gim=new THREE.InstancedMesh(new THREE.BoxGeometry(.16,.16,.16),new THREE.MeshBasicMaterial({color:0xffffff}),GN);
gim.frustumCulled=false;for(let i=0;i<GN;i++){gim.setMatrixAt(i,ZERO);gim.setColorAt(i,new THREE.Color(1,1,1));gparts.push({p:new THREE.Vector3(),v:new THREE.Vector3(),life:0,max:1})}
scene.add(gim);let gnext=0;
function glowBurst(x,y,z,col,n,speed){const c=new THREE.Color(col);for(let i=0;i<n;i++){const q=gparts[gnext],k=gnext;gnext=(gnext+1)%GN;
  const u=Math.random()*2-1,a=Math.random()*6.283,r=Math.sqrt(1-u*u),s=speed*(.75+Math.random()*.3);
  q.p.set(x,y,z);q.v.set(r*Math.cos(a)*s,u*s,r*Math.sin(a)*s);q.life=q.max=1.2+Math.random()*.6;gim.setColorAt(k,c.clone().multiplyScalar(.85+Math.random()*.3))}gim.instanceColor.needsUpdate=true}
function stepGlow(dt){let any=false;for(let i=0;i<GN;i++){const q=gparts[i];if(q.life<=0)continue;any=true;q.life-=dt;q.v.multiplyScalar(1-dt*1.8);q.v.y-=3*dt;q.p.addScaledVector(q.v,dt);
  const s=clamp(q.life/q.max*1.6,0,1)*(q.life%.2<.1||q.life>q.max*.5?1:.4);gim.setMatrixAt(i,q.life>0?M4.makeScale(s,s,s).setPosition(q.p):ZERO)}
  if(any||gim.userData.any)gim.instanceMatrix.needsUpdate=true;gim.userData.any=any}

/* ---------- 音效（即時合成） ---------- */
let ac=null;
function audioOn(){if(!ac){try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}else if(ac.state==='suspended')ac.resume().catch(()=>{})}
function noiseHit(len,freq,gain,pow){const n=ac.sampleRate*len|0,buf=ac.createBuffer(1,n,ac.sampleRate),d=buf.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,pow);
  const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=buf;f.type='lowpass';f.frequency.value=freq;g.gain.value=gain;s.connect(f).connect(g).connect(outNode());s.start()}
function tone(f0,f1,len,type,gain,delay=0){const t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+len);
  g.gain.setValueAtTime(gain,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(outNode());o.start(t);o.stop(t+len+.02)}
function snd(type){if(!ac)return;try{
  if(type==='break')noiseHit(.2,1100,.35,2.5);
  else if(type==='place')noiseHit(.09,520,.35,4);
  else if(type==='dig')noiseHit(.06,800,.18,3);
  else if(type==='hurt'){tone(220,110,.18,'square',.12);noiseHit(.1,600,.2,3)}
  else if(type==='eat'){for(let i=0;i<3;i++)setTimeout(()=>noiseHit(.07,1800,.25,2),i*110)}
  else if(type==='anvil'){tone(1250,1180,.35,'square',.05);tone(2480,2300,.25,'sine',.05)}
  else if(type==='levelup')snd('level');
  else if(type==='hit')noiseHit(.12,400,.3,3);
  else if(type==='step')noiseHit(.04,500,.12,4);
  else if(type==='jump')tone(300,520,.12,'triangle',.06);
  else if(type==='pop')tone(600+Math.random()*300,1300,.08,'sine',.12);
  else if(type==='craft'){tone(520,780,.07,'triangle',.12);tone(780,1040,.08,'triangle',.1,.07)}
  else if(type==='tool')tone(900,300,.25,'square',.08);
  else if(type==='bow'){noiseHit(.12,2400,.2,6);tone(300,180,.12,'triangle',.08)}
  else if(type==='splash')noiseHit(.35,900,.25,1.5);
  else if(type==='fizz'){noiseHit(.6,4200,.18,1.2);tone(1200,400,.3,'sine',.04)}
  else if(type==='xp')tone(900+Math.random()*500,1600,.09,'sine',.07);
  else if(type==='level'){tone(520,1040,.25,'triangle',.12);tone(780,1560,.3,'triangle',.08,.12)}
  else if(type==='boom'){noiseHit(1.4,700,1,1.4);noiseHit(.5,2400,.5,3);tone(90,30,1,'sine',.5)}
  else if(type==='jumpslime'){tone(220,480,.18,'sine',.12)}
  else if(type==='rocket'){noiseHit(.7,2600,.25,1.2);tone(300,900,.5,'sawtooth',.03)}
  else if(type==='glide'){noiseHit(.4,900,.18,1)}
  else if(type==='click'){tone(1400,900,.05,'square',.05)}
  else if(type==='fuse'){noiseHit(.6,4000,.12,.6)}
  else if(type==='portal'){tone(180,520,1.2,'sine',.08);tone(240,90,1.4,'triangle',.05,.2)}
  else if(type==='fire')noiseHit(.25,500,.2,2);
}catch(e){}}

/* ---------- 日夜 ---------- */
let time=.08,fast=false,thmDay=0;
const DAYC=new THREE.Color(0x8fc8f5),NIGHT=new THREE.Color(0x0a1028),DUSK=new THREE.Color(0xf09a68),WATERC=new THREE.Color(0x123a6b),WHITE=new THREE.Color(1,1,1),skyCol=new THREE.Color(),sunDir=new THREE.Vector3();
const NIGHTTINT=new THREE.Color(.55,.65,1),BLOODTINT=new THREE.Color(1,.42,.38);
const sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
let daylight=1;
const VOIDC=new THREE.Color(0x120a1c),LAVAC=new THREE.Color(0xc8400a),NETHERC=new THREE.Color(0x3a0c08),GRAYC=new THREE.Color(0x7a828e);
function sky(dt,eyeWater,eyeLava){
  time=(time+dt/DAY*(fast?30:1))%1;
  const th=time*Math.PI*2,e=Math.sin(th);sunDir.set(Math.cos(th),e,.3).normalize();
  const day=sm(-.12,.25,e)*(1-.82*(typeof eclipseAmt==='number'?eclipseAmt:0)),ss=Math.max(0,1-Math.abs(e)/.3);daylight=day;
  skyCol.copy(NIGHT).lerp(DAYC,day).lerp(DUSK,ss*.45);if(typeof bloodMoon!=='undefined'&&bloodMoon)skyCol.lerp(BLOODC,(1-day)*.7);
  const ra=typeof rainAmt==='number'?rainAmt:0,fl=typeof flash==='number'?flash:0;
  skyCol.lerp(GRAYC.clone().multiplyScalar(.25+.75*day),ra*.75);if(fl)skyCol.lerp(WHITE,fl*.8);
  const far=R*16*.92*(1-ra*.4);
  if(inVoid(P.p.x)&&!thmDay&&!eyeLava&&!eyeWater){scene.background.copy(VOIDC);scene.fog.color.copy(VOIDC);scene.fog.near=30;scene.fog.far=Math.min(far,140);
    hemi.intensity=.45;matO.uniforms.day.value=1.15;matO.uniforms.tint.value.setRGB(.86,.78,1);sun.visible=moon.visible=clouds.visible=false;stars.visible=true;return}
  if(typeof inMagic==='function'&&inMagic(P.p.x)&&!eyeLava&&!eyeWater){MAGICC.setRGB(.2+.16*day,.12+.14*day,.36+.24*day);if(typeof tideSky==='function')tideSky(MAGICC);scene.background.copy(MAGICC);scene.fog.color.copy(MAGICC);scene.fog.near=far*.4;scene.fog.far=far;
    hemi.intensity=.55;matO.uniforms.day.value=.75+.45*day;matO.uniforms.tint.value.setRGB(.9,.82,1.1);sun.visible=clouds.visible=false;moon.visible=stars.visible=true;return}
  if(inNether(P.p.x)&&!eyeLava&&!eyeWater){const nc=netherSky(dt);scene.background.copy(nc);scene.fog.color.copy(nc);scene.fog.near=6;scene.fog.far=Math.min(far,72);
    hemi.intensity=.5;matO.uniforms.day.value=1.7;matO.uniforms.tint.value.setRGB(nbTint[0],nbTint[1],nbTint[2]);sun.visible=moon.visible=stars.visible=clouds.visible=false;return}
  sun.visible=moon.visible=stars.visible=clouds.visible=true;
  if(eyeLava){scene.background.copy(LAVAC);scene.fog.color.copy(LAVAC);scene.fog.near=.2;scene.fog.far=2.5}
  else if(eyeWater){scene.background.copy(WATERC).multiplyScalar(.4+.6*day);scene.fog.color.copy(scene.background);const sb=inSub(),kh=ST.kheart;scene.fog.near=sb?4:1;scene.fog.far=sb?38:kh?32:20;if(sb||kh)scene.background.multiplyScalar(1.15),scene.fog.color.copy(scene.background)}
  else{scene.background.copy(skyCol);scene.fog.color.copy(skyCol);scene.fog.near=far*.45;scene.fog.far=far;if(typeof sandFog==='function')sandFog(day)}
  hemi.intensity=nightHemi()+(.82-nightHemi())*day;if(typeof nvK!=='undefined'&&nvK>0)hemi.intensity=Math.max(hemi.intensity,.8*nvK);hemi.color.copy(skyCol).lerp(WHITE,.5);
  matO.uniforms.day.value=(nightDay()+(1.05-nightDay())*day)*(1-ra*.32)+fl*.6;if(P.fx&&P.fx.night>0)matO.uniforms.day.value=Math.max(matO.uniforms.day.value,.95);matO.uniforms.tint.value.setRGB(1,1,1).lerp(DUSK,ss*.35).lerp(NIGHTTINT,1-day);if(bloodMoon)matO.uniforms.tint.value.lerp(BLOODTINT,(1-day)*.55);
  const night=sunDir.y<0;sunL.position.copy(sunDir).multiplyScalar(night?-1:1);sunL.intensity=night?.12:.65*day;sunL.color.set(night?0x9fb4ff:0xffffff);
  const c=camera.position;sun.position.copy(c).addScaledVector(sunDir,600);sun.lookAt(c);moon.position.copy(c).addScaledVector(sunDir,-600);moon.lookAt(c);
  stars.position.copy(c);stars.material.opacity=Math.max(0,1-day*1.4)*(1-ra);sun.material.opacity=moon.material.opacity=1-ra*.9;
  clouds.position.set(c.x,120,c.z);const ct=clouds.material.map;ct.offset.set((c.x+performance.now()/1000*1.5)/256,-c.z/256);clouds.material.color.setScalar((.3+.7*day)*(1-ra*.45));
  // 夜裡的雲和天空幾乎同色，太濃會把月亮遮暗又看不出原因，所以晚上變薄；下雨時照舊
  clouds.material.opacity=.85*Math.max(ra,.2+.8*day)}
function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
