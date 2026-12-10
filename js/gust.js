'use strict';
/* 疾風法杖：朝前方噴出一道扇形強風（約 10 格、左右各 40°），範圍內的敵對生物被吹飛、往上抬起並受到少量傷害；
   施法者身上的火會被吹熄。強化等級越高距離越遠、吹得越猛。
   朝腳下施放是「疾風跳」，把自己往上推並重設墜落高度。
   元素反應：吹到著火的怪物觸發「火旋風」、吹到冰凍的怪物觸發「暴風雪」，都會擴散到附近的敵人 */
function castGust(S,L){const d=new THREE.Vector3();camera.getWorldDirection(d);const R=10+2*L,cosA=Math.cos(.7),push=14+3*L;let n=0,fs=0;
  for(const m of mobs){if(m.dead||m.tame||m.owned)continue;const to=m.p.clone().sub(P.p);to.y+=.5;const dist=to.length();if(dist>R||dist<.01)continue;
    if(to.clone().normalize().dot(d)<cosA)continue;const k=1-dist/R*.5,f=d.clone();f.y=Math.max(f.y,0)+.45;f.normalize().multiplyScalar(push*k*(m.D.boss?.2:1));
    if(m.D.hostile){let dm=S.dmg;
      // 元素反應：火旋風（著火）與暴風雪（冰凍）會擴散到附近的敵人
      if(m.fireT>0&&!fs){fs=1;dm*=2;reactShow('firestorm',m,2);for(const o of mobs)if(o!==m&&!o.dead&&o.D.hostile&&!o.tame&&!o.owned&&o.p.distanceTo(m.p)<5){o.fireT=Math.max(o.fireT||0,5);hurtMob(o,2,m.p)}}
      else if(m.frozenT>0&&!fs){fs=1;dm*=2;reactShow('blizzard',m,2);for(const o of mobs)if(o!==m&&!o.dead&&o.D.hostile&&!o.tame&&!o.owned&&o.p.distanceTo(m.p)<5){o.frozenT=Math.max(o.frozenT||0,3);hurtMob(o,2,m.p)}}
      hurtMob(m,dm,P.p);n++}m.v.x=f.x;m.v.z=f.z;m.v.y=m.D.boss?0:Math.max(7,f.y*.8);if(!m.D.boss)m.hurtT=Math.max(m.hurtT||0,.95)}
  // 疾風跳：朝腳下施放會把自己往上推，並重設墜落高度（空中也能用，可接連施放爬升）
  if(d.y<-.7&&!P.fly){P.v.y=Math.max(P.v.y,14+L*1.5);P.v.x-=d.x*4;P.v.z-=d.z*4;P.fallY=null;P.ground=false;ST.gustJumps=(ST.gustJumps||0)+1;if(ST.gustJumps>=10)achieve('gustjump')}
  // 吹熄自己身上的火
  if(P.fire>0)P.fire=0;const c=camera.position;
  // 風的粒子：沿著扇形往前飄
  for(let k=0;k<36;k++){const t=1.5+Math.random()*(R-1.5),sp=(Math.random()-.5)*1.2,v=d.clone().applyAxisAngle(new THREE.Vector3(0,1,0),sp);
    glowBurst(c.x+v.x*t,c.y+v.y*t-.3+Math.random()*.6,c.z+v.z*t,k%3?S.col:S.col2,1,.35)}
  try{if(ac){noiseHit(.5,1800,.35,1.2);noiseHit(.35,700,.25,1.5)}}catch(e){}
  if(n){ST.gusted=(ST.gusted||0)+n;dirtySave=true;achieve('gust')}}
