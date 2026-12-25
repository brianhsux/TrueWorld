'use strict';
/* 真實比例：美國其他名勝。washington1 華盛頓（加上西雅圖和聖路易）、west1 大西部。1 格 = 1 公尺，地面 G=12，水面和地面差不多高。實際尺寸／遊戲尺寸：
   國會大廈 長 229、圓頂 88／229、88（和 usa1 是同一套蓋法）　白宮主樓 51.2×26.1、北面高 18／51×27、18，橢圓形辦公室 10.9×8.8／11×9
   傑佛遜紀念堂 路面到圓頂 39.4、像高 5.8、環形柱廊 26 根／39、6、26　史密森尼城堡 長 136、寬 49、塔高 44／137、49、44
   太空針塔 尖端 184、觀景台 158～160、最寬 42／184、159、43　聖路易拱門 高 192、寬 192、底部三角形邊長 16.5／192、192、16.5
   地標之間的距離縮短了，建築本身沒有縮小 */
const RUBG=12;
/* ---- 共用的小工具 ---- */
const rubMod=(a,n)=>((a%n)+n)%n,rubV=(k,u,y,w)=>typeof k==='function'?k(u,y,w):k;
// 一塊平面形狀的外框：[u,w,沿著牆的座標,朝向 0 南北 1 東西 2 轉角]
function rubEdge(a,b,c,d,ins){const L=[];for(let u=a;u<=b;u++)for(let w=c;w<=d;w++){if(!ins(u,w))continue;const x=!ins(u-1,w)||!ins(u+1,w),z=!ins(u,w-1)||!ins(u,w+1);if(x||z)L.push([u,w,x?w:u,x&&z?2:x?1:0])}return L}
const rubRect=(a,b,c,d)=>rubEdge(a,b,c,d,(u,w)=>u>=a&&u<=b&&w>=c&&w<=d);
const rubLine=(p,a,b,k)=>{const n=Math.max(1,Math.ceil(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]),Math.abs(b[2]-a[2]))));for(let i=0;i<=n;i++){const t=i/n;p(Math.round(a[0]+(b[0]-a[0])*t),Math.round(a[1]+(b[1]-a[1])*t),Math.round(a[2]+(b[2]-a[2])*t),k)}};
const rubOff=(p,U,Y,W)=>{const q=(u,y,w,b,m)=>p(u+U,y+Y,w+W,b,m);q.box=(a,b,c,d,e,f,k)=>p.box(a+U,b+Y,c+W,d+U,e+Y,f+W,k);q.disc=(u,y,w,r,k,i)=>p.disc(u+U,y+Y,w+W,r,k,i);q.chest=(u,y,w,f,l)=>p.chest(u+U,y+Y,w+W,f,l);return q};
/* 一棟有斜屋頂的翼樓：o 是 {W 牆,Q 石角,G 窗,R 屋頂,k 屋頂每升一格往內縮幾格,rh 屋頂最高幾格,fl 樓高,bay 窗距,dm 老虎窗間距,op 開口,y0} */
function rubWing(p,x0,x1,z0,z1,h,o){const{W,Q,G=KWARA,R,k=.55,rh=99,fl=4,bay=4,dm=8,y0=0,op}=o,L=rubRect(x0,x1,z0,z1);
  for(let y=y0;y<=h;y++)for(const[u,w,t,e]of L){if(op&&op(u,y,w)){p(u,y,w,AIR);continue}const v=rubMod(y-1,fl),c=rubMod(t,bay);let b=rubV(W,u,y,w);if(e===2||y<2||y===h||y===h-1&&c%2===0)b=Q;else if(y<h-1){if(v>=1&&v<=fl-2&&(c===1||c===2&&bay>3))b=G===LITW?G:hash(t,y/fl|0,x0+z0+e)<.07?LITW:G;else if(v===0&&c&&c<3)b=Q}p(u,y,w,b)}
  const a=(x1-x0)/2,d=(z1-z0)/2,m=Math.min(a,d);let i=0;for(;i<rh&&i*k<=m;i++){const s=Math.floor(i*k),q=Math.floor((i+1)*k);for(let u=x0+s;u<=x1-s;u++)for(let w=z0+s;w<=z1-s;w++){const n=Math.min(u-x0-s,x1-s-u,w-z0-s,z1-s-w);if(n<=Math.max(0,q-s-1))p(u,h+1+i,w,rubV(R,u,i,w))}}
  const s=Math.floor((i-1)*k);for(let u=x0+s;u<=x1-s;u++)for(let w=z0+s;w<=z1-s;w++)p(u,h+i,w,rubV(R,u,i,w));if(m-s<2)for(const[u,w]of rubRect(x0+s,x1-s,z0+s,z1-s))if((u+w)%2===0)p(u,h+i+1,w,BXPN+1);
  if(dm){const D=(u,w,ax,s)=>{for(let j=-1;j<=1;j++)for(let y=1;y<=4;y++)for(let q=0;q<3;q++){const U=ax?u-s*q:u+j,V=ax?w+j:w-s*q;p(U,h+y,V,q===0?(j||y===1?Q:G):y===4?rubV(R,U,y,V):j?W:AIR)}for(let q=0;q<3;q++){p(ax?u-s*q:u,h+5,ax?w:w-s*q,rubV(R,u,5,w));for(const j of[-1,1])p(ax?u-s*q:u+j,h+4,ax?w+j:w-s*q,rubV(R,u,4,w))}};
    for(let u=x0+4;u<=x1-4;u+=dm){D(u,z1,0,1);D(u,z0,0,-1)}for(let w=z0+4;w<=z1-4;w+=dm){D(x1,w,1,1);D(x0,w,1,-1)}}}
/* 圓塔加尖錐屋頂 */
function rubTur(p,U,W,r,h,rh,o){const E=rubEdge(-r-1,r+1,-r-1,r+1,(a,c)=>Math.hypot(a,c)<=r+.3);for(let y=o.y0||0;y<=h;y++)E.forEach(([a,c],i)=>{const g=Math.atan2(c,a)/6.2832*Math.round(r*1.6);p(U+a,y,W+c,y<2||y>=h-1?o.Q:rubMod(y-1,o.fl||4)>=1&&rubMod(y-1,o.fl||4)<=2&&rubMod(g,1)<.45?(o.G||KWARA):rubV(o.W,a,y,c))});
  for(let i=0;i<=rh;i++){const q=(r+1)*(1-i/rh);p.disc(U,h+1+i,W,q,(a,c)=>rubV(o.R,a,i,c),i<2?-1:q-2)}p.box(U,h+rh+1,W,U,h+rh+3,W,BXPN+1)}
/* 一般的現代高樓：樣式 [骨架,玻璃,直條間距,有沒有陽台] */
const RUBS=[[BXCO+2,TGLS,4,0],[BXCO+3,KWARA,2,0],[BXCO,TGLS,3,0],[GOLDL,GOLDL,6,0],[TERRA+2,KWARA,3,0],[BXCO+1,TGLS,5,1],[BXCO,KWARA,6,1],[NCWN,TGLS,8,0]];
function rubTow(p,x0,x1,z0,z1,h,s,cr=0){const[F,L,n,bal]=RUBS[s],E=rubRect(x0,x1,z0,z1);for(let y=1;y<=h;y++){const v=y%4;for(const[u,w,t,e]of E)p(u,y,w,y<5?(y===4?F:e===2||t%6===0?F:hash(t>>2,3,x0)<.4?LITW:TGLS):e===2||rubMod(t,n)===0||v===0||y>h-3?F:hash(t>>1,y>>2,x0+e)<.05?LITW:L);if(bal&&v===0&&y<h-6&&y>6)for(const[u,w,t]of rubRect(x0-1,x1+1,z0-1,z1+1))if(rubMod(t,10)>2){p(u,y,w,BXCO);p(u,y+1,w,BXPN)}}
  p.box(x0+1,h,z0+1,x1-1,h,z1-1,BXCO+2);const c=(x0+x1)>>1,d=(z0+z1)>>1;p.box(c-6,h+1,d-5,c+6,h+4,d+5,BXCO+1);if(cr)for(let y=5;y<=cr;y++)p(c,h+y,d,y%6<3?RWOOL:WOOL)}
const rubLeaf=(put,u,y,w,r,b)=>{for(let a=-r;a<=r;a++)for(let q=-r;q<=r;q++)for(let c=-r;c<=r;c++)if(a*a+q*q*1.4+c*c<r*r+1.2)put(u+a,y+q,w+c,b)};
const rubPine=(put,u,Y,w,th)=>{for(let y=1;y<=th;y++)put(u,Y+y,w,LOG,1);for(let y=3;y<=th+2;y++){const r=Math.max(0,(th+3-y)*.3)*(y&1?1:.7);for(let a=-3;a<=3;a++)for(let k=-3;k<=3;k++)if(Math.hypot(a,k)<=r+.2)put(u+a,Y+y,w+k,PINE)}};
const rubDm=(p,U,Y,W,r,h,k)=>{for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++){const d=Math.hypot(a,c);if(d>r+.3)continue;const f=e=>Math.round(h*Math.sqrt(Math.max(0,1-(e/(r+.4))**2))),y=f(d),z=f(d+1.3);for(let q=Math.min(y,z);q<=y;q++)p(U+a,Y+q,W+c,k(a,c,q))}};
const rubD4=[[1,0],[-1,0],[0,1],[0,-1]],rubFlt=(p,u,y,w,d,n,h,st,f)=>{const[a,c]=rubD4[d];for(let i=0;i<n;i++)for(let j=-h;j<=h;j++){const U=u+a*i+c*j,W=w+c*i+a*j;for(let q=1;q<=i;q++)p(U,y+q,W,f);p(U,y+1+i,W,st,d);for(let q=2;q<5;q++)p(U,y+i+q,W,AIR)}};
/* ---- 位置 ---- */
const RUBC=[520,0],RUBW=[-330,-430],RUBJ=[-330,440],RUBSI=[110,110],RUBN=[-700,-790],RUBA=[560,-760];
const RUBRD=[[190,200,-760,-70,ROAD],[190,440,-765,-755,SANDSTONE],[-196,-184,-790,-70,ROAD],[-660,-196,-796,-784,ROAD],[-156,-144,70,446,SANDSTONE],[-300,-156,436,446,SANDSTONE],[-196,-184,-70,-60,ROAD],[-260,-196,-486,-478,SANDSTONE]];
function rubRoad(L,u,w){for(const[a,b,c,d,k]of L)if(u>=a&&u<=b&&w>=c&&w<=d){if(k!==ROAD)return k;const e=b-a>d-c?Math.abs(w-(c+d)/2):Math.abs(u-(a+b)/2),q=Math.min(b-a,d-c)/2;return e>q-2?BXCO+1:e<.6&&rubMod(b-a>d-c?u:w,6)<3?ROADL+1:ROAD}return 0}
/* 地形：[離地面多高, 表面方塊, 種類（0 草地、1 鋪面、2 水、3 山坡）, 上面的半磚] */
function rubAt(u,w){const n=N.b.n2(u/40,w/40);
  // 潮汐湖和波多馬克河
  {const x=(u+365)/195,z=(w-262)/118,d=Math.hypot(x,z)+n*.05;if(d<1)return[-5,SAND,2];if(d<1.045)return[0,BXCO+1,1]}
  if(w>-250&&u<-650+n*14&&u>-840+n*10||w>640+n*10&&w<800&&u<300)return[-7,SAND,2];
  // 聖路易：拱門東邊是密西西比河，河岸是石板階梯；西雅圖：西邊是艾略特灣
  if(w<-380&&w>-1160&&u>670){if(u>704&&u<900+n*10)return[-7,SAND,2];if(u<=704)return[0,u>698?COBBLE:u>690?BXCO+1:GRASS,u>690?1:0]}
  if(w<-480&&u<-930+n*10)return[-7,SAND,2];
  // 國家廣場：中間的草地、兩邊的碎石步道和馬路
  if(u>-560&&u<448&&Math.abs(w)<=72){const c=Math.abs(w);if(c>62)return[0,u>-150||u<-520?(c>69?BXCO+1:c===66&&rubMod(u,6)<3?ROADL+1:ROAD):GRASS,c>62&&u>-150?1:0];if(c>=30&&c<=36||c>=46&&c<=50||rubMod(u,150)<7&&c<50)return[0,SANDSTONE,1];return[0,GRASS,c<30?1:0]}
  if(Math.abs(u-RUBSI[0])<74&&w>72&&w<150)return[0,rubMod(u,9)&&w<84&&Math.abs(u-RUBSI[0])>4?GRASS:SANDSTONE,1];
  // 白宮：南草坪、橢圓公園、北邊的賓夕法尼亞大道
  {const x=u-RUBW[0],z=w-RUBW[1];if(Math.abs(x)<132&&z>-92&&z<150){if(z<-78)return[0,Math.abs(z+85)<5?BXCO+2:BXCO+1,1];const d=Math.abs(Math.hypot(x/38,(z+42)/24)-1);if(z<-16&&z>-70&&d<.09)return[0,BXCO+1,1];const e=Math.abs(Math.hypot(x/70,(z-80)/52)-1);if(z>20&&e<.045)return[0,BXCO+1,1];return[0,GRASS,1]}
    const f=Math.hypot(x/118,(z-236)/70);if(f<1)return[0,GRASS,1];if(f<1.1)return[0,f>1.02&&f<1.08?ROAD:BXCO+1,1]}
  const rd=rubRoad(RUBRD,u,w);if(rd)return[0,rd,1];
  // 市區的街道（華盛頓北邊、聖路易西邊、西雅圖針塔周圍）
  if(u>-176&&u<440&&w<-196&&w>-352){const a=rubMod(u+176,88),b=rubMod(w+352,78);return[0,a<10||b<10?(a===5&&b>=10&&rubMod(w,6)<3?ROADL:b===5&&a>=10&&rubMod(u,6)<3?ROADL+1:ROAD):BXCO+1,1]}
  if(u>226&&u<446&&w<-590&&w>-930&&!(Math.abs(w+760)<42)){const a=rubMod(u-226,74),b=rubMod(w+930,68);return[0,a<10||b<10?ROAD:BXCO+1,1]}
  if(Math.abs(u-368)<76&&Math.abs(w+760)<=42)return[0,rubMod(u+w,6)?BXCO+1:SANDSTONE,1];
  {const x=u-RUBN[0],z=w-RUBN[1],d=Math.hypot(x,z);if(d<250&&u<-470){if(d<62)return[0,rubMod(Math.round(d),9)===0?BXCO+2:BXCO+1,1];if(d>120){const a=rubMod(x+250,80),b=rubMod(z+250,80);return[0,a<10||b<10?ROAD:BXCO+1,1]}if(rubMod(Math.atan2(z,x)/6.2832*8,1)<.06)return[0,SANDSTONE,1];return[0,GRASS,0]}}
  {const x=u-RUBA[0],z=w-RUBA[1];if(x>-118&&x<130&&Math.abs(z)<230){// 拱門公園：弧形的步道和兩個小水池
    for(const s of[-1,1]){const q=Math.hypot((x+40)/34,(z-s*132)/62);if(q<1)return[-3,BXCO+1,2];if(q<1.1)return[0,BXCO+1,1]}const k=Math.abs(x-44*Math.sin(z/70));if(k<5||Math.abs(z)<6||Math.hypot(x,z)<14)return[0,BXCO+1,1];return[0,GRASS,0]}}
  return[0,GRASS,0]}
