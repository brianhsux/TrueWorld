'use strict';
/* 傳送石：放下後右鍵啟動，之後每次右鍵就會傳送到下一顆已啟動的傳送石（主世界、地獄、秘境都可以互傳）。
   生存模式每次傳送消耗 3 點法力。蹲下右鍵可以在傳送石旁邊放方塊；打掉傳送石就會從清單移除 */
let pendingWay=null;
function ways(){if(!ST.ways)ST.ways=[];return ST.ways}
function wayRealm(x){return inMagic(x)?'秘境':inNether(x)?'地獄':inVoid(x)?'虛空':'主世界'}
function wayIdx(x,y,z){return ways().findIndex(w=>w[0]===x&&w[1]===y&&w[2]===z)}
function useWaystone(h){const W=ways();let i=wayIdx(h.x,h.y,h.z);swing();
  if(i<0){W.push([h.x,h.y,h.z,wayRealm(h.x)+'傳送石 #'+(W.length+1)]);dirtySave=true;glowBurst(h.x+.5,h.y+1.2,h.z+.5,0x70e0ff,14,1);snd('levelup');
    toast('✨ '+W[W.length-1][3]+' 已啟動'+(W.length>1?'，再按一次右鍵就能傳送':'，再放一顆傳送石就能互相傳送'));achieve('waystone');if(W.length>=4)achieve('waystone4');return}
  if(W.length<2){toast('只有這一顆傳送石，再放一顆並啟動吧');return}
  if(P.riding||dead)return;if(survival()&&(P.mana||0)<3){toast('法力不足（傳送需要 3 點）');return}
  const t=W[(i+1)%W.length];if(survival())P.mana-=3;
  for(let k=0;k<16;k++)glowBurst(P.p.x,P.p.y+k*.12,P.p.z,[0x70e0ff,0xc070ff,0xffffff][k%3],2,1);snd('portal');
  pendingWay=t;P.p.set(t[0]+.5,t[1]+1.05,t[2]+.5);P.v.set(0,0,0);P.fallY=null;P.broom=false;if(survival())P.fly=false;ready=false;tkey='';
  for(const m of mobs)if(m.tame&&!m.sit)m.p.set(t[0]+.5,t[1]+1.2,t[2]+1.5);toast('🌀 傳送到 '+t[3]);ST.wayTp=(ST.wayTp||0)+1}
function wayBroken(x,y,z){const i=wayIdx(x,y,z);if(i>=0){const n=ways()[i][3];ways().splice(i,1);dirtySave=true;toast(n+' 已移除')}}
function tickWaystones(dt){if(pendingWay&&ready){const t=pendingWay;pendingWay=null;P.p.set(t[0]+.5,t[1]+1.05,t[2]+.5);P.v.set(0,0,0);
    if(getBlock(t[0],t[1],t[2])!==WAYST){wayBroken(t[0],t[1],t[2]);toast('那顆傳送石已經不見了……')}
    for(let k=0;k<16;k++)glowBurst(P.p.x+Math.cos(k)*1.6,P.p.y+.1+k*.04,P.p.z+Math.sin(k)*1.6,[0x70e0ff,0xc070ff][k%2],1,.4);unstick()}}
