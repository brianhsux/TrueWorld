'use strict';
/* 村民委託：每個村民都會請你帶一樣東西來，完成後給綠寶石和經驗 */
const QPOOL=[[WHEATI,20],[BREAD,6],[COALI,16],[IINGOT,6],[LOG,24],[COBBLE,48],[FISH,8],[APPLE,5],[CARROT,12],[POTATO,12],[STRING,8],[BONE,10],[ROTTEN,16],[EGG,8],[HONEY,2],[MELONS,16],[PUMPKIN,6],[LEATHER,6],[FEATHER,10],[GLASS,16],[BPOTATO,10],[SUGAR,8],[WOOL,8],[TORCH,24],[TOMATO,12],[CORN,12]];
let questsDone=0;
function villagerQuest(mb){if(mb.quest===undefined||(mb.quest===null&&ST.play>(mb.questCD||0))){const q=QPOOL[Math.random()*QPOOL.length|0];const k=.7+Math.random()*.6;
    mb.quest={id:q[0],n:Math.max(1,Math.round(q[1]*k)),r:2+Math.round(Math.random()*4+q[1]*k/12)}}return mb.quest}
function questRow(){if(!curTrade)return'';const q=villagerQuest(curTrade);
  if(!q)return`<div class="trow quest no"><span class="qt">委託完成了，謝謝你！過一陣子再來看看</span></div>`;
  const ok=countItem(q.id)>=q.n;
  return`<div class="trow quest${ok?'':' no'}" data-q="1"><span class="qt">委託</span><span class="ti">${stackHTML(mkStack(q.id,q.n),40)}</span><b>→</b><span class="ti">${stackHTML(mkStack(EMERALD,q.r),40)}</span><small>${ok?'點這裡交付':'需要 '+iname(q.id)+' ×'+q.n+'（有 '+countItem(q.id)+'）'}</small></div>`}
function doQuest(){const mb=curTrade,q=mb&&mb.quest;if(!q)return;
  if(countItem(q.id)<q.n&&survival()){toast('還差 '+(q.n-countItem(q.id))+' 個'+iname(q.id));return}
  if(survival())takeItem(q.id,q.n);const l=addItem(EMERALD,q.r);if(l>0)spawnItem(EMERALD,l,P.p.x,P.p.y+1.4,P.p.z);
  addXP(10);questsDone++;addRep(5);frnAdd(mb,6);mb.quest=null;mb.questCD=ST.play+90;snd('levelup');glowBurst(mb.p.x,mb.p.y+2.2,mb.p.z,0x60ff80,12,1);
  toast(`委託完成！拿到綠寶石 ×${q.r}（已完成 ${questsDone} 個委託）`);achieve('quest');if(questsDone>=10)achieve('quest10');dirtySave=true;renderInv()}
