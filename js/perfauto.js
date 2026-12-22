'use strict';
/* 效能保護第二段：泛光已經關掉、遊玩中 FPS 仍連續 15 秒低於 18（手機 24）時，自動把視野距離調低 2 個區塊（最低 4）並提示。
   玩家自己拉過視野距離滑桿之後就不再自動調整 */
addEventListener('load',()=>{let slow=0,manual=localStorage.getItem('rdAuto')==='0';
  $('#rd').addEventListener('input',()=>{manual=true;localStorage.setItem('rdAuto',0)});
  setInterval(()=>{if(manual||typeof started==='undefined'||!started||ui!==null||document.hidden||(typeof bloomOn!=='undefined'&&bloomOn)){slow=0;return}
    if(fps<(touchMode?24:18))slow++;else slow=Math.max(0,slow-2);
    if(slow>=15&&R>4){slow=0;R=Math.max(4,R-2);$('#rd').value=R;$('#rdv').textContent=R;dirtySave=true;toast('畫面較卡，已把視野距離調為 '+R+' 區塊，可在設定調回')}},1000)});
