'use strict';
/* 下面接自動合成機時只送配方需要的材料，其他的留在原地。
   漏斗：把上方箱子裡的東西、或掉在漏斗上的物品，一個一個搬進正下方的箱子 */
function putInto(c,id,n,d,e){const mx=maxStack(id);
  if(d==null&&!e&&mx>1)for(let i=0;i<27&&n>0;i++){const s=c.s[i];if(s&&s.id===id&&s.d==null&&!s.e&&s.n<mx){const t=Math.min(mx-s.n,n);s.n+=t;n-=t}}
  for(let i=0;i<27&&n>0;i++)if(!c.s[i]){const t=Math.min(mx,n);c.s[i]={id,n:t};if(d!=null)c.s[i].d=d;if(e)c.s[i].e=e;n-=t}return n}
let hopT=0,hopScanT=0,hopList=[];
function scanHoppers(){hopList=[];const cx0=Math.floor(P.p.x)>>4,cz0=Math.floor(P.p.z)>>4;
  for(let cx=cx0-3;cx<=cx0+3;cx++)for(let cz=cz0-3;cz<=cz0+3;cz++){const e=edits.get(K(cx,cz));if(!e)continue;
    for(const[i,b]of e)if(b===HOPPER)hopList.push([cx*CS+i%CS,Math.floor(i/CSCS),cz*CS+Math.floor(i/CS)%CS])}}
function tickHoppers(dt){hopScanT-=dt;if(hopScanT<=0){hopScanT=3;scanHoppers()}
  hopT-=dt;if(hopT>0)return;hopT=.4;
  for(const[x,y,z]of hopList){const bb=getBlock(x,y-1,z);if(getBlock(x,y,z)!==HOPPER||(bb!==CHEST&&bb!==BARREL&&bb!==DISP&&bb!==TROUGH&&bb!==AUTOC&&bb!==MILLB&&bb!==STALL))continue;const dk=MK(x,y-1,z),dst=getChest(dk),can=s=>s&&(bb!==AUTOC||acTakes(dk,s))&&(bb!==MILLB||milTakes(dk,s))&&(bb!==STALL||stlVal(s.id)>0);
    if(getBlock(x,y+1,z)===CHEST||getBlock(x,y+1,z)===BARREL){const src=getChest(MK(x,y+1,z));const i=src.s.findIndex(can);if(i<0)continue;const s=src.s[i];
      if(putInto(dst,s.id,1,s.d,s.e)===0){s.n--;if(s.n<=0)src.s[i]=null;if(curChest===src||curChest===dst)renderInv()}continue}
    for(let k=ents.length-1;k>=0;k--){const e=ents[k];if(Math.abs(e.p.x-x-.5)>.8||Math.abs(e.p.z-z-.5)>.8||e.p.y<y+.4||e.p.y>y+1.8||!can(e))continue;
      const left=putInto(dst,e.id,e.n,e.d,e.ench||e.e);if(left<=0){scene.remove(e.mesh);ents.splice(k,1)}else e.n=left;if(curChest===dst)renderInv();achieve('hopper');break}}}
