'use strict';
/* 重力法杖：在準心處（最遠 20 格）生成一個持續 3 秒的小黑洞，把附近的怪物吸到中心並持續造成傷害，結束時向外爆開。
   和火焰、冰霜、雷電搭配，把怪物聚在一起最好用。Boss 只會被輕微拉動 */
const wells=[];
function castGrav(S,L){const d=camera.getWorldDirection(new THREE.Vector3()),h=ray(20);let p;
  if(h)p=new THREE.Vector3(h.x+.5+h.n[0]*.9,h.y+.5+h.n[1]*.9+1,h.z+.5+h.n[2]*.9);else p=camera.position.clone().addScaledVector(d,14);
  const g=new THREE.Group(),core=new THREE.Mesh(new THREE.SphereGeometry(.45,14,10),new THREE.MeshBasicMaterial({color:0x08000f})),
    halo=new THREE.Mesh(new THREE.SphereGeometry(.75,14,10),new THREE.MeshBasicMaterial({color:0x8040ff,transparent:true,opacity:.35,depthWrite:false})),
    ring=new THREE.Mesh(new THREE.TorusGeometry(1.4,.07,6,32),new THREE.MeshBasicMaterial({color:0xc090ff,transparent:true,opacity:.7}));
  ring.rotation.x=Math.PI/2;g.add(core,halo,ring);g.position.copy(p);scene.add(g);
  wells.push({g,ring,halo,p,t:3+L*.5,r:7+L,dmg:S.dmg,tick:0});snd('portal');achieve('grav')}
function tickWells(dt){for(let i=wells.length-1;i>=0;i--){const W=wells[i];W.t-=dt;W.tick-=dt;const s=Math.min(1,W.t*2);
    W.ring.rotation.z+=dt*6;W.ring.scale.setScalar(s*(1+.15*Math.sin(W.t*12)));W.halo.scale.setScalar(s*(1+.2*Math.sin(W.t*9)));
    for(let k=0;k<2;k++)if(Math.random()<dt*25){const a=Math.random()*6.28,r=W.r*.8;glowBurst(W.p.x+Math.cos(a)*r,W.p.y+(Math.random()-.5)*2,W.p.z+Math.sin(a)*r,Math.random()<.5?0x8040ff:0xd0b0ff,1,.2)}
    const hit=W.tick<=0;if(hit)W.tick=.5;
    for(const m of mobs){if(m.dead||m.tame||m.owned)continue;const dx=W.p.x-m.p.x,dy=W.p.y-(m.p.y+m.D.h/2),dz=W.p.z-m.p.z,dd=Math.hypot(dx,dy,dz);if(dd>W.r)continue;
      const boss=m.D.boss||m.type==='warden'||m.type==='colossus',f=(boss?3:16)*dt/(dd+.6);if(dd>.8){m.p.x+=dx*f;m.p.z+=dz*f;if(m.v)m.v.y=Math.max(m.v.y,dy>0?Math.min(4,dy*2):m.v.y)}
      if(hit&&dd<W.r*.6)hurtMob(m,W.dmg*.25,null)}
    if(W.t<=0){scene.remove(W.g);W.g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()});wells.splice(i,1);
      for(let k=0;k<24;k++)glowBurst(W.p.x,W.p.y,W.p.z,k%2?0xc090ff:0xffffff,1,1.6);snd('explode');
      for(const m of mobs){if(m.dead||m.tame||m.owned)continue;const dx=m.p.x-W.p.x,dz=m.p.z-W.p.z,dd=Math.hypot(dx,dz);if(dd>3)continue;hurtMob(m,W.dmg,null);if(m.v){m.v.y=6;m.v.x+=dx/(dd||1)*5;m.v.z+=dz/(dd||1)*5}}}}}
