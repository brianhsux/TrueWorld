'use strict';
/* 真實比例：中美洲與加勒比海。tikal1 提卡爾、安地瓜古城、帕卡亞火山；panama1 巴拿馬運河船閘、老城、雲霧森林、藍洞；
   carib1 聖胡安莫羅城堡、威廉斯塔德、雙峰海灣、海盜港。1 格 = 1 公尺。地點之間的距離縮短了；放不下的（火山、藍洞深度、雙峰山）
   在說明裡寫清楚。部分建築輪廓參考 © OpenStreetMap contributors（ODbL）。共用 realtaiwan.js、realtaiwanb.js 的工具 */
const rcaS=(x,y,z)=>{const q=hash(x>>1,y,z>>1)*.7+hash(x>>3,y>>2,z>>3)*.3;return q<.5?CALCITE:q<.76?BXCO+1:q<.9?SANDSTONE:STONE},rcaSw=(p,T,m,t,x,y,z,f,w,h,bg='#5a3a20',fg='#fff4d8')=>rtpTx(T,t,x,y,z,f,w,h,{m,big:1,bg,fg});
/* 木牌：立在 (x,z)，正面朝 f（0 南、1 東、2 北、3 西） */
function rcaSg(p,T,m,t,x,z,f,w=5,g=0){const h=w>>1,q=rtpR(p,f,x,g,z);q.box(-h,1,0,-h,3,0,BXWD+9);q.box(h,1,0,h,3,0,BXWD+9);q.box(-h,2,0,h,3,0,BXWD+9);const o=f===0?[.5,1.06]:f===1?[1.06,.5]:f===2?[.5,-.06]:[-.06,.5];rcaSw(p,T,m,t,x+o[0],g+3,z+o[1],f,w-.4,1.3)}
function rcaPalm(put,u,h,w,H){for(let y=1;y<=H;y++)put(u,h+y,w,BXWD+9,1);for(let i=0;i<8;i++)for(let k=1;k<=4;k++)put(u+Math.round(Math.cos(i*.785)*k),h+H+(k<3?1:k<4?0:-1),w+Math.round(Math.sin(i*.785)*k),LEAVES);put(u,h+H+1,w,LEAVES)}
function rcaTree(put,u,h,w,s,r){for(let y=1;y<=s;y++)put(u,h+y,w,LOG,1);if(s>15)for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])put(u+a,h+1,w+b,LOG,1);rtpBall(put,u,h+s,w,r,LEAVES,r*.55);if(s>13)rtpBall(put,u+2,h+s-4,w-1,r*.6,LEAVES,1.3)}
const rcaPic=g=>[(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},(c,L)=>{g.fillStyle=c;g.beginPath();g.moveTo(...L[0]);for(const q of L)g.lineTo(...q);g.fill()}];
/* ==================== 提卡爾與安地瓜（tikal1） ==================== */
const RCAP=[0,-120],RCA4=[-340,-150],RCAN=[150,190],RCAV=[-280,330],RCAG=[180,560];
/* 0 叢林、1 火山岩、3 灰泥廣場、4 石板街、5 林間步道 */
function rcaH(u,w){const G=RTG;{const d=Math.hypot(u-RCAV[0],w-RCAV[1])+(Math.hypot(u-RCAV[0],w-RCAV[1])>40?rtfN(u,w,24)*5:0);if(d<200){const h=d<14?102:d<24?102+d-14:d<36?112:112*Math.pow(clamp(1-(d-36)/164,0,1),1.2);if(h>.6)return[G+h,h>46+rtfN(u,w,18)*9?1:0]}}
  {const d=Math.hypot(u-RCAG[0],w-RCAG[1]);if(d<240){const h=112*Math.pow(1-d/240,1.3)*(1+rtfN(u,w,26)*.07);return[G+h,h>90?1:0]}}
  if(Math.abs(u-RCAP[0])<39&&Math.abs(w-RCAP[1]-2)<34)return[G,3];if(Math.abs(u-RCAN[0])<7&&Math.abs(w-RCAN[1])<104)return[G,4];if(Math.abs(u-RCAN[0])<34&&w-RCAN[1]>-104&&w-RCAN[1]<-86)return[G,4];
  if(u<-80&&u>-290&&Math.abs(w+130+8*Math.sin(u/30))<2.5||w>-84&&w<88&&Math.abs(u-150*clamp((w+84)/160,0,1))<2.5||w>40&&w<330&&u<150&&u>-262&&Math.abs(u-RCAN[0]+(w-50)*1.55)<4)return[G,5];
  const f=Math.min(Math.max(Math.abs(u)-100,Math.abs(w+120)-130),Math.max(Math.abs(u-RCA4[0])-56,Math.abs(w-RCA4[1])-60),Math.max(Math.abs(u-RCAN[0])-46,Math.abs(w-RCAN[1])-112));return[G+Math.max(0,rtfN(u,w,50)*6)*clamp(f/30,0,1),0]}
function rcaCol(u,w,set){const[h0,t]=rcaH(u,w),h=Math.round(h0);set(0,BEDROCK);for(let y=1;y<h;y++)set(y,y>h-3&&t!==1&&h<RTG+40?DIRT:h>RTG+8?BASALT:STONE);
  if(t===1){const d=Math.hypot(u-RCAV[0],w-RCAV[1]);set(h,d<7?GLOW:d<13?(hash(u,1,w)<.4?BXCO+5:BXCO+3):hash(u,1,w)<.6?BASALT:BXCO+3);return}if(t===3){set(h,rtfN(u,w,9)<.32?GRASS:hash(u>>1,2,w>>1)<.5?CALCITE:BXCO+1);return}if(t===4){set(h,hash(u,1,w)<.6?COBBLE:STONE);return}if(t===5){set(h,hash(u,1,w)<.6?DIRT:COBBLE);return}
  set(h,GRASS);const q=hash(u,3,w);if(q<.2)set(h+1,q<.11?FERN:TALLGRASS);else if(q>.988)set(h+1,WFL+(q*1e4|0)%6)}
function rcaTrees(u,w,put){const q=hash(u,7,w);if(q>.017)return;const[h0,t]=rcaH(u,w),h=Math.round(h0);if(t)return;for(const[a,b]of[[4,0],[-4,0],[0,4],[0,-4]])if(rcaH(u+a,w+b)[1]>2)return;
  if(Math.abs(u)<92&&w>-218&&w<-40||Math.abs(u-RCA4[0])<50&&Math.abs(w-RCA4[1])<44||Math.abs(u-RCAN[0])<44&&Math.abs(w-RCAN[1])<112)return;const s=(u-RCAV[0]<250&&w>120?8:13)+(hash(u,1,w)*9|0);rcaTree(put,u,h,w,s,2.6+hash(u,2,w)*1.6)}
/* 馬雅金字塔：a、b 底座半寬，n 層，平台高 H，神廟連屋脊總高 T；側面有一條為了遊戲加的上升通道 */
function rcaPyr(p,f,X,Z,a,b,n,H,ta,tb,T){const q=rtpR(p,f,X,0,Z);for(let y=1;y<=H;y++){const v=(y-1)*n/H,i=Math.floor(v),t=i/(n-1),l=v-i<.3?1:0,A=Math.round(a+(ta-a)*t)-l,B=Math.round(b+(tb-b)*t)-l;q.box(-A+1,y,-B+1,A-1,y,B-1,STONE);for(let x=-A;x<=A;x++){q(x,y,-B,rcaS(x,y,1));q(x,y,B,rcaS(x,y,2))}for(let z=-B;z<=B;z++){q(-A,y,z,rcaS(z,y,3));q(A,y,z,rcaS(z,y,4))}if(H-y<1||Math.floor(y*n/H)>i)for(let x=-A;x<=A;x++)for(let z=-B;z<=B;z++)if(Math.abs(x)>A-5||Math.abs(z)>B-5||y===H)q(x,y,z,rcaS(x,z,y));const zf=Math.round(tb+(H-y)*(b+4-tb)/H);q.box(-4,y,tb-1,4,y,zf,y&1?CALCITE:BXCO+1);q(-5,y,zf-1,STONE);q(5,y,zf-1,STONE)}
  // 神廟：小房間和高高的屋脊
  const w=ta-2,d=tb-2,h=Math.round((T-H)*.5);for(let y=H+1;y<=H+h;y++)for(let x=-w;x<=w;x++)for(let z=-d;z<=d;z++){const o=y>H+h-3?(y===H+h?1:0):0;if(Math.abs(x)===w||Math.abs(z)===d||y>H+5)q(x,y,z,z===d&&Math.abs(x)<2&&y<H+5?AIR:y===H+h-2?BXCO+(hash(x,1,z)<.3?4:1):rcaS(x,y,z));else q(x,y,z,AIR)}
  for(let y=H+h+1;y<=T;y++){const k=(y-H-h)/(T-H-h),W=Math.round((w-1)*(1-k*.4));for(let x=-W;x<=W;x++)for(let z=-d;z<=-d+3-Math.round(k*2);z++)q(x,y,z,y%4===1&&Math.abs(x)%3===1?BXCO+2:rcaS(x,y,z))}q(0,H+5,0,LANTERN);q.box(-w+1,H+1,-d+1,w-1,H+1,-d+1,CALCITE);
  // 側面的通道
  q.box(ta,1,0,a+1,2,0,AIR);for(let x=ta+3;x<a;x+=5)q(x,3,0,LANTERN);for(let y=1;y<=H;y++)q(ta,y,0,GLIFT);return q}
