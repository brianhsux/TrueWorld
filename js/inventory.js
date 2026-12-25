'use strict';
/* 背包、快捷列、合成配方與背包介面 */
const inv=new Array(36).fill(null);   // 0–8 快捷列，9–35 背包
const cgrid=new Array(9).fill(null);
const armor=[null,null,null,null];
let slot=0,held=null,craftSize=2,single=false,curFurn=null,curChest=null;
const mkStack=(id,n=1)=>{const s={id,n};const it=IT[id];if(it&&it.dur)s.d=it.dur;return s};
const sameKind=(a,b)=>a&&b&&a.id===b.id&&a.d==null&&b.d==null&&maxStack(a.id)>1;

function addItem(id,n,d,ench){
  // 先疊到相同物品，再放空格（快捷列優先）；回傳放不下的數量
  const mx=maxStack(id);
  if(d==null&&mx>1)for(let i=0;i<36&&n>0;i++){const s=inv[i];if(s&&s.id===id&&s.d==null&&s.n<mx){const t=Math.min(mx-s.n,n);s.n+=t;n-=t}}
  for(let i=0;i<36&&n>0;i++)if(!inv[i]){const t=Math.min(mx,n);inv[i]={id,n:t};if(d!=null)inv[i].d=d;if(ench)inv[i].e=ench;n-=t}
  if(ui==='inv')renderInv();drawBar();
  dirtySave=true;return n}
function useSelected(n=1){if(!survival())return;const s=inv[slot];if(!s)return;s.n-=n;if(s.n<=0)inv[slot]=null;refreshHUD()}
function wearTool(){if(!survival())return;const s=inv[slot];if(!s||s.d==null||unbSave(s))return;s.d--;if(s.d<=0){inv[slot]=null;snd('tool');toast(iname(s.id)+'壞掉了')}refreshHUD()}

