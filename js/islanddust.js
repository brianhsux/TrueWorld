'use strict';
/* 浮島星塵：魔法秘境裡，浮空島的底部會持續灑落閃爍的星塵，從地面抬頭看像細雪一樣緩緩飄下。省電模式關閉 */
let idT=0;const idSpots=[];
function tickIslandDust(dt){if(!inMagic(P.p.x)||gfxQ===0){idSpots.length=0;return}idT-=dt;
  if(idT<=0){idT=.25;for(let k=0;k<10;k++){const x=Math.floor(P.p.x+(Math.random()-.5)*50),z=Math.floor(P.p.z+(Math.random()-.5)*50),g=magicH(x,z);
      let y=84;while(y>g+6&&!SOLID[getBlock(x,y,z)])y--;if(y<=g+6)continue;while(y>g+6&&SOLID[getBlock(x,y-1,z)])y--;if(y>g+6&&getBlock(x,y-1,z)===AIR){idSpots.push([x,y,z,8+Math.random()*6]);if(idSpots.length>20)idSpots.shift()}}}
  for(let i=idSpots.length-1;i>=0;i--){const s=idSpots[i];s[3]-=dt;if(s[3]<=0){idSpots.splice(i,1);continue}
    if(Math.random()<dt*1.5)glowBurst(s[0]+Math.random(),s[1]-.1,s[2]+Math.random(),[0xe0d0ff,0xa0f0ff,0xfff0c0][Math.random()*3|0],1,.15)}}
