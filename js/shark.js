'use strict';
/* 鯊魚：深海裡有灰色的鯊魚在水面附近巡游，只露出一片背鰭。你一下水靠近，牠就會繞過來咬人——在深海游泳時最好搭船 */
function sharkSteer(mb,dt,dist,dx,dy,dz){mb.biteCD=(mb.biteCD||0)-dt;const inW=P.water&&!P.fly;
  if(inW&&dist<16&&survival()&&!dead){mb.dir=Math.atan2(dx,dz);mb.ty=clamp((dy+.4)*2,-2,2);mb.spd=dist>4?2:1.4;
    if(dist<1.6&&mb.biteCD<=0){mb.biteCD=1.6;damage(armorHit(4),'被鯊魚咬了');const l=Math.hypot(dx,dz)||1;P.v.x+=dx/l*4;P.v.z+=dz/l*4;snd('hit');achieve('shark')}return}
  mb.spd=.8;mb.ty=clamp((SEA-.9-mb.p.y)*1.5,-1.5,1.5);if(dist<20&&Math.random()<dt*.5)mb.dir=Math.atan2(dx,dz)+1.4}
function sharkSpawn(){let n=0;for(const m of mobs)if(m.type==='shark')n++;if(n>=2)return;const a=Math.random()*6.28,r=18+Math.random()*16,x=Math.floor(P.p.x+Math.sin(a)*r),z=Math.floor(P.p.z+Math.cos(a)*r);
  if(!loadedAt(x,z)||column(x,z).h>SEA-7||column(x,z).temp<-.2)return;spawnMob('shark',x+.5,SEA-2,z+.5)}
