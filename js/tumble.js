'use strict';
/* 風滾草：沙漠裡一團團乾枯的草球會順著風向一路彈跳滾動，風向每隔一陣子會改變。打散它可以得到木棍和種子 */
let windDir=Math.random()*6.28,windT=60,tumT=5;
function tumbleSteer(mb,dt){const sp=Math.hypot(mb.v.x,mb.v.z);mb.R.spin=(mb.R.spin||0)+sp*dt*2.2;if(mb.R.ball)mb.R.ball.rotation.x=mb.R.spin;
  if(mb.ground&&Math.random()<dt*2.5)mb.v.y=2.5+Math.random()*2.5;mb.life=(mb.life??70)-dt;if(mb.life<=0){mb.hp=0;mb.dead=.01;mb.noDrop=1}
  return[windDir+Math.sin(performance.now()/2000+mb.p.x)*.25,mb.D.speed*(1+rainAmt)]}
function tickTumble(dt){windT-=dt;if(windT<=0){windT=50+Math.random()*80;windDir+=(Math.random()-.5)*2.4}
  tumT-=dt;if(tumT>0)return;tumT=6+Math.random()*8;if(inNether(P.p.x)||inVoid(P.p.x))return;const c=column(Math.floor(P.p.x),Math.floor(P.p.z));if(c.bio!=='desert'&&c.bio!=='badlands')return;
  if(mobs.filter(m=>m.type==='tumble').length>=4)return;const a=windDir+Math.PI+(Math.random()-.5)*1.4,r=18+Math.random()*8,x=Math.floor(P.p.x+Math.sin(a)*r),z=Math.floor(P.p.z+Math.cos(a)*r);
  if(!loadedAt(x,z))return;const h=column(x,z).h;if(getBlock(x,h+1,z)!==AIR)return;spawnMob('tumble',x+.5,h+1.3,z+.5);if(Math.hypot(x-P.p.x,z-P.p.z)<30)achieve('tumble')}
