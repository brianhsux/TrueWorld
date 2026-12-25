'use strict';
/* 真實比例：韓國（korea1）與關西（kansai1）。1 格 = 1 公尺，地面 G=12。
   木造建築的轉向、屋簷、殿堂用 nippon.js 的 ja* 和 realchina.js 的 rcn* 零件 */
const RKG=12,rkoMod=(a,b)=>((a%b)+b)%b,rkoBox=(u,w,a,b)=>Math.max(Math.abs(u)-a,Math.abs(w)-b);
let rkoFv=0;
/* 橢球：雕像用 */
const rkoEll=(q,x,y,z,a,b,c,k)=>{for(let i=Math.floor(x-a);i<=x+a;i++)for(let j=Math.floor(y-b);j<=y+b;j++)for(let l=Math.floor(z-c);l<=z+c;l++)if(((i-x)/a)**2+((j-y)/b)**2+((l-z)/c)**2<=1.04)q(i,j,l,typeof k==='function'?k(i,j,l):k)};
/* 坐佛（面朝 +w）：s=1 時像高約 15 */
function rkoBud(q,y0,s,K,H,K2){const e=(x,y,z,a,b,c,k=K)=>rkoEll(q,x*s,y0+y*s,z*s,a*s,b*s,c*s,k);e(0,1.7,1,6.4,1.9,4);for(const m of[-1,1]){e(m*4.8,1.6,2.2,2.9,1.8,3);e(m*4.4,6.3,.2,1.5,3.3,1.8);e(m*3.4,4,2.4,1.6,1.2,2.4)}e(0,6,-.4,3.9,4.7,2.7);e(0,8.6,-.3,4.6,1.7,2.3);e(0,10.4,0,1.4,1.4,1.4);e(0,12.2,.4,2.3,2.7,2.3);e(0,13.2,-.3,2.7,2.1,2.6,H);e(0,15,-.2,1.3,1.1,1.3,H);
 if(s>.8){const S=K2||K;q.box(-3,y0+13,-3,3,y0+14,2,H);q.box(-2,y0+12,-3,2,y0+15,2,H);q.box(-1,y0+16,-1,1,y0+16,1,H);q.box(-3,y0+10,0,3,y0+12,1,S);q.box(-1,y0+9,0,1,y0+9,2,S);ncPic(q,-2,y0+10,3,['.hhh.','hhhhh','hsgsh','seses','ssrss','.sss.'],{h:H,s:S,g:GOLDL,e:TERRA+3,r:TERRA});q.box(-4,y0+6,4,-3,y0+9,4,S);q(-4,y0+10,4,S);q.box(3,y0+4,4,4,y0+4,6,S)}}
/* 一段有屋頂的迴廊：從 (u0,w0) 到 (u1,w1)，要沿著軸線。side 1／-1 是牆在哪一邊，0 兩邊都開 */
function rkoCor(q,u0,w0,u1,w1,y,o={}){const U=u0!==u1,n=Math.abs(U?u1-u0:w1-w0),s=Math.sign(U?u1-u0:w1-w0),P0=o.p||JAR,h=o.h||4,b=o.b||2,f=(i,Y,k,b0)=>U?q(u0+s*i,y+Y,w0+k,b0):q(u0+k,y+Y,w0+s*i,b0);
 for(let i=0;i<=n;i++){for(let k=-b;k<=b;k++){f(i,0,k,o.f||SBRICK);for(let Y=1;Y<=h;Y++)f(i,Y,k,AIR);const c=i%4===0;if(Math.abs(k)===b){if(o.side&&k===o.side*b)for(let Y=1;Y<=h;Y++)f(i,Y,k,c||Y===h||Y===1?P0:Y===3&&i%4===2&&o.l?o.l:o.w||JAW);else{if(c)for(let Y=1;Y<=h;Y++)f(i,Y,k,P0);f(i,h,k,P0)}}}
  for(let k=-b-1;k<=b+1;k++){const Y=h+1+Math.round((b+1-Math.abs(k))*.7);f(i,Y,k,o.k||KWARA);if(Math.abs(k)<=b)f(i,Y-1,k,o.un||P0)}f(i,h+2+Math.round((b+1)*.7),0,o.e||KWARA);if(i%8===4)f(i,h,0,GLOW)}}
/* 現代街區：馬路 12 格、每塊 4×2 戶。L(U,W,a,b) 回答這塊地能不能蓋；o.h 樓高倍率、o.ko 韓國樣式 */
function rkoCity(u,w,set,Y,L,o={}){const PU=72,PW=52,rd=12,x=rkoMod(u,PU),z=rkoMod(w,PW);if(rkoFv){set(Y,BXCO+1);return}
 if(x<rd||z<rd){const X=x<rd,Z=z<rd,t=X?x:z,l=X?z:x;if(!(X&&Z)&&(t<2||t>9)){set(Y,BXCO+1);if((t===1||t===10)&&l%20===16){for(let y=1;y<6;y++)set(Y+y,LPOST);set(Y+6,GLOW)}return}if(!(X&&Z)&&(l>=rd+1&&l<=rd+3||l>=(X?PW:PU)-3)&&t>1&&t<10&&t%2===0){set(Y,BXCO);return}set(Y,!(X&&Z)&&(t===5||t===6)&&l%6<3?(t===5?ROADL+1:ROAD):ROAD);return}
 const LW=15,LD=20,i=(x-rd)/LW|0,a=x-rd-i*LW,j=z-rd<LD?0:1,b=j?PW-1-z:z-rd,U=u-a,W=w-(z-rd)+j*LD,q=hash(U,5,W),q2=hash(U,6,W),q3=hash(U,8,W);set(Y,BXCO+1);
 if(!L(U,W,LW-1,LD-1)||q3<.06){set(Y,GRASS);if(hash(u,9,w)<.2)set(Y+1,hash(u,4,w)<.3?BUSH:TALLGRASS);return}
 if(a===14||b>17)return;const nf=Math.max(2,Math.round((3+q*q*13)*(o.h||1))),st=q2*5|0,H1=nf*3+2,e=a===0||a===13,f=b===0||b===17,C=o.ko?[BXCO,BRICK,BXCO+1,CALCITE,TERRA+1,BXCO][q3*6|0]:[BXCO+1,BXCO,BXCO+2,TERRA+1,BRICK,CALCITE,BXCO+1][q3*7|0];set(Y,BXCO+2);
 if(e||f)for(let y=1;y<=H1;y++){const s=(y-5)%3;let k=C;if(y<5)k=y===4?[BXCO+4,BXCO+6,BXCO+9,BXCO+7,BXCO,BXCO+5][(q3*37|0)%6]:e&&a?C:f&&(a===6||a===7)&&y<4?AIR:f?(hash(a>>1,y,U)<.6?LITW:GLASS):C;else if(st===0)k=s&&(e?b%5===2:a%3)?hash(U+a,y/3|0,W+b)<.2?LITW:TGLS:C;else if(st===1)k=s?(e?C:TGLS):C;else if(st===2)k=s===0?BXCO+2:hash(U+(a>>1),y/3|0,W+(b>>1))<.16?LITW:TGLS;else if(st===3)k=f?(s===0?C:s===1?BXCO:a%5===0?C:hash(U+(a/5|0),y/3|0,W)<.3?LITW:GLASS):C;else k=s===1&&(e?b%4===1:a%4===1||a%4===2)?hash(U+a,y,W)<.25?LITW:TGLS:C;set(Y+y,k)}
 else{set(Y+4,a%4===2&&b%5===2?GLOW:BXCO);for(let y=7;y<H1;y+=3)set(Y+y,BXCO+1)}
 set(Y+H1+1,e||f?C:BXCO+2);if(!e&&!f&&a>3&&a<8&&b>4&&b<9)for(let y=2;y<5;y++)set(Y+H1+y,o.ko&&q<.5?BXCO+7:BXCO+1);
 if(f&&a>9&&a<13&&q>.35&&st!==2)for(let y=6;y<=Math.min(H1,18);y++)set(Y+y,y%4===2?GLOW:[BXCO+4,BXCO+9,BXCO+7,BXCO+5,BXCO+6][q2*61%5|0])}
/* 町家街：木格子、二樓白牆、黑瓦 */
function rkoMachi(u,w,set,Y,L){const PU=52,PW=36,rd=8,x=rkoMod(u,PU),z=rkoMod(w,PW);if(rkoFv){set(Y,SBRICK);return}if(x<rd||z<rd){set(Y,hash(u,2,w)<.3?STONE:SBRICK);if(x===1&&z===20){for(let y=1;y<3;y++)set(Y+y,LPOST);set(Y+3,CHOJI)}return}
 const LW=11,LD=14,i=(x-rd)/LW|0,a=(x-rd)-i*LW,j=z-rd<LD?0:1,b=j?PW-1-z:z-rd,U=u-a,W=w-(z-rd)+j*LD,q=hash(U,5,W),q2=hash(U,6,W);if((i+1)*LW>PU-rd||!L(U,W,LW-1,LD-1)||q<.07){set(Y,GRASS);if(hash(u,9,w)<.25)set(Y+1,hash(u,4,w)<.3?BUSH:TALLGRASS);return}
 if(b>11){set(Y,b===12?COBBLE:GRASS);if(b===13&&hash(u,3,w)<.4)set(Y+1,BUSH);return}const e=a===0||a===10,f=b===0,g=b===11,wd=q2<.5?BXWD+9:BXWD+8,H2=q<.3?6:7;set(Y,b<4?STONE:TATAM);if(e||f||g){for(let y=1;y<=H2;y++)set(Y+y,e&&!f&&!g?(y<4?wd:BXCO):f?(a===5&&y<3?AIR:y===4?KWARA:y<4?(a%2?wd:a===2||a===8?SHOJI:wd):y===6&&a%3!==1?(a%2?LITW:wd):e?wd:BXCO):(a===3&&y<3?AIR:y<4?wd:BXCO))}else{set(Y+4,wd);if(a===5&&b===5)set(Y+3,CHOJI);if(b===5&&a===8)set(Y+1,DTAB)}
 const r=Math.round(Math.min(b,11-b)*.55);set(Y+H2+1+r,KWARA);if(b===5||b===6)set(Y+H2+2+r,KWARA);if(f&&(a===3||a===7)&&q2>.6)set(Y+3,CHOJI)}
/* 這塊地是不是整塊平、同一種、又不在地標裡 */
const rkoLots=(col,T)=>{const M=new Map();return t=>(U,W,a,b)=>{const key=(U*4096+W)*16+t;let v=M.get(key);if(v==null){v=1;for(const x of[0,a>>1,a])for(const y of[0,b>>1,b]){const c=col(U+x,W+y);if(c[1]!==t||c[0]!==RKG||T().all.some(m=>m.lx?rkoBox(U+x-m.u,W+y-m.w,...m.lx)<=2:Math.hypot(U+x-m.u,W+y-m.w)<=(m.br&&!m.nf&&m.br||m.r)+4))v=0}if(M.size>9000)M.clear();M.set(key,v)}return v}};
/* 樹：松樹、闊葉樹、柳樹 */
const rkoPin=(put,u,h,w,th)=>{for(let y=1;y<=th;y++)put(u,h+y,w,BXWD+8,1);for(const[dy,r]of[[0,3.1],[1,2.4],[2,1.2],[-3,2]])for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++)if(a*a+c*c<=r*r&&hash(u+a,dy+9,w+c)<.88)put(u+a,h+th+dy,w+c,PINE)},
 rkoWil=(put,u,h,w)=>{for(let y=1;y<=5;y++)put(u,h+y,w,LOG,1);for(let a=-4;a<=4;a++)for(let c=-4;c<=4;c++){const d=Math.hypot(a,c);if(d>4.2)continue;put(u+a,h+7-(d>3?1:0),w+c,LEAVES);if(d<3)put(u+a,h+8,w+c,LEAVES);if(d>2.8&&hash(u+a,3,w+c)<.6)for(let y=3+(hash(u+a,4,w+c)*3|0);y<6;y++)put(u+a,h+y,w+c,LEAVES)}};
/* ======== 韓國 ========
   慶會樓 34.4×28.5×21.5、池 128×113、48 根石柱（7×5 間，查到）；首爾塔 塔身 135.7＋天線 101＝236.7，立在南山頂
   佛國寺 多寶塔 10.4、釋迦塔 8.2（含相輪 10.75）、青雲橋白雲橋 33 階（查到）；水原華城 城牆 4～6（查到）、華虹門七個拱
   城山日出峰 高 182、火山口直徑約 600；石頭爺爺 平均約 1.8
   首爾的景福宮勤政殿在「吳哥、吉隆坡、首爾」那幅畫裡，這裡蓋的是它西北邊的慶會樓 */
const RKKH=[-60,-60],RKBC=[196,-200],RKNS=[560,-450],RKBG=[-620,70],RKJA=[0,330],RKHH=[200,322],RKYG=[872,300],RKJJ=[-330,590],RKIL=[-675,1000];let rkoAT=null;
const RKAL=[[560,-450,430,200],[-60,-640,340,190],[330,-760,300,120],[-620,-260,290,130],[-920,60,240,120],[-420,-620,260,110],[960,-420,260,120],[-250,392,150,46],[560,560,190,54],[-900,420,230,80],[720,300,110,28],[900,-60,200,60]];
/* 路：最後一個數字 5 石板、9 柏油、10 泥土；山上的路跟著山坡走 */
const RKAR=[[0,170,0,322,5,9],[0,345,0,480,4,10],[0,480,-330,520,4,10],[-330,520,-330,575,4,10],[0,480,430,470,4,10],[430,470,690,300,4,10],[690,300,776,300,3,5],[-330,30,-430,130,4,9],[-430,130,-620,160,4,9],[-620,160,-620,115,5,5],[395,-275,545,-432,3,5],[300,-190,395,-275,4,9]];
const rkoHb=w=>26*sm(-70,-290,w),rkoHk=(u,w)=>u>=118&&u<=304&&w<=-62&&w>=-306,rkoWz=u=>330+16*Math.sin((Math.abs(u)-40)/60)*(u<-44?sm(44,120,-u):0),rkoHan=u=>234+10*Math.sin(u/140);
/* 日出峰：外圈是陡崖，北邊有一條步道上到火山口邊 */
const RKIU=[.653,-.758];function rkoIl(u,w){const a=u-RKIL[0],b=w-RKIL[1],r=Math.hypot(a,b);if(r>480)return 0;const c=(a*RKIU[0]+b*RKIU[1])/(r||1),A=Math.atan2(b,a),pk=165+17*Math.sin(A*9)*Math.sin(A*4+1)*(1-sm(.9,.99,c))+N.c.n2(u/9,w/9)*7*(1-sm(.93,.99,c));if(r<285)return 84+(pk-84)*sm(120,285,r)**1.6;const L=60+130*sm(.55,.95,c);return Math.max(0,pk*(1-(r-285)/L))}
/* 種類：0 草地田野、1 首爾街區、2 韓屋村、3 山林、4 水、5 石板、6 玄武岩、7 城牆、8 宮裡的沙地、9 柏油、10 泥土路、11 日出峰、12 沙灘、13 岩石 */
const rkoAM=new Map();function rkoA(u,w){const key=(u+2000)*8192+w+2000;let c=rkoAM.get(key);if(c)return c;let h=0,t=0,x=0;for(const[a,b,r,H0]of RKAL){const d=((u-a)**2+(w-b)**2)/(r*r);if(d<1)h=Math.max(h,H0*(1-d)**1.7)}
 const R=Math.hypot(u,w),nz=N.a.n2(u/40,w/40)*9;let sea=clamp(Math.max(w-642+nz-(u>-420&&u<-240?22:0),w>120?u-842+nz:u-1010+nz*3)/9,0,1);if(w<110&&w>40&&u>842)sea=Math.max(sea,clamp((w-40)/70,0,1)*clamp((u-880)/30,0,1));
 if(R>1180&&w<560&&u<700){const k=sm(1180,1360,R)*(60+N.b.n2(u/70,w/70)*34);h=Math.max(h,k)}if(h>1){t=3;h+=(N.b.n2(u/60,w/60)*9+N.c.n2(u/24,w/24)*4)*Math.min(1,h/40)}
 if(rkoHk(u,w)){h=rkoHb(w);t=2}else if(u>70&&u<350&&w<-30&&w>-350){const d=Math.max(118-u,u-304,w+62,-306-w,0);h=Math.max(h,rkoHb(clamp(w,-306,-62))*(1-sm(0,42,d)));t=h>1?3:t}
 h=thmFlat(rkoAT,u,w,h+RKG,40);const near=rkoAT.all.some(m=>!m.nf&&Math.hypot(u-m.u,w-m.w)<=m.r);if(h<RKG+1.2&&t===3)t=0;
 const il=w>480?rkoIl(u,w):0,yx=rkoBox(u-RKYG[0],w-RKYG[1],34,40)+N.c.n2(u/9,w/9)*3;
 if(yx<=0){h=RKG+6;t=13}else if(yx<3&&u>830){h=RKG+3;t=13}else if(il>1){h=RKG+il;t=11}
 else if(!near){if(u>808&&u<842&&w>200&&w<420)sea=Math.max(sea,clamp((u-808)/5,0,1));const riv=clamp((33+N.c.n2(u/26,w/26)*3-Math.abs(w-rkoHan(u)))/5,0,1)*(u>-1100?1:0),st=w>250&&Math.abs(u-190)<=(Math.abs(w-330)<40?14:9)?1:0,s=Math.max(sea,riv,st);
  if(s>0){h=h*(1-s)+(RKG-(st&&!riv&&!sea?3:6))*s;if(h<RKG-.4)t=4;else if(sea>0&&t!==3)t=u<-200?6:12}}
 if(t!==4&&t!==11&&t!==13&&il<=1){// 城牆跟著山坡走
  const z=w-rkoWz(u);if(u>=-330&&u<=262&&z>=-2&&z<=8&&t!==4){h=Math.round(h)+(z<=3?5:Math.max(0,8-z));t=7;x=z}
  else if(t!==2){let r=-1;for(const[a,b,x1,y1,q,k]of RKAR){const l=(x1-a)**2+(y1-b)**2,f=clamp(((u-a)*(x1-a)+(w-b)*(y1-b))/l,0,1);if(Math.hypot(u-a-f*(x1-a),w-b-f*(y1-b))<=q+.4){r=k;break}}
   if(r>=0&&!(near&&r!==5)){t=r}else if(t===0&&!near&&h<=RKG+.8&&u>-330&&u<520&&w>-330&&w<186&&rkoBox(u-RKKH[0],w-RKKH[1],88,84)>0){t=1}}}
 if(rkoBox(u-RKKH[0],w-RKKH[1],88,84)<=0){t=8;h=RKG}
 if(t===5&&Math.abs(w-300)<=3&&u>772&&u<812)h=RKG+4+18*clamp((808-u)/36,0,1);if(u>=772&&u<=808&&Math.abs(w-300)<=3){t=5;h=RKG+4+18*(808-u)/36}
 c=[clamp(Math.round(h),4,440),t,x];if(rkoAM.size>300000)rkoAM.clear();rkoAM.set(key,c);return c}
