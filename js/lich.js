'use strict';
/* 巫妖：秘境的夜之頭目。在魔法秘境的夜晚使用「巫妖護符」召喚。牠會和你保持距離、射出扇形的靈魂彈，
   召喚骷髏手下，你靠太近時就瞬移開；血量剩一半後還會放出寒霜新星讓你變慢。打倒後掉落大量寶物 */
let lich=null,lichAtk=3,lichTp=0;
function useLichCharm(){if(!inMagic(P.p.x)){toast('護符只在魔法秘境裡有反應');return}if(daylight>.3){toast('巫妖只在夜晚回應召喚……');return}
  if(lich&&mobs.includes(lich)){toast('巫妖已經在這裡了');return}const a=P.yaw,x=P.p.x-Math.sin(a)*10,z=P.p.z-Math.cos(a)*10,g=spikeGround(Math.floor(x),Math.floor(z),Math.floor(P.p.y)+6)||P.p.y;
  lich=spawnMob('lich',x,g,z);if(!lich)return;if(survival())useSelected(1);lichAtk=3;lichTp=0;
  for(let i=0;i<36;i++)glowBurst(x,g+i*.12,z,[0x8040c0,0x40ffb0,0x101018][i%3],3,1.6);camShake=.5;snd('boom');toast('💀 巫妖從冥界歸來了！',true)}
function lichSteer(mb,dt,dx,dz,dist){const f=Math.atan2(dx,dz);if(Math.random()<dt*10)glowBurst(mb.p.x,mb.p.y+.3,mb.p.z,Math.random()<.5?0x40ffb0:0x6030a0,1,.4);
  if(dist<6)return[f+Math.PI,mb.D.speed*1.1];if(dist>11)return[f,mb.D.speed];return[f+Math.PI/2,mb.D.speed*.6]}
function lichBolts(){const o=new THREE.Vector3(lich.p.x,lich.p.y+1.5,lich.p.z),base=new THREE.Vector3(P.p.x,P.p.y+1,P.p.z).sub(o).normalize();
  for(let i=-1;i<=1;i++){const v=base.clone().applyAxisAngle(new THREE.Vector3(0,1,0),i*.22).multiplyScalar(10);const g=new THREE.Group();
    g.add(new THREE.Mesh(new THREE.BoxGeometry(.18,.18,.18),new THREE.MeshBasicMaterial({color:0xd0fff0})),new THREE.Mesh(new THREE.BoxGeometry(.34,.34,.34),new THREE.MeshBasicMaterial({color:0x40ffb0,transparent:true,opacity:.45})));
    g.position.copy(o);scene.add(g);wispOrbs.push({m:g,v,life:3.5,dmg:4,drain:0,why:'被巫妖的靈魂彈擊中了'})}snd('glide')}
function lichSummon(){const n=mobs.filter(m=>m.lichMin&&!m.dead).length;if(n>=4)return lichBolts();
  for(let k=0;k<2;k++){const a=Math.random()*6.28,x=lich.p.x+Math.cos(a)*2.5,z=lich.p.z+Math.sin(a)*2.5,g=spikeGround(Math.floor(x),Math.floor(z),Math.floor(lich.p.y)+3)||lich.p.y;
    const s=spawnMob('skeleton',x,g,z);if(s)s.lichMin=1;for(let i=0;i<10;i++)glowBurst(x,g+.2,z,0x40ffb0,1,.7)}toast('巫妖召喚了骷髏！');snd('portal')}
function lichNova(){const p=lich.p;for(let k=0;k<36;k++){const a=k/36*6.28;for(const r of[2,4,6])glowBurst(p.x+Math.cos(a)*r,p.y+.4,p.z+Math.sin(a)*r,0xb0f0ff,1,.4)}snd('fizz');
  if(P.p.distanceTo(p)<7&&survival()&&!fxOn('invis')){damage(armorHit(4),'被巫妖的寒霜凍僵了');P.silkT=Math.max(P.silkT||0,2.5);toast('寒霜新星！你的動作變慢了')}}
function lichBlink(){const a=Math.random()*6.28,x=P.p.x+Math.cos(a)*9,z=P.p.z+Math.sin(a)*9,g=spikeGround(Math.floor(x),Math.floor(z),Math.floor(P.p.y)+5);if(!g)return;
  for(let i=0;i<14;i++)glowBurst(lich.p.x,lich.p.y+i*.15,lich.p.z,0x6030a0,1,.8);lich.p.set(x,g,z);for(let i=0;i<14;i++)glowBurst(x,g+i*.15,z,0x40ffb0,1,.8);snd('portal')}
function tickLich(dt){if(!lich)return;const bar=$('#bossbar');
  if(lich.dead||!mobs.includes(lich)){if(lich.hp<=0){const p=lich.p;achieve('lich');toast('💀 擊敗了巫妖！',true);snd('levelup');spawnXP(p.x,p.y,p.z,100);
      spawnItem(WGRAV,1,p.x,p.y+.5,p.z,undefined,undefined,undefined,undefined,{arcane:2});spawnItem(MTOME,1,p.x,p.y+.5,p.z);spawnItem(DIAMOND,5,p.x,p.y+.5,p.z);spawnItem(MANASHARD,12,p.x,p.y+.5,p.z);spawnItem(EMERALD,10,p.x,p.y+.5,p.z);
      for(const m of [...mobs])if(m.lichMin&&!m.dead)hurtMob(m,999,null);for(let i=0;i<5;i++)glowBurst(p.x,p.y+i*.6,p.z,0x40ffb0,20,2.4)}
    lich=null;bar.hidden=true;dirtySave=true;return}
  if(lich.p.distanceTo(P.p)>60||dead||daylight>.6){if(daylight>.6)toast('巫妖在晨光中消散了……');removeMob(lich);lich=null;bar.hidden=true;return}
  bar.hidden=false;$('#bossname').textContent='巫妖';$('#bossfill').style.width=Math.max(0,lich.hp/lich.D.hp*100)+'%';
  lichTp-=dt;if(lichTp<=0&&lich.p.distanceTo(P.p)<3.5){lichTp=4;lichBlink()}
  lichAtk-=dt;if(lichAtk>0||fxOn('invis'))return;const half=lich.hp<lich.D.hp/2;lichAtk=half?2.2:3.2;const r=Math.random();
  if(half&&r<.3)lichNova();else if(r<.55)lichSummon();else lichBolts()}
