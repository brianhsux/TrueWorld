'use strict';
/* 施法資訊列：手上拿著法杖或法術書時，在法力條上方顯示目前的咒語、強化等級、法力消耗，以及冷卻進度 */
let shEl=null,shKey='';
const SPICON={[WFIRE]:'🔥',[WFROST]:'❄️',[WBLINK]:'✨',[WHEAL]:'💚',[WSTAR]:'🌠',[WARCH]:'🔮',[WSPIRIT]:'💫',[WWARD]:'🛡️',[WSTORM]:'⚡',[WEARTH]:'🪨',[WGRAV]:'🌀',[WPOLY]:'🐔',[WTIME]:'⏳',[WVINE]:'🌿',[WGUST]:'🌬️',[WDRAIN]:'🩸',[WMIASMA]:'☠️'};
function tickSpellHud(){if(!shEl){shEl=document.createElement('div');shEl.id='spellhud';shEl.hidden=true;shEl.innerHTML='<span></span><i></i>';const st=$('#stats');st.insertBefore(shEl,st.firstChild)}
  const s=inv[slot];let id=null,L=0,book=false;if(s&&SPELLS[s.id]){id=s.id;L=wandLv(s)}else if(s&&s.id===GRIM&&ST.grimSel&&SPELLS[ST.grimSel]){id=ST.grimSel;L=grim()[id]||0;book=true}
  if(!id||ui!==null){if(!shEl.hidden)shEl.hidden=true;return}shEl.hidden=false;const S=SPELLS[id],ml=masteryLv(id),cost=Math.max(1,S.cost-L-(ml>=2?1:0));
  const k=id+'|'+L+'|'+ml+'|'+book+'|'+(survival()&&(P.mana||0)<cost);if(k!==shKey){shKey=k;shEl.firstChild.textContent=(book?'📖 ':'')+(SPICON[id]||'✦')+' '+S.name+(L?' '+'★'.repeat(L):'')+(ml?' · 熟練 '+MROMAN[ml]:'')+' · 法力 '+cost;shEl.classList.toggle('low',survival()&&(P.mana||0)<cost)}
  const cd=Math.max(0,P.castCd||0);shEl.lastChild.style.width=(cd>0?100-Math.min(100,cd/(S.cd||1)*100):100)+'%'}
