'use strict';
/* 啟動閘門：存檔主體放在 IndexedDB（容量依裝置空間，通常數百 MB 起跳），但 IndexedDB 只能非同步讀取。
   做法：這支檔案最先執行，立刻開始讀資料庫（和後面兩百多支腳本的解析同時進行）；
   同時把各功能檔註冊的 window 'load' 監聽先收起來排隊，等 main.js 讀完存檔、建好世界（bootGame）
   而且瀏覽器真正的 load 也發生之後，才依註冊順序呼叫它們。功能檔本身完全不用改，執行順序也跟以前一樣 */
const BOOT={ready:false,loaded:false,released:false,q:[]};
document.documentElement.classList.add('booting');
(function(){const add=EventTarget.prototype.addEventListener;
  window.addEventListener=function(type,fn,opt){if(type==='load'&&!BOOT.released){if(fn)BOOT.q.push(fn);return}return add.call(window,type,fn,opt)};
  add.call(window,'load',()=>{BOOT.loaded=true;bootRelease()})})();
function bootRelease(){if(!BOOT.loaded||!BOOT.ready||BOOT.released)return;BOOT.released=true;
  document.documentElement.classList.remove('booting');const ev=new Event('load');
  for(const f of BOOT.q){try{typeof f==='function'?f.call(window,ev):f.handleEvent(ev)}catch(e){(self.reportError||console.error)(e)}}BOOT.q.length=0}
// 存檔資料庫：越早開越好。打不開（極少數隱私模式或瀏覽器問題）就回傳 null，改用 localStorage
const SAVEDB=new Promise(res=>{try{const q=indexedDB.open('blockwild',1);q.onupgradeneeded=()=>q.result.createObjectStore('save');
  q.onsuccess=()=>res(q.result);q.onerror=()=>res(null)}catch(e){res(null)}});
const SAVEIDB=SAVEDB.then(db=>db?new Promise(res=>{try{const r=db.transaction('save').objectStore('save').get('main');
  r.onsuccess=()=>res(r.result||null);r.onerror=()=>res(null)}catch(e){res(null)}}):null);
