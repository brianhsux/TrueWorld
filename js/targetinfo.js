'use strict';
/* 目標資訊：準心對準 16 格內的生物時，準心下方會顯示牠的名字和血量（敵對生物紅色、友善生物綠色、你的寵物藍色） */
let tiEl=null,tiT=0,tiKey='';
function tickTargetInfo(dt){tiT-=dt;if(tiT>0)return;tiT=.15;if(!tiEl){tiEl=document.createElement('div');tiEl.id='tinfo';$('#hud').appendChild(tiEl)}
  if(ui!==null||dead||gfxQ===0){tiEl.style.opacity=0;return}
  const r=mobRay(16),m=r&&r.mob;if(!m||m.dead){tiEl.style.opacity=0;tiKey='';return}
  const hp=Math.max(0,Math.ceil(m.hp)),pet=m.tame&&PETSK[m.type],key=m.type+'|'+hp+'|'+(m.label||'')+(pet?petLv(m):'');tiEl.style.opacity=1;if(key===tiKey)return;tiKey=key;
  const c=m.tame||m.owned?'#80c0ff':m.D.hostile?'#ff8080':'#90e090';tiEl.innerHTML=`<span style="color:${c}"><b></b></span>${pet?' '+petLv(m)+' 級':m.md?' '+CPN_C[m.md.c].n+' '+cpnLv(m.md)+' 級':''} ❤ ${hp}/${pet?petHp(m):m.md?cpnHp(m.md):m.D.hp}`;tiEl.querySelector('b').textContent=m.label||m.md&&m.md.n||m.name||m.vl&&PROF[m.prof].name+vllName(m)||m.D.name}
