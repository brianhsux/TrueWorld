'use strict';
/* 選單小提示：狀態列下方輪播一則玩法提示，每 9 秒換一則（淡出淡入）；點一下立刻換下一則。觸控裝置只顯示與觸控相容的提示 */
const TIPS=[['設定裡可以改成從背後看自己的角色。'],['設定裡的「角色外觀」可以換膚色、頭髮和衣服。'],['穿齊同一套盔甲會有專屬能力，例如皮革跑得快、鐵比較耐打。'],['在回響深淵裡蹲著走，就不會吵醒回聲獸。'],['有屋頂的床越多，自己的村莊就能住越多人。'],['潛水艇的聲納會報出附近的沉船、遺跡和海怪巢穴。'],['火把照亮的地方不會生出怪物，天黑前先把家裡點亮。'],['石頭要用鎬才挖得到；鐵礦要石鎬，金礦和鑽石要鐵鎬。'],
  ['背包裡的「合成書」可以搜尋所有配方，材料夠的話點一下就自動排好。'],['紫水晶碎片加木棍再加一種核心材料，就能做出法杖。'],
  ['先用冰霜或藤蔓法杖定住敵人，再用汲魂法杖吸血，吸取量加倍。'],['毒霧裡只要有一隻著火的怪物，整團毒霧就會引爆。'],
  ['挖到高度 12 以下比較容易找到鑽石，記得帶水桶以防岩漿。'],['在床上睡覺可以跳過夜晚，也會把重生點設在床邊。'],
  ['插路標之後，畫面上方的羅盤列會標出它的方向。'],['覺得卡的話，到設定把畫質調成「省電」或把視野距離調低。'],
  ['把連結分享給朋友，對方打開就會進到同一個世界種子。'],['餵動物牠們喜歡的食物可以繁殖；用骨頭可以馴服狼。'],
  ['按 F1 隱藏介面、F2 存下截圖、F4 切換濾鏡。',1],['按住 V 可以叫出法杖輪盤，快速切換法杖。',1],['按 J 打開世界地圖，N 在目前位置插路標，M 開關小地圖。',1],['點一下小地圖可以打開世界地圖。',2],
  ['按 B 可以切換成從背後或正面看自己。',1],['搖桿推到底會衝刺；設定裡可以開關自動跳躍。',2],['加入主畫面之後可以全螢幕遊玩，沒有網路也能開。',2],['選單裡的「拍照」可以把畫面存進相簿或傳給朋友。',2]];
addEventListener('load',()=>{const s=$('#status');if(!s)return;const el=document.createElement('p');el.id='menutip';el.innerHTML='<b>小提示</b><span></span>';s.after(el);
  const touch=()=>document.body.classList.contains('touch');let last=-1,timer=0;
  const next=()=>{const pool=TIPS.map((t,i)=>i).filter(i=>i!==last&&(!TIPS[i][1]||TIPS[i][1]===(touch()?2:1)));last=pool[Math.random()*pool.length|0];
    el.classList.add('out');setTimeout(()=>{el.lastChild.textContent=TIPS[last][0];el.classList.remove('out')},260)};
  el.lastChild.textContent=TIPS[last=Math.random()*12|0][0];
  el.addEventListener('click',()=>{next();clearInterval(timer);timer=setInterval(tick,9000)});
  const tick=()=>{if(ui==='menu'&&!document.hidden)next()};timer=setInterval(tick,9000)});
