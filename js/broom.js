'use strict';
/* 飛天掃帚：拿著掃帚右鍵騎上去，往準心方向飛（抬頭就往上、低頭就往下），跳躍鍵／C 鍵上升下降，再按一次右鍵下來。
   生存模式下每秒消耗 1 點法力（秘境裡不耗法力），法力用完會自動落地並獲得短暫緩降 */
let broomMesh=null,broomChk=false;
function makeBroom(){const g=new THREE.Group(),M=c=>new THREE.MeshLambertMaterial({color:c});
  const stick=new THREE.Mesh(new THREE.BoxGeometry(.08,.08,1.7),M(0x8a5a2a));g.add(stick);
  const band=new THREE.Mesh(new THREE.BoxGeometry(.14,.14,.08),M(0xc8a040));band.position.z=-.75;g.add(band);
  for(let i=0;i<10;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(.05,.05,.55),M(i%2?0xd8b860:0xc09a40));const a=i/10*6.28;b.position.set(Math.cos(a)*.1,Math.sin(a)*.1,-1.05);b.rotation.set(Math.sin(a)*.25,-Math.cos(a)*.25,0);g.add(b)}
  scene.add(g);return g}
function toggleBroom(){if(P.broom){dismountBroom();return}if(P.riding||dead)return;if(survival()&&!inMagic(P.p.x)&&(P.mana||0)<3){toast('法力不足，掃帚飛不起來');return}
  P.broom=true;P.fly=true;P.v.y=4;if(!broomMesh)broomMesh=makeBroom();broomMesh.visible=true;snd('glide');swing();achieve('broom');toast('🧹 騎上飛天掃帚！抬頭往上飛、低頭往下衝')}
function dismountBroom(soft){P.broom=false;P.fly=!survival()&&P.fly&&false;if(broomMesh)broomMesh.visible=false;P.fallY=P.p.y;if(soft)P.fx.slowfall=Math.max(P.fx.slowfall||0,6);snd('place')}
function tickBroom(dt){if(!broomChk){broomChk=true;if(survival()&&P.fly)P.fly=false}
  if(!P.broom)return;if(dead||P.riding||!(inv[slot]&&inv[slot].id===BROOM)){dismountBroom(true);return}
  if(survival()&&!inMagic(P.p.x)){P.mana=Math.max(0,(P.mana||0)-dt);if(P.mana<=0){toast('法力耗盡，掃帚失去了魔力！');dismountBroom(true);return}}
  P.fly=true;const b=broomMesh;b.position.set(P.p.x,P.p.y+.55,P.p.z);b.rotation.set(0,P.yaw+Math.PI,0,'YXZ');b.rotateX(-P.pitch*.5);
  const sp=Math.hypot(P.v.x,P.v.z);if(sp>3&&Math.random()<dt*20)glowBurst(P.p.x+Math.sin(P.yaw)*1.1,P.p.y+.55,P.p.z+Math.cos(P.yaw)*1.1,[0xffe080,0xd0a0ff,0x90e0ff][Math.random()*3|0],1,.3);
  if(sp>12)ST.broomFast=1}
