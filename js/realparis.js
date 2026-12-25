'use strict';
/* 真實比例：巴黎。1 格 = 1 公尺，地面 G=20（河面低 7 公尺），全部照實際尺寸，只有地標之間的距離縮短。
   艾菲爾鐵塔 330／腳距 125；凱旋門 高 50 寬 45 深 22；聖母院 128×48、塔 69、尖塔 96；羅浮宮金字塔 底 35 高 21.6；
   耶拿橋 155×35；亞歷山大三世橋 160×40；新橋 232×22；協和廣場方尖碑 連底座 33；奧斯曼街屋 7 層約 27 公尺高。
   方向跟真的一樣：u 往東、w 往南，鐵塔在左岸，凱旋門、香榭麗舍大道、協和廣場、羅浮宮在右岸同一條軸線上，聖母院在西堤島 */
const RPG=20,rpS=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
/* ---------- 塞納河 ---------- 傳回離河堤的距離：正的在河裡，負的在岸上；rpIs=1 是西堤島的岸 */
let rpIs=0;
const rpMid=u=>-200+(u<-150?(u+150)*(u+150)*.0007:0);
function rpRiv(u,w){rpIs=0;const k=u<-150?1/Math.hypot(1,.0014*(u+150)):1,x=(w-rpMid(u))*k;if(x>130||x<-130)return 130-Math.abs(x)-52;const b=u>740?rpS(740,830,u)*(1-rpS(1110,1200,u)):0,r=Math.min(x+78+44*b,78+27*b-x);
  if(b>0&&r>0){const q=(u-965)/168;if(Math.abs(q)<1){const i=62*Math.sqrt(1-q*q*q*q)-Math.abs(x);if(-i<r){rpIs=1;return-i}}}return r}
/* ---------- 街區 ---------- 每個街廓一塊，中間是馬路；凱旋門四周有十二條放射大道 */
const RPU=[[-1300,-1240],[-1224,-1148],[-1132,-1056],[-1040,-964],[-934,-858],[-842,-766],[-750,-674],[-644,-568],[-552,-476],[-460,-384],[-354,-286],[-270,-194],[-178,-118],[-102,-8],[8,102],[118,194],[210,286],[302,378],[422,480],[496,548],[564,640],[656,732],[762,838],[854,930],[946,1022],[1038,1114],[1130,1206],[1222,1300]],
 RPW=[[-1300,-1240],[-1224,-1160],[-1144,-1080],[-1050,-986],[-970,-906],[-890,-826],[-796,-732],[-716,-652],[-622,-581],[-565,-505],[-435,-375],[-359,-290],[-100,-34],[-18,42],[58,118],[148,212],[228,292],[322,386],[402,466],[482,546],[576,640],[656,720],[736,800],[830,894],[910,974],[990,1054],[1084,1148],[1164,1228],[1240,1300]],
 RPX=[[-118,118,-122,560],[-118,118,-450,-270],[548,760,-565,-270],[760,1012,-565,-270],[322,478,-122,240]],// 空地：戰神廣場、投卡德侯、協和廣場與杜樂麗、羅浮宮、榮軍院前庭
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
    set(G+5,CSAND);for(let y=6;y<=21+cut;y++){const f=(y-6)&3,n=y-6>>2;let b=K;if(bay&&f<3)b=f===0&&n!==1&&n!==3?BXPN+1:AIR;else if(x===0)b=K===PALE?SANDSTONE:PALE;else if(f===3&&(bay||n===3))b=CSAND;set(G+y,b)}
    set(G+22+cut,K);if(x%6===4){set(G+23+cut,BXCO+2);set(G+24+cut,GLASS);set(G+25+cut,GLASS);set(G+26+cut,BXCO+2)}else if(x%6===3||x%6===5)for(let y=23;y<=25;y++)set(G+y+cut,PALE);else set(G+23+cut,BXPN+1);return}
  for(let y=1;y<=4;y++)set(G+y,back?((s+30)%5===2&&y===2?GLASS:K):x===0?K:!shop?STONE:d>=9&&d<10&&x>2&&x<15&&x!==8?(y===1?BXWD+9:AIR):d>=11&&x%4?(y<4?BOOKSH:AIR):x===1&&y<3&&d>3&&d<9?BARREL:AIR);
  set(G+5,shop&&x%5===2&&(d|0)%4===2&&!back?GLOW:K);
  const win=bay&&d<2;for(let y=6;y<=22+cut;y++){const f=(y-6)&3;set(G+y,back?((s+30)%3===1&&f<2?GLASS:K):win&&f<3&&y<22?GLASS:bay&&d<3&&f<3?(hash(s,y>>2,E+L)<.2?LITW:hash(s,y>>2,E)<.6?WOOL:BXCO+3):STONE)}
  const e=Math.min(d-1,12.5-d),H=e<1?26:e<3?27:28;for(let y=23;y<=H;y++)set(G+y+cut,BXCO+2);if(e<1&&x%6===4&&d<2){set(G+24+cut,WOOL);set(G+25+cut,WOOL)}
  if(x===0&&d>=4&&d<9){for(let y=H+1;y<=31;y++)set(G+y+cut,BRICK);set(G+32+cut,(d|0)&1?TERRA:AIR)}}
