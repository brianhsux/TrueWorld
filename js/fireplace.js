'use strict';
/* 壁爐：用紅磚圍著打火石或火把做成，會發出溫暖的火光和劈啪聲。待在壁爐旁邊會慢慢回血，下雪的冬夜裡特別舒服 */
let fpT=0,fpNear=[],fpHeal=0;
function tickFireplace(dt){fpT-=dt;
  if(fpT<=0){fpT=1;fpNear=[];const px=Math.floor(P.p.x),py=Math.floor(P.p.y),pz=Math.floor(P.p.z);
    for(let x=-7;x<=7;x++)for(let y=-3;y<=3;y++)for(let z=-7;z<=7;z++)if(getBlock(px+x,py+y,pz+z)===FIREPL)fpNear.push([px+x,py+y,pz+z])}
  if(!fpNear.length)return;let close=false;
  for(const[x,y,z]of fpNear){const m=meta.get(MK(x,y,z)),f=m==null?5:m,o=[[1,0],[-1,0],0,0,[0,-1],[0,1]][f]||[0,1];
    const fx=x+.5+o[0]*.52,fz=z+.5+o[1]*.52;if(Math.random()<dt*5)glowBurst(fx+(Math.random()-.5)*.4,y+.35,fz+(Math.random()-.5)*.4,Math.random()<.5?0xffa030:0xff5a10,2,.25);
    const d=Math.hypot(x+.5-P.p.x,y+.5-P.p.y,z+.5-P.p.z);if(d<4.5)close=true;
    if(ac&&d<10&&Math.random()<dt*2.5)try{noiseHit(.04+Math.random()*.05,1800+Math.random()*2500,.05*(1-d/10),3)}catch(e){}}
  if(close&&survival()&&!dead){fpHeal+=dt;if(fpHeal>=4){fpHeal=0;if(P.hp<20){P.hp=Math.min(20,P.hp+1);statsDirty=true}
      if(daylight<.4||snowy)achieve('fireplace')}}else fpHeal=0}