const rkoAL=rkoLots(rkoA,()=>rkoAT);
/* 北村：巷子順著坡往上，每戶一塊 16×17 的平台，ㄱ 字形的韓屋圍著院子 */
function rkoHnk(u,w,set,h){const X=u-118,Z=-62-w,PX=37,x=rkoMod(X,PX),i=Math.floor(X/PX),zz=rkoMod(Z,76),k=Math.floor(Z/76),r0=hash(u,2,w);if(rkoFv){set(h,SBRICK);return}
 if(x<5||zz>=72||i>4){set(h,x===2&&zz<72?BXCO+1:r0<.35?STONE:SBRICK);for(let y=h+1;y<h+3;y++);if(x===0&&Z%24===12&&zz<72){for(let y=1;y<4;y++)set(h+y,LPOST);set(h+4,GLOW)}return}
 const B=x>=21,a=B?36-x:x-5,j=zz/18|0,z=zz-j*18,wc=-62-(k*76+j*18+9),H0=RKG+Math.round(rkoHb(wc)),q=hash(i*2+(B?1:0),j+k*5,77),C=[JAW,JAW,BXCO+1,TERRA+1][q*4|0];
 for(let y=Math.min(h,H0)-1;y<=H0;y++)set(y,a===0||z===0||z===17?(hash(u,y,w)<.4?COBBLE:STONE):DIRT);for(let y=H0+1;y<=h+1;y++)set(y,AIR);
 if(z===17){for(let y=1;y<=2;y++)set(H0+y,y===1?STONE:BRICK);set(H0+3,KWARA);return}
 const dA=z>=8?Math.min(z-8,16-z,a,15-a):-1,dB=a>=8?Math.min(a-8,15-a,z,16-z):-1,d=Math.max(dA,dB);
 if(d<0){// 院子和圍牆，巷子這邊有小門
  if(a===0){const g=z===4||z===5;if(g){set(H0,STONE);set(H0+3,RKWD);set(H0+4,KWARA)}else{set(H0+1,STONE);set(H0+2,z%2?BRICK:BXCO+1);set(H0+3,KWARA);if(z===3||z===6){set(H0+3,RKWD);set(H0+4,KWARA)}}return}
  if(z===0){set(H0+1,STONE);set(H0+2,BRICK);set(H0+3,KWARA);return}set(H0,SANDSTONE);if(a===3&&z===2)set(H0+1,BARREL);else if(a===4&&z===2)set(H0+1,BARREL);else if(a===2&&z===7&&q>.5)set(H0+1,BUSH);return}
 const y1=4+Math.round(d*.75),top=H0+y1;set(top,d===0?((a+z)&1?KWARA:BXCO+2):KWARA);if(d>0&&d<4)set(top-1,d===1?RKWD:KWARA);if(d>=3)set(top+1,BXCO+2);
 if(d===0){set(H0,STONE);return}set(H0,d===1?STONE:JAP);if(d===1){const m=z>=8&&(z===9||z===15)?a:z;const dr=z===9&&a===5||a===9&&z===5;for(let y=1;y<4;y++)set(H0+y,dr&&y<3?AIR:m%3===0?RKWD:y===1?(C===JAW?BXCO+1:C):y===2?(m%3===1?SHOJI:LITW):C)}else if(d===3&&a%4===0)set(H0+3,GLOW)}
function rkoAcol(u,w,set){const G=RKG,[h,t,x]=rkoA(u,w),q=hash(u,71,w);set(0,BEDROCK);const rock=t===13||t===6,y0=Math.max(1,h-3);
 for(let y=1;y<h;y++)set(y,t===7&&y>h-6?(x===-2?jaStn(u,y,w):DIRT):t===11?((y>>1)%5===0?BXCO+2:STONE):rock?(t===6?BASALT:STONE):y>=y0?(t===4||t===12?SAND:DIRT):STONE);
 set(h,[GRASS,0,STONE,GRASS,SAND,q<.3?STONE:SBRICK,q<.55?BASALT:q<.8?SAND:STONE,x<=-2?SBRICK:x<=3?(q<.5?STONE:SANDSTONE):GRASS,SANDSTONE,ROAD,q<.3?DIRT:SANDSTONE,GRASS,SAND,q<.3?COBBLE:STONE][t]||GRASS);
 if(t===4){for(let y=h+1;y<G;y++)set(y,WATER);if(Math.abs(u)<=7&&w<290&&w>190){const d=Math.abs(u);set(G,d<6?ROAD:BXCO+1);if(d===7){set(G+1,BXPN+1);if(rkoMod(w,12)===0){for(let y=1;y<6;y++)set(G+y,LPOST);set(G+6,GLOW)}}if(rkoMod(w,16)<2&&d<6)for(let y=h;y<G;y++)set(y,BXCO+1)}return}
 if(t===1){rkoCity(u,w,set,G,rkoAL(1),{ko:1,h:1.1});return}if(t===2){rkoHnk(u,w,set,h);return}
 if(t===7){if(x===-2){set(h+1,SBRICK);if(rkoMod(u,7))set(h+2,rkoMod(u,7)===3?AIR:SBRICK);if(rkoMod(u,7))set(h+3,KWARA)}return}
 if(t===9){if(rkoMod(u+w,6)<3&&Math.abs(u)<.5&&w>100)set(h,ROADL);return}if(t===8){const k=rkoBox(u-RKKH[0],w-RKKH[1],72,64);if(k>0&&k<11&&Math.abs(u-RKKH[0])>5&&!(u>RKKH[0]+70&&Math.abs(w-RKKH[1]+7)<13)){set(h,GRASS);if(q<.05)set(h+1,TALLGRASS);else if(q<.07)set(h+1,BUSH)}return}
 if(t===11){const r=Math.hypot(u-RKIL[0],w-RKIL[1]),c=((u-RKIL[0])*RKIU[0]+(w-RKIL[1])*RKIU[1]),s=Math.abs((u-RKIL[0])*RKIU[1]-(w-RKIL[1])*RKIU[0]);if(c>270&&s<=3){for(let y=h-2;y<=h;y++)set(y,s===3?STONE:SBRICK);if(s>2.4&&(u+w)%3===0)set(h+1,FENCE);return}
  const e=rkoA(u+1,w)[0]-rkoA(u-1,w)[0],f=rkoA(u,w+1)[0]-rkoA(u,w-1)[0];if(Math.abs(e)+Math.abs(f)>5||r>285&&q<.12){set(h,hash(u,h>>2,w)<.4?BXCO+2:STONE);return}if(q<.3)set(h+1,TALLGRASS);return}
 if(thmNear(rkoAT,u,w,0)||t===5||t===10||rock||t===12)return;
 if(t===3&&h>G+90&&N.c.n2(u/15,w/15)>.32){set(h,STONE);return}
 if(t===0&&h===G&&(u<-330||w>380)&&!thmNear(rkoAT,u,w,14)){// 稻田、綠茶、油菜花
  const a=rkoMod(u,34),b=rkoMod(w,24),k=hash(Math.floor(u/34),12,Math.floor(w/24));if(k<.72){if(a<2||b<2)return;if(k<.25){set(h,WATER);return}if(k<.5){set(h+1,TALLGRASS);return}if(k<.62){if(b%3)set(h+1,WFL+4);return}if(b%4<2)set(h+1,LEAVES);return}}
 if(q<(t===3?.13:.08))set(h+1,TALLGRASS);else if(q<.086)set(h+1,WFL+(q*4000|0)%6);else if(t===3&&q<.2)set(h+1,FERN)}
function rkoAtree(u,w,put){const q=hash(u,7,w);if(q>.024)return;const[h,t]=rkoA(u,w);if(t!==0&&t!==3||q>(t===3?(h>130?.012:.021):.0022)||thmNear(rkoAT,u,w,5)||rkoBox(u-RKYG[0],w-RKYG[1],70,60)<0)return;for(const[a,b]of[[4,0],[-4,0],[0,4],[0,-4]]){const k=rkoA(u+a,w+b)[1];if(k!==0&&k!==3)return}const v=hash(u,3,w),k=hash(u,11,w);
 if(k<.55)rkoPin(put,u,h,w,6+(v*5|0));else jaSak(put,u,h,w,5+(v*3|0),k<.68?MPL:k<.8?MPL+1:k<.9?MPL+2:LEAVES)}
