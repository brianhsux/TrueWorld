'use strict';
/* 核心：DOM 小工具、方塊與物品登記、亂數與雜訊 */
const $=s=>document.querySelector(s);
addEventListener('error',e=>{
  const st=$('#status');if(st)st.textContent='發生錯誤：'+(e.message||e.type)+(e.filename?`（${e.filename.split('/').pop()}:${e.lineno}）`:'');
  const m=$('#menu');if(m)m.hidden=false});
if(!window.THREE){$('#status').textContent='無法載入 3D 引擎，請重新整理頁面。';throw new Error('no three')}

/* H 是一般世界的高度；真實比例的畫中世界一根柱子最高到 HX，每個區塊各自記高度（ch.H） */
const HX=640,CS=16,H=96,SEA=28,CSCS=CS*CS,VOL=CSCS*H,DAY=480;
const K=(x,z)=>x+','+z;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;

/* ---------- 方塊 ---------- */
const AIR=0,GRASS=1,DIRT=2,STONE=3,SAND=4,WATER=5,LOG=6,LEAVES=7,PLANKS=8,GLASS=9,SNOW=10,BRICK=11,COBBLE=12,BEDROCK=13,COAL=14,GOLD=15,CACTUS=16,PINE=17,CRAFT=18,IRON=19,FURNACE=20,FURNACE_LIT=21,TORCH=22,WOOL=23,CHEST=24,BED=25,SAPLING=26,TALLGRASS=27,FARMLAND=28,WHEAT0=29,WHEAT3=32,DOOR=33,DOOR_TOP=34,LADDER=35,DIAORE=36,LAVA=37,OBSIDIAN=38,MOSSY=39,SPAWNER=40,EMORE=41,ENCHANT=42,FLOWER_R=43,FLOWER_Y=44,FLOWER_B=45,CANE=46,PUMPKIN=47,JACKO=48,MUSH_R=49,MUSH_B=50,ICE=51,RWOOL=52,YWOOL=53,BWOOL=54,GWOOL=55,KWOOL=56,RAIL=57,PRAIL=58,PORTAL=59,GLOW=60,QORE=61,QBRICK=62,ASH=63,SALTORE=64,TNT=65,SLAB_P=66,SLAB_C=67,SLAB_S=68,STAIR_P=69,STAIR_C=70,FENCE=71,FGATE=72,CHORE=73,WIRE=74,WIRE_ON=75,LEVER=76,BUTTON=77,PLATE=78,LAMP=79,LAMP_ON=80,BREW=81,MELON=82,LILY=83,PINKLEAF=84,SLIMEBLK=85,BEENEST=86,CALCITE=87,AMETHYST=88,AMCLUSTER=89,CAMPFIRE=90,SANDSTONE=91,CSAND=92,IRONBLK=93,JUKEBOX=94,CARROT0=95,POTATO0=99,SBRICK=103,EFRAME=104,EFRAME_F=105,VPORTAL=106,PALE=107,DEGG=108,CAKE=109,RSAND=110,TERRA=111,VCHEST=115,LANTERN=116,CHAIN=117,CORAL=118,CFAN=121,COBWEB=124,BELL=125,BEACON=126,COMPOSTER=127,BAMBOO=128,ANVIL=129,PICE=130,FJAR=131,VINE=132,FPOT=133,DRIPU=134,DRIPD=135,DSTONE=136,SCAFF=137,LROD=138,PRISM=139,SEALAN=140,MCAP_R=141,MCAP_B=142,MSTEM=143,BUSH=144,BUSH_R=145,GEOTH=146,METEOR=147,HOPPER=148,SNOWB=149,SUSSAND=150,MOSS=151,GLOWVINE=152,CUORE=153,CU0=154,CU1=155,CU2=156,CU3=157,KELP=158,CANDLE=159,TRAPD=163,CARPET=164,SPONGE=170,WSPONGE=171,PISTON=172,PHEAD=173,GRIND=174,BARREL=175,BOOKSH=176,DAYSEN=177,TARGET=178,CAUL=179,DISP=180,OBSV=181,MYCEL=182,TEGG=183,CHIME=184,QSAND=185,GEYSER=186,FOUNTAIN=187,NOTE=188,SGLASS=189,NEON=194,FIREPL=199,ICELAMP=200,MGRASS=201,MLOG=202,MLEAVES=203,MCRYST=204,ARCANE=205,MOON0=206,MOON1=207,MOON2=208,WAYST=209,ALCH=210,SPIKE=211,MSAPL=212,GSHROOM=213,RUNE_F=214,RUNE_I=215,RUNE_L=216,MLAMP=217,AGLASS=218,MBRICK=219,MWELL=220,TOMATO0=221,CORN0=225,COOKPOT=229;
const BL=[];
// hard：徒手基準硬度（秒數約為 hard×1.5）；tool：適用工具；need：需要對應工具才會掉落；tier：最低工具等級（0 木、1 石、2 鐵）
function defB(id,name,faces,o){BL[id]=Object.assign({id,name,faces,transp:0,solid:1,hard:1,tool:null,need:0,tier:0},o||{})}
defB(AIR,'空氣',null,{transp:1,solid:0,hard:-1});
defB(GRASS,'草地',[0,1,2],{hard:.6,tool:'shovel'});
defB(DIRT,'泥土',[2,2,2],{hard:.5,tool:'shovel'});
defB(STONE,'石頭',[3,3,3],{hard:1.5,tool:'pick',need:1});
defB(SAND,'沙子',[4,4,4],{hard:.5,tool:'shovel'});
defB(WATER,'水',[5,5,5],{transp:1,solid:0,hard:-1});
defB(LOG,'原木',[7,6,7],{hard:2,tool:'axe'});
defB(LEAVES,'樹葉',[8,8,8],{transp:1,hard:.2});
defB(PLANKS,'木板',[9,9,9],{hard:2,tool:'axe'});
defB(GLASS,'玻璃',[10,10,10],{transp:1,hard:.3});
defB(SNOW,'雪塊',[11,12,2],{hard:.2,tool:'shovel'});
defB(BRICK,'紅磚',[13,13,13],{hard:2,tool:'pick',need:1});
defB(COBBLE,'鵝卵石',[14,14,14],{hard:2,tool:'pick',need:1});
defB(BEDROCK,'基岩',[15,15,15],{hard:-1});
defB(COAL,'煤礦',[16,16,16],{hard:3,tool:'pick',need:1});
defB(GOLD,'金礦',[17,17,17],{hard:3,tool:'pick',need:1,tier:2});
defB(CACTUS,'仙人掌',[19,18,19],{hard:.4});
defB(PINE,'松葉',[20,20,20],{transp:1,hard:.2});
defB(CRAFT,'工作台',[21,22,9],{hard:2.5,tool:'axe'});
defB(IRON,'鐵礦',[23,23,23],{hard:3,tool:'pick',need:1,tier:1});
defB(FURNACE,'熔爐',[26,25,26],{hard:3.5,tool:'pick',need:1,front:24});
defB(FURNACE_LIT,'熔爐（燃燒中）',[26,25,26],{hard:3.5,tool:'pick',need:1,front:27,light:13,drop:FURNACE,hidden:1});
defB(TORCH,'火把',[28,28,28],{transp:1,solid:0,hard:0,light:14,shape:'torch'});
defB(WOOL,'羊毛',[29,29,29],{hard:.8});
defB(CHEST,'箱子',[31,30,31],{hard:2.5,tool:'axe',front:32});
defB(BED,'床',[33,34,9],{transp:1,hard:.2,shape:'slab',h:.56});
defB(SAPLING,'樹苗',[35,35,35],{transp:1,solid:0,hard:0,shape:'cross'});
defB(TALLGRASS,'草叢',[36,36,36],{transp:1,solid:0,hard:0,shape:'cross'});
defB(FARMLAND,'耕地',[37,2,2],{transp:1,hard:.6,tool:'shovel',shape:'slab',h:.94});
defB(DOOR,'木門',[42,42,42],{transp:1,solid:0,hard:1.5,tool:'axe',shape:'door'});
defB(DOOR_TOP,'木門（上）',[43,43,43],{transp:1,solid:0,hard:1.5,tool:'axe',shape:'door',hidden:1});
defB(LADDER,'梯子',[44,44,44],{transp:1,solid:0,hard:.4,tool:'axe',shape:'ladder'});
defB(DIAORE,'鑽石礦',[45,45,45],{hard:3,tool:'pick',need:1,tier:2});
defB(LAVA,'岩漿',[46,46,46],{transp:1,solid:0,hard:-1,light:14,hidden:1});
defB(OBSIDIAN,'黑曜石',[47,47,47],{hard:15,tool:'pick',need:1,tier:3});
defB(MOSSY,'青苔石',[48,48,48],{hard:2,tool:'pick',need:1});
defB(SPAWNER,'怪物生成籠',[49,49,49],{transp:1,hard:5,tool:'pick',need:1,hidden:1});
defB(EMORE,'綠寶石礦',[50,50,50],{hard:3,tool:'pick',need:1,tier:2});
defB(ENCHANT,'附魔台',[51,52,47],{transp:1,hard:5,tool:'pick',need:1,shape:'slab',h:.75});
defB(FLOWER_R,'紅花',[53,53,53],{transp:1,solid:0,hard:0,shape:'cross'});
defB(FLOWER_Y,'黃花',[54,54,54],{transp:1,solid:0,hard:0,shape:'cross'});
defB(FLOWER_B,'藍花',[55,55,55],{transp:1,solid:0,hard:0,shape:'cross'});
defB(CANE,'甘蔗',[56,56,56],{transp:1,solid:0,hard:0,shape:'cross'});
defB(PUMPKIN,'南瓜',[57,58,57],{hard:1,tool:'axe',front:59});
defB(JACKO,'南瓜燈',[57,58,57],{hard:1,tool:'axe',front:60,light:14});
defB(MUSH_R,'紅蘑菇',[61,61,61],{transp:1,solid:0,hard:0,shape:'cross'});
defB(MUSH_B,'棕蘑菇',[62,62,62],{transp:1,solid:0,hard:0,shape:'cross'});
defB(ICE,'冰',[63,63,63],{transp:1,hard:.5,tool:'pick'});
[['紅',64],['黃',65],['藍',66],['綠',67],['黑',68]].forEach(([n,t],k)=>defB(RWOOL+k,n+'色羊毛',[t,t,t],{hard:.8}));
defB(RAIL,'鐵軌',[69,69,69],{transp:1,solid:0,hard:.7,tool:'pick',shape:'rail'});
defB(PRAIL,'加速鐵軌',[70,70,70],{transp:1,solid:0,hard:.7,tool:'pick',shape:'rail'});
defB(PORTAL,'傳送門',[72,72,72],{transp:1,solid:0,hard:-1,light:11,shape:'portal',hidden:1});
defB(GLOW,'螢石',[73,73,73],{hard:.4,light:14});
defB(QORE,'赤晶礦',[74,74,74],{hard:2,tool:'pick',need:1});
defB(QBRICK,'赤晶磚',[75,75,75],{hard:2,tool:'pick',need:1});
defB(ASH,'灰燼岩',[76,76,76],{hard:.5,tool:'pick',need:1});
defB(SALTORE,'硝石礦',[77,77,77],{hard:1.8,tool:'pick',need:1});
defB(TNT,'炸藥桶',[78,79,78],{hard:0});
defB(SLAB_P,'木台階',BL[PLANKS].faces,{transp:1,hard:1,tool:'axe',shape:'slab',h:.5});
defB(SLAB_C,'鵝卵石台階',BL[COBBLE].faces,{transp:1,hard:2,tool:'pick',need:1,shape:'slab',h:.5});
defB(SLAB_S,'石台階',BL[STONE].faces,{transp:1,hard:2,tool:'pick',need:1,shape:'slab',h:.5});
defB(STAIR_P,'木階梯',BL[PLANKS].faces,{transp:1,hard:1,tool:'axe',shape:'stair'});
defB(STAIR_C,'鵝卵石階梯',BL[COBBLE].faces,{transp:1,hard:2,tool:'pick',need:1,shape:'stair'});
defB(FENCE,'柵欄',BL[PLANKS].faces,{transp:1,hard:1,tool:'axe',shape:'fence'});
defB(FGATE,'柵欄門',BL[PLANKS].faces,{transp:1,hard:1,tool:'axe',shape:'gate'});
defB(CHORE,'電石礦',[85,85,85],{hard:3,tool:'pick',need:1,tier:2});
defB(WIRE,'電石粉',[80,80,80],{transp:1,solid:0,hard:0,shape:'wire'});
defB(WIRE_ON,'電石粉（通電）',[81,81,81],{transp:1,solid:0,hard:0,shape:'wire',hidden:1,light:5});
defB(LEVER,'拉桿',[84,84,84],{transp:1,solid:0,hard:.4,shape:'lever'});
defB(BUTTON,'按鈕',BL[STONE].faces,{transp:1,solid:0,hard:.4,shape:'button'});
defB(PLATE,'壓力板',BL[STONE].faces,{transp:1,solid:0,hard:.4,shape:'plate'});
defB(LAMP,'電石燈',[82,82,82],{hard:.4});
defB(BREW,'釀造台',[86,87,87],{transp:1,hard:1.5,tool:'pick',shape:'slab',h:.875});
defB(MELON,'西瓜',[88,89,88],{hard:1,tool:'axe'});
defB(LILY,'睡蓮',[90,90,90],{transp:1,hard:0,shape:'slab',h:.04});
defB(PINKLEAF,'櫻花葉',[91,91,91],{transp:1,hard:.2});
defB(CALCITE,'方解石',[96,96,96],{hard:1,tool:'pick',need:1});
defB(AMETHYST,'紫水晶塊',[97,97,97],{hard:1.5,tool:'pick',need:1});
defB(AMCLUSTER,'紫水晶簇',[98,98,98],{transp:1,solid:0,hard:.3,shape:'cross',light:10});
for(let s=0;s<4;s++){const st=['幼苗','生長中','快熟了','成熟'][s];defB(CARROT0+s,'胡蘿蔔（'+st+'）',[105+s,105+s,105+s],{transp:1,solid:0,hard:0,shape:'cross',hidden:1});defB(POTATO0+s,'馬鈴薯（'+st+'）',[109+s,109+s,109+s],{transp:1,solid:0,hard:0,shape:'cross',hidden:1})}
for(let k=0;k<3;k++){defB(CORAL+k,['粉紅珊瑚塊','黃珊瑚塊','紫珊瑚塊'][k],[135+k,135+k,135+k],{hard:1.5,tool:'pick'});
  defB(CFAN+k,['粉紅珊瑚','黃珊瑚','紫珊瑚'][k],[138+k,138+k,138+k],{transp:1,solid:0,hard:0,shape:'cross'})}
