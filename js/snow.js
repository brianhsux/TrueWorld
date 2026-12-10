'use strict';
/* 雪球與雪人：雪球丟出去會把怪物擊退；兩個雪塊頂上放南瓜變成雪人，雪人會朝怪物丟雪球 */
const balls=[],ballGeo=new THREE.BoxGeometry(.18,.18,.18),ballMat=new THREE.MeshLambertMaterial({color:0xf4f8ff});
const pearlMat=new THREE.MeshLambertMaterial({color:0x2a8a78,emissive:0x0a3a30});
function throwBall(x,y,z,vx,vy,vz,owner,kind){const m=new THREE.Mesh(ballGeo,kind==='pearl'?pearlMat:ballMat);m.position.set(x,y,z);scene.add(m);balls.push({m,v:new THREE.Vector3(vx,vy,vz),owner,t:kind==='pearl'?8:4,kind})}
function useSnowball(){const d=new THREE.Vector3();camera.getWorldDirection(d);const o=camera.position;throwBall(o.x+d.x*.4,o.y+d.y*.4-.1,o.z+d.z*.4,d.x*22,d.y*22+1.5,d.z*22,'player');
  if(survival())useSelected(1);refreshHUD();swing();snd('pop')}
function tickBalls(dt){for(let i=balls.length-1;i>=0;i--){const b=balls[i],p=b.m.position;b.t-=dt;b.v.y-=20*dt;
    const steps=3;let hit=false;
    for(let s=0;s<steps&&!hit;s++){p.addScaledVector(b.v,dt/steps);
      if(SOLID[getBlock(Math.floor(p.x),Math.floor(p.y),Math.floor(p.z))])hit=true;
      for(const mb of mobs){if(mb.dead||mb===b.owner||(b.owner!=='player'&&!mb.D.hostile))continue;const hw=mb.D.w/2+.1;
        if(Math.abs(mb.p.x-p.x)<hw&&Math.abs(mb.p.z-p.z)<hw&&p.y>mb.p.y&&p.y<mb.p.y+mb.D.h){const l=Math.hypot(b.v.x,b.v.z)||1;
          if(b.owner==='player'&&mb.D.free)hurtMob(mb,mb.type==='crystal'?1:1,null);
          else if(b.owner==='player'){if(mb.type==='villager'&&typeof snowHitVillager==='function')snowHitVillager(mb);mb.v.x+=b.v.x/l*5;mb.v.z+=b.v.z/l*5;mb.v.y=3.5;mb.hurtT=.4;mobSound(mb,1)}else hurtMob(mb,1,{x:p.x-b.v.x,z:p.z-b.v.z});hit=true;break}}
      if(!hit&&b.kind==='fight'&&Math.hypot(p.x-P.p.x,p.y-P.p.y-1,p.z-P.p.z)<.8){hit=true;snowHitPlayer(b)}
      if(!hit&&b.owner!=='player'&&p.distanceTo(P.p)<.1)hit=true}
    if(hit&&b.kind==='pearl')pearlLand(p,b.v);
    if(hit&&b.kind==='egg')eggLand(p);
    if(hit||b.t<=0){if(b.kind!=='pearl'&&b.kind!=='egg')burst(p.x-.5,p.y-.5,p.z-.5,SNOW,5,.8);scene.remove(b.m);balls.splice(i,1)}}}
function clearBalls(){while(balls.length)scene.remove(balls.pop().m)}
function checkSnowman(x,y,z,b){if(b!==PUMPKIN&&b!==JACKO)return false;if(getBlock(x,y-1,z)!==SNOW||getBlock(x,y-2,z)!==SNOW)return false;
  batch(()=>{setBlock(x,y,z,AIR);setBlock(x,y-1,z,AIR);setBlock(x,y-2,z,AIR)});burst(x,y-1,z,SNOW,12,1);
  const mb=spawnMob('snowg',x+.5,y-2+.02,z+.5);mb.owned=true;mb.home=[x+.5,y-2,z+.5];snd('pop');toast('雪人誕生了！');achieve('snowman');dirtySave=true;return true}
// 雪人：站著不太動，看到怪物就丟雪球；在沙漠、異界或下雨的熱地方會慢慢融化
function snowSteer(mb,dt){const p=mb.p;mb.throwT=(mb.throwT||0)-dt;
  if((mb.meltT=(mb.meltT||0)-dt)<=0){mb.meltT=2;const bio=inNether(p.x)?'nether':column(Math.floor(p.x),Math.floor(p.z)).bio;if(bio==='desert'||bio==='nether'||bio==='jungle')hurtMob(mb,1,null);
    // 走過的地方留下雪
    const bx=Math.floor(p.x),by=Math.floor(p.y),bz=Math.floor(p.z);if(getBlock(bx,by-1,bz)===GRASS&&bio!=='desert')setBlock(bx,by-1,bz,SNOW)}
  let t=null,bd=12;for(const m of mobs)if(m.D.hostile&&!m.dead){const d=m.p.distanceTo(p);if(d<bd){bd=d;t=m}}
  if(t){const tx=t.p.x-p.x,tz=t.p.z-p.z,ty=t.p.y+t.D.h*.6-(p.y+1.5),hd=Math.hypot(tx,tz)||1;
    if(mb.throwT<=0){mb.throwT=.9;const sp=14,tt=hd/sp;throwBall(p.x+tx/hd*.5,p.y+1.5,p.z+tz/hd*.5,tx/hd*sp,ty/tt+10*tt,tz/hd*sp,mb)}
    return[Math.atan2(tx,tz),0]}
  if(mb.home){const hx=mb.home[0]-p.x,hz=mb.home[2]-p.z;if(hx*hx+hz*hz>64)return[Math.atan2(hx,hz),mb.D.speed]}
  return null}