/* ---------- 合成配方 ---------- */
const RECIPES=[];
function shaped(pat,key,out,n=1){RECIPES.push({pat,key,out,n})}
shaped(['L'],{L:LOG},PLANKS,4);shaped(['L'],{L:RSTEM},PLANKS,4);
shaped(['P','P'],{P:PLANKS},STICK,4);
shaped(['PP','PP'],{P:PLANKS},CRAFT);
shaped(['CCC','C C','CCC'],{C:COBBLE},FURNACE);
shaped(['PPP','P P','PPP'],{P:PLANKS},CHEST);
shaped(['WWW','PPP'],{W:WOOL,P:PLANKS},BED);
shaped(['WWW'],{W:WHEATI},BREAD);
shaped(['SS','SS'],{S:STRING},WOOL);
shaped([' SX','S X',' SX'],{S:STICK,X:STRING},BOW);
shaped(['C','S','W'],{C:COBBLE,S:STICK,W:WOOL},ARROW,4);
[PLANKS,COBBLE,IINGOT].forEach((m,t)=>shaped(['MM',' S',' S'],{M:m,S:STICK},HOE+t));
[IINGOT,GINGOT].forEach((m,j)=>[['MMM','M M'],['M M','MMM','MMM'],['MMM','M M','M M'],['M M','M M']].forEach((pat,k)=>shaped(pat,{M:m},ARMOR+j*4+k)));
shaped(['C','S'],{C:COALI,S:STICK},TORCH,4);
shaped(['PP','PP','PP'],{P:PLANKS},DOOR,3);
shaped(['S S','SSS','S S'],{S:STICK},LADDER,3);
shaped(['I I',' I '],{I:IINGOT},BUCKET);
shaped(['  S',' SX','S X'],{S:STICK,X:STRING},FROD);
shaped([' D ','EOE','OOO'],{D:DIAMOND,E:EMERALD,O:OBSIDIAN},ENCHANT);
shaped(['F'],{F:FLOWER_R},DYE,2);shaped(['F'],{F:FLOWER_Y},DYE+1,2);shaped(['F'],{F:FLOWER_B},DYE+2,2);shaped(['F'],{F:WFL},DYE+2,2);shaped(['F'],{F:WFL+1},DYE,2);shaped(['F'],{F:WFL+2},DYE+1,2);shaped(['F'],{F:WFL+4},DYE+1,3);shaped(['F'],{F:HYB},DYE+1,3);shaped(['F'],{F:HYB+1},DYE+2,3);shaped(['F'],{F:HYB+2},DYE+4,3);shaped(['F'],{F:HYB+3},DYE,3);shaped(['F'],{F:HYB+4},DYE+2,3);shaped(['F'],{F:HYB+5},DYE,3);shaped(['C','C'],{C:COALI},DYE+4,2);
for(let k=0;k<5;k++){shaped(['WD'],{W:WOOL,D:DYE+k},RWOOL+k);shaped(['W','D'],{W:WOOL,D:DYE+k},RWOOL+k)}for(let k=0;k<4;k++)shaped(['G','T'],{G:SGLASS+k,T:TORCH},NEON+k,2);shaped(['RB','TT'],{R:SGLASS,B:SGLASS+2,T:TORCH},NEON+4,4);for(let k=0;k<5;k++){shaped(['GD'],{G:GLASS,D:DYE+k},SGLASS+k);shaped(['G','D'],{G:GLASS,D:DYE+k},SGLASS+k)}
shaped(['C'],{C:CANE},SUGAR);
shaped(['I I','ISI','I I'],{I:IINGOT,S:STICK},RAIL,16);shaped(['G G','GSG','G G'],{G:GINGOT,S:STICK},PRAIL,6);shaped(['I I','III'],{I:IINGOT},CART);shaped(['P P','PPP'],{P:PLANKS},BOAT);
shaped(['SC'],{S:SALTP,C:COALI},POWDER,2);shaped(['SC'],{S:SALTP,C:CHARCOAL},POWDER,2);shaped(['PSP','SPS','PSP'],{P:POWDER,S:SAND},TNT);shaped(['B'],{B:BONE},BONEMEAL,3);
shaped(['PPP'],{P:PLANKS},SLAB_P,6);shaped(['PPP'],{P:COBBLE},SLAB_C,6);shaped(['PPP'],{P:STONE},SLAB_S,6);
shaped(['P  ','PP ','PPP'],{P:PLANKS},STAIR_P,4);shaped(['P  ','PP ','PPP'],{P:COBBLE},STAIR_C,4);
shaped(['PSP','PSP'],{P:PLANKS,S:STICK},FENCE,3);shaped(['SPS','SPS'],{P:PLANKS,S:STICK},FGATE);
shaped(['S','C'],{S:STICK,C:COBBLE},LEVER);shaped(['I I',' I ','S  '],{I:IINGOT,S:STRING},GRAP);shaped(['III','I I','PPP'],{I:IINGOT,P:PLANKS},CANNON);shaped([' S ','PPP','PPP'],{S:STRING,P:PAPER},GIFTB,2);shaped(['W','R','R'],{W:WOOL,R:RWOOL},STOCK);shaped(['B','I'],{B:LARMOR+3,I:IINGOT},SKATE);shaped([' G ','GQG','III'],{G:GLASS,Q:QUARTZ,I:IINGOT},STARPJ);shaped(['IBI','IWI'],{I:IINGOT,B:BUTTON,W:WIRE},KEYPAD);shaped([' S ','SIS',' S '],{S:STONE,I:IINGOT},BOWL);shaped(['WWW','PIP','PPP'],{W:WOOL,P:PLANKS,I:IINGOT},PINSET);shaped(['GQG','WIW'],{G:GLASS,Q:QUARTZ,W:WIRE,I:IINGOT},COUNTR);shaped(['SS','SS'],{S:SNOWB},PICE,4);shaped([' I ','IPI',' I '],{I:IINGOT,P:POWDER},CBALL,8);shaped([' R ','CWC','III'],{R:QUARTZ,C:CINGOT,W:WIRE,I:IINGOT},RDTX,2);shaped(['CRC',' W ','III'],{R:QUARTZ,C:CINGOT,W:WIRE,I:IINGOT},RDRX,2);shaped(['R','B','I'],{R:RDTX,B:BUTTON,I:IINGOT},RCTL);shaped(['IGI','IPI','III'],{I:IINGOT,G:GLASS,P:SPYGLASS},ECAM);shaped(['GG','DD'],{G:RWOOL+3,D:DIRT},GTURF,4);shaped(['R','S','T'],{R:RWOOL,S:STICK,T:GTURF},GHOLE);shaped(['W','T'],{W:WOOL,T:GTURF},GTEE);shaped([' S',' S','II'],{S:STICK,I:IINGOT},GCLUB);shaped(['SDS','TTT'],{S:STICK,D:WIRE,T:STONE},GTR);shaped(['IWI','ICI','III'],{I:IINGOT,W:WOOL,C:CART},PKW);shaped(['WWW','GSG','PPP'],{W:WOOL,G:GINGOT,S:SBAG,P:PLANKS},PKC);shaped(['SSS','T T','SPS'],{S:STICK,T:STRING,P:PLANKS},PKS);shaped(['LLL','IDI'],{L:LEATHER,I:IINGOT,D:WIRE},BELT,8);shaped(['III','DPD','III'],{I:IINGOT,D:WIRE,P:PISTON},LIFT,2);shaped(['BNB','PPP','S S'],{B:DYE,N:PAPER,P:PLANKS,S:STICK},BGTAB);shaped(['DS','TT'],{S:STICK,D:WIRE,T:STONE},GTN);shaped(['I I','IPI','IDI'],{I:IINGOT,P:PLATE,D:WIRE},DRAIL,6);shaped(['PD','PP'],{P:PAPER,D:DYE+2},BPRINT);shaped([' I ','IFI','ICI'],{I:IINGOT,F:FURNACE,C:CART},LOCO);shaped(['H','C'],{H:CHEST,C:CART},WAGON);shaped(['GDG','SES','SSS'],{G:GINGOT,D:DIAMOND,S:STONE,E:EMERALD},TDCORE);shaped([' E ','GOG',' G '],{E:EMERALD,G:GINGOT,O:OBSIDIAN},TKEY);shaped(['S  ','PP ','SS '],{S:STICK,P:PLANKS},FURN0,2);shaped(['W W','WWW','S S'],{S:STICK,W:WOOL},FURN0+1);shaped(['PPP','S S','S S'],{S:STICK,P:PLANKS},FURN0+2);shaped(['W','G','I'],{W:WOOL,G:GLOW,I:IINGOT},FURN0+3);shaped(['L','D','B'],{L:LEAVES,D:DIRT,B:BRICK},FURN0+4);shaped(['PNP','PSP','S S'],{P:PLANKS,N:NOTE,S:STICK},FURN0+5);shaped(['GGG','GBG','PPP'],{G:GLASS,B:WBUCKET,P:PLANKS},FURN0+6);shaped([' I ','S I',' I '],{I:IINGOT,S:STRING},WHISTLE);shaped(['I I','III','L L'],{I:IINGOT,L:LEATHER},BARD);shaped(['LSL','CSC','LLL'],{L:LEATHER,S:STRING,C:CHEST},SBAG);shaped([' C ','IBI',' S '],{C:TCORE,I:IINGOT,B:IRONBLK,S:STICK},MACE);shaped(['LSL','LCL','LLL'],{L:LEATHER,S:STRING,C:CHEST},POUCH);shaped(['PPP',' S ','I I'],{P:PLANKS,S:STRING,I:IINGOT},CHIME);shaped(['SWS','SSS'],{S:SBRICK,W:WBUCKET},FOUNTAIN);shaped(['PPP','PWP','PPP'],{P:PLANKS,W:WIRE},NOTE);shaped(['S','M','G'],{S:SNOWBALL,M:MILK,G:SUGAR},ICECREAM,3);shaped(['BBB','BTB','BBB'],{B:BRICK,T:TORCH},FIREPL);shaped(['III','ITI','III'],{I:ICE,T:TORCH},ICELAMP,4);shaped(['MSD'],{M:MILK,S:SUGAR,D:DYE+4},COCOA,2);shaped([' B','S '],{B:SLIMEBALL,S:STICK},BWAND);shaped(['PP'],{P:PAPER},PLANE,2);shaped(['PPP','P P',' T '],{P:PAPER,T:TORCH},SKYLAN,2);shaped(['GAG','APA','GAG'],{G:GLOWDUST,A:SHARD,P:PEARL},RKEY);shaped(['MMM','MAM','MMM'],{M:MANASHARD,A:AMETHYST},SUMCRYST);shaped(['MMM','ABA','AAA'],{M:MANASHARD,B:BOOKSH,A:AMETHYST},ARCANE);shaped([' M ','MBM',' M '],{M:MANASHARD,B:BOOKI},GRIM);shaped(['  M',' S ','W  '],{M:MANASHARD,S:STICK,W:WHEATI},BROOM);shaped(['PP','PP'],{P:MPETAL},MANASHARD);shaped([' M ','SES','SSS'],{M:MANASHARD,E:EMERALD,S:SBRICK},WAYST);shaped(['GMG','PPP'],{G:GLASS,M:MANASHARD,P:PLANKS},ALCH);shaped(['FMF','F F'],{F:FEATHER,M:MANASHARD},PWING);shaped(['SSS','SMS','SSS'],{S:STARD,M:MANASHARD},STAMU);shaped([' M ','PPP'],{M:MANASHARD,P:PAPER},RSCROLL,2);for(const[c,w]of[[OBSIDIAN,WEARTH],[PALE,WGRAV],[FEATHER,WPOLY],[CLOCK,WTIME],[VINE,WVINE],[BOTTLE,WGUST],[BONE,WDRAIN],[ROTTEN,WMIASMA],[GINGOT,WSTORM],[IINGOT,WWARD],[GLOWDUST,WSPIRIT],[COALI,WFIRE],[SNOWBALL,WFROST],[PEARL,WBLINK],[APPLE,WHEAL]])shaped(['  C',' A ','S  '],{C:c,A:SHARD,S:STICK},w);shaped(['CCC'],{C:CANE},PAPER,3);shaped([' I ','IWI',' I '],{I:IINGOT,W:WIRE},COMPASS);shaped([' E ','ECE',' E '],{E:EMERALD,C:COMPASS},XCOMP);shaped(['III','  S',' S '],{I:IINGOT,S:STICK},SCYTHE);shaped(['IGI','GWG','CIC'],{I:IINGOT,G:GLASS,W:WIRE,C:CU0},SUB);shaped(['PEP','EBE','PEP'],{P:PLANKS,E:EMERALD,B:BED},TOWNB);shaped(['GGG','PFP','PPP'],{G:GLASS,P:PLANKS,F:GINGOT},MUSEB);shaped(['PP','PL'],{P:PAPER,L:LEATHER},BOUNTY);shaped(['GWG','CCC','PPP'],{G:GLASS,W:WIRE,C:CHEST,P:PLANKS},DEPOT);shaped([' P ','PLP',' P '],{P:PLANKS,L:LOG},WWHEEL);shaped([' W ','WIW',' F '],{W:WOOL,I:IINGOT,F:FENCE},WMILL);shaped([' S ','SWS','PPP'],{S:STONE,W:WIRE,P:PLANKS},MILLB);shaped(['FF'],{F:FLOUR},BREAD);shaped(['SSS','S S',' SS'],{S:STRING},LASSO);shaped([' S','P','P'].map(r=>r.padEnd(2)),{S:STRING,P:POWDER},DYNM,2);shaped([' I ','ISI',' I '],{I:IINGOT,S:STICK},SHURI,16);shaped(['BB','BB'],{B:BAMBOO},TATAM,4);shaped(['SPS','PPP','SPS'],{S:STICK,P:PAPER},SHOJI,6);shaped(['BB','CC'],{B:BRICK,C:COAL},KWARA,4);shaped(['PPP','PTP','PPP'],{P:PAPER,T:TORCH},CHOJI,2);shaped(['GG','GG'],{G:GINGOT},GOLDL,8);[FLOWER_R,DIAMOND,GINGOT,EMERALD].forEach((d,k)=>shaped([' G ','GDG',' G '],{G:GLOWDUST,D:d},NEOB+k,8));shaped(['II','II'],{I:IRONBLK},NCPL,16);shaped(['PGP','GLG','PGP'],{P:NCPL,G:GLASS,L:GLOWDUST},NCWN,8);shaped([' D ','DPD',' D '],{D:GLOWDUST,P:NCPL},GLIFT,6);shaped(['PC','CP'],{P:PLANKS,C:COAL},SPKW,4);shaped(['PGP','GTG','PGP'],{P:PLANKS,G:GLASS,T:TORCH},LITW,4);shaped(['SP'],{S:SUGAR,P:PUMPKIN},CCORN,6);shaped(['GIG','GGG'],{G:GLASS,I:IINGOT},TGLS,6);shaped([' R ','RTR',' G '],{R:RWOOL,T:TORCH,G:GINGOT},TWLAN,4);shaped(['BR','YB'],{B:BRICK,R:FLOWER_R,Y:FLOWER_Y},TTIL,4);shaped(['FSF'],{F:FLOUR,S:SUGAR},SUNCK,2);shaped(['E','C'],{E:EGG,C:COAL},TEAEG);shaped(['SFS'],{S:SUGAR,F:FLOUR},BISC,8);shaped(['SS','MM'],{S:SUGAR,M:MARSH},MMLW,2);shaped(['BS','SB'],{B:SLIMEBALL,S:SUGAR},JELLY,4);shaped(['CC','CC'],{C:CHOCB},CHOCO,4);shaped(['SSS',' T '],{S:SUGAR,T:STICK},LOLI);shaped(['SBS'],{S:SUGAR,B:SLIMEBALL},GUMI);[RWOOL,YWOOL,BWOOL,GWOOL].forEach((w,k)=>shaped(['PW','WP'],{P:PLANKS,W:w},LEGOB+k,8));shaped(['CC','CC'],{C:CHEESE},CHEESEB);shaped(['IQI','QIQ','IQI'],{I:IINGOT,Q:MROCK},SPWALL,16);shaped(['MM','MM'],{M:MDUST},MROCK);shaped([' W ','WMW',' W '],{W:SPWALL,M:MOONST},SPLAMP,4);shaped(['GGG','IMI'],{G:GLASS,I:IINGOT,M:MOONST},SOLAR,4);shaped(['WMW','MIM','WMW'],{W:SPWALL,M:MOONST,I:IINGOT},OXYG);shaped(['III','IGI',' M '],{I:IINGOT,G:GLASS,M:MOONST},SPHEL);shaped(['AA','AA'],{A:AMBER},AMBL);shaped(['T','T','S'],{T:DTOOTH,S:STICK},DTSW);shaped(['BB','BB'],{B:BONE},BONEB,2);shaped(['CC','CC'],{C:COALI},TARB,2);shaped(['RYU',' K '],{R:FLOWER_R,Y:FLOWER_Y,U:FLOWER_B,K:BOOKI},THBK);shaped(['I I',' I ','I I'],{I:IINGOT},EIFF,16);shaped(['E','E','E'],{E:EIFF},ESV);shaped(['C','S','S'],{C:CLOCK,S:SANDSTONE},ESV+1);shaped(['C','C','C'],{C:CALCITE},ESV+2);shaped(['F','P'],{F:FLOWER_R,P:PLANKS},ESV+3,2);shaped([' S ','SES',' S '],{S:SBRICK,E:EMERALD},QZST,8);shaped(['SDS'],{S:SBRICK,D:SAND},QZCR,3);shaped(['G','E','G'],{G:GLOWDUST,E:EMERALD},QZLA,4);shaped(['BFB'],{B:BAMBOO,F:QFTH},QBLOW);shaped(['C','S'],{C:CACTUS,S:STICK},QNEED,8);shaped(['ICI','III'],{I:IINGOT,C:COALI},BRZ0,2);shaped(['PFP',' D '],{P:PICE,F:FHRT,D:DTOOL+3},FBLADE);shaped(['TST','TST','PPP'],{T:STICK,S:STRING,P:PLANKS},LOOM);shaped([' G ','IPI',' I '],{G:GINGOT,P:PAPER,I:IINGOT},TCAP);shaped(['BPB'],{B:BONE,P:PLANKS},DMNO,16);shaped(['SSS','WWW','I I'],{S:STRING,W:WOOL,I:IINGOT},BNCE,4);shaped(['ISI',' L ',' L '],{I:IINGOT,S:STRING,L:LOG},ZPST,2);shaped([' D ','CCC','PPP'],{D:DIRT,C:COBBLE,P:PLANKS},KLNW);shaped(['SRS','PPP'],{S:STICK,R:RWOOL,P:PLANKS},PSTG);shaped([' S ','FEF','FSF'],{F:FLOUR,S:SUGAR,E:EGG},GBHS);shaped(['S S','SWS','S S'],{S:STICK,W:WOOL},HURD,2);shaped(['W','S','S'],{W:WOOL,S:STICK},HJUD);shaped(['WWW','SCS','PPP'],{W:WOOL,S:STICK,C:CAMPFIRE,P:PLANKS},NMSC);shaped(['WWW','SBS','PPP'],{W:WOOL,S:STICK,B:WBUCKET,P:PLANKS},NMSF);shaped(['WWW','STS','PPP'],{W:WOOL,S:STICK,T:STRING,P:PLANKS},NMSB);shaped(['WWW','SIS','PPP'],{W:WOOL,S:STICK,I:IINGOT,P:PLANKS},NMSR);shaped(['TTT','TWT','S S'],{T:STRING,W:WOOL,S:STICK},VNET);shaped(['IGI','IQI',' C '],{I:IINGOT,G:GLASS,Q:QUARTZ,C:CHEST},ROBOT);shaped(['GI','S '],{G:GLASS,I:IINGOT,S:STICK},MAGN);shaped([' W ','WSW','WLW'],{W:WOOL,S:STICK,L:LEATHER},TENT);shaped(['SE'],{S:SUGAR,E:EGG},MARSH,4);shaped(['BMD'],{B:BREAD,M:MARSHG,D:DYE+4},SMORE,2);shaped(['WWW','S S',' L '],{W:WOOL,S:STRING,L:LEATHER},PARA);shaped(['RWR'],{R:DYE,W:WOOL},LPAD);shaped(['LWL','WCW'],{L:LEATHER,W:WOOL,C:CHEST},DLVB);shaped(['G G','GIG'],{G:GLASS,I:IINGOT},WSLD,16);shaped([' I ','WFW','LGL'],{I:IINGOT,W:WOOL,F:FURNACE,L:LEATHER,G:GLASS},AIRPL);shaped([' G ','GSG','PPP'],{G:GLASS,S:SNOWB,P:PLANKS},SGLB);shaped([' S ','PGP','PPP'],{S:STICK,P:PLANKS,G:GINGOT},AUCT);shaped(['AAA','PPP'],{A:PAPER,P:PLANKS},JIGB);shaped(['W  ','PWW','S S'],{W:WOOL,P:PLANKS,S:STICK},LOUNG);shaped(['WWW',' S ',' S '],{W:WOOL,S:STICK},LOUNG+1);shaped(['SSS','SSS'],{S:SAND},LOUNG+2);shaped([' L ','LCL',' L '],{L:LEATHER,C:COALI},BBALL);shaped(['PPP','PIP',' F '],{P:PLANKS,I:IINGOT,F:FENCE},HOOP);shaped(['PCP','S S'],{P:PLANKS,C:COALI,S:STICK},DSIGN);shaped(['WWW',' S ','PPP'],{W:WOOL,S:STICK,P:PLANKS},DTAB,2);shaped(['IL','I ','I '],{I:IINGOT,L:LAMP},STLAMP,2);shaped(['SSS','TGT'],{S:STRING,T:TORCH,G:GLASS},LSTR,2);shaped(['BBB','BFB','SSS'],{B:BRICK,F:CAMPFIRE,S:STONE},PZOVEN);shaped([' L ','LSL',' L '],{L:LEATHER,S:STRING},FOOTB);shaped(['PPP','PSP','P P'],{P:PLANKS,S:STRING},SOCG);shaped(['GGG','GBG','ICI'],{G:GLASS,B:BUTTON,I:IINGOT,C:CHEST},GASHA);shaped(['SW ',' W '],{S:STRING,W:WOOL},DOLL,2);shaped(['PGP','WLW','PPP'],{P:PLANKS,G:GLASS,W:WIRE,L:LAMP},ARCAB);shaped(['CSC','SKS','CSC'],{C:COBBLE,S:SAND,K:COALI},ROAD,16);shaped(['RMR'],{R:ROAD,M:BONEMEAL},ROADL,2);shaped(['MRM'],{R:ROAD,M:BONEMEAL},ROADX);shaped(['  S','II ','II '],{I:IINGOT,S:STICK},PAVER);shaped(['PPP',' B ','I I'],{P:PLANKS,B:LARMOR+3,I:IINGOT},SNBD);shaped(['RPR','WSW','WWW'],{R:ROCKET,P:PAPER,S:POWDER,W:PLANKS},FWBOX,2);shaped(['PPG','S B'],{P:PLANKS,G:GLASS,S:STRING,B:BOTTLE},WGUN);shaped(['IGI','IFI','L L'],{I:IINGOT,G:GLASS,F:FURNACE,L:LEATHER},BUGGY);shaped(['DII','DFC','III'],{D:DIAMOND,I:IINGOT,F:FURNACE,C:CART},DRILL);shaped(['WWW','S S','PBP'],{W:WOOL,S:STICK,P:PLANKS,B:CHEST},STALL);shaped(['ICI','WBW','III'],{I:IINGOT,C:CRAFT,W:WIRE,B:CHEST},AUTOC);[APPLE,PEACH,ORANGE,CHERRY].forEach((f,k)=>shaped(['F','S','F'],{F:f,S:SAPLING},FSAP+k));shaped(['SP','SP','S '],{S:STICK,P:PAPER},RFLAG);[IINGOT,DIAMOND].forEach((M,i)=>{shaped(['  M',' S ','S  '],{M,S:STICK},SPEAR+i);shaped(['MG','S '],{M,G:GINGOT,S:STICK},DAGGER+i);shaped(['MMM','MSM',' S '],{M,S:STICK},HAMMER+i)});shaped(['SIS','XBX',' S '],{S:STICK,I:IINGOT,X:STRING,B:BOW},XBOW);shaped(['EE','EG'],{E:ESHARD,G:GHORN},EHORN);shaped(['V','V','D'],{V:VSHD,D:DTOOL+3},VBLADE);for(let k=0;k<4;k++)shaped([' V ','VAV'],{V:VSHD,A:DARMOR+k},SARM+k);shaped(['VVV',' D ',' S '],{V:VSHD,D:DIAMOND,S:STICK},VPICK);shaped(['V V','VGV','V V'],{V:VSHD,G:GLIDER},VWING);shaped([' I ','IBI'],{I:IINGOT,B:BUCKET},SPRINK);shaped(['IHI','IWI','III'],{I:IINGOT,H:HOE+2,W:WIRE},HARV);shaped(['P P','PWP'],{P:PLANKS,W:WHEATI},TROUGH);shaped([' S ','SCS',' S '],{S:SHARD,C:COMPASS},RCOMPASS);shaped(['H'],{H:HONEY},SUGAR,3);shaped(['PG'],{P:PEARL,G:GLOWDUST},SEYE);shaped(['SP'],{S:STRING,P:PAPER},NAMETAG);shaped(['I','T'],{I:IINGOT,T:TORCH},LANTERN,2);shaped(['GSG','GGG'],{G:GINGOT,S:STICK},BELL);shaped(['B','B'],{B:BAMBOO},STICK,2);shaped(['BBB',' I ','III'],{B:IRONBLK,I:IINGOT},ANVIL);shaped(['B B',' B '],{B:BRICK},FPOT);shaped(['F','I','S'],{F:FEATHER,I:IINGOT,S:STICK},BRUSH);shaped(['S S',' S '],{S:SHERD},FPOT);shaped(['IW'],{I:INK,W:WOOL},KWOOL);shaped(['GG','GG'],{G:GBERRY},TORCH,2);shaped(['II','II'],{I:CINGOT},CU0);shaped(['S','H'],{S:STRING,H:HONEY},CANDLE,2);shaped(['PPP','PPP'],{P:PLANKS},TRAPD,2);shaped(['PSP','P P','PSP'],{P:PLANKS,S:SLAB_P},BARREL);shaped(['SSS',' S ','SBS'],{S:STICK,B:SLAB_S},STAND);shaped(['PPP','BBB','PPP'],{P:PLANKS,B:BOOKI},BOOKSH);shaped(['GGG','QQQ','SSS'],{G:GLASS,Q:QUARTZ,S:SLAB_S},DAYSEN);shaped([' W ','WFW',' W '],{W:WIRE,F:WHEATI},TARGET);shaped(['I I','I I','III'],{I:IINGOT},CAUL);shaped(['I I','IFI','CCC'],{I:IINGOT,F:CAMPFIRE,C:COBBLE},COOKPOT);shaped([' P ','SWS',' S '],{P:PUMPKIN,S:STICK,W:WHEATI},SCARE);shaped(['CCC','CBC','CWC'],{C:COBBLE,B:BOW,W:WIRE},DISP);shaped(['CCC','WWQ','CCC'],{C:COBBLE,W:WIRE,Q:QUARTZ},OBSV);shaped([' G ','GWG',' G '],{G:GINGOT,W:WIRE},CLOCK);shaped(['P P','PPP','I I'],{P:PLANKS,I:IINGOT},SLED);shaped(['SPS','PSP',' T '],{S:STICK,P:PAPER,T:STRING},KITE);[WOOL,RWOOL,YWOOL,BWOOL,GWOOL,KWOOL].forEach((w,k)=>shaped(['WWW','WWW',' S '],{W:w,S:STICK},BANNER+k));shaped(['PPP','L  '],{P:PAPER,L:LEATHER},BOOKI);shaped(['SBS','P P'],{S:STICK,B:SLAB_S,P:PLANKS},GRIND);shaped(['PPP','CIC','CWC'],{P:PLANKS,C:COBBLE,I:IINGOT,W:WIRE},PISTON);[WOOL,RWOOL,YWOOL,BWOOL,GWOOL,KWOOL].forEach((w,k)=>shaped(['WW'],{W:w},CARPET+k,3));shaped(['B'],{B:CU0},CINGOT,4);shaped(['I','I','I'],{I:CINGOT},LROD);shaped(['SSS','S S'],{S:SCUTE},TSHELL);shaped(['BSB','B B','B B'],{B:BAMBOO,S:STRING},SCAFF,6);shaped(['I','I','I'],{I:IINGOT},LROD);shaped(['I I','ICI',' I '],{I:IINGOT,C:CHEST},HOPPER);shaped(['SS','SS'],{S:SNOWBALL},SNOWB);shaped(['PGP','GPG','PGP'],{P:PRISM,G:GLOWDUST},SEALAN,2);shaped(['WWW','SCS','PPP'],{W:WOOL,S:STRING,C:CAMPFIRE,P:PLANKS},BALLOON);shaped(['P P','P P','PPP'],{P:SLAB_P},COMPOSTER);shaped(['GGG','GEG','OOO'],{G:GLASS,E:SEYE,O:OBSIDIAN},BEACON);shaped(['I','I'],{I:IINGOT},CHAIN,4);shaped(['OOO','OEO','OOO'],{O:OBSIDIAN,E:SEYE},VCHEST);shaped(['MMM','SES','WWW'],{M:MILK,S:SUGAR,E:EGG,W:WHEATI},CAKE);shaped(['SS','SS'],{S:STONE},SBRICK,4);shaped(['B'],{B:SNOWB},SNOW);shaped(['SSS','SLS','SSS'],{S:STICK,L:LEATHER},FRAME);shaped(['PPP','PDP','PPP'],{P:PLANKS,D:DIAMOND},JUKEBOX);shaped(['III','III','III'],{I:IINGOT},IRONBLK);shaped(['B'],{B:IRONBLK},IINGOT,9);shaped(['SS','SS'],{S:SAND},SANDSTONE,4);shaped(['S','S'],{S:SANDSTONE},CSAND);for(const c of[COALI,CHARCOAL])shaped([' S ','SCS','LLL'],{S:STICK,C:c,L:LOG},CAMPFIRE);shaped(['S','G','G'],{S:SHARD,G:GINGOT},SPYGLASS);shaped(['SS','SS'],{S:SHARD},AMETHYST);shaped(['GSG','SBS','GSG'],{G:GLASS,S:SHARD,B:GLOW},LAMP);shaped(['PIP','PPP',' P '],{P:PLANKS,I:IINGOT},SHIELD);shaped(['PPP','PCP','PPP'],{P:PAPER,C:COMPASS},MAP);shaped(['SWS','WLW','W W'],{S:STICK,W:WOOL,L:LEATHER},GLIDER);shaped(['P','G'],{P:PAPER,G:POWDER},ROCKET,3);shaped(['SSS','SSS','SSS'],{S:SLIMEBALL},SLIMEBLK);shaped(['B'],{B:SLIMEBLK},SLIMEBALL,9);shaped(['PPP','PPP',' S '],{P:PLANKS,S:STICK},SIGN,3);shaped(['SSS','SWS','SSS'],{S:STICK,W:WOOL},PAINTING);shaped(['C','D','S'],{C:CORE,D:DIAMOND,S:STICK},CSWORD);shaped(['G G',' G '],{G:GLASS},BOTTLE,3);shaped([' I ','CCC'],{I:IINGOT,C:COBBLE},BREW);shaped(['T'],{T:STONE},BUTTON);shaped(['TT'],{T:STONE},PLATE);shaped([' W ','WTW',' W '],{W:WIRE,T:TORCH},LAMP);
shaped(['C','S','F'],{C:COBBLE,S:STICK,F:FEATHER},ARROW,4);
shaped(['I ',' C'],{I:IINGOT,C:COALI},FIRE);shaped(['GG','GG'],{G:GLOWDUST},GLOW);shaped(['QQ','QQ'],{Q:QUARTZ},QBRICK);
[['MMM','M M'],['M M','MMM','MMM'],['MMM','M M','M M'],['M M','M M']].forEach((pat,k)=>shaped(pat,{M:LEATHER},LARMOR+k));[['MMM','M M'],['M M','MMM','MMM'],['MMM','M M','M M'],['M M','M M']].forEach((pat,k)=>shaped(pat,{M:MPETAL},MROBE+k));shaped(['PS'],{P:PUMPKIN,S:SUGAR},PIE);shaped(['P','T'],{P:PUMPKIN,T:TORCH},JACKO);shaped(['RB'],{R:MUSH_R,B:MUSH_B},STEW);shaped(['GG'],{G:GSHROOM},GSTEW);shaped(['MMM','MGM','MMM'],{M:MANASHARD,G:GLOWDUST},MLAMP,2);shaped(['GGG','GMG','GGG'],{G:GLASS,M:MANASHARD},AGLASS,8);shaped(['SS','SP'],{S:SBRICK,P:MPETAL},MBRICK,4);shaped(['MWM','BCB','BBB'],{M:MANASHARD,W:WBUCKET,B:MBRICK,C:MCRYST},MWELL);shaped([' G ','PBP'],{G:GLOWDUST,P:MPETAL,B:BOTTLE},FBOTTLE);shaped(['MCM'],{M:MANASHARD,C:COALI},RUNE_F,2);shaped(['MCM'],{M:MANASHARD,C:SNOWBALL},RUNE_I,2);shaped(['MCM'],{M:MANASHARD,C:GINGOT},RUNE_L,2);
shaped(['MMM',' S ',' S '],{M:DIAMOND,S:STICK},DTOOL);
shaped(['MM','MS',' S'],{M:DIAMOND,S:STICK},DTOOL+1);
shaped(['M','S','S'],{M:DIAMOND,S:STICK},DTOOL+2);
shaped(['M','M','S'],{M:DIAMOND,S:STICK},DTOOL+3);
shaped(['MM',' S',' S'],{M:DIAMOND,S:STICK},DTOOL+4);
[['MMM','M M'],['M M','MMM','MMM'],['MMM','M M','M M'],['M M','M M']].forEach((pat,k)=>shaped(pat,{M:DIAMOND},DARMOR+k));
shaped(['C','S'],{C:CHARCOAL,S:STICK},TORCH,4);
for(const[m,t]of[[PLANKS,0],[COBBLE,1],[IINGOT,2]]){
  shaped(['MMM',' S ',' S '],{M:m,S:STICK},WPICK+t);
  shaped(['MM','MS',' S'],{M:m,S:STICK},WAXE+t);
  shaped(['M','S','S'],{M:m,S:STICK},WSHOV+t);
  shaped(['M','M','S'],{M:m,S:STICK},WSWORD+t)}
