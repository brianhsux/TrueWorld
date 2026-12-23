'use strict';
/* 遊戲手把（標準配置：Xbox、PlayStation、Switch Pro 等，電腦接線或手機藍牙都可以）。
   遊玩中：左搖桿走路（走 joy，所以騎馬、開船都能用）、右搖桿轉視角、A 跳、B 蹲或下降、X 背包、Y 地圖、LT 放／用、RT 挖／打、LB／RB 換物品。
   選單和背包：左搖桿移動游標、十字鍵跳到旁邊的按鈕、A 點、X 拿一半、右搖桿捲動、B 返回。
   換畫面時還按著的鍵要先放開才算數，免得按 A 進遊戲就跳一下 */
let padOn=false,padX=0,padY=0,padRun=false,padWas=[],padMute=new Set(),padUi='',padLoop=0,padLast=0,padNav=0,padSens=+(localStorage.getItem('padsens')||5),padInv=localStorage.getItem('padinv')==='1',padDrag=false;
const PADZ=.16,padAx=v=>{const a=Math.abs(v||0);return a<PADZ?0:Math.sign(v)*(a-PADZ)/(1-PADZ)};
const padCur=document.createElement('div');padCur.id='padcur';padCur.hidden=true;document.body.appendChild(padCur);
function padGet(){try{for(const p of navigator.getGamepads?navigator.getGamepads():[])if(p&&p.connected!==false&&p.buttons&&p.buttons.length>=12)return p}catch(e){}return null}
function padSet(on){if(padOn===on)return;padOn=on;document.body.classList.toggle('pad',on);if(on)audioOn();else{padCur.hidden=true;if(joy.id===null)joy.x=joy.y=0;keys.Space=keys.KeyC=false;padRun=false}}
const padRoot=()=>ui==='wmap'?$('#wmap'):[...document.querySelectorAll('.ov:not([hidden])')].pop()||null;
const PADSEL='button,.cell,.trow,.enop,input,select,textarea,summary,a[href],.go,[role=button]';
const padSee=e=>{if(e.disabled)return null;const r=e.getBoundingClientRect();return r.width>4&&r.height>4&&getComputedStyle(e).visibility!=='hidden'?r:null};
function padPlace(){padCur.style.transform=`translate(${padX}px,${padY}px)`;const el=document.elementFromPoint(padX,padY);if(el)el.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,clientX:padX,clientY:padY,pointerId:77,pointerType:'mouse'}));padCur.classList.toggle('hot',!!(el&&el.closest(PADSEL+',label')))}
function padGo(el){let r=el.getBoundingClientRect();if(r.top<8||r.bottom>innerHeight-8){el.scrollIntoView({block:'center'});r=el.getBoundingClientRect()}padX=r.left+r.width/2;padY=r.top+r.height/2;padPlace()}
/* 十字鍵：往那個方向找最近的按鈕，偏得越多扣越多分 */
function padJump(dx,dy){const root=padRoot();if(!root)return;const at=document.elementFromPoint(padX,padY);let best=null,bs=1e9;
  if(dx&&at&&at.matches('input[type=range]')){at.stepUp(dx);at.dispatchEvent(new Event('input',{bubbles:true}));at.dispatchEvent(new Event('change',{bubbles:true}));return}
  for(const e of root.querySelectorAll(PADSEL)){if(e===at||at&&e.contains(at))continue;const r=padSee(e);if(!r)continue;const x=r.left+r.width/2-padX,y=r.top+r.height/2-padY,a=x*dx+y*dy;if(a<6)continue;const s=a+Math.abs(x*dy)+Math.abs(y*dx)*1.5;if(s<bs){bs=s;best=e}}
  if(best){padGo(best);uiTick()}}
const uiTick=()=>{try{if(ac)tone(880,1100,.04,'sine',.03)}catch(e){}};
function padClick(btn){const el=document.elementFromPoint(padX,padY);if(!el)return;const o={bubbles:true,cancelable:true,clientX:padX,clientY:padY,button:btn,buttons:btn?2:1,pointerId:77,pointerType:'mouse',view:window};
  if(el.matches('select')&&!btn){el.selectedIndex=(el.selectedIndex+1)%el.options.length;el.dispatchEvent(new Event('change',{bubbles:true}));return}
  if(el.matches('input:not([type=checkbox]):not([type=range]),textarea')&&!btn){el.focus();return}
  el.dispatchEvent(new PointerEvent('pointerdown',o));el.dispatchEvent(new MouseEvent('mousedown',o));el.dispatchEvent(new PointerEvent('pointerup',{...o,buttons:0}));el.dispatchEvent(new MouseEvent('mouseup',{...o,buttons:0}));if(!btn)el.dispatchEvent(new MouseEvent('click',o));padCur.classList.remove('hit');void padCur.offsetWidth;padCur.classList.add('hit')}
