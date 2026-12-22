'use strict';
/* 創造模式物品列：搜尋與分類。手機上創造模式不需要合成，把合成格收起來，整個畫面都給物品列 */
addEventListener('load',()=>{const cp=$('#cpal'),row=document.createElement('div');row.id='palrow';
  const KINDS=[['全部',()=>true],['方塊',id=>isBlock(id)],['裝備',id=>!isBlock(id)&&!!(IT[id].dur||IT[id].tool||IT[id].stack===1)],['食物',id=>!isBlock(id)&&!!IT[id].food],['材料',id=>!isBlock(id)&&!IT[id].food&&!IT[id].dur&&!IT[id].tool&&IT[id].stack!==1]];
  row.innerHTML='<input id="palq" type="search" enterkeyhint="done" autocomplete="off" placeholder="搜尋物品" aria-label="搜尋創造模式物品"><div id="palkinds" role="group" aria-label="物品分類">'+KINDS.map((k,i)=>'<button type="button" class="btn2" data-i="'+i+'">'+k[0]+'</button>').join('')+'</div>';
  const none=document.createElement('p');none.id='palnone';none.className='hint';none.textContent='找不到這個物品，換個名字試試。';none.hidden=true;
  $('#creative .hint').replaceWith(row);cp.after(none);const q=$('#palq');let kind=0;
  const show=()=>{const s=q.value.trim().toLowerCase();let n=0;PAL.forEach((id,i)=>{const ok=KINDS[kind][1](id)&&(!s||iname(id).toLowerCase().includes(s));cellsPal[i].hidden=!ok;if(ok)n++});none.hidden=n>0;cp.scrollTop=0;
    row.querySelectorAll('button').forEach((b,i)=>{b.classList.toggle('on',i===kind);b.setAttribute('aria-pressed',i===kind)})};
  q.addEventListener('input',show);q.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'||e.key==='Escape')q.blur()});
  $('#palkinds').addEventListener('click',e=>{const b=e.target.closest('button');if(b){kind=+b.dataset.i;show()}});show();
  const o=openInv;openInv=function(size){const r=o.apply(this,arguments);const c=$('#inv').classList,only=touchMode&&size===2&&!$('#creative').hidden;c.toggle('palonly',only);if(touchMode)c.toggle('bookopen',bookOn&&!only);return r}});
