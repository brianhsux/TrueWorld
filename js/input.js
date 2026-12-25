'use strict';
/* 介面切換、滑鼠鎖定、鍵盤、滑鼠與觸控 */
let started=false,locked=false,dragMode=false,everLocked=false,lockedAt=0,fails=0,touchMode=false,lastTouch=0,mineMode=0;
let mouseHeld=-1,holdT=0,drag=null,holdMsg=0;
const looks=new Map();
function msg(t){$('#status').textContent=t;holdMsg=performance.now()+2500}

function setUI(next){
  const prev=ui;
  if(prev==='inv'&&next!=='inv')closeInv();
  ui=next;
  $('#menu').hidden=next!=='menu';$('#inv').hidden=next!=='inv';$('#death').hidden=next!=='death';$('#signbox').hidden=next!=='sign';$('#wmap').hidden=next!=='wmap';$('#win').hidden=next!=='win';$('#thmbox').hidden=next!=='thm';$('#namebox').hidden=next!=='name';$('#letterbox').hidden=next!=='letter';$('#cookbox').hidden=next!=='cook';$('#pianobox').hidden=next!=='piano';$('#towerbox').hidden=next!=='tower';$('#bpbox').hidden=next!=='bp';$('#xpbox').hidden=next!=='xp';$('#townbox').hidden=next!=='town';$('#lookbox').hidden=next!=='look';$('#musbox').hidden=next!=='mus';$('#pntbox').hidden=next!=='paint';$('#acbox').hidden=next!=='ac';$('#drgbox').hidden=next!=='drg';$('#arnbox').hidden=next!=='arn';$('#stlbox').hidden=next!=='stl';$('#diabox').hidden=next!=='dia';$('#depbox').hidden=next!=='dep';$('#bntbox').hidden=next!=='bnt';$('#wlbox').hidden=next!=='wl';$('#wikibox').hidden=next!=='wiki';$('#edbox').hidden=next!=='ed';$('#matebox').hidden=next!=='mate';$('#coopbox').hidden=next!=='coop';$('#tdbox').hidden=next!=='td';$('#snsbox').hidden=next!=='sns';$('#trnbox').hidden=next!=='trn';$('#aqubox').hidden=next!=='aqu';$('#bgmbox').hidden=next!=='bgm';$('#ecobox').hidden=next!=='eco';$('#rdobox').hidden=next!=='rdo';$('#cnnbox').hidden=next!=='cnn';$('#cstbox').hidden=next!=='cst';$('#kypbox').hidden=next!=='kyp';$('#fwkbox').hidden=next!=='fwk';$('#arcbox').hidden=next!=='arc';$('#gshbox').hidden=next!=='gsh';$('#pzabox').hidden=next!=='pza';$('#dinbox').hidden=next!=='din';$('#jigbox').hidden=next!=='jig';$('#aucbox').hidden=next!=='auc';$('#detbox').hidden=next!=='det';$('#botbox').hidden=next!=='bot';$('#blvbox').hidden=next!=='blv';$('#gfsbox').hidden=next!=='gfs';$('#nskbox').hidden=next!=='nsk';$('#gbhbox').hidden=next!=='gbh';$('#pssbox').hidden=next!=='pss';$('#clwbox').hidden=next!=='clw';$('#tcpbox').hidden=next!=='tcp';$('#wvnbox').hidden=next!=='wvn';
  document.body.classList.toggle('playing',next===null);
  if(next!==null){
    for(const k in keys)keys[k]=false;breaking=false;mouseHeld=-1;drag=null;looks.clear();digId=null;joyReset();stopMining();
    if(locked)document.exitPointerLock();
    if(next==='menu'){$('#play').textContent=started?'繼續遊玩':'開始遊玩';syncModeButtons();renderStats();renderWps()}
    save()}
  else{
    started=true;
    if(!dragMode&&!touchMode&&!locked)requestLock();
    canvas.focus();if(touchMode)touchUI()}}
function requestLock(){
  try{const r=canvas.requestPointerLock();if(r&&r.catch)r.catch(()=>lockFail())}catch(e){lockFail();return}
  setTimeout(()=>{if(!locked&&!dragMode&&ui===null){dragMode=true;toast('改用拖曳視角：拖曳轉視角，按住挖掘，右鍵放置')}},1200)}
