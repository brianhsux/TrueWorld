'use strict';
/* 自己的村莊：放下村莊之心就成立，一個世界一座。附近有屋頂的床決定能住幾個人，邀請村民時選職業；
   居民每天吃糧食、生產東西，存在村莊倉庫等你來領。村莊可以升級：小村以上怪物不會在附近出現，村莊會有鐵魔像守衛，城鎮的生產加倍。
   村莊之心被挖走時居民和倉庫都會保留，放到新的地方再打開就搬家。資料在 ST.town：l 等級、f 糧食、r 居民 [職業, 編號]、s 倉庫、d 結算到第幾天、n 下一個編號、off 沒有放著 */
const VLLV=[null,{n:'營地',cap:2,k:1},{n:'小村',cap:4,k:1,t:'怪物不會在附近出現',need:[[PLANKS,64],[COBBLE,64],[EMERALD,5]]},{n:'村莊',cap:6,k:1.5,t:'生產多五成，來一隻鐵魔像守衛',need:[[BRICK,32],[GLASS,24],[IINGOT,16],[EMERALD,12]]},{n:'城鎮',cap:8,k:2,t:'生產加倍，每人每天多交一顆綠寶石',need:[[GINGOT,12],[DIAMOND,4],[BOOKSH,6],[EMERALD,24]]}];
const VLJOB={farmer:[WHEATI,'小麥、紅蘿蔔，再加 6 點糧食',[[WHEATI,6],[CARROT,4]]],smith:[IINGOT,'煤炭和鐵錠',[[COALI,5],[IINGOT,3]]],fletcher:[ARROW,'箭和羽毛',[[ARROW,10],[FEATHER,3]]],fisher:[FISH,'鮮魚和鮭魚',[[FISH,5],[F_SALMON,1]]],scholar:[BOOKI,'紙和書',[[PAPER,4],[BOOKI,1]]]};
const VLR=15,VLEAT=3,VLFOOD=200;let vlT=0,vlBeds=[],vlBedT=0;
const town=()=>{const t=ST.town;return t&&!t.off?t:null},vlDist=t=>Math.hypot(t.x+.5-P.p.x,t.z+.5-P.p.z);
/* 有屋頂的床：往上六格內有實心方塊 */
function townBeds(t){const L=[];for(let y=Math.max(1,t.y-6);y<=Math.min(H-2,t.y+8);y++)for(let x=t.x-VLR;x<=t.x+VLR;x++)for(let z=t.z-VLR;z<=t.z+VLR;z++){if(getBlock(x,y,z)!==BED)continue;for(let k=1;k<=6;k++)if(SOLID[getBlock(x,y+k,z)]){L.push([x,y,z]);break}}return L}
const townCap=t=>Math.min(VLLV[t.l].cap,vlBeds.length);
/* 一天的結算：糧食不夠的人當天不工作。最多補算七天 */
function townDay(t){const k=VLLV[t.l].k,S=t.s;let fed=0;const add=(id,n)=>S[id]=Math.min(999,(S[id]||0)+n);for(const[p]of[...t.r].sort((a,b)=>(b[0]==='farmer')-(a[0]==='farmer'))){if(t.f<VLEAT)break;t.f-=VLEAT;fed++;if(p==='farmer')t.f=Math.min(VLFOOD,t.f+6);for(const[id,n]of VLJOB[p][2])add(id,Math.round(n*k));if(t.l>=4)add(EMERALD,1)}return fed}
function townSpawn(t,p,id){for(let i=0;i<30;i++){const b=vlBeds.length&&i<12?vlBeds[Math.random()*vlBeds.length|0]:[t.x,t.y,t.z],x=b[0]+(Math.random()*9|0)-4,z=b[2]+(Math.random()*9|0)-4;for(let y=b[1]+3;y>b[1]-4;y--)if(SOLID[getBlock(x,y-1,z)]&&getBlock(x,y-1,z)!==LEAVES&&getBlock(x,y,z)===AIR&&getBlock(x,y+1,z)===AIR){const m=spawnMob('villager',x+.5,y+.02,z+.5);m.prof=p;m.tk=id;m.home=[t.x+.5,t.y,t.z+.5];m.R.mats[0].color.setHex(PROF[p].col);return m}}return null}
function townGuard(t){const m=spawnMob('irong',t.x+2.5,t.y+1.1,t.z+.5);m.owned=true;m.home=[t.x+.5,t.y,t.z+.5]}
function tickTown(dt){vlT-=dt;if(vlT>0)return;vlT=2;const t=town();if(!t||!survival())return;const D=ST.days||0;
  if(t.d<D){t.d=Math.max(t.d,D-7);let fed=0,n=0;while(t.d<D){t.d++;n++;fed+=townDay(t)}dirtySave=true;if(t.r.length)toast(fed<t.r.length*n?'村莊的糧食不夠，有人沒辦法工作':'村莊的居民完成了工作，記得去領')}
  if(vlDist(t)>60||inVoid(P.p.x)!==inVoid(t.x)||!loadedAt(t.x,t.z))return;if(getBlock(t.x,t.y,t.z)!==TOWNB){t.off=1;for(const m of[...mobs])if(m.tk)removeMob(m);dirtySave=true;toast('村莊之心被移走了。放到新的地方打開，居民就會搬過去');return}
  vlBedT-=2;if(vlBedT<=0){vlBedT=20;vlBeds=townBeds(t)}
  if(vlDist(t)<48&&!(raid&&raid.c.own))for(const[p,id]of t.r)if(!mobs.some(m=>m.tk===id&&!m.dead))townSpawn(t,p,id)}
