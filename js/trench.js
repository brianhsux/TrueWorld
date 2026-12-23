'use strict';
/* 海溝：原本 4 格以上深的海底，有些地方會再往下陷，最深到 24 格。舊世界裡玩家動過的區塊和周圍四個區塊維持原本的海床，
   免得蓋在海裡的東西懸空；那份名單第一次讀到舊存檔時算好，存在 ST.sea0。這個檔要在 world.js 之前載入 */
const seaKeep=new Set(),skKey=(cx,cz)=>cx*131072+cz;
function trenchDrop(x,z,h){const n=N.e.n2(x/80+50,z/80-30);if(n<=-.12)return 0;if(seaKeep.size&&seaKeep.has(skKey(x>>4,z>>4)))return 0;
  return Math.min(h-4,Math.round(clamp((SEA-h-3)/3,0,1)*clamp((n+.12)*4,0,1)*15))}
function seaMark(list){seaKeep.clear();for(const k of list||[]){const[a,b]=k.split(',').map(Number);for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)seaKeep.add(skKey(a+i,b+j))}}
/* 讀檔時呼叫：舊存檔沒有 sea0，用已經改過的區塊當名單 */
function seaLoad(st,keys){if(!(st&&'sea0'in st))ST.sea0=keys.length?keys:0;seaMark(ST.sea0)}
