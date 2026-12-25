'use strict';
/* 真實比例：英格蘭與蘇格蘭高地。1 格 = 1 公尺，地面 G=12，水面比岸邊低 4 公尺。東是 +u，北是 -w。
   地標本身 1:1，彼此的距離縮短。尺寸和來源寫在 NOTES.md，標「估」的是沒有查到數字、照照片比例做的 */
const REBG=12,REBWN=BXCO+3;let rebFv=0;
const rebM=(a,n)=>((a%n)+n)%n,rebC=(v,a=0,b=1)=>v<a?a:v>b?b:v,rebS=x=>{x=rebC(x);return x*x*(3-2*x)};
const rebRf=(p,u,y,w,k)=>{p(u,y,w,k);p(u,y-1,w,k,8)};
function rebShell(p,U,Y,W,r,h,k,ri=0){const f=d=>d>=r?0:h*Math.sqrt(1-d*d/(r*r));for(let a=-Math.ceil(r);a<=r;a++)for(let c=-Math.ceil(r);c<=r;c++){const d=Math.hypot(a,c);if(d>r||d<ri)continue;const y1=Math.round(f(d)),y0=Math.min(y1,Math.round(f(d+1.15)));for(let y=y0;y<=y1;y++)p(U+a,Y+y,W+c,typeof k==='function'?k(a,c,y):k)}}
/* 直線：從 a 拉到 b */
const rebLn=(p,a,b,k)=>{const n=Math.ceil(Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]),Math.abs(a[2]-b[2])));for(let i=0;i<=n;i++){const t=n?i/n:0;p(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,k)}};
/* 四面牆：f(t,y,面,外緣) 給方塊，null 不放；面 0 南 1 北 2 東 3 西 */
const rebW4=(p,a,c,b,d,y0,y1,f)=>{for(let y=y0;y<=y1;y++){for(let u=a;u<=b;u++){const e=u===a||u===b;let k=f(u-a,y,0,e,b-a);if(k!=null)p(u,y,d,k);k=f(u-a,y,1,e,b-a);if(k!=null)p(u,y,c,k)}for(let w=c+1;w<d;w++){let k=f(w-c,y,2,false,d-c);if(k!=null)p(b,y,w,k);k=f(w-c,y,3,false,d-c);if(k!=null)p(a,y,w,k)}}};
/* 小圓塔加瓜形圓頂 */
function rebTur(p,U,W,r,y0,y1,k,dk,dh=3){for(let y=y0;y<=y1;y++)p.disc(U,y,W,r,(a,c)=>y===y1-2&&(Math.abs(a)<.5||Math.abs(c)<.5)?REBWN:k,r-1);p.disc(U,y1,W,r,k);for(let i=1;i<=dh;i++)p.disc(U,y1+i,W,r*Math.sqrt(1-(i/(dh+.6))**2),dk);p(U,y1+dh+1,W,BXWA+3)}
/* ===== 英格蘭：西邊牛津和科茲窩、北邊劍橋、東北約克、東邊巴斯、南邊七姊妹白崖 ===== */
const REBPK=[[-430,0],[-375,0],[-290,73],[-240,32],[-190,58],[-145,27],[-95,62],[-50,25],[0,54],[45,20],[95,57],[140,17],[190,52],[235,21],[290,55],[400,6],[520,3]];
function rebPk(u){if(u<=-430)return 0;for(let i=1;i<REBPK.length;i++)if(u<REBPK[i][0]){const[a,x]=REBPK[i-1],[b,y]=REBPK[i];return x+(y-x)*rebS((u-a)/(b-a))}return 3}
const rebSea=u=>482+7*Math.sin(u/41)+3*Math.sin(u/13),rebRv=w=>w<-250?-150+6*Math.sin(w/28):w>250?-415+22*Math.sin((w-250)/28):-282-132*Math.sin(w/250*1.5708)+6*Math.sin(w/28)*(w<0?-w/250:0);
function rebHt(u,w){const d=rebSea(u)-w;if(d<0)return-3;const c=Math.hypot(u+350,w-428);let h=rebPk(u)*(1-rebS((d-50)/240));if(d<3)h-=(3-d)*2;h+=2.2*rebS((Math.abs(u-rebRv(w))-20)/40)*(1+Math.sin(u/37)*Math.cos(w/31))*(w<-40||rebZn(u,w)?0:rebS((rebXd(u,w)-1)/22));if(c<36)h=h*rebS((c-20)/16)+9*(1-rebS((c-20)/16));return Math.max(0,h)}
/* [u0,w0,u1,w1,種類] 0 石板廣場 1 草坪 2 卵石 */
const REBX=[[-476,-186,-364,-44,2],[-116,-420,-6,-340,1],[212,-318,388,-222,1],[18,62,102,122,0],[214,36,446,196,1],[-404,132,-262,246,1]];
const rebX=(u,w)=>{for(const r of REBX)if(u>=r[0]&&u<=r[2]&&w>=r[1]&&w<=r[3])return r;return null};
const rebXd=(u,w)=>{let d=99;for(const r of REBX)d=Math.min(d,Math.hypot(Math.max(r[0]-u,0,u-r[2]),Math.max(r[1]-w,0,w-r[3])));return d};
function rebZn(u,w){return u>170&&u<470&&w>-414&&w<-126?1:u>-30&&u<560&&w>-18&&w<234?2:u>-540&&u<-300&&w>-234&&w<18?3:0}
const REBP=[null,[BRICK,BXCO,BXCO,TERRA+2,BXCO,SANDSTONE],[SANDSTONE,SANDSTONE,TERRA+1,SANDSTONE,BXCO+1],[SANDSTONE,TERRA+1,SANDSTONE,BXCO,BXCO+1],[SANDSTONE,BXCO+1,STONE,SBRICK,BXCO]],REBDR=[BXCO+7,BXCO+4,BXCO+3,BXCO+9,BXCO+12];
/* 一柱街屋：1 約克的半木造、2 巴斯的喬治亞式石屋、3 牛津、4 蘇格蘭的石屋 */
function rebHouse(set,d,D,n,q,G,sd,z){if(rebFv)return;const P=REBP[z],c=P[hash(n,sd,3)*P.length|0],tb=z===1&&c===BXCO,fl=(z===2?3:2)+(hash(n,sd,5)*1.6|0),top=4+fl*3,f=d===0||d===D-1,r=hash(n,sd,11),dr=REBDR[r*5|0];
  for(let y=1;y<=top;y++){let k=c;if(f){if(y<4)k=q===0?BXCO+1:q===1?(y<3?dr:LITW):q===2||q===5?c:y===1?(tb?BRICK:c):r<.45?LITW:REBWN;else{const g=(y-4)%3;k=y===top?(z===2?BXCO:c):tb?(q===0||g===0||(q===3&&g)?BXWD+8:(q===2||q===4)?REBWN:BXCO):q===0?(z===2?BXCO+1:c):(q===2||q===4)?(g===0?BXCO+1:hash(n*7+q,y,sd)<.14?LITW:REBWN):c}}set(G+y,k)}
  const m=Math.min(d,D-1-d);for(let y=0;y<=(z===1?m:m>>1);y++)set(G+top+1+y,z===1?(sd&1?TERRA+3:TERRA+2):z===3?BXCO+2:KWARA);if(d===4&&q===4&&r<.6)for(let y=1;y<3;y++)set(G+top+1+(z===1?m:m>>1)+y,BRICK)}
function rebCol(u,w,set){const G=REBG;set(0,BEDROCK);const h=rebHt(u,w),d=rebSea(u)-w,rv=Math.abs(u-rebRv(w));
  if(d<0){if(d>-16&&u>-385&&u<430){const b=hash(u>>1,3,w>>1),t=G-3+(b<.14&&d>-9?1+(b*20|0):0);for(let y=1;y<G-4;y++)set(y,STONE);for(let y=G-4;y<=t;y++)set(y,b<.14||hash(u,4,w)<.4?BXCO:BXCO+1);return}const b=d>-30?5:3;for(let y=1;y<b;y++)set(y,STONE);set(b,SAND);for(let y=b+1;y<=G-4;y++)set(y,WATER);return}
  if(rv<7){const b=rv<5?7:8;for(let y=1;y<b;y++)set(y,STONE);set(b,SAND);for(let y=b+1;y<=G-1;y++)set(y,WATER);return}
  const T=G+Math.round(h);
  if(d<6&&h>4){for(let y=1;y<T;y++)set(y,y%9===0&&hash(u>>2,y,w>>2)<.4?BXCO+2:hash(u,y,w)<.13?BXCO+1:BXCO);set(T,GRASS);return}
  for(let y=1;y<T;y++)set(y,d<20?BXCO:y>T-3?DIRT:STONE);
  const X=rebX(u,w);if(X){const e=u===X[0]||u===X[2]||w===X[1]||w===X[3];if(X[4]===1){set(T,e?BXCO+1:GRASS);if(!e&&hash(u,9,w)<.015)set(T+1,WFL+3)}else set(T,X[4]===2?(hash(u,3,w)<.5?COBBLE:SBRICK):((u>>1)+(w>>1))&1?SBRICK:BXCO+1);return}
  const z=rebZn(u,w);if(z){const i=Math.floor(u/59),x=u-59*i,j=Math.floor(w/18),v=w-18*j;if(x<5||v<5){set(G,z===1?COBBLE:x>0&&x<4||v>0&&v<4?((x===2)!==(v===2)&&((u+w)&3)<2&&(x<5)!==(v<5)?ROADL:ROAD):BXCO+1);return}set(G,STONE);rebHouse(set,v-5,13,((x-5)/6|0)+i*9,(x-5)%6,G,j,z);return}
  const la=Math.abs(w-10-14*Math.sin(u/60))<2||Math.abs(u-130-12*Math.sin(w/45))<2&&w<400||Math.abs(w-(d>40?300+10*Math.sin(u/50):999))<2&&u<130;if(la){set(T,hash(u,3,w)<.5?COBBLE:DIRT);return}
  set(T,GRASS);if(d<50||rv<14){if(hash(u,9,w)<.05)set(T+1,TALLGRASS);return}const fu=rebM(u+Math.round(7*Math.sin(w/33)),74),fw=rebM(w+Math.round(6*Math.sin(u/40)),56);if((fu===0||fw===0)&&hash(u>>3,4,w>>3)<.9){set(T+1,LEAVES);if(hash(u,3,w)<.5)set(T+2,LEAVES);return}
  const cr=hash(Math.floor((u+7*Math.sin(w/33))/74),5,Math.floor((w+6*Math.sin(u/40))/56));if(cr<.14&&h<12&&d>120&&fu>2&&fw>2){set(T+1,WFL+4);return}const r=hash(u,9,w);if(r<.05)set(T+1,TALLGRASS);else if(r<.056)set(T+1,WFL+(r*1e4%6|0))}
