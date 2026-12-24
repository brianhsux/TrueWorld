'use strict';
/* 箱子的整批搬運：放同類（只放箱子裡已經有的東西）、全部放入、全部拿出。快捷欄的東西不會被放進去 */
function chestMove(kind){const c=curChest;if(!c||ui!=='inv')return 0;let moved=0;const N=c.bag?'背包袋':c.saddle?'鞍袋':c.bot?'袋子':'箱子';
  if(kind==='take'){for(let i=0;i<27;i++){const s=c.s[i];if(!s)continue;const l=addItem(s.id,s.n,s.d,s.e);moved+=s.n-l;if(l>0)s.n=l;else c.s[i]=null}}
  else{const have=new Set(c.s.filter(Boolean).map(s=>s.id));
    for(let i=9;i<36;i++){const s=inv[i];if(!s||c.bag&&s.id===POUCH||kind==='same'&&!have.has(s.id))continue;const l=putInto(c,s.id,s.n,s.d,s.e);moved+=s.n-l;if(l>0)s.n=l;else inv[i]=null}}
  const left=kind==='take'?c.s.some(Boolean):kind==='same'?inv.some((s,i)=>i>=9&&s&&c.s.some(q=>q&&q.id===s.id)):inv.some((s,i)=>i>=9&&s&&!(c.bag&&s.id===POUCH));
  renderInv();drawBar();if(moved){dirtySave=true;snd('pop');buzz(10)}
  // 觸控時顯示在標題旁邊，才不會被面板擋住
  const say=t=>{const i=$('#invinfo');if(touchMode&&i)i.textContent=t;else toast(t)};
  say(moved?(kind==='take'?'拿出 ':'放入 ')+moved+' 個'+(left?'，'+(kind==='take'?'背包':N)+'滿了':''):kind==='take'?(left?'背包滿了':N+'是空的'):left?N+'滿了':kind==='same'?'沒有同類的東西':'背包裡沒有東西');return moved}
{const b=document.createElement('div');b.id='chmove';b.innerHTML='<button class="btn2" data-m="same">放同類</button><button class="btn2" data-m="all">全部放入</button><button class="btn2" data-m="take">全部拿出</button>';$('#chgrid').after(b);
  b.addEventListener('click',e=>{const t=e.target.closest('button');if(t)chestMove(t.dataset.m)})}

/* 手機鍵盤彈出時，輸入視窗只用鍵盤以上的空間 */
if(window.visualViewport){const v=visualViewport,f=()=>{const s=document.documentElement.style;s.setProperty('--vvh',v.height+'px');s.setProperty('--vvt',v.offsetTop+'px');const h=document.documentElement,t=v.height<150,was=h.classList.contains('kbtiny');h.classList.toggle('kbtiny',t);
  // 剛縮成一條時，把游標所在的那一行捲進來
  const x=document.activeElement;if(t&&!was&&x&&x.id==='signtext')x.scrollTop=(x.value.slice(0,x.selectionStart).split('\n').length-1)*27};v.addEventListener('resize',f);v.addEventListener('scroll',f);f()}
