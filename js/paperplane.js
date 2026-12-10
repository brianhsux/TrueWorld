'use strict';
/* 紙飛機：用紙折成，右鍵射出後會順著風慢慢滑翔，左右輕輕晃動，落地後變回物品可以撿回來再丟。飛超過 30 格有成就 */
const planes=[];
function makePlaneMesh(){const g=new THREE.Group(),m=new THREE.MeshLambertMaterial({color:0xf8f8f4,side:THREE.DoubleSide});
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute([0,0,.35, -.25,.02,-.25, 0,-.04,-.2, 0,0,.35, .25,.02,-.25, 0,-.04,-.2, 0,0,.35, 0,-.04,-.2, 0,-.12,-.22],3));geo.computeVertexNormals();
  g.add(new THREE.Mesh(geo,m));scene.add(g);return g}
function throwPlane(){const d=new THREE.Vector3();camera.getWorldDirection(d);const g=makePlaneMesh();g.position.copy(camera.position).addScaledVector(d,.6);
  planes.push({g,v:d.clone().multiplyScalar(11),start:P.p.clone(),t:0});if(survival())useSelected(1);refreshHUD();swing();snd('glide')}
function tickPlanes(dt){const wd=typeof windDir==='number'?windDir:0;
  for(let i=planes.length-1;i>=0;i--){const q=planes[i],p=q.g.position,v=q.v;q.t+=dt;
    // 滑翔：水平速度慢慢換成升力，重力很小
    const hs=Math.hypot(v.x,v.z);v.y-=dt*(5-Math.min(3.6,hs*.45));v.x*=1-dt*.22;v.z*=1-dt*.22;v.y*=1-dt*.5;
    v.x+=Math.sin(wd)*dt*.6+Math.sin(q.t*2.3)*dt*.8;v.z+=Math.cos(wd)*dt*.6;p.addScaledVector(v,dt);
    q.g.rotation.y=Math.atan2(v.x,v.z);q.g.rotation.x=-Math.atan2(v.y,Math.max(.1,hs));q.g.rotation.z=Math.sin(q.t*2.3)*.35;
    const b=getBlock(Math.floor(p.x),Math.floor(p.y),Math.floor(p.z));
    if(SOLID[b]||b===WATER||q.t>40||p.y<0){const d=Math.hypot(p.x-q.start.x,p.z-q.start.z);spawnItem(PLANE,1,p.x-v.x*dt*2,p.y+.3,p.z-v.z*dt*2,0,0,0);
      if(d>8)toast('✈️ 紙飛機飛了 '+d.toFixed(1)+' 格！');if(d>30)achieve('plane');scene.remove(q.g);q.g.traverse(o=>{if(o.geometry)o.geometry.dispose()});planes.splice(i,1)}}}
