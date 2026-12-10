'use strict';
/* 鸚鵡：住在叢林裡，用種子馴服。附近有唱片機在播歌時會跟著跳舞 */
const PCOL=[[0xd82020,0x2050e0],[0x2070e0,0xf0d030],[0x30b040,0xd82020]];
function paintParrot(mb){if(mb.col==null)mb.col=Math.random()*3|0;const[a,b]=PCOL[mb.col];mb.R.mats[0].color.setHex(a);if(mb.R.mats[1])mb.R.mats[1].color.setHex(b)}
function tameParrot(mb,quiet){mb.tame=true;mb.hp=6;if(quiet)return;glowBurst(mb.p.x,mb.p.y+.5,mb.p.z,0xffd040,10,1);toast('鸚鵡願意跟著你了！右鍵讓牠停下或跟上');achieve('parrot');dirtySave=true}
function feedParrot(mb,s){if(mb.tame||!s||s.id!==SEEDS)return false;useSelected(1);refreshHUD();swing();snd('eat');if(Math.random()<.34)tameParrot(mb);else burst(mb.p.x-.5,mb.p.y+.4,mb.p.z-.5,CALCITE,4,.5);return true}
function nearJuke(p){for(const k of jukes.keys()){const[x,y,z]=k.split(',').map(Number);if((x-p.x)**2+(y-p.y)**2+(z-p.z)**2<64)return[x,y,z]}return null}
// 在飛行生物的遊蕩邏輯裡呼叫：設定 dir / ty / spd
function parrotSteer(mb,dt,dist,dx,dy,dz){const p=mb.p,t=performance.now()/1000;mb.spd=1;
  const j=nearJuke(p);mb.dance=!!j;
  if(j){mb.dir=mb.yaw+1.2;mb.spd=.15;mb.ty=Math.sin(t*9)*2.2+((j[1]+1.5)-p.y)*.8;if(Math.random()<dt*.6)achieve('party');return}
  if(!mb.tame)return;
  if(mb.sit){mb.spd=0;mb.ty=-1.5;return}
  if(dist>4){mb.dir=Math.atan2(dx,dz);mb.ty=clamp((dy+1.6)*1.5,-2.5,2.5);mb.spd=dist>10?1.8:1.2}
  else{mb.ty=clamp((dy+2)*1.2,-1.5,1.5);mb.spd=.5}}