const RKKR={k:KWARA,k2:KWARA,r:BXCO,gb:BRICK,pw:1.3,un:BXCO+7,ed:BXCO+2},RKN=BXCO+7,RKHO={c:JAR,wl:RKN,dr:RKN,lt:SHOJI,b1:RKN,b2:JAR,b3:RKN},RKAB={
 // 慶會樓：128×113 的方池，48 根石柱撐起 34×28 的大樓閣
 kyhr(p){for(let u=-66;u<=66;u++)for(let w=-58;w<=58;w++){const e=rkoBox(u,w,64,56);if(e>0){p(u,0,w,BXCO+1);continue}if(e===0){p.box(u,-4,w,u,0,w,BXCO+1);continue}p(u,-4,w,STONE);for(let y=-3;y<0;y++)p(u,y,w,WATER);p(u,0,w,AIR)}
  const q=jaQ(p,24,0,0),S=BXCO+1;q.box(-23,-4,-20,23,0,20,STONE);q.box(-22,1,-19,22,1,19,S);q.box(-21,1,-18,21,1,18,SBRICK);for(let u=-22;u<=22;u++)for(const w of[-19,19])if(u%2===0)q(u,2,w,BXWA+1);for(let w=-19;w<=19;w++)if(w%2===0)q(-22,2,w,BXWA+1);
  const X=[-17,-12,-7,-2,2,7,12,17],Z=[-14,-8,-3,3,8,14];for(const u of X)for(const w of Z){const o=Math.abs(u)===17||Math.abs(w)===14;q.box(u,2,w,u,6,w,o?S:BXCO);q.box(u,8,w,u,13,w,JAR)}
  q.box(-18,7,-15,18,7,15,JAP);for(let u=-18;u<=18;u++)for(let w=-15;w<=15;w++)if(Math.max(Math.abs(u)-18,Math.abs(w)-15)===0){q(u,7,w,JAR);q(u,8,w,FENCE)}for(let u=-16;u<=16;u+=4)for(let w=-13;w<=13;w+=4)q(u,7,w,GLOW);q.box(-8,8,-6,8,8,6,JAP);
  for(let u=-17;u<=17;u++)for(let w=-14;w<=14;w++){const f=Z.includes(w),g=X.includes(u);if(f||g){q(u,13,w,RKN);if(Math.abs(u)===17||Math.abs(w)===14)q(u,12,w,rkoMod(u+w,4)===0?BXCO+9:RKN)}q(u,14,w,u%5===0&&w%5===0?GLOW:(u%3===0||w%3===0)?RKN:JAR)}
  rcnRoof(q,14,22,19,9,{...RKKR,g:14,lift:2});q.box(-3,11,15,3,13,15,JAK);ncPic(q,-2,12,16,['g.g.g'],{g:GOLDL});
  // 樓下往樓上的木梯
  q.box(10,7,-1,15,7,1,AIR);q.box(10,8,-1,15,8,1,AIR);for(let i=0;i<6;i++)for(let w=-1;w<=1;w++)q.st(15-i,2+i,w,BXST,1);for(const w of[-2,2])for(let u=10;u<=15;u++)q(u,8,w,FENCE);
  // 東邊三座石橋
  for(const w of[-14,0,14])for(let u=22;u<=41;u++){for(let a=-2;a<=2;a++){q(u,0,w+a,S);q(u,-1,w+a,S);q(u,1,w+a,u<26?SBRICK:AIR)}if(u<41)for(const a of[-3,3]){q(u,0,w+a,BXCO);if(u%3===0)q(u,1,w+a,BXCO)}if(u%5===0)for(const a of[-2,2])q.box(u,-4,w+a,u,-1,w+a,S)}for(const w of[-14,0,14])for(let a=-2;a<=2;a++){q(23,2,w+a,AIR);q(22,2,w+a,AIR)}
  // 西邊兩座種松樹的小島、池邊的柳樹和宮牆
  for(const w of[-24,24]){for(let u=-46;u<=-30;u++)for(let y=w-8;y<=w+8;y++)p.box(u,-4,y,u,0,y,rkoBox(u+38,y-w,7,7)>0?BXCO+1:GRASS);for(const[a,b]of[[-42,-4],[-35,3],[-41,4]])jaPine(p,a,0,w+b,6)}
  const wl=(a,b,c,d)=>{for(let u=a;u<=c;u++)for(let w=b;w<=d;w++){p.box(u,1,w,u,4,w,(u+w)%6===0?BXCO+1:BRICK);p(u,1,w,STONE);p(u,5,w,KWARA)}};wl(-84,-80,84,-80);wl(-84,-80,-84,80);wl(84,-80,84,-18);wl(84,-10,84,-4);wl(84,4,84,80);wl(-84,80,-6,80);wl(6,80,84,80);for(const[a,b,r]of[[84,0,3],[84,-14,3],[0,80,0]]){const g=jaQ(p,a,0,b,r);for(const s of[-4,4])g.box(s,1,-1,s,5,1,JAR);g.box(-4,5,-1,4,6,1,RKN);g.box(-3,1,-1,3,4,1,AIR);jaRoof(g,6,3,7,{h:3,g:5,e:BXCO})}
  for(const[u,w]of[[-74,-68],[-74,-30],[-74,20],[-74,64],[-20,-69],[30,-69],[-40,69],[34,69],[74,60],[74,-66]])rkoWil((a,y,b,k)=>p(a,y,b,k),u,0,w);p.chest(24,2,-8,5,1);p.chest(30,8,10,2,2);p.chest(-78,1,0,1,0)},
 bukc(p){p.chest(-2,1,-3,1,1);p(2,1,2,LPOST);p(2,2,2,LPOST);p(2,3,2,CHOJI)},
 // 南山首爾塔：塔身 136、天線到 237。塔底廣場有掛滿鎖頭的欄杆和八角亭
 nams(p){const C=BXCO+1,W=BXCO;p.disc(0,0,0,34,(a,c)=>Math.hypot(a,c)%6<1?BXCO+1:SBRICK);p.disc(0,1,0,34.4,(a,c)=>hash(a,1,c)<.5?FENCE:[BXCO+4,BXCO+6,BXCO+9,BXCO+11,BXCO+7,BXCO+5,FENCE][hash(a,2,c)*7|0],33.2);
  for(let y=1;y<=12;y++)p.disc(0,y,0,y<7?13:10,(a,c)=>{const r=y<7?13:10,d=Math.hypot(a,c);if(y===6||y===12)return W;return d>r-.7?(c>0&&Math.abs(a)<2&&y<4?AIR:y%6===1?C:(Math.round(Math.atan2(c,a)*10)%4)?TGLS:W):AIR});for(let a=0;a<8;a++)for(const[r,y]of[[9,6],[7,12]])p(Math.round(Math.cos(a*.785)*r),y,Math.round(Math.sin(a*.785)*r),SPLAMP);
  for(let y=1;y<=112;y++){const r=y<30?5.4-y*.03:4.4-Math.min(1,(y-30)/60);p.disc(0,y,0,r,(a,c)=>{const d=Math.hypot(a,c);return d>r-1.1?(Math.abs(a)<1&&y>12&&y%4<3?TGLS:W):AIR})}for(const y of[1,2])for(const s of[-1,1]){p.box(-1,y,3,1,y,6,AIR)}
  // 上面的展望層：一層比一層大的白色圓盤
  const dk=(y,r,n,k)=>{p.disc(0,y,0,r,W);for(let i=1;i<=n;i++)p.disc(0,y+i,0,r,(a,c)=>Math.hypot(a,c)>r-.7?(i===1&&k?k:i===n?W:GLASS):AIR);for(let a=0;a<8;a++)p(Math.round(Math.cos(a*.785)*(r-3)),y+n+1,Math.round(Math.sin(a*.785)*(r-3)),SPLAMP)};for(let y=104;y<=112;y++)p.disc(0,y,0,4+(y-104)*.7,C);
  dk(113,10,4,C);dk(118,11,4,0);dk(123,11,4,0);dk(128,10,4,C);p.disc(0,133,0,10,W);p.disc(0,134,0,8,C);p.disc(0,135,0,6,C);p.disc(0,136,0,5,W);for(const[y,r]of[[118,12],[128,12]])p.disc(0,y,0,r,(a,c)=>(a+c)&1?GLOW:C,r-1);for(const[y,r]of[[118,11],[123,11],[128,10]])for(let a=0;a<8;a++)p(Math.round(Math.cos(a*.785)*(r-3)),y,Math.round(Math.sin(a*.785)*(r-3)),SPLAMP);
  for(let y=137;y<=237;y++){const o=y<165?2:y<196?1:0,k=((y-137)/12|0)&1?W:JAV;if(o){for(const s of[-o,o])for(const t of[-o,o])p(s,y,t,k);if(y%4===0)for(let i=-o;i<=o;i++)for(const s of[-o,o]){p(i,y,s,k);p(s,y,i,k)}p(0,y,0,C)}else p(0,y,0,k)}p(0,237,0,GLOW);for(const y of[165,196])p.disc(0,y,0,3,C);
  p.box(0,1,0,0,129,0,GLIFT);for(const y of[1,8,114,119,124,129])p.box(-1,y,-1,1,y+1,1,AIR);p.box(0,1,0,0,129,0,GLIFT);p.chest(7,114,-4,0,0);p.chest(-7,119,4,1,1);p.chest(6,124,5,0,2);p.chest(-8,1,-6,1,0);
  // 八角亭
  {const q=jaQ(p,-22,0,14);q.disc(0,1,0,5,BXCO+1);for(let i=0;i<8;i++){const a=i*.785+.39,x=Math.round(Math.cos(a)*4),z=Math.round(Math.sin(a)*4);q.box(x,2,z,x,5,z,JAR);q(x,6,z,RKN)}q.disc(0,6,0,5,(a,c)=>(a+c)&1?RKN:JAR);for(let i=0;i<5;i++)q.disc(0,7+i,0,6-i*1.3,KWARA);q(0,12,0,GOLDL);q(0,5,0,GLOW);for(let u=-1;u<=1;u++)q(u,1,5,BXSL)}
  // 纜車站和兩個車廂
  {const q=jaQ(p,24,0,-14,3);q.room(-5,1,-4,5,6,4,(u,y,w)=>w===4&&Math.abs(u)<3&&y<5?AIR:w===-4&&Math.abs(u)<4?AIR:y===6?JAV:y%3?TGLS:W);q.box(-6,7,-5,6,7,5,JAV)}for(const[u,w]of[[14,20],[-26,-14],[20,18]])jaPine(p,u,0,w,6)},
 // 佛國寺：石造高台、青雲橋和白雲橋 33 階、紫霞門、大雄殿、釋迦塔和多寶塔
 bulg(p){const S=BXCO+1,HR=(q,o)=>rcnHall(q,{...RKHO,fl:SBRICK,ov:3,roof:{...RKKR,...o.rf},...o});
  for(let u=-48;u<=48;u++)for(let w=-66;w<=20;w++){const e=rkoBox(u,w+23,48,43)===0;for(let y=1;y<7;y++)p(u,y,w,e||w===19?(y>3?((u+60)%6===0||y===4||y===6?S:STONE):hash(u>>1,y>>1,w>>1)<.4?COBBLE:jaStn(u,y,w)):DIRT);p(u,7,w,e?S:SANDSTONE)}
  const st=(U,a)=>{for(let i=0;i<7;i++)for(let u=U-a;u<=U+a;u++){p.box(u,1,21+i,u,6-(i>>1)-1,21+i,S);p(u,6-(i>>1),21+i,i&1?BXSL:S)}for(let i=7;i<10;i++)for(let u=U-a;u<=U+a;u++){p.box(u,1,21+i,u,2,21+i,AIR);p(u,3,21+i,S)}for(let i=10;i<16;i++)for(let u=U-a;u<=U+a;u++){const y=3-((i-10)>>1);p.box(u,1,21+i,u,Math.max(1,y-1),21+i,S);p(u,y,21+i,(i&1)?BXSL:S)}for(let i=0;i<16;i++)for(const s of[U-a-1,U+a+1]){const y=i<7?6-(i>>1):i<10?3:3-((i-10)>>1);p.box(s,1,21+i,s,y+1,21+i,i>=7&&i<10?S:STONE);if(i>=7&&i<10)p.box(s,1,21+i,s,2,21+i,AIR);if(i%3===0)p(s,y+2,21+i,S)}};st(0,3);st(-30,2);
  HR(jaQ(p,0,7,14),{a:7,b:4,h:4,xs:[2,7],zs:[4],empty:1,po:4,back:1,doors:[0],door:2,rh:4,rf:{g:6}});HR(jaQ(p,-30,7,14),{a:5,b:4,h:4,xs:[2,5],zs:[4],empty:1,po:4,back:1,doors:[0],door:1,rh:4,rf:{g:4}});for(const x of[0,-30])for(let u=x-2;u<=x+2;u++)for(let y=8;y<=10;y++){if(Math.abs(u-x)<(x?2:3)){p(u,y,14,AIR);p(u,y,10,AIR);p(u,y,18,AIR)}}
  const C={p:JAR,w:BXCO+12,l:SHOJI,e:BXCO,f:SBRICK,un:RKN};rkoCor(p,9,14,26,14,7,{...C,side:1});rkoCor(p,-9,14,-22,14,7,{...C,side:1});rkoCor(p,26,14,26,-42,7,{...C,side:1});rkoCor(p,-18,8,-18,-42,7,{...C,side:-1});p.box(-19,8,-16,-15,10,-13,AIR);rkoCor(p,-37,14,-44,14,7,{...C,side:1});rkoCor(p,-44,14,-44,-30,7,{...C,side:-1});
  // 大雄殿、後面的無說殿、西邊的極樂殿
  const B=(U,W,a,b,o,Y=1)=>{const q=jaQ(p,U,7+Y,W);q.box(-a-3,-Y+1,-b-3,a+3,0,b+3,S);for(let i=0;i<=Y;i++)for(let u=-2;u<=2;u++)if(i<Y)q.st(u,-i,b+4+i,BXST+1,3);HR(q,{a,b,back:0,...o});return q};
  let q=B(4,-20,9,8,{h:6,xs:[2,6,9],zs:[8,3],po:0,doors:[-5,0,5],door:1,rh:7,rf:{g:6}});q.box(-4,1,-5,4,2,-2,JAR);for(const[x,s]of[[0,.32],[-3,.22],[3,.22]])rkoBud(jaQ(q,x,0,-4),3,s,GOLDL,BXCO+9);q.box(-4,3,-6,4,7,-6,JAV);q(0,6,-5,GLOW);q.chest(6,1,-3,5,1);
  q=B(4,-54,16,5,{h:5,xs:[2,7,12,16],zs:[5,2],po:0,doors:[-9,0,9],door:1,rh:6,rf:{g:13}});q.chest(-12,1,-2,1,1);q=B(-31,-18,6,5,{h:5,xs:[2,6],zs:[5,2],po:0,doors:[0],door:1,rh:5,rf:{g:4}});rkoBud(jaQ(q,0,0,-2),2,.28,GOLDL,BXCO+9);q.box(-2,1,-4,2,1,-1,JAR);
  // 釋迦塔（西）、多寶塔（東）
  {const t=jaQ(p,-7,7,0),K=BXCO+1;t.box(-4,0,-4,4,0,4,STONE);t.box(-2,1,-2,2,2,2,K);t.box(-3,1,-3,3,1,3,STONE);t.box(-2,3,-2,2,3,2,K);t.box(-1,4,-1,1,5,1,BXCO);t.box(-2,6,-2,2,6,2,K);t.box(-1,7,-1,1,7,1,BXCO);t.box(-2,8,-2,2,8,2,BXSL+0);t(0,8,0,BXCO);t.box(-1,8,-1,1,8,1,K);t(0,9,0,BXCO);for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])t(a,9,c,BXSL);t(0,10,0,CU1);t(0,11,0,GOLDL)}
  {const t=jaQ(p,15,7,0),K=CALCITE;t.box(-3,1,-3,3,2,3,K);for(let r=0;r<4;r++){const d=jaQ(t,0,0,0,r);for(let u=-1;u<=1;u++){d.st(u,2,4,BXST+10,3);d.st(u,1,5,BXST+10,3);d(u,1,4,K)}}for(const a of[-2,2])for(const c of[-2,2])t.box(a,3,c,a,4,c,K);t.box(0,3,0,0,4,0,K);t.box(-3,5,-3,3,5,3,K);for(let i=-2;i<=2;i++)for(const s of[-2,2]){t(i,6,s,BXWA+1);t(s,6,i,BXWA+1)}t.disc(0,6,0,1,K);t.disc(0,7,0,2,K);t.disc(0,8,0,1,BXCO);t.disc(0,9,0,2,K);t(0,10,0,K);t(0,11,0,GOLDL);t(2,3,3,STONE)}
  p.box(4,7,3,4,8,3,S);p(4,9,3,LANTERN);p(4,10,3,S);for(let u=-46;u<=46;u++)for(let w=38;w<=54;w++)p(u,0,w,Math.abs(u)<7?SBRICK:SANDSTONE);for(const[u,w,k]of[[-40,30,1],[-16,30,2],[18,32,0],[34,28,1],[44,40,3],[-46,44,0]])jaSak(p,u,0,w,6,k===3?LEAVES:MPL+k);for(const[u,w]of[[12,40],[-14,42],[28,44]])jaPine(p,u,0,w,7);p.chest(40,8,10,0,0)},
 // 水原華城長安門：外面有半圓形的甕城，城門上是兩層門樓
 jang(p){const q=jaQ(p,0,0,0,2),ST2=(u,y,w)=>jaStn(u,y,w);for(let y=0;y<=9;y++)for(let u=-24;u<=24;u++)for(let w=-7;w<=7;w++){const x=Math.abs(u),d=y>0&&x<=2+(y<6?1:0)&&y<=6;q(u,y,w,d?AIR:y===9||y>0&&rkoBox(u,w,24,7)<0&&x>5&&y<8?(y===9?SBRICK:DIRT):x===3&&y<7||y===7&&x<3?BXCO+1:ST2(u,y,w))}
  for(let u=-24;u<=24;u++)for(const w of[-7,7]){q(u,10,w,SBRICK);if(rkoMod(u,5))q(u,11,w,BXCO+2)}rcnHall(jaQ(q,0,9,0),{...RKHO,a:13,b:5,h:4,xs:[3,8,13],zs:[5],empty:1,po:5,back:1,doors:[0],door:2,fl:SBRICK,ov:3,d:{in:2,sk:3,h2:3},rh:5,roof:{...RKKR,ra:6}});
  // 甕城：磚砌，正中也有拱門
  for(let a=0;a<=180;a+=.8)for(let r=24;r<=28;r++){const u=Math.round(Math.cos(a*Math.PI/180)*r),w=Math.round(Math.sin(a*Math.PI/180)*r)+6;for(let y=0;y<=6;y++)q(u,y,w,Math.abs(u)<=2&&y>0&&y<6?AIR:y<2?STONE:(r===24||r===28)?(hash(u,y,w)<.45?BXCO+2:SBRICK):y===6?SBRICK:DIRT);if(r===28||r===24)q(u,7,w,SBRICK);if(r===28&&u%4)q(u,8,w,BXCO+2)}q.box(-5,6,29,5,9,31,SBRICK);q.box(-2,1,29,2,5,31,AIR);q.box(-6,0,29,-6,9,31,SBRICK);q.box(6,0,29,6,9,31,SBRICK);q.box(-5,1,29,-3,5,31,SBRICK);q.box(3,1,29,5,5,31,SBRICK);jaRoof(jaQ(q,0,9,30),6,3,1,{h:2,g:5,e:BXCO});
  for(let w=-22;w<=34;w++)q.box(-2,0,w,2,0,w,SBRICK);for(let u=-20;u<=20;u++)for(let w=8;w<=28;w++)if(Math.hypot(u,w-6)<23.4&&Math.abs(u)>2)q(u,0,w,SANDSTONE);
  // 南邊兩條上城的石階
  for(const s of[-1,1])for(let i=0;i<9;i++)for(let w=-10;w<=-8;w++){q.box(s*(8+i),0,w,s*(8+i),8-i,w,ST2(i,3,w));q(s*(8+i),9-i,w,BXST+1,s>0?((0)):1);}for(const s of[-1,1])for(let i=0;i<9;i++)for(let w=-10;w<=-8;w++)q.st(s*(8+i),9-i,w,BXST+1,s>0?1:0);for(const s of[-1,1])for(let w=-7;w>=-7;w--)for(let u=5;u<=8;u++){q(s*u,10,w,AIR);q(s*u,11,w,AIR)}for(const s of[-1,1])q.box(s>0?4:-7,0,-10,s>0?7:-4,9,-8,STONE);
  // 紅、黃、藍的城旗
  for(const[u,k]of[[-22,JAR],[-16,BXCO+6],[16,BXCO+9],[22,JAR]]){q.box(u,10,-6,u,16,-6,BXWD+8);q.box(u+1,13,-6,u+3,15,-6,k);q(u+4,14,-6,BXCO+6)}q.chest(-18,10,3,5,1);q.chest(12,1,14,2,0)},
 // 華虹門：七個拱讓水原川穿過城牆；旁邊的岩石上是訪花隨柳亭，下面是龍淵
 hwah(p){const q=jaQ(p,-10,0,8);for(let u=-16;u<=16;u++)for(let w=-6;w<=5;w++){const k=rkoMod(u+16+2,4),i=Math.floor((u+14)/4),x=(u+14)-i*4,op=u>=-14&&u<=13&&x<3;for(let y=-3;y<=5;y++)q(u,y,w,op&&y<=2+(x===1?1:0)?(y<0?WATER:AIR):y===5?SBRICK:jaStn(u,y,w));if(Math.abs(w+.5)>5){q(u,6,w,SBRICK);if(w<0&&rkoMod(u,4))q(u,7,w,SBRICK)}}
  rcnHall(jaQ(q,0,5,0),{...RKHO,a:11,b:3,h:4,xs:[2,5,8,11],zs:[3],empty:1,po:3,back:1,doors:[0],door:1,fl:JAP,ov:2,rh:4,roof:{...RKKR,g:9}});for(let u=-10;u<=10;u++)for(let y=1;y<=3;y++)for(const w of[-3,0,3])if(![2,5,8].includes(Math.abs(u)))q(u,5+y,w,y===1&&w?FENCE:AIR);
  for(const s of[-1,1])for(let i=0;i<=5;i++)for(let w=4;w<=5;w++){q.box(s*(17+i),-1,w,s*(17+i),4-i,w,STONE);q.st(s*(17+i),5-i,w,BXST+1,s>0?1:0)}
  // 岩石和亭子：十字形的屋頂
  {for(let u=16;u<=40;u++)for(let w=-20;w<=6;w++){const d=Math.hypot((u-28)/12,(w+6)/12)+N.c.n2(u/6,w/6)*.1;if(d<1){const y=Math.min(7,Math.round((1-d)*22));p.box(u,0,w,u,y,w,w<-8?STONE:DIRT);if(y)p(u,y,w,w<-8&&hash(u,1,w)<.7?STONE:GRASS)}}const t=jaQ(p,28,7,-6);t.box(-6,-3,-6,6,0,6,SBRICK);t.box(-5,1,-4,5,1,4,JAP);for(const u of[-5,-2,2,5])for(const w of[-4,4])t.box(u,2,w,u,5,w,JAR);for(const w of[-1,1])for(const u of[-5,5])t.box(u,2,w*1,u,5,w*1,JAR);for(let u=-5;u<=5;u++)for(let w=-4;w<=4;w++)if(Math.abs(u)===5||Math.abs(w)===4){q;t(u,5,w,(u+w)&1?RKN:JAR);if(!(w===4&&Math.abs(u)<2)&&t)if(![2,5].includes(Math.abs(u))||Math.abs(u)===5&&Math.abs(w)!==1&&Math.abs(w)!==4)t(u,2,w,FENCE)}rcnRoof(t,6,8,7,5,{...RKKR,g:4});rcnRoof(jaQ(t,0,0,0,1),6,8,5,4,{...RKKR,g:6});t(0,11,0,BXCO);t(0,12,0,BXCO+2);t(0,13,0,BXCO+2);t(0,5,0,GLOW);t.chest(3,2,-2,0,1);
   for(let i=0;i<7;i++)for(let u=-1;u<=1;u++){t.box(u,-7,7+i,u,-1-i,7+i,STONE);t.st(u,-i,7+i,BXST+1,3);for(let y=1-i;y<=3;y++)t(u,y,7+i,AIR)}}
  // 龍淵：半月形的池，中間一座小島
  for(let u=10;u<=50;u++)for(let w=-46;w<=-16;w++){const d=Math.hypot((u-30)/17,(w+32)/12);if(d<1){const I=Math.hypot(u-32,w+32)<3.4;p(u,-3,w,STONE);for(let y=-2;y<0;y++)p(u,y,w,I?STONE:WATER);p(u,0,w,I?GRASS:AIR)}else if(d<1.12)p(u,0,w,STONE);else if(d<1.3)p(u,0,w,SANDSTONE)}jaPine(p,32,0,-32,5);for(const[u,w]of[[10,-36],[48,-22],[50,-42],[14,-48]])rkoWil((a,y,b,k)=>p(a,y,b,k),u,0,w)},
 // 海東龍宮寺：建在海邊岩石上（平台高 6 公尺）。長長的石階、跨過海水的石橋、大雄寶殿、海水觀音
 yong(p){const S=BXCO+1;p.box(-34,-1,-3,-31,0,3,STONE);for(let u=-64;u<=-30;u++){const t=(u+64)/34,y=Math.round(-2+t*2+3.2*Math.sin(t*Math.PI));for(let w=-3;w<=3;w++){p(u,y,w,S);p(u,y-1,w,STONE);for(let k=1;k<=4;k++)p(u,y+k,w,Math.abs(w)===3&&k===1?BXWA+1:AIR)}if(u%11===0)for(const w of[-2,2])p.box(u,-10,w,u,y-2,w,STONE)}
  for(let u=-30;u<=30;u++)for(let w=-36;w<=36;w++)if(rkoBox(u,w,30,36)<=0)p(u,0,w,hash(u>>1,1,w>>1)<.35?STONE:SBRICK);for(let w=-37;w<=37;w++){p(31,1,w,BXWA+1);p(31,0,w,STONE)}for(let u=-30;u<=31;u++)for(const w of[-37,37]){p(u,0,w,STONE);p(u,1,w,BXWA+1)}
  // 大雄寶殿面向大海
  const HR=(q,o)=>rcnHall(q,{...RKHO,fl:SBRICK,ov:3,po:0,roof:{...RKKR,...o.rf},...o});{const q=jaQ(p,-8,2,-8,3);q.box(-13,-2,-10,13,0,11,S);for(let i=0;i<2;i++)for(let u=-3;u<=3;u++)q.st(u,-i,12+i,BXST+1,3);HR(q,{a:9,b:6,h:6,xs:[2,6,9],zs:[6,2],doors:[-4,0,4],door:1,rh:7,rf:{g:7}});q.box(-3,1,-5,3,2,-3,JAR);rkoBud(jaQ(q,0,0,-3),3,.32,GOLDL,BXCO+9);q(0,7,-4,GLOW);q.chest(6,1,-3,5,1)}
  {const q=jaQ(p,-14,1,22,2);q.box(-8,-1,-5,8,0,6,S);HR(q,{a:6,b:4,h:5,xs:[2,6],zs:[4],doors:[0],door:1,rh:5,rf:{g:4}});q.chest(-4,1,-2,1,0);for(let u=-1;u<=1;u++)q.st(u,0,7,BXST+1,3)}
  // 海水觀音：白色石像高 10 公尺，立在後面的岩石上
  {const q=jaQ(p,-4,0,-30,3),K=BXCO;for(let y=0;y<=6;y++)q.disc(-2,y,-2,6-y*.45,STONE);const Y=7;q.disc(-2,Y,-2,3,BXCO+1);q.box(-3,Y+1,-3,-1,Y+5,-1,K);q.box(-4,Y+1,-3,0,Y+2,-1,K);q.box(-4,Y+5,-3,0,Y+6,-1,K);q.box(-3,Y+7,-3,-1,Y+9,-1,K);q(-2,Y+10,-2,GOLDL);q.box(-3,Y+10,-3,-1,Y+10,-3,K);q(-3,Y+4,0,K);q(-2,Y+4,0,BXCO+7);q(-1,Y+4,0,K)}
  // 四獅子三層石塔、金豬、海邊的青龍
  {const t=jaQ(p,14,0,4);t.box(-3,1,-3,3,1,3,S);for(const a of[-2,2])for(const c of[-2,2]){t(a,2,c,BXCO+1);t(a,3,c,BXCO)}t(0,2,0,GOLDL);t(0,3,0,GOLDL);t.box(-2,4,-2,2,4,2,S);for(let i=0;i<3;i++){const r=i<2?1:0;t.box(-r,5+i*2,-r,r,5+i*2,r,BXCO);t.box(-r-1,6+i*2,-r-1,r+1,6+i*2,r+1,S)}t(0,11,0,GOLDL)}for(const w of[-12,14]){p.box(20,1,w-1,22,2,w+1,GOLDL);p(23,2,w,GOLDL);p(20,3,w,GOLDL)}
  {let y=2;for(let i=0;i<=60;i++){const t=i/60,u=26+Math.round(Math.sin(t*9)*2.2),w=34-i,Y=1+Math.round(1.6+1.6*Math.sin(t*13)+t*3);p.box(u,Y,w,u+1,Y+1,w,(i&3)===3?BXCO+6:BXCO+7);if(i%2===0)p(u,Y+2,w,BXCO+9);if(i%12===6)p.box(u,1,w,u,Y,w,BXCO+6)}const u=26+Math.round(Math.sin(9)*2.2);p.box(u-1,5,-30,u+2,8,-27,BXCO+7);p.box(u-1,5,-33,u+2,6,-31,BXCO+7);p(u-1,8,-31,GOLDL);p(u+2,8,-31,GOLDL);for(const s of[u-1,u+2]){p(s,9,-28,GOLDL);p(s,10,-27,GOLDL);p(s,7,-31,JAK)}p.box(u,7,-34,u+1,7,-34,GOLDL)}
  p.disc(-22,0,-2,1,GOLDL);for(let w=-20;w<=20;w+=10)p(-28,1,w,BXWA+1),p(-28,2,w,LANTERN);for(const[u,w]of[[-26,30],[-26,-22],[20,-32]])jaPine(p,u,0,w,5);p.chest(28,1,28,0,1)},
 // 濟州海邊：玄武岩、石頭爺爺、石牆、茅草屋和橘子園
 jeju(p){const B=BASALT,hr=(q,k,hat)=>{// 大的複製品：5 公尺
   q.box(-1,1,-1,1,3,1,B);q.box(-2,2,0,2,3,0,B);q.box(-1,4,-1,1,5,1,BXCO+2);q(0,4,2,BXCO+2);q(-1,5,1,BXCO+3);q(1,5,1,BXCO+3);q.box(-2,6,-1,2,6,2,B);q.box(-1,7,-1,1,7,1,B);q.box(-2,2,1,-1,2,2,BXCO+2);q.box(1,3,1,2,3,2,BXCO+2)};
  for(let u=-58;u<=58;u++)for(let w=-54;w<=52;w++){if(Math.hypot(u,w)>58)continue;const n=N.c.n2(u/10,w/10)*6,h=hash(u,4,w);if(w>26+n){p(u,0,w,h<.55?B:h<.8?STONE:SAND);if(h<.08)p(u,1,w,B)}else if(w>10+n)p(u,0,w,SAND);else p(u,0,w,GRASS)}
  hr(jaQ(p,-7,0,-2));hr(jaQ(p,7,0,-2));for(let i=0;i<8;i++){const s=i&1?1:-1,w=-10-(i>>1)*8,q=jaQ(p,s*6,0,w,s>0?1:3);q.box(0,0,0,0,0,0,STONE);q(0,1,0,B);q(0,2,0,B);q(0,3,0,BXSL+6)}for(let w=-52;w<=8;w++)for(let u=-3;u<=3;u++)p(u,0,w,Math.abs(u)<3?SANDSTONE:B);
  // 兩戶茅草屋，玄武岩牆，屋頂用繩子綁成格子
  for(const s of[-1,1]){const q=jaQ(p,s*30,0,-26);q.box(-12,0,-9,12,0,11,SANDSTONE);for(let u=-13;u<=13;u++)for(let w=-10;w<=12;w++)if(rkoBox(u,w-1,13,11)===0&&!(w===12&&Math.abs(u)<2)){q(u,1,w,B);if(hash(u,5,w)<.8)q(u,2,w,B)}q.room(-7,1,-6,7,3,1,(u,y,w)=>w===1?(Math.abs(u)<2&&y<3?AIR:Math.abs(u)===4&&y===2?SHOJI:y===3?RKWD:B):B);q.box(-6,0,-5,6,0,0,JAP);for(let u=-8;u<=8;u++)for(let w=-7;w<=2;w++){const d=Math.min(8-Math.abs(u),w+7,2-w),y=4+Math.round(Math.sqrt(d)*1.1);for(let Y=4;Y<=y;Y++)q(u,Y,w,(Y===y&&(u%4===0||rkoMod(w,4)===0))?BXCO+12:HAYR);}q(0,3,-3,CHOJI);q(-4,1,-4,BED);q(4,1,-4,BARREL);q.chest(5,1,-2,0,s>0?1:0);for(const u of[-10,-9])q(u,1,-7,BARREL)}
  // 橘子園
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)for(const s of[-1,1]){const u=s*(18+i*7),w=-2+j*6;if(Math.hypot(u,w)>50||w>10)continue;p.box(u,1,w,u,2,w,LOG);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let y=2;y<=4;y++)if((a||b||y>2)&&Math.abs(a)+Math.abs(b)+(y===4?1:0)<3)p(u+a,y,w+b,hash(u+a,y,w+b)<.25?BXCO+5:LEAVES)}
  p.chest(0,1,4,5,1)},
 ilch(p){for(let u=-5;u<=5;u++)for(let w=-5;w<=5;w++){p.box(u,-6,w,u,-1,w,STONE);p(u,0,w,JAP);for(let y=1;y<=6;y++)p(u,y,w,AIR)}for(let k=-5;k<=5;k++){p(k,1,5,FENCE);p(-5,1,k,FENCE)}p.chest(-3,1,3,5,2);p.box(3,1,-4,4,1,-4,JAP);p(-4,2,4,GLOW)}
};
/* ======== 關西 ========
   東大寺大佛殿 寬 57×深 50×高 48（查到）、大佛像高 14.98＋台座 3.05；南大門 約 29×11×25.5；興福寺五重塔 約 50
   大阪城天守 連石垣 54.8（查到；石垣 13.3）；通天閣 108；神戶港塔 108；平等院鳳凰堂 正面約 47；銀閣 約 8.2×7×10 */
