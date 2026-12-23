'use strict';
/* 備份點：玩的時候每 10 分鐘自動留一份存檔，可以在設定裡選一份回到那時候。
   和存檔放在同一個資料庫：'s:世界編號' 是清單 [{t 時間,day 第幾天,w 種類,k 大小 KB,img}]，'s:世界編號:時間' 是內容（格式和主存檔一樣）。
   種類：a 自動、m 自己留的、b 回到過去之前留的。自動的留最近 4 份，再加前幾天每天最後一份（最多 3 天）；自己留的留 3 份。
   一命模式不留（回到過去就沒有意義了）；到朋友的世界作客時也不留 */
const SNSGAP=600;let snsL=[],snsW='',snsBusy=false,snsArm=0,snsMsg='',snsPlay=null,snsShot=null,snsT=5;
const snsKey=()=>'s:'+wlId(),snsOK=()=>wlOK()&&!copGuest()&&!copBusy;
async function snsLoad(){const k=snsKey();if(snsW===k)return snsL;const[l]=await wlGet([k]);snsL=Array.isArray(l)?l:[];snsW=k;return snsL}
/* 決定哪些要留下 */
function snsKeep(L){const day=t=>new Date(t).toDateString(),s=L.slice().sort((a,b)=>b.t-a.t),me=s.filter(q=>q.w==='m').slice(0,3),au=s.filter(q=>q.w!=='m'),out=au.slice(0,4),seen=new Set(out.map(q=>day(q.t)));let n=0;for(const q of au.slice(4))if(n<3&&!seen.has(day(q.t))){seen.add(day(q.t));out.push(q);n++}return[...me,...out].sort((a,b)=>b.t-a.t)}
/* 縮圖：等下一次畫完畫面時順便抄一張，不另外多畫 */
const snsPic=()=>new Promise(r=>{const t=setTimeout(()=>{snsShot=null;r('')},900);snsShot=u=>{clearTimeout(t);snsShot=null;r(u)}});
function snsGrab(){const c=document.createElement('canvas'),s=renderer.domElement,k=Math.min(s.width/16,s.height/9);c.width=160;c.height=90;c.getContext('2d').drawImage(s,(s.width-k*16)/2,(s.height-k*9)/2,k*16,k*9,0,0,160,90);return c.toDataURL('image/jpeg',.65)}
async function snsTake(w='a'){if(snsBusy||!snsOK()||ST.hc)return false;snsBusy=true;try{const key=snsKey(),img=await snsPic();if(key!==snsKey()||!snsOK())return false;dirtySave=true;save();const txt=lastSaveTxt;let t=Date.now();const buf=zOK?await deflate(txt):null,rec=buf?{t,z:buf}:{t,txt},L=await snsLoad();if(key!==snsKey()||!snsOK())return false;while(L.some(q=>q.t===t))t++;
    const all=[...L,{t,day:(ST.days||0)+1,w,k:Math.max(1,Math.round((buf?buf.length:txt.length*2)/1024)),img}],keep=snsKeep(all),ops=[[key+':'+t,rec],[key,keep]];for(const q of all)if(!keep.includes(q))ops.push([key+':'+q.t,undefined]);
    if(!await wlRun(ops)){// 空間不夠：清掉最舊的一半，下次再試
      const cut=L.slice().sort((a,b)=>b.t-a.t).slice(0,Math.floor(L.length/2)),drop=L.filter(q=>!cut.includes(q));if(drop.length&&await wlRun([[key,cut],...drop.map(q=>[key+':'+q.t,undefined])]))snsL=cut;return false}
    snsL=keep;return true}catch(e){console.warn('備份點',e);return false}finally{snsBusy=false}}
let snsGo=()=>location.reload();
async function snsBack(t){if(snsBusy||!snsOK()||ST.hc)return false;const q=snsL.find(q=>q.t===t);if(!q)return false;const key=snsKey(),[rec]=await wlGet([key+':'+t]),d=idbDecode(rec);let ok=false;try{const s=JSON.parse(d.txt);ok=typeof s.seed==='number'&&Array.isArray(s.p)}catch(e){}if(!ok){snsMsg='這一份讀不出來，沒有更動任何東西。';return false}
  if(!await snsTake('b')){snsMsg='沒辦法先留下現在的樣子，所以沒有回去。';return false}
  snsBusy=true;saveFrozen=true;zSeq++;if(!await wlRun([['main',{...rec,t:Date.now()+1}]])){saveFrozen=false;snsBusy=false;dirtySave=true;snsMsg='裝置空間不夠，沒有更動任何東西。';return false}
  wlClean();try{sessionStorage.setItem('snsback',snsWhen(t))}catch(e){}snsGo();return true}
