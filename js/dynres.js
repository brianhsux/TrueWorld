'use strict';
/* 手機動態解析度（畫質「標準」時）：遊玩中連續幾秒低於 38 FPS，就把繪圖解析度降一級，最多兩級；介面文字不受影響。
   降了之後沒有變快就還原，不再嘗試——多半是手機省電模式把更新率鎖在 30，降畫質也沒用。
   順暢一陣子之後會試著調回來，最多兩次，避免來回跳 */
const DRES=[1,.8,.64];
const dres={i:0,bad:0,good:0,trial:0,base:0,ups:0,stop:false};
/* 每秒餵一次目前的 FPS；回傳 true 表示等級變了 */
function dresStep(f){const d=dres;
  if(d.trial>0){if(--d.trial)return false;if(f<d.base*1.12){d.i--;d.stop=true;return true}return false}
  d.bad=f<38?d.bad+1:0;d.good=f>55?d.good+1:0;
  if(!d.stop&&d.bad>=4&&d.i<DRES.length-1){d.base=f;d.i++;d.bad=0;d.trial=4;return true}
  if(d.good>=45&&d.i>0&&d.ups<2){d.ups++;d.good=0;d.i--;return true}
  return false}
addEventListener('load',()=>{const _apply=applyGfx;
  applyGfx=function(){_apply();if(touchMode&&gfxQ===1&&dres.i){renderer.setPixelRatio(Math.min(gfxPR(),1.25)*DRES[dres.i]);resize()}};
  setInterval(()=>{if(!touchMode||gfxQ!==1||!started||ui!==null||document.hidden||pending>0||dead){dres.bad=0;return}if(dresStep(fps))applyGfx()},1000)});
