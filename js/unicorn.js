'use strict';
/* 獨角獸：極稀有，只在清晨的櫻花林出現。白色身體、金色螺旋角、彩虹鬃毛，跑過的地方會留下彩虹閃光。可以像馬一樣騎乘馴服，跑得比馬還快 */
let uniT=30;
function tickUnicorn(dt){uniT-=dt;
  for(const m of mobs)if(m.type==='unicorn'&&!m.dead){const sp=Math.hypot(m.v.x,m.v.z);if(sp>1&&Math.random()<dt*14)glowBurst(m.p.x,m.p.y+.6,m.p.z,new THREE.Color().setHSL(Math.random(),1,.65).getHex(),2,.4);
    if(m.R.horn)m.R.horn.material.emissiveIntensity=.5+Math.sin(performance.now()/300)*.3;if(P.riding===m&&m.owned)achieve('unicorn')}
  if(uniT>0)return;uniT=40;if(!(time>.0&&time<.12)||rainAmt>.3||mobs.some(m=>m.type==='unicorn'))return;
  const c=column(Math.floor(P.p.x),Math.floor(P.p.z));if(c.bio!=='cherry'||Math.random()>.35)return;
  for(let k=0;k<20;k++){const a=Math.random()*6.28,r=16+Math.random()*14,x=Math.floor(P.p.x+Math.sin(a)*r),z=Math.floor(P.p.z+Math.cos(a)*r);
    for(let y=Math.floor(P.p.y)+10;y>Math.floor(P.p.y)-10;y--)if(getBlock(x,y,z)===GRASS&&getBlock(x,y+1,z)===AIR&&getBlock(x,y+2,z)===AIR){spawnMob('unicorn',x+.5,y+1.05,z+.5);toast('🦄 晨霧中好像有什麼閃閃發光的東西……',true);return}}}
