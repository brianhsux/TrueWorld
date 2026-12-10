'use strict';
/* 介面點擊音：選單、背包、死亡畫面等介面裡的按鈕、分頁、開關與指南段落，點下去有一聲很輕的「答」；
   勾選開關時音調略高、取消時略低。音量跟著音效音量走 */
addEventListener('load',()=>{document.addEventListener('click',e=>{if(typeof ac==='undefined'||!ac)return;const t=e.target.closest('button,summary,input[type=checkbox],select');if(!t||!t.closest('.ov,#wmap'))return;
  try{if(t.matches('input[type=checkbox]'))tone(t.checked?980:620,t.checked?1240:480,.06,'triangle',.05);
    else if(t.matches('[role=tab],summary'))tone(760,900,.05,'triangle',.045);
    else tone(880,640,.05,'triangle',.05)}catch(err){}},true)});
