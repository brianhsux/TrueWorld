'use strict';
/* 真實比例：凡爾賽（versailles1）與法國的城堡和古橋（loire1）。1 格 = 1 公尺。
   凡爾賽：u 往東、w 往南，宮殿在東、大運河在西，中軸線從宮門到運河照真實距離，中間不縮短。
   花園立面全長約 402；鏡廳 73×10.5×12.3；皇家禮拜堂 42×24×40；皇家大道 335×40；阿波羅池約 117×87；大運河寬 62、全長 1670（這裡做得到約 1300） */
const RFBG=12,RFBU=700,RFBA=40,rfbM=(a,n)=>((a%n)+n)%n,rfbS=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},rfbCl=(a,b,x)=>Math.max(a,Math.min(b,x)),
 rfbLn=(p,a,b,k)=>{const n=Math.ceil(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]),Math.abs(b[2]-a[2])))||1;for(let i=0;i<=n;i++){const q=i/n;p(Math.round(a[0]+(b[0]-a[0])*q),Math.round(a[1]+(b[1]-a[1])*q),Math.round(a[2]+(b[2]-a[2])*q),k)}},
 rfbAr=(x,y,r,h)=>{x=Math.abs(x);return x<=r&&(y<=h||x*x+(y-h)*(y-h)<=r*r+.5)},
 rfbTree=(u,w,put,y,h=5)=>{for(let i=1;i<=h;i++)put(u,y+i,w,LOG,1);for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++)for(let b=0;b<=5;b++){const q=a*a+c*c+(b-2.4)*(b-2.4)*1.2;if(q<9.5&&!(q>7&&hash(u+a,b,w+c)<.35))put(u+a,y+h-1+b,w+c,LEAVES)}},
 rfbLamp=(u,w,put,y)=>{for(let i=1;i<=3;i++)put(u,y+i,w,LPOST,1);put(u,y+4,w,LHEAD,1)};
/* 小雕像：台座加人形，高 5 */
const rfbSta=(p,x,y,z,k=PALE,b=SANDSTONE)=>{p(x,y,z,b);p(x,y+1,z,b);p(x,y+2,z,k);p(x,y+3,z,k);p(x,y+4,z,BXWA+3)};
/* ---------- 宮殿 ---------- [x0,x1,z0,z1,樣式]，x 向東、z 向南，原點是大理石庭院前緣。0 花園側的石造立面、1 庭院側的紅磚石板屋頂 */
const RFBP=[[-52,-38,-52,52,0],[-52,28,-52,-32,0],[-52,28,32,52,0],[18,42,-201,-53,0],[18,42,53,201,0],[-40,-22,-16,16,1],[-38,8,-24,-15,1],[-38,8,15,24,1],[-37,-34,-31,-25,1],[-37,-34,25,31,1],[8,78,-44,-28,1],[8,78,28,44,1],[95,205,-62,-48,1],[95,205,48,62,1]];
const rfbPal=(x,z)=>{if(x<-52||x>205||z<-201||z>201)return-1;for(let i=0;i<14;i++){const r=RFBP[i];if(x>=r[0]&&x<=r[1]&&z>=r[2]&&z<=r[3])return i}return-1};
function rfbPalC(set,x,z,i){const A=RFBA,r=RFBP[i],s=r[4],out=(a,b)=>{const j=rfbPal(a,b);return j<0||s===0&&RFBP[j][4]===1?(j<0?1:2):0};let d=9,t=0,inn=0;
  for(let k=1;k<=(s?5:2)&&d>8;k++){const a=out(x-k,z),b=out(x+k,z),c=out(x,z-k),e=out(x,z+k);if(a||b||c||e){d=k-1;t=a||b?z:x;inn=Math.max(a,b,c,e)===2&&![a,b,c,e].includes(1)}}
  const lz=r[3]-r[2]>r[1]-r[0],L=lz?z:x,C=lz?x-(r[0]+r[1])/2:z-(r[2]+r[3])/2,hall=i===0&&Math.abs(z)<=36,part=d>0&&!hall&&rfbM(L,16)===7,dr=Math.abs(C)<1.6,mid=rfbM(L,16)===15&&Math.abs(C)<.6;
  set(A,d===0?SANDSTONE:rfbM(x+z,4)===0||rfbM(x-z,4)===0?BXWD+9:BXWD+1);
  if(d===0&&inn){for(let y=1;y<20;y++)set(A+y,y===7||y===16?PALE:BXCO);set(A+20,PALE);return}
  if(d===0){
    if(s===0){const P=hall&&x===-52?4:5,m=rfbM(P===4?t+2:t,P),w=P===4?m>0:m>0&&m<4,c=P===4?m-2:m-2,e=Math.abs(c);
      for(let y=1;y<=6;y++)set(A+y,w&&rfbAr(c,y,1,4)&&y>0?GLASS:y%2?SANDSTONE:PALE);set(A+7,PALE);
      for(let y=8;y<=15;y++)set(A+y,w&&e<=1&&rfbAr(c,y-8,1,5)?GLASS:P===4||m===0?PALE:SANDSTONE);set(A+16,PALE);
      for(let y=17;y<=19;y++)set(A+y,e===0&&y<19?GLASS:SANDSTONE);set(A+20,PALE);set(A+21,BXWA+3);if(rfbM(t,10)===5){set(A+21,SANDSTONE);set(A+22,PALE);set(A+23,t%4?BXWA+3:GOLDL)}return}
    const m=rfbM(t,5);for(let y=1;y<=13;y++){const f=y<7?y:y-7;set(A+y,y===7?SANDSTONE:m===2?(f>=2&&f<=5||f===1&&y>7?GLASS:SANDSTONE):m===0||m===4?BRICK:SANDSTONE)}set(A+14,SANDSTONE);
    set(A+15,m===2?GLASS:KWARA);if(m===2){set(A+16,GLASS);set(A+17,GOLDL)}else if(m&1)set(A+16,KWARA);return}
  // 室內：下層 1～6、上層 8～15（紅磚那幾棟 8～13）
  const top=s?13:15;for(let y=1;y<=6;y++)set(A+y,part&&!(dr&&y<4)?BXCO:mid&&y===6?LANTERN:AIR);set(A+7,rfbM(x,3)&&rfbM(z,3)?BXWD+1:BXWD+9);
  if(hall){for(let y=8;y<20;y++)set(A+y,AIR);set(A+20,KWARA);return}
  const Q=hash(r[0]+i,L+9>>4,7),wl=Q<.25?RWOOL:Q<.5?BXCO+7:Q<.75?BXCO+9:BXCO+6;
  for(let y=8;y<=top;y++)set(A+y,part&&!(dr&&y<12)?(y===8||y===top||Math.abs(C)<2.6?GOLDL:wl):mid&&y>top-2?(y===top?CHAIN:MLAMP):AIR);
  if(part===false&&d===1&&rfbM(t,5)===0&&hash(x,2,z)<.35)set(A+8,BXWD+17);
  set(A+top+1,s?BXCO:GOLDL);
  if(s){const h=Math.min(20,14+d*2);for(let y=16;y<h;y++)set(A+y,AIR);set(A+h,KWARA);if(d<4){set(A+h-1,KWARA)}if(d===3)set(A+h+1,BXCO+2)}else set(A+20,rfbM(x,6)&&rfbM(z,6)?BXCO+1:PALE)}
/* ---------- 地形 ---------- 宮殿的高台比運河高 28 公尺，往西一路下降 */
const RFBHM=[150,-650];
function rfbH(u,w){const x=u-RFBU,a=Math.abs(w);let h=40;
  if(x<-205){const P=x<-665?13:30-16*(-205-x)/460;h=P;const e=-205-x;if(a<=14)h=P+Math.max(0,10-e/2);else if(a>=42&&a<=56)h=P+Math.max(0,10-e/6);else if(a>66)h=P+10*(1-rfbS(0,70,e))}
  if(x>-292&&x<-232&&a<42)h=x>-240&&a<=14?Math.max(28,h):28;if(w>0&&Math.hypot(x+497,w-72)<32)h=20;const d=Math.hypot(u-RFBHM[0],w-RFBHM[1]);if(d<220)h=20+(h-20)*rfbS(140,220,d);return Math.round(h)}
/* 大運河：離岸距離，正的在水裡 */
const rfbCan=(x,z)=>{const a=Math.abs(z);if(x>-798)return-99;return Math.max(31-a,Math.min(61-a,-800-x,x+925,(125-a-Math.abs(x+862))*.7),a<=531?Math.min(31-Math.abs(x+1500),531-a):-99)};
/* 水池：[x,z,rx,rz,形狀]，1 圓角方形、0 橢圓 */
const RFBW=[[-125,-36,50,20,1],[-125,36,50,20,1],[-262,0,26,22,0],[-305,-34,9,9,0],[-305,34,9,9,0],[-740,0,43,58,2],[-20,-150,9,9,0],[-20,150,9,9,0],[-20,-100,9,9,0],[-20,100,9,9,0],[-556,-229,14,14,0],[-556,229,14,14,0],[-332,-229,12,12,0],[-332,229,12,12,0]];
const rfbPool=(x,z)=>{for(const[a,b,r,s,k]of RFBW){const X=Math.abs(x-a),Z=Math.abs(z-b);if(X>r+3||Z>s+3)continue;const d=k===1?Math.min(r-X,s-Z,r+s-6-X-Z):k===2?Math.max(Math.min(r-10-X,s-Z),Math.min(r-X,s-30-Z),(1-Math.hypot(X/(r-3),Z/(s-6)))*r):(1-Math.hypot(X/r,Z/s))*Math.min(r,s);if(d>-2.5)return d}return-9};
/* 花壇的卷草紋：0 礫石、1 草、2 矮黃楊、3 紅花、4 黃花 */
const rfbBro=(x,z)=>{const X=rfbM(x,50)-25,Z=rfbM(z,50)-25,a=Math.abs(X),b=Math.abs(Z),e=Math.min(25-a,25-b);if(e<3)return 0;if(e<4)return 2;if(e<6)return hash(x,1,z)<.5?3:4;const r=Math.hypot(a-9,b-9),q=Math.hypot(a,b),f=Math.sin(r*.9+Math.atan2(b-9,a-9)*2);return q<4?(q<2?3:2):f>.72?2:f<-.6?0:1};
/* 森林花壇（bosquet）：112×100 一格，中間是 10 公尺寬的林道；離樹籬邊緣的距離，負的是走道 */
const RFBC=[-497,72],rfbBos=(x,a)=>{const X=rfbM(x+665,112),Z=rfbM(a-26,102);return Math.min(X-5,107-X,Z<0?0:Z,92-Z+0)};
function rfbGar(u,w,x,a,h,set){// 花園（x<-52）的地面
  const top=(k,k2)=>{set(h,k);if(k2)set(h+1,k2)};
  if(x>=-205){if(x===-205&&a>14&&!(a>=42&&a<=56))return top(PALE,a>66?0:BXWA+3);if(a>66&&a<206&&x<-72){const b=rfbBro(x,w);return b===2?top(DIRT,LEAVES):b===0?top(SANDSTONE):b===1?top(GRASS):top(GRASS,b===3?FLOWER_R:FLOWER_Y)}return top(a>206?GRASS:rfbM(x*2+w,9)?PALE:SANDSTONE)}
  if(x>=-330&&a<=66){if(a<=14&&x>=-226){top(PALE);const n=rfbH(u+1,w);if(n>h)set(h+1,BXST+3,0);if(a===14)set(h+1,BXWA+3);return}if(a>=41&&a<=57&&x>-266){if((a===41||a===57)&&rfbH(u,w)>rfbH(u,30))return top(SANDSTONE,LEAVES);return top(PALE)}
    if(a>14&&a<41&&x<-212){const q=Math.sin((x+212)/8)*Math.cos((a-27)/5);return q>.78?top(DIRT,LEAVES):q>.6?top(GRASS,hash(u,1,w)<.6?FLOWER_R:WFL+3):q<-.75?top(SANDSTONE):top(GRASS)}return top(PALE)}
  if(x>-665&&a<=26){if(a<=12)return top(GRASS);if(a<=21)return top(SANDSTONE);if(a<=23)return top(GRASS);if(rfbM(x+665,112)<5||rfbM(x+665,112)>107||w>0&&Math.abs(x-RFBC[0])<=2)return top(SANDSTONE);for(let y=1;y<=6;y++)set(h+y,LEAVES);return top(DIRT)}
  if(x>-665&&a<=332&&!(x>-335&&a<66)){const b=rfbBos(x,a),c=w>0?Math.hypot(x-RFBC[0],w-RFBC[1]):99;if(c<26)return;if(b<0)return top(SANDSTONE);if(w>0&&Math.abs(x-RFBC[0])<=2&&w<RFBC[1])return top(SANDSTONE);if(b<2){for(let y=1;y<=5;y++)set(h+y,LEAVES);return top(DIRT)}return top(hash(u>>2,1,w>>2)<.3?MOSS:GRASS,hash(u,4,w)<.05?FERN:0)}
  const cn=rfbCan(x,w);if(cn>-7&&cn<=-2)return top(SANDSTONE);if(x>-800&&a<90)return top(Math.abs(w)<20||x>-690?SANDSTONE:PALE);
  top(GRASS,hash(u,4,w)<.05?(hash(u,5,w)<.3?WFL+3:TALLGRASS):0)}
/* ---------- 城市那一側 ---------- 閱兵廣場、三條林蔭大道、街屋 */
const rfbAv=(x,a)=>Math.min(a-24,Math.abs(a-(x-120)*.62)-16);
function rfbTown(u,w,x,a,set){const A=RFBA;if(x<=214){if(a>74){if(x<18&&a>56&&a<200){const b=rfbBro(x,w);set(A,b===0?SANDSTONE:b===2?DIRT:GRASS);if(b===2)set(A+1,LEAVES);if(b>2)set(A+1,b===3?FLOWER_R:FLOWER_Y);return}set(A,GRASS);if(hash(u,4,w)<.05)set(A+1,TALLGRASS);return}
    if(x===212){set(A,PALE);if(a>4&&a<=66){const m=rfbM(w,9);if(m===0){for(let y=1;y<5;y++)set(A+y,SANDSTONE);set(A+5,GOLDL)}else{set(A+1,BXPN+1);set(A+2,BXPN+1);set(A+3,BXPN+1);if(m%2)set(A+4,GOLDL)}}else if(a===4||a===5){for(let y=1;y<7;y++)set(A+y,GOLDL)}else if(a<4){set(A+6,a<2?GOLDL:BXPN+1);if(a===0){set(A+7,BWOOL);set(A+8,GOLDL)}}return}
    if(x<8&&a<15){set(A,rfbM(x+w,2)?BXCO+3:BXCO);return}set(A,rfbM(x,14)===0||rfbM(w,14)===0?PALE:hash(u,8,w)<.4?SBRICK:COBBLE);return}
  if(x<360&&a<170){set(A,rfbM(x,20)===0||rfbM(w,20)===0?PALE:hash(u,8,w)<.4?SBRICK:COBBLE);return}
  const v=rfbAv(x,a);if(x>=330&&v<0){set(A,v<-10?(a===0&&rfbM(x,8)<4?ROADL:ROAD):SANDSTONE);return}
  if(a>440||x>780){set(A,GRASS);return}const X=rfbM(x-360,96),Z=rfbM(w,76),d=Math.min(X-6,89-X,Z-6,69-Z);let near=v<14||rfbAv(x+14,a)<0||rfbAv(x-14,a)<0;
  if(d<0||x<360){set(A,x<360?GRASS:SBRICK);return}if(near){set(A,SANDSTONE);return}if(d>11){set(A,GRASS);return}
  const lx=Math.min(X-6,89-X)>Math.min(Z-6,69-Z),t=lx?x:w,id=hash(Math.floor(x/96),t/14|0,Math.floor(w/76)),K=id<.4?SANDSTONE:id<.7?PALE:id<.85?BXCO:BXWD+1,m=rfbM(t,4),q=Math.min(d,11-d);set(A,BXWD+9);
  if(q===0){for(let y=1;y<=12;y++){const f=(y-1)&3;set(A+y,m===1&&f>0?(f<3||y<4?GLASS:K):f===0&&y>1?PALE:K)}set(A+13,PALE);set(A+14,m===1?GLASS:KWARA)}else{for(let y=1;y<13;y++)set(A+y,rfbM(t,14)===0?K:(y&3)===0?BXWD+9:AIR);const T=Math.min(18,13+q*2);for(let y=13;y<T;y++)set(A+y,K);set(A+T,KWARA);if(q===3&&rfbM(t,14)===0)for(let y=1;y<4;y++)set(A+T+y,BRICK)}}
