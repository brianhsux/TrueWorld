'use strict';
/* 江戶與戰國。照史料復原，想像的部分寫在這裡和 NOTES.md，也由導覽員說出來。1 格 = 1 公尺，字首 red
   ======== edo1：江戶 ========
   日本橋 長 37 間 4 尺 5 寸（約 69）、寬 4 間 2 尺 5 寸（約 8），是《見聞集》寫的初代木橋（查到）；弧度、橋腳是估計
   寬永天守 一重 18×16 間、二重 15×13、三重 12×10、四重 10×8、五重 8×6，一間 7 尺；連天守台高 58.63（查到）；各層的高度是分配出來的
   長屋 一戶寬 9 尺（2.7）深 2 間（3.6）；湯屋 寬 5 間半（10）深 13 間（23.6）、兩層樓（查到）；石榴口的樣子是估計
   芝居小屋 舞台寬 6 間（11，查到）；寬 11 間（20）是記憶值，深 44 參考現存的金丸座（24 間 2 尺，查到） */
const REDG=12,REDC=[-380,-150],REDN=[0,-60],REDL=[150,110],REDS=[170,-215];let redAT=null;
const redAM=new Map();function redA(u,w){const key=(u+2000)*8192+w+2000;let c=redAM.get(key);if(c)return c;const G=REDG;let h=G,t=1;const x=u-REDC[0],z=w-REDC[1],m=Math.max(Math.abs(x),Math.abs(z));
 const rv=Math.abs(w-REDN[1]-Math.max(0,Math.abs(u)-90)**1.2*.03*Math.sin(u/70))-33;
 if(m<=84){h=G+10;t=9;if(Math.abs(z)<=6&&x>44){h=G+Math.round((84-x)/4);t=5}else if(m>=83)t=7}
 else if(m<=110){if(Math.abs(z)<=6&&x>0){t=5}else{h=G-5;t=4}}
 else if(m<=122){t=0;if(Math.abs(z)<=6&&x>0)t=5}
 else if(u>430||u>-271&&rv<=0){h=G-5;t=4}
 else if(u>-271&&rv<=5||u>425)t=6
 else if(Math.abs(u)<=6||u>=-44&&u<=100&&w<-93&&w>-192||Math.abs(u)<27&&w>-28&&w<-6||Math.abs(w-4)<=4||Math.abs(w+150)<=5&&u<0&&u>-262||Math.abs(w+141)<=4&&u>0||Math.abs(u-315)<=4)t=5;
 else if(u<-262&&Math.hypot(x,z)<230&&w<120||Math.hypot(u,w)>640)t=0;
 c=[h,t];if(redAM.size>300000)redAM.clear();redAM.set(key,c);return c}
const redAL=rkoLots(redA,()=>redAT),redWd=[BXWD+8,BXWD+9,BXWD+25,BXWD+8],redNo=[BXCO+9,BXCO+12,BXCO+4,BXCO+9,BXCO,BXCO+7];
/* 江戶的街：前面是兩層樓的表店（藍布簾、土牆黑瓦），兩排中間藏著長屋的巷子 */
function redTown(u,w,set,Y,L){const PU=52,PW=48,rd=8,x=rkoMod(u,PU),z=rkoMod(w,PW),dirt=()=>hash(u,2,w)<.94?PALE:SANDSTONE;if(rkoFv){set(Y,PALE);return}
 if(x<rd||z<rd){set(Y,dirt());if(x===0&&z===28){set(Y+1,BXWD+8);set(Y+2,CHOJI)}else if((x===7||z===7)&&hash(u>>1,6,w>>1)<.025)set(Y+1,BARREL);return}
 const LW=11,i=(x-rd)/LW|0,a=x-rd-i*LW,Z=z-rd,U=u-a;set(Y,dirt());if(i>3)return;
 if(Z>=14&&Z<26){const n=Z-14,a0=x-rd;if(!L(U,w-n,LW-1,11)||!L(U,w-Z,LW-1,13))return;if(n===0||n>10){if(n===0&&a0%4===1&&hash(u,3,w)<.2)set(Y+1,BARREL);return}
  const k=n-1,f=k===0||k===8,mid=k===4,s=a0%4===0;if(a0>43)return;set(Y,k===1||k===7?DIRT:TATAM);if(f||mid||s)for(let y=1;y<4;y++)set(Y+y,f&&a0%4===2&&y<3?AIR:f&&!s?(a0%4===1?SHOJI:BXWD+9):BXWD+9);else if(a0%4===3&&(k===1||k===7))set(Y+1,FURNACE);else if(a0%4===1&&(k===3||k===5)&&hash(u,1,w)<.6)set(Y+1,DTAB);set(Y+4+(k>1&&k<7?1:0),mid?BXWD+8:BXCO+2);return}
 const j=Z<14?0:1,b=j?PW-1-z:Z,W=w-Z+j*26,q=hash(U,5,W),q2=hash(U,6,W);if(!L(U,W,LW-1,13)||q<.04){if(hash(u,9,w)<.05)set(Y+1,TALLGRASS);return}
 if(b>11)return;const wd=redWd[q2*4|0],kr=q2>.55,e=a===0||a===10,f=b===1,g=b===11,H2=q<.35?6:7,wl=kr?(q>.7?BXCO+3:BXCO):wd;if(b===0){set(Y+4,KWARA);if(a===8&&q>.5){set(Y+3,CHOJI)}return}
 set(Y,b<4?DIRT:TATAM);if(e||f||g){for(let y=1;y<=H2;y++)set(Y+y,f&&!e?(y===3&&a%2?redNo[q*37%6|0]:y<4?(a<3||a>7?(a%2?wd:SHOJI):AIR):y===4?wd:y===6&&a%2?(hash(a,3,U)<.5?LITW:BXCO+3):wl):y<4&&!g?wd:g&&a===3&&y<3?AIR:wl)}
 else{set(Y+4,wd);if(a===5&&b===6)set(Y+3,CHOJI);if(b===5&&(a===2||a===8))set(Y+1,q2<.3?BARREL:q2<.6?DTAB:BOOKSH)}
 const r=Math.round(Math.min(b-1,11-b)*.6);set(Y+H2+1+r,KWARA);if(b===6)set(Y+H2+2+r,BXCO+2)}
function redAcol(u,w,set){const G=REDG,[h,t]=redA(u,w),q=hash(u,71,w);set(0,BEDROCK);const st=t===7||t===5&&h>G;for(let y=1;y<h;y++)set(y,st&&y>=G-5?jaStn(u,y,w):y>h-4?DIRT:STONE);
 if(t===4){set(h,q<.6?SAND:DIRT);for(let y=h+1;y<G;y++)set(y,WATER);return}
 set(h,t===7?SBRICK:t===6?jaStn(u,h,w):t===5?(q<.94?PALE:SANDSTONE):t===9?(q<.8?PALE:BXCO+1):GRASS);if(t===1){redTown(u,w,set,h,redAL(1));return}
 if(t===0&&!rkoFv){if(q<.08)set(h+1,TALLGRASS);else if(q>.985)set(h+1,BUSH)}}
function redAtree(u,w,put){const q=hash(u,7,w);if(q>.02)return;const[h,t]=redA(u,w);if(thmNear(redAT,u,w,5))return;const v=hash(u,3,w);
 if(t===6){if(q<.012&&Math.abs(u)>24&&u%3===0&&redA(u,w+4)[1]!==4&&redA(u,w-4)[1]!==4)rkoWil(put,u,h,w);return}if(t!==0||q>.011)return;for(const[a,b]of[[4,0],[-4,0],[0,4],[0,-4]])if(redA(u+a,w+b)[1]!==0)return;if(v<.75)rkoPin(put,u,h,w,5+(v*7|0));else jaSak(put,u,h,w,5,v<.88?PINKLEAF:LEAVES)}
/* 往上的木樓梯：從 (u,w) 往 (du,dw) 方向，一格高一格深，寬 2，頭上挖空 */
const redSt=(q,u,w,du,dw,y0,y1,k=BXWD+9,n=2)=>{for(let i=0;i<y1-y0;i++)for(let j=0;j<n;j++){const x=u+du*i+(dw?j:0),z=w+dw*i+(du?j:0),y=y0+1+i;q(x,y,z,k);if(i)q(x,y-1,z,k);for(let e=1;e<=3;e++)q(x,y+e,z,AIR)}};
/* 江戶的店：正面朝 +w，a 半寬、b 半深；o.no 布簾顏色、o.fill 擺貨 */
function redShop(q,a,b,o={}){const wl=o.w||BXCO,wd=o.wd||BXWD+8,H=o.h||8;for(let u=-a;u<=a;u++)for(let w=-b;w<=b;w++){const e=Math.abs(u)===a,f=w===b,g=w===-b;q(u,0,w,w>b-3?DIRT:w===b-3?BXWD+9:TATAM);for(let y=1;y<=H;y++){let k=AIR;if(e||f||g)k=f&&!e?(y<3?(Math.abs(u)%5===4?wd:AIR):y===3?(Math.abs(u)%5===4?wd:o.no||BXCO+9):y===4?wd:y===6||y===7?(rkoMod(u,2)?wd:LITW):wl):y<4?wd:wl;else if(y===4)k=BXWD+9;q(u,y,w,k)}}
 for(let u=-a-1;u<=a+1;u++){q(u,4,b+1,KWARA);q(u,4,b+2,BXSL+6)}for(let u=-a+3;u<a;u+=5)q(u,3,0,CHOJI);q.lad(a-1,1,4,-b+1,0);for(let u=-a+4;u<a-2;u+=5){q(u,5,0,DTAB);q(u,7,-1,CHOJI)}jaRoof(q,a+1,b+2,H+1,{h:Math.round(b*.75),g:a,w:wl,c:1})}
