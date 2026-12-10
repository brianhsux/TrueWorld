'use strict';
/* 甜莓叢：針葉林地上的矮灌木，成熟時右鍵採莓果；走進去會變慢、被刺傷。蹲下對草地右鍵可以種莓果 */
let bushHurtT=0;
const inBush=()=>{const b=getBlock(Math.floor(P.p.x),Math.floor(P.p.y+.1),Math.floor(P.p.z));return b===BUSH||b===BUSH_R};
function tickBerry(dt){P.bush=!P.fly&&inBush();bushHurtT-=dt;
  if(P.bush&&survival()&&!dead&&bushHurtT<=0&&Math.hypot(P.v.x,P.v.z)>.6){bushHurtT=1;damage(1,'被莓叢刺傷了')}}
function pickBerries(h){setBlock(h.x,h.y,h.z,BUSH);plants.set(MK(h.x,h.y,h.z),1);const n=2+(Math.random()*2|0);
  if(addItem(BERRY,n)>0)spawnItem(BERRY,n,h.x+.5,h.y+.6,h.z+.5);snd('pop');swing();refreshHUD();burst(h.x,h.y+.5,h.z,BUSH_R,6,.5);return true}
function plantBerry(h){if(!h||h.n[1]!==1)return false;const g=getBlock(h.x,h.y,h.z);if(g!==GRASS&&g!==DIRT&&g!==SNOW)return false;
  const y=h.y+1;if(getBlock(h.x,y,h.z)!==AIR)return false;setBlock(h.x,y,h.z,BUSH);plants.set(MK(h.x,y,h.z),1);if(survival())useSelected(1);snd('place');swing();return true}
