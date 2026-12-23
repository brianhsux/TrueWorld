'use strict';
/* 火車：火車頭放在鐵軌上，後面最多接五節載貨車廂。燒煤前進，遇到鐵軌盡頭會自己往回開，環狀的路線就一直繞。
   停在某個地方可以設成車站：裝貨（附近箱子→車廂）、卸貨（車廂→附近箱子）或只停一下；裝貨站的箱子裡有煤會自己補。
   資料全在 ST.trains=[{x,y,z,from,t 在哪條軌道的哪裡（和礦車一樣）,d 1 往前 -1 倒車,g 檔位 0~2,f 燃料秒數,w:[車廂的 27 格],s:[[x,y,z,種類]]}]，模型照資料生出來。
   車廂的位置每次都從火車頭沿著鐵軌往後量，所以倒車、轉彎、存檔再讀都不會散開 */
const TRNMAX=5,TRNGAP=1.22,TRNV=[0,3.2,7],TRNST=['裝貨','卸貨','只停一下'],TRNFUEL=600,TRNN=4;
const trnAll=()=>ST.trains||[],trnGfx=new Map();let trnCur=null,trnMsg='',trnAsk=false;
/* 沿著鐵軌移動一個位置標記；走不過去回傳 false */
function trnMove(c,dist){let g=0;c.t+=dist;
  while(c.t>1&&g++<40){const ex=exitOf(c),nx=c.x+SIDES[ex][0],nz=c.z+SIDES[ex][1],ny=railNext(c.x,c.y,c.z,ex);if(ny==null)return false;c.x=nx;c.y=ny;c.z=nz;c.from=OPP[ex];if(!ENDS[railShape(nx,c.y,nz)].includes(c.from))return false;c.t-=1}
  while(c.t<0&&g++<40){const fr=c.from,nx=c.x+SIDES[fr][0],nz=c.z+SIDES[fr][1],ny=railNext(c.x,c.y,c.z,fr);if(ny==null)return false;const e=ENDS[railShape(nx,ny,nz)],en=OPP[fr];if(!e.includes(en))return false;c.x=nx;c.y=ny;c.z=nz;c.from=e[0]===en?e[1]:e[0];c.t+=1}
  return true}
const trnCur0=T=>({x:T.x,y:T.y,z:T.z,from:T.from,t:T.t});
/* 每一節的位置：[火車頭, 車廂…]；有一節放不下就回傳 null */
function trnCars(T,cur=trnCur0(T)){const out=[],put=c=>{const ex=exitOf(c),a=SIDES[c.from],b=SIDES[ex];let px=c.x+.5,pz=c.z+.5,dx,dz;if(c.t<.5){const k=1-c.t*2;px+=a[0]*.5*k;pz+=a[1]*.5*k;dx=-a[0];dz=-a[1]}else{const k=c.t*2-1;px+=b[0]*.5*k;pz+=b[1]*.5*k;dx=b[0];dz=b[1]}if(ex!==OPP[c.from]){const k=c.t;dx=-a[0]*(1-k)+b[0]*k;dz=-a[1]*(1-k)+b[1]*k}const sl=railTilt(c);out.push([px,c.y+.06+railH(c,sl),pz,Math.atan2(dx,dz),-sl*Math.PI/4])};put(cur);for(let i=0;i<T.w.length;i++){if(!trnMove(cur,-TRNGAP))return null;put(cur)}return out}
const trnReady=T=>{for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(!loadedAt(T.x+a*8,T.z+b*8))return false;return true};
/* ---- 模型 ---- */
const trnM=c=>new THREE.MeshLambertMaterial({color:c}),trnMats={};
function trnMesh(loco){const m=k=>trnMats[k]||(trnMats[k]=trnM({body:0x9c2f28,dark:0x2c2c34,gold:0xe0b050,wood:0x7a5230,wood2:0x5e3d22,lamp:0xfff0b0}[k])),g=new THREE.Group(),b=(w,h,d,x,y,z,k)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m(k));q.position.set(x,y,z);g.add(q);return q};
  b(.86,.12,1.08,0,.18,0,'dark');for(const x of[-.4,.4])for(const z of[-.32,0,.32])b(.06,.24,.24,x,.12,z,z?'dark':loco?'gold':'dark');
  if(loco){b(.6,.52,.72,0,.5,.16,'body');b(.64,.08,.08,0,.62,.3,'gold');b(.64,.08,.08,0,.62,0,'gold');b(.78,.78,.4,0,.63,-.34,'body');b(.88,.08,.5,0,1.05,-.34,'dark');b(.5,.24,.02,0,.84,-.13,'lamp');b(.2,.36,.2,0,.92,.34,'dark');b(.28,.08,.28,0,1.1,.34,'gold');b(.18,.18,.06,0,.56,.55,'lamp');b(.7,.12,.12,0,.14,.58,'gold')}
  else{b(.8,.5,1,0,.48,0,'wood');b(.7,.06,.9,0,.74,0,'wood2');for(const z of[-.42,.42])b(.84,.54,.08,0,.49,z,'wood2');g.lid=[]; for(let i=0;i<3;i++){const q=b(.3,.24,.26,(i-1)*.02,.84,(i-1)*.29,i%2?'wood':'gold');g.lid.push(q)}}
  g.rotation.order='YXZ';scene.add(g);return g}
