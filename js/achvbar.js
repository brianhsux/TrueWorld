'use strict';
/* 成就與圖鑑的進度條：把標題裡的「已完成/總數」畫成一條金色進度條，數字變動時自動更新 */
addEventListener('load',()=>{const board=document.querySelector('#menu .board');if(!board)return;
  for(const h of board.querySelectorAll(':scope>h2')){const m=()=>/(\d+)\s*\/\s*(\d+)/.exec(h.textContent);if(!/^(成就|法術圖鑑|生物圖鑑|魚類圖鑑)/.test(h.textContent.trim()))continue;
    const bar=document.createElement('div');bar.className='pbar';bar.innerHTML='<i></i>';if(h.dataset.tab)bar.dataset.tab=h.dataset.tab;if(h.classList.contains('tabhide'))bar.classList.add('tabhide');h.after(bar);
    const upd=()=>{const r=m();bar.style.visibility=r?'':'hidden';if(r)bar.firstChild.style.width=Math.min(100,100*r[1]/Math.max(1,r[2]))+'%'};upd();new MutationObserver(upd).observe(h,{childList:true,subtree:true,characterData:true})}});
/* 載入進度條：選單狀態列出現「N%」時，在文字下方畫一條綠色進度條；就緒後變成綠色勾勾提示 */
addEventListener('load',()=>{const s=$('#status');if(!s)return;
  const upd=()=>{const m=/(\d+)%/.exec(s.textContent);s.classList.toggle('loading',!!m);s.classList.toggle('ready',s.textContent.includes('已就緒'));if(m)s.style.setProperty('--p',m[1]+'%')};
  upd();new MutationObserver(upd).observe(s,{childList:true,characterData:true,subtree:true});
  // 觸控裝置沒有滑鼠：靈敏度改叫「視角靈敏度」
  const sens=$('#sens');if(sens&&document.body.classList.contains('touch')){for(const n of sens.closest('label').querySelectorAll('*'))if(n.childNodes.length===1&&n.firstChild.nodeType===3&&n.textContent.includes('滑鼠靈敏度'))n.textContent='視角靈敏度';
    for(const n of sens.closest('label').childNodes)if(n.nodeType===3&&n.textContent.includes('滑鼠靈敏度'))n.textContent='視角靈敏度'}});
