'use strict';
/* 防衛核心：放下核心，四周八個位置可以蓋塔，自己決定什麼時候開始下一波。怪物會一路走向核心，
   核心的生命歸零就結束這一輪。能量只在這一輪裡用：打倒怪物和守住一波都會得到。
   資料在 ST.td={p 位置,hp,w 已守住幾波,en 能量,sl:[8 個 0 或 [種類,等級]]}，ST.tdBest 是最高紀錄；世界裡的核心和塔照資料生出來（不會動的生物，兩人同玩時客人也看得到） */
const TWK=[{t:'twarrow',n:'弩塔',c:40,d:'射得快又遠，打單一目標',r:15,cd:.8,dm:4,col:0xf0d8a0},{t:'twfire',n:'火焰塔',c:60,d:'炸開一圈火，讓怪物著火',r:10,cd:1.5,dm:3.5,col:0xff7a30},{t:'twice',n:'冰霜塔',c:50,d:'讓一圈怪物走慢一半',r:11,cd:1.3,dm:1.5,col:0x90e0ff},{t:'twbolt',n:'雷電塔',c:90,d:'閃電連續跳到三隻怪物身上',r:12,cd:1.9,dm:6,col:0xd0a0ff},{t:'twheal',n:'修復塔',c:70,d:'戰鬥中慢慢修好核心',r:0,cd:2,dm:1.5,col:0x90ff9c}],
  TWO=[[0,-5],[4,-4],[5,0],[4,4],[0,5],[-4,4],[-5,0],[-4,-4]],TWD=['北','東北','東','東南','南','西南','西','西北'],TWHP=100,TWLV=3,TWMAX=22;
const twDef=(name,h)=>({name,hp:100,w:.9,h,speed:0,body:0x8a8f98,drops:[],sound:[200,160]});MOBDEF.twcore=twDef('防衛核心',2);for(const k of TWK)MOBDEF[k.t]=twDef(k.n,2.3);
for(const t of['twcore',...TWK.map(k=>k.t)]){BEST_SKIP.add(t);TAPFRIEND.add(t)}
let twRun=null,twSel=null,twAsk=false,twMsg='',twT=0;const twShots=[];
/* ---- 模型 ---- */
{const bm=buildMob;buildMob=function(type){if(!type.startsWith('tw'))return bm(type);const root=new THREE.Group(),mats=[],M=c=>{const m=mat(c);mats.push(m);return m},st=M(0x8a8f98),dk=M(0x5a5f6a),gd=M(0xe8c050),k=TWK.find(q=>q.t===type),gl=M(k?k.col:0x60e0ff);curMats=mats;const head=new THREE.Group();root.add(head);const B=(...a)=>boxM(...a),R={root,legs:[],mats,twHead:head,twRing:[]};
  B(1.1,.25,1.1,dk,0,.12,0,root);
  if(!k){B(.8,.25,.8,st,0,.37,0,root);for(const[x,z]of[[-1,-1],[1,-1],[-1,1],[1,1]])B(.14,.6,.14,gd,x*.42,.5,z*.42,root);head.position.y=1.3;const a=B(.46,.8,.46,gl,0,0,0,head);a.rotation.y=.785;B(.3,1.15,.3,gl,0,0,0,head);return R}
  B(.7,1,.7,st,0,.75,0,root);B(.86,.16,.86,dk,0,1.3,0,root);for(const y of[.5,.8]){const r=B(.76,.1,.76,gd,0,y,0,root);r.visible=false;R.twRing.push(r)}head.position.y=1.65;
  if(type==='twarrow'){B(.2,.2,.9,M(0x7a4f28),0,0,.1,head);B(1,.1,.12,M(0x5a3a1c),0,.08,.42,head);B(.08,.08,.5,gl,0,.16,.4,head)}
  else if(type==='twfire'){B(.7,.2,.7,dk,0,-.1,0,head);B(.44,.4,.44,gl,0,.18,0,head);B(.24,.3,.24,M(0xffd860),0,.48,0,head)}
  else if(type==='twice'){B(.28,.8,.28,gl,0,.2,0,head);for(const s of[-1,1]){const q=B(.16,.5,.16,gl,s*.24,.05,0,head);q.rotation.z=-s*.4}}
  else if(type==='twbolt'){B(.12,.7,.12,dk,0,.1,0,head);for(const y of[-.05,.2])B(.5,.08,.5,gd,0,y,0,head);B(.3,.3,.3,gl,0,.55,0,head)}
  else{B(.2,.7,.2,gl,0,.2,0,head);B(.62,.2,.2,gl,0,.28,0,head)}return R}}
