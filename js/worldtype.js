'use strict';
/* 世界類型：建立新世界時可以選。存在 ST.wt：0 一般、1 平坦、2 空島、3 群島、4 高山。
   平坦和空島直接換掉 column()（見 world.js），群島和高山只改高度；異界、秘境、虛空都不受影響。
   空島：每 56 格一個格子，裡面可能有一座小島，各有主題；掉下去會被風吹回最後站過的地方，受一點傷。
   ST.skyV={格子:1} 是到過的島，ST.skq 是「空島之路」做到第幾步 */
const WTY=[['一般','山、海、沙漠、叢林，什麼都有',GRASS],['平坦','一望無際的草原，適合蓋東西，村莊也比較多',PLANKS],['空島','從一座小島開始，用箱子裡的東西一步步活下去',SAPLING],['群島','大部分是海，大大小小的島散在各處',BOAT],['高山','高聳的山和很深的谷，風景最好',SNOW]];
let wtFresh=0,wtNext=0,wtSafe=null,wtT=0,wtHere='';const SKC=56,skyKeysW=new Set(),skMemo=new Map();let skSeed=null;
const inSky=()=>ST.wt===2&&!inNether(P.p.x)&&!inVoid(P.p.x)&&!inMagic(P.p.x);
/* [代號, 名稱, 地形, 溫度, 表面, 填充] */
const SKT=[['meadow','草原島','plains',0,GRASS,DIRT],['desert','沙島','desert',.5,SAND,SAND],['snow','雪島','taiga',-.7,SNOW,DIRT],['jungle','叢林島','jungle',.1,GRASS,DIRT],['rock','礦石島','mount',0,STONE,STONE],['rock','礦石島','mount',0,STONE,STONE],['shroom','蘑菇島','plains',0,MYCEL,DIRT],['pond','水池島','plains',0,GRASS,DIRT],['cherry','櫻花島','cherry',-.1,GRASS,DIRT]],SKHAM=['hamlet','旅人島','plains',0,GRASS,DIRT];
/* 旅人島有村民可以交易：東南方斜角一定有一座，其他地方偶爾有（ST.skh：第一版的空島世界沒有，地形不變） */
function skwIsle(a,b){const sd=seed+':'+(ST.skh|0);if(skSeed!==sd){skMemo.clear();skSeed=sd}const k=a+','+b;if(skMemo.has(k))return skMemo.get(k);let s=null;if(!a&&!b)s={a,b,x:24,z:24,y:48,r:7.5,t:['home','出生島','plains',0,GRASS,DIRT]};
  else{const near=Math.max(Math.abs(a),Math.abs(b))===1&&(!a||!b);const ham=!!ST.skh&&(a===1&&b===1||!near&&hash(a,1120,b)<.09);if(near||ham||hash(a,1101,b)<.62){const r=ham?9.5:near?6.5:5+hash(a,1102,b)*5.5,m=r+3,T=ham?SKHAM:near?SKT[a===1?4:a===-1?7:b===1?0:3]:SKT[hash(a,1103,b)*SKT.length|0];s={a,b,x:Math.floor(a*SKC+m+hash(a,1104,b)*(SKC-2*m)),z:Math.floor(b*SKC+m+hash(a,1105,b)*(SKC-2*m)),y:Math.round(near?46+hash(a,1106,b)*5:38+hash(a,1106,b)*26),r,t:T}}}
  skMemo.set(k,s);return s}
