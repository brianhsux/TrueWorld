'use strict';
/* 觸控用語：遊戲文字原本是寫給鍵盤滑鼠的，觸控裝置上換成對應的手勢和按鈕名稱 */
const TOUCH_WORDS=[[/按住左鍵噴火/g,'按住攻擊鈕噴火'],[/再按 G 下來/g,'點蹲下鈕下來'],[/按 G 打開龍/g,'長按蹲下鈕打開龍'],[/按住右鍵（手機長按）/g,'長按畫面'],[/按住右鍵/g,'長按畫面'],[/再按一次右鍵/g,'再點一下'],[/按右鍵/g,'點一下'],[/右鍵或開啟/g,'開啟'],[/右鍵/g,'點一下'],
  [/蹲下（Shift[^）]*）/g,'按蹲下鈕'],[/按 Shift（蹲下）/g,'按蹲下鈕'],[/按住 Shift 蹲下/g,'蹲下'],[/按 Shift /g,'按蹲下鈕'],[/按 R 或蹲下/g,'蹲下'],[/蹲下並按 G /g,'長按蹲下鈕'],
  [/（按 Q 丟出手上的物品）/g,'（用右上角的丟東西按鈕）'],[/（或按 J）/g,''],[/，電腦按 B 也能切換/g,''],[/按 N（手機點小地圖旁的路標鈕）/g,'點小地圖旁的路標鈕'],[/輸入名字按 Enter/g,'輸入名字'],[/跳躍鍵和 C 鍵/g,'跳躍鈕和下降鈕'],[/空白鍵|跳躍鍵/g,'跳躍鈕'],[/移動滑鼠/g,'滑動']];
function touchText(s){if(!touchMode||typeof s!=='string')return s;for(const[a,b]of TOUCH_WORDS)s=s.replace(a,b);return s}
{let done=false;const sweep=()=>{if(done||!touchMode)return;done=true;
    for(const el of document.querySelectorAll('.guide,#wplist,.set')){const w=document.createTreeWalker(el,4);for(let n;n=w.nextNode();){const t=touchText(n.data);if(t!==n.data)n.data=t}}
    {const T={table:'打開背包，先點「木板」，再點「工作台」',stonepick:'先做木鎬，挖三塊石頭，再到工作台做石鎬',furnace:'到工作台，用八塊鵝卵石做'};for(const s of STARTER)s[2]=T[s[0]]||touchText(s[2])}for(const q of QUESTS)q[2]=touchText(q[2]);for(const a of ACHV)a[2]=touchText(a[2]);renderAchv()};
  addEventListener('load',()=>{const e=enableTouch;enableTouch=function(){e();sweep()};sweep();
    const t=toast;toast=function(s,...a){return t(touchText(s),...a)}})}

/* 龍的面板：鍵盤是 G，手機長按蹲下鈕 */
{const b=$('#bsneak');let t=0;b.addEventListener('pointerdown',()=>{clearTimeout(t);t=setTimeout(()=>{if(ui!==null||!drk())return;keys.ShiftLeft=false;b.classList.remove('on');if(!P.drg)drgOpen();buzz(20)},550)});
  for(const k of['pointerup','pointercancel'])b.addEventListener(k,()=>clearTimeout(t))}

/* 第一次玩的觸控教學：做到了才進下一步，隨時可以略過。教學時先收起用不到的按鈕和提示卡 */
const COACH=[['拖動搖桿，走走看','往前推到底會衝刺','stick'],['手指在畫面上滑動，看看四周','','look'],['對準地面或樹幹，長按不放','裂痕布滿之後，方塊就會掉下來','hold'],['點一下，把方塊放回去','要換別的方塊，就點下面的快捷欄','tap'],['打開背包看看','木頭做成木板，再做出工作台','bag']];
let coachI=-1,coachEl=null,coachB=null;
function coachBase(){coachB={x:P.p.x,z:P.p.z,yaw:P.yaw,pitch:P.pitch,turn:0,mined:ST.mined,placed:ST.placed}}
function coachShow(i){coachI=i;coachBase();const[c,s,k]=COACH[i];document.body.dataset.coach=k;coachEl.querySelector('b').textContent=c;coachEl.querySelector('small').textContent=s;coachEl.querySelectorAll('i').forEach((d,j)=>d.className=j<i?'done':j===i?'on':'')}
function coachStart(force){if(!touchMode||coachI>=0||!force&&(everPlayed||localStorage.getItem('coach')==='1'))return false;
  if(!coachEl){coachEl=document.createElement('div');coachEl.id='coach';coachEl.setAttribute('role','status');coachEl.innerHTML='<p>'+COACH.map(()=>'<i></i>').join('')+'</p><b></b><small></small><button type="button">略過</button>';document.body.appendChild(coachEl);
    const h=document.createElement('div');h.id='coachhand';document.body.appendChild(h);coachEl.querySelector('button').addEventListener('click',()=>coachEnd(false))}
  document.body.classList.add('coaching');coachShow(0);return true}
function coachEnd(ok){coachI=-1;localStorage.setItem('coach','1');document.body.classList.remove('coaching');delete document.body.dataset.coach;if(ok)setTimeout(()=>toast('學會了！先去砍一棵樹吧',true),600)}
function coachStep(){if(coachI<0||dead)return;const b=coachB,k=COACH[coachI][2];b.turn+=Math.abs(P.yaw-b.yaw)+Math.abs(P.pitch-b.pitch);b.yaw=P.yaw;b.pitch=P.pitch;
  const ok=k==='stick'?Math.hypot(P.p.x-b.x,P.p.z-b.z)>2:k==='look'?b.turn>.6:k==='hold'?ST.mined>b.mined:k==='tap'?ST.placed>b.placed:ui==='inv';
  if(!ok)return;buzz(15);snd('pop');if(coachI+1<COACH.length)coachShow(coachI+1);else coachEnd(true)}
setInterval(coachStep,150);
{const b=document.createElement('button');b.type='button';b.id='coachagain';b.className='btn2';b.textContent='重新看一次操作教學';$('#touchnote').append(b);b.addEventListener('click',()=>{if(coachI<0)coachStart(true);setUI(null)})}
