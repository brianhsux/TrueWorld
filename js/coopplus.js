'use strict';
/* 兩人同玩的補充（連線和世界同步在 coop.js）：
   畫面上的朋友小卡（方向、距離、生命）、倒下提醒、一個人睡覺兩邊都天亮、看得到對方的車船、
   告示牌、掛畫、家具這些裝飾兩邊一致，還有可以直接點開的邀請連結 */
const cpqKinds={b:boatMesh,s:sledMesh,u:subMesh,d:drillMesh,k:()=>bgyMesh(0),p:()=>plnMesh(0),a:balloonMesh,c:cartMesh,l:()=>trnMesh(true),w:()=>trnMesh(false)},cpqTypes=new Set(['sign','frame','stand','banner','scare','furn','painting']);
let cpqEl=null,cpqT=0,cpqDT=0,cpqVid=0,cpqSnap=null,cpqDown=false,cpqKey='';const cpqCars=new Map();
/* ---- 小卡 ---- */
function cpqCard(){const on=copLive&&copP&&copP.ok&&ui===null&&!dead;if(!on){if(cpqEl)cpqEl.hidden=true;return}
  if(!cpqEl){cpqEl=document.createElement('button');cpqEl.id='copcard';cpqEl.type='button';cpqEl.innerHTML='<i class="ar"><svg viewBox="0 0 20 20" width="18" height="18"><path d="M10 2 16 17 10 13.5 4 17Z" fill="currentColor"/></svg></i><span class="nm"></span><span class="ds"></span><i class="hb"><u></u></i>';cpqEl.addEventListener('click',()=>{snd('pop');document.exitPointerLock&&document.exitPointerLock();setUI('coop')});hudCards().prepend(cpqEl)}
  cpqEl.hidden=false;const dx=copP.p.x-P.p.x,dz=copP.p.z-P.p.z,d=Math.hypot(dx,dz),same=wmSame(copP.p.x,P.p.x),a=Math.atan2(dx,-dz)+P.yaw,hp=Math.max(0,copP.hp),k=[same?Math.round(a*20):'x',Math.round(d),hp,copP.n].join();if(k===cpqKey)return;cpqKey=k;
  const q=c=>cpqEl.querySelector(c);q('.ar').style.transform=`rotate(${a}rad)`;q('.ar').style.opacity=same&&d>2?1:.25;q('.nm').textContent=copP.n;q('.ds').textContent=hp<=0?'倒下了':same?Math.round(d)+' 格':'別的世界';q('.hb u').style.width=hp*5+'%';cpqEl.classList.toggle('low',hp<=6);cpqEl.setAttribute('aria-label',copP.n+'，生命 '+Math.ceil(hp)+'，打開同玩畫面')}
