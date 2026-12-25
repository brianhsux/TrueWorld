'use strict';
/* 真實比例：加拿大（canada1）與墨西哥（mexico1）。1 格 = 1 公尺，地面 G=12，水面和地面差不多高。實際尺寸／遊戲尺寸：
   CN 塔 天線頂 553、主塔樓 342～351、高空觀景台 447／全部相同　羅渣士中心 直徑約 208、屋頂高 86／208、86
   國會山莊中央大樓 144×75、和平塔 92（旗桿頂 98）／145×76、92、98　芳堤娜城堡飯店 高 80、蓋在 54 公尺高的崖上／80、54（各翼長度是看地圖抓的）
   馬蹄瀑布 落差 57、瀑布頂線長約 670／57、約 670　露易絲湖 寬 500、長 2000／寬 500、長只做東邊 640，山也只做到 540 公尺高
   地標之間的距離縮短了，建築本身沒有縮小 */
const RCMG=12;
/* ---- 共用的小工具 ---- */
const rcmMod=(a,n)=>((a%n)+n)%n,rcmV=(k,u,y,w)=>typeof k==='function'?k(u,y,w):k;
// 一塊平面形狀的外框：[u,w,沿著牆的座標,朝向 0 南北 1 東西 2 轉角]
function rcmEdge(a,b,c,d,ins){const L=[];for(let u=a;u<=b;u++)for(let w=c;w<=d;w++){if(!ins(u,w))continue;const x=!ins(u-1,w)||!ins(u+1,w),z=!ins(u,w-1)||!ins(u,w+1);if(x||z)L.push([u,w,x?w:u,x&&z?2:x?1:0])}return L}
const rcmRect=(a,b,c,d)=>rcmEdge(a,b,c,d,(u,w)=>u>=a&&u<=b&&w>=c&&w<=d);
const rcmLine=(p,a,b,k)=>{const n=Math.max(1,Math.ceil(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]),Math.abs(b[2]-a[2]))));for(let i=0;i<=n;i++){const t=i/n;p(Math.round(a[0]+(b[0]-a[0])*t),Math.round(a[1]+(b[1]-a[1])*t),Math.round(a[2]+(b[2]-a[2])*t),k)}};
const rcmOff=(p,U,Y,W)=>{const q=(u,y,w,b,m)=>p(u+U,y+Y,w+W,b,m);q.box=(a,b,c,d,e,f,k)=>p.box(a+U,b+Y,c+W,d+U,e+Y,f+W,k);q.disc=(u,y,w,r,k,i)=>p.disc(u+U,y+Y,w+W,r,k,i);q.chest=(u,y,w,f,l)=>p.chest(u+U,y+Y,w+W,f,l);return q};
/* 一棟有斜屋頂的翼樓：o 是 {W 牆,Q 石角,G 窗,R 屋頂,k 屋頂每升一格往內縮幾格,rh 屋頂最高幾格,fl 樓高,bay 窗距,dm 老虎窗間距,op 開口,y0} */
function rcmWing(p,x0,x1,z0,z1,h,o){const{W,Q,G=KWARA,R,k=.55,rh=99,fl=4,bay=4,dm=8,y0=0,op}=o,L=rcmRect(x0,x1,z0,z1);
  for(let y=y0;y<=h;y++)for(const[u,w,t,e]of L){if(op&&op(u,y,w)){p(u,y,w,AIR);continue}const v=rcmMod(y-1,fl),c=rcmMod(t,bay);let b=rcmV(W,u,y,w);if(e===2||y<2||y===h||y===h-1&&c%2===0)b=Q;else if(y<h-1){if(v>=1&&v<=fl-2&&(c===1||c===2&&bay>3))b=G===LITW?G:hash(t,y/fl|0,x0+z0+e)<.07?LITW:G;else if(v===0&&c&&c<3)b=Q}p(u,y,w,b)}
  const a=(x1-x0)/2,d=(z1-z0)/2,m=Math.min(a,d);let i=0;for(;i<rh&&i*k<=m;i++){const s=Math.floor(i*k),q=Math.floor((i+1)*k);for(let u=x0+s;u<=x1-s;u++)for(let w=z0+s;w<=z1-s;w++){const n=Math.min(u-x0-s,x1-s-u,w-z0-s,z1-s-w);if(n<=Math.max(0,q-s-1))p(u,h+1+i,w,rcmV(R,u,i,w))}}
  const s=Math.floor((i-1)*k);for(let u=x0+s;u<=x1-s;u++)for(let w=z0+s;w<=z1-s;w++)p(u,h+i,w,rcmV(R,u,i,w));if(m-s<2)for(const[u,w]of rcmRect(x0+s,x1-s,z0+s,z1-s))if((u+w)%2===0)p(u,h+i+1,w,BXPN+1);
  if(dm){const D=(u,w,ax,s)=>{for(let j=-1;j<=1;j++)for(let y=1;y<=4;y++)for(let q=0;q<3;q++){const U=ax?u-s*q:u+j,V=ax?w+j:w-s*q;p(U,h+y,V,q===0?(j||y===1?Q:G):y===4?rcmV(R,U,y,V):j?W:AIR)}for(let q=0;q<3;q++){p(ax?u-s*q:u,h+5,ax?w:w-s*q,rcmV(R,u,5,w));for(const j of[-1,1])p(ax?u-s*q:u+j,h+4,ax?w+j:w-s*q,rcmV(R,u,4,w))}};
    for(let u=x0+4;u<=x1-4;u+=dm){D(u,z1,0,1);D(u,z0,0,-1)}for(let w=z0+4;w<=z1-4;w+=dm){D(x1,w,1,1);D(x0,w,1,-1)}}}
/* 圓塔加尖錐屋頂 */
function rcmTur(p,U,W,r,h,rh,o){const E=rcmEdge(-r-1,r+1,-r-1,r+1,(a,c)=>Math.hypot(a,c)<=r+.3);for(let y=o.y0||0;y<=h;y++)E.forEach(([a,c],i)=>{const g=Math.atan2(c,a)/6.2832*Math.round(r*1.6);p(U+a,y,W+c,y<2||y>=h-1?o.Q:rcmMod(y-1,o.fl||4)>=1&&rcmMod(y-1,o.fl||4)<=2&&rcmMod(g,1)<.45?(o.G||KWARA):rcmV(o.W,a,y,c))});
  for(let i=0;i<=rh;i++){const q=(r+1)*(1-i/rh);p.disc(U,h+1+i,W,q,(a,c)=>rcmV(o.R,a,i,c),i<2?-1:q-2)}p.box(U,h+rh+1,W,U,h+rh+3,W,BXPN+1)}
/* 一般的現代高樓：樣式 [骨架,玻璃,直條間距,有沒有陽台] */
const RCMS=[[BXCO+2,TGLS,4,0],[BXCO+3,KWARA,2,0],[BXCO,TGLS,3,0],[GOLDL,GOLDL,6,0],[TERRA+2,KWARA,3,0],[BXCO+1,TGLS,5,1],[BXCO,KWARA,6,1],[NCWN,TGLS,8,0]];
function rcmTow(p,x0,x1,z0,z1,h,s,cr=0){const[F,L,n,bal]=RCMS[s],E=rcmRect(x0,x1,z0,z1);for(let y=1;y<=h;y++){const v=y%4;for(const[u,w,t,e]of E)p(u,y,w,y<5?(y===4?F:e===2||t%6===0?F:hash(t>>2,3,x0)<.4?LITW:TGLS):e===2||rcmMod(t,n)===0||v===0||y>h-3?F:hash(t>>1,y>>2,x0+e)<.05?LITW:L);if(bal&&v===0&&y<h-6&&y>6)for(const[u,w,t]of rcmRect(x0-1,x1+1,z0-1,z1+1))if(rcmMod(t,10)>2){p(u,y,w,BXCO);p(u,y+1,w,BXPN)}}
  p.box(x0+1,h,z0+1,x1-1,h,z1-1,BXCO+2);const c=(x0+x1)>>1,d=(z0+z1)>>1;p.box(c-6,h+1,d-5,c+6,h+4,d+5,BXCO+1);if(cr)for(let y=5;y<=cr;y++)p(c,h+y,d,y%6<3?RWOOL:WOOL)}
