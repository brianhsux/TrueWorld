'use strict';
/* 拍照模式：F1 隱藏所有介面（再按一次恢復），F2 拍下當前畫面存成 PNG，並有快門閃光與快門聲 */
let photoMode=false;
function togglePhoto(){photoMode=!photoMode;document.body.classList.toggle('photo',photoMode);if(!photoMode)toast('拍照模式：關')}
function snapPhoto(){try{renderFrame();const d=new Date(),name='方塊荒原-'+d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0')+'-'+String(d.getHours()).padStart(2,'0')+String(d.getMinutes()).padStart(2,'0')+String(d.getSeconds()).padStart(2,'0')+'.png';
    const save=url=>{const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove()};
    // 觸控裝置優先用系統分享面板（可以直接存進相簿或傳給朋友）；不支援或失敗就改成下載
    if(document.body.classList.contains('touch')&&navigator.canShare&&typeof File==='function'&&canvas.toBlob){const url=canvas.toDataURL('image/png');
      canvas.toBlob(b=>{let f=null;try{f=b&&new File([b],name,{type:'image/png'})}catch(e){}
        if(f&&navigator.canShare({files:[f]}))navigator.share({files:[f],title:'方塊荒原'}).catch(e=>{if(!e||e.name!=='AbortError')save(url)});else save(url)},'image/png')}
    else save(canvas.toDataURL('image/png'))}catch(e){toast('拍照失敗');return}
  const f=document.createElement('div');f.id='shutter';document.body.appendChild(f);setTimeout(()=>f.remove(),450);
  try{if(ac){noiseHit(.05,3000,.3,3);setTimeout(()=>{try{noiseHit(.07,1800,.25,3)}catch(e){}},90)}}catch(e){}
  ST.photos=(ST.photos||0)+1;dirtySave=true;achieve('photo');if(!photoMode)toast('📷 已存下截圖')}
addEventListener('keydown',e=>{if(!started||(ui&&ui!=='menu'))return;
  if(e.code==='F1'){e.preventDefault();if(!ui)togglePhoto()}else if(e.code==='F2'){e.preventDefault();snapPhoto()}});
// 暫停選單的「📷 拍照」按鈕（手機沒有 F2 也能截圖）：暫時關掉選單與介面拍一張，再回到選單
{const b=document.createElement('button');b.id='photobtn';b.className='btn2 alt';b.textContent='📷 拍照';b.hidden=true;$('#playdrag').after(b);
  b.addEventListener('click',()=>{if(!started)return;if(touchMode){openPhoto();return}const wasPhoto=photoMode;ui=null;$('#menu').hidden=true;document.body.classList.add('photo');
    setTimeout(()=>{snapPhoto();setTimeout(()=>{if(!wasPhoto)document.body.classList.remove('photo');setUI('menu')},500)},350)});
  setInterval(()=>{b.hidden=typeof started==='undefined'||!started},1000)}