function lockFail(){
  if(locked||dragMode)return;
  if(everLocked&&++fails<2){setUI('menu');msg('瀏覽器還沒準備好鎖定滑鼠，請稍等一秒再按一次。')}
  else{dragMode=true;if(ui===null)toast('改用拖曳視角：拖曳轉視角，按住挖掘，右鍵放置')}}
document.addEventListener('pointerlockerror',lockFail);
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===canvas;
  if(locked){everLocked=true;fails=0;lockedAt=performance.now();if(ui==='menu')setUI(null)}
  else if(ui===null&&!dragMode){if(performance.now()-lockedAt<1500){dragMode=true;toast('滑鼠鎖定被中斷，已改用拖曳視角')}else setUI('menu')}});

$('#play').addEventListener('click',()=>{audioOn();if(touchMode){dragMode=true;setUI(null);touchIntro();return}setUI(null)});
$('#playdrag').addEventListener('click',()=>{audioOn();dragMode=true;setUI(null);toast('拖曳轉視角，按住挖掘，右鍵放置')});
$('#respawn').addEventListener('click',()=>{audioOn();respawn();setUI(null)});
function syncModeButtons(){for(const b of document.querySelectorAll('.mode'))b.classList.toggle('on',b.dataset.mode===mode)}
for(const b of document.querySelectorAll('.mode'))b.addEventListener('click',()=>{
  mode=b.dataset.mode;if(survival())P.fly=false;syncModeButtons();statsKey='';dirtySave=true;
  msg(survival()?'已切換到生存模式：要收集材料、會受傷，也會餓。':'已切換到創造模式：方塊無限、不會受傷，可以飛行。')});

/* ---------- 鍵盤 ---------- */
addEventListener('keydown',e=>{
  if(ui==='inv'){if(e.code==='KeyE'||e.code==='Escape'){e.preventDefault();setUI(e.code==='KeyE'?null:'menu')}return}
  if(ui==='wmap'){if(['Escape','KeyJ','KeyM'].includes(e.code)){e.preventDefault();setUI(null)}return}
  if(ui==='menu'){if(e.code==='Escape'&&started&&(dragMode||touchMode))setUI(null);return}
  if(ui==='tower'){const i=['Digit1','Digit2','Digit3'].indexOf(e.code);if(i>=0&&tower&&tower.opts[i])towerPick(tower.opts[i]);if(['Escape','KeyE'].includes(e.code))e.preventDefault();return}
  if(ui==='piano'){e.preventDefault();if(e.code==='Escape'){if(!stopSong())setUI(null)}else{const i=PKEYS.indexOf(e.code);if(i>=0&&!e.repeat)pianoNote(i)}return}
  if(ui==='cook'||ui==='bp'||ui==='xp'||ui==='town'||ui==='mus'||ui==='paint'||ui==='ac'||ui==='drg'||ui==='arn'||ui==='thm'||ui==='stl'||ui==='dia'||ui==='dep'||ui==='bnt'||ui==='coop'||ui==='td'||ui==='sns'||ui==='trn'||ui==='aqu'||ui==='bgm'||ui==='eco'||ui==='rdo'||ui==='cnn'||ui==='cst'||ui==='fwk'||ui==='gsh'||ui==='pza'||ui==='din'||ui==='jig'||ui==='auc'||ui==='det'||ui==='bot'||ui==='blv'||ui==='gfs'||ui==='nsk'||ui==='gbh'||ui==='pss'||ui==='clw'||ui==='tcp'||ui==='wvn'||ui==='kyp'||ui==='ed'||ui==='mate'||ui==='wiki'||ui==='wl'||ui==='look'){if(['Escape','KeyE'].includes(e.code)){e.preventDefault();if(ui==='wiki'&&wkSel!=null)wkBack();else setUI(ui==='sns'?'menu':ui==='wiki'?wkFrom:ui==='coop'?(copLive&&started?null:'menu'):ui==='wl'||ui==='look'&&!started?'menu':null)}return}
  if(ui==='arc'){arcDown(e);return}
  if(ui==='letter'){if(['Escape','Enter','Space','KeyE'].includes(e.code)){e.preventDefault();setUI(null)}return}
  if(ui)return;
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','F3','Tab'].includes(e.code))e.preventDefault();
  keys[e.code]=true;if(e.repeat)return;
  if(e.code.startsWith('Digit')&&e.code!=='Digit0')pick(+e.code.slice(5)-1);
  else if(e.code==='KeyE')openInv(2);
  else if(e.code==='KeyQ')dropSelected(e.ctrlKey||e.metaKey);
  else if(e.code==='KeyF'){if(survival())toast('生存模式不能飛行');else{P.fly=!P.fly;P.v.y=0;toast(P.fly?'飛行模式：開':'飛行模式：關')}}
  else if(e.code==='KeyM')toggleMap();
  else if(e.code==='KeyN')quickWp();
  else if(e.code==='KeyJ')openWorldMap();
  else if(e.code==='KeyT'){fast=!fast;toast(fast?'時間加速 ×30':'時間恢復正常')}
  else if(e.code==='F3'||e.code==='Backquote'){const i=$('#info');i.style.display=i.style.display==='block'?'none':'block'}
  else if(e.code==='Escape'&&!locked)setUI('menu')});
