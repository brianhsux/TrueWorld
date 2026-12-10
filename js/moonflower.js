'use strict';
/* 月光花：可以種在草地、泥土、耕地或紫晶草上的魔法植物。晚上長得比較快，在魔法秘境裡更快。
   開花後會發出淡藍色的光，收成可以得到月光花瓣（右鍵吃下回復法力，四片可以合成一顆魔力水晶，也能拿去釀法力藥水）和種子 */
ING2PO[MPETAL]=PO_MANA;
function plantMoon(h){if(h.n[1]!==1||![GRASS,DIRT,FARMLAND,MGRASS].includes(h.b)||getBlock(h.x,h.y+1,h.z)!==AIR){toast('月光花要種在草地、泥土或耕地上');return}
  setBlock(h.x,h.y+1,h.z,MOON0);plants.set(MK(h.x,h.y+1,h.z),1);snd('place');swing();useSelected(1);achieve('moonplant')}
function growMoon(key,x,y,z,b){if(b>=MOON2){plants.delete(key);return}let p=1/40;if(daylight<.3)p*=2.5;if(inMagic(x))p*=3;if(getBlock(x,y-1,z)===FARMLAND)p*=1.3;
  if(Math.random()<p){setBlock(x,y,z,b+1);if(b+1===MOON2){plants.delete(key);glowBurst(x+.5,y+.6,z+.5,0x90d8ff,6,.6)}}}
function eatPetal(){if(survival()){if(P.mana>=maxMana()-.5&&P.hp>=20){toast('現在不需要吃月光花瓣');return}useSelected(1)}
  P.mana=Math.min(maxMana(),(P.mana||0)+5);if(survival()){P.hp=Math.min(20,P.hp+2);statsDirty=true}glowBurst(P.p.x,P.p.y+.6,P.p.z,0x90d8ff,10,.8);snd('eat');swing();refreshHUD()}
let moonFxT=0;
function tickMoonFx(dt){moonFxT-=dt;if(moonFxT>0)return;moonFxT=.25;if(daylight>.5&&!inMagic(P.p.x))return;const x=Math.floor(P.p.x),y=Math.floor(P.p.y),z=Math.floor(P.p.z);
  for(let k=0;k<8;k++){const a=x+((Math.random()*16|0)-8),b=y+((Math.random()*6|0)-3),c=z+((Math.random()*16|0)-8);if(getBlock(a,b,c)===MOON2){glowBurst(a+.5,b+.8,c+.5,Math.random()<.5?0x90d8ff:0xe0f4ff,1,.2);break}}}
