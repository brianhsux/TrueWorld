'use strict';
/* 手機版魔法按鈕：觸控模式多兩顆按鈕——「🔮」打開法杖輪盤（直接點選想要的法杖，再點按鈕一次關閉），
   「💥」切換法力過載（只有拿著攻擊型法杖時才會出現） */
{const tc=$('#tc'),bw=document.createElement('button'),bo=document.createElement('button');
  bw.className='tb';bw.id='bwand';bw.textContent='法杖輪盤';bw.setAttribute('aria-label','法杖輪盤');bo.className='tb';bo.id='bover';bo.textContent='法力過載';bo.setAttribute('aria-label','法力過載');bo.hidden=true;bw.hidden=true;tc.append(bw,bo);
  bw.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(swOpen){swClose(false);return}if(ui!==null||dead)return;swOpenWheel();if(swOpen)swEl.classList.add('tap')});
  bo.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(ui===null&&!dead)ocToggle()})}
// 觸控時輪盤上的法杖可以直接點
addEventListener('pointerdown',e=>{if(!swOpen||!swEl.classList.contains('tap'))return;const t=e.target.closest&&e.target.closest('.swi');if(!t)return;e.preventDefault();e.stopPropagation();
  swSel=[...swEl.querySelectorAll('.swi')].indexOf(t);swPaint();swEl.classList.remove('tap');swClose(true)},true);
function tickTouchMagic(){const bo=$('#bover');if(!bo)return;
  $('#bwand').hidden=!swGather().length;const s=inv[slot],S=s&&SPELLS[s.id];bo.hidden=!(S&&S.dmg>0);bo.classList.toggle('on',ocArmed);
  if(!swOpen&&swEl)swEl.classList.remove('tap')}
