'use strict';
/* 雪仗：冬天白天走進村莊，村民會笑著朝你丟雪球（不會受傷，只會被推一下）。用雪球回擊，打中五次就算你贏，村民會送你綠寶石當獎品 */
let sfT=3,sfScore=0,sfHits=0,sfTold=false;
function tickSnowfight(dt){sfT-=dt;if(sfT>0)return;sfT=1.6+Math.random()*1.6;if(season!==3||daylight<.45||dead||mode==='creative'&&!window.sfTest)return;
  const vs=mobs.filter(m=>m.type==='villager'&&!m.dead&&m.p.distanceTo(P.p)<14&&m.p.distanceTo(P.p)>3);if(!vs.length)return;
  const mb=vs[Math.random()*vs.length|0],dx=P.p.x-mb.p.x,dy=P.p.y+1.2-(mb.p.y+1.6),dz=P.p.z-mb.p.z,d=Math.hypot(dx,dz),T=Math.max(.35,d/16);
  mb.yaw=Math.atan2(dx,dz);throwBall(mb.p.x+dx/d*.5,mb.p.y+1.6,mb.p.z+dz/d*.5,dx/T+(Math.random()-.5),dy/T+10*T,dz/T+(Math.random()-.5),mb,'fight');snd('pop');
  if(!sfTold){sfTold=true;toast('❄️ 村民朝你丟雪球！撿雪球回擊，打中五下就算贏')}}
function snowHitPlayer(b){const l=Math.hypot(b.v.x,b.v.z)||1;P.v.x+=b.v.x/l*3;P.v.z+=b.v.z/l*3;P.v.y=Math.max(P.v.y,2.5);sfHits++;snd('dig');glowBurst(P.p.x,P.p.y+1.4,P.p.z,0xffffff,10,1)}
function snowHitVillager(mb){if(season!==3)return;sfScore++;glowBurst(mb.p.x,mb.p.y+1.4,mb.p.z,0xffffff,10,1);
  if(sfScore>=5){sfScore=0;spawnItem(EMERALD,2,mb.p.x,mb.p.y+1.2,mb.p.z);toast('🏆 打雪仗贏了！村民笑著送你兩顆綠寶石（你被打中 '+sfHits+' 次）');sfHits=0;achieve('snowfight');snd('levelup')}
  else toast('❄️ 打中了！'+sfScore+' / 5')}