/* ---------- 王后農莊 ---------- 湖、小路、菜園 */
const rfbLake=(a,b)=>{const t=Math.atan2(b,a);return 34+6*Math.sin(t*2+.6)+4*Math.sin(t*3+1)-Math.hypot(a,b*1.15)};
function rfbHam(a,b,h,u,w,set){const l=rfbLake(a,b);if(l>0){for(let y=h-3;y<h;y++)set(y,WATER);set(h,AIR);if(l>2&&l<9&&hash(u,3,w)<.03)set(h,LILY);return 1}
  if(l>-1.2&&hash(u,3,w)<.3){set(h,GRASS);set(h+1,TALLGRASS);return 1}if(l<-3&&l>-7){set(h,SANDSTONE);return 1}
  for(const[c,e]of[[-62,-26],[-62,26],[56,34]])if(Math.abs(a-c)<=11&&Math.abs(b-e)<=8){const X=a-c+11,Z=b-e+8;if(X===0||Z===0||X===22||Z===16){set(h,GRASS);if(!(Z===16&&Math.abs(X-11)<2))set(h+1,FENCE);return 1}set(h,X%4===0?SANDSTONE:FARMLAND);if(X%4)set(h+1,[27,98,102,82,WFL,224][(X>>2)+(Z>8?1:0)]||98);return 1}
  if(Math.hypot(a,b)<130&&(Math.abs(Math.hypot(a,b)-78)<1.6||Math.abs(a+b*.3)<1.6&&b>40)){set(h,SANDSTONE);return 1}return 0}
function rfbCol(u,w,set){set(0,BEDROCK);const x=u-RFBU,a=Math.abs(w),h=rfbH(u,w);for(let y=1;y<h-2;y++)set(y,STONE);for(let y=Math.max(1,h-2);y<h;y++)set(y,DIRT);
  if(a<=201&&x>=-52&&x<=205){const i=rfbPal(x,w);if(i>=0){rfbPalC(set,x,w,i);return}}
  if(x>=-52){rfbTown(u,w,x,a,set);return}
  const cn=rfbCan(x,w);if(cn>-2){if(cn<0){for(let y=h-5;y<=h;y++)set(y,PALE);return}for(let y=h-5;y<h;y++)set(y,WATER);set(h-6,SAND);set(h,AIR);if(cn<1&&rfbM(u+w,28)<3){for(let y=h-5;y<h-2+rfbM(u+w,28);y++)set(y,PALE)}return}
  if(a<240&&x>-790){const q=rfbPool(x,w);if(q>-2){const H=rfbH(u,w);if(q<0){set(H,PALE);if(q>-1.2)set(H+1,BXSL+2);return}set(H-2,SBRICK);set(H-1,WATER);set(H,WATER);return}}
  const A=u-RFBHM[0],B=w-RFBHM[1];if(Math.abs(A)<140&&Math.abs(B)<140&&rfbHam(A,B,h,u,w,set))return;
  rfbGar(u,w,x,a,h,set)}
function rfbTrees(u,w,put){const x=u-RFBU,a=Math.abs(w),h=rfbH(u,w);
  if(x>=-52){if(x>=330&&x<790){const v=rfbAv(x,a);if((Math.abs(v+3)<.6)&&rfbM(x,9)===0)rfbTree(u,w,put,h,7);return}if(a>206&&a<460&&hash(u,3,w)<.012)rfbTree(u,w,put,h,5+(hash(u,8,w)*4|0));if(x>216&&x<330&&a===165&&rfbM(x,10)===0)rfbTree(u,w,put,h,6);return}
  // 剪成圓錐的紅豆杉
  if(x>-330&&a<62&&(a===16||a===40||a===60)&&rfbM(x,10)===4&&rfbPool(x,w)<-3){for(let y=1;y<=5;y++)for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(y===1||y<4&&!(i&&j)||!i&&!j)put(u+i,h+y,w+j,LEAVES,1);return}
  if(x>-665&&a===22&&x<-335){const m=rfbM(x,28);if(m===10||m===24){put(u,h+1,w,PALE,1);put(u,h+2,w,m===10?PALE:SANDSTONE,1);put(u,h+3,w,m===10?PALE:FPOT,1);if(m===10){put(u,h+4,w,PALE,1);put(u,h+5,w,BXWA+3,1)}}return}
  const A=u-RFBHM[0],B=w-RFBHM[1],D=Math.hypot(A,B);if(D<135){if(D>84&&hash(u,3,w)<.016||D<84&&D>44&&rfbLake(A,B)<-9&&hash(u,3,w)<.0035)rfbTree(u,w,put,h,4+(hash(u,8,w)*4|0));return}
  if(x>-665&&a<=332){if(a<=27||x>-335&&a<70||x>-207)return;const b=rfbBos(x,a);if(b>5&&!(w>0&&Math.hypot(x-RFBC[0],w-RFBC[1])<32)&&!(w>0&&Math.abs(x-RFBC[0])<6&&w<RFBC[1])&&hash(u,3,w)<.028&&rfbPool(x,w)<-8)rfbTree(u,w,put,h,5+(hash(u,8,w)*5|0));return}
  if(x>-790&&a<95||Math.abs(x+1000)<46&&w>30&&w<60)return;const cn=rfbCan(x,w);if(cn>-26){if((Math.round(cn)===-10||Math.round(cn)===-19)&&rfbM(cn>-60&&a<62?x:w,9)===0)rfbTree(u,w,put,h,8);return}
  if(hash(u,3,w)<.02*(.4+hash(u>>5,2,w>>5)))rfbTree(u,w,put,h,5+(hash(u,8,w)*5|0))}
/* 遠景：每 4 格一塊 */
const rfbFar=(u,w)=>{const x=u-RFBU,a=Math.abs(w),h=rfbH(u,w)-RFBG;if(x>=-52){const i=rfbPal(x,w);if(i>=0)return[h+(RFBP[i][4]?19:21),RFBP[i][4]?KWARA:BXCO+1,RFBP[i][4]?BRICK:SANDSTONE]}
  else{if(rfbCan(x,w)>0||x>-790&&a<100&&rfbPool(x,w)>0)return[h-1,WATER,PALE];if(x>-665&&a<=332&&a>26&&!(x>-335&&a<66)&&x<-205&&rfbBos(x,a)>2)return[h+8,LEAVES,LEAVES];if(x<-800&&a>90&&rfbCan(x,w)<-30&&hash(u>>3,2,w>>3)<.5)return[h+8,LEAVES,LEAVES]}
  let y=0,b=GRASS;rfbCol(u,w,(Y,k)=>{if(Y>=y&&k&&SOLID[k]){y=Y;b=k}});return[y-RFBG,b,b===KWARA?SANDSTONE:b]};
const RFB={};
/* ---------- 大理石庭院 ---------- 國王寢宮的陽台、大鐘、金色屋脊；兩側列柱山牆；皇家金門 */
RFB.court=p=>{// 中心在宮殿座標 (10,0)
  const X=x=>x-10;for(let z=-1;z<=1;z++)for(let y=1;y<=4;y++)p(X(-22),y,z,rfbAr(z,y,1,3)?AIR:SANDSTONE);
  for(const z of[-6,-4,4,6,-2,2]){for(let y=1;y<=6;y++)p(X(-20),y,z,y===1||y===6?PALE:ROSES)}for(let z=-8;z<=8;z++)for(let x=-21;x<=-19;x++){p(X(x),7,z,PALE);if(x===-19||Math.abs(z)===8)p(X(x),8,z,rfbM(z,4)?BXPN+1:GOLDL)}for(const z of[-1,0,1])for(let y=8;y<=11;y++)p(X(-22),y,z,y===11?GOLDL:AIR);
  // 屋頂正中的大鐘，左右各坐一尊雕像
  for(let z=-5;z<=5;z++)for(let y=14;y<=20;y++){const d=Math.hypot(z,y-17);p(X(-21),y,z,d<=2.3?(d>1.5?GOLDL:z===0&&y>=17?BXCO+3:BXCO):y<20-Math.max(0,Math.abs(z)-2)?SANDSTONE:AIR)}for(const z of[-6,6]){rfbSta(p,X(-21),14,z)}for(let z=-16;z<=16;z++)p(X(-31),21,z,GOLDL);
  // 沿牆的胸像、窗台上的金飾
  for(const s of[-1,1])for(let x=-19;x<=5;x+=5)for(const y of[6,12]){p(X(x),y,s*14,BXWA+3)}for(const s of[-1,1])for(let x=-20;x<=6;x+=4)rfbSta(p,X(x),15,s*15);
  for(const s of[-1,1]){// 迦百列翼與杜福爾樓：四根柱子的神殿正面
    for(let a=-8;a<=8;a++){for(let x=79;x<=82;x++){p(X(x),0,s*36+a,PALE);p(X(x),14,s*36+a,PALE);p(X(x),13,s*36+a,SANDSTONE);for(let y=15;y<=15+Math.floor((8-Math.abs(a))*.6);y++)p(X(x),y,s*36+a,x===82&&y>15&&Math.abs(a)<2&&y<18?GOLDL:PALE)}if(rfbM(a+7,14)%14===0||Math.abs(a)===2||Math.abs(a)===7)for(let y=1;y<=12;y++)p(X(82),y,s*36+a,y===12?GOLDL:PALE)}
    for(let y=1;y<=4;y++)p(X(78),y,s*36,AIR);for(let z=-1;z<=1;z++)for(let y=1;y<5;y++)p(X(78),y,s*36+z,AIR)}
  // 皇家金門：2008 年重建，貼了金箔
  for(let z=-28;z<=28;z++){const a=Math.abs(z),m=rfbM(z,7);if(a<3)continue;const x=X(80);p(x,0,z,PALE);if(m===0||a===3){for(let y=1;y<=6;y++)p(x,y,z,GOLDL);p(x,7,z,a%2?LANTERN:GOLDL)}else{p(x,1,z,GOLDL);for(let y=2;y<=4;y++)p(x,y,z,BXPN+1);p(x,5,z,GOLDL);if(m===3||m===4)p(x,6,z,GOLDL)}}for(let z=-2;z<=2;z++){p(X(80),7,z,GOLDL);p(X(80),8,z,Math.abs(z)<2?GOLDL:AIR);p(X(80),0,z,PALE)}p(X(80),9,0,BWOOL);p(X(80),10,0,GOLDL);
  for(const s of[-1,1])for(const x of[14,34,54,74]){p(X(x),1,s*24,LPOST);p(X(x),2,s*24,LPOST);p(X(x),3,s*24,LANTERN)}p.chest(X(-24),1,5,1,1)};
/* ---------- 鏡廳 ---------- 73×10.5×12.3，17 扇窗對 17 面鏡牆；還有國王寢宮、王后階梯 */
RFB.mirror=p=>{// 中心在宮殿座標 (-46,0)，y=7 是二樓地板
  const X=x=>x+46;for(let z=-36;z<=36;z++){const m=rfbM(z+2,4),dz=Math.abs(m-2),pier=m===0;for(let x=-51;x<=-41;x++){p(X(x),7,z,rfbM(x+z,6)===0||rfbM(x-z,6)===0?BXWD+17:(x+z)&1?BXWD+1:BXWD+9);const e=Math.min(x+51,-41-x),h=e<1?17:e<2?18:19;for(let y=h;y<=19;y++){const r=rfbM(z+18,36)<2||rfbM(z,12)===6;p(X(x),y,z,y===h&&r?GOLDL:h===17?GOLDL:[BXCO+8,BXCO+1,BXCO+6,BXCO+8,BXCO+9,BXCO,TERRA+1][(hash(x>>1,z>>1,5)*7)|0])}}
    for(let y=8;y<=19;y++){const ar=!pier&&rfbAr(m-2,y-8,1,5);p(X(-40),y,z,ar?GLASS:pier?(y===13?GOLDL:ROSES):y===15?GOLDL:CALCITE);p(X(-39),y,z,BXCO+1)}if(pier)for(let y=8;y<=16;y++)p(X(-52),y,z,y===13?GOLDL:ROSES);
    if(pier&&Math.abs(z)<35){p(X(-41),8,z,GOLDL);p(X(-41),9,z,GOLDL);p(X(-41),10,z,MLAMP);if(rfbM(z,8)===2){p(X(-51),8,z,BXWA+3);p(X(-51),9,z,PALE)}}
    if(rfbM(z,4)===0)for(const x of rfbM(z,8)?[-46]:[-49,-46,-43]){const l=x===-46?14:13;for(let y=l+1;y<=18;y++)p(X(x),y,z,CHAIN);p(X(x),l,z,MLAMP)}}
  // 通往寢宮、和平廳、戰爭廳的門
  const dr=(z0,z1)=>{for(let z=z0;z<=z1;z++)for(let x=-40;x<=-37;x++){for(let y=8;y<=11;y++)p(X(x),y,z,AIR);p(X(x),12,z,GOLDL);p(X(x),7,z,BXWD+9)}};dr(-1,1);dr(19,21);dr(-21,-19);
  for(const s of[-1,1]){for(let x=-51;x<=-39;x++)for(let y=8;y<=15;y++){const o=Math.abs(x+46)<2&&y<13;p(X(x),y,s*37,o?AIR:y===13||x%4===0?GOLDL:s<0?BXCO+7:ROSES)}for(let a=-3;a<=3;a++)for(let y=9;y<=15;y++){const d=Math.hypot(a/2.6,(y-12)/3.2);if(d<=1)p(X(-39),y,s*44+a,d>.75?GOLDL:s<0?PALE:BXCO+8)}p(X(-45),14,s*44,CHAIN);p(X(-45),13,s*44,MLAMP)}
  // 國王寢宮：正對大理石庭院的陽台，紅金大床前面有金欄杆
  for(let x=-36;x<=-23;x++)for(let z=-7;z<=7;z++){const e=Math.abs(z)===7||x===-36,W=e?(y=>y===8||y===13?GOLDL:rfbM(x+z,4)===0?GOLDL:RWOOL):0;p(X(x),7,z,(x+z)&1?BXWD+9:BXWD+1);for(let y=8;y<=13;y++)p(X(x),y,z,e&&!(x===-36&&Math.abs(z)<2&&y<12)&&!(Math.abs(z)===7&&Math.abs(x+30)<2&&y<12)?W(y):AIR)}
  for(let z=3;z<=6;z++)for(let x=-33;x<=-27;x++){p(X(x),12,z,z===3||x===-33||x===-27?GOLDL:RWOOL)}for(const x of[-33,-27])for(let y=8;y<=11;y++)p(X(x),y,5,y<11?RWOOL:GOLDL);for(let x=-32;x<=-28;x++){for(let z=4;z<=6;z++)p(X(x),8,z,z===6?GOLDL:RWOOL);p(X(x),9,6,GOLDL)}for(let x=-35;x<=-24;x++)if(Math.abs(x+24.5)>1)p(X(x),8,1,BXPN+1);p(X(-30),13,-2,CHAIN);p(X(-30),12,-2,MLAMP);p.chest(X(-24),8,5,0,2);
  // 王后階梯：從庭院一樓往上
  for(let x=-33;x<=-20;x++)for(let z=17;z<=22;z++){for(let y=1;y<=13;y++)p(X(x),y,z,y===7?(x<-24?AIR:BXCO+1):AIR);p(X(x),0,z,(x+z)&1?BXCO+3:BXCO)}for(let i=0;i<7;i++)for(let z=18;z<=21;z++){const x=-31+i;for(let y=1;y<=i;y++)p(X(x),y,z,PALE);p(X(x),1+i,z,BXST+3,0)}for(let i=0;i<7;i++)for(const z of[17,22]){p(X(-31+i),2+i,z,BXPN+1);for(let y=1;y<=1+i;y++)p(X(-31+i),y,z,CALCITE)}for(let z=17;z<=22;z++)p(X(-33),7,z,BXCO+1);for(let z=17;z<=22;z++)p(X(-32),7,z,BXCO+1);for(let z=17;z<=22;z++)p(X(-32),8,z,BXPN+1);for(let x=-32;x<=-25;x++)for(const z of[16,23])if(z===16)p(X(x),8,z,BXPN+1);p(X(-27),13,20,MLAMP);
  for(let z=14;z<=17;z++)for(let x=-33;x<=-31;x++)for(let y=1;y<=4;y++)p(X(x),y,z,AIR);for(const s of[-1,1])for(let y=1;y<=4;y++)for(let x=-32;x<=-30;x++)p(X(x),y,s*7,AIR);p(X(-28),6,0,LANTERN);p(X(-28),6,11,LANTERN);
  // 花園側立面：三段突出的列柱，上面站著雕像
  for(const[c,n]of[[0,12],[-44,6],[44,6]])for(let z=c-n;z<=c+n;z++){const col=rfbM(z+2,4)===0;for(let x=-54;x<=-53;x++){p(X(x),0,z,PALE);p(X(x),7,z,PALE);p(X(x),16,z,PALE);if(col){for(let y=1;y<=6;y++)p(X(x),y,z,SANDSTONE)}}if(col){for(let y=8;y<=15;y++)p(X(-54),y,z,PALE);for(let i=0;i<4;i++)p(X(-54),17+i,z,i===3?BXWA+3:PALE)}else p(X(-54),8,z,BXWA+3)}
  for(let z=-1;z<=1;z++)for(let x=-54;x<=-52;x++)for(let y=1;y<=4;y++)p(X(x),y,z,AIR);for(let z=-1;z<=1;z++)for(let x=-41;x<=-36;x++)for(let y=1;y<=4;y++)p(X(x),y,z,AIR);p(X(-46),6,0,LANTERN);p.chest(X(-46),8,-35,5,2)};
