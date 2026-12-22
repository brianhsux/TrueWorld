'use strict';
/* 存檔：主體放在 IndexedDB（容量依裝置空間，通常數百 MB 起跳；boot.js 在最一開始就去讀），
   localStorage 只放一份壓縮過的鏡像（放得下才放）與關閉頁面時的保險檔，讀取時取時間最新的那份。
   以前存檔是純 JSON 放在 localStorage（上限約 5 MB），改動幾百個區塊就會塞滿，而且寫入失敗時完全沒有提示。
   現在存檔先用瀏覽器內建的 CompressionStream（deflate-raw）在背景壓縮，再把位元組以每字元 15 bits 塞進字串
   （字元碼 0x20～0x801F，避開代理字元區，所有瀏覽器都能原樣存取），佔用空間約為原本的 1/10。
   讀取在遊戲啟動時是同步的，所以這裡附一個小型的 inflate 解壓器，不需要等非同步。
   格式：鍵 blockwild-save-z，內容 "Z1|<存檔時間>|<位元組數>|<資料>"。
   舊的純 JSON 存檔（blockwild-save-v1）照樣讀得到；第一次壓縮存檔成功後就把它刪掉，等於自動搬家。
   關閉頁面時（pagehide）來不及等非同步壓縮，會再同步寫一份純 JSON 當保險，並記下時間；讀取時取較新的那份 */
// 鍵名自己定義：share.js 在 main.js 定義 SAVE 之前就會呼叫 hasSave()
const SAVERAW='blockwild-save-v1',SAVEZ='blockwild-save-z',SAVERT='blockwild-save-rt',SAVEIDBT='blockwild-save-idb';
const zOK=typeof CompressionStream==='function'&&(()=>{try{new CompressionStream('deflate-raw');return true}catch(e){return false}})();
let zSeq=0,zWarned=false,zLastBytes=0,lastSaveTxt=null,idbDB=null,saveFrozen=false;
const MIRRORMAX=1500000;// 鏡像超過這個字元數就不寫進 localStorage（太大會讓每次存檔卡一下，也容易塞滿）

/* ---------- 15 bits／字元 打包 ---------- */
function zPack(u8){let out='',acc=0,bits=0;const parts=[];
  for(let i=0;i<u8.length;i++){acc=(acc<<8)|u8[i];bits+=8;
    while(bits>=15){bits-=15;out+=String.fromCharCode(0x20+((acc>>>bits)&0x7fff))}
    acc&=(1<<bits)-1;if(out.length>8192){parts.push(out);out=''}}
  if(bits>0)out+=String.fromCharCode(0x20+((acc<<(15-bits))&0x7fff));parts.push(out);return parts.join('')}
function zUnpack(str,n){const u8=new Uint8Array(n);let acc=0,bits=0,j=0;
  for(let i=0;i<str.length&&j<n;i++){acc=(acc<<15)|(str.charCodeAt(i)-0x20);bits+=15;
    while(bits>=8&&j<n){bits-=8;u8[j++]=(acc>>>bits)&0xff}acc&=(1<<bits)-1}
  return u8}

/* ---------- 同步 inflate（RFC 1951，依照 zlib 的 puff 寫法） ---------- */
const ZLB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],ZLE=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],
  ZDB=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],ZDE=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13],
  ZORD=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
