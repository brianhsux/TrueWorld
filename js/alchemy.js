'use strict';
/* 煉金台：手上拿著材料、對煉金台按右鍵，就會消耗材料和法力把它轉化成更珍貴的東西。拿著其他東西右鍵會列出所有配方 */
const ALCH_R=[[IINGOT,2,GINGOT,1,4],[GINGOT,4,DIAMOND,1,12],[SHARD,4,MANASHARD,1,3],[MANASHARD,4,EMERALD,1,2],[COBBLE,8,AMETHYST,2,3],[DIRT,4,MGRASS,4,2],[COALI,8,GLOWDUST,4,3],[MPETAL,2,PO_MANA,1,2]];
function alchN(id){const d=IT[id]||BL[id];return d?d.name:'?'}
function useAlchemy(h){const s=inv[slot];swing();const r=s&&ALCH_R.find(r=>r[0]===s.id);
  if(!r){toast('⚗️ 煉金配方：'+ALCH_R.map(r=>alchN(r[0])+'×'+r[1]+'→'+alchN(r[2])+(r[3]>1?'×'+r[3]:'')).join('、'),true);return}
  if(survival()&&s.n<r[1]){toast('需要 '+r[1]+' 個'+alchN(r[0]));return}
  if(survival()&&(P.mana||0)<r[4]){toast('法力不足（需要 '+r[4]+' 點）');snd('fizz');return}
  if(survival()){useSelected(r[1]);P.mana-=r[4]}
  spawnItem(r[2],r[3],h.x+.5,h.y+1.2,h.z+.5);for(let k=0;k<3;k++)glowBurst(h.x+.5,h.y+1+k*.2,h.z+.5,[0xffd060,0xc080ff,0x80e0ff][k],6,.7);snd('levelup');
  ST.alch=(ST.alch||0)+1;achieve('alchemy');if(r[2]===DIAMOND)achieve('alchdiamond')}