const rubFill=(at,G)=>(u,w,set)=>{const[h,b,,sl]=at(u,w),Y=G+h;set(0,BEDROCK);for(let y=1;y<Y;y++)set(y,y>Y-3&&h>=0&&b===GRASS?DIRT:STONE);set(Y,b);for(let y=Y+1;y<G;y++)set(y,WATER);if(sl)set(Y+1,sl)},rubCol=rubFill(rubAt,RUBG);
const rubTree=(put,u,Y,w,th,r,b)=>{for(let y=1;y<=th;y++)put(u,Y+y,w,LOG,1);rubLeaf(put,u,Y+th+1,w,r,b)};
function rubTrees(u,w,put){const G=RUBG,c=Math.abs(w);
  if(u>-560&&u<440&&(c===41||c===56)){if(rubMod(u,11)===0&&rubMod(u,150)>12)rubTree(put,u,G,w,6,4,LEAVES);return}
  {const d=Math.hypot((u+365)/195,(w-262)/118);if(d>1.06&&d<1.17){if(Math.hypot(u-RUBJ[0],w-RUBJ[1])>66&&hash(u,5,w)<.012&&rubAt(u,w)[1]===GRASS)rubTree(put,u,G,w,3,3,PINKLEAF);return}}
  const q=hash(u,7,w);if(q>.0045)return;const[h,b,t]=rubAt(u,w);if(b!==GRASS||t===1||thmNear(rubT,u,w,6)||Math.abs(u-RUBW[0])<130&&w>-520&&w<-120&&Math.abs(u-RUBW[0])<100||Math.hypot(u-560,w+760)<30)return;const sea=u<-450&&w<-450;if(sea&&q<.003)rubPine(put,u,G+h,w,10+(hash(u,3,w)*8|0));else rubTree(put,u,G+h,w,4+(hash(u,3,w)*4|0),3+(q<.001?1:0),LEAVES)}
