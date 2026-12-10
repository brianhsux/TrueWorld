'use strict';
/* 每日委託：生存模式下，每過一個遊戲日會出一個隨機委託（施法、打怪、挖礦、合成、煉金……），完成後自動拿到綠寶石和經驗。
   委託顯示在畫面左側，點一下可以收合 */
const DAILY=[['spells',15,'施放 15 次法術',[[EMERALD,3]]],['kills',10,'擊敗 10 隻生物',[[EMERALD,3]]],['mined',40,'挖掘 40 個方塊',[[EMERALD,2],[MANASHARD,3]]],
  ['crafts',10,'合成 10 次物品',[[EMERALD,2]]],['alch',2,'在煉金台煉製 2 次',[[EMERALD,4]]],['polys',3,'把 3 隻怪物變形',[[EMERALD,4]]],
  ['runes',3,'讓符文陷阱觸發 3 次',[[EMERALD,4]]],['placed',30,'放置 30 個方塊',[[EMERALD,2],[MLAMP,2]]],['sfish',1,'釣到 1 條星辰魚',[[EMERALD,4]]]];
let dEl=null,dT=0,dKey='';
function tickDaily(dt){dT-=dt;if(dT>0)return;dT=1;if(!survival()){if(dEl)dEl.hidden=true;return}
  const day=ST.days||0;let D=ST.daily;if(!D||D.day!==day){const k=Math.floor(Math.random()*DAILY.length);D=ST.daily={day,k,base:ST[DAILY[k][0]]||0,done:0};dirtySave=true}
  const q=DAILY[D.k],n=Math.min(q[1],(ST[q[0]]||0)-D.base);
  if(!D.done&&n>=q[1]){D.done=1;for(const[id,c]of q[3]){const r=addItem(id,c);if(r>0)spawnItem(id,r,P.p.x,P.p.y+1,P.p.z)}spawnXP(P.p.x,P.p.y+1,P.p.z,20);
    toast('📋 每日委託完成：'+q[2]+'！獲得 '+q[3].map(([id,c])=>(IT[id]||BL[id]).name+'×'+c).join('、'),true);snd('levelup');ST.dailyN=(ST.dailyN||0)+1;dirtySave=true;achieve('daily');if(ST.dailyN>=7)achieve('daily7')}
  if(!dEl){dEl=document.createElement('div');dEl.id='daily';dEl.onclick=()=>dEl.classList.toggle('min');document.body.appendChild(dEl)}
  const vis=ui===null;dEl.hidden=!vis;const key=D.k+'|'+n+'|'+D.done;if(key===dKey)return;dKey=key;
  dEl.innerHTML='<b>📋 每日委託</b><span>'+(D.done?'✅ 今天的委託完成了，明天再來':q[2]+'　'+n+'/'+q[1])+'</span>'}
