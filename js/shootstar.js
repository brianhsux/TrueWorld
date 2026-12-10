'use strict';
/* 流星：晴朗的夜晚偶爾有流星劃過天際。如果你剛好在流星消失前看著它，就算許願成功，會獲得一段時間的好運（回復＋迅捷） */
let ssT=20,sstar=null;
const ssMat=new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:1,fog:false});
function tickShootStar(dt){
  if(!sstar){ssT-=dt;if(ssT>0)return;ssT=25+Math.random()*50;if(daylight>.15||rainAmt>.2||inNether(P.p.x)||inVoid(P.p.x))return;
    const a=Math.random()*6.28,el=.5+Math.random()*.5,d=new THREE.Vector3(Math.sin(a)*Math.cos(el),Math.sin(el),Math.cos(a)*Math.cos(el)),side=new THREE.Vector3().crossVectors(d,new THREE.Vector3(0,1,0)).normalize();
    const mv=side.clone().multiplyScalar(Math.random()<.5?1:-1).addScaledVector(new THREE.Vector3(0,-1,0),.45).normalize();
    const g=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]);const l=new THREE.Line(g,ssMat.clone());l.frustumCulled=false;scene.add(l);
    sstar={l,dir:d,mv,t:0,life:1.6,wished:false};return}
  const S=sstar;S.t+=dt;const c=camera.position,head=S.dir.clone().multiplyScalar(500).addScaledVector(S.mv,S.t*260),tail=head.clone().addScaledVector(S.mv,-Math.min(60,S.t*260));
  const pa=S.l.geometry.attributes.position;pa.setXYZ(0,c.x+head.x,c.y+head.y,c.z+head.z);pa.setXYZ(1,c.x+tail.x,c.y+tail.y,c.z+tail.z);pa.needsUpdate=true;S.l.material.opacity=Math.max(0,1-S.t/S.life);
  if(!S.wished){const v=new THREE.Vector3();camera.getWorldDirection(v);if(v.angleTo(head.clone().normalize())<.35){S.wished=true;P.fx.regen=Math.max(P.fx.regen||0,15);P.fx.speed=Math.max(P.fx.speed||0,30);toast('🌠 看到流星了！快許願……好運降臨在你身上',true);achieve('wishstar');snd('levelup')}}
  if(S.t>=S.life){scene.remove(S.l);S.l.geometry.dispose();sstar=null}}