function rebTree(put,u,T,w,H,R){for(let y=1;y<=H;y++)put(u,T+y,w,LOG,1);for(let x=-R;x<=R;x++)for(let y=-R+1;y<=R;y++)for(let z=-R;z<=R;z++)if((x*x+z*z)/(R*R-1)+y*y/(R*R*.75)<1+hash(u+x,y,w+z)*.25-.14)put(u+x,T+H+1+y,w+z,LEAVES)}
function rebTrees(u,w,put){const r=hash(u,7,w);if(r>.0028)return;const d=rebSea(u)-w,X=rebX(u,w);if(d<70||Math.abs(u-rebRv(w))<10||rebZn(u,w)&&!X||X&&(X[4]!==1||r>.0012)||thmNear(rebT,u,w,X?8:6))return;rebTree(put,u,REBG+Math.round(rebHt(u,w)),w,6+(r*1e6%4|0),4)}
/* 哥德式教堂：中殿 + 側廊 + 翼廊。o：a 西端 b 東端 n 中殿半寬 s 外牆半寬 t 翼廊半長 tr 翼廊半寬 H 中殿高 h 側廊高 bay 柱距 */
function rebCh(p,o){const S=o.k,L=o.k2,{a,b,n,s,t,tr,H,h,bay}=o,inP=(u,w)=>u>=a&&u<=b&&Math.abs(w)<=s||Math.abs(u)<=tr&&Math.abs(w)<=t,gl=(x,y)=>o.gl&&hash(x,y>>1,3)<.6?SGLASS+[1,2,0,3][hash(x,y,9)*4|0]:GLASS;
  for(let u=a;u<=b;u++)for(let w=-t;w<=t;w++){if(!inP(u,w))continue;const N=[[1,0],[-1,0],[0,1],[0,-1]].filter(([x,z])=>!inP(u+x,w+z)),A=Math.abs(u),B=Math.abs(w),cr=t>s&&A<=n&&B<=n,tv=t>s&&B>s-0||t>s&&A<=n&&B>n,v=tv?A:B,x=tv?w:u,q=rebM(x,bay),c=Math.abs(q-bay/2);p(u,0,w,((u>>1)+(w>>1))&1?BXCO:o.f||BXCO+1);
    if(N.length){const end=(N[0][0]!==0)===!tv,k2=N.length>1,X=end?(tv?u:w):x,Q=end?rebM(X,6):q,top=v<=n?H+2:h+1;for(let y=0;y<=top;y++){let k=hash(u,y,w)<.1?L:S;const e=Math.abs(X);if(k2||!end&&q===0)k=y%7===6?L:S;else if(end&&v<n){const ro=y<=H-3-Math.round(e*.7);if(y>9&&ro)k=e%3===2?S:y%6===0?S:gl(X,y)}else if(!end&&c<=bay/4&&y>3&&y<h-2-c)k=c<.6&&y%2?S:gl(x,y);if(y===top-1)k=L;p(u,y,w,k)}p(u,top+1,w,(u+w)&1?S:BXWA+3);
      if(k2||!end&&q===0)for(const[i,j]of N){p.box(u+i,0,w+j,u+i,h-1,w+j,S);p.box(u+i*2,0,w+j*2,u+i*2,h-5,w+j*2,S);p.box(u,top+1,w,u,top+4,w,BXWA+3)}continue}
    for(let y=1;y<=H+1;y++)p(u,y,w,AIR);if(cr)continue;
    if(v===n){const pr=q<=1||q===bay-1&&bay>9;for(let y=1;y<=H+2;y++){const ar=y<=h-6-Math.round(c*.9)&&!pr;if(ar)continue;p(u,y,w,y===h-3||y===H+1?L:y>h+1&&y<H-2&&c<=bay/4?gl(x,y):y>h-3&&y<h&&c<=1?AIR:q===0||q===1?S:hash(u,y,w)<.1?L:S)}p(u,H+3,w,(u+w)&1?S:BXWA+3)}
    else if(v<n){const m=Math.min(q,bay-q),y=H-Math.max(0,3-Math.min(m,n-v));rebRf(p,u,y,w,m===0||m===n-v||v===0?BXSL+9:BXSL+2);if(m===0&&v===n-1)p(u,H>>1,w,LANTERN)}
    else{rebRf(p,u,h,w,q===0?BXSL+9:BXSL+2);if(c<.6&&v===((n+s)>>1))p(u,h-2,w,GLOW)}}}
