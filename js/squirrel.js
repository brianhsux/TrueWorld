'use strict';
/* 松鼠：森林裡蹦蹦跳跳的小松鼠，膽子很小，靠近就會一溜煙跑掉（手上拿著種子或莓果就不會）。餵牠之後，過一會兒牠會叼來一份小禮物 */
const SQGIFT=[[SAPLING,1,2,30],[APPLE,1,2,22],[SEEDS,2,5,20],[BERRY,2,4,16],[GLOWDUST,1,2,6],[EMERALD,1,1,4],[IINGOT,1,1,2]];
function sqTreat(s){return s&&(s.id===SEEDS||s.id===BERRY)}
function squirrelSteer(mb,dt,dist,dx,dz){const t=performance.now()/1000;if(mb.R.tail)mb.R.tail.rotation.x=-.5+Math.sin(t*5+(mb.sq??=Math.random()*6))*.25;
  if(mb.gift>0){mb.gift-=dt;if(mb.gift<=0){const tot=SQGIFT.reduce((a,b)=>a+b[3],0);let r=Math.random()*tot,g=SQGIFT[0];for(const q of SQGIFT){r-=q[3];if(r<=0){g=q;break}}
      spawnItem(g[0],g[1]+Math.floor(Math.random()*(g[2]-g[1]+1)),mb.p.x,mb.p.y+.4,mb.p.z);burst(mb.p.x-.5,mb.p.y+.4,mb.p.z-.5,FLOWER_Y,6,.6);snd('pop');toast('🐿️ 松鼠叼來了一份禮物！');achieve('squirrel')}
    return[Math.atan2(dx,dz),dist>1.6?mb.D.speed:0]}
  if(dist<5&&!sqTreat(inv[slot])){if(mb.ground&&Math.random()<dt*3)mb.v.y=5;return[Math.atan2(-dx,-dz),mb.D.speed*1.7]}
  if(mb.ground&&Math.random()<dt*.6)mb.v.y=4.5;return null}
function feedSquirrel(mb,s){if(!sqTreat(s))return false;if(mb.gift>0||(mb.fedT||0)>performance.now()){toast('松鼠還在忙著準備禮物…');return true}
  useSelected(1);swing();snd('eat');burst(mb.p.x-.5,mb.p.y+.5,mb.p.z-.5,FLOWER_R,6,.6);mb.gift=4+Math.random()*3;mb.fedT=performance.now()+60000;mb.post=1;return true}