addEventListener('keyup',e=>{keys[e.code]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;mouseHeld=-1;looks.clear();digId=null;joyReset();breaking=false});

/* ---------- 滑鼠 ---------- */
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('mousedown',e=>{
  if(ui!==null||performance.now()-lastTouch<1000)return;e.preventDefault();audioOn();
  if(dragMode&&!locked){drag={x:e.clientX,y:e.clientY,moved:false,btn:e.button};if(e.button===0)breaking=true;return}
  if(e.button===0)breaking=true;
  else if(e.button===2){useAction();mouseHeld=2;holdT=.3}
  else if(e.button===1)pickBlock()});
addEventListener('mouseup',e=>{
  if(e.button===0)breaking=false;mouseHeld=-1;
  if(performance.now()-lastTouch<1000){drag=null;return}
  if(drag){if(!drag.moved&&ui===null){if(drag.btn===2)useAction();else if(drag.btn===1)pickBlock()}drag=null}});
addEventListener('mousemove',e=>{
  if(ui!==null)return;
  if(locked){const k=sens*(spying()?.25:ecoOn()?.45:1);P.yaw-=e.movementX*k;P.pitch-=e.movementY*k}
  else if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>4){drag.moved=true;breaking=false}
    if(drag.moved){P.yaw-=dx*sens*1.5;P.pitch-=dy*sens*1.5;drag.x=e.clientX;drag.y=e.clientY}}
  P.pitch=clamp(P.pitch,-1.55,1.55)});
addEventListener('wheel',e=>{if(ui!==null)return;e.preventDefault();pick(slot+(e.deltaY>0?1:-1))},{passive:false});

/* ---------- 觸控 ---------- */
let savedR=false;
function enableTouch(){if(touchMode)return;touchMode=true;document.body.classList.add('touch');$('#touchnote').hidden=false;
  applyGfx();
  touchUI();if(!savedR){R=Math.min(R,6);$('#rd').value=R;$('#rdv').textContent=R}}
addEventListener('touchstart',()=>{lastTouch=performance.now();enableTouch()},{passive:true,capture:true});
addEventListener('touchend',()=>{lastTouch=performance.now()},{passive:true,capture:true});
document.addEventListener('gesturestart',e=>e.preventDefault());
const stick=$('#stick'),knob=$('#knob'),stickZone=$('#stickzone');
function joyMove(e){const r0=48*touchScale;let dx=e.clientX-joy.cx,dy=e.clientY-joy.cy;const l=Math.hypot(dx,dy);if(l>r0){dx*=r0/l;dy*=r0/l}
  // 中心留一點死區，手指放著不動時不會慢慢漂移
  const live=l>6;joy.x=live?dx/r0:0;joy.y=live?dy/r0:0;knob.style.transform=`translate(${dx/touchScale}px,${dy/touchScale}px)`;
  const run=l>=r0*.96&&dy<-r0*.3;if(run!==stick.classList.contains('run')){stick.classList.toggle('run',run);if(run)buzz(8)}}
