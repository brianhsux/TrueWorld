'use strict';
/* 準星提示：瞄到敵對生物時準星變紅並稍微放大，瞄到友善生物時變綠；拿著法杖時判定距離拉長到 18 格，其餘是伸手可及的距離。
   每秒檢查約八次，不影響效能 */
addEventListener('load',()=>{const c=$('#cross');if(!c)return;let cur='';
  setInterval(()=>{let k='';if(typeof started!=='undefined'&&started&&ui===null&&!document.hidden){
      try{const s=inv[pick],wand=s&&SPELLS[s.id],r=mobRay(wand?18:reach()+.5);if(r&&r.mob&&!r.mob.dead)k=r.mob.D.hostile&&!r.mob.tame&&!r.mob.owned?'hostile':'friendly'}catch(e){}}
    if(k!==cur){if(cur)c.classList.remove(cur);if(k)c.classList.add(k);cur=k}},120)});
