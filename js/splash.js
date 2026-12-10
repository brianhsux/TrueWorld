'use strict';
/* 雨滴水花：下雨時，玩家周圍的地面和水面會不斷濺起向外擴散的小水圈，雷雨時更密集。下雪、沙漠、地獄或省電模式時不顯示 */
const spTex=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d');x.strokeStyle='rgba(225,238,255,.9)';x.lineWidth=3;x.beginPath();x.arc(16,16,12,0,6.3);x.stroke();return new THREE.CanvasTexture(c)})();
const spGeo=new THREE.PlaneGeometry(.3,.3);spGeo.rotateX(-Math.PI/2);
const SPN=140,spl=[],spim=new THREE.InstancedMesh(spGeo,new THREE.MeshBasicMaterial({map:spTex,transparent:true,opacity:.6,depthWrite:false,side:THREE.DoubleSide}),SPN);
spim.frustumCulled=false;for(let i=0;i<SPN;i++){spim.setMatrixAt(i,ZERO);spl.push({x:0,y:0,z:0,t:0})}scene.add(spim);let spNext=0,spAcc=0;
const spM=new THREE.Matrix4();
function tickSplash(dt){const on=rainAmt>.15&&!snowy&&!dryLand&&gfxQ>0&&!inNether(P.p.x)&&!inVoid(P.p.x)&&!P.eyeWater;
  if(on){spAcc+=dt*rainAmt*(weather===2?160:100);while(spAcc>=1){spAcc--;const x=Math.floor(P.p.x+(Math.random()-.5)*24),z=Math.floor(P.p.z+(Math.random()-.5)*24),g=groundAt(x,z);if(!g)continue;let h=-1;for(let y=Math.min(H-1,Math.max(g,Math.floor(P.p.y)+14));y>=g-1&&y>0;y--){const b=getBlock(x,y,z);if(b&&b!==LEAVES&&(SOLID[b]||b===WATER)){h=y;break}if(b===LEAVES)break}if(h<0)continue;
      const s=spl[spNext];spNext=(spNext+1)%SPN;s.x=x+Math.random();s.z=z+Math.random();s.y=h+1.02;s.t=.3}}
  let any=false;for(let i=0;i<SPN;i++){const s=spl[i];if(s.t<=0)continue;s.t-=dt;any=true;const k=s.t>0?1+(.3-s.t)*7:0;spim.setMatrixAt(i,s.t>0?spM.makeScale(k,1,k).setPosition(s.x,s.y,s.z):ZERO)}
  if(any||on)spim.instanceMatrix.needsUpdate=true}
