'use strict';
/* 冰屋：雪地上的雪磚圓頂小屋，裡面有工作台、熔爐和燈籠；黑色地毯底下藏著一條梯子通往地窖寶箱 */
const iglooKeys=new Set();
const IGLOOT=[[APPLE,2,5,.6],[IINGOT,2,6,.7],[COALI,4,12,.8],[FISH_C,2,6,.6],[EMERALD,1,3,.5],[PO_HEAL,1,1,.4],[BREAD,2,5,.6],[DIAMOND,1,2,.2]];
function iglooChunk(cx,cz){if(inNether(cx*CS)||inVoid(cx*CS))return false;const rx=Math.floor(cx/5),rz=Math.floor(cz/5);if(hash(rx,211,rz)>=.6)return false;
  if(cx!==rx*5+Math.floor(hash(rx,212,rz)*5)||cz!==rz*5+Math.floor(hash(rx,213,rz)*5))return false;
  const c=column(cx*16+8,cz*16+8);if(c.bio!=='taiga'||c.h<=SEA+1||c.h>=H-12)return false;for(const[a,b]of[[3,3],[13,13],[3,13],[13,3],[8,14]])if(Math.abs(column(cx*16+a,cz*16+b).h-c.h)>1)return false;return true}
function igloo(ch){if(!iglooChunk(ch.cx,ch.cz))return;const d=ch.data,S=(x,y,z,b)=>{if(x>=0&&x<CS&&z>=0&&z<CS&&y>0&&y<H)d[x+z*CS+y*CSCS]=b};
  const X0=ch.cx*CS,Z0=ch.cz*CS,g=column(X0+8,Z0+8).h;
  // 地基與圓頂
  for(let x=3;x<=13;x++)for(let z=3;z<=13;z++){const r=Math.hypot(x-8,z-8);if(r>5.4)continue;
    for(let y=g-2;y<=g;y++)S(x,y,z,SNOWB);
    for(let y=g+1;y<=g+5;y++){const dy=y-g-.5,rr=Math.hypot(r,dy*1.15);S(x,y,z,rr>5.4?AIR:rr>4.3?SNOWB:AIR)}
    if(r<=4.3)S(x,g,z,(x+z)%2?WOOL:RWOOL)}
  // 入口（南側）
  for(let z=12;z<=14;z++){S(8,g+1,z,AIR);S(8,g+2,z,AIR);S(8,g,z,SNOWB)}for(const x of[7,9])for(let y=g+1;y<=g+3;y++)S(x,y,14,SNOWB);S(8,g+3,14,SNOWB);
  S(5,g+1,7,CRAFT);S(5,g+1,9,FURNACE);S(11,g+1,8,LANTERN);
  // 地毯下的密道
  S(10,g,6,KWOOL);for(let y=g-7;y<g;y++){S(10,y,6,LADDER);meta.set(MK(X0+10,y,Z0+6),0)}
  for(let x=8;x<=12;x++)for(let z=3;z<=6;z++)for(let y=g-9;y<=g-6;y++){const wall=x===8||x===12||z===3||y===g-9||y===g-6;S(x,y,z,wall?COBBLE:AIR)}
  for(let y=g-8;y<g-6;y++){S(10,y,6,LADDER);meta.set(MK(X0+10,y,Z0+6),0)}
  S(9,g-8,4,CHEST);const ck=MK(X0+9,g-8,Z0+4);iglooKeys.add(ck);if(!meta.has(ck))meta.set(ck,0);S(11,g-8,4,LANTERN)}
function fillIgloo(c){for(const[id,a,b,p]of IGLOOT)if(Math.random()<p){let i;do i=Math.random()*27|0;while(c.s[i]);c.s[i]={id,n:a+Math.floor(Math.random()*(b-a+1))}}achieve('igloo')}
