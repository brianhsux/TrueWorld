'use strict';
/* 間歇泉：針葉林和冰原上有冒著熱氣的泉眼，每隔一陣子就會轟地噴出一道高高的熱水柱。噴發時站在泉眼上會被衝上天——記得準備好鞘翅或水桶 */
function gyChunk(cx,cz){if(inNether(cx*CS)||inVoid(cx*CS)||hash(cx,1101,cz)>=.22)return null;const x=cx*16+4+Math.floor(hash(cx,1102,cz)*8),z=cz*16+4+Math.floor(hash(cx,1103,cz)*8),c=column(x,z);
  if((c.bio!=='taiga'&&c.bio!=='icespike')||c.h<=SEA+1)return null;return[x,c.h,z,6+hash(cx,1104,cz)*6]}
function geyserGen(ch){const g0=gyChunk(ch.cx,ch.cz);if(!g0)return;const d=ch.data,X0=ch.cx*CS,Z0=ch.cz*CS,lx=g0[0]-X0,lz=g0[2]-Z0;
  let top=g0[1];for(let y=H-2;y>1;y--){const b=d[lx+lz*CS+y*CSCS];if(SOLID[b]&&b!==LEAVES&&!isLog(b)){top=y;break}}const g=[g0[0],top,g0[2]];
  for(let x=lx-3;x<=lx+3;x++)for(let z=lz-3;z<=lz+3;z++){if(x<0||x>=CS||z<0||z>=CS)continue;const r=Math.hypot(x-lx,z-lz);if(r>3.2)continue;const y=g[1];
    for(let k=1;k<(r<1.6?26:6)&&y+k<H;k++)d[x+z*CS+(y+k)*CSCS]=AIR;d[x+z*CS+y*CSCS]=r<.5?GEYSER:r<1.8?DSTONE:hash(X0+x,5,Z0+z)<.5?COBBLE:STONE;if(r<1.8)d[x+z*CS+(y-1)*CSCS]=DSTONE}}
const gyPts=(()=>{const N=260,geo=new THREE.BufferGeometry(),pos=new Float32Array(N*3);geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const m=new THREE.PointsMaterial({color:0xe8f4ff,size:.35,transparent:true,opacity:.8,depthWrite:false});const p=new THREE.Points(geo,m);p.frustumCulled=false;p.visible=false;scene.add(p);
  return{p,pos,N,vel:new Float32Array(N*3),life:new Float32Array(N)}})();
let gyNear=null,gyScan=0,gyWas=false;
function gyPhase(g){const per=g[3]+8,t=(performance.now()/1000+g[3]*7)%per;return t<3?t:-1}
function tickGeyser(dt){gyScan-=dt;if(gyScan<=0){gyScan=2;gyNear=null;const pcx=Math.floor(P.p.x)>>4,pcz=Math.floor(P.p.z)>>4;let best=48;
    for(let dx=-3;dx<=3;dx++)for(let dz=-3;dz<=3;dz++){const g=gyChunk(pcx+dx,pcz+dz);if(!g)continue;let f=false;for(let y=g[1]+14;y>=g[1]-8;y--)if(getBlock(g[0],y,g[2])===GEYSER){g[1]=y;f=true;break}if(!f)continue;const dd=Math.hypot(g[0]+.5-P.p.x,g[2]+.5-P.p.z);if(dd<best){best=dd;gyNear=g}}}
  const S=gyPts;if(!gyNear){S.p.visible=false;return}const g=gyNear,ph=gyPhase(g),on=ph>=0,cx=g[0]+.5,cy=g[1]+1,cz=g[2]+.5;S.p.visible=true;
  if(on&&!gyWas){const d=Math.hypot(cx-P.p.x,cz-P.p.z);if(ac&&d<30)try{noiseHit(2.6,700,.25*Math.max(.15,1-d/30),1.2)}catch(e){}}gyWas=on;
  for(let i=0;i<S.N;i++){S.life[i]-=dt;if(S.life[i]<=0){const spout=on&&Math.random()<.9;S.life[i]=spout?.8+Math.random()*.9:1.5+Math.random()*2;const a=Math.random()*6.28,r=Math.random()*.25;
      S.pos[i*3]=cx+Math.cos(a)*r;S.pos[i*3+1]=cy;S.pos[i*3+2]=cz+Math.sin(a)*r;S.vel[i*3]=Math.cos(a)*(spout?1:.3);S.vel[i*3+1]=spout?16+Math.random()*8:1+Math.random();S.vel[i*3+2]=Math.sin(a)*(spout?1:.3)}
    S.vel[i*3+1]-=(S.vel[i*3+1]>2?14:0)*dt;S.pos[i*3]+=S.vel[i*3]*dt;S.pos[i*3+1]+=S.vel[i*3+1]*dt;S.pos[i*3+2]+=S.vel[i*3+2]*dt}
  S.p.geometry.attributes.position.needsUpdate=true;
  if(on&&!P.fly&&Math.abs(P.p.x-cx)<.9&&Math.abs(P.p.z-cz)<.9&&P.p.y>=cy-.1&&P.p.y<cy+12){P.v.y=Math.max(P.v.y,ph<2.5?19:10);P.fallY=null;if(ph<.3||P.p.y<cy+1)achieve('geyser')}}
