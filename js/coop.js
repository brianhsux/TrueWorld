'use strict';
/* 兩人同玩：兩台裝置在同一個網路上用 WebRTC 直接連線，沒有伺服器，靠互傳一段連線碼配對。
   開房間的人（主人）的世界是準的：怪物、天氣、時間和箱子都由他那邊計算；客人這邊只負責自己的角色、挖放方塊和收到的畫面。
   客人原本的世界會先存好，作客期間完全不寫存檔（saveFrozen），離開就重新載入回到自己的世界；客人的背包記在主人的存檔裡（ST.cog）。
   訊息都是 JSON：可靠通道 c 送事件，不可靠通道 u 送位置。對方送來的每一樣東西都要檢查過才用 */
const COPV=1,COPCH=16000,COPSAY=['跟我來','等我一下','這裡有東西','救命！','謝謝','好'];
let copRole='',copPC=null,copC=null,copU=null,copStep='',copCode='',copMsg='',copLive=false,copP=null,copIn=false,copVic=null,copKill=false,copAge=0,copBusy=false;
let copT=0,copMT=0,copSlow=0,copSeq=0,copGot=[],copLock='',copOpen='',copSent='',copNew=new Set();const copEd=new Map(),copMobs=new Map();
const copOn=()=>copLive,copHost=()=>copLive&&copRole==='host',copGuest=()=>copRole==='guest'&&(copLive||copBusy);
const copName=()=>{try{return(localStorage.getItem('copname')||'').slice(0,10)||'朋友'}catch(e){return'朋友'}},copGid=(()=>{let v='';try{v=localStorage.getItem('copgid')||'';if(!/^[a-z0-9]{8,20}$/.test(v)){v=Math.random().toString(36).slice(2,12).padEnd(10,'0');localStorage.setItem('copgid',v)}}catch(e){v='guest00000'}return v})();
const copOK=typeof RTCPeerConnection==='function'&&zOK,copNum=(v,a,b)=>typeof v==='number'&&v>=a&&v<=b,copXYZ=q=>Array.isArray(q)&&copNum(q[0],-1e6,1e6)&&copNum(q[1],-200,400)&&copNum(q[2],-1e6,1e6);
/* ---- 連線碼：把 SDP 壓縮成網址安全的文字 ---- */
async function copPack(d){const b=await deflate(d.sdp);let s='';for(const v of b)s+=String.fromCharCode(v);return(d.type==='offer'?'TWA-':'TWB-')+btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function copUnpack(t,type){try{const m=new RegExp((type==='offer'?'TWA':'TWB')+'-([\\w-]{40,8000})').exec(String(t).replace(/\s+/g,''));if(!m)return null;const s=atob(m[1].replace(/-/g,'+').replace(/_/g,'/')),sdp=new TextDecoder().decode(zInflate(Uint8Array.from(s,c=>c.charCodeAt(0))));return/^v=0/.test(sdp)&&/m=application/.test(sdp)&&sdp.length<20000?{type,sdp}:null}catch(e){return null}}
function copPeer(){copStop(true);const pc=copPC=new RTCPeerConnection({iceServers:[]});pc.onconnectionstatechange=()=>{if(pc!==copPC)return;if(pc.connectionState==='failed')copLost(copLive?'連線斷了':'連不上。兩台裝置要在同一個 Wi-Fi，而且都停在這個畫面')};return pc}
const copGather=pc=>new Promise(r=>{if(pc.iceGatheringState==='complete')return r();const t=setTimeout(r,4000);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);r()}})});
function copWire(ch){if(ch.label==='u')copU=ch;else{copC=ch;ch.onopen=copHello;ch.onclose=()=>{if(ch===copC)copLost('連線斷了')}}ch.onmessage=e=>{if(ch!==copC&&ch!==copU||typeof e.data!=='string'||e.data.length>200000)return;let m;try{m=JSON.parse(e.data)}catch(_){return}if(m&&typeof m==='object')try{copGotMsg(m)}catch(err){console.warn('同玩訊息',err)}}}
async function copMake(){if(!copOK||copBusy)return;copBusy=true;copRole='host';copMsg='';copStep='wait';renderCop();try{const pc=copPeer();copRole='host';copWire(pc.createDataChannel('c'));copWire(pc.createDataChannel('u',{ordered:false,maxRetransmits:0}));await pc.setLocalDescription(await pc.createOffer());await copGather(pc);copCode=await copPack(pc.localDescription);copStep='host'}catch(e){console.warn(e);copStop(true);copMsg='這個瀏覽器不能開房間'}copBusy=false;renderCop()}
async function copAnswer(t){const d=copUnpack(t,'offer');if(!d){copMsg='這段連線碼不對，要貼對方開房間時產生的整段文字';renderCop(1);return}copStep='wait';renderCop();try{const pc=copPeer();copRole='guest';pc.ondatachannel=e=>copWire(e.channel);await pc.setRemoteDescription(d);await pc.setLocalDescription(await pc.createAnswer());await copGather(pc);copCode=await copPack(pc.localDescription);copMsg='';copStep='guest'}catch(e){console.warn(e);copStop(true);copMsg='這段連線碼不能用，請對方重新開房間'}renderCop()}
async function copAccept(t){const d=copUnpack(t,'answer');if(!d||!copPC){copMsg='這段回覆碼不對，要貼朋友那邊產生的整段文字';renderCop(1);return}try{await copPC.setRemoteDescription(d);copMsg='連線中…';renderCop()}catch(e){copMsg='這段回覆碼不能用，請重新開房間';renderCop()}}
function copSend(m){if(copC&&copC.readyState==='open')copC.send(JSON.stringify(m))}
function copFast(m){if(copU&&copU.readyState==='open'&&copU.bufferedAmount<60000)copU.send(JSON.stringify(m))}
const copLook=()=>[look.s,look.h,look.t,look.p];
function copHello(){copAge=performance.now();copSend({k:'hi',v:COPV,b:BL.filter(Boolean).length,i:Object.keys(IT).length,n:copName(),g:copGid,lk:copLook()})}
/* ---- 世界：主人把整個世界切成小段送過去 ---- */
function copWorld(g){dirtySave=true;save();const s=JSON.parse(lastSaveTxt);for(const k of['inv','armor','pets','cgs','sgs','igs','hrs','nmd','fox','boats','expl','qd','bcn'])delete s[k];if(s.st)s.st={...s.st,cog:0,mates:0,td:0,trains:0,pno:0,brd:0,gft:0,kyp:0,kyc:0,frd:0,isk:0,snb:0,arc:0,din:0,jig:0,auc:0,rcl:0,gsh:0,ftb:0,bkb:0,pza:0,bwl:0,cnn:0,rdo:0,glf:0,eco:0,dlv:0,prc:0,det:0,bots:0,blv:0,vby:0,nmk:0,gfs:0,nsk:0,hjp:0,gbh:0,pss:0,clw:0,zps:0,bnc:0,dmn:0,tcp:0,wvn:0,hc:0,hcEnd:0};s.carts=[];s.p=[P.p.x,P.p.y,P.p.z];s.hp=20;s.food=20;s.fx={};s.xp=[0,0];s.boats=[];s.set=null;s.R=0;const t=JSON.stringify(s),n=Math.ceil(t.length/COPCH);for(let i=0;i<n;i++)copSend({k:'w',i,n,t:t.slice(i*COPCH,(i+1)*COPCH)});const o=ST.cog&&ST.cog[g];copSend({k:'me',d:o||null})}
async function copEnter(txt){copBusy=true;dirtySave=true;save();if(!await storeSaveNow(lastSaveTxt)){copSend({k:'by'});copBusy=false;copLost('沒辦法先存好你的世界，所以沒有加入');return}
  saveFrozen=true;zSeq++;const s=JSON.parse(txt);copIn=true;try{clearMobs();wtNext=s.st&&s.st.wt|0;hcNext=0;newWorld(s.seed);achieved.clear();if(!load(txt))throw Error('load');ST.cog=0;clearMobs();inv.fill(null);armor.fill(null);const d=copMine;copMine=null;if(d)copWear(d);else{addItem(WPICK,1);addItem(WSWORD,1);addItem(TORCH,16);addItem(BREAD,5)}P.v.set(0,0,0);P.fallY=null;ready=false;tkey='';refreshHUD();drawBar();syncModeButtons()}catch(e){console.warn('進入同玩世界失敗',e);copStep='on';copLost('進不去這個世界，先回到自己的世界');return}finally{copIn=false}
  copBusy=false;copLive=true;copStep='on';started=true;setUI(null);toast('來到'+copP.n+'的世界了！這裡的東西不會帶回你的世界');achieve('coop');copSend({k:'in'})}
