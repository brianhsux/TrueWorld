'use strict';
/* 魔導之路：把魔法內容串成一條任務線。畫面左側會顯示下一步該做什麼，完成後自動獲得獎勵並前進到下一步。點一下提示框可以收合 */
const QUESTS=[['magic1','合成一支法杖並施法','紫水晶碎片＋木棍＋核心材料（煤炭＝火焰、雪球＝冰霜……）',[[MANASHARD,3]]],
  ['realm','進入魔法秘境','使用秘境之鑰；主世界的古代魔法遺跡寶箱裡常常有',[[PO_MANA,2]]],
  ['fairy','碰觸秘境的妖精','妖精會在紫晶草地上飛舞，碰到牠可以回復法力',[[MSEED,3]]],
  ['tome','使用法力之書','向秘境法師購買，可以提高法力上限',[[EMERALD,4]]],
  ['arcane','在奧術祭壇強化法杖','拿著法杖對祭壇右鍵；法師塔和古代遺跡都有祭壇',[[MANASHARD,6]]],
  ['vault','打開水晶地窖的寶箱','找到四根水晶柱圍著的豎井，爬下去',[[PO_ARC,1]]],
  ['colossus','擊敗水晶巨像','在紫晶草地上使用召喚水晶',[[DIAMOND,3]]],
  ['grimoire','把法杖銘刻進法術書','背包有法術書時，拿著法杖蹲下右鍵',[[STARD,4]]],
  ['skycity_in','登上秘境天空城','出生點西北方的高空，騎掃帚或天馬上去',[[PO_SLOW,2]]],
  ['warden','擊敗天空守衛者','第一次踏進天空城主堡時現身',[[STAMU,1]]],
  ['drake','孵化一隻幼龍','擊敗天空守衛者必定掉落龍蛋',[[MANASHARD,10],[EMERALD,8]]],
  ['library','找到秘境圖書館','紫水晶尖頂的石磚建築，散落在秘境地表',[[RSCROLL,3],[RUNE_L,4]]],
  ['cgolem','召喚水晶魔像','四塊紫水晶塊排 T 字，頂上放發光水晶',[[GSTEW,2],[MANASHARD,6]]],
  ['lich','擊敗巫妖','秘境夜晚使用巫妖護符（圖書館寶箱或法師販售）',[[DIAMOND,6],[STARD,6]]]];
let qEl=null,qT=0,qShown=-1;
function questVisible(){if(inMagic(P.p.x)||(ST.quest||0)>0)return true;for(const s of inv)if(s&&(SPELLS[s.id]||s.id===RKEY||s.id===MANASHARD))return true;return false}
function tickQuests(dt){qT-=dt;if(qT>0)return;qT=1;if(!survival()){if(qEl)qEl.hidden=true;return}let i=ST.quest||0;
  while(i<QUESTS.length&&achieved.has(QUESTS[i][0])){const q=QUESTS[i];for(const[id,n]of q[3]){const r=addItem(id,n);if(r>0)spawnItem(id,r,P.p.x,P.p.y+1,P.p.z)}toast('📜 魔導之路完成：'+q[1]+'！獲得 '+q[3].map(([id,n])=>(IT[id]||BL[id]).name+'×'+n).join('、'),true);snd('levelup');i++;ST.quest=i;dirtySave=true;if(i>=QUESTS.length)achieve('questall')}
  if(!qEl){qEl=document.createElement('div');qEl.id='quest';qEl.innerHTML='<b>📜 魔導之路</b><span></span><small></small>';qEl.onclick=()=>{qEl.classList.toggle('min')};document.body.appendChild(qEl)}
  const vis=i<QUESTS.length&&questVisible()&&ui===null;qEl.hidden=!vis;if(!vis||qShown===i)return;qShown=i;const q=QUESTS[i];
  qEl.children[1].textContent=(i+1)+'/'+QUESTS.length+'　'+q[1];qEl.children[2].textContent=q[2]}
