'use strict';
/* 守護法杖：張開一層魔法護盾，吸收最多 10 點傷害（每強化一級 +5），持續 30 秒。
   第一人稱看到的是畫面邊緣的藍色光暈和腳邊環繞的光點；護盾吸收傷害時會閃光，耗盡時碎裂 */
let wardEl=null,wardA=0;
function wardDiv(){if(!wardEl){wardEl=document.createElement('div');wardEl.id='ward';document.body.appendChild(wardEl)}return wardEl}
function castWard(L){P.ward=10+5*(L||0);P.wardT=30;wardDiv().style.opacity=.9;glowBurst(P.p.x,P.p.y+.2,P.p.z,0x80d0ff,16,1.6);snd('levelup');achieve('ward');toast('🛡️ 魔法護盾（可吸收 '+P.ward+' 點傷害）')}
function wardAbsorb(n){if(!(P.ward>0))return n;const a=Math.min(P.ward,n);P.ward-=a;ST.warded=(ST.warded||0)+a;if(ST.warded>=50)achieve('ward50');
  wardDiv().style.opacity=1;wardEl.classList.add('flash');setTimeout(()=>wardEl.classList.remove('flash'),150);snd('break');
  if(P.ward<=0){P.ward=0;wardEl.style.opacity=0;toast('護盾碎裂了！');for(let i=0;i<3;i++)glowBurst(P.p.x,P.p.y+.2+i*.3,P.p.z,0x80d0ff,10,2)}return n-a}
function tickWard(dt){if(!(P.ward>0)){if(wardEl&&wardEl.style.opacity!=='0')wardEl.style.opacity=0;return}P.wardT-=dt;if(P.wardT<=0||dead){P.ward=0;wardEl.style.opacity=0;return}
  const blink=P.wardT<5&&Math.floor(P.wardT*6)%2;wardEl.style.opacity=blink?.25:.45+.25*Math.min(1,P.ward/10);
  wardA+=dt*3;if(Math.random()<dt*14){const a=wardA+Math.random()*.4;glowBurst(P.p.x+Math.cos(a)*1.1,P.p.y+.15,P.p.z+Math.sin(a)*1.1,Math.random()<.5?0x80d0ff:0xd0f0ff,1,.15)}}
