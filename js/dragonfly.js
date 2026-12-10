'use strict';
/* 蜻蜓：晴朗的白天，水邊會有蜻蜓在水面上忽快忽停地飛來飛去。站著不動一陣子，說不定會有一隻停在你頭上 */
const dflies=[];let dfT=0,stillT=0,lastPP=null,dfLand=null;
const DFC=[0x2a8ad0,0xd03a2a,0x3ab060,0x8a40c0];
function makeDfly(){const g=new THREE.Group(),c=DFC[Math.random()*4|0],m=new THREE.MeshLambertMaterial({color:c,emissive:c,emissiveIntensity:.25});
  const b=new THREE.Mesh(new THREE.BoxGeometry(.04,.04,.42),m);b.position.z=-.08;g.add(b);const h=new THREE.Mesh(new THREE.BoxGeometry(.08,.07,.08),m);h.position.z=.15;g.add(h);
  const wm=new THREE.MeshBasicMaterial({color:0xe8f4ff,transparent:true,opacity:.45,side:THREE.DoubleSide,depthWrite:false}),wings=[];
  for(const[x,z]of[[1,.07],[-1,.07],[1,-.02],[-1,-.02]]){const p=new THREE.Group();p.position.set(0,.02,z);const w=new THREE.Mesh(new THREE.PlaneGeometry(.26,.07),wm);w.rotation.x=-Math.PI/2;w.position.x=x*.14;p.add(w);p.side=x;g.add(p);wings.push(p)}
  g.scale.setScalar(1.6);scene.add(g);return{g,wings,tgt:new THREE.Vector3(),wait:0,t:Math.random()*9}}
function waterSpot(cx,cz,r){for(let k=0;k<12;k++){const x=Math.floor(cx+(Math.random()-.5)*r*2),z=Math.floor(cz+(Math.random()-.5)*r*2);
    for(let y=SEA+3;y>=SEA-3;y--)if(getBlock(x,y,z)===WATER&&getBlock(x,y+1,z)===AIR)return new THREE.Vector3(x+.5,y+1.2+Math.random()*1.2,z+.5)}return null}
function tickDragonflies(dt){
  const pp=P.p;if(lastPP&&pp.distanceTo(lastPP)<.02)stillT+=dt;else stillT=0;lastPP=(lastPP||new THREE.Vector3()).copy(pp);
  const ok=daylight>.55&&rainAmt<.2&&(typeof season==='undefined'||season!==3)&&!inNether(pp.x)&&!inVoid(pp.x);
  dfT-=dt;if(dfT<=0){dfT=3;if(ok&&dflies.length<5){const s=waterSpot(pp.x,pp.z,18);if(s){const d=makeDfly();d.g.position.copy(s);d.tgt.copy(s);dflies.push(d)}}}
  for(let i=dflies.length-1;i>=0;i--){const d=dflies[i];d.t+=dt;
    if(!ok||d.g.position.distanceTo(pp)>40){if(dfLand===d)dfLand=null;scene.remove(d.g);dflies.splice(i,1);continue}
    for(const w of d.wings)w.rotation.z=d.landed?w.side*.05:Math.sin(d.t*70+w.position.z*30)*.6*w.side;
    if(d.landed){d.g.position.set(pp.x,pp.y+(P.crouch?1.6:1.9),pp.z);d.g.rotation.y=P.yaw;if(stillT<.1){d.landed=false;dfLand=null;d.wait=0;d.tgt.copy(waterSpot(pp.x,pp.z,10)||pp.clone().add(new THREE.Vector3(3,2,3)))}continue}
    const pd=d.g.position.distanceTo(pp);
    if(!dfLand&&stillT>4&&pd<12&&Math.random()<dt*.5){dfLand=d;d.tgt.set(pp.x,pp.y+1.9,pp.z);d.wait=0}
    if(dfLand===d&&d.g.position.distanceTo(d.tgt)<.25){d.landed=true;toast('🪰 一隻蜻蜓停在你的頭上了！');achieve('dragonfly');continue}
    if(dfLand!==d&&pd<2.2&&stillT<.1){d.tgt.copy(d.g.position).add(new THREE.Vector3((d.g.position.x-pp.x)*2,1,(d.g.position.z-pp.z)*2));d.wait=0}
    if(d.wait>0){d.wait-=dt;d.g.position.y+=Math.sin(d.t*5)*.003;continue}
    const v=d.tgt.clone().sub(d.g.position),l=v.length();if(l<.15){d.wait=.4+Math.random()*1.6;if(dfLand!==d){const s=Math.random()<.7?waterSpot(d.g.position.x,d.g.position.z,5):null;d.tgt.copy(s||d.g.position.clone().add(new THREE.Vector3((Math.random()-.5)*4,(Math.random()-.4)*.8,(Math.random()-.5)*4)))}continue}
    if(dfLand===d)d.tgt.set(pp.x,pp.y+1.9,pp.z);
    d.g.position.addScaledVector(v,Math.min(1,dt*7/l));d.g.rotation.y=Math.atan2(v.x,v.z)}}