/* ---- 位置 ---- */
const twTd=()=>ST.td||null;
function twFloor(x,y,z,r=4){for(let k=0;k<=r;k++)for(const s of k?[k,-k]:[0]){if(cpnFree(x,y+s,z))return y+s}return null}
const twSpot=i=>{const t=twTd(),[a,b]=TWO[i],x=Math.floor(t.p[0])+a,z=Math.floor(t.p[2])+b;if(!loadedAt(x,z))return null;const y=twFloor(x,Math.floor(t.p[1]),z);return y==null?null:[x+.5,y+.02,z+.5]};
const twMob=i=>mobs.find(m=>m.tw&&m.twi===i&&!m.dead);
function twPlace(h){if(!h)return;if(twTd()){toast('一個世界只能放一座防衛核心');return}if(inTower()){toast('塔裡不能放');return}const x=h.x+h.n[0],y=h.y+h.n[1],z=h.z+h.n[2];if(!cpnFree(x,y,z)){toast('要放在平穩的地面上');return}
  ST.td={p:[x+.5,y+.02,z+.5],hp:TWHP,w:0,en:120,sl:Array(8).fill(0)};const n=TWO.filter((_,i)=>twSpot(i)).length;if(n<5){ST.td=0;toast('四周太擠了，找寬一點的平地');return}
  if(survival())useSelected(1);swing();snd('place');glowBurst(x+.5,y+1.2,z+.5,0x60e0ff,24,1.4);twSync();dirtySave=true;refreshHUD();toast('防衛核心啟動了，對著它使用就能蓋塔');achieve('td')}
/* ---- 生出和收掉模型 ---- */
function twSync(){const t=twTd(),want=t&&loadedAt(Math.floor(t.p[0]),Math.floor(t.p[2]))&&Math.hypot(t.p[0]-P.p.x,t.p[2]-P.p.z)<90;
  for(const m of[...mobs])if(m.tw&&(!want||m.twi>=0&&(!t.sl[m.twi]||TWK[t.sl[m.twi][0]].t!==m.type)))removeMob(m);if(!want)return;
  const mk=(ty,p,i)=>{const m=spawnMob(ty,...p);m.tw=1;m.twi=i;m.owned=true;m.yaw=0;return m};let c=twMob(-1);if(!c)c=mk('twcore',t.p,-1);c.hp=t.hp;
  t.sl.forEach((s,i)=>{if(!s)return;let m=twMob(i);if(!m){const p=twSpot(i);if(!p)return;m=mk(TWK[s[0]].t,p,i)}m.R.twRing.forEach((r,k)=>r.visible=s[1]>k+1)})}
/* ---- 一波怪物 ---- */
function twWave(w){const n=Math.min(TWMAX,Math.round(3+w*1.6)),pool=['zombie','zombie',...(w>1?['spider']:[]),...(w>2?['skeleton']:[]),...(w>4?['cspider','bandit']:[]),...(w>8?['bandit','bandit']:[])],L=[];if(w%5===0)for(let i=0;i<Math.min(3,w/5);i++)L.push('chief');while(L.length<n)L.push(pool[Math.floor(Math.random()*pool.length)]);return L.reverse()}
function twStart(){const t=twTd();if(!t||twRun)return;if(diff===0){twMsg='和平難度沒有怪物會來';return}if(raid){twMsg='先把村莊保衛戰打完';return}if(!t.sl.some(Boolean)){twMsg='先蓋一座塔再開始';return}
  const w=t.w+1,q=twWave(w);twRun={w,q,n:q.length,t:1,a:Math.random()*6.28,list:[]};twSync();setUI(null,true);toast('第 '+w+' 波來了，守住核心！',true);buzz(50);snd('hurt')}