function trnPost(k){const g=new THREE.Group(),b=(w,h,d,y,c)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({color:c}));q.position.y=y;g.add(q)};b(.08,1.5,.08,.75,0x5a5f6a);b(.44,.44,.06,1.6,0xf4efe0);b(.34,.34,.08,1.6,[0x4a9630,0xd98a2a,0x4a80c0][k]);scene.add(g);return g}
const trnKill=g=>{scene.remove(g);g.traverse(o=>{if(o.geometry)o.geometry.dispose()})};
function trnDraw(T){let G=trnGfx.get(T);const L=trnCars(T);if(!L)return null;if(!G){G={cars:[],posts:[],key:''};trnGfx.set(T,G)}
  while(G.cars.length>L.length)trnKill(G.cars.pop().m);while(G.cars.length<L.length)G.cars.push({trn:T,i:G.cars.length,m:trnMesh(!G.cars.length)});
  L.forEach(([x,y,z,r,pt],i)=>{const c=G.cars[i];c.px=x;c.py=y;c.pz=z;c.m.position.set(x,y,z);c.m.rotation.y=r;c.m.rotation.x+=(pt-c.m.rotation.x)*.3;if(i){const n=T.w[i-1].filter(Boolean).length;c.m.lid.forEach((q,k)=>q.visible=n>k*9)}});
  const key=JSON.stringify(T.s);if(key!==G.key){G.key=key;for(const p of G.posts)trnKill(p);G.posts=T.s.map(([x,y,z,k])=>{const p=trnPost(k),ew=/^(ew|ue|uw)$/.test(railShape(x,y,z));p.position.set(x+.5+(ew?0:.75),y,z+.5+(ew?.75:0));return p})}return G}
