'use strict';
/* 營火：發光、冒煙，最多同時烤四份生食；站上去會燙 */
const camps=new Map();let campT=0;
function useCamp(h,s){const key=MK(h.x,h.y,h.z);let c=camps.get(key);if(!c){c={s:[0,0,0,0],t:[0,0,0,0]};camps.set(key,c)}
  if(!s||!SMELT[s.id]||!IT[SMELT[s.id]]||!IT[SMELT[s.id]].food){const n=c.s.filter(Boolean).length;toast(n?`營火上正在烤 ${n} 份食物`:'拿生肉或生魚右鍵放上營火烤');return true}
  const i=c.s.indexOf(0);if(i<0){toast('營火上已經放滿了');return true}
  c.s[i]=s.id;c.t[i]=20;swing();snd('place');if(survival())useSelected(1);refreshHUD();dirtySave=true;return true}
function campBroken(key,x,y,z){const c=camps.get(key);if(!c)return;for(const id of c.s)if(id)spawnItem(id,1,x+.5,y+.5,z+.5);camps.delete(key)}
function tickCamps(dt){
  for(const[key,c]of camps){const[x,y,z]=key.split(',').map(Number);
    if(!loadedAt(x,z))continue;if(getBlock(x,y,z)!==CAMPFIRE){camps.delete(key);continue}
    for(let i=0;i<4;i++)if(c.s[i]){c.t[i]-=dt;if(c.t[i]<=0){spawnItem(SMELT[c.s[i]],1,x+.5,y+.7,z+.5);c.s[i]=0;snd('pop');dirtySave=true}}}
  campT-=dt;if(campT>0)return;campT=.25;
  const pcx=Math.floor(P.p.x)>>4,pcz=Math.floor(P.p.z)>>4;
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const ch=chunks.get(K(pcx+dx,pcz+dz));if(!ch)continue;
    for(const i of ch.srcs){if(ch.data[i]!==CAMPFIRE)continue;const x=ch.cx*CS+i%CS,z=ch.cz*CS+(i/CS|0)%CS,y=i/CSCS|0;
      if(Math.random()<.5)glowBurst(x+.3+Math.random()*.4,y+.5,z+.3+Math.random()*.4,0xffa040,1,.6);
      glowBurst(x+.4+Math.random()*.2,y+.8,z+.4+Math.random()*.2,0x8a8a8a,1,.3)}}
  // 站在營火上會燙
  if(survival()&&getBlock(Math.floor(P.p.x),Math.floor(P.p.y-.05),Math.floor(P.p.z))===CAMPFIRE&&!fxOn('fire'))damage(1,'在營火上燙死了')}
