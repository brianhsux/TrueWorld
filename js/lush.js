'use strict';
/* 繁茂洞穴：有些地底洞穴長滿青苔，天花板垂著會發光的螢光莓藤，地上有草叢 */
function lushChunk(cx,cz){if(inNether(cx*CS)||inVoid(cx*CS))return false;return hash(Math.floor(cx/3),241,Math.floor(cz/3))<.22}
function lushCave(ch){if(!lushChunk(ch.cx,ch.cz))return;const d=ch.data,I=(x,y,z)=>x+z*CS+y*CSCS,r=rng(ch.cx*733+ch.cz*977+241);
  for(let x=0;x<CS;x++)for(let z=0;z<CS;z++){const top=column(ch.cx*CS+x,ch.cz*CS+z).h-6;
    for(let y=6;y<top;y++){if(d[I(x,y,z)]!==AIR)continue;const below=d[I(x,y-1,z)],above=d[I(x,y+1,z)];
      if((below===STONE||below===DIRT||below===COBBLE)&&r()<.85){d[I(x,y-1,z)]=MOSS;if(r()<.22&&d[I(x,y+1,z)]===AIR)d[I(x,y,z)]=TALLGRASS}
      else if(above===STONE&&r()<.1){d[I(x,y+1,z)]=MOSS;let yy=y,n=1+Math.floor(r()*4);while(n-->0&&yy>6&&d[I(x,yy,z)]===AIR){d[I(x,yy,z)]=GLOWVINE;yy--}}}}
  // 小水池：美西螈住的地方
  for(let k=0;k<4;k++){const x=2+Math.floor(r()*12),z=2+Math.floor(r()*12),top=column(ch.cx*CS+x,ch.cz*CS+z).h-6;
    for(let y=7;y<top;y++){if(d[I(x,y,z)]!==MOSS||(d[I(x,y+1,z)]!==AIR&&d[I(x,y+1,z)]!==TALLGRASS))continue;let ok=true;
      for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)if(d[I(x+dx,y-1,z+dz)]===AIR||d[I(x+dx,y,z+dz)]===AIR)ok=false;
      for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++)if(Math.abs(dx)===2||Math.abs(dz)===2){const q=d[I(x+dx,y,z+dz)];if(q===AIR||q===WATER)ok=false}
      if(!ok)continue;for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){d[I(x+dx,y,z+dz)]=WATER;if(d[I(x+dx,y+1,z+dz)]===TALLGRASS)d[I(x+dx,y+1,z+dz)]=AIR}
      axPools.set(K(ch.cx,ch.cz)+':'+k,{x:ch.cx*CS+x,y,z:ch.cz*CS+z});break}}}
/* 美西螈：住在繁茂洞穴的小水池裡。待在牠身邊受傷時會幫你回血，可以用生魚繁殖 */
const axPools=new Map();let axT=0;
function tickAxolotl(dt){axT-=dt;if(axT>0)return;axT=2;
  for(const[k,o]of axPools){if(Math.hypot(o.x-P.p.x,o.y-P.p.y,o.z-P.p.z)>24)continue;if(getBlock(o.x,o.y,o.z)!==WATER)continue;
    let n=0;for(const m of mobs)if(m.type==='axolotl'&&m.p.distanceTo(new THREE.Vector3(o.x,o.y,o.z))<8)n++;
    if(n<2&&!o.done){spawnMob('axolotl',o.x+.5,o.y+.1,o.z+.5);if(n>=1)o.done=1}}
  if(survival()&&P.hp<20)for(const m of mobs)if(m.type==='axolotl'&&!m.dead&&m.p.distanceTo(P.p)<6){if((P.fx.regen||0)<3){P.fx.regen=6;fxKey='';toast('🦎 美西螈在幫你回復生命')}achieve('axolotl');break}}