let copMine=null;
const copStk=a=>{if(!Array.isArray(a)||!(isBlock(a[0])&&BL[a[0]]||IT[a[0]])||!copNum(a[1],1,999))return null;const s={id:a[0],n:Math.min(a[1]|0,maxStack(a[0]))};if(copNum(a[2],0,1e5))s.d=a[2];if(a[3]&&typeof a[3]==='object'){const e={};for(const k in a[3])if(ENCH[k]&&copNum(a[3][k],1,9))e[k]=a[3][k];if(Object.keys(e).length)s.e=e}return s},copRaw=s=>s?[s.id,s.n,s.d??null,s.e||null]:null;
const copSelf=()=>({inv:inv.map(copRaw),ar:armor.map(copRaw),hp:P.hp,food:P.food,sat:P.sat,xp:[P.xp,P.lvl],p:[P.p.x,P.p.y,P.p.z]});
function copWear(d){(d.inv||[]).slice(0,36).forEach((a,i)=>inv[i]=copStk(a));(d.ar||[]).slice(0,4).forEach((a,i)=>{const s=copStk(a);armor[i]=s&&IT[s.id]&&IT[s.id].armor?s:null});if(copNum(d.hp,1,20))P.hp=d.hp;if(copNum(d.food,0,20))P.food=d.food;if(Array.isArray(d.xp)){P.xp=+d.xp[0]||0;P.lvl=d.xp[1]|0}if(copXYZ(d.p))P.p.set(...d.p)}
/* ---- 收到的訊息 ---- */
function copGotMsg(m){copAge=performance.now();const H=copRole==='host';
  if(m.k==='hi'){if(m.v!==COPV||m.b!==BL.filter(Boolean).length||m.i!==Object.keys(IT).length){copLost('兩邊的遊戲版本不一樣，都重新整理一次再連');return}const lk=(Array.isArray(m.lk)?m.lk:[]).map((v,i)=>copNum(v,0,LKC['shtp'[i]][1].length-1)?v|0:0);while(lk.length<4)lk.push(0);copP={n:String(m.n||'朋友').slice(0,10),g:/^[a-z0-9]{8,20}$/.test(m.g)?m.g:'guest00000',lk,p:new THREE.Vector3(P.p.x,P.p.y,P.p.z),to:new THREE.Vector3(P.p.x,P.p.y,P.p.z),yaw:0,pit:0,hp:20,h:0,ar:[0,0,0,0],R:null,ok:false};if(H)copWorld(copP.g);else{copMsg='正在下載'+copP.n+'的世界…';copGot=[];renderCop()}return}
  if(!copP)return;
  if(m.k==='w'&&!H&&!copLive){if(!copNum(m.i,0,4000)||!copNum(m.n,1,4000)||typeof m.t!=='string')return;copGot[m.i]=m.t;if(copStep==='guest'){copMsg='正在下載'+copP.n+'的世界… '+Math.round((m.i+1)/m.n*100)+'%';const e=$('#copmsg');if(e)e.textContent=copMsg}if(m.i===m.n-1)copGot.full=copGot.join('');return}
  if(m.k==='me'){if(H){if(m.d&&JSON.stringify(m.d).length<40000){ST.cog={...(ST.cog||{}),[copP.g]:m.d};dirtySave=true}}else if(!copLive&&copGot.full){copMine=m.d;const t=copGot.full;copGot=[];copEnter(t)}return}
  if(m.k==='in'&&H){copLive=true;copStep='on';copMobs.clear();copNew.clear();toast(copP.n+'來你的世界玩了！');achieve('coop');if(ui==='coop')setUI(started?null:'menu');return}
  if(m.k==='by'){copLost(copP.n+'離開了');return}if(!copLive)return;
  if(m.k==='p'){if(!copXYZ(m.p))return;copP.ok=true;copP.to.set(...m.p);if(copP.p.distanceTo(copP.to)>8)copP.p.copy(copP.to);copP.yaw=+m.y||0;copP.pit=+m.t||0;copP.hp=copNum(m.h,0,20)?m.h:20;copP.sn=!!m.s;copP.fly=!!m.f;if(m.w)copP.sw=.28;const id=m.i|0;copP.h=isBlock(id)&&BL[id]||IT[id]?id:0;copP.ar=[0,1,2,3].map(i=>{const v=m.a&&m.a[i]|0;return IT[v]&&IT[v].armor?v:0});return}
  if(m.k==='b'){if(Array.isArray(m.l))copBlocks(m.l);return}
  if(m.k==='it'){const s=copStk(m.s);if(s&&copXYZ(m.p))copSpawnIt(s,m.p);return}
  if(m.k==='xp'){if(copNum(m.n,0,500))addXP(m.n);return}
  if(m.k==='ar'){if(copXYZ(m.p)&&copXYZ(m.v))copArrowFx(m.p,m.v);return}
  if(m.k==='kp'||m.k==='kr'){kypGot(m);return}if(m.k==='wg'){wguGot(m);return}if(m.k==='sl'){sglGot(m);return}if(m.k==='bk'){bkbGot(m);return}if(m.k==='fb'){ftbGot(m);return}if(m.k==='bw'){bwlGot(m);return}if(m.k==='fw'){fwkGot(m);return}if(m.k==='sm'){sksGot(m);return}if(m.k==='bt'){botGot(m);return}if(m.k==='zp'){zplGot(m);return}if(m.k==='dm'){dmnGot(m);return}if(m.k==='gb'){gbhGot(m);return}if(m.k==='bg'){bgnGot(m);return}
  if(m.k==='gw'||m.k==='go'||m.k==='gt'){gftMsg(m);return}
  if(m.k==='cn'&&!H){if(copXYZ(m.p)&&copXYZ(m.v)&&CNAMMO.includes(m.i))cnFx(m);return}
  if(m.k==='say'){toast(copP.n+'：'+String(m.t).slice(0,40));snd('pop');copLog(copP.n,String(m.t).slice(0,40));return}
  if(m.k==='op'){copAskBox(m);return}if(m.k==='bx'){copBox(m);return}if(m.k==='cl'){if(copLock===m.q)copLock='';return}
  if(H){if(m.k==='hit')copHit(m);return}
  if(m.k==='tm'){if(copNum(m.t,0,1))time=m.t;if(copNum(m.w,0,3)){weather=m.w|0;weatherT=99}if(copNum(m.d,0,1e6))ST.days=m.d;if(m.m==='survival'||m.m==='creative'){if(mode!==m.m){mode=m.m;if(survival())P.fly=false;syncModeButtons();refreshHUD()}}diff=copNum(m.f,0,3)?m.f:diff;cpqBlood(!!m.b)}
  else if(m.k==='mn')copMobNew(m);else if(m.k==='mm'){if(Array.isArray(m.l))copMobMove(m)}
  else if(m.k==='dmg'){if(!copNum(m.n,0,60)||dead)return;if(m.r&&copXYZ(m.r)&&shieldBlock(m.r[0],m.r[2]))return;damage(armorHit(m.n),String(m.y||'').slice(0,30));if(m.q)poisonP(Math.min(20,+m.q||0))}}