/* 打開村莊之心：第一次成立，搬走過就在這裡重新開始 */
function useTown(h){if(!survival()){toast('村莊要在生存模式才能經營');return}let t=ST.town;if(!t){t=ST.town={x:h.x,y:h.y,z:h.z,l:1,f:0,r:[],s:{},d:ST.days||0,n:1};achieve('town');snd('levelup');toast('你的村莊成立了！',true)}
  else if(t.off||getBlock(t.x,t.y,t.z)!==TOWNB&&loadedAt(t.x,t.z)){t.off=0;t.x=h.x;t.y=h.y;t.z=h.z;for(const m of[...mobs])if(m.tk)removeMob(m);toast('村莊搬到這裡了',true)}
  else if(t.x!==h.x||t.y!==h.y||t.z!==h.z){toast('你的村莊已經在 '+t.x+', '+t.z+' 了，要先把那裡的村莊之心挖走');return}
  dirtySave=true;vlBeds=townBeds(t);setUI('town')}
const VLEDIBLE=[BREAD,BPOTATO,CORN,CARROT,POTATO,TOMATO,APPLE,FISH_C,PORK_C,PIE];
/* 一次放到滿或放完；麵包之類便宜的先放 */
function townFeed(){const t=town();let n=0;for(const id of VLEDIBLE){const v=IT[id].food||1;while(t.f+v<=VLFOOD&&countItem(id)>0){takeItem(id,1);t.f+=v;n++}}if(!n){toast(t.f>VLFOOD-3?'糧倉已經滿了':'背包裡沒有可以當糧食的東西');return}snd('eat');toast('放入 '+n+' 份食物');dirtySave=true}
function townInvite(p){const t=town();if(t.r.length>=townCap(t)){toast(vlBeds.length<=t.r.length?'要再放一張有屋頂的床':'要先升級才能住更多人');return}if(countItem(EMERALD)<3){toast('需要 3 顆綠寶石');return}takeItem(EMERALD,3);const id=t.n++;t.r.push([p,id]);townSpawn(t,p,id);snd('levelup');toast('一位'+PROF[p].name+'搬進來了');achieve('town1');if(t.r.length>=8)achieve('town8');dirtySave=true}
function townLeave(id){const t=town(),i=t.r.findIndex(r=>r[1]===id);if(i<0)return;const p=t.r[i][0];t.r.splice(i,1);for(const m of[...mobs])if(m.tk===id)removeMob(m);snd('pop');toast(PROF[p].name+'搬走了');dirtySave=true}
function townTake(){const t=town();let got=0,full=false;for(const k of Object.keys(t.s)){const n=t.s[k],l=addItem(+k,n);got+=n-l;if(l>0){t.s[k]=l;full=true}else delete t.s[k]}if(got)snd('pop');toast(full?'背包滿了，剩下的還留在倉庫':'領了 '+got+' 個東西');dirtySave=true}
function townUp(){const t=town(),L=VLLV[t.l+1];if(!L||!L.need.every(([i,n])=>countItem(i)>=n)){toast('材料不夠');return}for(const[i,n]of L.need)takeItem(i,n);t.l++;snd('levelup');glowBurst(t.x+.5,t.y+1.4,t.z+.5,0xffd060,40,2.6);toast('村莊升級為'+L.n+'！',true);if(t.l===3)townGuard(t);if(t.l>=4)achieve('town4');dirtySave=true}
const vlDish=(ic,b,s,btn,ok,x='')=>`<div class="dish${ok?' ok':''}"><img src="${iconURL(ic,48)}" alt=""><div class="dinfo"><b>${b}</b><small>${s}</small>${x}</div>${btn||'<span></span>'}</div>`,vlNeed=L=>`<div class="dneed">${L.map(([id,n])=>{const h=countItem(id);return`<span class="${h>=n?'ok':''}"><img src="${iconURL(id,40)}" alt="">${iname(id)} ${Math.min(h,999)}/${n}</span>`}).join('')}</div>`;
function renderTown(){const t=town();if(!t)return;const L=VLLV[t.l],N=VLLV[t.l+1],cap=townCap(t),eat=t.r.length*VLEAT-t.r.filter(r=>r[0]==='farmer').length*6,S=Object.entries(t.s),em=countItem(EMERALD);$('#towntitle').textContent='我的村莊・'+L.n;
  let h=vlDish(BREAD,'糧食 '+t.f+'／'+VLFOOD,!t.r.length?'居民每人每天吃 '+VLEAT+' 點':eat<=0?'農夫種的夠大家吃':'每天用掉 '+eat+' 點，還能撐 '+Math.floor(t.f/eat)+' 天','<button type="button" data-tf="1">放入</button>',t.f>=eat);
  h+=vlDish(CHEST,'倉庫',S.length?'居民做好的東西':'明天早上會有東西可以領',`<button type="button" data-tk="1"${S.length?'':' disabled'}>領取</button>`,S.length,S.length?`<div class="dneed">${S.map(([i,n])=>`<span class="ok"><img src="${iconURL(+i,40)}" alt="">${iname(+i)} ×${n}</span>`).join('')}</div>`:'');
  if(N)h+=vlDish(BRICK,'升級為'+N.n,'最多住 '+N.cap+' 人。'+N.t,`<button type="button" data-tu="1"${N.need.every(([i,n])=>countItem(i)>=n)?'':' disabled'}>升級</button>`,1,vlNeed(N.need));
  h+=`<h3>居民 ${t.r.length}／${cap}<small>${vlBeds.length<L.cap?'有屋頂的床 '+vlBeds.length+' 張，多放床可以住更多人':t.l<4?'住滿後升級可以住更多人':'已經是最大的規模'}</small></h3>`;
  for(const[p,id]of t.r)h+=vlDish(VLJOB[p][0],PROF[p].name+'・'+vllNameId(id),'每天生產'+VLJOB[p][1],`<button type="button" class="bye" data-tl="${id}">送走</button>`,1);
  if(t.r.length<cap)for(const p in VLJOB)h+=vlDish(VLJOB[p][0],'邀請'+PROF[p].name,'每天生產'+VLJOB[p][1]+'。要 3 顆綠寶石',`<button type="button" data-ti="${p}"${em>=3?'':' disabled'}>邀請</button>`,em>=3);
  $('#townlist').innerHTML=h}
{const box=document.createElement('div');box.id='townbox';box.className='ov';box.hidden=true;box.innerHTML='<div class="board"><div class="ckhead"><h2 id="towntitle">我的村莊</h2><button id="townclose" type="button" aria-label="關閉">✕</button></div><div id="townlist"></div></div>';$('#letterbox').after(box);$('#townclose').addEventListener('click',()=>setUI(null,true));
  // 送走居民要按兩次，避免誤觸
  box.addEventListener('click',e=>{if(e.target===box){setUI(null);return}const b=e.target.closest('button'),d=b&&b.dataset;if(!b||b.disabled||!town())return;if(d.tf)townFeed();else if(d.tk)townTake();else if(d.tu)townUp();else if(d.ti)townInvite(d.ti);else if(d.tl){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='確定？';return}townLeave(+d.tl)}else return;renderTown();refreshHUD()});
  const hm=hurtMob;hurtMob=function(mb,...a){const was=mb&&mb.dead,v=hm(mb,...a);if(mb&&mb.tk&&mb.dead&&!was){const t=town(),i=t?t.r.findIndex(r=>r[1]===mb.tk):-1;if(i>=0&&raid&&raid.c.own)toast(PROF[t.r[i][0]].name+'受傷退下了');else if(i>=0){toast('你的'+PROF[t.r[i][0]].name+'遇害了');t.r.splice(i,1);dirtySave=true}}return v};
  const ts=trySpawn;trySpawn=function(){const n=mobs.length;ts();const t=town();if(!t||t.l<2)return;for(const m of mobs.slice(n))if(m.D.hostile&&Math.hypot(m.p.x-t.x,m.p.z-t.z)<30)removeMob(m)};
  addEventListener('load',()=>{const su=setUI;setUI=function(u,...r){if(u==='town')renderTown();return su(u,...r)}})}
