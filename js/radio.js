'use strict';
/* 無線電：發射器通電時，同頻道的接收器不管多遠都會送出訊號；手持遙控器可以直接開關頻道。
   meta：位 0 通電，位 1–3 頻道。ST.rdo={t:{發射器座標:頻道}（正在通電的）, m:遙控器打開的頻道, c:遙控器現在的頻道} */
const RDC=['紅','橘','黃','綠','藍','紫','粉紅','白'],RDX=['#e0483c','#f08a2c','#f2cf3a','#58b84a','#4a8cec','#9a5ae0','#f48ab8','#f4f4ee'];
let rdDirty=true,rdT=0,rdLast=-1;const rdRx=new Set();
const rdSt=()=>ST.rdo&&typeof ST.rdo==='object'?ST.rdo:(ST.rdo={t:{},m:0,c:-1}),rdName=c=>'頻道 '+(c+1)+'（'+RDC[c]+'）';
const rdMask=()=>{const S=rdSt();let m=S.m|0;for(const k in S.t)m|=1<<S.t[k];return m};
/* 發射器：旁邊有沒有電 */
function rdTx(x,y,z){const S=rdSt(),k=MK(x,y,z),m=meta.get(k)|0,on=powered(x,y,z),ch=m>>1&7;if(on?S.t[k]!==ch:k in S.t){if(on)S.t[k]=ch;else delete S.t[k];rdDirty=true;dirtySave=true}if(!!(m&1)!==on){meta.set(k,m&~1|(on?1:0));setBlock(x,y,z,RDTX);if(on)achieve('radio')}}
function rdTurn(h){const k=MK(h.x,h.y,h.z),m=meta.get(k)|0,c=(m>>1&7)+1&7;meta.set(k,m&~14|c<<1);setBlock(h.x,h.y,h.z,h.b);if(h.b===RDTX)rdTx(h.x,h.y,h.z);else rdRx.add(k);rdDirty=true;dirtySave=true;snd('click');swing();toast((h.b===RDTX?'發射器：':'接收器：')+rdName(c))}
function tickRadio(dt){rdT-=dt;if(rdT<=0){rdT=1;const S=rdSt();for(const[x,y,z]of rcL[RDRX])if(!rdRx.has(MK(x,y,z))){rdRx.add(MK(x,y,z));rdDirty=true}for(const[x,y,z]of rcL[RDTX])if(getBlock(x,y,z)===RDTX)rdTx(x,y,z);
    for(const k in S.t){const[x,y,z]=k.split(',').map(Number);if(loadedAt(x,z)&&getBlock(x,y,z)!==RDTX){delete S.t[k];rdDirty=true;dirtySave=true}}}
  const M=rdMask();if(!rdDirty&&M===rdLast)return;rdDirty=false;rdLast=M;for(const k of rdRx){const[x,y,z]=k.split(',').map(Number);if(!loadedAt(x,z)){rdRx.delete(k);continue}if(getBlock(x,y,z)!==RDRX){rdRx.delete(k);continue}setSrc(x,y,z,!!(M>>((meta.get(k)|0)>>1&7)&1))}}
/* 遙控器：按一下開關現在的頻道，蹲下按打開面板換頻道 */
function rdFlip(c){const S=rdSt();S.c=c;S.m^=1<<c;rdDirty=true;dirtySave=true;snd('click');buzz(8);return S.m>>c&1}
function rdUse(){if(copGuest()){toast('遙控器只有開房間的人能用');return}const S=rdSt();if(sneaking()||S.c<0){setUI('rdo');return}const on=rdFlip(S.c);swing();toast(rdName(S.c)+(on?'：開':'：關')+(ST.rdh?'':'・蹲下使用可以換頻道'));ST.rdh=1}
function renderRdo(){const S=rdSt(),M=rdMask(),n=Array(8).fill(0);for(const k of rdRx)n[(meta.get(k)|0)>>1&7]++;$('#rdogrid').innerHTML=RDC.map((q,c)=>{const on=S.m>>c&1;return`<button type="button" data-c="${c}" aria-pressed="${!!on}" class="${on?'on':''}${S.c===c?' cur':''}" style="--c:${RDX[c]}"><i></i><b>${c+1}</b><span>${q}</span><small>${on?'開':M>>c&1?'發射器開著':'關'}${n[c]?'・附近 '+n[c]+' 台':''}</small></button>`}).join('')}
{const box=document.createElement('div');box.id='rdobox';box.className='ov';box.hidden=true;box.innerHTML='<div class="board"><div class="ckhead"><h2>遙控器</h2><button id="rdoclose" type="button" aria-label="關閉">✕</button></div><div id="rdobody"><p class="hint">點一個頻道就會開或關，同頻道的接收器會一起動作。最後點的頻道會記住，之後拿著遙控器使用就能直接切換。</p><div id="rdogrid"></div></div></div>';$('#letterbox').after(box);$('#rdoclose').addEventListener('click',()=>setUI(null));$('#rdogrid').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(b){const c=+b.dataset.c;rdFlip(c);renderRdo();$('#rdogrid').children[c].focus({preventScroll:true})}})}
addEventListener('load',()=>{const su=setUI;setUI=function(u,...r){if(u==='rdo')renderRdo();return su(u,...r)};const tg=tickGates;tickGates=function(dt){tg(dt);tickRadio(dt)};const nw=newWorld;newWorld=function(...a){rdRx.clear();rdDirty=true;return nw(...a)}});