const copSpawnIt=(s,p)=>{copIn=true;try{spawnItem(s.id,s.n,...p,undefined,undefined,undefined,s.d,s.e)}finally{copIn=false}};
/* ---- 方塊 ---- */
function copBlocks(L){const after=[];copIn=true;try{batch(()=>{for(const q of L.slice(0,4000)){const[x,y,z,b,m,p]=q;if(![x,y,z,b].every(Number.isInteger)||y<1||y>=HX||b<0||b&&!isBlock(b))continue;const k=MK(x,y,z);if(copNum(m,0,4095))meta.set(k,m);else meta.delete(k);if(p)plants.set(k,1);else plants.delete(k);const o=getBlock(x,y,z);
    if(!setBlock(x,y,z,b)){const c=K(x>>4,z>>4);let e=edits.get(c);if(!e)edits.set(c,e=new Map());e.set((x&15)+(z&15)*CS+y*CSCS,b);continue}
    if(b===AIR&&o&&Math.hypot(x-P.p.x,z-P.p.z)<24&&L.length<30)burst(x,y,z,isLiq(o)?GLASS:o,6);if(copRole==='host')after.push([x,y,z,b,o,k])}})}finally{copIn=false}dirtySave=true;
  // 連帶的變化（水流、掉落的沙子、電路）只由主人算，算出來的方塊會照常送給客人
  for(const[x,y,z,b,o,k]of after){if(b===AIR||isLiq(b))waterCheck(x,y,z);checkFall(x,b===SAND?y:y+1,z);if(CIRC.has(b)||CIRC.has(o))recompute(x,y,z);if(b===BUTTON&&meta.get(k)&1)btnT.set(k,1.2);if(b===DAYSEN)addDaySensor(x,y,z);if(b===RDRX){rdRx.add(k);rdDirty=true}if(o===GIFTB&&b!==GIFTB)gftDrop(k,x,y,z,false,true);if(o!==b&&(o===CHEST||o===BARREL))chests.delete(k);if((o===FURNACE||o===FURNACE_LIT)&&b!==FURNACE&&b!==FURNACE_LIT)furnaces.delete(k)}}
