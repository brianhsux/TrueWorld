'use strict';
/* 真實比例：巴黎。1 格 = 1 公尺，地面 G=20（河面低 7 公尺），全部照實際尺寸，只有地標之間的距離縮短。
   艾菲爾鐵塔 330／腳距 125；凱旋門 高 50 寬 45 深 22；聖母院 128×48、塔 69、尖塔 96；羅浮宮金字塔 底 35 高 21.6；
   耶拿橋 155×35；亞歷山大三世橋 160×40；新橋 232×22；協和廣場方尖碑 連底座 33；奧斯曼街屋 7 層約 27 公尺高。
   方向跟真的一樣：u 往東、w 往南，鐵塔在左岸，凱旋門、香榭麗舍大道、協和廣場、羅浮宮在右岸同一條軸線上，聖母院在西堤島 */
const RPG=20,RPCS=BXWD+1,rpS=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
/* ---------- 塞納河 ---------- 傳回離河堤的距離：正的在河裡，負的在岸上；rpIs=1 是西堤島的岸 */
let rpIs=0;
const rpMid=u=>-200+(u<-150?(u+150)*(u+150)*.0007:0);
function rpRiv(u,w){rpIs=0;const k=u<-150?1/Math.hypot(1,.0014*(u+150)):1,x=(w-rpMid(u))*k;if(x>130||x<-130)return 130-Math.abs(x)-52;const b=u>740?rpS(740,830,u)*(1-rpS(1110,1200,u)):0,r=Math.min(x+78+44*b,78+27*b-x);
  if(b>0&&r>0){const q=(u-965)/168;if(Math.abs(q)<1){const i=62*Math.sqrt(1-q*q*q*q)-Math.abs(x);if(-i<r){rpIs=1;return-i}}}return r}
/* ---------- 街區 ---------- 每個街廓一塊，中間是馬路；凱旋門四周有十二條放射大道 */
const RPU=[[-1300,-1240],[-1224,-1148],[-1132,-1056],[-1040,-964],[-934,-858],[-842,-766],[-750,-674],[-644,-568],[-552,-476],[-460,-384],[-354,-286],[-270,-194],[-178,-118],[-102,-8],[8,102],[118,194],[210,286],[302,378],[422,480],[496,548],[564,640],[656,732],[762,838],[854,930],[946,1022],[1038,1114],[1130,1206],[1222,1300]],
 RPW=[[-1300,-1240],[-1224,-1160],[-1144,-1080],[-1050,-986],[-970,-906],[-890,-826],[-796,-732],[-716,-652],[-622,-581],[-565,-505],[-435,-375],[-359,-290],[-100,-34],[-18,42],[58,118],[148,212],[228,292],[322,386],[402,466],[482,546],[576,640],[656,720],[736,800],[830,894],[910,974],[990,1054],[1084,1148],[1164,1228],[1240,1300]],
 RPX=[[-118,118,-122,560],[-118,118,-450,-270],[548,760,-565,-270],[760,1012,-565,-270],[294,506,-122,440],[556,684,-862,-640],[602,638,-642,-563]],// 空地：戰神廣場、投卡德侯、協和廣場與杜樂麗、羅浮宮、榮軍院前庭
 rpMap=L=>{const M=new Int8Array(2700);for(let u=-1350;u<1350;u++){let b=0,bd=1e9;L.forEach(([p,q],i)=>{const d=Math.max(p-u,u-q);if(d<bd){bd=d;b=i}});M[u+1350]=b}return M},rpMU=rpMap(RPU),rpMW=rpMap(RPW),rpOk=new Map(),RPA=[202,-470],RPDG=[30,60,120,150].map(a=>[Math.cos(a*Math.PI/180),Math.sin(a*Math.PI/180)]);
let rpDD=0,rpSS=0,rpEE=0;
function rpRaw(u,w){const U=RPU[rpMU[u+1350]],V=RPW[rpMW[w+1350]],a=u-U[0],b=U[1]-u,c=w-V[0],e=V[1]-w,x=a<b?a:b,z=c<e?c:e;let d,s,E;if(x<z){d=x;s=w;E=a<b?0:1}else{d=z;s=u;E=c<e?2:3}
  const q=(x+z-5)*.7071;if(q<d){d=q;s=Math.round((x-z)*.7071);E=4}
  const f=(k,t,n)=>{if(k<d){d=k;s=t;E=n}};
  for(const[p,q,r,t]of RPX)if(u>p-15&&u<q+15&&w>r-15&&w<t+15){const m=Math.max(p-u,u-q),n=Math.max(r-w,w-t);if(m>n)f(m-1,w,5);else f(n-1,u,6)}
  const X=u-RPA[0],Z=w-RPA[1],h=Math.hypot(X,Z);if(h<430){f(h-120,Math.round(Math.atan2(Z,X)*120),7);if(h<400)for(let i=0;i<4;i++){const[m,n]=RPDG[i],k=Math.abs(X*n-Z*m)-11,l=X*m+Z*n;f(Math.max(k,h-392),Math.round(l),8+i)}}
  const r=-rpRiv(u,w)-22;if(r<d){d=r;s=u;E=12}
  rpDD=d;rpSS=s;rpEE=E}
/* 太窄的畸零地不蓋房子，種樹 */
function rpCity(u,w){u=Math.max(-1349,Math.min(1349,u));w=Math.max(-1349,Math.min(1349,w));const i=rpMU[u+1350]*64+rpMW[w+1350];let k=rpOk.get(i);if(k==null){const[a,b]=RPU[i>>6],[c,e]=RPW[i&63];let n=0;for(let x=a+4;x<b;x+=5)for(let z=c+4;z<e;z+=5){rpRaw(x,z);if(rpDD>7)n++}k=n>9?1:0;rpOk.set(i,k)}rpRaw(u,w);return k}
/* 一棟奧斯曼街屋的一柱：一樓店面 → 三到四層石造立面和鐵欄杆陽台 → 鋅板斜屋頂和煙囪 */
const RPSH=[BXCO+7,BXCO+4,BXCO+9,BXCO+3,BXCO+12,BXCO+3],RPAW=[RWOOL+3,RWOOL,RWOOL+2,RWOOL+1,WOOL,RWOOL];
function rpHouse(u,w,d,s,E,set){const G=RPG,x=((s%18)+18)%18,L=Math.floor(s/18),h=hash(L,E*7+rpMU[u+1350],rpMW[w+1350]),h2=(h*97)%1,K=h<.55?SANDSTONE:h<.9?PALE:BXWD+1,bay=x%3===1,shop=h2<.62,q=h2*9.7|0,V=RPSH[q%6];
  if(d<0){if(d>=-1.01){if(shop&&x>0&&x<17)set(G+4,RPAW[q%6]);set(G+5,K);for(const f of[1,3]){set(G+9+(f-1)*4,K);set(G+10+(f-1)*4,BXPN+1)}set(G+22,K)}return}
  if(d>=13){// 天井
    return}
  const wall=d<1,back=d>=12,top=G+27+(h2>.8?-4:0),cut=top-G-27;
  set(G,wall||back?K:BXWD+9);
  if(wall){for(let y=1;y<=4;y++){let b=K;if(shop){b=x===0||x===17?K:y===4||x%6===0||y===1&&x!==4&&x!==13?V:(x===4||x===13)&&y<4?AIR:GLASS}else if(x>=8&&x<=9)b=y<4?BXWD+8+(q&1)*0:K;else if(bay)b=y===1?K:y<4?GLASS:K;else if(y&1)b=K;set(G+y,b)}
    set(G+5,RPCS);for(let y=6;y<=21+cut;y++){const f=(y-6)&3,n=y-6>>2;let b=K;if(bay&&f<3)b=f===0&&n!==1&&n!==3?BXPN+1:AIR;else if(x===0)b=K===PALE?SANDSTONE:PALE;else if(f===3&&(bay||n===3))b=RPCS;set(G+y,b)}
    set(G+22+cut,K);if(x%6===4){set(G+23+cut,BXCO+2);set(G+24+cut,GLASS);set(G+25+cut,GLASS);set(G+26+cut,BXCO+2)}else if(x%6===3||x%6===5)for(let y=23;y<=25;y++)set(G+y+cut,PALE);else set(G+23+cut,BXPN+1);return}
  for(let y=1;y<=4;y++)set(G+y,back?((s+30)%5===2&&y===2?GLASS:K):x===0?K:!shop?STONE:d>=9&&d<10&&x>2&&x<15&&x!==8?(y===1?BXWD+9:AIR):d>=11&&x%4?(y<4?BOOKSH:AIR):x===1&&y<3&&d>3&&d<9?BARREL:AIR);
  set(G+5,shop&&x%5===2&&(d|0)%4===2&&!back?GLOW:K);
  const win=bay&&d<2;for(let y=6;y<=22+cut;y++){const f=(y-6)&3;set(G+y,back?((s+30)%3===1&&f<2?GLASS:K):win&&f<3&&y<22?GLASS:bay&&d<3&&f<3?(hash(s,y>>2,E+L)<.2?LITW:hash(s,y>>2,E)<.6?WOOL:BXCO+3):STONE)}
  const e=Math.min(d-1,12.5-d),H=e<1?26:e<3?27:28;for(let y=23;y<=H;y++)set(G+y+cut,BXCO+2);if(e<1&&x%6===4&&d<2){set(G+24+cut,WOOL);set(G+25+cut,WOOL)}
  if(x===0&&d>=4&&d<9){for(let y=H+1;y<=31;y++)set(G+y+cut,BRICK);set(G+32+cut,(d|0)&1?TERRA:AIR)}}
/* ---------- 一柱地面 ---------- */
const rpIn=(r,u,w)=>u>=r[0]&&u<=r[1]&&w>=r[2]&&w<=r[3];
function rpCol(u,w,set){const G=RPG,r=rpRiv(u,w),is=rpIs;set(0,BEDROCK);
  if(r>=0){const lo=is?0:r<12?1:0;const m=rpM(u-40,130);if(r<1){for(let y=1;y<G;y++)set(y,y>G-6&&y%2?SANDSTONE:PALE);set(G,RPCS);if(is||m<11||m>13)set(G+1,BXWA+3);return}
    if(lo){for(let y=1;y<G-6;y++)set(y,y>G-10?PALE:STONE);set(G-6,r>=11?PALE:COBBLE);if(r<4&&m<13){for(let k=0;k<m>>1&&k<6;k++)set(G-5+k,PALE);if(m&1&&m<12)set(G-5+(m>>1),BXSL+2)}return}
    for(let y=1;y<G-12;y++)set(y,y>G-14?SAND:STONE);for(let y=G-12;y<=G-7;y++)set(y,WATER);return}
  for(let y=1;y<G;y++)set(y,y>G-3?DIRT:STONE);
  if(is){// 西堤島：教堂廣場鋪石板，東邊和岸邊是小公園
    set(G,u>850&&u<1034&&w>-248&&w<-168?((u+w)&7&&(u-w)&7?PALE:BXCO+1):r>-8?BXCO+1:GRASS);return}
  const ok=rpCity(u,w),d=rpDD,s=rpSS,E=rpEE;
  if(ok&&d>=-1.01){if(d<0)set(G,BXCO+1);else if(d>=13)set(G,hash(u,3,w)<.12?MOSSY:COBBLE);rpHouse(u,w,d,s,E,set);return}
  if(w>-302&&w<-279&&r>-22&&u<1010){set(G,r>-6||r<-18?BXCO+1:r>-13&&r<=-12&&(u&7)<3?ROADL+1:ROAD);return}if(rpIn(RPX[4],u,w)&&w<-98){set(G,r>-6||r<-18?BXCO+1:r>-13&&r<=-12&&(u&7)<3?ROADL+1:ROAD);return}
  // 戰神廣場
  if(rpIn(RPX[0],u,w)){const a=Math.abs(u);if(w<-96){set(G,a<18||w>-118&&w<-104?ROAD:BXCO+1);return}if(w>=552){set(G,ROAD);return}const cr=(w+4000)%130;set(G,a<30&&w>72&&cr>14?(a<28?GRASS:BXCO+1):a>64&&a<98&&cr>10?GRASS:a>=112?BXCO+1:SAND);return}
  if(rpIn(RPX[1],u,w)){const a=Math.abs(u);set(G,w>-300&&w<-280?ROAD:a<20?PALE:a>104?BXCO+1:(a+w*0)%26<4||((w+900)%34)<4?SAND:GRASS);return}
  if(rpIn(RPX[2],u,w)){const z=w+470,a=Math.abs(z);if(u<684){const c=Math.hypot(u-620,z);set(G,a<14&&c>44||Math.abs(u-620)<12&&c>44?ROAD:c<44&&c>41?RPCS:rpM(u-620,12)===0||rpM(z,12)===0?BXCO+1:PALE);return}
    set(G,a<14?SANDSTONE:a>78?GRASS:Math.hypot(u-722,z)<22?SANDSTONE:((u%22)<4||a%20<4)?SANDSTONE:GRASS);return}
  if(rpIn(RPX[3],u,w)){set(G,((u&7)===0||(w&7)===0)?BXCO+1:PALE);return}
  if(rpIn(RPX[4],u,w)){const a=Math.abs(u-400);set(G,w>222?(a>99?BXCO+1:w<236?ROAD:PALE):a<11?ROAD:a<16?BXCO+1:a>20&&a<82&&rpM(w,74)>8?GRASS:a>92?BXCO+1:SANDSTONE);return}
  if(rpIn(RPX[5],u,w)){set(G,w>-676&&w<-652?(Math.abs(u-620)<6||w<-672?PALE:ROAD):rpM(u-620,9)===0||rpM(w,9)===0?BXCO+1:PALE);return}if(rpIn(RPX[6],u,w)){const a=Math.abs(u-620);set(G,a>11?BXCO+1:a===0&&(w&7)<4?ROADL:ROAD);return}
  const h=Math.hypot(u-RPA[0],w-RPA[1]);
  if(h<120){const t=Math.atan2(w-RPA[1],u-RPA[0])/Math.PI*6;set(G,h<48?(h>46?RPCS:Math.abs(t-Math.round(t))<.08||(h|0)%12===0?BXCO+1:PALE):h>108?BXCO+1:Math.abs(t-Math.round(t)-.5)<.03||Math.abs(t-Math.round(t)+.5)<.03?COBBLE:ROAD);return}
  if(Math.abs(w+470)<=35){const a=Math.abs(w+470);set(G,a>16?((u%6===0||w%6===0)?PALE:BXCO+1):a===16?RPCS:a===0||a===8&&u%8<3?ROADL+1:ROAD);return}
  if(!ok&&d>0){set(G,GRASS);return}
  if(r>-22){set(G,r>-7||r<-19?BXCO+1:r>-14&&r<=-13&&(u&7)<3?ROADL+1:ROAD);return}
  const f=-d;if(f<=3.01){set(G,f>2.4?PALE:BXCO+1);return}
  const U=rpMU[u+1350],V=rpMW[w+1350],iu=u>RPU[U][0]&&u<RPU[U][1],iw=w>RPW[V][0]&&w<RPW[V][1];let b=ROAD;
  if(iu!==iw){const P=iu?RPW[V]:RPU[U],v=iu?w:u,L=iu?RPW:RPU,j=v<P[0]?(iu?V:U)-1:(iu?V:U)+1,O=L[j],c=O?(v<P[0]?P[0]+O[1]:P[1]+O[0])/2:v+9;if(Math.abs(v-c)<.6&&((iu?u:w)&7)<4)b=iu?ROADL+1:ROADL;const e=iu?Math.min(u-RPU[U][0],RPU[U][1]-u):Math.min(w-RPW[V][0],RPW[V][1]-w);if(e<4)b=((v&1)?ROAD:PALE)}set(G,b)}
/* ---------- 行道樹和路燈 ---------- */
function rpTree(u,w,put,h=5,y=RPG){for(let i=1;i<=h;i++)put(u,y+i,w,LOG,1);for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++)for(let b=0;b<=5;b++){const q=a*a+c*c+(b-2.4)*(b-2.4)*1.3;if(q<9.5&&!(q>7&&hash(u+a,b,w+c)<.35))put(u+a,y+h-1+b,w+c,LEAVES)}}
function rpLamp(u,w,put,y=RPG){for(let i=1;i<=3;i++)put(u,y+i,w,LPOST,1);put(u,y+4,w,LHEAD,1)}
const rpM=(a,n)=>((a%n)+n)%n;
/* 莫里斯海報柱和書報亭 */
function rpMorris(u,w,put){for(let y=1;y<=5;y++)for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++)if(y<5||!a||!c)put(u+a,RPG+y,w+c,y===1||y>=4?BXCO+7:a&&c?BXCO+7:[BXCO+6,BXCO+4,BXCO+8,BXCO][(u+w*3+a*2+c+400)&3],1);put(u,RPG+6,w,COPG,1)}
function rpKiosk(u,w,put){for(let a=-2;a<=2;a++)for(let c=-1;c<=1;c++){const e=Math.abs(a)===2||c===1;for(let y=1;y<=3;y++)if(e||y===1)put(u+a,RPG+y,w+c,y===2&&a&1?BOOKSH:y===1&&!e?BXWD+9:BXCO+7,1);put(u+a,RPG+4,w+c,BXCO+7,1)}put(u,RPG+5,w,COPG,1)}
function rpTrees(u,w,put){
  if(rpIn(RPX[0],u,w)){const a=Math.abs(u);if(w>74&&w<550&&(a===38||a===46||a===56||a===101||a===108)){const m=rpM(w,9);if(m===0)rpTree(u,w,put,5);else if(m===4&&a===38&&rpM(w,27)===4)rpLamp(u,w,put)}else if(w>74&&w<550&&(a===34)&&rpM(w,27)===13){put(u,RPG+1,w,SLAB_P);put(u,RPG+1,w+1,SLAB_P)}else if(w<74&&w>-90&&a>80&&a<98&&hash(u,7,w)<.012)rpTree(u,w,put,4+(hash(u,8,w)*4|0));return}
  if(rpIn(RPX[1],u,w)){const a=Math.abs(u);if((a===30||a===56||a===82||a===98)&&rpM(w,10)===0&&w<-306&&!(w<-376&&a<84))rpTree(u,w,put);return}
  if(rpIn(RPX[2],u,w)){const a=Math.abs(w+470);if(u>690&&u<756&&a>28&&a<92&&rpM(u,11)===7&&a%10===0)rpTree(u,w,put,4);else if(u<684&&u>556&&(a===17)&&rpM(u,16)===4&&Math.abs(u-620)>44)rpLamp(u,w,put);return}
  if(rpIn(RPX[3],u,w)||rpIn(RPX[5],u,w))return;if(rpIn(RPX[6],u,w)){if(Math.abs(u-620)===13&&rpM(w,18)===4)rpLamp(u,w,put);return}
  if(rpIn(RPX[4],u,w)){const a=Math.abs(u-400);if(w>-92&&w<220&&(a===62||a===70||a===78||a===89)&&rpM(w,9)===0)rpTree(u,w,put);else if(a===14&&rpM(w,24)===0&&w>-92&&w<220)rpLamp(u,w,put);return}
  const a=Math.abs(w+470);if(a<=35){if(Math.hypot(u-RPA[0],w+470)<122)return;if((a===20||a===28)&&rpM(u,9)===0)rpTree(u,w,put,5);else if(a===18&&rpM(u,18)===4)rpLamp(u,w,put);else if(a===24&&Math.abs(u-333)>16){const q=rpM(u,72);if(q===23)rpMorris(u,w,put);else if(q===59)rpKiosk(u,w,put)}return}
  if(rpM(u,9)&&rpM(w,9)&&rpM(u,9)!==4&&rpM(w,9)!==4)return;const m=rpM(u,9);
  if(m===0||m===4){const r=rpRiv(u,w),i=rpIs;if(r>=0){if(!i&&r>=6&&r<7&&rpM(u,18)===9&&hash(u,5,3)<.7)rpTree(u,w,put,4,RPG-6);return}if(i){const x=u-965;if(Math.abs(w+200)>52&&r<-4&&r>=-5&&m===0)rpTree(u,w,put,4);else if((u<846&&u>826||u>1040)&&rpM(w,9)===0&&m===0&&r<-6)rpTree(u,w,put,5);return}if(r<=-3&&r>-4){if(m===0)rpTree(u,w,put,5);else if(rpM(u,18)===4)rpLamp(u,w,put);return}if(r>-22)return}
  if(Math.hypot(u-RPA[0],w-RPA[1])<112)return;
  const ok=rpCity(u,w),d=rpDD;if(d>0){if(!ok&&d>3&&m===0&&rpM(w,9)===0)rpTree(u,w,put,5);else if(ok&&d>17&&m===0&&rpM(w,9)===0&&hash(u,9,w)<.4)rpTree(u,w,put,5);return}
  // 大馬路（寬 30）兩側種樹，小路只有路燈
  const U=RPU[rpMU[u+1350]],V=RPW[rpMW[w+1350]],iu=u>U[0]+5&&u<U[1]-5,iw=w>V[0]+5&&w<V[1]-5;if(iu===iw)return;const f=iu?Math.max(V[0]-w,w-V[1]):Math.max(U[0]-u,u-U[1]),t=iu?u:w,wide=iu?rpWide(w,RPW,rpMW):rpWide(u,RPU,rpMU);if(Math.abs(d+f)>.5)return;if(wide&&f===5&&rpM(t,9)===0)rpTree(u,w,put,5);else if(f===2&&rpM(t,27)===4)rpLamp(u,w,put)}
