'use strict';
/* 拍照模式：F1 隱藏所有介面（再按一次恢復），F2 拍下當前畫面存成 PNG，並有快門閃光與快門聲 */
let photoMode=false;
function togglePhoto(){photoMode=!photoMode;document.body.classList.toggle('photo',photoMode);if(!photoMode)toast('拍照模式：關')}
function snapPhoto(){try{renderFrame();const url=canvas.toDataURL('image/png'),a=document.createElement('a'),d=new Date();
    a.href=url;a.download='方塊荒原-'+d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0')+'-'+String(d.getHours()).padStart(2,'0')+String(d.getMinutes()).padStart(2,'0')+String(d.getSeconds()).padStart(2,'0')+'.png';
    document.body.appendChild(a);a.click();a.remove()}catch(e){toast('拍照失敗');return}
  const f=document.createElement('div');f.id='shutter';document.body.appendChild(f);setTimeout(()=>f.remove(),450);
  try{if(ac){noiseHit(.05,3000,.3,3);setTimeout(()=>{try{noiseHit(.07,1800,.25,3)}catch(e){}},90)}}catch(e){}
  ST.photos=(ST.photos||0)+1;dirtySave=true;achieve('photo');if(!photoMode)toast('📷 已存下截圖')}
addEventListener('keydown',e=>{if(!started||(ui&&ui!=='menu'))return;
  if(e.code==='F1'){e.preventDefault();if(!ui)togglePhoto()}else if(e.code==='F2'){e.preventDefault();snapPhoto()}});
