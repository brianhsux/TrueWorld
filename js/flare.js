'use strict';
/* 太陽光暈與鏡頭光斑：太陽周圍加一圈柔和光暈；朝太陽方向看時，畫面上會沿著太陽到畫面中心的連線出現一串彩色光斑。
   太陽被地形擋住、下雨、在室內或省電模式時不顯示 */
const flare=(()=>{const mk=(f)=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');f(x);return new THREE.CanvasTexture(c)};
  const glowT=mk(x=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,250,220,.9)');g.addColorStop(.25,'rgba(255,230,170,.35)');g.addColorStop(1,'rgba(255,200,120,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});
  const discT=mk(x=>{const g=x.createRadialGradient(32,32,10,32,32,30);g.addColorStop(0,'rgba(255,255,255,.12)');g.addColorStop(.8,'rgba(255,255,255,.4)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});
  const halo=new THREE.Mesh(new THREE.PlaneGeometry(320,320),new THREE.MeshBasicMaterial({map:glowT,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));halo.position.z=-1;sun.add(halo);
  const parts=[[.35,5,0xffe0a0],[.6,2.5,0xa0ffd0],[.85,7,0x80a0ff],[1.15,3.5,0xffa0e0],[1.45,9,0xa0d0ff],[1.8,4,0xfff0b0]].map(([t,s,c])=>{
    const m=new THREE.Mesh(new THREE.PlaneGeometry(s,s),new THREE.MeshBasicMaterial({map:discT,color:c,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false,fog:false,opacity:0}));m.renderOrder=999;scene.add(m);return{m,t}});
  return{halo,parts,vis:0,chk:0,clear:true}})();
const flFwd=new THREE.Vector3(),flD=new THREE.Vector3();
function tickFlare(dt){const F=flare,ok=sun.visible&&gfxQ>0&&!P.eyeWater&&!inMagic(P.p.x)&&!inNether(P.p.x)&&!inVoid(P.p.x);F.halo.material.opacity=ok?sun.material.opacity*Math.min(1,daylight*1.5):0;
  camera.getWorldDirection(flFwd);const sd=sunDir.clone().normalize(),dot=flFwd.dot(sd);
  F.chk-=dt;if(F.chk<=0&&ok&&dot>.6){F.chk=.15;const c=camera.position;let clear=true;for(let k=1;k<70&&clear;k+=1.5){const x=c.x+sd.x*k,y=c.y+sd.y*k,z=c.z+sd.z*k;if(y>=H)break;const b=getBlock(Math.floor(x),Math.floor(y),Math.floor(z));if(b&&!TRANSP[b])clear=false}F.clear=clear}
  const want=ok&&F.clear&&dot>.6?Math.min(1,(dot-.6)/.3)*daylight*(1-rainAmt):0;F.vis+=(want-F.vis)*Math.min(1,dt*6);
  for(const p of F.parts){p.m.visible=F.vis>.01;if(!p.m.visible)continue;flD.copy(sd).addScaledVector(flFwd.clone().sub(sd),p.t).normalize();p.m.position.copy(camera.position).addScaledVector(flD,60);p.m.lookAt(camera.position);p.m.material.opacity=F.vis*.22}}
