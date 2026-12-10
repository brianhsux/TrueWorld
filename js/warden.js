'use strict';
/* 天空守衛者：第一次踏進天空城主堡時現身的飛行頭目。牠會繞著你盤旋，召來落雷（地上會先出現警示光圈）、
   射出扇形的羽刃，血量剩一半後還會掀起狂風把你往外吹——小心別被吹下浮島！打倒後必定掉落龍蛋和強化過的風暴法杖 */
let warden=null,wardAtk=3;
function summonWarden(){if(warden&&mobs.includes(warden))return;const x=SCX+.5,z=SCZ+.5;
  warden=spawnMob('warden',x,SCY+9,z);if(!warden)return;wardAtk=3;
  for(let i=0;i<30;i++)glowBurst(x,SCY+4+i*.2,z,[0xfff0a0,0x90d8ff,0xffffff][i%3],4,2);camShake=.6;snd('boom');toast('🪽 天空守衛者降臨了！',true)}
function wardenSteer(mb,dt,dist,dx,dy,dz){const t=performance.now()/1000;const want=dist<6?-1:dist>10?1:0;mb.dir=Math.atan2(dx,dz)+(want===0?Math.PI/2:want<0?Math.PI:0);
  mb.ty=Math.max(-3,Math.min(3,(P.p.y+4+Math.sin(t*.8)*1.5)-mb.p.y));mb.spd=want===0?.8:1.2;
  if(mb.R.halo)mb.R.halo.rotation.z+=dt*2;if(mb.R.wl){const f=Math.sin(t*5)*.5;mb.R.wl.rotation.y=.4+f;mb.R.wr.rotation.y=-.4-f}}
function warnRing(x,y,z){for(let k=0;k<14;k++){const a=k/14*6.28;glowBurst(x+.5+Math.cos(a)*2.5,y+.2,z+.5+Math.sin(a)*2.5,0xfff080,1,.3)}}
function wardenBolt(){const x=Math.floor(P.p.x+P.v.x*.5),z=Math.floor(P.p.z+P.v.z*.5),g=groundAt(x,z)||P.p.y;warnRing(x,g,z);snd('click');
  setTimeout(()=>{if(warden&&!warden.dead)lightning(x,z)},900)}
function wardenFeathers(){const o=new THREE.Vector3(warden.p.x,warden.p.y+1.2,warden.p.z),base=new THREE.Vector3(P.p.x,P.p.y+1,P.p.z).sub(o).normalize();
  for(let i=-2;i<=2;i++){const v=base.clone().applyAxisAngle(new THREE.Vector3(0,1,0),i*.18).multiplyScalar(13);const m=new THREE.Mesh(new THREE.BoxGeometry(.12,.12,.5),new THREE.MeshBasicMaterial({color:0xfff4c0}));
    m.position.copy(o);m.lookAt(o.clone().add(v));scene.add(m);wispOrbs.push({m,v,life:3,dmg:3,drain:0,why:'被天空守衛者的羽刃割傷了'})}snd('glide')}
function wardenGust(){const dx=P.p.x-warden.p.x,dz=P.p.z-warden.p.z,l=Math.hypot(dx,dz)||1;if(l>14)return;
  if(!fxOn('invis')&&survival()){P.v.x+=dx/l*7;P.v.z+=dz/l*7;P.v.y+=4}for(let k=0;k<20;k++)glowBurst(warden.p.x+dx/l*k*.6,warden.p.y+1,warden.p.z+dz/l*k*.6,0xe8f8ff,1,.6);snd('glide');toast('狂風襲來！')}
function tickWarden(dt){if(!warden)return;const bar=$('#bossbar');
  if(warden.dead||!mobs.includes(warden)){if(warden.hp<=0){const p=warden.p;ST.wardenDone=1;achieve('warden');toast('🪽 擊敗了天空守衛者！',true);snd('levelup');spawnXP(p.x,p.y,p.z,90);
      spawnItem(MDEGG,1,p.x,p.y+.5,p.z,0,4,0);spawnItem(WSTORM,1,p.x,p.y+.5,p.z,undefined,undefined,undefined,undefined,{arcane:2});spawnItem(DIAMOND,4,p.x,p.y+.5,p.z);spawnItem(MANASHARD,10,p.x,p.y+.5,p.z);spawnItem(EMERALD,8,p.x,p.y+.5,p.z);
      for(let i=0;i<5;i++)glowBurst(p.x,p.y+i*.6,p.z,0xfff0a0,20,2.4)}
    warden=null;bar.hidden=true;dirtySave=true;return}
  if(warden.p.distanceTo(P.p)>70||dead){removeMob(warden);warden=null;bar.hidden=true;return}
  bar.hidden=false;$('#bossname').textContent='天空守衛者';$('#bossfill').style.width=Math.max(0,warden.hp/warden.D.hp*100)+'%';
  if(Math.random()<dt*8)glowBurst(warden.p.x,warden.p.y+1.4,warden.p.z,0xfff0a0,1,.5);
  wardAtk-=dt;if(wardAtk>0||fxOn('invis'))return;const half=warden.hp<warden.D.hp/2;wardAtk=half?2.4:3.4;const r=Math.random();
  if(half&&r<.25)wardenGust();else if(r<.6)wardenBolt();else wardenFeathers()}
