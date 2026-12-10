'use strict';
/* 異界堡壘與 Boss「熔岩巨像」：每 4×4 區塊範圍約六成機會有一座堡壘，靠近祭壇就會喚醒巨像 */
const FY=44,forts=new Map(),fortKeys=new Set(),bossDone=new Set();
let boss=null,bossFort=null,fireballs=[],bossFireT=2;
const FORTLOOT=[[DIAMOND,1,3,.6],[QUARTZ,3,8,.8],[GLOWDUST,4,10,.7],[GINGOT,2,5,.6],[PO_FIRE,1,1,.5],[PO_HEAL,1,2,.5],[OBSIDIAN,2,6,.4],[EMERALD,1,3,.4]];
function fortChunk(cx,cz){const rx=Math.floor(cx/4),rz=Math.floor(cz/4);if(hash(rx,79,rz)>=.6)return false;
  return cx===rx*4+Math.floor(hash(rx,77,rz)*4)&&cz===rz*4+Math.floor(hash(rx,78,rz)*4)}
function fortress(ch){
  if(!fortChunk(ch.cx,ch.cz))return;const d=ch.data,X0=ch.cx*CS,Z0=ch.cz*CS,S=(x,y,z,b)=>{d[x+z*CS+y*CSCS]=b};
  for(let x=0;x<16;x++)for(let z=0;z<16;z++)for(let y=FY;y<=FY+8;y++)S(x,y,z,AIR);
  for(let x=1;x<=14;x++)for(let z=1;z<=14;z++)S(x,FY-1,z,QBRICK);
  // 角落柱子一路往下
  for(const[x,z]of[[1,1],[1,14],[14,1],[14,14],[7,1],[7,14],[1,7],[14,7]])for(let y=FY-2;y>2;y--){if(d[x+z*CS+y*CSCS]===ASH&&y<FY-12)break;S(x,y,z,QBRICK)}
  for(let i=1;i<=14;i++)for(let y=FY;y<=FY+4;y++){const gap=(i===7||i===8)&&y<FY+3;if(gap)continue;S(i,y,1,QBRICK);S(i,y,14,QBRICK);S(1,y,i,QBRICK);S(14,y,i,QBRICK)}
  for(let i=1;i<=14;i+=2){S(i,FY+5,1,QBRICK);S(i,FY+5,14,QBRICK);S(1,FY+5,i,QBRICK);S(14,FY+5,i,QBRICK)}
  for(const[x,z]of[[2,2],[2,13],[13,2],[13,13]])S(x,FY+3,z,GLOW);
  // 門外的小平台
  for(const[x,z]of[[7,0],[8,0],[7,15],[8,15],[0,7],[0,8],[15,7],[15,8]])S(x,FY-1,z,QBRICK);
  // 祭壇
  for(const[x,z]of[[7,7],[8,7],[7,8],[8,8]])S(x,FY,z,OBSIDIAN);S(7,FY+1,7,GLOW);S(8,FY+1,8,GLOW);
  for(const[x,z,f]of[[3,3,5],[12,12,4]]){S(x,FY,z,CHEST);const key=MK(X0+x,FY,Z0+z);fortKeys.add(key);if(!meta.has(key))meta.set(key,f)}
  forts.set(K(ch.cx,ch.cz),{x:X0+8,y:FY,z:Z0+8,key:K(ch.cx,ch.cz)})}
function fillFortLoot(c){for(const[id,a,b,p]of FORTLOOT)if(Math.random()<p){let i;do i=Math.random()*27|0;while(c.s[i]);c.s[i]={id,n:a+Math.floor(Math.random()*(b-a+1))}}}

