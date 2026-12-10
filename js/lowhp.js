'use strict';
/* 瀕死警示：生存模式生命值降到 6 點（3 顆心）以下時，畫面邊緣會隨心跳脈動出紅光，並聽到低沉的心跳聲；血越少跳得越快 */
let lhEl=null,lhT=0,lhPh=0;
function tickLowHp(dt){if(!lhEl){lhEl=document.createElement('div');lhEl.id='lowhp';document.body.insertBefore(lhEl,$('#hud'))}
  const on=survival()&&!dead&&P.hp>0&&P.hp<=6&&ui===null;if(!on){lhEl.style.opacity=0;return}
  const sev=1-(P.hp-1)/6,per=1.1-sev*.45;lhPh+=dt/per;if(lhPh>=1){lhPh-=1;if(typeof ac!=='undefined'&&ac){try{tone(72,44,.13,'sine',.32);tone(64,40,.13,'sine',.24,.19)}catch(e){}}}
  const beat=Math.max(Math.exp(-lhPh*9),.75*Math.exp(-Math.max(0,lhPh-.17)*9)*(lhPh>.17?1:0));lhEl.style.opacity=(.25+.75*beat)*(.45+.55*sev)}