function copFlush(){if(!copEd.size)return;const L=[];for(const[k,[x,y,z]]of copEd){const m=meta.get(k);L.push([x,y,z,getBlock(x,y,z),m??null,plants.has(k)?1:0]);copEd.delete(k);if(L.length>=1500)break}copSend({k:'b',l:L})}
/* ---- 箱子和熔爐：一次一個人用，內容以主人的為準 ---- */
const copStore=q=>q[0]==='f'?getFurnace(q.slice(2)):getChest(q.slice(2)),copKeyOK=q=>typeof q==='string'&&/^[cf]:-?\d+,\d+,-?\d+$/.test(q);
const copState=q=>{const o=copStore(q);return{k:'bx',q,s:o.s.map(copRaw),...(q[0]==='f'?{f:[o.burn,o.burnMax,o.prog]}:{})}};
function copAskBox(m){if(!copKeyOK(m.q))return;if(copOpen===m.q){copSend({k:'bx',q:m.q,no:1});return}copLock=m.q;if(copRole==='host'){const[x,,z]=m.q.slice(2).split(',').map(Number);copSend(loadedAt(x,z)||(m.q[0]==='f'?furnaces:chests).has(m.q.slice(2))?copState(m.q):{k:'bx',q:m.q,yo:1})}}
function copBox(m){if(!copKeyOK(m.q))return;if(m.no){if(copOpen===m.q){copOpen='';closeInv();setUI(null);toast(copP.n+'正在用')}return}if(m.yo)copWait(false);if(m.yo||!Array.isArray(m.s))return;const o=copStore(m.q);for(let i=0;i<o.s.length;i++)o.s[i]=copStk(m.s[i]);if(m.q[0]==='f'&&Array.isArray(m.f))[o.burn,o.burnMax,o.prog]=m.f.map(v=>+v||0);dirtySave=true;if(copOpen===m.q){copWait(false);copSent=JSON.stringify(copState(m.q));renderInv()}}
function copBoxTick(){let q='';if(ui==='inv'){if(curFurn){for(const[k,f]of furnaces)if(f===curFurn){q='f:'+k;break}}else if(curChest&&!curChest.bag&&!curChest.saddle&&!curChest.bot)for(const[k,c]of chests)if(c===curChest){q='c:'+k;break}}
  if(q!==copOpen){if(copOpen){copSend(copState(copOpen));copSend({k:'cl',q:copOpen})}copOpen=q;if(q){if(copLock===q){copOpen='';closeInv();setUI(null);toast(copP.n+'正在用');return}copSent=JSON.stringify(copState(q));copSend({k:'op',q});if(copRole==='guest')copWait(true)}else copWait(false);return}
  if(q){const o=copState(q),t=JSON.stringify({...o,f:0}),l=JSON.stringify({...JSON.parse(copSent),f:0});if(t!==l){copSent=JSON.stringify(o);copSend(o)}}}
/* ---- 怪物：主人送，客人照著擺 ---- */
/* 客人剛打開箱子時，等主人回覆內容才能動，免得改動被蓋掉 */
let copWaitT=0;const copWait=v=>{clearTimeout(copWaitT);$('#inv').classList.toggle('copwait',v);if(v)copWaitT=setTimeout(()=>copWait(false),3000)};
/* 客人在主人附近時，世界的變化全由主人算；離太遠（主人那邊沒載入）才自己算 */
const copSlave=()=>copRole==='guest'&&copLive&&copP&&copP.p.distanceTo(P.p)<44;
let copCid=0;
function copMobSend(){const L=[];for(const m of mobs){if(m.p.distanceTo(copP.p)>58||L.length>=60)continue;if(!m.cid)m.cid=++copCid;if(!copNew.has(m.cid)){copNew.add(m.cid);const d=m.md;copSend({k:'mn',i:m.cid,t:m.type,h:m.hp,l:m.label||(d?d.n:''),pf:m.prof||'',b:m.baby>0?1:0,tm:m.tame||m.owned?1:0,d:d?{c:d.c,lk:d.lk,w:d.w?d.w.id:0,ar:d.ar.map(s=>s?s.id:0)}:0})}
    L.push([m.cid,Math.round(m.p.x*50),Math.round(m.p.y*50),Math.round(m.p.z*50),Math.round(m.yaw*50),Math.round(m.hp*2),(m.hurtT>0?1:0)|(m.dead?2:0)|(m.md&&m.md.dn>0?4:0)|(m.R.root.visible?0:8)|(m.lie?16:0)])}copFast({k:'mm',n:++copSeq,l:L})}
