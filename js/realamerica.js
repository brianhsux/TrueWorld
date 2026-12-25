'use strict';
/* 真實比例：美國名勝（usa1）與中南美（latin1）。1 格 = 1 公尺，地面 G=12，水面和地面差不多高。實際尺寸／遊戲尺寸：
   自由女神 地面到火炬 93／93，基座加地基 47／47，雕像 46／46　帝國大廈 屋頂 381、天線頂 443／381、443，底層 129×57／129×57
   金門大橋 塔高 227、主跨 1280、邊跨 343、橋面離水 75／全部相同（整座都蓋了）　布魯克林大橋 塔高 84、主跨 486、邊跨 284／84、486、284
   林肯紀念堂 58×36、高 30、柱高 13.4／57×35、31、14，倒映池 618×51／618×51　華盛頓紀念碑 169／169　熨斗大廈 87／87　克萊斯勒大樓 319／319　國會大廈 長 229、圓頂 88／229、88
   地標之間的距離縮短了，建築本身沒有縮小 */
const RAMG=12;
/* ---- 共用的小工具 ---- */
// 一段有粗細的圓柱（手臂、樹幹）
const ramTube=(p,a,b,r0,r1,k)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])*1.5);for(let i=0;i<=n;i++){const t=i/n;gtBall(p,Math.round(a[0]+(b[0]-a[0])*t),Math.round(a[1]+(b[1]-a[1])*t),Math.round(a[2]+(b[2]-a[2])*t),r0+(r1-r0)*t,k)}};
// 一段樓梯：從 (u,y,w) 往 d 方向（0 +u、1 −u、2 +w、3 −w）往上 n 階，左右各寬 h，下面填 f
const ramD=[[1,0],[-1,0],[0,1],[0,-1]],ramFlt=(p,u,y,w,d,n,h,st,f)=>{const[a,c]=ramD[d];for(let i=0;i<n;i++)for(let j=-h;j<=h;j++){const U=u+a*i+c*j,W=w+c*i+a*j;for(let q=1;q<=i;q++)p(U,y+q,W,f);p(U,y+1+i,W,st,d);for(let q=2;q<5;q++)p(U,y+i+q,W,AIR)}};
// 半格一階的螺旋梯，繞著中間一柱往上，一圈升 4 格
const RAMRG=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]],ramSpi=(p,y,n,b,sl)=>{for(let i=0;i<=n;i++){const[a,c]=RAMRG[i&7],Y=y+(i>>1);if(i&1)p(a,Y+1,c,sl);else p(a,Y,c,b);for(let q=1;q<4;q++)p(a,Y+q+(i&1),c,AIR)}};
const ramLerp=(L,s)=>{let i=0;while(i<L.length-2&&s>L[i+1][0])i++;const a=L[i],b=L[i+1],t=clamp((s-a[0])/(b[0]-a[0]),0,1);return a.map((v,j)=>v+(b[j]-v)*t)};
// 一塊平面形狀的外框：回傳 [u,w,沿著牆的座標,朝向 0 南北 1 東西 2 轉角]
function ramEdge(a,b,c,d,ins){const L=[];for(let u=a;u<=b;u++)for(let w=c;w<=d;w++){if(!ins(u,w))continue;const x=!ins(u-1,w)||!ins(u+1,w),z=!ins(u,w-1)||!ins(u,w+1);if(x||z)L.push([u,w,x?w:u,x&&z?2:x?1:0])}return L}
/* ---- 街廓：以帝國大廈為中心，東西向的街道每 79 公尺一條，南北向是大道 ---- */
const RAMC=[0,-150],RAMCR=292,RAMAV=[[-228,10,15],[80,10,15],[237,7,12]],ramMod=(a,n)=>((a%n)+n)%n;
function ramStreet(x,z){// 0 建地、1 人行道、2 馬路；另外回傳分隔線和斑馬線
  const s=ramMod(z-39.5+39.5,79)-39.5,sz=Math.abs(s);let a=1e9,A=null;for(const q of RAMAV){const d=Math.abs(x-q[0]);if(d<a){a=d;A=q}}const av=a<=A[1],st=sz<=5;
  if(av&&st)return ROAD;if(av){if(sz>=7&&sz<=9)return ROADX+1;return a%4===0&&a<A[1]&&ramMod(z,6)<3?ROADL:ROAD}if(st){if(a>=A[1]+2&&a<=A[1]+4)return ROADX;return sz<.6&&ramMod(x,6)<3?ROADL+1:ROAD}
  if(a<=A[2]||sz<=9)return BXCO+1;return 0}
// 地標之間的馬路和步道：[u0,u1,w0,w1,表面]；上金門橋的斜坡另外算
const RAMRD=[[70,90,-609,-442,ROAD],[70,994,-609,-591,ROAD],[-526,-150,222,232,SANDSTONE],[-526,-514,232,463,SANDSTONE],[-306,-294,232,1004,SANDSTONE],[-294,-104,996,1004,BXWD+9],[290,890,-106,-94,SANDSTONE]];
function ramRoad(u,w){for(const[a,b,c,d,k]of RAMRD)if(u>=a&&u<=b&&w>=c&&w<=d)return k===ROAD&&(b-a<30?(Math.abs(u-80)>8):w<-606||w>-594)&&!(Math.abs(u-80)<=8&&w<-590)?BXCO+1:k;return 0}
/* ---- 地形：回傳 [離地面多高, 表面方塊, 種類]（0 草地可以長樹、1 鋪面、2 水、3 山坡） ---- */
function ramAt(u,w){
  if(u>975&&u<995&&w<-590&&w>-863){const t=Math.round(clamp((-606-w)/254,0,1)*150),a=Math.abs(u-985);return[t>>1,a>7?BXCO+1:a%4===0&&a&&ramMod(w,6)<3?ROADL:ROAD,1,t&1?a>7?BXSL+9:BXSL+6:0]}
  const rd=ramRoad(u,w);if(rd)return[0,rd,1];
  if(w<-560){const n=N.b.n2(u/40,w/40),g=Math.abs(w+950),e=sm(930,960,u+n*8)*(1-sm(120,230,g+n*20)),d=Math.hypot(u+1150,(w+950)*.85);let h=Math.max(75*e,162*Math.exp(-((d/200)**2))*(1+n*.12)-3);
    if(u<-930){const k=sm(17,70,g);h=u<-978?75+(h-75)*k:h}if(u>1000&&g<17)h=75;h=Math.round(h);
    if(h<1){const s=-640+16*Math.sin(u/75)+n*10;if(w>s)return w>s+3?[0,GRASS,0]:[0,SAND,1];return[-8,SAND,2]}
    if(Math.abs(u)>978&&g<=14&&h===75)return[75,g<=9?(g%3===0&&g&&ramMod(u,8)<4?ROADL+1:ROAD):BXCO+1,1];const q=hash(u>>1,h,w>>1);return[h,h<4||q<.16?STONE:q<.42?DGRS:GRASS,3]}
  const x=u-RAMC[0],z=w-RAMC[1],r=Math.hypot(x,z);if(r<RAMCR){const k=ramStreet(x,z);return[0,k||BXCO+1,1]}
  // 國家廣場：倒映池和兩排榆樹
  if(u<-330&&u>-1300&&w>-330&&w<30||u<-280&&u>-340&&Math.abs(w+150)<12&&Math.hypot(u,w+150)>=RAMCR){const c=Math.abs(w+150);if(u>-1124&&u<=-1096&&c<=30)return[0,c<12||u<-1110?BXCO+1:SANDSTONE,1];if(u>-1096&&u<-478){if(c<=25)return[-2,BXCO+1,2];if(c<=27)return[0,BXCO+1,1];if(c>30&&c<=36)return[0,SANDSTONE,1]}if(c<=9&&u>=-478)return[0,SANDSTONE,1];return[0,GRASS,3]}
  const n=N.b.n2(u/40,w/40)*10;if(w>236){const isl=Math.hypot(u/112,(w-1000)/165);if(isl<1)return[0,isl>.975?SBRICK:isl>.93?BXCO+1:GRASS,isl>.93?1:0];if(w>700+n&&u>-232+n||Math.abs(u)<262+n*.6&&w>244+Math.abs(n))return[-9,SAND,2]}
  if(Math.abs(u-80)<=15&&w>100&&w<232){const a=Math.abs(u-80);return[0,a<=10?(a%4===0&&a&&a<9&&ramMod(w,6)<3?ROADL:ROAD):BXCO+1,1]}if(w>206&&w<246&&Math.abs(u)<150)return[0,(u+w)&1?BXCO+1:SBRICK,1];
  return[0,GRASS,0]}
function ramCol(u,w,set){const[h,b,,sl]=ramAt(u,w),Y=RAMG+h;set(0,BEDROCK);for(let y=1;y<Y;y++)set(y,y>Y-3&&h>=0&&b===GRASS?DIRT:STONE);set(Y,b);for(let y=Y+1;y<RAMG;y++)set(y,WATER);if(sl)set(Y+1,sl)}
const ramLeaf=(put,u,y,w,r,b)=>{for(let a=-r;a<=r;a++)for(let q=-r;q<=r;q++)for(let c=-r;c<=r;c++)if(a*a+q*q*1.4+c*c<r*r+1.2)put(u+a,y+q,w+c,b)};
function ramTrees(u,w,put){const x=u-RAMC[0],z=w-RAMC[1],G=RAMG;if(Math.hypot(x,z)<RAMCR-3){// 街上的路燈和行道樹：站在人行道的邊緣
    const s=ramMod(z,79)-39.5,S=Math.abs(s);for(const q of RAMAV){const d=Math.abs(x-q[0]);if(d===q[1]+1&&S>14){const k=ramMod(z,26);if(k===4){for(let y=1;y<=5;y++)put(u,G+y,w,LPOST,1);put(u,G+6,w,LHEAD,1)}else if(k===17&&Math.abs(z)>34){for(let y=1;y<=4;y++)put(u,G+y,w,LOG,1);ramLeaf(put,u,G+6,w,2,LEAVES)}}}
    if(S===6.5&&RAMAV.every(q=>Math.abs(x-q[0])>q[2]+4)){const k=ramMod(x,30);if(k===5){for(let y=1;y<=5;y++)put(u,G+y,w,LPOST,1);put(u,G+6,w,LHEAD,1)}}return}
  const c=Math.abs(w+150);if(u>-1092&&u<-480&&(c===40||c===50)&&ramMod(u,10)===0){for(let y=1;y<=6;y++)put(u,G+y,w,LOG,1);ramLeaf(put,u,G+9,w,4,LEAVES);return}
  const q=hash(u,7,w);if(q>.0045)return;const[h,b,t]=ramAt(u,w);if(b!==GRASS||t===3&&h<1||t===3&&q>.0025||thmNear(ramT,u,w,6)||w<-560&&(Math.abs(w+950)<26||Math.abs(u-985)<16)||w>240&&Math.abs(w-480)<24)return;const th=5+(hash(u,3,w)*4|0),Y=G+h;for(let y=1;y<=th;y++)put(u,Y+y,w,LOG,1);if(t===3||q<.001)for(let y=2;y<=th+3;y++){const r=Math.max(0,(th+4-y)*.42);for(let a=-3;a<=3;a++)for(let k=-3;k<=3;k++)if(Math.hypot(a,k)<=r+.2)put(u+a,Y+y,w+k,PINE)}else ramLeaf(put,u,Y+th+1,w,3,LEAVES)}
/* ---- 紐約的一般大樓 ---- */
const RAMW=[BRICK,TERRA+2,TERRA+3,SANDSTONE,MSTEM,BXCO+1,CALCITE,BRICK],RAMAW=[4,9,7,12,3,5];
function ramBld(p,a,c,b,d,h,k,s,nt){const W=RAMW[(s*97|0)%RAMW.length],AW=BXCO+RAMAW[(s*61|0)%6];let x0=a,x1=b,z0=c,z1=d,y0=1;const tiers=k===2?[[.5,4],[.8,4],[1,0]]:[[1,0]];
  for(const[f,ins]of tiers){const y1=Math.round(h*f);const L=ramEdge(x0,x1,z0,z1,(u,w)=>u>=x0&&u<=x1&&w>=z0&&w<=z1);for(let y=y0;y<=y1;y++){const r=y%4;for(const[u,w,t,e]of L){let q=W;if(k===1)q=r===0?BXCO+2:e===2||ramMod(t,5)===0?BXCO+1:hash(u,y>>2,w)<.05?LITW:TGLS;
      else if(y<=4){if(y<4)q=e===2||ramMod(t,7)===0?BXCO+3:hash(t>>2,3,x0)<.4?LITW:TGLS}else if(e!==2&&(r===1||r===2)&&ramMod(t,3)!==0&&y<y1-1)q=k===2?(hash(u,y>>2,w)<.07?LITW:KWARA):ramMod(t,3)===1?(hash(t,y>>2,x0+e)<.09?LITW:KWARA):W;p(u,y,w,q)}}
    if(k!==1)for(const[u,w,,e]of L){p(u,y1,w,BXCO+(W===CALCITE||W===BXCO+1?1:12));if(f===1&&k===0){const U=u+(u===x0?-1:u===x1?1:0),Q=w+(w===z0?-1:w===z1?1:0);p(U,y1,Q,CU3);p(U,y1+1,Q,CU3)}}
    for(let u=x0+1;u<x1;u++)for(let w=z0+1;w<z1;w++)p(u,y1,w,BXCO+2);for(const[u,w]of L)p(u,y1+1,w,k===1?BXCO+2:W);x0+=ins;x1-=ins;z0+=ins;z1-=ins;y0=y1+1;if(x1-x0<8||z1-z0<8)break}
  // 雨遮、屋頂水塔、冷氣
  for(let u=a+1;u<b;u++)for(const w of[c-1,d+1])if(k!==1&&ramMod(u,7)<5&&hash(u/7|0,5,c)<.7)p(u,4,w,ramMod(u,2)?AW:BXCO);
  if(k===0&&!nt&&x1-x0>10){const U=Math.round(x0+4+s*(x1-x0-8)),Q=Math.round((z0+z1)/2);for(const[i,j]of[[-1,-1],[1,-1],[-1,1],[1,1]])p.box(U+i,h+1,Q+j,U+i,h+3,Q+j,BXPN+1);for(let y=4;y<=7;y++)p.disc(U,h+y,Q,2,BXWD+9);p.disc(U,h+8,Q,2,BXWD+8);p(U,h+9,Q,BXWD+8);p.box(U-6,h+1,Q-4,U-4,h+2,Q-3,BXCO+1)}}
