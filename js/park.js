'use strict';
/* 遊樂設施：摩天輪、旋轉木馬、鞦韆。世界裡只存中央一個底座方塊，整座設施是畫出來的，位置由現在的時間算出來，連線的兩邊看到的角度會一樣。
   底座的 meta：0 面向南北、1 面向東西 */
const PKSIZE=['13 格寬、13 格高','7 格見方、6 格高','5 格寬、4 格高'],pkR=new Map(),PKFR=5,PKHUB=6.75,PKL=2.7,PKG=9.8/PKL;
let pkT=0,pkTune=0,pkNote=0,pkJump=null,pkClock=()=>Date.now()/1000;
/* 需要的空地：[左右, 高, 前後] */
const PKBOX=[[6,13,1],[3,5,3],[2,4,2]];
function pkRoom(b,x,y,z,m){const[a,h,d]=PKBOX[b-PKW],X=m&1?d:a,Z=m&1?a:d;for(let i=-X;i<=X;i++)for(let k=-Z;k<=Z;k++)for(let j=0;j<h;j++){const q=getBlock(x+i,y+j,z+k);if(q!==AIR&&!(j===0&&isPlant(q)&&!isPark(q)))return false}return true}
/* ---- 把很多小方塊併成一個網格，畫起來才輕 ---- */
function pkGeo(L){const p=[],n=[],c=[],col=new THREE.Color(),v=new THREE.Vector3();for(const[g0,color,x=0,y=0,z=0,rz=0,rx=0]of L){const g=g0.index?g0.toNonIndexed():g0,P0=g.attributes.position,N0=g.attributes.normal,M=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,0,rz)).setPosition(x,y,z);
    for(let i=0;i<P0.count;i+=3){let cx=0,cz=0;for(let k=0;k<3;k++){cx+=P0.getX(i+k);cz+=P0.getZ(i+k)}col.setHex(typeof color==='function'?color(cx/3,cz/3):color);for(let k=0;k<3;k++){v.fromBufferAttribute(P0,i+k).applyMatrix4(M);p.push(v.x,v.y,v.z);v.fromBufferAttribute(N0,i+k).transformDirection(M);n.push(v.x,v.y,v.z);c.push(col.r,col.g,col.b)}}
    if(g!==g0)g.dispose();g0.dispose()}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));G.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return G}
