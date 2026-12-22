'use strict';
/* 背包外觀：空的裝備格與熔爐格用淡淡的輪廓圖示代替小字；直拿手機時格子放大成一排 7 格（排版在 style.css），
   27 格剛好空出第 28 格，拿來放「整理」；操作說明打開背包幾次之後就收起來 */
Object.assign(UI_ICON,{helm:'M4.500 19.500V12a7.500 7.500 0 0 1 15 0v7.500H15V14H9v5.500z',chest:'M8 4L3 6.500l1.800 5L7 10.700V20h10v-9.300l2.200.8 1.800-5L16 4c-1 2.200-7 2.200-8 0z',legs:'M6.500 4h11l1 16.500h-4.700L12 10l-1.800 10.500H5.500zM6.300 7.500h11.400',boots:'M4.500 5H9v9.500l1.500 1.500v3.500h-8V15.500l2-1.500zM19.500 5H15v9.500L13.500 16v3.500h8v-4l-2-1.500z',
  tidy:'M4 6h16M4 12h11M4 18h6'});
const BAG_TIPS=5;
addEventListener('load',()=>{const H=[...cellsArm.map((c,i)=>[c,['helm','chest','legs','boots'][i]]),[cellsF[0],'rock'],[cellsF[1],'flame']];
  for(const[c,n]of H){c.classList.add('ghosted');c.setAttribute('aria-label',c.dataset.hint);
    c.style.setProperty('--gi',`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='${UI_ICON[n]}'/></svg>`)}")`)}
  const b=document.createElement('button');b.type='button';b.id='gridsort';b.setAttribute('aria-label','整理背包');b.innerHTML=uiSvg('tidy');$('#ingrid').append(b);b.addEventListener('click',sortInv);
  const _o=openInv;openInv=function(){const r=_o.apply(this,arguments);if(touchMode){const n=(+localStorage.getItem('bagtips')||0)+1;if(n<=BAG_TIPS+1)localStorage.setItem('bagtips',n);$('#inv').classList.toggle('notips',n>BAG_TIPS)}return r}});