function matchRecipe(){
  const W=craftSize;let r0=W,r1=-1,c0=W,c1=-1;
  for(let r=0;r<W;r++)for(let c=0;c<W;c++)if(cgrid[r*W+c]){r0=Math.min(r0,r);r1=Math.max(r1,r);c0=Math.min(c0,c);c1=Math.max(c1,c)}
  if(r1<0)return null;const h=r1-r0+1,w=c1-c0+1;
  // 修理：兩個同種、有耐久的工具合成一個，耐久相加再多 10%（附魔會消失）
  const fill=cgrid.slice(0,W*W).filter(Boolean);
  if(fill.length===2&&fill[0].id===fill[1].id&&IT[fill[0].id]&&IT[fill[0].id].dur&&fill[0].n===1&&fill[1].n===1){const mx=IT[fill[0].id].dur;
    return{out:fill[0].id,n:1,d:Math.min(mx,fill[0].d+fill[1].d+Math.floor(mx*.1)),repair:true}}
  for(const eq of[false,true])for(const rc of RECIPES){if(rc.pat.length!==h||rc.pat[0].length!==w)continue;
    for(const mir of[false,true]){let ok=true;
      for(let r=0;r<h&&ok;r++)for(let c=0;c<w;c++){const ch=rc.pat[r][mir?w-1-c:c],cell=cgrid[(r0+r)*W+c0+c],want=ch===' '?0:rc.key[ch];
        if(want!==(cell?cell.id:0)&&!(eq&&cell&&asId(cell.id,want))){ok=false;break}}
      if(ok)return rc}}
  return null}
