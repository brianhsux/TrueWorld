'use strict';
/* 真實比例：南極與月球。southp1 南極、apollo1 阿波羅登月地點。1 格 = 1 公尺。實際尺寸／遊戲尺寸：
   南極站 長 128、離雪面 5／129、5　史考特小屋 15.2×7.6／15×8　破冰船 長 122、寬 25、桅杆高 42／122、25、42
   登月小艇 高 7、腳架寬 9.4／7、9　哈德利溪 寬約 1200、深約 370／1200、370　西隕石坑 直徑約 180、深約 30／180、30
   地標之間的距離縮短了，東西本身沒有縮小 */
const RXTG=12;
/* ---- 共用的小工具 ---- */
const rxtMod=(a,n)=>((a%n)+n)%n,rxtV=(k,u,y,w)=>typeof k==='function'?k(u,y,w):k;
// 一塊平面形狀的外框：[u,w,沿著牆的座標,朝向 0 南北 1 東西 2 轉角]
function rxtEdge(a,b,c,d,ins){const L=[];for(let u=a;u<=b;u++)for(let w=c;w<=d;w++){if(!ins(u,w))continue;const x=!ins(u-1,w)||!ins(u+1,w),z=!ins(u,w-1)||!ins(u,w+1);if(x||z)L.push([u,w,x?w:u,x&&z?2:x?1:0])}return L}
const rxtRect=(a,b,c,d)=>rxtEdge(a,b,c,d,(u,w)=>u>=a&&u<=b&&w>=c&&w<=d);
const rxtLine=(p,a,b,k)=>{const n=Math.max(1,Math.ceil(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]),Math.abs(b[2]-a[2]))));for(let i=0;i<=n;i++){const t=i/n;p(Math.round(a[0]+(b[0]-a[0])*t),Math.round(a[1]+(b[1]-a[1])*t),Math.round(a[2]+(b[2]-a[2])*t),k)}};
const rxtOff=(p,U,Y,W)=>{const q=(u,y,w,b,m)=>p(u+U,y+Y,w+W,b,m);q.box=(a,b,c,d,e,f,k)=>p.box(a+U,b+Y,c+W,d+U,e+Y,f+W,k);q.disc=(u,y,w,r,k,i)=>p.disc(u+U,y+Y,w+W,r,k,i);q.chest=(u,y,w,f,l)=>p.chest(u+U,y+Y,w+W,f,l);return q};
/* 一棟有斜屋頂的翼樓：o 是 {W 牆,Q 石角,G 窗,R 屋頂,k 屋頂每升一格往內縮幾格,rh 屋頂最高幾格,fl 樓高,bay 窗距,dm 老虎窗間距,op 開口,y0} */
function rxtWing(p,x0,x1,z0,z1,h,o){const{W,Q,G=KWARA,R,k=.55,rh=99,fl=4,bay=4,dm=8,y0=0,op}=o,L=rxtRect(x0,x1,z0,z1);
  for(let y=y0;y<=h;y++)for(const[u,w,t,e]of L){if(op&&op(u,y,w)){p(u,y,w,AIR);continue}const v=rxtMod(y-1,fl),c=rxtMod(t,bay);let b=rxtV(W,u,y,w);if(e===2||y<2||y===h||y===h-1&&c%2===0)b=Q;else if(y<h-1){if(v>=1&&v<=fl-2&&(c===1||c===2&&bay>3))b=G===LITW?G:hash(t,y/fl|0,x0+z0+e)<.07?LITW:G;else if(v===0&&c&&c<3)b=Q}p(u,y,w,b)}
  const a=(x1-x0)/2,d=(z1-z0)/2,m=Math.min(a,d);let i=0;for(;i<rh&&i*k<=m;i++){const s=Math.floor(i*k),q=Math.floor((i+1)*k);for(let u=x0+s;u<=x1-s;u++)for(let w=z0+s;w<=z1-s;w++){const n=Math.min(u-x0-s,x1-s-u,w-z0-s,z1-s-w);if(n<=Math.max(0,q-s-1))p(u,h+1+i,w,rxtV(R,u,i,w))}}
  const s=Math.floor((i-1)*k);for(let u=x0+s;u<=x1-s;u++)for(let w=z0+s;w<=z1-s;w++)p(u,h+i,w,rxtV(R,u,i,w));if(m-s<2)for(const[u,w]of rxtRect(x0+s,x1-s,z0+s,z1-s))if((u+w)%2===0)p(u,h+i+1,w,BXPN+1);
  if(dm){const D=(u,w,ax,s)=>{for(let j=-1;j<=1;j++)for(let y=1;y<=4;y++)for(let q=0;q<3;q++){const U=ax?u-s*q:u+j,V=ax?w+j:w-s*q;p(U,h+y,V,q===0?(j||y===1?Q:G):y===4?rxtV(R,U,y,V):j?W:AIR)}for(let q=0;q<3;q++){p(ax?u-s*q:u,h+5,ax?w:w-s*q,rxtV(R,u,5,w));for(const j of[-1,1])p(ax?u-s*q:u+j,h+4,ax?w+j:w-s*q,rxtV(R,u,4,w))}};
    for(let u=x0+4;u<=x1-4;u+=dm){D(u,z1,0,1);D(u,z0,0,-1)}for(let w=z0+4;w<=z1-4;w+=dm){D(x1,w,1,1);D(x0,w,1,-1)}}}
/* 圓塔加尖錐屋頂 */
function rxtTur(p,U,W,r,h,rh,o){const E=rxtEdge(-r-1,r+1,-r-1,r+1,(a,c)=>Math.hypot(a,c)<=r+.3);for(let y=o.y0||0;y<=h;y++)E.forEach(([a,c],i)=>{const g=Math.atan2(c,a)/6.2832*Math.round(r*1.6);p(U+a,y,W+c,y<2||y>=h-1?o.Q:rxtMod(y-1,o.fl||4)>=1&&rxtMod(y-1,o.fl||4)<=2&&rxtMod(g,1)<.45?(o.G||KWARA):rxtV(o.W,a,y,c))});
  for(let i=0;i<=rh;i++){const q=(r+1)*(1-i/rh);p.disc(U,h+1+i,W,q,(a,c)=>rxtV(o.R,a,i,c),i<2?-1:q-2)}p.box(U,h+rh+1,W,U,h+rh+3,W,BXPN+1)}
/* 一般的現代高樓：樣式 [骨架,玻璃,直條間距,有沒有陽台] */
const RXTS=[[BXCO+2,TGLS,4,0],[BXCO+3,KWARA,2,0],[BXCO,TGLS,3,0],[GOLDL,GOLDL,6,0],[TERRA+2,KWARA,3,0],[BXCO+1,TGLS,5,1],[BXCO,KWARA,6,1],[NCWN,TGLS,8,0]];
function rxtTow(p,x0,x1,z0,z1,h,s,cr=0){const[F,L,n,bal]=RXTS[s],E=rxtRect(x0,x1,z0,z1);for(let y=1;y<=h;y++){const v=y%4;for(const[u,w,t,e]of E)p(u,y,w,y<5?(y===4?F:e===2||t%6===0?F:hash(t>>2,3,x0)<.4?LITW:TGLS):e===2||rxtMod(t,n)===0||v===0||y>h-3?F:hash(t>>1,y>>2,x0+e)<.05?LITW:L);if(bal&&v===0&&y<h-6&&y>6)for(const[u,w,t]of rxtRect(x0-1,x1+1,z0-1,z1+1))if(rxtMod(t,10)>2){p(u,y,w,BXCO);p(u,y+1,w,BXPN)}}
  p.box(x0+1,h,z0+1,x1-1,h,z1-1,BXCO+2);const c=(x0+x1)>>1,d=(z0+z1)>>1;p.box(c-6,h+1,d-5,c+6,h+4,d+5,BXCO+1);if(cr)for(let y=5;y<=cr;y++)p(c,h+y,d,y%6<3?RWOOL:WOOL)}
