'use strict';
/* 料理：對料理鍋按右鍵（手機點一下）打開菜單，材料夠就能煮。每道菜吃了都有一段時間的增益，吃飽了也吃得下。
   煮好才扣材料，中途關掉不會損失任何東西。煮過的菜記在 ST.cooked */
const DISH={
  [D_EGG]:{need:[[TOMATO,2],[EGG,1]],fx:{haste:120}},
  [D_CORN]:{need:[[CORN,2],[MILK,1]],fx:{regen:24},back:BOTTLE},
  [D_SKEWER]:{need:[[CARROT,1],[POTATO,1],[TOMATO,1],[STICK,1]],fx:{speed:120}},
  [D_STEW]:{need:[[BEEF,1],[POTATO,1],[CARROT,1]],fx:{strong:150}},
  [D_SEA]:{need:[[FISH,2],[KELP,1],[TOMATO,1]],fx:{breath:180}},
  [D_HONEY]:{need:[[CHICKEN,1],[HONEY,1]],fx:{guard:150},back:BOTTLE},
  [D_TART]:{need:[[BERRY,3],[WHEATI,1],[SUGAR,1]],fx:{jump:120}},
  [D_LAVA]:{need:[[BEEF,1],[TOMATO,2],[QUARTZ,1]],fx:{fire:240}},
  [D_CRIM]:{need:[[RFUNG,3],[CARROT,1]],fx:{fire:180,regen:10}},
  [D_OJ]:{need:[[ORANGE,3],[SUGAR,1]],fx:{haste:180}},
  [D_SALAD]:{need:[[APPLE,1],[PEACH,1],[ORANGE,1],[CHERRY,2]],fx:{speed:180,regen:20}},
  [D_CPIE]:{need:[[CHERRY,4],[WHEATI,2],[SUGAR,1]],fx:{strong:200,jump:120}},
  [PANCAKE]:{need:[[WHEATI,2],[EGG,1],[MILK,1],[SYRUP,1]],fx:{speed:150,haste:150},back:BOTTLE},
  [NIANGAO]:{need:[[WHEATI,2],[SUGAR,2]],fx:{jump:150}},
  [ZONGZI]:{need:[[WHEATI,2],[PORK,1],[BAMBOO,1]],fx:{strong:120,haste:120}},
  [MOONCAKE]:{need:[[WHEATI,2],[EGG,1],[SUGAR,1]],fx:{night:240}},
  [TANGYUAN]:{need:[[WHEATI,2],[SUGAR,1],[COCOA,1]],fx:{regen:20,speed:90}},
  [D_FEAST]:{need:[[CORN,2],[TOMATO,2],[CARROT,2],[POTATO,2],[STEAK,1],[BREAD,1]],fx:{strong:240,guard:240,regen:30}}};
const DISHES=Object.keys(DISH).map(Number);
const DISH_FX={night:'夜視：晚上看得清楚',haste:'俐落：挖得更快',regen:'回復：慢慢補血',speed:'迅捷：跑得更快',strong:'力量：攻擊更痛',breath:'水下呼吸',guard:'堅韌：受傷減少',jump:'跳躍：跳得更高',fire:'抗火：不怕岩漿'};
const COOK_T=1.5;let cookPos=null,cookOrder=DISHES,cooking=0,cookT=0,cookRaf=0;
const dishTime=t=>t>=60?(t/60).toFixed(t%60?1:0)+' 分':t+' 秒';
/* 材料寫 FISH 的表示任何魚都行 */
const haveIng=i=>i===FISH?countFish():countItem(i),ingName=i=>i===FISH?'任何魚':iname(i);
function canCook(id){return!survival()||DISH[id].need.every(([i,n])=>haveIng(i)>=n)}
function dishEaten(id){const d=DISH[id];if(!d)return false;for(const k in d.fx)P.fx[k]=Math.max(P.fx[k]||0,d.fx[k]);fxKey='';
  glowBurst(P.p.x,P.p.y+1.2,P.p.z,0xffc860,8,.7);toast('😋 '+iname(id)+'：'+Object.keys(d.fx).map(k=>DISH_FX[k].split('：')[0]).join('、'));if(id===D_FEAST)achieve('feast');return true}