/* ---------- 皇家禮拜堂 ---------- 42×24×40，兩層；樓上是國王的位子 */
RFB.chapel=p=>{// 中心在宮殿座標 (51,-65)，祭壇在東
  const I=(x,z)=>x<=12?Math.min(12-Math.abs(z),x+21):12-Math.hypot((x-12)*1.33,z);for(let x=-22;x<=22;x++)for(let z=-13;z<=13;z++){const d=I(x,z);if(d<0)continue;const w=d<1,t=x>12?Math.round(Math.atan2(z,(x-12)*1.33)*12):x,m=rfbM(t,5),sp=Math.abs(z)<=6&&x<=12||Math.hypot(Math.max(0,x-12)*1.33,z)<=6.5,pl=!w&&!sp&&d>=4&&d<6&&m===0,nv=sp;
    p(x,0,z,w?PALE:Math.hypot(x+4,z)<4?(Math.hypot(x+4,z)<2?GOLDL:BXCO+9):(x+z)%4===0?BXCO+12:(x+z)&1?BXCO:BXCO+1);
    for(let y=1;y<=26;y++){let k=AIR;if(w)k=y<7?(m===2&&y>2&&y<6?GLASS:SANDSTONE):y===7||y===20?PALE:y<20?(m>0&&m<4&&y>8&&rfbAr(m-2,y-9,1,8)?(rfbAr(m-2,y-9,0,8)?GLASS:SGLASS+1):PALE):y>21&&y<25&&m===2?GLASS:SANDSTONE;else if(y===8&&!nv)k=(x+z)&1?PALE:BXCO+1;else if(y===9&&!nv&&d>=4&&d<6&&m!==0)k=AIR;if(pl&&y!==8)k=y<8?SANDSTONE:y<18?PALE:y===18?GOLDL:PALE;p(x,y,z,k)}
    if(!w&&!nv&&x<=12&&Math.abs(z)===7&&rfbM(x,5))p(x,9,z,BXWA+3);
    // 拱頂和濕壁畫
    if(!w){const v=26+Math.round(Math.sqrt(Math.max(0,1-(z/12)**2))*4),h=hash(x>>1,3,z>>1);p(x,v,z,rfbM(x,10)===0?GOLDL:[BXCO+8,BXCO+8,BXCO+1,BXCO+6,BXCO+9,BXCO+12,BXCO][h*7|0]);for(let y=27;y<v;y++)p(x,y,z,AIR);if(v<27)p(x,27,z,PALE)}
    const rr=x>12?12-Math.hypot((x-12)*1.33,z):12-Math.abs(z),H=26+Math.round(Math.min(rr,x+21+3)*1);p(x,H,z,KWARA);p(x,H-1,z,x>12&&!w?(rfbM(x+z,5)?BXCO+8:GOLDL):KWARA);if(w)p(x,27,z,rfbM(t,5)===0?PALE:BXWA+3);if(x===-21)for(let y=27;y<H;y++)p(x,y,z,SANDSTONE)}
  for(let x=-20;x<=12;x++){p(x,38,0,GOLDL);if(x%6===0)p(x,39,0,GOLDL)}for(const s of[-1,1])for(let x=-20;x<=12;x+=5)rfbSta(p,x,27,s*12);
  // 祭壇：金色光芒
  for(let z=-3;z<=3;z++)for(let y=1;y<=7;y++)if(Math.hypot(z,y-5)<3.2)p(17,y,z,hash(1,y,z)<.75?GOLDL:BXCO);p.box(14,1,-2,15,1,2,ROSES);p.box(14,2,-1,14,2,1,CARPET);p(14,2,-2,CANDLE+3);p(14,2,2,CANDLE+3);for(let z=-4;z<=4;z++)for(let y=9;y<=17;y++)if(Math.abs(z)>1||y<11)p(17,y,z,y===9||y===17?GOLDL:z&1?IRONBLK:GOLDL);p.box(12,8,-3,16,8,3,BXCO+1);for(let z=-3;z<=3;z++)p(12,9,z,BXWA+3);
  // 樓上國王的位子，連到宮殿二樓；轉角的旋梯改成梯子
  for(let z=-6;z<=6;z++)for(let x=-20;x<=-16;x++)p(x,8,z,x===-18||z%3===0?RWOOL:PALE);for(let z=-6;z<=6;z++)p(-16,9,z,Math.abs(z)<2?AIR:BXWA+3);p(-19,9,0,RWOOL);for(const x of[-14,-4,6])for(const z of[0]){for(let y=19;y<=29;y++)p(x,y,z,CHAIN);p(x,18,z,MLAMP)}for(const x of[-14,-4,6])for(const s of[-1,1]){p(x,7,s*9,LANTERN);p(x,17,s*10,LANTERN)}
  p.lad(-20,1,9,-10,3);p(-20,8,-10,LADDER,3);for(let x=-12;x<=8;x+=4)for(const s of[-1,1])for(let z=2;z<=4;z++)p(x,1,s*z,BXWD+2,1);
  for(let y=1;y<=4;y++)for(const x of[-15,-14,-13])p(x,y,12,rfbAr(x+14,y,1,3)?AIR:PALE),p(x,y,11,AIR),p(x,y,13,AIR);p.box(-15,0,13,-13,0,14,PALE);p.chest(-18,9,5,4,2);p.chest(10,1,-9,5,1)};
/* ---------- 拉托娜噴泉 ---------- 四層大理石，青蛙、烏龜噴水 */
RFB.latona=p=>{const T=[[13,1],[9.5,2],[6.5,3],[3.5,4]];for(const[r,y]of T)p.disc(0,y,0,r,(a,c)=>{const d=Math.hypot(a,c);return d>r-1.2?((Math.round(Math.atan2(c,a)*r/2)&1)?ROSES:CALCITE):y===4?CALCITE:WATER});p.disc(0,0,0,13,CALCITE);for(const[r,y,n]of[[12.2,2,20],[8.8,3,14],[5.8,4,8]])for(let i=0;i<n;i++){const a=i/n*6.283,u=Math.round(Math.cos(a)*r),w=Math.round(Math.sin(a)*r);p(u,y,w,i&1?GOLDL:CU0);if(i%Math.ceil(n/3)===0)p(u,y,w,FOUNTAIN)}
  p.box(0,5,0,0,6,0,CALCITE);p.box(0,7,0,0,9,0,CALCITE);p(0,10,0,BXWA+3);p(-1,8,0,CALCITE);p(0,7,1,CALCITE);p(0,8,1,BXWA+3);p(0,7,-1,CALCITE);p(0,8,-1,BXWA+3);
  for(let i=0;i<10;i++){const a=i/10*6.283,u=Math.round(Math.cos(a)*18),w=Math.round(Math.sin(a)*16);p(u,0,w,SBRICK);p(u,1,w,i&1?FOUNTAIN:GOLDL)}for(const s of[-1,1]){p(-43,0,s*34,SBRICK);p(-43,1,s*34,FOUNTAIN)}for(let a=-26;a<=26;a+=13)for(const s of[-1,1])if(Math.abs(a)<27)rfbSta(p,a,1,s*30);for(const s of[-1,1]){p.box(30,1,s*18,32,1,s*18,SANDSTONE)}p.chest(-32,1,8,0,1)};
/* ---------- 阿波羅噴泉 ---------- 太陽神駕著四匹馬的金色戰車從水裡升起，朝著宮殿 */
RFB.apollo=p=>{p.disc(0,-1,0,7,SBRICK);for(let a=-6;a<=6;a++)for(let c=-5;c<=5;c++)if(Math.hypot(a/6,c/5)<1)p(a,0,c,hash(a,1,c)<.6?CU0:COBBLE);const O=GOLDL;p.box(-4,1,-1,-1,1,1,O);p.box(-4,2,-1,-4,3,1,O);p.box(-3,2,-1,-2,2,-1,O);p.box(-3,2,1,-2,2,1,O);for(const s of[-2,2]){p(-3,1,s,O);p(-3,2,s,O);p(-2,1,s,O)}p(-3,2,0,O);p(-3,3,0,O);p(-3,4,0,O);p(-3,5,0,O);p(-2,4,1,O);p(-2,4,-1,O);p(-3,4,-1,O);
  for(const[x,z]of[[2,-3],[3,-1],[3,1],[2,3]]){p.box(x,1,z,x+2,1,z,O);p.box(x+2,2,z,x+2,3,z,O);p(x+3,3,z,O);p(x,2,z,O)}for(const[a,c]of[[9,-8],[9,8],[-8,-7],[-8,7]]){p(a,0,c,CU0);p(a,1,c,O);p(a-1,0,c,O);p(a+1,1,c,O)}for(const[a,c]of[[7,0],[4,-6],[4,6],[-8,0]]){p(a,0,c,SBRICK);p(a,1,c,FOUNTAIN)}
  for(const s of[-1,1])for(let i=0;i<8;i++){rfbSta(p,-49+i*14,1,s*64)}p.chest(52,1,6,1,1);for(const z of[-14,14]){p.box(50,1,z-1,50,1,z+1,BXWD+9)}};
/* ---------- 大運河 ---------- 小威尼斯：碼頭、貢多拉和國王的小帆船 */
RFB.canal=p=>{const bt=(x,y,z,L,k,o)=>{for(let a=-L;a<=L;a++)for(let c=-2;c<=2;c++){const e=Math.abs(c)/2+Math.pow(Math.abs(a)/L,3);if(e<=1.02){p(x+a,y-1,z+c,k);p(x+a,y,z+c,e>.8||Math.abs(a)>=L-1?k:AIR)}}p(x-L,y+1,z,k);p(x+L,y+1,z,k);p(x-L,y+2,z,GOLDL);if(o){for(let y1=0;y1<16;y1++)p(x,y+y1,z,LOG);for(let i=0;i<9;i++)for(let c=-Math.min(5,i>>1);c<=Math.min(5,i>>1);c++)p(x+1,y+13-i,z+c,c===0&&i===4?GOLDL:BXCO);p(x,y+16,z,BWOOL);p(x-1,y+16,z,BWOOL);for(let c=-1;c<=1;c++)for(let q=3;q<=6;q++)p(x-q,y+2,z+c,RWOOL);for(const q of[3,6])for(const c of[-1,1])p(x-q,y+1,z+c,BXWD+9)}};
  // y=0 是岸邊地面；水面在 -1
  bt(-6,0,20,6,BXCO+3);bt(10,0,8,6,BXCO+3);bt(-24,0,-10,10,BXCO+9,1);bt(22,0,-20,5,BXCO+4);bt(-46,0,12,5,BXCO+7);
  for(let z=20;z<=31;z++)for(let x=2;x<=5;x++){p(x,0,z,BXWD+9);if((x===2||x===5)&&z%4===0){for(let y=-5;y<0;y++)p(x,y,z,LOG);p(x,1,z,FENCE)}}p(2,2,20,LANTERN);p(5,2,20,LANTERN);
  // 水手住的小房子
  for(const[X,Z]of[[-18,46],[4,48],[26,46]]){for(let x=-6;x<=6;x++)for(let z=-4;z<=4;z++){const e=Math.abs(x)===6||Math.abs(z)===4;p(X+x,0,Z+z,BXWD+9);for(let y=1;y<=4;y++)p(X+x,y,Z+z,e?(z===-4&&Math.abs(x)<1&&y<3?AIR:(y===2||y===3)&&(Math.abs(x)===3)?GLASS:y===4?SANDSTONE:BXCO):AIR);const r=5+Math.floor((4-Math.abs(z))*.9);for(let y=5;y<r;y++)p(X+x,y,Z+z,Math.abs(x)===6?BXCO:AIR);p(X+x,r,Z+z,TERRA+2)}p(X,4,Z,LANTERN);p(X+4,1,Z+2,BED);p(X-4,1,Z+2,BARREL)}p.chest(8,1,50,4,1);p(-16,1,49,DTAB)};
