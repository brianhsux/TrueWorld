'use strict';
/* 傷害數字：打中生物時，頭頂會浮出往上飄、慢慢淡出的傷害數字。10 點以上會變大變金色；寵物和坐騎受傷顯示紅色。
   可以在設定裡用畫質「低」關閉 */
const dnList=[],dnV=new THREE.Vector3();
addEventListener('load',()=>{const oh=hurtMob;hurtMob=function(mb,n,from,...r){const h0=mb&&!mb.dead?mb.hp:null;const v=oh(mb,n,from,...r);
  if(h0!==null&&gfxQ>0){const d=Math.max(0,h0-Math.max(0,mb.hp));if(d>=.5)dmgNum(mb,d)}return v}});
function dmgNum(mb,d){let o=dnList.find(x=>x.t<=0);if(!o){if(dnList.length>=24)return;const el=document.createElement('div');el.className='dmgnum';$('#hud').appendChild(el);o={el,t:0,p:new THREE.Vector3()};dnList.push(o)}
  o.p.set(mb.p.x+(Math.random()-.5)*.5,mb.p.y+mb.D.h+.3,mb.p.z+(Math.random()-.5)*.5);o.t=.9;const big=d>=10,ally=mb.tame||mb.owned;
  o.el.textContent=(Math.round(d*10)/10).toString();o.el.className='dmgnum'+(big?' big':'')+(ally?' ally':'');o.el.style.display='block'}
function tickDmgNum(dt){for(const o of dnList){if(o.t<=0)continue;o.t-=dt;if(o.t<=0){o.el.style.display='none';continue}o.p.y+=dt*1.1;
  dnV.copy(o.p).project(camera);if(dnV.z>1){o.el.style.display='none';continue}o.el.style.display='block';
  o.el.style.transform=`translate(${((dnV.x+1)/2*innerWidth).toFixed(0)}px,${((1-dnV.y)/2*innerHeight).toFixed(0)}px) translate(-50%,-50%)`;o.el.style.opacity=Math.min(1,o.t/.35)}}
