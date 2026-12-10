'use strict';
/* 魔力風暴：在魔法秘境偶爾會颳起魔力風暴（約 50 秒）。天空中不斷有發光的魔力碎片拖著尾巴墜落，落地後變成可撿的魔力碎片；
   風暴期間法力恢復加倍。生存模式才會掉碎片 */
let mstorm=0,msT=0,msCheck=0;const msStreaks=[];
function tickManaStorm(dt){const here=inMagic(P.p.x);
  if(!mstorm){msCheck-=dt;if(msCheck<=0){msCheck=30;if(here&&Math.random()<.06){mstorm=50;toast('🌌 魔力風暴來了！天上開始掉落魔力碎片',true);snd('portal')}}}
  else{mstorm=Math.max(0,mstorm-dt);if(!here)mstorm=0;if(!mstorm&&here)toast('魔力風暴平息了')}
  if(mstorm&&here){if(survival()&&(P.mana||0)<maxMana()){P.mana=Math.min(maxMana(),(P.mana||0)+dt*.6);statsDirty=true}
    msT-=dt;if(msT<=0){msT=1.2+Math.random();const a=Math.random()*6.283,r=4+Math.random()*12,x=P.p.x+Math.cos(a)*r,z=P.p.z+Math.sin(a)*r;msStreaks.push({x,z,y:P.p.y+28,vx:(Math.random()-.5)*4,vz:(Math.random()-.5)*4})}}
  for(let i=msStreaks.length-1;i>=0;i--){const s=msStreaks[i];s.y-=dt*16;s.x+=s.vx*dt;s.z+=s.vz*dt;if(gfxQ>0)glowBurst(s.x,s.y,s.z,Math.random()<.5?0x80e0ff:0xd0a0ff,1,.15);
    const g=magicH(Math.floor(s.x),Math.floor(s.z));if(s.y<=Math.max(g,MSEA)+1.2){msStreaks.splice(i,1);glowBurst(s.x,s.y,s.z,0xa0f0ff,12,1.2);snd('fizz');if(survival())spawnItem(MANASHARD,1,s.x,s.y+.3,s.z)}}}
