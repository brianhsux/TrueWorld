'use strict';
/* 紫水晶晶洞（地底的空心石球）與望遠鏡 */
function geode(ch){const{cx,cz}=ch;if(hash(cx,131,cz)>=.07||inNether(cx*CS))return;
  const d=ch.data,R=3.6+hash(cx,132,cz)*1.6,oy=10+Math.floor(hash(cx,133,cz)*16),ox=8,oz=8,top=ch.hmap?Math.min(...[ch.hmap[8+8*CS]]):H;
  if(oy+R+3>=column(cx*CS+8,cz*CS+8).h)return;
  const r0=Math.ceil(R);
  for(let y=oy-r0;y<=oy+r0;y++)for(let z=oz-r0;z<=oz+r0;z++)for(let x=ox-r0;x<=ox+r0;x++){const dd=Math.hypot(x-ox,(y-oy)*1.1,z-oz);if(dd>R||y<2)continue;
    const i=x+z*CS+y*CSCS,b=d[i];if(b===AIR||b===WATER||b===LAVA||b===BEDROCK)continue;
    d[i]=dd>R-.9?CALCITE:dd>R-1.8?AMETHYST:AIR}
  // 內壁長晶簇
  for(let y=oy-r0;y<=oy+r0;y++)for(let z=oz-r0;z<=oz+r0;z++)for(let x=ox-r0;x<=ox+r0;x++){const i=x+z*CS+y*CSCS;if(d[i]!==AIR||Math.hypot(x-ox,(y-oy)*1.1,z-oz)>R-1.6)continue;
    let adj=false;for(const[ax,ay,az]of[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){const X=x+ax,Y=y+ay,Z=z+az;if(X<0||Z<0||X>=CS||Z>=CS)continue;if(d[X+Z*CS+Y*CSCS]===AMETHYST){adj=true;break}}
    if(adj&&hash(cx*CS+x,y*7,cz*CS+z)<.22)d[i]=AMCLUSTER}}
/* 望遠鏡：按住右鍵（手機長按）放大 */
let spyT=0;
const spying=()=>spyT>0&&inv[slot]&&inv[slot].id=== SPYGLASS&&ui===null&&!dead;
function useSpy(){if(spyT<=0)snd('pop');spyT=.32}
function tickSpy(dt){spyT=Math.max(0,spyT-dt);$('#spy').hidden=!spying()}
