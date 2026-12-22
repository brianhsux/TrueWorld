'use strict';
/* 觸控按鈕自訂：大小、透明度、左手模式（搖桿在右、按鈕在左）。設定存在這台裝置
   右手那組按鈕放進 #tcr，以跳躍鍵那一角為中心整組縮放；左手模式整組左右鏡射 */
let tcSize=clamp(+(localStorage.getItem('tcsize')||1)||1,.8,1.4),tcOp=clamp(+(localStorage.getItem('tcop')||1)||1,.35,1),lefty=localStorage.getItem('lefty')==='1',touchScale=1;
/* 小螢幕放太大會疊在一起，所以依螢幕尺寸限制上限 */
function tcMax(){const W=innerWidth,H=innerHeight;return W<H?clamp((W-44)/270,1,1.4):H<=440?1.1:1.4}
function tcApply(){touchScale=Math.min(tcSize,tcMax());const s=document.body.style;s.setProperty('--ts',touchScale);s.setProperty('--tco',tcOp);document.body.classList.toggle('lefty',lefty)}
function tcSet(o){if('size'in o){tcSize=o.size;localStorage.setItem('tcsize',tcSize)}if('op'in o){tcOp=o.op;localStorage.setItem('tcop',tcOp)}if('lefty'in o){lefty=o.lefty;localStorage.setItem('lefty',lefty?1:0)}joyReset();tcApply()}
addEventListener('resize',tcApply);
addEventListener('load',()=>{const g=document.createElement('div');g.id='tcr';const tc=$('#tc');for(const b of [...tc.querySelectorAll('.tb:not(.small)')])g.append(b);tc.append(g);tcApply();
  const a=$('#smartline')||$('#hapline');if(!a)return;let t=0;
  // 調整時選單變淡，直接看到按鈕的樣子
  const peek=()=>{document.body.classList.add('ctlprev');clearTimeout(t);t=setTimeout(()=>document.body.classList.remove('ctlprev'),1300)};
  const add=(html,ev,f)=>{const l=document.createElement('label');l.className='tcline'+(ev==='change'?' chk':'');l.innerHTML=html;a.before(l);const i=l.querySelector('input');i.addEventListener(ev,()=>{f(i);peek()});return i};
  add('<span>觸控按鈕大小</span><input type="range" id="tcsize" min="80" max="140" step="5">','input',i=>tcSet({size:i.value/100})).value=tcSize*100;
  add('<span>觸控按鈕濃淡</span><input type="range" id="tcop" min="35" max="100" step="5">','input',i=>tcSet({op:i.value/100})).value=tcOp*100;
  {const l=document.createElement('label');l.className='chk';l.id='xyline';l.innerHTML='<span>小地圖下方顯示座標</span><input type="checkbox" id="xychk">';a.before(l);const i=l.querySelector('input'),f=()=>document.body.classList.toggle('showxy',i.checked);
    i.checked=localStorage.getItem('showxy')==='1';f();i.addEventListener('change',()=>{localStorage.setItem('showxy',i.checked?1:0);f()})}
  add('<span>左手模式（搖桿放右邊）</span><input type="checkbox" id="leftychk">','change',i=>tcSet({lefty:i.checked})).checked=lefty});
