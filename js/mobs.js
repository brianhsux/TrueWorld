'use strict';
/* ---------- 生物：豬、羊（被動），殭屍、蜘蛛（夜晚敵對） ---------- */
const mobs=[];let attackCool=0,spawnT=0,curMats=null;
function faceTex(draw){const c=document.createElement('canvas');c.width=c.height=8;const x=c.getContext('2d');draw(x);
  const t=new THREE.CanvasTexture(c);t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;return t}
const px8=(x,col,pts)=>{x.fillStyle=col;for(const[a,b,w=1,h=1]of pts)x.fillRect(a,b,w,h)};
const MOBDEF={
  pig:{name:'豬',hp:10,w:.9,h:.9,speed:1.5,body:0xeea2a2,
    face:faceTex(x=>{px8(x,'#eea2a2',[[0,0,8,8]]);px8(x,'#fff',[[1,2],[6,2]]);px8(x,'#222',[[2,2],[5,2]]);px8(x,'#d77f86',[[2,4,4,3]]);px8(x,'#8a3e48',[[3,5],[4,5]])}),
    drops:[[PORK,1,3]],sound:[180,120]},
  sheep:{name:'羊',hp:8,w:.9,h:1.2,speed:1.4,body:0xeeeee8,
    face:faceTex(x=>{px8(x,'#eeeee8',[[0,0,8,8]]);px8(x,'#cfb8a4',[[1,1,6,7]]);px8(x,'#fff',[[1,3],[6,3]]);px8(x,'#222',[[2,3],[5,3]]);px8(x,'#e6a0a8',[[3,6,2,1]])}),
    drops:[[MUTTON,1,2],[WOOL,1,2]],sound:[420,300]},
  hedgehog:{name:'刺蝟',hp:6,w:.45,h:.4,speed:1.1,body:0x8a6a4a,
    face:faceTex(x=>{px8(x,'#d8b890',[[0,0,8,8]]);px8(x,'#111',[[1,3],[6,3],[3,6,2,1]])}),
    drops:[[STRING,0,1]],sound:[1400,1100]},
  goat:{name:'山羊',hp:10,w:.8,h:1.2,speed:1.6,body:0xe8e4dc,
    face:faceTex(x=>{px8(x,'#e8e4dc',[[0,0,8,8]]);px8(x,'#111',[[1,3],[6,3]]);px8(x,'#c8c0b0',[[2,5,4,3]]);px8(x,'#8a7a66',[[3,7,2,1]])}),
    drops:[[MUTTON,1,2]],sound:[600,420]},
  reindeer:{name:'馴鹿',hp:14,w:.75,h:1.5,speed:1.5,body:0x8a6a4a,
    face:faceTex(x=>{px8(x,'#8a6a4a',[[0,0,8,8]]);px8(x,'#111',[[1,3],[6,3]]);px8(x,'#e8e0d0',[[2,5,4,3]]);px8(x,'#2a1a10',[[3,6,2,1]])}),drops:[[VENISON,1,2],[LEATHER,0,2]],sound:[420,300]},
  deer:{name:'鹿',hp:12,w:.7,h:1.5,speed:1.8,body:0xa8743e,
    face:faceTex(x=>{px8(x,'#a8743e',[[0,0,8,8]]);px8(x,'#111',[[1,3],[6,3]]);px8(x,'#e8d8c0',[[2,5,4,3]]);px8(x,'#2a1a10',[[3,6,2,1]])}),
    drops:[[VENISON,1,2],[LEATHER,0,1]],sound:[520,380]},
  horse:{name:'馬',hp:15,w:.9,h:1.6,speed:1.4,body:0x8a5a30,
    face:faceTex(x=>{px8(x,'#8a5a30',[[0,0,8,8]]);px8(x,'#3a2414',[[0,0,8,2]]);px8(x,'#111',[[1,3],[6,3]]);px8(x,'#6a4024',[[2,5,4,3]]);px8(x,'#2a1a10',[[3,6],[4,6]])}),
    drops:[[LEATHER,0,2]],sound:[320,180]},
  unicorn:{name:'獨角獸',hp:24,w:.9,h:1.6,speed:1.4,body:0xf4f2fa,
    face:faceTex(x=>{px8(x,'#f4f2fa',[[0,0,8,8]]);px8(x,'#ff70b0',[[0,0,8,2]]);px8(x,'#4060c0',[[1,3],[6,3]]);px8(x,'#e8d8f0',[[2,5,4,3]]);px8(x,'#b090c0',[[3,6],[4,6]])}),
    drops:[[LEATHER,0,2],[SUGAR,1,3]],sound:[520,300]},
  panda:{name:'熊貓',hp:20,w:1.1,h:1.25,speed:1.1,body:0xf2f2ee,
    face:faceTex(x=>{px8(x,'#f2f2ee',[[0,0,8,8]]);px8(x,'#1a1a1a',[[1,2,2,3],[5,2,2,3],[3,5,2,1]]);px8(x,'#fff',[[2,3],[5,3]]);px8(x,'#111',[[0,0,1,1],[7,0,1,1]])}),
    drops:[[BAMBOO,0,2]],sound:[200,150]},
  pbear:{name:'北極熊',hp:30,w:1.3,h:1.4,speed:1.6,body:0xf4f4f0,
    face:faceTex(x=>{px8(x,'#f4f4f0',[[0,0,8,8]]);px8(x,'#111',[[2,3],[5,3],[3,5,2,1]]);px8(x,'#ddd',[[2,5,4,3]])}),
    drops:[[FISH,0,2]],sound:[110,70]},
  turtle:{name:'海龜',hp:15,w:.9,h:.42,speed:.8,body:0x4a8a3a,
    face:faceTex(x=>{px8(x,'#7aa860',[[0,0,8,8]]);px8(x,'#111',[[1,3],[6,3]]);px8(x,'#5a8a48',[[2,6,4,1]])}),
    drops:[[SCUTE,0,1]],sound:[300,240]},
  frog:{name:'青蛙',hp:8,w:.5,h:.45,speed:1.8,body:0x5a8a3a,
    face:faceTex(x=>{px8(x,'#5a8a3a',[[0,0,8,8]]);px8(x,'#e8d070',[[0,1,3,2],[5,1,3,2]]);px8(x,'#111',[[1,1],[6,1]]);px8(x,'#c05050',[[1,5,6,1]])}),
    drops:[[SLIMEBALL,0,1]],sound:[180,120]},
  fox:{name:'狐狸',hp:10,w:.55,h:.7,speed:3.4,body:0xe07a30,
    face:faceTex(x=>{px8(x,'#e07a30',[[0,0,8,8]]);px8(x,'#f4f0e8',[[0,5,3,3],[5,5,3,3]]);px8(x,'#111',[[2,3],[5,3],[3,6,2,1]])}),
    drops:[[BERRY,0,1]],sound:[900,600]},
  camel:{name:'駱駝',hp:32,w:1.2,h:2.3,speed:1.2,body:0xc8a060,
    face:faceTex(x=>{px8(x,'#c8a060',[[0,0,8,8]]);px8(x,'#111',[[1,3],[6,3]]);px8(x,'#a88048',[[2,5,4,3]]);px8(x,'#5a4020',[[3,6],[4,6]])}),
    drops:[[LEATHER,0,2]],sound:[160,110]},
  cow:{name:'牛',hp:10,w:.9,h:1.4,speed:1.3,body:0x4a3020,
    face:faceTex(x=>{px8(x,'#4a3020',[[0,0,8,8]]);px8(x,'#f0f0ea',[[2,0,4,3]]);px8(x,'#fff',[[1,3],[6,3]]);px8(x,'#111',[[2,3],[5,3]]);px8(x,'#d8b8a8',[[2,5,4,3]]);px8(x,'#6a4a40',[[3,6],[4,6]])}),
    drops:[[BEEF,1,3],[LEATHER,0,2]],sound:[140,90]},
  moosh:{name:'蘑菇牛',hp:10,w:.9,h:1.4,speed:1.2,body:0xa82a20,
    face:faceTex(x=>{px8(x,'#a82a20',[[0,0,8,8]]);px8(x,'#f0f0ea',[[2,0,4,2]]);px8(x,'#fff',[[1,3],[6,3]]);px8(x,'#111',[[2,3],[5,3]]);px8(x,'#d8b8a8',[[2,5,4,3]]);px8(x,'#6a4a40',[[3,6],[4,6]])}),
    drops:[[BEEF,1,3],[MUSH_R,0,2]],sound:[130,85]},
  chicken:{name:'雞',hp:4,w:.45,h:.75,speed:1.6,body:0xf4f4f0,
    face:faceTex(x=>{px8(x,'#f4f4f0',[[0,0,8,8]]);px8(x,'#111',[[1,2],[6,2]]);px8(x,'#f0a020',[[2,3,4,2]]);px8(x,'#d02020',[[3,5,2,2]])}),
    drops:[[CHICKEN,1,1],[FEATHER,0,2]],sound:[1300,1000]},
  cat:{name:'貓',hp:10,w:.5,h:.7,speed:3.6,body:0xe0a050,
    face:faceTex(x=>{px8(x,'#e0a050',[[0,0,8,8]]);px8(x,'#b87830',[[0,0,8,1],[3,1,2,1]]);px8(x,'#40c040',[[1,3,2,2],[5,3,2,2]]);px8(x,'#111',[[2,3,1,2],[5,3,1,2]]);px8(x,'#f0a0a0',[[3,5,2,1]]);px8(x,'#fff',[[2,6,4,2]])}),
    drops:[[STRING,0,1]],sound:[900,700]},
  wolf:{name:'狼',hp:8,w:.6,h:.85,speed:3.2,body:0xcfcfcf,dmg:3,
    face:faceTex(x=>{px8(x,'#cfcfcf',[[0,0,8,8]]);px8(x,'#222',[[1,2],[6,2]]);px8(x,'#9a9a9a',[[2,4,4,3]]);px8(x,'#111',[[3,4,2,1]])}),
    drops:[],sound:[560,380],why:'被狼咬死了'},
  villager:{name:'村民',hp:20,w:.6,h:1.95,speed:1.3,body:0x8a5a2b,
    face:faceTex(x=>{px8(x,'#c69c7c',[[0,0,8,8]]);px8(x,'#3a2a1a',[[1,2,6,1]]);px8(x,'#fff',[[1,3],[5,3]]);px8(x,'#2a8a3a',[[2,3],[6,3]]);px8(x,'#a87c5c',[[3,3,2,4]]);px8(x,'#6a4a3a',[[2,7,4,1]])}),
    drops:[],sound:[300,220]},
  mimic:{name:'寶箱怪',hp:26,w:.9,h:.9,speed:2.4,hostile:1,dmg:5,body:0x9a6a3a,
    face:faceTex(x=>{px8(x,'#9a6a3a',[[0,0,8,8]]);px8(x,'#5a3a1a',[[0,3,8,1]]);px8(x,'#c8c8c8',[[3,2,2,2]])}),
    drops:[],sound:[160,90],why:'被寶箱怪咬倒了'},
  treant:{name:'樹人',hp:60,w:1.2,h:3.2,speed:1.7,hostile:1,dmg:6,body:0x6a4a2a,
    face:faceTex(x=>{px8(x,'#5a3e22',[[0,0,8,8]]);px8(x,'#3a2612',[[0,2,8,1],[1,6,6,1]]);px8(x,'#ffe070',[[1,3,2,2],[5,3,2,2]]);px8(x,'#241608',[[3,5,2,2]])}),
    drops:[[LOG,4,9],[SAPLING,2,4],[APPLE,1,3]],sound:[110,70],why:'被憤怒的樹人打倒了'},
  yeti:{name:'雪怪',hp:44,w:1.1,h:2.6,speed:2.4,hostile:1,dmg:5,ranged:1,snow:1,body:0xeef2f6,skin:0xe2e8ee,pants:0xdde4ea,
    face:faceTex(x=>{px8(x,'#eef2f6',[[0,0,8,8]]);px8(x,'#8a9aa8',[[1,2,6,5]]);px8(x,'#101418',[[2,3],[5,3]]);px8(x,'#40505c',[[2,5,4,1]]);px8(x,'#fff',[[2,6],[5,6]])}),
    drops:[[WOOL,2,5],[DIAMOND,0,1],[PICE,1,3]],sound:[160,90],why:'被雪怪打倒了'},
  witch:{name:'女巫',hp:26,w:.6,h:1.95,speed:2.2,hostile:1,dmg:2,ranged:1,potion:1,body:0x4a2a5a,skin:0x9ab080,pants:0x2e1a38,
    face:faceTex(x=>{px8(x,'#9ab080',[[0,0,8,8]]);px8(x,'#2a1a2a',[[1,3],[6,3]]);px8(x,'#6a8a50',[[3,4,2,3]]);px8(x,'#5a3a2a',[[2,7,4,1]])}),
    drops:[[BOTTLE,0,2],[GLOWDUST,0,2],[SUGAR,0,2],[PO_HEAL,0,1]],sound:[620,420],why:'被女巫打倒了'},
  zombie:{name:'殭屍',hp:20,w:.6,h:1.9,speed:2.7,hostile:1,dmg:3,body:0x3a8f8f,
    face:faceTex(x=>{px8(x,'#5d9b52',[[0,0,8,8]]);px8(x,'#2e5a2a',[[1,3,2,2],[5,3,2,2]]);px8(x,'#000',[[2,3],[5,3]]);px8(x,'#3f6e38',[[2,6,4,1]])}),
    drops:[[ROTTEN,0,2]],sound:[110,70],why:'被殭屍打倒了'},
  redboar:{name:'緋紅野豬',hp:28,w:1.1,h:1.2,speed:3.3,hostile:1,dmg:5,body:0x8a4438,
    face:faceTex(x=>{px8(x,'#9a5044',[[0,0,8,8]]);px8(x,'#ffd860',[[1,2],[6,2]]);px8(x,'#5a2420',[[2,4,4,3]]);px8(x,'#f0e8d8',[[1,5],[6,5],[1,6],[6,6]]);px8(x,'#2a0e0c',[[3,5],[4,5]])}),
    drops:[[PORK,1,3],[LEATHER,0,2]],sound:[130,80],why:'被緋紅野豬撞飛了'},
  mslime:{name:'熔岩史萊姆',hp:18,w:1,h:1,speed:3.4,hostile:1,dmg:4,body:0x5a1a0c,slime:1,fire:1,drops:[[GLOWDUST,0,2],[SLIMEBALL,0,1],[POWDER,0,1]],sound:[220,120],why:'被熔岩史萊姆壓扁了'},
  kraken:{name:'海怪',hp:240,w:2.2,h:2.6,speed:2.5,hostile:1,boss:1,swim:1,dmg:10,body:0x7a3a5e,drops:[],sound:[60,38],why:'被海怪擊倒了'},
  mummy:{name:'木乃伊',hp:26,w:.6,h:1.9,speed:2.7,hostile:1,dmg:5,body:0xd6c69a,skin:0xcdbb8c,pants:0xbfae80,face:faceTex(x=>{px8(x,'#d6c69a',[[0,0,8,8]]);px8(x,'#b09e70',[[0,1,8,1],[0,4,5,1],[3,6,5,1]]);px8(x,'#2a2010',[[1,2,2,2],[5,2,2,2]]);px8(x,'#ffb040',[[2,3],[5,3]])}),drops:[[ROTTEN,0,2],[STRING,0,2],[GINGOT,0,1]],sound:[110,70],why:'被木乃伊抓倒了'},
  fknight:{name:'冰霜守衛',hp:32,w:.7,h:2,speed:2.6,hostile:1,dmg:5,body:0x8ec4e4,skin:0xc4e6f8,pants:0x4a7296,face:faceTex(x=>{px8(x,'#a8d4ee',[[0,0,8,8]]);px8(x,'#5c8cb0',[[0,0,8,2],[0,2,1,6],[7,2,1,6],[3,4,2,4]]);px8(x,'#16283c',[[1,3,6,1]]);px8(x,'#e8fbff',[[2,3],[5,3]])}),drops:[[PICE,0,2],[IINGOT,0,1],[TORCH,1,2]],sound:[420,240],why:'被冰霜守衛打倒了'},
  fqueen:{name:'冰霜女王',hp:260,w:.8,h:2.6,speed:2.5,hostile:1,dmg:7,boss:1,body:0xbfe4fa,skin:0xd8eefa,pants:0x6aa6d8,face:faceTex(x=>{px8(x,'#dcf0fb',[[0,0,8,8]]);px8(x,'#f4fbff',[[0,0,8,2],[0,2,1,5],[7,2,1,5]]);px8(x,'#2a6ad0',[[2,3],[5,3]]);px8(x,'#8ab8dc',[[2,2],[5,2]]);px8(x,'#5a84c0',[[3,6,2,1]])}),scale:1.28,drops:[[PICE,2,4]],sound:[660,330],why:'被冰霜女王打倒了'},
  qwar:{name:'豹紋戰士',hp:28,w:.6,h:1.95,speed:3.1,hostile:1,dmg:5,body:0xd8a24a,skin:0x9a6238,pants:0x2f7a58,face:faceTex(x=>{px8(x,'#9a6238',[[0,0,8,8]]);px8(x,'#d8a24a',[[0,0,8,3],[0,3,1,3],[7,3,1,3]]);px8(x,'#3a2412',[[1,1],[4,0],[6,1],[3,2],[0,4]]);px8(x,'#f4f0dc',[[1,4,2,1],[5,4,2,1]]);px8(x,'#1a120a',[[2,4],[5,4]]);px8(x,'#c83c30',[[1,5,2,1],[5,5,2,1]])}),drops:[[QNEED,1,4],[GINGOT,0,1],[LEATHER,0,1]],sound:[260,140],why:'被豹紋戰士打倒了'},
  quetz:{name:'羽蛇神',hp:330,w:1.5,h:1.5,speed:4,hostile:1,dmg:8,boss:1,free:1,body:0x34b07a,drops:[[QFTH,0,0]],scale:1.25,sound:[180,90],why:'被羽蛇神打倒了'},
  pharaoh:{name:'法老王',hp:240,w:.8,h:2.5,speed:2.9,hostile:1,dmg:7,boss:1,body:0xe8dcb4,skin:0xc89a5a,pants:0xd8b050,face:faceTex(x=>{px8(x,'#f0c050',[[0,0,8,8]]);px8(x,'#2c54be',[[0,0,1,8],[7,0,1,8],[2,0],[5,0]]);px8(x,'#141828',[[2,3,2,1],[4,3,2,1]]);px8(x,'#60f0d0',[[2,3],[5,3]]);px8(x,'#96542a',[[3,6,2,1]])}),scale:1.28,drops:[[BONE,2,4]],sound:[90,50],why:'被法老王打倒了'},
  ebeast:{name:'回聲獸',hp:150,w:1.1,h:2.75,speed:4.3,hostile:1,dmg:13,body:0x2a6a7c,skin:0x3a8494,pants:0x1c4a58,face:faceTex(x=>{px8(x,'#2f7080',[[0,0,8,8]]);px8(x,'#1c4a58',[[0,0,8,2],[1,3,2,1],[5,3,2,1]]);px8(x,'#07181e',[[1,5,6,2]]);px8(x,'#4ff0e0',[[1,5,1,1],[3,5,1,1],[5,5,1,1],[2,6,1,1],[4,6,1,1],[6,6,1,1]])}),scale:1.4,drops:[[ESHARD,3,5],[DIAMOND,1,2]],sound:[70,40],why:'被回聲獸擊倒了'},
  vslime:{name:'虛空泡泡',hp:24,w:1,h:1,speed:3.6,hostile:1,dmg:5,body:0x7a5cd8,slime:1,drops:[[VSHD,0,1],[SLIMEBALL,0,1]],sound:[420,240],why:'被虛空泡泡壓扁了'},
  ashkin:{name:'灰燼住民',hp:24,w:.6,h:1.9,speed:1.6,fire:1,body:0x6a5040,skin:0xc89a80,pants:0x3a2a24,
    face:faceTex(x=>{px8(x,'#c89a80',[[0,0,8,8]]);px8(x,'#fff',[[1,3],[6,3]]);px8(x,'#3a1a10',[[2,3],[5,3]]);px8(x,'#a87860',[[2,4,4,2]]);px8(x,'#5a2a1c',[[3,5],[4,5]]);px8(x,'#e8c040',[[0,1,8,1]])}),
    drops:[[GINGOT,0,1]],sound:[240,170]},
  ghoul:{name:'灰燼怪',hp:20,w:.6,h:1.9,speed:2.7,hostile:1,dmg:4,body:0x5a1c12,skin:0xc04a22,pants:0x2a120c,fire:1,
    face:faceTex(x=>{px8(x,'#c04a22',[[0,0,8,8]]);px8(x,'#ffd040',[[1,3,2,1],[5,3,2,1]]);px8(x,'#3a0a04',[[2,6,4,1]]);px8(x,'#ff8a20',[[3,6],[4,6]])}),
    drops:[[GLOWDUST,0,2],[QUARTZ,0,1]],sound:[160,80],why:'被灰燼怪燒倒了'},
  cgolem:{name:'水晶魔像',hp:70,w:1.1,h:2.6,speed:1.9,body:0x8a6ad8,skin:0xb8a0f0,pants:0x6a4ab8,scale:1.3,
    face:faceTex(x=>{px8(x,'#b8a0f0',[[0,0,8,8]]);px8(x,'#7a5ac8',[[0,2,8,1]]);px8(x,'#7ff',[[2,3],[5,3]]);px8(x,'#a088e0',[[3,4,2,3]])}),
    drops:[[AMETHYST,2,4],[MANASHARD,2,4]],sound:[160,240]},
  irong:{name:'鐵魔像',hp:60,w:1.1,h:2.6,speed:1.6,body:0xd8d4cc,skin:0xc8c4bc,pants:0xb0aca4,scale:1.4,
    face:faceTex(x=>{px8(x,'#c8c4bc',[[0,0,8,8]]);px8(x,'#8a8680',[[0,2,8,1]]);px8(x,'#b02020',[[2,3],[5,3]]);px8(x,'#a09c94',[[3,4,2,3]]);px8(x,'#5a8a3a',[[1,6],[6,5]])}),
    drops:[[IINGOT,3,5]],sound:[110,70]},
  dragon:{name:'虛空龍',hp:200,w:3,h:2.4,speed:10,body:0x1c1424,free:1,boss:1,
    face:faceTex(x=>{px8(x,'#1c1424',[[0,0,8,8]]);px8(x,'#d060ff',[[1,3,2,1],[5,3,2,1]]);px8(x,'#2c2034',[[2,6,4,2]])}),
    drops:[],sound:[70,45]},
  crystal:{name:'虛空水晶',hp:1,w:1,h:2,speed:0,body:0x2a2a2a,free:1,drops:[],sound:[1600,1200]},
  shade:{name:'暗影行者',hp:30,w:.6,h:2.9,speed:3.4,hostile:1,dmg:5,body:0x141018,why:'被暗影行者打死了',
    face:faceTex(x=>{px8(x,'#141018',[[0,0,8,8]]);px8(x,'#c060ff',[[1,4,2,1],[5,4,2,1]]);px8(x,'#f0c0ff',[[1,4],[6,4]])}),
    drops:[[PEARL,0,1]],sound:[90,60]},
  snowg:{name:'雪人',hp:4,w:.6,h:1.9,speed:1.2,body:0xf4f8ff,
    face:faceTex(x=>{px8(x,'#e07a20',[[0,0,8,8]]);px8(x,'#3a2006',[[1,2,2,2],[5,2,2,2],[1,5],[2,6],[3,6],[4,6],[5,6],[6,5]]);px8(x,'#ffc040',[[2,3],[5,3]])}),
    drops:[[SNOWBALL,0,4]],sound:[900,600]},
  colossus:{name:'水晶巨像',hp:220,w:1.2,h:3,speed:1.9,hostile:1,dmg:8,body:0x88d4f8,skin:0xd0f4ff,pants:0x8070d0,boss:1,scale:1.8,
    face:faceTex(x=>{px8(x,'#8ad0f0',[[0,0,8,8]]);px8(x,'#c8f4ff',[[0,0,8,2]]);px8(x,'#ffffff',[[1,3,2,2],[5,3,2,2]]);px8(x,'#40a0ff',[[2,4],[6,4]]);px8(x,'#5070c0',[[2,6,4,1]])}),
    drops:[],sound:[180,120],why:'被水晶巨像擊碎了'},
  golem:{name:'熔岩巨像',hp:120,w:1.1,h:3,speed:2,hostile:1,dmg:7,body:0x8a4a30,skin:0xff8a30,pants:0x5a2a1a,fire:1,boss:1,scale:1.6,
    face:faceTex(x=>{px8(x,'#3a2420',[[0,0,8,8]]);px8(x,'#ff7a20',[[1,2,2,2],[5,2,2,2],[2,5,4,1]]);px8(x,'#ffd060',[[1,2],[5,2]]);px8(x,'#ff5010',[[0,7,8,1],[3,0,2,1]])}),
    drops:[[CORE,1,1],[QUARTZ,4,8],[GLOWDUST,4,8]],sound:[90,50],why:'被熔岩巨像打倒了'},
  dolphin:{name:'海豚',hp:10,w:.9,h:.6,speed:3.4,body:0x7a8ea4,amb:1,swim:1,drops:[[FISH,1,2]],sound:[1400,1800]},
  raccoon:{name:'浣熊',hp:10,w:.5,h:.5,speed:3.6,body:0x7a7a80,
    face:faceTex(x=>{px8(x,'#7a7a80',[[0,0,8,8]]);px8(x,'#e8e8ea',[[0,2,8,1],[3,5,2,3]]);px8(x,'#1a1a1e',[[0,3,3,2],[5,3,3,2],[3,6,2,1]]);px8(x,'#eee',[[1,3],[6,3]])}),
    drops:[],sound:[1100,800]},
  snail:{name:'蝸牛',hp:6,w:.4,h:.4,speed:.35,body:0xb8a890,drops:[[SLIMEBALL,0,2]],sound:[400,380]},
  snake:{name:'蛇',hp:6,w:.35,h:.2,speed:1.1,body:0x4a7a30,drops:[[STRING,0,1]],sound:[2400,1800]},
  lizard:{name:'蜥蜴',hp:5,w:.4,h:.25,speed:2.6,body:0x8aa840,
    face:faceTex(x=>{px8(x,'#8aa840',[[0,0,8,8]]);px8(x,'#111',[[1,3],[6,3]]);px8(x,'#5a7a28',[[2,6,4,1]])}),drops:[],sound:[1200,900]},
  tumble:{name:'風滾草',hp:1,w:.8,h:.8,speed:3.2,body:0xa08850,drops:[[STICK,1,3],[SEEDS,0,2]],sound:[300,260]},
  ginger:{name:'薑餅人',hp:4,w:.4,h:.9,speed:3.4,body:0xb46c34,
    face:faceTex(x=>{px8(x,'#b46c34',[[0,0,8,8]]);px8(x,'#fff',[[1,3],[6,3],[2,5,4,1]])}),drops:[[GINGER,1,2]],sound:[1400,1700]},
  peacock:{name:'孔雀',hp:8,w:.5,h:1,speed:1.2,body:0x1a5ab0,
    face:faceTex(x=>{px8(x,'#1a5ab0',[[0,0,8,8]]);px8(x,'#fff',[[1,2,2,1],[5,2,2,1]]);px8(x,'#111',[[1,3],[6,3]]);px8(x,'#c8a050',[[3,5,2,2]])}),drops:[[FEATHER,1,4]],sound:[900,600]},
  flamingo:{name:'紅鶴',hp:8,w:.5,h:1.9,speed:1.2,body:0xf08aa8,
    face:faceTex(x=>{px8(x,'#f08aa8',[[0,0,8,8]]);px8(x,'#111',[[1,3],[6,3]]);px8(x,'#fff',[[2,5,4,2]])}),drops:[[FEATHER,1,3]],sound:[700,500]},
  duck:{name:'鴨子',hp:6,w:.45,h:.6,speed:1.4,body:0xb8925a,
    face:faceTex(x=>{px8(x,'#2a6a3a',[[0,0,8,8]]);px8(x,'#111',[[1,3],[6,3]]);px8(x,'#f0b020',[[2,5,4,2]])}),drops:[[FEATHER,0,2]],sound:[520,380]},
  squirrel:{name:'松鼠',hp:4,w:.4,h:.45,speed:3.4,body:0xb4642a,
    face:faceTex(x=>{px8(x,'#b4642a',[[0,0,8,8]]);px8(x,'#f0d8b0',[[2,4,4,4]]);px8(x,'#111',[[1,3],[6,3]]);px8(x,'#3a2010',[[3,5,2,1]])}),
    drops:[],sound:[1800,1500]},
  chameleon:{name:'變色龍',hp:6,w:.4,h:.35,speed:.5,body:0x5aa040,drops:[],sound:[600,500]},
  monkey:{name:'猴子',hp:10,w:.45,h:.85,speed:2.4,body:0x7a4a24,
    face:faceTex(x=>{px8(x,'#7a4a24',[[0,0,8,8]]);px8(x,'#e0b890',[[1,2,6,5]]);px8(x,'#111',[[2,3],[5,3]]);px8(x,'#6a3a1a',[[3,5,2,1]])}),drops:[[LEATHER,0,1]],sound:[1400,2100]},
  seal:{name:'海豹',hp:12,w:.7,h:.55,speed:1,body:0x8a929c,
    face:faceTex(x=>{px8(x,'#8a929c',[[0,0,8,8]]);px8(x,'#111',[[1,3,2,2],[5,3,2,2]]);px8(x,'#2a2a2a',[[3,5,2,1]]);px8(x,'#c8ccd4',[[1,6,6,1]])}),drops:[[FISH,0,2],[LEATHER,0,1]],sound:[320,420]},
  penguin:{name:'企鵝',hp:8,w:.5,h:.85,speed:1,body:0x1c1c24,
    face:faceTex(x=>{px8(x,'#1c1c24',[[0,0,8,8]]);px8(x,'#f4f4f0',[[1,2,6,6]]);px8(x,'#111',[[2,3],[5,3]]);px8(x,'#f0a020',[[3,5,2,1]])}),
    drops:[[FEATHER,0,1]],sound:[900,600]},
  crab:{name:'螃蟹',hp:6,w:.6,h:.35,speed:1.8,body:0xd8582a,drops:[[CLAW,0,1]],sound:[1500,1200]},
  octopus:{name:'章魚',hp:8,w:.6,h:.6,speed:1.6,body:0xd8c890,swim:1,drops:[[INK,1,2]],sound:[700,500]},
  shark:{name:'鯊魚',hp:24,w:1,h:.8,speed:2.6,body:0x6a7684,swim:1,drops:[[FISH,1,3],[BONE,0,2]],sound:[200,140]},
  jelly:{name:'水母',hp:4,w:.6,h:.8,speed:.6,body:0xff7ac8,amb:1,swim:1,drops:[[SLIMEBALL,0,1],[GLOWDUST,0,1]],sound:[900,700]},
  squid:{name:'烏賊',hp:10,w:.8,h:.9,speed:1,body:0x3a4a6a,amb:1,swim:1,drops:[[INK,1,3]],sound:[300,240]},
  axolotl:{name:'美西螈',hp:14,w:.6,h:.4,speed:1.6,body:0xf0a0c0,amb:1,swim:1,drops:[],sound:[1100,900]},
  fish:{name:'魚',hp:3,w:.45,h:.35,speed:1.6,body:0xe08a40,amb:1,swim:1,drops:[[FISH,1,1]],sound:[900,700]},
  bee:{name:'蜜蜂',hp:6,w:.4,h:.4,speed:2.6,body:0xf2c230,amb:1,fly:1,drops:[],sound:[700,650]},
  owl:{name:'貓頭鷹',hp:8,w:.5,h:.7,speed:2.6,body:0x8a6a48,fly:1,
    face:faceTex(x=>{px8(x,'#8a6a48',[[0,0,8,8]]);px8(x,'#e8d8b8',[[0,2,4,4],[4,2,4,4]]);px8(x,'#f0b020',[[1,3,2,2],[5,3,2,2]]);px8(x,'#111',[[2,4],[5,4]]);px8(x,'#5a4028',[[3,6,2,1]]);px8(x,'#6a4a30',[[0,0],[7,0]])}),
    drops:[[FEATHER,1,2]],sound:[392,350]},
  parrot:{name:'鸚鵡',hp:6,w:.4,h:.7,speed:2.8,body:0xd82020,fly:1,drops:[[FEATHER,1,2]],sound:[1900,2700]},
  lich:{name:'巫妖',hp:240,w:.7,h:2.1,speed:2.6,hostile:1,dmg:5,boss:1,body:0x2a2040,skin:0xd8d0c0,pants:0x1a1428,scale:1.15,drops:[],sound:[90,140],why:'被巫妖擊倒了',
    face:faceTex(x=>{px8(x,'#d8d0c0',[[0,0,8,8]]);px8(x,'#101010',[[1,2,2,2],[5,2,2,2]]);px8(x,'#40ffb0',[[2,3],[5,3]]);px8(x,'#202020',[[3,5,2,1]]);px8(x,'#a8a090',[[1,6,6,1]])})},
  warden:{name:'天空守衛者',hp:200,w:1.2,h:2.4,speed:3.2,body:0xf0e8d0,hostile:1,dmg:5,fly:1,boss:1,drops:[],sound:[300,500],why:'被天空守衛者擊倒了'},
  wisp:{name:'鬼火',hp:10,w:.6,h:.7,speed:2.6,body:0x8fe0ff,hostile:1,dmg:2,fly:1,drops:[[MANASHARD,1,2]],sound:[900,1300],why:'被鬼火燒到了'},
  ghost:{name:'幽靈',hp:14,w:.8,h:.8,speed:3.2,body:0xdde6f4,hostile:1,dmg:3,fly:1,drops:[[GLOWDUST,0,2]],sound:[520,300],why:'被幽靈撞倒了'},
  bat:{name:'蝙蝠',hp:4,w:.4,h:.45,speed:3,body:0x3a2c24,amb:1,fly:1,drops:[],sound:[2400,1800]},
  slime:{name:'史萊姆',hp:12,w:1,h:1,speed:3,hostile:1,dmg:3,body:0x5ac050,slime:1,drops:[],sound:[300,200],why:'被史萊姆壓扁了'},
  slimelet:{name:'小史萊姆',hp:3,w:.5,h:.5,speed:2.6,hostile:1,dmg:1,body:0x5ac050,slime:1,scale:.5,drops:[[SLIMEBALL,0,2]],sound:[500,380],why:'被史萊姆壓扁了'},
  bandit:{name:'強盜',hp:24,w:.6,h:1.9,speed:2.6,hostile:1,dmg:4,body:0x4a4f5e,ranged:1,
    face:faceTex(x=>{px8(x,'#9a9a8e',[[0,0,8,8]]);px8(x,'#2a2a30',[[0,0,8,2],[1,3,2,1],[5,3,2,1]]);px8(x,'#fff',[[1,4],[6,4]]);px8(x,'#222',[[2,4],[5,4]]);px8(x,'#6a6a60',[[3,5,2,2]]);px8(x,'#3a3a3a',[[2,7,4,1]])}),
    drops:[[ARROW,0,3],[EMERALD,0,1]],sound:[260,200],why:'被強盜射倒了'},
  chief:{name:'強盜頭目',hp:90,w:.8,h:2.35,speed:3,hostile:1,dmg:7,body:0x5e2a2e,scale:1.25,
    face:faceTex(x=>{px8(x,'#a08a78',[[0,0,8,8]]);px8(x,'#8a1a1a',[[0,0,8,2]]);px8(x,'#fff',[[1,3],[6,3]]);px8(x,'#a01010',[[2,3],[5,3]]);px8(x,'#3a2a20',[[1,5,6,3]]);px8(x,'#d8c8b0',[[3,6,2,1]])}),
    drops:[[EMERALD,4,8],[DIAMOND,1,2],[RAIDS,0,1]],sound:[150,110],why:'被強盜頭目擊倒了'},
  skeleton:{name:'骷髏',hp:20,w:.6,h:1.9,speed:2.4,hostile:1,dmg:3,body:0xd8d8d0,ranged:1,
    face:faceTex(x=>{px8(x,'#d8d8d0',[[0,0,8,8]]);px8(x,'#222',[[1,3,2,2],[5,3,2,2]]);px8(x,'#555',[[3,5,2,1]]);px8(x,'#333',[[2,6,4,1]]);px8(x,'#bbb',[[2,7],[4,7]])}),
    drops:[[ARROW,0,2],[BONE,0,2],[BOW,0,0]],sound:[700,500],why:'被骷髏射倒了'},
  cspider:{name:'洞穴蜘蛛',hp:12,w:.8,h:.55,speed:3.4,hostile:1,dmg:2,climb:1,body:0x1c3640,scale:.62,poison:7,
    face:faceTex(x=>{px8(x,'#1c3640',[[0,0,8,8]]);px8(x,'#e33',[[1,3],[2,3],[5,3],[6,3],[2,2],[5,2]]);px8(x,'#a00',[[3,4],[4,4]])}),
    drops:[[STRING,0,1]],sound:[320,620],why:'被洞穴蜘蛛咬死了'},
  mspider:{name:'水晶蜘蛛',hp:20,w:1.1,h:.8,speed:3,hostile:1,dmg:3,climb:1,body:0x6a4ab0,scale:.85,
    face:faceTex(x=>{px8(x,'#6a4ab0',[[0,0,8,8]]);px8(x,'#7ff',[[1,3],[2,3],[5,3],[6,3],[2,2],[5,2]]);px8(x,'#c9f',[[3,4],[4,4]])}),
    drops:[[MANASHARD,0,2],[STRING,0,1]],sound:[420,760],why:'被水晶蜘蛛咬死了'},
  spider:{name:'蜘蛛',hp:16,w:1.3,h:.9,speed:3.1,hostile:1,dmg:2,climb:1,body:0x3a3230,
    face:faceTex(x=>{px8(x,'#3a3230',[[0,0,8,8]]);px8(x,'#d22',[[1,3],[2,3],[5,3],[6,3],[2,2],[5,2]]);px8(x,'#a00',[[3,4],[4,4]])}),
    drops:[[STRING,0,2]],sound:[260,520],why:'被蜘蛛咬死了'}};
