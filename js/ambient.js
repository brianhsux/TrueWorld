'use strict';
/* 螢火蟲：夏夜的草原、沼澤、叢林和櫻花林會有一閃一閃的小光點 */
const FFN=48,ffs=[],ffim=new THREE.InstancedMesh(new THREE.BoxGeometry(.15,.15,.15),new THREE.MeshBasicMaterial({color:0xe4ff80,fog:false}),FFN);
ffim.frustumCulled=false;for(let i=0;i<FFN;i++){ffim.setMatrixAt(i,ZERO);ffs.push({p:new THREE.Vector3(),b:new THREE.Vector3(),ph:Math.random()*10,on:false})}
scene.add(ffim);let ffAmt=0,ffBioT=0,ffOK=false;const FFBIO=new Set(['plains','swamp','jungle','cherry']);
const FFM=new THREE.Matrix4();
function tickFireflies(dt){
  ffBioT-=dt;if(ffBioT<=0){ffBioT=1;ffOK=!inNether(P.p.x)&&FFBIO.has(column(Math.floor(P.p.x),Math.floor(P.p.z)).bio)&&rainAmt<.3}
  const want=ffOK&&daylight<.32?1:0;ffAmt+=(want-ffAmt)*Math.min(1,dt*.5);
  if(ffAmt<.02&&!ffim.userData.vis){return}
  const n=Math.round(FFN*ffAmt),t=performance.now()/1000;let vis=false;
  for(let i=0;i<FFN;i++){const f=ffs[i];
    if(i>=n){ffim.setMatrixAt(i,ZERO);f.on=false;continue}
    if(!f.on||f.p.distanceTo(P.p)>18){const a=Math.random()*6.28,r=3+Math.random()*13,x=Math.floor(P.p.x+Math.sin(a)*r),z=Math.floor(P.p.z+Math.cos(a)*r),c=chunks.get(K(x>>4,z>>4));if(!c)continue;
      const top=c.hmap[(x&15)+(z&15)*CS];if(getBlock(x,top-1,z)===WATER&&Math.random()<.5)continue;f.b.set(x+Math.random(),top+.4+Math.random()*2,z+Math.random());f.on=true}
    f.p.set(f.b.x+Math.sin(t*.7+f.ph)*.8,f.b.y+Math.sin(t*1.1+f.ph*2)*.4,f.b.z+Math.cos(t*.6+f.ph)*.8);
    const bl=Math.max(0,Math.sin(t*2.2+f.ph*3));const s=.35+bl*.65;vis=true;ffim.setMatrixAt(i,FFM.makeScale(s,s,s).setPosition(f.p))}
  ffim.instanceMatrix.needsUpdate=true;ffim.userData.vis=vis}

/* 拿空瓶對著螢火蟲右鍵：裝進瓶子變成會發光的螢火蟲罐 */
function catchFirefly(){const d=new THREE.Vector3();camera.getWorldDirection(d);const e=camera.position;let best=null,bd=.7;
  for(const f of ffs){if(!f.on)continue;const v=f.p.clone().sub(e),t=v.dot(d);if(t<0||t>4.5)continue;const off=v.addScaledVector(d,-t).length();if(off<bd){bd=off;best=f}}
  if(!best)return false;best.on=false;swing();snd('pop');burst(best.p.x,best.p.y,best.p.z,FJAR,6,.4);
  if(survival())useSelected(1);if(addItem(FJAR,1)>0)spawnItem(FJAR,1,P.p.x,P.p.y+1,P.p.z);achieve('firefly');refreshHUD();return true}