const REBB={
 camera(p){// 拉德克利夫圖書館：高約 42.7（140 英尺）、直徑約 30.5（100 英尺），常見說法
  const S=SANDSTONE,L=BXCO+1;p.disc(0,0,0,18,(a,c)=>hash(a,3,c)<.5?COBBLE:SBRICK,15);
  for(let y=0;y<=8;y++)for(let a=-15;a<=15;a++)for(let c=-15;c<=15;c++){const r=Math.hypot(a,c),g=rebM(Math.round(Math.atan2(c,a)/Math.PI*24),6);if(r>15.3)continue;if(r>13.6){const o=(g===0||g===1||g===5)&&y>0&&y<6-(g?1:0);p(a,y,c,o?(r>14.6&&y>1?BXPN+1:y>1?GLASS:S):y%3===0?L:S)}else p(a,y,c,y===0?((a+c)&1?BXCO:BXCO+2):y===8?S:r>5&&r<6.4&&g%3===0?S:AIR)}
  p.disc(0,8,0,15,L,12);for(let i=0;i<64;i++){const g=i/64*6.283;p(Math.round(Math.cos(g)*15),9,Math.round(Math.sin(g)*15),i%4?BXWA+3:S)}
  // 二樓閱覽室：雙柱、圓拱、兩層書架
  for(let y=9;y<=24;y++)for(let a=-13;a<=13;a++)for(let c=-13;c<=13;c++){const r=Math.hypot(a,c),A=Math.atan2(c,a),g=rebM(Math.round(A/Math.PI*32),8),m=Math.abs(g-4);if(r>13.3)continue;if(r>11.5)p(a,y,c,m<=1&&(y>11&&y<16||y>17&&y<21)?GLASS:y===16?L:S);else if(r>7.6&&r<=8.8)p(a,y,c,g===0||g===1||g===7?(y===16||y===23?GOLDL:BXCO):y>=20+(m<2?1:0)||y===15?BXCO:y===16?BXWA+5:AIR);else if(r>8.8&&y===15)p(a,y,c,BXWD+9);else if(r>10.4&&m>1&&y!==15&&y<21)p(a,y,c,BOOKSH);else p(a,y,c,AIR)}
  for(let i=0;i<16;i++)for(const e of[-.07,.07]){const g=(i+.5)/16*6.283+e,x=Math.round(Math.cos(g)*14.2),z=Math.round(Math.sin(g)*14.2);p.box(x,9,z,x,22,z,BXCO+1);p(x,22,z,BXCO)}p.disc(0,23,0,15,(a,c)=>BXSL+2,12.6);p.disc(0,24,0,14.6,(a,c)=>BXSL+2,12.6);for(let i=0;i<72;i++){const g=i/72*6.283;p(Math.round(Math.cos(g)*14.2),25,Math.round(Math.sin(g)*14.2),i%6===0?S:BXWA+3)}p.disc(0,8,0,11,(a,c)=>Math.hypot(a,c)<2?GOLDL:(a+c)&1?BXWD+9:BXWD+1);
  // 圓頂和燈亭：頂上的台階片讓日光照進閱覽室
  for(let y=25;y<=28;y++)p.disc(0,y,0,12,(a,c)=>rebM(Math.round(Math.atan2(c,a)/Math.PI*16),4)===0&&y>25&&y<28?GLASS:S,11);rebShell(p,0,27,0,11.6,10,(a,c)=>rebM(Math.round(Math.atan2(c,a)/Math.PI*16),4)===0?BXSL:BXCO+2,2.4);for(let a=-9;a<=9;a++)for(let c=-9;c<=9;c++)if(Math.hypot(a,c)<8.6&&Math.hypot(a,c)>2)p(a,25,c,(a*a+c*c)%7===0?GLOW:BXSL+9);
  for(let y=36;y<=40;y++)p.disc(0,y,0,2.6,(a,c)=>y===36||y===40?BXCO:(a===0||c===0)?GLASS:S,1.6);rebShell(p,0,40,0,2.6,2,BXCO+2);p(0,43,0,GOLDL);
  p.box(-1,1,-15,1,4,-13,AIR);p.box(-11,1,0,-11,9,0,GLIFT);p(-11,0,0,GOLDL);p(-11,8,0,GLIFT);p.box(-10,1,0,-9,3,0,AIR);p.box(-10,9,0,-9,11,0,AIR);p(-11,10,0,AIR);p(-11,11,0,AIR);for(let i=0;i<8;i++){const g=(i+.5)/8*6.283,x=Math.round(Math.cos(g)*7),z=Math.round(Math.sin(g)*7);p(x,14,z,LANTERN);p(x,19,z,LANTERN);p(Math.round(x*1.4),6,Math.round(z*1.4),LANTERN)}for(const[x,z]of[[-4,-3],[4,-3],[-4,3],[4,3]]){p.box(x-1,9,z,x+1,9,z,BXWD+9);p(x,10,z,CANDLE);p.box(x-1,9,z+1,x+1,9,z+1,BXWD+10,3)}p.chest(0,9,-6,5,2);p.chest(6,1,8,4,1);
  // 廣場東邊的雙塔學院、西邊的門樓、南邊的大學教堂
  for(const s of[-1,1])for(let w=-62;w<=50;w++)for(let d=0;d<=5;d++){const x=s*(44+d),q=rebM(w,6),e=d===0||d===5;for(let y=1;y<=10;y++)p(x,y,w,e?(q>1&&q<5&&(y>2&&y<5||y>6&&y<9)?(q===3?S:GLASS):S):y===10?BXSL+2:y===5?BXWD+9:AIR);p(x,0,w,L);if(e)p(x,11,w,w&1?S:BXWA+3);if(q===3&&d===3)p(x,4,w,LANTERN)}
  for(const w of[-14,2]){rebW4(p,43,w-3,49,w+3,0,34,(t,y,s,e)=>{const m=Math.abs(t-3);return e||y%9===8?L:m<=1&&(y>12&&y%9<6)?(m?S:GLASS):S});for(const a of[43,49])for(const c of[w-3,w+3])p.box(a,35,c,a,40,c,BXWA+3);for(let i=0;i<=5;i++)p.disc(46,35+i,w,3-i*.5,S)}for(const s of[-1,1]){p.box(s*44,1,-7,s*49,4,-5,AIR);p.box(s*43,5,-8,s*43,5,-4,L)}
  for(let u=-30;u<=30;u++)for(let w=54;w<=68;w++){const e=Math.abs(u)===30||w===54||w===68,q=rebM(u,7);p(u,0,w,L);if(e)for(let y=1;y<=14;y++)p(u,y,w,q>1&&q<6&&y>3&&y<12&&Math.abs(u)<30?(q===3?S:GLASS):S);else rebRf(p,u,14,w,BXSL);if(e){p(u,15,w,(u+w)&1?S:BXWA+3);if(q===0)p.box(u,15,w,u,18,w,BXWA+3)}}
  rebW4(p,-4,45,4,53,0,30,(t,y,s,e)=>{const m=Math.abs(t-4);return e||y===30||y===16?L:m===1&&y>18&&y<27?AIR:m<=1&&y>5&&y<13?GLASS:S});for(let y=1;y<30;y++)p.box(-3,y,46,3,y,52,AIR);p.box(-4,30,45,4,30,53,S);for(const a of[-4,4])for(const c of[45,53]){p.box(a,31,c,a,37,c,S);p(a,38,c,BXWA+3)}for(let i=0;i<=26;i++)p.disc(0,31+i,49,3.6*(1-i/27),i%6===5?L:S);p.box(-1,1,45,1,4,45,AIR);p.box(-1,1,53,1,4,54,AIR);p(2,12,49,LANTERN)},
 king(p){// 國王學院禮拜堂：內長 88.4、寬 12.2、拱頂高 24、外牆高 29；角塔高為估
  const S=SANDSTONE,L=BXCO+1;for(let u=-46;u<=46;u++)for(let w=-13;w<=13;w++){const b=Math.abs(w),x=Math.abs(u),q=rebM(u+42,7),e=x>=45||b===7;p(u,0,w,b<7?((u>>1)+(w>>1))&1?BXCO:BXCO+3:L);if(b>7&&x>=45)continue;
    if(b>7){// 扶壁之間的小禮拜堂
      if(b>12)continue;if(q===0){const t=b<9?29:b<11?20:14;for(let y=1;y<=t;y++)p(u,y,w,y===t?L:S);if(b===12)p.box(u,15,w,u,18,w,BXWA+3)}else{for(let y=1;y<=7;y++)p(u,y,w,b===12?(q>1&&q<6&&y>1&&y<6?(q&1?GLASS:S):S):y===7?BXSL+2:AIR);if(b===12)p(u,8,w,BXWA+3)}continue}
    if(e){for(let y=1;y<=29;y++){let k=S;if(x>=45){if(b<5&&y>9&&y<24-b)k=b===3||y===16?S:SGLASS+[1,2,0,3][hash(w,y,5)*4|0]}else if(q&&y>8&&y<23-(q===1||q===6?2:0))k=q===3||y===15?S:hash(u,y>>1,w)<.45?SGLASS+[2,0,1,3][hash(u,y,7)*4|0]:GLASS;else if(q&&y<8&&y>0&&b===7&&q>2&&q<5&&y<5)k=x>8?AIR:S;if(y===28||y===8)k=L;p(u,y,w,k)}p(u,30,w,(u+w)&1?S:BXWA+3);continue}
    for(let y=1;y<=28;y++)p(u,y,w,AIR);// 扇形拱頂
    const m=Math.min(q,7-q),r=Math.hypot(m,7-b),y=24-Math.max(0,Math.round(4.4-r*1.1));rebRf(p,u,y,w,q===3&&b<1||m===0||b===0?BXSL+9:(Math.round(Math.atan2(m,7-b)*6)&1)?BXSL+2:BXSL+9);if(q===3&&b===0)p(u,y-1,w,GOLDL);if(b===6&&q===0)for(let i=1;i<20;i++)p(u,i,w,i%6===5?L:S)}
  for(const a of[-46,46])for(const c of[-8,8]){for(let y=0;y<=35;y++)p.disc(a,y,c,2.4,(i,j)=>y%8===7?L:S,1.4);for(let y=36;y<=40;y++)p.disc(a,y,c,1.7,(i,j)=>y&1?S:BXWA+3,.7);for(let i=0;i<=3;i++)p.disc(a,41+i,c,1.7*(1-i/4),L);p(a,45,c,BXWA+3)}
  // 木雕屏風和管風琴、詩班席、祭壇
  p.box(-2,1,-6,1,6,6,BXWD+8);p.box(-2,1,-1,1,4,1,AIR);p.box(-2,7,-6,1,7,6,BXWD+9);for(let w=-4;w<=4;w++){const t=Math.abs(w)>2?14:Math.abs(w)>0?11:9;for(let y=8;y<=t;y++)p(0,y,w,y===8?BXWD+8:w&1?GOLDL:IRONBLK);p(-1,8,w,BXWD+8)}for(const s of[-1,1]){for(let u=4;u<=30;u++){p(u,1,s*4,BXWD+10,s>0?2:3);p.box(u,1,s*6,u,4,s*6,BXWD+8);p(u,1,s*5,BXWD+9);if(u%4===0)p(u,5,s*6,CANDLE+1)}for(let u=-38;u<=-6;u+=4)for(let w=3;w<=5;w++)p(u,1,s*w,BXWD+10,1);for(let u=-42;u<=42;u+=7)p(u,9,s*5,LANTERN)}
  p.box(39,1,-3,40,1,3,BXCO);p.box(39,2,-3,40,2,3,GOLDL);p.box(44,1,-4,44,7,4,BXWD+8);p.box(44,3,-2,44,6,2,GOLDL);p(39,3,-2,CANDLE+2);p(39,3,2,CANDLE+2);p.box(-46,1,-1,-45,6,1,AIR);p.box(-9,1,7,-6,4,7,S);p.chest(42,1,4,3,1);p.chest(-20,1,9,4,1);
  for(let u=-24;u<=-22;u++){p.box(u,1,7,u,4,12,AIR);p.box(u,1,13,u,1,13,AIR)}p.box(-25,1,7,-25,6,12,S);p.box(-21,1,7,-21,6,12,S)},
 york(p){// 約克大教堂：長 160、翼廊 76、中央塔 72、西塔 60、拱頂約 27
  const S=SANDSTONE,L=BXCO+1;rebCh(p,{a:-80,b:80,n:7,s:15,t:38,tr:15,H:27,h:15,bay:9,k:S,k2:L,gl:1});
  for(const a of[-9,9])for(const c of[-9,9])p.box(a-1,1,c-1,a+1,29,c+1,S);
  rebW4(p,-10,-10,10,10,24,69,(t,y,s,e)=>{const m=Math.abs(t-10);if(y<30)return m<8&&y<29-Math.round(m*.5)?null:S;return e||m===9||m===0||y>=67||y===36||y===30?(y%7===6?L:S):(m>=2&&m<=4||m===6||m===7)&&y>38&&y<62?GLASS:y>=62&&y<64&&m>1?L:S});for(let u=-9;u<=9;u++)for(let w=-9;w<=9;w++){for(let y=30;y<=66;y++)p(u,y,w,AIR);rebRf(p,u,64,w,u%3===0||w%3===0?BXSL+9:BXSL+2);p(u,67,w,BXSL+2)}for(let t=-10;t<=10;t++)for(const s of[-10,10]){p(t,70,s,t%4<2&&t%4>-2?S:BXWA+3);p(s,70,t,t%4<2&&t%4>-2?S:BXWA+3)}for(const a of[-10,10])for(const c of[-10,10])p.box(a,70,c,a,72,c,L);
  for(const s of[-1,1]){const W=s*11;rebW4(p,-84,W-5,-74,W+5,0,52,(t,y,d,e)=>{const m=Math.abs(t-5);return e||m===4?(y%9===8?L:S):y===52||y===33||y===16?L:m<=2&&(y>35&&y<49||y>18&&y<31||y>5&&y<14)?(m===1?S:y>35?AIR:GLASS):S});for(let u=-83;u<=-75;u++)for(let w=W-4;w<=W+4;w++){for(let y=1;y<52;y++)p(u,y,w,AIR);p(u,0,w,L);p(u,34,w,S);p(u,52,w,S)}for(const a of[-84,-79,-74])for(const c of[W-5,W,W+5]){if(a===-79&&c===W)continue;p.box(a,53,c,a,a===-79||c===W?56:58,c,S);p(a,a===-79||c===W?57:59,c,BXWA+3)}for(let t=-5;t<=5;t++)for(const d of[-5,5]){p(-79+t,53,W+d,BXWA+3);p(-79+d,53,W+t,BXWA+3)}p.box(-79,41,W,-79,42,W,BELL);p(-79,30,W,LANTERN);p(-79,8,W,LANTERN);p.box(-74,1,W-2,-74,6,W+2,AIR)}
  // 西面大窗（心形花窗）和門、南翼的玫瑰窗、東面的大窗
  for(let w=-6;w<=6;w++)for(let y=0;y<=31;y++){const b=Math.abs(w),o=b<=1&&y>0&&y<7,g=b<5&&y>9&&y<27-b;p(-82,y,w,o?AIR:g?(b===2&&y<19||y===19&&b<3?BXCO:SGLASS+[2,0,1,3][hash(w,y,2)*4|0]):y===8||y===30?L:S);for(let u=-81;u<=-79;u++)if(o||g||y>1&&b<6&&y<26)p(u,y,w,AIR);else p(u,y,w,S);if(y===31)p(-82,32,w,BXWA+3)}
  for(let u=-6;u<=6;u++)for(let y=17;y<=27;y++){const d=Math.hypot(u,y-22);if(d<=4.6)p(u,y,38,d<1.2?GOLDL:d>3.8?L:Math.round(Math.atan2(y-22,u)*4)&1?SGLASS:SGLASS+1)}p.box(-1,1,38,1,5,38,AIR);p.box(-1,1,-38,1,5,-38,AIR);for(let w=-5;w<=5;w++)for(let y=4;y<=26-Math.abs(w)*.6;y++)p(80,y,w,Math.abs(w)===2||y%7===0?S:SGLASS+[2,0,3,1][hash(w,y,4)*4|0]);
  // 唱詩班屏風、管風琴、座席、祭壇、八角的牧師會堂
  p.box(12,1,-6,13,7,6,BXCO+1);p.box(12,1,-1,13,5,1,AIR);for(let w=-5;w<=5;w++)for(let y=8;y<=16-(Math.abs(w)%3);y++)p(13,y,w,y===8?BXWD+8:w&1?GOLDL:IRONBLK);for(let w=-6;w<=6;w+=2)if(w)p(11,6,w,BXCO);for(const s of[-1,1]){for(let u=17;u<=40;u++){p.box(u,1,s*6,u,4,s*6,BXWD+8);p(u,1,s*5,BXWD+10,s>0?2:3);if(u%4===0)p(u,5,s*6,CANDLE)}for(let u=-66;u<=-18;u+=3)for(let w=2;w<=5;w++)p(u,1,s*w,BXWD+10,1);for(const u of[-9,9])for(const w of[20,32])p(u-Math.sign(u)*2,8,s*w,LANTERN)}p.box(58,1,-3,59,2,3,GOLDL);p(58,3,-2,CANDLE+2);p(58,3,2,CANDLE+2);for(const u of[-8,0,8])for(const w of[-8,8])if(u)p(u,20,w,GLOW);
  const Z=-50,U=30;for(let y=0;y<=20;y++)for(let a=-10;a<=10;a++)for(let c=-10;c<=10;c++){const r=Math.max(Math.abs(a),Math.abs(c),(Math.abs(a)+Math.abs(c))*.707),m=Math.min(Math.abs(a),Math.abs(c));if(r>9.7)continue;p(U+a,y,Z+c,y===0?((a+c)&1?BXCO:TERRA+2):r>8.7?(y>4&&y<16&&m<3&&m!==0||y>4&&y<16&&m===5?SGLASS+(y%4):S):y===18?BXSL+9:AIR)}for(let i=0;i<=12;i++)p.disc(U,20+i,Z,10*(1-i/13),BXCO+2,i<9?10*(1-i/13)-2:-1);for(let i=0;i<8;i++)p(U+Math.round(Math.cos(i*.785)*6),12,Z+Math.round(Math.sin(i*.785)*6),LANTERN);p.box(29,0,-41,31,0,-15,L);p.box(28,1,-41,28,6,-16,S);p.box(32,1,-41,32,6,-16,S);p.box(28,7,-41,32,7,-16,BXSL+2);p.box(29,1,-42,31,5,-15,AIR);p.chest(U,1,Z-6,5,1);p.chest(74,1,10,3,2);p.chest(0,1,-34,5,1);p.box(3,1,-36,3,68,-36,AIR);p.box(-8,1,12,-8,1,12,AIR);
  // 光柱通到中央塔頂
  p.box(7,1,-7,7,69,-7,GLIFT);p(7,0,-7,GOLDL);p(6,29,-7,AIR);p(7,70,-7,AIR)},
 baths(p){// 羅馬浴場：大浴池 24×12、深 1.6（常見說法）；四周的柱廊和露台為 19 世紀所建
  const S=SANDSTONE,L=BXCO+1;for(let u=-24;u<=24;u++)for(let w=-17;w<=17;w++){const a=Math.abs(u),b=Math.abs(w),pool=a<=12&&b<=6,in1=a<=17&&b<=11,e=a===24||b===17;p(u,0,w,in1?SBRICK:(u+w)&1?L:S);
    if(pool){const st=Math.min(12-a,6-b);for(let y=-4;y<=0;y++)p(u,y,w,y<-2?L:st<1&&y<-0?S:y===-2&&st<2?S:y===0?AIR:WATER);p(u,-1,w,st<1?S:WATER);p(u,0,w,st<1?S:AIR);if(st>=1)p(u,0,w,WATER);continue}
    if(e){const q=rebM(a===24?w:u,5);for(let y=1;y<=8;y++)p(u,y,w,q>1&&q<5&&y>1&&y<6?(q===3?S:GLASS):S);p(u,9,w,BXWA+3);continue}for(let y=1;y<=13;y++)p(u,y,w,AIR);
    if(!in1||a>14||b>8)p(u,7,w,BXSL+2,8);if((a===14&&b<=8&&w%4===0||b===8&&a<=14&&(u+2)%4===0)){for(let y=1;y<=6;y++)p(u,y,w,y===1||y===6?L:S);p(u,7,w,S);p.box(u,8,w,u,9,w,S);if(!((u+w)%3))p.box(u,10,w,u,11,w,BXCO+1)}else if(a===14&&b<=8||b===8&&a<=14){p(u,7,w,S);p(u,8,w,BXWA+3)}if((a===19&&w%6===0||b===13&&u%6===0)&&a<23&&b<16)p(u,5,w,LANTERN)}
  for(const[u,w]of[[-14,-8],[14,-8],[-14,8],[14,8]])p(u,9,w,GOLDL);p.box(-2,1,17,2,5,17,AIR);p.box(-22,1,-15,-22,8,-15,GLIFT);p(-22,7,-15,GLIFT);p.box(-24,8,-15,-24,9,-15,S);p(-22,0,-15,GOLDL);p.chest(20,1,-14,0,1);p.chest(20,8,14,0,1);p.box(-12,-1,0,-12,0,0,S);
  // 修道院教堂的塔樓，當作背景
  const Z=-26;p.box(-6,0,Z-6,6,0,Z+6,L);rebW4(p,-6,Z-6,6,Z+6,0,45,(t,y,s,e)=>{const m=Math.abs(t-6);return e||m===5?(y%8===7?L:S):y===45||y===28||y===12?L:m!==0&&m!==3&&(y>30&&y<42||y>15&&y<26)?(y>30?AIR:GLASS):S});for(let y=1;y<45;y++)p.box(-5,y,Z-5,5,y,Z+5,AIR);p.box(-5,28,Z-5,5,28,Z+5,S);p.box(-5,45,Z-5,5,45,Z+5,S);for(const a of[-6,6])for(const c of[-6,6]){p.box(a,46,Z+c,a,49,Z+c,S);p(a,50,Z+c,BXWA+3)}p.box(-1,1,Z-6,1,4,Z-6,AIR);p.box(-1,1,Z+6,1,4,Z+6,AIR);p(3,8,Z,LANTERN)},
 cres(p){// 皇家新月樓：30 戶連成的弧形，約 152～165 公尺；高 14.3；愛奧尼亞柱實際 114 根
  const S=SANDSTONE,L=BXCO+1,R=85,CW=46;for(let u=-100;u<=100;u++)for(let w=-56;w<=16;w++){const z=w-CW,r=Math.hypot(u,z),th=Math.atan2(u,-z),s=th*R;if(Math.abs(s)>93||r<72||r>99.5)continue;if(r<85){if(r>=73&&r<80){p(u,0,w,r<74||r>=79?L:COBBLE);if(r<74)p(u,1,w,BXPN+1)}else p(u,0,w,r>=83?AIR:L);p(u,0,w,r>=73&&r<80&&r>=74&&r<79?COBBLE:L);continue}
    const q=rebM(Math.round(s)+93,6),hs=Math.floor((Math.round(s)+93)/6),F=r<86.2,K=r>98,E=Math.abs(s)>91.6,wl=q===0;p(u,0,w,BXWD+9);for(let y=1;y<=15;y++){let k=AIR;if(F||K||E)k=y===5||y===14?L:(q===2||q===4)&&(y>1&&y<4||y>5&&y<9||y>10&&y<13)?(q===2&&F&&y<4?(y===3?LITW:REBDR[hs%5]):REBWN):S;else if(wl)k=TERRA+1;else if(y===5||y===10)k=BXWD+1;else if(y===15)k=0;p(u,y,w,k)}if(F&&(q===2||q===3)&&hs%5===2){p.box(u,1,w,u,3,w,AIR)}
    p(u,15,w,F?BXWA+3:KWARA);if(!F)for(let y=0;y<Math.min(r-86,99-r)*.6;y++)p(u,15+y,w,KWARA);if(wl&&r>91&&r<93)p.box(u,18,w,u,21,w,S);if(!wl&&r>91&&r<92.2&&q===3){p(u,4,w,LANTERN);p(u,9,w,LANTERN);p(u,13,w,LANTERN)}}
  for(let i=0;i<=92;i++){const g=(i*2-92)/R,x=Math.round(Math.sin(g)*84),z=CW-Math.round(Math.cos(g)*84);p.box(x,5,z,x,5,z,L);p.box(x,6,z,x,13,z,S);p(x,13,z,BXCO);p(x,14,z,L)}p.chest(0,1,-46,4,1);p.chest(-49,1,-32,1,1);p.box(-1,1,-41,1,3,-37,AIR);},
 cots(p){// 科茲窩村莊：蜜色石屋、陡屋頂；照拜伯里的連棟小屋做，尺寸為估
  const S=SANDSTONE,T=TERRA+1,R=BXCO+2,hut=(U,W,a,b,dr,l)=>{for(let u=-a;u<=a;u++)for(let w=-b;w<=b;w++){const e=Math.abs(u)===a||Math.abs(w)===b;p(U+u,0,W+w,(u+w)&1?BXWD+1:BXCO+1);for(let y=1;y<=4;y++)p(U+u,y,W+w,e?(Math.abs(w)===b&&rebM(u+a,4)===2&&y>1&&y<4?GLASS:hash(u+U,y,w+W)<.25?T:S):AIR);const h=b+1-Math.abs(w);if(Math.abs(u)===a)for(let y=5;y<4+h;y++)p(U+u,y,W+w,y===6&&w===0?GLASS:S);p(U+u,4+h,W+w,R);if(Math.abs(u)<a&&!e)p(U+u,5,W+w,Math.abs(w)===1&&u%3===0?GLOW:BXSL+9)}
    for(const c of[-a,a])p.box(U+c,5+b,W,U+c,7+b,W,S);p.box(U+dr,1,W+b*l,U+dr,2,W+b*l,AIR);p(U+dr,3,W+b*l,S);p(U+a-1,1,W+b-1,BARREL);p(U-a+1,1,W-b+1,CAMPFIRE);p(U,1,W,DTAB);p(U+1,1,W,BXWD+10,1);// 老虎窗
    for(let u=-a+2;u<=a-2;u+=4){p(U+u,5,W+b*l,GLASS);p(U+u,6,W+b*l,S);p(U+u,7,W+(b-1)*l,R)}for(const d of[-2,2]){p(U+dr+d,1,W+(b+1)*l,FLOWER_R)}};
  hut(-30,-22,5,4,0,1);hut(-19,-23,5,4,1,1);hut(-8,-22,5,4,0,1);hut(3,-21,5,4,-1,1);hut(14,-20,5,4,0,1);hut(26,-18,6,4,0,1);hut(-26,22,6,4,1,-1);hut(26,24,7,5,0,-1);hut(44,4,5,4,0,1);
  for(let u=-44;u<=54;u++){const z=Math.round(3*Math.sin(u/14));for(let w=z-2;w<=z+2;w++)p(u,0,w,COBBLE);for(const s of[-1,1])if(hash(u>>2,s+4,3)<.8&&Math.abs(u%22)>2)p(u,1,z+s*5,BXWA+(hash(u,1,s)<.4?4:3))}for(const[u,a,b]of[[-30,-17,-3],[-18,-18,-3],[-8,-17,-3],[2,-16,-3],[14,-15,-3],[26,-13,2],[-25,3,17],[26,5,18],[44,9,9]])for(let w=a;w<=b;w++){p(u,0,w,BXCO+1);p(u,1,w,AIR)}
  // 小教堂和墓園
  for(let u=-4;u<=14;u++)for(let w=26;w<=34;w++){const e=u===-4||u===14||w===26||w===34;p(u,0,w,BXCO+1);for(let y=1;y<=7;y++)p(u,y,w,e?(rebM(u,5)===2&&y>2&&y<6?SGLASS+(u%2+1):S):AIR);const h=5-Math.abs(w-30);p(u,7+h,w,R);if(e&&(u===-4||u===14))for(let y=8;y<7+h;y++)p(u,y,w,S);if(!e)p(u,8,w,(u%4===0&&w===30)?GLOW:BXSL+9)}
  rebW4(p,-11,27,-5,33,0,18,(t,y,s,e)=>y===18||y===9?BXCO+1:Math.abs(t-3)<=1&&y>11&&y<16?(t===3?S:AIR):S);p.box(-10,18,28,-6,18,32,BXSL+2);for(let t=-11;t<=-5;t+=2)for(const w of[27,33])p(t,19,w,S);p.box(-8,1,27,-8,3,27,AIR);p.box(-5,1,30,-4,3,30,AIR);p(-8,14,30,BELL);p(-7,8,30,LANTERN);for(let u=0;u<=9;u+=3)for(const s of[-2,2])p(u,1,30+s,BXWD+10,1);p.box(4,1,34,5,3,34,AIR);p.chest(12,1,30,3,1);p.chest(28,1,27,4,1);for(let w=4;w<=27;w++)p(-8,0,w,BXCO+1);for(const[u,w]of[[-2,38],[2,39],[6,38],[10,39],[-14,38]])p(u,1,w,BXWA+0);
  // 水井和紅色電話亭
  p.disc(8,1,10,1.6,COBBLE,.6);p(8,0,10,WATER);for(const s of[-1,1])p.box(8+s*2,1,10,8+s*2,3,10,BXWD+12);p.box(6,4,10,10,4,10,BXWD+11);p.box(-4,1,8,-4,1,8,BXCO+4);p(-4,2,8,SGLASS);p(-4,3,8,BXCO+4);
  // 往西跨過小溪的石橋
  for(let u=-60;u<=-38;u++)for(let w=-2;w<=2;w++){const y=Math.max(0,Math.round(2.2*(1-((u+49)/10)**2)));p(u,y,w,COBBLE);if(y)p(u,y-1,w,Math.abs(u+49)<5?AIR:S);if(Math.abs(w)===2)p(u,y+1,w,BXWA+3)}},
 seven(p){// 海岸警衛隊小屋與七姊妹：哈芬坡高 77，其他幾座的高度為估
  const hs=(U,W,a)=>{for(let u=-a;u<=a;u++)for(let w=-4;w<=4;w++){const e=Math.abs(u)===a||Math.abs(w)===4;p(U+u,0,W+w,BXWD+1);for(let y=1;y<=6;y++)p(U+u,y,W+w,e?(rebM(u+a,4)===2&&(y===2||y===3||y===5)&&Math.abs(w)===4?GLASS:BXCO):y===4?BXWD+1:AIR);const h=5-Math.abs(w);p(U+u,6+h,W+w,BXCO+2);if(Math.abs(u)===a)for(let y=7;y<6+h;y++)p(U+u,y,W+w,BXCO)}for(const c of[-a+1,a-1])p.box(U+c,10,W,U+c,14,W,BRICK);p.box(U,1,W-4,U,2,W-4,AIR);p(U+2,3,W,LANTERN);p(U-2,3,W,LANTERN);p(U+a-1,1,W+2,BARREL);p(U-2,1,W+1,DTAB)};
  hs(-8,-2,5);hs(6,1,6);for(let u=-18;u<=16;u++)p(u,1,8,BXWA+0);p.chest(9,1,3,4,1);p.box(-2,1,6,0,1,6,BXWD+10,3);p.box(-12,1,10,-12,9,10,BXWD+12);p.box(-11,8,10,-9,9,10,BXCO+4)}
};
const REBLT=()=>[[EMERALD,3,8,.7],[BREAD,1,3,.5],[GINGOT,2,6,.5],[IINGOT,2,6,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]];
const rebT=thmAdd({k:'england1',real:1,H:128,n:'真實比例・英格蘭',sn:'英格蘭古蹟護照',d:'牛津、劍橋、約克、巴斯和白崖，1 格就是 1 公尺',in:'前面的圓頂就是拉德克利夫圖書館',R:760,G:REBG,sp:[-420,-168,0,.02],fr:[-414,-172],fb:SANDSTONE,pad:5,col:rebCol,trees:rebTrees,spawn:rebSpawn,tick:rebEtick,clear:rebEoff,
 onStamp(n,N){if(n>=N)achieve('rebeng')},
 marks:[{k:'camera',n:'拉德克利夫圖書館',h:'牛津的圓形圖書館，光柱通到圓頂下的閱覽室',u:-420,w:-120,r:20,br:80,lod:2,a:[0,-24]},
  {k:'king',n:'國王學院禮拜堂',h:'劍橋最有名的禮拜堂，頭上是扇形的石造拱頂',u:-60,w:-380,r:46,br:52,lod:2,a:[-50,0]},
  {k:'york',n:'約克大教堂',h:'長 160 公尺，光柱通到 72 公尺高的中央塔頂',u:300,w:-270,r:60,br:92,lod:2,a:[-90,0]},
  {k:'baths',n:'巴斯羅馬浴場',h:'兩千年前的溫泉大浴池，二樓露台可以往下看',u:60,w:96,r:28,br:42,lod:2,a:[0,22]},
  {k:'cres',n:'皇家新月樓',h:'三十戶石屋連成一道彎月，前面是大草坪',u:330,w:104,r:80,br:114,lod:2,a:[0,10]},
  {k:'cots',n:'科茲窩村莊',h:'蜜色石屋、小溪和石牆的鄉間村子',u:-332,w:186,r:50,br:64,lod:2,a:[-2,14]},
  {k:'seven',n:'七姊妹白崖',h:'站在小屋前往東看，一整排白色懸崖最高 77 公尺',u:-350,w:428,g:0,r:18,br:22,lod:2,a:[0,-10]}],
 zone:(u,w)=>{if(rebSea(u)<w)return'英吉利海峽';if(rebSea(u)-w<200)return'七姊妹白崖';const z=rebZn(u,w);return z===1?'約克':z===2?'巴斯':z===3?'牛津':w<-250&&u<60?'劍橋':u<-240&&w>100?'科茲窩':'英格蘭鄉間'},
 loot:REBLT,
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#a8d0f0',0,0,120,72);R('#3a78b0',0,58,120,14);g.fillStyle='#f6f6f0';g.beginPath();g.moveTo(0,60);g.lineTo(0,24);g.quadraticCurveTo(12,14,26,30);g.quadraticCurveTo(38,20,52,34);g.quadraticCurveTo(66,26,80,40);g.quadraticCurveTo(96,34,120,46);g.lineTo(120,60);g.fill();g.strokeStyle='#5a9a40';g.lineWidth=4;g.beginPath();g.moveTo(0,24);g.quadraticCurveTo(12,14,26,30);g.quadraticCurveTo(38,20,52,34);g.quadraticCurveTo(66,26,80,40);g.quadraticCurveTo(96,34,120,46);g.stroke();R('#d8c898',88,18,20,18);g.fillStyle='#687078';g.beginPath();g.arc(98,18,9,Math.PI,0);g.fill();R('#d8c898',96,4,4,6)}});
for(const m of rebT.marks){if(m.k==='seven')m.g=REBG+Math.round(rebHt(m.u,m.w));if(REBB[m.k])m.build=REBB[m.k]}
ACHV.push(['rebeng','綠色大地','走遍真實比例英格蘭的每一個地標']);
function rebSpawn(){const n={};for(const m of mobs)n[m.type]=(n[m.type]||0)+1;const A=Math.random()*6.283,r=16+Math.random()*22,x=Math.floor(P.p.x+Math.cos(A)*r),z=Math.floor(P.p.z+Math.sin(A)*r);if(!loadedAt(x,z))return;const c=chunks.get(K(x>>4,z>>4)),y=c.hmap[(x&15)+(z&15)*CS];if(y<REBG||Math.abs(y-P.p.y)>14||getBlock(x,y,z)!==AIR||getBlock(x,y+1,z)!==AIR)return;const b=getBlock(x,y-1,z);
  if(b===GRASS){if((n.sheep||0)<7)spawnMob('sheep',x+.5,y+.05,z+.5);return}if(b!==COBBLE&&b!==SBRICK&&b!==BXCO+1&&b!==DIRT)return;if((n.villager||0)<8&&daylight>.2){const m=spawnMob('villager',x+.5,y+.05,z+.5);if(m){m.prof=PROFS[Math.random()*PROFS.length|0];m.home=[x+.5,y,z+.5]}}}
/* 英格蘭會動的東西：劍橋康河的撐篙平底船、慢慢飄過鄉間的熱氣球 */
const rebE3=globalThis['THREE'],rebEm=new Map(),rebEc=c=>{let m=rebEm.get(c);if(!m)rebEm.set(c,m=new rebE3.MeshLambertMaterial({color:c}));return m};let rebEg=null,rebEp=[],rebEb=[];
function rebEoff(){if(rebEg){scene.remove(rebEg);rebEg.traverse(o=>{if(o.geometry)o.geometry.dispose()})}rebEg=null;rebEp=[];rebEb=[]}
function rebEon(){rebEg=new rebE3.Group();scene.add(rebEg);const man=(g,x,y,z,c,h)=>{const B=(w,H,d,k,Y)=>boxM(w,H,d,rebEc(k),x,y+Y,z,g);if(h)B(.42,.8,.3,0x2a3040,.4);const o=h?.8:.1;B(.5,.65,.32,c,o+.33);B(.42,.42,.42,0xe0b090,o+.87);B(.62,.1,.62,0xe8d8a0,o+1.12);B(.4,.16,.4,0xe8d8a0,o+1.2)};
  for(let i=0;i<4;i++){const g=new rebE3.Group(),B=(w,h,d,c,x,y,z)=>boxM(w,h,d,rebEc(c),x,y,z,g);B(7,.14,1,0x7a4a24,0,0,0);for(const s of[-.5,.5])B(7,.4,.1,0x5c3418,0,.2,s);B(.9,.12,1,0x9a6a3a,3.4,.35,0);B(1,.12,1,0x9a6a3a,-3.3,.35,0);for(const x of[-.9,1.2]){B(.6,.2,.9,[0xb02828,0x2850a0][i&1],x,.2,0);B(.15,.6,.9,[0xb02828,0x2850a0][i&1],x-.35,.4,0);man(g,x,.25,.22,[0xe0e0e0,0x60a060,0xe0b040,0xd07090][i],0)}man(g,-3.2,.4,0,0xf4f4f4,1);const pole=boxM(.09,5,.09,rebEc(0xc8a060),-3.6,1.6,.4,g);pole.rotation.z=-.22;rebEg.add(g);rebEp.push({g,s:-480+i*48,d:i&1?1:-1,pole})}
  [[0xc82828,0xf4e8c8],[0x2858b0,0xf0c838]].forEach((k,i)=>{const g=new rebE3.Group();for(let y=0;y<9;y++){const r=[2.2,4,5.6,6.8,7.6,7.8,7.2,5.6,3][y];for(let q=0;q<4;q++){const m=boxM(r*2,2.02,r*.84,rebEc(k[(q+(y>5?1:0))&1]),0,9+y*2,0,g);m.rotation.y=q*Math.PI/4}}boxM(1.8,1.2,1.4,rebEc(0x9a6a34),0,.6,0,g);for(const x of[-.8,.8])for(const z of[-.6,.6])boxM(.06,7.5,.06,rebEc(0x50402c),x,4.6,z,g);man(g,-.4,.5,0,0x3a78b0,1);man(g,.45,.5,0,0xc05050,1);rebEg.add(g);rebEb.push({g,i})})}
function rebEtick(dt){if(!rebEg)rebEon();const X=THX+.5,Z=rebT.Z+.5,t=performance.now()/1000;for(const b of rebEp){b.s+=b.d*dt*1.3;if(b.s<-490)b.d=1;else if(b.s>-275)b.d=-1;const x=w=>rebRv(w)+b.d*2.6,e=x(b.s+1)-x(b.s-1);b.g.position.set(X+x(b.s),REBG+.02+Math.sin(t*1.3+b.s*.1)*.04,Z+b.s);b.g.rotation.y=Math.atan2(-2*b.d,e*b.d);b.pole.rotation.z=-.22+Math.sin(t*1.1+b.s*.05)*.14}
  for(const b of rebEb){const a=t*.012+b.i*2.6;b.g.position.set(X-60+(230+b.i*70)*Math.cos(a),REBG+78+b.i*16+Math.sin(t*.2+b.i)*5,Z+(190+b.i*50)*Math.sin(a)-20)}}
/* ===== 蘇格蘭高地：西北格倫芬南、北邊杜伊赫湖、東邊史特靈、南邊尼斯湖、東南福斯灣 ===== */
const REBVC=[-400,-180],REBVR=241,rebNs=u=>330-.21*(u+760),REBHM=new Map();
/* 高架橋和兩端鐵路的中心線：t 是沿線距離，-190..190 在弧形的橋上，外面是切線 */
function rebTk(t){const q=rebC(t,-190,190),a=q/REBVR,e=t-q;return[REBVC[0]+Math.sin(a)*REBVR+Math.cos(a)*e,REBVC[1]-Math.cos(a)*REBVR+Math.sin(a)*e,-a]}
const rebVy=s=>30*rebS((Math.abs(s)-128)/58);
/* [高度, 種類]：0 山坡 1 水 2 城堡岩 3 鐵路 4 小溪 5 岩壁 */
function rebHh(u,w){const k=(u+1300)*2700+w+1300;let c=REBHM.get(k);if(c)return c;let t=0;
  const dN=Math.abs(w-rebNs(u)-5*Math.sin(u/37))-74+(u>90?(u-90)*1.2:0),pr=Math.hypot(u+150,(w-124)*.8)-34,dS=(Math.hypot((u+400)/60,(w+130)/95)-1)*60,dD=Math.hypot(u-80,w+470)-150+6*Math.sin(u/17)+5*Math.sin(w/14),il=Math.hypot(u-60,(w+400)*1.15)-33-2*Math.sin(u/5),dF=u>280?232+5*Math.sin(u/27)-w:999;
  const am=Math.max(0,78+44*Math.sin(u/97+1)*Math.cos(w/83)+22*Math.sin((u+w)/41)+10*Math.sin(u/19)*Math.sin(w/23)+4*Math.sin(u/7)*Math.sin(w/8)),gl=w<0&&w>-620?Math.abs(u+400)-46:999,st=Math.hypot(u-300,w+120)-105;
  let h=am*Math.min(rebS((dN-6)/130),rebS((dS-6)/120),rebS((dD-8)/130),rebS(gl/130),rebS(st/170),rebS((dF-60)/190))+1.5*rebS(Math.min(dN,dS,dD,gl+40,dF)/20)*(1+Math.sin(u/23)*Math.cos(w/29));
  // 鐵路
  {const x=u-REBVC[0],z=w-REBVC[1],r=Math.hypot(x,z),s=Math.atan2(x,-z)*REBVR;let d,V;if(Math.abs(s)<=190){d=Math.abs(r-REBVR);V=rebVy(s)}else{const q=Math.sign(x),a=190/REBVR,ex=REBVC[0]+q*Math.sin(a)*REBVR,ez=REBVC[1]-Math.cos(a)*REBVR,l=((u-ex)*q*Math.cos(a)+(w-ez)*Math.sin(a));d=Math.abs((u-ex)*-Math.sin(a)*q+(w-ez)*Math.cos(a));V=30;if(l<0||l>92)d=999}if(d<70){if(d<4&&V>=29.5){h=30;t=3}else h=V+(h-V)*rebS((d-4)/66)}}
  // 福斯橋北岸的高地
  if(u>420&&u<580&&w>60&&w<232){const b=44*rebS((80-Math.abs(u-500))/50)*rebS((236-w)/62)*rebS((w-60)/60);if(b>h)h=b}
  // 史特靈的城堡岩
  {const x=Math.abs(u-300)-66,z=Math.abs(w+120)-48,d=Math.hypot(Math.max(0,x),Math.max(0,z))+Math.min(0,Math.max(x,z));if(d<60){const n=hash(u>>2,3,w>>2)*4,ra=Math.abs(u-300)<5&&w>-72,b=d<=0?48:ra?48-d*.75:d<14?48-d*2.4-n:Math.max(0,14.4-(d-14)*.4);if(b>h||d<=0){h=b;t=d<=0?2:ra?3:d<14?5:0}}}
  if(dN<0&&pr>0||dS<0||dD<0&&il>0||dF<0){t=1;h=-4}else if(pr<=0){h=Math.max(h*(1-rebS(-pr/12)),9*rebS(-pr/8));t=pr<-9?2:0}else if(il<=0&&dD<0){h=4*rebS(-il/4);t=0}
  if(t===0&&w>-600&&w<-215&&Math.abs(u+400-9*Math.sin(w/21))<3&&h<6)t=4;
  c=[Math.round(h),t];if(REBHM.size>150000)REBHM.clear();REBHM.set(k,c);return c}
function rebHcol(u,w,set){const G=REBG,[h,t]=rebHh(u,w);set(0,BEDROCK);if(t===1){const b=3+(hash(u>>2,1,w>>2)*3|0);for(let y=1;y<b;y++)set(y,STONE);set(b,hash(u,5,w)<.5?COBBLE:DIRT);for(let y=b+1;y<=G-4;y++)set(y,WATER);return}
  const T=G+h;for(let y=1;y<T;y++)set(y,t===5?(hash(u>>1,y>>1,w>>1)<.4?BASALT:COBBLE):y>T-3&&h<90?DIRT:STONE);if(t===4){set(T,COBBLE);set(T-1,COBBLE);set(T,WATER);return}
  if(t===3){set(T,COBBLE);return}if(t===2){const X=Math.abs(u-300),Z=w+120;set(T,u>200?X>34&&X<62&&(Z>28&&Z<43||Z<-39&&Z>-44||u>300&&Z>-30&&Z<20)?GRASS:(((u>>1)+(w>>1))&1?COBBLE:SBRICK):GRASS);return}if(t===5){set(T,hash(u>>1,6,w>>1)<.35?GRASS:COBBLE);return}
  if(Math.abs(u-(u>-250?150+18*Math.sin(w/40):999))<2&&w>-330&&w<60&&h<60||Math.abs(w-20-10*Math.sin(u/45))<2&&u>-230&&u<470&&h<60||Math.abs(u-300)<3&&w>-14&&w<20){set(T,hash(u,3,w)<.5?COBBLE:DIRT);return}
  const s=Math.abs(rebHh(u+2,w)[0]-h)+Math.abs(rebHh(u,w+2)[0]-h),q=hash(u>>2,h>>2,w>>2);if(h>8&&(s>4||q<.07+h*.0016)){set(T,hash(u,1,w)<.3?MOSSY:STONE);return}set(T,h>110&&q>.5?SNOWB:GRASS);const r=hash(u,9,w),e=hash(u>>3,7,w>>3);
  if(h>10&&e<.45){if(r<.42)set(T+1,WFL+REBHE)}else if(r<.12)set(T+1,r<.05?FERN:TALLGRASS)}
const REBHE=0;
function rebHtrees(u,w,put){const r=hash(u,7,w);if(r>.012)return;const[h,t]=rebHh(u,w);if(t!==0||h>75||h<1||thmNear(rebI,u,w,8))return;const x=u-REBVC[0],z=w-REBVC[1];if(Math.abs(Math.hypot(x,z)-REBVR)<11&&w<-300||Math.abs(u+400)<70&&w>-480&&w<-215&&r>.0008||u>460&&u<540&&w>100)return;const f=hash(u>>5,3,w>>5);if(r>(f<.4?.012:.0015))return;const T=REBG+h;
  if(f<.4||r<.0006){const H=10+(r*1e6%7|0);for(let y=1;y<=H;y++)put(u,T+y,w,LOG,1);for(let y=3;y<=H+2;y++){const q=y>H?0:Math.max(1,Math.min(3,((H-y)*.35+.6)|0));for(let a=-q;a<=q;a++)for(let c=-q;c<=q;c++)if((a||c||y>H)&&a*a+c*c<=q*q+.4)put(u+a,T+y,w+c,PINE)}}else rebTree(put,u,T,w,4+(r*1e6%3|0),3)}
/* 粗的管子 */
function rebTb(p,a,b,r,k){const n=Math.ceil(Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]),Math.abs(a[2]-b[2]))),R=Math.ceil(r),vx=Math.abs(a[1]-b[1])>=Math.max(Math.abs(a[0]-b[0]),Math.abs(a[2]-b[2]));for(let i=0;i<=n;i++){const t=i/n,x=Math.round(a[0]+(b[0]-a[0])*t),y=Math.round(a[1]+(b[1]-a[1])*t),z=Math.round(a[2]+(b[2]-a[2])*t);for(let c=-R;c<=R;c++)for(let d=-R;d<=R;d++)if(c*c+d*d<=r*r+.3)vx?p(x+c,y,z+d,k):p(x+c,y+d,z,k)}}
/* 蘇格蘭式的石樓：階梯形山牆、樓板、燈；o.dr 是門的位置 [u,w]，o.k2 是線腳 */
function rebBl(p,a,c,b,d,h,k,o={}){const A=b-a>=d-c,L=o.k2||BXCO+1,rk=o.r||KWARA,fh=o.fh||5,K=(u,y,w)=>typeof k==='function'?k(u,y,w):k;for(let u=a;u<=b;u++)for(let w=c;w<=d;w++){const eu=u===a||u===b,ew=w===c||w===d,x=ew?u-a:w-c,v=A?Math.min(w-c,d-w):Math.min(u-a,b-u),R=h+1+v,ga=A?eu:ew;p(u,0,w,(u+w)&1?BXWD+9:BXCO+1);
    if(eu||ew){const q=rebM(x,o.bay||5);for(let y=1;y<=h;y++)p(u,y,w,eu&&ew?L:y===h?L:(q===2||q===3&&o.wd)&&y%fh>1&&y%fh<(o.tall?fh:4)?GLASS:K(u,y,w));if(ga)for(let y=h+1;y<=R+1;y++)p(u,y,w,y===R+1?L:K(u,y,w));else p(u,h+1,w,o.hall?SANDSTONE:rk);continue}
    for(let y=1;y<=h;y++)p(u,y,w,y%fh===0&&y<h-1&&!o.hall?BXWD+9:AIR);for(let y=h+1;y<R;y++)p(u,y,w,o.hall?((A?u-a:w-c)%4===2&&y===R-3?BXWD+8:AIR):AIR);if(o.hall)rebRf(p,u,R,w,BXSL+2);else p(u,R,w,rk);if((u-a)%5===2&&(w-c)%5===2)for(let y=fh-1;y<=h;y+=fh)p(u,y,w,o.hall?AIR:LANTERN)}
  for(const[u,w]of o.dr||[]){const e=u===a||u===b;for(let y=1;y<=3;y++)for(const t of[0,1])p(e?u:u+t,y,e?w+t:w,AIR)}if(o.li)p.box(o.li[0],1,o.li[1],o.li[0],Math.floor((h-1)/fh)*fh+1,o.li[1],GLIFT);if(o.ch){const m=(a+b)>>1,n=(c+d)>>1,q=h+2+(A?(d-c)>>1:(b-a)>>1);for(const s of[-1,1])A?p.box(m+s*((b-a)>>2),q-2,n,m+s*((b-a)>>2),q+2,n,L):p.box(m,q-2,n+s*((d-c)>>2),m,q+2,n+s*((d-c)>>2),L)}}
