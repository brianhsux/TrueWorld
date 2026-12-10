'use strict';
/* 漂流瓶與時鐘：海灘上偶爾會有漂流瓶被沖上岸，打開來是一封陌生人寫的信，有時還夾著藏寶圖或小禮物。時鐘拿在手上可以看現在幾點 */
const LETTERS=[
  '給撿到這封信的人：\n我在這片海上漂了好幾天，終於看見陸地了。如果你也迷路了，跟著海鷗走吧。',
  '今天在沙漠裡挖到一座金字塔，裡面有好多陷阱。我只拿了一點點寶物就逃出來了……下次要記得帶火把。',
  '親愛的陌生人：\n晚上千萬不要在外面亂跑，尤其是紅色月亮升起的時候。',
  '我把最好的鑽石鎬埋在一棵櫻花樹下，可是我忘了是哪一棵。祝你好運。',
  '聽說北方的雪地裡有冰屋，屋子裡的黑色地毯底下藏著秘密。我還沒找到，你找到了嗎？',
  '這是我第一次釣到魚！雖然只是一條小鱈魚，但我好開心，想跟全世界分享。',
  '山羊撞人超痛的。真的。不要站在懸崖邊。',
  '如果你在洞穴深處看到會發光的藤蔓，就是到了繁茂洞穴。那裡有好可愛的六角恐龍。',
  '寫給未來的自己：\n不管這個世界多大，記得偶爾停下來看看夕陽。',
  '我在海底看到一艘沉船，船艙裡的箱子還沒打開。氧氣不夠，只好先回來了……',
  '村民說，用綠寶石可以換到很多好東西。可是我只有一堆腐肉。',
  '今天看到了極光，綠色和紫色的光在天上跳舞。好想讓更多人也看到。'];
function readBottle(){const s=inv[slot];if(!s||s.id!==BOTTLEMSG)return;
  let txt=LETTERS[Math.random()*LETTERS.length|0],extra='';const r=Math.random();
  if(r<.35){addItem(MAP,1);extra='\n\n（信裡還夾著一張泛黃的藏寶圖！）'}
  else if(r<.65){const n=1+(Math.random()*3|0);addItem(EMERALD,n);extra='\n\n（瓶底還有 '+n+' 顆綠寶石）'}
  if(survival()){s.n--;if(s.n<=0)inv[slot]=null;if(addItem(BOTTLE,1)>0)spawnItem(BOTTLE,1,P.p.x,P.p.y+1,P.p.z)}
  refreshHUD();$('#lettertext').textContent=txt+extra;setUI('letter');snd('pop');achieve('bottle');ST.letters=(ST.letters||0)+1}
let bottleT=40;
function tickBottles(dt){bottleT-=dt;if(bottleT>0)return;bottleT=45+Math.random()*45;
  if(inNether(P.p.x)||inVoid(P.p.x)||ents.filter(e=>e.id===BOTTLEMSG).length>=2)return;
  for(let k=0;k<40;k++){const a=Math.random()*6.28,r=8+Math.random()*22,x=Math.floor(P.p.x+Math.cos(a)*r),z=Math.floor(P.p.z+Math.sin(a)*r);
    if(!chunks.has(K(x>>4,z>>4)))continue;const c=column(x,z);if(c.bio!=='beach')continue;let y=H-2;while(y>1&&getBlock(x,y,z)===AIR)y--;
    if(getBlock(x,y,z)!==SAND)continue;let wet=false;for(const[dx,dz]of[[2,0],[-2,0],[0,2],[0,-2],[3,0],[-3,0],[0,3],[0,-3]])if(getBlock(x+dx,y,z+dz)===WATER){wet=true;break}
    if(!wet)continue;spawnItem(BOTTLEMSG,1,x+.5,y+1.2,z+.5);break}}
/* 時鐘：在畫面上方顯示時間 */
function clockText(){if(inNether(P.p.x)||inVoid(P.p.x))return'🕐 指針亂轉…';const h=(6+time*24)%24,H2=Math.floor(h),M=Math.floor((h-H2)*60/10)*10,
  part=H2<5?'深夜':H2<8?'清晨':H2<11?'早上':H2<13?'中午':H2<17?'下午':H2<19?'傍晚':'晚上',h12=H2%12===0?12:H2%12;
  return'🕐 '+part+' '+h12+':'+String(M).padStart(2,'0')+(daylight<.3?'　怪物出沒中':'')}
$('#letterdone').addEventListener('click',()=>setUI(null));
