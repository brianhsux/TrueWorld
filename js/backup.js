'use strict';
/* 存檔備份：設定頁「世界種子」下方的「匯出存檔」「匯入存檔」。
   存檔平常只放在這個瀏覽器裡，換裝置、換瀏覽器或清除網站資料就會不見；匯出成一個 .json 檔可以自己留著或搬到別的裝置。
   匯入要在幾秒內再按一次確認；目前的世界會收進「我的世界」（不能用資料庫時才會被取代）；寫入後會重新載入頁面 */
addEventListener('load',()=>{const anchor=document.querySelector('.seedrow');if(!anchor)return;
  const row=document.createElement('div');row.className='backuprow';row.innerHTML='<span>存檔備份<small id="bksize"></small></span><button id="bkexp" class="btn2">匯出存檔</button><button id="bkimp" class="btn2">匯入存檔</button><input id="bkfile" type="file" accept=".json,application/json" hidden>';anchor.after(row);
  // 顯示目前存檔佔用多少空間（瀏覽器上限約 5 MB）
  const sz=()=>{const k=saveSizeKB(),el=$('#bksize');if(el)el.textContent='　目前 '+(k>=1024?(k/1024).toFixed(1)+' MB':k+' KB')+'（存在瀏覽器資料庫）'};sz();setInterval(()=>{if(ui==='menu')sz()},5000);
  const say=t=>{try{msg(t)}catch(e){}try{if(ui===null)toast(t)}catch(e){}};
  $('#bkexp').addEventListener('click',()=>{const txt=(()=>{try{dirtySave=true;save()}catch(e){}return readSaveText()})();if(!txt){say('還沒有存檔可以匯出');return}
    const d=new Date(),name='方塊荒原-存檔-'+d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0')+'.json',blob=new Blob([txt],{type:'application/json'});
    const dl=()=>{const a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);say('已匯出存檔：'+name)};
    try{const f=new File([blob],name,{type:'application/json'});if(document.body.classList.contains('touch')&&navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:'方塊荒原存檔'}).catch(e=>{if(!e||e.name!=='AbortError')dl()});return}}catch(e){}
    dl()});
  let pending=null,armT=0;const imp=$('#bkimp'),file=$('#bkfile'),reset=()=>{pending=null;imp.textContent='匯入存檔';imp.classList.remove('warn')};
  imp.addEventListener('click',async()=>{if(pending){let txt=pending;clearTimeout(armT);reset();
      // 目前的世界先收進「我的世界」，匯入的當成另一個世界
      const kept=wlOK()&&await wlStash();if(kept){const s=JSON.parse(txt);s.st={...s.st,wid:0};txt=JSON.stringify(s)}else if(wlOK()){say('匯入失敗：沒辦法收好目前的世界');return}
      save=function(){};dirtySave=false;say('匯入中…');
      storeSaveNow(txt).then(ok=>{if(!ok){say('匯入失敗：瀏覽器的儲存空間不足');return}say('已匯入，重新載入中…');setTimeout(()=>location.reload(),400)});return}
    file.value='';file.click()});
  file.addEventListener('change',async()=>{const f=file.files&&file.files[0];if(!f)return;let txt='';try{txt=await f.text();const s=JSON.parse(txt);if(!s||typeof s.seed!=='number'||!Array.isArray(s.p))throw 0}catch(e){say('這個檔案不是方塊荒原的存檔');return}
    pending=txt;imp.textContent=wlOK()?'再按一次：匯入':'再按一次：取代目前的世界';imp.classList.add('warn');say('已讀取存檔。再按一次「匯入」就會換到這個世界'+(wlOK()?'，目前的世界會留在「我的世界」。':'，並取代目前的世界與背包。'));clearTimeout(armT);armT=setTimeout(reset,8000)})});
