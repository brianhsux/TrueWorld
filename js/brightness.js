'use strict';
/* 夜晚與洞穴亮度：以前夜晚地形只有白天的 7%、洞穴最低只有 3%，手機上幾乎全黑。
   設定裡的滑桿（0～10，預設 7）控制夜晚與沒有光的地方的最低亮度；0 就是原本的全黑，適合想要挑戰的人。
   前三個夜晚天快黑時會提醒玩家怎麼照明 */
let bright=(()=>{const v=localStorage.getItem('bright');return v===null?7:clamp(+v||0,0,10)})();
const NIGHT0=new THREE.Color(0x0a1028),NIGHT1=new THREE.Color(0x31446f);
const nightDay=()=>.07+.09*bright,nightHemi=()=>.22+.045*bright;
function applyBright(){matO.uniforms.amb.value=.03+.022*bright;NIGHT.copy(NIGHT0).lerp(NIGHT1,bright*.06);NIGHTTINT.setRGB(.55+.02*bright,.65+.016*bright,1)}
applyBright();
let duskWas=true;
function tickDuskTip(){const dark=daylight<.4;if(dark===duskWas)return;duskWas=dark;
  if(!dark||!survival()||ui!==null||dead||inNether(P.p.x)||inVoid(P.p.x)||inMagic(P.p.x))return;
  const n=+(localStorage.getItem('dusktip')||0);if(n>=3)return;localStorage.setItem('dusktip',n+1);
  toast(['🌙 天黑了：手上拿著火把，周圍就會亮起來','🛏️ 天黑後可以睡床，直接跳到早上','⚙️ 還是太暗？設定裡可以調高「夜晚與洞穴亮度」'][n])}
addEventListener('load',()=>{const l=document.createElement('label');l.innerHTML='<span>夜晚與洞穴亮度 <output id="brv"></output></span><input type="range" id="bright" min="0" max="10">';
  document.querySelector('.set').prepend(l);const r=$('#bright'),o=$('#brv'),show=()=>{o.textContent=bright===0?'全黑':bright};r.value=bright;show();
  r.addEventListener('input',()=>{bright=+r.value;localStorage.setItem('bright',bright);applyBright();show()});duskWas=daylight<.4});
