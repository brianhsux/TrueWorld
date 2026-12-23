'use strict';
/* 村民好感度：每座村莊有五位固定的居民（名字、職業、喜好、生日都由位置決定，同時最多出現四位），自己村莊的居民照編號。
   一天可以送一份喜歡的東西，生日當天三倍；交易一天最多加 3 點，打人會扣。每 20 點一顆心，最多五顆：
   三顆心買東西便宜一顆綠寶石、每天留東西給你；五顆心送一份大禮。資料在 ST.frd[居民]：p 點數、g 送禮那天、t 交易那天、n 當天次數、l 領東西那天、b 領過大禮 */
const FRNLOVE=[[[BREAD,6],[APPLE,6],[CORN,6],[TOMATO,6],[MELONS,6],[FISH_C,6]],[[HONEY,10],[SUGAR,8],[WOOL,8],[LANTERN,10],[GLASS,8],[FEATHER,8]],[[PIE,16],[CAKE,20],[BOOKI,16],[QUARTZ,16],[PUMPKIN,14],[CLOCK,20]]];
const FRNBIG={farmer:[[BONEMEAL,32],[CAKE,2]],smith:[[DIAMOND,3],[IINGOT,16]],fletcher:[[ROCKET,16],[ARROW,48]],fisher:[[F_GOLD,2],[F_EEL,3]],scholar:[[BOOKSH,8],[QUARTZ,12]]};
const FRNSAY=['嗨！又見面了','你來啦，今天過得好嗎？','看到你真開心','等你好久了','下次一起吃飯吧'];
const frnHash=(k,a)=>{let h=seed%9973;for(const c of k)h=(h*31+c.charCodeAt(0))%1000003;return hash(h,971,a)};
const frnVK=c=>Math.floor(c[0])+','+Math.floor(c[2]);
/* 村莊第 i 位居民的職業和名字 */
function frnWho(c,i){const k=frnVK(c),n=PROFS.length;return{fk:k+':'+i,prof:PROFS[(Math.floor(frnHash(k,1)*n)+i)%n],nm:VLLN[(Math.floor(frnHash(k,2)*24)+i*5)%24]}}
function frnIdentity(mb,home){if(![...villages.values()].includes(home))return;const L=[];for(let i=0;i<PROFS.length;i++){const w=frnWho(home,i);if(!mobs.some(m=>m!==mb&&!m.dead&&m.fk===w.fk))L.push(w)}if(!L.length)return;const w=L[Math.random()*L.length|0];mb.fk=w.fk;mb.nm=w.nm;mb.prof=w.prof}
const frnKey=mb=>!mb||mb.type!=='villager'||mb.shop||!PROFS.includes(mb.prof)?null:mb.fk||(mb.tk?'t'+mb.tk:null);
const frnSt=k=>(ST.frd||{})[k]||{p:0},frnHearts=k=>k?Math.min(5,Math.floor(frnSt(k).p/20)):0;
function frnMut(k){const F=ST.frd&&typeof ST.frd==='object'?ST.frd:(ST.frd={});dirtySave=true;return F[k]||(F[k]={p:0})}
const frnLoves=k=>FRNLOVE.map((L,i)=>L[Math.floor(frnHash(k,10+i)*L.length)]),frnBday=k=>Math.floor(frnHash(k,20)*16),frnToday=k=>(ST.days||0)%16===frnBday(k);
function frnGive(id,n){const l=addItem(id,n);if(l>0)spawnItem(id,l,P.p.x,P.p.y+1.4,P.p.z)}
function frnAdd(mb,n){const k=frnKey(mb);if(!k||!survival())return;const a=frnHearts(k),F=frnMut(k);F.p=Math.max(0,Math.min(100,F.p+n));const b=frnHearts(k);
  if(n>0)for(let i=0;i<4;i++)glowBurst(mb.p.x+(Math.random()-.5)*.6,mb.p.y+1.6+i*.2,mb.p.z+(Math.random()-.5)*.6,0xff6a90,3,.8);
  if(b>a){snd('levelup');toast(vllName(mb)+'和你更熟了，現在有 '+b+' 顆心'+(b===3?'。買東西會便宜一點，每天也會留東西給你':''),true);achieve('frn1')}
  if(b>=5&&!F.b){F.b=1;const L=FRNBIG[mb.prof]||FRNBIG.farmer;for(const[id,q]of L)frnGive(id,q);toast(vllName(mb)+'把珍藏的東西送給你：'+L.map(([i,q])=>iname(i)+' ×'+q).join('、'),true);achieve('frn5')}}