function outStack(r){const s=mkStack(r.out,r.n);if(r.d!=null)s.d=r.d;if(r.up){const q=cgrid.find(c=>c&&c.e);if(q)s.e=structuredClone(q.e)}return s}
function consumeGrid(){for(let i=0;i<9;i++){const s=cgrid[i];if(s){s.n--;if(s.n<=0)cgrid[i]=null}}}

/* ---------- 快捷列 ---------- */
const bar=$('#bar');
function stackHTML(s,size){
  if(!s)return'';let h=`<img src="${iconURL(s.id,size)}" alt="">`;
  if(s.e)h+='<span class="gl"></span>';
  if(s.n>1)h+=`<span class="n">${s.n|0}</span>`;
  if(s.d!=null){const mx=IT[s.id].dur,f=s.d/mx;if(f<1)h+=`<span class="du"><i style="width:${(f*100).toFixed(0)}%;background:hsl(${(f*120)|0},80%,50%)"></i></span>`}
  return h}
function drawBar(){let h='';for(let i=0;i<9;i++)h+=`<div class="slot${i===slot?' on':''}"><b>${i+1}</b>${stackHTML(inv[i],48)}</div>`;bar.innerHTML=h}
let labelT=0;function showLabel(){const l=$('#label'),s=inv[slot];l.textContent=s?iname(s.id)+(s.e?'（'+enchText(s)+'）':''):'';l.style.opacity=s?1:0;clearTimeout(labelT);labelT=setTimeout(()=>l.style.opacity=0,1400)}
/* 提示文字：停留時間看字數。還沒顯示完就來了新的，舊的會移到下面一行繼續顯示；金色的重要訊息不會被一般訊息擠掉 */
let toastS='',toastBS='',toastT=0,toastBT=0,toastEnd=0,toastBEnd=0;const toastMs=(s,gold)=>Math.min(4600,Math.max(1800,1100+String(s).length*85))+(gold?500:0);
function toastBelow(s,gold,ms){let b=$('#toastb');const now=performance.now(),t=$('#toast');if(!b){b=document.createElement('div');b.id='toastb';t.after(b)}else if(toastBEnd>now&&b.classList.contains('gold')&&!gold)return;
  b.textContent=toastBS=s;b.classList.toggle('gold',gold);b.style.opacity=1;toastBEnd=now+ms;clearTimeout(toastBT);toastBT=setTimeout(()=>b.style.opacity=0,ms)}
