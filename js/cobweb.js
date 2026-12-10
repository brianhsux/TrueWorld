'use strict';
/* 蜘蛛網與洞穴蜘蛛：礦坑裡到處是蜘蛛網，走進去會變得很慢；洞穴蜘蛛咬人會讓人中毒 */
const inWeb=()=>{const x=Math.floor(P.p.x),z=Math.floor(P.p.z);return getBlock(x,Math.floor(P.p.y+.1),z)===COBWEB||getBlock(x,Math.floor(P.p.y+1.2),z)===COBWEB};
function poisonP(t){if(!survival())return;P.fx.poison=Math.max(P.fx.poison||0,t);fxKey=''}
let poisT=0,cspT=0;
function tickPoison(dt){if(fxOn('poison')&&survival()){poisT-=dt;if(poisT<=0){poisT=1.25;if(P.hp>1)damage(1,'中毒死了')}}else poisT=0}
// 礦坑裡（地底的木板地板、頭上有木樑）會生出洞穴蜘蛛
function tickCaveSpiders(dt){cspT-=dt;if(cspT>0)return;cspT=2;if(!survival()||diff===0||P.p.y>SEA-2||inNether(P.p.x)||inVoid(P.p.x))return;
  let n=0;for(const m of mobs)if(m.type==='cspider')n++;if(n>=4)return;
  for(let t=0;t<10;t++){const x=Math.floor(P.p.x+(Math.random()-.5)*32),z=Math.floor(P.p.z+(Math.random()-.5)*32);
    if(Math.hypot(x-P.p.x,z-P.p.z)<7||!loadedAt(x,z))continue;
    for(let y=Math.floor(P.p.y)-4;y<=Math.floor(P.p.y)+4;y++)if(y<SEA-2&&getBlock(x,y-1,z)===PLANKS&&!SOLID[getBlock(x,y,z)]&&!SOLID[getBlock(x,y+1,z)]&&getBlock(x,y+3,z)!==AIR&&!nearLight(x,y,z)){spawnMob('cspider',x+.5,y+.05,z+.5);return}}}
