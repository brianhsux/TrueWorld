'use strict';
/* 飄落的葉子：櫻花林裡粉紅花瓣隨風飄落；秋天時一般的樹也會掉下橘紅色的落葉 */
const LFN=90,lfPos=new Float32Array(LFN*3),lfCol=new Float32Array(LFN*3),lfs=[];
const lfGeo=new THREE.BufferGeometry();lfGeo.setAttribute('position',new THREE.BufferAttribute(lfPos,3));lfGeo.setAttribute('color',new THREE.BufferAttribute(lfCol,3));
const lfPts=new THREE.Points(lfGeo,new THREE.PointsMaterial({size:.16,vertexColors:true,transparent:true,opacity:.95,depthWrite:false}));lfPts.frustumCulled=false;scene.add(lfPts);
for(let i=0;i<LFN;i++){lfs.push({on:false,p:new THREE.Vector3(),ph:Math.random()*9});lfPos[i*3+1]=-999}
let lfScan=0,lfSrc=[];
function tickLeaffall(dt){lfScan-=dt;
  if(lfScan<=0){lfScan=2;lfSrc=[];if(!inNether(P.p.x)&&!inVoid(P.p.x)&&rainAmt<.6){const x0=Math.floor(P.p.x),z0=Math.floor(P.p.z),y0=Math.floor(P.p.y),aut=typeof season!=='undefined'&&season===2;
    for(let i=0;i<260&&lfSrc.length<40;i++){const x=x0+(Math.random()*29|0)-14,z=z0+(Math.random()*29|0)-14,y=y0+(Math.random()*14|0)-3,b=getBlock(x,y,z);
      if(b===PINKLEAF&&getBlock(x,y-1,z)===AIR)lfSrc.push([x,y,z,0]);else if(isMapleLeaf(b)&&getBlock(x,y-1,z)===AIR)lfSrc.push([x,y,z,2+b-MPL]);else if(aut&&b===LEAVES&&getBlock(x,y-1,z)===AIR)lfSrc.push([x,y,z,1])}}}
  const t=performance.now()/1000;
  for(let i=0;i<LFN;i++){const f=lfs[i];
    if(!f.on){if(lfSrc.length&&Math.random()<dt*.9){const s=lfSrc[Math.random()*lfSrc.length|0];f.on=true;f.p.set(s[0]+Math.random(),s[1]-.05,s[2]+Math.random());
        const c=s[3]===0?[1,.72+Math.random()*.15,.82]:s[3]>1?[[.86,.24,.14],[.95,.5,.14],[.98,.76,.2]][s[3]-2]:Math.random()<.5?[.95,.45,.12]:[.85,.25,.1];lfCol.set(c,i*3)}else continue}
    f.p.y-=dt*(.6+Math.sin(t*2+f.ph)*.25);f.p.x+=Math.sin(t*1.3+f.ph)*dt*.7+dt*.3;f.p.z+=Math.cos(t*1.1+f.ph*2)*dt*.5;
    const b=getBlock(Math.floor(f.p.x),Math.floor(f.p.y),Math.floor(f.p.z));if((b!==AIR&&b!==PINKLEAF&&b!==LEAVES&&!isMapleLeaf(b))||f.p.y<P.p.y-20||f.p.distanceTo(P.p)>30){f.on=false;lfPos[i*3+1]=-999;continue}
    lfPos.set([f.p.x,f.p.y,f.p.z],i*3)}
  lfGeo.attributes.position.needsUpdate=true;lfGeo.attributes.color.needsUpdate=true}