/* 殖民時代的矮房子：鐵窗、紅瓦 */
function rcaCas(p,f,X,Z,w,d,c,nm,T,m){const q=rtpR(p,f,X,0,Z);q.box(-w,0,-d,w,0,d,TERRA+2);rtbW(q,-w,1,-d,w,5,d,(a,y,e)=>e===2&&Math.abs(a)<1&&y<4?AIR:y===1?BXCO+1:e===2&&Math.abs(a)>2&&Math.abs(a)<w-1&&Math.abs(a)%4<2&&y>1&&y<4?GLASS:y===5?BXCO:c);q.box(-w+1,1,-d+1,w-1,5,d-1,AIR);for(let z=-d-1;z<=d+1;z++)q.box(-w,6+Math.round((d+1-Math.abs(z))*.4),z,w,6+Math.round((d+1-Math.abs(z))*.4),z,TERRA+2);for(let z=-d;z<=d;z++)for(const x of[-w,w])for(let y=6;y<6+(d+1-Math.abs(z))*.4;y++)q(x,y,z,c);q(0,5,0,LANTERN);q.box(-w+1,1,-d+1,-w+1,1,d-2,BXWD+9);q(w-1,1,-d+1,BARREL);q(w-1,1,0,DTAB);if(nm){const s=f===1?[X+d+1.06,Z+.5]:[X-d-.06,Z+.5];rcaSw(p,T,m,nm,s[0],4.6,s[1],f,5,1)}return q}
const RCAB1={
 plaza(p){/* 大廣場：一號神廟高 47 公尺（底座約 41×41）、二號神廟現高 38 公尺，兩座的階梯腳相距約 70 公尺 */
  rcaPyr(p,3,57,0,20,20,9,30,7,7,47);rcaPyr(p,1,-58,0,19,18,3,24,9,8,38);
  p.chest(57,31,-2,1,1);p.chest(-58,25,2,5,1);
  // 北衛城：約 84×83 公尺的大平台，上面有好幾座小神廟
  for(let y=1;y<=9;y++){const o=y<4?0:y<7?4:9;p.box(-42+o,y,-114+o,42-o,y,-36-o*1.4|0,STONE);for(let x=-42+o;x<=42-o;x++){p(x,y,-36-o*1.4|0,rcaS(x,y,1));p(x,y,-114+o,rcaS(x,y,2))}for(let z=-114+o;z<=-36-o*1.4;z++){p(-42+o,y,z,rcaS(z,y,3));p(42-o,y,z,rcaS(z,y,4))}if(y===3||y===6||y===9)for(let x=-42+o;x<=42-o;x++)for(let z=-114+o;z<=-36-o*1.4;z++)if(y===9||z>-54||Math.abs(x)>28||z<-100)p(x,y,z,hash(x,2,z)<.25?GRASS:rcaS(x,y,z))}
  for(let y=1;y<=9;y++)p.box(-7,y,-50,7,y,-27-y,y&1?CALCITE:BXCO+1);
  for(const[X,Z,a,h]of[[0,-94,9,12],[-22,-78,7,8],[22,-78,7,8],[-20,-96,6,7],[20,-96,6,7]]){for(let y=0;y<h;y++){const r=a-Math.floor(y/2.5);p.box(X-r,10+y,Z-r,X+r,10+y,Z+r,y%3?BXCO+1:STONE);p.box(X-2,10+y,Z+r,X+2,10+y,Math.max(Z+r,Z+a+2-(y>>1)),CALCITE)}const y=10+h;rtbW(p,X-3,y,Z-3,X+3,y+4,Z+2,(c,v,e)=>e===2&&c===X&&v<y+3?AIR:rcaS(c,v,e));p.box(X-3,y+5,Z-3,X+3,y+6,Z+2,BXCO+1)}
  // 石碑和圓祭壇
  for(let i=-6;i<=6;i++)if(Math.abs(i)>1){const x=i*4;p.box(x,1,-32,x,3,-32,hash(i,1,1)<.5?STONE:MOSSY);p.disc(x,1,-29,1,BXCO+1)}
  // 中央衛城：長條形的宮殿
  for(const[z,h,w]of[[42,3,40],[54,6,44],[66,9,36]]){p.box(-w,1,z-5,w,h,z+5,STONE);for(let x=-w;x<=w;x++){for(let y=1;y<=h;y++)p(x,y,z-5,rcaS(x,y,z));for(let k=-5;k<=5;k++)p(x,h,z+k,rcaS(x,k,z))}for(let x=-w+3;x<w-6;x+=14){rtbW(p,x,h+1,z-3,x+10,h+5,z+3,(c,y,e)=>!(e&1)&&rtpM(c-x,5)===2&&y<h+4?AIR:rcaS(c,y,e));p.box(x,h+6,z-3,x+10,h+6,z+3,BXCO+1);p.box(x+1,h+1,z-2,x+9,h+5,z+2,AIR)}}for(let y=1;y<=3;y++)p.box(-6,y,36,6,y,38-(3-y),CALCITE);p.box(-6,1,37,6,1,37,CALCITE);
  p.chest(4,1,20,3,1);rcaSg(p,'tikal1','plaza','TIKAL 大廣場',-10,30,2,7)},
 four(p){/* 四號神廟：高約 65 公尺，提卡爾最高的一座。底座大小是估的 */
  rcaPyr(p,1,0,0,38,32,7,45,11,9,65);p.chest(0,46,-3,5,1);for(let i=0;i<260;i++){const a=hash(i,1,8)*6.283,k=hash(i,2,8);const x=Math.round(Math.cos(a)*(34+k*9)),z=Math.round(Math.sin(a)*(38+k*9));if(x>20&&Math.abs(z)<9||Math.abs(x)<2)continue;p.disc(x,1+(k*3|0),z,2,LEAVES)}p.chest(42,1,8,3,1);rcaSg(p,'tikal1','four','TEMPLO IV 65 m',43,-9,1,7)},
 antig(p){/* 安地瓜古城：聖卡塔利娜拱門，1694 年蓋的，讓修女不用走到街上就能過馬路。佔地約 10×9 公尺，高度是估的 */
  const Y=BXCO+6;for(let x=-8;x<=8;x++)for(let z=-3;z<=3;z++)for(let y=1;y<=10;y++){const a=Math.abs(x),o=a<4&&(y<5||Math.hypot(x,y-4.5)<4.1);if(o)continue;if(y>6&&y<10&&Math.abs(z)<3&&a<8&&y>8.7)continue;p(x,y,z,y===10||a>3&&a<5&&Math.abs(z)===3?BXCO:Math.abs(z)===3&&a<5&&Math.hypot(x,y-4.5)<5.2?BXCO:Y)}
  p.box(-9,11,-4,9,11,4,BXCO);p.box(-3,12,-2,3,16,2,Y);for(const x of[-3,3])for(const z of[-2,2])p.box(x,12,z,x,16,z,BXCO);p.box(-1,13,3,1,15,3,BXCO);p(0,14,3,BXCO+3);p.box(-1,13,-3,1,15,-3,BXCO);p(0,14,-3,BXCO+3);p.box(-4,17,-3,4,17,3,BXCO);p.disc(0,18,0,2,BXCO);p.disc(0,19,0,1.4,Y);p(0,20,0,BXCO);p.box(0,21,0,0,22,0,GOLDL);
  const C=[BXCO+6,TERRA,BXCO+8,TERRA+2,BXCO,BXCO+5,CALCITE],N=['CAFE','CHOCOLATE','TEXTILES','PANADERIA','LIBRERIA','JADE','HOTEL','MERCADO'];let k=0;for(const s of[-1,1])for(let i=0;i<10;i++){const z=-76+i*18;if(Math.abs(z)<10)continue;rcaCas(p,s>0?3:1,s*15,z,8,8,C[(k*3+i)%7],N[k%8],'tikal1','antig');k++}p.chest(16,1,-22,3,1);for(const s of[-1,1])rcaCas(p,s>0?3:1,s*15,6,5,6,BXCO+6);
  // 街北邊的黃色教堂（照慈悲聖母堂的樣子，尺寸是估的）
  const Z=-118;p.box(-14,0,Z-26,14,0,Z+6,BXCO+1);rtbW(p,-12,1,Z-26,12,13,Z+4,(c,y,e)=>e===2&&Math.abs(c)<2&&y<6?AIR:e===2&&(Math.abs(c)%5===3||y===7||y===13)?BXCO:e===2&&y>8&&y<12&&Math.abs(c)<2?GLASS:(e&1)&&y>7&&y<11&&rtpM(c,6)===0?GLASS:BXCO+6);p.box(-11,1,Z-25,11,13,Z+3,AIR);for(let z=Z-26;z<=Z+3;z++)for(let x=-12;x<=12;x++){const y=14+Math.round(5*Math.sqrt(1-(x/12.6)**2));p(x,y,z,TERRA+2);if(z===Z-26)p.box(x,14,z,x,y-1,z,BXCO+6)}for(let y=14;y<=19;y++){const r=12-Math.round((y-14)*1.6);p.box(-r,y,Z+4,r,y,Z+4,y===19?BXCO:BXCO+6)}for(const s of[-1,1]){p.box(s*14-3,1,Z,s*14+3,15,Z+6,BXCO+6);p.box(s*14-3,8,Z,s*14+3,8,Z+6,BXCO);p.box(s*14-1,10,Z,s*14+1,13,Z+6,AIR);p.box(s*14-3,16,Z-1,s*14+3,16,Z+7,BXCO);p.disc(s*14,17,Z+3,2.5,BXCO+6);p.disc(s*14,18,Z+3,1.5,BXCO)}for(let z=Z-20;z<Z;z+=4){p.box(-8,1,z,-3,1,z,SLAB_P);p.box(3,1,z,8,1,z,SLAB_P);p(0,12,z,LANTERN)}p.box(-3,1,Z-24,3,4,Z-24,GOLDL);p.chest(9,1,Z-22,5,1);p.disc(0,1,-94,4,BXCO+1);p.disc(0,1,-94,3,WATER);p.box(0,1,-94,0,4,-94,BXCO)},
 pacay(p){/* 帕卡亞火山：真的海拔約 2,552 公尺；這裡只做山頂約 112 公尺高的一段，走步道上去看火山口。紅色的亮光是裝飾，不會燙 */
  for(let i=0;i<60;i++){const a=i/60*6.283;if(i%2)continue;p(Math.round(Math.cos(a)*26),1,Math.round(Math.sin(a)*26),BXWD+9)}p.chest(31,1,6,5,1);p.box(30,1,-6,32,1,-6,SLAB_P);rcaSg(p,'tikal1','pacay','VOLCAN DE PACAYA',28,0,1,7);
  // 步道旁的指標
  for(let i=0;i<9;i++){const d=44+i*16,a=-.55,x=Math.round(Math.cos(a)*d),z=Math.round(Math.sin(a)*d),y=Math.round(rcaH(RCAV[0]+x,RCAV[1]+z)[0])-RTG-112;p.box(x,y+1,z,x,y+2,z,BXWD+9);p(x,y+3,z,LANTERN)}}};
