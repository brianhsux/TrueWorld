'use strict';
/* 法力過載：手持攻擊型法杖時按 X 蓄能（再按一次取消），下一發法術傷害 ×2.2、法力消耗 ×2，
   施放時會爆出大片光芒並震動畫面。蓄能期間準心下方閃著「💥 過載」，法術列上的法力消耗也會顯示加倍後的數字 */
let ocArmed=false,ocEl=null,ocT=0;
function ocToggle(){const s=inv[slot],S=s&&SPELLS[s.id];if(!S){toast('要拿著法杖才能過載');return}
  if(!(S.dmg>0)){toast(S.name+'不是攻擊法術，無法過載');return}
  ocArmed=!ocArmed;toast(ocArmed?'💥 法力過載：下一發傷害 ×2.2，消耗加倍':'過載已取消');try{if(ac){if(ocArmed){tone(220,880,.35,'sawtooth',.06);tone(330,1320,.35,'square',.03,.05)}else tone(600,200,.2,'sine',.06)}}catch(e){}}
addEventListener('keydown',e=>{if(e.code==='KeyX'&&!e.repeat&&started&&ui===null&&!dead)ocToggle()});
addEventListener('load',()=>{
  const oa=masteryApply;masteryApply=function(id,S){S=oa(id,S);if(ocArmed&&(S.dmg||0)>0)S=Object.assign({},S,{dmg:S.dmg*2.2,cost:Math.ceil(S.cost*2)});return S};
  const og=masteryGain;masteryGain=function(id,...r){const v=og(id,...r);const S=SPELLS[id];if(ocArmed&&S&&S.dmg>0){ocArmed=false;
      for(let i=0;i<3;i++)glowBurst(P.p.x,P.p.y+1.3,P.p.z,i?S.col:0xffffff,18,2.4);camShake=Math.max(camShake,.35);ocT=.25;
      try{if(ac){noiseHit(.4,500,.5,2);tone(120,40,.4,'sawtooth',.12)}}catch(e){}ST.overcharges=(ST.overcharges||0)+1;dirtySave=true;achieve('overch');if(ST.overcharges>=20)achieve('overch20')}return v}});
function tickOvercharge(dt){if(!ocEl){ocEl=document.createElement('div');ocEl.id='ocind';ocEl.textContent='💥 過載';$('#hud').appendChild(ocEl)}
  const s=inv[slot];if(ocArmed&&(!s||!SPELLS[s.id]||!(SPELLS[s.id].dmg>0)))ocArmed=false;ocEl.style.opacity=ocArmed?1:0;
  // 施放瞬間畫面閃一下白光
  if(ocT>0){ocT-=dt;const f=$('#tpflash');if(f)f.style.opacity=Math.max(+f.style.opacity||0,ocT*1.6)}}
