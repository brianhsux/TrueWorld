'use strict';
/* 物品名稱提示：背包與創造模式調色盤裡，滑鼠移到格子上時，在格子上方浮出物品名稱（含附魔、數量）。
   觸控的名稱顯示在面板標題旁邊，見 touchinv.js */
addEventListener('load',()=>{const tip=document.createElement('div');tip.id='invtip';tip.hidden=true;document.body.appendChild(tip);
  function itemAt(c){const k=c.dataset.k,i=+c.dataset.i;if(k==='inv')return inv[i];if(k==='pal'&&typeof PAL!=='undefined')return{id:PAL[i],n:0};return null}
  function show(c){const s=itemAt(c);if(!s||s.id==null){tip.hidden=true;return}
    let t=iname(s.id);if(s.e){try{t+='（'+enchText(s)+'）'}catch(_){}}if(s.n>1)t+=' ×'+s.n;tip.textContent=t;tip.hidden=false;
    const r=c.getBoundingClientRect(),w=tip.offsetWidth;tip.style.left=Math.max(6,Math.min(innerWidth-w-6,r.left+r.width/2-w/2))+'px';tip.style.top=Math.max(6,r.top-tip.offsetHeight-6)+'px';}
  document.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const c=e.target.closest&&e.target.closest('#inv .cell');if(c)show(c);else tip.hidden=true});
  document.addEventListener('pointerdown',()=>{tip.hidden=true},true);
  setInterval(()=>{if(!tip.hidden&&ui===null)tip.hidden=true},400)});
