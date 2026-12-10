'use strict';
/* 毒霧法杖：朝準星方向丟出一團毒霧，落在碰到的方塊或生物位置，持續數秒；霧裡的敵對生物每半秒受一次傷害。
   霧裡有著火的生物（先用火焰法杖點燃）會引爆整團毒霧，對範圍內所有敵人造成三倍傷害。強化等級越高，霧越大、越久、越痛 */
const miasmas=[];
function castMiasma(S,L){const d=new THREE.Vector3();camera.getWorldDirection(d);const o=camera.position,R=14+2*L;let t=1.5,hit=false;const p=new THREE.Vector3();
  for(;t<R&&!hit;t+=.4){p.set(o.x+d.x*t,o.y+d.y*t,o.z+d.z*t);const b=BL[getBlock(Math.floor(p.x),Math.floor(p.y),Math.floor(p.z))];if(b&&b.solid){t-=.6;hit=true;break}
    for(const m of mobs){if(m.dead)continue;if(Math.abs(m.p.x-p.x)<m.D.w/2+.3&&Math.abs(m.p.z-p.z)<m.D.w/2+.3&&p.y>m.p.y-.2&&p.y<m.p.y+m.D.h+.2){hit=true;break}}}
  p.set(o.x+d.x*t,o.y+d.y*t+.3,o.z+d.z*t);const r=3+.4*L;
  const g=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),new THREE.MeshBasicMaterial({color:S.col,transparent:true,opacity:.14,depthWrite:false}));g.position.copy(p);g.scale.setScalar(.3);scene.add(g);
  miasmas.push({p:p.clone(),r,t:6+L,tk:0,dmg:S.dmg+L*.5,g,S,max:0});
  for(let k=4;k<12;k++){const u=k/12;glowBurst(o.x+d.x*t*u,o.y-.3+d.y*t*u,o.z+d.z*t*u,S.col2,1,.2)}glowBurst(p.x,p.y,p.z,S.col,14,2);
  try{if(ac){noiseHit(.25,900,.18);tone(260,90,.5,'sine',.1)}}catch(e){}}
function tickMiasma(dt){for(let i=miasmas.length-1;i>=0;i--){const c=miasmas[i];c.t-=dt;c.tk-=dt;
    const s=c.r*Math.min(1,(6-Math.min(6,c.t))*2+.3)*(1+Math.sin(performance.now()/260)*.04);c.g.scale.setScalar(s);c.g.material.opacity=.14*Math.min(1,c.t/1.2);
    if(c.tk<=0){c.tk=.5;let n=0,fire=false;const inside=[];
      for(const m of mobs){if(m.dead||m.tame||m.owned||!m.D.hostile)continue;const dx=m.p.x-c.p.x,dy=m.p.y+m.D.h*.5-c.p.y,dz=m.p.z-c.p.z;if(dx*dx+dy*dy+dz*dz>c.r*c.r)continue;inside.push(m);if(m.fireT>0)fire=true}
      if(fire){for(const m of inside)hurtMob(m,c.dmg*3,c.p);glowBurst(c.p.x,c.p.y,c.p.z,0xffa030,30,5);glowBurst(c.p.x,c.p.y,c.p.z,c.S.col2,16,3);if(typeof shockwave==='function')shockwave(c.p.x,c.p.y,c.p.z,.8);
        try{if(ac){noiseHit(.5,300,.4);tone(140,50,.5,'sawtooth',.18)}}catch(e){}toast('💥 毒霧被點燃引爆！');achieve('miasmafire');c.t=0}
      else{for(const m of inside){hurtMob(m,c.dmg,m.hp<=c.dmg?c.p:null);n++}c.max=Math.max(c.max,n);if(n>=3)achieve('miasma3');
        for(let k=0;k<5;k++){const a=Math.random()*6.28,rr=Math.random()*c.r*.8;glowBurst(c.p.x+Math.cos(a)*rr,c.p.y+(Math.random()-.4)*c.r*.6,c.p.z+Math.sin(a)*rr,k%2?c.S.col:c.S.col2,1,.3)}}}
    if(c.t<=0){scene.remove(c.g);c.g.geometry.dispose();c.g.material.dispose();miasmas.splice(i,1)}}}