const toastOn=()=>performance.now()<Math.max(toastEnd,toastBEnd);
function toast(s,gold){const t=$('#toast'),now=performance.now(),left=toastEnd-now,old=toastS;toastS=String(s);if(left>350&&old&&old!==String(s))toastBelow(old,t.classList.contains('gold'),Math.max(1300,left));
  t.textContent=s;t.classList.toggle('gold',!!gold);t.style.opacity=1;const ms=toastMs(s,gold);toastEnd=now+ms;clearTimeout(toastT);toastT=setTimeout(()=>t.style.opacity=0,ms);const b=$('#toastb');if(b){if(toastBS===String(s)){b.style.opacity=0;toastBEnd=0}b.style.top=t.offsetTop+t.offsetHeight+6+'px'}}
function pick(i){slot=(i+9)%9;drawBar();showLabel()}
function refreshHUD(){drawBar();if(ui==='inv')renderInv();dirtySave=true}

/* ---------- 背包介面 ---------- */
const PAL=[];for(let b=1;b<NB;b++)if(BL[b]&&b!==BEDROCK&&!BL[b].hidden)PAL.push(b);for(const i in IT)PAL.push(+i);
const cellsInv=[],cellsC=[],cellsPal=[],cellsF=[],cellsCh=[],cellsArm=[];let cellOut=null,cellTrash=null,cellEn=null;
function mkCell(k,i,extra=''){const d=document.createElement('div');d.className='cell'+extra;d.dataset.k=k;d.dataset.i=i;return d}
{
  const ig=$('#ingrid'),ih=$('#inhot');
  for(let i=9;i<36;i++){const c=mkCell('inv',i);cellsInv[i]=c;ig.append(c)}
  for(let i=0;i<9;i++){const c=mkCell('inv',i);cellsInv[i]=c;ih.append(c)}
  const cg=$('#cgrid');for(let i=0;i<9;i++){const c=mkCell('c',i);cellsC[i]=c;cg.append(c)}
  cellOut=mkCell('out',0,' out');$('#cout').append(cellOut);
  const cp=$('#cpal');cellTrash=mkCell('trash',0,' trash');cellTrash.title='丟掉手上的物品';cp.append(cellTrash);
  // 圖示看得到才畫：一次畫完兩百多個會拖慢啟動，生存模式又用不到
  const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){const c=e.target;io.unobserve(c);c.innerHTML=`<img src="${iconURL(PAL[c.dataset.i],40)}" alt="">`}});
  PAL.forEach((id,i)=>{const c=mkCell('pal',i);cellsPal[i]=c;cp.append(c);io.observe(c)});
  for(let i=0;i<4;i++){cellsArm[i]=mkCell('arm',i);cellsArm[i].dataset.hint=ARMOR_SLOTS[i];$('#armcol').append(cellsArm[i])}
  for(let i=0;i<27;i++){cellsCh[i]=mkCell('ch',i);$('#chgrid').append(cellsCh[i])}
  cellEn=mkCell('en',0);$('#enin').append(cellEn);
  cellsF[0]=mkCell('f',0);$('#fin').append(cellsF[0]);cellsF[1]=mkCell('f',1);$('#ffuel').append(cellsF[1]);cellsF[2]=mkCell('f',2,' out');$('#fout').append(cellsF[2]);
}
function renderInv(){
  for(let i=0;i<36;i++)cellsInv[i].innerHTML=stackHTML(inv[i],40);
  const W=craftSize;$('#cgrid').className='grid g'+W;
  for(let i=0;i<9;i++){const c=cellsC[i];c.hidden=i>=W*W;c.innerHTML=stackHTML(cgrid[i],40)}
  const r=matchRecipe();cellOut.innerHTML=r?stackHTML(outStack(r),48):'';
  $('#armcol').hidden=!survival();for(let i=0;i<4;i++)cellsArm[i].innerHTML=stackHTML(armor[i],40);
  if(curChest)for(let i=0;i<27;i++)cellsCh[i].innerHTML=stackHTML(curChest.s[i],40);
  if(curFurn){for(let i=0;i<3;i++)cellsF[i].innerHTML=stackHTML(curFurn.s[i],40);renderFurnBars()}
  renderTrade();renderEnch();if(typeof renderBook==='function')renderBook();
  renderHeld();dirtySave=true}
