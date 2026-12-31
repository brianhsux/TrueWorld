'use strict';
/* 畫中世界：用魔法畫冊選一幅畫，就能走進那個主題的獨立世界。每個主題在虛空界的另一個角落（x<=-40000、z<=-10000），
   各佔 4000 格，範圍有限，走到邊緣會被輕輕推回來。主題用 thmAdd 登記：
   k 代號、n 名稱、d 說明、R 半徑、sp 出生點 [u,w,yaw,pitch]、col(u,w,set) 填一柱、marks 地標、trees(u,w,put) 樹、
   sky(day) 天空、tick(dt) 每一格、spawn() 生怪、loot 寶箱、pic(g) 封面。u、w 是離世界中心幾格。
   地標 {k,n,h 提示,u,w,r 半徑,g 地面高度,build(p) 蓋法（座標相對地標中心、y=0 是地面）,a 前往時站的位置,s 走到多近算到過}
   ST.thm={主題:{地標:1}}，ST.thf 是進去之前站的位置 */
const THM=[],THX=-60000,THZ=i=>-12000-i*4000,thmKeys=new Map();let thmPend=null,thmDone='',thmT=0,thmWarn=0;
const thmIdx=(x,z)=>x<=-40000&&z<=-10000?Math.round((-z-12000)/4000):-1,thmAt=(x=P.p.x,z=P.p.z)=>thmSl.get(thmIdx(x,z))||null;
/* 真實比例世界的固定位置：玩家蓋的東西記在世界座標上，號碼上線後不能改 */
const thmSl=new Map(),THSLOT={paris1:20,versailles1:21,london1:22,stonehenge1:23,rome1:24,greece1:25,taipei1:26,formosa1:27,usa1:28,latin1:29,egypt1:30,taj1:31,china1:32,seasia1:33,germany1:34,iberia1:35,sydney1:36,pacific1:37,nordic1:38,iceland1:39,easteu1:40,turkey1:41,africa1:42,morocco1:43,canada1:44,mexico1:45,dubai1:46,mideast1:47,india1:48,nepal1:49,msm1:50,britain1:51,tainan1:52,taroko1:53,benelux1:54,swiss1:55,portugal1:56,ireland1:57,korea1:58,kansai1:59,washington1:60,west1:61,austria1:62,petersburg1:63,argentina1:64,cuba1:65,samarkand1:66,babylon1:67,xian1:68,shanghai1:69,florence1:70,vatican1:71,penghu1:72,kinmen1:73,loire1:74,england1:76,highland1:77,okinawa1:78,nikko1:79,levant1:80,malta1:81,tibet1:82,guilin1:83,croatia1:84,spain1:85,bangkok1:86,singapore1:87,chicago1:88,space1:89,poland1:90,baltic1:91,newzealand1:92,melbourne1:93,sicily1:94,verona1:95,dresden1:96,hamburg1:97,hoian1:98,bagan1:99,newyork1:100,hawaii1:101,georgia1:102,baku1:103,alsace1:104,provence1:105,titlis1:106,jungfrau1:107,sunmoon1:108,yushan1:109,windsor1:110,wales1:111,kyushu1:112,hokkaido1:113,meteora1:114,rhodes1:115,cusco1:116,uyuni1:117,safari1:118,kili1:119,romania1:120,balkan1:121,basque1:122,andalu1:123,scandi1:124,faroe1:125,beijing1:126,zhangjia1:127,rajas1:128,lanka1:129,alaska1:130,rockies1:131,patago1:132,galap1:133,himeji1:134,tateya1:135,hongk1:136,macau1:137,oman1:138,luxor1:139,everest1:140,bhutan1:141,java1:142,luzon1:143,tuscany1:144,puglia1:145,tunis1:146,libya1:147,vegas1:148,boston1:149,bavaria1:150,moscow1:151,londonb1:152,edin1:153,tikal1:154,panama1:155,carib1:156,wonder1:157,wonder2:158,titanic1:159,iss1:160,southp1:161,apollo1:162,capetown1:163,timbuk1:164,cave1:165,cave2:166,mega1:167,mega2:168,ages1:169,ages2:170,pacific3:171,pacific2:172,mesop1:173,troy1:174,arome1:175,arome2:176,train1:177,train2:178,flight1:179,flight2:180,edo1:181,edo2:182,oldtw1:183,oldtw2:184,dinor1:185,dinor2:186,nilean1:187,nilean2:188,dynas1:189,dynas2:190,deep1:191,deep2:192};
function thmAdd(T){T.i=THM.length;T.sl=THSLOT[T.k]??T.i;thmSl.set(T.sl,T);T.Z=THZ(T.sl);T.B=new Map();T.marks=T.marks||[];T.all=[...T.marks];if(T.fr!==0){const f=T.fr||[T.sp[0]+5,T.sp[1]+1];T.all.push({k:'_f',u:f[0],w:f[1],r:4,g:T.fg||T.G,build:p=>{p.box(-3,1,-2,3,6,3,AIR);thmFrame(p,0,1,0,T.fb||BXCO+6)}})}for(const m of T.all){m.T=T;m.done=0}THM.push(T);return T}
const thmGot=T=>(ST.thm&&ST.thm[T.k])||{},thmCount=T=>{const g=thmGot(T);return T.marks.reduce((n,m)=>n+(g[m.k]?1:0),0)};
/* 這個區塊有多高：主題可以用 H 指定（最高 HX） */
const thmH=(cx,cz)=>{const T=thmAt(cx*CS+8,cz*CS+8);return T&&T.H||H};
/* 地標只蓋一次，按區塊分好；之後區塊生成時直接抄 */
const thmG=(T,m)=>m.g==null?T.G:m.g;
function thmBuild(T,m){m.done=1;const G=thmG(T,m),mid=T.B,TH=T.H||H;let ck=NaN,cj=NaN,L=null;
  const p=(u,y,w,b,me)=>{const x=THX+m.u+Math.round(u),z=T.Z+m.w+Math.round(w),Y=G+Math.round(y);if(Y<1||Y>=TH)return;const a=x>>4,c=z>>4;if(a!==ck||c!==cj){ck=a;cj=c;const k=K(a,c);L=mid.get(k);if(!L)mid.set(k,L={s:[],m:new Map()})}const q=Y>>4,S=L.s[q]||(L.s[q]=new Uint16Array(4096).fill(65535)),i=(x&15)+(z&15)*CS;S[i+(Y&15)*CSCS]=b;if(me!=null)L.m.set(i+Y*CSCS,me);else if(L.m.size)L.m.delete(i+Y*CSCS)};
  p.box=(a,b,c,d,e,f,k)=>{for(let y=b;y<=e;y++)for(let w=c;w<=f;w++)for(let u=a;u<=d;u++)p(u,y,w,k)};
  // 空心的牆：四面有牆、中間清空
  p.room=(a,b,c,d,e,f,k)=>{for(let y=b;y<=e;y++)for(let w=c;w<=f;w++)for(let u=a;u<=d;u++)p(u,y,w,u===a||u===d||w===c||w===f?(typeof k==='function'?k(u,y,w):k):AIR)};
  p.disc=(u,y,w,r,k,ri=-1)=>{for(let a=-Math.ceil(r);a<=r;a++)for(let c=-Math.ceil(r);c<=r;c++){const d=Math.hypot(a,c);if(d<=r+.3&&d>ri+.3)p(u+a,y,w+c,typeof k==='function'?k(a,c,y):k)}};
  p.cone=(u,y,w,r,h,k)=>{for(let i=0;i<=h;i++)p.disc(u,y+i,w,r*(1-i/h),k)};
  p.lad=(u,a,b,w,me)=>{for(let y=a;y<=b;y++)p(u,y,w,LADDER,me)};
  p.chest=(u,y,w,f,lv)=>{p(u,y,w,CHEST,f==null?5:f);thmKeys.set(MK(THX+m.u+u,G+y,T.Z+m.w+w),[T,lv||0])};
  m.build(p,m)}
