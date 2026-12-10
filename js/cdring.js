'use strict';
/* 準心冷卻環：施法後準心周圍會出現一圈依冷卻進度填滿的細環，顏色跟著剛施放的法術；冷卻結束時環會閃一下再消失 */
let cdEl=null,cdMax=0,cdCol='#fff',cdFlash=0;
function tickCdRing(dt){if(!cdEl){cdEl=document.createElement('div');cdEl.id='cdring';$('#hud').appendChild(cdEl)}
  const c=P.castCd||0;if(c>cdMax+.01||(c>0&&cdMax===0)){cdMax=c;const id=inv[slot]&&inv[slot].id,S=SPELLS[id];cdCol=S?'#'+S.col.toString(16).padStart(6,'0'):'#fff'}
  if(c<=0&&cdMax>0){cdMax=0;cdFlash=.25}
  if(cdMax>0&&cdMax>.25){const p=1-c/cdMax;cdEl.style.opacity=.85;cdEl.style.background=`conic-gradient(${cdCol} ${(p*360).toFixed(0)}deg,rgba(255,255,255,.12) 0)`}
  else if(cdFlash>0){cdFlash-=dt;cdEl.style.opacity=Math.max(0,cdFlash*4);cdEl.style.background=cdCol}
  else cdEl.style.opacity=0}