const ramCar=(p,u,w,al,c)=>{for(let i=-2;i<=2;i++)for(let j=0;j<=1;j++){const U=al?u+i:u+j,W=al?w+j:w+i;p(U,1,W,Math.abs(i)===2&&i<0?RWOOL:c);if(Math.abs(i)<2)p(U,2,W,i?SGLASS+4:c)}};
// 街廓裡的建築：每個街廓前後兩排，照街道編號切成一塊塊
const RAMBX=[[-270,-244],[-212,64],[96,224],[250,292]];
const RAMEX=[[-66,66,-29,29],[150,211,-188,-128],[36,64,207,267]];// 有名的大樓自己蓋，街廓讓出來
function ramCity(qx,qz){return(p,m)=>{for(let k=-4;k<=4;k++)for(let bi=0;bi<4;bi++)for(let row=0;row<2;row++){const[b0,b1]=RAMBX[bi];let x=b0;while(x<b1-9){const s=hash(x,k*2+row+40,bi),wd=Math.min(b1-x,b1-x<34?b1-x:15+(s*22|0)),x1=x+wd-1,z0=k*79+(row?1:-30),z1=k*79+(row?30:-1),cx=(x+x1)/2,cz=(z0+z1)/2;const X=x;x+=wd;
      if(Math.hypot(Math.max(Math.abs(X),Math.abs(x1)),Math.max(Math.abs(z0),Math.abs(z1)))>RAMCR-2||(cx>0?1:0)!==qx||(cz>0?1:0)!==qz||RAMEX.some(([a,b,c,d])=>x1>=a&&X<=b&&z1>=c&&z0<=d))continue;const e=X-b0<20||b1-x1<20,v=hash(X,k+9,row+3),h=Math.round((e?34:18)+v*v*(e?104:62))&~3;
      const P0=ramOff(p,RAMC[0]-m.u,RAMC[1]-m.w);ramBld(P0,X,z0,x1,z1,h,h>70?(v>.8?1:2):v<.12?1:0,s)}}
    const P0=ramOff(p,RAMC[0]-m.u,RAMC[1]-m.w);for(let i=-270;i<270;i+=17)for(const[a]of RAMAV)for(const o of[-6,2,6]){const v=hash(i,a+400,o+9);if(v<.3&&(a>0?1:0)===qx&&(i>0?1:0)===qz&&Math.hypot(a,i)<RAMCR-14&&Math.abs(ramMod(i,79)-39.5)>13)ramCar(P0,a+o,i,0,v<.16?BXCO+6:BXCO+[0,3,9,4][(v*999|0)%4])}}}
