'use strict';
/* 流浪商人：白天偶爾出現在玩家附近，賣各地才有的東西；待五分鐘左右就會離開 */
PROF.trader={name:'流浪商人',col:0x2a4a9a,trades:[[[EMERALD,1],[BAMBOO,6]],[[EMERALD,1],[VINE,6]],[[EMERALD,2],[CORAL,4]],[[EMERALD,2],[CFAN+1,4]],[[EMERALD,2],[PICE,6]],[[EMERALD,1],[CACTUS,4]],[[EMERALD,2],[RSAND,12]],[[EMERALD,1],[SAPLING,3]],[[EMERALD,3],[FJAR,2]],[[EMERALD,5],[NAMETAG,1]],[[EMERALD,6],[BALLOON,1]],[[EMERALD,4],[SEYE,1]]]};
let traderT=180,traderMob=null;
function tickTrader(dt){
  if(traderMob){traderMob.wanderT-=dt;
    if(traderMob.dead||!mobs.includes(traderMob)){traderMob=null}
    else if(traderMob.wanderT<=0&&traderMob.p.distanceTo(P.p)>6&&curTrade!==traderMob){burst(traderMob.p.x,traderMob.p.y+1,traderMob.p.z,GLASS,14,1);removeMob(traderMob);traderMob=null;toast('流浪商人離開了')}
    return}
  traderT-=dt;if(traderT>0)return;traderT=240+Math.random()*240;
  if(daylight<.5||inNether(P.p.x)||inVoid(P.p.x)||Math.random()<.4)return;
  for(let tries=0;tries<12;tries++){const a=Math.random()*6.28,r=10+Math.random()*10,x=Math.floor(P.p.x+Math.sin(a)*r),z=Math.floor(P.p.z+Math.cos(a)*r);
    if(!loadedAt(x,z))continue;const c=chunks.get(K(x>>4,z>>4));if(!c)continue;const y=c.hmap[(x&15)+(z&15)*CS];
    const g=getBlock(x,y-1,z);if(!SOLID[g]||g===LEAVES||getBlock(x,y,z)!==AIR||getBlock(x,y+1,z)!==AIR)continue;
    const mb=spawnMob('villager',x+.5,y+.05,z+.5);mb.prof='trader';mb.R.mats[0].color.setHex(PROF.trader.col);mb.wanderT=300;traderMob=mb;burst(x+.5,y+1,z+.5,GLASS,14,1);toast('一位流浪商人出現在附近！',true);snd('level');return}}
