'use strict';
/* 受擊方向：被附近的敵對生物打到時，畫面中央周圍會出現一道紅色弧光，指向攻擊者所在的方向（背後的攻擊會出現在下方），1 秒後淡出 */
const hdList=[];
addEventListener('load',()=>{const od=damage;damage=function(n,why,...r){const h0=P.hp;const v=od(n,why,...r);
  if(P.hp<h0&&n<999){let best=null,bd=7;for(const m of mobs){if(m.dead||!m.D.hostile||m.tame||m.owned)continue;const d=m.p.distanceTo(P.p);if(d<bd){bd=d;best=m}}if(best)hitDir(best.p)}return v}});
function hitDir(src){let o=hdList.find(x=>x.t<=0);if(!o){if(hdList.length>=4)return;const el=document.createElement('div');el.className='hitdir';$('#hud').appendChild(el);o={el,t:0,p:new THREE.Vector3()};hdList.push(o)}o.p.copy(src);o.t=1}
function tickHitDir(dt){for(const o of hdList){if(o.t<=0){o.el.style.opacity=0;continue}o.t-=dt;
  // 攻擊者相對於視線的水平角度：0 = 正前方（弧在上方），π = 背後（弧在下方）
  const a=Math.atan2(o.p.x-P.p.x,o.p.z-P.p.z)-Math.atan2(-Math.sin(P.yaw),-Math.cos(P.yaw));o.el.style.transform=`translate(-50%,-50%) rotate(${(-a*180/Math.PI).toFixed(1)}deg)`;o.el.style.opacity=Math.max(0,Math.min(1,o.t/.5))}}