function twSpawn(){const t=twTd(),r=twRun,a=r.a+(r.q.length%3)*2.1+(Math.random()-.5)*.5,s=raidSpot(t.p,a,24)||raidSpot(t.p,Math.random()*6.28,17)||raidSpot(t.p,Math.random()*6.28,12);if(!s){r.miss=(r.miss||0)+1;if(r.miss>25){twStop('這附近沒有怪物能走的路，這一波取消');}return}
  const m=spawnMob(r.q.pop(),...s),hp=Math.round(m.D.hp*(m.type==='chief'?.45:.7)*(1+(r.w-1)*.2+(r.w-1)**2*.015));m.D=Object.assign({},m.D,{hp,drops:[]});m.hp=hp;m.twd=1;r.list.push(m)}
function twSteer(mb,dt,dist,see){const t=twTd();if(!twRun||!t)return null;const p=mb.p,dx=t.p[0]-p.x,dz=t.p[2]-p.z,d=Math.hypot(dx,dz),sp=mb.D.speed*(mb.twSlow>0?.5:1);mb.twSlow=Math.max(0,(mb.twSlow||0)-dt);
  if(see&&dist<3.2)return null;if(d<1.7){if(mb.atkT<=0){mb.atkT=1.3;mb.swing=.3;t.hp=Math.max(0,t.hp-(mb.D.dmg||2));const c=twMob(-1);if(c)c.hurtT=.3;snd('hurt')}return[Math.atan2(dx,dz),d>1.3?sp:0]}
  // 卡住太久就挪到近一點的地方
  if(d<(mb.twN??99)-.5){mb.twN=d;mb.twS=0}else if((mb.twS=(mb.twS||0)+dt)>7){mb.twS=0;const s=cpnSpot(p.x+dx/d*3,p.y,p.z+dz/d*3,3);if(s){p.set(...s);mb.v.set(0,0,0)}else mb.v.y=8}
  return[Math.atan2(dx,dz)+Math.sin(ST.play*.8+p.z)*.2,sp]}
function twStop(why){const r=twRun;twRun=null;if(r)for(const m of r.list)if(mobs.includes(m))removeMob(m);if(why)toast(why);dirtySave=true}
const twGain=w=>28+w*5;
function twClear(){const t=twTd(),w=twRun.w;twRun=null;t.w=w;t.en+=twGain(w);t.hp=Math.min(TWHP,t.hp+20);const best=w>(ST.tdBest|0);if(best)ST.tdBest=w;
  if(survival()){const c=t.p,give=(id,n)=>spawnItem(id,n,c[0],c[1]+2.4,c[2],(P.p.x-c[0])*.4,4,(P.p.z-c[2])*.4);give(EMERALD,1+(w>>2));addXP(6+w*2);if(w%5===0){give(DIAMOND,1+Math.floor(w/10));give(EMERALD,3)}}
  toast('守住第 '+w+' 波了！能量 +'+twGain(w),true);snd('levelup');glowBurst(t.p[0],t.p[1]+1.4,t.p[2],0x60e0ff,30,1.6);if(w>=5)achieve('td5');if(w>=15)achieve('td15');dirtySave=true}
