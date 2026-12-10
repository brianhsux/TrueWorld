'use strict';
/* 準星提示：瞄到敵對生物時準星變紅並稍微放大，瞄到友善生物時變綠；拿著法杖時判定距離拉長到 18 格，其餘是伸手可及的距離。
   每秒檢查約八次，不影響效能 */
addEventListener('load',()=>{const c=$('#cross');if(!c)return;let cur='';
  setInterval(()=>{let k='';if(typeof started!=='undefined'&&started&&ui===null&&!document.hidden){
      try{const s=inv[pick],wand=s&&SPELLS[s.id],r=mobRay(wand?18:reach()+.5);if(r&&r.mob&&!r.mob.dead)k=r.mob.D.hostile&&!r.mob.tame&&!r.mob.owned?'hostile':'friendly'}catch(e){}}
    if(k!==cur){if(cur)c.classList.remove(cur);if(k)c.classList.add(k);cur=k}},120)});
/* 命中標記：自己造成傷害時準星轉成 ✕ 閃一下（擊殺時是金色、稍大），近戰、弓箭、法術都算 */
addEventListener('load',()=>{const c=$('#cross');if(!c)return;const _hurt=hurtMob;let t=0;
  hurtMob=function(mb,n,from){const alive=mb&&!mb.dead,r=_hurt(mb,n,from);
    if(alive&&from&&n>0){c.classList.remove('hit','kill');void c.offsetWidth;c.classList.add(mb.dead?'kill':'hit');clearTimeout(t);t=setTimeout(()=>c.classList.remove('hit','kill'),mb.dead?320:170)}
    return r}});
