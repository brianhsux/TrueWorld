'use strict';
/* 銅：銅礦燒成銅錠，四個銅錠合成銅塊。銅塊放著會慢慢氧化（橘→褐→青綠→銅綠）；拿蜂蜜右鍵可以上蠟停住變化，拿斧頭右鍵可以刮回前一階段或刮掉蠟 */
SMELT[CUORE]=CINGOT;SMELT[VENISON]=VENISON_C;SMELT[KELP]=DKELP;
const waxed=new Set(),CUN=['銅塊','微氧化的銅塊','氧化的銅塊','銅綠塊'];
let cuT=0,cuList=[];
function tickCopper(dt){cuT-=dt;if(cuT>0)return;cuT=4;const cx0=Math.floor(P.p.x)>>4,cz0=Math.floor(P.p.z)>>4;
  for(let cx=cx0-3;cx<=cx0+3;cx++)for(let cz=cz0-3;cz<=cz0+3;cz++){const e=edits.get(K(cx,cz));if(!e)continue;
    for(const[i,b]of e){if(b<CU0||b>=CU3)continue;const x=cx*CS+i%CS,y=Math.floor(i/CSCS),z=cz*CS+Math.floor(i/CS)%CS;if(waxed.has(MK(x,y,z)))continue;
      if(Math.random()<.02)setBlock(x,y,z,b+1)}}}
function useCopper(h,s){const k=MK(h.x,h.y,h.z);
  if(s.id===HONEY){if(waxed.has(k)){toast('這塊已經上過蠟了');return true}waxed.add(k);useSelected(1);swing();snd('pop');burst(h.x,h.y+.5,h.z,h.b,8,.6);toast('🍯 上蠟完成，'+CUN[h.b-CU0]+'不會再氧化');dirtySave=true;achieve('wax');return true}
  const t=IT[s.id]&&IT[s.id].tool;if(!t||t.type!=='axe')return false;
  if(waxed.has(k)){waxed.delete(k);toast('刮掉了蠟')}else if(h.b>CU0){setBlock(h.x,h.y,h.z,h.b-1);toast('刮回 '+CUN[h.b-1-CU0])}else return false;
  swing();snd('dig');burst(h.x,h.y+.5,h.z,h.b,8,.6);wearTool();dirtySave=true;return true}