function mat(c){return new THREE.MeshLambertMaterial({color:c})}
function boxM(w,h,d,m,x,y,z,parent){const g=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);g.position.set(x,y,z);parent.add(g);return g}
function headM(w,h,d,def,m,x,y,z,parent){
  const fm=new THREE.MeshLambertMaterial({map:def.face});const ms=[m,m,m,m,fm,m];curMats.push(fm);// 正面 +z
  const g=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),ms);g.position.set(x,y,z);parent.add(g);return g}
/* 依種類組出方塊模型，回傳可擺動的部位 */
function buildMob(type){
  const D=MOBDEF[type],root=new THREE.Group(),m=mat(D.body),mats=[m],legs=[],P2={root,legs,mats};curMats=mats;
  const pivot=(x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);root.add(g);return g};
  if(type==='redboar'){const dk=mat(0x4a201a),tk=mat(0xf0e8d8),mn=mat(0xc0603a);mats.push(dk,tk,mn);boxM(.9,.75,1.35,m,0,.78,-.05,root);boxM(.18,.2,1.2,mn,0,1.24,-.05,root);
    for(const[x,z]of[[-.3,.42],[.3,.42],[-.3,-.5],[.3,-.5]]){const p=pivot(x,.45,z);boxM(.24,.45,.24,dk,0,-.22,0,p);legs.push(p)}
    const hp=pivot(0,.85,.62);P2.head=hp;headM(.7,.6,.56,D,m,0,0,.24,hp);for(const s of[-1,1]){boxM(.09,.26,.09,tk,s*.3,-.06,.56,hp);boxM(.16,.26,.08,dk,s*.4,.3,.12,hp)}}
  else if(type==='pig'||type==='sheep'){
    const wool=type==='sheep'?mat(0xf4f4f0):m;if(wool!==m)mats.push(wool);
    const legM=type==='sheep'?mat(0xcfb8a4):m;if(legM!==m)mats.push(legM);
    boxM(.62,.5,.95,wool,0,.62,0,root);
    for(const[x,z]of[[-.18,.3],[.18,.3],[-.18,-.3],[.18,-.3]]){const p=pivot(x,.4,z);boxM(.2,.4,.2,legM,0,-.2,0,p);legs.push(p)}
    const hp=pivot(0,.72,.5);P2.head=hp;headM(.46,.42,.4,D,type==='sheep'?legM:m,0,0,.15,hp);
    if(type==='pig'){const sn=mat(0xd77f86);mats.push(sn)}}
  else if(type==='skeleton'||type==='bandit'||type==='chief'){
    for(const x of[-.1,.1]){const p=pivot(x,.75,0);boxM(.12,.75,.12,m,0,-.375,0,p);legs.push(p)}
    boxM(.46,.7,.22,m,0,1.1,0,root);const bowM=mat(0x7a5530);mats.push(bowM);
    const arms=[];for(const x of[-.3,.3]){const p=pivot(x,1.38,0);boxM(.12,.12,.65,m,0,-.05,.28,p);arms.push(p)}P2.arms=arms;
    if(type==='chief'){const st=mat(0xb8bcc8),gd=mat(0xe0b040);mats.push(st,gd);boxM(.07,.07,.9,bowM,0,0,.75,arms[1]);boxM(.08,.46,.3,st,0,.08,1.1,arms[1]);boxM(.6,.16,.34,gd,0,1.4,0,root)}else boxM(.06,.6,.06,bowM,0,0,.62,arms[0]);
    const hp=pivot(0,1.45,0);P2.head=hp;headM(.46,.46,.46,D,m,0,.23,0,hp)}
  else if(type==='dolphin'){const bel=mat(0xc8d4de),eye=mat(0x111111);mats.push(bel,eye);
    boxM(.5,.46,1.1,m,0,.3,0,root);boxM(.4,.12,1,bel,0,.1,0,root);boxM(.22,.18,.32,m,0,.24,.7,root);boxM(.08,.26,.26,m,0,.62,-.05,root);boxM(.5,.06,.2,m,0,.3,-.62,root);boxM(.2,.16,.3,m,0,.3,-.48,root);boxM(.52,.06,.06,eye,0,.38,.42,root)}
  else if(type==='treant'){const lf=mat(0x3e8a30),lf2=mat(0x2e6e24),dk=mat(0x4a321a);mats.push(lf,lf2,dk);
    boxM(.8,1.3,.6,m,0,1.75,0,root);for(const x of[-.22,.22]){const p=pivot(x,1.1,0);boxM(.32,1.1,.34,dk,0,-.55,0,p);boxM(.5,.14,.5,dk,0,-1.05,.05,p);legs.push(p)}
    const arms=[];for(const x of[-.55,.55]){const p=pivot(x,2.25,0);boxM(.26,.26,1.3,m,0,-.05,.55,p);boxM(.5,.4,.5,lf2,0,0,1.25,p);boxM(.08,.4,.08,dk,x>0?.12:-.12,.2,.9,p);arms.push(p)}P2.arms=arms;
    const hp=pivot(0,2.4,0);P2.head=hp;headM(.62,.62,.6,D,m,0,.3,0,hp);boxM(1.5,.9,1.4,lf,0,1,-.05,hp);boxM(1.1,.6,1,lf2,.2,1.6,-.1,hp);boxM(.8,.5,.9,lf,-.4,1.3,.4,hp)}
  else if(type==='raccoon'){const dk=mat(0x2a2a2e),lt=mat(0xc8c8cc);mats.push(dk,lt);
    boxM(.34,.3,.6,m,0,.32,0,root);for(const[x,z]of[[-.11,.2],[.11,.2],[-.11,-.2],[.11,-.2]]){const p=pivot(x,.2,z);boxM(.1,.2,.1,dk,0,-.1,0,p);legs.push(p)}
    const tl=pivot(0,.38,-.3);for(let i=0;i<4;i++)boxM(.14,.14,.12,i%2?dk:lt,0,-.03*i,-.06-i*.12,tl);tl.rotation.x=.35;P2.tail=tl;
    const hp=pivot(0,.44,.3);P2.head=hp;headM(.3,.24,.24,D,m,0,.04,.1,hp);boxM(.08,.08,.04,dk,-.1,.2,.04,hp);boxM(.08,.08,.04,dk,.1,.2,.04,hp);boxM(.1,.08,.1,lt,0,-.02,.26,hp)}
  else if(type==='snail'){const sh=mat(0x9a5a2a),sh2=mat(0xd8a050);mats.push(sh,sh2);
    boxM(.2,.1,.5,m,0,.05,.02,root);boxM(.34,.32,.34,sh,0,.27,-.06,root);boxM(.24,.22,.36,sh2,0,.27,-.06,root);boxM(.12,.12,.37,sh,0,.27,-.06,root);
    const hp=pivot(0,.1,.22);P2.head=hp;headM(.14,.14,.12,D,m,0,.06,.04,hp);boxM(.03,.16,.03,m,-.04,.2,.06,hp);boxM(.03,.16,.03,m,.04,.2,.06,hp)}
  else if(type==='quetz'){const g=mat(0x1f8a60),r=mat(0xd8483a),y=mat(0xf0c04a),b=mat(0x3aa8dc),w=mat(0xf6f2dc),k=mat(0x1a1408);mats.push(g,r,y,b,w,k);const hp=pivot(0,.62,0);P2.head=hp;boxM(.8,.5,.9,m,0,.1,.1,hp);boxM(.62,.24,.6,m,0,.02,.78,hp);boxM(.56,.12,.86,y,0,-.2,.5,hp);boxM(.64,.12,.5,g,0,.38,.2,hp);
    for(const x of[-.41,.41]){boxM(.04,.18,.22,y,x,.2,.3,hp);boxM(.05,.12,.09,k,x,.2,.32,hp)}for(const x of[-.22,.22]){boxM(.08,.2,.08,w,x,-.16,.98,hp);boxM(.08,.06,.05,k,x*.6,.1,1.09,hp)}
    for(let i=0;i<9;i++){const a=(i-4)*.36,q=new THREE.Group();q.position.set(0,.1,-.3);q.rotation.set(-.45,0,-a);hp.add(q);boxM(.17,.95-Math.abs(i-4)*.07,.06,[r,g,b][i%3],0,.62,0,q);boxM(.12,.16,.07,y,0,1.08-Math.abs(i-4)*.035,0,q)}
    P2.segs=[];for(let i=0;i<13;i++){const s=1-i*.055,q=pivot(Math.sin(i*.8)*.35,0,-.7*(i+1));P2.segs.push(q);boxM(.66*s,.56*s,.76,i%2?m:g,0,.55,0,q);boxM(.5*s,.1,.74,y,0,.55-.29*s,0,q);for(const x of[-1,1]){const f=boxM(.34*s,.06,.5,i%3?r:b,x*.44*s,.72,-.06,q);f.rotation.z=x*.5}boxM(.08,.24*s,.46,i%2?r:b,0,.55+.36*s,0,q)}
    for(const x of[-.18,0,.18]){const q=P2.segs[12],f=boxM(.14,.05,1.1,x?g:b,x,.55,-.8,q);f.rotation.y=x*-1.4}}
  else if(D.mk)D.mk({P2,m,mat,mats,pivot,legs,root});
  else if(type==='snake'){const pt=mat(0xc8b048),dk=mat(0x2a4a1a);mats.push(pt,dk);const segs=[];
    for(let i=0;i<9;i++){const g=new THREE.Group();g.position.set(0,.06,.32-i*.13);root.add(g);boxM(.13-Math.max(0,i-5)*.02,.09,.15,i%3===1?pt:i%3===2?dk:m,0,0,0,g);segs.push(g)}
    const hd=boxM(.16,.1,.16,m,0,.08,0,segs[0]);hd.position.z=.12;boxM(.03,.03,.03,mat(0x111111),.07,.11,.18,segs[0]);boxM(.03,.03,.03,mat(0x111111),-.07,.11,.18,segs[0]);boxM(.02,.01,.08,mat(0xd02020),0,.05,.24,segs[0]);P2.segs=segs}
  else if(type==='lizard'){const sp=mat(0xd08a30),dk=mat(0x5a7a28);mats.push(sp,dk);
    boxM(.22,.12,.5,m,0,.12,0,root);for(const z of[-.12,.06])boxM(.1,.02,.08,sp,0,.185,z,root);
    for(const[x,z]of[[-.15,.14],[.15,.14],[-.15,-.14],[.15,-.14]]){const p=pivot(x,.1,z);boxM(.12,.05,.06,dk,x>0?.04:-.04,-.06,0,p);legs.push(p)}
    const tl=pivot(0,.1,-.25);boxM(.12,.08,.22,m,0,0,-.1,tl);boxM(.08,.06,.2,m,0,0,-.3,tl);boxM(.05,.04,.16,dk,0,0,-.47,tl);P2.tail=tl;
    const hp=pivot(0,.13,.25);P2.head=hp;headM(.2,.12,.18,D,m,0,0,.08,hp)}
  else if(type==='tumble'){const dk=mat(0x7a6438);mats.push(dk);const ball=new THREE.Group();ball.position.y=.4;root.add(ball);P2.ball=ball;
    for(let i=0;i<22;i++){const b=boxM(.82-(i%4)*.08,.07,.07,i%2?m:dk,0,0,0,ball);b.rotation.set(i*.61,i*1.37,i*.29)}boxM(.42,.42,.42,dk,0,0,0,ball).material=new THREE.MeshLambertMaterial({color:0x6a5430,transparent:true,opacity:.55});
    for(let i=0;i<10;i++){const b=boxM(.07,.78,.07,i%2?dk:m,0,0,0,ball);b.rotation.set(i*.67,i*.21,i*.53)}
    const hp=pivot(0,.4,0);P2.head=hp;headM(.01,.01,.01,D,m,0,0,0,hp)}
  else if(type==='ginger'){const ic=mat(0xfafaf0),rd=mat(0xe02030),gr=mat(0x20a040);mats.push(ic,rd,gr);
    boxM(.32,.34,.14,m,0,.42,0,root);for(const[y,c]of[[.5,rd],[.4,gr]])boxM(.05,.05,.03,c,0,y,.08,root);boxM(.28,.03,.03,ic,0,.3,.08,root);
    for(const sd of[-1,1]){const p=pivot(sd*.12,.26,0);boxM(.12,.26,.12,m,0,-.13,0,p);boxM(.13,.03,.13,ic,0,-.2,0,p);legs.push(p);boxM(.22,.1,.12,m,sd*.26,.5,0,root);boxM(.03,.1,.13,ic,sd*.36,.5,0,root)}
    const hp=pivot(0,.6,0);P2.head=hp;headM(.3,.28,.14,D,m,0,.14,0,hp)}
  else if(type==='chameleon'){const sk=new THREE.MeshLambertMaterial({color:0x5aa040}),sk2=new THREE.MeshLambertMaterial({color:0x48903a}),ey=mat(0xe8e0a0),pu=mat(0x111111);mats.push(sk,sk2,ey,pu);P2.skin=[sk,sk2];
    boxM(.22,.22,.48,sk,0,.24,0,root);boxM(.06,.08,.4,sk2,0,.38,0,root);for(const z of[-.1,.08])boxM(.24,.03,.06,sk2,0,.3,z,root);
    for(const[x,z]of[[-.13,.15],[.13,.15],[-.13,-.15],[.13,-.15]]){const p=pivot(x,.16,z);boxM(.06,.16,.06,sk,x>0?.03:-.03,-.08,0,p);legs.push(p)}
    const tl=pivot(0,.22,-.24);boxM(.08,.08,.22,sk,0,0,-.1,tl);boxM(.06,.14,.06,sk,0,-.06,-.22,tl);boxM(.05,.05,.1,sk,0,-.12,-.16,tl);P2.tail=tl;
    const hp=pivot(0,.28,.24);P2.head=hp;boxM(.2,.2,.2,sk,0,0,.08,hp);boxM(.08,.08,.08,sk2,0,.12,.02,hp);const eyes=[];for(const s of[-1,1]){const e=new THREE.Group();e.position.set(s*.11,.03,.1);hp.add(e);boxM(.07,.08,.08,ey,0,0,0,e);boxM(.02,.03,.03,pu,s*.03,0,.03,e);eyes.push(e)}P2.eyes=eyes}
  else if(type==='monkey'){const tan=mat(0xe0b890);mats.push(tan);
    boxM(.34,.4,.24,m,0,.52,0,root);boxM(.24,.28,.04,tan,0,.5,.12,root);
    for(const x of[-.1,.1]){const p=pivot(x,.32,0);boxM(.11,.32,.11,m,0,-.16,0,p);legs.push(p)}
    const arms=[];for(const s of[-1,1]){const p=pivot(s*.23,.7,0);boxM(.09,.45,.09,m,0,-.2,0,p);boxM(.1,.08,.1,tan,0,-.44,0,p);arms.push(p)}P2.arms=arms;
    const tl=pivot(0,.38,-.12);boxM(.05,.05,.35,m,0,0,-.17,tl);boxM(.05,.2,.05,m,0,.1,-.34,tl);boxM(.05,.05,.1,m,0,.2,-.3,tl);P2.tail=tl;
    const hp=pivot(0,.75,0);P2.head=hp;headM(.32,.3,.28,D,m,0,.16,.02,hp);for(const s of[-1,1])boxM(.05,.12,.1,tan,s*.18,.18,0,hp)}
  else if(type==='seal'){const sp=mat(0x6a727c),bl=mat(0xb8c0c8);mats.push(sp,bl);
    boxM(.62,.46,.95,m,0,.26,0,root);boxM(.5,.36,.4,m,0,.22,-.6,root);boxM(.36,.24,.3,sp,0,.17,-.88,root);boxM(.5,.06,.22,sp,0,.06,-1.05,root);for(const[x,z]of[[-.15,.2],[.18,-.25],[-.1,-.4]])boxM(.1,.02,.1,sp,x,.5,z,root);
    const fl=[];for(const s of[-1,1]){const p=pivot(s*.32,.12,.22);boxM(.24,.05,.18,sp,s*.12,0,0,p);fl.push(p)}P2.flip=fl;
    const hp=pivot(0,.42,.5);P2.head=hp;headM(.4,.36,.34,D,m,0,.06,.06,hp);boxM(.22,.12,.1,bl,0,-.02,.24,hp);for(const s of[-1,1])boxM(.12,.01,.01,mat(0xeeeeee),s*.14,0,.28,hp)}
  else if(type==='peacock'){const gr=mat(0x1a8a6a),br=mat(0x8a6a3a),lg=mat(0x9a8a7a),eye=mat(0x2ab0a0),gold=mat(0xd0a830),dk=mat(0x0a2a6a);mats.push(gr,br,lg,eye,gold,dk);
    boxM(.32,.3,.5,m,0,.5,0,root);boxM(.06,.2,.32,br,-.17,.52,-.04,root);boxM(.06,.2,.32,br,.17,.52,-.04,root);boxM(.12,.34,.12,m,0,.8,.2,root);
    for(const x of[-.08,.08]){const p=pivot(x,.36,0);boxM(.05,.36,.05,lg,0,-.18,0,p);legs.push(p)}
    const hp=pivot(0,1.02,.22);P2.head=hp;headM(.16,.16,.18,D,m,0,0,.02,hp);boxM(.06,.05,.1,lg,0,-.03,.14,hp);for(const x of[-.04,0,.04])boxM(.015,.14,.015,dk,x,.14,-.02,hp);
    const fan=pivot(0,.55,-.22);fan.userData.k=0;for(let i=0;i<9;i++){const f=new THREE.Group();fan.add(f);boxM(.1,.04,.9,gr,0,0,-.45,f);boxM(.14,.05,.14,gold,0,.01,-.8,f);boxM(.08,.06,.08,eye,0,.02,-.8,f);boxM(.04,.07,.04,dk,0,.03,-.8,f);f.rotation.x=-.15}P2.fan=fan}
  else if(type==='flamingo'){const lg=mat(0xe06888),dk=mat(0xc84a70),wb=mat(0xf4f0e8),bl=mat(0x1a1a1a);mats.push(lg,dk,wb,bl);
    boxM(.42,.32,.62,m,0,1.05,-.02,root);boxM(.08,.24,.42,dk,-.22,1.07,-.06,root);boxM(.08,.24,.42,dk,.22,1.07,-.06,root);boxM(.26,.12,.22,dk,0,1.12,-.38,root);
    boxM(.1,.36,.1,m,0,1.35,.26,root);boxM(.1,.28,.1,m,0,1.62,.18,root);
    for(const x of[-.08,.08]){const p=pivot(x,.9,0);boxM(.06,.46,.06,lg,0,-.22,0,p);const fd=new THREE.Group();fd.position.y=-.45;p.add(fd);boxM(.06,.45,.06,lg,0,-.22,0,fd);boxM(.14,.03,.16,lg,0,-.44,.04,fd);legs.push(p);if(x>0)P2.fold=fd}
    const hp=pivot(0,1.78,.2);P2.head=hp;headM(.18,.18,.22,D,m,0,0,.02,hp);boxM(.08,.08,.16,wb,0,-.03,.18,hp);boxM(.08,.1,.07,bl,0,-.07,.28,hp)}
  else if(type==='duck'){const hd=mat(0x2a6a3a),bk=mat(0xf0b020),wg=mat(0x8a6a3a);mats.push(hd,bk,wg);boxM(.4,.3,.56,m,0,.3,0,root);boxM(.06,.2,.3,wg,-.22,.32,-.02,root);boxM(.06,.2,.3,wg,.22,.32,-.02,root);boxM(.2,.12,.14,m,0,.4,-.32,root);
    for(const x of[-.1,.1]){const p=pivot(x,.15,0);boxM(.12,.15,.14,bk,0,-.08,.04,p);legs.push(p)}
    const hp=pivot(0,.5,.22);P2.head=hp;headM(.26,.26,.26,D,hd,0,.1,.04,hp);boxM(.16,.06,.16,bk,0,.04,.24,hp)}
  else if(type==='squirrel'){const bel=mat(0xf0d8b0),dk=mat(0x8a4a1c);mats.push(bel,dk);
    boxM(.26,.24,.42,m,0,.24,0,root);boxM(.18,.12,.2,bel,0,.18,.1,root);
    for(const[x,z]of[[-.09,.14],[.09,.14],[-.09,-.14],[.09,-.14]]){const p=pivot(x,.13,z);boxM(.07,.13,.08,dk,0,-.065,0,p);legs.push(p)}
    const tl=pivot(0,.3,-.2);boxM(.18,.5,.14,m,0,.25,-.06,tl);boxM(.2,.2,.16,bel,0,.5,-.1,tl);tl.rotation.x=-.5;P2.tail=tl;
    const hp=pivot(0,.36,.2);P2.head=hp;headM(.24,.22,.22,D,m,0,.06,.08,hp);boxM(.06,.1,.04,dk,-.08,.22,.06,hp);boxM(.06,.1,.04,dk,.08,.22,.06,hp)}
  else if(type==='penguin'){const wh=mat(0xf4f4f0),bk=mat(0xf0a020);mats.push(wh,bk);
    boxM(.44,.6,.38,m,0,.42,0,root);boxM(.34,.5,.06,wh,0,.4,.19,root);
    for(const x of[-.25,.25]){const w=boxM(.06,.4,.22,m,x,.45,0,root);w.rotation.z=x>0?-.2:.2}
    for(const x of[-.11,.11]){const p=pivot(x,.12,.04);boxM(.14,.06,.22,bk,0,-.09,.06,p);legs.push(p)}
    const hp=pivot(0,.75,.02);P2.head=hp;headM(.34,.3,.3,D,m,0,.12,.02,hp);boxM(.1,.06,.14,bk,0,.08,.22,hp)}
  else if(type==='crab'){const dk=mat(0xa83a18),eye=mat(0x111111);mats.push(dk,eye);const b=new THREE.Group();b.rotation.y=Math.PI/2;root.add(b);
    const B=(w,h,d,mm,x,y,z,par)=>boxM(w,h,d,mm,x,y,z,par||b);B(.55,.2,.4,m,0,.24,0);B(.06,.12,.06,eye,-.1,.4,.18);B(.06,.12,.06,eye,.1,.4,.18);
    const cl=new THREE.Group(),cr=new THREE.Group();cl.position.set(-.34,.26,.2);cr.position.set(.34,.26,.2);b.add(cl,cr);B(.16,.12,.2,dk,0,0,.1,cl);B(.16,.12,.2,dk,0,0,.1,cr);P2.claws=[cl,cr];
    for(let i=0;i<3;i++)for(const s of[-1,1]){const p=pivot(0,.14,0);p.rotation.y=Math.PI/2;b.add(p);p.position.set(s*.3,.14,-.12+i*.12);B(.2,.04,.04,dk,s*.08,-.04,0,p);legs.push(p)}
    const hp=pivot(0,.3,.1);P2.head=hp;headM(.01,.01,.01,D,m,0,0,0,hp)}
  else if(type==='kraken'){const dk=mat(0x54223e),ey=new THREE.MeshBasicMaterial({color:0xffe060}),pu=new THREE.MeshBasicMaterial({color:0x101010}),sk=mat(0xe0a0b8);mats.push(dk,sk);boxM(1.7,1.5,1.7,m,0,1.5,0,root);boxM(1.4,.7,1.4,m,0,2.5,-.15,root);boxM(.9,.4,.9,dk,0,3,-.25,root);boxM(1.9,.4,1.9,dk,0,.75,0,root);
    for(const s of[-1,1]){boxM(.44,.44,.1,ey,.45*s,1.6,.86,root);boxM(.14,.36,.06,pu,.45*s,1.6,.92,root);boxM(.5,.14,.12,dk,.45*s,1.88,.88,root)}boxM(.36,.3,.3,dk,0,1.05,.9,root);
    for(let i=0;i<8;i++){const a=i/8*6.28+.4,h=new THREE.Group();h.position.set(Math.sin(a)*.8,.7,Math.cos(a)*.8);h.rotation.y=a;root.add(h);const p=new THREE.Group();h.add(p);boxM(.38,.38,1.1,m,0,0,.5,p);boxM(.28,.06,.9,sk,0,-.2,.5,p);const q=new THREE.Group();q.position.z=1;q.rotation.x=.5;p.add(q);boxM(.26,.26,1.1,m,0,0,.5,q);boxM(.18,.05,.9,sk,0,-.14,.5,q);boxM(.16,.16,.7,dk,0,.08,1.3,q);legs.push(p)}
    const hp=pivot(0,1.5,0);P2.head=hp}
  else if(type==='octopus'){const ey=mat(0x101010);mats.push(ey);boxM(.5,.5,.5,m,0,.55,-.05,root);boxM(.44,.16,.44,m,0,.28,0,root);boxM(.08,.1,.06,ey,-.14,.48,.22,root);boxM(.08,.1,.06,ey,.14,.48,.22,root);
    for(let i=0;i<8;i++){const a=i/8*6.28,p=pivot(Math.cos(a)*.18,.22,Math.sin(a)*.18);p.rotation.y=-a;boxM(.08,.08,.4,m,0,-.05,.2,p);legs.push(p)}P2.legs=legs;
    const hp=pivot(0,.5,.2);P2.head=hp;headM(.01,.01,.01,D,m,0,0,0,hp)}
  else if(type==='shark'){const bel=mat(0xdfe4e8),ey=mat(0x101010);mats.push(bel,ey);boxM(.8,.7,2.2,m,0,.4,0,root);boxM(.7,.2,2,bel,0,.12,.05,root);boxM(.6,.5,.6,m,0,.4,1.3,root);boxM(.5,.1,.5,bel,0,.2,1.35,root);
    boxM(.08,.12,.12,ey,-.32,.5,1.35,root);boxM(.08,.12,.12,ey,.32,.5,1.35,root);boxM(.12,.9,.6,m,0,1.1,-.1,root).rotation.x=-.35;
    for(const s of[-1,1]){const f=boxM(.8,.08,.4,m,s*.6,.25,.4,root);f.rotation.z=s*.3}const tl=pivot(0,.4,-1.1);boxM(.16,.4,.6,m,0,0,-.3,tl);boxM(.1,1.1,.4,m,0,.15,-.7,tl);P2.tail=tl;
    const hp=pivot(0,.4,1.6);P2.head=hp;headM(.01,.01,.01,D,m,0,0,0,hp)}
  else if(type==='jelly'){m.transparent=true;m.opacity=.55;const core=mat(0xffffff);core.transparent=true;core.opacity=.7;mats.push(core);
    boxM(.6,.36,.6,m,0,.62,0,root);boxM(.44,.12,.44,m,0,.84,0,root);boxM(.3,.2,.3,core,0,.6,0,root);
    for(let i=0;i<6;i++){const a=i/6*6.28;boxM(.04,.5+(i%3)*.12,.04,m,Math.cos(a)*.2,.2-(i%3)*.06,Math.sin(a)*.2,root)}}
  else if(type==='squid'){const tm=mat(0x2a3858),eye=mat(0xeeeeee);mats.push(tm,eye);boxM(.7,.8,.7,m,0,.75,0,root);boxM(.72,.12,.12,eye,0,.55,.3,root);
    for(let j=0;j<8;j++){const a=j/8*6.283,p=pivot(Math.sin(a)*.25,.38,Math.cos(a)*.25);boxM(.1,.6,.1,tm,0,-.3,0,p);legs.push(p)}}
  else if(type==='axolotl'){const gill=mat(0xd04880),eye=mat(0x111111);mats.push(gill,eye);boxM(.34,.22,.7,m,0,.14,0,root);boxM(.36,.06,.06,eye,0,.2,.32,root);boxM(.06,.18,.4,m,0,.18,-.5,root);
    for(const x of[-.22,.22])boxM(.08,.22,.06,gill,x,.3,.28,root);for(const[x,z]of[[-.2,.22],[.2,.22],[-.2,-.22],[.2,-.22]])boxM(.08,.06,.12,m,x,.04,z,root)}
  else if(type==='fish'){const fin=mat(0xf0c070),eye=mat(0x111111);mats.push(fin,eye);
    boxM(.22,.26,.42,m,0,.16,0,root);boxM(.04,.18,.14,fin,0,.16,-.27,root);boxM(.04,.08,.1,fin,0,.32,0,root);boxM(.23,.05,.05,eye,0,.2,.16,root)}
  else if(type==='bee'){const blk=mat(0x2a2016),wing=mat(0xd8eef8);mats.push(blk,wing);boxM(.24,.22,.34,m,0,.22,0,root);boxM(.25,.23,.05,blk,0,.22,-.04,root);boxM(.25,.23,.05,blk,0,.22,-.14,root);boxM(.25,.1,.06,blk,0,.2,.15,root);
    const wl=pivot(-.06,.34,0),wr=pivot(.06,.34,0);boxM(.2,.02,.14,wing,-.1,0,0,wl);boxM(.2,.02,.14,wing,.1,0,0,wr);P2.wings=[wl,wr]}
  else if(type==='owl'){const bel=mat(0xd8c8a8),dk=mat(0x5a4028);mats.push(bel,dk);boxM(.42,.46,.36,m,0,.3,0,root);boxM(.3,.34,.04,bel,0,.28,.18,root);
    for(const x of[-.08,.08])boxM(.06,.06,.12,dk,x,.04,.06,root);
    const wl=pivot(-.22,.42,0),wr=pivot(.22,.42,0);boxM(.06,.36,.3,dk,-.02,-.16,0,wl);boxM(.06,.36,.3,dk,.02,-.16,0,wr);P2.wings=[wl,wr];
    const hp=pivot(0,.53,0);P2.head=hp;headM(.4,.32,.36,D,m,0,.16,0,hp);boxM(.06,.1,.06,dk,-.15,.36,0,hp);boxM(.06,.1,.06,dk,.15,.36,0,hp)}
  else if(type==='parrot'){const wing=mat(0x2050e0),beak=mat(0x303030);mats.push(wing,beak);
    boxM(.22,.36,.24,m,0,.3,0,root);boxM(.2,.2,.22,m,0,.56,.06,root);boxM(.06,.1,.08,beak,0,.53,.21,root);boxM(.05,.05,.02,beak,-.1,.6,.12,root);boxM(.05,.05,.02,beak,.1,.6,.12,root);
    boxM(.12,.3,.06,wing,0,.12,-.14,root);const wl=pivot(-.12,.42,0),wr=pivot(.12,.42,0);boxM(.04,.28,.2,wing,-.02,-.12,0,wl);boxM(.04,.28,.2,wing,.02,-.12,0,wr);P2.wings=[wl,wr];
    for(const x of[-.06,.06]){const p=pivot(x,.12,0);boxM(.04,.12,.04,beak,0,-.06,0,p);legs.push(p)}}
  else if(type==='warden'){const gold=mat(0xf0c050),wing=mat(0xfaf6ff),vis=mat(0x70d8ff);mats.push(gold,wing,vis);
    boxM(.8,1,.5,m,0,1.2,0,root);boxM(.9,.25,.55,gold,0,1.65,0,root);boxM(.5,.7,.4,m,0,.45,0,root);for(const s of[-1,1])boxM(.22,.8,.22,gold,s*.55,1.2,0,root);
    const hp=pivot(0,1.9,0);P2.head=hp;headM(.5,.5,.5,D,gold,0,.25,0,hp);boxM(.42,.1,.05,vis,0,.28,.26,hp);
    const halo=new THREE.Group();halo.position.set(0,2.75,0);halo.rotation.x=Math.PI/2;root.add(halo);for(let k=0;k<10;k++){const a=k/10*6.28;boxM(.12,.12,.06,gold,Math.cos(a)*.42,Math.sin(a)*.42,0,halo)}P2.halo=halo;
    for(const s of[-1,1]){const wg=new THREE.Group();wg.position.set(s*.3,1.5,-.25);root.add(wg);for(let k=0;k<4;k++)boxM(.9-k*.15,.18,.06,wing,s*(.5+k*.05),.35-k*.25,-k*.02,wg);if(s<0)P2.wl=wg;else P2.wr=wg}}
  else if(type==='wisp'){const core=mat(0xffffff);mats.push(core);m.transparent=true;m.opacity=.6;const orb=new THREE.Group();orb.position.y=.4;root.add(orb);boxM(.5,.5,.5,m,0,0,0,orb);boxM(.26,.26,.26,core,0,0,0,orb);P2.orb=orb;
    for(let i=0;i<3;i++)boxM(.14-i*.03,.22,.14-i*.03,m,0,.05-i*.18,-.3-i*.12,root);const hp=pivot(0,.4,.2);P2.head=hp;headM(.01,.01,.01,D,m,0,0,0,hp)}
  else if(type==='ghost'){const eye=mat(0x101018);mats.push(eye);m.transparent=true;m.opacity=.72;
    boxM(.7,.6,.7,m,0,.45,0,root);for(let i=0;i<4;i++)boxM(.16,.3,.16,m,-.26+i*.17,.05+(i%2)*.06,-.1+(i%2)*.15,root);
    boxM(.12,.16,.04,eye,-.15,.55,.36,root);boxM(.12,.16,.04,eye,.15,.55,.36,root);boxM(.2,.1,.04,eye,0,.34,.36,root);
    const wl=pivot(-.36,.5,0),wr=pivot(.36,.5,0);boxM(.4,.08,.3,m,-.2,0,0,wl);boxM(.4,.08,.3,m,.2,0,0,wr);P2.wings=[wl,wr];const hp=pivot(0,.5,.3);P2.head=hp;headM(.01,.01,.01,D,m,0,0,0,hp)}
  else if(type==='bat'){const wing=mat(0x2a201a);mats.push(wing);boxM(.2,.24,.2,m,0,.25,0,root);boxM(.16,.14,.14,m,0,.42,.04,root);
    const wl=pivot(-.1,.3,0),wr=pivot(.1,.3,0);boxM(.32,.02,.22,wing,-.16,0,0,wl);boxM(.32,.02,.22,wing,.16,0,0,wr);P2.wings=[wl,wr]}
  else if(type==='slime'||type==='slimelet'||type==='mslime'||type==='vslime'){const hot=type==='mslime',vv=type==='vslime';
    const outer=new THREE.MeshLambertMaterial({color:hot?0x6a2010:vv?0x9a7cf0:0x6ad060,transparent:true,opacity:hot?.78:.62}),core=hot?new THREE.MeshBasicMaterial({color:0xffa030}):mat(vv?0x4a2f96:0x3a9a34),eye=mat(hot?0xffe070:0x1a2a18);mats.push(outer,eye);if(!hot)mats.push(core);/* 熔岩的核心自己發光，不參與受傷變色 */
    boxM(.5,.5,.5,core,0,.5,0,root);boxM(.14,.14,.04,eye,-.2,.62,.51,root);boxM(.14,.14,.04,eye,.2,.62,.51,root);boxM(.1,.06,.04,eye,.12,.36,.51,root);
    const o=boxM(1,1,1,outer,0,.5,0,root);if(o)o.renderOrder=2}
  else if(type==='camel'){const dk=mat(0xa88048);mats.push(dk);
    boxM(.8,.7,1.5,m,0,1.45,0,root);boxM(.6,.45,.7,dk,0,1.95,-.05,root);
    for(const[x,z]of[[-.25,.55],[.25,.55],[-.25,-.55],[.25,-.55]]){const p=pivot(x,1.15,z);boxM(.24,1.15,.24,m,0,-.57,0,p);legs.push(p)}
    boxM(.3,.9,.3,m,0,1.75,.85,root);const hp=pivot(0,2.15,1);P2.head=hp;headM(.4,.36,.6,D,m,0,0,.15,hp)}
  else if(type==='hedgehog'){const sp=mat(0x4a3626),tp=mat(0xc8b090);mats.push(sp,tp);
    boxM(.4,.24,.5,m,0,.2,0,root);for(let i=0;i<9;i++){const a=(i%3-1)*.13,z=(Math.floor(i/3)-1)*.15;boxM(.1,.12,.1,sp,a,.36+(i%2)*.03,z-.02,root)}
    for(const[x,z]of[[-.12,.15],[.12,.15],[-.12,-.15],[.12,-.15]]){const p=pivot(x,.1,z);boxM(.07,.1,.07,tp,0,-.05,0,p);legs.push(p)}
    const hp=pivot(0,.2,.26);P2.head=hp;headM(.2,.18,.18,D,tp,0,0,.06,hp);boxM(.06,.06,.06,mat(0x111111),0,-.02,.17,hp)}
  else if(type==='goat'){const hn=mat(0x9a8a74),bd=mat(0xd8d0c0);mats.push(hn,bd);
    boxM(.5,.55,.9,m,0,.85,0,root);for(const[x,z]of[[-.15,.3],[.15,.3],[-.15,-.3],[.15,-.3]]){const p=pivot(x,.6,z);boxM(.14,.6,.14,m,0,-.3,0,p);legs.push(p)}
    const hp=pivot(0,1.05,.45);P2.head=hp;headM(.34,.36,.4,D,m,0,.1,.18,hp);boxM(.08,.3,.08,hn,-.12,.38,.1,hp).rotation.x=-.5;boxM(.08,.3,.08,hn,.12,.38,.1,hp).rotation.x=-.5;boxM(.1,.16,.08,bd,0,-.14,.34,hp)}
  else if(type==='reindeer'){const wh=mat(0xf0ece4),ant=mat(0xc8b890),dk=mat(0x4a3a2a);mats.push(wh,ant,dk);
    boxM(.5,.52,1.04,m,0,1.0,0,root);boxM(.52,.34,.3,wh,0,1.02,.42,root);boxM(.18,.16,.1,wh,0,1.14,-.54,root);
    for(const[x,z]of[[-.16,.38],[.16,.38],[-.16,-.38],[.16,-.38]]){const p=pivot(x,.8,z);boxM(.13,.8,.13,m,0,-.4,0,p);boxM(.15,.1,.15,dk,0,-.76,0,p);legs.push(p)}
    const hp=pivot(0,1.25,.48);P2.head=hp;boxM(.22,.5,.24,wh,0,.15,0,hp);headM(.28,.28,.42,D,m,0,.42,.16,hp);
    for(const sd of[-1,1]){boxM(.05,.4,.05,ant,sd*.1,.74,.06,hp);boxM(.26,.05,.05,ant,sd*.22,.9,.06,hp);boxM(.05,.24,.05,ant,sd*.34,1.0,.06,hp);boxM(.05,.2,.05,ant,sd*.18,1.02,.06,hp);boxM(.05,.05,.2,ant,sd*.1,.82,.16,hp);boxM(.05,.16,.05,ant,sd*.34,1.1,-.04,hp)}
    if(Math.random()<.08){const nm=new THREE.MeshLambertMaterial({color:0xff2010,emissive:0xff1000,emissiveIntensity:1});mats.push(nm);P2.nose=boxM(.1,.1,.06,nm,0,.4,.4,hp)}}
  else if(type==='deer'){const wh=mat(0xf0e6d4),ant=mat(0xd8c8a0);mats.push(wh,ant);
    boxM(.46,.5,1,m,0,1.0,0,root);boxM(.2,.2,.1,wh,0,1.12,-.52,root);
    for(const[x,z]of[[-.15,.38],[.15,.38],[-.15,-.38],[.15,-.38]]){const p=pivot(x,.8,z);boxM(.12,.8,.12,m,0,-.4,0,p);legs.push(p)}
    const hp=pivot(0,1.25,.48);P2.head=hp;boxM(.2,.5,.22,m,0,.15,0,hp);headM(.26,.28,.42,D,m,0,.42,.16,hp);
    for(const sd of[-1,1]){boxM(.05,.34,.05,ant,sd*.1,.7,.08,hp);boxM(.22,.05,.05,ant,sd*.2,.82,.08,hp);boxM(.05,.18,.05,ant,sd*.3,.92,.08,hp);boxM(.05,.14,.05,ant,sd*.16,.95,.08,hp)}}
  else if(type==='horse'||type==='unicorn'){const uni=type==='unicorn',mane=mat(uni?0xff70b0:0x3a2414),hoof=mat(uni?0xd8b040:0x2a1a10);mats.push(mane,hoof);
    boxM(.62,.62,1.3,m,0,1.15,0,root);boxM(.12,.5,.12,mane,0,1.0,-.68,root);
    for(const[x,z]of[[-.2,.48],[.2,.48],[-.2,-.48],[.2,-.48]]){const p=pivot(x,.86,z);boxM(.2,.86,.2,m,0,-.43,0,p);boxM(.22,.14,.22,hoof,0,-.8,0,p);legs.push(p)}
    const hp=pivot(0,1.45,.6);P2.head=hp;boxM(.3,.62,.34,m,0,.2,.05,hp);boxM(.1,.62,.2,mane,0,.24,-.12,hp);headM(.32,.34,.62,D,m,0,.48,.32,hp);
    if(uni){const RB=[0xff5050,0xffa030,0xffe040,0x50d060,0x40a0ff,0xa060ff];for(let i=0;i<6;i++){const mm=mat(RB[i]);mats.push(mm);boxM(.14,.12,.2,mm,0,.6-i*.1,-.14,hp);boxM(.14,.14,.12,mm,0,1.3-i*.06,-.62-i*.04,root)}
      const hm=new THREE.MeshLambertMaterial({color:0xffe080,emissive:0xffc040,emissiveIntensity:.6});mats.push(hm);const hn=new THREE.Group();hn.position.set(0,.68,.5);hn.rotation.x=.5;hp.add(hn);for(let i=0;i<4;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(.09-i*.018,.12,.09-i*.018),hm);b.position.y=i*.11;b.rotation.y=i*.6;hn.add(b)}P2.horn=hn.children[0]}}
  else if(type==='dragon'){const wingM=mat(0x2a1e36),bone=mat(0x3a2c48);mats.push(wingM,bone);
    boxM(1.6,1.2,3.4,m,0,1.2,0,root);boxM(.7,.7,1.8,m,0,1.6,2.3,root);for(let k=0;k<4;k++)boxM(.5-k*.08,.5-k*.08,1.1,m,0,1.2-k*.05,-2.2-k*1.05,root);
    for(const z of[1,-1])for(const x of[-.6,.6]){const p=pivot(x,.7,z*1.1);boxM(.36,.8,.36,m,0,-.3,0,p);legs.push(p)}
    const wl=pivot(-.8,1.7,.2),wr=pivot(.8,1.7,.2);boxM(4,.1,2.4,wingM,-2,0,0,wl);boxM(4,.1,2.4,wingM,2,0,0,wr);boxM(4,.16,.16,bone,-2,.06,1.1,wl);boxM(4,.16,.16,bone,2,.06,1.1,wr);P2.wings=[wl,wr];
    const hp=pivot(0,1.8,3.2);P2.head=hp;headM(1,.8,1.2,D,m,0,.1,.5,hp);boxM(.16,.36,.16,bone,-.3,.65,.2,hp);boxM(.16,.36,.16,bone,.3,.65,.2,hp)}
  else if(type==='crystal'){boxM(1,.3,1,mat(0x2a2a2a),0,.15,0,root);const gm=new THREE.Mesh(new THREE.BoxGeometry(.8,.8,.8),new THREE.MeshBasicMaterial({color:0xff90ff,transparent:true,opacity:.85}));
    gm.position.y=1;gm.rotation.set(.6,0,.6);root.add(gm);const inner=new THREE.Mesh(new THREE.BoxGeometry(.4,.4,.4),new THREE.MeshBasicMaterial({color:0xffffff}));gm.add(inner);P2.gem=gm}
  else if(type==='shade'){
    boxM(.46,.8,.26,m,0,2.0,0,root);
    for(const x of[-.12,.12]){const p=pivot(x,1.6,0);boxM(.12,1.6,.12,m,0,-.8,0,p);legs.push(p)}
    const arms=[];for(const x of[-.3,.3]){const p=pivot(x,2.35,0);boxM(.1,1.5,.1,m,0,-.75,0,p);arms.push(p)}P2.arms=arms;
    const hp=pivot(0,2.4,0);P2.head=hp;headM(.48,.48,.48,D,m,0,.24,0,hp)}
  else if(type==='snowg'){const stick=mat(0x6e4a26),pk=mat(0xe07a20);mats.push(stick,pk);
    boxM(.62,.62,.62,m,0,.31,0,root);boxM(.48,.48,.48,m,0,.86,0,root);
    for(const x of[-1,1]){const a=boxM(.5,.06,.06,stick,x*.42,.96,0,root);if(a)a.rotation.z=x*.5}
    const hp=pivot(0,1.1,0);P2.head=hp;headM(.48,.48,.48,D,pk,0,.24,0,hp)}
  else if(type==='panda'){const blk=mat(0x1a1a1a);mats.push(blk);
    boxM(.9,.8,1.3,m,0,.85,0,root);boxM(.92,.5,.5,blk,0,.92,.25,root);
    for(const[x,z]of[[-.3,.42],[.3,.42],[-.3,-.42],[.3,-.42]]){const p=pivot(x,.5,z);boxM(.3,.5,.3,blk,0,-.25,0,p);legs.push(p)}
    const hp=pivot(0,1.05,.7);P2.head=hp;headM(.62,.52,.44,D,m,0,0,.18,hp);boxM(.16,.14,.08,blk,-.26,.3,.1,hp);boxM(.16,.14,.08,blk,.26,.3,.1,hp)}
  else if(type==='pbear'){const dk=mat(0x222222);mats.push(dk);
    boxM(1,.95,1.6,m,0,1,0,root);
    for(const[x,z]of[[-.32,.5],[.32,.5],[-.32,-.5],[.32,-.5]]){const p=pivot(x,.6,z);boxM(.34,.6,.34,m,0,-.3,0,p);legs.push(p)}
    const hp=pivot(0,1.2,.85);P2.head=hp;headM(.6,.54,.5,D,m,0,0,.22,hp);boxM(.32,.24,.26,m,0,-.08,.56,hp);boxM(.12,.08,.04,dk,0,-.02,.7,hp);boxM(.14,.14,.08,m,-.22,.32,.1,hp);boxM(.14,.14,.08,m,.22,.32,.1,hp)}
  else if(type==='turtle'){const shell=mat(0x3c6e2c),skin=mat(0x7aa860);mats.push(shell,skin);
    boxM(.86,.24,1,shell,0,.3,0,root);boxM(.62,.08,.72,mat(0x56883e),0,.45,0,root);boxM(.7,.08,.84,skin,0,.15,0,root);
    for(const[x,z]of[[-.42,.32],[.42,.32],[-.42,-.32],[.42,-.32]]){const p=pivot(x,.16,z);boxM(.26,.08,.2,skin,x>0?.08:-.08,-.04,0,p);legs.push(p)}
    const hp=pivot(0,.24,.52);P2.head=hp;headM(.3,.24,.3,D,skin,0,0,.12,hp)}
  else if(type==='frog'){const belly=mat(0xd8d090),eye=mat(0xe8d070);mats.push(belly,eye);
    boxM(.5,.26,.6,m,0,.2,0,root);boxM(.46,.06,.5,belly,0,.06,0,root);
    for(const[x,z,l]of[[-.22,.2,.14],[.22,.2,.14],[-.24,-.22,.22],[.24,-.22,.22]]){const p=pivot(x,.12,z);boxM(.14,.12,l,m,0,-.06,0,p);legs.push(p)}
    const hp=pivot(0,.3,.24);P2.head=hp;headM(.48,.22,.3,D,m,0,0,.1,hp);boxM(.12,.1,.12,eye,-.17,.14,.1,hp);boxM(.12,.1,.12,eye,.17,.14,.1,hp)}
  else if(type==='mimic'){const dk=mat(0x5a3a1a),tooth=mat(0xf4f0e4),tongue=mat(0xc0304a),lock=mat(0xc8c8c8);mats.push(dk,tooth,tongue,lock);
    boxM(.9,.5,.9,m,0,.25,0,root);boxM(.92,.06,.92,dk,0,.5,0,root);boxM(.5,.06,.5,tongue,0,.53,.05,root);
    for(let i=0;i<5;i++)boxM(.08,.12,.06,tooth,-.32+i*.16,.58,.4,root);
    const lid=pivot(0,.52,-.45);P2.lid=lid;boxM(.9,.36,.9,m,0,.18,.45,lid);boxM(.92,.06,.92,dk,0,.02,.45,lid);boxM(.14,.18,.06,lock,0,.05,.92,lid);for(let i=0;i<5;i++)boxM(.08,.12,.06,tooth,-.32+i*.16,-.04,.86,lid);
    for(const[x,z]of[[-.3,.3],[.3,.3],[-.3,-.3],[.3,-.3]]){const p=pivot(x,.06,z);boxM(.12,.12,.12,dk,0,-.03,0,p);legs.push(p)}
    const hp=pivot(0,.4,.46);P2.head=hp;headM(.01,.01,.01,D,m,0,0,0,hp)}
  else if(type==='moosh'){const white=mat(0xf0f0ea),cap=mat(0xd02a24),stem=mat(0xe8dcc8),horn=mat(0xe8e0c8);mats.push(white,cap,stem,horn);
    boxM(.72,.66,1.15,m,0,.98,0,root);boxM(.74,.24,.36,white,0,1.12,.15,root);
    for(const[x,z]of[[-.16,.25],[.18,-.05],[-.1,-.35]]){boxM(.08,.16,.08,stem,x,1.38,z,root);boxM(.24,.1,.24,cap,x,1.5,z,root)}
    for(const[x,z]of[[-.24,.4],[.24,.4],[-.24,-.4],[.24,-.4]]){const p=pivot(x,.66,z);boxM(.22,.66,.22,m,0,-.33,0,p);legs.push(p)}
    const hp=pivot(0,1.2,.6);P2.head=hp;headM(.5,.46,.36,D,m,0,0,.15,hp);boxM(.08,.14,.08,horn,-.24,.25,.12,hp);boxM(.08,.14,.08,horn,.24,.25,.12,hp);boxM(.06,.12,.06,stem,.1,.3,0,hp);boxM(.18,.08,.18,cap,.1,.38,0,hp)}
  else if(type==='cow'){
    const white=mat(0xf0f0ea),horn=mat(0xe8e0c8);mats.push(white,horn);
    boxM(.72,.66,1.15,m,0,.98,0,root);boxM(.74,.3,.4,white,0,1.08,.1,root);boxM(.74,.2,.3,white,0,.9,-.35,root);
    for(const[x,z]of[[-.24,.4],[.24,.4],[-.24,-.4],[.24,-.4]]){const p=pivot(x,.66,z);boxM(.22,.66,.22,m,0,-.33,0,p);legs.push(p)}
    const hp=pivot(0,1.2,.6);P2.head=hp;headM(.5,.46,.36,D,m,0,0,.15,hp);boxM(.08,.14,.08,horn,-.24,.25,.12,hp);boxM(.08,.14,.08,horn,.24,.25,.12,hp)}
  else if(type==='chicken'){
    const yel=mat(0xf0b030);mats.push(yel);
    boxM(.36,.34,.48,m,0,.48,0,root);boxM(.06,.24,.3,m,-.21,.5,0,root);boxM(.06,.24,.3,m,.21,.5,0,root);
    for(const x of[-.08,.08]){const p=pivot(x,.3,0);boxM(.05,.3,.05,yel,0,-.15,0,p);legs.push(p)}
    const hp=pivot(0,.68,.2);P2.head=hp;headM(.24,.3,.2,D,m,0,.08,.04,hp)}
  else if(type==='cat'){const st=mat(0xb87830);mats.push(st);
    boxM(.3,.3,.7,m,0,.42,0,root);boxM(.12,.06,.5,st,0,.58,0,root);
    for(const[x,z]of[[-.09,.24],[.09,.24],[-.09,-.26],[.09,-.26]]){const p=pivot(x,.3,z);boxM(.09,.3,.09,m,0,-.15,0,p);legs.push(p)}
    const tl=pivot(0,.5,-.34);boxM(.07,.07,.5,st,0,0,-.25,tl);tl.rotation.x=-.5;P2.tail=tl;
    const hp=pivot(0,.56,.38);P2.head=hp;headM(.3,.26,.24,D,m,0,0,.08,hp);boxM(.07,.1,.04,m,-.09,.17,.04,hp);boxM(.07,.1,.04,m,.09,.17,.04,hp)}
  else if(type==='fox'){const wh=mat(0xf4f0e8),dk=mat(0x2a2020);mats.push(wh,dk);
    boxM(.36,.34,.72,m,0,.46,0,root);
    for(const[x,z]of[[-.11,.24],[.11,.24],[-.11,-.26],[.11,-.26]]){const p=pivot(x,.3,z);boxM(.1,.3,.1,dk,0,-.15,0,p);legs.push(p)}
    const tl=pivot(0,.52,-.36);boxM(.18,.18,.5,m,0,0,-.25,tl);boxM(.19,.19,.12,wh,0,0,-.5,tl);tl.rotation.x=.35;P2.tail=tl;
    const hp=pivot(0,.62,.38);P2.head=hp;headM(.4,.32,.3,D,m,0,0,.1,hp);boxM(.18,.12,.16,wh,0,-.08,.3,hp);boxM(.1,.14,.06,m,-.13,.22,.06,hp);boxM(.1,.14,.06,m,.13,.22,.06,hp)}
  else if(type==='wolf'){
    const dark=mat(0x8a8a8a);mats.push(dark);
    boxM(.4,.4,.8,m,0,.58,0,root);boxM(.46,.46,.36,m,0,.62,.26,root);
    for(const[x,z]of[[-.12,.28],[.12,.28],[-.12,-.3],[.12,-.3]]){const p=pivot(x,.42,z);boxM(.12,.42,.12,m,0,-.21,0,p);legs.push(p)}
    const tl=pivot(0,.68,-.4);boxM(.1,.1,.42,dark,0,0,-.2,tl);tl.rotation.x=.6;P2.tail=tl;
    const hp=pivot(0,.72,.5);P2.head=hp;headM(.36,.32,.28,D,m,0,0,.1,hp);boxM(.18,.14,.16,dark,0,-.06,.3,hp);boxM(.08,.12,.06,m,-.11,.21,.06,hp);boxM(.08,.12,.06,m,.11,.21,.06,hp)}
  else if(type==='villager'){
    const skin=mat(0xc69c7c);mats.push(skin);
    boxM(.5,1.05,.32,m,0,.97,0,root);
    for(const x of[-.12,.12]){const p=pivot(x,.45,0);boxM(.2,.45,.22,m,0,-.225,0,p);legs.push(p)}
    boxM(.6,.2,.24,m,0,1.22,.24,root);boxM(.3,.16,.2,skin,0,1.22,.3,root);
    const hp=pivot(0,1.5,0);P2.head=hp;headM(.44,.5,.44,D,skin,0,.25,0,hp);boxM(.1,.2,.12,skin,0,.15,.27,hp)}
  else if(type==='zombie'||type==='ghoul'||type==='ashkin'||type==='golem'||type==='colossus'||type==='irong'||type==='cgolem'||type==='lich'||type==='witch'||type==='yeti'||type==='ebeast'||type==='mummy'||type==='pharaoh'||type==='fknight'||type==='fqueen'||type==='qwar'){
    const shirt=m,pants=mat(D.pants||0x3b3a8a),skin=mat(D.skin||0x5d9b52);mats.push(pants,skin);
    boxM(.5,.7,.26,shirt,0,1.1,0,root);
    for(const x of[-.13,.13]){const p=pivot(x,.75,0);boxM(.24,.75,.24,pants,0,-.375,0,p);legs.push(p)}
    const arms=[];for(const x of[-.37,.37]){const p=pivot(x,1.38,0);boxM(.22,.22,.7,skin,0,-.05,.3,p);arms.push(p)}P2.arms=arms;
    const hp=pivot(0,1.45,0);P2.head=hp;headM(.48,.48,.48,D,skin,0,.24,0,hp);
    if(type==='pharaoh'){const gd=mat(0xf0c050),bl=mat(0x2c54be);mats.push(gd,bl);boxM(.56,.14,.3,gd,0,1.4,0,root);boxM(.54,.1,.3,bl,0,1.28,0,root);boxM(.16,.6,.29,gd,0,.62,0,root);boxM(.6,.5,.12,bl,0,.28,-.24,hp);boxM(.62,.12,.5,gd,0,.5,0,hp);boxM(.08,.26,.08,bl,0,-.12,.2,hp);boxM(.07,.07,1.3,gd,0,0,.7,arms[1]);boxM(.22,.07,.07,bl,0,0,1.35,arms[1])}
    if(type==='fknight'){const a=mat(0x5c8cb0),e=mat(0xe4f8ff);mats.push(a,e);for(const x of[-.37,.37])boxM(.3,.2,.34,a,x,1.42,0,root);boxM(.54,.34,.32,a,0,1.24,0,root);boxM(.54,.1,.52,a,0,.5,0,hp);boxM(.1,.24,.1,e,0,.64,0,hp);boxM(.07,.8,.12,e,0,.42,.62,arms[1]);boxM(.09,.08,.3,a,0,0,.62,arms[1]);boxM(.5,.62,.08,a,0,.02,.7,arms[0])}
    if(type==='fqueen'){const a=mat(0x6aa6d8),e=mat(0xf2fbff),g=mat(0x3a78d8);mats.push(a,e,g);boxM(.66,.34,.44,m,0,.62,0,root);boxM(.8,.34,.58,m,0,.3,0,root);boxM(.92,.14,.7,e,0,.08,0,root);boxM(.54,.1,.3,a,0,.84,0,root);boxM(.7,1.1,.06,a,0,.86,-.2,root);boxM(.66,.16,.34,e,0,1.42,0,root);boxM(.54,.66,.14,e,0,.1,-.22,hp);boxM(.54,.1,.54,a,0,.52,0,hp);for(const[x,z,h]of[[0,.24,.34],[-.18,.22,.22],[.18,.22,.22],[-.25,-.05,.2],[.25,-.05,.2]])boxM(.09,h,.07,e,x,.56+h/2,z,hp);boxM(.09,.1,.05,g,0,.56,.28,hp);boxM(.07,1.5,.07,a,0,.1,.66,arms[1]);boxM(.22,.22,.22,g,0,.95,.66,arms[1]);boxM(.1,.42,.1,e,0,1.1,.66,arms[1])}
    if(type==='qwar'){const s=mat(0x4a2c14),g=mat(0x3ac088),r=mat(0xd84a3a),w=mat(0xf0ead0);mats.push(s,g,r,w);for(const[x,y,z]of[[-.14,1.3,.14],[.12,1.18,.14],[-.05,.98,.14],[.18,.9,.14],[-.15,1.2,-.14],[.1,1,-.14]])boxM(.09,.09,.02,s,x,y,z,root);boxM(.54,.1,.3,g,0,.76,0,root);boxM(.2,.36,.04,r,0,.6,.15,root);boxM(.52,.14,.52,m,0,.5,0,hp);for(const x of[-.19,.19])boxM(.12,.12,.08,m,x,.62,.05,hp);[-.2,-.1,0,.1,.2].forEach((x,i)=>boxM(.08,.34-Math.abs(x)*.6,.05,i%2?r:g,x,.7,-.2,hp));boxM(.07,1.1,.07,s,0,.2,.62,arms[1]);boxM(.2,.4,.05,w,0,.7,.62,arms[1])}
    if(type==='mummy'){const w=mat(0xb09e70);mats.push(w);for(const y of[.86,1.08,1.3])boxM(.52,.05,.28,w,0,y,0,root);boxM(.05,.4,.03,w,.2,.5,-.15,root)}
    if(type==='ebeast'){boxM(.86,.72,.5,m,0,1.12,0,root);boxM(.98,.2,.54,skin,0,1.46,0,root);for(const x of[-.37,.37])boxM(.3,.3,.3,m,x,1.2,.55,root)}
    if(type==='yeti'){boxM(.78,.8,.46,m,0,1.08,0,root);boxM(.9,.22,.5,m,0,1.42,0,root);boxM(.56,.3,.36,m,0,.62,0,root);root.scale.setScalar(1.4)}
    if(type==='lich'){const gold=mat(0xe0b040),gem=mat(0x40ffb0);mats.push(gold,gem);boxM(.52,.1,.52,gold,0,.55,0,hp);for(const[a,b]of[[-.2,-.2],[.2,-.2],[-.2,.2],[.2,.2],[0,-.22]])boxM(.08,.18,.08,gold,a,.68,b,hp);boxM(.1,.1,.06,gem,0,.56,-.27,hp)}
    if(type==='witch'){const hat=mat(0x1e1424),band=mat(0x7a3aa0);mats.push(hat,band);boxM(.7,.06,.7,hat,0,.5,0,hp);boxM(.44,.22,.44,hat,0,.64,0,hp);boxM(.46,.06,.46,band,0,.56,0,hp);boxM(.28,.2,.28,hat,0,.84,-.04,hp);boxM(.14,.16,.14,hat,0,1,-.1,hp);boxM(.08,.16,.1,skin,0,.18,.3,hp)}}
  else if(type==='spider'||type==='cspider'||type==='mspider'){if(type==='mspider'){const cm=mat(0xa8e8ff);mats.push(cm);for(const[x,z,h]of[[-.2,-.3,.4],[.15,-.45,.3],[0,-.15,.5],[.22,-.2,.25]]){const c=boxM(.12,h,.12,cm,x,.85+h/2,z,root);c.rotation.z=x*1.2}}
    boxM(.8,.55,.9,m,0,.55,-.35,root);boxM(.5,.45,.45,m,0,.55,.25,root);
    for(let i=0;i<8;i++){const s=i<4?-1:1,k=i%4,p=pivot(s*.25,.55,.25-k*.22);boxM(.9,.08,.08,m,s*.45,-.12,0,p);p.rotation.z=s*.35;legs.push(p)}
    const hp=pivot(0,.6,.45);P2.head=hp;headM(.46,.4,.36,D,m,0,0,.12,hp)}
  if(D.scale)root.scale.setScalar(D.scale);
  return P2}