function twLose(){const t=twTd(),w=t.w;twStop();for(let i=0;i<8;i++)if(t.sl[i]){const m=twMob(i);if(m)burst(m.p.x-.5,m.p.y+1,m.p.z-.5,STONE,12,1.4)}burst(t.p[0]-.5,t.p[1]+1,t.p[2]-.5,GLASS,24,2);Object.assign(t,{hp:TWHP,w:0,en:120,sl:Array(8).fill(0)});twSel=null;toast('核心被打壞了，這次守住 '+w+' 波。最高紀錄 '+(ST.tdBest|0)+' 波');snd('hurt')}
/* ---- 塔 ---- */
const twPow=(k,l)=>k.dm*[1,1.7,2.7][l-1],twUp=s=>Math.round(TWK[s[0]].c*(s[1]===1?1.1:1.8)),twSell=s=>Math.round(TWK[s[0]].c*(s[1]===1?.6:s[1]===2?1.2:2.2));
function twHit(m,n){if(m.dead||!mobs.includes(m))return;hurtMob(m,n,null)}
function twFire(m,s){const k=TWK[s[0]],pw=twPow(k,s[1]),t=twTd();if(k.t==='twheal'){if(t.hp<TWHP){t.hp=Math.min(TWHP,t.hp+pw);glowBurst(t.p[0],t.p[1]+1.6,t.p[2],k.col,5,.8)}return k.cd}
  let b=null,bd=1e9;for(const o of twRun.list){if(o.dead||o.p.distanceTo(m.p)>k.r+s[1])continue;const d=Math.hypot(o.p.x-t.p[0],o.p.z-t.p[2])+(k.t==='twice'&&o.twSlow>.4?30:0);if(d<bd){bd=d;b=o}}if(!b)return .2;
  m.yaw=Math.atan2(b.p.x-m.p.x,b.p.z-m.p.z);const near=(o,r)=>twRun?twRun.list.filter(q=>!q.dead&&q.p.distanceTo(o.p)<r):[];
  const go=(from,o,sz,fn)=>{const g=new THREE.Mesh(new THREE.BoxGeometry(sz,sz,sz*(k.t==='twarrow'?5:1)),new THREE.MeshBasicMaterial({color:k.col}));g.position.copy(from);scene.add(g);twShots.push({g,a:from.clone(),o,t:0,fn})},top=new THREE.Vector3(m.p.x,m.p.y+1.85,m.p.z);
  if(k.t==='twarrow')go(top,b,.12,()=>twHit(b,pw));
  else if(k.t==='twfire')go(top,b,.34,()=>{glowBurst(b.p.x,b.p.y+.6,b.p.z,k.col,14,1.6);for(const o of near(b,2.6)){if(!o.D.fire)o.fireT=2+s[1];twHit(o,pw)}});
  else if(k.t==='twice')go(top,b,.28,()=>{glowBurst(b.p.x,b.p.y+.6,b.p.z,k.col,12,1.6);for(const o of near(b,3)){o.twSlow=2+s[1]*.5;twHit(o,pw)}});
  else{let a=top,c=b;const hit=new Set();for(let i=0;i<2+s[1]&&c;i++){hit.add(c);const e=new THREE.Vector3(c.p.x,c.p.y+c.D.h*.6,c.p.z);for(let j=1;j<6;j++)glowBurst(a.x+(e.x-a.x)*j/6,a.y+(e.y-a.y)*j/6,a.z+(e.z-a.z)*j/6,k.col,1,.15);twHit(c,pw);a=e;c=near(c,6).find(o=>!hit.has(o))}}
  if(m.p.distanceTo(P.p)<18)snd(k.t==='twarrow'?'bow':'click');return k.cd}
