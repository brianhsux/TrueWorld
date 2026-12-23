'use strict';
/* 菁英怪物：第二天起，夜裡和異界的敵人偶爾會帶著特殊能力出現（血月更多），體型較大、身上發光、頭上有名字。
   打倒會掉額外的寶物和較多經驗。同時最多兩隻；mb.elite 記錄能力代號，數值改在自己那份 mb.D 上，不影響同類 */
const ELITE={swift:['疾風',0x58d8ff,'跑得特別快'],tank:['鐵壁',0xb8c4d4,'血特別厚'],brute:['狂暴',0xff5040,'攻擊特別痛'],regen:['再生',0x60e070,'一陣子沒受傷就會回血'],
  blast:['爆裂',0xffa030,'倒下後會爆炸，快跑開'],summon:['召喚',0xc070ff,'血剩一半時會叫同伴'],thorns:['荊棘',0x9ad040,'近身打牠會被刺傷'],blink:['閃現',0x8070ff,'受傷時會瞬間移動']};
const ELTYPES=['zombie','skeleton','spider','cspider','mspider','ghoul','shade','redboar','witch','yeti'];
const elites=()=>mobs.filter(m=>m.elite&&!m.dead);
function makeElite(mb,k){if(!mb||mb.elite||mb.dead||mb.tame||mb.D.boss||!ELITE[k])return false;const E=ELITE[k],hp=Math.round(mb.D.hp*(k==='tank'?3.2:1.8)),sc=(mb.D.scale||1)*1.2;
  mb.D={...mb.D,hp,name:E[0]+mb.D.name,scale:sc,speed:mb.D.speed*(k==='swift'?1.45:1.05),dmg:Math.round(mb.D.dmg*(k==='brute'?1.7:1.2))};mb.hp=hp;mb.elite=k;mb.elC=new THREE.Color(E[1]);mb.elT=0;mb.R.root.scale.setScalar(sc);
  const s=wpLabel(mb.D.name,'#'+mb.elC.getHexString());s.material.depthTest=true;s.scale.set(2.3,.43,1);s.position.y=mb.D.h+.52;s.renderOrder=5;mb.R.root.add(s);mb.elS=s;return true}
/* 掉落：一定有綠寶石，再抽一樣 */
const ELOOT=[[()=>GINGOT,2,5,22],[()=>DIAMOND,1,2,20],[()=>PO_HEAL,1,2,14],[()=>PO_SPEED,1,2,10],[()=>PEARL,1,2,10],[()=>WINDB,3,6,8],[()=>ROCKET,3,6,6],[()=>TKEY,1,1,5],[()=>TCORE,1,1,3],[()=>BPRINT,1,1,2]];
function eliteLoot(mb){const x=mb.p.x,y=mb.p.y+.5,z=mb.p.z;spawnItem(EMERALD,1+(Math.random()*3|0),x,y,z);let r=Math.random()*ELOOT.reduce((a,l)=>a+l[3],0);for(const[f,a,b,w]of ELOOT)if((r-=w)<=0){spawnItem(f(),a+Math.floor(Math.random()*(b-a+1)),x,y,z);break}
  spawnXP(x,y,z,18);ST.elite=(ST.elite||0)+1;const K=ST.elk||(ST.elk={});K[mb.elite]=1;dirtySave=true;achieve('elite1');if(ST.elite>=10)achieve('elite10');if(Object.keys(K).length>=Object.keys(ELITE).length)achieve('eliteall')}
const elBlasts=[];
function eliteBoom(b){glowBurst(b.x,b.y+.6,b.z,0xffa030,40,5);snd('boom');camShake=Math.max(camShake,.4);const d=Math.hypot(P.p.x-b.x,P.p.y-b.y,P.p.z-b.z);if(d<3.6&&survival()&&!dead){damage(armorHit(8),'被爆裂菁英炸飛了');const l=d||1;P.v.x+=(P.p.x-b.x)/l*8;P.v.z+=(P.p.z-b.z)/l*8;P.v.y+=5}
  for(const m of[...mobs])if(!m.dead&&m.D.hostile&&Math.hypot(m.p.x-b.x,m.p.y-b.y,m.p.z-b.z)<3.6)hurtMob(m,8,null)}
