'use strict';
/* 生物圖鑑：靠近到 14 格內看過的生物會記錄下來，暫停選單裡可以看收集進度 */
const seenMobs=new Set();
const BEST_SKIP=new Set(['crystal']);
const bestTypes=()=>Object.keys(MOBDEF).filter(t=>!BEST_SKIP.has(t));
let bestT=0;
function tickBestiary(dt){bestT-=dt;if(bestT>0)return;bestT=1;
  for(const m of mobs){if(m.dead||BEST_SKIP.has(m.type)||seenMobs.has(m.type)||m.p.distanceTo(P.p)>14)continue;
    seenMobs.add(m.type);toast('📖 圖鑑新增：'+m.D.name);dirtySave=true;renderBest();
    const n=seenMobs.size;if(n>=10)achieve('best10');if(n>=bestTypes().length)achieve('bestall')}}
function renderBest(){const all=bestTypes();
  $('#best').innerHTML=all.map(t=>{const s=seenMobs.has(t),D=MOBDEF[t];return`<div class="${s?'ok':''}"><b>${s?D.name:'？？？'}</b>　<small>${s?(D.hostile?'敵對':'友善')+'・生命 '+D.hp:'還沒遇過'}</small></div>`}).join('');
  $('#bestn').textContent=`${all.filter(t=>seenMobs.has(t)).length}/${all.length}`}
renderBest();
