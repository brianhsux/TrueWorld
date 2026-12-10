'use strict';
/* 秘境 Boss「水晶巨像」：在秘境的紫晶草地上使用「召喚水晶」喚醒。巨像會跺地震波、從天空降下水晶碎片雨，血量剩一半時還會召喚鬼火助陣。
   打倒後掉落大法師之杖（會自動追蹤敵人的奧術飛彈）、法力之書與大量魔力水晶 */
let colo=null,coloAtk=4;
function summonColossus(){if(!inMagic(P.p.x)){toast('召喚水晶只有在魔法秘境才有反應');return}if(colo&&mobs.includes(colo)){toast('水晶巨像已經醒著了！');return}
  const d=new THREE.Vector3();camera.getWorldDirection(d);d.y=0;d.normalize();const x=P.p.x+d.x*10,z=P.p.z+d.z*10;let y=H-2;while(y>1&&!SOLID[getBlock(Math.floor(x),y-1,Math.floor(z))])y--;
  if(survival())useSelected(1);colo=spawnMob('colossus',x,y+.05,z);coloAtk=4;
  // 肩上的水晶
  const cm=new THREE.MeshLambertMaterial({color:0xa8e8ff,emissive:0x3080c0,emissiveIntensity:.6});colo.R.mats.push(cm);
  for(const[sx,sy,sz,h]of[[-.5,1.9,0,.6],[.5,1.9,0,.5],[-.35,2.05,-.15,.4],[.3,2.05,.15,.45],[0,2.85,0,.35]]){const c=new THREE.Mesh(new THREE.BoxGeometry(.16,h,.16),cm);c.position.set(sx,sy+h/2,sz);c.rotation.z=sx*.6;colo.R.root.add(c)}
  for(let i=0;i<30;i++)glowBurst(x,y+i*.15,z,[0x80d0ff,0xc090ff,0xffffff][i%3],4,1.6);camShake=.8;snd('boom');toast('💎 水晶巨像從大地中甦醒了！',true)}
function crystalRain(){for(let i=0;i<9;i++){const a=Math.random()*6.28,r=i<3?Math.random()*.4:1+Math.random()*4,x=P.p.x+Math.cos(a)*r+P.v.x*.6,z=P.p.z+Math.sin(a)*r+P.v.z*.6;
    const m=new THREE.Mesh(new THREE.BoxGeometry(.22,.7,.22),new THREE.MeshBasicMaterial({color:0xb8f0ff}));m.position.set(x,P.p.y+14+i*.9,z);scene.add(m);
    wispOrbs.push({m,v:new THREE.Vector3(0,-16,0),life:3,dmg:3,drain:0,why:'被水晶碎片刺穿了'})}snd('glide');toast('天上降下了水晶碎片！')}
function coloSlam(){const p=colo.p;colo.v.y=7;setTimeout(()=>{if(!colo||colo.dead)return;camShake=.7;snd('boom');
    for(let k=0;k<24;k++){const a=k/24*6.28;glowBurst(p.x+Math.cos(a)*3,p.y+.3,p.z+Math.sin(a)*3,0x90d8ff,2,2.5)}
    const d=Math.hypot(P.p.x-p.x,P.p.z-p.z);if(d<6.5&&P.p.y-p.y<2.5&&survival()&&!dead){damage(armorHit(6),'被水晶巨像的震波震飛了');const l=d||1;P.v.x+=(P.p.x-p.x)/l*9;P.v.z+=(P.p.z-p.z)/l*9;P.v.y+=6}},700)}
function tickColossus(dt){if(!colo)return;const bar=$('#bossbar');
  if(colo.dead||!mobs.includes(colo)){if(colo.hp<=0){const p=colo.p;achieve('colossus');toast('💎 擊敗了水晶巨像！',true);snd('levelup');spawnXP(p.x,p.y+1,p.z,80);
      spawnItem(WARCH,1,p.x,p.y+1.5,p.z,0,4,0);spawnItem(MTOME,2,p.x,p.y+1.5,p.z);spawnItem(MANASHARD,8+(Math.random()*8|0),p.x,p.y+1.5,p.z);spawnItem(EMERALD,6,p.x,p.y+1.5,p.z);
      for(let i=0;i<5;i++)glowBurst(p.x,p.y+1+i*.6,p.z,0xa0e8ff,20,2.4)}
    colo=null;bar.hidden=true;dirtySave=true;return}
  if(!inMagic(P.p.x)||colo.p.distanceTo(P.p)>70||dead){removeMob(colo);colo=null;bar.hidden=true;return}
  bar.hidden=false;$('#bossname').textContent='水晶巨像';$('#bossfill').style.width=Math.max(0,colo.hp/colo.D.hp*100)+'%';
  if(Math.random()<dt*6)glowBurst(colo.p.x,colo.p.y+2+Math.random(),colo.p.z,0xa0e0ff,1,.4);
  coloAtk-=dt;if(coloAtk>0)return;const half=colo.hp<colo.D.hp/2;coloAtk=half?3.5:5;const d=colo.p.distanceTo(P.p);
  if(d<7)coloSlam();else crystalRain();
  if(half&&Math.random()<.4&&mobs.filter(m=>m.type==='wisp').length<3){for(let i=0;i<2;i++)spawnMob('wisp',colo.p.x+(i?2:-2),colo.p.y+3,colo.p.z);toast('巨像召喚了鬼火！')}}
