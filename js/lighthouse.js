'use strict';
/* 燈塔：海灘上偶爾會有紅白條紋的高塔，裡面有梯子可以爬上頂樓，頂樓有燈籠和一個放著航海用品的箱子。晚上塔頂會射出旋轉的光束 */
const lhKeys=new Set();
const LHLOOT=[[COMPASS,1,1,.5],[MAP,1,1,.6],[CLOCK,1,1,.3],[FISH_C,3,8,.7],[IINGOT,2,6,.6],[EMERALD,1,4,.6],[BOAT,1,1,.4],[ROCKET,2,5,.3],[PO_BREATH,1,2,.35]];
function lhChunk(cx,cz){if(inNether(cx*CS)||inVoid(cx*CS))return null;const rx=Math.floor(cx/7),rz=Math.floor(cz/7);if(hash(rx,501,rz)>=.7)return null;
  if(cx!==rx*7+1+Math.floor(hash(rx,502,rz)*5)||cz!==rz*7+1+Math.floor(hash(rx,503,rz)*5))return null;
  const c=column(cx*16+8,cz*16+8);if(c.bio!=='beach'||c.h<=SEA||c.h>SEA+4)return null;let wet=0;for(const[a,b]of[[10,0],[-10,0],[0,10],[0,-10]])if(column(cx*16+8+a,cz*16+8+b).h<=SEA)wet++;return wet?c.h:null}
const LHH=17;
function lighthouse(ch){const g=lhChunk(ch.cx,ch.cz);if(g==null)return;const d=ch.data,S=(x,y,z,b)=>{if(x>=0&&x<CS&&z>=0&&z<CS&&y>0&&y<H)d[x+z*CS+y*CSCS]=b};const X0=ch.cx*CS,Z0=ch.cz*CS;
  for(let x=5;x<=11;x++)for(let z=5;z<=11;z++){const r=Math.hypot(x-8,z-8);if(r>3.3)continue;for(let y=g-3;y<=g;y++)S(x,y,z,COBBLE);
    for(let y=g+1;y<=g+LHH;y++){const wall=r>2.2,band=Math.floor((y-g-1)/3)%2;S(x,y,z,wall?(band?RWOOL:WOOL):AIR)}
    // 頂樓：玻璃房、平台與屋頂
    S(x,g+LHH,z,COBBLE);for(let y=g+LHH+1;y<=g+LHH+3;y++)S(x,y,z,r>2.2?GLASS:AIR);S(x,g+LHH+4,z,r>2.6?AIR:SLAB_S)}
  for(let x=4;x<=12;x++)for(let z=4;z<=12;z++){const r=Math.hypot(x-8,z-8);if(r>3.3&&r<=4.4)S(x,g+LHH,z,SLAB_S)}
  // 門口（南）與梯子
  S(8,g+1,11,AIR);S(8,g+2,11,AIR);for(let y=g+1;y<=g+LHH;y++){S(8,y,6,LADDER);meta.set(MK(X0+8,y,Z0+6),0)}S(8,g+LHH,6,AIR);
  S(8,g+LHH+1,8,LANTERN);S(7,g+LHH+1,9,LANTERN);S(9,g+LHH+1,9,LANTERN);
  S(10,g+LHH+1,8,CHEST);const k=MK(X0+10,g+LHH+1,Z0+8);lhKeys.add(k);if(!meta.has(k))meta.set(k,0)}
function fillLH(c){for(const[id,a,b,p]of LHLOOT)if(Math.random()<p){let i;do i=Math.random()*27|0;while(c.s[i]);c.s[i]={id,n:a+Math.floor(Math.random()*(b-a+1))}}achieve('lighthouse')}
/* 夜晚的旋轉光束 */
const lhBeam=(()=>{const g=new THREE.Group(),geo=new THREE.CylinderGeometry(3.2,.35,60,12,1,true);geo.translate(0,30,0);geo.rotateZ(-Math.PI/2);
  const mat=new THREE.MeshBasicMaterial({color:0xfff2b0,transparent:true,opacity:.0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
  const a=new THREE.Mesh(geo,mat),b=new THREE.Mesh(geo,mat);b.rotation.y=Math.PI;g.add(a,b);g.visible=false;scene.add(g);return{g,mat}})();
let lhNear=null,lhScan=0;
function tickLighthouse(dt){lhScan-=dt;if(lhScan<=0){lhScan=3;lhNear=null;const pcx=Math.floor(P.p.x)>>4,pcz=Math.floor(P.p.z)>>4;let best=1e9;
    for(let dx=-8;dx<=8;dx++)for(let dz=-8;dz<=8;dz++){const g=lhChunk(pcx+dx,pcz+dz);if(g==null)continue;const x=(pcx+dx)*16+8.5,z=(pcz+dz)*16+8.5,dd=Math.hypot(x-P.p.x,z-P.p.z);if(dd<best){best=dd;lhNear=[x,g+LHH+2,z]}}}
  const on=lhNear&&daylight<.45;if(!on){lhBeam.g.visible=false;return}
  lhBeam.g.visible=true;lhBeam.g.position.set(...lhNear);lhBeam.g.rotation.y+=dt*.9;lhBeam.mat.opacity=Math.min(.28,(.45-daylight)*1.2)}
