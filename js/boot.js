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
/* 3D 畫面建立失敗（沒有 WebGL，或 three.js 沒載到）時整個遊戲都動不了：停止載入後面的檔案，直接說明原因和解法，
   不要讓兩百多個檔案接連出錯。存檔沒有被讀寫，換個瀏覽器設定再開就會在 */
function bootFail(net){const H=document.documentElement;if(H.classList.contains('bootfail'))return;H.classList.remove('booting');H.classList.add('bootfail');
  // 比 core.js 的錯誤回報早註冊，後面的連帶錯誤不再顯示
  BOOT.failed=true;try{window.stop()}catch(e){}
  const el=document.createElement('div');el.id='bootfail';el.setAttribute('role','alert');
  el.innerHTML=net?'<b>遊戲檔案沒有載入完整</b><p>可能是網路不穩，或廣告阻擋、公司網路擋住了 cdnjs.cloudflare.com。</p><p>請檢查網路後重新載入。</p>'
    :'<b>這個瀏覽器沒辦法顯示 3D 畫面</b><p>遊戲需要 WebGL，但它目前關閉或不支援。可以試試：</p><ul><li>到瀏覽器設定打開「圖形加速」（硬體加速），再重新開啟瀏覽器</li><li>更新瀏覽器，或改用 Chrome、Edge、Safari、Firefox 的最新版</li><li>遠端桌面和雲端瀏覽器常常沒有 WebGL，請改在自己的電腦或手機上開</li></ul>';
  const b=document.createElement('button');b.type='button';b.className='go';b.textContent='重新載入';b.onclick=()=>location.reload();el.append(b);
  document.querySelector('#menu .board').append(el)}
EventTarget.prototype.addEventListener.call(window,'error',e=>{if(BOOT.failed){e.preventDefault();e.stopImmediatePropagation()}});