const skwAt=(x,z)=>skwIsle(Math.floor(x/SKC),Math.floor(z/SKC));
/* 這一柱：[島, 離中心的比例]；邊緣用雜訊弄得不規則 */
function skwIn(x,z){const s=skwAt(x,z);if(!s)return null;const d=Math.hypot(x-s.x,z-s.z);if(d>s.r*1.25)return null;const R=s.r*(1+N.c.n2(x/5+s.a*9,z/5)*(s.t[0]==='home'||s.t[0]==='hamlet'?.1:.28)),q=d/R;return q<1?[s,q]:null}
const skwTop=(s,q,x,z)=>s.y+(s.t[0]==='home'||s.t[0]==='hamlet'?0:s.t[0]==='rock'?Math.round((1-q)*3.4+N.a.n2(x/4,z/4)):q<.55&&hash(s.a,1107,s.b)<.5?1:0);
/* 沒有島的地方回報「剛好在海平面」：不是陸地、也不算海，鯨魚、幽靈船、遺跡那些都不會選這裡 */
function skwCol(x,z){const v=skwIn(x,z);if(!v)return{h:SEA,bio:'sky',temp:0,hills:0,hum:0};const[s,q]=v;return{h:skwTop(s,q,x,z),bio:s.t[2],temp:s.t[3],hills:0,hum:0}}
/* 地形裡用到的高度調整；群島整片壓低，高山把起伏放大 */
const wtH=h=>ST.wt===3?Math.max(6,h-(h>40?7:9)):h>32?Math.min(H-10,Math.round(32+(h-32)*1.75)):Math.max(8,Math.round(32+(h-32)*1.35));
function skwFill(ch){const d=ch.data,X0=ch.cx*CS,Z0=ch.cz*CS,S=new Set();
  for(let z=0;z<CS;z++)for(let x=0;x<CS;x++){const wx=X0+x,wz=Z0+z,v=skwIn(wx,wz);if(!v)continue;const[s,q]=v;S.add(s);const h=skwTop(s,q,wx,wz),th=Math.max(2,Math.round((1-q*q)*s.r*.95+hash(wx,1108,wz)*2)),rock=s.t[0]==='rock';
    for(let y=Math.max(2,h-th);y<=h;y++){let b=y===h?s.t[4]:y>h-3?s.t[5]:STONE;if(b===STONE&&(rock||y<h)){const r=hash(wx,y,wz),m=rock?1:.45;b=r<.07*m?COAL:r<.13*m?IRON:r<.155*m?CUORE:r<.175*m?GOLD:r<.195*m?CHORE:r<.21*m&&y<h-3?DIAORE:STONE}if(s.t[0]==='desert'&&y<=h-3&&y>h-6)b=SANDSTONE;d[x+z*CS+y*CSCS]=b}}
  // 相鄰格子的樹可能伸進這個區塊
  for(const[a,b]of[[0,0],[CS,0],[0,CS],[CS,CS]]){const s=skwAt(X0+a-(a?1:0),Z0+b-(b?1:0));if(s)S.add(s)}
  const top=(x,z)=>{const v=skwIn(x,z);return v?skwTop(v[0],v[1],x,z):null},put=(x,y,z,b,f)=>{const lx=x-X0,lz=z-Z0;if(lx<0||lz<0||lx>=CS||lz>=CS||y<1||y>=H)return;const i=lx+lz*CS+y*CSCS;if(f||d[i]===AIR)d[i]=b};
  const tree=(x,z,th,log,leaf,rad)=>{const g=top(x,z);if(g==null)return;for(let dy=th-2;dy<=th+1;dy++){const r=dy>=th?rad-1:rad;for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++)if(Math.abs(a)+Math.abs(c)<r*2-(hash(x+a,dy,z+c)<.5?1:0)+(r===1&&dy<=th?1:0))put(x+a,g+dy,z+c,leaf)}for(let y=1;y<=th;y++)put(x,g+y,z,log,1);put(x,g,z,DIRT,1)};
  for(const s of S){const k=s.t[0],H2=n=>hash(s.a*7+n,1110,s.b),spot=(n,f=.55)=>{const a=H2(n)*6.283,r=s.r*f*(.5+.5*H2(n+20));return[Math.round(s.x+Math.cos(a)*r),Math.round(s.z+Math.sin(a)*r)]};
    if(k==='home'){tree(s.x+4,s.z-3,5,LOG,LEAVES,2);const g=s.y+1;put(s.x-3,g,s.z-1,CHEST,1);const key=MK(s.x-3,g,s.z-1);if(!meta.has(key))meta.set(key,1);skyKeysW.add(key);for(const[a,b]of[[2,3],[-1,4],[-4,2]])put(s.x+a,g,s.z+b,TALLGRASS)}
    else{if(k==='meadow'){tree(...spot(1),5,LOG,LEAVES,2);if(H2(9)<.5)put(...(([x,z])=>[x,(top(x,z)??-9)+1,z])(spot(2)),PUMPKIN)}else if(k==='jungle'){tree(...spot(1,.3),8,BXWD+24,LEAVES,3);const[x,z]=spot(3),g=top(x,z);if(g!=null)put(x,g+1,z,MELON);const[u,v]=spot(5),q=top(u,v);if(q!=null)for(let i=1;i<6;i++)put(u,q+i,v,BAMBOO)}
      else if(k==='hamlet'){const g=s.y+1;for(let a=-3;a<=3;a++)for(let c=-6;c<=-1;c++){const ex=Math.abs(a)===3,ez=c===-6||c===-1;put(s.x+a,s.y,s.z+c,COBBLE,1);if(ex||ez)for(let y=0;y<3;y++)put(s.x+a,g+y,s.z+c,ex&&ez?LOG:PLANKS,1);else for(let y=0;y<3;y++)put(s.x+a,g+y,s.z+c,AIR,1)}
        for(let k2=0;k2<3;k2++)for(let a=-4+k2;a<=4-k2;a++)for(let c=-7+k2;c<=0-k2;c++)put(s.x+a,g+3+k2,s.z+c,k2===2?PLANKS:BRICK,1);for(const[a,c]of[[-3,-4],[3,-4],[-2,-1],[2,-1]])put(s.x+a,g+1,s.z+c,GLASS,1);put(s.x,g,s.z-1,DOOR,1);put(s.x,g+1,s.z-1,DOOR_TOP,1);const dk=MK(s.x,g,s.z-1);if(!meta.has(dk))meta.set(dk,2);put(s.x-2,g,s.z-5,CRAFT,1);put(s.x+2,g,s.z-5,FURNACE,1);put(s.x-2,g,s.z-3,BED,1);put(s.x,g+2,s.z-5,TORCH,1);
        for(let c=0;c<4;c++)put(s.x,s.y,s.z+c,COBBLE,1);tree(s.x+5,s.z+4,5,LOG,LEAVES,2);for(let y=0;y<2;y++)put(s.x-5,g+y,s.z+4,FENCE,1);put(s.x-5,g+2,s.z+4,TORCH,1);if(ch.cx===s.x>>4&&ch.cz===s.z>>4)villages.set(K(ch.cx,ch.cz),[s.x+.5,g,s.z+2.5])}
      else if(k==='snow')tree(...spot(1,.4),6,BXWD+8,PINE,2);else if(k==='cherry'){tree(...spot(1,.4),5,BXWD+16,PINKLEAF,3)}else if(k==='desert')for(let n=1;n<4;n++){const[x,z]=spot(n),g=top(x,z);if(g!=null)for(let i=1;i<=1+n%3;i++)put(x,g+i,z,CACTUS)}
      else if(k==='shroom'){const[x,z]=spot(1,.3),g=top(x,z);if(g!=null)shroomShape((a,y,c,b)=>put(a,y,c,b),x,g+1,z,H2(4)<.5,5)}
      else if(k==='pond'){for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++){const x=s.x+a,z=s.z+c,g=top(x,z);if(g==null)continue;const e=Math.abs(a)===2||Math.abs(c)===2;for(let y=g+1;y<=s.y+3;y++)put(x,y,z,AIR,1);for(let y=s.y-1;y<=g;y++)put(x,y,z,e?SAND:y>s.y?AIR:WATER,1);put(x,s.y-2,z,SAND,1);if(e)for(let y=s.y-1;y<=s.y;y++)put(x,y,z,SAND,1)}for(const[a,c]of[[-2,-1],[2,1],[0,2]])for(let i=1;i<=2+(a&1);i++)put(s.x+a,Math.max(s.y,s.y)+i,s.z+c,CANE,1)}
      for(let n=0;n<14;n++){const[x,z]=spot(30+n,.9),g=top(x,z);if(g==null)continue;const r=H2(60+n);if(s.t[4]===GRASS&&!(k==='pond'&&Math.abs(x-s.x)<3&&Math.abs(z-s.z)<3))put(x,g+1,z,r<.6?TALLGRASS:k==='cherry'||r<.8?FLOWER_R:FLOWER_B);else if(k==='snow'&&r<.3)put(x,g+1,z,BUSH_R)}
      // 六成的島有一個箱子
      if(H2(8)<.6||Math.max(Math.abs(s.a),Math.abs(s.b))===1){const x=s.x-(k==='pond'?4:k==='hamlet'?-6:2),z=s.z-(k==='pond'?0:k==='hamlet'?1:3),g=top(x,z);if(g!=null){put(x,g+1,z,CHEST,1);const key=MK(x,g+1,z);skyKeysW.add(key);if(!meta.has(key))meta.set(key,2)}}}}
  // 叢林島偶爾有樹屋；要塞的樓梯口外面有一小塊廢墟可以落腳
  treehouse(ch);if(isStrong(ch.cx,ch.cz))for(let x=1;x<15;x++)for(let z=1;z<15;z++){const q=Math.hypot(x-8,z-7)+hash(X0+x,1121,Z0+z);if(q<7)for(let y=SEA-(q<4?2:1);y<=SEA;y++)d[x+z*CS+y*CSCS]=hash(X0+x,y,Z0+z)<.4?MOSSY:SBRICK}
  stronghold(ch)}