const thmR=m=>(m.br||m.r)+4;
function thmFill(ch){const X0=ch.cx*CS,Z0=ch.cz*CS,T=thmAt(X0+8,Z0+8);if(!T)return;const d=ch.data,u0=X0-THX,w0=Z0-T.Z;
  if(Math.hypot(Math.max(0,Math.abs(u0+8)-8),Math.max(0,Math.abs(w0+8)-8))>T.R+130)return;
  for(let z=0;z<CS;z++)for(let x=0;x<CS;x++){const o=x+z*CS;T.col(u0+x,w0+z,(y,b)=>{if(y>0&&y<ch.H)d[o+y*CSCS]=b})}
  const put=(u,y,w,b,f)=>{const x=u-u0,z=w-w0;if(x<0||z<0||x>=CS||z>=CS||y<1||y>=ch.H)return;const i=x+z*CS+y*CSCS;if(f||d[i]===AIR)d[i]=b};
  const Q=T.pad==null?4:T.pad;if(T.trees)for(let w=w0-Q;w<w0+CS+Q;w++)for(let u=u0-Q;u<u0+CS+Q;u++)T.trees(u,w,put);
  for(const m of T.all)if(!m.done&&m.build){const r=thmR(m)+(m.br?0:12);if(m.u+r>=u0&&m.u-r<=u0+CS&&m.w+r>=w0&&m.w-r<=w0+CS)thmBuild(T,m)}
  const L=T.B.get(K(ch.cx,ch.cz));if(L){L.s.forEach((S,q)=>{const o=q*4096;for(let i=0;i<4096;i++)if(S[i]!==65535)d[o+i]=S[i]});for(const[i,v]of L.m){const k=MK(X0+i%CS,i/CSCS|0,Z0+(i/CS|0)%CS);if(!meta.has(k))meta.set(k,v)}}}
