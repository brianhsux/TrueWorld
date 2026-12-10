'use strict';
/* 古代魔法遺跡：主世界零星可見的魔法廢墟。龜裂的石磚與紫水晶地板、斷掉的拱門柱、還在發光的水晶，中央留著一座奧術祭壇，
   旁邊的寶箱常常放著秘境之鑰——這是通往魔法秘境的第一條線索 */
const arcKeys=new Set();
const ARCLOOT=[[RKEY,1,1,.65],[MANASHARD,3,8,.9],[PO_MANA,1,2,.4],[MSEED,2,4,.4],[EMERALD,1,4,.5],[BOOKI,1,2,.5],[MTOME,1,1,.12]];
function arcChunk(cx,cz){const X=cx*CS;if(inNether(X)||inVoid(X)||inMagic(X))return false;const rx=Math.floor(cx/6),rz=Math.floor(cz/6);if(hash(rx,231,rz)>=.45)return false;
  if(cx!==rx*6+Math.floor(hash(rx,232,rz)*6)||cz!==rz*6+Math.floor(hash(rx,233,rz)*6))return false;const c=column(cx*16+8,cz*16+8);if(c.h<=SEA+1||c.h>=H-14)return false;
  for(const[a,b]of[[4,4],[12,12],[4,12],[12,4]])if(Math.abs(column(cx*16+a,cz*16+b).h-c.h)>2)return false;return true}
function arcRuin(ch){if(!arcChunk(ch.cx,ch.cz))return;const d=ch.data,X0=ch.cx*CS,Z0=ch.cz*CS,g=column(X0+8,Z0+8).h,S=(x,y,z,b)=>{if(x>=0&&x<CS&&z>=0&&z<CS&&y>0&&y<H)d[x+z*CS+y*CSCS]=b};
  for(let z=3;z<=13;z++)for(let x=3;x<=13;x++){const r=Math.hypot(x-8,z-8);if(r>5.2)continue;const h=hash(X0+x,g,Z0+z);
    for(let y=g-2;y<g;y++)S(x,y,z,STONE);S(x,g,z,h<.12?GRASS:h<.5?SBRICK:h<.8?AMETHYST:COBBLE);for(let y=g+1;y<g+8;y++)S(x,y,z,AIR)}
  for(let y=g+1;y<=g+6;y++)S(5,y,8,y===g+4?MCRYST:SBRICK);for(let y=g+1;y<=g+3;y++)S(11,y,8,SBRICK);S(11,g+4,8,AMETHYST);
  for(let x=5;x<=8;x++)S(x,g+7-(x===8?1:0),8,x===8?AMETHYST:SBRICK);S(12,g+1,9,SBRICK);S(13,g+1,7,AMETHYST);S(4,g+1,5,COBBLE);
  S(8,g+1,8,ARCANE);for(const[x,z]of[[6,6],[10,10],[10,6]])S(x,g+1,z,MCRYST);
  S(8,g+1,11,CHEST);const key=MK(X0+8,g+1,Z0+11);arcKeys.add(key);if(!meta.has(key))meta.set(key,2)}
function fillArc(c){for(const[id,a,b,p]of ARCLOOT)if(Math.random()<p){let i;do i=Math.random()*27|0;while(c.s[i]);c.s[i]={id,n:a+Math.floor(Math.random()*(b-a+1))}}
  if(Math.random()<.4){const w=[WFIRE,WFROST,WHEAL,WBLINK][Math.random()*4|0];let i;do i=Math.random()*27|0;while(c.s[i]);c.s[i]={id:w,n:1}}achieve('arcruin')}
