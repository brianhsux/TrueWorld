'use strict';
/* 天燈：紙加火把做成。拿著右鍵就會點燃放飛，暖橘色的燈籠會慢慢升空、隨風飄走，晚上整片夜空都是一盞盞的光點。放滿 10 盞有成就 */
const lanterns=[];let lanternCount=+(localStorage.getItem('lanternN')||0);
function makeLanternMesh(){const g=new THREE.Group();const paper=new THREE.MeshBasicMaterial({color:0xffb050,transparent:true,opacity:.92});
  const m=new THREE.Mesh(new THREE.BoxGeometry(.42,.56,.42),paper);g.add(m);const top=new THREE.Mesh(new THREE.BoxGeometry(.32,.08,.32),new THREE.MeshBasicMaterial({color:0xffd890}));top.position.y=.31;g.add(top);
  const core=new THREE.Mesh(new THREE.BoxGeometry(.12,.12,.12),new THREE.MeshBasicMaterial({color:0xfff4c0}));core.position.y=-.22;g.add(core);
  const L=new THREE.PointLight(0xffa040,1.1,9);g.add(L);scene.add(g);return{g,paper,L}}
function releaseLantern(){const d=new THREE.Vector3();camera.getWorldDirection(d);const o=makeLanternMesh();o.g.position.copy(P.p).add(new THREE.Vector3(d.x*.9,1.9,d.z*.9));
  o.t=0;o.vy=.2;o.ph=Math.random()*6.28;lanterns.push(o);if(lanterns.length>40){const q=lanterns.shift();scene.remove(q.g)}
  if(survival())useSelected(1);refreshHUD();swing();snd('fire');lanternCount++;localStorage.setItem('lanternN',lanternCount);achieve('lantern1');if(lanternCount>=10)achieve('lantern10');
  toast(['🏮 願望隨著天燈飛上天','🏮 平安喜樂','🏮 心想事成','🏮 天天開心'][Math.floor(Math.random()*4)])}
function tickLanterns(dt){const wd=typeof windDir==='number'?windDir:0;
  for(let i=lanterns.length-1;i>=0;i--){const o=lanterns[i],p=o.g.position;o.t+=dt;o.vy=Math.min(1.6,o.vy+dt*.4);
    p.y+=o.vy*dt;p.x+=(Math.sin(wd)*.9+Math.sin(o.t*.5+o.ph)*.3)*dt;p.z+=(Math.cos(wd)*.9)*dt;o.g.rotation.y+=dt*.2;
    const fl=.85+Math.sin(o.t*9+o.ph)*.1+Math.random()*.05;o.L.intensity=1.1*fl;
    const fade=o.t>50?Math.max(0,1-(o.t-50)/10):1;o.paper.opacity=.92*fade;o.L.intensity*=fade;
    if(SOLID[getBlock(Math.floor(p.x),Math.floor(p.y+.4),Math.floor(p.z))])o.vy=0;
    if(fade<=0||p.y>H+40){scene.remove(o.g);o.g.traverse(q=>{if(q.geometry)q.geometry.dispose()});lanterns.splice(i,1)}}}
