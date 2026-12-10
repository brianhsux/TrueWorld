'use strict';
/* 溫泉：山上和針葉林偶爾有冒蒸氣的小水池，底下是發熱的地熱石；泡在裡面會慢慢回血 */
const springs=new Map();
function springAt(rx,rz){if(hash(rx,191,rz)>=.5)return null;const x=rx*96+16+Math.floor(hash(rx,192,rz)*64),z=rz*96+16+Math.floor(hash(rx,193,rz)*64);
  if(inNether(x)||inVoid(x))return null;const c=column(x,z);if(!(c.bio==='mount'||c.bio==='taiga'||c.bio==='icespike')||c.h<=SEA+3||c.h>H-8)return null;return{x,z,y:c.h}}
function hotSpring(ch){const X0=ch.cx*CS,Z0=ch.cz*CS,d=ch.data,rx0=Math.floor(X0/96),rz0=Math.floor(Z0/96);
  for(let rx=rx0-1;rx<=rx0+1;rx++)for(let rz=rz0-1;rz<=rz0+1;rz++){const S=springAt(rx,rz);if(!S)continue;
    if(S.x+6<X0||S.x-6>=X0+CS||S.z+6<Z0||S.z-6>=Z0+CS)continue;springs.set(K(rx,rz),[S.x,S.y,S.z]);
    for(let lz=0;lz<CS;lz++)for(let lx=0;lx<CS;lx++){const wx=X0+lx,wz=Z0+lz,dd=Math.hypot(wx-S.x,wz-S.z)*(1+N.c.n2(wx/3,wz/3)*.15);if(dd>=4.6)continue;
      const col=lx+lz*CS,set=(y,b)=>{if(y>0&&y<H)d[col+y*CSCS]=b};
      for(let y=S.y+1;y<Math.min(H,S.y+8);y++)set(y,AIR);
      if(dd<3.3){set(S.y-2,GEOTH);set(S.y-1,WATER);set(S.y,WATER);for(let y=S.y-3;y>S.y-6;y--)if(d[col+y*CSCS]===AIR)set(y,STONE)}
      else{for(let y=S.y-3;y<=S.y;y++)set(y,hash(wx,y,wz)<.3?COBBLE:STONE)}}}}
/* 蒸氣粒子 */
const STEAMN=160,stPos=new Float32Array(STEAMN*3),stP=[];for(let i=0;i<STEAMN;i++)stP.push({x:0,y:-999,z:0,a:0});
const stGeo=new THREE.BufferGeometry();stGeo.setAttribute('position',new THREE.BufferAttribute(stPos,3));
const stMat=new THREE.PointsMaterial({color:0xffffff,size:.45,transparent:true,opacity:.35,depthWrite:false});
const stMesh=new THREE.Points(stGeo,stMat);stMesh.frustumCulled=false;stMesh.visible=false;scene.add(stMesh);
let springHealT=0,nearSpring=null,nsT=0;
function tickSprings(dt){nsT-=dt;if(nsT<=0){nsT=1;nearSpring=null;let bd=48;for(const s of springs.values()){const dd=Math.hypot(s[0]-P.p.x,s[2]-P.p.z);if(dd<bd&&getBlock(s[0],s[1],s[2])===WATER){bd=dd;nearSpring=s}}}
  stMesh.visible=!!nearSpring;
  if(nearSpring){const[sx,sy,sz]=nearSpring;for(let i=0;i<STEAMN;i++){const p=stP[i];p.y+=dt*(.6+(i%5)*.15);p.x+=Math.sin(p.y*1.3+i)*dt*.2;
      if(p.y>sy+4+(i%7)*.3||p.y<sy){const a=Math.random()*6.28,r=Math.random()*3;p.x=sx+.5+Math.cos(a)*r;p.z=sz+.5+Math.sin(a)*r;p.y=sy+1+Math.random()*3}
      stPos[i*3]=p.x;stPos[i*3+1]=p.y;stPos[i*3+2]=p.z}stGeo.attributes.position.needsUpdate=true}
  // 泡溫泉回血
  springHealT-=dt;const x=Math.floor(P.p.x),y=Math.floor(P.p.y),z=Math.floor(P.p.z);
  if(P.water&&(getBlock(x,y-1,z)===GEOTH||getBlock(x,y,z)===GEOTH||getBlock(x,y-2,z)===GEOTH)){if(springHealT<=0){springHealT=2;if(survival()&&P.hp<20){P.hp=Math.min(20,P.hp+1);statsDirty=true}achieve('spring')}
    if(P.fire>0)P.fire=0}}