// 平移過的 p
function ramOff(p,U,W){const q=(u,y,w,b,me)=>p(u+U,y,w+W,b,me);q.box=(a,b,c,d,e,f,k)=>p.box(a+U,b,c+W,d+U,e,f+W,k);q.disc=(u,y,w,r,k,ri)=>p.disc(u+U,y,w+W,r,k,ri);return q}
/* ---- 自由女神像：y=0 地面、8 星形堡壘頂、20 地基頂、47 基座頂、93 火焰頂。面向南方的海 ---- */
const RAMSB=[[0,6.4,5.8],[3,5.9,5.3],[9,5.4,4.8],[14,5.4,4.7],[18,5.2,4.4],[21,5.3,4],[23,5.5,3.6],[24.5,5,3.2],[25.5,3.6,2.7],[26.5,2.3,2.3],[29,2.3,2.3]];
const RAMB={
 liberty(p){const S=SANDSTONE,C=COPG,D=CU3,E=PRISM,X=BXCO+2;
  // 十一角星形的伍德堡
  for(let u=-54;u<=54;u++)for(let w=-54;w<=54;w++){const d=Math.hypot(u,w),t=Math.abs(ramMod(Math.atan2(u,w)/Math.PI/2*11+.5,1)-.5)*2,R=52-15*t;if(d>R){if(d<R+5&&w>-60)p(u,0,w,BXCO+1);continue}const e=d>R-2;for(let y=0;y<8;y++)p(u,y,w,e?(y===7?BXCO+1:SBRICK):STONE);p(u,8,w,e||d<21||Math.abs(u)<3||Math.abs(w)<3?BXCO+1:GRASS);if(d>R-1)p(u,9,w,SBRICK)}
  // 南面的大門、通道和大廳，兩側有樓梯上堡壘頂
  p.box(-4,0,34,4,0,62,BXCO+1);p.box(-2,1,8,2,4,54,AIR);for(let w=12;w<52;w+=8)p(0,5,w,GLOW);p.box(-3,1,51,3,6,53,SBRICK);p.box(-2,1,50,2,4,54,AIR);p.box(8,1,34,12,7,50,SBRICK);p.box(8,8,34,12,8,50,BXCO+1);for(const u of[7,13])p.box(u,9,38,u,9,50,BXWA+1);p.box(8,9,32,12,12,52,AIR);ramFlt(p,10,0,58,3,8,2,BXST+1,SBRICK);
  p.box(-9,1,-9,9,6,9,AIR);for(let u=-9;u<=9;u++)for(let w=-9;w<=9;w++)p(u,0,w,(u+w)&1?BXCO+1:CALCITE);for(const u of[-6,6])for(const w of[-6,6]){p.box(u,1,w,u,6,w,S);p(u-Math.sign(u)*2,7,w,GLOW)}
  // 大廳裡展示的舊火炬
  p.box(-7,1,-1,-6,1,1,BXCO+3);p(-6,2,0,D);gtBall(p,-6,4,0,1.3,GOLDL);p.chest(7,1,0,0,0);
  // 地基：往內收的混凝土台
  for(let y=9;y<=20;y++){const h=Math.round(15-(y-9)*.36);for(let u=-h;u<=h;u++)for(let w=-h;w<=h;w++)if(Math.max(Math.abs(u),Math.abs(w))>=h-2||y===20)p(u,y,w,y===20||y===9?BXCO+1:SBRICK)}for(const s of[-11,11])for(let k=-11;k<=11;k++){p(s,21,k,BXPN+1);p(k,21,s,BXPN+1)}
  // 基座：粗石、涼廊、盾牌、挑出的瞭望台
  for(let y=20;y<=46;y++){const h=y<23?10:y>43?7+(y-43>>1)+(y>44?1:0):Math.round(9.4-(y-23)*.13);for(let k=-h;k<=h;k++)for(const s of[-1,1])for(const ax of[0,1]){let b=y>43?(y===44&&k&1?BXCO+1:S):y%3===0?CSAND:S,q=h;b=b===CSAND?(k+y&1?S:BXCO+1):b;const a=Math.abs(k);if(y>=33&&y<=40&&a<=5){if(a===2||a===5){p(ax?k:s*h,y,ax?s*h:k,S)}q=h-2;b=a===2||a===5?S:y<37?BXCO+3:S}else if(y===42&&a<=6)b=k%3===0?BXCO+2:S;else if(y>=24&&y<=30&&a<=1)b=y>29?S:BXCO+3;p(ax?k:s*q,y,ax?s*q:k,b);if(q<h){p(ax?k:s*h,32,ax?s*h:k,S);p(ax?k:s*(h-1),32,ax?s*(h-1):k,S);p(ax?k:s*(h-1),41,ax?s*(h-1):k,S)}else if(y>40)p(ax?k:s*(h-1),y,ax?s*(h-1):k,S)}}
  p.box(-9,47,-9,9,47,9,S);for(let k=-9;k<=9;k++)for(const s of[-9,9]){p(k,48,s,k%3?BXWA+3:S);p(s,48,k,k%3?BXWA+3:S)}
  // 雕像：銅皮是空心的，衣褶用深淺兩種銅綠
  const Y0=47;for(let s=0;s<=29;s++){const[,ra,rb]=ramLerp(RAMSB,s),[,na,nb]=ramLerp(RAMSB,s+1);for(let a=-7;a<=7;a++)for(let c=-7;c<=7;c++){const th=Math.atan2(c,a),wv=Math.cos(th*9+Math.sin(s*.16)*1.4),f=1+(s<25?.075*wv*(1-s/40):0);if(Math.hypot(a/(ra*f),c/(rb*f))>1)continue;if(Math.hypot(a/(na*f),c/(nb*f))<1-1.35/na)continue;
     const sash=c>-1&&s>9&&s<25&&ramMod(s-a*.9,5)<1,hem=c>0&&Math.abs(s-(12-a*.55))<.7;p(a,Y0+1+s,c,s>=27?C:hem||sash?E:s<24&&wv<-.6?E:s<24&&wv<0?D:C)}}
  // 左手和法典板、右手高舉火炬
  ramTube(p,[4,72,0],[6,66,0],2.1,1.9,C);ramTube(p,[6,66,0],[6,63,4],1.7,1.3,C);for(let y=61;y<=68;y++)for(let u=4;u<=8;u++){const w=6-Math.round((y-61)*.35);p(u,y,w,(y===65||y===63)&&u>4&&u<8?D:C);p(u,y,w-1,C)}p.box(3,62,5,4,63,6,C);
  ramTube(p,[-4,71,0],[-5.6,76,0],2.5,2.1,(a,b,c)=>(b+c)%3===0?D:C);ramTube(p,[-5.6,76,0],[-7,84,1],1.6,1.2,C);gtBall(p,-7,85,1,1.4,C);p.box(-7,85,1,-7,88,1,D);p.disc(-7,87,1,1,D);p.disc(-7,88,1,2,C);p.disc(-7,89,1,2,BXPN+1,1.3);p.disc(-7,89,1,1,C);for(const[y,r]of[[90,1.2],[91,1.2],[92,.8],[93,.3]])p.disc(-7,y,1,r,GOLDL);p(-7,90,1,GLOW);
  // 頭：臉朝南，頭髮往後梳
  for(let y=74;y<=78;y++)for(let a=-3;a<=3;a++)for(let c=-4;c<=3;c++){const A=Math.abs(a),hair=y>75&&(A===3&&c>=-2&&c<=1||c<=-3&&A<=2),face=A<=2&&c>=-2&&c<=3&&!(A===2&&c===3&&y<76)&&!(A===2&&c===2&&y<75);if(!hair&&!face)continue;if(A<=1&&Math.abs(c)<=1)continue;p(a,y,c,hair?((y+c)&1?D:E):c>=2&&y===77&&A===1?X:c===3&&y===75&&A<=1?E:C)}
  p(0,76,4,C);p(0,77,3,C);
  // 王冠：二十五扇窗、七道光芒
  p.disc(0,78,0,3.2,C);p.disc(0,79,0,3.4,D,2.4);p.disc(0,80,0,3.4,(a,c)=>(a+c)&1&&c>=-2?GLASS:C,2.4);p.disc(0,81,0,3.7,C,2.4);p.disc(0,82,0,2.7,(a,c)=>(a+c)&1?D:C);p.disc(0,83,0,1.4,C);p(2,81,-1,GLOW);p(-2,81,-1,GLOW);for(const[a,c]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]])p(a,82,c,GLOW);
  for(let i=-3;i<=3;i++){const t=i*.42;for(let r=3.6;r<=7.4;r+=.45)p(Math.round(Math.sin(t)*r),80+Math.round(Math.cos(t)*r),1,C)}
  // 內部：中間是升降光柱，外圈是真的可以爬的螺旋梯
  for(let y=48;y<=77;y++)for(const[a,c]of RAMRG)p(a,y,c,AIR);p.box(-1,79,-1,1,81,1,AIR);ramSpi(p,47,62,CU2,BXSL);p(1,78,-1,C);p(1,78,0,C);for(let y=21;y<47;y+=1)for(const[a,c]of RAMRG)p(a*1,y,c*1,AIR);p.box(-2,7,-2,2,47,2,BXCO+2);p.box(-1,47,-1,1,47,1,CU2);for(const[a,c]of[[1,0],[1,1],[0,1]])p(a,47,c,CU2);p.box(0,1,0,0,79,0,GLIFT);p.disc(0,47,0,8,BXCO+1,1.6);
  p.box(-1,48,-8,1,49,-2,AIR);p.box(-1,48,-6,1,50,-3,AIR);p(-2,50,-4,GLOW);p.chest(2,79,-1,0,2);p.chest(8,48,-8,0,1);for(let y=52;y<76;y+=6)p(2,y,2,SEALAN)},
 /* ---- 帝國大廈：東面是第五大道，屋頂 381、天線頂 443 ---- */
 esb(p){const K=CALCITE,F=3.72,T=[[1,20,-64,64,28],[21,77,-52,46,24],[78,92,-43,38,22],[93,110,-35,33,21],[111,268,-28,28,20],[269,302,-27,27,18],[303,319,-23,23,16]];
  p.box(-64,0,-28,64,0,28,BXCO+2);T.forEach(([y0,y1,a,b,h],i)=>{const big=i>3?2:0,mid=(a+b)/2,L=ramEdge(a,b,-h,h,(u,w)=>u>=a&&u<=b&&Math.abs(w)<=h-(big&&Math.abs(u-mid)<=9?2:0)&&!(i&&Math.abs(w)<=6&&(u<a+1||u>b-1)));
   for(let y=y0;y<=y1;y++){const f=Math.floor(y/F),r=Math.floor(y-f*F),top=y>y1-3;for(const[u,w,t,e]of L){let q=K;const c=e===1?Math.abs(w):Math.abs(u-mid),end=e===1?h:(b-a)/2;if(e!==2&&c<end-1&&!top){if(!i&&y<=5)q=y===5?K:ramMod(t,8)===0?BXCO+3:hash(t>>3,9,w)<.12?LITW:TGLS;else if(ramMod(t,3))q=r===1||r===2?(hash(u*3+t,f,w)<.06?LITW:KWARA):BXCO+1;else if(!i&&ramMod(t,6)===0&&y>18)q=BXCO+1}else if(top&&e!==2&&y===y1-1&&ramMod(t,3))q=BXCO+1;p(u,y,w,q)}}
   const N=T[i+1];for(let u=a;u<=b;u++)for(let w=-h;w<=h;w++)if(!N||u<=N[2]+1||u>=N[3]-1||Math.abs(w)>=N[4]-3)p(u,y1,w,BXCO+1);for(const[u,w]of L)p(u,y1+1,w,BXWA+3)});
  // 第五大道的入口和裝飾藝術大廳
  p.box(63,1,-8,65,17,8,K);for(const w of[-7,-6,6,7])p.box(66,1,w,66,16,w,K);p.box(64,17,-8,66,18,8,K);p.box(65,14,-5,66,15,5,GOLDL);for(let w=-4;w<=4;w++)p.box(65,6,w,65,13,w,w%2?LITW:IRONBLK);p.box(63,1,-4,66,4,4,AIR);for(const w of[-4,-1,1,4])p.box(65,1,w,65,4,w,GOLDL);p.box(65,5,-5,67,5,5,IRONBLK);
  for(let u=14;u<=62;u++)for(let w=-7;w<=7;w++){p(u,0,w,Math.abs(w)===6?BXCO+3:(u%8===0||w===0)?TERRA+2:BXWD+1);for(let y=1;y<=13;y++)if(Math.abs(w)===7)p(u,y,w,y===13?GOLDL:u%6===0?TERRA+2:y===5?GOLDL:TERRA+1);else p(u,y,w,AIR);p(u,14,w,u%8===4&&Math.abs(w)===3?GLOW:(u*3+w*5)%7===0?GOLDL:(u+w)%5===0?IRONBLK:SANDSTONE)}
  p.box(63,1,-4,64,4,4,AIR);for(let y=1;y<=13;y++)for(let w=-4;w<=4;w++){const n=y<6?2:y<9?1:y<12?0:-1;p(15,y,w,Math.abs(w)<=n?IRONBLK:Math.floor(Math.atan2(w,y-5)*3+20)%2?GOLDL:TERRA+2)}p.box(10,0,-7,14,0,7,BXCO+3);p.box(10,1,-7,14,5,7,AIR);p.box(9,1,-7,9,6,7,TERRA+2);p.box(10,6,-7,14,6,7,GOLDL);for(const w of[-8,8])p.box(9,1,w,14,6,w,TERRA+2);p(14,6,4,GLOW);p(14,6,-4,GLOW);p.chest(60,1,5,4,0);p(58,1,-5,BOOKSH);
  p.box(11,7,-1,13,319,1,BXCO+2);
  // 八十六樓觀景台
  p.box(-23,320,-16,23,320,16,BXCO+1);for(const[u,w]of ramEdge(-23,23,-16,16,(u,w)=>Math.abs(u)<=23&&Math.abs(w)<=16)){p(u,321,w,K);p(u,322,w,BXPN+1);p(u,323,w,BXPN+1)}p.room(-16,321,-10,16,325,10,(u,y,w)=>y===325||(Math.abs(u)===16?w:u)%4===0?K:GLASS);p.box(-16,326,-10,16,326,10,BXCO+1);for(const s of[-1,1]){p.box(-1,321,s*10,1,323,s*10,AIR);p.box(s*16,321,-1,s*16,323,1,AIR)}for(const u of[-8,8])p(u,325,0,GLOW);p.box(-8,325,-4,-6,325,4,BXCO+1);
  p.box(12,1,0,12,321,0,GLIFT);p.chest(-14,321,-8,1,1);
  // 飛船繫留塔：四片翼、玻璃長窗，頂端是一〇二樓
  p.box(-13,327,-8,13,330,8,K);p.box(-12,327,-7,12,329,7,AIR);for(let y=327;y<=373;y++){p.disc(0,y,0,5,(a,c)=>{const m=Math.min(Math.abs(a),Math.abs(c));return m<=1?(y%4===0?IRONBLK:TGLS):IRONBLK},3.9);const q=y<342?8:y<352?7:y<364?6:0;if(q)for(const s of[-1,1]){for(const t of[-2,2]){p.box(Math.min(s*5,s*q),y,t,Math.max(s*5,s*q),y,t,K);p.box(t,y,Math.min(s*5,s*q),t,y,Math.max(s*5,s*q),K)}for(let t=-1;t<=1;t++){p(s*(q-1),y,t,y%4?TGLS:IRONBLK);p(t,y,s*(q-1),y%4?TGLS:IRONBLK)}}}
  p.disc(0,373,0,6,IRONBLK);p.disc(0,374,0,5,IRONBLK,4);for(const y of[375,376])p.disc(0,y,0,5,(a,c)=>(a+c)%4===0?IRONBLK:GLASS,4);p.disc(0,377,0,6,IRONBLK);for(let i=0;i<4;i++)p.disc(0,378+i,0,4.6-i*.8,i===1?LITW:IRONBLK);p(3,377,0,GLOW);p.box(0,321,0,0,374,0,GLIFT);p.chest(3,374,2,0,2);
  for(let y=382;y<=442;y++){const r=y<392?2:y<414?1:0;p.disc(0,y,0,r,r?(y%4===0?BXCO+1:BXCO+2):BXCO+2);if(y%8===0)p.disc(0,y,0,r+1,BXPN+1)}p(0,443,0,GLOW)},
 /* ---- 林肯紀念堂：正面朝東，看著倒映池 ---- */
 lincoln(p){const K=CALCITE,W=BXCO,ST=BXST+10;
  p.box(-32,0,-43,40,0,43,BXCO+1);for(const[u,w]of ramEdge(-28,28,-39,39,(u,w)=>Math.abs(u)<=28&&Math.abs(w)<=39)){p.box(u,1,w,u,3,w,BXCO+1);p(u,4,w,K)}for(let u=-27;u<=27;u++)for(let w=-38;w<=38;w++)p(u,4,w,Math.abs(u)<20&&Math.abs(w)<31?K:GRASS);p.box(18,4,-20,28,4,20,BXCO+1);p.box(24,4,-38,27,4,38,BXCO+1);
  p.box(25,1,-20,28,4,20,BXCO+1);ramFlt(p,32,0,0,1,4,19,ST,BXCO+1);for(const w of[-21,21]){p.box(28,1,w-1,33,5,w+1,K);p.box(30,6,w,31,6,w,W);p(30,7,w,BRZ1)}
  // 台基三階、柱子、柱頂的橫梁
  for(let i=0;i<3;i++){const a=20-i,b=31-i;for(let u=-a;u<=a;u++)for(let w=-b;w<=b;w++)if(i===2||Math.abs(u)>=a-1||Math.abs(w)>=b-1)p(u,5+i,w,i===2&&(u+w)%6===0?BXCO+1:W)}ramFlt(p,22,4,0,1,3,9,ST,W);
  const col=(u,w)=>{for(let y=8;y<=20;y++){p(u,y,w,W);for(const[a,c]of ramD)p(u+a,y,w+c,y%2?W:K)}p.box(u-1,21,w-1,u+1,21,w+1,W)};for(let i=0;i<12;i++){const w=Math.round(-27+i*54/11);col(16,w);col(-16,w)}for(let i=1;i<7;i++){const u=Math.round(-16+i*32/7);col(u,27);col(u,-27)}
  for(let y=22;y<=25;y++){const a=y===25?19:18,b=a+11;for(let u=-a;u<=a;u++)for(let w=-b;w<=b;w++){if(Math.abs(u)<12&&Math.abs(w)<23)continue;const e=Math.abs(u)===a||Math.abs(w)===b,t=Math.abs(u)===a?w:u;if(y===22||y===25||e||Math.abs(u)>a-3||Math.abs(w)>b-3)p(u,y,w,y===24&&e&&ramMod(t,4)===0?BXCO+1:y===23&&e&&ramMod(t,3)?K:W)}}
  // 牆身和上面退縮的頂樓
  for(const[u,w,t,e]of ramEdge(-13,13,-24,24,(u,w)=>Math.abs(u)<=13&&Math.abs(w)<=24))for(let y=8;y<=31;y++)p(u,y,w,y===31||y===26?W:y===29&&ramMod(t,5)<2?BXCO+1:y>26?W:hash(t>>1,y>>1,e)<.3?W:K);for(let u=-12;u<=12;u++)for(let w=-23;w<=23;w++){p(u,30,w,BXCO+1);p(u,26,w,Math.abs(w)%4===0||u%4===0?BXCO+12:Math.abs(w)<11&&(u&3)===2&&(w&3)===2?SEALAN:BXCO)}
  for(let w=-24;w<=24;w+=8)for(const u of[-15,15])p(u,22,w,SEALAN);p.box(33,0,-10,56,0,10,BXCO+1);p.box(12,8,-6,14,20,6,AIR);for(const w of[-7,7])p.box(14,8,w,14,21,w,W);
  for(const w of[-10,10]){for(const u of[-9,-3,3,9]){p.box(u,8,w,u,22,w,W);p.box(u-1,8,w-1,u+1,8,w+1,W);p.box(u-1,22,w-1,u+1,22,w+1,W)}p.box(-12,23,w-1,12,25,w+1,W)}
  // 南北兩面牆的刻文（就職演說和蓋茲堡演說）與壁畫
  for(const s of[-1,1])for(let u=-9;u<=9;u++)for(let y=10;y<=22;y++){let b=K;if(y>=19)b=[SANDSTONE,BXWD+1,TERRA+1,CU3,SANDSTONE,BXCO+12][hash(u>>1,y>>1,s+3)*6|0];else if(y<18&&y%2===0&&Math.abs(u)!==0&&hash(u,y,s+5)<.8)b=BXCO+1;p(u,y,s*23,b)}for(const w of[-17,17])for(const u of[-6,6])p(u,26,w,SEALAN);
  // 林肯坐像：台座 3 公尺多，像高將近 6 公尺
  p.box(-12,8,-5,-12,19,5,BXCO+1);p.box(-11,8,-3,-5,8,3,BXCO+1);p.box(-11,9,-2,-6,10,2,W);p.box(-11,11,-2,-8,12,2,W);p.box(-11,13,-2,-11,14,2,W);for(const s of[-2,2]){p.box(-10,13,s,-7,13,s,W);p.box(-7,11,s,-7,12,s,K)}
  p.box(-10,13,-1,-9,15,1,W);p(-9,15,0,K);p(-9,14,0,K);for(const s of[-1,1]){p.box(-8,13,s,-7,13,s,W);p.box(-6,11,s,-6,13,s,W);p(-5,11,s,W);p(-10,15,s*2,W);p(-9,14,s*2,W);p(-8,14,s*2,W)}p(-9,16,0,W);p(-9,17,0,W);p(-10,17,0,BXCO+1);p(-10,16,0,BXCO+1);for(const w of[-4,4])p(-11,9,w,SEALAN);
  p.chest(8,8,-20,5,1);p.chest(-9,8,20,4,1)},
 /* ---- 華盛頓紀念碑：底寬 16.8、高 169，46 公尺處石材顏色變了 ---- */
 wash(p){p.disc(0,0,0,46,(a,c)=>{const d=Math.hypot(a,c);return d<14||Math.abs(d-38)<4||Math.abs(a)<4||Math.abs(c)<4?BXCO+1:GRASS});for(let y=1;y<=169;y++){const h=y<=152?Math.round(8.4-3.2*y/152):Math.round(5.2*(1-(y-152)/17.5));for(let k=-h;k<=h;k++)for(const s of[-h,h]){const b=y<46?CALCITE:y>152?BXCO:hash(k,y>>1,s)<.12?CALCITE:BXCO;p(k,y,s,b);p(s,y,k,b);if(y>152&&h>0){const q=s>0?s-1:s+1;p(k,y,q,b);p(q,y,k,b)}}}
  p.disc(0,151,0,5,BXCO+1);p.box(-5,151,-5,5,151,5,BXCO+1);for(const s of[-5,5])for(const t of[-2,2]){for(const y of[152,153]){p(t,y,s,GLASS);p(s,y,t,GLASS);p(t,y,s-Math.sign(s),AIR);p(s-Math.sign(s),y,t,AIR)}}p.box(-7,0,-7,7,0,7,TERRA+1);p.box(7,1,-1,9,3,1,AIR);p.box(9,4,-1,9,4,1,BXCO+1);p.box(0,1,0,0,151,0,GLIFT);p.chest(-3,152,0,0,2);p(3,155,0,GLOW);for(const y of[4])for(const s of[-6,6])p(s,y,0,GLOW);
  for(let i=0;i<50;i++){const a=i/50*6.2832,u=Math.round(Math.cos(a)*42),w=Math.round(Math.sin(a)*42);if(Math.abs(w)<3||Math.abs(u)<3)continue;p.box(u,1,w,u,8,w,BXPN+1);p(u+1,8,w,BWOOL);p(u+2,8,w,RWOOL);p(u+3,8,w,RWOOL);p(u+1,7,w,WOOL);p(u+2,7,w,WOOL);p(u+3,7,w,WOOL)}},
 /* ---- 克萊斯勒大樓：高 319，底 61 見方；不鏽鋼的七層拱形塔冠，61 樓四角有鷹頭 ---- */
 chry(p){const T=[[1,62,30],[63,92,23],[93,205,16],[206,238,14]],W=CALCITE,I=IRONBLK;p.box(-30,0,-30,30,0,30,BXCO+2);T.forEach(([y0,y1,h],i)=>{const L=ramEdge(-h,h,-h,h,(u,w)=>Math.abs(u)<=h&&Math.abs(w)<=h&&!(i>1&&Math.abs(u)===h&&Math.abs(w)===h));for(let y=y0;y<=y1;y++){const f=Math.floor(y/3.7),q=Math.floor(y-f*3.7);for(const[u,w,t,e]of L){const a=Math.abs(t);let b=W;if(e!==2&&y<y1-1){if(!i&&y<6)b=a<4?AIR:t%6===0?BXCO+3:TGLS;else if(q===1||q===2){if(i>1&&a<9?t%3!==0:t%3!==0)b=hash(u*3+w,f,t)<.06?LITW:KWARA}else if(i>1&&a<9&&t%3)b=BXCO+2;else if(t%3)b=BXCO+1}if(y===y1||i===2&&(y===202||y===199))b=i===2?BXCO+2:BXCO+1;if(b)p(u,y,w,b)}}for(let u=-h;u<=h;u++)for(let w=-h;w<=h;w++)if(i>2||Math.max(Math.abs(u),Math.abs(w))>=T[i+1][2]-1)p(u,y1,w,BXCO+1);for(const[u,w]of L)p(u,y1+1,w,i<3?BXWA+3:I)});
  for(const s of[-1,1])for(const t of[-1,1]){for(let k=0;k<5;k++)p(s*(16+k*.7),204+(k>1?1:0),t*(16+k*.7),I);p(s*20,205,t*20,I);p(s*16,203,t*16,I)}for(const s of[-1,1])for(const t of[-1,1])for(const h of[30])p.box(s*h-1,64,t*h-1,s*h+1,66,t*h+1,I);
  for(let y=239;y<=284;y++){const h=Math.round(14*Math.pow(1-(y-238)/48,.72));for(let k=-h;k<=h;k++)for(const s of[-h,h]){const v=y-238+k*k*.2,b=Math.floor(v/6.2),e=v-b*6.2,q=e<1.3?BXCO+2:e<4.6&&e>1.6&&Math.abs(k)<h-1&&ramMod(k+b,3)===0?LITW:I;p(k,y,s,q);p(s,y,k,q);if(h>1){const g=s>0?s-1:s+1;p(k,y,g,I);p(g,y,k,I)}}}for(let y=285;y<=318;y++){const h=y<292?1:0;p.box(-h,y,-h,h,y,h,I)}p(0,319,0,GLOW);
  // 大廳：紅色摩洛哥大理石、天花板壁畫；六十一樓的觀景平台
  for(let u=-30;u<=30;u++)for(let w=-30;w<=30;w++){const a=Math.abs(u),c=Math.abs(w);if(a+c>34||Math.max(a,c)>29)continue;p(u,0,w,(u+w)%4===0?BXWD+1:SANDSTONE);p(u,9,w,Math.hypot(u,w)<9?GOLDL:(u*w)%5===0?GLOW:BXWD+9);if(a+c>=33)for(let y=1;y<9;y++)p(u,y,w,y%4===0?GOLDL:TERRA+2)}p.box(-2,1,-2,2,8,2,TERRA+2);p.box(-1,1,-1,1,8,1,AIR);p.box(-1,1,2,1,3,2,AIR);p.box(-1,9,-1,1,205,1,BXCO+2);p.box(-15,205,-15,15,205,15,BXCO+1);p.box(0,1,0,0,206,0,GLIFT);for(let y=206;y<210;y++)p.box(-13,y,-13,13,y,13,AIR);for(const s of[-1,1]){p.box(s*14,206,-1,s*14,208,1,AIR);p.box(-1,206,s*14,1,208,s*14,AIR)}p(5,209,5,GLOW);p.chest(6,206,6,0,2);p.chest(5,1,8,0,0)},
 /* ---- 熨斗大廈：高 87，三角形，尖端朝北，最窄只有 2 公尺 ---- */
 flat(p){const ins=(u,w)=>w>=-30&&w<=29&&u<=13&&u>=11-(w+30)*.4,L=ramEdge(-13,13,-30,29,ins);for(let u=-14;u<=14;u++)for(let w=-31;w<=30;w++)if(ins(u,w)){p(u,0,w,(u+w)&1?CALCITE:BXCO+3);p(u,7,w,BXWD+1);p(u,86,w,BXCO+2)}for(let y=1;y<=87;y++){const f=Math.floor(y/3.9),q=Math.floor(y-f*3.9);for(const[u,w,t,e]of L){const k=w;let b=y<16?CALCITE:SANDSTONE;if(y<84&&w>-29){if(y<6)b=ramMod(k,5)===0?CALCITE:TGLS;else if((q===1||q===2)&&ramMod(e===0?u:k,3)!==0)b=hash(u*7,f,w)<.08?LITW:KWARA;else if(q===3&&ramMod(k,3)===1)b=CALCITE;else if(y===15||y===72)b=BXCO}p(u,y,w,b)}}
  for(const[u,w]of ramEdge(-15,15,-32,31,(u,w)=>w>=-32&&w<=31&&u<=15&&u>=8.5-(w+30)*.4))for(const y of[83,84])p(u,y,w,y===84||(u+w)&1?CALCITE:AIR);p.box(13,1,8,13,3,10,AIR);p.box(4,1,20,4,86,22,TERRA+2);p.box(6,1,20,6,86,22,TERRA+2);p.box(5,1,20,5,86,20,TERRA+2);p.box(5,1,22,5,86,22,TERRA+2);p.box(5,1,21,5,86,21,GLIFT);p.box(6,1,21,6,3,21,AIR);p.box(6,87,21,6,88,21,AIR);p(8,6,10,GLOW);p(5,6,24,GLOW);p.chest(9,87,24,0,1);p.chest(0,1,26,4,0)},
 /* ---- 美國國會大廈：長 229、寬 107（連階梯）、圓頂 88 公尺；正面朝西 ---- */
 cap(p){const W=BXCO,K=CALCITE,G=BXCO+1,ST=BXST+10;for(let u=-62;u<=50;u++)for(let w=-122;w<=122;w++)if(Math.abs(w)<118||u>-40)p(u,0,w,u<-44||Math.abs(w)>116?G:SANDSTONE);
  // 一棟有壁柱和三角楣的側翼：中心 (U,Wc)，半寬 a、b，高 h
  const wing=(U,Wc,a,b,h)=>{for(const[u,w,t,e]of ramEdge(U-a,U+a,Wc-b,Wc+b,(u,w)=>Math.abs(u-U)<=a&&Math.abs(w-Wc)<=b))for(let y=1;y<=h;y++){const c=e===1?w-Wc:u-U,m=ramMod(c,4);p(u,y,w,y===h||y===h-3||y===6?W:y<6?(y%2?K:G):e!==2&&m===2&&(y>8&&y<13||y>15&&y<18)?KWARA:m===0?W:K)}for(let u=U-a;u<=U+a;u++)for(let w=Wc-b;w<=Wc+b;w++){p(u,h,w,G);p(u,6,w,(u+w)&1?CALCITE:SANDSTONE)}for(const[u,w]of ramEdge(U-a,U+a,Wc-b,Wc+b,(u,w)=>Math.abs(u-U)<=a&&Math.abs(w-Wc)<=b))p(u,h+1,w,BXWA+1)};
  wing(4,0,26,40,22);for(const s of[-1,1]){wing(0,s*48,14,10,19);wing(2,s*86,34,28,22)}
  // 門廊：兩排柱子和三角楣
  const por=(U,Wc,b,h)=>{for(let w=Wc-b;w<=Wc+b;w++){for(let k=0;k<=6;k++){p(U-k,6,w,W);for(let y=1;y<6;y++)if(k===6||Math.abs(w-Wc)===b)p(U-k,y,w,K);p(U-k,h-2,w,W);p(U-k,h-1,w,k===6&&ramMod(w,2)?G:W)}const t=Math.floor((b-Math.abs(w-Wc))*.42);for(let y=0;y<=t;y++)for(let k=0;k<=6;k++)if(k===6||y===t)p(U-k,h+y,w,k===6&&y<t&&hash(w,y,U)<.4?G:W)}for(let w=Wc-b;w<=Wc+b;w+=4)for(const k of[1,5]){p.box(U-k,7,w,U-k,h-3,w,W);for(const[a,c]of ramD)p.box(U-k+a,7,w+c,U-k+a,h-3,w+c,K);p.box(U-k-1,7,w-1,U-k+1,7,w+1,W)}};
  por(-23,0,20,22);for(const s of[-86,86])por(-33,s,18,22);for(const[U,w,b]of[[-35,0,14],[-45,-86,12],[-45,86,12]])ramFlt(p,U,0,w,0,6,b,ST,K);
  // 圓頂：方形台、兩層柱廊、肋條圓頂、燈籠塔和自由雕像
  const B=22;for(let y=B;y<=30;y++)p.disc(4,y,0,21,(a,c)=>Math.hypot(a,c)>18.6||y===30||y===B?(y===30?W:G):AIR,y===B||y===30?13:18);const ring=(y0,y1,r,n,win)=>{for(let y=y0;y<=y1;y++)p.disc(4,y,0,r,(a,c)=>{const t=Math.floor(Math.atan2(c,a)/6.2832*n*3+n*3)%3;return y===y1||y===y0?W:t===0?W:win(y)?KWARA:K},r-1.4)};
  ring(31,44,15,24,y=>y>33&&y<41);for(let i=0;i<36;i++){const a=i/36*6.2832;p.box(Math.round(4+Math.cos(a)*18.6),31,Math.round(Math.sin(a)*18.6),Math.round(4+Math.cos(a)*18.6),42,Math.round(Math.sin(a)*18.6),W)}for(const y of[43,44])p.disc(4,y,0,19.6,W,14);p.disc(4,45,0,19.6,BXWA+1,18.6);ring(45,53,15,24,y=>y>47&&y<51);p.disc(4,54,0,16,W,12);
  for(let y=55;y<=72;y++){const r=15*Math.sqrt(Math.max(0,1-((y-55)/20.5)**2)),r1=15*Math.sqrt(Math.max(0,1-((y-54)/20.5)**2));p.disc(4,y,0,r,(a,c)=>{const t=ramMod(Math.atan2(c,a)/6.2832*24,1);return t<.34?W:(y===59||y===64)&&t>.55&&t<.8?KWARA:K},Math.min(r-1.5,r1-1.2))}p.disc(4,72,0,6,W);for(let y=73;y<=79;y++)p.disc(4,y,0,3,(a,c)=>Math.hypot(a,c)<1.8?LITW:(a+c)&1?W:GLASS,y===73?-1:1.2);p.disc(4,80,0,4,W);p.disc(4,81,0,2.4,W);p.disc(4,82,0,1.2,W);p.box(4,83,0,4,87,0,CU2);p(4,86,1,CU2);p(4,86,-1,CU2);p(4,88,0,CU2);
  // 圓形大廳：直徑 29、高 55；地板、壁畫、穹頂畫
  p.disc(4,22,0,14,AIR);for(let y=7;y<=54;y++)p.disc(4,y,0,15,(a,c)=>{const d=Math.hypot(a,c);if(d<=13.7)return AIR;const t=ramMod(Math.atan2(c,a)/6.2832*8,1);return y<14&&t>.25&&t<.75&&y>8?[TERRA+1,BXCO+12,CU3,SANDSTONE,BXWD+1][hash(a>>1,y>>1,c>>1)*5|0]:y===16||y===30||y===45?GOLDL:t<.08||t>.92?W:K},y>30?13:-1);p.disc(4,6,0,14,(a,c)=>{const d=Math.hypot(a,c);return d<2?BXCO+3:Math.floor(d/2.5)&1?SANDSTONE:CALCITE});p.disc(4,55,0,13,(a,c)=>hash(a>>1,55,c>>1)<.4?SANDSTONE:hash(a,5,c)<.5?BXCO+8:BXWD+1);for(let i=0;i<8;i++){const a=i/8*6.2832+.39;p(Math.round(4+Math.cos(a)*13),18,Math.round(Math.sin(a)*13),SEALAN);p(Math.round(4+Math.cos(a)*12),54,Math.round(Math.sin(a)*12),SEALAN)}
  for(let u=-24;u<=-8;u++)for(let w=-3;w<=3;w++)for(let y=7;y<=12;y++)p(u,y,w,Math.abs(w)===3||y===12?K:AIR);p(-16,12,0,GLOW);for(let w=-104;w<=104;w++){if(Math.abs(w)<12)continue;for(let u=1;u<=7;u++)for(let y=7;y<=12;y++)p(u,y,w,u===1||u===7||y===12?(ramMod(w,8)===0?W:K):AIR);if(ramMod(w,12)===0)p(4,12,w,GLOW)}
  // 南北兩翼的議場
  for(const s of[-1,1]){const Z=s*86;p.box(-12,7,Z-16,20,18,Z+16,AIR);for(let i=0;i<5;i++)for(let a=-14;a<=14;a++)for(let u=0;u<=19;u++){const d=Math.hypot(u-18,a);if(Math.abs(d-(7+i*2.4))<.8&&u<17)p(u,7+(i>>1),Z+a,s>0?BXWD+9:BXWD+17)}p.box(15,7,Z-3,18,8,Z+3,BXWD+9);p(18,9,Z,BXWD+9);for(const a of[-2,2]){p(19,10,Z+a,RWOOL);p(19,11,Z+a,BWOOL)}for(let a=-12;a<=12;a+=6)for(const u of[-8,0,8,16])p(u,19,Z+a,GLOW);p.box(-12,19,Z-16,20,19,Z+16,K);for(let a=-12;a<=12;a+=6)for(const u of[-8,0,8,16])p(u,19,Z+a,GLOW)}for(const s of[-1,1])p.box(1,7,s*70-1,7,11,s*70+1,AIR);
  p.chest(14,7,3,0,2);p.chest(-10,7,98,0,1);p.chest(-10,7,-98,0,1)},
 /* ---- 金門大橋：以南塔（u=640）為中心；整座橋另外由 ramGate 蓋 ---- */
 gate(p){// 塔裡的電梯、塔頂
  const w=14;p.box(-3,76,w-2,3,227,w+2,AIR);p.box(-3,75,w-2,3,75,w+2,BXCO+2);p.box(-1,76,w+2,1,78,w+6,AIR);p.box(-1,75,w+2,1,75,w+6,BXCO+2);p.box(-4,227,-17,4,227,17,BXCO+4);for(const[a,c]of ramEdge(-4,4,-17,17,(a,c)=>Math.abs(a)<=4&&Math.abs(c)<=17))p(a,228,c,BXWA+5);p.box(0,76,12,0,227,12,GLIFT);p(2,79,w,GLOW);p.chest(0,228,0,0,2);p.chest(-10,76,21,5,0)},
 vista(p){p.disc(0,75,0,20,(a,c)=>(a+c)&1?BXCO+1:SBRICK);for(let a=-20;a<=20;a++)for(let c=-20;c<=20;c++){const d=Math.hypot(a,c);if(d>19.3&&d<=20.3)p(a,76,c,BXWA+1)}for(let k=-3;k<=3;k++){p(20,76,k,AIR);p(-20,76,k,AIR)}for(const[a,c]of[[-9,-15],[0,-17],[9,-15]]){p(a,76,c,BXWA+1);p(a,77,c,OBSIDIAN)}for(const[a,c]of[[-12,6],[12,6],[0,14]]){p.box(a-1,76,c,a+1,76,c,BXWD+9)}p.chest(14,76,-10,0,0);for(const[a,c]of[[-16,0],[16,0],[0,-10]]){p.box(a,76,c,a,79,c,LPOST);p(a,80,c,LHEAD)}},
 /* ---- 布魯克林大橋：以曼哈頓這一側的橋塔為中心；整座橋由 ramBrook 蓋 ---- */
 brook(p){p.box(-6,43,-1,6,83,1,AIR);p.box(-8,43,0,-7,45,0,AIR);p.box(7,43,0,8,45,0,AIR);p.box(-6,42,-1,6,42,1,BXCO+1);p.box(0,43,0,0,84,0,GLIFT);p(4,46,0,GLOW);p.chest(0,85,8,0,2);p.chest(5,43,1,0,1)}
};
/* 金門大橋全長：主跨 1280、兩邊各 343。相對座標的原點是橋的正中央，y=0 是水面 */
const RAMGH=[[113,122],[155,163],[190,197],[220,227]];
function ramGate(p){const O=BXCO+4,D=TERRA+2,E=1012;
  const cy=x=>{const a=Math.abs(x);if(a<=640)return 84+143*(a/640)**2;const t=Math.min(1,(a-640)/343);return 227-150*t-40*t*(1-t)};
  for(let u=-E;u<=E;u++){const m=ramMod(u,8);for(let w=-13;w<=13;w++){const a=Math.abs(w);p(u,75,w,a<=9?(w===0?(u%2?YWOOL:ROAD):a%3===0&&a<9&&ramMod(u,8)<4?ROADL+1:ROAD):BXCO+1);p(u,74,w,m===0?O:BXCO+2);if(m===0)p(u,73,w,O)}
    for(const s of[-1,1]){p(u,76,s*10,BXWA+5);if(Math.abs(u)>984){p(u,76,s*14,BXWA+5);p(u,75,s*14,O);continue}const w=s*14;p(u,75,w,O);p(u,76,w,BXWA+5);p(u,67,w,O);if(m===0)p.box(u,68,w,u,74,w,O);else p(u,(ramMod(u,16)<8?67+m:75-m),w,O);p(u,67,s*(13-ramMod(u,14)),D);
      if(Math.abs(u)<=983){const y0=Math.round(cy(u)),y1=Math.round(cy(u+1));p.box(u,Math.min(y0,y1),w,u,Math.max(y0,y1),w,O);if(ramMod(u,15)===0&&Math.abs(Math.abs(u)-640)>9&&y0>79)p.box(u,77,w,u,y0-1,w,CHAIN)}if(ramMod(u,46)===0&&Math.abs(Math.abs(u)-640)>14){p.box(u,76,s*11,u,80,s*11,LPOST);p(u,81,s*11,LHEAD)}}}
  for(const U of[-640,640]){// 橋墩和橢圓形的護牆
    for(let a=-24;a<=24;a++)for(let c=-46;c<=46;c++){const d=Math.hypot(a/24,c/46);if(d>1)continue;const e=Math.hypot(a/22,c/44)>1;if(e)p.box(U+a,-8,c,U+a,5,c,BXCO+1);else if(Math.abs(a)<=13&&Math.abs(c)<=24)p.box(U+a,-3,c,U+a,Math.abs(a)>10||Math.abs(c)>21?5:7,c,BXCO+1)}
    for(let y=7;y<=227;y++){const[h,o]=y<75?[8,19]:y<122?[7,18]:y<163?[6,18]:y<197?[5,17]:[4,17];for(let a=-h;a<=h;a++)for(let c=10;c<=o;c++){const eu=Math.abs(a)===h,ew=c===10||c===o;if(!eu&&!ew)continue;const g=eu&&!ew&&(c===12||c===o-2)||ew&&!eu&&Math.abs(a)%3===2,b=g?D:O;for(const s of[-1,1])p(U+a,y,s*c,b)}if(y===122||y===163||y===197)for(let a=-h;a<=h;a++)for(let c=10;c<=o;c++)for(const s of[-1,1])p(U+a,y,s*c,O)}
    // 橋面以上四道橫梁（裝飾藝術的直條紋和階梯狀托座）、橋面以下的叉形支撐
    RAMGH.forEach(([a,b],i)=>{const h=[6,5,4,3][i];for(let w=-10;w<=10;w++){const A=Math.abs(w),y0=a-(A>8?6:A>6?3:A>4?1:0);for(let y=y0;y<=b;y++)for(const s of[-h,h])p(U+s,y,w,y>a+1&&y<b-1&&w%2===0?D:O);for(let k=-h;k<=h;k++){p(U+k,y0,w,O);p(U+k,b,w,O)}}});
    for(const[a,b]of[[9,38],[40,66]])for(let i=0;i<=80;i++){const w=-10+i/4,y=a+(b-a)*i/80;for(const s of[-5,5])for(let q=0;q<3;q++){p(U+s,y+q,w,O);p(U+s,y+q,-w,O)}}for(const y of[7,38,64])for(let q=0;q<3;q++)for(let w=-10;w<=10;w++)for(const s of[-5,5])p(U+s,y+q,w,O);
    // 橋面繞過塔腳外側的步道
    for(let a=-13;a<=13;a++)for(const s of[-1,1]){for(let c=14;c<=23;c++)if(Math.abs(a)>7||c>18){p(U+a,75,s*c,BXCO+1);p(U+a,74,s*c,O);if(c===23||Math.abs(a)===13&&c>14)p(U+a,76,s*c,BXWA+5);else p(U+a,76,s*c,AIR)}if(Math.abs(a)>8&&Math.abs(a)<13)p(U+a,76,s*14,AIR);if(Math.abs(a)>=8)p.box(U+a,77,s*14,U+a,79,s*14,AIR)}
    for(const s of[-14,14]){p.box(U-4,228,s,U+4,229,s,O);p(U,230,s,NEOB)}}
  for(const U of[-1,1])for(const s of[-1,1]){const u=U*985;for(let y=50;y<=92;y++)for(let a=-6;a<=6;a++)for(let c=15;c<=22;c++)if(Math.abs(a)===6||c===15||c===22||y===92)if(y<88||Math.abs(a)<5)p(u+a,y,s*c,y%9===0||a%4===0?BXCO:BXCO+1)}}
