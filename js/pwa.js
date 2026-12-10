'use strict';
/* 離線支援：在公開網站（GitHub Pages）上註冊 service worker，玩過一次之後沒有網路也能開啟。
   本機開發與其他網域不註冊（本機加上 ?sw=1 可以測試），註冊失敗也不影響遊戲 */
addEventListener('load',()=>{try{if(!('serviceWorker' in navigator)||location.protocol==='file:')return;
  const pub=/\.github\.io$/.test(location.hostname),dev=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&/[?&]sw=1/.test(location.search);
  if(pub||dev)navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}});
/* 「安裝」按鈕：瀏覽器表示可以安裝（Android 與桌面版 Chrome／Edge）時，在選單的功能鈕列加一顆，按下叫出系統的安裝對話框；
   裝好或使用者按過之後就收起來。iPhone 沒有這個事件，要用 Safari 的「加入主畫面」 */
{let deferred=null,btn=null;
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;const show=()=>{const row=document.getElementById('quickrow');if(!row)return;
      if(!btn){btn=document.createElement('button');btn.id='installbtn';btn.className='btn2 alt';btn.textContent='⬇ 安裝';
        btn.addEventListener('click',async()=>{if(!deferred)return;const d=deferred;deferred=null;btn.hidden=true;try{d.prompt();await d.userChoice}catch(err){}})}
      row.appendChild(btn);btn.hidden=false};
    if(document.readyState==='complete')setTimeout(show,0);else addEventListener('load',()=>setTimeout(show,0))});
  addEventListener('appinstalled',()=>{deferred=null;if(btn)btn.hidden=true;try{toast('已安裝，可以從主畫面開啟')}catch(e){}})}
