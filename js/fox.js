'use strict';
/* 狐狸：白天窩著睡覺，晚上出來偷吃甜莓；怕人，看到人靠近會跑開。用甜莓餵兩隻狐狸生下的小狐狸會信任你、跟著你 */
function foxSteer(mb,dt,dx,dz,dist){
  const sleep=daylight>.5&&!mb.panic&&!mb.love&&dist>3;mb.R.root.scale.y=(mb.baby?.5:1)*(sleep?.6:1);if(sleep)return[mb.yaw,0];
  if(mb.trust){if(dist>4&&dist<24)return[Math.atan2(dx,dz),mb.D.speed*.8];}
  else if(dist<5&&!(keys.ShiftLeft||keys.ShiftRight)&&survival()){return[Math.atan2(-dx,-dz),mb.D.speed*1.3]}
  mb.berT=(mb.berT||0)-dt;if(mb.berT>0)return null;
  // 找附近成熟的莓叢
  if(!mb.bush||getBlock(mb.bush[0],mb.bush[1],mb.bush[2])!==BUSH_R){mb.bush=null;const x0=Math.floor(mb.p.x),y0=Math.floor(mb.p.y),z0=Math.floor(mb.p.z);
    for(let i=0;i<24&&!mb.bush;i++){const x=x0+(Math.random()*17|0)-8,z=z0+(Math.random()*17|0)-8;for(let y=y0-2;y<=y0+2;y++)if(getBlock(x,y,z)===BUSH_R){mb.bush=[x,y,z];break}}
    if(!mb.bush){mb.berT=3;return null}}
  const bx=mb.bush[0]+.5-mb.p.x,bz=mb.bush[2]+.5-mb.p.z,bd=Math.hypot(bx,bz);
  if(bd<1){setBlock(mb.bush[0],mb.bush[1],mb.bush[2],BUSH);plants.set(MK(...mb.bush),1);burst(mb.bush[0],mb.bush[1]+.5,mb.bush[2],BUSH_R,6,.5);mobSound(mb,.6);mb.bush=null;mb.berT=20;return[mb.yaw,0]}
  return[Math.atan2(bx,bz),mb.D.speed*.7]}
let foxT=0;
function tickFoxes(dt){foxT-=dt;if(foxT>0)return;foxT=8;if(inNether(P.p.x)||inVoid(P.p.x))return;
  let n=0;for(const m of mobs)if(m.type==='fox')n++;if(n>=3||Math.random()<.5)return;
  const a=Math.random()*6.28,r=20+Math.random()*16,x=Math.floor(P.p.x+Math.sin(a)*r),z=Math.floor(P.p.z+Math.cos(a)*r);
  if(!loadedAt(x,z)||column(x,z).bio!=='taiga')return;const c=chunks.get(K(x>>4,z>>4));if(!c)return;const hy=c.hmap[(x&15)+(z&15)*CS];
  const g=getBlock(x,hy-1,z);if(g!==GRASS&&g!==SNOW)return;spawnMob('fox',x+.5,hy+.05,z+.5)}