/* ---- 地標 ---- */
const rubRs=(u,y,w)=>{const q=hash(u,y,w);return q<.78?BRICK:q<.94?TERRA+2:TERRA},rubWh=(u,y,w)=>hash(u,y>>1,w)<.12?CALCITE:BXCO;
const RUBB={
  /* 國會大廈：長 229、圓頂 88 公尺，正面朝西。跟 usa1 的那一棟是同一套蓋法 */
  cap(p){const W=BXCO,K=CALCITE,G=BXCO+1,ST=BXST+10;for(let u=-62;u<=50;u++)for(let w=-122;w<=122;w++)if(Math.abs(w)<118||u>-40)p(u,0,w,u<-44||Math.abs(w)>116?G:SANDSTONE);
  // 一棟有壁柱和三角楣的側翼：中心 (U,Wc)，半寬 a、b，高 h
  const wing=(U,Wc,a,b,h)=>{for(const[u,w,t,e]of rubEdge(U-a,U+a,Wc-b,Wc+b,(u,w)=>Math.abs(u-U)<=a&&Math.abs(w-Wc)<=b))for(let y=1;y<=h;y++){const c=e===1?w-Wc:u-U,m=rubMod(c,4);p(u,y,w,y===h||y===h-3||y===6?W:y<6?(y%2?K:G):e!==2&&m===2&&(y>8&&y<13||y>15&&y<18)?KWARA:m===0?W:K)}for(let u=U-a;u<=U+a;u++)for(let w=Wc-b;w<=Wc+b;w++){p(u,h,w,G);p(u,6,w,(u+w)&1?CALCITE:SANDSTONE)}for(const[u,w]of rubEdge(U-a,U+a,Wc-b,Wc+b,(u,w)=>Math.abs(u-U)<=a&&Math.abs(w-Wc)<=b))p(u,h+1,w,BXWA+1)};
  wing(4,0,26,40,22);for(const s of[-1,1]){wing(0,s*48,14,10,19);wing(2,s*86,34,28,22)}
  // 門廊：兩排柱子和三角楣
  const por=(U,Wc,b,h)=>{for(let w=Wc-b;w<=Wc+b;w++){for(let k=0;k<=6;k++){p(U-k,6,w,W);for(let y=1;y<6;y++)if(k===6||Math.abs(w-Wc)===b)p(U-k,y,w,K);p(U-k,h-2,w,W);p(U-k,h-1,w,k===6&&rubMod(w,2)?G:W)}const t=Math.floor((b-Math.abs(w-Wc))*.42);for(let y=0;y<=t;y++)for(let k=0;k<=6;k++)if(k===6||y===t)p(U-k,h+y,w,k===6&&y<t&&hash(w,y,U)<.4?G:W)}for(let w=Wc-b;w<=Wc+b;w+=4)for(const k of[1,5]){p.box(U-k,7,w,U-k,h-3,w,W);for(const[a,c]of rubD4)p.box(U-k+a,7,w+c,U-k+a,h-3,w+c,K);p.box(U-k-1,7,w-1,U-k+1,7,w+1,W)}};
  por(-23,0,20,22);for(const s of[-86,86])por(-33,s,18,22);for(const[U,w,b]of[[-35,0,14],[-45,-86,12],[-45,86,12]])rubFlt(p,U,0,w,0,6,b,ST,K);
  // 圓頂：方形台、兩層柱廊、肋條圓頂、燈籠塔和自由雕像
  const B=22;for(let y=B;y<=30;y++)p.disc(4,y,0,21,(a,c)=>Math.hypot(a,c)>18.6||y===30||y===B?(y===30?W:G):AIR,y===B||y===30?13:18);const ring=(y0,y1,r,n,win)=>{for(let y=y0;y<=y1;y++)p.disc(4,y,0,r,(a,c)=>{const t=Math.floor(Math.atan2(c,a)/6.2832*n*3+n*3)%3;return y===y1||y===y0?W:t===0?W:win(y)?KWARA:K},r-1.4)};
  ring(31,44,15,24,y=>y>33&&y<41);for(let i=0;i<36;i++){const a=i/36*6.2832;p.box(Math.round(4+Math.cos(a)*18.6),31,Math.round(Math.sin(a)*18.6),Math.round(4+Math.cos(a)*18.6),42,Math.round(Math.sin(a)*18.6),W)}for(const y of[43,44])p.disc(4,y,0,19.6,W,14);p.disc(4,45,0,19.6,BXWA+1,18.6);ring(45,53,15,24,y=>y>47&&y<51);p.disc(4,54,0,16,W,12);
  for(let y=55;y<=72;y++){const r=15*Math.sqrt(Math.max(0,1-((y-55)/20.5)**2)),r1=15*Math.sqrt(Math.max(0,1-((y-54)/20.5)**2));p.disc(4,y,0,r,(a,c)=>{const t=rubMod(Math.atan2(c,a)/6.2832*24,1);return t<.34?W:(y===59||y===64)&&t>.55&&t<.8?KWARA:K},Math.min(r-1.5,r1-1.2))}p.disc(4,72,0,6,W);for(let y=73;y<=79;y++)p.disc(4,y,0,3,(a,c)=>Math.hypot(a,c)<1.8?LITW:(a+c)&1?W:GLASS,y===73?-1:1.2);p.disc(4,80,0,4,W);p.disc(4,81,0,2.4,W);p.disc(4,82,0,1.2,W);p.box(4,83,0,4,87,0,CU2);p(4,86,1,CU2);p(4,86,-1,CU2);p(4,88,0,CU2);
  // 圓形大廳：直徑 29、高 55；地板、壁畫、穹頂畫
  p.disc(4,22,0,14,AIR);for(let y=7;y<=54;y++)p.disc(4,y,0,15,(a,c)=>{const d=Math.hypot(a,c);if(d<=13.7)return AIR;const t=rubMod(Math.atan2(c,a)/6.2832*8,1);return y<14&&t>.25&&t<.75&&y>8?[TERRA+1,BXCO+12,CU3,SANDSTONE,BXWD+1][hash(a>>1,y>>1,c>>1)*5|0]:y===16||y===30||y===45?GOLDL:t<.08||t>.92?W:K},y>30?13:-1);p.disc(4,6,0,14,(a,c)=>{const d=Math.hypot(a,c);return d<2?BXCO+3:Math.floor(d/2.5)&1?SANDSTONE:CALCITE});p.disc(4,55,0,13,(a,c)=>hash(a>>1,55,c>>1)<.4?SANDSTONE:hash(a,5,c)<.5?BXCO+8:BXWD+1);for(let i=0;i<8;i++){const a=i/8*6.2832+.39;p(Math.round(4+Math.cos(a)*13),18,Math.round(Math.sin(a)*13),SEALAN);p(Math.round(4+Math.cos(a)*12),54,Math.round(Math.sin(a)*12),SEALAN)}
  for(let u=-24;u<=-8;u++)for(let w=-3;w<=3;w++)for(let y=7;y<=12;y++)p(u,y,w,Math.abs(w)===3||y===12?K:AIR);p(-16,12,0,GLOW);for(let w=-104;w<=104;w++){if(Math.abs(w)<12)continue;for(let u=1;u<=7;u++)for(let y=7;y<=12;y++)p(u,y,w,u===1||u===7||y===12?(rubMod(w,8)===0?W:K):AIR);if(rubMod(w,12)===0)p(4,12,w,GLOW)}
  // 南北兩翼的議場
  for(const s of[-1,1]){const Z=s*86;p.box(-12,7,Z-16,20,18,Z+16,AIR);for(let i=0;i<5;i++)for(let a=-14;a<=14;a++)for(let u=0;u<=19;u++){const d=Math.hypot(u-18,a);if(Math.abs(d-(7+i*2.4))<.8&&u<17)p(u,7+(i>>1),Z+a,s>0?BXWD+9:BXWD+17)}p.box(15,7,Z-3,18,8,Z+3,BXWD+9);p(18,9,Z,BXWD+9);for(const a of[-2,2]){p(19,10,Z+a,RWOOL);p(19,11,Z+a,BWOOL)}for(let a=-12;a<=12;a+=6)for(const u of[-8,0,8,16])p(u,19,Z+a,GLOW);p.box(-12,19,Z-16,20,19,Z+16,K);for(let a=-12;a<=12;a+=6)for(const u of[-8,0,8,16])p(u,19,Z+a,GLOW)}for(const s of[-1,1])p.box(1,7,s*70-1,7,11,s*70+1,AIR);
  p.chest(14,7,3,0,2);p.chest(-10,7,98,0,1);p.chest(-10,7,-98,0,1)},
  /* 白宮：北面朝向賓夕法尼亞大道 */
  wh(p){const W=BXCO,K=CALCITE,S=BXST+10;p.box(-28,0,-15,28,0,15,BXCO+1);p.box(-25,1,-13,25,2,13,K);
    for(let y=1;y<=18;y++)for(const[u,w,t,e]of rubRect(-25,25,-13,13)){const m=rubMod(e===1?w:u,5),win=e!==2&&(m===2||m===3);p(u,y,w,win&&(y>=4&&y<=7||y>=11&&y<=13)?(y===7||y===13?K:GLASS):win&&(y===8||y===14)?BXCO+1:y===9||y===16?K:y===18?((u+w)&1?BXWA+0:K):W)}
    p.box(-24,16,-12,24,16,12,BXCO+1);for(let y=17;y<=20;y++)for(const[u,w,t,e]of rubRect(-21,21,-9,9))p(u,y,w,e!==2&&y>17&&y<20&&rubMod(t,4)===2?KWARA:W);for(let i=0;i<3;i++)p.box(-21+i,20+(i>1?1:0),-9+i,21-i,20+(i>1?1:0),9-i,BXCO+2);for(const u of[-16,-6,6,16])p.box(u,21,-1,u+1,23,1,W);p.box(0,21,0,0,29,0,BXPN+1);for(let i=0;i<6;i++)for(let j=0;j<4;j++)p(1+i,29-j,0,i<3&&j<2?BWOOL:j%2?WOOL:RWOOL);
    // 北門廊
    p.box(-9,0,-24,9,2,-14,K);for(let i=0;i<2;i++)p.box(-9,1+i-1,-26+i,9,1+i-1,-26+i,K);for(let u=-8;u<=8;u++){p(u,1,-26,S,2);p(u,2,-25,S,2);p(u,1,-25,K)}for(const u of[-8,-3,3,8])for(const w of[-23,-18]){p.box(u,3,w,u,14,w,W);p(u-1,3,w,K);p(u+1,3,w,K);p(u-1,14,w,K);p(u+1,14,w,K)}p.box(-9,15,-24,9,16,-14,W);p.box(-9,17,-24,9,17,-14,BXCO+1);for(let u=-9;u<=9;u++)for(let y=17;y<=17+Math.floor((9-Math.abs(u))*.5);y++){p(u,y,-24,W);if(y===17+Math.floor((9-Math.abs(u))*.5))p.box(u,y,-23,u,y,-13,BXCO+1)}p.box(-1,3,-13,1,6,-13,AIR);p(0,14,-19,CHAIN);p(0,13,-19,CHAIN);p(0,12,-19,LANTERN);
    // 南面的弧形門廊和杜魯門陽台
    for(let y=1;y<=17;y++)for(let a=-9;a<=9;a++)for(let c=0;c<=9;c++){const d=Math.hypot(a,c);if(d>9.3)continue;if(y===2||y===10||y===16)p(a,y,13+c,y===16?BXCO+1:K);else if(y===1&&d>8)p(a,y,13+c,K);else if(y===11&&d>8.2)p(a,y,13+c,BXPN+1);else if(y===17&&d>8.2)p(a,y,13+c,BXWA)}for(let k=0;k<6;k++){const a=k*.628,U=Math.round(Math.cos(a)*8.4),V=13+Math.round(Math.sin(a)*8.4);p.box(U,3,V,U,15,V,W)}for(const s of[-1,1])for(let i=0;i<2;i++)p.box(Math.min(s*10,s*11),1,15+i,Math.max(s*10,s*11),1-i,18,K);
    // 國事樓層：入口大廳、十字廳、東廳、綠廳、藍廳、紅廳、國宴廳
    p.box(-24,3,-12,24,8,12,AIR);p.box(-24,9,-12,24,9,12,W);for(let u=-21;u<=21;u+=6)for(let w=-9;w<=9;w+=6)p(u,9,w,GLOW);const F=(a,b,c,d,k)=>p.box(a,2,b,c,2,d,k);for(let u=-10;u<=10;u++)for(let w=-12;w<=-1;w++)p(u,2,w,(u+w)&1?CALCITE:BXCO+1);const V=(a,b,c,d,k)=>p.box(a,3,b,c,8,d,k),D=(a,b,c,d)=>p.box(a,3,b,c,5,d,AIR);
    V(11,-12,11,12,W);V(-11,-12,-11,12,W);V(-10,1,10,1,W);V(-24,1,-12,1,W);F(12,-12,24,12,BXWD+1);for(let u=12;u<=24;u++)for(let w=-12;w<=12;w++)if((u+w)%4===0)p(u,2,w,BXWD+9);for(const w of[-8,0,8]){p(18,8,w,CHAIN);p.disc(18,7,w,1,GLOW)}for(const w of[-10,10]){p.box(23,3,w,23,3,w,GOLDL);p.box(23,5,w,23,6,w,GOLDL)}p.box(14,3,-10,16,3,-9,KWOOL);p(14,4,-10,KWOOL);
    F(-10,-2,10,0,BXCO+4);for(const u of[-6,-2,2,6]){p.box(u,3,-4,u,8,-4,W)}p.box(-10,7,-4,10,8,-4,W);for(const u of[-7,7]){p(u,8,-8,CHAIN);p(u,7,-8,GLOW)}p(0,8,-1,GLOW);
    V(-5,2,-5,12,W);V(5,2,5,12,W);F(-10,2,-6,12,BXCO+4);F(6,2,10,12,BXCO+7);F(-4,2,4,12,BXCO+9);for(let w=2;w<=12;w++){for(let y=4;y<=7;y++){p(-10,y,w,BXCO+4);p(-6,y,w,y>3?BXCO+4:W);p(10,y,w,BXCO+7);p(6,y,w,BXCO+7)}}for(let a=-4;a<=4;a++)for(let c=2;c<=12;c++)if(Math.hypot(a/4.7,(c-7)/5.8)>1)for(let y=3;y<=8;y++)p(a,y,c,y<8?BXCO+9:W);else if(Math.hypot(a/3,(c-7)/4)<1)p(a,2,c,Math.hypot(a,c-7)<1.5?GOLDL:BXCO+9);for(const[u,w]of[[-8,7],[8,7],[0,7]]){p(u,8,w,CHAIN);p(u,7,w,GLOW)}
    D(0,1,0,2);D(-1,1,1,1);D(-8,1,-7,1);D(7,1,8,1);D(11,-1,11,1);D(-11,-1,-11,1);D(-5,7,-5,8);D(5,7,5,8);D(-1,11,1,13);p.box(-8,3,10,-7,3,10,BXCO+4);p.box(7,3,10,8,3,10,BXCO+7);p.box(-3,3,6,-3,3,8,BXCO+9);p.box(3,3,6,3,3,8,BXCO+9);
    F(-24,2,-12,12,BXWD+9);F(-24,-12,-12,0,SBRICK);p.box(-20,3,5,-15,3,9,DTAB);for(const w of[4,10])for(let u=-20;u<=-15;u+=2)p(u,3,w,BXWD+2,w<7?2:3);D(-18,1,-17,1);p.box(-24,5,6,-24,7,8,BXCO+12);p(-24,6,7,SANDSTONE);p(-18,8,7,CHAIN);p.disc(-18,7,7,1,GLOW);for(let i=0;i<6;i++){for(let w=-9;w<=-7;w++){p(-13-i,3+i,w,S,1);for(let y=3;y<3+i;y++)p(-13-i,y,w,K)}}
    // 東西兩邊的柱廊和側翼
    for(const s of[-1,1]){for(let i=26;i<=52;i++){const u=s*i;for(let w=-3;w<=3;w++){p(u,0,w,K);p(u,5,w,BXCO+1);if(w===-3)for(let y=1;y<5;y++)p(u,y,w,rubMod(i,4)===2&&y>1&&y<4?GLASS:W);if(w===3&&i%4===0)for(let y=1;y<5;y++)p(u,y,w,W);if(w===3)p(u,6,w,BXWA)}if(i%8===0)p(u,4,0,GLOW)}}
    const wing=(a,b,c,d,h)=>{for(let y=1;y<=h;y++)for(const[u,w,t,e]of rubRect(a,b,c,d))p(u,y,w,e!==2&&(y%5===2||y%5===3)&&rubMod(t,4)<2?GLASS:y===h?K:W);p.box(a,h,c,b,h,d,BXCO+1);p.box(a,0,c,b,0,d,BXWD+9)};wing(-86,-52,-16,19,9);wing(52,78,-20,20,9);for(let i=0;i<4;i++)p.box(-84+i*3,10+i,-14+i*3,-54-i*3,10+i,17-i*3,BXCO+2);
    // 橢圓形辦公室：10.9×8.8 公尺，在西側翼的東南角
    for(let a=-5;a<=5;a++)for(let c=-6;c<=6;c++){const d=Math.hypot(a/5,c/6);if(d>1.06)continue;const e=Math.hypot(a/4.2,c/5.2)>1.02,u=-58+a,w=17+c;p(u,0,w,e?W:Math.hypot(a,c)<1.4?GOLDL:Math.hypot(a/3.4,c/4.4)<1?BXCO+9:BXWD+1);for(let y=1;y<=6;y++)p(u,y,w,e?(c>2&&y>1&&y<5&&Math.abs(a)%3!==2?GLASS:W):y===6?W:AIR);p(u,7,w,K)}p.box(-59,1,20,-57,1,20,BXWD+9);p(-58,1,21,BXWD+2,3);p(-60,1,21,LPOST);p(-60,2,21,BWOOL);p(-56,1,21,LPOST);p(-56,2,21,RWOOL);p.box(-60,1,14,-60,1,16,SANDSTONE);p.box(-56,1,14,-56,1,16,SANDSTONE);p(-58,6,17,GLOW);p.box(-58,1,10,-58,3,13,AIR);p.box(-57,1,1,-52,3,1,AIR);p.box(-52,1,0,-52,3,2,AIR);p.box(-26,1,-1,-25,2,1,AIR);p.box(-25,1,-1,-23,2,1,AIR);p.box(-25,3,-1,-25,5,1,AIR);p(-24,2,0,S,0);p(-25,1,0,S,0);p(-24,1,0,K);p(-24,2,-1,S,0);p(-24,2,1,S,0);for(const z of[-1,1]){p(-25,1,z,S,0);p(-24,1,z,K)}
    p.box(-85,1,-15,-53,8,18,AIR);p.box(-85,5,-15,-53,5,10,W);p.box(-63,1,11,-63,4,18,W);p.box(-62,1,10,-53,4,10,W);p.box(-58,1,10,-58,3,11,AIR);for(let a=-5;a<=5;a++)for(let c=-6;c<=6;c++){const d=Math.hypot(a/5,c/6),e=Math.hypot(a/4.2,c/5.2)>1.02;if(d<=1.06&&e)for(let y=1;y<=6;y++){const u=-58+a,w=17+c;if(a===0&&c<0&&y<4)p(u,y,w,AIR);else p(u,y,w,c>2&&y>1&&y<5&&Math.abs(a)%3!==2?GLASS:W)}}for(const[u,w]of[[-78,-8],[-66,-8],[-78,4],[-68,4],[-56,-6]]){p(u,4,w,GLOW);p.box(u-2,1,w,u+2,1,w,BXWD+9)}
    // 玫瑰園、欄杆、門口的燈
    for(let u=-50;u<=-30;u++)for(let w=8;w<=26;w++){const e=u===-50||u===-30||w===8||w===26;if(e&&u!==-40)p(u,1,w,BUSH_R);else if((u<-46||u>-34)&&w%3===0)p(u,1,w,FLOWER_R)}for(let u=-100;u<=100;u++){if(Math.abs(Math.abs(u)-32)>3)p(u,1,-76,u%8===0?W:BXPN+1);if(u%8===0&&Math.abs(Math.abs(u)-32)>3)p(u,2,-76,W)}p.disc(0,0,-45,7,BXCO+1);p.disc(0,1,-45,6,BXWA,5);p.disc(0,1,-45,5,WATER);p.box(0,1,-45,0,4,-45,WATER);p.disc(0,0,80,8,BXCO+1);p.disc(0,1,80,7,BXWA,6);p.disc(0,1,80,6,WATER);p.box(0,1,80,0,5,80,WATER);
    p.chest(22,3,11,0,1);p.chest(-61,1,19,1,2);p.chest(-23,3,-11,1,0)},
  /* 傑佛遜紀念堂：大廳地板比路面高 10 公尺，正面朝北對著潮汐湖 */
  jeff(p){const W=BXCO,K=CALCITE;for(let y=0;y<=9;y++){const r=y<4?33:y<7?29:26;p.disc(0,y,0,r,y===3||y===6||y===9?K:rubWh,y===3||y===6||y===9?(y===9?-1:r-5):r-1.4)}
    p.box(-15,0,-44,15,9,-20,K);for(let i=0;i<10;i++)for(let u=-15;u<=15;u++){for(let y=0;y<=i;y++)p(u,y,-54+i,K);p(u,i,-54+i,Math.abs(u)===15?W:BXST+10,2)}p.box(-15,9,-44,15,9,-20,K);
    const col=(U,V,y0,y1)=>{p.box(U,y0,V,U,y1,V,W);for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])for(let y=y0;y<=y1;y++)p(U+a,y,V+c,y%2?W:K);p.box(U-1,y0,V-1,U+1,y0,V+1,W);p.box(U-1,y1,V-1,U+1,y1,V+1,W)};
    for(let k=0;k<26;k++){const a=k/26*6.2832+.12,U=Math.round(Math.cos(a)*22),V=Math.round(Math.sin(a)*22);if(V<-16&&Math.abs(U)<12)continue;col(U,V,10,22)}
    for(const u of[-12,-8,-4,4,8,12]){col(u,-38,10,22)}for(const s of[-12,12])for(const w of[-32,-26])col(s,w,10,22);for(const u of[-6,6])col(u,-31,10,22);
    p.disc(0,23,0,24,W,13);p.disc(0,24,0,24,(a,c)=>rubMod(Math.atan2(c,a)*24,2)<1?K:BXCO+1,13);p.disc(0,25,0,25,W,13);p.disc(0,26,0,22,BXCO+1,13);p.box(-14,23,-40,14,25,-20,W);p.box(-14,24,-40,14,24,-40,K);for(let u=-14;u<=14;u++){const t=Math.floor((14-Math.abs(u))*.42);for(let y=0;y<=t;y++){p(u,26+y,-40,y===t||Math.abs(u)>8?W:hash(u,y,4)<.5?K:BXCO+1);if(y===t)p.box(u,26+y,-39,u,26+y,-16,W)}}
    // 圓形大廳：四面開口、刻著宣言的牆、淺圓頂
    for(let y=10;y<=28;y++)p.disc(0,y,0,16,(a,c)=>{const q=Math.min(Math.abs(a),Math.abs(c));if(y<21&&q<=4&&(y<17||Math.hypot(q,y-16)<=4.4))return AIR;return y>25?W:Math.hypot(a,c)<14.4&&y>12&&y<20&&y%2&&hash(a,y,c)<.75?BXCO+1:rubWh(a,y,c)},13.4);for(let y=10;y<=27;y++)p.disc(0,y,0,13,AIR);p.disc(0,9,0,13,(a,c)=>Math.hypot(a,c)<5?BXCO+1:rubMod(Math.round(Math.hypot(a,c)),4)===0?TERRA+1:K);
    rubDm(p,0,27,0,17,12,(a,c)=>hash(a,1,c)<.06?BXCO+1:W);p.disc(0,28,0,17,W,15);p.disc(0,39,0,3,W);for(let k=0;k<8;k++){const a=k*.785+.39;p(Math.round(Math.cos(a)*12),26,Math.round(Math.sin(a)*12),GLOW);p(Math.round(Math.cos(a)*12),9,Math.round(Math.sin(a)*12),GLOW);p(Math.round(Math.cos(a)*7),37,Math.round(Math.sin(a)*7),GLOW)}
    // 傑佛遜立像：台座 2 公尺、像高 6 公尺
    p.box(-2,10,-2,2,11,2,BXCO+3);const B=TERRA;p.box(-1,12,0,-1,14,0,B);p.box(1,12,0,1,14,0,B);p.box(-1,12,1,1,15,1,BASALT);p.box(-1,14,-1,1,16,0,B);p.box(-2,14,0,-2,16,0,B);p.box(2,14,0,2,16,0,B);p(1,15,-2,SANDSTONE);p(0,17,0,B);p(0,17,1,BASALT);
    p.chest(9,10,9,0,2);p.chest(-10,10,-42,5,0)},
  /* 史密森尼城堡：紅色砂岩、九座高矮不同的塔。北面朝國家廣場 */
  castle(p){const o={W:rubRs,Q:TERRA+2,G:KWARA,R:BXCO+2,k:.9,fl:7,bay:5,dm:0},w=(a,b,c,d,h,e)=>rubWing(p,a,b,c,d,h,Object.assign({},o,e)),cr=(a,b,c,d,y)=>{for(const[u,v,t]of rubRect(a,b,c,d))if(t%2===0)p(u,y,v,TERRA+2)};
    p.box(-70,0,-26,70,0,26,BXCO+1);w(-31,31,-9,9,18,{op:(u,y,v)=>Math.abs(v)===9&&Math.abs(u)<=2&&y>0&&y<6});w(-52,-31,-5,6,11,{k:1.4});w(31,46,-6,7,12,{k:1.4});w(-68,-52,-14,13,14,{k:.8});w(46,68,-17,18,16,{k:1});rubTur(p,-60,-15,4,10,8,o);
    const tw=(a,b,c,d,h,rf)=>{for(let y=0;y<=h;y++)for(const[u,v,t,e]of rubRect(a,b,c,d)){const m=Math.abs(t-(e?(c+d)>>1:(a+b)>>1));p(u,y,v,e===2||y%10===0||y===h?TERRA+2:y>h-8&&y<h-2&&m<2?(y===h-3&&m?TERRA+2:AIR):y%10>4&&y%10<8&&m<1?KWARA:rubRs(u,y,v))}p.box(a,h-8,c,b,h-8,d,TERRA+2);p.box(a,h,c,b,h,d,TERRA+2);if(rf)for(let i=0;i*2<b-a;i++)p.box(a+i,h+1+i*2,c+i,b-i,h+2+i*2,d-i,BXCO+2);else cr(a,b,c,d,h+1)};
    tw(-8,-2,-20,-12,43,0);tw(3,8,-19,-13,32,1);tw(-5,6,9,20,28,0);tw(24,29,9,14,35,0);tw(-31,-27,-13,-9,24,1);tw(27,31,-13,-9,24,1);tw(-20,-15,8,12,22,0);tw(40,44,8,13,18,1);
    for(let y=0;y<=36;y++)p.disc(-29,y,12,3,(a,c)=>y>27&&y<34&&(a*c)===0?AIR:y%9===0?TERRA+2:rubRs(a,y,c),1.8);for(let i=0;i<8;i++)p.disc(-29,37+i,12,3-i*.4,BXCO+2);cr(-31,31,-9,9,19);
    // 正門、大廳：兩排柱子
    p.box(-7,0,-26,7,0,-9,SANDSTONE);p.box(-2,1,-20,1,6,-9,AIR);p.box(-9,0,-24,8,8,-21,AIR);for(const u of[-9,-4,3,8])p.box(u,1,-24,u,7,-24,rubRs(1,u,1));p.box(-9,8,-24,8,9,-20,TERRA+2);p.box(-9,0,-24,8,0,-9,SANDSTONE);p.box(-2,1,-20,1,5,-20,AIR);p.box(-30,0,-8,30,0,8,TERRA+1);for(let u=-30;u<=30;u++)for(let v=-8;v<=8;v++){if((u+v)&1)p(u,0,v,CALCITE);p(u,14,v,BXCO)}for(let u=-26;u<=26;u+=6)for(const s of[-4,4]){p.box(u,1,s,u,13,s,CALCITE);p.box(u-1,13,s,u+1,13,s,CALCITE)}for(let u=-23;u<=25;u+=8)p(u,13,0,GLOW);p.box(-2,1,9,2,5,20,AIR);p.box(-2,1,-9,1,5,-8,AIR);
    for(let u=-24;u<=24;u+=12){p.box(u,1,-7,u+2,1,-7,BXWD+9);p.box(u,2,-7,u+2,2,-7,GLASS)}p.box(-5,1,-16,-5,43,-16,GLIFT);p.box(-7,1,-19,-3,42,-13,AIR);p.box(-7,35,-19,-3,35,-13,TERRA+2);p.box(-5,1,-16,-5,43,-16,GLIFT);p.box(-7,0,-19,-3,0,-13,SANDSTONE);p.box(-2,1,-17,-2,4,-14,AIR);p(-7,8,-13,GLOW);p.chest(-7,36,-19,5,2);p.chest(20,1,-6,1,0);p(-3,41,-13,GLOW);
    // 海伊花園的旋轉木馬
    const cu=-46,cv=-22;p.disc(cu,0,cv,6,BXWD+9);p.box(cu,1,cv,cu,5,cv,GOLDL);for(let i=0;i<4;i++)p.disc(cu,5+i,cv,6-i*1.8,(a,c)=>rubMod(Math.atan2(c,a)/6.2832*12,2)<1?BXCO+4:BXCO);for(let k=0;k<8;k++){const a=k*.785,U=cu+Math.round(Math.cos(a)*5),V=cv+Math.round(Math.sin(a)*5);p.box(U,1,V,U,4,V,BXPN+1);p(U,2,V,[BXCO,BXCO+12,BXCO+6,BXCO+8][k%4])}},
  /* 太空針塔：三對彎曲的腳、飛碟形的頂樓 */
  needle(p){const W=BXCO,rr=y=>y<113?4.6+13.4*Math.pow(1-y/113,1.7):4.6+7*Math.pow((y-113)/38,1.5);for(let y=0;y<=151;y++){const r=rr(y);for(let k=0;k<3;k++){const A=k*2.0944+.5236,g=Math.max(1.6,r*.23);for(const s of[-1,1]){const U=Math.cos(A)*r-Math.sin(A)*s*g,V=Math.sin(A)*r+Math.cos(A)*s*g;for(let a=0;a<2;a++)for(let c=0;c<2;c++)p(Math.floor(U)+a,y,Math.floor(V)+c,W)}if(y%14===0)rubLine(p,[Math.cos(A)*r-Math.sin(A)*g,y,Math.sin(A)*r+Math.cos(A)*g],[Math.cos(A)*r+Math.sin(A)*g,y,Math.sin(A)*r-Math.cos(A)*g],W)}p.disc(0,y,0,3,(a,c)=>y%14===0?W:a===0||c===0?BXCO+2:BXCO+1,1.7)}
    const D=(y,r,k,i)=>p.disc(0,y,0,r,k,i);D(30,14,W,3);D(31,14,BXPN+1,13);for(let y=1;y<=7;y++)D(y,17,(a,c)=>y===7||rubMod(Math.atan2(c,a)/6.2832*30,1)<.16?W:TGLS,16);D(8,18,BXCO+1);D(0,20,BXCO+1);
    for(let i=0;i<5;i++)D(146+i,6+i*2.2,W,5+i*2.2);D(151,17,W);D(151,14,TERRA+2);for(let y=152;y<=154;y++)D(y,17,(a,c)=>rubMod(Math.atan2(c,a)/6.2832*48,1)<.14||y===154&&0?W:GLASS,16);D(155,19,BXCO+1);D(156,21,(a,c)=>rubMod(Math.atan2(c,a)/6.2832*48,1)<.5?W:BXCO+1,14);D(156,14,BXCO+1);D(157,20,W,18);D(158,19,BXCO+2);for(let y=159;y<=161;y++)D(y,19,GLASS,18);for(let y=159;y<=162;y++)D(y,12,(a,c)=>rubMod(Math.atan2(c,a)/6.2832*24,1)<.2||y===162?W:TGLS,11);
    for(let i=0;i<5;i++)D(163+i,14-i*2.6,i===0?BXCO+5:W);for(let y=168;y<=184;y++)D(y,y<173?1.4:0,W);p(0,184,0,NEOB);for(let k=0;k<12;k++){const a=k*.5236;p(Math.round(Math.cos(a)*15),157,Math.round(Math.sin(a)*15),GLOW);p(Math.round(Math.cos(a)*13),154,Math.round(Math.sin(a)*13),DTAB)}
    for(let y=1;y<=7;y++){p.box(-2,1,-18,2,4,-15,AIR);p.box(0,1,-4,0,3,-2,AIR)}p.box(-1,1,-4,1,4,-2,AIR);p.box(0,1,0,0,159,0,GLIFT);for(const y of[151,158]){D(y,3,BXCO+1);p(0,y,0,GLIFT);for(let q=1;q<=3;q++){D(y+q,3,AIR);p(0,y+q,0,q===1?GLIFT:AIR)}}for(let y=159;y<=161;y++){p.box(-1,y,-13,1,y,-3,AIR);p.box(-1,y,3,1,y,13,AIR)}p(4,161,4,GLOW);p(-4,161,-4,GLOW);p(0,157,0,GLIFT);p.box(0,152,0,0,158,0,GLIFT);for(const u of[-10,10])p(u,6,0,GLOW);p.chest(6,159,0,1,2);p.chest(8,152,8,0,1);p.chest(-9,1,-8,1,0)},
  /* 聖路易拱門：不鏽鋼的懸鏈線，截面是三角形。兩隻腳在南北，東邊是河 */
  arch(p){const ft=.3048,C=.0100333,f=x=>(693.8597-68.7672*Math.cosh(C*x))*ft,X=299.2239,st=5;let L=0,pr=null;const P=[];for(let x=-X;x<=X;x+=.8){const y=f(x);P.push([x*ft,y])}for(const[z,y]of P){const t=clamp(1-y/190.5,0,1),sd=(17+(54-17)*Math.pow(t,1))*ft,sl=-68.7672*C*Math.sinh(C*z/ft),l=Math.hypot(1,sl),nz=-sl/l,ny=1/l,h=sd*.866;// 頂點朝內，平的一面朝外
      for(let i=0;i<=h;i+=.6){const q=-h*2/3+i,wd=sd/2*(i/h),full=i>h-.7;for(let a=-wd;a<=wd+.01;a+=full?.6:Math.max(.6,wd*2)){p(Math.round(a),Math.round(y+ny*q),Math.round(z+nz*q),rubMod(Math.floor(y/3.6),2)?IRONBLK:BXCO+1)}if(!full){p(Math.round(wd),Math.round(y+ny*q),Math.round(z+nz*q),rubMod(Math.floor(y/3.6),2)?IRONBLK:BXCO+1)}}}
    // 頂端的觀景室：左右各一排小窗
    for(let w=-10;w<=10;w++){const e=Math.abs(w)>9;for(let u=-3;u<=3;u++)for(let y=187;y<=192;y++){const s=Math.abs(u)===3||y===187||y===192||e;p(u,y,w,s?(Math.abs(u)===3&&y>=189&&y<=190&&rubMod(w,3)!==0&&!e?GLASS:y===187?BXCO+2:IRONBLK):AIR)}}p.box(-2,187,-9,2,187,9,BXCO+2);for(const w of[-6,6])p(0,191,w,GLOW);
    // 地下博物館和直達頂端的光柱
    p.box(-15,-8,-13,15,-1,13,BXCO+1);p.box(-14,-7,-12,14,-2,12,AIR);for(let u=-14;u<=14;u++)for(let w=-12;w<=12;w++)p(u,-8,w,(u>>1)+(w>>1)&1?CALCITE:BXCO+2);p.disc(0,0,0,3,BXCO+1);p.disc(0,1,0,3,BXWA+1,2);p.box(0,1,-3,0,1,3,AIR);p.box(0,-7,0,0,188,0,GLIFT);p.box(-10,-7,-10,-10,-5,10,BXWD+9);p.box(10,-7,-6,10,-7,6,BXWD+9);for(let i=0;i<=8;i++){p(12,-7+Math.round(5*(1-((i-4)/4)**2)),i-4,IRONBLK)}for(const[u,w]of[[-7,-7],[7,-7],[-7,7],[7,7]])p(u,-2,w,GLOW);p.chest(2,188,8,4,2);p.chest(-12,-7,0,1,1);p.chest(6,1,20,1,0)}
};
/* ---- 不蓋章的大建築 ---- */
function rubDC(p){const M=(a,b,c,d,h,dm)=>{for(let y=1;y<=h;y++)for(const[u,w,t,e]of rubRect(a,b,c,d)){const m=rubMod(t,6);p(u,y,w,y===h||y===h-3||y===5?BXCO:y<5?BXCO+1:e!==2&&(m===2||m===3)&&(y>7&&y<h-5)?(y===((h+5)>>1)?CALCITE:KWARA):m===0||m===5?BXCO:CALCITE)}p.box(a,h,c,b,h,d,BXCO+1);const x=(a+b)>>1,z=(c+d)>>1,s=z>0?-1:1,f=s<0?c:d;for(let u=-14;u<=14;u++){for(let k=0;k<=6;k++){p(x+u,h-1,f+s*k,BXCO);p(x+u,h,f+s*k,BXCO);p(x+u,1,f+s*k,CALCITE)}const t=Math.floor((14-Math.abs(u))*.42);for(let y=1;y<=t+1;y++)p(x+u,h+y,f+s*6,y>t?BXCO:CALCITE);p.box(x+u,h+t+1,Math.min(f,f+s*6),x+u,h+t+1,Math.max(f,f+s*6),BXCO+1)}for(let u=-13;u<=13;u+=4)p.box(x+u,2,f+s*5,x+u+1,h-2,f+s*5,BXCO);if(dm){for(let y=h;y<h+8;y++)p.disc(x,y,z,15,(q,r)=>rubMod(Math.atan2(r,q)*8,2)<.7?BXCO:CALCITE,13.6);rubDm(p,x,h+8,z,15,12,()=>dm)}};
  // 博物館的大小是示意
  M(216,414,-150,-84,24,CU2);M(-70,96,-150,-84,22,CU3);M(216,300,84,134,20,0);M(322,414,84,134,24,0);M(-100,6,84,132,20,0);
  const T=[BXWD+1,BXCO+1,CALCITE,SANDSTONE,SANDSTONE,BRICK];for(let u=-166;u<430;u+=88)for(const w of[-342,-264])for(let i=0;i<2;i++){const v=hash(u,i,w),a=u+i*39,h=20+(v*4|0)*4;if(a+36>184&&a<206)continue;rubWing(p,a,a+36-(v*5|0),w,w+66,h,{W:T[v*97%6|0],Q:BXCO+1,G:v<.4?TGLS:KWARA,R:BXCO+2,k:99,fl:4,bay:4,dm:0});p.box(a+8,h+1,w+10,a+16,h+4,w+22,BXCO+1)}
  for(let i=0;i<26;i++){const x=-140+i*21,s=i&1?-65:67;if(Math.abs(x-195)<10)continue;const c=[RWOOL,BXCO,BXCO+3,BXCO+6,BXCO+9][i%5];p.box(x-2,1,s,x+2,1,s+1,c);p.box(x-1,2,s,x+1,2,s+1,SGLASS+4)}
  for(let u=-140;u<440;u+=30)for(const w of[-52,52]){p.box(u,1,w,u,4,w,LPOST);p(u,5,w,LHEAD);p.box(u+8,1,w,u+10,1,w,BXWD+9)}}
