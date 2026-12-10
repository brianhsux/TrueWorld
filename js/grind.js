'use strict';
/* 砂輪：拿著附魔過的物品對砂輪右鍵，可以磨掉所有附魔、拿回一些經驗；拿著受損的工具則會順便修一點耐久 */
function useGrind(h){const s=inv[slot];if(!s){toast('拿著附魔過的物品對砂輪右鍵，可以磨掉附魔');return}
  const lv=s.e?Object.values(s.e).reduce((a,b)=>a+b,0):0;
  if(!lv){toast(iname(s.id)+'沒有附魔');return}
  delete s.e;addXP(lv*6+Math.floor(Math.random()*5));swing();snd('dig');burst(h.x,h.y+1,h.z,STONE,10,.8);for(let i=0;i<6;i++)spawnXPOrbSafe(h.x+.5,h.y+1.1,h.z+.5);
  toast('⚙️ 磨掉了 '+iname(s.id)+' 的附魔，拿回一些經驗');achieve('grind');refreshHUD()}
function spawnXPOrbSafe(x,y,z){if(typeof glowBurst==='function')glowBurst(x,y,z,0x9cff60,6,1.5)}