[['白',29],['紅',64],['黃',65],['藍',66],['綠',67],['黑',68]].forEach(([n,t],k)=>defB(CARPET+k,n+'色地毯',[t,t,t],{transp:1,hard:.1,shape:'carpet'}));
[['紅',209],['黃',210],['藍',211],['綠',212],['黑',213]].forEach(([n,t],k)=>defB(SGLASS+k,n+'色玻璃',[t,t,t],{transp:1,hard:.3}));[['紅',214],['黃',215],['藍',216],['綠',217],['紫',218]].forEach(([n,t],k)=>defB(NEON+k,n+'色霓虹燈',[t,t,t],{hard:.3,light:15}));defB(ICELAMP,'冰燈',[220,220,220],{hard:.5,light:14});defB(FIREPL,'壁爐',[13,13,13],{hard:2,tool:'pick',front:219,light:13});defB(NOTE,'音符盒',[208,208,208],{hard:.8,tool:'axe'});defB(FOUNTAIN,'噴泉',[206,207,207],{hard:1.5,tool:'pick'});defB(GEYSER,"間歇泉眼",[205,156,156],{hard:3,tool:'pick',drop:COBBLE});defB(QSAND,'流沙',[204,204,204],{solid:0,hard:.5,tool:'shovel',drop:SAND});defB(CHIME,'風鈴',[203,203,203],{transp:1,solid:0,hard:.5,shape:'chime'});defB(TEGG,'海龜蛋',[202,202,202],{transp:1,solid:0,hard:.3,shape:'tegg'});defB(MYCEL,'菌絲土',[200,201,BL[DIRT].faces[2]],{hard:.6,tool:'shovel',drop:DIRT});defB(OBSV,'觀察者',[199,199,199],{hard:3,tool:'pick',front:198});defB(DISP,'發射器',[BL[COBBLE].faces[0],BL[COBBLE].faces[0],BL[COBBLE].faces[0]],{hard:3.5,tool:'pick',front:197});defB(CAUL,'煉藥鍋',[196,196,196],{transp:1,hard:2,tool:'pick',shape:'caul'});defB(TARGET,'標靶',[195,194,195],{hard:.6,tool:'axe'});defB(DAYSEN,'日光感測器',[193,BL[PLANKS].faces[0],BL[PLANKS].faces[0]],{transp:1,hard:1,tool:'axe',shape:'dsen'});defB(BOOKSH,'書架',[BL[PLANKS].faces[0],192,BL[PLANKS].faces[0]],{hard:1.5,tool:'axe'});
defB(MGRASS,'紫晶草',[221,222,2],{hard:.6,tool:'shovel',drop:DIRT});defB(MLOG,'銀光原木',[224,223,224],{hard:2,tool:'axe'});defB(MLEAVES,'水晶樹葉',[225,225,225],{transp:1,hard:.2,light:7});defB(MCRYST,'魔力水晶礦',[226,226,226],{hard:2.5,tool:'pick',need:1,light:10});defB(ARCANE,'奧術祭壇',[227,228,97],{hard:3,tool:'pick',light:9,h:.75});defB(MOON0,'月光花苗',[229,229,229],{transp:1,solid:0,hard:0,shape:'cross',hidden:1});defB(MOON1,'月光花苞',[230,230,230],{transp:1,solid:0,hard:0,shape:'cross',hidden:1});defB(MOON2,'月光花',[231,231,231],{transp:1,solid:0,hard:0,shape:'cross',light:8,hidden:1});defB(WAYST,'傳送石',[232,233,97],{hard:3,tool:'pick',light:7});defB(ALCH,'煉金台',[234,235,9],{hard:2.5,tool:'pick',light:4});defB(SPIKE,'岩刺',[236,236,236],{hard:.3,hidden:1});defB(MWELL,'魔力泉',[245,246,244],{hard:2,tool:'pick',light:11});defB(MLAMP,'水晶燈',[242,242,242],{hard:.5,light:15});defB(AGLASS,'奧術玻璃',[243,243,243],{transp:1,hard:.3,light:3});defB(MBRICK,'月光石磚',[244,244,244],{hard:1.5,tool:'pick',need:1});defB(RUNE_F,'火焰符文',[239,239,239],{transp:1,solid:0,hard:.3,shape:'carpet',light:5});defB(RUNE_I,'冰霜符文',[240,240,240],{transp:1,solid:0,hard:.3,shape:'carpet',light:5});defB(RUNE_L,'雷電符文',[241,241,241],{transp:1,solid:0,hard:.3,shape:'carpet',light:5});defB(GSHROOM,'螢光蘑菇',[238,238,238],{transp:1,solid:0,hard:0,shape:'cross',light:9});defB(MSAPL,'水晶樹苗',[237,237,237],{transp:1,solid:0,hard:0,shape:'cross',light:4});
for(let s=0;s<4;s++){const st=['幼苗','生長中','快熟了','成熟'][s];defB(TOMATO0+s,'番茄（'+st+'）',[247+s,247+s,247+s],{transp:1,solid:0,hard:0,shape:'cross',hidden:1});defB(CORN0+s,'玉米（'+st+'）',[251+s,251+s,251+s],{transp:1,solid:0,hard:0,shape:'cross',hidden:1})}
const TRIAL=230,NYLIUM=231,RSTEM=232,RWART=233,SOULS=234,BASALT=235,RFUNG=236,BFIRE=237,SPRINK=238,HARV=239,TROUGH=240,VORE=241,VBRICK=242,VBLOOM=243,ECHOB=244,EBUD=245,TOWNB=246,MUSEB=247,AUTOC=248,FRU=249,STALL=253,DEPOT=254;
defB(NYLIUM,'緋紅菌岩',[256,257,76],{hard:.6,tool:'pick',need:1});defB(RSTEM,'緋紅菌柄',[259,258,259],{hard:2,tool:'axe'});defB(RWART,'緋紅菌冠',[260,260,260],{hard:.5,tool:'axe'});
defB(SOULS,'靈魂砂',[261,261,261],{hard:.5,tool:'shovel'});defB(BASALT,'玄武岩',[263,262,263],{hard:1.4,tool:'pick',need:1});
defB(RFUNG,'緋紅菇',[264,264,264],{transp:1,solid:0,hard:0,shape:'cross'});defB(BFIRE,'靈魂火',[265,265,265],{transp:1,solid:0,hard:0,shape:'cross',light:11,hidden:1});
defB(TRIAL,'試煉籠',[49,49,49],{transp:1,hard:-1,light:10,hidden:1});
defB(COOKPOT,'料理鍋',[255,255,255],{transp:1,hard:2,tool:'pick',shape:'caul',light:6});
defB(BARREL,'木桶',[191,190,191],{hard:2.5,tool:'axe'});
defB(GRIND,'砂輪',[188,189,188],{transp:1,hard:2,tool:'pick',shape:'grind'});
defB(PISTON,'活塞',[186,186,186],{hard:1.5,tool:'pick',front:187});defB(PHEAD,'活塞頭',[187,187,187],{transp:1,hard:1.5,tool:'pick',shape:'phead',hidden:1});
defB(SPONGE,'海綿',[184,184,184],{hard:.6});defB(WSPONGE,'濕海綿',[185,185,185],{hard:.6});
defB(TRAPD,'活板門',[183,183,183],{transp:1,hard:1.5,tool:'axe',shape:'trap'});
for(let k=0;k<4;k++)defB(CANDLE+k,k?'蠟燭（'+(k+1)+' 根）':'蠟燭',[181,181,181],{transp:1,solid:0,hard:.1,shape:'candle',light:5+k*3,hidden:k?1:0});
defB(KELP,'海帶',[180,180,180],{transp:1,solid:0,hard:0,shape:'cross'});
defB(CUORE,'銅礦',[175,175,175],{hard:3,tool:'pick',need:1,tier:1});
defB(CU0,'銅塊',[176,176,176],{hard:4,tool:'pick',need:1,tier:1});defB(CU1,'微氧化的銅塊',[177,177,177],{hard:4,tool:'pick',need:1,tier:1});defB(CU2,'氧化的銅塊',[178,178,178],{hard:4,tool:'pick',need:1,tier:1});defB(CU3,'銅綠塊',[179,179,179],{hard:4,tool:'pick',need:1,tier:1});
defB(MOSS,'青苔塊',[173,173,173],{hard:.4,tool:'shovel'});
defB(GLOWVINE,'螢光莓藤',[174,174,174],{transp:1,solid:0,hard:0,shape:'cross',light:12});
defB(SUSSAND,'可疑的沙子',[172,172,172],{hard:.5,tool:'shovel'});
defB(SNOWB,'雪磚',[11,11,11],{hard:.3,tool:'shovel'});
defB(VORE,'星界礦',[271,271,271],{hard:3,tool:'pick',need:3,light:6});defB(VBRICK,'虛空磚',[272,272,272],{hard:3,tool:'pick',need:1});defB(VBLOOM,'幽光花',[273,273,273],{transp:1,solid:0,hard:0,shape:'cross',light:9});
defB(ECHOB,'回響石',[274,274,274],{hard:.9,tool:'hoe'});defB(EBUD,'回響花',[275,275,275],{transp:1,solid:0,hard:0,shape:'cross',light:6});
['蘋果','桃子','橘子','櫻桃'].forEach((n,k)=>defB(FRU+k,'樹上的'+n,[282+k,282+k,282+k],{transp:1,solid:0,hard:0,shape:'cross',hidden:1}));defB(DEPOT,'倉庫管理台',[288,289,9],{hard:1.5,tool:'axe'});defB(STALL,'攤位',[287,286,9],{hard:1.5,tool:'axe'});defB(AUTOC,'自動合成機',[281,280,281],{hard:2,tool:'pick'});defB(MUSEB,'展示台',[279,278,9],{hard:1.5,tool:'axe'});defB(TOWNB,'村莊之心',[276,277,9],{hard:1.5,tool:'axe',light:8});defB(SPRINK,'灑水器',[266,267,266],{transp:1,hard:2,tool:'pick',shape:'slab',h:.5});defB(HARV,'自動收割機',[268,269,268],{hard:2,tool:'pick'});defB(TROUGH,'飼料槽',[270,9,9],{transp:1,hard:1,tool:'axe',shape:'slab',h:.5});
defB(HOPPER,'漏斗',[170,171,170],{transp:1,hard:2,tool:'pick',shape:'hopper'});
defB(METEOR,'隕鐵',[169,169,169],{hard:4,tool:'pick',need:1,tier:2,light:4});
defB(GEOTH,'地熱石',[168,168,168],{hard:2,tool:'pick',need:1,light:7});
defB(BUSH,'甜莓叢',[166,166,166],{transp:1,solid:0,hard:0,shape:'cross'});
defB(BUSH_R,'甜莓叢（成熟）',[167,167,167],{transp:1,solid:0,hard:0,shape:'cross'});
defB(MCAP_R,'紅蘑菇傘',[162,162,162],{hard:.3,tool:'axe'});
defB(MCAP_B,'棕蘑菇傘',[163,163,163],{hard:.3,tool:'axe'});
defB(MSTEM,'蘑菇柄',[164,165,164],{hard:.3,tool:'axe'});
defB(PRISM,'海晶石',[160,160,160],{hard:2,tool:'pick',need:1});
defB(SEALAN,'海燈',[161,161,161],{hard:.6,light:15});
defB(LROD,'避雷針',[159,159,159],{transp:1,hard:1.5,tool:'pick',shape:'rod'});
defB(SCAFF,'鷹架',[158,158,158],{transp:1,solid:0,hard:0,shape:'scaff'});
defB(DSTONE,'滴水石',[156,156,156],{hard:1.5,tool:'pick',need:1});
defB(DRIPU,'石筍',[157,157,157],{transp:1,hard:1,tool:'pick',shape:'drip'});
defB(DRIPD,'鐘乳石',[157,157,157],{transp:1,hard:1,tool:'pick',shape:'drip'});
defB(FPOT,'花盆',[155,155,155],{transp:1,hard:.3,shape:'pot'});
defB(VINE,'藤蔓',[154,154,154],{transp:1,solid:0,hard:.2,tool:'axe',shape:'vine'});
defB(FJAR,'螢火蟲罐',[153,152,153],{transp:1,hard:.3,light:11,shape:'jar'});
defB(PICE,'浮冰',[151,151,151],{hard:.8,tool:'pick'});
defB(ANVIL,'鐵砧',[150,150,150],{transp:1,hard:5,tool:'pick',need:1,shape:'anvil'});
defB(BAMBOO,'竹子',[149,148,149],{transp:1,hard:.6,tool:'axe',shape:'pole'});
defB(COMPOSTER,'堆肥桶',[146,146,9],{transp:1,hard:1,tool:'axe',shape:'compost'});
defB(BEACON,'信標',[144,144,145],{transp:1,hard:3,tool:'pick',light:15});
defB(BELL,'鐘',[143,142,143],{transp:1,hard:3,tool:'pick',shape:'bell'});
defB(COBWEB,'蜘蛛網',[141,141,141],{transp:1,solid:0,hard:2,shape:'cross'});
defB(LANTERN,'燈籠',[133,132,133],{transp:1,hard:1,tool:'pick',light:15,shape:'lantern'});
defB(CHAIN,'鎖鏈',[134,134,134],{transp:1,solid:0,hard:1,tool:'pick',shape:'cross'});
defB(VCHEST,'虛空箱',[129,130,129],{hard:6,tool:'pick',need:1,front:131,light:6});
defB(RSAND,'紅沙',[124,124,124],{hard:.5,tool:'shovel'});
for(let k=0;k<4;k++)defB(TERRA+k,['橙陶土','白陶土','紅陶土','褐陶土'][k],[125+k,125+k,125+k],{hard:1.25,tool:'pick',need:1});
defB(CAKE,'蛋糕',[121,122,123],{transp:1,hard:.5,shape:'slab',h:.5});
defB(DEGG,'虛空龍蛋',[120,120,120],{hard:3,light:5});
defB(PALE,'蒼白石',[119,119,119],{hard:2.2,tool:'pick',need:1});
defB(SBRICK,'石磚',[113,113,113],{hard:1.5,tool:'pick',need:1});
defB(EFRAME,'虛空傳送門框',[114,115,116],{hard:-1});
defB(EFRAME_F,'虛空傳送門框（有眼睛）',[117,115,116],{hard:-1,light:4,drop:EFRAME});
defB(VPORTAL,'虛空傳送門',[118,118,118],{transp:1,solid:0,hard:-1,light:12,hidden:1});
defB(JUKEBOX,'唱片機',[103,104,104],{hard:2,tool:'axe'});
defB(IRONBLK,'鐵塊',[102,102,102],{hard:5,tool:'pick',need:2});
defB(SANDSTONE,'砂岩',[99,100,99],{hard:1,tool:'pick',need:1});
defB(CSAND,'雕紋砂岩',[99,101,99],{hard:1,tool:'pick',need:1});
defB(CAMPFIRE,'營火',[7,6,7],{transp:1,hard:1.2,tool:'axe',shape:'camp',light:14});
defB(BEENEST,'蜂巢',[93,94,93],{hard:.8,tool:'axe',front:95});
defB(SLIMEBLK,'黏液方塊',[92,92,92],{transp:1,hard:0});
defB(LAMP_ON,'電石燈（亮）',[83,83,83],{hard:.4,light:15,hidden:1});
for(let s=0;s<4;s++)defB(WHEAT0+s,'小麥（'+['幼苗','生長中','快熟了','成熟'][s]+'）',[38+s,38+s,38+s],{transp:1,solid:0,hard:0,shape:'cross',hidden:1});
/* 建材：從 1024 開始編號（256～1023 是物品） */
const BXST=1024,BXSL=1056,BXWA=1088,BXPN=1104,BXCO=1120,BXCN=['白','淺灰','灰','黑','紅','橘','黃','綠','淺藍','藍','紫','粉紅','棕'];
BXCN.forEach((n,k)=>defB(BXCO+k,n+'色彩磚',[290+k,290+k,290+k],{hard:1.4,tool:'pick',need:1}));
const BXM={st:[STONE,SBRICK,BRICK,SANDSTONE,QBRICK,MBRICK,PRISM,BASALT,SNOWB,VBRICK,BXCO],sl:[SBRICK,BRICK,SANDSTONE,QBRICK,MBRICK,PRISM,BASALT,SNOWB,VBRICK,BXCO],wa:[COBBLE,SBRICK,BRICK,SANDSTONE,MOSSY,QBRICK,VBRICK]};
{const o=(m,x)=>{const d=BL[m];return Object.assign({transp:1,hard:Math.max(1,d.hard),tool:d.tool,need:d.need,tier:d.tier},x)},nm=m=>BL[m].name.replace(/彩磚$/,'彩磚');
BXM.st.forEach((m,k)=>defB(BXST+k,nm(m)+'階梯',BL[m].faces,o(m,{shape:'stair'})));BXM.sl.forEach((m,k)=>defB(BXSL+k,nm(m)+'台階',BL[m].faces,o(m,{shape:'slab',h:.5})));BXM.wa.forEach((m,k)=>defB(BXWA+k,nm(m)+'矮牆',BL[m].faces,o(m,{shape:'wall'})))}
defB(BXPN,'玻璃片',[10,10,10],{transp:1,hard:.3,shape:'pane'});defB(BXPN+1,'鐵欄杆',[303,303,303],{transp:1,hard:3,tool:'pick',need:1,shape:'pane'});
/* 樹種：每種八個編號（原木、木板、階梯、台階、柵欄、柵欄門，留兩個空位） */
const BXWD=1136,BXWN=['白樺木','松木','櫻花木','叢林木','楓木'],BXWB=[1136,1144,1152,1160,1184],MAPLE=1184,WOODOF={};
BXWN.forEach((n,k)=>{const i=BXWB[k],t=k<4?304+k*3:334,o={transp:1,hard:1,tool:'axe'};defB(i,n+'原木',[t+1,t,t+1],{hard:2,tool:'axe'});defB(i+1,n+'木板',[t+2,t+2,t+2],{...BL[PLANKS],id:i+1,name:n+'木板',faces:[t+2,t+2,t+2]});
  defB(i+2,n+'階梯',[t+2,t+2,t+2],{...o,shape:'stair'});defB(i+3,n+'台階',[t+2,t+2,t+2],{...o,shape:'slab',h:.5});defB(i+4,n+'柵欄',[t+2,t+2,t+2],{...o,shape:'fence'});defB(i+5,n+'柵欄門',[t+2,t+2,t+2],{...o,shape:'gate'});WOODOF[i]=LOG;WOODOF[i+1]=PLANKS});