const rpWide=(v,L,M)=>{const i=M[v+1350],P=L[i],O=v<P[0]?L[i-1]:L[i+1];return O&&(v<P[0]?P[0]-O[1]:O[0]-P[1])>=26};
/* ---------- 共用工具 ---------- */
const rpLn=(p,a,b,k,t=0)=>{const n=Math.ceil(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]),Math.abs(b[2]-a[2])))||1;for(let i=0;i<=n;i++){const q=i/n,u=Math.round(a[0]+(b[0]-a[0])*q),y=Math.round(a[1]+(b[1]-a[1])*q),w=Math.round(a[2]+(b[2]-a[2])*q);p(u,y,w,k);if(t){const s=u>0?-1:1,z=w>0?-1:1;p(u+s,y,w,k);p(u,y,w+z,k);p(u+s,y,w+z,k)}}};
/* 尖拱（m=1）或圓拱的開口：x 離中線、半寬 r、起拱高 h */
const rpAr=(x,y,r,h,m)=>{x=Math.abs(x);if(x>r)return false;if(y<=h)return true;y-=h;return m?Math.hypot(x+r*.7,y)<=r*1.7+.2:x*x+y*y<=r*r+.5};
/* 石造拱橋：沿 w 方向，L 半長、W 半寬、n 拱數、r 橋墩寬 */
function rpBridge(p,L,W,n,r,K,rail){const S=(2*L-12)/n;for(let t=-L-2;t<=L+2;t++){const a=Math.abs(t),q=((t+L-6)%S+S)%S-S/2,c=Math.abs(q)/(S/2-r/2),op=a<L-6&&c<1?-2-Math.round((1-Math.sqrt(1-c*c))*5):1;for(let u=-W;u<=W;u++){const e=Math.abs(u)===W;if(a<=L){for(let y=-13;y<0;y++)if(y>op||op===1)p(u,y,t,e&&y===op+1?RPCS:K);else if(y>=-6&&a>L-12)p(u,y,t,AIR)}
      p(u,0,t,e?RPCS:Math.abs(u)>W-4?BXCO+1:u===0&&(t&7)<4?ROADL:ROAD);p(u,1,t,e&&a<=L?rail:AIR)}
    if(op===1&&a<L-6)for(const s of[-1,1])for(let y=-13;y<=-3;y++){p(s*(W+1),y,t,K);if(Math.abs(q)>S/2-r/4)p(s*(W+2),y,t,K)}}
  for(let t=-L+4;t<=L-4;t+=16)for(const s of[-1,1]){for(let y=1;y<4;y++)p(s*(W-1),y,t,LPOST);p(s*(W-1),4,t,LHEAD)}}
/* 站著的石像、騎馬像 */
const rpStat=(p,u,y,w,k)=>{p.box(u,y,w,u,y+2,w,k);p(u,y+1,w+1,k);p(u,y+1,w-1,k)};
const rpHorse=(p,u,y,w,k,f=1)=>{p.box(u-2,y+2,w,u+2,y+3,w+1,k);for(const a of[-2,2])for(const b of[0,1])p.box(u+a,y,w+b,u+a,y+1,w+b,k);p.box(u+f*3,y+3,w,u+f*3,y+5,w+1,k);p.box(u+f*4,y+5,w,u+f*4,y+5,w+1,k);p(u-f*3,y+2,w,k)};
/* ---------- 艾菲爾鐵塔 ---------- 四隻腳往內收，每隻腳是四根弦桿加交叉斜撐，第二層以上慢慢合成一根 */
const rpHalf=y=>y<57?62.5-(62.5-35)*Math.pow(y/57,.86):y<115?35-(35-19)*Math.pow((y-57)/58,.85):y<276?19-(19-5)*Math.pow((y-115)/161,.62):5,
 rpLeg=y=>y<57?25-10*y/57:y<115?15-5*(y-57)/58:rpHalf(y)-9*Math.max(0,1-(y-115)/68);
const RPB={
 eiffel(p){const F=EIFF,B=BXCO+12,LV=[0,14,28,41,53,57,69,81,92,103,115,127,138,149,160,171,182,192,202,212,221,230,239,247,255,262,269,276];
  p.box(-3,0,-3,3,0,3,BXCO+2);
  for(let q=0;q<LV.length-1;q++){const y0=LV[q],y1=LV[q+1],o0=rpHalf(y0),o1=rpHalf(y1),i0=Math.max(0,o0-rpLeg(y0)),i1=Math.max(0,o1-rpLeg(y1)),one=y0>=182,th=y0<221?1:0;
   for(const s of one?[1]:[-1,1])for(const t of one?[1]:[-1,1]){const A=one?[-o0,o0]:[i0*s,o0*s],C=one?[-o1,o1]:[i1*s,o1*s],D=one?[-o0,o0]:[i0*t,o0*t],E=one?[-o1,o1]:[i1*t,o1*t];
    for(const a of[0,1])for(const b of[0,1])rpLn(p,[A[a],y0,D[b]],[C[a],y1,E[b]],B,th);
    const mid=(y0+y1)/2,md=(P,Q,a)=>(P[a]+Q[a])/2;
    for(const a of[0,1]){// 每一面：兩條斜撐、上緣橫樑、中間細橫桿
     const f=[[[A[a],y0,D[0]],[C[a],y1,E[1]]],[[A[a],y0,D[1]],[C[a],y1,E[0]]],[[A[0],y0,D[a]],[C[1],y1,E[a]]],[[A[1],y0,D[a]],[C[0],y1,E[a]]]];for(const[g,h]of f)rpLn(p,g,h,F,0);
     if(y0<115)for(const[g,h]of f)rpLn(p,[g[0],g[1]+1,g[2]],[h[0],h[1]+1,h[2]],F,0);
     rpLn(p,[C[a],y1,E[0]],[C[a],y1,E[1]],B);rpLn(p,[C[0],y1,E[a]],[C[1],y1,E[a]],B);rpLn(p,[md(A,C,a),mid,md(D,E,0)],[md(A,C,a),mid,md(D,E,1)],F);rpLn(p,[md(A,C,0),mid,md(D,E,a)],[md(A,C,1),mid,md(D,E,a)],F);
     if(y1<116&&y1!==57)for(let k=C[0]<C[1]?C[0]:C[1],e=Math.max(C[0],C[1]);k<=e;k++)p(k,y1-1,E[a],F);if(y1<116&&y1!==57)for(let k=Math.min(E[0],E[1]),e=Math.max(E[0],E[1]);k<=e;k++)p(C[a],y1-1,k,F)}}}
  // 四腳之間的大拱：直徑 74，內外兩圈實心、中間格架，上面接到平台
  for(let a=0;a<=360;a++){const t=a/360*Math.PI;for(const[r,k]of[[37,B],[38,F],[39,F],[40,F],[41,B]]){const u=Math.round(Math.cos(t)*r),y=Math.round(Math.sin(t)*(r-1.5))+9;if(y>50||Math.abs(u)>rpHalf(y)-rpLeg(y)+2)continue;if(k===F&&r===39&&a%8>4)continue;const o=Math.round(rpHalf(y));for(const s of[-1,1])for(const z of[0,1]){p(u,y,s*(o-z),k);p(s*(o-z),y,u,k)}}}
  for(let u=-34;u<=34;u++)for(let y=30;y<=49;y++){const o=Math.round(rpHalf(y)),q=Math.hypot(u,(y-9)*1.04);if(q>42&&Math.abs(u)<rpHalf(y)-rpLeg(y)+1&&(u%5===0||y%6===0))for(const s of[-o,o]){p(u,y,s,F);p(s,y,u,F)}}
  // 第一層的桁架和拱廊
  const ring=(y,o,k)=>{for(let u=-o;u<=o;u++)for(const s of[-o,o]){const b=typeof k==='function'?k(u):k;if(b){p(u,y,s,b);p(s,y,u,b)}}};
  for(let y=48;y<=57;y++)ring(y,37,u=>y===48||y===53||y===57?B:y<53?(rpM(u+y,5)===0||rpM(u-y,5)===0?B:F):y===55?(rpM(u,7)<5?BXCO+6:B):B);
  const deck=(y,o,i,h,step)=>{for(let u=-o;u<=o;u++)for(let w=-o;w<=o;w++){const m=Math.max(Math.abs(u),Math.abs(w));if(m<i)continue;p(u,y,w,m===o?B:BXWD+9);if(m===o){const c=Math.abs(u)===o?w:u,k=rpM(c,step);p(u,y+1,w,BXPN+1);for(let e=2;e<h;e++)p(u,y+e,w,k===0||e===h-1&&(k===1||k===step-1)?B:AIR);p(u,y+h,w,B)}else if(m>o-4){p(u,y+h,w,F);if(m===o-1||m===o-2)for(let e=1;e<h;e++)p(u,y+e,w,AIR)}}};
  deck(57,37,15,5,4);for(let k=-15;k<=15;k++)for(const s of[-15,15]){p(k,57,s,B);p(s,57,k,B);p(k,58,s,BXPN+1);p(s,58,k,BXPN+1);for(const z of[-14,14]){p(k*14/15|0,57,z,GLASS);p(z,57,k*14/15|0,GLASS)}}
  for(const[u,w,a,b]of[[-25,0,5,11],[25,0,5,11],[0,25,11,5]]){p.room(u-a,58,w-b,u+a,62,w+b,(x,y)=>y===62?BXCO+4:y===58?BXCO+12:GLASS);p.box(u-a,62,w-b,u+a,62,w+b,BXCO+12);const n=a<b;for(const s of[-1,1]){if(n)p.box(u+s*a,58,w-1,u+s*a,60,w+1,AIR);else p.box(u-1,58,w+s*b,u+1,60,w+s*b,AIR)}for(let k=-3;k<=3;k+=3){p(n?u:u+k*2,62,n?w+k*2:w,GLOW);p(n?u-2:u+k*2,58,n?w+k*2:w-2,DTAB);}}
  // 第二層：兩層觀景台
  for(let y=109;y<=114;y++)ring(y,20,u=>y===109||y===114?B:rpM(u+y,4)===0||rpM(u-y,4)===0?B:F);deck(115,22,0,4,4);for(let u=-17;u<=17;u++)for(let w=-17;w<=17;w++){const m=Math.max(Math.abs(u),Math.abs(w));if(m>8)p(u,119,w,m===17?B:BXWD+9);if(m===17||m===9)p(u,120,w,BXPN+1)}
  for(const s of[-1,1]){p.room(s*13-3,116,-7,s*13+3,119,7,(x,y)=>y===119?BXCO+12:GLASS);p.box(s*13-3,119,-7,s*13+3,119,7,BXWD+9);p.box(s*10,116,-1,s*10,118,1,AIR);p(s*13,118,0,LANTERN)}
  p.lad(-7,116,119,9,2);p.box(-7,116,10,-7,119,10,B);p.box(-7,120,9,-7,121,9,AIR);
  // 塔頂：觀景台、艾菲爾的小客廳、天線
  for(let y=270;y<=275;y++)ring(y,5+(y-270>>1),B);deck(276,8,0,4,4);p.box(-7,280,-7,7,280,7,B);p.room(-4,277,-4,4,279,4,(u,y,w)=>y===278?GLASS:B);p.box(-1,277,4,1,279,4,AIR);p(3,277,-3,DTAB);p(3,277,3,BOOKSH);p(-3,277,3,BOOKSH);p.box(-5,281,-5,5,281,5,B);for(let k=-5;k<=5;k++)for(const s of[-5,5]){p(k,282,s,BXPN+1);p(s,282,k,BXPN+1)}
  for(let y=281;y<=300;y++){const o=y<288?3:y<294?2:1;for(const s of[-o,o])for(const t of[-o,o])p(s,y,t,B);if(y%4===0)p.box(-o,y,-o,o,y,o,F);else for(const s of[-o,o]){p((y%4)-1,y,s,F);p(s,y,(y%4)-1,F)}}
  gtBall(p,0,302,0,2.4,(a,b,c)=>BXCO+1);p.box(0,304,0,0,329,0,IRONBLK);for(let y=306;y<322;y+=3)for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])p(a,y,b,BXPN+1);p(0,330,0,GLOW);
  // 中央升降光柱：地面、第一層、第二層、塔頂都能進出
  p.box(0,1,0,0,277,0,GLIFT);p.box(-16,57,-1,16,57,1,BXWD+9);p(0,57,0,GLIFT);p.box(-16,58,-1,16,58,1,AIR);p(0,58,0,GLIFT);for(let u=-15;u<=15;u++)for(const w of[-2,2]){p(u,57,w,B);p(u,58,w,BXPN+1)}p(0,115,0,GLIFT);p(0,276,0,GLIFT);
  for(let q=1;q<LV.length-1;q++){const y=LV[q],o=rpHalf(y),i=Math.max(0,o-rpLeg(y));if(y>=182){for(const s of[-1,1]){p(s*(o-1),y+1,0,LANTERN);p(0,y+1,s*(o-1),LANTERN)}}else for(const s of[-1,1])for(const t of[-1,1])for(const[a,b]of[[(i+o)/2,o-1],[o-1,(i+o)/2],[(i+o)/2,i+1],[i+1,(i+o)/2]])p(s*a,y+1,t*b,LANTERN)}
  // 四座石墩
  for(const s of[-1,1])for(const t of[-1,1]){const U=s*50,W=t*50;p.box(U-14,0,W-14,U+14,0,W+14,BXCO+1);for(const a of[-12.5,12.5])for(const b of[-12.5,12.5]){const x=Math.round(U+a),z=Math.round(W+b);for(let y=1;y<=4;y++){const e=y<3?3:2;for(let i=-e;i<=e;i++)for(let j=-e;j<=e;j++)if(Math.max(Math.abs(i),Math.abs(j))===e||y===2||y===4)p(x+i,y,z+j,y===2?RPCS:SANDSTONE)}}}
  for(const[u,w]of[[-26,30],[26,30],[-26,-30],[26,-30]]){p.box(u,1,w,u,3,w,LPOST);p(u,4,w,LHEAD)}
  p.chest(3,277,-1,5,2);p.chest(-22,58,-9,5,1);p.chest(13,116,4,4,1)},
/* ---------- 凱旋門 ---------- 高 50、寬 45、深 22，大拱 29.2×14.6、側拱 18.7×8.4；寬邊朝東西，正對香榭麗舍大道 */
 arc(P){const p=(x,y,z,k,m)=>P(z,y,x,k,m),box=(a,b,c,d,e,f,k)=>P.box(c,b,a,f,e,d,k),K=SANDSTONE,D=PALE,C=RPCS,A1=(x,y)=>rpAr(x,y,7.3,22),A2=(z,y)=>rpAr(z,y,4.2,14.5);
  for(let y=0;y<=49;y++)for(let x=-24;x<=24;x++)for(let z=-13;z<=13;z++){const a=Math.abs(x),b=Math.abs(z),j=y===1||y===2||y===20||y===37||y===38||y===46?1:0,e=y===38||y===46?2:j;if(a>22+e||b>11+e)continue;const o=a>=22||b>=11;let k=K;
    if(y>0&&A1(x,y)||y>0&&A2(z,y)&&a>7)k=AIR;else if(y===20||y===38||y===46)k=D;else if(y>=33&&y<=36&&o)k=y===33||y===36?D:(x*3+z*5+y)%3?D:C;else if(o&&y>=40&&y<=44){const c=b>=11?x:z,q=rpM(c+(b>=11?22:10),6);k=q>=2&&q<=4&&y>40&&y<44?(q===3&&y===42?C:D):K}else if(o&&(y%4===0))k=K;
    if(k===K&&o&&y>2&&y<20&&(a===22&&b>9||b===11&&a>20))k=D;
    if(y>=39&&y<=45&&a<=19&&b<=8)k=y===39?BXCO+1:AIR;p(x,y,z,k)}
  // 拱圈的線腳、拱肩的勝利女神
  for(const t of[-12,12])for(let x=-9;x<=9;x++)for(let y=20;y<=31;y++){const q=Math.hypot(x,y-22);if(y>=21&&q>7.6&&q<9)p(x,y,t,D);else if(y>25&&q>=9.6&&Math.abs(x)>4&&Math.abs(x)<9&&(Math.abs(x)+y)%3)p(x,y,t,C)}
  for(const s of[-23,23])for(let z=-6;z<=6;z++)for(let y=13;y<=20;y++){const q=Math.hypot(z,y-14.5);if(q>4.6&&q<6)p(s,y,z,D)}
  // 四組巨大的群雕：底座、層疊的人物、張開的翅膀
  for(const s of[-1,1])for(const t of[-1,1]){const X=s*14.5|0,Z=t*12;box(X-5,1,Math.min(Z,Z+t*2),X+5,5,Math.max(Z,Z+t*2),D);box(X-5,6,Math.min(Z,Z+t*2),X+5,6,Math.max(Z,Z+t*2),C);
    for(let i=0;i<9;i++){const u=X-4+i,h=[9,11,10,13,14,12,11,12,9][i]+(t>0?0:i%2);for(let y=7;y<=h;y++){p(u,y,Z,D);if(y<h-1&&(i%3!==2||y<9))p(u,y,Z+t,i%3===1&&y>h-4?K:D)};p(u,h,Z+t,PALE)}
    for(let i=0;i<=4;i++){p(X-i,15+(i>>1)+(i>2?-2:0),Z,D);p(X+i,15+(i>1?1:0),Z,D);p(X,14+i,Z,D)}p(X,19,Z,PALE);
    for(let a=-4;a<=4;a++)for(let y=24;y<=30;y++){const f=Math.abs(a)===4||y===24||y===30;p(X+a,y,Z,f?D:(a+20+(y&1))%3===0||y===29?C:K)}}
  // 屋頂：女兒牆和望遠平台
  for(let x=-22;x<=22;x++)for(const z of[-11,11]){p(x,50,z,rpM(x,3)===0?K:BXPN+1)}for(let z=-11;z<=11;z++)for(const x of[-22,22])p(x,50,z,rpM(z,3)===0?K:BXPN+1);
  // 大拱內側刻著戰役名稱的格子、拱頂玫瑰花格
  for(const s of[-1,1])for(const t of[-1,1])for(let z=6;z<=10;z++)for(let y=9;y<=18;y++)if(y%2)p(s*8,y,t*z,C);
  for(let z=-9;z<=9;z++)for(let x=-7;x<=7;x++){const y=22+Math.floor(Math.sqrt(Math.max(0,54.5-x*x)))+1;if(rpM(z,3)===0&&x%2===0)p(x,y,z,C)}
  // 北側門柱裡的升降光柱：地面 → 展覽室 → 屋頂
  box(-15,1,0,-15,49,0,GLIFT);box(-14,1,0,-8,2,0,AIR);box(-14,40,0,-14,41,0,AIR);for(const z of[-6,6])for(const x of[-16,-8,0,8,16])box(x,40,z,x,45,z,D);box(-16,45,-1,-14,45,1,K);p(-15,45,0,GLIFT);p(17,40,0,CHEST);P.chest(0,40,17,0,1);for(let x=-12;x<=16;x+=7)for(const z of[-3,3])p(x,46,z,SEALAN);for(const x of[-13,13])for(const z of[-3,3])p(x,40,z,BXCO+4);
  // 無名戰士墓和長明火
  box(-3,0,2,3,0,9,BXCO+3);box(-1,0,4,1,0,8,BXCO+1);p(0,1,3,CAMPFIRE);for(const x of[-4,4])for(const z of[2,5,8])p(x,1,z,CHAIN)},
/* ---------- 協和廣場 ---------- 方尖碑 23 公尺加底座共 33，兩座噴泉 */
 conc(p){p.disc(0,0,0,13,(a,c)=>Math.hypot(a,c)>12?RPCS:PALE);p.box(-5,1,-5,5,1,5,PALE);p.box(-4,2,-4,4,2,4,PALE);p.box(-3,3,-3,3,3,3,RPCS);p.box(-2,4,-2,2,8,2,ROSES);p.box(-3,9,-3,3,9,3,PALE);
  for(let y=10;y<=29;y++){const o=1;for(let a=-o;a<=o;a++)for(let b=-o;b<=o;b++)p(a,y,b,Math.max(Math.abs(a),Math.abs(b))===1&&(a===0||b===0)&&y%2?RPCS:SANDSTONE)}for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)p(a,30,b,GOLDL);p(0,31,0,GOLDL);p(0,32,0,GOLDL);
  for(let k=0;k<20;k++){const t=k*Math.PI/10;p(Math.cos(t)*12,1,Math.sin(t)*12,k%2?BXPN+1:BXWA+3)}for(const t of[[12,0],[-12,0],[0,12],[0,-12]])p(t[0],1,t[1],AIR);
  for(const s of[-1,1]){const W=s*55;p.disc(0,0,W,9,(a,c)=>Math.hypot(a,c)>8?PALE:WATER);p.disc(0,-1,W,9,PALE);p.disc(0,1,W,9,(a,c)=>PALE,8);p.cone(0,0,W,2.4,2,COPG);p.box(0,1,W,0,9,W,COPG);p.disc(0,4,W,4,(a,c)=>Math.hypot(a,c)>3?COPG:WATER);p.disc(0,3,W,3,COPG);p.disc(0,8,W,2,(a,c)=>Math.hypot(a,c)>1?GOLDL:WATER);p.disc(0,7,W,1,COPG);p(0,10,W,GOLDL);for(let k=0;k<8;k++){const t=k*Math.PI/4+.4;p(Math.cos(t)*5.5,1,W+Math.sin(t)*5.5,COPG);p(Math.cos(t)*5.5,2,W+Math.sin(t)*5.5,GOLDL);p(Math.cos(t)*4,3,W+Math.sin(t)*4,WATER)}}
  p.chest(0,2,-5,4,1)}};
