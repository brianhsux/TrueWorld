'use strict';
/* 真實比例：美國城市。vegas1 拉斯維加斯與西岸、boston1 波士頓與東岸。1 格 = 1 公尺，地面 G=12。實際尺寸／遊戲尺寸：
   噴泉湖 366×183、水柱 140／366×183、140　金字塔飯店 184×184×107／185×185×107　人面獅身 長 80 高 32／80、32　摩天輪 高 168、直徑 158／168、158
   九曲花街 直線 126、8 個彎／126、8　惡魔島監獄 長 152、燈塔 26／153、26　中國戲院 高 27／27
   昆西市場 長 163／163　獨立廳 尖塔 51／51　路易斯大教堂 尖塔 40／40
   地標之間的距離縮短了，建築本身沒有縮小 */
const RUDG=12;
/* ---- 共用的小工具 ---- */
const rudMod=(a,n)=>((a%n)+n)%n,rudV=(k,u,y,w)=>typeof k==='function'?k(u,y,w):k;
// 一塊平面形狀的外框：[u,w,沿著牆的座標,朝向 0 南北 1 東西 2 轉角]
function rudEdge(a,b,c,d,ins){const L=[];for(let u=a;u<=b;u++)for(let w=c;w<=d;w++){if(!ins(u,w))continue;const x=!ins(u-1,w)||!ins(u+1,w),z=!ins(u,w-1)||!ins(u,w+1);if(x||z)L.push([u,w,x?w:u,x&&z?2:x?1:0])}return L}
const rudRect=(a,b,c,d)=>rudEdge(a,b,c,d,(u,w)=>u>=a&&u<=b&&w>=c&&w<=d);
const rudLine=(p,a,b,k)=>{const n=Math.max(1,Math.ceil(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]),Math.abs(b[2]-a[2]))));for(let i=0;i<=n;i++){const t=i/n;p(Math.round(a[0]+(b[0]-a[0])*t),Math.round(a[1]+(b[1]-a[1])*t),Math.round(a[2]+(b[2]-a[2])*t),k)}};
const rudOff=(p,U,Y,W)=>{const q=(u,y,w,b,m)=>p(u+U,y+Y,w+W,b,m);q.box=(a,b,c,d,e,f,k)=>p.box(a+U,b+Y,c+W,d+U,e+Y,f+W,k);q.disc=(u,y,w,r,k,i)=>p.disc(u+U,y+Y,w+W,r,k,i);q.chest=(u,y,w,f,l)=>p.chest(u+U,y+Y,w+W,f,l);return q};
/* 一棟有斜屋頂的翼樓：o 是 {W 牆,Q 石角,G 窗,R 屋頂,k 屋頂每升一格往內縮幾格,rh 屋頂最高幾格,fl 樓高,bay 窗距,dm 老虎窗間距,op 開口,y0} */
function rudWing(p,x0,x1,z0,z1,h,o){const{W,Q,G=KWARA,R,k=.55,rh=99,fl=4,bay=4,dm=8,y0=0,op}=o,L=rudRect(x0,x1,z0,z1);
  for(let y=y0;y<=h;y++)for(const[u,w,t,e]of L){if(op&&op(u,y,w)){p(u,y,w,AIR);continue}const v=rudMod(y-1,fl),c=rudMod(t,bay);let b=rudV(W,u,y,w);if(e===2||y<2||y===h||y===h-1&&c%2===0)b=Q;else if(y<h-1){if(v>=1&&v<=fl-2&&(c===1||c===2&&bay>3))b=G===LITW?G:hash(t,y/fl|0,x0+z0+e)<.07?LITW:G;else if(v===0&&c&&c<3)b=Q}p(u,y,w,b)}
  const a=(x1-x0)/2,d=(z1-z0)/2,m=Math.min(a,d);let i=0;for(;i<rh&&i*k<=m;i++){const s=Math.floor(i*k),q=Math.floor((i+1)*k);for(let u=x0+s;u<=x1-s;u++)for(let w=z0+s;w<=z1-s;w++){const n=Math.min(u-x0-s,x1-s-u,w-z0-s,z1-s-w);if(n<=Math.max(0,q-s-1))p(u,h+1+i,w,rudV(R,u,i,w))}}
  const s=Math.floor((i-1)*k);for(let u=x0+s;u<=x1-s;u++)for(let w=z0+s;w<=z1-s;w++)p(u,h+i,w,rudV(R,u,i,w));if(m-s<2)for(const[u,w]of rudRect(x0+s,x1-s,z0+s,z1-s))if((u+w)%2===0)p(u,h+i+1,w,BXPN+1);
  if(dm){const D=(u,w,ax,s)=>{for(let j=-1;j<=1;j++)for(let y=1;y<=4;y++)for(let q=0;q<3;q++){const U=ax?u-s*q:u+j,V=ax?w+j:w-s*q;p(U,h+y,V,q===0?(j||y===1?Q:G):y===4?rudV(R,U,y,V):j?W:AIR)}for(let q=0;q<3;q++){p(ax?u-s*q:u,h+5,ax?w:w-s*q,rudV(R,u,5,w));for(const j of[-1,1])p(ax?u-s*q:u+j,h+4,ax?w+j:w-s*q,rudV(R,u,4,w))}};
    for(let u=x0+4;u<=x1-4;u+=dm){D(u,z1,0,1);D(u,z0,0,-1)}for(let w=z0+4;w<=z1-4;w+=dm){D(x1,w,1,1);D(x0,w,1,-1)}}}
/* 圓塔加尖錐屋頂 */
function rudTur(p,U,W,r,h,rh,o){const E=rudEdge(-r-1,r+1,-r-1,r+1,(a,c)=>Math.hypot(a,c)<=r+.3);for(let y=o.y0||0;y<=h;y++)E.forEach(([a,c],i)=>{const g=Math.atan2(c,a)/6.2832*Math.round(r*1.6);p(U+a,y,W+c,y<2||y>=h-1?o.Q:rudMod(y-1,o.fl||4)>=1&&rudMod(y-1,o.fl||4)<=2&&rudMod(g,1)<.45?(o.G||KWARA):rudV(o.W,a,y,c))});
  for(let i=0;i<=rh;i++){const q=(r+1)*(1-i/rh);p.disc(U,h+1+i,W,q,(a,c)=>rudV(o.R,a,i,c),i<2?-1:q-2)}p.box(U,h+rh+1,W,U,h+rh+3,W,BXPN+1)}
/* 一般的現代高樓：樣式 [骨架,玻璃,直條間距,有沒有陽台] */
const RUDS=[[BXCO+2,TGLS,4,0],[BXCO+3,KWARA,2,0],[BXCO,TGLS,3,0],[GOLDL,GOLDL,6,0],[TERRA+2,KWARA,3,0],[BXCO+1,TGLS,5,1],[BXCO,KWARA,6,1],[NCWN,TGLS,8,0]];
function rudTow(p,x0,x1,z0,z1,h,s,cr=0){const[F,L,n,bal]=RUDS[s],E=rudRect(x0,x1,z0,z1);for(let y=1;y<=h;y++){const v=y%4;for(const[u,w,t,e]of E)p(u,y,w,y<5?(y===4?F:e===2||t%6===0?F:hash(t>>2,3,x0)<.4?LITW:TGLS):e===2||rudMod(t,n)===0||v===0||y>h-3?F:hash(t>>1,y>>2,x0+e)<.05?LITW:L);if(bal&&v===0&&y<h-6&&y>6)for(const[u,w,t]of rudRect(x0-1,x1+1,z0-1,z1+1))if(rudMod(t,10)>2){p(u,y,w,BXCO);p(u,y+1,w,BXPN)}}
  p.box(x0+1,h,z0+1,x1-1,h,z1-1,BXCO+2);const c=(x0+x1)>>1,d=(z0+z1)>>1;p.box(c-6,h+1,d-5,c+6,h+4,d+5,BXCO+1);if(cr)for(let y=5;y<=cr;y++)p(c,h+y,d,y%6<3?RWOOL:WOOL)}