function spawnMob(type,x,y,z){
  const D=MOBDEF[type],R=buildMob(type);scene.add(R.root);
  const mb={type,D,R,p:new THREE.Vector3(x,y,z),v:new THREE.Vector3(),yaw:Math.random()*6.28,hp:D.hp,ground:false,
    walk:0,dir:0,wanderT:0,move:false,hurtT:0,atkT:0,panic:0,burnT:0,soundT:3+Math.random()*8,dead:0};
  mobs.push(mb);if(type==='parrot')paintParrot(mb);return mb}
function removeMob(mb){scene.remove(mb.R.root);mb.R.root.traverse(o=>{if(o.geometry)o.geometry.dispose()});const i=mobs.indexOf(mb);if(i>=0)mobs.splice(i,1)}
function clearMobs(){while(mobs.length)removeMob(mobs[0])}

/* 簡單 AABB 碰撞 */
function mobMove(mb,a,d){if(!d)return false;return collideMove(mb.p,mb.D.w/2,mb.D.h,a,d,()=>{mb.ground=true})}
const loadedAt=(x,z)=>{const c=chunks.get(K(x>>4,z>>4));return c&&!c.dirty};
function nearLight(x,y,z){for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const c=chunks.get(K((x>>4)+dx,(z>>4)+dz));if(!c)continue;
  for(const i of c.srcs){const bx=c.cx*CS+i%CS,bz=c.cz*CS+(i/CS|0)%CS,by=i/CSCS|0;if(Math.abs(bx-x)+Math.abs(by-y)+Math.abs(bz-z)<10)return true}}return false}