function zInflate(src){let pos=0,bb=0,bc=0,out=new Uint8Array(Math.max(1024,src.length*4)),op=0;
  const need=n=>{if(op+n>out.length){let m=out.length*2;while(m<op+n)m*=2;const o=new Uint8Array(m);o.set(out.subarray(0,op));out=o}};
  const bits=n=>{while(bc<n){if(pos>=src.length)throw Error('inflate: eof');bb|=src[pos++]<<bc;bc+=8}const v=bb&((1<<n)-1);bb>>>=n;bc-=n;return v};
  const build=(lens,n)=>{const count=new Uint16Array(16),sym=new Uint16Array(n),offs=new Uint16Array(16);for(let i=0;i<n;i++)count[lens[i]]++;count[0]=0;
    for(let i=1;i<16;i++)offs[i]=offs[i-1]+count[i-1];for(let i=0;i<n;i++)if(lens[i])sym[offs[lens[i]]++]=i;return{count,sym}};
  const decode=h=>{let code=0,first=0,index=0;for(let len=1;len<16;len++){code|=bits(1);const c=h.count[len];if(code-c<first)return h.sym[index+(code-first)];index+=c;first+=c;first<<=1;code<<=1}throw Error('inflate: bad code')};
  let fixL=null,fixD=null;
  const codes=(lc,dc)=>{for(;;){let s=decode(lc);if(s<256){need(1);out[op++]=s}else if(s===256)return;else{s-=257;if(s>=29)throw Error('inflate: bad len');
      const len=ZLB[s]+bits(ZLE[s]),ds=decode(dc);if(ds>=30)throw Error('inflate: bad dist');const d=ZDB[ds]+bits(ZDE[ds]);if(d>op)throw Error('inflate: dist too far');
      need(len);for(let k=0;k<len;k++){out[op]=out[op-d];op++}}}};
  let last;do{last=bits(1);const type=bits(2);
    if(type===0){bb=0;bc=0;if(pos+4>src.length)throw Error('inflate: eof');const len=src[pos]|(src[pos+1]<<8);pos+=4;if(pos+len>src.length)throw Error('inflate: eof');need(len);out.set(src.subarray(pos,pos+len),op);op+=len;pos+=len}
    else if(type===1){if(!fixL){const l=new Uint8Array(288);l.fill(8,0,144);l.fill(9,144,256);l.fill(7,256,280);l.fill(8,280,288);fixL=build(l,288);fixD=build(new Uint8Array(30).fill(5),30)}codes(fixL,fixD)}
    else if(type===2){const nl=bits(5)+257,nd=bits(5)+1,nc=bits(4)+4,cl=new Uint8Array(19);for(let i=0;i<nc;i++)cl[ZORD[i]]=bits(3);const ch=build(cl,19),L=new Uint8Array(nl+nd);
      for(let i=0;i<nl+nd;){const s=decode(ch);if(s<16)L[i++]=s;else{let rep,v=0;if(s===16){if(!i)throw Error('inflate: bad repeat');v=L[i-1];rep=3+bits(2)}else if(s===17)rep=3+bits(3);else rep=11+bits(7);if(i+rep>nl+nd)throw Error('inflate: bad repeat');while(rep--)L[i++]=v}}
      codes(build(L.subarray(0,nl),nl),build(L.subarray(nl),nd))}
    else throw Error('inflate: bad block')}while(!last);
  return out.subarray(0,op)}


/* ---------- 讀取 ---------- */
function zDecode(v){// "Z1|<時間>|<位元組數>|<資料>" → {t,txt}
  const a=v.indexOf('|',3),b=v.indexOf('|',a+1),t=+v.slice(3,a),n=+v.slice(a+1,b);
  return{t,txt:new TextDecoder().decode(zInflate(zUnpack(v.slice(b+1),n)))}}
function zRead(){const z=localStorage.getItem(SAVEZ);if(!z||!z.startsWith('Z1|'))return null;
  try{return zDecode(z)}catch(e){console.warn('壓縮存檔讀取失敗',e);return null}}
function idbDecode(rec){if(!rec)return null;try{
  if(rec.z)return{t:rec.t||0,txt:new TextDecoder().decode(zInflate(rec.z instanceof Uint8Array?rec.z:new Uint8Array(rec.z)))};
  if(typeof rec.txt==='string')return{t:rec.t||0,txt:rec.txt}}catch(e){console.warn('資料庫存檔讀取失敗',e)}return null}
// 三個來源（資料庫、localStorage 鏡像、關閉頁面時的保險檔）取時間最新的
function pickSave(idbRec){const c=[];const d=idbDecode(idbRec);if(d)c.push(d);const z=zRead();if(z)c.push(z);
  const raw=localStorage.getItem(SAVERAW);if(raw)c.push({t:+localStorage.getItem(SAVERT)||0,txt:raw});
  if(!c.length)return null;c.sort((a,b)=>b.t-a.t);return c[0].txt}
/* 啟動時由 main.js 呼叫：等資料庫回來（最多 6 秒）再決定讀哪份 */
async function bootSaveText(){let timedOut=false;
  const rec=await Promise.race([SAVEIDB,new Promise(r=>setTimeout(()=>{timedOut=true;r(null)},6000))]);
  idbDB=timedOut?null:await SAVEDB;
  if(timedOut&&localStorage.getItem(SAVEIDBT)){
    // 資料庫卡住、而存檔只在資料庫裡：這次先不要存，免得用空世界蓋掉真正的存檔
    saveFrozen=true;setTimeout(()=>zWarn('讀取存檔逾時，這次遊玩不會存檔。','請把遊戲完全關掉再重新開啟。'),1500)}
  if(rec&&rec.z)zLastBytes=rec.z.byteLength||rec.z.length||0;
  return pickSave(rec)}
// 舊介面：同步讀取（只看得到 localStorage）；啟動完成後請改用 lastSaveTxt
function readSaveText(){return lastSaveTxt||pickSave(null)}
function hasSave(){return!!(localStorage.getItem(SAVEIDBT)||localStorage.getItem(SAVEZ)||localStorage.getItem(SAVERAW))}