function trnHide(T){const G=trnGfx.get(T);if(!G)return;for(const c of G.cars)trnKill(c.m);for(const p of G.posts)trnKill(p);if(P.riding&&P.riding.trn===T)P.riding=null;trnGfx.delete(T)}
/* ---- 放置和拆除 ---- */
function trnPlace(h,id){if(!h||!isRail(h.b)){toast('要放在鐵軌上');return}const near=trnAll().find(T=>{const G=trnGfx.get(T);return G&&G.cars.some(c=>Math.hypot(c.px-h.x-.5,c.pz-h.z-.5)<(id===LOCO?1.3:3)&&Math.abs(c.py-h.y)<1)});
  if(id===LOCO){if(near){toast('這裡已經有火車了');return}if(trnAll().length>=TRNN){toast('一個世界最多 '+TRNN+' 列火車');return}const sh=railShape(h.x,h.y,h.z),e=ENDS[sh],fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),dot=k=>SIDES[k][0]*fx+SIDES[k][1]*fz;const T={x:h.x,y:h.y,z:h.z,from:dot(e[0])<dot(e[1])?e[0]:e[1],t:.5,d:1,g:0,f:60,w:[],s:[]};ST.trains=[...trnAll(),T];trnDraw(T);achieve('train');toast('對著火車頭使用，就能設定速度和車站')}
  else{if(!near){toast('要放在火車旁邊的鐵軌上');return}if(near.w.length>=TRNMAX){toast('最多接 '+TRNMAX+' 節車廂');return}if(near.v){toast('等火車停下來再接');return}if(!trnHook(near)){toast('鐵軌不夠長，再接幾格');return}}
  useSelected(1);swing();snd('place');dirtySave=true;refreshHUD()}
/* 接一節車廂：後面不夠長就讓火車頭往前讓一點 */
function trnHook(T){T.w.push(new Array(27).fill(null));for(let k=0;k<8;k++){if(trnCars(T)){trnDraw(T);if(T.w.length===TRNMAX)achieve('train5');return true}const c=trnCur0(T);if(!trnMove(c,.3))break;Object.assign(T,{x:c.x,y:c.y,z:c.z,from:c.from,t:c.t})}T.w.pop();return false}
function trnTake(c){const T=c.trn,give=(id,n,d,e)=>{const l=addItem(id,n,d,e);if(l>0)spawnItem(id,l,c.px,c.py+.8,c.pz,undefined,undefined,undefined,d,e)};if(T.v){toast('火車還在動');return}
  if(c.i){if(T.w[c.i-1].some(Boolean)){toast('車廂裡還有東西，先拿出來');return}T.w.splice(c.i-1,1);if(survival())give(WAGON,1);trnDraw(T)}
  else{if(T.w.length){toast('先把車廂拆下來');return}trnHide(T);ST.trains=trnAll().filter(q=>q!==T);if(trnCur===T)trnCur=null;if(survival())give(LOCO,1)}snd('dig');dirtySave=true;refreshHUD()}
