'use strict';
/* 巨型蘑菇：紅色是圓頂，棕色是平頂；長在沼澤和針葉林，也可以對蘑菇灑骨粉長出來 */
function shroomShape(put,x,y,z,red,th){
  for(let k=0;k<th;k++)put(x,y+k,z,MSTEM,1);const top=y+th;
  if(red){for(let k=-3;k<=-1;k++)for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++){if(Math.abs(dx)===2&&Math.abs(dz)===2)continue;if(Math.abs(dx)===2||Math.abs(dz)===2)put(x+dx,top+k+1,z+dz,MCAP_R,1)}
    for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)put(x+dx,top,z+dz,MCAP_R,1)}
  else for(let dx=-3;dx<=3;dx++)for(let dz=-3;dz<=3;dz++){if(Math.abs(dx)===3&&Math.abs(dz)===3)continue;put(x+dx,top,z+dz,MCAP_B,1)}}
function growShroom(x,y,z,b){const red=b===MUSH_R,th=red?4+(Math.random()*2|0):5+(Math.random()*3|0),R=red?2:3;
  for(let k=1;k<=th+1;k++)for(let dx=-R;dx<=R;dx++)for(let dz=-R;dz<=R;dz++){const q=getBlock(x+dx,y+k,z+dz);if(q!==AIR&&!(k<=th&&dx===0&&dz===0&&q===AIR)&&(k>th-3||dx===0&&dz===0))return false}
  const g=getBlock(x,y-1,z);if(g!==GRASS&&g!==DIRT&&g!==STONE)return false;
  setBlock(x,y,z,AIR);batch(()=>shroomShape((a,b2,c,bl)=>{if(getBlock(a,b2,c)===AIR)setBlock(a,b2,c,bl)},x,y,z,red,th));achieve('shroom');return true}
