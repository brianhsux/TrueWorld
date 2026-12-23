'use strict';
/* 觸控背包：手指專用的操作方式（滑鼠操作不變）
   點一下：拿起／放下；拖曳：直接拖到另一格；點兩下：快速移動（箱子、熔爐、快捷欄之間）；長按：拿一半，長按合成結果則全部做完。
   合成結果點一下就直接收進背包。標題旁邊顯示目前選到的物品名稱。創造物品列與交易清單改成手指放開才算點擊，才能上下滑動 */
(()=>{const box=$('#inv'),info=document.createElement('span');info.id='invinfo';info.setAttribute('aria-live','polite');$('#invtitle').after(info);
  const TAP=10,DBL=300,LONG=380;let g=null,last=null,infoT=0;
  const arrOf=k=>k==='inv'?inv:k==='ch'&&curChest?curChest.s:k==='f'&&curFurn?curFurn.s:k==='arm'?armor:k==='c'?cgrid:null;
  const at=(k,i)=>{if(k==='pal')return mkStack(PAL[i]);if(k==='en')return enchSlot;if(k==='out'){const r=matchRecipe();return r?outStack(r):null}const a=arrOf(k);return a?a[i]:null};
  function say(s,pre=''){clearTimeout(infoT);if(!s){info.textContent='';return}const e=enchText(s);info.textContent=pre+iname(s.id)+(s.n>1?' ×'+s.n:'')+(e?'（'+e+'）':'');infoT=setTimeout(()=>{if(!held)info.textContent=''},2600)}
  const follow=e=>{hx=e.clientX;hy=e.clientY;heldEl.style.left=hx+'px';heldEl.style.top=hy+'px'};
  const cellAt=e=>{const t=document.elementFromPoint(e.clientX,e.clientY);return t&&t.closest('#inv .cell')};
  // 一般的拿放一律用整組，除非開了「一次放一個」
  const whole=f=>{const s=single;single=false;try{f()}finally{single=s}};
  function stash(){if(!held)return;const l=addItem(held.id,held.n,held.d,held.e);if(l>0)held.n=l;else held=null;renderInv();drawBar()}
  function tap(k,i){const now=performance.now(),s=at(k,i);
    if(k==='out'){if(!s)return;if(held){slotClick(k,i,0);return}slotClick(k,i,0);stash();say(s,held?'':'已放進背包：');return}
    if(k==='en'&&s&&!held){slotClick(k,i,0,true);say(s,'已放回背包：');drawBar();return}
    if(k==='f'&&i===2&&s&&!held){slotClick(k,i,0,true);say(s,'已放進背包：');drawBar();return}
    if(last&&last.k===k&&last.i===i&&now-last.t<DBL&&held){last=null;
      if(k==='f'&&i===2)stash();else whole(()=>{slotClick(k,i,0);if(!held)slotClick(k,i,0,true)});drawBar();return}
    const empty=!held;slotClick(k,i,0);say(held||s);
    last=empty&&held&&k!=='pal'&&k!=='trash'?{k,i,t:now}:null}
  function long(){if(!g||g.mode)return;const{k,i}=g,s=at(k,i);if(!s||held||!['inv','ch','c','out'].includes(k)&&!(k==='f'&&i<2))return;
    g.mode='done';last=null;if(k==='out'){slotClick(k,i,0,true);say(s,'全部做完：')}else{slotClick(k,i,2);say(held);g.mode='half'}
    buzz(12)}
  function finish(){if(g){clearTimeout(g.timer);g=null}}
  box.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;const el=e.target.closest('.cell,.trow,.enop');if(!el)return;
    e.stopImmediatePropagation();if(g)return;
    const c=el.classList.contains('cell'),k=c?el.dataset.k:'row';if(k!=='pal'&&k!=='row')e.preventDefault();follow(e);
    g={id:e.pointerId,el,k,i:+el.dataset.i,x:e.clientX,y:e.clientY,mode:''};if(c&&k!=='pal')g.timer=setTimeout(long,LONG)},true);
  addEventListener('pointermove',e=>{if(!g||e.pointerId!==g.id)return;if(ui!=='inv'){finish();return}
    if(g.mode==='half'&&held&&Math.hypot(e.clientX-g.x,e.clientY-g.y)>=TAP*2){g.mode='place';g.half=true;return}   // 長按拿一半後接著拖：放開就放下
    if(g.mode||Math.hypot(e.clientX-g.x,e.clientY-g.y)<TAP)return;clearTimeout(g.timer);
    if(held&&g.k!=='row'&&g.k!=='pal'){g.mode='place';return}   // 手上已有東西：放到手指離開的那一格
    if(g.k==='row'||g.k==='pal'||g.k==='trash'||!at(g.k,g.i)){g.mode='done';return}
    // 開始拖曳：拿起整組
    g.mode='drag';last=null;whole(()=>slotClick(g.k,g.i,0));follow(e);say(held)});
  addEventListener('pointerup',e=>{if(!g||e.pointerId!==g.id)return;const s=g;finish();if(ui!=='inv')return;follow(e);
    if(s.mode==='drag'){const c=cellAt(e);
      if(c&&c.dataset.k!=='pal')whole(()=>slotClick(c.dataset.k,+c.dataset.i,0));
      else if(!c){const t=document.elementFromPoint(e.clientX,e.clientY);if(t===box){/* 拖到面板外面：丟出去 */const d=new THREE.Vector3();camera.getWorldDirection(d);spawnItem(held.id,held.n,P.p.x,P.p.y+1.4,P.p.z,d.x*5,2,d.z*5,held.d,held.e).thrown=true;held=null;renderInv()}}
      // 換出來的、放不下的：先回原本的格子，再不行就收進背包
      if(held){const a=arrOf(s.k);if(a&&!a[s.i]&&!(s.k==='f'&&s.i===2)&&s.k!=='arm')whole(()=>slotClick(s.k,s.i,0));else stash()}
      return}
    if(s.mode==='place'){const c=cellAt(e);if(c&&c.dataset.k!=='pal'&&!(s.half&&c.dataset.k===s.k&&+c.dataset.i===s.i)){last=null;const f=()=>slotClick(c.dataset.k,+c.dataset.i,0);s.half?whole(f):f();say(held)}return}
    if(s.mode)return;
    if(s.k==='row'){if(s.el.classList.contains('enop'))doEnchant(s.i);else if(s.el.dataset.q)doQuest();else if(s.el.dataset.fg)frnGift(+s.el.dataset.fg);else if(s.el.dataset.i!=null)doTrade(s.i);return}
    tap(s.k,s.i)});
  addEventListener('pointercancel',e=>{if(!g||e.pointerId!==g.id)return;const s=g;finish();if(s.mode==='drag')stash()});
  // 以下會用到較晚載入的 openInv 與格子，等全部腳本載入後再做
  addEventListener('load',()=>{
  // 合成書只在能合成的畫面出現
  const _open=openInv;openInv=function(){const r=_open.apply(this,arguments);finish();last=null;info.textContent='';box.classList.toggle('nocraft',!!(curFurn||curChest||curTrade||curEnch));return r};
  // 合成書：只看做得出來的
  const b=document.createElement('button');b.id='bookcan';b.className='btn2';b.textContent='只看能做的';b.setAttribute('aria-pressed','false');
  const row=document.createElement('div');row.id='bookrow';$('#bookq').before(row);row.append($('#bookq'),b);
  b.addEventListener('click',()=>{const on=$('#book').classList.toggle('canonly');b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  const bb=$('#bookbtn');bb.addEventListener('click',()=>box.classList.toggle('bookopen',bookOn));
  cellsF[0].dataset.hint='材料';cellsF[1].dataset.hint='燃料'})})();