function eliteCall(mb){mb.called=1;let n=0;for(let t=0;t<10&&n<2;t++){const x=Math.floor(mb.p.x+(Math.random()-.5)*6),z=Math.floor(mb.p.z+(Math.random()-.5)*6);for(let y=Math.floor(mb.p.y)+2;y>mb.p.y-3;y--)if(SOLID[getBlock(x,y-1,z)]&&!SOLID[getBlock(x,y,z)]&&!SOLID[getBlock(x,y+1,z)]&&getBlock(x,y,z)!==LAVA){const m=spawnMob(mb.type,x+.5,y+.02,z+.5);m.angry=1;glowBurst(x+.5,y+1,z+.5,0xc070ff,10,1.6);n++;break}}if(n)snd('portal')}
function tickElite(dt){for(let i=elBlasts.length-1;i>=0;i--){const b=elBlasts[i];b.t-=dt;if((b.s-=dt)<=0){b.s=.15;glowBurst(b.x,b.y+.4,b.z,b.t<.5?0xff4020:0xffa030,5,1.4)}if(b.t<=0){elBlasts.splice(i,1);eliteBoom(b)}}
  for(const mb of mobs){if(!mb.elite||mb.dead)continue;mb.elT+=dt;
    if(!(mb.hurtT>0)){const g=.16+.1*Math.sin(mb.elT*4),c=mb.elC;for(const m of mb.R.mats)m.emissive.setRGB(c.r*g,c.g*g,c.b*g)}
    if(mb.elite==='regen'){mb.quiet=mb.hurtT>0?0:(mb.quiet||0)+dt;if(mb.quiet>3&&mb.hp<mb.D.hp)mb.hp=Math.min(mb.D.hp,mb.hp+dt*2.5)}
    if(mb.elite==='summon'&&!mb.called&&mb.hp<=mb.D.hp/2)eliteCall(mb);
    if(!ST.elSeen&&mb.p.distanceTo(P.p)<16){ST.elSeen=1;toast('菁英怪物出現了！'+mb.D.name+'：'+ELITE[mb.elite][2],true)}}}
/* 新生出來的敵人有機會變成菁英 */
function eliteRoll(n0){if(!survival()||diff<1||(ST.days||0)<1)return;const c=bloodMoon?.16:diff>=3?.1:.07;for(const m of mobs.slice(n0))if(ELTYPES.includes(m.type)&&!m.raid&&!m.elite&&elites().length<2&&Math.random()<c){const K=Object.keys(ELITE);makeElite(m,K[Math.random()*K.length|0])}}
{const t=trySpawn;trySpawn=function(...a){const n=mobs.length;t(...a);eliteRoll(n)};const e=netherSpawn;netherSpawn=function(...a){const n=mobs.length;e(...a);eliteRoll(n)};
  const rm=removeMob;removeMob=function(mb){if(mb.elS){mb.elS.material.map.dispose();mb.elS.material.dispose()}rm(mb)};
  const h=hurtMob;hurtMob=function(mb,n,from,...r){if(!mb.elite||mb.dead)return h(mb,n,from,...r);const v=h(mb,n,from,...r);
    if(mb.dead){if(from&&survival())eliteLoot(mb);if(mb.elite==='blast'){elBlasts.push({x:mb.p.x,y:mb.p.y,z:mb.p.z,t:1.4,s:0});snd('fuse')}}
    else if(from){if(mb.elite==='thorns'&&from===P.p&&survival()&&mb.p.distanceTo(P.p)<4)damage(1,'被荊棘菁英刺傷了');if(mb.elite==='blink'&&Math.random()<.4)shadeTeleport(mb)}return v}}
