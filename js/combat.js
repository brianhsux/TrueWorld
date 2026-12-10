'use strict';
/* ---------- 箭矢 ---------- */
const arrows=[];
const arrowGeo=new THREE.BoxGeometry(.05,.05,.6),arrowMat=new THREE.MeshLambertMaterial({color:0x9a7448});
let bowCool=0;
function shootArrow(from,dir,speed,owner){
  dir=dir.clone().normalize();const m=new THREE.Mesh(arrowGeo,arrowMat);m.position.copy(from);scene.add(m);
  arrows.push({p:from.clone(),v:dir.multiplyScalar(speed),owner,m,stuck:0,age:0});snd('bow')}
function fireBow(){
  if(bowCool>0)return;const s=inv[slot];if(!s||s.id!==BOW)return;
  const ai=inv.findIndex(x=>x&&x.id===ARROW);if(ai<0&&survival()){toast('沒有箭了');return}
  bowCool=.9;camera.getWorldDirection(rdir);
  shootArrow(camera.position.clone().addScaledVector(rdir,.5),rdir,34,'player');arrows[arrows.length-1].pow=1+enchOf(s,'power')*.3;swing();
  if(survival()){inv[ai].n--;if(inv[ai].n<=0)inv[ai]=null;wearTool();refreshHUD()}}
function tickArrows(dt){
  bowCool=Math.max(0,bowCool-dt);
  for(let i=arrows.length-1;i>=0;i--){const a=arrows[i];a.age+=dt;
    if(a.stuck){a.stuck-=dt;
      // 玩家射出的箭插在地上可以撿回來
      if(a.owner==='player'&&survival()&&!dead&&a.p.distanceTo(P.p.clone().setY(P.p.y+.8))<1.4){if(addItem(ARROW,1)<=0){snd('pop');a.stuck=0}}
      if(a.stuck<=0){scene.remove(a.m);arrows.splice(i,1)}continue}
    if(a.age>8){scene.remove(a.m);arrows.splice(i,1);continue}
    a.v.y-=18*dt;const steps=Math.ceil(a.v.length()*dt/.25);let done=false;
    for(let k=0;k<steps&&!done;k++){a.p.addScaledVector(a.v,dt/steps);
      if(SOLID[getBlock(Math.floor(a.p.x),Math.floor(a.p.y),Math.floor(a.p.z))]){if(getBlock(Math.floor(a.p.x),Math.floor(a.p.y),Math.floor(a.p.z))===TARGET)hitTarget(Math.floor(a.p.x),Math.floor(a.p.y),Math.floor(a.p.z),a.p,a.owner);a.stuck=a.owner==='player'?30:6;snd('dig');done=true;break}
      if(a.owner==='player'||a.owner.disp){for(const mb of mobs){if(mb.dead)continue;const hw=mb.D.w/2+.1;
          if(Math.abs(a.p.x-mb.p.x)<hw&&Math.abs(a.p.z-mb.p.z)<hw&&a.p.y>mb.p.y&&a.p.y<mb.p.y+mb.D.h){
            const dmg=Math.max(2,Math.round(a.v.length()/34*7*(a.pow||1)));hurtMob(mb,survival()?dmg:999,{x:a.p.x-a.v.x,z:a.p.z-a.v.z,arrow:true});
            scene.remove(a.m);arrows.splice(i,1);done=true;break}}}
      else if(!dead&&Math.abs(a.p.x-P.p.x)<.4&&Math.abs(a.p.z-P.p.z)<.4&&a.p.y>P.p.y&&a.p.y<P.p.y+1.8){
        if(survival()&&!shieldBlock(a.p.x-a.v.x,a.p.z-a.v.z)){damage(armorHit(a.owner.D.dmg),a.owner.D.why);petsDefend(a.owner);const l=Math.hypot(a.v.x,a.v.z)||1;P.v.x+=a.v.x/l*4;P.v.z+=a.v.z/l*4}
        scene.remove(a.m);arrows.splice(i,1);done=true}}
    if(!done||a.stuck){a.m.position.copy(a.p);if(!a.stuck)a.m.lookAt(a.p.x+a.v.x,a.p.y+a.v.y,a.p.z+a.v.z)}}}
function clearArrows(){for(const a of arrows)scene.remove(a.m);arrows.length=0}

