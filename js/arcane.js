'use strict';
/* 奧術祭壇：用魔力水晶、書架和紫水晶塊做成的發光祭壇。拿著法杖對祭壇右鍵，消耗魔力水晶和綠寶石把法杖強化一級（最多 ★3）。
   每一級讓法術傷害 +50%、法力消耗 -1，治癒量、閃現距離與光靈的存在時間也會提升 */
function wandLv(s){return enchOf(s,'arcane')}
function upgradeWand(h){const s=inv[slot];const lv=wandLv(s);if(lv>=3){toast('這把法杖已經是 ★3 了');return}
  const shards=(lv+1)*4,ems=(lv+1)*2;
  if(survival()){if(countItem(MANASHARD)<shards||countItem(EMERALD)<ems){toast('強化到 ★'+(lv+1)+' 需要 魔力水晶 ×'+shards+'、綠寶石 ×'+ems);snd('fizz');return}takeItem(MANASHARD,shards);takeItem(EMERALD,ems)}
  s.e=Object.assign({},s.e,{arcane:lv+1});const ax=h.x+.5,ay=h.y+1.1,az=h.z+.5;
  for(let i=0;i<8;i++){const k=i/8;glowBurst(ax+(P.p.x-ax)*k,ay+(P.p.y+1.2-ay)*k,az+(P.p.z-az)*k,[0x80c0ff,0xc080ff][i%2],4,.4)}
  for(let i=0;i<3;i++)glowBurst(ax,ay+i*.4,az,0xd0a0ff,12,1.3);snd('levelup');swing();achieve('arcane');if(lv+1>=3)achieve('arcane3');
  toast('✨ '+iname(s.id)+' 強化到 ★'+(lv+1)+'！',true);refreshHUD();if(typeof showLabel==='function')showLabel()}
function tickArcane(dt){if(Math.random()>dt*3)return;const x=Math.floor(P.p.x),y=Math.floor(P.p.y),z=Math.floor(P.p.z);
  for(let k=0;k<6;k++){const a=x+((Math.random()*12|0)-6),b=y+((Math.random()*6|0)-3),c=z+((Math.random()*12|0)-6);if(getBlock(a,b,c)===ARCANE){glowBurst(a+.5,b+1.2,c+.5,Math.random()<.5?0x90c0ff:0xd090ff,2,.3);break}}}
