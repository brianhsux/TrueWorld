'use strict';
/* 道路：柏油路、分隔線、斑馬線；拿著鋪路滾筒走路或開越野車，腳下就會鋪出一條平的路，中間自動畫虛線。
   滾筒只動天然的方塊：低的地方填起來、高的地方削掉、路上的草和樹葉清掉，碰到樹幹和建築會停下。
   分隔線和斑馬線有兩個方向，另一個方向的編號是加 1；寬度存在 ST.rdw */
const RODS=new Set([ROAD,ROADL,ROADL+1,ROADX,ROADX+1]),RODNAT=new Set([GRASS,DIRT,SAND,RSAND,STONE,SNOW,SNOWB,SANDSTONE,MOSS,MGRASS,FARMLAND,TERRA,TERRA+1,TERRA+2,TERRA+3]),RODW=[0,3,5,7];
let rodP=null,rodAx=-1,rodTold=0,rodN=0;
const isRoad=b=>RODS.has(b),rodDrop=b=>b===BRZ1?BRZ0:b===LPOST||b===LHEAD||b===LHEAD+1?STLAMP:b===ROADL+1?ROADL:b===ROADX+1?ROADX:b,rodTurn=b=>b===ROADL||b===ROADX?b+1:b===ROADL+1||b===ROADX+1?b-1:b;
const rodFoot=()=>P.ground&&isRoad(getBlock(Math.floor(P.p.x),Math.floor(P.p.y-.05),Math.floor(P.p.z)));
/* 手動放的時候：線順著面向的方向，斑馬線讓人直著走過去 */
const rodPlace=id=>{const X=Math.abs(Math.sin(P.yaw))>Math.SQRT1_2;return id===ROADL?ROADL+(X?1:0):id===ROADX?ROADX+(X?1:0):id};
const rodClear=b=>b!==AIR&&!isLiq(b)&&(isPlant(b)||b===TALLGRASS||BL[b].shape==='cross'||isLeaf(b)||RODNAT.has(b));
const isLeaf=b=>b===LEAVES||b===PINE||isMapleLeaf(b);
/* 鋪一格；y 是路面方塊的高度。回傳 1 鋪好、0 不用鋪、-1 沒材料、-2 擋住 */
function rodCell(x,y,z,id){const b=getBlock(x,y,z);if(isRoad(b)){return 0}if(b!==AIR&&!RODNAT.has(b)&&!isPlant(b)&&b!==WATER)return-2;for(let k=1;k<=3;k++){const c=getBlock(x,y+k,z);if(c!==AIR&&!rodClear(c))return-2}
  if(survival()&&countItem(ROAD)<1)return-1;if(survival())takeItem(ROAD,1);for(let k=1;k<=3;k++)if(getBlock(x,y+k,z)!==AIR){plants.delete(MK(x,y+k,z));setBlock(x,y+k,z,AIR)}if(b===WATER)flowDist.delete(MK(x,y,z));plants.delete(MK(x,y,z));meta.delete(MK(x,y,z));setBlock(x,y,z,id);
  for(let k=1;k<=3;k++){const c=getBlock(x,y-k,z);if(c!==AIR&&!isPlant(c))break;plants.delete(MK(x,y-k,z));setBlock(x,y-k,z,DIRT)}rodN++;return 1}
/* 從上一格走到這一格：垂直前進方向鋪一整排 */
function rodStep(x,y,z,dx,dz){const w=RODW[ST.rdw|0],r=w>>1,ax=dx?0:2;let n=0,out=0,block=0;const lay=(a,b,id)=>{const q=rodCell(a,y,b,id);if(q===1)n++;else if(q===-1)out=1;else if(q===-2)block++};
  batch(()=>{if(rodAx>=0&&rodAx!==ax){for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)lay(x+a,z+b,ROAD)}else for(let u=-r;u<=r;u++){const a=ax?x+u:x,b=ax?z:z+u,q=ax?z:x;lay(a,b,!u&&(q&3)<2&&w>3?ROADL+(ax?0:1):ROAD)}});rodAx=ax;
  if(n){dirtySave=true;if(ac)try{noiseHit(.14,260,.06,.7)}catch(e){}for(let i=0;i<3;i++)glowBurst(x+Math.random(),y+1.1,z+Math.random(),0x8a8a90,1,.6);achieve('road');ST.rod=(ST.rod||0)+n;if(ST.rod>=1000)achieve('road1k')}
  if(out&&performance.now()-rodTold>4000){rodTold=performance.now();toast('柏油路用完了')}return n}
function rodUse(){const S=ST.rdw=((ST.rdw|0)+1)%4;rodP=null;rodAx=-1;dirtySave=true;snd('click');swing();toast(S?'滾筒開始鋪路，寬 '+RODW[S]+' 格':'滾筒收起來了')}
function tickRoad(){const s=inv[slot],car=inBgy()?P.riding:null;if(!s||s.id!==PAVER||!(ST.rdw|0)||dead||P.fly||P.water||P.riding&&!car){rodP=null;rodAx=-1;return}if(!(car?car.gr:P.ground))return;const p=car?car.pos:P.p,x=Math.floor(p.x),z=Math.floor(p.z);let y=Math.floor(p.y-.05);
  if(!SOLID[getBlock(x,y,z)]){rodP=rodP&&[x,y,z];return}if(!rodP){rodP=[x,y,z];return}let[a,Y,b]=rodP;if(a===x&&b===z)return;if(Math.abs(x-a)+Math.abs(z-b)>12){rodP=[x,y,z];return}
  if(Math.abs(y-Y)>1)Y=y;let g=0;while((a!==x||b!==z)&&g++<14){const dx=x-a,dz=z-b;let ux=0,uz=0;/* 斜著走的時候，先沿著原本的方向走完 */if(rodAx===0?dx!==0:rodAx===2?dz===0:Math.abs(dx)>=Math.abs(dz))ux=Math.sign(dx);else uz=Math.sign(dz);a+=ux;b+=uz;rodStep(a,y,b,ux,uz)}
  rodP=[x,y,z];if(!car&&P.p.y<y+1&&SOLID[getBlock(x,y,z)])unstick()}
addEventListener('load',()=>{const tf=tickFurn;tickFurn=function(dt){tf(dt);tickRoad()};const nw=newWorld;newWorld=function(...a){rodP=null;rodAx=-1;return nw(...a)}});
