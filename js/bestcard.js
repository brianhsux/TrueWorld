'use strict';
/* 圖鑑卡片：每種生物一張肖像，沒見過的是剪影加一句提示；點卡片看住處、生命、攻擊、掉落物和打倒次數（ST.bk{種類:次數}）。
   肖像要用時才拍，捲到看得見才放進畫面，打開選單不會卡 */
const BCW={pig:'草地',sheep:'草地',cow:'草地',chicken:'草地',horse:'草原',deer:'針葉林和櫻花林',wolf:'針葉林',fox:'針葉林',reindeer:'針葉林和冰刺平原',hedgehog:'黃昏後的草原和針葉林',squirrel:'樹木旁邊的草地',goat:'高山上',
  panda:'叢林',parrot:'叢林',monkey:'叢林',chameleon:'叢林',peacock:'叢林和櫻花林',snake:'叢林、沼澤和沙漠',frog:'沼澤',flamingo:'溫暖的水邊',duck:'草原和沼澤的水邊',snail:'下雨天的沼澤、草原和叢林',cat:'偶爾在草地上',owl:'晚上的樹梢',bee:'蜂巢附近',bat:'黑暗的洞穴',
  camel:'沙漠',lizard:'沙漠',tumble:'沙漠和紅土峽谷',crab:'沙灘',turtle:'溫暖的沙灘',seal:'寒冷的岸邊',penguin:'寒冷的雪地',pbear:'冰刺平原',moosh:'蘑菇島',unicorn:'清晨的櫻花林，還有魔法秘境',
  fish:'海裡和湖裡',dolphin:'海面',squid:'深一點的海裡',jelly:'海裡',octopus:'溫暖的淺海海底',shark:'離岸的深海',axolotl:'繁茂洞穴的水池',kraken:'很深的海溝裡',
  villager:'村莊',irong:'用鐵塊和南瓜做出來，村莊也有',snowg:'用雪塊和南瓜做出來',raccoon:'晚上會來偷箱子裡的食物',ginger:'冬天夜裡的村莊聖誕樹旁',
  zombie:'黑暗的地方',skeleton:'黑暗的地方',spider:'黑暗的地方',shade:'深夜和虛空',slime:'沼澤的夜晚',slimelet:'打倒史萊姆之後',witch:'沼澤的小屋',cspider:'廢棄礦坑',ghost:'幽暗的夜空',mimic:'假裝成寶箱',bandit:'哨塔和來襲的強盜',chief:'帶隊攻打村莊',
  treant:'短時間內砍太多樹',yeti:'冰刺平原和高山針葉林的夜晚',mummy:'沙漠地宮',pharaoh:'沙漠地宮的深處',fknight:'冰封城堡',fqueen:'冰封城堡的塔頂',qwar:'羽蛇神廟',quetz:'羽蛇神廟的最底層',ebeast:'回響深淵',
  ghoul:'異界',redboar:'異界的緋紅菌林',ashkin:'異界的緋紅菌林',mslime:'異界的玄武岩洲',golem:'異界堡壘',vslime:'虛空外島',dragon:'虛空主島',
  cgolem:'用紫水晶塊和發光水晶做出來',mspider:'魔法秘境的夜晚',wisp:'魔法秘境的夜晚',lich:'在秘境的夜裡用巫妖護符召喚',colossus:'在秘境用召喚水晶喚醒',warden:'秘境的天空城'};
let bcSel=null,bcIO=null;const bcSeen=t=>seenMobs.has(t);
function bcPic(img){const t=img.dataset.bp;if(!t||img.src)return;const u=mobPortrait(t);if(u)img.src=u;else img.hidden=true}
function bcDetail(t){const D=MOBDEF[t],s=bcSeen(t),n=(ST.bk||{})[t]||0,L=(D.drops||[]).filter(d=>d[2]>0);if(!s)return`<div class="bcd"><b>還沒遇過</b><small>找找看：${BCW[t]||'神秘的地方'}</small></div>`;
  return`<div class="bcd"><b>${D.name}</b><small>${BCW[t]||'神秘的地方'}</small><span>${D.hostile?'敵對':'友善'}</span><span>生命 ${D.hp}</span>${D.dmg?`<span>攻擊 ${D.dmg}</span>`:''}${n?`<span>打倒 ${n} 次</span>`:''}${L.length?`<p>${L.map(d=>`<span><img src="${iconURL(d[0],40)}" alt="">${iname(d[0])}</span>`).join('')}</p>`:''}</div>`}
renderBest=function(){const all=bestTypes(),box=$('#best');$('#bestn').textContent=`${all.filter(bcSeen).length}/${all.length}`;box.className='bcg';if($('#menu').hidden){box.dataset.old=1;return}delete box.dataset.old;
  if(bcSel&&!all.includes(bcSel))bcSel=null;box.innerHTML=all.map(t=>`<button type="button" class="bcc${bcSeen(t)?'':' un'}${MOBDEF[t].hostile?' foe':''}" data-bc="${t}" aria-expanded="${t===bcSel}"><img data-bp="${t}" alt=""><b>${bcSeen(t)?MOBDEF[t].name:'？？？'}</b></button>${t===bcSel?bcDetail(t):''}`).join('');
  if(bcIO)bcIO.disconnect();const P2=box.querySelectorAll('img[data-bp]');for(const i of P2)if(ptPics.has(i.dataset.bp+'|0|'))bcPic(i);
  if(typeof IntersectionObserver==='function'){bcIO=new IntersectionObserver(E=>{for(const e of E)if(e.isIntersecting){bcIO.unobserve(e.target);bcQ.push(e.target);bcRun()}},{rootMargin:'120px'});for(const i of P2)if(!i.src)bcIO.observe(i)}else for(const i of P2)bcPic(i)};
/* 一格畫面最多拍三張 */
const bcQ=[];let bcOn=false;function bcRun(){if(bcOn)return;bcOn=true;const go=()=>{for(let i=0;i<3&&bcQ.length;i++){const q=bcQ.shift();if(q.isConnected)bcPic(q)}if(bcQ.length)requestAnimationFrame(go);else bcOn=false};requestAnimationFrame(go)}
$('#best').addEventListener('click',e=>{const b=e.target.closest('.bcc');if(!b)return;bcSel=b.dataset.bc===bcSel?null:b.dataset.bc;snd('pop');renderBest();const n=$('#best .bcc[aria-expanded="true"]');if(n){n.focus({preventScroll:true});$('#best .bcd').scrollIntoView({block:'nearest'})}});
{const h=hurtMob;hurtMob=function(mb,n,from,...r){const was=mb.dead,v=h(mb,n,from,...r);if(mb.dead&&!was&&from&&survival()){const K=ST.bk||(ST.bk={});K[mb.type]=(K[mb.type]||0)+1}return v}}
addEventListener('load',()=>{const su=setUI;setUI=function(u,...r){const v=su(u,...r);if(u==='menu')renderBest();return v};renderBest()});