/* ---------- 羅浮宮 ---------- 金字塔底 35、高 21.6；拿破崙庭院三面宮殿：東邊鐘樓館，南北兩翼 */
const rpPal=(q,L,H,o)=>{// 一段宮殿：q(沿牆, y, 深) 深 0 是立面；L 長、H 牆高；每 5 格一間
  const D=o.d||18;for(let x=0;x<L;x++){const m=x%5,pil=m===0,win=m===2||m===3;for(let y=0;y<=H;y++){const arc=y<=8;for(let z=0;z<D;z++){let k=null;const e=x===0||x===L-1;
      if(z===0||z===D-1){k=pil?PALE:SANDSTONE;if(y===0||y===9||y===10||y===18||y===H)k=y===10?RPCS:PALE;else if(z===0&&arc&&m>0&&rpAr(m-2.5,y,2,5))k=AIR;else if(win&&y>11&&y<17)k=GLASS;else if(win&&y===17)k=m===2?PALE:RPCS;else if(win&&H>19&&y>19&&y<H-1)k=GLASS}
      else if(z===4&&y<9&&y>0){k=win&&y>1&&y<7?GLASS:o.door&&o.door.includes(x)&&y<4?AIR:SANDSTONE}
      else if(e&&!(o.open&&y<4&&z===2))k=SANDSTONE;else if(y===0)k=z<4?PALE:((x+z)&1?BXCO:BXCO+12);else if(y===9)k=z<4&&m===0?RPCS:PALE;else if(y===18&&H>18)k=BXWD+9;else if(y===H)k=PALE;else k=AIR;
      if(k!=null)q(x,y,z,k)}}
    for(let y=11;y<=16;y++)if(pil&&y)q(x,y,-1,PALE);q(x,10,-1,RPCS);q(x,H,-1,PALE);if(pil){for(let y=1;y<9;y++)q(x,y,-1,PALE);if(H>18){q(x,19,-1,PALE);q(x,20,-1,PALE)}q(x,H+1,0,PALE);q(x,H+2,0,RPCS)}else{q(x,H+1,0,BXWA+3)}
    if(x%10===2)q(x,8,5,LANTERN);
    for(let z=1;z<D-1;z++){const e=Math.min(z,D-1-z),h=Math.min(7,e*2);for(let y=e<4?Math.max(1,h-1):h;y<=h;y++)q(x,H+y,z,BXCO+2)}if(m===2&&x>3&&x<L-3){q(x,H+2,1,PALE);q(x,H+3,1,GLASS);q(x,H+4,1,PALE);q(x+1,H+2,1,PALE);q(x+1,H+3,1,GLASS);q(x+1,H+4,1,PALE)}}};
/* 館：突出的方塔加圓頂四方屋頂 */
const rpPav=(q,W,H,D,R)=>{for(let x=-W;x<=W;x++)for(let z=-1;z<D;z++)for(let y=0;y<=H;y++){const a=Math.abs(x),f=z===-1||z===D-1||a===W;if(!f){q(x,y,z,y===0?PALE:y===10||y===20||y===H?BXWD+9:AIR);continue}let k=a%6===W%6||a===W?PALE:SANDSTONE;const w=a<2||Math.abs(a-6)<2&&W>7;if(y===9||y===10||y===19||y===20||y===H||y===H-1)k=y&1?RPCS:PALE;else if(z===-1&&y>0&&rpAr(x,y,2.4,5))k=AIR;else if(w&&(y>11&&y<17||y>21&&y<H-3||y>2&&y<8&&a>3))k=GLASS;q(x,y,z,k)}
  for(let x=-W;x<=W;x+=3)if(Math.abs(x)>2){for(let y=1;y<H-1;y++)if(y%10)q(x,y,-2,PALE)}for(let x=-W;x<=W;x++){q(x,10,-2,RPCS);q(x,20,-2,RPCS);q(x,H,-2,PALE)}
  for(let i=0;i<4;i++)for(let x=-6+i*2;x<=6-i*2;x++)q(x,H+1+i,-1,i===3?RPCS:PALE);
  for(let y=0;y<=R;y++){const e=Math.round(Math.pow(y/R,2.2)*W*.55);for(let x=-W+e;x<=W-e;x++)for(let z=e;z<D-1-e;z++){const s=x===-W+e||x===W-e||z===e||z===D-2-e;if(s||y===R)q(x,H+1+y,z,y===R||y===0?PALE:(x+W)%4===0?BXCO+1:BXCO+2)}}for(const s of[-1,1])for(let y=0;y<6;y++)q(s*(W-2),H+R+y-3,Math.floor(D/2),PALE)};
Object.assign(RPB,{
 louvre(p){const G=GLASS,hf=y=>17.5*(1-y/21.6);
  // 三面宮殿
  const E=(x,y,z,k)=>p(78+z,y,x,k),N=(x,y,z,k)=>p(x,y,-58-z,k),S=(x,y,z,k)=>p(x,y,58+z,k);
  rpPal((x,y,z,k)=>E(x-57,y,z,k),46,22,{d:20,door:[22,23]});rpPal((x,y,z,k)=>E(x+12,y,z,k),46,22,{d:20,door:[22,23]});
  rpPal((x,y,z,k)=>N(x-108,y,z,k),188,20,{d:19,door:[52,53,117,118]});rpPal((x,y,z,k)=>S(x-108,y,z,k),188,20,{d:19,door:[52,53,117,118]});
  rpPav(E,11,32,20,12);for(const c of[-108,-52,4])for(const Q of[N,S])rpPav((x,y,z,k)=>Q(x+c,y,z,k),9,26,19,10);for(const Q of[N,S])rpPav((x,y,z,k)=>Q(x+86,y,z,k),11,28,19,11);
  for(let x=-2;x<=2;x++)for(let y=1;y<7;y++)for(let z=-2;z<20;z++)if(rpAr(x,y,2.4,4))E(x,y,z,AIR);gtBall(p,75,27,0,2.2,BXCO,2.2,.6);p.box(74,26,0,74,28,0,BXCO+3);
  // 玻璃金字塔：斜格子的鋁框，正面朝西是入口
  for(let y=0;y<=21;y++){const o=Math.round(hf(y)),o1=Math.round(hf(y+1));for(let u=-o;u<=o;u++)for(let w=-o;w<=o;w++){const a=Math.abs(u),b=Math.abs(w),m=Math.max(a,b);if(m<Math.min(o,o1+1))continue;const c=a>=b?w:u,e=a===b;if(y===0){p(u,0,w,BXCO+1);continue}p(u,y,w,e?BXCO+1:G)}}p(0,22,0,IRONBLK);
  p.box(-20,1,-2,-14,4,2,AIR);p.box(-19,1,-3,-15,4,-3,G);p.box(-19,1,3,-15,4,3,G);p.box(-19,5,-3,-15,5,3,G);p.box(-20,0,-2,-14,0,2,BXCO+1);
  // 地下的拿破崙廳：從金字塔裡的旋轉樓梯或光柱下去
  p.box(-18,-10,-18,18,-10,18,PALE);for(let y=-9;y<=-1;y++)for(let u=-18;u<=18;u++)for(let w=-18;w<=18;w++){const m=Math.max(Math.abs(u),Math.abs(w));p(u,y,w,m===18?(rpM(u+w,6)===0?SANDSTONE:PALE):AIR)}
  for(let u=-18;u<=18;u++)for(let w=-18;w<=18;w++){const m=Math.max(Math.abs(u),Math.abs(w)),hole=u>-6&&u<14&&w>-12&&w<12;p(u,0,w,hole?AIR:BXCO+1);if(m<17&&!hole&&(u===-6||u===14||w===-12||w===12)&&u>=-6&&u<=14&&w>=-12&&w<=12)p(u,1,w,BXPN)}
  for(let i=0;i<=19;i++){const t=i/19*Math.PI*1.75+Math.PI,y=-i*.5,f=i&1;for(let r=2;r<=5;r+=.5){const u=Math.round(Math.cos(t)*r)-0,w=Math.round(Math.sin(t)*r);p(u,-Math.ceil(i/2),w,f?BXSL+9:BXCO+1)}}p.box(-6,1,-1,-6,2,1,AIR);p.box(-6,0,-1,-5,0,1,BXCO+1);
  p.box(1,-10,0,1,-10,0,SEALAN);p.box(0,-9,0,0,0,0,IRONBLK);for(const u of[-14,14])for(const w of[-14,14]){p.box(u,-9,w,u,-1,w,SANDSTONE);p(u-Math.sign(u),-2,w,LANTERN)}
  p.box(16,-9,-8,16,0,-8,GLIFT);p.box(16,1,-8,16,1,-8,GLIFT);p.box(15,0,-9,17,0,-7,BXCO+1);p(16,0,-8,GLIFT);
  // 廳裡的展品：勝利女神、蒙娜麗莎
  p.box(12,-9,-3,15,-8,3,SANDSTONE);p.box(13,-7,-1,13,-4,1,PALE);p.box(14,-6,-4,14,-4,-2,PALE);p.box(14,-6,2,14,-4,4,PALE);p.box(14,-3,-5,14,-3,-3,PALE);p.box(14,-3,3,14,-3,5,PALE);p(-17,-7,0,BXCO+12);for(const w of[-1,0,1])for(const y of[-8,-7,-6,-5])p(-17,y,w,w||y===-8||y===-5?GOLDL:y===-6?TERRA+1:BXCO+7);p.chest(-14,-9,12,1,2);
  // 三座小金字塔和三角形水池
  for(const[U,W]of[[20,-30],[20,30],[34,0]])for(let y=0;y<=5;y++){const o=4-Math.round(y*.8);if(o<0)break;for(let u=-o;u<=o;u++)for(let w=-o;w<=o;w++)if(Math.max(Math.abs(u),Math.abs(w))===o)p(U+u,y+1,W+w,y===0?BXCO+1:(u+w+y)&1?G:BXPN+1)}
  for(const s of[-1,1])for(let u=-16;u<=22;u++)for(let w=21;w<=52;w++){const q=w-21,i=q<Math.abs(u-3)*-.9+17;if(i&&!(u>14&&w>24)){const e=q===0||q>=Math.abs(u-3)*-.9+16;p(u,0,s*w,e?BXCO+2:WATER);if(!e)p(u,-1,s*w,BXCO+3)}}
  p.box(-34,1,18,-30,2,22,PALE);rpHorse(p,-32,3,20,COPG,-1);for(const w of[-40,40])for(const u of[-90,-60,-30,50])for(let y=1;y<=4;y++)p(u,y,w,y<4?LPOST:LHEAD);p.chest(84,1,8,5,1)},
/* ---------- 塞納河上的橋 ---------- */
 iena(p){rpBridge(p,78,17,5,3.5,PALE,BXWA+3);for(const t of[-1,1])for(const s of[-1,1]){p.box(s*17-1,1,t*78-2,s*17+1,6,t*78+2,PALE);p.box(s*17-1,7,t*78-2,s*17+1,7,t*78+2,RPCS);rpHorse(p,s*17,8,t*78,PALE,-s)}
  for(const t of[-42,-14,14,42])for(const s of[-19,19]){p.box(s-1,-4,t-1,s+1,-4,t+1,RPCS);p(s,-3,t,PALE);p(s,-2,t-1,PALE);p(s,-2,t+1,PALE);p(s,-2,t,PALE)}
  // 塞納河遊船和靠岸的駁船
  rpBoat(p,-48,61,50,1);rpBarge(p,46,62,34,BXCO+4);rpBarge(p,-50,-62,38,BXCO+9);p.chest(-64,-5,61,1,1)},
 alex(p){// 一個 107 公尺的低平鋼拱跨過整條河，兩頭四座鍍金飛馬柱
  const L=78,W=20;for(let t=-L-2;t<=L+2;t++){const a=Math.abs(t),c=a/53.5,hump=0,y0=c<1?-6+Math.round(Math.sqrt(1-c*c)*5):-13;for(let u=-W;u<=W;u++){const e=Math.abs(u)===W;p(u,0,t,e?RPCS:Math.abs(u)>12?BXCO+1:u===0&&(t&7)<4?ROADL:ROAD);p(u,1,t,e&&a<=L?BXWA+3:AIR);if(c<1){if(e){for(let y=y0;y<0;y++)p(u,y,t,y===y0||y===-1?BXCO+1:t%4===0?BXCO+1:BXPN+1);if(t%8===0)p(u+Math.sign(u),-1,t,GOLDL)}else if((u+W)%5===0){p(u,y0,t,BXCO+2);if(t%6===0)for(let y=y0;y<0;y++)p(u,y,t,BXCO+2)}else p(u,-1,t,BXCO+2)}
      else if(a<66){for(let y=-13;y<0;y++)p(u,y,t,y===-2?RPCS:PALE)}else{p(u,-1,t,PALE);for(let y=-5;y<-1;y++)p(u,y,t,AIR)}}}
  for(let t=-48;t<=48;t+=8)for(const s of[-1,1]){p(s*W,1,t,PALE);p(s*W,2,t,COPG);p(s*W,3,t,LPOST);p(s*W,4,t,BXPN+1);p(s*W,5,t,t%16?LANTERN:GLOW);if(t%16===0)for(const z of[-1,1]){p(s*W,4,t+z,LANTERN);p(s*W,3,t+z,COPG)}}
  for(const t of[-1,1])for(const s of[-1,1]){const U=s*18,T=t*68;p.box(U-3,1,T-3,U+3,3,T+3,PALE);p.box(U-2,4,T-2,U+2,13,T+2,PALE);for(const a of[-3,3])for(const b of[-3,3]){p.box(U+a,4,T+b,U+a,12,T+b,PALE);p(U+a,4,T+b,RPCS)}p.box(U-3,13,T-3,U+3,14,T+3,RPCS);p.box(U-2,15,T-2,U+2,15,T+2,PALE);rpHorse(p,U,16,T,GOLDL,s);p.box(U-1,20,T-3,U-1,21,T-1,GOLDL);p.box(U-1,20,T+2,U-1,21,T+4,GOLDL);p.box(U,19,T-2,U,21,T-2,GOLDL);p.box(U-1,1,T-t*4,U+1,5,T-t*4,DSTONE)}
  rpBoat(p,52,-61,50,-1);rpBarge(p,-48,62,36,BXCO+7);rpBarge(p,46,62,30,BXCO+3);p.chest(-17,1,60,0,1)},
 neuf(p){// 新橋：232 公尺，跨過島的西端；橋墩上有半圓形的石椅
  const L=112,W=10,K=PALE;for(let t=-L-3;t<=L+3;t++){const z=t-0,isl=Math.abs(z)<30,x=Math.abs(z)-30,S=x<0?0:z<0?17.5:19,n=x<0?0:((x%S)-S/2)/(S/2-2),op=x>=0&&Math.abs(n)<1&&(z<0?x<87:x<76)?-2-Math.round((1-Math.sqrt(1-n*n))*4):1;const lim=z<0?-123:106;if(z<lim-1||z>lim+1&&z>0)continue;
    for(let u=-W;u<=W;u++){const e=Math.abs(u)===W;for(let y=-13;y<0;y++)if(op===1||y>op)p(u,y,t,e&&y===-1?RPCS:K);p(u,0,t,e?RPCS:Math.abs(u)>6?BXCO+1:ROAD);p(u,1,t,e&&!(isl&&Math.abs(z)<4)&&z>lim*(z<0?1:9)?BXWA+3:AIR)}
    if(op===1&&!isl)for(const s of[-1,1]){for(let y=-13;y<=0;y++){p(s*(W+1),y,t,K);if(Math.abs(n)>1.05||Math.abs(x%S)<1.5)p(s*(W+2),y,t,K)}p(s*(W+1),1,t,BXWA+3);p(s*W,1,t,BXST+3,s>0?0:1)}}
  for(let t=-116;t<=100;t+=12)if(Math.abs(t)>30)for(const s of[-1,1]){for(let y=1;y<4;y++)p(s*7,y,t,LPOST);p(s*7,4,t,LHEAD)}
  p.box(12,0,-8,30,0,8,PALE);p.box(18,1,-2,24,4,2,PALE);p.box(17,1,-3,25,1,3,RPCS);rpHorse(p,21,5,0,COPG,-1);p.box(21,8,0,21,10,0,COPG);p.box(11,1,-4,11,1,4,AIR);p.chest(27,1,0,1,1)}});
/* 沿著河岸停的玻璃頂遊船和住人的駁船：U 是船中央、W 是船身中線、g 是靠岸那一側（1 南 -1 北） */
const rpBoat=(P,U,W,L,g)=>{const p=(i,y,a,k,m)=>P(U-(L>>1)+i,y,W+a,k,m);for(let i=0;i<L;i++){const f=Math.min(1,(i+1)/9,(L-i)/4+.4),h=Math.round(4*f);for(let a=-h;a<=h;a++){const e=Math.abs(a)===h;p(i,-8,a,BXCO+9);p(i,-7,a,e?BXCO:BXCO+9);p(i,-6,a,e?BXCO:BXWD+1);if(i>9&&i<L-6){for(let y=-5;y<=-3;y++)p(i,y,a,e||i===10||i===L-7&&a?(i%6===0?BXCO:GLASS):AIR);p(i,-2,a,i%6===0||e?BXCO:GLASS);if(!e&&a&&i%3===0&&i>12&&i<L-9)p(i,-5,a,BXST+10,0)}else p(i,-5,a,e?BXPN+1:AIR)}}
  for(const i of[10,L-7])for(let y=-5;y<=-4;y++)p(i,y,0,AIR);for(let k=16;k<L-8;k+=8)p(k,-2,0,GLOW);for(let y=-5;y<=-4;y++)for(let a=2;a<=5;a++)for(let i=L-5;i<L-3;i++)p(i,y,g*a,AIR);for(let a=3;a<=6;a++)for(let i=L-5;i<L-3;i++)p(i,-6,g*a,BXWD+1);p(4,-5,0,BXCO);p(4,-4,0,BXPN+1);p(4,-3,0,WOOL)},
 rpBarge=(p,U,W,L,k)=>{for(let i=0;i<L;i++){const f=Math.min(1,(i+1)/6,(L-i)/3+.3),h=Math.round(2.6*f);for(let a=-h;a<=h;a++){const e=Math.abs(a)===h,x=U-(L>>1)+i;p(x,-8,W+a,BXCO+3);p(x,-7,W+a,BXCO+3);p(x,-6,W+a,e?k:BXWD+9);p(x,-5,W+a,e?BXPN+1:AIR);if(i>8&&i<L*.6&&Math.abs(a)<2){p(x,-5,W+a,i%4===1?GLASS:BXCO);p(x,-4,W+a,i%4===1?GLASS:BXCO);p(x,-3,W+a,k)}}}p(U+(L>>1)-5,-5,W,FPOT);p.box(U-(L>>1)+4,-5,W,U-(L>>1)+4,-2,W,LPOST)};
