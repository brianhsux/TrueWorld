'use strict';
/* 村莊事件：有居民之後，大約四天有三天早上會發生一件事，顯示在村莊之心的最上面，當天有效。
   資料在 ST.town.e：k 種類、d 哪一天、ok 已完成、o 市集的貨、q 心願 [物品, 數量, 居民編號] */
const TEVGOODS=[[DIAMOND,1,9],[SBAG,1,8],[OBSIDIAN,4,5],[BOOKSH,2,6],[GLASS,16,3],[ROCKET,6,4],[HONEY,3,3],[PO_HEAL,2,6],[LEATHER,6,3],[STRING,8,3],[SUGAR,12,2],[POWDER,6,4]];
const TEVWISH=[[BREAD,4],[LEATHER,3],[GLASS,8],[PLANKS,24],[TORCH,12],[FISH_C,3],[COALI,8],[STRING,4],[PAPER,6],[BRICK,8]];
const TEVMSG={mkt:'市集今天來到你的村莊',wish:'有居民想拜託你一件事',fest:'居民想在今天辦慶典',raid:'強盜盯上了你的村莊',guest:'有旅人想在村莊住下來'};
let tevFest=0,tevT=0;
const tevNow=()=>{const t=town(),e=t&&t.e;return e&&e.k&&e.d===t.d?e:null},tevPick=(L,n)=>{const a=[...L],o=[];while(o.length<n&&a.length)o.push(a.splice(Math.random()*a.length|0,1)[0]);return o};
const townC=t=>{const c=[t.x+.5,t.y,t.z+.5];c.own=1;return c};
function tevMake(t,k){const e=t.e={k,d:t.d};if(k==='mkt')e.o=tevPick(TEVGOODS,3).map(g=>[...g]);if(k==='wish')e.q=[...tevPick(TEVWISH,1)[0],t.r[Math.random()*t.r.length|0][1]];dirtySave=true;if(k)toast(TEVMSG[k]+'，去村莊之心看看',true);return e}
/* 新的一天：先結算昨天沒理會的強盜，再抽今天的事 */
function tevDay(t){const o=t.e;t.e={k:'',d:t.d};dirtySave=true;if(!o)return;
  if(o.k==='raid'&&!o.ok){let n=0;for(const id of Object.keys(t.s)){const c=Math.floor(t.s[id]*.3);n+=c;t.s[id]-=c;if(t.s[id]<=0)delete t.s[id]}if(n)toast('強盜昨晚偷走了倉庫裡的 '+n+' 個東西')}
  if(!t.r.length||Math.random()>.75)return;const L=['mkt','mkt','wish','wish','fest'];if(t.r.length<townCap(t))L.push('guest');if(t.l>=2&&diff>0&&vlDist(t)<60)L.push('raid','raid');tevMake(t,L[Math.random()*L.length|0])}
function tevDone(e){e.ok=1;ST.tev=(ST.tev||0)+1;if(ST.tev>=10)achieve('tev10');dirtySave=true}
function tevBuy(i){const e=tevNow(),g=e&&e.k==='mkt'&&e.o[i];if(!g||g[3])return;if(countItem(EMERALD)<g[2]){toast('綠寶石不夠');return}takeItem(EMERALD,g[2]);const l=addItem(g[0],g[1]);if(l>0)spawnItem(g[0],l,P.p.x,P.p.y+1,P.p.z);g[3]=1;snd('craft');toast('買了'+iname(g[0]));if(!e.ok)tevDone(e)}
function tevGo(){const t=town(),e=tevNow();if(!e||e.ok)return;
  if(e.k==='wish'){const[id,n]=e.q;if(countItem(id)<n){toast('還差 '+(n-countItem(id))+' 個'+iname(id));return}takeItem(id,n);tevDone(e);const l=addItem(EMERALD,5);if(l>0)spawnItem(EMERALD,l,P.p.x,P.p.y+1,P.p.z);t.f=Math.min(VLFOOD,t.f+10);addXP(15);addRep(3);snd('levelup');toast('對方很開心，送你 5 顆綠寶石');achieve('tevwish')}
  else if(e.k==='fest'){if(t.f<40){toast('糧食要有 40 點才能辦慶典');return}t.f-=40;tevDone(e);tevFest=30;for(const k of['strong','regen','speed'])P.fx[k]=Math.max(P.fx[k]||0,k==='regen'?30:300);addRep(5);snd('levelup');toast('慶典開始了！',true);achieve('tevfest');setUI(null)}
  else if(e.k==='guest'){if(t.r.length>=townCap(t)){toast('沒有空床了');return}const p=Object.keys(VLJOB).sort((a,b)=>t.r.filter(r=>r[0]===a).length-t.r.filter(r=>r[0]===b).length)[0],id=t.n++;t.r.push([p,id]);townSpawn(t,p,id);tevDone(e);snd('levelup');toast('一位'+PROF[p].name+'住下來了');if(t.r.length>=8)achieve('town8')}
  else if(e.k==='raid'){if(raid){toast('保衛戰已經在進行了');return}if(diff===0){tevDone(e);toast('和平難度，強盜自己走了');return}const c=townC(t);if(!raidVillagers(c).length){toast('居民還沒出來，等一下再開始');return}
    raid={c,wave:0,wait:6,list:[],max:1,t:0};ST.raidOn=0;toast('守住村莊！6 秒後第一波來襲',true);buzz([40,60,40]);setUI(null)}}
