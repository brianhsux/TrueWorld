'use strict';
/* 真實比例：芝加哥與太空中心。chicago1 芝加哥、space1 佛羅里達的太空中心。1 格 = 1 公尺，地面 G=12。實際尺寸／遊戲尺寸：
   威利斯塔 屋頂 442、天線 527、觀景台 412、底 68.6 見方／442、527、412、69　雲門 20×13×10、拱高 3.7／21×13×10、4　水塔 47／47
   海軍碼頭 長 1006、摩天輪 60／1006、60　白金漢噴泉 直徑 85、水柱 46／85、46　杜沙伯橋 主跨 67／67
   組裝大樓 218×158×160、門高 139／218×159×160、139　農神五號 110.6、直徑 10／111、11　太空梭整組 56、軌道器 37.2、翼展 23.8／56、37、23
   發射台 高 14.6、導焰槽 寬 18／15、19　登月小艇 高 7、腳距 9.4／7、9
   地標之間的距離縮短了，建築本身沒有縮小 */
const RUCG=12;
/* ---- 共用的小工具 ---- */
const rucMod=(a,n)=>((a%n)+n)%n,rucV=(k,u,y,w)=>typeof k==='function'?k(u,y,w):k;
// 一塊平面形狀的外框：[u,w,沿著牆的座標,朝向 0 南北 1 東西 2 轉角]
function rucEdge(a,b,c,d,ins){const L=[];for(let u=a;u<=b;u++)for(let w=c;w<=d;w++){if(!ins(u,w))continue;const x=!ins(u-1,w)||!ins(u+1,w),z=!ins(u,w-1)||!ins(u,w+1);if(x||z)L.push([u,w,x?w:u,x&&z?2:x?1:0])}return L}
const rucRect=(a,b,c,d)=>rucEdge(a,b,c,d,(u,w)=>u>=a&&u<=b&&w>=c&&w<=d);
const rucLine=(p,a,b,k)=>{const n=Math.max(1,Math.ceil(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]),Math.abs(b[2]-a[2]))));for(let i=0;i<=n;i++){const t=i/n;p(Math.round(a[0]+(b[0]-a[0])*t),Math.round(a[1]+(b[1]-a[1])*t),Math.round(a[2]+(b[2]-a[2])*t),k)}};
const rucOff=(p,U,Y,W)=>{const q=(u,y,w,b,m)=>p(u+U,y+Y,w+W,b,m);q.box=(a,b,c,d,e,f,k)=>p.box(a+U,b+Y,c+W,d+U,e+Y,f+W,k);q.disc=(u,y,w,r,k,i)=>p.disc(u+U,y+Y,w+W,r,k,i);q.chest=(u,y,w,f,l)=>p.chest(u+U,y+Y,w+W,f,l);return q};
/* 一棟有斜屋頂的翼樓：o 是 {W 牆,Q 石角,G 窗,R 屋頂,k 屋頂每升一格往內縮幾格,rh 屋頂最高幾格,fl 樓高,bay 窗距,dm 老虎窗間距,op 開口,y0} */
function rucWing(p,x0,x1,z0,z1,h,o){const{W,Q,G=KWARA,R,k=.55,rh=99,fl=4,bay=4,dm=8,y0=0,op}=o,L=rucRect(x0,x1,z0,z1);
  for(let y=y0;y<=h;y++)for(const[u,w,t,e]of L){if(op&&op(u,y,w)){p(u,y,w,AIR);continue}const v=rucMod(y-1,fl),c=rucMod(t,bay);let b=rucV(W,u,y,w);if(e===2||y<2||y===h||y===h-1&&c%2===0)b=Q;else if(y<h-1){if(v>=1&&v<=fl-2&&(c===1||c===2&&bay>3))b=G===LITW?G:hash(t,y/fl|0,x0+z0+e)<.07?LITW:G;else if(v===0&&c&&c<3)b=Q}p(u,y,w,b)}
  const a=(x1-x0)/2,d=(z1-z0)/2,m=Math.min(a,d);let i=0;for(;i<rh&&i*k<=m;i++){const s=Math.floor(i*k),q=Math.floor((i+1)*k);for(let u=x0+s;u<=x1-s;u++)for(let w=z0+s;w<=z1-s;w++){const n=Math.min(u-x0-s,x1-s-u,w-z0-s,z1-s-w);if(n<=Math.max(0,q-s-1))p(u,h+1+i,w,rucV(R,u,i,w))}}
  const s=Math.floor((i-1)*k);for(let u=x0+s;u<=x1-s;u++)for(let w=z0+s;w<=z1-s;w++)p(u,h+i,w,rucV(R,u,i,w));if(m-s<2)for(const[u,w]of rucRect(x0+s,x1-s,z0+s,z1-s))if((u+w)%2===0)p(u,h+i+1,w,BXPN+1);
  if(dm){const D=(u,w,ax,s)=>{for(let j=-1;j<=1;j++)for(let y=1;y<=4;y++)for(let q=0;q<3;q++){const U=ax?u-s*q:u+j,V=ax?w+j:w-s*q;p(U,h+y,V,q===0?(j||y===1?Q:G):y===4?rucV(R,U,y,V):j?W:AIR)}for(let q=0;q<3;q++){p(ax?u-s*q:u,h+5,ax?w:w-s*q,rucV(R,u,5,w));for(const j of[-1,1])p(ax?u-s*q:u+j,h+4,ax?w+j:w-s*q,rucV(R,u,4,w))}};
    for(let u=x0+4;u<=x1-4;u+=dm){D(u,z1,0,1);D(u,z0,0,-1)}for(let w=z0+4;w<=z1-4;w+=dm){D(x1,w,1,1);D(x0,w,1,-1)}}}
/* 圓塔加尖錐屋頂 */
function rucTur(p,U,W,r,h,rh,o){const E=rucEdge(-r-1,r+1,-r-1,r+1,(a,c)=>Math.hypot(a,c)<=r+.3);for(let y=o.y0||0;y<=h;y++)E.forEach(([a,c],i)=>{const g=Math.atan2(c,a)/6.2832*Math.round(r*1.6);p(U+a,y,W+c,y<2||y>=h-1?o.Q:rucMod(y-1,o.fl||4)>=1&&rucMod(y-1,o.fl||4)<=2&&rucMod(g,1)<.45?(o.G||KWARA):rucV(o.W,a,y,c))});
  for(let i=0;i<=rh;i++){const q=(r+1)*(1-i/rh);p.disc(U,h+1+i,W,q,(a,c)=>rucV(o.R,a,i,c),i<2?-1:q-2)}p.box(U,h+rh+1,W,U,h+rh+3,W,BXPN+1)}
/* 一般的現代高樓：樣式 [骨架,玻璃,直條間距,有沒有陽台] */
const RUCS=[[BXCO+2,TGLS,4,0],[BXCO+3,KWARA,2,0],[BXCO,TGLS,3,0],[GOLDL,GOLDL,6,0],[TERRA+2,KWARA,3,0],[BXCO+1,TGLS,5,1],[BXCO,KWARA,6,1],[NCWN,TGLS,8,0]];
function rucTow(p,x0,x1,z0,z1,h,s,cr=0){const[F,L,n,bal]=RUCS[s],E=rucRect(x0,x1,z0,z1);for(let y=1;y<=h;y++){const v=y%4;for(const[u,w,t,e]of E)p(u,y,w,y<5?(y===4?F:e===2||t%6===0?F:hash(t>>2,3,x0)<.4?LITW:TGLS):e===2||rucMod(t,n)===0||v===0||y>h-3?F:hash(t>>1,y>>2,x0+e)<.05?LITW:L);if(bal&&v===0&&y<h-6&&y>6)for(const[u,w,t]of rucRect(x0-1,x1+1,z0-1,z1+1))if(rucMod(t,10)>2){p(u,y,w,BXCO);p(u,y+1,w,BXPN)}}
  p.box(x0+1,h,z0+1,x1-1,h,z1-1,BXCO+2);const c=(x0+x1)>>1,d=(z0+z1)>>1;p.box(c-6,h+1,d-5,c+6,h+4,d+5,BXCO+1);if(cr)for(let y=5;y<=cr;y++)p(c,h+y,d,y%6<3?RWOOL:WOOL)}
const rucLeaf=(put,u,y,w,r,b)=>{for(let a=-r;a<=r;a++)for(let q=-r;q<=r;q++)for(let c=-r;c<=r;c++)if(a*a+q*q*1.4+c*c<r*r+1.2)put(u+a,y+q,w+c,b)};
const rucPine=(put,u,Y,w,th)=>{for(let y=1;y<=th;y++)put(u,Y+y,w,LOG,1);for(let y=3;y<=th+2;y++){const r=Math.max(0,(th+3-y)*.3)*(y&1?1:.7);for(let a=-3;a<=3;a++)for(let k=-3;k<=3;k++)if(Math.hypot(a,k)<=r+.2)put(u+a,Y+y,w+k,PINE)}};
const rucDm=(p,U,Y,W,r,h,k)=>{for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++){const d=Math.hypot(a,c);if(d>r+.3)continue;const f=e=>Math.round(h*Math.sqrt(Math.max(0,1-(e/(r+.4))**2))),y=f(d),z=f(d+1.3);for(let q=Math.min(y,z);q<=y;q++)p(U+a,Y+q,W+c,k(a,c,q))}};
const rucD4=[[1,0],[-1,0],[0,1],[0,-1]],rucFlt=(p,u,y,w,d,n,h,st,f)=>{const[a,c]=rucD4[d];for(let i=0;i<n;i++)for(let j=-h;j<=h;j++){const U=u+a*i+c*j,W=w+c*i+a*j;for(let q=1;q<=i;q++)p(U,y+q,W,f);p(U,y+1+i,W,st,d);for(let q=2;q<5;q++)p(U,y+i+q,W,AIR)}};
/* ======== 芝加哥 ======== */
const RUCW=[-405,120],RUCCG=[300,-60],RUCWT=[115,-710],RUCB=[180,-352],RUCE=[50,120],RUCNP=[800,-470],RUCF=[345,330],RUCLV=-5;
const RUCAV=[-730,-600,-470,-340,-210,-80,50,180],RUCST=[-890,-770,-650,-530,-410,-300,-180,-60,60,180,300,420,540];
const rucNear=(L,x)=>{let b=999,k=0;for(const v of L){const d=Math.abs(x-v);if(d<b){b=d;k=v}}return[b,k]};
/* 地形：[離地面多高, 表面方塊, 種類（0 草地、1 鋪面、2 水）, 上面的半磚, 水面高度] */
function rucAt(u,w){const n=N.b.n2(u/60,w/60),sh=w<-400?400:520;
  // 海軍碼頭
  if(u>=sh-2&&u<=1406&&w>=-515&&w<=-425)return[0,w>-433||w<-507?SBRICK:rucMod(u,12)===0?BXCO+2:BXCO+1,1];
  // 芝加哥河：主河道、南支流、北支流；南岸有河濱步道
  if(w>=-385&&w<=-320&&u>-570&&u<sh+1||u>=-570&&u<=-510&&w>-386&&w<1200||w<=-385&&w>-1300&&Math.abs(u+540+(-385-w)*.45)<32)return[-11,SAND,2,0,RUCLV];
  if(w>-320&&w<=-312&&u>-505&&u<sh)return[RUCLV,rucMod(u,8)?BXCO+1:SBRICK,1];
  for(const q of[-420,-160,200,330])if(w>-312&&w<=-308&&u>=q&&u<=q+13){const t=Math.min(10,Math.round(u-q));return[-Math.ceil(t/2),BXCO+1,1,t&1?BXSL:0]}
  // 密西根湖
  if(u>=sh){if(w>560&&u<sh+60)return[Math.round(-(u-sh)/12),SAND,1];return[-11,SAND,2,0,RUCLV]}if(u>=sh-9)return[0,u>sh-2?BXCO+2:BXCO+1,1];
  // 格蘭特公園：雲門廣場、噴泉、林蔭步道、湖濱大道
  if(u>190&&w>-300&&w<640){if(u>450&&u<474)return[0,Math.abs(u-462)<.6&&rucMod(w,6)<3?ROADL:Math.abs(u-462)>10?BXCO+1:ROAD,1];
    if(Math.abs(u-300)<34&&Math.abs(w+60)<30)return[0,rucMod(u,6)===0||rucMod(w,6)===0?BXCO+2:BXCO+1,1];const f=Math.hypot(u-RUCF[0],w-RUCF[1]);if(f<66)return[0,f>46&&f<50?TERRA+1:SANDSTONE,1];
    if(Math.abs(w-RUCF[1])<5||Math.abs(u-320)<4||Math.abs(w-60)<8||Math.abs(w-200)<8||Math.abs(w+160)<3)return[0,Math.abs(w-60)<7||Math.abs(w-200)<7?ROAD:SANDSTONE,1];return[0,GRASS,0]}
  // 街道
  if(u>-930&&u<sh&&w<-385&&w>-960||u>-930&&u<=190&&w>=-312&&w<640){if(u>190&&(w>-400||w<-955))return[0,GRASS,0];const[a,A]=rucNear(RUCAV,u),[b,B]=rucNear(RUCST,w);if(u>190){const c=Math.abs(u-300);if(c<7)return[0,c<.6&&rucMod(w,6)<3?ROADL:ROAD,1]}
    const X=a<=6&&!(A===180&&a<1),Y=b<=6;if(X||Y){if(X&&Y)return[0,ROAD,1];if(X&&b>9&&b<12&&rucMod(u,3)<2||Y&&a>9&&a<12&&rucMod(w,3)<2)return[0,BXCO,1];return[0,X?(a<.6&&rucMod(w,6)<3?ROADL:ROAD):b<.6&&rucMod(u,6)<3?ROADL+1:ROAD,1]}if(a<1&&b>12)return[0,rucMod(w,5)?GRASS:BXCO+2,1];return[0,rucMod(u+w,9)===0&&rucMod(u-w,9)===0?BXCO+2:BXCO+1,1]}
  return[0,n>.3?DGRS:GRASS,0]}
