'use strict';
/* 手機拍照：從選單按「拍照」後先取景再拍。世界暫停，一指滑動轉方向、兩指拉近拉遠，下方是離開、快門、換濾鏡 */
const PHZ=[1,5];let phBloom=null; // 拍照前的泛光設定：手機預設關閉，套濾鏡時暫時打開，離開後還原
let phZoom=1;const phP=new Map();let phD=0;
function phApply(){if(gfxQ>0)bloomOn=phBloom||pFilt>0}
function openPhoto(){if(!started||dead||ui==='photo')return;phBloom=bloomOn;phApply();phZoom=1;phP.clear();phD=0;setUI('photo');document.body.classList.add('photo','shooting');photoLabel()}
function photoLabel(){const f=gfxQ>0;$('#phfilt').hidden=!f;$('#phtip').textContent=(f&&pFilt?'濾鏡：'+PFILT[pFilt]:'滑動取景，兩指縮放')+(phZoom>1.04?'　×'+phZoom.toFixed(1):'')}
{const b=document.createElement('div');b.id='photobar';
  b.innerHTML='<span id="phtip" role="status"></span><button id="phclose" aria-label="離開拍照"></button><button id="phsnap" aria-label="拍照"></button><button id="phfilt" aria-label="換濾鏡"></button>';document.body.appendChild(b);
  $('#phclose').addEventListener('click',()=>setUI(null));
  $('#phsnap').addEventListener('click',()=>{snapPhoto();buzz(15)});
  $('#phfilt').addEventListener('click',()=>{bloomOn=true;nextFilter();phApply();photoLabel()})}
const phDist=()=>{const p=[...phP.values()];return p.length>1?Math.max(20,Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y)):0};
canvas.addEventListener('pointerdown',e=>{if(ui!=='photo')return;e.preventDefault();try{canvas.setPointerCapture(e.pointerId)}catch(_){}phP.set(e.pointerId,{x:e.clientX,y:e.clientY});phD=phDist()});
canvas.addEventListener('pointermove',e=>{const p=phP.get(e.pointerId);if(!p||ui!=='photo')return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
  if(phP.size>1){const d=phDist();phZoom=clamp(phZoom*d/phD,...PHZ);phD=d;photoLabel()}else turnBy(dx/phZoom,dy/phZoom)});
const phUp=e=>{if(phP.delete(e.pointerId))phD=phDist()};canvas.addEventListener('pointerup',phUp);canvas.addEventListener('pointercancel',phUp);
addEventListener('keydown',e=>{if(ui==='photo'&&e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();setUI(null)}},true);
// 不管從哪裡離開（按叉、切到別的 app、重生畫面），介面都要恢復
addEventListener('load',()=>{const o=setUI;setUI=function(n,...a){if(n!=='photo'&&document.body.classList.contains('shooting')){document.body.classList.remove('shooting');document.body.classList.toggle('photo',photoMode);phP.clear();if(phBloom!==null){bloomOn=phBloom;phBloom=null}}return o(n,...a)}});

/* 成就篩選：全部、未完成、已完成 */
{const el=$('#achv'),b=document.createElement('div');b.id='achvf';b.setAttribute('role','group');b.setAttribute('aria-label','篩選成就');
  b.innerHTML=[['','全部'],['todo','未完成'],['ok','已完成']].map(([k,n])=>`<button data-f="${k}" aria-pressed="${!k}">${n}</button>`).join('');el.before(b);
  b.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;el.dataset.f=t.dataset.f;for(const c of b.children)c.setAttribute('aria-pressed',c===t)})}
