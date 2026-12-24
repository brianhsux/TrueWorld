'use strict';
/* 新手起步：生存模式一開始在畫面左側提示下一步該做什麼（砍樹 → 工作台 → 石鎬 → 熔爐 → 火把 → 鐵錠 → 睡覺）。
   進度直接看成就，不另外存檔；老玩家跳過的步驟不會回頭提示。魔導之路的提示出現時讓位給它。點一下可以收合 */
const STARTER=[['log','砍一棵樹','對著樹幹按住挖掘，取得原木'],
  ['table','做一張工作台','打開背包：原木 → 木板，四塊木板排成 2×2'],
  ['stonepick','做一把石鎬','先用木板和木棍做木鎬，挖三塊石頭再做石鎬'],
  ['furnace','做一座熔爐','在工作台用八塊鵝卵石圍成一圈'],
  ['torch','做幾支火把','煤炭或木炭加木棍；火把照亮的地方不會生怪'],
  ['iron','煉出鐵錠','往下挖找到鐵礦，放進熔爐加燃料'],
  ['sleep','在床上睡到天亮','三塊羊毛加三塊木板做床，晚上對著床右鍵']];
/* 冒險之路：起步完成後接著走的主線，從第一套盔甲一路到虛空龍。每一步完成都有獎勵，進度記在 ST.adv。
   舊世界第一次載入時，已經做過的步驟直接跳過，不補發獎勵 */
const ADV=[['bread','做一條麵包','割草撿種子，用鋤頭翻土種小麥；三個小麥做一條麵包',[[CARROT,4],[POTATO,4]]],
  ['armor','穿滿一整套盔甲','皮革或鐵錠都行，頭、身、腿、腳各一件',[[BREAD,6]]],
  ['village','找到一座村莊','平原和沙漠比較常見，打開大地圖（M）找找看',[[EMERALD,4]]],
  ['trade','和村民交易','對村民按右鍵，拿他要的東西換綠寶石',[[EMERALD,4]]],
  ['cook','用料理鍋煮一道菜','三個鐵錠、營火和鵝卵石做料理鍋；料理有加成效果',[[TOMATO,4],[CORN,4]]],
  ['dungeon','打開遺跡的寶箱','地底長滿青苔的石室和廢棄礦坑裡都有',[[TORCH,16],[ARROW,16]]],
  ['diamond','挖到鑽石','用鐵鎬往最深處挖，靠近基岩的地方比較多',[[IINGOT,8]]],
  ['trial','通過試煉密室','地上有兩根燈籠柱和梯井的地方，往下爬',[[WINDB,8]]],
  ['enchant','附魔一件裝備','用黑曜石、鑽石和綠寶石做附魔台',[[EMERALD,6]]],
  ['raid','守住一次村莊保衛戰','弓箭手有賣強盜戰書，在村莊裡使用',[[DIAMOND,2]]],
  ['nether','踏進異界','用黑曜石圍成 4×5 的框，再用打火器點燃',[[PO_FIRE,2]]],
  ['boss','擊敗熔岩巨像','在異界找堡壘，牠守在大廳裡',[[DIAMOND,4]]],
  ['eye','丟出暗影之眼','傳送珍珠（暗影人掉落）加螢石粉，它會飛向地底要塞',[[PEARL,4]]],
  ['void','穿過虛空傳送門','在要塞的門框放滿十二顆暗影之眼',[[PO_HEAL,3],[ARROW,32]]],
  ['dragon','擊敗虛空龍','先打掉柱頂的水晶，牠才不會一直回血',[[DIAMOND,10],[EMERALD,20]]],
  ['vtow','打開虛空遺塔的寶箱','龍倒下後，主島南邊有外島之門；用探險羅盤可以找遺塔',[[VFRI,6],[ROCKET,16]]],
  ['tower5','打倒無盡之塔第 5 層的守層者','用塔之鑰進塔；弓箭手會賣，也可以自己合成',[[TKEY,2]]],
  ['elite10','打倒十隻菁英怪物','夜裡和異界最常見，頭上有名字的就是',[[PO_HEAL,4],[EMERALD,10]]],
  ['xp8','用探險羅盤找到八種地點','指南針加四顆綠寶石做羅盤，按使用鍵選目的地',[[ROCKET,16],[EMERALD,10]]],
  ['rep3','成為村莊的貴賓','交易、做委託、守住村莊都會提高聲望',[[DIAMOND,6]]],
  ['tower10','登上無盡之塔第 10 層','記得挑適合自己的祝福',[[TCORE,2],[DIAMOND,8]]],
  ['town1','邀請村民住進自己的村莊','四塊木板、四顆綠寶石圍著一張床做村莊之心；蓋房子放床就能邀請',[[EMERALD,12],[BREAD,16]]],
  ['edark','打開回響深淵的寶箱','用探險羅盤找深淵，進去之後蹲著走才不會吵醒怪物',[[PO_NIGHT,3],[DIAMOND,3]]],
  ['sub','放下一艘潛水艇','三個鐵錠、三個玻璃、電石粉和兩個銅塊；放在水面上',[[SEALAN,4],[PO_BREATH,2]]],
  ['kraken','打倒海怪','潛水艇的聲納會報出巢穴方向；觸手變紅時快退開',[[DIAMOND,8],[GINGOT,16]]],
  ['starset','穿齊星界套裝','鑽石盔甲加三個星界碎片升級，附魔會保留',[[VFRI,8],[DIAMOND,4]]],
  ['town4','把村莊升級成城鎮','先住滿居民，再湊齊每一級的材料',[[EMERALD,30],[STAMU,1]]],
  ['race1','完成一次競速挑戰','三根木棍和兩張紙做競速旗，拿著按使用鍵',[[ROCKET,8],[EMERALD,6]]],
  ['mus1','在展示台捐出第一件展品','三片玻璃、一個金錠、五塊木板做展示台',[[EMERALD,8]]],
  ['mazein','走進沙漠地宮','沙漠裡的小石亭有梯子；探險羅盤可以帶路',[[TORCH,32],[PO_HEAL,3]]],
  ['pharaoh','打倒法老王','腳下的沙子發光就馬上離開；墓室的門在入口對面',[[DIAMOND,8],[GINGOT,16]]],
  ['musset','湊滿一個展區','每一區湊滿都會永久得到一個小能力',[[DIAMOND,6],[EMERALD,20]]],
  ['arn1','在競技場再打贏一次首領','拿著塔之鑰使用，選打倒過的首領；不會用掉鑰匙',[[TKEY,2],[DIAMOND,4]]],
  ['drgride','騎上自己的龍','天空守衛者會掉龍蛋；多餵肉長得快，成年就能騎',[[DIAMOND,8],[STEAK,16]]],
  ['arn3','用三顆星難度打贏首領','一顆星一顆星往上挑戰，地上冒光就快離開',[[TCORE,2],[EMERALD,30]]],
  ['fruit1','從樹上摘一顆水果','用果樹苗種一棵果樹，對著掛在樹葉下的果子使用',[[FSAP+1,1],[FSAP+2,1],[FSAP+3,1]]],
  ['cozy1','布置一間舒適的房間','有牆、屋頂、木門和燈，再放四種家具或設備',[[FURN0+1,1],[FURN0+3,1]]],
  ['stall','在自己的攤位賣出東西','做一個攤位，放上水果或料理，白天等客人來',[[EMERALD,8]]],
  ['diaall','讀完旅人的日記','走到日記提示的地方，附近會飄著發光的紙',[[DIAMOND,10],[TKEY,2]]],
  ['frcin','走進冰封城堡','雪原和針葉林裡的白色高塔；帶幾支火把，探險羅盤可以帶路',[[COCOA,3],[TORCH,16]]],
  ['fqueen','打倒冰霜女王','點燃一、二樓的四座火盆，冰門就會融化',[[DIAMOND,8],[EMERALD,20]]],
  ['qzlin','走進羽蛇神廟','叢林裡的石頭金字塔，從塔頂的小廟往下走；探險羅盤可以帶路',[[PO_HEAL,2],[QNEED,16]]],
  ['quetz','打倒羽蛇神','躲到石柱後面，引牠撞昏再打',[[DIAMOND,10],[EMERALD,24]]]];
