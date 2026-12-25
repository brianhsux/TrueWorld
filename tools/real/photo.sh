#!/bin/bash
# photo.sh 地區 世界代號 名稱 u,w,du,y,dw,看向高度,時間
cd "$(dirname "$0")"; H=$PWD; D=$(bash setup.sh $1 | tail -1); mkdir -p /tmp/real/shots; J=/tmp/real/shots/$3.js; O=/tmp/real/shots/$3.jpg; rm -f $O
IFS=, read -r u w du y dw ty t <<< "$4"; cat > $J <<Q
const T0=THM.find(t=>t.k==='$2');mode='creative';P.fly=true;time=$t;weather=0;tickMobs=()=>{};R=8;renderer.setPixelRatio(1);
const tx=THX+($u)+.5,tz=T0.Z+($w)+.5;P.p.set(tx+($du),T0.G+($y),tz+($dw));P.v.set(0,0,0);ready=false;tkey='';
for(let i=0;i<4000&&!(ready&&pending===0&&i>5);i++){uf=1;stream()}for(let i=0;i<900;i++){fvTick();if(!fvJ.length&&i>3)break}
const dx=-($du),dy=($ty)-($y),dz=-($dw);P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.atan2(dy,Math.hypot(dx,dz));P.v.set(0,0,0);
camera.children.forEach(c=>c.visible=false);thmStamp=()=>{};document.querySelectorAll('body>*:not(#c):not(script):not(style)').forEach(e=>{if(!e.querySelector('#c'))e.style.visibility='hidden'});
Q
SHOTS=1 SZ=800,600 WAIT=500 SHOTJS=$J OUT=$O node $H/shot/run.mjs "$D" </dev/null | grep -A5 ✗ | cut -c1-500; ls $O
