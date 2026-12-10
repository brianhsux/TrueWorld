'use strict';
/* 紅鶴：海灘和沼澤的水邊會有一群粉紅色的紅鶴，大部分時間都單腳站著發呆，偶爾換腳或走幾步。靠太近牠們會快步走開 */
function flamingoSteer(mb,dt,dist,dx,dz){const f=mb.R.fold,sneak=keys.ShiftLeft||keys.ShiftRight;mb.stand=(mb.stand??Math.random()*8)-dt;
  let r;if(dist<4&&!sneak&&!dead){mb.stand=3;r=[Math.atan2(-dx,-dz),mb.D.speed*1.9]}
  else if(mb.stand>0)r=[mb.yaw,0];
  else{if(mb.stand<-2.5-Math.random()*2)mb.stand=5+Math.random()*10;r=[mb.yaw+(Math.random()-.5)*dt*3,mb.D.speed]}
  const oneLeg=r[1]===0;if(f)f.rotation.x+=((oneLeg?2.7:0)-f.rotation.x)*Math.min(1,dt*6);
  if(mb.R.head)mb.R.head.rotation.x=oneLeg?Math.sin(performance.now()/1800+mb.p.x)*.25+.15:0;
  if(oneLeg&&dist<12&&f&&f.rotation.x>2)achieve('flamingo');return r}
