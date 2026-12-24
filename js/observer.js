'use strict';
/* 觀察者：臉朝向的那一格只要有變化（方塊被放下、挖掉、作物長大、拉桿切換…），就送出一個短短的訊號。放的時候臉會朝向你正在看的方向 */
const obsQ=new Map(),obsT=new Map(),obsOn=new Set();
// 觀察者的 meta 存的是臉的方向，所以通電狀態另外記在 obsOn
function obsSet(x,y,z,on){const k=MK(x,y,z);if(on===obsOn.has(k))return;if(on)obsOn.add(k);else obsOn.delete(k);recompute(x,y,z)}
function obsNotify(x,y,z){for(const[dx,dy,dz]of N6){const ox=x-dx,oy=y-dy,oz=z-dz;if(getBlock(ox,oy,oz)!==OBSV)continue;const m=meta.get(MK(ox,oy,oz)),n=(FD[m]||FD[5]).n; // 那格可能留著上一種方塊的資料
  if(n[0]===dx&&n[1]===dy&&n[2]===dz)obsQ.set(MK(ox,oy,oz),[ox,oy,oz])}}
function tickObservers(dt){
  for(const[k,t]of obsT){const r=t-dt;if(r>0){obsT.set(k,r);continue}obsT.delete(k);const[x,y,z]=k.split(',').map(Number);obsSet(x,y,z,false)}
  if(!obsQ.size)return;const q=[...obsQ.values()];obsQ.clear();
  for(const[x,y,z]of q){const k=MK(x,y,z);if(obsT.has(k)||getBlock(x,y,z)!==OBSV)continue;obsT.set(k,.3);obsSet(x,y,z,true);achieve('observer')}}
