'use strict';
/* 法杖輪盤：按住 V 叫出圓形輪盤，列出身上（快捷列＋背包）所有法杖，移動滑鼠指向想要的那一把、放開 V 就換上。
   背包裡的法杖會和目前手上那格交換位置。輪盤打開時視角暫停轉動 */
let swOpen=false,swEl=null,swList=[],swSel=-1,swV={x:0,y:0},swYaw=0,swPitch=0;
function swGather(){const out=[];for(let i=0;i<36;i++){const it=inv[i];if(it&&SPELLS[it.id]&&!out.some(o=>o.id===it.id))out.push({i,id:it.id})}return out}
function swOpenWheel(){swList=swGather();if(!swList.length){toast('身上沒有法杖');return}
  if(!swEl){swEl=document.createElement('div');swEl.id='swheel';$('#hud').appendChild(swEl)}
  swOpen=true;swV.x=swV.y=0;swYaw=P.yaw;swPitch=P.pitch;swSel=swList.findIndex(o=>o.i===slot);
  const n=swList.length,R=n>12?130:n>8?118:100;document.body.classList.add('wheel');let h='<div class="swc"><b></b><span></span></div>';
  swList.forEach((o,k)=>{const a=-Math.PI/2+k/n*Math.PI*2;h+='<div class="swi" style="left:calc(50% + '+(Math.cos(a)*R).toFixed(1)+'px);top:calc(50% + '+(Math.sin(a)*R).toFixed(1)+'px)">'+(SPICON[o.id]||'✦')+'</div>'});
  swEl.innerHTML=h;swEl.style.display='block';swPaint()}
function swPaint(){const it=swEl.querySelectorAll('.swi');it.forEach((e,k)=>e.classList.toggle('on',k===swSel));const o=swList[swSel],S=o&&SPELLS[o.id];
  swEl.querySelector('.swc b').textContent=S?S.name:'';swEl.querySelector('.swc span').textContent=S?'法力 '+S.cost+(o.i<9?' · 第 '+(o.i+1)+' 格':' · 背包'):touchMode?'點選法杖':'移動滑鼠選擇'}
function swAim(dx,dy){swV.x=clamp(swV.x+dx,-80,80);swV.y=clamp(swV.y+dy,-80,80);if(Math.hypot(swV.x,swV.y)<18)return;
  const n=swList.length;let a=Math.atan2(swV.y,swV.x)+Math.PI/2;if(a<0)a+=Math.PI*2;const k=Math.round(a/(Math.PI*2)*n)%n;if(k!==swSel){swSel=k;swPaint();try{if(ac)tone(880,1100,.05,'sine',.05)}catch(e){}}}
function swClose(apply){if(!swOpen)return;swOpen=false;swEl.style.display='none';document.body.classList.remove('wheel');if(!apply)return;const o=swList[swSel];if(!o)return;
  if(o.i<9)pick(o.i);else{const t=inv[slot];inv[slot]=inv[o.i];inv[o.i]=t;dirtySave=true;drawBar();showLabel()}
  try{if(ac)tone(660,990,.12,'triangle',.08)}catch(e){}}
addEventListener('keydown',e=>{if(e.code!=='KeyV'||e.repeat||!started||ui!==null||dead)return;swOpenWheel()});
addEventListener('keyup',e=>{if(e.code==='KeyV')swClose(true)});
addEventListener('blur',()=>swClose(false));
addEventListener('mousemove',e=>{if(!swOpen)return;if(locked)swAim(e.movementX,e.movementY);else{swV.x=swV.y=0;swAim(e.clientX-innerWidth/2,e.clientY-innerHeight/2)}P.yaw=swYaw;P.pitch=swPitch});
