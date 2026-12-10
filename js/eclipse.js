'use strict';
/* 日蝕：大約每八天會有一次，正中午時月亮慢慢遮住太陽，天色暗得像傍晚，連怪物都會趁機出來。日全蝕的那一刻太陽只剩一圈光環 */
let eclipseAmt=0,eclipseDay=-1,eclipseWarn=-1;
const ecDisc=new THREE.Mesh(new THREE.CircleGeometry(31,40),new THREE.MeshBasicMaterial({color:0x0a0a12,fog:false,transparent:true,depthWrite:false}));ecDisc.visible=false;scene.add(ecDisc);
const ecRing=new THREE.Mesh(new THREE.RingGeometry(31,46,48),new THREE.MeshBasicMaterial({color:0xfff6d8,fog:false,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));ecRing.visible=false;scene.add(ecRing);
function isEclipseDay(d){return d>2&&hash(d,1201,7)<.13}
function tickEclipse(dt){const d=ST.days||0;eclipseAmt=0;ecDisc.visible=ecRing.visible=false;if(!isEclipseDay(d)||inNether(P.p.x)||inVoid(P.p.x))return;
  if(time>.17&&time<.2&&eclipseWarn!==d){eclipseWarn=d;toast('🌑 太陽的邊緣好像缺了一角…日蝕要開始了！')}
  const p=(time-.19)/.12;if(p<=0||p>=1)return;const amt=Math.min(1,Math.max(0,1-Math.abs(p-.5)/.42));eclipseAmt=amt*amt*(3-2*amt);
  const c=camera.position,right=new THREE.Vector3().crossVectors(sunDir,new THREE.Vector3(0,1,0)).normalize();
  ecDisc.visible=true;ecDisc.position.copy(c).addScaledVector(sunDir,590).addScaledVector(right,(.5-p)*150);ecDisc.lookAt(c);
  if(eclipseAmt>.85){ecRing.visible=true;ecRing.position.copy(c).addScaledVector(sunDir,595);ecRing.lookAt(c);ecRing.material.opacity=(eclipseAmt-.85)/.15*.8;if(eclipseDay!==d){eclipseDay=d;achieve('eclipse')}}}