/* 需要「原木」或「木板」的地方，任何樹種都算數 */
const asId=(have,want)=>have===want||WOODOF[have]===want&&want!==undefined,isLog=b=>b===LOG||WOODOF[b]===LOG;
/* 各地形長哪種樹；草原有一部分是白樺 */
const treeLog=(bio,x,z)=>bio==='taiga'?BXWD+8:bio==='cherry'?BXWD+16:bio==='jungle'?BXWD+24:bio==='plains'&&hash(x,51,z)<.28?BXWD:LOG;
/* 電路元件：中繼器、反相器、偵測鐵軌 */
const GTR=1168,GTN=1169,DRAIL=1170;
defB(GTR,'中繼器',[320,320,320],{transp:1,solid:0,hard:.3,shape:'logic'});defB(GTN,'反相器',[321,321,321],{transp:1,solid:0,hard:.3,shape:'logic'});
defB(DRAIL,'偵測鐵軌',[319,319,319],{transp:1,solid:0,hard:.7,tool:'pick',shape:'rail'});
/* 遊樂設施：中央的底座，整座設施由 js/park.js 畫出來 */
const PKW=1171,PKC=1172,PKS=1173,isPark=b=>b>=PKW&&b<=PKS;
[['摩天輪',2],['旋轉木馬',2],['鞦韆',1]].forEach(([n,h],k)=>defB(PKW+k,n,[323+k,323+k,323+k],{transp:1,solid:0,hard:h,tool:'axe',shape:'park'}));
/* 輸送帶（meta 0–3 是前進方向：北東南西）與升降台 */
const BELT=1174,LIFT=1175;defB(BELT,'輸送帶',[328,327,327],{transp:1,hard:.8,tool:'pick',shape:'belt'});defB(LIFT,'升降台',[329,330,330],{hard:1.2,tool:'pick',light:7});
const BGTAB=1176;defB(BGTAB,'棋桌',[333,332,9],{transp:1,hard:1,tool:'axe',shape:'bgtab'}); // 棋桌
/* 楓葉三色與花海的花 */
const MPL=1192,WFL=1195,WFLN=['薰衣草','粉紅鬱金香','橘色鬱金香','雛菊','向日葵','鈴蘭'];['紅','橘','金'].forEach((n,k)=>defB(MPL+k,n+'楓葉',[337+k,337+k,337+k],{transp:1,hard:.2}));
WFLN.forEach((n,k)=>defB(WFL+k,n,[340+k,340+k,340+k],{transp:1,solid:0,hard:0,shape:'cross'}));const isMapleLeaf=b=>b>=MPL&&b<MPL+3,isWFlower=b=>b>=WFL&&b<WFL+6||isHyb(b);
/* 育種才有的花 */
const HYB=1204,HYBN=['金盞花','紫羅蘭','夜色鬱金香','雙色鬱金香','藍玫瑰','火焰向日葵','星夜蘭','彩虹玫瑰'],isHyb=b=>b>=HYB&&b<HYB+8;HYBN.forEach((n,k)=>defB(HYB+k,n,[352+k,352+k,352+k],{transp:1,solid:0,hard:0,shape:'cross',...(k>5?{light:k===6?9:7}:{})}));
/* 迷你高爾夫 */
const GHOLE=1201,GTEE=1202,GTURF=1203;defB(GHOLE,'球洞',[346,347,2],{transp:1,hard:.6,shape:'ghole'});defB(GTEE,'發球台',[348,347,2],{hard:.6});defB(GTURF,'人工草皮',[349,347,2],{hard:.5});
const RDTX=1212,RDRX=1213;defB(RDTX,'無線發射器',[360,362,362],{transp:1,hard:.5,tool:'pick',shape:'radio'});defB(RDRX,'無線接收器',[361,362,362],{transp:1,hard:.5,tool:'pick',shape:'radio'});
const CANNON=1214;defB(CANNON,'大砲',[380,381,9],{transp:1,hard:1.6,tool:'pick',shape:'cannon'});
const GIFTB=1215,STOCK=1216,STOCKF=1217;defB(GIFTB,'禮物盒',[385,364,364],{transp:1,hard:.2,shape:'gift'});defB(STOCK,'聖誕襪',[383,383,383],{transp:1,solid:0,hard:.2,shape:'ladder'});defB(STOCKF,'裝了禮物的聖誕襪',[384,384,384],{transp:1,solid:0,hard:.2,shape:'ladder'});
const STARPJ=1218;defB(STARPJ,'星象儀',[386,386,386],{transp:1,hard:.6,tool:'pick',shape:'starpj'});
const KEYPAD=1219,COUNTR=1220;defB(KEYPAD,'密碼盤',[388,388,388],{transp:1,solid:0,hard:.5,tool:'pick',shape:'keypad'});defB(COUNTR,'計數器',[389,362,362],{transp:1,hard:.5,tool:'pick',shape:'count'});
const PINSET=1221;defB(PINSET,'球瓶機',[390,390,390],{transp:1,hard:1,tool:'axe',shape:'pinset'});
const FWBOX=1222;defB(FWBOX,'煙火筒',[392,392,392],{transp:1,hard:.6,tool:'axe',shape:'fwbox'});
const WWHEEL=1223;defB(WWHEEL,'水車',[393,393,393],{transp:1,hard:1,tool:'axe',shape:'wheel'});const WMILL=1224;defB(WMILL,'風力機',[394,394,394],{transp:1,hard:1,tool:'axe',shape:'wmill'});const MILLB=1225;defB(MILLB,'電動石磨',[395,395,395],{transp:1,hard:1.5,tool:'pick',shape:'mill'});
const ROAD=1226,ROADL=1227,ROADX=1229;defB(ROAD,'柏油路',[396,396,396],{hard:1.2,tool:'pick',need:1});defB(ROADL,'分隔線',[397,396,396],{hard:1.2,tool:'pick',need:1});defB(ROADL+1,'分隔線（橫）',[398,396,396],{hard:1.2,tool:'pick',need:1,hidden:1});defB(ROADX,'斑馬線',[399,396,396],{hard:1.2,tool:'pick',need:1});defB(ROADX+1,'斑馬線（橫）',[400,396,396],{hard:1.2,tool:'pick',need:1,hidden:1});
const ARCAB=1231;defB(ARCAB,'遊戲機台',[401,401,401],{transp:1,hard:1,tool:'axe',light:7,shape:'arcab'});
const GASHA=1232;defB(GASHA,'扭蛋機',[403,403,403],{transp:1,hard:1,tool:'pick',shape:'gasha'});const DOLL=1233;defB(DOLL,'玩偶',[405,405,405],{transp:1,hard:.3,shape:'doll'});
const SOCG=1234;defB(SOCG,'足球門',[406,406,406],{transp:1,solid:0,hard:.6,tool:'axe',shape:'socg'});
const PZOVEN=1235;defB(PZOVEN,'石窯',[409,407,407],{transp:1,hard:1.6,tool:'pick',light:8,shape:'pzoven'});
const LPOST=1236;defB(LPOST,'路燈柱',[410,410,410],{transp:1,hard:.8,tool:'pick',shape:'lpost'});const LHEAD=1237;defB(LHEAD,'路燈',[410,410,410],{transp:1,hard:.8,tool:'pick',shape:'lhead'});defB(LHEAD+1,'路燈',[410,410,410],{transp:1,hard:.8,tool:'pick',light:15,shape:'lhead'});
const DSIGN=1239;defB(DSIGN,'餐廳招牌',[413,413,413],{transp:1,hard:.8,tool:'axe',shape:'dsign'});const DTAB=1240;defB(DTAB,'餐桌',[414,414,9],{transp:1,hard:.8,tool:'axe',shape:'dtab'});
const HOOP=1241;defB(HOOP,'籃球架',[415,415,415],{transp:1,solid:0,hard:.8,tool:'axe',shape:'hoop'});
const AUCT=1242;defB(AUCT,'拍賣台',[416,416,9],{transp:1,hard:1,tool:'axe',shape:'auct'});
const WSLD=1243;defB(WSLD,'滑水道',[423,420,420],{transp:1,hard:.6,tool:'pick',shape:'wsl'});
const LPAD=1244;defB(LPAD,'著陸墊',[424,424,424],{transp:1,solid:1,hard:.3,shape:'lpad'});
const TENT=1245;defB(TENT,'帳篷',[425,422,422],{transp:1,solid:0,hard:.4,shape:'tent'});
const VNET=1246;defB(VNET,'沙灘排球網',[426,373,373],{transp:1,solid:0,hard:.5,tool:'axe',shape:'vnet'});
const NMSB=1247,NMSR=1248;defB(NMSB,'射氣球攤',[427,9,9],{transp:1,solid:0,hard:.6,tool:'axe',shape:'nmst'});defB(NMSR,'套圈圈攤',[428,9,9],{transp:1,solid:0,hard:.6,tool:'axe',shape:'nmst'});
const NMSF=1249;defB(NMSF,'撈金魚攤',[429,9,9],{transp:1,solid:0,hard:.6,tool:'axe',shape:'nmst'});
const NMSC=1250;defB(NMSC,'夜市小吃攤',[430,9,9],{transp:1,solid:0,hard:.6,tool:'axe',shape:'nmst'});
const HURD=1251,HJUD=1252;defB(HURD,'跳欄',[431,373,373],{transp:1,solid:0,hard:.5,tool:'axe',shape:'hurd'});defB(HJUD,'馬術裁判旗',[432,373,373],{transp:1,solid:0,hard:.5,tool:'axe',shape:'hjud'});
const GBHS=1253;defB(GBHS,'薑餅屋',[434,373,373],{transp:1,solid:0,hard:.4,shape:'gbh'});
const PSTG=1254;defB(PSTG,'寵物選美台',[435,9,9],{transp:1,solid:0,hard:.6,tool:'axe',shape:'pstg'});
const KLNW=1255,VASE=1256;defB(KLNW,'轆轤',[437,9,9],{transp:1,hard:.8,tool:'axe',shape:'klnw'});defB(VASE,'陶器',[438,125,125],{transp:1,solid:0,hard:.2,shape:'vase'});
const ZPST=1257;defB(ZPST,'滑索柱',[439,9,9],{transp:1,solid:0,hard:.7,tool:'axe',shape:'zpst'});
const BNCE=1258;defB(BNCE,'彈跳床',[440,441,441],{transp:1,hard:.5,shape:'bnce'});
const DMNO=1259;defB(DMNO,'骨牌',[442,9,9],{transp:1,solid:0,hard:.1,shape:'dmno'});
const TCAP=1260;defB(TCAP,'時光膠囊',[443,362,362],{transp:1,hard:.6,tool:'pickaxe',shape:'tcap'});
const LOOM=1261,WRUG=1262;defB(LOOM,'織布機',[444,9,9],{transp:1,hard:.8,tool:'axe',shape:'loom'});defB(WRUG,'花地毯',[445,445,445],{transp:1,hard:.1,shape:'wrug'});
const BRZ0=1263,BRZ1=1264;defB(BRZ0,'火盆',[449,446,446],{transp:1,hard:1.2,tool:'pick',shape:'brz'});defB(BRZ1,'點燃的火盆',[449,446,446],{transp:1,hard:1.2,tool:'pick',shape:'brz',light:14,drop:BRZ0,hidden:1});
const QZST=1265,QZCR=1266,QZLA=1267;defB(QZST,'羽蛇石雕',[451,450,451],{hard:1.6,tool:'pick',need:1});defB(QZCR,'鬆動的石板',[452,452,452],{hard:.6,tool:'pick'});defB(QZLA,'翠玉燈',[453,453,453],{hard:.6,light:14});
const EIFF=1268,ESV=1269;defB(EIFF,'鐵塔鋼架',[454,454,454],{transp:1,hard:1.2,tool:'pick'});['迷你艾菲爾鐵塔','迷你大笨鐘','迷你比薩斜塔','俄羅斯娃娃'].forEach((n,k)=>defB(ESV+k,n,[455+k,455+k,455+k],{transp:1,solid:0,hard:.1,shape:'cross'}));
const FERN=1273,TARB=1274,AMBO=1275,AMBL=1276,BONEB=1277,DNEGG=1278;defB(FERN,'蕨類',[459,459,459],{transp:1,solid:0,hard:0,shape:'cross'});defB(TARB,'瀝青',[460,460,460],{solid:0,hard:.8,tool:'shovel'});defB(AMBO,'琥珀礦',[461,461,461],{hard:2.5,tool:'pick',need:1});defB(AMBL,'琥珀塊',[462,462,462],{hard:1,tool:'pick',light:10});defB(BONEB,'化石骨塊',[464,463,464],{hard:1.4,tool:'pick',need:1});defB(DNEGG,'恐龍蛋',[465,465,465],{transp:1,solid:0,hard:.3,shape:'cross'});
const MDUST=1279,MROCK=1280,HEL3=1281,SPWALL=1282,SOLAR=1283,OXYG=1284,SPLAMP=1285;defB(MDUST,'月塵',[466,466,466],{hard:.5,tool:'shovel'});defB(MROCK,'月岩',[467,467,467],{hard:1.4,tool:'pick',need:1});defB(HEL3,'月光礦',[468,468,468],{hard:2.4,tool:'pick',need:1,light:6});defB(SPWALL,'太空艙壁',[469,469,469],{hard:1.8,tool:'pick',need:1});defB(SOLAR,'太陽能板',[470,469,469],{hard:1,tool:'pick'});defB(OXYG,'氧氣機',[469,471,469],{hard:1.5,tool:'pick',light:7});defB(SPLAMP,'太空燈',[472,472,472],{hard:.6,tool:'pick',light:14});
const LEGOB=1286,CHEESEB=1290;['紅色','黃色','藍色','綠色'].forEach((n,k)=>defB(LEGOB+k,n+'積木',[473+k,473+k,473+k],{hard:.6,tool:'pick'}));defB(CHEESEB,'起司塊',[477,477,477],{hard:.5});
const ICING=1291,BISC=1294,CHOCO=1295,CHOCM=1296,CCANE=1297,JELLY=1298,COTC=1301,MMLW=1303,GUMD=1304;['草莓奶油霜','薄荷奶油霜','香草奶油霜'].forEach((n,k)=>defB(ICING+k,n,[478+k,478+k,481],{hard:.4,tool:'shovel'}));defB(BISC,'餅乾磚',[481,481,481],{hard:.7,tool:'pick'});defB(CHOCO,'巧克力磚',[482,482,482],{hard:.7,tool:'pick'});defB(CHOCM,'巧克力醬',[483,483,483],{solid:0,hard:.6,tool:'shovel'});defB(CCANE,'拐杖糖柱',[484,484,484],{hard:.6,tool:'axe'});['草莓果凍','青蘋果果凍','葡萄果凍'].forEach((n,k)=>defB(JELLY+k,n,[485+k,485+k,485+k],{hard:.3}));defB(COTC,'粉紅棉花糖團',[488,488,488],{hard:.2});defB(COTC+1,'藍色棉花糖團',[489,489,489],{hard:.2});defB(MMLW,'棉花糖磚',[490,490,490],{hard:.3});defB(GUMD,'紅軟糖',[491,491,491],{transp:1,solid:0,hard:0,shape:'cross'});defB(GUMD+1,'綠軟糖',[492,492,492],{transp:1,solid:0,hard:0,shape:'cross'});
const TGLS=1306,TWLAN=1307,TTIL=1308;defB(TGLS,'玻璃帷幕',[493,493,493],{hard:.8,tool:'pick'});defB(TWLAN,'紅燈籠',[495,494,495],{hard:.3,light:15});defB(TTIL,'花磚',[496,496,496],{hard:1,tool:'pick'});
const SPKW=1309,LITW=1310,DGRS=1311,CORNW=1312;defB(SPKW,'老舊木板',[497,497,497],{hard:1.2,tool:'axe'});defB(LITW,'亮著的窗戶',[498,498,498],{hard:.5,light:12});defB(DGRS,'枯草地',[499,500,2],{hard:.6,tool:'shovel'});defB(CORNW,'玉米稈',[501,501,501],{hard:.5,tool:'axe'});
const COPG=1313,ROSES=1314;defB(COPG,'銅綠',[502,502,502],{hard:1.4,tool:'pick',need:1});defB(ROSES,'玫瑰岩',[503,503,503],{hard:1.3,tool:'pick',need:1});
const NEOB=1315,NCWN=1319,GLIFT=1320,NCPL=1321;['粉紅','青藍','金黃','螢綠'].forEach((n,k)=>defB(NEOB+k,n+'霓虹燈',[504+k,504+k,504+k],{hard:.4,light:10}));defB(NCWN,'夜城窗戶',[510,508,510],{hard:.6});defB(GLIFT,'反重力光柱',[509,509,509],{transp:1,solid:0,hard:.3,light:8,shape:'cross'});defB(NCPL,'合金地板',[510,510,510],{hard:1.4,tool:'pick',need:1});
const TATAM=1322,SHOJI=1323,KWARA=1324,CHOJI=1325,GOLDL=1326,HAYR=1327;defB(TATAM,'榻榻米',[511,512,512],{hard:.4});defB(SHOJI,'紙門',[513,513,513],{hard:.3,tool:'axe'});defB(KWARA,'黑瓦',[514,514,514],{hard:1.2,tool:'pick',need:1});defB(CHOJI,'白紙燈籠',[516,515,516],{hard:.3,light:14});defB(GOLDL,'金箔牆',[517,517,517],{hard:1.2,tool:'pick',need:1});defB(HAYR,'茅草屋頂',[518,518,518],{hard:.4});
const NB=1536,TRANSP=new Uint8Array(NB),SOLID=new Uint8Array(NB),AOQ=new Uint8Array(NB),LIGHT=new Uint8Array(NB),BH=new Float32Array(NB).fill(1);
for(let b=0;b<NB;b++){const d=BL[b];if(!d){if(b<256)SOLID[b]=1;continue}TRANSP[b]=d.transp;SOLID[b]=d.solid;AOQ[b]=d.solid&&b!==GLASS&&!d.shape?1:0;LIGHT[b]=d.light||0;BH[b]=d.h||1}
AOQ[SPAWNER]=0;AOQ[ICE]=0;
const FACES=BL.map(d=>d&&d.faces);

