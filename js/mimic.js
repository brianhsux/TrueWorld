'use strict';
/* 寶箱怪：地下城裡有些寶箱其實是怪物假扮的！打開時會張開長滿牙齒的嘴跳出來咬人；打倒牠就能拿到原本箱子裡的寶物 */
function tryMimic(h){const key=MK(h.x,h.y,h.z);if(!survival()||!lootKeys.has(key)||chests.has(key)||hash(h.x,h.y*7+601,h.z)>=.2)return false;
  setBlock(h.x,h.y,h.z,AIR);lootKeys.delete(key);const m=spawnMob('mimic',h.x+.5,h.y+.05,h.z+.5);m.post=1;m.v.y=6;
  camShake=Math.max(camShake,.35);if(ac)try{tone(180,90,.35,'sawtooth',.12);tone(240,120,.3,'square',.06,.08)}catch(e){}toast('😱 這個寶箱是寶箱怪！');achieve('mimic');return true}
function mimicSteer(mb,dt,dist){const t=performance.now()/1000,L=mb.R.lid;if(L)L.rotation.x=dist<6?-.25-Math.abs(Math.sin(t*9))*.7:-.05;
  if(mb.ground&&dist<14&&Math.random()<dt*2.2)mb.v.y=5.5;return null}
function mimicLoot(mb){const c={s:new Array(27).fill(null)};fillLoot(c);for(const s of c.s)if(s)spawnItem(s.id,s.n,mb.p.x,mb.p.y+.6,mb.p.z,undefined,undefined,undefined,s.d,s.e);spawnItem(CHEST,1,mb.p.x,mb.p.y+.6,mb.p.z)}
