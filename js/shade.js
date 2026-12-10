'use strict';
/* 暗影行者：夜晚出沒，被盯著看或被打會發狂；挨打時會瞬移。掉落傳送珍珠 */
function shadeSteer(mb,dt,dx,dy,dz,dist){
  if(!mb.angry&&survival()&&!dead&&dist<22){const d=new THREE.Vector3();camera.getWorldDirection(d);const o=camera.position,tx=mb.p.x-o.x,ty=mb.p.y+2.5-o.y,tz=mb.p.z-o.z,l=Math.hypot(tx,ty,tz)||1;
    if((d.x*tx+d.y*ty+d.z*tz)/l>.985&&canSee(mb)){mb.angry=1;mobSound(mb,1);toast('暗影行者盯上你了！');camShake=Math.max(camShake,.15)}}
  if(mb.angry){mb.calmT=(mb.calmT||30)-dt;if(mb.calmT<=0||dist>40){mb.angry=0;mb.calmT=30}else return null}
  // 平靜時慢慢晃，偶爾瞬移
  mb.turnT=(mb.turnT||0)-dt;if(mb.turnT<=0){mb.turnT=2+Math.random()*4;mb.dir=Math.random()*6.28;mb.walk=Math.random()<.5;if(Math.random()<.08)shadeTeleport(mb)}
  if(rainAmt>.5&&Math.random()<dt*.3)shadeTeleport(mb);
  return[mb.dir||0,mb.walk?mb.D.speed*.4:0]}
function shadeTeleport(mb){const p=mb.p;for(let t=0;t<12;t++){const x=Math.floor(p.x+(Math.random()-.5)*16),z=Math.floor(p.z+(Math.random()-.5)*16);
    for(let y=Math.floor(p.y)+4;y>p.y-6;y--)if(SOLID[getBlock(x,y-1,z)]&&getBlock(x,y,z)===AIR&&getBlock(x,y+1,z)===AIR&&getBlock(x,y+2,z)===AIR&&getBlock(x,y-1,z)!==LEAVES){
      glowBurst(p.x,p.y+1.4,p.z,0xa040ff,10,1.6);p.set(x+.5,y+.02,z+.5);mb.v.set(0,0,0);glowBurst(p.x,p.y+1.4,p.z,0xa040ff,10,1.6);snd('portal');return true}}return false}
/* 傳送珍珠：丟出去，落地時傳送過去，會受一點傷 */
function usePearl(){const d=new THREE.Vector3();camera.getWorldDirection(d);const o=camera.position;throwBall(o.x+d.x*.4,o.y+d.y*.4-.1,o.z+d.z*.4,d.x*20,d.y*20+2,d.z*20,'player','pearl');
  if(survival())useSelected(1);refreshHUD();swing();snd('pop')}
function pearlLand(p,v){// 退回到碰撞前的位置，找一個站得下的地方
  const q=p.clone().addScaledVector(v,-.03);let x=Math.floor(q.x),y=Math.floor(q.y),z=Math.floor(q.z);
  for(let k=0;k<3&&(SOLID[getBlock(x,y,z)]||SOLID[getBlock(x,y+1,z)]);k++)y++;
  if(P.riding)dismount();glowBurst(P.p.x,P.p.y+1,P.p.z,0xa040ff,12,1.5);P.p.set(x+.5,y+.01,z+.5);P.v.set(0,0,0);P.fallY=null;unstick();
  glowBurst(P.p.x,P.p.y+1,P.p.z,0xa040ff,14,1.8);snd('portal');if(survival())damage(2,'傳送時摔死了');achieve('pearl')}