const rebStn=(u,y,w)=>{const h=hash(u,y,w);return h<.5?STONE:h<.8?COBBLE:h<.95?SBRICK:BXCO+2};
/* 城牆：從 a 到 b，兩格厚、上面可以走 */
function rebWl(p,a,b,y0,h,K){const n=Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]));for(let i=0;i<=n;i++){const u=Math.round(a[0]+(b[0]-a[0])*i/n),w=Math.round(a[1]+(b[1]-a[1])*i/n);for(let y=y0;y<=h;y++)p(u,y,w,K(u,y,w));if(i%3)p(u,h+1,w,K(u,h,w))}}
const REBHB={
 glen(p){// 格倫芬南高架橋：長 380、21 個 15 公尺的拱、高 30、欄杆間寬 5.5、曲率半徑 241
  const C0=REBVC[0]+400,C1=REBVC[1]+380,K=(u,y,w)=>y%9===0||hash(u,y,w)<.1?BXCO+2:BXCO+1,L=380/21;for(let u=-182;u<=182;u++)for(let w=-46;w<=40;w++){const x=u-C0,z=w-C1,r=Math.hypot(x,z),d=r-REBVR,s=Math.atan2(x,-z)*REBVR;if(Math.abs(s)>190||Math.abs(d)>3.5)continue;const n=Math.floor((s+190)/L),q=s+190-n*L,v=Math.floor(rebVy(s)),e=Math.abs(d)>2.5,bp=(n===6||n===12)&&q<3,pr=q<1.8||q>L-1.8||bp,m=q-L/2;p(u,30,w,e?BXCO+1:COBBLE);if(e)p(u,31,w,BXCO+1);for(let y=v-1;y<30;y++){if(!pr&&y<=20+Math.sqrt(Math.max(0,56-m*m)))continue;p(u,y,w,K(u,y,w))}}
  // 橋兩端的隧道口
  for(const s of[-1,1]){const[x,z]=rebTk(s*282),U=x-REBI0[0],W=z-REBI0[1];for(let a=-6;a<=6;a++)for(let c=-6;c<=6;c++){const t=(a*s*.705+c*.709),n=(-a*.709*s+c*.705);if(Math.abs(t)>1.6||Math.abs(n)>5.6)continue;for(let y=30;y<=40;y++)p(U+a,y,W+c,Math.abs(n)<=2.8&&y>30&&y<=36?(t>0?BXCO+3:AIR):y===30?COBBLE:BXCO+1)}}
  // 山坡下的觀景台
  p.box(-35,1,33,-23,6,41,AIR);p.box(-34,0,34,-24,0,40,BXWD+9);for(let u=-34;u<=-24;u++)p(u,1,34,BXWD+12);p.box(-31,1,38,-28,1,38,BXWD+10,3);p.chest(-25,1,39,4,1);p.chest(20,1,-30,5,1)},
 monu(p){// 格倫芬南紀念碑：湖口的 18 公尺石柱，頂上是高地人；高度為常見說法
  const S=BXCO+1;p.disc(0,0,0,9,SBRICK);for(let q=0;q<48;q++){const g=q/48*6.283;if(Math.abs(Math.sin(g))<.97||Math.cos(g+1.57)>0)p(Math.round(Math.cos(g)*9),1,Math.round(Math.sin(g)*9),BXWA+1)}p.box(-2,1,-2,2,4,2,S);p.box(-1,1,-2,1,3,1,AIR);p.box(-1,1,-1,1,1,1,SBRICK);p.box(-1,2,-2,1,3,-2,AIR);p.box(0,1,-3,0,1,-3,BXSL);for(let y=5;y<=14;y++)p.disc(0,y,0,1.5,y%5===4?BXCO+2:S);p.disc(0,15,0,2.3,S);p.box(0,16,0,0,16,0,BXCO+7);p(0,17,0,TERRA+1);p(0,18,0,BXWA+1);p(0,3,1,LANTERN);p.chest(5,1,0,0,1)},
 donan(p){// 艾琳多南堡：主樓約 17×13，城堡 1912～1932 年重建；尺寸為估
  const K=rebStn;for(let u=-24;u<=24;u++)for(let w=-20;w<=20;w++)if((u/24)**2+(w/20)**2<1){p(u,0,w,hash(u,3,w)<.4?COBBLE:GRASS);for(let y=-3;y<0;y++)p(u,y,w,STONE)}
  rebWl(p,[-20,-12],[20,-14],0,5,K);rebWl(p,[-20,-12],[-20,12],0,5,K);rebWl(p,[-20,12],[20,14],0,5,K);rebWl(p,[20,-14],[20,14],0,6,K);p.box(2,1,12,4,4,14,AIR);p(1,5,13,BXCO+1);
  rebBl(p,-16,-10,0,2,15,K,{dr:[[-8,2]],li:[-14,-8],ch:1});for(const[a,c]of[[-16,-10],[0,-10],[-16,2],[0,2]]){for(let y=11;y<=17;y++)p.disc(a,y,c,1.5,(i,j)=>K(a+i,y,c+j));p.disc(a,18,c,1.5,KWARA);p(a,19,c,KWARA)}
  rebBl(p,4,-11,18,-4,8,K,{dr:[[10,-4]],ch:1});rebBl(p,9,3,18,11,7,K,{dr:[[9,6]],ch:1});for(let y=0;y<=10;y++)p.disc(-18,y,10,3.4,(a,c)=>y===6&&a===0?GLASS:K(a,y,c),2.4);for(let i=0;i<=4;i++)p.disc(-18,11+i,10,3.8*(1-i/5),KWARA);p.box(-16,1,10,-15,3,10,AIR);
  p.box(-12,1,-8,-4,1,-7,BXWD+9);p.box(-9,1,-10,-7,3,-10,BXCO+2);p(-8,1,-9,CAMPFIRE);p.box(-15,11,1,-15,13,1,RWOOL);p.chest(-4,6,-7,5,2);p.chest(16,1,-9,0,1);
  // 三個石拱的橋，往南通到岸上
  for(let w=17;w<=80;w++){const y=w<30?0:Math.round(1.6*Math.sin((w-30)/50*3.14)-3.4*rebS((w-52)/26)),q=rebM(w-29,16);for(let u=1;u<=5;u++){p(u,y,w,COBBLE);if(u===1||u===5)p(u,y+1,w,BXWA+0);const o=q>1&&q<15;for(let k=-9;k<y;k++)if(!(o&&k<=y-7+Math.sqrt(Math.max(0,42-(q-8)**2))-1&&w>30&&w<78))p(u,k,w,K(u,k,w))}for(let u=2;u<=4;u++)for(let k=1;k<4;k++)p(u,y+k,w,AIR)}},
 stir(p){// 史特靈城堡：大會堂內部 38.5×11（遊戲 39×11），塗成金黃色；其他房子為估
  const K=rebStn,Y=(u,y,w)=>hash(u,y,w)<.15?TERRA+1:SANDSTONE,G2=(u,y,w)=>hash(u,y,w)<.62?STONE:hash(w,u,y)<.6?SBRICK:BXCO+2;
  for(const[a,b]of[[[-66,-46],[66,-46]],[[-66,-46],[-66,46]],[[66,-46],[66,46]],[[-66,46],[-6,46]],[[6,46],[66,46]]])rebWl(p,a,b,-4,5,K);
  // 外門和前堡：兩對圓塔
  for(const u of[-20,-7,7,20]){const r=Math.abs(u)===7?4:4.4;for(let y=-3;y<=14;y++)p.disc(u,y,24,r,(a,c)=>(y===5||y===10)&&a===0?GLASS:G2(a+u,y,c),y>0?r-1.4:-1);p.disc(u,14,24,r,SBRICK);for(let q=0;q<12;q+=2)p(u+Math.round(Math.cos(q*.524)*r),15,24+Math.round(Math.sin(q*.524)*r),BXCO+1)}
  for(let u=-60;u<=60;u++)for(let w=23;w<=25;w++){const a=Math.abs(u);if(a<=1){for(let y=1;y<=5;y++)p(u,y,w,AIR);for(let y=6;y<=13;y++)p(u,y,w,G2(u,y,w));continue}if(a>24||a>3&&a<16)for(let y=0;y<=(a>24?8:12);y++)p(u,y,w,G2(u,y,w));if(w!==24&&u%3&&(a>24||a>3&&a<16))p(u,a>24?9:13,w,BXCO+1)}for(let w=26;w<=50;w++)for(let u=-3;u<=3;u++){p(u,0,w,SBRICK);for(let y=1;y<5;y++)p(u,y,w,AIR)}
  // 大會堂：懸臂式的木屋架、五座壁爐、彩色窗
  rebBl(p,19,-34,31,6,13,Y,{hall:1,bay:6,wd:1,fh:13,tall:0,k2:BXCO,dr:[[19,-15],[31,-10]]});for(let w=-31;w<=3;w+=6)for(const u of[19,31])for(let y=6;y<=11;y++)p(u,y,w,GLASS);for(let w=-32;w<=4;w+=4){p.box(20,12,w,21,12,w,BXWD+8);p.box(29,12,w,30,12,w,BXWD+8);for(let u=20;u<=30;u++)p(u,14+Math.min(u-20,30-u),w,BXWD+8)}p.box(22,1,-33,28,1,-31,BXWD+1);p.box(24,2,-33,24,4,-33,RWOOL);p.box(26,2,-33,26,4,-33,RWOOL);for(const w of[-24,-12,0]){p.box(24,1,w,26,1,w+4,BXWD+9);p(25,2,w+2,CANDLE+1);p.box(20,8,w,20,8,w,LANTERN);p(30,8,w,LANTERN)}for(const c of[-34,6])for(const a of[19,31]){p.box(a,14,c,a,18,c,SANDSTONE);p(a,19,c,GOLDL)}
  // 王宮（中間是獅子院）、皇家禮拜堂、國王舊樓
  const W=(a,c,b,d,o)=>rebBl(p,a,c,b,d,11,G2,{ch:1,...o});W(-20,-12,12,-3,{dr:[[-4,-12]],li:[-18,-10]});W(-20,9,12,18,{dr:[[-4,9]]});W(-20,-2,-11,8,{});W(3,-2,12,8,{dr:[[3,2]]});for(let u=-10;u<=2;u++)for(let w=-2;w<=8;w++){p(u,0,w,GRASS);for(let y=1;y<14;y++)p(u,y,w,AIR)}for(let u=-18;u<=10;u+=4)for(const w of[-13,19]){p(u,5,w,BXCO+1);p(u,6,w,BXWA+3);p(u,7,w,BXWA+3)}p.box(-5,1,-3,-4,3,-3,AIR);
  rebBl(p,-18,-36,14,-25,7,(u,y,w)=>hash(u,y,w)<.2?BXCO+1:SANDSTONE,{hall:1,bay:5,wd:1,fh:7,dr:[[-3,-25]],k2:BXCO});p.box(10,1,-33,11,1,-28,BXCO);p(10,2,-31,CANDLE+2);for(let u=-14;u<=5;u+=3)for(const w of[-34,-33,-28,-27])p(u,1,w,BXWD+10,1);for(const u of[-12,0,8])p(u,6,-34,LANTERN);
  rebBl(p,-48,-34,-37,6,10,G2,{dr:[[-37,-14]],li:[-46,-32],ch:1});for(let y=0;y<=17;y++)p.disc(-36,y,-20,3,(a,c)=>y%6===4&&a>1?GLASS:G2(a,y,c),2);for(let i=0;i<=4;i++)p.disc(-36,18+i,-20,3.4*(1-i/5),KWARA);p.box(-33,1,-20,-33,3,-20,AIR);p.box(-36,1,-20,-36,6,-20,LADDER);
  for(const u of[-50,-38,38,50])p(u,1,40,CANNON,5);for(const w of[-30,0])p(62,1,w,CANNON,1);p.box(0,1,38,0,3,38,BXCO+1);p(0,4,38,BXWA+3);p.chest(22,2,-32,5,2);p.chest(-46,6,4,4,1);p.chest(-16,1,16,1,1);for(const u of[-30,40])for(const w of[-8,14]){p.box(u,1,w,u,3,w,BXPN+1);p(u,4,w,LANTERN)}},
 urq(p){// 厄克特城堡遺址：格蘭特塔約 12×11；高度為估
  const K=rebStn,br=(u,w,h)=>h-Math.round(hash(u>>1,5,w>>1)*4+hash(u>>2,3,w>>2)*3);
  for(let u=-6;u<=5;u++)for(let w=-27;w<=-17;w++){const e=Math.min(u+6,5-u,w+27,-17-w);p(u,0,w,COBBLE);if(e<2){const h=w>-20&&u>-3?br(u,w,8):br(u,w,16);for(let y=1;y<=h;y++)p(u,y,w,e===0&&(y===5||y===10||y===14)&&(u===0||w===-22)?AIR:K(u,y,w))}else{for(let y=1;y<=18;y++)p(u,y,w,AIR);p(u,5,w,BXWD+9);p(u,10,w,BXWD+9)}}p.box(-1,1,-18,0,3,-16,AIR);p.box(-4,1,-25,-4,11,-25,GLIFT);p.chest(2,11,-24,4,2);p(2,4,-20,LANTERN);p(-3,9,-20,LANTERN);
  const pts=[[-16,-24],[-22,-6],[-20,12],[-8,24],[8,24],[18,10],[16,-10],[7,-22]];pts.forEach((a,i)=>{const b=pts[(i+1)%8],n=Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]));for(let j=0;j<=n;j++){const u=Math.round(a[0]+(b[0]-a[0])*j/n),w=Math.round(a[1]+(b[1]-a[1])*j/n);if(Math.abs(u+21)<2&&Math.abs(w)<3||u>-7&&u<6&&w<-16)continue;const h=br(u,w,6);for(const d of[0,1])for(let y=0;y<=Math.max(0,h-d);y++)p(u+d,y,w,K(u,y,w))}});
  for(const w of[-5,5])for(let y=0;y<=9;y++)p.disc(-22,y,w,3,(a,c)=>y<=br(a+20,w+c,10)?K(a,y,c+w):AIR,y?1.8:-1);p.box(-25,1,-1,-19,4,1,AIR);p.box(-26,0,-1,-10,0,1,COBBLE);
  for(let u=2;u<=14;u++)for(const w of[-4,4])for(let y=1;y<=br(u,w,5);y++)p(u,y,w,K(u,y,w));for(let w=-4;w<=4;w++)for(let y=1;y<=br(14,w,6);y++)p(14,y,w,w===0&&y<4?AIR:K(14,y,w));p.chest(12,1,2,0,1);
  // 投石機（遺址上展示的複製品）
  p.box(-10,1,10,-4,1,10,BXWD+9);p.box(-10,1,14,-4,1,14,BXWD+9);for(const w of[10,14]){p.box(-7,2,w,-7,6,w,BXWD+8)}p.box(-7,6,11,-7,6,13,BXWD+8);rebLn(p,[-4,4,12],[-12,10,12],BXWD+9);p.box(-4,2,11,-3,4,13,BXCO+2)},
 forth(p0){// 福斯橋：三座懸臂塔的其中一座。塔高 110（離水面）、懸臂長 207、淨空 46、大管直徑 3.7
  const R=TERRA+2,p=(u,y,w,k)=>p0(u,y-44,w,k),X=[0,50,95,133,165,190,207],yt=d=>106-52*d/207,yb=d=>5+28*(1-(1-d/207)**2),bh=d=>17-12*d/207,ld=Math.round;
  for(const s of[-1,1])for(const e of[-1,1]){const z=s*22;for(let y=-9;y<=3;y++)for(let a=-8;a<=8;a++)for(let c=-8;c<=8;c++)if(Math.hypot(a,c)<8.3-(y+9)*.12)p(e*17+a,y,z+c,y>1?BXCO+1:SBRICK);
    rebTb(p,[e*17,3,z],[e*5,106,z],1.9,R);for(let i=0;i<6;i++){const a=X[i],b=X[i+1],Z=d=>s*(22+d);rebTb(p,[e*bh(a),yb(a),Z(a)],[e*bh(b),yb(b),Z(b)],1.7-i*.13,R);rebTb(p,[e*5,yt(a),Z(a)],[e*5,yt(b),Z(b)],1,R);rebTb(p,[e*bh(a),yb(a),Z(a)],[e*5,yt(b),Z(b)],i<4?1.2:.6,R);rebTb(p,[e*5,yt(a),Z(a)],[e*bh(b),yb(b),Z(b)],.6,R);rebTb(p,[e*bh(b),yb(b),Z(b)],[e*5,yt(b),Z(b)],.6,R)}}
  for(const e of[-1,1]){rebTb(p,[e*17,4,-22],[e*17,4,22],1.4,R);rebTb(p,[e*5,106,-22],[e*5,106,22],1.4,R);rebTb(p,[e*17,4,-22],[e*5,106,22],.9,R);rebTb(p,[e*17,4,22],[e*5,106,-22],.9,R)}
  for(const s of[-1,1]){rebTb(p,[-17,4,s*22],[5,106,s*22],.9,R);rebTb(p,[17,4,s*22],[-5,106,s*22],.9,R);rebTb(p,[-5,106,s*22],[5,106,s*22],1,R);rebTb(p,[-17,4,s*22],[17,4,s*22],1,R);for(let i=1;i<=6;i++){const a=X[i],z=s*(22+a),b=bh(a);rebLn(p,[-b,yb(a),z],[b,yb(a),z],R);rebLn(p,[-5,yt(a),z],[5,yt(a),z],R);rebLn(p,[-b,yb(a),z],[5,yt(a),z],R);rebLn(p,[b,yb(a),z],[-5,yt(a),z],R)}}
  // 橋面：雙線鐵路、兩側步道；往北接到岸上的引橋
  for(let w=-300;w<=229;w++){for(let u=-4;u<=4;u++){p(u,44,w,Math.abs(u)===4?R:Math.abs(u)===1||Math.abs(u)===3?BXCO+2:BXWD+9);for(let y=45;y<=48;y++)p(u,y,w,AIR)}for(const e of[-4,4]){p(e,45,w,BXPN+1);p(e,43,w,R);if(w<-229){p(e,37,w,R);p(e,37+(rebM(w,12)<6?rebM(w,12):12-rebM(w,12)),w,R)}else if(w%4===0)p(e,42,w,R)}if(w%22===0)for(const e of[-4,4]){p(e,46,w,BXPN+1);p(e,47,w,LANTERN)}}for(let u=-4;u<=4;u++)for(const y of[45,46])p(u,y,229,y===45?BXWA+1:BXPN+1);
  for(const w of[-230,-265])for(let y=-9;y<37;y++)for(let u=-5;u<=5;u++)for(let z=-2;z<=2;z++)p(u,y,w+z,y%8===7?BXCO+1:SBRICK);
  p0.chest(-2,1,0,1,2);p0.chest(2,1,222,4,2)}
};
const REBI0=[-400,-380];
/* 會動的東西：格倫芬南的蒸汽火車（火車頭、煤水車、五節車廂、白煙）和尼斯湖的水怪 */
const rebH3=globalThis['THREE'];let rebG=null,rebV=[],rebSm=[],rebNe=null,rebFt=null,rebFs=0,rebFd=1,rebTs=-150,rebSt=0;const rebMt=new Map(),rebMat=c=>{let m=rebMt.get(c);if(!m)rebMt.set(c,m=new rebH3.MeshLambertMaterial({color:c}));return m};
function rebCar(t){const g=new rebH3.Group(),B=(w,h,d,c,x,y,z)=>boxM(w,h,d,rebMat(c),x,y,z,g);// 車頭朝 +x
  if(t==='eng'){B(10.5,.4,2.5,0x181818,0,1.35,0);B(6.4,1.7,1.7,0x141416,1.2,2.5,0);B(6.4,1.3,2,0x141416,1.2,2.5,0);B(.5,1.9,1.9,0x202024,4.6,2.5,0);B(.7,1,.7,0x101010,3.9,3.7,0);B(.8,.6,.8,0x141416,1.6,3.6,0);B(.6,.5,.6,0xc8a030,.2,3.55,0);B(2.4,2.6,2.6,0x141416,-3.6,2.8,0);B(2.8,.2,2.8,0x202024,-3.6,4.15,0);B(1.2,.8,2.64,0x5a6a78,-3.2,3.2,0);B(.2,.8,2.6,0xa01818,5.3,1.1,0);for(const z of[-1.1,1.1]){for(const x of[-2.2,-.3,1.6])B(1.7,1.7,.2,0x8a1a1a,x,.9,z);for(const x of[3.2,4.3])B(.8,.8,.2,0x8a1a1a,x,.45,z);B(4,.2,.1,0xc0c0c8,-.3,.9,z*1.12)}B(.1,.4,.4,0xfff0b0,4.9,3.6,0)}
  else if(t==='ten'){B(6.4,2.1,2.5,0x141416,0,2.2,0);B(5.6,.5,2,0x080808,0,3.4,0);for(const z of[-1.1,1.1])for(const x of[-2.2,0,2.2])B(1.1,1.1,.2,0x8a1a1a,x,.6,z)}
  else{B(18.6,2.3,2.7,0x6a1420,0,2.2,0);B(18.6,.35,2.5,0xb0aea6,0,3.5,0);for(let x=-7.8;x<=7.8;x+=2.2)B(1.4,.85,2.76,0xf8e0a0,x,2.6,0);B(18.7,.1,2.74,0xe0b840,0,1.9,0);for(const x of[-6.4,6.4])for(const z of[-1,1]){B(.9,.9,.2,0x181818,x-1,.5,z);B(.9,.9,.2,0x181818,x+1,.5,z)}}return g}