const rcaT=thmAdd({k:'tikal1',real:1,H:176,n:'真實比例・提卡爾與安地瓜',sn:'馬雅探險證',d:'叢林裡的馬雅金字塔、安地瓜古城的黃色拱門和帕卡亞火山。金字塔照真正的大小，側面有通道可以上到頂',in:'到瓜地馬拉了，往北走穿過叢林就是提卡爾大廣場',R:850,G:RTG,sp:[14,-62,0,.03],fr:[20,-64],fb:BXCO+1,pad:5,col:rcaCol,trees:rcaTrees,
 marks:[{k:'plaza',n:'提卡爾大廣場',h:'出發點北邊，一號和二號神廟面對面',u:RCAP[0],w:RCAP[1],r:40,br:125,a:[10,8]},{k:'four',n:'四號神廟',h:'沿著大廣場西邊的步道走，65 公尺高',u:RCA4[0],w:RCA4[1],r:46,br:66,a:[46,0]},{k:'antig',n:'安地瓜古城拱門',h:'東南邊的石板街',u:RCAN[0],w:RCAN[1],r:30,br:150,a:[0,14]},{k:'pacay',n:'帕卡亞火山',h:'西南邊的黑色火山，一路走到火山口',u:RCAV[0],w:RCAV[1],r:38,br:180,g:RTG+112,a:[30,3]}],
 zone(u,w){return Math.hypot(u-RCAV[0],w-RCAV[1])<200?'帕卡亞火山':w>60?'安地瓜':'提卡爾叢林'},loot:rtpLoot,onStamp(n,N){if(n===N)achieve('rcama')},spawn(){rtpSpawn(rcaT,'rcaman',4);rtpSpawn(rcaT,'rcatou',5,(u,w)=>w<60)},
 pic(g){const[R,P]=rcaPic(g);R('#88c8e8',0,0,120,72);R('#2f6a34',0,40,120,32);for(let i=0;i<9;i++)R('#c8c4b0',34+i*3,52-i*4,52-i*6,4);R('#e8e0c8',54,18,12,34);R('#a8a490',52,8,16,10);R('#a8a490',56,2,8,6);P('#403840',[[88,44],[104,20],[110,20],[120,34],[120,48]]);R('#ff7030',104,18,6,3);R('#e8b830',4,40,22,20);R('#2f6a34',10,48,10,12)}});
for(const m of rcaT.marks){m.build=RCAB1[m.k];m.nf=1}
/* ==================== 巴拿馬與藍洞（panama1） ==================== */
const RCAL=[0,-260],RCAC=[-60,90],RCAO=[130,130],RCAF=[430,240],RCAU=[-430,430];
const rcaTop=x=>x>=0?30:x>-10?22+Math.round((x+10)*.8):x>-310?22:RTG+1;/* 閘牆頂的高度，三段 */
/* [高, 種類, 水面]：0 草、2 水、4 鋪面、7 閘室、8 混凝土、9 沙、10 珊瑚、11 雲霧森林 */
function rcaH2(u,w){const G=RTG,n=rtfN(u,w,40);
  {const x=u,s=w-RCAL[1],z=Math.abs(s);if(x>-480&&x<540&&z<230){
    if(x>=-310&&x<=310){if(z<56){if(z>9.5&&z<43){const l=x>=0?(s<0?28:20):(s<0?20:11);return[Math.max(2,l-12),7,l]}return[rcaTop(x),8]}}
    else if(x<-310&&z<43+n*3*clamp((-330-x)/40,0,1)){if(z<9.5&&x>-380)return[G+1,8];return[3,2,11]}
    else if(x>310&&x<450+n*14&&z<43+77*sm(0,1,clamp((x-312)/50,0,1))){if(z<9.5&&x<380)return[30,8];return[17,2,28]}
    const b=x>0?30:x>-310?22+8*sm(0,1,clamp((x+60)/60,0,1)):G+10*sm(0,1,clamp((x+400)/90,0,1)),z0=(s>0?98:58)+(x>250?(s>0?40:80)*sm(0,1,clamp((x-250)/60,0,1)):0),k=sm(0,1,clamp((z0+62-z)/62,0,1))*sm(0,1,clamp((538-x)/70,0,1));if(k>0)return[G+(b-G)*k,0]}}
  {const d=Math.hypot(u-RCAU[0],w-RCAU[1]);if(d<159)return[1,2,11];if(d<205+n*16)return[d<166&&rtfN(u,w,14)>-.35||d>172&&rtfN(u,w,12)>.45?11:8+n*1.5,10,11]}
  if(u<-485+n*16||u<-190+n*14&&w>215+n*12){if(Math.abs(w-RCAU[1]+20)<3&&u>RCAU[0]+100&&0)return[G,9];return[Math.max(3,8-n*2),2,11]}if(u<-468+n*16||u<-170+n*14&&w>198+n*12)return[G,9];
  {const x=u-RCAF[0],z=w-RCAF[1],d=Math.max(Math.abs(x),Math.abs(z));if(d<175){let h=46*sm(0,1,clamp((172-d)/95,0,1));if(Math.abs(x)<15&&Math.abs(z)>50&&Math.abs(z)<76)return[G+46,11];const c=Math.abs(z-6*Math.sin(x/24)*clamp(Math.abs(x)/30-.3,0,1)),k=sm(0,1,clamp((c-5)/43,0,1));if(c<4)return[G-2,2,G-1];h=h*k+(d<120?n*3*k:0);return[G+Math.max(0,h),11]}}
  if(Math.abs(u-RCAC[0])<78&&Math.abs(w-RCAC[1])<62)return[G,4];return[G,0]}
function rcaCol2(u,w,set){const[h0,t,l]=rcaH2(u,w),h=Math.round(h0);set(0,BEDROCK);for(let y=1;y<h;y++)set(y,t===8||t===7?BXCO+(hash(u>>2,y>>2,w>>2)<.4?2:1):y>h-3&&t!==9?DIRT:t===9||t===10?SAND:STONE);
  if(t===2||t===7||t===10){const d=t===10?0:1,U=Math.hypot(u-RCAU[0],w-RCAU[1])<159;set(h,t===7?BXCO+2:U?BXCO+9:t===10?(hash(u,1,w)<.2?CORAL:SAND):l>11?DIRT:SAND);for(let y=h+1;y<=l;y++)set(y,WATER);return}
  if(t===8){set(h,BXCO+1);return}if(t===9){set(h,SAND);return}if(t===4){set(h,rtpM(u,6)===0||rtpM(w,6)===0?BXCO+1:BRICK);return}
  set(h,t===11&&hash(u,1,w)<.3?MOSS:GRASS);const q=hash(u,3,w),k=t===11?.45:.14;if(t===11&&Math.abs(u-RCAF[0])<5)return;if(q<k)set(h+1,q<k*.75&&t===11?FERN:TALLGRASS);else if(q>.985)set(h+1,WFL+(q*1e4|0)%6)}
function rcaTrees2(u,w,put){const q=hash(u,7,w),[h0,t]=rcaH2(u,w),h=Math.round(h0);if(t===9){if(q<.012)rcaPalm(put,u,h,w,7+(hash(u,1,w)*4|0));return}if(t!==0&&t!==11||q>(t===11?.022:.009))return;if(Math.hypot(u-RCAO[0],w-RCAO[1])<42||w-RCAL[1]>40&&w-RCAL[1]<124&&Math.abs(u-60)<70||t===11&&Math.abs(u-RCAF[0])<10)return;
  for(const[a,b]of[[4,0],[-4,0],[0,4],[0,-4]]){const v=rcaH2(u+a,w+b);if(v[1]!==t)return}const s=(t===11?9:8)+(hash(u,1,w)*7|0);rcaTree(put,u,h,w,s,2.4+hash(u,2,w)*1.3);if(t===11)for(let y=2;y<s;y+=2)if(hash(u,y,w)<.6)put(u+1,h+y,w,MOSS)}
