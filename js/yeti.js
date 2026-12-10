'use strict';
/* 雪怪：冰原和高山針葉林在夜晚或下雪時，會有高大的白毛雪怪出沒。牠會跟你保持距離，用力丟出大雪球，被打中會被撞飛一段距離 */
let yetiT=40;
const yetiGeo=new THREE.BoxGeometry(.5,.5,.5),yetiMat=new THREE.MeshLambertMaterial({color:0xf4f8ff,emissive:0x303840});
function throwSnow(mb,dx,dy,dz,dist){const m=new THREE.Mesh(yetiGeo,yetiMat);m.position.set(mb.p.x,mb.p.y+2.4,mb.p.z);scene.add(m);const T=Math.max(.5,dist/14);
  potsF.push({m,v:new THREE.Vector3(dx/T,(dy-.6)/T+9*T,dz/T),kind:'snow'});snd('glide')}
function tickYeti(dt){yetiT-=dt;if(yetiT>0)return;yetiT=45+Math.random()*45;
  if(!survival()||inNether(P.p.x)||inVoid(P.p.x)||diff===0)return;const c=column(Math.floor(P.p.x),Math.floor(P.p.z));
  if(!(c.bio==='icespike'||c.bio==='taiga'&&c.h>=60))return;if(!(daylight<.35||weather))return;if(mobs.some(m=>m.type==='yeti'&&!m.dead))return;
  for(let t=0;t<12;t++){const a=Math.random()*6.28,x=Math.floor(P.p.x+Math.cos(a)*22),z=Math.floor(P.p.z+Math.sin(a)*22);if(!loadedAt(x,z))continue;const h=column(x,z).h;
    let y=h+1;for(let k=0;k<12&&SOLID[getBlock(x,y,z)];k++)y++;if(SOLID[getBlock(x,y+1,z)]||SOLID[getBlock(x,y+2,z)])continue;const m=spawnMob('yeti',x+.5,y+.05,z+.5);m.post=1;toast('❄️ 風雪中傳來低沉的吼聲…');return}}
