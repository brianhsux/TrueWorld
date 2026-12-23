'use strict';
/* 接下來可以試試：從玩家身上的東西、所在的地形、附近的生物、天氣和進度，挑三件「還沒做過、而且現在就做得到」的事。
   有沒有做過直接看成就；每一項對應指南的一個段落，按下去就翻到那一段。
   欄位：成就、指南段落、圖示、標題、怎麼做、現在做得到嗎、2 代表錯過就沒了（優先） */
const idaH=(id,n=1)=>countItem(id)>=n,idaAny=(...L)=>L.some(i=>idaH(i)),idaNear=t=>mobs.some(m=>m.type===t&&!m.dead&&m.p.distanceTo(P.p)<36),idaBio=(...b)=>idaOver()&&b.includes(column(Math.floor(P.p.x),Math.floor(P.p.z)).bio),idaOver=()=>!inNether(P.p.x)&&!inVoid(P.p.x)&&!inMagic(P.p.x)&&!inTower(),idaNight=()=>daylight<.35,idaDone=k=>achieved.has(k),idaDay=()=>ST.days||0,idaHorse=()=>mobs.some(m=>RIDE.has(m.type)&&m.owned);
const IDEAS=[
  ['tame','動物：繁殖與寵物',BONE,'跟附近的狼交朋友','拿骨頭對著牠使用，多試幾次',()=>idaNear('wolf')&&idaH(BONE),2],
  ['cat','貓',FISH,'帶一隻貓回家','手上拿著生魚牠就不會跑，餵三次大約會成功一次',()=>idaNear('cat')&&countFish()>0,2],
  ['parrot','鸚鵡',SEEDS,'讓鸚鵡停在你肩上','拿種子餵附近的鸚鵡',()=>idaNear('parrot')&&idaH(SEEDS),2],
  ['horse','動物：繁殖與寵物',WHISTLE,'馴服一匹馬','空手騎上去，被甩下來就再試一次',()=>idaNear('horse'),2],
  ['otter','水獺',FISH,'請水獺吃魚','把生魚丟進牠附近的水裡，牠會回送你一樣東西',()=>idaNear('otter')&&countFish()>0,2],
  ['fox','狐狸',BERRY,'讓小狐狸信任你','蹲著靠近，拿甜莓餵兩隻狐狸，生下的小狐狸會跟著你',()=>idaNear('fox')&&idaH(BERRY,2),2],
  ['breed','動物：繁殖與寵物',WHEATI,'讓動物生寶寶','拿小麥餵兩頭牛或羊',()=>(idaNear('cow')||idaNear('sheep'))&&idaH(WHEATI,2),2],
  ['fish','釣魚',FROD,'釣第一條魚','三根木棍和兩條線做釣竿，對著水面拋竿',()=>idaAny(FROD)||idaH(STRING,2),1],
  ['fish5','釣魚',FROD,'換個地方釣魚','海邊、雪原、沼澤和夜晚釣到的魚都不一樣',()=>idaH(FROD)&&idaDone('fish'),1],
  ['aquarium','水族箱',FURN0+6,'把魚養在家裡','做一個水族箱，拿著魚使用就能放進去',()=>countFish()>0,1],
  ['aqubig','水族箱',FURN0+6,'做一面水牆','水族箱左右相接會變成一個大水槽，試試接四格',()=>idaDone('aquarium'),1],
  ['cook','食物、農業與睡覺',COOKPOT,'煮一道菜','料理鍋煮出來的菜會給你加成效果',()=>idaH(IINGOT,3)||idaH(COOKPOT),1],
  ['kite','風箏',KITE,'放風箏','到空曠的地方，讓它飛得很高',()=>idaH(STRING)&&idaH(PAPER,2)||idaH(KITE),1],
  ['boat','交通：礦車、船、滑翔翼',BOAT,'坐船出去看看','五塊木板排成 U 字形就是一艘船',()=>idaH(PLANKS,5)||idaH(LOG,2),1],
  ['rail','交通：礦車、船、滑翔翼',CART,'坐礦車','六個鐵錠加一根木棍可以做 16 段鐵軌',()=>idaH(IINGOT,11)||idaH(CART),1],
  ['coaster','鐵軌上下坡',PRAIL,'蓋一座雲霄飛車','鐵軌一格一格往上鋪會變成斜坡，用加速鐵軌爬上去再衝下來',()=>idaDone('rail'),1],
  ['train','火車',LOCO,'開火車','火車頭可以拉五節車廂，還能自己裝貨卸貨',()=>idaDone('rail')&&idaH(IINGOT,5),1],
  ['logic','中繼器與反相器',GTN,'做一盞會閃的燈','把反相器的輸出用電石粉繞一圈接回後面，它就會一直開開關關',()=>idaH(WIRE,3),1],
  ['belt','輸送帶與升降台',BELT,'做一條輸送帶','後面接箱子、前面接另一個箱子，東西會自己送過去',()=>idaH(BELT)||idaH(LEATHER,3)&&idaH(IINGOT,2)&&idaH(WIRE),1],
  ['cst1','觀星和星象儀',SPYGLASS,'用望遠鏡找星座','晴朗的晚上，對準比較亮的一群星星看一下',()=>idaH(SPYGLASS),1],
  ['skate','溜冰',SKATE,'穿冰刀鞋去溜冰','皮革靴子加鐵錠就能做，結冰的湖面最好滑',()=>idaH(SKATE)||season===3&&idaH(IINGOT),1],
  ['sock','聖誕襪和禮物盒',STOCK,'掛一隻聖誕襪','掛在床附近睡一覺，早上可能會有禮物',()=>sckTime()&&idaDone('sleep')&&idaH(WOOL),1],
  ['cannon','大砲',CANNON,'蓋一座大砲','能裝砲彈、炸藥和煙火，也能把自己射出去',()=>idaH(CANNON)||idaH(POWDER)&&idaH(IINGOT,5),1],
  ['grap','鉤爪',GRAP,'用鉤爪爬上高處','射到牆上就會把你拉過去，高的地方不用再搭梯子',()=>idaH(GRAP)||idaH(IINGOT,3)&&idaH(STRING),1],
  ['radio','無線電',RDTX,'讓機關隔空動作','發射器和接收器設成同一個頻道，不用拉電線',()=>idaDone('logic')||idaDone('daysen')||idaH(WIRE,8),1],
  ['brd1','花卉育種',HYB+4,'種出一種新的花','把兩種花種在一起再撒骨粉，說不定會長出新品種',()=>idaH(BONEMEAL)&&[FLOWER_R,FLOWER_Y,FLOWER_B].some(f=>idaH(f)),1],
  ['eco1','生態相機',ECAM,'替動物拍照','做一台生態相機，拍得越好星星越多',()=>idaH(ECAM)||idaH(IINGOT,7)&&idaDay()>1,1],
  ['golf','迷你高爾夫',GHOLE,'蓋一洞高爾夫','放發球台和球洞，中間想擺什麼障礙都可以',()=>idaDay()>2&&idaH(WOOL,2)&&idaH(IINGOT,2),1],
  ['bgm','棋桌',BGTAB,'找村民下棋','黑白棋和四子棋，每天第一次贏有綠寶石',()=>idaH(BGTAB)||idaDay()>1&&idaH(PLANKS,3)&&idaH(PAPER),1],
  ['park','遊樂園',PKW,'蓋一座遊樂園','摩天輪、旋轉木馬、鞦韆，放下底座就整座出現',()=>idaDone('rail')||idaH(IINGOT,8)&&idaH(WOOL),1],
  ['glide','交通：礦車、船、滑翔翼',GLIDER,'從高處滑翔','做一副滑翔翼，從山上跳下去',()=>idaH(GLIDER)||idaH(LEATHER)&&idaH(WOOL,4),1],
  ['balloon','熱氣球',BALLOON,'坐熱氣球','慢慢升到雲的上面',()=>idaH(BALLOON)||idaDone('glide'),1],
  ['sled','雪橇',SLED,'滑雪橇下山','雪地上坐雪橇會越滑越快',()=>idaBio('taiga','mount','icespike'),1],
  ['snowman','戰鬥、盔甲與怪物',SNOWBALL,'堆一個雪人','兩塊雪疊起來，上面放南瓜',()=>idaH(PUMPKIN)&&idaBio('taiga','mount','icespike'),1],
  ['furn','家具',FURN0+1,'布置家裡','沙發、桌子、落地燈和鋼琴都能自己做',()=>idaH(PLANKS,6)&&idaDone('sleep'),1],
  ['cozy1','舒適的家',FIREPL,'蓋一間舒適的房間','有門、有燈、有屋頂，再放幾樣家具，睡醒會有好處',()=>idaDone('furn'),1],
  ['piano','家具',FURN0+5,'彈一首歌','九首曲子，可以跟著落下的音符彈，也能錄自己的',()=>idaDone('furn'),1],
  ['artist','自己畫掛畫',PAINTING,'自己畫一張畫','對著掛畫使用就能打開畫布',()=>idaH(PAINTING)||idaH(WOOL)&&idaH(STICK,8),1],
  ['bp','建築藍圖',BPRINT,'讓藍圖幫你蓋房子','選一棟、放下去，材料夠就會自己蓋好',()=>idaH(BPRINT)||idaH(PAPER,2),1],
  ['mybp','自製藍圖和設計碼',BPRINT,'把自己的房子變成藍圖','掃描蓋好的建築，之後可以一直重蓋',()=>idaDone('bp'),1],
  ['town','自己的村莊',TOWNB,'成立自己的村莊','放下村莊之心，就能邀請村民來住',()=>idaDone('trade')&&idaDone('sleep'),1],
  ['stall','自己的攤位',STALL,'擺一個攤位','把用不到的東西放上去，會有客人來買',()=>idaDone('trade'),1],
  ['quest','村民委託',EMERALD,'接一件村民委託','對著村民使用，看看他需要什麼',()=>idaNear('villager'),2],
  ['wish','許願池',EMERALD,'到井邊許願','把一顆綠寶石丟進村莊的井',()=>idaNear('villager')&&idaH(EMERALD),2],
  ['mate','冒險夥伴',ISWORD,'找個夥伴一起走','村莊裡有時會遇到願意同行的人',()=>idaDone('village')&&idaH(EMERALD,8),1],
  ['bnt1','懸賞令',BOUNTY,'抓一個通緝犯','打開懸賞冊接下一張，跟著線索走',()=>idaDone('armor')&&idaDone('trade'),1],
  ['daily','每日委託',MAP,'做一件今天的委託','畫面左邊那張小卡就是，做完有獎勵',()=>idaDay()>0,1],
  ['xp1','探險羅盤',XCOMP,'跟著探險羅盤走','選一種地點，它會指路給你',()=>idaH(XCOMP)||idaH(EMERALD,4),1],
  ['race1','競速挑戰',RFLAG,'畫一條賽道','拿競速旗邊走邊畫，再挑戰自己的時間',()=>idaDone('village')&&idaH(STICK,2),1],
  ['mapwp','大地圖',MAP,'在地圖上插路標','打開大地圖，點一下想記住的地方',()=>idaDay()>0,1],
  ['magic1','魔法與法杖',WFIRE,'學第一個魔法','挖到魔力水晶就能做法杖',()=>idaAny(WFIRE,WFROST,WBLINK,WHEAL,MANASHARD),1],
  ['realm','魔法秘境',RKEY,'去魔法秘境','用秘境之鑰打開通往另一個世界的路',()=>idaH(RKEY)||idaDone('magic1'),1],
  ['brew','釀造與藥水',BREW,'釀一瓶藥水','做一座釀造台，裝水瓶再放材料',()=>idaH(BREW)||idaDone('nether'),1],
  ['enchant','村莊、經驗與附魔',ENCHANT,'替裝備附魔','等級越高，附魔越強',()=>P.lvl>=5&&(idaH(DIAMOND,2)||idaH(ENCHANT)),1],
  ['tal1','天賦',MTOME,'點一個天賦','選單的「統計」分頁裡可以用等級換天賦',()=>P.lvl>=5,1],
  ['tower','無盡之塔',TKEY,'挑戰無盡之塔','用塔之鑰進去，一層比一層難',()=>idaH(TKEY)||idaDone('trial'),1],
  ['td','防衛核心',TDCORE,'守一場防衛戰','放下防衛核心，在四周蓋塔擋住怪物',()=>idaH(TDCORE)||idaDone('trial')||idaDone('raid'),1],
  ['arn1','首領再戰',CORE,'再打一次首領','打贏過的首領可以重新挑戰，有三種難度',()=>idaDone('boss'),1],
  ['outer','虛空外島',VSHD,'到更遠的虛空','虛空龍倒下後，主島南邊有一座外島之門',()=>idaDone('dragon'),1],
  ['drgride','幼龍',MDEGG,'騎自己的龍','孵化龍蛋，把牠餵大就能騎',()=>idaDone('drake')||idaH(MDEGG),1],
  ['autoc','自動合成機',AUTOC,'讓機器替你合成','自動合成機加漏斗，就是一條生產線',()=>idaDone('hopper'),1],
  ['hopper','漏斗',HOPPER,'讓東西自己進箱子','漏斗放在箱子上面，掉進去的東西會自動收好',()=>idaH(IINGOT,5)&&idaDone('sleep'),1],
  ['depot','倉庫管理台',DEPOT,'把所有箱子放在同一個畫面','倉庫管理台會列出附近箱子裡的全部東西',()=>idaDone('hopper')||idaDone('iron')&&idaDay()>6,1],
  ['harvm','農牧自動化',HARV,'蓋一座自動農場','灑水器讓作物長得快，收割機替你收成',()=>idaDone('bread')&&idaDone('hopper'),1],
  ['drill','鑽地車',DRILL,'開鑽地車挖隧道','燒煤就能一路往前挖，礦也會自動收好',()=>idaH(DRILL)||idaDone('diamond'),1],
  ['sub','海溝、潛水艇與海怪',SUB,'潛到海底','做一艘潛水艇，去看看海溝最深的地方',()=>idaH(SUB)||idaDone('boat')&&idaH(IINGOT,6),1],
  ['fsap','果園',FSAP,'種一棵果樹','桃子、橘子、櫻桃和蘋果都種得出來',()=>idaAny(FSAP,FSAP+1,FSAP+2,FSAP+3),1],
  ['compost','堆肥桶',COMPOSTER,'把雜草變成骨粉','種子、樹葉丟進堆肥桶就行',()=>idaH(SEEDS,12),1],
  ['mus1','展示台',MUSEB,'開一間博物館','把難得的東西捐給展示台收藏',()=>idaH(DIAMOND)&&idaH(GLASS),1],
  ['wishstar','流星',STARD,'對流星許願','抬頭看天空，流星消失前一直看著它',()=>idaNight()&&idaOver()&&!weather,2],
  ['firefly','螢火蟲罐',FJAR,'抓一隻螢火蟲','拿玻璃瓶對著夜裡飛的小光點使用',()=>season===1&&idaNight()&&idaH(BOTTLE),2],
  ['lantern1','天燈',SKYLAN,'放一盞天燈','夜裡點亮它，看它飄上去',()=>idaNight()&&(idaH(SKYLAN)||idaH(PAPER,5)&&idaH(TORCH)),2],
  ['rod','避雷針',LROD,'把閃電引下來','打雷的時候插一根避雷針，站遠一點看',()=>weather===2&&(idaH(CINGOT,3)||idaH(IINGOT,3)||idaH(LROD)),2],
  ['snowfight','打雪仗',SNOWBALL,'和村民打雪仗','冬天的白天，村民會先朝你丟雪球，拿雪球丟回去',()=>season===3&&!idaNight()&&idaNear('villager'),2],
  ['bottle','漂流瓶與時鐘',BOTTLEMSG,'找漂流瓶','沿著海邊走，瓶子裡有信',()=>idaBio('beach'),2],
  ['archae','考古',BRUSH,'用刷子挖寶','沙漠裡有顏色怪怪的沙子，用刷子慢慢刷',()=>idaBio('desert'),2],
  ['treehouse','叢林樹屋',CHEST,'找樹屋','叢林的大樹上有人住過，留下一個寶箱',()=>idaBio('jungle'),2],
  ['hut','女巫小屋',CAUL,'找女巫的小屋','沼澤裡架高的木屋，小心屋主',()=>idaBio('swamp'),2],
  ['camel','駱駝',CACTUS,'騎駱駝','沙漠裡的駱駝不用馴服，直接騎上去',()=>idaNear('camel'),2],
  ['photo','拍照與畫面特效',SPYGLASS,'拍一張風景照','可以換濾鏡，也能把圖存下來',()=>idaDay()>0,1],
  ['coop','和朋友一起玩',BED,'找朋友一起玩','兩台裝置連同一個 Wi-Fi，貼一次連線碼就能進到同一個世界',()=>idaDay()>1,1]];
