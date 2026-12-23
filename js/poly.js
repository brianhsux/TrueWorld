'use strict';
/* 變形法杖：對準一隻敵對怪物施法，把牠變成雞、兔子、豬或青蛙。Boss（虛空龍、水晶巨像、熔岩巨像、天空守衛者、女巫……）不受影響，
   女巫被變形時會反彈成你自己身上的緩慢效果。被變成小動物的怪物 60 秒後會恢復原形 */
const POLY_IMMUNE=new Set(['dragon','crystal','colossus','golem','warden','lich','mimic','treant','yeti','ebeast','kraken','pharaoh']),POLY_TO=['chicken','pig','frog','sheep'];
function castPoly(S,L){const r=mobRay(20+6*L),m=r&&r.mob;
  if(!m||m.dead||m.tame||m.owned||!m.D.hostile){toast('要對準一隻敵對生物');return false}
  if(m.type==='witch'){P.fx.slow=Math.max(P.fx.slow||0,8);toast('🧙 女巫把咒語彈了回來！');snd('fizz');return true}
  if(POLY_IMMUNE.has(m.type)||m.D.boss){toast(m.D.name+'不受變形術影響');glowBurst(m.p.x,m.p.y+m.D.h/2,m.p.z,0xff80c0,10,.8);return true}
  const to=POLY_TO[Math.random()*POLY_TO.length|0],x=m.p.x,y=m.p.y,z=m.p.z,from=m.type;removeMob(m);
  const n=spawnMob(to,x,y,z);if(n){n.polyFrom=from;n.polyT=60;n.persist=true}
  for(let k=0;k<26;k++)glowBurst(x,y+.6,z,[0xff80c0,0xffe080,0x80e0ff][k%3],1,1);snd('pop');ST.polys=(ST.polys||0)+1;achieve('poly');if(ST.polys>=20)achieve('poly20');return true}
function tickPoly(dt){for(const m of [...mobs]){if(!m.polyT||m.dead)continue;m.polyT-=dt;if(Math.random()<dt*2)glowBurst(m.p.x,m.p.y+m.D.h+.2,m.p.z,0xff80c0,1,.2);
  if(m.polyT<=0){const x=m.p.x,y=m.p.y,z=m.p.z,from=m.polyFrom;removeMob(m);spawnMob(from,x,y,z);for(let k=0;k<14;k++)glowBurst(x,y+.8,z,0x9060c0,1,.8);snd('pop')}}}