/* ---------- 成就 ---------- */
const ACHV=[
 ['log','砍樹','取得第一塊原木'],['table','開工','做出工作台'],['stonepick','石器時代','做出石鎬'],['furnace','熱起來了','做出熔爐'],
 ['torch','照亮黑暗','做出火把'],['iron','鐵器時代','煉出鐵錠'],['firstkill','第一滴血','打倒一隻怪物'],['archer','神射手','用箭打倒怪物'],
 ['bread','自給自足','做出麵包'],['sleep','一夜好眠','在床上睡到天亮'],['armor','全副武裝','同時穿上四件盔甲'],['deep','深入地底','挖到高度 12 以下'],
 ['gold','金光閃閃','取得金錠'],['diamond','鑽石！','挖到鑽石'],['bow','百步穿楊','做出或撿到弓'],
 ['dungeon','尋寶者','打開地下遺跡的寶箱'],['obsidian','堅不可摧','取得黑曜石'],['lavabucket','熱騰騰','用鐵桶裝岩漿'],
 ['village','有人住在這裡','發現一座村莊'],['trade','討價還價','和村民完成一筆交易'],
 ['fish','釣到了！','用釣竿釣到一條魚'],['enchant','魔法師','替物品附魔'],['level30','老練','等級到達 30'],['rail','搭上礦車','坐上礦車出發'],['tame','最好的朋友','用骨頭馴服一隻狼'],['breed','新生命','餵食讓兩隻動物生下小動物'],['portal','開門','點燃黑曜石傳送門'],['nether','異界旅人','進入異界'],['boat','出航','坐上自己做的船'],['boom','轟！','引爆一個炸藥桶'],['brew','鍊金術士','釀出第一瓶藥水'],['boss','巨像殺手','擊敗異界堡壘的熔岩巨像'],['decor','室內設計師','掛上掛畫或寫一塊告示牌'],['glide','飛上天','展開滑翔翼'],['firework','慶典','放一發煙火'],['treasure','尋寶家','挖出埋藏的寶藏'],['shield','銅牆鐵壁','用盾牌擋下一次攻擊'],['honey','甜蜜收成','從蜂巢裝一瓶蜂蜜'],['geode','晶洞探險','挖到紫水晶簇'],['temple','盜墓者','打開沙漠神殿的寶箱'],['horse','馴馬師','馴服一匹馬'],['irong','鋼鐵守衛','召喚一隻鐵魔像'],['juke','DJ','用唱片機播放一張唱片'],['frame','收藏家','在展示框裡放一件物品'],['snowman','冰雪奇緣','堆一個雪人'],['pearl','瞬間移動','丟傳送珍珠傳送'],['eye','追尋者','丟出暗影之眼'],['vportal','門的另一端','開啟虛空傳送門'],['void','虛空漫步','抵達虛空界'],['dragon','屠龍者','擊敗虛空龍'],['ship','沉船獵人','打開沉船裡的寶箱'],['cake','生日快樂','吃一塊蛋糕'],['cat','貓奴','馴服一隻貓'],['bloodmoon','血月倖存者','撐過血月，一次都沒死'],['vchest','隨身倉庫','打開虛空箱'],['nametag','你叫什麼名字','用命名牌幫生物取名'],['parrot','有話好說','馴服一隻鸚鵡'],['bell','警鐘長鳴','敲響一口鐘'],['beacon','燈塔','站在亮著的信標旁邊'],['compost','化腐朽為神奇','從堆肥桶取出骨粉'],['balloon','乘風而上','坐熱氣球飛到雲層高度'],['anvil','敲敲打打','在鐵砧上修好東西'],['sky','天空之城','打開浮空島上的寶箱'],['firefly','夏夜的光','用玻璃瓶抓到一隻螢火蟲'],['pot','綠手指','在花盆裡種一株植物'],['rod','引雷入地','看著閃電劈在你的避雷針上'],['frog','呱！','看青蛙吃掉一隻小史萊姆'],['ruin','失落的文明','打開海底遺跡的寶箱'],['shroom','蘑菇森林','用骨粉種出一朵巨型蘑菇'],['fox','狡猾的朋友','讓一隻小狐狸信任你'],['best10','博物學家','在圖鑑記錄 10 種生物'],['trident','海神的武器','擲出三叉戟命中生物'],['sand','漫天黃沙','在沙漠遇上沙塵暴'],['camel','沙漠之舟','騎上一頭駱駝'],['wish','許個願吧','把綠寶石丟進村莊的井裡'],['spring','泡湯','在溫泉裡泡一下'],['meteor','天外來客','看到一顆隕石墜落'],['hopper','自動化','用漏斗把東西送進箱子'],['seasons','四季流轉','經歷春夏秋冬四個季節'],['treehouse','樹上人家','打開叢林樹屋裡的寶箱'],['igloo','冰屋密室','找到冰屋地窖的寶箱'],['dolphin','與海豚共游','獲得海豚的恩典'],['outpost','攻下哨塔','打開強盜哨塔頂的寶箱'],['archae','考古學家','用刷子刷出埋在沙裡的東西'],['ink','眼前一黑','被烏賊的墨汁噴到'],['axolotl','水中的治療師','讓美西螈幫你回血'],['wax','保存完好','用蜂蜜替銅塊上蠟'],['candle','燭光晚餐','把四根蠟燭擺在一起'],['sponge','吸水大王','用海綿吸乾一片水'],['piston','推推樂','用活塞推動方塊'],['grind','重新開始','用砂輪磨掉附魔'],['barrel','好好收著','打開一個木桶'],['stand','時裝展示','替盔甲架穿上盔甲'],['shelves','書香滿室','附魔台周圍擺滿 15 個書架'],['goatram','被撞飛了','被山羊撞飛'],['horn','響徹山谷','吹響山羊角'],['recover','失而復得','用回溯指南針找回倒下的地方'],['banner','旗開得勝','替旗幟換上花紋'],['rainbow','雨過天晴','看到雨後的彩虹'],['aurora','極地之光','在雪地的夜空看到極光'],['daysen','日出而作','日光感測器在早上送出訊號'],['bullseye','百步穿楊','用箭射中標靶的正中紅心'],['prick','好痛！','碰到縮成一團的刺蝟'],['caul','打水','從煉藥鍋舀一瓶水'],['volcano','火山目擊者','在火山附近看到它噴發'],['shoo','去去走開','把正在偷吃作物的烏鴉趕走'],['disp','自動防禦','用發射器射出一支箭'],['observer','明察秋毫','觀察者偵測到變化送出訊號'],['bottle','遠方的來信','打開一個漂流瓶'],['isle','菌絲之島','踏上海中央的蘑菇島'],['moosh','蘑菇湯來了','從蘑菇牛身上裝一瓶蘑菇湯'],['sled','雪地飛馳','坐雪橇滑出極快的速度'],['tegg','海灘的禮物','讓海龜在沙灘上下蛋'],['hatch','新生命','看著小海龜破殼而出'],['lighthouse','守燈人','打開燈塔頂樓的箱子'],['kite','乘風而起','讓風箏飛得很高'],['mimic','是陷阱！','遇到假扮成寶箱的寶箱怪'],['ghost','夜不成眠','連續三晚沒睡，引來了幽靈'],['jelly','好痛好痛','被發光的水母螫到'],['crab','橫行霸道','被螃蟹夾了一下'],['claw','長臂猿','吃下蟹螯讓手變長'],['hut','女巫的藥櫃','打開沼澤女巫小屋的箱子'],['penguin','滑冰高手','看企鵝在冰上用肚子滑行'],['windmill','唐吉訶德','走近平原上轉動的風車'],['squirrel','禮尚往來','收到松鼠送的禮物'],['chime','清風徐來','聽見風鈴叮噹作響'],['lizard','金蟬脫殼','看蜥蜴斷尾求生'],['echo','喂～有人嗎','在地底大洞窟聽見自己的回聲'],['statue','古人的遺產','挖出古代石像底下的寶藏'],['snail','慢慢來','在雨天遇見蝸牛'],['raccoon','抓到小偷了','打倒偷食物的浣熊，把東西拿回來'],['quicksand','越陷越深','踩進沙漠的流沙'],['geyser','一飛沖天','被間歇泉衝上天'],['ghostship','飛翔的荷蘭人','追上海上的幽靈船'],['yeti','大腳印','被雪怪的雪球砸中'],['treant','伐木工的報應','打倒憤怒的樹人'],['fountain','許願池','在噴泉旁聽水聲'],['whale','鯨騎士','站在浮上海面的鯨魚背上'],['owl','回頭看我','看貓頭鷹把頭轉到背後盯著你'],['shark','大白鯊','在深海被鯊魚咬了一口'],['octopus','偽裝大師','嚇到躲在海床上的章魚'],['duck','排排站','看小鴨子排成一列跟著媽媽'],['tumble','西部荒野','看見風滾草從身邊滾過'],['tornado','綠野仙蹤','被龍捲風捲上天'],['note','音樂家','彈響音符盒'],['eclipse','天狗食日','親眼看見日全蝕'],['quake','天搖地動','經歷一場地震'],['icecream','透心涼','吃下一支冰淇淋'],['snake','打草驚蛇','被蛇咬了一口'],['dragonfly','靜如止水','讓一隻蜻蜓停在你頭上'],['flamingo','金雞獨立','看見單腳站立的紅鶴'],['peacock','孔雀開屏','讓孔雀為你展開尾羽'],['fireplace','圍爐取暖','在寒冷的夜裡靠著壁爐取暖'],['rudolph','紅鼻子馴鹿','在夜裡看見一隻紅鼻子馴鹿'],['xmas','平安夜','冬夜裡站在村莊的聖誕樹下'],['gift','聖誕快樂','拆開聖誕樹下的禮物'],['ginger','抓到你了','追上並抓住逃跑的薑餅人'],['santa','真的有聖誕老人','收到聖誕老人從天上丟下的禮物'],['snowfight','雪仗冠軍','在雪仗中打中村民五次'],['realxmas','真正的聖誕節','在現實世界的聖誕節當天玩遊戲'],['cocoa','暖呼呼','在寒冷的地方喝一杯熱可可'],['wishstar','對流星許願','在流星消失前看著它許願'],['hummingbird','花蜜時間','拿著花讓蜂鳥飛來吸花蜜'],['seal','海豹鼓掌','拿魚餵海豹'],['bubbles','泡泡派對','用泡泡棒吹出 30 顆泡泡'],['monkey','猴子的禮物','餵猴子吃蘋果'],['plane','長程飛行','讓紙飛機飛超過 30 格'],['chameleon','偽裝大師','看著變色龍變成腳下方塊的顏色'],['sloth','慢活人生','看樹懶打一個大呵欠'],['phoenix','火之鳥','從鳳凰身上得到一根羽毛'],['rebirth','浴火重生','靠鳳凰羽毛逃過一死'],['unicorn','夢幻坐騎','馴服並騎上一匹獨角獸'],['otter','水獺的謝禮','丟魚給水獺換到禮物'],['lantern1','許個願','放飛一盞天燈'],['lantern10','滿天燈火','累計放飛 10 盞天燈'],['hd','高畫質','開啟 HD 材質'],['magic1','初學魔法','第一次用法杖施法'],['magic100','大魔導士','累計施放 100 次法術'],['blink','瞬間移動','用閃現法杖傳送'],['realm','秘境旅人','用秘境之鑰進入魔法秘境'],['fairy','妖精的祝福','讓妖精替你回復法力'],['tome','法力覺醒','讀一本法力之書'],['starfall','星落','用星落法杖召喚流星'],['colossus','碎晶者','擊敗秘境 Boss 水晶巨像'],['spirit','召喚師','召喚一隻光靈'],['arcane','奧術工匠','在奧術祭壇強化法杖'],['arcane3','傳說法杖','把一把法杖強化到 ★3'],['manapot','藍色的藥','喝下一瓶法力藥水'],['grimoire','銘刻','把咒語銘刻進法術書'],['vault','地窖寶藏','打開水晶地窖的寶箱'],['broom','魔女宅急便','騎上飛天掃帚'],['moonplant','月光園丁','種下一株月光花'],['ward','魔法護盾','張開守護護盾'],['stormcall','呼風喚雨','用風暴法杖改變天氣'],['drake','馴龍者','孵化一隻幼龍'],['warden','天空的主人','擊敗天空守衛者'],['alchemy','煉金術士','在煉金台轉化一次材料'],['earth','撼地者','施放大地法杖'],['mfish','秘境釣客','在魔法秘境釣到東西'],['arcruin','失落的魔法','打開古代魔法遺跡的寶箱'],['starup','摘星','使用星辰護符'],['ctree','魔法森林','在秘境以外種出一棵水晶樹'],['react','元素共鳴','觸發一次元素反應'],['questall','大魔導師','走完魔導之路的所有任務'],['recall','歸途','用回城卷軸回到重生點'],['cgolem','水晶守護者','召喚一隻水晶魔像'],['gstew','螢光晚餐','喝下螢光蘑菇湯'],['tide','乘著潮汐','在秘境遇上法力潮汐'],['grav','事件視界','施放重力法杖'],['poly','咕咕咕','把怪物變成小動物'],['poly20','動物園長','變形 20 隻怪物'],['library','書香','走進秘境圖書館'],['rune','踩到了吧','用符文陷阱困住怪物'],['master','法術宗師','把一種法術練到熟練度 Ⅴ'],['lich','長眠吧','擊敗巫妖'],['robe','大法師的衣櫥','穿上整套法師長袍'],['react5','元素大師','觸發全部 5 種元素反應'],['starmax','星辰之子','用星辰護符把法力上限提高 4 次'],['sfish10','星光漁夫','釣到 10 條星光魚'],['pegasus','天馬行空','讓你的坐騎長出翅膀'],['pegasus_hi','直上雲霄','騎著天馬飛到 90 格高'],['earth4','地動山搖','一排岩刺掀飛 4 隻以上的怪物'],['elfvillage','林中精靈','發現一座精靈村落'],['alchdiamond','點金成鑽','用煉金台把金錠變成鑽石'],['drake2','巨龍之友','把龍養成成年龍'],['storm3','雷霆萬鈞','一道落雷擊中 3 隻以上的怪物'],['waystone','啟程','啟動一顆傳送石'],['waystone4','四通八達','啟動 4 顆傳送石'],['ward50','堅不可摧','護盾累計吸收 50 點傷害'],['skycity_in','雲端之上','登上秘境天空城'],['skycity','天空寶藏','打開天空城的寶箱'],['grimall','魔導全書','法術書收錄全部 10 種咒語'],['invis','無影無蹤','喝下隱身藥水'],['mage_kill','魔法戰鬥','用法術打倒一隻生物'],['scare','守田人','立起一個稻草人'],['deer','躡手躡腳','蹲著靠近一隻鹿而不嚇跑牠'],['bestall','萬物圖鑑','記錄圖鑑裡的所有生物'],['party','派對時間','看鸚鵡跟著音樂跳舞'],['quest','好鄰居','完成一個村民委託'],['quest10','村莊英雄','完成十個村民委託']];