function rebOff(){if(rebG){scene.remove(rebG);rebG.traverse(o=>{if(o.geometry)o.geometry.dispose()});for(const s of rebSm)s.m.material.dispose()}rebG=null;rebV=[];rebSm=[];rebNe=null}
function rebOn(){rebG=new rebH3.Group();scene.add(rebG);const X=THX+.5,Z=rebI.Z+.5;
  for(let t=-280;t<280;t+=5){const[x,z,r]=rebTk(t+2.5);for(const s of[-.72,.72]){const m=new rebH3.Mesh(new rebH3.BoxGeometry(5.1,.14,.12),rebMat(0xa8acb4));m.position.set(X+x+Math.sin(r)*s,REBG+31.07,Z+z+Math.cos(r)*s);m.rotation.y=r;rebG.add(m)}for(const o of[-1.2,1.2]){const[a,b,q]=rebTk(t+2.5+o),m=new rebH3.Mesh(new rebH3.BoxGeometry(.3,.08,2.5),rebMat(0x4a3a2a));m.position.set(X+a,REBG+31.02,Z+b);m.rotation.y=q;rebG.add(m)}}
  rebFt=new rebH3.Group();for(const x of[-23.5,0,23.5]){const B=(w,h,d,c,X,y)=>boxM(w,h,d,rebMat(c),x+X,y,0,rebFt);B(23,2.9,2.7,0x1c2c5a,0,2.1);B(23,.3,2.4,0x8a8e96,0,3.7);B(23.1,.35,2.74,0xe8e8ee,0,.9);for(let q=-9.6;q<=9.6;q+=2.4)B(1.7,.9,2.76,0xcfe6f4,q,2.6);for(const q of[-6,6])B(1.3,2.2,2.77,0xe8e8ee,q,1.9)}for(const s of[-1,1]){boxM(.1,1,2.2,rebMat(0x182028),s*35.05,2.7,0,rebFt);boxM(.12,.5,2.3,rebMat(0xf0c020),s*35.05,1.3,0,rebFt)}rebG.add(rebFt);rebFs=300;rebFd=1;
  let o=0;for(const[k,l]of[['eng',10.9],['ten',7],['car',19.4],['car',19.4],['car',19.4],['car',19.4],['car',19.4]]){const g=rebCar(k);rebG.add(g);rebV.push({g,o:o+l/2});o+=l}
  for(let i=0;i<22;i++){const m=new rebH3.Mesh(new rebH3.BoxGeometry(1,1,1),new rebH3.MeshLambertMaterial({color:0xf4f4f6,transparent:true,opacity:0}));m.visible=false;rebG.add(m);rebSm.push({m,a:9})}
  rebNe=new rebH3.Group();const B=(w,h,d,x,y,z)=>boxM(w,h,d,rebMat(0x2e4a40),x,y,z,rebNe);[[-5,1.1],[-1.6,1.5],[2.2,1.2]].forEach(([x,h])=>{B(2.6,h,1.7,x,h/2-.3,0);B(1.7,h+.5,1.3,x,h/2-.2,0)});B(.9,3.4,.9,5,1.5,0);B(1.9,.9,1,5.6,3.3,0);boxM(.16,.2,1.04,rebMat(0xf0f0d0),6,3.5,0,rebNe);rebG.add(rebNe)}
