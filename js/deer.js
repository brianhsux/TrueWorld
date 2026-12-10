'use strict';
/* 鹿：住在針葉林和櫻花林，非常怕人，一靠近就跳著逃跑；蹲下慢慢走過去就不會嚇到牠。用蘋果繁殖 */
function deerSteer(mb,dt,dist,dx,dz){if(mb.baby&&mb.parent)return null;const sneak=keys.ShiftLeft||keys.ShiftRight;
  if(mb.fleeT>0)mb.fleeT-=dt;if(dist<(sneak?1.5:11)&&!mb.tame)mb.fleeT=3;
  if(mb.fleeT>0){if(mb.ground&&Math.random()<dt*2.5)mb.v.y=5.5;if(!mb.seenFlee){mb.seenFlee=1}return[Math.atan2(-dx,-dz),mb.D.speed*2.6]}
  if(sneak&&dist<3)achieve('deer');return null}