const rxtLeaf=(put,u,y,w,r,b)=>{for(let a=-r;a<=r;a++)for(let q=-r;q<=r;q++)for(let c=-r;c<=r;c++)if(a*a+q*q*1.4+c*c<r*r+1.2)put(u+a,y+q,w+c,b)};
const rxtPine=(put,u,Y,w,th)=>{for(let y=1;y<=th;y++)put(u,Y+y,w,LOG,1);for(let y=3;y<=th+2;y++){const r=Math.max(0,(th+3-y)*.3)*(y&1?1:.7);for(let a=-3;a<=3;a++)for(let k=-3;k<=3;k++)if(Math.hypot(a,k)<=r+.2)put(u+a,Y+y,w+k,PINE)}};
const rxtDm=(p,U,Y,W,r,h,k)=>{for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++){const d=Math.hypot(a,c);if(d>r+.3)continue;const f=e=>Math.round(h*Math.sqrt(Math.max(0,1-(e/(r+.4))**2))),y=f(d),z=f(d+1.3);for(let q=Math.min(y,z);q<=y;q++)p(U+a,Y+q,W+c,k(a,c,q))}};
const rxtD4=[[1,0],[-1,0],[0,1],[0,-1]],rxtFlt=(p,u,y,w,d,n,h,st,f)=>{const[a,c]=rxtD4[d];for(let i=0;i<n;i++)for(let j=-h;j<=h;j++){const U=u+a*i+c*j,W=w+c*i+a*j;for(let q=1;q<=i;q++)p(U,y+q,W,f);p(U,y+1+i,W,st,d);for(let q=2;q<5;q++)p(U,y+i+q,W,AIR)}};
const rxtNear=(L,x)=>{let b=999,k=0;for(const v of L){const d=Math.abs(x-v);if(d<b){b=d;k=v}}return[b,k]};
const rxtFill=(at,G)=>(u,w,set)=>{const[h,b,t,sl,wt]=at(u,w),Y=G+h,W=G+(wt||0);set(0,BEDROCK);for(let y=1;y<Y;y++)set(y,y>Y-3&&b===GRASS?DIRT:h<0||h>1?BXCO+1:STONE);set(Y,b);if(t===2)for(let y=Y+1;y<W;y++)set(y,WATER);if(sl)set(Y+1,sl)};
const rxtTree=(put,u,Y,w,th,r,b)=>{for(let y=1;y<=th;y++)put(u,Y+y,w,LOG,1);rxtLeaf(put,u,Y+th+1,w,r,b)};
const rxtCar=(p,u,w,ax,k)=>{const a=ax?2:1,b=ax?1:2;p.box(u-a+(ax?0:1),1,w-b+(ax?1:0),u+a-(ax?1:0),1,w+b-(ax?0:1),k);p(u,2,w,SGLASS+4);if(ax)p(u-1,2,w,SGLASS+4);else p(u,2,w-1,SGLASS+4)};
const rxtExtra=(T,X)=>{for(const m of X){m.T=T;m.done=0;T.all.unshift(m)}T.rxtx=X};
{const f=fvTick;let D=null;fvTick=function(){f();const T=fvT;if(T&&T.rxtx&&T.fvD!==D){D=T.fvD;for(const m of T.rxtx)fvJ.push([-1,()=>fvMark(T,m)]);for(const m of T.marks)if(m.pre)fvJ.push([-1,()=>fvMark(T,m)]);for(const m of[...T.all].reverse())if(m.build)fvJ.push([-1,()=>{if(!m.done)thmBuild(T,m)}])}}}// 先全部蓋好再取樣，遠景才不會缺一半；pre 的地標最先取樣，才會用自己的細緻度
/* 地標疊在大建築上面時，一定要先蓋大建築，不然寶箱會被蓋掉 */
const rxtLink=(T,B,X,need)=>{for(const m of T.marks){const f=B[m.k],n=need[m.k]||[];if(f)m.build=p=>{for(const x of X)if(n.includes(x.k)&&!x.done)thmBuild(T,x);f(p)}}};
const rxtLoot=()=>[[EMERALD,3,8,.6],[GINGOT,2,6,.5],[IINGOT,3,7,.5],[BREAD,2,4,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]];
/* ======== 南極 ======== 南半邊是 32 公尺高的冰原，北半邊是結冰的海 */
const RXTP=32,RXTST=[0,90],RXTPO=[0,0],RXTTL=[-260,110],RXTIC=[250,110],RXTHU=[-300,-330],RXTPG=[230,-330],RXTSH=[40,-520],RXTBG=[360,-620];
const rxtHw=x=>{const a=Math.abs(x+4)/61;return x>20?12.5*Math.pow(Math.max(0,1-Math.pow((x-20)/41,2.1)),.75):x<-50?12.5-(-50-x)*.35:12.5};
function rxtSp(u,w){const n=N.b.n2(u/50,w/50),S=SNOWB,e=-150+N.b.n2(u/70,4)*30+N.b.n2(u/13,9)*5;
  if(Math.abs(u)<=6&&w>-284&&w<-140){const t=Math.round(64*clamp((w+280)/128,0,1));return[t>>1,S,1,t&1?BXSL+7:0]}
  if(w>e){if(w<-60)return[RXTP,S,0];const f=thmNear(rxtSW,u,w,0)?0:N.b.n2(u/9,w/26);return[RXTP+(f>.42?1:0),S,1]}
  // 冰山：平頂的一座、尖的兩座
  {const x=u-RXTBG[0],z=w-RXTBG[1],d=Math.pow(Math.abs(x)/118,4)+Math.pow(Math.abs(z)/62,4)+N.b.n2(u/16,w/16)*.16;if(d<1)return[34+(d<.7?1:0),S,3]}
  for(const[a,b,r,h]of[[-250,-640,62,46],[-60,-690,40,27],[560,-430,50,33]]){const d=Math.hypot(u-a,(w-b)*1.3)/r+N.b.n2(u/14,w/14)*.24;if(d<1)return[Math.round(h*Math.pow(1-d,.55)*(1+N.b.n2(u/9+3,w/9)*.25)),hash(u,2,w)<.12?PICE:S,3]}
  // 埃文斯角：黑色的火山地
  {const x=u-RXTHU[0],z=w-RXTHU[1],d=Math.hypot(x/105,z/62)+n*.16;if(d<1){const h=Math.round(2*clamp((1-d)*6,0,1));return[Math.max(Math.abs(x)<22&&Math.abs(z)<20?2:0,h),N.b.n2(u/7,w/7)>.38?S:hash(u,3,w)<.25?BXCO+2:BASALT,1]}}
  // 破冰船和它開出來的水道
  {const x=u-RXTSH[0],z=Math.abs(w-RXTSH[1]);if(x>-58&&x<63&&z<rxtHw(x)+1.6)return[-9,S,2];if(x<=-55&&x>-900&&z<15+n*4)return N.b.n2(u/5,w/5)>.12-(x+900)/9000?[0,PICE,0]:[-9,S,2]}
  if(w<-770+n*30)return N.b.n2(u/11,w/11)>.05?[0,PICE,0]:[-9,S,2];
  const q=N.b.n2(u/8,w/22);return[w>e-26&&q>.1?(q>.3?2:1):q>.62?1:0,q>.62?PICE:S,1]}