function renderFurnBars(){if(!curFurn)return;$('#fflame').style.height=(curFurn.burn>0?curFurn.burn/curFurn.burnMax*100:0)+'%';$('#fprog').style.width=(curFurn.prog/SMELT_T*100)+'%'}
const heldEl=$('#held');let hx=0,hy=0;
function renderHeld(){heldEl.innerHTML=held?stackHTML(held,40):'';heldEl.style.display=held?'grid':'none';heldEl.style.left=hx+'px';heldEl.style.top=hy+'px'}
function openInv(size,furnKey,chestKey){
  curFurn=furnKey?getFurnace(furnKey):null;curChest=chestKey?(chestKey.s?chestKey:getChest(chestKey)):null;
  craftSize=size;$('#invtitle').textContent=curFurn?'熔爐':curChest?(curChest.bag?'背包袋':curChest.saddle?'鞍袋':curChest.bot?'機器人的袋子':'箱子'):size===3?'工作台':'背包';
  $('#craftbox').hidden=!!(curFurn||curChest||curTrade||curEnch);$('#furnbox').hidden=!curFurn;$('#chestbox').hidden=!curChest;
  $('#creative').hidden=survival()||!!(curFurn||curChest||curTrade||curEnch);$('#single').setAttribute('aria-pressed',single);$('#single').classList.toggle('on',single);
  renderInv();setUI('inv')}
