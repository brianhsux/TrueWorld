'use strict';
/* 貓頭鷹：夜晚的森林裡，樹梢上會停著圓滾滾的貓頭鷹，「咕—咕—」地叫。牠的頭能轉到背後一直盯著你看；靠太近就會無聲地飛到另一棵樹上。天亮後就不見了 */
let owlT=8;
function owlPerch(x0,z0){for(let t=0;t<16;t++){const x=Math.floor(x0+(Math.random()-.5)*36),z=Math.floor(z0+(Math.random()-.5)*36);if(!loadedAt(x,z))continue;
    for(let y=Math.min(H-3,column(x,z).h+16);y>column(x,z).h;y--){const b=getBlock(x,y,z);if(b===LEAVES||b===PINE||b===PINKLEAF||isMapleLeaf(b)||isLog(b)){if(getBlock(x,y+1,z)===AIR&&getBlock(x,y+2,z)===AIR)return[x+.5,y+1,z+.5];break}}}return null}
function owlSteer(mb,dt,dist,dx,dy,dz){mb.spd=0;const t=performance.now()/1000;
  if(mb.R.head){let a=Math.atan2(dx,dz)-mb.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));mb.R.head.rotation.y=a;if(Math.abs(a)>2.2&&dist<10)achieve('owl')}
  if(!mb.perch||dist<3.5&&!mb.flee){const p=owlPerch(mb.p.x,mb.p.z);if(p){mb.perch=p;mb.flee=1}}
  const pr=mb.perch;if(!pr){mb.ty=0;return}const px=pr[0]-mb.p.x,py=pr[1]-mb.p.y,pz=pr[2]-mb.p.z,pd=Math.hypot(px,pz);
  if(pd>.4||Math.abs(py)>.3){mb.dir=Math.atan2(px,pz);mb.spd=Math.min(1.8,pd*.6+.3);mb.ty=clamp(py*2+(pd>3?3:0)+(mb.lastP&&mb.p.distanceTo(mb.lastP)<dt*.3?3:0),-3,4);mb.lastP=(mb.lastP||new THREE.Vector3()).copy(mb.p);if(mb.R.wings)for(const w of mb.R.wings)w.visible=true}
  else{mb.flee=0;mb.ty=py*3;mb.v.x*=.5;mb.v.z*=.5;mb.hoot=(mb.hoot||3+Math.random()*6)-dt;if(mb.hoot<=0){mb.hoot=6+Math.random()*8;const d=Math.hypot(dx,dz);if(ac&&d<28)try{const v=.06*(1-d/28);tone(392,370,.35,'sine',v);tone(392,350,.55,'sine',v,.55)}catch(e){}}}
  if(daylight>.5&&Math.random()<dt*.3){glowBurst(mb.p.x,mb.p.y+.4,mb.p.z,0xd8c8a8,6,.8);removeMob(mb)}}
function tickOwls(dt){owlT-=dt;if(owlT>0)return;owlT=12+Math.random()*10;if(daylight>.3||inNether(P.p.x)||inVoid(P.p.x))return;
  const b=column(Math.floor(P.p.x),Math.floor(P.p.z)).bio;if(b!=='taiga'&&b!=='plains'&&b!=='cherry'&&b!=='jungle')return;if(mobs.filter(m=>m.type==='owl').length>=3)return;
  const p=owlPerch(P.p.x,P.p.z);if(!p||Math.hypot(p[0]-P.p.x,p[2]-P.p.z)<8)return;const m=spawnMob('owl',p[0],p[1],p[2]);m.perch=p}