Object.assign(RPB,{
/* ---------- 榮軍院 ---------- 北立面 196 公尺，榮譽庭院 102×64，圓頂教堂 56 見方、金頂尖端 107 公尺 */
 inval(p){const K=SANDSTONE,Q=PALE,RF=BXCO+2;
  // 一排房子：q(沿牆, y, 深)，每 4 格一扇窗，一二樓之間有線腳，斜屋頂上開老虎窗
  const wing=(q,L,D,arc)=>{for(let x=0;x<L;x++)for(let z=0;z<D;z++){const f=z===0||z===D-1,e=x===0||x===L-1,m=x%4,ar=arc&&z===D-1;for(let y=0;y<=17;y++){let k=null;if(f||e){k=m===0?Q:K;if(y===0||y===6||y===12||y===17)k=y===17?RPCS:Q;else if(f&&(m===1||m===2)&&!e)k=ar&&y<11&&y!==6?(rpAr(m-1.5,y>6?y-6:y,1.6,2.6)?AIR:K):(y>1&&y<5||y>7&&y<11||y>13&&y<16)?GLASS:k}else k=y===0||y===6||y===12?BXWD+9:y===17?Q:AIR;q(x,y,z,k)}
     const g=Math.min(z,D-1-z);for(let y=17+Math.min(g,1);y<=17+Math.min(g,8);y++)if(y>17)q(x,y,z,RF);if((g===1)&&m===2&&(x>>2)%2&&!e){q(x,19,z,Q);q(x,20,z,GLASS);q(x,21,z,Q)}if(!f&&!e&&x%8===4&&z===(D>>1)){q(x,5,z,LANTERN);q(x,11,z,LANTERN)}}};
  wing((x,y,z,k)=>p(x-98,y,z-90,k),196,16,1);for(const s of[-1,1]){wing((x,y,z,k)=>p(s*(66-z),y,x-75,k),68,16,1);wing((x,y,z,k)=>p(s*(98-z),y,x-75,k),68,14)}wing((x,y,z,k)=>p(x-66,y,4-z,k),133,14,1);
  // 正門：大圓拱，上面是騎馬的路易十四浮雕和旗桿
  for(let x=-10;x<=10;x++)for(let z=-92;z<=-73;z++)for(let y=0;y<=27;y++){const a=Math.abs(x);if(y>17&&a*a+(y-16)*(y-16)>110)continue;const o=z===-92,in1=rpAr(x,y,3,7);let k=y===0?Q:in1?AIR:z<-88||z>-76?(a===10||a===6?Q:K):y>9&&y<17?AIR:K;if(o&&!in1){const q=Math.hypot(x,y-15);k=q>8&&q<9.4&&y>14?RPCS:y>17&&q<8?Q:k}p(x,y,z,k)}rpHorse(p,0,17,-93,DSTONE);p.box(0,27,-88,0,38,-88,BXPN+1);for(let i=1;i<=6;i++)for(let y=34;y<=37;y++)p(i,y,-88,i<3?BXCO+9:i<5?BXCO:BXCO+4);
  // 前庭的大砲和圓錐形的紫杉
  for(let i=0;i<12;i++){const x=-88+i*16;p.box(x,1,-100,x,1,-97,LOG);p.box(x,2,-103,x,2,-98,COPG);p.cone(x+6,1,-104,1.8,5,PINE)}
  for(let u=-49;u<=49;u++)for(let z=-73;z<=-11;z++)p(u,0,z,rpM(u,12)===0||rpM(z,12)===0||Math.abs(u)<3?Q:COBBLE);p.box(-3,18,3,3,18,4,Q);p.box(0,7,-11,0,7,-11,Q);
  // 士兵教堂：長廊形的中殿，兩邊掛著軍旗
  for(let z=4;z<=46;z++)for(let x=-12;x<=12;x++){const a=Math.abs(x);for(let y=0;y<=24;y++){let k=AIR;if(y===0)k=(x+z)&1?BXCO:BXCO+2;else if(a===12)k=z%6===0?Q:y>2&&y<8&&Math.abs(z%6-3)<2?GLASS:K;else if(a===7)k=y<9&&Math.abs(z%6-3)<=2&&rpAr(z%6-3,y,2.4,6)?AIR:y>13&&y<18&&Math.abs(z%6-3)<2?GLASS:z%6===0?Q:K;else if(a>7&&y===10)k=K;else if(a<7&&y===Math.round(20-a*a*.1))k=Q;else if(a>7&&y>10||a<7&&y>20-a*a*.1)k=null;if(k!=null)p(x,y,z,k)}p(x,a>7?11:Math.round(26-a*.8),z,RF);if(a<7&&z>4)p(x,Math.round(25-a*.8),z,RF)}
  for(let x=-12;x<=12;x++)for(let y=11;y<=26-Math.abs(x)*.8;y++)p(x,y,46,K);p.box(-2,1,3,2,4,5,AIR);p.box(-2,1,-10,2,4,-9,AIR);p.box(-2,1,4,2,4,4,AIR);
  for(let z=9;z<42;z+=3)for(const s of[-1,1]){const k=[BXCO+4,BXCO+9,BXCO+6,BXCO+7,BXCO][z%5];p.box(s*6,12,z,s*5,12,z,BXPN+1);p.box(s*5,10,z,s*5,11,z,k)}for(let z=8;z<44;z+=8){p(0,14,z,LANTERN);p.box(0,15,z,0,19,z,CHAIN)}for(let z=10;z<34;z+=2)for(const s of[-1,1])for(let x=2;x<=5;x++)p(s*x,1,z,BXWD+10,2);
  // 圓頂教堂：56 見方的底座
  const Z=74;for(let x=-28;x<=28;x++)for(let z=-28;z<=28;z++){const a=Math.abs(x),b=Math.abs(z),m=Math.max(a,b),r=Math.hypot(x,z),cr=r<13.4||(a<7&&b<27)||(b<7&&a<27),ch=!cr&&Math.hypot(a-18.5,b-18.5)<6.5;for(let y=0;y<=31;y++){let k=null;if(m===28){const c=a===28?z:x,q=rpM(c+28,7);k=q===0?Q:K;if(y===0||y===15||y===30||y===31)k=y===15||y===31?RPCS:Q;else if(q>2&&q<5&&(y>4&&y<11||y>18&&y<26))k=GLASS}else if(y===0)k=r<13?((Math.round(r)%4===0)?BXCO+2:Math.round(Math.atan2(z,x)/Math.PI*12)&1?BXCO:PALE):(x+z)&1?BXCO:BXCO+1;else if(cr){k=r<13.4?AIR:y>=24-Math.min(a,b)*Math.min(a,b)*.12?(y<26?Q:null):AIR}else if(ch){k=y<20?AIR:y===20?Q:null}else k=y<27&&(r<14.6||(a<8.5&&b<27)||(b<8.5&&a<27))?(y%8===7?RPCS:Q):null;
      if(y===30&&m<28&&r>13)k=RF;if(y===31&&m<28)k=null;if(k!=null)p(x,y,Z+z,k)}}
  for(const s of[-1,1])for(const t of[-1,1])for(const[a,b]of[[10,18],[18,10]])p.box(Math.min(s*a,s*(a+(a<b?0:2))),1,Z+Math.min(t*b,t*(b+(a<b?2:0))),Math.max(s*a,s*(a+(a<b?0:2))),4,Z+Math.max(t*b,t*(b+(a<b?2:0))),AIR);
  for(const s of[-1,1])for(let i=9;i<=14;i++)for(const t of[-1,1])for(let y=1;y<=5;y++)p(s*i,y,Z+t*i,AIR);
  for(let i=-3;i<=3;i++)for(let y=1;y<=9;y++)if(rpAr(i,y,3,6)){p(i,y,Z+28,AIR);p(i,y,Z+27,AIR);p(i,y,Z-28,AIR);p(i,y,Z-27,AIR)}
  // 南面門廊：上下兩層柱子和三角楣
  for(let x=-11;x<=11;x++){const a=Math.abs(x);for(let z=29;z<=32;z++){p(x,0,Z+z,Q);p(x,15,Z+z,RPCS);p(x,14,Z+z,Q);p(x,28,Z+z,Q);p(x,29,Z+z,RPCS)}if(a===11||a===7||a===4)for(let y=1;y<28;y++)if(y!==14&&y!==15){p(x,y,Z+32,Q);if(a===11)p(x,y,Z+30,Q)}for(let y=30;y<=30+(11-a)*.5;y++)for(let z=28;z<=32;z++)p(x,y,Z+z,z===32&&a<9&&y>30&&y<34-a*.4?DSTONE:Q);if(a<11&&a!==7&&a!==4)p(x,16,Z+32,BXWA+3)}
  for(let i=0;i<4;i++)p.box(-12+i,0,Z+33+0,12-i,0,Z+33+3-i,Q);
  // 鼓座、鍍金圓頂、燈籠亭和尖頂
  for(let y=30;y<=62;y++)p.disc(0,y,Z,y<34?19:y<57?17:15,(a,c)=>{const r=Math.hypot(a,c),t=Math.atan2(c,a)/Math.PI*12,q=Math.abs(t-Math.round(t)),R=y<34?19:y<57?17:15;if(r<13)return y===62?(r<4?SEALAN:null)||(hash(a,3,c)<.3?GOLDL:BXCO+8):AIR;if(y===34||y===56||y===57||y===62)return y===34?Q:RPCS;if(y>34&&y<56){if(r>15.6)return q<.16?Q:AIR;return q>.3&&y>38&&y<52?GLASS:q<.16?Q:K}if(y>57)return r<14?K:Math.round(t)&1&&q<.3&&y<61?GLASS:K;return r>R-1?(y%3?K:Q):K},12.6);
  for(let y=30;y<=61;y++)p.disc(0,y,Z,12.4,AIR);p.disc(0,62,Z,13,(a,c)=>Math.hypot(a,c)<3.4?SEALAN:hash(a>>1,3,c>>1)<.35?GOLDL:BXCO+8);for(let i=0;i<12;i++){const t=i*Math.PI/6;p(Math.cos(t)*12,45,Z+Math.sin(t)*12,LANTERN);p(Math.cos(t)*12,31,Z+Math.sin(t)*12,GOLDL)}
  for(let y=63;y<=89;y++){const r=15.4*Math.pow(Math.max(0,1-Math.pow((y-62)/29,2.1)),.62),n=15.4*Math.pow(Math.max(0,1-Math.pow((y-61)/29,2.1)),.62);p.disc(0,y,Z,r,(a,c)=>{const t=Math.atan2(c,a)/Math.PI*6,q=Math.abs(t-Math.round(t));return q<.14?GOLDL:q>.4?(y%6<4?GOLDL:BXCO+1):y%6===0||q>.24&&y%6===3?GOLDL:RF},Math.max(-1,2*r-n-2.4>r-1.6?r-1.6:Math.min(r-1.6,n-1.6)))}
  p.disc(0,89,Z,5,GOLDL);for(let y=90;y<=96;y++)p.disc(0,y,Z,3,(a,c)=>Math.hypot(a,c)<2.2?AIR:Math.abs(a)===Math.abs(c)||a===0||c===0?GOLDL:Q,1.6);p.disc(0,97,Z,4,GOLDL);p.cone(0,98,Z,2.4,7,GOLDL);p.box(0,104,Z,0,106,Z,GOLDL);p(0,107,Z,GOLDL);p(-1,106,Z,GOLDL);p(1,106,Z,GOLDL);
  // 拿破崙的石棺：圓形的下沉墓室，四周可以往下看
  for(let y=-6;y<=0;y++)p.disc(0,y,Z,9,(a,c)=>{const r=Math.hypot(a,c);return y===-6?(Math.round(Math.atan2(c,a)/Math.PI*8)&1?BXCO+6:BXCO):r>8?(y===0?Q:Q):AIR});for(let i=0;i<40;i++){const t=i*Math.PI/20;p(Math.cos(t)*9.4,1,Z+Math.sin(t)*9.4,BXWA+3)}for(let i=0;i<12;i++){const t=i*Math.PI/6+.26;for(let y=-5;y<=-2;y++)p(Math.cos(t)*7.6,y,Z+Math.sin(t)*7.6,Q)}
  p.box(-3,-5,Z-2,3,-5,Z+2,CU3);p.box(-2,-4,Z-1,2,-4,Z+1,CU3);p.box(-2,-3,Z-1,2,-2,Z+1,ROSES);p.box(-3,-1,Z-1,3,-1,Z+1,ROSES);p.box(-2,0,Z,2,0,Z,ROSES);p(-6,-5,Z,SEALAN);p(6,-5,Z,SEALAN);p(0,-5,Z-6,SEALAN);p(0,-5,Z+6,SEALAN);p.box(0,0,Z-9,0,1,Z-9,AIR);p.lad(0,-5,0,Z-8,0);p(0,1,Z-9,AIR);
  // 祭壇、角落禮拜堂裡的光柱通到鼓座下的屋頂平台
  p.box(-3,1,Z-24,3,1,Z-20,Q);for(const s of[-1,1])for(const t of[-1,1]){p.box(s*4,1,Z-22+t*2,s*4,8,Z-22+t*2,BXCO+3)}p.box(-4,9,Z-24,4,9,Z-20,GOLDL);p.cone(0,10,Z-22,2.6,3,GOLDL);p(0,2,Z-22,RPCS);p.box(-19,1,Z+19,-19,31,Z+19,GLIFT);p.box(-20,31,Z+18,-18,33,Z+20,AIR);p.box(-19,20,Z+19,-19,32,Z+19,GLIFT);for(let k=-27;k<=27;k++)for(const s of[-27,27]){p(k,31,Z+s,BXWA+3);p(s,31,Z+k,BXWA+3)}
  for(let i=0;i<16;i++){const t=i*Math.PI/8+.2,x=Math.cos(t)*12.4,z=Math.sin(t)*12.4;if(Math.abs(x)>7.5&&Math.abs(z)>7.5||1)for(const y of[10,20,29,38,52])p(x,y,Z+z,LANTERN)}for(const s of[-1,1])for(const e of[17,24])for(const y of[8,17]){p(s*6,y,Z+s*e,LANTERN);p(-s*6,y,Z+s*e,LANTERN);p(s*e,y,Z+6,LANTERN);p(s*e,y,Z-6,LANTERN)}
  p.chest(19,1,Z+20,4,2);p.chest(6,1,40,4,1);for(const s of[-1,1])for(const t of[-1,1])p(s*18,19,Z+t*18,SEALAN);for(const[a,b]of[[0,20],[20,0],[-20,0]])p(a,22,Z+b,SEALAN)},
/* ---------- 投卡德侯花園 ---------- 華沙噴泉水池、夏佑宮中央 60 公尺寬的平台和兩座端館（兩翼各長 195 公尺，沒有蓋） */
 troc(p){const K=SANDSTONE,Q=PALE;// 平台高 8，正對鐵塔
  for(let x=-30;x<=30;x++)for(let z=-34;z<=14;z++){const e=z===14||z===-34||Math.abs(x)===30;p(x,8,z,rpM(x,10)===0||rpM(z,10)===0?BXCO+2:Q);p(x,0,z,Q);for(let y=1;y<8;y++)p(x,y,z,e?(rpM(x+z,6)===0?Q:K):y===7&&x%8===0&&z%8===0?SEALAN:AIR);if(z===14)p(x,9,z,Math.abs(x)<16?BXWA+3:AIR)}
  for(let i=0;i<8;i++)for(const s of[-1,1])for(let x=16;x<=30;x++){p(s*x,8-i,15+i,BXST+3,3);for(let y=0;y<8-i;y++)p(s*x,y,15+i,K)}for(let i=0;i<8;i++)for(let x=-30;x<=30;x++){p(x,8-i,-35-i,BXST+3,2);for(let y=0;y<8-i;y++)p(x,y,-35-i,K)}
  p.box(-3,1,14,3,5,14,AIR);p.box(-3,6,15,3,6,15,RPCS);
  for(const s of[-1,1]){const q=(x,y,z,k)=>p(s*(31+x),y,z,k);for(let x=0;x<=46;x++)for(let z=-26;z<=12;z++){const f=x===0||x===46||z===-26||z===12,c=x===0||x===46?z+26:x,m=rpM(c,5),cor=(x<3||x>43)&&(z<-23||z>9);for(let y=0;y<=28;y++){let k=null;if(f)k=y===0||y>=26?(y===26?RPCS:Q):y===9?Q:m===0||cor?Q:y<8&&z===12&&m===2&&y<4?AIR:y>1&&y<8||y>10&&y<25?(m===1||m===4?K:GLASS):K;else k=y===0||y===8?(((x>>1)+(z>>1))&1?BXCO:BXCO+2):y===26?Q:y>26?null:(x%10===5&&(z+26)%10===8)&&y>8?Q:y===25&&x%6===2&&z%6===0?SEALAN:AIR;if(k!=null)q(x,y,z,k)}}
   for(let y=9;y<=12;y++)for(let z=-9;z<=-5;z++)q(0,y,z,AIR);for(let y=9;y<=12;y++)q(-1,y,-7,AIR);
   for(let i=0;i<8;i++)for(let x=20;x<=23;x++){p(s*(31+x),8-i,-4+i,BXST+3,3);for(let y=1;y<8-i;y++)q(x,y,-4+i,K);for(let y=9-i;y<=13;y++)q(x,y,-4+i,AIR)}
   for(const z of[-28,-18,-8,2]){p.box(s*28-1,9,z-1,s*28+1,10,z+1,Q);p.box(s*28,11,z,s*28,14,z,GOLDL);p(s*28,13,z+1,GOLDL);p(s*28,13,z-1,GOLDL);p(s*28,15,z,GOLDL)}
   p.box(s*46-3,1,15,s*46+3,4,19,Q);rpHorse(p,s*46,5,17,GOLDL,s)}
  // 水池和兩排斜射的水柱
  for(let z=26;z<=96;z++)for(let x=-15;x<=15;x++){const a=Math.abs(x),e=a===15||z===26||z===96;p(x,0,z,e?Q:WATER);p(x,-1,z,e?Q:BXCO+8);p(x,1,z,e&&!(a===15&&z%12<1)?RPCS:AIR)}
  for(let z=32;z<=90;z+=6)for(const s of[-1,1])for(let i=0;i<=11;i++){const y=Math.round(1+i*1.5-i*i*.13);p(s*(14-i),y,z,WATER)}for(let i=0;i<10;i++){p.box(-9+i*2,1,30,-9+i*2,2+Math.round(5-Math.abs(i-4.5)),30,WATER)}
  p.chest(0,1,0,5,1);p.chest(50,9,-20,5,1);for(const x of[-20,20])for(let z=24;z<98;z+=18){for(let y=1;y<4;y++)p(x,y,z,LPOST);p(x,4,z,LHEAD)}},
/* ---------- 奧斯曼公寓 ---------- 臨街 18 公尺、深 13 公尺、七層樓；一樓咖啡館，樓梯通到閣樓和屋頂 */
 haus(p){const K=SANDSTONE,W=BXCO,F=BXWD+1,B=[0,5,9,13,17,21];
  for(let x=-9;x<=9;x++)for(let z=-6;z<=6;z++){const px=x+9,side=Math.abs(x)===9;for(let y=0;y<=26;y++){let k=AIR;const lv=B.includes(y),win=px%3===1;if(side)k=z<-4||y<1?K:BXCO+(y<5?0:0);else if(z===-6){if(y>=23)continue;if(y===0)k=K;else if(y<5)k=px===9||px===8?(y<4?AIR:BXCO+4):y===4||y===1||px%4===0?BXCO+4:GLASS;else if(y===5||y===22)k=RPCS;else{const f=(y-6)&3,n=y-6>>2;k=win&&f<3?(f===0&&n!==1&&n!==3?BXPN+1:AIR):f===3&&(win||n===3)?RPCS:K}}
     else if(lv)k=y===0?((x+z)&1?BXCO:BXCO+3):F;else if(z===6)k=y<23&&win&&(y-6&3)<2&&y>5?GLASS:K;else if(z===-5&&y>5&&y<22)k=win&&(y-6&3)<3?GLASS:W;else if(y>22&&z===-5)k=px%6===4&&y<26?GLASS:W;p(x,y,z,k)}}
  // 樓梯間：一層一段，左右交錯
  for(let q=0;q<5;q++){const b=B[q],h=B[q+1]-b,X=q&1?7:5;for(let i=0;i<h;i++){const z=1+i,y=b+1+i;for(const x of[X,X+1]){p(x,y,z,BXWD+10,2);for(let c=y+1;c<=B[q+1]+0;c++)p(x,c,z,AIR);if(q<4||1)for(let c=1;c<=2;c++)p(x,B[q+1]+c,z,AIR)}}}
  for(let q=0;q<6;q++){const b=B[q],t=q<5?B[q+1]:27;for(let y=b+1;y<t;y++)for(let z=-0;z<=5;z++)if(!(z===0&&y<b+3))p(3,y,z,W);for(let x=-8;x<=8;x++)if(q)for(let y=b+1;y<t;y++)if(!(x===-4||x===4)||y>b+2)p(x,y,-1,W);if(q){p(-3,t-1,-3,LANTERN);p(5,t-1,-3,LANTERN);p(-4,t-1,3,LANTERN)}p(4,t-1,0,LANTERN)}
  for(let q=1;q<5;q++){const b=B[q]+1;// 客廳、書房、臥室、廚房
   p.box(-3,b,-3,-1,b,-3,q&1?RWOOL:RWOOL+2);p(-2,b,-4,DTAB);p.box(-8,b,-4,-8,b+1,-2,BOOKSH);for(let x=1;x<=2;x++)p(x,b,-4,BXWD+9);p(8,b,-4,BOOKSH);p(7,b,-2,DTAB);p(-8,b,1,BED);p(-8,b,5,BED);p(-5,b,5,BOOKSH);p(0,b,5,FURNACE);p(1,b,5,BXCO+1);p(2,b,5,BARREL);p(1,b,2,DTAB);for(let x=-7;x<=-5;x++)for(let z=2;z<=4;z++)p(x,b,z,CARPET+(q%4))}
  p(-6,22,1,BED);p(-3,22,5,BOOKSH);p(6,22,-4,DTAB);p(-7,22,-3,BARREL);
  // 屋頂：從閣樓的梯子出去
  for(let x=-8;x<=8;x++)for(let z=-4;z<=5;z++)p(x,27,z,BXCO+2);p.box(-8,28,-4,8,30,5,AIR);p.lad(8,22,27,-0,0);p(8,27,0,LADDER,0);p.box(8,22,-1,8,27,-1,W);p(8,28,0,AIR);for(let x=-8;x<=8;x++)for(const z of[-4,5])p(x,28,z,BXPN+1);
  // 咖啡館：吧台、桌椅、紅色雨篷和露天座位
  p.box(-8,1,3,-1,1,3,BXWD+9);p.box(-8,1,5,-1,3,5,BOOKSH);p.box(-8,2,5,-1,2,5,BARREL);p.box(-2,1,3,-2,1,3,AIR);for(const x of[-7,-4,3,6])for(const z of[-4,-1]){p(x,1,z,DTAB);p(x-1,1,z,BXST+10,1);p(x+1,1,z,BXST+10,0)}for(const x of[-5,0,5])p(x,4,-2,LANTERN);p(-6,4,4,LANTERN);
  for(let x=-8;x<=8;x++)for(const z of[-7,-8])p(x,4,z,x&1?RWOOL:WOOL);for(let x=-8;x<=8;x++){p(x,5,-7,RPCS);for(const y of[9,17]){p(x,y,-7,K);p(x,y+1,-7,BXPN+1)}p(x,22,-7,K)}for(const x of[-7,-3,3,7]){p(x,1,-9,DTAB);p(x-1,1,-9,BXWD+2,1);p(x+1,1,-9,BXWD+2,0)}
  p.chest(-7,22,5,4,1);p.chest(2,1,1,5,1)}});
