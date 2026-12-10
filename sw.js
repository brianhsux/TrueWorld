/* 方塊荒原的 service worker：玩過一次之後可以離線開啟。
   - 頁面本身（index.html）與沒有版本號的檔案：先走網路，失敗才用快取，所以更新永遠優先
   - 帶 ?v= 版本號的腳本與樣式、three.js、字型：先用快取（版本號變了就是新網址），並清掉同一個檔案的舊版本 */
const CACHE='blockwild-v2';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
// 快取的鍵值不帶查詢參數（?seed=、?t= 之類的分享連結共用同一份）
async function netFirst(req){const c=await caches.open(CACHE),key=req.url.split('?')[0].split('#')[0];
  try{const res=await fetch(req);if(res&&res.ok)c.put(key,res.clone()).catch(()=>{});return res}
  catch(err){const hit=await c.match(key);if(hit)return hit;throw err}}
async function cacheFirst(req,prune){const c=await caches.open(CACHE),hit=await c.match(req);if(hit)return hit;
  const res=await fetch(req);
  if(res&&(res.ok||res.type==='opaque')){await c.put(req,res.clone()).catch(()=>{});
    if(prune){const base=req.url.split('?')[0];for(const k of await c.keys(base,{ignoreSearch:true}))if(k.url!==req.url)c.delete(k)}}
  return res}
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;const u=new URL(req.url);
  if(u.origin!==location.origin){if(/(^|\.)(fonts\.googleapis\.com|fonts\.gstatic\.com|cdnjs\.cloudflare\.com)$/.test(u.hostname))e.respondWith(cacheFirst(req,false));return}
  if(req.mode==='navigate'||!/[?&]v=\d+/.test(u.search)){e.respondWith(netFirst(req));return}
  e.respondWith(cacheFirst(req,true))});
