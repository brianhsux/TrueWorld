'use strict';
/* 暗角與色調：畫面四周加一圈淡淡的暗角，讓視線集中在中央；顏色依所在地變化——秘境偏紫、地獄偏紅、水下偏藍、夜晚更深。
   省電模式關閉 */
let vgEl=null,vgKey='';
function tickVignette(){if(!vgEl){vgEl=document.createElement('div');vgEl.id='vignette';document.body.insertBefore(vgEl,$('#hud'))}
  if(gfxQ===0||ui==='menu'){vgEl.style.opacity=0;return}
  const c=P.eyeWater?'20,60,120':inMagic(P.p.x)?'60,20,90':inNether(P.p.x)?'90,15,5':inVoid(P.p.x)?'10,0,20':'0,0,0',a=(P.eyeWater?.55:.32)+(1-daylight)*.18,key=c+'|'+a.toFixed(2);
  vgEl.style.opacity=1;if(key===vgKey)return;vgKey=key;vgEl.style.background=`radial-gradient(ellipse at center,rgba(${c},0) 55%,rgba(${c},${a.toFixed(2)}) 100%)`}
