'use strict';
/* 切到別的 App、鎖定螢幕或接電話：立刻存檔、暫停、放開所有按鍵並靜音；回來時恢復聲音。
   手機常常在背景直接把分頁關掉，不會再觸發 pagehide，所以要在離開的當下就存 */
addEventListener('load',()=>{document.addEventListener('visibilitychange',()=>{
  if(document.hidden){dispatchEvent(new Event('blur'));
    if(started&&!dead&&(ui===null||ui==='photo'))setUI('menu');
    if(started){dirtySave=true;save(true)}
    if(ac&&ac.state==='running')ac.suspend().catch(()=>{})}
  else if(ac&&ac.state!=='running')ac.resume().catch(()=>{})});
  // iPhone 被來電打斷後，要等下一次碰螢幕才能恢復聲音
  addEventListener('pointerup',()=>{if(ac&&ac.state!=='running'&&!document.hidden)ac.resume().catch(()=>{})},true)});
