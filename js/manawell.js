'use strict';
/* 魔力泉：放在基地裡的魔法泉水方塊。站在 5 格內，法力回復 +3／秒（多座不疊加），泉面會不斷冒出光點 */
let wellT=0,nearWell=null;
function tickManaWell(dt){wellT-=dt;if(wellT<=0){wellT=1;nearWell=null;const x0=Math.floor(P.p.x),y0=Math.floor(P.p.y),z0=Math.floor(P.p.z);
    out:for(let dy=-3;dy<=3;dy++)for(let dz=-5;dz<=5;dz++)for(let dx=-5;dx<=5;dx++)if(getBlock(x0+dx,y0+dy,z0+dz)===MWELL){nearWell=[x0+dx,y0+dy,z0+dz];break out}}
  if(!nearWell)return;const[x,y,z]=nearWell;if(Math.random()<dt*10)glowBurst(x+.2+Math.random()*.6,y+1.05,z+.2+Math.random()*.6,Math.random()<.6?0x60e0ff:0xc0a0ff,1,.35);
  if(P.mana!==undefined&&P.mana<maxMana()){P.mana=Math.min(maxMana(),P.mana+dt*3);if(Math.random()<dt*3)glowBurst(P.p.x,P.p.y+.4,P.p.z,0x80e8ff,1,.3)}}