const RKTD=[180,-200],RKOS=[-340,-230],RKTS=[-330,150],RKKB=[-520,425],RKBY=[330,330],RKGK=[590,20];let rkoBT=null;
const RKBL=[[450,-330,190,88],[735,-90,215,104],[760,170,170,80],[250,-620,230,92],[-70,-700,240,70],[-420,-720,230,60],[-760,-40,210,112],[-760,-330,200,90],[720,480,200,76],[560,740,220,60]];
const RKBR=[[180,30,180,232,7,5],[-84,235,640,235,5,9],[575,235,575,110,4,9],[330,235,330,284,3,5],[235,235,235,620,5,9],[180,100,20,150,3,10],[-340,-108,-340,-30,7,5],[575,110,575,52,3,5],[180,-120,180,30,5,5],[100,-200,-20,-200,3,10],[-20,-200,-20,120,3,10],[260,-200,330,-250,3,10]];
const rkoBs=(u,w)=>{const c=400+Math.max(0,u+230)*1.1;return clamp((w-c)/3,0,1)},rkoBv=u=>430+26*Math.sin(u/95),rkoBriv=(u,w)=>clamp((46+N.c.n2(u/30,w/30)*4-Math.abs(w-rkoBv(u)))/5,0,1);
/* 種類：0 草地公園、1 街區、2 町家、3 山林、4 水、5 石板路、6 護城河、7 石牆、8 城內沙地、9 柏油路、10 碎石路、11 草山、12 碼頭 */
const rkoBM=new Map();function rkoB(u,w){const key=(u+2000)*8192+w+2000;let c=rkoBM.get(key);if(c)return c;let h=0,t=0;for(const[a,b,r,H0]of RKBL){const d=((u-a)**2+(w-b)**2)/(r*r);if(d<1){const k=H0*(1-d)**1.7;if(k>h){h=k;t=a===450?11:3}}}
 const R=Math.hypot(u,w),sea=rkoBs(u,w);if(R>740&&!sea){const k=sm(740,860,R)*(40+N.b.n2(u/60,w/60)*26);if(k>h){h=k;t=3}}if(h>0)h+=(N.b.n2(u/60,w/60)*6+N.c.n2(u/26,w/26)*3.5)*Math.min(1,h/40);h+=RKG;if(h<RKG+1.2)t=0;
 h=thmFlat(rkoBT,u,w,h,36);const near=rkoBT.all.some(m=>!m.nf&&Math.hypot(u-m.u,w-m.w)<=m.r);if(h<RKG+1.2&&(t===3||t===11))t=0;
 const a=u-RKOS[0],b=w-RKOS[1],A=rkoBox(a,b,62,78);
 if(A<=90){if(A<=0){h=RKG+12;t=8}else if(A<=4){h=RKG+12-A*3;t=7}else if(A<=44){h=RKG-5;t=6}else if(A<=46){h=RKG;t=7}else{t=0;h=RKG}if(Math.abs(a)<=8&&b>70&&b<=124){h=RKG+Math.round(12*clamp((122-b)/48,0,1));t=5}}
 else if(!near){const s=Math.max(sea,rkoBriv(u,w)*(u>-190?1:0));if(s>0){h=h*(1-s)+(RKG-5)*s;t=h<RKG-.4?4:t}
  if(t!==4){if(u<-230&&rkoBs(u,w+16)>0){t=12;h=RKG}else if(h<=RKG+.8){let r=-1;for(const[x0,y0,x1,y1,q,k]of RKBR){const l=(x1-x0)**2+(y1-y0)**2,f=clamp(((u-x0)*(x1-x0)+(w-y0)*(y1-y0))/l,0,1);if(Math.hypot(u-x0-f*(x1-x0),w-y0-f*(y1-y0))<=q+.4){r=k;break}}
    if(r>=0)t=r;else if(u<-90)t=1;else if(w>240&&w<388&&u<520||u>380&&w>120&&w<232&&u<560||w>475&&u>-20&&u<520)t=2}}}
 // 神戶的碼頭伸進海裡
 if(t===4&&u>RKKB[0]-55&&u<RKKB[0]+70&&w<RKKB[1]+75){t=12;h=RKG}
 c=[clamp(Math.round(h),4,130),t];if(rkoBM.size>300000)rkoBM.clear();rkoBM.set(key,c);return c}
