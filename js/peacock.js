'use strict';
/* 孔雀：櫻花林和叢林邊緣的草地上會有孔雀在散步。蹲下慢慢靠近，牠會轉身把華麗的尾羽整片開屏展示給你看 */
function peacockSteer(mb,dt,dist,dx,dz){const fan=mb.R.fan,sneak=keys.ShiftLeft||keys.ShiftRight;
  const show=dist<7&&dist>1.5&&(sneak||mode==='creative')&&!dead;mb.showT=show?(mb.showT||0)+dt:0;
  let r;if(show){r=[Math.atan2(dx,dz),0]}else if(dist<3&&!sneak)r=[Math.atan2(-dx,-dz),mb.D.speed*1.6];
  else{mb.walkT=(mb.walkT??Math.random()*5)-dt;if(mb.walkT<-3)mb.walkT=3+Math.random()*6;r=mb.walkT>0?[mb.yaw,0]:[mb.yaw+(Math.random()-.5)*dt*3,mb.D.speed]}
  if(fan){const k=fan.userData.k=(fan.userData.k||0)+((show?1:0)-(fan.userData.k||0))*Math.min(1,dt*3);
    fan.children.forEach((c,i)=>{const a=(i/(fan.children.length-1)-.5)*Math.PI*1.1*k;c.rotation.order='ZYX';c.rotation.z=a;c.rotation.x=-.15+1.5*k});
    fan.position.y=.55+k*.1;if(k>.9&&show){fan.rotation.z=Math.sin(performance.now()/90)*.02;if(mb.showT>1.5)achieve('peacock')}}
  return r}