/* 地標附近的地面整平：回傳混合後的高度 */
function thmFlat(T,u,w,h,ex=16){for(const m of T.all)if(!m.nf&&Math.hypot(u-m.u,w-m.w)<=m.r)return thmG(T,m);for(const m of T.all){if(m.nf)continue;const d=Math.hypot(u-m.u,w-m.w),r=m.r;if(d>r+ex)continue;const G=thmG(T,m),k=d<=r?1:sm(0,1,1-(d-r)/ex);h=h+(G-h)*k}return h}
const thmNear=(T,u,w,e=2)=>T.all.some(m=>Math.hypot(u-m.u,w-m.w)<=m.r+e);
/* 進出 */
function thmMove(x,y,z,yaw,pitch,msg){for(const m of[...mobs])if(!m.tame&&!m.owned&&!m.label&&!m.D.free)removeMob(m);clearArrows();thmPend={x,y,z,yaw,pitch,msg};P.p.set(x,y==null?thmH(Math.floor(x)>>4,Math.floor(z)>>4)-4:y,z);P.v.set(0,0,0);P.fallY=null;P.fire=0;P.gliding=false;ready=false;tkey='';snd('portal')}
function thmCan(){if(P.riding){toast('先從坐騎下來，才能走進畫裡');return false}if(dead||thmPend||typeof tower!=='undefined'&&(tower||towerPend)||inTower())return false;return true}
function thmEnter(i,mk){const T=THM[i];if(!T||!thmCan())return;const cur=thmAt();if(!cur){ST.thf=[P.p.x,P.p.y,P.p.z];dirtySave=true}
  for(let q=0;q<20;q++)glowBurst(P.p.x,P.p.y+q*.1,P.p.z,[0xffd070,0xff90b0,0x80d8ff][q%3],3,1.2);
  const m=mk&&T.marks.find(q=>q.k===mk),s=m?[m.u+(m.a?m.a[0]:0),m.w+(m.a?m.a[1]:m.r),0,.1]:T.sp;thmMove(THX+s[0]+.5,m&&m.a&&m.a[2]!=null?thmG(T,m)+m.a[2]:null,T.Z+s[1]+.5,s[2]||0,s[3]||0,m?m.n:T.in||'走進了「'+T.n+'」')}
function thmLeave(){if(!thmAt()||!thmCan())return;const f=ST.thf&&!thmAt(ST.thf[0],ST.thf[2])?ST.thf:null;for(let q=0;q<12;q++)glowBurst(P.p.x,P.p.y+q*.15,P.p.z,0xffe0a0,3,1.2);
  if(f)thmMove(f[0],f[1],f[2],null,null,'從畫裡走出來了');else thmMove(P.spawn[0]+.5,null,P.spawn[2]+.5,null,null,'從畫裡走出來了')}
/* 離開的世界把蓋好的地標丟掉，下次進去再蓋（一個大世界會用掉幾十 MB，連逛好幾個手機會撐不住） */
function thmFree(){const cur=thmAt();for(const T of THM)if(T!==cur&&T.B.size){T.B.clear();for(const m of T.all)m.done=0}}
function thmArrive(){const q=thmPend;thmPend=null;thmFree();const X=Math.floor(q.x),Z=Math.floor(q.z);let y=q.y;const free=Y=>!SOLID[getBlock(X,Math.floor(Y),Z)]&&!SOLID[getBlock(X,Math.floor(Y)+1,Z)];
  if(y==null||!free(y+.02)){y=thmH(X>>4,Z>>4)-2;while(y>1&&!SOLID[getBlock(X,y-1,Z)])y--;y+=.01}
  P.p.set(q.x,y,q.z);P.v.set(0,0,0);P.fallY=null;P.portalCD=3;if(q.yaw!=null){P.yaw=q.yaw;P.pitch=q.pitch}for(const m of mobs)if(m.tame&&!m.sit)m.p.set(q.x,y+.1,q.z+1);
  const T=thmAt();if(T){achieve('thmin');if(T.enter)T.enter()}toast(q.msg,!!T)}
