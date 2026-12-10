'use strict';
/* 成就橫幅：達成成就時，畫面上方滑入一張金框橫幅（獎盃、成就名稱與說明），取代原本的一行文字提示。
   短時間內連續達成會排隊，一張一張顯示 */
const achQ=[];let achEl=null,achBusy=false;
function achNext(){if(!achQ.length){achBusy=false;return}achBusy=true;const a=achQ.shift();
  if(!achEl){achEl=document.createElement('div');achEl.id='achb';achEl.setAttribute('role','status');achEl.innerHTML='<i>🏆</i><div><small>達成成就</small><b></b><span></span></div>';document.body.appendChild(achEl)}
  achEl.querySelector('b').textContent=a[1];achEl.querySelector('span').textContent=a[2];
  achEl.classList.remove('show');void achEl.offsetWidth;achEl.classList.add('show');
  setTimeout(()=>{achEl.classList.remove('show');setTimeout(achNext,350)},achQ.length?1800:3200)}
addEventListener('load',()=>{const _achieve=achieve,_toast=toast;let mute=false;
  toast=function(t,...r){if(mute&&typeof t==='string'&&t.startsWith('🏆 達成成就'))return;return _toast(t,...r)};
  achieve=function(k){const had=achieved.has(k);mute=true;try{_achieve(k)}finally{mute=false}
    if(!had&&achieved.has(k)){const a=ACHV.find(a=>a[0]===k);if(a){achQ.push(a);if(!achBusy)achNext()}}}});