/* ---------- 一柱地面 ---------- */
const rpIn=(r,u,w)=>u>=r[0]&&u<=r[1]&&w>=r[2]&&w<=r[3];
function rpCol(u,w,set){const G=RPG,r=rpRiv(u,w),is=rpIs;set(0,BEDROCK);
  if(r>=0){const lo=is?0:r<12?1:0;const m=rpM(u-40,130);if(r<1){for(let y=1;y<G;y++)set(y,y>G-6&&y%2?SANDSTONE:PALE);set(G,CSAND);if(is||m<11||m>13)set(G+1,BXWA+3);return}
    if(lo){for(let y=1;y<G-6;y++)set(y,y>G-10?PALE:STONE);set(G-6,r>=11?PALE:COBBLE);if(r<4&&m<13){for(let k=0;k<m>>1&&k<6;k++)set(G-5+k,PALE);if(m&1&&m<12)set(G-5+(m>>1),BXSL+2)}return}
    for(let y=1;y<G-12;y++)set(y,y>G-14?SAND:STONE);for(let y=G-12;y<=G-7;y++)set(y,WATER);return}
  for(let y=1;y<G;y++)set(y,y>G-3?DIRT:STONE);
  if(is){// 西堤島：教堂廣場鋪石板，東邊和岸邊是小公園
    set(G,u>850&&u<1034&&w>-248&&w<-168?((u+w)&7&&(u-w)&7?PALE:BXCO+1):r>-8?BXCO+1:GRASS);return}
  const ok=rpCity(u,w),d=rpDD,s=rpSS,E=rpEE;
  if(ok&&d>=-1.01){if(d<0)set(G,BXCO+1);else if(d>=13)set(G,hash(u,3,w)<.12?MOSSY:COBBLE);rpHouse(u,w,d,s,E,set);return}
  // 戰神廣場
  if(rpIn(RPX[0],u,w)){const a=Math.abs(u);if(w<-96){set(G,a<18||w>-118&&w<-104?ROAD:BXCO+1);return}if(w>=552){set(G,ROAD);return}const cr=(w+4000)%130;set(G,a<30&&w>72&&cr>14?(a<28?GRASS:BXCO+1):a>64&&a<98&&cr>10?GRASS:a>=112?BXCO+1:SAND);return}
  if(rpIn(RPX[1],u,w)){const a=Math.abs(u);set(G,w>-300&&w<-280?ROAD:a<20?PALE:a>104?BXCO+1:(a+w*0)%26<4||((w+900)%34)<4?SAND:GRASS);return}
  if(rpIn(RPX[2],u,w)){const z=w+470,a=Math.abs(z);if(u<684){const c=Math.hypot(u-620,z);set(G,a<14&&c>44||Math.abs(u-620)<12&&c>44?ROAD:c<44&&c>41?CSAND:((u+w)&3)===0?BXCO+1:((u>>2)+(w>>2))&1?PALE:COBBLE);return}
    set(G,a<14?SANDSTONE:a>78?GRASS:Math.hypot(u-722,z)<22?SANDSTONE:((u%22)<4||a%20<4)?SANDSTONE:GRASS);return}
  if(rpIn(RPX[3],u,w)){set(G,((u&7)===0||(w&7)===0)?BXCO+1:PALE);return}
  if(rpIn(RPX[4],u,w)){const a=Math.abs(u-400);set(G,a<11?ROAD:a<16?BXCO+1:a>20&&a<72&&((w+900)%74)>8?GRASS:SANDSTONE);return}
  const h=Math.hypot(u-RPA[0],w-RPA[1]);
  if(h<120){const t=Math.atan2(w-RPA[1],u-RPA[0])/Math.PI*6;set(G,h<48?(h>46?CSAND:Math.abs(t-Math.round(t))<.08||(h|0)%12===0?BXCO+1:PALE):h>108?BXCO+1:Math.abs(t-Math.round(t)-.5)<.03||Math.abs(t-Math.round(t)+.5)<.03?COBBLE:ROAD);return}
  if(Math.abs(w+470)<=35){const a=Math.abs(w+470);set(G,a>16?((u%6===0||w%6===0)?PALE:BXCO+1):a===16?CSAND:a===0||a===8&&u%8<3?ROADL+1:ROAD);return}
  if(!ok&&d>0){set(G,GRASS);return}
  if(r>-22){set(G,r>-7||r<-19?BXCO+1:r>-14&&r<=-13&&(u&7)<3?ROADL+1:ROAD);return}
  const f=-d;if(f<=3.01){set(G,f>2.4?PALE:BXCO+1);return}
  const U=rpMU[u+1350],V=rpMW[w+1350],iu=u>RPU[U][0]&&u<RPU[U][1],iw=w>RPW[V][0]&&w<RPW[V][1];let b=ROAD;
  if(iu!==iw){const P=iu?RPW[V]:RPU[U],v=iu?w:u,L=iu?RPW:RPU,j=v<P[0]?(iu?V:U)-1:(iu?V:U)+1,O=L[j],c=O?(v<P[0]?P[0]+O[1]:P[1]+O[0])/2:v+9;if(Math.abs(v-c)<.6&&((iu?u:w)&7)<4)b=iu?ROADL+1:ROADL;const e=iu?Math.min(u-RPU[U][0],RPU[U][1]-u):Math.min(w-RPW[V][0],RPW[V][1]-w);if(e<4)b=((v&1)?ROAD:PALE)}set(G,b)}
