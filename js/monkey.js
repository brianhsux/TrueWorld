'use strict';
/* 猴子：叢林裡活蹦亂跳的猴子，會到處亂跳、爬上樹幹，吱吱叫個不停。手上拿著蘋果牠會跟過來，餵牠吃蘋果會開心地後空翻，然後把撿到的小東西送給你 */
const MGIFTS=[[STICK,2],[FEATHER,1],[SEEDS,3],[EMERALD,1],[GOLD,1],[SLIMEBALL,1],[BONE,1],[APPLE,1]];
function monkeySteer(mb,dt,dist,dx,dz){const t=performance.now()/1000,R=mb.R;
  if(mb.flip>0){mb.flip-=dt;R.root.rotation.x=(1-mb.flip/.7)*Math.PI*2;if(mb.flip<=0){R.root.rotation.x=0;if(mb.gift){const g=MGIFTS[Math.random()*MGIFTS.length|0];spawnItem(g[0],g[1],mb.p.x,mb.p.y+.8,mb.p.z,-dx/dist*2,3,-dz/dist*2);mb.gift=false;toast('🐒 猴子把撿到的東西送給你了！')}}return[mb.yaw,0]}
  if(R.tail)R.tail.rotation.x=Math.sin(t*3+mb.p.x)*.3-.4;if(R.arms)R.arms.forEach((a,i)=>a.rotation.x=Math.sin(t*9+i*3)*(mb.ground?.6:1.2));
  mb.chT=(mb.chT??Math.random()*5)-dt;if(mb.chT<=0){mb.chT=3+Math.random()*6;if(dist<18)mobSound(mb,.8)}
  const held=inv[slot];if(held&&held.id===APPLE&&dist<12&&!dead){if(dist<1.8)return[Math.atan2(dx,dz),0];return[Math.atan2(dx,dz),mb.D.speed*1.3]}
  // 碰到樹幹就往上爬
  const fx=Math.floor(mb.p.x+Math.sin(mb.yaw)*.6),fz=Math.floor(mb.p.z+Math.cos(mb.yaw)*.6),fb=getBlock(fx,Math.floor(mb.p.y+.5),fz);
  if(isLog(fb)||fb===LEAVES||fb===BAMBOO){mb.v.y=Math.max(mb.v.y,3.5)}
  else if(mb.ground&&Math.random()<dt*1.2)mb.v.y=5.5;
  if(Math.random()<dt*.6)mb.wd=(mb.wd??mb.yaw)+(Math.random()-.5)*2.5;return[mb.wd??mb.yaw,mb.D.speed]}
function feedMonkey(mb,s){if(!s||s.id!==APPLE||mb.flip>0)return false;if(survival())useSelected(1);refreshHUD();swing();snd('eat');mobSound(mb,1);
  mb.flip=.7;mb.v.y=6;mb.gift=Math.random()<.85;glowBurst(mb.p.x,mb.p.y+1,mb.p.z,0xffe070,6,.5);achieve('monkey');return true}
