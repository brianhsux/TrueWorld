'use strict';
/* 時間法杖：以自己為中心展開一個時間減速結界（半徑 8 格、持續 6 秒，強化等級越高越大越久）。
   結界裡的怪物移動和攻擊都慢到 30%，敵人射來的彈幕也會在結界中放慢。結界會跟著你移動 */
let tfield=null;
function castTime(S,L){if(tfield)endTime();const r=8+L*1.5,g=new THREE.Group();
  const sh=new THREE.Mesh(new THREE.SphereGeometry(1,28,18),new THREE.MeshBasicMaterial({color:0xa0c8ff,transparent:true,opacity:.1,side:THREE.BackSide,depthWrite:false}));
  const rings=[];for(let k=0;k<3;k++){const m=new THREE.Mesh(new THREE.TorusGeometry(1,.012,4,48),new THREE.MeshBasicMaterial({color:0xe0f0ff,transparent:true,opacity:.5,depthWrite:false}));m.rotation.set(k*1.05,k*.7,0);g.add(m);rings.push(m)}
  g.add(sh);g.scale.setScalar(.1);scene.add(g);tfield={g,rings,r,t:6+L,grow:0};snd('portal');achieve('timefield');toast('⏳ 時間變慢了……')}
function endTime(){if(!tfield)return;scene.remove(tfield.g);tfield.g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()});tfield=null}
function inTime(x,y,z){return tfield&&Math.hypot(x-P.p.x,y-P.p.y,z-P.p.z)<tfield.r}
function tickTimeField(dt){if(!tfield)return;const F=tfield;F.t-=dt;F.grow=Math.min(1,F.grow+dt*3);const s=F.r*F.grow*(F.t<.5?Math.max(.01,F.t*2):1);
  F.g.position.set(P.p.x,P.p.y+1,P.p.z);F.g.scale.setScalar(s);F.rings.forEach((m,k)=>{m.rotation.z+=dt*(k%2?.4:-.3);m.rotation.y+=dt*.2});
  for(const m of mobs){if(m.dead||m.tame||m.owned||!inTime(m.p.x,m.p.y,m.p.z))continue;m.v.x*=.3;m.v.z*=.3;if(m.v.y>0)m.v.y*=.6;m.atkT=(m.atkT||0)+dt*.7;if(Math.random()<dt*2)glowBurst(m.p.x,m.p.y+m.D.h+.3,m.p.z,0xe0f0ff,1,.2)}
  for(const o of wispOrbs)if(o.m&&inTime(o.m.position.x,o.m.position.y,o.m.position.z))o.m.position.addScaledVector(o.v,-dt*.7);
  if(Math.random()<dt*10){const a=Math.random()*6.28,b=Math.acos(Math.random()*2-1);glowBurst(P.p.x+F.r*.9*Math.sin(b)*Math.cos(a),P.p.y+1+F.r*.9*Math.cos(b),P.p.z+F.r*.9*Math.sin(b)*Math.sin(a),0xc0e0ff,1,.25)}
  if(F.t<=0)endTime()}
