'use strict';
/* 海底遺跡：深海底部半埋著海晶石砌成的古老廢墟，柱頂有發光的海燈，中央藏著寶箱 */
const ruinKeys=new Set();
const RLOOT=[[TIDE,1,1,.25],[GINGOT,2,5,.6],[EMERALD,2,6,.6],[PRISM,4,10,.6],[SEALAN,1,3,.5],[PO_BREATH,1,2,.5],[FISH,2,6,.5],[SCUTE,1,3,.4],[DIAMOND,1,2,.2],[NAMETAG,1,1,.15],[TRIDENT,1,1,.3],[SPONGE,1,3,.45]];
function ruinChunk(cx,cz){if(inNether(cx*CS)||inVoid(cx*CS))return false;const rx=Math.floor(cx/4),rz=Math.floor(cz/4);if(hash(rx,181,rz)>=.55)return false;
  if(cx!==rx*4+Math.floor(hash(rx,182,rz)*4)||cz!==rz*4+Math.floor(hash(rx,183,rz)*4))return false;
  for(const[x,z]of[[4,4],[11,4],[4,11],[11,11],[8,8]])if(column(cx*16+x,cz*16+z).h>SEA-9)return false;return true}
function oceanRuin(ch){if(!ruinChunk(ch.cx,ch.cz))return;const d=ch.data,X0=ch.cx*CS,Z0=ch.cz*CS,S=(x,y,z,b)=>{if(y>0&&y<H)d[x+z*CS+y*CSCS]=b};
  let y0=99;for(let x=4;x<=12;x+=4)for(let z=4;z<=12;z+=4)y0=Math.min(y0,column(X0+x,Z0+z).h);y0=Math.max(4,y0);
  const R=3+Math.floor(hash(X0,184,Z0)*2),wear=.15+hash(X0,185,Z0)*.25;
  for(let x=8-R;x<=8+R;x++)for(let z=8-R;z<=8+R;z++){const edge=Math.abs(x-8)===R||Math.abs(z-8)===R,corner=Math.abs(x-8)===R&&Math.abs(z-8)===R;
    for(let y=y0-1;y<=y0;y++)S(x,y,z,hash(X0+x,y,Z0+z)<.2?COBBLE:PRISM);
    const wh=corner?4+Math.floor(hash(X0+x,186,Z0+z)*3):edge?1+Math.floor(hash(X0+x,187,Z0+z)*3):0;
    for(let k=1;k<=6;k++){const y=y0+k;let b=y<=SEA?WATER:AIR;if(k<=wh&&!(hash(X0+x,y,Z0+z)<wear&&!corner))b=PRISM;S(x,y,z,b)}
    if(corner&&hash(X0+x,188,Z0+z)<.7)S(x,y0+wh+1,z,SEALAN)}
  // 中央的祭壇與寶箱
  S(8,y0+1,8,PRISM);S(8,y0+2,8,CHEST);const k=MK(X0+8,y0+2,Z0+8);ruinKeys.add(k);if(!meta.has(k))meta.set(k,0);
  for(const[x,z]of[[7,8],[9,8],[8,7],[8,9]])if(hash(X0+x,189,Z0+z)<.5)S(x,y0+1,z,SEALAN)}
function fillRuin(c){for(const[id,a,b,p]of RLOOT)if(Math.random()<p){let i;do i=Math.random()*27|0;while(c.s[i]);c.s[i]=id===TRIDENT?{id,n:1,d:150+Math.floor(Math.random()*100)}:{id,n:a+Math.floor(Math.random()*(b-a+1))}}achieve('ruin')}
