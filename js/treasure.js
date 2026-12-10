'use strict';
/* 埋藏的寶藏：海灘底下的寶箱。藏寶圖會標出最近的一個；指南針指向重生點 */
const treasureKeys=new Set(),treasureFound=new Set();
const TLOOT=[[DIAMOND,1,4,.7],[EMERALD,2,6,.8],[GINGOT,3,8,.7],[IINGOT,4,10,.8],[PO_HEAL,1,2,.5],[PO_BREATH,1,2,.5],[FISH_C,3,6,.6],[TNT,1,3,.4],[ROCKET,4,8,.4],[GLIDER,1,1,.12]];
function treasureChunk(cx,cz){const rx=Math.floor(cx/6),rz=Math.floor(cz/6);if(hash(rx,91,rz)>=.75)return false;
  if(cx!==rx*6+Math.floor(hash(rx,92,rz)*6)||cz!==rz*6+Math.floor(hash(rx,93,rz)*6))return false;
  return column(cx*16+8,cz*16+8).bio==='beach'}
function treasure(ch){if(!treasureChunk(ch.cx,ch.cz))return;const X0=ch.cx*CS,Z0=ch.cz*CS,h=column(X0+8,Z0+8).h,y=Math.max(3,h-2),key=MK(X0+8,y,Z0+8);
  ch.data[8+8*CS+y*CSCS]=CHEST;treasureKeys.add(key);if(!meta.has(key))meta.set(key,4)}
function fillTreasure(c){for(const[id,a,b,p]of TLOOT)if(Math.random()<p){let i;do i=Math.random()*27|0;while(c.s[i]);c.s[i]=id===GLIDER?{id,n:1,d:300}:{id,n:a+Math.floor(Math.random()*(b-a+1))}}achieve('treasure')}
// 用藏寶圖：找最近、還沒挖過的寶藏
function readMap(){const pcx=Math.floor(P.p.x)>>4,pcz=Math.floor(P.p.z)>>4;let best=null;
  if(inNether(P.p.x)){toast('藏寶圖在異界沒有作用');return}
  for(let r=0;r<=60&&!best;r++)for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++){if(Math.max(Math.abs(dx),Math.abs(dz))!==r)continue;const cx=pcx+dx,cz=pcz+dz;
    if(!treasureChunk(cx,cz))continue;const X=cx*16+8,Z=cz*16+8;if(treasureFound.has(K(cx,cz)))continue;const d=Math.hypot(X-P.p.x,Z-P.p.z);if(!best||d<best.d)best={x:X,z:Z,d,k:K(cx,cz)}}
  if(!best){toast('地圖上看不出附近有寶藏…');return}
  P.treasure=[best.x,best.z,best.k];snd('pop');toast('地圖上標出了寶藏位置（小地圖上的紅色 ✕），大約 '+Math.round(best.d)+' 格遠');dirtySave=true}
/* 手持指南針或藏寶圖時，畫面上方顯示方向 */
function tickCompass(){const s=inv[slot],el=$('#compass');let tgt=null,label='';
  if(s&&s.id===MAP&&P.treasure){tgt=P.treasure;label='寶藏'}else if(s&&s.id===COMPASS){if(inNether(P.p.x)){el.hidden=false;el.innerHTML='<i style="transform:rotate('+(Date.now()/3%360)+'deg)">➤</i> 指針亂轉…';return}tgt=P.spawn?[P.spawn[0],P.spawn[2]]:[0,0];label='重生點'}
  else if(s&&s.id===CLOCK){el.hidden=ui!==null;el.innerHTML=clockText();return}
  else if(s&&s.id===RCOMPASS){if(!P.lastDeath){el.hidden=ui!==null;el.innerHTML='<i>✦</i> 你還沒有倒下過';return}tgt=P.lastDeath;label='上次倒下的地方';if(Math.hypot(tgt[0]-P.p.x,tgt[1]-P.p.z)<4)achieve('recover')}
  if(!tgt||ui!==null){el.hidden=true;return}
  const dx=tgt[0]-P.p.x,dz=tgt[1]-P.p.z,d=Math.hypot(dx,dz);
  // 世界方向轉成相對視角的角度（0 = 正前方）
  const a=Math.atan2(dx,-dz)+P.yaw;el.hidden=false;el.innerHTML=`<i style="transform:rotate(${(a*180/Math.PI-90).toFixed(0)}deg)">➤</i> ${label} ${Math.round(d)} 格`;
  if(label==='寶藏'&&d<3)el.innerHTML+='　往下挖！'}
function mapMarker(){if(!P.treasure||inNether(P.p.x))return;let dx=(P.treasure[0]-P.p.x)*2,dz=(P.treasure[1]-P.p.z)*2;const l=Math.hypot(dx,dz);if(l>56){dx*=56/l;dz*=56/l}
  mctx.strokeStyle='#ff2020';mctx.lineWidth=2.5;const x=64+dx,y=64+dz;mctx.beginPath();mctx.moveTo(x-4,y-4);mctx.lineTo(x+4,y+4);mctx.moveTo(x+4,y-4);mctx.lineTo(x-4,y+4);mctx.stroke()}