const rucFill=(at,G)=>(u,w,set)=>{const[h,b,t,sl,wt]=at(u,w),Y=G+h,W=G+(wt||0);set(0,BEDROCK);for(let y=1;y<Y;y++)set(y,y>Y-3&&b===GRASS?DIRT:h<0||h>1?BXCO+1:STONE);set(Y,b);if(t===2)for(let y=Y+1;y<W;y++)set(y,WATER);if(sl)set(Y+1,sl)};
const rucTree=(put,u,Y,w,th,r,b)=>{for(let y=1;y<=th;y++)put(u,Y+y,w,LOG,1);rucLeaf(put,u,Y+th+1,w,r,b)};
function rucTrees(u,w,put){const G=RUCG,park=u>190&&u<511&&w>-300&&w<640;if(park){if((Math.abs(u-320)===9||Math.abs(w-RUCF[1])===10)&&rucMod(u-320,10)*rucMod(w,10)===0&&Math.hypot(u-RUCF[0],w-RUCF[1])>72&&rucAt(u,w)[1]===GRASS&&!thmNear(rucT,u,w,5))return rucTree(put,u,G,w,5,3,LEAVES)}
  if(rucMod(w,14)===7&&u<190&&u>-930){const[a,A]=rucNear(RUCAV,u);if(a===8&&(A!==50||w<-190)&&(A!==-210||w<-190||w>310)&&rucNear(RUCST,w)[0]>13&&(w>-300&&w<640||w<-420&&w>-950)&&!thmNear(rucT,u,w,3)&&rucAt(u,w)[0]===0&&!(u>-575&&u<-505))return rucTree(put,u,G,w,4,2,LEAVES)}
  const q=hash(u,7,w);if(q>.005)return;const c=rucAt(u,w);if(c[1]!==GRASS&&c[1]!==DGRS||c[2]===1||thmNear(rucT,u,w,6)||park&&w<-90)return;rucTree(put,u,G+c[0],w,4+(hash(u,3,w)*4|0),3,LEAVES)}
