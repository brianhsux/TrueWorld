'use strict';
/* 風車：平原上偶爾有石磚砌成的磨坊風車，四片風帆一直轉，下雨颳風時轉得更快。屋裡有磨刀石和一箱麵粉、麵包與種子 */
const wmKeys=new Set();
const WMLOOT=[[WHEATI,4,12,.8],[BREAD,2,6,.7],[SEEDS,3,10,.6],[SUGAR,1,4,.4],[APPLE,1,4,.4],[EMERALD,1,2,.3]];
function wmChunk(cx,cz){if(inNether(cx*CS)||inVoid(cx*CS))return null;const rx=Math.floor(cx/6),rz=Math.floor(cz/6);if(hash(rx,801,rz)>=.6)return null;
  if(cx!==rx*6+1+Math.floor(hash(rx,802,rz)*4)||cz!==rz*6+1+Math.floor(hash(rx,803,rz)*4))return null;
  const c=column(cx*16+8,cz*16+8);if(c.bio!=='plains'||c.h<=SEA+1)return null;let lo=1e9,hi=0;for(const[a,b]of[[5,5],[11,5],[5,11],[11,11]]){const h=column(cx*16+a,cz*16+b).h;lo=Math.min(lo,h);hi=Math.max(hi,h)}return hi-lo<=3?c.h:null}
const WMH=9;
function windmill(ch){const g=wmChunk(ch.cx,ch.cz);if(g==null)return;const d=ch.data,S=(x,y,z,b)=>{if(x>=0&&x<CS&&z>=0&&z<CS&&y>0&&y<H)d[x+z*CS+y*CSCS]=b};const X0=ch.cx*CS,Z0=ch.cz*CS;
  for(let x=5;x<=11;x++)for(let z=5;z<=11;z++){for(let y=g-4;y<=g;y++)S(x,y,z,COBBLE);for(let y=g+1;y<=g+WMH+4;y++)S(x,y,z,AIR)}
  for(let y=1;y<=WMH;y++){const inset=y>6?1:0;for(let x=5+inset;x<=11-inset;x++)for(let z=5+inset;z<=11-inset;z++){const edge=x===5+inset||x===11-inset||z===5+inset||z===11-inset;
    S(x,g+y,z,edge?(y<=6?SBRICK:PLANKS):AIR)}}
  for(let x=5;x<=11;x++)for(let z=5;z<=11;z++)S(x,g+7,z,(x===5||x===11||z===5||z===11)?SLAB_S:PLANKS);
  for(let k=0;k<3;k++)for(let x=6+k;x<=10-k;x++)for(let z=6+k;z<=10-k;z++)S(x,g+WMH+1+k,z,k===2?LOG:PLANKS);
  // 門、窗、內部
  S(8,g+1,11,AIR);S(8,g+2,11,AIR);S(5,g+3,8,GLASS);S(11,g+3,8,GLASS);S(8,g+3,5,GLASS);S(8,g+8,6,GLASS);
  S(7,g+1,7,GRIND);S(9,g+1,7,CRAFT);S(6,g+1,9,LANTERN);S(10,g+1,9,CHEST);const k=MK(X0+10,g+1,Z0+9);wmKeys.add(k);if(!meta.has(k))meta.set(k,4);
  for(let y=g+1;y<=g+7;y++){S(6,y,6,LADDER);meta.set(MK(X0+6,y,Z0+6),0)}S(6,g+7,6,LADDER);
  S(8,g+8,4,LOG);S(8,g+8,3,LOG)}
function fillWM(c){for(const[id,a,b,p]of WMLOOT)if(Math.random()<p){let i;do i=Math.random()*27|0;while(c.s[i]);c.s[i]={id,n:a+Math.floor(Math.random()*(b-a+1))}}}
/* 會轉的風帆（只為附近的風車建模型） */
const wmSails=new Map(),wmClothM=new THREE.MeshLambertMaterial({color:0xf2ead8}),wmWoodM=new THREE.MeshLambertMaterial({color:0x6a4a2a});
function makeSails(){const g=new THREE.Group();for(let i=0;i<4;i++){const arm=new THREE.Group();arm.rotation.z=i*Math.PI/2;
    const beam=new THREE.Mesh(new THREE.BoxGeometry(.25,6.2,.2),wmWoodM);beam.position.y=3.1;const cloth=new THREE.Mesh(new THREE.BoxGeometry(1.5,4.6,.08),wmClothM);cloth.position.set(.85,3.6,.05);arm.add(beam,cloth);g.add(arm)}
  const hub=new THREE.Mesh(new THREE.BoxGeometry(.6,.6,.4),wmWoodM);g.add(hub);scene.add(g);return g}
let wmScan=0;
function tickWindmill(dt){wmScan-=dt;if(wmScan<=0){wmScan=3;const pcx=Math.floor(P.p.x)>>4,pcz=Math.floor(P.p.z)>>4,want=new Set();
    for(let dx=-5;dx<=5;dx++)for(let dz=-5;dz<=5;dz++){const cx=pcx+dx,cz=pcz+dz,g=wmChunk(cx,cz);if(g==null)continue;const key=cx+','+cz;want.add(key);
      if(!wmSails.has(key)){const s=makeSails();s.position.set(cx*16+8.5,g+8.5,cz*16+2.6);wmSails.set(key,s)}
      if(Math.hypot(cx*16+8.5-P.p.x,cz*16+8.5-P.p.z)<12)achieve('windmill')}
    for(const[k,s]of wmSails)if(!want.has(k)){scene.remove(s);wmSails.delete(k)}}
  const sp=.6+rainAmt*1.6;for(const s of wmSails.values())s.rotation.z-=dt*sp}
function clearWindmills(){for(const s of wmSails.values())scene.remove(s);wmSails.clear();wmKeys.clear()}