const pkB=(w,h,d,color,...r)=>[new THREE.BoxGeometry(w,h,d),color,...r],pkMat=new THREE.MeshLambertMaterial({vertexColors:true}),pkGlow=new THREE.MeshBasicMaterial({vertexColors:true});
const PKCOL=[0xe85050,0xf5a040,0xf7d458,0x78cc78,0x56c0c8,0x5a90e8,0xa078e0,0xf090b8];
const PKG0={},pkOnce=(k,f)=>PKG0[k]||(PKG0[k]=f()),pkM=(k,f,mat)=>new THREE.Mesh(pkOnce(k,()=>pkGeo(f())),mat||pkMat);
/* 坐在上面的客人：村民在附近時才有 */
const pkGuest=i=>pkM('g'+i%4,()=>{const c=[0x8a5a3a,0x4a6a9a,0x8a4a6a,0x4a8a5a][i%4];return[pkB(.4,.5,.26,c,0,.3,0),pkB(.34,.34,.34,0xd8a888,0,.72,0),pkB(.36,.1,.36,0x4a3222,0,.9,0),pkB(.08,.12,.08,0xc08868,0,.68,.2),pkB(.14,.14,.42,0x3a3a4a,-.1,.1,.25),pkB(.14,.14,.42,0x3a3a4a,.1,.1,.25)]});
function pkBuild(b){const g=new THREE.Group(),r={g,seats:[]};
  if(b===PKW){g.add(pkM('wb',()=>{const L=[pkB(3.2,.14,2.3,0x8a8a94,0,.07,0),pkB(.3,.3,2.1,0xd8d8e0,0,PKHUB,0)],a=Math.atan2(2.3,PKHUB),l=Math.hypot(2.3,PKHUB);for(const z of[-.95,.95])for(const s of[-1,1])L.push(pkB(.24,l,.18,0xf2ead8,s*1.15,PKHUB/2,z,s*a));for(const z of[-.95,.95])L.push(pkB(2.4,.14,.14,0xe85050,0,2.6,z));return L}));
    r.rot=new THREE.Group();r.rot.position.y=PKHUB;r.rot.add(pkM('wr',()=>{const L=[];for(let i=0;i<8;i++){const a=i*Math.PI/4,q=a+Math.PI/8;for(const z of[-.62,.62]){L.push(pkB(.1,PKFR,.08,0xd8d8e0,Math.sin(a)*PKFR/2,-Math.cos(a)*PKFR/2,z,a));L.push(pkB(1.6,.08,.08,0xb8b8c4,Math.sin(q)*2,-Math.cos(q)*2,z,q))}L.push(pkB(.1,.1,1.4,0x8a8a94,Math.sin(a)*PKFR,-Math.cos(a)*PKFR,0))}return L}));
    r.lamp=pkM('wm',()=>{const L=[];for(let i=0;i<8;i++){const q=i*Math.PI/4+Math.PI/8;for(const z of[-.62,.62])L.push(pkB(3.86,.18,.1,PKCOL[i],Math.sin(q)*4.62,-Math.cos(q)*4.62,z,q))}return L});r.rot.add(r.lamp);
    r.rot.add(pkM('wl',()=>{const L=[pkB(.6,.6,1.6,0xffe890)];for(let i=0;i<24;i++){const a=i*Math.PI/12;for(const z of[-.7,.7])L.push(pkB(.22,.22,.08,[0xfff0b0,0xffb0a0,0xa0e8ff][i%3],Math.sin(a)*4.72,-Math.cos(a)*4.72,z))}return L},pkGlow));g.add(r.rot);
    for(let i=0;i<8;i++){const c=pkM('wc'+i,()=>{const k=PKCOL[i];return[pkB(1.3,.1,1,0x6a4a30,0,-1.5,0),pkB(1.3,.4,.06,k,0,-1.25,.47),pkB(1.3,.4,.06,k,0,-1.25,-.47),pkB(.06,.4,1,k,.62,-1.25,0),pkB(.06,.4,1,k,-.62,-1.25,0),pkB(1.5,.1,1.15,k,0,-.04,0),pkB(1.1,.08,.8,0xf8f0e0,0,.05,0),pkB(.42,.28,.8,0x8a5a3a,-.36,-1.32,0),...[[-.6,-.45],[.6,-.45],[-.6,.45],[.6,.45]].map(([x,z])=>pkB(.06,1.4,.06,0xe0e0e8,x,-.75,z))]});g.add(c);r.seats.push(c)}}
  else if(b===PKC){g.add(pkM('cb',()=>[[new THREE.CylinderGeometry(3.4,3.5,.2,20),0x9a5a3a,0,.1,0]]));r.rot=new THREE.Group();
    r.rot.add(pkM('cr',()=>{const L=[[new THREE.CylinderGeometry(3.25,3.25,.1,20),(x,z)=>Math.floor((Math.atan2(z,x)+Math.PI)/Math.PI*10)%2?0xe8c890:0xd8a868,0,.24,0],[new THREE.CylinderGeometry(.55,.65,3.6,8),(x,z)=>Math.floor((Math.atan2(z,x)+Math.PI)/Math.PI*4)%2?0xf8ecd0:0xe07080,0,2.05,0],[new THREE.ConeGeometry(3.6,1.3,20),(x,z)=>Math.floor((Math.atan2(z,x)+Math.PI)/Math.PI*10+.01)%2?0xf8f0e0:0xe04858,0,4.5,0],pkB(.22,.4,.22,0xf7d458,0,5.3,0)];
      for(let i=0;i<6;i++){const a=i*Math.PI/3;L.push(pkB(.08,3.4,.08,0xf0c850,Math.cos(a)*2.4,1.95,Math.sin(a)*2.4))}return L}));
    r.lamp=pkM('cm',()=>[[new THREE.CylinderGeometry(3.6,3.6,.35,20),(x,z)=>Math.floor((Math.atan2(z,x)+Math.PI)/Math.PI*10)%2?0xf7d458:0xe04858,0,3.7,0]]);r.rot.add(r.lamp);
    r.rot.add(pkM('cl',()=>{const L=[];for(let i=0;i<20;i++){const a=i*Math.PI/10+.16;L.push(pkB(.2,.2,.2,i%2?0xfff0b0:0xffc0d8,Math.cos(a)*3.6,3.7,Math.sin(a)*3.6))}return L},pkGlow));g.add(r.rot);
    for(let i=0;i<6;i++){const a=i*Math.PI/3,h=pkM('ch'+i,()=>{const k=[0xf8f4ec,0x8a5a3a,0x9ad0f0,0xf4a8c4,0x3a3a44,0xf7d458][i],s=PKCOL[(i*3+1)%8];return[pkB(.4,.44,1,k,0,0,0),pkB(.26,.62,.28,k,0,.42,.52,0,.35),pkB(.24,.26,.5,k,0,.74,.76),pkB(.08,.56,.2,s,0,.5,.36,0,.35),pkB(.46,.1,.46,s,0,.26,-.04),pkB(.48,.3,.3,s,0,.05,-.04),pkB(.1,.5,.12,s,0,0,-.56,0,.3),pkB(.12,.5,.14,k,-.13,-.42,.36,0,-.6),pkB(.12,.5,.14,k,.13,-.42,.36,0,-.2),pkB(.12,.5,.14,k,-.13,-.42,-.38,0,.5),pkB(.12,.5,.14,k,.13,-.42,-.38,0,.15)]});h.position.set(Math.cos(a)*2.4,1,Math.sin(a)*2.4);h.rotation.y=-a;r.rot.add(h);r.seats.push(h)}}
  else{g.add(pkM('sb',()=>{const w=0x9a6a3c,L=[pkB(3.4,.18,.2,w,0,3.25,0)];for(const x of[-1.6,1.6])for(const s of[-1,1])L.push(pkB(.16,3.4,.16,w,x,1.62,s*.45,0,s*-.27));return L}));
    for(let i=0;i<2;i++){const s=pkM('ss'+i,()=>[pkB(.62,.09,.34,PKCOL[i*5],0,-PKL-.04,0),pkB(.04,PKL,.04,0xe0d0a0,-.27,-PKL/2,0),pkB(.04,PKL,.04,0xe0d0a0,.27,-PKL/2,0)]);s.position.set(i?.75:-.75,3.2,0);g.add(s);r.seats.push(s)}r.th=[.15,-.12];r.om=[0,0]}
  r.guests=r.seats.map((s,i)=>{const q=pkGuest(i);q.visible=false;if(b===PKW)q.position.set(-.3,-1.2,0),q.rotation.y=Math.PI/2;else if(b===PKC)q.position.y=.26;else q.position.y=-PKL;s.add(q);return q});scene.add(g);return r}