function joyReset(){joy.id=null;joy.x=joy.y=0;knob.style.transform=stick.style.transform='';stick.classList.remove('run')}
/* 搖桿：按在圓圈裡照舊；按在圓圈外、左下角的範圍內，搖桿會移到手指底下。輕點一下不算搖桿，當成點畫面 */
let joyTap=null;
/* 手指真正碰到螢幕的時間。畫面卡頓時事件會晚一點才輪到處理，用 performance.now() 會把快速的一點誤判成長按 */
const touchAt=e=>{const n=performance.now();return e.timeStamp>0&&e.timeStamp<=n+1&&n-e.timeStamp<5000?e.timeStamp:n};
function joyDown(e){if(e.pointerType==='mouse'&&e.button||joy.id!==null)return;e.preventDefault();joy.id=e.pointerId;try{e.currentTarget.setPointerCapture(e.pointerId)}catch(_){}
  const r=stick.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,far=Math.hypot(e.clientX-x,e.clientY-y)>r.width/2;
  joyTap=far?{x:e.clientX,y:e.clientY,t:touchAt(e)}:null;
  joy.cx=far?e.clientX:x;joy.cy=far?e.clientY:y;if(far)stick.style.transform=`translate(${(e.clientX-x)/touchScale}px,${(e.clientY-y)/touchScale}px)`;joyMove(e)}
const joyDrag=e=>{if(e.pointerId!==joy.id)return;if(joyTap&&Math.hypot(e.clientX-joyTap.x,e.clientY-joyTap.y)>10)joyTap=null;joyMove(e)};
const joyEnd=e=>{if(e.pointerId!==joy.id)return;const tap=joyTap&&e.type==='pointerup'&&touchAt(e)-joyTap.t<200;joyTap=null;joyReset();if(tap&&ui===null&&(smartTouch||mineMode))tapAt(e.clientX,e.clientY)};
for(const el of [stick,stickZone]){el.addEventListener('pointerdown',joyDown);el.addEventListener('pointermove',joyDrag);el.addEventListener('pointerup',joyEnd);el.addEventListener('pointercancel',joyEnd)}
function holdBtn(el,code){el.addEventListener('pointerdown',e=>{e.preventDefault();keys[code]=true;el.classList.add('on')});
  const up=()=>{keys[code]=false;el.classList.remove('on')};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('pointerleave',up)}
holdBtn($('#bjump'),'Space');holdBtn($('#bdown'),'KeyC');
$('#bsneak').addEventListener('pointerdown',e=>{e.preventDefault();keys.ShiftLeft=!keys.ShiftLeft;$('#bsneak').classList.toggle('on',keys.ShiftLeft);toast(keys.ShiftLeft?'蹲下':'站起來')});
// 丟東西：點一下丟一個，按住 0.45 秒丟整組
{const b=$('#bdrop');let t=0,id=null;const stop=()=>{clearTimeout(t);id=null;b.classList.remove('on')};
  b.addEventListener('pointerdown',e=>{e.preventDefault();if(id!==null)return;id=e.pointerId;b.classList.add('on');t=setTimeout(()=>{stop();if(ui===null){dropSelected(true);buzz(20)}},450)});
  b.addEventListener('pointerup',e=>{if(e.pointerId!==id)return;stop();if(ui===null)dropSelected(false)});b.addEventListener('pointercancel',e=>{if(e.pointerId===id)stop()})}
function touchUI(){const bm=$('#bmode');if(smartTouch){mineMode=0;bm.title='按住挖掘、攻擊';bm.setAttribute('aria-label',bm.title);bm.classList.remove('on')}else{bm.textContent=mineMode?'放':'挖';bm.setAttribute('aria-label',mineMode?'放置模式':'挖掘模式');bm.title=bm.getAttribute('aria-label');bm.classList.toggle('on',!!mineMode)}
  $('#bfly').hidden=survival();$('#bfly').classList.toggle('on',P.fly);$('#bdown').hidden=!(P.fly||P.riding&&(P.riding.balloon||P.riding.sub))}
