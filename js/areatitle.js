'use strict';
/* 地區標題：走進不同的生態系或世界時，畫面上方會淡入淡出一行大標題（例如「— 櫻花林 —」）。
   同一個地方要離開 20 秒以上再回來才會重新顯示，避免在交界處一直跳。有提示文字時先等它顯示完，才不會疊在一起 */
const AREA_N={beach:'海灘',badlands:'惡地',plains:'草原',jungle:'叢林',taiga:'針葉林',swamp:'沼澤',desert:'沙漠',mount:'高山',cherry:'櫻花林',icespike:'冰刺平原'};
let atEl=null,atCur='',atT=0,atShow=0,atCand='',atCandT=0;const atSeen=new Map();
function areaName(){if(inMagic(P.p.x))return '✨ 魔法秘境';if(inNether(P.p.x))return '🔥 異界・'+NBN[nbio(Math.floor(P.p.x),Math.floor(P.p.z))];if(inTower())return '無盡之塔';if(inVoid(P.p.x))return '🌌 虛空';
  if(P.p.y<SEA-12&&!P.eyeWater)return '地底洞穴';const c=column(Math.floor(P.p.x),Math.floor(P.p.z));const md=c.bio==='plains'?meadow(Math.floor(P.p.x),Math.floor(P.p.z)):'';if(md)achieve(md==='maple'?'maple':'bloomf');return md==='maple'?'楓樹林':md==='bloom'?'花海':AREA_N[c.bio]||''}
function tickAreaTitle(dt){atT-=dt;if(atShow>0){atShow-=dt;atEl.style.opacity=Math.min(1,atShow/.8,(3.6-atShow)/.6);if(atShow<=0)document.body.classList.remove('attl')}
  if(atT>0||!ready||ui!==null)return;atT=.5;const n=areaName();if(!n||n===atCur){atCand='';return}
  if(n!==atCand){atCand=n;atCandT=0;return}atCandT+=.5;if(atCandT<1.5||toastOn())return; // 要在新區域待 1.5 秒才算進入
  atCur=n;const last=atSeen.get(n)||-99,now=performance.now()/1000;atSeen.set(n,now);if(now-last<20)return;
  if(!atEl){atEl=document.createElement('div');atEl.id='areatitle';$('#hud').appendChild(atEl)}atEl.textContent='— '+n+' —';atShow=3.6;document.body.classList.add('attl')}