/* 老城的樓房：陽台和木百葉窗 */
function rcaHs(p,f,X,Z,w,d,n,c){const q=rtpR(p,f,X,0,Z),t=n*4+1;q.box(-w,0,-d,w,0,d,BXWD+9);rtbW(q,-w,1,-d,w,t,d,(a,y,e)=>{const v=(y-1)%4,o=rtpM(a+w,4)===2;return y===t?BXCO:e===2&&Math.abs(a)<1&&y<4?AIR:o&&v<3&&(y>4||v>0)&&!(e&1&&y<4)?(y>4&&v===0&&e===2?BXWD+8:GLASS):v===3?BXCO:c});q.box(-w+1,1,-d+1,w-1,t,d-1,AIR);for(let i=1;i<n;i++){q.box(-w+1,i*4,-d+1,w-1,i*4,d-1,BXWD+1);q.box(-w+1,i*4,d+1,w-1,i*4,d+2,BXWD+1);for(let x=-w+1;x<=w-1;x++)q(x,i*4+1,d+2,FENCE)}q.box(-w,t+1,-d,w,t+1,d,TERRA+2);q.box(-w+2,t+2,-d+2,w-2,t+2,d-2,TERRA+2);q(0,3,0,LANTERN);q.box(w-1,1,-d+1,w-1,1,1,DTAB);for(let y=1;y<=(n-1)*4;y++)q(-w+1,y,-d+1,GLIFT);if(n>1)q(1,7,0,LANTERN)}
const RCAB2={
 lock(p){/* 米拉弗洛雷斯船閘：每個閘室長 304.8、寬 33.5 公尺，兩段一共升高約 16.5 公尺，兩條水道並排 */
  const Y=30,gate=(X,s,l,tp)=>{const c=s*26;for(let d=-17;d<=17;d++){const x=X+Math.round((17-Math.abs(d))*.4);p.box(x,Math.max(3,l-12)-Y,c+d,x+1,tp-Y,c+d,(Math.abs(d)%6===0)?BXCO+3:BXCO+2);p(x,tp-Y+1,c+d,AIR);p(x+1,tp-Y+1,c+d,FENCE)}};
  for(const s of[-1,1]){gate(296,s,28,30);gate(311,s,28,30);gate(0,s,s<0?28:20,30);gate(-16,s,20,22);gate(-309,s,s<0?20:11,22)}
  // 牆頂的軌道和拉船的電動車
  for(let x=-300;x<=318;x++){const y=rcaTop(x)-Y;for(const z of[-8,8,-45,45]){p(x,y,z,BXCO+3);if(rcaTop(x)===rcaTop(x-1)&&rcaTop(x)===rcaTop(x+1))p(x,y+1,z,RAIL,1)}if(rtpM(x,30)===0)for(const z of[0,-50,50]){p.box(x,y+1,z,x,y+8,z,BXCO+1);p(x,y+9,z,LAMP_ON)}}
  for(const x of[52,250])for(const z of[-8,-45]){p.box(x,1,z-1,x+9,1,z+1,BXCO+3);p.box(x,2,z-1,x+9,3,z+1,BXCO+1);p.box(x,4,z-1,x+2,4,z+1,GLASS);p.box(x+7,4,z-1,x+9,4,z+1,GLASS);p.box(x,5,z-1,x+2,5,z+1,BXCO+1);p.box(x+7,5,z-1,x+9,5,z+1,BXCO+1)}
  // 中央的控制室
  p.box(-7,0,-7,40,0,7,BXCO+1);rtbW(p,14,1,-6,34,9,6,(c,y,e)=>e===1&&c===0&&y<4?AIR:y%4===3||y%4===2&&rtpM(c,3)?GLASS:BXCO);p.box(15,1,-5,33,9,5,AIR);p.box(15,5,-5,33,5,5,BXCO+1);for(let i=0;i<4;i++)p.box(12+i,10+i,-8+i,36-i,10+i,8-i,TERRA+2);p.box(16,6,-1,30,6,1,BXCO+3);p(24,4,0,LANTERN);p.chest(18,1,4,5,1);rcaSw(p,'panama1','lock','MIRAFLORES LOCKS 1913',24.5,8.4,7.06,0,14,1.4,'#f0f0e8','#203040');
  // 閘室裡的貨櫃輪（長 224、寬 30 公尺）
  {const X=40,L=224,c=-26,hw=i=>i<8?4+i:i>204?Math.max(1,Math.round(15*Math.sqrt(Math.max(0,1-((i-204)/20)**2)))):15;for(let i=0;i<L;i++){const r=hw(i),x=X+i;p.box(x,-9,c-r,x,-9,c+r,BXCO+4);for(const s of[-1,1])for(let k=Math.min(r,hw(Math.min(L-1,i+1)),hw(Math.max(0,i-1)));k<=r;k++){p.box(x,-9,c+s*k,x,-2,c+s*k,BXCO+4);p.box(x,-1,c+s*k,x,8,c+s*k,BXCO+9)}p.box(x,8,c-r,x,8,c+r,BXCO+4);p(x,9,c-r,BXCO);p(x,9,c+r,BXCO)}for(const s of[0,L-1]){const r=hw(s);p.box(X+s,-9,c-r,X+s,8,c+r,BXCO+9)}
   const C=[4,5,9,7,0,8,12,1];for(let b=0;b<12;b++){const x=X+34+b*14;if(b===2)continue;for(let k=0;k<11;k++){const h=2+(hash(b,k,5)*4|0);for(let v=0;v<h;v++){const z=c-14+k*2.6|0;p.box(x,9+v*3,z,x+11,11+v*3,z+1,BXCO+C[(hash(b,k,v+9)*8)|0])}}}p.box(X+14,9,c-13,X+26,30,c+13,BXCO);p.box(X+15,9,c-12,X+25,29,c+12,AIR);for(let y=12;y<30;y+=4)for(let z=c-12;z<=c+12;z++)if(rtpM(z,3))p(X+26,y,z,GLASS);p.box(X+15,28,c-16,X+26,28,c+16,BXCO);p.box(X+5,9,c-4,X+11,26,c+4,BXCO+5)}
  // 遊客中心：四層看台
  rtbW(p,30,1,64,92,12,82,(c,y,e)=>e===2&&Math.abs(c-60)<3&&y<5?AIR:y%4===0?BXCO+1:GLASS);p.box(30,0,58,92,0,92,BXCO+1);p.box(31,1,65,91,12,81,AIR);for(const y of[4,8,12]){p.box(30,y,60,92,y,81,BXCO+1);for(let x=30;x<=92;x++)p(x,y+1,60,FENCE)}for(let y=1;y<=12;y++)p(34,y,79,GLIFT);p.box(33,13,77,35,13,81,AIR);for(let x=36;x<=88;x+=8){p(x,3,74,LANTERN);p(x,7,74,LANTERN);p.box(x,13,64,x+4,13,64,SLAB_P)}p.chest(88,13,78,5,1);p.chest(86,1,78,3,1);rcaSw(p,'panama1','lock','PANAMA CANAL 遊客中心',61.5,6,83.06,0,20,2.4,'#204a70','#ffffff')},
 casco(p){/* 巴拿馬老城（Casco Viejo）：獨立廣場約 69×44 公尺、主教座堂約 39×63 公尺，兩座白塔約 36 公尺 */
  {const q=rtpR(p,1,-65,0,0);q.box(-19,0,-31,19,0,31,BXCO+1);rtbW(q,-14,1,-31,14,15,30,(c,y,e)=>e===2?(Math.abs(c)<2&&y<7||Math.abs(Math.abs(c)-9)<2&&y<5?AIR:y>8&&y<13&&(Math.abs(c)<2||Math.abs(Math.abs(c)-9)<2)?GLASS:Math.abs(c)%6===5||y===8?BXCO+1:SANDSTONE):(e&1)&&y>8&&y<12&&rtpM(c,6)===0?GLASS:CALCITE);q.box(-13,1,-30,13,15,29,AIR);for(let z=-31;z<=29;z++)for(let x=-15;x<=15;x++){const y=16+Math.round((15-Math.abs(x))*.45);q(x,y,z,TERRA+2);if(z===-31)q.box(x,16,z,x,y-1,z,CALCITE)}for(let y=16;y<=25;y++){const r=Math.round(14*(1-((y-16)/10)**1.4));q.box(-r,y,30,r,y,30,(y&3)===0?BXCO+1:SANDSTONE)}
   for(const s of[-1,1]){const X=s*17;q.box(X-3,1,24,X+3,17,31,CALCITE);for(let k=0;k<3;k++){const y=18+k*4;rtbW(q,X-3,y,24,X+3,y+3,31,(c,v,e)=>v<y+3&&(e&1?Math.abs(c-27.5)<2:Math.abs(c-X)<2)?AIR:BXCO)}for(let y=30;y<=35;y++){const r=3-(y-30)*.5;for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++)if(Math.abs(x)+Math.abs(z)<=r*1.5)q(X+x,y,27+z,(x+z)&1?BXCO+1:BXCO)}q(X,36,27,GOLDL)}
   for(const x of[-6,6])for(let z=-24;z<=22;z+=8)q.box(x,1,z,x,15,z,BXCO);for(let z=-18;z<=18;z+=4){q.box(-4,1,z,-1,1,z,SLAB_P);q.box(1,1,z,4,1,z,SLAB_P);q(0,13,z,LANTERN)}q.box(-4,1,-28,4,7,-28,BXCO);q.box(-1,2,-27,1,5,-27,GOLDL);q.box(-3,1,-24,3,1,-22,BXCO+1);p.chest(-90,1,10,5,1)}
  // 廣場：涼亭、樹、長椅
  p.disc(0,1,0,5,BXCO+1);for(let i=0;i<8;i++){const a=i*.785;p.box(Math.round(Math.cos(a)*4.4),2,Math.round(Math.sin(a)*4.4),Math.round(Math.cos(a)*4.4),5,Math.round(Math.sin(a)*4.4),BXCO)}p.disc(0,6,0,6,TERRA+2);p.disc(0,7,0,4,TERRA+2);p.disc(0,8,0,2,TERRA+2);p(0,5,0,LANTERN);for(const x of[-22,-11,11,22])for(const z of[-14,14]){p.box(x-2,0,z-2,x+2,0,z+2,GRASS);rcaTree(p,x,0,z,7,3);p.box(x-1,1,z+(z>0?-4:4),x+1,1,z+(z>0?-4:4),SLAB_P)}
  // 市政廳和四周的樓房
  rcaHs(p,2,0,36,13,11,3,BXCO);p.box(-13,14,25,13,15,25,BXCO);rcaSw(p,'panama1','casco','PALACIO MUNICIPAL',.5,4.9,22.94,2,12,1.2,'#f0f0e8','#304050');const C=[TERRA+1,BXCO+6,BXCO+11,BXCO+8,TERRA,BXCO+7,CALCITE];let k=0;for(const x of[-22,22])rcaHs(p,2,x,34,7,9,3,C[k++]);for(const[x,w,n]of[[-20,8,3],[-3,7,4],[13,7,3],[28,6,3]])rcaHs(p,0,x,-34,w,9,n,C[k++%7]);for(const[z,w,n]of[[-16,7,3],[0,7,4],[16,7,3]])rcaHs(p,3,46,z,w,9,n,C[k++%7]);p.chest(4,1,2,3,1);rcaSg(p,'panama1','casco','CASCO VIEJO 1673',-12,4,1,7)},
 viejo(p){/* 舊巴拿馬遺址：主教座堂的石塔高約 30 公尺，1671 年之後城就搬走了。塔的長寬是估的 */
  rtbW(p,-6,1,-6,6,29,6,(c,y,e)=>e===2&&Math.abs(c)<2&&y<5?AIR:[7,8,9,10,14,15,16,17,21,22,23,24].includes(y)&&(Math.abs(c-2.5)<1.2||Math.abs(c+2.5)<1.2)?AIR:y===29&&hash(c,1,e)<.4?AIR:hash(c,y,e)<.35?COBBLE:hash(c,y,e)<.6?BRICK:hash(c,y,e)<.7?MOSSY:STONE);p.box(-5,0,-5,5,0,5,COBBLE);p.box(-5,1,-5,5,29,5,AIR);for(const y of[6,13,20,27])p.box(-5,y,-5,5,y,5,BXWD+1);for(let y=1;y<=27;y++)p(-5,y,-5,GLIFT);for(const y of[4,11,18,25])p(0,y,0,LANTERN);p.chest(3,28,3,5,1);
  for(const[x0,z0,x1,z1]of[[8,-6,30,-6],[8,6,30,6],[30,-6,30,6],[-30,14,-8,14],[-30,26,-12,26],[-30,14,-30,26],[10,16,28,16],[28,16,28,28]])for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const h=3+rtfN(x*3,z*3,9)*3+hash(x,1,z);for(let y=1;y<=h+1;y++)p(x,y,z,hash(x,y,z)<.5?COBBLE:hash(x,y,z)<.8?STONE:MOSSY)}p.chest(20,1,0,3,1);rcaSg(p,'panama1','viejo','PANAMA VIEJO 1519',0,12,0,7)},
 cloud(p){/* 哥斯大黎加的雲霧森林吊橋：約 104 公尺長、離溪谷約 45 公尺，是照常見的樣子估的，不是某一座 */
  for(const X of[0]){for(let z=-52;z<=52;z++){const s=Math.round(4*((z/52)**2-1));p.box(X-1,s,z,X+1,s,z,z&1?BXWD+1:BXCO+1);for(const d of[-2,2]){p(X+d,s+1,z,FENCE);const c=Math.round(9*(z/52)**2)-2;if(c>s+1){p(X+d,c,z,BXCO+2);if(z%4===0)p.box(X+d,s+2,z,X+d,c-1,z,CHAIN)}}}for(const s of[-1,1]){for(const d of[-2,2])p.box(X+d,0,s*53,X+d,9,s*53,BXCO+7);p.box(X-2,9,s*53,X+2,9,s*53,BXCO+7);p.box(X-1,0,s*53,X+1,0,s*62,BXWD+1)}}
  p.box(-10,0,60,-3,0,70,BXWD+1);rtbW(p,-10,1,62,-4,4,70,(c,y,e)=>e===1&&c===66&&y<4?AIR:y===2||y===3?GLASS:BXWD+9);p.box(-9,1,63,-5,4,69,AIR);p.box(-11,5,61,-3,5,71,BXCO+7);p(-7,4,66,LANTERN);p.chest(-9,1,64,5,1);p.chest(5,1,-62,3,1);rcaSg(p,'panama1','cloud','CLOUD FOREST BRIDGE',5,60,0,7);
  // 溪谷裡的瀑布和大樹
  for(const[x,z,h]of[[-14,-20,24],[16,18,26],[-20,24,22],[22,-26,24]]){const y=Math.round(rcaH2(RCAF[0]+x,RCAF[1]+z)[0])-RTG-46;rcaTree(p,x,y,z,h,4.2);for(let i=2;i<h-3;i+=2)p(x-1,y+i,z,MOSS)}},
 blue(p){/* 大藍洞：直徑約 318 公尺照真的做；真的深約 124 公尺，這裡海底太淺，只做到 10 公尺。原點在觀景平台東邊，藍洞中心在西邊 150 公尺 */
  for(let x=-10;x<=114;x++){p.box(x,0,-2,x,0,2,BXWD+1);if(x%5===0){p.box(x,-6,-2,x,-1,-2,LOG);p.box(x,-6,2,x,-1,2,LOG)}if(x%10===0){p(x,1,-2,FENCE);p(x,1,2,FENCE)}}p.box(-18,0,-9,-4,0,9,BXWD+1);for(let z=-9;z<=9;z++)p(-18,1,z,FENCE);for(let x=-18;x<=-4;x++){p(x,1,-9,FENCE);p(x,1,9,FENCE)}for(const x of[-15,-7])for(const z of[-6,6])p.box(x,1,z,x,4,z,BXWD+9);p.box(-16,5,-7,-6,5,7,BXWD+9);p.box(-14,6,-5,-8,6,5,BXWD+9);p(-11,4,0,LANTERN);p.chest(-6,1,7,5,1);p.box(-14,1,-8,-10,1,-8,SLAB_P);rcaSg(p,'panama1','blue','GREAT BLUE HOLE 318 m',-4,-6,1,7);
  for(let i=-10;i<=10;i++){const r=i>5?Math.max(0,3-Math.floor((i-5)*.7)):3,X=-40+i;p.box(X,-1,-20-r,X,0,-20+r,BXCO);p(X,1,-20-r,FENCE);p(X,1,-20+r,FENCE)}p.box(-46,1,-22,-39,3,-18,GLASS);p.box(-47,4,-23,-38,4,-17,BXCO+9)}};