/* 布魯克林大橋全長：主跨 486、邊跨 284、石造引道 300。原點是橋的正中央，車道 y=37，中間的木棧道高 5 公尺 */
function ramBrook(p){const S=(u,y,w)=>hash(u>>1,y,w>>1)<.16?BXWD+1:hash(u,y>>1,w)<.1?DSTONE:SANDSTONE,I=BXCO+12;
  const cy=x=>{const a=Math.abs(x);if(a<=243)return 44+37*(a/243)**2;const t=(a-243)/284;return 81-41*t-22*t*(1-t)};
  for(let u=-527;u<=527;u++){const m=ramMod(u,4),A=Math.abs(u),dt=Math.abs(A-243);for(let w=-13;w<=13;w++){const a=Math.abs(w);p(u,37,w,a===8&&ramMod(u,8)<4?ROADL+1:ROAD);p(u,36,w,m===0?I:BXCO+2)}for(let w=-2;w<=2;w++)p(u,42,w,BXWD+9);
    for(const w of[-13,-3,3,13]){p(u,42,w,I);p(u,35,w,I);if(m===0)p.box(u,36,w,u,41,w,I);else p(u,37+m,w,I);if(dt<8)continue;const y0=Math.round(cy(u)),y1=Math.round(cy(u+1));p.box(u,Math.min(y0,y1),w,u,Math.max(y0,y1),w,BXCO+1);if(ramMod(u,4)===2&&y0>44)p.box(u,43,w,u,y0-1,w,CHAIN)}
    for(const w of[-2,2])p(u,43,w,BXPN+1);if(ramMod(u,30)===0&&dt>16)for(const w of[-2,2]){p.box(u,43,w,u,46,w,LPOST);p(u,47,w,LHEAD)}}
  for(const U of[-243,243]){// 橋塔：兩道哥德式尖拱
    const arch=y=>y<38||y>72?-1:y<=59?5:5-(16.9-Math.sqrt(Math.max(0,16.9**2-(y-59)**2))),sol=(y,w)=>Math.abs(w)<=21&&Math.abs(Math.abs(w)-8)>arch(y);
    for(let y=-9;y<=84;y++){const hu=y<37?9:y>=81?10:8,hw=y<0?22:y>=81?22:21;for(let w=-hw;w<=hw;w++){if(!sol(y,Math.min(21,Math.max(-21,w))))continue;const ew=Math.abs(w)===hw||!sol(y,w-1)&&w>-21||!sol(y,w+1)&&w<21||!sol(y-1,Math.max(-21,Math.min(21,w)))||y===84||y===37||y===36,pil=y<80&&y>38&&(Math.abs(w)<=1||Math.abs(w)>=16&&Math.abs(w)<=19);for(let a=-hu;a<=hu;a++){if(ew||Math.abs(a)>=hu-1)p(U+a,y,w,y===80||y===81||y===76?BXCO+1:S(a,y,w))}if(pil&&y<78)for(const s of[-1,1])p(U+s*(hu+1),y,w,S(9,y,w))}}
    for(const[a,c]of ramEdge(-9,9,-21,21,(a,c)=>Math.abs(a)<=9&&Math.abs(c)<=21))p(U+a,85,c,BXWA+3);
    // 斜拉的鋼索，像蜘蛛網一樣從塔頂散開
    for(const w of[-13,-3,3,13])for(const s of[-1,1])for(let k=2;k<=12;k+=2)for(let i=0;i<=k*9;i++){const y=79-36*i/(k*9),z=79-36*(i+1)/(k*9);for(let q=Math.round(y);q>=Math.max(43,Math.min(Math.round(y),Math.round(z)+1));q--)p(U+s*(9+i),q,w,CHAIN)}
    // 木棧道在橋塔前後變寬，從兩個拱門繞過去
    for(let a=-14;a<=14;a++)for(let w=-7;w<=7;w++){const c=Math.abs(w);if(Math.abs(a)<=9&&c<=3)continue;p(U+a,42,w,BXWD+9);p(U+a,43,w,c===7||Math.abs(a)===14&&c>2?BXPN+1:AIR);if(Math.abs(a)>9&&c===3)p(U+a,44,w,AIR)}for(const s of[-1,1])p.box(U+s*11-2,43,-6,U+s*11+2,46,6,AIR);
    for(const c of[-1,1]){p.box(U-1,85,c*16,U-1,96,c*16,BXPN+1);for(let i=0;i<8;i++)for(let j=0;j<5;j++)p(U+i,96-j,c*16,i<3&&j<3?BWOOL:j%2?WOOL:RWOOL)}}
  // 錨碇和引道：石拱，路面慢慢降到地面（半格一階）
  for(const s of[-1,1]){for(let y=0;y<=36;y++)for(const[a,c]of ramEdge(-22,18,-17,17,(a,c)=>a>=-22&&a<=18&&Math.abs(c)<=17))p(s*(527+a),y,c,S(a,y,c));p.box(s*520-2,1,-17,s*520+2,4,-17,AIR);p.box(s*520,1,0,s*520,42,0,GLIFT);p(s*520-3,5,-15,GLOW);p(s*520+3,5,-15,GLOW);for(let a=-22;a<=18;a++)for(const c of[-17,-16,-15,-14,14,15,16,17])p(s*(527+a),37,c,Math.abs(c)===17?BXCO+1:SANDSTONE);
   for(let x=527;x<=840;x++){const t=clamp(1-(x-544)/292,0,1),r=Math.round(37*t*2),q=Math.round(42*t*2),u=s*x,R=r>>1,Q=q>>1,ar=ramMod(x,18),op=Math.abs(ar-9)<=6&&x>546;for(let w=-14;w<=14;w++){const c=Math.abs(w);if(c===14){for(let y=0;y<=R+1;y++)if(!(op&&y<R-4-Math.max(0,Math.abs(ar-9)-3)*2))p(u,y,w,y===R+1?BXCO+1:S(x,y,w))}else if(c>3){p(u,R,w,c===8&&ramMod(x,8)<4&&!(r&1)?ROADL+1:ROAD);if(r&1)p(u,R+1,w,BXSL+6)}else if(c===3){p.box(u,Math.max(0,R-1),w,u,Q,w,SANDSTONE);p(u,Q+1,w,BXPN+1);if(q&1)p(u,Q+2,w,BXPN+1)}else{p(u,Q,w,BXWD+9);if(q&1)p(u,Q+1,w,BXWD+11)}}}}}
