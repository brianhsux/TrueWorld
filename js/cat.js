'use strict';
/* 貓：草原上偶爾會遇到，用生魚慢慢馴服。骷髏和暗影行者都怕貓 */
function tameCat(mb,quiet){mb.tame=true;mb.hp=10;mb.target=null;const c=mat(0x2060e0);mb.R.mats.push(c);boxM(.3,.06,.24,c,0,-.12,0,mb.R.head);
  if(quiet)return;glowBurst(mb.p.x,mb.p.y+.6,mb.p.z,0xff90c0,10,1);toast('貓願意跟著你了！右鍵讓牠坐下或跟上');achieve('cat');dirtySave=true}
function feedCat(mb,s){if(mb.tame||!s||!FISHY.has(s.id))return false;useSelected(1);refreshHUD();swing();snd('eat');
  if(Math.random()<.34)tameCat(mb);else{burst(mb.p.x-.5,mb.p.y+.5,mb.p.z-.5,CALCITE,4,.5);mb.panic=2}return true}
// 野貓：看到人靠近會閃開；家貓：跟著主人，坐下時就待著
function catSteer(mb,dt,dx,dz,dist){
  if(!mb.tame){if(dist<3.5&&!(inv[slot]&&FISHY.has(inv[slot].id))){const f=Math.atan2(-dx,-dz);return[f,mb.D.speed*1.2]}return null}
  if(mb.sit)return[mb.yaw,0];if(dist>3){return[Math.atan2(dx,dz),mb.D.speed*(dist>8?1.3:.75)]}return[mb.yaw,0]}
// 骷髏和暗影行者遇到 6 格內的貓會逃開
function catFear(mb){let best=null,bd=36;for(const c of mobs){if(c.type!=='cat'||c.dead)continue;const d=((c.p.x-mb.p.x)**2+(c.p.z-mb.p.z)**2)/(petLv(c)>=6?4:1);if(d<bd){bd=d;best=c}}
  if(!best)return null;return[Math.atan2(mb.p.x-best.p.x,mb.p.z-best.p.z),mb.D.speed*1.1]}
