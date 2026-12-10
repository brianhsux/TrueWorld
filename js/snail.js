'use strict';
/* 蝸牛：下雨天的沼澤與草地會冒出慢吞吞的蝸牛，背著螺旋花紋的殼，爬過的地方會留下一道亮晶晶的黏液痕跡。被打會縮進殼裡一陣子 */
const slimeTrail=[],trailGeo=new THREE.PlaneGeometry(.22,.22);trailGeo.rotateX(-Math.PI/2);
const trailMat=new THREE.MeshBasicMaterial({color:0xcfe8ff,transparent:true,opacity:.45,depthWrite:false});
function snailSteer(mb,dt,dist,dx,dz){if(mb.shell>0){mb.shell-=dt;if(mb.R.head)mb.R.head.scale.setScalar(.01);return[mb.yaw,0]}if(mb.R.head)mb.R.head.scale.setScalar(1);
  mb.trT=(mb.trT||0)-dt;if(mb.trT<=0&&mb.ground){mb.trT=.5;const by=Math.floor(mb.p.y-.05);if(SOLID[getBlock(Math.floor(mb.p.x),by,Math.floor(mb.p.z))]){const m=new THREE.Mesh(trailGeo,trailMat.clone());m.position.set(mb.p.x,by+1.012,mb.p.z);scene.add(m);slimeTrail.push({m,t:40});if(slimeTrail.length>160){const o=slimeTrail.shift();scene.remove(o.m)}}}
  if(dist<2.5)achieve('snail');if(Math.random()<dt*.3)mb.sdir=Math.random()*6.28;return[mb.sdir??mb.yaw,mb.D.speed]}
function snailHurt(mb){mb.shell=6}
function tickSnails(dt){for(let i=slimeTrail.length-1;i>=0;i--){const q=slimeTrail[i];q.t-=dt;q.m.material.opacity=.45*Math.min(1,q.t/10)*(.75+.25*Math.sin(performance.now()/300+i));if(q.t<=0){scene.remove(q.m);q.m.material.dispose();slimeTrail.splice(i,1)}}
  // 下雨時在附近草地冒出蝸牛
  if(rainAmt<.5||Math.random()>dt*.15||inNether(P.p.x))return;let n=0;for(const m of mobs)if(m.type==='snail')n++;if(n>=5)return;
  const a=Math.random()*6.28,r=8+Math.random()*14,x=Math.floor(P.p.x+Math.cos(a)*r),z=Math.floor(P.p.z+Math.sin(a)*r);if(!loadedAt(x,z))return;
  const c=column(x,z);if(c.bio!=='swamp'&&c.bio!=='plains'&&c.bio!=='jungle')return;const y=c.h;if(getBlock(x,y,z)!==GRASS||getBlock(x,y+1,z)!==AIR&&getBlock(x,y+1,z)!==TALLGRASS)return;spawnMob('snail',x+.5,y+1.05,z+.5)}