function rubSTL(p){// 舊法院：綠色圓頂 58 公尺高，正對著拱門
  const X=-192,o={W:BXCO,Q:BXCO+1,G:KWARA,R:CU2,k:2.2,fl:6,bay:5,dm:0};rubWing(p,X-12,X+12,-38,38,15,o);rubWing(p,X-38,X+38,-12,12,15,o);for(const s of[-1,1]){p.box(X+s*40,1,-9,X+s*41,1,9,CALCITE);for(let w=-8;w<=8;w+=4)p.box(X+s*41,1,w,X+s*41,13,w,BXCO);p.box(Math.min(X+s*38,X+s*42),14,-10,Math.max(X+s*38,X+s*42),15,10,BXCO);for(let w=-10;w<=10;w++)p.box(X+s*42,16,w,X+s*42,16+Math.floor((10-Math.abs(w))*.4),w,BXCO)}
  for(let y=16;y<=38;y++)p.disc(X,y,0,y<26?12:10,(a,c)=>{const t=rubMod(Math.atan2(c,a)/6.2832*16,1);return y===26||y===38||t<.25?BXCO:y%11>3&&y%11<9?KWARA:CALCITE},y<26?10.6:8.6);p.disc(X,26,0,12,BXCO,8);rubDm(p,X,38,0,10,11,()=>CU3);for(let y=49;y<=54;y++)p.disc(X,y,0,2,(a,c)=>(a+c)&1?BXCO:GLASS,1);rubDm(p,X,54,0,2,2,()=>CU3);p.box(X,56,0,X,58,0,BXPN+1);
  for(const[a,b,c,d,h,s]of[[-322,-290,-160,-128,180,1],[-250,-218,-164,-126,146,0],[-176,-140,-160,-122,120,3],[-322,-286,-92,-56,110,4],[-250,-214,-92,-58,98,2],[-322,-288,50,88,150,2],[-250,-216,52,90,178,0],[-176,-142,54,88,90,5],[-322,-286,118,156,130,1],[-250,-216,120,154,86,4]])rubTow(p,a,b,c,d,h,s);
  // 密西西比河上的明輪船
  {const U=172,V=40;for(let w=-30;w<=30;w++){const h=w<-22?Math.round((w+30)*.7):6;for(let a=-h;a<=h;a++){p(U+a,0,V+w,BXCO+4);p(U+a,1,V+w,BXWD+9);if(w>-20&&w<24)for(let f=1;f<=3;f++)if(Math.abs(a)<=h-f){p(U+a,f*3+1,V+w,BXCO);if(Math.abs(a)===h-f)for(let y=f*3-1;y<f*3+1;y++)p(U+a,y,V+w,w%3?BXCO:GLASS)}if(Math.abs(a)===h)p(U+a,2,V+w,BXPN+1)}}for(const a of[-2,2])p.box(U+a,11,V-12,U+a,20,V-12,BXCO+3);for(let k=0;k<40;k++){const a=k*.157;p.box(U-4,2+Math.round(Math.sin(a)*4),V+33+Math.round(Math.cos(a)*4),U+4,2+Math.round(Math.sin(a)*4),V+33+Math.round(Math.cos(a)*4),BXCO+4)}}}