function twShotTick(dt){for(let i=twShots.length-1;i>=0;i--){const s=twShots[i];s.t+=dt*5;const e=new THREE.Vector3(s.o.p.x,s.o.p.y+s.o.D.h*.55,s.o.p.z);if(s.t>=1){scene.remove(s.g);s.g.geometry.dispose();s.g.material.dispose();twShots.splice(i,1);s.fn()}else{s.g.position.lerpVectors(s.a,e,s.t);s.g.lookAt(e)}}}
function tickBastion(dt){if(!ready)return;twShotTick(dt);if((twT-=dt)<=0){twT=.5;twSync()}const t=twTd();
  for(const m of mobs)if(m.tw&&m.twi<0){m.R.twHead.rotation.y+=dt*(twRun?2:.7);m.R.twHead.position.y=1.3+Math.sin(ST.play*2)*.08}
  if(!t||!twRun)return;const r=twRun;if(dead){twStop('你倒下了，這一波重來');return}if(Math.hypot(t.p[0]-P.p.x,t.p[2]-P.p.z)>55||!loadedAt(Math.floor(t.p[0]),Math.floor(t.p[2]))){twStop('離核心太遠，這一波重來');return}
  if(r.q.length&&(r.t-=dt)<=0){r.t=Math.max(.45,1.1-r.w*.04);twSpawn();if(!twRun)return}
  for(let i=r.list.length-1;i>=0;i--){const m=r.list[i];if(!m.dead&&mobs.includes(m))continue;r.list.splice(i,1);t.en+=m.type==='chief'?20:4}
  t.sl.forEach((s,i)=>{const m=s&&twMob(i);if(m&&(m.twT=(m.twT||0)-dt)<=0&&twRun)m.twT=twFire(m,s)});
  if(t.hp<=0){twLose();return}if(!r.q.length&&!r.list.length){twClear();$('#bossbar').hidden=true;if(ui==='td')renderBastion();return}
  $('#bossbar').hidden=false;$('#bossname').textContent='防衛核心・第 '+r.w+' 波・剩 '+(r.q.length+r.list.length)+' 個';$('#bossfill').style.width=t.hp/TWHP*100+'%';if(ui==='td'&&(r.ui=(r.ui||0)-dt)<=0){r.ui=.5;twHead()}}
{const h=hurtMob;hurtMob=function(mb,...a){if(mb.tw)return;return h(mb,...a)}}
/* ---- 畫面 ---- */
function useBastion(m){if(!twTd())return;twSel=m.twi>=0?m.twi:twSel;twAsk=false;twMsg='';setUI('td')}
const twPic=(k,l=1)=>mobPortrait(k.t,0,'l'+l,R=>R.twRing.forEach((r,i)=>r.visible=l>i+1));
const twStat=t=>`<span>核心 <b>${Math.ceil(t.hp)}/${TWHP}</b></span><span>能量 <b>${t.en}</b></span><span>守住 <b>${t.w}</b> 波</span><span>最高 <b>${ST.tdBest|0}</b></span>`;
function twHead(){const e=$('#twstat');if(e&&twTd())e.innerHTML=twStat(twTd())}
function renderBastion(){const t=twTd();if(!t)return;const cell=i=>{const s=t.sl[i],ok=s||twSpot(i);return`<button type="button" class="twc" data-i="${i}" aria-pressed="${twSel===i}"${ok?'':' disabled'} aria-label="${TWD[i]}${s?'：'+TWK[s[0]].n+' '+s[1]+' 級':ok?'：空位':'：太擠了'}">${s?`<img src="${twPic(TWK[s[0]],s[1])}" alt=""><i>${s[1]}</i>`:ok?'<b>＋</b>':'<b>✕</b>'}<small>${TWD[i]}</small></button>`};
  let h=`<div class="twst" id="twstat">${twStat(t)}</div>${twMsg?`<p role="status">${twMsg}</p>`:''}<div class="twl"><div class="twg">${[7,0,1,6,-1,2,5,4,3].map(i=>i<0?`<div class="twc mid"><img src="${mobPortrait('twcore',0)}" alt="防衛核心"></div>`:cell(i)).join('')}</div><div class="twi">`;
  if(twSel==null)h+='<p>選一個位置蓋塔。怪物會從三個方向走向核心，打倒牠們會得到能量。</p>';
  else if(t.sl[twSel]){const s=t.sl[twSel],k=TWK[s[0]],mx=s[1]>=TWLV,c=mx?0:twUp(s);h+=`<div class="twt"><img src="${twPic(k,s[1])}" alt=""><div><b>${k.n} ${s[1]} 級</b><small>${k.d}</small><small>${k.t==='twheal'?'每次修復':'傷害'} ${twPow(k,s[1]).toFixed(1)}${mx?'（最高級）':' → '+twPow(k,s[1]+1).toFixed(1)}</small></div></div><div class="mtb">${mx?'':`<button type="button" class="go" data-a="up"${t.en>=c?'':' disabled'}>升級 ${c} 能量</button>`}<button type="button" data-a="sell">拆掉，拿回 ${twSell(s)}</button></div>`}
  else h+=TWK.map((k,i)=>`<button type="button" class="twb" data-b="${i}"${t.en>=k.c?'':' disabled'}><img src="${twPic(k)}" alt=""><span><b>${k.n}</b><small>${k.d}</small></span><u>${k.c}</u></button>`).join('');
  h+=`</div></div><div class="mtb"><button type="button" class="go" data-a="go"${twRun?' disabled':''}>${twRun?'第 '+twRun.w+' 波進行中':'開始第 '+(t.w+1)+' 波'}</button>${twRun?'':`<button type="button" data-a="pack">${twAsk?'確定收起來':'收起核心'}</button>`}</div>`;
  const b=$('#twbody'),y=b.scrollTop;b.innerHTML=h;b.scrollTop=y}