/* ---- 車站 ---- */
function trnBoxes(p){const L=[];for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)for(let y=-1;y<=1;y++){const x=Math.floor(p[0])+a,yy=Math.floor(p[1])+y,z=Math.floor(p[2])+b,q=getBlock(x,yy,z);if(q===CHEST||q===BARREL)L.push(getChest(MK(x,yy,z)))}return L}
function trnMoveOne(from,to){for(let i=0;i<from.s.length;i++){const s=from.s[i];if(!s)continue;const l=putInto(to,s.id,s.n,s.d,s.e);if(l===s.n)continue;if(l<=0)from.s[i]=null;else s.n=l;if(curChest===from||curChest===to||curChest&&(curChest.s===from.s||curChest.s===to.s))renderInv();return true}return false}
function trnWork(T,k,L){let did=false;if(k===0)for(const p of L)for(const b of trnBoxes(p))trnCoal(T,b.s);T.w.forEach((w,i)=>{const B=trnBoxes(L[i+1]),W={s:w};for(const b of B)if(k===0?trnMoveOne(b,W):trnMoveOne(W,b)){did=true;break}});if(did){T.hv=1;dirtySave=true;ST.trnN=(ST.trnN||0)+1;if(ST.trnN>=64)achieve('trainhaul')}return did}
function trnCoal(T,S){for(let i=0;i<S.length&&T.f<TRNFUEL*.5;i++){const s=S[i];if(!s||s.id!==COALI&&s.id!==CHARCOAL)continue;const n=Math.min(s.n,Math.ceil((TRNFUEL-T.f)/FUEL[s.id]));T.f+=n*FUEL[s.id];s.n-=n;if(s.n<=0)S[i]=null}}
/* ---- 每幀 ---- */
let trnSnd=0;
function trnStep(T,dt){const L=trnCars(T);if(!isRail(getBlock(T.x,T.y,T.z))){trnHide(T);ST.trains=trnAll().filter(q=>q!==T);const p=[T.x+.5,T.y+.6,T.z+.5];spawnItem(LOCO,1,...p);if(T.w.length)spawnItem(WAGON,T.w.length,...p);for(const w of T.w)for(const s of w)if(s)spawnItem(s.id,s.n,...p,undefined,undefined,undefined,s.d,s.e);toast('鐵軌斷了，火車散掉了');dirtySave=true;return}
  if(!L){T.v=0;if(!T.wn){T.wn=1;toast('火車後面的鐵軌不見了，停下來了')}return}T.wn=0;
  if(T.dw>0){// 停在車站
    T.v=0;T.dw-=dt;T.at=(T.at||0)+dt;if((T.wt=(T.wt||0)-dt)<=0){T.wt=.3;const s=T.s[T.si];if(s&&s[3]<2&&trnWork(T,s[3],L)&&T.at<25)T.dw=Math.max(T.dw,1.2)}if(T.dw<=0&&T.g){const c=L[0];if(P.p.distanceTo(new THREE.Vector3(...c))<30)trnWhistle()}return}
  if(T.pa>0){T.pa-=dt;return}const go=T.g&&T.f>0,want=go?TRNV[T.g]*(railTilt(T)*T.d>0?.7:1):0;T.v=(T.v||0)+Math.max(-6*dt,Math.min(2.6*dt,want-(T.v||0)));if(T.v<.02&&!want){T.v=0;return}
  if(go){T.f=Math.max(0,T.f-dt*(T.g===2?1.5:1));if(T.f<=0)toast('火車沒有燃料了，補一點煤吧')}
  // 快到車站先慢下來
  let left=T.v*dt;while(left>1e-4){const c=trnCur0(T),st=Math.min(left,.2);left-=st;if(!trnMove(c,st*T.d)||!trnCars(T,{...c})){T.v=0;T.d*=-1;T.pa=1.2;T.si=-1;return}
    const was=[T.x,T.z,T.t],i=T.s.findIndex(s=>s[0]===c.x&&s[1]===c.y&&s[2]===c.z);Object.assign(T,{x:c.x,y:c.y,z:c.z,from:c.from,t:c.t});if(i<0)T.si=-1;else if(i!==T.si&&(was[0]!==c.x||was[1]!==c.z?(T.d>0?c.t>=.5:c.t<=.5):(was[2]-.5)*(c.t-.5)<=0)){T.si=i;T.t=.5;T.v=0;T.dw=3;T.at=0;T.wt=.4;if(P.riding&&P.riding.trn===T||ui==='trn'&&trnCur===T)toast('第 '+(i+1)+' 站・'+TRNST[T.s[i][3]]);snd('place');if(ui==='trn'&&trnCur===T)renderTrain();return}}
  dirtySave=true}
