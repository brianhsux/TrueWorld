'use strict';
/* 輸送帶：把上面的人、生物、掉落物往箭頭方向送；後面接容器會拿東西出來，前面接容器會放進去；旁邊通電時停下 */
const BLTV=2.2,BLTIN=new Set([CHEST,BARREL,DISP,TROUGH,AUTOC,MILLB,STALL]);let bltT=0;const bltStop=new Map();
/* 站在哪一格輸送帶上；停著或不是輸送帶回傳 null */
function bltAt(p,dy){const x=Math.floor(p.x),y=Math.floor(p.y-dy),z=Math.floor(p.z);if(getBlock(x,y,z)!==BELT)return null;const k=MK(x,y,z);let s=bltStop.get(k);const n=performance.now();if(!s||n-s[1]>250){s=[powered(x,y,z),n];bltStop.set(k,s)}return s[0]?null:[x,y,z,GDIR[(meta.get(k)|0)&3]]}
/* 沿著前進方向移動，同時慢慢靠到中線 */
function bltPush(q,dt,go,p){const[x,,z,[dx,dz]]=q,c=clamp(((dx?z:x)+.5-(dx?p.z:p.x))*3,-1,1)*dt;go(dx?0:2,(dx||dz)*BLTV*dt);if(Math.abs(c)>1e-4)go(dx?2:0,c)}
const bltCan=(b,k,s)=>(b!==AUTOC||acTakes(k,s))&&(b!==MILLB||milTakes(k,s))&&(b!==STALL||stlVal(s.id)>0);
function tickBelts(dt){if(!ready)return;const L=rcL[BELT];if(!L.length){if(bltStop.size)bltStop.clear();return}if(bltStop.size>600)bltStop.clear();
  if(!P.riding&&!P.fly&&!dead&&P.ground){const q=bltAt(P.p,.1);if(q)bltPush(q,dt,(a,d)=>collideMove(P.p,.3,1.8,a,d,null),P.p)}
  if(copGuest())return;
  for(const m of mobs)if(!m.dead&&m!==P.riding&&!m.D.fly){const q=bltAt(m.p,.1);if(q)bltPush(q,dt,(a,d)=>collideMove(m.p,m.D.w/2,m.D.h,a,d,null),m.p)}
  for(let i=ents.length-1;i>=0;i--){const e=ents[i],q=bltAt(e.p,.25);if(!q)continue;e.age=Math.min(e.age,200);const[x,y,z,[dx,dz]]=q;
    bltPush(q,dt,(a,d)=>{const k=a?'z':'x',o=e.p[k];e.p[k]+=d;if(SOLID[getBlock(Math.floor(e.p.x),Math.floor(e.p.y-.12),Math.floor(e.p.z))])e.p[k]=o},e.p);
    // 到了盡頭、前面是容器：放進去
    const fx=x+dx,fz=z+dz,b=getBlock(fx,y+1,fz),b2=getBlock(fx,y,fz),yy=BLTIN.has(b)?y+1:BLTIN.has(b2)?y:null;if(yy==null||((dx?(e.p.x-x):(e.p.z-z))-.5)*(dx||dz)<.2)continue;
    const k=MK(fx,yy,fz),bb=getBlock(fx,yy,fz);if(!bltCan(bb,k,e))continue;const c=getChest(k),n=e.n,l=putInto(c,e.id,e.n,e.d,e.e);if(l===n)continue;ST.bltN=(ST.bltN||0)+n-l;if(ST.bltN>=100)achieve('belt');dirtySave=true;if(curChest===c)renderInv();if(l<=0){scene.remove(e.mesh);ents.splice(i,1)}else e.n=l}
  // 起點後面的箱子：每 0.8 秒拿一個出來，前面堵住就先不拿
  bltT-=dt;if(bltT>0)return;bltT=.8;for(const[x,y,z]of L){if(getBlock(x,y,z)!==BELT)continue;const[dx,dz]=GDIR[(meta.get(MK(x,y,z))|0)&3];let k=null;for(const yy of[y+1,y]){const b=getBlock(x-dx,yy,z-dz);if(b===CHEST||b===BARREL){k=MK(x-dx,yy,z-dz);break}}
    if(!k||ents.length>150||SOLID[getBlock(x,y+1,z)]||powered(x,y,z))continue;if(ents.some(e=>Math.abs(e.p.x-x-.5)<.6&&Math.abs(e.p.z-z-.5)<.6&&Math.abs(e.p.y-y-1.1)<.6))continue;
    const c=getChest(k),i=c.s.findIndex(Boolean);if(i<0)continue;const s=c.s[i],e=spawnItem(s.id,1,x+.5-dx*.3,y+1.15,z+.5-dz*.3,0,0,0,s.d,s.e);if(!e)continue;s.n--;if(s.n<=0)c.s[i]=null;dirtySave=true;if(curChest===c)renderInv()}}
/* 升降台：同一直排往上或往下找最近的一個 */
const LFTMAX=40;let lft=null,lftWait=false,lftTold=false;
function lftFind(x,y,z,s){for(let k=1;k<=LFTMAX;k++){const q=y+s*k;if(q<1||q>=H-2)return null;if(getBlock(x,q,z)===LIFT)return!SOLID[getBlock(x,q+1,z)]&&!SOLID[getBlock(x,q+2,z)]?q:null}return null}
function lftStep(dt){
  if(lft){if(dead||P.riding){lft=null;return false}lft.t+=dt;const k=Math.min(1,lft.t/lft.d),e=k*k*(3-2*k);P.p.set(lft.x+.5+(lft.ox-lft.x-.5)*(1-e),lft.a+(lft.b-lft.a)*e,lft.z+.5+(lft.oz-lft.z-.5)*(1-e));P.v.set(0,0,0);P.fallY=null;P.ground=true;if(k>=1){lft=null;lftWait=true;snd('click');glowBurst(P.p.x,P.p.y+.1,P.p.z,0x80f0ff,8,.8)}return true}
  const up=!!keys.Space,dn=!!keys.KeyC;if(lftWait){if(up||dn){keys.Space=false;return false}lftWait=false}
  let on=false;if(P.ground&&!P.fly&&!P.riding&&!dead){const x=Math.floor(P.p.x),y=Math.floor(P.p.y-.1),z=Math.floor(P.p.z);on=getBlock(x,y,z)===LIFT;
    if(on&&(up||dn)){const q=lftFind(x,y,z,up?1:-1);if(q!=null){lft={x,z,a:P.p.y,b:q+1.001,ox:P.p.x,oz:P.p.z,t:0,d:.35+Math.abs(q-y)*.06};snd('jumpslime');achieve('lift');return true}if(dn||lftFind(x,y,z,-1)!=null)toast(up?'上面沒有升降台了':'下面沒有升降台了'),lftWait=true}
    else if(on&&!lftTold){lftTold=true;toast(touchMode?'升降台：按跳躍往上，按蹲下往下':'升降台：跳躍往上，C 往下')}}
  P.onLift=on;return false}
/* 觸控：站在升降台上時，蹲下鍵就是往下一層，不會變成蹲著 */
addEventListener('load',()=>$('#bsneak').addEventListener('pointerdown',e=>{if(!P.onLift||P.drg||lft||ui!==null)return;e.preventDefault();e.stopImmediatePropagation();keys.ShiftLeft=false;$('#bsneak').classList.remove('on');lftWait=false;keys.KeyC=true;lftStep(0);keys.KeyC=false},true));
{const t=tickFurn;tickFurn=function(dt){t(dt);tickBelts(dt)};const ph=physics;physics=function(dt){if(lftStep(dt))return;return ph(dt)}}