const rudLeaf=(put,u,y,w,r,b)=>{for(let a=-r;a<=r;a++)for(let q=-r;q<=r;q++)for(let c=-r;c<=r;c++)if(a*a+q*q*1.4+c*c<r*r+1.2)put(u+a,y+q,w+c,b)};
const rudPine=(put,u,Y,w,th)=>{for(let y=1;y<=th;y++)put(u,Y+y,w,LOG,1);for(let y=3;y<=th+2;y++){const r=Math.max(0,(th+3-y)*.3)*(y&1?1:.7);for(let a=-3;a<=3;a++)for(let k=-3;k<=3;k++)if(Math.hypot(a,k)<=r+.2)put(u+a,Y+y,w+k,PINE)}};
const rudDm=(p,U,Y,W,r,h,k)=>{for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++){const d=Math.hypot(a,c);if(d>r+.3)continue;const f=e=>Math.round(h*Math.sqrt(Math.max(0,1-(e/(r+.4))**2))),y=f(d),z=f(d+1.3);for(let q=Math.min(y,z);q<=y;q++)p(U+a,Y+q,W+c,k(a,c,q))}};
const rudD4=[[1,0],[-1,0],[0,1],[0,-1]],rudFlt=(p,u,y,w,d,n,h,st,f)=>{const[a,c]=rudD4[d];for(let i=0;i<n;i++)for(let j=-h;j<=h;j++){const U=u+a*i+c*j,W=w+c*i+a*j;for(let q=1;q<=i;q++)p(U,y+q,W,f);p(U,y+1+i,W,st,d);for(let q=2;q<5;q++)p(U,y+i+q,W,AIR)}};
const rudNear=(L,x)=>{let b=999,k=0;for(const v of L){const d=Math.abs(x-v);if(d<b){b=d;k=v}}return[b,k]};
const rudFill=(at,G)=>(u,w,set)=>{const[h,b,t,sl,wt]=at(u,w),Y=G+h,W=G+(wt||0);set(0,BEDROCK);for(let y=1;y<Y;y++)set(y,y>Y-3&&b===GRASS?DIRT:h<0||h>1?BXCO+1:STONE);set(Y,b);if(t===2)for(let y=Y+1;y<W;y++)set(y,WATER);if(sl)set(Y+1,sl)};
const rudTree=(put,u,Y,w,th,r,b)=>{for(let y=1;y<=th;y++)put(u,Y+y,w,LOG,1);rudLeaf(put,u,Y+th+1,w,r,b)};
const rudCar=(p,u,w,ax,k)=>{const a=ax?2:1,b=ax?1:2;p.box(u-a+(ax?0:1),1,w-b+(ax?1:0),u+a-(ax?1:0),1,w+b-(ax?0:1),k);p(u,2,w,SGLASS+4);if(ax)p(u-1,2,w,SGLASS+4);else p(u,2,w-1,SGLASS+4)};
const rudExtra=(T,X)=>{for(const m of X){m.T=T;m.done=0;T.all.unshift(m)}T.rudx=X};
{const f=fvTick;let D=null;fvTick=function(){f();const T=fvT;if(T&&T.rudx&&T.fvD!==D){D=T.fvD;for(const m of T.rudx)fvJ.push([-1,()=>fvMark(T,m)]);for(const m of T.marks)if(m.pre)fvJ.push([-1,()=>fvMark(T,m)]);for(const m of[...T.all].reverse())if(m.build)fvJ.push([-1,()=>{if(!m.done)thmBuild(T,m)}])}}}// 先全部蓋好再取樣，遠景才不會缺一半；pre 的地標最先取樣，才會用自己的細緻度
/* 地標疊在大建築上面時，一定要先蓋大建築，不然寶箱會被蓋掉 */
const rudLink=(T,B,X,need)=>{for(const m of T.marks){const f=B[m.k],n=need[m.k]||[];if(f)m.build=p=>{for(const x of X)if(n.includes(x.k)&&!x.done)thmBuild(T,x);f(p)}}};
const rudLoot=()=>[[EMERALD,3,8,.6],[GINGOT,2,6,.5],[IINGOT,3,7,.5],[BREAD,2,4,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]];
/* ======== 拉斯維加斯與西岸 ======== 中間是賭城大道，東北是舊金山，西邊是好萊塢和 66 號公路 */
const RUDFO=[-113,-60],RUDLX=[-214,400],RUDHR=[170,-60],RUDSG=[0,650],RUDLO=[623,-450],RUDLA=[600,-220],RUDAL=[700,-850],RUDCH=[-620,-360],RUDRT=[-620,260];
/* 俄羅斯山：西邊高 34 公尺，東坡就是九曲花街 */
const rudHill=(u,z)=>{const f=u<330?0:u<440?34*(u-330)/110:u<=560?34:u<686?34*(1-(u-560)/126):0;return f*clamp((130-Math.abs(z))/68,0,1)};
const rudZig=u=>6.5*Math.sin((u-560)/126*8*Math.PI);
function rudVg(u,w){const n=N.b.n2(u/50,w/50),P=BXCO+1;
  // 惡魔島和海灣
  if(u>330&&w<-620){const x=u-RUDAL[0],z=w-RUDAL[1];if(w>-634)return[0,P,1];if(x>=140&&x<=176&&z>=62&&z<=96)return[1,BXCO+2,1];const d=Math.hypot(x/255,z/90)+N.b.n2(u/40+9,w/40)*.09;if(d>=1)return[-Math.min(7,2+((d-1)*30|0)),SAND,2];
    if(Math.abs(x)<122&&Math.abs(z)<42)return[38,Math.abs(z)<24||Math.abs(x)>84||z>30?P:GRASS,1];let h=38*rudSm(clamp((1-d)*3,0,1))+N.b.n2(u/12,w/12)*2;const e=Math.max(Math.abs(x)-122,Math.abs(z)-42);if(e<14)h=h+(38-h)*(1-e/14);
    const k=clamp((150-x)/268,0,1),q=Math.abs(z-(76-34*k)),H=1+37*k;if(x>-121&&x<152&&z>41){if(q<=2.6){const t=Math.round(H*2);return[t>>1,P,1,t&1?BXSL:0]}if(q<14)h=clamp(h,H-(q-2.6)*1.2,H+(q-2.6)*1.4)}
    return[Math.max(0,Math.round(h)),h>3&&h<30&&n+N.b.n2(u/9,w/9)*.5>-.1?MROCK:GRASS,3]}
  // 舊金山
  if(u>320&&w<-130){const z=w-RUDLO[1],h=rudHill(u,z);if(u>=560&&u<686&&Math.abs(z)<=12){const t=Math.round(h*2),s=t&1;if(Math.abs(z)>=10.5)return[t>>1,STONE,1,s?BXSL:0];if(Math.abs(z-rudZig(u))<3.3)return[t>>1,BRICK,1,s?BXSL+1:0];return[Math.round(h),GRASS,1]}
    if(Math.abs(u-552)<=7&&Math.abs(z)<62)return[34,Math.abs(u-552)<=4?ROAD:P,1];if(Math.abs(u-694)<=7&&w<-130&&w>-620)return[0,Math.abs(u-694)<=4?(Math.abs(u-694)<.6&&rudMod(w,6)<3?ROADL:ROAD):P,1];if(h>0)return[Math.round(h),GRASS,3];
    if(u>556&&u<648&&w>-262&&w<-178){if(Math.abs(u-592)<=7)return[0,Math.abs(u-592)<=4?ROAD:P,1];if(u>592)return[0,u>622?GRASS:P,1]}if(Math.abs(w+160)<=6&&u>400)return[0,ROAD,1];return[0,u>430&&u<586&&w>-300?GRASS:n>.3?P:GRASS,u>430&&u<586&&w>-300||n<=.3?0:1]}
  // 好萊塢
  if(Math.hypot(u-RUDCH[0],w-RUDCH[1])<170){const x=u-RUDCH[0],z=w-RUDCH[1];if(z>=34&&z<=40)return[0,rudMod(x,5)===0&&z===37?GOLDL:rudMod(x,5)<2||rudMod(x,5)>3?(z>=36&&z<=38?TERRA+1:BXCO+3):BXCO+3,1];if(z>40&&z<56)return[0,Math.abs(z-48)<.6&&rudMod(u,6)<3?ROADL+1:ROAD,1];if(z>=56&&z<60)return[0,P,1];if(Math.abs(x)<26&&z>4&&z<34)return[0,hash(x>>1,3,z>>1)<.45?BXCO+2:hash(x>>1,4,z>>1)<.3?TERRA+1:P,1];return[0,z<34&&Math.abs(x)<60?P:n>.1?GRASS:SAND,Math.abs(x)<60&&z<34?1:0]}
  // 66 號公路
  if(u<-380){const z=w-RUDRT[1];if(Math.abs(z-24)<=6)return[0,Math.abs(z-24)<.6&&rudMod(u,8)<4?ROADL+1:ROAD,1];if(Math.abs(u-RUDRT[0])<44&&z>-22&&z<18)return[0,BXCO+2,1];const m=N.b.n2(u/70+20,w/70);if(u<-720&&m>.1){const h=Math.min(46,(m-.1)*260);return[Math.round(h),h>1?TERRA:SAND,h>1?3:0]}return[0,n>.42?TERRA:SAND,0]}
  // 賭城大道
  const a=Math.abs(u);if(a<=22){if(Math.abs(w-RUDSG[1])<9&&a<=3)return[0,GRASS,1];return[0,a<=2?(w<620?GRASS:BXCO+2):a>15?P:a>7&&a<8.1&&rudMod(w,6)<3?ROADL:ROAD,1]}
  {const x=u-RUDFO[0],z=w-RUDFO[1],q=Math.pow(Math.abs(x)/91.5,4)+Math.pow(Math.abs(z)/183,4);if(q<1)return[-3,SAND,2];if(q<1.14||x>0&&Math.abs(z)<190&&u<0)return[0,SANDSTONE,1];if(u<-200&&u>-360&&Math.abs(z)<200)return[0,n>.1?GRASS:P,1]}
  if(Math.abs(u-RUDLX[0])<112&&Math.abs(w-RUDLX[1])<112||u<0&&u>-104&&Math.abs(w-400)<24)return[0,Math.abs(w-400)<4&&u>-124?BXCO+2:SANDSTONE,1];if(u>22&&u<190&&Math.abs(w+60)<=9)return[0,rudMod(u+w,6)===0?TERRA+2:P,1];if(Math.abs(u-RUDHR[0])<26&&Math.abs(w-RUDHR[1])<30)return[0,P,1];
  if(a<260&&w>-430&&w<620)return[0,n>.35?GRASS:P,n>.35?0:1];return[0,n>.42?TERRA:SAND,0]}
const rudSm=t=>t*t*(3-2*t);
const rudPalm=(put,u,Y,w,h)=>{for(let y=1;y<=h;y++)put(u,Y+y,w,LOG,1);for(let k=0;k<8;k++){const a=k*.785;for(let i=1;i<4;i++)put(u+Math.round(Math.cos(a)*i),Y+h+(i<3?1:0),w+Math.round(Math.sin(a)*i),LEAVES)}put(u,Y+h+1,w,LEAVES)};
function rudVTr(u,w,put){if(u===0&&rudMod(w,18)===0&&w<610&&w>-900&&Math.abs(w-60)>4)return rudPalm(put,u,RUDG,w,9);const q=hash(u,7,w);if(q>.009)return;const c=rudVg(u,w);if(c[2]===1||c[2]===2||thmNear(rudVW,u,w,3))return;const Y=RUDG+c[0];
  if(c[1]===SAND){if(q<.0016){const h=3+(hash(u,3,w)*3|0);for(let y=1;y<=h;y++)put(u,Y+y,w,BXCO+7);put(u+1,Y+2,w,BXCO+7);put(u+1,Y+3,w,BXCO+7)}else if(q<.003)put(u,Y+1,w,BUSH);return}if(c[1]!==GRASS)return;if(u>320&&w<-130){if(q<.005)rudTree(put,u,Y,w,5+(hash(u,3,w)*3|0),3,LEAVES)}else if(q<.004)rudPalm(put,u,Y,w,8)}
/* 水柱：白色的水花，越高越細 */
const rudJet=(p,u,w,h,r)=>{for(let y=0;y<=h;y++){const q=y<h*.8?r*(1-y/h*.6):r*.4*(1+(y-h*.8)/h*3);for(let a=-Math.ceil(q);a<=q;a++)for(let c=-Math.ceil(q);c<=q;c++)if(Math.hypot(a,c)<=q+.2&&hash(u+a,y,w+c)<.82)p(u+a,y,w+c,hash(u+a,y>>2,w+c)<.62?BXCO:WATER)}};
/* 彩繪女士：一棟維多利亞式木屋，正面朝 −u。c 主色、d 飾邊 */
function rudLady(p,Z,c,d){const W=BXCO;for(let y=1;y<=11;y++)for(const[u,w,t,e]of rudRect(0,18,Z-3,Z+4))p(u,y,w,e===2||y===6||y===11?W:e===0&&rudMod(t,5)<2&&y%5>1&&y%5<4?GLASS:c);p.box(1,0,Z-2,17,0,Z+3,BXWD+9);p.box(1,6,Z-2,17,6,Z+3,BXWD+9);
  for(let i=0;i<=4;i++)for(let u=-1;u<=18;u++)for(const s of[Z-4+i,Z+5-i]){p(u,11+i,s,BXCO+2);if(u===0||u===18)for(let w=Z-3+i;w<=Z+4-i;w++)p(u,11+i,w,u===0&&i<3&&Math.abs(w-Z-.5)<1?GLASS:i%2?d:c)}p.box(-1,15,Z,18,15,Z+1,BXCO+2);for(let i=0;i<=4;i++){p(-1,11+i,Z-4+i,W);p(-1,11+i,Z+5-i,W)}p.box(-1,16,Z,-1,17,Z,W);
  // 突出的窗台和門廊
  for(let y=2;y<=10;y++)for(let w=Z+1;w<=Z+4;w++)for(let u=-2;u<=-1;u++){const f=u===-2,g=y===2||y===6||y===10;if(!f&&w>Z+1&&w<Z+4)continue;p(u,y,w,g?d:w===Z+1||w===Z+4?W:GLASS)}p.box(-2,1,Z+1,-1,1,Z+4,W);for(let i=0;i<2;i++)p.box(-3+i,1,Z-2,-3+i,1+i,Z,BXCO+1);p.box(-1,1,Z-2,-1,2,Z,BXCO+1);p.box(0,1,Z-2,0,2,Z,BXCO+1);p.box(0,3,Z-1,0,5,Z-1,AIR);p.box(-2,3,Z-3,-2,5,Z-3,W);p.box(-2,6,Z-3,-1,6,Z,W);p.box(1,1,Z-2,2,2,Z,BXCO+1);p.box(3,1,Z-2,3,1,Z,BXCO+1);p(8,5,Z,GLOW);p(8,10,Z,GLOW)}