/* 汽車：k 顏色，沿著 w 或 u 方向 */
const rucCar=(p,u,w,ax,k)=>{const a=ax?2:1,b=ax?1:2;p.box(u-a+(ax?0:1),1,w-b+(ax?1:0),u+a-(ax?1:0),1,w+b-(ax?0:1),k);p(u,2,w,SGLASS+4);if(ax)p(u-1,2,w,SGLASS+4);else p(u,2,w-1,SGLASS+4)};
const RUCBL={
  /* 威利斯塔：九根 23 公尺見方的管子綁在一起，在不同高度結束 */
  willis(p){const F=BXCO+3,Ht=[[200,442,266],[362,442,362],[266,362,200]],at=(u,w,y)=>u>=-34&&u<=34&&w>=-34&&w<=34&&y<=Ht[Math.floor((u+34)/23)][Math.floor((w+34)/23)];p.box(-46,0,-44,46,0,44,BXCO+2);
    let y0=1;for(const y1 of[200,266,362,442]){const E=rucEdge(-34,34,-34,34,(u,w)=>at(u,w,y1));for(let y=y0;y<=y1;y++){const f=y>>2,v=y&3,bd=y>116&&y<126||y>256&&y<263||y>352&&y<360||y>424;for(const[u,w,t,e]of E){const m=rucMod(t+34,23),c=e===2||m===0||m===22||m%5===1;p(u,y,w,bd||y===y1?(c?F:BXCO+2):y<13?(y===12||c?F:TGLS):v===0||c?F:hash(t>>1,f,e+u)<.05?LITW:KWARA)}}for(let u=-34;u<=34;u++)for(let w=-34;w<=34;w++)if(at(u,w,y1)&&!at(u,w,y1+1))p(u,y1,w,BXCO+2);y0=y1+1}
    for(const u of[-23,0]){for(let y=443;y<=527;y++){const r=y<452?2:y<485?1:0;p.disc(u,y,0,r,y<452?BXCO+1:y%14<7?BXCO:BXCO+2)}p(u,527,0,NEOB)}p.box(-30,443,-8,-28,446,8,BXCO+2);
    // 大廳
    p.box(-33,0,-33,33,0,33,CALCITE);p.box(-33,12,-33,33,12,33,BXCO);p.box(-3,1,-34,3,5,-34,AIR);p.box(-5,6,-38,5,6,-34,BXCO+2);for(let y=1;y<=411;y++)for(const[u,w]of rucRect(-2,2,-2,2))if(y>3&&y<413||Math.abs(u)<2||w>0)p(u,y,w,BXCO+2);p.box(-1,1,-2,1,3,-2,AIR);for(let u=-28;u<=28;u+=8)for(const w of[-24,-12,14,26])p(u,12,w,GLOW);for(const u of[-22,22])for(const w of[-22,22])p.box(u,1,w,u+1,11,w+1,F);p.box(-12,1,10,12,1,11,BXWD+9);p.chest(8,1,-18,3,1);
    // 412 公尺的觀景台和玻璃陽台
    for(let u=-33;u<=10;u++)for(let w=-10;w<=10;w++){p(u,411,w,(u+w)&1?BXCO+2:BXCO+3);for(let y=412;y<=418;y++)p(u,y,w,AIR);p(u,419,w,BXCO+2);if(u%7===0&&w%7===0)p(u,419,w,GLOW)}for(let y=412;y<=418;y++)for(const[u,w,t,e]of rucRect(-34,11,-11,11))p(u,y,w,y===418||e===2||rucMod(t,5)===0?F:GLASS);
    for(const w of[-7,-2,3,8]){p.box(-36,411,w-1,-35,411,w+1,GLASS);p.box(-37,411,w-2,-37,415,w+2,GLASS);for(const s of[-2,2])p.box(-36,411,w+s,-35,415,w+s,GLASS);p.box(-36,415,w-1,-35,415,w+1,GLASS);p.box(-36,412,w-1,-34,414,w+1,AIR)}p.box(-1,412,-1,1,414,1,AIR);p.box(0,1,0,0,412,0,GLIFT);p.chest(6,412,-6,0,2);p.box(-20,412,-1,-16,412,1,BXWD+9)},
  /* 雲門：不鏽鋼的大豆子，照得出天空、大樓和地面 */
  cloud(p){for(let y=0;y<=10;y++)for(let u=-7;u<=7;u++)for(let w=-11;w<=11;w++){const f=(u,y,w)=>{const q=Math.hypot(u/6.6,(y-5.4)/5.2,w/10.4),a=y<4.4*(1-(u/9)**2*.2)&&Math.abs(w)<5.2-y*.5;return q<=1&&!a&&!(y<1.2&&Math.abs(w)>9)};if(!f(u,y,w)||y===0)continue;if(f(u+1,y,w)&&f(u-1,y,w)&&f(u,y+1,w)&&f(u,y-1,w)&&f(u,y,w+1)&&f(u,y,w-1))continue;p(u,y,w,y>7?IRONBLK:y>4?(hash(w,2,u>0)<.5&&y<5+hash(w>>1,4,1)*3?BXCO+2:BXCO+11):y>3?BXCO+1:IRONBLK)}
    for(const[a,b]of[[-20,-18],[18,20]])p.box(a,1,-14,b,1,14,BXCO);for(const u of[-14,14])for(const w of[-22,22]){p.box(u,1,w,u,4,w,LPOST);p(u,5,w,LHEAD)}p.chest(0,1,-15,3,1);p.chest(14,1,10,0,1)},
  /* 芝加哥水塔：黃色石灰岩、像小城堡，1871 年大火之後留下來的 */
  tower(p){const W=(u,y,w)=>hash(u,y,w)<.14?TERRA+1:SANDSTONE,o={W,Q:CALCITE,G:KWARA};p.box(-24,0,-22,24,0,22,BXCO+1);
    const blk=(a,h,q)=>{for(let y=1;y<=h;y++)for(const[u,w,t,e]of rucRect(-a,a,-a,a))p(u,y,w,e===2||y===h||y===1?CALCITE:Math.abs(t)<2&&y>2&&y<h-2||Math.abs(Math.abs(t)-a*.6)<.7&&y>3&&y<h-3&&q?KWARA:W(u,y,w));p.box(-a+1,h,-a+1,a-1,h,a-1,CALCITE);for(const[u,w,t]of rucRect(-a,a,-a,a))if(t%2===0)p(u,h+1,w,CALCITE);for(const s of[-1,1])for(const z of[-1,1]){for(let y=1;y<=h+3;y++)p.disc(s*a,y,z*a,1.2,y>h?CALCITE:W);p.disc(s*a,h+4,z*a,1,CALCITE);p(s*a,h+5,z*a,CALCITE)}};
    blk(6,9,1);blk(4,16,1);for(let y=17;y<=38;y++)p.disc(0,y,0,2.4,(a,c)=>a===0&&c===0?GLIFT:y===38||y%8===0?CALCITE:(a*c===0)&&y%8===4?KWARA:W(a,y,c));p.disc(0,39,0,3.4,(a,c)=>Math.hypot(a,c)<.5?GLIFT:CALCITE);p.disc(0,40,0,3.4,BXWA+3,2.4);for(let k=0;k<4;k++){const a=k*1.571+.785;p.box(Math.round(Math.cos(a)*2),40,Math.round(Math.sin(a)*2),Math.round(Math.cos(a)*2),42,Math.round(Math.sin(a)*2),CALCITE)}for(let i=0;i<4;i++)p.disc(0,43+i,0,3-i*.9,CU2);p(0,47,0,BXPN+1);
    p.box(-5,1,-5,5,8,5,AIR);p.box(-3,9,-3,3,15,3,AIR);p.box(-1,1,-6,1,4,-6,AIR);p.box(0,1,0,0,40,0,GLIFT);p(3,8,3,GLOW);p(-3,8,-3,GLOW);p.chest(4,1,3,1,1);p.chest(2,40,1,0,2);
    for(const u of[-16,16])for(const w of[-14,14]){p.box(u-3,0,w-3,u+3,0,w+3,GRASS);p.box(u-2,1,w-2,u+2,1,w+2,BUSH)}},
  /* 杜沙伯橋：兩片往上開的橋面，四個角有石造的橋頭屋 */
  river(p){for(let w=-42;w<=42;w++)for(let u=-14;u<=14;u++){const a=Math.abs(u);p(u,0,w,w===0?BXPN+1&&IRONBLK:a>10?BXCO+1:a<.6?BXCO+2:Math.abs(a-5)<.6&&rucMod(w,6)<3?ROADL:ROAD);if(a===14||a===7)p(u,-1,w,TERRA+2);if(a===14){p(u,1,w,w%6?BXPN+1:TERRA+2)}}for(const u of[-14,-7,7,14])for(let w=-33;w<=33;w++){const d=Math.round(((Math.abs(w)/33)**2)*3);if(d&&Math.abs(w)<33)p.box(u,-1-d,w,u,-1,w,TERRA+2)}
    for(const s of[-1,1])for(const z of[-1,1]){const U=s*19,V=z*36;for(let y=-5;y<=12;y++)for(const[u,w,t,e]of rucRect(U-4,U+4,V-4,V+4))p(u,y,w,e===2||y===12||y===8||y===0?CALCITE:y>1&&y<6&&Math.abs(t-(e?V:U))<2?KWARA:SANDSTONE);p.box(U-4,8,V-4,U+4,8,V+4,CALCITE);for(let i=0;i<4;i++)p.box(U-4+i,13+i,V-4+i,U+4-i,13+i,V+4-i,BXCO+2);p.box(U,17,V,U,20,V,BXPN+1);p.box(U-3,0,V-3,U+3,0,V+3,BXWD+9);p.box(U-3,-4,V-3,U+3,-1,V+3,AIR);p.box(U-3,1,V-3,U+3,7,V+3,AIR);p.box(U-s*4,1,V-1,U-s*4,3,V+1,AIR);p.box(Math.min(U-s*4,U-s*5),0,V-1,Math.max(U-s*4,U-s*5),0,V+1,BXCO+1);p(U,7,V,GLOW)}p.box(-14,1,-37,14,1,-35,AIR);p.box(-14,1,35,14,1,37,AIR);
    p.chest(21,1,36,1,1);p.chest(40,-4,34,3,1);for(const u of[-60,-30,60]){p.box(u-1,-4,38,u+1,-4,38,BXWD+9);p.box(u+5,-4,33,u+5,-1,33,LPOST);p(u+5,0,33,LHEAD)}rucCar(p,4,-12,0,YWOOL);rucCar(p,-8,14,0,RWOOL)},
  /* 高架電車的車站：月台在鐵軌兩邊，樓梯從人行道上去 */
  el(p){const T=TERRA+3;for(const s of[-1,1]){const a=s>0?5:-9,b=s>0?9:-5;p.box(a,7,-26,b,7,30,BXWD+9);for(let w=-26;w<=30;w++){p(s*9,8,w,BXPN+1);if(w%8===0){p.box(s*9,1,w,s*9,6,w,T);p.box(s*8,8,w,s*8,11,w,T)}}p.box(a,12,-22,b,12,26,CU3);for(let w=-18;w<=22;w+=10)p(s*7,11,w,GLOW);p.box(a,8,-26,b,8,-26,BXPN+1);p.box(s>0?7:-9,8,-26,s>0?9:-7,8,-26,AIR);rucFlt(p,s*8,0,-33,2,7,1,BXST,BXCO+2);p.box(s>0?7:-9,8,-26,s>0?9:-7,10,-26,AIR);p.box(s*7-1,8,4,s*7+1,8,5,BXWD+1)}
    p.chest(7,8,28,2,2);p.chest(-7,8,28,2,1)},
  /* 百年摩天輪：高 60 公尺 */
  wheel(p){const Y=32,R=27;p.box(-22,1,-14,22,2,14,BXCO+2);p.box(-21,3,-13,21,3,13,AIR);for(const z of[-3,3]){for(let k=0;k<420;k++){const a=k/420*6.2832,c=Math.cos(a),s=Math.sin(a);p(Math.round(c*R),Y+Math.round(s*R),z,BXCO);p(Math.round(c*(R-3)),Y+Math.round(s*(R-3)),z,BXCO)}for(let k=0;k<21;k++){const a=k/21*6.2832;rucLine(p,[0,Y,z],[Math.cos(a)*R,Y+Math.sin(a)*R,z],k%3?BXPN+1:BXCO)}}for(let k=0;k<42;k+=2){const a=k/42*6.2832,U=Math.round(Math.cos(a)*(R+.6)),V=Y+Math.round(Math.sin(a)*(R+.6));p.box(U-1,V-1,-1,U+1,V+1,1,BXCO+9);p.box(U-1,V,-1,U+1,V,1,TGLS)}for(const z of[-6,6]){for(const s of[-1,1])for(const o of[0,1])rucLine(p,[s*(14+o),2,z],[o*s,Y,z],BXCO);p.box(-1,Y-1,Math.min(z,0),1,Y+1,Math.max(z,0),BXCO+1)}p.disc(0,Y,-7,2,BXCO+9);
    for(const s of[-1,1])rucFlt(p,s*24,0,0,s>0?1:0,2,3,BXST,BXCO+1);p.box(-4,3,-12,4,3,-12,BXWD+9);p.box(-4,4,-12,-4,5,-12,BXWD+9);p.box(4,4,-12,4,5,-12,BXWD+9);p.box(-5,6,-13,5,6,-11,BXCO+9);p.chest(8,3,9,2,1);p.chest(-30,1,20,0,1)},
  /* 白金漢噴泉：四層水池 */
  fount(p){const K=TERRA+1;p.disc(0,0,0,43,BXCO+1);p.disc(0,1,0,42.5,K,41.3);p.disc(0,1,0,41,WATER);for(const[r,y]of[[15.5,3],[9,5],[3.6,7]]){for(let q=1;q<=y;q++)p.disc(0,q,0,r,K,q===y?r-1.2:r-2.2);p.disc(0,y-1,0,r-1,K);p.disc(0,y,0,r-1.2,WATER)}for(let y=8;y<=46;y++)p.disc(0,y,0,y<14?1:0,WATER);for(let k=0;k<24;k++){const a=k/24*6.2832;for(let i=0;i<=9;i++)p(Math.round(Math.cos(a)*(38-i*2.4)),Math.round(2+i*1.7-i*i*.14),Math.round(Math.sin(a)*(38-i*2.4)),WATER)}for(let k=0;k<4;k++){const a=k*1.571+.785;for(const d of[-.09,.09]){const U=Math.round(Math.cos(a+d)*27),V=Math.round(Math.sin(a+d)*27);p.box(U-1,1,V-1,U+1,2,V+1,CU3);p.box(U,3,V,U,5,V,CU3);p(U+Math.round(Math.cos(a)),5,V+Math.round(Math.sin(a)),CU3)}}for(let k=0;k<16;k++){const a=k/16*6.2832+.2;p.box(Math.round(Math.cos(a)*54),1,Math.round(Math.sin(a)*54),Math.round(Math.cos(a)*54),1,Math.round(Math.sin(a)*54),BXWD+9)}p.chest(0,1,-52,3,1)}
};
/* ---- 不蓋章的大建築 ---- */
/* 街區裡的一般大樓：[街區左上角 a,b, 高, 樣式] */
function rucBlk(p,L){for(const[a,b,h,s,m]of L){const x=a+14,z=b+14,X=a+(m===1?64:112),Z=b+(m===2?56:102);rucTow(p,x,X,z,Z,h,s);if(h>120){p.box(x-3,1,z-3,X+3,22,Z+3,0);for(let y=1;y<=22;y++)for(const[u,w,t,e]of rucRect(x-3,X+3,z-3,Z+3))p(u,y,w,y===22||y===5||e===2||rucMod(t,5)===0?BXCO+1:y<5?TGLS:KWARA);p.box(x-3,22,z-3,X+3,22,Z+3,BXCO+2);for(const[u,w,t,e]of rucRect(x,X,z,Z))p(u,22,w,BXCO+1)}if(m===1)rucTow(p,a+72,a+112,z,b+60,h*.55|0,(s+3)%6);if(m===2)rucTow(p,x,a+66,b+64,b+102,h*.6|0,(s+2)%6)}}
/* 高架電車環線 */
function rucLoop(p){const T=TERRA+3,X0=-210,X1=50,Z0=-180,Z1=300,seg=(ax,c,a,b)=>{for(let t=a;t<=b;t++){const q=(o,y,k)=>ax?p(t,y,c+o,k):p(c+o,y,t,k);for(let o=-4;o<=4;o++)q(o,6,Math.abs(o)===4?T:Math.abs(o)===1||Math.abs(o)===3?IRONBLK:t&1?BXWD+1:T);q(-4,5,T);q(4,5,T);if(rucMod(t-a,14)===7){for(const s of[-7,7])for(let y=1;y<=5;y++)q(s,y,T);for(let o=-7;o<=7;o++)q(o,5,T)}}};seg(0,X0,Z0,Z1);seg(0,X1,Z0,Z1);seg(1,Z0,X0,X1);seg(1,Z1,X0,X1);
  const tr=(ax,c,a,n)=>{for(let i=0;i<n;i++)for(let t=0;t<14;t++)for(let o=-1;o<=1;o++)for(let y=7;y<=10;y++){const e=Math.abs(o)===1||t===0||t===13,k=y===7&&!e?BXCO+2:y===10||y===7?IRONBLK:e?(y===8?IRONBLK:t===3||t===10?BXCO+9:TGLS):0,A=a+i*15+t;if(k){if(ax)p(A,y,c+o,k);else p(c+o,y,A,k)}}};tr(0,X1-2,104,3);tr(0,X0+2,-60,4);tr(1,Z0-2,-150,4);tr(1,Z1+2,-120,3)}
