'use strict';
/* 難度與統計 */
let diff=2;const DIFFN=['和平','簡單','普通','困難'],DIFFK=[0,.5,1,1.5];
const ST={walk:0,mined:0,placed:0,kills:0,deaths:0,crafts:0,days:0,play:0,sea0:0,maz0:0};
const STN={play:'遊玩時間',days:'度過天數',walk:'移動距離',mined:'挖掉方塊',placed:'放置方塊',kills:'打倒怪物',elite:'打倒菁英',crafts:'合成次數',deaths:'死亡次數',spells:'施放法術',drained:'汲魂回復生命',combos:'元素連擊',bestStreak:'最高連殺',dailyN:'完成委託',polys:'變形怪物',blood:'血魔法施放',overcharges:'過載施法',photos:'拍攝截圖'};
let lastTime=null,statT=0;
function tickStats(dt,live){
  if(live)ST.play+=dt;
  if(lastTime!=null&&time<lastTime-.5)ST.days++;lastTime=time;
  if(diff===0){for(const m of[...mobs])if(m.D.hostile&&!m.D.boss)removeMob(m);if(survival()){if(P.food<20)P.food=20;if(P.hp<20&&(statT-=dt)<=0){statT=2;P.hp++;statsDirty=true}}}}
function fmtStat(k,v){if(k==='play'){const h=v/3600|0,m=(v/60|0)%60;return h?`${h} 小時 ${m} 分`:`${m} 分 ${(v|0)%60} 秒`}if(k==='walk')return Math.round(v)+' 格';return String(v|0)}
function renderStats(){$('#stats2').innerHTML=Object.keys(STN).map(k=>`<div><small>${STN[k]}</small><b>${fmtStat(k,ST[k])}</b></div>`).join('')+(typeof season!=='undefined'&&season>=0?`<div><small>季節</small><b>${SEASONS[season][0]}天（第 ${(ST.days||0)%4+1} 天）</b></div>`:'')}
function setDiff(d){diff=d;$('#diff').value=String(d);dirtySave=true;if(d===0)toast('和平模式：不會出現敵對怪物，也不會餓')}
$('#diff').addEventListener('change',e=>setDiff(+e.target.value));
