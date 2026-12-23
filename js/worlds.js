'use strict';
/* 多個世界：主選單的「我的世界」可以建立、切換、改名、刪除世界。
   正在玩的世界照舊存在資料庫的 'main'，其他世界收在同一個資料庫的 'w:編號'，清單在 'worlds'。
   切換時用「一個交易」同時收起目前的、換上另一個，中途關掉也不會只做一半；寫完才重新載入。
   ST.wid 是世界編號（舊存檔第一次會補上），名字只放在清單裡 */
const WLMAX=20;let wlList=[],wlBusy=false,wlArm=0,wlReady=false,wlEdit=0;
const wlOK=()=>!!idbDB&&!saveFrozen;
const wlId=()=>{if(!ST.wid){ST.wid=Date.now().toString(36)+Math.random().toString(36).slice(2,6);dirtySave=true}return ST.wid};
const wlGet=keys=>new Promise(res=>{try{const s=idbDB.transaction('save').objectStore('save'),out=[];let n=keys.length;if(!n)return res([]);keys.forEach((k,i)=>{const r=s.get(k);r.onsuccess=()=>{out[i]=r.result;if(!--n)res(out)};r.onerror=()=>{if(!--n)res(out)}})}catch(e){res([])}});
/* ops：[[鍵,值]]，值是 undefined 就刪除；全部成功或全部不做 */
const wlTx=ops=>new Promise(res=>{try{const tx=idbDB.transaction('save','readwrite'),s=tx.objectStore('save');for(const[k,v]of ops)v===undefined?s.delete(k):s.put(v,k);tx.oncomplete=()=>res(true);tx.onerror=tx.onabort=()=>res(false)}catch(e){res(false)}});
const wlRun=async ops=>{if(await wlTx(ops))return true;const db=await Promise.race([idbReopen(),new Promise(r=>setTimeout(()=>r(null),3000))]);if(!db)return false;try{idbDB.close()}catch(e){}idbDB=db;return wlTx(ops)};
const wlPlayed=()=>everPlayed||started;
function wlName(t,list=wlList){const b=['世界','平坦世界','空島世界','群島世界','高山世界'][t|0];let n=1;while(list.some(w=>w.name===b+' '+n))n++;return b+' '+n}
/* 目前這個世界的清單資料；pic 為真時順便拍一張小圖 */
function wlNow(pic){const id=wlId(),o=wlList.find(w=>w.id===id),w={id,name:o?o.name:wlName(ST.wt),wt:ST.wt|0,hc:ST.hc?ST.hcEnd?2:1:0,days:(ST.days||0)+1,play:Math.round(ST.play||0),mode,lvl:P.lvl|0,ach:achieved.size,t:Date.now(),img:o&&o.img||''};
  if(pic&&ready)try{const v=hand.visible;hand.visible=false;sel.visible=false;renderFrame();hand.visible=v;const c=document.createElement('canvas'),s=renderer.domElement,k=Math.min(s.width/16,s.height/9);c.width=192;c.height=108;c.getContext('2d').drawImage(s,(s.width-k*16)/2,(s.height-k*9)/2,k*16,k*9,0,0,192,108);w.img=c.toDataURL('image/jpeg',.7)}catch(e){}
  return w}
const wlPut=w=>{const i=wlList.findIndex(q=>q.id===w.id);const l=wlList.slice();i<0?l.push(w):l[i]=w;return l};
async function wlLoad(){if(!wlOK())return;const[l]=await wlGet(['worlds']);wlList=Array.isArray(l)?l:[];
  // 清單萬一不見，從收著的世界補回來
  const keys=await new Promise(r=>{try{const q=idbDB.transaction('save').objectStore('save').getAllKeys();q.onsuccess=()=>r(q.result);q.onerror=()=>r([])}catch(e){r([])}}),kept=new Set(keys.filter(k=>typeof k==='string'&&k.startsWith('w:')).map(k=>k.slice(2)));
  for(const id of kept)if(!wlList.some(w=>w.id===id))wlList.push({id,name:wlName(0),wt:0,days:0,play:0,mode:'survival',lvl:0,ach:0,t:0,img:''});
  wlList=wlList.filter(w=>w.id===ST.wid||kept.has(w.id));wlReady=true}
