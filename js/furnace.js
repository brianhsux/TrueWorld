'use strict';
/* 熔爐：每座熔爐的格子、燃燒與冶煉進度，存在世界座標鍵上 */
const furnaces=new Map();
function getFurnace(key){let f=furnaces.get(key);if(!f){f={s:[null,null,null],burn:0,burnMax:1,prog:0};furnaces.set(key,f)}return f}
function tickFurnaces(dt){
  for(const[key,f]of furnaces){
    const inp=f.s[0],out=SMELT[inp&&inp.id],canOut=!!out&&(!f.s[2]||(f.s[2].id===out&&f.s[2].n<maxStack(out)));
    if(f.burn<=0&&canOut&&f.s[1]&&FUEL[f.s[1].id]){const fid=f.s[1].id;f.burnMax=f.burn=FUEL[fid];f.s[1].n--;if(f.s[1].n<=0)f.s[1]=FUEL_LEFT[fid]?{id:FUEL_LEFT[fid],n:1}:null;dirtySave=true}
    if(f.burn>0){f.burn-=dt;
      if(canOut){f.prog+=dt;if(f.prog>=SMELT_T){f.prog=0;inp.n--;if(inp.n<=0)f.s[0]=null;if(f.s[2])f.s[2].n++;else f.s[2]={id:out,n:1};dirtySave=true}}
      else f.prog=0}
    else{f.burn=0;f.prog=Math.max(0,f.prog-dt*2)}
    // 燃燒狀態改變時換方塊外觀（同時成為光源）
    const[x,y,z]=key.split(',').map(Number),b=getBlock(x,y,z),want=f.burn>0?FURNACE_LIT:FURNACE;
    if((b===FURNACE||b===FURNACE_LIT)&&b!==want)setBlock(x,y,z,want);
    else if(b!==FURNACE&&b!==FURNACE_LIT&&chunks.has(K(x>>4,z>>4))&&!chunks.get(K(x>>4,z>>4)).dirty)furnaces.delete(key)}
  if(curFurn&&ui==='inv'){furnUiT-=dt;if(furnUiT<=0){furnUiT=.15;for(let i=0;i<3;i++)cellsF[i].innerHTML=stackHTML(curFurn.s[i],40);renderFurnBars()}}}
let furnUiT=0;