const rcaT2=thmAdd({k:'panama1',real:1,H:176,n:'真實比例・巴拿馬運河與藍洞',sn:'兩洋航海證',d:'巴拿馬運河的兩段船閘、老城廣場、舊巴拿馬石塔、雲霧森林吊橋和大藍洞',in:'到巴拿馬了，往北爬上坡就是運河船閘',R:900,G:RTG,sp:[40,-20,0,.03],fr:[46,-20],fb:BXCO+1,pad:5,col:rcaCol2,trees:rcaTrees2,
 marks:[{k:'lock',n:'巴拿馬運河船閘',h:'出發點北邊的坡上，兩段閘室共 610 公尺長',u:RCAL[0],w:RCAL[1],r:110,br:335,g:30,a:[60,88]},{k:'casco',n:'巴拿馬老城',h:'西南邊的紅磚廣場',u:RCAC[0],w:RCAC[1],r:40,br:104,a:[14,4]},{k:'viejo',n:'舊巴拿馬石塔',h:'東南邊的石頭遺跡',u:RCAO[0],w:RCAO[1],r:26,br:40,a:[0,18]},{k:'cloud',n:'雲霧森林吊橋',h:'東南邊的山谷，吊橋在樹頂上',u:RCAF[0],w:RCAF[1],r:64,br:80,g:RTG+46,a:[0,66]},{k:'blue',n:'大藍洞',h:'西南邊海上，沿著沙灘的棧橋走過去',u:RCAU[0]+150,w:RCAU[1],r:30,br:122,a:[0,0]}],
 zone(u,w){return w<-100?'巴拿馬運河':u>250?'雲霧森林':u<-190?'加勒比海':'巴拿馬城'},loot:rtpLoot,onStamp(n,N){if(n===N)achieve('rcapa')},spawn(){rtpSpawn(rcaT2,'rcaman',4);rtpSpawn(rcaT2,'rcatou',4,(u,w)=>u>250)},
 pic(g){const[R]=rcaPic(g);R('#90d0f0',0,0,120,72);R('#2f7a40',0,26,120,10);R('#a8a8a8',0,34,120,38);R('#3080c0',8,38,104,12);R('#286090',8,56,104,12);R('#2850a0',30,30,66,16);['#c03030','#e0a030','#30a050','#f0f0f0','#c03030','#4090d0'].forEach((c,i)=>R(c,40+i*8,20+(i%3)*2,7,10-(i%3)*2));R('#f4f4f4',32,14,7,16);R('#404040',4,50,112,5)}});
for(const m of rcaT2.marks){m.build=RCAB2[m.k];m.nf=1}
/* ==================== 加勒比海（carib1） ==================== */
const RCAM=[-300,-345],RCAW=[330,-40],RCAI=[0,470],RCAH=[-430,170];
const rcaHw=z=>z<-60?16+(z+95)*.5:Math.min(76,33.5+(z+60)*.43);/* 莫羅城堡的半寬：北邊尖、南邊寬 */
const RCAPT=[[-215,600,165,248],[250,640,235,257]];/* 小皮通、大皮通：[u, w, 半徑, 高] */
/* 0 草、1 岩、2 海、4 鋪面、6 山林、8 城堡石、9 沙、12 草坪 */
function rcaH3(u,w){const G=RTG,n=rtfN(u,w,40),sea=[Math.max(2,7-n*2),2];
  {const x=u-RCAM[0],z=w-RCAM[1],a=Math.abs(x);if(z>-140&&z<300&&a<190){
    if(z>=-95&&z<=95){const o=a-rcaHw(z);if(o<=0){const h=z<-76?4:z<-50?14:z<-14?24:z<40?(a>rcaHw(z)-15?42:33):z<62?42:a>rcaHw(z)-6||z>90?39:33;return[G+h,8]}const e=z<-76?4:z<-50?14:z<-14?22:31;if(o<14+n*4)return[G-3+(e+3)*Math.pow(1-o/(14+n*4),.7)*.8,1];if(z<60||a>120)return sea}
    else if(z<-95){const o=Math.hypot(x,z+95)-16;return o<9+n*3?[G+2-o*.5,1]:sea}
    if(z>95&&z<108)return a<84?[G+(a<70?22:Math.max(2,22-(a-70)*1.6)),8]:a<96+n*4?[G+4,1]:sea;
    const W=96+n*8+Math.max(0,z-200)*1.3;if(z>=108){if(a<W){const h=33*sm(0,1,clamp((282-z)/112,0,1))*sm(0,1,clamp((W-a)/18,0,1));return[G+h,a>W-14&&h>4?1:Math.abs(x)<3?4:12]}if(z<150)return sea}else if(o3(a,z)>0)return sea}}
  if(w<-168+n*12)return sea;
  {const x=u-RCAW[0];if(Math.abs(x)<=83&&w<150)return[3,2];if(w>=150&&w<235&&Math.hypot(x/1.3,w-160)<74+n*5)return[5,2];if(Math.abs(x)<150&&w<110&&w>-168)return[G,4]}
  for(const[a,b,r,H]of RCAPT){const d=Math.hypot(u-a,w-b)+rtfN(u,w,34)*7;if(d<r){const k=1-d/r,h=H*Math.pow(k,.85)*(1+rtfN(u,w,15)*.05*k);if(h>1)return[G+h,rtfN(u,w,13)>.38&&h>30?1:6]}}
  if(w>RCAI[1]+34+n*8+Math.max(0,Math.abs(u-10)-70)*.35)return[Math.max(3,10-(w-RCAI[1]-34)*.12),2];if(w>RCAI[1]-6+n*8&&u>-80&&u<110)return[G,9];
  if(u<RCAH[0]-34+n*10)return sea;if(u<RCAH[0]-10+n*8)return[G,9];if(Math.abs(u-RCAH[0])<78&&Math.abs(w-RCAH[1])<62)return[G,9];if(u>500+n*14)return sea;if(u>482+n*14)return[G,9];
  return[G+Math.max(0,rtfN(u,w,60)*5)*clamp((Math.abs(u-RCAW[0])-150)/30,0,1)*clamp((w+100)/50,0,1)*clamp((RCAI[1]-60-w)/40,0,1)*clamp((u-RCAH[0]-80)/40,0,1),0]}