/* 約翰漢考克中心：往上縮、外面有 X 形斜撐 */
function rucHan(p){for(let y=1;y<=344;y++){const t=y/344,a=Math.round(40-15*t),b=Math.round(25-10*t),f=y%56,q=Math.abs(((f/56)*2)-1);for(const[u,w,s,e]of rucRect(-a,a,-b,b)){const L=e===1?b:a,c=e===1?w:u,x=Math.abs(Math.abs(c)-L*q)<1.1;p(u,y,w,e===2||x||y===344||f===0||y%4===0||y>332?BXCO+3:rucMod(c,5)===0?BXCO+3:hash(c>>1,y>>2,e)<.06?LITW:KWARA)}if(y===344)p.box(-a,y,-b,a,y,b,BXCO+3)}for(const u of[-12,12])for(let y=345;y<=457;y++)p.disc(u,y,0,y<375?1:0,y%16<8?BXCO:RWOOL)}
/* 濱城雙塔：下面十九層停車場、上面是一瓣一瓣的陽台 */
function rucMar(p){for(const s of[-1,1]){const U=s*27,V=s*6;for(let y=1;y<=179;y++){if(y>174){p.disc(U,y,V,6,BXCO+1,4.6);continue}p.disc(U,y,V,17,(a,c)=>{const d=Math.hypot(a,c),r=14.6+1.9*Math.abs(Math.cos(Math.atan2(c,a)*8));if(d>r)return 65535;return y%3===0?(d>9?BXCO+1:65535):d<11.6&&d>10?(y<62?BXCO+3:TGLS):d>r-1.2&&y%3===1?(y<62?BXPN+1:BXCO+1):65535},y%3===0?8:9)}p.disc(U,175,V,13,BXCO+1)}}
/* 論壇報大樓、箭牌大樓、怡安中心 */
function rucTri(p){const o={W:SANDSTONE,Q:CALCITE,G:KWARA,R:CU2,k:99,fl:4,bay:4,dm:0};rucWing(p,-20,20,-20,20,110,o);for(const s of[-1,1])for(const z of[-1,1])for(let y=100;y<128;y++)p(s*(17-Math.max(0,y-114)*.3),y,z*(17-Math.max(0,y-114)*.3),CALCITE);for(let y=110;y<=135;y++)p.disc(0,y,0,11,(a,c)=>rucMod(Math.atan2(c,a)/6.2832*8,1)<.3||y%8===0?CALCITE:KWARA,9.6);p.disc(0,136,0,11,CALCITE);p.box(0,137,0,0,141,0,BXPN+1)}
function rucWri(p){const o={W:BXCO,Q:CALCITE,G:TGLS,R:BXCO+1,k:99,fl:4,bay:4,dm:0};rucWing(p,-24,24,-20,20,70,o);rucWing(p,-8,8,-8,8,104,Object.assign({},o,{y0:70}));for(const[a,b]of[[0,-9],[0,9],[-9,0],[9,0]])for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)if(Math.hypot(i,j)<3.4)p(a?a:i,92+j,b?b:i,i===0&&j>=0||j===0&&i>0?BXCO+3:BXCO);for(let i=0;i<9;i++)p.disc(0,105+i*2,0,6-i*.7,(a,c)=>CALCITE),p.disc(0,106+i*2,0,6-i*.7,CALCITE);p.box(0,122,0,0,130,0,BXPN+1)}
function rucAon(p){for(let y=1;y<=346;y++)for(const[u,w,t,e]of rucRect(-29,29,-29,29))p(u,y,w,e===2||rucMod(t+29,3)===0||y>338||y<10&&y>7?BXCO:y<8?TGLS:hash(t,y>>2,e)<.04?LITW:KWARA);p.box(-28,346,-28,28,346,28,BXCO+1)}
/* 千禧公園的露天音樂廳：捲起來的不鏽鋼帶和草地上的鋼管棚架 */
function rucPri(p){for(let i=0;i<9;i++){const a=(i-4)*.36,U=Math.sin(a)*20,h=20-Math.abs(i-4)*2.2;for(let t=0;t<=1;t+=.04)for(let k=-3;k<=3;k++)p(Math.round(U+k*Math.cos(a)+Math.sin(a)*t*9),Math.round(8+h*Math.sin(t*2.2)),Math.round(-6+t*12+Math.abs(k)*.5),(k+i)%4===0?BXCO+1:IRONBLK)}p.box(-17,1,-12,17,2,4,BXWD+9);p.box(-17,3,-12,17,12,-12,BXWD+1);p.box(-18,13,-12,18,13,2,BXCO+1);for(let k=0;k<11;k++)for(let w=6;w<=100;w+=1){const x=-35+k*7+(w-6)*0,y=9+Math.round(7*Math.cos(x/40*1.4));if(w%2===0)p(x,y,w,BXPN+1)}for(let w=10;w<=100;w+=15)for(let x=-35;x<=35;x++)p(x,9+Math.round(7*Math.cos(x/40*1.4)),w,IRONBLK);for(const s of[-1,1])for(let w=10;w<=100;w+=15)p.box(s*35,1,w,s*35,10,w,IRONBLK);for(let i=0;i<7;i++)for(let u=-20-i;u<=20+i;u++)if(u%7)p(u,1,8+i*3,RWOOL)}
/* 海軍碼頭的長廊、頭尾兩棟紅磚建築、湖上的帆船和燈塔 */
function rucNav(p){const o={W:(u,y,w)=>hash(u,y,w)<.1?TERRA+2:BRICK,Q:SANDSTONE,G:TGLS,R:BXCO+2,k:1.4,rh:6,fl:6,bay:5,dm:0},wg=(a,b,c,d,h,e)=>rucWing(p,a,b,c,d,h,Object.assign({},o,e));wg(20,70,-34,34,16);for(const z of[-26,26]){wg(14,28,z-7,z+7,34,{k:.8,rh:10})}wg(80,300,-30,-4,13);wg(80,300,4,30,11,{W:BXCO,Q:BXCO+1,G:GLASS});for(let u=310;u<=370;u++)for(let w=-24;w<=24;w++){const h=Math.round(16*Math.sqrt(Math.max(0,1-(w/25)**2)));p(u,h+2,w,u%6===0||w%8===0?BXCO:GLASS)}wg(470,880,-30,20,14,{bay:6});wg(890,960,-22,22,18);for(const z of[-24,24])wg(884,898,z-7,z+7,36,{k:.8,rh:9});rucDm(p,942,18,0,22,16,(a,c)=>rucMod(Math.atan2(c,a)*12,2)<.5?CU3:CU2);
  for(let u=24;u<1000;u+=24)for(const w of[-41,41]){p.box(u,1,w,u,4,w,LPOST);p(u,5,w,LHEAD);p.box(u+8,1,w,u+10,1,w,BXWD+9)}for(let u=2;u<=1005;u++)for(const w of[-45,45])if(u%2)p(u,1,w,BXPN+1);
  for(let i=0;i<9;i++){const u=120+i*95,w=(i&1?-1:1)*(110+hash(i,1,1)*110)|0,y=-6;for(let k=-5;k<=5;k++){const h=k>2?5-k:2;p.box(u+k,y,w-h,u+k,y+1,w+h,y?BXCO:BXCO);p.box(u+k,y+1,w-Math.max(0,h-1),u+k,y+1,w+Math.max(0,h-1),BXWD+9)}p.box(u,y+2,w,u,y+16,w,BXPN+1);for(let j=0;j<12;j++)p.box(u-1-Math.round((12-j)*.45),y+3+j,w,u-1,y+3+j,w,i%3?BXCO:RWOOL)}
  {const u=960,w=190;p.disc(u,-6,w,9,COBBLE);p.disc(u,-5,w,7,COBBLE);for(let y=-4;y<=14;y++)p.disc(u,y,w,3-(y+4)*.06,BXCO,1.4);p.disc(u,15,w,3,TERRA+2);p.disc(u,16,w,2,GLOW);p.disc(u,17,w,2,TERRA+2);p.box(u+4,-4,w-2,u+9,1,w+2,BXCO);p.box(u+4,2,w-2,u+9,2,w+2,TERRA+2)}}
/* 河上：打開的橋、另外幾座橋、觀光船 */
function rucRiv(p){const Z0=-385,Z1=-320,br=(U,op)=>{if(!op){for(let w=Z0-6;w<=Z1+10;w++)for(let u=-10;u<=10;u++){const a=Math.abs(u);p(U+u,0,w,a>6?BXCO+1:a<.6&&rucMod(w,6)<3?ROADL:ROAD);if(a===10){p(U+u,-1,w,TERRA+2);p(U+u,1,w,BXPN+1);const h=w>Z0+3&&w<Z1-3?Math.round(4*Math.sin((w-Z0)/(Z1-Z0)*3.1416)):0;if(h>0){p(U+u,1+h,w,TERRA+2);if(w%5===0)p.box(U+u,1,w,U+u,h,w,TERRA+2)}}}return}
    for(let w=Z1;w<=Z1+10;w++)p.box(U-10,0,w,U+10,0,w,ROAD);for(let w=Z0-6;w<=Z0;w++)p.box(U-10,0,w,U+10,0,w,ROAD);const L=33,A=1.12;for(const s of[-1,1])for(let i=0;i<=L;i+=.5){const y=Math.round(Math.sin(A)*i),z=(s>0?Z1:Z0)-s*Math.round(Math.cos(A)*i);for(let u=-10;u<=10;u++){const a=Math.abs(u);p(U+u,y,z,a===10?TERRA+2:a>6?BXCO+1:ROAD);if(a===10||a===5)p(U+u,y,z+s,TERRA+2)}}for(const w of[Z1+8,Z0-6])for(let u=-9;u<=9;u++){p(U+u,1,w,u%9===0?BXCO+1:AIR);p(U+u,2,w,(u>>1)&1?RWOOL:BXCO)}for(const w of[Z1+4,Z0-4]){p.box(U+13,0,w-2,U+17,7,w+2,BXCO+1);p.box(U+13,4,w-2,U+17,5,w+2,TGLS);p.box(U+12,8,w-3,U+18,8,w+3,TERRA+2)}};br(-80,1);br(-210,0);br(-340,0);br(50,0);
  const bt=(U,V,L)=>{for(let k=-L;k<=L;k++){const h=k>L-6?Math.round((L-k)*.7):4;p.box(U+k,-6,V-h,U+k,-5,V+h,BXCO);p.box(U+k,-4,V-h,U+k,-4,V+h,BXWD+9);for(const s of[-h,h])p(U+k,-3,V+s,BXPN+1);if(k>-L+3&&k<L-9&&k%2===0)for(const s of[-2,0,2])p(U+k,-3,V+s,BXCO+9)}p.box(U+L-9,-3,V-2,U+L-7,-1,V+2,BXCO);p.box(U+L-7,-2,V-2,U+L-7,-2,V+2,TGLS)};bt(-20,-352,15);bt(300,-346,13);bt(-280,-358,12)}
const RUCX=[{k:'_w1',u:-600,w:-20,br:420,b:p=>rucBlk(rucOff(p,600,0,20),[[-730,-180,120,1],[-730,-60,84,5,1],[-730,60,140,2,2],[-730,180,90,4],[-730,300,70,0,1],[-600,-300,0,0]].filter(a=>a[2]))},
  {k:'_w2',u:-275,w:60,br:330,b:p=>rucBlk(rucOff(p,275,0,-60),[[-470,-300,150,6],[-470,-180,196,1,1],[-470,-60,180,0],[-470,180,210,2],[-470,300,130,3,2],[-340,-300,190,2],[-340,-180,120,4,2],[-340,-60,232,5],[-340,60,160,6,1],[-340,180,140,1]])},
  {k:'_w3',u:0,w:60,br:380,b:p=>rucBlk(rucOff(p,0,0,-60),[[-210,-300,200,5],[-210,-180,150,0,2],[-210,-60,245,6],[-210,60,96,4,1],[-210,180,170,2],[-80,-300,178,1],[-80,-180,130,3],[-80,-60,110,4,2],[-80,60,200,0],[-80,180,92,5,1],[50,-180,122,6],[50,-60,86,3,2],[50,60,112,4],[50,180,100,0,1],[50,300,78,2]])},
  {k:'_n1',u:-140,w:-660,br:360,b:p=>rucBlk(rucOff(p,140,0,660),[[-470,-530,110,5],[-470,-650,80,4,1],[-340,-530,136,2],[-340,-650,96,6,2],[-340,-770,70,4],[-210,-650,120,0],[-210,-530,168,1],[-210,-770,88,5,1],[-80,-650,150,6],[-80,-770,104,3],[-80,-890,76,4,2],[50,-650,142,2]])},
  {k:'_loop',u:-80,w:60,br:300,b:p=>rucLoop(rucOff(p,80,0,-60))},{k:'_han',u:240,w:-830,br:50,lod:2,b:rucHan},{k:'_mar',u:-15,w:-470,br:60,lod:2,b:rucMar},{k:'_tri',u:235,w:-460,br:40,lod:2,b:rucTri},{k:'_wri',u:110,w:-462,br:40,lod:2,b:rucWri},{k:'_aon',u:350,w:-250,br:40,b:rucAon},{k:'_pri',u:300,w:-150,br:120,lod:2,b:p=>rucPri(p)},{k:'_nav',u:900,w:RUCNP[1],br:520,b:p=>rucNav(rucOff(p,-500,0,0))},{k:'_riv',u:0,w:-352,br:400,lod:2,b:p=>rucRiv(rucOff(p,0,0,352))}].map(x=>({k:x.k,u:x.u,w:x.w,r:0,nf:1,br:x.br,lod:x.lod||4,build:x.b}));