const RUDVB={
  /* 噴泉湖：366×183 公尺，最高的水柱 140 公尺 */
  fount(p){for(let k=0;k<120;k++){const a=k*.05236,u=Math.round(Math.cos(a)*52),w=Math.round(Math.sin(a)*120),h=14+Math.round(10*Math.sin(a*9)**2);rudJet(p,u,w,h,.6)}for(let k=0;k<15;k++){const w=-112+k*16,h=Math.round(46+34*Math.cos((k-7)*.45));rudJet(p,6,w,h,1.3)}for(const[w,h]of[[-32,118],[0,140],[32,118]])rudJet(p,-12,w,h,2.4);for(let k=0;k<24;k++){const a=k*.2618;for(let i=0;i<=20;i++){const t=i/20,u=Math.round(-12+Math.cos(a)*30*t),w=Math.round(Math.sin(a)*30*t);p(u,Math.round(44*t*(1.25-t)*1.6),w,i%3?BXCO:WATER)}}
    for(let w=-176;w<=176;w++){p(94,1,w,rudMod(w,4)===0?BXCO:BXWA+3);if(rudMod(w,22)===0){p.box(94,1,w,94,4,w,BXCO);p(94,5,w,LHEAD)}}p.chest(100,1,14,1,1);p.chest(99,1,-60,1,2)},
  /* 金字塔飯店：184 公尺見方、高 107 公尺，裡面是空的大中庭；前面有人面獅身像和方尖碑 */
  lux(p){const H=107,A=92,rr=y=>A*(1-y/H);for(let y=1;y<=H;y++){const r=Math.round(rr(y)),q=Math.round(rr(y-1));for(const[u,w,t,e]of rudRect(-r,r,-r,r))p(u,y,w,e===2||y>H-4?BXCO+1:y%4===0?BXCO+3:KWARA);if(q-r>1)for(const[u,w]of rudRect(-q+1,q-1,-q+1,q-1))p(u,y,w,KWARA)}for(const[u,w]of rudRect(-A,A,-A,A))p.box(u,1,w,u,2,w,SANDSTONE);
    // 中庭：每層內縮的走廊
    for(let y=4;y<=84;y+=4){const r=Math.round(rr(y))-9;if(r<8)break;for(const[u,w,t]of rudRect(-r,r,-r,r)){for(let k=1;k<=3;k++)p(u,y+k,w,k===1?BXCO:AIR);p(u,y,w,SANDSTONE)}const s=r+3;for(const[u,w,t,e]of rudRect(-s,s,-s,s))for(let k=0;k<4;k++)p(u,y+k,w,k===0||e===2?SANDSTONE:rudMod(t,6)===0&&k<3?BXWD+9:rudMod(t,6)===3&&k===2?GLOW:TERRA+1)}
    for(let u=-80;u<=80;u++)for(let w=-80;w<=80;w++)p(u,0,w,rudMod(u,10)===5&&rudMod(w,10)===5?GLOW:(u>>3)+(w>>3)&1?SANDSTONE:TERRA+1);for(const s of[-1,1])for(const x of[-40,-16,8,32]){p.box(x,1,s*22-1,x+2,14,s*22+1,SANDSTONE);p.box(x-1,15,s*22-2,x+3,16,s*22+2,GOLDL);p(x+1,13,s*24,GLOW)}for(let i=0;i<9;i++)p.box(-60+i,1+i,-14+i,-34-i,1+i,14-i,i%3===2?GOLDL:SANDSTONE);for(let u=-20;u<=60;u+=8)for(const s of[-34,34]){p.box(u,1,s,u+1,2,s,BXCO+4);p(u,3,s,SEALAN)}
    // 屋頂的光柱
    p.box(0,H+1,0,0,H+66,0,SEALAN);
    // 大門：從獅身像底下走進去
    p.box(84,1,-3,92,7,3,AIR);p.box(83,1,-4,92,8,-4,SANDSTONE);p.box(83,1,4,92,8,4,SANDSTONE);p.box(83,8,-4,92,8,4,SANDSTONE);
    // 人面獅身像：長 80、寬 24、高 32
    const S=SANDSTONE,T=TERRA+1;for(let u=98;u<=152;u++){const x=(u-98)/54,hw=x<.35?12:9,h=x<.3?15:16+Math.round(x*2);for(let w=-hw;w<=hw;w++){const y=Math.round(h*Math.sqrt(Math.max(0,1-(w/(hw+.6))**2)));const z=Math.round(h*Math.sqrt(Math.max(0,1-((Math.abs(w)+1)/(hw+.6))**2)));for(let k=u===98||u===152?0:Math.max(0,Math.min(z,y-1));k<=y;k++)p(u,k+1,w,k%5===4?T:S)}}for(const s of[-1,1])p.box(150,1,s*9-3,178,5,s*9+3,S);
    for(let y=17;y<=32;y++){const e=y-17,hw=e<9?7+Math.round(e*.15):8-Math.round((e-9)*.5),fr=e<2?152:154;for(let u=140;u<=fr;u++)for(let w=-hw;w<=hw;w++){const o=Math.abs(w)===hw||u===140||u===fr||y===32;if(!o)continue;const face=u===fr&&Math.abs(w)<=4&&e>1&&e<12;p(u,y,w,face?(e===8&&(Math.abs(w)===2)?BXCO+3:e===4&&Math.abs(w)<=1?TERRA+2:S):y%2?BXCO+9:GOLDL)}}p.box(155,22,0,155,24,0,S);p.box(155,14,-1,156,17,1,GOLDL);
    p.box(92,1,-2,152,5,2,AIR);p.box(92,1,-3,152,5,-3,S);p.box(92,1,3,152,5,3,S);p.box(92,6,-3,152,6,3,S);for(let u=96;u<150;u+=9)p(u,6,0,GLOW);
    for(let y=1;y<=43;y++){const r=y>40?1:2;p.box(186-r,y,24-r,186+r,y,24+r,y%7===0?GOLDL:S)}p(186,44,24,GOLDL);p.chest(-47,1,20,2,1);p.chest(50,1,0,1,2);p.chest(182,1,8,1,1)},
  /* 摩天輪：高 168 公尺、直徑 158 公尺、28 個圓形車廂 */
  wheel(p){const Y=88,R=79,W=BXCO;for(let k=0;k<720;k++){const a=k*.00873,y=Y+Math.sin(a)*R,w=Math.cos(a)*R;for(const x of[-1,0,1])p(x,Math.round(y),Math.round(w),W);p(0,Math.round(Y+Math.sin(a)*(R-2)),Math.round(Math.cos(a)*(R-2)),k%12<3?SEALAN:BXCO+1)}for(let k=0;k<28;k++){const a=k*.2244-1.5708,c=Math.cos(a),s=Math.sin(a);if(k%2===0)rudLine(p,[0,Y,0],[0,Y+s*(R-3),c*(R-3)],BXPN+1);if(k){const y=Math.round(Y+s*R),w=Math.round(c*R);for(let a1=-3;a1<=3;a1++)for(let b=-3;b<=3;b++)for(let d=-3;d<=3;d++){const q=Math.hypot(a1,b,d);if(q<=3.2&&q>2.2)p(a1+4,y+b,w+d,b<-1?W:GLASS)}}}
    p.disc(0,Y,0,3,W);for(const s of[-1,1]){p.box(Math.min(s*2,s*9),Y-2,-2,Math.max(s*2,s*9),Y+2,2,BXCO+1);for(const z of[-1,1])for(const o of[0,1])for(const q of[0,1])rudLine(p,[s*8+o,Y,q],[s*(15)+o,1,z*42+q],W)}
    // 站台和停在底下的車廂
    p.box(-14,1,-12,14,6,12,BXCO+1);p.box(-13,1,-11,13,5,11,AIR);p.box(-13,0,-11,13,0,11,BXCO+3);for(const u of[-14,14])p.box(u,1,-3,u,4,3,AIR);p.box(9,6,-10,11,6,-4,AIR);rudFlt(p,10,0,-10,2,6,1,BXST,BXCO+1);p.box(-14,7,-12,14,7,-12,BXPN+1);p.box(-14,7,12,14,7,12,BXPN+1);for(const u of[-14,14])p.box(u,7,-12,u,7,12,BXPN+1);p.box(8,7,-11,8,7,-4,BXPN+1);p.box(12,7,-11,12,7,-4,BXPN+1);
    for(let y=7;y<=12;y++)for(let u=-4;u<=2;u++)for(let w=-3;w<=3;w++){const q=Math.hypot(u+1,y-9.5,w);if(q<=3.5)p(u-3,y,w,q>2.6&&!(u===2||w===0&&u>0)?(y<8?W:GLASS):AIR)}p(-4,11,0,GLOW);for(const w of[-8,8])p(0,5,w,GLOW);p.chest(-4,7,2,1,2);p.chest(-10,1,8,0,1)},
  /* 歡迎招牌：1959 年的菱形霓虹招牌 */
  sign(p){for(const w of[-2,2]){}for(const u of[-2,2])p.box(u,1,0,u,8,0,BXCO+9);for(let u=-4;u<=4;u++)for(let y=3;y<=7;y++){const e=Math.abs(u)/4.6+Math.abs(y-5)/3.4;if(e<=1.05)p(u,y,0,e>.8?BXCO+6:(y===5&&u%2===0?BXCO+4:y===6&&u%2?BXCO+9:BXCO))}for(let u=-2;u<=2;u++)p(u,8,0,BXCO);p(0,9,0,RWOOL);p(-1,9,0,YWOOL);p(1,9,0,YWOOL);p(0,10,0,GLOW);for(const u of[-3,3])p(u,1,2,FLOWER_R);p.chest(2,1,4,2,0)},
  /* 九曲花街：y=0 是山腳 */
  lomb(p){const F=[FLOWER_R,BUSH,BUSH,LEAVES,FLOWER_R,BXCO+11];for(let u=-62;u<=62;u++){const U=u+RUDLO[0],c=rudZig(U);for(let z=-10;z<=10;z++){if(Math.abs(z)>=10.5||Math.abs(z-c)<3.3)continue;const h=Math.round(rudHill(U,z)),d=Math.abs(z-c),q=hash(U,5,z);p(u,h+1,z,d<4.4?BUSH:q<.5?F[q*12|0]:AIR)}}
    const C=[BXCO,TERRA+1,BXCO+6,SANDSTONE,CALCITE,BXCO+8];for(let i=0;i<6;i++)for(const s of[-1,1]){const x0=-62+i*21,x1=x0+18,b=Math.floor(rudHill(RUDLO[0]+x1,0));rudWing(p,x0,x1,s>0?14:-28,s>0?28:-14,b+11+(i*5+s+3)%4,{W:C[(i*2+(s>0?1:0))%6],Q:BXCO,G:GLASS,R:BXCO+2,k:99,fl:4,bay:4,dm:0,y0:b});const y=Math.floor(rudHill(RUDLO[0]+x0+4,0));p.box(x0+3,y+1,s*14,x0+5,y+3,s*14,BXWD+9)}
    for(const[t,b]of[[.3,YWOOL],[.62,RWOOL]]){const U=Math.round(560+t*126),h=Math.round(rudHill(U,0)),z=Math.round(rudZig(U));p.box(U-RUDLO[0]-1,h+1,z,U-RUDLO[0]+1,h+1,z+1,b);p.box(U-RUDLO[0],h+2,z,U-RUDLO[0],h+2,z+1,SGLASS+4)}p.chest(66,1,-6,3,1);p.chest(-66,35,5,2,2)},
  /* 彩繪女士：七棟並排的維多利亞式木屋，前面是公園草坡 */
  lady(p){[[BXCO+8,BXCO+9],[TERRA+1,BXCO+4],[BXCO+6,BXCO+12],[BXCO+7,BXCO],[BXCO+11,TERRA+2],[CALCITE,BXCO+9],[SANDSTONE,BXCO+12]].forEach((c,i)=>rudLady(p,-27+i*9,c[0],c[1]));for(const w of[-24,-6,12,30]){p.box(-5,1,w,-5,4,w,LPOST);p(-5,5,w,LHEAD)}for(const w of[-15,15]){p.box(-20,1,w-1,-20,1,w+2,BXWD+9)}rudCar(p,-10,-10,0,BWOOL);rudCar(p,-10,18,0,RWOOL);p.chest(-18,1,4,3,1);p.chest(6,1,-28,0,2)},
  /* 惡魔島：牢房大樓長 153 公尺。y=0 是山頂平台 */
  alc(p){const K=SANDSTONE,G=BXCO+1,D=BXCO+2,B=BXPN+1;for(let y=1;y<=14;y++)for(const[u,w,t,e]of rudRect(-76,76,-20,20))p(u,y,w,e===2||y<3||y>12?G:rudMod(t,6)<2&&y>4&&y<12?(y%3===0?B:GLASS):K);p.box(-76,14,-20,76,14,20,G);for(let u=-60;u<=60;u+=8)p.box(u,14,-3,u+4,14,3,GLASS);p.box(-75,0,-19,75,0,19,BXCO+1);
    p.box(-76,1,-2,-76,4,2,AIR);p.box(-2,1,20,2,4,20,AIR);for(let y=1;y<=17;y++)p.box(-77,y,-6,-77,y,-4,G),p.box(-77,y,4,-77,y,6,G);p.box(-77,15,-6,-77,17,6,G);p(-78,16,0,GOLDL);
    // 三層牢房，中間的走道叫百老匯
    for(const[z0,z1]of[[-14,-9],[-4,0],[5,10]])for(const t of[0,3,6]){for(let u=-50;u<=50;u++){p(u,t+4-(t?0:0),z0,G);for(let w=z0;w<=z1;w++)if(t<9)p(u,t+3+1,w,G);const c=rudMod(u+50,3)===0,m=(z0+z1)>>1;for(let y=t+1;y<=t+3;y++){p(u,y,m,G);for(const z of[z0,z1])p(u,y,z,c?G:B);if(c)for(let w=z0;w<=z1;w++)p(u,y,w,G)}}}
    p.box(-49,1,0,-48,2,0,AIR);p(-49,1,-1,BXSL+9);for(let u=-60;u<=60;u+=12)for(const w of[-17,-6,2,14])p(u,13,w,GLOW);for(let u=56;u<=72;u+=4)for(const w of[-10,0,10])p.box(u,1,w-2,u+1,1,w+2,BXWD+9);
    // 燈塔 26 公尺、水塔
    for(let y=1;y<=22;y++)p.disc(-94,y,0,2.4,G,1.4);p.disc(-94,22,0,3.4,G);for(const[u,w]of rudEdge(-4,4,-4,4,(a,c)=>Math.hypot(a,c)<=3.5))p(-94+u,23,w,B);p.disc(-94,23,0,1.6,GLASS,.8);p.disc(-94,24,0,1.6,GLASS,.8);p.box(-94,23,0,-94,24,0,SEALAN);p.disc(-94,25,0,2,BXCO+3);p(-94,26,0,BXCO+3);
    for(let k=0;k<6;k++){const a=k*1.047;rudLine(p,[100+Math.cos(a)*5,1,-10+Math.sin(a)*5],[100+Math.cos(a)*4,18,-10+Math.sin(a)*4],D)}for(let y=18;y<=26;y++)p.disc(100,y,-10,4.4,y===22?TERRA+2:BXCO+1,y===18?-1:3.4);p.disc(100,27,-10,4,BXCO+2);p.disc(100,28,-10,2,BXCO+2);
    for(let u=-120;u<=120;u+=1)if(u%2===0||Math.abs(u)>1)p(u,1,-41,B);p.chest(-46,1,2,2,2);p.chest(66,1,14,1,1);p.chest(-104,1,14,2,0)},
  /* 中國戲院：正面高 27 公尺，前庭留著影星的手印。正面朝 +w */
  chin(p){const R=BXCO+4,C=TERRA+2,G=CU3,K=BXCO+3;for(let y=1;y<=17;y++)for(const[u,w,t,e]of rudRect(-22,22,-56,0))p(u,y,w,e===2||y%6===0?TERRA+1:SANDSTONE);p.box(-22,17,-56,22,17,0,BXCO+2);p.box(-21,0,-55,21,0,-1,RWOOL);
    // 兩側的弧形翼牆
    for(const s of[-1,1])for(let i=0;i<=26;i++){const u=s*(12+Math.round(12*Math.sin(i/26*1.571))),w=4+i;p.box(u,1,w,u,12,w,TERRA+1);p(u,13,w,G);if(i%8===4){p.box(u,6,w,u,8,w,GOLDL)}if(i===26||i===0){p.box(u-1,1,w-1,u+1,14,w+1,SANDSTONE);for(let k=0;k<4;k++)p.box(u-(k<2?2-k:0),15+k,w-(k<2?2-k:0),u+(k<2?2-k:0),15+k,w+(k<2?2-k:0),G)}}
    // 中央門樓
    for(let y=1;y<=18;y++)for(let u=-11;u<=11;u++)p(u,y,1,Math.abs(u)>8?TERRA+1:C);for(let y=6;y<=14;y++)for(let u=-3;u<=3;u++){const a=Math.abs(u-1.8*Math.sin(y*1.1));p(u,y,2,a<1.1?GOLDL:BXCO+2)}for(const s of[-1,1]){p.disc(s*7,1,3,1.6,BXCO+2);for(let y=2;y<=17;y++)p.disc(s*7,y,3,1.1,R);p.disc(s*7,18,3,1.8,GOLDL)}for(let i=0;i<=7;i++){const h=Math.round(12-i*1.55+(i===0?1:0));for(let u=-h;u<=h;u++)for(let w=-3+(i>>1);w<=6-(i>>1);w++)if(Math.abs(u)>=h-2||w===-3+(i>>1)||w===6-(i>>1)||i===7)p(u,19+i,w,G)}for(const s of[-1,1]){p.box(s*13,20,6,s*13,21,6,G);p(s*14,22,6,GOLDL)}p.box(0,27,2,0,27,2,GOLDL);
    for(const s of[-1,0,1])p.box(s*6-1,1,0,s*6+1,4,2,AIR);for(const s of[-11,11]){p.box(s-1,1,5,s+1,1,7,BXCO+2);p.box(s,2,5,s,3,7,BXCO+2);p(s,4,7,BXCO+2)}for(const s of[-1,1])p(s*7,5,5,LANTC());
    // 觀眾席和銀幕
    p.box(-21,1,-8,21,8,-8,SANDSTONE);for(const s of[-14,14])p.box(s-2,1,-8,s+2,4,-8,AIR);p.box(-3,1,-8,3,4,-8,AIR);for(let i=0;i<11;i++)for(let u=-18;u<=18;u++)if(Math.abs(u)>1&&Math.abs(Math.abs(u)-14)>1)p(u,1,-12-i*3,BXST+2,2);p.box(-14,3,-54,14,14,-54,BXCO);p.box(-17,1,-53,17,1,-50,BXWD+9);for(const s of[-1,1])p.box(s*17,2,-54,s*17,15,-52,RWOOL);for(let w=-46;w<=-14;w+=8)for(const u of[-10,0,10])p(u,16,w,GLOW);p(0,8,-4,GLOW);p.chest(16,1,-4,1,1);p.chest(0,2,-51,2,2);p.chest(9,1,14,3,0)},
  /* 66 號公路：不鏽鋼餐館、加油站、招牌 */
  r66(p){const I=IRONBLK,R=BXCO+4;for(let y=1;y<=5;y++)for(const[u,w,t,e]of rudEdge(-12,12,-6,4,(u,w)=>Math.abs(u)<=12&&w>=-6&&w<=4&&!(Math.abs(u)>10&&(w<-4||w>2)&&Math.abs(u)+(w>0?w-2:-4-w)>12)))p(u,y,w,y===1||y===4?I:y===5?R:rudMod(t,4)===0?I:GLASS);p.box(-11,6,-5,11,6,3,I);p.box(-12,5,-4,12,5,2,I);p.box(-11,5,-5,11,5,3,I);for(let u=-11;u<=11;u++)for(let w=-5;w<=3;w++)p(u,0,w,u+w&1?BXCO:BXCO+3);p.box(-1,1,4,1,3,4,AIR);p.box(-9,1,-3,8,1,-3,R);p.box(-9,2,-3,8,2,-3,BXSL+9);for(let u=-8;u<=8;u+=2)p(u,1,-1,BXCO+4);for(let u=-10;u<=10;u+=5)if(Math.abs(u)>2){p(u-1,1,2,BXST+2,0);p(u,1,2,BXPN);p(u+1,1,2,BXST+2,1)}for(const u of[-7,0,7])p(u,5,-1,GLOW);p.box(9,1,-5,9,2,-5,FURNACE);
    p.box(-14,1,10,-14,12,10,BXCO+2);const D=['.WWWWWWW.','WWWWWWWWW','W66W.66WW','W6WWW6WWW','W66WW66WW','W6.6W6.6W','WW6WWW6WW','.WWWWWWW.','..WWWWW..'];for(let y=0;y<9;y++)for(let x=0;x<9;x++){const c=D[y][x];if(c!=='.'||y>1&&y<7)p(-18+x,19-y,10,c==='6'?BXCO+3:c==='.'&&(x===0||x===8)?AIR:BXCO)}p.box(-15,9,10,-13,10,10,YWOOL);
    // 加油站
    p.box(18,6,-8,36,6,6,BXCO);for(const[u,w]of rudRect(18,36,-8,6))p(u,6,w,R);for(const u of[21,33])for(const w of[-4,2])p.box(u,1,w,u,5,w,BXCO);for(const u of[24,30]){p.box(u,1,-1,u,2,-1,R);p(u,3,-1,SEALAN)}for(let y=1;y<=4;y++)for(const[u,w,t,e]of rudRect(22,34,-18,-11))p(u,y,w,y===4||e===2?R:w===-11&&y>1&&rudMod(u,4)?GLASS:BXCO);p.box(22,5,-18,34,5,-11,BXCO+2);p.box(27,1,-11,28,3,-11,AIR);p(28,4,-15,GLOW);p.box(-30,1,2,-26,1,4,BXCO+10);p.box(-29,2,2,-27,2,4,SGLASS+4);p.box(-30,1,1,-26,1,1,BXCO+3);
    p.chest(-10,1,-4,0,1);p.chest(33,1,-14,1,2);p.chest(0,1,10,2,0)}
};
const LANTC=()=>SEALAN;
/* 湖邊的飯店：高 151 公尺，正面往外彎 */
function rudBel(p){for(let z=-96;z<=96;z++){const f=-Math.round(z*z/240),e=Math.abs(z)===96,H=Math.abs(z)<18?151:Math.abs(z)<80?140:126;for(let u=f-20;u<=f+1;u++){const o=u===f-20||u>=f||e;if(o)for(let y=1;y<=H;y++)p(u,y,z,y<8?(rudMod(z,6)<2?CALCITE:TGLS):y%4===0||rudMod(z,4)===0||y>H-3?SANDSTONE:hash(z>>1,y>>2,u)<.06?LITW:KWARA);p(u,H,z,BXCO+2)}if(Math.abs(z)===18||Math.abs(z)===80)for(let u=f-20;u<=f;u++)p.box(u,120,z,u,H,z,SANDSTONE)}rudDm(p,-10,151,0,9,8,()=>CU3)}
function rudStr(p){[[36,64,-404,-372,120,2],[40,72,-330,-290,96,5],[34,70,-240,-200,140,0],[36,66,30,66,104,6],[40,80,110,150,150,2],[34,64,196,240,88,4],[40,76,300,344,130,5],[36,66,420,460,72,0],[40,80,520,560,110,2],[-90,-50,-410,-370,130,6],[-80,-40,150,186,60,5],[-200,-150,180,214,116,0],[-90,-46,240,276,84,2],[-90,-50,540,580,100,5]].forEach(([a,b,c,d,h,s],i)=>{rudTow(p,a,b,c,d,h,s);const f=a>0?a-1:b+1,K=[BXCO+4,BXCO+10,BXCO+6,BXCO+8,BXCO+11][i%5];for(let y=6;y<h;y+=1)if(y%4<3)for(const w of[c,d])p(f,y,w,K);for(let w=c;w<=d;w++)for(let y=8;y<=14;y++)p(f,y,w,w===c||w===d||y===8||y===14?BXCO+6:hash(w>>1,y>>1,i)<.4?SEALAN:K);p.box(Math.min(f,a>0?a-6:b+6),5,c,Math.max(f,a>0?a-6:b+6),5,d,GOLDL)});
  // 摩天輪前面的步行街
  for(const s of[-1,1])for(let i=0;i<5;i++){const x=28+i*22;if(x>126)continue;rudWing(p,x,x+18,s>0?-49:-90,s>0?-31:-71,8+i%2*4,{W:[BRICK,TERRA+1,BXCO+8,SANDSTONE,BXCO+11][i],Q:BXCO,G:LITW,R:BXCO+2,k:99,fl:4,bay:4,dm:0})}for(let u=30;u<140;u+=6)for(let w=-68;w<=-52;w+=4)p(u,10,w,(u+w)%8===0?GLOW:CHAIN)}