const rkoBL=rkoLots(rkoB,()=>rkoBT);
function rkoBcol(u,w,set){const G=RKG,[h,t]=rkoB(u,w),q=hash(u,71,w);set(0,BEDROCK);const wall=t===7||t===8||t===5&&h>G,y0=Math.max(1,h-3);for(let y=1;y<h;y++)set(y,wall&&y>=G-5?jaStn(u,y,w):y>=y0?(t===4?SAND:DIRT):STONE);
 set(h,[GRASS,0,0,GRASS,SAND,q<.3?STONE:SBRICK,STONE,jaStn(u,h,w),SANDSTONE,ROAD,q<.25?COBBLE:SANDSTONE,GRASS,BXCO+1][t]||GRASS);
 if(t===4||t===6){for(let y=h+1;y<G;y++)set(y,WATER);if(t===4&&Math.abs(u-235)<=7){const d=Math.abs(u-235);set(G,d<6?ROAD:BXCO+1);if(d===7){set(G+1,BXPN+1)}if(rkoMod(w,14)===0&&d<6)for(let y=h;y<G;y++)set(y,BXCO+2)}return}
 if(t===1){rkoCity(u,w,set,G,rkoBL(1));return}if(t===2){rkoMachi(u,w,set,G,rkoBL(2));return}
 if(t===9){if(Math.abs(w-235)<.5&&rkoMod(u,6)<3)set(h,ROADL);return}if(t===12){if(rkoMod(u,6)===0||rkoMod(w,6)===0)set(h,BXCO+2);if(rkoBs(u,w+1)>0&&u<RKKB[0]-55&&rkoMod(u,12)===0)set(h+1,BXSL+6);return}
 if(t===8){if(rkoBox(u-RKOS[0],w-RKOS[1],62,78)>-1&&!(Math.abs(u-RKOS[0])<8&&w>RKOS[1]))set(h+1,BXWA+1);return}
 if(thmNear(rkoBT,u,w,0)||t===5||t===10||t===7)return;if(q<(t===3?.13:.07))set(h+1,TALLGRASS);else if(q<.075)set(h+1,WFL+(q*4000|0)%6);else if(t===3&&q<.2)set(h+1,FERN)}
function rkoBtree(u,w,put){const q=hash(u,7,w);if(q>.03)return;const[h,t]=rkoB(u,w);if(t!==0&&t!==3||q>(t===3?.022:.0052)||thmNear(rkoBT,u,w,5))return;for(const[a,b]of[[4,0],[-4,0],[0,4],[0,-4]]){const k=rkoB(u+a,w+b)[1];if(k!==0&&k!==3&&k!==11)return}const v=hash(u,3,w),k=hash(u,11,w);
 if(t===3)return k<.62?jaSug(put,u,h,w,9+(v*9|0)):k<.8?rkoPin(put,u,h,w,7+(v*4|0)):jaSak(put,u,h,w,5+(v*3|0),k<.88?MPL:k<.95?MPL+1:LEAVES);
 if(rkoBox(u-RKOS[0],w-RKOS[1],62,78)<92)return jaSak(put,u,h,w,4+(v*2|0),k<.8?PINKLEAF:LEAVES);
 k<.4?rkoPin(put,u,h,w,6+(v*4|0)):jaSak(put,u,h,w,5+(v*3|0),k<.6?MPL:k<.75?MPL+1:k<.85?MPL+2:LEAVES)}
const RKWD=BXWD+8,RKJR={k:KWARA,un:BXWD+8,r:BXCO+2,ed:KWARA,gb:BXCO,pw:1.25},RKBB={
 // 東大寺：大佛殿 57×50×48，裡面坐著 15 公尺高的大佛；前庭、金銅八角燈籠、迴廊、中門
 tdj(p){const q=jaQ(p,0,0,0),D=RKWD;q.box(-34,1,-30,34,1,31,SBRICK);q.box(-33,2,-29,33,2,30,STONE);for(let i=0;i<2;i++)for(let u=-9;u<=9;u++){q(u,1,32+i,i?AIR:SBRICK);q.st(u,2-i,31+i,BXST+1,3)}for(const s of[-1,1]){q.box(s*34,2,-30,s*34,3,31,BXWA+1)}for(let u=-33;u<=33;u++){if(Math.abs(u)>9)q(u,3,30,BXWA+1);q(u,3,-29,BXWA+1)}
  // 外牆：正面七間，一間八格；中央三間是大門
  q.box(-28,2,-25,28,2,25,SBRICK);for(let u=-28;u<=28;u++)for(let w=-25;w<=25;w++){const e=Math.abs(u)===28,f=Math.abs(w)===25;if(!e&&!f)continue;const m=e?w+60:u+28,pl=e?Math.abs(w)%8===1||f:(u+28)%8===0;for(let y=3;y<=20;y++){let k=pl||y===8||y===13||y===20?D:JAW;if(w===25&&!pl){const c=Math.abs(u);if(c<4&&y<12)k=AIR;else if(c<12&&y<8)k=AIR;else if(c<12&&y<13&&y>8)k=(u+y)%2?SHOJI:D;else if(c>12&&y<8)k=u%2?D:LITW}else if(!pl&&y>8&&y<13&&m%4===2)k=SHOJI;else if(!pl&&w===-25&&Math.abs(u)<3&&y<7)k=AIR;q(u,y,w,k)}}
  rcnRoof(q,18,33,30,6,{...RKJR,ia:23,ib:20});
  // 正面的唐破風和觀相窗：打開就看得到大佛的臉
  for(let u=-11;u<=11;u++){const h=Math.round(5.5*Math.pow(Math.cos(u/11*Math.PI/2),1.4));for(let w=23;w<=31;w++){q(u,18+h,w,KWARA);if(w===30)for(let y=18;y<18+h;y++)q(u,y,w,y===19&&Math.abs(u)<2?GOLDL:u%3?JAW:D)}q(u,19+h,31,BXCO+2)}
  for(let u=-23;u<=23;u++)for(let w=-20;w<=20;w++){const e=Math.abs(u)===23,f=Math.abs(w)===20;if(!e&&!f)continue;for(let y=20;y<=31;y++)q(u,y,w,(e?Math.abs(w)%8===4||f:(u+23)%6===5||e)||y===26||y===31||y===30?D:w===20&&Math.abs(u)<4&&y>20&&y<26?AIR:y>26&&y<30&&(e?w:u)%2===0&&w===20?SHOJI:JAW)}
  for(let u=-22;u<=22;u++)for(let w=-19;w<=19;w++)q(u,31,w,u%5===0&&w%5===0?SPLAMP:u%5===0||w%5===0?D:BXWD+9);rcnRoof(q,31,29,26,15,{...RKJR,ra:15,lift:2});for(const s of[-14,14]){q.box(s,47,0,s,49,0,GOLDL);q(s-Math.sign(s),48,0,GOLDL)}
  // 殿內：柱子、大佛、金色光背、兩旁的菩薩
  for(const u of[-20,-12,12,20])for(const w of[-17,-9,9,17]){q.box(u,3,w,u,30,w,D);q(u,10,w+1,CHOJI);q(u,3,w,BXCO+2)}for(const u of[-4,4])q.box(u,3,20,u,30,20,D);
  q.disc(0,3,-3,12,SBRICK);q.disc(0,4,-3,11,STONE);q.disc(0,5,-3,10,(a,c)=>Math.hypot(a,c)>8.6&&(Math.round(Math.atan2(c,a)*8)&1)?CU2:CU1);q.disc(0,6,-3,9,CU1);const s=jaQ(q,0,0,-3);
  for(let u=-11;u<=11;u++)for(let y=7;y<=28;y++){const d=Math.hypot(u,(y-17)*.98);if(d<=11.3)s(u,y,-5,d>10?(u+y)&1?GLOW:GOLDL:d>8.4?(Math.round(Math.atan2(y-17,u)*2.6)&1?GLOW:BXCO+6):d>7.6?BXCO+5:(u+y)%3===0?GLOW:BXCO+6)}
  rkoBud(s,7,1,154,BXCO+2,154);for(const m of[-1,1]){const b=jaQ(q,m*17,0,-7);b.box(-3,3,-3,3,5,3,BXCO+4);b.box(-3,5,-3,3,5,3,GOLDL);rkoBud(b,6,.5,GOLDL,BXCO+12);b.disc(0,0,0,0,AIR)}
  for(let u=-9;u<=9;u++)q(u,3,12,Math.abs(u)>0?BXPN+1:AIR);for(const u of[-9,9])for(const y of[9,15,21]){q(u,y,8,SPLAMP);q.box(u,y+1,8,u,Math.min(30,y+5),8,CHAIN)}for(const u of[-12,12])for(const y of[16,23]){q(u,y,10,CHOJI);q(u,y,-4,SPLAMP)}for(const u of[-5,5])q(u,3,10,SPLAMP);q.box(-3,3,10,3,3,10,JAR);q(0,4,10,GOLDL);for(const u of[-2,2])q(u,4,10,CHOJI);for(const u of[-24,-16,16,24])for(const w of[-21,0,21])q(u,3,w,BXCO+2),q(u,4,w,SPLAMP);
  // 後面有一根柱子底下開了洞，跟大佛鼻孔一樣大，鑽得過去就有好運
  q.box(11,3,-18,13,7,-16,D);q.box(12,3,-18,12,4,-16,AIR);q.chest(20,3,-22,5,2);q.chest(-24,3,5,1,1);
  // 前庭
  for(let u=-80;u<=80;u++)for(let w=32;w<=96;w++)q(u,0,w,Math.abs(u)<6?(hash(u>>1,1,w>>1)<.3?STONE:SBRICK):Math.abs(u)<9?SANDSTONE:GRASS);q.disc(0,1,46,2,SBRICK);q.disc(0,2,46,1,CU2);q(0,3,46,CU2);for(let y=4;y<=5;y++)for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])q(a,y,46+c,CU2);q.box(0,4,46,0,5,46,GLOW);q.disc(0,6,46,2,CU2);q(0,7,46,CU2);q(0,8,46,GOLDL);
  for(const s of[-1,1]){rkoCor(q,s*29,5,s*80,5,0,{side:-1,k:KWARA,h:5,l:BXCO+7});rkoCor(q,s*80,5,s*80,100,0,{side:s,h:5,l:BXCO+7});rkoCor(q,s*80,100,s*13,100,0,{side:1,h:5,l:BXCO+7});q.box(s*78,1,3,s*79,4,7,AIR);q.box(s*28,1,3,s*34,2,7,SBRICK);q.box(s*35,1,4,s*36,1,6,SBRICK)}
  jaGate(jaQ(q,0,0,100),12,4,8,6,{s:4,d:3});for(let w=104;w<=108;w++)q.box(-6,0,w,6,0,w,STONE)},
 // 南大門：29×11，高 25.5，十八根大柱直通屋頂，左右站著 8.4 公尺的金剛力士
 ndm(p){const q=jaQ(p,0,0,0),D=RKWD,X=[-14,-9,-3,3,9,14];for(let u=-19;u<=19;u++)for(let w=-10;w<=10;w++)q(u,0,w,Math.abs(u)>17||Math.abs(w)>8?SBRICK:STONE);for(const x of X)for(const w of[-5,0,5]){q.box(x,1,w,x,20,w,D);q(x,1,w,BXCO+2)}
  // 一層層穿過柱子的樑和插肘木
  for(const y of[8,14,18,20])for(let u=-14;u<=14;u++)for(const w of[-5,0,5])q(u,y,w,D);for(const y of[9,15,19])for(let w=-5;w<=5;w++)for(const x of X)q(x,y,w,D);for(const x of X)for(const s of[-1,1])for(let i=1;i<4;i++){q(x,8+i,s*(5+i),D);q(x,17+i,s*(5+i),D)}
  rcnRoof(q,11,19,10,3,{...RKJR,ia:13,ib:4,gb:D});for(let u=-13;u<=13;u++)for(const w of[-5,5])for(let y=14;y<=17;y++)if(!X.includes(u))q(u,y,w,y===16&&u%2?SHOJI:JAW);for(let w=-4;w<5;w++)for(const u of[-14,14])for(let y=13;y<=17;y++)if(w)q(u,y,w,JAW);
  rcnRoof(q,20,20,11,6,{...RKJR,g:12,gb:BXCO});q.box(-3,15,6,3,17,6,JAK);q.box(-2,16,6,2,16,6,GOLDL);
  for(const s of[-1,1]){for(let y=1;y<=8;y++){for(let w=-4;w<=4;w++)if(w)q(s*14,y,w,y%4===0?D:JAP);for(let u=10;u<=13;u++)q(s*u,y,0,JAP)}for(const w of[-5,5])for(let u=10;u<14;u++)for(let y=1;y<=2;y++)q(s*u,y,w,FENCE);for(let w=1;w<5;w++)q(s*9,1,w,FENCE);
   // 仁王：紅木色的身體、飄起來的天衣
   const K=JAH,x=s*12,z=2;q.box(x-1,1,z-1,x+1,1,z+1,BXCO+2);for(const m of[-1,1]){q.box(x+m,2,z,x+m,4,z,K)}q.box(x-1,4,z,x+1,4,z,JAV);q.box(x-1,5,z,x+1,7,z,K);q(x,6,z+1,K);q.box(x-2,7,z,x+2,7,z,K);q(x-s*2,8,z,K);q(x-s*2,9,z,GOLDL);q(x+s*2,6,z,K);q(x+s*2,5,z+1,K);q(x,8,z,K);q(x,9,z,JAK);q(x-2,8,z-1,JAR);q(x+2,8,z-1,JAR)}
  for(const u of[-6,0,6])q(u,13,0,TWLAN);q.chest(10,1,-3,5,0);for(const s of[-1,1])for(const w of[14,22])jaLamp(q,s*9,w)},
 // 奈良公園：興福寺五重塔（50 公尺）、中金堂、猿澤池
 nara(p){jaPago(jaQ(p,-24,1,-20),4,5,7,12,{p:RKWD});for(let u=-34;u<=-14;u++)for(let w=-30;w<=-10;w++)if(rkoBox(u+24,w+20,8,8)>0)p(u,0,w,SANDSTONE);for(let u=-29;u<=-19;u++)p(u,0,-13,SBRICK);
  {const q=jaQ(p,22,2,-28);q.box(-22,-2,-15,22,0,16,SBRICK);rcnHall(q,{a:17,b:10,h:6,xs:[3,8,13,17],zs:[10,4],po:3,doors:[-6,0,6],door:2,wl:JAW,dr:RKWD,lt:SHOJI,c:JAR,b1:JAR,b2:JAR,b3:JAW,ov:4,d:{in:3,sk:3,h2:3},rh:7,roof:{...RKJR,un:JAR,ra:8}});for(const s of[-8,8]){q.box(s,16+4,0,s,18+4,0,GOLDL)}q.box(-3,1,-6,3,1,-2,BXCO+4);rkoBud(jaQ(q,0,0,-4),2,.34,GOLDL,BXCO+9);for(let i=0;i<2;i++)for(let u=-5;u<=5;u++)q.st(u,-i,17+i,BXST+1,3);q.chest(12,1,-5,5,1)}
  const pd=(u,w)=>Math.hypot(u/42,(w-46)/24)+N.c.n2(u/14,w/14)*.05;for(let u=-52;u<=52;u++)for(let w=14;w<=78;w++){const d=pd(u,w);if(d<1){p(u,-3,w,STONE);p(u,-2,w,WATER);p(u,-1,w,WATER);p(u,0,w,AIR)}else if(d<1.06){p(u,0,w,STONE);if((u+w)%2===0)p(u,1,w,BXWA+1)}else if(d<1.17)p(u,0,w,SANDSTONE)}for(const[a,b]of[[-20,44],[14,54],[24,40]]){p.disc(a,-1,b,2,STONE);p(a,0,b,STONE)}
  // 鹿仙貝小攤、長椅、石燈籠
  for(const[a,b]of[[-44,2],[36,6]]){const q=jaQ(p,a,0,b);q.box(-2,1,0,2,1,0,PLANKS);for(const s of[-2,2])q.box(s,1,-2,s,3,-2,JAP);q.box(-3,4,-2,3,4,1,BXCO+4);for(let u=-3;u<=3;u+=2)q.box(u,4,-2,u,4,1,BXCO);q(-1,2,0,BARREL);q(1,2,0,CHOJI)}
  for(let u=-50;u<=50;u+=10)jaLamp(p,u,10);for(let u=-60;u<=60;u++)for(let w=6;w<=8;w++)p(u,0,w,SANDSTONE);p.chest(-40,1,-24,5,0);for(const[u,w,k]of[[-50,-8,0],[48,-6,1],[-48,80,2],[0,80,0],[46,78,1],[-8,-44,2],[-44,-40,1]])jaSak(p,u,0,w,6,k?MPL+k-1:LEAVES);for(const[u,w]of[[-56,30],[56,40],[-12,2]])jaPine(p,u,0,w,6)}};