const rucExtra=(T,X)=>{for(const m of X){m.T=T;m.done=0;T.all.unshift(m)}T.rucx=X};
{const f=fvTick;let D=null;fvTick=function(){f();const T=fvT;if(T&&T.rucx&&T.fvD!==D){D=T.fvD;for(const m of T.rucx)fvJ.push([-1,()=>fvMark(T,m)]);for(const m of T.marks)if(m.pre)fvJ.push([-1,()=>fvMark(T,m)]);for(const m of[...T.all].reverse())if(m.build)fvJ.push([-1,()=>{if(!m.done)thmBuild(T,m)}])}}}// 先全部蓋好再取樣，遠景才不會缺一半；pre 的地標最先取樣，才會用自己的細緻度
/* 地標疊在大建築上面時，一定要先蓋大建築，不然寶箱會被蓋掉 */
const rucLink=(T,B,X,need)=>{for(const m of T.marks){const f=B[m.k],n=need[m.k]||[];if(f)m.build=p=>{for(const x of X)if(n.includes(x.k)&&!x.done)thmBuild(T,x);f(p)}}};
const rucLoot=()=>[[EMERALD,3,8,.6],[GINGOT,2,6,.5],[IINGOT,3,7,.5],[BREAD,2,4,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]];
const rucT=thmAdd({k:'chicago1',real:1,H:544,n:'真實比例・芝加哥',sn:'風城散步手冊',d:'442 公尺高的威利斯塔、會照出天空的雲門、河上的開合橋和高架電車',in:'走過杜沙伯橋，芝加哥河就在腳下',R:1500,G:RUCG,sp:[176,-250,0,.12],fr:[190,-262],fb:BXCO+9,pad:5,col:rucFill(rucAt,RUCG),trees:rucTrees,
 marks:[{k:'river',n:'芝加哥河與開合橋',h:'杜沙伯橋可以走過去，西邊那一座的橋面正打開著',u:RUCB[0],w:RUCB[1],r:46,br:74,nf:1,lod:2,pre:1,a:[-6,58]},{k:'willis',n:'威利斯塔',h:'高 442 公尺，大廳的光柱通到 412 公尺的玻璃陽台',u:RUCW[0],w:RUCW[1],r:42,br:48,nf:1,lod:2,pre:1,a:[0,-42]},{k:'cloud',n:'雲門',h:'千禧公園的大豆子，可以從底下的拱走過去',u:RUCCG[0],w:RUCCG[1],r:26,br:30,nf:1,lod:2,pre:1,a:[0,18]},{k:'el',n:'高架電車街',h:'瓦巴希大道上的車站，從人行道的樓梯上月台',u:RUCE[0],w:RUCE[1],r:26,br:38,nf:1,lod:2,a:[8,-35]},{k:'tower',n:'芝加哥水塔',h:'河的北邊，高 47 公尺的石灰岩塔',u:RUCWT[0],w:RUCWT[1],r:24,br:28,nf:1,lod:2,pre:1,a:[0,-16]},{k:'wheel',n:'海軍碼頭摩天輪',h:'伸進湖裡一公里的碼頭，摩天輪高 60 公尺',u:RUCNP[0],w:RUCNP[1],r:32,br:42,nf:1,lod:2,pre:1,a:[0,20]},{k:'fount',n:'白金漢噴泉',h:'公園中央，直徑 85 公尺，水柱高 46 公尺',u:RUCF[0],w:RUCF[1],r:50,br:60,nf:1,lod:2,pre:1,a:[0,-56]}],
 zone:(u,w)=>u>395&&w<-400?'海軍碼頭':u>520?'密西根湖':u>190&&w>-300?'格蘭特公園':w<-385?'壯麗大道':w<-300?'芝加哥河':u>-225&&u<65&&w>-195&&w<315?'環線區':'市中心',loot:rucLoot,
 onStamp(n,N){if(n===N)achieve('rucchi')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#88b4e8',0,0,120,72);R('#f4d8b8',0,30,120,20);R('#8898b0',4,32,12,24);R('#a0aabc',78,26,12,30);R('#8898b0',94,36,14,20);R('#24262e',24,30,26,26);R('#24262e',24,18,18,14);R('#24262e',24,8,10,12);R('#d8d8e0',26,1,1,8);R('#d8d8e0',31,1,1,8);for(let i=0;i<6;i++)for(let j=0;j<5;j++)R(j*i%4?'#5a6478':'#f0d070',26+i*4,34+j*4,2,2);R('#6a3a28',56,44,60,3);for(let i=0;i<5;i++)R('#6a3a28',58+i*13,46,2,12);R('#c8ccd4',62,36,24,8);R('#c8ccd4',88,36,24,8);for(let i=0;i<10;i++)R('#3858a0',64+i*5,38,3,3);R('#5080c0',0,60,120,12);R('#707888',0,56,120,5);g.fillStyle='#e8eef8';g.beginPath();g.ellipse(22,60,16,8,0,Math.PI,0);g.fill()}});
rucExtra(rucT,RUCX);rucLink(rucT,RUCBL,RUCX,{el:['_loop'],wheel:['_nav'],river:['_riv'],cloud:['_pri'],willis:['_w2']});
ACHV.push(['rucchi','風城一日遊','在真實比例的芝加哥走遍每個景點']);
/* ======== 太空中心 ======== */
const RUCV=[-400,-150],RUCL=[-235,-40],RUCH=[-90,470],RUCM=[90,440],RUCG2=[-380,400],RUCPA=[620,330],RUCPB=[620,-700];
/* 發射台：x 橫、z 沿著坡道（負的那一頭是坡道、正的那一頭是導焰槽出口） */
function rucPad(x,z){const a=Math.abs(x);if(a>150||z<-380||z>160)return null;if(a<=9&&z>=-34&&z<=122)return[0,z<-28?BXCO+2:SBRICK,1];
  const d=Math.max(a-62,Math.abs(z)-75,(a+Math.abs(z)-112)*.72),up=15-Math.max(0,d)*.42,r=z<=-60&&z>=-375?15*(1-Math.max(0,-75-z)/300):0,rs=r>0?r-Math.max(0,a-21)*.42:0;
  if(d<=0)return[15,a<3&&z<-34||a>13&&a<17||a>24&&a<28?BXCO+2:BXCO+1,1];if(a<=21&&r>up){const q=Math.round(Math.max(0,r)*2);return[q>>1,a<6?GRASS:a>19?BXCO+1:SANDSTONE,1,q&1?BXSL+(a<6||a>19?0:2):0]}
  const h=Math.round(Math.max(up,rs));return h>0?[h,GRASS,3]:null}
function rucSAt(u,w){const n=N.b.n2(u/50,w/50);
  {const p=rucPad(u-RUCPA[0],w-RUCPA[1])||rucPad(u-RUCPB[0],RUCPB[1]-w);if(p)return p}
  // 履帶車的碎石道：兩條車道、中間是草
  if(w>=-171&&w<=-129&&u>-320&&u<642){const a=Math.abs(w+150);return[0,a<6?GRASS:a>19?BXCO+1:SANDSTONE,1]}if(Math.abs(u-620)<=21&&w>-330&&w<-40){const a=Math.abs(u-620);return[0,a<6&&Math.abs(w+150)>21?GRASS:a>19?BXCO+1:SANDSTONE,1]}
  // 大西洋、海灘、駁船水池和潟湖
  const s=930+n*18;if(u>s)return[-7,SAND,2];if(u>s-46)return[0,SAND,1];if(u>=-175&&u<=-30&&w>=-60&&w<=50){return u<-171||u>-34||w<-56||w>46?[0,BXCO+1,1]:[-6,SAND,2]}if(u>-34&&u<560&&Math.abs(w)<9+n*2)return[-5,SAND,2];
  if(Math.hypot((u-330)/170,(w-300)/80)+n*.3<1||Math.hypot((u-250)/190,(w+500)/110)+n*.3<1||Math.hypot((u+800)/200,(w-60)/330)+n*.2<1)return[-4,SAND,2];
  // 停車場、馬路、步道
  if(Math.abs(u-RUCV[0])<104&&w>-250&&w<40)return[0,BXCO+1,1];if(Math.abs(u-RUCL[0])<52&&w>-126&&w<48)return[0,BXCO+1,1];
  if(Math.abs(w-250)<=6&&u>-620&&u<130||Math.abs(u+260)<=6&&w>=40&&w<=560)return[0,Math.abs(w-250)<.6&&rucMod(u,6)<3?ROADL+1:Math.abs(u+260)<.6&&rucMod(w,6)<3?ROADL:ROAD,1];
  if(Math.abs(u-RUCG2[0])<96&&Math.abs(w-RUCG2[1])<74)return[0,rucMod(u-RUCG2[0],44)<5||rucMod(w-RUCG2[1],48)<5||Math.abs(u-RUCG2[0])>90||Math.abs(w-RUCG2[1])>68?BXCO+1:GRASS,1];
  {const x=u-RUCM[0],z=w-RUCM[1],d=Math.hypot(x,z);if(d<40){for(const[a,b,r]of[[-22,-14,7],[20,18,9],[-16,22,5],[24,-16,5],[4,-28,4]]){const q=Math.hypot(x-a,z-b);if(q<r)return[q<r-2?-2:-1,MROCK,1];if(q<r+1.6)return[1,MDUST,1]}return[0,MDUST,1]}if(d<44)return[0,BXCO+1,1]}
  if(Math.abs(u-RUCH[0])<84&&Math.abs(w-RUCH[1])<48)return[0,BXCO+1,1];if(u>-290&&u<140&&w>=390&&w<=398)return[0,SANDSTONE,1];if(Math.abs(u+215)<=3&&w>40&&w<250)return[0,SANDSTONE,1];
  return[0,n>.5?DGRS:GRASS,0]}
globalThis.RUCSA=rucSAt;
const rucPalm=(put,u,Y,w,h)=>{for(let y=1;y<=h;y++)put(u,Y+y,w,LOG,1);for(let k=0;k<8;k++){const a=k*.785;for(let i=1;i<4;i++)put(u+Math.round(Math.cos(a)*i),Y+h+(i<3?1:0),w+Math.round(Math.sin(a)*i),LEAVES)}put(u,Y+h+1,w,LEAVES)};
function rucSTr(u,w,put){const q=hash(u,7,w);if(q>.004)return;const c=rucSAt(u,w);if(c[1]!==GRASS&&c[1]!==DGRS||c[2]||thmNear(rucS,u,w,6))return;if(q<.0014)rucPalm(put,u,RUCG,w,7+(hash(u,3,w)*5|0));else if(q<.0026)rucTree(put,u,RUCG,w,4,3,LEAVES);else rucLeaf(put,u,RUCG+1,w,2,LEAVES)}
/* 農神五號：s 是離底部幾公尺，回傳 [半徑, 顏色函式]。立著和躺著用同一份 */
function rucSat(s){const B=BXCO+3,W=BXCO,q=t=>Math.floor(t*4+.5)&1;
  if(s<42)return[s<3?5.7:5.1,t=>s<9?(q(t)?B:W):s>=22&&s<27?(q(t)?B:BXCO+1):s>=28&&s<41&&Math.abs(rucMod(t,.5)-.25)<.035&&rucMod(s,3)!==0?TERRA+2:W];
  if(s<47)return[5.1,t=>s<44?B:W];if(s<67)return[5.1,t=>s>64?(q(t)?B:W):W];if(s<73)return[5.1-(s-67)*.3,t=>W];if(s<85)return[3.3,t=>s>82?B:s<76&&q(t)?B:W];if(s<86)return[3.3,()=>B];if(s<94)return[3.3-(s-86)*.17,()=>W];if(s<101)return[2,()=>s===97?BXCO+1:IRONBLK];if(s<104)return[Math.max(.8,2-(s-100)*.45),()=>W];return[s<109?.6:0,()=>s<109?BXCO:TERRA+2]}
/* put(s,a,c,方塊)：一節一節畫外殼；底部五具引擎、四片尾翼 */
function rucSatV(put){for(let s=0;s<=110;s++){const[r,k]=rucSat(s),R=Math.ceil(r),n=rucSat(Math.min(110,s+1))[0];for(let a=-R;a<=R;a++)for(let c=-R;c<=R;c++){const d=Math.hypot(a,c);if(d<=r+.3&&(d>r-1.1||s===0||d>n-.8||s===110))put(s,a,c,k(Math.atan2(c,a)/6.2832+.5))}}
  for(const[a,c]of[[0,0],[3,3],[3,-3],[-3,3],[-3,-3]])for(let i=1;i<=5;i++)for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++){const d=Math.hypot(x,z),r=i<3?1:i<5?1.5:2;if(d<=r+.1&&d>r-1.1)put(-i,a+x,c+z,i<2?BXCO+2:IRONBLK)}for(let i=0;i<8;i++)for(let j=6;j<=9-(i>>1);j++)for(const[a,c]of[[j,0],[-j,0],[0,j],[0,-j]])put(i,a,c,i<2?BXCO+1:BXCO)}
/* 圓柱形的小火箭：L=[[y0,y1,r0,r1,方塊]…] */
function rucRk(p,U,W,L,fin=0){for(const[a,b,r0,r1,k]of L)for(let y=a;y<=b;y++)p.disc(U,y,W,r0+(r1-r0)*(b>a?(y-a)/(b-a):0),k,y===a||y===b||r0!==r1?-1:Math.max(-1,r0-1.1));if(fin)for(let y=1;y<=fin;y++)for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])for(let i=1;i<=2+((fin-y)>>1);i++)p(U+a*(1+i),y+1,W+c*(1+i),BXCO)}
/* 太空梭軌道器：s 從尾到頭 0～37，a 是翼展方向，b 從機腹往背 */
function rucOrb(put){const W=BXCO,B=BXCO+3;for(let s=0;s<=37;s++){const nose=s>29?Math.sqrt(Math.max(0,1-((s-29)/8.6)**2)):1,hw=2.7*nose,hh=5*(s>29?.35+.65*nose:1);for(let a=-3;a<=3;a++)for(let b=0;b<=6;b++){const e=Math.abs(a)<=hw+.3&&b<=hh+.2&&!(Math.abs(a)>1.8&&b>hh-1);if(e)put(s,a,b,b===0||s>35?B:s>=29&&s<=31&&b>=4&&b<=5&&Math.abs(a)<3?KWARA:s>8&&s<26&&b>=hh-1&&Math.abs(a)<.5?BXCO+1:W)}
    const wing=s<1?0:s<14?11.4-(s-1)*.62*(s>2?1:0):s<25?3.6-(s-14)*.09:0;for(let a=3;a<=wing;a++)for(const q of[-1,1]){put(s,q*a,0,B);if(s<14&&a<9)put(s,q*a,1,a>wing-1?BXCO+1:W)}if(s<5)for(const q of[-1,1]){put(s,q*2,5,W);put(s,q*2,6,W);put(s,q*3,5,W)}if(s<11)for(let b=5;b<=13;b++){const l=(b-5)*.55;if(s>=l-1&&s<=9-(b-5)*.35)put(s,0,b,s<l+1?B:W)}}
  for(const[a,b]of[[0,5],[-2,2],[2,2]])for(let i=1;i<=3;i++)for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)if(i>1||!x&&!y)put(-i,a+x,b+y,i===3&&!x&&!y?B:BXCO+2)}