/* 到過的地標蓋章 */
function thmStamp(T,m){const V=ST.thm||(ST.thm={}),g=V[T.k]||(V[T.k]={});if(g[m.k])return;g[m.k]=1;dirtySave=true;const n=thmCount(T),N=T.marks.length;snd('levelup');buzz(30);addXP(10);
  for(let i=0;i<3;i++)glowBurst(P.p.x,P.p.y+1.2+i*.4,P.p.z,[0xffd860,0xff9070,0x80e0ff][i],10,1.8);
  toast(T.sn+'蓋章：'+m.n+'（'+n+'／'+N+'）',true);if(survival()&&m.gift)for(const[id,c]of m.gift)thmGive(id,c);if(T.onStamp)T.onStamp(n,N,m);if(n>=N)achieve('thmall')}
function thmGive(id,n){const s=mkStack(id,1),r=addItem(id,n,s.d);if(r>0)spawnItem(id,r,P.p.x,P.p.y+1,P.p.z)}
function tickThemes(dt){if(thmPend){if(ready)thmArrive();return}const T=thmAt();if(!T){thmDay=0;return}
  const u=P.p.x-THX,w=P.p.z-T.Z,r=Math.hypot(u,w);if(r>T.R){const k=(T.R-.2)/r;P.p.x=THX+u*k;P.p.z=T.Z+w*k;if(performance.now()-thmWarn>6000){thmWarn=performance.now();toast('再過去就是畫框了')}}
  if(T.fall&&P.p.y<T.fall&&!dead&&!P.fly){const s=T.safe||T.sp;P.p.set(THX+s[0]+.5,s.y||(T.H||H)-4,T.Z+s[1]+.5);P.v.set(0,0,0);P.fallY=null}
  if(T.tick)T.tick(dt,u,w);if((thmT-=dt)>0)return;thmT=.4;if(dead)return;const g=thmGot(T);
  for(const m of T.marks)if(!g[m.k]&&Math.hypot(u-m.u,w-m.w)<(m.s||m.r)&&(m.y==null||P.p.y>=thmG(T,m)+m.y)&&(m.yb==null||P.p.y<=thmG(T,m)+m.yb)){thmStamp(T,m);break}}
/* 目前踩在哪個地標：給畫面上的地名用 */
function thmPlace(T){const u=P.p.x-THX,w=P.p.z-T.Z;for(const m of T.marks)if(Math.hypot(u-m.u,w-m.w)<m.r+3)return T.n+'・'+m.n;return T.zone&&T.zone(u,w)||T.n}
/* 羅盤列和地圖上的記號：金色是還沒到過的地標 */
function thmWps(){const T=thmAt();if(!T)return[];const g=thmGot(T);return T.marks.filter(m=>!g[m.k]).map(m=>({x:THX+m.u,z:T.Z+m.w,c:'#ffd23a'}))}
{const w=wmMarks;wmMarks=function(){const L=w(),T=thmAt(wm.x,wm.z);if(T){const g=thmGot(T);for(const m of T.marks)L.push([g[m.k]?FLOWER_R:THBK,m.n,THX+m.u+.5,T.Z+m.w+.5])}return L}}
/* 把一幅畫恢復原狀：清掉改過的方塊、箱子和附加資料 */
function thmReset(T){if(thmAt())return false;const inT=(x,z)=>thmAt(x,z)===T;for(const k of[...edits.keys()]){const[a,b]=k.split(',').map(Number);if(inT(a*CS+8,b*CS+8))edits.delete(k)}
  for(const M of[meta,chests])for(const k of[...M.keys()]){const[x,,z]=k.split(',').map(Number);if(inT(x,z))M.delete(k)}for(const[k,c]of[...chunks])if(inT(c.cx*CS+8,c.cz*CS+8)){dropMesh(c.m);dropMesh(c.wm);chunks.delete(k)}
  dirtySave=true;return true}
