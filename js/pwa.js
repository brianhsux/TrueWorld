'use strict';
/* 離線支援：在公開網站（GitHub Pages）上註冊 service worker，玩過一次之後沒有網路也能開啟。
   本機開發與其他網域不註冊（本機加上 ?sw=1 可以測試），註冊失敗也不影響遊戲 */
addEventListener('load',()=>{try{if(!('serviceWorker' in navigator)||location.protocol==='file:')return;
  const pub=/\.github\.io$/.test(location.hostname),dev=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&/[?&]sw=1/.test(location.search);
  if(pub||dev)navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}});
