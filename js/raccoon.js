'use strict';
/* 浣熊：夜裡會有戴著「眼罩」的浣熊溜到你家，打開箱子偷走一組食物後逃之夭夭。追上去打倒牠就能把東西拿回來 */
let racT=90;
function isFood(id){return IT[id]&&IT[id].food}
function racTargets(){const out=[];for(const[k,c]of chests){if(!c.s.some(s=>s&&isFood(s.id)))continue;const[x,y,z]=k.split(',').map(Number);if(getBlock(x,y,z)!==CHEST)continue;if(Math.hypot(x-P.p.x,z-P.p.z)<20)out.push([x,y,z,k])}return out}
function tickRaccoon(dt){racT-=dt;if(racT>0)return;racT=80+Math.random()*100;
  if(!survival()||daylight>.3||inNether(P.p.x)||inVoid(P.p.x)||mobs.some(m=>m.type==='raccoon'&&!m.dead))return;const ts=racTargets();if(!ts.length)return;
  const t=ts[Math.random()*ts.length|0],a=Math.random()*6.28,x=t[0]+Math.cos(a)*14,z=t[2]+Math.sin(a)*14;if(!loadedAt(Math.floor(x),Math.floor(z)))return;
  const r=spawnMob('raccoon',x,column(Math.floor(x),Math.floor(z)).h+1.1,z);r.target=t;r.post=1;r.life=120}
function raccoonSteer(mb,dt,dist,dx,dz){mb.life=(mb.life||120)-dt;if(mb.life<=0&&dist>16){mb.hp=0;mb.dead=.01;mb.loot=null;return[0,0]}
  if(mb.loot){if(dist<14)return[Math.atan2(-dx,-dz),mb.D.speed*1.5];if(dist>40){mb.life=0}return[mb.yaw,mb.D.speed]}
  const t=mb.target;if(!t)return null;const tx=t[0]+.5-mb.p.x,tz=t[2]+.5-mb.p.z,td=Math.hypot(tx,tz);
  if(td<1.6){const c=chests.get(t[3]);if(c&&getBlock(t[0],t[1],t[2])===CHEST){const i=c.s.findIndex(s=>s&&isFood(s.id));if(i>=0){mb.loot=c.s[i];c.s[i]=null;dirtySave=true;snd('dig');
      if(Math.hypot(t[0]-P.p.x,t[2]-P.p.z)<24)toast('🦝 有浣熊在翻你的箱子！偷走了 '+IT[mb.loot.id].name+'！')}}if(!mb.loot)mb.target=null;return[mb.yaw,0]}
  return[Math.atan2(tx,tz),mb.D.speed]}
function raccoonLoot(mb){if(mb.loot){spawnItem(mb.loot.id,mb.loot.n,mb.p.x,mb.p.y+.5,mb.p.z);mb.loot=null;achieve('raccoon')}}