function rebTick(dt,u,w){if(!rebG)rebOn();const X=THX+.5,Z=rebI.Z+.5;rebTs+=dt*9;if(rebTs>420){rebTs=-285}
  rebV.forEach((c,i)=>{const t=rebTs-c.o;c.g.visible=Math.abs(t)<277;if(!c.g.visible)return;const[x,z,r]=rebTk(t);c.g.position.set(X+x,REBG+31.1,Z+z);c.g.rotation.y=r});
  rebSt-=dt;const e=rebTs-1.6;if(rebSt<=0&&Math.abs(e)<276){rebSt=.28;let b=rebSm[0];for(const s of rebSm)if(s.a>b.a)b=s;const[x,z]=rebTk(e);b.a=0;b.x=X+x;b.y=REBG+35.6;b.z=Z+z;if(ac&&hash(rebTs|0,3,1)<.5){const d=Math.hypot(u-x,w-z);if(d<130)tone(90,60,.12,'triangle',.05*(1-d/130))}}
  for(const s of rebSm){s.a+=dt;const q=s.a/5;s.m.visible=q<1;if(q<1){s.m.position.set(s.x+s.a*.5,s.y+s.a*1.5,s.z+s.a*.3);s.m.scale.setScalar(.8+s.a*.9);s.m.material.opacity=.75*(1-q)}}
  rebFs+=rebFd*dt*16;if(rebFs>655)rebFd=-1;else if(rebFs<215)rebFd=1;rebFt.position.set(X+502,REBG+45.05,Z+rebFs);rebFt.rotation.y=Math.PI/2;
  const t=performance.now()/1000,a=t*.035,x=-330+240*Math.sin(a),dn=Math.cos(a)>0?1:-1,dp=Math.sin(t*.13);rebNe.position.set(X+x,REBG-3.6+Math.min(0,dp*2.2+.4)*1.6+Math.sin(t*1.4)*.12,Z+rebNs(x)+22*Math.sin(t*.05));rebNe.rotation.y=dn>0?.2:Math.PI+.2;rebNe.visible=dp>-.75}
