'use strict';
/* 烏鴉與稻草人：白天烏鴉會從天上飛下來偷吃田裡的作物（讓作物退回前一個階段）；走近牠就會飛走。田邊立一個稻草人，9 格內的烏鴉都不敢靠近 */
const crowMat=new THREE.MeshLambertMaterial({color:0x1a1a22}),crowBeak=new THREE.MeshLambertMaterial({color:0x3a3530}),crows=[];
const scareMats=[0x9a6a3a,0xd8c070,0x5a7ab0,0x3a2a20].map(c=>new THREE.MeshLambertMaterial({color:c}));
function scareMesh(d,g){const B=(w,h,dp,x,y,z,m)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,dp),scareMats[m]);q.position.set(x,y,z);g.add(q);return q};
  B(.1,1.9,.1,0,.42,0,0);B(1.3,.08,.08,0,.85,0,0);B(.5,.6,.26,0,.62,0,2);B(.34,.14,.2,-.48,.85,0,2);B(.34,.14,.2,.48,.85,0,2);
  B(.12,.14,.1,-.7,.85,0,1);B(.12,.14,.1,.7,.85,0,1);B(.4,.4,.4,0,1.18,0,1);B(.56,.05,.56,0,1.4,0,3);B(.3,.2,.3,0,1.5,0,3);B(.14,.2,.1,0,.22,0,1)}
function scared(x,z){for(const d of decor)if(d.type==='scare'&&Math.hypot(d.x+.5-x,d.z+.5-z)<9)return true;return false}
function crowModel(){const g=new THREE.Group(),B=(w,h,dp,x,y,z,m)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,dp),m||crowMat);q.position.set(x,y,z);g.add(q);return q};
  B(.22,.2,.4,0,0,0);B(.16,.16,.16,0,.1,.24);B(.06,.05,.12,0,.08,.36,crowBeak);B(.14,.04,.18,0,.02,-.26);
  const wl=new THREE.Group(),wr=new THREE.Group();wl.position.set(-.11,.06,0);wr.position.set(.11,.06,0);const a=new THREE.Mesh(new THREE.BoxGeometry(.34,.03,.26),crowMat),b=a.clone();a.position.x=-.17;b.position.x=.17;wl.add(a);wr.add(b);g.add(wl,wr);g.userData={wl,wr};scene.add(g);return g}
let crowT=15;
function tickCrows(dt){const night=daylight<.4;
  crowT-=dt;if(crowT<=0){crowT=18+Math.random()*25;
    if(!night&&crows.length<4&&!inNether(P.p.x)&&!inVoid(P.p.x)&&rainAmt<.5){const opts=[];
      for(const[k]of plants){const[x,y,z]=k.split(',').map(Number);if(Math.abs(x-P.p.x)>28||Math.abs(z-P.p.z)>28)continue;const b=getBlock(x,y,z);if(!isCrop(b)||b===WHEAT0||b===CARROT0||b===POTATO0)continue;if(!crows.some(c=>c.tx===x&&c.tz===z)&&!scared(x+.5,z+.5))opts.push([x,y,z])}
      if(opts.length){const[x,y,z]=opts[Math.random()*opts.length|0],a=Math.random()*6.28,m=crowModel();m.position.set(x+.5+Math.cos(a)*30,y+22,z+.5+Math.sin(a)*30);
        crows.push({m,tx:x,ty:y,tz:z,st:'in',t:0});if(Math.hypot(x-P.p.x,z-P.p.z)<20&&ac)try{tone(520,380,.18,'sawtooth',.04);tone(500,360,.18,'sawtooth',.04,.25)}catch(e){}}}}
  const now=performance.now()/1000;
  for(let i=crows.length-1;i>=0;i--){const c=crows[i],m=c.m,p=m.position,tgt=new THREE.Vector3(c.tx+.5,c.ty+.15,c.tz+.5);c.t+=dt;
    const near=p.distanceTo(P.p)<(keys.ShiftLeft||keys.ShiftRight?2:4.5);
    if(c.st!=='out'&&(near||night||scared(p.x,p.z)||!isCrop(getBlock(c.tx,c.ty,c.tz)))){if(c.st==='eat'&&near)achieve('shoo');c.st='out';c.t=0;c.ang=Math.random()*6.28}
    const flap=c.st==='eat'?0:Math.sin(now*18+i)*.7;m.userData.wl.rotation.z=flap;m.userData.wr.rotation.z=-flap;
    if(c.st==='in'){const d=tgt.clone().sub(p),L=d.length();if(L<.3){c.st='eat';c.t=0;p.copy(tgt)}else{p.addScaledVector(d.normalize(),Math.min(L,dt*9));m.rotation.y=Math.atan2(d.x,d.z)}}
    else if(c.st==='eat'){p.y=tgt.y+Math.abs(Math.sin(now*9))*.06;m.rotation.x=Math.sin(now*9)*.35;
      if(c.t>4){const b=getBlock(c.tx,c.ty,c.tz);if(isCrop(b)&&b!==WHEAT0&&b!==CARROT0&&b!==POTATO0){setBlock(c.tx,c.ty,c.tz,b-1);glowBurst(c.tx+.5,c.ty+.4,c.tz+.5,0x7a9a3a,5,1)}c.st='out';c.t=0;c.ang=Math.random()*6.28}}
    else{m.rotation.x=0;p.x+=Math.cos(c.ang)*dt*9;p.z+=Math.sin(c.ang)*dt*9;p.y+=dt*6;m.rotation.y=Math.atan2(Math.cos(c.ang),Math.sin(c.ang));if(c.t>6){scene.remove(m);crows.splice(i,1)}}}}
function clearCrows(){for(const c of crows)scene.remove(c.m);crows.length=0}
