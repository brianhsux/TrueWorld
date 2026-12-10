'use strict';
/* 法術熟練度：每種法術各自累積施放次數，達到 15／50／120／250 次時升級（最高 Ⅴ）。
   每級傷害 +10%，熟練度 Ⅲ 以上法力消耗再少 1 點。施法資訊列會顯示目前熟練度 */
const MAST=[15,50,120,250],MROMAN=['','Ⅱ','Ⅲ','Ⅳ','Ⅴ'];
function masteryLv(id){const n=(ST.mast&&ST.mast[id])||0;let l=0;while(l<MAST.length&&n>=MAST[l])l++;return l}
function masteryApply(id,S){const l=masteryLv(id);if(!l)return S;return Object.assign({},S,{dmg:(S.dmg||0)*(1+.1*l),cost:l>=2?Math.max(1,S.cost-1):S.cost})}
function masteryGain(id){if(!survival())return;ST.mast=ST.mast||{};const a=masteryLv(id);ST.mast[id]=(ST.mast[id]||0)+1;const b=masteryLv(id);
  if(b>a){toast('📈 '+SPELLS[id].name+'熟練度提升到 '+MROMAN[b]+'！傷害 +'+b*10+'%'+(b===2?'，法力消耗 -1':''),true);snd('levelup');glowBurst(P.p.x,P.p.y+1.5,P.p.z,SPELLS[id].col||0xc0a0ff,16,1);if(b>=MAST.length)achieve('master')}}