Object.assign(RKBB,{
 // 大阪城：地面在本丸（城外往上 12 公尺）。天守台 14 公尺、連石垣 55 公尺；綠瓦、白牆、最上層黑底金虎
 oskj(p){const GR=(u,y,w)=>(u+w)&1?CU3:COPG,q=jaQ(p,0,0,-14),RF={k:CU3,k2:COPG,un:BXCO,ed:CU2,r:CU2,gb:BXCO+3,pw:1.15};
  for(let y=0;y<=14;y++){const e=Math.round((1-y/14)**2*4),a=18+e,b=16+e;for(let u=-a;u<=a;u++)for(let w=-b;w<=b;w++)if(rkoBox(u,w,a,b)>-3||y===14)q(u,y,w,jaStn(u,y,w))}
  // 南面的石階和小天守台
  for(let i=0;i<14;i++)for(let u=-3;u<=3;u++){q.box(u,0,17+i,u,13-i,17+i,jaStn(u,i,3));q.st(u,14-i,17+i,BXST+1,3);for(let y=15-i;y<=18;y++)q(u,y,17+i,AIR)}for(const s of[-4,4])for(let i=0;i<15;i++)q.box(s,0,17+i,s,16-i,17+i,jaStn(s,i,4));
  const wn=(u,y,w,m,Y,z)=>{const c=Y-y;return c===1?BXCO+3:c===z-y-1?BXCO:(m+60)%4===1&&(c%4===3)?LITW:(m+60)%4===1&&c%4===2?JAK:BXCO},S=[[15,13,14,21],[14,12,21,27],[11,10,27,33],[9,8,33,38],[8,7,38,45]];
  S.forEach(([a,b,y,z],i)=>{const top=i===4;q.box(-a,y,-b,a,y,b,i?JAP:SBRICK);q.room(-a,y+1,-b,a,z-1,b,(u,Y,w)=>{const f=Math.abs(w)===b,m=f?u:w,c=Y-y;if(i===0&&w===b&&Math.abs(u)<3&&c<5)return AIR;if(top)return c===2||c===3?(Math.abs(m)%3===0?JAK:GLASS):c===z-y-1?GOLDL:JAK;return wn(u,y,w,m,Y,z)});for(let u=-a+3;u<a;u+=6)for(let w=-b+3;w<b;w+=6)q(u,z,w,SPLAMP);if(i<4){const[c,d]=S[i+1];rcnRoof(q,z-1,a+3,b+3,3,{...RF,ia:c,ib:d});for(let u=-c+1;u<c;u++)for(let w=-d+1;w<d;w++)q(u,z,w,(u%6===0&&w%6===0)?SPLAMP:JAP)}});
  // 最上層的金虎、欄杆
  for(let r=0;r<4;r++){const d=jaQ(q,0,0,0,r),n=r&1?9:8,a=r&1?7:8;for(let i=-a-1;i<=a+1;i++){d(i,39,n+1,JAP);d(i,40,n+1,FENCE)}for(const s of[-1,1]){ncPic(d,s*4-2,41,n-(r&1?1:1)+0,s<0?['.gg.','gggg','g.g.']:['.gg.','gggg','.g.g'],{g:GOLDL});}
   // 每一面的三角破風，貼金
   const gab=(U,Y,W,k,dp)=>{for(let e=0;e<dp;e++)for(let i=-k;i<=k;i++){const h=k-Math.abs(i);d(U+i,Y+h,W-e,GR(i,h,e));if(e===1)for(let y=0;y<h;y++)d(U+i,Y+y,W-e,y===1&&i===0||y===0&&Math.abs(i)<2?GOLDL:JAK)}d(U,Y+k+1,W,GOLDL)};r&1?(gab(0,27,14,5,4),gab(0,34,11,3,3)):(gab(-7,21,15,4,4),gab(7,21,15,4,4),gab(0,27,14,6,5),gab(0,34,10,3,3))}
  const t=rcnRoof(q,45,11,10,6,{...RF,g:6});for(const s of[-1,1]){q.box(s*6,52,0,s*6,53,0,GOLDL);q(s*7,53,0,GOLDL);q(s*6,54,0,GOLDL)}
  // 電梯光柱：五個樓層旁邊都能走出來；三樓有黃金茶室
  q.box(5,14,-3,5,39,-3,GLIFT);for(const y of[15,22,28,34,39])q.box(4,y,-4,6,y+2,-2,AIR);q.box(5,14,-3,5,39,-3,GLIFT);q.box(-9,28,-7,-4,31,-3,GOLDL);q.box(-8,28,-6,-5,30,-4,AIR);q.box(-7,28,-3,-6,29,-3,AIR);q.box(-8,27,-6,-5,27,-4,BXCO+4);q(-6,30,-5,GLOW);
  q.box(-8,15,-8,-4,15,-8,JAP);for(let i=0;i<4;i++)q(-8+i,16,-8,[BXCO+4,JAK,GOLDL,JAK][i]);for(const s of[-10,10])for(const w of[-6,6])q(s,15,w,BARREL);q.chest(-3,39,4,1,2);q.chest(9,22,6,0,1);q.chest(-8,15,-4,5,0);
  // 本丸的門、櫓、石牆邊的白牆
  jaGate(jaQ(p,0,0,72),9,3,6,4,{p:RKWD,s:3,d:3,f:BXPN+1});for(const s of[-1,1]){jaWall(p,s*10,72,s*60,72,0);jaWall(p,s*60,72,s*60,-74,0)}jaWall(p,-60,-74,60,-74,0);for(const[a,b,r]of[[-54,66,0],[54,66,0],[-54,-68,2],[54,-68,2]]){const y=jaQ(p,a,0,b,r);y.room(-6,1,-4,6,5,4,(u,Y,w)=>Y>1&&Y<4&&(Math.abs(w)===4?u:w)%3===0?JAK:JAW);jaSk(y,5,3,6,3,KWARA);y.room(-5,6,-3,5,10,3,(u,Y,w)=>Y>7&&Y<10&&u%3===0?JAK:JAW);jaRoof(y,7,5,11,{h:4,g:4})}
  for(let w=5;w<=70;w++)for(let u=-4;u<=4;u++)p(u,0,w,SBRICK);for(let k=-48;k<=48;k+=12){if(Math.abs(k)>10)for(const w of[24,46])jaSak(p,k,0,w,5,PINKLEAF);jaSak(p,k,0,-58,5,PINKLEAF)}for(const u of[-7,7])for(const w of[30,44,58])jaLamp(p,u,w)},
 // 通天閣：高 108，腳下的街可以走過去；91 公尺展望台裡有比利肯。新世界的招牌街
 tstk(p){const K=IRONBLK,C=BXCO+1;for(let u=-14;u<=14;u++)for(let w=-78;w<=78;w++)p(u,0,w,Math.abs(u)<6?(rkoMod(w,8)===0?BXCO+1:ROAD):BXCO+1);
  for(const s of[-1,1])for(const t of[-1,1]){for(let y=0;y<=13;y++){const o=13-Math.round(y*.12);p.room(s>0?o-5:-o,y,t>0?o-5:-o,s>0?o:-o+5,y,t>0?o:-o+5,y%4===3?BXCO+2:C)}}
  for(let r=0;r<4;r++){const d=jaQ(p,0,0,0,r);for(let u=-8;u<=8;u++){const h=Math.round(5*Math.sqrt(1-(u/8.5)**2));for(let y=7+h;y<=13;y++)d(u,y,11,C)}for(let u=-3;u<=3;u++)d(u,13,12,GLOW)}
  p.box(-13,14,-13,13,14,13,C);for(let y=15;y<=25;y++){const a=y<20?12:11;p.room(-a,y,-a,a,y,a,(u,Y,w)=>{const m=Math.abs(u)===a?w:u;return y===19||y===25||y===20?C:Math.abs(m)===a||m%4===0?BXCO:hash(m>>2,y>19?1:0,a)<.4?LITW:GLASS})}p.box(-12,20,-12,12,20,12,C);p.box(-12,26,-12,12,26,12,C);for(const y of[19,25])for(let u=-8;u<=8;u+=4)for(let w=-8;w<=8;w+=4)p(u,y,w,SPLAMP);
  // 鋼架：四面都是交叉的斜撐，掛著大字燈
  const hf=y=>8.4-(y-26)*.072;for(let y=27;y<=80;y++){const o=Math.round(hf(y)),f=((y-27)%7)/7,m=(y-27)%7===0;for(let t=-o;t<=o;t++){const v=(t+o)/(2*o);if(m||Math.abs(t)===o||Math.abs(v-f)*2*o<.8||Math.abs(1-v-f)*2*o<.8)for(const s of[-o,o]){const k=m&&(Math.abs(t)===o||t===0)?NEON+2:K;p(t,y,s,k);p(s,y,t,k)}}}
  for(const r of[0,2]){const d=jaQ(p,0,0,0,r);d.box(-2,32,9,2,72,9,JAK);const g=['.www.|w...w|w...w|w...w|.www.','w...w|.w.w.|..w..|..w..|..w..','wwwww|..w..|..w..|..w..|wwwww'],T1=[['..w..','wwwww','w.w.w','wwwww','..w..'],['wwwww','..w..','.www.','..w..','wwwww'],['wwwww','w.w.w','wwwww','w...w','w..ww']];for(let i=0;i<5;i++)ncPic(d,-2,65-i*8,10,T1[i%3],{w:i%2?BXCO+4:GLOW});for(let y=32;y<=72;y+=2){d(-3,y,9,GLOW);d(3,y,9,GLOW)}}
  // 展望台：往外張開的圓盤、金色展望台、頂上的天氣燈
  const dk=(y,r,n)=>{p.disc(0,y,0,r,BXCO);for(let k=1;k<=n;k++)p.disc(0,y+k,0,r,(a,c)=>Math.hypot(a,c)>r-.7?(k===1?NEON+(y>83?1:3):k===n?BXCO+1:GLASS):AIR)};p.disc(0,79,0,6,K);p.disc(0,80,0,7,K);dk(81,8,4);dk(86,8,5);p.disc(0,92,0,9,K);p.disc(0,93,0,6,BXCO+4);for(let y=93;y<=95;y++)p.disc(0,y,0,4,BXCO+1);p.disc(0,96,0,4,K);for(const[y,k]of[[97,GLOW],[99,BXCO+9],[101,GLOW]]){p.disc(0,y,0,3,k);p.disc(0,y+1,0,2,K)}p.box(0,103,0,0,108,0,BXCO+4);p(0,108,0,GLOW);
  for(const y of[85,91])for(let a=0;a<8;a++)p(Math.round(Math.cos(a*.785)*5),y,Math.round(Math.sin(a*.785)*5),SPLAMP);{const q=jaQ(p,0,87,-5);q.box(-1,0,-1,1,0,1,JAR);q.box(-1,1,-1,1,2,0,GOLDL);q(0,3,0,GOLDL);q(0,4,0,GOLDL);q(-1,1,1,GOLDL);q(1,1,1,GOLDL)}
  p.box(0,1,0,0,87,0,GLIFT);for(const y of[1,15,21,82,87])p.box(-1,y,-1,1,y+1,1,AIR);for(let y=1;y<=13;y++)for(const[a,b]of[[1,1],[-1,1],[1,-1],[-1,-1]])p(a,y,b,GLASS);p.box(0,1,0,0,87,0,GLIFT);p.chest(5,82,2,0,1);p.chest(-5,87,2,1,2);p.chest(-8,15,6,1,0);
  // 新世界：兩排串炸店，一家比一家大的招牌
  const SG=[['.rrr.','rwrwr','rrrrr','.r.r.'],['yyyyy','ybbby','ybbby','yyyyy'],['.www.','wbwbw','wwwww','w.w.w'],['ggggg','gwwwg','gwgwg','ggggg'],['ooooo','owowo','owowo','ooooo'],['.yyy.','yrryy','yyrry','.yyy.']],PL={r:JAR,w:BXCO,y:BXCO+6,b:JAK,g:BXCO+7,o:JAV};let n=0;
  for(const s of[-1,1])for(const t of[-1,1])for(let i=0;i<6;i++,n++){const q=jaQ(p,s*13,0,t*(20+i*10),s>0?1:3),H1=8+(hash(n,3,7)*3|0)*3,c=[BXCO+6,JAR,BXCO,JAV,BXCO+9,BXCO+7][n%6],c2=[BXCO+4,BXCO+6,BXCO+4,BXCO,BXCO+6,BXCO][n%6];q.box(-4,0,-10,4,0,0,BXCO+2);q.room(-4,1,-10,4,H1,0,(u,y,w)=>w===0?(y<4?(Math.abs(u)<2?AIR:u%2?LITW:JAP):y<5?c2:y<9?c:(u%3?LITW:BXCO)):y%3===0?BXCO+1:BXCO+2);q.box(-4,4,-9,4,4,-1,BXCO);q.box(-4,H1+1,-10,4,H1+1,0,BXCO+2);q(-2,4,-5,GLOW);q(2,4,-5,GLOW);q.box(-3,1,-7,3,1,-7,JAP);q(0,2,-7,BARREL);ncPic(q,-2,5,1,SG[n%6],PL);for(const u of[-4,4]){q(u,4,1,CHOJI);q(u,3,1,TWLAN)}for(let y=6;y<=H1;y++){q(4,y,1,y%3?c2:NEON+n%5);q(4,y,2,y%3?c:NEON+n%5)}
   if(n%5===2){// 河豚大燈籠
    rkoEll(q,0,H1+0,3,3,2.4,2.4,(a,b)=>b<H1?BXCO:b>H1+1?JAK:BXCO+1);q(-1,H1+1,5,JAK);q(1,H1+1,5,JAK);q(0,H1,5,JAR);q(0,H1+2,1,K);for(const m of[-4,4])q(m,H1,3,BXCO+6)}}
  for(let w=-72;w<=72;w+=12)if(Math.abs(w)>18)for(const s of[-7,7]){p.box(s,1,w,s,5,w,LPOST);p(s,6,w,GLOW)}},
 // 神戶港塔：108 公尺，32 根紅色鋼管扭成鼓的形狀，細腰是直線轉出來的
 kobe(p){for(let u=-34;u<=34;u++)for(let w=-34;w<=34;w++)p(u,0,w,Math.hypot(u,w)<20?(Math.hypot(u,w)%4<1?BXCO+1:SANDSTONE):BXCO+1);const R0=9,R1=8,TP=92,DL=2.15;
  for(let y=1;y<=TP;y++)for(let i=0;i<16;i++)for(const s of[-1,1]){const a=i*Math.PI/8,t=y/TP,b=a+s*DL,x=R0*Math.cos(a)*(1-t)+R1*Math.cos(b)*t,z=R0*Math.sin(a)*(1-t)+R1*Math.sin(b)*t;p(x,y,z,y%23===0?GLOW:y%3===0?NEON:JAR)}
  for(let y=1;y<=78;y++)p.disc(0,y,0,2,(a,c)=>Math.hypot(a,c)>1.5?(y%6===0?BXCO:GLASS):AIR);for(const y of[20,35,50,65]){p.disc(0,y,0,3,JAR,2)}
  const rr=y=>{const t=y/TP;return Math.sqrt((R0*(1-t))**2+(R1*t)**2+2*R0*R1*t*(1-t)*Math.cos(DL))};
  for(const[y,n]of[[76,4],[81,4],[86,5]]){const r=rr(y+2)-.6;p.disc(0,y,0,r,BXCO);for(let k=1;k<=n;k++)p.disc(0,y+k,0,r,(a,c)=>Math.hypot(a,c)>r-.7?GLASS:AIR);for(let a=0;a<6;a++)p(Math.round(Math.cos(a*1.047)*4),y+n,Math.round(Math.sin(a*1.047)*4),SPLAMP)}
  p.disc(0,92,0,8,BXCO);for(let k=93;k<=94;k++)p.disc(0,k,0,8,GLASS,7);p.disc(0,93,0,3,BXCO);p.disc(0,94,0,3,BXCO);p.disc(0,95,0,3,BXCO);p.box(0,96,0,0,108,0,BXCO);p(0,108,0,GLOW);p.box(-1,96,-1,1,98,1,BXCO);
  // 一樓的圓形大廳
  for(let y=1;y<=8;y++)p.disc(0,y,0,14,(a,c)=>{const d=Math.hypot(a,c);if(y===4||y===8)return BXCO;return d>13.3?(c>0&&Math.abs(a)<2&&y<4?AIR:(Math.round(Math.atan2(c,a)*12)%4)?GLASS:BXCO):d<3?-1&&AIR:AIR});for(let y=1;y<=8;y++)for(let i=0;i<16;i++)for(const s of[-1,1]){const a=i*Math.PI/8,t=y/TP,b=a+s*DL,x=Math.round(R0*Math.cos(a)*(1-t)+R1*Math.cos(b)*t),z=Math.round(R0*Math.sin(a)*(1-t)+R1*Math.sin(b)*t);if(!(z>0&&Math.abs(x)<2&&y<4))p(x,y,z,JAR)}for(let a=0;a<8;a++)p(Math.round(Math.cos(a*.785+.4)*11),4,Math.round(Math.sin(a*.785+.4)*11),SPLAMP);
  p.box(0,1,0,0,93,0,GLIFT);for(const y of[1,77,82,87])p.box(-1,y,-2,1,y+1,2,AIR);p.box(-1,93,-1,1,94,1,AIR);p.box(-1,93,1,1,94,3,AIR);p.box(0,1,0,0,93,0,GLIFT);p.chest(4,82,-3,0,1);p.chest(-4,87,3,1,2);p.chest(-11,1,3,1,0);p.chest(5,93,4,0,2);
  // 海洋博物館的白色帆形屋架（高 45 公尺）
  for(const[U,s]of[[52,1],[52,-1]])for(let i=0;i<=40;i++)for(let j=0;j<=26;j++){const a=(i/40*2-1),t=j/26,x=U+a*24*(1-t*.92)+s*0,h=45*Math.pow(t,.72)*(1-.25*Math.abs(a)),z=-16+s*(22*(1-t)**1.6);if(i%4===0||j%4===0)p(x,Math.max(1,h),z,BXCO)}p.room(30,1,-36,74,8,4,(u,y,w)=>y===8||y%4===0?BXCO:(u+w)%5===0?BXCO:TGLS);p.box(30,9,-36,74,9,4,BXCO+1);
  for(let u=-34;u<=34;u+=8)for(const w of[-30,30]){p.box(u,1,w,u,5,w,LPOST);p(u,6,w,GLOW)}for(let u=-28;u<=28;u+=14)if(u)jaSak(p,u,0,24,5,LEAVES)},
 // 平等院鳳凰堂：正面 47 公尺，中堂兩旁伸出翼廊，倒影映在阿字池上
 byod(p){const isl=(u,w)=>rkoBox(u,w+2,27,14)<=0||rkoBox(u,w+24,6,14)<=0,pd=(u,w)=>Math.hypot(u/40,(w-6)/30)+N.c.n2(u/13,w/13)*.05;
  for(let u=-46;u<=46;u++)for(let w=-32;w<=44;w++){const d=pd(u,w);if(d<1&&!isl(u,w)){p(u,-3,w,SAND);p(u,-2,w,WATER);p(u,-1,w,WATER);p(u,0,w,AIR)}else if(isl(u,w))p(u,0,w,rkoBox(u,w+2,25,12)<=0?SANDSTONE:hash(u,2,w)<.6?STONE:COBBLE);else if(d<1.07)p(u,0,w,hash(u,2,w)<.5?STONE:COBBLE);else if(d<1.2)p(u,0,w,SANDSTONE)}
  const q=jaQ(p,0,0,-5),V=JAR;q.box(-9,1,-7,9,1,8,BXCO+1);for(let u=-2;u<=2;u++)q.st(u,1,9,BXST+1,3);q.box(-7,1,-6,7,1,6,SBRICK);
  for(const u of[-7,-4,-2,2,4,7])for(const w of[-6,6])q.box(u,2,w,u,6,w,V);for(const w of[-3,0,3])for(const u of[-7,7])q.box(u,2,w,u,6,w,V);
  // 內殿：白牆、朱紅門，中間的格子窗後面是金色的阿彌陀佛
  q.room(-5,2,-4,5,9,4,(u,y,w)=>{const f=Math.abs(w)===4,m=f?u:w;if(w===4&&Math.abs(u)<2&&y<6)return AIR;if(w===4&&y===6&&Math.abs(u)<2)return SHOJI;return Math.abs(u)===5&&f||m%3===0||y===9||y===7?V:JAW});rkoBud(jaQ(q,0,0,-2),4,.3,GOLDL,GOLDL);q.box(-2,2,-3,2,3,-1,GOLDL);q.box(-3,4,-3,3,8,-3,RKWD);q(0,8,-1,GLOW);q(-3,5,1,CHOJI);q(3,5,1,CHOJI);q.chest(-3,2,1,1,1);
  rcnRoof(q,6,10,9,3,{...RKJR,un:JAR,ia:5,ib:4,lift:1});for(let u=-3;u<=3;u++)for(let w=5;w<=9;w++){q(u,6+Math.round((9-w)*.6),w,AIR);q(u,9+Math.round((9-w)*.3),w,KWARA)}for(const u of[-3,3])q.box(u,2,8,u,8,8,V);q.box(-3,8,8,3,8,8,V);
  q.room(-5,9,-4,5,11,4,(u,y,w)=>u%3===0||y===11||Math.abs(w)===4&&Math.abs(u)===5?V:JAW);rcnRoof(q,11,9,8,5,{...RKJR,un:JAR,g:5});for(const s of[-1,1]){q.box(s*5,18,0,s*5,19,0,GOLDL);q(s*4,19,0,GOLDL);q(s*6,20,0,GOLDL);q(s*5,20,0,GOLDL)}
  // 翼廊：細柱子撐起二樓，前端往前折，轉角立著小樓閣
  for(const s of[-1,1]){const W=(a,b,c,d)=>{for(let u=a;u<=b;u++)for(let w=c;w<=d;w++){const U=s*u,e=u===a||u===b||w===c||w===d;q(U,5,w,JAP);if(e&&((u-a)%3===0&&(w-c)%3===0||(u===b||u===a)&&(w-c)%3===0)){q.box(U,1,w,U,4,w,V);q.box(U,6,w,U,8,w,V)}else if(e){q(U,6,w,FENCE);q(U,8,w,V);q(U,4,w,V)}}};W(9,24,-3,0);W(20,24,-3,11);for(const u of[11,15,19,22])q(s*u,8,-1,SPLAMP),q(s*u,4,-2,SPLAMP);for(const w of[4,9]){q(s*22,8,w,SPLAMP);q(s*22,4,w,SPLAMP)}const X=jaQ(q,s*16,0,-1.5|0);jaRoof(jaQ(q,s*16,0,-1),9,3,9,{h:3,g:9,w:JAW});jaRoof(jaQ(q,s*22,0,5,1),8,4,9,{h:3,g:8,w:JAW});q.room(s*22-2,11,-3,s*22+2,14,1,(u,y,w)=>y===12||y===13?((u+w)&1?JAW:V):V);jaRoof(jaQ(q,s*22,0,-1),4,4,15,{h:3,e:KWARA});q(s*22,19,-1,GOLDL)}
  for(let w=-8;w>=-24;w--){for(let u=-2;u<=2;u++){q(u,1,w,JAP);q(u,6+(2-Math.abs(u)),w,KWARA)}if(w%4===0)for(const s of[-2,2])q.box(s,2,w,s,5,w,V);q(-3,6,w,KWARA);q(3,6,w,KWARA)}q.box(-1,2,-7,1,4,-7,AIR);
  // 往中堂的小橋和石燈籠
  for(let w=-34;w<=-29;w++)p.box(-2,0,w,2,0,w,SANDSTONE);p.box(-1,1,-29,1,1,-29,JAP);for(let u=27;u<=44;u++){for(let w=-2;w<=1;w++)p(u,0,w-4,JAP);p(u,1,-7,FENCE);p(u,1,-2,FENCE);if(u%4===0)for(const w of[-6,-3])p.box(u,-3,w,u,-1,w,V)}jaLamp(p,0,11);for(const[u,w,k]of[[-44,-20,1],[46,-22,1],[-48,30,2],[49,28,0],[-30,44,1],[32,46,2],[-52,2,0]])jaSak(p,u,0,w,6,k?MPL+k-1:PINKLEAF);for(const[u,w]of[[-20,42],[22,44],[-36,36]])jaPine(p,u,0,w,6);for(let u=-3;u<=3;u++)for(let w=37;w<=50;w++)p(u,0,w,SANDSTONE);p.chest(8,1,46,5,0)},
 // 銀閣寺：觀音殿 8×7、向月台和銀沙灘、東求堂、銀閣寺垣
 gink(p){const L=RKWD,pd=(u,w)=>Math.min(Math.hypot((u-9)/15,(w-6)/8),Math.hypot((u-22)/10,(w+8)/9))+N.c.n2(u/7,w/7)*.12;for(let u=-34;u<=44;u++)for(let w=-34;w<=40;w++){const d=pd(u,w);if(d<1&&!(u<4&&Math.abs(w)<5)){p(u,-2,w,STONE);p(u,-1,w,WATER);p(u,0,w,AIR)}else if(d<1.12)p(u,0,w,hash(u,2,w)<.5?STONE:MOSSY);else p(u,0,w,w<-18||u>26?MOSS:hash(u,4,w)<.25?MOSS:GRASS)}
  const q=jaQ(p,-8,0,0,3);q.box(-6,0,-6,6,0,6,SANDSTONE);q.box(-5,1,-4,5,1,4,JAP);
  q.room(-4,1,-3,4,4,3,(u,y,w)=>{const f=Math.abs(w)===3,m=f?u:w;if(w===3&&Math.abs(u)<2&&y<4)return AIR;return Math.abs(u)===4&&f||m%3===0||y===4?L:y===1?L:SHOJI});q.box(-3,0,-2,3,0,2,TATAM);jaSk(q,4,3,4,3,JAH,.4);q.box(-4,5,-3,4,5,3,JAP);for(let u=-4;u<=4;u++)for(const w of[-4,4])q(u,6,w,FENCE);for(let u=-4;u<=4;u++)for(const w of[-4,4])q(u,5,w,L);
  q.room(-3,6,-3,3,8,3,(u,y,w)=>{const f=Math.abs(w)===3,m=f?u:w;return f&&Math.abs(u)===3||y===8?L:Math.abs(m)===2?JAW:w===3&&u===0?AIR:y===7||y===6?SHOJI:L});jaRoof(q,5,5,9,{h:3,k:JAH,e:JAH,nr:1,c:1.2});q(0,12,0,JAH);q(0,13,0,CU3);q(0,14,0,CU3);q(1,14,0,CU3);q(-1,15,0,CU3);q.box(2,1,-2,2,5,-2,LADDER);q.lad(2,1,5,-2,0);q(-2,3,0,CHOJI);q(0,8,0,LANTERN);q.box(-1,6,-2,1,6,-2,GOLDL);q(0,7,-2,GOLDL);q.chest(-2,6,1,1,2);
  // 銀沙灘：一條一條的波紋；向月台：平頂的沙錐
  for(let u=-2;u<=22;u++)for(let w=-20;w<=-4;w++){const d=Math.hypot((u-10)/12,(w+12)/7.5)+N.c.n2(u/8,w/8)*.1;if(pd(u,w)<1.15)continue;p(u,0,w,SANDSTONE);if(d<1)p(u,1,w,rkoMod(u+Math.round(Math.sin(w/3)),4)<2?BXSL+2:BXSL+9)}for(let y=1;y<=2;y++)p.disc(-6,y,-12,y===1?2.6:1.5,BXCO);
  // 東求堂、本堂
  {const t=jaQ(p,14,1,-26);jaHall(t,8,5,4,{p:L,k:JAH,e:JAH,d:2,w:(u,y,w)=>u%2?SHOJI:JAW,f:TATAM});t.box(-10,-1,-7,10,-1,8,SANDSTONE);t(0,4,0,LANTERN);t.box(-2,1,-3,2,1,-3,JAP);t(0,2,-3,GOLDL);t.chest(4,1,-2,5,1);for(let u=-2;u<=2;u++)t.st(u,0,7,BXST+3,3)}
  // 進來的路：七公尺高的樹籬夾著，50 公尺長
  for(let w=16;w<=52;w++){for(let u=-26;u<=-20;u++)p(u,0,w,Math.abs(u+23)<3?SANDSTONE:STONE);for(const s of[-28,-27,-19,-18])p.box(s,1,w,s,s===-28||s===-18?7:3,w,s===-27||s===-19?(w&1?BAMBOO:JAP):LEAVES)}for(let u=-23;u<=-12;u++)for(let w=8;w<=15;w++)p(u,0,w,SANDSTONE);
  for(let i=0;i<34;i++){const a=hash(i,1,8)*6.28,r=28+hash(i,2,8)*18,u=Math.round(5+Math.cos(a)*r),w=Math.round(Math.sin(a)*r);if(u<-12&&w>4||pd(u,w)<1.4||w<-14&&w>-36&&u>2&&u<27||Math.hypot(u,w)>46)continue;i%3===0?jaPine(p,u,0,w,6):jaSak(p,u,0,w,6,[MPL,MPL+1,LEAVES][i%3])}for(const[u,w]of[[-14,4],[26,-20],[-16,-10]])jaLamp(p,u,w);
  // 山腰的展望步道
  for(let u=28;u<=40;u++)p.box(u,0,-3,u,0,0,SANDSTONE)},
 // 二月堂：山坡上的舞台式佛堂，面向西邊，站在廊上可以往下看大佛殿的屋頂
 niga(p){const q=jaQ(p,0,0,0,1),D=RKWD;q.box(-16,0,-15,20,0,18,SBRICK);q.box(-13,1,-13,13,3,10,(BXCO+1));for(let u=-13;u<=13;u++)for(let w=-13;w<=10;w++)for(let y=1;y<=3;y++)if(rkoBox(u,w+1.5,13,11.5)>=0)q(u,y,w,jaStn(u,y,w));q.box(-13,4,-13,13,4,16,JAP);
  for(let u=-13;u<=13;u+=4)for(const w of[12,16]){q.box(Math.min(u,13),-9,w,Math.min(u,13),3,w,D)}for(let u=-13;u<=13;u++){q(u,2,16,D);q(u,5,16,FENCE)}for(let w=-13;w<16;w++){q(-13,5,w,FENCE);if(w<11||w>13)q(13,5,w,FENCE)}
  jaHall(jaQ(q,0,4,-2),10,10,6,{p:D,ov:4,r:9,g:7,d:3,s:4,w:(u,y,w)=>y>1&&y<5&&w===10?SHOJI:JAW});for(let u=-12;u<=12;u+=3){q(u,10,12,D);q(u,9,12,u%2?TWLAN:CHOJI)}const b=jaQ(q,0,4,-2);b.box(-3,1,-7,3,2,-5,JAR);b(0,3,-6,GOLDL);b(0,4,-6,GOLDL);for(const u of[-5,0,5])for(const w of[-3,4])b(u,5,w,CHOJI);b.chest(6,1,-6,5,1);
  for(let i=0;i<4;i++)for(let w=11;w<=13;w++){q.box(14+i,1,w,14+i,3-i,w,STONE);q.st(14+i,4-i,w,BXST+1,1)}q(18,1,10,BXWA+1);q(18,2,10,CHOJI);q.chest(-11,5,14,4,0);jaLamp(q,-15,16);for(const[u,w]of[[-16,-10],[18,-10]])jaSak(q,u,0,w,6,MPL)}
});
rkoBT=thmAdd({k:'kansai1',real:1,H:144,n:'真實比例・奈良、大阪、京都、神戶',sn:'關西周遊券',d:'1 格就是 1 公尺：48 公尺高的大佛殿裡，坐著 15 公尺高的大佛',in:'前面就是東大寺南大門，小心鹿會跟著你',R:880,G:RKG,sp:[180,104,0,.1],fr:[189,106],fb:BXCO+4,pad:5,col:rkoBcol,trees:rkoBtree,
 marks:[{k:'ndm',n:'東大寺南大門',h:'一進來就看得到，門裡站著兩尊 8 公尺高的仁王',u:180,w:58,r:26,lod:4,a:[0,24]},{k:'tdj',n:'東大寺大佛殿',h:'穿過南大門一直往北走',u:RKTD[0],w:RKTD[1],r:92,br:112,nf:0,lod:4,a:[0,60]},{k:'niga',n:'東大寺二月堂',h:'大佛殿東邊的山坡上，站在廊上可以看到整個奈良',u:300,w:-262,r:22,br:30,g:RKG+10,lod:4,a:[-20,0]},{k:'nara',n:'奈良公園與興福寺',h:'南大門的西邊，有五重塔和很多鹿',u:30,w:150,r:72,br:84,lod:4,a:[-5,8]},{k:'oskj',n:'大阪城天守',h:'西邊的城，過了護城河爬上本丸',u:RKOS[0],w:RKOS[1],r:58,br:82,g:RKG+12,nf:1,lod:4,a:[0,56]},{k:'tstk',n:'通天閣與新世界',h:'大阪城的南邊，整條街都是大招牌',u:RKTS[0],w:RKTS[1],lx:[24,80],r:40,br:84,lod:4,a:[0,30]},{k:'kobe',n:'神戶港塔',h:'西南邊的港口，紅色鼓形的塔',u:RKKB[0],w:RKKB[1],r:38,br:80,nf:1,g:RKG,lod:4,a:[0,26]},{k:'byod',n:'平等院鳳凰堂',h:'宇治川旁邊，十圓硬幣上的那座殿堂',u:RKBY[0],w:RKBY[1],r:52,br:58,lod:4,a:[4,42]},{k:'gink',n:'銀閣寺',h:'東山腳下，走過高高的樹籬',u:RKGK[0],w:RKGK[1],r:48,br:58,lod:4,a:[-23,46]}],
 zone:(u,w)=>{const t=rkoB(Math.floor(u),Math.floor(w))[1];return u<-90?(w>330?'神戶港':'大阪'):w>240?'宇治':u>380&&w>-120?'京都東山':t===11?'若草山':'奈良'},
 loot:()=>[[ONIGI,2,5,.6],[SUSHI,1,4,.5],[EMERALD,3,8,.6],[GINGOT,2,6,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]],onStamp(n,N){if(n===N)achieve('rkoball')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#f3c79a',0,0,120,72);R('#fbe6c4',0,30,120,14);R('#8a9a58',0,54,120,18);g.fillStyle='#40475a';for(const[y,a,h]of[[16,24,12],[34,36,8]]){g.beginPath();g.moveTo(48-a*.55,y);g.lineTo(48+a*.55,y);g.lineTo(48+a,y+h);g.lineTo(48-a,y+h);g.fill()}R('#f4ede0',28,28,40,6);R('#f4ede0',22,42,52,13);for(let x=22;x<75;x+=7)R('#4a3424',x,42,2,13);R('#c08a40',43,43,10,12);R('#e8b840',34,13,2,4);R('#e8b840',60,13,2,4);R('#b8c0c8',98,24,5,31);R('#d8dde2',94,28,13,6);R('#d03828',99,12,2,12);R('#b07840',84,58,8,4);R('#b07840',91,55,3,4);R('#b07840',85,62,1,4);R('#b07840',90,62,1,4)}});
for(const m of rkoBT.marks)if(RKBB[m.k])m.build=RKBB[m.k];
ACHV.push(['rkoball','關西周遊','走遍奈良、大阪、京都和神戶的所有地標']);
rkoAT=thmAdd({k:'korea1',real:1,H:464,n:'真實比例・韓國',sn:'韓國旅行護照',d:'1 格就是 1 公尺：山頂的首爾塔、佛國寺、水原華城、濟州的火山口',in:'水池那一邊就是慶會樓，池子有 128 公尺長',R:1450,G:RKG,sp:[-36,10,0,.06],fr:[-24,14],fb:BXCO+7,pad:5,col:rkoAcol,trees:rkoAtree,
 marks:[{k:'kyhr',n:'景福宮慶會樓',h:'一進來就看得到，走石橋上去',u:RKKH[0],w:RKKH[1],r:60,br:92,nf:1,g:RKG,lod:4,a:[24,68]},{k:'bukc',n:'北村韓屋村',h:'東北邊的山坡，順著巷子往上走',u:RKBC[0],w:RKBC[1],r:12,br:6,nf:1,g:RKG+Math.round(rkoHb(RKBC[1])),lod:4,a:[0,0]},{k:'nams',n:'南山首爾塔',h:'東北邊最高的山頂，塔高 237 公尺',u:RKNS[0],w:RKNS[1],r:36,br:38,g:RKG+200,lod:4,a:[0,24]},{k:'bulg',n:'慶州佛國寺',h:'往西走，山腳下的石造高台',u:RKBG[0],w:RKBG[1],r:78,br:72,lod:4,a:[0,46]},{k:'jang',n:'水原華城長安門',h:'過了漢江往南走，半圓形的甕城',u:RKJA[0],w:RKJA[1],r:46,br:42,lod:4,a:[0,-40]},{k:'hwah',n:'華虹門與訪花隨柳亭',h:'沿著長安門的城牆往東走',u:RKHH[0],w:RKHH[1],r:34,br:56,nf:1,g:RKG,lod:4,a:[2,-10]},{k:'yong',n:'海東龍宮寺',h:'東南邊的海岸，走過石橋就到',u:RKYG[0],w:RKYG[1],r:38,br:68,nf:1,g:RKG+6,lod:4,a:[-26,4]},{k:'jeju',n:'濟州石頭爺爺海邊',h:'最南邊的黑色海灘，兩尊石像在等你',u:RKJJ[0],w:RKJJ[1],r:58,br:62,lod:4,a:[0,12]},{k:'ilch',n:'城山日出峰火山口',h:'從石頭爺爺海邊順著步道爬上去，高 165 公尺',u:RKIL[0]+Math.round(285*RKIU[0]),w:RKIL[1]+Math.round(285*RKIU[1]),r:12,br:10,nf:1,g:RKG+165,lod:4,a:[0,0]}],
 zone:(u,w)=>{const t=rkoA(Math.floor(u),Math.floor(w))[1];return w>560&&u<-150?'濟州':t===4&&Math.abs(w-rkoHan(u))<40?'漢江':w>270&&u<430&&u>-420?'水原':u<-430&&w>-300?'慶州':u>660&&w>120?'釜山':w<-330&&t===3?'北漢山':'首爾'},
 loot:()=>[[BREAD,2,4,.6],[ORANGE,2,5,.5],[EMERALD,3,8,.6],[GINGOT,2,6,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]],onStamp(n,N){if(n===N)achieve('rkoaall')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#9fd0ee',0,0,120,72);R('#dcecf0',0,28,120,14);g.fillStyle='#4f8a58';g.beginPath();g.moveTo(58,54);g.quadraticCurveTo(92,14,122,54);g.fill();R('#eef0f2',90,12,3,22);R('#eef0f2',87,10,9,5);R('#e07028',91,0,1,10);R('#4a88b0',0,54,120,18);R('#c8ccd0',12,48,52,6);for(let x=14;x<64;x+=7)R('#c8ccd0',x,38,2,10);R('#b03028',12,28,52,9);for(let x=14;x<64;x+=5)R('#3f8a58',x,29,3,5);g.fillStyle='#3c4656';g.beginPath();g.moveTo(24,14);g.lineTo(52,14);g.lineTo(70,28);g.lineTo(6,28);g.fill();R('#f4f4f0',24,13,28,1);R('#78aac8',14,58,48,2);R('#78aac8',20,63,36,1)}});
for(const m of rkoAT.marks)if(RKAB[m.k])m.build=RKAB[m.k];
ACHV.push(['rkoaall','走遍韓國','從首爾塔一路走到城山日出峰，到過所有地標']);
/* 導覽員（realchina.js 的 rcngd）、奈良的鹿、濟州的馬 */
Object.assign(RCNSAY,{ndm:['南大門高 25 公尺，十八根大柱從地面一路通到屋頂。','左右兩尊金剛力士像高 8.4 公尺，八百多年前只花 69 天就刻好。'],tdj:['大佛殿寬 57 公尺，現在的這座比最早的還小了三分之一。','大佛坐著就有 15 公尺高。後面有根柱子開了洞，鑽過去會有好運。'],niga:['每年三月的取水節，會在這個走廊上揮舞大火把。','站在廊上往西看，下面就是大佛殿的屋頂。'],nara:['興福寺的五重塔高 50 公尺，是奈良最高的塔。','公園裡有一千多頭鹿，牠們會跟人點頭要仙貝。'],oskj:['連石垣一共 55 公尺高。電梯光柱可以直接到最上層。','最上層外牆的金色圖案是老虎。'],tstk:['通天閣高 108 公尺，塔頂的燈會預報明天的天氣。','展望台上的比利肯，聽說搔他的腳底會有好運。'],kobe:['塔身是 32 根直的鋼管，斜斜地圍起來就變成中間細、兩頭寬。'],byod:['十圓硬幣上的建築就是這裡。','屋頂上有一對金色的鳳凰。'],gink:['銀閣其實沒有貼銀箔。','白色的沙灘叫銀沙灘，旁邊的沙堆叫向月台。'],
 kyhr:['樓下有 48 根石柱，外圈是方的，裡面是圓的。','國王以前在這裡宴請外國使節，還會在池子裡划船。'],bukc:['這裡的韓屋現在還有人住，請小聲一點。','韓屋的地板下面是空的，熱煙從底下經過，冬天很暖和。'],nams:['塔高 237 公尺，加上南山，塔頂比海面高 480 公尺。','欄杆上掛滿了情侶留下的鎖頭。'],bulg:['下面是白雲橋，上面是青雲橋，加起來 33 階。','西邊是釋迦塔，東邊是多寶塔，兩座塔都有一千兩百多年了。'],jang:['長安門是水原華城的北門，也是正門。','外面半圓形的牆叫甕城，敵人衝進來會被四面包圍。'],hwah:['華虹門有七個拱，河水從城牆底下流過去。','上面的訪花隨柳亭，是整座華城視野最好的地方。'],yong:['韓國的寺廟大多在山裡，這座卻蓋在海邊。','走下 108 級石階，就會聽到海浪的聲音。'],jeju:['石頭爺爺叫做 dol hareubang，真正的大約跟你一樣高。','入口這兩尊是 5 公尺高的大型複製品。'],ilch:['城山日出峰是海底火山噴出來的，火山口直徑約 600 公尺。','這裡是看日出最有名的地方。']});
function rkoSpn(T,col,L){const u=P.p.x-THX,w=P.p.z-T.Z;for(const[ty,n,ok]of L){let c=0;for(const m of mobs)if(m.type===ty)c++;if(c>=n||Math.random()>.5)continue;const A=Math.random()*6.283,r=14+Math.random()*24,U=Math.floor(u+Math.cos(A)*r),W=Math.floor(w+Math.sin(A)*r),x=THX+U,z=T.Z+W;if(!loadedAt(x,z)||!ok(U,W))continue;const q=col(U,W);if(q[1]!==0)continue;const y=chunks.get(K(x>>4,z>>4)).hmap[(x&15)+(z&15)*CS];if(y>q[0]+2)continue;const m=spawnMob(ty,x+.5,y+.05,z+.5);if(m)m.home=[x+.5,y,z+.5]}}
rkoBT.spawn=()=>{rcnSpawn();rkoSpn(rkoBT,rkoB,[['deer',9,(u,w)=>u>-80&&u<340&&w>-120&&w<232]])};
rkoAT.spawn=()=>{rcnSpawn();rkoSpn(rkoAT,rkoA,[['horse',4,(u,w)=>w>500&&u<-150]])};
/* 遠景：地形照抓，街上的房子改成一棟一個方盒子，城牆畫成一段一段（不然每 8 格取一點會變成尖錐） */
{const f=fvLand;fvLand=function(T,a0,b0,n){if(T!==rkoAT&&T!==rkoBT)return f(T,a0,b0,n);rkoFv=1;try{f(T,a0,b0,n)}finally{rkoFv=0}
 const p=[],c=[],ix=[],A=T===rkoAT,col=A?rkoA:rkoB,G=RKG,S=n*8,mix=(a,b,k)=>a.map((v,i)=>v*(1-k)+b[i]*k),bx=(u,w,du,dw,y0,y1,k,k2)=>{const v=(x,y,z)=>[u+x*du,y?y1:y0,w+z*dw];for(const[F,sh]of[[[[0,0,0],[1,0,0],[0,1,0],[1,1,0]],.7],[[[0,0,1],[1,0,1],[0,1,1],[1,1,1]],.7],[[[0,0,0],[0,0,1],[0,1,0],[0,1,1]],.8],[[[1,0,0],[1,0,1],[1,1,0],[1,1,1]],.8],[[[0,1,0],[1,1,0],[0,1,1],[1,1,1]],1]]){const o=p.length/3;for(const q of F){p.push(...v(...q));const m=sh===1?k2:k;c.push(m[0]*sh,m[1]*sh,m[2]*sh)}ix.push(o,o+1,o+2,o+2,o+1,o+3)}},W0=fvCol(BXCO,1),D0=fvCol(KWARA,1),gl=fvCol(TGLS,1),fl=(P,o)=>Math.ceil((o)/P);
 const L1=(A?rkoAL:rkoBL)(1),L2=A?null:rkoBL(2);for(let cu=Math.floor(a0/72);cu<=(a0+S)/72;cu++)for(let cw=Math.floor(b0/52);cw<=(b0+S)/52;cw++)for(let i=0;i<4;i++)for(let j=0;j<2;j++){const U=cu*72+12+i*15,W=cw*52+12+j*20;if(U<a0||U>=a0+S||W<b0||W>=b0+S||col(U,W)[1]!==1||hash(U,8,W)<.06||!L1(U,W,14,19))continue;const q=hash(U,5,W),q3=hash(U,8,W),C=A?[BXCO,BRICK,BXCO+1,CALCITE,TERRA+1,BXCO][q3*6|0]:[BXCO+1,BXCO,BXCO+2,TERRA+1,BRICK,CALCITE,BXCO+1][q3*7|0],H1=Math.max(2,Math.round((3+q*q*13)*(A?1.1:1)))*3+2;bx(U,W+(j?2:0),14,18,G,G+H1+2,mix(fvCol(C,1),gl,hash(U,6,W)<.6?.45:.2),fvCol(BXCO+2,1))}
 if(!A)for(let cu=Math.floor(a0/52);cu<=(a0+S)/52;cu++)for(let cw=Math.floor(b0/36);cw<=(b0+S)/36;cw++)for(let i=0;i<4;i++)for(let j=0;j<2;j++){const U=cu*52+8+i*11,W=cw*36+8+j*14;if(U<a0||U>=a0+S||W<b0||W>=b0+S||col(U,W)[1]!==2||hash(U,5,W)<.07||!L2(U,W,10,13))continue;bx(U,W+(j?2:0),11,12,G,G+9,mix(W0,fvCol(BXWD+9,1),.5),D0)}
 if(A&&a0<304&&a0+S>118&&b0<-62&&b0+S>-306)for(let i=0;i<=4;i++)for(const x0 of[5,21])for(let k=0;k<4;k++)for(let j=0;j<4;j++){const U=118+i*37+x0,Z=k*76+j*18,W=-62-Z-17;if(U>300||W<-306||U<a0||U>=a0+S||W<b0||W>=b0+S)continue;const g=G+Math.round(rkoHb(-62-(Z+9)));bx(U,W,16,9,g,g+7,mix(W0,fvCol(BXWD+8,1),.4),D0)}
 if(A&&b0<360&&b0+S>300)for(let u=Math.max(a0,-330);u<Math.min(a0+S,262);u+=8){const z=Math.round(rkoWz(u)),q=col(u,z);if(q[1]===7)bx(u,z-2,8,6,q[0]-6,q[0]+2,fvCol(STONE,1),fvCol(SBRICK,1))}
 if(ix.length)fvMk(p,c,ix)}}
rkoAM.clear();rkoBM.clear();
