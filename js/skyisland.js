'use strict';
/* 浮空島：每 8×8 區塊有機會在天上漂著一座長草的小島，島上有一棵樹和一個寶箱 */
const skyKeys=new Set();
const SKYLOOT=[[GLIDER,1,1,.35],[ROCKET,3,8,.6],[DIAMOND,1,3,.5],[GINGOT,2,6,.6],[FEATHER,4,10,.6],[APPLE,2,5,.6],[PO_JUMP,1,2,.4],[EMERALD,2,5,.5],[SEYE,1,1,.15]];
function skyIslandAt(rx,rz){if(hash(rx,171,rz)>=.45)return null;const x=rx*128+24+Math.floor(hash(rx,172,rz)*80),z=rz*128+24+Math.floor(hash(rx,173,rz)*80);
  if(inNether(x)||inVoid(x))return null;const c=column(x,z);if(c.h>=60)return null;return{x,z,y:74+Math.floor(hash(rx,174,rz)*12),R:6+Math.floor(hash(rx,175,rz)*5)}}
function skyIsland(ch){const X0=ch.cx*CS,Z0=ch.cz*CS,d=ch.data,rx0=Math.floor(X0/128),rz0=Math.floor(Z0/128);
  for(let rx=rx0-1;rx<=rx0+1;rx++)for(let rz=rz0-1;rz<=rz0+1;rz++){const I=skyIslandAt(rx,rz);if(!I)continue;
    if(I.x+I.R+3<X0||I.x-I.R-3>=X0+CS||I.z+I.R+3<Z0||I.z-I.R-3>=Z0+CS)continue;
    const put=(wx,y,wz,b,force)=>{const lx=wx-X0,lz=wz-Z0;if(lx<0||lz<0||lx>=CS||lz>=CS||y<1||y>=H)return;const i=lx+lz*CS+y*CSCS;if(force||d[i]===AIR)d[i]=b};
    for(let lz=0;lz<CS;lz++)for(let lx=0;lx<CS;lx++){const wx=X0+lx,wz=Z0+lz,dd=Math.hypot(wx-I.x,wz-I.z)/(I.R*(1+N.c.n2(wx/6,wz/6)*.18));if(dd>=1)continue;
      const top=I.y+Math.round(1-dd*1.5),bot=I.y-Math.round((1-dd*dd)*I.R*.9);
      for(let y=bot;y<=top;y++)put(wx,y,wz,y===top?GRASS:y>=top-2?DIRT:(hash(wx,y,wz)<.04?(hash(wx,y+1,wz)<.5?COAL:IRON):STONE),1);
      if(hash(wx,176,wz)<.12&&dd>.25)put(wx,top+1,wz,hash(wx,177,wz)<.7?TALLGRASS:FLOWER_Y)}
    const ty=I.y+1;for(let y=ty;y<=ty+4;y++)put(I.x,y,I.z,LOG,1);
    for(let dy=3;dy<=6;dy++){const rad=dy>=6?1:2;for(let dz=-rad;dz<=rad;dz++)for(let dx=-rad;dx<=rad;dx++)if(dx*dx+dz*dz<=rad*rad+1)put(I.x+dx,ty+dy-1,I.z+dz,LEAVES)}
    const cx=I.x+2,cz=I.z+1;if(cx>=X0&&cx<X0+CS&&cz>=Z0&&cz<Z0+CS){put(cx,ty,cz,CHEST,1);const k=MK(cx,ty,cz);skyKeys.add(k);if(!meta.has(k))meta.set(k,4)}}}
function fillSky(c){for(const[id,a,b,p]of SKYLOOT)if(Math.random()<p){let i;do i=Math.random()*27|0;while(c.s[i]);c.s[i]=id===GLIDER?{id,n:1,d:300}:{id,n:a+Math.floor(Math.random()*(b-a+1))}}achieve('sky')}
