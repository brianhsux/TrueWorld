'use strict';
/* 指南分類：兩百多段分成十二類。先看到分類的格子，點進去才列出那一類；搜尋時不分類，直接列出符合的。
   新增指南段落時，標題要加進其中一類（測試會檢查有沒有漏） */
const GDC=[
  ['開始玩',CRAFT,'起步：木頭、工作台、熔爐|食物、農業與睡覺|石窯披薩|我的餐廳|外送|拍賣會|偵探事件簿|挖礦與地底|戰鬥、盔甲與怪物|世界與天氣|旅人的日記|每日委託|天賦|大地圖|物品百科|寶藏與指南針'],
  ['戰鬥與首領',ISWORD,'血月|村莊保衛戰|懸賞令|菁英怪物|三叉戟|重鎚與風彈|長槍、匕首、戰鎚與十字弩|標靶|盔甲架|套裝效果|試煉密室|無盡之塔|首領再戰|附魔有哪些|異界與 Boss|異界的四種地形|虛空外島|終局：暗影之眼與虛空|防衛核心|海溝、潛水艇與海怪|幽靈|寶箱怪|樹人|雪怪|水晶巨像（秘境 Boss）|巫妖|強盜哨塔|釀造與藥水|鐵砧|砂輪'],
  ['魔法',WFIRE,'魔法與法杖|魔法秘境|魔導之路|魔法藥水|法術書|法術熟練度|法力過載與法杖輪盤|奧術祭壇與法杖強化|元素反應|元素連擊|血魔法|符文陷阱|法師長袍|煉金台|召喚法杖與光靈|大地法杖|風暴法杖|疾風法杖|藤蔓法杖|毒霧法杖|汲魂法杖|重力法杖|變形法杖|時間法杖|守護法杖|傳送石|回城卷軸|飛天掃帚|天馬之翼|妖精夥伴|水晶魔像|精靈村落|法師塔|古代魔法遺跡|秘境圖書館|秘境天空城|水晶地窖|秘境建材|秘境釣魚|水晶樹苗|月光花|螢光蘑菇|魔力泉|魔力風暴|法力潮汐|星辰雨|水晶蜘蛛|妖精與鬼火'],
  ['地點與遺跡',COMPASS,'冰刺平原|楓樹林與花海|紅土峽谷|巨型蘑菇|海底遺跡|鐘乳石洞|洞穴生態與回響深淵|沙漠地宮|冰封城堡|羽蛇神廟|魔法畫冊|畫中世界：歐洲名勝|畫中世界：恐龍谷|畫中世界：月球|畫中世界：巨人的房間|畫中世界：糖果王國|畫中世界：台灣名勝|畫中世界：萬聖幽靈鎮|畫中世界：世界奇觀|畫中世界：霓虹未來城|畫中世界：日本名勝|畫中世界：狂野西部|畫中世界：真實比例|謎題遺跡|海底沉船|廢棄礦坑|浮空島|繁茂洞穴|叢林樹屋|冰屋|溫泉|許願池|幽靈船|間歇泉|流沙|古代石像|洞穴回聲|風車|女巫小屋|燈塔|蘑菇島|火山|考古|珊瑚礁|漂流瓶與時鐘|回溯指南針|探險羅盤'],
  ['動物與夥伴',EGG,'動物：繁殖與寵物|生態相機|冒險夥伴|命名牌|寵物養成|寵物選美會|狐狸|駱駝|青蛙|海龜|海龜蛋|幼龍|水獺|獨角獸|鳳凰|樹懶|變色龍|猴子|海豹|蜂鳥|馴鹿|孔雀|紅鶴|蜻蜓|蛇|鴨子|章魚|鯊魚|貓頭鷹|鯨魚|浣熊|蝸牛|蜥蜴|松鼠|企鵝|螃蟹|水母|烏鴉與稻草人|刺蝟|山羊|馬具與馬哨|鹿|烏賊|海豚|竹子與熊貓|鸚鵡|貓'],
  ['種田、釣魚、料理',WHEATI,'釣魚|水族箱|花卉育種|甜莓叢|果園|農牧自動化|堆肥桶|雞蛋、牛奶與蛋糕|海帶|熱可可|冰淇淋|煉藥鍋|螢火蟲罐'],
  ['建築與家具',BRICK,'建築、裝飾與炸藥|建材：階梯、台階、矮牆與彩磚|樹種與木材|舒適的家|露營|家具|海灘用品|雪花球|建築藍圖|自製藍圖和設計碼|建造魔杖（創造模式）|燈籠與鎖鏈|鐘|花盆|鷹架|壁爐|霓虹燈|彩色玻璃|噴泉|風鈴|旗幟|書架|自己畫掛畫|捏陶|織布機和花地毯|時光膠囊|展示台|木桶|背包袋|海綿|地毯|活板門|蠟燭|銅|藤蔓|冰燈|倉庫管理台|遊樂園|滑水道'],
  ['機關與自動化',LAMP,'電路機關|密碼盤和計數器|大砲|中繼器與反相器|無線電|輸送帶與升降台|觀察者|發射器|活塞|漏斗|日光感測器|音符盒|避雷針|水車和風力機|自動合成機|程式機器人'],
  ['交通',CART,'交通：礦車、船、滑翔翼|鐵軌上下坡|火車|熱氣球|雪橇|滑雪板|溜冰|鉤爪|滑索|鑽地車|越野車|螺旋槳飛機|跳傘|路燈和燈串|道路|競速挑戰'],
  ['村莊與生意',EMERALD,'村莊、經驗與附魔|村民委託|村民的一天|各地的村莊|村莊聲望|村民好感度|自己的村莊|村莊遠征隊|流浪商人|自己的攤位'],
  ['季節、天空、玩具',SNOWBALL,'四季|四季節慶|沙塵暴|月相|天燈|紙飛機|泡泡棒|流星|打雪仗|水槍和水仗|聖誕老人|薑餅人|聖誕樹|薑餅屋|聖誕襪和禮物盒|地震|日蝕|龍捲風|風滾草|風箏|鋼琴|迷你高爾夫|保齡球|足球|彈跳床|骨牌|籃球|沙灘排球|夜市攤位|馬術障礙賽|拼圖|遊戲機台|扭蛋機和玩偶|煙火大會|棋桌|流星雨與隕石|觀星和星象儀|天空奇景'],
  ['設定、存檔、連線',BED,'畫質設定|視角與角色外觀|拍照與畫面特效|用遊戲手把玩|備份點：回到以前|我的世界：同時留好幾個世界|和朋友一起玩|世界規則和一命模式|空島和其他世界']];