/* ---------- 物品（256 以上） ---------- */
const SUGAR=330,PIE=331,DYE=332,STEW=337,CART=340,BOAT=343,BONE=341,FIRE=355,SALTP=358,POWDER=359,BONEMEAL=360,BOTTLE=361,COMPASS=378,MAP=379,SHIELD=380,HONEY=381,SHARD=382,SPYGLASS=383,DISC0=384,FRAME=387,SNOWBALL=388,CARROT=389,POTATO=390,BPOTATO=391,PEARL=392,SEYE=393,TIDE=394,EGG=395,MILK=396,NAMETAG=397,BALLOON=398,SCUTE=399,TSHELL=400,BERRY=401,TRIDENT=402,BRUSH=403,SHERD=404,INK=405,GBERRY=406,CINGOT=407,VENISON=408,VENISON_C=409,DKELP=410,STAND=411,BOOKI=412,GHORN=413,RCOMPASS=414,BANNER=415,SCARE=421,BOTTLEMSG=422,CLOCK=423,SLED=424,KITE=425,CLAW=426,ICECREAM=427,GINGER=428,COCOA=429,DISCX=430,BWAND=431,PLANE=432,PFEATHER=433,SKYLAN=434,WFIRE=435,WFROST=436,WBLINK=437,WHEAL=438,MANASHARD=439,RKEY=440,MTOME=441,WSTAR=442,SUMCRYST=443,WARCH=444,WSPIRIT=445,PO_MANA=446,PO_SLOW=447,PO_ARC=448,PO_INVIS=449,GRIM=450,BROOM=451,MSEED=452,MPETAL=453,WWARD=454,WSTORM=455,MDEGG=456,WEARTH=457,PWING=458,SFISH=459,SFISH_C=460,STARD=461,STAMU=462,RSCROLL=463,GSTEW=464,WGRAV=465,WPOLY=466,LPHYL=467,MROBE=468,WTIME=472,FBOTTLE=473,WVINE=474,WGUST=475,WDRAIN=476,WMIASMA=477,TOMATO=478,CORN=479,D_EGG=480,D_CORN=481,D_SKEWER=482,D_STEW=483,D_SEA=484,D_HONEY=485,D_TART=486,D_LAVA=487,D_FEAST=488,F_CARP=489,F_BASS=490,F_SALMON=491,F_CLOWN=492,F_PUFF=493,F_TUNA=494,F_SQUIRE=495,F_CAT=496,F_PIR=497,F_KOI=498,F_MOON=499,F_EEL=500,F_BLIND=501,F_GOLD=502,RAIDS=503,POUCH=504,TCORE=505,MACE=506,WINDB=507,WHISTLE=508,BARD=509,SBAG=510,D_CRIM=511,FURN0=512,TKEY=519,BPRINT=520,XCOMP=521,SCYTHE=522,VSHD=523,VFRI=524,VWING=525,VBLADE=526,VPICK=527,SARM=528,ESHARD=532,EHORN=533,SUB=534,KHEART=535,SPEAR=536,DAGGER=538,HAMMER=540,XBOW=542,RFLAG=543,PMASK=544,FSAP=545,PEACH=549,ORANGE=550,CHERRY=551,D_SALAD=552,D_CPIE=553,D_OJ=554,DIARY=555,REDENV=556,NIANGAO=557,ZONGZI=558,MOONCAKE=559,TANGYUAN=560,DRILL=561,BOUNTY=562,EDWAND=563,TDCORE=564,LOCO=565,WAGON=566,GLIDER=376,ROCKET=377,MELONS=374,SLIMEBALL=375,PAPER=371,SIGN=372,PAINTING=373,CORE=369,CSWORD=370,WBOTTLE=362,PO_HEAL=363,PO_SPEED=364,PO_FIRE=365,PO_JUMP=366,PO_NIGHT=367,PO_BREATH=368,GLOWDUST=356,QUARTZ=357,FEATHER=342,CHICKEN=344,CHICKEN_C=345,BEEF=346,STEAK=347,LEATHER=348,LARMOR=350;
const STICK=256,COALI=269,IINGOT=270,GINGOT=271,APPLE=272,CHARCOAL=273,PORK=274,PORK_C=275,MUTTON=276,MUTTON_C=277,ROTTEN=278,STRING=279,SEEDS=280,WHEATI=281,BREAD=282,HOE=283;
const IT=[];
function defI(id,name,o){IT[id]=Object.assign({id,name,stack:64},o||{})}
defI(STICK,'木棍',{art:'stick'});
const TMAT=[['木',2,60,[160,120,66]],['石',4,132,[140,140,146]],['鐵',6,250,[226,226,232]]];
const TTYPE=[['pick','鎬',257],['axe','斧',260],['shovel','鏟',263],['sword','劍',266]];
for(const[type,tn,base]of TTYPE)for(let t=0;t<3;t++)
  defI(base+t,TMAT[t][0]+tn,{stack:1,art:type,col:TMAT[t][3],tool:{type,tier:t,speed:TMAT[t][1]},dur:TMAT[t][2],dmg:type==='sword'?4+t*1.5:type==='axe'?3+t:2+t*.5});
