'use strict';
/* 法術拖尾：火球、冰彈、奧術飛彈、光靈追蹤彈等投射物飛行時，身後會留下一串慢慢消散的發光粒子，
   顏色跟著法術走（主色與副色交錯）。省電畫質時關閉 */
let trT=0;
function tickTrails(dt){if(gfxQ===0||!bolts.length)return;trT+=dt;if(trT<.03)return;trT=0;
  for(const b of bolts){if(!b.g||!b.S)continue;const p=b.g.position;if(p.distanceToSquared(camera.position)<2.5)continue;
    glowBurst(p.x,p.y,p.z,Math.random()<.6?b.S.col:(b.S.col2||b.S.col),1,.12)}}
