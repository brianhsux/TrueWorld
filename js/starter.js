'use strict';
/* 新手起步：生存模式一開始在畫面左側提示下一步該做什麼（砍樹 → 工作台 → 石鎬 → 熔爐 → 火把 → 鐵錠 → 睡覺）。
   進度直接看成就，不另外存檔；老玩家跳過的步驟不會回頭提示。魔導之路的提示出現時讓位給它。點一下可以收合 */
const STARTER=[['log','砍一棵樹','對著樹幹按住挖掘，取得原木'],
  ['table','做一張工作台','打開背包：原木 → 木板，四塊木板排成 2×2'],
  ['stonepick','做一把石鎬','先用木板和木棍做木鎬，挖三塊石頭再做石鎬'],
  ['furnace','做一座熔爐','在工作台用八塊鵝卵石圍成一圈'],
  ['torch','做幾支火把','煤炭或木炭加木棍；火把照亮的地方不會生怪'],
  ['iron','煉出鐵錠','往下挖找到鐵礦，放進熔爐加燃料'],
  ['sleep','在床上睡到天亮','三塊羊毛加三塊木板做床，晚上對著床右鍵']];
let stEl=null,stShown=-2;
function starterStep(){let last=-1;for(let i=0;i<STARTER.length;i++)if(achieved.has(STARTER[i][0]))last=i;return last+1}
addEventListener('load',()=>{setInterval(()=>{if(typeof started==='undefined'||!started)return;
  const i=starterStep(),q=document.getElementById('quest'),busy=q&&!q.hidden;
  const vis=survival()&&i<STARTER.length&&ui===null&&!busy&&!inNether(P.p.x)&&!inVoid(P.p.x);
  if(!stEl){if(!vis)return;stEl=document.createElement('div');stEl.id='starter';stEl.innerHTML='<b>🌱 起步</b><span></span><small></small>';
    if(localStorage.getItem('startermin')==='1')stEl.classList.add('min');
    stEl.onclick=()=>{localStorage.setItem('startermin',stEl.classList.toggle('min')?1:0)};document.body.appendChild(stEl)}
  stEl.hidden=!vis;if(!vis||stShown===i)return;
  if(stShown>=0&&i>stShown){stEl.classList.remove('pop');void stEl.offsetWidth;stEl.classList.add('pop')}
  stShown=i;const s=STARTER[i];stEl.children[1].textContent=(i+1)+'/'+STARTER.length+'　'+s[1];stEl.children[2].textContent=s[2]},1000)});