/* ---- 位置 ---- */
const RCMF=[-150,980],RCMFW=160,RCMFD=262,RCMP=[820,-420],RCMQ=[860,300],RCMM=[-760,-330];
const rcmZc=x=>{const a=Math.abs(x);return a>=RCMFW?-1e4:RCMFD*(1-Math.pow(a/RCMFW,2.3))};// 馬蹄瀑布的頂線
const rcmGor=(x,z)=>Math.abs(x)<RCMFW&&(z<0||z<rcmZc(x));// 峽谷：水面在下面
/* 馬路和步道：[u0,u1,w0,w1,表面] */
const RCMRD=[[290,828,-66,-54,ROAD],[812,828,-300,-66,ROAD],[594,606,-54,306,ROAD],[-706,-290,-66,-54,ROAD],[-706,-694,-290,-66,SANDSTONE],[-646,-634,-54,966,ROAD],[-5,5,-560,-318,SANDSTONE],[606,612,294,306,ROAD]];
function rcmRoad(u,w){for(const[a,b,c,d,k]of RCMRD)if(u>=a&&u<=b&&w>=c&&w<=d){if(k!==ROAD)return k;const e=b-a>d-c?Math.abs(w-(c+d)/2):Math.abs(u-(a+b)/2),q=(Math.min(b-a,d-c))/2;return e>q-2?BXCO+1:e<.6&&rcmMod(b-a>d-c?u:w,6)<3?ROADL+1:ROAD}return 0}
/* 多倫多的街道：0 建地、其他是表面方塊 */
const RCMAV=[-250,-150,-50,50,150,250],RCMSTR=[-265,-175,-85,95];
function rcmStreet(x,z){let a=99,s=99;for(const q of RCMAV)if(q>40||z<-78||z>88)a=Math.min(a,Math.abs(x-q));for(const q of RCMSTR)s=Math.min(s,Math.abs(z-q));if(a<=6&&s<=6)return ROAD;if(a<=6)return s<11&&s>7?(rcmMod(x,2)?ROADX:ROAD):a===0||a===2?ROADL:ROAD;if(s<=6)return a<11&&a>7?(rcmMod(z,2)?ROADX+1:ROAD):s<.6&&rcmMod(x,6)<3?ROADL+1:ROAD;return a<=10||s<=10?BXCO+1:0}
/* ---- 地形：[離地面多高, 表面方塊, 種類（0 草地、1 鋪面、2 水、3 山坡、4 瀑布面）, 上面的半磚, 水面高度] ---- */
const rcmHalf=(z)=>z<4||z>640?0:250*Math.min(1,Math.sqrt(z/80))*(z>500?Math.sqrt((640-z)/140):1);// 露易絲湖的半寬
function rcmAt(u,w){const n=N.b.n2(u/40,w/40);
  if(w<-585){const x=u,z=-(w+600),hw=rcmHalf(z)+(z>30&&z<600?n*9:0),d=Math.abs(x)-hw;
    if(z>4&&z<640&&d<0){const e=-d;return[-(e<5?2:e<14?3:4),e<5?SAND:SEALAN,2]}
    if(z<34&&Math.abs(x)<230)return[0,z>-8&&z<34&&d<9||z<=4&&z>-8?(rcmMod(x+z,2)?SANDSTONE:BXCO+1):GRASS,1];if(z<640&&d<7&&z>0)return[0,d<1.5?SAND:DGRS,1];
    const f=N.c.n2(u/13,w/13),k=N.b.n2(u/110+9,w/110),an=(a,b,H,s,q)=>{const D=Math.hypot(x-a,(z-b)*q),g=Math.sin(Math.atan2(z-b,x-a)*6+a)*.16;return H-s*D*(1+g)+f*10*Math.min(1,D/30)};
    let h=Math.max(an(-480,350,455,1.42,.7),an(-560,640,520,1.3,.8),an(440,560,340,1.25,.75),an(560,330,300,1.2,.8),an(-150,880,548,1.02,1.5),an(130,900,538,1.02,1.5),an(380,870,500,1.1,1.2));h+=n*16+k*12;
    const lim=z<640?Math.max(0,d-7)*1.75+n*6:z<700?40+(z-640)*1.5:1e3;h=Math.min(h,lim,551);h=Math.round(h<130?h:Math.floor(h/14)*14*.35+h*.65);if(h<1)return[0,GRASS,0];
    const cl=Math.abs(rcmMod(h,34)-6)<5,ic=z>640&&Math.abs(x+10)<150+f*30&&h<430,q=hash(u>>1,h,w>>1);return[h,ic?(q<.12?PICE:q<.2?STONE:SNOWB):h>330+n*60+f*30&&!cl?SNOWB:h>170+n*50+f*20||cl&&h>60?(cl?DSTONE:q<.4?MROCK:STONE):q<.08?STONE:q<.66?PINE:GRASS,3]}
  // 尼加拉瀑布：上游是 57 公尺高的台地，河水從南邊流過來，掉進北邊的峽谷，再流進安大略湖
  const x=u-RCMF[0],z=w-RCMF[1];
  if(z>-420&&x>-500&&x<480){
    if(z>-370&&rcmGor(x,z)){const c=z>-30?z-Math.max(0,rcmZc(x)):-99,m=c>-26&&hash(u,5,w)<(c+30)/40;return[-10,m?SNOWB:STONE,2,0,0,m?1:0]}
    const P=Math.min(57,(x+490)*.5,(470-x)*.5,(z+410)*.5+Math.max(0,Math.abs(x)-150)*.12);
    if(P>0){const rp=Math.abs(z+20)<=7&&x<-376;if(rp){const t=Math.round(clamp(x+490,0,114));return[t>>1,Math.abs(z+20)>5?BXCO+1:Math.abs(z+20)===0&&rcmMod(x,6)<3?ROADL+1:ROAD,1,t&1?(Math.abs(z+20)>5?BXSL+9:BXSL+6):0]}
      if(z>=0&&Math.abs(x)<RCMFW+z*.14+n*4){if(rcmGor(x-1,z)||rcmGor(x+1,z)||rcmGor(x,z-1)||rcmGor(x-1,z-1)||rcmGor(x+1,z-1))return[55,STONE,4,0,57];const r=n+N.c.n2(u/9,w/9)*.7;return[z>90&&r>1.05&&!rcmGor(x,z-30)?57:54,r>1.05?STONE:SEALAN,2,0,57,z>rcmZc(x)+12&&hash(u>>1,3,w>>2)<.1+r*.12?1:0]}
      let h=P+(P<57?n*3*Math.min(1,P/20):0);h=Math.round(h);if(Math.abs(x)<RCMFW+3&&z<4&&h>20)return[h-(hash(u,9,w)*3|0),STONE,3];
      if(P>=57&&x<-160&&x>=-376){const a=Math.abs(z+20);if(a<=7)return[57,a>5?BXCO+1:a===0&&rcmMod(x,6)<3?ROADL+1:ROAD,1];if(x>-176&&z<40)return[57,rcmMod(x+z,2)?BXCO+1:SANDSTONE,1];if(x>-190-z*.14&&z>=40&&x<-RCMFW-z*.14-3)return[57,SANDSTONE,1]}
      return[h,P<57&&hash(u>>1,h,w>>1)<.2?DGRS:GRASS,P<57?3:0]}}
  if(Math.pow(Math.abs(u+130)/430,4)+Math.pow(Math.abs(w-415+n*6)/237,4)<1)return[-9,SAND,2];
  // 魁北克的岬角：54 公尺高，東邊是聖羅倫斯河
  {const a=u-RCMQ[0],c=w-RCMQ[1];if(a>96+n*5&&w>90&&a<460&&w<560+n*8||a>118&&w>90)return[-8,SAND,2];if(a>-262&&a<98&&Math.abs(c)<240){if(a>=-248&&a<=-140&&Math.abs(c)<=6){const t=Math.round(clamp(a+248,0,108));return[t>>1,Math.abs(c)>4?BXCO+1:c===0&&rcmMod(a,6)<3?ROADL+1:ROAD,1,t&1?(Math.abs(c)>4?BXSL+9:BXSL+6):0]}
      const P=Math.min(54,(a+248)*.5,(a<74?1e3:0),(205-Math.abs(c))*.7);if(P>0){const h=Math.round(P+(P<54?n*3:0));if(P>=54&&a<=-134&&Math.abs(c)<=6)return[54,ROAD,1];if(P>=54&&Math.abs(c)<92)return[54,a>38?BXWD+9:a>-134?(rcmMod(a+c,3)?BXCO+1:SBRICK):GRASS,1];return[h,P<54&&hash(u>>1,h,w>>1)<.25?STONE:GRASS,P<54?3:0]}if(a>=74&&Math.abs(c)<240)return[0,a<92?SBRICK:SANDSTONE,1]}}
  if(u<-815+n*14&&w>-700&&w<-60)return[-7,SAND,2];if(u<-800+n*14&&w>-700&&w<-60)return[0,SAND,1];
  if(w<-526+n*5&&w>-572+n*4&&u>640&&u<1020)return[-5,SAND,2];if(w>-300&&w<-284&&u>640&&u<1000)return[0,Math.abs(w+292)<=6?(Math.abs(w+292)<.6&&rcmMod(u,6)<3?ROADL+1:ROAD):BXCO+1,1];if(Math.hypot(u-820,w+290)<20&&w>-300)return[0,BXCO+1,1];
  const rd=rcmRoad(u,w);if(rd)return[0,rd,1];const r=Math.hypot(u,w+60);if(w<176&&r<300){if(w>140)return[0,w>170?BXWD+9:rcmMod(u+w,4)?BXCO+1:SANDSTONE,1];const k=rcmStreet(u,w);return[0,k||BXCO+1,1]}
  if(w>-600&&w<-560&&Math.abs(u)<230)return[0,GRASS,1];
  return[0,GRASS,0]}
