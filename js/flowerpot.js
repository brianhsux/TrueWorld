'use strict';
/* 花盆：拿花、樹苗、蘑菇、仙人掌、竹子、草叢對花盆右鍵種進去；空手右鍵拿回來 */
const POTTABLE=new Set([FLOWER_R,FLOWER_Y,FLOWER_B,...WFLN.map((_,k)=>WFL+k),...HYBN.map((_,k)=>HYB+k),SAPLING,MUSH_R,MUSH_B,CACTUS,BAMBOO,TALLGRASS,CFAN,CFAN+1,CFAN+2,BUSH,BUSH_R]);
function usePot(h,s){const k=MK(h.x,h.y,h.z),cur=meta.get(k)|0;
  if(!cur){if(!s||!POTTABLE.has(s.id))return false;meta.set(k,s.id);if(survival())useSelected(1);snd('place');swing();remeshAt(h.x,h.y,h.z);achieve('pot');dirtySave=true;return true}
  if(s&&s.id!==cur)return false;meta.delete(k);if(addItem(cur,1)>0)spawnItem(cur,1,h.x+.5,h.y+.7,h.z+.5);snd('pop');swing();remeshAt(h.x,h.y,h.z);refreshHUD();dirtySave=true;return true}
function potParts(m){const pot=BL[FPOT].faces[1],soil=BL[DIRT].faces[0],r=[[.31,0,.31,.69,.375,.69,pot],[.345,.3,.345,.655,.35,.655,soil]];
  if(!m||!BL[m])return r;const t=BL[m].faces[1];
  if(m===CACTUS)r.push([.4,.35,.4,.6,.95,.6,t]);
  else if(m===BAMBOO)r.push([.45,.35,.45,.55,.98,.55,t]);
  else r.push([.495,.35,.22,.505,.95,.78,t],[.22,.35,.495,.78,.95,.505,t]);
  return r}