/* ---------- 加尼葉歌劇院 ---------- 長 155、兩側館處寬 101、地面到阿波羅豎琴 56 公尺；門口朝南（+w） */
RPB.opera=p=>{const K=SANDSTONE,Q=PALE,C=RPCS,R=BXCO+2,V=COPG,A=(x0,y0,z0,x1,y1,z1)=>p.box(x0,y0,z0,x1,y1,z1,AIR);
  // 主體外牆：每 5 格一扇窗
  const body=(X,z0,z1,H)=>{for(let x=-X;x<=X;x++)for(let z=z0;z<=z1;z++){const e=Math.abs(x)===X||z===z0||z===z1,c=Math.abs(x)===X?z-z0:x+X,m=c%5;p(x,0,z,e?Q:BXWD+9);if(e)for(let y=1;y<=H;y++)p(x,y,z,y===H||y===12||y===13?(y===12?C:Q):m===0?Q:(m===2||m===3)&&(y>3&&y<10||y>15&&y<H-4)?(m===2||y%4?GLASS:K):K);else p(x,H,z,R);if(e&&m===0)p(x,H+1,z,Q);else if(e)p(x,H+1,z,BXWA+3)}};
  body(33,-45,50,24);body(30,-77,-45,26);body(27,-45,-12,44);for(let x=-27;x<=27;x++)for(let z=-45;z<=-12;z++){const h=45+Math.round((27-Math.abs(x))*.26);p(x,h,z,V);if(z===-12||z===-45)for(let y=45;y<h;y++)p(x,y,z,z===-12&&Math.abs(x)<18&&y>45?RPCS:Q)}
  for(let y=26;y<44;y++)for(let x=-26;x<=26;x++)if(x%5===0){p(x,y,-11,Q)}
  p.box(-1,52,-12,1,53,-12,GOLDL);p.box(0,54,-12,0,55,-12,GOLDL);p(-1,55,-12,GOLDL);p(1,55,-12,GOLDL);p(0,56,-12,GOLDL);for(const s of[-1,1]){p.box(s*26,45,-12,s*26,48,-12,GOLDL);p(s*25,47,-12,GOLDL);p(s*27,47,-12,GOLDL)}
  // 觀眾席上面的銅綠圓頂
  for(let y=24;y<=32;y++)p.disc(0,y,8,19,(a,c)=>{const t=Math.atan2(c,a)/Math.PI*12;return y===32?C:Math.abs(t-Math.round(t))<.17?Q:y>25&&y<31?GLASS:K},17.6);for(let y=33;y<=43;y++){const r=19.4*Math.sqrt(Math.max(0,1-((y-32)/11.6)**2)),n=19.4*Math.sqrt(Math.max(0,1-((y-31)/11.6)**2));p.disc(0,y,8,r,(a,c)=>{const t=Math.atan2(c,a)/Math.PI*8;return Math.abs(t-Math.round(t))<.08?GOLDL:V},Math.max(-1,Math.min(r-1.7,2*r-n-2)))}p.disc(0,44,8,4,V);for(let y=45;y<=47;y++)p.disc(0,y,8,2,GOLDL);p(0,48,8,GOLDL);
  // 兩側的圓形館（皇帝入口和訂戶入口）
  for(const s of[-1,1]){for(let y=0;y<=25;y++)p.disc(s*41,y,0,9,(a,c)=>{const r=Math.hypot(a,c),t=Math.atan2(c,a)/Math.PI*8,q=Math.abs(t-Math.round(t));return y===0?Q:r>8?(q<.2?Q:y===13||y===25?C:y>3&&y<10||y>15&&y<22?GLASS:K):y===13?BXWD+9:AIR});for(let y=26;y<=33;y++){const r=9.4*Math.sqrt(1-((y-25)/9)**2);p.disc(s*41,y,0,r,(a,c)=>y===33?GOLDL:V,r>4?r-1.8:-1)}p.box(s*41,34,0,s*41,36,0,GOLDL);A(Math.min(s*31,s*34),1,-1,Math.max(s*31,s*34),4,1);A(s*41-1,1,8,s*41+1,4,9);p(s*41,12,0,LANTERN);p.box(s*41-1,0,10,s*41+1,0,11,Q)}
  // 正面：下層七個拱門、上層成對的柱子和鍍金半身像、頂樓、兩座金色群像
  for(let x=-35;x<=35;x++)for(let z=50;z<=76;z++){const a=Math.abs(x),cor=a>=26,zf=cor?76:74,e=a===35||z===50||z===zf;if(z>zf)continue;const m=rpM(x+3,7)-3,am=Math.abs(m);for(let y=0;y<=35;y++){let k=AIR;if(y===3||y===15)k=z<72&&!e?((x+z)&1?BXCO:BXCO+12):Q;else if(y<3)k=Q;else if(y===34)k=z===zf||a===35||z===50?C:R;else if(y===35)k=z===zf||a===35?(x&1?Q:BXWA+3):null;
      else if(z===zf||a===35){const c=a===35?rpM(z,7)-3:m,b=Math.abs(c);if(y<15)k=b<=2&&rpAr(c,y-3,2.4,7)&&!(a===35&&y<5)?(cor&&z===zf&&a===30&&0?K:a===35?GLASS:AIR):b===3?Q:K;else if(y<28)k=b===3?Q:b===2&&y>16?(y===26?GOLDL:ROSES):y===16?BXWA+3:y===27?C:a===35?GLASS:AIR;else if(y===28)k=C;else if(y<34)k=b===3?GOLDL:b<=1&&y>29&&y<32?(b===0?GOLDL:BXCO+12):b===2?Q:C}
      else if(z===70&&!cor){k=y<15?(am<=1&&y<9?AIR:am===3?Q:K):y<28?(am<=1&&y<25?(y<19&&am===0?AIR:GLASS):am===2&&y===22?GOLDL:am===3?Q:K):K}else if(cor&&z===70&&a===26)k=K;else if(z===50)k=a<7&&y>3&&y<13||a<7&&y>15&&y<25?AIR:Q;else if(a===26&&z>70)k=y<15?(y<9&&z===72?AIR:K):y===15?Q:z===72&&y<19?AIR:K;else if(y===33)k=((x>>1)+(z>>1))&1?GOLDL:BXCO+4;if(k!=null)p(x,y,z,k)}}
  for(const s of[-1,1]){for(let i=0;i<4;i++)for(let x=-4+i;x<=4-i;x++)p(s*30.5+x|0,36+i,75,i===3||Math.abs(x)===4-i?C:DSTONE);p.box(s*30-1,39,73,s*30+1,41,74,GOLDL);p.box(s*30,42,73,s*30,44,73,GOLDL);for(const w of[-1,1]){p.box(s*30+w*2,40,73,s*30+w*2,43,73,GOLDL);p(s*30+w*3,43,73,GOLDL)}}
  for(let i=0;i<4;i++)for(let x=-27;x<=27;x++)if(i<3){p(x,3-i-0,75+i*2,BXST+3,3);p(x,3-i,75+i*2,BXST+3,3);for(let y=0;y<3-i;y++)p(x,y,75+i*2,Q);p(x,2-i,76+i*2,Q);for(let y=0;y<2-i;y++)p(x,y,76+i*2,Q)}
  for(const x of[-21,-14,-7,0,7,14,21]){p(x,11,72,LANTERN);p(x,25,72,LANTERN)}for(const s of[-1,1])for(let i=0;i<2;i++){const x=s*(24.5-i*14)|0;p.box(x-1,4,75,x+1,4,75,Q);p.box(x,5,75,x,8,75,DSTONE);p(x-1,7,75,DSTONE);p(x+1,7,75,DSTONE)}
  // 大休息廳（二樓）：金色柱子、水晶燈、彩繪天花板
  for(let x=-24;x<=24;x+=6)for(const z of[52,69]){p.box(x,16,z,x,31,z,GOLDL);p(x,16,z,Q)}for(let x=-21;x<=21;x+=7){p.box(x,29,61,x,32,61,CHAIN);p.box(x-1,28,61,x+1,28,61,GOLDL);p(x,28,60,GOLDL);p(x,28,62,GOLDL);p(x,27,61,SEALAN);p(x,12,60,SEALAN);p.box(x,13,60,x,14,60,CHAIN)}
  // 大樓梯：一道寬的先上去，再往左右分開
  for(let x=-22;x<=22;x++)for(let z=27;z<=49;z++){const a=Math.abs(x),e=a===22||z===27;for(let y=1;y<=23;y++)p(x,y,z,e?(a===22&&rpM(z,5)===0?GOLDL:a===22&&y>16&&y<22?AIR:y===15?C:Q):AIR);p(x,3,z,(x+z)&1?BXCO:PALE);for(let y=1;y<3;y++)p(x,y,z,Q);if(a>13&&!e){p(x,15,z,(x+z)&1?BXCO:PALE);if(a===14)p(x,16,z,BXWA+3)}else if(z>46&&!e)p(x,15,z,BXCO)}
  for(let i=0;i<6;i++)for(let x=-5;x<=5;x++){p(x,4+i,42-i,BXST+10,3);for(let y=4;y<4+i;y++)p(x,y,42-i,BXCO)}for(let x=-13;x<=13;x++)for(let z=28;z<=36;z++)if(Math.abs(x)<=5||z<=33){for(let y=4;y<=9;y++)p(x,y,z,y===9?BXCO:Q)}for(let i=0;i<6;i++)for(const s of[-1,1])for(let z=29;z<=33;z++){const x=s*(8+i);p(x,10+i,z,BXST+10,s>0?0:1);for(let y=9;y<10+i;y++)p(x,y,z,Q)}for(const s of[-1,1]){A(Math.min(s*14,s*14),16,29,Math.max(s*14,s*14),17,33);for(let z=28;z<=34;z+=6)p(s*14,17,z,GOLDL);p.box(s*6,10,36,s*6,11,36,GOLDL);p(s*6,12,36,LANTERN);p(s*6,4,43,GOLDL);p(s*6,5,43,LANTERN)}for(const x of[-18,-6,6,18])for(const z of[30,38,46])p(x,22,z,LANTERN);for(let x=-18;x<=18;x+=6)for(const z of[31,37,43])p(x,24,z,SEALAN);for(const s of[-1,1]){for(const z of[30,35,40,45])for(const y of[7,12,19])p(s*21,y,z,LANTERN);for(const z of[36,42,48]){p(s*13,13,z,LANTERN);p(s*9,7,z,LANTERN)}p(s*10,12,28,LANTERN);p(s*4,13,28,LANTERN)}A(-6,16,49,6,24,51);A(-6,4,49,6,12,51);A(-3,10,26,3,13,28);A(-20,16,49,-16,19,51);A(16,16,49,20,19,51);for(let x=-21;x<=21;x++)if(Math.abs(x)>13)p(x,15,49,BXCO);p.box(-6,15,49,6,15,51,BXCO);
  // 觀眾席：馬蹄形，五層包廂，紅絨椅子，中央大吊燈，前面是舞台和紅幕
  for(let x=-18;x<=18;x++)for(let z=-11;z<=26;z++){const r=Math.hypot(x,z-8),S=z<8?Math.abs(x):r;if(S>17.6)continue;const n=Math.round(S),fl=z<20?6+Math.floor(Math.max(0,z+4)*.13):9;for(let y=1;y<=31;y++){let k=AIR;if(y<fl)k=y===fl-1?BXWD+9:Q;else if(n>=17)k=y%5===0?GOLDL:BXCO+4;else if(n>=14){const q=(y-9)%5;k=y<9?AIR:q===0?(n===14?GOLDL:BXWD+9):q===1&&n===14?BXCO+4:y>29?RPCS:rpM(Math.round(Math.atan2(z-8,x)*16),5)===0&&q<5?(n===14?GOLDL:BXCO+4):AIR}p(x,y,z,k)}p(x,32,z,n<4?GOLDL:hash(x>>2,2,z>>2)<.25?BXCO+9:hash(x>>2,3,z>>2)<.4?BXCO+6:hash(x>>2,4,z>>2)<.5?BXCO+4:BXCO+7);if(n<12&&z>-4&&z<18&&z%2===0&&Math.abs(x)>1)p(x,fl,z,BXST+2,2),p(x,fl,z,RWOOL)}
  for(let x=-3;x<=3;x++)for(let z=19;z<=28;z++){for(let y=9;y<=12;y++)p(x,y,z,Math.abs(x)===3&&z>21?BXCO+4:AIR);p(x,8,z,BXWD+9);p(x,13,z,Math.hypot(x,z-8)>16?RPCS:AIR)}for(const z of[18,17,16])p.box(-1,6+Math.floor((z+4)*.13)-1,z,1,6+Math.floor((z+4)*.13)-1,z,BXWD+9);p.box(-1,8,18,1,8,18,BXWD+9);A(-1,9,14,1,12,18);
  p.box(0,24,8,0,31,8,CHAIN);gtBall(p,0,22,8,3,(a,b,c)=>(a+b+c)&1?GOLDL:SEALAN,2);for(let i=0;i<14;i++){const t=i/14*Math.PI*2;if(Math.sin(t)>-.7)for(const y of[12,17,22,27])p(Math.cos(t)*15.4,y,8+Math.sin(t)*15.4,LANTERN)}
  for(let x=-24;x<=24;x++)for(let z=-42;z<=-11;z++)for(let y=1;y<=40;y++)p(x,y,z,y<7?(y===6?BXWD+9:STONE):z===-11?(Math.abs(x)<=9&&y<22?AIR:Math.abs(x)<=11&&y<24?GOLDL:y<33?BXCO+4:Q):z===-13&&(Math.abs(x)>=6&&Math.abs(x)<=10&&y<22||y>17&&y<23&&Math.abs(x)<=10)?RWOOL:z===-40?(y<24?(y<13+Math.sin(x/4)*3?BXCO+7:BXCO+8):AIR):y===24&&z%6===0&&x%6===0?SEALAN:AIR);
  p.box(-24,6,-30,24,6,-29,BXWD+1);p.box(-9,6,-12,9,6,-11,BXWD+9);for(let x=-9;x<=9;x+=3)p(x,6,-12,SEALAN);p.chest(8,7,-20,5,2);p.chest(18,16,60,0,1);for(const s of[-1,1])for(let z=80;z<=92;z+=6){p.box(s*30,1,z,s*30,3,z,LPOST);p(s*30,4,z,LHEAD)}};
