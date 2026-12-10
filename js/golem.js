'use strict';
/* 鐵魔像：四個鐵塊排 T 字、頂上放南瓜召喚；會打附近的怪物，被玩家打了才會還手。村莊也會有一隻 */
const golemVT=new Map();
function checkGolem(x,y,z,b){if(b!==PUMPKIN&&b!==JACKO)return false;
  if(getBlock(x,y-1,z)!==IRONBLK||getBlock(x,y-2,z)!==IRONBLK)return false;
  let arms=null;if(getBlock(x+1,y-1,z)===IRONBLK&&getBlock(x-1,y-1,z)===IRONBLK)arms=[[x+1,z],[x-1,z]];else if(getBlock(x,y-1,z+1)===IRONBLK&&getBlock(x,y-1,z-1)===IRONBLK)arms=[[x,z+1],[x,z-1]];
  if(!arms)return false;
  batch(()=>{setBlock(x,y,z,AIR);setBlock(x,y-1,z,AIR);setBlock(x,y-2,z,AIR);for(const[a,c]of arms)setBlock(a,y-1,c,AIR)});
  for(const[a,c]of arms)burst(a,y-1,c,IRONBLK,8,1);
  const mb=spawnMob('irong',x+.5,y-2+.02,z+.5);mb.owned=true;mb.home=[x+.5,y-2,z+.5];snd('tool');toast('鐵魔像醒過來了！牠會保護你');achieve('irong');dirtySave=true;return true}
function golemSteer(mb,dt,dx,dz,dist){const p=mb.p;
  // 被玩家打過：追著玩家打一陣子
  if(mb.angry&&survival()&&!dead&&dist<24){mb.rageT=(mb.rageT||20)-dt;if(mb.rageT<=0){mb.angry=0;mb.rageT=20}
    if(dist<1.9&&Math.abs(P.p.y-p.y)<2&&mb.atkT<=0){mb.atkT=1.3;if(!shieldBlock(p.x,p.z))damage(armorHit(7),'被鐵魔像打飛了');P.v.y=8;P.v.x+=dx/(dist||1)*4;P.v.z+=dz/(dist||1)*4}
    return[Math.atan2(dx,dz),dist>1.6?mb.D.speed*1.2:0]}
  let t=mb.target;if(t&&(t.dead||!mobs.includes(t)||t.p.distanceTo(p)>20))t=mb.target=null;
  if(!t&&(mb.scanT=(mb.scanT||0)-dt)<=0){mb.scanT=.6;let bd=16;for(const m of mobs)if(m.D.hostile&&!m.dead){const d=m.p.distanceTo(p);if(d<bd){bd=d;t=m}}mb.target=t}
  if(t){const tx=t.p.x-p.x,tz=t.p.z-p.z,td=Math.hypot(tx,tz);
    if(td<2&&Math.abs(t.p.y-p.y)<2.2&&mb.atkT<=0){mb.atkT=1.2;hurtMob(t,9,p);t.v.y=7;mb.swingT=.4;snd('hit')}
    return[Math.atan2(tx,tz),td>1.7?mb.D.speed*1.3:0]}
  if(mb.home){const hx=mb.home[0]-p.x,hz=mb.home[2]-p.z,hd=Math.hypot(hx,hz);if(hd>14)return[Math.atan2(hx,hz),mb.D.speed]}
  return null}
// 村莊附近沒有鐵魔像時生一隻
function tickGolemVillages(dt){for(const[key,c]of villages){const d=Math.hypot(c[0]-P.p.x,c[2]-P.p.z);if(d>56||d<14)continue;
  if(!loadedAt(Math.floor(c[0]),Math.floor(c[2])))continue;let t=golemVT.get(key)||0;if(t>performance.now())continue;golemVT.set(key,performance.now()+120000);
  if(mobs.some(m=>m.type==='irong'&&Math.hypot(m.p.x-c[0],m.p.z-c[2])<40))continue;
  const x=Math.floor(c[0]),z=Math.floor(c[2]);for(let y=Math.floor(c[1])+6;y>c[1]-8;y--)if(SOLID[getBlock(x,y-1,z)]&&getBlock(x,y,z)===AIR&&getBlock(x,y+1,z)===AIR&&getBlock(x,y+2,z)===AIR){const mb=spawnMob('irong',x+.5,y+.02,z+.5);mb.home=[x+.5,y,z+.5];break}}}
