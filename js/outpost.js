'use strict';
/* 強盜哨塔：平原和惡地上的木造高塔，周圍有會射箭的強盜守著；爬梯子上塔頂可以拿到寶箱 */
const postKeys=new Set(),posts=new Map();
const POLOOT=[[ARROW,8,20,.8],[BOW,1,1,.35],[IINGOT,2,6,.7],[EMERALD,2,6,.7],[BREAD,2,6,.5],[PO_HEAL,1,2,.4],[DIAMOND,1,2,.2],[COALI,4,10,.5]];
function postChunk(cx,cz){if(inNether(cx*CS)||inVoid(cx*CS))return false;const rx=Math.floor(cx/7),rz=Math.floor(cz/7);if(hash(rx,221,rz)>=.5)return false;
  if(cx!==rx*7+Math.floor(hash(rx,222,rz)*7)||cz!==rz*7+Math.floor(hash(rx,223,rz)*7))return false;
  const c=column(cx*16+8,cz*16+8);if((c.bio!=='plains'&&c.bio!=='badlands')||c.h<=SEA+1||c.h>=H-20)return false;
  for(const[a,b]of[[4,4],[12,12],[4,12],[12,4]])if(Math.abs(column(cx*16+a,cz*16+b).h-c.h)>2)return false;return true}
function outpost(ch){if(!postChunk(ch.cx,ch.cz))return;const d=ch.data,S=(x,y,z,b)=>{if(x>=0&&x<CS&&z>=0&&z<CS&&y>0&&y<H)d[x+z*CS+y*CSCS]=b};
  const X0=ch.cx*CS,Z0=ch.cz*CS,g=column(X0+8,Z0+8).h,TOP=g+12;
  for(let x=5;x<=11;x++)for(let z=5;z<=11;z++){for(let y=g-3;y<=g;y++)S(x,y,z,COBBLE);
    const edge=x===5||x===11||z===5||z===11,corner=(x===5||x===11)&&(z===5||z===11);
    for(let y=g+1;y<TOP;y++)S(x,y,z,corner?LOG:edge?((y-g)%4===2&&(x===8||z===8)?AIR:PLANKS):AIR);
    // 中間樓板
    if(!edge&&!(x===6&&z===6))S(x,g+6,z,PLANKS)}
  for(let y=g+1;y<=g+2;y++)S(8,y,11,AIR);
  // 塔頂平台（往外伸一格）
  for(let x=4;x<=12;x++)for(let z=4;z<=12;z++){if(x===6&&z===6)continue;S(x,TOP,z,PLANKS);const e=x===4||x===12||z===4||z===12;if(e)S(x,TOP+1,z,FENCE);for(let y=TOP+2;y<=TOP+4;y++)S(x,y,z,AIR)}
  for(const[a,b]of[[4,4],[12,12],[4,12],[12,4]])for(let y=TOP+1;y<=TOP+3;y++)S(a,y,b,LOG);
  for(let x=4;x<=12;x++)for(let z=4;z<=12;z++)S(x,TOP+4,z,(x+z)%2?PLANKS:LOG);
  for(let y=g+1;y<=TOP;y++){S(6,y,6,LADDER);meta.set(MK(X0+6,y,Z0+6),2)}
  S(10,TOP+1,10,CHEST);const ck=MK(X0+10,TOP+1,Z0+10);postKeys.add(ck);if(!meta.has(ck))meta.set(ck,0);S(10,TOP+1,6,LANTERN);
  posts.set(K(ch.cx,ch.cz),{x:X0+8,y:g+1,z:Z0+8,spawned:0})}
function fillPost(c){for(const[id,a,b,p]of POLOOT)if(Math.random()<p){let i;do i=Math.random()*27|0;while(c.s[i]);c.s[i]={id,n:a+Math.floor(Math.random()*(b-a+1))}}achieve('outpost')}
let postT=0;
function tickOutposts(dt){postT-=dt;if(postT>0)return;postT=3;if(diff===0)return;
  for(const[k,o]of posts){const dd=Math.hypot(o.x-P.p.x,o.z-P.p.z);if(dd>48||o.spawned>=8)continue;
    let n=0;for(const m of mobs)if(m.post===k&&!m.dead)n++;if(n>=3)continue;
    const a=Math.random()*6.28,r=5+Math.random()*5,x=Math.floor(o.x+Math.cos(a)*r),z=Math.floor(o.z+Math.sin(a)*r);if(!loadedAt(x,z))continue;
    if(Math.hypot(x-P.p.x,z-P.p.z)<8)continue;const y=groundAt(x,z);if(getBlock(x,y+1,z)!==AIR||getBlock(x,y+2,z)!==AIR)continue;
    const mb=spawnMob('bandit',x+.5,y+1,z+.5);if(mb){mb.post=k;o.spawned++}}}