function tickMobs(dt){
  if(!ready)return;
  // 生成
  spawnT-=dt;if(spawnT<=0){spawnT=bloodMoon?.45:1;if(inVoid(P.p.x))voidSpawn();else if(inMagic(P.p.x)){if(typeof magicSpawn==='function')magicSpawn()}else if(inNether(P.p.x))netherSpawn();else trySpawn()}
  const seen0=survival()&&!dead&&!fxOn('invis');
  for(let i=mobs.length-1;i>=0;i--){const mb=mobs[i],D=mb.D,p=mb.p,cg=copAim(mb),pp=cg?copP.p:P.p,canTarget=cg?survival():seen0;copVic=cg?mb:null;/* 兩人同玩：離客人比較近就追客人 */
    const dx=pp.x-p.x,dz=pp.z-p.z,dist=Math.hypot(dx,dz),dy=pp.y-p.y;
    // 寵物：離太遠就傳送到玩家身邊；所在區塊還沒載入時先暫停
    if(mb.tame&&!mb.sit&&dist>24&&!mb.dead){p.set(pp.x+(Math.random()-.5)*2,pp.y+.1,pp.z+(Math.random()-.5)*2);mb.v.set(0,0,0)}
    if(!mb.tame&&!mb.owned&&!mb.label&&(dist>96||!loadedAt(Math.floor(p.x),Math.floor(p.z)))){removeMob(mb);continue}
    if((mb.tame||mb.owned||mb.label)&&!loadedAt(Math.floor(p.x),Math.floor(p.z)))continue;
    if(mb.tw){mb.hurtT=Math.max(0,mb.hurtT-dt);mb.R.root.position.copy(p);mb.R.root.rotation.y=0;mb.R.twHead.rotation.y=mb.twi<0?mb.R.twHead.rotation.y:mb.yaw;for(const m of mb.R.mats)m.emissive.setRGB(mb.hurtT>0?.5:0,0,0);continue}
    if(mb.dead){mb.dead-=dt;mb.R.root.rotation.z=Math.min(1.5,(.6-mb.dead)*5);if(mb.dead<=0){burst(p.x-.5,p.y,p.z-.5,WOOL,16,1.5);removeMob(mb)}continue}
    mb.hurtT=Math.max(0,mb.hurtT-dt);mb.atkT=Math.max(0,mb.atkT-dt);mb.panic=Math.max(0,mb.panic-dt);
    if(D.free){freeMobTick(mb,dt,dx,dy,dz,dist);mb.R.root.position.copy(p);mb.R.root.rotation.y=mb.yaw;const red=mb.hurtT>0;for(const m of mb.R.mats)m.emissive.setRGB(red?.6:0,0,0);continue}
    // 行為
    let want=0,face=mb.yaw;
    let custom=false;
    if(P.riding===mb){custom=true;[face,want]=rideSteer(mb,dt)}else if(D.steer){const r=D.steer(mb,dt,dx,dy,dz,dist,canTarget);if(r){custom=true;[face,want]=r}}
    if(mb.type==='shade'){const r=shadeSteer(mb,dt,dx,dy,dz,dist);if(r){custom=true;[face,want]=r}}
    if(mb.type==='fox'){const r=foxSteer(mb,dt,dx,dz,dist);if(r){custom=true;[face,want]=r}}if(mb.type==='mimic')mimicSteer(mb,dt,dist);if(mb.type==='crab')crabSteer(mb,dt,dist,dx,dz);if(mb.type==='raccoon'){const r=raccoonSteer(mb,dt,dist,dx,dz);if(r){custom=true;[face,want]=r}}if(mb.type==='snail'){const r=snailSteer(mb,dt,dist,dx,dz);if(r){custom=true;[face,want]=r}}if(mb.type==='ginger'){const sneak=keys.ShiftLeft||keys.ShiftRight;if(dist<(sneak?4:12)&&!dead){custom=true;face=Math.atan2(-dx,-dz)+Math.sin(performance.now()/400)*.6;want=mb.D.speed;if(mb.ground&&Math.random()<dt*1.2)mb.v.y=5;if(!mb.taunt&&dist<10){mb.taunt=1;toast('🍪「快跑快跑，你抓不到我，我是薑餅人！」')}}}if(mb.type==='chameleon'){const r=chameleonSteer(mb,dt,dist,dx,dz);custom=true;[face,want]=r}if(mb.type==='monkey'){const r=monkeySteer(mb,dt,dist,dx,dz);custom=true;[face,want]=r}if(mb.type==='seal'){const r=sealSteer(mb,dt,dist,dx,dz);custom=true;[face,want]=r}if(mb.type==='reindeer'){const r=reindeerSteer(mb,dt,dist,dx,dz);if(r){custom=true;[face,want]=r}}if(mb.type==='peacock'){const r=peacockSteer(mb,dt,dist,dx,dz);custom=true;[face,want]=r}if(mb.type==='flamingo'){const r=flamingoSteer(mb,dt,dist,dx,dz);custom=true;[face,want]=r}if(mb.type==='snake'){const r=snakeSteer(mb,dt,dist,dx,dz);custom=true;[face,want]=r}if(mb.type==='lizard'){const r=lizardSteer(mb,dt,dist,dx,dz);if(r){custom=true;[face,want]=r}if(mb.R.tail&&!mb.tailLost)mb.R.tail.rotation.y=Math.sin(performance.now()/300)*.3}if(mb.type==='tumble'){const r=tumbleSteer(mb,dt);custom=true;[face,want]=r}if(mb.type==='duck'){const r=duckSteer(mb,dt,dist,dx,dz);if(r){custom=true;[face,want]=r}}if(mb.type==='squirrel'){const r=squirrelSteer(mb,dt,dist,dx,dz);if(r){custom=true;[face,want]=r}}if(mb.type==='penguin'){const r=penguinSteer(mb,dt,dist,dx,dz);if(r){custom=true;[face,want]=r}}if(mb.type==='hedgehog'){const r=hedgeSteer(mb,dt,dist,dx,dz);if(r){custom=true;[face,want]=r}}if(mb.type==='goat'){const r=goatSteer(mb,dt,dist,dx,dz);if(r){custom=true;[face,want]=r}}if(mb.type==='deer'){const r=deerSteer(mb,dt,dist,dx,dz);if(r){custom=true;[face,want]=r}}
    if(mb.type==='frog'){const r=frogSteer(mb,dt);if(r){custom=true;[face,want]=r}}
    if(mb.type==='pbear'){const r=bearSteer(mb,dt,dx,dz,dist);if(r){custom=true;[face,want]=r}}
    if(mb.type==='cat'){const r=catSteer(mb,dt,dx,dz,dist);if(r){custom=true;[face,want]=r}if(mb.R.tail)mb.R.tail.rotation.x=mb.sit?.9:-.5+Math.sin(performance.now()/300)*.15}
    if((mb.type==='skeleton'||mb.type==='shade')&&!mb.D.boss){const r=catFear(mb);if(r){custom=true;[face,want]=r}}
    if(mb.raid){const r=raidSteer(mb,dist);if(r){custom=true;[face,want]=r}}
    if(mb.twd){const r=twSteer(mb,dt,dist,canTarget&&Math.abs(dy)<2);if(r){custom=true;[face,want]=r}}
    if(mb.type==='villager'){const r=vllSteer(mb,dt,P.p.x-p.x,P.p.z-p.z,Math.hypot(P.p.x-p.x,P.p.z-p.z));if(r){custom=true;[face,want]=r}}
    if(mb.type==='mate'){const r=mateSteer(mb,dt,dx,dz,dist);if(r){custom=true;[face,want]=r}}
    if(mb.type==='snowg'){const r=snowSteer(mb,dt);if(r){custom=true;[face,want]=r}}
    if(mb.type==='lich'){const r=lichSteer(mb,dt,dx,dz,dist);if(r){custom=true;[face,want]=r}}
    if(mb.type==='irong'||mb.type==='cgolem'){const r=golemSteer(mb,dt,dx,dz,dist);if(r){custom=true;[face,want]=r}}
    if(D.swim||D.fly){custom=true;mb.turnT=(mb.turnT||0)-dt;const inWat=getBlock(Math.floor(p.x),Math.floor(p.y+.2),Math.floor(p.z))===WATER;
      if(D.swim&&!inWat){want=0;face=mb.yaw;mb.dryT=(mb.dryT||0)+dt;if(mb.ground&&Math.random()<dt*2){mb.v.y=4;mb.v.x=(Math.random()-.5)*3;mb.v.z=(Math.random()-.5)*3}if(mb.dryT>6){mb.dryT=4;hurtMob(mb,1,null)}}
      else{if(mb.turnT<=0){mb.turnT=1+Math.random()*2.5;mb.dir=Math.random()*6.28;mb.ty=(Math.random()-.5)*(D.fly?2.4:1.2)}
        // 蝙蝠被玩家嚇到會飛開；碰到水面以上的魚會往下游
        if(mb.type==='bat'&&dist<3)mb.dir=Math.atan2(-dx,-dz);if(mb.type==='bee')beeSteer(mb,dt,dist,dx,dy,dz);if(mb.type==='parrot')parrotSteer(mb,dt,dist,dx,dy,dz);if(mb.type==='owl')owlSteer(mb,dt,dist,dx,dy,dz);if(mb.type==='ghost')ghostSteer(mb,dt,dist,dx,dy,dz);if(mb.type==='wisp')wispSteer(mb,dt,dist,dx,dy,dz);if(mb.type==='warden')wardenSteer(mb,dt,dist,dx,dy,dz);if(mb.type==='mspider')mspiderSteer(mb,dt,dist);if(mb.type==='jelly')jellySteer(mb,dt,dist,dx,dy,dz);if(mb.type==='dolphin')dolphinSteer(mb,dt,dist,dx,dy,dz);if(mb.type==='octopus')octSteer(mb,dt,dist,dx,dy,dz);if(mb.type==='kraken')krakenSteer(mb,dt,dist,dx,dy,dz);if(mb.type==='shark'){sharkSteer(mb,dt,dist,dx,dy,dz);if(mb.R.tail)mb.R.tail.rotation.y=Math.sin(performance.now()/250)*.35}if(D.swim&&getBlock(Math.floor(p.x),Math.floor(p.y+.6),Math.floor(p.z))!==WATER)mb.ty=-1;
        face=mb.dir;want=D.speed*(mb.spd==null?1:mb.spd);mb.flyY=mb.ty}
      if(mb.R.wings){const f=Math.sin(performance.now()/40)*.9;mb.R.wings[0].rotation.z=f;mb.R.wings[1].rotation.z=-f}}
    if(D.slime){custom=true;mb.hopT=(mb.hopT||0)-dt;const ch=canTarget&&dist<16;
      if(mb.ground){want=0;if(mb.hopT<=0){mb.hopT=ch?.9+Math.random()*.6:2+Math.random()*3;face=ch?Math.atan2(dx,dz):Math.random()*6.28;mb.yaw=face;
          mb.v.y=D.w>.8?7.6:6.4;mb.v.x=Math.sin(face)*D.speed;mb.v.z=Math.cos(face)*D.speed;mobSound(mb,.3)}else face=mb.yaw}
      else{face=mb.yaw;want=D.speed}
      if(ch&&dist<D.w/2+.6&&Math.abs(dy)<1.2&&mb.atkT<=0){mb.atkT=1;petsDefend(mb);if(shieldBlock(p.x,p.z)){mb.v.x-=dx/(dist||1)*4;mb.v.z-=dz/(dist||1)*4}else{damage(survival()?armorHit(D.dmg):D.dmg,D.why);if(D.poison)poisonP(D.poison);thornsHit(mb)}}
      mb.R.root.scale.y=(D.scale||1)*(mb.ground?.85+.15*Math.min(1,Math.max(0,mb.hopT)):1.15)}
    if(mb.type==='wolf'&&(mb.tame||mb.angry)){custom=true;
      let tgt=null;
      if(mb.tame){if(mb.target&&(mb.target.dead||!mobs.includes(mb.target)||mb.target.p.distanceTo(p)>20))mb.target=null;tgt=mb.target;if(mb.hp<petHp(mb))mb.hp=Math.min(petHp(mb),mb.hp+dt*.1)}
      else if(canTarget&&dist<20)tgt='player';else mb.angry=0;
      if(mb.sit)want=0;
      else if(tgt){const tp=tgt==='player'?pp:tgt.p,tx=tp.x-p.x,tz=tp.z-p.z,td=Math.hypot(tx,tz);face=Math.atan2(tx,tz);want=td>.9?D.speed*1.15:0;
        if(td<1.4&&Math.abs(tp.y-p.y)<1.6&&mb.atkT<=0){mb.atkT=.9;if(tgt==='player'){if(!shieldBlock(p.x,p.z))damage(survival()?armorHit(D.dmg):D.dmg,D.why)}else{hurtMob(tgt,mb.tame?petBite(mb):4,p);if(mb.tame&&petLv(mb)>=6)tgt.bleed=4}}}
      else if(mb.tame&&dist>3){face=Math.atan2(dx,dz);want=D.speed*(dist>8?1.2:.7)}
      if(mb.R.tail)mb.R.tail.rotation.x=mb.tame?-.2:.7}
    // 繁殖：餵過食物的同種動物會互相靠近，生出小動物
    if(mb.loveCD>0)mb.loveCD-=dt;
    if(!custom&&mb.love>0){mb.love-=dt;if(Math.random()<dt*2)burst(p.x-.5,p.y+D.h*.8,p.z-.5,FLOWER_R,1,.4);
      const mate=mobs.find(o=>o!==mb&&o.type===mb.type&&o.love>0&&!o.dead&&!o.baby&&o.p.distanceTo(p)<8);
      if(mate){custom=true;const mx=mate.p.x-p.x,mz=mate.p.z-p.z,md=Math.hypot(mx,mz);face=Math.atan2(mx,mz);want=md>.9?D.speed*.8:0;
        if(md<1.3){mb.love=mate.love=0;mb.loveCD=mate.loveCD=300;if(!(mb.type==='turtle'&&layEggs((p.x+mate.p.x)/2,p.y,(p.z+mate.p.z)/2))){const b=spawnMob(mb.type,(p.x+mate.p.x)/2,p.y+.2,(p.z+mate.p.z)/2);b.baby=300;if(b.type==='fox'){b.trust=1;b.owned=1;achieve('fox')}}
          burst(p.x-.5,p.y+.8,p.z-.5,FLOWER_R,8,1);spawnXP(p.x,p.y+.5,p.z,1+Math.random()*6);ST.breedN=(ST.breedN||0)+1;achieve('breed')}}}
    if(mb.baby>0){mb.baby-=dt;mb.R.root.scale.setScalar(mb.baby>0?.5+.5*(1-mb.baby/300):1)}
    const chasing=!custom&&D.hostile&&canTarget&&dist<18&&Math.abs(dy)<8&&(daylight<.5||mb.type!=='spider'||mb.angry);
    if(custom){}
    else if(chasing&&D.ranged){face=Math.atan2(dx,dz);want=dist>11?D.speed:dist<6?-D.speed*.7:0;
      if(dist<18&&mb.atkT<=0&&canSee(mb)&&D.snow){mb.atkT=3+Math.random();throwSnow(mb,dx,dy,dz,dist);mb.swing=.4}else if(dist<16&&mb.atkT<=0&&canSee(mb)&&D.potion){mb.atkT=2.6+Math.random();throwPotion(mb,dx,dy,dz,dist);mb.swing=.3}else if(dist<16&&mb.atkT<=0&&canSee(mb)){mb.atkT=2+Math.random();shootArrow(new THREE.Vector3(p.x,p.y+1.5,p.z),new THREE.Vector3(dx,dy-.3+dist*dist/36,dz),18,mb);mb.swing=.3}}
    else if(chasing){face=Math.atan2(dx,dz);want=dist>D.w/2+.5?D.speed:0;
      if(dist<(D.w/2+.75)&&Math.abs(dy)<1.6&&mb.atkT<=0){mb.atkT=1;petsDefend(mb);if(shieldBlock(p.x,p.z)){mb.v.x-=dx/(dist||1)*4;mb.v.z-=dz/(dist||1)*4}else{damage(survival()?armorHit(D.dmg):D.dmg,D.why);if(D.poison)poisonP(D.poison);thornsHit(mb)};if(D.fire&&survival())P.fire=Math.max(P.fire,4);if(P.hurtT>.45){P.v.x+=dx/(dist||1)*5;P.v.z+=dz/(dist||1)*5;P.v.y=Math.max(P.v.y,5)}if(mb.R.arms)mb.swing=.3}}
    else if(mb.panic>0){face=Math.atan2(-dx,-dz)+Math.sin(mb.panic*3)*.5;want=D.speed*1.6}
    else{mb.wanderT-=dt;if(mb.wanderT<=0){mb.wanderT=2+Math.random()*5;mb.move=Math.random()<.55;mb.dir=Math.random()*6.28}
      if(mb.home&&Math.hypot(mb.home[0]-p.x,mb.home[2]-p.z)>16){mb.dir=Math.atan2(mb.home[0]-p.x,mb.home[2]-p.z);mb.move=true}
      face=mb.dir;want=mb.move?D.speed*.55:0;
      if(D.hostile&&!mb.label&&!mb.post&&!mb.raid&&!mb.twd&&!mb.trial&&daylight>.5&&dist>40&&Math.random()<dt*.05){removeMob(mb);continue}}
    // 轉向
    let dyaw=((face-mb.yaw+Math.PI*3)%(Math.PI*2))-Math.PI;mb.yaw+=dyaw*Math.min(1,dt*6);
    const fx=Math.sin(mb.yaw),fz=Math.cos(mb.yaw);
    // 避開懸崖與水（被動生物）
    if(want&&!chasing&&!mb.twd&&mb.ground){const ax=Math.floor(p.x+fx*.9),az=Math.floor(p.z+fz*.9);let ok=false;
      for(let k=0;k<=3;k++){const b=getBlock(ax,Math.floor(p.y)-k,az);if(b===WATER)break;if(SOLID[b]){ok=true;break}}
      if(!ok){mb.dir+=Math.PI*.8;mb.yaw+=.3;want=0}}
    const k=Math.min(1,dt*(mb.ground?10:2));
    if(mb.hurtT<=.3){mb.v.x+=(fx*want-mb.v.x)*k;mb.v.z+=(fz*want-mb.v.z)*k}
    const fb=getBlock(Math.floor(p.x),Math.floor(p.y+.3),Math.floor(p.z)),inW=fb===WATER||fb===LAVA;
    if(fb===LAVA&&!D.fire){mb.lavaT=(mb.lavaT||0)-dt;if(mb.lavaT<=0){mb.lavaT=.5;hurtMob(mb,4,null);burst(p.x-.5,p.y+.5,p.z-.5,FURNACE_LIT,4,.8)}}
    if(mb.flyY!=null&&(D.fly||(D.swim&&inW))){mb.v.y+=(mb.flyY-mb.v.y)*Math.min(1,dt*3)}
    else if(inW){mb.v.y=Math.min(mb.v.y+18*dt,2.2)}else mb.v.y=Math.max(mb.v.y-26*moonG*dt,mb.type==='chicken'?-2.5:-40);
    // 與玩家、其他生物互相推開
    const minD=D.w/2+.3;if(dist<minD&&Math.abs(dy)<D.h){const l=dist||1;mb.v.x-=dx/l*4*dt*10;mb.v.z-=dz/l*4*dt*10}
    for(const o of mobs){if(o===mb||o.dead)continue;const ox=p.x-o.p.x,oz=p.z-o.p.z,od=Math.hypot(ox,oz),r=(D.w+o.D.w)/2*.8;if(od<r&&od>1e-3&&Math.abs(p.y-o.p.y)<1){mb.v.x+=ox/od*dt*20;mb.v.z+=oz/od*dt*20}}
    mb.ground=false;const bx=mobMove(mb,0,mb.v.x*dt),bz=mobMove(mb,2,mb.v.z*dt);if(mobMove(mb,1,mb.v.y*dt))mb.v.y=0;
    if((bx||bz)&&want){if(D.climb)mb.v.y=3.5;else if(mb.ground)mb.v.y=8.4;else if(!chasing)mb.dir+=1}
    // 白天曬太陽的殭屍會燃燒
    if((mb.type==='zombie'||mb.type==='skeleton')&&!mb.twd&&daylight>.6&&!inW&&rainAmt<.5){const c=chunks.get(K(Math.floor(p.x)>>4,Math.floor(p.z)>>4));
      if(c&&!inTower()&&p.y+1>=c.hmap[(Math.floor(p.x)&15)+(Math.floor(p.z)&15)*CS]){mb.burnT-=dt;if(Math.random()<dt*8)burst(p.x-.5,p.y+1,p.z-.5,FURNACE_LIT,1,.5);if(mb.burnT<=0){mb.burnT=1;hurtMob(mb,1,null)}}}
    // 著火（火焰附魔）
    if(mb.fireT>0){mb.fireT-=dt;if(Math.random()<dt*10)burst(p.x-.5,p.y+.6,p.z-.5,FURNACE_LIT,1,.6);mb.fireTick=(mb.fireTick||0)-dt;if(mb.fireTick<=0){mb.fireTick=1;hurtMob(mb,1,null)}}
    // 叫聲
    mb.soundT-=dt;if(mb.soundT<=0){mb.soundT=6+Math.random()*10;if(dist<16)mobSound(mb,.5)}
    // 動畫
    const sp=Math.hypot(mb.v.x,mb.v.z);mb.walk+=dt*sp*4;const sw=Math.sin(mb.walk)*Math.min(1,sp)*.7;
    const L=mb.R.legs;if(mb.type==='spider'||mb.type==='cspider'||mb.type==='mspider')L.forEach((g,j)=>g.rotation.y=Math.sin(mb.walk+j*1.3)*.35*Math.min(1,sp));else L.forEach((g,j)=>g.rotation.x=(j%2?sw:-sw)*(j>1&&L.length===4?-1:1));
    if(mb.R.arms){mb.swing=Math.max(0,(mb.swing||0)-dt);mb.R.arms.forEach((a,j)=>a.rotation.x=-.1+Math.sin(mb.walk*.5+j)*.05-(mb.swing>0?Math.sin(mb.swing/.3*Math.PI)*.8:0))}
    if(mb.R.head){mb.R.head.rotation.x=chasing?clamp(-Math.atan2(dy+1.2-D.h*.8,dist),-.6,.6):0}
    mb.R.root.position.copy(p);mb.R.root.rotation.y=mb.yaw;
    const red=mb.hurtT>0,glow=mb.type==='ghost'?.45:mb.type==='wisp'?.8:mb.type==='colossus'?.32:mb.type==='warden'?.25:mb.type==='mspider'?.12:mb.type==='cgolem'?.18:mb.type==='lich'?.1:0;if(mb.type==='jelly'){const c=new THREE.Color(mb.jc||0xff7ac8).multiplyScalar(.75);for(const m of mb.R.mats)m.emissive.copy(red?new THREE.Color(.6,0,0):c)}else for(const m of mb.R.mats)m.emissive.setRGB(red?.6:glow*.85,glow*.9,glow)}}

