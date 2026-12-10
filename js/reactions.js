'use strict';
/* 元素反應：不同屬性的法術打在同一隻怪物身上會產生反應。
   融化：火焰打中冰凍的怪物，傷害 ×2｜汽化：冰霜打中著火的怪物，傷害 ×1.5 並冒出蒸氣｜碎冰：大地或雷電打中冰凍的怪物，傷害 ×2
   超載：雷電打中著火的怪物，引發爆炸波及周圍｜感電：雷電打中泡在水裡或淋雨的怪物，電流會跳到附近其他濕掉的怪物
   奇點：雷電打中被黑洞吸住的怪物，黑洞會立刻坍縮成大爆炸｜停滯：在時間結界裡被冰霜打中，凍結時間加倍
   火旋風：疾風吹到著火的怪物，火勢會擴散到附近所有敵人｜暴風雪：疾風吹到冰凍的怪物，冰屑噴濺讓周圍敵人一起凍住 */
const REACT={melt:['融化','#ff9a40'],vapor:['汽化','#a0e8ff'],shatter:['碎冰','#c8f0ff'],overload:['超載','#ff60c0'],conduct:['感電','#c080ff'],singular:['奇點','#b070ff'],stasis:['停滯','#e0f0ff'],wildfire:['野火','#ffb040'],firestorm:['火旋風','#ff7040'],blizzard:['暴風雪','#d8f4ff']};
let reactEl=null,reactTO=0;
function reactShow(k,mb,mult){const[n,c]=REACT[k];if(!reactEl){reactEl=document.createElement('div');reactEl.id='react';document.body.appendChild(reactEl)}
  reactEl.textContent=n+(mult?' ×'+mult:'')+'！';reactEl.style.color=c;reactEl.classList.remove('on');void reactEl.offsetWidth;reactEl.classList.add('on');clearTimeout(reactTO);reactTO=setTimeout(()=>reactEl.classList.remove('on'),900);
  if(mb)for(let i=0;i<2;i++)glowBurst(mb.p.x,mb.p.y+mb.D.h*.6,mb.p.z,parseInt(c.slice(1),16),10,1.2);
  ST.reacts=ST.reacts||{};if(!ST.reacts[k]){ST.reacts[k]=1;dirtySave=true;achieve('react');if(Object.keys(ST.reacts).length>=5)achieve('react5');if(Object.keys(ST.reacts).length>=7)achieve('react7')}}
function mobWet(m){return getBlock(Math.floor(m.p.x),Math.floor(m.p.y+.3),Math.floor(m.p.z))===WATER||(rainAmt>.5&&!inNether(m.p.x)&&groundAt(Math.floor(m.p.x),Math.floor(m.p.z))<=m.p.y+.5)}
function elemBolt(kind,mb,d){if(kind===WFIRE&&mb.frozenT>0){mb.frozenT=0;reactShow('melt',mb,2);return d*2}
  if(kind===WFROST&&mb.fireT>0){mb.fireT=0;mb.vapor=1;reactShow('vapor',mb,1.5);for(let i=0;i<3;i++)glowBurst(mb.p.x,mb.p.y+1+i*.4,mb.p.z,0xf0f8ff,6,1);return d*1.5}return d}
function elemFrostT(mb){if(typeof inTime==='function'&&inTime(mb.p.x,mb.p.y,mb.p.z)){reactShow('stasis',mb,2);return 8}return 4}
function elemEarth(mb,d){if(mb.frozenT>0){mb.frozenT=0;reactShow('shatter',mb,2);return d*2}return d}
let conducting=false;
function elemStorm(mb,d){if(typeof wells!=='undefined'){const c=new THREE.Vector3(mb.p.x,mb.p.y+mb.D.h/2,mb.p.z),W=wells.find(W=>W.t>.05&&W.p.distanceTo(c)<W.r*.7);
    if(W){W.t=.01;reactShow('singular',mb,2);explodeSoft(W.p.x,W.p.y,W.p.z,d*1.5);explodeSoft(W.p.x,W.p.y,W.p.z,d*.5);return d*2}}
  if(mb.frozenT>0){mb.frozenT=0;reactShow('shatter',mb,2);return d*2}
  if(mb.fireT>0){mb.fireT=0;reactShow('overload',mb);explodeSoft(mb.p.x,mb.p.y+.5,mb.p.z,d*.5);return d}
  if(!conducting&&mobWet(mb)){conducting=true;let n=0;for(const o of mobs)if(o!==mb&&!o.dead&&!o.tame&&!o.owned&&o.p.distanceTo(mb.p)<7&&mobWet(o)){hurtMob(o,Math.round(d*.6),null);n++;
      const pts=[new THREE.Vector3(mb.p.x,mb.p.y+.8,mb.p.z),new THREE.Vector3(o.p.x,o.p.y+.8,o.p.z)];const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0xe0c0ff}));scene.add(l);setTimeout(()=>{scene.remove(l);l.geometry.dispose()},200)}
    conducting=false;if(n)reactShow('conduct',mb)}return d}
function explodeSoft(x,y,z,dmg){for(let k=0;k<20;k++){const a=k/20*6.28;glowBurst(x+Math.cos(a)*2,y,z+Math.sin(a)*2,k%2?0xff60c0:0xffa040,2,1.5)}snd('boom');camShake=Math.max(camShake||0,.3);
  for(const m of mobs)if(!m.dead&&!m.tame&&!m.owned){const q=Math.hypot(m.p.x-x,m.p.z-z);if(q<3.5){hurtMob(m,Math.round(dmg),null);if(m.v){m.v.x+=(m.p.x-x)/(q||1)*6;m.v.z+=(m.p.z-z)/(q||1)*6;m.v.y=5}}}}