function rudFer(p){p.box(-3,1,-4,0,1,20,BXWD+9);for(let w=-14;w<=14;w++){const h=w<-8?(w+14)*.6:4;for(let u=5;u<=5+Math.round(h*2);u++){p(u,0,w,BXCO+9);p(u,1,w,u===5||u===5+Math.round(h*2)||Math.abs(w)===14?BXCO:BXWD+9)}}p.box(6,2,-4,12,4,10,BXCO);p.box(6,3,-5,12,3,-5,GLASS);p.box(8,5,-2,10,6,2,BXCO);p(9,7,0,BXPN+1)}
const RUDVX=[{k:'_bel',u:-250,w:-60,br:110,b:rudBel},{k:'_str',u:0,w:0,br:590,b:rudStr,lod:4},{k:'_fer',u:878,w:-770,br:30,b:rudFer}].map(x=>({k:x.k,u:x.u,w:x.w,r:0,nf:1,br:x.br,lod:x.lod||2,build:x.b}));
const rudVW=thmAdd({k:'vegas1',real:1,H:208,n:'真實比例・拉斯維加斯與西岸',sn:'公路旅行地圖',d:'140 公尺高的噴泉、金字塔飯店、168 公尺高的摩天輪，還有九曲花街和惡魔島',in:'大道兩邊都是飯店，西邊的湖上正在噴水',R:1350,G:RUDG,sp:[-19,60,.9,.02],fr:[-19,50],fb:BXCO+4,pad:4,col:rudFill(rudVg,RUDG),trees:rudVTr,
 marks:[{k:'fount',n:'湖上的噴泉',h:'大道西邊，最高的水柱有 140 公尺',u:RUDFO[0],w:RUDFO[1],r:92,br:190,nf:1,lod:2,pre:1,a:[101,0]},{k:'lux',n:'金字塔飯店',h:'大道南段，從人面獅身像底下走進大中庭',u:RUDLX[0],w:RUDLX[1],r:100,br:194,nf:1,lod:2,pre:1,a:[190,0]},{k:'wheel',n:'大摩天輪',h:'大道東邊的步行街走到底，高 168 公尺',u:RUDHR[0],w:RUDHR[1],r:30,br:86,nf:1,lod:2,pre:1,a:[-20,0]},{k:'sign',n:'歡迎招牌',h:'大道最南端的安全島上',u:RUDSG[0],w:RUDSG[1],r:8,br:14,nf:1,lod:2,pre:1,a:[0,6]},{k:'lomb',n:'九曲花街',h:'東北邊的舊金山，八個彎的紅磚下坡路',u:RUDLO[0],w:RUDLO[1],r:68,br:76,nf:1,lod:2,pre:1,a:[70,0]},{k:'lady',n:'彩繪女士',h:'九曲花街南邊，七棟並排的彩色木屋',u:RUDLA[0],w:RUDLA[1],r:32,br:38,nf:1,lod:2,pre:1,a:[-14,0]},{k:'alc',n:'惡魔島',h:'舊金山灣裡的舊監獄，三層牢房可以走進去',u:RUDAL[0],w:RUDAL[1],r:110,br:128,nf:1,lod:2,pre:1,g:RUDG+38,a:[-84,12]},{k:'chin',n:'中國戲院',h:'西北邊的好萊塢，前庭地上是一格一格的手印石板',u:RUDCH[0],w:RUDCH[1],r:44,br:60,nf:1,lod:2,pre:1,a:[0,26]},{k:'r66',n:'66 號公路餐館',h:'西邊的沙漠，不鏽鋼餐館和老加油站',u:RUDRT[0],w:RUDRT[1],r:36,br:40,nf:1,lod:2,pre:1,a:[-4,10]}],
 zone:(u,w)=>u>330&&w<-620?'舊金山灣':u>320&&w<-130?'舊金山':u<-380&&w<-150?'好萊塢':u<-380?'66 號公路':Math.abs(u)<260&&w>-430&&w<680?'賭城大道':'莫哈維沙漠',loot:rudLoot,
 onStamp(n,N){if(n===N)achieve('rudvg')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#2a1c48',0,0,120,72);R('#6a3060',0,30,120,20);g.fillStyle='#14161e';g.beginPath();g.moveTo(2,56);g.lineTo(28,20);g.lineTo(54,56);g.fill();R('#d8f0ff',27,0,2,20);g.strokeStyle='#f0f0ff';g.lineWidth=2;g.beginPath();g.arc(94,32,20,0,7);g.stroke();for(let i=0;i<8;i++){g.beginPath();g.moveTo(94,32);g.lineTo(94+Math.cos(i*.785)*20,32+Math.sin(i*.785)*20);g.lineWidth=.6;g.stroke()}R('#d8b070',46,44,18,12);R('#d8b070',58,38,8,8);R('#3868a8',0,58,120,14);for(let i=0;i<9;i++)R('#f0f8ff',10+i*12,50-(i%3)*6,2,14+(i%3)*6);R('#f04868',62,20,6,20);R('#f0c040',70,26,5,14)}});
rudExtra(rudVW,RUDVX);rudLink(rudVW,RUDVB,RUDVX,{wheel:['_str'],lux:['_str'],fount:['_str','_bel']});
ACHV.push(['rudvg','公路旅行','在真實比例的拉斯維加斯與西岸走遍每個景點']);
/* ======== 波士頓與東岸 ======== 中間是波士頓，西北是哈佛，西南是費城，南邊河岸是紐奧良，東邊海岸是緬因的燈塔 */
const RUDOS=[-150,-60],RUDFA=[-34,-60],RUDQM=[100,-60],RUDIH=[-360,300],RUDNO=[180,400],RUDHV=[-420,-420],RUDPL=[822,-300];
function rudBo(u,w){const n=N.b.n2(u/50,w/50),P=BXCO+1,B=SBRICK;
  // 海岸和密西西比河
  const c=838+N.b.n2(w/60,3)*26+N.b.n2(w/14,8)*5,x=u-RUDPL[0],z=w-RUDPL[1],pe=Math.hypot(x-18,z)+N.b.n2(u/9,w/9)*3,ed=Math.min(c-u,560)+(pe<52?999:0);if(u>560){if(ed<=0)return[-Math.min(7,2+(-ed/8|0)),SAND,2];const h=pe<60?12*rudSm(clamp((58-pe)/14,0,1)):0,g=9*rudSm(clamp((c-4-u)/16,0,1))*rudSm(clamp((u-600)/80,0,1)),H=Math.max(h,g);
      if(x<8&&x>-150&&Math.abs(z)<=2)return[Math.round(9+Math.max(0,Math.min(3,(x+40)/14))-0),P,1];if(pe<38&&x>-20)return[12,GRASS,1];return[Math.round(H),H>0&&H<8.5&&u>700?MROCK:GRASS,H>0?3:0]}
  if(w>500+n*5&&u>-120)return w<503+n*5?[0,MROCK,1]:[-5,SAND,2];
  // 紐奧良
  if(Math.abs(u-RUDNO[0])<112&&w>300&&w<500){const a=u-RUDNO[0],b=w-RUDNO[1],d=Math.hypot(a,b-46);if(Math.abs(a)<44&&b>6&&b<86){const e=Math.max(Math.abs(a)/44,Math.abs(b-46)/40);if(e>.94||d<9||d>19&&d<23||Math.abs(a)<3||Math.abs(b-46)<3||Math.abs(Math.abs(a)-Math.abs(b-46)*1.1)<2.4)return[0,SANDSTONE,1];return[0,GRASS,1]}return[0,b<8&&b>-4||Math.abs(a)<56?B:P,1]}
  // 獨立廳
  if(Math.abs(u-RUDIH[0])<78&&Math.abs(w-RUDIH[1])<76){const a=u-RUDIH[0],b=w-RUDIH[1];return b<-14&&b>-70?[0,Math.abs(a)<6||Math.abs(a)>70||Math.abs(b+42)<3?BRICK:GRASS,1]:Math.abs(a)<5||b<12?[0,BRICK,1]:[0,GRASS,0]}
  // 哈佛園
  if(Math.abs(u-RUDHV[0])<112&&Math.abs(w-RUDHV[1])<132){const a=u-RUDHV[0],b=w-RUDHV[1];if(Math.abs(a)>105||Math.abs(b)>125)return[0,B,1];if(Math.abs(a)<3||Math.abs(b)<3||Math.abs(Math.abs(a)-Math.abs(b))<1.8||Math.abs(a)<44&&(b>28&&b<36||b<-26&&b>-34))return[0,P,1];return[0,GRASS,0]}
  // 波士頓市區
  if(u>-190&&u<212&&w>-130&&w<8)return[0,Math.abs(w+60)<34&&rudMod(u,9)===0?BXCO+2:B,1];if(Math.abs(w-20)<=7&&u>-640&&u<640||Math.abs(u+230)<=7&&w>-560&&w<560||Math.abs(u-20)<=7&&w>20&&w<300)return[0,Math.abs(w-20)<.6&&rudMod(u,6)<3?ROADL+1:Math.abs(u+230)<.6&&rudMod(w,6)<3?ROADL:ROAD,1];
  return[0,n>.55?DGRS:GRASS,0]}
globalThis.RUDBO=rudBo;
function rudBTr(u,w,put){const q=hash(u,7,w);if(q>.009)return;const c=rudBo(u,w);if(c[2]===1||c[2]===2||c[1]!==GRASS&&c[1]!==DGRS)return;const hv=Math.abs(u-RUDHV[0])<104&&Math.abs(w-RUDHV[1])<30;if(!hv&&thmNear(rudBW,u,w,3))return;const Y=RUDG+c[0];if(u>560){if(q<.004)rudPine(put,u,Y,w,6+(hash(u,3,w)*4|0));return}if(q<(hv?.009:.0055))rudTree(put,u,Y,w,5+(hash(u,3,w)*3|0),hv?4:3,q<.0016?MPL:q<.003?MPL+1:LEAVES)}
/* 有山牆的房子，屋脊沿著 u。o 是 {W 牆,Q 飾邊,R 屋頂,G 窗,fl 樓高,bay 窗距,s 屋頂斜度,ch 煙囪} */
function rudGab(p,x0,x1,z0,z1,h,o){const{W,Q,R,G=KWARA,fl=4,bay=4,s=1,ch}=o;for(let y=1;y<=h;y++)for(const[u,w,t,e]of rudRect(x0,x1,z0,z1)){const v=rudMod(y-1,fl),c=rudMod(t-(e===1?z0:x0),bay);p(u,y,w,y===h?Q:e===2?W:y<h-1&&v>=1&&v<=fl-2&&(c===2||c===1&&bay>4)?G:v===0&&y>1&&c===2?Q:W)}
  const m=(z1-z0)/2,H=Math.floor(m*s)+1,at=w=>h+Math.round(Math.min(w-z0+1,z1-w+1)*s);for(let w=z0-1;w<=z1+1;w++){const y=at(w),y2=Math.min(y,Math.max(h,at(w)-Math.ceil(s)+1));for(let u=x0-1;u<=x1+1;u++)for(let k=Math.min(y,y2);k<=y;k++)p(u,k,w,R);for(const u of[x0,x1])for(let k=h+1;k<y;k++)p(u,k,w,W)}for(let u=x0+1;u<x1;u++)for(let w=z0+1;w<z1;w++)p(u,h,w,BXWD+1);if(ch)for(const u of[x0+1,x1-1]){const w=(z0+z1)>>1;p.box(u,h,w-1,u,h+H+3,w+1,W)}return h+H}
const rudRot=p=>{const q=(u,y,w,b,m)=>p(w,y,u,b,m);q.box=(a,b,c,d,e,f,k)=>p.box(c,b,a,f,e,d,k);return q};
/* 帶鑄鐵陽台的老街屋，正面朝 +w */
function rudBalc(p,x0,x1,z0,z1,h,W){rudWing(p,x0,x1,z0,z1,h,{W,Q:BXCO,G:GLASS,R:BXCO+2,k:.8,rh:3,fl:4,bay:4,dm:0});for(let y=4;y<h-1;y+=4)for(let u=x0;u<=x1;u++){for(let k=1;k<=2;k++)p(u,y,z1+k,BXCO+3);p(u,y+1,z1+2,BXPN+1);if(rudMod(u-x0,5)===0)p.box(u,1,z1+2,u,y+3,z1+2,BXPN+1);else if(hash(u,y,x0)<.25)p(u,y+1,z1+1,BUSH)}for(let u=x0;u<=x1;u++)for(let k=1;k<=2;k++)p(u,h-1,z1+k,BXCO+3)}
const RUDBB={
  /* 老州議會：1713 年的紅磚樓，東面山牆上有獅子和獨角獸 */
  osh(p){const W=BRICK,Q=BXCO;p.box(-16,0,-5,16,0,5,BXWD+9);rudGab(p,-17,17,-6,6,9,{W,Q,R:BXCO+2,G:GLASS,fl:4,bay:4,s:.9});p.box(-16,5,-5,16,5,5,BXWD+9);
    for(const s of[-1,1])for(let i=0;i<=6;i++){const y=10+Math.round((7-i)*.9);p.box(s*17,9,s>0?i:i,s*18,y,i,W);p.box(s*17,9,-i,s*18,y,-i,W);p(s*18,y+1,i,Q);p(s*18,y+1,-i,Q)}p.disc(18,12,0,0,BXCO);for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)if(Math.hypot(a,b)<2.5)p(19,12+b,a,Math.hypot(a,b)>1.9?GOLDL:a===0&&b>=0||b===0&&a>0?BXCO+3:BXCO);
    for(const[z,k]of[[-6,GOLDL],[6,BXCO+1]]){const i=z<0?1:-1;p.box(18,12,z,18,14,z,k);p(18,13,z+i,k);p(18,15,z+i,k);p(18,14,z+i,k);if(k!==GOLDL){p(18,16,z+i,BXCO);}p(18,13,z-i,k)}
    p.box(19,5,-2,20,5,2,Q);for(let w=-2;w<=2;w++)p(20,6,w,BXPN);for(const w of[-2,2])p(19,6,w,BXPN);p.box(17,6,-1,18,8,1,AIR);p.box(17,1,-1,18,3,1,AIR);
    // 白色鐘塔
    for(const[r,a,b]of[[3,13,16],[2,17,20],[1,21,22]]){for(let y=a;y<=b;y++)for(const[u,w,t,e]of rudRect(-r,r,-r,r))p(u,y,w,e!==2&&y>a&&y<b&&t===0?GLASS:Q);p.box(-r,b,-r,r,b,r,BXCO+1)}p.box(0,23,0,0,25,0,GOLDL);
    rudFlt(p,-8,0,3,1,5,1,BXST+2,BRICK);p.box(-13,5,2,-8,5,4,AIR);for(let i=0;i<5;i++)p(-8-i,1+i,3,BXST+2,1);for(let u=-13;u<=-8;u++)p(u,6,1,BXPN);p(-7,6,2,BXPN);p(-7,6,3,BXPN);p(-7,6,4,BXPN);p.box(4,6,-1,11,6,1,BXWD+9);for(let u=4;u<=11;u+=2)for(const w of[-3,3])p(u,6,w,BXST+2);for(const u of[-10,0,10]){p(u,4,0,GLOW);p(u,9,-2,GLOW)}p.chest(13,6,-3,1,2);p.chest(12,1,4,1,1);
    // 廣場上圓石圍成的事件紀念標記
    for(let k=0;k<20;k++)p(27+Math.round(Math.cos(k*.314)*3),0,Math.round(Math.sin(k*.314)*3),BXCO+2);p(27,0,0,BXCO+3)},
  /* 法尼爾廳：樓下是市場、樓上是會議廳，屋頂有金色的蚱蜢風向儀 */
  fane(p){const W=BRICK,Q=BXCO+1;p.box(-14,0,-11,14,0,11,BXCO+1);rudGab(p,-15,15,-12,12,14,{W,Q,R:BXCO+2,G:GLASS,fl:5,bay:5,s:.75});p.box(-14,6,-11,14,6,11,BXWD+9);for(const u of[-15,15]){p.box(u,1,-2,u,4,2,AIR);for(const w of[-7,7])p.box(u,1,w-1,u,3,w+1,AIR)}
    for(let y=22;y<=26;y++)for(const[u,w]of rudEdge(-3,3,-3,3,(a,c)=>Math.hypot(a,c)<=3.2))p(11+u,y,w,y===22||y===26||Math.abs(u)===Math.abs(w)||rudMod(u+w,3)===0?BXCO:GLASS);rudDm(p,11,27,0,3,3,()=>GOLDL);p.box(11,30,0,11,32,0,BXPN+1);p.box(10,33,0,12,33,0,GOLDL);p(13,34,0,GOLDL);p(9,34,0,GOLDL);p.box(11,20,-3,11,21,3,BXCO);
    for(let i=0;i<4;i++)for(const s of[-1,1]){const u=-10+i*6;p.box(u,1,s*8,u+3,1,s*8,BXWD+1);p.box(u,3,s*8,u+3,3,s*7,[RWOOL,GWOOL,YWOOL,BWOOL][i])}rudFlt(p,-4,0,0,0,6,1,BXST+2,BRICK);p.box(-4,6,-1,1,6,1,AIR);for(let i=0;i<6;i++)for(let w=-1;w<=1;w++)p(-4+i,1+i,w,BXST+2,0);for(let u=-4;u<=1;u++)for(const w of[-2,2])p(u,7,w,BXPN);for(let w=-2;w<=2;w++)p(-5,7,w,BXPN);p.box(11,7,-5,13,7,5,BXWD+9);p.box(12,8,0,12,8,0,BXWD+1);for(let u=5;u<10;u+=2)for(let w=-9;w<=9;w++)if(Math.abs(w)>1)p(u,7,w,BXST+2,1);for(const u of[-9,0,9])for(const w of[-6,6]){p(u,5,w,GLOW);p(u,13,w,GLOW)}p.chest(13,8,4,1,2);p.chest(-12,1,3,0,1)},
  /* 昆西市場：長 163 公尺的花崗岩長廊，中間是圓頂 */
  quin(p){const W=BXCO+1,Q=CALCITE;p.box(-80,0,-7,80,0,7,TERRA+2);rudGab(p,-81,81,-7,7,9,{W,Q,R:BXCO+2,G:GLASS,fl:4,bay:5,s:.5});for(let y=1;y<=12;y++)for(const[u,w,t,e]of rudRect(-13,13,-9,9))p(u,y,w,y===12||e===2||y===1?Q:rudMod(t,5)===0?W:rudMod(y,5)>1?GLASS:W);p.box(-13,12,-9,13,12,9,BXCO+2);p.disc(0,12,0,7,AIR);for(let y=13;y<=15;y++)p.disc(0,y,0,8,y===14?W:Q,6.8);rudDm(p,0,15,0,8,8,(a,c,q)=>CU3);p.disc(0,24,0,1,GLASS);p.disc(0,25,0,1,GOLDL);p.box(-12,1,-8,12,11,8,AIR);
    // 兩端的門廊：四根花崗岩柱
    for(const s of[-1,1]){for(const w of[-6,-2,2,6]){p.box(s*85,2,w,s*85,8,w,Q)}p.box(Math.min(s*82,s*86),1,-7,Math.max(s*82,s*86),1,7,W);p.box(Math.min(s*82,s*86),9,-7,Math.max(s*82,s*86),9,7,Q);for(let i=0;i<4;i++)p.box(Math.min(s*82,s*86),10+i,-7+i*2,Math.max(s*82,s*86),10+i,7-i*2,Q);p.box(Math.min(s*87,s*87),1,-5,Math.max(s*87,s*87),1,5,BXSL+9);p.box(Math.min(s*80,s*82),1,-1,Math.max(s*80,s*82),4,1,AIR);p(s*82,1,0,W);p(s*82,1,-1,W);p(s*82,1,1,W)}
    for(const s of[-1,1])p.box(-2,1,s*9,2,4,s*9,AIR);
    // 一攤一攤的小吃
    const F=[RWOOL,GWOOL,YWOOL,BWOOL,WOOL];for(let i=0;i<20;i++){const u=-78+i*7+(i>9?17:0);if(u>74)continue;for(const s of[-1,1]){p.box(u,1,s*4,u+4,1,s*4,BXWD+9);p.box(u,4,s*3,u+4,4,s*5,F[(i+s+5)%5]);p(u+1,2,s*4,[BXCO+4,BXCO+6,BXCO+12,BXCO+7][i%4]);p(u+2,3,s*6,GLOW)}}for(let u=-76;u<=76;u+=9)if(Math.abs(u)>13)p(u,8,0,GLOW);for(const[u,w]of[[-7,-3],[7,-3],[-7,3],[7,3]]){p(u,1,w,BXWD+9);p(u-1,1,w,BXST+2,0);p(u+1,1,w,BXST+2,1)}p(0,11,7,GLOW);p.chest(0,1,-4,2,2);p.chest(-60,1,2,1,1);p.chest(70,1,-2,1,1)},
  /* 獨立廳：正面朝北（−w），鐘塔在南面，高 51 公尺 */
  ind(p){const W=BRICK,Q=BXCO;p.box(-15,0,-6,15,0,6,BXCO+1);rudGab(p,-16,16,-7,6,10,{W,Q,R:BXCO+2,G:GLASS,fl:5,bay:4,s:.6,ch:1});for(let u=-15;u<=15;u+=2)p(u,17,0,BXPN);
    for(let y=1;y<=21;y++)for(const[u,w,t,e]of rudRect(-5,5,6,16))p(u,y,w,y===21||y===11?Q:e===2?W:t===0&&y%6>2||e===1&&t===11&&y%6>2?GLASS:W);p.box(-5,21,6,5,21,16,Q);for(const[u,w]of rudRect(-5,5,6,16))p(u,22,w,BXPN);
    for(let y=22;y<=29;y++)for(const[u,w,t,e]of rudRect(-4,4,7,15))p(u,y,w,y===29||e===2?Q:BXCO);for(const[s,ax]of[[-4,1],[4,1],[7,0],[15,0]])for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)if(Math.hypot(a,b)<2.5){const k=Math.hypot(a,b)>1.9?GOLDL:a===0&&b>=0||b===0&&a>0?BXCO+3:SEALAN;if(ax)p(s,26+b,11+a,k);else p(a,26+b,s,k)}p.box(-4,29,7,4,29,15,Q);
    for(let y=30;y<=38;y++)for(const[u,w]of rudEdge(-3,3,-3,3,(a,c)=>Math.hypot(a,c)<=3.4)){const k=Math.abs(u)>=2&&Math.abs(w)>=2||y<32||y>36;if(k)p(u,y,11+w,Q)}p.disc(0,33,11,1,CU3);p.disc(0,34,11,1,CU3);p.box(0,35,11,0,38,11,CHAIN);rudDm(p,0,38,11,3,3,()=>BXCO+1);for(let y=41;y<=45;y++)p.disc(0,y,11,1,y%2?Q:BXCO+1);p.box(0,46,11,0,50,11,Q);p(0,51,11,GOLDL);
    p.box(-1,1,-7,1,4,-7,AIR);p.box(-1,1,6,1,4,6,AIR);p.box(-1,1,16,1,4,16,AIR);for(let i=0;i<1;i++)p.box(-3,5,-8,3,5,-8,Q);
    // 會議廳：綠色桌布的桌子
    for(const s of[-1,1]){p.box(s*4,1,-6,s*4,9,5,Q);p.box(s*4,1,-1,s*4,4,1,AIR)}p.box(-14,1,-1,-13,1,1,GWOOL);p(-15,1,0,BXST+2,0);for(let i=0;i<3;i++)for(const w of[-4,-2,2,4]){p(-11+i*3,1,w,GWOOL);p(-10+i*3,1,w,BXST+2,1)}for(let i=0;i<3;i++)p.box(8+i*2,1,-4,8+i*2,1,3,BXWD+9);for(const u of[-10,0,10])p(u,9,0,GLOW);p(0,10,11,GLOW);p.box(-4,11,7,4,11,15,BXWD+9);p.chest(-14,1,4,0,2);p.chest(14,1,-4,1,1);
    // 兩側的拱廊和小樓
    for(const s of[-1,1]){for(let u=17;u<=27;u++){p.box(s*u,1,4,s*u,5,4,W);if(rudMod(u-17,5)===0)p.box(s*u,1,-1,s*u,4,-1,W);p(s*u,5,-1,Q);p.box(s*u,6,-2,s*u,6,5,BXCO+2)}rudGab(p,s>0?28:-43,s>0?43:-28,-7,6,8,{W,Q,R:BXCO+2,G:GLASS,fl:4,bay:4,s:.6,ch:1})}
    // 自由鐘
    for(const u of[-3,3])p.box(u,1,-44,u,4,-44,BXWD+9);p.box(-3,5,-44,3,5,-44,BXWD+9);p.disc(0,2,-44,1.4,BRICK*0+BXCO+12);p.disc(0,3,-44,1,BXCO+12);p(0,4,-44,BXCO+12);p(1,2,-43,BXCO+3)},
  /* 路易斯大教堂和傑克遜廣場：正面朝 +w */
  nola(p){const W=BXCO,Q=BXCO+1,R=BXCO+2;p.box(-11,0,-52,11,0,0,BXCO+1);const q=rudRot(p);rudGab(q,-54,-4,-12,12,14,{W,Q,R,G:TGLS,fl:7,bay:6,s:.7});for(let y=1;y<=20;y++)for(const[u,w,t,e]of rudRect(-13,13,-5,1))p(u,y,w,y%7===0||y===20?Q:e===0&&w>0&&(rudMod(t+13,6)===0)?Q:W);p.box(-13,20,-5,13,20,1,R);p.box(-10,1,-5,10,13,-4,AIR);
    const sp=(U,r,y0,y1,top)=>{for(let y=y0;y<=y1;y++)for(const[a,c]of rudEdge(-r,r,-r,r,(a,c)=>Math.max(Math.abs(a),Math.abs(c),(Math.abs(a)+Math.abs(c))*.72)<=r))p(U+a,y,-2+c,y===y1||y===y0?Q:a===0||c===0?(y>y0+1&&y<y1-1?KWARA:W):W);for(let y=y1+1;y<=top-3;y++)p.disc(U,y,-2,(r+.6)*(1-(y-y1)/(top-y1)),R);p.box(U,top-2,-2,U,top,-2,GOLDL);p(U-1,top-1,-2,GOLDL);p(U+1,top-1,-2,GOLDL)};sp(-10,3,1,20,30);sp(10,3,1,20,30);sp(0,4,20,28,40);
    for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)if(Math.hypot(a,b)<2.5)p(a,16+b,2,Math.hypot(a,b)>1.9?GOLDL:a===0&&b>=0||b===0&&a>0?BXCO+3:W);p.box(-1,1,1,1,4,1,AIR);p.box(-1,1,-5,1,4,-5,AIR);
    for(let w=-46;w<=-10;w+=3)for(const s of[-1,1])p.box(s*2,1,w,s*7,1,w,BXWD+9);for(let w=-46;w<=-8;w+=6)for(const s of[-1,1]){p.box(s*9,1,w,s*9,13,w,W);p(s*9,9,w,GOLDL)}for(let w=-44;w<0;w+=8)p(0,13,w,GLOW);p.box(-4,1,-51,4,1,-49,CALCITE);p.box(-2,2,-52,2,6,-52,GOLDL);p(0,7,-52,GOLDL);p(-3,2,-50,GLOW);p(3,2,-50,GLOW);
    // 左右兩棟古典樓房
    for(const s of[-1,1]){const a=s>0?17:-49,b=a+32;rudWing(p,a,b,-22,1,11,{W:BXCO+1,Q:W,G:GLASS,R:BXCO+3,k:.55,rh:5,fl:5,bay:4,dm:8});for(let u=a+2;u<b;u+=4)for(let k=1;k<=4;k++)p(u,k,1,W);p.box((a+b>>1)-1,18,-11,(a+b>>1)+1,21,-9,W);rudDm(p,a+b>>1,21,-10,2,3,()=>R)}
    // 廣場：騎馬銅像和鐵欄杆
    p.box(-2,1,44,2,3,48,BXCO+1);p.box(-1,4,45,2,4,46,AIR);for(const u of[-1,1])for(const w of[45,47])p(u===-1?-1:1,4,w,CU3);p.box(-1,5,45,1,6,47,CU3);p.box(0,6,43,0,8,44,CU3);p.box(0,7,46,0,9,46,CU3);p(1,9,45,CU3);for(const[u,w]of rudRect(-44,44,6,86))if(Math.abs(u)>3&&Math.abs(w-46)>3)p(u,1,w,BXPN+1);for(const s of[-1,1])for(const w of[20,72]){p.box(s*24,1,w,s*24,4,w,LPOST);p(s*24,5,w,LHEAD);p.disc(s*32,1,w,2,BUSH);p(s*32,1,w,FLOWER_R)}p.chest(8,1,40,3,1);p.chest(-6,1,-47,0,2)},
  /* 哈佛園：圖書館、紀念教堂和紅磚宿舍 */
  harv(p){const W=BRICK,Q=BXCO,S=CALCITE;
    // 圖書館 76×61×24，正面 12 根大柱子朝北
    for(let y=1;y<=24;y++)for(const[u,w,t,e]of rudRect(-38,38,52,112))p(u,y,w,y<5||y>22||e===2?S:rudMod(t,6)<2&&y%8>1&&y%8<7?GLASS:W);p.box(-38,24,52,38,24,112,BXCO+2);p.box(-37,0,53,37,0,111,CALCITE);for(let i=0;i<12;i++){const u=-22+i*4;p.disc(u,5,47,1.2,S);for(let y=5;y<=19;y++)p.disc(u,y,47,.9,S);p.disc(u,19,47,1.2,S)}p.box(-25,20,45,25,23,52,S);p.box(-25,1,45,25,4,52,S);for(let i=0;i<4;i++)p.box(-20,1,41+i,20,1+i,41+i,S);for(let i=0;i<4;i++)for(let u=-20;u<=20;u++)p(u,1+i,41+i,BXST+10,2);p.box(-2,5,52,2,9,52,AIR);p.box(-37,4,53,37,4,111,TERRA+2);p.box(-30,20,56,30,20,100,Q);
    for(let w=60;w<=100;w+=6)for(const s of[-1,1]){p.box(s*8,5,w,s*30,9,w,BXWD+9);for(let u=8;u<=30;u++)for(let y=6;y<=8;y++)if((u+y)%7)p(s*u,y,w,SHELF())}for(let w=62;w<=98;w+=9)for(const u of[-20,0,20])p(u,19,w,GLOW);for(let w=66;w<=96;w+=6)p.box(-3,5,w,3,5,w,BXWD+1);p.chest(0,5,106,2,2);
    // 紀念教堂：白色尖塔高 52 公尺
    const q=rudRot(p);rudGab(q,-104,-54,-11,11,12,{W,Q,R:BXCO+2,G:GLASS,fl:9,bay:6,s:.8});p.box(-10,0,-103,10,0,-55,BXCO+1);for(const u of[-9,-3,3,9])p.box(u,1,-48,u,11,-48,Q);p.box(-11,12,-49,11,12,-53,Q);p.box(-11,12,-53,11,12,-47,Q);for(let i=0;i<6;i++)p.box(-11+i*2,13+i,-53,11-i*2,13+i,-47,Q);p.box(-1,1,-54,1,4,-54,AIR);for(const[r,a,b,k]of[[4,12,26,W],[3,27,34,Q],[2,35,39,Q]]){for(let y=a;y<=b;y++)for(const[u,w,t,e]of rudRect(-r,r,-58-r,-58+r))p(u,y,w,y===b?Q:e!==2&&y>a+1&&(u===0||w===-58)?KWARA:k);p.box(-r,b,-58-r,r,b,-58+r,Q)}for(let y=40;y<=50;y++)p.disc(0,y,-58,2.4*(1-(y-40)/11),Q);p.box(0,51,-58,0,52,-58,GOLDL);for(let w=-98;w<-62;w+=3)for(const s of[-1,1])p.box(s*2,1,w,s*8,1,w,BXCO);for(let w=-98;w<-60;w+=9)p(0,11,w,GLOW);p.chest(5,1,-101,0,1);
    // 創辦人坐像
    p.box(-52,1,-2,-49,3,2,BXCO+1);p.box(-52,4,-1,-51,6,1,CU3);p.box(-50,4,-1,-50,4,1,CU3);p(-51,7,0,CU3);p(-49,4,0,CU3);p(-50,5,0,GOLDL*0+CU3);p(-49,3,0,GOLDL);p.chest(-46,1,4,0,1)},
  /* 波特蘭燈塔：塔高 24 公尺，旁邊是紅屋頂的守燈人小屋。y=0 是崖頂 */
  port(p){for(let y=1;y<=20;y++){const r=3.6-y*.06;p.disc(20,y,0,r,BXCO,r-1.1)}p.disc(20,20,0,3.6,BXCO+3);for(const[a,c]of rudEdge(-4,4,-4,4,(a,c)=>Math.hypot(a,c)<=3.7))p(20+a,21,c,BXPN+1);p.disc(20,21,0,1.8,GLASS,1);p.disc(20,22,0,1.8,GLASS,1);p.box(20,22,0,20,22,0,GLIFT);p.disc(20,23,0,2.2,BXCO+3);p.disc(20,24,0,1,BXCO+3);p.box(20,1,0,20,21,0,GLIFT);p.box(16,1,-1,18,3,1,AIR);p.box(17,1,0,18,2,0,AIR);p.box(18,21,0,19,22,0,AIR);for(const y of[7,14])p(20,y,4,GLASS);p(21,19,1,GLOW);
    p.box(5,1,-1,15,3,1,BXCO);p.box(5,1,0,15,2,0,AIR);p.box(5,4,-2,15,4,2,TERRA+2);p.box(5,5,0,15,5,0,TERRA+2);rudGab(p,-16,5,-6,6,6,{W:BXCO,Q:BXCO+1,R:TERRA+2,G:GLASS,fl:6,bay:4,s:.8,ch:1});p.box(-15,0,-5,4,0,5,BXWD+9);p.box(5,1,0,5,2,0,AIR);p.box(-16,1,-1,-16,3,1,AIR);p(-8,5,0,GLOW);p(1,5,0,GLOW);p.box(-12,1,-4,-10,1,-3,RWOOL);p.box(-4,1,3,-2,1,3,BXWD+9);for(let k=0;k<44;k++){const a=k*.1428,u=18+Math.round(Math.cos(a)*36),w=Math.round(Math.sin(a)*36);if(u>-16)p(u,1,w,BXWA+3)}p.box(30,1,-12,33,1,-9,BXCO);p.chest(2,1,-4,0,1);p.chest(18,21,2,1,2)}
};
const SHELF=()=>BXWD+1;
/* 市場兩側的倉庫樓、街上的房子 */
function rudMkt(p){for(const s of[-1,1])rudWing(p,-82,82,s>0?28:-46,s>0?46:-28,14,{W:BXCO+1,Q:CALCITE,G:GLASS,R:BXCO+2,k:.7,rh:5,fl:4,bay:4,dm:9});for(let u=-76;u<=76;u+=16)for(const s of[-1,1]){p.box(u,1,s*18,u,5,s*18,LPOST);p(u,6,s*18,LHEAD);p.box(u+4,1,s*20,u+7,1,s*20,BXWD+9)}}
function rudTwn(p){const K=[[BRICK,BXCO+1],[TERRA+2,BXCO],[SANDSTONE,CALCITE],[BRICK,CALCITE]];for(let i=0;i<9;i++){const u=-210+i*48,[W,Q]=K[i%4],h=16+(hash(i,2,9)*5|0)*4;rudWing(p,u,u+42,36,66,h,{W,Q,G:GLASS,R:BXCO+2,k:.8,rh:3,fl:4,bay:4,dm:0});rudWing(p,u,u+42,-176,-140,h+(i%3)*12,{W:K[(i+1)%4][0],Q:K[(i+1)%4][1],G:GLASS,R:BXCO+2,k:99,fl:4,bay:4,dm:0})}[[-210,-250,150,0],[-120,-260,110,5],[-40,-250,180,2],[50,-260,120,6],[140,-250,96,0]].forEach(([a,b,h,s])=>rudTow(p,a,a+40,b,b+36,h>112?112:h,s))}
function rudFq(p){const C=[BRICK,TERRA+1,BXCO+6,SANDSTONE,BXCO+8,CALCITE,BXCO+7];for(const[s,X]of[[-1,-108],[1,58]])for(let j=0;j<2;j++)for(let i=0;i<3;i++)rudBalc(p,X+i*17,X+i*17+15,12+j*40,34+j*40,12+((i+j)%2)*2,C[(i*2+j*3+(s>0?1:0))%7]);for(let i=0;i<8;i++)rudBalc(p,-70+i*17-0,-70+i*17+15,-92,-72,12,C[(i*3)%7])}
function rudHal(p){for(const s of[-1,1])for(let i=0;i<4;i++){const w=-112+i*58;if(Math.abs(w+20)<8&&s<0)continue;const q=rudRot(p);rudGab(q,w,w+40,s>0?82:-96,s>0?96:-82,14,{W:BRICK,Q:BXCO,R:BXCO+2,G:GLASS,fl:4,bay:4,s:.7,ch:1})}for(const w of[-4,4]){p.box(-106,1,w-1,-104,7,w+1,BRICK);p.box(-106,8,w-1,-104,8,w+1,BXCO)}p.box(-105,8,-3,-105,9,3,BXPN+1);for(const s of[-1,1])for(const w of[-14,14]){p.box(s*30,1,w,s*30,4,w,LPOST);p(s*30,5,w,LHEAD);p(s*24,1,w,BXCO+4);p(s*24,1,w+2,BXCO+7)}}
const RUDBX=[{k:'_mkt',u:RUDQM[0],w:-60,br:96,b:rudMkt},{k:'_twn',u:0,w:0,br:290,b:rudTwn,lod:4},{k:'_fq',u:RUDNO[0],w:RUDNO[1],br:124,b:rudFq},{k:'_hal',u:RUDHV[0],w:RUDHV[1],br:130,b:rudHal}].map(x=>({k:x.k,u:x.u,w:x.w,r:0,nf:1,br:x.br,lod:x.lod||2,build:x.b}));
const rudBW=thmAdd({k:'boston1',real:1,H:128,n:'真實比例・波士頓與東岸',sn:'老城散步地圖',d:'老州議會、昆西市場、獨立廳、紐奧良的傑克遜廣場、哈佛園和海邊的燈塔',in:'紅磚廣場東邊是昆西市場，西邊是老州議會',R:1000,G:RUDG,sp:[-90,-40,-1.3,0],fr:[-82,-34],fb:BRICK,pad:4,col:rudFill(rudBo,RUDG),trees:rudBTr,
 marks:[{k:'osh',n:'老州議會',h:'廣場西邊，東面山牆上有獅子和獨角獸',u:RUDOS[0],w:RUDOS[1],r:26,br:34,nf:1,lod:2,pre:1,a:[24,4]},{k:'fane',n:'法尼爾廳',h:'廣場中間，屋頂有金色的蚱蜢',u:RUDFA[0],w:RUDFA[1],r:20,br:24,nf:1,lod:2,pre:1,a:[-19,0]},{k:'quin',n:'昆西市場',h:'163 公尺長的花崗岩市場，走進去都是小吃攤',u:RUDQM[0],w:RUDQM[1],r:88,br:94,nf:1,lod:2,pre:1,a:[0,14]},{k:'ind',n:'費城獨立廳',h:'西南邊，紅磚樓房和 51 公尺高的鐘塔',u:RUDIH[0],w:RUDIH[1],r:48,br:60,nf:1,lod:2,pre:1,a:[0,-14]},{k:'nola',n:'紐奧良法國區',h:'南邊的河岸，三座尖塔的大教堂和傑克遜廣場',u:RUDNO[0],w:RUDNO[1],r:60,br:92,nf:1,lod:2,pre:1,a:[0,16]},{k:'harv',n:'哈佛園',h:'西北邊，圖書館和白色尖塔的教堂隔著草地相對',u:RUDHV[0],w:RUDHV[1],r:100,br:118,nf:1,lod:2,pre:1,a:[0,10]},{k:'port',n:'新英格蘭燈塔',h:'東邊的海岸，紅屋頂小屋旁的白色燈塔',u:RUDPL[0],w:RUDPL[1],r:40,br:58,nf:1,lod:2,pre:1,g:RUDG+12,a:[-18,0]}],
 zone:(u,w)=>u>560?'緬因海岸':w>290&&u>-120?'紐奧良法國區':u<-260&&w>180?'費城':u<-260&&w<-260?'哈佛園':'波士頓',loot:rudLoot,
 onStamp(n,N){if(n===N)achieve('rudbo')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#a0c8ec',0,0,120,72);R('#5a9850',0,54,120,18);R('#a04838',8,34,44,22);R('#686c74',6,30,48,5);R('#f4f4f4',26,18,8,14);R('#f4f4f4',29,8,2,12);for(let i=0;i<6;i++)R('#f4f4f4',12+i*7,40,3,6);R('#f8f8f8',92,18,10,38);R('#24262c',90,14,14,5);R('#f8e080',94,9,6,6);R('#c04030',72,44,20,5);R('#f4f4f4',74,49,16,8);R('#3870a8',104,56,16,16);R('#686868',84,56,24,6)}});
rudExtra(rudBW,RUDBX);rudLink(rudBW,RUDBB,RUDBX,{quin:['_mkt'],nola:['_fq'],harv:['_hal'],osh:['_twn'],fane:['_twn']});
ACHV.push(['rudbo','老城散步','在真實比例的波士頓與東岸走遍每個景點']);
/* ---- 路人：點一下會聊天 ---- */
const RUDSV=['湖上最高的水柱有 140 公尺，比 40 層樓還高','九曲花街只能往下坡開，而且要開得很慢','惡魔島的牢房裡，中間那條走道叫做百老匯','中國戲院前面的石板上有演員的手印和腳印','66 號公路從芝加哥一路通到聖塔莫尼卡'];
function rudTkV(mb){swing();mobSound(mb,1);toast(RUDSV[Math.random()*RUDSV.length|0]);glowBurst(mb.p.x,mb.p.y+2,mb.p.z,0xffe0a0,4,.6);return true}
MOBDEF.rudrvr={name:'公路旅人',hp:20,w:.6,h:1.9,speed:1,body:0xe0b48c,drops:[],sound:[320,270],use:rudTkV,mk:({P2,m,mat,mats,pivot,legs,root})=>{const s=mat(0xe8a040),t=mat(0x303848),k=mat(0x3a2818),h2=mat(0x6a4a2a);mats.push(s,t,k,h2);for(const q of[-1,1]){const p=pivot(q*.14,.75,0);boxM(.24,.75,.26,t,0,-.37,0,p);legs.push(p);boxM(.17,.62,.22,s,q*.38,1.06,.04,root)}boxM(.56,.74,.32,s,0,1.1,0,root);boxM(.12,.16,.03,h2,.15,1.2,.17,root);const h=pivot(0,1.48,0);P2.head=h;boxM(.44,.44,.42,m,0,.22,0,h);boxM(.47,.12,.45,k,0,.36,-.03,h);boxM(.5,.16,.5,h2,0,.5,0,h);for(const q of[-1,1])boxM(.07,.08,.03,k,q*.11,.23,.22,h);boxM(.15,.05,.03,k,0,.09,.22,h)}};
BCW.rudrvr='真實比例・拉斯維加斯與西岸的街道';TAPFRIEND.add('rudrvr');
rudVW.spawn=()=>{const T=rudVW,u=P.p.x-THX,w=P.p.z-T.Z;if(mobs.filter(m=>m.type==='rudrvr').length>=6)return;for(let q=0;q<6;q++){const A=Math.random()*6.283,r=12+Math.random()*26,U=Math.floor(u+Math.cos(A)*r),W=Math.floor(w+Math.sin(A)*r),x=THX+U,z=T.Z+W;if(!loadedAt(x,z))continue;const c=rudVg(U,W);if(c[2]!==1||c[0]<0||c[1]===GRASS)continue;const Y=chunks.get(K(x>>4,z>>4)).hmap[(x&15)+(z&15)*CS];if(Y>RUDG+c[0]+2)continue;const m=spawnMob('rudrvr',x+.5,Y+.05,z+.5);if(m)m.home=[x+.5,Y,z+.5];return}};
const RUDSX=['老州議會的山牆上，一邊是獅子，一邊是獨角獸','法尼爾廳屋頂上的蚱蜢是風向儀','昆西市場有 163 公尺長，從頭走到尾都是吃的','自由鐘上面有一道有名的裂縫','燈塔的光可以幫船避開岸邊的礁石'];
function rudTkB(mb){swing();mobSound(mb,1);toast(RUDSX[Math.random()*RUDSX.length|0]);glowBurst(mb.p.x,mb.p.y+2,mb.p.z,0xffe0a0,4,.6);return true}
MOBDEF.rudgid={name:'老城導覽員',hp:20,w:.6,h:1.9,speed:1,body:0xe0b48c,drops:[],sound:[320,270],use:rudTkB,mk:({P2,m,mat,mats,pivot,legs,root})=>{const s=mat(0x3a5890),t=mat(0x303848),k=mat(0x3a2818),h2=mat(0xc8a060);mats.push(s,t,k,h2);for(const q of[-1,1]){const p=pivot(q*.14,.75,0);boxM(.24,.75,.26,t,0,-.37,0,p);legs.push(p);boxM(.17,.62,.22,s,q*.38,1.06,.04,root)}boxM(.56,.74,.32,s,0,1.1,0,root);boxM(.12,.16,.03,h2,.15,1.2,.17,root);const h=pivot(0,1.48,0);P2.head=h;boxM(.44,.44,.42,m,0,.22,0,h);boxM(.47,.12,.45,k,0,.36,-.03,h);boxM(.5,.16,.5,h2,0,.5,0,h);for(const q of[-1,1])boxM(.07,.08,.03,k,q*.11,.23,.22,h);boxM(.15,.05,.03,k,0,.09,.22,h)}};
BCW.rudgid='真實比例・波士頓與東岸的街道';TAPFRIEND.add('rudgid');
rudBW.spawn=()=>{const T=rudBW,u=P.p.x-THX,w=P.p.z-T.Z;if(mobs.filter(m=>m.type==='rudgid').length>=6)return;for(let q=0;q<6;q++){const A=Math.random()*6.283,r=12+Math.random()*26,U=Math.floor(u+Math.cos(A)*r),W=Math.floor(w+Math.sin(A)*r),x=THX+U,z=T.Z+W;if(!loadedAt(x,z))continue;const c=rudBo(U,W);if(c[2]!==1||c[0]<0||c[1]===GRASS)continue;const Y=chunks.get(K(x>>4,z>>4)).hmap[(x&15)+(z&15)*CS];if(Y>RUDG+c[0]+2)continue;const m=spawnMob('rudgid',x+.5,Y+.05,z+.5);if(m)m.home=[x+.5,Y,z+.5];return}};
