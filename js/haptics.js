'use strict';
/* 手機震動回饋：受傷、挖掉方塊、重擊停頓、元素反應時短震一下（只在觸控裝置、且瀏覽器支援 navigator.vibrate 時生效；
   iPhone Safari 不支援震動，會自動略過）。設定裡可以關閉 */
let hapOn=localStorage.getItem('haptics')!=='0',hapLast=0;
function buzz(ms){if(!hapOn||!document.body.classList.contains('touch')||!navigator.vibrate||(navigator.userActivation&&!navigator.userActivation.hasBeenActive))return;const t=performance.now();if(t-hapLast<60)return;hapLast=t;try{navigator.vibrate(ms)}catch(_){}}
addEventListener('load',()=>{
  const od=damage;damage=function(n,why,...r){const h=P.hp;const v=od(n,why,...r);if(P.hp<h)buzz(n>=6?[40,30,60]:30);return v};
  const ob=breakBlock;breakBlock=function(h,...r){const v=ob(h,...r);buzz(12);return v};
  const oh=hitStop;hitStop=function(s){buzz(Math.round(20+s*200));return oh(s)};
  // 設定勾選框：只在觸控裝置顯示
  const anchor=$('#lensfxchk')&&$('#lensfxchk').closest('label');if(anchor){const l=document.createElement('label');l.className='chk';l.id='hapline';
    l.innerHTML='<span>震動回饋（手機）</span><input type="checkbox" id="hapchk">';anchor.after(l);const c=$('#hapchk');c.checked=hapOn;
    c.addEventListener('change',e=>{hapOn=e.target.checked;localStorage.setItem('haptics',hapOn?1:0);if(hapOn)buzz(30)})}
  // 自動跳躍開關（桌面與手機都顯示）
  if(anchor){const l=document.createElement('label');l.className='chk';l.innerHTML='<span>自動跳躍（走到一格高的方塊前自動跳上去）</span><input type="checkbox" id="ajchk">';anchor.after(l);
    const c=$('#ajchk');c.checked=autoJumpOn();c.addEventListener('change',e=>localStorage.setItem('autojump',e.target.checked?1:0));
    addEventListener('touchstart',()=>{if(localStorage.getItem('autojump')===null)c.checked=true},{once:true,passive:true})}});
