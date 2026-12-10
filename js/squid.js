'use strict';
/* 烏賊：在海裡慢慢漂；被打到會噴出一團墨汁，近距離會把視野染黑，然後逃走。掉落的墨囊可以把羊毛染黑 */
const inkDiv=document.createElement('div');inkDiv.style.cssText='position:fixed;inset:0;pointer-events:none;background:radial-gradient(circle,rgba(5,5,12,.75),rgba(0,0,0,.95));opacity:0;transition:opacity .4s';$('#hud').before(inkDiv);
let inkT=0;
function squidInk(mb){const p=mb.p;for(let i=0;i<3;i++)burst(p.x-.5,p.y+.2,p.z-.5,KWOOL,14,1.4);snd('splash');mb.panic=6;mb.ty=-1;
  if(mb.p.distanceTo(P.p)<4.5&&P.eyeWater){inkT=2.5;achieve('ink')}}
function tickSquid(dt){if(inkT>0){inkT-=dt;inkDiv.style.opacity=Math.min(1,inkT/1.5).toFixed(2)}else if(inkDiv.style.opacity!=='0')inkDiv.style.opacity='0'}
function squidSpawn(){let n=0;for(const m of mobs)if(m.type==='squid')n++;if(n>=4)return;
  const a=Math.random()*6.28,r=10+Math.random()*16,x=Math.floor(P.p.x+Math.sin(a)*r),z=Math.floor(P.p.z+Math.cos(a)*r);if(!loadedAt(x,z))return;
  if(getBlock(x,SEA-4,z)!==WATER||getBlock(x,SEA,z)!==WATER)return;spawnMob('squid',x+.5,SEA-3,z+.5)}