const WPICK=257,SPICK=258,IPICK=259,WAXE=260,SAXE=261,IAXE=262,WSHOV=263,SSHOV=264,ISHOV=265,WSWORD=266,SSWORD=267,ISWORD=268;
defI(COALI,'煤炭',{art:'lump',col:[46,46,52]});
defI(IINGOT,'鐵錠',{art:'ingot',col:[222,222,228]});
defI(GINGOT,'金錠',{art:'ingot',col:[250,206,70]});
defI(APPLE,'蘋果',{art:'apple',food:4,sat:2.4});
defI(CHARCOAL,'木炭',{art:'lump',col:[70,54,44]});
defI(PORK,'生豬肉',{art:'meat',col:[236,140,140],food:3,sat:1.8});
defI(PORK_C,'烤豬排',{art:'meat',col:[196,120,62],food:8,sat:12.8});
defI(MUTTON,'生羊肉',{art:'meat',col:[214,80,80],food:2,sat:1.2});
defI(MUTTON_C,'烤羊肉',{art:'meat',col:[168,96,52],food:6,sat:9.6});
defI(ROTTEN,'腐肉',{art:'meat',col:[132,120,70],food:4,sat:.8,sick:1});
defI(STRING,'線',{art:'string'});
defI(SEEDS,'小麥種子',{art:'seeds'});
defI(WHEATI,'小麥',{art:'wheat'});
defI(BREAD,'麵包',{art:'bread',food:5,sat:6});
for(let t=0;t<3;t++)defI(HOE+t,TMAT[t][0]+'鋤',{stack:1,art:'hoe',col:TMAT[t][3],tool:{type:'hoe',tier:t,speed:1},dur:TMAT[t][2],dmg:1});
/* 盔甲：鐵、金各四件 */
const ARMOR=290,ARMOR_SLOTS=['頭盔','胸甲','護腿','靴子'];
[['鐵',[226,226,232],[2,6,5,2],165],['金',[250,206,70],[2,5,3,1],77]].forEach(([mn,col,pts,dur],m)=>
  ARMOR_SLOTS.forEach((sn,k)=>defI(ARMOR+m*4+k,mn+sn,{stack:1,art:['helm','chest','legs','boots'][k],col,armor:{slot:k,pts:pts[k]},dur:Math.round(dur*[.7,1,.95,.85][k])})));