let idaSeen=[],idaNow=[];
/* 目前可以推薦的，錯過就沒了的排前面，其他打散 */
function idaPool(){const ok=IDEAS.filter(q=>{if(achieved.has(q[0]))return false;try{return q[5]()}catch(e){return false}}).map(q=>[q,q[6]+Math.random()]);return ok.sort((a,b)=>b[1]-a[1]).map(q=>q[0])}
function idaPick(more){let L=idaPool();if(more){const f=L.filter(q=>!idaSeen.includes(q[0]));if(!f.length)idaSeen=[];else L=f}else idaSeen=[];const out=[];
  // 錯過就沒了的最多兩件，三件盡量不同主題
  for(const q of L){if(out.length>=3)break;if(q[6]>1&&out.filter(o=>o[6]>1).length>=2||out.some(o=>o[1]===q[1]))continue;out.push(q)}idaNow=out;idaSeen.push(...out.map(q=>q[0]));return out}
function renderIdeas(more){const box=$('#ideas'),h=$('#ideash');if(!box)return;const on=survival()&&(started||everPlayed);box.hidden=h.hidden=!on;if(!on)return;const L=idaPick(more);
  box.innerHTML=(L.length?`<div class="idg">${L.map(q=>`<button type="button" data-g="${q[1]}"><img src="${iconURL(q[2],48)}" alt=""><span><b>${q[3]}</b><small>${q[4]}</small></span></button>`).join('')}${idaPool().length>3?'<button type="button" class="idm" data-more="1"><b>換一批</b></button>':''}</div>`:'<p class="hint">先跟著畫面左邊的提示走，有新的東西能試時會出現在這裡。</p>')}
/* 翻到指南的某一段 */
function idaOpen(t){const q=$('#gq');if(q&&q.value){q.value='';q.dispatchEvent(new Event('input'))}const d=[...document.querySelectorAll('.guide details')].find(d=>d.querySelector('summary').textContent.trim()===t);if(!d)return false;d.open=true;d.scrollIntoView({block:'center'});d.classList.remove('idf');void d.offsetWidth;d.classList.add('idf');const s=d.querySelector('summary');s.focus&&s.focus({preventScroll:true});return true}
addEventListener('load',()=>{const tb=$('#mtabs');if(tb)tb.after($('#ideash'),$('#ideas'));$('#ideas').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;snd('pop');if(b.dataset.more)renderIdeas(true);else idaOpen(b.dataset.g)});
  const su=setUI;setUI=function(u,...r){const was=ui,v=su(u,...r);if(u==='menu'&&was!=='menu')renderIdeas();return v}});
