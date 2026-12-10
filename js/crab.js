'use strict';
/* 螃蟹：海灘上橫著走的小螃蟹，靠太近會被夾一下。打倒牠可能掉下蟹螯，拿著右鍵吃掉後 90 秒內手變長，可以挖、放更遠的方塊 */
function reach(){return fxOn('reach')?8:5}
function crabSteer(mb,dt,dist,dx,dz){mb.pinchCD=(mb.pinchCD||0)-dt;
  if(dist<1.15&&mb.pinchCD<=0&&survival()&&!dead&&!(keys.ShiftLeft||keys.ShiftRight)){mb.pinchCD=2;damage(1,'被螃蟹夾到了');snd('click');achieve('crab');mb.panic=3}
  if(mb.R.claws){const t=performance.now()/1000;mb.R.claws[0].rotation.x=Math.sin(t*6)*.3;mb.R.claws[1].rotation.x=-Math.sin(t*6)*.3}return null}
function useClaw(){const s=inv[slot];if(!s||s.id!==CLAW)return;P.fx.reach=90;fxKey='';snd('eat');swing();toast('🦀 手好像變長了！90 秒內可以碰到更遠的方塊');if(survival()){s.n--;if(s.n<=0)inv[slot]=null}refreshHUD();achieve('claw')}
