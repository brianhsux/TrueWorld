'use strict';
/* 企鵝：住在冰刺平原和針葉林的雪地海岸，左右搖擺地走路；在冰上會趴下來用肚子滑行，下水後游得很快。用魚可以讓牠們繁殖 */
function penguinSteer(mb,dt,dist,dx,dz){const t=performance.now()/1000,R=mb.R,b=getBlock(Math.floor(mb.p.x),Math.floor(mb.p.y-.05),Math.floor(mb.p.z)),inW=getBlock(Math.floor(mb.p.x),Math.floor(mb.p.y+.3),Math.floor(mb.p.z))===WATER;
  const slide=(b===ICE||b===PICE)&&!inW,sp=Math.hypot(mb.v.x,mb.v.z);
  R.root.rotation.x=slide||inW?1.35:0;R.root.rotation.z=!slide&&!inW&&sp>.2?Math.sin(t*10)*.18:0;
  if(inW){mb.v.y=Math.max(mb.v.y,(SEA-.4-mb.p.y)*2);if(Math.random()<dt*.5)mb.dirP=Math.random()*6.28;return[mb.dirP??0,mb.D.speed*2.6]}
  if(slide){if(dist<5&&Math.random()<dt)achieve('penguin');return[mb.yaw,mb.D.speed*2.2]}
  return null}
