'use strict';
/* 蛇：叢林和沼澤的草叢裡、沙漠的沙地上會有蛇在慢慢滑行。不會主動追人，但靠太近會盤起身子嘶嘶警告，再不退開就會撲上來咬一口讓你中毒。蹲下慢慢走可以避免驚動牠 */
function snakeSteer(mb,dt,dist,dx,dz){const t=performance.now()/1000,segs=mb.R.segs;mb.strikeCD=Math.max(0,(mb.strikeCD||0)-dt);
  const sneak=keys.ShiftLeft||keys.ShiftRight,alert=dist<4.5&&!sneak&&!dead&&mode!=='creative'&&Math.abs(P.p.y-mb.p.y)<2;
  let face=mb.yaw,want=mb.D.speed;
  if(alert){face=Math.atan2(dx,dz);want=0;mb.hissT=(mb.hissT||0)-dt;if(mb.hissT<=0){mb.hissT=1.4;if(ac&&dist<14)try{noiseHit(.5,5200,.08,1.5)}catch(e){}}
    if(dist<1.9&&mb.strikeCD<=0){mb.strikeCD=2.5;mb.lunge=.25;if(!shieldBlock(mb.p.x,mb.p.z,2)){damage(armorHit(2),'被蛇咬了一口');P.fx.poison=Math.max(P.fx.poison||0,6);toast('🐍 被蛇咬了！中毒了…');achieve('snake')}}}
  else{if(Math.random()<dt*.3)mb.wander=(mb.wander||mb.yaw)+(Math.random()-.5)*2;face=mb.wander??mb.yaw;if(daylight<.3)want=0}
  if(mb.lunge>0){mb.lunge-=dt;want=6}
  if(segs){const mv=alert?.25:1;segs.forEach((s,i)=>{s.position.x=Math.sin(t*(alert?3:7)-i*.9)*.09*mv*(i/segs.length+.3);s.position.y=alert&&i<3?.06+(3-i)*.07:.06})}
  return[face,want]}
