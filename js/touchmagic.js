'use strict';
/* 手機版魔法按鈕：觸控模式多兩顆按鈕——「🔮」打開法杖輪盤（直接點選想要的法杖，再點按鈕一次關閉），
   「💥」切換法力過載（只有拿著攻擊型法杖時才會出現） */
{const tc=$('#tc'),bw=document.createElement('button'),bo=document.createElement('button');
  bw.className='tb';bw.id='bwand';bw.textContent='法杖輪盤';bw.setAttribute('aria-label','法杖輪盤');bo.className='tb';bo.id='bover';bo.textContent='法力過載';bo.setAttribute('aria-label','法力過載');bo.hidden=true;bw.hidden=true;tc.append(bw,bo);
  // 點一下打開輪盤再點法杖；或按住按鈕往想要的方向滑，放開就換上
  let sx=0,sy=0,id=null,aim=false;
  bw.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(swOpen){swClose(false);return}if(ui!==null||dead)return;swOpenWheel();if(!swOpen)return;swEl.classList.add('tap');id=e.pointerId;sx=e.clientX;sy=e.clientY;aim=false;try{bw.setPointerCapture(id)}catch(_){}});
  bw.addEventListener('pointermove',e=>{if(e.pointerId!==id||!swOpen)return;const dx=e.clientX-sx,dy=e.clientY-sy,d=Math.hypot(dx,dy);if(d<20){if(aim){aim=false;swSel=swList.findIndex(o=>o.i===slot);swPaint()}return}aim=true;const k=swSel;swV.x=swV.y=0;swAim(dx/d*60,dy/d*60);if(k!==swSel)buzz(6)});
  bw.addEventListener('pointerup',e=>{if(e.pointerId!==id)return;id=null;if(aim&&swOpen)swClose(true)});
  bw.addEventListener('pointercancel',e=>{if(e.pointerId===id){id=null;swClose(false)}});
  bo.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(ui===null&&!dead)ocToggle()})}
// 觸控時輪盤上的法杖可以直接點
addEventListener('pointerdown',e=>{if(!swOpen||!swEl.classList.contains('tap'))return;const t=e.target.closest&&e.target.closest('.swi');if(!t){if(e.target===canvas){e.preventDefault();e.stopPropagation();swClose(false)}return}e.preventDefault();e.stopPropagation();
  swSel=[...swEl.querySelectorAll('.swi')].indexOf(t);swPaint();swEl.classList.remove('tap');swClose(true)},true);
function tickTouchMagic(){const bo=$('#bover');if(!bo)return;
  $('#bwand').hidden=!swGather().length;const s=inv[slot],S=s&&SPELLS[s.id];bo.hidden=!(S&&S.dmg>0);bo.classList.toggle('on',ocArmed);
  if(!swOpen&&swEl)swEl.classList.remove('tap')}
