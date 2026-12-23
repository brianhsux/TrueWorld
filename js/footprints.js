'use strict';
/* 腳印：在雪地或沙地上走路會留下左右交錯的腳印，慢慢淡去（約 25 秒）。下雪時淡得更快。省電模式關閉 */
const fpTex=(()=>{const c=document.createElement('canvas');c.width=32;c.height=64;const x=c.getContext('2d');x.fillStyle='rgba(0,0,0,.9)';
  x.beginPath();x.ellipse(16,22,9,16,0,0,7);x.fill();x.beginPath();x.ellipse(16,50,7,10,0,0,7);x.fill();return new THREE.CanvasTexture(c)})();
const FPN=48,fprints=[],fpGeo=new THREE.PlaneGeometry(.22,.4);fpGeo.rotateX(-Math.PI/2);
for(let i=0;i<FPN;i++){const m=new THREE.Mesh(fpGeo,new THREE.MeshBasicMaterial({map:fpTex,transparent:true,opacity:0,depthWrite:false,color:0x506070}));m.visible=false;scene.add(m);fprints.push({m,t:0})}
let fpI=0,fpD=0,fpSide=1;const fpLast=new THREE.Vector3();const FP_OK=new Set([SNOW,SNOWB,SAND,RSAND]);
function tickFootprints(dt){if(gfxQ===0||snb||isk)return;const d=Math.hypot(P.p.x-fpLast.x,P.p.z-fpLast.z);
  if(d>3){fpLast.copy(P.p);fpD=0}else if(P.ground&&!P.fly&&!P.riding){fpD+=d;fpLast.copy(P.p);
    if(fpD>.72){fpD=0;const by=Math.floor(P.p.y-.05),b=getBlock(Math.floor(P.p.x),by,Math.floor(P.p.z));
      if(FP_OK.has(b)){const f=fprints[fpI];fpI=(fpI+1)%FPN;fpSide=-fpSide;const yaw=P.yaw;
        f.m.position.set(P.p.x+Math.cos(yaw)*.17*fpSide,by+1.012,P.p.z-Math.sin(yaw)*.17*fpSide);f.m.rotation.y=yaw;f.m.material.color.setHex(b===SNOW||b===SNOWB?0x7a90b0:0x8a6a40);f.t=25;f.m.visible=true}}}else fpLast.copy(P.p);
  const fade=rainAmt>.3?3:1;for(const f of fprints){if(f.t<=0)continue;f.t-=dt*fade;if(f.t<=0){f.m.visible=false;continue}f.m.material.opacity=Math.min(1,f.t/8)*.5}}
