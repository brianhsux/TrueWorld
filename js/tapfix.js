'use strict';
/* iPhone／iPad 的 Safari 在這個頁面上常常只送出觸控和 mouseover，不送 click，結果按鈕怎麼點都沒反應。
   所以手指放開時自己送出 click，並取消 Safari 原本的補送，避免點一下變兩下 */
const isIOS=()=>/iP(hone|ad|od)/.test(navigator.userAgent)||/Macintosh/.test(navigator.userAgent)&&!/Chrome\//.test(navigator.userAgent)&&navigator.maxTouchPoints>1;
let tapFixOn=isIOS();
{let s=null;const cancel=()=>{s=null};
  addEventListener('touchstart',e=>{s=null;if(!tapFixOn||e.touches.length!==1)return;const t=e.touches[0];s={x:t.clientX,y:t.clientY,at:e.timeStamp,el:e.target}},{passive:true,capture:true});
  addEventListener('touchmove',e=>{const t=e.touches[0];if(s&&(e.touches.length>1||Math.hypot(t.clientX-s.x,t.clientY-s.y)>12))s=null},{passive:true,capture:true});
  addEventListener('touchcancel',cancel,true);addEventListener('scroll',cancel,true);
  addEventListener('touchend',e=>{const g=s;s=null;if(!g||e.defaultPrevented||!e.cancelable||e.touches.length||e.timeStamp-g.at>900)return;
    const el=g.el;if(!el.isConnected||el===canvas||!el.closest||el.closest('input[type=range],:disabled'))return;
    // 下拉選單和檔案選擇只有系統自己能打開；打字欄位要在手勢裡直接 focus，鍵盤才會出來
    const f=el.closest('select,input,textarea');if(f&&(f.tagName==='SELECT'||f.type==='file'))return;
    if(f&&f.type!=='checkbox'&&f.type!=='radio'){if(document.activeElement!==f){e.preventDefault();f.focus()}return}
    // 取消補送後，點別處不會自動收鍵盤，要自己收
    const ae=document.activeElement;if(ae&&/^(INPUT|TEXTAREA)$/.test(ae.tagName)&&!/^(checkbox|radio|range)$/.test(ae.type)&&!el.closest('button'))ae.blur();
    e.preventDefault();el.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,composed:true,view:window,detail:1,clientX:g.x,clientY:g.y}))},{passive:false})}
/* 搖桿靠近螢幕左緣，往右推會被 Safari 當成「滑動回上一頁」而離開遊戲。遊玩中在操作區按下時取消系統手勢（按鈕和搖桿用的是 pointer 事件，不受影響） */
addEventListener('touchstart',e=>{if(typeof ui!=='undefined'&&ui===null&&started&&e.cancelable&&e.target.closest&&e.target.closest('#c,#stick,#stickzone'))e.preventDefault()},{passive:false})