/* ---------- 柱廊樹叢 ---------- 32 根大理石柱圍成一圈，拱下各有一座噴泉 */
RFB.colon=p=>{const R=16;p.disc(0,0,0,25,(a,c)=>{const d=Math.hypot(a,c);return d>21?GRASS:d>18.5?PALE:d>13.5?CALCITE:d>5?SANDSTONE:PALE});p.disc(0,1,0,3,CALCITE);p.disc(0,2,0,1.5,PALE);p.box(0,3,0,0,7,0,PALE);p(0,8,0,BXWA+3);p(1,5,0,PALE);p(1,6,0,PALE);p(1,7,0,BXWA+3);p(-1,3,0,PALE);p(0,4,1,PALE);
  for(let a=-20;a<=20;a++)for(let c=-20;c<=20;c++){const d=Math.hypot(a,c);if(Math.abs(d-R)>1)continue;const q=((Math.atan2(c,a)/6.28318+1)*32)%1,i=Math.floor(((Math.atan2(c,a)/6.28318+1)*32))%32,m=Math.abs(q-.5);for(let y=7;y<=10;y++)p(a,y,c,y===10?PALE:y===9?SANDSTONE:m>.3||y===8&&m>.12?CALCITE:AIR);}
  for(let i=0;i<32;i++){const t=i/32*6.28318,u=Math.round(Math.cos(t)*R),w=Math.round(Math.sin(t)*R);for(let y=1;y<=7;y++)p(u,y,w,y===1||y===7?CALCITE:[ROSES,BXCO+8,CALCITE][i%3]);p(u,11,w,BXWA+3);const s=(i+.5)/32*6.28318,a=Math.round(Math.cos(s)*R),c=Math.round(Math.sin(s)*R);if(!(c<0&&Math.abs(a)<3)&&i%2===0){p(a,1,c,i%8===0?FOUNTAIN:FPOT)}}
  for(let y=1;y<=5;y++)for(let x=-2;x<=2;x++)for(let z=-25;z<=-14;z++)if(Math.abs(Math.hypot(x,z)-R)>1.2)p(x,y,z,AIR);p.chest(4,1,8,4,1)};
/* ---------- 王后農莊 ---------- 諾曼第式的木桁架屋、茅草頂、燈塔狀的馬爾博羅塔、水車磨坊 */
/* 一棟農舍：半寬 X、半深 Z、簷高 H；roof 是屋頂材料，正面朝 dz */
function rfbCot(p,x,z,X,Z,H,roof,dz,o={}){const pl=o.pl||BXCO+1,bm=BXWD+9,g=o.g||BXCO;for(let a=-X;a<=X;a++)for(let c=-Z;c<=Z;c++){const A=Math.abs(a),C=Math.abs(c),e=A===X||C===Z,t=C===Z?a:c,fr=c===dz*Z;p(x+a,0,z+c,e?STONE:BXWD+1);for(let y=1;y<H;y++){let k=AIR;if(e){const f=(y-1)%5,m=rfbM(t,4);k=(A===X&&C===Z)||f===4||m===0||f===(m===1?1:3)&&m!==2?bm:hash(a,y,c)<.12?pl:g;if((f===1||f===2)&&m===2)k=GLASS;if(fr&&a===0&&y<3)k=AIR}else if((y-1)%5===4)k=bm;p(x+a,y,z+c,k)}}
  const lx=X>=Z,m=lx?Z:X;for(let a=-X-1;a<=X+1;a++)for(let c=-Z-1;c<=Z+1;c++){const e=lx?Math.abs(c):Math.abs(a),l=lx?Math.abs(a):Math.abs(c),L=lx?X:Z,h=H+Math.round((m-e)*1.15);if(l<=L&&e<=m)for(let y=H;y<h;y++)p(x+a,y,z+c,l===L?(rfbM(e,3)===0?bm:g):AIR);p(x+a,h,z+c,roof);if(e<=m&&h>H)p(x+a,h-1,z+c,roof);if(roof===HAYR&&e===0)p(x+a,h+1,z+c,rfbM(l,3)?GRASS:FLOWER_B)}
  if(o.ch!==0){const u=x+(lx?X-2:0),w=z+(lx?0:Z-2);for(let y=H;y<=H+m*1.15+3;y++)p(u,y,w,BRICK)}p(x,3,z,LANTERN)}
RFB.hamlet=p=>{// 王后之屋：兩棟樓用木造長廊相連，外側有螺旋梯
  rfbCot(p,-22,-50,7,6,11,TERRA+2,1);rfbCot(p,14,-50,6,6,6,TERRA+2,1);for(let x=-15;x<=8;x++)for(let z=-46;z<=-43;z++){p(x,5,z,BXWD+1);if((z===-46||z===-43)&&rfbM(x,5)===0)for(let y=1;y<5;y++)p(x,y,z,BXWD+9);for(let y=6;y<=8;y++)p(x,y,z,AIR);if(z===-43||x===8&&z!==-46){p(x,6,z,FENCE);if(rfbM(x,2)===0){p(x,7,z,FPOT)}}if(z===-46)p(x,6,z,x<-13?AIR:FENCE)}for(let y=6;y<=7;y++)for(let z=-46;z<=-45;z++)p(-15,y,z,AIR);
  for(let i=0;i<5;i++)for(let z=-46;z<=-44;z++){const x=13-i;{p(x,1+i,-42+(z+45),BXWD+2,1);for(let y=1;y<1+i;y++)p(x,y,-42+(z+45),BXWD+9);for(let y=2+i;y<=4+i;y++)p(x,y,-42+(z+45),AIR)}}for(let z=-43;z<=-41;z++){p(8,5,z,BXWD+1);p(8,6,z,AIR);p(8,7,z,AIR);p(7,5,z,BXWD+1);p(7,6,z,z===-41?FENCE:AIR);p(7,7,z,AIR)}for(let y=1;y<5;y++)p(7,y,-41,BXWD+9);
  for(let y=6;y<=10;y++)for(let x=-28;x<=-16;x++)for(let z=-55;z<=-45;z++)if(y<10)p(x,y,z,AIR);p(-22,5,-50,BXWD+9);p(-22,9,-50,LANTERN);p.box(-24,6,-53,-20,6,-52,BXWD+17);p(-27,6,-54,BOOKSH);p(-27,7,-54,BOOKSH);p(-17,6,-54,FIREPL);p.box(-24,1,-51,-20,1,-50,BXWD+17);p(-27,1,-55,FIREPL);p.chest(-27,6,-50,1,2);
  // 馬爾博羅塔：湖邊的圓塔，外面有樓梯
  const tx=36,tz=-22;p.disc(tx,0,tz,6,COBBLE);for(let y=-4;y<=16;y++)p.disc(tx,y,tz,4,(a,c)=>{const d=Math.hypot(a,c);return d>2.9?(y>3&&y%5===2&&(a===0||c===0)?GLASS:y===8||y===16?PALE:y<8?(hash(a,y,c)<.4?STONE:COBBLE):BXCO+1):y===0||y===8||y===16?BXWD+9:AIR});p.disc(tx,17,tz,5,(a,c)=>Math.hypot(a,c)>4.2?FENCE:AIR);p.disc(tx,16,tz,5,BXWD+9);p.lad(tx-2,1,16,tz,3);p(tx-2,17,tz,AIR);p.box(tx-1,1,tz+3,tx+1,2,tz+4,AIR);p.box(tx-3,1,tz-1,tx-3,16,tz+1,COBBLE);p.box(tx,17,tz,tx,19,tz,LOG);p(tx,20,tz,LANTERN);p.chest(tx+2,9,tz,0,1);p(tx,7,tz,LANTERN);p.disc(tx,0,tz+6,2,COBBLE);
  // 水車磨坊、乳品房、農舍、穀倉、門房
  rfbCot(p,-46,-4,6,5,6,HAYR,1);for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++){const d=Math.hypot(a,c);if(d<3.5&&(d>2.3||a===0||c===0))p(-39,3+a,-4+c,BXWD+9)}p.box(-40,3,-4,-38,3,-4,LOG);
  rfbCot(p,54,8,6,5,6,HAYR,1);p.box(50,1,6,58,1,6,CALCITE);p.box(51,2,6,57,2,6,FPOT);rfbCot(p,30,52,7,5,6,TERRA+2,-1);rfbCot(p,-30,52,7,5,6,HAYR,-1);rfbCot(p,2,-86,9,6,7,HAYR,1,{ch:0});p.box(-5,1,-90,3,2,-90,HAYR);rfbCot(p,-62,-60,5,5,6,HAYR,1);
  // 小石橋和碼頭
  for(let z=30;z<=48;z++)for(let x=-4;x<=-1;x++){if(z<40){p(x,0,z-2,BXWD+9);if(z%4===0)for(let y=-3;y<0;y++)p(x,y,z-2,LOG)}}p(-4,1,28,FENCE);p(-1,1,28,FENCE);p(-4,2,28,LANTERN);
  p.disc(0,1,64,2,COBBLE);p.disc(0,1,64,1,WATER);for(const s of[-2,2]){p(s,2,64,LOG);p(s,3,64,LOG);p(s,4,64,LOG)}for(let x=-3;x<=3;x++)for(let z=62;z<=66;z++)p(x,5+(Math.abs(z-64)<1?1:0),z,HAYR);p.chest(-31,1,55,5,1)};
const RFBK=[
 {k:'court',n:'凡爾賽宮大理石庭院',h:'穿過皇家金門，走到最裡面鋪黑白大理石的小庭院',u:710,w:0,g:40,r:26,br:92,lod:2,a:[95,0]},
 {k:'mirror',n:'鏡廳',h:'從大理石庭院正中的門進去，左轉上王后階梯，二樓往西走',u:654,w:0,g:40,r:36,s:40,br:58,lod:2,y:7,a:[33,0]},
 {k:'chapel',n:'皇家禮拜堂',h:'宮殿北側屋頂最高的那棟，側門在南邊窄院子裡',u:751,w:-65,g:40,r:20,br:32,lod:2,a:[-14,16]},
 {k:'latona',n:'拉托娜噴泉',h:'從宮殿露台往西走，下了大階梯就是',u:438,w:0,g:28,r:26,br:56,a:[33,0]},
 {k:'colon',n:'柱廊樹叢',h:'皇家大道南邊的樹林裡，從樹籬的缺口進去',u:203,w:72,g:20,r:20,br:28,a:[0,-23]},
 {k:'apollo',n:'阿波羅噴泉',h:'皇家大道的盡頭，太陽神的戰車正要衝出水面',u:-40,w:0,g:13,r:30,br:84,a:[52,0]},
 {k:'canal',n:'大運河',h:'寬 62 公尺，沿著南岸走到小威尼斯的碼頭',u:-300,w:0,g:13,r:44,br:72,a:[0,36]},
 {k:'hamlet',n:'王后農莊',h:'宮殿西北邊的森林裡，湖邊一圈茅草屋和一座圓塔',u:150,w:-650,g:20,r:50,br:100,a:[0,-40]}];
