'use strict';
/* 連殺：4 秒內連續擊倒敵對生物，畫面中央會跳出「雙殺／三殺／四殺／殺戮狂潮」，並額外掉落經驗（連殺越多掉越多）。只在生存模式計算 */
const KS_N=['','','⚔️ 雙殺！','⚔️ 三殺！','🔥 四殺！','💀 殺戮狂潮！'];
let ksN=0,ksT=0,ksEl=null,ksShow=0;
addEventListener('load',()=>{const oh=hurtMob;hurtMob=function(mb,...r){const alive=mb&&!mb.dead&&mb.hp>0;const v=oh(mb,...r);
  if(alive&&mb.hp<=0&&mb.D.hostile&&!mb.tame&&!mb.owned&&survival())ksKill(mb);return v}});
function ksKill(mb){ksN=ksT>0?ksN+1:1;ksT=4;if(ksN<2)return;const t=KS_N[Math.min(ksN,5)];
  if(!ksEl){ksEl=document.createElement('div');ksEl.id='kstreak';$('#hud').appendChild(ksEl)}ksEl.textContent=t+(ksN>5?' ×'+ksN:'');ksEl.classList.remove('pop');void ksEl.offsetWidth;ksEl.classList.add('pop');ksShow=1.6;
  spawnXP(mb.p.x,mb.p.y+.5,mb.p.z,ksN*3);snd(ksN>=4?'levelup':'xp');ST.bestStreak=Math.max(ST.bestStreak||0,ksN);dirtySave=true;if(ksN>=3)achieve('streak3');if(ksN>=5)achieve('streak5')}
function tickKillStreak(dt){if(ksT>0)ksT-=dt;if(ksShow>0){ksShow-=dt;if(ksEl)ksEl.style.opacity=Math.min(1,ksShow/.4)}}