function tickAdv(){if(ST.adv==null){ST.adv=0;while(ST.adv<ADV.length&&achieved.has(ADV[ST.adv][0]))ST.adv++}
  while(ST.adv<ADV.length&&achieved.has(ADV[ST.adv][0])){const q=ADV[ST.adv++];dirtySave=true;for(const[id,n]of q[3]){const r=addItem(id,n);if(r>0)spawnItem(id,r,P.p.x,P.p.y+1,P.p.z)}
    toast('🧭 冒險之路完成：'+q[1]+'！獲得 '+q[3].map(([id,n])=>iname(id)+'×'+n).join('、'),true);snd('levelup');if(ST.adv>=ADV.length)achieve('advall')}return ST.adv}
let stEl=null,stShown=-2;
function starterStep(){let last=-1;for(let i=0;i<STARTER.length;i++)if(achieved.has(STARTER[i][0]))last=i;return last+1}
addEventListener('load',()=>{setInterval(()=>{if(typeof started==='undefined'||!started)return;
  let i=starterStep(),L=STARTER,name='🌱 起步';if(ST.wt===2){i=survival()&&ready?tickSkyq():ST.skq|0;L=SKYQ;name='🧭 空島之路'}else if(i>=STARTER.length&&survival()&&ready){i=tickAdv();L=ADV;name='🧭 冒險之路'}const key=(L===ADV?100:L===SKYQ?200:0)+i,q=document.getElementById('quest'),busy=q&&!q.hidden;
  const vis=survival()&&i<L.length&&ui===null&&!busy&&!inNether(P.p.x)&&!inVoid(P.p.x);
  if(!stEl){if(!vis)return;stEl=document.createElement('div');stEl.id='starter';stEl.innerHTML='<b>🌱 起步</b><span></span><small></small>';
    if(localStorage.getItem('startermin')==='1')stEl.classList.add('min');
    stEl.onclick=()=>{localStorage.setItem('startermin',stEl.classList.toggle('min')?1:0)};hudCards().appendChild(stEl)}
  stEl.hidden=!vis;if(!vis||stShown===key)return;
  if(stShown>=0&&key>stShown){stEl.classList.remove('pop');void stEl.offsetWidth;stEl.classList.add('pop')}
  stShown=key;const s=L[i];stEl.firstChild.textContent=name;stEl.children[1].textContent=(i+1)+'/'+L.length+'　'+s[1];stEl.children[2].textContent=s[2]},1000)});