function copMobNew(m){if(!copNum(m.i,1,1e9)||!Object.hasOwn(MOBDEF,m.t)||copMobs.has(m.i)||copMobs.size>150)return;let d=null;if(m.t==='mate'&&m.d&&Array.isArray(m.d.lk)){const st=i=>IT[i]?{id:i,n:1}:null;d={c:copNum(m.d.c,0,2)?m.d.c|0:0,lk:[5,6,7,5].map((x,i)=>copNum(m.d.lk[i],0,x)?m.d.lk[i]|0:0),w:st(m.d.w),ar:[0,1,2,3].map(i=>st(m.d.ar&&m.d.ar[i]))};cpnBuild=d}
  copIn=true;try{const b=spawnMob(m.t,0,-50,0);b.cid=m.i;b.hp=+m.h||1;b.label=m.l?String(m.l).slice(0,16):undefined;if(PROF[m.pf]){b.prof=m.pf;b.R.mats[0].color.setHex(PROF[m.pf].col)}if(m.b)b.R.root.scale.multiplyScalar(.6);if(d)cpnDress(b.R,d);b.owned=!!m.tm;b.to=new THREE.Vector3();b.R.root.visible=false;b.seen=performance.now();copMobs.set(m.i,b)}finally{copIn=false;cpnBuild=null}}
function copMobMove(m){if(!copNum(m.n,0,1e12)||m.n<=copSeq)return;copSeq=m.n;const now=performance.now();for(const q of m.l.slice(0,80)){const b=copMobs.get(q[0]);if(!b||!q.every(v=>Number.isFinite(v)))continue;b.to.set(q[1]/50,q[2]/50,q[3]/50);if(b.p.distanceTo(b.to)>6)b.p.copy(b.to);b.toY=q[4]/50;b.hp=q[5]/2;if(q[6]&1)b.hurtT=.25;if(q[6]&2&&!b.dead)b.dead=.6;b.dn=q[6]&4;b.lie=!!(q[6]&16);b.R.root.visible=!(q[6]&8);b.seen=now}}
/* 客人這邊的怪物每幀：平滑移動、擺動手腳；不是主人送來的一律拿掉 */
function copPuppets(dt){const now=performance.now();for(let i=mobs.length-1;i>=0;i--){const b=mobs[i];if(!b.cid||!copMobs.has(b.cid)){removeMob(b);continue}if(now-b.seen>1500){copMobs.delete(b.cid);removeMob(b);continue}const k=Math.min(1,dt*12),ox=b.p.x,oz=b.p.z;b.p.lerp(b.to,k);const dy=((b.toY-b.yaw+Math.PI*3)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;b.yaw+=dy*k;b.hurtT=Math.max(0,b.hurtT-dt);
    const sp=Math.min(4,Math.hypot(b.p.x-ox,b.p.z-oz)/Math.max(dt,.001));b.walk+=dt*sp*4;const s=Math.sin(b.walk)*Math.min(1,sp)*.7,L=b.R.legs;if(L)L.forEach((g,j)=>{if(b.D.climb)g.rotation.y=Math.sin(b.walk+j*1.3)*.35*Math.min(1,sp);else g.rotation.x=(j%2?s:-s)*(j>1&&L.length===4?-1:1)});if(b.R.wings){const f=Math.sin(now/40)*.9;b.R.wings[0].rotation.z=f;b.R.wings[1].rotation.z=-f}
    b.R.root.position.copy(b.p);b.R.root.rotation.y=b.yaw;b.R.root.rotation.z=b.dead?1.4:b.dn?1.35:0;for(const m of b.R.mats)m.emissive.setRGB(b.hurtT>0?.6:0,0,0);if(b.lie)vllLie(b);else if(b.lay)vllUp(b);if(b.dead){b.dead-=dt;if(b.dead<=0){burst(b.p.x-.5,b.p.y,b.p.z-.5,WOOL,12,1.5);copMobs.delete(b.cid);removeMob(b)}}}}
function copHit(m){if(!copNum(m.n,0,80))return;const b=mobs.find(q=>q.cid===m.i);if(!b||b.dead||b.tame||b.owned||b.p.distanceTo(copP.p)>50)return;copKill=true;try{hurtMob(b,m.n,copXYZ(m.p)?{x:m.p[0],y:m.p[1],z:m.p[2],arrow:!!m.a}:null);if(m.f&&!b.D.fire)b.fireT=4}finally{copKill=false}}
/* 主人這邊：比較靠近客人的怪物改追客人（mobs.js 的主迴圈會問） */
const copAim=mb=>copRole==='host'&&copLive&&copP&&copP.ok&&copP.hp>0&&!mb.tame&&!mb.owned&&mb!==P.riding&&(dead||copP.p.distanceTo(mb.p)<P.p.distanceTo(mb.p));
/* ---- 對方的角色 ---- */
function copBody(){const p=copP;if(!p.R){cpnBuild={c:0,lk:p.lk};const sm=curMats;try{p.R=buildMob('mate')}finally{cpnBuild=null;curMats=sm}scene.add(p.R.root);p.walk=0;const c=document.createElement('canvas');c.width=256;c.height=56;const g=c.getContext('2d');g.font='700 34px sans-serif';g.textAlign='center';const w=Math.min(250,g.measureText(p.n).width+28);g.fillStyle='rgba(20,30,40,.6)';g.fillRect(128-w/2,4,w,48);g.fillStyle='#bfe8ff';g.fillText(p.n,128,40,230);p.tag=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false,depthWrite:false,transparent:true,fog:false}));p.tag.renderOrder=20;p.tag.scale.set(1.5,.33,1);p.tag.position.y=2.25;p.R.root.add(p.tag)}return p.R}
function copDraw(dt){const p=copP,R=copBody(),ox=p.p.x,oz=p.p.z;p.p.lerp(p.to,Math.min(1,dt*12));const key=p.h+'|'+p.ar;if(key!==p.key){p.key=key;cpnDress(R,{c:0,w:p.h&&!isBlock(p.h)?{id:p.h}:null,ar:p.ar.map(i=>i?{id:i}:null)});if(p.h&&isBlock(p.h)||!p.h){const o=R.hold.children[0];if(!p.h)o.visible=false;else o.material.map=isPlant(p.h)?tileTex(FACES[p.h][0]):itemTexB(p.h)}}
  const sp=Math.min(6,Math.hypot(p.p.x-ox,p.p.z-oz)/Math.max(dt,.001));p.walk+=dt*sp*3;const s=Math.sin(p.walk)*Math.min(1,sp/2)*.75;R.legs[0].rotation.x=s;R.legs[1].rotation.x=-s;p.sw=Math.max(0,(p.sw||0)-dt);R.mtArms[0].rotation.x=p.sw>0?-.4-Math.sin((1-p.sw/.28)*Math.PI)*1.5:-s*.8-(p.h?.35:0);R.mtArms[1].rotation.x=s*.8;R.head.rotation.x=-p.pit*.7;
  R.root.visible=p.ok&&Math.abs(p.p.x-P.p.x)<220;R.root.position.copy(p.p);R.root.rotation.y=p.yaw+Math.PI;R.root.rotation.z=p.hp<=0?1.4:0;p.tag.material.opacity=p.sn?.35:1}