/* ---------- 寫入 ---------- */
function zWarn(title,body){if(zWarned)return;zWarned=true;
  const w=document.createElement('div');w.id='savewarn';w.innerHTML='<b></b><span></span><button aria-label="關閉">✕</button>';
  w.querySelector('b').textContent=title||'存檔失敗，最新進度沒有存到！';
  w.querySelector('span').textContent=body||'請到「選單 → 設定 → 存檔備份」匯出存檔，並確認裝置還有儲存空間。';
  w.querySelector('button').onclick=()=>w.remove();document.body.appendChild(w)}
function rawWrite(txt){try{localStorage.setItem(SAVERAW,txt);localStorage.setItem(SAVERT,String(Date.now()));return true}catch(e){return false}}
async function deflate(txt){return new Uint8Array(await new Response(new Blob([txt]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer())}
/* iPhone 切到背景或從「上一頁」回來後，資料庫連線可能已經被系統關掉，之後每次寫入都會失敗：失敗就重新連線再寫一次 */
async function idbPut(rec){if(await idbTry(rec))return true;if(!idbDB)return false;
  const db=await Promise.race([idbReopen(),new Promise(r=>setTimeout(()=>r(null),3000))]);if(!db)return false;try{idbDB.close()}catch(e){}idbDB=db;return idbTry(rec)}
function idbReopen(){return new Promise(res=>{try{const q=indexedDB.open('blockwild',1);q.onupgradeneeded=()=>q.result.createObjectStore('save');q.onsuccess=()=>res(q.result);q.onerror=q.onblocked=()=>res(null)}catch(e){res(null)}})}
function idbTry(rec){return new Promise(res=>{if(!idbDB)return res(false);try{const tx=idbDB.transaction('save','readwrite');tx.objectStore('save').put(rec,'main');
  tx.oncomplete=()=>res(true);tx.onerror=tx.onabort=()=>res(false)}catch(e){res(false)}})}
let persistAsked=false;
function askPersist(){if(persistAsked)return;persistAsked=true;
  // 請瀏覽器不要在空間吃緊時自動清掉存檔（Chrome、Safari 不會跳視窗；Firefox 會跳詢問，所以不在 Firefox 上問）
  try{if(navigator.storage&&navigator.storage.persist&&!/Firefox\//.test(navigator.userAgent))navigator.storage.persisted().then(p=>{if(!p)navigator.storage.persist()})}catch(e){}}
async function writeAll(txt,seq){const t=Date.now(),buf=zOK?await deflate(txt):null;
  if(seq!==zSeq)return true;// 已經有更新的存檔在處理，這份作廢
  const dropRaw=()=>{if((+localStorage.getItem(SAVERT)||0)<=t){localStorage.removeItem(SAVERAW);localStorage.removeItem(SAVERT)}};
  const zval=buf?'Z1|'+t+'|'+buf.length+'|'+zPack(buf):null;
  if(await idbPut(buf?{t,z:buf}:{t,txt})){
    if(seq!==zSeq)return true;
    try{localStorage.setItem(SAVEIDBT,String(t))}catch(e){}
    zLastBytes=buf?buf.length:txt.length*2;askPersist();
    // 鏡像：放得下就放一份壓縮檔在 localStorage，萬一資料庫被清掉還有備援；放不下就拿掉舊鏡像
    try{if(zval&&zval.length<MIRRORMAX)localStorage.setItem(SAVEZ,zval);else localStorage.removeItem(SAVEZ)}catch(e){try{localStorage.removeItem(SAVEZ)}catch(e2){}}
    try{dropRaw()}catch(e){}return true}
  // 資料庫不能用：退回只用 localStorage
  if(!zval)return rawWrite(txt);
  const put=()=>{localStorage.setItem(SAVEZ,zval);dropRaw()};
  try{put()}catch(e){try{localStorage.removeItem(SAVERAW);localStorage.removeItem(SAVERT);put()}catch(e2){return false}}
  zLastBytes=zval.length*2;return true}
/* 主程式的 save() 呼叫這個；回傳 true 代表已交付（背景寫入，失敗會跳警告並讓自動存檔重試） */
function persistSave(txt,sync){lastSaveTxt=txt;if(saveFrozen)return true;
  // 關閉頁面時來不及等非同步：同步寫一份純 JSON 當保險（放不下就算了），同時也試著寫資料庫
  const kept=sync&&rawWrite(txt);
  // 離開頁面時背景寫入常常被系統中斷，但保險檔已經寫好就不算失敗；回來後再存一次
  const seq=++zSeq,fail=()=>{if(kept)dirtySave=true;else if(sync||!rawWrite(txt)){zWarn();dirtySave=true}};
  writeAll(txt,seq).then(ok=>{if(!ok)fail()}).catch(e=>{console.warn('存檔失敗',e);fail()});return true}
/* 匯入存檔用：等寫完才回報 */
async function storeSaveNow(txt){saveFrozen=false;lastSaveTxt=txt;const seq=++zSeq;try{return await writeAll(txt,seq)}catch(e){return rawWrite(txt)}}
function saveSizeKB(){return Math.round(zLastBytes/1024)}