/* 花園的孔雀：會開屏，摸摸牠會叫 */
Object.assign(MOBDEF,{rfbpea:{name:'藍孔雀',hp:10,w:.6,h:1,speed:1.1,body:0x1a4aa8,drops:[],sound:[620,520],use:rfbPet,mk:({P2,m,mat,mats,pivot,legs,root})=>{const g=mat(0x1c7a4a),t=mat(0xb09a6a),e=mat(0x20b0a8);mats.push(g,t,e);boxM(.3,.32,.5,m,0,.55,0,root);for(const x of[-.09,.09]){const l=pivot(x,.4,0);boxM(.05,.4,.05,t,0,-.2,0,l);legs.push(l)}const h=pivot(0,.7,.24);P2.head=h;boxM(.12,.42,.12,m,0,.18,0,h);boxM(.16,.16,.2,m,0,.44,.04,h);boxM(.05,.05,.12,t,0,.43,.18,h);boxM(.12,.14,.03,e,0,.6,.02,h);const q=boxM(.42,.06,1.15,g,0,.56,-.75,root);q.rotation.x=.12;for(let i=0;i<5;i++)boxM(.09,.03,.09,e,(i%3-1)*.14,.62,-.5-i*.18,root)}}});
Object.assign(BCW,{rfbpea:'真實比例・凡爾賽與法國城堡'});TAPFRIEND.add('rfbpea');
function rfbPet(mb){swing();mobSound(mb,1);glowBurst(mb.p.x,mb.p.y+1,mb.p.z,0x40e0c0,8,.8);toast(['孔雀抖了抖羽毛，尾巴上有好多眼睛圖案','牠大叫一聲，整座花園都聽得到','孔雀歪著頭，等你給牠麵包屑'][Math.random()*3|0]);return true}
function rfbSpw(T,F){const u=P.p.x-THX,w=P.p.z-T.Z,n={};for(const m of mobs)n[m.type]=(n[m.type]||0)+1;const A=Math.random()*6.283,r=16+Math.random()*28,U=Math.floor(u+Math.cos(A)*r),W=Math.floor(w+Math.sin(A)*r),x=THX+U,z=T.Z+W;if(!loadedAt(x,z))return;const y=chunks.get(K(x>>4,z>>4)).hmap[(x&15)+(z&15)*CS],b=getBlock(x,y-1,z);if(!SOLID[b]||b===LEAVES||getBlock(x,y,z)!==AIR||getBlock(x,y+1,z)!==AIR||Math.abs(y-P.p.y)>12)return;const t=F(U,W,b,y);if(!t||(n[t]||0)>=(t==='rfbpea'?2:5))return;const m=spawnMob(t,x+.5,y+.05,z+.5);if(m){m.home=[x+.5,y,z+.5];if(t==='villager'){m.prof=PROFS[Math.random()*PROFS.length|0];m.R.mats[0].color.setHex([0x2a4a8a,0xa83a4a,0xd8c8a0,0x4a7a5a][Math.random()*4|0])}}}
const rfbLoot=()=>[[EMERALD,3,8,.6],[GINGOT,2,6,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]];
const rfbT=thmAdd({k:'versailles1',real:1,H:112,n:'真實比例・凡爾賽',sn:'太陽王請柬',d:'1 格就是 1 公尺：鏡廳、皇家禮拜堂、花園噴泉和望不到底的大運河',in:'從宮門走到大運河，每一步都是真實距離',R:1500,G:RFBG,fg:40,sp:[925,0,1.571,.02],fr:[930,-8],fb:GOLDL,pad:4,col:rfbCol,trees:rfbTrees,marks:RFBK.filter(m=>RFB[m.k]),
 zone:(u,w)=>{const x=u-RFBU,a=Math.abs(w);if(Math.hypot(u-150,w+650)<130)return'王后農莊';if(x>214)return'凡爾賽市街';if(x>=-52)return rfbPal(x,w)>=0?'凡爾賽宮':a<70?'榮譽庭院':'花壇';if(x>-205)return'水花壇';if(x<-790)return rfbCan(x,w)>0?'大運河上':'大運河畔';return a<=26?'皇家大道':a<=332?'樹叢花園':'小獵場森林'},
 loot:rfbLoot,spawn(){rfbSpw(rfbT,(u,w,b,y)=>{const x=u-RFBU,h=Math.hypot(u-150,w+650)<130;if(y>rfbH(u,w)+2)return null;return h&&b===GRASS?(Math.random()<.5?'sheep':Math.random()<.5?'cow':'chicken'):x>-800&&Math.abs(w)<340?(Math.random()<.3&&x<-52?'rfbpea':'villager'):b===GRASS?'sheep':null})},
 onStamp(n,N){if(n===N){achieve('rfball');if(survival())thmGive(DIAMOND,6);toast('凡爾賽走遍了！得到六顆鑽石',true)}},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#9cc8ee',0,0,120,72);R('#f4f8fc',12,8,24,4);R('#f4f8fc',78,12,30,4);R('#e0cc98',6,24,108,22);R('#c8b078',6,33,108,1);R('#e0cc98',38,20,44,26);R('#6a7080',88,10,12,14);R('#d8b040',93,6,2,5);for(let i=0;i<17;i++){R('#4a6078',10+i*6,26,3,6);R('#4a6078',10+i*6,37,3,8)}R('#5a9a44',0,46,120,26);R('#dccfa4',46,46,28,26);R('#4a90d0',52,50,16,8);R('#e8f4ff',59,44,2,10);R('#d8b040',57,53,6,3);for(let i=0;i<4;i++){R('#2f6a30',10+i*9,50+i*3,5,8);R('#2f6a30',105-i*9,50+i*3,5,8)}}});
for(const m of rfbT.marks){m.nf=1;m.build=RFB[m.k]}
ACHV.push(['rfball','太陽王的客人','在真實比例的凡爾賽，每個地標都到過']);
if(typeof rpFw!=='undefined')rpFw.set(rfbT,rfbFar);
/* ==================== 第二個世界：羅亞爾河城堡與南法古橋 ====================
   香波堡 156×117、高 56、主樓 45 見方、塔徑 20；雪儂梭堡 長廊 60×6；嘉德水道橋 高 48.8、長 275、三層 6／11／35 拱；
   亞維儂斷橋 剩四拱、每拱約 31～33、寬 4；卡爾卡松 兩圈城牆共約 3 公里、52 座塔。河面比地面低 4 公尺 */
const RFBSG=16,RFBSC=[0,-480],RFBSK=[-480,430,250,140],RFBSP=[120,470];
/* 河：北岸、南岸；回傳離岸距離，正的在水裡 */
const rfbsN=u=>-12-178*rfbS(190,340,u)-(u<-440?6*Math.sin((u+440)/40):0),rfbsS=u=>72+38*rfbS(190,340,u)+(u<-440?6*Math.sin((u+440)/50):0),rfbsGd=w=>120+8*Math.sin((w-470)/60);
const rfbsR=(u,w)=>Math.max(Math.min(w-rfbsN(u),rfbsS(u)-w),w>40?20-Math.abs(u-rfbsGd(w)):-99);
/* 卡爾卡松：離內牆的距離（正的在外面）和沿著城牆的位置 */
const RFBSA=(()=>{const L=[0];let s=0;for(let i=1;i<=720;i++){const a=(i-1)/720*6.28318,b=i/720*6.28318;s+=Math.hypot(250*(Math.cos(b)-Math.cos(a)),140*(Math.sin(b)-Math.sin(a)));L.push(s)}return L})();
let rfbsD=0,rfbsL=0;function rfbsRg(u,w){const[cx,cz,A,B]=RFBSK,a=u-cx,b=w-cz,q=(a/A)**2+(b/B)**2,g=Math.hypot(a/(A*A),b/(B*B))||1e-6;rfbsD=(q-1)/(2*g)/Math.max(1,Math.sqrt(q)*.5+.5);const t=(Math.atan2(b/B,a/A)/6.28318+1)%1*720,i=t|0;rfbsL=RFBSA[i]+(RFBSA[i+1]-RFBSA[i])*(t-i);return rfbsD}
const rfbsNear=(u,w)=>Math.abs(u-RFBSK[0])<360&&Math.abs(w-RFBSK[1])<250;
function rfbsH(u,w){let h=0;if(rfbsNear(u,w)){const d=rfbsRg(u,w);h=Math.max(h,20*(1-rfbS(18,84,d)))}
  const x=Math.abs(u-RFBSP[0]),z=Math.abs(w-RFBSP[1]);if(x<250&&z<170){const v=x<40?-1:x<71?-1+(x-40)*.62:x<121?18.2+(x-71)*.4:x<135?38.2+(x-121)*.42:44,f=(1-rfbS(150,245,x))*(1-rfbS(50,165,z));h=Math.max(h,v*f+(v>4&&z>9?2*Math.sin(u/7)*Math.cos(w/9)*f:0))}
  const R=Math.hypot(u,w);if(R>640&&w<-60)h=Math.max(h,14*rfbS(640,840,R)*(.6+.4*Math.sin(u/60)*Math.cos(w/50)));
  const r=rfbsR(u,w);if(r>-7)h=Math.min(h,r>0?-9:-4+Math.max(0,-r)*.62);return Math.round(h)}
/* 卡爾卡松城牆的一柱：內牆高 14、外牆高 10，塔每 50 公尺一座 */
const RFBSI=RFBSA[720]/26;
const rfbsWm=(a,y,b,d)=>{const h=hash(a,y,b);return y<5&&d?h<.5?SANDSTONE:h<.7?BRICK:COBBLE:h<.55?SANDSTONE:h<.8?PALE:h<.92?SBRICK:COBBLE};
function rfbsWall(u,w,A,set){const d=rfbsD,s=rfbsL;if(d>19||d<-7)return false;
  const s1=rfbM(s+RFBSI/2,RFBSI)-RFBSI/2,k1=Math.floor((s+RFBSI/2)/RFBSI),s2=rfbM(s,RFBSI)-RFBSI/2,t1=Math.hypot(s1,d-1),t2=Math.hypot(s2*1.05,d-14),gate=s<20||s>RFBSA[720]-20;
  const tw=(t,r,H,rf,o)=>{const sh=t>r-1.4;set(A,sh?STONE:BXWD+9);for(let y=1;y<=H;y++)set(A+y,sh?(y===H?PALE:y%6===4&&hash(u>>1,y,w>>1)<.13?AIR:rfbsWm(u,y,w,o)):y%7===0?BXWD+9:AIR);if(rf){const h=H+1+Math.round((r+.6-t)*(rf===1?2.2:.7)),k=rf===1?KWARA:TERRA+2;for(let y=Math.max(H+1,h-3);y<=h;y++)set(A+y,k)}else if(sh&&(u+w)&1)set(A+H+1,PALE)};
  if(!gate&&t1<4.8){tw(t1,4.8,k1%2?21:19,k1%3===0?2:1,k1%3===0);return true}if(!gate&&t2<4){tw(t2,4,12,0,0);return true}
  if(d>=0&&d<2.4){const H=14;set(A,STONE);for(let y=1;y<=H;y++)set(A+y,rfbsWm(u,y,w,k1%3===0));if(d>1.2)set(A+H+1,Math.floor(s)%3?PALE:AIR),set(A+H+2,Math.floor(s)%3?SANDSTONE:AIR);return true}
  if(d>-1.6&&d<0){set(A,SANDSTONE);set(A+13,BXWD+9);if(rfbM(Math.floor(s),6)===0)for(let y=1;y<13;y++)set(A+y,LOG);if(d<-.9&&rfbM(Math.floor(s),2)===0)set(A+14,FENCE);return true}
  if(d>=13&&d<15){set(A,STONE);for(let y=1;y<=8;y++)set(A+y,rfbsWm(u,y,w,0));if(d>14)set(A+9,Math.floor(s)%3?PALE:AIR),set(A+10,Math.floor(s)%3?SANDSTONE:AIR);return true}
  set(A,d>2.4&&d<13?(hash(u,3,w)<.25?SANDSTONE:GRASS):d>15?GRASS:COBBLE);return true}
/* 南法的小街屋：灰泥牆、木窗板、紅瓦 */
function rfbsHouse(u,w,X0,Z0,A,set){const X=rfbM(u-X0,46),Z=rfbM(w-Z0,30),d=Math.min(X-4,45-X,Z-4,29-Z);if(d<0)return false;const lx=Math.min(Z-4,29-Z)<=Math.min(X-4,45-X),bx=Math.floor((u-X0)/46),bz=Math.floor((w-Z0)/30),t=(lx?X:Z)-4,n=t/7|0,m=t%7,back=lx?(Z<17?0:1):(X<25?2:3),id=hash(bx*9+n,bz,back),H=id<.45?7:id<.8?10:8,K=[SANDSTONE,BXWD+1,PALE,TERRA+1,BXCO,COBBLE,BXCO+1][id*47%7|0],sh=[BXCO+9,BXCO+7,BXCO+12,BXCO+8,TERRA+3][id*31%5|0];
  if(d>8){set(A,GRASS);return true}const wall=d===0||d===8||m===0;set(A,wall?STONE:BXWD+9);for(let y=1;y<=H;y++){let k=AIR;const f=(y-1)%4;if(d===0)k=m===2&&y<3?AIR:m===2&&y===3?BXWD+9:(m===4||m===2&&y>4)&&f>0&&f<3?GLASS:(m===5||m===3)&&f>0&&f<3&&y>4?sh:K;else if(wall)k=K;else if(f===3)k=BXWD+9;else if(d===6&&y===1&&m===3)k=BXWD+17;else if(d===7&&m===5&&y<4)k=BOOKSH;set(A+y,k)}
  const q=Math.min(d,8-d),h=H+1+Math.floor(q*.6);for(let y=H+1;y<h;y++)set(A+y,wall?K:BXWD+9);set(A+h,id*13%1<.7?TERRA+2:TERRA+0);if(d===4&&m===1&&id<.6)for(let y=1;y<4;y++)set(A+h+y,BRICK);return true}
/* ---------- 香波堡 ---------- 原點在城堡中央，正面朝南（z 為正）；主樓 45 見方，四角圓塔直徑 20 */
const RFBSZ=30,RFBSW=(t,y)=>{const f=y%8,m=rfbM(t,5);return f===0||f===7?CALCITE:m===0?CALCITE:(m===2||m===3)&&f>1&&f<6?GLASS:PALE};
const rfbsTw=[[-22,8,10,0],[22,8,10,0],[-22,52,10,0],[22,52,10,0],[-68,47,10,0],[68,47,10,0],[-70,-50,8,1],[70,-50,8,1]];
function rfbsCham(x,z,A,set){const X=Math.abs(x),K=z-RFBSZ,E=Math.abs(K);if(X>80||z<-60||z>62)return false;
  for(const[a,b,r,l]of rfbsTw){const d=Math.hypot(x-a,z-b);if(d>r+.3)continue;const sh=d>r-1.3,inK=!l&&X<=22&&E<=22,t=Math.round(Math.atan2(z-b,x-a)*r),top=l?7:24;if(inK&&d<r-1.3)break;if(inK)break;set(A,sh?STONE:BXWD+1);for(let y=1;y<=top;y++)set(A+y,sh?RFBSW(t,y):y%8===0?BXWD+9:y%8===7&&d<1?LANTERN:AIR);if(l){set(A+top+1,sh?BXWA+3:BXCO+1);return true}
    const h=25+Math.round((r+.3-d)*1.55);if(sh)set(A+25,CALCITE);for(let y=Math.max(25,h-2);y<=h;y++)set(A+y,y===25&&sh?CALCITE:KWARA);return true}
  if(X<=22&&E<=22){// 主樓：十字大廳寬 9，四角各一套房間
    const w=X===22||E===22,t=X===22?K:x,c=X<=4||E<=4,ci=Math.hypot(x,K),iw=!c&&(X===5||E===5||X===14&&E>5&&E<22),tur=X>12&&E>12&&Math.hypot(X-22,E-22)<=10.3&&Math.hypot(X-22,E-22)>9;set(A,w?STONE:(x+z)&1?BXCO+1:PALE);
    for(let y=1;y<=23;y++){const f=y%8;let k=AIR;if(w)k=X<=1&&E===22&&f>0&&f<5&&y<8?AIR:RFBSW(t,y);else if(f===0)k=ci<5.4?AIR:c?((x+z)&1?PALE:BXCO+1):BXWD+1;else if(iw||tur)k=(X===5&&E===9||E===5&&X===9||X===14&&E===9||tur&&Math.abs(X-E)<2)&&f<4?AIR:f===7?CALCITE:PALE;else if(f===7&&c&&ci>6)k=y>16?(rfbM(x,3)===0||rfbM(z,3)===0?CALCITE:PALE):AIR;else if(f===7&&X===10&&E===10)k=LANTERN;else if(f===1&&X===8&&E===20&&!tur)k=BXWD+17;set(A+y,k)}
    set(A+24,ci<5.4?AIR:w?CALCITE:(x+z)&1?PALE:BXCO+1);if(w)set(A+25,BXWA+3);
    if(X>6&&E>6&&!w){const q=Math.min(X-7,20-X,E-7,20-E),h=26+Math.min(9,Math.round(q*1.7));if(q>=0){if(q===0){set(A+25,CALCITE);set(A+26,CALCITE)}set(A+h,KWARA);if(h>27)set(A+h-1,KWARA);if(h>28)set(A+h-2,KWARA)}}return true}
  // 兩翼、矮牆和庭院
  if(X>22&&X<70&&z>=40&&z<=54){const w=z===40||z===54,q=Math.min(z-40,54-z);set(A,w?STONE:BXWD+1);for(let y=1;y<=20;y++)set(A+y,w?(rfbM(X,10)===5&&z===40&&y<4?AIR:RFBSW(x,y)):y%8===0?BXWD+9:X%12===0&&Math.abs(z-47)>1?PALE:y%8===7&&X%12===6&&z===47?LANTERN:AIR);const h=21+Math.round(q*1.3);if(w)set(A+21,CALCITE);for(let y=Math.max(21,h-1);y<=h;y++)set(A+y,q?KWARA:CALCITE);if(q===1&&rfbM(X,10)===5){set(A+23,GLASS);set(A+24,GLASS);set(A+25,CALCITE)}return true}
  const e=Math.min(78-X,z+58);if(e<0)return false;if(z>54||X>=70&&z>40)return false;
  if(e<=8){const w=e===0||e===8,t=78-X<z+58?z:x,g=X<=3&&z<-49;set(A,w?STONE:BXWD+1);for(let y=1;y<=7;y++)set(A+y,g&&y<6?AIR:w?(e===8&&rfbM(t,10)===5&&y<4?AIR:RFBSW(t,y)):AIR);set(A+8,w?CALCITE:BXCO+1);if(w)set(A+9,BXWA+3);return true}
  set(A,X<=3||Math.abs(z+20)<2?PALE:SANDSTONE);return true}
function rfbsCol(u,w,set){const G=RFBSG;set(0,BEDROCK);const h=G+rfbsH(u,w);for(let y=1;y<h-2;y++)set(y,STONE);for(let y=Math.max(1,h-2);y<h;y++)set(y,DIRT);const r=rfbsR(u,w);
  if(r>0){set(h,SAND);for(let y=h+1;y<=G-4;y++)set(y,WATER);if(Math.abs(u+60)<4&&w<100)rfbsBr(u,w,set);return}
  const x=u-RFBSC[0],z=w-RFBSC[1];if(Math.abs(x)<150&&Math.abs(z)<140){if(rfbsCham(x,z,G,set))return;// 護城河
    const X=Math.abs(x),e=Math.max(X-78,-z-60,z-62);if(e>10&&e<=24&&!(X<=5)){for(let y=G-4;y<G-1;y++)set(y,WATER);set(G-1,e>22||e<13&&e>10?SANDSTONE:WATER);set(G,AIR);return}if(e<=10||X<=5&&e<=25){set(G,X<=5||e<3?SANDSTONE:PALE);if(X<=5&&e>10&&e<25&&X===5)set(G+1,BXWA+3);return}
    if(z>86&&X>8&&X<130){const b=rfbBro(x,z);set(G,b===0?SANDSTONE:b===2?DIRT:GRASS);if(b===2)set(G+1,LEAVES);if(b>2)set(G+1,b===3?FLOWER_R:FLOWER_Y);return}}
  if(rfbsNear(u,w)){const d=rfbsRg(u,w);if(d<=19){if(d>-7&&rfbsWall(u,w,h,set))return;if(Math.abs(w-RFBSK[1])<=3){set(h,rfbM(u,6)?COBBLE:PALE);return}if(u>-680&&u<-600&&w>382&&w<478||u>-540&&u<-460&&w>484&&w<536){set(h,hash(u,8,w)<.4?SANDSTONE:COBBLE);return}if(d<-13&&rfbsHouse(u,w,-700,Math.abs(w-RFBSK[1])>3&&w>RFBSK[1]?434:276,h,set))return;set(h,COBBLE);return}}
  // 亞維儂：河邊的城牆和城裡的房子
  if(u>330&&u<640&&w>110&&w<270){const m=rfbM(u-470,44),t=Math.min(m,44-m);if(w>=118&&w<=121||t<=4&&w>=114&&w<=121){const H=t<=4?15:9;for(let y=1;y<=H;y++)set(h+y,t<4&&w>115&&w<121&&y!==8?AIR:y===H-2&&hash(u,y,w)<.9?PALE:hash(u,y,w)<.7?SANDSTONE:PALE);set(h,SANDSTONE);if((u+w)&1)set(h+H+1,SANDSTONE);return}if(w>124&&rfbsHouse(u,w,331,124,h,set))return;set(h,w>121?COBBLE:rfbM(w,3)?GRASS:SANDSTONE);return}
  if(Math.abs(u+60)<=3&&w>-340&&w<290){if(r>-9){rfbsBr(u,w,set);return}set(h,Math.abs(u+60)<3?SANDSTONE:GRASS);return}
  if(Math.abs(u)<=3&&w>-396&&w<-330||Math.abs(w+332)<=2&&u>-62&&u<4||Math.abs(w+110)<=2&&u>-382&&u<472||Math.abs(u+380)<=2&&w>-110&&w<-46||Math.abs(w-290)<=2&&u>-62&&u<-20){set(h,SANDSTONE);return}
  if(r>-7){set(h,hash(u,2,w)<.4?SAND:GRASS);return}
  // 葡萄園：雪儂梭和卡爾卡松附近
  if(u>-700&&u<-430&&w<-60&&w>-260||u>-20&&u<90&&w>110&&w<290&&h===G){const m=rfbM(u,5);if(m===0&&rfbM(w,40)>4){set(h,DIRT);set(h+1,FENCE);set(h+2,LEAVES);if(hash(u,1,w)<.25)set(h+1,LEAVES);return}set(h,m<4&&m>1?SANDSTONE:GRASS);return}
  set(h,h-G>26&&hash(u>>1,2,w>>1)<.3?STONE:GRASS);if(hash(u,4,w)<.06)set(h+1,hash(u,5,w)<.3?WFL:hash(u,6,w)<.2?FLOWER_Y:TALLGRASS)}
/* 路橋：五個平拱 */
function rfbsBr(u,w,set){const G=RFBSG,a=Math.abs(u+60),t=rfbM(w-30,17)-8,ar=Math.abs(t)<6.5;for(let y=ar?G-3+Math.floor(Math.sqrt(Math.max(0,1-(t/6.6)**2))*2.4):G-9;y<=G;y++)set(y,y===G?SANDSTONE:hash(u,y,w)<.6?SANDSTONE:PALE);if(a===3)set(G+1,BXWA+3)}
function rfbsTrees(u,w,put){const G=RFBSG,hh=hash(u,3,w);if(hh>.024&&!(Math.abs(u)<136&&w<-330))return;const r=rfbsR(u,w);if(r>-9)return;const x=u-RFBSC[0],z=w-RFBSC[1],X=Math.abs(x);if(X<150&&Math.abs(z)<150){if(z>62&&(X===10||X===134)&&rfbM(z,10)===0&&z>88)rfbTree(u,w,put,G,6);else if((X>112||z<-95)&&hash(u,3,w)<.02)rfbTree(u,w,put,G,6);return}
  if(rfbsNear(u,w)&&rfbsRg(u,w)<24||u>322&&u<650&&w>105&&w<275)return;if(Math.abs(u+380)<70&&w>-120&&w<20||Math.abs(u+60)<6||Math.abs(w+110)<5||Math.abs(w+332)<5&&u<8)return;if(u>-700&&u<-430&&w<-60&&w>-260||u>-22&&u<92&&w>108&&w<292)return;if(Math.abs(w-RFBSP[1])<16&&Math.abs(u-RFBSP[0])<150||Math.abs(u-RFBSP[0])<62&&Math.abs(w-RFBSP[1])<80&&hh>.0012)return;
  const h=G+rfbsH(u,w),n=w<-150?.017*(.3+1.2*hash(u>>5,2,w>>5)):.0035+(Math.abs(u-RFBSP[0])<240&&w>330?.008:0);if(hash(u,3,w)<n){if(w>200&&hash(u,9,w)<.35){for(let y=1;y<=9;y++)for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(y>1&&(y<8&&!(i&&j)||!i&&!j))put(u+i,h+y,w+j,PINE);put(u,h+1,w,LOG,1);return}rfbTree(u,w,put,h,4+(hash(u,8,w)*4|0))}}
const rfbsFar=(u,w)=>{const r=rfbsR(u,w);if(r>0)return[-4,WATER,PALE];const x=u-RFBSC[0],z=w-RFBSC[1],X=Math.abs(x);if(X<80&&z>-60&&z<62){if(X<22&&Math.abs(z-RFBSZ)<22)return[X>6&&Math.abs(z-RFBSZ)>6?32:24,X>6&&Math.abs(z-RFBSZ)>6?KWARA:PALE,PALE];if(X<70&&z>40&&z<54)return[27,KWARA,PALE]}
  const h=rfbsH(u,w);if(rfbsNear(u,w)){const d=rfbsRg(u,w);if(d>-1&&d<3)return[h+14,PALE,SANDSTONE];if(d>12.5&&d<16)return[h+8,PALE,SANDSTONE];if(d<-13)return[h+9,TERRA+2,SANDSTONE]}if(u>330&&u<640&&w>118&&w<270)return[h+9,TERRA+2,SANDSTONE];if(w<-150&&hash(u>>2,5,w>>2)<.3)return[h+7,LEAVES,LEAVES];return[h,GRASS,DIRT]};
const RFBS={};
/* ---------- 香波堡 ---------- 雙螺旋樓梯（直徑 9，兩道互不相遇）、屋頂的煙囪森林、56 公尺高的燈籠塔 */
RFBS.chamb=p=>{const Z=RFBSZ;// 兩道樓梯各轉一圈升 16 公尺，相差半圈，每 8 公尺一層
  for(let a=-6;a<=6;a++)for(let c=-6;c<=6;c++){const d=Math.hypot(a,c);if(d>5.5)continue;const th=(Math.atan2(c,a)/6.28318+1)%1;for(let y=1;y<=24;y++)p(a,y,Z+c,AIR);
    if(d<1.3){p(a,0,Z+c,BXCO);for(let y=1;y<=26;y++)p(a,y,Z+c,a||c?(y%4===2?AIR:CALCITE):y%8===6?LANTERN:AIR);continue}
    const q=(th+1/64)%1;for(let k=0;k<4;k++){const h=q*16+k*8-8;if(h<0||h>24.2)continue;const f=Math.floor(h),half=h-f>=.5;if(d<=4.4){p(a,f,Z+c,PALE);if(half&&f<24)p(a,f+1,Z+c,BXSL+2);if(f>1)p(a,f-1,Z+c,CALCITE)}
      else{const near=Math.abs(c)<=2&&Math.abs(h-Math.round(h/8)*8)<2.6;if(f>0)p(a,f,Z+c,CALCITE);if(!near&&f<24)p(a,f+1,Z+c,BXWA+3)}}
    if(d>4.4)for(let y=1;y<=24;y++){const ang=(th*8)%1;if(y%8===7||y%8===0&&Math.abs(c)>2)p(a,y,Z+c,CALCITE);else if((ang<.16||ang>.84)&&Math.abs(c)>1)p(a,y,Z+c,PALE)}
    if(d>4.4&&Math.abs(c)<=2)for(const y of[8,16,24])p(a,y,Z+c,PALE);if(d>4.4&&Math.abs(c)<=2)p(a,0,Z+c,PALE)}
  // 燈籠塔：下層是八根扶壁的拱圈，往上越收越細，頂端是百合花
  const L=(r,y0,y1,f)=>{for(let y=y0;y<=y1;y++)p.disc(0,y,Z,r,(a,c)=>{const d=Math.hypot(a,c);if(d<r-1)return AIR;const g=(Math.atan2(c,a)/6.28318*8+8.5)%1;return f(y,g,a,c)},r-1.2)};
  for(let i=0;i<8;i++){const t=i/8*6.283+.39,x=Math.round(Math.cos(t)*7),z=Math.round(Math.sin(t)*7);for(let y=25;y<=33;y++)p(x,y,Z+z,y===33?BXWA+3:PALE);for(let k=0;k<3;k++)p(Math.round(Math.cos(t)*(6-k*.6)),33+k,Z+Math.round(Math.sin(t)*(6-k*.6)),CALCITE);p(x,34,Z+z,FPOT)}
  L(5.4,25,35,(y,g)=>y>=34?CALCITE:Math.abs(g-.5)<.28&&y<32?AIR:PALE);p.disc(0,36,Z,5.6,(a,c)=>Math.hypot(a,c)>4.4?BXWA+3:PALE);p.disc(0,35,Z,4,CALCITE);L(3.6,36,43,(y,g)=>y===43?CALCITE:Math.abs(g-.5)<.22&&y>36&&y<42?GLASS:PALE);for(let i=0;i<4;i++)p.disc(0,44+i,Z,3.6-i*.7,i===0?CALCITE:PALE);L(1.6,47,51,(y,g,a,c)=>a&&c?PALE:AIR);p(0,48,Z,LANTERN);p.disc(0,52,Z,1.6,CALCITE);p.box(0,53,Z,0,56,Z,CALCITE);p(-1,55,Z,GOLDL);p(1,55,Z,GOLDL);p(0,56,Z,GOLDL);
  // 煙囪和天窗：對稱擺，煙囪上鑲石板菱形
  const CH=[[9,9,40],[17,12,38],[12,18,41],[20,20,37]];for(const sx of[-1,1])for(const sz of[-1,1]){for(const[a,b,h]of CH)for(let y=25;y<=h;y++)for(let i=0;i<=1;i++)for(let j=0;j<=1;j++)p(sx*(a+i),y,Z+sz*(b+j),y===h?BXWA+3:y===h-1||y===h-4?CALCITE:(y+i+j)%4===0?KWARA:PALE);
    for(const[a,b,ex]of[[13,6,0],[6,13,1]])for(let y=25;y<=32;y++)for(let i=-2;i<=2;i++){const k=y===32?(i?AIR:BXWA+3):y>=30&&Math.abs(i)>31-y?AIR:Math.abs(i)<2&&y>25&&y<29?GLASS:y===29?CALCITE:PALE;if(k)ex?p(sx*b/13*6,y,Z+sz*(13+i),k):p(sx*(13+i),y,Z+sz*6,k)}}
  // 圓塔尖頂上的小燈籠
  for(const[x,z,r,l]of rfbsTw)if(!l){const h=26+Math.round(r*1.55);for(let y=h;y<h+4;y++)p.disc(x,y,z,1.3,(a,c)=>a&&c?PALE:y===h?PALE:a||c?AIR:LANTERN);p(x,h+4,z,CALCITE);p(x,h+5,z,GOLDL)}
  for(const s of[-1,1])for(let x=30;x<=60;x+=10)for(let y=26;y<=33;y++)p(s*x,y,47,y===33?BXWA+3:y%3===0?KWARA:PALE);
  // 大門、樓上的家具
  for(const z of[52])for(let y=1;y<=5;y++)for(let x=-1;x<=1;x++)p(x,y,z,rfbAr(x,y,1,4)?AIR:CALCITE);p(0,7,53,GOLDL);for(let x=-3;x<=3;x++)p(x,7,53,PALE);for(let y=1;y<=4;y++)for(let x=-1;x<=1;x++)p(x,y,8,AIR);
  for(const y of[1,9])for(const sx of[-1,1]){p(sx*21,y,Z,FIREPL);p.box(sx*20,y,Z-3,sx*20,y+2,Z-3,CALCITE);p.box(sx*20,y,Z+3,sx*20,y+2,Z+3,CALCITE);p(sx*12,y,Z,BXWD+17)}for(const y of[6,14,22])for(const[a,b]of[[0,14],[0,-14],[14,0],[-14,0]])p(a,y,Z+b,LANTERN);p(-9,9,Z-17,BED);p.box(-10,12,Z-18,-8,12,Z-16,BWOOL);p.chest(-7,9,Z+14,1,2);p.chest(8,1,Z-14,4,1);p.chest(3,25,Z+15,5,2)};
/* ---------- 雪儂梭堡 ---------- 方形主樓立在河裡，60 公尺長的廊橋跨到對岸 */
RFBS.chenon=p=>{// 原點在主樓中央；河在 z -12 到 72，水面 -4；室內地板在 y=4
  const F=4,W=(t,y)=>{const m=rfbM(t,6),f=(y-F-1)%7;return y===F||f===6?CALCITE:(m===2||m===3)&&f>0&&f<5?GLASS:m===1||m===4?CALCITE:PALE};
  // 廊橋：五個拱，橋墩前後有半圓的小塔
  for(let z=12;z<=74;z++)for(let x=-4;x<=4;x++){const t=(z-12)%12.4,m=Math.abs(t-6.2),pier=m>4.7,e=Math.abs(x)===4,I=Math.abs(x)<4;for(let y=-9;y<F;y++){const ar=!pier&&y<Math.floor(-3+Math.sqrt(Math.max(0,1-(m/4.8)**2))*5.6);if(!ar)p(x,y,z,hash(x,y,z)<.7?PALE:CALCITE)}
    p(x,F,z,e?CALCITE:(x+z)&1?BXCO+3:BXCO);const bay=(z-12)%6.2,win=bay>2&&bay<4.4;for(let y=F+1;y<=F+13;y++){const f=(y-F-1)%7;p(x,y,z,f===6?(e?CALCITE:BXWD+9):e?(win&&f>0&&f<5?GLASS:win?CALCITE:PALE):f===5&&x===0&&z%8===4?LANTERN:AIR)}
    const q=4-Math.abs(x),h=F+14+Math.round(q*1.3);for(let y=F+14;y<=h;y++)p(x,y,z,z===74?PALE:y>=h-1?KWARA:AIR);if(e&&win&&(z-12)%12.4<6.2){p(x,F+15,z,GLASS);p(x,F+16,z,CALCITE);p(x,F+14,z,CALCITE)}}
  for(let i=0;i<=5;i++)for(const s of[-1,1]){const z=Math.round(12+i*12.4);if(z>73||z<14)continue;for(let y=-9;y<=F+7;y++)for(let a=0;a<=2;a++)for(let c=-2;c<=2;c++){const d=Math.hypot(a,c);if(d>2.5)continue;p(s*(5+a),y,z+c,y<F?PALE:d>1.5||y===F+7?(y===F+7||y===F?CALCITE:c===0&&y>F+1&&y<F+5?GLASS:PALE):y===F?CALCITE:AIR)}}
  for(let x=-1;x<=1;x++)for(let z=9;z<=14;z++)for(let y=F+1;y<=F+4;y++)p(x,y,z,AIR);for(const x of[-1,0,1])for(let y=F+1;y<=F+4;y++)p(x,y,74,AIR);for(let i=0;i<5;i++)for(let x=-3;x<=3;x++){for(let y=-2;y<F-i;y++)p(x,y,75+i,PALE);p(x,F-i,75+i,BXST+3,3);for(let y=F-i+1;y<F+5;y++)p(x,y,75+i,AIR)}
  // 主樓 22×23：四角有懸空的小圓塔，下面是兩個拱
  for(let x=-11;x<=11;x++)for(let z=-11;z<=11;z++){const X=Math.abs(x),Zz=Math.abs(z),e=X===11||Zz===11,ar=Math.abs(z)<4;for(let y=-9;y<F;y++)if(!(ar&&y<-3+Math.sqrt(Math.max(0,1-(z/4)**2))*5))p(x,y,z,hash(x,y,z)<.7?PALE:CALCITE);p(x,F,z,(x+z)&1?PALE:BXCO+1);
    for(let y=F+1;y<=F+14;y++){const f=(y-F-1)%7,iw=X===2&&Zz<11||z===0&&X>2;p(x,y,z,e?W(X===11?z:x,y):f===6?(X<2&&Zz<9&&y<F+9&&z<-1?AIR:BXWD+9):iw?((z===-6||z===6)&&f<4||X===7&&z===0&&f<4?AIR:f===5?CALCITE:PALE):f===5&&(X===0&&Zz===8||X===6&&Zz===6)?LANTERN:AIR)}
    const q=Math.min(11-X,11-Zz),h=F+15+Math.min(12,Math.round(q*1.5));if(q===0)p(x,F+15,z,CALCITE);for(let y=Math.max(F+15,h-2);y<=h;y++)if(q)p(x,y,z,KWARA)}
  for(const sx of[-1,1])for(const sz of[-1,1]){for(let y=F+4;y<=F+17;y++)p.disc(sx*11,y,sz*11,y<F+6?1.5:2.4,(a,c)=>y===F+17||y===F+11?CALCITE:PALE);p.cone(sx*11,F+18,sz*11,3,7,KWARA);p(sx*11,F+26,sz*11,GOLDL)}
  for(const s of[-1,1]){for(const a of[-5,5]){for(let y=F+15;y<=F+21;y++)for(let i=-1;i<=1;i++){const k=y>F+19&&i?AIR:i===0&&y<F+19?GLASS:CALCITE;if(k){p(a+i,y,s*10,k);p(s*10,y,a+i,k)}}}for(const a of[-7,7])for(let y=F+20;y<=F+30;y++)p.box(a,y,s*3,a+1,y,s*3+1,y===F+30?BXWA+3:y%4?PALE:CALCITE)}
  // 主樓裡的直樓梯、門
  for(let i=0;i<7;i++)for(let x=-1;x<=1;x++){p(x,F+1+i,-8+i,BXST+3,2);for(let y=F+1;y<F+1+i;y++)p(x,y,-8+i,PALE)}for(let x=-1;x<=1;x++)p(x,F+7,-1,BXWD+9);
  for(let x=-1;x<=1;x++)for(let y=F+1;y<=F+4;y++){p(x,y,-11,rfbAr(x,y-F,1,3)?AIR:CALCITE)}p(0,F+6,-12,GOLDL);for(let z=-10;z<=-9;z++)for(const s of[-2,2])for(let y=F+1;y<=F+3;y++)p(s,y,z,AIR);
  // 前面的石橋、方形平台和標記塔
  for(let z=-46;z<=-12;z++)for(let x=-18;x<=18;x++){const b=z>-19,wd=b?3:18;if(Math.abs(x)>wd)continue;const st=z<-41,e=Math.abs(x)===wd||z===-41&&Math.abs(x)>3;if(st){if(Math.abs(x)<=3){const y=z+46;for(let k=0;k<y;k++)p(x,k,z,PALE);p(x,Math.min(F,y+0),z,y<=F?BXST+3:PALE,2);for(let k=y+1;k<y+5;k++)p(x,k,z,AIR)}continue}for(let y=b?0:-5;y<F;y++)p(x,y,z,hash(x,y,z)<.6?PALE:SANDSTONE);p(x,F,z,e?CALCITE:SANDSTONE);if(e)p(x,F+1,z,BXWA+3)}
  const tx=12,tz=-33;for(let y=F;y<=F+16;y++)p.disc(tx,y,tz,5,(a,c)=>{const d=Math.hypot(a,c);return d>3.9?(y===F+16||y===F+12?CALCITE:(a===0||c===0)&&(y-F)%6===3?GLASS:hash(a,y,c)<.6?PALE:SANDSTONE):(y-F)%6===0?BXWD+9:AIR});p.cone(tx,F+17,tz,6,10,KWARA);p.lad(tx+3,F+1,F+12,tz,1);for(let y=F+1;y<=F+3;y++)p(tx-5,y,tz,AIR),p(tx-4,y,tz,AIR);p(tx,F+5,tz,LANTERN);p(tx,F+11,tz,LANTERN);p.chest(tx,F+13,tz+3,4,1);
  p.box(-8,F+1,5,-5,F+1,7,BXWD+17);p(-10,F+1,4,FIREPL);p(-9,F+8,-9,BED);p(9,F+1,-9,BOOKSH);p(9,F+2,-9,BOOKSH);p.chest(9,F+8,8,0,2);p.chest(-10,F+1,-3,1,1)};
/* ---------- 嘉德水道橋 ---------- 三層拱，全高 48.8、長 275；下層旁邊貼著 18 世紀的路橋 */
RFBS.gard=p=>{const S=(x,y,z)=>{const h=hash(x>>1,y,z>>1);return h<.6?SANDSTONE:h<.85?PALE:CSAND},P=22.6;
  for(let x=-138;x<=138;x++){const X=Math.abs(x),i=rfbM(x+P/2,P)-P/2,I=Math.abs(i),arc=(r,sp,y)=>I<r&&y<sp+Math.sqrt(Math.max(0,r*r-i*i));
    if(X<=71){for(let z=-3;z<=11;z++){const br=z>3;for(let y=-9;y<=18;y++)if(!arc(9.4,7,y)&&!(br&&z===11&&I<11&&I>9.4&&y<5))p(x,y,z,S(x,y,z));p(x,19,z,br&&z<11?COBBLE:PALE);if(z===11)p(x,20,z,PALE)}if(I>10.4)for(let y=-9;y<8;y++)for(let k=1;k<=3;k++)if(Math.abs(I-11.3)<=3-k)p(x,y,-3-k,S(x,y,k))}
    if(X<=124){for(let z=-2;z<=2;z++){for(let y=X<=71?19:14;y<=38;y++)if(!arc(8.6,28,y)||X>121)p(x,y,z,S(x,y,z));p(x,39,z,PALE)}if(I<9&&I>7.4&&X<120)for(const z of[-3,3])p(x,28,z,CSAND)}
    // 最上層：小拱和有蓋的水渠，裡面走得過去
    const j=rfbM(x+3.95,7.9)-3.95,J=Math.abs(j);for(let z=-1;z<=1;z++){for(let y=X>121?34:40;y<=43;y++)if(!(J<2.6&&y<40+Math.sqrt(Math.max(0,7.6-j*j))+.6)||X>134)p(x,y,z,S(x,y,z));p(x,44,z,z?S(x,44,z):CSAND);for(const y of[45,46])p(x,y,z,z?S(x,y,z):AIR);p(x,47,z,hash(x>>2,9,0)<.3&&z===0?AIR:PALE)}}
  for(const s of[-1,1]){// 兩頭從山坡走進水渠
    for(let k=0;k<=8;k++)for(let z=-1;z<=1;z++){p(s*(138+k),44,z,k>5?SANDSTONE:PALE);for(let y=45;y<=47;y++)p(s*(138+k),y,z,z&&k<4?PALE:AIR);for(let y=40;y<44;y++)p(s*(138+k),y,z,PALE)}}
  p.chest(-40,45,0,1,2);p.chest(-60,20,6,5,1);for(const[x,z]of[[34,16],[-30,-14],[44,-20],[-52,22]])for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++)if(Math.hypot(a,c)<2.4)p(x+a,0-(Math.abs(a)+Math.abs(c)>2?1:0),z+c,PALE)};
/* ---------- 亞維儂斷橋 ---------- 22 個拱只剩 4 個，第二座橋墩上是聖尼古拉禮拜堂 */
RFBS.avig=p=>{// 原點在橋頭門樓 (470,110)，橋往北伸進河裡；橋面 y=9
  const D=9,S=(x,y,z)=>hash(x,y,z)<.6?PALE:hash(x,y,z)<.85?SANDSTONE:BXCO+1,B=[[-10,-41],[-46,-78],[-84,-116],[-121,-150]];
  for(let z=-153;z<=6;z++)for(let x=-2;x<=2;x++){let t=-9;for(const[a,b]of B)if(z<=a&&z>=b){const m=(a+b)/2,r=(a-b)/2+.5;t=-5+Math.sqrt(Math.max(0,1-((z-m)/r)**2))*12.2}for(let y=Math.floor(t);y<D;y++)if(y>=-9)p(x,y,z,z<-151&&hash(x,y,z)<.4?AIR:S(x,y,z));p(x,D,z,Math.abs(x)===2?PALE:COBBLE);for(let y=D+1;y<=D+4;y++)p(x,y,z,AIR);if(Math.abs(x)===2&&z<-7)p(x,D+1,z,z<-150&&hash(x,1,z)<.5?AIR:BXWA+3)}
  for(let x=-1;x<=1;x++){p(x,D+1,-151,BXPN+1)}
  for(const z of[-43.5,-81,-118.5])for(let x=-13;x<=13;x++)for(let c=-3;c<=3;c++){const X=Math.abs(x);if(X>2&&Math.abs(c)<=Math.min(2,(13-X)*.45))for(let y=-9;y<=(X<10?2:0);y++)p(x,y,Math.round(z)+c,S(x,y,c))}
  // 聖尼古拉禮拜堂：上下兩層，貼在上游側
  for(let x=-11;x<=-3;x++)for(let c=-4;c<=4;c++){const z=-81+c,e=x===-11||x===-3||Math.abs(c)===4;if(Math.abs(c)===4&&x<-9)continue;for(let y=-9;y<1;y++)p(x,y,z,S(x,y,z));p(x,0,z,PALE);for(let y=1;y<=16;y++){const f=y>9;p(x,y,z,e?(c===0&&x===-11&&(y===4||y===5||y===12||y===13)?SGLASS+2:S(x,y,z)):y===D?PALE:y===16?PALE:AIR)}const h=17+Math.round((4-Math.abs(c))*.7);p(x,h,z,TERRA+2);for(let y=16;y<h;y++)p(x,y,z,PALE)}
  for(let y=D+1;y<=D+3;y++)for(let c=-1;c<=1;c++){p(-3,y,-81+c,rfbAr(c,y-D,1,2)?AIR:PALE);p(-2,y,-81+c,AIR)}for(let i=20;i<=24;i++)p(-4,i,-81,i>22?AIR:PALE);p(-4,21,-81,BELL);p(-10,D+1,-81,PALE);p(-10,D+2,-81,CANDLE+2);p(-7,D+6,-81,LANTERN);p.chest(-9,D+1,-79,4,2);
  // 門樓：方塔，裡面有樓梯上橋
  for(let x=-7;x<=7;x++)for(let z=-6;z<=6;z++){const e=Math.abs(x)===7||Math.abs(z)===6;for(let y=-3;y<=22;y++){const door=z===6&&Math.abs(x)<=1&&y>0&&y<=3||z===-6&&Math.abs(x)<=1&&y>D&&y<=D+4;p(x,y,z,y<=0?PALE:door?AIR:e?(y===22?((x+z)&1?PALE:AIR):y===21?CSAND:(y===15||y===16)&&(Math.abs(x)===3||Math.abs(z)===2)?AIR:S(x,y,z)):y===D||y===19?PALE:AIR)}if(e)for(const[a,c]of[[Math.sign(x)*(Math.abs(x)===7),0],[0,Math.sign(z)*(Math.abs(z)===6)]])if(a||c)p(x+a,20,z+c,CSAND)}
  for(let i=0;i<9;i++)for(let z=1;z<=3;z++){const x=-5+i;p(x,1+i,z,BXST+3,0);for(let y=1;y<=i;y++)p(x,y,z,PALE);for(let y=2+i;y<=Math.min(18,6+i);y++)p(x,y,z,AIR)}for(let x=-5;x<=3;x++)p(x,D+1,0,BXPN+1);p.lad(-6,D+1,19,-4,3);p(-6,20,-4,AIR);p(0,6,-2,LANTERN);p(0,17,0,LANTERN);p.chest(5,1,-4,0,1)};
/* ---------- 卡爾卡松 ---------- 納博訥門：兩座帶尖角的塔夾著門樓，前面有吊橋和外門 */
RFBS.carca=p=>{// 原點在東邊城門 (-228,430)，城裡在西
  const S=(x,y,z)=>{const h=hash(x,y,z);return h<.55?SANDSTONE:h<.8?PALE:h<.92?SBRICK:COBBLE};
  for(let x=-16;x<=6;x++)for(let z=-20;z<=20;z++){const Z=Math.abs(z);// 塔身：圓形加上朝外的尖角
    const dt=Math.hypot(x+4,Z-11),bk=x>-4?(x+4)+Math.abs(Z-11)*1.1:99,inT=dt<=6.5||bk<=9&&x>-4,inC=x>=-12&&x<=-1&&Z<=6,wl=dt>5.2&&!(bk<7.6&&x>-4);if(!inT&&!inC)continue;
    if(inT){for(let y=-8;y<=25;y++)p(x,y,z,y<=0?PALE:wl?(y===25?((x+z)&1?PALE:AIR):y%7===4&&(Z===11||x===-4)?AIR:S(x,y,z)):y%8===0?BXWD+9:AIR);const q=6.5-dt,h=26+Math.round(Math.max(0,q)*2);if(q>=0)for(let y=Math.max(26,h-2);y<=h;y++)if(!wl||y>25)p(x,y,z,KWARA)}
    else{const pas=Z<=2;for(let y=-8;y<=20;y++)p(x,y,z,y<=0?PALE:pas&&y<=6&&rfbAr(z,y,2,4)?AIR:x===-12||x===-1?(y===20?((x+z)&1?PALE:AIR):y>10&&y<14&&(Z===3||Z===0)?GLASS:S(x,y,z)):y===7||y===14||y===20?BXWD+9:y<7?S(x,y,z):AIR);const h=21+Math.round(Math.min(x+12,-1-x)*1.2);for(let y=21;y<=h;y++)p(x,y,z,y===h?KWARA:AIR)}}
  for(let z=-2;z<=2;z++)for(let x=-40;x<=52;x++){if(x>-13&&x<0){p(x,0,z,COBBLE);continue}}
  p(0,9,0,PALE);p(0,10,0,CALCITE);p(0,11,0,BXWA+3);p.box(-3,5,-1,-3,6,1,BXPN+1);
  // 城牆上走道：從門樓樓梯上去
  p.lad(-9,1,8,-9,3);p.box(-10,1,-9,-10,8,-9,S(1,1,1));p(-9,8,-9,LADDER,3);for(const s of[-1,1]){for(let y=1;y<=3;y++)for(let x=-12;x<=-8;x++)p(x,y,s*11,x<-9?AIR:AIR);for(let y=9;y<=11;y++)for(let z=5;z<=8;z++)for(let x=-7;x<=-6;x++)p(x,y,s*z,AIR);p(-4,6,s*11,LANTERN);p(-4,14,s*11,LANTERN)}p.lad(-9,9,16,-9,3);for(let y=9;y<=16;y++)p(-10,y,-9,S(2,y,2));p(-7,8,0,AIR);p(-7,8,0,LANTERN);
  // 外牆的門和石橋
  for(let x=8;x<=17;x++)for(let z=-9;z<=9;z++){const Z=Math.abs(z),t=Math.hypot(x-13,Z-7)<=3.6;if(!t&&(x<12||x>14))continue;for(let y=-10;y<=(t?11:9);y++)p(x,y,z,y<=0?PALE:Z<=2&&rfbAr(z,y,2,3)?AIR:t&&y===11?((x+z)&1?PALE:AIR):S(x,y,z))}
  for(let x=-1;x<=34;x++)for(let z=-3;z<=3;z++){p(x,0,z,Math.abs(z)===3?PALE:COBBLE);for(let y=1;y<=4;y++)if(Math.abs(z)<3)p(x,y,z,x>=8&&x<=17&&y===4&&Math.abs(z)===2?PALE:AIR);if(x>17){for(let y=-22;y<0;y++)p(x,y,z,S(x,y,z));if(Math.abs(z)===3)p(x,1,z,BXWA+3)}}
  for(let i=0;i<20;i++)for(let z=-3;z<=3;z++){const x=35+i;if(-i>-21){for(let y=-22;y<-i;y++)p(x,y,z,S(x,y,z));p(x,-i,z,BXST+3,1);for(let y=1-i;y<=4-i;y++)p(x,y,z,AIR);if(Math.abs(z)===3)p(x,1-i,z,BXWA+3)}}
  for(const s of[-1,1]){p(6,1,s*4,LPOST);p(6,2,s*4,LPOST);p(6,3,s*4,LANTERN)}p.disc(-32,0,0,6,PALE);p.disc(-32,1,0,2,BXWA+1,1);p.disc(-32,0,0,1,WATER);p.box(-34,2,0,-34,4,0,LOG);p.box(-30,2,0,-30,4,0,LOG);p.box(-34,5,0,-30,5,0,BXWD+9);p.chest(-4,9,-13,4,2);p.chest(-4,1,13,5,1)};
/* ---------- 伯爵城堡 ---------- 靠著西邊內牆，約 80×48（查不到官方尺寸），東面有乾壕溝、石橋和木造戰樓 */
RFBS.comtal=p=>{const S=(x,y,z)=>{const h=hash(x,y,z);return h<.6?SANDSTONE:h<.85?PALE:SBRICK},op=(x,y,z)=>(x+z)&1?PALE:AIR;
  for(let x=-24;x<=24;x++)for(let z=-40;z<=40;z++){const e=Math.min(x+24,24-x,z+40,40-z);p(x,0,z,e<2?PALE:x<-8||z>24?BXWD+1:hash(x,0,z)<.5?COBBLE:SANDSTONE);if(e<2)for(let y=1;y<=(e?11:13);y++)p(x,y,z,e===0&&y===13?op(x,y,z):e===0&&y===6&&rfbM(x+z,6)===0?AIR:S(x,y,z))}
  // 西棟和南棟：三層樓的主屋，紅瓦屋頂
  const hall=(x0,z0,x1,z1)=>{for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const e=x===x0||x===x1||z===z0||z===z1,t=x===x0||x===x1?z:x,m=rfbM(t,6);for(let y=1;y<=15;y++){const f=(y-1)%5;p(x,y,z,e?(m===3&&f===0||m===3&&f===1&&y<4)&&y<4?AIR:(m===3||m===4&&y>5)&&f>0&&f<4?GLASS:S(x,y,z):f===4?BXWD+9:f===3&&rfbM(x,8)===4&&rfbM(z,8)===4?LANTERN:AIR)}const lx=x1-x0>z1-z0,q=lx?Math.min(z-z0,z1-z):Math.min(x-x0,x1-x),h=16+Math.floor(q*.7);for(let y=16;y<h;y++)p(x,y,z,e?S(x,y,z):AIR);p(x,h,z,TERRA+2)}};
  hall(-23,-38,-9,22);hall(-23,24,8,39);p.lad(-10,1,15,18,1);
  const tw=(x,z,r,H,rf)=>{for(let y=-6;y<=H;y++)p.disc(x,y,z,r,(a,c)=>{const d=Math.hypot(a,c);return d>r-1.3?(y===H?PALE:y>2&&y%6===4&&(a===0||c===0)?AIR:S(a+x,y,c+z)):y<=0||y%6===0?BXWD+9:AIR});if(rf)p.cone(x,H+1,z,r+1,9,KWARA);else p.disc(x,H+1,z,r,(a,c)=>Math.hypot(a,c)>r-1&&(a+c)&1?PALE:AIR)};
  for(const z of[-38,-20,20,38])tw(24,z,4.5,19,1);for(const z of[-7,7])tw(25,z,4,20,1);tw(-24,-38,4.5,17,1);tw(-24,38,4.5,17,1);
  // 門樓、木造戰樓、壕溝和橋
  for(let x=20;x<=27;x++)for(let z=-4;z<=4;z++)for(let y=0;y<=16;y++)p(x,y,z,y===0?COBBLE:Math.abs(z)<=2&&rfbAr(z,y,2,3)?AIR:y===16?op(x,y,z):x===20||x===27||y===8?S(x,y,z):AIR);
  for(let z=-34;z<=34;z++){if(Math.abs(z)<11||Math.abs(Math.abs(z)-20)<5)continue;for(let x=25;x<=26;x++){p(x,11,z,BXWD+9);p(x,14,z,BXWD+9);p(x,15,z,x===25?TERRA+2:AIR)}for(let y=12;y<=13;y++)p(26,y,z,rfbM(z,4)===0&&y===13?AIR:BXWD+1);if(z%4===0)p(25,10,z,BXWD+9)}
  for(let x=30;x<=37;x++)for(let z=-44;z<=44;z++){const b=Math.abs(z)<=2;p(x,0,z,b?COBBLE:AIR);for(let y=-4;y<0;y++)p(x,y,z,b&&!(y<-1&&Math.abs(x-33.5)<2.5)?S(x,y,z):AIR);p(x,-5,z,GRASS);if(Math.abs(z)===2)p(x,1,z,BXWA+3);else if(!b&&(z===-44||z===44))for(let y=-5;y<0;y++)p(x,y,z,S(x,y,z))}for(let i=0;i<5;i++)for(let z=39;z<=40;z++){p(31+i,-4+i,z,PALE);for(let y=-5;y<-4+i;y++)p(31+i,y,z,PALE)}
  for(let z=-9;z<=9;z++)for(let x=39;x<=44;x++)if(x===44||Math.abs(z)===9)for(let y=1;y<=5;y++)p(x,y,z,Math.abs(z)<=2&&y<5?AIR:y===5?op(x,y,z):S(x,y,z));
  // 瘦高的方形瞭望塔（平特塔）
  for(let y=1;y<=30;y++)for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++){const e=Math.max(Math.abs(a),Math.abs(c))===3;p(-5+a,y,30+c,e?(y===30?op(a,y,c):y%7===4&&a===0?AIR:c===-3&&a===0&&y<3?AIR:S(a,y,c)):y===28?BXWD+9:AIR)}p.lad(-3,1,28,30,1);p.disc(8,1,0,2,BXWA+1,1);p(8,1,0,WATER);for(const z of[-24,8]){p.box(6,1,z,6,4,z,LOG);p.disc(6,5,z,3,LEAVES);p.disc(6,6,z,2,LEAVES)}
  p.chest(-14,1,-30,1,2);p.chest(-5,29,32,4,2);p.chest(18,1,-30,0,1)};
