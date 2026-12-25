'use strict';
/* 真實比例：紐約中城與夏威夷。newyork1 紐約中城、hawaii1 夏威夷。1 格 = 1 公尺，地面 G=12。實際尺寸／遊戲尺寸：
   洛克斐勒主樓 高 260／260，溜冰場 37×18／37×19　中央車站大廳 84×37×38／85×37×38　時代廣場一號 高 111／111　弓橋 長 27／31
   鑽石頭山 火山口直徑約 1,070、山頂 232／約 1,040、232　伊奧拉尼宮 43×30、高 16、塔 23／43×31、16、23
   地標之間的距離縮短了，建築本身沒有縮小。克萊斯勒大樓和熨斗大樓在 usa1，這裡沒有重複 */
const RNYG=12;
/* ---- 共用的小工具 ---- */
const rnyMod=(a,n)=>((a%n)+n)%n,rnyV=(k,u,y,w)=>typeof k==='function'?k(u,y,w):k;
// 一塊平面形狀的外框：[u,w,沿著牆的座標,朝向 0 南北 1 東西 2 轉角]
function rnyEdge(a,b,c,d,ins){const L=[];for(let u=a;u<=b;u++)for(let w=c;w<=d;w++){if(!ins(u,w))continue;const x=!ins(u-1,w)||!ins(u+1,w),z=!ins(u,w-1)||!ins(u,w+1);if(x||z)L.push([u,w,x?w:u,x&&z?2:x?1:0])}return L}
const rnyRect=(a,b,c,d)=>rnyEdge(a,b,c,d,(u,w)=>u>=a&&u<=b&&w>=c&&w<=d);
const rnyLine=(p,a,b,k)=>{const n=Math.max(1,Math.ceil(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]),Math.abs(b[2]-a[2]))));for(let i=0;i<=n;i++){const t=i/n;p(Math.round(a[0]+(b[0]-a[0])*t),Math.round(a[1]+(b[1]-a[1])*t),Math.round(a[2]+(b[2]-a[2])*t),k)}};
const rnyOff=(p,U,Y,W)=>{const q=(u,y,w,b,m)=>p(u+U,y+Y,w+W,b,m);q.box=(a,b,c,d,e,f,k)=>p.box(a+U,b+Y,c+W,d+U,e+Y,f+W,k);q.disc=(u,y,w,r,k,i)=>p.disc(u+U,y+Y,w+W,r,k,i);q.chest=(u,y,w,f,l)=>p.chest(u+U,y+Y,w+W,f,l);return q};
/* 一棟有斜屋頂的翼樓：o 是 {W 牆,Q 石角,G 窗,R 屋頂,k 屋頂每升一格往內縮幾格,rh 屋頂最高幾格,fl 樓高,bay 窗距,dm 老虎窗間距,op 開口,y0} */
function rnyWing(p,x0,x1,z0,z1,h,o){const{W,Q,G=KWARA,R,k=.55,rh=99,fl=4,bay=4,dm=8,y0=0,op}=o,L=rnyRect(x0,x1,z0,z1);
  for(let y=y0;y<=h;y++)for(const[u,w,t,e]of L){if(op&&op(u,y,w)){p(u,y,w,AIR);continue}const v=rnyMod(y-1,fl),c=rnyMod(t,bay);let b=rnyV(W,u,y,w);if(e===2||y<2||y===h||y===h-1&&c%2===0)b=Q;else if(y<h-1){if(v>=1&&v<=fl-2&&(c===1||c===2&&bay>3))b=G===LITW?G:hash(t,y/fl|0,x0+z0+e)<.07?LITW:G;else if(v===0&&c&&c<3)b=Q}p(u,y,w,b)}
  const a=(x1-x0)/2,d=(z1-z0)/2,m=Math.min(a,d);let i=0;for(;i<rh&&i*k<=m;i++){const s=Math.floor(i*k),q=Math.floor((i+1)*k);for(let u=x0+s;u<=x1-s;u++)for(let w=z0+s;w<=z1-s;w++){const n=Math.min(u-x0-s,x1-s-u,w-z0-s,z1-s-w);if(n<=Math.max(0,q-s-1))p(u,h+1+i,w,rnyV(R,u,i,w))}}
  const s=Math.floor((i-1)*k);for(let u=x0+s;u<=x1-s;u++)for(let w=z0+s;w<=z1-s;w++)p(u,h+i,w,rnyV(R,u,i,w));if(m-s<2)for(const[u,w]of rnyRect(x0+s,x1-s,z0+s,z1-s))if((u+w)%2===0)p(u,h+i+1,w,BXPN+1);
  if(dm){const D=(u,w,ax,s)=>{for(let j=-1;j<=1;j++)for(let y=1;y<=4;y++)for(let q=0;q<3;q++){const U=ax?u-s*q:u+j,V=ax?w+j:w-s*q;p(U,h+y,V,q===0?(j||y===1?Q:G):y===4?rnyV(R,U,y,V):j?W:AIR)}for(let q=0;q<3;q++){p(ax?u-s*q:u,h+5,ax?w:w-s*q,rnyV(R,u,5,w));for(const j of[-1,1])p(ax?u-s*q:u+j,h+4,ax?w+j:w-s*q,rnyV(R,u,4,w))}};
    for(let u=x0+4;u<=x1-4;u+=dm){D(u,z1,0,1);D(u,z0,0,-1)}for(let w=z0+4;w<=z1-4;w+=dm){D(x1,w,1,1);D(x0,w,1,-1)}}}
/* 圓塔加尖錐屋頂 */
function rnyTur(p,U,W,r,h,rh,o){const E=rnyEdge(-r-1,r+1,-r-1,r+1,(a,c)=>Math.hypot(a,c)<=r+.3);for(let y=o.y0||0;y<=h;y++)E.forEach(([a,c],i)=>{const g=Math.atan2(c,a)/6.2832*Math.round(r*1.6);p(U+a,y,W+c,y<2||y>=h-1?o.Q:rnyMod(y-1,o.fl||4)>=1&&rnyMod(y-1,o.fl||4)<=2&&rnyMod(g,1)<.45?(o.G||KWARA):rnyV(o.W,a,y,c))});
  for(let i=0;i<=rh;i++){const q=(r+1)*(1-i/rh);p.disc(U,h+1+i,W,q,(a,c)=>rnyV(o.R,a,i,c),i<2?-1:q-2)}p.box(U,h+rh+1,W,U,h+rh+3,W,BXPN+1)}
/* 一般的現代高樓：樣式 [骨架,玻璃,直條間距,有沒有陽台] */
const RNYS=[[BXCO+2,TGLS,4,0],[BXCO+3,KWARA,2,0],[BXCO,TGLS,3,0],[GOLDL,GOLDL,6,0],[TERRA+2,KWARA,3,0],[BXCO+1,TGLS,5,1],[BXCO,KWARA,6,1],[NCWN,TGLS,8,0]];
function rnyTow(p,x0,x1,z0,z1,h,s,cr=0){const[F,L,n,bal]=RNYS[s],E=rnyRect(x0,x1,z0,z1);for(let y=1;y<=h;y++){const v=y%4;for(const[u,w,t,e]of E)p(u,y,w,y<5?(y===4?F:e===2||t%6===0?F:hash(t>>2,3,x0)<.4?LITW:TGLS):e===2||rnyMod(t,n)===0||v===0||y>h-3?F:hash(t>>1,y>>2,x0+e)<.05?LITW:L);if(bal&&v===0&&y<h-6&&y>6)for(const[u,w,t]of rnyRect(x0-1,x1+1,z0-1,z1+1))if(rnyMod(t,10)>2){p(u,y,w,BXCO);p(u,y+1,w,BXPN)}}
  p.box(x0+1,h,z0+1,x1-1,h,z1-1,BXCO+2);const c=(x0+x1)>>1,d=(z0+z1)>>1;p.box(c-6,h+1,d-5,c+6,h+4,d+5,BXCO+1);if(cr)for(let y=5;y<=cr;y++)p(c,h+y,d,y%6<3?RWOOL:WOOL)}