/* 小船：木殼、槳、貨 */
const redBoat=(p,U,W,L,c,al=0)=>{const P=(i,y,j,k)=>al?p(U+j,y,W+i,k):p(U+i,y,W+j,k);for(let i=-L;i<=L;i++){const e=Math.abs(i)>L-2?0:1;for(let j=-e-1;j<=e+1;j++){const s=Math.abs(j)===e+1;P(i,-1,j,BXWD+9);P(i,0,j,s||Math.abs(i)===L?BXWD+8:Math.abs(i)<L-2&&c?(typeof c==='function'?c(i,j):c):AIR)}}P(-L,1,0,BXWD+8);P(L,1,0,BXWD+8)};
const redFs=(a,b)=>[CARPET+1,CARPET+3,CARPET,CARPET+3,CARPET+5,ICE,CARPET+3][hash(a,9,b)*7|0];
const REDX={
 // 日本橋：長 69、寬 8 的木拱橋（u 東西、w 南北），北岸東邊是魚市場，南頭有告示牌
 nihb(p){const Y=w=>1+Math.round(5*(1-(w/35)**2));
  for(let w=-35;w<=35;w++){const y=Y(w);for(let u=-4;u<=4;u++){for(let k=1;k<=6;k++)p(u,y+k,w,AIR);p(u,y,w,BXWD+(rkoMod(w,2)?1:9));if(Math.abs(w)<33)p(u,y-1,w,Math.abs(u)%4===0?BXWD+8:AIR)}
   for(const s of[-5,5]){p(s,y,w,BXWD+8);p(s,y+1,w,FENCE);const n=rkoMod(w,10)===0;if(n||Math.abs(w)===35){p(s,y+1,w,BXWD+8);p(s,y+2,w,BXWD+8);p(s,y+3,w,COPG)}else p(s,y+2,w,BXSL+6)}
   if(rkoMod(w,8)===0&&Math.abs(w)<33){for(const u of[-4,0,4])p.box(u,-5,w,u,y-1,w,BXWD+8);p.box(-5,y-2,w,5,y-2,w,BXWD+8);p.box(-4,0,w,4,0,w,BXWD+9)}}
  for(const s of[-1,1])for(let k=36;k<=44;k++)for(let u=-6;u<=6;u++)p(u,0,s*k,hash(u,1,k)<.94?PALE:SANDSTONE);
  // 南頭西側的高札場（告示牌），東側的番屋
  for(let i=0;i<9;i++)for(let j=0;j<5;j++){p(-19+i,1,42+j,SBRICK);p(-19+i,2,42+j,i%8&&j%4?PALE:FENCE)}p.box(-19,2,44,-19,6,44,BXWD+8);p.box(-11,2,44,-11,6,44,BXWD+8);for(let i=0;i<7;i++){p(-18+i,4,44,i%2?BXWD+1:BXCO);p(-18+i,5,44,i%2?BXCO:BXWD+1)}for(let i=-1;i<10;i++)for(let j=-1;j<2;j++)p(-19+i,7+(j?0:1),44+j,KWARA);
  {const q=jaQ(p,13,0,45,2);for(let u=-4;u<=4;u++)for(let w=-3;w<=3;w++){q(u,0,w,TATAM);const e=Math.abs(u)===4||Math.abs(w)===3;for(let y=1;y<=4;y++)q(u,y,w,e?(w===3&&Math.abs(u)<2&&y<3?AIR:y>1&&y<4&&u%2?SHOJI:BXWD+9):AIR)}jaRoof(q,5,4,5,{h:3,g:4,w:BXWD+9});q(0,4,0,CHOJI);q.chest(-2,1,-1,5,1)}
  // 北岸東邊：魚河岸。沿岸一條街，左右是魚店，前面擺「板舟」（放魚的木板攤）
  for(let u=7;u<=96;u++)for(let w=-62;w<=-34;w++)p(u,0,w,w>-37?SBRICK:hash(u,3,w)<.8?BXCO+1:STONE);
  for(let i=0;i<6;i++){const U=16+i*15,q=jaQ(p,U,0,-54);redShop(q,6,6,{no:[BXCO+9,BXCO+12,BXCO+9,BXCO+4,BXCO+9,BXCO+7][i],w:i%3===1?BXCO+3:BXCO,wd:i%2?BXWD+9:BXWD+8});for(let u=-4;u<=4;u++)for(const w of[-1,1])if(u%3){q(u,1,w,BXWD+9);q(u,2,w,redFs(U+u,w))}q.box(-4,1,-4,-3,2,-4,BARREL);if(i%2===0)q.chest(2,5,-3,5,i?1:2)}
  for(let i=0;i<13;i++){const U=11+i*6.5|0;for(let a=0;a<4;a++){for(let b=0;b<2;b++){p(U+a,1,-44+b,BXWD+9);p(U+a,1,-40+b,BXWD+9);p(U+a,2,-40+b,redFs(U+a,b));p(U+a,2,-44+b,redFs(U+a,b+5))}}if(i%3===0){p.box(U,1,-38,U,3,-38,BXWD+8);p.box(U+3,1,-38,U+3,3,-38,BXWD+8);p.box(U,1,-41,U,3,-41,BXWD+8);p.box(U+3,1,-41,U+3,3,-41,BXWD+8);for(let a=-1;a<=4;a++)for(let b=-42;b<=-37;b++)p(U+a,4,b,a%2?BXCO:BXCO+9)}p(U+5,1,-41,BARREL);if(i%2)p(U+5,2,-41,BARREL)}
  // 卸貨的棧橋：從岸邊斜下水面，旁邊停著運魚的船
  for(const U of[24,52,80]){for(let k=0;k<13;k++)for(let a=-1;a<=1;a++){p(U+a,0,-33+k,BXWD+9);if(k%4===3&&a)p.box(U+a,-5,-33+k,U+a,-1,-33+k,BXWD+8);for(let y=1;y<4;y++)p(U+a,y,-33+k,AIR)}redBoat(p,U-5,-25,6,(i,j)=>hash(i,U,j)<.7?redFs(i+U,j):AIR,1);redBoat(p,U+5,-24,6,(i,j)=>i%3?BARREL:AIR,1)}
  redBoat(p,-30,8,8,(i,j)=>i>-3&&i<5?HAYR:AIR);redBoat(p,-58,-12,7,(i,j)=>Math.abs(i)<4?BARREL:AIR);redBoat(p,34,14,8,(i,j)=>i>0&&i<6?LOG:AIR);redBoat(p,70,4,6,0);
  // 屋形船
  {const U=-42,W=-18;redBoat(p,U,W,9,0);for(let i=-5;i<=5;i++)for(let j=-2;j<=2;j++){p(U+i,3,W+j,BXWD+9);if(Math.abs(j)===2&&Math.abs(i)%5===0)p.box(U+i,1,W+j,U+i,2,W+j,BXWD+8);if(i%3===1&&Math.abs(j)===2)p(U+i,2,W+j,CHOJI)}}
  // 室町的大店：兩層樓、藍色布簾，屋簷下有招牌（橋北通往北邊的大街西側）
  for(let i=0;i<3;i++){const q=jaQ(p,-19,0,-50-i*26,3);redShop(q,12,9,{w:i===1?BXCO+3:BXCO,no:i===1?BXCO:BXCO+9});for(let u=-9;u<=9;u+=3)for(let y=0;y<2;y++)q(u,1+y,-5,[BXCO+4,BXCO+9,BXCO+6,BXCO+10,BXCO+7,BXCO+11][(u+9+y*3)/3%6]);for(const u of[-8,8]){q(u,4,11,BXWD+8);q(u,3,11,BXCO+(i?12:9));q(u,2,11,BXCO)}q.chest(0,1,-7,5,i?0:1)}
  for(let w=-128;w<=-36;w++)for(let u=-6;u<=6;u++)p(u,0,w,Math.abs(u)>5?SBRICK:hash(u,1,w)<.94?PALE:SANDSTONE);
  for(let i=0;i<4;i++){const q=jaQ(p,16,0,-73-i*14,1);redShop(q,6,8,{w:i%2?BXCO:BXCO+3,no:[BXCO+12,BXCO+9,BXCO+7,BXCO+4][i]});if(i===2)q.chest(3,1,-5,5,1)}},
 // 江戶城寬永天守：天守台 14 高，五層的平面照 7 尺一間換算，總高 58.6
 tens(p){const G0=(u,w)=>Math.max(Math.abs(u),Math.abs(w));
  for(let i=-83;i<=83;i++)for(const s of[-83,83])for(const[a,b]of[[i,s],[s,i]]){if(a===83&&Math.abs(b)<=6)continue;p(a,1,b,SBRICK);p(a,2,b,i%4===2?JAK:JAW);p(a,3,b,JAW);p(a,4,b,KWARA)}
  // 本丸入口：坡頂的櫓門
  {const q=jaQ(p,38,0,0,3);for(const s of[-1,1])q.box(s*13,1,-3,s*13,1,3,SBRICK);jaGate(q,11,3,6,5,{p:BXWD+8,s:4,d:4});for(const s of[-1,1])for(let k=12;k<=20;k++){for(let y=1;y<5;y++)q(s*k,y,0,y===1?SBRICK:JAW);q(s*k,5,0,KWARA)}}
  // 坡道兩邊的短牆
  for(let u=45;u<=82;u++)for(const s of[-7,7]){p(u,1,s,JAW);p(u,2,s,KWARA)}
  // 兩座角櫓
  for(const[U,W]of[[-72,-72],[72,-72],[72,72],[-72,72]]){const q=jaQ(p,U,0,W,W<0?0:2);q.box(-7,0,-6,7,2,6,SBRICK);q.box(-1,1,6,1,2,6,AIR);q.box(-1,1,5,1,1,5,AIR);q(0,1,5,SBRICK);q(-1,1,5,SBRICK);q(1,1,5,SBRICK);q.room(-6,3,-5,6,7,5,(u,y,w)=>w===5&&Math.abs(u)<2&&y<6?AIR:y===5&&(u+w)%3===0?JAK:JAW);jaSk(q,6,5,7,2);q.box(-5,8,-4,5,8,4,JAP);q.room(-4,9,-3,4,12,3,(u,y,w)=>y===10&&(u+w)%2?JAK:JAW);jaRoof(q,6,5,13,{h:4,g:4});q(0,6,0,CHOJI)}
  const q=jaQ(p,0,0,-30),K=COPG,E=GOLDL,W1=(u,y,w)=>BXCO+3;
  // 天守台：往上收的石牆，裡面是地下室（12×10 間）
  const bt=y=>Math.round(5*Math.pow(1-y/14,1.6));for(let y=0;y<14;y++){const a=20+bt(y),b=18+bt(y);for(let u=-a;u<=a;u++)for(let w=-b;w<=b;w++){const sh=Math.max(Math.abs(u)-a,Math.abs(w)-b)>-3,cel=Math.abs(u)<=12&&Math.abs(w)<=10&&y>=6;if(sh)q(u,y,w,Math.abs(u)===a&&Math.abs(w)>b-2||Math.abs(w)===b&&Math.abs(u)>a-2?BXCO+1:jaStn(u,y,w));else if(cel)q(u,y,w,Math.abs(u)===12||Math.abs(w)===10?JAP:y===6?BXWD+9:(u%6===0&&w%5===0)?BXWD+8:AIR)}}
  // 南邊的小天守台和石階，從這裡進地下室
  for(let y=0;y<=6;y++){const b=y<6?1:0;for(let u=-9-b;u<=9+b;u++)for(let w=18;w<=33+b;w++)if(y===6||Math.abs(u)>7||w>31)q(u,y,w,y===6&&Math.abs(u)<9&&w<33?PALE:jaStn(u,y,w))}for(let u=-9;u<=9;u++)for(let w=19;w<=33;w++)if((Math.abs(u)===9||w===33)&&!(w===33&&Math.abs(u)<3)&&w>21){q(u,7,w,JAW);q(u,8,w,KWARA)}
  for(let i=0;i<6;i++)for(let u=-3;u<=3;u++){q.box(u,0,34+i,u,5-i,34+i,SBRICK);for(let y=6-i;y<11;y++)q(u,y,34+i,AIR)}for(let y=7;y<=10;y++)for(let u=-2;u<=2;u++)for(let w=10;w<=22;w++)q(u,y,w,AIR);for(let w=10;w<=20;w++)for(let u=-2;u<=2;u++)q(u,6,w,SBRICK);q.box(-3,11,17,3,11,22,BXWD+8);for(const u of[-3,3])q.box(u,7,21,u,10,21,BXWD+8);
  // 五層：[半寬, 半深, 地板, 到下一層的高]
  const L=[[19,17,14,10],[16,14,24,9],[13,10,33,8],[11,8,41,7],[8,6,48,5]];
  L.forEach(([a,b,y,h],i)=>{q.box(-a,y,-b,a,y,b,BXWD+9);const N=L[i+1];for(let u=-a;u<=a;u++)for(let w=-b;w<=b;w++){const e=Math.abs(u)===a,f=Math.abs(w)===b,m=Math.min(a-Math.abs(u),b-Math.abs(w));if(e||f)for(let Y=1;Y<=h;Y++)q(u,y+Y,w,Y>=h-1?JAW:(Y===2||Y===3)&&(e?w:u)%4&&rkoMod(e?w:u,4)!==1&&!(e&&f)?(i===4?SHOJI:rkoMod(e?w:u,2)?BXWD+8:LITW):Y===5&&i<3?BXWD+8:BXCO+3);else{for(let Y=1;Y<h;Y++)q(u,y+Y,w,AIR);if(m>3&&i===4)q(u,y,w,TATAM);if(N&&(Math.abs(u)>N[0]||Math.abs(w)>N[1]))q(u,y+h,w,JAP);if(m===3&&u%4===0&&(w+b)%4===3||m===3&&w%4===0&&(u+a)%4===3||Math.abs(u)===a-3&&Math.abs(w)===b-3)for(let Y=1;Y<h;Y++)q(u,y+Y,w,BXWD+8)}}
   for(const[u,w]of[[0,0],[-a+6,-b+5],[a-6,b-5],[a-6,-b+5],[-a+6,b-5]]){q(u,y+4,w,CHOJI)}if(N)jaSk(q,a,b,y+h-1,3,K,.5)});
  // 十二個千鳥破風（南北各三、東西各三），第四層南北是唐破風
  for(const r of[0,2]){const g=jaQ(q,0,0,0,r),z=[20,17,13,11];for(const u of[-9,9])jaGab(g,u,23,z[0],4,5,K,BXCO+3);jaGab(g,0,32,z[1],6,6,K,BXCO+3);for(let u=-5;u<=5;u++)for(let d=0;d<4;d++)g(u,47+Math.round(2*Math.cos(u/5*1.57)),z[3]-d,K);g(0,50,z[3],E)}
  for(const r of[1,3]){const g=jaQ(q,0,0,0,r);jaGab(g,0,23,22,6,6,K,BXCO+3);for(const u of[-6,6])jaGab(g,u,32,19,4,5,K,BXCO+3)}
  const t=jaRoof(q,11,9,52,{h:6,g:8,k:K,e:E,w:BXCO+3,c:1.25});for(const s of[-8,8]){q.box(s,t,0,s,t+1,0,GOLDL);q(s+Math.sign(s),t+1,0,GOLDL)}
  // 最上層的迴廊欄杆和窗
  for(let u=-3;u<=3;u++)for(const s of[-6,6])for(let y=49;y<=51;y++)if(Math.abs(u)<3&&y<51)q(u,y,s,y===49?FENCE:AIR);
  for(const u of[-9,-3,3,9])for(const w of[-7,0,7])q(u,12,w,CHOJI);L.forEach(([a,b,y])=>{for(let u=-a+3;u<a-2;u+=6)for(let w=-b+3;w<b-2;w+=6)if(q&&(u||w))q(u,y+4,w,CHOJI)});
  // 樓梯
  redSt(q,-9,6,1,0,6,14);redSt(q,8,-6,-1,0,14,24);redSt(q,-8,4,1,0,24,33);redSt(q,6,-4,-1,0,33,41);redSt(q,-5,2,1,0,41,48);
  q.chest(9,7,-7,5,1);q.chest(-12,15,-8,5,1);q.chest(5,49,-3,5,2);q.box(-5,15,-9,5,15,-9,BXWD+9);for(let u=-4;u<=4;u+=2)q(u,16,-9,u%4?IRONBLK:GOLDL);
  for(const[a,b]of[[-50,40],[50,46],[-56,-10],[54,-40],[-30,62],[24,64],[-62,20]])jaPine(p,a,0,b,6);p.chest(-40,1,60,5,0)},
 // 長屋與澡堂街：南邊是大街和表店，中間的木戶進去是裏長屋；東邊湯屋、西邊火見櫓
 naga(p){const dirt=(u,w)=>hash(u,2,w)<.94?PALE:SANDSTONE;for(let u=-44;u<=44;u++)for(let w=-44;w<=46;w++)p(u,0,w,dirt(u,w));
  for(const U of[-34,-21])redShop(jaQ(p,U,0,24),5,6,{no:U<-30?BXCO+12:BXCO+7,wd:BXWD+9,w:BXWD+9});redShop(jaQ(p,-8,0,24),5,6,{no:BXCO+9});p(-21,1,22,DTAB);
  // 長屋木戶
  p.box(-1,1,29,-1,4,29,BXWD+8);p.box(3,1,29,3,4,29,BXWD+8);p.box(-1,5,29,3,5,29,BXWD+9);for(let u=-1;u<=3;u++)p(u,4,29,u%2?BXWD+1:BXCO);p.box(0,3,29,2,3,29,AIR);
  for(let w=-34;w<=30;w++)for(let u=0;u<=2;u++)p(u,0,w,u===1?BXWD+9:dirt(u,w));
  // 兩邊各八戶：室內寬 3 深 4，門口是土間和爐灶
  const JOB=[c=>{c(4,1,0,BXCO+4);c(4,1,2,BXCO+6);c(3,1,2,BXCO)},c=>{c(4,1,0,LOG);c(4,2,0,BXWD+1);c(3,1,0,CRAFT)},c=>{for(const x of[3,4])c(x,1,2,DTAB);c(4,1,0,BOOKSH)},c=>{c(4,1,0,BARREL);c(4,1,1,BARREL)},c=>{c(4,1,0,BXCO+9);c(4,1,2,LOOMX)},c=>{c(4,1,1,DTAB);c(4,1,0,FPOT)},c=>{c(4,1,0,BXWD+17);c(4,1,2,BARREL)},c=>{c(4,1,2,DTAB)}];const LOOMX=BXCO+10;
  for(const s of[-1,1])for(let i=0;i<8;i++){const W=14-i*4,X=d=>s<0?-1-d:3+d,c=(d,y,z,k,m)=>p(X(d),y,W-z,k,m);for(let d=0;d<=5;d++)for(let z=-1;z<=3;z++){const e=z===-1||z===3,f=d===0||d===5;c(d,0,z,d<2?DIRT:TATAM);for(let y=1;y<=4;y++)c(d,y,z,e||f?(d===0&&z===1&&y<3?AIR:d===0&&!e&&y<4?SHOJI:d===5&&z===1&&y===2?BXPN+1:BXWD+9):AIR)}
   c(1,1,0,FURNACE);c(1,1,2,BARREL);JOB[(i+(s>0?3:0))%8]((a,y,z,k)=>c(a,y,z,k));c(3,4,1,i%3===1?CHOJI:AIR);for(let d=-1;d<=6;d++)for(let z=-1;z<=3;z++)c(d,5+(d>0&&d<5?1:0),z,d===2||d===3?BXWD+8:BXCO+2);if(i===5&&s<0)c(4,1,1,AIR);if(hash(i,4,s)<.5&&i%2)c(-0,3,0,BXCO+9)}
  p.chest(-5,1,-10,0,1);p.chest(7,1,2,1,0);
  // 曬衣竿、井、共用廁所、垃圾坑、稻荷小神社
  for(const w of[-4,6]){for(let u=-1;u<=3;u++)p(u,4,w,u===-1||u===3?BXWD+8:[BXCO+9,BXCO,BXCO+4][(u+w+12)%3])}
  p.disc(1,0,-25,2.4,SBRICK);p.disc(1,1,-25,1.4,BXWD+9,.6);p(1,0,-25,WATER);p(1,-1,-25,STONE);p(4,1,-25,BARREL);p(-2,1,-24,BARREL);p(4,1,-23,BXSL+6);for(const u of[-1,3])p.box(u,1,-27,u,4,-27,BXWD+8);p.box(-1,5,-27,3,5,-27,BXWD+8);
  p.box(-9,1,-28,-4,3,-25,BXWD+9);for(const u of[-8,-6]){p.box(u,1,-27,u,2,-26,AIR);p.box(u,1,-25,u,1,-25,AIR);p(u,2,-25,AIR);p(u,0,-27,BXCO+3)}p.box(-10,4,-29,-3,4,-24,BXWD+9);for(let u=-14;u<=-11;u++)for(let w=-28;w<=-25;w++)p(u,u===-14||u===-11||w===-28||w===-25?1:0,w,u===-14||u===-11||w===-28||w===-25?BXWD+9:DIRT);
  jaTo(p,9,0,-25,1,4);p.box(8,1,-31,10,1,-29,SBRICK);p.box(8,2,-31,10,3,-30,JAR);p.box(9,2,-30,9,3,-30,SHOJI);for(let k=-1;k<=1;k++)p.box(9+k*2-(k>0?1:0),4,-32,9+k*2+(k<0?1:0),4,-28,KWARA);p(8,2,-29,BXCO);p(10,2,-29,BXCO);
  // 湯屋：寬 11、深 24、兩層樓。左邊男湯、右邊女湯，中間是番台；最裡面低低的紅門叫石榴口，後面才是浴池
  {const q=jaQ(p,21,0,18),wd=BXWD+8;for(let u=-6;u<=6;u++)for(let w=-12;w<=12;w++){const e=Math.abs(u)===6,f=Math.abs(w)===12;q(u,0,w,w>8?DIRT:BXWD+1);for(let y=1;y<=8;y++)q(u,y,w,e||f?(f&&w>0&&(Math.abs(u)===3||Math.abs(u)===2)&&y<4?(y===3?BXCO+(u<0?9:4):AIR):y===6&&u%2&&w>0?LITW:y===4?wd:e&&y===3&&w%4===0?LITW:y<4?BXWD+9:BXCO):y===4?BXWD+9:AIR);if(u===0&&w<7&&w>-12&&!e)for(let y=1;y<4;y++)q(0,y,w,BXWD+1)}
   for(const s of[-1,1])for(const w of[10,6,2,-2,-5])q(s*3,4,w,GLOW);q.box(0,1,7,0,1,9,BXWD+9);q(0,2,9,BXWD+9);q(0,2,7,BXWD+8);for(const s of[-1,1]){q.box(s*5,1,3,s*5,2,7,BXWD+9);q.box(s*5,3,3,s*5,3,7,BXCO+12);for(let w=-6;w<=0;w+=2)q(s*5,1,w,BARREL);q(s*3,4,6,GLOW);q(s*3,4,-2,GLOW);
    // 石榴口：上面是彩繪的紅門楣，只留兩格高
    for(let u=1;u<=5;u++){q(s*u,3,-7,JAR);if(u===1||u===5)q.box(s*u,1,-7,s*u,2,-7,JAR)}q(s*3,3,-6,GOLDL);q(s*2,3,-6,JAK);q(s*4,3,-6,JAK);
    for(let u=1;u<=5;u++)for(let w=-11;w<=-8;w++){q(s*u,0,w,w===-8?BXWD+9:WATER);q(s*u,-1,w,BXWD+9);q(s*u,3,w,w===-10&&u===3?CHOJI:AIR)}}
   // 男湯那邊的梯子上二樓：喝茶下棋的大房間
   q.lad(-5,1,5,1,3);q.box(-5,1,2,-5,3,2,BXWD+9);for(let u=-5;u<=5;u++)for(let w=-11;w<=11;w++)if(!(u===-5&&w===1))q(u,4,w,Math.abs(u)===3&&(w===6||w===-2)?GLOW:BXWD+9);for(const w of[-6,-1,6]){q(2,5,w,DTAB);q(2,6,w,w===6?BXPN+1:AIR);q(-1,7,w,CHOJI)}q.chest(4,5,-9,5,1);jaRoof(jaQ(q,0,0,0,1),14,7,9,{h:5,g:13,w:BXCO,c:1});q.box(5,5,14,5,5,16,BXWD+8);q(5,4,16,BXCO+9);q(5,3,16,BXCO)
   // 後面燒水的地方
   q.box(-4,1,-15,4,2,-13,BRICK);q(0,1,-15,CAMPFIRE);for(let u=-5;u<=-2;u++)q.box(u,1,-17,u,2,-17,LOG)}
  // 火見櫓：高約 10
  {const U=-36,W=-8;for(const a of[-2,2])for(const b of[-2,2])p.box(U+a,1,W+b,U+a,11,W+b,BXWD+8);for(let y=3;y<9;y+=3)for(let k=-1;k<=1;k++)for(const s of[-2,2]){p(U+k,y,W+s,BXWD+9);p(U+s,y,W+k,BXWD+9)}p.box(U-2,8,W-2,U+2,8,W+2,BXWD+9);p.box(U,1,W-1,U,8,W-1,BXWD+8);p.lad(U,1,8,W,0);for(let k=-2;k<=2;k++)for(const s of[-2,2]){if(Math.abs(k)<2){p(U+k,9,W+s,FENCE);p(U+s,9,W+k,FENCE)}}for(let i=0;i<3;i++)p.box(U-3+i,12+i,W-3+i,U+3-i,12+i,W+3-i,i<2?BXWD+9:KWARA);p(U+1,11,W+1,BELL);p.chest(U+1,9,W-1,5,1)}
  // 西北邊的空地：米店的倉庫和菜攤
  for(const W of[-20,-34]){const q=jaQ(p,-21,0,W,3);q.room(-4,1,-6,4,6,6,(u,y,w)=>w===6&&Math.abs(u)<2&&y<4?AIR:y<3&&(u+w)%2?BXCO+3:BXCO);q.box(-3,0,-5,3,0,5,BXWD+9);jaRoof(jaQ(q,0,0,0,1),8,5,7,{h:4,g:7});for(let w=-5;w<0;w+=2)q.box(-3,1,w,-2,2,w,HAYR);q(0,5,0,CHOJI)}
  {const q=jaQ(p,26,0,-24,1);for(let u=-8;u<=8;u+=4){q.box(u,1,-3,u,3,-3,BXWD+8);q.box(u,1,3,u,3,3,BXWD+8)}q.box(-9,4,-4,9,4,4,BXWD+9);for(let u=-7;u<=7;u++)if(u%4){q(u,1,2,BXWD+9);q(u,2,2,[BXCO+7,BXCO+5,BXCO,BXCO+10][rkoMod(u,4)])}q.room(-8,1,-9,8,4,-4,(u,y,w)=>w===-4&&Math.abs(u)<2&&y<3?AIR:BXWD+9);q.box(-9,5,-10,9,5,-3,BXWD+8)}
  // 街上的攤子：蕎麥麵、天婦羅、握壽司
  for(const[U,c]of[[-28,BXCO+9],[-3,BXCO+4],[11,BXCO+12],[34,BXCO+9]]){for(const u of[-1,1]){p(U+u,1,36,BXWD+9);p.box(U+u,2,37,U+u,3,37,BXWD+8)}p(U,1,36,BXWD+9);p.box(U-2,4,35,U+2,4,38,BXWD+8);p.box(U-1,3,36,U+1,3,36,c);p(U+2,3,36,CHOJI)}
  rkoWil((u,y,w,k)=>p(u,y,w,k),38,0,40);rkoWil((u,y,w,k)=>p(u,y,w,k),-40,0,14)},
 // 芝居小屋：外寬 23、深 45。舞台開口 12，中央有會轉的圓舞台（這裡不會轉），左邊是花道，底下是奈落
 shib(p){for(let u=-40;u<=40;u++)for(let w=-34;w<=60;w++)p(u,0,w,hash(u,2,w)<.94?PALE:SANDSTONE);const q=jaQ(p,0,0,0),wd=BXWD+8,A=12,B=22,H=11;
  for(let u=-A;u<=A;u++)for(let w=-B;w<=B;w++){const e=Math.abs(u)===A,f=Math.abs(w)===B;q(u,0,w,BXWD+9);for(let y=1;y<=H;y++)q(u,y,w,e||f?(w===B&&y<3&&[0,6,7,-6,-7].includes(u)?AIR:(e?w:u)%5===0||y===6?wd:e&&(y===8||y===9)&&w>-6?SHOJI:y<4?BXWD+9:BXCO):AIR)}
  // 看戲的平場：一格一格的枡席
  for(let w=-4;w<=16;w++)for(let u=-A+4;u<=A-4;u++)q(u,0,w,rkoMod(u+1,3)===2||rkoMod(w,3)===2?BXWD+8:TATAM);
  // 兩側和後面的兩層桟敷：鋪紅毯、掛燈籠
  for(const s of[-1,1])for(let w=-4;w<=17;w++)for(let d=1;d<=3;d++){const u=s*(A-d);q(u,1,w,d===3?wd:BXCO+4);q(u,5,w,d===3?wd:BXCO+4);if(d===3){q(u,6,w,w%4===0?wd:BXCO+4);if(w%4===0)q.box(u,2,w,u,9,w,wd);else{q(u,4,w,w%4===2?TWLAN:AIR)}}else if(w%4===0&&d===1)q.box(u,6,w,u,8,w,SHOJI)}
  for(let u=-A+4;u<=A-4;u++)for(let w=18;w<=21;w++){q(u,5,w,w===18?wd:BXCO+4);if(w===18){q(u,6,w,u%4===0?wd:BXCO+4);if(u%4===0){if(u!==-4)q.box(u,1,w,u,9,w,wd)}else if(u%4===2)q(u,4,w,TWLAN)}}for(const s of[-1,1])for(let w=18;w<=21;w++)for(let d=1;d<=3;d++)q(s*(A-d),5,w,BXCO+4);
  q.box(A-1,1,20,A-1,5,20,wd);q.lad(A-1,1,5,21,0);q(A-1,2,17,AIR);for(let y=6;y<9;y++)q(A-1,y,20,AIR);
  // 花道：寬 2，從後面一路到舞台
  for(let w=-4;w<=17;w++)for(let k=0;k<2;k++){const u=-6+k;q(u,1,w,BXWD+1);for(let y=2;y<5;y++)if(q)q(u,y,w,AIR);if(rkoMod(w,4)===0)q(u-(k?-0:0),0,w,GLOW)}for(let u=-6;u<=-5;u++){q(u,1,18,BXWD+1);q.box(u,2,18,u,4,18,AIR);q(u,1,19,BXSL+6)}
  // 舞台：高 2（和花道差一階）、圓舞台半徑 3.6、松樹布景
  for(let u=-A+1;u<=A-1;u++)for(let w=-16;w<=-5;w++){const r=Math.hypot(u,w+10);q(u,1,w,wd);q(u,2,w,r<4.4&&r>3.4?BXWD+8:r<=3.4?BXWD+1:BXWD+9);if((u>5||u<-6)&&w===-5)for(let y=3;y<=8;y++)q(u,y,w,[BXCO+3,BXCO+12,BXCO][rkoMod(u,3)])}
  for(let u=-A+1;u<=A-1;u++){q(u,9,-5,wd);q(u,10,-5,BXCO+3);for(let y=3;y<=10;y++)q(u,y,-17,Math.abs(u)>9&&y<6?AIR:y<4?BXCO+7:BXCO+8);q(u,8,-6,rkoMod(u,4)===0?CHOJI:AIR)}
  for(let i=0;i<5;i++)q.box(-3+(i>2?1:0),3+i,-16,-2+(i>2?1:0),3+i,-16,wd);for(const[a,b,r]of[[-4,7,2],[1,8,3],[4,6,2]])for(let u=-r;u<=r;u++)for(let y=-1;y<=1;y++)if(Math.abs(u)+Math.abs(y)<=r)q(a+u,b+y,-16,PINE);for(const u of[-8,-7,7,8])q(u,3,-15,BXCO+11);q(-3,2,-5,GLOW);q(3,2,-5,GLOW);
  // 台下的奈落：轉舞台的木軸，也通到花道下面
  q.box(-10,-5,-16,10,-5,-5,STONE);for(let u=-10;u<=10;u++)for(let w=-16;w<=-5;w++)for(let y=-4;y<=0;y++)q(u,y,w,Math.abs(u)===10||w===-16||w===-5?SBRICK:y===0?wd:AIR);q.box(0,-4,-10,0,0,-10,LOG);for(let k=-3;k<=3;k++){q(k,-3,-10,wd);q(0,-3,-10+k,wd)}
  for(let w=-5;w<=17;w++){for(let u=-7;u<=-4;u++)for(let y=-5;y<=-1;y++)q(u,y,w,u===-7||u===-4||y===-5||w===17?SBRICK:AIR);if(rkoMod(w,6)===0)q(-6,-2,w,CHOJI)}q.box(-6,-4,-5,-5,-2,-5,AIR);for(const[a,b]of[[-7,-13],[7,-7],[7,-13]])q(a,-1,b,CHOJI);
  // 兩個出入口：後台的梯子、花道上的「鱉」升降口
  q.box(9,-4,-15,9,2,-15,LADDER);q.lad(9,-4,2,-15,0);q.box(9,-4,-16,9,2,-16,wd);for(let w=-14;w<=-13;w++)q(9,3,w,AIR);q.lad(-6,-4,1,12,2);q.box(-6,-4,13,-6,0,13,SBRICK);q.box(-5,-4,12,-5,0,12,SBRICK);q.chest(-8,-4,-8,5,2);
  // 後台
  for(let u=-A+1;u<=A-1;u++)for(let w=-21;w<=-18;w++)q(u,2,w,TATAM);for(let u=-A+1;u<=A-1;u++)q(u,1,-17,wd);for(const u of[-10,-9,-8,8,9,10])for(let y=3;y<6;y++)q(u,y,-17,Math.abs(u)>8?AIR:BXWD+9);for(const u of[-5,-2,2,5]){q(u,3,-20,DTAB);q(u,4,-21,GLASS);q(u,3,-21,wd)}q(0,6,-19,CHOJI);q.chest(0,3,-20,5,1);for(let u=-7;u<=7;u++)q(u,3,-18,u%2?AIR:[BXCO+4,BXCO+9,BXCO+10,BXCO+6][rkoMod(u>>1,4)]);
  // 上舞台的台階（平場兩側）
  for(const u of[7,8]){q(u,1,-4,BXWD+9);q(u,1,-5,wd)}q.chest(-9,6,6,1,1);
  for(const[a,b]of[[-4,2],[4,2],[-4,12],[4,12]]){q(a,10,b,CHAIN);q(a,9,b,GLOW)}for(const s of[-1,1])for(let w=-2;w<=16;w+=4){q(s*(A-2),4,w,CHOJI);q(s*(A-2),9,w,CHOJI)}for(let w=0;w<=16;w+=4)for(const u of[-7,0,7])q(u,11,w,GLOW);for(const u of[-8,-4,0,4,8])for(const w of[-14,-8])q(u,11,w,GLOW);for(let u=-8;u<=8;u+=4)q(u,4,20,CHOJI);
  // 屋頂和正面：上面是代表官方許可的「櫓」，屋簷下是一排演員看板
  jaRoof(jaQ(q,0,0,0,1),B+2,A+2,H+1,{h:9,g:B+1,w:BXWD+9,c:1});for(let u=-A-1;u<=A+1;u++)for(let w=B+1;w<=B+3;w++)q(u,6,w,KWARA);
  for(let u=-A+1;u<=A-1;u++)for(let y=7;y<=10;y++)q(u,y,B+1,rkoMod(u,4)===0?wd:y===7||y===10?BXWD+1:[BXCO+4,BXCO+6,BXCO+9,BXCO+7,BXCO+11,BXCO][rkoMod(u>>2,6)]);
  for(let u=-2;u<=2;u++)for(let w=0;w<=2;w++){q(u,11,B+1+w,wd);for(let y=12;y<=14;y++)if(Math.abs(u)===2||w!==1)q(u,y,B+1+w,y===13&&u===0?BXCO:BXCO+9);if(u%2===0&&w===2)q.box(u,15,B+1+w,u,17,B+1+w,BXPN+1)}
  for(let k=-10;k<=10;k+=4)q(k,5,B+3,TWLAN);for(const u of[-4,-3,3,4,9,10])q.box(u,1,B+1,u,2,B+1,BARREL);
  // 旗子、兩邊的芝居茶屋
  for(let i=0;i<5;i++)for(const s of[-1,1]){const U=s*(9+i*6),W=34;p.box(U,1,W,U,10,W,FENCE);p.box(U+s,4,W,U+s,10,W,[BXCO+4,BXCO+9,BXCO,BXCO+6,BXCO+7][i])}
  for(const s of[-1,1])for(let i=0;i<2;i++){const g=jaQ(p,s*27,0,14-i*17,s>0?1:3);redShop(g,7,8,{no:i?BXCO+4:BXCO+9,w:BXWD+9});for(let u=-6;u<=6;u+=3)g(u,3,10,TWLAN);if(!i)g.chest(-3,5,-5,5,1)}}
};
/* ======== edo2：戰國到鎖國 ========
   安土城 天主高約 32（查到，不含石垣是本檔的解讀）；大手道寬 6、直線約 180（查到）；八角形的朱紅樓層、三間四方的金色頂層、中央四層挑空放寶塔（內藤昌復元案，學界有爭議，查到）；
     一重約 42×36 是照 20×17 間換算的記憶值，石垣、每層高度、山高都是估計
   忍者屋敷 外表是普通農家、裡面三層，有旋轉門、陷阱、隱藏梯子、繩梯（甲賀流忍術屋敷，查到）；大小、房間位置、地道的走法是想像
   關原 笹尾山往東約 200 有馬防柵和竹矢來兩道柵欄（查到）；德川最後的陣地在東南約 1 公里，這裡縮成約 330；山高和陣地擺設是估計
   出島 扇形、約 15,000 平方公尺（查到）；南邊弧長 233、北邊 190、寬 70 是記憶值（算起來剛好約 14,800，對得上）；用水池 2.7×7.2（查到）；房子的位置照圖的印象擺，是示意 */
