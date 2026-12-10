'use strict';
/* 鴨子：草原和沼澤的水邊住著鴨媽媽，後面跟著排成一列的小鴨子。牠們會浮在水面上划水，上岸時搖搖擺擺。用種子可以讓鴨子繁殖 */
function duckFloat(mb){const x=Math.floor(mb.p.x),z=Math.floor(mb.p.z);let y=Math.floor(mb.p.y+.3);if(getBlock(x,y,z)!==WATER)return false;while(getBlock(x,y+1,z)===WATER&&y<H-2)y++;
  mb.v.y=(y+.72-mb.p.y)*5;return true}
function duckSteer(mb,dt,dist,dx,dz){const t=performance.now()/1000,sw=duckFloat(mb);mb.R.root.rotation.z=!sw&&Math.hypot(mb.v.x,mb.v.z)>.3?Math.sin(t*12)*.15:0;
  if(mb.follow&&!mb.follow.dead&&mobs.includes(mb.follow)){const f=mb.follow,fx=f.p.x-Math.sin(f.yaw)*.75-mb.p.x,fz=f.p.z-Math.cos(f.yaw)*.75-mb.p.z,fd=Math.hypot(fx,fz);
    if(fd>12){mb.p.set(f.p.x,f.p.y+.2,f.p.z)}if(dist<6&&Math.random()<dt*.3)achieve('duck');return[Math.atan2(fx,fz),fd>.35?Math.min(mb.D.speed*1.6,fd*2):0]}
  if(sw){if(Math.random()<dt*.25)mb.ddir=Math.random()*6.28;if(Math.random()<dt*.15&&ac&&dist<16)try{tone(520,380,.12,'square',.03);tone(500,360,.12,'square',.03,.16)}catch(e){}return[mb.ddir??mb.yaw,mb.D.speed*.6]}
  return null}
function duckFamily(x,y,z){const mom=spawnMob('duck',x,y,z);let prev=mom;const n=2+(Math.random()*3|0);for(let i=0;i<n;i++){const d=spawnMob('duck',x-(i+1)*.6,y,z);d.baby=300;d.R.root.scale.setScalar(.5);d.follow=prev;prev=d}return mom}