/* 寵物狼會去咬攻擊主人或被主人攻擊的怪物 */
function petsDefend(foe){if(!foe||foe.dead)return;for(const m of mobs)if(m.tame&&m.type==='wolf'&&!m.sit&&!m.dead&&m!==foe&&!m.target&&m.p.distanceTo(P.p)<20)m.target=foe}
function tameWolf(mb,quiet){mb.tame=true;mb.angry=0;mb.hp=20;mb.target=null;const red=mat(0xd02020);mb.R.mats.push(red);boxM(.4,.08,.3,red,0,-.14,0,mb.R.head);
  if(quiet)return;burst(mb.p.x-.5,mb.p.y+.8,mb.p.z-.5,FLOWER_R,10,1);toast('馴服了一隻狼！右鍵可以讓牠坐下或跟著你');achieve('tame');dirtySave=true}
/* 環境生物：海裡的魚、黑暗洞穴裡的蝙蝠 */
function ambientSpawn(){if(Math.random()<.12)dolphinSpawn();if(Math.random()<.06)sharkSpawn();if(Math.random()<.12)octSpawn();if(Math.random()<.2)jellySpawn();if(Math.random()<.15)squidSpawn();let fish=0,bats=0;for(const m of mobs){if(m.type==='fish')fish++;else if(m.type==='bat')bats++}
  const a=Math.random()*6.28,r=8+Math.random()*18,x=Math.floor(P.p.x+Math.sin(a)*r),z=Math.floor(P.p.z+Math.cos(a)*r);if(!loadedAt(x,z))return;
  if(fish<6&&getBlock(x,SEA,z)===WATER&&getBlock(x,SEA-2,z)===WATER&&Math.random()<.6){const n=1+(Math.random()*3|0);for(let i=0;i<n;i++)spawnMob('fish',x+.5+(Math.random()-.5),SEA-1.5,z+.5+(Math.random()-.5));return}
  if(bats<4&&Math.random()<.5){const y=Math.floor(P.p.y)+Math.floor((Math.random()-.5)*12);if(y<6)return;const c=chunks.get(K(x>>4,z>>4));if(!c||y>=c.hmap[(x&15)+(z&15)*CS]-2)return;
    if(getBlock(x,y,z)===AIR&&getBlock(x,y+1,z)===AIR&&!nearLight(x,y,z))spawnMob('bat',x+.5,y+.2,z+.5)}}