/* 自由女神腳邊以外、不蓋章的大型建築：整座橋和紐約街廓。遠景也要畫得到，所以自己排進遠景的工作 */
const RAMX=[{k:'_gate',u:0,w:-950,r:0,nf:1,br:1030,lod:2,build:ramGate},{k:'_brook',u:0,w:480,r:0,nf:1,br:850,lod:4,build:ramBrook}];
for(let a=0;a<2;a++)for(let b=0;b<2;b++)RAMX.push({k:'_city'+a+b,u:RAMC[0]+(a?150:-150),w:RAMC[1]+(b?150:-150),r:0,nf:1,br:235,lod:4,build:ramCity(a,b)});
const ramExtra=(T,X)=>{for(const m of X){m.T=T;m.done=0;T.all.unshift(m)}T.ramx=X};
{const f=fvTick;let D=null;fvTick=function(){f();const T=fvT;if(T&&T.ramx&&T.fvD!==D){D=T.fvD;for(const m of T.ramx)fvJ.push([-1,()=>fvMark(T,m)]);for(const m of[...T.all].reverse())if(m.build)fvJ.push([-1,()=>{if(!m.done)thmBuild(T,m)}])}}}// 先全部蓋好再取樣，重疊的區塊才不會缺一半

const ramLoot=()=>[[EMERALD,3,8,.6],[GINGOT,2,6,.5],[IINGOT,3,7,.5],[BREAD,2,4,.5],[ICECREAM,1,2,.4],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]];
const ramT=thmAdd({k:'usa1',real:1,H:464,n:'真實比例・美國',sn:'美國公路護照',d:'帝國大廈 443 格、金門大橋 2 公里，全部 1:1',in:'抬頭看，這些都是真正的大小',R:1500,G:RAMG,sp:[80,150,0,.12],fb:BXCO+4,pad:4,col:ramCol,trees:ramTrees,
 marks:[{k:'esb',n:'帝國大廈',h:'高 443 公尺，從第五大道的大廳搭升降光柱到八十六樓',u:0,w:-150,r:66,br:76,lod:4,a:[74,0]},{k:'liberty',n:'自由女神像',h:'連基座高 93 公尺，可以爬螺旋梯到王冠',u:0,w:1000,r:58,br:62,lod:2,a:[0,68]},{k:'gate',n:'金門大橋',h:'塔高 227 公尺，橋塔裡可以升到塔頂',u:640,w:-950,r:30,br:60,nf:1,lod:2,a:[-40,11,76]},{k:'vista',n:'金門觀景台',h:'懸崖上看得到整座金門大橋',u:985,w:-880,r:20,br:24,nf:1,a:[0,3,76]},{k:'brook',n:'布魯克林大橋',h:'走木棧道穿過 84 公尺高的石造橋塔',u:-243,w:480,r:24,br:50,nf:1,lod:2,a:[-30,0,43]},{k:'lincoln',n:'林肯紀念堂',h:'倒映池的西邊，裡面坐著林肯',u:-1180,w:-150,r:52,br:56,lod:2,a:[50,0]},{k:'wash',n:'華盛頓紀念碑',h:'高 169 公尺，頂端有小窗',u:-430,w:-150,r:46,br:50,lod:2,a:[24,0]},{k:'flat',n:'熨斗大廈',h:'第五大道旁的三角形大樓，高 87 公尺',u:50,w:87,r:32,br:40,lod:2,a:[24,0]},{k:'chry',n:'克萊斯勒大樓',h:'帝國大廈東北邊，高 319 公尺，尖頂是不鏽鋼的拱形',u:180,w:-308,r:32,br:46,lod:2,a:[0,34]},{k:'cap',n:'美國國會大廈',h:'東邊的大草坪，圓頂高 88 公尺',u:960,w:-100,r:128,br:132,lod:2,a:[-56,0]}],
 zone:(u,w)=>w<-560?'金門海峽':Math.hypot(u,w+150)<RAMCR+20?'紐約・中城':w>700?'紐約港':u<-330&&w<30?'國家廣場':Math.abs(u)<262&&w>240?'東河':'美國',loot:ramLoot,
 onStamp(n,N){if(n===N)achieve('ramusa')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#f0a070',0,0,120,72);R('#f8d0a0',0,34,120,16);R('#3a78a8',0,54,120,18);for(let i=0;i<12;i++)R('#5a6078',i*10,38-(i*37%14),9,20+(i*37%14));R('#c8c8c0',40,16,12,40);R('#d8d8d0',43,9,6,8);R('#a0a0a8',45,1,2,9);R('#c03a30',84,20,4,42);R('#c03a30',104,20,4,42);R('#c03a30',84,26,24,3);R('#c03a30',72,46,48,3);g.strokeStyle='#c03a30';g.beginPath();g.moveTo(70,44);g.quadraticCurveTo(80,38,86,20);g.quadraticCurveTo(96,58,106,20);g.lineTo(120,38);g.stroke();R('#c0b090',14,46,12,14);R('#58a890',16,26,8,20);R('#58a890',18,20,4,6);R('#58a890',12,14,2,14);R('#ffd040',11,10,4,5)}});
ramExtra(ramT,RAMX);
for(const m of ramT.marks)if(RAMB[m.k])m.build=RAMB[m.k];
ACHV.push(['ramusa','大美國公路旅行','在真實比例的美國走遍每個地標']);
/* ==== 中南美：奇琴伊察在中央，馬丘比丘在西邊的安地斯山，里約在東邊的海灣 ====
   卡斯蒂略金字塔 底 55、連神殿高 30／55、30（四面各 91 階，遊戲裡同樣高度是 24 格樓梯）　大球場 168×70、牆高 8／相同　戰士神廟 底 40、高 11／41、11
   馬丘比丘 遺址長約 530、寬 200／只做市區和梯田 370×190，瓦納比丘比市區高 263／263；山谷實際深 430，這裡 180（畫框太矮）
   里約基督像 像高 30、台座 8、臂展 28／30、8、28；科科瓦多山實際 710，這裡只做山頂以下 400　糖麵包山 396／396 */
const RAMC2=[-860,-150],RAMKV=[700,-250],RAMSU=[1000,430],RAMUR=[760,420],ramLP=[[-95,170],[-80,194],[-55,198],[-30,192],[-14,181],[-12,180],[22,180],[26,183],[45,186],[62,183],[80,166],[95,146]],ramLK=[[-95,.33],[-60,.33],[-20,.28],[20,.12],[60,-.05],[95,-.2]];
const ramLE=(x,z)=>{let h=ramLerp(ramLP,x)[1];h+=11*Math.exp(-((x+60)**2+(z+84)**2)/280);if(z>46)h+=(z-46)*ramLerp(ramLK,x)[1];else if(z<-120)h-=(-120-z)*.12;return h};
// 不修成梯田、可以一路走的石階路
const ramLPath=(x,z)=>z>=42&&z<=46&&x>-78&&x<78||z>=-60&&z<=-57&&x>-60&&x<70||z>=-122&&z<=-119&&x>-60&&x<70||x>=-42&&x<=-39&&z>-150&&z<176||x>=44&&x<=47&&z>-150&&z<150||z>=150&&z<=153&&x>-75&&x<-38||z>=-86&&z<=-82&&x>-62&&x<-38;
function ramLAt(u,w){let x=u-RAMC2[0],z=w-RAMC2[1];
  if(x>-560&&x<590&&z>-1090&&z<620){const n=N.b.n2(u/34,w/34),f=N.c.n2(u/11,w/11);
    if(Math.abs(x)<=95&&z>=-180&&z<=190){const e=ramLE(x,z);if(ramLPath(x,z)){const t=Math.round(e*2);return[t>>1,SBRICK,1,t&1?BXSL:0]}if(x>=-12&&x<=22&&z<40&&z>-150)return[180-(z<-90?3:z<-30?0:0),GRASS,1];const q=Math.floor(e/3)*3,k=(a,b)=>Math.floor(ramLE(x+a,z+b)/3)*3<q;return[q,k(1,0)||k(-1,0)||k(0,1)||k(0,-1)?COBBLE:GRASS,1]}
    // 城外的山坡、瓦納比丘、南邊的山肩
    const cx=clamp(x,-95,95),cz=clamp(z,-180,190),d=Math.hypot(x-cx,z-cz);let h=ramLE(cx,cz)-1.28*d+n*7*Math.min(1,d/12);
    const an=(a,b,H,s,k)=>{const q=Math.hypot(x-a,z-b);return H-s*q*(1+k*Math.sin(Math.atan2(z-b,x-a)*5+a)*.14)-Math.min(q,8)*.5+n*9*Math.min(1,q/20)+f*3};h=Math.max(h,an(-15,-470,451,1.72,1),an(-62,-362,304,1.8,1),an(-70,340,330,1.2,1),z<-150&&z>-420?170-Math.abs(x+20)*1.4-Math.abs(z+290)*.16+n*6:-9);
    const r=z<-470?Math.hypot(x+15,z+470):Math.abs(x+15),rd=Math.abs(w+106)<4&&x>214;if(rd&&h<6)return[0,SANDSTONE,1];if(r>314&&r<346&&h<8)return[-4,SAND,2];
    if(r>350){const t=clamp((r-350)/225,0,1)*Math.PI,zc=z>400?1-sm(400,600,z):1;h=Math.max(h,Math.sin(t)*((x>0?115:210)+N.d.n2(u/130,w/130)*62+n*9)*zc*(x>0?sm(6,70,Math.abs(w+106)+n*4):1)+f*2*Math.sin(t))}
    h=Math.max(0,Math.round(h));const q=hash(u>>1,h>>1,w>>1);return[h,h===0?GRASS:h>(x>-160&&x<130?330:300)+n*40||q<.24+f*.12?STONE:q<.34?MOSSY:MOSS,h?3:0]}
  if(u>300){const n=N.b.n2(u/38,w/38),f=N.c.n2(u/12,w/12),kx=u-RAMKV[0],kz=w-RAMKV[1],d=Math.max(0,Math.hypot(kx,kz*(kz>0?1.02:.95))-20),sd=Math.hypot(u-RAMSU[0],w-RAMSU[1]),ud=Math.hypot(u-RAMUR[0],w-RAMUR[1]);
    if(Math.hypot(kx/27,kz/16)<=1)return[400,BXCO+1,1];if(Math.abs(kx)<=6&&w>96&&w<240||Math.abs(u-1000)<=4&&w>218&&w<264)return[0,SANDSTONE,1];
    let h=d<340?402-1.25*d*(1+(kx>0?.12:0)+.1*Math.sin(Math.atan2(kz,kx)*4))+n*9*Math.min(1,d/40)+f*3:-99;if(d<24)h=Math.min(h,400);let k=0;const s=sd<176?396*(1-Math.pow(sd/174,3.1))+n*4*Math.min(1,sd/60):-99,a=ud<156?220*(1-Math.pow(ud/152,2.5))+n*6:-99;if(s>h){h=s;k=1}if(a>h){h=a;k=2}h=Math.round(h);
    const sh=226+9*Math.sin(u/60);if(h>0){const q=hash(u>>2,h>>2,w>>2);return[h,k===1&&sd>26&&h>14?(q<.12?DSTONE:q<.2?MOSS:STONE):k===0&&kx>10&&d<150&&q<.5?STONE:q<.08?STONE:q<.2?MOSSY:MOSS,3]}
    if(w>sh)return[-7,SAND,2];if(w>sh-26&&u>420)return[0,SAND,1];if(w>sh-34&&u>420){const y=Math.floor((w-sh)+Math.sin(u*.7)*2);return[0,ramMod(y,4)<2?BXCO:BXCO+3,1]}
    if(w>108&&w<sh&&u>420){const c=ramMod(u,60);return[0,c<8?ROAD:c<11||c>57?BXCO+1:w>180?ROAD:w>176?BXCO+1:GRASS,1]}if(Math.abs(w-100)<=6&&u<1110)return[0,ROAD,1];return[0,GRASS,0]}
  if(Math.abs(w+106)<4&&u<-60||Math.abs(w-100)<=6&&u>40)return[0,SANDSTONE,1];const e=Math.hypot(u-10,(w+20)*1.05),n=N.b.n2(u/30,w/30)*14;if(Math.hypot(u,w+330)<34)return[-20,STONE,2];if(Math.abs(u)<=4&&w<-37&&w>-296||Math.abs(w)<=3&&u>36&&u<96)return[0,CALCITE,1];return e<235+n?[0,GRASS,1]:[0,GRASS,0]}
function ramLCol(u,w,set){const[h,b,t,sl]=ramLAt(u,w);if(t===2&&h===-20){set(0,BEDROCK);for(let y=1;y<3;y++)set(y,STONE);for(let y=3;y<5;y++)set(y,WATER);return}const Y=RAMG+h;set(0,BEDROCK);for(let y=1;y<Y;y++)set(y,t===1&&h>100?(hash(u>>1,y,w>>1)<.3?COBBLE:STONE):y>Y-3&&h>=0&&b===GRASS&&t!==3?DIRT:STONE);set(Y,b);for(let y=Y+1;y<RAMG;y++)set(y,WATER);if(sl)set(Y+1,sl)}
function ramLTrees(u,w,put){const q=hash(u,7,w);if(q>.016)return;if(ramT2.marks.some(m=>Math.hypot(u-m.u,w-m.w)<m.r+5))return;const[h,b,t]=ramLAt(u,w);if(b!==GRASS&&b!==MOSS||t===1||t===2)return;const v=hash(u,3,w),Y=RAMG+h,west=u<-280,rio=u>300;if(t===3&&h>(west?250:398)||west&&q>.005||rio&&q>.011||u>420&&w>90&&h<2)return;
  if(rio&&h<30&&v<.4){const th=8+(v*12|0);for(let y=1;y<=th;y++)put(u,Y+y,w,BXWD+24,1);for(const[a,c]of ramD)for(let i=1;i<=3;i++)put(u+a*i,Y+th+(i===3?0:1),w+c*i,LEAVES);put(u,Y+th+1,w,LEAVES);return}const th=west?3+(v*3|0):rio?4+(v*4|0):7+(v*7|0);for(let y=1;y<=th;y++)put(u,Y+y,w,BXWD+24,1);ramLeaf(put,u,Y+th+1,w,rio||west?2:3,LEAVES);if(!west&&!rio)ramLeaf(put,u,Y+th+3,w,2,LEAVES)}
const ramLS=(u,y,w)=>{const q=hash(u,y,w);return q<.3?CALCITE:q<.45?BONEB:q<.52?BXCO+1:SANDSTONE};
// 印加石屋：長 a 寬 b（半徑），山牆在兩端；朝 d 方向開門；茅草頂可有可無
function ramHut(p,U,W,a,b,d,rf,G){const x=RAMC2[0]+U,z=RAMC2[1]+W,al=d>1;let g=0,lo=999;for(let i=-a;i<=a;i++)for(let j=-b;j<=b;j++){const h=ramLAt(x+(al?i:j),z+(al?j:i))[0];g=Math.max(g,h);lo=Math.min(lo,h)}if(G!=null)g=G;const P=(i,y,j,k)=>al?p(U+i,y,W+j,k):p(U+j,y,W+i,k),K=(i,y,j)=>hash(U+i,y,W+j)<.35?COBBLE:hash(i+U,y,j-W)<.5?STONE:BXCO+1;
  for(let i=-a;i<=a;i++)for(let j=-b;j<=b;j++){for(let y=lo;y<=g;y++)P(i,y,j,y===g?SBRICK:K(i,y,j));const e=Math.abs(i)===a||Math.abs(j)===b,top=g+3+(Math.abs(i)===a?b+1-Math.abs(j):0);for(let y=g+1;y<=g+3+b+3;y++)P(i,y,j,e&&y<=top?(y===g+2&&(i+j+40)%4===0&&Math.abs(i)!==a?AIR:K(i,y,j)):AIR);if(rf){const y=g+4+(b+1-Math.abs(j));P(i,y,j,HAYR);P(i,y-1,j,Math.abs(i)===a?K(i,y,j):HAYR)}}
  if(rf)for(const s of[-1,1])for(let i=-a-1;i<=a+1;i++){P(i,g+4,s*(b+1),HAYR);if(Math.abs(i)>a)for(let j=-b;j<=b;j++)P(i,g+4+(b+1-Math.abs(j)),j,HAYR)}const s=d&1?-1:1;for(let y=1;y<=2;y++)P(0,g+y,s*b,AIR);P(0,g+1,s*(b+1),AIR);P(0,g+2,s*(b+1),AIR);return g}
const RAMB2={
 /* 卡斯蒂略金字塔：北面是正門 */
 chichen(p){const S=ramLS,hf=i=>Math.round(27-2.1*i);for(let y=0;y<=24;y++){const i=Math.min(8,Math.max(0,Math.ceil(y/2.67)-1)),h=hf(i),r=y-i*2.67,nx=i<8?hf(i+1):0,cap=y===24||Math.ceil((y+1)/2.67)-1>i;for(let u=-h;u<=h;u++)for(let w=-h;w<=h;w++){const m=Math.max(Math.abs(u),Math.abs(w));if(m<h-1&&!(cap&&m>=nx-1)&&y)continue;const t=m===Math.abs(u)?w:u;p(u,y,w,m===h&&!cap&&r>=.9&&ramMod(t+40,5)<3&&i?BXCO+1:S(u,y,w))}}
  for(let d=0;d<4;d++){const[a,c]=ramD[d];for(let i=0;i<24;i++)for(let j=-5;j<=5;j++){const D=34-i,U=a*D+c*j,W=c*D+a*j;for(let y=1;y<=i;y++)if(y>=i-1||Math.abs(j)===5||i<8)p(U,y,W,S(U,y,W));if(Math.abs(j)===5){p(U,i+1,W,S(U,i,W));p(U,i+2,W,CALCITE)}else p(U,i+1,W,BXST+3,d^1)}}
  // 北面階梯兩側的羽蛇頭
  for(const s of[-5,5]){p.box(s-1,1,-38,s+1,2,-35,CALCITE);p(s,1,-39,QZST,4);p.box(s-1,3,-37,s+1,3,-35,CALCITE);p(s-1,2,-37,BXCO+2);p(s+1,2,-37,BXCO+2);p.box(s-1,2,-39,s+1,2,-39,CALCITE);p.box(s-1,0,-40,s+1,0,-39,SANDSTONE)}
  // 頂上的神殿：高 6 公尺，北門有兩根蛇柱
  for(let y=25;y<=30;y++)for(const[u,w]of ramEdge(-7,7,-6,6,(u,w)=>Math.abs(u)<=7&&Math.abs(w)<=6))p(u,y,w,y===28?BONEB:S(u,y,w));p.box(-7,30,-6,7,30,6,SANDSTONE);for(let k=-7;k<=7;k+=2){p(k,31,-6,BONEB);p(k,31,6,BONEB)}for(let k=-6;k<=6;k+=2){p(-7,31,k,BONEB);p(7,31,k,BONEB)}p.box(-6,25,-3,6,29,-3,SANDSTONE);p.box(-1,25,-3,1,27,-3,AIR);p.box(-3,25,-6,3,27,-6,AIR);for(const u of[-2,2])p.box(u,25,-6,u,27,-6,CALCITE);for(const[u,w,x]of[[0,6,1],[7,2,0],[-7,2,0]])p.box(x?u-1:u,25,x?w:w-1,x?u+1:u,27,x?w:w+1,AIR);for(const u of[-3,3])p.box(u,25,2,u,29,2,CALCITE);p(0,29,0,GLOW);p(-5,29,4,GLOW);p.chest(5,25,4,0,2);
  // 金字塔裡面還有一座更早的神殿：紅色美洲豹王座和恰克莫像
  p.box(-3,0,-28,3,6,-6,SANDSTONE);p.box(-1,1,-28,1,3,-6,AIR);p.box(-6,0,-8,6,7,4,SANDSTONE);p.box(-5,1,-7,5,5,3,AIR);p.box(-1,1,-9,1,3,-7,AIR);for(const w of[-22,-14])p(0,4,w,GLOW);p(0,6,-2,GLOW);p.box(-1,2,1,1,2,2,RWOOL);p.box(-1,1,1,-1,1,2,RWOOL);p.box(1,1,1,1,1,2,RWOOL);p(0,3,2,RWOOL);p(1,3,1,PRISM);p(-1,3,1,RWOOL);p.box(-4,1,-3,-3,1,-1,CALCITE);p(-4,2,-3,CALCITE);p(-4,2,-1,CALCITE);p.chest(4,1,2,0,1);for(let y=1;y<4;y++)p.box(-1,y,-35,1,y,-28,y===3?AIR:AIR);for(let w=-34;w<=-28;w++)for(const u of[-2,2])p.box(u,1,w,u,Math.max(1,34+w+1),w,CALCITE);for(let w=-30;w<=-28;w++)for(let u=-1;u<=1;u++)p(u,4,w,CALCITE)},
 /* 大球場：兩道 95 公尺長的牆，中央高處有石環 */
 ball(p){const S=ramLS;for(const s of[-1,1]){for(let w=-47;w<=47;w++)for(let a=12;a<=27;a++){const h=a<15?(a-11>>1)+1:8;for(let y=1;y<=h;y++)if(y===h||a===15||a===27||a<15||Math.abs(w)===47)p(s*a,y,w,a<15&&y===1&&a===12&&ramMod(w,3)?DSTONE:a===15&&(y===7||y===4)?BONEB:S(a,y,w))}
   for(const[a,b]of[[13,6],[12,6],[12,7],[12,8],[13,8],[14,8],[14,6],[14,7]])p(s*a,b,0,BONEB);p.box(s>0?28:-34,1,-6,s>0?34:-28,1,6,AIR);ramFlt(p,s*35,0,-30,s>0?1:0,8,3,BXST+3,SANDSTONE);p.box(s>0?-35:27,1,83,s>0?-27:35,3,84,SANDSTONE);
   for(const t of[-1,1]){for(let u=-35;u<=35;u++)for(let y=1;y<=3;y++)p(u,y,t*84,S(u,y,t));for(let w=48;w<=84;w++)for(let y=1;y<=3;y++)p(s*35,y,t*w,S(s,y,w));p.box(s>0?28:-35,1,t*48,s>0?35:-28,3,t*48,SANDSTONE)}}
  // 南北兩端的小神殿、東牆上的美洲豹神殿
  for(const t of[-1,1]){const W=t*78;p.box(-9,1,W-4,9,2,W+4,SANDSTONE);p.room(-8,3,W-3,8,7,W+3,(u,y,w)=>S(u,y,w));p.box(-8,8,W-3,8,8,W+3,SANDSTONE);p.box(-6,3,W-t*3,6,5,W-t*3,AIR);for(const u of[-3,3])p.box(u,3,W-t*3,u,5,W-t*3,CALCITE);ramFlt(p,0,0,W-t*6,t>0?2:3,2,4,BXST+3,SANDSTONE);p(0,7,W,GLOW)}
  p.room(17,9,34,26,14,45,(u,y,w)=>y===12?BONEB:S(u,y,w));p.box(17,15,34,26,15,45,SANDSTONE);p.box(17,9,37,17,12,42,AIR);for(const w of[38,41])p.box(17,9,w,17,12,w,QZST);p(21,14,40,GLOW);p.box(26,9,39,26,11,40,AIR);p.chest(24,9,36,0,1);p.chest(6,3,-78,0,0);p.box(-2,1,-84,2,3,-84,AIR);p.box(-2,1,84,2,3,84,AIR)},
 /* 戰士神廟：西面的階梯、恰克莫像，前面和南邊是千柱群 */
 warr(p){const S=ramLS;for(let i=0;i<4;i++){const h=20-i*2,y0=i*3-(i>2?1:0);for(let y=i*2.75|0;y<=((i+1)*2.75|0);y++)for(const[u,w,t]of ramEdge(-h,h,-h,h,(u,w)=>Math.abs(u)<=h&&Math.abs(w)<=h)){p(u,y,w,y===((i+1)*2.75-1|0)?BONEB:S(u,y,w))}const Y=(i+1)*2.75|0;for(let u=-h;u<=h;u++)for(let w=-h;w<=h;w++)if(i===3||Math.max(Math.abs(u),Math.abs(w))>=h-3)p(u,Y,w,S(u,Y,w))}
  ramFlt(p,-24,0,0,0,11,4,BXST+3,SANDSTONE);p.box(-24,1,-5,-14,1,-5,CALCITE);p.box(-24,1,5,-14,1,5,CALCITE);for(let i=0;i<11;i++)for(const w of[-5,5])p.box(-24+i,1,w,-24+i,i+2,w,CALCITE);
  // 頂上的神殿和恰克莫
  p.room(-10,12,-10,12,16,10,(u,y,w)=>y===14&&ramMod(u+w,4)===0?QZST:S(u,y,w));p.box(-10,12,-4,-10,15,4,AIR);for(const w of[-3,3]){p.box(-10,12,w,-10,16,w,CALCITE);p(-11,12,w,QZST);p(-11,17,w,CALCITE)}for(let u=-7;u<=9;u+=4)for(let w=-8;w<=8;w+=4)p.box(u,12,w,u,14,w,S(u,3,w));p.box(-13,12,-1,-12,12,1,CALCITE);p(-13,13,-1,CALCITE);p(-13,13,1,CALCITE);p(-12,13,0,BXSL+2);p.chest(9,12,6,0,2);p.box(6,12,-2,8,12,2,SANDSTONE);
  for(let u=-46;u<=-27;u+=4)for(let w=-20;w<=20;w+=4)if(Math.abs(w)>5||u<-30)p.box(u,1,w,u,4,w,S(u,2,w));for(let u=-46;u<=20;u+=4)for(let w=26;w<=42;w+=4){const h=hash(u,2,w)<.15?2:4;p.box(u,1,w,u,h,w,S(u,2,w));if(h===4)p(u,5,w,SANDSTONE)}p.box(-48,0,-22,-20,0,44,SANDSTONE);p.box(-20,0,22,22,0,44,SANDSTONE);p.box(-24,0,-6,-20,0,6,SANDSTONE)},
 /* 馬丘比丘：地形就是梯田，這裡放石屋、神殿 */
 machu(p){const h=ramLAt(RAMC2[0]-47,RAMC2[1]+153)[0];p.box(-48,h+1,153,-46,h+2,154,AIR);p.box(-48,h,153,-46,h,154,SBRICK);p.chest(-47,h+1,154,4,1)},
 /* 里約基督像：面向東方的海灣 */
 christ(p){const W=BXCO,K=CALCITE,D=BXCO+1;for(let u=-26;u<=26;u++)for(let w=-15;w<=15;w++){const d=Math.hypot(u/27,w/16);if(d>.97)continue;p(u,0,w,(u+w)%5===0?BXCO+1:SANDSTONE);if(d>.9)p(u,1,w,BXWA+1)}p.box(0,0,10,0,1,10,GLIFT);
  for(let y=1;y<=8;y++){const h=y<3?5:y>7?5:4;for(let a=-h;a<=h;a++)for(let c=-h;c<=h;c++)if((Math.max(Math.abs(a),Math.abs(c))===h&&Math.abs(a)+Math.abs(c)<h*1.7||y===8)&&Math.abs(a)+Math.abs(c)<=h*1.7)p(a,y,c,y===8||y<3?BXCO+2:BXCO+3)}p.box(-6,1,-1,-3,3,1,AIR);p.box(-2,0,-2,2,0,2,TTIL);p(0,7,0,GLOW);p.box(2,1,-1,2,1,1,CALCITE);p(2,2,0,CANDLE);p.chest(0,1,2,4,1);
  const L=[[0,3.6,3],[4,3.2,2.7],[10,2.9,2.3],[16,2.9,2.1],[20,3.4,2.1],[23,3.5,1.9],[25,2.2,1.5],[26,1.1,1.2]];for(let s=0;s<=26;s++){const[,a,b]=ramLerp(L,s);for(let w=-4;w<=4;w++)for(let u=-4;u<=4;u++){if(Math.hypot(w/a,u/b)>1.03)continue;const f=s<20&&ramMod(w+(s>12?s>>2:0),3)===0||s>9&&s<21&&ramMod(s-w*1.4,6)<1;p(u,9+s,w,f?D:(s+w)%7===0?K:W)}}
  // 雙臂展開 28 公尺，袖子往下垂
  for(let w=3;w<=14;w++)for(const s of[-1,1]){const lo=w<10?29+Math.round((w-3)*.25)-(w>5&&w<10?1:0):w<11?31:31,hi=w<11?33:32;for(let y=lo;y<=hi;y++)for(let u=w>10?0:-1;u<=(w>10?0:1);u++)p(u,y,s*w,y===lo&&w<10?D:w%3===0&&w<10?K:W)}
  for(let y=34;y<=38;y++)for(let u=-2;u<=1;u++)for(let w=-1;w<=1;w++){if(y===38&&(u===1||u===-2))continue;p(u,y,w,y>36&&u<0||Math.abs(w)===1&&u<0?D:y===36&&u===1&&w?BXCO+2:y<36&&u===1?D:W)}p(1,33,0,D);
  for(const[u,w]of[[14,-9],[14,9],[-14,-9],[-14,9],[22,0]]){p.box(u,1,w,u,4,w,LPOST);p(u,5,w,LHEAD)}p.box(18,1,3,19,1,4,BXWD+9);p.chest(-16,1,-6,1,2)},
 /* 糖麵包山山頂：纜車站 */
 sugar(p){for(let u=-16;u<=16;u++)for(let w=-16;w<=16;w++){const d=Math.hypot(u,w);if(d<=16){for(let y=-6;y<=0;y++)p(u,y,w,y?STONE:(u+w)&1?BXCO+1:SANDSTONE);for(let y=1;y<5;y++)p(u,y,w,AIR);if(d>15)p(u,1,w,BXWA+1)}}p.box(0,0,10,0,1,10,GLIFT);p.room(-13,1,-5,-6,6,5,(u,y,w)=>y<2||(u+w)%4===0?BXCO:GLASS);p.box(-13,7,-6,-5,7,6,BXCO+4);p.box(-6,1,-1,-6,3,1,AIR);p.box(-13,2,-2,-13,5,2,AIR);p(-9,6,0,GLOW);p.chest(-8,1,4,4,1);for(const[a,c]of[[8,-8],[8,8]]){p.box(a,1,c,a,4,c,LPOST);p(a,5,c,LHEAD)}p.box(4,1,-10,6,1,-10,BXWD+9);p.box(4,1,10,6,1,10,BXWD+9)}
};
/* 馬丘比丘的房子（座標相對遺址中心，北是 −z） */
const RAMHU=[[-56,140,5,3,0,1],[-58,30,4,3,0,0],[-50,22,4,3,0,1],[-58,12,5,3,0,0],[-49,4,4,3,0,0],[-60,-6,5,3,0,0],[-50,-14,4,3,0,1],[-28,24,4,3,0,0],[-28,12,4,3,0,1],[-28,0,4,3,0,0],[-28,-14,4,3,0,0],[-52,-32,4,3,0,0],[-28,-44,4,3,0,0],[-28,-76,5,3,0,1],[-28,-104,5,3,0,0],[32,30,5,3,1,0],[32,12,6,3,1,1],[32,-6,5,3,1,0],[32,-24,5,3,1,0],[32,-42,6,3,1,1],[32,-72,5,3,1,0],[32,-90,6,3,1,1],[32,-108,5,3,1,0],[56,30,5,3,1,1],[56,14,5,3,1,0],[56,-2,5,3,1,0],[56,-20,6,3,1,1],[56,-40,5,3,1,0],[56,-74,5,3,1,0],[56,-92,6,3,1,0],[-56,120,4,2,0,1],[-20,60,3,2,0,0],[58,60,6,3,1,1],[58,80,6,3,1,1],[58,100,6,3,1,1],[67,22,5,3,1,1],[67,5,5,3,1,0],[67,-12,5,3,1,1],[67,-30,5,3,1,0],[67,-46,4,3,1,0],[67,-80,5,3,1,1],[67,-98,5,3,1,0],[-19,12,4,2,0,1],[-19,-5,4,2,0,0],[-19,-22,4,2,0,1],[-19,-74,4,2,0,0],[-19,-90,4,2,0,1],[-19,-106,4,2,0,0]];
function ramMachu(p){const S=(u,y,w)=>hash(u,y,w)<.5?STONE:hash(w,y,u)<.4?COBBLE:BXCO+1,H=(x,z)=>ramLAt(RAMC2[0]+x,RAMC2[1]+z)[0];for(const q of RAMHU)ramHut(p,...q);
  // 太陽神殿：建在大石頭上的半圓塔
  {const X=-22,Z=36,g=H(X,Z);p.disc(X,g,Z,5,SBRICK);for(let y=1;y<=5;y++)for(let a=-5;a<=5;a++)for(let c=-5;c<=5;c++){const d=Math.hypot(a,c),e=c<=0?d>3.9&&d<=5.2:c<=4&&Math.abs(a)===5||c===4&&Math.abs(a)<=5;if(c<=0?d<=5.2:c<=4)p(X+a,g+y,Z+c,e&&!(y===3&&(a===0&&c<0||Math.abs(a)===5&&c===0))?BXCO+1:AIR)}p.box(X-1,g+1,Z+4,X+1,g+2,Z+4,AIR);p.box(X-1,g+1,Z-1,X+1,g+1,Z,CALCITE)}
  // 神聖廣場：三窗神殿、主神殿
  {const X=-51,Z=-50,g=H(X,Z);p.box(X-9,g-3,Z-8,X+7,g,Z+6,STONE);for(let u=X-9;u<=X+7;u++)for(let w=Z-8;w<=Z+6;w++){p(u,g,w,SBRICK);for(let y=1;y<=6;y++)p(u,g+y,w,AIR)}for(let y=1;y<=4;y++){for(let k=-5;k<=5;k++){p(X+6,g+y,Z+k,(y===2||y===3)&&(k===-3||k===0||k===3)?AIR:S(k,y,1));p(X-3+k,g+y,Z-8,y===3&&k%2===0?BXCO+3:S(k,y,2))}for(let k=0;k<4;k++){p(X-8,g+y,Z-8+k,S(k,y,3));p(X+2,g+y,Z-8+k,S(k,y,4))}}p.box(X-5,g+1,Z-7,X-1,g+1,Z-7,CALCITE)}
  // 拴日石：小山頂上
  {const X=-60,Z=-84,g=H(X,Z);p.disc(X,g,Z,5,STONE);for(let y=1;y<6;y++)p.disc(X,g+y,Z,5,AIR);p.box(X-2,g+1,Z-1,X+2,g+1,Z+1,BXCO+1);p.box(X-1,g+2,Z-1,X+1,g+2,Z,BXCO+1);p(X,g+3,Z,BXCO+1);p.chest(X+2,g+1,Z+3,4,1)}
  // 聖石、主廣場中央的樹、水渠
  {const X=30,Z=-140,g=H(X,Z);for(let a=-4;a<=4;a++)p.box(X+a,g+1,Z,X+a,g+4-Math.abs(a>>1),Z+1,STONE)}{const g=180;p.box(2,g+1,-10,2,g+5,-10,LOG);gtBall(p,2,g+7,-10,3,LEAVES)}
  // 警衛室旁邊的喪葬石
  {const X=-62,Z=158,g=H(X,Z);p.box(X-1,g+1,Z-1,X+2,g+1,Z+1,STONE);p(X+2,g+2,Z,STONE)}
  // 登山隧道：從河谷走進去，升降光柱直達城裡
  const g=H(35,45);for(let x=37;x<=232;x++){for(let c=-3;c<=3;c++)for(let y=0;y<=5;y++)p(x,y,44+c,Math.abs(c)===3||y===5||y===0?(y===0?SANDSTONE:STONE):AIR);if(x%12===0)p(x,5,44,GLOW)}p.box(33,0,41,37,5,51,STONE);p.box(34,1,42,37,4,50,AIR);p(35,5,45,GLOW);p.box(35,1,49,35,g+1,49,GLIFT);p.disc(35,g,49,3,(a,c)=>a||c?SBRICK:GLIFT);for(let y=1;y<4;y++)p.disc(35,g+y,49,3,(a,c)=>a||c||y>1?AIR:GLIFT)}
/* 里約：登山隧道、海邊的樓房、纜車線 */
function ramRio(p,m){const P=ramOff(p,-m.u,-m.w),[kx,kz]=RAMKV,[sx,sz]=RAMSU,[ax,az]=RAMUR;const tun=(x,z0,z1,g)=>{for(let w=z0;w<=z1;w++){for(let a=-3;a<=3;a++)for(let y=0;y<=5;y++)P(x+a,y,w,y===0?BXCO+1:Math.abs(a)===3||y===5?SBRICK:AIR);if(w%12===0)P(x,5,w,GLOW);P(x-1,1,w,RAIL)}P.box(x-3,0,z0-3,x+3,5,z0,SBRICK);P.box(x-2,1,z0-2,x+2,4,z0,AIR);P(x+1,5,z0-1,GLOW);P.box(x,1,z0-1,x,g,z0-1,GLIFT)};
  tun(kx,kz+11,100,400);tun(sx,sz+11,258,396);
  // 纜車線和車廂
  for(let i=0;i<=480;i++){const t=i/480,u=ax+(sx-12-ax)*t,y=224+(400-224)*t-18*4*t*(1-t);P(u,y,az+(sz-az)*t-1,BXPN+1)}P.box(ax+130,262,az+2,ax+134,265,az+5,GLASS);P.disc(ax,218,az,14,BXCO+1);P.box(ax-6,219,az-5,ax+4,224,az+5,GLASS);P.box(ax-6,225,az-6,ax+4,225,az+6,BXCO+4);
  for(let k=7;k<19;k++){const u0=k*60+11;for(const[z0,z1]of[[112,136],[142,174]])for(let x=u0;x<u0+42;x+=22){if(Math.abs(x+10-kx)<18||x>1090)continue;const v=hash(x,2,z0);ramBld(P,x,z0,x+19,z1,z0>140?24+(v*7|0)*4:12+(v*4|0)*4,v<.25?1:0,[.55,.7,.64,.5][v*999&3],1)}}}
const RAMX2=[{k:'_machu',u:RAMC2[0],w:RAMC2[1],r:0,nf:1,br:262,lod:2,build:ramMachu},{k:'_rio',u:860,w:100,r:0,nf:1,br:480,lod:4,build:ramRio}];
// 羊駝在梯田上，叢林裡有猴子和鸚鵡（都是遊戲裡原本就有的動物）
function ramLSpawn(){const u=P.p.x-THX,w=P.p.z-ramT2.Z,n={};for(const m of mobs)n[m.type]=(n[m.type]||0)+1;const A=Math.random()*6.283,r=16+Math.random()*24,U=Math.floor(u+Math.cos(A)*r),W=Math.floor(w+Math.sin(A)*r),x=THX+U,z=ramT2.Z+W;if(!loadedAt(x,z))return;const[h,b,t]=ramLAt(U,W);if(t===2||b!==GRASS&&b!==MOSS)return;const Y=chunks.get(K(x>>4,z>>4)).hmap[(x&15)+(z&15)*CS];if(Y>RAMG+h+2)return;
  const west=u<-280,k=west?'llama':Math.random()<.5?'monkey':'parrot';if((n[k]||0)>=(west?6:3)||west&&h<120)return;const m=spawnMob(k,x+.5,Y+.05,z+.5);if(m)m.home=[x+.5,Y,z+.5]}
const ramT2=thmAdd({k:'latin1',real:1,H:464,n:'真實比例・中南美',sn:'古文明探險手冊',d:'瑪雅金字塔、雲端的馬丘比丘、里約基督像，全部 1:1',in:'叢林裡傳來鳥叫聲',R:1450,G:RAMG,sp:[0,-82,Math.PI,.02],fr:[7,-88],fb:SANDSTONE,pad:4,col:ramLCol,trees:ramLTrees,
 marks:[{k:'chichen',n:'卡斯蒂略金字塔',h:'奇琴伊察的中心，四面都有階梯，北面底下有入口',u:0,w:0,r:42,br:48,lod:2,a:[0,-46]},{k:'ball',n:'奇琴伊察大球場',h:'金字塔的西北邊，168 公尺長',u:-150,w:-80,r:88,br:94,lod:2,a:[0,0]},{k:'warr',n:'戰士神廟',h:'金字塔的東邊，旁邊是千柱群',u:140,w:0,r:50,br:64,lod:2,a:[-52,0]},{k:'machu',n:'馬丘比丘',h:'安地斯山上的一區市街和梯田，從河谷的隧道搭光柱上去',u:RAMC2[0],w:RAMC2[1],r:96,br:178,s:96,nf:1,lod:2,a:[-41,151,Math.floor(ramLE(-41,151))+1.6]},{k:'christ',n:'里約基督像',h:'像高 30 公尺，山只做了頂部 400 公尺，從山腳隧道搭光柱上去',u:RAMKV[0],w:RAMKV[1],r:26,br:30,lod:2,g:RAMG+400,a:[16,0]},{k:'sugar',n:'糖麵包山',h:'東南邊的海灣，高 396 公尺的大石頭，北面有入口',u:RAMSU[0],w:RAMSU[1],r:16,br:20,lod:2,g:RAMG+396,a:[4,0]}],
 zone:(u,w)=>u<-280?'安地斯山':u>420&&w>90?'里約熱內盧':u>300?'科科瓦多山':'猶加敦叢林',loot:()=>[[COCOA,3,8,.6],[GINGOT,3,8,.6],[EMERALD,3,8,.6],[BREAD,2,4,.4],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]],spawn:ramLSpawn,
 onStamp(n,N){if(n===N)achieve('ramlat')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},T=(c,...q)=>{g.fillStyle=c;g.beginPath();g.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=2)g.lineTo(q[i],q[i+1]);g.fill()};R('#8cc8e8',0,0,120,72);R('#d8ecf0',0,28,120,20);T('#6a8a70',0,56,18,14,26,24,40,56);T('#4a7a50',60,60,96,26,120,50,120,72,60,72);R('#3a7a40',0,54,120,18);for(let i=0;i<7;i++)R(i&1?'#d8c890':'#c8b478',26+i*4,56-i*5,52-i*8,6);R('#a89868',48,24,8,34);R('#d8c890',46,18,12,7);R('#fafafa',95,6,3,18);R('#fafafa',87,10,19,3);R('#fafafa',95,3,3,4)}});