function closeInv(){
  for(let i=0;i<9;i++)if(cgrid[i]){const l=addItem(cgrid[i].id,cgrid[i].n,cgrid[i].d,cgrid[i].e);if(l>0)spawnItem(cgrid[i].id,l,P.p.x,P.p.y+1.4,P.p.z,undefined,undefined,undefined,cgrid[i].d,cgrid[i].e);cgrid[i]=null}
  if(held){const l=addItem(held.id,held.n,held.d,held.e);if(l>0)spawnItem(held.id,l,P.p.x,P.p.y+1.4,P.p.z,undefined,undefined,undefined,held.d,held.e);held=null}
  if(enchSlot){const s=enchSlot,l=addItem(s.id,s.n,s.d,s.e);if(l>0)spawnItem(s.id,l,P.p.x,P.p.y+1.4,P.p.z,undefined,undefined,undefined,s.d,s.e);enchSlot=null}
  curFurn=null;curChest=null;curTrade=null;curEnch=false;$('#tip').style.display='none';renderHeld();refreshHUD()}
function clickOutput(shift){
  let r=matchRecipe();if(!r)return;
  if(shift){let k=0;while(r&&k++<64){const s=outStack(r),l=addItem(s.id,s.n,s.d,s.e);if(l>0){spawnItem(s.id,l,P.p.x,P.p.y+1.4,P.p.z,undefined,undefined,undefined,s.d,s.e)}consumeGrid();r=matchRecipe()}}
  else{const s=outStack(r);
    if(held){if(!sameKind(held,s)||held.n+s.n>maxStack(s.id))return;held.n+=s.n}else held=s;
    consumeGrid()}
  ST.crafts++;snd('craft');renderInv()}