/* 出生島的箱子是固定的，其他島看主題 */
const SKHOME=[[WBUCKET,1],[LBUCKET,1],[SAPLING,3],[SEEDS,6],[CARROT,2],[POTATO,2],[BREAD,6],[BONEMEAL,6],[DIRT,24],[TORCH,8],[WOOL,3]];
const SKLOOT={meadow:[[SEEDS,3,8],[APPLE,2,5],[WOOL,1,3],[EGG,2,4],[LEATHER,2,4]],desert:[[SAND,10,20],[GLASS,4,8],[GINGOT,2,5],[SALTP,3,6]],snow:[[SNOWBALL,6,12],[BERRY,3,6],[WOOL,2,4],[DIAMOND,1,1]],jungle:[[COCOA,2,4],[BAMBOO,4,8],[MELONS,3,6],[EMERALD,1,3]],rock:[[COALI,6,12],[IINGOT,3,7],[TORCH,6,12],[DIAMOND,1,2]],shroom:[[MUSH_R,2,4],[MUSH_B,2,4],[STRING,3,6],[BONE,2,5]],pond:[[CANE,3,6],[FISH,3,5],[FROD,1,1],[BUCKET,1,1]],hamlet:[[EMERALD,2,5],[BREAD,2,5],[WHEATI,4,9],[MAP,1,1]],cherry:[[SAPLING,2,4],[EMERALD,2,4],[HONEY,1,3],[PEARL,1,2]]};
function skFill(key){const[x,,z]=key.split(',').map(Number),s=skwAt(x,z),c={s:new Array(27).fill(null)};if(!s)return c;const at=()=>{let i;do i=Math.random()*27|0;while(c.s[i]);return i};
  if(s.t[0]==='home'){SKHOME.forEach(([id,n],i)=>{const q=mkStack(id,n);q.n=n;c.s[i+(i>4?4:0)]=q});achieve('skychest')}else{for(const[id,a,b]of SKLOOT[s.t[0]])if(Math.random()<.8){const q=mkStack(id,1);q.n=a+Math.floor(Math.random()*(b-a+1));c.s[at()]=q}c.s[at()]={id:DIRT,n:6+(Math.random()*8|0)};if(Math.random()<.4)c.s[at()]={id:OBSIDIAN,n:2+(Math.random()*3|0)}}return c}
{const g=getChest;getChest=function(k){if(ST.wt===2&&skyKeysW.has(k)&&!chests.has(k)){const c=skFill(k);chests.set(k,c);dirtySave=true;return c}return g(k)};
  const sp=spawn;spawn=function(){if(ST.wt!==2)return sp();if(wtFresh)ST.skh=1;const s=skwIsle(0,0);P.spawn=[s.x+.5,s.y+1.01,s.z+1.5];P.p.set(...P.spawn);P.v.set(0,0,0);P.fallY=null;P.yaw=.6;P.pitch=-.15;wtSafe=null};
  // 沒有島的地方不生東西
  const t=trySpawn;trySpawn=function(...a){if(!inSky())return t(...a);const n=mobs.length;t(...a);for(const m of mobs.slice(n)){let ok=m.p.y>=11;/* 成群出生時可能落在島的外面：腳下五格內沒有地面就不要 */if(ok&&!m.D.fly&&!m.D.amb){ok=false;const x=Math.floor(m.p.x),z=Math.floor(m.p.z);for(let y=Math.floor(m.p.y),k=0;k<5&&!ok;k++)ok=!!SOLID[getBlock(x,y-1-k,z)]}if(!ok)removeMob(m)}};
  const an=areaName;areaName=function(){if(!inSky())return an();const s=skwAt(Math.floor(P.p.x),Math.floor(P.p.z));return s&&Math.hypot(P.p.x-s.x,P.p.z-s.z)<s.r*1.3&&Math.abs(P.p.y-s.y)<14?s.t[1]:'雲海之上'};
  const xf=xpFind;xpFind=function(k){return ST.wt===2&&!['strong','fort','vtow'].includes(k)?null:xf(k)};
  const f=tickFurn;tickFurn=function(dt){f(dt);tickSky(dt)}}
