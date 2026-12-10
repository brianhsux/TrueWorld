'use strict';
/* 指南搜尋：開始畫面的「生存小指南」有兩百多個段落，上方加一個搜尋框，輸入關鍵字即時篩選標題與內文，
   符合的段落自動展開；清空就恢復原樣。另外在標題旁顯示段落總數 */
addEventListener('load',()=>{const g=document.querySelector('.guide');if(!g)return;const items=[...g.querySelectorAll('details')];
  const h=g.previousElementSibling&&g.previousElementSibling.tagName==='H2'?g.previousElementSibling:null;
  const box=document.createElement('div');box.className='gsearch';box.innerHTML='<input id="gq" type="search" placeholder="搜尋指南，例如：法杖、釣魚、紅石…" aria-label="搜尋指南" autocomplete="off"><span id="gn"></span>';
  g.before(box);const q=box.querySelector('#gq'),n=box.querySelector('#gn');const open0=items.map(d=>d.open);
  const txt=items.map(d=>d.textContent.toLowerCase());
  function run(){const k=q.value.trim().toLowerCase();let c=0;items.forEach((d,i)=>{const ok=!k||txt[i].includes(k);d.hidden=!ok;d.open=k?ok:open0[i];if(ok)c++});
    n.textContent=k?(c?'找到 '+c+' 段':'沒有符合的段落'):'共 '+items.length+' 段'}
  q.addEventListener('input',run);q.addEventListener('keydown',e=>e.stopPropagation());run()});
