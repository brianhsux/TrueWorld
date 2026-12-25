'use strict';
/* 虛空龍：虛空界的最終 Boss。黑曜石柱頂的水晶會幫牠補血，先把水晶打掉 */
let dragonDone=false,dragon=null,dragonT=0;const crystalsGone=new Set();let beams=[];
const beamMat=new THREE.LineBasicMaterial({color:0xff80ff,transparent:true,opacity:.8});
function tickDragon(dt){
  if(!inVoid(P.p.x)||inTower()||thmAt()||!ready){if(dragon||mobs.some(m=>m.type==='crystal'))clearDragon();return}
  if(dragonDone){$('#bossbar').hidden=true;return}
  // 生出龍與水晶
  if(!dragon||!mobs.includes(dragon)){dragon=spawnMob('dragon',VX+.5,VTOP+30,VZ+.5);dragon.owned=true;dragon.st='circle';dragon.stT=6;dragon.ang=0;dragon.fbT=4;toast('虛空龍出現了！先打掉柱頂的水晶',true);camShake=.5}
  voidPillars().forEach(([x,z,h],i)=>{if(crystalsGone.has(i)||mobs.some(m=>m.type==='crystal'&&m.idx===i))return;const c=spawnMob('crystal',x+.5,h+1.02,z+.5);c.owned=true;c.idx=i});
  // 水晶被打碎：爆炸並記錄
  for(const m of mobs)if(m.type==='crystal'&&m.dead&&!m.boom){m.boom=true;crystalsGone.add(m.idx);explode(m.p.x,m.p.y+.5,m.p.z,2.5);dirtySave=true}
  // 血條
  $('#bossbar').hidden=false;$('#bossname').textContent='虛空龍';$('#bossfill').style.width=Math.max(0,dragon.hp/dragon.D.hp*100)+'%';
  if(dragon.dead&&!dragonDone){dragonDone=true;dragonWin();}}
function clearDragon(){for(const m of[...mobs])if(m.type==='dragon'||m.type==='crystal')removeMob(m);dragon=null;for(const b of beams)scene.remove(b);beams=[];$('#bossbar').hidden=true}
// 不受重力、不碰撞的生物（龍和水晶）
function freeMobTick(mb,dt,dx,dy,dz,dist){const p=mb.p;
  if(mb.type==='crystal'){mb.yaw+=dt*1.5;if(mb.R.gem){mb.R.gem.rotation.x+=dt*1.2;mb.R.gem.position.y=1+Math.sin(performance.now()/400+mb.idx)*.15}return}
  if(mb.type!=='dragon')return;
  const t=performance.now()/1000;if(mb.R.wings){const f=Math.sin(t*3.2)*.7;mb.R.wings[0].rotation.z=f;mb.R.wings[1].rotation.z=-f}
  let tx,ty,tz,sp=11;const canHit=survival()&&!dead;
  mb.stT-=dt;
  if(mb.st==='circle'){mb.ang+=dt*.32;tx=VX+Math.cos(mb.ang)*32;tz=VZ+Math.sin(mb.ang)*32;ty=VTOP+22+Math.sin(t*.7)*5;
    mb.fbT-=dt;if(mb.fbT<=0&&canHit&&dist<70){mb.fbT=3+Math.random()*3;const from=new THREE.Vector3(p.x+Math.sin(mb.yaw)*3,p.y+1.2,p.z+Math.cos(mb.yaw)*3),d=new THREE.Vector3(P.p.x,P.p.y+1,P.p.z).sub(from).normalize();shootFireball(from,d)}
    if(mb.stT<=0&&canHit){mb.st='dive';mb.stT=7}}
  else if(mb.st==='dive'){tx=P.p.x;ty=P.p.y+.5;tz=P.p.z;sp=17;
    const hd=Math.hypot(P.p.x-p.x,P.p.z-p.z),vd=P.p.y+1-(p.y+1);
    if(hd<3.2&&Math.abs(vd)<2.6&&canHit){if(!shieldBlock(p.x,p.z,5))damage(armorHit(8),'被虛空龍撞飛了');const l=hd||1;P.v.x+=(P.p.x-p.x)/l*9;P.v.z+=(P.p.z-p.z)/l*9;P.v.y=9;mb.st='rise';mb.stT=3;camShake=.5}
    if(mb.stT<=0||!canHit){mb.st='rise';mb.stT=3}}
  else{tx=p.x+Math.sin(mb.yaw)*10;tz=p.z+Math.cos(mb.yaw)*10;ty=VTOP+30;if(mb.stT<=0){mb.st='circle';mb.stT=7+Math.random()*5;mb.ang=Math.atan2(p.z-VZ,p.x-VX)}}
  const v=new THREE.Vector3(tx-p.x,ty-p.y,tz-p.z),l=v.length();if(l>.1)v.multiplyScalar(sp/l);mb.v.lerp(v,Math.min(1,dt*1.6));p.addScaledVector(mb.v,dt);
  if(Math.hypot(mb.v.x,mb.v.z)>.5)mb.yaw=Math.atan2(mb.v.x,mb.v.z);
  // 水晶補血光束
  for(const b of beams)scene.remove(b);beams=[];
  for(const c of mobs)if(c.type==='crystal'&&!c.dead&&c.p.distanceTo(p)<60){mb.hp=Math.min(mb.D.hp,mb.hp+dt*1.2);
    const g=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(c.p.x,c.p.y+1,c.p.z),new THREE.Vector3(p.x,p.y+1.2,p.z)]);const ln=new THREE.Line(g,beamMat);scene.add(ln);beams.push(ln)}}
function dragonWin(){for(const b of beams)scene.remove(b);beams=[];achieve('dragon');spawnXP(P.p.x,P.p.y+1,P.p.z,300);setExitPortal(true);
  setBlock(VX,VTOP+5,VZ,DEGG);camShake=.6;snd('levelup');$('#bossbar').hidden=true;dirtySave=true;
  setTimeout(()=>{if(ui===null||ui==='death'){$('#winstats').innerHTML=`遊玩時間 ${fmtStat('play',ST.play)}　度過 ${ST.days} 天　打倒 ${ST.kills} 隻怪物　死亡 ${ST.deaths} 次`;setUI('win')}},2500)}
$('#winbtn').onclick=()=>setUI(null);