const rnyLeaf=(put,u,y,w,r,b)=>{for(let a=-r;a<=r;a++)for(let q=-r;q<=r;q++)for(let c=-r;c<=r;c++)if(a*a+q*q*1.4+c*c<r*r+1.2)put(u+a,y+q,w+c,b)};
const rnyPine=(put,u,Y,w,th)=>{for(let y=1;y<=th;y++)put(u,Y+y,w,LOG,1);for(let y=3;y<=th+2;y++){const r=Math.max(0,(th+3-y)*.3)*(y&1?1:.7);for(let a=-3;a<=3;a++)for(let k=-3;k<=3;k++)if(Math.hypot(a,k)<=r+.2)put(u+a,Y+y,w+k,PINE)}};
const rnyDm=(p,U,Y,W,r,h,k)=>{for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++){const d=Math.hypot(a,c);if(d>r+.3)continue;const f=e=>Math.round(h*Math.sqrt(Math.max(0,1-(e/(r+.4))**2))),y=f(d),z=f(d+1.3);for(let q=Math.min(y,z);q<=y;q++)p(U+a,Y+q,W+c,k(a,c,q))}};
const rnyD4=[[1,0],[-1,0],[0,1],[0,-1]],rnyFlt=(p,u,y,w,d,n,h,st,f)=>{const[a,c]=rnyD4[d];for(let i=0;i<n;i++)for(let j=-h;j<=h;j++){const U=u+a*i+c*j,W=w+c*i+a*j;for(let q=1;q<=i;q++)p(U,y+q,W,f);p(U,y+1+i,W,st,d);for(let q=2;q<5;q++)p(U,y+i+q,W,AIR)}};
const rnyNear=(L,x)=>{let b=999,k=0;for(const v of L){const d=Math.abs(x-v);if(d<b){b=d;k=v}}return[b,k]};
const rnyFill=(at,G)=>(u,w,set)=>{const[h,b,t,sl,wt]=at(u,w),Y=G+h,W=G+(wt||0);set(0,BEDROCK);for(let y=1;y<Y;y++)set(y,y>Y-3&&b===GRASS?DIRT:h<0||h>1?BXCO+1:STONE);set(Y,b);if(t===2)for(let y=Y+1;y<W;y++)set(y,WATER);if(sl)set(Y+1,sl)};
const rnyTree=(put,u,Y,w,th,r,b)=>{for(let y=1;y<=th;y++)put(u,Y+y,w,LOG,1);rnyLeaf(put,u,Y+th+1,w,r,b)};
const rnyCar=(p,u,w,ax,k)=>{const a=ax?2:1,b=ax?1:2;p.box(u-a+(ax?0:1),1,w-b+(ax?1:0),u+a-(ax?1:0),1,w+b-(ax?0:1),k);p(u,2,w,SGLASS+4);if(ax)p(u-1,2,w,SGLASS+4);else p(u,2,w-1,SGLASS+4)};
const rnyExtra=(T,X)=>{for(const m of X){m.T=T;m.done=0;T.all.unshift(m)}T.rnyx=X};
{const f=fvTick;let D=null;fvTick=function(){f();const T=fvT;if(T&&T.rnyx&&T.fvD!==D){D=T.fvD;for(const m of T.rnyx)fvJ.push([-1,()=>fvMark(T,m)]);for(const m of T.marks)if(m.pre)fvJ.push([-1,()=>fvMark(T,m)]);for(const m of[...T.all].reverse())if(m.build)fvJ.push([-1,()=>{if(!m.done)thmBuild(T,m)}])}}}// 先全部蓋好再取樣，遠景才不會缺一半；pre 的地標最先取樣，才會用自己的細緻度
/* 地標疊在大建築上面時，一定要先蓋大建築，不然寶箱會被蓋掉 */
const rnyLink=(T,B,X,need)=>{for(const m of T.marks){const f=B[m.k],n=need[m.k]||[];if(f)m.build=p=>{for(const x of X)if(n.includes(x.k)&&!x.done)thmBuild(T,x);f(p)}}};
const rnyLoot=()=>[[EMERALD,3,8,.6],[GINGOT,2,6,.5],[IINGOT,3,7,.5],[BREAD,2,4,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]];
/* ======== 紐約 ======== */
const RNYTS=[-360,50],RNYRK=[-90,-280],RNYGC=[360,160],RNYPK=[30,-610],RNYHL=[-640,20];
const RNYAV=[-540,-360,-180,0,180,360,540],RNYST=[-360,-280,-200,-120,-40,40,120,200,280,360,440];
/* 湖：左右兩塊水面，中間窄窄的水道上面是弓橋 */
const rnyLake=(u,w)=>Math.min(Math.hypot((u+125)/85,(w+640)/52),Math.hypot((u-85)/95,(w+655)/54),Math.abs(u+25)<45?Math.abs(w+645)/9.6:9)+N.b.n2(u/22,w/22)*.05;
function rnyAt(u,w){const n=N.b.n2(u/50,w/50);
  if(u<-760||w>620||u>700)return u<-770||w>630||u>710?[-7,SAND,2]:[0,BXCO+2,1];
  // 中央公園
  if(w<-440){if(Math.abs(u)>330)return[0,Math.abs(u)<352?ROAD:Math.abs(u)<362?BXCO+1:n>.2?DGRS:GRASS,1];if(w>-452||Math.abs(u)>322)return[0,BXCO+1,1];const l=rnyLake(u,w);if(l<1)return[-3,SAND,2];
    const x=u-80,z=w+562,d=Math.hypot(x,z);if(Math.abs(x)<34&&z>-24&&z<44)return[0,d>15&&d<17?TERRA+2:(u+w)%5===0?TERRA+1:SANDSTONE,1];if(Math.abs(x)<9&&w>-520)return[0,Math.abs(x)>7?SBRICK:BXCO+1,1];
    if(Math.abs(u+25)<=3&&(w>-634&&w<-618||w<-656&&w>-672)||Math.abs(w+616-6*Math.sin(u/30))<3&&u>-240&&u<60)return[0,SANDSTONE,1];if(Math.abs(Math.hypot(u/280,(w+680)/200)-1)<.018)return[0,ROAD,1];
    const e=rnySm(clamp((l-1.15)/.6,0,1))*rnySm(clamp((-470-w)/40,0,1))*rnySm(clamp((Math.hypot(x/60,z/70)-1)/.5,0,1))*rnySm(clamp((Math.abs(Math.hypot(u/280,(w+680)/200)-1)-.02)/.12,0,1))*rnySm(clamp((Math.abs(w+616)-14)/20,0,1));return[Math.round(Math.max(0,n+.25)*7*e),GRASS,0]}
  // 溜冰場：比廣場低 5 公尺
  {const x=u-RNYRK[0],z=w-RNYRK[1];if(Math.abs(x-33)<=9&&Math.abs(z)<=18)return[-5,PICE,1];if(Math.abs(x-33)<=13&&Math.abs(z)<=22)return x>43&&x<=46&&z>=-22&&z<-11?[-Math.ceil((z+22)/2),BXCO+1,1,(z+22)&1?BXSL:0]:[-5,SBRICK,1];if(x>-80&&x<80&&Math.abs(z)<72)return[0,Math.abs(z)<9&&x>48&&Math.abs(z)<4?GRASS:rnyMod(u,5)===0||rnyMod(w,5)===0?BXCO+2:BXCO+1,1]}
  if(Math.abs(u-RNYTS[0])<27&&w>-120&&w<200){const x=u+360-(w-40)*.1;return[0,Math.abs(x)<7&&w<150&&w>-40?ROAD:rnyMod(u+w,7)===0?BXCO+2:BXCO+1,1]}
  if(Math.abs(u-RNYGC[0])<74&&w>112&&w<214)return[0,rnyMod(u,7)===0?BXCO+2:BXCO+1,1];
  if(Math.abs(u+640)<16)return[0,Math.abs(u+640)<8?(Math.abs(u+640)<.6&&rnyMod(w,6)<3?ROADL:ROAD):BXCO+1,1];
  const[a]=rnyNear(RNYAV,u),[b]=rnyNear(RNYST,w);if(u<-655||u>560||w>460)return[0,n>.45?GRASS:BXCO+1,n>.45?0:1];if(a<=8||b<=5)return[0,a<=8&&b<=5?ROAD:a<=8?((a===3)&&rnyMod(w,6)<3?ROADL:b>7&&b<10&&rnyMod(u,3)<2?BXCO:ROAD):b<.6&&rnyMod(u,6)<3?ROADL+1:a>10&&a<13&&rnyMod(w,3)<2?BXCO:ROAD,1];return[0,BXCO+1,1]}
const rnySm=t=>t*t*(3-2*t);
function rnyTr(u,w,put){const q=hash(u,7,w);if(w<-452&&Math.abs(u)<320){if(Math.abs(Math.abs(u-80)-13)<.6&&w>-516&&rnyMod(w,10)===0)return rnyTree(put,u,RNYG,w,6,4,MPL);if(q>.0075)return;const c=rnyAt(u,w);if(c[1]!==GRASS||c[2]||thmNear(rnyT,u,w,2)&&Math.hypot(u-80,w+562)<50)return;return rnyTree(put,u,RNYG+c[0],w,4+(hash(u,3,w)*4|0),3+(q<.002?1:0),q<.003?LEAVES:q<.0055?MPL+(q*1e5%3|0):LEAVES)}
  if(q<.02&&w>-440&&w<460&&Math.abs(u)<560){const[a]=rnyNear(RNYAV,u),[b]=rnyNear(RNYST,w);if(a===11&&b>12&&rnyAt(u,w)[1]===BXCO+1&&!thmNear(rnyT,u,w,4)&&q<.05)rnyTree(put,u,RNYG,w,4,2,LEAVES)}}
