'use strict';
/* 刺蝟：黃昏到夜晚出現在草原與針葉林，有人靠近就縮成刺球不動；這時去碰牠會被扎一下。蹲著慢慢靠近就不會嚇到牠，還能餵牠甜莓 */
function hedgeSteer(mb,dt,dist,dx,dz){const sneak=keys.ShiftLeft||keys.ShiftRight;
  if(dist<3.2&&!sneak&&!mb.tame)mb.curl=Math.max(mb.curl||0,2.5);
  const R=mb.R,s=mb.baby>0?.5:1;
  if(mb.curl>0){mb.curl-=dt;R.root.scale.set(s*1.1,s*.62,s*.8);if(R.head)R.head.visible=false;
    mb.prickCD=(mb.prickCD||0)-dt;if(dist<.85&&!P.fly&&survival()&&mb.prickCD<=0){mb.prickCD=1;damage(1,'被刺蝟扎到了');snd('hurt');achieve('prick')}
    if(mb.curl<=0){R.root.scale.setScalar(s);if(R.head)R.head.visible=true}return[mb.yaw||0,0]}
  return null}