/* 高地牛：長毛長角，摸一摸會甩頭 */
Object.assign(MOBDEF,{rebcow:{name:'高地牛',hp:20,w:.95,h:1.5,speed:1.1,body:0xb0682c,drops:[],sound:[140,110],use(mb){swing();mobSound(mb,1);mb.v.y=2.6;glowBurst(mb.p.x,mb.p.y+1.4,mb.p.z,0xffc070,6,.7);toast('高地牛甩了甩長長的瀏海，繼續吃草');return true},mk:({P2,m,mat,mats,pivot,legs,root})=>{const d=mat(0x8a4c1c),h=mat(0xe8dcc0),k=mat(0x3a2418);mats.push(d,h,k);boxM(.85,.8,1.5,m,0,.98,0,root);boxM(.92,.36,1.3,d,0,.62,0,root);boxM(.1,.7,.1,d,0,.9,-.8,root);for(const[x,z]of[[-.28,.52],[.28,.52],[-.28,-.52],[.28,-.52]]){const p=pivot(x,.55,z);boxM(.24,.55,.26,d,0,-.27,0,p);legs.push(p)}const q=pivot(0,1.3,.78);P2.head=q;boxM(.5,.5,.5,m,0,.05,.12,q);boxM(.54,.34,.2,d,0,.2,.32,q);boxM(.32,.2,.16,k,0,-.12,.42,q);for(const s of[-1,1]){boxM(.5,.09,.09,h,s*.48,.3,.08,q);boxM(.09,.34,.09,h,s*.72,.44,.08,q)}}}});
Object.assign(BCW,{rebcow:'真實比例蘇格蘭高地的山坡上'});TAPFRIEND.add('rebcow');
function rebHspawn(){const n={};for(const m of mobs)n[m.type]=(n[m.type]||0)+1;const A=Math.random()*6.283,r=16+Math.random()*22,x=Math.floor(P.p.x+Math.cos(A)*r),z=Math.floor(P.p.z+Math.sin(A)*r);if(!loadedAt(x,z))return;const c=chunks.get(K(x>>4,z>>4)),y=c.hmap[(x&15)+(z&15)*CS];if(y<REBG||Math.abs(y-P.p.y)>14||getBlock(x,y+1,z)!==AIR||getBlock(x,y,z)===WATER)return;const b=getBlock(x,y-1,z);
  if(b===GRASS){if((n.rebcow||0)<4&&Math.random()<.5)spawnMob('rebcow',x+.5,y+.05,z+.5);else if((n.sheep||0)<6)spawnMob('sheep',x+.5,y+.05,z+.5);return}if(b!==COBBLE&&b!==SBRICK||getBlock(x,y,z)!==AIR)return;if((n.villager||0)<6&&daylight>.2){const m=spawnMob('villager',x+.5,y+.05,z+.5);if(m){m.prof=PROFS[Math.random()*PROFS.length|0];m.home=[x+.5,y,z+.5]}}}
