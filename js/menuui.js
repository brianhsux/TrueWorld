'use strict';
/* 主選單排版：上半部（標題、開始、模式、狀態）包成 .mhead，分頁與內容包成 .mbody，橫拿手機時左右並排；
   有存檔的玩家看到「繼續遊玩」和世界摘要，不再顯示介紹文字；觸控操作說明收進「指南」分頁；設定依用途分組 */
addEventListener('load',()=>{const board=document.querySelector('#menu .board'),tabs=$('#mtabs');if(!board||!tabs)return;
  const head=document.createElement('div'),body=document.createElement('div');head.className='mhead';body.className='mbody';
  for(const el of [...board.childNodes]){if(el===tabs)break;head.appendChild(el)}
  for(const el of [...board.childNodes])body.appendChild(el);board.append(head,body);
  // 觸控操作說明 → 指南分頁的第一張卡
  const tn=$('#touchnote');tabs.after(tn);tn.dataset.tab='guide';tn.classList.toggle('tabhide',!tabs.querySelector('[data-t=guide]').classList.contains('on'));
  tabs.addEventListener('click',()=>{body.scrollTop=0});
  // 世界摘要
  const sub=head.querySelector('.sub'),chips=document.createElement('div');chips.id='worldchips';sub.after(chips);
  const fresh=()=>{const old=everPlayed||started;sub.hidden=old;chips.hidden=!old;if(old)$('#play').textContent='繼續遊玩';
    // 手機上玩過之後，模式切換收進「設定 → 世界」：平常用不到，也避免誤觸
    document.body.classList.toggle('playing2',old&&started);if(touchMode&&old){const r=body.querySelector('.set'),m=head.querySelector('.moderow'),d=document.getElementById('diff');if(r&&m&&d){const c=[...r.children].find(c=>c.contains(d));if(c)c.before(m)}}
    const n=$('#achvn').textContent;chips.innerHTML='<span>第 '+((ST.days||0)+1)+' 天</span><span>'+(survival()?'生存':'創造')+'</span><span>等級 '+(P.lvl||0)+'</span><span>成就 '+achieved.size+'</span>'};
  const _setUI=setUI;setUI=function(n){const r=_setUI.apply(this,arguments);if(n==='menu')fresh();return r};
  for(const b of head.querySelectorAll('.mode'))b.addEventListener('click',()=>setTimeout(fresh,0));setTimeout(fresh,0);
  // 設定分組
  const set=body.querySelector('.set'),row=id=>{const e=document.getElementById(id);return e&&[...set.children].find(c=>c.contains(e))};
  const G=[['畫面',['camv','lookopen','bright','rd','fov','gfxq','hdtex','bloomchk','lensfxchk']],['操作',['smartchk','sens','ajchk','hapchk']],['聲音',['vol','mus']],['世界',['diff','seed','bkexp']]];
  const left=new Set(set.children);
  for(const [name,ids] of G){const h=document.createElement('h3');h.textContent=name;set.appendChild(h);for(const id of ids){const e=row(id);if(e){set.appendChild(e);left.delete(e)}}}
  for(const e of left)set.appendChild(e)});
