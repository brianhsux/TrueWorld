'use strict';
/* 釀造台與藥水：水瓶放進釀造台，加材料等一下就變成藥水 */
const POTIONS={
  [PO_HEAL]:{fx:'heal',name:'治療',ing:APPLE},
  [PO_SPEED]:{fx:'speed',name:'迅捷',ing:SUGAR,t:120},
  [PO_FIRE]:{fx:'fire',name:'抗火',ing:QUARTZ,t:120},
  [PO_JUMP]:{fx:'jump',name:'跳躍',ing:FEATHER,t:120},
  [PO_NIGHT]:{fx:'night',name:'夜視',ing:GLOWDUST,t:180},
  [PO_BREATH]:{fx:'breath',name:'水下呼吸',ing:FISH,t:120},
  [PO_MANA]:{fx:'mana',name:'法力',ing:MANASHARD},
  [PO_SLOW]:{fx:'slowfall',name:'緩降',ing:PLANE,t:120},
  [PO_ARC]:{fx:'arcane',name:'奧術',ing:SHARD,t:90},
  [PO_INVIS]:{fx:'invis',name:'隱身',ing:INK,t:60}};
const ING2PO={};for(const k in POTIONS)ING2PO[POTIONS[k].ing]=+k;
const brews=new Map();
P.fx={};const fxOn=k=>(P.fx[k]||0)>0;
function brewAt(key){let b=brews.get(key);if(!b){b={n:0,kind:0,t:0};brews.set(key,b)}return b}
function useBrew(h,s){
  const key=MK(h.x,h.y,h.z),b=brewAt(key);swing();
  if(b.t>0){toast('釀造中…還要 '+Math.ceil(b.t)+' 秒');return}
  if(s&&s.id===WBOTTLE){if(b.n>0&&b.kind!==WBOTTLE){toast('先把做好的藥水拿出來');return}if(b.n>=3){toast('釀造台最多放三瓶');return}
    b.kind=WBOTTLE;b.n++;useSelected(1);snd('place');toast('放入水瓶（'+b.n+'/3）');dirtySave=true;return}
  if(s&&ING2PO[s.id]!=null&&b.kind===WBOTTLE&&b.n>0){b.t=8;b.out=ING2PO[s.id];useSelected(1);snd('fizz');toast('開始釀造'+POTIONS[b.out].name+'藥水…');dirtySave=true;return}
  if(b.n>0){const id=b.kind;if(survival()){const left=addItem(id,b.n);if(left>0)spawnItem(id,left,h.x+.5,h.y+1,h.z+.5)}b.n=0;b.kind=0;snd('pop');dirtySave=true;refreshHUD();return}
  toast('拿水瓶右鍵放進去，再拿材料（蘋果、糖、赤晶、羽毛、螢石粉、生魚、魔力水晶、紙飛機、紫水晶碎片、墨囊）右鍵開始釀造')}
function tickBrews(dt){
  for(const[key,b]of brews){if(b.t<=0)continue;const[x,y,z]=key.split(',').map(Number);
    if(getBlock(x,y,z)!==BREW){brews.delete(key);continue}
    b.t-=dt;if(Math.random()<dt*4)burst(x,y+.6,z,LAMP_ON,1,.3);
    if(b.t<=0){b.t=0;b.kind=b.out;snd('pop');if(Math.hypot(P.p.x-x,P.p.z-z)<12)toast(POTIONS[b.out].name+'藥水完成了！');achieve('brew');dirtySave=true}}}
function dropBrew(key,x,y,z){const b=brews.get(key);if(b&&b.n>0&&survival())spawnItem(b.t>0?WBOTTLE:b.kind,b.n,x+.5,y+.5,z+.5);brews.delete(key)}
function drink(s){const p=POTIONS[s.id];if(!p)return false;
  if(p.fx==='heal'){if(survival()){P.hp=Math.min(20,P.hp+8);statsDirty=true}}else if(p.fx==='mana'){P.mana=Math.min(maxMana(),(P.mana||0)+15);glowBurst(P.p.x,P.p.y+.6,P.p.z,0x5080ff,12,1);achieve('manapot')}else P.fx[p.fx]=p.t;if(p.fx==='invis')achieve('invis');
  snd('eat');toast('喝下'+p.name+'藥水');if(survival()){useSelected(1);if(addItem(BOTTLE,1)>0)spawnItem(BOTTLE,1,P.p.x,P.p.y+1,P.p.z)}fxKey='';return true}
/* 狀態效果倒數與顯示 */
let fxKey='';
function tickEffects(dt){let k='';for(const n in P.fx){P.fx[n]-=dt;if(!(P.fx[n]>0))delete P.fx[n];else k+=n+Math.ceil(P.fx[n])}
  if(k===fxKey)return;fxKey=k;const NM={regen:'回復',poison:'中毒',speed:'迅捷',fire:'抗火',jump:'跳躍',night:'夜視',breath:'水下呼吸',reach:'長臂',slowfall:'緩降',arcane:'奧術',invis:'隱身',strong:'力量',guard:'堅韌',haste:'俐落',rested:'精神飽滿'};
  $('#fx').innerHTML=Object.keys(P.fx).map(n=>{const t=Math.ceil(P.fx[n]);return`<span>${NM[n]} ${t/60|0}:${String(t%60).padStart(2,'0')}</span>`}).join('')}
