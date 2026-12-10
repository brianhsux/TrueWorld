'use strict';
/* 水晶魔像：四塊紫水晶塊排成 T 字、頂上放一顆魔力水晶燈（發光水晶方塊）召喚。牠會跟著你走，近身用拳頭揍怪物，
   遠處的怪物則發射追蹤的水晶飛彈；離你太遠時會自己傳送回你身邊 */
function checkCGolem(x,y,z,b){if(b!==MCRYST)return false;if(getBlock(x,y-1,z)!==AMETHYST||getBlock(x,y-2,z)!==AMETHYST)return false;
  let arms=null;if(getBlock(x+1,y-1,z)===AMETHYST&&getBlock(x-1,y-1,z)===AMETHYST)arms=[[x+1,z],[x-1,z]];else if(getBlock(x,y-1,z+1)===AMETHYST&&getBlock(x,y-1,z-1)===AMETHYST)arms=[[x,z+1],[x,z-1]];
  if(!arms)return false;batch(()=>{setBlock(x,y,z,AIR);setBlock(x,y-1,z,AIR);setBlock(x,y-2,z,AIR);for(const[a,c]of arms)setBlock(a,y-1,c,AIR)});
  for(const[a,c]of arms)glowBurst(a+.5,y-.5,c+.5,0xc0a0ff,10,1);spawnCGolem(x+.5,y-2+.02,z+.5);snd('levelup');toast('💎 水晶魔像甦醒了！牠會跟著你戰鬥');achieve('cgolem');dirtySave=true;return true}
function spawnCGolem(x,y,z){const mb=spawnMob('cgolem',x,y,z);if(!mb)return null;mb.owned=true;mb.home=[x,y,z];
  const cm=new THREE.MeshLambertMaterial({color:0xa8e8ff,emissive:0x5040c0,emissiveIntensity:.5});mb.R.mats.push(cm);
  for(const[sx,sy,h]of[[-.42,1.38,.36],[.42,1.38,.3],[-.3,1.4,.22],[.28,1.42,.2]]){const c=new THREE.Mesh(new THREE.BoxGeometry(.14,h,.14),cm);c.position.set(sx,sy+h/2,0);c.rotation.z=sx;mb.R.root.add(c)}return mb}
function tickCGolems(dt){for(const mb of mobs){if(mb.type!=='cgolem'||mb.dead)continue;if(!mb.angry){mb.home=[P.p.x,P.p.y,P.p.z];if(mb.p.distanceTo(P.p)>40){const a=Math.random()*6.28;mb.p.set(P.p.x+Math.cos(a)*3,P.p.y+.5,P.p.z+Math.sin(a)*3);glowBurst(mb.p.x,mb.p.y+1,mb.p.z,0xc0a0ff,12,1.2)}}
    if(Math.random()<dt*3)glowBurst(mb.p.x,mb.p.y+2.2,mb.p.z,0xb8e8ff,1,.3);
    const t=mb.target;mb.shotT=(mb.shotT??1)-dt;if(!t||t.dead||mb.shotT>0)continue;const d=t.p.distanceTo(mb.p);if(d<3||d>16)continue;mb.shotT=1.6;
    const o=new THREE.Vector3(mb.p.x,mb.p.y+2,mb.p.z),v=new THREE.Vector3(t.p.x,t.p.y+t.D.h/2,t.p.z).sub(o).normalize().multiplyScalar(14);
    const g=new THREE.Group();g.add(new THREE.Mesh(new THREE.BoxGeometry(.16,.16,.16),new THREE.MeshBasicMaterial({color:0xffffff})),new THREE.Mesh(new THREE.BoxGeometry(.3,.3,.3),new THREE.MeshBasicMaterial({color:0xa080ff,transparent:true,opacity:.55})));
    g.position.copy(o);scene.add(g);bolts.push({g,kind:WSPIRIT,v,life:2.5,S:Object.assign({},SPELLS[WSPIRIT],{col:0xa080ff,dmg:6,speed:14})});snd('click')}}
