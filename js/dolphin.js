'use strict';
/* 海豚：深海裡成群出沒，會游到玩家身邊；跟著海豚游泳會獲得「海豚的恩典」游得更快 */
let dolT=0,dolCount=0;
function dolphinSteer(mb,dt,dist,dx,dy,dz){
  if(P.water&&dist<14){if(dist>2.5){mb.dir=Math.atan2(dx,dz);mb.ty=Math.max(-1.5,Math.min(1.5,dy*.8))}
    if(dist<5){if(dolT<=0)toast('🐬 海豚的恩典：游泳速度提升');dolT=6;achieve('dolphin')}}
  const p=mb.p,surf=getBlock(Math.floor(p.x),Math.floor(p.y+1.2),Math.floor(p.z))!==WATER;
  if(surf&&Math.random()<dt*.4){mb.v.y=7;if(dist<24)burst(p.x-.5,p.y,p.z-.5,WATER,8,.8)}}
function tickDolphins(dt){if(dolT>0)dolT-=dt}
function dolphinSpawn(){let n=0;for(const m of mobs)if(m.type==='dolphin')n++;if(n>=5)return;
  const a=Math.random()*6.28,r=14+Math.random()*16,x=Math.floor(P.p.x+Math.sin(a)*r),z=Math.floor(P.p.z+Math.cos(a)*r);if(!loadedAt(x,z))return;
  if(getBlock(x,SEA-6,z)!==WATER||getBlock(x,SEA,z)!==WATER)return;const k=2+(Math.random()*2|0);for(let i=0;i<k;i++)spawnMob('dolphin',x+.5+(Math.random()-.5)*2,SEA-2,z+.5+(Math.random()-.5)*2)}