/* ---------- 行道樹和路燈 ---------- */
function rpTree(u,w,put,h=5,y=RPG){for(let i=1;i<=h;i++)put(u,y+i,w,LOG,1);for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++)for(let b=0;b<=5;b++){const q=a*a+c*c+(b-2.4)*(b-2.4)*1.3;if(q<9.5&&!(q>7&&hash(u+a,b,w+c)<.35))put(u+a,y+h-1+b,w+c,LEAVES)}}
function rpLamp(u,w,put,y=RPG){for(let i=1;i<=3;i++)put(u,y+i,w,LPOST,1);put(u,y+4,w,LHEAD,1)}
const rpM=(a,n)=>((a%n)+n)%n;
function rpTrees(u,w,put){
  if(rpIn(RPX[0],u,w)){const a=Math.abs(u);if(w>74&&w<550&&(a===38||a===46||a===56||a===101||a===108)){const m=rpM(w,9);if(m===0)rpTree(u,w,put,5);else if(m===4&&a===38&&rpM(w,27)===4)rpLamp(u,w,put)}else if(w>74&&w<550&&(a===34)&&rpM(w,27)===13){put(u,RPG+1,w,SLAB_P);put(u,RPG+1,w+1,SLAB_P)}else if(w<74&&w>-90&&a>80&&a<98&&hash(u,7,w)<.012)rpTree(u,w,put,4+(hash(u,8,w)*4|0));return}
  if(rpIn(RPX[1],u,w)){const a=Math.abs(u);if((a===30||a===56||a===82||a===98)&&rpM(w,10)===0&&w<-306)rpTree(u,w,put);return}
  if(rpIn(RPX[2],u,w)){const a=Math.abs(w+470);if(u>690&&u<756&&a>28&&a<92&&rpM(u,11)===7&&a%10===0)rpTree(u,w,put,4);else if(u<684&&u>556&&(a===17)&&rpM(u,16)===4&&Math.abs(u-620)>44)rpLamp(u,w,put);return}
  if(rpIn(RPX[3],u,w))return;
  if(rpIn(RPX[4],u,w)){const a=Math.abs(u-400);if(w>-92&&w<236&&(a===62||a===70||a===76)&&rpM(w,9)===0)rpTree(u,w,put);else if(a===14&&rpM(w,24)===0&&w>-92)rpLamp(u,w,put);return}
  const a=Math.abs(w+470);if(a<=35){if(Math.hypot(u-RPA[0],w+470)<122)return;if((a===20||a===28)&&rpM(u,9)===0)rpTree(u,w,put,5);else if(a===18&&rpM(u,18)===4)rpLamp(u,w,put);return}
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
function rpBridge(p,L,W,n,r,K,rail){const S=(2*L-12)/n;for(let t=-L-2;t<=L+2;t++){const a=Math.abs(t),q=((t+L-6)%S+S)%S-S/2,c=Math.abs(q)/(S/2-r/2),op=a<L-6&&c<1?-2-Math.round((1-Math.sqrt(1-c*c))*5):1;for(let u=-W;u<=W;u++){const e=Math.abs(u)===W;if(a<=L){for(let y=-13;y<0;y++)if(y>op||op===1)p(u,y,t,e&&y===op+1?CSAND:K);else if(y>=-6&&a>L-12)p(u,y,t,AIR)}
      p(u,0,t,e?CSAND:Math.abs(u)>W-4?BXCO+1:u===0&&(t&7)<4?ROADL:ROAD);p(u,1,t,e&&a<=L?rail:AIR)}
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
     if(y1!==57)for(let k=C[0]<C[1]?C[0]:C[1],e=Math.max(C[0],C[1]);k<=e;k++)p(k,y1-1,E[a],F);if(y1!==57)for(let k=Math.min(E[0],E[1]),e=Math.max(E[0],E[1]);k<=e;k++)p(C[a],y1-1,k,F)}}}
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
  // 四座石墩
  for(const s of[-1,1])for(const t of[-1,1]){const U=s*50,W=t*50;p.box(U-14,0,W-14,U+14,0,W+14,BXCO+1);for(const a of[-12.5,12.5])for(const b of[-12.5,12.5]){const x=Math.round(U+a),z=Math.round(W+b);for(let y=1;y<=4;y++){const e=y<3?3:2;for(let i=-e;i<=e;i++)for(let j=-e;j<=e;j++)if(Math.max(Math.abs(i),Math.abs(j))===e||y===2||y===4)p(x+i,y,z+j,y===2?CSAND:SANDSTONE)}}}
  for(const[u,w]of[[-26,30],[26,30],[-26,-30],[26,-30]]){p.box(u,1,w,u,3,w,LPOST);p(u,4,w,LHEAD)}
  p.chest(3,277,-1,5,2);p.chest(-22,58,-9,5,1);p.chest(13,116,4,4,1)},
