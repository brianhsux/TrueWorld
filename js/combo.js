'use strict';
/* 元素連擊：6 秒內成功施放 3 種不同的法術，就會進入「連擊就緒」，下一發有傷害的法術威力 +50%，並在身邊爆出彩色光環。
   靠切換法杖打出節奏，比一直按同一支更強 */
let comboHist=[],comboReady=false;
addEventListener('load',()=>{
  const og=masteryGain;masteryGain=function(id,...r){const v=og(id,...r);const now=performance.now()/1000;comboHist=comboHist.filter(h=>now-h[1]<6);comboHist.push([id,now]);
    if(!comboReady&&new Set(comboHist.map(h=>h[0])).size>=3){comboReady=true;comboHist=[];toast('⚡ 元素連擊就緒：下一發法術威力 +50%');snd('levelup');
      for(const c of[0xff8040,0x80d0ff,0xc0ff80])glowBurst(P.p.x,P.p.y+1,P.p.z,c,8,1.4);ST.combos=(ST.combos||0)+1;dirtySave=true;achieve('combo');if(ST.combos>=25)achieve('combo25')}return v};
  const oa=masteryApply;masteryApply=function(id,S){S=oa(id,S);if(comboReady&&(S.dmg||0)>0){comboReady=false;glowBurst(P.p.x,P.p.y+1.4,P.p.z,0xffffff,16,2);S=Object.assign({},S,{dmg:S.dmg*1.5})}return S}});
// 連擊就緒時，快捷欄上方的法術列會發出金色光暈，提醒下一發會加成
function tickComboHud(){const el=document.getElementById('spellhud');if(el)el.classList.toggle('combo',comboReady)}
