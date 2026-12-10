'use strict';
/* 打擊停頓（hit-stop）：觸發元素反應、一擊造成 12 點以上傷害擊倒敵人、或打倒 Boss 時，遊戲時間瞬間放慢幾十毫秒，讓重擊更有份量。
   只影響遊戲邏輯的時間，畫面照常更新；設定中關閉「泛光與電影調色」不影響這個效果 */
let hitStopT=0;
function hitStop(s){hitStopT=Math.max(hitStopT,Math.min(.15,s))}
addEventListener('load',()=>{
  const or=reactShow;reactShow=function(k,mb,...r){hitStop(.07);return or(k,mb,...r)};
  const oh=hurtMob;hurtMob=function(mb,n,from,...r){const was=!mb.dead;const v=oh(mb,n,from,...r);if(was&&mb.dead&&from&&(mb.D.boss||n>=12))hitStop(mb.D.boss?.15:.06);return v}});
