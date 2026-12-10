'use strict';
/* 成就與圖鑑的進度條：把標題裡的「已完成/總數」畫成一條金色進度條，數字變動時自動更新 */
addEventListener('load',()=>{const board=document.querySelector('#menu .board');if(!board)return;
  for(const h of board.querySelectorAll(':scope>h2')){const m=()=>/(\d+)\s*\/\s*(\d+)/.exec(h.textContent);if(!/^(成就|法術圖鑑|生物圖鑑)/.test(h.textContent.trim()))continue;
    const bar=document.createElement('div');bar.className='pbar';bar.innerHTML='<i></i>';if(h.dataset.tab)bar.dataset.tab=h.dataset.tab;if(h.classList.contains('tabhide'))bar.classList.add('tabhide');h.after(bar);
    const upd=()=>{const r=m();bar.style.visibility=r?'':'hidden';if(r)bar.firstChild.style.width=Math.min(100,100*r[1]/Math.max(1,r[2]))+'%'};upd();new MutationObserver(upd).observe(h,{childList:true,subtree:true,characterData:true})}});
