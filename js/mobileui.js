'use strict';
/* 手機介面：起步、魔導之路、每日委託三張提示卡放進同一個容器，由 CSS 自動往下排，不必各自算位置（桌面版容器是 display:contents，位置照舊）；
   背包說明在觸控時改成觸控的操作方式 */
function hudCards(){let c=$('#hudcards');if(!c){c=document.createElement('div');c.id='hudcards';document.body.appendChild(c)}return c}
addEventListener('load',()=>{const hint=()=>{$('#invhint').textContent='點一下拿起整組，再點格子放下；點面板外面可以丟掉。開啟「一次放一個」可以拆分。'};
  if(touchMode)hint();else{const _en=enableTouch;enableTouch=function(){_en();hint()}}});