function tickSky(dt){if(!inSky()||!ready){wtSafe=null;return}const p=P.p;
  if(p.y<10&&!P.fly&&!dead){const s=wtSafe||P.spawn;p.set(s[0],s[1]+.05,s[2]);P.v.set(0,0,0);P.fallY=null;P.gliding=false;glowBurst(p.x,p.y+1,p.z,0xe0f4ff,24,1.8);snd('hurt');if(survival()){damage(7,'從雲海摔下去了');if(!dead)toast('強風把你吹回島上')}}
  if((wtT-=dt)>0)return;wtT=.4;for(const m of[...mobs])if(m.p.y<6&&!m.tame&&!m.owned)removeMob(m);
  if(P.ground&&!P.riding&&p.y>20){const b=getBlock(Math.floor(p.x),Math.floor(p.y-.3),Math.floor(p.z));if(SOLID[b])wtSafe=[p.x,p.y,p.z]}
  if(survival()&&countItem(COBBLE)>=16)achieve('skycob');const s=skwAt(Math.floor(p.x),Math.floor(p.z));if(!s||!P.ground||Math.hypot(p.x-s.x,p.z-s.z)>s.r||Math.abs(p.y-s.y)>8)return;const k=s.a+','+s.b,V=ST.skyV||(ST.skyV={});if(V[k])return;V[k]=1;dirtySave=true;const n=Object.keys(V).length;if(n>1&&survival()){snd('levelup');toast('發現'+s.t[1]+'！第 '+n+' 座島',true);addXP(8);achieve('sky2');if(n>=5)achieve('sky5');if(n>=12)achieve('sky12')}}