const rebI=thmAdd({k:'highland1',real:1,H:192,n:'真實比例・蘇格蘭高地',sn:'高地鐵路車票',d:'高架橋、湖中城堡和福斯橋，1 格就是 1 公尺',in:'抬頭看，蒸汽火車會從弧形的高架橋上開過',R:1000,G:REBG,sp:[-424,-300,.1,-.12],fr:[-418,-304],fb:BXCO+10,pad:5,col:rebHcol,trees:rebHtrees,tick:rebTick,clear:rebOff,spawn:rebHspawn,
 onStamp(n,N){if(n>=N)achieve('rebhigh')},
 marks:[{k:'glen',n:'格倫芬南高架橋',h:'21 個拱排成弧形，蒸汽火車會從上面開過',u:-400,w:-380,r:60,br:262,lod:2,a:[0,70],nf:1},
  {k:'monu',n:'格倫芬南紀念碑',h:'希爾湖口的石柱，頂上站著一位高地人',u:-400,w:-238,r:9,br:12,lod:2,a:[0,-14]},
  {k:'donan',n:'艾琳多南堡',h:'三座湖交會處的小島城堡，走石橋過去',u:60,w:-400,g:16,r:28,br:82,lod:2,a:[3,82]},
  {k:'stir',n:'史特靈城堡',h:'岩山上的王家城堡，金黃色的是大會堂',u:300,w:-120,g:60,r:70,br:84,lod:2,a:[0,33]},
  {k:'urq',n:'厄克特城堡與尼斯湖',h:'湖邊的城堡遺址，注意看湖面有沒有東西浮起來',u:-150,w:120,g:21,r:26,br:34,lod:2,a:[-13,0]},
  {k:'forth',n:'福斯橋',h:'三座懸臂塔的其中一座，高 110 公尺，可以走在橋面上',u:500,w:475,g:56,r:60,br:303,lod:2,a:[0,-304]}],
 zone:(u,w)=>{const t=rebHh(u,w)[1];if(t===1)return u>280&&w>200?'福斯灣':w<-300&&u>-100?'杜伊赫湖':w<0&&u<-300?'希爾湖':'尼斯湖';return u<-200&&w<-20?'格倫芬南':u>180&&w<20&&w>-260?'史特靈':u>400&&w>60?'昆斯費里':'蘇格蘭高地'},
 loot:REBLT,
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#b8cce0',0,0,120,72);g.fillStyle='#6a7a58';g.beginPath();g.moveTo(0,40);g.lineTo(26,10);g.lineTo(50,34);g.lineTo(82,6);g.lineTo(120,38);g.lineTo(120,72);g.lineTo(0,72);g.fill();R('#8a6a90',0,58,120,14);R('#d4d4d0',0,30,120,5);for(let i=0;i<8;i++){R('#d4d4d0',i*16,34,4,28);g.strokeStyle='#d4d4d0';g.lineWidth=3;g.beginPath();g.arc(i*16+10,42,7,Math.PI,0);g.stroke()}R('#181818',64,22,14,8);R('#181818',74,18,3,5);for(let i=0;i<3;i++)R('#6a1420',4+i*20,23,18,7);g.fillStyle='#fff';for(let i=0;i<4;i++){g.beginPath();g.arc(74-i*9,14-i*2,3+i,0,7);g.fill()}}});
for(const m of rebI.marks)if(REBHB[m.k])m.build=REBHB[m.k];
ACHV.push(['rebhigh','高地的風','走遍真實比例蘇格蘭高地的每一個地標']);
/* 遠景的街屋：英格蘭的三個城區另外畫上房子和斜屋頂 */
function rebFar(i0,i1){const p=[],c=[],ix=[],Q=(v,k,h)=>{const o=p.length/3;for(const q of v){p.push(...q);c.push(k[0]*h,k[1]*h,k[2]*h)}ix.push(o,o+1,o+2,o,o+2,o+3)},wn=[38,42,54],G=REBG+1;
  for(let i=i0;i<=i1;i++)for(let j=-24;j<=14;j++)for(let n=0;n<9;n++){const u=59*i+5+n*6,w=18*j+5,z=rebZn(u+3,w+6);if(!z||rebX(u,w)||rebX(u+5,w+12)||rebX(u+3,w+6)||Math.abs(u-rebRv(w))<16)continue;const P=REBP[z],N=n+i*9,k=P[hash(N,j,3)*P.length|0],H=REBG+5+((z===2?3:2)+(hash(N,j,5)*1.6|0))*3,K=fvCol(k,1),R=fvCol(z===1?(j&1?TERRA+3:TERRA+2):z===3?BXCO+2:KWARA,0),a=u+6,m=w+6.5,rh=H+(z===1?6.5:3.2),b=w+13;
    for(const[y,f,e]of[[w,.75,-.12],[b,.82,.12]]){Q([[u,G,y],[a,G,y],[a,H,y],[u,H,y]],K,f);for(let q=G+4;q<H-1;q+=3)for(const x of[u+2,u+4])Q([[x,q,y+e],[x+1,q,y+e],[x+1,q+2,y+e],[x,q+2,y+e]],wn,1)}for(const x of[u,a]){Q([[x,G,w],[x,G,b],[x,H,b],[x,H,w]],K,.68);Q([[x,H,w],[x,H,b],[x,rh,m],[x,rh,m]],K,.68)}Q([[u,H,w],[a,H,w],[a,rh,m],[u,rh,m]],R,1);Q([[u,rh,m],[a,rh,m],[a,H,b],[u,H,b]],R,.9)}
  if(ix.length)fvMk(p,c,ix)}
{const f=fvLand;fvLand=function(T,...a){rebFv=T===rebT?1:0;try{f(T,...a)}finally{rebFv=0}};
  const t=fvTick;fvTick=function(){const o=fvT;t();const T=fvT;if(T!==rebT&&T!==rebI||o===T)return;if(T===rebT)for(let i=-10;i<=9;i+=2)fvJ.push([-1,()=>rebFar(i,i+1)]);for(const m of T.marks)fvJ.push([-1,()=>{if(!m.done)thmBuild(T,m)}])}}
