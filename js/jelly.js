'use strict';
/* 水母：夜晚的海裡會出現發光的水母，一收一放地慢慢往上漂，照亮附近的海水。碰到觸手會被螫到中毒，下水時要小心 */
const JCOL=[0xff7ac8,0x7ad8ff,0xb08aff];
function jellySpawn(){if(daylight>.4)return;let n=0;for(const m of mobs)if(m.type==='jelly')n++;if(n>=6)return;
  const a=Math.random()*6.28,r=8+Math.random()*18,x=Math.floor(P.p.x+Math.sin(a)*r),z=Math.floor(P.p.z+Math.cos(a)*r);if(!loadedAt(x,z))return;
  if(getBlock(x,SEA-3,z)!==WATER||getBlock(x,SEA,z)!==WATER)return;const m=spawnMob('jelly',x+.5,SEA-2-Math.random()*2,z+.5);m.jc=JCOL[Math.random()*3|0];
  for(const q of m.R.mats)if(q!==m.R.mats[1])q.color.setHex(m.jc)}
function jellySteer(mb,dt,dist,dx,dy,dz){const t=performance.now()/1000+(mb.seedJ??(mb.seedJ=Math.random()*9)),pulse=Math.sin(t*2.2);
  mb.R.root.scale.set(1+pulse*.12,1-pulse*.15,1+pulse*.12);mb.ty=pulse>.6?.9:-.25;mb.spd=.25;
  mb.stingCD=(mb.stingCD||0)-dt;if(Math.hypot(P.p.x-mb.p.x,P.p.y+.6-mb.p.y-.4,P.p.z-mb.p.z)<1.1&&mb.stingCD<=0&&survival()&&!dead){mb.stingCD=1.5;damage(1,'被水母螫到了');poisonP(4);achieve('jelly')}
  if(daylight>.6&&Math.random()<dt*.2)mb.hp=0}