/* 空島之路：代替起步和冒險之路 */
const SKYQ=[['skychest','打開島上的箱子','裡面有水桶、岩漿桶和樹苗，是全部的家當',[[TORCH,4]]],['skycob','做出刷石機，拿到 16 個鵝卵石','挖一條七格長、一格深的直溝，兩頭分別倒水和岩漿，中間會一直長出石頭。岩漿變成黑曜石時，拿空桶對它用就能收回來',[[BREAD,4]]],['table','做一張工作台','原木做成木板，再合成工作台。記得把樹苗種回去',[[SAPLING,2]]],['furnace','做一座熔爐','八塊鵝卵石圍成一圈',[[COALI,8]]],['sky2','搭橋走到第二座島','東邊是礦石島，西邊有水池，北邊是叢林，南邊是草原；東南邊的旅人島有村民可以交易',[[IINGOT,4]]],['iron','煉出鐵錠','礦石島上什麼礦都有',[[CARROT,4]]],['bread','做一條麵包','種小麥，三個做一條',[[LEATHER,4]]],['sleep','在床上睡到天亮','三塊羊毛加三塊木板；晚上島上一樣會有怪物',[[EMERALD,4]]],['sky5','走過五座島','每座島主題都不同，多半有箱子',[[DIAMOND,2],[OBSIDIAN,4]]],['nether','踏進異界','岩漿碰到水會變成黑曜石',[[PO_FIRE,2]]],['sky12','走過十二座島','往外搭橋，或做滑翔翼飛過去',[[DIAMOND,4],[GLIDER,1]]],['boss','擊敗熔岩巨像','在異界的堡壘裡',[[DIAMOND,6]]]];
function tickSkyq(){if(!ST.skq)ST.skq=0;while(ST.skq<SKYQ.length&&achieved.has(SKYQ[ST.skq][0])){const q=SKYQ[ST.skq++];dirtySave=true;for(const[id,n]of q[3]){const k=mkStack(id,1),r=addItem(id,n,k.d);if(r>0)spawnItem(id,r,P.p.x,P.p.y+1,P.p.z)}toast('空島之路完成：'+q[1]+'！獲得 '+q[3].map(([id,n])=>iname(id)+'×'+n).join('、'),true);snd('levelup');if(ST.skq>=SKYQ.length)achieve('skyall')}return ST.skq}
/* 設定裡的選單 */
{const row=document.querySelector('.seedrow'),box=document.createElement('div');box.id='wtrow';box.innerHTML='<b>新世界的樣子</b><div role="radiogroup" aria-label="新世界的樣子"></div><small></small>';row.before(box);const g=box.querySelector('div');
  const draw=()=>{g.innerHTML=WTY.map((w,i)=>`<button type="button" role="radio" data-wt="${i}" aria-checked="${i===wtNext}"><img src="${iconURL(w[2],48)}" alt=""><span>${w[0]}</span></button>`).join('');box.querySelector('small').textContent=WTY[wtNext][1]};
  g.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;wtNext=+b.dataset.wt;snd('pop');draw()});draw();
  addEventListener('load',()=>{const sr=document.querySelector('.seedrow');sr.before(box);const w=newWorld;newWorld=function(s){skyKeysW.clear();wtSafe=null;wtFresh=1;w(s);wtFresh=0;wtNext=0;draw()}})}
{const u=shareLink;shareLink=function(){return u()+(ST.wt?'&w='+ST.wt:'')};const v=new URLSearchParams(location.search).get('w');if(shUrlSeed!==null&&/^[1-4]$/.test(v||''))document.querySelector(`#wtrow [data-wt="${v}"]`).click()}
