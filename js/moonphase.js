'use strict';
/* 月相：月亮改成有坑洞紋理的圓盤，並依遊戲天數 8 天一輪盈虧（新月→上弦→滿月→下弦）。
   滿月的夜晚法術威力 +20%，新月時看不到月亮。暫停選單的狀態列會顯示今天的月相 */
const MOON_N=['🌑 新月','🌒 眉月','🌓 上弦月','🌔 盈凸月','🌕 滿月','🌖 虧凸月','🌗 下弦月','🌘 殘月'];
const moonCv=document.createElement('canvas');moonCv.width=moonCv.height=128;const moonTex=new THREE.CanvasTexture(moonCv);
const moonBase=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
  const g=x.createRadialGradient(54,54,6,64,64,60);g.addColorStop(0,'#fffdf4');g.addColorStop(1,'#d8dce8');x.fillStyle=g;x.beginPath();x.arc(64,64,58,0,7);x.fill();
  for(let k=0;k<26;k++){const a=rnd()*6.283,r=rnd()*48,cx=64+Math.cos(a)*r,cy=64+Math.sin(a)*r,cr=2+rnd()*(k<5?11:5);x.fillStyle=`rgba(150,155,175,${.25+rnd()*.3})`;x.beginPath();x.arc(cx,cy,cr,0,7);x.fill();
    x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=1;x.beginPath();x.arc(cx-.6,cy-.6,cr,Math.PI*.9,Math.PI*1.7);x.stroke()}
  return c})();
let moonPh=-1;
function moonPhase(){if(festNow()===2)return 4;return ((ST.days||0)%8+8)%8}
function drawMoon(ph){const x=moonCv.getContext('2d');x.clearRect(0,0,128,128);if(ph===0){moonTex.needsUpdate=true;return}x.drawImage(moonBase,0,0);
  // 用陰影遮住沒被照亮的部分：f 是照亮比例，右側先亮（盈），左側後暗（虧）
  const f=ph<=4?ph/4:(8-ph)/4,wax=ph<4;x.save();x.globalCompositeOperation='destination-out';x.fillStyle='rgba(0,0,0,.92)';x.beginPath();
  const R=59,w=Math.abs(1-2*f)*R;if(wax){x.arc(64,64,R,Math.PI/2,Math.PI*1.5);x.ellipse(64,64,w,R,0,Math.PI*1.5,Math.PI/2,f>.5)}else{x.arc(64,64,R,-Math.PI/2,Math.PI/2);x.ellipse(64,64,w,R,0,Math.PI/2,Math.PI*1.5,f>.5)}
  x.fill();x.restore();moonTex.needsUpdate=true}
function isFullMoon(){return moonPhase()===4&&daylight<.3&&!inMagic(P.p.x)&&!inNether(P.p.x)}
let fmTold=false;
function tickMoon(){const ph=moonPhase();if(ph!==moonPh){moonPh=ph;drawMoon(ph);if(moon.material.map!==moonTex){moon.material.map=moonTex;moon.material.color.setHex(0xffffff);moon.material.needsUpdate=true}}
  const fm=isFullMoon();if(fm&&!fmTold){fmTold=true;toast('🌕 今晚是滿月：法術威力 +20%')}if(!fm&&daylight>.5)fmTold=false}
addEventListener('load',()=>{const oa=masteryApply;masteryApply=function(id,S){S=oa(id,S);if(isFullMoon()&&(S.dmg||0)>0)S=Object.assign({},S,{dmg:S.dmg*1.2});return S}});