function rcmCol(u,w,set){const[h,b,t,sl,wt=0,fo]=rcmAt(u,w),G=RCMG,Y=G+h;set(0,BEDROCK);for(let y=1;y<Y;y++)set(y,y>Y-3&&h>=0&&b===GRASS?DIRT:h>200&&b===SNOWB&&y>Y-3?SNOWB:STONE);set(Y,b);
  if(t===4){const s=hash(u,1,w),c=hash(u>>2,2,w>>2);for(let y=2;y<G+57;y++)set(y,y<G+4||s+c*.5<.52?(y>G+50?WATER:hash(u,y>>3,w)<.45?SNOWB:WATER):s<.72?SNOWB:y>G+44?SEALAN:WATER);set(G+56,s<.55?SNOWB:SEALAN);return}
  for(let y=Y+1;y<G+wt;y++)set(y,WATER);if(fo&&h<wt)set(G+wt-1,SNOWB);if(sl)set(Y+1,sl)}
const rcmLeaf=(put,u,y,w,r,b)=>{for(let a=-r;a<=r;a++)for(let q=-r;q<=r;q++)for(let c=-r;c<=r;c++)if(a*a+q*q*1.4+c*c<r*r+1.2)put(u+a,y+q,w+c,b)};
const rcmPine=(put,u,Y,w,th)=>{for(let y=1;y<=th;y++)put(u,Y+y,w,LOG,1);for(let y=3;y<=th+2;y++){const r=Math.max(0,(th+3-y)*.3)*(y&1?1:.7);for(let a=-3;a<=3;a++)for(let k=-3;k<=3;k++)if(Math.hypot(a,k)<=r+.2)put(u+a,Y+y,w+k,PINE)}};
function rcmTrees(u,w,put){const q=hash(u,7,w),G=RCMG;if(w<-585){if(q>.022)return;const[h,b,t]=rcmAt(u,w);if(t!==3&&t!==0||h>210||b!==GRASS&&b!==DGRS||h>120&&q>.012)return;rcmPine(put,u,G+h,w,8+(hash(u,3,w)*8|0));return}
  if(Math.hypot(u,w+60)<300&&w<176){// 街上的路燈和行道樹
    if(w<140){let a=99,s=99;for(const k of RCMAV)if(k>40||w<-78||w>88)a=Math.min(a,Math.abs(u-k));for(const k of RCMSTR)s=Math.min(s,Math.abs(w-k));const al=a===8&&s>13?rcmMod(w,24):s===8&&a>13?rcmMod(u,24):-1;if(al===4){for(let y=1;y<=6;y++)put(u,G+y,w,LPOST,1);put(u,G+7,w,LHEAD,1)}else if(al===16){for(let y=1;y<=4;y++)put(u,G+y,w,MAPLE,1);rcmLeaf(put,u,G+6,w,2,MPL+(hash(u,2,w)*2|0))}}
    else if((w===146||w===164)&&rcmMod(u,14)===0){for(let y=1;y<=4;y++)put(u,G+y,w,MAPLE,1);rcmLeaf(put,u,G+6,w,2,MPL+(hash(u,2,w)*3|0))}return}
  if(q>.006)return;const[h,b,t]=rcmAt(u,w);if(b!==GRASS&&b!==DGRS||t===1||t===2||thmNear(rcmT,u,w,5))return;if(Math.abs(u-RCMP[0])<182&&w>-525&&w<-296)return;const f=u<-560&&w<-150||t===3;if(!f&&q>.004)return;
  if(f&&q<.0045||q<.0008)rcmPine(put,u,G+h,w,9+(hash(u,3,w)*9|0));else{const th=4+(hash(u,3,w)*4|0);for(let y=1;y<=th;y++)put(u,G+h+y,w,MAPLE,1);rcmLeaf(put,u,G+h+th+1,w,3,MPL+(hash(u,2,w)*3|0))}}