/* 活動發射平台：底下六根支柱，中間有排焰口 */
function rucMlp(p,a,b){p.box(-a,7,-b,a,14,b,BXCO+1);p.box(-a+1,8,-b+1,a-1,13,b-1,AIR);for(const[u,w,t]of rucRect(-a,a,-b,b)){p(u,10,w,t%6===0?BXCO+2:BXCO+1);p(u,15,w,BXPN+1)}for(const u of[-a+3,a-3])for(const w of[-b+3,0,b-3])p.box(u-1,1,w-1,u+1,6,w+1,BXCO+2)}
/* 鋼架塔：半寬 h、從 y0 到 y1，每 12 公尺一層；中間是升降光柱 */
function rucGan(p,U,W,h,y0,y1,k){for(let y=y0;y<=y1;y++)for(const s of[-1,1])for(const z of[-1,1]){p(U+s*h,y,W+z*h,k);const t=(y-y0)%12,q=Math.round(-h+t*h*2/11);if(y%1===0){p(U+s*h,y,W+q*z,k);p(U+q*s,y,W+z*h,k)}}for(let y=y0;y<=y1;y+=12){p.box(U-h,y,W-h,U+h,y,W+h,BXCO+2);for(const[u,w]of rucRect(U-h,U+h,W-h,W+h))if(y>y0)p(u,y+1,w,BXPN+1)}}
const RUCSB={
  /* 組裝大樓：高 160 公尺，四扇 139 公尺高的門；東邊北側那一扇開著 */
  vab(p){const W=BXCO,G=BXCO+1,D=BXCO+2,dr=(z,y)=>{for(const c of[-33,33]){const a=Math.abs(z-c);if(y<=139&&a<=(y<=35?23:11))return c}return 0};
    for(let y=1;y<=160;y++)for(const[u,w,t,e]of rucRect(-79,79,-67,67)){const c=e===1?dr(w,y):0;if(c&&!(c<0&&u>0)&&e!==2){p(u,y,w,y%14===0?D:Math.abs(w-c)===(y<=35?23:11)?D:G);continue}if(c&&e===1&&u>0){if(y===139)p(u,y,w,D);else p(u,y,w,AIR);continue}p(u,y,w,e===2||y>157||y<3?G:e===1&&Math.abs(Math.abs(w)-33)<30&&y>139?G:rucMod(t,20)===0?G:W)}
    for(let u=-79;u<=79;u++)for(let w=-67;w<=67;w++){p(u,160,w,G);p(u,0,w,BXCO+1)}for(const[u,w]of rucRect(-79,79,-67,67))p(u,161,w,BXWA+1);
    // 南邊的低棚
    for(let y=1;y<=64;y++)for(const[u,w,t,e]of rucRect(-60,60,68,150))if(w>68)p(u,y,w,e===2||y>61||rucMod(t,15)===0?G:y%16>11&&rucMod(t,15)>3?D:W);p.box(-60,64,68,60,64,150,G);p.box(-12,1,150,12,24,150,D);p.box(-3,1,150,3,5,150,AIR);p.box(-6,1,67,6,20,68,AIR);
    // 國旗（64×34，直掛）和圓形徽章的示意圖案
    for(let i=0;i<34;i++)for(let j=0;j<64;j++){const u=-62+i,y=152-j,st=Math.floor(i/34*13)%2===0;for(const z of[67,68])p(u,y,z,i<18&&j<26?(i%4===1&&j%4===1?BXCO:BXCO+9):st?RWOOL:BXCO)}for(let a=-17;a<=17;a++)for(let b=-17;b<=17;b++){const d=Math.hypot(a,b);if(d>17.3)continue;const sw=Math.abs(b-a*.42-2*Math.sin(a/7))<1.1,or=Math.abs(Math.hypot(a/14,(b+a*.35)/6)-1)<.1;for(const z of[67,68])p(40+a,120+b,z,sw?RWOOL:or?BXCO:hash(a,b,6)<.03?BXCO:BXCO+9)}
    // 裡面：四個高棚、中間的走道、一層一層的工作平台
    for(const x of[-15,15])for(let w=-60;w<=60;w+=12){p.box(x,1,w,x,159,w,D);if(w<60)for(let y=20;y<160;y+=20)p.box(x,y,w,x,y,w+12,D)}for(const s of[-1,1])for(const c of[-33,33])for(let y=30;y<=135;y+=15)for(const[a,b,e,f]of[[17,c-26,76,c-14],[17,c+14,76,c+26]]){const x0=s>0?a:-e,x1=s>0?e:-a;p.box(x0,y,b,x1,y,f,D);for(let u=x0;u<=x1;u+=2)p(u,y+1,s?((b<c)?f:b):0,BXPN+1)}for(let w=-56;w<=56;w+=16)for(const y of[24,80,140])for(const x of[-13,13])p(x,y,w,GLOW);
    // 北邊裡面那一座高棚：一具固體火箭助推器和外槽正在組裝
    rucRk(p,46,33,[[2,46,1.9,1.9,BXCO],[47,51,1.9,.4,BXCO]]);rucRk(p,58,33,[[2,46,1.9,1.9,BXCO],[47,51,1.9,.4,BXCO]]);p.box(38,1,20,66,1,46,D);p.box(-14,146,-20,14,149,-17,YWOOL);p.box(0,118,-19,0,145,-19,CHAIN);
    p.box(-1,160,-61,1,160,-59,G);for(let y=1;y<=163;y++){for(const[u,w]of rucRect(-2,2,-62,-58))if(!(w===-58&&Math.abs(u)<2&&(y<4||y>160&&y<164)))p(u,y,w,D)}p.box(-2,164,-62,2,164,-58,D);p.box(0,1,-60,0,161,-60,GLIFT);p.chest(6,161,-50,2,2);p.chest(20,1,-5,1,1);p.chest(-40,1,33,0,0)},
  /* 發射控制中心：三樓的發射室，一排排控制台面對大螢幕，另一邊的窗戶看得到發射台 */
  lcc(p){const W=BXCO,G=BXCO+1;for(let y=1;y<=23;y++)for(const[u,w,t,e]of rucRect(-27,27,-57,57))p(u,y,w,e===2||y===23||y===7||y===1?G:e===1&&u>0&&y>9&&y<20?(rucMod(t,6)===0?W:y%3===0?BXCO+2:GLASS):e!==2&&y>2&&y<6&&rucMod(t,5)<3?TGLS:W);p.box(-27,23,-57,27,23,57,G);p.box(-26,0,-56,26,0,56,BXCO+2);p.box(-26,7,-56,26,7,56,G);for(let w=-50;w<=50;w+=2)p.box(28,20,w,29,20,w,W);p.box(-10,24,-20,10,28,20,G);for(const w of[-22,22])p.box(-26,8,w,26,22,w,W);for(const w of[-22,22])p.box(8,8,w,10,10,w,AIR);
    // 發射室
    p.box(-26,7,-21,26,7,21,BXCO+9);for(let i=0;i<5;i++){const u=-13+i*7;for(let w=-17;w<=17;w++)if(Math.abs(w)>1){p(u,8,w,BXCO+1);p(u,9,w,rucMod(w,3)===0?BXCO+1:hash(u,1,w)<.5?SEALAN:KWARA);if(rucMod(w,3)===1)p(u+2,8,w,BXST,1)}}
    for(let w=-19;w<=19;w++)for(let y=11;y<=20;y++){const f=Math.abs(w)===19||y===11||y===20||Math.abs(Math.abs(w)-7)<1;let k=f?BXCO+3:BXCO+9;if(!f&&Math.abs(w)<7){const h=15.5+3*Math.sin(w/2.2);k=Math.abs(y-h)<.7?BXCO+4:BXCO+9}else if(!f)k=y%3===0&&hash(w,y,2)<.75?(w<0?BXCO+5:BXCO+4):BXCO+3;p(-25,y,w,k)}for(let w=-18;w<=18;w+=9)for(const u of[-16,-4,8,20])p(u,22,w,GLOW);
    // 大廳和上樓的樓梯
    p.box(27,1,-2,27,4,2,AIR);p.box(27,5,-4,31,5,4,W);for(let w=-48;w<=48;w+=16)for(const u of[-14,14])p(u,6,w,GLOW);p.box(8,7,-46,10,7,-39,AIR);rucFlt(p,9,0,-46,2,7,1,BXST,G);p.box(7,8,-47,7,8,-39,BXPN+1);p.box(11,8,-47,11,8,-39,BXPN+1);p.box(8,8,-47,10,8,-47,BXPN+1);for(const w of[-40,40])for(const u of[-14,14])p(u,22,w,GLOW);p.box(14,1,-1,16,1,1,BXWD+9);
    p.chest(22,8,18,1,2);p.chest(-20,1,20,0,1)},
  /* 農神五號展覽廳：真正大小的火箭躺著，可以從底下走過去 */
  hall(p){const W=BXCO,G=BXCO+1,L=66,Z=22;for(let y=1;y<=26;y++)for(const[u,w,t,e]of rucRect(-L,L,-Z,Z))p(u,y,w,e===2||y>23||rucMod(t,11)===0?G:e===0&&w<0&&y<21?(y%7===0?G:GLASS):W);for(let u=-L;u<=L;u++)for(let w=-Z;w<=Z;w++){p(u,26,w,rucMod(u,11)===0?G:BXCO+2);p(u,0,w,Math.abs(w)<8?BXCO+2:(u>>2)+(w>>2)&1?CALCITE:BXCO+1);if(rucMod(u,11)===0&&Math.abs(w)===14)p(u,25,w,GLOW)}
    rucSatV((s,a,c,k)=>p(-52+s,14+a,c,k));for(const u of[-44,-24,-6,8,24,40])for(const z of[-3,3])p.box(u,1,z,u+1,9,z,BXCO+9);p.box(-3,1,-Z,3,5,-Z,AIR);p.box(-5,6,-Z-3,5,6,-Z,G);for(let i=0;i<7;i++){const u=-48+i*16;p.box(u,1,18,u+5,1,18,BXWD+9);p.box(u,2,18,u+5,2,18,GLASS);p(u+2,2,18,[MDUST,MROCK,GOLDL,BXCO+4,BXCO+9,IRONBLK,MDUST][i])}p.chest(-60,1,0,0,2);p.chest(58,1,12,1,1)},
  /* 登月小艇：高 7 公尺、四隻腳對角 9.4 公尺，站在仿月球的場地上 */
  lm(p){const Y=GOLDL,B=BXCO+3,G=BXCO+2;for(let y=2;y<=3;y++)for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++)if(Math.abs(a)+Math.abs(c)<4)p(a,y,c,(a+c)&1&&y===3?TERRA:Y);p(0,1,0,G);for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]]){p(a*3,3,c*3,Y);p(a*4,2,c*4,Y);p(a*4,1,c*4,Y);p(a*5,1,c*5,Y)}for(let a=-2;a<=2;a++)for(let c=-1;c<=1;c++){p(a,4,c,Math.abs(a)===2?B:G);p(a,5,c,Math.abs(a)===2?G:c===-1&&a?KWARA:G);if(Math.abs(a)<2)p(a,6,c,a===0?B:G)}p(0,4,-2,B);p(0,5,-2,G);p(0,7,0,BXPN+1);p(2,6,1,BXPN+1);p(2,7,1,BXSL+9);p(0,4,2,B);
    // 國旗、月球車、腳印旁邊的實驗儀器
    p.box(-9,1,-8,-9,4,-8,BXPN+1);p(-8,4,-8,BWOOL);p(-7,4,-8,RWOOL);p(-8,3,-8,WOOL);p(-7,3,-8,RWOOL);for(const a of[9,11])for(const c of[5,7])p(a,1,c,B);p.box(9,2,5,11,2,7,BXCO+1);p(10,3,6,TERRA);p(11,3,5,GOLDL);p.box(-14,1,5,-13,1,6,GOLDL);p(-11,1,8,SOLAR);p.chest(9,1,-9,3,1);p.chest(-10,1,12,0,1);for(let k=0;k<12;k++){const a=k*.5236+.26;p.box(Math.round(Math.cos(a)*42),1,Math.round(Math.sin(a)*42),Math.round(Math.cos(a)*42),4,Math.round(Math.sin(a)*42),LPOST);p(Math.round(Math.cos(a)*42),5,Math.round(Math.sin(a)*42),LHEAD)}},
  /* 火箭花園 */
  gard(p){const W=BXCO,B=BXCO+3,I=IRONBLK,T=BXCO+1,ped=(u,w,r)=>{p.disc(u,0,w,r+3,BXCO+1);p.disc(u,1,w,r,BXCO+2)};
    ped(-66,-24,3);rucRk(p,-66,-24,[[2,18,1,1,W],[19,21,1,1,B],[22,24,1,.4,BXCO+2],[25,25,0,0,TERRA+2]],4);ped(-22,-24,3);rucRk(p,-22,-24,[[2,16,1,1,W],[17,19,1,.6,B],[20,21,.6,0,W]],4);
    ped(22,-24,4);rucRk(p,22,-24,[[2,4,2.2,1.6,I],[5,20,1.5,1.5,I],[21,23,1.4,.9,I],[24,26,1,.5,BXCO+2],[27,29,0,0,TERRA+2]]);ped(66,-24,4);rucRk(p,66,-24,[[2,20,1.5,1.5,T],[21,21,1.5,1.5,B],[22,28,1.5,1.5,T],[29,30,1.4,1.2,W],[31,33,1.1,.5,B]]);
    ped(-66,24,4);rucRk(p,-66,24,[[2,18,1.2,1.2,CU3],[19,22,1.2,1,W],[23,33,1.5,1.5,W],[34,38,1.5,0,W]]);for(let k=0;k<6;k++){const a=k*1.047;p.box(-66+Math.round(Math.cos(a)*2.4),2,24+Math.round(Math.sin(a)*2.4),-66+Math.round(Math.cos(a)*2.4),12,24+Math.round(Math.sin(a)*2.4),W)}
    // 農神一號 B：長 68 公尺，躺著展示
    for(let s=0;s<=68;s++){const r=s<24?3.2:s<28?3.2:s<43?3.3:s<52?3.3-(s-43)*.14:s<59?2:s<62?2-(s-58)*.45:.4,R=Math.ceil(r);for(let a=-R;a<=R;a++)for(let c=-R;c<=R;c++){const d=Math.hypot(a,c);if(d<=r+.3&&(d>r-1.1||s===0||s===24||s===43))p(-10+s,6+a,24+c,s<24?(Math.floor((Math.atan2(c,a)/6.2832+.5)*8)&1?B:W):s<27?B:s>51&&s<59?I:W)}}for(const s of[4,20,36,50])p.box(-10+s,1,23,-9+s,2,25,BXCO+2);for(const[a,c]of[[2,2],[2,-2],[-2,2],[-2,-2],[0,0]])for(let i=1;i<=2;i++)p(-10-i,6+a,24+c,BXCO+2);
    for(const u of[-44,0,44])for(const w of[-40,8]){p.box(u-2,1,w,u+2,1,w,BXWD+9);p.box(u+5,1,w,u+5,4,w,LPOST);p(u+5,5,w,LHEAD)}p.chest(0,1,-10,2,1);p.chest(-60,1,14,2,1);p.chest(55,1,14,1,0)},
  /* 39A：立著的農神五號和臍帶塔。y=0 是發射台頂面 */
  pada(p){rucMlp(p,24,20);p.box(-7,7,-7,7,14,7,AIR);for(const[u,w]of rucRect(-7,7,-7,7))p.box(u,7,w,u,14,w,BXCO+2);const T=TERRA+2;p.box(-1,14,-7,1,14,7,BXCO+2);p.box(-7,14,-1,7,14,1,BXCO+2);for(const[a,c]of[[6,0],[-6,0],[0,6],[0,-6]])p.box(a,15,c,a,19,c,BXCO+2);rucSatV((s,a,c,k)=>p(a,20+s,c,k));
    rucGan(p,-17,0,5,15,123,T);p.box(-22,124,-5,-12,124,5,BXCO+2);p.box(-18,125,-1,-16,131,1,T);p.box(-26,131,-1,2,132,1,T);p.box(2,122,0,2,130,0,CHAIN);
    for(const y of[27,39,51,63,75,87,99,111]){const r=rucSat(y-20)[0],x=-Math.ceil(r)-1;p.box(-12,y,-1,x,y,1,BXCO+2);for(const z of[-1,1])p.box(-11,y+1,z,x,y+1,z,BXPN+1);if(y<111)p.box(-11,y+3,0,x,y+3,0,T)}
    // 光柱：從發射台一路到太空人走的那一層
    p.box(-17,1,0,-17,124,0,GLIFT);p.box(-18,1,-1,-16,1,-1,BXCO+2);p.box(-3,111,-1,-3,111,1,BXCO+2);p.box(-12,112,0,-12,113,0,AIR);p(-20,113,3,GLOW);p.chest(-20,112,-3,0,2);p.chest(40,1,30,1,1);
    p.box(44,1,-50,56,8,-38,BXCO+1);p.disc(-46,1,-52,9,BXCO+1,-1);rucDm(p,-46,2,-52,9,9,()=>BXCO);p.disc(46,1,52,9,BXCO+1,-1);rucDm(p,46,2,52,9,9,()=>BXCO)},
  /* 39B：太空梭。外槽在中間、兩側是助推器、軌道器背在一邊 */
  padb(p){rucMlp(p,24,20);p.box(-9,7,-5,9,14,11,AIR);for(const[u,w]of rucRect(-9,9,-5,11))p.box(u,7,w,u,14,w,BXCO+2);p.box(-9,14,-1,9,14,1,BXCO+2);const O=BXCO+5,W=BXCO;rucRk(p,0,0,[[23,26,3.4,4.2,TERRA],[27,58,4.2,4.2,TERRA],[59,69,4.2,.6,TERRA]]);for(const s of[-1,1]){rucRk(p,s*7,0,[[15,17,2.3,1.9,W],[18,54,1.9,1.9,W],[55,60,1.9,.3,W]]);p.disc(s*7,44,0,1.9,BXCO+3,.8);p.box(s*4,50,0,s*5,50,0,BXCO+2);p.box(s*4,28,0,s*5,28,0,BXCO+2)}rucOrb((s,a,b,k)=>p(a,19+s,6+b,k));p.box(0,45,4,0,45,5,BXCO+2);p.box(-1,24,4,1,24,5,BXCO+2);
    const T=BXCO+2;rucGan(p,-22,8,5,1,73,T);p.box(-27,73,3,-17,73,13,T);for(const[y0,y1,r]of[[74,80,1],[81,105,0]])for(let y=y0;y<=y1;y++)p.disc(-22,y,8,r,y>80?BXCO:T);
    // 通到駕駛艙門的走道和白色小房間
    p.box(-17,49,8,-5,49,10,T);for(const z of[7,11])p.box(-16,50,z,-5,50,z,BXPN+1);p.box(-7,50,7,-4,53,11,W);p.box(-7,50,8,-5,52,10,AIR);p.box(-17,50,9,-17,52,9,AIR);p.box(-22,1,8,-22,74,8,GLIFT);p.box(-23,50,6,-21,50,6,AIR);p(-19,51,11,GLOW);
    // 轉開的旋轉服務架
    for(const[u,w]of[[-48,16],[-34,16],[-48,34],[-34,34]])p.box(u,1,w,u+1,20,w+1,T);for(let y=20;y<=56;y++)for(const[u,w,t,e]of rucRect(-49,-33,15,36))p(u,y,w,y===20||y===56||e===2||y%9===0?T:rucMod(t,4)===0?BXCO+1:W);p.box(-33,40,12,-28,42,14,T);
    p.chest(-19,50,5,2,2);p.chest(40,1,30,1,1);p.disc(-46,1,-52,9,BXCO+1,-1);rucDm(p,-46,2,-52,9,9,()=>BXCO);p.disc(46,1,52,9,BXCO+1,-1);rucDm(p,46,2,52,9,9,()=>BXCO)}
};
/* 陪襯：履帶運輸車、噴水降噪的水塔、倒數計時鐘、轉播站和看台 */
function rucCrl(p){for(const s of[-1,1])for(const z of[-1,1]){const U=s*14,V=z*13;for(const o of[-3,3]){p.box(U-6,1,V+o-1,U+6,3,V+o+1,BXCO+3);p.box(U-5,2,V+o-1,U+5,2,V+o+1,BXCO+2)}p.box(U-3,3,V-2,U+3,4,V+2,BXCO+1)}p.box(-20,5,-17,20,7,17,BXCO+1);for(const[u,w,t]of rucRect(-20,20,-17,17)){p(u,6,w,t%4<2?BXCO+2:BXCO+1);p(u,8,w,BXPN+1)}for(const s of[-1,1]){p.box(s*18-1,8,s*14-1,s*18+1,10,s*14+1,BXCO);p(s*18+s,9,s*14,TGLS)}}
function rucWat(p){for(let k=0;k<6;k++){const a=k*1.047;rucLine(p,[Math.cos(a)*11,1,Math.sin(a)*11],[Math.cos(a)*7,68,Math.sin(a)*7],BXCO)}for(const y of[22,45])for(let k=0;k<60;k++){const a=k*.1047,r=11-4*y/68;p(Math.round(Math.cos(a)*r),y,Math.round(Math.sin(a)*r),BXCO)}p.box(-1,1,-1,1,68,1,BXCO+1);for(let y=66;y<=88;y++){const d=Math.abs(y-77),r=9.5*Math.sqrt(Math.max(0,1-(d/12)**2));p.disc(0,y,0,r,BXCO,r-2.2)}}
function rucClk(p){p.box(-6,0,-2,6,0,2,BXCO+1);p.box(-5,1,0,5,1,0,BXCO+2);p.box(-6,2,0,6,5,0,BXCO+3);for(const[u,a]of[[-4,1],[-2,0],[2,1],[4,0]])for(let y=3;y<=4;y++)p(u,y,1,a?BXCO+5:GLOW);p.box(12,1,0,12,14,0,BXPN+1);for(let i=0;i<6;i++)for(let j=0;j<4;j++)p(13+i,14-j,0,i<3&&j<2?BWOOL:j%2?WOOL:RWOOL);for(let i=0;i<8;i++)p.box(24,1,8+i*2,60,1+i,9+i*2,BXCO+1);for(let i=0;i<4;i++)rucWing(p,-20-i*22,-6-i*22,8,18,7,{W:i&1?BXCO:BXCO+1,Q:BXCO+2,G:TGLS,R:BXCO+1,k:99,fl:7,bay:4,dm:0})}
/* 駁船水池裡的運輸駁船 */
function rucBrg(p){for(let u=-36;u<=36;u++)for(let w=-9;w<=9;w++){p(u,0,w,Math.abs(w)>7||Math.abs(u)>34?TERRA+2:BXCO+2);if(Math.abs(w)>8&&u%3)p(u,1,w,BXPN+1)}for(let y=1;y<=11;y++)for(const[u,w,t]of rucRect(-26,20,-7,7))p(u,y,w,y===11||t%8===0?BXCO+1:BXCO);p.box(-26,11,-7,20,11,7,BXCO+1);p.box(24,1,-4,31,8,4,BXCO);p.box(24,6,-4,31,6,4,TGLS)}
const RUCSX=[{k:'_crl',u:330,w:-150,br:30,b:rucCrl},{k:'_wa',u:RUCPA[0]+92,w:RUCPA[1]-40,br:24,b:rucWat},{k:'_wb',u:RUCPB[0]+92,w:RUCPB[1]+40,br:24,b:rucWat},{k:'_clk',u:-120,w:100,br:110,b:rucClk},{k:'_brg',u:-100,w:-6,br:44,b:rucBrg}].map(x=>({k:x.k,u:x.u,w:x.w,r:0,nf:1,br:x.br,lod:2,build:x.b}));
const rucS=thmAdd({k:'space1',real:1,H:192,n:'真實比例・太空中心',sn:'火箭工程師手冊',d:'111 公尺高的農神五號、準備升空的太空梭，還有 160 公尺高的組裝大樓',in:'碎石道從組裝大樓一路通到海邊的兩座發射台',R:1150,G:RUCG,sp:[-215,214,0,.1],fr:[-206,206],fb:BXCO+9,pad:5,col:rucFill(rucSAt,RUCG),trees:rucSTr,
 marks:[{k:'vab',n:'組裝大樓',h:'高 160 公尺，走進打開的大門，裡面的光柱通到屋頂',u:RUCV[0],w:RUCV[1],r:100,br:112,nf:1,lod:2,pre:1,a:[90,-33]},{k:'lcc',n:'任務控制室',h:'組裝大樓旁邊，二樓是發射室',u:RUCL[0],w:RUCL[1],r:60,br:66,nf:1,lod:2,pre:1,a:[36,0]},{k:'hall',n:'農神五號展覽廳',h:'躺著的農神五號，長 111 公尺，可以從底下走過去',u:RUCH[0],w:RUCH[1],r:68,br:74,nf:1,lod:2,pre:1,a:[0,-30]},{k:'lm',n:'登月小艇',h:'展覽廳東邊，站在仿月球的場地上，高 7 公尺',u:RUCM[0],w:RUCM[1],r:36,br:40,nf:1,lod:2,pre:1,a:[0,-20]},{k:'gard',n:'火箭花園',h:'西南邊，早期載人火箭和躺著的農神一號 B',u:RUCG2[0],w:RUCG2[1],r:80,br:88,nf:1,lod:2,pre:1,a:[0,-46]},{k:'pada',n:'發射台 39A',h:'東南邊，站著的農神五號，臍帶塔的光柱通到太空艙',u:RUCPA[0],w:RUCPA[1],r:66,br:76,nf:1,lod:2,pre:1,g:RUCG+15,a:[34,-30]},{k:'padb',n:'發射台 39B',h:'東北邊，準備升空的太空梭，可以走到駕駛艙門口',u:RUCPB[0],w:RUCPB[1],r:66,br:76,nf:1,lod:2,pre:1,g:RUCG+15,a:[34,30]}],
 zone:(u,w)=>u>880?'大西洋海灘':u>460&&w>-40?'發射台 39A':u>460&&w<-330?'發射台 39B':w>300&&u<160?'遊客中心':u<-170&&w<40?'組裝區':'履帶車道',loot:rucLoot,
 onStamp(n,N){if(n===N)achieve('rucspc')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#5898e0',0,0,120,72);R('#a8d0f0',0,34,120,18);R('#f0f0f0',6,20,38,34);R('#c8ccd0',30,24,5,30);R('#c8ccd0',38,24,5,30);R('#3058a0',10,24,5,6);R('#c83030',15,24,5,14);R('#a83828',66,8,6,46);for(let i=0;i<6;i++)R('#a83828',72,12+i*7,6,1);R('#f4f4f4',78,20,9,32);R('#202024',78,28,9,3);R('#202024',78,44,4,5);R('#f4f4f4',80,10,5,10);R('#f4f4f4',82,3,1,8);R('#909498',58,52,40,6);R('#58964a',0,56,120,16);R('#c8b888',0,60,120,6)}});
rucExtra(rucS,RUCSX);rucLink(rucS,RUCSB,RUCSX,{});
ACHV.push(['rucspc','準備升空','在真實比例的太空中心走遍每個景點']);
/* ---- 路人：太空中心的工程師，點一下會聊天 ---- */
const RUCSY=['農神五號有 110 公尺高，比自由女神連底座還高','組裝大樓的門有 139 公尺高，火箭要站著推出去','履帶車載著火箭走得比人走路還慢','登月小艇的外面包著一層金色的隔熱膜','太空梭的機腹貼滿黑色的隔熱磚','發射台底下那條溝叫導焰槽，讓火焰往旁邊噴出去'];
function rucTalk(mb){swing();mobSound(mb,1);toast(RUCSY[Math.random()*RUCSY.length|0]);glowBurst(mb.p.x,mb.p.y+2,mb.p.z,0xffe0a0,4,.6);return true}
MOBDEF.ruceng={name:'火箭工程師',hp:20,w:.6,h:1.9,speed:1,body:0xe0b48c,drops:[],sound:[320,270],use:rucTalk,mk:({P2,m,mat,mats,pivot,legs,root})=>{const s=mat(0xf0f0f0),t=mat(0x303848),k=mat(0x3a2818),h2=mat(0x3060b0);mats.push(s,t,k,h2);for(const q of[-1,1]){const p=pivot(q*.14,.75,0);boxM(.24,.75,.26,t,0,-.37,0,p);legs.push(p);boxM(.17,.62,.22,s,q*.38,1.06,.04,root)}boxM(.56,.74,.32,s,0,1.1,0,root);boxM(.12,.16,.03,h2,.15,1.2,.17,root);const h=pivot(0,1.48,0);P2.head=h;boxM(.44,.44,.42,m,0,.22,0,h);boxM(.47,.12,.45,k,0,.36,-.03,h);boxM(.5,.16,.5,h2,0,.5,0,h);for(const q of[-1,1])boxM(.07,.08,.03,k,q*.11,.23,.22,h);boxM(.15,.05,.03,k,0,.09,.22,h)}};
BCW.ruceng='真實比例・太空中心的步道和發射台';TAPFRIEND.add('ruceng');
rucS.spawn=()=>{const T=rucS,u=P.p.x-THX,w=P.p.z-T.Z;if(mobs.filter(m=>m.type==='ruceng').length>=6)return;for(let q=0;q<6;q++){const A=Math.random()*6.283,r=12+Math.random()*26,U=Math.floor(u+Math.cos(A)*r),W=Math.floor(w+Math.sin(A)*r),x=THX+U,z=T.Z+W;if(!loadedAt(x,z))continue;const c=rucSAt(U,W);if(c[2]!==1||c[0]<0||c[1]===GRASS)continue;const Y=chunks.get(K(x>>4,z>>4)).hmap[(x&15)+(z&15)*CS];if(Y>RUCG+c[0]+2)continue;const m=spawnMob('ruceng',x+.5,Y+.05,z+.5);if(m)m.home=[x+.5,Y,z+.5];return}};
