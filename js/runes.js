'use strict';
/* 符文陷阱：貼在地上的薄符文，敵對怪物踩上去就會觸發（玩家和寵物不會）。
   火焰符文：燃燒並造成傷害；冰霜符文：凍住 4 秒；雷電符文：召喚一道落雷。觸發後要 4 秒才能再次發動 */
const runeCd=new Map();let runeT=0;
function tickRunes(dt){runeT-=dt;if(runeT>0)return;runeT=.2;const now=performance.now();
  for(const m of mobs){if(m.dead||m.tame||m.owned||!m.D.hostile)continue;const x=Math.floor(m.p.x),z=Math.floor(m.p.z);
    for(const y of[Math.floor(m.p.y+.05),Math.floor(m.p.y-.05)]){const b=getBlock(x,y,z);if(b!==RUNE_F&&b!==RUNE_I&&b!==RUNE_L)continue;
      const k=MK(x,y,z);if((runeCd.get(k)||0)>now)break;runeCd.set(k,now+4000);fireRune(b,x+.5,y,z+.5);break}}}
function fireRune(b,x,y,z){const near=mobs.filter(m=>!m.dead&&!m.tame&&!m.owned&&Math.hypot(m.p.x-x,m.p.z-z)<2&&Math.abs(m.p.y-y)<2);
  if(b===RUNE_F){for(const m of near){m.fireT=Math.max(m.fireT||0,4);hurtMob(m,6,null)}for(let k=0;k<20;k++)glowBurst(x,y+.3,z,k%2?0xff8030:0xffd040,1,.9);snd('fire')}
  else if(b===RUNE_I){for(const m of near){m.frozenT=4;hurtMob(m,3,null)}for(let k=0;k<20;k++)glowBurst(x,y+.3,z,k%2?0x80e0ff:0xffffff,1,.9);snd('break')}
  else{lightning(x,z,10)}
  ST.runes=(ST.runes||0)+1;achieve('rune')}
