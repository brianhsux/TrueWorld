'use strict';
/* 環境生態：白天花朵附近有蝴蝶，天空偶爾有一群鳥排成 V 字飛過 */
const BFN=24,bfs=[],BFCOL=[0xffa040,0x60b0ff,0xffffff,0xff70c0,0xffe060];
const bfGroup=new THREE.Group();scene.add(bfGroup);
for(let i=0;i<BFN;i++){const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:BFCOL[i%BFCOL.length],side:THREE.DoubleSide});
  const wl=new THREE.Mesh(new THREE.PlaneGeometry(.16,.13),m),wr=wl.clone();wl.position.x=-.08;wr.position.x=.08;
  const pl=new THREE.Group(),pr=new THREE.Group();pl.add(wl);pr.add(wr);g.add(pl,pr);g.visible=false;bfGroup.add(g);bfs.push({g,pl,pr,b:new THREE.Vector3(),on:false,ph:Math.random()*9})}
const FLOWERS=new Set([FLOWER_R,FLOWER_Y,FLOWER_B,...WFLN.map((_,k)=>WFL+k),...HYBN.map((_,k)=>HYB+k)]);let bfScanT=0,bfSpots=[];
function scanFlowers(){bfSpots=[];const x0=Math.floor(P.p.x),z0=Math.floor(P.p.z);
  for(let i=0;i<220&&bfSpots.length<BFN;i++){const x=x0+(Math.random()*33|0)-16,z=z0+(Math.random()*33|0)-16,c=chunks.get(K(x>>4,z>>4));if(!c)continue;const y=c.hmap[(x&15)+(z&15)*CS];
    if(FLOWERS.has(getBlock(x,y,z))||FLOWERS.has(getBlock(x,y-1,z)))bfSpots.push(new THREE.Vector3(x+.5,y+.6,z+.5))}}
/* 鳥群 */
const birds=new THREE.Group();scene.add(birds);const birdMat=new THREE.MeshBasicMaterial({color:0x2a2a30,side:THREE.DoubleSide,fog:true});
for(let i=0;i<9;i++){const b=new THREE.Group(),wl=new THREE.Mesh(new THREE.PlaneGeometry(.9,.25),birdMat),wr=wl.clone();wl.position.x=-.45;wr.position.x=.45;
  const pl=new THREE.Group(),pr=new THREE.Group();pl.add(wl);pr.add(wr);b.add(pl,pr);b.userData={pl,pr,row:Math.ceil(i/2),side:i%2?1:-1};birds.add(b)}
birds.visible=false;let flockT=40,flock=null;
function tickWildlife(dt){const t=performance.now()/1000,day=daylight>.6&&rainAmt<.3&&!inNether(P.p.x)&&!inVoid(P.p.x)&&!P.eyeWater;
  bfScanT-=dt;if(bfScanT<=0){bfScanT=4;if(day)scanFlowers();else bfSpots=[]}
  for(let i=0;i<BFN;i++){const f=bfs[i],s=bfSpots[i];if(!s||!day){f.g.visible=false;f.on=false;continue}
    if(!f.on||f.b.distanceTo(s)>.1){f.b.copy(s);f.on=true}f.g.visible=true;
    const px=f.b.x+Math.sin(t*.9+f.ph)*1.2,py=f.b.y+.3+Math.abs(Math.sin(t*1.7+f.ph))*.6,pz=f.b.z+Math.cos(t*.7+f.ph*2)*1.2;
    f.g.position.set(px,py,pz);f.g.rotation.y=t*.9+f.ph;const fl=Math.sin(t*18+f.ph)*1.1;f.pl.rotation.y=fl;f.pr.rotation.y=-fl}
  // 鳥群：每隔一陣子從遠處飛過
  flockT-=dt;if(!flock&&flockT<=0&&day){flockT=60+Math.random()*90;const a=Math.random()*6.28;flock={p:new THREE.Vector3(P.p.x-Math.cos(a)*110,Math.max(P.p.y,SEA)+35+Math.random()*15,P.p.z-Math.sin(a)*110),d:new THREE.Vector3(Math.cos(a),0,Math.sin(a)),life:28}}
  birds.visible=!!flock;if(flock){flock.life-=dt;flock.p.addScaledVector(flock.d,8*dt);const yaw=Math.atan2(flock.d.x,flock.d.z);
    for(const b of birds.children){const u=b.userData,back=u.row*1.8,sd=u.side*u.row*1.6;
      b.position.set(flock.p.x-flock.d.x*back+flock.d.z*sd,flock.p.y+Math.sin(t*2+u.row)*.3,flock.p.z-flock.d.z*back-flock.d.x*sd);b.rotation.y=yaw;
      const fl=Math.sin(t*7+u.row)*.5;u.pl.rotation.z=fl;u.pr.rotation.z=-fl}
    if(flock.life<=0)flock=null}}