const REDZ=[-250,-330],REDZT=74,REDJ=[0,-70],REDK=[250,-330],REDD=[0,330],REDDW=-14,REDP=[330,-30];let redBT=null;
// 旋轉門看起來就是一片木牆（走過去推，redFlip 會把人轉到另一邊）；陷阱上面蓋的是踩了會掉下去的榻榻米（redFlip 處理）
const REDTK=GOLDL,REDTF=TATAM;
// 離大手道和轉折山路多遠；回傳 [距離, 路面高度]
const REDZP=[[-250,-50,0],[-250,-60,0],[-250,-240,54],[-292,-240,61],[-292,-290,71],[-262,-300,74]];
function redPt(u,w){let b=99,y=0;for(let i=0;i<REDZP.length-1;i++){const[a,c,h0]=REDZP[i],[x,z,h1]=REDZP[i+1],l=(x-a)**2+(z-c)**2,f=clamp(((u-a)*(x-a)+(w-c)*(z-c))/l,0,1),d=Math.max(Math.abs(u-a-f*(x-a)),Math.abs(w-c-f*(z-c)));if(d<b){b=d;y=h0+(h1-h0)*f}}return[b,y]}
const redLn=(L,u,w)=>{let n=999;for(let i=0;i<L.length-1;i++){const[a,b]=L[i],[x,y]=L[i+1],l=(x-a)**2+(y-b)**2||1,f=clamp(((u-a)*(x-a)+(w-b)*(y-b))/l,0,1);n=Math.min(n,Math.hypot(u-a-f*(x-a),w-b-f*(y-b)))}return n};
const redRt=[[[0,40],[0,-60]],[[0,10],[-250,10],[-250,-52]],[[0,10],[150,10],[250,-60],[330,-90],[330,-330],[262,-330]],[[0,40],[0,292]],[[330,-90],[330,-20]]];
const redBM=new Map();function redB(u,w){const key=(u+2000)*8192+w+2000;let c=redBM.get(key);if(c)return c;const G=REDG,n1=N.b.n2(u/60,w/60),n2=N.c.n2(u/20,w/20);let h=G,t=0;const R=Math.hypot(u,w);
 // 琵琶湖在安土山的西邊和北邊
 const lk=Math.min(Math.hypot((u+250)/200,(w+290)/220),9),hz=Math.hypot((u-REDZ[0])/165,(w+300)/225);
 let m=sm(620,760,R)*(w<150?1:0)*(50+n1*26);if(u<-120&&w<-60)m*=sm(-260,-60,u);
 if(hz<1)m=Math.max(m,sm(1,.12,hz)*(REDZT+14)*(1+n1*.12)+n2*2.5*sm(1,.8,hz));
 // 笹尾山：小山，陣地在頂上；東軍後面也有緩坡
 {const d=Math.hypot(u-REDK[0],w-REDK[1]);if(d<62)m=Math.max(m,Math.min(24,sm(62,12,d)*25));const e=Math.hypot((u-520)/120,(w+30)/150);if(e<1)m=Math.max(m,sm(1,.1,e)*40+n2*2*sm(1,.8,e))}
 h+=m;if(m>1.2)t=3;
 // 安土山頂的本丸、大手道
 if(hz<1.1){const a=Math.abs(u-REDZ[0]),b=Math.abs(w-REDZ[1]),k=Math.max(a-46,b-42);if(k<=0){h=G+REDZT;t=k>-1?7:9}else if(k<=14&&h>G+REDZT-10){h=Math.min(h,G+REDZT-10+(k>7?0:0));t=k===1?7:3;if(k<=2)t=7}const[d,y]=redPt(u,w);if(d<=3){h=G+y;t=10}else if(d<=5&&!(k<=0)){h=G+y+1;t=7}else if(d<24&&k>0&&h>G+y+1){h=Math.min(h,G+y+3+(d-5)*1.3)}}
 if((u<-120&&w<-60&&hz>1.02&&(u<-405||w<-505))){const s=Math.min(1,(hz-1.02)*4);h=Math.min(h,G-1-Math.round(s*2));t=4}
 // 海：出島旁邊
 if(w>200){const r=Math.hypot(u,w-REDDW),a=Math.abs(u)<200?304-r:215-w,an=Math.abs(Math.atan2(u,w-REDDW));if(r>=309&&r<=379&&an<=.307){h=G;t=11}else if(a<0){h=G-5;t=4}else if(a<3){h=G;t=6}else if(w>205&&t!==3){h=G;t=t===3?3:1}}
 if(t===0&&w>90&&w<=205&&Math.abs(u)<330)t=1;
 // 田、陣地的野地、路
 if(t===0||t===1||t===3&&u>200){let d=99;for(const L of redRt)d=Math.min(d,redLn(L,u,w));if(d<=3&&!(Math.hypot(u-REDK[0],w-REDK[1])<14)){t=5;if(m<3)h=G}else if(t===0&&d>6&&u<-20&&u>-235&&w>-50&&w<80&&Math.hypot(u-REDJ[0],w-REDJ[1])>48)t=12;else if(t===0&&d>6&&u>35&&u<170&&w>-230&&w<-20)t=12}
 for(const q of redBT.all)if(!q.nf&&Math.hypot(u-q.u,w-q.w)<=q.r){h=thmG(redBT,q);if(t!==5)t=2}
 h=clamp(Math.round(h),3,125);if(t===3&&h<=G)h=G;c=[h,t];if(redBM.size>300000)redBM.clear();redBM.set(key,c);return c}