function cookDone(id){const d=DISH[id];if(!canCook(id))return false;
  if(survival())for(const[i,n]of d.need)i===FISH?takeFish(n):takeItem(i,n);
  for(const[i,n]of[[id,1],...(d.back&&survival()?[[d.back,1]]:[])]){const l=addItem(i,n);if(l>0)spawnItem(i,l,P.p.x,P.p.y+1,P.p.z)}
  const C=ST.cooked||(ST.cooked={}),first=!C[id];C[id]=(C[id]||0)+1;snd('pop');buzz(12);dirtySave=true;
  if(cookPos)for(let k=0;k<6;k++)glowBurst(cookPos[0]+.5,cookPos[1]+1,cookPos[2]+.5,0xffffff,1,.5);
  if(first&&survival()){addXP(8);toast('🍳 學會新料理：'+iname(id),true)}
  ST.cookN=(ST.cookN||0)+1;achieve('cook');const n=DISHES.filter(i=>C[i]).length;if(n>=5)achieve('cook5');if(n>=DISHES.length)achieve('cookall');return true}
function openCook(h){cookPos=h?[h.x,h.y,h.z]:null;cooking=0;cookOrder=[...DISHES].sort((a,b)=>canCook(b)-canCook(a)); // 能煮的排前面；煮的過程中不重排，免得按鈕跑掉
  setUI('cook');renderCook();$('#cooklist').scrollTop=0}
function renderCook(){const C=ST.cooked||{};$('#cookn').textContent='煮過 '+DISHES.filter(i=>C[i]).length+'/'+DISHES.length;
  $('#cooklist').innerHTML=cookOrder.map(id=>{const d=DISH[id],ok=canCook(id),on=cooking===id;
    return`<div class="dish${ok?' ok':''}"><img src="${iconURL(id,48)}" alt=""><div class="dinfo"><b>${iname(id)}${C[id]?'<i>✓</i>':''}</b><small>${Object.entries(d.fx).map(([k,t])=>DISH_FX[k]+'（'+dishTime(t)+'）').join('、')}</small>
      <div class="dneed">${d.need.map(([i,n])=>{const have=haveIng(i);return`<span class="${have>=n||!survival()?'ok':''}"><img src="${iconURL(i,40)}" alt="">${ingName(i)} ${survival()?Math.min(have,99)+'/':'×'}${n}</span>`}).join('')}</div></div>
      <button type="button" data-id="${id}" ${ok&&!cooking?'':'disabled'} aria-label="煮${iname(id)}">${on?'<u></u>煮…':'煮'}</button></div>`}).join('')}
/* 倒數用真實時間，畫面關掉就取消 */
function startCook(id){if(cooking||!canCook(id))return;cooking=id;cookT=performance.now();snd('fizz');renderCook();
  const step=()=>{if(ui!=='cook'||cooking!==id){cooking=0;return}const f=(performance.now()-cookT)/1000/COOK_T,u=$('#cooklist u');if(u)u.style.width=Math.min(100,f*100)+'%';
    if(f<1){cookRaf=setTimeout(step,40);return}cooking=0;cookDone(id);renderCook()};step()}
/* 鍋子冒出一點蒸氣 */
let potT=0;
function tickPots(dt){potT-=dt;if(potT>0)return;potT=.5;const cx=Math.floor(P.p.x)>>4,cz=Math.floor(P.p.z)>>4;
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const ch=chunks.get(K(cx+dx,cz+dz));if(!ch)continue;
    for(const i of ch.srcs)if(ch.data[i]===COOKPOT)glowBurst(ch.cx*CS+i%CS+.3+Math.random()*.4,(i/CSCS|0)+1,ch.cz*CS+(i/CS|0)%CS+.3+Math.random()*.4,0xd8d8d8,1,.3)}}
{const box=document.createElement('div');box.id='cookbox';box.className='ov';box.hidden=true;
  box.innerHTML='<div class="board"><div class="ckhead"><h2>料理鍋</h2><span id="cookn"></span><button id="cookclose" type="button" aria-label="關閉">✕</button></div><div id="cooklist"></div></div>';
  $('#letterbox').after(box);
  $('#cookclose').addEventListener('click',()=>setUI(null,true));box.addEventListener('click',e=>{if(e.target===box){setUI(null);return}const b=e.target.closest('[data-id]');if(b)startCook(+b.dataset.id)})}
