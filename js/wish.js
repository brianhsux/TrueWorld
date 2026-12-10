'use strict';
/* 許願池：把綠寶石丟進村莊中央的井水裡，會得到一個隨機祝福；每口井要隔一分鐘才會再回應 */
const wishCD=new Map();
const WISHES=[['speed',150,'腳步輕快（迅捷）'],['regen',60,'身體暖暖的（回復）'],['jump',150,'身輕如燕（跳躍）'],['night',240,'看得更清楚了（夜視）'],['breath',180,'像魚一樣（水下呼吸）']];
function wishAt(e){let vk=null;for(const[k,c]of villages)if(Math.hypot(c[0]-e.p.x,c[2]-e.p.z)<9){vk=k;break}if(!vk)return false;
  const now=performance.now()/1000;if((wishCD.get(vk)||0)>now){if(e.p.distanceTo(P.p)<16&&!e.wishMsg){e.wishMsg=1;toast('井水很平靜…過一陣子再來許願吧')}return false}
  wishCD.set(vk,now+60);burst(e.p.x-.5,e.p.y+.3,e.p.z-.5,EMORE,14,1.2);snd('level');
  const lucky=Math.random()<.06+e.n*.02;
  if(lucky){const d=e.n>=5&&Math.random()<.5?DIAMOND:GINGOT,n=d===DIAMOND?1:2+(Math.random()*3|0);spawnItem(d,n,e.p.x,e.p.y+1.2,e.p.z,0,5,0);toast('✨ 井底浮出了寶物！',true)}
  else{const w=WISHES[Math.random()*WISHES.length|0];if(survival())P.fx[w[0]]=Math.max(P.fx[w[0]]||0,w[1]+e.n*10);toast('✨ 許願池回應了你：'+w[2],true)}
  achieve('wish');return true}