const redBL=rkoLots(redB,()=>redBT);
function redBcol(u,w,set){const G=REDG,[h,t]=redB(u,w),q=hash(u,71,w);set(0,BEDROCK);const st=t===7||t===10||t===11||t===6;for(let y=1;y<h;y++)set(y,st&&y>=Math.max(2,h-16)?jaStn(u,y,w):y>h-4?DIRT:STONE);
 if(t===4){set(h,q<.6?SAND:DIRT);for(let y=h+1;y<G;y++)set(y,WATER);return}
 if(t===12){const a=rkoMod(u,14),b=rkoMod(w,18),e=a===0||b===0;set(h,e?GRASS:DIRT);if(!e){set(h,(u+w)%2?FARMLAND:DIRT);if((u+w)%2)set(h+1,WHEAT3)}return}
 set(h,t===7?SBRICK:t===6?jaStn(u,h,w):t===10?(q<.6?STONE:SBRICK):t===5||t===9||t===11||t===1?(q<.94?PALE:SANDSTONE):t===0&&u>262&&w<20&&hash(u>>1,5,w>>1)<.4?DGRS:GRASS);if(t===1){redTown(u,w,set,h,redBL(1));return}
 if((t===0||t===3||t===2)&&!rkoFv){if(t===2&&Math.hypot(u-REDJ[0],w-REDJ[1])<40)return;if(q<.1)set(h+1,TALLGRASS);else if(q>.985)set(h+1,t===3?FERN:BUSH)}}
