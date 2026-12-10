'use strict';
/* 大地法杖：從腳前朝準心方向依序竄出一排岩刺，刺傷並掀飛路徑上的怪物。岩刺幾秒後會沉回地下，不會留下方塊。
   強化等級越高，岩刺越長越遠 */
const spikes=[];
function spikeGround(x,z,y0){for(let y=y0+2;y>=y0-4;y--)if(SOLID[getBlock(x,y-1,z)]&&!SOLID[getBlock(x,y,z)]&&getBlock(x,y,z)!==WATER)return y;return null}
function castEarth(S,L){const dx=-Math.sin(P.yaw),dz=-Math.cos(P.yaw),n=8+2*(L||0);let y0=Math.floor(P.p.y),hit=new Set();
  for(let i=0;i<n;i++)setTimeout(()=>{if(dead)return;const fx=P.p.x+dx*(2+i),fz=P.p.z+dz*(2+i),x=Math.floor(fx),z=Math.floor(fz),g=spikeGround(x,z,y0);if(g===null)return;y0=g;
    const h=1+(i%2)+(i>n-3?1:0),set=[];for(let k=0;k<h;k++)if(getBlock(x,g+k,z)===AIR){setBlock(x,g+k,z,SPIKE);set.push([x,g+k,z])}
    spikes.push({b:set,t:3});burst(x,g,z,STONE,6,1);if(i%2===0)snd('dig');
    for(const m of mobs)if(!m.dead&&!hit.has(m)&&!m.tame&&!m.owned&&Math.hypot(m.p.x-x-.5,m.p.z-z-.5)<1.4&&Math.abs(m.p.y-g)<3){hit.add(m);hurtMob(m,elemEarth(m,S.dmg),null);if(m.v)m.v.y=Math.max(m.v.y,9);if(hit.size>=4)achieve('earth4')}
    if(Math.hypot(P.p.x-x-.5,P.p.z-z-.5)<.9&&Math.abs(P.p.y-g)<1.5)P.p.y=g+h+.02},i*70);
  achieve('earth');camShake=Math.max(camShake||0,.25)}
function tickSpikes(dt){for(let i=spikes.length-1;i>=0;i--){const s=spikes[i];s.t-=dt;if(s.t>0)continue;
    for(const[x,y,z]of s.b.reverse())if(getBlock(x,y,z)===SPIKE){setBlock(x,y,z,AIR);if(Math.random()<.4)burst(x,y,z,STONE,3,.6)}spikes.splice(i,1)}}