function frnGift(id){const mb=curTrade,k=frnKey(mb);if(!k||!survival())return;const day=(ST.days||0)+1,q=frnLoves(k).find(q=>q[0]===id);if(!q||frnSt(k).g===day)return;if(countItem(id)<1){toast('背包裡沒有'+iname(id));return}
  takeItem(id,1);frnMut(k).g=day;const bd=frnToday(k);snd('pop');toast(vllName(mb)+(bd?'：你記得我的生日！':'很喜歡這份禮物'));if(bd)achieve('frnbd');frnAdd(mb,q[1]*(bd?3:1));renderInv()}
/* 交易畫面上的那一塊 */
function frnRow(){const k=frnKey(curTrade);if(!k||!survival())return'';const h=frnHearts(k),F=frnSt(k),b=frnBday(k),bd=frnToday(k),done=F.g===(ST.days||0)+1;
  return`<div class="frnbox"><div class="frnh"><span class="frnv" role="img" aria-label="${h} 顆心，滿分 5 顆">${[0,1,2,3,4].map(i=>`<i class="${i<h?'on':''}"></i>`).join('')}</span><small>${bd?'<b>今天生日！</b>':'生日：'+SEASONS[b>>2][0]+'天第 '+(b%4+1)+' 天'}</small></div>${done?'<p>今天收到禮物了，明天再送吧</p>':`<p>${bd?'生日禮物的好感是三倍':'每天可以送一份喜歡的東西'}</p><div class="frng">${frnLoves(k).map(([id])=>{const n=countItem(id);return`<div class="trow${n?'':' no'}" data-fg="${id}" role="button" aria-label="送${iname(id)}">${`<span class="ti">${stackHTML(mkStack(id,1),40)}</span>`}<small>${iname(id)}<em>有 ${n}</em></small></div>`}).join('')}</div>`}</div>`}
/* 熟人在附近會主動打招呼，一天一次 */
let frnT=0;const frnHi=new Map();
function tickFrn(dt){if((frnT-=dt)>0)return;frnT=1;if(dead||ui||!survival()||copGuest())return;const day=ST.days||0;for(const m of mobs){const k=frnKey(m);if(!k||m.dead||m.lie||!m.vl||frnHi.get(k)===day||m.p.distanceTo(P.p)>6)continue;const bd=frnToday(k);if(frnHearts(k)<1&&!bd)continue;frnHi.set(k,day);vllTalk(m,bd?'今天是我的生日！':FRNSAY[Math.random()*FRNSAY.length|0]);break}}
addEventListener('load',()=>{const o=openTrade;openTrade=function(mb){o(mb);const k=frnKey(mb);if(!k||!survival()||frnHearts(k)<3)return;const day=(ST.days||0)+1;if(frnSt(k).l===day)return;frnMut(k).l=day;const J=VLJOB[mb.prof];if(!J)return;const[id,n]=J[2][0],q=Math.ceil(n/2);frnGive(id,q);renderInv();toast(vllName(mb)+'留了'+iname(id)+' ×'+q+' 給你')};
  const h=hurtMob;hurtMob=function(mb,n,from,...r){const hit=from===P.p&&!mb.dead&&frnKey(mb),v=h(mb,n,from,...r);if(hit&&frnSt(hit).p>0)frnAdd(mb,mb.dead?-40:-10);return v};
  const tf=tickFurn;tickFurn=function(dt){tf(dt);tickFrn(dt)};const nw=newWorld;newWorld=function(...a){frnHi.clear();return nw(...a)}});
/* 交易的好感：一天最多三次 */
function frnTrade(mb){const k=frnKey(mb);if(!k||!survival())return;const F=frnMut(k),day=(ST.days||0)+1;if(F.t!==day){F.t=day;F.n=0}if(F.n>=3)return;F.n++;frnAdd(mb,1)}
const frnCut=(t,c)=>t[0][0]===EMERALD&&c>=3&&survival()&&frnHearts(frnKey(curTrade))>=3?c-1:c;
