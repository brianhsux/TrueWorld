'use strict';
/* 擋掉「穿透點擊」：背包鈕、選單鈕在手指按下時就打開畫面，放開時瀏覽器還會補一個 click，
   落在剛出現的畫面上。摺疊手機展開時，背包的關閉鈕剛好在背包鈕的位置，背包一打開就被關掉。
   規則：按下到放開之間換了畫面，而且 click 落在別的元件上，就不是玩家想按的，直接忽略 */
{let el=null,was=null,up=0;
  addEventListener('pointerdown',e=>{el=e.isPrimary?e.target:null;was=ui},true);
  addEventListener('pointerup',()=>{up=performance.now()},true);
  addEventListener('click',e=>{const d=el;el=null;if(!d||!e.isTrusted||!e.detail||ui===was||performance.now()-up>700)return;
    if(d===e.target||d.contains(e.target))return;e.preventDefault();e.stopImmediatePropagation()},true)}
