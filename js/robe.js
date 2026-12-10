'use strict';
/* 法師長袍套裝：用月光花瓣縫製的四件防具（帽子、長袍、褲子、靴子）。防禦力不高，但每穿一件法力回復 +0.4／秒，
   湊齊整套後所有法術傷害再 +15%，而且施法時身邊會飄出星光 */
function robeCount(){let n=0;for(const a of armor)if(a&&a.id>=MROBE&&a.id<MROBE+4)n++;return n}
function robeApply(S){if(robeCount()<4)return S;if(Math.random()<.7)glowBurst(P.p.x,P.p.y+1.2,P.p.z,0xd0b0ff,6,.6);return Object.assign({},S,{dmg:(S.dmg||0)*1.15})}
function robeRegen(){return robeCount()*.4}
let robeT=0,robeFull=false;
function tickRobe(dt){robeT-=dt;if(robeT>0)return;robeT=.5;const f=robeCount()===4;if(f&&!robeFull){toast('🧙 法師長袍套裝效果：法術傷害 +15%');achieve('robe')}robeFull=f;
  if(f&&Math.random()<.5)glowBurst(P.p.x+(Math.random()-.5),P.p.y+.2,P.p.z+(Math.random()-.5),0xb090ff,1,.25)}
