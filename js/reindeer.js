'use strict';
/* 馴鹿：雪地針葉林和冰刺平原上會有成群的馴鹿，比一般的鹿溫和，只有靠很近才會走開。極少數馴鹿有一顆會發光的紅鼻子，在雪夜裡特別顯眼 */
function reindeerSteer(mb,dt,dist,dx,dz){const sneak=keys.ShiftLeft||keys.ShiftRight;
  if(mb.R.nose){const k=.6+Math.sin(performance.now()/300)*.4;mb.R.nose.material.emissiveIntensity=k;if(daylight<.4&&dist<14)achieve('rudolph')}
  if(dist<(sneak?1.2:3.5)&&!dead){if(mb.ground&&Math.random()<dt*1.5)mb.v.y=4.5;return[Math.atan2(-dx,-dz),mb.D.speed*1.8]}
  // 跟著鹿群
  if(Math.random()<dt*.5){let cx=0,cz=0,n=0;for(const o of mobs)if(o!==mb&&o.type==='reindeer'&&o.p.distanceTo(mb.p)<16){cx+=o.p.x;cz+=o.p.z;n++}
    if(n&&Math.hypot(cx/n-mb.p.x,cz/n-mb.p.z)>5){mb.herd=Math.atan2(cx/n-mb.p.x,cz/n-mb.p.z);mb.herdT=2}}
  if(mb.herdT>0){mb.herdT-=dt;return[mb.herd,mb.D.speed]}return null}
