'use strict';
/* 選單分頁：主選單原本是一條很長的捲動頁（指南、操作、成就、圖鑑、路標、統計、設定全部接在一起），
   改成按鈕下方一排分頁，一次只顯示一類內容；分頁列捲動時固定在頂端，並記住上次停留的分頁 */
addEventListener('load',()=>{const board=document.querySelector('#menu .board');if(!board)return;
  const TABS=[['guide','📖','指南'],['achv','🏆','成就'],['codex','📚','圖鑑'],['way','📍','路標'],['stat','📊','統計'],['set','⚙️','設定']];
  const MAP=[['接下來','guide'],['生存小指南','guide'],['操作','guide'],['成就','achv'],['法術圖鑑','codex'],['生物圖鑑','codex'],['魚類圖鑑','codex'],['寵物','codex'],['路標','way'],['每日委託','stat'],['天賦','stat'],['統計','stat'],['設定','set']];
  const h2s=[...board.querySelectorAll(':scope>h2')];if(!h2s.length)return;let cur=null;const secs=[];
  for(let el=h2s[0];el;el=el.nextElementSibling){if(el.tagName==='H2'){const t=el.textContent.trim(),m=MAP.find(([k])=>t.startsWith(k));cur=m?m[1]:cur}
    if(el.classList.contains('foot'))cur='set';if(cur){el.dataset.tab=cur;secs.push(el)}}
  const bar=document.createElement('div');bar.id='mtabs';bar.setAttribute('role','tablist');
  bar.innerHTML=TABS.map(([k,ic,n])=>'<button role="tab" data-t="'+k+'"><i>'+ic+'</i><span>'+n+'</span></button>').join('');h2s[0].before(bar);
  function show(k){if(!TABS.some(t=>t[0]===k))k='guide';for(const el of board.querySelectorAll('[data-tab]'))el.classList.toggle('tabhide',el.dataset.tab!==k);
    for(const b of bar.children){const on=b.dataset.t===k;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)}localStorage.setItem('menutab',k)}
  bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;show(b.dataset.t);
    // 切換後若分頁列已經捲到畫面外，把它拉回頂端
    if(bar.getBoundingClientRect().top<board.getBoundingClientRect().top+2||board.scrollTop>bar.offsetTop)board.scrollTop=Math.max(0,bar.offsetTop-8)});
  show(localStorage.getItem('menutab')||'guide')});