/* ---------- 凱旋門 ---------- 高 50、寬 45、深 22，大拱 29.2×14.6、側拱 18.7×8.4；寬邊朝東西，正對香榭麗舍大道 */
 arc(P){const p=(x,y,z,k,m)=>P(z,y,x,k,m),box=(a,b,c,d,e,f,k)=>P.box(c,b,a,f,e,d,k),K=SANDSTONE,D=PALE,C=CSAND,A1=(x,y)=>rpAr(x,y,7.3,22),A2=(z,y)=>rpAr(z,y,4.2,14.5);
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
  box(-15,1,0,-15,49,0,GLIFT);box(-14,1,0,-8,2,0,AIR);box(-14,40,0,-14,41,0,AIR);for(const z of[-6,6])for(const x of[-16,-8,0,8,16])box(x,40,z,x,45,z,D);box(-16,45,-1,-14,45,1,K);p(-15,45,0,GLIFT);p(17,40,0,CHEST);P.chest(0,40,17,0,1);for(const x of[-10,0,10])p(x,45,0,GLOW);for(const x of[-13,13])for(const z of[-3,3])p(x,40,z,BXCO+4);
  // 無名戰士墓和長明火
  box(-3,0,2,3,0,9,BXCO+3);box(-1,0,4,1,0,8,BXCO+1);p(0,1,3,CAMPFIRE);for(const x of[-4,4])for(const z of[2,5,8])p(x,1,z,CHAIN)},
/* ---------- 協和廣場 ---------- 方尖碑 23 公尺加底座共 33，兩座噴泉 */
 conc(p){p.disc(0,0,0,13,(a,c)=>Math.hypot(a,c)>12?CSAND:PALE);p.box(-5,1,-5,5,1,5,PALE);p.box(-4,2,-4,4,2,4,PALE);p.box(-3,3,-3,3,3,3,CSAND);p.box(-2,4,-2,2,8,2,ROSES);p.box(-3,9,-3,3,9,3,PALE);
  for(let y=10;y<=29;y++){const o=1;for(let a=-o;a<=o;a++)for(let b=-o;b<=o;b++)p(a,y,b,Math.max(Math.abs(a),Math.abs(b))===1&&(a===0||b===0)&&y%2?CSAND:SANDSTONE)}for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)p(a,30,b,GOLDL);p(0,31,0,GOLDL);p(0,32,0,GOLDL);
  for(let k=0;k<20;k++){const t=k*Math.PI/10;p(Math.cos(t)*12,1,Math.sin(t)*12,k%2?BXPN+1:BXWA+3)}for(const t of[[12,0],[-12,0],[0,12],[0,-12]])p(t[0],1,t[1],AIR);
  for(const s of[-1,1]){const W=s*55;p.disc(0,0,W,9,(a,c)=>Math.hypot(a,c)>8?PALE:WATER);p.disc(0,-1,W,9,PALE);p.disc(0,1,W,9,(a,c)=>PALE,8);p.cone(0,0,W,2.4,2,COPG);p.box(0,1,W,0,9,W,COPG);p.disc(0,4,W,4,(a,c)=>Math.hypot(a,c)>3?COPG:WATER);p.disc(0,3,W,3,COPG);p.disc(0,8,W,2,(a,c)=>Math.hypot(a,c)>1?GOLDL:WATER);p.disc(0,7,W,1,COPG);p(0,10,W,GOLDL);for(let k=0;k<8;k++){const t=k*Math.PI/4+.4;p(Math.cos(t)*5.5,1,W+Math.sin(t)*5.5,COPG);p(Math.cos(t)*5.5,2,W+Math.sin(t)*5.5,GOLDL);p(Math.cos(t)*4,3,W+Math.sin(t)*4,WATER)}}
  p.chest(0,2,-5,4,1)}};
/* ---------- 羅浮宮 ---------- 金字塔底 35、高 21.6；拿破崙庭院三面宮殿：東邊鐘樓館，南北兩翼 */
const rpPal=(q,L,H,o)=>{// 一段宮殿：q(沿牆, y, 深) 深 0 是立面；L 長、H 牆高；每 5 格一間
  const D=o.d||18;for(let x=0;x<L;x++){const m=x%5,pil=m===0,win=m===2||m===3;for(let y=0;y<=H;y++){const arc=y<=8;for(let z=0;z<D;z++){let k=null;const e=x===0||x===L-1;
      if(z===0||z===D-1){k=pil?PALE:SANDSTONE;if(y===0||y===9||y===10||y===18||y===H)k=y===10?CSAND:PALE;else if(z===0&&arc&&m>0&&rpAr(m-2.5,y,2,5))k=AIR;else if(win&&y>11&&y<17)k=GLASS;else if(win&&y===17)k=m===2?PALE:CSAND;else if(win&&H>19&&y>19&&y<H-1)k=GLASS}
      else if(z===4&&y<9&&y>0){k=win&&y>1&&y<7?GLASS:o.door&&o.door.includes(x)&&y<4?AIR:SANDSTONE}
      else if(e&&!(o.open&&y<4&&z===2))k=SANDSTONE;else if(y===0)k=z<4?PALE:((x+z)&1?BXCO:BXCO+12);else if(y===9)k=z<4&&m===0?CSAND:PALE;else if(y===18&&H>18)k=BXWD+9;else if(y===H)k=PALE;else k=AIR;
      if(k!=null)q(x,y,z,k)}}
    for(let y=11;y<=16;y++)if(pil&&y)q(x,y,-1,PALE);q(x,10,-1,CSAND);q(x,H,-1,PALE);if(pil){for(let y=1;y<9;y++)q(x,y,-1,PALE);if(H>18){q(x,19,-1,PALE);q(x,20,-1,PALE)}q(x,H+1,0,PALE);q(x,H+2,0,CSAND)}else{q(x,H+1,0,BXWA+3)}
    if(x%10===2)q(x,8,5,LANTERN);
    for(let z=1;z<D-1;z++){const e=Math.min(z,D-1-z),h=Math.min(7,e*2);for(let y=e<4?Math.max(1,h-1):h;y<=h;y++)q(x,H+y,z,BXCO+2)}if(m===2&&x>3&&x<L-3){q(x,H+2,1,PALE);q(x,H+3,1,GLASS);q(x,H+4,1,PALE);q(x+1,H+2,1,PALE);q(x+1,H+3,1,GLASS);q(x+1,H+4,1,PALE)}}};
