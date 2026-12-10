'use strict';
/* 蘑菇島：深海中央偶爾會有一座長滿菌絲的小島，島上有巨型蘑菇和紅色的蘑菇牛；這裡晚上不會生出怪物。拿玻璃瓶對蘑菇牛右鍵可以裝一瓶蘑菇湯 */
const IREG=12,IR=20;
const isleMemo=new Map();
function isleAt(rx,rz){const k=rx+','+rz;if(isleMemo.has(k))return isleMemo.get(k);let v=null;
  if(hash(rx,401,rz)<.6){const cx=rx*IREG+3+Math.floor(hash(rx,402,rz)*(IREG-6)),cz=rz*IREG+3+Math.floor(hash(rx,403,rz)*(IREG-6)),x=cx*CS+8,z=cz*CS+8;
    if(!inNether(x)&&!inVoid(x)){let ok=column(x,z).h<=SEA-3;for(const[a,b]of[[24,0],[-24,0],[0,24],[0,-24],[17,17],[-17,-17],[17,-17],[-17,17]])if(column(x+a,z+b).h>SEA-1)ok=false;if(ok)v={x,z,seed:hash(rx,404,rz)}}}
  if(isleMemo.size>400)isleMemo.clear();isleMemo.set(k,v);return v}
function islesNear(x,z,pad){const r=[],rx0=Math.floor(Math.floor(x/CS)/IREG),rz0=Math.floor(Math.floor(z/CS)/IREG);
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const v=isleAt(rx0+a,rz0+b);if(v&&Math.hypot(v.x-x,v.z-z)<IR+pad)r.push(v)}return r}
function isleH(v,wx,wz){const a=Math.atan2(wz-v.z,wx-v.x),R=IR*(.75+.25*Math.sin(a*3+v.seed*9)),r=Math.hypot(wx-v.x,wz-v.z);if(r>=R)return -1;return SEA+1+Math.round(Math.pow(1-r/R,.7)*6+(hash(wx,405,wz)-.5)*.8)}
function shroomIsle(ch){const X0=ch.cx*CS,Z0=ch.cz*CS,vs=islesNear(X0+8,Z0+8,14);if(!vs.length)return;const d=ch.data,S=(x,y,z,b)=>{if(x>=0&&x<CS&&z>=0&&z<CS&&y>0&&y<H)d[x+z*CS+y*CSCS]=b};
  for(const v of vs){
    for(let x=0;x<CS;x++)for(let z=0;z<CS;z++){const wx=X0+x,wz=Z0+z,h=isleH(v,wx,wz);if(h<=SEA)continue;const g=column(wx,wz).h;
      for(let y=Math.max(1,g-1);y<=h;y++)S(x,y,z,y===h?MYCEL:y>h-3?DIRT:STONE);for(let y=h+1;y<=h+3;y++)S(x,y,z,AIR);
      const n=hash(wx,406,wz);if(n<.03)S(x,h+1,z,n<.015?MUSH_R:MUSH_B)}
    // 巨型蘑菇（跨區塊也能正確畫出）
    const put=(a,b,c,bl)=>S(a-X0,b,c-Z0,bl);
    for(let i=0;i<5;i++){const a=hash(i,407,Math.floor(v.seed*1e5))*6.28,rr=3+hash(i,408,Math.floor(v.seed*1e5))*9,mx=Math.round(v.x+Math.cos(a)*rr),mz=Math.round(v.z+Math.sin(a)*rr),h=isleH(v,mx,mz);
      if(h<=SEA+1)continue;if(Math.abs(mx-(X0+8))>12||Math.abs(mz-(Z0+8))>12)continue;const red=i%2===0;shroomShape(put,mx,h+1,mz,red,red?4+(i%3):5+(i%2))}}}
function tickIsle(){const x=Math.floor(P.p.x),z=Math.floor(P.p.z);if(P.ground&&getBlock(x,Math.floor(P.p.y-.05),z)===MYCEL)achieve('isle')}
