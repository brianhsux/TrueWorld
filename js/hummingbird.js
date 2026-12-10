'use strict';
/* 蜂鳥：晴天的花叢上會有小小的蜂鳥飛快地拍著翅膀，在花朵前停住吸花蜜，再「咻」一下飛到下一朵。手上拿著花站好，牠會飛過來停在你面前 */
const hbirds=[];let hbT=0,hbVisit=0;
const HBC=[[0x20b070,0xd02050],[0x2a80d0,0xe07020],[0x30a050,0x8a30c0]];
function makeHbird(){const g=new THREE.Group(),c=HBC[Math.random()*3|0],M=(col,e)=>new THREE.MeshLambertMaterial({color:col,emissive:col,emissiveIntensity:e||.15});
  const body=M(c[0]),thr=M(c[1],.35),B=(w,h,d,m,x,y,z)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);g.add(b);return b};
  B(.1,.1,.2,body,0,0,0);B(.08,.08,.08,body,0,.07,.11);B(.07,.05,.04,thr,0,.01,.1);B(.012,.012,.14,M(0x1a1a1a),0,.06,.21);B(.06,.02,.1,body,0,-.02,-.14);
  const wm=new THREE.MeshBasicMaterial({color:0xd0f0e0,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false}),wings=[];
  for(const s of[-1,1]){const p=new THREE.Group();p.position.set(s*.05,.03,0);const w=new THREE.Mesh(new THREE.PlaneGeometry(.18,.06),wm);w.position.x=s*.09;p.add(w);p.side=s;g.add(p);wings.push(p)}
  g.scale.setScalar(1.4);scene.add(g);return{g,wings,tgt:new THREE.Vector3(),wait:0,t:Math.random()*9}}
function tickHummingbirds(dt){const pp=P.p,ok=daylight>.5&&rainAmt<.2&&(typeof season==='undefined'||season!==3)&&!inNether(pp.x)&&!inVoid(pp.x);
  const held=inv[slot],flower=held&&FLOWERS.has(held.id);
  hbT-=dt;if(hbT<=0){hbT=4;if(ok&&hbirds.length<3&&bfSpots.length){const s=bfSpots[Math.random()*bfSpots.length|0];const b=makeHbird();b.g.position.copy(s).add(new THREE.Vector3(0,3,0));b.tgt.copy(s);hbirds.push(b)}}
  for(let i=hbirds.length-1;i>=0;i--){const b=hbirds[i];b.t+=dt;for(const w of b.wings)w.rotation.z=Math.sin(b.t*90)*1.1*w.side;
    if(!ok||b.g.position.distanceTo(pp)>40){scene.remove(b.g);hbirds.splice(i,1);continue}
    const eye=new THREE.Vector3(pp.x-Math.sin(P.yaw)*1.3,pp.y+1.6,pp.z-Math.cos(P.yaw)*1.3);
    if(flower&&b.g.position.distanceTo(pp)<14&&!b.visit&&Math.random()<dt*.8){b.visit=true;b.wait=0}
    if(b.visit){if(!flower){b.visit=false}else{b.tgt.copy(eye);if(b.g.position.distanceTo(eye)<.3){b.g.position.y+=Math.sin(b.t*6)*.003;b.g.rotation.y=P.yaw+Math.PI;hbVisit+=dt;if(hbVisit>2){hbVisit=0;achieve('hummingbird');toast('🐦 蜂鳥停在你的花前面吸花蜜！')}continue}}}
    if(b.wait>0){b.wait-=dt;b.g.position.y+=Math.sin(b.t*7)*.004;continue}
    const v=b.tgt.clone().sub(b.g.position),l=v.length();
    if(l<.12){b.wait=.8+Math.random()*1.8;const s=bfSpots.length?bfSpots[Math.random()*bfSpots.length|0]:null;if(s&&s.distanceTo(b.g.position)<12)b.tgt.copy(s).add(new THREE.Vector3((Math.random()-.5)*.3,.2,(Math.random()-.5)*.3));else b.tgt.copy(b.g.position).add(new THREE.Vector3((Math.random()-.5)*5,(Math.random()-.3),(Math.random()-.5)*5));continue}
    b.g.position.addScaledVector(v,Math.min(1,dt*9/l));b.g.rotation.y=Math.atan2(v.x,v.z)}}
