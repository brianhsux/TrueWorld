'use strict';
/* 水晶蜘蛛：秘境夜晚和水晶地窖裡出沒的紫色蜘蛛，背上長著發光的水晶。會從遠處吐出黏稠的水晶絲，被打中會減速幾秒。打倒後掉落魔力水晶和線 */
function mspiderSteer(mb,dt,dist){mb.shotT=(mb.shotT??1.5+Math.random()*2)-dt;if(mb.shotT>0||dist>13||dist<3||dead||fxOn('invis'))return;mb.shotT=3+Math.random()*2;
  const o=new THREE.Vector3(mb.p.x,mb.p.y+.6,mb.p.z),v=new THREE.Vector3(P.p.x,P.p.y+1,P.p.z).sub(o).normalize().multiplyScalar(11);v.y+=1.2;
  const m=new THREE.Mesh(new THREE.BoxGeometry(.22,.22,.22),new THREE.MeshBasicMaterial({color:0xe0d0ff}));m.position.copy(o);scene.add(m);
  wispOrbs.push({m,v,life:2.5,dmg:1,drain:0,slow:3,why:'被水晶蜘蛛纏住了'});snd('click')}
function tickSilk(dt){if(P.silkT>0){P.silkT-=dt;if(Math.random()<dt*10)glowBurst(P.p.x+(Math.random()-.5),P.p.y+.3,P.p.z+(Math.random()-.5),0xe0d0ff,1,.2)}}
