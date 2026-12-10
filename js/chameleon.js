'use strict';
/* 變色龍：叢林地面上慢吞吞爬行的變色龍，身體會慢慢變成腳下方塊的顏色。有人靠近時牠會停住不動、把自己偽裝得更好，眼睛還會骨碌碌地轉 */
const blkCol=new Map();
function blockColor(b){let c=blkCol.get(b);if(c)return c;const t=FACES[b]?FACES[b][0]:0,x=(t%AW)*16,y=(t/AW|0)*16;
  try{const d=actx.getImageData(x,y,16,16).data;let r=0,g=0,bb=0,n=0;for(let i=0;i<d.length;i+=4)if(d[i+3]>100){r+=d[i];g+=d[i+1];bb+=d[i+2];n++}c=n?new THREE.Color(r/n/255,g/n/255,bb/n/255):new THREE.Color(.4,.6,.3)}catch(e){c=new THREE.Color(.4,.6,.3)}
  blkCol.set(b,c);return c}
function chameleonSteer(mb,dt,dist,dx,dz){const R=mb.R,t=performance.now()/1000;
  const under=getBlock(Math.floor(mb.p.x),Math.floor(mb.p.y-.1),Math.floor(mb.p.z));const tgt=blockColor(under);const still=dist<6;
  if(R.skin){const k=Math.min(1,dt*(still?1.2:.35));R.skin.forEach(m=>m.color.lerp(tgt,k));const diff=Math.abs(R.skin[0].color.r-tgt.r)+Math.abs(R.skin[0].color.g-tgt.g)+Math.abs(R.skin[0].color.b-tgt.b);
    if(mb.lastB!==under){if(mb.lastB!==undefined&&dist<10)mb.watch=true;mb.lastB=under}if(mb.watch&&diff<.06){mb.watch=false;achieve('chameleon')}}
  if(R.eyes)R.eyes.forEach((e,i)=>e.rotation.y=Math.sin(t*(1.3+i*.7)+i*2)*.8);
  if(R.tail)R.tail.rotation.x=-.6+Math.sin(t*.8)*.1;
  if(still)return[mb.yaw,0];
  mb.walkT=(mb.walkT??Math.random()*4)-dt;if(mb.walkT<-4)mb.walkT=2+Math.random()*5;if(mb.walkT>0)return[mb.yaw,0];
  if(Math.random()<dt*.4)mb.wd=(mb.wd??mb.yaw)+(Math.random()-.5)*2;return[mb.wd??mb.yaw,mb.D.speed]}