/* 座位面的位置（世界座標）和面朝的角度 */
function pkSeat(r,i){let x,y,z;if(r.b===PKW){const a=r.a+i*Math.PI/4;x=Math.sin(a)*PKFR;y=PKHUB-Math.cos(a)*PKFR-1.15;z=0}else if(r.b===PKC){const a=r.a+i*Math.PI/3;x=Math.cos(a)*2.4;y=1.3+pkBob(r,i);z=Math.sin(a)*2.4}else{x=i?.75:-.75;y=3.2-Math.cos(r.th[i])*PKL;z=Math.sin(r.th[i])*PKL}
  return r.m?[r.x+.5+z,r.y+y,r.z+.5-x]:[r.x+.5+x,r.y+y,r.z+.5+z]}
const pkBob=(r,i)=>Math.sin(r.a*4+i*2.1)*.22;
function pkDrop(k){const r=pkR.get(k);if(!r)return;scene.remove(r.g);pkR.delete(k)}
function pkScan(){const live=new Set();if(copGuest())rcScanNow();const day=daylight>.35&&!bloodMoon;for(let b=PKW;b<=PKS;b++)for(const[x,y,z]of rcL[b]){if(getBlock(x,y,z)!==b||Math.hypot(x-P.p.x,z-P.p.z)>80)continue;const k=MK(x,y,z),m=(meta.get(k)|0)&1;live.add(k);let r=pkR.get(k);if(r&&(r.b!==b||r.m!==m)){pkDrop(k);r=null}
    if(!r){r=pkBuild(b);Object.assign(r,{b,m,x,y,z,k,a:pkAng(b)});r.g.position.set(x+.5,y,z+.5);r.g.rotation.y=m?Math.PI/2:0;pkR.set(k,r)}
    if(r.lamp)r.lamp.material=daylight<.4?pkGlow:pkMat; // 晚上外圈會發亮
    const v=day?mobs.filter(q=>q.type==='villager'&&!q.dead&&Math.hypot(q.p.x-x,q.p.z-z)<40).length:0;r.guests.forEach((q,i)=>q.visible=v>0&&hash(x+i*7,ST.days||0,z)<Math.min(.6,v*.2))}
  for(const k of[...pkR.keys()])if(!live.has(k))pkDrop(k)}
