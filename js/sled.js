'use strict';
/* 雪橇：放在地上坐上去，在雪地、冰上滑得飛快，下坡還會越滑越快；在草地、泥土上就很難拉動 */
function sledMesh(){const g=new THREE.Group(),w=new THREE.MeshLambertMaterial({color:0xa8402c}),r=new THREE.MeshLambertMaterial({color:0x8a8a96});
  const b=(W,h,d,x,y,z,m)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(W,h,d),m);q.position.set(x,y,z);g.add(q);return q};
  b(.06,.06,1.6,-.4,.03,0,r);b(.06,.06,1.6,.4,.03,0,r);b(.06,.2,.06,-.4,.12,-.82,r).rotation.x=-.6;b(.06,.2,.06,.4,.12,-.82,r).rotation.x=-.6;
  for(const z of[-.5,0,.5])b(.06,.14,.06,-.4,.12,z,r),b(.06,.14,.06,.4,.12,z,r);b(.96,.06,1.5,0,.2,0,w);b(.96,.24,.06,0,.32,.72,w);
  scene.add(g);return g}
function spawnSled(x,y,z,yaw=0){const c={boat:true,sled:true,pos:new THREE.Vector3(x,y,z),yaw,vx:0,vz:0,vy:0,m:sledMesh()};boats.push(c);placeBoat(c);dirtySave=true;return c}
const SLICK=new Set([SNOW,SNOWB,ICE,PICE]);
function tickSled(c,dt){const rider=P.riding===c,below=getBlock(Math.floor(c.pos.x),Math.floor(c.pos.y-.08),Math.floor(c.pos.z)),slick=SLICK.has(below),ground=SOLID[below];
  if(rider){c.yaw+=(((P.yaw-c.yaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI)*Math.min(1,dt*2.5);
    const fw=(keys.KeyW?1:0)-(keys.KeyS?1:0)-joy.y;if(fw){const a=(slick?7:1.5)*fw*dt;c.vx-=Math.sin(c.yaw)*a;c.vz-=Math.cos(c.yaw)*a}}
  // 下坡加速：前方低就往前推
  if(slick&&ground){const fx=-Math.sin(c.yaw),fz=-Math.cos(c.yaw),ah=getBlock(Math.floor(c.pos.x+fx),Math.floor(c.pos.y-.08),Math.floor(c.pos.z+fz));if(!SOLID[ah]&&Math.hypot(c.vx,c.vz)>.5){c.vx+=fx*dt*6;c.vz+=fz*dt*6}}
  c.vy=ground?Math.max(c.vy,0)*.5:Math.max(c.vy-24*dt,-30);
  const fr=slick?.35:4.5;c.vx*=Math.max(0,1-dt*fr);c.vz*=Math.max(0,1-dt*fr);
  // 雪橇只能沿著自己朝的方向滑（側滑很快就停）
  const fx=-Math.sin(c.yaw),fz=-Math.cos(c.yaw),along=c.vx*fx+c.vz*fz;c.vx+=(fx*along-c.vx)*Math.min(1,dt*3);c.vz+=(fz*along-c.vz)*Math.min(1,dt*3);
  const sp=Math.hypot(c.vx,c.vz),mx=slick?13:2.5;if(sp>mx){c.vx*=mx/sp;c.vz*=mx/sp}
  let hitH=false;collideMove(c.pos,.5,.5,0,c.vx*dt,null)&&(hitH=true);collideMove(c.pos,.5,.5,2,c.vz*dt,null)&&(hitH=true);
  if(!hitH&&ground)collideMove(c.pos,.5,.5,1,0,null);
  if(collideMove(c.pos,.5,.5,1,c.vy*dt,null))c.vy=0;
  if(hitH){// 撞到一格高的台階就試著爬上去
    if(sp>1&&!SOLID[getBlock(Math.floor(c.pos.x),Math.floor(c.pos.y+1.1),Math.floor(c.pos.z))]&&ground){c.pos.y+=1.05}else{c.vx*=.2;c.vz*=.2}}
  placeBoat(c);if(sp>.05)dirtySave=true;
  if(rider){P.p.set(c.pos.x,c.pos.y+.05,c.pos.z);P.v.set(0,0,0);P.fallY=null;if(sp>10)achieve('sled');if(sp>2&&slick&&Math.random()<dt*20)glowBurst(c.pos.x,c.pos.y+.1,c.pos.z,0xffffff,1,.8)}
  else if(c.pos.y<1)removeBoat(c,false)}
function placeSledAt(h){const ax=h.x+h.n[0],ay=h.y+h.n[1],az=h.z+h.n[2];if(SOLID[getBlock(ax,ay,az)]||h.n[1]!==1)return false;spawnSled(ax+.5,ay,az+.5,P.yaw);return true}
