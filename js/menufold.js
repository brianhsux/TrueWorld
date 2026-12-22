'use strict';
/* 直拿手機的選單：上半部（標題、繼續遊玩、拍照…）佔掉一半高度，所以點分頁時直接捲過去，分頁列貼在頂端，內容用滿整個畫面。
   上半部捲走之後，分頁列左邊出現一顆小的繼續鈕；往回拉就看得到完整的上半部 */
addEventListener('load',()=>{const board=$('#menu .board'),head=$('#menu .mhead'),tabs=$('#mtabs');if(!head||!tabs)return;
  const box=document.createElement('div');box.id='mstick';box.innerHTML='<button type="button" id="mplay" aria-label="繼續遊玩" tabindex="-1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.500v15l12-7.500z"/></svg></button>';tabs.before(box);
  const on=()=>touchMode&&innerHeight>innerWidth,far=()=>head.offsetHeight+32;
  const paint=()=>{const s=on()&&board.scrollTop>=far()-20;if(s===tabs.classList.contains('stuck'))return;tabs.classList.toggle('stuck',s);box.classList.toggle('on',s);$('#mplay').tabIndex=s?0:-1};
  board.addEventListener('scroll',paint,{passive:true});addEventListener('resize',paint);
  $('#mplay').addEventListener('click',()=>$('#play').click());
  tabs.addEventListener('click',e=>{if(!on()||!e.target.closest('button'))return;board.scrollTop=far();paint()});
  const _s=setUI;setUI=function(n){const r=_s.apply(this,arguments);if(n==='menu'&&touchMode){board.scrollTop=0;paint()}return r}});
