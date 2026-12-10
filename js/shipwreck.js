'use strict';
/* 沉船：深海海底躺著破舊的木船，船頭船尾各有一個寶箱，可能找到潮汐護符 */
const shipKeys=new Set();
const SLOOT=[[TIDE,1,1,.35],[MAP,1,1,.5],[EMERALD,1,5,.6],[GINGOT,2,6,.6],[IINGOT,3,8,.7],[DIAMOND,1,2,.25],[POTATO,3,8,.5],[CARROT,2,6,.5],[PAPER,2,8,.5],[COMPASS,1,1,.3],[PO_BREATH,1,2,.4],[ROTTEN,2,5,.5]];
function shipChunk(cx,cz){if(inNether(cx*CS)||inVoid(cx*CS))return false;const rx=Math.floor(cx/5),rz=Math.floor(cz/5);if(hash(rx,141,rz)>=.6)return false;
  if(cx!==rx*5+Math.floor(hash(rx,142,rz)*5)||cz!==rz*5+Math.floor(hash(rx,143,rz)*5))return false;
  for(const[x,z]of[[3,8],[8,8],[13,8]])if(column(cx*16+x,cz*16+z).h>SEA-6)return false;return true}
function shipwreck(ch){if(!shipChunk(ch.cx,ch.cz))return;const d=ch.data,X0=ch.cx*CS,Z0=ch.cz*CS,S=(x,y,z,b)=>{if(y>0&&y<H)d[x+z*CS+y*CSCS]=b};
  let y0=99;for(const x of[3,8,13])y0=Math.min(y0,column(X0+x,Z0+8).h);y0=Math.max(4,y0);
  const tilt=hash(X0,144,Z0)<.5?1:0,broken=hash(X0,145,Z0)*0.35;
  for(let x=2;x<=14;x++){const end=x<=3||x>=13,lift=tilt&&x>9?1:0;
    for(let k=0;k<=3;k++){const y=y0+k+lift,half=k===0?1:(end?1:2)+(k>=2&&!end?0:0);
      for(let z=8-half-(k>0?1:0);z<=8+half+(k>0?1:0);z++){const side=Math.abs(z-8)===half+(k>0?1:0),floor=k===0||k===1&&Math.abs(z-8)<=half;
        const hole=hash(X0+x,y,Z0+z)<broken;let b=(side||floor)&&!hole?(k===0?LOG:PLANKS):(y<=SEA?WATER:AIR);
        if(k===3&&!side)b=hash(X0+x,y+7,Z0+z)<.55&&!(x>=6&&x<=10)?PLANKS:(y<=SEA?WATER:AIR);S(x,y,z,b)}}}
  // 桅杆（斷掉一半）
  const mh=3+Math.floor(hash(X0,146,Z0)*5);for(let y=y0+1;y<=y0+3+mh;y++)S(8,y,8,LOG);
  for(const[x,f]of[[4,0],[12,0]]){const y=y0+1+(tilt&&x>9?1:0)+1;S(x,y,8,CHEST);S(x,y-1,8,PLANKS);const k=MK(X0+x,y,Z0+8);shipKeys.add(k);if(!meta.has(k))meta.set(k,x<8?3:1)}}
function fillShip(c){for(const[id,a,b,p]of SLOOT)if(Math.random()<p){let i;do i=Math.random()*27|0;while(c.s[i]);c.s[i]={id,n:a+Math.floor(Math.random()*(b-a+1))}}achieve('ship')}
const hasTide=()=>inv.some(s=>s&&s.id===TIDE);