/* 館：突出的方塔加圓頂四方屋頂 */
const rpPav=(q,W,H,D,R)=>{for(let x=-W;x<=W;x++)for(let z=-1;z<D;z++)for(let y=0;y<=H;y++){const a=Math.abs(x),f=z===-1||z===D-1||a===W;if(!f){q(x,y,z,y===0?PALE:y===10||y===20||y===H?BXWD+9:AIR);continue}let k=a%6===W%6||a===W?PALE:SANDSTONE;const w=a<2||Math.abs(a-6)<2&&W>7;if(y===9||y===10||y===19||y===20||y===H||y===H-1)k=y&1?CSAND:PALE;else if(z===-1&&y>0&&rpAr(x,y,2.4,5))k=AIR;else if(w&&(y>11&&y<17||y>21&&y<H-3||y>2&&y<8&&a>3))k=GLASS;q(x,y,z,k)}
  for(let x=-W;x<=W;x+=3)if(Math.abs(x)>2){for(let y=1;y<H-1;y++)if(y%10)q(x,y,-2,PALE)}for(let x=-W;x<=W;x++){q(x,10,-2,CSAND);q(x,20,-2,CSAND);q(x,H,-2,PALE)}
  for(let i=0;i<4;i++)for(let x=-6+i*2;x<=6-i*2;x++)q(x,H+1+i,-1,i===3?CSAND:PALE);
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
 iena(p){rpBridge(p,78,17,5,3.5,PALE,BXWA+3);for(const t of[-1,1])for(const s of[-1,1]){p.box(s*17-1,1,t*78-2,s*17+1,6,t*78+2,PALE);p.box(s*17-1,7,t*78-2,s*17+1,7,t*78+2,CSAND);rpHorse(p,s*17,8,t*78,PALE,-s)}
  for(const t of[-42,-14,14,42])for(const s of[-19,19]){p.box(s-1,-4,t-1,s+1,-4,t+1,CSAND);p(s,-3,t,PALE);p(s,-2,t-1,PALE);p(s,-2,t+1,PALE);p(s,-2,t,PALE)}
  // 塞納河遊船和靠岸的駁船
  rpBoat(p,-48,61,50,1);rpBarge(p,46,62,34,BXCO+4);rpBarge(p,-50,-62,38,BXCO+9);p.chest(-64,-5,61,1,1)},
 alex(p){// 一個 107 公尺的低平鋼拱跨過整條河，兩頭四座鍍金飛馬柱
  const L=78,W=20;for(let t=-L-2;t<=L+2;t++){const a=Math.abs(t),c=a/53.5,hump=0,y0=c<1?-6+Math.round(Math.sqrt(1-c*c)*5):-13;for(let u=-W;u<=W;u++){const e=Math.abs(u)===W;p(u,0,t,e?CSAND:Math.abs(u)>12?BXCO+1:u===0&&(t&7)<4?ROADL:ROAD);p(u,1,t,e&&a<=L?BXWA+3:AIR);if(c<1){if(e){for(let y=y0;y<0;y++)p(u,y,t,y===y0||y===-1?BXCO+1:t%4===0?BXCO+1:BXPN+1);if(t%8===0)p(u+Math.sign(u),-1,t,GOLDL)}else if((u+W)%5===0){p(u,y0,t,BXCO+2);if(t%6===0)for(let y=y0;y<0;y++)p(u,y,t,BXCO+2)}else p(u,-1,t,BXCO+2)}
      else if(a<66){for(let y=-13;y<0;y++)p(u,y,t,y===-2?CSAND:PALE)}else{p(u,-1,t,PALE);for(let y=-5;y<-1;y++)p(u,y,t,AIR)}}}
  for(let t=-48;t<=48;t+=8)for(const s of[-1,1]){p(s*W,1,t,PALE);p(s*W,2,t,COPG);p(s*W,3,t,LPOST);p(s*W,4,t,BXPN+1);p(s*W,5,t,t%16?LANTERN:GLOW);if(t%16===0)for(const z of[-1,1]){p(s*W,4,t+z,LANTERN);p(s*W,3,t+z,COPG)}}
  for(const t of[-1,1])for(const s of[-1,1]){const U=s*18,T=t*68;p.box(U-3,1,T-3,U+3,3,T+3,PALE);p.box(U-2,4,T-2,U+2,13,T+2,PALE);for(const a of[-3,3])for(const b of[-3,3]){p.box(U+a,4,T+b,U+a,12,T+b,PALE);p(U+a,4,T+b,CSAND)}p.box(U-3,13,T-3,U+3,14,T+3,CSAND);p.box(U-2,15,T-2,U+2,15,T+2,PALE);rpHorse(p,U,16,T,GOLDL,s);p.box(U-1,20,T-3,U-1,21,T-1,GOLDL);p.box(U-1,20,T+2,U-1,21,T+4,GOLDL);p.box(U,19,T-2,U,21,T-2,GOLDL);p.box(U-1,1,T-t*4,U+1,5,T-t*4,DSTONE)}
  rpBoat(p,52,-61,50,-1);rpBarge(p,-48,62,36,BXCO+7);rpBarge(p,46,62,30,BXCO+3);p.chest(-17,1,60,0,1)},
 neuf(p){// 新橋：232 公尺，跨過島的西端；橋墩上有半圓形的石椅
  const L=112,W=10,K=PALE;for(let t=-L-3;t<=L+3;t++){const z=t-0,isl=Math.abs(z)<30,x=Math.abs(z)-30,S=x<0?0:z<0?17.5:19,n=x<0?0:((x%S)-S/2)/(S/2-2),op=x>=0&&Math.abs(n)<1&&(z<0?x<87:x<76)?-2-Math.round((1-Math.sqrt(1-n*n))*4):1;const lim=z<0?-123:106;if(z<lim-1||z>lim+1&&z>0)continue;
    for(let u=-W;u<=W;u++){const e=Math.abs(u)===W;for(let y=-13;y<0;y++)if(op===1||y>op)p(u,y,t,e&&y===-1?CSAND:K);p(u,0,t,e?CSAND:Math.abs(u)>6?BXCO+1:ROAD);p(u,1,t,e&&!(isl&&Math.abs(z)<4)&&z>lim*(z<0?1:9)?BXWA+3:AIR)}
    if(op===1&&!isl)for(const s of[-1,1]){for(let y=-13;y<=0;y++){p(s*(W+1),y,t,K);if(Math.abs(n)>1.05||Math.abs(x%S)<1.5)p(s*(W+2),y,t,K)}p(s*(W+1),1,t,BXWA+3);p(s*W,1,t,BXST+3,s>0?0:1)}}
  for(let t=-116;t<=100;t+=12)if(Math.abs(t)>30)for(const s of[-1,1]){for(let y=1;y<4;y++)p(s*7,y,t,LPOST);p(s*7,4,t,LHEAD)}
  p.box(12,0,-8,30,0,8,PALE);p.box(18,1,-2,24,4,2,PALE);p.box(17,1,-3,25,1,3,CSAND);rpHorse(p,21,5,0,COPG,-1);p.box(21,8,0,21,10,0,COPG);p.box(11,1,-4,11,1,4,AIR);p.chest(27,1,0,1,1)}});