const pkNow=()=>P.riding&&P.riding.park?P.riding:null;
const pkAng=b=>b===PKS?0:pkClock()/(b===PKW?36:13)*Math.PI*2%(Math.PI*2);
/* 坐上去；i<0 是自己挑：摩天輪挑最低的，其他挑最近的 */
function pkBoard(k,i){if(P.riding||dead||P.broom||P.drg)return false;if(!pkR.has(k)){rcScanNow();pkScan()}const r=pkR.get(k);if(!r)return false;if(i<0){let bd=1e9;r.seats.forEach((_,j)=>{const s=pkSeat(r,j),d=r.b===PKW?s[1]:Math.hypot(s[0]-P.p.x,s[2]-P.p.z);if(d<bd){bd=d;i=j}})}
  P.riding={park:k,i,b:r.b,px:r.x+.5,py:r.y-1,pz:r.z+.5,t:0};P.fly=false;P.fallY=null;P.v.set(0,0,0);const a=r.a+i*Math.PI/3,f=r.m?-Math.PI/2:0;P.yaw=r.b===PKC?Math.PI-a+(r.m?Math.PI/2:0):r.b===PKW?-Math.PI/2+(r.m?Math.PI/2:0):Math.PI+(r.m?Math.PI/2:0);P.pitch=-.05;
  if(r.b===PKS){r.om[i]=0}pkFix(r);snd('place');if(touchMode)touchUI();const S=ST.park||(ST.park={});if(!S[r.b-PKW]){S[r.b-PKW]=1;dirtySave=true}if(S[0]&&S[1]&&S[2])achieve('park');
  toast(r.b===PKS?(touchMode?'搖桿往前推會越盪越高，按跳躍跳下去':'按住往前會越盪越高，跳躍跳下去'):touchMode?'坐好了，按跳躍下來':'坐好了，跳躍下來');return true}
function pkFix(r){const s=pkSeat(r,P.riding.i);P.p.set(s[0],s[1]-.95,s[2]);P.v.set(0,0,0);P.fallY=null}
/* 眼睛看著哪個座位；給準星和手指點選用 */
function pkAim(max){if(P.riding||!pkR.size)return null;const o=camera.position,d=camera.getWorldDirection(new THREE.Vector3());let best=null;for(const r of pkR.values()){if(Math.hypot(r.x-o.x,r.z-o.z)>12)continue;r.seats.forEach((_,i)=>{const s=pkSeat(r,i),x=s[0]-o.x,y=s[1]+.25-o.y,z=s[2]-o.z,t=x*d.x+y*d.y+z*d.z;if(t<.3||t>max)return;if(Math.hypot(x-d.x*t,y-d.y*t,z-d.z*t)<.75&&(!best||t<best.t))best={k:r.k,i,t}})}
  if(best){const h=ray(best.t);if(h&&!isPark(h.b)&&h.t<best.t-.6)return null}return best}
