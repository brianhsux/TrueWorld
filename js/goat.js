'use strict';
/* 山羊：住在高山上，會突然往上跳好高；偶爾低頭衝撞玩家，把人撞飛。撞到東西時可能掉下山羊角，吹響山羊角附近的動物會被嚇跑 */
function goatSteer(mb,dt,dist,dx,dz){if(mb.baby&&mb.parent)return null;
  if(mb.ground&&!mb.ramT&&Math.random()<dt*.12){mb.v.y=8.5;const a=Math.random()*6.28;mb.v.x=Math.sin(a)*3;mb.v.z=Math.cos(a)*3}
  mb.ramCD=(mb.ramCD??(6+Math.random()*10))-dt;
  if(!mb.ramT&&mb.ramCD<=0&&dist<9&&dist>2.5&&!(keys.ShiftLeft||keys.ShiftRight)&&!P.fly){mb.ramT=2.2;mb.ramCD=12+Math.random()*12}
  if(mb.ramT){mb.ramT=Math.max(0,mb.ramT-dt);if(mb.ramT>1.6)return[Math.atan2(dx,dz),0];
    if(dist<1.3&&!P.fly){const d=Math.hypot(dx,dz)||1;P.v.x+=dx/d*11;P.v.z+=dz/d*11;P.v.y=6;if(survival())damage(2,'被山羊撞飛了');snd('hurt');mb.ramT=0;achieve('goatram');
      if(!mb.hornDone&&Math.random()<.35){mb.hornDone=1;spawnItem(GHORN,1,mb.p.x,mb.p.y+.8,mb.p.z)}return null}
    return[Math.atan2(dx,dz),mb.D.speed*3.4]}return null}
let hornCD=0;
function useHorn(){if(hornCD>0)return;hornCD=3;if(ac){tone(220,200,1.6,'sawtooth',.25);tone(330,300,1.6,'triangle',.18,.05)}swing();
  let n=0;for(const m of mobs)if(!m.dead&&m.p.distanceTo(P.p)<24){m.panic=6;if(m.D.hostile){m.fleeT=5}n++}
  toast('📯 嗚——山羊角的聲音傳遍了山谷');achieve('horn')}
function tickGoat(dt){if(hornCD>0)hornCD-=dt}
