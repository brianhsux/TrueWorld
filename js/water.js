'use strict';
/* 流體：水往旁邊最多流 4 格，岩漿較慢、最多 2 格；兩者相遇會凝固成黑曜石或鵝卵石 */
const flowDist=new Map(),flowQ=[],lavaQ=[];let flowT=0,lavaT=0;
const canFlowInto=b=>b===AIR||(isPlant(b)&&b!==TORCH);
const isLiq=b=>b===WATER||b===LAVA;
const LMAX={[WATER]:4,[LAVA]:2};
const DIR4=[[1,0],[-1,0],[0,1],[0,-1]],DIR6=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
function waterAt(x,y,z){return getBlock(x,y,z)===WATER}
function distOf(x,y,z){const d=flowDist.get(MK(x,y,z));return d==null?0:d}
const qOf=L=>L===LAVA?lavaQ:flowQ;
/* 這格變空了：看看旁邊或上面有沒有流體會流進來 */
function waterCheck(x,y,z){
  if(!canFlowInto(getBlock(x,y,z)))return;
  const up=getBlock(x,y+1,z);if(isLiq(up)){qOf(up).push([x,y,z,distOf(x,y+1,z),up]);return}
  for(const L of[WATER,LAVA]){let best=99;
    for(const[dx,dz]of DIR4)if(getBlock(x+dx,y,z+dz)===L&&!canFlowInto(getBlock(x+dx,y-1,z+dz)))best=Math.min(best,distOf(x+dx,y,z+dz)+1);
    if(best<=LMAX[L]){qOf(L).push([x,y,z,best,L]);return}}}
function spreadFrom(x,y,z,d,L=WATER){
  if(canFlowInto(getBlock(x,y-1,z))){qOf(L).push([x,y-1,z,d,L]);return}
  if(d>=LMAX[L])return;for(const[dx,dz]of DIR4)if(canFlowInto(getBlock(x+dx,y,z+dz)))qOf(L).push([x+dx,y,z+dz,d+1,L])}
/* 水碰到岩漿：岩漿源頭變黑曜石、流動的岩漿變鵝卵石；岩漿流進水邊則自己變鵝卵石。回傳這格是否已凝固 */
function liquidContact(x,y,z,L){
  let hit=false;
  for(const[dx,dy,dz]of DIR6){const nx=x+dx,ny=y+dy,nz=z+dz,nb=getBlock(nx,ny,nz);
    if(L===WATER&&nb===LAVA){const src=!flowDist.has(MK(nx,ny,nz));setBlock(nx,ny,nz,src?OBSIDIAN:COBBLE);flowDist.delete(MK(nx,ny,nz));hit=true}
    else if(L===LAVA&&nb===WATER){setBlock(x,y,z,inSky()&&!flowDist.has(MK(x,y,z))?OBSIDIAN:dy===1?STONE:COBBLE);flowDist.delete(MK(x,y,z));fizz(x,y,z);return true}}
  if(hit)fizz(x,y,z);return false}
function fizz(x,y,z){snd('fizz');burst(x,y+.5,z,SNOW,8,.8)}
function runQ(q,n){
  const now=q.splice(0,Math.min(q.length,n));
  batch(()=>{for(const[x,y,z,d,L]of now){const b=getBlock(x,y,z);if(!canFlowInto(b)||y<1)continue;
    if(!chunks.has(K(x>>4,z>>4)))continue;
    if(isPlant(b)){plants.delete(MK(x,y,z));if(survival()&&L===WATER)for(const[id,c]of drops(b))spawnItem(id,c,x+.5,y+.5,z+.5)}
    setBlock(x,y,z,L);if(d>0)flowDist.set(MK(x,y,z),d);else flowDist.delete(MK(x,y,z));
    if(liquidContact(x,y,z,L))continue;spreadFrom(x,y,z,d,L)}})}
/* 放下流體（鐵桶）：先檢查相遇，再往外流 */
function pourLiquid(x,y,z,L){setBlock(x,y,z,L);flowDist.delete(MK(x,y,z));if(!liquidContact(x,y,z,L))spreadFrom(x,y,z,0,L)}
function tickWater(dt){
  flowT-=dt;if(flowT<=0&&flowQ.length){flowT=.25;runQ(flowQ,48)}
  lavaT-=dt;if(lavaT<=0&&lavaQ.length){lavaT=.8;runQ(lavaQ,32)}}