const PKSONG=[0,7,12,7,4,7,12,7,5,9,12,9,5,9,14,9,7,11,14,11,7,11,17,11,12,7,4,7,0,-99,0,-99];
function tickPark(dt){pkT-=dt;if(pkT<=0&&ready){pkT=1;pkScan()}const c=pkClock();
  for(const r of pkR.values()){const old=r.a;if(r.b===PKW){r.a=pkAng(PKW);r.rot.rotation.z=r.a;r.seats.forEach((s,i)=>{const a=r.a+i*Math.PI/4;s.position.set(Math.sin(a)*PKFR,PKHUB-Math.cos(a)*PKFR,0);s.rotation.z=Math.sin(c*1.3+i)*.04})}
    else if(r.b===PKC){r.a=pkAng(PKC);r.rot.rotation.y=-r.a;r.seats.forEach((s,i)=>s.position.y=1+pkBob(r,i))}
    else for(let i=0;i<2;i++)pkSwing(r,i,dt);
    r.da=((r.a-old+Math.PI*3)%(Math.PI*2))-Math.PI}
  const q=pkNow();if(q){const r=pkR.get(q.park);if(dead){P.riding=null}else if(!r||getBlock(r.x,r.y,r.z)!==r.b)dismount();else{q.t+=dt;pkFix(r);r.guests[q.i].visible=false;
      if(r.b===PKC){if(q.t>dt*1.5&&Math.abs(r.da)<.5)P.yaw-=r.da;pkNote-=dt;if(pkNote<=0){pkNote=.24;const n=PKSONG[pkTune++%PKSONG.length];if(n>-50&&ac)try{const f=392*Math.pow(2,n/12);tone(f,f,.4,'triangle',.05);tone(f*2,f*2,.2,'sine',.02)}catch(e){}}}
      if(r.b===PKW&&P.p.y>r.y+PKHUB+PKFR-2.2)achieve('wheeltop')}}
  // 從鞦韆跳出去，落地時算距離
  if(pkJump){pkJump.t+=dt;if(P.riding||P.fly||P.water||dead||pkJump.t>6)pkJump=null;else if(!P.ground&&!P.gliding){/* 空中不要被一般的移動拖慢 */P.v.x=pkJump.v.x;P.v.z=pkJump.v.z}else if(P.ground&&pkJump.t>.15){const d=Math.hypot(P.p.x-pkJump.x,P.p.z-pkJump.z);pkJump=null;if(d>=2){const S=ST.park||(ST.park={}),best=d>(S.j||0);if(best)S.j=Math.round(d*10)/10;toast('跳了 '+d.toFixed(1)+' 格'+(best?'，新紀錄！':'，最遠 '+S.j+' 格'),best);if(d>=7)achieve('swingjump');dirtySave=true}}}}
function pkSwing(r,i,dt){const me=P.riding&&P.riding.park===r.k&&P.riding.i===i,fw=me?(keys.KeyW?1:0)-(keys.KeyS?1:0)-joy.y:0,n=Math.max(1,Math.ceil(dt/.02)),h=dt/n;for(let k=0;k<n;k++){const E=.5*r.om[i]**2+PKG*(1-Math.cos(r.th[i])),lim=PKG*(1-Math.cos(Math.abs(fw)>.2?1.25:me||r.guests[i].visible?.35:.07));
    r.om[i]+=-PKG*Math.sin(r.th[i])*h;if(E<lim)r.om[i]+=(r.om[i]<0?-1:1)*(Math.abs(fw)>.2?.8:.2)*h;else r.om[i]*=1-.12*h;r.th[i]+=r.om[i]*h}r.seats[i].rotation.x=-r.th[i]}
{const t=tickFurn;tickFurn=function(dt){t(dt);tickPark(dt)};const f=furnLights;furnLights=function(){f();for(const r of pkR.values())if(r.b!==PKS&&Math.hypot(r.x-P.p.x,r.z-P.p.z)<60)dlAdd(r.x+.5,r.y+(r.b===PKW?PKHUB:3),r.z+.5,r.b===PKW?0xffd0a0:0xffc8b0,r.b===PKW?15:11,.9)}}
addEventListener('load',()=>{
  const dm=dismount;dismount=function(...a){const q=pkNow(),r=q&&pkR.get(q.park);if(q&&r&&q.b===PKS){const s=pkSeat(r,q.i),w=r.om[q.i],t=r.th[q.i];q.px=s[0];q.py=s[1]-.95;q.pz=s[2];dm(...a);if(Math.abs(w)>1){const vz=w*PKL*Math.cos(t)*2.3,vy=Math.max(0,w*PKL*Math.sin(t))+7.5;P.v.set(r.m?vz:0,vy,r.m?0:vz);P.ground=false;P.windS=1;pkJump={x:P.p.x,z:P.p.z,t:0,v:P.v.clone()};snd('glide')}return}return dm(...a)};
  const ua=useAction;useAction=function(...a){if(!dead&&!P.riding){const q=pkAim(reach());if(q&&pkBoard(q.k,q.i)){swing();return}}return ua(...a)};
  const ta=tapAt;tapAt=function(x,y){if(!dead&&!P.riding&&pkR.size){const q=withDir(screenDir(x,y),()=>pkAim(reach()));if(q&&pkBoard(q.k,q.i))return}return ta(x,y)};
  // 坐在高處時存檔，要存成地面的位置，下次進來才不會從半空掉下去
  const sv=save;save=function(...a){const q=pkNow();if(!q)return sv(...a);const o=P.p.clone();P.p.set(q.px,q.py+1.02,q.pz);try{return sv(...a)}finally{P.p.copy(o)}}});