const BOW=300,ARROW=301,BUCKET=302,WBUCKET=303,DIAMOND=304,LBUCKET=305,EMERALD=306,FROD=307,FISH=308,FISH_C=309,DTOOL=310,DARMOR=320;
defI(BUCKET,'鐵桶',{art:'bucket',stack:16});
defI(WBUCKET,'水桶',{art:'wbucket',stack:1});
defI(LBUCKET,'岩漿桶',{art:'lbucket',stack:1});
defI(DIAMOND,'鑽石',{art:'gem',col:[110,230,230]});
defI(EMERALD,'綠寶石',{art:'gem',col:[60,210,100]});
defI(FROD,'釣竿',{stack:1,art:'rod',dur:64});
defI(FISH,'生魚',{art:'fish',col:[120,160,190],food:2,sat:.4});
defI(FISH_C,'烤魚',{art:'fish',col:[206,146,82],food:5,sat:6});
['pick','axe','shovel','sword','hoe'].forEach((type,k)=>defI(DTOOL+k,'鑽石'+['鎬','斧','鏟','劍','鋤'][k],{stack:1,art:type,col:[110,230,230],tool:{type,tier:3,speed:8},dur:780,dmg:[5,6,3.5,8.5,1][k]}));
ARMOR_SLOTS.forEach((sn,k)=>defI(DARMOR+k,'鑽石'+sn,{stack:1,art:['helm','chest','legs','boots'][k],col:[110,230,230],armor:{slot:k,pts:[3,8,6,3][k]},dur:[360,520,490,420][k]}));
defI(SUGAR,'糖',{art:'sugar'});
defI(PIE,'南瓜派',{art:'pie',food:8,sat:4.8});
defI(STEW,'蘑菇湯',{art:'stew',stack:1,food:6,sat:7.2});
[['紅',[200,40,40]],['黃',[240,210,50]],['藍',[50,80,200]],['綠',[70,140,40]],['黑',[30,30,34]]].forEach(([n,col],k)=>defI(DYE+k,n+'色染料',{art:'dye',col}));
defI(CART,'礦車',{art:'cart',stack:1});
defI(BOAT,'船',{art:'boat',stack:1});
defI(BONE,'骨頭',{art:'bone'});
defI(FIRE,'打火器',{art:'flint',stack:1,dur:64});
defI(GLOWDUST,'螢石粉',{art:'dust',col:[250,214,110]});
defI(QUARTZ,'赤晶',{art:'gem',col:[230,90,80]});
defI(SALTP,'硝石',{art:'dust',col:[236,236,226]});
defI(POWDER,'火藥',{art:'dust',col:[90,90,92]});
defI(BONEMEAL,'骨粉',{art:'dust',col:[245,245,235]});
defI(CORE,'熔核',{art:'gem',col:[255,120,30]});
defI(CSWORD,'熔核劍',{stack:1,art:'sword',col:[255,110,40],tool:{type:'sword',tier:3,speed:8},dur:2000,dmg:11,flame:1});
defI(PAPER,'紙',{art:'paper'});
defI(SIGN,'告示牌',{art:'sign',stack:16});
defI(PAINTING,'掛畫',{art:'painting',stack:16});
defI(MELONS,'西瓜片',{art:'melon',food:2,sat:1.2});
defI(SLIMEBALL,'黏液球',{art:'dust',col:[110,220,100]});
defI(GLIDER,'滑翔翼',{stack:1,art:'glider',armor:{slot:1,pts:0},dur:300});
defI(ROCKET,'煙火',{art:'rocket'});
['晨光','洞穴','慶典'].forEach((n,k)=>defI(DISC0+k,'唱片：'+n,{art:'disc',col:[[240,200,60],[90,170,230],[230,80,110]][k],stack:1}));
defI(CARROT,'胡蘿蔔',{art:'carrot',food:3,sat:3.6});
defI(POTATO,'馬鈴薯',{art:'potato',food:1,sat:.6});
[[F_CARP,'鯽魚',[150,150,120]],[F_BASS,'鱸魚',[110,140,90],[60,80,50],'line'],[F_SALMON,'鮭魚',[230,130,110],[150,150,160],'back'],[F_CLOWN,'小丑魚',[245,130,40],[250,250,250],'band'],[F_PUFF,'河豚',[230,210,130],[120,100,50],'dot'],[F_TUNA,'鮪魚',[70,90,140],[210,215,225],'belly'],[F_SQUIRE,'鬼頭刀',[70,190,120],[240,220,80],'belly'],[F_CAT,'鯰魚',[100,90,80],[180,170,150],'belly'],[F_PIR,'食人魚',[90,100,110],[220,60,50],'belly'],[F_KOI,'錦鯉',[250,245,240],[230,70,40],'dot'],[F_MOON,'月光魚',[170,190,250],[240,250,255],'line'],[F_EEL,'電鰻',[60,70,110],[250,240,90],'line'],[F_BLIND,'洞穴盲魚',[240,215,215]],[F_GOLD,'黃金鯉',[255,205,60],[255,245,190],'back']].forEach(([id,n,col,c2,pat])=>defI(id,n,{art:'fish',col,c2,pat,food:2,sat:.4}));
defI(WHISTLE,'馬哨',{art:'whistle',stack:1});defI(BARD,'馬鎧',{art:'bard',stack:1});defI(SBAG,'鞍袋',{art:'sbag',stack:1});
['椅子','沙發','桌子','落地燈','盆栽','鋼琴','水族箱'].forEach((n,k)=>defI(FURN0+k,n,{art:'furn',k,stack:16}));
defI(VSHD,'星界碎片',{art:'vshd'});defI(VFRI,'幽光果',{art:'vfri',food:4,sat:3});defI(VWING,'星之翼',{stack:1,art:'vwing',armor:{slot:1,pts:5},dur:900});defI(VBLADE,'星界劍',{stack:1,art:'sword',col:[186,164,255],tool:{type:'sword',tier:3,speed:8},dur:1600,dmg:11});defI(VPICK,'星界鎬',{stack:1,art:'pick',col:[186,164,255],tool:{type:'pick',tier:3,speed:12},dur:1600,dmg:6});ARMOR_SLOTS.forEach((sn,k)=>defI(SARM+k,'星界'+sn,{stack:1,art:['helm','chest','legs','boots'][k],col:[176,150,255],armor:{slot:k,pts:[4,8,7,4][k]},dur:[620,880,820,720][k]}));defI(SUB,'潛水艇',{art:'sub',stack:1});defI(KHEART,'海怪之心',{art:'kheart',stack:1});[['鐵',[226,226,232],2,1],['鑽石',[110,230,225],3,1.35]].forEach(([n,col,tier,k],i)=>{defI(SPEAR+i,n+'長槍',{stack:1,art:'spear',col,tool:{type:'sword',tier,speed:1},dur:Math.round(300*k*k*k),dmg:[5.5,7.5][i]});defI(DAGGER+i,n+'匕首',{stack:1,art:'dagger',col,tool:{type:'sword',tier,speed:1},dur:Math.round(320*k*k*k),dmg:[3,4.2][i]});defI(HAMMER+i,n+'戰鎚',{stack:1,art:'hammer',col,tool:{type:'sword',tier,speed:1},dur:Math.round(300*k*k*k),dmg:[8.5,11.5][i]})});defI(XBOW,'十字弩',{stack:1,art:'xbow',dur:320,dmg:1});
['蘋果','桃','橘子','櫻桃'].forEach((n,k)=>defI(FSAP+k,n+'樹苗',{art:'fsap',col:[[214,48,40],[255,160,130],[250,150,30],[210,20,60]][k]}));defI(PEACH,'桃子',{art:'peach',food:4,sat:3});defI(ORANGE,'橘子',{art:'orange',food:3,sat:3});defI(CHERRY,'櫻桃',{art:'cherry',food:2,sat:2});defI(BOUNTY,'懸賞冊',{art:'bounty',stack:1});defI(DRILL,'鑽地車',{art:'drill',stack:1});defI(REDENV,'紅包',{art:'redenv',stack:16});[[NIANGAO,'年糕','niangao',6,7],[ZONGZI,'粽子','zongzi',8,8],[MOONCAKE,'月餅','mooncake',6,7],[TANGYUAN,'湯圓','bowl',6,7,[250,246,240]]].forEach(([id,n,art,food,sat,col])=>defI(id,n,{art,food,sat,col,stack:16}));defI(DIARY,'旅人的日記',{stack:1,art:'diary'});defI(D_OJ,'鮮榨橘子汁',{art:'juice',food:5,sat:6,col:[255,176,50],stack:16});defI(PMASK,'法老面具',{stack:1,art:'pmask',col:[236,190,70],armor:{slot:0,pts:3},dur:360});defI(RFLAG,'競速旗',{stack:1,art:'rflag'});
defI(ESHARD,'回聲碎片',{art:'eshard'});defI(EHORN,'回聲號角',{stack:1,art:'ehorn',dur:160});defI(SCYTHE,'鐮刀',{stack:1,art:'scythe',dur:300,dmg:4});defI(XCOMP,'探險羅盤',{art:'xcomp',stack:1});defI(LOCO,'火車頭',{art:'loco',stack:1});defI(WAGON,'載貨車廂',{art:'wagon',stack:16});defI(TDCORE,'防衛核心',{art:'tdcore',stack:1});defI(EDWAND,'建造魔杖',{art:'edwand',stack:1});defI(BPRINT,'建築藍圖',{art:'bprint',stack:1});defI(TKEY,'塔之鑰',{art:'tkey',stack:16});defI(TCORE,'試煉核心',{art:'tcore',stack:16});defI(MACE,'重鎚',{stack:1,art:'mace',tool:{type:'sword',tier:3,speed:1},dur:500,dmg:7});defI(WINDB,'風彈',{art:'windb',stack:16});
defI(POUCH,'背包袋',{art:'pouch',stack:1});
defI(RAIDS,'強盜戰書',{art:'raids',stack:16});
defI(TOMATO,'番茄',{art:'tomato',food:2,sat:1.2});defI(CORN,'玉米',{art:'corn',food:3,sat:2});
[[D_EGG,'番茄炒蛋','bowl',7,8,[240,150,60]],[D_CORN,'玉米濃湯','bowl',8,9,[250,220,110]],[D_SKEWER,'烤蔬菜串','skewer',7,7],[D_STEW,'獵人燉肉','bowl',10,14,[150,70,40]],[D_SEA,'海鮮鍋','bowl',9,10,[90,170,190]],[D_HONEY,'蜜汁烤雞','meat',9,12,[240,160,40]],[D_TART,'莓果塔','pie',6,6],[D_LAVA,'熔岩麻辣鍋','bowl',9,10,[230,50,20]],[D_CRIM,'緋紅菇湯','bowl',7,9,[176,44,40]],[D_SALAD,'水果沙拉','bowl',8,8,[255,190,120]],[D_CPIE,'櫻桃派','pie',9,9],[D_FEAST,'豐收大餐','feast',20,20]].forEach(([id,n,art,food,sat,col])=>defI(id,n,{art,food,sat,col,stack:16}));
defI(BPOTATO,'烤馬鈴薯',{art:'bpotato',food:5,sat:6});
defI(BALLOON,'熱氣球',{art:'balloon',stack:1});
defI(SCUTE,'龜殼片',{art:'scute'});
defI(BRUSH,'刷子',{stack:1,art:'brush',dur:64});defI(SHERD,'陶片',{art:'sherd'});defI(INK,'墨囊',{art:'ink'});defI(VENISON,'生鹿肉',{art:'meat',col:[200,90,90],food:2,sat:1});defI(VENISON_C,'烤鹿肉',{art:'meat',col:[150,90,50],food:7,sat:8});['白','紅','黃','藍','綠','黑'].forEach((n,k)=>defI(BANNER+k,n+'色旗幟',{art:'banner',col:[[238,238,230],[184,51,46],[232,194,58],[52,86,176],[74,138,58],[38,38,44]][k],stack:16}));defI(CLAW,'蟹螯',{art:'claw',stack:16});defI(ICECREAM,'冰淇淋',{art:'icecream',food:4,sat:2});defI(GINGER,'薑餅人餅乾',{art:'ginger',food:5,sat:4});defI(BWAND,'泡泡棒',{art:'bwand',stack:1});defI(MANASHARD,'魔力水晶',{art:'gem',col:[110,200,255]});defI(RKEY,'秘境之鑰',{art:'rkey',stack:1});defI(MTOME,'法力之書',{art:'bookitem',col:[80,120,230],stack:1});defI(SUMCRYST,'召喚水晶',{art:'gem',col:[200,140,255],stack:1});defI(GSTEW,'螢光蘑菇湯',{art:'stew',stack:1,food:6,sat:6,col:[110,230,255]});defI(RSCROLL,'回城卷軸',{art:'map',col:[200,170,255]});defI(STARD,'星辰碎片',{art:'dust',col:[255,232,150]});defI(STAMU,'星辰護符',{art:'gem',col:[255,220,120],stack:1});defI(SFISH,'星光魚',{art:'fish',col:[150,140,255],food:3,sat:1});defI(SFISH_C,'烤星光魚',{art:'fish',col:[240,190,120],food:6,sat:7});defI(PWING,'天馬之翼',{art:'feather',col:[255,244,200]});defI(LPHYL,'巫妖護符',{art:'gem',col:[64,255,176],stack:1});defI(FBOTTLE,'妖精之瓶',{art:'potion',col:[255,150,230],stack:1});defI(WTIME,'時間法杖',{art:'wand',col:[200,220,255],stack:1});defI(WVINE,'藤蔓法杖',{art:'wand',col:[90,200,80],stack:1});defI(WGUST,'疾風法杖',{art:'wand',col:[200,235,240],stack:1});defI(WDRAIN,'汲魂法杖',{art:'wand',col:[170,30,60],stack:1});defI(WMIASMA,'毒霧法杖',{art:'wand',col:[110,170,40],stack:1});defI(WPOLY,'變形法杖',{art:'wand',col:[255,140,200],stack:1});defI(WGRAV,'重力法杖',{art:'wand',col:[110,60,170],stack:1});defI(WEARTH,'大地法杖',{art:'wand',col:[170,130,90],stack:1});defI(MDEGG,'龍蛋',{art:'degg',stack:1});defI(WSTORM,'風暴法杖',{art:'wand',col:[250,230,110],stack:1});defI(WWARD,'守護法杖',{art:'wand',col:[150,220,255],stack:1});defI(MSEED,'月光花種子',{art:'seeds',col:[150,200,240]});defI(MPETAL,'月光花瓣',{art:'dust',col:[170,220,255]});defI(BROOM,'飛天掃帚',{art:'broom',stack:1});defI(GRIM,'法術書',{art:'bookitem',col:[120,60,170],stack:1});defI(PO_MANA,'法力藥水',{art:'potion',col:[70,120,255],stack:1});defI(PO_SLOW,'緩降藥水',{art:'potion',col:[235,235,250],stack:1});defI(PO_ARC,'奧術藥水',{art:'potion',col:[190,90,255],stack:1});defI(PO_INVIS,'隱身藥水',{art:'potion',col:[150,160,170],stack:1});defI(WSPIRIT,'召喚法杖',{art:'wand',col:[255,210,120],stack:1});defI(WARCH,'大法師之杖',{art:'wand',col:[120,240,255],stack:1});defI(WSTAR,'星落法杖',{art:'wand',col:[255,220,90],stack:1});defI(WFIRE,'火焰法杖',{art:'wand',col:[255,110,40],stack:1});defI(WFROST,'冰霜法杖',{art:'wand',col:[130,215,255],stack:1});defI(WBLINK,'閃現法杖',{art:'wand',col:[190,110,255],stack:1});defI(WHEAL,'治癒法杖',{art:'wand',col:[100,240,140],stack:1});defI(SKYLAN,'天燈',{art:'skylan',stack:16});defI(PFEATHER,'鳳凰羽毛',{art:'pfeather',stack:1});defI(PLANE,'紙飛機',{art:'plane',stack:16});defI(DISCX,'唱片：聖誕',{art:'disc',col:[200,40,50],stack:1});defI(COCOA,'熱可可',{art:'cocoa',food:3,sat:3,stack:16});defI(KITE,'風箏',{art:'kite',stack:1});defI(SLED,'雪橇',{art:'sled',stack:1});defI(BOTTLEMSG,'漂流瓶',{art:'msgbottle',stack:16});defI(CLOCK,'時鐘',{art:'clock',stack:1});defI(SCARE,'稻草人',{art:'scare',stack:16});defI(RCOMPASS,'回溯指南針',{art:'rcompass',stack:1});defI(GHORN,'山羊角',{art:'horn',stack:1});defI(BOOKI,'書',{art:'bookitem'});defI(STAND,'盔甲架',{art:'stand',stack:16});defI(DKELP,'乾海帶',{art:'dkelp',food:1,sat:.6});defI(CINGOT,'銅錠',{art:'ingot',col:[228,128,80]});defI(GBERRY,'螢光莓',{art:'gberry',food:2,sat:1});
BL[MCRYST].drop=MANASHARD;
defI(TRIDENT,'三叉戟',{stack:1,art:'trident',tool:{type:'sword',tier:2,speed:1},dur:250,dmg:9});
defI(BERRY,'甜莓',{art:'berry',food:2,sat:1.2});
defI(TSHELL,'海龜頭盔',{stack:1,art:'helm',col:[70,150,60],armor:{slot:0,pts:2},dur:275});
defI(NAMETAG,'命名牌',{art:'nametag',stack:16});
defI(EGG,'雞蛋',{art:'egg',stack:16});
defI(MILK,'牛奶瓶',{art:'potion',col:[250,250,245],stack:1});
defI(TIDE,'潮汐護符',{art:'tide',stack:1});
defI(SEYE,'暗影之眼',{art:'seye',stack:16});
defI(PEARL,'傳送珍珠',{art:'pearl',stack:16});
defI(SNOWBALL,'雪球',{art:'snowball',stack:16});
defI(FRAME,'物品展示框',{art:'frame'});
defI(SHARD,'紫水晶碎片',{art:'shard'});
defI(SPYGLASS,'望遠鏡',{art:'spyglass',stack:1});
const LOUNG=592;['躺椅','陽傘','沙堡'].forEach((n,k)=>defI(LOUNG+k,n,{art:'furn',k:7+k,stack:16}));/* 家具的物品編號和種類互換：前七種從 FURN0 開始，後面的從 LOUNG 開始 */const furnK=id=>id>=FURN0&&id<FURN0+7?id-FURN0:id>=LOUNG&&id<LOUNG+3?id-LOUNG+7:id===SGLB?10:-1,furnId=k=>k<7?FURN0+k:k===10?SGLB:LOUNG+k-7;const GFISH1=606,GFISH2=607,GFISH3=608;[[GFISH1,'紅金魚',[240,92,48],[255,170,110],'back'],[GFISH2,'黑金魚',[52,48,62],[106,100,120],'dot'],[GFISH3,'花金魚',[252,244,232],[240,128,64],'dot']].forEach(([i,n,col,c2,pat])=>defI(i,n,{art:'fish',col,c2,pat}));const BOBA=609,CHKC=610,TANGH=611,WHLC=612,OYSO=613,SPBL=614;[[BOBA,'珍珠奶茶',5,5],[CHKC,'雞排',9,9],[TANGH,'糖葫蘆',4,3],[WHLC,'車輪餅',6,6],[OYSO,'蚵仔煎',8,8],[SPBL,'地瓜球',4,4]].forEach(([i,n,f,s],k)=>defI(i,n,{art:'snack',food:f,sat:s,sn:k}));const FHRT=615,FBLADE=616,FCROWN=617;defI(FHRT,'冰霜之心',{art:'fhrt'});defI(FBLADE,'霜刃',{stack:1,art:'sword',col:[150,214,250],tool:{type:'sword',tier:3,speed:8},dur:1300,dmg:10});defI(FCROWN,'冰晶王冠',{stack:1,art:'fcrown',col:[168,226,255],armor:{slot:0,pts:3},dur:420});const QFTH=618,QBLOW=619,QCRWN=620,QNEED=621;defI(QFTH,'翠羽',{art:'qfth'});defI(QBLOW,'吹箭筒',{stack:1,art:'qblow',dur:420,dmg:1});defI(QCRWN,'羽蛇頭冠',{stack:1,art:'qcrwn',col:[52,176,122],armor:{slot:0,pts:3},dur:420});defI(QNEED,'毒針',{art:'qneed'});const THBK=622,CROIS=623,BERET=624;defI(THBK,'魔法畫冊',{stack:1,art:'thbk'});defI(CROIS,'可頌',{art:'crois',food:6,sat:7});defI(BERET,'貝雷帽',{stack:1,art:'beret',col:[196,48,60],armor:{slot:0,pts:2},dur:400});const AMBER=625,DTOOTH=626,TRXH=627,DTSW=628;defI(AMBER,'琥珀',{art:'amber'});defI(DTOOTH,'恐龍牙',{art:'dtooth'});defI(TRXH,'暴龍頭骨',{stack:1,art:'trxh',col:[232,222,190],armor:{slot:0,pts:4},dur:520});defI(DTSW,'龍牙刀',{stack:1,art:'sword',col:[238,228,196],tool:{type:'sword',tier:2,speed:7},dur:700,dmg:8.5});const SPHEL=629,MBOOT=630,MOONST=631;defI(SPHEL,'太空頭盔',{stack:1,art:'sphel',col:[236,240,246],armor:{slot:0,pts:2},dur:400});defI(MBOOT,'月球靴',{stack:1,art:'boots',col:[196,206,224],armor:{slot:3,pts:3},dur:600});defI(MOONST,'月光石',{art:'moonst'});const NEEDLE=632;defI(NEEDLE,'大縫衣針',{stack:1,art:'needle',col:[214,222,232],tool:{type:'sword',tier:3,speed:8},dur:900,dmg:9});const LOLI=633,GUMY=634,CHOCB=635,GUMI=636,CCSW=637;defI(LOLI,'棒棒糖',{art:'loli',food:4,sat:3});defI(GUMY,'小熊軟糖',{art:'gumy',food:3,sat:3});defI(CHOCB,'巧克力片',{art:'chocb',food:5,sat:5});defI(GUMI,'飄浮泡泡糖',{art:'gumi',stack:16});defI(CCSW,'拐杖糖劍',{stack:1,art:'ccsw',tool:{type:'sword',tier:3,speed:8},dur:1100,dmg:10});const PINEC=638,TEAEG=639,SUNCK=640,SLIPR=641;defI(PINEC,'鳳梨酥',{art:'pinec',food:5,sat:6});defI(TEAEG,'茶葉蛋',{art:'teaeg',food:4,sat:6});defI(SUNCK,'太陽餅',{art:'sunck',food:5,sat:5});defI(SLIPR,'藍白拖',{stack:1,art:'slipr',tool:{type:'sword',tier:2,speed:7},dur:800,dmg:6});const PKHLM=642,REAPR=643,CCORN=644,GCLOK=645;defI(PKHLM,'南瓜頭盔',{stack:1,art:'pkhlm',col:[232,120,32],armor:{slot:0,pts:3},dur:420});defI(REAPR,'死神鐮刀',{stack:1,art:'reapr',tool:{type:'sword',tier:3,speed:7},dur:1200,dmg:10});defI(CCORN,'玉米糖',{art:'ccorn',food:2,sat:2});defI(GCLOK,'幽靈披風',{stack:1,art:'gclok',col:[226,232,246],armor:{slot:1,pts:4},dur:600});const CARPT=646,BOOMR=647,KHOP=648;defI(CARPT,'飛毯',{stack:1,art:'carpt',dur:900});defI(BOOMR,'回力鏢',{stack:1,art:'boomr',dur:300});defI(KHOP,'阿努比斯彎刀',{stack:1,art:'khop',tool:{type:'sword',tier:3,speed:7},dur:1200,dmg:9});const LASRG=649,SABER=650,JETPK=651;defI(LASRG,'雷射槍',{stack:1,art:'lasrg',dur:500});defI(SABER,'光劍',{stack:1,art:'saber',tool:{type:'sword',tier:4,speed:8},dur:1400,dmg:10});defI(JETPK,'噴射背包',{stack:1,art:'jetpk',col:[150,160,184],armor:{slot:1,pts:5},dur:700});const KATNA=652,SHURI=653,SUSHI=654,ONIGI=655,NHOOD=656;defI(KATNA,'武士刀',{stack:1,art:'katna',tool:{type:'sword',tier:4,speed:8},dur:1400,dmg:10});defI(SHURI,'手裡劍',{art:'shuri',stack:64});defI(SUSHI,'壽司',{art:'sushi',food:6,sat:6});defI(ONIGI,'飯糰',{art:'onigi',food:5,sat:5});defI(NHOOD,'忍者頭巾',{stack:1,art:'nhood',col:[40,44,64],armor:{slot:0,pts:3},dur:600});const RVLVR=657,LASSO=658,DYNM=659,CWHAT=660,BEANS=661;defI(RVLVR,'左輪手槍',{stack:1,art:'rvlvr',dur:420});defI(LASSO,'套索',{stack:1,art:'lasso',dur:120});defI(DYNM,'炸藥棒',{art:'dynm',stack:16});defI(CWHAT,'牛仔帽',{stack:1,art:'cwhat',col:[150,104,58],armor:{slot:0,pts:2},dur:600});defI(BEANS,'焗豆罐頭',{art:'beans',food:6,sat:7});const ROBOT=605;defI(ROBOT,'程式機器人',{art:'robot',stack:4});const MAGN=604;defI(MAGN,'放大鏡',{art:'magn',stack:1});const MARSH=600,MARSHG=601,MARSHB=602,SMORE=603;defI(MARSH,'棉花糖',{art:'marsh',food:1,sat:.2,mk:0});defI(MARSHG,'烤棉花糖',{art:'marsh',food:5,sat:3,mk:1});defI(MARSHB,'焦掉的棉花糖',{art:'marsh',food:1,sat:.1,mk:2});defI(SMORE,'棉花糖夾心餅',{art:'smore',food:9,sat:9});const PARA=599;defI(PARA,'降落傘',{art:'para',stack:1});const DLVB=598;defI(DLVB,'外送箱',{art:'dlvb',stack:1});const AIRPL=597;defI(AIRPL,'螺旋槳飛機',{art:'airpl',stack:1});const SGLB=596;defI(SGLB,'雪花球',{art:'furn',k:10,stack:16});const JIGB=595;defI(JIGB,'拼圖盒',{art:'jigb',stack:1});const BBALL=591;defI(BBALL,'籃球',{art:'bball',stack:1});const STLAMP=589;defI(STLAMP,'路燈',{art:'stlamp'});const LSTR=590;defI(LSTR,'燈串',{art:'lstr'});const CHEESE=582;defI(CHEESE,'起司',{art:'cheese',food:3,sat:2});const PIZA=583;[['瑪格麗特披薩',7,8],['田園披薩',7,9],['海鮮披薩',8,9],['烤肉披薩',9,10],['海陸披薩',9,11],['豪華披薩',11,13]].forEach(([n,f,s],i)=>defI(PIZA+i,n,{art:'pizza',food:f,sat:s,pz:i}));const FOOTB=581;defI(FOOTB,'足球',{art:'sball',stack:1});const PAVER=580;defI(PAVER,'鋪路滾筒',{art:'paver',stack:1});const SNBD=579;defI(SNBD,'滑雪板',{art:'snbd',stack:1,col:[70,84,110],armor:{slot:3,pts:1},dur:260});const FLOUR=578;defI(FLOUR,'麵粉',{art:'flour'});const WGUN=577;defI(WGUN,'水槍',{art:'wgun',stack:1,dur:240});const BUGGY=576;defI(BUGGY,'越野車',{art:'buggy',stack:1});const BOWL=575;defI(BOWL,'保齡球',{art:'bwball',stack:1});const SKATE=574;defI(SKATE,'冰刀鞋',{art:'skate',stack:1,col:[236,238,244],armor:{slot:3,pts:1},dur:260});const CBALL=573;defI(CBALL,'砲彈',{art:'cball'});const GRAP=572;defI(GRAP,'鉤爪',{art:'grap',stack:1});const RCTL=571;defI(RCTL,'遙控器',{art:'rctl',stack:1});const ECAM=570;defI(ECAM,'生態相機',{art:'ecam',stack:1});const GCLUB=569;defI(GCLUB,'高爾夫球桿',{art:'golf',stack:1});const SYRUP=567,PANCAKE=568;defI(SYRUP,'楓糖漿',{art:'syrup',food:4,sat:1,stack:16});defI(PANCAKE,'楓糖鬆餅',{art:'pancake',food:11,sat:1.3});
defI(HONEY,'蜂蜜瓶',{art:'honey',food:6,sat:1.2,stack:16});
defI(SHIELD,'盾牌',{art:'shield',stack:1,dur:200});
defI(COMPASS,'指南針',{art:'compass',stack:1});
defI(MAP,'藏寶圖',{art:'map',stack:1});
defI(BOTTLE,'玻璃瓶',{art:'potion',col:[210,230,240],empty:1});
defI(WBOTTLE,'水瓶',{art:'potion',col:[70,110,230],stack:1});
defI(PO_HEAL,'治療藥水',{art:'potion',col:[240,60,80],stack:1});
defI(PO_SPEED,'迅捷藥水',{art:'potion',col:[130,210,250],stack:1});
defI(PO_FIRE,'抗火藥水',{art:'potion',col:[250,150,40],stack:1});
defI(PO_JUMP,'跳躍藥水',{art:'potion',col:[110,240,110],stack:1});
defI(PO_NIGHT,'夜視藥水',{art:'potion',col:[60,60,200],stack:1});
defI(PO_BREATH,'水下呼吸藥水',{art:'potion',col:[60,200,200],stack:1});
defI(FEATHER,'羽毛',{art:'feather'});
defI(CHICKEN,'生雞肉',{art:'meat',col:[240,190,170],food:2,sat:1.2,sick:1});
defI(CHICKEN_C,'烤雞',{art:'meat',col:[214,150,80],food:6,sat:7.2});
defI(BEEF,'生牛肉',{art:'meat',col:[200,60,60],food:3,sat:1.8});
defI(STEAK,'牛排',{art:'meat',col:[150,84,44],food:8,sat:12.8});
defI(LEATHER,'皮革',{art:'leather'});
['法師帽','法師長袍','法師長褲','法師長靴'].forEach((n,k)=>defI(MROBE+k,n,{stack:1,art:['helm','chest','legs','boots'][k],col:[120,80,190],armor:{slot:k,pts:[1,2,2,1][k]},dur:[90,130,120,100][k]}));
ARMOR_SLOTS.forEach((sn,k)=>defI(LARMOR+k,'皮革'+sn,{stack:1,art:['helm','chest','legs','boots'][k],col:[150,96,56],armor:{slot:k,pts:[1,3,2,1][k]},dur:[55,80,75,65][k]}));
defI(BOW,'弓',{stack:1,art:'bow',dur:200,dmg:1});
defI(ARROW,'箭',{art:'arrow'});
const isPlant=b=>{const s=BL[b]&&BL[b].shape;return s==='cross'||s==='torch'||s==='rail'||s==='wire'||s==='lever'||s==='logic'||s==='park'||s==='button'||s==='plate'};
/* 熔爐：燃料可燒秒數、冶煉表（每件 5 秒） */
const FUEL={[COALI]:40,[CHARCOAL]:40,[LOG]:7.5,[PLANKS]:7.5,...Object.fromEntries(Object.keys(WOODOF).map(i=>[i,7.5])),[CRAFT]:7.5,[CHEST]:7.5,[STICK]:2.5,[SAPLING]:2.5,[LBUCKET]:100};
/* 燒完會留下容器的燃料 */
const FUEL_LEFT={[LBUCKET]:BUCKET};
const SMELT={[IRON]:IINGOT,[GOLD]:GINGOT,[SAND]:GLASS,[COBBLE]:STONE,[LOG]:CHARCOAL,...Object.fromEntries(Object.keys(WOODOF).filter(i=>WOODOF[i]===LOG).map(i=>[i,CHARCOAL])),[PORK]:PORK_C,[MUTTON]:MUTTON_C,[FISH]:FISH_C,[CACTUS]:DYE+3,[CHICKEN]:CHICKEN_C,[BEEF]:STEAK,[POTATO]:BPOTATO,[MILK]:CHEESE};
const SMELT_T=5;
const isBlock=id=>(id>0&&id<256||id>=1024)&&!!BL[id];
const iname=id=>isBlock(id)?BL[id].name:IT[id]?IT[id].name:'未知物品';
const maxStack=id=>isBlock(id)?64:IT[id]?IT[id].stack:64;
const toolOf=s=>s&&IT[s.id]&&IT[s.id].tool||null;