/* ---------- 聖母院 ---------- 全長 128、耳堂寬 48、中殿拱頂 33、屋脊 43、雙塔 69、尖塔 96；西側立面寬 41 */
const rpSg=(a,b,c)=>SGLASS+[2,0,2,1,2,3,0,2][(hash(a,b,c)*8)|0];
/* 玫瑰窗：q(橫, 直, 方塊) */
const rpRose=(q,r)=>{for(let a=-r-1;a<=r+1;a++)for(let b=-r-1;b<=r+1;b++){const d=Math.hypot(a,b);if(d>r+1.2)continue;const t=Math.atan2(b,a)/Math.PI*(r>5?8:6),k=Math.abs(t-Math.round(t))<.17*(3.4/Math.max(d,1.6));q(a,b,d>r+.2?SANDSTONE:d<1.2?SGLASS+1:Math.abs(d-r*.55)<.5||k&&d>2?PALE:SGLASS+(d>r*.55?(Math.round(t)&1?2:0):(Math.round(t)&1?0:2)))}};
RPB.nd=p=>{const K=PALE,D=SANDSTONE,C=RPCS,LD=BXCO+2,FL=(x,z)=>(x+z)&1?BXCO:BXCO+2,vt=a=>Math.round(33-a*a*.1),PR=x=>rpM(x+50,6)===0;
  // 中殿、詩班席和半圓形的東端：az 是離中軸的距離
  for(let x=-50;x<=64;x++)for(let z=-24;z<=24;z++){const ap=x>40,az=ap?Math.hypot(x-40,z):Math.abs(z),A=Math.round(az),tr=x>=4&&x<=18;if(A>23)continue;const ang=ap?Math.atan2(z,x-40)*24/Math.PI:0,pr=ap?Math.abs(rpM(ang,3)-1.5)>1.12:PR(x),bay=ap?Math.abs(rpM(ang,3)-1.5):Math.abs(rpM(x+50,6)-3);
    if(tr&&!ap)continue;
    if(A<=20){p(x,0,z,FL(x,z));for(let y=1;y<=33;y++)p(x,y,z,AIR)}
    if(A<7){const v=vt(az);p(x,v,z,pr||Math.abs(bay*2.2-(7-az)*.94)<.6?D:K);p(x,v+1,z,K);const h=43-Math.round(az*1.15);if(h>=v+2){p(x,h,z,LD);p(x,h-1,z,LD);if(A===0){p(x,h+1,z,rpM(x,2)?BXPN+1:LD)}}}
    else if(A===7){// 主牆：下面大拱廊、中間樓廊、上面高窗
      for(let y=1;y<=34;y++){let k=K;if(pr)k=y===10||y===17?C:D;else if(y<=10&&bay+Math.max(0,y-7)*.75<=2.4)k=AIR;else if(y>=12&&y<=15)k=ap?AIR:bay===0||bay===2?D:AIR;else if(y===11||y===17)k=C;else if(y>=19&&y<=30&&(ap?bay<.8:bay<=1&&!(y===30&&bay)))k=ap||bay===1?rpSg(x>>1,y>>1,z):D;p(x,y,z,k)}
      p(x,35,z,C);p(x,36,z,LD)}
    else if(A<=19){const v=A===13?9:A===8||A===12||A===14||A===18?9:10;p(x,v,z,pr?D:K);p(x,11,z,A<13?BXWD+9:K);if(A===13&&pr)for(let y=1;y<=9;y++)p(x,y,z,D);if(A===13){for(let y=11;y<=16;y++)p(x,y,z,pr?D:y===11||y===16?K:bay<=1?GLASS:K)}if(A<13)p(x,17+(A<10?1:0),z,LD);else if(A>13)p(x,12,z,LD)}
    else if(A===20){for(let y=0;y<=12;y++)p(x,y,z,pr?K:y>=3&&y<=8&&bay<=1.1?(ap||bay===1?rpSg(x>>1,y>>1,z>>1):D):y===12?C:K);p(x,13,z,pr?K:BXWA+3)}
    else if(pr&&!(tr)){const top=A===21?21:A===22?20:18;for(let y=0;y<=top;y++)p(x,y,z,y%7===6?C:K);if(A===22)for(let y=21;y<=26;y++)p(x,y,z,y<24?D:y<26?K:C)}
    // 飛扶壁：從外面的扶壁斜斜撐到主牆
    if(pr&&A>7&&A<22){const q=(A-7)/14.5,y=Math.round(30-q*q*10);p(x,y,z,K);p(x,y+1,z,D);if(A<10)p(x,y-1,z,K);if(A>7&&A<13&&A%3===0)p(x,y+2,z,AIR)}}
  // 耳堂：南北兩面各一扇直徑 13 的玫瑰窗
  for(let x=3;x<=19;x++)for(let z=-24;z<=24;z++){const a=Math.abs(x-11),b=Math.abs(z);p(x,0,z,FL(x,z));for(let y=1;y<=33;y++)p(x,y,z,AIR);if(b<=7&&a<=7){const v=Math.min(33,Math.round(34-Math.min(a,b)*.4));p(x,v,z,a===b?D:K);p(x,v+1,z,K)}else if(a<=7){p(x,vt(a),z,rpM(b-7,6)===0?D:K);p(x,vt(a)+1,z,K)}
    if(a>=7&&b>7){const o=a===8;for(let y=1;y<=35;y++){if(b<20&&y<=9&&b!==13&&b!==14&&b!==8)continue;p(x,y,z,y>=20&&y<=30&&rpM(b,6)===4&&b>10?rpSg(x,y>>1,z):o&&y%10===0?C:K)}}
    const m=Math.max(0,8-Math.min(a,99)),h=35+Math.round((8-a)*1.05);if(a<=8&&(b>7||a<b)){p(x,h,z,LD);p(x,h-1,z,LD)}
    if(b===24){for(let y=1;y<=h;y++)p(x,y,z,y===h?C:a===8?D:K)}
    if(b===7&&a===7)for(let y=1;y<=33;y++)p(x,y,z,D)}
  for(const s of[-1,1]){const Z=s*24;rpRose((a,b,k)=>{p(11+a,25+b,Z,k)},6);for(let x=5;x<=17;x++)for(let y=12;y<=16;y++)p(x,y,Z,x%2?D:rpSg(x,y>>1,s));for(let x=4;x<=18;x++){p(x,17,Z+s,C);p(x,11,Z+s,C);p(x,18,Z+s,BXWA+3)}for(let i=-6;i<=6;i++)for(let y=1;y<=10;y++){const q=Math.abs(i);if(rpAr(i,y,2,4,1))p(11+i,y,Z,AIR);else if(rpAr(i,y,4,5,1)){p(11+i,y,Z+s,D);p(11+i,y,Z,K)}else if(q<=5)p(11+i,y,Z+s,K)}for(let y=1;y<=8;y++)for(let i=-2;i<=2;i++)if(rpAr(i,y,2,4,1))p(11+i,y,Z+s,AIR);for(const e of[2,20]){p.box(e,1,Math.min(Z,Z+s),e,38,Math.max(Z,Z+s),K);p.cone(e,39,Z,1.4,6,K)}const R=[[0,39],[-2,37],[2,37],[0,37]];for(const[a,b]of R)p(11+a,b,Z,rpSg(a,b,s))}
  // 十字交會處的尖塔：木骨架包鉛皮，周圍站著銅綠色的使徒像
  p.disc(11,43,0,5,LD);for(let y=40;y<=54;y++){const r=y<45?4.4:3.4;p.disc(11,y,0,r,(a,c)=>{const e=Math.hypot(a,c)>r-1;return e?(y>46&&y<53&&!(Math.abs(a)===Math.abs(c)||a===0||c===0)?AIR:LD):null===1?0:AIR})}for(let y=55;y<=93;y++){const r=3.3*(1-(y-55)/39);p.disc(11,y,0,r,y%6===0?BXCO+1:LD);if(y%4===0&&r>1)for(const[a,c]of[[1,1],[1,-1],[-1,1],[-1,-1]])p(11+a*Math.ceil(r*.8),y,c*Math.ceil(r*.8),LD)}p.box(11,92,0,11,95,0,LD);p(11,96,0,GOLDL);p(10,94,0,GOLDL);p(12,94,0,GOLDL);
  for(const[a,c]of[[1,1],[1,-1],[-1,1],[-1,-1]])for(let i=0;i<3;i++)p.box(11+a*(5+i*2),43-i*2,c*(5+i*2),11+a*(5+i*2),45-i*2,c*(5+i*2),COPG);
  // 西側立面和雙塔
  for(let x=-64;x<=-50;x++)for(let z=-21;z<=21;z++){const b=Math.abs(z),but=b===21||b===20||b===7||b===8,fr=x<=-62,o=x===-64;for(let y=0;y<=43;y++){let k=null;const side=b>=20||x===-50||fr;if(y===0)k=FL(x,z);else if(!side){k=(y===22||y===36)?BXWD+9:b===7&&(y>1&&!(y<9&&x>-61&&x<-53))?K:AIR;if(y===22&&b<7)k=K}else{k=K;
        if(x===-50&&!o){k=b<7&&y<20?AIR:b>9&&b<18&&y<8?AIR:b<7&&y>22&&y<33?AIR:K}
        else if(b>=20){k=y>24&&y<33&&x>-60&&x<-54&&x%2?GLASS:K;if(y===22||y===36||y===16)k=C}
        else if(fr){if(y===16||y===21||y===35)k=o?C:K;else if(but)k=K;
          // 三座層層內縮的尖拱大門
          const c=b<7?0:14,r=b<7?5.2:4.6,h=b<7?7:6,i=z<0?z+c:z-c,n=x+64;if(y<16&&rpAr(i,y,r-n,h,1))k=y>h+1&&n===2?((i+y)&1?D:C):n===2&&Math.abs(i)<=2&&y<=6?AIR:n===2?(y>6?D:(i&1?D:K)):AIR;else if(y<15&&rpAr(i,y,r+1,h,1)&&o)k=D;
          // 國王廊：二十八尊雕像
          if(y>=17&&y<=20)k=o?(z&1?(y===20?D:AIR):D):n===1?(z&1&&y<20?(y===19?PALE:D):K):K;
          // 兩側的雙尖窗
          if(b>8&&b<20&&y>=23&&y<=33){const j=Math.abs(b-14);if(j<=4&&rpAr(j-2.2,y,1.6,30,1))k=o?AIR:n===1?rpSg(z,y>>1,3):AIR;else if(o&&j<=5)k=D}
          if(b<7&&y>=22&&y<=34&&n===2)k=AIR}}
      p(x,y,z,k)}
    // 大柱廊：一整排細長的柱子，後面是走道
    if(x===-64||x===-63)for(let y=37;y<=42;y++)p(x,y,z,o&&(z&1||but)?D:o&&y===42?C:AIR);if(x===-62&&b<20)for(let y=37;y<=42;y++)p(x,y,z,b<8?AIR:K);if(o||x===-50)p(x,43,z,C)
    p(x,43,z,b<8||o?C:K);if(b<8)p(x,42,z,K)}
  rpRose((a,b,k)=>{p(-63,28+b,a,k);if(k===SANDSTONE)p(-64,28+b,a,k)},5);for(let a=-6;a<=6;a++)for(let b=-6;b<=6;b++)if(Math.hypot(a,b)<=5.1)p(-64,28+b,a,AIR);p.box(-64,22,0,-64,24,0,D);p(-64,24,-1,D);p(-64,24,1,D);for(const z of[-7,-8,7,8,-20,-21,20,21])for(let y=1;y<=42;y++)if(y%21){p(-65,y,z,y%7===0?C:K);if(y<30)p(-66,y,z,K)}
  for(let z=-21;z<=21;z++){p(-65,16,z,C);p(-65,21,z,C);p(-65,35,z,C);p(-65,43,z,C);if(z%2===0){p(-65,22,z,BXWA+3)}p(-65,44,z,BXWA+3)}
  for(const s of[-1,1])for(let y=43;y<=69;y++)for(let x=-64;x<=-50;x++)for(let z=8;z<=21;z++){const a=Math.min(x+64,-50-x),b=Math.min(z-8,21-z),e=a===0||b===0;let k=AIR;if(e){const c=a===0?Math.abs(z-14.5):Math.abs(x+57);k=K;if(y===43||y===67)k=C;else if(y>=46&&y<=64&&(a===0?rpAr(c-2.8,y,1.5,61,1)&&c>1:rpAr(c-3,y,1.5,61,1)&&c>1))k=AIR;else if(y>=45&&y<=65&&(a===0?c<1:c===1||c===0))k=D;else if((a<2&&b<2)&&y%5===0)k=D}else if(y===43||y===68)k=y===68?LD:BXWD+9;else if(a===1&&b===1)k=K;if(y===69)k=e?((x+z)&1?BXWA+3:C):AIR;p(x,y,s*z,k)}
  for(const s of[-1,1])for(const x of[-65,-49])for(const z of[8,21]){for(let y=44;y<=68;y++)p(x,y,s*z,y%6===0?C:K);p(x,69,s*z,C);p(x-Math.sign(-57-x),66,s*z,DSTONE)}
  // 塔裡的大鐘
  for(const s of[-1,1]){p.box(-62,58,s*14,-52,58,s*14,LOG);for(const x of[-59,-55]){p(x,57,s*14,CHAIN);p(x,56,s*14,BELL)}}
  // 南塔裡的升降光柱：教堂地面 → 柱廊 → 塔頂
  p.box(-52,1,18,-52,69,18,GLIFT);p.box(-53,22,17,-51,22,19,BXWD+9);p(-52,22,18,GLIFT);p.box(-60,1,14,-52,2,14,AIR);p(-52,36,18,GLIFT);p(-52,43,18,GLIFT);p(-52,68,18,GLIFT);p.box(-62,37,12,-62,39,13,AIR);p.box(-52,44,-18,-52,69,-18,GLIFT);p.box(-52,44,8,-51,46,8,AIR);p.box(-58,44,-8,-56,46,-8,AIR);p.box(-58,44,8,-56,46,8,AIR);
  // 室內：長椅、祭壇、吊燈、玫瑰窗下的管風琴
  for(let x=-44;x<0;x+=2)for(const s of[-1,1])for(let z=2;z<=5;z++)p(x,1,s*z,BXWD+10,1);p.box(12,0,-3,18,1,3,PALE);p.box(14,2,-1,15,2,1,RPCS);p.box(11,1,-2,11,1,2,BXST+3,0);for(let x=22;x<=38;x++)for(const s of[-1,1]){p.box(x,1,s*6,x,3,s*6,BXWD+9);if(x&1)p(x,1,s*5,BXWD+10,s>0?3:2)}p.box(46,1,-1,46,2,1,PALE);p.box(46,3,0,46,7,0,GOLDL);p.box(46,5,-1,46,5,1,GOLDL);p(46,3,-2,LANTERN);p(46,3,2,LANTERN);
  for(let x=-44;x<=38;x+=12)if(x<2||x>20){p.box(x,17,0,x,vt(0)-1,0,CHAIN);for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])p(x+a,16,c,LANTERN);p(x,16,0,GOLDL)}for(let x=-41;x<=40;x+=6)for(const s of[-1,1])if(x<2||x>20){p(x,8,s*10,LANTERN);p(x,8,s*16,LANTERN)}
  for(let x=-47;x<=40;x+=6)if(x<2||x>19){p(x,vt(0),0,SEALAN);for(const s of[-1,1]){p(x,12,s*8,LANTERN);p(x,31,s*6,LANTERN)}}p(11,33,0,SEALAN);for(const z of[-17,17]){p(11,33,z,SEALAN);p(5,18,z,LANTERN);p(17,18,z,LANTERN)}for(let i=1;i<6;i++){const t=(i/6-.5)*Math.PI;p(40+Math.cos(t)*8,12,Math.sin(t)*8,LANTERN);p(40+Math.cos(t)*16,8,Math.sin(t)*16,LANTERN)}
  p.box(-51,20,-6,-49,20,6,BXWD+9);for(let z=-6;z<=6;z++){const h=22+Math.abs(z)%4+(Math.abs(z)>3?3:0);p.box(-50,21,z,-50,h,z,z%2?IRONBLK:BXCO+1);p(-49,21,z,BXPN+1)}
  for(let z=-3;z<=3;z++)p(-1,1,z*1,z===-3||z===3?CANDLE+3:AIR);p.chest(36,1,0,0,2);p.chest(-60,69,-17,1,1);p.chest(-60,69,17,1,2);
  // 查理曼騎馬像
  p.box(-84,1,22,-78,3,26,PALE);rpHorse(p,-81,4,24,COPG,-1)};