function trnWhistle(){if(ac)try{tone(620,600,.35,'triangle',.05);tone(780,760,.35,'triangle',.04)}catch(e){}}
function tickTrains(dt){for(const T of[...trnAll()]){if(!trnReady(T)||Math.hypot(T.x-P.p.x,T.z-P.p.z)>110){if(trnGfx.has(T))trnHide(T);continue}trnStep(T,dt);if(!trnAll().includes(T))continue;const G=trnDraw(T);if(!G)continue;const L=G.cars[0],near=Math.hypot(L.px-P.p.x,L.pz-P.p.z)<26;
    if(T.v>.3){if(Math.random()<dt*(4+T.v*2)){const s=Math.sin(L.m.rotation.y),c=Math.cos(L.m.rotation.y);glowBurst(L.px+s*.34,L.py+1.3,L.pz+c*.34,0xd8d8d8,1,.35)}if(near&&(trnSnd-=dt)<=0){trnSnd=1.1/T.v;if(ac)try{noiseHit(.07,220,.05,1.5)}catch(e){}}
      if(T.v>2.5)for(const m of mobs){if(m.dead||m.tame||m.owned||m.type==='villager')continue;for(const q of G.cars)if(Math.hypot(m.p.x-q.px,m.p.z-q.pz)<.8&&Math.abs(m.p.y-q.py)<1.2&&m.hurtT<=0){hurtMob(m,4,{x:q.px,y:q.py,z:q.pz})}}}
    const r=P.riding;if(r&&r.trn===T){if(!G.cars.includes(r)){P.riding=null;continue}P.p.set(r.px,r.py+(r.i?.42:.12),r.pz);P.v.set(0,0,0);P.fallY=null;P.water=false}}
  for(const T of[...trnGfx.keys()])if(!trnAll().includes(T))trnHide(T)}
/* ---- 畫面 ---- */
const trnB=(a,t,on,dis,x='')=>`<button type="button" data-a="${a}"${on==null?'':` aria-pressed="${on}"`}${dis?' disabled':''}${x}>${t}</button>`;
function renderTrain(){const T=trnCur;if(!T||!trnAll().includes(T))return;const n=T.w.reduce((s,w)=>s+w.filter(Boolean).length,0),coal=countItem(COALI)+countItem(CHARCOAL),here=T.s.findIndex(s=>s[0]===T.x&&s[1]===T.y&&s[2]===T.z);
  $('#trnbody').innerHTML=`${trnMsg?`<p role="status">${trnMsg}</p>`:''}<h3>速度</h3><div class="mtb trg">${['停下','慢慢開','全速'].map((t,i)=>trnB('g'+i,t,T.g===i)).join('')}${trnB('turn','掉頭')}</div>
  <h3>燃料</h3><div class="trf"><i class="petbar"><u style="width:${T.f/TRNFUEL*100}%"></u></i><span>還能跑 ${T.f>=60?Math.floor(T.f/60)+' 分鐘':Math.ceil(T.f)+' 秒'}</span></div><div class="mtb">${trnB('coal',survival()?'加煤（身上 '+coal+' 個）':'加滿',null,T.f>TRNFUEL-20||survival()&&!coal)}</div>
  <h3>車站</h3>${T.s.map((s,i)=>`<div class="trs"><b>第 ${i+1} 站${i===here?'・在這裡':''}</b><div>${trnB('k'+i,TRNST[s[3]])}${trnB('x'+i,'拿掉')}</div></div>`).join('')||'<p>把火車開到想停的地方，停下來，再按下面的按鈕設成車站。車站旁邊兩格內的箱子和木桶可以裝貨、卸貨。</p>'}<div class="mtb">${trnB('st','把這裡設成車站',null,here>=0||T.s.length>=8||T.v>0)}</div>
  <h3>車廂</h3>${T.w.length?`<div class="mtb">${T.w.map((w,i)=>trnB('w'+i,'第 '+(i+1)+' 節・'+w.filter(Boolean).length+'/27')).join('')}</div>`:'<p>還沒有車廂。拿著載貨車廂，對火車旁邊的鐵軌使用就能接上。</p>'}<div class="mtb">${trnB('ride','上車',null,!!P.riding).replace('<button','<button class="go"')}</div>`}