const itemTexB=id=>{const k='b'+id;if(!entTex.has(k)){const im=new Image(),t=new THREE.Texture(im);t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;im.onload=()=>{t.needsUpdate=true};im.src=iconURL(id,48);entTex.set(k,t)}return entTex.get(k)};
function copArrowFx(p,v){const m=new THREE.Mesh(arrowGeo,arrowMat);scene.add(m);arrows.push({p:new THREE.Vector3(...p),v:new THREE.Vector3(...v),owner:'fx',m,stuck:0,age:0,lost:1})}
/* 主人的怪物射的箭打到客人 */
function copArrows(){for(const a of arrows){if(a.stuck||a.cg||typeof a.owner!=='object'||a.owner.disp||!a.owner.D)continue;const q=copP.p;for(let i=0;i<4;i++){const t=i*.008,x=a.p.x-a.v.x*t,y=a.p.y-a.v.y*t,z=a.p.z-a.v.z*t;if(Math.abs(x-q.x)<.45&&Math.abs(z-q.z)<.45&&y>q.y&&y<q.y+1.85){a.cg=1;a.age=9;copSend({k:'dmg',n:a.owner.D.dmg||2,y:a.owner.D.why||'被箭射中了',r:[a.p.x-a.v.x,a.p.y,a.p.z-a.v.z]});break}}}}
/* ---- 每幀 ---- */
function tickCoop(dt){if(!copLive||!copP)return;const now=performance.now();copDraw(dt);if(copRole==='host')copArrows();
  if((copT-=dt)<=0){copT=.08;copFast({k:'p',p:[P.p.x,P.p.y,P.p.z].map(v=>Math.round(v*100)/100),y:Math.round(P.yaw*100)/100,t:Math.round(P.pitch*100)/100,h:dead?0:Math.ceil(P.hp),s:sneaking()?1:0,f:P.fly?1:0,w:swingT>0?1:0,i:inv[slot]?inv[slot].id:0,a:armor.map(s=>s?s.id:0)});copFlush();copBoxTick();
    // 丟給對方的東西：落在對方腳邊就交過去
    for(let i=ents.length-1;i>=0;i--){const e=ents[i];if(!e.thrown||e.id===POUCH||e.age<.6||copP.hp<=0||e.p.distanceTo(copP.p)>1.7||e.p.distanceTo(P.p)<1.2)continue;copSend({k:'it',s:copRaw(e),p:[copP.p.x,copP.p.y+.8,copP.p.z]});scene.remove(e.mesh);ents.splice(i,1)}}
  if(copRole==='host'&&(copMT-=dt)<=0){copMT=.11;copMobSend()}
  if((copSlow-=dt)<=0){copSlow=copRole==='host'?1:8;copSend(copRole==='host'?{k:'tm',t:time,w:weather,d:ST.days||0,m:mode,f:diff,b:bloodMoon?1:0}:{k:'me',d:copSelf()})}
  if(ui==='coop'&&copStep==='on'){const e=$('#copfar');if(e)e.textContent=copFar()}
  if(now-copAge>25000)copLost('太久沒有收到'+copP.n+'的消息')}
