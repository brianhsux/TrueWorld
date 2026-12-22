'use strict';
/* Android 的系統「返回」：開著背包、地圖、告示牌時先關掉畫面，遊玩中則打開選單暫停；在選單裡再按一次才離開遊戲。
   做法是遊玩時在瀏覽紀錄多放一筆，返回會先用掉這一筆。iPhone 沒有返回鍵，不需要 */
let backArmed=false;
function backArm(){if(!touchMode||isIOS()||backArmed)return;try{history.pushState({game:1},'');backArmed=true}catch(e){}}
function backPress(){
  if(ui==='menu'||!started){history.back();return}          // 已經在選單：照原本的意思離開
  if(ui===null){setUI('menu');return}                         // 遊玩中：暫停，不再補紀錄，下一次返回就離開
  if(ui==='sign')closeSign();else if(ui==='name')closeNameTag(false);else if(ui!=='death')setUI(null);
  backArm()}
addEventListener('popstate',()=>{if(!backArmed)return;backArmed=false;backPress()});
addEventListener('load',()=>{const _set=setUI;setUI=function(next){const r=_set.apply(this,arguments);if(started&&ui!=='menu')backArm();return r};
  // 重新載入後可能停在多放的那一筆，直接沿用，不要越疊越多
  if(history.state&&history.state.game)backArmed=true});