function trnAct(a){const T=trnCur,i=+a.slice(1);trnMsg='';if(!T||!trnAll().includes(T))return;if(/^g\d$/.test(a)){T.g=i;if(i&&T.f<=0)trnMsg='沒有燃料，先加煤';else if(i&&!T.v)trnWhistle()}else if(a==='turn'){T.d*=-1;T.v=0;T.si=-1}
  else if(a==='coal'){if(!survival())T.f=TRNFUEL;else for(const id of[COALI,CHARCOAL]){const n=Math.min(countItem(id),Math.max(0,Math.floor((TRNFUEL-T.f)/FUEL[id])));if(n>0){takeItem(id,n);T.f+=n*FUEL[id]}}refreshHUD()}
  else if(a==='st'){if(T.s.length<8&&!(T.v>0)){T.s.push([T.x,T.y,T.z,0]);T.t=.5;if(!trnCars(T)){T.s.pop();trnMsg='後面的鐵軌太短，往前開一點再設'}else T.si=T.s.length-1}}
  else if(/^k\d$/.test(a))T.s[i][3]=(T.s[i][3]+1)%3;else if(/^x\d$/.test(a)){T.s.splice(i,1);T.si=-1}
  else if(/^w\d$/.test(a)){openInv(2,null,{s:T.w[i],trn:1});$('#invtitle').textContent='第 '+(i+1)+' 節車廂';return}
  else if(a==='ride'){const G=trnGfx.get(T);if(G&&!P.riding){P.riding=G.cars[0];P.fly=false;snd('place');setUI(null,true);if(touchMode)touchUI();toast(touchMode?'按跳躍下車':'按空白鍵下車')}return}dirtySave=true}
{const box=document.createElement('div');box.id='trnbox';box.className='ov';box.hidden=true;box.innerHTML='<div class="board"><div class="ckhead"><h2>火車</h2><button id="trnclose" type="button" aria-label="關閉">✕</button></div><div id="trnbody"></div></div>';$('#letterbox').after(box);$('#trnclose').addEventListener('click',()=>setUI(null,true));
  box.addEventListener('click',e=>{if(e.target===box){setUI(null,true);return}const b=e.target.closest('button');if(!b||b.disabled||b.id==='trnclose')return;snd('pop');trnAct(b.dataset.a);if(ui==='trn'){const B=$('#trnbody'),y=B.scrollTop;renderTrain();B.scrollTop=y}});
  addEventListener('load',()=>{const su=setUI;setUI=function(u,...r){if(u==='trn')renderTrain();return su(u,...r)};const f=tickCarts;tickCarts=function(dt){f(dt);if(!copGuest())tickTrains(dt)};
    const cr=cartRay;cartRay=function(max){let best=cr(max);const o=camera.position;for(const G of trnGfx.values())for(const c of G.cars){if(P.riding===c)continue;const lo=[c.px-.5,c.py,c.pz-.5],hi=[c.px+.5,c.py+1.1,c.pz+.5],O=[o.x,o.y,o.z],D=[rdir.x,rdir.y,rdir.z];let a=0,b=max,ok=true;for(let k=0;k<3&&ok;k++){if(Math.abs(D[k])<1e-9){ok=O[k]>=lo[k]&&O[k]<=hi[k];continue}let p=(lo[k]-O[k])/D[k],q=(hi[k]-O[k])/D[k];if(p>q)[p,q]=[q,p];a=Math.max(a,p);b=Math.min(b,q);ok=a<=b}if(ok&&(!best||a<best.t))best={cart:c,t:a}}return best};
    const mc=mountCart;mountCart=function(c){if(!c.trn)return mc(c);const s=inv[slot];if(s&&s.id===WAGON){trnPlace({b:RAIL,x:Math.floor(c.px),y:Math.floor(c.py),z:Math.floor(c.pz)},WAGON);return}trnCur=c.trn;trnMsg='';if(c.i)trnAct('w'+(c.i-1));else setUI('trn')};const rc=removeCart;removeCart=function(c,d){if(c.trn)return trnTake(c);return rc(c,d)};
    const nw=newWorld;newWorld=function(...a){for(const T of[...trnGfx.keys()])trnHide(T);trnCur=null;return nw(...a)}})}