/* ---- 加拿大的地標 ---- */
const rcmCu=(u,y,w)=>{const q=hash(u>>1,y>>1,w>>1);return q<.5?CU2:q<.85?CU3:COPG};// 生鏽的銅屋頂
const rcmPS=(u,y,w)=>{const q=hash(u,y,w);return q<.16?DSTONE:q<.3?BONEB:q<.36?BXWD+1:SANDSTONE};// 國會山莊的砂岩
const rcmQB=(u,y,w)=>hash(u,y,w)<.12?TERRA+1:BRICK;
const RCMDIR=[[0,1],[Math.sin(2.0944),Math.cos(2.0944)],[Math.sin(-2.0944),Math.cos(-2.0944)]];
const RCMB={
  /* CN 塔：三片翼牆貼著六角形的塔心，往上收 */
  cn(p){const leg=y=>y>335?0:7+30*Math.pow(1-y/335,1.75),cr=y=>y<335?8.2-1.6*y/335:6.6-1.8*(y-335)/120,hex=(u,w,r)=>Math.max(Math.abs(u),Math.abs(u)*.5+Math.abs(w)*.866)<=r;
    const ins=(u,w,y)=>{if(hex(u,w,cr(y)))return true;const L=leg(y),t=y<335?2.1+1.6*(1-y/335):0;for(const[a,c]of RCMDIR){const s=u*a+w*c;if(s>0&&s<=L&&Math.abs(u*c-w*a)<=t)return true}return false};
    let CL=[];for(let y=0;y<=456;y++){if(y%4===0||y===335){CL=[];const r=Math.ceil(Math.max(leg(y),cr(y)))+1;for(let u=-r;u<=r;u++)for(let w=-r;w<=r;w++)if(ins(u,w,y)&&!(y<452&&ins(u-1,w,y+4)&&ins(u+1,w,y+4)&&ins(u,w-1,y+4)&&ins(u,w+1,y+4)))CL.push([u,w])}for(const[u,w]of CL){const lift=y>6&&y<330&&hex(u,w,cr(y))&&Math.abs(u*.5+Math.abs(w)*.866)<99&&(Math.abs(u)>cr(y)-1.2&&Math.abs(w)<=1||w<0&&Math.abs(u)<=1);p(u,y,w,lift?(y%11<1?BXCO+2:TGLS):y%22===0?BXCO+2:BXCO+1)}}
    // 主塔樓：雷達罩、玻璃地板層、觀景層、旋轉餐廳
    const D=(y,r,k,i)=>p.disc(0,y,0,r,k,i);for(let i=0;i<7;i++)D(328+i,8+i*1.6,BXCO+1,6+i*1.2);
    for(let i=0;i<=7;i++){const b=Math.sqrt(1-((i-3.5)/4.4)**2)*3.4;D(334+i,17+b,BXCO,14+b)}D(334,17,BXCO+1);
    D(342,21,(a,c)=>Math.hypot(a,c)>15&&a>3&&Math.abs(c)<8?GLASS:BXCO+2);for(let y=343;y<=345;y++)D(y,20,(a,c)=>rcmMod(Math.atan2(c,a)/6.2832*36,1)<.16?BXCO+1:y===345?BXCO+1:GLASS,19);
    D(346,22,BXCO+1);D(346,17,TATAM);for(let y=347;y<=350;y++)D(y,22,(a,c)=>rcmMod(Math.atan2(c,a)/6.2832*44,1)<.13||y===350?BXCO+1:GLASS,21);D(351,23,BXCO+2);D(351,17,TERRA+2);for(let y=352;y<=354;y++)D(y,23,(a,c)=>rcmMod(Math.atan2(c,a)/6.2832*44,1)<.13?BXCO+2:y===354?BXCO+1:GLASS,22);
    D(355,22,BXCO+1);D(356,19,RWOOL,18);for(let i=0;i<4;i++)D(356+i,17-i*1.6,i===3?BXCO+1:BXCO,i===3?-1:15-i*1.6);D(359,11,BXCO+1);D(360,9,BXCO+2,7);
    for(let k=0;k<12;k++){const a=k*.5236,U=Math.round(Math.cos(a)*18),V=Math.round(Math.sin(a)*18);p.box(U,352,V,U,352,V,DTAB)}
    for(const y of[342,346,351]){D(y,7,BXCO+1);for(let q=1;q<=3;q++){D(y+q,6,AIR);for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])p.box(Math.min(0,a*9)-(c?1:0),y+q,Math.min(0,c*9)-(a?1:0),Math.max(0,a*9)+(c?1:0),y+q,Math.max(0,c*9)+(a?1:0),AIR)}for(const[a,c]of[[4,4],[-4,4],[4,-4],[-4,-4]])p(a,y+3,c,GLOW)}for(let k=0;k<8;k++){const a=k*.7854+.4;for(const y of[345,350,354])p(Math.round(Math.cos(a)*14),y,Math.round(Math.sin(a)*14),GLOW)}
    // 高空觀景台
    for(let i=0;i<4;i++)D(441+i,5+i,BXCO+1,4+i);D(445,8,BXCO+2);D(446,8,BXCO+1);for(let y=447;y<=449;y++)D(y,8,(a,c)=>rcmMod(Math.atan2(c,a)/6.2832*18,1)<.2?BXCO+1:GLASS,7);D(450,8,BXCO+1);D(451,7,BXCO);D(452,5,BXCO+1);for(let y=447;y<=449;y++)D(y,6,AIR);p(3,450,3,GLOW);p(-3,450,-3,GLOW);
    // 天線
    for(let y=457;y<=553;y++){const r=y<480?2:y<515?1.4:y<540?1:0;D(y,r,y%12<2?BXCO+2:y>500&&y%24<8?RWOOL:BXCO)}p(0,553,0,NEOB);
    // 塔底：玻璃大廳、樓梯口、升降光柱
    for(let y=1;y<=6;y++)for(const[u,w,t]of rcmRect(-17,17,-30,-7))p(u,y,w,y===6||t%6===0?BXCO+1:GLASS);p.box(-17,7,-30,17,7,-7,BXCO+2);p.box(-16,0,-29,16,0,-8,CALCITE);p.box(-16,1,-29,16,6,-8,AIR);p.box(-2,1,-30,2,4,-30,AIR);p.box(-1,1,-9,1,4,0,AIR);p.box(-2,0,-9,2,0,2,BXCO+2);for(const u of[-11,0,11])p.box(u,6,-20,u+1,6,-18,GLOW);p.box(-12,1,-14,-8,1,-14,BXCO+4);p.box(8,1,-14,12,1,-14,BXCO+4);p.box(-6,1,-24,6,1,-22,BXCO+3);
    p.box(-1,1,-1,1,4,1,AIR);p.box(0,1,0,0,447,0,GLIFT);for(const y of[342,346,351,446])p(0,y,0,GLIFT);p.chest(4,1,-26,5,0);p.chest(-14,347,3,1,1);p.chest(3,447,-3,0,2)},
  /* 羅渣士中心：可以打開的圓頂球場 */
  dome(p){const R=104;for(let y=0;y<=34;y++)p.disc(0,y,0,R,(a,c)=>{const t=Math.atan2(c,a)/6.2832*96,f=rcmMod(t,1);return y<7?(f<.12?BXCO+1:TGLS):y%9===7||f<.1?BXCO+2:y>30?BXCO:BXCO+1},R-1.2);
    for(let a=-R;a<=R;a++)for(let c=-R;c<=R;c++){const d=Math.hypot(a,c);if(d>R)continue;const h=d2=>34+52*Math.sqrt(Math.max(0,1-(d2/R)**2)),y=Math.round(h(d)),z=Math.round(h(Math.min(R,d+1.42)));for(let q=Math.max(35,z);q<=y;q++)p(a,q,c,Math.abs(c+34)<1||Math.abs(c-30)<1?BXCO+2:Math.abs(a)%13===0||Math.abs(c)%11===0?BXCO+1:SNOWB);if(d<66)p(a,0,c,Math.hypot(a+30,c)<4?SANDSTONE:Math.abs(Math.abs(a+30)+Math.abs(c)-27)<1.5||Math.abs(a+3)+Math.abs(c)<4?TERRA:d>62?TERRA+1:rcmMod(a+c>>3,2)?GWOOL:BXCO+7);else if(d<100){const s=d<82?Math.floor((d-66)/2):8+((d-82)*.9|0)+(d>84?6:0);if(Math.abs(c)<3&&a>0){p(a,0,c,BXCO+1);continue}p(a,s,c,d>98?BXCO+1:hash(a,1,c)<.12?BXCO:BXCO+9);if(s<8)p(a,0,c,BXCO+2)}else p(a,0,c,BXCO+1)}
    for(let u=66;u<=R+1;u++)for(let w=-3;w<=3;w++)for(let y=1;y<=5;y++)p(u,y,w,u<R-1&&(Math.abs(w)===3||y===5)?BXCO+1:AIR);for(let u=70;u<100;u+=9)p(u,5,0,GLOW);p.box(-94,30,-20,-93,44,20,BXCO+3);p.box(-92,32,-17,-92,42,17,BXCO+9);for(let w=-14;w<=14;w+=4)p.box(-91,35,w,-91,39,w+1,w%8?LITW:WOOL);for(let k=0;k<40;k++){const a=k*.157;p(Math.round(Math.cos(a)*97),28,Math.round(Math.sin(a)*97),GLOW)}p.chest(-30,1,0,1,1);p.chest(60,1,8,0,0)},
  /* 國會山莊：中央大樓、和平塔、後面的圓形圖書館 */
  parl(p){const o={W:rcmPS,Q:DSTONE,R:rcmCu,k:.5,fl:4,bay:4,dm:9},w=(a,b,c,d,h,e)=>rcmWing(p,a,b,c,d,h,Object.assign({},o,e));
    p.box(-74,0,-39,74,0,40,DSTONE);w(-72,-56,-20,22,21);w(56,72,-20,22,21);w(-72,72,-38,-21,20);w(-9,9,-20,22,20,{dm:0,rh:8});
    w(-72,72,22,38,22,{op:(u,y,W)=>Math.abs(u)<=2&&y>0&&y<=5});for(const s of[-1,1]){w(s*64-9,s*64+9,21,40,27,{k:.42,dm:6});w(s*64-9,s*64+9,-39,-20,25,{k:.42,dm:6});w(s*31-6,s*31+6,30,40,25,{k:.42,dm:0});for(const c of[41,20])p.box(s*73,1,c,s*73,34,c,DSTONE)}
    // 和平塔：入口、鐘面、鐘室、尖頂、國旗
    const E=rcmRect(-6,6,36,48),C=42;for(let y=0;y<=74;y++)for(const[u,W,t,e]of E){const q=e===1?W-C:u,A=Math.abs(q),cn=A>=5;let b=cn?DSTONE:rcmPS(u,y,W);if(!cn&&(y>30&&y<58&&(A===1||A===3)&&y%14>2))b=y%14>11?DSTONE:KWARA;if(y%14===0||y===74)b=DSTONE;if(!cn&&y>=62&&y<=68)b=Math.hypot(q,y-65)<=2.6?(q===0&&y>=65||y===65&&q>0?BXCO+3:BXCO):b;if(!cn&&y>=70&&y<=73)b=A%2?AIR:DSTONE;p(u,y,W,b)}
    for(let y=1;y<=9;y++){const h=y<6?3:3-Math.ceil((y-5)*.8);if(h>=0)p.box(-h,y,47,h,y,50,AIR)}for(const s of[-1,1]){for(let y=0;y<=74;y++)for(const c of[35,49])p(s*7,y,c,y%3===0?DSTONE:SANDSTONE);p.box(s*7,75,35,s*7,79,35,DSTONE);p.box(s*7,75,49,s*7,79,49,DSTONE);p.box(s*4,1,51,s*4,3,52,DSTONE);p(s*4,4,51,STONE);p(s*4,4,52,STONE)}
    p.box(-5,74,37,5,74,47,CALCITE);for(let i=0;i<=17;i++){const r=6-i*.36;for(let u=-Math.ceil(r);u<=r;u++)for(let q=-Math.ceil(r);q<=r;q++)if(Math.max(Math.abs(u),Math.abs(q))>r-1.4)p(u,75+i,C+q,rcmCu(u,i,q))}p.box(0,92,C,0,98,C,BXPN+1);for(let a=0;a<8;a++)for(let b=0;b<4;b++)p(1+a,95+b,C,a<2||a>5?RWOOL:(a===3||a===4)&&b>0&&b<3?RWOOL:WOOL);
    p.box(-5,1,37,5,56,47,AIR);p.box(-5,57,37,5,57,47,CALCITE);p.box(-5,9,37,5,9,47,CALCITE);for(const y of[8,63])for(const s of[-4,4])p(s,y,C-3,GLOW);p.box(-4,1,C-4,-4,1,C-4,CALCITE);p.box(3,1,44,3,58,44,GLIFT);p(3,9,44,GLIFT);p(3,57,44,GLIFT);p.box(-4,58,38,-4,58,46,BXWD+9);for(const s of[-1,1]){p.box(-2,59,C+s*6,2,60,C+s*6,GLASS)}
    // 榮譽廳：尖拱走廊直通圖書館
    p.box(-7,0,-38,7,0,36,CALCITE);for(let W=-38;W<=37;W++){const m=rcmMod(W,8);for(let u=-8;u<=8;u++){const a=Math.abs(u),top=Math.round(13-Math.max(0,a-1)*1.0);for(let y=1;y<=14;y++)p(u,y,W,a===8?rcmPS(u,y,W):y>top?(m===0?DSTONE:SANDSTONE):y===top&&m===0?DSTONE:AIR)}if(m===0)for(const s of[-6,6])p.box(s,1,W,s,8,W,DSTONE);if(m===4){p(0,12,W,CHAIN);p(0,11,W,GLOW);for(const s of[-7,7])p(s,3,W,LANTERN)}if(W%2)p(0,0,W,BXCO+4)}p.box(-3,1,37,3,6,37,AIR);p.box(-2,1,-47,2,5,-38,AIR);p.box(-3,0,-47,3,0,-38,BXCO+4);for(const s of[-1,1])p.box(s*3,1,-46,s*3,6,-39,SANDSTONE);p.box(-3,6,-47,3,7,-39,DSTONE);
    // 圖書館：十六邊形、飛扶壁、三層屋頂；裡面是木頭書架和白色的女王像
    const lib=[0,-64],LR=17;for(let y=0;y<=46;y++){const f=y<14?LR:y<26?12:Math.max(1,12*(1-(y-26)/20)),k=(a,c)=>{const t=rcmMod(Math.atan2(c,a)/6.2832*16,1);return y<14?(t<.16?DSTONE:y>3&&y<11&&t>.4&&t<.76?SGLASS+(hash(a,y>>1,c)*4|0):rcmPS(a,y,c)):y<26?(t<.2||y===25?DSTONE:y>16&&y<24?(hash(a,y>>1,c)<.3?LITW:KWARA):rcmPS(a,y,c)):rcmCu(a,y,c)};p.disc(lib[0],y,lib[1],f,k,f-1.3)}
    for(let i=0;i<5;i++)p.disc(0,14+i,-64,17.4-i*1.2,rcmCu,15.6-i*1.2);p.box(0,47,-64,0,52,-64,BXPN+1);for(let k=0;k<16;k++){const a=k*.3927+.2;for(let y=0;y<=20;y++){const r=y<12?20:20-(y-11)*.9;for(let q=18;q<=r;q++)p(Math.round(Math.cos(a)*q),y,-64+Math.round(Math.sin(a)*q),y%5===0?DSTONE:SANDSTONE)}const U=Math.round(Math.cos(a)*20),V=-64+Math.round(Math.sin(a)*20);p.box(U,12,V,U,17,V,DSTONE);p(U,18,V,BXWA+3)}
    p.disc(0,0,-64,15,(a,c)=>rcmMod(Math.round(Math.atan2(c,a)/6.2832*16)+Math.round(Math.hypot(a,c)/3),2)?BXWD+9:BXWD+25);for(let y=1;y<=11;y++)p.disc(0,y,-64,15,(a,c)=>y%4===0?BXWD+9:rcmMod(Math.atan2(c,a)/6.2832*16,1)<.12?BXWD+8:BOOKSH,13.6);p.disc(0,4,-64,13,BXWD+9,11);p.disc(0,5,-64,12,BXPN+1,11);p.disc(0,8,-64,13,BXWD+9,12);for(let y=1;y<=3;y++)p.disc(0,y,-64,11,AIR);p.box(-2,1,-54,2,5,-46,AIR);p.box(-2,5,-54,2,5,-51,AIR);p.box(0,1,-64,0,2,-64,CALCITE);p.box(0,3,-64,0,5,-64,MSTEM);p(0,6,-64,CALCITE);for(let k=0;k<8;k++){const a=k*.785+.4;p(Math.round(Math.cos(a)*8),1,-64+Math.round(Math.sin(a)*8),BXWD+9);p(Math.round(Math.cos(a)*10),11,-64+Math.round(Math.sin(a)*10),GLOW)}
    // 前面的草坪、步道、百年火焰
    p.box(-3,0,49,3,0,112,BXCO+1);for(const s of[-1,1])for(let i=0;i<=52;i++)p.box(s*(4+i)-1,0,58+(i*.4|0),s*(4+i)+1,0,58+(i*.4|0),BXCO+1);p.disc(0,0,98,7,BXCO+1);p.disc(0,1,98,4,BXWA+1,3);p.disc(0,1,98,3,WATER);p.disc(0,1,98,1,DSTONE);p(0,2,98,CAMPFIRE);for(const s of[-1,1])for(const W of[70,84])p.box(s*6,1,W,s*6,1,W+1,BXWD+9);
    p.chest(5,1,-62,0,1);p.chest(-3,58,40,5,2);p.chest(6,1,20,0,0)},
  /* 芳堤娜城堡飯店：中央高塔加上圍著中庭的翼樓 */
  front(p){const o={W:rcmQB,Q:BXCO+1,R:rcmCu,k:.42,fl:4,bay:4,dm:7},w=(a,b,c,d,h,e)=>rcmWing(p,a,b,c,d,h,Object.assign({},o,e)),T=(u,W,r,h,rh)=>rcmTur(p,u,W,r,h,rh,o);
    p.box(-60,0,-46,34,0,46,BXCO+1);w(18,34,-44,44,26,{rh:16,op:(u,y,W)=>u===34&&W>13&&W<18&&y>0&&y<5});w(-58,18,-44,-28,24,{rh:14});w(-58,18,28,44,24,{rh:14});w(-58,-42,-28,28,20,{rh:12,op:(u,y,W)=>Math.abs(W)<=4&&y>0&&y<=7});w(-22,-2,-28,28,30,{rh:14});
    w(4,30,-12,12,56,{k:.36,rh:23,dm:6,op:(u,y,W)=>y>0&&y<5&&(u===30||u===4)&&Math.abs(W)<=2});for(const a of[5,29])for(const c of[-11,11])rcmTur(p,a,c,3,60,11,Object.assign({y0:42},o));p.box(17,79,0,17,80,0,BXPN+1);p.box(18,79,0,20,80,0,BXCO+9);
    T(34,-44,6,30,15);T(34,44,6,30,15);T(34,20,4,34,13);T(-58,-44,5,26,13);T(-58,44,5,26,13);T(-42,-7,3,22,9);T(-42,7,3,22,9);T(-2,-28,4,34,12);T(-2,28,4,34,12);
    // 大廳：木鑲板、藍地毯、水晶燈
    for(let W=-10;W<=10;W++)for(let u=5;u<=33;u++){if(u>17&&u<19&&Math.abs(W)>4)continue;p(u,0,W,Math.abs(W)<3?BXCO+9:(u+W)&1?CALCITE:BXCO+1);for(let y=1;y<=7;y++)p(u,y,W,y===7?(u%5===0?GOLDL:BXWD+9):AIR)}for(let u=5;u<=33;u+=7)for(const s of[-8,8]){p.box(u,1,s,u,6,s,BXWD+9);p(u,5,s-Math.sign(s),LANTERN)}for(const u of[11,25]){p(u,6,0,CHAIN);p.disc(u,5,0,1,GLOW)}p.box(34,1,-2,34,5,2,AIR);p.box(30,1,-2,33,5,2,AIR);p.box(-2,1,-2,4,5,2,AIR);p.box(-22,1,-2,-22,5,2,AIR);p.box(-21,1,-2,-2,5,2,AIR);for(let u=-21;u<5;u++)for(const s of[-3,3])p.box(u,1,s,u,5,s,BXWD+9);p.box(-21,6,-3,4,6,3,BXWD+9);p.box(-21,0,-2,4,0,2,BXCO+9);for(const u of[-16,-6])p(u,6,0,GLOW);p.box(9,1,8,14,1,8,BXWD+9);p.box(22,1,-8,24,1,-7,RWOOL);
    p.box(27,1,-6,27,57,-6,GLIFT);p.box(26,56,-9,29,56,-4,BXWD+9);p(27,56,-6,GLIFT);p.box(6,56,-10,28,56,10,BXWD+9);p(27,56,-6,GLIFT);for(const c of[-8,0,8])p(12,62,c,GLOW);for(let y=1;y<56;y+=9)p(28,y+6,-6,GLOW);
    // 達芬台地：木棧道、涼亭、大砲、纜車
    for(let W=-90;W<=90;W++){p(72,1,W,BXPN+1);if(W%18===0){p.box(71,1,W,71,4,W,LPOST);p(71,5,W,LHEAD)}if(rcmMod(W,18)===9)p.box(69,1,W,69,1,W+1,BXWD+9)}for(const W of[-66,-24,24,66]){for(let k=0;k<6;k++){const a=k*1.0472;p.box(62+Math.round(Math.cos(a)*4),1,W+Math.round(Math.sin(a)*4),62+Math.round(Math.cos(a)*4),4,W+Math.round(Math.sin(a)*4),BXCO)}for(let i=0;i<4;i++)p.disc(62,5+i,W,5-i*1.5,i%2?BXCO+4:BXCO+7);p(62,9,W,GOLDL);p(62,4,W,LANTERN)}
    p.box(52,1,56,56,5,60,BXWD+9);
    // 往下城的纜車站：升降光柱通到河邊
    p.box(60,0,-6,72,0,6,BXCO+1);for(const[u,W,t]of rcmRect(66,72,-4,4))for(let y=1;y<=4;y++)p(u,y,W,y===4||t%4===0?BXCO+4:GLASS);p.box(66,5,-4,72,5,4,rcmCu(1,2,3));p.box(66,1,-1,66,3,1,AIR);p.box(67,1,-3,71,3,3,AIR);p.box(70,-54,0,70,1,0,GLIFT);p.box(69,-53,-1,75,-51,1,AIR);p.box(69,-54,-1,78,-54,1,SBRICK);p.box(70,-53,0,70,-50,0,GLIFT);p(72,-50,0,GLOW);for(const W of[-1,1])p.box(74,-53,W*2,74,-49,W*2,BXCO+4);p.box(74,-49,-2,74,-49,2,BXCO+4);
    p.chest(8,1,-6,1,0);p.chest(10,57,4,1,2);p.chest(62,1,-24,1,1)},
  /* 馬蹄瀑布西岸：觀景平台、瀑布後面的隧道。地面是 57 公尺高的台地，原點在瀑布頂線的西端 */
  falls(p){for(let w=-150;w<=60;w++){const e=w<0?14:14-Math.ceil(w*.14)-1;if(w<30||w%2===0)p(e,1,w,BXWA+1);if(w<30)p(e,1,w,rcmMod(w,4)===0?BXWA+1:BXPN+1);if(w<40&&w%20===0){p.box(4,1,w,4,4,w,LPOST);p(4,5,w,LHEAD)}}
    // 遊客中心
    rcmWing(p,-46,-18,16,38,7,{W:SBRICK,Q:SANDSTONE,G:TGLS,R:BXCO+2,k:1.6,rh:6,fl:7,bay:4,dm:0,op:(u,y,w)=>w===16&&Math.abs(u+30)<=2&&y>0&&y<5});p.box(-45,0,17,-19,0,37,CALCITE);for(const u of[-40,-24])p(u,6,27,GLOW);p.box(-42,1,34,-34,1,35,BXWD+9);
    // 瀑布後面之旅：光柱往下 50 公尺，隧道開口就在水幕後面
    p.box(-24,-50,33,-22,-46,35,AIR);p.box(-23,-50,34,-23,1,34,GLIFT);p.box(-25,-51,32,-21,-51,36,BXCO+1);for(let u=-22;u<=30;u++)for(let w=32;w<=36;w++)for(let y=-51;y<=-46;y++){if(u>25&&y>-51&&w>32&&w<36){p(u,y,w,u>27?(y===-50?BXPN+1:AIR):AIR);continue}if(u>27)continue;p(u,y,w,y===-51?BXCO+1:w===32||w===36||y===-46?SBRICK:AIR)}for(let u=-18;u<=24;u+=8)p(u,-46,34,GLOW);
    for(let w=-34;w<=33;w++)for(let u=2;u<=4;u++)for(let y=-51;y<=-47;y++)p(u,y,w,y===-51?BXCO+1:u!==3||y===-47?(w>31?AIR:SBRICK):AIR);for(let w=-30;w<30;w+=8)p(3,-47,w,GLOW);for(let u=2;u<=26;u++)for(let w=-36;w<=-24;w++){p(u,-51,w,BXCO+1);for(let y=-50;y<=-46;y++)p(u,y,w,y===-50&&(w===-36||w===-24||u===26)?BXPN+1:AIR)}for(let u=16;u<=26;u+=5)for(const w of[-36,-24])p.box(u,-58,w,u,-52,w,BXCO+1);
    p.chest(-20,1,30,0,0);p.chest(24,-50,33,0,1);p.chest(20,-50,-34,1,2)},
  /* 露易絲湖東岸：船屋、紅色獨木舟、飯店前的花園 */
  louise(p){for(let u=-60;u<=60;u++)if(rcmMod(u,12)===0)p.box(u,1,6,u,1,7,BXWD+9);for(let u=-90;u<=-60;u++)for(let w=-30;w<=-6;w++)if(u>-86&&u<-66&&w<-9){p(u,1,w,BXWD+9);if(w===-30||u===-85||u===-67)p(u,2,w,(u+w)%4===0?BXWD+12:AIR)}for(let u=-85;u<=-67;u+=6)for(const w of[-28,-18])p.box(u,-3,w,u,0,w,BXWD+8);
    rcmWing(p,-84,-70,-22,-11,5,{W:BXWD+9,Q:BXWD+8,R:BXCO+4,k:1.2,fl:5,bay:4,dm:0,y0:2,op:(u,y,w)=>(w===-11||w===-22)&&Math.abs(u+77)<=2&&y<5});p.box(-83,1,-21,-71,1,-12,BXWD+9);p(-77,5,-16,GLOW);
    p.box(-78,1,-10,-76,1,-3,BXWD+9);for(let i=0;i<8;i++){const U=-60+i*4,W=-14-(i%3)*2;p.box(U,0,W,U,0,W+5,RWOOL);p(U,1,W,RWOOL);p(U,1,W+5,RWOOL);p(U,1,W+2,BXWD+9)}for(const[a,b]of[[20,-70],[-20,-130],[60,-190],[-90,-240]]){p.box(a,0,b,a+5,0,b,RWOOL);p(a,1,b,RWOOL);p(a+5,1,b,RWOOL)}
    for(let u=-56;u<=56;u++)for(let w=9;w<=14;w++)if(Math.abs(u)>3&&rcmMod(u,14)>2){p(u,0,w,GRASS);const q=hash(u,4,w);p(u,1,w,q<.4?FLOWER_Y:q<.65?FLOWER_R:q<.75?TALLGRASS:AIR)}for(let u=-48;u<=48;u+=24){p.box(u,1,8,u,4,8,LPOST);p(u,5,8,LHEAD)}p.chest(-73,2,-20,0,1);p.chest(30,1,8,5,0)},
  /* 圖騰柱公園：九根柱子、長屋 */
  totem(p){const P=[[-26,-6,13],[-17,-10,10],[-8,-5,14],[1,-11,9],[10,-6,12],[19,-10,8],[27,-5,11],[-12,8,7],[16,8,9]];p.disc(0,0,0,33,(a,c)=>Math.hypot(a,c)>31?SBRICK:rcmMod(a*3+c,7)<1?SANDSTONE:DGRS);P.forEach(([u,w,h],i)=>rcmTotem(p,u,w,h,i));
    for(let u=-30;u<=30;u+=3)p(u,1,14,BXWD+12);p.box(-1,1,14,2,1,14,AIR);
    // 長屋：雪松木板、正面畫著黑紅色的渡鴉
    for(let u=-8;u<=8;u++)for(let w=-34;w<=-19;w++){const top=6+Math.floor((8-Math.abs(u))*.3);p(u,0,w,BXWD+9);for(let y=1;y<=top;y++)if(Math.abs(u)===8||w===-34||w===-19)p(u,y,w,BXWD+25);p(u,top+1,w,w%3===0?BXWD+8:BXWD+9)}
    ncPic(p,-6,2,-19,['..KKK.KKK..','.KWWKRKWWK.','.KWKKRKKWK.','..KKRRRKK..','.RRRK.KRRR.','KKKR...RKKK'].map(r=>r+'.'),{K:BXCO+3,W:BXCO,R:BXCO+4});p.box(-1,1,-19,1,3,-19,AIR);for(const s of[-1,1]){p.box(s*7,1,-32,s*7,1,-21,BXWD+9);p.box(s*3,1,-32,s*3,6,-32,BXWD+8)}p(0,0,-27,COBBLE);p(0,1,-27,CAMPFIRE);p(-4,5,-26,GLOW);p(4,5,-26,GLOW);p.chest(0,1,-32,5,1)}
};
/* 一根圖騰柱：由下往上疊幾個動物臉，最上面可能是展翅的雷鳥 */
function rcmTotem(p,U,W,h,i){const C=[BXCO+4,BXCO+7,BXCO+3,BXCO+9,BXCO+6],n=Math.max(1,Math.floor((h-1)/4));for(let y=1;y<=h;y++)for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++)if(c<1||y%4!==0)p(U+a,y,W+c,BXWD+9);
  for(let k=0;k<n;k++){const y=1+k*4,m=C[(i+k)%5],m2=C[(i+k+2)%5];for(let a=-1;a<=1;a++){p(U+a,y,W+1,a?m:BXCO+4);p(U+a,y+1,W+1,m2);p(U+a,y+2,W+1,a?BXCO+3:m);p(U+a,y+3,W+1,m)}p(U-1,y+2,W+2,BXCO);p(U+1,y+2,W+2,BXCO);for(const s of[-1,1]){p(U+s*2,y,W,m);p(U+s*2,y+3,W,m2)}if((i+k)%2===0){p(U,y+1,W+2,BXCO+6);p(U,y+1,W+3,BXCO+6)}else{p(U,y+1,W+2,m);p(U-1,y,W+2,BXCO);p(U+1,y,W+2,BXCO)}}
  if(h>8){for(const s of[-1,1])for(let q=2;q<=5;q++){p(U+s*q,h-1-(q>4?1:0),W,q%2?BXCO+3:BXCO+4);p(U+s*q,h-2-(q>4?1:0),W,q%2?BXCO:BXCO+7);if(q<4)p(U+s*q,h-3,W,BXCO+3)}p(U,h+1,W,BXCO+3);p(U,h+1,W+1,BXCO+6);p(U,h+1,W+2,BXCO+6)}else for(const s of[-1,1])p(U+s,h+1,W,C[i%5])}