const rxtSpC=(u,w,set)=>{const[h,b,t,sl]=rxtSp(u,w),Y=RXTG+h;set(0,BEDROCK);for(let y=1;y<Y;y++)set(y,h>3&&y>RXTG?(y>Y-7?SNOWB:(y+(N.b.n2(u/30,w/30)*4|0))%9===0?BXCO+8:PICE):b===BASALT?BASALT:PICE);set(Y,b);if(t===2)for(let y=Y+1;y<=RXTG;y++)set(y,WATER);if(sl)set(Y+1,sl)};
/* 有山牆的房子，屋脊沿著 u */
function rxtGab(p,x0,x1,z0,z1,h,W,R,s){for(let y=1;y<=h;y++)for(const[u,w,t,e]of rxtRect(x0,x1,z0,z1))p(u,y,w,W);for(let w=z0-1;w<=z1+1;w++){const y=h+Math.round(Math.min(w-z0+1,z1-w+1)*s);for(let u=x0-1;u<=x1+1;u++)p(u,y,w,R);for(const u of[x0,x1])for(let k=h+1;k<y;k++)p(u,k,w,W)}}
/* 旗子：3 公尺高的旗桿，c 是由上到下、由左到右的顏色 */
const rxtFlag=(p,u,w,c)=>{p.box(u,1,w,u,4,w,BXPN+1);p(u+1,4,w,c[0]);p(u+2,4,w,c[1]);p(u+1,3,w,c[2]);p(u+2,3,w,c[3])};
const RXTSB={
  /* 南極站：長 129 公尺，架高在雪面上 5 公尺，兩層樓，四支側翼 */
  stat(p){const W=BXCO+2,D=BXCO+9,I=IRONBLK,box=(a,b,c,d)=>{for(let y=5;y<=14;y++)for(const[u,w,t,e]of rxtRect(a,b,c,d))p(u,y,w,y===5||y===14||y===9?I:e===2?D:(y===7||y===11||y===12)&&rxtMod(t,5)>2?GLASS:W);for(let u=a+1;u<b;u++)for(let w=c+1;w<d;w++){p(u,5,w,BXCO+1);p(u,9,w,BXCO+1);p(u,14,w,W)}for(let u=a+2;u<=b-2;u+=9)for(const w of[c+2,d-2])p.box(u,1,w,u,4,w,I)};
    box(-64,64,-6,7);for(const x of[-64,-24,10,50])box(x,x+14,7,36);for(const x of[-64,-24,10,50])p.box(x+1,6,7,x+13,13,7,AIR),p.box(x+1,9,7,x+13,9,7,BXCO+1);
    // 迎風面：下緣往內收，讓風把雪吹走
    for(let u=-63;u<=63;u++){p(u,5,-6,AIR);p(u,5,-5,I);p(u,6,-6,BXSL+9)}
    // 走道和房間：一樓餐廳、溫室、醫務室，二樓寢室
    for(const y of[5,9]){for(let u=-60;u<=60;u+=8)p(u,y+4,1,GLOW);for(let u=-56;u<=56;u+=8){if(Math.abs(u)<24&&y===5)continue;p.box(u,y+1,3,u,y+3,6,BXCO+1)}for(let u=-56;u<=56;u+=8){if(Math.abs(u)<24&&y===5||Math.abs(u+52)<8||Math.abs(u+16)<9||Math.abs(u-18)<9||Math.abs(u-56)<8)continue;p.box(u+2,y+1,5,u+3,y+1,6,y===9?BWOOL:BXWD+1)}}
    for(let u=-21;u<=21;u+=6)for(const w of[-3,4]){p.box(u,6,w,u+2,6,w,BXWD+1);p(u,6,w+1,BXST+2,3);p(u+2,6,w+1,BXST+2,3)}
    for(let w=11;w<=33;w+=3)for(const s of[-62,-55]){p.box(s,6,w,s+3,6,w,GRASS);for(let k=0;k<4;k++)p(s+k,7,w,k%2?BUSH:FLOWER_R);p(s+1,8,w,NEON+4)}for(let w=12;w<=32;w+=5){p.box(-22,6,w,-19,7,w,BXCO+1);p.box(-14,6,w,-12,6,w,BXWD+1);p.box(12,6,w,15,8,w,BOOKSH);p.box(52,6,w,53,7,w+1,BARREL);p.box(58,6,w,61,6,w+1,FURNACE)}for(const x of[-57,-17,17,57])for(let w=12;w<36;w+=8){p(x,9,w,GLOW);p(x,13,w,GLOW)}
    // 兩座樓梯和東側的圓筒樓梯塔
    for(const s of[-1,1]){const u=s*34;p.box(Math.min(u,u+s*6),6,-7,Math.max(u,u+s*6),8,-6,AIR);for(let i=0;i<5;i++)for(let k=0;k<3;k++){p(u+s*k,1+i,-12+i,BXST,2);if(i)p.box(u+s*k,1,-12+i,u+s*k,i,-12+i,I)}p.box(Math.min(u,u+s*2),5,-7,Math.max(u,u+s*2),5,-5,BXCO+1);p.box(Math.min(u+s*3,u+s*6),6,-6,Math.max(u+s*3,u+s*6),8,-6,W)}
    p.box(-46,9,-4,-42,9,-2,AIR);for(let i=0;i<4;i++)for(let w=-4;w<=-3;w++)p(-46+i,6+i,w,BXST,0);p.box(-46,9,-4,-43,9,-3,AIR);p(-43,9,-4,BXST,0);p(-43,9,-3,BXST,0);
    for(let y=1;y<=21;y++)p.disc(69,y,0,4,I,y===21?-1:3);p.box(64,6,-1,66,8,1,AIR);p.box(64,5,-1,70,5,1,BXCO+1);p(68,8,0,GLOW);for(const y of[7,12,17])p.box(69,y,4,69,y+1,4,GLASS);
    for(const x of[-40,0,40]){p.box(x,15,3,x+3,16,6,I);p.box(x+1,17,4,x+1,22,4,BXPN+1)}p.chest(-59,6,33,2,2);p.chest(20,6,33,2,1);p.chest(-60,10,-4,0,1)},
  /* 典禮用的南極點：紅白條紋的矮柱頂著銀球，旁邊十二面旗子 */
  pole(p){for(let a=-6;a<=6;a++)for(let b=-6;b<=6;b++)if(Math.hypot(a,b)<6.4&&Math.hypot(a,b)>5.4)p(a,0,b,BXCO+1);p(0,1,0,BXCO+4);p(0,2,0,BXCO);p(0,3,0,IRONBLK);
    const B=BWOOL,R=RWOOL,W=WOOL,Y=YWOOL,G=GWOOL,K=BXCO+3,L=BXCO+8,F=[[L,L,W,Y],[B,R,B,B],[K,Y,Y,R],[W,B,W,R],[B,W,B,R],[W,R,W,W],[B,R,B,B],[R,B,R,W],[G,Y,R,G],[R,Y,R,R],[B,W,R,B],[B,R,B,W]];F.forEach((c,i)=>{const a=.15+i/11*2.84;rxtFlag(p,Math.round(Math.cos(a)*14)-1,Math.round(Math.sin(a)*14),c)});
    // 地理南極點：每年一月一日重新量一次位置，舊的標誌排成一排
    p(44,1,-24,BXCO+12);p(44,2,-24,GOLDL);p.box(48,1,-24,48,2,-24,BXWD+1);p.box(51,1,-24,51,2,-24,BXWD+1);p.box(48,3,-24,51,4,-24,BXCO);p.box(49,4,-24,50,4,-24,BXCO+4);rxtFlag(p,40,-24,[B,R,W,R]);for(let k=1;k<8;k++)p(44+k*2,1,-24+k*10>40?40:-24+k*10,BXPN+1);p.chest(47,1,-20,3,1);p.chest(6,1,-10,2,1)},
  /* 南極望遠鏡：10 公尺的碟面 */
  tele(p){const W=BXCO+1,I=IRONBLK;for(let y=1;y<=8;y++)for(const[u,w,t,e]of rxtRect(-14,14,4,20))p(u,y,w,y===8||e===2?I:y%4===2&&rxtMod(t,5)>2?GLASS:BXCO+9);p.box(-14,8,4,14,8,20,W);p.box(-13,0,5,13,0,19,W);p.box(-1,1,4,1,3,4,AIR);p.disc(0,1,-6,5,W);for(let y=2;y<=7;y++)p.disc(0,y,-6,3,BXCO+2);p.box(-3,8,-9,3,11,-3,W);
    for(let a=-5;a<=5;a++)for(let b=-5;b<=5;b++){const q=a*a+b*b;if(q<=27)for(let k=0;k<2;k++)p(a,14+b,Math.round(-13+3-q*.13)+k+1,k?W:BXCO)}for(const s of[-4,4])rxtLine(p,[s,14,-11],[0,14,-18],BXPN+1);p.box(-1,13,-19,1,15,-18,I);for(let i=0;i<3;i++)for(const w of[8,14])p.box(-10+i*8,1,w,-8+i*8,2,w,i===1?BXCO+3:I);for(const u of[-8,0,8])p(u,7,12,GLOW);p.chest(9,1,16,1,2);p.chest(-7,1,-6,1,1)},
  /* 冰立方實驗室：兩座圓塔夾著小樓，下面的冰裡埋著一公里深的偵測器 */
  cube(p){const I=IRONBLK;for(const s of[-1,1]){for(let y=1;y<=14;y++)p.disc(s*10,y,0,3.4,I,y===14?-1:2.4);p.disc(s*10,15,0,2.4,BXCO+1)}for(let y=4;y<=12;y++)for(const[u,w,t,e]of rxtRect(-7,7,-5,5))p(u,y,w,y===4||y===12||e===2?I:y===7||y===10?(rxtMod(t,4)===1?GLASS:BXCO+9):BXCO+9);p.box(-6,4,-4,6,4,4,BXCO+1);p.box(-6,8,-4,6,8,4,BXCO+1);p.box(-7,12,-5,7,12,5,I);for(const u of[-6,0,6])for(const w of[-4,4])p.box(u,1,w,u,3,w,I);
    for(let i=0;i<4;i++)for(let k=-1;k<=1;k++){p(k,1+i,-9+i,BXST,2);if(i)p.box(k,1,-9+i,k,i,-9+i,I)}p.box(-1,5,-5,1,7,-5,AIR);for(let u=-5;u<=5;u+=2)p.box(u,5,3,u,6,3,u%4?BXCO+3:I);p(0,8,0,GLOW);for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++)if((a+b)%2===0&&Math.abs(b)>1)p(a*9,1,b*9,BXPN+1),p(a*9,2,b*9,(a+b)%4?RWOOL:YWOOL);p.chest(5,5,0,1,2);p.chest(-5,5,0,0,1)},
  /* 史考特小屋：1911 年的木屋，15×8 公尺 */
  hut(p){const W=BXWD+1,D=BXWD+9;p.box(-7,0,-4,7,0,3,W);rxtGab(p,-7,7,-4,3,3,W,BXCO+2,.7);p.box(-8,1,-2,-8,2,1,D);for(const u of[-4,3])for(const w of[-4,3])p(u,2,w,GLASS);p(7,2,-1,GLASS);p.box(-7,1,0,-7,2,0,AIR);p.box(-8,1,0,-8,2,0,AIR);p.box(-10,1,-4,-9,3,-4,D);p.box(-10,1,3,-9,3,3,D);p.box(-10,4,-4,-9,4,3,BXCO+2);p.box(-10,1,-3,-10,3,-1,D);
    // 裡面：長桌、上下鋪、火爐、補給箱
    p.box(-1,1,-1,4,1,-1,W);for(let u=-1;u<=4;u+=2)p(u,1,-2,BXWD);for(let u=1;u<=5;u+=2){p(u,1,2,WOOL);p(u,3,2,BXCO+12);p(u+1,1,2,BWOOL)}p(-6,1,-3,FURNACE);p.box(-6,2,-3,-6,8,-3,BXCO+3);p.box(-4,1,-3,-2,1,-3,BARREL);p.box(-4,2,-3,-3,2,-3,BOOKSH);p.box(-3,1,1,-3,2,2,W);p(6,1,-3,BOOKSH);p(6,2,-3,BOOKSH);p(2,4,0,GLOW);p(-4,4,0,GLOW);
    for(let u=-6;u<=6;u++){p(u,1,5,hash(u,1,2)<.7?BARREL:W);if(hash(u,2,2)<.5)p(u,2,5,BXWD+1)}p.box(-6,1,-8,6,1,-8,D);p.box(-6,2,-8,-6,3,-5,D);p.box(6,2,-8,6,3,-5,D);p.box(-6,4,-8,6,4,-5,BXCO+2);
    // 雪橇和山丘上的十字架
    p.box(-15,1,6,-12,1,6,BXWD+1);p.box(-15,2,6,-14,2,6,BARREL);p.box(16,1,14,16,4,14,D);p.box(15,3,14,17,3,14,D);p.chest(5,1,0,1,2);p.chest(-12,1,-6,0,1)},
  /* 皇帝企鵝的棲地：靠冰崖擋風，旁邊有研究人員的帳篷 */
  rook(p){for(const[u,w,c]of[[-30,14,RWOOL],[-38,20,YWOOL]]){for(let i=0;i<4;i++)for(let a=-2;a<=2;a++){p(u-3+i,1+i,w+a,c);p(u+3-i,1+i,w+a,c)}for(let i=0;i<3;i++)p.box(u-2+i,1,w+2,u+2-i,1+i,w+2,c),p.box(u-2+i,1,w-2,u+2-i,1+i,w-2,c);p.box(u,1,w-2,u,2,w-2,AIR);p(u+1,1,w+1,LANTERN)}for(let k=0;k<26;k++){const a=k*.2417,r=24+3*Math.sin(k*2.1),u=Math.round(Math.cos(a)*r)+8,w=Math.round(Math.sin(a)*r);if(k%4)p.box(u,1,w,u+1,1+k%2,w,k%3?SNOWB:PICE)}p.box(-34,1,8,-33,1,9,BARREL);p.box(-24,1,8,-24,2,8,BXPN+1);p(-24,3,8,BXCO+3);p.chest(-30,1,13,2,1);p.chest(-18,1,18,2,1)},
  /* 破冰船：長 122、寬 25、桅杆頂離水面 42 公尺。船頭朝 +u，y=0 是冰面 */
  ship(p){const R=BXCO+4,W=BXCO,K=BXCO+1,B=BXPN+1,Y=9;for(let y=-6;y<=Y;y++)for(let x=-59;x<=62;x++){const hw=rxtHw(x)*(y<0?1+y*.06:1)-(x>20?(Y-y)*(x-20)*.012:0),h=Math.floor(hw);if(h<0)continue;for(let z=-h;z<=h;z++){const o=Math.abs(z)>=h-1||y===-6||y===Y||x===-59||x>59;p(x,y,z,y===Y?BXCO+2:!o?AIR:x>24&&x-y*.6<34&&x-y*.6>28?(y>-1?W:R):R)}}
    for(let x=-59;x<=61;x++){const h=Math.floor(rxtHw(x));for(const s of[-1,1])p(x,Y+1,s*h,x>26?R:B);if(x>26)for(const s of[-1,1])p(x,Y+1,s*Math.max(0,h-1),h-Math.floor(rxtHw(x+1))>1?R:AIR)}
    // 白色船樓四層，最上面是駕駛台
    for(let y=10;y<=21;y++)for(const[u,w,t,e]of rxtRect(-14,20,-8,8))p(u,y,w,rxtMod(y,4)===0&&e!==2&&rxtMod(t,4)===1?GLASS:W);for(const y of[13,17,21]){p.box(-13,y,-7,19,y,7,K)}p.box(-14,21,-11,21,21,11,K);for(let y=22;y<=25;y++)for(const[u,w,t,e]of rxtRect(4,20,-9,9))p(u,y,w,y===25||e===2||y===22?W:GLASS);p.box(4,25,-9,20,25,9,K);for(const[u,w]of rxtRect(-14,21,-11,11))if(u<4||Math.abs(w)===11||u===21)p(u,22,w,B);p.box(4,22,-1,4,23,1,AIR);p.box(18,22,-5,18,22,5,BXCO+3);p(12,24,0,GLOW);p(17,22,0,BXWD+1);p.box(12,22,-7,14,22,-6,BXWD+1);
    // 兩支煙囪、桅杆、吊臂、直升機甲板
    for(const s of[-1,1]){p.box(-12,22,s*4-1,-8,28,s*4+1,SANDSTONE);p.box(-12,29,s*4-1,-8,29,s*4+1,BXCO+3)}p.box(2,22,0,2,42,0,W);for(const y of[30,35,39])p.box(2,y,-3,2,y,3,B);p.box(1,26,-1,3,32,1,W);p.disc(8,26,0,2,W);p.disc(8,27,0,2,W);p.disc(8,28,0,1,W);for(const s of[-1,1]){p.box(-20,10,s*8,-20,18,s*8,YWOOL);rxtLine(p,[-20,18,s*8],[-30,22,s*6],YWOOL)}for(const s of[-1,1])for(const x of[-10,-3])p.box(x,14,s*10,x+5,15,s*10,BXCO+5),p(x+1,13,s*9,B);
    for(let a=-8;a<=8;a++)for(let b=-8;b<=8;b++){const q=Math.hypot(a,b);if(q>6.6&&q<7.6||Math.abs(a)===3&&Math.abs(b)<4||b===0&&Math.abs(a)<3)p(-42+a,Y,b,W)}p.box(-15,10,-6,-14,14,6,W);p.box(-14,10,-1,-14,12,1,AIR);p.box(-15,10,-1,-15,12,1,AIR);p.box(-12,10,-6,-4,10,-5,BXWD+1);p.box(0,10,3,10,10,3,BXWD+1);for(let u=0;u<=10;u+=2)p(u,10,4,BXST+2,3);for(const u of[-8,2,12])p(u,13,0,GLOW);
    p.box(40,10,-2,42,11,2,BXCO+2);p.box(50,10,-1,51,10,1,BXCO+3);
    // 往駕駛台的外側樓梯、往冰面的登船梯
    p.box(-13,21,9,-1,21,11,AIR);for(let i=0;i<12;i++)for(const w of[9,10]){p(-13+i,10+i,w,BXST+10,0);if(i)p(-13+i,9+i,w,W)}for(let u=-14;u<0;u++){p(u,22,11,AIR);p(u,22,8,B)}p.box(0,22,11,0,22,11,B);p.box(-3,13,9,-1,16,11,AIR);for(let i=9;i<12;i++)for(const w of[9,10]){p(-13+i,10+i,w,BXST+10,0);p(-13+i,9+i,w,W)}
    for(let i=0;i<9;i++)for(const w of[14,15]){p(-34+i,1+i,w,BXST,0);if(i)p(-34+i,i,w,IRONBLK)}p.box(-25,Y,12,-23,Y,15,K);p.box(-25,10,12,-23,12,13,AIR);p.box(-36,0,14,-33,0,17,SNOWB);p.chest(8,22,5,1,2);p.chest(16,10,-5,1,1);p.chest(-52,10,0,0,1)},
  /* 平頂冰山：從中間的藍冰隧道走進去 */
  berg(p){for(let w=-74;w<=74;w++){const c=Math.round(8*Math.sin(w/22));for(let a=-8;a<=8;a++)for(let y=1;y<=16;y++){const q=Math.hypot(a/7.4,(y-1)/14);if(q<1)p(c+a,y,w,AIR);else if(q<1.2)p(c+a,y,w,hash(c+a,y,w)<.05?SEALAN:hash(a,y>>1,w)<.5?BXCO+8:PICE)}for(let a=-8;a<=8;a++)p(c+a,0,w,PICE)}
    for(let u=20;u<=44;u++)for(let y=1;y<=9;y++)for(let w=-12;w<=12;w++){const q=Math.hypot((u-30)/13,(y-1)/9,w/11);if(q<1)p(u,y,w,AIR);else if(q<1.18&&y>1)p(u,y,w,hash(u,y,w)<.07?SEALAN:BXCO+8)}p.box(4,1,-2,20,4,2,AIR);p.disc(32,0,0,6,BXCO+8);for(const[a,b,h]of[[36,-6,4],[27,6,3],[38,5,5],[25,-6,3]])for(let y=1;y<=h;y++)p(a,y,b,PICE);p.chest(38,1,0,1,2);p.chest(Math.round(8*Math.sin(-50/22)),1,-50,2,1)}
};
/* 冰原上的小東西：油桶、旗桿路、雪上車、飛機 */
function rxtCamp(p){for(let u=-240;u<=240;u+=20)if(Math.abs(u)>24&&Math.abs(Math.abs(u)-34)>6){p.box(u,1,-14,u,2,-14,BXPN+1);p(u,3,-14,u%40?RWOOL:GWOOL)}for(let i=0;i<9;i++)for(let k=0;k<3;k++)p(-120+i*2,1,60+k*2,BARREL);for(const[u,w]of[[-90,30],[96,36]]){p.box(u-2,1,w-1,u+2,1,w+1,BXCO+3);p.box(u-2,2,w-1,u+2,3,w+1,RWOOL);p.box(u+1,3,w-1,u+2,3,w+1,GLASS)}
  // 滑雪板運輸機：長 30、翼展 40
  const X=150,Z=-60,W=BXCO+1;for(let x=-15;x<=14;x++){const r=x>10?2-(x-10)*.4:x<-6?2-(-6-x)*.12:2.3;for(let y=-2;y<=2;y++)for(let z=-2;z<=2;z++){const q=Math.hypot(y,z);if(q<=r&&q>r-1.2)p(X+x,4+y+(x<-6?1:0),Z+z,x>10&&y>0?GLASS:x<-9?BXCO+5:W)}}p.box(X,6,Z-20,X+3,6,Z+20,W);for(const z of[-20,20])p.box(X,6,Z+z-1,X+3,6,Z+z+1,BXCO+5);for(const z of[-11,-5,5,11]){p.box(X+3,5,Z+z,X+6,5,Z+z,BXCO+2);p.box(X+7,4,Z+z,X+7,6,Z+z,BXCO+3)}p.box(X-15,6,Z,X-11,11,Z,BXCO+5);p.box(X-15,7,Z-6,X-12,7,Z+6,W);for(const z of[-3,3])p.box(X-3,1,Z+z,X+4,1,Z+z,BXCO+2);p.box(X+8,1,Z,X+10,1,Z,BXCO+2)}