function rubSEA(p){for(const[a,b,c,d,h,s]of[[-120,-96,60,90,70,2],[-110,-78,140,172,150,1],[-30,2,140,176,190,0],[50,84,140,174,230-60,7],[132,166,140,176,140,4],[134,164,62,94,90,5],[134,166,-20,12,64,6],[-116,-84,-178,-146,40,5],[-30,-2,-178,-146,46,2],[52,82,-178,-146,52,6],[134,164,-98,-68,58,5]])rubTow(p,a,b,c,d,h,s);
  // 單軌電車
  for(let w=40;w<=200;w++){for(const s of[-2,2])p(24+s,8,w,BXCO+1);if(w%20===0){p.box(24,1,w,24,7,w,BXCO+1);p.box(21,7,w,27,7,w,BXCO+1)}}for(let w=80;w<=116;w++)for(let u=20;u<=23;u++)for(let y=9;y<=12;y++)p(u,y,w,y===9||y===12?BXCO+4:y===11||w%6===0?BXCO:KWARA);
  // 奇胡利玻璃花園、國際噴泉
  p.box(-70,0,-20,-34,0,20,BXCO+1);for(let u=-68;u<=-46;u++)for(let w=-14;w<=14;w++){const h=Math.round(10*Math.sqrt(Math.max(0,1-(w/14.5)**2)));if(h>0){p(u,h,w,u%4===0||w%5===0?BXCO:GLASS)}}for(let i=0;i<26;i++){const u=-66+(i*7%19),w=-7+(i*5%15);p(u,7+(i%2),w,[SGLASS,SGLASS+1,BXCO+5][i%3])}for(const[u,w,k]of[[-40,-10,BXCO+4],[-38,8,BXCO+6],[-42,14,BXCO+10],[-36,-2,BXCO+9]]){p.box(u,1,w,u,5,w,k);for(let a=0;a<6;a++)p(u+Math.round(Math.cos(a*1.05)*1.6),3+(a%3),w+Math.round(Math.sin(a*1.05)*1.6),k)}
  p.disc(-20,0,-84,24,BXCO+1);p.disc(-20,1,-84,7,(a,c)=>IRONBLK,-1);rubDm(p,-20,1,-84,7,4,()=>IRONBLK);for(let k=0;k<12;k++){const a=k*.5236;for(let i=0;i<9;i++)p(-20+Math.round(Math.cos(a)*(7+i)),Math.round(4+i*1.6-i*i*.2),-84+Math.round(Math.sin(a)*(7+i)),WATER)}}