function redBtree(u,w,put){const q=hash(u,7,w);if(q>.03)return;const[h,t]=redB(u,w);if(t!==0&&t!==3)return;const az=Math.hypot(u-REDZ[0],w+300)<240,sk=u>170&&w<120;if(q>(az&&t===3?.022:sk?(t===3&&w>-250?.012:.0004):t===3?.016:.003))return;if(Math.hypot(u-REDK[0],w-REDK[1])<34||Math.hypot(u-400,w+34)<26||redPt(u,w)[0]<8||thmNear(redBT,u,w,2))return;for(const[a,b]of[[4,0],[-4,0],[0,4],[0,-4]]){const c=redB(u+a,w+b);if(c[1]!==0&&c[1]!==3||Math.abs(c[0]-h)>6)return}
 const v=hash(u,3,w);if(v<.5)jaSug(put,u,h,w,8+(v*10|0));else if(v<.85)rkoPin(put,u,h,w,5+(v*6|0));else jaSak(put,u,h,w,5,v<.985?LEAVES:MPL)}
/* 旗子：竿、布、上面的記號 */
const redFl=(p,u,y,w,k,k2,n=6)=>{p.box(u,y,w,u,y+n,w,FENCE);for(let i=2;i<=n;i++)p(u+1,y+i,w,i===n-2?k2:k)},
 redMk=(p,u0,w0,u1,w1,y,k,k2,gap)=>{const n=Math.max(Math.abs(u1-u0),Math.abs(w1-w0));for(let i=0;i<=n;i++){const u=Math.round(u0+(u1-u0)*i/n),w=Math.round(w0+(w1-w0)*i/n);if(gap&&Math.abs(i-n/2)<=gap)continue;if(i%6===0)p.box(u,y,w,u,y+3,w,BXWD+8);else for(let j=0;j<3;j++)p(u,y+j,w,j===1&&(i%6===3||i%6===2)?k2:k)}};
