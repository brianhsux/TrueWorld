'use strict';
/* 鐘：敲響後，32 格內的怪物頭上會出現穿牆可見的紅色標記，村民也會四散躲避 */
let bellCD=0;const marked=new Set();
/* 在怪物頭上掛穿牆可見的紅色標記 t 秒 */
function markMob(mb,t){mb.markT=t;if(!mb.R.mark){const s=wpLabel('！','#ff4a3a');s.scale.set(2.2,.42,1);s.position.y=mb.D.h+.7;s.renderOrder=9;mb.R.root.add(s);mb.R.mark=s}marked.add(mb)}
function ringBell(h){if(bellCD>0)return;bellCD=1.2;swing();achieve('bell');
  if(ac)try{[0,.05,.1].forEach((d,i)=>setTimeout(()=>tone(880*(1+i*.5),860*(1+i*.5),1.4,'sine',.09-i*.025),d*1000))}catch(e){}
  glowBurst(h.x+.5,h.y+.5,h.z+.5,0xffd040,10,1.2);let n=0;
  for(const mb of mobs){if(mb.dead)continue;const d=mb.p.distanceTo(P.p);if(d>32)continue;
    if(mb.type==='villager')mb.panic=8;
    else if(mb.D.hostile){n++;markMob(mb,12)}}
  toast(n?`鐘聲響起：附近有 ${n} 隻怪物！`:'鐘聲響起：附近很安全')}
function tickBells(dt){bellCD=Math.max(0,bellCD-dt);for(const mb of[...marked]){mb.markT-=dt;
  if(mb.markT<=0||mb.dead||!mobs.includes(mb)){if(mb.R.mark){mb.R.root.remove(mb.R.mark);mb.R.mark.material.map.dispose();mb.R.mark=null}marked.delete(mb)}
  else if(mb.R.mark)mb.R.mark.material.opacity=mb.markT<2?mb.markT/2:.6+.4*Math.abs(Math.sin(performance.now()/250))}}