const copFar=()=>'生命 '+Math.ceil(copP.hp)+'/20，離你 '+Math.round(copP.p.distanceTo(P.p))+' 格';
/* ---- 結束 ---- */
function copStop(quiet){const pc=copPC,b=copP&&copP.R;copPC=copC=copU=null;copLive=false;copEd.clear();copOpen=copLock='';copVic=null;if(b){scene.remove(b.root);b.root.traverse(o=>{if(o.geometry)o.geometry.dispose()})}copP=null;for(const m of mobs)delete m.cid;copMobs.clear();copNew.clear();copSeq=0;if(pc)try{pc.close()}catch(e){}copStep='';copCode='';if(!quiet)renderCop()}
let copGo=()=>location.reload();
function copLost(t){if(!copRole)return;const g=copRole==='guest'&&saveFrozen&&copStep==='on';copStop(true);copRole='';copMsg=t;toast(t);if(g){copBusy=true;try{sessionStorage.setItem('copback',t)}catch(e){}setTimeout(()=>copGo(),1200)}else if(ui==='coop')renderCop()}
function copLeave(){if(copRole==='guest'&&copLive)copSend({k:'me',d:copSelf()});copSend({k:'by'});const g=copRole==='guest';setTimeout(()=>copLost(g?'回到自己的世界':'結束同玩了'),120)}
/* ---- 畫面 ---- */
let copLogs=[];const copLog=(n,t)=>{copLogs.push([n,t]);if(copLogs.length>6)copLogs.shift();if(ui==='coop'&&copStep==='on'&&document.activeElement!==$('#copsay'))renderCop()};
function copSay(t){t=String(t).replace(/\s+/g,' ').trim().slice(0,40);if(!t||!copLive)return;copSend({k:'say',t});copLog('我',t)}
function copTo(){if(!copLive||!copP.ok)return;if(inTower()){copMsg='塔裡不能過去';renderCop();return}P.p.set(copP.p.x,copP.p.y+.1,copP.p.z);P.v.set(0,0,0);P.fallY=null;ready=false;tkey='';setUI(null,true)}
const copBox1=(id,v,ro,ph)=>`<textarea id="${id}" rows="3" ${ro?'readonly':''} placeholder="${ph}" aria-label="${ph}" autocomplete="off" spellcheck="false">${v}</textarea>`;
function renderCop(keep){const old=keep&&$('#copin')?$('#copin').value:'';const e=mbpEsc,msg=copMsg?`<p id="copmsg" role="status">${e(copMsg)}</p>`:'<p id="copmsg" role="status" hidden></p>';let h=msg;
  if(!copOK)h='<p>這個瀏覽器不支援直接連線，換新版的 Chrome 或 Safari 試試看。</p>';
  else if(copStep==='on'&&copP)h+=`<div class="coph"><b>${e(copP.n)}</b><span id="copfar">${copFar()}</span></div><div class="copq">${COPSAY.map((t,i)=>`<button type="button" data-s="${i}">${t}</button>`).join('')}</div><div class="cops"><input id="copsay" maxlength="40" placeholder="說點什麼" aria-label="說點什麼" autocomplete="off" enterkeyhint="send"><button type="button" class="cgo" data-a="say">送出</button></div>${copLogs.length?`<div class="copl">${copLogs.map(([n,t])=>`<div><b>${e(n)}</b> ${e(t)}</div>`).join('')}</div>`:''}<p>把東西丟到${e(copP.n)}腳邊就能交給對方。${copRole==='guest'?'這裡的背包會留在這個世界，下次再來還在。':'世界存在你這邊。'}</p><div class="mtb"><button type="button" data-a="to">到${e(copP.n)}身邊</button><button type="button" data-a="leave">${copRole==='guest'?'回自己的世界':'結束同玩'}</button></div>`;
  else if(copStep==='wait')h+='<p>準備中…</p>';
  else if(copStep==='host')h+=`<h3>第一步：把連線碼傳給朋友</h3>${copBox1('copcode',copCode,1,'連線碼')}<button type="button" class="cgo" data-a="copy">複製連線碼</button><h3>第二步：貼上朋友回傳的回覆碼</h3>${copBox1('copin','',0,'把回覆碼貼在這裡')}<div class="mtb"><button type="button" class="cgo" data-a="accept">連線</button><button type="button" data-a="stop">取消</button></div>`;
  else if(copStep==='guest')h+=`<h3>把這段回覆碼傳回給對方</h3>${copBox1('copcode',copCode,1,'回覆碼')}<button type="button" class="cgo" data-a="copy">複製回覆碼</button><p>對方貼上之後就會自動連線。先不要關掉這個畫面。</p><div class="mtb"><button type="button" data-a="stop">取消</button></div>`;
  else if(copStep==='join')h+=`<h3>貼上朋友傳來的連線碼</h3>${copBox1('copin','',0,'把連線碼貼在這裡')}<div class="mtb"><button type="button" class="cgo" data-a="answer">下一步</button><button type="button" data-a="stop">取消</button></div>`;
  else h+=`<p>兩台裝置連同一個 Wi-Fi 就能一起玩：一起蓋東西、打怪、分東西。兩邊直接連線，不經過任何伺服器。</p><label class="copn">我的名字<input id="copname" maxlength="10" value="${e(copName()==='朋友'?'':copName())}" placeholder="朋友" autocomplete="off" enterkeyhint="done"></label><div class="copc"><button type="button" class="cgo" data-a="make"><b>開房間</b><small>請朋友來你的世界</small></button><button type="button" class="cgo" data-a="join"><b>加入朋友</b><small>去朋友的世界玩</small></button></div><p>去別人的世界作客時，你自己的世界會先存好，離開後原封不動。</p>`;
  $('#copbody').innerHTML=h;if(old&&$('#copin'))$('#copin').value=old}