/* ---------- 聖納澤爾教堂 ---------- 內部長 59、中殿寬 16、橫廳長 36；西半是羅曼式，東半是哥德式彩窗 */
RFBS.nazaire=p=>{// 祭壇在東
  const S=(x,y,z)=>hash(x,y,z)<.75?SANDSTONE:PALE,In=(x,z)=>{const Z=Math.abs(z);return x>=-31&&x<9&&Z<=9||x>=9&&x<=20&&Z<=19||x>20&&x<=24&&Z<=6||x>24&&Math.hypot(x-24,z)<=6.4};
  for(let x=-31;x<=31;x++)for(let z=-19;z<=19;z++){if(!In(x,z))continue;const Z=Math.abs(z),e=!In(x-1,z)||!In(x+1,z)||!In(x,z-1)||!In(x,z+1),g=x>=9,t=!In(x,z-1)||!In(x,z+1)?x:z,m=rfbM(t,g?4:8),H=g?20:16;p(x,0,z,e?PALE:(x+z)&1?PALE:SANDSTONE);
    for(let y=1;y<=H;y++){let k=AIR;if(e)k=g?(m>0&&y>4&&y<18?((y*3+t)%7<5?SGLASS+[0,2,2,3,1][(hash(t,y,1)*5)|0]:BXPN):S(x,y,z)):m===4&&y>6&&y<12?GLASS:y===13?PALE:S(x,y,z);else if(!g&&Z===4&&rfbM(x,6)===0)k=y===1||y===11?PALE:y<11?S(x,y,z):AIR;else if(!g&&Z===4&&y>=12)k=S(x,y,z);p(x,y,z,k)}
    const r=x<9?Math.round((9-Z)*.7):x<=20?Math.round(Math.min(x-9,20-x)*.9):Math.round(Math.max(0,6-Math.hypot(Math.max(0,x-24),z))*.7);p(x,H+1+r,z,g?KWARA:TERRA+2);p(x,H+r,z,S(x,1,z));if(e){for(let y=H;y<H+r;y++)p(x,y,z,S(x,y,z))}if(e&&g)p(x,H+1,z,rfbM(t,2)?PALE:BXWA+3)}
  // 玫瑰窗、北門、西端的防禦塔、扶壁
  for(const s of[-1,1])for(let a=-5;a<=5;a++)for(let y=7;y<=17;y++){const d=Math.hypot(a,y-12);if(d<=5)p(14+a,y,s*19,d>4.2?PALE:d<1?SGLASS+1:rfbM(Math.round(Math.atan2(y-12,a)*4),3)===0?PALE:SGLASS+(s<0?2:0))}
  for(let y=1;y<=4;y++)for(let x=-12;x<=-10;x++)for(const z of[-9,-10])p(x,y,z,rfbAr(x+11,y,1,3)?AIR:PALE);for(const x of[-13,-9])p.box(x,1,-10,x,5,-10,PALE);p.box(-13,5,-10,-9,5,-10,PALE);
  for(let y=1;y<=24;y++)for(let z=-9;z<=9;z++)for(let x=-35;x<=-31;x++){const e=x===-35||x===-31||Math.abs(z)===9;p(x,y,z,e?(y===24?((x+z)&1?PALE:AIR):x===-31&&Math.abs(z)<2&&y<4?AIR:S(x,y,z)):y===22?BXWD+9:AIR)}p.lad(-34,1,22,0,3);
  for(let x=-25;x<=3;x+=7)for(const s of[-1,1])if(!(s<0&&Math.abs(x+11)<3))p.box(x,1,s*10,x,10,s*10,PALE);for(const x of[9,20])for(const s of[-1,1]){p.box(x,1,s*20,x,20,s*20,PALE);p(x,21,s*20,BXWA+3)}
  p.box(24,1,-2,25,1,2,PALE);p(25,2,0,GOLDL);p(25,2,-2,CANDLE+2);p(25,2,2,CANDLE+2);for(let x=-24;x<=4;x+=3)for(const s of[-1,1])p.box(x,1,s*2,x,1,s*2+(s>0?1:0),BXWD+2);for(const x of[-22,-8,6])p(x,10,0,LANTERN);p(15,14,0,LANTERN);p.chest(-28,1,7,4,1);p.chest(-33,23,5,4,2)};