function pickHostile(x,z){if(diff===0)return null;if(x!=null&&column(x,z).bio==='swamp'&&Math.random()<.5)return'slime';const r=Math.random();return r<.06?'shade':r<.47?'zombie':r<.76?'skeleton':'spider'}
/* 骷髏和玩家之間沒有方塊擋住 */
function canSee(mb){const a=new THREE.Vector3(mb.p.x,mb.p.y+1.5,mb.p.z),q0=copVic?copP.p:P.p,b=new THREE.Vector3(q0.x,q0.y+1.5,q0.z),d=b.clone().sub(a),n=Math.ceil(d.length()*2);
  for(let i=1;i<n;i++){const q=a.clone().addScaledVector(d,i/n);if(SOLID[getBlock(Math.floor(q.x),Math.floor(q.y),Math.floor(q.z))])return false}return true}
function mobSound(mb,vol){if(!ac)return;const[a,b]=mb.D.sound;try{tone(a*(.9+Math.random()*.2),b,.22,mb.D.hostile?'sawtooth':'triangle',.06*vol/0.5)}catch(e){}}
function hurtMob(mb,n,from){if(mb.type==='squid'&&!mb.dead)squidInk(mb);if(mb.type==='lizard'&&!mb.dead)lizardHurt(mb);if(mb.type==='snail'&&!mb.dead)snailHurt(mb);
  if(mb.dead)return;mb.hp-=n;mb.hurtT=.4;mobSound(mb,1);
  if(from){const dx=mb.p.x-from.x,dz=mb.p.z-from.z,l=Math.hypot(dx,dz)||1,kb=mb.D.boss?.8:6;mb.v.x=dx/l*kb;mb.v.z=dz/l*kb;mb.v.y=mb.D.boss?0:5;mb.angry=1;if(mb.type==='shade'&&mb.hp>0&&Math.random()<.6)shadeTeleport(mb);if(mb.type==='bee')angerBees(mb.p.x,mb.p.y,mb.p.z,12)}
  if(!mb.D.hostile&&mb.type!=='wolf'&&mb.type!=='pbear')mb.panic=5;if(mb.type==='pbear'){mb.angry=1;mb.calmT=20;for(const o of mobs)if(o.type==='pbear'&&o!==mb&&o.p.distanceTo(mb.p)<12&&!o.baby){o.angry=1;o.calmT=20}}
  if(mb.hp<=0){mb.dead=.6;if(mb.type==='mimic')mimicLoot(mb);if(mb.type==='raccoon')raccoonLoot(mb);if(mb.type==='treant'&&from)achieve('treant');if(mb.type==='ginger'&&from)achieve('ginger');if(from&&mb.D.hostile)ST.kills++;if(mb.type==='slime'){const n=2+(Math.random()*2|0);for(let i=0;i<n;i++)spawnMob('slimelet',mb.p.x+(Math.random()-.5),mb.p.y+.3,mb.p.z+(Math.random()-.5))}if(mb.D.hostile&&from)achieve(from.arrow?'archer':'firstkill');
    if(from&&mb.type!=='villager')spawnXP(mb.p.x,mb.p.y+.5,mb.p.z,mb.D.hostile?(bloodMoon?12:5):1+Math.random()*2);
    if(mb.type==='bandit'&&!mb.raid&&from&&survival()&&Math.random()<.2)spawnItem(RAIDS,1,mb.p.x,mb.p.y+.5,mb.p.z);
    if(survival()&&!mb.baby)for(const[id,a,b]of mb.D.drops){const c=id===BOW?(Math.random()<.08?1:0):a+Math.floor(Math.random()*(b-a+1));if(c>0)spawnItem(id,c,mb.p.x,mb.p.y+.5,mb.p.z)}}}