/* 沿著河岸停的玻璃頂遊船和住人的駁船：U 是船中央、W 是船身中線、g 是靠岸那一側（1 南 -1 北） */
const rpBoat=(P,U,W,L,g)=>{const p=(i,y,a,k,m)=>P(U-(L>>1)+i,y,W+a,k,m);for(let i=0;i<L;i++){const f=Math.min(1,(i+1)/9,(L-i)/4+.4),h=Math.round(4*f);for(let a=-h;a<=h;a++){const e=Math.abs(a)===h;p(i,-8,a,BXCO+9);p(i,-7,a,e?BXCO:BXCO+9);p(i,-6,a,e?BXCO:BXWD+1);if(i>9&&i<L-6){for(let y=-5;y<=-3;y++)p(i,y,a,e||i===10||i===L-7&&a?(i%6===0?BXCO:GLASS):AIR);p(i,-2,a,i%6===0||e?BXCO:GLASS);if(!e&&a&&i%3===0&&i>12&&i<L-9)p(i,-5,a,BXST+10,0)}else p(i,-5,a,e?BXPN+1:AIR)}}
  for(const i of[10,L-7])for(let y=-5;y<=-4;y++)p(i,y,0,AIR);for(let k=16;k<L-8;k+=8)p(k,-2,0,GLOW);for(let y=-5;y<=-4;y++)for(let a=2;a<=5;a++)for(let i=L-5;i<L-3;i++)p(i,y,g*a,AIR);for(let a=3;a<=6;a++)for(let i=L-5;i<L-3;i++)p(i,-6,g*a,BXWD+1);p(4,-5,0,BXCO);p(4,-4,0,BXPN+1);p(4,-3,0,WOOL)},
 rpBarge=(p,U,W,L,k)=>{for(let i=0;i<L;i++){const f=Math.min(1,(i+1)/6,(L-i)/3+.3),h=Math.round(2.6*f);for(let a=-h;a<=h;a++){const e=Math.abs(a)===h,x=U-(L>>1)+i;p(x,-8,W+a,BXCO+3);p(x,-7,W+a,BXCO+3);p(x,-6,W+a,e?k:BXWD+9);p(x,-5,W+a,e?BXPN+1:AIR);if(i>8&&i<L*.6&&Math.abs(a)<2){p(x,-5,W+a,i%4===1?GLASS:BXCO);p(x,-4,W+a,i%4===1?GLASS:BXCO);p(x,-3,W+a,k)}}}p(U+(L>>1)-5,-5,W,FPOT);p.box(U-(L>>1)+4,-5,W,U-(L>>1)+4,-2,W,LPOST)};