const RUBX=[{k:'_dc',u:130,w:-110,r:0,nf:1,br:350,lod:4,build:p=>rubDC(rubOff(p,-130,0,110))},{k:'_stl',u:RUBA[0]-70,w:RUBA[1],r:0,nf:1,br:290,lod:4,build:p=>rubSTL(rubOff(p,70,0,0))},{k:'_sea',u:RUBN[0],w:RUBN[1],r:0,nf:1,br:240,lod:4,build:rubSEA}];
const rubExtra=(T,X)=>{for(const m of X){m.T=T;m.done=0;T.all.unshift(m)}T.rubx=X};
{const f=fvTick;let D=null;fvTick=function(){f();const T=fvT;if(T&&T.rubx&&T.fvD!==D){D=T.fvD;for(const m of T.rubx)fvJ.push([-1,()=>fvMark(T,m)]);for(const m of T.marks)if(m.pre)fvJ.push([-1,()=>fvMark(T,m)]);for(const m of[...T.all].reverse())if(m.build)fvJ.push([-1,()=>{if(!m.done)thmBuild(T,m)}])}}}// 先全部蓋好再取樣，遠景才不會缺一半；pre 的地標最先取樣，才會用自己的細緻度
const rubLoot=()=>[[EMERALD,3,8,.6],[GINGOT,2,6,.5],[IINGOT,3,7,.5],[BREAD,2,4,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]];
const rubT=thmAdd({k:'washington1',real:1,H:224,n:'真實比例・華盛頓與地標',sn:'首都散步手冊',d:'國會大廈、白宮、192 公尺的聖路易拱門、太空針塔，全部 1:1',in:'國家廣場的盡頭就是國會大廈的圓頂',R:1250,G:RUBG,sp:[250,0,-1.57,.08],fr:[244,8],fb:BXCO+9,pad:5,col:rubCol,trees:rubTrees,
 marks:[{k:'cap',n:'國會大廈',h:'國家廣場的東邊，長 229 公尺，圓頂高 88 公尺',u:RUBC[0],w:RUBC[1],r:128,br:132,nf:1,lod:2,a:[-60,0]},{k:'wh',n:'白宮',h:'正門朝北，裡面有幾個房間和橢圓形辦公室',u:RUBW[0],w:RUBW[1],r:100,br:112,nf:1,lod:2,a:[0,-32]},{k:'jeff',n:'傑佛遜紀念堂',h:'潮汐湖的南邊，圓頂高 39 公尺',u:RUBJ[0],w:RUBJ[1],r:50,br:62,nf:1,lod:2,a:[20,-52]},{k:'castle',n:'史密森尼城堡',h:'國家廣場的南邊，紅色砂岩，高塔 44 公尺',u:RUBSI[0],w:RUBSI[1],r:70,br:80,nf:1,lod:2,pre:1,a:[0,-34]},{k:'needle',n:'西雅圖太空針塔',h:'西北邊，高 184 公尺，搭光柱到 159 公尺的觀景台',u:RUBN[0],w:RUBN[1],r:36,br:42,nf:1,lod:2,pre:1,a:[0,-26]},{k:'arch',n:'聖路易拱門',h:'東北邊的河岸，高 192 公尺、寬 192 公尺，中間的光柱通到頂端',u:RUBA[0],w:RUBA[1],r:104,br:110,nf:1,lod:2,pre:1,a:[-24,0]}],
 zone:(u,w)=>u<-430&&w<-480?'西雅圖':u>220&&w<-440?'聖路易':w>120&&u<-140?'潮汐湖':Math.abs(w)<75&&u>-560&&u<460?'國家廣場':'華盛頓',loot:rubLoot,
 onStamp(n,N){if(n===N)achieve('rubdc')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#90b8e8',0,0,120,72);R('#f0d8d8',0,34,120,16);g.strokeStyle='#d0d4dc';g.lineWidth=3;g.beginPath();g.moveTo(74,56);g.quadraticCurveTo(80,-26,106,56);g.stroke();R('#f4f4f0',14,42,56,14);R('#f4f4f0',34,30,16,14);g.fillStyle='#f4f4f0';g.beginPath();g.arc(42,31,8,Math.PI,0);g.fill();R('#f4f4f0',41,16,2,8);for(let i=0;i<9;i++)R('#90a0b8',17+i*6,46,2,7);R('#4a9048',0,56,120,16);R('#70b0e0',20,60,80,6);for(let i=0;i<8;i++)R('#f0a0c0',i*16+2,54,8,6);R('#e8e8e8',112,26,2,30);R('#e8e8e8',107,24,12,3)}});
rubExtra(rubT,RUBX);for(const m of rubT.marks)if(RUBB[m.k])m.build=RUBB[m.k];
ACHV.push(['rubdc','從首都到兩岸','在真實比例的華盛頓與地標走遍每個景點']);
/* ======== 大西部 ========
   大峽谷 南緣到科羅拉多河 1,370 以上／只做最上面 290 公尺的岩層，瞭望塔 21／21　胡佛水壩 高 221（河面以上 179）、頂長 379、頂寬 13.7／179、379、14
   拉什莫爾山 頭像高 18／18　西米頓岩山 比谷地高 261／261　好萊塢標誌 字高 13.7、總長 107／14、107　聖塔莫尼卡碼頭 長約 490、摩天輪直徑 26／490、26 */
const RUBD=[790,-60],RUBMR=[-640,-760],RUBMT=[260,-900],RUBH=[-420,-60],RUBP=[-760,190],RUBGC=[-60,780],RUBCR=290,RUBDH=179,RUBLK=126;
const rubSg=(x,a,b)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
/* 大峽谷的階梯：d 是離崖邊多遠（往外為正），回傳高度 */
const RUBPF=[[0,290],[5,268],[16,262],[20,232],[34,222],[39,196],[96,142],[101,48],[190,14],[245,0]];
function rubPf(d,L){if(d<=L[0][0])return L[0][1];for(let i=1;i<L.length;i++)if(d<L[i][0]){const[a,h]=L[i-1],[b,k]=L[i];return h+(k-h)*(d-a)/(b-a)}return 0}
const rubCrk=(y,u,w)=>{const j=y+Math.round(N.b.n2(u/60,w/60)*5),q=hash(u>>1,y,w>>1);return j>268?(q<.16?TERRA+1:SANDSTONE):j>222?(rubMod(j,9)<2?DSTONE:SANDSTONE):j>196?(rubMod(j,6)<2?SANDSTONE:TERRA):j>142?(q<.15?TERRA:SANDSTONE):j>52?(rubMod(j,17)<2?SANDSTONE:q<.12?TERRA+1:CALCITE):rubMod(j,8)<2?TERRA+2:RSAND};
/* 步道：在一條往南切進台地的沖溝裡來回折返，十二段，每段降二十幾公尺 */
const RUBTR=[];for(let i=0;i<=13;i++)RUBTR.push([(i===0?-60:i===13?-60:i&1?-8:-112),i===0?838:i===13?384:812-(i-1)*34.6]);let rubTL=0;const RUBTS=RUBTR.map((p,i)=>i?(rubTL+=Math.hypot(p[0]-RUBTR[i-1][0],p[1]-RUBTR[i-1][1])):0);
function rubTrail(u,w){if(u<-118||u>-2||w<380||w>842)return null;let b=9,h=0;for(let i=1;i<RUBTR.length;i++){const[a,c]=RUBTR[i-1],[e,f]=RUBTR[i],L=Math.hypot(e-a,f-c),t=clamp(((u-a)*(e-a)+(w-c)*(f-c))/(L*L),0,1),d=Math.hypot(u-a-t*(e-a),w-c-t*(f-c));if(d<b){b=d;h=RUBCR*(1-(RUBTS[i-1]+t*L)/rubTL)}}return b<2.6?h:null}
/* 台地邊緣的距離：正的是谷裡 */
function rubRim(u,w){const n=N.b.n2(u/85,w/85)*46+N.b.n2(u/26,w/26)*11,e=Math.max(705+n-w,Math.abs(u+60)-520+n*.7,Math.hypot(u,w)-1215+n*.4);
  // 谷裡的孤山，跟台地是同一套岩層
  const b=Math.min(Math.hypot((u-250)/1.5,w-420)-34+n*.4,Math.hypot((u+330)/1.3,w-452)-24+n*.35);return[e,b]}
function rubWAt(u,w){const G=RUBG,n1=N.b.n2(u/34,w/34);
  // 太平洋和沙灘
  if(u<-700&&w>-330&&w<760){const s=-790+N.b.n2(3,w/90)*12,x=u-s;if(x<0)return[Math.max(-7,-1-Math.floor(-x/9)),SAND,2];if(x<74)return[0,SAND,4];if(x<84)return[0,BXCO+1,1];if(x<98)return[0,Math.abs(x-91)<.6&&rubMod(w,6)<3?ROADL:ROAD,1]}
  // 胡佛水壩：黑峽谷的岩壁、下游的河、上游的米德湖
  {const x=u-RUBD[0],z=w-RUBD[1];if(Math.abs(x)<400&&z>-460&&z<560){const n=N.b.n2(u/45,w/45),m=N.b.n2(u/17,w/17),out=Math.max(Math.hypot(x/370,(z<0?z/440:z/470)))-1,cw=Math.abs(x)-55-(z>0?n*9*rubSg(z,170,260):0)-(z>300?(z-300)*.5:0);
      const bn=Math.abs(x)>=142&&Math.abs(x)<196&&z>70&&z<140;if(bn&&Math.abs(z-108)>8)return[RUBDH,BXCO+1,1];if(z>104||Math.hypot(x,z-152)<=152.4){// 壩和下游
        if(z>=349&&z<367&&Math.abs(x)>27&&Math.abs(x)<60)return[0,BXCO+1,1];if(cw<0&&z>40)return[z<150?0:-6,z<150?BXCO+1:SAND,z<150?1:2];let h=cw<0?0:cw/89*RUBDH;if(z>160)h+=m*8*rubSg(cw,0,20);const top=RUBDH+(cw>89?Math.min(26,(cw-89)*.35)*rubSg(cw,130,190)+n*9*rubSg(cw,120,200):0);h=clamp(h,0,top);if(z>430)h*=1-rubSg(z,430,540);h=Math.min(h,Math.max(0,-out*430));
        const c=Math.abs(z-108)<=8&&cw>=82&&cw<150;if(c)return[RUBDH,ROAD,1];return[Math.round(h),hash(u,3,w)<.12?MROCK:h>RUBDH-4?DSTONE:rubMod(Math.round(h),13)<2?TERRA+3:DSTONE,h>1?3:0]}
      const lw=Math.abs(x)-(150+n*34+rubSg(-z,60,260)*70),le=Math.max(lw,-z-330+n*30,-z<60?Math.abs(x)-146:-999);if(le<0){const nr=-z<110;return[nr?76:96,DSTONE,2,0,RUBLK]}
      let h=RUBLK+le*1.1+m*7;h=Math.min(h,RUBDH+14+n*22);h=Math.min(h,Math.max(0,-out*430));if(le<30)h=Math.max(h,RUBLK+3);return[Math.round(h),h<RUBLK+18&&le<26?BXCO+1:hash(u,3,w)<.12?MROCK:DSTONE,h>1?3:0]}}
  // 拉什莫爾山：花崗岩的山，南面是直的
  {const x=u-RUBMR[0],z=w-RUBMR[1];if(Math.abs(x)<250&&z>-230&&z<250){const n=N.b.n2(u/38,w/38),r=1-Math.hypot(x/215,(z+30)/195);if(z<0&&r>0){let h=118*Math.min(1,r*1.9)+n*13*Math.min(1,r*5);const f=z+6+Math.abs(x)*.16;if(f>-6)h=Math.min(h,Math.max(0,-z*9+(Math.abs(x)>48?n*12:0)));if(Math.abs(x)<44&&z>-34&&z<=-12)h=100+n*7+N.b.n2(u/9,3)*3;return[Math.round(Math.max(0,h)),h>6&&(r>.34||z>-40)?(hash(u,3,w)<.12?MROCK:STONE):GRASS,h>1?3:0]}
      if(z>=0&&z<30&&Math.abs(x)<70){return[Math.round(Math.max(0,(30-z)*.9*(1-Math.abs(x)/72)+n*5)),hash(u,3,w)<.3?MROCK:STONE,3]}
      if(Math.abs(x)<9&&z>=100&&z<232)return[0,Math.abs(x)>7?SBRICK:BXCO+1,1];if(z>=70&&z<100&&Math.abs(x)<30)return[0,(u+w)&1?BXCO+1:SBRICK,1];return[0,N.b.n2(u/10,w/10)>.3?DIRT:GRASS,0]}}
  // 紀念碑谷：米頓岩山，一塊大岩加一根拇指
  {const x=u-RUBMT[0],z=w-RUBMT[1],q=Math.hypot(x/1.28,z);if(q<262){const n=N.b.n2(u/22,w/22),m=N.b.n2(u/70,w/70),bx=Math.max(Math.abs(x+18)-74,Math.abs(z)-30-(x<20?6:0))+n*9,th=Math.hypot(x-84,(z+2)/1.2)-8+n*3,c=Math.min(bx,th);let h;if(bx<0)h=300-(bx>-4?9:0)+m*6-(x>30?12:0);else if(th<0)h=276-(th>-3?14:0);else{const d=Math.min(bx,th+14);h=142-d*.92-n*5;const s=20;h=h-rubMod(h,s)*.0+(rubMod(h,s)>13?3:-3)}
      h*=.87;if(h>0.5)return[Math.round(h),h>127?(rubMod(Math.round(x*.7+z*.7),11)<2?TERRA:RSAND):rubMod(Math.round(h),20)>13?TERRA:RSAND,3]}}
  if(Math.abs(u-RUBMR[0])<4&&w<150&&w>-530)return[0,ROAD,1];
  // 好萊塢標誌的山
  {const x=u-RUBH[0],z=w-RUBH[1],n=N.b.n2(u/40,w/40),r=1-Math.hypot(x/(230+n*24),(z+40)/(210+n*20));if(r>0){let h=170*Math.min(1,r*1.25);const s=clamp(1-Math.max(0,Math.abs(x)-62)/40,0,1),pl=118-(z+30)*.62;h+=n*20*rubSg(r,0,.3)*(1-s*.85);if(z>-70&&z<110)h=h*(1-s)+Math.max(0,Math.min(h+20,pl))*s;if(z>-34&&z<-26&&Math.abs(x)<64)h=118;const y=Math.round(Math.max(0,h));return[y,N.b.n2(u/11,w/11)>.24?MOSS:DGRS,y>1?3:0]}}
  // 大峽谷
  {const t=w>370?rubTrail(u,w):null;if(t!==null){const q=Math.round(t*2);return[q>>1,hash(u,3,w)<.3?RSAND:TERRA,1,q&1?BXSL+2:0]}
    if(w>120||0){const[e,b]=rubRim(u,w);let h=0;if(e<246)h=rubPf(e,RUBPF);if(b<246)h=Math.max(h,rubPf(b,RUBPF));{const k=rubSg(58-Math.abs(u+60),-24,6);if(k>0&&w<900&&w>330){const f=RUBCR*clamp((w-392)/426,0,1);h=h*(1-k)+f*k}}
      if(Math.abs(u-90)<44&&w>716&&w<790)h=RUBCR;if(h>=RUBCR-.5){const f=Math.abs(e+17);if(Math.abs(u-90)<30&&w>735&&w<772)return[RUBCR,SBRICK,1];if(Math.abs(u-20)<=2&&w>=752&&w<=852||Math.abs(w-850)<=2&&u>=-62&&u<=22||Math.abs(u+60)<=2&&w>=838&&w<=852)return[RUBCR,BXCO+1,1];if(f<2.4)return[RUBCR,BXCO+1,1];const g=N.b.n2(u/14,w/14);return[RUBCR,hash(u>>1,8,w>>1)<.07?SANDSTONE:g>.24?DIRT:DGRS,0]}
      if(h>=1){const y=Math.round(h);return[y,rubCrk(y,u,w),3]}}}
  // 66 號公路和谷地
  if(Math.abs(w-150-40*Math.sin(u/160))<6&&u>-690&&u<520){const e=Math.abs(w-150-40*Math.sin(u/160));return[0,e>5?SAND:e<.6?ROADL+1:ROAD,1]}
  if(Math.abs(u-RUBMT[0]-20*Math.sin(w/90))<4&&w>-640&&w<150)return[0,TERRA,1];
  if(u<-560+n1*30&&w>-330&&w<330){const a=rubMod(u+692,62),b=rubMod(w,54);return[0,a<9||b<9?ROAD:a<12||b<12?BXCO+1:GRASS,1]}
  if(w<-560&&u<-380)return[0,GRASS,0];return[0,n1>.26?TERRA:hash(u>>1,4,w>>1)<.035?SAND:RSAND,0]}
globalThis.RUBWA=rubWAt;
/* 柱狀填滿：崖壁照高度上岩層的顏色 */
const rubWCol=(u,w,set)=>{const G=RUBG,[h,b,t,sl,wt]=rubWAt(u,w),Y=G+h;set(0,BEDROCK);let f=null;if(h>2){const x=u-RUBD[0],z=w-RUBD[1],mt=Math.hypot((u-RUBMT[0])/1.28,w-RUBMT[1])<262;if(mt)f=y=>y>123?(rubMod(y,46)<2?TERRA+2:hash(u>>2,y>>4,w>>2)<.14?TERRA:RSAND):rubMod(y,20)>13?TERRA:rubMod(y,20)<2?TERRA+2:RSAND;else if(Math.abs(x)<400&&z>-460&&z<560)f=y=>wt===undefined&&z<100&&Math.hypot(x,z-152)>152&&y<RUBLK+18?BXCO+1:hash(u>>1,y>>1,w>>1)<.16?MROCK:rubMod(y,13)<2?TERRA+3:DSTONE;else if(w<-500)f=y=>hash(u>>1,y>>2,w>>1)<.12?MROCK:STONE;else if(w<200)f=(y)=>hash(u>>1,y>>1,w>>1)<.25?DIRT:DGRS;else f=y=>rubCrk(y,u,w)}
  for(let y=1;y<Y;y++)set(y,y<=G||!f||wt!==undefined&&y<Y-2?STONE:f(y-G));set(Y,b);const W=wt!==undefined?G+wt:G;if(t===2)for(let y=Y+1;y<W;y++)set(y,WATER);if(sl)set(Y+1,sl)};
const rubPalm=(put,u,Y,w,h)=>{for(let y=1;y<=h;y++)put(u,Y+y,w,LOG,1);for(let k=0;k<8;k++){const a=k*.785;for(let i=1;i<4;i++)put(u+Math.round(Math.cos(a)*i),Y+h+(i<3?1:0),w+Math.round(Math.sin(a)*i),LEAVES)}put(u,Y+h+1,w,LEAVES)};
function rubWTr(u,w,put){const G=RUBG,q=hash(u,7,w);if(u<-700&&u>-712&&w>-320&&w<340){if(rubMod(w,14)===0&&rubMod(u,9)===0)rubPalm(put,u,G,w,15+(q*5|0));return}if(q>.011)return;const[h,b,t]=rubWAt(u,w);if(t===2||t===1||t===4)return;if(thmNear(rubW,u,w,5))return;
  if(w<-500&&u<-380){if(b===MROCK||b===STONE||b===BXCO+1||Math.abs(u-RUBMR[0])<34&&w>-760)return;rubPine(put,u,G+h,w,11+(hash(u,3,w)*10|0));return}
  if(w>380&&h===RUBCR){if(q<.0065)rubPine(put,u,G+h,w,7+(hash(u,3,w)*8|0));else rubLeaf(put,u,G+h+2,w,2,LEAVES);return}
  if(b===MOSS||b===DGRS){if(Math.abs(u-RUBH[0])>66||w>30)rubLeaf(put,u,G+h+1,w,2,LEAVES);return}
  if(h===0&&(b===RSAND||b===TERRA||b===SAND)&&q<.004){if(q<.0016){const n=4+(hash(u,2,w)*3|0);for(let y=1;y<=n;y++)put(u,G+y,w,BXCO+7);if(n>4){for(const s of[-1,1]){put(u+s,G+2+(s>0?1:0),w,BXCO+7);put(u+s,G+3+(s>0?1:0),w,BXCO+7)}}}else put(u,G+1,w,LEAVES)}}
/* 頭像：每個像是「朝南凸出多少」的高度圖。x、y 是臉上的位置（公尺），臉高 18 */
const rubEl=(x,y,X,Y,a,b,d)=>{const q=1-((x-X)/a)**2-((y-Y)/b)**2;return q>0?d*Math.sqrt(q):-99};
function rubFace(x,y,o){const mx=Math.max;let z=mx(rubEl(x,y,0,10,6.6,9.6,6.5),rubEl(x,y,0,4.6,5.2,5,6.4));if(z<-50)z=-99;const A=Math.abs(x);let k=0;
  z=mx(z,rubEl(x,y,0,12.6,5.6,1.5,7.7));// 眉骨
  const nose=y>6.4&&y<12.4&&A<(y<8?1.9:1.3)?7.4+(12.4-y)*.42*(A<1?1:.72):-99;z=mx(z,nose);
  if(y>9.4&&y<11.7&&A>1.5&&A<4.7){z-=1.5;k=1;if(y<10.9&&y>9.9&&Math.abs(A-3)<.7){z+=.8;k=0}}// 眼窩、眼珠
  if(y>4.6&&y<5.5&&A<2.7){z-=.7;k=1}if(y>=5.5&&y<6.3&&A<2.5||y>3.7&&y<=4.6&&A<2.2)z+=.5;z=mx(z,rubEl(x,y,0,2.2,2.6,2,7.2));z=mx(z,rubEl(x,y,-3.6,8,2,2.4,6.2),rubEl(x,y,3.6,8,2,2.4,6.2));
  if(o.hair)z=mx(z,A>4.6?rubEl(x,y,Math.sign(x)*5.8,8.6,2.6,6,5.2):-99,rubEl(x,y,0,16.4,6.6,3.6,6.6));
  if(o.lap&&y<0&&y>-26)z=mx(z,rubEl(x,y,0,-14,15,17,5.4)+(A<2.4&&y>-9?1:0)-(Math.abs(A-(3+(-y)*.32))<.7?1:0));
  if(o.mus&&y>5.4&&y<7&&A<3.6-(7-y)*.2){z=mx(z,8.2);k=0}if(o.gls&&y>9&&y<12&&Math.abs(Math.hypot(A-3,y-10.5)-1.8)<.45)z+=.9;
  if(o.beard&&y<6.6){const e=rubEl(x,y,0,3.4,6.4,6,7.4);if(A>2.8||y<3.2){z=mx(z,e+(rubMod(Math.round(x*2+y),3)?0:-.7));k=rubMod(Math.round(x*2+y),3)?0:1}}
  return[z,k]}
/* 好萊塢標誌的字：9 格寬、14 格高 */
const RUBGL={H:'101101101111101101101',O:'111101101101101101111',L:'100100100100100100111',Y:'101101101111010010010',W:'101101101101111111101',D:'110101101101101101110'};
const RUBWB={
  /* 沙漠觀景瞭望塔：高 21 公尺的圓石塔 */
  gcan(p){const S=(u,y,w)=>{const q=hash(u,y,w);return q<.62?SANDSTONE:q<.86?TERRA+1:DSTONE};p.disc(0,0,0,16,SBRICK);for(let y=1;y<=21;y++){const r=y<4?6.4:5.4;p.disc(0,y,0,r,(a,c)=>y===21?TERRA+1:(y===7||y===12)&&rubMod(Math.atan2(c,a)/6.2832*8,1)<.12?KWARA:y>16&&y<20&&rubMod(Math.atan2(c,a)/6.2832*10,1)<.55?GLASS:S(a,y,c),r-1.5)}
    p.disc(0,21,0,5,BXCO+1);p.disc(0,22,0,5,BXWA+3,4);for(const y of[7,12,16])p.disc(0,y,0,3.6,BXWD+1,-1);p.disc(12,1,0,8.4,(a,c)=>S(a,1,c),7);for(let y=2;y<=5;y++)p.disc(12,y,0,8.4,(a,c)=>rubMod(Math.atan2(c,a)/6.2832*12,1)<.4&&y>2&&y<5?GLASS:S(a,y,c),7);p.disc(12,6,0,8.6,BXWD+1);for(let y=1;y<6;y++)p.disc(12,y,0,6.6,AIR);p.box(3,1,-1,6,3,1,AIR);p.disc(12,0,0,8,BXWD+9);p.box(11,1,6,13,3,9,AIR);p(12,5,0,GLOW);
    for(let y=2;y<=5;y++)for(const[a,c]of[[-4,0],[0,-4],[-3,3]])p(a,y,c,[TERRA+1,BXCO,CU3,BXCO+12][y%4]);p.box(0,1,0,0,22,0,GLIFT);p.box(1,6,0,1,20,0,AIR);p.chest(2,17,2,0,2);p.chest(15,1,-3,1,1);p(3,20,0,GLOW)},
  /* 步道盡頭的休息小屋 */
  trail(p){const W=(u,y,w)=>hash(u,y,w)<.3?DSTONE:SANDSTONE;for(let y=1;y<=3;y++)for(const[u,w,t,e]of rubRect(-5,5,-4,4))if(!(w===-4&&Math.abs(u)<4&&y<4)&&!(e!==2&&y===2&&rubMod(t,3)===0))p(u,y,w,W(u,y,w));p.box(-5,0,-4,5,0,4,SBRICK);for(let i=0;i<6;i++){p.box(-6,4+(i>>1),-5+i,6,4+(i>>1),-5+i,BXWD+1);p.box(-6,4+(i>>1),5-i,6,4+(i>>1),5-i,BXWD+1)}p.box(-4,1,3,4,1,3,BXWD+9);p(0,4,0,GLOW);p.box(9,1,-1,9,2,-1,BXCO+1);p(9,2,0,WATER);p.box(-11,1,-4,-11,3,-4,BXWD+1);p.box(-12,2,-4,-10,3,-4,BXWD+9);p.chest(4,1,2,1,1);for(let u=12;u<=20;u++)for(const w of[-6,0])if(u%4===0||1)p(u,u%4===0?1:2,w,BXWD+1)},
  /* 胡佛水壩：壩體另外蓋（rubDam），這裡是壩頂的電梯塔和裡面的檢查廊道、電廠 */
  dam(p){const H=RUBDH;for(const s of[-1,1]){const U=s*38,V=11;p.box(U-4,H-9,V-7,U+4,H,V-1,BXCO);p.box(U-4,H+1,V-7,U+4,H+13,V-1,BXCO);p.box(U-3,H+1,V-6,U+3,H+11,V-2,AIR);p.box(U-4,H+14,V-7,U+4,H+14,V-1,BXCO+1);p.box(U-1,H+1,V-1,U+1,H+4,V-1,AIR);for(const x of[-3,3])p.box(U+x,H+5,V-1,U+x,H+12,V-1,BXCO+1);p(U,H+10,V-4,GLOW)}p.box(-38,1,7,-38,H+1,7,GLIFT);
    // 從電梯底下通到電廠的走廊
    p.box(-41,1,5,-35,5,150,BXCO+2);for(let w=6;w<=150;w++)for(let u=-40;u<=-36;u++)for(let y=1;y<=4;y++)p(u,y,w,y===1&&0?0:AIR);p.box(-41,0,5,-35,0,150,TERRA+1);for(let w=6;w<150;w+=9)p(-38,5,w,GLOW);p.box(-38,1,7,-38,H+1,7,GLIFT);
    p.chest(40,H+1,6,2,1);p.chest(-40,1,6,0,1)},
  power(p){p.box(-2,1,88,2,4,88,AIR);p.chest(6,1,-80,0,2);p.chest(-6,1,80,1,1)},
  /* 拉什莫爾山：左到右是華盛頓、傑佛遜、老羅斯福、林肯；頭像高 18 公尺 */
  rush(p){const F=[[-24,84,2,{hair:1,lap:1},0],[-9,82,-2,{hair:1},1.2],[5,79,-6,{mus:1,gls:1},0],[20,77,-2,{beard:1,hair:1},-1.2]],k=(u,y)=>hash(u>>1,y>>2,5)<.1?CALCITE:BXCO+1;
    {const C=[];for(let y=104;y>=44;y--){const row=[];for(let u=-46;u<=42;u++){let z=-13+Math.round(N.b.n2(u/12,y/9)*3)+(y<70?Math.round((70-y)*.28):0),b=hash(u>>1,y>>1,2)<.1?MROCK:STONE,hd=0;for(const[X,Y,Z,o,tw]of F){const x=(u-X)-tw*(1-((y-Y-9)/14)**2)*.4,[d,e]=rubFace(x,y-Y,o);if(d>-50){const q=Math.round(-9+Z+d);if(q>z){z=q;hd=1;b=e?MROCK:k(u,y)}}}row.push([u,z,b,hd]);if(hd)C[u+46]=Math.max(C[u+46]??-99,z)}
      // 頭像下面的岩石要接到最凸的地方，不然會懸空、整條變成陰影
      if(y<76){for(let i=1;i<89;i++)C[i]=Math.max(C[i]??-99,(C[i-1]??-99)-.8);for(let i=87;i>=0;i--)C[i]=Math.max(C[i]??-99,(C[i+1]??-99)-.8)}
      for(const[u,z,b,hd]of row){const tp=100+Math.round(N.b.n2(u/14,7)*4),c=hd?z:Math.max(z,Math.round(C[u+46]??-99));if(hd||y<=tp)p.box(u,y,-18,u,y,c,b)}}
      for(let i=0;i<89;i++)p.box(i-46,1,-14,i-46,43,Math.round(Math.max(C[i]??-13,-5)),STONE)}
    // 旗幟大道、觀景台和半圓形劇場
    for(let i=0;i<14;i++)for(const s of[-1,1]){const w=108+i*9;p.box(s*7,1,w-1,s*7,4,w+1,BXCO+1);p.box(s*7,5,w,s*7,10,w,BXPN+1);const c=[RWOOL,BWOOL,GWOOL,WOOL,YWOOL][(i*2+(s>0?1:0))%5];for(let a=1;a<=3;a++){p(s*7-s*a,10,w,c);p(s*7-s*a,9,w,i%2?WOOL:c)}}
    p.box(-30,1,70,30,1,70,BXWA+1);p.box(-9,1,226,9,9,230,BXCO+1);p.box(-5,1,226,5,7,230,AIR);for(const s of[-1,1])p.box(s*20-7,1,86,s*20+7,6,98,MROCK);for(const s of[-1,1]){p.box(s*20-6,1,87,s*20+6,5,97,AIR);p.box(s*20-1,1,86,s*20+1,3,86,AIR);p(s*20,5,92,GLOW);p.box(s*20-5,3,85+1,s*20-3,4,86,GLASS)}
    p.box(-16,0,32,16,0,69,BXCO+1);for(let u=-24;u<=24;u++)for(let w=44;w<=69;w++){const d=Math.hypot(u,w-44);if(d>10&&d<25)p(u,0,w,Math.floor(d)%2?BXWD+9:BXCO+1)}p.box(-9,1,34,9,1,43,BXCO+1);p.box(-8,2,35,8,2,36,BXCO);p.box(-3,1,70,3,1,70,AIR);p.chest(-24,1,95,0,2);p.chest(23,1,95,1,1);p.chest(0,2,38,2,1)},
  mitt(p){p.box(-14,0,-8,14,0,8,TERRA);for(const s of[-1,1])p.box(s*7,1,-6,s*7,5,-6,BXWD+1);p.box(-9,3,-6,9,5,-6,BXWD+1);for(let u=-7;u<=7;u++)p(u,4,-6,u%3?TERRA+1:BXWD+1);// 霍根：納瓦霍人的圓頂土屋
    for(let y=1;y<=5;y++)p.disc(18,y,8,6-y*.75,TERRA,y===5?-1:5-y*.75);p.box(17,1,0,19,3,5,AIR);p.box(17,4,2,19,4,3,BXWD+1);p.chest(20,1,9,1,1);p.box(-10,1,4,-7,1,4,BXWD+9);p.chest(-12,1,6,4,0)},
  holly(p){const T='HOLLYWOOD',wd=[11,11,9,9,11,14,11,11,11];let x=-53;for(let i=0;i<9;i++){const g=RUBGL[T[i]],n=wd[i],dy=[0,1,0,1,2,1,0,1,0][i],dz=[0,1,0,0,1,0,1,0,1][i];for(let a=0;a<n;a++)for(let y=0;y<14;y++){const c=Math.min(2,Math.floor(a*3/n)),r=Math.min(6,Math.floor((13-y)/2));let on=g[r*3+c]==='1';if(T[i]==='W'){const q=Math.abs(a-6.5),t=(13-y)/13;on=Math.abs(q-(6-t*2.6))<1.3||y<9&&Math.abs(q-(8-y)*.36)<1.2}else if(T[i]==='Y'){const q=Math.abs(a-(n-1)/2);on=y<7?q<1.6:Math.abs(q-(y-6)*.62)<1.4}else if(T[i]==='O'){const d=Math.hypot((a-(n-1)/2)/(n/2),(y-6.5)/7);on=d<=1.02&&d>.56}if(on)p(x+a,1+y+dy,dz,BXCO)}for(const a of[2,n-3]){p.box(x+a,0,dz-3,x+a,10,dz-3,BXPN+1);for(let k=0;k<3;k++)p(x+a,8+k,dz-1-k,IRONBLK);p.box(x+a,-1,dz-3,x+a,0,dz-3,BXCO+2)}x+=n+1}
    p.chest(-56,1,-2,0,2);p.chest(57,1,-2,1,1);p.box(-62,1,-6,-60,3,-4,BXCO+1)},
  pier(p){p.box(-2,1,-3,2,1,-3,BXWD+9);p.chest(4,1,-3,1,2);p.chest(-60,1,3,0,1)}
};
/* 水壩本體、進水塔、電廠 */
function rubDam(p){const R=152,H=RUBDH,W=(u,y,w)=>y%30===0?BXCO+1:hash(u>>3,y>>2,5)<.14?BXCO+1:CALCITE;
  // 每一格按離圓心的距離決定厚度：頂寬 14，越往下越厚
  for(let u=-150;u<=150;u++)for(let w=-2;w<=175;w++){const d=Math.hypot(u,w-R);if(d>R+.5||w>R-Math.abs(u)*.3)continue;const t=R-d;if(t<0)continue;let top=H;if(t>14){const q=(t-14)/187;top=H-Math.round(221*Math.pow(q,1/1.32))}if(top<1)continue;const lo=t<2?Math.min(62,top):1,hi=top;for(let y=t<2?60:Math.max(1,top-7);y<=hi;y++)p(u,y,w,y===H?(t>2.5&&t<11.5?(Math.abs(t-7)<.6&&((u%6)+6)%6<3?ROADL:ROAD):BXCO+1):W(u,y,w));if(t<1.2||t>13&&t<=14.2)p(u,H+1,w,BXWA+1)}
  // 進水塔：上游左右各兩座，露出湖面
  for(const[u,w]of[[-70,-24],[70,-24],[-104,2],[104,2]]){for(let y=70;y<=196;y++)p.disc(u,y,w,y>188?8:11,(a,c)=>rubMod(Math.atan2(c,a)/6.2832*12,1)<.24||y===188?BXCO:y>178&&y<186?KWARA:BXCO+1,y===188||y===196?-1:y>188?6.4:9.4);p.disc(u,197,w,6,BXCO);p.disc(u,198,w,3,BXCO+1);const s=Math.sign(u),L=Math.hypot(u,w-R),q=[(u)/L*(R-1),R+(w-R)/L*(R-1)];for(let i=0;i<=60;i++){const a=i/60,U=u+(q[0]-u)*a,V=w+(q[1]-w)*a;for(let k=-2;k<=2;k++){p(Math.round(U),H,Math.round(V)+k,BXCO+1);p(Math.round(U),H-1,Math.round(V)+k,BXCO);if(Math.abs(k)===2)p(Math.round(U),H+1,Math.round(V)+k,BXWA+1)}}for(let y=H+1;y<H+4;y++)p.box(u-2,y,w+4,u+2,y,w+11,AIR)}
  // 電廠：U 字形，兩翼各長 198、高 23
  for(const s of[-1,1]){const a=s>0?31:-54,b=s>0?54:-31;for(let y=0;y<=23;y++)for(const[u,w,t,e]of rubRect(a,b,150,348))p(u,y,w,y===23||y===0?BXCO:e!==2&&rubMod(t,8)<3&&y>4&&y<20?(y%5===0?BXCO+1:TGLS):BXCO+1);p.box(a,23,150,b,23,348,BXCO+1);p.box(a+1,0,151,b-1,0,347,TERRA+1);p.box(a+1,1,151,b-1,22,347,AIR);
    for(let i=0;i<8;i++){const w=168+i*23,u=(a+b)/2|0;p.disc(u,1,w,7,BXCO+3,-1);p.disc(u,2,w,6,TERRA+2,-1);p.disc(u,3,w,3,GOLDL,-1);p.disc(u,4,w,1,IRONBLK);for(let k=0;k<3;k++)p(a+3+k*9,22,w,GLOW)}for(const x of[a+1,b-1])p.box(x,17,151,x,18,347,IRONBLK);p.box(a+1,19,240,b-1,20,243,BXCO+4);}
  p.box(-30,1,146,30,23,150,BXCO+1);p.box(-54,1,140,-31,12,150,BXCO+1);p.box(-41,1,130,-35,4,151,AIR);p.box(-41,5,130,-35,5,150,BXCO+1);p.box(30,1,150,31,4,154,AIR);
  for(let i=0;i<6;i++)for(const s of[-1,1]){const w=170+i*30;p.box(s*62-1,24,w,s*62+1,40,w,BXPN+1);p.box(s*62-5,38,w,s*62+5,38,w,BXPN+1)}}
/* 聖塔莫尼卡碼頭：長 490，離水面 6 公尺；摩天輪直徑 26、頂端離海面 40 公尺 */
function rubPier(p){const D=6,pl=(a,b,c,d)=>{for(let u=a;u<=b;u++)for(let w=c;w<=d;w++){p(u,D,w,rubMod(w,7)===0?BXWD+1:BXWD+9);if(rubMod(u,8)===0&&rubMod(w,6)===0)p.box(u,-7,w,u,D-1,w,BXWD+1)}for(const[u,w,t]of rubRect(a,b,c,d))p(u,D+1,w,BXPN+1)};pl(-490,40,-5,5);pl(-300,-52,6,50);pl(-490,-440,-14,14);
  p.box(-299,D+1,-4,-53,D+1,6,AIR);p.box(-489,D+1,-4,-441,D+1,4,AIR);p.box(-440,D+1,-5,-440,D+1,5,AIR);p.box(-489,D+1,-13,-441,D+1,13,AIR);p.box(39,D+1,-4,40,D+1,4,AIR);
  for(let i=0;i<12;i++)for(let w=-5;w<=5;w++){const y=D-(i>>1);p(41+i,y,w,i&1?BXSL:BXCO+1);p.box(41+i,0,w,41+i,y-1,w,BXCO+1)}
  // 入口的弧形招牌
  for(const s of[-1,1])p.box(38,D+1,s*6,38,D+9,s*6,BXCO+9);for(let w=-7;w<=7;w++){const h=Math.round(3*Math.sqrt(1-(w/8)**2));p.box(38,D+8,w,38,D+9+h,w,BXCO+9);if(Math.abs(w)<6&&w%2)p.box(39,D+9,w,39,D+9+(h>2?1:0),w,BXCO)}
  // 旋轉木馬館
  {const a=-92,b=-58,c=14,d=44;for(let y=D+1;y<=D+9;y++)for(const[u,w,t,e]of rubRect(a,b,c,d))p(u,y,w,e!==2&&rubMod(t,5)<3&&y<D+6?(rubMod(t,5)===1||1?GLASS:0):y===D+9?BXCO+3:CALCITE);p.box(a,D+10,c,b,D+10,d,TERRA+1);for(let i=1;i<6;i++)p.box(a+i*2,D+10+i,c+i*2,b-i*2,D+10+i,d-i*2,TERRA+1);for(const[u,w]of[[a,c],[a,d],[b,c],[b,d]]){for(let y=D+1;y<=D+13;y++)p.disc(u,y,w,3,CALCITE,1.8);p.disc(u,D+14,w,3,TERRA+1);p.disc(u,D+15,w,2,TERRA+1);p(u,D+16,w,TERRA+1)}p.box(-77,D+1,c,-73,D+4,c,AIR);p.disc(-75,D+1,29,8,BXWD+9);p.box(-75,D+2,29,-75,D+7,29,GOLDL);p.disc(-75,D+7,29,8,(a,c)=>rubMod(Math.atan2(c,a)/6.2832*16,2)<1?BXCO+4:BXCO);for(let k=0;k<12;k++){const t=k*.5236,U=-75+Math.round(Math.cos(t)*7),V=29+Math.round(Math.sin(t)*7);p.box(U,D+2,V,U,D+6,V,BXPN+1);p(U,D+3,V,[BXCO,BXCO+12,BXCO+6,BXCO+8][k%4])}p(-75,D+8,20,GLOW)}
  // 摩天輪
  {const X=-215,Y=D+21,Z=28,R=12.6;for(const z of[Z-2,Z+2])for(let k=0;k<200;k++){const a=k/200*6.2832,c=Math.cos(a),s=Math.sin(a);p(X+Math.round(c*R),Y+Math.round(s*R),z,k%10<5?BXCO+4:BXCO+5);p(X+Math.round(c*7),Y+Math.round(s*7),z,BXCO)}for(let k=0;k<20;k++){const a=k/20*6.2832,c=Math.cos(a),s=Math.sin(a);for(const z of[Z-2,Z+2])rubLine(p,[X,Y,z],[X+c*R,Y+s*R,z],k%2?BXCO:BXPN+1);const U=X+Math.round(c*R),V=Y+Math.round(s*R);p.box(U-1,V-1,Z-1,U+1,V-1,Z+1,k%2?RWOOL:YWOOL);p(U,V+1,Z,k%2?RWOOL:YWOOL)}for(const z of[Z-4,Z+4])for(const s of[-1,1])rubLine(p,[X+s*9,D+1,z],[X,Y,z],BXCO+3);p.box(X,Y,Z-4,X,Y,Z+4,IRONBLK)}
  // 雲霄飛車：最高 17 公尺
  {let q=null;for(let i=0;i<=420;i++){const a=i/420*6.2832,U=-150+Math.cos(a)*38+Math.cos(a*3)*4,V=28+Math.sin(a)*17,y=D+4+6.4*(1+Math.sin(a*3+1));p(Math.round(U),Math.round(y),Math.round(V),TERRA+2);const l=Math.hypot(Math.cos(a)/38,Math.sin(a)/17)||1,c=Math.cos(a)/38/l,s=Math.sin(a)/17/l;p(Math.round(U+c*1.5),Math.round(y),Math.round(V+s*1.5),YWOOL);if(i%14===0)p.box(Math.round(U),D+1,Math.round(V),Math.round(U),Math.round(y)-1,Math.round(V),BXCO+3)}}
  // 遊樂場、餐廳、釣魚的人站的盡頭小屋
  const hs=(a,b,c,d,h,k,r)=>{for(let y=D+1;y<=D+h;y++)for(const[u,w,t,e]of rubRect(a,b,c,d))p(u,y,w,e!==2&&rubMod(t,4)<2&&y>D+1&&y<D+h?GLASS:k);p.box(a-1,D+h+1,c-1,b+1,D+h+1,d+1,r)};hs(-122,-100,18,40,6,BXCO+12,BXCO+3);hs(-290,-262,16,44,6,BXCO+8,BXCO+4);hs(-256,-240,20,30,4,BXCO+5,BXCO+9);hs(-478,-456,-11,-5,5,BXCO+3,TERRA);hs(-478,-462,6,12,9,BXCO,BXCO+3);for(let u=-430;u<30;u+=26)for(const w of[-5,5]){p.box(u,D+1,w,u,D+4,w,LPOST);p(u,D+5,w,LHEAD)}
  for(let i=0;i<7;i++){const u=-20+(i%2)*6,w=-170+i*62;if(Math.abs(w)<30)continue;p.box(u-1,1,w-1,u-1,2,w-1,BXWD+9);p.box(u+1,1,w+1,u+1,2,w+1,BXWD+9);p.box(u-2,3,w-2,u+2,3,w+2,BXWD+9);for(let y=4;y<=6;y++)for(const[a,c]of rubRect(u-1,u+1,w-1,w+1))p(a,y,c,y===5?GLASS:BXCO+11>0?BXCO+9:0);p.box(u-2,7,w-2,u+2,7,w+2,BXCO)}
  for(let i=0;i<34;i++){const u=-24+(hash(i,1,3)*60|0),w=(hash(i,2,3)-.5)*420|0;if(Math.abs(w)<14||w>-10&&w<58&&u<-10)continue;const c=[RWOOL,BWOOL,YWOOL,GWOOL][i%4];p.box(u,1,w,u,2,w,BXPN+1);p.disc(u,3,w,1.5,(a,b)=>(a+b)&1?c:WOOL);p(u+2,1,w,c)}
  // 岸上的棕櫚大道旁的矮房子
  for(let a=0;a<3;a++)for(let b=0;b<9;b++){const u=80+a*62,w=-500+b*54+12-22;if(w<-318-190||hash(a,b,2)<.08)continue;const v=hash(a,b,9),h=6+(v*5|0)*3;rubWing(p,u,u+38-(v*10|0),w,w+28+(v*8|0),h,{W:[BXCO,TERRA+1,TERRA,SANDSTONE,BXCO+11][v*5|0]||BXCO,Q:BXCO+1,G:TGLS,R:v<.5?TERRA+1:BXCO+1,k:v<.5?.4:99,fl:4,bay:5,dm:0})}}
const RUBWX=[{k:'_dam',u:RUBD[0],w:RUBD[1],r:0,nf:1,br:370,lod:2,build:rubDam},{k:'_pier',u:-1000,w:RUBP[1],r:0,nf:1,br:330,lod:2,build:p=>rubPier(rubOff(p,240,0,0))}];
const rubW=thmAdd({k:'west1',real:1,H:336,n:'真實比例・大西部',sn:'公路旅行手冊',d:'站在大峽谷的崖邊，走步道下去；還有 179 公尺高的水壩和 261 公尺的岩山',in:'從大峽谷南緣往北看，谷底到崖頂有 290 公尺',R:1300,G:RUBG,sp:[20,752,0,.12],fb:TERRA,pad:5,col:rubWCol,trees:rubWTr,
 marks:[{k:'gcan',n:'大峽谷南緣',h:'崖邊的石造瞭望塔，高 21 公尺，搭光柱到塔頂',u:90,w:752,r:26,br:30,nf:1,lod:2,g:RUBG+RUBCR,a:[-20,0]},{k:'trail',n:'大峽谷步道',h:'從崖頂沿著折返的步道走到谷底的休息小屋，一共下降 290 公尺',u:-60,w:362,r:18,br:26,nf:1,lod:2,a:[0,-12]},{k:'dam',n:'胡佛水壩',h:'壩頂有公路，電梯塔的光柱可以下到電廠',u:RUBD[0],w:RUBD[1],r:60,br:60,nf:1,lod:2,a:[0,8,RUBDH]},{k:'power',n:'水壩的發電廠',h:'水壩腳下，兩翼各長 198 公尺',u:RUBD[0]-42,w:RUBD[1]+260,r:30,br:100,nf:1,lod:2,a:[0,98]},{k:'rush',n:'拉什莫爾山',h:'四位總統的頭像，每一個都有 18 公尺高',u:RUBMR[0],w:RUBMR[1],r:100,br:110,nf:1,lod:2,pre:1,a:[0,84]},{k:'mitt',n:'紀念碑谷的岩山',h:'北邊的紅土路盡頭，岩山高 261 公尺',u:RUBMT[0],w:-610,r:30,br:36,nf:1,lod:2,a:[0,4]},{k:'holly',n:'好萊塢標誌',h:'山坡上的白色大字，一個字母高 14 公尺',u:RUBH[0],w:RUBH[1]-30,r:66,br:70,nf:1,lod:2,g:RUBG+118,a:[-58,0]},{k:'pier',n:'聖塔莫尼卡碼頭',h:'西邊的海岸，碼頭長 490 公尺，有摩天輪和雲霄飛車',u:-905,w:RUBP[1],r:90,br:90,nf:1,lod:2,g:RUBG+6,a:[20,0]}],
 zone:(u,w)=>u>400&&w<500&&w>-520?'胡佛水壩':w>370&&Math.abs(u)<700?'大峽谷':u<-560&&w>-330?'聖塔莫尼卡':w<-520&&u<-380?'拉什莫爾山':w<-480?'紀念碑谷':u<-180&&w<150?'好萊塢山':'66 號公路',loot:rubLoot,
 onStamp(n,N){if(n===N)achieve('rubwest')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#78b8f0',0,0,120,72);R('#f8d8a0',0,26,120,16);R('#b8502a',8,18,30,26);R('#b8502a',42,24,5,20);g.fillStyle='#c86838';g.beginPath();g.moveTo(-6,56);g.lineTo(8,36);g.lineTo(46,36);g.lineTo(64,56);g.fill();for(const[y,c]of[[34,'#e8d8b0'],[39,'#d0a878'],[45,'#e0c8a0'],[53,'#b85a30'],[61,'#983c20']])R(c,70+(y-34)*.35,y,60,9);R('#c86838',0,56,120,16);R('#404048',44,58,32,14);R('#f0d040',59,60,2,4);R('#f0d040',59,67,2,4);R('#f8f8f0',74,22,40,6);for(let i=0;i<8;i++)R('#78b8f0',78+i*5,22,1,6)}});
rubExtra(rubW,RUBWX);// 水壩和碼頭的地標疊在大建築上面，一定要先蓋大建築，不然寶箱會被蓋掉
for(const m of rubW.marks){const f=RUBWB[m.k],x=RUBWX[{dam:0,power:0,pier:1}[m.k]];if(f)m.build=p=>{if(x&&!x.done)thmBuild(rubW,x);f(p)}}
ACHV.push(['rubwest','大西部公路旅行','在真實比例的大西部走遍每個景點']);
/* ---- 路人：華盛頓的導覽員、大西部的公園管理員，點一下會聊天 ---- */
const RUBSY={rubgd:['國會大廈的圓頂是鑄鐵做的，外面漆成白色','白宮的橢圓形辦公室在西側翼，不在主樓裡','傑佛遜紀念堂前面的櫻花，春天開的時候最漂亮','聖路易拱門多高就有多寬，都是 192 公尺','太空針塔是 1962 年世界博覽會蓋的','史密森尼城堡是整個博物館群最早的一棟'],rubrg:['走步道下谷很輕鬆，回程才累，記得多帶水','崖壁一層一層的顏色，每一層都是不同年代的岩石','這裡只看得到峽谷最上面的一段，真正的河谷還要往下一千多公尺','拉什莫爾山的頭像，光是臉就有 18 公尺高','水壩的電梯塔可以一路下到發電廠','岩山是納瓦霍人的土地，要沿著路走喔']};
function rubTalk(mb){swing();mobSound(mb,1);const L=RUBSY[mb.type];toast(L[Math.random()*L.length|0]);glowBurst(mb.p.x,mb.p.y+2,mb.p.z,0xffe0a0,4,.6);return true}
const rubMan=M=>({P2,m,mat,mats,pivot,legs,root})=>{const s=mat(M?0xa8a48c:0x2a4a80),t=mat(M?0x3a4a34:0xc8b890),k=mat(0x3a2818),g=mat(0xe8c048),h2=mat(M?0xc8a868:0xf0f0f0);mats.push(s,t,k,g,h2);for(const q of[-1,1]){const p=pivot(q*.14,.75,0);boxM(.24,.75,.26,t,0,-.37,0,p);boxM(.26,.16,.32,k,0,-.67,.03,p);legs.push(p);boxM(.17,.62,.22,s,q*.38,1.06,.04,root)}boxM(.56,.74,.32,s,0,1.1,0,root);boxM(.58,.09,.34,k,0,.8,0,root);boxM(.09,.09,.03,g,.16,1.26,.17,root);const h=pivot(0,1.48,0);P2.head=h;boxM(.44,.44,.42,m,0,.22,0,h);boxM(.47,.12,.45,k,0,.38,-.03,h);boxM(M?.84:.5,.05,M?.84:.72,h2,0,.47,M?0:.1,h);boxM(M?.4:.47,M?.24:.12,M?.4:.45,h2,0,.58,0,h);for(const q of[-1,1])boxM(.07,.08,.03,k,q*.11,.23,.22,h);boxM(.15,.05,.03,k,0,.09,.22,h)};
Object.assign(MOBDEF,{rubgd:{name:'城市導覽員',hp:20,w:.6,h:1.9,speed:1,body:0xe0b48c,drops:[],sound:[320,270],use:rubTalk,mk:rubMan(0)},rubrg:{name:'公園管理員',hp:20,w:.6,h:1.9,speed:1,body:0xc88a5c,drops:[],sound:[300,250],use:rubTalk,mk:rubMan(1)}});
Object.assign(BCW,{rubgd:'真實比例・華盛頓與地標的街道和步道',rubrg:'真實比例・大西部的步道和觀景台'});TAPFRIEND.add('rubgd').add('rubrg');
function rubFolk(T,at,k,max,ok){const u=P.p.x-THX,w=P.p.z-T.Z;if(mobs.filter(m=>m.type===k).length>=max)return;for(let q=0;q<6;q++){const A=Math.random()*6.283,r=12+Math.random()*26,U=Math.floor(u+Math.cos(A)*r),W=Math.floor(w+Math.sin(A)*r),x=THX+U,z=T.Z+W;if(!loadedAt(x,z))continue;const c=at(U,W);if(!ok(c,U,W))continue;const Y=chunks.get(K(x>>4,z>>4)).hmap[(x&15)+(z&15)*CS];if(Y>RUBG+c[0]+2)continue;const m=spawnMob(k,x+.5,Y+.05,z+.5);if(m)m.home=[x+.5,Y,z+.5];return}}
const rubPav=c=>c[2]===1&&c[1]!==ROAD&&c[1]!==ROADL&&c[1]!==ROADL+1&&c[1]!==GRASS;
rubT.spawn=()=>rubFolk(rubT,rubAt,'rubgd',6,rubPav);
rubW.spawn=()=>{rubFolk(rubW,rubWAt,'rubrg',5,rubPav);rubFolk(rubW,rubWAt,'deer',4,(c,U,W)=>c[2]===0&&(c[0]===RUBCR||W<-520&&U<-380))};