function padBack(){if(ui==='menu'){if(started)padPlay();return}if(ui==='sign')closeSign();else if(ui==='name')closeNameTag(false);else if(ui==='wiki'){if(wkSel!=null)wkBack();else setUI(wkFrom)}else if(ui==='sns')setUI('menu');else if(ui==='coop')setUI(copLive&&started?null:'menu');else if(ui==='wl'||ui==='look'&&!started)setUI('menu');else if(ui==='piano'){if(!stopSong())setUI(null)}else if(ui==='photo')dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape'}));else if(ui!=='death'&&ui!=='tower'){padPlay()}}
/* 手把不能鎖定滑鼠：先改用拖曳視角，之後真的動到滑鼠再換回來 */
function padPlay(){if(!touchMode&&!dragMode&&!locked){dragMode=true;padDrag=true}setUI(null)}
/* 每一幀：讀手把。d 是這一幀的秒數 */
function padPoll(d){const g=padGet();if(!g){if(padOn)padSet(false);return}
  const B=g.buttons.map(b=>typeof b==='number'?b>.35:b.pressed||b.value>.35),A=[0,1,2,3].map(i=>padAx(g.axes[i]));
  if(!padOn){if(!B.some(Boolean)&&!A.some(v=>Math.abs(v)>.3))return;padSet(true);if(!localStorage.getItem('padtip')){localStorage.setItem('padtip','1');toast('手把已接上：RT 挖、LT 放、A 跳、X 背包')}}
  const key=String(ui);if(key!==padUi){padUi=key;padMute=new Set(B.map((v,i)=>v?i:-1));if(joy.id===null)joy.x=joy.y=0;padRun=false;
    if(ui!==null&&ui!=='photo'){const r=padRoot(),f=r&&(r.querySelector('.go:not([hidden]),.cell')||r.querySelector(PADSEL));if(f&&padSee(f))padGo(f);else{padX=innerWidth/2;padY=innerHeight/2;padPlace()}}}
  B.forEach((v,i)=>{if(!v)padMute.delete(i)});const dn=i=>B[i]&&!padMute.has(i),hit=i=>dn(i)&&!padWas[i],up=i=>!B[i]&&padWas[i];
  padCur.hidden=ui===null||ui==='photo';
  if(ui===null&&!dead){// 走路：搖桿推到底只是快走，按一下左搖桿才衝刺，直到放開
    if(joy.id===null){const l=Math.hypot(A[0],A[1]),k=l>1?1/l:1;if(hit(10))padRun=!padRun;if(l<.3)padRun=false;const m=padRun?1:.95;joy.x=A[0]*k*m;joy.y=A[1]*k*m;if(padRun&&l>.5){joy.x*=1/Math.max(l*k,.01);joy.y*=1/Math.max(l*k,.01)}}
    if(swOpen){if(Math.hypot(A[2],A[3])>.4){swV.x=A[2]*60;swV.y=A[3]*60;swAim(0,0)}}
    else{const s=(1.1+padSens*.42)*d*(spying()?.3:ecoOn()?.5:1),c=v=>v*(.35+.65*Math.abs(v));P.yaw-=c(A[2])*s;P.pitch=clamp(P.pitch-c(A[3])*s*.75*(padInv?-1:1),-1.55,1.55)}
    if(hit(0))keys.Space=true;if(up(0))keys.Space=false;
    const low=P.fly||P.onLift||P.riding&&(P.riding.balloon||P.riding.sub);if(hit(1)){if(low)keys.KeyC=true;else if(P.riding||P.drg)keys.ShiftLeft=true;else{keys.ShiftLeft=!keys.ShiftLeft;const b=$('#bsneak');b.classList.toggle('on',keys.ShiftLeft);toast(keys.ShiftLeft?'蹲下':'站起來')}}
    if(up(1)){keys.KeyC=false;if(P.riding||P.drg)keys.ShiftLeft=false}
    if(hit(7))breaking=true;if(up(7))breaking=false;
    if(hit(6)){useAction();if(ui===null){mouseHeld=2;holdT=.3}}if(up(6))mouseHeld=-1;
    if(ui===null){if(hit(4))pick(slot-1);if(hit(5))pick(slot+1);
      if(hit(12)){if(swGather().length)swOpenWheel();else if(!survival()){P.fly=!P.fly;P.v.y=0;toast(P.fly?'飛行模式：開':'飛行模式：關');touchUI()}else toast('身上沒有法杖')}if(up(12)&&swOpen)swClose(true);
      if(hit(13))dropSelected(false);if(hit(14))quickWp();if(hit(11)){if(survival()){keys.ShiftLeft=false;toggleMap()}else pickBlock()}
      if(hit(15)&&!survival()){P.fly=!P.fly;P.v.y=0;toast(P.fly?'飛行模式：開':'飛行模式：關');touchUI()}
      if(hit(2))openInv(2);else if(hit(3)||hit(8))openWorldMap();else if(hit(9))setUI('menu')}}
  else if(ui==='photo'){if(hit(0))dispatchEvent(new KeyboardEvent('keydown',{code:'F2',key:'F2'}));if(hit(1)||hit(9))padBack();const s=1.6*d;P.yaw-=A[2]*s;P.pitch=clamp(P.pitch-A[3]*s,-1.55,1.55)}
  else{const el=document.elementFromPoint(padX,padY),slow=el&&el.closest(PADSEL)?.5:1,v=820*d*slow;
    if(A[0]||A[1]){padX=clamp(padX+A[0]*Math.abs(A[0])**.5*v,2,innerWidth-3);padY=clamp(padY+A[1]*Math.abs(A[1])**.5*v,2,innerHeight-3);padPlace()}
    if(ui==='wmap'){if(A[2]||A[3]){wm.x+=A[2]*420*d/wm.zoom;wm.z+=A[3]*420*d/wm.zoom;drawWorldMap()}if(hit(6)||hit(4))wmZoom(1/1.5);if(hit(7)||hit(5))wmZoom(1.5)}
    else{if(A[3]&&el){let s=el;while(s&&!(s.scrollHeight>s.clientHeight+4&&/auto|scroll/.test(getComputedStyle(s).overflowY)))s=s.parentElement;if(s)s.scrollTop+=A[3]*900*d}
      if(ui==='menu'&&(hit(4)||hit(5))){const t=[...document.querySelectorAll('#mtabs button')],i=t.findIndex(b=>b.classList.contains('on'));if(t.length)t[(i+(hit(5)?1:-1)+t.length)%t.length].click()}}
    const D=[[12,0,-1],[13,0,1],[14,-1,0],[15,1,0]].find(q=>dn(q[0]));if(D){if(hit(D[0])){padJump(D[1],D[2]);padNav=.38}else if((padNav-=d)<=0){padJump(D[1],D[2]);padNav=.11}}
    if(hit(0))padClick(0);else if(hit(2))padClick(2);else if(hit(1))padBack();else if(hit(9)||hit(3)&&(ui==='wmap'))padBack()}
  padWas=B}
function padStart(){if(padLoop)return;padLast=performance.now();const f=n=>{padLoop=requestAnimationFrame(f);const d=Math.min(.05,(n-padLast)/1000);padLast=n;if(d>0)safe('gamepad',()=>padPoll(d))};padLoop=requestAnimationFrame(f)}
addEventListener('gamepadconnected',()=>{padStart();const c=$('#padset');if(c)c.hidden=false});
addEventListener('gamepaddisconnected',()=>{if(padGet())return;cancelAnimationFrame(padLoop);padLoop=0;const was=padOn;padSet(false);breaking=false;mouseHeld=-1;if(was&&ui===null&&started){setUI('menu');msg('手把斷線了，先幫你暫停。')}});
/* 真的動到滑鼠或螢幕，就把畫面還給它 */
addEventListener('mousemove',e=>{if(padOn&&e.isTrusted&&Math.abs(e.movementX)+Math.abs(e.movementY)>3)padSet(false)});
addEventListener('touchstart',()=>padSet(false),{passive:true,capture:true});
canvas.addEventListener('mousedown',e=>{if(padDrag&&e.isTrusted&&ui===null&&!touchMode){padDrag=false;dragMode=false;requestLock()}},true);
{const b=buzz;buzz=function(ms){if(!padOn)return b(ms);if(!hapOn)return;const t=Array.isArray(ms)?ms.reduce((a,v)=>a+v,0):ms;try{const v=padGet().vibrationActuator;if(v)v.playEffect('dual-rumble',{duration:Math.min(300,40+t),strongMagnitude:clamp(t/160,.1,.8),weakMagnitude:clamp(t/90,.15,.9)}).catch(()=>{})}catch(e){}}}
addEventListener('load',()=>{const an=$('#sens').closest('label'),l=document.createElement('div');l.id='padset';l.hidden=!padGet();l.innerHTML='<label>手把視角速度<input type="range" id="padsens" min="1" max="12"></label><label class="chk"><span>手把上下視角相反</span><input type="checkbox" id="padinv"></label>';an.after(l);if(!l.hidden)padStart();
  $('#padsens').value=padSens;$('#padsens').addEventListener('input',e=>{padSens=+e.target.value;localStorage.setItem('padsens',padSens)});$('#padinv').checked=padInv;$('#padinv').addEventListener('change',e=>{padInv=e.target.checked;localStorage.setItem('padinv',padInv?1:0)});
  // 手把按「開始遊玩」時不去鎖定滑鼠
  $('#play').addEventListener('click',()=>{if(padOn&&!touchMode&&!dragMode&&!locked){dragMode=true;padDrag=true}},true)});
