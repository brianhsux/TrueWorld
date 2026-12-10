'use strict';
/* 洞穴浮塵：頭頂被厚厚的實心方塊蓋住時（礦坑、洞穴、地下遺跡），身邊會有細小的塵粒緩慢飄動；回到地面就淡出。
   省電畫質不顯示；塵粒飄出範圍或飄進方塊裡就在另一側重新出現 */
const MTN=220,MTR=6,mtPos=new Float32Array(MTN*3),mts=[];
const mtGeo=new THREE.BufferGeometry();mtGeo.setAttribute('position',new THREE.BufferAttribute(mtPos,3));
const mtMat=new THREE.PointsMaterial({size:2.2*Math.min(2,devicePixelRatio||1),sizeAttenuation:false,color:0xfff0d0,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});
const mtPts=new THREE.Points(mtGeo,mtMat);mtPts.frustumCulled=false;mtPts.visible=false;scene.add(mtPts);
for(let i=0;i<MTN;i++)mts.push({p:new THREE.Vector3(0,-999,0),ph:Math.random()*20,on:false});
let mtScan=0,mtCover=false,mtAmt=0;
function mtPlace(m){m.p.set(P.p.x+(Math.random()*2-1)*MTR,P.p.y+.3+(Math.random()*2-1)*4,P.p.z+(Math.random()*2-1)*MTR);
  const b=getBlock(Math.floor(m.p.x),Math.floor(m.p.y),Math.floor(m.p.z));m.on=b===AIR}
function tickMotes(dt){if(gfxQ===0){mtPts.visible=false;return}
  mtScan-=dt;if(mtScan<=0){mtScan=.8;let n=0;if(!inNether(P.p.x)&&!inVoid(P.p.x)&&!P.eyeWater){const x=Math.floor(P.p.x),z=Math.floor(P.p.z),y=Math.floor(P.p.y)+2;
      for(let d=0;d<26&&n<3;d++){const b=BL[getBlock(x,y+d,z)];if(b&&b.solid&&!b.transp)n++}}mtCover=n>=3}
  mtAmt+=((mtCover?1:0)-mtAmt)*Math.min(1,dt*1.2);if(mtAmt<.02){mtPts.visible=false;return}
  mtPts.visible=true;mtMat.opacity=.6*mtAmt;const t=performance.now()/1000;
  for(let i=0;i<MTN;i++){const m=mts[i];
    if(!m.on||Math.abs(m.p.x-P.p.x)>MTR||Math.abs(m.p.z-P.p.z)>MTR||Math.abs(m.p.y-P.p.y-.3)>4.5){mtPlace(m);if(!m.on){mtPos[i*3+1]=-999;continue}}
    m.p.x+=Math.sin(t*.31+m.ph)*dt*.12;m.p.y+=Math.sin(t*.23+m.ph*1.7)*dt*.07-dt*.015;m.p.z+=Math.cos(t*.27+m.ph*.6)*dt*.12;
    if((i&7)===((t*10|0)&7)&&getBlock(Math.floor(m.p.x),Math.floor(m.p.y),Math.floor(m.p.z))!==AIR){m.on=false;mtPos[i*3+1]=-999;continue}
    mtPos[i*3]=m.p.x;mtPos[i*3+1]=m.p.y;mtPos[i*3+2]=m.p.z}
  mtGeo.attributes.position.needsUpdate=true}