const o3=(a,z)=>a-rcaHw(Math.min(95,z))-14;
const rcaFt=(x,y,z)=>{const q=hash(x>>2,y>>1,z>>2)*.6+hash(x,y,z)*.4;return q<.72?SANDSTONE:q<.86?CALCITE:TERRA+1};
function rcaCol3(u,w,set){const[h0,t]=rcaH3(u,w),h=Math.round(h0);set(0,BEDROCK);for(let y=1;y<h;y++)set(y,t===8?rcaFt(u,y,w):t===2||t===9?SAND:y>h-3&&t!==1?DIRT:t===6&&h>RTG+40&&hash(u>>1,y>>2,w>>1)<.4?MOSS:STONE);
  if(t===2){set(h,hash(u,1,w)<.04?CORAL:SAND);for(let y=h+1;y<12;y++)set(y,WATER);return}if(t===8){set(h,h===RTG+33?(rtpM(u,5)&&rtpM(w,5)?SANDSTONE:CALCITE):rcaFt(u,h,w));return}if(t===1){set(h,hash(u,1,w)<.3?MOSSY:STONE);for(let y=h+1;y<12;y++)set(y,WATER);return}if(t===9){set(h,SAND);return}if(t===4){set(h,hash(u,1,w)<.5?BXCO+1:CALCITE);return}
  set(h,GRASS);const q=hash(u,3,w),k=t===6?.35:t===12?.03:.13;if(q<k)set(h+1,TALLGRASS);else if(q>.986)set(h+1,WFL+(q*1e4|0)%6)}