async function copCopy(){const t=$('#copcode');t.select();try{await navigator.clipboard.writeText((copStep==='host'?cpqLink():'')+copCode);copMsg=copStep==='host'&&cpqLink()?'複製好了。傳給朋友，點開連結就能加入':'複製好了，用聊天軟體傳給對方'}catch(e){copMsg='沒辦法自動複製，請長按上面的文字複製'}renderCop(1)}
{const box=document.createElement('div');box.id='coopbox';box.className='ov';box.hidden=true;box.innerHTML='<div class="board"><div class="ckhead"><h2>和朋友一起玩</h2><button id="coopclose" type="button" aria-label="關閉">✕</button></div><div id="copbody"></div></div>';$('#letterbox').after(box);const out=()=>setUI(copLive&&started?null:'menu');$('#coopclose').addEventListener('click',out);
  box.addEventListener('keydown',e=>{if(!e.target.matches('input,textarea'))return;if(e.code==='Enter'&&e.target.id==='copsay'){e.preventDefault();copSay(e.target.value);e.target.value=''}else if(e.code==='Escape'||e.code==='Enter'&&e.target.id==='copname'){e.preventDefault();e.target.blur()}e.stopPropagation()});
  box.addEventListener('change',e=>{if(e.target.id==='copname')try{localStorage.setItem('copname',e.target.value.trim().slice(0,10))}catch(_){}});
  box.addEventListener('click',e=>{if(e.target===box){out();return}const b=e.target.closest('button'),d=b&&b.dataset;if(!b)return;if(d.s!=null){copSay(COPSAY[+d.s]);return}const a=d.a;if(!a)return;snd('pop');if(a==='make')copMake();else if(a==='join'){copMsg='';copStep='join';renderCop()}else if(a==='copy')copCopy();else if(a==='accept')copAccept($('#copin').value);else if(a==='answer')copAnswer($('#copin').value);else if(a==='stop'){copStop(true);copRole='';copMsg='';renderCop()}else if(a==='say'){copSay($('#copsay').value);$('#copsay').value='';renderCop()}else if(a==='to')copTo();else if(a==='leave')copLeave()});
  addEventListener('load',()=>{const su=setUI;setUI=function(u,...r){if(u==='coop')renderCop();return su(u,...r)};
    const f=tickFurn;tickFurn=function(dt){f(dt);tickCoop(dt)};
    const sb=setBlock;setBlock=function(x,y,z,b){const v=sb(x,y,z,b);if(v&&copLive&&!copIn)copEd.set(MK(x,y,z),[x,y,z]);return v};
    // 主人：打到客人的傷害送過去，不扣主人的
    const dm=damage;damage=function(n,w){if(copVic&&copLive){copSend({k:'dmg',n,y:w,r:[copVic.p.x,copVic.p.y,copVic.p.z]});return}return dm(n,w)};
    const ah=armorHit;armorHit=function(n){return copVic?n:ah(n)};const sh=shieldBlock;shieldBlock=function(...a){return copVic?false:sh(...a)};const po=poisonP;poisonP=function(t){if(copVic){copSend({k:'dmg',n:0,q:t});return}return po(t)};const th=thornsHit;thornsHit=function(m){if(!copVic)return th(m)};
    const tm=tickMobs;tickMobs=function(dt){if(copGuest()){copPuppets(dt);return}try{return tm(dt)}finally{copVic=null}};
    // 客人打怪：送給主人算；掉落物和經驗主人會送回來
    const hm=hurtMob;hurtMob=function(mb,n,from,...r){if(copGuest()&&!copIn){if(mb.cid&&!mb.dead){mb.hurtT=.3;copSend({k:'hit',i:mb.cid,n:Math.min(80,n),p:from?[from.x,from.y||P.p.y,from.z]:0,a:from&&from.arrow?1:0,f:mb.fireT>0?1:0})}return}return hm(mb,n,from,...r)};
    const si=spawnItem;spawnItem=function(id,n,x,y,z,a,b,c,d,e){if(copKill&&copLive&&id&&n>0){copSend({k:'it',s:[id,Math.round(n),d??null,e||null],p:[x,y,z]});return}return si(id,n,x,y,z,a,b,c,d,e)};
    const sx=spawnXP;spawnXP=function(x,y,z,n){if(copKill&&copLive){copSend({k:'xp',n:Math.round(n)});return}return sx(x,y,z,n)};
    const sa=shootArrow;shootArrow=function(p,d,s,o){const r=sa(p,d,s,o),a=arrows[arrows.length-1];if(copLive&&a)copSend({k:'ar',p:[a.p.x,a.p.y,a.p.z],v:[a.v.x,a.v.y,a.v.z]});return r};
    const only=(g,no)=>function(...a){if(no())return;return g(...a)};tickVillages=only(tickVillages,copGuest);tickSpawners=only(tickSpawners,copGuest);tickPlants=only(tickPlants,copSlave);tickWater=only(tickWater,copSlave);tickCircuit=only(tickCircuit,copSlave);checkFall=only(checkFall,copSlave);recompute=only(recompute,copSlave);
    const rm=remeshAt;remeshAt=function(x,y,z){if(copLive&&!copIn)copEd.set(MK(x,y,z),[x,y,z]);return rm(x,y,z)};
    // 同玩的時候不能換世界、匯入或改模式，免得把別人的世界當成自己的
    document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#newworld,#bkimp,#bkexp,#wlbtn'+(copRole==='guest'?',.mode':''));if(t&&(copLive||copBusy)){e.preventDefault();e.stopImmediatePropagation();toast('先離開同玩，再來做這件事')}},true);
    const wk=wmMarks;wmMarks=function(){const L=wk();if(copLive&&copP&&copP.ok&&wmSame(copP.p.x,wm.x))L.push([NAMETAG,copP.n,copP.p.x,copP.p.z]);return L};
    const b=document.createElement('button');b.id='copbtn';b.type='button';b.innerHTML=`<img src="${cpnPic({c:2,lk:[1,2,3,2],w:null,ar:[null,null,null,null]})}" alt=""><b>和朋友一起玩</b><small>同一個 Wi-Fi</small>`;$('#wlbtn').after(b);b.addEventListener('click',()=>{snd('pop');setUI('coop')});
    const back=sessionStorage.getItem('copback');if(back){sessionStorage.removeItem('copback');setTimeout(()=>toast(back+'。你的世界和離開時一樣'),600)}
    addEventListener('pagehide',()=>{if(copRole==='guest'&&copLive)copSend({k:'me',d:copSelf()});if(copLive)copSend({k:'by'})})})}