/* 把目前的世界寫成一份紀錄，並讓還在背景寫的舊存檔作廢 */
async function wlPack(){dirtySave=true;save();const txt=lastSaveTxt;zSeq++;const buf=zOK?await deflate(txt):null;return buf?{t:Date.now(),z:buf}:{t:Date.now(),txt}}
const wlSay=t=>{const e=$('#wlmsg');if(e)e.textContent=t};
const wlClean=()=>{for(const k of[SAVEZ,SAVERAW,SAVERT])localStorage.removeItem(k);localStorage.setItem(SAVEIDBT,String(Date.now()))};
/* 換到另一個世界：成功後重新載入 */
async function wlSwitch(id,go=()=>location.reload()){if(wlBusy||!wlOK()||id===ST.wid||!wlList.some(w=>w.id===id))return false;wlBusy=true;wlSay('正在換世界…');
  try{const cur=wlNow(true),[rec]=await wlGet(['w:'+id]);if(!rec){wlSay('讀不到這個世界，沒有更動任何東西。');return false}
    const keep=wlPlayed(),mine=keep?await wlPack():null;saveFrozen=true;zSeq++;
    const l=(keep?wlPut(cur):wlList.filter(w=>w.id!==cur.id)).map(w=>w.id===id?{...w,t:Date.now()}:w);
    if(!await wlRun([...(keep?[['w:'+cur.id,mine]]:[]),['main',{...rec,t:Date.now()+1}],['w:'+id,undefined],['worlds',l]])){saveFrozen=false;dirtySave=true;wlSay('換世界失敗：裝置空間可能不夠，目前的世界沒有變。');return false}
    wlClean();sessionStorage.setItem('wlgo',wlList.find(w=>w.id===id).name);go();return true}finally{wlBusy=false}}
/* 收起目前的世界（建立或匯入新世界之前用）；沒玩過的空世界不用留。不能收的話回傳 false */
async function wlStash(){if(!wlPlayed())return true;if(!wlOK())return false;const cur=wlNow(true),mine=await wlPack(),l=wlPut(cur);if(!await wlRun([['w:'+cur.id,mine],['worlds',l]]))return false;wlList=l;return true}
async function wlCreate(s,t){if(wlBusy)return false;wlBusy=true;try{
    if(wlOK()&&wlList.length>=WLMAX){wlSay('最多 '+WLMAX+' 個世界，先刪掉一個吧。');return false}
    wlSay('正在建立…');if(!await wlStash()){wlSay('沒辦法收好目前的世界，所以沒有建立新的。請先匯出存檔。');return false}
    wtNext=t|0;newWorld(s>>>0);wlId();everPlayed=true;const l=wlPut(wlNow());if(wlOK()&&await wlRun([['worlds',l]]))wlList=l;dirtySave=true;save();$('#seed').value=seed;return true}finally{wlBusy=false}}
async function wlDelete(id){if(id===ST.wid||!wlOK())return false;const l=wlList.filter(w=>w.id!==id);if(!await wlRun([['w:'+id,undefined],['worlds',l]]))return false;wlList=l;return true}
async function wlRename(id,n){n=String(n).trim().slice(0,14);if(!n)return false;const l=wlList.map(w=>w.id===id?{...w,name:n}:w);if(!await wlRun([['worlds',l]]))return false;wlList=l;return true}
const wlTime=t=>{if(!t)return'';const d=(Date.now()-t)/864e5;return d<.04?'剛剛玩過':d<1?'今天玩過':d<2?'昨天玩過':Math.floor(d)+' 天前玩過'};
function wlDraw(){const g=$('#wlgrid');if(!g)return;const me=ST.wid,L=wlList.slice().sort((a,b)=>(b.id===me)-(a.id===me)||b.t-a.t);g.innerHTML='';
  for(const w of L){const on=w.id===me,q=on?{...wlNow(),img:w.img}:w,d=document.createElement('div');d.className='wlc'+(on?' on':'');d.dataset.id=w.id;const pic=document.createElement('div');pic.className='wlp';if(q.img)pic.style.backgroundImage='url('+q.img+')';else pic.innerHTML=`<img src="${iconURL(WTY[q.wt|0][2],64)}" alt="">`;
    const box=document.createElement('div');box.className='wli';if(wlEdit===w.id){box.innerHTML='<input maxlength="14" aria-label="世界名稱"><div class="wlb"><button class="btn2" data-a="ok">好</button></div>';box.firstChild.value=w.name}
    else{box.innerHTML='<b></b><small></small><div class="wlb"></div>';box.firstChild.textContent=w.name;box.children[1].textContent=[WTY[q.wt|0][0],q.hc?q.hc>1?'一命已結束':'一命':q.mode==='creative'?'創造':'生存',q.days?'第 '+q.days+' 天':'',on?'種子 '+seed:wlTime(q.t)].filter(Boolean).join(' · ');
      box.lastChild.innerHTML=(on?'<button class="btn2 wlgo" data-a="play">繼續</button>':'<button class="btn2 wlgo" data-a="go">進入</button>')+'<button class="btn2" data-a="name">改名</button>'+(on?'':`<button class="btn2${wlArm===w.id?' warn':''}" data-a="del">${wlArm===w.id?'確定刪除':'刪除'}</button>`)}
    d.append(pic,box);g.appendChild(d)}
  $('#wlcount').textContent=L.length?L.length+' 個世界':'';wlBtn()}