const REDY={
 // 安土城天主：石垣 8、天主 32。不規則的八邊形底層、朱紅的八角堂、金色的頂層
 azuc(p){const T=0;p.box(-1,0,-1,1,0,1,PALE);for(let u=-45;u<=45;u++)for(const s of[-41,41])for(const[a,b]of[[u,s]]){if(s===41&&Math.abs(a+12)<5)continue;p(a,1,b,SBRICK);p(a,2,b,JAW);p(a,3,b,KWARA)}for(let w=-41;w<=41;w++)for(const u of[-45,45]){if(u<0&&Math.abs(w-31)<5)continue;p(u,1,w,SBRICK);p(u,2,w,JAW);p(u,3,w,KWARA)}
  const q=jaQ(p,6,0,-8),cut=(u,w,a,b,k)=>Math.abs(u)<=a&&Math.abs(w)<=b&&(u<0||w>0?Math.abs(u)+Math.abs(w)<=a+b-k:Math.abs(u)+Math.abs(w)<=a+b-k*2);
  const ed=(f)=>(u,w)=>f(u,w)&&!(f(u+1,w)&&f(u-1,w)&&f(u,w+1)&&f(u,w-1)&&f(u+1,w+1)&&f(u-1,w-1)&&f(u+1,w-1)&&f(u-1,w+1));
  // 石垣和石蔵（地下），正中央放寶塔
  for(let y=0;y<=8;y++){const e=Math.round(3*Math.pow(1-y/8,1.5)),f=(u,w)=>cut(u,w,22+e,19+e,6);for(let u=-26;u<=26;u++)for(let w=-23;w<=23;w++)if(f(u,w)){const c=Math.abs(u)<=11&&Math.abs(w)<=9;q(u,y,w,c?(Math.abs(u)===11||Math.abs(w)===9?SBRICK:y===0?SBRICK:y===8?BXWD+9:u%5===0&&w%4===0&&(u||w)&&!(Math.abs(u)<4&&Math.abs(w)<4)?BXWD+8:AIR):jaStn(u,y,w))}}
  // 南邊的入口：穿過石垣進石蔵
  for(let w=8;w<=24;w++)for(let u=-2;u<=2;u++){q(u,0,w,SBRICK);for(let y=1;y<=4;y++)q(u,y,w,Math.abs(u)===2?(w%4===0?BXWD+8:SBRICK):AIR)}for(let w=9;w<=18;w+=4)q(0,5,w,GLOW);q.box(-3,1,22,-3,5,22,BXWD+8);q.box(3,1,22,3,5,22,BXWD+8);q.box(-4,6,22,4,6,23,KWARA);
  // 一到三層；r 是形狀，中央 8×8 一路挑空到第四層的地板
  const vo=(u,w)=>Math.abs(u)<=4&&Math.abs(w)<=4,F=[[(u,w)=>cut(u,w,21,18,6),8,6],[(u,w)=>cut(u,w,19,16,5),14,5],[(u,w)=>Math.abs(u)<=13&&Math.abs(w)<=11,19,5]];
  F.forEach(([f,y,h],i)=>{const e=ed(f),A=22,B=19;for(let u=-A;u<=A;u++)for(let w=-B;w<=B;w++){if(!f(u,w))continue;if(e(u,w)){for(let Y=0;Y<=h;Y++)q(u,y+Y,w,Y===0?BXWD+8:Y===h-1?JAW:i===2?(Y===2&&(u+w)%3!==0?LITW:Y<4?BXCO+3:JAW):Y<3?((u+w)%4===0&&Y===2?LITW:BXCO+3):(Y===3&&(u+w)%4===0?BXWD+8:JAW))}else{const v=vo(u,w),g=Math.abs(u)<=5&&Math.abs(w)<=5&&!v;q(u,y,w,v?AIR:i&&!(Math.abs(u)<8&&Math.abs(w)<7)?TATAM:BXWD+9);for(let Y=1;Y<h;Y++)q(u,y+Y,w,AIR);if(g){q(u,y+1,w,FENCE);if(Math.abs(u)===5&&Math.abs(w)===5)q.box(u,y+1,w,u,y+h-1,w,JAR)}else if(Math.abs(u)%7===6&&Math.abs(w)%6===5)q.box(u,y+1,w,u,y+h-1,w,i===1?GOLDL:BXWD+8)}}
   // 屋簷
   const n=F[i+1];for(let u=-A-3;u<=A+3;u++)for(let w=-B-3;w<=B+3;w++){if(f(u,w))continue;let d=9;for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)if(f(u+a,w+b))d=Math.min(d,Math.max(Math.abs(a),Math.abs(b)));if(d<=2)q(u,y+h-(d>1?1:0),w,d===2&&(u+w)%3===0?GOLDL:KWARA)}if(n&&i<2)for(let u=-A;u<=A;u++)for(let w=-B;w<=B;w++)if(f(u,w)&&!n[0](u,w))q(u,y+h,w,KWARA)});
  // 牆上的金碧障壁畫（隔間）
  for(const[y,c]of[[14,8],[19,8]])for(const s of[-1,1]){for(let w=-8;w<=8;w++)if(Math.abs(w)>1)for(let Y=1;Y<4;Y++)q(s*c,y+Y,w,Y===1||w%4===0?BXWD+8:hash(w>>1,Y,y+s)<.3?PINE:GOLDL)}
  // 第三層上面的大入母屋屋頂，裡面是閣樓
  jaRoof(q,17,15,24,{h:9,g:11,w:JAW,e:GOLDL,c:1});for(let u=-10;u<=10;u++)for(let w=-7;w<=7;w++){q(u,24,w,vo(u,w)&&!(Math.abs(u)<2&&0)?BXWD+9:BXWD+9);const H=Math.min(29,24+Math.round(9*Math.pow((15-Math.abs(w))/15,1))-2);for(let y=25;y<H;y++)q(u,y,w,AIR)}for(let u=-4;u<=4;u++)for(let w=-4;w<=4;w++)q(u,24,w,BXWD+9);for(const u of[-7,7])q(u,27,0,CHOJI);
  // 六層：朱紅的八角堂，外面一圈迴廊
  const oc=(u,w,r)=>Math.abs(u)<=r&&Math.abs(w)<=r&&Math.abs(u)+Math.abs(w)<=r*1.42;for(let u=-9;u<=9;u++)for(let w=-9;w<=9;w++){for(let y=29;y<34;y++)if(oc(u,w,9))q(u,y,w,AIR);if(oc(u,w,8)){q(u,29,w,JAR);q(u,28,w,KWARA)}const e=oc(u,w,6)&&!(oc(u+1,w,6)&&oc(u-1,w,6)&&oc(u,w+1,6)&&oc(u,w-1,6));if(e)for(let y=30;y<=33;y++)q(u,y,w,(Math.abs(u)<2||Math.abs(w)<2)&&y<32?AIR:y===33||Math.abs(u)+Math.abs(w)>7&&(u+w)%2===0?JAR:y===31?GOLDL:JAR);else if(oc(u,w,8)&&!oc(u,w,7))q(u,30,w,FENCE);if(oc(u,w,9))q(u,34,w,oc(u,w,5)?BXWD+9:KWARA);if(oc(u,w,10)&&!oc(u,w,8))q(u,33,w,(u+w)%3?KWARA:GOLDL)}
  for(let u=-9;u<=9;u++)for(let w=-9;w<=9;w++)if(Math.abs(u)+Math.abs(w)>13&&Math.max(Math.abs(u),Math.abs(w))<=10&&0)q(u,33,w,KWARA);
  // 七層：三間四方，裡外都是金的
  for(let u=-5;u<=5;u++)for(let w=-5;w<=5;w++){q(u,34,w,BXCO+3);const m=Math.max(Math.abs(u),Math.abs(w)),l=Math.min(Math.abs(u),Math.abs(w));if(m===5)q(u,35,w,l===5||l%2===0?JAR:BXPN+1);for(let y=35;y<=38;y++)if(m===3)q(u,y,w,l===0&&y<37?AIR:l===3?BXCO+3:y===36&&l===2?SHOJI:GOLDL);else if(m<3)q(u,y,w,AIR);else if(m===4||y>35)q(u,y,w,AIR)}q.box(-3,38,-3,3,38,3,GOLDL);q(0,37,0,CHOJI);jaRoof(q,6,6,38,{h:3,g:3,w:GOLDL,e:GOLDL,c:1.1});for(const s of[-3,3]){q(s,42,0,GOLDL);q(s,43,0,GOLDL)}
  // 寶塔
  q.disc(0,1,0,2.4,SBRICK);q.disc(0,2,0,1.6,JAR);q.box(-1,3,-1,1,4,1,GOLDL);for(let u=-2;u<=2;u++)for(let w=-2;w<=2;w++)q(u,5,w,KWARA);q(0,6,0,GOLDL);q.box(0,7,0,0,9,0,CU1);for(const[a,b]of[[-3,-3],[3,3],[-3,3],[3,-3]])q(a,1,b,LANTERN);
  // 樓梯（靠牆往上）
  redSt(q,-8,-6,1,0,0,8);redSt(q,8,8,-1,0,8,14);redSt(q,-7,-10,1,0,14,19);redSt(q,8,7,-1,0,19,24);redSt(q,-5,-2,1,0,24,29);redSt(q,2,3,-1,0,29,34);q(-2,34,3,AIR);
  for(const y of[12,17,22])for(const[a,b]of[[-10,0],[10,0],[0,-8],[0,8]])q(a,y,b,CHOJI);q(0,32,0,CHOJI);q.chest(-9,1,6,5,1);q.chest(10,20,-6,0,1);q.chest(2,35,-2,5,2);
  // 本丸：松樹、黑金門
  for(const[a,b]of[[-34,-28],[36,30],[-36,6],[34,-30],[22,34]])jaPine(p,a,0,b,6);{const g=jaQ(p,-22,0,33,3);jaGate(g,6,2,5,4,{p:BXWD+8,s:3,d:3})}
  p.chest(-30,1,-20,5,0)},
 // 忍者屋敷。外面看是一層樓的茅草農家；u 東西 ±12、w 南北 ±8
 nink(p){const q=jaQ(p,0,0,0),W0=BXWD+9,PL=BXWD+8,H=AIR;p.disc(0,0,2,30,(a,c)=>hash(a,3,c)<.9?PALE:SANDSTONE);
  // 一樓：y1~3 是牆，y4 是二樓地板；二樓藏在屋頂裡（y5~7），閣樓是三樓（y8 地板）
  q.box(-12,0,-8,12,0,8,W0);for(let u=-12;u<=12;u++)for(let w=-8;w<=8;w++){const e=Math.abs(u)===12||Math.abs(w)===8;for(let y=1;y<=4;y++)q(u,y,w,y===4?W0:e?((Math.abs(w)===8?u:w)%4===0?PL:y===1?W0:Math.abs(w)===8&&u<6?SHOJI:JAW):H);if(!e&&u<6)q(u,0,w,TATAM);if(!e&&u>=6)q(u,0,w,DIRT)}
  jaRoof(q,15,11,4,{h:12,g:8,k:HAYR,e:PL,w:W0,c:1});
  // 屋頂裡挖出二樓和三樓
  for(let y=5;y<=13;y++)for(let u=-9;u<=9;u++)for(let w=-8;w<=8;w++){const top=4+12*(11-Math.abs(w))/11;if(y<top-1.2&&(Math.abs(u)<8||y<4+12*(15-Math.abs(u))/11-1.5))q(u,y,w,y===8?W0:H)}
  // 隔間：土間（東）、玄關間、佛間、客間、內室
  q.box(6,1,-7,6,3,7,W0);q.box(6,1,3,6,2,4,H);q.box(-11,1,0,5,3,0,SHOJI);q.box(-3,1,-7,-3,3,7,SHOJI);q.box(2,1,0,3,2,0,H);q.box(-3,1,3,-3,2,4,H);for(const[u,w]of[[-12,0],[-3,0],[6,0],[-3,-7],[6,-7],[-3,7],[6,7]])q.box(u,1,w,u,3,w,PL);
  q.box(8,1,8,9,2,8,H);q(8,1,-6,FURNACE);q(9,1,-6,FURNACE);q(10,1,-6,CAUL);q.box(11,1,-3,11,2,-1,BARREL);q(0,1,4,CAMPFIRE);q(-7,1,4,DTAB);for(const[u,w]of[[0,-4],[1,4],[-7,4],[9,2]])q(u,3,w,CHOJI);
  // 1 旋轉門（どんでん返し）：佛間北牆，牆推了就轉到後面的密室。佛間在 u -2~5、w -7~-1；密室是 w -7~-6 的窄間
  q.box(-2,1,-5,5,3,-5,W0);for(let u=0;u<=2;u++)for(let y=1;y<=3;y++)q(u,y,-5,u===1?REDTK:PL);
  // 密室裡有藏在牆後面的梯子，上二樓
  q.lad(5,1,4,-7,0);q(5,4,-7,LADDER,0);q(-1,2,-7,CHOJI);q.box(3,1,-7,3,3,-6,W0);q(3,1,-6,H);q(3,2,-6,H);
  // 2 陷阱：客間（西北）通道的榻榻米下是洞，深 3，底下連到地道
  for(let u=-8;u<=-7;u++)for(let w=-3;w<=-2;w++){q.box(u,-4,w,u,-1,w,H);q(u,0,w,REDTF)}
  q.box(-11,1,-5,-4,3,-5,SHOJI);q.box(-9,1,-5,-6,3,-5,H);q.box(-6,1,-4,-6,3,-1,W0);q.box(-9,1,-4,-9,3,-1,W0);q.box(-9,1,0,-6,3,0,PL);q.box(-8,1,0,-7,2,0,H);
  // 陷阱繞得過去：內室的北邊有寶箱，走佛間那邊的小門
  q(-3,1,-6,H);q(-3,2,-6,H);q.chest(-10,1,-7,5,1);
  // 3 地道：陷阱底下 → 往南轉東 → 井
  const tn=(a,b,c,d)=>{q.box(a-1,-5,b-1,c+1,-1,d+1,SBRICK)},cv=(a,b,c,d)=>q.box(a,-4,b,c,-2,d,H);tn(-8,-3,-7,12);tn(-8,11,16,12);tn(15,11,16,16);cv(-8,-3,-7,12);cv(-8,11,16,12);cv(15,11,16,16);q.box(-8,-1,-3,-7,-1,-2,H);for(const[a,b]of[[-8,5],[0,11],[9,11]])q(a,-2,b,CHOJI);
  // 陷阱底下的寶物和可以爬回屋裡的梯子（內室地板的暗門）
  q.box(-11,-5,-4,-9,-1,-1,SBRICK);q.box(-10,-4,-3,-9,-2,-2,H);q.chest(-10,-4,-3,1,2);
  // 井：從地道爬上來就到院子
  p.disc(16,1,17,1.6,COBBLE,.6);for(let y=-5;y<=1;y++){for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(a||b)if(y<1&&!(b===-1&&a>-1-1&&a<=0&&y>-5&&y<-1))p(16+a,y,17+b,SBRICK)}p.box(16,-4,17,16,1,17,LADDER);p.lad(16,-4,1,17,2);p.box(16,-4,16,16,-3,16,AIR);p(16,-5,17,SBRICK);for(const s of[-2,2])p.box(16+s,1,17,16+s,4,17,PL);p.box(14,5,16,18,5,18,HAYR);
  // 二樓：天花板很低的武器房；往三樓的繩梯，三樓有看外面的小窗，繩梯直通一樓土間
  for(let y=5;y<=7;y++){q(5,y,-7,y<7?LADDER:H,0)}q.box(4,5,-6,6,6,-5,H);for(let u=-6;u<=2;u+=2){q(u,5,-5,u%4?BXPN+1:DTAB)}q(0,7,0,CHOJI);q.chest(-7,5,0,1,1);
  q.box(-4,5,3,-4,8,3,LADDER);q.box(-4,5,4,-4,10,4,PL);q.lad(-4,5,8,3,2);q(0,11,0,CHOJI);q.chest(3,9,0,0,2);
  q.box(7,1,-1,7,8,-1,LADDER);q.lad(7,1,8,-1,3);q.box(6,1,-1,6,9,-1,PL);
  // 4 地板下的藏刀處：客間的活板門
  q(1,0,-2,TRAPD);q(1,-1,-2,H);q.box(0,-3,-3,2,-2,-1,STONE);q(1,-1,-2,H);q(1,-2,-2,GOLDL);for(const[a,b]of[[0,-2],[2,-2],[1,-3],[1,-1]])q(a,-1,b,STONE);
  // 山牆的格子窗
  for(const s of[-1,1])for(const w of[-1,1])q(s*8,10,w,BXPN+1);
  // 院子：土牆、門、菜園、倉庫、練習用的木人和標靶
  for(const s of[-1,1]){for(let w=-20;w<=24;w++){p(s*24,1,w,SBRICK);p(s*24,2,w,JAW);p(s*24,3,w,HAYR)}for(let u=-24;u<=24;u++){if(s>0&&Math.abs(u)<3)continue;p(u,1,s>0?24:-20,SBRICK);p(u,2,s>0?24:-20,JAW);p(u,3,s>0?24:-20,HAYR)}}jaGate(jaQ(p,0,0,24),2,1,3,2,{p:PL,k:HAYR,s:2,d:1});
  for(let i=0;i<5;i++)p.box(-20+(i%2)*2,1,-6+i*3,-20+(i%2)*2,1+(i%3),-6+i*3,LOG);for(const w of[-6,-2,2]){p(21,1,w,FENCE);p(21,2,w,TARGET)}for(let u=-20;u<=-12;u++)for(let w=14;w<=20;w++)if(w%2){p(u,0,w,FARMLAND);p(u,1,w,WHEAT3)}for(const[a,b]of[[-19,-15],[19,-14],[20,8],[6,20]])jaPine(p,a,0,b,5);
  {const g=jaQ(p,-17,0,-14);void g}},
 // 關原：石田三成在笹尾山的陣地，山腳往東兩百公尺的兩道柵欄；東南邊是德川家康最後的陣地
 seki(p){const Y=(u,w)=>redB(REDK[0]+u,REDK[1]+w)[0]-REDG-24,S=(f,u,w,...a)=>f(p,u,Y(u,w)+1,w,...a),T=[BXCO,BXCO+3];
  // 山頂的本陣：白色陣幕圍起來，裡面有折凳和地圖
  redMk(p,-10,-8,10,-8,1,...T);redMk(p,-10,-8,-10,8,1,...T);redMk(p,-10,8,10,8,1,...T);redMk(p,10,-8,10,8,1,...T,2);p.box(-2,1,-1,1,1,1,DTAB);for(const[a,b]of[[-4,0],[3,0],[-1,-3],[0,3]])p(a,1,b,BXSL+6);p.chest(-8,1,-6,5,2);for(const[a,b]of[[-12,-6],[-12,0],[-12,6],[12,-9],[12,9]])if(Math.hypot(a,b)<16)redFl(p,a,Y(a,b)+1,b,BXCO,BXCO+3,8);p.box(8,1,-6,8,1,-4,BARREL);for(let w=3;w<7;w++)p(-9,1,w,BXPN+1);for(const[a,b]of[[8,6],[-8,6]]){p.box(a,1,b,a,2,b,FENCE);p(a,3,b,CAMPFIRE)}
  // 山坡和山腳的旗海：西軍
  const TM=(U,W,nu,nw,K,H=7)=>{for(let i=0;i<nu;i++)for(let j=0;j<nw;j++){const a=Math.round(U+(i-nu/2)*5+hash(i,U,j)*2),b=Math.round(W+(j-nw/2)*5+hash(j,W,i)*2);if(redB(REDK[0]+a,REDK[1]+b)[1]===5||Math.hypot(a,b)<15)continue;redFl(p,a,Y(a,b)+1,b,...K,H)}};
  TM(64,-30,5,7,[BXCO,BXCO+3]);TM(64,34,5,7,[BXCO,BXCO+3]);TM(110,70,6,8,[BXCO+3,BXCO],8);TM(112,-72,6,7,[BXCO+9,BXCO],8);TM(150,30,4,8,[BXCO,BXCO+3]);TM(150,-34,4,8,[BXCO,BXCO+3]);TM(30,110,7,5,[BXCO,BXCO+9]);
  // 各隊的小陣地：陣幕、帳中的米袋和槍架
  for(const[U,W,k]of[[110,110,BXCO+3],[100,-110,BXCO+9],[256,-30,BXCO+4],[262,60,BXCO+6],[250,140,BXCO+7]]){const y=Y(U,W)+1;for(let a=-9;a<=9;a++)for(let b=-7;b<=7;b++){for(let e=0;e<7;e++)p(U+a,y+e,W+b,AIR);for(let e=-4;e<0;e++)p(U+a,y+e,W+b,e===-1?(hash(a,U,b)<.7?PALE:DGRS):DIRT)}redMk(p,U-9,W-7,U+9,W-7,y,BXCO,k);redMk(p,U-9,W+7,U+9,W+7,y,BXCO,k,2);redMk(p,U-9,W-7,U-9,W+7,y,BXCO,k);redMk(p,U+9,W-7,U+9,W+7,y,BXCO,k);p.box(U-6,y,W-4,U-3,y+1,W-3,HAYR);for(let i=0;i<6;i++)p.box(U+2+i,y,W-5,U+2+i,y+2,W-5,BXPN+1);p(U,y,W,CAMPFIRE);for(const e of[-3,3])p(U+e,y,W,BXSL+6)}
  // 兩道柵欄：馬防柵（橫木）、竹矢來（交叉的竹子），各留出口
  for(let w=-90;w<=90;w++){const y=Y(200,w)+1,y2=Y(192,w)+1,g=Math.abs(rkoMod(w,60)-30)<3;if(!g){if(rkoMod(w,3)===0)p.box(200,y,w,200,y+2,w,LOG);else{p(200,y+1,w,FENCE);p(200,y,w,FENCE)}if(rkoMod(w,2)===0)p.box(192,y2,w,192,y2+2,w,BAMBOO);else p(192,y2+1,w,BAMBOO)}}
  // 大砲（石田軍用過大筒）
  for(const w of[-24,0,24]){const y=Y(186,w);p.box(184,y+1,w-1,186,y+1,w+1,BXWD+9);p.box(185,y+2,w,189,y+2,w,CU1);p.box(182,y+1,w+2,182,y+1,w+2,BARREL)}
  // 東軍的旗陣
  TM(226,-60,4,8,[BXCO+4,BXCO+6],8);TM(226,20,4,8,[BXCO+3,BXCO+6]);TM(228,98,4,8,[BXCO,BXCO+4]);TM(272,100,5,6,[BXCO+9,BXCO+6]);TM(280,10,4,6,[BXCO+4,BXCO],8);TM(180,240,5,5,[BXCO,BXCO+3],8);TM(110,270,4,8,[BXCO,BXCO+7],8);
  // 德川家康最後的陣地（陣場野）：金扇馬印
  {const U=150,W=296-0;const y=Y(U,W);const q=jaQ(p,U,y,W);for(let u=-16;u<=16;u++)for(let w=-13;w<=13;w++){q(u,0,w,PALE);for(let k=1;k<7;k++)q(u,k,w,AIR)}redMk(q,-14,-11,14,-11,1,BXCO,BXCO+7,2);redMk(q,-14,-11,-14,11,1,BXCO,BXCO+7);redMk(q,-14,11,14,11,1,BXCO,BXCO+7);redMk(q,14,-11,14,11,1,BXCO,BXCO+7);q.box(-3,1,-1,2,1,1,DTAB);q.box(-8,1,3,-5,1,7,TATAM);for(let k=0;k<6;k++)q(-6+k*2,1,-4,BXSL+6);q.box(8,1,0,8,9,0,LOG);for(let a=-6;a<=6;a++)for(let b=0;b<=6;b++)if(Math.hypot(a,b)<=6.3&&Math.abs(a)<=b*1.5)q(8+a,10+b,0,a||b>1?GOLDL:BXWD+8);for(let i=0;i<5;i++)redFl(q,-12+i*5,1,9,BXCO,BXCO+3,7);q.chest(11,1,-8,5,1);for(const s of[-1,1]){q.box(s*4,1,-13,s*4,2,-13,FENCE);q(s*4,3,-13,CAMPFIRE)}}},
 // 出島：扇形的人工島。圓心在北邊，內弧半徑 309、外弧 379
 deji(p){const Q=REDDW-REDD[1],P=(r,a)=>[Math.sin(a)*r,Q+Math.cos(a)*r],pb=(r,a,y,k,m)=>{const[u,w]=P(r,a);p(u,y,w,k,m)},A=.307;
  // 石牆、木板圍牆
  for(let i=0;i<=560;i++){const a=-A+i/560*2*A;for(const r of[309,379]){pb(r,a,1,SBRICK);if(r<310&&Math.abs(a)<.008)for(let y=1;y<5;y++)pb(r,a,y,AIR);else{pb(r,a,2,BXWD+9);pb(r,a,3,KWARA)}}}for(const s of[-1,1])for(let r=309;r<=379;r+=.5){const g=s<0&&r>338&&r<346;for(let y=1;y<=3;y++)pb(r,s*A,y,g?AIR:y===3?KWARA:y===2?BXWD+9:SBRICK)}
  // 中央的街道和橫路
  for(let i=0;i<=1300;i++){const a=(-A+.012)+i/1300*(2*A-.024);for(let r=340;r<=345;r+=.7)pb(r,a,0,hash(i,1,r|0)<.9?SANDSTONE:PALE)}for(let r=305;r<=374;r+=.7)for(let u=-3;u<=3;u++)p(u,0,Math.sqrt(r*r-u*u)+Q,SANDSTONE);
  // 表門和石橋（到對岸只有四、五公尺）
  for(let w=-32;w<=-19;w++)for(let u=-2;u<=2;u++){const y=w>-28&&w<-21?1:0;p(u,y,w,SBRICK);if(y){p(u,0,w,Math.abs(u)<2?AIR:SBRICK);if(Math.abs(u)===2)p(u,2,w,SBRICK);else for(let k=2;k<5;k++)p(u,k,w,AIR)}}jaGate(jaQ(p,0,0,-17),4,1,4,2,{p:BXWD+8,s:4,d:2});{const q=jaQ(p,9,0,-13);q.room(-3,1,-2,3,4,2,(u,y,w)=>w===2&&Math.abs(u)<2&&y<3?AIR:y===3&&u%2?SHOJI:BXWD+9);jaRoof(q,4,3,5,{h:2,g:3,w:BXWD+9})}
  // 房子：沿著街道兩側排，每棟的方向跟著弧線（取最近的直角，位置沿弧線走）
  const hs=(a,r,A0,B0,f,o={})=>{const[u,w]=P(r,a),q=jaQ(p,Math.round(u),0,Math.round(w),f>0?0:2),wl=o.w||BXCO,wd=o.wd||BXWD+8,E=o.e;for(let x=-A0;x<=A0;x++)for(let z=-B0;z<=B0;z++){const e=Math.abs(x)===A0,g=Math.abs(z)===B0;q(x,0,z,o.fl||BXWD+9);for(let y=1;y<=8;y++)q(x,y,z,y===4?(e||g?wd:BXWD+9):e||g?(z===B0&&Math.abs(x)<2&&y<4?(o.st?AIR:AIR):e&&g||(e?z:x)%5===0?wd:y<4?(o.st?wl:y===2&&(e?z:x)%5!==1?(E?GLASS:SHOJI):wl):y===6||y===7?((e?z:x)%5===2||(e?z:x)%5===3||(e?z:x)%5===-2||(e?z:x)%5===-3?(E?(z===B0?LITW:GLASS):BXWD+9):wl):wl):AIR)}
   jaRoof(q,A0+1,B0+2,9,{h:Math.round(B0*.75),g:A0,w:wl,c:1});if(E)for(let x=-A0+1;x<A0;x++)for(const y of[1,5])for(const z of[-B0+1])q(x,y,z,AIR);q.lad(A0-1,1,4,-B0+1,0);for(let x=-A0+4;x<A0-1;x+=6){q(x,3,0,CHOJI);q(x,7,0,CHOJI)}
   if(o.st)for(let x=-A0+2;x<A0-2;x+=3)for(const z of[-B0+2,-B0+3]){q(x,1,z,o.st);q(x+1,1,z,o.st);if(hash(x,z,a*99|0)<.6)q(x,2,z,o.st)}if(o.x)q.chest(-A0+3,o.x>1?5:1,-B0+2,5,o.x-1);return q};
  // 商館長的房子（カピタン部屋）：最大的一棟，外面有綠色欄杆的樓梯上二樓
  {const q=hs(-.085,328,13,8,1,{e:1,x:2});for(let i=0;i<5;i++){q.box(-7+i,1,10,-7+i,i,11,SBRICK);for(let z=10;z<=11;z++){q(-7+i,i+(i<4?1:0),z,BXWD+9);for(let y=i+2;y<i+6;y++)q(-7+i,y,z,AIR)}q(-7+i,i+2,12,BXWA+0);q(-7+i,i+1,12,BXCO+7)}for(let x=-2;x<=2;x++)for(let z=9;z<=11;z++){q(x,4,z,BXWD+9);for(let y=5;y<9;y++)q(x,y,z,AIR);if(z===11||x===2)q(x,5,z,BXCO+7)}q.box(-1,5,8,0,7,8,AIR);for(const x of[-2,2])q.box(x,1,11,x,3,11,BXWD+8);
   q.box(-4,5,-1,5,5,0,DTAB);for(let x=-4;x<=5;x+=3){q(x,5,-3,BXST+0);q(x,6,0,CANDLE)}for(let x=-10;x<=10;x++)for(let z=-6;z<=6;z++)if(q)q(x,4,z,Math.abs(x)<8&&Math.abs(z)<5?TATAM:BXWD+9);q(0,8,0,GLOW);q.box(-11,5,-6,-11,6,-4,BOOKSH)}
  hs(-.17,329,8,6,1,{e:1});hs(-.235,329,8,6,1,{st:BARREL,w:BXCO,x:1});hs(.075,330,9,6,1,{w:BXCO+0});hs(.145,330,8,6,1,{st:BXCO,x:1});hs(.21,330,8,6,1,{w:BXWD+9});
  for(const[a,o]of[[-.25,{st:BXWD+17}],[-.19,{st:BARREL}],[-.13,{w:BXWD+9}],[-.07,{st:BXCO+9,x:1}],[.05,{e:1}],[.105,{st:HAYR}]])hs(a,358,7,6,-1,o);
  // 東邊：菜園、牛和羊的欄舍、花園
  for(let r=352;r<=372;r++)for(let i=0;i<=60;i++){const a=.16+i/60*.13,[u,w]=P(r,a);p(u,0,w,r%4===0?SANDSTONE:hash(r>>2,i>>4,1)<.4?FARMLAND:GRASS);if(r%4===2&&hash(r>>2,i>>4,1)<.4)p(u,1,w,WHEAT3);else if(r%4&&hash(r>>2,i>>4,1)>=.4&&hash(u|0,3,w|0)<.25)p(u,1,w,WFL+(hash(r,i,2)*6|0))}for(const[r,a]of[[368,.17],[354,.29],[371,.28],[322,.275]]){const[u,w]=P(r,a);jaSak((x,y,z,k)=>p(x,y,z,k),Math.round(u),0,Math.round(w),4,LEAVES)}
  // 用水池 2.7×7.2、旗竿（荷蘭國旗：紅白藍）
  {const[u,w]=P(352,0.004),U=Math.round(u)+8,W=Math.round(w);p.box(U-1,0,W-1,U+4,1,W+8,SBRICK);p.box(U,0,W,U+3,1,W+7,WATER);p.box(U,-1,W,U+3,-1,W+7,STONE);p.box(U,1,W,U+3,1,W+7,AIR)}{const[u,w]=P(334,-.285),U=Math.round(u),W=Math.round(w);p.box(U,1,W,U,18,W,BXWD+1);for(let x=1;x<=7;x++)for(let y=0;y<6;y++)p(U+x,13+y,W,BXCO+[9,9,0,0,4,4][y])}
  // 西邊的水門：左右兩個口，外面是卸貨的石階和小船
  {const[u0,w0]=P(342,-A),U=Math.round(u0),W=Math.round(w0),q=jaQ(p,U,0,W,1);for(let x=-7;x<=7;x++)for(let z=-1;z<=1;z++)for(let y=1;y<=6;y++)q(x,y,z,y<=3&&(Math.abs(x)>=2&&Math.abs(x)<=4)?AIR:y>4?BXCO:Math.abs(x)===7||Math.abs(x)===5||Math.abs(x)<2?BXWD+8:BXWD+9);jaRoof(q,9,4,7,{h:3,g:7});for(let k=2;k<=12;k++)for(let x=-6;x<=6;x++){const y=k<5?0:-1;q(x,-1,k,SBRICK);q(x,0,k,y?AIR:SBRICK);if(k<5)for(let e=1;e<4;e++)q(x,e,k,AIR)}redBoat(p,U-19,W-6,6,(i,j)=>BXCO,0);redBoat(p,U-19,W+7,6,(i,j)=>i%2?BARREL:AIR,0)}
  // 路上的木箱
  for(let i=0;i<14;i++){const a=-.27+i*.04;if(Math.abs(a)<.02)continue;pb(339,a,1,i%3?BARREL:CRAFT)}}
};
/* 江戶的人：梳髮髻、穿條紋和服 */
let redTk=0;const REDSY=['今天的鰹魚很新鮮，要不要帶一條？','從日本橋出發，走到京都大約要兩個星期喔。','火事和吵架，是江戶最熱鬧的兩件事！','泡湯只要幾文錢，天天都去也不心疼。','看戲要一大早就去，一直看到太陽下山。'];
function redHi(mb){swing();mobSound(mb,1);toast('江戶町人：「'+REDSY[redTk++%REDSY.length]+'」');return true}
Object.assign(MOBDEF,{redtn:{name:'江戶町人',hp:20,w:.6,h:1.65,speed:.9,body:0xe8b890,drops:[],sound:[420,520],use:redHi,mk:({P2,m,mat,mats,pivot,legs,root})=>{const s=mat([0x34507a,0x6a4a34,0x4a6a52,0x7a3a3a][Math.random()*4|0]),k=mat(0x181414),o=mat(0xe8dcc0);mats.push(s,k,o);for(const q of[-1,1]){const p=pivot(q*.12,.62,0);boxM(.19,.62,.22,m,0,-.31,0,p);boxM(.21,.08,.3,o,0,-.58,.03,p);legs.push(p);boxM(.18,.52,.24,s,q*.35,1.02,.05,root)}boxM(.5,.78,.32,s,0,.92,0,root);boxM(.52,.12,.34,k,0,.84,0,root);const h=pivot(0,1.31,0);P2.head=h;boxM(.36,.36,.36,m,0,.18,0,h);boxM(.38,.2,.12,k,0,.24,-.15,h);for(const q of[-1,1]){boxM(.04,.22,.3,k,q*.18,.24,-.03,h);boxM(.05,.06,.03,k,q*.08,.18,.19,h)}boxM(.08,.08,.3,k,0,.4,-.02,h)}}});
Object.assign(BCW,{redtn:'江戶與戰國的江戶街上'});TAPFRIEND.add('redtn');
function redSpn(){rcnSpawn();const u=P.p.x-THX,w=P.p.z-redAT.Z;let c=0;for(const m of mobs)if(m.type==='redtn')c++;if(c>=9||Math.random()>.6)return;const A=Math.random()*6.283,r=12+Math.random()*24,U=Math.floor(u+Math.cos(A)*r),W=Math.floor(w+Math.sin(A)*r),x=THX+U,z=redAT.Z+W;if(!loadedAt(x,z))return;const q=redA(U,W);if(q[1]!==5&&q[1]!==1)return;const y=chunks.get(K(x>>4,z>>4)).hmap[(x&15)+(z&15)*CS];if(y>q[0]+1)return;const m=spawnMob('redtn',x+.5,y+.05,z+.5);if(m)m.home=[x+.5,y,z+.5]}
const redLt=()=>[[SUSHI,2,4,.6],[ONIGI,2,5,.6],[EMERALD,3,8,.6],[GINGOT,2,6,.5],[SHURI,4,12,.4],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]];
redAT=thmAdd({k:'edo1',real:1,H:128,n:'真實比例・江戶',sn:'江戶通行手形',d:'照史料復原：日本橋和魚市場、寬永天守、長屋與澡堂、歌舞伎芝居小屋',in:'前面就是日本橋！橋的北邊是魚市場，西邊遠遠的高塔是江戶城天守',R:560,G:REDG,sp:[0,8,0,.05],fr:[9,4],fb:BXWD+8,pad:4,col:redAcol,trees:redAtree,sky:d=>jaSky(d),
 marks:[{k:'nihb',n:'日本橋與魚市場',h:'一進來的正前方，過橋右轉就是魚市場',u:REDN[0],w:REDN[1],r:44,lx:[20,44],br:132,nf:1,g:REDG,lod:4,a:[0,44]},{k:'tens',n:'江戶城寬永天守',h:'西邊，走過護城河上坡，一路爬到最上層',u:REDC[0],w:REDC[1],r:60,lx:[112,112],br:92,nf:1,g:REDG+10,lod:4,a:[14,34]},{k:'naga',n:'長屋與澡堂街',h:'東南邊，從小木門鑽進巷子裡',u:REDL[0],w:REDL[1],r:44,lx:[45,47],br:50,nf:1,g:REDG,lod:4,a:[1,40]},{k:'shib',n:'歌舞伎芝居小屋',h:'東北邊，屋頂上有藍布圍起來的「櫓」',u:REDS[0],w:REDS[1],r:42,lx:[41,61],br:62,nf:1,g:REDG,lod:4,a:[0,40]}],
 zone:(u,w)=>{const t=redA(Math.floor(u),Math.floor(w))[1];return t===4?(u>425?'江戶灣':u<-268?'江戶城護城河':'日本橋川'):Math.hypot(u-REDC[0],w-REDC[1])<150?'江戶城本丸':w<-90?'神田':w>-27?'日本橋南的街':'日本橋川岸'},loot:redLt,onStamp(n,N){if(n===N)achieve('redall1')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},B=(c,p)=>{g.fillStyle=c;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.fill()};R('#f2d9a8',0,0,120,72);R('#e89a68',0,30,120,14);B('#4a6a98',[[2,44],[26,18],[34,18],[60,44]]);B('#fff',[[20,24],[26,18],[34,18],[40,24],[30,27]]);for(let i=0;i<4;i++){R('#2a2a30',82+i*3,16+i*8,26-i*6+i*0,6);R('#4a8a78',79+i*2,14+i*8,32-i*4,3)}R('#8a8a84',78,44,34,8);R('#3a6ea8',0,52,120,20);g.strokeStyle='#7a4a28';g.lineWidth=5;g.beginPath();g.moveTo(-2,62);g.quadraticCurveTo(50,36,100,62);g.stroke();for(const x of[16,34,52,70,86])R('#5a341c',x,52,3,16)}});
