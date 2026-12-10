'use strict';
/* 沼澤青蛙：一跳一跳地走，會追著附近的小史萊姆把牠吃掉（吐出黏液球） */
function frogSteer(mb,dt){mb.hopT=(mb.hopT||0)-dt;let prey=null,pd=8;
  for(const o of mobs)if(o.type==='slimelet'&&!o.dead){const d=o.p.distanceTo(mb.p);if(d<pd){pd=d;prey=o}}
  if(prey&&pd<1.7){hurtMob(prey,99,null);spawnItem(SLIMEBALL,1,prey.p.x,prey.p.y+.3,prey.p.z);mobSound(mb,1);snd('pop');if(mb.p.distanceTo(P.p)<16)achieve('frog')}
  if(mb.panic>0)return null;
  if(!mb.ground)return[mb.yaw,1.8];
  if(mb.hopT>0)return[mb.yaw,0];
  mb.hopT=prey?.6+Math.random()*.4:1.5+Math.random()*3;const face=prey?Math.atan2(prey.p.x-mb.p.x,prey.p.z-mb.p.z):Math.random()*6.28;mb.yaw=face;
  mb.v.y=prey?5.5:4.6;mb.v.x=Math.sin(face)*2;mb.v.z=Math.cos(face)*2;return[face,0]}
