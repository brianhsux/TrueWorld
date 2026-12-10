'use strict';
/* 沙漠神殿：砂岩階梯金字塔，地板中央的洞通往藏寶密室，密室地板的壓力板底下埋著炸藥 */
const templeKeys=new Set(),trapKeys=new Set();
const TEMPLOOT=[[DIAMOND,1,3,.35],[EMERALD,2,5,.6],[GINGOT,2,6,.6],[IINGOT,1,5,.6],[BONE,2,6,.7],[ROTTEN,3,7,.7],[POWDER,2,5,.5],[MAP,1,1,.25],[DISC0+2,1,1,.3],[GLIDER,1,1,.06]];
function templeChunk(cx,cz){if(hash(cx,141,cz)>=.06||inNether(cx*CS))return false;
  const X0=cx*CS,Z0=cz*CS,c=column(X0+7,Z0+7);if(c.bio!=='desert'||c.h<=SEA+1)return false;
  for(const[a,b]of[[1,1],[13,1],[1,13],[13,13]]){const q=column(X0+a,Z0+b);if(q.bio!=='desert'||Math.abs(q.h-c.h)>3)return false}
  return!villageAt(cx,cz)}
function temple(ch){if(!templeChunk(ch.cx,ch.cz))return;
  const d=ch.data,X0=ch.cx*CS,Z0=ch.cz*CS,y0=column(X0+7,Z0+7).h;if(y0-12<3||y0+9>=H)return;
  const S=(dx,y,dz,b)=>{const x=7+dx,z=7+dz;if(x<0||z<0||x>=CS||z>=CS||y<1||y>=H)return;d[x+z*CS+y*CSCS]=b};
  // 地基：往下填到地面，免得懸空
  for(let dz=-6;dz<=6;dz++)for(let dx=-6;dx<=6;dx++)for(let y=y0;y>y0-5;y--)S(dx,y,dz,SANDSTONE);
  // 階梯金字塔
  for(let k=0;k<=6;k++){const r=6-k;for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++)S(dx,y0+1+k,dz,(k===6||(Math.abs(dx)===r&&Math.abs(dz)===r&&k%2===0))?CSAND:SANDSTONE)}
  // 清空金字塔上方
  for(let dz=-7;dz<=7;dz++)for(let dx=-7;dx<=7;dx++)for(let y=y0+1;y<y0+12;y++){const r=Math.max(Math.abs(dx),Math.abs(dz)),k=y-y0-1;if(r>6-k||r===7)S(dx,y,dz,AIR)}
  // 大廳
  for(let dz=-3;dz<=3;dz++)for(let dx=-3;dx<=3;dx++)for(let y=y0+1;y<=y0+3;y++)S(dx,y,dz,AIR);
  for(const[a,b]of[[-3,-3],[3,-3],[-3,3],[3,3]])for(let y=y0+1;y<=y0+3;y++)S(a,y,b,CSAND);
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)if(dx||dz)S(dx,y0,dz,DYE_W(dx,dz));
  // 入口（-z 面）
  for(let dz=-6;dz<=-4;dz++)for(let y=y0+1;y<=y0+2;y++)S(0,y,dz,AIR);S(-1,y0+3,-4,CSAND);S(1,y0+3,-4,CSAND);
  S(0,y0+1,-4,TORCH);
  // 中央的洞與密室
  for(let y=y0-8;y<=y0;y++)S(0,y,0,AIR);
  const cy=y0-11;for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){for(let y=cy;y<=cy+3;y++)S(dx,y,dz,(Math.abs(dx)===2||Math.abs(dz)===2||y===cy+3)?SANDSTONE:AIR);S(dx,cy-1,dz,SANDSTONE)}
  S(0,cy+3,0,AIR);
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)S(dx,cy-1,dz,TNT);
  S(0,cy,0,PLATE);trapKeys.add(MK(X0+7,cy,Z0+7));
  for(const[a,b,f]of[[-1,0,1],[1,0,0],[0,-1,5],[0,1,4]]){S(a,cy,b,CHEST);const k=MK(X0+7+a,cy,Z0+7+b);templeKeys.add(k);if(!meta.has(k))meta.set(k,f)}}
// 大廳地板的花紋：橘、藍兩色羊毛
function DYE_W(dx,dz){return(dx&&dz)?RWOOL+1:RWOOL+2}
function fillTemple(c){for(const[id,a,b,p]of TEMPLOOT)if(Math.random()<p){let i;do i=Math.random()*27|0;while(c.s[i]);c.s[i]=id===GLIDER?{id,n:1,d:300}:{id,n:a+Math.floor(Math.random()*(b-a+1))}}achieve('temple')}
function tickTemple(){if(!trapKeys.size)return;const x=Math.floor(P.p.x),y=Math.floor(P.p.y+.05),z=Math.floor(P.p.z),k=MK(x,y,z);
  if(!trapKeys.has(k)||getBlock(x,y,z)!==PLATE)return;trapKeys.delete(k);
  let n=0;for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)if(getBlock(x+dx,y-1,z+dz)===TNT){igniteTNT(x+dx,y-1,z+dz,1.2);n++}
  if(n)toast('喀嚓…腳下傳來嘶嘶聲！快跑！')}