for(const m of redAT.marks)if(REDX[m.k])m.build=REDX[m.k];redAT.spawn=redSpn;
ACHV.push(['redall1','江戶一日遊','走遍日本橋、江戶城天守、長屋澡堂街和芝居小屋']);
Object.assign(RCNSAY,{nihb:['這是照古書蓋的木頭橋，長 69 公尺，橋腳和弧度是推測的。','早上的魚市場最熱鬧，魚都是坐船來的。'],tens:['連石牆高 58.6 公尺！1657 年大火燒掉以後，就再也沒有重建。','平面照圖紙蓋，屋瓦的顏色和裡面的擺設是想像的。'],naga:['長屋一戶只有 2.7 公尺寬，一家人都住在裡面。','澡堂裡那個低低的紅門叫「石榴口」，可以把熱氣關在裡面。'],shib:['演員會從花道走出來，離觀眾好近！','舞台底下叫「奈落」，花道上有個洞可以爬下去。']});
/* 遠景：表店改成一棟一個方盒子 */
{const f=fvLand;fvLand=function(T,a0,b0,n){if(!T||T!==redAT)return f(T,a0,b0,n);rkoFv=1;try{f(T,a0,b0,n)}finally{rkoFv=0}
 const p=[],c=[],ix=[],G=REDG,S=n*8,L1=redAL(1),D0=fvCol(KWARA,1),bx=(u,w,du,dw,y0,y1,k,k2)=>{const v=(x,y,z)=>[u+x*du,y?y1:y0,w+z*dw];for(const[F,sh]of[[[[0,0,0],[1,0,0],[0,1,0],[1,1,0]],.7],[[[0,0,1],[1,0,1],[0,1,1],[1,1,1]],.7],[[[0,0,0],[0,0,1],[0,1,0],[0,1,1]],.8],[[[1,0,0],[1,0,1],[1,1,0],[1,1,1]],.8],[[[0,1,0],[1,1,0],[0,1,1],[1,1,1]],1]]){const o=p.length/3;for(const q of F){p.push(...v(...q));const m=sh===1?k2:k;c.push(m[0]*sh,m[1]*sh,m[2]*sh)}ix.push(o,o+1,o+2,o+2,o+1,o+3)}};
 for(let cu=Math.floor(a0/52);cu<=(a0+S)/52;cu++)for(let cw=Math.floor(b0/48);cw<=(b0+S)/48;cw++)for(let i=0;i<4;i++)for(let j=0;j<2;j++){const U=cu*52+8+i*11,W=cw*48+8+j*26;if(U<a0||U>=a0+S||W<b0||W>=b0+S||redA(U,W)[1]!==1||hash(U,5,W)<.04||!L1(U,W,10,13))continue;const q=hash(U,5,W),q2=hash(U,6,W);bx(U,W+(j?2:1),11,11,G,G+(q<.35?9:10),fvCol(q2>.55?(q>.7?BXCO+3:BXCO):redWd[q2*4|0],1),D0);if(!j&&L1(U,W+14,10,11))bx(U,W+15,11,9,G,G+4,fvCol(BXCO+2,1),fvCol(BXCO+2,1))}
 if(ix.length)fvMk(p,c,ix)}}
