'use strict';
/* 沙塵暴：下雨的時候，沙漠與紅土峽谷不下雨而是颳起黃沙，視野變短、沙粒橫著飛 */
let sandAmt=0,sandWasOn=false;const SN=900,sandPos=new Float32Array(SN*3),sandP=[];
const sandGeo=new THREE.BufferGeometry();sandGeo.setAttribute('position',new THREE.BufferAttribute(sandPos,3));
const sandMat=new THREE.PointsMaterial({color:0xd8b070,size:.09,transparent:true,opacity:.8,depthWrite:false});
const sandMesh=new THREE.Points(sandGeo,sandMat);sandMesh.frustumCulled=false;sandMesh.visible=false;scene.add(sandMesh);
for(let i=0;i<SN;i++)sandP.push({x:0,y:-999,z:0,s:Math.random()});
const SANDC=new THREE.Color(0xc8a468),sandTmp=new THREE.Color();
function tickSandstorm(dt){
  const on=weather&&dryLand&&!inNether(P.p.x)&&!inVoid(P.p.x)?1:0;sandAmt+=(on-sandAmt)*Math.min(1,dt*.4);if(sandAmt<.01&&!on)sandAmt=0;
  if(on&&!sandWasOn&&sandAmt<.2){toast('🌪️ 沙塵暴來了');achieve('sand')}sandWasOn=!!on;
  const n=Math.floor(SN*sandAmt);sandMesh.visible=n>0;sandGeo.setDrawRange(0,n);if(!n)return;
  const c=camera.position,wx=9,wz=4;
  for(let i=0;i<n;i++){const p=sandP[i];p.x+=wx*(1+p.s)*dt;p.z+=wz*(1+p.s)*dt;p.y+=Math.sin(p.x*.7+p.s*9)*dt*.8;
    if(Math.abs(p.x-c.x)>16||Math.abs(p.z-c.z)>16||Math.abs(p.y-c.y)>8){p.x=c.x-16+Math.random()*12;p.z=c.z+(Math.random()-.5)*32;p.y=c.y+(Math.random()-.5)*14;
      if(Math.random()<.5){p.x=c.x+(Math.random()-.5)*32;p.z=c.z-16+Math.random()*8}}
    sandPos[i*3]=p.x;sandPos[i*3+1]=p.y;sandPos[i*3+2]=p.z}
  sandGeo.attributes.position.needsUpdate=true}
/* 在天空顏色算完之後套上沙塵霧 */
function sandFog(day){if(sandAmt<=0)return;sandTmp.copy(SANDC).multiplyScalar(.25+.75*day);
  scene.background.lerp(sandTmp,sandAmt*.9);scene.fog.color.lerp(sandTmp,sandAmt*.95);
  scene.fog.near+= (3-scene.fog.near)*sandAmt;scene.fog.far+=(26-scene.fog.far)*sandAmt;sandMat.color.copy(SANDC).multiplyScalar(.4+.6*day)}
