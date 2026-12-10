'use strict';
/* 回城卷軸：拿著右鍵開始讀條，站著不動 3 秒後就會被傳回重生點（床或世界出生點），在地獄、虛空或秘境都能用。讀條時移動或受傷就會中斷 */
let recall=null;
function useRecall(){if(recall){toast('已經在讀條了');return}if(P.riding||dead)return;recall={t:3,p:P.p.clone(),hp:P.hp};snd('portal');toast('📜 回城中……站著別動')}
function tickRecall(dt){if(!recall)return;const r=recall;r.t-=dt;
  if(dead||P.p.distanceTo(r.p)>.6||P.hp<r.hp||!(inv[slot]&&inv[slot].id===RSCROLL)){recall=null;toast('回城被打斷了');snd('fizz');return}
  const a=performance.now()/200;for(let k=0;k<2;k++){const b=a+k*Math.PI;glowBurst(P.p.x+Math.cos(b)*1.2,P.p.y+(3-r.t)*.6,P.p.z+Math.sin(b)*1.2,k?0x70e0ff:0xc070ff,1,.2)}
  if(r.t>0)return;recall=null;if(survival())useSelected(1);const to={x:P.spawn[0]+.5,z:P.spawn[2]+.5};
  for(let i=0;i<20;i++)glowBurst(P.p.x,P.p.y+i*.1,P.p.z,[0xc070ff,0x70e0ff,0xffffff][i%3],3,1.2);
  pendingMagic=to;P.p.set(to.x,H-4,to.z);P.v.set(0,0,0);P.fallY=null;P.broom=false;if(survival())P.fly=false;ready=false;tkey='';snd('portal');
  for(const m of mobs)if(m.tame&&!m.sit)m.p.set(to.x,H-4,to.z+1);achieve('recall');toast('🏠 回到了重生點')}