redAM.clear();
const redLt2=()=>[[SHURI,4,14,.7],[ONIGI,2,5,.6],[EMERALD,3,8,.6],[GINGOT,2,6,.5],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2],[KATNA,1,1,.15,2]];
/* 忍者屋敷的機關（座標相對屋子中心）。旋轉門：貼著金色那片牆、面向它停三分之一秒，牆就把人轉到另一邊；陷阱：踩到那兩塊榻榻米就掉進地道 */
let redCd=0,redPs=0;function redFlip(dt,u,w){redCd-=dt;const x=u-REDJ[0]-.5,z=w-REDJ[1]-.5,y=P.p.y-REDG;if(redCd>0||dead||P.fly||P.riding||y<.9||y>1.6||Math.abs(x)>9||Math.abs(z)>9){redPs=0;return}
 const s=z>-5?1:-1,on=Math.abs(x-1)<.75&&Math.abs(z+5)<1&&Math.cos(P.yaw)*s>.6;redPs=on?redPs+dt:0;
 if(redPs>.33){redPs=0;redCd=.8;P.p.x=THX+REDJ[0]+1.5;P.p.z=redBT.Z+REDJ[1]-4.5-s*1.1;P.v.set(0,0,0);snd('dig');swing();for(let i=0;i<3;i++)glowBurst(P.p.x,P.p.y+.4+i*.5,P.p.z,0xe8d8b0,4,.8);toast(s>0?'牆轉過去了！這裡是密室，旁邊有藏起來的梯子':'牆又轉回來了',true);achieve('redflp');return}
 if(x>-8.3&&x<-6.7&&z>-3.3&&z<-1.7){P.p.x=THX+REDJ[0]+.5+clamp(x,-8.1,-6.9);P.p.z=redBT.Z+REDJ[1]+.5+clamp(z,-3.1,-1.9);P.p.y=REDG-1.9;P.fallY=null;P.v.set(0,-1,0);redCd=1;snd('dig');toast('踩到陷阱了！底下有地道，跟著燈籠走就能出去',true);achieve('redpit')}}
redBT=thmAdd({k:'edo2',real:1,H:144,n:'真實比例・戰國與出島',sn:'戰國見聞帳',d:'照史料復原：安土城天主、機關真的能走的忍者屋敷、關原戰場陣地、長崎出島',in:'前面的茅草屋是忍者屋敷；西北邊山頂是安土城，南邊海上是出島',R:640,G:REDG,sp:[0,30,0,.05],fr:[9,34],fb:BXWD+8,pad:4,col:redBcol,trees:redBtree,
 marks:[{k:'azuc',n:'安土城天主',h:'西北邊的山頂，沿著又直又長的石階爬上去',u:REDZ[0],w:REDZ[1],r:40,br:50,nf:1,g:REDG+REDZT,lod:4,a:[-12,34]},{k:'nink',n:'忍者屋敷',h:'一進來的正前方，牆壁和榻榻米都要小心',u:REDJ[0],w:REDJ[1],r:32,br:32,lod:4,a:[0,18]},{k:'seki',n:'關原戰場陣地',h:'東北邊，笹尾山上是石田三成的陣地',u:REDK[0],w:REDK[1],r:30,br:318,nf:1,g:REDG+24,lod:4,a:[14,0]},{k:'deji',n:'長崎出島',h:'南邊海上的扇形小島，過石橋進去',u:REDD[0],w:REDD[1],r:60,br:134,nf:1,g:REDG,lod:4,a:[0,-34]}],
 zone:(u,w)=>{const t=redB(Math.floor(u),Math.floor(w))[1];return t===4?(w>0?'長崎港':'琵琶湖'):w>90?'長崎的街':u<-130&&w<-50?'安土山':u>170&&w<110?'關原':'甲賀的村子'},loot:redLt2,onStamp(n,N){if(n===N)achieve('redall2')},tick:redFlip,
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},B=(c,p)=>{g.fillStyle=c;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.fill()};R('#8fb8d8',0,0,120,72);B('#4a7a48',[[0,60],[30,38],[90,38],[120,60],[120,72],[0,72]]);R('#8a8a84',36,34,48,8);R('#22262c',38,26,44,8);B('#3a4048',[[32,26],[88,26],[80,20],[40,20]]);R('#f0f0ea',46,14,28,6);B('#3a4048',[[40,14],[80,14],[72,9],[48,9]]);R('#c83a28',52,5,16,5);R('#ffd040',55,0,10,5);R('#d8d0b8',56,42,8,30)}});
for(const m of redBT.marks)if(REDY[m.k])m.build=REDY[m.k];redBT.spawn=()=>rcnSpawn();
ACHV.push(['redall2','戰國見聞錄','走遍安土城、忍者屋敷、關原陣地和出島'],['redflp','牆會轉！','推開忍者屋敷的旋轉門'],['redpit','掉下去了','踩到忍者屋敷的陷阱']);
Object.assign(RCNSAY,{azuc:['安土城蓋好才三年就燒掉了，沒有人知道它真正的樣子。','這是照其中一種復原想法蓋的：中間挑空、放著一座寶塔。'],nink:['房子外面看只有一層樓，裡面其實有三層喔。','中間房間的金色那片牆，用力往前走走看！','掉進洞裡別怕，地道會通到院子的水井。'],seki:['1600 年，東軍和西軍在這裡打了一天的仗。','寫著「大一大萬大吉」的旗子是石田三成的，這裡用黑白兩色代替。','東軍的陣地真的更遠，在東南邊一公里。'],deji:['出島是人工填出來的扇形小島，以前荷蘭商人只能住在這裡。','那兩百多年裡，這座小橋是日本看歐洲的窗口。']});
redBM.clear();