const RXTSX=[{k:'_camp',u:0,w:0,r:0,nf:1,br:260,lod:2,g:RXTG+RXTP,build:rxtCamp}];
const rxtSW=thmAdd({k:'southp1',real:1,H:112,n:'真實比例・南極',sn:'南極站通行證',d:'南極站、典禮用的南極點、史考特小屋、企鵝、冰山和破冰船，太陽整天都不下山',in:'前面是插著十二面旗子的南極點，後面是架高的南極站',R:900,G:RXTG,sp:[0,-26,Math.PI,.02],fr:[-6,-28],fb:BXCO+8,pad:4,col:rxtSpC,trees:()=>{},night:.062,sky(){matO.uniforms.tint.value.setRGB(.8,.86,.95)},
 marks:[{k:'pole',n:'南極點',h:'冰原上插滿旗子的地方，紅白柱子頂著銀球',u:RXTPO[0],w:RXTPO[1],r:18,br:66,nf:1,lod:2,pre:1,g:RXTG+RXTP,a:[0,-12]},{k:'stat',n:'南極站',h:'架高在雪上的長樓，從正面兩座樓梯上去',u:RXTST[0],w:RXTST[1],r:40,br:76,nf:1,lod:2,pre:1,g:RXTG+RXTP,a:[35,-16]},{k:'tele',n:'南極望遠鏡',h:'冰原西邊，碟面直徑 10 公尺',u:RXTTL[0],w:RXTTL[1],r:22,br:26,nf:1,lod:2,pre:1,g:RXTG+RXTP,a:[8,-14]},{k:'cube',n:'冰立方實驗室',h:'冰原東邊，偵測器埋在腳下的冰裡',u:RXTIC[0],w:RXTIC[1],r:20,br:42,nf:1,lod:2,pre:1,g:RXTG+RXTP,a:[0,-14]},{k:'hut',n:'史考特小屋',h:'冰崖下的西岸，黑色火山地上的老木屋',u:RXTHU[0],w:RXTHU[1],r:16,br:22,nf:1,lod:2,pre:1,g:RXTG+2,a:[-14,1]},{k:'rook',n:'企鵝棲地',h:'冰崖下的東岸，皇帝企鵝聚在海冰上',u:RXTPG[0],w:RXTPG[1],r:34,br:44,nf:1,lod:2,pre:1,a:[-20,-6]},{k:'ship',n:'破冰船',h:'北邊的海冰上，紅色大船停在自己開出的水道裡',u:RXTSH[0],w:RXTSH[1],r:62,br:68,nf:1,lod:2,pre:1,a:[-38,16]},{k:'berg',n:'平頂冰山',h:'破冰船東邊，中間有藍色的冰隧道',u:RXTBG[0],w:RXTBG[1],r:70,br:80,nf:1,lod:2,pre:1,a:[-2,76]}],
 zone:(u,w)=>w>-170?'南極冰原':u<-180&&w>-420?'埃文斯角':w<-430?'浮冰海面':'海冰',loot:rxtLoot,
 onStamp(n,N){if(n===N)achieve('rxtsp')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#9cc8f0',0,0,120,72);R('#fff6d8',98,12,8,8);R('#f4f8fc',0,46,120,26);R('#d4e4f4',0,58,120,3);R('#5a6478',20,28,80,12);R('#a8b4c4',20,26,80,2);for(let i=0;i<14;i++)R('#d8ecf8',24+i*5.4,32,3,3);for(let i=0;i<9;i++)R('#7a8494',24+i*9,40,2,6);R('#e03838',58,52,3,4);R('#fff',58,56,3,3);R('#e03838',58,59,3,4);R('#c8d4e0',57,47,5,5);const C=['#3868c8','#d83838','#e8c040','#38a050'];for(let i=0;i<8;i++){const x=12+i*13+(i>3?6:0);R('#606878',x,50,1,14);R(C[i%4],x+1,50,6,4)}}});
rxtExtra(rxtSW,RXTSX);rxtLink(rxtSW,RXTSB,RXTSX,{pole:['_camp'],stat:['_camp'],cube:['_camp'],tele:['_camp']});
ACHV.push(['rxtsp','最南的腳印','在真實比例的南極走遍每個景點']);
/* ======== 月球 ======== 平原在 380 公尺高，西邊是 370 公尺深的哈德利溪；東邊是阿波羅 11 號的登月地點 */
const RXTM=380,RXTEA=[500,0],RXTLW=[560,4],RXTWC=[994,0],RXTFA=[40,50],RXTRV=[-112,0],RXTCOL=RXTG+RXTM;
const rxtRc=w=>-760+140*Math.sin(w/420)+40*Math.sin(w/170+1);
const rxtCr=(d,R,D)=>{const r=d/R;return r<1?D*(1.25*r*r-1):r<1.8?D*.25*((1.8-r)/.8)**2:0};
/* 平坦的地方：登月小艇和觀景點旁邊不放小坑 */
const rxtFlat=(u,w)=>{let k=1;for(const[a,b,r]of[[RXTEA[0],RXTEA[1],34],[RXTFA[0],RXTFA[1],34],[RXTRV[0],RXTRV[1],16],[RXTWC[0]-104,0,9]])k=Math.min(k,clamp((Math.hypot(u-a,w-b)-r)/22,0,1));return k};
/* 小隕石坑：大小兩種格子，每格記住會碰到它的坑 */
const RXTPT=[[110,10,30,1],[34,3,8,2]],rxtPM=[new Map(),new Map()];
function rxtPit(k,a,b){const M=rxtPM[k],K0=(a+500)*2000+b;let L=M.get(K0);if(L)return L;const[g,r0,r1,s]=RXTPT[k];L=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const A=a+i,B=b+j;if(hash(A,s,B)>.72)continue;const R=r0+(r1-r0)*hash(A,s+3,B)**2,x=(A+.2+.6*hash(A,s+5,B))*g,z=(B+.2+.6*hash(A,s+7,B))*g,m=R*1.8;if(x+m>a*g&&x-m<(a+1)*g&&z+m>b*g&&z-m<(b+1)*g)L.push([x,z,R])}M.set(K0,L);return L}
function rxtAp(u,w){const f=rxtFlat(u,w);let h=0;
  if(f)for(let k=0;k<2;k++)for(const[x,z,R]of rxtPit(k,Math.floor(u/RXTPT[k][0]),Math.floor(w/RXTPT[k][0]))){const d=Math.hypot(u-x,w-z);if(d<R*1.8)h+=rxtCr(d,R,R*.3)}
  h=(h+N.b.n2(u/90,w/90)*3+N.b.n2(u/24,w/24)*.7)*f;
  h+=rxtCr(Math.hypot(u-RXTLW[0]-10,w-RXTLW[1]),15,4);const dw=Math.hypot(u-RXTWC[0],w-RXTWC[1]);if(dw<170)h=h*clamp((dw-90)/60,0,1)+rxtCr(dw,92,30);
  // 哈德利溪
  const d=Math.abs(u-rxtRc(w)),x=(d-70)/530;let y=RXTM+h,b=MDUST;if(d<680){const t=clamp(x,0,1),s=x<0?1:1-t,k=370*(s<.06?s*s/.12:s-.03)/.97;y=RXTM+h*(d<600?.35+.65*t:1)-k;if(k>8&&k<75&&N.b.n2(u/18,w/18+Math.floor(k/7)*5)>-.1)b=k%7<2.6?BXCO+2:MROCK;else if(k>75&&N.b.n2(u/13,w/13)>.35)b=MROCK}
  if(b===MDUST&&N.b.n2(u/6,w/6)>.52)b=MROCK;return[Math.round(y),b,3]}
const rxtApC=(u,w,set)=>{const[h,b]=rxtAp(u,w),Y=RXTG+h;set(0,BEDROCK);for(let y=1;y<Y;y++)set(y,y>Y-3?MDUST:MROCK);set(Y,b)};
globalThis.RXTAP=rxtAp;
/* 大石頭：溪谷裡和大隕石坑邊比較多 */
function rxtRock(u,w,put){const q=hash(u,7,w);if(q>.004)return;const d=Math.abs(u-rxtRc(w)),k=Math.hypot(u-RXTWC[0],w-RXTWC[1]),m=d<600?.0022+(d<120?.0012:0):k>70&&k<150?.004:.0004;if(q>m||rxtFlat(u,w)<.5||thmNear(rxtMW,u,w,4))return;const r=.6+hash(u,3,w)**4*3.4,Y=RXTG+rxtAp(u,w)[0],c=Math.ceil(r);for(let a=-c;a<=c;a++)for(let b=-c;b<=c;b++)for(let y=-1;y<=c;y++)if(Math.hypot(a*(.8+hash(u,4,w)*.4),y*1.2,b)<=r)put(u+a,Y+1+y,w+b,hash(u+a,y,w+b)<.3?BXCO+2:MROCK)}
/* 地形高度，相對於平原 */
const rxtH=(u,w)=>rxtAp(u,w)[0]-RXTM;
/* 腳印和車輪印：把表面換成深色 */
const rxtTrk=(p,U,W,L,two)=>{for(let i=1;i<L.length;i++){const[a,b]=L[i-1],[c,d]=L[i],n=Math.ceil(Math.hypot(c-a,d-b)),x=(d-b)/n,z=-(c-a)/n;for(let k=0;k<=n;k++){const u=a+(c-a)*k/n,w=b+(d-b)*k/n;if(two)for(const s of[-1,1]){const e=Math.round(u+x*s),f=Math.round(w+z*s);p(e,rxtH(U+e,W+f),f,BXCO+2)}else if(k%2===0){const s=k%4?.6:-.6,e=Math.round(u+x*s),f=Math.round(w+z*s);p(e,rxtH(U+e,W+f),f,BXCO+2)}}}};
/* 登月小艇：高 7 公尺，腳架寬 9 公尺。梯子朝 −u */
function rxtLm(p){const Y=GOLDL,K=BXCO+3,G=BXCO+1,D=BXCO+2;for(let y=2;y<=3;y++)for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++)if(Math.abs(a)+Math.abs(c)<4)p(a,y,c,y===3&&(a+c)&1?TERRA:Y);p(0,1,0,D);for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]]){p(a*3,3,c*3,Y);p(a*3,2,c*3,BXPN+1);p(a*4,2,c*4,Y);p(a*4,1,c*4,Y)}
  for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++){const q=Math.abs(a)+Math.abs(c);if(q<4&&Math.abs(c)<3)p(a,4,c,a===-2&&Math.abs(c)<2?G:(a+c)%3===0?K:G);if(q<4&&Math.abs(c)<2||q<3)p(a,5,c,a===-2&&Math.abs(c)===1?KWARA:q===3?K:G);if(q<3&&Math.abs(c)<2)p(a,6,c,a===-1?G:K)}p(-2,4,0,K);p(0,7,0,D);p(1,7,1,BXPN+1);p(1,7,-1,BXSL+9);for(const s of[-1,1])p(1,5,s*3,D);p(-3,3,0,D);p(-3,4,0,BXPN+1)}