/* 寶箱 */
function thmLoot(T,lv){const c={s:new Array(27).fill(null)},at=()=>{let i;do i=Math.random()*27|0;while(c.s[i]);return i};for(const[f,a,b,p,L]of T.loot()){if(L&&lv<L||Math.random()>=p)continue;const s=mkStack(f,1);s.n=Math.min(IT[f]&&IT[f].stack||64,a+Math.floor(Math.random()*(b-a+1)));c.s[at()]=s}return c}
{const v=voidFill;voidFill=function(ch){if(ch.cx*CS<=-40000&&ch.cz*CS<=-10000){thmFill(ch);return}return v(ch)};
  const g=getChest;getChest=function(k){const q=thmKeys.get(k);if(q&&!chests.has(k)){const c=thmLoot(...q);chests.set(k,c);dirtySave=true;achieve('thmbox');return c}return g(k)};
  const vs=voidSpawn;voidSpawn=function(){const T=thmAt();if(!T)return vs();if(T.spawn)T.spawn()};
  const vp=tickVoidPortal;tickVoidPortal=function(dt){if(thmPend||thmAt()){P.portalCD=Math.max(0,(P.portalCD||0)-dt);if(!thmPend&&P.portalCD<=0&&!dead&&ui===null&&!P.riding&&getBlock(Math.floor(P.p.x),Math.floor(P.p.y+.2),Math.floor(P.p.z))===VPORTAL)thmLeave();return}return vp(dt)};
  const an=areaName;areaName=function(){const T=thmAt();return T?thmPlace(T):an()};
  const t=tickMaze;tickMaze=function(dt){t(dt);tickThemes(dt)};
  const sk=sky;sky=function(dt,a,b){const T=thmAt();thmDay=T&&!T.dark?1:0;if(T&&T.night){const t0=time;time=T.night;sk(0,a,b);time=(t0+dt/DAY*(fast?30:1))%1}else sk(dt,a,b);if(T&&T.sky&&!a&&!b)T.sky(daylight,dt)};
  const ck=clearKraken;clearKraken=function(){ck();thmPend=null;thmKeys.clear();for(const T of THM){T.B.clear();for(const m of T.all)m.done=0;if(T.clear)T.clear()}}}