function rcaTrees3(u,w,put){const q=hash(u,7,w);if(q>.03)return;const[h0,t]=rcaH3(u,w),h=Math.round(h0);if(t===9){if(q<.008&&!(Math.abs(u-RCAH[0])<40&&Math.abs(w-RCAH[1])<50)&&!(Math.abs(u-RCAI[0]-10)<34))rcaPalm(put,u,h,w,7+(hash(u,1,w)*5|0));return}if(t===6){rcaTree(put,u,h-1,w,5+(hash(u,1,w)*4|0),2.6);return}if(t!==0||q>.008||Math.abs(u-RCAW[0])<160&&w<120)return;if(hash(u,5,w)<.5)rcaPalm(put,u,h,w,8+(hash(u,1,w)*4|0));else rcaTree(put,u,h,w,7+(hash(u,1,w)*4|0),2.8)}
/* 荷蘭式的彩色樓房：曲線山牆、白邊、橘瓦 */
function rcaDu(p,f,X,Z,w,d,n,c,s,nm){const q=rtpR(p,f,X,0,Z),t=n*4+1;q.box(-w,0,-d,w,0,d,BXWD+1);rtbW(q,-w,1,-d,w,t,d,(a,y,e)=>{const v=(y-1)%4,o=rtpM(a+(w&1?1:0),3)===(w&1?1:0);return y===t||v===3&&e===2?BXCO:e===2&&a===0&&y<4?AIR:o&&Math.abs(a)<w&&(v===1||v===2)?GLASS:e===2&&Math.abs(a)===w?BXCO:c});q.box(-w+1,1,-d+1,w-1,t,d-1,AIR);for(let i=1;i<n;i++)q.box(-w+1,i*4,-d+1,w-1,i*4,d-1,BXWD+1);const g=x=>s===0?(w-Math.abs(x))*1:s===1?Math.min(w,(w-Math.abs(x))*2)*.8:Math.sqrt(Math.max(0,w*w-x*x))*.9;for(let x=-w;x<=w;x++){const y=Math.round((w-Math.abs(x))*.8);q.box(x,t+1+y,-d,x,t+1+y,d-1,BXCO+5);for(const z of[-d,d]){const Y=Math.round(g(x));q.box(x,t+1,z,x,t+Y+1,z,c);q(x,t+Y+2,z,BXCO)}}q(0,t+2,d,GLASS);q(0,3,0,LANTERN);q(w-1,1,-d+1,BARREL);q.box(-w+1,1,-1,-w+1,1,1,DTAB);for(let y=1;y<=n*4-4;y++)q(-w+1,y,-d+1,GLIFT);if(nm){const s=f===1?[X+d+1.06,Z+.5]:[X-d-.06,Z+.5];rcaSw(p,'carib1','wille',nm,s[0],4.6,s[1],f,w*2-1,1,'#f4f0e0','#304050')}}
/* 帆船：船身沿 x，L 是半長，桅杆 mz 支 */
function rcaShip(p,X,Y,Z,L,B,k,sl){const hw=(i,y)=>Math.max(0,B*(i>L*.45?Math.sqrt(Math.max(0,1-((i-L*.45)/(L*.55))**2)):i<-L*.7?.8:1)*(y<-1?.7:1));for(let i=-L;i<=L;i++){const top=i<-L*.5?5:i>L*.6?4:3;for(let y=-3;y<=top;y++){const r=Math.round(hw(i,y)),a=Math.min(r,Math.round(hw(Math.min(L,i+1),y)),Math.round(hw(Math.max(-L,i-1),y)));if(y===-3||i===-L||i===L||y===2)p.box(X+i,Y+y,Z-r,X+i,Y+y,Z+r,y===2?BXWD+1:BXWD+8);for(const s of[-1,1])for(let c=a;c<=r;c++)p(X+i,Y+y,Z+s*c,y===1?(rtpM(i,4)===0?BXCO+3:BXCO+6):y>2?BXWD+9:BXWD+8);if(y===4&&i<-L*.5)p.box(X+i,Y+4,Z-r+1,X+i,Y+4,Z+r-1,BXWD+1)}}for(let i=1;i<=8;i++)p(X+L+i,Y+4+(i>>1),Z,LOG);for(const[m,H]of k){for(let y=3;y<=H;y++)p(X+m,Y+y,Z,LOG);for(const[y0,y1,w]of[[7,Math.round(H*.55),B+4],[Math.round(H*.55)+2,H-4,B+2]]){p.box(X+m,Y+y1+1,Z-w,X+m,Y+y1+1,Z+w,LOG);for(let y=y0;y<=y1;y++){const b=Math.round(1.6*Math.sin((y-y0)/(y1-y0)*Math.PI));p.box(X+m+1+b,Y+y,Z-w+1,X+m+1+b,Y+y,Z+w-1,sl)}}p.box(X+m-1,Y+H-3,Z-1,X+m+1,Y+H-3,Z+1,BXWD+9);p.box(X+m-3,Y+H-1,Z,X+m-1,Y+H,Z,BXCO+3)}}
function rcaGar(p,x,y,z){p.disc(x,y-1,z,1.6,SANDSTONE);for(let i=0;i<3;i++)p.disc(x,y+i,z,1.6,(a,c)=>i===1&&(a===0||c===0)?AIR:SANDSTONE,.8);p.disc(x,y+3,z,1.6,BXCO+1);p(x,y+4,z,BXCO+1)}
const rcaGun=(p,x,y,z,dx,dz)=>{p(x,y,z,BXWD+9);for(let i=0;i<3;i++)p(x+dx*i,y+1,z+dz*i,BXCO+3)};
const RCAB3={
 morro(p){/* 聖胡安莫羅城堡：六層往海邊一階一階下去，岬角高約 43 公尺（140 英尺），城堡約 177×199 公尺。高度 0 是主廣場 */
  const F=(x,y,z)=>rcaFt(x,y,z),hw=z=>Math.floor(rcaHw(z));
  // 胸牆和砲口
  for(let z=-95;z<=95;z++)for(const s of[-1,1]){const x=s*hw(z),h=(z<-76?4:z<-50?14:z<-14?24:z<62?42:39)-33;const cut=rtpM(z,8)<2;p.box(x,h+1,z,x,h+(cut?1:3),z,SANDSTONE);p(x-s,h+1,z,F(x,1,z));p.box(x-s,h+(cut?0:2),z,x-s,h+(cut?0:2),z,F(x,2,z));if(cut&&rtpM(z,16)<2&&z<62)rcaGun(p,x-s*4,h+1,z,s,0)}
  for(const[z,h]of[[-95,4],[-76,14],[-50,24],[-14,33]])for(let x=-hw(z)+1;x<hw(z);x++){if(Math.abs(x)<4&&z>-95)continue;const c=rtpM(x,8)<2;p.box(x,h-32,z,x,h-32+(c?0:2),z,SANDSTONE);if(c&&rtpM(x,16)<2)rcaGun(p,x,h-32,z+4,0,-1)}
  // 層和層之間的樓梯
  for(const[z,a,b]of[[-76,4,14],[-50,14,24],[-14,24,33]])for(let i=0;i<b-a;i++)p.box(-3,a-33+1,z-(b-a)+i,3,a-33+1+i,z-(b-a)+i,i&1?CALCITE:SANDSTONE);
  // 主廣場四周的拱廊砲室
  for(let z=-10;z<38;z+=8)for(const s of[-1,1]){const e=s*(hw(z)-15);for(let i=0;i<11;i++)for(let c=0;c<5;c++){const t=c===0||c===4?3:c===2?5:4;p.box(e+s*i,1,z+c,e+s*i,t,z+c,AIR)}p(e+s*6,4,z+2,LANTERN);p.box(e+s*10,1,z+1,e+s*10,1,z+3,i3(z)?BARREL:BXWD+9)}
  for(let x=-44;x<=44;x+=8){if(Math.abs(x)<6)continue;for(let c=0;c<5;c++){const t=c===0||c===4?3:c===2?5:4;p.box(x+c-2,1,40,x+c-2,t,52,AIR)}p(x,4,46,LANTERN)}
  // 大門的隧道、角堡的院子、乾壕溝上的橋
  p.box(-2,1,40,2,4,96,AIR);for(let z=42;z<62;z+=6)p(0,5,z,LANTERN);p.box(-3,0,40,3,0,110,CALCITE);for(let z=95;z<=108;z++){p.box(-3,0,z,3,0,z,BXWD+1);p.box(-3,1,z,-3,1,z,SANDSTONE);p.box(3,1,z,3,1,z,SANDSTONE);if(z===99||z===105)p.box(-3,-11,z,3,-1,z,SANDSTONE)}p.box(-5,1,95,-3,8,96,CALCITE);p.box(3,1,95,5,8,96,CALCITE);p.box(-5,7,95,5,9,96,CALCITE);
  // 廣場的坡道上到最高層
  for(let i=0;i<9;i++)p.box(18,1,30+i,24,1+i,30+i,i&1?CALCITE:SANDSTONE);p.box(18,10,38,24,14,40,AIR);p.box(18,9,39,24,9,41,SANDSTONE);
  // 燈塔、水井、小教堂、旗子
  {const X=-24,Z=50;p.box(X-5,10,Z-5,X+5,13,Z+5,BXCO+1);p.box(X-5,14,Z-5,X+5,14,Z+5,BXCO+2);for(let y=14;y<=22;y++)p.disc(X,y,Z,3.4-(y-14)*.08,y===22?BXCO+2:(a,c)=>y>16&&y<19&&(a===0||c===0)?GLASS:BXCO+1,y===22?-1:2.2);p.disc(X,23,Z,2,GLASS,1.2);p(X,23,Z,GLOW);p.disc(X,24,Z,2.2,BXCO+3);p.disc(X,25,Z,1.2,BXCO+3)}p.disc(0,1,12,3,CALCITE,2);p.disc(0,1,12,1.8,WATER);[(i,j)=>i<4&&j>2?BXCO+9:j&1?BXCO:BXCO+4,(i,j)=>i<=2-Math.abs(j-2)?BXCO+9:j&1?BXCO:BXCO+4,(i,j)=>Math.abs((i-4)*.5)===Math.abs(j-2)?BXCO+4:BXCO].forEach((c,k)=>{const x=26+k*12;p.box(x,10,56,x,25,56,BXCO);for(let i=0;i<9;i++)for(let j=0;j<5;j++)p(x+1+i,20+j,56,c(i,j))});
  for(const[x,z,h]of[[0,-94,5],[-hw(-76)+1,-75,15],[hw(-76)-1,-75,15],[-hw(-50)+1,-49,25],[hw(-50)-1,-49,25],[-hw(-14),-13,43],[hw(-14),-13,43],[-hw(94),94,40],[hw(94),94,40]])rcaGar(p,x,h-33,z);
  p.chest(-34,1,20,5,1);p.chest(5,-18,-58,1,1);rcaSg(p,'carib1','morro','EL MORRO 1539',9,112,0,7)},
 wille(p){/* 威廉斯塔德：運河邊的彩色樓房和 167 公尺長的浮橋（16 艘浮船）。樓高是照樓層估的 */
  const C=[BXCO+6,BXCO+8,TERRA+2,BXCO+7,BXCO+5,BXCO+11,BXCO+1,BXCO+9,TERRA,BXCO+6,BXCO+4];
  rcaDu(p,1,-111,-2,6,14,3,BXCO+6,2,'PENHA 1708');for(const s of[-1,1])p.box(-97,14,-2+s*4,-97,15,-2+s*4,BXCO);const W=[[5,4],[4,3],[5,4],[6,4],[4,3],[5,3],[4,4],[6,3],[5,4],[4,3],[5,4]];let z=13;W.forEach(([w,n],i)=>{z+=w;rcaDu(p,1,-109,z,w,11,n,C[(i+1)%11],i%3,['','CAFE','','HOTEL','','JEWELRY','','MUSEUM','','SPICES',''][i]);z+=w+1});
  let y=-16;for(const[w,n,c]of[[5,3,BXCO+8],[6,2,BXCO+5]]){y-=w;rcaDu(p,1,-111,y,w,11,n,c,1);y-=w+1}
  // 阿姆斯特丹堡（靠海那一側，只做臨水的牆和總督府正面）
  p.box(-140,1,-96,-90,7,-94,BXCO+6);p.box(-140,1,-56,-90,7,-54,BXCO+6);p.box(-92,1,-96,-90,7,-54,BXCO+6);p.box(-92,1,-78,-90,4,-73,AIR);p.box(-140,8,-96,-90,8,-94,BXCO);p.box(-140,8,-56,-90,8,-54,BXCO);p.box(-92,8,-96,-90,8,-54,BXCO);rcaDu(p,1,-122,-75,14,8,2,BXCO+6,1,'FORT AMSTERDAM');
  // 對岸歐特羅班達
  let v=-70;for(const[w,n,i]of[[6,2,8],[5,3,3],[6,2,1],[5,2,4],[7,3,0],[5,2,5],[6,3,2]]){v+=w;if(Math.abs(v)>12+w)rcaDu(p,3,112,v,w,9,n,C[i],i%3);v+=w+5}
  // 愛瑪女王浮橋：寬 9.8 公尺
  for(let x=-83;x<=83;x++){p.box(x,0,-4,x,0,4,BXWD+1);p(x,1,-5,FENCE);p(x,1,5,FENCE);p(x,0,-5,BXCO+1);p(x,0,5,BXCO+1)}for(let i=0;i<16;i++){const x=-78+Math.round(i*10.4);for(let k=-9;k<=9;k++){const r=Math.abs(k)>7?0:1;p.box(x-r,-2,k,x+r,-1,k,Math.abs(k)>5?BXCO+3:BXCO+2)}if(i%2===0){for(const s of[-5,5])p.box(x,1,s,x,7,s,BXCO+1);p.box(x,8,-5,x,8,5,BXCO+1);p.box(x,9,-3,x,9,3,BXCO+1);for(let k=-4;k<=4;k+=2)p(x,7,k,LAMP_ON)}}
  // 岸邊的攤位和小船
  for(let i=0;i<5;i++){const z=24+i*20;p.box(-92,1,z-2,-90,1,z+2,DTAB);p.box(-93,4,z-3,-89,4,z+3,BXCO+[4,6,8,7,5][i]);for(const s of[-3,3]){p.box(-93,1,z+s,-93,3,z+s,BXWD+9);p.box(-89,1,z+s,-89,3,z+s,BXWD+9)}}for(const[x,z]of[[-70,40],[-66,80],[60,-40],[66,60]])for(let i=-5;i<=5;i++){const r=i>2?Math.max(0,4-i):1;p.box(x-r,-1,z+i,x+r,0,z+i,BXCO+(x<0?0:9))}
  p.chest(94,1,-9,3,1);p.chest(-94,1,9,1,1);rcaSg(p,'carib1','wille','QUEEN EMMA BRIDGE 167 m',90,12,1,9)},
 piton(p){/* 聖露西亞雙峰海灣。真的大皮通約 770 公尺、小皮通 743 公尺，世界放不下，這裡的兩座山縮成約三分之一，只當遠景 */
  p.box(-1,0,14,1,0,72,BXWD+1);for(let z=30;z<=72;z+=6)for(const s of[-2,2])p.box(s,-6,z,s,1,z,LOG);p.box(-6,0,72,6,0,80,BXWD+1);for(let x=-6;x<=6;x++)p(x,1,80,FENCE);p.box(-4,1,78,-2,1,78,SLAB_P);for(const x of[-5,5])for(const z of[73,79])p.box(x,1,z,x,4,z,BXWD+9);p.box(-6,5,72,6,5,80,BXWD+9);p.box(-4,6,74,4,6,78,BXWD+9);p(0,4,76,LANTERN);p.chest(4,1,74,5,1);
  // 沙灘上的小屋和遮陽傘
  const C=[BXCO+8,BXCO+6,BXCO+11,BXCO+7];[-52,-30,34,58].forEach((x,i)=>{const z=-22;p.box(x-6,0,z-5,x+6,0,z+7,BXWD+1);rtbW(p,x-5,1,z-4,x+5,4,z+4,(c,y,e)=>e===2&&Math.abs(c-x)<1&&y<4?AIR:y>1&&y<4&&rtpM(c-(e&1?z:x),3)===0?GLASS:y===4?BXCO:C[i]);p.box(x-4,1,z-3,x+4,4,z+3,AIR);for(let k=-6;k<=6;k++)p.box(x-6,5+Math.round((6-Math.abs(k))*.6),z+k,x+6,5+Math.round((6-Math.abs(k))*.6),z+k,TERRA+2);p(x,4,z,LANTERN);p(x+3,1,z-2,BED,2);p.box(x-6,1,z+7,x-6,4,z+7,BXCO);p.box(x+6,1,z+7,x+6,4,z+7,BXCO)});
  for(let i=0;i<9;i++){const x=-44+i*11;if(Math.abs(x)<6)continue;p.box(x,1,6,x,3,6,BXWD+9);p.disc(x,4,6,2.3,BXCO+[4,0,6,8][i%4]);p(x,5,6,BXCO);p.box(x-1,1,8,x-1,1,9,SLAB_P)}rcaSg(p,'carib1','piton','THE PITONS',8,2,2,5);
  rcaShip(p,46,0,84,11,3,[[0,20]],BXCO)},
 port(p){/* 海盜港：想像的 1700 年代小港口，照當時的木造碼頭、酒館和帆船的樣子做，不是某個真的地方 */
  const Z=0;p.box(-74,0,-3,-8,0,3,BXWD+1);for(let x=-74;x<=-30;x+=6)for(const s of[-3,3])p.box(x,-6,s,x,1,s,LOG);for(const[s,k]of[[-1,1],[1,0]])p.box(-60,0,s*3,-54,0,s*8,BXWD+1);
  rcaShip(p,-58,1,-15,17,4,[[-9,24],[2,30],[11,22]],BXCO);rcaShip(p,-60,1,15,13,4,[[-4,26],[6,22]],BXCO+3);for(const s of[-1,1])p.box(-58,1,s*8,-56,3,s*12,BXWD+1);p.box(-58,1,-10,-56,1,-8,BXWD+1);p.box(-58,1,8,-56,1,10,BXWD+1);p.box(-58,2,-12,-56,2,-9,BXWD+1);p.box(-58,2,9,-56,2,12,BXWD+1);p.box(-58,3,-12,-56,3,-11,AIR);p.box(-58,3,11,-56,3,12,AIR);
  // 木屋和酒館
  const H=(X,Q,w,d,h,f,nm)=>{const q=rtpR(p,f,X,0,Q);q.box(-w,0,-d,w,0,d,BXWD+1);rtbW(q,-w,1,-d,w,h,d,(a,y,e)=>e===2&&Math.abs(a)<1&&y<4?AIR:y%4===2&&rtpM(a,4)===2&&Math.abs(a)<w?GLASS:y%5===0||Math.abs(a)===(e&1?d:w)?LOG:hash(a,y,e)<.5?BXWD+9:BXWD+8);q.box(-w+1,1,-d+1,w-1,h,d-1,AIR);for(let x=-w-1;x<=w+1;x++){const y=h+1+Math.round((w+1-Math.abs(x))*.8);q.box(x,y,-d-1,x,y,d+1,BXWD+9);if(Math.abs(x)<=w)for(const z of[-d,d])q.box(x,h+1,z,x,y-1,z,BXWD+8)}q(0,h,0,LANTERN);q(-w+1,1,-d+1,BARREL);q(-w+2,1,-d+1,BARREL);q.box(w-1,1,-1,w-1,1,2,DTAB);if(nm){const s=f===3?[X-d-.06,Q+.5]:f===1?[X+d+1.06,Q+.5]:f===2?[X+.5,Q-d-.06]:[X+.5,Q+d+1.06];rcaSw(p,'carib1','port',nm,s[0],h>5?5.4:4.6,s[1],f,Math.min(9,w*2-1),1.1,'#2a1a10','#ffd870')}};
  for(const[x,z]of[[-10,-5],[-10,5],[2,-20],[2,20],[6,-10],[6,10],[29,-14],[29,14],[-34,-4],[-34,4],[-52,-4],[-52,4]]){p.box(x,x<-30?0:1,z,x,3,z,LOG);p(x,4,z,LANTERN)}H(20,0,9,8,9,3,'THE GOLDEN PARROT');H(14,-28,6,6,5,3,'SHIPWRIGHT');H(14,28,6,6,5,3,'RUM & BISCUITS');H(40,-26,6,6,5,3);H(40,26,6,6,5,3,'MAPS');H(52,0,7,7,8,3,'HARBOUR MASTER');p.box(20,1,-4,24,1,-4,DTAB);p.box(20,1,3,24,1,3,DTAB);p(20,1,-2,BXWD+9);p(24,1,1,BXWD+9);
  // 貨物、砲台、藏寶
  for(let i=0;i<26;i++){const x=-6+Math.round(hash(i,1,7)*12),z=Math.round((hash(i,2,7)-.5)*70);if(Math.abs(z)<5)continue;p(x,1,z,i%3?BARREL:BXWD+9);if(i%4===0)p(x,2,z,BARREL)}for(const s of[-1,1]){p.disc(-14,1,s*48,7,(a,c)=>rcaFt(a,1,c));p.disc(-14,2,s*48,7,(a,c)=>rcaFt(a,2,c),5.6);for(const c of[-3,0,3]){p(-20,2,s*48+c,AIR);rcaGun(p,-17,2,s*48+c,-1,0)}p.box(-8,1,s*48-1,-6,1,s*48+1,AIR);p.box(-14,2,s*48,-14,12,s*48,LOG);p.box(-13,9,s*48,-9,11,s*48,BXCO+3)}for(const z of[-14,14])p(4,1,z,CAMPFIRE);p.chest(26,1,5,5,1);p.chest(-20,1,6,1,1);rcaSg(p,'carib1','port','PIRATE HARBOUR',-8,-10,1,7)}};