ramExtra(ramT2,RAMX2);for(const m of ramT2.marks)if(RAMB2[m.k])m.build=RAMB2[m.k];
ACHV.push(['ramlat','中南美探險家','在真實比例的中南美走遍每個地標']);
/* ---- 當地人：紐約客（usa1）、穿斗篷的安地斯人（latin1）。友善，摸一下會聊兩句 ---- */
const RAMSY={ramny:['「第五大道往北走，抬頭就看到帝國大廈。」','「布魯克林大橋要走上面的木棧道，下面是車道。」','「自由女神的綠色是銅生鏽的顏色，剛蓋好的時候是咖啡色的。」','「帝國大廈蓋了 410 天就完工，每個星期往上長四層半。」','「熨斗大廈最窄的地方只有兩公尺。」','「金門大橋的紅色叫國際橘，在霧裡看得最清楚。」'],ramnp:['「印加人砌石頭不用水泥，石縫連紙片都插不進去。」','「拴日石是用整塊岩石鑿出來的。」','「卡斯蒂略金字塔四面加起來 365 階，剛好一年。」','「春分那天，階梯邊會出現一條光影的蛇。」','「往警衛室走，那裡看出去最漂亮。」','「站在基督像腳下，整個海灣都看得到。」']};
function ramTalk(mb){swing();mobSound(mb,1);const L=RAMSY[mb.type];toast(L[Math.random()*L.length|0]);glowBurst(mb.p.x,mb.p.y+2,mb.p.z,0xffe0a0,4,.6);return true}
const ramMan=(P,col,hat)=>({P2,m,mat,mats,pivot,legs,root})=>{const s=mat(col[Math.random()*col.length|0]),t=mat([0x2c3448,0x4a4038,0x30303a][Math.random()*3|0]),k=mat(0x201814),h2=mat(hat[Math.random()*hat.length|0]);mats.push(s,t,k,h2);for(const q of[-1,1]){const p=pivot(q*.14,.75,0);boxM(.24,.75,.26,t,0,-.37,0,p);legs.push(p);boxM(.17,.62,.22,P?s:m,q*.38,1.06,.04,root)}boxM(P?.72:.56,P?.62:.74,P?.46:.32,s,0,P?1.16:1.1,0,root);if(P){boxM(.74,.07,.48,h2,0,.98,0,root);boxM(.74,.07,.48,h2,0,1.2,0,root)}else boxM(.12,.5,.03,h2,0,1.18,.17,root);const h=pivot(0,1.48,0);P2.head=h;boxM(.44,.44,.42,m,0,.22,0,h);boxM(.48,.14,.46,k,0,.4,-.03,h);if(P){boxM(.62,.05,.6,h2,0,.46,0,h);boxM(.36,.2,.34,h2,0,.56,0,h)}for(const q of[-1,1])boxM(.07,.08,.03,k,q*.11,.23,.22,h);boxM(.15,.04,.03,k,0,.08,.22,h)};
Object.assign(MOBDEF,{ramny:{name:'紐約客',hp:20,w:.6,h:1.8,speed:1.3,body:0xe0b48c,drops:[],sound:[320,280],use:ramTalk,mk:ramMan(0,[0x3a5a88,0x8a3838,0x4a6a4a,0xc8b890,0x585868],[0xd03838,0xf0f0f0,0xe0b040])},ramnp:{name:'安地斯人',hp:20,w:.7,h:1.9,speed:1.1,body:0xb87850,drops:[],sound:[360,300],use:ramTalk,mk:ramMan(1,[0xc83a50,0x3a70c0,0xe08030,0x7a3a90],[0xf0d040,0x40a060,0x5a3a28])}});
Object.assign(BCW,{ramny:'真實比例・美國的街道和步道',ramnp:'真實比例・中南美的馬丘比丘和金字塔'});TAPFRIEND.add('ramny').add('ramnp');
// 人只出現在附近的鋪面上，走遠就由遊戲自己收掉
function ramFolk(T,at,k,max,ok){const u=P.p.x-THX,w=P.p.z-T.Z,n=mobs.filter(m=>m.type===k).length;if(n>=max)return;for(let q=0;q<6;q++){const A=Math.random()*6.283,r=10+Math.random()*26,U=Math.floor(u+Math.cos(A)*r),W=Math.floor(w+Math.sin(A)*r),x=THX+U,z=T.Z+W;if(!loadedAt(x,z))continue;const c=at(U,W);if(!ok(c,U,W))continue;const Y=chunks.get(K(x>>4,z>>4)).hmap[(x&15)+(z&15)*CS];if(Y>RAMG+c[0]+2)continue;const m=spawnMob(k,x+.5,Y+.05,z+.5);if(m)m.home=[x+.5,Y,z+.5];return}}
ramT.spawn=()=>ramFolk(ramT,ramAt,'ramny',9,c=>c[2]===1&&c[0]===0&&c[1]!==ROAD&&c[1]!==ROADL&&c[1]!==ROADL+1);
ramT2.spawn=()=>{ramLSpawn();ramFolk(ramT2,ramLAt,'ramnp',4,(c,U,W)=>c[2]===1&&(U>300||U<-280||Math.hypot(U,W)<220))};