$('#bfly').addEventListener('pointerdown',e=>{e.preventDefault();if(survival())return;P.fly=!P.fly;P.v.y=0;toast(P.fly?'飛行模式：開':'飛行模式：關');touchUI()});
$('#bmode').addEventListener('pointerdown',e=>{e.preventDefault();if(smartTouch){digDown(e);return}mineMode^=1;touchUI();toast(mineMode?'點一下：放置、使用、吃東西':'按住畫面：挖掘')});
$('#bmenu').addEventListener('pointerdown',e=>{e.preventDefault();setUI('menu')});
$('#binv').addEventListener('pointerdown',e=>{e.preventDefault();openInv(2)});
for(const el of document.querySelectorAll('.tb'))el.addEventListener('contextmenu',e=>e.preventDefault());
bar.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;const sl=e.target.closest('.slot');if(!sl)return;e.preventDefault();barDown(e);pick([...bar.children].indexOf(sl))});
/* 畫面觸控：
   智慧操作（預設）：點一下＝放置／使用／攻擊，按住＝挖掘（拿法杖、弓這類道具時是連續使用），按住之後仍可滑動轉視角。
   傳統操作：用「挖／放」按鈕切換模式 */
const HOLD_MS=230;
function syncDig(){breaking=digId!==null||[...looks.values()].some(L=>L.dig)}
function turnBy(dx,dy){const ts=sens*2.4*(spying()?.35:ecoOn()?.5:1);P.yaw-=dx*ts;P.pitch=clamp(P.pitch-dy*ts,-1.55,1.55)}
canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||ui!==null)return;e.preventDefault();audioOn();try{canvas.setPointerCapture(e.pointerId)}catch(_){}
  looks.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,t:touchAt(e),held:0,moved:false,next:0,dig:!smartTouch&&!mineMode&&!looks.size});syncDig()});
canvas.addEventListener('pointermove',e=>{const L=looks.get(e.pointerId);if(!L)return;const dx=e.clientX-L.x,dy=e.clientY-L.y;L.x=e.clientX;L.y=e.clientY;
  if(Math.hypot(e.clientX-L.sx,e.clientY-L.sy)>12&&!L.moved){L.moved=true;if(!smartTouch&&L.dig){L.dig=false;syncDig()}}
  turnBy(dx,dy)});
canvas.addEventListener('pointerup',e=>{const L=looks.get(e.pointerId);if(!L)return;looks.delete(e.pointerId);syncDig();
  if(ui!==null||L.moved||L.next||L.dig)return;const t=touchAt(e)-L.t;
  if(smartTouch?t<HOLD_MS+60:mineMode&&t<350)tapAt(e.clientX,e.clientY)});
canvas.addEventListener('pointercancel',e=>{looks.delete(e.pointerId);syncDig()});
/* 按住多久是逐幀累計的，每幀最多算 60 毫秒：畫面卡一大下時，不會把還沒處理到放開的一點當成長按 */
let tickAt=0;
function touchTick(){const now=performance.now(),step=Math.min(60,now-tickAt);tickAt=now;if(!looks.size||ui!==null)return;
  for(const L of looks.values()){if(L.dig)continue;L.held+=Math.min(step,now-L.t);
    if(smartTouch){if(L.next?now>=L.next:!L.moved&&L.held>=HOLD_MS){if(holdUses()){useAction();L.next=now+300}else if(!L.next){L.dig=true;buzz(6);syncDig()}}}
    else if(mineMode&&!L.moved&&L.held>380&&now>=L.next){useAction();L.next=now+300}}}

/* ---------- 設定 ---------- */
$('#rd').addEventListener('input',e=>{R=+e.target.value;$('#rdv').textContent=R;dirtySave=true});
$('#sens').addEventListener('input',e=>{sens=e.target.value*.0004;dirtySave=true});
let confirmNW=0;
$('#newworld').addEventListener('click',async e=>{
  if(!wlOK()&&Date.now()-confirmNW>3000){confirmNW=Date.now();e.target.textContent='再按一次確認';setTimeout(()=>e.target.textContent='建立新世界',3000);
    msg('建立新世界會清除目前世界的所有建造與背包。');return}
  confirmNW=0;e.target.textContent='建立新世界';
  const v=$('#seed').value.trim();let s=/^\d+$/.test(v)?+v:0;if(!s){for(const ch of v)s=Math.imul(s^ch.charCodeAt(0),16777619);if(!v)s=Math.random()*4294967295}
  // 原本的世界會收進「我的世界」；不能用資料庫的瀏覽器才會直接取代（見 worlds.js）
  if(!wlOK())newWorld(s>>>0);else if(!await wlCreate(s,wtNext))return;setUI('menu');msg('新世界已建立。');const sc=document.querySelector('#menu .board');if(sc)sc.scrollTop=0});
