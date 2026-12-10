'use strict';
/* 叢林樹屋：巨木上搭著一圈木平台和一間小屋，樹幹旁有梯子，屋裡有寶箱 */
const treeKeys=new Set();
const THLOOT=[[MELONS,3,8,.6],[BAMBOO,4,10,.5],[PO_JUMP,1,2,.4],[MAP,1,1,.4],[GINGOT,1,4,.5],[EMERALD,1,4,.5],[LEATHER,2,5,.4],[ARROW,6,16,.5],[BOW,1,1,.2],[BERRY,3,8,.3]];
function treeChunk(cx,cz){if(inNether(cx*CS)||inVoid(cx*CS))return false;const rx=Math.floor(cx/5),rz=Math.floor(cz/5);if(hash(rx,201,rz)>=.55)return false;
  if(cx!==rx*5+Math.floor(hash(rx,202,rz)*5)||cz!==rz*5+Math.floor(hash(rx,203,rz)*5))return false;
  const c=column(cx*16+8,cz*16+8);return c.bio==='jungle'&&c.h>SEA+2&&c.h<H-26}
function treehouse(ch){if(!treeChunk(ch.cx,ch.cz))return;const d=ch.data,X0=ch.cx*CS,Z0=ch.cz*CS,S=(x,y,z,b)=>{if(x>=0&&x<CS&&z>=0&&z<CS&&y>0&&y<H)d[x+z*CS+y*CSCS]=b};
  const g=column(X0+8,Z0+8).h,PY=g+10,TOP=g+17;
  for(let y=g-2;y<=TOP;y++)for(const[a,b]of[[8,8],[9,8],[8,9],[9,9]])S(a,y,b,LOG);
  // 平台與欄杆
  for(let x=4;x<=13;x++)for(let z=4;z<=13;z++){const e=x===4||x===13||z===4||z===13;if(x>=8&&x<=9&&z>=8&&z<=9)continue;S(x,PY,z,PLANKS);for(let y=PY+1;y<=PY+6;y++)S(x,y,z,AIR);if(e)S(x,PY+1,z,FENCE)}
  // 小屋（樹幹北側）
  for(let x=5;x<=12;x++)for(let z=5;z<=7;z++)for(let y=PY+1;y<=PY+3;y++){const wall=x===5||x===12||z===5;S(x,y,z,wall?(y===PY+2&&(x===7||x===10)&&z===5?GLASS:PLANKS):AIR)}
  for(let x=4;x<=13;x++)for(let z=4;z<=8;z++)S(x,PY+4,z,LEAVES);
  S(6,PY+1,6,CHEST);const ck=MK(X0+6,PY+1,Z0+6);treeKeys.add(ck);if(!meta.has(ck))meta.set(ck,2);
  S(11,PY+1,6,TORCH);
  // 樹冠
  for(let dy=0;dy<=3;dy++){const r=dy===3?2:4;for(let x=8-r;x<=9+r;x++)for(let z=8-r;z<=9+r;z++){if((x-8.5)**2+(z-8.5)**2>r*r+1)continue;const y=TOP-1+dy;if(d[x+z*CS+y*CSCS]===AIR)S(x,y,z,LEAVES)}}
  // 梯子：樹幹南側，從地面到平台
  for(let y=g+1;y<=PY;y++){S(8,y,10,LADDER);meta.set(MK(X0+8,y,Z0+10),0)}S(8,PY+1,10,AIR)}
function fillTree(c){for(const[id,a,b,p]of THLOOT)if(Math.random()<p){let i;do i=Math.random()*27|0;while(c.s[i]);c.s[i]={id,n:a+Math.floor(Math.random()*(b-a+1))}}achieve('treehouse')}
