'use strict';
/* 法力不足提示：生存模式下，快捷欄裡目前法力不夠施放的法杖會變灰（已計入法杖等級與熟練度的減免），一眼就知道哪支還能用 */
let nmT=0;
function tickNoMana(dt){nmT-=dt;if(nmT>0)return;nmT=.25;const bar=$('#bar');if(!bar)return;
  for(let i=0;i<bar.children.length;i++){const s=inv[i],S=s&&SPELLS[s.id];let low=false;
    if(S&&survival()){const L=wandLv(s);let cost=L?Math.max(1,S.cost-L):S.cost;if(typeof masteryLv==='function'&&masteryLv(s.id)>=2)cost=Math.max(1,cost-1);low=(P.mana||0)<cost}
    bar.children[i].classList.toggle('nomana',low)}}