/* ---- 多倫多市中心、露易絲湖城堡飯店、尼加拉的塔和遊船：不蓋章的大建築 ---- */
const RCMCT=[[62,102,-165,-125,298,2],[162,200,-165,-125,223,1],[-38,2,-165,-125,180,3],[62,100,-255,-215,276,4],[162,205,-250,-190,261,0],[-38,-6,-255,-215,208,7],[-138,-104,-165,-130,170,5],[-138,-100,-255,-205,150,6],[-238,-204,-165,-135,120,5],[62,96,30,60,135,6],[106,138,-20,10,150,5],[162,196,20,60,165,6],[206,238,-60,-30,98,0],[206,236,40,76,140,5],[14,38,-255,-215,96,4],[12,38,-165,-125,110,0],[112,138,-165,-125,130,7],[-92,-62,-165,-130,95,0],[-90,-62,-255,-215,125,1],[212,238,-165,-130,90,3],[112,138,-255,-225,112,6],[62,92,106,134,60,5],[162,194,106,134,72,6]];
function rcmCity(p){for(const[a,b,c,d,h,s]of RCMCT)rcmTow(p,a,b,c,d,h,s,h===298?57:0);
  // 聯合車站：石灰岩柱廊
  {const x0=62,x1=138,z0=-73,z1=-42;rcmWing(p,x0,x1,z0,z1,16,{W:SANDSTONE,Q:BONEB,R:BXCO+2,k:3,rh:3,fl:8,bay:5,dm:0,op:(u,y,w)=>w===z0&&Math.abs(u-100)<=2&&y>0&&y<6});for(let u=78;u<=122;u+=4)p.box(u,1,z0-2,u+1,13,z0-2,SANDSTONE);p.box(76,14,z0-3,124,16,z0-1,BONEB);p.box(76,0,z0-3,124,0,z0-1,BONEB);p.box(63,0,-72,137,0,-43,CALCITE);for(let u=70;u<136;u+=12)p(u,15,-58,GLOW)}
  // 紅色路面電車和車子
  for(const[x,z]of[[-20,-88],[120,-178],[-190,-178]]){for(let i=0;i<30;i++)for(let w=0;w<3;w++)for(let y=1;y<=4;y++){if(y>1&&y<4&&w===1&&i%10)continue;p(x+i,y,z+w-1,i%10===9&&y<4?BXCO+3:y===3?KWARA:y===4?BXCO+1:y===1&&i%5===2?BXCO+3:RWOOL)}}
  for(let i=0;i<46;i++){const q=RCMSTR[i%4],x=-280+hash(i,1,5)*560|0,s=i&1?3:-3;if(q===-85&&s<0||q===-175&&s<0||Math.abs(x%100)>90||q===95&&Math.abs(x+165)<20)continue;const c=[RWOOL,BXCO,BXCO+3,BXCO+9,BXCO+6][i%5];p.box(x-2,1,q+s,x+2,1,q+s+1,c);p.box(x-1,2,q+s,x+1,2,q+s+1,SGLASS+4)}}