function twAct(q){const t=twTd();twMsg='';if(q.a!=='pack')twAsk=false;if(q.i!=null)twSel=twSel===+q.i?null:+q.i;
  else if(q.b!=null){const k=TWK[+q.b];if(twSel==null||t.sl[twSel]||t.en<k.c)return;if(!twSpot(twSel)){twMsg='這個位置放不下';return}t.en-=k.c;t.sl[twSel]=[+q.b,1];twSync();const m=twMob(twSel);if(m)glowBurst(m.p.x,m.p.y+1.2,m.p.z,k.col,14,1);snd('place')}
  else if(q.a==='up'){const s=t.sl[twSel],c=twUp(s);if(s[1]>=TWLV||t.en<c)return;t.en-=c;s[1]++;twSync();snd('level');if(s[1]===TWLV)achieve('tdmax')}
  else if(q.a==='sell'){t.en+=twSell(t.sl[twSel]);t.sl[twSel]=0;twSync();snd('dig')}
  else if(q.a==='go')twStart();
  else if(q.a==='pack'){if(!twAsk){twAsk=true;twMsg='收起來之後，塔和能量都會清掉，最高紀錄會留著';return}twAsk=false;ST.td=0;twSel=null;twSync();if(addItem(TDCORE,1)>0)spawnItem(TDCORE,1,P.p.x,P.p.y+1,P.p.z);refreshHUD();setUI(null,true)}
  dirtySave=true}
{const box=document.createElement('div');box.id='tdbox';box.className='ov';box.hidden=true;box.innerHTML='<div class="board"><div class="ckhead"><h2>防衛核心</h2><button id="tdclose" type="button" aria-label="關閉">✕</button></div><div id="twbody"></div></div>';$('#letterbox').after(box);$('#tdclose').addEventListener('click',()=>setUI(null,true));
  box.addEventListener('click',e=>{if(e.target===box){setUI(null,true);return}const b=e.target.closest('button');if(!b||b.disabled||b.id==='tdclose'||!twTd())return;snd('pop');twAct(b.dataset);if(ui==='td')renderBastion()});
  addEventListener('load',()=>{const su=setUI;setUI=function(u,...r){if(u==='td')renderBastion();return su(u,...r)};const f=tickFurn;tickFurn=function(dt){f(dt);if(!copGuest())tickBastion(dt)};
    const nw=newWorld;newWorld=function(...a){twRun=null;twSel=null;return nw(...a)}})}
