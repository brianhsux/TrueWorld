'use strict';
/* 鯨魚：在深海附近偶爾會遇到一頭十幾格長的大鯨魚，慢慢繞著大圈游。每隔一陣子牠會浮上海面、從背上噴出高高的水柱，發出低沉的鳴叫。浮上來時可以跳到牠背上搭便車 */
let whale=null,whaleT=20;
function makeWhale(){const g=new THREE.Group(),M=c=>new THREE.MeshLambertMaterial({color:c});const bk=M(0x3a4a62),bl=M(0xd8dde4),ey=M(0x101010);
  const B=(w,h,d,m,x,y,z,par)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);(par||g).add(b);return b};
  B(3.6,2.8,9,bk,0,0,0);B(3.2,2.4,3,bk,0,-.1,5.6);B(2.6,1.8,2.4,bk,0,-.2,-5.6);B(3.4,.5,11,bl,0,-1.45,.6);B(.25,.4,.25,ey,1.81,-.2,5.2);B(.25,.4,.25,ey,-1.81,-.2,5.2);
  for(const s of[-1,1]){const f=B(2.4,.3,1.2,bk,s*2.6,-.9,2.6);f.rotation.z=s*.35}B(.5,.6,1.4,bk,0,1.6,-3);
  const tail=new THREE.Group();tail.position.set(0,-.2,-6.8);g.add(tail);B(1.6,1.2,2.6,bk,0,0,-1.2,tail);B(5.4,.3,1.6,bk,0,0,-2.8,tail);g.userData.tail=tail;
  scene.add(g);return g}
const whSpout=(()=>{const N=180,geo=new THREE.BufferGeometry(),pos=new Float32Array(N*3);for(let i=0;i<N;i++)pos[i*3+1]=-999;geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const p=new THREE.Points(geo,new THREE.PointsMaterial({color:0xeaf6ff,size:.4,transparent:true,opacity:.8,depthWrite:false}));p.frustumCulled=false;scene.add(p);return{p,pos,N,vel:new Float32Array(N*3),life:new Float32Array(N)}})();
function whaleSea(x,z){if(column(Math.floor(x),Math.floor(z)).h>SEA-6)return false;for(const[dx,dz]of[[16,0],[-16,0],[0,16],[0,-16]])if(column(Math.floor(x+dx),Math.floor(z+dz)).h>SEA-3)return false;return true}
function tickWhale(dt){const S=whSpout;
  if(!whale){whaleT-=dt;if(whaleT>0)return;whaleT=30;if(inNether(P.p.x)||inVoid(P.p.x)||Math.random()>.5)return;
    for(let t=0;t<10;t++){const a=Math.random()*6.28,r=30+Math.random()*20,cx=P.p.x+Math.cos(a)*r,cz=P.p.z+Math.sin(a)*r;if(whaleSea(cx,cz)){whale={g:makeWhale(),cx,cz,a:Math.random()*6.28,t:Math.random()*20,last:new THREE.Vector3()};whale.last.set(cx,SEA-5,cz);break}}return}
  const w=whale;w.t+=dt;w.a+=dt*.05;const per=45,ph=w.t%per,up=ph>30&&ph<42,surf=up?Math.min(1,(ph-30)/3,(42-ph)/3):0;
  const x=w.cx+Math.cos(w.a)*14,z=w.cz+Math.sin(w.a)*14,y=SEA-5+surf*3.7+Math.sin(w.t*.7)*.2;const g=w.g;
  const dx=x-g.position.x,dy=y-g.position.y,dz=z-g.position.z;g.position.set(x,y,z);g.rotation.y=-w.a;g.rotation.x=Math.sin(w.t*.5)*.03;g.userData.tail.rotation.x=Math.sin(w.t*1.4)*.25;
  // 背上搭便車
  const lx=P.p.x-x,lz=P.p.z-z,ca=Math.cos(-w.a),sa=Math.sin(-w.a),fx=lx*ca-lz*sa,fz=lx*sa+lz*ca,top=y+1.4;
  if(!P.fly&&Math.abs(fx)<1.7&&Math.abs(fz)<5.5&&P.p.y>top-.6&&P.p.y<top+1.2){P.p.x+=dx;P.p.z+=dz;if(P.p.y<top){P.p.y=top;if(P.v.y<0)P.v.y=0;P.ground=true}P.fallY=null;if(surf>.5)achieve('whale')}
  // 噴水
  const spouting=up&&ph>33&&ph<37;if(spouting&&!w.sang){w.sang=1;const d=Math.hypot(x-P.p.x,z-P.p.z);if(ac&&d<60)try{tone(95,70,2.2,'sine',.12*(1-d/60));tone(140,90,2.2,'triangle',.05*(1-d/60))}catch(e){}}if(!up)w.sang=0;
  const hx=x+Math.sin(-w.a)*2.4,hz=z+Math.cos(-w.a)*2.4;
  for(let i=0;i<S.N;i++){S.life[i]-=dt;if(S.life[i]<=0){if(!spouting){S.pos[i*3+1]=-999;S.life[i]=.1;continue}S.life[i]=.8+Math.random()*.6;S.pos[i*3]=hx;S.pos[i*3+1]=y+1.6;S.pos[i*3+2]=hz;
      const a=Math.random()*6.28,s=Math.random()*.9;S.vel[i*3]=Math.cos(a)*s;S.vel[i*3+1]=10+Math.random()*4;S.vel[i*3+2]=Math.sin(a)*s}
    S.vel[i*3+1]-=12*dt;S.pos[i*3]+=S.vel[i*3]*dt;S.pos[i*3+1]+=S.vel[i*3+1]*dt;S.pos[i*3+2]+=S.vel[i*3+2]*dt}S.p.geometry.attributes.position.needsUpdate=true;
  if(Math.hypot(w.cx-P.p.x,w.cz-P.p.z)>140||inNether(P.p.x)){scene.remove(g);g.traverse(o=>{if(o.geometry)o.geometry.dispose()});whale=null}}