/* ---------- 亂數與雜訊 ---------- */
let seed=1,N=null;
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hash(x,y,z){let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(z|0,1442695041)+Math.imul(seed,982451653)|0;h=Math.imul(h^h>>>13,1274126177);h^=h>>>16;return(h>>>0)/4294967296}
function makeNoise(s){
  const r=rng(s),p=new Uint8Array(256);for(let i=0;i<256;i++)p[i]=i;
  for(let i=255;i>0;i--){const j=r()*(i+1)|0;[p[i],p[j]]=[p[j],p[i]]}
  const perm=new Uint8Array(512),pm=new Uint8Array(512);for(let i=0;i<512;i++){perm[i]=p[i&255];pm[i]=perm[i]%12}
  const g=[1,1,0,-1,1,0,1,-1,0,-1,-1,0,1,0,1,-1,0,1,1,0,-1,-1,0,-1,0,1,1,0,-1,1,0,1,-1,0,-1,-1];
  const F2=.5*(Math.sqrt(3)-1),G2=(3-Math.sqrt(3))/6,G3=1/6;
  function n2(xin,yin){
    const s=(xin+yin)*F2,i=Math.floor(xin+s),j=Math.floor(yin+s),t=(i+j)*G2,x0=xin-(i-t),y0=yin-(j-t);
    const i1=x0>y0?1:0,j1=1-i1,x1=x0-i1+G2,y1=y0-j1+G2,x2=x0-1+2*G2,y2=y0-1+2*G2,ii=i&255,jj=j&255;
    let n=0,q,k;
    q=.5-x0*x0-y0*y0;if(q>0){k=pm[ii+perm[jj]]*3;q*=q;n+=q*q*(g[k]*x0+g[k+1]*y0)}
    q=.5-x1*x1-y1*y1;if(q>0){k=pm[ii+i1+perm[jj+j1]]*3;q*=q;n+=q*q*(g[k]*x1+g[k+1]*y1)}
    q=.5-x2*x2-y2*y2;if(q>0){k=pm[ii+1+perm[jj+1]]*3;q*=q;n+=q*q*(g[k]*x2+g[k+1]*y2)}
    return 70*n}
  function c3(x,y,z,gi){let t=.6-x*x-y*y-z*z;if(t<0)return 0;t*=t;const k=gi*3;return t*t*(g[k]*x+g[k+1]*y+g[k+2]*z)}
  function n3(xin,yin,zin){
    const s=(xin+yin+zin)/3,i=Math.floor(xin+s),j=Math.floor(yin+s),k=Math.floor(zin+s),t=(i+j+k)*G3;
    const x0=xin-(i-t),y0=yin-(j-t),z0=zin-(k-t);let i1,j1,k1,i2,j2,k2;
    if(x0>=y0){if(y0>=z0){i1=1;j1=0;k1=0;i2=1;j2=1;k2=0}else if(x0>=z0){i1=1;j1=0;k1=0;i2=1;j2=0;k2=1}else{i1=0;j1=0;k1=1;i2=1;j2=0;k2=1}}
    else{if(y0<z0){i1=0;j1=0;k1=1;i2=0;j2=1;k2=1}else if(x0<z0){i1=0;j1=1;k1=0;i2=0;j2=1;k2=1}else{i1=0;j1=1;k1=0;i2=1;j2=1;k2=0}}
    const ii=i&255,jj=j&255,kk=k&255;
    return 32*(c3(x0,y0,z0,pm[ii+perm[jj+perm[kk]]])+c3(x0-i1+G3,y0-j1+G3,z0-k1+G3,pm[ii+i1+perm[jj+j1+perm[kk+k1]]])
      +c3(x0-i2+2*G3,y0-j2+2*G3,z0-k2+2*G3,pm[ii+i2+perm[jj+j2+perm[kk+k2]]])+c3(x0-1+.5,y0-1+.5,z0-1+.5,pm[ii+1+perm[jj+1+perm[kk+1]]]))}
  return{n2,n3}}
function fbm(n,x,z,o){let s=0,a=1,f=1,t=0;for(let i=0;i<o;i++){s+=a*n.n2(x*f,z*f);t+=a;a*=.5;f*=2}return s/t}
function setSeed(s){seed=s>>>0;N={a:makeNoise(seed),b:makeNoise(seed+101),c:makeNoise(seed+202),d:makeNoise(seed+303),e:makeNoise(seed+404)}}

/* 介面狀態：null（遊戲中）、'menu'、'inv'、'death' */
let ui='menu';