const rpT=thmAdd({k:'paris1',real:1,H:352,n:'真實比例・巴黎',sn:'巴黎地鐵票',d:'1 格就是 1 公尺：鐵塔、凱旋門、聖母院、羅浮宮和整片街屋',in:'這裡的一切都是真實大小',R:1150,G:RPG,sp:[0,150,0,.35],fb:BXCO+6,pad:4,col:rpCol,trees:rpTrees,
 marks:[{k:'eiffel',n:'艾菲爾鐵塔',h:'高 330 公尺，塔底正中央可以升上去',u:0,w:0,r:70,br:96,lod:2,a:[0,76]},
  {k:'iena',n:'耶拿橋',h:'長 155 公尺，鐵塔正北邊跨過塞納河，旁邊停著遊船',u:0,w:-200,r:30,br:100,a:[0,-84]},
  {k:'arc',n:'凱旋門',h:'高 50 公尺，十二條大道的中心，北側門柱裡可以上屋頂',u:202,w:-470,r:44,br:34,a:[34,0]},
  {k:'alex',n:'亞歷山大三世橋',h:'107 公尺的單一鋼拱，四根金色飛馬柱',u:400,w:-200,r:30,br:100,a:[0,-88]},
  {k:'conc',n:'協和廣場',h:'方尖碑連底座 33 公尺，香榭麗舍大道的東端',u:620,w:-470,r:42,br:70,a:[-20,0]},
  {k:'louvre',n:'羅浮宮',h:'玻璃金字塔底 35 公尺，裡面可以下到地下大廳',u:880,w:-435,r:60,br:140,a:[-40,0]},
  {k:'haus',n:'奧斯曼公寓',h:'香榭麗舍大道南側的紅色咖啡館，樓上七層都能走',u:333,w:-429,r:11,br:16,a:[5,-10]},
  {k:'inval',n:'榮軍院',h:'金色圓頂高 107 公尺，下面是拿破崙的石棺',u:400,w:330,r:60,br:140,a:[0,-101]},
  {k:'troc',n:'投卡德侯花園',h:'耶拿橋的北邊，從高台上正對鐵塔',u:0,w:-410,r:30,br:105,a:[0,20]},
  {k:'opera',n:'加尼葉歌劇院',h:'協和廣場北邊，金色群像和銅綠圓頂，裡面有大樓梯和紅絨觀眾席',u:620,w:-760,r:50,br:98,a:[0,90]},
  {k:'neuf',n:'新橋',h:'232 公尺長，巴黎現存最老的橋，跨過島的西端',u:812,w:-200,r:22,br:130,a:[0,0]},
  {k:'nd',n:'聖母院',h:'長 128 公尺，雙塔 69 公尺，南塔裡可以上塔頂',u:965,w:-200,r:52,br:92,lod:2,a:[-82,0]}],
 zone:(u,w)=>rpRiv(u,w)>0?'塞納河畔':Math.abs(w+470)<36&&u>300&&u<560?'香榭麗舍大道':rpIn(RPX[0],u,w)?'戰神廣場':'巴黎街頭',loot:()=>[[CROIS,2,5,.7],[EMERALD,3,8,.6],[GINGOT,2,6,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]],
 spawn:rpSpawn,onStamp(n,N){if(n===N){achieve('rpall');if(survival())thmGive(DIAMOND,6);toast('巴黎的名勝全部到過了！得到六顆鑽石',true)}},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#f4b88c',0,0,120,72);R('#f8d8b0',0,36,120,20);for(let i=0;i<10;i++){R(i%2?'#d8c8a8':'#e4d6b8',i*12,44+i%3*2,12,20);R('#5a6470',i*12,42+i%3*2,12,4)}R('#5078a8',0,62,120,10);g.fillStyle='#5a4638';g.beginPath();g.moveTo(60,2);g.lineTo(64,34);g.lineTo(82,62);g.lineTo(73,62);g.quadraticCurveTo(60,46,47,62);g.lineTo(38,62);g.lineTo(56,34);g.fill();R('#5a4638',50,32,20,3);R('#5a4638',46,46,28,3)}});
for(const m of rpT.marks)m.nf=1;for(const m of rpT.marks)if(RPB[m.k])m.build=RPB[m.k];
ACHV.push(['rpall','巴黎散步','在真實比例的巴黎，每個地標都到過']);
/* ---------- 鴿子和巴黎市民 ---------- */
Object.assign(MOBDEF,{
 rppig:{name:'巴黎鴿子',hp:5,w:.4,h:.45,speed:1.6,body:0x8890a0,drops:[[FEATHER,0,1]],sound:[320,280],use:rpCoo,steer:rpPigS,mk:({P2,m,mat,mats,pivot,legs,root})=>{const g=mat(0x4a7a70),k=mat(0x3a3e4a),r=mat(0xd86a50),w=mat(0xd8dce4);mats.push(g,k,r,w);boxM(.24,.24,.42,m,0,.26,0,root);boxM(.26,.14,.34,w,0,.33,-.04,root);boxM(.18,.06,.24,k,0,.28,-.3,root);for(const s of[-1,1]){const p=pivot(s*.07,.14,0);boxM(.04,.14,.04,r,0,-.07,0,p);legs.push(p)}const h=pivot(0,.36,.18);P2.head=h;boxM(.15,.12,.15,g,0,.02,0,h);boxM(.15,.14,.15,m,0,.14,.02,h);boxM(.05,.05,.1,k,0,.13,.14,h);for(const s of[-1,1])boxM(.02,.04,.04,r,s*.08,.17,.05,h)}},
 rpciv:{name:'巴黎市民',hp:20,w:.6,h:1.8,speed:1.2,body:0xf0c8a0,drops:[],sound:[440,520],use:rpHi,mk:({P2,m,mat,mats,pivot,legs,root})=>{const v=Math.random()*4|0,s=mat([0xf4f4f0,0xc0a070,0x2a3a5a,0x9a3040][v]),b=mat([0x24386a,0x8a6a48,0x1c2840,0x70202c][v]),t=mat([0x3a3a48,0x2c2c34,0x5a5a66,0x24243a][v]),k=mat([0x3a2418,0x8a5a2a,0x181410,0xb88a50][Math.random()*4|0]),r=mat([0xb02838,0x202030,0x8a2030,0x203050][v]),q=mat(0xd8a050);mats.push(s,b,t,k,r,q);for(const e of[-1,1]){const p=pivot(e*.14,.75,0);boxM(.24,.75,.26,t,0,-.37,0,p);legs.push(p);boxM(.18,.62,.22,s,e*.4,1.05,.06,root)}boxM(.58,.72,.32,s,0,1.1,0,root);if(!v)for(let i=0;i<4;i++)boxM(.6,.07,.34,b,0,.84+i*.17,0,root);boxM(.6,.14,.36,r,0,1.44,0,root);const h=pivot(0,1.48,0);P2.head=h;boxM(.46,.46,.44,m,0,.22,0,h);boxM(.5,.2,.48,k,0,.4,-.03,h);boxM(.6,.1,.58,r,.04,.52,0,h);boxM(.06,.08,.06,r,.04,.6,0,h);for(const e of[-1,1])boxM(.07,.08,.03,k,e*.11,.22,.23,h);boxM(.16,.04,.03,k,0,.1,.23,h);if(Math.random()<.4)for(const a of[-.06,.06]){const f=boxM(.08,.9,.08,q,.42+a,1.1,.3,root);f.rotation.x=.3}}}});
Object.assign(BCW,{rppig:'真實比例・巴黎的廣場',rpciv:'真實比例・巴黎的街上'});for(const k of['rppig','rpciv'])TAPFRIEND.add(k);
function rpCoo(mb){swing();mobSound(mb,1);mb.v.y=5;glowBurst(mb.p.x,mb.p.y+.5,mb.p.z,0xd8dce4,4,.6);toast(['鴿子歪著頭，以為你有麵包屑','咕咕！鴿子繞著你走了一圈'][Math.random()*2|0]);return true}
function rpHi(mb){swing();mobSound(mb,1);const d=ST.days||0;if(mb.got!==d&&ST.rpcr!==d&&survival()){mb.got=d;ST.rpcr=d;dirtySave=true;thmGive(CROIS,2);toast('「Bonjour！」市民分你兩個剛出爐的可頌',true);return true}toast(['「Bonjour！塔頂的風很大，記得抓好帽子。」','「香榭麗舍大道從凱旋門一路直直通到協和廣場。」','「聖母院的尖塔是照原來的樣子重建的，高 96 公尺。」','「金字塔底下還有一個大廳，別忘了下去看看。」','「亞歷山大三世橋只有一個拱，跨了 107 公尺。」','「晚上來看鐵塔，每一層都會亮燈。」'][Math.random()*6|0]);return true}
/* 人一靠近，鴿子就拍翅膀往反方向跳開 */
function rpPigS(mb,dt,dx,dy,dz,dist){if(dist<2.2&&!sneaking()){if(mb.ground)mb.v.y=5;return[Math.atan2(-dx,-dz),4]}return null}
function rpSpawn(){const u=P.p.x-THX,w=P.p.z-rpT.Z,n={};for(const m of mobs)n[m.type]=(n[m.type]||0)+1;const A=Math.random()*6.283,r=16+Math.random()*26,U=Math.floor(u+Math.cos(A)*r),W=Math.floor(w+Math.sin(A)*r),x=THX+U,z=rpT.Z+W;if(P.p.y>RPG+30||!loadedAt(x,z)||rpRiv(U,W)>-2)return;const y=chunks.get(K(x>>4,z>>4)).hmap[(x&15)+(z&15)*CS];if(y>RPG+2)return;const t=Math.random()<.55?'rppig':'rpciv';if((n[t]||0)>=(t==='rppig'?8:6))return;for(let i=0;i<(t==='rppig'?3:1);i++){const m=spawnMob(t,x+.5+i*.6,y+.05,z+.5+(i&1)*.7);if(m)m.home=[x+.5,y,z+.5]}}
/* ==================== 第二個世界：聖米歇爾山 ====================
   岩島周長約 960 公尺，教堂地面高 80 公尺，尖頂天使像 157 公尺，全部 1:1；地面 G=12 是退潮的沙灘。
   大街用一條折線描述，街道、兩旁房屋和山坡高度都從「離街道多遠、走了多長」算出來 */
const RMG=12,RMP=[[-38,132,1],[-30,120,2],[-8,113,4],[20,107,7],[48,94,12],[72,75,19],[88,52,26],[95,28,33],[92,8,39],[84,-6,44],[73,-6,48],[66,6,53],[58,16,58]];let rmM=null,rmL=0;
function rmPath(){rmM=new Map();let s=0;const D=26;for(let i=1;i<RMP.length;i++){const[a,b,c]=RMP[i-1],[d,e,f]=RMP[i],l=Math.hypot(d-a,e-b),n=Math.ceil(l*1.5);for(let k=0;k<n;k++){const q=k/n,u=a+(d-a)*q,w=b+(e-b)*q,h=c+(f-c)*q,S=s+l*q,nx=-(e-b)/l,nz=(d-a)/l;for(let x=Math.ceil(u-D);x<=u+D;x++)for(let z=Math.ceil(w-D);z<=w+D;z++){const r=Math.hypot(x-u,z-w);if(r>D)continue;const o=x*1000+z,m=rmM.get(o);if(!m||m[0]>r)rmM.set(o,[r,S,h,(x-u)*nx+(z-w)*nz>0?1:-1])}}s+=l}rmL=s;
  rmHs=new Float32Array(Math.ceil(s)+40);let t=0;for(let i=1;i<RMP.length;i++){const[a,b,c]=RMP[i-1],[d,e,f]=RMP[i],l=Math.hypot(d-a,e-b);for(let k=Math.ceil(t);k<=t+l;k++)rmHs[k]=c+(f-c)*(k-t)/l;t+=l}for(let k=Math.floor(t);k<rmHs.length;k++)rmHs[k]=58}
let rmHs=null;const rmAt=(u,w)=>{if(!rmM)rmPath();return rmM.get(u*1000+w)};
/* 天然岩石的高度；rmTt 是離中心的比例，1 是山腳 */
let rmTt=0;function rmNat(u,w){const z=w/(w<0?98:122),x=u/(u<0?142:150),a=Math.atan2(z,x),t=rmTt=Math.hypot(x,z)/(1+.05*Math.sin(a*3+1)+.03*Math.sin(a*7));if(t>=1)return 0;return Math.max(3,Math.min(71,77*(1-Math.pow(t,1.35))+Math.sin(u/7)*Math.cos(w/6)*2.2+Math.sin(u/3+w/4)*.8))}
/* 堤道：從南邊的陸地彎彎地接到城門 */
const rmDk=w=>-38-(w>150?(w-150)*(w-150)*.00055:0);
const rmHC=[BXWD+1,PALE,SANDSTONE,BXCO,PALE],RMDR=h=>h<.5?BXWD+9:BXWD+8;
/* 街屋的一柱：c 是離街邊的深度 0~8，x 是這一間裡的位置 0~6 */
function rmHouse(set,g,b,c,x,h,far){const n=h<.35?2:3,T=b+n*4,tim=(h*7%1)<.55,K=rmHC[h*5|0],W=c<1||c>=7.2||x===0,S=!far&&c<1;for(let y=g;y<b;y++)set(y,COBBLE);set(b,W?COBBLE:BXWD+9);
  for(let y=b+1;y<=T;y++){const f=(y-b-1)&3,q=(y-b-1)>>2;let k=AIR;if(f===3)k=W?(tim?BXWD+8:K):BXWD+9;else if(W){k=q===0?(h<.7?COBBLE:K):tim&&(x===0||x===3&&f===2||(x+f)%6===0)?BXWD+8:K;if(c<1||c>=7.2){if(q===0&&S)k=x===3?(f<2?AIR:k):(x===1||x===5)&&f?GLASS:k;else if((x===2||x===4||x===5&&q)&&f<2&&q)k=GLASS}}else if(q===0&&c>5&&x>1&&f<2&&h>.4)k=f?AIR:BARREL;else if(f===2&&x===3&&c>=3&&c<4)k=LANTERN;set(y,k)}
  const r=Math.floor(Math.min(c,7.9-c)*1.25+1);for(let y=T+1;y<T+r;y++)set(y,x===0?K:STONE);set(T+r,BXCO+2);if(x===6&&c>=3.5&&c<4.5)for(let y=T+r;y<T+r+3;y++)set(y,BRICK)}
function rmCol(u,w,set){const G=RMG;set(0,BEDROCK);const nat=rmNat(u,w),t=rmTt,P=t<1.12&&w<140?rmAt(u,w):null;
  if(t>=1.06||nat===0&&!(P&&P[0]<3)){// 沙灘、潮溝、堤道和岸上的草澤
    const m=Math.sin(u/61+w/140)*22+Math.sin(w/47)*14,ch=Math.abs(u+175+m-w*.12),wet=Math.sin(u/23+Math.sin(w/31)*2)*Math.cos(w/19-u/57)+Math.sin(u/9+w/13)*.18,mar=w>455+Math.sin(u/29)*16+Math.sin(u/11)*5;let h=G;
    if(mar)h=G+1;else if(ch<16)h=G-(ch<11?3:1);else if(wet>.72&&t>1.12)h=G-1;for(let y=1;y<h;y++)set(y,y>h-3?SAND:STONE);if(h<G){set(h,SAND);for(let y=h+1;y<G;y++)set(y,WATER);if(h===G-1){set(h,WATER);set(h-1,SAND)}}else set(h,mar?(ch<20?SAND:GRASS):SAND);
    const wl=t<1.14&&rmWall(u,w);if(w>128&&w<1000){const D=u-rmDk(w),a=Math.abs(D),y2=w<160?1:w<176?1+(w-160)/8:3;if(a<=6){const y=G+Math.floor(y2);for(let k=G+1;k<y;k++)set(k,w<176?PALE:AIR);if(w>=176&&a===5&&rpM(w,12)===0)for(let k=G-2;k<y;k++)set(k,BXCO+1);set(y,a<4?(w<176?PALE:BXWD+1):BXWD+9);if(y2%1>=.5&&w<176)set(y+1,BXSL+2);if(a===6&&w>140)set(y+1,BXPN+1)}}
    if(wl)rmWal(u,w,set,G,G);return}
  let h=nat,on=0,kind=0;if(P){const[r,s,ph,sd]=P,e=rpS(2.5,24,r);h=ph+(nat-ph)*e;if(r<=2.6){on=1;h=ph}}
  const F=Math.floor(h),g=G+F;for(let y=1;y<g-1;y++)set(y,STONE);set(g-1,STONE);
  if(on){set(g-1,STONE);set(g,hash(u,4,w)<.2?SBRICK:COBBLE);if(h-F>=.5&&F<58)set(g+1,SLAB_C);rmWall(u,w)&&P[1]>12&&rmWal(u,w,set,g,G);return}
  const steep=Math.sin(u/11+w/17)*Math.cos(w/9-u/13);set(g,h>66?STONE:steep>.35||t>.93?(steep>.1?STONE:MOSSY):MOSS);
  if(P&&P[1]>18&&P[1]<rmL-34&&t<.955){const[r,s,ph,sd]=P,L=Math.floor(s/7),x=Math.floor(s)%7,H=rmHs[Math.min(rmHs.length-1,L*7+3)],q=hash(L,sd*3+7,5),bk=r>=14.5;if(r>=3&&r<11&&!(sd<0&&L%9===5)){rmHouse(set,Math.min(g,G+Math.floor(H)),G+Math.floor(H),r-3,x,q,0);return}
    if(bk&&r<22.5&&t<.93&&hash(L,sd,9)<.8){const u0=rmHs[Math.min(rmHs.length-1,L*7+3)],hb=Math.floor(u0+(sd>0?-6:7));if(hb>2&&hb<56){rmHouse(set,Math.min(g,G+hb),G+hb,r-14.5,x,hash(L,sd,3),1);return}}}
  if(rmWall(u,w))rmWal(u,w,set,g,G)}
/* 城牆：從西南繞過南邊、東邊到東北，厚 3 公尺、高 13 公尺；頂上是走道 */
const RMT=[[-62,107],[-12,123],[44,113],[92,86],[126,54],[145,8],[128,-46],[84,-72]];
function rmWall(u,w){if(rmTw(u,w)<6.6)return 3;const a=Math.atan2(w/(w<0?98:122),u/(u<0?142:150));if(a>2.15||a<-1.0)return 0;return rmTt>.965&&rmTt<=1.045?rmTt>1.02?2:1:0}
const rmTw=(u,w)=>{for(const[a,b]of RMT){const r=Math.hypot(u-a,w-b);if(r<6.6&&!(a===128&&b===-46))return r}return 9};
function rmWal(u,w,set,g,G){if(Math.abs(u+38)<4&&w>100)return;const q=rmWall(u,w),o=q===2,T=G+13;if(q===3){const r=rmTw(u,w);for(let y=Math.min(g,G);y<=T;y++)set(y,r>5.4&&(y-G)%5===4?SANDSTONE:PALE);if(r>5.4&&rmTt>1.01){set(T+1,PALE);if((u+w)&1)set(T+2,PALE)}else if(r>5.4)set(T,PALE);return}for(let y=Math.min(g,G);y<=T;y++)set(y,o&&(y-G)%5===4?SANDSTONE:PALE);if(o){set(T+1,PALE);if((u+w)&1)set(T+2,PALE)}}
function rmTrees(u,w,put){if(w>470&&rpM(u,37)===5&&rpM(w,41)===9&&Math.abs(u-rmDk(w))>12){return}if(hash(u,7,w)>.028||w>20||u>90)return;const n=rmNat(u,w);if(rmTt>.94||n<5||n>58||Math.hypot(u,w)<62&&w>-50)return;const P=rmAt(u,w);if(P&&P[0]<24)return;rpTree(u,w,put,3+(hash(u,8,w)*3|0),RMG+Math.floor(n))}
const RMB={
/* ---------- 城門 ---------- 前門、吊橋和國王門 */
 gate(p){const K=PALE,D=SANDSTONE;for(const[z0,H]of[[6,9],[-4,15]])for(let x=-9;x<=9;x++)for(let z=z0-3;z<=z0;z++)for(let y=0;y<=H;y++){const op=rpAr(x,y-1,2.6,4)&&y>1,a=Math.abs(x);p(x,y,z,op?AIR:y===H?((x&1)?D:AIR):a===4?D:(y===6&&a>5&&a<8&&z===z0)?AIR:K)}
  for(const s of[-1,1])for(let y=0;y<=17;y++)p.disc(s*11,y,-6,4,(a,c)=>{const r=Math.hypot(a,c);return r>3?(y===17?((Math.round(a+c))&1?K:AIR):y%6===5&&(a===0||c===0)?AIR:y===13?D:K):y===0||y===12?BXWD+9:AIR});for(const s of[-1,1]){p.cone(s*11,18,-6,4.6,7,BXCO+2);p.lad(s*11+2,1,14,-6,1);p.box(s*11-1,13,-9,s*11+1,14,-9,AIR)}
  for(const s of[-1,1]){p.box(s*11-1,1,-3,s*11,3,-1,AIR);p.box(s*11-1,0,-3,s*11,0,0,COBBLE);p(s*11,10,-6,LANTERN);p(s*11,4,-6,LANTERN)}
  for(let x=-2;x<=2;x++)for(let y=6;y<=8;y++)if((x+y)&1)p(x,y,-6,BXPN+1);for(const x of[-6,6]){p(x,3,8,LOG);p(x,4,8,LANTERN)}p.box(-1,10,-3,1,12,-3,BXCO+9);p(0,11,-3,GOLDL);p(-7,1,3,FPOT);p.chest(-11,1,-8,5,1)},
/* ---------- 聖伯多祿小教堂 ---------- 大街中段，靠山的那一側 */
 rue(p){const K=PALE,D=SANDSTONE;// 門朝東對著大街，後半段嵌在山坡裡
  for(let x=-8;x<=22;x++)for(let z=-8;z<=8;z++){const a=Math.abs(z),q=x<13;if(!q&&a>5||x>20&&a>3)continue;for(let y=1;y<=17;y++)p(x,y,z,!q?AIR:a>6||x<-6?(y<13?COBBLE:AIR):AIR);p(x,0,z,COBBLE);p(x,-1,z,COBBLE);p(x,-2,z,COBBLE)}
  for(let x=-7;x<=12;x++)for(let z=-5;z<=5;z++){const a=Math.abs(z),f=a===5||x===-7||x===12;for(let y=0;y<=8+(5-a);y++)p(x,y,z,y===0?((x+z)&1?COBBLE:SBRICK):f?(a===5&&rpM(x,5)===0&&y>2&&y<7?rpSg(x,y,z):x===12&&rpAr(z,y,1.6,3)?AIR:x===12&&Math.hypot(z,y-8)<1.6?rpSg(1,y,z):rpM(x,5)===2||a===5&&x===12?D:K):AIR);p(x,9+(5-a),z,BXCO+2)}
  for(let y=1;y<=17;y++)for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++){const e=Math.max(Math.abs(a),Math.abs(c))===2;p(9+a,y,-7+c,e?(y>11&&y<16&&(a===0||c===0)?AIR:y===10||y===17?D:K):AIR)}p.cone(9,18,-7,3,9,BXCO+2);p(9,14,-7,BELL);
  for(let x=-2;x<10;x+=2)for(const s of[-1,1])for(let z=1;z<=3;z++)p(x,1,s*z,BXWD+10,0);p.box(-5,1,-1,-5,1,1,D);p(-5,2,0,GOLDL);for(let x=-5;x<12;x+=4){p(x,7,0,LANTERN);p(x,4,x&4?-4:4,LANTERN)}for(const z of[-5,5]){p(15,1,z,LPOST);p(15,2,z,LANTERN)}p(17,1,4,FPOT);p.chest(-5,1,3,1,1)},
/* ---------- 北塔和城牆 ---------- */
 ramp(p){const K=PALE,D=SANDSTONE;for(let y=-2;y<=20;y++)p.disc(0,y,0,8,(a,c)=>{const r=Math.hypot(a,c);return r>6.4?(y===20?((Math.round(a*2+c*2)>>1)&1?K:AIR):y===16?D:y%7===4&&(Math.abs(a)<1||Math.abs(c)<1)?AIR:K):y===0||y===7||y===13||y===19?(y===19?COBBLE:BXWD+9):y<0?COBBLE:AIR});
  p.lad(0,1,20,-6,0);p.box(-1,1,-7,1,20,-7,K);p(0,20,-6,LADDER,0);p.box(-17,5,1,-7,13,5,COBBLE);p.box(-17,14,1,-9,19,5,AIR);p.box(-9,14,2,-6,16,4,AIR);p.box(-9,13,2,-6,13,4,COBBLE);for(const y of[4,11,17])p(4,y,3,LANTERN);p.chest(4,14,-2,0,1);p.chest(-3,20,3,5,1);p.box(-2,14,-9,2,16,-6,(u,y,w)=>AIR);p.box(-1,13,-7,1,20,-7,K);p.lad(0,13,20,-6,0);for(const t of[[7,2],[5,6]])p.box(t[0]-1,14,t[1]-1,t[0]+1,16,t[1]+1,AIR)},
/* ---------- 修道院教堂 ---------- 地面高 80，全長約 95 公尺（含西側平台），尖頂天使像 157 */
 abbey(p){const K=PALE,D=SANDSTONE,C=RPCS,R=BXCO+2,Y=80,tn=(u,w)=>Math.floor(rmNat(u,w));
  // 平台和擋土牆：從岩石往上砌到 80
  const plat=(x0,z0,x1,z1,t)=>{for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const e=x===x0||x===x1||z===z0||z===z1,g=Math.min(tn(x,z),70);if(e)for(let y=g-3;y<t;y++)p(x,y,z,rpM(x+z,7)===0?D:y%8===0?D:K);else for(let y=g;y<t;y++)p(x,y,z,STONE);p(x,t,z,rpM(x,5)===0||rpM(z,5)===0?COBBLE:K);for(let y=t+1;y<t+4;y++)p(x,y,z,AIR)}};
  plat(-62,-13,-34,21,Y);plat(-34,-13,34,12,Y);plat(-34,11,3,21,Y);plat(-8,-21,8,21,Y);
  for(let x=-62;x<=-34;x++)for(const z of[-13,21])p(x,Y+1,z,K);for(let z=-13;z<=21;z++)p(-62,Y+1,z,K);for(let x=-34;x<=3;x++)p(x,Y+1,21,K);for(let z=-9;z<=20;z+=9)for(let y=40;y<Y;y++){if(y>tn(-63,z)-2){p(-63,y,z,D);p(-64,y<Y-6?y:Y-6,z,D)}}
  // 中殿、耳堂：羅馬式圓拱，木造的桶形天花板
  for(let x=-34;x<=8;x++)for(let z=-21;z<=21;z++){const a=Math.abs(z),tr=x>=-8;if(!tr&&a>10)continue;const pr=rpM(x+34,6)===0,f=((x&1)+(z&1))&1?BXCO+1:COBBLE;p(x,Y,z,f);if(!tr){
      const hi=a<=5?Y+18:Y+9;for(let y=Y+1;y<=hi;y++){let k=AIR;if(x===-34)k=a<6&&y<Y+16&&Math.hypot(z,y-Y-12)<2.6?rpSg(y,z,1):rpAr(z,y-Y,2.4,4)?AIR:a===5||a===10?D:K;else if(a===10)k=pr?D:Math.abs(rpM(x+34,6)-3)<1&&y>Y+3&&y<Y+7?rpSg(x,y>>1,a):K;else if(a===5){const b=rpM(x+34,6)-3;k=pr?D:y<=Y+8?(rpAr(b,y-Y,2.2,5)?AIR:K):y===Y+9||y===Y+13?C:y<Y+13?(Math.abs(b)===1&&y<Y+12?AIR:K):Math.abs(b)<1&&y<Y+17?GLASS:K}p(x,y,z,k)}
      if(a<5)p(x,Y+18+Math.round(Math.sqrt(25-a*a)*.7)-1,z,BXWD+9);if(a<=6)p(x,Y+25-a,z,R);if(a<=6&&a)p(x,Y+24-a,z,R);if(a>5)p(x,Y+15-a+4-(a>9?1:0),z,R);if(x===-34&&a<=5)for(let y=Y+18;y<Y+24-a;y++)p(x,y,z,K)}
    else{const b=Math.abs(x),cr=a<=7&&b<=7;for(let y=Y+1;y<=Y+18;y++){let k=AIR;if(a===21||b===8&&a>7)k=(b===8&&a===21)||rpM(a,6)===2?D:y>Y+7&&y<Y+15&&(a===21?Math.abs(b-3)<1:rpM(a,6)>=4)?rpSg(x,y>>1,z):K;else if(b===7&&a===7)k=D;p(x,y,z,k)}if(!cr){const q=b;if(q<8)p(x,Y+18+Math.round(Math.sqrt(Math.max(0,49-q*q))*.5),z,BXWD+9);p(x,Y+27-b,z,R);if(b)p(x,Y+26-b,z,R);if(a===21)for(let y=Y+18;y<Y+27-b;y++)p(x,y,z,K)}}}
  for(let x=-7;x<=7;x++)for(let y=1;y<=14;y++)if(rpAr(x,y,6,8)&&0)p(x,Y+y,0,AIR);
  // 哥德式詩班席：高 25，外圍飛扶壁和小尖塔
  for(let x=8;x<=36;x++)for(let z=-14;z<=14;z++){const ap=x>23,az=ap?Math.hypot(x-23,z):Math.abs(z),A=Math.round(az),ang=ap?Math.atan2(z,x-23)*14/Math.PI:0,b=ap?Math.abs(rpM(ang,2)-1)*3:Math.abs(rpM(x-8,5)-2.5),pr=ap?Math.abs(rpM(ang,2)-1)>.8:rpM(x-8,5)===0;if(A>13)continue;if(A<=11)p(x,Y,z,(x+z)&1?BXCO:BXCO+2);
      if(A<5){for(let y=Y+1;y<Y+25;y++)p(x,y,z,AIR);const v=Y+25-Math.round(az*az*.14);p(x,v,z,pr?D:K);p(x,v+1,z,K);p(x,Y+33-A,z,R);p(x,Y+32-A,z,R)}else if(A===5){for(let y=Y+1;y<=Y+26;y++){const q=y-Y;p(x,y,z,pr?D:q<9?(q<8||b<1?AIR:K):q===9||q===14?C:q<14?(b<.6?D:AIR):q<24&&b<2?rpSg(x>>1,y>>1,z):K)}p(x,Y+27,z,BXWA+3)}
      else if(A<=10){for(let y=Y+1;y<Y+9;y++)p(x,y,z,AIR);p(x,Y+9,z,K);p(x,Y+10,z,R)}else if(A===11)for(let y=tn(x,z)-3;y<=Y+11;y++){const q=y-Y;p(x,y,z,pr?D:q>2&&q<8&&b<1.6?rpSg(x>>1,y>>1,z>>1):q===0||q===10?C:q===11?BXWA+3:K)}
      else if(pr){for(let y=tn(x,z)-3;y<=Y+19;y++)p(x,y,z,y%7===0?C:K);if(A===12)for(let y=Y+20;y<=Y+25;y++)p(x,y,z,y<Y+23?D:BXWA+3)}if(pr&&A>5&&A<12){const y=Y+22-Math.round((A-5)*(A-5)*.12);p(x,y,z,K);p(x,y+1,z,D)}}
  // 鐘塔、尖頂和金色的聖米歇爾像
  for(let y=Y+18;y<=Y+40;y++)for(let x=-7;x<=7;x++)for(let z=-7;z<=7;z++){const a=Math.abs(x),b=Math.abs(z),e=a===7||b===7,c=a===7?b:a,q=y-Y;p(x,y,z,e?(a===7&&b===7||c===0?D:q===22||q===31||q===40?C:q>23&&q<30&&c>1&&c<5&&rpAr(c-3,q-23,1.4,4)?(q<25?K:AIR):q>32&&q<39&&c>1&&c<6&&c%2===0?AIR:K):q===18?null===0?K:BXWD+9:q===40?K:AIR)}
  for(const s of[-1,1])for(const t of[-1,1]){p.box(s*7,Y+41,t*7,s*7,Y+46,t*7,K);p(s*7,Y+47,t*7,COPG)}for(let k=-6;k<=6;k++)for(const s of[-7,7]){p(k,Y+41,s,BXWA+3);p(s,Y+41,k,BXWA+3);if(Math.abs(k)<4)for(let y=0;y<=4-Math.abs(k);y++){p(k,Y+42+y,s,K);p(s,Y+42+y,k,K)}}
  for(let y=Y+41;y<=Y+70;y++){const r=6*(1-(y-Y-41)/31),o=Math.round(r);for(let x=-o;x<=o;x++)for(let z=-o;z<=o;z++){const m=Math.max(Math.abs(x),Math.abs(z)),d=Math.abs(x)+Math.abs(z);if(d>o*1.55)continue;if(m===o||d>o*1.55-1.2)p(x,y,z,y%8===0?COPG:BXCO+2)}if(y%5===0)for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])p(a*(o+1),y,b*(o+1),COPG)}
  p.box(0,Y+70,0,0,Y+75,0,GOLDL);p(0,Y+74,1,GOLDL);p(0,Y+74,-1,GOLDL);p(0,Y+75,2,GOLDL);p(0,Y+75,-2,GOLDL);p(0,Y+76,-1,GOLDL);p(1,Y+74,0,GOLDL);p(0,Y+77,-1,IRONBLK);p(0,Y+76,0,GOLDL);
  // 室內
  for(let x=-30;x<-9;x+=2)for(const s of[-1,1])for(const z of[2,3])p(x,Y+1,s*z,BXWD+10,1);p.box(18,Y+1,-1,19,Y+1,1,D);p.box(20,Y+2,0,20,Y+4,0,GOLDL);p(20,Y+3,-1,GOLDL);p(20,Y+3,1,GOLDL);for(let x=-31;x<=20;x+=6){for(const s of[-1,1]){p(x,Y+6,s*7,LANTERN);p(x,Y+10,s*4,LANTERN)}}for(const z of[-16,16])for(const x of[-5,5])p(x,Y+10,z,LANTERN);p(0,Y+17,0,SEALAN);p(4,Y+12,0,LANTERN);p(-4,Y+12,0,LANTERN);
  // 鐘塔裡的升降光柱：教堂 → 鐘室平台
  p.box(6,Y+1,6,6,Y+40,6,GLIFT);p.box(4,Y+31,4,6,Y+31,6,BXWD+9);p(6,Y+31,6,GLIFT);p.chest(-4,Y+41,4,5,2);p.box(6,Y+41,6,6,Y+42,6,AIR);p.box(4,Y+41,5,5,Y+42,5,AIR);p(0,Y+36,0,BELL);p.box(-6,Y+38,0,6,Y+38,0,LOG);p(0,Y+37,0,CHAIN);
  // 南側的門、修士院長的住所
  p.box(-22,Y+1,10,-20,Y+3,10,AIR);p.box(-34,Y+1,-2,-34,Y+4,2,AIR);
  for(let x=-18;x<=46;x++)for(let z=22;z<=34;z++){const f=z===22||z===34,e=x===-18||x===46||x===14,g=Math.min(tn(x,z),66),T=Y+(x<14?3:-3);for(let y=g-3;y<=T;y++){const q=rpM(y,6);let k=STONE;if(f||e){k=rpM(x+18,8)===0&&f?D:K;if(q===0)k=D;else if(f&&y>58&&q>1&&q<5&&rpM(x+18,4)===2)k=GLASS}else if(y>=54)k=q===0?BXWD+9:q===4&&x%7===0&&z===28?LANTERN:AIR;p(x,y,z,k)}if(z===34&&rpM(x+18,8)===0)for(let y=tn(x,36)-3;y<T-8;y++){p(x,y,35,D);p(x,Math.min(y,T-14),36,D)}const h=Math.round((6.5-Math.abs(z-28))*1.4);p(x,T+1+h,z,R);p(x,T+h,z,R);if(e)for(let y=T;y<T+1+h;y++)p(x,y,z,K);if(rpM(x,24)===7&&z===28)p.box(x,T+h,z,x,T+h+5,z,K)}
  // 內部大階梯：兩面高牆之間從 58 爬到 80
  for(let x=3;x<=47;x++)for(let z=12;z<=21;z++){const v=Y-(x-3)*.5,F=Math.max(58,Math.floor(v)),w=z===12||z===21;for(let y=Math.min(tn(x,z),F)-2;y<=F;y++)p(x,y,z,w?K:COBBLE);if(w){for(let y=F+1;y<=F+5;y++)p(x,y,z,y===F+5?D:K);continue}for(let y=F+1;y<=Y+12;y++)p(x,y,z,AIR);if(v-F>=.5)p(x,F+1,z,SLAB_C)}for(let x=18;x<42;x+=12)for(let z=13;z<=20;z++){const h=Math.floor(Y-(x-3)*.5)+8;for(let k=0;k<3;k++)p(x+k,h,z,K)}
  // 門樓：兩座圓塔夾著拱門
  for(let x=46;x<=54;x++)for(let z=9;z<=23;z++)for(let y=54;y<=72;y++){const i=z-16,op=y>58&&rpAr(i,y-58,2.6,5);p(x,y,z,y===58&&Math.abs(i)<4?COBBLE:op?AIR:y===72?((x+z)&1?K:AIR):y===66?D:K)}for(const s of[-1,1])for(let y=50;y<=77;y++)p.disc(55,y,16+s*6,3,y===77?((y+s)&1?K:D):y%6===0?D:K);for(const s of[-1,1])p.cone(55,78,16+s*6,3.4,6,R);p(52,64,16,LANTERN);
  for(let x=55;x<=61;x++)for(let z=13;z<=19;z++){p(x,58,z,COBBLE);p(x,57,z,STONE);for(let y=59;y<66;y++)p(x,y,z,AIR)}p.chest(-58,Y+1,-10,5,1);p.chest(20,Y+1,-7,5,1)},