/* 國旗：2.4 公尺高，橫桿撐著 */
const rxtUs=(p,u,w)=>{p.box(u,1,w,u,3,w,BXPN+1);p(u,3,w+1,BWOOL);p(u,3,w+2,RWOOL);p(u,2,w+1,RWOOL);p(u,2,w+2,WOOL)};
const RXTAB={
  /* 阿波羅 11 號：登月小艇、旗子、攝影機、反射鏡和地震儀 */
  eagle(p){rxtLm(p);p(-4,3,0,BXPN+1);rxtUs(p,-7,-6);p(-13,1,-12,BXPN+1);p(-13,2,-12,BXCO);p(-4,1,5,BXPN+1);p(-4,2,5,IRONBLK);p(2,1,21,KWARA);p(3,1,21,IRONBLK);p(6,1,28,GOLDL);p(5,1,28,SOLAR);p(7,1,28,SOLAR);p(6,2,28,BXPN+1);
    const L=(...a)=>rxtTrk(p,RXTEA[0],RXTEA[1],a);L([-5,0],[-7,-5],[-13,-11]);L([-5,0],[-5,4],[0,10],[3,20],[6,27]);L([-5,1],[-9,3],[-12,-2],[-8,-6]);L([4,6],[2,12]);L([3,6],[20,5],[40,3],[54,3]);p.chest(8,1,-4,0,1);p.chest(4,1,24,3,2)},
  /* 小西隕石坑：直徑 30 公尺，離登月小艇 60 公尺 */
  lwest(p){const c=[10,0];p.box(-6,rxtH(RXTLW[0]-6,RXTLW[1])+1,0,-6,rxtH(RXTLW[0]-6,RXTLW[1])+1,0,BXCO+2);p.chest(c[0],rxtH(RXTLW[0]+c[0],RXTLW[1])+1,0,1,2);for(const[a,b]of[[6,4],[13,-3],[9,-6]])p(a,rxtH(RXTLW[0]+a,RXTLW[1]+b)+1,b,MROCK)},
  /* 西隕石坑：直徑 180 公尺、深 30 公尺。這個點在西側坑緣 */
  west(p){const U=RXTWC[0]-104,q=(u,w)=>rxtH(u,w)-5;for(let a=-5;a<=5;a++)for(let b=-5;b<=5;b++)if(Math.hypot(a,b)<5.4)p(a,q(U+a,b),b,BXCO+2);p.chest(-3,q(U-3,3)+1,3,0,1);p.chest(104,q(RXTWC[0],0)+1,0,1,2);for(let k=0;k<24;k++){const a=k*.2618+hash(k,1,1)*.2,r=72+hash(k,2,1)*30,u=Math.round(104+Math.cos(a)*r),w=Math.round(Math.sin(a)*r),g=1+(hash(k,3,1)*3|0),y=q(U+u,w);if(Math.hypot(u,w)<9)continue;for(let i=-g;i<=g;i++)for(let j=-g;j<=g;j++)for(let z=0;z<=g+1;z++)if(Math.hypot(i,j,z*.9)<=g+.3)p(u+i,y+z,w+j,hash(u+i,z,w+j)<.3?BXCO+2:MROCK)}},
  /* 阿波羅 15 號的登月小艇和科學儀器 */
  falcon(p){rxtLm(p);rxtUs(p,-8,4);for(const[a,b]of[[16,12],[20,8],[21,16],[26,13]]){p(a,1,b,GOLDL);p(a+1,1,b,SOLAR);rxtLine(p,[14,0,14],[a,0,b],BXCO+3)}p(14,1,14,IRONBLK);p(14,2,14,BXPN+1);p(24,1,20,KWARA);p.box(9,1,-10,9,2,-10,BXPN+1);for(let k=0;k<5;k++)p(12+k,0,-9+(k&1),BXCO+3);
    const L=(...a)=>rxtTrk(p,RXTFA[0],RXTFA[1],a);L([-5,0],[-8,5]);L([-4,2],[2,8],[13,13],[20,11]);L([13,13],[10,-8]);rxtTrk(p,RXTFA[0],RXTFA[1],[[-6,-4],[-30,-14],[-70,-26],[-110,-40],[-142,-47]],1);p.chest(6,1,5,0,1);p.chest(18,1,14,3,2)},
  /* 哈德利溪東側邊緣：月球車 3 公尺長 */
  rover(p){const K=BXCO+3,G=BXCO+1;for(const a of[-1,1])for(const c of[-1,1]){p(a+6,1,c+4,K)}p(6,1,4,G);p(6,1,3,G);p(6,1,5,G);p(5,1,4,IRONBLK);p(7,1,4,IRONBLK);p(6,2,3,BXSL+9);p(6,2,5,BXSL+9);p(7,2,4,BXPN+1);p(7,3,4,GOLDL);p(5,2,4,TERRA);p(7,2,5,BXPN);
    for(let i=-7;i<=7;i++)if(i%7===0)p(-9,rxtH(RXTRV[0]-9,i)+1,i,MROCK);rxtTrk(p,RXTRV[0],RXTRV[1],[[10,3],[7,3]],1);p.chest(2,1,-4,3,1)},
  /* 溪谷底部，比平原低 370 公尺 */
  floor(p){const U=RXTFL[0],q=(u,w)=>rxtH(U+u,w)+370;for(const[a,b,r]of[[12,8,4],[-14,-6,5],[4,-16,3],[-9,14,3],[20,-10,3]]){const y=q(a,b);for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)for(let z=0;z<=r;z++)if(Math.hypot(i,j*1.1,z*1.3)<=r+.2)p(a+i,y+z,b+j,hash(a+i,z>>1,b+j)<.35?BXCO+2:MROCK)}p.chest(5,q(5,0)+1,0,1,2)}
};
const RXTFL=[Math.round(rxtRc(0)),0];
/* 天空：全黑、有星星。太陽低低地掛在東邊，地球大小照實際的視角（約 2 度） */
let rxtEr=null,rxtSd=null;
function rxtSky(){if(!rxtEr){rxtEr=mnEarth();rxtEr.scale.setScalar(.18);rxtSd=camera.position.clone().set(.94,.27,.2).normalize()}rxtEr.visible=true;const c=camera.position;rxtEr.position.set(c.x-230,c.y+548,c.z+30);scene.background.setRGB(.004,.004,.008);scene.fog.color.copy(scene.background);hemi.intensity=.5;hemi.color.setRGB(1,1,1);matO.uniforms.day.value=1.12;matO.uniforms.tint.value.setRGB(1,.99,.95);sunL.position.copy(rxtSd);sunL.intensity=.8;sunL.color.setRGB(1,1,1);clouds.visible=moon.visible=false;sun.visible=stars.visible=true;sun.material.opacity=1;sun.position.copy(c).addScaledVector(rxtSd,600);sun.lookAt(c);stars.position.copy(c);stars.scale.setScalar(1.45);stars.material.opacity=1}
const rxtMW=thmAdd({k:'apollo1',real:1,H:432,n:'真實比例・阿波羅登月地點',sn:'登月任務手冊',d:'阿波羅 11 號的登月小艇、腳印和隕石坑，還有 370 公尺深的哈德利溪和月球車。天空是黑的，跳起來特別高',in:'前面就是登月小艇，黑色的天上看得到地球',R:1450,G:RXTG,sp:[486,14,-.8,.02],fr:[482,22],fb:MROCK,pad:4,col:rxtApC,trees:rxtRock,night:.25,sky:rxtSky,
 marks:[{k:'eagle',n:'阿波羅 11 號',h:'平原東邊，登月小艇旁邊留著腳印和旗子',u:RXTEA[0],w:RXTEA[1],r:26,br:36,nf:1,lod:2,pre:1,g:RXTCOL,a:[-9,8]},{k:'lwest',n:'小西隕石坑',h:'登月小艇東邊 60 公尺，跟著腳印走',u:RXTLW[0],w:RXTLW[1],r:14,br:24,nf:1,lod:2,pre:1,g:RXTCOL,a:[-9,0]},{k:'west',n:'西隕石坑邊緣',h:'平原最東邊，坑口有 180 公尺寬',u:RXTWC[0]-104,w:0,r:12,br:210,nf:1,lod:4,g:RXTCOL+5,a:[0,0]},{k:'falcon',n:'阿波羅 15 號',h:'平原中間，旁邊有一排科學儀器',u:RXTFA[0],w:RXTFA[1],r:24,br:36,nf:1,lod:2,pre:1,g:RXTCOL,a:[-8,-4]},{k:'rover',n:'哈德利溪邊的月球車',h:'沿著阿波羅 15 號的車輪印往西走到底',u:RXTRV[0],w:RXTRV[1],r:14,br:20,nf:1,lod:2,pre:1,g:RXTCOL,a:[0,2]},{k:'floor',n:'哈德利溪谷底',h:'從月球車旁邊一路走下去，要下 370 公尺',u:RXTFL[0],w:RXTFL[1],r:20,br:30,nf:1,lod:2,pre:1,g:RXTCOL-370,a:[0,3]}],
 zone:(u,w)=>Math.abs(u-rxtRc(w))<600?'哈德利溪':Math.hypot(u-RXTWC[0],w)<110?'西隕石坑':u>280?'寧靜海':u<-900?'哈德利溪西岸':'哈德利平原',loot:rxtLoot,
 onStamp(n,N){if(n===N)achieve('rxtap')},clear(){if(rxtEr&&rxtEr.visible){rxtEr.visible=false;stars.scale.setScalar(1)}},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#040408',0,0,120,72);const r=rng(5);for(let i=0;i<60;i++)R(r()<.3?'#fff':'#8088a0',r()*120|0,r()*42|0,1,1);g.fillStyle='#3a78d0';g.beginPath();g.arc(92,14,6,0,7);g.fill();R('#fff',88,12,6,2);g.fillStyle='#9a9ca2';g.beginPath();g.moveTo(0,48);for(let x=0;x<=120;x+=6)g.lineTo(x,47+Math.sin(x/11)*2);g.lineTo(120,72);g.lineTo(0,72);g.fill();R('#74767e',74,60,26,4);R('#74767e',10,64,14,3);R('#c8ccd4',44,26,18,10);R('#24262c',47,29,4,3);R('#e0b040',42,36,22,8);for(const x of[38,52,66]){R('#e0b040',x,42,2,10);R('#e0b040',x-2,52,6,2)}R('#c8c8d0',26,34,1,18);R('#3858a8',27,34,5,4);R('#d04040',32,34,6,4);R('#d04040',27,38,11,3);for(let i=0;i<7;i++)R('#60626a',22+i*5,58+(i%2)*3,3,2)}});
{/* 月球重力三成；真空裡看得很遠，霧要退開；離開時把地球收起來 */
 const t=tickMaze;tickMaze=function(dt){t(dt);if(thmAt()===rxtMW){moonG=.3;grvK=.3}else if(rxtEr&&rxtEr.visible){rxtEr.visible=false;stars.scale.setScalar(1)}};
 const s=sky;sky=function(dt,a,b){s(dt,a,b);if(thmAt()!==rxtMW||a||b)return;scene.fog.near=1300;scene.fog.far=4200;if(fvMat){const u=fvMat.uniforms;u.fn.value=1300;u.ff.value=4200;u.fc.value.copy(scene.fog.color)}}}
rxtExtra(rxtMW,[]);rxtLink(rxtMW,RXTAB,[],{});
ACHV.push(['rxtap','一小步','在真實比例的阿波羅登月地點走遍每個景點']);
/* ---- 皇帝企鵝、研究員和太空人：點一下會有反應 ---- */
const RXTSN1=['南極點只有一次日出和一次日落，中間隔了半年','冰每年會移動十公尺左右，所以南極點的標誌年年要重插','南極站架得很高，風把雪從底下吹走，房子就不會被埋掉','皇帝企鵝爸爸會把蛋放在腳背上，站著孵兩個月'],RXTSN2=['月球上沒有風，腳印可以留很久很久','這裡的天空是黑的，因為沒有空氣','哈德利溪以前流的不是水，是熔岩','跳起來會慢慢落下，月球的重力只有地球的六分之一'];
const rxtTalk=L=>mb=>{swing();mobSound(mb,1);toast(L[Math.random()*L.length|0]);glowBurst(mb.p.x,mb.p.y+2,mb.p.z,0xd0e8ff,4,.6);return true};
MOBDEF.rxtpen={name:'皇帝企鵝',hp:12,w:.55,h:1.1,speed:.6,body:0x20222c,drops:[],sound:[420,300],use(mb){swing();mobSound(mb,1);glowBurst(mb.p.x,mb.p.y+1.3,mb.p.z,0xffd060,4,.5);return true},mk:({P2,m,mat,mats,pivot,legs,root})=>{const w=mat(0xf4f6f8),y=mat(0xf0b030),k=mat(0x101218);mats.push(w,y,k);for(const s of[-1,1]){const p=pivot(s*.12,.12,.04);boxM(.16,.1,.26,k,0,-.06,.04,p);legs.push(p);boxM(.07,.5,.22,m,s*.28,.55,0,root)}boxM(.46,.66,.4,m,0,.46,-.02,root);boxM(.36,.6,.06,w,0,.45,.2,root);boxM(.3,.08,.07,y,0,.75,.2,root);const h=pivot(0,.79,0);P2.head=h;boxM(.3,.28,.3,m,0,.14,0,h);boxM(.06,.05,.2,y,0,.13,.23,h);for(const s of[-1,1])boxM(.04,.14,.16,y,s*.15,.1,0,h)}};
const rxtMan=(coat,pant,hat,glass)=>({P2,m,mat,mats,pivot,legs,root})=>{const s=mat(coat),t=mat(pant),k=mat(0x202430),h2=mat(hat),g=mat(glass);mats.push(s,t,k,h2,g);for(const q of[-1,1]){const p=pivot(q*.15,.75,0);boxM(.27,.75,.3,t,0,-.37,0,p);legs.push(p);boxM(.2,.64,.26,s,q*.41,1.06,.04,root)}boxM(.62,.76,.4,s,0,1.1,0,root);boxM(.5,.6,.2,h2,0,1.16,-.3,root);const h=pivot(0,1.48,0);P2.head=h;boxM(.52,.5,.5,h2,0,.24,0,h);boxM(.42,.3,.04,g,0,.25,.26,h);boxM(.2,.12,.03,k,0,-.12,.22,h)};
MOBDEF.rxtsci={name:'南極研究員',hp:20,w:.6,h:1.95,speed:1,body:0xe0b48c,drops:[],sound:[320,270],use:rxtTalk(RXTSN1),mk:rxtMan(0xc83030,0x283048,0xb02828,0xe0b48c)};
MOBDEF.rxtast={name:'太空人',hp:20,w:.6,h:1.95,speed:.8,body:0xe8eaf0,drops:[],sound:[320,270],use:rxtTalk(RXTSN2),mk:rxtMan(0xe8eaf0,0xe0e2ea,0xd8dae2,0xd8a030)};
BCW.rxtpen='真實比例・南極的企鵝棲地';BCW.rxtsci='真實比例・南極的南極站旁邊';BCW.rxtast='真實比例・阿波羅登月地點的登月小艇旁邊';for(const k of['rxtpen','rxtsci','rxtast'])TAPFRIEND.add(k);
/* 在中心點 r 格內生出來，最多 n 隻 */
function rxtPut(T,at,k,U,W,r,n){const u=P.p.x-THX,w=P.p.z-T.Z;if(Math.hypot(u-U,w-W)>r+70||mobs.filter(m=>m.type===k).length>=n)return;for(let q=0;q<5;q++){const A=Math.random()*6.283,d=4+Math.sqrt(Math.random())*r,a=Math.floor(U+Math.cos(A)*d),b=Math.floor(W+Math.sin(A)*d),x=THX+a,z=T.Z+b;if(!loadedAt(x,z)||Math.hypot(a-u,b-w)<5)continue;const h=at(a,b)[0],Y=chunks.get(K(x>>4,z>>4)).hmap[(x&15)+(z&15)*CS];if(h<0||Y>RXTG+h+1)continue;const m=spawnMob(k,x+.5,Y+.05,z+.5);if(m)m.home=[x+.5,Y,z+.5];return}}
rxtSW.spawn=()=>{rxtPut(rxtSW,rxtSp,'rxtpen',RXTPG[0]+8,RXTPG[1],20,22);rxtPut(rxtSW,rxtSp,'rxtsci',0,20,40,5)};
rxtMW.spawn=()=>{rxtPut(rxtMW,rxtAp,'rxtast',RXTEA[0],RXTEA[1],16,2);rxtPut(rxtMW,rxtAp,'rxtast',RXTFA[0],RXTFA[1],16,2)};