// 國會山莊兩側的西大樓和東大樓、惠靈頓街的燈
function rcmPwest(p){const o={W:rcmPS,Q:DSTONE,R:rcmCu,k:.5,fl:4,bay:4,dm:9};for(const s of[-1,1]){const X=s*142,w=(a,b,c,d,h,e)=>rcmWing(p,X+a,X+b,c,d,h,Object.assign({},o,e));w(-34,34,56,72,14);w(-34,-18,0,56,14);w(18,34,0,56,14);w(-34,34,-12,2,14);w(-s*34-6,-s*34+6,60,74,30,{k:.34,dm:5});w(s*30-5,s*30+5,62,74,20,{k:.4,dm:0})}}
function rcmLake(p){const o={W:(u,y,w)=>hash(u,y,w)<.1?SANDSTONE:BXWD+1,Q:CALCITE,G:KWARA,R:(u,y,w)=>hash(u>>1,y,w>>1)<.3?CU2:PRISM,k:.5,fl:4,bay:4,dm:8};rcmWing(p,30,54,-10,12,42,Object.assign({},o,{rh:14}));rcmWing(p,54,150,-8,10,28,Object.assign({},o,{rh:12}));rcmWing(p,150,172,-14,14,34,Object.assign({},o,{rh:14}));p.box(29,0,-12,173,0,15,BXCO+1);for(let u=58;u<148;u+=5){p.box(u,1,-10,u,5,-10,CALCITE)}p.box(55,6,-11,149,6,-8,CALCITE);for(let u=55;u<150;u++)p(u,7,-11,BXPN+1)}
function rcmFallX(p){// 遊船：40 公尺長的雙層船，乘客穿紅雨衣
  const B=(U,W)=>{for(let i=-20;i<=20;i++){const h=i>10?Math.round(5*Math.sqrt(1-((i-10)/11)**2)):5;for(let a=-h;a<=h;a++){p(U+a,-1,W+i,BXCO);p(U+a,0,W+i,Math.abs(a)>=h-1||i===-20?BXCO:BXWD+9);if(Math.abs(a)===h||i===-20)p(U+a,1,W+i,BXPN+1);if(i>-16&&i<8&&Math.abs(a)<=3){p(U+a,3,W+i,BXCO+1);if(Math.abs(a)===3){p(U+a,1,W+i,BXCO+4);p(U+a,2,W+i,GLASS);p(U+a,4,W+i,BXPN+1)}else if(hash(a,2,i)<.3)p(U+a,4,W+i,BXCO+4)}else if(Math.abs(a)<h-1&&hash(a,3,i)<.25)p(U+a,1,W+i,BXCO+4)}}p.box(U-1,4,W+2,U+1,6,W+5,BXCO);p.box(U-1,5,W+5,U+1,5,W+5,GLASS);p.box(U,7,W+3,U,11,W+3,BXPN+1);p.box(U+1,10,W+3,U+3,11,W+3,RWOOL)};B(-10,40);B(60,-150);
  // 史凱隆塔：160 公尺高，頂上是圓形的觀景層
  const Y=57,u=-262,w=-120;for(let y=0;y<=132;y++){const r=4.6-y*.012;p.disc(u,Y+y,w,r,(a,c)=>a===Math.floor(r)&&Math.abs(c)<2?GOLDL:BXCO+1,r-1.2)}for(let i=0;i<5;i++)p.disc(u,Y+130+i,w,5+i*2,BXCO+1,3+i*2);for(let y=135;y<=145;y++)p.disc(u,Y+y,w,14-(y>142?(y-142)*2:0),(a,c)=>y%4===3?GOLDL:y%4===2?BXCO+1:GLASS,y===135||y===139||y===145?-1:12-(y>142?(y-142)*2:0));p.disc(u,Y+146,w,6,BXCO+1);p.box(u,Y+147,w,u,Y+160,w,BXPN+1);p.disc(u,Y,w,16,BXCO+1);for(let y=1;y<=5;y++)p.disc(u,Y+y,w,14,(a,c)=>y===5?BXCO+1:rcmMod(Math.atan2(c,a)/6.2832*20,1)<.2?BXCO+1:TGLS,12.6);p.disc(u,Y+6,w,14,BXCO+2,4)}
