'use strict';
/* 血魔法：生存模式法力不足時，蹲下（Shift）施法就會改用生命值支付——每缺 2 點法力扣 1 點生命（半顆心）。
   至少要保留 1 點生命，不會把自己耗死。施放時身上會冒出暗紅色的光 */
addEventListener('load',()=>{const os=spendMana;spendMana=function(n){
  if(survival()&&(P.mana||0)<n&&keys.ShiftLeft){const need=n-(P.mana||0),hc=Math.ceil(need/2);
    if(P.hp-hc>=1){P.mana=0;P.hp-=hc;statsDirty=true;if(typeof hurtFlash==='function')hurtFlash();snd('hurt');
      for(let k=0;k<12;k++)glowBurst(P.p.x,P.p.y+1,P.p.z,k%2?0x8a0a1a:0xff3040,1,.9);ST.blood=(ST.blood||0)+1;dirtySave=true;achieve('blood');return true}
    toast('生命不足，無法用血魔法施法');snd('fizz');return false}
  return os(n)}});