/* 回程的畫框：立在出生點旁邊，走進去就回到原來的地方 */
function thmFrame(p,u,y,w,b){for(let a=-2;a<=2;a++)for(let h=0;h<=4;h++)p(u+a,y+h,w,Math.abs(a)===2||h===0||h===4?b:VPORTAL)}
/* 魔法畫冊的畫面 */
const thmPics=new Map();
function thmPic(T){if(thmPics.has(T.k))return thmPics.get(T.k);const c=document.createElement('canvas');c.width=120;c.height=72;T.pic(c.getContext('2d'));const u=c.toDataURL();thmPics.set(T.k,u);return u}
let thmAsk='';
/* 畫太多會找不到，分區顯示；沒有登記的世界放在「主題世界」 */
const THMG=[['th','主題世界'],['as','亞洲','nippon taipei1 formosa1 tainan1 taroko1 kansai1 korea1 china1 xian1 shanghai1 seasia1 india1 nepal1 samarkand1 penghu1 kinmen1 okinawa1 nikko1 tibet1 guilin1 bangkok1 singapore1 hoian1 bagan1 baku1 sunmoon1 yushan1 kyushu1 hokkaido1 beijing1 zhangjia1 rajas1 lanka1 himeji1 tateya1 hongk1 macau1 everest1 bhutan1 java1 luzon1 mesop1 troy1 edo1 edo2 oldtw1 oldtw2 dynas1 dynas2'],['eu','歐洲','paris1 msm1 versailles1 london1 britain1 stonehenge1 ireland1 rome1 florence1 vatican1 greece1 germany1 iberia1 portugal1 benelux1 swiss1 austria1 petersburg1 easteu1 nordic1 iceland1 loire1 england1 highland1 malta1 croatia1 spain1 poland1 baltic1 sicily1 verona1 dresden1 hamburg1 georgia1 alsace1 provence1 titlis1 jungfrau1 windsor1 wales1 meteora1 rhodes1 romania1 balkan1 basque1 andalu1 scandi1 faroe1 tuscany1 puglia1 bavaria1 moscow1 londonb1 edin1 wonder1 titanic1 cave1 mega1 ages1 ages2 arome1 arome2 train1 train2'],['am','美洲','usa1 washington1 west1 canada1 mexico1 latin1 argentina1 cuba1 chicago1 space1 newyork1 hawaii1 cusco1 uyuni1 alaska1 rockies1 patago1 galap1 vegas1 boston1 tikal1 panama1 carib1 iss1 apollo1 cave2 mega2 flight1 flight2 dinor1 dinor2'],['af','非洲與中東','egypt1 taj1 turkey1 dubai1 mideast1 babylon1 africa1 morocco1 levant1 safari1 kili1 oman1 luxor1 tunis1 libya1 wonder2 capetown1 timbuk1 nilean1 nilean2'],['oc','大洋洲','sydney1 pacific1 newzealand1 melbourne1 southp1 pacific3 pacific2 deep1 deep2']];
const THMGK={};for(const[g,,l]of THMG)if(l)for(const k of l.split(' '))THMGK[k]=g;
const thmGrp=T=>THMGK[T.k]||'th';let thmTab='th';
function renderThm(){const cur=thmAt();$('#thmhome').hidden=!cur;$('#thmn').textContent=cur?cur.n:'選一幅畫走進去';let h='';
  if(cur&&cur.marks.length){const g=thmGot(cur);h+=`<h3>${cur.sn} <small>${thmCount(cur)}／${cur.marks.length}</small></h3><p class="hint">還沒到過的地方，羅盤列和大地圖上都有標記；亮起來的可以直接前往。</p><div class="thmst">`+cur.marks.map(m=>`<button type="button" data-tm="${m.k}" class="${g[m.k]?'got':''}"${g[m.k]?'':' disabled'}><b>${m.n}</b><small>${g[m.k]?'點一下前往':m.h}</small></button>`).join('')+'</div><h3>其他的畫</h3>'}
  h+='<div class="thmtab">'+THMG.map(([g,n])=>`<button type="button" data-tg="${g}" class="${g===thmTab?'on':''}" aria-pressed="${g===thmTab}">${n}</button>`).join('')+'</div>';if(thmTab!=='th')h+='<p class="hint">'+(THM.some(T=>thmGrp(T)===thmTab&&T!==cur)?'這裡的建築都照真正的大小蓋，一格就是一公尺。':'這一區只有你現在待的這幅畫。')+'</p>';
  h+='<div class="thmgr">'+THM.filter(T=>T!==cur&&thmGrp(T)===thmTab).map(T=>{const n=thmCount(T),N=T.marks.length;return`<div class="thmc"><button type="button" data-ti="${T.i}"><img src="${thmPic(T)}" alt=""><b>${T.n.replace('真實比例・','')}</b><small>${T.d}</small>${N?`<i>${n>=N?'★ 全部到過':n+'／'+N}</i>`:''}</button>${!cur&&n?`<button type="button" class="thmrs" data-tr="${T.i}">${thmAsk===T.k?'再按一次，拆掉的都會長回來':'恢復原狀'}</button>`:''}</div>`}).join('')+'</div>';$('#thmlist').innerHTML=h}
{const box=document.createElement('div');box.id='thmbox';box.className='ov';box.hidden=true;box.innerHTML='<div class="board"><div class="ckhead"><h2>魔法畫冊 <small id="thmn"></small></h2><button id="thmhome" type="button">離開這幅畫</button><button id="thmclose" type="button" aria-label="關閉">✕</button></div><div id="thmlist"></div></div>';$('#letterbox').after(box);$('#thmclose').addEventListener('click',()=>setUI(null,true));
  $('#thmhome').addEventListener('click',()=>{setUI(null,true);thmLeave()});
  box.addEventListener('click',e=>{if(e.target===box){setUI(null);return}const b=e.target.closest('button');if(!b||b.disabled||b.id)return;
    if(b.dataset.tg){thmTab=b.dataset.tg;const l=$('#thmlist'),y=l.scrollTop,B=l.closest('.board'),Y=B.scrollTop;renderThm();l.scrollTop=y;B.scrollTop=Y}
    else if(b.dataset.ti){setUI(null,true);thmEnter(+b.dataset.ti)}else if(b.dataset.tm){const T=thmAt();setUI(null,true);if(T)thmEnter(T.i,b.dataset.tm)}
    else if(b.dataset.tr){const T=THM[+b.dataset.tr];if(thmAsk!==T.k){thmAsk=T.k;renderThm();return}thmAsk='';thmReset(T);snd('levelup');toast(T.n+'恢復原狀了');renderThm()}});
  addEventListener('load',()=>{const su=setUI;setUI=function(u,...r){if(u==='thm'){thmAsk='';renderThm()}return su(u,...r)}})}
function useAlbum(){if(!thmCan())return;setUI('thm')}
