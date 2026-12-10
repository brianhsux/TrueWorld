'use strict';
/* 泡泡棒：右鍵一揮會吹出一串七彩泡泡，隨風慢慢飄走，碰到東西或時間到就「啵」地破掉 */
const bubs=[],bubGeo=new THREE.SphereGeometry(1,12,8);let bubN=0;
function blowBubbles(){const d=new THREE.Vector3();camera.getWorldDirection(d);const o=camera.position,n=3+(Math.random()*3|0);
  for(let i=0;i<n;i++){const r=.12+Math.random()*.22,m=new THREE.Mesh(bubGeo,new THREE.MeshPhongMaterial({color:new THREE.Color().setHSL(Math.random(),.7,.75),transparent:true,opacity:.35,shininess:120,specular:0xffffff,depthWrite:false,emissive:0x223344}));
    m.scale.setScalar(r);m.position.copy(o).addScaledVector(d,.9+i*.15);scene.add(m);
    bubs.push({m,v:d.clone().multiplyScalar(1.5+Math.random()*1.5).add(new THREE.Vector3((Math.random()-.5)*.8,.3+Math.random()*.4,(Math.random()-.5)*.8)),t:4+Math.random()*5,ph:Math.random()*6,hue:Math.random()})}
  swing();if(ac)try{noiseHit(.25,900,.05,1)}catch(e){}bubN+=n;if(bubN>=30)achieve('bubbles')}
function tickBubbles(dt){const wd=typeof windDir==='number'?windDir:0,T=performance.now()/1000;
  for(let i=bubs.length-1;i>=0;i--){const b=bubs[i],p=b.m.position;b.t-=dt;b.v.multiplyScalar(1-dt*.9);b.v.y+=dt*.15;
    p.x+=(b.v.x+Math.sin(wd)*.6+Math.sin(T*1.3+b.ph)*.2)*dt;p.y+=b.v.y*dt+Math.sin(T*2+b.ph)*.004;p.z+=(b.v.z+Math.cos(wd)*.6)*dt;
    b.hue=(b.hue+dt*.15)%1;b.m.material.color.setHSL(b.hue,.7,.75);
    if(b.t<=0||SOLID[getBlock(Math.floor(p.x),Math.floor(p.y),Math.floor(p.z))]||getBlock(Math.floor(p.x),Math.floor(p.y),Math.floor(p.z))===WATER){
      glowBurst(p.x,p.y,p.z,0xddeeff,4,.3);if(ac&&p.distanceTo(P.p)<12)try{tone(1800+Math.random()*900,2600,.05,'sine',.04)}catch(e){}
      scene.remove(b.m);b.m.material.dispose();bubs.splice(i,1)}}}
