'use strict';
/* 夜視：喝夜視藥水（或信標、許願池、發光燉菜）後，連洞穴深處、沒有天空光的地方也看得清楚。
   原本只把天空亮度拉高，地底的方塊天空光是 0，所以洞穴裡完全沒效果；現在地形著色器多一個 nv 下限亮度。
   開始時 0.6 秒淡入；最後 10 秒慢慢減弱並閃爍，提醒快要失效；畫面邊緣帶一點冷青色 */
let nvK=0;
function tickNightVision(dt){const t=(P.fx&&P.fx.night)||0;let want=0;
  if(t>0){want=t>10?1:.35+.65*(t/10);if(t<=10&&Math.sin(t*9)>.55)want*=.55}
  nvK+=(want-nvK)*Math.min(1,dt*(want>nvK?2.5:4));if(nvK<.003)nvK=0;
  matO.uniforms.nv.value=nvK;
  const v=$('#nvveil');if(v)v.style.opacity=(nvK*.9).toFixed(3)}
addEventListener('load',()=>{const v=document.createElement('div');v.id='nvveil';document.body.appendChild(v)});
