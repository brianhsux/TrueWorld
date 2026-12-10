'use strict';
/* 章魚：溫暖淺海的海床上躲著章魚，身體顏色會模仿底下的方塊，幾乎看不出來。靠太近牠會突然變紅、噴出墨汁，然後一溜煙游走 */
const OCTCOL={[SAND]:0xd8c890,[STONE]:0x8a8a8a,[DIRT]:0x7a5a3a,[SANDSTONE]:0xd4c08a,[COBBLE]:0x7a7a7a};
function octSteer(mb,dt,dist,dx,dy,dz){mb.scare=(mb.scare||0)-dt;const by=getBlock(Math.floor(mb.p.x),Math.floor(mb.p.y-.3),Math.floor(mb.p.z));
  const t=performance.now()/1000;mb.R.legs&&mb.R.legs.forEach((l,i)=>l.rotation.x=Math.sin(t*3+i)*.4);
  if(mb.scare>0){mb.spd=2.2;mb.ty=.6;for(const m of mb.R.mats.slice(0,1))m.color.setHex(Math.sin(t*20)>0?0xd83020:0xff7050);return}
  if(dist<3.2&&P.water){mb.scare=3;mb.dir=Math.atan2(-dx,-dz);squidInk(mb);achieve('octopus');return}
  const c=OCTCOL[by]??0x9a7a6a;mb.R.mats[0].color.lerp(new THREE.Color(c),Math.min(1,dt*2));mb.ty=-1;mb.spd=.25}
function octSpawn(){let n=0;for(const m of mobs)if(m.type==='octopus')n++;if(n>=3)return;const a=Math.random()*6.28,r=8+Math.random()*14,x=Math.floor(P.p.x+Math.sin(a)*r),z=Math.floor(P.p.z+Math.cos(a)*r);
  if(!loadedAt(x,z))return;const c=column(x,z);if(c.h>SEA-3||c.h<SEA-12||c.temp<0)return;spawnMob('octopus',x+.5,c.h+1.1,z+.5)}
