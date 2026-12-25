'use strict';
/* 羅盤列：畫面上方中央的一條方位尺，隨視角轉動顯示東南西北與刻度；路標會以它的顏色標在對應方向上（太遠的偏到邊緣）。
   右邊的小牌子顯示現在是白天還是夜晚，以及度過的天數。直向手機畫面太窄不顯示 */
addEventListener('load',()=>{const wrap=document.createElement('div');wrap.id='cbar';wrap.innerHTML='<canvas></canvas><span></span>';document.body.appendChild(wrap);
  const cv=wrap.firstChild,chip=wrap.lastChild,g=cv.getContext('2d');let W=0,H=0,dpr=1,lastYaw=1e9,lastT=0,lastChip='';
  const NAMES=['北','東北','東','東南','南','西南','西','西北'],SPAN=Math.PI*.62;
  const wrapA=a=>{a%=Math.PI*2;if(a>Math.PI)a-=Math.PI*2;if(a<-Math.PI)a+=Math.PI*2;return a};
  function size(){dpr=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;lastYaw=1e9}
  addEventListener('resize',size);
  setInterval(()=>{if(typeof started==='undefined'||!started||ui!==null||!cv.clientWidth)return;if(cv.clientWidth!==W)size();if(!W)return;
    const now=performance.now();if(Math.abs(P.yaw-lastYaw)<.002&&now-lastT<700)return;lastYaw=P.yaw;lastT=now;
    const b=-P.yaw,X=d=>W/2+d/(SPAN/2)*(W/2);g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);g.textAlign='center';g.textBaseline='middle';
    // 每 15 度一個刻度，八個方位寫字
    for(let k=0;k<24;k++){const d=wrapA(k*Math.PI/12-b);if(Math.abs(d)>SPAN/2)continue;const x=X(d),fade=1-Math.pow(Math.abs(d)/(SPAN/2),3);
      if(k%3===0){const main=k%6===0;g.globalAlpha=fade;g.fillStyle=k===0?'#ff8a70':main?'#fff3d6':'rgba(255,243,214,.7)';g.font=(main?'700 14px':'600 11px')+' system-ui,sans-serif';g.fillText(NAMES[k/3],x,H/2-1)}
      else{g.globalAlpha=fade*.6;g.fillStyle='#fff3d6';g.fillRect(x-.5,H/2-4,1,8)}}
    // 路標：畫成小菱形，超出視野的貼在邊緣
    for(const w of wps.concat(thmWps())){if(inVoid(w.x)!==inVoid(P.p.x)||inNether(w.x)!==inNether(P.p.x)||inMagic(w.x)!==inMagic(P.p.x))continue;const dx=w.x-P.p.x,dz=w.z-P.p.z;if(dx*dx+dz*dz<9)continue;
      let d=wrapA(Math.atan2(dx,-dz)-b);const out=Math.abs(d)>SPAN/2;d=Math.max(-SPAN/2,Math.min(SPAN/2,d));const x=Math.max(6,Math.min(W-6,X(d))),y=H-6;
      g.globalAlpha=out?.55:1;g.fillStyle=w.c;g.strokeStyle='#1a1008';g.lineWidth=1;g.beginPath();g.moveTo(x,y-5);g.lineTo(x+4,y);g.lineTo(x,y+5);g.lineTo(x-4,y);g.closePath();g.fill();g.stroke()}
    g.globalAlpha=1;g.fillStyle='#ffd85a';g.beginPath();g.moveTo(W/2-4,0);g.lineTo(W/2+4,0);g.lineTo(W/2,5);g.closePath();g.fill();
    const t=(daylight>.35?'☀️':'🌙')+' 第 '+((ST.days||0)+1)+' 天';if(t!==lastChip){lastChip=t;chip.textContent=t}},66)});
