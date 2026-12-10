'use strict';
/* 海綿：放下時吸掉附近的水（最多 65 格），變成濕海綿；濕海綿放進熔爐烤乾就能再用。海底遺跡的寶箱裡找得到 */
SMELT[WSPONGE]=SPONGE;
function soakSponge(x,y,z){const q=[[x,y,z,0]],seen=new Set([MK(x,y,z)]);let n=0;
  batch(()=>{while(q.length&&n<65){const[a,b,c,d]=q.shift();for(const[dx,dy,dz]of[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){const X=a+dx,Y=b+dy,Z=c+dz,k=MK(X,Y,Z);if(seen.has(k)||d>=6)continue;seen.add(k);
      const bl=getBlock(X,Y,Z);if(bl!==WATER&&bl!==KELP)continue;setBlock(X,Y,Z,AIR);n++;q.push([X,Y,Z,d+1]);if(n>=65)break}}});
  if(n>0){setBlock(x,y,z,WSPONGE);burst(x,y+.5,z,WATER,16,1.2);snd('splash');toast('海綿吸了 '+n+' 格水');achieve('sponge')}return n}
