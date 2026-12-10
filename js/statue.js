'use strict';
/* 古代石像：草原與山丘上矗立著長滿青苔的巨大石頭人像，面朝南方。傳說石像底下埋著古人的寶藏——往石像正下方挖挖看 */
const stKeys=new Set();
const STLOOT=[[GINGOT,3,8,.8],[DIAMOND,1,3,.5],[EMERALD,2,6,.7],[IINGOT,3,8,.6],[GLOWDUST,3,8,.4],[MAP,1,1,.3],[ROCKET,2,4,.3]];
function stChunk(cx,cz){if(inNether(cx*CS)||inVoid(cx*CS))return null;const rx=Math.floor(cx/8),rz=Math.floor(cz/8);if(hash(rx,901,rz)>=.55)return null;
  if(cx!==rx*8+2+Math.floor(hash(rx,902,rz)*4)||cz!==rz*8+2+Math.floor(hash(rx,903,rz)*4))return null;
  const c=column(cx*16+8,cz*16+8);if((c.bio!=='plains'&&c.bio!=='mount')||c.h<=SEA+1)return null;let lo=1e9,hi=0;for(const[a,b]of[[5,5],[11,5],[5,11],[11,11],[8,8]]){const h=column(cx*16+a,cz*16+b).h;lo=Math.min(lo,h);hi=Math.max(hi,h)}return hi-lo<=4?lo:null}
function statue(ch){const g=stChunk(ch.cx,ch.cz);if(g==null)return;const d=ch.data,S=(x,y,z,b)=>{if(x>=0&&x<CS&&z>=0&&z<CS&&y>0&&y<H)d[x+z*CS+y*CSCS]=b};const X0=ch.cx*CS,Z0=ch.cz*CS;
  const R=(x,y,z)=>hash(X0+x,y*7+3,Z0+z),st=(x,y,z)=>R(x,y,z)<.22?MOSSY:R(x,y,z)<.35?COBBLE:STONE;
  for(let x=2;x<=14;x++)for(let z=2;z<=14;z++){for(let y=g+1;y<=Math.min(H-1,g+20);y++)S(x,y,z,AIR)}
  for(let x=5;x<=11;x++)for(let z=5;z<=10;z++)for(let y=g-2;y<=g;y++)S(x,y,z,COBBLE);
  // 頭部：5 寬、4 深、10 高
  for(let x=6;x<=10;x++)for(let z=6;z<=9;z++)for(let y=g+1;y<=g+10;y++){const top=y>=g+9;if(top&&(x===6||x===10))continue;S(x,y,z,st(x,y,z))}
  // 臉：眉骨、深陷的眼窩、長鼻子、緊閉的嘴
  for(let x=6;x<=10;x++)S(x,g+7,10,SBRICK);S(7,g+6,9,DSTONE);S(9,g+6,9,DSTONE);
  for(let y=g+3;y<=g+6;y++)S(8,y,10,STONE);S(8,g+3,11,STONE);
  for(let x=7;x<=9;x++)S(x,g+2,9,DSTONE);for(let x=6;x<=10;x++)S(x,g+1,10,st(x,1,10));
  // 地底寶藏
  for(let x=7;x<=9;x++)for(let z=6;z<=8;z++)for(let y=g-6;y<=g-4;y++)S(x,y,z,(x===8&&z===7&&y===g-5)?CHEST:y===g-6?GOLD:AIR);
  const k=MK(X0+8,g-5,Z0+7);stKeys.add(k);if(!meta.has(k))meta.set(k,4)}
function fillStatue(c){for(const[id,a,b,p]of STLOOT)if(Math.random()<p){let i;do i=Math.random()*27|0;while(c.s[i]);c.s[i]={id,n:a+Math.floor(Math.random()*(b-a+1))}}achieve('statue')}