/* ---------- 聖母院 ---------- 全長 128、耳堂寬 48、中殿拱頂 33、屋脊 43、雙塔 69、尖塔 96；西側立面寬 41 */
const rpSg=(a,b,c)=>SGLASS+[2,0,2,1,2,3,0,2][(hash(a,b,c)*8)|0];
/* 玫瑰窗：q(橫, 直, 方塊) */
const rpRose=(q,r)=>{for(let a=-r-1;a<=r+1;a++)for(let b=-r-1;b<=r+1;b++){const d=Math.hypot(a,b);if(d>r+1.2)continue;const t=Math.atan2(b,a)/Math.PI*(r>5?8:6),k=Math.abs(t-Math.round(t))<.17*(3.4/Math.max(d,1.6));q(a,b,d>r+.2?SANDSTONE:d<1.2?SGLASS+1:Math.abs(d-r*.55)<.5||k&&d>2?PALE:SGLASS+(d>r*.55?(Math.round(t)&1?2:0):(Math.round(t)&1?0:2)))}};
RPB.nd=p=>{const K=PALE,D=SANDSTONE,C=CSAND,LD=BXCO+2,FL=(x,z)=>(x+z)&1?BXCO:BXCO+2,vt=a=>Math.round(33-a*a*.1),PR=x=>rpM(x+50,6)===0;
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
  p.box(-52,1,18,-52,69,18,GLIFT);p.box(-53,22,17,-51,22,19,BXWD+9);p(-52,22,18,GLIFT);p.box(-60,1,14,-52,2,14,AIR);p(-52,36,18,GLIFT);p(-52,43,18,GLIFT);p(-52,68,18,GLIFT);p.box(-62,37,12,-62,39,13,AIR);p.box(-52,44,8,-51,46,8,AIR);p.box(-58,44,-8,-56,46,-8,AIR);p.box(-58,44,8,-56,46,8,AIR);
  // 室內：長椅、祭壇、吊燈、玫瑰窗下的管風琴
  for(let x=-44;x<0;x+=2)for(const s of[-1,1])for(let z=2;z<=5;z++)p(x,1,s*z,BXWD+10,1);p.box(12,0,-3,18,1,3,PALE);p.box(14,2,-1,15,2,1,CSAND);p.box(11,1,-2,11,1,2,BXST+3,0);for(let x=22;x<=38;x++)for(const s of[-1,1]){p.box(x,1,s*6,x,3,s*6,BXWD+9);if(x&1)p(x,1,s*5,BXWD+10,s>0?3:2)}p.box(46,1,-1,46,2,1,PALE);p.box(46,3,0,46,7,0,GOLDL);p.box(46,5,-1,46,5,1,GOLDL);p(46,3,-2,LANTERN);p(46,3,2,LANTERN);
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
  {k:'neuf',n:'新橋',h:'232 公尺長，巴黎現存最老的橋，跨過島的西端',u:812,w:-200,r:22,br:130,a:[0,0]},
  {k:'nd',n:'聖母院',h:'長 128 公尺，雙塔 69 公尺，南塔裡可以上塔頂',u:965,w:-200,r:52,br:92,lod:2,a:[-82,0]}],
 zone:(u,w)=>rpRiv(u,w)>0?'塞納河畔':Math.abs(w+470)<36&&u>300&&u<560?'香榭麗舍大道':rpIn(RPX[0],u,w)?'戰神廣場':'巴黎街頭',loot:()=>[[CROIS,2,5,.7],[EMERALD,3,8,.6],[GINGOT,2,6,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]],
 onStamp(n,N){if(n===N){achieve('rpall');if(survival())thmGive(DIAMOND,6);toast('巴黎的名勝全部到過了！得到六顆鑽石',true)}},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#f4b88c',0,0,120,72);R('#f8d8b0',0,36,120,20);for(let i=0;i<10;i++){R(i%2?'#d8c8a8':'#e4d6b8',i*12,44+i%3*2,12,20);R('#5a6470',i*12,42+i%3*2,12,4)}R('#5078a8',0,62,120,10);g.fillStyle='#5a4638';g.beginPath();g.moveTo(60,2);g.lineTo(64,34);g.lineTo(82,62);g.lineTo(73,62);g.quadraticCurveTo(60,46,47,62);g.lineTo(38,62);g.lineTo(56,34);g.fill();R('#5a4638',50,32,20,3);R('#5a4638',46,46,28,3)}});