/* ---- 車船：只是看得到的模型，坐上去的還是主人自己的 ---- */
const cpqKind=c=>c.trn?c.i?'w':'l':c.balloon?'a':c.sled?'s':c.sub?'u':c.drill?'d':c.bgy?'k':c.pln?'p':c.boat?'b':'c';
function cpqSendCars(){const L=[];for(const c of[...boats,...carts,...[...trnGfx.values()].flatMap(G=>G.cars)]){if(L.length>=30)break;const m=c.m;if(!m||c!==P.riding&&m.position.distanceTo(copP.p)>70)continue;if(!c.cv)c.cv=++cpqVid;L.push([c.cv,cpqKind(c),...[m.position.x,m.position.y,m.position.z,m.rotation.y,m.rotation.x,m.rotation.z].map(v=>Math.round(v*50)/50),c.col|0,c.pln?Math.round((c.thr||0)*9+(c.sp>9?1:0)):0])}copFast({k:'vh',r:P.riding&&!P.riding.R||wsl?1:0,c:prc?[Math.round(prc.yaw*50)/50,Math.round(prc.rl*50)/50]:0,l:L})}
let cpqCh=null;
function cpqChute(){const c=copP&&copP.ch;if(!c||copP.hp<=0){if(cpqCh)cpqCh.visible=false;return}if(!cpqCh)cpqCh=prcBuild();cpqCh.visible=true;cpqCh.position.copy(copP.p);cpqCh.rotation.set(0,c[0],c[1]*.6)}
function cpqGotCars(m){copP.rd=!!m.r;copP.ch=Array.isArray(m.c)&&Number.isFinite(m.c[0])&&Number.isFinite(m.c[1])?m.c:null;if(!Array.isArray(m.l))return;const now=performance.now();for(const q of m.l.slice(0,30)){if(!Array.isArray(q)||!Object.hasOwn(cpqKinds,q[1])||!copXYZ(q.slice(2,5))||!Number.isFinite(q[5]))continue;let c=cpqCars.get(q[0]);if(c&&c.k!==q[1]){cpqDrop(q[0]);c=null}if(!c){if(cpqCars.size>60)return;c={k:q[1],g:cpqKinds[q[1]](),to:new THREE.Vector3(),y:q[5]};c.g.position.set(q[2],q[3],q[4]);cpqCars.set(q[0],c)}c.to.set(q[2],q[3],q[4]);c.y=q[5];c.g.rotation.order='YXZ';c.g.rotation.x=Number.isFinite(q[6])?clamp(q[6],-1.6,1.6):0;c.rz=Number.isFinite(q[7])?q[7]:0;c.pw=copNum(q[9],0,10)?q[9]:0;const u=c.g.userData;if(u&&u.o&&u.o.color&&(q[1]==='p'||q[1]==='k')){const k=clamp(q[8]|0,0,BGYCOL.length-1);if(c.col!==k){c.col=k;u.o.color.setHex(BGYCOL[k])}}c.t=now;if(c.g.position.distanceTo(c.to)>8)c.g.position.copy(c.to)}}
function cpqDrop(id){const c=cpqCars.get(id);if(!c)return;cpqCars.delete(id);scene.remove(c.g);c.g.traverse(o=>{if(o.geometry)o.geometry.dispose()})}
function cpqMoveCars(dt){const now=performance.now(),k=Math.min(1,dt*12);for(const[id,c]of[...cpqCars]){if(now-c.t>2500){cpqDrop(id);continue}c.g.position.lerp(c.to,k);const d=((c.y-c.g.rotation.y+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;c.g.rotation.y+=d*k;c.g.rotation.z+=plnA((c.rz||0)-c.g.rotation.z)*k;if(c.k==='p'){const u=c.g.userData;u.pr.rotation.z+=dt*(c.pw?14+c.pw*3.4:0);u.ds.visible=c.pw>1}}}
/* ---- 裝飾：每秒比對一次，只送有變的 ---- */
const cpqDK=d=>[d.type,d.x,d.y,d.z,d.nx|0,d.nz|0,d.floor|0].join(),cpqDV=d=>[d.type,d.x,d.y,d.z,d.nx|0,d.nz|0,d.floor|0,d.rot|0,d.w|0,d.seed|0,d.text||'',d.ax,d.ay,d.az];
const cpqAll=()=>new Map(decor.map(d=>[cpqDK(d),JSON.stringify(cpqDV(d))]));
function cpqDecor(){const now=cpqAll();if(!cpqSnap){cpqSnap=now;return}const a=[],r=[];for(const[k,v]of now)if(cpqSnap.get(k)!==v)a.push(JSON.parse(v));for(const k of cpqSnap.keys())if(!now.has(k))r.push(k);cpqSnap=now;for(let i=0;i<a.length;i+=20)copSend({k:'dc',a:a.slice(i,i+20),r:[]});if(r.length)copSend({k:'dc',a:[],r:r.slice(0,300)})}
function cpqGotDecor(m){const cut=k=>{const d=decor.find(d=>cpqDK(d)===k);if(d)removeDecor(d,false,true)},int=v=>Number.isInteger(v)&&Math.abs(v)<1e6;
  for(const k of(Array.isArray(m.r)?m.r:[]).slice(0,300))cut(String(k));
  for(const q of(Array.isArray(m.a)?m.a:[]).slice(0,20)){if(!Array.isArray(q)||!cpqTypes.has(q[0])||!q.slice(1,10).every(int)||![q[11],q[12],q[13]].every(v=>v==null||int(v))||typeof q[10]!=='string'||q[10].length>14000||decor.length>4000)continue;const[type,x,y,z,nx,nz,floor,rot,w,seed,text,ax,ay,az]=q;if(type==='frame'&&seed&&!(isBlock(seed)&&BL[seed]||IT[seed]))continue;if(type==='furn'&&(seed<0||seed>40)||w>4)continue;
    const d={type,x,y,z,nx,nz,floor,rot,w:w||1,seed,text,ax,ay,az};cut(cpqDK(d));const n=decor.length;try{addDecor(d)}catch(e){decor.length=n}}
  cpqSnap=cpqAll()}
/* ---- 睡覺 ---- */
function cpqNap(){if(copRole!=='host'){toast(copP.n+'睡著了，馬上天亮');return}if(bloodMoon||daylight>.35)return;toast(copP.n+'睡著了，馬上天亮');setTimeout(()=>{if(!copLive||daylight>.35)return;time=.02;for(const m of[...mobs])if(m.D.hostile&&!m.twd&&!m.raid)removeMob(m);copSlow=0;dirtySave=true},1500)}
/* 血月由主人那邊決定，兩邊一起紅 */
function cpqBlood(on){if(on===bloodMoon)return;if(on)startBloodMoon();else{bloodMoon=false;moon.material.color.setHex(0xdfe6f5);toast('血月退去了')}}
/* ---- 邀請連結 ---- */
const cpqLink=()=>{let f=true;try{f=window.top!==window}catch(e){}return!f&&/^https?:$/.test(location.protocol)?location.origin+location.pathname+'#':''};
function cpqHash(){const h=location.hash;if(!/TWA-[\w-]{40}/.test(h))return;history.replaceState(null,'',location.pathname+location.search);if(copLive||copBusy)return;copMsg='';copStep='join';setUI('coop');copAnswer(h)}
addEventListener('load',()=>{
  const tc=tickCoop;tickCoop=function(dt){tc(dt);cpqCard();if(!copLive||!copP)return;cpqMoveCars(dt);cpqChute();if(copP.R&&copP.rd){for(const l of copP.R.legs)l.rotation.x=-1.45;copP.R.root.position.y-=.28}
    if((cpqT-=dt)<=0){cpqT=.13;cpqSendCars()}if((cpqDT-=dt)<=0){cpqDT=1;cpqDecor()}
    if(copP.ok&&copP.hp<=0!==cpqDown){cpqDown=copP.hp<=0;toast(copP.n+(cpqDown?'倒下了':'站起來了'))}};
  const gm=copGotMsg;copGotMsg=function(m){if(copLive&&copP){if(m.k==='vh'){copAge=performance.now();return cpqGotCars(m)}if(m.k==='dc')return cpqGotDecor(m);if(m.k==='zz')return cpqNap()}return gm(m)};
  const cs=copStop;copStop=function(q){if(cpqCh)cpqCh.visible=false;for(const id of[...cpqCars.keys()])cpqDrop(id);cpqSnap=null;cpqDown=false;return cs(q)};
  const sl=sleepIn;sleepIn=function(...a){const r=sl(...a);if(copLive&&ui==='sleep')copSend({k:'zz'});return r};
  const bm=tickBloodMoon;tickBloodMoon=function(){if(copGuest())return;bm()};
  setTimeout(cpqHash,300);addEventListener('hashchange',cpqHash)});