const RFBSM=[
 {k:'chamb',n:'香波堡',h:'正中間的雙螺旋樓梯直通屋頂，兩道樓梯永遠碰不到面',u:0,w:-480,r:60,br:98,lod:2,a:[0,72]},
 {k:'chenon',n:'雪儂梭堡',h:'60 公尺長的廊橋跨過謝爾河，從頭走到尾就到對岸',u:-380,w:0,r:40,br:86,lod:2,a:[0,-50]},
 {k:'gard',n:'嘉德水道橋',h:'三層拱、48 公尺高；最上層的水渠從兩邊山坡走進去',u:120,w:470,r:60,br:150,lod:2,a:[28,-30]},
 {k:'avig',n:'亞維儂斷橋',h:'從城牆邊的門樓上橋，走到第四個拱就斷了',u:470,w:110,r:30,br:156,lod:2,a:[0,-9,10]},
 {k:'carca',n:'卡爾卡松雙層城牆',h:'山丘上的納博訥門，兩圈城牆加起來 2.6 公里，走道從門樓的梯子上去',u:-228,w:430,g:RFBSG+20,r:36,br:60,lod:2,a:[24,0]},
 {k:'comtal',n:'伯爵城堡',h:'從納博訥門沿著大街往西走到底，過橋就是',u:-652,w:430,g:RFBSG+20,r:26,br:58,lod:2,a:[47,0]},
 {k:'nazaire',n:'聖納澤爾教堂',h:'卡爾卡松城內南邊，門開在北面',u:-500,w:510,g:RFBSG+20,r:20,br:42,lod:2,a:[-11,-14]}];