function tickBoss(dt){
  if(!inNether(P.p.x)){if(boss)endBoss(false);tickFireballs(dt);return}
  if(boss)$('#bossname').textContent='熔岩巨像';
  if(!boss&&survival()&&!dead){for(const f of forts.values()){if(bossDone.has(f.key))continue;const d=Math.hypot(P.p.x-f.x,P.p.z-f.z);
      if(d<11&&Math.abs(P.p.y-f.y)<6){boss=spawnMob('golem',f.x+.5,f.y+.05,f.z-2.5);bossFort=f;bossFireT=3;toast('熔岩巨像甦醒了！',true);snd('boom');camShake=Math.max(camShake,.8);break}
      if(d<48&&!f.felt){f.felt=1;toast('你感覺到附近有強大的氣息…')}}}
  if(boss){
    if(boss.dead){bossDone.add(bossFort.key);achieve('boss');toast('擊敗了熔岩巨像！',true);spawnXP(boss.p.x,boss.p.y+1,boss.p.z,60);boss=null;bossFort=null;dirtySave=true}
    else if(!mobs.includes(boss)||dead||!survival()||boss.p.distanceTo(P.p)>64)endBoss(true);
    else{bossFireT-=dt;const dist=boss.p.distanceTo(P.p);
      if(bossFireT<=0&&dist<26&&canSee(boss)){bossFireT=boss.hp<boss.D.hp/2?1.6:2.6;const from=new THREE.Vector3(boss.p.x,boss.p.y+2.5,boss.p.z),dir=new THREE.Vector3(P.p.x,P.p.y+1.2,P.p.z).sub(from).normalize();
        shootFireball(from,dir);if(boss.hp<boss.D.hp/2){const s=new THREE.Vector3(-dir.z,0,dir.x).multiplyScalar(.18);shootFireball(from,dir.clone().add(s).normalize());shootFireball(from,dir.clone().sub(s).normalize())}}}}
  tickFireballs(dt);
  const bar=$('#bossbar');if(boss){bar.hidden=false;$('#bossfill').style.width=Math.max(0,boss.hp/boss.D.hp*100)+'%'}else bar.hidden=true}
function endBoss(remove){if(boss&&remove&&mobs.includes(boss))removeMob(boss);boss=null;bossFort=null;$('#bossbar').hidden=true}
const fbGeo=new THREE.SphereGeometry(.32,8,6),fbMat=new THREE.MeshBasicMaterial({color:0xff7a20});
function shootFireball(from,dir){const m=new THREE.Mesh(fbGeo,fbMat);m.position.copy(from);scene.add(m);fireballs.push({p:from.clone(),v:dir.clone().multiplyScalar(13),m,age:0});snd('fire')}
function tickFireballs(dt){
  for(let i=fireballs.length-1;i>=0;i--){const f=fireballs[i];f.age+=dt;let hit=f.age>6;
    const n=Math.ceil(f.v.length()*dt/.3);for(let k=0;k<n&&!hit;k++){f.p.addScaledVector(f.v,dt/n);
      if(SOLID[getBlock(Math.floor(f.p.x),Math.floor(f.p.y),Math.floor(f.p.z))])hit=true;
      else if(!dead&&Math.abs(f.p.x-P.p.x)<.6&&Math.abs(f.p.z-P.p.z)<.6&&f.p.y>P.p.y-.2&&f.p.y<P.p.y+2){hit=true;
        if(survival()&&!shieldBlock(f.p.x-f.v.x,f.p.z-f.v.z,3)){damage(armorHit(5),'被火球擊中');if(!fxOn('fire'))P.fire=Math.max(P.fire,4);const l=Math.hypot(f.v.x,f.v.z)||1;P.v.x+=f.v.x/l*5;P.v.z+=f.v.z/l*5;P.v.y=Math.max(P.v.y,4)}}}
    if(Math.random()<.5)burst(f.p.x-.5,f.p.y-.5,f.p.z-.5,FURNACE_LIT,1,.2);
    if(hit){burst(f.p.x-.5,f.p.y-.5,f.p.z-.5,FURNACE_LIT,8,1);snd('break');scene.remove(f.m);fireballs.splice(i,1)}else f.m.position.copy(f.p)}}
function clearBoss(){endBoss(true);for(const f of fireballs)scene.remove(f.m);fireballs=[];forts.clear();fortKeys.clear();bossDone.clear()}