/* 慶典：村莊上空放半分鐘煙火 */
function tickFest(dt){if(tevFest<=0)return;tevFest-=dt;tevT-=dt;if(tevT>0)return;tevT=.7;const t=town();if(!t||vlDist(t)>60)return;const C=[0xff6060,0xffd060,0x60ff90,0x60b0ff,0xe080ff];glowBurst(t.x+.5+(Math.random()-.5)*18,t.y+11+Math.random()*7,t.z+.5+(Math.random()-.5)*18,C[Math.random()*5|0],34,5);snd('pop');for(const m of mobs)if(m.tk&&!m.dead&&Math.abs(m.v.y)<.1&&Math.random()<.4)m.v.y=5}
const tevBtn=(s,ok)=>`<button type="button" data-te="1"${ok?'':' disabled'}>${s}</button>`;
function tevHTML(){const t=town(),e=tevNow();if(!e)return'';const H='<h3>今天的事<small>只到今天為止</small></h3>';
  if(e.k==='mkt')return H+e.o.map((g,i)=>vlDish(g[0],iname(g[0])+' ×'+g[1],g[3]?'已經買走了':'市集攤位・'+g[2]+' 顆綠寶石',g[3]?'':`<button type="button" data-tb="${i}"${countItem(EMERALD)>=g[2]?'':' disabled'}>購買</button>`,!g[3])).join('');
  if(e.k==='wish'){const r=t.r.find(r=>r[1]===e.q[2]),w=r?PROF[r[0]].name:'居民',ok=countItem(e.q[0])>=e.q[1];return H+vlDish(e.q[0],w+'的心願',e.ok?'已經幫上忙了':'送來這些東西，會得到 5 顆綠寶石',e.ok?'':tevBtn('交付',ok),ok&&!e.ok,e.ok?'':vlNeed([[e.q[0],e.q[1]]]))}
  if(e.k==='fest')return H+vlDish(ROCKET,'村莊慶典',e.ok?'今天玩得很開心':'用掉 40 點糧食。放煙火，並得到五分鐘的力量和速度',e.ok?'':tevBtn('舉辦',t.f>=40),t.f>=40&&!e.ok);
  if(e.k==='guest'){const f=t.r.length<townCap(t);return H+vlDish(BED,'旅人想住下來',e.ok?'已經搬進來了':f?'不收綠寶石，會做村裡最缺的工作':'現在沒有空床',e.ok?'':tevBtn('歡迎',f),f&&!e.ok)}
  return H+vlDish(RAIDS,'強盜來襲',e.ok?'已經打退了':'共三波。今天不處理，倉庫會被偷走三成',e.ok?'':tevBtn('迎戰',!raid),!e.ok)}
{const tt=tickTown;tickTown=function(dt){tt(dt);tickFest(dt);const t=town();if(t&&survival()&&(!t.e||t.e.d!==t.d))tevDay(t)};
  const rt=renderTown;renderTown=function(){rt();const h=tevHTML();if(h)$('#townlist').insertAdjacentHTML('afterbegin',h)};
  const nv=nearVillage;nearVillage=function(){const c=nv();if(c)return c;const t=town();return t&&vlDist(t)<40?townC(t):null};
  const re=raidEnd;raidEnd=function(win,why){const own=raid&&raid.c.own;re(win,why);if(!own||!win)return;achieve('tevraid');const e=tevNow();if(e&&e.k==='raid'&&!e.ok)tevDone(e)};
  $('#townbox').addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b||b.disabled||!town())return;if(b.dataset.te)tevGo();else if(b.dataset.tb)tevBuy(+b.dataset.tb);else return;if(ui==='town')renderTown();refreshHUD()})}