for(const m of rpT.marks)m.nf=1;for(const m of rpT.marks)if(RPB[m.k])m.build=RPB[m.k];
ACHV.push(['rpall','巴黎散步','在真實比例的巴黎，每個地標都到過']);
/* ---------- 巴黎的遠景 ---------- 引擎的遠景每 8 格取一點、中間拉成斜坡，街屋會變成山；這裡改成每 4 格一塊，屋頂、立面和行道樹都是直的 */
const rpFar=(u,w)=>{// 高度、頂面方塊、立面方塊
  if(rpIn(RPX[0],u,w)){const a=Math.abs(u);if(w>74&&w<550&&(a>=36&&a<=58||a>=99&&a<=111))return[9,LEAVES,LEAVES]}else if(rpIn(RPX[1],u,w)){const a=Math.abs(u);if(w<-306&&(a>=28&&a<=32||a>=54&&a<=58||a>=80&&a<=84||a>=96))return[9,LEAVES,LEAVES]}
  else if(rpIn(RPX[2],u,w)){const a=Math.abs(w+470);if(u>690&&u<756&&a>28&&a<92&&u%11<6)return[8,LEAVES,LEAVES]}else if(rpIn(RPX[3],u,w));else if(rpIn(RPX[4],u,w)){const a=Math.abs(u-400);if(a>=60&&a<=78&&w>-92&&w<236)return[9,LEAVES,LEAVES]}
  else{const a=Math.abs(w+470);if(a<=31&&a>=18&&Math.hypot(u-RPA[0],w+470)>122)return[9,LEAVES,LEAVES];const r=rpRiv(u,w);if(r<0&&!rpIs){if(r<=-1&&r>-5)return[9,LEAVES,LEAVES];if(rpCity(u,w)){const d=rpDD;if(d>=-1&&d<13)return[27,BXCO+2,SANDSTONE]}else if(rpDD>4)return[8,LEAVES,LEAVES]}}
  let y=0,b=GRASS;rpCol(u,w,(Y,k)=>{if(Y>=y&&k!==AIR&&k!==BXWA+3){y=Y;b=k}});return[y-RPG,b,PALE]};
{const f=fvLand;fvLand=function(T,a0,b0,n){if(T!==rpT)return f(T,a0,b0,n);const s=4,N=n*2,G=RPG,C=[],p=[],c=[],ix=[],W=N+2;if(Math.hypot(Math.max(0,Math.abs(a0+n*4)-n*4),Math.max(0,Math.abs(b0+n*4)-n*4))>T.R+128)return;
  for(let j=-1;j<=N;j++)for(let i=-1;i<=N;i++)C.push(rpFar(a0+i*s+2,b0+j*s+2));const at=(i,j)=>C[(j+1)*W+i+1],
  quad=(v,k,m,q)=>{const o=p.length/3,t=fvCol(k,q);for(const e of v)p.push(e);for(let e=0;e<4;e++)c.push(t[0]*m,t[1]*m,t[2]*m);ix.push(o,o+1,o+2,o,o+2,o+3)};
  for(let j=0;j<N;j++)for(let i=0;i<N;){const A=at(i,j);let e=i+1;while(e<N&&at(e,j)[0]===A[0]&&at(e,j)[1]===A[1])e++;const y=G+A[0]+(A[1]===WATER?.85:1),x=a0+i*s,X=a0+e*s,z=b0+j*s;quad([x,y,z,x,y,z+s,X,y,z+s,X,y,z],A[1],1,0);i=e}
  // 立面：街屋下面是石牆、中間兩道窗影、上面是鋅板
  const side=(H,L,B,x,z,X,Z,m)=>{if(H<=L)return;const y0=G+L+1,y1=G+H+1,V=(a,b,k,q)=>quad([x,a,z,x,b,z,X,b,Z,X,a,Z],k,q,1);if(H<20){V(y0,y1,B,m);return}V(y0,G+6,B,m*.62);V(G+6,G+23,B,m*.9);V(G+23,y1,BXCO+2,m*.9)};
  for(const[di,dj,m]of[[1,0,.8],[-1,0,.8],[0,1,.7],[0,-1,.7]])for(let j=0;j<N;j++)for(let i=0;i<N;){const run=(i,j)=>{const a=at(i,j),b=at(i+di,j+dj);return a[0]>b[0]?a[0]*1000+b[0]+20+(a[2]===LEAVES?.5:0):0},v=dj?run(i,j):run(j,i);let e=i+1;if(!v){i=e;continue}while(e<N&&(dj?run(e,j):run(j,e))===v)e++;const[I,J]=dj?[i,j]:[j,i],A=at(I,J),B=at(I+di,J+dj);
    if(dj){const z=b0+(J+(dj>0?1:0))*s;side(A[0],B[0],A[2],a0+i*s,z,a0+e*s,z,m)}else{const x=a0+(I+(di>0?1:0))*s;side(A[0],B[0],A[2],x,b0+i*s,x,b0+e*s,m)}i=e}
  if(ix.length)fvMk(p,c,ix)}}
