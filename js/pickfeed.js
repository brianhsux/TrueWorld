'use strict';
/* 拾取提示：撿起物品時，畫面右下角會滑出「＋數量 物品名稱」的小提示，3 秒後淡出；短時間內連續撿到同一種物品會合併數量 */
let pfEl=null;const pfRows=[];
function pickFeed(id,n){if(n<=0)return;if(!pfEl){pfEl=document.createElement('div');pfEl.id='pickfeed';$('#hud').appendChild(pfEl)}
  const nm=(IT[id]||BL[id]||{}).name||'物品';let r=pfRows.find(r=>r.id===id&&r.t>0);
  if(r){r.n+=n;r.t=3;r.el.classList.remove('bump');void r.el.offsetWidth;r.el.classList.add('bump')}
  else{const el=document.createElement('div');el.className='pf';pfEl.appendChild(el);r={id,n,t:3,el};pfRows.push(r);if(pfRows.length>5){const o=pfRows.shift();o.el.remove()}}
  r.el.textContent='＋'+r.n+' '+nm}
function tickPickFeed(dt){for(let i=pfRows.length-1;i>=0;i--){const r=pfRows[i];r.t-=dt;r.el.style.opacity=Math.min(1,r.t/.6);if(r.t<=0){r.el.remove();pfRows.splice(i,1)}}}
