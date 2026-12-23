'use strict';
/* 每日委託：生存模式下，每過一個遊戲日出三件委託，只會出目前做得到的（沒有法杖就不會出施法類）。
   每件完成自動給獎勵；三件都完成另外有獎金，連續幾天都做完獎金越多，每滿七天送一份大獎。
   ST.daily={day,L:[[統計代號,開始時的數字,完成了沒]],all}，ST.dstreak 連續天數、ST.dlast 上次全部完成的日子。
   畫面左側顯示第一件還沒做完的，全部三件在選單的統計頁 */
const dMag=()=>achieved.has('magic1'),DAILY=[['kills',10,'打倒 10 隻怪物',[[EMERALD,3]]],['mined',60,'挖掘 60 個方塊',[[EMERALD,2],[TORCH,8]]],['crafts',10,'合成 10 次物品',[[EMERALD,2]]],['placed',40,'放置 40 個方塊',[[EMERALD,2],[LANTERN,1]]],
  ['walk',1500,'走 1500 格的路',[[EMERALD,2],[BREAD,3]]],['harvN',12,'收成 12 株成熟的作物',[[EMERALD,3]]],['fishN',4,'釣到 4 條魚',[[EMERALD,3]]],['cookN',2,'用料理鍋煮 2 道菜',[[EMERALD,3]],()=>achieved.has('cook')],
  ['tradeN',5,'和村民交易 5 次',[[EMERALD,3]],()=>achieved.has('trade')],['breedN',1,'讓動物生 1 隻寶寶',[[EMERALD,3]]],['elite',1,'打倒 1 隻菁英怪物',[[EMERALD,5]],()=>(ST.days||0)>=3&&diff>0],['photos',1,'拍一張照片',[[EMERALD,2]]],
  ['spells',15,'施放 15 次法術',[[EMERALD,3]],dMag],['alch',2,'在煉金台煉製 2 次',[[EMERALD,4]],()=>achieved.has('alchemy')],['polys',3,'把 3 隻怪物變形',[[EMERALD,4]],()=>achieved.has('poly')],
  ['runes',3,'讓符文陷阱觸發 3 次',[[EMERALD,4]],()=>achieved.has('rune')],['sfish',1,'釣到 1 條星光魚',[[EMERALD,4]],()=>achieved.has('mfish')],['expN',1,'等 1 支遠征隊回來',[[EMERALD,3]],()=>!!town()&&town().r.length>0],['bntN',1,'抓到 1 個通緝犯',[[EMERALD,4]],()=>achieved.has('bnt1')],['drlOre',20,'用鑽地車挖 20 個礦物',[[EMERALD,3]],()=>achieved.has('drill')],['stallE',2,'從攤位領 2 顆綠寶石',[[EMERALD,3]],()=>achieved.has('stall')],['fruitN',10,'從樹上摘 10 次水果',[[EMERALD,3]],()=>achieved.has('fruit1')],['raceN',1,'完成 1 次競速挑戰',[[EMERALD,3]],()=>achieved.has('race1')],['backN',3,'用匕首背刺 3 次',[[EMERALD,3]],()=>diff>0&&achieved.has('backstab')],['barters',2,'和灰燼住民交換 2 次',[[EMERALD,4]],()=>achieved.has('barter')]];
const dailyOf=k=>DAILY.find(q=>q[0]===k),dailyN=l=>{const q=dailyOf(l[0]);return l[2]?q[1]:Math.max(0,Math.min(q[1],Math.floor((ST[l[0]]||0)-l[1])))};
const rewardText=r=>r.map(([id,c])=>iname(id)+'×'+c).join('、');
function dailyGive(r,xp){for(const[id,c]of r){const l=addItem(id,c);if(l>0)spawnItem(id,l,P.p.x,P.p.y+1,P.p.z)}spawnXP(P.p.x,P.p.y+1,P.p.z,xp)}
function dailyNew(day){const pool=DAILY.filter(q=>(!q[4]||q[4]())&&!(diff===0&&q[0]==='kills')),L=[];while(L.length<3&&pool.length){const q=pool.splice(Math.random()*pool.length|0,1)[0];L.push([q[0],ST[q[0]]||0,0])}dirtySave=true;return ST.daily={day,L,all:0}}
function dailyStreak(){const d=ST.days||0;return ST.dstreak&&ST.dlast>=d-1?ST.dstreak:0}
let dEl=null,dT=0,dKey='';
function dailyCheck(){const day=ST.days||0;let D=ST.daily;if(!D||D.day!==day||!D.L||D.L.some(l=>!dailyOf(l[0])))D=dailyNew(day);
  for(const l of D.L){const q=dailyOf(l[0]);if(l[2]||dailyN(l)<q[1])continue;l[2]=1;dailyGive(q[3],15);toast('📋 委託完成：'+q[2]+'！獲得 '+rewardText(q[3]),true);snd('levelup');ST.dailyN=(ST.dailyN||0)+1;dirtySave=true;achieve('daily');if(ST.dailyN>=7)achieve('daily7')}
  if(!D.all&&D.L.every(l=>l[2])){D.all=1;const s=ST.dstreak=dailyStreak()+1;ST.dlast=day;const r=s%7===0?[[DIAMOND,3],[TKEY,1],[EMERALD,10]]:[[EMERALD,2+Math.min(s,6)]];dailyGive(r,30);dirtySave=true;
    toast('📋 今天的委託全部完成，連續 '+s+' 天！獎金 '+rewardText(r),true);achieve('dailyall');if(s>=7)achieve('streak7')}return D}
function tickDaily(dt){dT-=dt;if(dT>0)return;dT=1;if(!survival()){if(dEl)dEl.hidden=true;return}const D=dailyCheck();
  if(!dEl){dEl=document.createElement('div');dEl.id='daily';dEl.onclick=()=>dEl.classList.toggle('min');hudCards().appendChild(dEl)}
  dEl.hidden=ui!==null;const i=D.L.findIndex(l=>!l[2]),l=D.L[i],key=i+'|'+(l?l[0]+dailyN(l):'')+D.day;if(key===dKey)return;dKey=key;
  dEl.innerHTML='<b>📋 每日委託 '+D.L.filter(x=>x[2]).length+'/'+D.L.length+'</b><span>'+(l?dailyOf(l[0])[2]+'　'+dailyN(l)+'/'+dailyOf(l[0])[1]:'今天的委託都完成了')+'</span>'}
function renderDaily(){const box=$('#dailybox');if(!survival()){$('#dailyn').textContent='生存模式才有';box.innerHTML='';return}const D=dailyCheck(),s=dailyStreak();$('#dailyn').textContent=s?'連續 '+s+' 天':D.L.filter(x=>x[2]).length+'/'+D.L.length;
  box.innerHTML=D.L.map(l=>{const q=dailyOf(l[0]),n=dailyN(l);return`<div class="dtask${l[2]?' ok':''}"><b>${q[2]}</b><small>${l[2]?'完成':n+'/'+q[1]}</small><i><u style="width:${(n/q[1]*100).toFixed(0)}%"></u></i><span>${q[3].map(([id,c])=>`<img src="${iconURL(id,40)}" alt="${iname(id)}">×${c}`).join(' ')}</span></div>`}).join('')}
addEventListener('load',()=>{const su=setUI;setUI=function(u,...r){if(u==='menu'&&started)renderDaily();return su(u,...r)}});
