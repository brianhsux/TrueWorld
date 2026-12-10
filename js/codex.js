'use strict';
/* 法術圖鑑：暫停選單裡的一個區塊，列出所有法杖的取得方式、法力消耗，以及你的施放次數與熟練度。施放過的法術才會顯示詳細資料 */
const CODEX=[[WFIRE,'核心：煤炭'],[WFROST,'核心：雪球'],[WBLINK,'核心：傳送珍珠'],[WHEAL,'核心：蘋果'],[WSPIRIT,'核心：螢石粉'],[WWARD,'核心：鐵錠'],
  [WSTORM,'核心：金錠'],[WEARTH,'核心：黑曜石'],[WGRAV,'核心：虛空蒼白石'],[WPOLY,'核心：羽毛'],[WTIME,'核心：時鐘'],[WVINE,'核心：藤蔓'],[WGUST,'核心：玻璃瓶'],[WDRAIN,'核心：骨頭'],[WMIASMA,'核心：腐肉'],[WSTAR,'秘境法師販售'],[WARCH,'擊敗水晶巨像掉落']];
function renderCodex(){const el=$('#codex');if(!el)return;const M=ST.mast||{};let n=0;
  el.innerHTML=CODEX.map(([id,how])=>{const S=SPELLS[id];if(!S)return'';const c=M[id]||0,k=c>0;if(k)n++;const l=masteryLv(id);
    return`<div class="${k?'ok':''}"><b>${SPICON[id]||'✦'} ${S.name}</b>　<small>${how}・法力 ${S.cost}${k?'・施放 '+c+' 次・熟練 '+(l?MROMAN[l]:'Ⅰ'):''}</small></div>`}).join('');
  $('#codexn').textContent=n+'/'+CODEX.length}
// input.js 比這個檔案晚載入，所以等頁面載入完成後再包裝 setUI
addEventListener('load',()=>{const su=setUI;setUI=function(u,...r){const v=su(u,...r);if(u==='menu')renderCodex();return v}});
