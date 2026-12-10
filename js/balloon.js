'use strict';
/* 熱氣球：坐進籃子裡，按住跳躍點燃燃燒器往上升，放開會慢慢下降，蹲下快速下降；落地後蹲下就能離開 */
function balloonMesh(){const g=new THREE.Group(),bm=new THREE.MeshLambertMaterial({color:0x8a5a2a}),rm=new THREE.MeshLambertMaterial({color:0x4a3a2a});
  const b=(w,h,d,x,y,z,m)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);q.position.set(x,y,z);g.add(q);return q};
  b(1.3,.08,1.3,0,.04,0,bm);b(.08,.75,1.3,-.61,.4,0,bm);b(.08,.75,1.3,.61,.4,0,bm);b(1.3,.75,.08,0,.4,.61,bm);b(1.3,.75,.08,0,.4,-.61,bm);
  for(const[x,z]of[[-.6,-.6],[.6,-.6],[-.6,.6],[.6,.6]]){const r=b(.04,2.6,.04,x*1.2,2.05,z*1.2,rm);r.rotation.set(z*.2,0,-x*.2)}
  const c=document.createElement('canvas');c.width=64;c.height=8;const x=c.getContext('2d');for(let i=0;i<8;i++){x.fillStyle=['#d83a3a','#f4e6c8','#e8a030','#f4e6c8'][i%4];x.fillRect(i*8,0,8,8)}
  const tex=new THREE.CanvasTexture(c);tex.magFilter=THREE.NearestFilter;const env=new THREE.Mesh(new THREE.SphereGeometry(1.9,16,12),new THREE.MeshLambertMaterial({map:tex}));env.scale.y=1.15;env.position.y=4.6;g.add(env);
  const fl=new THREE.Mesh(new THREE.BoxGeometry(.3,.5,.3),new THREE.MeshBasicMaterial({color:0xffa030,transparent:true,opacity:.85}));fl.position.y=2.3;fl.visible=false;g.add(fl);g.userData.flame=fl;
  scene.add(g);return g}
function spawnBalloon(x,y,z,yaw=0){const c={boat:true,balloon:true,pos:new THREE.Vector3(x,y,z),yaw,vx:0,vz:0,vy:0,m:balloonMesh()};boats.push(c);placeBoat(c);dirtySave=true;return c}
function placeBalloonAt(h){const ax=h.x+h.n[0],ay=h.y+h.n[1],az=h.z+h.n[2];if(SOLID[getBlock(ax,ay,az)]||SOLID[getBlock(ax,ay+1,az)])return false;spawnBalloon(ax+.5,ay,az+.5,P.yaw);return true}
function tickBalloon(c,dt){const rider=P.riding===c,up=rider&&keys.Space,down=rider&&(keys.ShiftLeft||keys.ShiftRight||keys.KeyC);
  if(up)c.vy=Math.min(c.vy+5*dt,3.6);else if(down)c.vy=Math.max(c.vy-6*dt,-5);else c.vy=Math.max(c.vy-(rider?1.2:3)*dt,rider?-1.6:-4);
  if(c.pos.y>H+12)c.vy=Math.min(c.vy,0);
  if(rider){const fw=(keys.KeyW?1:0)-(keys.KeyS?1:0)-joy.y,st=(keys.KeyD?1:0)-(keys.KeyA?1:0)+joy.x,sy=Math.sin(P.yaw),cy=Math.cos(P.yaw);
    c.vx+=(-sy*fw+cy*st)*2.2*dt;c.vz+=(-cy*fw-sy*st)*2.2*dt;c.yaw=P.yaw}
  c.vx*=Math.max(0,1-dt*.45);c.vz*=Math.max(0,1-dt*.45);const sp=Math.hypot(c.vx,c.vz);if(sp>4.2){c.vx*=4.2/sp;c.vz*=4.2/sp}
  collideMove(c.pos,.6,.8,0,c.vx*dt,null)&&(c.vx*=-.2);collideMove(c.pos,.6,.8,2,c.vz*dt,null)&&(c.vz*=-.2);
  const landed=collideMove(c.pos,.6,.8,1,c.vy*dt,null)&&c.vy<0;if(landed){c.vy=0;c.vx*=.8;c.vz*=.8}
  placeBoat(c);c.m.userData.flame.visible=up&&Math.sin(performance.now()/60)>-.6;
  if(up&&Math.random()<dt*3)snd('fire');if(sp>.05||Math.abs(c.vy)>.05)dirtySave=true;
  if(rider){P.p.set(c.pos.x,c.pos.y+.1,c.pos.z);P.v.set(0,0,0);P.fallY=null;P.water=false;if(c.pos.y>SEA+50)achieve('balloon');
    if(down&&landed){keys.ShiftLeft=keys.ShiftRight=keys.KeyC=false;dismount()}}}
