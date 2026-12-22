'use strict';
/* 手機存檔提醒：世界只存在這台裝置的瀏覽器裡，iPhone 的 Safari 還可能清掉一陣子沒開的網站資料。
   iPhone 新玩家：開始前建議先加入主畫面（主畫面版和 Safari 的存檔是分開的，之後才加就要匯出再匯入）。
   玩了一陣子還沒備份的人：在選單提醒，按一下就備份。關掉之後隔一段時間才會再出現 */
const KS_DAY=864e5;
function ksKind(e){// e：{ios,home,played,min,backup,snooze,now}
  if(e.home||e.now<e.snooze)return null;
  if(!e.played)return e.ios?'home':null;
  return e.min>=(e.ios?20:60)&&e.now-e.backup>(e.ios?7:30)*KS_DAY?'backup':null}
addEventListener('load',()=>{let framed=true;try{framed=window.top!==window}catch(e){}if(framed)return;
  const num=k=>+localStorage.getItem(k)||0,ios=/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1&&!/Chrome\//.test(navigator.userAgent);
  const home=navigator.standalone===true||matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches;
  const box=document.createElement('div');box.id='keepsafe';box.hidden=true;$('#play').after(box);
  const show=()=>{const k=touchMode&&ksKind({ios,home,played:everPlayed||started,min:(ST.play||0)/60,backup:num('ksbackup'),snooze:num('kssnooze'),now:Date.now()});box.hidden=!k;if(!k)return;
    box.innerHTML=k==='home'?'<b>想長期玩？先加入主畫面</b><span>按瀏覽器的「分享」，選「加入主畫面」，再從主畫面打開。Safari 可能會清掉一陣子沒開的網站資料，主畫面版比較不會。</span><p><button type="button" class="btn2" data-k="later">知道了</button></p>'
      :'<b>備份你的世界</b><span>'+(ios?'進度只存在這支手機的瀏覽器裡，一陣子沒開可能會被清掉。':'進度只存在這支手機的瀏覽器裡，清除瀏覽資料就會不見。')+'</span><p><button type="button" class="btn2 yes" data-k="backup">備份存檔</button><button type="button" class="btn2" data-k="later">晚點再說</button></p>'};
  box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.k==='backup')$('#bkexp').click();else{localStorage.setItem('kssnooze',Date.now()+(everPlayed||started?5:1)*KS_DAY);show()}});
  const ex=$('#bkexp');if(ex)ex.addEventListener('click',()=>{localStorage.setItem('ksbackup',Date.now());setTimeout(show,0)});
  const s=setUI;setUI=function(n){const r=s.apply(this,arguments);if(n==='menu')show();return r};const t=enableTouch;enableTouch=function(){t();show()};show()});