const i3=z=>(z>>3)&1;
const rcaT3=thmAdd({k:'carib1',real:1,H:304,n:'真實比例・加勒比海',sn:'加勒比航海圖',d:'聖胡安莫羅城堡、威廉斯塔德的彩色河岸和浮橋、聖露西亞雙峰海灣和海盜港。雙峰山縮小當遠景，其他照真正的大小',in:'到加勒比海了，四個方向各有一個地標',R:900,G:RTG,sp:[0,40,0,.03],fr:[4,44],fb:SAND,pad:5,col:rcaCol3,trees:rcaTrees3,
 marks:[{k:'morro',n:'聖胡安莫羅城堡',h:'西北邊的岬角，穿過大草坪走進去',u:RCAM[0],w:RCAM[1],r:80,br:122,g:RTG+33,a:[0,6]},{k:'wille',n:'威廉斯塔德彩色河岸',h:'東邊的運河，走過浮橋看對面',u:RCAW[0],w:RCAW[1],r:98,br:152,a:[93,0]},{k:'piton',n:'雙峰海灣',h:'南邊的沙灘，走到棧橋盡頭看兩座山',u:RCAI[0],w:RCAI[1],r:40,br:100,a:[0,4]},{k:'port',n:'海盜港',h:'西邊海岸的木頭碼頭',u:RCAH[0],w:RCAH[1],r:40,br:96,a:[2,0]}],
 zone(u,w){return w<-60&&u<-150?'聖胡安':u>170&&w<240?'威廉斯塔德':w>330?'聖露西亞':u<-320?'海盜港':'加勒比小島'},loot:rtpLoot,onStamp(n,N){if(n===N)achieve('rcaca')},spawn(){rtpSpawn(rcaT3,'rcaman',5);rtpSpawn(rcaT3,'rcatou',3,(u,w)=>w>200)},
 pic(g){const[R,P]=rcaPic(g);R('#80d0f4',0,0,120,72);P('#3a7a48',[[60,46],[76,8],[84,12],[92,46]]);P('#2f6a40',[[82,46],[100,14],[108,14],[120,34],[120,46]]);R('#2090b8',0,46,120,26);['#f0c838','#50a8d8','#c05838','#58b060','#e88838','#e890b0'].forEach((c,i)=>{R(c,4+i*9,26+(i%3)*3,8,22-(i%3)*3);P(c,[[4+i*9,26+(i%3)*3],[8+i*9,20+(i%3)*3],[12+i*9,26+(i%3)*3]]);R('#ffffff',6+i*9,32,2,3);R('#ffffff',9+i*9,32,2,3)});R('#c8b890',0,48,62,3);R('#5a3a20',70,56,24,5);R('#f8f4e8',76,42,12,13)}});
for(const m of rcaT3.marks){m.build=RCAB3[m.k];m.nf=1}
ACHV.push(['rcama','馬雅探險家','在真實比例的提卡爾與安地瓜到過每一個地標'],['rcapa','兩洋之間','在真實比例的巴拿馬到過每一個地標'],['rcaca','加勒比船長','在真實比例的加勒比海到過每一個地標']);
const RCASAY=['提卡爾的四號神廟高約 65 公尺，站在頂上可以看到其他神廟從樹海裡冒出來。','安地瓜的拱門是 1694 年蓋的，修女從上面走過去，就不用穿過大街。','運河的船閘不用抽水機，靠的是高處湖水自己流下來。','船閘裡的船由岸上的小電車拉著，免得撞到牆。','大藍洞在冰河時期是陸地上的石灰岩洞，後來海水上升才淹掉。','莫羅城堡有六層，從海邊一路疊到懸崖上，敵人的船很難靠近。','威廉斯塔德的浮橋可以整座轉開，讓大船進港。'];
function rcaTalk(mb){swing();mobSound(mb,1);const d=ST.days||0;if(ST.rcad!==d){ST.rcad=d;dirtySave=true;thmGive([BREAD,APPLE][Math.random()*2|0],1);toast('「歡迎！天氣這麼熱，先吃點東西吧。」',true);return true}toast(RCASAY[Math.random()*RCASAY.length|0]);return true}
Object.assign(MOBDEF,{rcaman:{...MOBDEF.rtpman,name:'當地導遊',use:rcaTalk},rcatou:{name:'大嘴鳥',hp:6,w:.45,h:.7,speed:1,body:0x18181c,drops:[],sound:[620,70],use(mb){swing();mobSound(mb,1);toast('大嘴鳥歪著頭看你。牠的嘴很大，其實裡面是空的，很輕');return true},mk:({P2,m,mat,mats,pivot,legs,root})=>{const y=mat(0xf8d838),o=mat(0xf08020),b=mat(0x3070c0);mats.push(y,o,b);for(const s of[-1,1]){const p=pivot(s*.08,.16,0);boxM(.05,.16,.05,b,0,-.08,0,p);legs.push(p)}boxM(.28,.34,.36,m,0,.33,0,root);boxM(.2,.08,.3,m,0,.26,-.28,root);const h=pivot(0,.5,.12);P2.head=h;boxM(.24,.24,.24,m,0,.08,0,h);boxM(.2,.16,.04,y,0,.03,.12,h);boxM(.12,.14,.34,o,0,.08,.28,h);for(const s of[-1,1])boxM(.03,.06,.06,b,s*.12,.12,.04,h)}}});
Object.assign(BCW,{rcaman:'真實比例・中美洲與加勒比海',rcatou:'真實比例・提卡爾叢林、雲霧森林'});TAPFRIEND.add('rcaman');TAPFRIEND.add('rcatou');
/* ---------- 字牌 ---------- */
let rcaFX=null;const rcaTs=()=>[rcaT,rcaT2,rcaT3];
function rcaOff(){if(!rcaFX)return;scene.remove(rcaFX.g);rcaFX.g.traverse(o=>{if(o.geometry)o.geometry.dispose()});rcaFX.mt.dispose();rcaFX.sm.dispose();rcaFX=null}
function rcaFx(dt){const T=thmAt(),on=T&&rcaTs().includes(T)?T:null;if(rcaFX&&rcaFX.T!==on)rcaOff();if(!on)return;if(!rcaFX){rtbOn(on);rcaFX=rtbFX;rtbFX=null;rcaFX.A=rtpAt.M}const X=rcaFX,u=P.p.x-THX,w=P.p.z-on.Z,d=typeof daylight==='number'?daylight:1;X.sm.color.setScalar(.72+.28*d);if(Math.hypot(u-X.pu,w-X.pw)>20){X.pu=u;X.pw=w;rtbNear(X,u,w)}}
{const s=sky;sky=function(dt,a,b){s(dt,a,b);rcaFx(dt)};const c=clearKraken;clearKraken=function(){c();rcaOff()};const f=fvTick;fvTick=function(){const T0=fvT;f();if(fvT&&T0!==fvT&&rcaTs().includes(fvT)){const T=fvT;for(const m of T.all)if(m.fv)fvJ.push([0,()=>fvMark(T,m)])}}}
/* 白天的室內有反射光，不會一片黑；離開這三個世界就還原（做法和 realgermany.js 一樣） */
let rcaAm=false;{const s=sky;sky=function(dt,a,b){s(dt,a,b);const T=thmAt(),on=!!T&&rcaTs().includes(T);if(on)matO.uniforms.amb.value=Math.max(.03+.022*bright,.14+.42*(typeof daylight==='number'?daylight:1));else if(rcaAm)applyBright();rcaAm=on}}