let gdcOn=-1;
addEventListener('load',()=>{const g=document.querySelector('.guide'),sb=document.querySelector('.gsearch'),q=$('#gq'),n=$('#gn');if(!g||!sb)return;
  const by=new Map([...g.querySelectorAll('details')].map(d=>[d.querySelector('summary').textContent.trim(),d])),rest=new Set(by.values()),L=GDC.map(c=>c[2].split('|').map(t=>by.get(t)).filter(Boolean));
  L.forEach(a=>a.forEach(d=>{rest.delete(d);d.open=false}));if(rest.size)L[0].push(...rest);L.forEach(a=>g.append(...a)); // 照分類的順序排，重要的在前面
  const box=document.createElement('div');box.id='gdcs';sb.after(box);const head=document.createElement('div');head.id='gdch';box.after(head);
  const draw=()=>{const s=!!q.value.trim();box.hidden=s||gdcOn>=0;head.hidden=s||gdcOn<0;g.hidden=!s&&gdcOn<0;n.hidden=!s;if(s)return;
    L.forEach((a,i)=>a.forEach(d=>d.hidden=i!==gdcOn));if(gdcOn>=0)head.innerHTML=`<button type="button" class="btn2" data-back="1" aria-label="回到全部分類"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><h3>${GDC[gdcOn][0]}</h3><span>${L[gdcOn].length} 則</span>`;
    else if(!box.childElementCount)box.innerHTML=GDC.map((c,i)=>`<button type="button" data-c="${i}"><img src="${iconURL(c[1],40)}" alt=""><span><b>${c[0]}</b><small>${L[i].length} 則</small></span></button>`).join('')};
  const go=(i,keep)=>{gdcOn=i;if(q.value){q.value='';q.dispatchEvent(new Event('input'))}else draw();if(!keep){(i<0?sb:head).scrollIntoView({block:'nearest'});const f=i<0?box.querySelector('button'):head.querySelector('button');if(f)f.focus({preventScroll:true})}};
  box.addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(b){snd('pop');go(+b.dataset.c)}});head.addEventListener('click',e=>{if(e.target.closest('[data-back]')){snd('pop');go(-1)}});
  q.addEventListener('input',()=>{if(!q.value.trim())L.flat().forEach(d=>d.open=false);draw()});const io=idaOpen;idaOpen=function(t){const i=L.findIndex(a=>a.some(d=>d.querySelector('summary').textContent.trim()===t));if(i>=0)go(i,true);return io(t)};
  // 圖示要等貼圖好了才畫，第一次打開選單時再補
  const su=setUI;setUI=function(u,...r){const v=su(u,...r);if(u==='menu'){draw();const tn=$('#touchnote');if(tn&&(started||everPlayed)&&g.nextElementSibling!==tn)g.after(tn)}return v};draw()});
