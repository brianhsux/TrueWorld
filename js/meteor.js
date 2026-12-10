'use strict';
/* 流星雨：有些晴朗的夜晚天上會劃過一道道流星；偶爾有一顆隕石砸在附近，坑底留下可以挖的隕鐵 */
let shower=false,mtWasNight=false,meteorT=0,crashDone=false;const streaks=[];
const streakMat=new THREE.LineBasicMaterial({color:0xfff2c0,transparent:true,opacity:.9,fog:false});
function newStreak(big,target){const g=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]);const l=new THREE.Line(g,streakMat);l.frustumCulled=false;scene.add(l);
  const a=Math.random()*6.28,from=target?new THREE.Vector3(target.x+60,target.y+140,target.z+30):new THREE.Vector3(P.p.x+Math.cos(a)*120,P.p.y+90+Math.random()*40,P.p.z+Math.sin(a)*120);
  const v=target?target.clone().sub(from).normalize().multiplyScalar(90):new THREE.Vector3(-Math.cos(a)*.6+Math.random()-.5,-.35,-Math.sin(a)*.6+Math.random()-.5).normalize().multiplyScalar(70+Math.random()*40);
  streaks.push({l,g,p:from,v,life:target?3:1+Math.random()*.6,len:big?14:6+Math.random()*6,target})}
function meteorCrash(t){const x=Math.floor(t.x),y=Math.floor(t.y),z=Math.floor(t.z);explode(x+.5,y+.5,z+.5,3.6);snd('boom');flash=.7;
  batch(()=>{for(let dx=-4;dx<=4;dx++)for(let dz=-4;dz<=4;dz++){const d=Math.hypot(dx,dz);if(d>4.4||d<2.6)continue;
      let yy=y+3;while(yy>y-4&&getBlock(x+dx,yy,z+dz)===AIR)yy--;if(Math.random()<.5)setBlock(x+dx,yy,z+dz,Math.random()<.3?OBSIDIAN:COBBLE)}
    let by=y;while(by>2&&getBlock(x,by-1,z)===AIR)by--;setBlock(x,by,z,METEOR);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(Math.random()<.6&&getBlock(x+a,by-1,z+b)!==AIR)setBlock(x+a,by,z+b,METEOR)});
  if(typeof addWaypoint==='function')addWaypoint('隕石',x,y,z,'#ff9a40');toast('☄️ 一顆隕石墜落在附近！',true);achieve('meteor')}
function tickMeteors(dt){
  const night=daylight<.15;if(night&&!mtWasNight){shower=weather===0&&!inNether(P.p.x)&&!inVoid(P.p.x)&&Math.random()<.22;crashDone=false;if(shower)toast('🌠 今晚有流星雨')}
  if(!night)shower=false;mtWasNight=night;
  if(shower&&weather===0){meteorT-=dt;if(meteorT<=0){meteorT=.3+Math.random()*1.4;newStreak(false)}
    if(!crashDone&&Math.random()<dt/90){crashDone=true;const a=Math.random()*6.28,r=28+Math.random()*30,x=Math.floor(P.p.x+Math.cos(a)*r),z=Math.floor(P.p.z+Math.sin(a)*r);
      if(loadedAt(x,z)){const g=groundAt(x,z);if(g>SEA)newStreak(true,new THREE.Vector3(x+.5,g,z+.5))}}}
  for(let i=streaks.length-1;i>=0;i--){const s=streaks[i];s.life-=dt;s.p.addScaledVector(s.v,dt);
    if(s.target&&s.p.y<=s.target.y+.5){meteorCrash(s.target);s.life=0}
    if(s.life<=0){scene.remove(s.l);s.g.dispose();streaks.splice(i,1);continue}
    const tail=s.p.clone().addScaledVector(s.v,-s.len/s.v.length());s.g.setFromPoints([s.p,tail])}}
