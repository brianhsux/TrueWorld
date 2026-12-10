'use strict';
/* 蜥蜴：沙漠和惡地的沙子上會有曬太陽的小蜥蜴，平常一動也不動，一嚇到就飛快竄走。第一次被打中時會斷尾求生，留下一截還在扭動的尾巴 */
const tails=[];
function lizardSteer(mb,dt,dist,dx,dz){if(mb.dash>0){mb.dash-=dt;return[Math.atan2(-dx,-dz)+Math.sin(performance.now()/90)*.5,mb.D.speed*2.4]}
  if(dist<3.5&&!(keys.ShiftLeft||keys.ShiftRight)){mb.dash=1.2;return[Math.atan2(-dx,-dz),mb.D.speed*2]}
  if(daylight>.5&&Math.random()>dt*.15)return[mb.yaw,0];return null}
function lizardHurt(mb){mb.dash=2.5;if(mb.tailLost||!mb.R.tail)return;mb.tailLost=1;const t=mb.R.tail;t.visible=false;
  const g=new THREE.Group(),m=new THREE.MeshLambertMaterial({color:mb.D.body});for(let i=0;i<3;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(.08-i*.015,.06,.14),m);b.position.z=-i*.13;g.add(b)}
  g.position.set(mb.p.x,mb.p.y+.05,mb.p.z);g.rotation.y=mb.yaw;scene.add(g);tails.push({g,t:6});toast('🦎 蜥蜴斷尾逃走了！');achieve('lizard')}
function tickLizards(dt){for(let i=tails.length-1;i>=0;i--){const q=tails[i];q.t-=dt;const k=performance.now()/1000;q.g.children.forEach((c,j)=>c.rotation.y=Math.sin(k*14+j*1.3)*.5*Math.min(1,q.t/3));if(q.t<=0){scene.remove(q.g);tails.splice(i,1)}}}