const achieved=new Set();
function achieve(k){if(achieved.has(k)||!survival())return;achieved.add(k);const a=ACHV.find(a=>a[0]===k);if(!a)return;
  toast('🏆 達成成就：'+a[1],true);snd('craft');setTimeout(()=>snd('pop'),150);dirtySave=true;renderAchv()}
function renderAchv(){$('#achv').innerHTML=ACHV.map(a=>`<div class="${achieved.has(a[0])?'ok':''}" title="${a[2]}"><b>${a[1]}</b>　<small>${a[2]}</small></div>`).join('');$('#achvn').textContent=`${achieved.size}/${ACHV.length}`}
let achvT=0;
function tickAchv(dt){achvT-=dt;if(achvT>0||!survival())return;achvT=1;
  const has=id=>inv.some(s=>s&&s.id===id)||held&&held.id===id;
  if(has(LOG))achieve('log');if(has(CRAFT))achieve('table');if(has(258))achieve('stonepick');if(has(FURNACE))achieve('furnace');
  if(has(TORCH))achieve('torch');if(has(IINGOT))achieve('iron');if(has(GINGOT))achieve('gold');if(has(DIAMOND))achieve('diamond');if(has(BREAD))achieve('bread');if(has(BOW))achieve('bow');if(has(OBSIDIAN))achieve('obsidian');if(has(LBUCKET))achieve('lavabucket');
  if(armor.every(Boolean))achieve('armor');if(P.lvl>=30)achieve('level30');if(P.p.y<12)achieve('deep')}
renderAchv();