const rfbsT=thmAdd({k:'loire1',real:1,H:96,n:'真實比例・羅亞爾河城堡與南法古橋',sn:'城堡通行證',d:'1 格就是 1 公尺：香波堡、跨河的雪儂梭堡、卡爾卡松、嘉德水道橋和亞維儂斷橋',in:'前面就是香波堡，屋頂像一座小城市',R:880,G:RFBSG,sp:[0,-352,0,.06],fr:[14,-350],fb:BXCO+9,pad:4,col:rfbsCol,trees:rfbsTrees,marks:RFBSM.filter(m=>RFBS[m.k]),
 zone:(u,w)=>rfbsR(u,w)>0?(u>250?'隆河上':w>90?'加爾東河':'謝爾河上'):rfbsNear(u,w)&&rfbsRg(u,w)<20?(rfbsD<0?'卡爾卡松城內':'兩道城牆之間'):u>330&&u<640&&w>112&&w<270?'亞維儂':Math.abs(u)<150&&Math.abs(w+480)<140?'香波堡':w<-150?'索隆森林':w>300&&Math.abs(u-120)<250?'加爾東河谷':'葡萄園鄉間',
 loot:rfbLoot,spawn(){rfbSpw(rfbsT,(u,w,b,y)=>y>RFBSG+rfbsH(u,w)+2?null:(rfbsNear(u,w)&&rfbsRg(u,w)<20||u>330&&u<640&&w>112||Math.abs(u)<80&&Math.abs(w+480)<62)?'villager':b===GRASS?(Math.random()<.45?'sheep':Math.random()<.6?'cow':'rfbpea'):null)},
 onStamp(n,N){if(n===N){achieve('rfbsall');if(survival())thmGive(DIAMOND,6);toast('城堡和古橋都走遍了！得到六顆鑽石',true)}},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},T=(c,...q)=>{g.fillStyle=c;g.beginPath();g.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=2)g.lineTo(q[i],q[i+1]);g.fill()};R('#a4d0f0',0,0,120,72);R('#f4f8fc',84,8,26,4);R('#ece4d0',8,28,104,18);R('#ece4d0',40,22,40,24);for(const x of[8,38,72,102]){R('#ece4d0',x,24,12,22);T('#4a5468',x-1,24,x+6,8,x+13,24)}for(let i=0;i<7;i++)R(i&1?'#4a5468':'#ece4d0',46+i*4,14+(i%3)*2,2,10);T('#ece4d0',56,22,60,2,64,22);for(let i=0;i<16;i++)R('#5a7090',10+i*6.4,33,2,5);R('#5a9a44',0,46,120,8);R('#3f7fc0',0,54,120,18);R('#dcd4c0',10,56,100,4);for(let i=0;i<5;i++)R('#2f68a8',14+i*20,60,13,8)}});
for(const m of rfbsT.marks){m.nf=1;m.build=RFBS[m.k]}
ACHV.push(['rfbsall','城堡與古橋','在真實比例的羅亞爾河與南法，每個地標都到過']);
if(typeof rpFw!=='undefined')rpFw.set(rfbsT,rfbsFar);