async function snsDrop(id){const k='s:'+id,[l]=await wlGet([k]);if(Array.isArray(l))await wlRun([[k,undefined],...l.map(q=>[k+':'+q.t,undefined])])}
function tickSnaps(dt){if((snsT-=dt)>0)return;snsT=5;if(!started||!ready||dead||ST.hc||!snsOK())return;const p=ST.play||0;if(snsPlay==null||p<snsPlay){snsPlay=p;snsLoad().then(L=>{if(!L.length||Date.now()-L[0].t>18e5)snsTake()});return}if(p-snsPlay>=SNSGAP&&!twRun&&!raid){snsPlay=p;snsTake()}}
/* ---- 畫面 ---- */
function snsWhen(t){const d=new Date(t),n=new Date(),hm=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'),day=Math.round((new Date(n.toDateString())-new Date(d.toDateString()))/864e5);return(day<=0?'今天':day===1?'昨天':(d.getMonth()+1)+' 月 '+d.getDate()+' 日')+' '+hm}
const SNSN={a:'自動',m:'自己留的',b:'回去之前'};
function renderSnaps(){const b=$('#snsbody'),no=ST.hc?'一命模式不留備份點，發生的事就是發生了。':copGuest()?'作客的時候不能用備份點。':!wlOK()?'這個瀏覽器不能用資料庫，沒辦法留備份點。請用「匯出存檔」。':'';
  b.innerHTML=no?`<p class="hint">${no}</p>`:`<p class="hint" role="status">${snsMsg||'玩的時候每 10 分鐘自動留一份。回到以前時，現在的樣子也會先留一份，隨時可以再回來。'}</p><div class="mtb"><button type="button" class="go" data-a="now"${snsBusy?' disabled':''}>現在留一份</button></div><div id="snsgrid">${snsL.map(q=>`<div class="snsc"><i${/^data:image\/jpeg;base64,[\w+/=]+$/.test(q.img)?` style="background-image:url(${q.img})"`:''}></i><div><b>${snsWhen(q.t)}</b><small>第 ${q.day|0} 天・${SNSN[q.w]||''}・${q.k|0} KB</small></div><button type="button" data-t="${q.t}"${snsArm===q.t?' class="warn"':''}>${snsArm===q.t?'確定回去':'回到這時候'}</button></div>`).join('')||'<p class="hint">還沒有備份點，開始玩之後就會自動留。</p>'}</div>`}
async function openSnaps(){snsArm=0;snsMsg='';if(wlOK())await snsLoad();setUI('sns')}
{const box=document.createElement('div');box.id='snsbox';box.className='ov';box.hidden=true;box.innerHTML='<div class="board"><div class="ckhead"><h2>備份點</h2><button id="snsclose" type="button" aria-label="關閉">✕</button></div><div id="snsbody"></div></div>';$('#letterbox').after(box);$('#snsclose').addEventListener('click',()=>setUI('menu'));
  box.addEventListener('click',async e=>{if(e.target===box){setUI('menu');return}const b=e.target.closest('button');if(!b||b.disabled||b.id==='snsclose')return;snd('pop');
    if(b.dataset.a==='now'){snsArm=0;snsMsg='正在備份…';const p=snsTake('m');renderSnaps();snsMsg=await p?'備份好了。':'備份失敗，裝置空間可能不夠。';renderSnaps()}
    else if(b.dataset.t){const t=+b.dataset.t;if(snsArm!==t){snsArm=t;snsMsg='會回到 '+snsWhen(t)+' 的樣子。確定的話再按一次。';renderSnaps();return}snsArm=0;snsMsg='正在回去…';const p=snsBack(t);renderSnaps();if(!await p)renderSnaps()}});
  addEventListener('load',()=>{const row=document.createElement('div');row.className='backuprow';row.innerHTML='<span>備份點<small>　自動留最近幾份</small></span><button id="snsopen" class="btn2">回到以前</button>';const bk=$('#bkexp');bk.closest('.backuprow').after(row);$('#snsopen').addEventListener('click',()=>{snd('pop');openSnaps()});
    const su=setUI;setUI=function(u,...r){if(u==='sns')renderSnaps();return su(u,...r)};const f=tickFurn;tickFurn=function(dt){f(dt);tickSnaps(dt)};
    const rf=renderFrame;renderFrame=function(){rf();if(snsShot){let u='';try{u=snsGrab()}catch(e){}snsShot(u)}};const wd=wlDelete;wlDelete=async function(id){const r=await wd(id);if(r)snsDrop(id);return r};
    const n=sessionStorage.getItem('snsback');if(n){sessionStorage.removeItem('snsback');msg('已回到 '+n+' 的樣子。');setTimeout(()=>toast('已回到 '+n+' 的樣子'),900)}})}