const RCMX=[{k:'_pwe',u:RCMP[0],w:RCMP[1],r:0,nf:1,br:182,lod:2,build:rcmPwest},{k:'_tor',u:0,w:-80,r:0,nf:1,br:280,lod:4,build:p=>rcmCity(rcmOff(p,0,0,80))},{k:'_cll',u:0,w:-572,r:0,nf:1,br:178,lod:2,build:rcmLake},{k:'_nia',u:RCMF[0],w:RCMF[1],r:0,nf:1,br:290,lod:2,build:rcmFallX}];
const rcmExtra=(T,X)=>{for(const m of X){m.T=T;m.done=0;T.all.unshift(m)}T.rcmx=X};
{const f=fvTick;let D=null;fvTick=function(){f();const T=fvT;if(T&&T.rcmx&&T.fvD!==D){D=T.fvD;for(const m of T.rcmx)fvJ.push([-1,()=>fvMark(T,m)]);for(const m of[...T.all].reverse())if(m.build)fvJ.push([-1,()=>{if(!m.done)thmBuild(T,m)}])}}}// 先全部蓋好再取樣，遠景才不會缺一半
const rcmMk=(g,c,...q)=>{g.fillStyle=c;g.beginPath();g.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=2)g.lineTo(q[i],q[i+1]);g.fill()};
const rcmT=thmAdd({k:'canada1',real:1,H:576,n:'真實比例・加拿大',sn:'楓葉旅行護照',d:'553 公尺高的 CN 塔、整座馬蹄瀑布、露易絲湖，全部 1:1',in:'楓葉紅了，遠遠就看到 CN 塔',R:1450,G:RCMG,sp:[30,160,.12,.2],fb:BXCO+4,pad:4,col:rcmCol,trees:rcmTrees,
 marks:[{k:'cn',n:'CN 塔',h:'高 553 公尺，搭升降光柱到觀景層和 447 公尺的高空觀景台',u:0,w:0,r:40,br:46,nf:1,lod:2,a:[0,-40]},{k:'dome',n:'羅渣士中心',h:'CN 塔旁邊的球場，圓頂高 86 公尺，東邊有入口',u:-165,w:0,r:104,br:108,nf:1,lod:4,a:[106,0]},{k:'parl',n:'國會山莊',h:'和平塔高 92 公尺，穿過榮譽廳就是圓形圖書館',u:RCMP[0],w:RCMP[1],r:90,br:114,lod:2,a:[0,70]},{k:'front',n:'芳堤娜城堡飯店',h:'魁北克的岬角上，飯店高 80 公尺，崖高 54 公尺',u:RCMQ[0],w:RCMQ[1],r:90,br:96,nf:1,lod:2,g:RCMG+54,a:[50,0]},{k:'falls',n:'尼加拉馬蹄瀑布',h:'落差 57 公尺，從遊客中心搭光柱到瀑布後面',u:RCMF[0]-175,w:RCMF[1],r:60,br:66,nf:1,lod:2,g:RCMG+57,a:[0,-10]},{k:'louise',n:'露易絲湖',h:'湖寬 500 公尺，這裡只有湖的東段，山也只做到 540 公尺高',u:0,w:-600,r:90,br:94,nf:1,lod:2,a:[0,4]},{k:'totem',n:'圖騰柱公園',h:'西邊的海岸，九根雪松木柱和一座長屋',u:RCMM[0]+60,w:RCMM[1],r:40,br:44,lod:2,a:[0,20]}],
 zone:(u,w)=>w<-585?'班夫・露易絲湖':w>560?'尼加拉':Math.hypot(u,w+60)<310?'多倫多':w>176&&u<310&&u>-570?'安大略湖':u>590&&w>60?'魁北克':u>590&&w<-150?'渥太華':u<-600&&w<-100?'太平洋海岸':'加拿大',
 loot:()=>[[EMERALD,3,8,.6],[GINGOT,2,6,.5],[IINGOT,3,7,.5],[BREAD,2,4,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]],
 onStamp(n,N){if(n===N)achieve('rcmcan')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#88c0e8',0,0,120,72);R('#d8e8f0',0,30,120,20);rcmMk(g,'#8090a0',0,50,22,14,44,50);rcmMk(g,'#f4f8fc',14,27,22,14,31,28);rcmMk(g,'#708090',28,50,48,24,68,50);R('#30a8a8',0,48,70,24);R('#3a7a48',0,46,70,3);R('#b8bcc0',86,16,3,40);R('#b8bcc0',87,2,1,14);R('#e8ecf0',81,20,13,5);rcmMk(g,'#b8bcc0',80,58,87,34,95,58);for(let i=0;i<6;i++)R(i&1?'#c03a30':'#e07828',70+i*9,54+(i%3)*2,8,8);R('#4a8a50',66,60,54,12);R('#e03030',8,60,10,7);R('#fff',11,60,4,7)}});
rcmExtra(rcmT,RCMX);for(const m of rcmT.marks)if(RCMB[m.k])m.build=RCMB[m.k];
ACHV.push(['rcmcan','楓葉國縱貫旅行','在真實比例的加拿大走遍每個地標']);
