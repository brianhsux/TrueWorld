'use strict';
/* 冰刺平原的北極熊：平常慢慢晃，被打就會生氣追著咬；離太遠或過一陣子就消氣 */
function bearSteer(mb,dt,dx,dz,dist){if(!mb.angry||!survival()||dead)return null;
  mb.calmT=(mb.calmT||20)-dt;if(mb.calmT<=0||dist>24){mb.angry=0;mb.calmT=20;return null}
  if(dist<1.9&&mb.atkT<=0){mb.atkT=1.1;if(shieldBlock(mb.p.x,mb.p.z)){mb.v.x-=dx/(dist||1)*4;mb.v.z-=dz/(dist||1)*4}else damage(armorHit(5),'被北極熊撲倒了');mobSound(mb,1)}
  return[Math.atan2(dx,dz),dist>1.4?mb.D.speed*1.5:0]}
let bearT=0;
function tickBears(dt){bearT-=dt;if(bearT>0)return;bearT=5;if(inNether(P.p.x)||inVoid(P.p.x))return;
  let n=0;for(const m of mobs)if(m.type==='pbear')n++;if(n>=3)return;
  const a=Math.random()*6.28,r=24+Math.random()*20,x=Math.floor(P.p.x+Math.sin(a)*r),z=Math.floor(P.p.z+Math.cos(a)*r);
  if(!loadedAt(x,z)||column(x,z).bio!=='icespike'||Math.random()<.5)return;const c=chunks.get(K(x>>4,z>>4));if(!c)return;
  const hy=c.hmap[(x&15)+(z&15)*CS];if(getBlock(x,hy-1,z)!==SNOW)return;const k=1+(Math.random()<.4?1:0);
  for(let i=0;i<k;i++){const b=spawnMob('pbear',x+.5+i,hy+.05,z+.5);if(i){b.baby=300;b.R.root.scale.setScalar(.5)}}}
