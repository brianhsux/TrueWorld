'use strict';
/* 地底要塞與暗影之眼：世界上有三座要塞，眼睛會飛向最近的一座；要塞大廳裡有虛空傳送門框 */
const SY=14;
function strongholds(){const r=[];for(let k=0;k<3;k++){const a=hash(k,501,7)*6.283+k*2.094,d=400+hash(k,502,7)*350;r.push([Math.floor(Math.cos(a)*d/16),Math.floor(Math.sin(a)*d/16)])}return r}
function isStrong(cx,cz){if(inNether(cx*CS))return false;for(const[a,b]of strongholds())if(a===cx&&b===cz)return true;return false}
const FRAMEPOS=[];for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++)if(Math.max(Math.abs(dx),Math.abs(dz))===2&&!(Math.abs(dx)===2&&Math.abs(dz)===2))FRAMEPOS.push([dx,dz]);
function stronghold(ch){if(!isStrong(ch.cx,ch.cz))return;const d=ch.data,X0=ch.cx*CS,Z0=ch.cz*CS,S=(x,y,z,b)=>{d[x+z*CS+y*CSCS]=b};
  for(let z=1;z<=13;z++)for(let x=1;x<=13;x++)for(let y=SY;y<=SY+6;y++){const wall=x===1||x===13||z===1||z===13||y===SY||y===SY+6;S(x,y,z,wall?(hash(X0+x,y,Z0+z)<.2?MOSSY:SBRICK):AIR)}
  // 傳送門框（每個有一成機率已經嵌著眼睛），底下是岩漿
  for(const[dx,dz]of FRAMEPOS)S(7+dx,SY+1,7+dz,hash(X0+dx,SY,Z0+dz)<.1?EFRAME_F:EFRAME);
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)S(7+dx,SY,7+dz,LAVA);
  // 台階、火把、寶箱、通往地表的梯子
  for(let dz=-3;dz<=3;dz++)for(let dx=-3;dx<=3;dx++)if(Math.max(Math.abs(dx),Math.abs(dz))===3)S(7+dx,SY+1,7+dz,SBRICK);S(7,SY+1,4,AIR);
  for(const[x,z]of[[2,2],[12,2],[2,12],[12,12],[7,2],[7,12],[2,7],[12,7]])S(x,SY+3,z,TORCH);
  S(3,SY+1,11,CHEST);const k=MK(X0+3,SY+1,Z0+11);lootKeys.add(k);if(!meta.has(k))meta.set(k,4);
  const top=column(X0+11,Z0+3).h;for(let y=SY+1;y<=top;y++)S(11,y,2,SBRICK);
  for(let y=SY+1;y<=top;y++){S(11,y,3,LADDER);meta.set(MK(X0+11,y,Z0+3),0)}}
/* 暗影之眼：丟出去飛一段，指出最近要塞的方向 */
const eyes=[],eyeGeo=new THREE.BoxGeometry(.22,.22,.22),eyeMat=new THREE.MeshBasicMaterial({color:0x60f0d0});
function nearestStrong(){let best=null;for(const[a,b]of strongholds()){const x=a*16+7.5,z=b*16+7.5,d=Math.hypot(x-P.p.x,z-P.p.z);if(!best||d<best.d)best={x,z,d}}return best}
function useEye(h){if(h&&h.b===EFRAME){setBlock(h.x,h.y,h.z,EFRAME_F);if(survival())useSelected(1);refreshHUD();snd('portal');glowBurst(h.x+.5,h.y+1,h.z+.5,0x60f0d0,8,1);checkVoidPortal(h.x,h.y,h.z);return}
  if(h&&h.b===EFRAME_F){toast('這個框已經有眼睛了');return}
  if(inNether(P.p.x)){toast('暗影之眼在異界裡只是亂轉');return}
  const t=nearestStrong();const dx=t.x-P.p.x,dz=t.z-P.p.z,l=Math.hypot(dx,dz)||1,o=camera.position;
  const m=new THREE.Mesh(eyeGeo,eyeMat);m.position.set(o.x,o.y-.2,o.z);scene.add(m);
  const near=l<24;eyes.push({m,v:near?new THREE.Vector3(0,-3,0):new THREE.Vector3(dx/l*7,3.5,dz/l*7),t:near?1.2:2.2});
  if(survival())useSelected(1);refreshHUD();swing();snd('portal');achieve('eye');
  if(near)toast('暗影之眼往下鑽進了地底…要塞就在正下方！');else if(l<200)toast('要塞已經不遠了（約 '+Math.round(l)+' 格）')}
function tickEyes(dt){for(let i=eyes.length-1;i>=0;i--){const e=eyes[i];e.t-=dt;e.m.position.addScaledVector(e.v,dt);e.v.y-=1.5*dt;e.m.rotation.y+=dt*6;
  if(Math.random()<.6)glowBurst(e.m.position.x,e.m.position.y,e.m.position.z,0x60f0d0,1,.2);
  if(e.t<=0){const p=e.m.position;scene.remove(e.m);eyes.splice(i,1);
    if(Math.random()<.8&&survival())spawnItem(SEYE,1,p.x,p.y,p.z);else{glowBurst(p.x,p.y,p.z,0x60f0d0,12,1.5);snd('break')}}}}
// 十二個框都放了眼睛：中間 3×3 變成虛空傳送門
function checkVoidPortal(x,y,z){for(let cz=z-4;cz<=z+4;cz++)for(let cx=x-4;cx<=x+4;cx++){let ok=true;
    for(const[dx,dz]of FRAMEPOS)if(getBlock(cx+dx,y,cz+dz)!==EFRAME_F){ok=false;break}
    if(!ok)continue;batch(()=>{for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)setBlock(cx+dx,y,cz+dz,VPORTAL)});
    camShake=.4;snd('portal');toast('虛空傳送門開啟了…');achieve('vportal');return true}return false}
