'use strict';
/* 水晶樹苗：砍秘境的水晶樹葉偶爾會掉落。可以種在草地、泥土或紫晶草上，過一陣子會長成一棵銀白樹幹、水晶樹葉的水晶樹，
   樹冠裡會結出發光的水晶——帶回主世界就能種出一片魔法森林 */
function growCrystalTree(x,y,z){const th=5+(Math.random()*3|0);for(let k=1;k<=th+2;k++)if(getBlock(x,y+k,z)!==AIR)return false;
  batch(()=>{setBlock(x,y,z,MLOG);for(let k=1;k<=th;k++)setBlock(x,y+k,z,MLOG);
    for(let dy=-2;dy<=2;dy++){const rad=dy===2?1:dy===-2?2:3;for(let dz=-rad;dz<=rad;dz++)for(let dx=-rad;dx<=rad;dx++){if(dx*dx+dz*dz+dy*dy>rad*rad+2)continue;const X=x+dx,Y=y+th+dy,Z=z+dz;
      if(getBlock(X,Y,Z)===AIR)setBlock(X,Y,Z,Math.random()<.06?MCRYST:MLEAVES)}}});
  glowBurst(x+.5,y+th,z+.5,0xc0a0ff,14,2.5);if(Math.hypot(x-P.p.x,z-P.p.z)<24){snd('levelup');if(!inMagic(x))achieve('ctree')}return true}
