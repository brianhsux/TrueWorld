'use strict';
/* 法力潮汐：待在魔法秘境裡，每隔 4～8 分鐘會湧起一次 60 秒的法力潮汐。天空泛起青色脈動、光點從地面升起，
   期間法力回復速度變成 4 倍，而且每 10 秒會從潮汐中凝結出一顆魔力水晶落在身邊 */
let tideNext=150+Math.random()*120,tideT=0,tideDrop=0;const TIDEC=new THREE.Color(0x30c8e0);
function tideOn(){return tideT>0&&inMagic(P.p.x)}
function tideSky(c){if(!tideOn())return;const k=Math.min(1,tideT/3,(60-tideT)/3+.0001);c.lerp(TIDEC,k*(.25+.15*Math.sin(performance.now()/500)))}
function tickTide(dt){if(!inMagic(P.p.x)){if(tideT>0)tideT=0;return}
  if(tideT<=0){tideNext-=dt;if(tideNext<=0){tideNext=240+Math.random()*240;tideT=60;tideDrop=10;toast('🌊 法力潮汐湧現了！法力回復加快',true);snd('portal');achieve('tide')}return}
  tideT-=dt;if(P.mana!==undefined)P.mana=Math.min(maxMana(),P.mana+dt*3.6);
  for(let k=0;k<3;k++)if(Math.random()<dt*14){const a=Math.random()*6.28,r=2+Math.random()*12,x=P.p.x+Math.cos(a)*r,z=P.p.z+Math.sin(a)*r;glowBurst(x,P.p.y-1+Math.random()*3,z,Math.random()<.5?0x60e8ff:0xc0a0ff,1,.35)}
  tideDrop-=dt;if(tideDrop<=0&&survival()){tideDrop=10;const a=Math.random()*6.28;spawnItem(MANASHARD,1,P.p.x+Math.cos(a)*2,P.p.y+2,P.p.z+Math.sin(a)*2);glowBurst(P.p.x+Math.cos(a)*2,P.p.y+2,P.p.z+Math.sin(a)*2,0x80f0ff,10,.6)}
  if(tideT<=0)toast('潮汐退去了')}