/* 看板：ax 1 表示面朝東西。圖案都是自己編的色塊，沒有真的廣告 */
function rnyBb(p,ax,c,a,b,y0,y1,s){const C=[BXCO+4,BXCO+5,BXCO+6,BXCO+9,BXCO+10,BXCO+12,BXCO+8,SEALAN],m=s%5,x=C[s%8],z=C[(s*3+2)%8];for(let t=a;t<=b;t++)for(let y=y0;y<=y1;y++){const e=t===a||t===b||y===y0||y===y1,u=t-(a+b)/2,v=y-(y0+y1)/2,k=e?BXCO+3:m===0?(Math.hypot(u,v)<Math.min(b-a,y1-y0)*.32?z:x):m===1?(rnyMod(u+v,8)<4?x:SEALAN):m===2?(y%5<2&&hash(t>>1,y>>2,s)<.7?BXCO:x):m===3?(Math.abs(u)<v*.6+4&&v>-6?z:x):(rnyMod(t>>2,2)^rnyMod(y>>2,2)?SEALAN:z);if(ax)p(c,y,t,k);else p(t,y,c,k)}}
const RNYB={
  /* 時代廣場：廣場、售票亭上的紅色大階梯、南端 111 公尺高的時代廣場一號 */
  times(p){for(let y=1;y<=111;y++)for(const[u,w,t,e]of rnyRect(-9,9,118,146))p(u,y,w,y===111||e===2?BXCO+3:y%4===0||rnyMod(t,4)===0?BXCO+1:KWARA);p.box(-9,111,118,9,111,146,BXCO+2);for(let i=0;i<5;i++)rnyBb(p,0,117,-8,8,8+i*19,24+i*19,i*3+1);for(const s of[-1,1])for(let i=0;i<4;i++)rnyBb(p,1,s*10,120,144,10+i*22,26+i*22,i*2+s+3);p.box(0,112,130,0,133,130,BXPN+1);p.disc(0,128,130,1,SEALAN);p.disc(0,129,130,2,SEALAN);p.disc(0,130,130,2,PRISM);p.disc(0,131,130,2,SEALAN);p.disc(0,132,130,1,SEALAN);
    // 紅色階梯，坐著看整個廣場；底下是售票亭
    for(let i=0;i<11;i++){p.box(-9,1,-142+20+11-i,9,Math.floor((11-i)/2)+1,-142+20+11-i,i%2?TERRA+2:RWOOL)}for(let i=0;i<11;i++)for(let u=-9;u<=9;u++)if(i%2===0)p(u,Math.floor((11-i)/2)+1,-111-i,RWOOL);p.box(-9,1,-128,9,6,-122,GLASS);p.box(-9,6,-128,9,6,-122,RWOOL);p.box(-8,1,-127,8,5,-123,AIR);p.box(-2,1,-128,2,3,-128,AIR);p.box(-7,1,-124,7,1,-124,BXCO+9);p(0,5,-125,GLOW);
    for(const[u,w]of[[-14,-60],[12,-20],[-16,30],[14,70],[-12,96]]){p.box(u-1,1,w,u+1,1,w,BXCO+4);p.box(u+4,1,w-2,u+4,1,w-1,BXCO+4)}for(const w of[-90,-30,30,90])for(const s of[-20,20]){p.box(s,1,w,s,5,w,LPOST);p(s,6,w,LHEAD)}rnyCar(p,-6,10,0,YWOOL);rnyCar(p,-3,40,0,YWOOL);p.chest(6,1,-127,0,1);p.chest(-20,1,60,0,1)},
  /* 洛克斐勒中心：260 公尺高的主樓、溜冰場、金色雕像、聖誕樹 */
  rock(p){const at=(u,w,y)=>w>=-16&&w<=16&&u>=-76&&u<=14&&(y<=70||y<=150&&u>-68&&u<8&&Math.abs(w)<15||y<=205&&u>-60&&u<2&&Math.abs(w)<14||y<=260&&u>-52&&u<-6&&Math.abs(w)<13);let y0=1;for(const y1 of[70,150,205,260]){const E=rnyEdge(-76,14,-16,16,(u,w)=>at(u,w,y1));for(let y=y0;y<=y1;y++)for(const[u,w,t,e]of E)p(u,y,w,e===2||y>y1-3||y<3?rnyLim(t):rnyMod(t,3)===0?CALCITE:y%4===0||rnyMod(t,3)===1&&y%4===1?BXCO+1:hash(t,y>>2,e)<.06?LITW:KWARA);for(let u=-76;u<=14;u++)for(let w=-16;w<=16;w++)if(at(u,w,y1)&&!at(u,w,y1+1))p(u,y1,w,BXCO+2);y0=y1+1}for(const[u,w]of rnyEdge(-51,-7,-12,12,(u,w)=>u>=-51&&u<=-7&&Math.abs(w)<=12)){p(u,261,w,GLASS);p(u,262,w,GLASS)}
    p.box(-20,0,-14,13,0,14,BXCO+3);p.box(-20,1,-14,13,9,14,AIR);p.box(-20,10,-14,13,10,14,GOLDL);p.box(14,1,-3,14,6,3,AIR);p.box(14,7,-4,17,7,4,GOLDL);for(let w=-12;w<=12;w++)for(let y=3;y<=8;y++)p(-20,y,w,[BXWD+1,SANDSTONE,TERRA,TERRA+3][hash(w>>1,y>>1,3)*4|0]);for(const w of[-9,9])for(const u of[-14,-2,8])p(u,9,w,GLOW);p.box(-16,1,-1,-14,260,1,BXCO+2);p.box(-15,1,0,-15,260,0,GLIFT);p.box(-13,1,-1,-14,3,1,AIR);p.box(-14,1,0,-14,3,0,AIR);p.box(-16,261,-1,-14,263,1,AIR);p(-15,261,0,GLIFT);p.chest(-30,261,6,0,2);
    // 溜冰場旁邊的金色雕像、萬國旗、聖誕樹
    p.box(20,-5,-7,20,0,7,BXCO+3);p.box(21,-4,-4,21,-4,4,WATER);p.box(21,-3,-2,22,-3,2,BXCO+1);p.box(21,-2,-2,22,-2,1,GOLDL);p.box(21,-1,0,22,0,2,GOLDL);p(22,1,2,GOLDL);p(22,1,-1,GOLDL);p(22,0,-1,GOLDL);p(22,-1,3,GOLDL);const F=[RWOOL,BWOOL,YWOOL,GWOOL,WOOL];for(let i=0;i<22;i++){const s=i&1?-1:1,x=22+(i>>1)*2.4|0;p.box(x,1,s*24,x,9,s*24,BXPN+1);p.box(x,8,s*25,x,9,s*26,F[i%5]);p(x,8,s*26,F[(i*3+1)%5])}for(const[u,w,t]of rnyRect(19,47,-23,23))if(!(u===47&&w<-10)&&!(w===-23&&u>42))p(u,1,w,BXWA+1);
    p.box(17,1,0,17,4,0,LOG);for(let y=4;y<=25;y++){const r=(26-y)*.3;for(let a=-7;a<=7;a++)for(let c=-7;c<=7;c++){const d=Math.hypot(a,c),q=r*(y%3===0?1.15:.9);if(d<=q&&d>q-2)p(15+a>19?19:15+a,y,c,hash(a,y,c)<.16?[GLOW,RWOOL,BXCO+9,YWOOL][hash(c,y,a)*4|0]:PINE)}}p(15,26,0,GOLDL);p(15,27,0,GLOW);
    // 海峽花園和兩邊的矮樓
    for(const s of[-1,1]){rnyWing(p,50,78,s>0?12:-34,s>0?34:-12,28,{W:CALCITE,Q:BXCO,G:KWARA,R:GRASS,k:99,fl:4,bay:3,dm:0});for(let u=52;u<78;u+=5){p.box(u,1,s*6,u+2,1,s*7,BUSH)}}for(let u=52;u<78;u+=5)p.box(u,1,-1,u+2,1,1,FLOWER_R);
    p.chest(40,-4,16,1,1);p.chest(26,-4,-16,0,1)},
  /* 中央車站：大廳 84×37×38，天花板是星空 */
  grand(p){const K=CALCITE,S=TERRA+1,T=CU3;for(let y=1;y<=42;y++)for(const[u,w,t,e]of rnyRect(-52,52,-28,38)){let b=y>38||y<3||e===2?K:rnyMod(t,13)<2?K:SANDSTONE;if(w===38&&e!==2){const c=Math.round(u/22)*22,a=Math.abs(u-c);if(Math.abs(c)<=22&&y>5&&(y<24&&a<=6||y>=24&&Math.hypot(a,y-24)<=6))b=a%3===0||y%6===0?BXCO+3:GLASS;else if(Math.abs(c)<=22&&(a===7||a===9)&&y>4&&y<34)b=BXCO}else if(e===1&&rnyMod(t,9)<4&&y>8&&y<30)b=y%7===0?BXCO+3:GLASS;p(u,y,w,b)}for(let u=-33;u<=33;u+=1)if(Math.abs(Math.abs(u)-11)<2||Math.abs(Math.abs(u)-33)<2)p.box(u,5,39,u,35,40,u%2?BXCO:K);p.box(-36,36,38,36,39,41,K);p.box(-52,42,-28,52,42,38,CU3);
    p.disc(0,44,39,0,K);for(let a=-9;a<=9;a++)for(let b=0;b<=9;b++)if(a*a/81+b*b/90<=1)p.box(a,43+b,38,a,43+b,40,K);for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)if(Math.hypot(a,b)<3.4)p(a,46+b,41,Math.hypot(a,b)>2.5?GOLDL:a===0&&b>=0||b===0&&a>0?BXCO+3:SEALAN);p.box(-1,52,39,1,56,39,BXCO+1);p(0,57,39,BXCO+1);for(const s of[-1,1]){p.box(s*7-1,50,39,s*7+1,51,39,BXCO+1);p(s*6,52,39,BXCO+1)}
    // 大廳
    p.box(-51,0,-27,51,0,37,BXCO+1);for(let u=-42;u<=42;u++)for(let w=-18;w<=18;w++)p(u,0,w,rnyMod(u,6)===0||rnyMod(w,6)===0?TERRA:S);for(let y=1;y<=38;y++)for(const[u,w,t,e]of rnyRect(-43,43,-19,19)){let b=y<4||e===2?K:rnyMod(t,14)<4?SANDSTONE:SANDSTONE;const v=rnyMod(t+7,14),a=Math.abs(v-7);if(e!==2&&a<4&&(y>10&&y<27||y>=27&&Math.hypot(a,y-27)<4))b=e===1||w>0?GLASS:y<14?K:BXCO+2;if(y===28||y===9)b=K;p(u,y,w,b)}
    for(let w=-18;w<=18;w++){const y=Math.round(27+11*Math.sqrt(Math.max(0,1-(w/19)**2))),z=Math.round(27+11*Math.sqrt(Math.max(0,1-((Math.abs(w)+1)/19)**2)));for(let u=-42;u<=42;u++)for(let q=Math.min(z+1,y);q<=y;q++)p(u,q,w,hash(u,3,w)<.035?GLOW:Math.abs(w-6*Math.sin(u/9))<.6?GOLDL:T)}
    for(let i=0;i<10;i++){const u=-36+i*8;p.box(u-1,1,-19,u+1,4,-19,AIR);p.box(u-1,1,-24,u+1,4,-20,AIR);p.box(u-2,5,-19,u+2,5,-19,GOLDL);p(u,4,-22,GLOW);p.box(u-1,1,-25,u+1,4,-25,KWARA)}
    // 詢問處和四面鐘
    p.disc(0,1,0,3,GOLDL,2);p.disc(0,2,0,3,GLASS,2);p.disc(0,3,0,3,GLASS,2);p.disc(0,4,0,3,GOLDL);p.box(0,5,0,0,6,0,GOLDL);p.box(-1,7,-1,1,8,1,SEALAN);p.box(0,7,0,0,9,0,GOLDL);for(let i=0;i<7;i++){const u=-30+i*10;if(u){p.box(u-2,1,17,u+2,3,18,K);p.box(u-1,2,17,u+1,2,17,GOLDL)}}
    // 兩頭的大理石樓梯和夾層
    for(const s of[-1,1]){p.box(Math.min(s*35,s*42),5,-18,Math.max(s*35,s*42),5,18,K);p.box(s*35,6,-18,s*35,6,18,BXWA+3);rnyFlt(p,s*30,0,0,s>0?0:1,5,4,BXST+10,K);p.box(s*35,6,-4,s*35,7,4,AIR);for(const w of[-12,12])p(s*39,4,w,GLOW);p.chest(s*40,6,14,s>0?1:0,s>0?2:1)}for(const u of[-28,-14,14,28])for(const w of[-10,10]){p.box(u,20,w,u,30,w,CHAIN);p.disc(u,19,w,1,GLOW)}
    // 南邊的候車室和門口
    p.box(-50,16,20,50,16,37,K);for(let u=-40;u<=40;u+=10)p(u,15,29,GLOW);for(const u of[-22,0,22]){p.box(u-3,1,38,u+3,5,41,AIR);p.box(u-2,1,19,u+2,5,19,AIR);p.box(u-2,1,17,u+2,4,18,AIR)}for(const u of[-11,11])for(const w of[25,31])p.box(u-5,1,w,u+5,1,w,BXWD+9);p.chest(46,1,28,1,1)},
  /* 中央公園：畢士達噴泉和弓橋 */
  park(p){const X=50,Z=48;p.disc(X,0,Z,15,BXCO+1);p.disc(X,1,Z,14.6,SBRICK,13.4);p.disc(X,1,Z,13,WATER);p.disc(X,1,Z,4,BXCO+1);p.disc(X,2,Z,3,BXCO+1);p.disc(X,3,Z,3,WATER,1);p.box(X-1,2,Z-1,X+1,4,Z+1,BXCO+1);p.disc(X,5,Z,2,BXCO+1);p.box(X,6,Z,X,8,Z,CU2);p(X-1,7,Z,CU2);p(X+1,7,Z,CU2);p(X-2,8,Z,CU2);p(X+2,8,Z,CU2);
    // 兩層的拱廊
    for(let u=X-22;u<=X+22;u++)for(let w=Z+30;w<=Z+38;w++){p(u,6,w,SANDSTONE);if(w===Z+30||w===Z+38)p(u,7,w,BXWA+3);const a=rnyMod(u-X+3,6);if((w===Z+30||w===Z+38)&&(a===0||Math.abs(u-X)>20))p.box(u,1,w,u,5,w,SANDSTONE);else if((w===Z+30||w===Z+38)&&(a===1||a===5))p(u,5,w,SANDSTONE);if(w===Z+34&&a===3)p(u,5,w,GLOW)}for(const s of[-1,1]){rnyFlt(p,X+s*29,0,Z+34,s>0?1:0,6,3,BXST+3,SANDSTONE);p.box(X+s*23,1,Z+31,X+s*23,6,Z+37,SANDSTONE);p.box(X+s*22,7,Z+31,X+s*22,8,Z+37,AIR)}
    // 弓橋：長 27 公尺，跨過湖的窄處
    const U=-55,V=-35;for(let w=-15;w<=15;w++){const h=3.4*(1-(w/15.5)**2),t=Math.round(h*2),y=t>>1;for(let u=-2;u<=2;u++){p(U+u,y,V+w,BXWD+9);if(t&1)p(U+u,y+1,V+w,BXSL+2);if(Math.abs(u)===2){p(U+u,y+1,V+w,rnyLim(w));p(U+u,y+2,V+w,w%3===0?BXCO:BXPN)}if(y>1&&Math.abs(w)<13)p(U+u,y-1,V+w,CALCITE)}}
    for(const[u,w]of[[-85,-26],[20,-60],[45,-30]]){for(let k=-2;k<=2;k++)for(let a=-1;a<=1;a++)if(Math.abs(k)<2||!a)p(u+k,0,w+a,BXWD+1);p(u,1,w,BXWD+9)}p.chest(X+12,1,Z+20,1,1);p.chest(U+4,1,V-22,1,2);p.chest(X-15,7,Z+34,0,1)},
  /* 高架公園：舊貨運鐵路改成的空中花園，離街道 9 公尺 */
  high(p){for(let w=-280;w<=280;w++){for(let u=-6;u<=6;u++){const a=Math.abs(u),n=hash(u,2,w);p(u,8,w,BXCO+2);p(u,9,w,a===6?TERRA+3:Math.abs(u-Math.round(2*Math.sin(w/24)))<=2?BXCO+1:a===4&&w%3?IRONBLK:GRASS);if(a===6){p(u,7,w,TERRA+3);p(u,10,w,BXPN+1)}else if(Math.abs(u-Math.round(2*Math.sin(w/24)))>2&&n<.3)p(u,10,w,n<.1?BUSH:n<.2?LEAVES:n<.25?FLOWER_R:DGRS+0*n)}if(rnyMod(w,14)===0)for(const s of[-5,5]){p.box(s,1,w,s,7,w,TERRA+3);p(s-Math.sign(s),7,w,TERRA+3)}if(rnyMod(w,28)===10){const c=Math.round(2*Math.sin(w/24));p.box(c+2,10,w,c+2,10,w+3,BXWD+9)}}
    for(let i=0;i<14;i++){const w=-260+i*40,u=i&1?-4:4;p.box(u,10,w,u,12,w,LOG);p.disc(u,13,w,2,LEAVES);p.disc(u,14,w,1,LEAVES)}
    for(const z of[-40,40]){p.box(-6,10,z-1,-6,11,z+1,AIR);rnyFlt(p,-16,0,z,0,9,1,BXST,BXCO+2);p.box(-7,9,z-1,-7,9,z+1,BXCO+2)}for(const w of[-280,280])p.box(-6,10,w,6,10,w,BXPN+1);
    // 穿過一棟紅磚廠房
    for(let y=1;y<=34;y++)for(const[u,w,t,e]of rnyRect(-13,13,90,136))p(u,y,w,e===2||y%6===0||rnyMod(t,6)===0?BRICK:y>34-2?SANDSTONE:KWARA);p.box(-13,34,90,13,34,136,BXCO+2);for(const w of[90,136]){p.box(-6,1,w,6,6,w,AIR);p.box(-6,9,w,6,17,w,AIR);p.box(-6,9,w,6,9,w,BXCO+1)}p.box(-6,18,91,6,18,135,BXCO+2);for(let w=95;w<136;w+=10)p(0,17,w,GLOW);p.chest(3,10,-20,1,2);p.chest(-3,10,22,0,1)}
};
const rnyLim=t=>rnyMod(t,3)?BXCO:CALCITE;
/* 一般街區：每塊 160×62，兩三棟大樓；底座四層，上面往內縮 */
const rnySt=s=>s===3?2:s;// 整面金色的那一款太亮，換掉
function rnyCity(p,A,H){for(const B of H?[40,120,200,280,360]:[-360,-280,-200,-120,-40]){const X=A+13,Z=B+9,C=B<-210&&A===-180||(A===180||A===360)&&B>=120&&B<200||A===-540&&B>=-120&&B<200||A===-360&&B>=-120&&B<200;if(C&&!(A===-180&&B<-210)&&(A===180||A===360)){const x=A===180?193:437;rnyTow(p,x,x+90,Z,Z+62,70,A===180?4:1);continue}if(C&&A===-180)continue;
    if(A===-540||A===-360){if(B>=-120&&B<200){const x=A===-540?-527:-331,h=90+(hash(A,1,B)*110|0),f=A===-540?-387:-331;rnyTow(p,A===-540?-460:-331,A===-540?-388:-260,Z,Z+62,h,rnySt(hash(A,2,B)*7|0));rnyTow(p,A===-540?-527:-250,A===-540?-470:-193,Z,Z+62,50+(hash(A,3,B)*60|0),1);const s=(hash(A,4,B)*40|0);for(let i=0;i<3;i++)rnyBb(p,1,f+(A===-540?0:-1),Z+2+i*20,Z+20+i*20,7,20+(hash(i,s,1)*8|0),s+i);rnyBb(p,1,f+(A===-540?0:-1),Z+4,Z+38,32,52,s+3);rnyBb(p,1,f+(A===-540?0:-1),Z+42,Z+60,32,70,s+4);continue}}
    const n=hash(A,5,B)<.5?2:3,L=154/n|0;for(let i=0;i<n;i++){const v=hash(A,i+6,B),x=X+i*L,h=v<.25?24+(v*80|0):40+(v*130|0);if(v<.45)rnyWing(p,x,x+L-3,Z,Z+62,h,{W:[BRICK,SANDSTONE,TERRA+1,CALCITE,TERRA][v*97%5|0],Q:CALCITE,G:KWARA,R:BXCO+2,k:99,fl:4,bay:4,dm:0});else{rnyTow(p,x,x+L-3,Z,Z+62,24,rnySt(v*91%7|0));rnyTow(p,x+4,x+L-9,Z+6,Z+54,h,rnySt(v*91%7|0))}
      if(v<.3){p.box(x+8,h+2,Z+12,x+13,h+3,Z+17,BXWD+1);for(let y=h+4;y<h+9;y++)p.disc(x+10,y,Z+14,2.4,BXWD+1);p.disc(x+10,h+9,Z+14,1.4,BXCO+2)}}}
  for(let i=H*8;i<8+H*8;i++){const w=-350+i*48+(hash(A,i,3)*20|0);if(rnyNear(RNYST,w)[0]>8&&A!==-360)rnyCar(p,A+(i&1?-5:5),w,0,hash(A,i,4)<.5?YWOOL:[BXCO,BXCO+3,BXCO+9,RWOOL][i%4])}}