function attackMob(mb){
  const s=inv[slot],it=s&&IT[s.id];let dmg=(it&&it.dmg?it.dmg:1)+enchOf(s,'sharp')*1.25;
  const fa=enchOf(s,'fire');if(fa)mb.fireT=3*fa;if(it&&it.flame&&!mb.D.fire)mb.fireT=4;
  const crit=!P.ground&&P.v.y<-1&&!P.fly;if(crit){dmg*=1.5;burst(mb.p.x-.5,mb.p.y+mb.D.h*.6,mb.p.z-.5,GOLD,6,.8)}
  if(fxOn('strong'))dmg*=1.35;
  if(s&&s.id===MACE)dmg+=maceHit(mb);
  if(!survival())dmg=999;
  hurtMob(mb,dmg,P.p);if(!mb.tame)petsDefend(mb);swing();attackCool=s&&s.id===MACE?.9:it&&it.tool&&it.tool.type==='sword'?.45:.6;
  if(survival()){P.exh+=.1;if(toolOf(s)){wearTool();if(it.tool.type!=='sword')wearTool()}}}
/* 準心射線與生物 AABB 的交點 */
function mobRay(max){
  camera.getWorldDirection(rdir);const o=camera.position;let best=null;
  for(const mb of mobs){if(mb.dead||mb===P.riding)continue;const hw=mb.D.w/2+.05,lo=[mb.p.x-hw,mb.p.y,mb.p.z-hw],hi=[mb.p.x+hw,mb.p.y+mb.D.h,mb.p.z+hw];
    let t0=0,t1=max;const O=[o.x,o.y,o.z],Dv=[rdir.x,rdir.y,rdir.z];let ok=true;
    for(let a=0;a<3;a++){if(Math.abs(Dv[a])<1e-9){if(O[a]<lo[a]||O[a]>hi[a]){ok=false;break}continue}
      let ta=(lo[a]-O[a])/Dv[a],tb=(hi[a]-O[a])/Dv[a];if(ta>tb)[ta,tb]=[tb,ta];t0=Math.max(t0,ta);t1=Math.min(t1,tb);if(t0>t1){ok=false;break}}
    if(ok&&(!best||t0<best.t))best={mob:mb,t:t0}}
  return best}

