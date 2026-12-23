'use strict';
/* 魚類：在主世界釣魚時，依地形、時間、天氣和深度會釣到不同的魚，每條都有尺寸；最大紀錄記在 ST.fishes（{編號:[次數,最大公分]}）。
   每種魚都能烤、能當「任何魚」煮海鮮鍋，也能賣給漁夫村民。
   欄位：編號、最小與最大公分、出現權重、條件、圖鑑提示 */
const SPECIES=[
  [F_CARP,12,45,10,()=>true,'到處都有'],
  [F_BASS,20,70,8,c=>c.bio==='plains'||c.bio==='cherry'||c.bio==='swamp','平原、櫻花林與沼澤的水邊'],
  [F_SALMON,40,110,9,c=>c.cold,'寒冷的雪原與高山'],
  [F_CLOWN,6,16,8,c=>c.bio==='beach'&&!c.night,'白天的海邊'],
  [F_PUFF,10,40,6,c=>c.bio==='beach','海邊'],
  [F_TUNA,80,260,4,c=>c.bio==='beach','海邊，不常見'],
  [F_SQUIRE,60,170,6,c=>c.bio==='beach'&&c.rain,'下雨時的海邊'],
  [F_CAT,30,140,9,c=>c.bio==='swamp','沼澤'],
  [F_PIR,14,38,9,c=>c.bio==='jungle','叢林'],
  [F_KOI,25,85,9,c=>c.bio==='cherry','櫻花林'],
  [F_MOON,18,60,7,c=>c.night,'夜晚'],
  [F_EEL,50,200,8,c=>c.storm,'雷雨時'],
  [F_BLIND,8,26,30,c=>c.deep,'地底的水池'],
  [F_GOLD,15,50,.7,()=>true,'到處都有，但非常稀有']];
const FISHY=new Set([FISH,...SPECIES.map(s=>s[0])]);
for(const s of SPECIES)SMELT[s[0]]=FISH_C;
function fishCtx(p){const bio=column(Math.floor(p.x),Math.floor(p.z)).bio;
  return{bio,cold:bio==='taiga'||bio==='mount'||bio==='icespike'||season===3&&bio!=='jungle'&&bio!=='desert',night:daylight<.35,rain:rainAmt>.5,storm:weather===2&&rainAmt>.5,deep:p.y<SEA-6}}
/* 從目前條件挑一種魚；三成五是普通的生魚 */
function pickFish(c,r=Math.random){if(r()<.35)return FISH;const L=SPECIES.filter(s=>s[4](c));let t=r()*L.reduce((a,s)=>a+s[3],0);for(const s of L){t-=s[3];if(t<0)return s[0]}return FISH}
function fishCaught(id){const s=SPECIES.find(s=>s[0]===id);if(!s)return;
  const cm=Math.round((s[1]+(s[2]-s[1])*Math.random()**1.7)*10)/10,F=ST.fishes||(ST.fishes={}),o=F[id]||[0,0],first=!o[0],rec=cm>o[1];
  F[id]=[o[0]+1,Math.max(cm,o[1])];dirtySave=true;toast('🎣 '+iname(id)+' '+cm+' 公分'+(first?'，圖鑑新增！':rec?'，新紀錄！':''),first||rec);if(first)addXP(6);if(id===F_GOLD)addXP(20);
  const n=SPECIES.filter(s=>F[s[0]]).length;if(n>=5)achieve('fish5');if(n>=SPECIES.length)achieve('fishall');if(cm>=150)achieve('bigfish');renderFishes()}
function renderFishes(){const F=ST.fishes||{};
  $('#fishes').innerHTML=SPECIES.map(s=>{const o=F[s[0]];return`<div class="${o?'ok':''}"><b><img src="${iconURL(s[0],40)}" alt="">${o?iname(s[0]):'？？？'}</b>　<small>${s[5]}${o?'・釣過 '+o[0]+' 條・最大 '+o[1]+' 公分':''}</small></div>`}).join('');
  $('#fishesn').textContent=SPECIES.filter(s=>F[s[0]]).length+'/'+SPECIES.length}
addEventListener('load',()=>{renderFishes();const su=setUI;setUI=function(u,...r){const v=su(u,...r);if(u==='menu')renderFishes();return v}});
/* 「任何魚」的數量與扣除：先用普通生魚，再用常見的，黃金鯉最後 */
function countFish(){let n=0;for(const id of FISHY)n+=countItem(id);return n}
function takeFish(n){for(const id of FISHY){const t=Math.min(n,countItem(id));if(t>0){takeItem(id,t);n-=t}if(n<=0)return}}