const RNYX=[0,1].flatMap(H=>[-540,-360,-180,0,180,360].map((A,i)=>{const W=H?245:-155;return{k:'_c'+i+(H?'s':'n'),u:A+90,w:W,r:0,nf:1,br:225,lod:4,build:p=>rnyCity(rnyOff(p,-A-90,0,-W),A,H)}}));
const rnyT=thmAdd({k:'newyork1',real:1,H:288,n:'真實比例・紐約中城',sn:'中城散步手冊',d:'時代廣場的看板、中央車站的星空天花板、溜冰場、中央公園和高架公園',in:'站在時代廣場中間，四面都是發亮的看板',R:1000,G:RNYG,sp:[-362,120,0,.12],fr:[-374,112],fb:BXCO+9,pad:5,col:rnyFill(rnyAt,RNYG),trees:rnyTr,
 marks:[{k:'times',n:'時代廣場',h:'紅色大階梯在北邊，南邊是 111 公尺高的時代廣場一號',u:RNYTS[0],w:RNYTS[1],r:90,br:135,nf:1,lod:2,pre:1,a:[-14,10]},{k:'rock',n:'洛克斐勒中心',h:'主樓高 260 公尺，前面是溜冰場和聖誕樹',u:RNYRK[0],w:RNYRK[1],r:62,br:72,nf:1,lod:2,pre:1,a:[45,-30]},{k:'grand',n:'中央車站',h:'大廳長 84 公尺，抬頭看星空天花板',u:RNYGC[0],w:RNYGC[1],r:54,br:62,nf:1,lod:2,pre:1,a:[0,46]},{k:'park',n:'中央公園',h:'北邊，畢士達噴泉和湖上的弓橋',u:RNYPK[0],w:RNYPK[1],r:78,br:88,nf:1,lod:2,pre:1,a:[50,28]},{k:'high',n:'高架公園',h:'西邊，走樓梯上去的空中花園',u:RNYHL[0],w:RNYHL[1],r:50,br:62,nf:1,lod:2,pre:1,a:[-15,-46]}],
 zone:(u,w)=>w<-440?'中央公園':u<-590?'高架公園':Math.abs(u+360)<40&&w>-130&&w<210?'時代廣場':'中城',loot:rnyLoot,
 onStamp(n,N){if(n===N)achieve('rnyny')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#24284a',0,0,120,72);R('#3a3864',0,26,120,30);R('#4a4c5c',0,14,34,46);R('#585a6c',86,8,34,52);R('#70727c',54,20,12,38);[['#f04848',4,20,24,12],['#40b8e8',4,36,14,18],['#f8d048',20,36,12,14],['#e868b0',90,14,26,16],['#58d080',90,34,12,20],['#f89038',104,34,12,14],['#f8f8f0',56,24,8,8],['#48a0f0',56,34,8,10]].forEach(a=>R(...a));R('#f8f8ff',59,12,2,8);R('#fffbd0',57,10,6,5);R('#585c68',0,60,120,12);for(let i=0;i<5;i++)R(i%2?'#a82020':'#d83030',42,56+i*3,36,3)}});
rnyExtra(rnyT,RNYX);rnyLink(rnyT,RNYB,RNYX,{times:['_c0n','_c0s','_c1n','_c1s'],rock:['_c2n'],grand:['_c4n','_c4s','_c5n','_c5s']});
ACHV.push(['rnyny','中城走透透','在真實比例的紐約中城走遍每個景點']);
/* ======== 夏威夷 ======== 東邊是歐胡島（鑽石頭山、威基基、檀香山），西邊隔一段海是夏威夷島（火山、黑沙灘） */
const RNYDH=[800,100],RNYDT=2.356,RNYDS=[Math.round(800+Math.cos(2.356)*496),Math.round(100+Math.sin(2.356)*496)],RNYWK=[-100,436],RNYIO=[-270,-150],RNYHU=[-70,130],RNYKI=[-1060,-450],RNYBS=[-950,420];
/* 鑽石頭山：火口底 60 公尺，環形山脊 140 公尺，西南角最高 */
const rnyDhH=(r,t)=>{let d=Math.abs(t-RNYDT);if(d>Math.PI)d=6.2832-d;const H=140+88*Math.min(1,1.6*Math.exp(-((d/.42)**2)));return r<250?60:r<488?60+(H-60)*(r-250)/238:r<512?H:H-(r-512)*(H>170?1.15:.85)};
/* 火山口：高原 126 公尺，火口底 4 公尺 */
const rnyKiH=r=>r<305?4:r<380?4+122*(r-305)/75:126;
/* 之字形步道：沿著路線把附近的格子記下來 [離路中心多遠, 路面高度] */
const RNYPT={};
function rnyPath(k){if(RNYPT[k])return RNYPT[k];const M=new Map(),L=[],D=k==='d',C=D?RNYDH:RNYKI,A=D?.3:.5,K=D?3:2,n=D?5200:4400;for(let i=0;i<=n;i++){const q=i/n,v=q*K+(D?0:0),f=v-Math.floor(v),tr=(f<.25?f*4:f<.75?2-f*4:f*4-4),r=D?238+q*254:296+q*92,t=(D?RNYDT:0)+A*tr,x=C[0]+Math.cos(t)*r,z=C[1]+Math.sin(t)*r,h=D?rnyDhH(r,t):rnyKiH(r);if(i%6===0)L.push([x,z]);const X=Math.round(x),Z=Math.round(z);for(let a=-7;a<=7;a++)for(let c=-7;c<=7;c++){const d=Math.hypot(X+a-x,Z+c-z);if(d>7)continue;const e=(X+a+2000)*4096+Z+c+2000,o=M.get(e);if(!o||d<o[0])M.set(e,[d,h])}}return RNYPT[k]={M,L}}
const rnyTrl=(k,u,w,h,B)=>{const o=rnyPath(k).M.get((u+2000)*4096+w+2000);if(!o)return null;if(o[0]<=1.8){const t=Math.round(o[1]*2);return[t>>1,B,1,t&1?BXSL:0]}return[Math.round(o[1]+(h-o[1])*clamp((o[0]-1.8)/5,0,1)),GRASS,3]};
/* 通進鑽石頭山火口的路：先爬坡，再穿過隧道 */
const rnyRd=u=>clamp((u-20)/240,0,1)*60;
function rnyHA(u,w){const n=N.b.n2(u/60,w/60),m=N.b.n2(u/17+90,w/17),sea=d=>[-Math.min(7,2+(d/14|0)),SAND,2];
  if(u<-430){// 夏威夷島
    const x=u-RNYKI[0],z=w-RNYKI[1],r=Math.hypot(x,z),ed=Math.min(-505+n*12-u,472+n*8-w,w+1400);if(ed<0)return sea(-ed);
    if(r<470){if(r>380&&r<384&&!(Math.abs(z)<50&&x>0))return[126,MROCK,1];const h=rnyKiH(r);if(r>284&&r<394&&x>0){const o=rnyTrl('k',u,w,h+(r>305&&r<380?m*5:0),SBRICK);if(o)return o[2]===3?[o[0],r<382?MROCK:GRASS,3]:o}
      if(r<305){const l=Math.hypot(x/64,z/46)+m*.12;if(l<1)return[l>.94?3:1,Math.abs(m)<.09||hash(u>>1,2,w>>1)<.05?GLOW:l>.94?MROCK:hash(u>>2,5,w>>2)<.35?BXCO+5:BXCO+3,1];const c=Math.abs(N.b.n2(u/38+40,w/38));return[l<1.12?5:4,c<.012&&l>1.3?BXCO+5:c<.04?BXCO+3:n>.25?BXCO+2:MROCK,1]}if(r<380)return[Math.round(h+m*5*Math.min(1,(380-r)/12)),n+m*.4>.1?MROCK:BXCO+3,3]}
    if(Math.hypot(u+662,w+450)<26||Math.abs(w+450)<4&&u>-662&&u<-625)return[126,BXCO+1,1];
    const e=Math.min(126,Math.max(0,(-545-u)*1.25+n*8),Math.max(0,(330-w)*.45+n*8)),top=Math.hypot(u+640,w+450)<40?126:e>=126?126+0*n:e;if(ed<44&&w>300)return[ed<8?0:0,m>.5?MROCK:BXCO+3,1];if(ed<10)return[0,MROCK,1];return[Math.round(top),e<126&&e>30&&n>.45?MROCK:GRASS,e>0&&e<126?3:0]}
  const sh=470+n*10+350*rnySm(clamp((u-130)/330,0,1)),ed=Math.min(u+430-n*10,sh-w,w+1300);if(ed<0)return sea(-ed);
  const x=u-RNYDH[0],z=w-RNYDH[1],r=Math.hypot(x,z);let h=0;
  if(r<800){const t=Math.atan2(z,x);h=Math.max(0,rnyDhH(r,t));if(Math.hypot(u-RNYDS[0],w-RNYDS[1])<15)return[228,BXCO+1,1];
    if(r>230&&r<500&&x<0&&z>0){const o=rnyTrl('d',u,w,h+(r>256?m*4:0),SANDSTONE);if(o)return o[2]===3?[o[0],n>.1?DGRS:SANDSTONE,3]:o}
    const y=Math.abs(w+50);if(u>=20&&u<620&&y<24){const R=rnyRd(u);if(y<=4&&h<R+10){const q=Math.round(R*2);return[q>>1,y>3?BXCO+1:ROAD,1,q&1&&y>3?BXSL:q&1?BXSL:0]}if(h<R+10&&y>4)h=clamp(h,R-(y-4)*.8,R+(y-4)*1.4)}
    if(r<252){if(Math.hypot(u-600,w-(-50))<34||Math.abs(u-600-(w+50)*-.02)<3&&w>-50&&w<270||Math.abs(w-268)<3&&u>596&&u<640)return[60,Math.hypot(u-600,w+50)<34?ROAD:SANDSTONE,1];return[60+Math.round(Math.max(0,n)*3*clamp((Math.hypot(u-600,w+50)-40)/30,0,1)*(Math.abs(u-600)<14||Math.abs(w-268)<14?0:1)),n>.1?DGRS:GRASS,0]}
    if(h>0){const g=h*(1)+m*4*clamp(h/10,0,1)*(Math.hypot(u-RNYDS[0],w-RNYDS[1])<22?0:1)*clamp((y-24)/8,0,1);return[Math.round(g),m>.62&&h>25?SANDSTONE:n>.05?DGRS:GRASS,3]}}
  if(ed<44&&u<190)return[0,SAND,1];if(ed<9)return[0,u>190?MROCK:SAND,1];
  if(Math.abs(w-300)<=6&&u>-415&&u<190||Math.abs(u+170)<=6&&w>-300&&w<=300||Math.abs(w+50)<=4&&u>-170&&u<=20)return[0,Math.abs(w-300)<.6&&rnyMod(u,6)<3?ROADL+1:Math.abs(u+170)<.6&&rnyMod(w,6)<3?ROADL:ROAD,1];
  if(Math.abs(u-RNYIO[0])<=3&&w>-128&&w<-40||Math.abs(w+42)<=3&&u>-273&&u<-170||Math.abs(Math.hypot(u-RNYIO[0],w-RNYIO[1])-38)<2.5)return[0,BXCO+1,1];if(Math.abs(u-RNYHU[0])<3&&w>146&&w<300||Math.abs(u-RNYWK[0])<3&&w>300&&w<432)return[0,SANDSTONE,1];
  return[0,n>.55?DGRS:GRASS,0]}
globalThis.RNYHA=rnyHA;
const rnyPalm=(put,u,Y,w,h)=>{for(let y=1;y<=h;y++)put(u,Y+y,w,LOG,1);for(let k=0;k<8;k++){const a=k*.785;for(let i=1;i<4;i++)put(u+Math.round(Math.cos(a)*i),Y+h+(i<3?1:0),w+Math.round(Math.sin(a)*i),LEAVES)}put(u,Y+h+1,w,LEAVES)};
function rnyHTr(u,w,put){const q=hash(u,7,w);if(q>.012)return;const c=rnyHA(u,w),sd=c[1]===SAND||c[1]===BXCO+3&&w>300;if(c[2]===2||c[2]===1&&!sd||c[1]!==GRASS&&c[1]!==DGRS&&!sd)return;if(thmNear(rnyH,u,w,3))return;const Y=RNYG+c[0];if(u<-430&&c[0]>20){if(q<.008)rnyTree(put,u,Y,w,5+(hash(u,3,w)*4|0),3,LEAVES);return}
  if(c[2]===3){if(q<.004)rnyTree(put,u,Y,w,3,2,LEAVES);return}if(q<(sd?.0035:.004))rnyPalm(put,u,Y,w,8+(hash(u,3,w)*6|0));else if(!sd&&q<.006)rnyTree(put,u,Y,w,5,4,LEAVES)}
const RNYHB={
  /* 鑽石頭山頂的觀測碉堡：1908 年起的砲兵觀測站，屋頂就是觀景台 */
  dh(p){const K=BXCO+2,G=BXCO+1;for(let y=1;y<=4;y++)for(const[u,w,t,e]of rnyRect(-8,6,-1,9))p(u,y,w,y===3&&(e===2&&w>0||e===1&&u<0)?AIR:K);p.box(-8,4,-1,6,4,9,G);p.box(-7,1,0,5,3,8,AIR);p.box(-1,1,-1,1,3,-1,AIR);for(let i=-9;i<=7;i++){p(i,4,-2,K);p(i,4,10,K)}p.box(-3,1,4,-3,2,4,BXPN+1);p(-3,3,4,BXCO+3);p(3,3,4,GLOW);rnyFlt(p,11,0,4,1,4,1,BXST,G);p.box(7,1,3,7,4,5,G);for(const[u,w]of rnyRect(-8,6,-1,9))if(!(u===6&&w>=3&&w<=5))p(u,5,w,BXPN+1);p.box(-4,5,3,-3,5,3,BXWD+9);for(let k=0;k<44;k++){const a=k/44*6.283,u=Math.round(Math.cos(a)*14),w=Math.round(Math.sin(a)*14);if(!(u>-3&&w<-4))p(u,1,w,BXPN+1)}p.chest(-6,1,7,0,2);p.chest(4,5,8,1,1)},
  /* 威基基海灘：救生台、遮陽傘、衝浪板架、衝浪手銅像、雙體船 */
  waik(p){const U=[BXCO+4,BXCO+6,BXCO+9,BXCO+5,BXCO];for(let i=0;i<14;i++){const u=-46+i*7,w=4+(hash(i,1,1)*14|0);if(Math.abs(u)<4)continue;p.box(u,1,w,u,3,w,BXPN);p.disc(u,4,w,2,(a,c)=>(Math.abs(a)+Math.abs(c))&1?BXCO:U[i%5]);p.box(u+1,1,w+1,u+1,1,w+2,BXWD+1)}
    for(const s of[-26,24]){for(const a of[0,3])for(const c of[0,3])p.box(s+a,1,14+c,s+a,3,14+c,BXCO);p.box(s,4,14,s+3,4,17,BXCO+6);for(const[a,c]of rnyRect(s,s+3,14,17))p(a,7,c,BXCO+4);p.box(s+1,7,15,s+2,7,16,BXCO+4);for(const a of[0,3])for(const c of[0,3])p.box(s+a,5,14+c,s+a,6,14+c,BXCO)}
    p.box(-12,1,-10,-8,1,-6,MROCK);p.box(-11,2,-8,-11,3,-8,CU3);p.box(-9,2,-8,-9,3,-8,CU3);p.box(-11,4,-8,-9,6,-8,CU3);p(-10,7,-8,CU3);p.box(-12,5,-8,-12,6,-8,CU3);p.box(-8,5,-8,-8,6,-8,CU3);p.box(-10,2,-9,-10,8,-9,BRICK);
    for(let i=0;i<9;i++)p.box(8+i*2,1,-9,8+i*2,3,-9,[BXCO+4,BXCO+6,BXCO,BXCO+9,BXCO+5,BXCO+11,BXCO,BXCO+7,BXCO+10][i]);p.box(7,2,-10,25,2,-10,BXWD+1);
    for(const s of[-2,2])p.box(34,1,12+s,46,1,12+s,BXCO+6);p.box(37,2,10,43,2,14,BXWD+1);p.box(40,3,12,40,13,12,LOG);for(let y=4;y<=12;y++)p.box(40-Math.round((13-y)*.7),y,12,39,y,12,y%3?BXCO+5:BXCO+6);p.chest(-10,1,-3,2,1);p.chest(20,1,8,1,2);p.chest(-40,1,-6,0,1)},
  /* 伊奧拉尼宮：43×30，四周是兩層的廊道，四個角塔和前後兩座中塔 */
  iol(p){const K=CALCITE,W=SANDSTONE,D=BXCO+3,X=21,Z=15;p.box(-X,1,-Z,X,3,Z,BXCO+1);for(const[u,w,t]of rnyRect(-X,X,-Z,Z))if(t%5>1)p(u,2,w,D);
    for(const f of[3,9,15]){p.box(-X,f,-Z,X,f,Z,f===15?BXCO+2:K);if(f<15){for(let y=f+1;y<f+6;y++)for(const[u,w,t,e]of rnyRect(-X,X,-Z,Z)){const c=e===1?rnyMod(w,3)===0:e===0?rnyMod(u,3)===0:true;if(c||y===f+5)p(u,y,w,K);else if(y===f+1&&!(Math.abs(u)<=2&&f===3))p(u,y,w,BXPN)}for(let y=f+1;y<f+6;y++)for(const[u,w,t,e]of rnyRect(-X+4,X-4,-Z+4,Z-4))p(u,y,w,e===2||y===f+5?K:rnyMod(e===1?w:u,4)<2&&y>f+1?GLASS:W);for(const s of[-1,1]){p.box(-1,f+1,s*(Z-4),1,f+3,s*(Z-4),AIR)}}}
    for(const[u,w]of rnyRect(-X,X,-Z,Z))p(u,16,w,BXWA+3);const tow=(a,c,r,h)=>{for(let y=4;y<=h-4;y++)for(const[u,w,t,e]of rnyRect(a-r,a+r,c-r,c+r))if(y>15)p(u,y,w,e===2||y===16||y===h-4?K:GLASS);for(let i=0;i<4;i++)p.box(a-r+(i>>1),h-3+i,c-r+(i>>1),a+r-(i>>1),h-3+i,c+r-(i>>1),D);p.box(a-1,h+1,c,a+1,h+1,c,BXPN+1)};for(const a of[-18,18])for(const c of[-12,12])tow(a,c,2,21);for(const c of[-12,12])tow(0,c,3,23);p.box(0,24,12,0,31,12,BXPN+1);p.box(1,30,12,4,31,12,WOOL);p.box(1,29,12,4,29,12,RWOOL);p.box(1,28,12,4,28,12,BWOOL);p.box(1,31,12,1,31,12,BWOOL);
    for(const s of[-1,1])rnyFlt(p,0,0,s*(Z+3),s>0?3:2,3,3,BXST+10,K);
    // 一樓：中央大廳和寶座廳；二樓：起居室
    for(const f of[3,9])for(const s of[-1,1]){p.box(s*5,f+1,-10,s*5,f+5,10,K);p.box(s*5,f+1,-6,s*5,f+3,-4,AIR);p.box(Math.min(s*6,s*16),f,-10,Math.max(s*6,s*16),f,10,s>0?RWOOL:f===3?BWOOL:YWOOL)}p.box(-4,3,-10,4,3,10,BXWD+9);rnyFlt(p,0,3,6,3,6,1,BXST+2,BRICK);p.box(-1,9,1,1,9,6,AIR);for(const s of[-2,2])p.box(s,10,1,s,10,6,BXPN);p.box(-1,10,7,1,10,7,BXPN);for(const f of[8,14])for(const[u,w]of[[-11,0],[11,0],[0,-8],[0,9]])p(u,f,w,GLOW);
    p.box(14,4,-1,15,4,1,GOLDL);p.box(15,5,-1,15,6,-1,GOLDL);p.box(15,5,1,15,6,1,GOLDL);for(let u=7;u<15;u+=2)for(const w of[-8,8])p(u,4,w,BXST+2);p.box(-14,4,-2,-8,4,2,BXWD+9);p.chest(8,4,5,3,2);p.chest(-9,10,3,0,1);
    for(const[a,c]of[[-34,30],[34,30],[-34,-30],[34,-30]]){p.box(a,1,c,a,5,c,LPOST);p(a,6,c,LHEAD)}},
  /* 草裙舞會場：草屋頂的舞台、椰子樹和一排排座位 */
  hula(p){const T=BXWD+1;p.box(-13,1,-16,13,1,-4,BXWD+9);p.box(-12,1,-3,12,1,-3,BUSH);p.box(-3,1,-3,3,1,-3,BXST+1);for(const u of[-12,-6,6,12])p.box(u,2,-15,u,6,-15,LOG);for(const u of[-12,12])p.box(u,2,-8,u,6,-8,LOG);for(let i=0;i<5;i++)p.box(-14+i,7+i,-17+i,14-i,7+i,-6-i,SANDSTONE);for(let u=-11;u<=11;u++)for(let y=2;y<=6;y++)p(u,y,-16,y===2||u%4===0?T:hash(u,y,1)<.3?FLOWER_R*0+BXCO+4:LEAVES);for(const u of[-8,0,8])p(u,6,-11,GLOW);
    for(const u of[-9,-7,7,9]){p.disc(u,2,-13,0,BXWD+1);p(u,3,-13,BXCO)}for(let i=0;i<6;i++)for(let u=-13;u<=13;u++)if(Math.abs(u)>1)p(u,1,3+i*2,BXST+2,2);for(const s of[-1,1])for(let i=0;i<5;i++){const w=-4+i*5;p.box(s*17,1,w,s*17,3,w,BXWD+9);p(s*17,4,w,GLOW);p(s*19,1,w,FLOWER_R)}for(const s of[-1,1]){for(const w of[-14,16]){for(let y=1;y<=11;y++)p(s*21,y,w,LOG);for(let k=0;k<8;k++)for(let i=1;i<4;i++)p(s*21+Math.round(Math.cos(k*.785)*i),i<3?12:11,w+Math.round(Math.sin(k*.785)*i),LEAVES)}}p.chest(10,2,-6,2,1);p.chest(-15,1,16,0,1)},
  /* 火山口邊的觀景台 */
  kil(p){for(let w=-18;w<=18;w++){const u=-Math.round(17-Math.abs(w)*.12);if(Math.abs(w)<=18){p(u,1,w,MROCK);p(u,2,w,w%3?AIR:BXWA+3)}}p.box(-15,1,-14,-15,1,-10,BXWD+9);p.box(-15,1,10,-15,1,14,BXWD+9);for(let y=1;y<=5;y++)for(const[u,w,t,e]of rnyRect(4,18,-9,9))p(u,y,w,y<3||e===2?MROCK:rnyMod(t,3)===0?BXWD+9:GLASS);for(let i=0;i<5;i++)p.box(3+i,6+i,-10,19-i,6+i,10,BXCO+3);p.box(5,1,-8,17,5,8,AIR);p.box(4,1,-1,4,3,1,AIR);p.box(18,1,-1,18,3,1,AIR);for(const w of[-5,5])p(11,5,w,GLOW);for(const[w,k]of[[-6,MROCK],[-3,BXCO+3],[3,BXCO+5],[6,GLOW]]){p(15,1,w,BXCO+1);p(15,2,w,k)}p.chest(6,1,-7,0,2);p.chest(-13,1,16,2,1)},
  /* 火口底的熔岩湖 */
  lake(p){for(let k=0;k<64;k++){const a=k/64*6.283,u=Math.round(Math.cos(a)*78),w=Math.round(Math.sin(a)*60);if(k%8)p.box(u,1,w,u,1,w,BXPN+1);else p.box(u,1,w,u,2,w,MROCK)}for(let i=0;i<16;i++){const a=i*2.4,r=88+i*2;const u=Math.round(Math.cos(a)*r),w=Math.round(Math.sin(a)*r*.7);p.disc(u,1,w,2,MROCK);p.disc(u,2,w,1,BXCO+3)}p.chest(90,1,4,1,2);p.chest(84,1,-20,1,1)},
  /* 黑沙灘：上岸休息的綠蠵龜、椰子樹、玄武岩 */
  black(p){for(const[a,c,d]of[[-14,34,0],[8,38,1],[22,32,0],[-30,38,1],[38,36,1]]){const G=BXCO+7;p.box(a-1,1,c-1,a+1,1,c+1,G);p(a,2,c,BXCO+12);if(d){p(a,1,c-2,GRASS*0+G);p(a-2,1,c-1,G);p(a+2,1,c-1,G)}else{p(a-2,1,c,G);p(a-1,1,c-2,G);p(a-1,1,c+2,G)}}for(let i=0;i<18;i++){const u=-46+i*5.3|0,w=20+(hash(i,3,1)*30|0);if(i%3===0){p.disc(u,1,w,2,MROCK);p(u,2,w,MROCK)}}for(let i=0;i<9;i++){const u=-44+i*11,w=-6+(hash(i,2,5)*12|0),h=8+(i%3)*2;for(let y=1;y<=h;y++)p(u,y,w,LOG);for(let k=0;k<8;k++)for(let j=1;j<4;j++)p(u+Math.round(Math.cos(k*.785)*j),h+(j<3?1:0),w+Math.round(Math.sin(k*.785)*j),LEAVES)}p.box(-6,1,-16,-5,1,-12,BXWD+9);p.box(12,1,-14,12,3,-14,BXWD+9);p.box(10,3,-14,14,4,-14,BXWD+1);p.chest(0,1,14,2,1);p.chest(-24,1,12,0,2)}
};
/* 旅館：粉紅色的老旅館和後面的高樓 */
function rnyHot(p){const P={W:TERRA+1,Q:BXCO,G:GLASS,R:BXCO+1,k:99,fl:4,bay:4,dm:0};rnyWing(p,18,96,-12,4,24,P);rnyWing(p,18,34,4,24,20,P);rnyWing(p,80,96,4,24,20,P);p.box(52,24,-8,62,32,0,TERRA+1);p.disc(57,33,-4,4,BXCO);p.disc(57,34,-4,3,BXCO);p.disc(57,35,-4,1,BXCO);const Q={...P,W:BXCO};rnyWing(p,-96,-14,-10,8,24,Q);for(let u=-60;u<=-46;u+=2)p.box(u,1,10,u,12,10,BXCO);p.box(-62,12,8,-44,13,11,BXCO)}
function rnyHot2(p){[[-250,-8,60,4],[-180,-40,96,4],[-96,-50,110,1],[-24,-44,84,2],[75,-52,124,4],[122,-46,72,4],[186,-10,54,4]].forEach(([a,c,h,s])=>rnyTow(p,a,a+44,c-9,c+9,h,s))}
function rnyTun(p){for(let u=-300;u<=300;u++){const U=u+300,h=rnyHA(U,-46)[0],R=rnyRd(U);if(U<40)continue;const x=U-RNYDH[0],r=Math.hypot(x,-150),g=rnyDhH(r,Math.atan2(-150,x));if(g<R+10)continue;const Y=Math.round(R);for(let w=-5;w<=5;w++)for(let y=0;y<=7;y++){const e=Math.abs(w)===5||y===7||y===6&&Math.abs(w)===4;p(u,Y+y,w,y===0?(Math.abs(w)>3?BXCO+1:ROAD):e?BXCO+1:AIR)}if(U%12===0)p(u,Y+6,0,GLOW)}}
const RNYHX=[{k:'_hot',u:-100,w:372,br:110,b:rnyHot},{k:'_hot2',u:-130,w:270,br:280,b:rnyHot2,lod:4},{k:'_tun',u:300,w:-50,br:310,b:rnyTun}].map(x=>({k:x.k,u:x.u,w:x.w,r:0,nf:1,br:x.br,lod:x.lod||2,build:x.b}));
const rnyH=thmAdd({k:'hawaii1',real:1,H:288,n:'真實比例・夏威夷',sn:'海島健行手冊',d:'爬上 232 公尺高的鑽石頭山，看威基基海灘、王宮、火山口和黑沙灘',in:'海灘的東邊就是鑽石頭山，步道從火口裡面開始',R:1500,G:RNYG,sp:[-100,418,-1.4,.02],fr:[-92,410],fb:BXCO+6,pad:5,col:rnyFill(rnyHA,RNYG),trees:rnyHTr,
 marks:[{k:'dh',n:'鑽石頭山步道與碉堡',h:'從火口裡的停車場走之字形步道上來，碉堡頂上看得到整片海灘',u:RNYDS[0],w:RNYDS[1],r:16,br:20,nf:1,lod:2,pre:1,g:RNYG+228,a:[4,-8]},{k:'waik',n:'威基基海灘',h:'衝浪板、救生台，後面是粉紅色的老旅館',u:RNYWK[0],w:RNYWK[1],r:50,br:54,nf:1,lod:2,pre:1,a:[0,2]},{k:'iol',n:'伊奧拉尼宮',h:'西北邊，夏威夷王國的王宮，可以走進寶座廳',u:RNYIO[0],w:RNYIO[1],r:40,br:44,nf:1,lod:2,pre:1,a:[0,26]},{k:'hula',n:'草裙舞會場',h:'海灘北邊，草屋頂的舞台',u:RNYHU[0],w:RNYHU[1],r:26,br:30,nf:1,lod:2,pre:1,a:[0,18]},{k:'kil',n:'基拉韋厄火山口',h:'西邊隔著海的另一座島，懸崖高 122 公尺，只做了火口的一段',u:-662,w:RNYKI[1],r:26,br:30,nf:1,lod:2,pre:1,g:RNYG+126,a:[-6,0]},{k:'lake',n:'熔岩湖',h:'火山口的底部，從觀景台走步道下來',u:RNYKI[0],w:RNYKI[1],r:100,br:124,nf:1,lod:2,pre:1,g:RNYG+4,a:[100,0]},{k:'black',n:'黑沙灘',h:'火山島的南邊，綠蠵龜在這裡曬太陽，看看就好，不要靠太近',u:RNYBS[0],w:RNYBS[1],r:48,br:54,nf:1,lod:2,pre:1,a:[0,6]}],
 zone:(u,w)=>u<-430?(u<-505?(Math.hypot(u-RNYKI[0],w-RNYKI[1])<385?'基拉韋厄火山口':w>300?'黑沙灘':'火山島'):'海峽'):Math.hypot(u-RNYDH[0],w-RNYDH[1])<640?'鑽石頭山':w>330?'威基基':'檀香山',loot:rnyLoot,
 onStamp(n,N){if(n===N)achieve('rnyha')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#58b8f0',0,0,120,72);R('#b8e4f8',0,24,120,14);g.fillStyle='#5a7a44';g.beginPath();g.moveTo(44,42);g.lineTo(66,16);g.lineTo(78,24);g.lineTo(98,22);g.lineTo(118,42);g.fill();R('#7a8a54',70,28,30,14);R('#2888c8',0,42,120,12);R('#f0dca0',0,52,120,20);R('#f0a8b0',4,30,30,14);R('#f8f8f8',8,33,4,3);R('#f8f8f8',18,33,4,3);R('#6a4a2a',20,30,3,30);for(const[x,y]of[[8,26],[14,23],[24,23],[30,27]])R('#3a8a3a',x,y,10,4);R('#e84040',62,46,3,18);R('#f8d040',68,46,3,18);R('#f8f8f8',74,46,3,18)}});
rnyExtra(rnyH,RNYHX);rnyLink(rnyH,RNYHB,RNYHX,{waik:['_hot'],hula:['_hot2']});
ACHV.push(['rnyha','阿囉哈','在真實比例的夏威夷走遍每個景點']);
/* ---- 路人：點一下會聊天 ---- */
const RNYSN=['時代廣場除夕夜會有一顆大水晶球慢慢降下來','中央車站的星空天花板，星座的左右是反過來的','弓橋是鑄鐵做的，跨過中央公園的湖','高架公園以前是載貨火車的鐵路','溜冰場旁邊那座金色雕像是普羅米修斯'];
function rnyTkN(mb){swing();mobSound(mb,1);toast(RNYSN[Math.random()*RNYSN.length|0]);glowBurst(mb.p.x,mb.p.y+2,mb.p.z,0xffe0a0,4,.6);return true}
MOBDEF.rnygid={name:'中城導覽員',hp:20,w:.6,h:1.9,speed:1,body:0xe0b48c,drops:[],sound:[320,270],use:rnyTkN,mk:({P2,m,mat,mats,pivot,legs,root})=>{const s=mat(0xc83838),t=mat(0x303848),k=mat(0x3a2818),h2=mat(0x283048);mats.push(s,t,k,h2);for(const q of[-1,1]){const p=pivot(q*.14,.75,0);boxM(.24,.75,.26,t,0,-.37,0,p);legs.push(p);boxM(.17,.62,.22,s,q*.38,1.06,.04,root)}boxM(.56,.74,.32,s,0,1.1,0,root);boxM(.12,.16,.03,h2,.15,1.2,.17,root);const h=pivot(0,1.48,0);P2.head=h;boxM(.44,.44,.42,m,0,.22,0,h);boxM(.47,.12,.45,k,0,.36,-.03,h);boxM(.5,.16,.5,h2,0,.5,0,h);for(const q of[-1,1])boxM(.07,.08,.03,k,q*.11,.23,.22,h);boxM(.15,.05,.03,k,0,.09,.22,h)}};
BCW.rnygid='真實比例・紐約的街道和廣場';TAPFRIEND.add('rnygid');
rnyT.spawn=()=>{const T=rnyT,u=P.p.x-THX,w=P.p.z-T.Z;if(mobs.filter(m=>m.type==='rnygid').length>=6)return;for(let q=0;q<6;q++){const A=Math.random()*6.283,r=12+Math.random()*26,U=Math.floor(u+Math.cos(A)*r),W=Math.floor(w+Math.sin(A)*r),x=THX+U,z=T.Z+W;if(!loadedAt(x,z))continue;const c=rnyAt(U,W);if(c[2]!==1||c[0]<0||c[1]===GRASS)continue;const Y=chunks.get(K(x>>4,z>>4)).hmap[(x&15)+(z&15)*CS];if(Y>RNYG+c[0]+2)continue;const m=spawnMob('rnygid',x+.5,Y+.05,z+.5);if(m)m.home=[x+.5,Y,z+.5];return}};
const RNYSH=['阿囉哈是你好，也是再見，還有愛的意思','草裙舞的手勢在說故事，海浪、風和花都有自己的動作','鑽石頭山的步道是 1908 年為了守海岸開的','伊奧拉尼宮很早就有電燈了','看到海龜要離遠一點，讓牠好好休息'];
function rnyTkH(mb){swing();mobSound(mb,1);toast(RNYSH[Math.random()*RNYSH.length|0]);glowBurst(mb.p.x,mb.p.y+2,mb.p.z,0xffe0a0,4,.6);return true}
MOBDEF.rnyhul={name:'草裙舞老師',hp:20,w:.6,h:1.9,speed:1,body:0xe0b48c,drops:[],sound:[320,270],use:rnyTkH,mk:({P2,m,mat,mats,pivot,legs,root})=>{const s=mat(0xe85888),t=mat(0xc8b060),k=mat(0x3a2818),h2=mat(0xf0d040);mats.push(s,t,k,h2);for(const q of[-1,1]){const p=pivot(q*.14,.75,0);boxM(.24,.75,.26,t,0,-.37,0,p);legs.push(p);boxM(.17,.62,.22,s,q*.38,1.06,.04,root)}boxM(.56,.74,.32,s,0,1.1,0,root);boxM(.12,.16,.03,h2,.15,1.2,.17,root);const h=pivot(0,1.48,0);P2.head=h;boxM(.44,.44,.42,m,0,.22,0,h);boxM(.47,.12,.45,k,0,.36,-.03,h);boxM(.5,.16,.5,h2,0,.5,0,h);for(const q of[-1,1])boxM(.07,.08,.03,k,q*.11,.23,.22,h);boxM(.15,.05,.03,k,0,.09,.22,h)}};
BCW.rnyhul='真實比例・夏威夷的步道和海灘';TAPFRIEND.add('rnyhul');
rnyH.spawn=()=>{const T=rnyH,u=P.p.x-THX,w=P.p.z-T.Z;if(mobs.filter(m=>m.type==='rnyhul').length>=6)return;for(let q=0;q<6;q++){const A=Math.random()*6.283,r=12+Math.random()*26,U=Math.floor(u+Math.cos(A)*r),W=Math.floor(w+Math.sin(A)*r),x=THX+U,z=T.Z+W;if(!loadedAt(x,z))continue;const c=rnyHA(U,W);if(c[2]!==1||c[0]<0||c[1]===GRASS)continue;const Y=chunks.get(K(x>>4,z>>4)).hmap[(x&15)+(z&15)*CS];if(Y>RNYG+c[0]+2)continue;const m=spawnMob('rnyhul',x+.5,Y+.05,z+.5);if(m)m.home=[x+.5,Y,z+.5];return}};