function trySpawn(){
  let pas=0,hos=0;for(const m of mobs)if(m.D.hostile)hos++;else if(!m.D.amb)pas++;
  ambientSpawn();
  const night=daylight<.3||(weather===2&&rainAmt>.6);
  for(let tries=0;tries<4;tries++){
    const a=Math.random()*6.28,r=22+Math.random()*26,x=Math.floor(P.p.x+Math.sin(a)*r),z=Math.floor(P.p.z+Math.cos(a)*r);
    const c=chunks.get(K(x>>4,z>>4));if(!c||c.dirty)continue;const hy=c.hmap[(x&15)+(z&15)*CS];
    // 地表
    const top=getBlock(x,hy-1,z);
    if(!night&&pas<10&&top===GRASS&&Math.random()<.35){const rb=Math.random(),bio0=column(x,z).bio,t=bio0==='plains'&&rb>.88?'horse':bio0==='jungle'&&rb>.86?'parrot':bio0==='jungle'&&rb<.14?'panda':bio0==='swamp'&&rb<.4?'frog':rb<.035&&bio0!=='taiga'?'cat':bio0==='cherry'&&rb<.35?'deer':bio0==='taiga'&&rb>.7?'deer':bio0==='taiga'&&rb<.4?'wolf':rb<.3?'pig':rb<.55?'sheep':rb<.8?'cow':'chicken',n=1+(Math.random()*3|0);
      for(let j=0;j<n;j++){const xx=x+(Math.random()*3|0)-1,zz=z+(Math.random()*3|0)-1;spawnMob(t,xx+.5,hy+.05,zz+.5)}pas+=n;continue}
    if(!night&&pas<10&&top===MYCEL&&Math.random()<.3){const n=1+(Math.random()*3|0);for(let j=0;j<n;j++)spawnMob('moosh',x+.5+j*.7,hy+.05,z+.5);pas+=n;continue}
    if(!night&&pas<10&&(top===SAND||top===GRASS)&&hy<=SEA+2&&(column(x,z).bio==='beach'||column(x,z).bio==='swamp')&&Math.random()<.04&&(getBlock(x+2,hy,z)===WATER||getBlock(x-2,hy,z)===WATER||getBlock(x,hy,z+2)===WATER||getBlock(x,hy,z-2)===WATER)){const n=3+(Math.random()*3|0);for(let j=0;j<n;j++)spawnMob('flamingo',x+.5+(j%3)*.9,hy+.05,z+.5+(j/3|0)*.9);pas+=n;continue}
    if(!night&&pas<10&&top===GRASS&&(column(x,z).bio==='plains'||column(x,z).bio==='swamp')&&Math.random()<.05&&(getBlock(x+2,hy,z)===WATER||getBlock(x-2,hy,z)===WATER||getBlock(x,hy,z+2)===WATER||getBlock(x,hy,z-2)===WATER)){duckFamily(x+.5,hy+.05,z+.5);pas+=3;continue}
    if(!night&&pas<10&&top===GRASS&&(column(x,z).bio==='taiga'||column(x,z).bio==='cherry'||column(x,z).bio==='plains')&&Math.random()<.06){let tree=0;for(let a=-3;a<=3&&!tree;a++)for(let b=-3;b<=3&&!tree;b++)if(isLog(getBlock(x+a,hy+1,z+b)))tree=1;if(tree){spawnMob('squirrel',x+.5,hy+.05,z+.5);pas++;continue}}
    if(pas<10&&top===GRASS&&daylight<.55&&(column(x,z).bio==='plains'||column(x,z).bio==='taiga')&&Math.random()<.05){spawnMob('hedgehog',x+.5,hy+.05,z+.5);pas++;continue}
    if(!night&&pas<10&&(top===STONE||top===SNOW||top===GRASS)&&hy>SEA+18&&column(x,z).bio==='mount'&&Math.random()<.08){const n=1+(Math.random()*2|0);for(let i=0;i<n;i++)spawnMob('goat',x+.5+i*.6,hy+.05,z+.5);pas+=n;continue}
    if(pas<10&&(top===SNOW||top===SNOWB||top===GRASS)&&hy>SEA+1&&(column(x,z).bio==='taiga'||column(x,z).bio==='icespike')&&Math.random()<.04){const n=3+(Math.random()*3|0);for(let j=0;j<n;j++)spawnMob('reindeer',x+.5+(j%3)*1.4,hy+.05,z+.5+(j/3|0)*1.4);pas+=n;continue}
    if(!night&&pas<10&&(top===SNOW||top===ICE||top===PICE||top===SNOWB||top===SAND)&&hy<=SEA+3&&(column(x,z).bio==='icespike'||column(x,z).bio==='taiga'||column(x,z).temp<-.2||column(x,z).bio==='beach'&&column(x,z).temp<0)&&Math.random()<.08&&(getBlock(x+2,SEA,z)===WATER||getBlock(x-2,SEA,z)===WATER||getBlock(x,SEA,z+2)===WATER||getBlock(x,SEA,z-2)===WATER)){const n=1+(Math.random()*3|0);for(let j=0;j<n;j++)spawnMob('seal',x+.5+j*1.1,hy+.05,z+.5);pas+=n;continue}
    if(!night&&pas<10&&(top===SNOW||top===ICE||top===PICE||top===SNOWB)&&hy<=SEA+5&&(column(x,z).bio==='icespike'||column(x,z).bio==='taiga'||column(x,z).temp<-.2)&&Math.random()<.25){const n=2+(Math.random()*3|0);for(let j=0;j<n;j++)spawnMob('penguin',x+.5+(j%2)*.7,hy+.05,z+.5+(j>>1)*.7);pas+=n;continue}
    if(!night&&pas<10&&top===SAND&&hy<=SEA+3&&column(x,z).bio==='beach'&&Math.random()<.1){const n=1+(Math.random()*2|0);for(let j=0;j<n;j++)spawnMob('crab',x+.5+j*.7,hy+.05,z+.5);pas+=n;continue}
    if(!night&&pas<10&&top===GRASS&&column(x,z).bio==='jungle'&&Math.random()<.03){spawnMob('chameleon',x+.5,hy+.05,z+.5);pas++;continue}
    if(!night&&pas<10&&top===GRASS&&column(x,z).bio==='jungle'&&Math.random()<.05){const n=2+(Math.random()*3|0);for(let j=0;j<n;j++)spawnMob('monkey',x+.5+j*.7,hy+.05,z+.5);pas+=n;continue}
    if(!night&&pas<10&&top===GRASS&&(column(x,z).bio==='cherry'||column(x,z).bio==='jungle')&&Math.random()<.03){const n=1+(Math.random()*2|0);for(let j=0;j<n;j++)spawnMob('peacock',x+.5+j*.8,hy+.05,z+.5);pas+=n;continue}
    if(pas<10&&(top===GRASS||top===SAND)&&hy>SEA&&(column(x,z).bio==='jungle'||column(x,z).bio==='swamp'||column(x,z).bio==='desert')&&Math.random()<.04){spawnMob('snake',x+.5,hy+.05,z+.5);pas++;continue}
    if(!night&&pas<10&&(top===SAND||top===RSAND)&&hy>SEA+3&&(column(x,z).bio==='desert'||column(x,z).bio==='mesa')&&Math.random()<.07){spawnMob('lizard',x+.5,hy+.05,z+.5);pas++;continue}
    if(!night&&pas<10&&top===SAND&&hy>SEA+3&&column(x,z).bio==='desert'&&Math.random()<.05){spawnMob('camel',x+.5,hy+.05,z+.5);pas++;continue}
    if(!night&&pas<10&&top===SAND&&hy<=SEA+3&&column(x,z).temp>.15&&Math.random()<.12){const n=1+(Math.random()*2|0);for(let j=0;j<n;j++){const tb=spawnMob('turtle',x+.5+j*.8,hy+.05,z+.5);if(Math.random()<.35){tb.baby=300;tb.R.root.scale.setScalar(.45)}}pas+=n;continue}
    if(hos>=(bloodMoon?18:8)||!survival())continue;
    if(night&&SOLID[top]&&top!==LEAVES&&top!==PINE&&top!==MYCEL&&!nearLight(x,hy,z)){{const t=pickHostile(x,z);if(t)spawnMob(t,x+.5,hy+.05,z+.5);hos++;continue}}
    // 洞穴：找一段「實心地板＋兩格空氣」且附近沒有光源
    if(hy>12){const y0=4+Math.floor(Math.random()*(hy-12));
      for(let y=y0;y>3;y--){if(getBlock(x,y,z)===AIR&&getBlock(x,y+1,z)===AIR&&SOLID[getBlock(x,y-1,z)]){
        if(Math.hypot(x-P.p.x,y-P.p.y,z-P.p.z)>16&&!nearLight(x,y,z)){const t=pickHostile(x,z);if(t)spawnMob(t,x+.5,y+.05,z+.5);hos++}break}}}}}