function slotClick(k,i,btn,shift){
  if(k==='out')return clickOutput(shift);
  if(k==='pal'){const id=PAL[i];held=mkStack(id,btn===2||single?1:maxStack(id));renderInv();return}
  if(k==='trash'){held=null;renderInv();return}
  if(k==='en'){/* 附魔格：只放一件 */
    if(shift){if(enchSlot){const s=enchSlot,l=addItem(s.id,s.n,s.d,s.e);if(l<=0)enchSlot=null}renderInv();return}
    if(held&&held.n>1)return;const t=enchSlot;enchSlot=held;held=t;renderInv();return}
  if(k==='arm'){/* 盔甲格：只能放對應部位 */
    const a=armor[i];if(shift){if(a){const l=addItem(a.id,a.n,a.d,a.e);if(l<=0)armor[i]=null}renderInv();statsKey='';return}
    if(held&&!(IT[held.id]&&IT[held.id].armor&&IT[held.id].armor.slot===i))return;
    armor[i]=held;held=a;renderInv();statsKey='';snd('tool');return}
  if(shift&&k==='inv'&&inv[i]&&IT[inv[i].id]&&IT[inv[i].id].armor&&!armor[IT[inv[i].id].armor.slot]&&!curChest&&!curFurn){
    armor[IT[inv[i].id].armor.slot]=inv[i];inv[i]=null;renderInv();drawBar();statsKey='';snd('tool');return}
  const arr=k==='inv'?inv:k==='f'?curFurn.s:k==='ch'?curChest.s:cgrid;let s=arr[i];
  if(k==='f'&&i===2){/* 熔爐產出格只能拿 */
    if(!s)return;const n0=s.n;if(shift){const l=addItem(s.id,s.n);if(l<=0)arr[2]=null;else s.n=l}
    else if(!held){held=s;arr[2]=null}else if(sameKind(held,s)&&held.n+s.n<=maxStack(s.id)){held.n+=s.n;arr[2]=null}
    const took=n0-(arr[2]?arr[2].n:0);if(took>0)addXP(Math.ceil(took*.35));renderInv();return}
  if(shift&&s&&k==='inv'&&curFurn){/* 快速放進熔爐 */
    const to=SMELT[s.id]&&(!curFurn.s[0]||sameKind(curFurn.s[0],s))?0:FUEL[s.id]&&(!curFurn.s[1]||sameKind(curFurn.s[1],s))?1:-1;
    if(to>=0){const d=curFurn.s[to];if(!d){curFurn.s[to]=s;inv[i]=null}else{const t=Math.min(maxStack(s.id)-d.n,s.n);d.n+=t;s.n-=t;if(s.n<=0)inv[i]=null}renderInv();drawBar();return}}
  if(shift&&s&&k==='inv'&&curChest){/* 快速放進箱子 */
    const C=curChest.s,mx=maxStack(s.id);let n=s.n;
    if(s.d==null)for(let j=0;j<27&&n>0;j++){const o=C[j];if(o&&sameKind(o,s)&&o.n<mx){const t=Math.min(mx-o.n,n);o.n+=t;n-=t}}
    for(let j=0;j<27&&n>0;j++)if(!C[j]){C[j]={...s,n};n=0}
    if(n<=0)inv[i]=null;else s.n=n;renderInv();drawBar();return}
  if(shift&&s){
    if(k==='inv'){const rng_=i<9?[9,36]:[0,9];let n=s.n;const mx=maxStack(s.id);
      if(s.d==null)for(let j=rng_[0];j<rng_[1]&&n>0;j++){const o=inv[j];if(o&&sameKind(o,s)&&o.n<mx){const t=Math.min(mx-o.n,n);o.n+=t;n-=t}}
      for(let j=rng_[0];j<rng_[1]&&n>0;j++)if(!inv[j]){inv[j]={...s,n};n=0}
      if(n<=0)inv[i]=null;else s.n=n}
    else{const l=addItem(s.id,s.n,s.d,s.e);if(l<=0)arr[i]=null;else s.n=l}
    renderInv();refreshHUD();return}
  if(btn===2||single){
    if(!held){if(s){const h=Math.ceil(s.n/2);held={...s,n:h};s.n-=h;if(s.n<=0)arr[i]=null}}
    else if(!s){arr[i]={...held,n:1};held.n--}
    else if(sameKind(s,held)&&s.n<maxStack(s.id)){s.n++;held.n--}
    else{arr[i]=held;held=s}
    if(held&&held.n<=0)held=null}
  else{
    if(!held){held=s;arr[i]=null}
    else if(!s){arr[i]=held;held=null}
    else if(sameKind(s,held)){const t=Math.min(maxStack(s.id)-s.n,held.n);s.n+=t;held.n-=t;if(held.n<=0)held=null}
    else{arr[i]=held;held=s}}
  renderInv();drawBar()}
$('#inv').addEventListener('pointerdown',e=>{
  hx=e.clientX;hy=e.clientY;
  const eo=e.target.closest('.enop');if(eo){e.preventDefault();doEnchant(+eo.dataset.i);return}
  const tr=e.target.closest('.trow');if(tr){e.preventDefault();if(tr.dataset.q)doQuest();else if(tr.dataset.fg)frnGift(+tr.dataset.fg);else if(tr.dataset.i!=null)doTrade(+tr.dataset.i);return}
  const c=e.target.closest('.cell');
  if(!c){if(e.target===$('#inv')&&held&&e.button===0){/* 點面板外面：丟出手上物品 */const d=new THREE.Vector3();camera.getWorldDirection(d);spawnItem(held.id,held.n,P.p.x,P.p.y+1.4,P.p.z,d.x*5,2,d.z*5,held.d,held.e).thrown=true;held=null;renderInv()}return}
  e.preventDefault();slotClick(c.dataset.k,+c.dataset.i,e.button,e.shiftKey)});
$('#inv').addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('pointermove',e=>{if(ui!=='inv')return;hx=e.clientX;hy=e.clientY;heldEl.style.left=hx+'px';heldEl.style.top=hy+'px';
  const tip=$('#tip'),c=e.pointerType==='mouse'&&e.target.closest&&e.target.closest('.cell');let id=0;
  let st=null;
  if(c){const k=c.dataset.k,i=+c.dataset.i;const A=k==='ch'&&curChest?curChest.s:k==='f'&&curFurn?curFurn.s:k==='arm'?armor:k==='inv'?inv:k==='c'?cgrid:null;st=A?A[i]:k==='en'?enchSlot:null;id=st?st.id:k==='pal'?PAL[i]:k==='out'?(matchRecipe()||{}).out:0}
  if(id&&!held){const et=enchText(st);tip.textContent=iname(id)+(et?'（'+et+'）':'');tip.style.display='block';tip.style.left=(hx+14)+'px';tip.style.top=(hy-30)+'px'}else tip.style.display='none'});
$('#invclose').addEventListener('click',()=>setUI(null,true));
$('#single').addEventListener('click',()=>{single=!single;$('#single').setAttribute('aria-pressed',single);$('#single').classList.toggle('on',single)});
