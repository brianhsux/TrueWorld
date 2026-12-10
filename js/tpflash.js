'use strict';
/* 傳送閃光：只要一瞬間移動超過 6 格（閃現法術、傳送石、傳送門、回城……），畫面會從一道紫白色閃光淡出 */
let tpEl=null,tpA=0;const tpLast=new THREE.Vector3(NaN,0,0);
function tickTpFlash(dt){if(!tpEl){tpEl=document.createElement('div');tpEl.id='tpflash';document.body.insertBefore(tpEl,$('#hud'))}
  const d=tpLast.distanceTo(P.p);if(ready&&d>6&&d<1e7&&!dead){tpA=1;}
  tpLast.copy(P.p);if(tpA>0){tpA=Math.max(0,tpA-dt*2.2);tpEl.style.opacity=tpA*.75}}