/* ---------- 奇蹟樓 ---------- 北面三層：修道院迴廊、食堂，下面是騎士廳和賓客廳 */
 merv(p){const K=PALE,D=SANDSTONE,C=RPCS,R=BXCO+2,Y=80,tn=(x,z)=>Math.floor(rmNat(x-30,z-34));// 地標中心 (-30,-34)
  const X0=-16,X1=56,Z0=-14,Z1=12,mid=16;for(let x=X0;x<=X1;x++)for(let z=Z0;z<=Z1;z++){if(x>mid&&z>2)continue;const zb=x>mid?2:Z1,e=x===X0||x===X1||z===Z0||z===zb||x===mid,m=rpM(x-X0,6);for(let y=Math.min(tn(x,z),44)-3;y<=Y;y++){let k=null;const lv=y===46||y===62||y===Y;if(e){k=m===0?D:K;if(lv)k=C;else if(z===Z0&&(y>50&&y<57||y>66&&y<76)&&m>2&&m<5)k=y===56||y===75?(m===3?GLASS:K):GLASS}else if(lv)k=y===Y?COBBLE:((x>>1)+(z>>1))&1?BXCO+1:COBBLE;else if(y>46){const pc=m===0&&rpM(z-Z0,6)===0,b=Math.min(Math.abs(m-3),3)+Math.min(Math.abs(rpM(z-Z0,6)-3),3),top=y>62?Y:62;k=pc?D:y>top-2-(b>3.5?(b-3)*1.3:0)&&b>3.5?K:y===top-1?K:AIR}else k=STONE;p(x,y,z,k)}
     if(z===Z0&&m===0)for(let i=1;i<=3;i++)for(let y=tn(x,z-i)-3;y<=Y-6*(i-1);y++)p(x,y,z-i,y===Y-6*(i-1)?C:K)}
  for(let x=X0+3;x<X1;x+=6)for(const y of[58,75])for(const z of[-8,-2])if(x!==mid)p(x,y,z,LANTERN);p.box(mid,47,-6,mid,50,-4,AIR);p.box(mid,63,-6,mid,66,-4,AIR);
  // 迴廊：中間是花園，四周細柱拱廊
  for(let x=X0;x<=mid;x++)for(let z=Z0;z<=Z1;z++){const a=Math.min(x-X0,mid-x),b=Math.min(z-Z0,Z1-z),m=Math.min(a,b);for(let y=Y+1;y<=Y+9;y++)p(x,y,z,AIR);if(m>5){p(x,Y,z,GRASS);if(m===6)p(x,Y+1,z,(x+z)%7===0?AIR:PINE);else if((x*5+z*3)%11===0)p(x,Y+1,z,[FLOWER_R,FLOWER_Y,FLOWER_B][(x+z+90)%3]);continue}p(x,Y,z,(x+z)&1?TERRA+2:COBBLE);if(m===0){for(let y=Y+1;y<=Y+5;y++)p(x,y,z,z===Z0&&rpM(x-X0,6)===3&&y>Y+1&&y<Y+5||x===X0&&Math.abs(z)<4&&y>Y+1&&y<Y+5&&z%2===0?GLASS:K)}else if(m===5){p(x,Y+1,z,D);const c=a===5?z:x;for(let y=Y+2;y<=Y+4;y++)p(x,y,z,c&1||a===b?(y===Y+4?C:BXCO+(y===Y+4?0:11)*0):AIR);p(x,Y+5,z,C)}if(m<=5)p(x,Y+6+(m<3?m:5-m),z,R);if(m>0&&m<5&&m!==2.5)p(x,Y+5+(m<3?m:5-m),z,BXWD+9)}
  p.box(-1,Y+1,-9,1,Y+1,-9,AIR);p.box(-1,Y+1,-8,1,Y+1,-8,AIR);p(0,Y+1,-9,AIR);for(const[x,z]of[[0,-11],[0,9],[-13,0],[13,0],[-12,-11],[12,-11],[-12,9],[12,9]])p(x,Y+5,z,LANTERN);
  // 食堂：長 38，兩排細長的窗和木造拱頂
  for(let x=mid;x<=X1;x++)for(let z=Z0;z<=2;z++){const b=Math.abs(z+6),e=b===8||x===mid||x===X1;for(let y=Y+1;y<=Y+9;y++)p(x,y,z,e?(b===8?(rpM(x,2)===0&&y>Y+2&&y<Y+8?GLASS:K):K):AIR);for(let y=Y+10;y<=Y+17;y++){const r=Math.hypot(b,y-Y-9);if(r<=8.4)p(x,y,z,x===mid||x===X1?K:r>7?BXWD+9:AIR)}const h=Y+19-b;p(x,h,z,R);if(b)p(x,h-1,z,R)}
  p.box(mid,Y+1,-8,mid,Y+3,-6,AIR);for(let x=mid+4;x<X1-3;x++)for(const z of[-11,-1])if(x%7){p(x,Y+1,z,BXWD+9);p(x,Y+1,z<-5?-13:1,BXWD+10,z<-5?3:2)}for(let x=mid+6;x<X1-3;x+=6)for(const z of[-11,-1])p(x,Y+2,z,x%7?LANTERN:AIR);for(let x=mid+3;x<X1;x+=5){p(x,Y+8,-6,LANTERN);p(x,Y+6,-13,LANTERN);p(x,Y+6,1,LANTERN)}
  // 光柱：迴廊 → 騎士廳 → 地窖；南側通往教堂北耳堂
  p.box(14,47,10,14,Y+1,10,GLIFT);p.box(14,Y+2,10,14,Y+3,10,AIR);p.box(20,Y,3,24,Y,14,COBBLE);p.box(20,Y+1,3,24,Y+4,14,AIR);for(let z=3;z<=14;z++)for(const x of[19,25]){for(let y=tn(x,z)-2;y<=Y+4;y++)p(x,y,z,K)}for(let x=19;x<=25;x++)for(let z=3;z<=14;z++){p(x,Y+5,z,R);for(let y=Math.min(tn(x,z),70);y<Y;y++)if(x>19&&x<25)p(x,y,z,STONE)}p.box(21,Y+1,2,23,Y+3,2,AIR);p.box(21,Y+1,13,23,Y+3,15,AIR);p(22,Y+4,8,LANTERN);
  p.chest(X1-2,Y+1,-6,0,2);p.chest(-13,63,-11,5,2);p.chest(50,47,-11,5,1)}};
const rmT=thmAdd({k:'msm1',real:1,H:192,n:'真實比例・聖米歇爾山',sn:'朝聖者貝殼',d:'退潮沙灘上的岩島，尖頂高 157 公尺',in:'沿著堤道往前走，那座山就是修道院',R:620,G:RMG,sp:[rmDk(330)|0,330,0,.12],fr:[(rmDk(330)|0)+14,338],fb:PALE,pad:4,col:rmCol,trees:rmTrees,
 marks:[{k:'gate',n:'前門和國王門',h:'堤道的盡頭，走進去就是大街',u:-38,w:128,r:12,br:22,a:[0,14]},
  {k:'rue',n:'聖伯多祿小教堂',h:'沿著大街往上走到一半，門口朝著街',u:66,w:44,g:RMG+28,r:11,br:26,a:[17,0,1.02]},
  {k:'ramp',n:'北塔',h:'城牆的東北角，塔頂看得到整片海灣',u:128,w:-46,r:10,br:20,a:[-13,3,14.02]},
  {k:'abbey',n:'修道院教堂',h:'大街盡頭再爬完大階梯，地面高 80 公尺',u:0,w:0,r:34,br:72,lod:2,a:[-50,0,81.02]},
  {k:'merv',n:'奇蹟樓',h:'教堂北側：迴廊、食堂和下面的騎士廳',u:-30,w:-34,r:14,s:16,y:46,br:66,lod:2,a:[-13,0,81.02]}],
 zone:(u,w)=>{const n=rmNat(u,w);if(n>0){const P=rmAt(u,w);return P&&P[0]<12?'大街':'岩島'}return w>455?'鹽草地':Math.abs(u-rmDk(w))<8&&w>128?'堤道':'退潮的沙灘'},
 loot:()=>[[CROIS,2,5,.6],[EMERALD,3,8,.6],[GINGOT,2,6,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]],spawn:rmSpawn,
 onStamp(n,N){if(n===N){achieve('rmall');if(survival())thmGive(DIAMOND,6);toast('聖米歇爾山走遍了！得到六顆鑽石',true)}},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#9cc8f0',0,0,120,72);R('#e8e0d0',0,34,120,20);R('#d8c090',0,54,120,18);R('#7aa8c8',10,58,40,3);R('#7aa8c8',70,63,34,3);const T=(c,...q)=>{g.fillStyle=c;g.beginPath();g.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=2)g.lineTo(q[i],q[i+1]);g.fill()};T('#6a7a58',22,54,40,34,60,26,82,34,100,54);R('#b8a888',26,48,72,6);for(let i=0;i<9;i++){R('#d8ccb4',40+i*6,42-i%3*2,5,7);R('#5a6470',40+i*6,40-i%3*2,5,3)}R('#c8bca4',46,22,30,12);R('#5a6470',46,20,30,3);R('#c8bca4',57,12,7,12);T('#5a6470',57,12,60.5,0,64,12);R('#f0c040',60,0,1,3);R('#a08868',56,54,8,18)}});
for(const m of rmT.marks){m.nf=1;if(RMB[m.k])m.build=RMB[m.k]}
ACHV.push(['rmall','朝聖之路','在真實比例的聖米歇爾山，每個地標都到過']);
/* 鹽草地上的羊 */
function rmSpawn(){const u=P.p.x-THX,w=P.p.z-rmT.Z,n={};for(const m of mobs)n[m.type]=(n[m.type]||0)+1;const A=Math.random()*6.283,r=16+Math.random()*28,U=Math.floor(u+Math.cos(A)*r),W=Math.floor(w+Math.sin(A)*r),x=THX+U,z=rmT.Z+W;if(!loadedAt(x,z))return;const y=chunks.get(K(x>>4,z>>4)).hmap[(x&15)+(z&15)*CS],t=W>478?'sheep':rmNat(U,W)>0?'rpciv':'rppig';if(t==='rppig'&&getBlock(x,y-1,z)!==SAND||t==='rpciv'&&!(rmAt(U,W)&&rmAt(U,W)[0]<2.5)||(n[t]||0)>=6)return;const m=spawnMob(t,x+.5,y+.6,z+.5);if(m)m.home=[x+.5,y,z+.5]}
/* ---------- 巴黎的遠景 ---------- 引擎的遠景每 8 格取一點、中間拉成斜坡，街屋會變成山；這裡改成每 4 格一塊，屋頂、立面和行道樹都是直的 */
const rpFar=(u,w)=>{// 高度、頂面方塊、立面方塊
  if(rpIn(RPX[0],u,w)){const a=Math.abs(u);if(w>74&&w<550&&(a>=36&&a<=58||a>=99&&a<=111))return[9,LEAVES,LEAVES]}else if(rpIn(RPX[1],u,w)){const a=Math.abs(u);if(w<-306&&!(w<-376&&a<84)&&(a>=28&&a<=32||a>=54&&a<=58||a>=80&&a<=84||a>=96))return[9,LEAVES,LEAVES]}
  else if(rpIn(RPX[2],u,w)){const a=Math.abs(w+470);if(u>690&&u<756&&a>28&&a<92&&u%11<6)return[8,LEAVES,LEAVES]}else if(rpIn(RPX[3],u,w));else if(rpIn(RPX[4],u,w)){const a=Math.abs(u-400);if(a>=60&&a<=91&&w>-92&&w<220)return[9,LEAVES,LEAVES]}
  else{const a=Math.abs(w+470);if(a<=31&&a>=18&&Math.hypot(u-RPA[0],w+470)>122)return[9,LEAVES,LEAVES];const r=rpRiv(u,w);if(r<0&&!rpIs){if(r<=-1&&r>-5)return[9,LEAVES,LEAVES];if(rpCity(u,w)){const d=rpDD;if(d>=-1&&d<13)return[27,BXCO+2,SANDSTONE]}else if(rpDD>4)return[8,LEAVES,LEAVES]}}
  let y=0,b=GRASS;rpCol(u,w,(Y,k)=>{if(Y>=y&&k!==AIR&&k!==BXWA+3){y=Y;b=k}});return[y-RPG,b,PALE]};
const rpFw=new Map();
const rmFar=(u,w)=>{let y=0,b=SAND,c=STONE;rmCol(u,w,(Y,k)=>{if(Y>=y&&k!==AIR&&k!==BXPN+1&&k!==SLAB_C){if(Y>y)c=b;y=Y;b=k}});return[y-RMG,b,c===GRASS||c===DIRT||c===BEDROCK||c===SAND?STONE:c]};
{const f=fvLand;fvLand=function(T,a0,b0,n){if(!rpFw.has(T))return f(T,a0,b0,n);const rpFar=rpFw.get(T),PT=T===rpT,s=4,N=n*2,G=T.G,C=[],p=[],c=[],ix=[],W=N+2;if(Math.hypot(Math.max(0,Math.abs(a0+n*4)-n*4),Math.max(0,Math.abs(b0+n*4)-n*4))>T.R+128)return;
  for(let j=-1;j<=N;j++)for(let i=-1;i<=N;i++)C.push(rpFar(a0+i*s+2,b0+j*s+2));const at=(i,j)=>C[(j+1)*W+i+1],
  quad=(v,k,m,q)=>{const o=p.length/3,t=fvCol(k,q);for(const e of v)p.push(e);for(let e=0;e<4;e++)c.push(t[0]*m,t[1]*m,t[2]*m);ix.push(o,o+1,o+2,o,o+2,o+3)};
  for(let j=0;j<N;j++)for(let i=0;i<N;){const A=at(i,j);let e=i+1;while(e<N&&at(e,j)[0]===A[0]&&at(e,j)[1]===A[1])e++;const y=G+A[0]+(A[1]===WATER?.85:1),x=a0+i*s,X=a0+e*s,z=b0+j*s;quad([x,y,z,x,y,z+s,X,y,z+s,X,y,z],A[1],1,0);i=e}
  // 立面：街屋下面是石牆、中間兩道窗影、上面是鋅板
  const side=(H,L,B,x,z,X,Z,m)=>{if(H<=L)return;const y0=G+L+1,y1=G+H+1,V=(a,b,k,q)=>quad([x,a,z,x,b,z,X,b,Z,X,a,Z],k,q,1);if(!PT||H<20){V(y0,y1,B,m);return}V(y0,G+6,B,m*.62);V(G+6,G+23,B,m*.9);V(G+23,y1,BXCO+2,m*.9)};
  for(const[di,dj,m]of[[1,0,.8],[-1,0,.8],[0,1,.7],[0,-1,.7]])for(let j=0;j<N;j++)for(let i=0;i<N;){const run=(i,j)=>{const a=at(i,j),b=at(i+di,j+dj);return a[0]>b[0]?(a[0]*1000+b[0]+20)*2000+a[2]:0},v=dj?run(i,j):run(j,i);let e=i+1;if(!v){i=e;continue}while(e<N&&(dj?run(e,j):run(j,e))===v)e++;const[I,J]=dj?[i,j]:[j,i],A=at(I,J),B=at(I+di,J+dj);
    if(dj){const z=b0+(J+(dj>0?1:0))*s;side(A[0],B[0],A[2],a0+i*s,z,a0+e*s,z,m)}else{const x=a0+(I+(di>0?1:0))*s;side(A[0],B[0],A[2],x,b0+i*s,x,b0+e*s,m)}i=e}
  if(ix.length)fvMk(p,c,ix)}}
rpFw.set(rpT,rpFar);rpFw.set(rmT,rmFar);