function wlBtn(){const b=$('#wlbtn');if(!b)return;const w=wlList.find(w=>w.id===ST.wid);b.children[1].textContent=w&&wlPlayed()?w.name:'我的世界';b.children[2].textContent=wlList.length>1?'共 '+wlList.length+' 個':'換世界'}
async function openWorlds(){if(wlOK()&&!wlReady)await wlLoad();if(wlOK()&&wlPlayed()){const add=!wlList.some(w=>w.id===wlId()),l=wlPut(wlNow(true));if(!add||await wlRun([['worlds',l]]))wlList=l}
  wlArm=0;wlEdit=0;wlSay(wlOK()?'建立新世界時，目前的世界會收在這裡，隨時可以回來。':'這個瀏覽器不能用資料庫，只能留一個世界；建立新的會取代目前的世界。');setUI('wl');if($('#seed').value===String(seed))$('#seed').value='';$('#seed').placeholder='留空就隨機';wlDraw();$('#wlbody').scrollTop=0}
{const box=document.createElement('div');box.id='wlbox';box.className='ov';box.hidden=true;box.innerHTML='<div class="board"><div class="ckhead"><h2>我的世界<small id="wlcount"></small></h2><button id="wlclose" class="btn2">關閉</button></div><div id="wlbody"><p class="hint" id="wlmsg" role="status"></p><div id="wlgrid"></div><h3>建立新世界</h3><div id="wlnew"></div></div></div>';$('#letterbox').after(box);
  $('#wlclose').addEventListener('click',()=>setUI('menu'));box.addEventListener('click',e=>{if(e.target===box)setUI('menu')});
  $('#wlgrid').addEventListener('click',async e=>{const b=e.target.closest('[data-a]');if(!b||wlBusy)return;const id=b.closest('.wlc').dataset.id,a=b.dataset.a;snd('pop');
    if(a==='play'){setUI('menu');$('#play').click()}else if(a==='go')wlSwitch(id);else if(a==='name'){wlEdit=id;wlDraw();const i=$('#wlgrid input');i.focus();i.select()}
    else if(a==='ok'){const v=$('#wlgrid input').value;wlEdit=0;if(!await wlRename(id,v)&&v.trim())wlSay('改名失敗，請再試一次。');wlDraw()}
    else if(a==='del'){if(wlArm!==id){wlArm=id;wlSay('刪掉就找不回來了。要刪的話，再按一次「確定刪除」。');wlDraw();setTimeout(()=>{if(wlArm===id){wlArm=0;if(!wlEdit)wlDraw()}},5000);return}wlArm=0;wlSay(await wlDelete(id)?'已刪除。':'刪除失敗，請再試一次。');wlDraw()}});
  $('#wlgrid').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input'))$('#wlgrid [data-a=ok]').click()});
  const b=document.createElement('button');b.id='wlbtn';b.type='button';b.innerHTML=`<img src="${iconURL(GRASS,48)}" alt=""><b>我的世界</b><small>換世界</small>`;$('#play').after(b);b.addEventListener('click',()=>{snd('pop');openWorlds()});
  // 換世界的時候會重新載入，回來時說一聲
  addEventListener('load',()=>{$('#wlnew').append($('#wtrow'),$('#hcrow'),document.querySelector('.seedrow'));const n=sessionStorage.getItem('wlgo');if(n){sessionStorage.removeItem('wlgo');msg('已換到「'+n+'」。')}wlLoad().then(wlBtn);
    const u=setUI;setUI=function(n){const r=u(n);if(n==='menu')wlBtn();return r}})}
