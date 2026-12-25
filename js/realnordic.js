'use strict';
/* 真實比例：北歐與冰島。1 格 = 1 公尺，地面 G=12。每個地標的「實際尺寸／遊戲尺寸」寫在各自的蓋法前面。
   共用 realgermany.js 的小工具：rdeC 水泥、rdeF 牆面座標、rdeO 八角、rdePl 折線距離、rdeTub 圓塔、rdeCone 圓錐、rdeGab 山牆屋頂、rdeN 起伏 */
const RNGY=12,rndW=BXWD+9,rndL=BXWD+8,rndGl=(a,y,k=0)=>hash(a,y,k+31)<.2?LITW:GLASS;
/* 換一個原點畫東西 */
function rndOff(p,U,W,Y=0){const f=(u,y,w,b,m)=>p(U+u,Y+y,W+w,b,m);f.box=(a,b,c,d,e,g,k)=>p.box(U+a,Y+b,W+c,U+d,Y+e,W+g,k);f.disc=(u,y,w,r,k,ri)=>p.disc(U+u,Y+y,W+w,r,k,ri);f.cone=(u,y,w,r,h,k)=>p.cone(U+u,Y+y,W+w,r,h,k);f.lad=(u,a,b,w,m)=>p.lad(U+u,Y+a,Y+b,W+w,m);f.chest=(u,y,w,g,l)=>p.chest(U+u,Y+y,W+w,g,l);f.room=(a,b,c,d,e,g,k)=>p.room(U+a,Y+b,W+c,U+d,Y+e,W+g,typeof k==='function'?(u,y,w)=>k(u-U,y-Y,w-W):k);return f}
/* ---------- 地形 ---------- 海灣：北岸在 w=60，南岸在 w≈290，東邊通到大海；新港運河往北切進市區 */
const RNDP=[[-425,40,12],[-440,150,12],[-430,285,12],[-360,303,12],[-230,304,12]],RNDQ=[[-150,300,12],[-128,372,12],[-120,440,22],[-70,486,32],[0,500,34]],RNDS=[[-60,-90,12],[-66,-180,12],[-50,-270,13],[-60,-330,14],[-60,-430,14]],RNDM=new Map();
const rndCan=(u,w)=>Math.max(Math.abs(u+300)-13,-181-w,w-70);
function rndSea(u,w){const s=292+(u>-120?N.b.n2(u/40,3)*16*sm(-120,-40,u):0),x=Math.max(61-w,w-s,-404-u+Math.max(0,Math.abs(w-176)-90)*.6);return Math.min(x,rndCan(u,w))}
/* [高度, 種類, 離水多遠]：0 草 1 路 2 岩 3 水 5 雪 */
function rndHt(u,w){const key=(u+1200)*2600+w+1200;let c=RNDM.get(key);if(c)return c;const s=rndSea(u,w);let h=RNGY,t=0;
  if(s<0){h=RNGY-3-Math.min(6,-s/3|0);if(rndCan(u,w)<0&&w<61)h=RNGY-5;t=3}
  else if(w>285){const n=rdeN(u,w),v=rdePl(RNDQ,u,w),d=v[0],bry=u>-300&&u<-150?sm(388,470,w):u>=-150?sm(300,440,w+n*10-(u+150)*.12):sm(330,470,w-(u+300)*.3);
    h=RNGY+bry*(52+n*74)*sm(8,130,d)+sm(296,330,w)*Math.max(0,sm(-60,60,u))*(10+n*14)*sm(6,60,d);
    if(d<60){const q=d<20?1:sm(0,1,1-(d-20)/40);h=h+(v[1]-h)*q}if(d<2.6)t=1;const e=Math.hypot(u-34,w-500);if(e<58)h=h+(34-h)*(e<34?1:sm(0,1,1-(e-34)/24))}
  else if(w<-330){const n=rdeN(u,w),e=Math.hypot((u+60)*.8,w+430);h=RNGY+sm(-330,-380,w)*2+sm(120,240,e)*sm(-360,-470,w)*(14+n*46);t=5}
  if(w<-90&&rdePl(RNDS,u,w)[0]<3)t=1;if(!t&&rdePl(RNDP,u,w)[0]<3.6)t=1;
  h=clamp(Math.round(h),3,132);c=[h,t,s];if(RNDM.size>260000)RNDM.clear();RNDM.set(key,c);return c}

/* ---------- 街屋：一柱一柱算 ----------
   [u0,w0,u1,w1,正面朝向(0 北 1 東 2 南 3 西),樣式,種子]；樣式 0 新港彩色屋、1 斯德哥爾摩老城、2 赫爾辛基新古典、3 奧斯陸彩色大樓 */
const RNDZ=[[-336,-172,-323,57,1,0,1],[-277,-172,-264,57,3,0,2],[-330,-214,-270,-201,2,0,3],[-372,-172,-359,57,3,1,4],[-241,-172,-228,38,1,1,5],
 [-205,-140,-76,-127,2,1,6],[-52,-140,-20,-127,2,1,19],[-205,-172,-90,-159,0,1,7],[0,-140,78,-127,2,1,8],
 [118,-196,131,-112,1,2,9],[268,-196,281,-112,3,2,10],[118,-94,190,-81,0,2,11],[212,-94,281,-81,0,2,12],[84,-196,97,-84,1,2,13],[302,-200,315,-84,3,2,14],
 [330,-120,480,-105,2,3,15],[330,-150,480,-139,0,3,16],[40,-60,53,46,1,1,20],[67,-60,80,46,3,1,21],[100,-60,113,46,1,1,22],[150,-60,163,46,3,3,23],[209,-60,222,46,1,3,24],[234,-60,247,40,3,3,25],[-200,-60,-187,46,3,1,26],[-165,-60,-152,46,1,1,27],[-138,-110,-76,-97,2,1,28],[-50,-110,-20,-97,2,1,29],[-540,-60,-450,-47,2,1,17],[-466,10,-453,120,1,1,18]];
/* 新港的顏色：白 黃 紅 藍 橘 粉 綠 褐 */
const RNDC=[[6,0],[4,0],[8,0],[5,0],[0,1],[9,0],[1,0],[4,0],[6,0],[11,0],[5,0],[8,0]],RNDO=[BXCO+5,TERRA,ROSES,SANDSTONE,BXCO+6,TERRA+2,CALCITE];
function rndHouse(u,w,set){for(const Z of RNDZ){if(u<Z[0]||u>Z[2]||w<Z[1]||w>Z[3])continue;const s=Z[4],st=Z[5],al=s===0||s===2,x=al?u-Z[0]:w-Z[1],L=al?Z[2]-Z[0]+1:Z[3]-Z[1]+1,dp=al?Z[3]-Z[1]:Z[2]-Z[0],z=s===2?Z[3]-w:s===0?w-Z[1]:s===1?Z[2]-u:u-Z[0];
    const nl=Math.max(1,Math.round(L/(st===2?24:st===3?15:8.6))),sz=L/nl,i=Math.min(nl-1,Math.floor(x/sz)),a0=Math.round(i*sz),n=Math.round((i+1)*sz)-a0,o=x-a0,q=hash(i,Z[6],3),q2=hash(i,Z[6],5),G=RNGY,F=z===0||z===dp,E=o===0||o===n-1,md=n>>1;
    set(G,rdeC(1));
    if(st===2){// 新古典：黃底白柱
      const H=16,K=q<.5?BXCO+6:q<.75?SANDSTONE:CALCITE,mid=Math.abs(o-(n-1)/2)<=5;for(let y=1;y<=H;y++){let b=0;if(F){const f=(y-6)%5;b=y===5||y===H?rdeC(0):y<5?(o%3===1&&y>1&&y<4?rndGl(x,y,i):y===1?rdeC(2):K):mid&&z===0&&o%2===0?rdeC(0):o%3===1&&f>0&&f<4?rndGl(x,y,i):f===4&&o%3===1?rdeC(0):K}else if(E)b=K;if(b)set(G+y,b)}
      const e=Math.min(z,dp-z);if(mid&&z<2){const t=Math.round(3-Math.abs(o-(n-1)/2)*.5);for(let y=1;y<=t+1;y++)set(G+H+y,y===t+1?rdeC(0):K)}else{set(G+H+1+Math.min(3,e>>1),COPG);if(e&&e<7)set(G+H+(e>>1),COPG)}return true}
    if(st===3){// 奧斯陸的彩色大樓
      const H=18+(q*5|0)*4,K=[BXCO,BXCO+3,TERRA+3,BXCO+2,BXCO+12,CALCITE,BXCO+4][q2*7|0];for(let y=1;y<=H;y++)if(F)set(G+y,y%4===0||y===H?K:(o+(y>>2)*(q<.5?1:0))%3===0?K:rndGl(x,y,i));else if(E)set(G+y,K);else if(y===H)set(G+y,rdeC(2));return true}
    const nf=st===0?3+(q*2.4|0):4+(q*2|0),h=nf*3+2,C=st===0?RNDC[(i*5+Z[6]*3)%12]:null,K=st===0?BXCO+C[0]:RNDO[(i*3+Z[6])%7],T=C&&C[1]?rdeC(1):rdeC(0);
    const e=Math.min(z,dp-z),rf=h+1+e,dm=st===0&&n>5&&(z===1||z===2||dp-z===1||dp-z===2)&&(n>8?(o===2||o===n-3||o===md):(o===2||o===n-3));
    for(let y=1;y<=h;y++){let b=0;if(F){const f=(y-5)%3;b=y===1?(o===md?rndL:rdeC(2)):y<=3?(o===md?(y===2?rndL:T):o%2===1&&!E?rndGl(x,y,i):K):y===4?T:y===h?T:(o%2===1&&!E&&f!==2)?rndGl(x,y,i):K}else if(E)b=K;else if(y===h)b=rndW;if(b)set(G+y,b)}
    const R=st===0?(q2<.72?BRICK:KWARA):q2<.5?COPG:KWARA;if(E&&!F)for(let y=h+1;y<rf;y++)set(G+y,K);if(E&&(F)){}set(G+rf,R);if(e>0)set(G+rf-1,R);
    if(dm){const a=Math.min(z,dp-z);for(let y=h+2;y<=h+4;y++)set(G+y,y===h+4?R:a===1?(y===h+3?rndGl(x,y,i):T):K)}
    if(o===0&&i>0&&Math.abs(z-(dp>>1))<=1)for(let y=1;y<=2;y++)set(G+rf+y,y===2?rdeC(2):BRICK);return true}return false}
/* 鋪面 */
function rndPave(u,w){const c=rndCan(u,w);if(c<10&&w<=60)return c<1?rdeC(1):c<1.1?SBRICK:hash(u,4,w)<.3?SBRICK:COBBLE;
  if(u>-342&&u<-258&&w<=60&&w>-216)return hash(u,4,w)<.25?SBRICK:COBBLE;
  if(u>=-394&&u<=-206&&w>-260&&w<=60){const a=Math.abs(u+350),b=Math.abs(u+250);if(a<=5||b<=5)return a===0||b===0?(w%6<3?ROADL:ROAD):ROAD;if(w<-216&&w>-228)return w===-222?(u%6<3?ROADL+1:ROAD):ROAD;return rdeC(1)}
  if(w>50&&w<=62&&u<500)return hash(u,4,w)<.2?rdeC(2):rdeC(1);
  if(u>=131&&u<=268&&w>=-205&&w<=-94)return Math.abs(u-200)<2||Math.abs(w+150)<2?rdeC(1):(u+w)%9===0||(u-w)%9===0?rdeC(1):hash(u,4,w)<.3?SBRICK:rdeC(2);
  if(w>=-126&&w<=-112&&u>-206&&u<500||w>-80&&w<-66&&u>-206&&u<500)return w===-119||w===-73?(u%6<3?ROADL+1:ROAD):Math.abs(w+119)<5||Math.abs(w+73)<5?ROAD:rdeC(1);
  if(Math.abs(u+145)<6&&w>-126&&w<60||Math.abs(u-60)<6&&w>-126&&w<60||Math.abs(u-228)<5&&w>-66&&w<60)return ((u%6)+6)%6===3&&Math.abs(w)%6<3?rdeC(1):ROAD;
  if(u>66&&u<330&&w>-210&&w<-60)return rdeC(1);
  if(u>-450&&u<-410&&w>-60&&w<60)return hash(u,4,w)<.3?SBRICK:COBBLE;
  if(w>=291&&w<=309&&u>-300&&u<-140||w>=291&&w<=372&&u>-290&&u<-160)return hash(u,4,w)<.3?SBRICK:COBBLE;return 0}
const RNDK=[STONE,STONE,BXCO+2,STONE,BXCO+1];
function rndCol(u,w,set){const[h,t,s]=rndHt(u,w);set(0,BEDROCK);if(t===3){for(let y=1;y<h;y++)set(y,STONE);set(h,w<70||w>286&&u<-150?STONE:SAND);for(let y=h+1;y<RNGY;y++)set(y,WATER);return}
  if(s<1.6&&(w<=62||u<-150)){for(let y=1;y<=RNGY;y++)set(y,SBRICK);return}
  let sf=GRASS,sub=DIRT;const d=w>285?Math.max(Math.abs(rndHt(u+2,w)[0]-h),Math.abs(rndHt(u,w+2)[0]-h)):0;
  if(t===1)sf=w<-290?(hash(u,9,w)<.3?SNOWB:rdeC(1)):hash(u,9,w)<.4?SBRICK:COBBLE;else if(t===5){sf=SNOWB}else if(w>285&&(d>=4||h>104)){sf=sub=h>96+N.a.n2(u/9,w/9)*12?SNOWB:N.a.n2(u/11,(w+h*2)/7)>.25?BXCO+2:STONE}else if(w<-285)sf=hash(u,2,w)<sm(-285,-335,w)?SNOWB:GRASS;else{const q=rndPave(u,w);if(q)sf=q}
  if(sub!==DIRT)for(let y=1;y<h;y++)set(y,RNDK[(Math.floor(y/3+N.c.n2(u/9,w/9)*3+hash(u,y,w)*.8)%5+5)%5]);else for(let y=1;y<h;y++)set(y,y>h-3?DIRT:STONE);set(h,sf);
  if(w<=60&&w>-216&&h===RNGY&&rndHouse(u,w,set))return;
  if(t===5&&Math.abs(w+470)<1&&u>-130&&u<20)set(h,rdeC(0));
  if(sf===GRASS&&h<100&&w>-300){const q=hash(u,51,w);if(q<.05)set(h+1,TALLGRASS);else if(q<.06)set(h+1,[FLOWER_Y,WFL,FLOWER_Y,WFL+3][hash(u,52,w)*4|0])}}
/* 樹：港邊行道樹、挪威雲杉、拉普蘭的積雪松樹 */
function rndTrees(u,w,put){if(w<=60&&w>-300){const lp=(rndCan(u,w)>=8&&rndCan(u,w)<9&&w<56&&w>-180&&w%22===0)||(w===-112||w===-66)&&u>-200&&u<480&&u%26===0||w===52&&u>-210&&u%24===0&&u<230&&(u<-150||u>30);
    if(lp){for(let y=1;y<=4;y++)put(u,RNGY+y,w,LPOST);put(u,RNGY+5,w,LHEAD+1);return}
    let ok=(u===-343||u===-257)&&w>-170&&w<50&&w%14===0||(w===-112||w===-66)&&u>-200&&u<480&&u%26===13||hash(u,7,w)<.004&&!rndPave(u,w)&&rndSea(u,w)>5;if(!ok||thmNear(rndT,u,w,4)||RNDZ.some(Z=>u>Z[0]-4&&u<Z[2]+4&&w>Z[1]-4&&w<Z[3]+4))return;
    const th=5+(hash(u,3,w)*3|0);for(let y=1;y<=th;y++)put(u,RNGY+y,w,LOG,1);for(let a=-3;a<=3;a++)for(let b=-2;b<=3;b++)for(let c=-3;c<=3;c++)if((a*a+c*c)/9+b*b/9<1.05-hash(u+a,b,w+c)*.25)put(u+a,RNGY+th+b,w+c,LEAVES);return}
  if(w>60&&w<296)return;const q=hash(u,7,w),sn=w<=-300;if(q>(sn?.014:.026)||rndPave(u,w)||rdePl(RNDQ,u,w)[0]<7||rdePl(RNDS,u,w)[0]<8||rdePl(RNDP,u,w)[0]<7)return;if(u>-306&&u<-134&&w<380&&w>285||thmNear(rndT,u,w,3))return;const[h,t,s]=rndHt(u,w);if(t===3||t===1||s<4||h>98)return;if(Math.abs(rndHt(u+2,w)[0]-h)>5||Math.abs(rndHt(u,w+2)[0]-h)>5)return;
  const v=hash(u,3,w),th=8+(v*8|0);for(let y=1;y<=th;y++)put(u,h+y,w,rndL,1);for(let y=3;y<=th+1;y++){const R=y>th?0:Math.max(1,Math.min(3,Math.round((th-y)*.32+((th-y)%2?.9:0))));for(let a=-R;a<=R;a++)for(let c=-R;c<=R;c++)if(Math.abs(a)+Math.abs(c)<R*1.6+.5){put(u+a,h+y,w+c,PINE);if(sn&&(Math.abs(a)+Math.abs(c)>=R||y>th-1)&&hash(u+a,y,w+c)<.75)put(u+a,h+y+1,w+c,SNOWB)}}}
/* 木船：沿 w 方向，船頭朝 +w；M 是桅杆 [位置, 高度] */
function rndBoat(p,U,W,len,b,C,M,dy=0){for(let i=0;i<=len;i++){const t=i/len*2-1,k=t>0?1-Math.pow(t,3.2):1-Math.pow(-t,5)*.5,r=Math.max(.4,b*k),up=dy+(t>.75?2:t>.5||t<-.8?1:0);for(let a=-Math.ceil(r);a<=r;a++)for(let y=-3;y<=up;y++){const q=r-(y<-1?(-1-y)*.8:0);if(Math.abs(a)>q)continue;const e=Math.abs(a)>q-1||y===-3||i===len||i===0;p(U+a,y,W+i,e?(y>=up?rndW:y===-1?rdeC(0):y<-1?rndL:C):y===dy-1||y<dy-1&&false?rndW:AIR)}}
  for(const[m,h]of M){const z=W+Math.round(len*m);p.box(U,dy-2,z,U,dy+h,z,BXWD+1);for(let y=dy+3;y<dy+h-1;y++)p(U,y,z-1,hash(y,z,1)<.3?BXCO+1:WOOL);for(let j=1;j<=Math.min(6,h*.4);j++){p(U,dy+3,z-j,BXWD+1);p(U,dy+h-3-j,z-j,BXWD+1)}for(const s of[-1,1])for(let y=1;y<h*.7;y++){const x=Math.round(b*(1-y/(h*.7)));if(x>0)p(U+s*x,dy+y,z,CHAIN)}p(U,dy+h+1,z,RWOOL)}
  p.box(U-1,dy,W+2,U+1,dy+1,W+4,BXCO);p(U,dy+1,W+4,GLASS);p.box(U-1,dy+2,W+2,U+1,dy+2,W+4,rndW);for(let i=1;i<=4;i++)p(U,dy+1+(i>>1),W+len+i,BXWD+1)}
/* ---------- 新港 ----------
   實際：運河長約 450 公尺（這裡做靠近國王新廣場的 240 公尺）、水道寬約 25 公尺、街屋寬 6～12、三到五層；遊戲：水道寬 27、長 240、街屋同尺寸 */
function rndNyh(p){// 地標中心在運河中央（-300,-60）
  // 中段的新港橋
  for(let x=-24;x<=24;x++){const y=Math.max(0,Math.min(3,Math.round((20-Math.abs(x))/2)));for(let w=4;w<=12;w++){const e=w===4||w===12;p(x,y,w,e?rdeC(1):Math.abs(w-8)<=2?ROAD:SBRICK);if(y>0)for(let q=Math.abs(x)>=13?1:y;q<y;q++)p(x,q,w,SBRICK);if(e){p(x,y+1,w,x%6===0?SBRICK:BXPN+1);if(x%12===0)p(x,y+2,w,LANTERN)}}if(Math.abs(x)<=13&&Math.abs(x)>=11)p.box(x,-6,4,x,y-1,12,SBRICK)}
  // 兩岸的老木船
  const B=[[-9,-108,22,2.6,rdeC(9),[[.42,16]]],[8,-104,26,3,rndW,[[.3,15],[.62,18]]],[-8,-78,24,3,rdeC(4),[[.4,17],[.72,13]]],[9,-70,20,2.6,rdeC(7),[[.45,15]]],[-9,-46,26,3,rdeC(3),[[.3,16],[.65,19]]],[8,-42,22,2.6,rdeC(0),[[.42,16]]],[-9,-14,14,2.4,rdeC(5),[[.45,12]]],[9,18,28,3.2,rndW,[[.28,17],[.62,20]]],[-9,24,24,3,rdeC(9),[[.4,18]]],[-8,56,24,3,rdeC(4),[[.35,15],[.68,17]]],[9,58,22,2.6,rdeC(8),[[.44,16]]],[-9,88,20,2.6,rdeC(6),[[.44,14]]]];for(const b of B)rndBoat(p,...b);
  // 觀光船：平底、玻璃頂
  for(let i=0;i<=20;i++)for(let a=-2;a<=2;a++){p(a,-2,-34+i,rndL);p(a,-1,-34+i,Math.abs(a)===2?rdeC(0):BXWD+1);if(Math.abs(a)===2)p(a,0,-34+i,rdeC(9));else if(i%3===1&&a!==0)p(a,0,-34+i,rndW)}
  // 碼頭邊的露天座位：遮陽傘、木桌、花盆
  for(let w=-104;w<=108;w+=7)for(const s of[-1,1]){if(w>0&&w<17)continue;const x=s*20,k=hash(w,2,s),K=k<.5?BXCO:k<.7?BXCO+4:k<.85?BXCO+9:SANDSTONE;p.box(x,1,w,x,3,w,FENCE);for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++)p(x+a,4,w+c,K);p(x,5,w,K);p(x-1,1,w-1,FENCE);p(x+1,1,w+1,FENCE);if(w%2)p(x+s,1,w+3,FPOT)}
  for(let w=-112;w<=110;w+=5)for(const s of[-1,1])if(w<0||w>16)p(s*14,1,w,w%15===0?LANTERN:BXWA+1);
  // 紀念大錨與國王新廣場
  p.box(-3,0,-138,3,1,-134,SBRICK);p.box(0,2,-136,0,8,-136,BXCO+3);p.box(-2,8,-136,2,8,-136,rndW);for(let a=-4;a<=4;a++)p(a,2+Math.round(a*a*.17),-136,BXCO+3);p(-4,5,-136,BXCO+3);p(4,5,-136,BXCO+3);p(0,9,-136,BXCO+3);
  // 可以進去的兩棟：西岸的水手酒館與東岸安徒生住過的房子（二樓書房）
  const hs=(s,w0,n,C,nf,lib)=>{const a=s*24,b=s*36,u0=Math.min(a,b),u1=Math.max(a,b),h=nf*4;p.box(u0-1,1,w0,u1+1,30,w0+n-1,AIR);for(let y=1;y<=h;y++)for(let u=u0;u<=u1;u++)for(let w=w0;w<w0+n;w++){const o=w-w0,F=u===u0||u===u1,E=w===w0||w===w0+n-1,f=y%4;p(u,y,w,F?(f===0?rdeC(0):o%2===1&&!E&&(f===2||f===3)?rndGl(w,y,s):C):E?C:f===0?rndW:AIR)}
     const e1=n-1;for(let i=0;i<=6;i++)for(let w=w0;w<=w0+e1;w++){p(u0+i,h+1+i,w,BRICK);p(u1-i,h+1+i,w,BRICK);if(w===w0||w===w0+e1)for(let y=h+1;y<h+1+i;y++){p(u0+i,y,w,C);p(u1-i,y,w,C)}}
     p.box(u0,0,w0,u1,0,w0+e1,rndW);const m=w0+(n>>1);p.box(a,1,m,a,2,m,AIR);p(a,3,m,rdeC(0));for(let f=0;f<nf;f++){const y=f*4;p.lad(b-s,y+1,y+4,w0+1,0);for(const w of[w0+2,w0+n-3])p((a+b)/2,y+3,w,LANTERN);p(a+s*2,y+3,m,LANTERN)}p(b-s,h,w0+1,AIR);p(b-s,h,w0+1,rndW);
     p.box(Math.min(b-s*3,b-s*9),1,w0+n-2,Math.max(b-s*3,b-s*9),1,w0+n-2,lib?BOOKSH:rndW);if(!lib){p.box(Math.min(b-s*3,b-s*9),2,w0+n-2,Math.max(b-s*3,b-s*9),3,w0+n-2,BARREL)}for(const w of[w0+2,w0+n-4])p(a+s*4,1,w,DTAB);
     p.box(b-s*2,5,w0+3,b-s*2,7,w0+n-2,BOOKSH);p(a+s*3,5,m,DTAB);p(a+s*4,5,m,BXWD+10,s>0?0:1);p.chest(a+s*6,lib?5:1,w0+1,5,1)};
  hs(1,-36,10,BXCO+4,3,1);hs(-1,-54,11,BXCO+6,3,0)}
/* ---------- 瓦薩號 ----------
   實際：全長 69 公尺（含船首斜桅）、船身約 47.5、寬 11.7、龍骨到主桅頂 52.5、吃水 4.8 公尺、64 門砲；遊戲：全長 69、船身 48、寬 13、龍骨到桅頂 53、吃水 5。
   真正的船收藏在斯德哥爾摩的博物館裡，這裡照復原圖做成 1628 年剛下水的樣子。船尾在西（x=-32），船頭朝東 */
function rndVas(p){const T0=x=>(x+32)/47,hb=(x,y)=>{const t=T0(x);if(t>=1)return y<9?.45:0;let r=t<.5?4.4+1.6*Math.sin(Math.min(1,t/.5)*1.57):6*Math.pow(Math.max(0,1-Math.pow((t-.5)/.5,2.6)),.6);if(y<0)r*=1-Math.pow((-y)/6.2,2)*.75;else if(y>3)r-=(y-3)*(t<.4?.2:.12);return r},fl=x=>{const t=T0(x);return t<.2?11:t<.42?8:t>.76?8:5},top=x=>x<-29?14:fl(x)+1;
  for(let x=-32;x<=16;x++){const H=top(x),t=T0(x),w1=Math.max(0,(-32+3-x)*.0);for(let y=-5;y<=H;y++){const r=hb(x,y);if(r<.35)continue;for(let a=-7;a<=7;a++){const m=Math.abs(a);if(m>r+.25)continue;const e=m>r-.75||x===-32||y===-5||hb(x+1,y)<m-.25;let b=AIR;
      if(e){b=y<=-2?BXWD+8:y===-1||y===2||y===5?rndL:(x&1&&y%3===0)?rndW:rndW;if(y===fl(x)+1)b=x%3===0?GOLDL:rdeC(4);else if(y>=6&&t<.42)b=y%3===0?GOLDL:(x%4===0?BXCO+7:x%4===2?GOLDL:BXCO+4);else if(y>=6&&t>.76)b=y===8?GOLDL:rdeC(4)}
      else if(y===-1||y===2||y===5||y===8&&(t<.42||t>.76)||y===11&&t<.2||y===-4)b=BXWD+1;p(x,y,a,b)}}}
  // 砲門：兩層，錯開；紅色門蓋往上掀，砲口伸出來
  for(const s of[-1,1]){for(let x=-26;x<=11;x+=3){for(const[y,d]of[[0,0],[3,1]]){const X=x+d;if(X>12)continue;const r=Math.round(hb(X,y)-.2);p(X,y,s*r,AIR);p(X,y,s*r,BXCO+3);p(X,y,s*(r+1),BXCO+3);p(X,y+1,s*(r+1),rdeC(4));p(X,y,s*(r-1),BXWD+9);p(X,y+1,s*r,rndW)}}
    // 船尾兩側的瞭望迴廊
    for(let x=-31;x<=-25;x++){const r=Math.round(hb(x,7));for(let y=6;y<=9;y++)p(x,y,s*(r+1),y===6||y===9?GOLDL:x%2?GLASS:rdeC(4));p(x,5,s*(r+1),x%2?GOLDL:COPG);p(x,10,s*(r+1),COPG);p(x,10,s*r,COPG)}p(-28,11,s*4,COPG);p(-28,12,s*4,GOLDL)}
  // 船尾：窗戶、獅子與瓦薩家徽（禾束）
  for(let y=3;y<=16;y++)for(let a=-5;a<=5;a++){const m=Math.abs(a),r=y<=9?5:y<=13?4:16-y+1;if(m>r)continue;let b=m===r?GOLDL:y===6||y===9?GOLDL:(y===7||y===8)&&m%2===1?LITW:(y===4||y===5)?(m%2?GOLDL:rdeC(4)):y>=10&&y<=14?(m<=1?(a===0?GOLDL:BXCO+9):m===3?GOLDL:rdeC(4)):rdeC(4);p(-33,y,a,b)}p(-33,17,0,GOLDL);p.box(-34,14,-1,-34,16,-1,GOLDL);p.box(-34,14,1,-34,16,1,GOLDL);p.box(-34,15,0,-34,15,0,LANTERN);p.box(-34,-4,0,-33,3,0,rndL);
  // 船首：格柵平台、咆哮的獅子
  for(let i=0;i<=7;i++){const y=5+(i>>2);for(let a=-Math.max(0,2-(i>>1));a<=Math.max(0,2-(i>>1));a++){p(17+i,y,a,rndW);p(17+i,y-1,a,Math.abs(a)===Math.max(0,2-(i>>1))?rdeC(4):rndL)}if(i<4)for(const s of[-1,1])p(17+i,y+1,s*Math.max(0,2-(i>>1)),GOLDL);p.box(17+i,1+(i>>1),0,17+i,y-1,0,rndL)}p.box(24,6,0,25,7,0,GOLDL);p(26,7,0,GOLDL);p(25,8,0,GOLDL);p(26,6,0,GOLDL);
  // 桅杆、桅盤、橫桁與船帆：主桅頂在龍骨上方 53 公尺
  const sail=(x,y0,y1,b0,b1,ful)=>{const H=y1-y0;for(let y=y0;y<=y1;y++){const t=(y-y0)/H,r=b0+(b1-b0)*t;for(let a=-Math.ceil(r);a<=r;a++){if(y===y1){p(x,y,a,rndL);continue}if(!ful&&y<y1-1)continue;const bl=Math.round(Math.sin(t*3.1)*2.2*(1-Math.pow(a/(r+1),2)));p(x+1+(ful?bl:0),y,a,WOOL)}}};
  const mast=(x,h,tp)=>{p.box(x,-4,0,x,h,0,rndL);if(h>30)p.box(x,-4,1,x,tp-1,1,rndL);p.disc(x,tp,0,2,rndW);p.disc(x,tp+1,0,2,rdeC(4),1);p(x,tp,1,LADDER,0);p(x,h+1,0,GOLDL);for(let i=1;i<=5;i++)for(let y=0;y<3;y++)p(x+i,h-1-y,0,y===1||i===2?BXCO+6:BXCO+9)};
  mast(-3,47,23);mast(9,41,21);mast(-19,33,19);p.box(-19,19,1,-19,19,1,rndW);
  sail(-3,10,21,9,8.5,1);sail(-3,25,36,7,5,1);sail(-3,38,43,3.6,2.6,1);sail(9,11,19,8,7.6,0);sail(9,23,33,6,4.4,1);sail(9,35,39,3,2.2,1);sail(-19,22,28,4.4,3.4,0);
  for(let i=0;i<=13;i++){const y=12+i;for(let j=0;j<=1;j++)p(-26+i,y,0,rndL);if(i<9&&i>1)for(let q=10;q<y;q++)if(q>12)p(-26+i,q,0,WOOL)}
  for(let i=0;i<=20;i++)p(17+i,7+Math.round(i*.55),0,rndL);rndSail(p);
  // 側支索：從船舷斜拉到桅盤
  for(const[x,tp]of[[-3,23],[9,21],[-19,19]])for(const s of[-1,1])for(let k=-2;k<=1;k++){const y0=fl(x)+2,r=hb(x,y0)+.4;for(let y=y0;y<tp;y++)p(x+k-(k*(y-y0)/(tp-y0)|0),y,s*Math.max(1,Math.round(r*(1-(y-y0)/(tp-y0+1)))),CHAIN)}
  p.lad(-3,6,23,2,0);for(let y=6;y<=22;y++)p(-3,y,1,rndL);p(-3,23,2,LADDER,0);p(-3,24,2,AIR);
  // 船艙：梯子、燈、砲、艦長室
  p.lad(3,0,5,0,0);p.box(3,-1,-1,3,4,-1,rndL);p(3,5,0,LADDER,0);p(3,5,-1,rndW);p.lad(-13,6,8,2,1);p.box(-12,6,2,-12,7,2,rndW);for(let a=-2;a<=2;a++)if(a!==0&&a!==2)p.box(-12,6,a,-12,7,a,rdeC(4));p.box(-12,6,0,-12,7,0,AIR);p.lad(-22,9,11,2,1);for(let a=-3;a<=3;a++)for(let y=9;y<=10;y++)p(-22+1,y,a,a===0?AIR:rdeC(4));p.lad(5,6,8,2,3);for(let a=-4;a<=4;a++)for(let y=6;y<=7;y++)p(4,y,a,Math.abs(a)===1?AIR:a===2?LADDER:rdeC(4));p.lad(4,6,8,2,1);p(5,6,2,rndW);p(5,7,2,rndW);p(5,8,2,rndW);
  for(let x=-24;x<=10;x+=6)for(const y of[1,4])p(x,y,0,x===-18||x===6?LANTERN:LANTERN);for(let x=-29;x<=-14;x+=5){p(x,7,0,LANTERN);p(x,7,3,GLOW)}p.box(-26,6,-1,-23,6,0,DTAB);for(let x=-29;x<=-15;x+=2)for(const s of[-1,1])p(x,7,s*4,x%4===1?GOLDL:rdeC(4));p.chest(-29,6,-2,1,3);p.chest(-20,0,2,1,1);for(let x=6;x<=9;x++){p(x,0,2,BARREL);if(x<9)p(x,0,-2,BARREL)}
  // 棧橋與登船梯：從岸邊走上主甲板
  for(let w=-26;w<=-8;w++)for(let x=-4;x<=6;x++){p(x,0,w,x===-4||x===6?rndL:rndW);if((x===-4||x===6)&&w%5===0){p.box(x,-9,w,x,-1,w,rndL);p(x,1,w,LANTERN)}}for(let i=0;i<=5;i++)for(let x=0;x<=2;x++){p(x,Math.min(5,i),-15+i,rndW);for(let y=1;y<i;y++)p(x,y,-15+i,rndL)}for(let w=-9;w<=-4;w++)for(let x=0;x<=2;x++){p(x,5,w,rndW);p(x,6,w,AIR);p(x,7,w,AIR)}for(let i=0;i<=5;i++)for(let x=0;x<=2;x++)p.box(x,Math.min(5,i)+1,-15+i,x,Math.min(5,i)+3,-15+i,AIR)}
function rndSail(p){for(let i=3;i<=9;i++)for(let a=-3;a<=3;a++)p(26,3+i-1,a,i===9?rndL:WOOL);for(let i=0;i<=5;i++)p(37,18+i,0,rndL);for(let i=1;i<=3;i++)for(let y=0;y<3;y++)p(37+i,21+y,0,y===1||i===2?BXCO+6:BXCO+9)}
/* ---------- 斯德哥爾摩市政廳 ----------
   實際：塔高 106 公尺（含三頂金冠）、藍廳約 1500 平方公尺、高 22 公尺、金廳用了超過 1800 萬片馬賽克；全棟平面查不到官方數字，以約 110×70 估計。
   遊戲：塔 106、藍廳 50×30×22、金廳 44×15、全棟 111×71。湖在南邊，塔在東南角 */
const rndBk=(a,y,q=0)=>hash(a>>1,y,q+71)<.05?TERRA+3:hash(a,y,q)<.08?TERRA+2:BRICK;
function rndSta(p){const wall=(u0,w0,u1,w1,H,op)=>{for(let u=u0;u<=u1;u++)for(let w=w0;w<=w1;w++){const eu=u===u0||u===u1,ew=w===w0||w===w1;if(!eu&&!ew)continue;const s=ew?(w===w0?0:2):(u===u1?1:3),a=ew?u-u0:w-w0,n=ew?u1-u0:w1-w0;for(let y=1;y<=H;y++){let b=op&&op(s,a,y,n,u,w);if(b==null){const e=a<2||a>n-2,o=a%4;b=!e&&o===2&&(y>=2&&y<=4||y>=9&&y<=14&&y!==12||y>=17&&y<=18&&H>18)?rndGl(a,y,s):y===H?TERRA+3:y===7?BXCO+2:rndBk(u+w,y)}p(u,y,w,b)}}};
  const roof=(u0,w0,u1,w1,y)=>{const ax=u1-u0<w1-w0,hf=(ax?u1-u0:w1-w0)/2;for(let u=u0-1;u<=u1+1;u++)for(let w=w0-1;w<=w1+1;w++){const e=Math.min(u-u0+1,u1+1-u,w-w0+1,w1+1-w);p(u,y+Math.round(e*.55),w,COPG);if(e>0)p(u,y+Math.round(e*.55)-1,w,COPG)}};
  p.box(-55,0,-35,55,0,35,rdeC(1));
  // 西翼、北翼（二樓是金廳）、南翼（底層是面湖的拱廊）
  wall(-55,-35,-43,35,20);roof(-55,-35,-43,35,21);wall(-55,-35,55,-15,22);roof(-55,-35,55,-15,23);
  const arc=(s,a,y,n,u,w)=>{if(u>-42&&u<38&&(s===0||s===2)&&y<=7){const o=((u%6)+6)%6,m=Math.abs(o-3);return y<=5&&m<2.5||y===6&&m<1.5||y===7&&m<1?AIR:m>=3||y===1?SBRICK:rndBk(u,y)}return null};wall(-55,21,42,35,18,arc);roof(-55,21,42,35,19);p.box(-42,8,22,41,8,34,rndW);for(let u=-39;u<38;u+=6){p(u,7,28,LANTERN);p(u,0,28,SBRICK)}
  for(let u=-42;u<=40;u++)for(let w=22;w<=34;w++)if((u+w&1))p(u,0,w,SBRICK);
  // 市民中庭
  for(let u=-42;u<=-12;u++)for(let w=-14;w<=20;w++)p(u,0,w,Math.max(Math.abs(u+27),Math.abs(w-3))%6===0?rdeC(2):SBRICK);
  // 藍廳：沒有漆成藍色的紅磚牆、拱廊、大樓梯、高窗
  const X0=-11,X1=41,Z0=-15,Z1=21;for(let u=X0;u<=X1;u++)for(let w=-14;w<=20;w++){const e=u===X0||u===X1||w===-14||w===20;for(let y=0;y<=24;y++){let b=y===0?((u>>1)+(w>>1)&1?rdeC(1):CALCITE):AIR;if(e&&y){const a=u===X0||u===X1?w:u,o=((a%4)+4)%4;b=y>=18&&y<=22&&o!==0?(hash(a,y,1)<.3?LITW:GLASS):y===17||y===23?BXCO+2:rndBk(a,y)}if(y===24)b=e?TERRA+3:(u%6===0||w%6===0)?rndL:rndW;p(u,y,w,b)}}
  roof(X0,-14,X1,20,25);for(let u=X0+1;u<X1;u++)for(const w of[-9,16]){const o=((u%5)+5)%5;for(let y=1;y<=8;y++){if(y<=8&&(o===0||y>=7&&o!==2&&o!==3||y===8))p(u,y,w,o===0&&y<7?rdeC(1):rndBk(u,y))}}
  p.box(X0+1,9,-13,X1-1,9,-9,rdeC(1));p.box(X0+1,9,16,X1-1,9,19,rdeC(1));for(let u=X0+1;u<X1;u++){p(u,10,-9,BXWA+1);p(u,10,16,BXWA+1)}
  // 諾貝爾晚宴的大樓梯：從大廳往西北上到金廳前的迴廊
  for(let i=0;i<=8;i++)for(let w=-6;w<=1;w++){const u=8-i*2;for(const d of[0,1]){p.box(u-d,1,w,u-d,i+1,w,rdeC(1));p(u-d,i+1,w,w===-6||w===1?rdeC(1):CALCITE);if(w===-6||w===1)p(u-d,i+2,w,BXWA+1)}}
  p.box(X0+1,9,-9,X0+4,9,19,rdeC(1));for(let w=2;w<16;w++)p(X0+4,10,w,BXWA+1);p.box(X0+1,10,-9,X0+4,10,1,AIR);p.box(X0+1,1,-8,X0+4,8,-8,rndBk(1,1));p.box(-9,9,-9,-7,9,1,CALCITE);
  // 晚宴長桌：白桌巾、藍黃花飾、燭光
  for(let u=13;u<=37;u+=4)for(let w=-5;w<=12;w++){p(u,1,w,w===-5||w===12?BXCO:BXCO);p(u,2,w,w%4===0?CANDLE+2:w%4===2?(w%8===2?FLOWER_Y:FLOWER_B):AIR)}p.box(-6,1,8,8,1,9,BXCO);for(let u=-5;u<=8;u+=3)p(u,2,8,CANDLE+3);for(let u=-6;u<=36;u+=7)for(let w=-6;w<=14;w+=7){p(u,23,w,CHAIN);p(u,22,w,CHAIN);p(u,21,w,GLOW)}for(let u=-8;u<=38;u+=5){p(u,8,-11,GLOW);p(u,8,18,GLOW);p(u,14,-13,LANTERN);p(u,14,19,LANTERN)}
  p.box(X0,1,-1+4,X0,4,7,AIR);p(X0,4,3,rndBk(1,2));p.box(X0,1,3,X0,3,7,AIR);p.box(12,1,20,15,4,21,AIR);
  // 金廳：金色馬賽克牆與梅拉倫女王
  for(let u=-9;u<=36;u++)for(let w=-33;w<=-16;w++)for(let y=9;y<=21;y++){const e=u===-9||u===36||w===-33||w===-16;let b=AIR;if(y===9)b=(u+w&1)?rdeC(1):SBRICK;else if(y===21)b=u%5===0?rndL:rndW;else if(e){const a=u===-9||u===36?w:u,o=((a%5)+5)%5,h=hash(a,y,u===-9?8:w);b=(w===-33)&&o>=2&&o<=3&&y>=11&&y<=16?rndGl(a,y):y===10?rdeC(4):h<.72?GOLDL:h<.82?BXCO+6:h<.88?BXCO+9:h<.94?rdeC(4):BXCO+7;if(u===-9){const c=w+25,m=Math.abs(c);if(y>=11&&y<=19&&m<=5)b=y===18&&m<=1?SANDSTONE:y===19&&m<=1?GOLDL:y===17&&m<=1?SANDSTONE:y>=11&&y<=16&&m<=1+(16-y)*.5?(y%3===0?BXCO:BXCO+8):m===4&&y<15?BXCO+4:m===5?BXCO+9:GOLDL}}p(u,y,w,b)}
  for(let u=-4;u<=36;u+=8){p(u,20,-25,CHAIN);p(u,19,-25,GLOW);p(u,18,-25,GOLDL)}for(let u=-6;u<=33;u+=6)for(const w of[-32,-17])p(u,13,w,LANTERN);for(const u of[-4,10,24]){p.box(u,10,-16,u+2,13,-15,AIR);p.box(u,10,-14,u+2,13,-14,AIR);p.box(u,9,-16,u+2,9,-13,CALCITE)}
  // 北翼底層的入口拱廊
  p.box(-30,1,-35,-25,5,-15,AIR);p.box(-31,1,-34,-31,5,-15,rndBk(1,1));p.box(-24,1,-34,-24,5,-15,rndBk(1,1));p.box(-31,6,-34,-24,6,-15,rndBk(1,1));p(-27,5,-25,LANTERN);
  // 塔：往上微微收窄的磚塔，頂上是銅綠的燈籠亭和三頂金冠
  const U=48,W=28;for(let y=1;y<=80;y++){const r=7.6-y*.012,R=Math.round(r);for(let a=-R;a<=R;a++)for(let c=-R;c<=R;c++){const m=Math.max(Math.abs(a),Math.abs(c));if(m<R-1&&y%16!==0)continue;if(m<R-1){p(U+a,y,W+c,rndW);continue}const f=Math.abs(a)>=Math.abs(c)?c:a,sl=(f===0||Math.abs(f)===3)&&y%16>3&&y%16<11&&y<72;p(U+a,y,W+c,m===R-1?(sl&&f===0?AIR:rndBk(f,y,2)):y>=73&&y<=77?(f%2?AIR:rndBk(f,y)):y===78||y===72?TERRA+3:sl?(m===R&&hash(f,y,3)<.2?LITW:GLASS):Math.abs(f)===R?rndBk(y,f+9,4):rndBk(f+c*2,y,a>0?1:3))}}
  p.box(U-6,72,W-6,U+6,72,W+6,rdeC(1));p.box(U-6,79,W-6,U+6,79,W+6,rndW);for(let i=0;i<4;i++)p.disc(U,81+i,W,7.4-i*.9,COPG);for(const[a,c]of[[-6,-6],[6,-6],[-6,6],[6,6]]){p.box(U+a,81,W+c,U+a,85,W+c,COPG);p(U+a,86,W+c,GOLDL)}
  for(let y=85;y<=93;y++)for(let k=0;k<8;k++){const t=k*Math.PI/4;p(U+Math.cos(t)*4,y,W+Math.sin(t)*4,y===93?COPG:CU3)}p.disc(U,85,W,4,COPG);p(U,89,W,BELL);p(U,90,W,rndL);p.disc(U,94,W,4.6,COPG);p.disc(U,95,W,3.6,COPG);p.disc(U,96,W,2.6,COPG);p.disc(U,97,W,1.8,COPG);p.box(U,98,W,U,104,W,COPG);
  for(const[a,y,c]of[[-2,101,0],[2,101,0],[0,104,0]]){for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++)if(x||z)p(U+a+x,y,W+c+z,GOLDL);for(let x=-1;x<=1;x++){p(U+a+x,y+1,W+c,x?GOLDL:AIR)}p(U+a,y+2,W+c,GOLDL)}p.box(U-2,100,W,U+2,100,W,COPG);
  p.box(U-7,1,W-1,U-6,4,W+1,AIR);p.box(U-9,1,W-1,U-7,4,W+1,AIR);p(U-9,0,W,SBRICK);for(let y=1;y<=73;y++)for(const a of[3,4])for(const c of[3,4])p(U+a,y,W+c,GLIFT);p.box(U+3,74,W+3,U+4,76,W+4,AIR);for(const y of[4,20,36,52,68])p(U,y,W,LANTERN);p.box(U-1,1,W+6,U+1,3,W+6,rndBk(0,1));p.chest(U-4,73,W-4,5,2);p.box(U-4,1,W-4,U-2,1,W-4,BOOKSH);p(U,77,W,LANTERN);
  // 屋脊上的小塔與聖喬治屠龍
  for(const[u,w,h]of[[-49,-28,34],[-49,28,30],[48,-25,36]]){for(let y=22;y<=h;y++)p.disc(u,y,w,2,y>h-3?COPG:rndBk(y,u),1);p.cone(u,h+1,w,2.6,6,COPG);p(u,h+8,w,GOLDL)}
  // 面湖的庭園：草坪、樹籬、雕像柱與下水的石階
  for(let u=-55;u<=55;u++)for(let w=36;w<=59;w++){if(Math.hypot(u,w)>79)continue;const g=w>38&&w<52&&Math.abs(((u+55)%28)-14)<11;p(u,0,w,w>=56?rdeC(1):g?GRASS:SAND);if(g&&(w===39||w===51)&&u%9)p(u,1,w,LEAVES)}
  p.box(-30,1,57,-30,14,57,rdeC(1));p.box(-31,1,56,-29,2,58,rdeC(2));p.box(-30,15,57,-30,17,57,GOLDL);p(-31,17,57,GOLDL);p(-29,16,57,GOLDL);for(const u of[-14,14]){p.box(u-1,1,55,u+1,2,57,rdeC(1));p.box(u,3,56,u,5,56,COPG);p(u-1,4,56,COPG);p(u,6,56,COPG)}p.disc(0,1,45,3.4,(a,c)=>Math.hypot(a,c)>2.5?rdeC(1):WATER);p.box(0,1,45,0,3,45,COPG);
  p.chest(38,1,-12,5,1);p.chest(33,10,-31,5,2)}
/* ---------- 赫爾辛基大教堂 ----------
   實際：高 62 公尺（穹頂頂端海拔超過 80）、等臂十字平面、廣場前的花崗岩大階梯寬約 60 公尺、屋頂十二使徒鋅像；平面邊長以約 58 公尺估計。遊戲：高 62、平面 59×59、階梯寬 61 */
function rndHel(p){rndSen(rndOff(p,0,110));const B=9,W=BXCO,L=CALCITE,D=CU3;
  // 台地與大階梯
  for(let u=-38;u<=38;u++)for(let w=-36;w<=36;w++){const e=Math.max(Math.abs(u)-37,Math.abs(w)-35)>=0;for(let y=e?0:B-1;y<=B;y++)p(u,y,w,y===B?(e?rdeC(1):(u+w)%5===0?rdeC(1):rdeC(2)):y%3===0?rdeC(2):SBRICK)}
  for(let u=-30;u<=30;u++)for(let i=0;i<=17;i++){const h=B-(i/2)-.5,y=Math.floor(h);for(let q=0;q<=y;q++)p(u,q,37+i,rdeC(1));if(h%1)p(u,y+1,37+i,SLAB_S);p(u,B,36,rdeC(1));p(u,B+1,36,AIR)}for(const s of[-1,1])for(let i=0;i<=18;i++)for(let q=0;q<=B;q++)for(const d of[31,32,33])p(s*d,q,36+i,q===B?rdeC(1):SBRICK);
  for(let u=-37;u<=37;u++)for(const w of[-36,36])if(Math.abs(u)>30)p(u,B+1,w,BXWA+1);
  const y0=B+1,H=B+16;
  // 等臂十字：臂寬 22、長 29；四角方塊
  const inn=(a,c)=>Math.abs(a)<=10&&Math.abs(c)<=24||Math.abs(c)<=10&&Math.abs(a)<=24||Math.max(Math.abs(a),Math.abs(c))<=17;
  for(let a=-24;a<=24;a++)for(let c=-24;c<=24;c++){if(!inn(a,c))continue;const e=!inn(a+1,c)||!inn(a-1,c)||!inn(a,c+1)||!inn(a,c-1)||!inn(a+1,c+1)||!inn(a-1,c-1)||!inn(a+1,c-1)||!inn(a-1,c+1),f=(!inn(a+1,c)||!inn(a-1,c))?c:a,o=((f%4)+4)%4;p(a,B,c,(a+c&1)?rdeC(1):W);for(let y=y0;y<=H;y++)p(a,y,c,y===H?(e?L:W):e?(y===H-1||y===H-2?L:o===2&&y>=y0+3&&y<=y0+9&&Math.abs(f)<23?rndGl(f,y,4):(o===0||y===y0)?L:W):AIR);
    if(e){p(a,H+1,c,L)}else p(a,H+1,c,COPG)}
  // 四面柱廊：六根科林斯柱與三角楣
  for(let s=0;s<4;s++){const F=rdeF(p,0,0,s);for(let a=-11;a<=11;a++){for(let d=25;d<=30;d++){F(a,B,d,rdeC(1));F(a,H-2,d,Math.abs(a)===11||d===30?L:W);F(a,H-1,d,Math.abs(a)===11||d===30?W:W);F(a,H,d,L)}F(a,B,31,rdeC(1))}
    for(let i=0;i<6;i++){const a=-10+i*4;for(let y=y0;y<H-2;y++){F(a,y,29,y>=H-4?L:W);if(y===y0||y>=H-4)for(const[q,z]of[[-1,29],[1,29],[0,28],[0,30]])F(a+q,y,z,L)}}
    for(let t=0;t<=5;t++)for(let a=-11+t*2;a<=11-t*2;a++)for(let d=14;d<=30;d++){const ed=a<=-10+t*2||a>=10-t*2;if(d===30||ed||d===14)F(a,H+1+t,d,d===30?(ed?L:t<3&&Math.abs(a)<2?GOLDL:W):COPG)}
    for(let a=-2;a<=2;a++)for(let y=y0;y<=y0+6;y++)F(a,y,24,Math.abs(a)===2||y===y0+6?L:AIR);
    // 屋頂使徒像：山牆頂點和兩端
    for(const[a,t]of[[-10,2],[0,7],[10,2]]){F(a,H+t,30,rdeC(1));for(let y=1;y<=3;y++)F(a,H+t+y,30,rdeC(2));F(a+(a?0:1),H+t+2,30,rdeC(2))}}
  // 四座小圓頂
  for(const a of[-13,13])for(const c of[-13,13]){for(let y=H+1;y<=H+9;y++)p.disc(a,y,c,3.6,(i,j)=>{const t=Math.round((Math.atan2(j,i)/Math.PI+1)*8);return y===H+1||y>=H+8?L:t%2&&y>H+2&&y<H+7?GLASS:W},2.4);for(let i=0;i<=4;i++)p.disc(a,H+10+i,c,Math.sqrt(Math.max(0,17-i*i)),D,Math.sqrt(Math.max(0,17-(i+1)**2))-1.2);p.box(a,H+15,c,a,H+18,c,GOLDL);p(a-1,H+17,c,GOLDL);p(a+1,H+17,c,GOLDL)}
  // 中央鼓座與綠色大圓頂，點綴金星
  for(let a=-10;a<=10;a++)for(let c=-10;c<=10;c++){if(Math.max(Math.abs(a),Math.abs(c))===10)for(let y=H+1;y<=H+4;y++)p(a,y,c,y===H+4?L:W)}for(let a=-8;a<=8;a++)for(let c=-8;c<=8;c++)if(Math.hypot(a,c)<=8.3)for(let y=H;y<=H+1;y++)p(a,y,c,AIR);p.disc(0,H+4,0,13,(a,c)=>Math.max(Math.abs(a),Math.abs(c))<=10?L:AIR,7.5);
  for(let y=H+5;y<=H+18;y++)p.disc(0,y,0,9.6,(i,j)=>{const t=Math.floor((Math.atan2(j,i)/Math.PI+1)*12),d=Math.hypot(i,j);return y<=H+6||y>=H+17?L:t%2===0?(d>8.8?L:W):y>=H+8&&y<=H+14?(d>8.8?AIR:rndGl(t,y,6)):W},7.6);p.disc(0,H+19,0,10.2,L,7.6);
  for(let i=0;i<=10;i++){const r=Math.sqrt(Math.max(0,100-i*i))*.98;p.disc(0,H+20+i,0,r,(a,c)=>{const t=Math.round((Math.atan2(c,a)/Math.PI+1)*12);return i%3===1&&t%3===0&&Math.hypot(a,c)>r-1.1?GOLDL:D},Math.sqrt(Math.max(0,100-(i+1)**2))*.98-1.4)}
  for(let y=H+30;y<=H+36;y++)p.disc(0,y,0,2.3,(a,c)=>y===H+30||y===H+36?L:a===0||c===0?GLASS:W,1);for(let i=0;i<=2;i++)p.disc(0,H+37+i,0,2.4-i*.9,D);p.box(0,H+40,0,0,H+41,0,GOLDL);p.box(0,H+42,0,0,H+46,0,GOLDL);p.box(-1,H+44,0,1,H+44,0,GOLDL);
  // 室內：樸素的白牆、長椅、祭壇畫、管風琴、水晶燈
  for(let c=-6;c<=22;c+=2)for(const q of[-1,1])for(let a=3;a<=8;a++)if(Math.hypot(a,c)<30)p(q*a,y0,c,BXWD+1);for(const q of[-1,1])for(let k=10;k<=20;k+=2)p.box(q*k,y0,-7,q*k,y0,7,BXWD+1);for(const q of[-1,1])for(let k=10;k<=20;k++)p(q*k,y0,0,AIR);
  p.box(-7,y0,-23,7,y0,-17,rdeC(1));p.box(-3,y0+1,-20,3,y0+1,-19,L);p.box(-3,y0+1,-23,3,y0+8,-23,GOLDL);p.box(-2,y0+2,-22,2,y0+7,-22,BXCO+9);p.box(-1,y0+3,-22,1,y0+5,-22,SANDSTONE);p(0,y0+6,-22,BXCO+4);for(const a of[-2,2])p(a,y0+2,-20,CANDLE+3);p.box(-7,y0+7,21,7,y0+7,23,W);for(let a=-6;a<=6;a++)for(let y=0;y<4-(Math.abs(a)%3);y++)p(a,y0+8+y,23,a%2?GOLDL:rdeC(1));p.box(-6,y0,-12,-6,y0+3,-12,W);p.disc(-6,y0+3,-12,1,GOLDL);
  p.box(0,H-4,0,0,H+19,0,CHAIN);p.disc(0,H-5,0,2.6,(a,c)=>(a+c&1)?GLOW:GOLDL,1.4);p(0,H-5,0,GOLDL);for(const[a,c]of[[0,16],[0,-14],[16,0],[-16,0],[13,13],[-13,13],[13,-13],[-13,-13]]){p(a,H-1,c,CHAIN);p(a,H-2,c,CHAIN);p(a,H-3,c,GLOW)}for(let k=0;k<8;k++){const t=(k+.5)*Math.PI/4;p(Math.cos(t)*7,H+6,Math.sin(t)*7,LANTERN)}
  for(const s of[0,1,3])for(const a of[-9,9])rdeF(p,0,0,s)(a,y0+5,23,LANTERN);p.chest(14,y0,-14,0,2);p.chest(-14,y0,-14,1,1);
  // 台地兩端的鐘樓與小禮拜堂
  for(const s of[-1,1]){p.room(s*33-3,y0,-29,s*33+3,y0+7,-23,(u,y,w)=>y===y0+7?L:y>y0+1&&y<y0+6&&(u===s*33||w===-26)?GLASS:W);p.box(s*33-4,y0+8,-30,s*33+4,y0+8,-22,D);p.cone(s*33,y0+9,-26,3,3,D)}}
/* 議會廣場：亞歷山大二世像 */
function rndSen(p){p.box(-4,1,-4,4,1,4,rdeC(2));p.box(-3,2,-3,3,3,3,BXCO+4);p.box(-1,4,-1,1,8,1,BXCO+4);p.box(-1,9,-1,1,9,1,rdeC(1));p.box(0,10,0,0,13,0,COPG);p(0,14,0,COPG);p(1,12,0,COPG);p(-1,12,0,COPG);p(1,11,1,COPG);for(const[a,c]of[[3,0],[-3,0],[0,3],[0,-3]]){p.box(a,4,c,a,6,c,COPG);p(a,7,c,COPG)}}
/* ---------- 奧斯陸歌劇院 ----------
   實際：長 242（含廣場）、寬 110、舞台塔頂約 35 公尺、門廳玻璃高 15、主廳約 1370 席；遊戲：長 242、寬 108、塔頂 35、玻璃 13、主廳為馬蹄形三層。
   屋頂是從水面升起的白色大理石斜坡，可以一路走到最上面 */
function rndOpH(x,z){if(x<-115||x>126||z>55||z<-52)return null;if(z<-26)return x>=-60&&x<=112?14:null;const s=Math.min(16,(51-z)*.215);if(x<-48)return Math.floor(Math.min(s,(x+115)*.55));if(x>48)return Math.floor(Math.min(s,(126-x)*.55));if(z>18)return Math.floor(Math.min(2,(52-z)*.12));return 16+Math.floor((18-z)/15)}
function rndOpe(p){const M=(x,z)=>{const j=(x+z*2)%11===0||(x*2-z)%17===0;return j?rdeC(1):hash(x>>1,3,z>>1)<.3?CALCITE:BXCO},al=(a,y)=>(a+y*3)%7===0?rdeC(1):hash(a>>2,y>>1,5)<.35?rdeC(1):IRONBLK;
  for(let x=-115;x<=126;x++)for(let z=-52;z<=55;z++){const h=rndOpH(x,z);if(h==null)continue;const nb=[[1,0],[-1,0],[0,1],[0,-1]];let lo=h-1,ed=0;for(const[a,b]of nb){const q=rndOpH(x+a,z+b);if(q==null){lo=-9;ed=1}else if(q<lo){lo=q;ed=1}}
    const back=z<-26;if(back){for(let y=0;y<=h;y++){const a=z===-27||z===-52?x:z,win=y%5>=2&&y%5<=3&&a%3!==0;p(x,y,z,y===h?(ed?rdeC(1):M(x,z)):y===0?rdeC(1):lo<h-1?(win?(hash(a,y,1)<.3?LITW:GLASS):al(a,y)):AIR)}continue}
    for(let y=Math.max(-9,Math.min(lo+1,h-1));y<=h;y++)p(x,y,z,y===h||y===h-1?M(x,z):ed&&y>2&&Math.abs(x)<52&&Math.abs(x)>46&&z>18&&(z%4!==0)?GLASS:M(x+y,z));if(z>0&&h<4)for(let y=-9;y<h;y++)p(x,y,z,rdeC(1))}
  // 裡面：門廳地板、斜撐的白柱、面海的大玻璃
  for(let x=-47;x<=47;x++)for(let z=-26;z<=18;z++)for(let y=0;y<=15;y++){const gl=z===18;p(x,y,z,y<2?rdeC(1):y===2?((x+z)%6===0?rdeC(1):CALCITE):gl?(y===15?BXCO:x%6===0||y===9?rdeC(1):GLASS):Math.abs(x)===47?BXCO:z===-26?rndW:y===15?BXCO:AIR)}
  p.box(-4,3,18,-1,5,18,AIR);p.box(1,3,18,4,5,18,AIR);for(let x=-42;x<=42;x+=12)for(let y=3;y<=15;y++){const l=Math.round((y-3)*.35)*(x<0?1:-1);p(x+l,y,13,BXCO);p(x+l+1,y,13,BXCO)}
  for(let x=-44;x<=44;x+=6)for(const z of[6,14])p(x,14,z,GLOW);
  // 橡木波浪牆與馬蹄形主廳
  const C=-12;for(let a=-19;a<=19;a++)for(let c=-13;c<=20;c++){const d=Math.hypot(a,c),t=Math.atan2(c,a),R=16.3+Math.sin(t*9)*1.1,z=C+c;if(z<-25||z>16)continue;for(let y=3;y<=15;y++){if(d<=R&&d>13.2){const st=Math.round(t*26);const f=y===8||y===12;if(d>R-1.1)p(a,y,z,st&1?rndW:BXWD+17);else p(a,y,z,f||y===15?rndW:AIR)}else if(d<=13.2&&d>12)p(a,y,z,Math.round(t*18)&1?BXWD+17:rndW)}}
  for(let a=-12;a<=12;a++)for(let c=-13;c<=12;c++){const d=Math.hypot(a,c),z=C+c;if(d>12||z<-25)continue;const fl=3+Math.max(0,Math.floor((c+4)/6));for(let y=2;y<=15;y++){const ring=(y===8||y===12)&&d>9.4,rail=(y===9||y===13)&&d>9.4&&d<=10.4;p(a,y,z,y<=fl-1?rndW:ring?rndW:rail?BXWD+17:y===fl&&c>-9&&c%2===0&&Math.abs(a)>1&&d<9?BXCO+4:y===15?rndL:AIR)}for(const y of[9,13])if(d>10.4&&d<=11.4&&Math.abs(a)%2===1&&c>-6)p(a,y,z,BXCO+4)}
  for(let k=0;k<20;k++){const t=k*Math.PI/10,x=Math.cos(t)*12.4,z=C+Math.sin(t)*12.4;if(z>-23)for(const y of[5,10,14])p(x,y,z,GLOW)}p.disc(0,14,C,4,(a,c)=>Math.hypot(a,c)>2.6?GLOW:BXPN,-1);for(let k=0;k<9;k++){const t=k*Math.PI/8;for(const y of[7,11])p(Math.cos(t)*11,y,C+Math.sin(t)*11,LANTERN)}
  // 舞台塔：鋁板外牆，頂高 35
  for(let x=-24;x<=24;x++)for(let z=-51;z<=-27;z++){const e=Math.abs(x)===24||z===-51||z===-27;for(let y=0;y<=35;y++)p(x,y,z,y===35?rdeC(1):e?al(Math.abs(x)===24?z:x,y):y<=2?rndW:AIR);if(e)p(x,36,z,rdeC(1))}p.box(-9,3,-27,9,11,-25,AIR);for(let y=3;y<=11;y++)for(const x of[-9,-8,8,9])p(x,y,-26,BXCO+4);p.box(-9,12,-26,9,12,-26,GOLDL);for(let x=-20;x<=20;x+=5){p(x,14,-34,GLOW);p(x,14,-44,GLOW)}for(let x=-20;x<=20;x++)for(let y=3;y<=16;y++)p(x,y,-49,y<6?BXCO+9:y<10?BXCO+8:hash(x,y,1)<.05?GLOW:BXCO+9);p.box(-3,3,-40,3,3,-36,BXWD+17);p(0,4,-38,JUKEBOX);
  // 主廳的三個入口、光柱（門廳到兩層樓座再到屋頂）
  for(const[a,b]of[[0,1],[-1,0],[1,0]]){for(let d=11;d<=19;d++)for(let y=0;y<3;y++)for(let q=-1;q<=1;q++){const x=a?a*d:q,z=a?C+q+4:C+d,f=3+Math.max(0,Math.floor(((z-C)+4)/6)),Y=d<=12?Math.max(3,f):3;if(d>12||!0){p(x,Y+y,z,AIR);if(Y>3)p(x,Y-1,z,rndW)}}}for(let i=0;i<2;i++)for(let q=-1;q<=1;q++){p(q,3+i-0,C+14-i,i?rndW:rndW);p(q,3,C+13,rndW);p(q,4,C+13,AIR)}
  for(const s of[-1,1]){p.box(s*22-1,3,1,s*22+1,16,1,rndW);for(let y=3;y<=17;y++)for(const q of[0,1])p(s*22+q,y,2,GLIFT);for(const y of[8,12]){for(let x=14;x<=23;x++)for(let z=3;z<=5;z++)p(s*x,y,z,rndW);for(let x=13;x<=17;x++)for(let z=1;z<=5;z++)for(let h=1;h<=2;h++)if(Math.hypot(x,z-C)>13.3)p(s*x,y+h,z,AIR);for(let x=14;x<=23;x++){p(s*x,y+1,6,BXPN);for(let h=1;h<=2;h++)for(let z=3;z<=5;z++)p(s*x,y+h,z,AIR)}for(let d=10;d<=13;d++)for(let h=1;h<=2;h++)for(let q=0;q<=1;q++)p(s*d,y+h,C+2+q,AIR);p(s*19,y-1,4,GLOW)}p.box(s*22,17,1,s*22+1,17,1,BXCO);p.box(s*22,18,1,s*22+1,20,3,AIR)}
  p.box(-40,3,2,-30,3,2,BXWD+17);for(let x=-39;x<=-31;x+=2)p(x,3,5,DTAB);p.box(30,3,1,40,4,1,BOOKSH);p.chest(36,3,4,2,1);p.chest(-20,3,-45,5,2);
  // 屋頂欄杆、塔邊的長椅；海上的玻璃雕塑「她躺下了」（實物 17×16×12 公尺）
  for(let x=-22;x<=22;x+=11)p.box(x-1,20,-20,x+1,20,-20,rdeC(1));for(let i=0;i<70;i++){const a=hash(i,1,1)*6.28,r=hash(i,2,1)*7,h=2+hash(i,3,1)*10*(1-r/9);const x=Math.cos(a)*r-20,z=74+Math.sin(a)*r;for(let y=-2;y<h;y++)p(x+y*.35,y,z-y*.2,y>h-2?SNOWB:hash(i,y,4)<.4?PICE:GLASS)}}
/* ---------- 布呂根碼頭木屋 ----------
   實際：現存 62 棟，臨水山牆屋面寬約 8、高約 14 公尺，長條木屋往後延伸；遊戲：10 棟臨水山牆屋，寬 8、脊高 15、深 56，中間 5 條木板巷。單棟尺寸查不到官方數字，照照片比例估計 */
const RNDYC=[4,6,4,0,5,12,6,4,0,4];
function rndBry(p){const Z0=-23;for(let x=-52;x<=52;x++)for(let z=-26;z<=36;z++)p(x,0,z,z<Z0?SBRICK:hash(x,2,z)<.4?SBRICK:COBBLE);
  for(let i=0;i<10;i++){const X=-47+(i>>1)*19+(i&1)*8,C=RNDYC[i],op=i===2||i===7;for(let sg=0;sg<4;sg++){const z0=Z0+sg*14,z1=z0+13,H=sg===0?9:9-(hash(i,sg,2)<.4?3:0),K=sg===0?(C===5?TERRA:C===6?BXCO+6:rdeC(C)):hash(i,sg,1)<.5?rndW:hash(i,sg,3)<.4?rdeC(4):BXWD+25;
      for(let x=0;x<8;x++)for(let z=z0;z<=z1;z++){const ex=x===0||x===7,ez=z===z0||z===z1;for(let y=1;y<=H;y++){let b=AIR;if(ex||ez){b=K;const f=y%3;if(ez&&z===Z0){if(y<=3)b=x===3||x===4?(y<3?rndL:BXCO):x===0||x===7?K:y===1?K:rndGl(i*8+x,y,2);else if((x===1||x===2||x===5||x===6)&&f!==0)b=rndGl(i*8+x,y);else if((x===0||x===7)&&i%3===0)b=BXCO;else if(f===0)b=C===0?rdeC(1):K}else if(ex&&f===2&&z%4===1)b=rndGl(z,y,i);else if(ex&&z%7===0)b=rndL}else if(y%3===0)b=rndW;p(X+x,y,z,b)}p(X+x,0,z,rndW);
        const m=Math.abs(x-3.5),t=H+1+Math.round((3.5-m)*1.45);for(let y=H+1;y<=t;y++){const g=ez;p(X+x,y,z,y>=t-1?(hash(x,z,i)<.12?BXCO+12:BRICK):g?(sg===0&&z===Z0?(m<1&&y<=H+3?(y===H+1?rndL:rndL):K):K):AIR)}}
      if(sg===0){for(const z of[Z0-1]){for(let x=-0;x<8;x++){const m=Math.abs(x-3.5),t=H+1+Math.round((3.5-m)*1.45);p(X+x,t,z,BXCO);p(X+x,t-1,z,m>.6?K:rndL)}p(X+3,H+4,Z0-2,rndL);p(X+4,H+4,Z0-2,rndL);p(X+3,H+4,Z0-1,rndL);p(X+4,H+4,Z0-1,rndL);p(X+3,H+3,Z0-2,CHAIN);p(X+3,H+2,Z0-2,CHAIN)}for(let x=1;x<7;x++)if(x!==3&&x!==4)p(X+x,4,Z0-1,K)}}
    if(op){// 漢薩商人的辦公室：可以進去，三層樓
      const z1=Z0+13;p.box(X+3,1,Z0,X+4,2,Z0,AIR);p.box(X+1,1,Z0+1,X+6,2,z1-1,AIR);for(const f of[0,3,6]){for(const z of[Z0+3,Z0+7,Z0+11])p(X+4,f+2,z,LANTERN)}p.box(X+2,12,Z0+4,X+5,12,Z0+4,AIR);p.lad(X+1,1,9,z1-1,2);p.box(X+1,1,Z0+4,X+1,1,Z0+6,BARREL);p(X+1,2,Z0+5,BARREL);p.box(X+6,1,Z0+5,X+6,2,Z0+9,BOOKSH);p(X+5,1,Z0+3,DTAB);p.box(X+6,4,Z0+3,X+6,4,Z0+6,rndW);p(X+6,5,Z0+4,CANDLE+1);p.box(X+1,4,Z0+2,X+1,5,Z0+5,BOOKSH);p(X+6,7,Z0+3,BED);p(X+6,7,Z0+6,BED);p.chest(X+5,i===2?4:7,z1-2,4,1);p.box(X+7,1,Z0+9,X+7,2,Z0+10,AIR)}
    // 正面木雕：獨角獸與鹿
    if(i===4||i===6){const c=i===4?BXCO:BXWD+17,s=1;p.box(X+3,6,Z0-1,X+5,6,Z0-1,c);p(X+3,5,Z0-1,c);p(X+5,5,Z0-1,c);p(X+2,7,Z0-1,c);p(X+1,8,Z0-1,i===4?GOLDL:c)}}
  // 木板巷：出挑的走廊、橫樑、吊著的燈、斜樓梯
  for(let k=0;k<5;k++){const X=-31+k*19;if(k===4)continue;for(let z=Z0;z<=33;z++){for(let d=0;d<3;d++)p(X+d,0,z,(z+d)%5?rndW:rndL);if(z>-9){p(X,4,z,rndW);p(X,5,z,z%2?FENCE:FENCE);if(z%5===0){p.box(X,1,z,X,3,z,rndL);p.box(X,5,z,X,7,z,rndL)}if(z%10<8)p(X,8,z,rndW)}if(z%9===0){p.box(X,7,z,X+2,7,z,rndL);p(X+1,6,z,LANTERN)}}for(let i=0;i<4;i++){p(X,1+i,-13+i,rndW);p.box(X,1,-13+i,X,i,-13+i,rndL);p.box(X,2+i,-13+i,X,4+i,-13+i,AIR)}p.box(X,5,-9,X,6,-9,AIR);p.box(X+2,1,-4,X+2,1,-2,BARREL)}
  // 後院：石造倉庫（廚房）、曬魚架；碼頭上的木桶與小艇
  for(const x of[-40,-8,24]){p.room(x,1,27,x+9,5,35,(u,y,w)=>y>2&&y<5&&u%4===1&&w===27?GLASS:hash(u,y,w)<.4?COBBLE:STONE);}
  for(let x=-44;x<=44;x+=11){p.box(x,1,-26,x,2,-26,rndL);if(x%2)p(x+3,1,-25,BARREL);p(x+4,1,-25,BXWD+9)}for(let x=12;x<=20;x+=4)p.box(x,1,-26,x,4,-26,rndL);p.box(12,4,-26,20,4,-26,rndL);for(let x=13;x<20;x++)p(x,3,-26,x&1?BXWD+1:SANDSTONE);
  rndBoat(rndOff(p,-20,-36),0,-20,24,3.2,rndW,[[.42,20]]);rndBoat(rndOff(p,26,-36),0,-18,20,2.8,rdeC(0),[[.45,15]])}
/* ---------- 博爾貢木板教堂 ----------
   實際：中殿室內 7.35×6.10、聖壇 3.4×3.4、半圓後殿深 1.88 公尺、地板到屋脊約 11 公尺、約 1180～1200 年；遊戲：中殿室內 7×7、聖壇 3×3、屋脊 12、連小尖塔 19 */
function rndBor(p){const D=rndL,S=(a,b,c)=>hash(a,b,c)<.12?BASALT:BXCO+3,W=rndW;
  p.disc(0,0,0,30,(a,c)=>Math.abs(c)<2&&a<-6?SBRICK:GRASS);for(let k=0;k<170;k++){const t=k/170*6.283,x=Math.cos(t)*28,z=Math.sin(t)*28;if(x<0&&Math.abs(z)<3)continue;p(x,1,z,hash(k,1,1)<.5?COBBLE:MOSSY);if(hash(k,2,1)<.4)p(x,2,z,COBBLE)}p.box(-28,1,-3,-28,4,-3,D);p.box(-28,1,3,-28,4,3,D);p.box(-28,5,-4,-28,5,4,D);p.box(-28,6,-2,-28,6,2,D);
  p.box(-7,0,-6,13,0,6,SBRICK);
  // 外圍的迴廊：半高木牆加小拱窗，斜屋頂靠在中殿牆上
  const cr=(x0,x1,z,y0,n,f)=>{for(let i=0;i<=n;i++)for(let x=x0-0+i;x<=x1-i;x++)for(let c=-z+i;c<=z-i;c++)if(x===x0+i||x===x1-i||Math.abs(c)===z-i)f(x,y0+Math.round(i*1.25),c)};
  for(let x=-6;x<=12;x++)for(let c=-6;c<=6;c++){const e=x===-6||x===12||Math.abs(c)===6;p(x,0,c,W);if(!e)continue;if(x>8&&Math.abs(c)>4)continue;const a=Math.abs(c)===6?x:c;for(let y=1;y<=4;y++)p(x,y,c,y===3?(a&1?AIR:D):y===4?D:W)}
  for(const s of[-1,1])for(let k=0;k<4;k++){p.box(9+k,1,s*(6-k),9+k,4,s*(6-k),W);p(9+k,3,s*(6-k),AIR);p(9+k,4,s*(6-k),D)}
  cr(-7,13,7,5,2,(x,y,c)=>{if(x>9&&Math.abs(c)>16-x+0)return;p(x,y,c,S(x,y,c));p(x,y-1,c,S(x,y,c+1))});
  // 中殿：立柱、直板牆，兩層陡屋頂
  for(let x=-4;x<=4;x++)for(let c=-4;c<=4;c++){const e=Math.abs(x)===4||Math.abs(c)===4,k=Math.abs(x)===4&&Math.abs(c)===4;for(let y=1;y<=7;y++)p(x,y,c,e?(k?D:W):AIR)}
  for(let i=0;i<=2;i++)for(let x=-5+i;x<=5-i;x++)for(let c=-5+i;c<=5-i;c++)if(Math.abs(x)===5-i||Math.abs(c)===5-i)for(const q of[0,1])p(x,7+i+q,c,S(x,i,c));
  for(let x=-3;x<=3;x++)for(let c=-3;c<=3;c++){const e=Math.abs(x)===3||Math.abs(c)===3;for(let y=9;y<=10;y++)p(x,y,c,e?(y===10&&(x+c)%2===0?GLASS:W):AIR)}
  for(let i=0;i<=4;i++)for(let x=-4;x<=4;x++)for(const s of[-1,1]){const c=s*(4-i);p(x,10+i,c,S(x,i,c));if(i<4)p(x,11+i,c,S(x,i,s));if(Math.abs(x)===4)for(let y=11;y<10+i;y++)p(x,y,c,W)}
  // 屋脊上的三層小尖塔、龍頭與十字架
  for(let t=0;t<3;t++){const r=t<2?1:0;for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++){p(a,15+t*2,c,W);if(t<2)p(a,16+t*2,c,S(a,t,c))}if(t<1)for(const[a,c]of[[2,0],[-2,0],[0,2],[0,-2]])p(a,15,c,S(a,1,c))}p.box(0,19,0,0,21,0,D);p(0,22,0,GOLDL);
  for(const s of[-1,1]){p(s*4,15,0,D);p(s*5,15,0,D);p(s*6,16,0,D);p(s*7,17,0,D);p(s*7,16,0,BXCO+4);p(s*5,16,0,D)}
  // 聖壇與後殿，後殿上面有圓形小塔
  for(let x=5;x<=8;x++)for(let c=-2;c<=2;c++)for(let y=1;y<=7;y++)p(x,y,c,Math.abs(c)===2||x===8?((x+c)&1?W:D):AIR);for(let i=0;i<=3;i++)for(let x=5;x<=9;x++)for(const s of[-1,1]){p(x,8+i,s*(3-i),S(x,i,s));if(x===8&&i<3)for(let y=8;y<8+i;y++)p(x,y,s*(3-i),W)}p(10,12,0,D);p(9,11,0,D);p(11,13,0,D);
  for(let y=1;y<=6;y++)p.disc(9,y,0,2,(a,c)=>a<0?AIR:Math.hypot(a,c)>1.2?((a+c)&1?W:D):AIR);p.box(8,1,-1,8,4,1,AIR);for(let i=0;i<=2;i++)p.disc(10,7+i,0,2.6-i,(a,c)=>a<-1?AIR:S(a,i,c));p.box(10,10,0,10,10,0,W);
  p.box(4,1,-1,5,5,1,AIR);p.box(4,5,-1,4,5,1,D);
  // 西門與南門：門廊的小山牆
  p.box(-6,1,-1,-6,3,0,AIR);p.box(-4,1,-1,-4,3,0,AIR);for(let i=0;i<=3;i++)for(const s of[-1,1])for(const x of[-7,-8])p(x,5+i,s*(3-i)+(s<0?0:-1),S(x,i,s));p.box(-7,4,-2,-7,5,1,W);p(-8,9,0,D);p(-8,10,0,D);p(-8,9,-1,D);p.box(-5,1,-5,-5,3,5,AIR);p.box(5,1,-5,8,3,-3,AIR);p.box(5,1,3,8,3,5,AIR);
  for(let x=-5;x<=4;x++)for(const c of[-5,5])p.box(x,1,c,x,3,c,AIR);
  // 室內：高柱、聖安德魯十字、祭壇、燭光
  for(const x of[-2,2])for(const c of[-2,2]){p.box(x,1,c,x,10,c,D);p(x,1,c,D)}for(const c of[-2,2]){p.box(-1,6,c,1,6,c,D);p(0,7,c,D)}p.box(-2,6,-1,-2,6,1,D);p.box(7,1,-1,7,1,1,rdeC(4));p(7,2,0,GOLDL);p(7,2,-1,CANDLE+1);p(7,2,1,CANDLE+1);p(0,9,0,LANTERN);p(6,6,0,LANTERN);for(const[a,c]of[[-5,-4],[-5,4],[3,-5],[3,5]])p(a,3,c,LANTERN);p(-3,5,0,GLOW);p(3,5,-3,GLOW);p(-3,5,3,LANTERN);p.chest(3,1,-3,3===3?5:5,2);for(const c of[-3,3])p(0,1,c,BXWD+1);
  // 獨立的鐘樓、墓碑、草皮農舍
  for(let y=1;y<=8;y++){const r=Math.round(3.4-y*.12);for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++)if(Math.max(Math.abs(a),Math.abs(c))===r)p(-14+a,y,-15+c,y>5&&y<8&&(a+c)&1?AIR:(a+c)&1?W:D)}for(let i=0;i<=4;i++)for(let a=-4+i;a<=4-i;a++)for(let c=-4+i;c<=4-i;c++)if(Math.max(Math.abs(a),Math.abs(c))===4-i)p(-14+a,9+i,-15+c,S(a,i,c));p(-14,14,-15,D);p(-14,6,-15,BELL);p(-14,7,-15,D);
  for(let i=0;i<14;i++){const t=.6+i*.36,x=Math.round(Math.cos(t)*(17+i%3*3)),z=Math.round(Math.sin(t)*(17+i%2*4));if(Math.hypot(x+14,z+15)<7)continue;p(x,1,z,SBRICK);p(x,2,z,i%3?SBRICK:rdeC(2))}}
/* ---------- 聖誕老人村 ----------
   實際：在北極圈線（北緯約 66.5 度）上，由辦公室、郵局、商店等木屋組成；沒有公開的完整尺寸，照照片估計。遊戲：辦公室 25×17、尖塔 24 公尺 */
function rndCab(p,u0,w0,u1,w1,h,s,sl=1.3){for(let u=u0;u<=u1;u++)for(let w=w0;w<=w1;w++){const eu=u===u0||u===u1,ew=w===w0||w===w1,a=ew?u-u0:w-w0;p(u,0,w,rndW);for(let y=1;y<=h;y++)p(u,y,w,eu&&ew?rndL:eu||ew?(a%5===2&&y>1&&y<4?LITW:y&1?rndW:rndL):AIR)}const ax=s===0||s===2?1:0;rdeGab(p,u0-(ax?0:1),w0-(ax?1:0),u1+(ax?0:1),w1+(ax?1:0),h+1,sl,SNOWB,ax,rndW);
  const cu=(u0+u1)>>1,cw=(w0+w1)>>1;if(s===2)p.box(cu,1,w1,cu+1,3,w1,AIR);if(s===0)p.box(cu,1,w0,cu+1,3,w0,AIR);if(s===1)p.box(u1,1,cw,u1,3,cw+1,AIR);if(s===3)p.box(u0,1,cw,u0,3,cw+1,AIR);
  for(let u=u0+3;u<u1;u+=6)for(let w=w0+3;w<w1;w+=5){p(u,h,w,CHAIN);p(u,h-1,w,GLOW)}return[cu,cw]}
function rndSan(p){p.disc(0,0,0,58,(a,c)=>Math.hypot(a,c-8)<22||Math.abs(a)<4&&c>0||Math.abs(c-8)<3&&Math.abs(a)<42?(hash(a,3,c)<.35?SNOWB:rdeC(1)):SNOWB);
  // 辦公室：高高的尖頂
  rndCab(p,-12,-34,12,-18,7,2,1.1);for(let y=8;y<=18;y++)for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++)if(Math.max(Math.abs(a),Math.abs(c))===3)p(a,y,-20+c,y===15&&c===3?(Math.abs(a)<2?BXCO:rndW):Math.abs(a)===3&&Math.abs(c)===3?rndL:y===14&&c===3&&Math.abs(a)<2||y===16&&c===3&&Math.abs(a)<2?BXCO:y===11&&Math.abs(a)===1?LITW:rndW);p(0,15,-17,rdeC(3));for(let i=0;i<=8;i++){const r=Math.round(4*(1-i/8.5));for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++)if(Math.max(Math.abs(a),Math.abs(c))>=r-1)p(a,19+i,-20+c,i%3===2?rdeC(4):SNOWB)}p(0,28,-20,GOLDL);
  // 室內：紅地毯、大扶手椅、壁爐、禮物山、巨大的地球自轉擺輪
  p.box(-1,0,-31,2,0,-18,rdeC(4));p.box(-1,1,-32,2,1,-31,rdeC(4));p.box(-1,2,-33,2,4,-33,rdeC(4));p(-2,1,-32,GOLDL);p(3,1,-32,GOLDL);p(-2,2,-33,GOLDL);p(3,2,-33,GOLDL);p.box(-10,1,-33,-6,4,-33,BRICK);p.box(-9,1,-33,-7,2,-33,CAMPFIRE);p.box(-10,5,-33,-6,5,-33,rdeC(1));for(let i=0;i<16;i++){const x=5+(hash(i,1,1)*6|0),z=-32+(hash(i,2,1)*4|0);p(x,1,z,GIFTB);if(i%3===0)p(x,2,z,i%2?BXCO+4:BXCO+7)}p.box(-11,1,-27,-11,4,-21,BOOKSH);p.box(8,1,-24,11,1,-24,rndW);for(let k=0;k<20;k++){const t=k*.314;p(9+0*k,4+Math.round(Math.sin(t)*2),-21+Math.round(Math.cos(t)*2),GOLDL)}p.chest(11,1,-20,3===3?0:0,2);
  // 郵局、禮品店、烤鮭魚的帳篷屋、玻璃小屋
  let c=rndCab(p,24,-10,38,2,6,3);p.box(36,1,-8,36,4,0,BOOKSH);p.box(28,1,-7,28,1,-2,rndW);for(let i=0;i<8;i++)p(30+(i%4),1,-8+(i>>2),i%2?BXCO:BXCO+4);p.chest(33,1,0,4,1);p.box(22,1,-7,22,2,-7,rdeC(4));p(22,3,-7,GOLDL);
  rndCab(p,-40,-10,-25,4,6,1);for(let w=-8;w<=2;w+=3){p.box(-38,1,w,-34,1,w,rndW);for(let x=-38;x<=-34;x++)p(x,2,w,[GIFTB,BXCO+4,BXCO+7,BXCO+9,WOOL][(x+w+60)%5])}
  for(const[x,z]of[[-36,24],[34,26]]){for(let y=1;y<=9;y++){const r=5*(1-(y-1)/9.5);p.disc(x,y,z,r,(a,c)=>c>2&&Math.abs(a)<2&&y<4?AIR:y&1?rndW:SNOWB,r-1.3)}p(x,1,z,CAMPFIRE);p(x+2,1,z-2,BXWD+1);p(x-2,1,z-2,BXWD+1);p(x,10,z,rndL)}
  for(let k=0;k<4;k++){const x=-27+k*18,z=44-(Math.abs(k-1.5)>1?6:0);for(let i=0;i<=4;i++)p.disc(x,1+i,z,Math.sqrt(16-i*i*.95),(a,c)=>c<-2&&Math.abs(a)<1&&i<2?AIR:i<1?SNOWB:GLASS,Math.sqrt(Math.max(0,16-(i+1)**2*.95))-1);p(x+1,1,z+1,BED);p(x-1,1,z+1,LANTERN)}
  // 廣場的大聖誕樹、雪人、馴鹿雪橇
  p.box(0,1,8,0,15,8,rndL);for(let y=3;y<=16;y++){const r=Math.max(0,(17-y)*.36+((y&1)?.7:0));p.disc(0,y,8,r,(a,c)=>Math.hypot(a,c)>r-.9&&hash(a,y,c)<.28?[GLOW,BXCO+4,GOLDL,BXCO+9][hash(c,y,a)*4|0]:hash(a,y,c+5)<.25?SNOWB:PINE)}p(0,17,8,GLOW);p(0,18,8,GOLDL);for(let k=0;k<9;k++)p(Math.cos(k*.7)*6,1,8+Math.sin(k*.7)*6,k%3?GIFTB:BXCO+4);
  for(const[x,z,h]of[[-14,14,3],[15,16,2.4],[-10,-12,2]]){for(let i=0;i<3;i++){const r=h*(1-i*.28);for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)for(let q=-3;q<=3;q++)if(Math.hypot(a,b,q)<=r)p(x+a,Math.round(r+b+i*h*1.25),z+q,SNOWB)}const y=Math.round(h*3.3);p(x,y,z+Math.round(h*.5),BXCO+5);p.disc(x,y+2,z,1.4,BXCO+3);p.box(x,y+3,z,x,y+4,z,BXCO+3)}
  p.box(12,1,28,17,1,30,rdeC(4));p.box(12,2,28,12,3,30,rdeC(4));p.box(13,2,29,14,3,29,GIFTB);p(18,2,29,GOLDL);p.box(11,0,27,18,0,27,GOLDL);p.box(11,0,31,18,0,31,GOLDL);
  // 北極圈：一排燈柱與白線
  for(let x=-40;x<=40;x+=8){p.box(x,1,-40,x,4,-40,BXCO);p(x,5,-40,LANTERN)}for(const s of[-1,1]){p.box(s*6,1,-40,s*6,6,-40,rdeC(9));}p.box(-6,7,-40,6,8,-40,rdeC(9));for(let x=-4;x<=4;x+=2)p(x,8,-40,GLOW);
  for(let x=-24;x<=24;x+=8)for(const z of[2,18]){if(Math.abs(x)<4)continue;p.box(x,1,z,x,4,z,LPOST);p(x,5,z,LHEAD+1)}
  for(let x=40;x<=52;x++)for(const z of[-24,-10])p(x,1,z,FENCE);for(let z=-24;z<=-10;z++){p(40,1,z,z>-19&&z<-15?AIR:FENCE);p(52,1,z,FENCE)}p.box(46,1,-22,50,1,-22,RNDHAY)}
const RNDHAY=BXWD+1;
/* ==================== 第二個世界：冰島 ==================== */
const RNDIM=new Map(),RNDIP=[[0,-128,12],[0,-10,12],[-20,60,12],[60,140,12],[92,230,12],[110,330,12],[120,362,12]],RNDIQ=[[-20,60,12],[-120,120,12],[-200,196,12],[-236,200,12]],RNDIR=[[0,-40,12],[110,-70,12],[190,-90,12]],RNDIS=[[0,-40,12],[-120,-60,12],[-200,-60,12]];
const rndiEl=(u,w)=>Math.hypot((u-235)/60,(w-130)/46)+N.b.n2(u/16,w/16)*.3-.15,rndiSh=(u,w)=>w-405-Math.sin(u/37)*7;
/* 塞里雅蘭瀑布的懸崖線：u 小於這條線就是高地 */
const rndiCl=w=>-285+Math.sin(w/19)*7+Math.sin(w/7.3+2)*3+Math.max(0,Math.abs(w-180)-90)*-.5-Math.exp(-Math.pow((w-180)/17,2))*8;
/* [高度, 種類]：0 苔原 1 路 2 岩壁 3 海 4 黑沙 5 藍湖 6 雪 */
function rndiHt(u,w){const key=(u+1200)*2600+w+1200;let c=RNDIM.get(key);if(c)return c;let h=RNGY,t=0;const n=rdeN(u,w),sh=rndiSh(u,w);
  h=RNGY+Math.max(0,N.a.n2(u/9,w/9)*.6+n*.7-.55)*7*sm(18,60,Math.min(Math.hypot(u,(w+130)*.6),Math.hypot(u-235,w+110),Math.hypot(u+230,w+75),Math.hypot(u+235,w-180)*.9,Math.hypot(u-150,(w-385)*.8)));
  const pl=rndiCl(w)-u;if(pl>-1&&w>20)h=Math.max(h,RNGY+62*sm(-1,pl>0?1:2,pl)*sm(20,100,w)*(1-sm(300,380,w)*.6)+sm(20,200,pl)*n*26);
  h=Math.max(h,RNGY+sm(-300,-520,w)*(30+n*66));if(w>-300)h=Math.max(h,RNGY+sm(340,520,u)*(20+n*70)*(1-sm(240,380,w)));
  // 雷尼斯山的尾端：黑沙灘旁的懸崖
  {const d=Math.hypot(u-178,(w-292)*.85)+n*14,q=Math.min(74-Math.max(0,d-16)*1.05+n*16,w>346?70-(w-346)*8:99);if(q>0)h=Math.max(h,RNGY+q)}
  if(sh>0){h=RNGY-2-Math.min(8,sh/5);t=3}else if(sh>-30&&h<RNGY+20){h=RNGY+(h-RNGY)*sm(0,-30,sh);t=4}
  if(t<3){const e=rndiEl(u,w);if(e<1.4){h=e<1?RNGY-1:RNGY+(h-RNGY)*sm(1,1.4,e);if(e<1)t=5}for(const L of[RNDIP,RNDIQ,RNDIR,RNDIS]){const d=rdePl(L,u,w)[0];if(d<12){h=RNGY+(h-RNGY)*sm(3.5,12,d);if(d<3.4)t=1}}}
  h=clamp(Math.round(h),3,106);if(h>78)t=6;c=[h,t];if(RNDIM.size>260000)RNDIM.clear();RNDIM.set(key,c);return c}
/* 雷克雅維克的鐵皮屋：[u0,w0,u1,w1,朝向,種子] */
const RNDIZ=[[-19,-126,-8,-14,1,1],[8,-126,19,-14,3,2],[-48,-126,-37,-14,3,3],[37,-126,48,-14,1,4],[-84,-126,-73,-24,1,5],[73,-126,84,-24,3,6]],RNDIC=[0,4,9,6,8,7,1,5,0,12],RNDIK=[BXCO+4,KWARA,BXCO+9,COPG,BXCO+3,BXCO+4,BXCO+2];
function rndiHouse(u,w,set){for(const Z of RNDIZ){if(u<Z[0]||u>Z[2]||w<Z[1]||w>Z[3])continue;const x=w-Z[1],z=Z[4]===1?Z[2]-u:u-Z[0],i=Math.floor(x/11),o=x%11,G=RNGY,q=hash(i,Z[5],3),q2=hash(i,Z[5],5);if(o===10||x>=Math.floor((Z[3]-Z[1]+1)/11)*11){set(G,o===10?SBRICK:GRASS);return true}set(G,rdeC(1));const fl=2+(q*1.7|0),h=fl*3,K=BXCO+RNDIC[(i*3+Z[5]*2)%10],R=RNDIK[(i*2+Z[5])%7],E=o===0||o===9,F=z===0||z===11,m=Math.abs(o-4.5),t=h+1+Math.round(4.5-m);
    for(let y=1;y<t;y++){let b=0;if(F||E&&y<=h){const f=y%3;b=y===1?rdeC(1):E&&F?BXCO:F&&y<=2&&o===4?rndL:F&&(o===2||o===4||o===5||o===7)&&f===2&&y<=h?rndGl(x,y,Z[5]):F&&y===h+2&&(o===4||o===5)?GLASS:!F&&z%3===1&&f===2?rndGl(z,y,i):f===0&&F?BXCO:K}if(b)set(G+y,b)}set(G+t,R);if(t>h+2)set(G+t-1,F?K:R);return true}return false}
function rndiCol(u,w,set){const[h,t]=rndiHt(u,w);set(0,BEDROCK);const BK=()=>hash(u,3,w)<.3?BASALT:BXCO+3;
  if(t===3){for(let y=1;y<=h;y++)set(y,BK());for(let y=h+1;y<RNGY;y++)set(y,WATER);return}
  if(t===5){for(let y=1;y<h;y++)set(y,BASALT);const e=rndiEl(u,w);set(h,e>.97?SNOWB:BXCO+8);set(h+1,WATER);return}
  let sf=GRASS;const city=Math.abs(u)<96&&w>-250&&w<-6,q=N.a.n2(u/13,w/13);
  const cl=Math.max(Math.abs(rndiHt(u+1,w)[0]-h),Math.abs(rndiHt(u,w+1)[0]-h),Math.abs(rndiHt(u-1,w)[0]-h)),rk=cl>=4&&h>RNGY+8;
  if(t===6)sf=SNOWB;else if(t===4)sf=BK();else if(city){const a=Math.abs(u);sf=w>-126&&w<-10?(a<=7?(a<=3?(w>-60&&w<-12?[BXCO+4,BXCO+5,BXCO+6,BXCO+7,BXCO+9,BXCO+10,BXCO+4][u+3]:SBRICK):rdeC(1)):a>=20&&a<=36||a>=49&&a<=72?(a===28||a===60?(((w%6)+6)%6<3?ROADL:ROAD):Math.abs(a-28)<4||Math.abs(a-60)<4?ROAD:rdeC(1)):GRASS):Math.hypot(u,w+150)<46&&w>-200?(hash(u,3,w)<.2?SBRICK:rdeC(1)):GRASS}
  else if(t===1)sf=hash(u,9,w)<.12?BXCO+2:ROAD;else if(rk)sf=q>.2?BASALT:STONE;else if(q>.32)sf=MOSS;else if(q<-.28||rndiEl(u,w)<1.6)sf=hash(u,3,w)<.35?MOSS:BASALT;
  for(let y=1;y<h;y++)set(y,rk||h-y>3||h>RNGY+5&&cl>=3?(y<RNGY-2?STONE:Math.floor(y/3+N.c.n2(u/45,w/45)*1.6+hash(u>>1,2,w>>1)*.5)%3===0?BASALT:hash(u,y,w)<.12?MOSS:STONE):DIRT);set(h,sf);
  // 瀑布：上游的小河、六十公尺的水簾、後面掏空的岩洞和小路
  const z=w-180,L=rndiCl(w),d=u-L;if(Math.abs(z)<46&&d<26&&d>-260){const arch=26-Math.abs(z)*.55,in0=-13+Math.abs(z)*.32;if(d<=0&&d>in0&&Math.abs(z)<34){const fl=RNGY+4-Math.max(0,Math.abs(z)-22)*.35|0;for(let y=Math.max(RNGY,fl)+1;y<RNGY+arch-(d-in0<3?(3-(d-in0))*4:0);y++)set(y,AIR);set(Math.max(RNGY,fl),hash(u,4,w)<.4?MOSS:COBBLE)}
    const rv=Math.abs(z-Math.sin(u/30)*6*sm(6,60,-d));if(d<=0&&rv<3.2){set(h,WATER);set(h-1,WATER);set(h-2,STONE)}
    const P=Math.hypot(d-10,z*.62);if(d>1&&P<12){const y0=RNGY-2-(P<8?2:0);for(let y=y0;y<=h;y++)set(y,AIR);set(y0,BASALT);for(let y=y0+1;y<RNGY;y++)set(y,WATER)}else if(d>0&&d<=1){set(RNGY,COBBLE)}
    if(d>0&&d<3.2&&Math.abs(z)<3.4+hash(1,3,w)*1.2)for(let y=RNGY;y<=RNGY+61;y++)if(Math.abs(z)<2.6||hash(w,y>>1,3)<.7)set(y,WATER)}
  // 從瀑布流出去的小溪
  if(u>-262&&u<-150&&w>120){const c=180-(u+262)*.32+Math.sin(u/14)*4;if(Math.abs(w-c)<2.4&&h<=RNGY+2&&t!==1){for(let y=RNGY-1;y<=h;y++)set(y,AIR);set(RNGY-2,BASALT);set(RNGY-1,WATER)}}
  if(w<-10&&h===RNGY&&rndiHouse(u,w,set))return;
  if((sf===GRASS||sf===MOSS)&&h<70){const q=hash(u,51,w);if(q<.05)set(h+1,TALLGRASS);else if(q<.066&&!city)set(h+1,q<.058?FLOWER_B:WFL)}}
/* 冰島的樹很少：城裡幾棵、田野上低矮的樺樹；路燈 */
function rndiTrees(u,w,put){const a=Math.abs(u);if(w>-126&&w<-10&&a===6&&((w%18)+18)%18===4){for(let y=1;y<=4;y++)put(u,RNGY+y,w,LPOST);put(u,RNGY+5,w,LHEAD+1);return}
  if(hash(u,7,w)>.0011||thmNear(rndiT,u,w,4)||rndiEl(u,w)<1.4||rndiSh(u,w)>-50||a<90&&w>-130&&w<-6)return;const[h,t]=rndiHt(u,w);if(t||h>RNGY+16)return;for(const L of[RNDIP,RNDIQ,RNDIR,RNDIS])if(rdePl(L,u,w)[0]<6)return;for(let y=1;y<=4;y++)put(u,h+y,w,BXWD,1);for(let x=-2;x<=2;x++)for(let b=-1;b<=2;b++)for(let c=-2;c<=2;c++)if(x*x+b*b+c*c<6-hash(u+x,b,w+c)*3)put(u+x,h+4+b,w+c,LEAVES)}
/* ---------- 哈爾格林姆教堂 ----------
   實際：高 74.5 公尺、室內約 1676 平方公尺、管風琴高 15 公尺（25 噸）；中殿長寬查不到官方數字，照平面圖比例估計。遊戲：高 74、全長 78、兩翼展開 65、管風琴 15。正面朝南 */
function rndiHal(p){const C=(a,y)=>hash(a,y>>3,2)<.12?BXCO:BXCO+1,W=BXCO;
  const hh=a=>{a=Math.abs(a);if(a<=1)return 69;if(a<=3)return 65;if(a<=5)return 59;if(a<=8)return 53-(a-6)*2;return Math.round(5+36*Math.pow(Math.max(0,(33-a)/24),2.1))};
  // 像玄武岩柱一樣往兩側降下去的正面
  for(let a=-32;a<=32;a++){const m=Math.abs(a),k=m>>1,h=hh(k*2),z1=14-(m>8?Math.floor((m-8)*.16):0)+(k&1?0:1),dp=m<=8?17:4;for(let z=z1-dp;z<=z1;z++){const e=m>8||z===z1||z===z1-dp||m===8||m===7&&h!==hh(8);for(let y=0;y<=h;y++){if(!e&&y>0&&y<h-1){const nx=hh(((m+1)>>1)*2);if(y<=nx)p(a,y,z,y%14===0&&y<56?rdeC(1):AIR);else p(a,y,z,C(a,y));continue}const sl=z===z1&&m<=5&&m%2===1&&(y>=14&&y<=22||y>=26&&y<=38||y>=44&&y<=52)&&y<h-3;p(a,y,z,y>=h-1?W:sl?(m===1||m===5?GLASS:GLASS):m%2===1&&z===z1?W:C(a,y))}}}
  for(let a=-1;a<=1;a++){p.box(a,69,5,a,71,7,W)}p.box(0,71,6,0,74,6,GOLDL);p.box(-1,73,6,1,73,6,GOLDL);
  for(const z of[15]){for(let a=-2;a<=2;a++)for(let y=39;y<=43;y++)if(Math.hypot(a,y-41)<2.4)p(a,y,z,a===0&&y>=41||y===41&&a>0?BXCO+3:W)}
  // 玄武岩門框與大門
  for(let i=0;i<4;i++)for(const s of[-1,1])p.box(Math.min(s*(3+i),s*(3+i)),1,15,Math.max(s*(3+i),s*(3+i)),11-i*2,16,BASALT);p.box(-2,1,-3,2,7,16,AIR);p.box(-2,8,15,2,9,16,SGLASS);p.box(-2,0,-3,2,0,24,rdeC(1));
  // 塔的觀景台：光柱與四面的小窗
  p.box(-6,54,-1,6,54,12,rdeC(1));for(let y=55;y<=57;y++)for(let a=-4;a<=4;a++)for(let z=1;z<=11;z++)p(a,y,z,AIR);for(const z of[-3,-2,-1,12,13,14,15])for(const a of[-3,-1,1,3])p.box(a,55,z,a,57,z,z===15||z===-3?AIR:AIR);for(const s of[-1,1])for(const z of[2,5,8])p.box(s*4,55,z,s*4+s*2,56,z,AIR);
  for(let y=1;y<=56;y++)for(const a of[-5,-4])for(const z of[8,9])p(a,y,z,GLIFT);p.box(-6,55,8,-6,57,9,C(1,1));p.box(-5,1,3,-3,3,7,AIR);p.box(-3,1,8,-3,3,9,AIR);for(const y of[4,55])p(3,y+2,4,LANTERN);for(let a=-3;a<=3;a+=2)p(a,58,6,BELL);p.box(-6,1,10,-2,1,10,rndW);
  // 中殿：高 24 公尺的尖拱、兩側細長的窗
  const Z0=-50,E=11;for(let z=Z0;z<=-3;z++)for(let a=-E;a<=E;a++){const m=Math.abs(a),o=((z%5)+5)%5;p(a,0,z,(a+z)%7===0?rdeC(1):CALCITE);for(let y=1;y<=20;y++){const e=m===E||z===Z0;p(a,y,z,e?(m===E&&o>=2&&o<=3&&y>=4&&y<=17?GLASS:C(a+z,y)):AIR)}if(m===E&&o===0)for(let y=0;y<=22;y++){p(a+Math.sign(a),y,z,W);if(y<14)p(a+2*Math.sign(a),y,z,C(z,y))}
    const t=20+Math.round((E-m)*1.25);p(a,t+1,z,rdeC(2));p(a,t,z,rdeC(2));for(let y=21;y<t;y++)p(a,y,z,z===Z0?W:AIR);
    // 尖拱肋
    const v=Math.round(10+14*Math.sqrt(Math.max(0,1-Math.pow(m/7.2,1.7))));if(o===0&&m<=7){for(let y=v;y<=Math.min(t-1,v+1);y++)p(a,y,z,W);if(m===7)p.box(a,1,z,a,v,z,W)}else if(m<7&&v<t)p(a,v+1,z,BXCO)}
  for(let z=-46;z<=-8;z+=2)for(const s of[-1,1])for(let a=2;a<=5;a++)p(s*a,1,z,((z%5)+5)%5===0&&a===7?W:BXWD+1);for(let z=-45;z<=-5;z+=10)for(const s of[-1,1]){p(s*7,8,z,LANTERN);p(s*9,18,z,GLOW);p(s*3,22,z,GLOW)}
  // 半圓形的聖壇與圓頂
  for(let a=-13;a<=13;a++)for(let c=-13;c<=0;c++){const d=Math.hypot(a,c),z=Z0+c;if(d>13.3)continue;for(let y=0;y<=24;y++)p(a,y,z,y===0?CALCITE:d>12?(y>4&&y<20&&Math.round(Math.atan2(c,a)*12)%3===0?GLASS:C(a,y)):AIR);const r=Math.sqrt(Math.max(0,177-d*d));p(a,24+Math.round(r*.72),z,rdeC(2));p(a,23+Math.round(r*.72),z,rdeC(2));if(d>11)for(let y=24;y<24+r*.72;y++)p(a,y,z,rdeC(2))}
  for(let a=-E+1;a<E;a++)for(let y=1;y<=22;y++)if(Math.abs(a)<=7&&y<=Math.round(10+12*Math.sqrt(Math.max(0,1-Math.pow(Math.abs(a)/7.2,1.7)))))p(a,y,Z0,AIR);p.box(-7,0,Z0-9,7,1,Z0-1,rdeC(1));p.box(-7,1,Z0-9,7,1,Z0-1,CALCITE);p.box(-2,2,Z0-6,2,2,Z0-5,W);p.box(0,3,Z0-6,0,5,Z0-6,GOLDL);p.box(-1,4,Z0-6,1,4,Z0-6,GOLDL);for(let k=1;k<8;k++){const t=k*Math.PI/8;p(Math.cos(t)*10,7,Z0-Math.sin(t)*10,GLOW)}p(0,22,Z0-4,GLOW);p.box(5,2,Z0-2,5,4,Z0-2,rdeC(1));
  // 門口上方 15 公尺高的管風琴
  for(let a=-6;a<=6;a++){const h=15-Math.abs(Math.abs(a)-3)*1.6|0;for(let y=0;y<h;y++)p(a,8+y,-4,a%2?IRONBLK:rdeC(1));p(a,7,-4,rndW)}for(let a=-6;a<=6;a++)p(a,7,-5,rndW);for(let a=-4;a<=4;a+=2)p.box(a,9,-7,a,9,-5,CU0);
  p.chest(8,1,-47,0,2);p.chest(3,55,3,4,1);
  // 廣場上的萊夫．艾瑞克森像：像船頭的基座
  for(let y=1;y<=7;y++)for(let a=-2;a<=2;a++)for(let c=-3;c<=3;c++)if(Math.abs(a)<=(c+3)*.5&&Math.abs(a)<=2)p(a,y,40-c,y===1?rdeC(2):TERRA+2);p.box(0,8,39,0,10,39,COPG);p(0,11,39,COPG);p(-1,10,39,COPG);p(1,10,39,COPG);p.box(1,8,40,1,10,40,COPG);p(0,8,38,COPG);p(-1,9,40,CU2)}
/* ---------- 塞里雅蘭瀑布 ---------- 實際：落差約 60 公尺、可以走到水簾後面；遊戲：落差 61。懸崖、水簾和岩洞都在地形裡，這裡補上小路、欄杆和木橋 */
function rndiSel(p){// 中心 (-262,180)
  const g=(u,w)=>{const U=u-262,W=w+180;return rndiHt(U,W)[0]-RNGY};
  for(let u=16;u<=30;u++)for(let w=8;w<=26;w++)if(g(u,w)<=1)p(u,0,w,hash(u,2,w)<.4?SBRICK:rdeC(2));for(const s of[-1,1])for(let k=0;k<=20;k++){const t=k/20,x=Math.round(18-t*40),z=Math.round(s*(18+Math.sin(t*3.14)*13-(t>.7?(t-.7)*20:0)));for(let a=0;a<=1;a++)for(let c=0;c<=1;c++){const U=x+a-262,W=z+c+180,d=U-rndiCl(W);if(d>0&&rndiHt(U,W)[0]<=RNGY+2){p(x+a,0,z+c,rndW);for(let y=1;y<=3;y++)p(x+a,y,z+c,AIR)}}}
  // 兩側上岩洞的石階
  for(const s of[-1,1])for(let i=0;i<=16;i++){const z=s*(34-i),L=Math.round(rndiCl(z+180))+262,y=Math.min(4,i>>2);for(let d=-6;d<=5;d++){const x=L+d;if(d>1&&i>8)continue;for(let q=y+1;q<=y+4;q++)p(x,q,z,AIR);p(x,y,z,COBBLE);for(let q=0;q<y;q++)p(x,q,z,STONE)}if(i%5===0)p(L-5,y+1,z,LANTERN)}
  p.box(22,1,14,26,1,14,rndW);p.box(27,1,20,27,3,20,rndW);p.box(26,3,20,28,4,20,rdeC(9));{const L=Math.round(rndiCl(180))+262;for(let z=-6;z<=6;z+=6)p(L-7,8,z,GLOW);p.chest(L-6,5,8,1,2)}}
/* ---------- 雷尼斯黑沙灘 ---------- 實際：玄武岩柱高約 12～20 公尺、海蝕柱最高 66 公尺；遊戲：柱高 8～24、海蝕柱 66、58、44。後面的雷尼斯山有 340 公尺，只做得下最靠海的一段 */
function rndiRey(p){// 中心 (150,372)，懸崖在北邊
  const cv=(a,z)=>Math.hypot(a+6,(z+4)*.9);for(let a=-34;a<=52;a++)for(let z=-34;z<=8;z++){const q=Math.floor(a/2),r=Math.floor((z+(q&1?1:0))/2),n=hash(q,3,r),e=z+8+Math.abs(a+6)*.12;const H=Math.round((e<=-6?24+n*5:24-(e+6)*2.1+n*5)*sm(-35,-22,a)*(1-sm(38,53,a)*.7));if(H<=0||a<-30&&e>-10)continue;const c=cv(a,z),ch=c<12?Math.round(13*Math.sqrt(1-c*c/144))+(n*2|0):0;for(let y=-1;y<=H;y++){if(y>0&&y<=ch)p(a,y,z,AIR);else p(a,y,z,y%9===hash(q,5,r)*9|0?BXCO+2:(q+r&1)?BASALT:BXCO+3)}if(H>=22&&hash(a,1,z)<.6)p(a,H+1,z,MOSS)}
  // 岩洞外散落的柱石、告示牌
  for(let i=0;i<26;i++){const a=-26+hash(i,1,1)*60|0,z=4+hash(i,2,1)*12|0,h=hash(i,3,1)*3|0;if(cv(a,z)<11)continue;p.box(a,1,z,a+1,1+h,z+1,i%2?BASALT:BXCO+3)}
  p.box(-22,1,10,-22,3,10,rndW);p.box(-23,3,10,-21,4,10,BXCO+6);p.chest(-6,1,-10,5,2);p(-10,1,-8,LANTERN);p(-1,1,-9,LANTERN);
  // 海上的三根海蝕柱
  for(const[x,z,r,H]of[[34,84,9,66],[54,92,7,58],[12,96,6,44]])for(let y=-10;y<=H;y++){const t=y/H,R=r*(1-Math.pow(Math.max(0,t),1.4)*.85)+hash(y>>2,x,1)*1.5;p.disc(x+Math.sin(y/9)*1.5,y,z,R,(a,c)=>y>H-3||hash(a+x,y>>1,c)<.06?MOSS:hash(a>>1,y>>2,c>>1)<.4?BASALT:BXCO+3,R-2)}}
/* ---------- 間歇泉谷 ---------- 實際：史托克每 6～10 分鐘噴一次、多半 15～20 公尺（最高約 40）；遊戲：噴 20 公尺，間隔縮短成約一分鐘 */
function rndiGey(p){const pool=(x,z,r,d,k)=>{p.disc(x,0,z,r+4,(a,c)=>{const q=Math.hypot(a,c)-r+hash(a,1,c)*1.5;return q<1?CALCITE:q<2.4?SANDSTONE:hash(a,2,c)<.5?TERRA:RSAND});for(let y=-d;y<=0;y++)p.disc(x,y,z,Math.max(.6,r+y*.5),y===-d?k:WATER);};
  for(let a=-46;a<=46;a++)for(let c=-46;c<=46;c++){const d=Math.hypot(a,c);if(d>46)continue;const q=N.a.n2((a+300)/11,(c+90)/11);if(q>.1&&d<44)p(a,0,c,q>.3?RSAND:q>.2?TERRA:SANDSTONE)}
  pool(0,0,2,7,CALCITE);pool(-24,-16,7,5,BXCO+8);pool(20,-22,4,4,BXCO+8);pool(24,-10,3,3,BXCO+9);pool(-14,20,2,3,rdeC(1));p.disc(0,1,0,9,(a,c)=>Math.round(Math.atan2(c,a)*8)%3===0?RNDCH:AIR,8.4);
  for(let k=0;k<26;k++){const t=k/26*6.283;if(Math.abs(t-1.57)<.3)continue;p(Math.cos(t)*13,1,Math.sin(t)*13,k%2?FENCE:BXWA+1)}
  for(let z=14;z<=44;z++)for(let a=-1;a<=1;a++)p(a,0,z,rndW);for(let a=-22;a<=22;a++)for(let c=30;c<=32;c++)p(a,0,c,rndW);
  // 遊客中心
  p.room(24,1,18,40,6,30,(u,y,w)=>y===6?rdeC(2):(u+w)%4!==0&&y>1&&y<5?GLASS:TERRA+3);p.box(23,7,17,41,7,31,rdeC(2));p.box(24,1,23,24,3,25,AIR);p.box(25,0,19,39,0,29,rndW);for(const u of[28,36])for(const w of[21,27])p(u,6,w,GLOW);p.box(37,1,20,37,2,28,BOOKSH);p.box(28,1,28,34,1,28,DTAB);p.chest(38,1,24,0,1)}
const RNDCH=BXWA+1;
/* ---------- 草皮屋 ---------- 實際（格勞拜爾農莊）：十三間小屋靠一條約 21 公尺的長走廊相連；遊戲：六個木山牆、走廊 21、後面六個房間。單棟尺寸照照片估計 */
function rndiTor(p){const T=(a,y,z)=>hash(a,y,z)<.25?DIRT:GRASS;
  for(let i=0;i<6;i++){const X=-24+i*8,K=[BXCO+3,BXCO,BXCO+4,BXCO,BXCO+3,BXCO+6][i];for(let z=-12;z<=0;z++)for(let a=-1;a<=7;a++){const m=Math.abs(a-3),h=6-Math.round(m*.95)+(m<3?1:0);for(let y=1;y<=h;y++){const w=m>=3;let b=w?(y%2?COBBLE:T(a+X,y,z)):y>=h-1&&z<0?(y===h?GRASS:rndW):AIR;if(z===0&&!w)b=y===h?rndL:y<=2&&a===3?AIR:(a===2||a===4)&&y===2?GLASS:y===4&&a===3?GLASS:K;if(z===-12&&!w)b=y<=2&&a===3?AIR:rndW;p(X+a,y,z,b)}if(m<3)p(X+a,0,z,rndW)}p(X+3,4,-6,LANTERN);if(i%2)p(X+1,1,-9,BED);else{p.box(X+5,1,-10,X+5,2,-7,BARREL)}p(X+4,1,-3,i%3?BXWD+1:DTAB)}
  // 後面的長走廊
  for(let a=-24;a<=24;a++)for(let z=-16;z<=-13;z++){const m=Math.abs(z+14.5);for(let y=1;y<=5;y++)p(a,y,z,y===5?GRASS:y===4?(m>1?GRASS:rndW):m>1&&z<-15?((((a+24)%8)+8)%8===3&&y<3?AIR:COBBLE):AIR);p(a,0,z,rndW);if(a%8===0)p(a,3,-14,LANTERN)}
  for(const s of[-25,25])for(let z=-17;z<=-12;z++)for(let y=1;y<=4;y++)p(s,y,z,T(s,y,z));
  for(let i=0;i<6;i++){const X=-24+i*8;for(let a=0;a<=6;a++)for(let z=-24;z<=-17;z++){const e=a===0||a===6||z===-24,m=Math.abs(a-3),h=5-(m>2?1:0);for(let y=1;y<=h;y++)p(X+a,y,z,y===h?GRASS:e?(y%2?COBBLE:DIRT):AIR);p(X+a,0,z,rndW)}p(X+3,3,-20,LANTERN);if(i===2){p.box(X+1,1,-23,X+1,1,-19,BED);p.box(X+5,1,-23,X+5,1,-19,BED)}else if(i===4)p.box(X+1,1,-23,X+5,1,-23,FURNACE);else p.box(X+1,1,-23,X+4,1,-23,i%2?BARREL:BOOKSH)}p.chest(-18+0,1,-22,5,2);
  // 草皮小教堂、羊圈、曬草架
  const cx=-6,cz=26;for(let z=0;z<=9;z++)for(let a=-4;a<=4;a++){const m=Math.abs(a),h=7-Math.round(m*1.2);for(let y=1;y<=h;y++)p(cx+a,y,cz+z,m>=3?T(a,y,z):y===h?GRASS:z===0||z===9?(z===0&&y<=2&&a===0?AIR:y===3&&m===0?GLASS:BXCO+3):AIR);if(m<3)p(cx+a,0,cz+z,rndW)}p(cx,8,cz,BXCO);p(cx,9,cz,BXCO);p(cx-1,9,cz,BXCO);p(cx+1,9,cz,BXCO);p(cx,10,cz,BXCO);p(cx,4,cz+5,LANTERN);p(cx,1,cz+7,rndW);p(cx,2,cz+7,CANDLE+1);p.box(cx-2,1,cz+3,cx-1,1,cz+3,BXWD+1);p.box(cx+1,1,cz+3,cx+2,1,cz+3,BXWD+1);p(cx,5,cz+5,rndW);
  for(let a=12;a<=26;a++)for(const z of[14,28])p(a,1,z,FENCE);for(let z=14;z<=28;z++){p(12,1,z,z>19&&z<23?AIR:FENCE);p(26,1,z,FENCE)}for(let a=-26;a<=30;a++)for(let z=1;z<=4;z++)p(a,0,z,hash(a,3,z)<.5?SBRICK:COBBLE)}
/* ---------- 藍湖溫泉 ---------- 實際：約 8700 平方公尺、水深 0.8～1.4 公尺、水溫約 38 度；遊戲：約 8700 平方公尺、水深 1 格。水和池底在地形裡，這裡做建築、木橋、吧台和蒸氣屋 */
function rndiBlu(p){// 中心 (235,130)
  // 更衣室與餐廳：貼著黑色熔岩的長條玻璃屋
  const X=-74;p.room(X-10,1,-22,X+4,6,22,(u,y,w)=>y===6?rdeC(2):u===X+4&&w%4!==0&&y<6?GLASS:y%2?BASALT:BXCO+3);p.box(X-10,0,-22,X+4,0,22,rndW);p.box(X-11,7,-23,X+5,7,23,rdeC(2));p.box(X+4,1,-3,X+4,3,3,AIR);p.box(X-10,1,-3,X-10,3,3,AIR);for(let w=-18;w<=18;w+=9){p(X-3,5,w,GLOW);p(X-7,1,w+4>20?18:w+4,DTAB)}p.box(X-9,1,10,X-9,3,20,BOOKSH);p.box(X-2,1,-20,X-2,1,-12,BXWD+1);p.chest(X-8,1,-20,1,1);
  for(let x=X+5;x<=-20;x++)for(let w=-2;w<=2;w++){const e=rndiEl(x+235,w+130);p(x,0,w,rndW);if(Math.abs(w)===2&&x%4===0&&e<1)p(x,1,w,LANTERN)}
  // 水中的吧台、木橋、蒸氣屋
  p.disc(0,0,0,7,rndW);p.disc(0,1,0,3,BASALT,2);p.box(0,1,3,0,1,3,AIR);p(0,1,3,AIR);for(let k=0;k<6;k++){const t=k*Math.PI/3;p.box(Math.round(Math.cos(t)*5.5),1,Math.round(Math.sin(t)*5.5),Math.round(Math.cos(t)*5.5),4,Math.round(Math.sin(t)*5.5),rndL)}p.disc(0,5,0,7.5,rndW);p(0,4,0,GLOW);for(let x=-20;x<=-7;x++)for(let w=-1;w<=1;w++)p(x,0,w,rndW);
  for(let i=0;i<=26;i++){const x=7+i,y=i>8&&i<18?1:0;for(let w=-1;w<=1;w++){p(x,y,w,rndW);if(y)p(x,0,w,AIR);if(y&&w)p(x,2,w,FENCE)}}p.disc(36,0,0,5,rndW);for(let i=0;i<=5;i++)p.disc(36,i,0,Math.sqrt(26-i*i),(a,c)=>a<-3&&Math.abs(c)<2&&i<3&&i>0?AIR:i?BASALT:rndW,i?Math.sqrt(Math.max(0,26-(i+1)**2))-1.1:-1);p(36,3,0,LANTERN);p.chest(38,1,0,0,2);
  for(let i=0;i<60;i++){const a=hash(i,1,2)*6.283,r=1.03+hash(i,2,2)*.16,x=Math.round(Math.cos(a)*60*r),z=Math.round(Math.sin(a)*46*r),h=1+hash(i,3,2)*3|0;if(Math.abs(z)<4&&x<0||rndiEl(x+235,z+130)<1.02)continue;p.box(x,0,z,x+1,h,z+1,i%3?BASALT:MOSS)}
  // 遠處的地熱發電廠：銀色管線和冒煙的塔
  p.room(26,1,-72,56,9,-60,(u,y,w)=>y===9?rdeC(1):y===5?rdeC(9):IRONBLK);for(const x of[32,41,50]){p.disc(x,10,-66,3,rdeC(1));for(let y=10;y<=20;y++)p.disc(x,y,-66,2.4,rdeC(1),1.4)}for(let x=-10;x<26;x++){p(x,2,-64,IRONBLK);if(x%5===0)p(x,1,-64,rdeC(2))}}
const RNDB={nyh:rndNyh,sta:rndSta,hel:rndHel,vas:rndVas,ope:rndOpe,bry:rndBry,bor:rndBor,san:rndSan};
const rndT=thmAdd({k:'nordic1',real:1,H:144,n:'真實比例・北歐',sn:'北歐船票',d:'斯德哥爾摩市政廳塔高 106 公尺，瓦薩號戰艦全長 69 公尺',in:'這裡的一切都是真實大小',R:640,G:RNGY,sp:[-300,-186,3.1416,.05],fr:[-290,-190],fb:BXCO+4,pad:6,col:rndCol,trees:rndTrees,
 marks:[{k:'nyh',n:'新港',h:'運河兩岸的彩色街屋，兩棟可以進去',u:-300,w:-60,r:60,br:146,lod:2,a:[0,-125]},{k:'sta',n:'斯德哥爾摩市政廳',h:'湖邊的紅磚建築，塔高 106 公尺，塔裡有光柱',u:-60,w:0,r:74,br:80,lod:2,a:[-27,-44]},{k:'vas',n:'瓦薩號戰艦',h:'市政廳東邊的棧橋，走上甲板看 64 門砲',u:130,w:88,r:36,br:46,lod:2,a:[1,-33]},{k:'hel',n:'赫爾辛基大教堂',h:'議會廣場的大階梯上面，高 62 公尺',u:200,w:-260,r:56,br:120,lod:2,a:[0,62]},{k:'ope',n:'奧斯陸歌劇院',h:'東邊海岸，白色斜屋頂從水面一路走上去',u:370,w:60,r:100,br:138,lod:2,a:[-122,-5]},{k:'san',n:'聖誕老人村',h:'往北走進雪地，跨過北極圈線',u:-60,w:-430,g:14,r:58,br:62,lod:2,a:[0,34]},{k:'bry',n:'布呂根碼頭木屋',h:'海灣南岸，新港西邊的路繞過去',u:-225,w:335,r:58,br:68,lod:2,a:[4,-28]},{k:'bor',n:'博爾貢木板教堂',h:'從布呂根沿山路往東走，屋頂上有龍頭',u:34,w:500,g:34,r:32,br:36,lod:2,a:[-30,0]}],
 zone:(u,w)=>rndCan(u,w)<0&&w<60?'新港運河':rndSea(u,w)<0?'峽灣':w<-320?'拉普蘭':w>285?(u<-140?'卑爾根':'挪威峽灣'):u<-206?'哥本哈根':u<78?'斯德哥爾摩':u<320&&w<-60?'赫爾辛基':'奧斯陸',loot:()=>[[BREAD,2,5,.7],[EMERALD,3,8,.6],[GINGOT,2,6,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]],
 spawn(){rndGuS(rndT);const u=P.p.x-THX,w=P.p.z-rndT.Z;if(Math.hypot(u+60,w+430)<60&&mobs.filter(m=>m.type==='reindeer').length<4){const X=THX-16+(Math.random()*8|0),Z=rndT.Z-449+(Math.random()*8|0);if(loadedAt(X,Z))spawnMob('reindeer',X+.5,chunks.get(K(X>>4,Z>>4)).hmap[(X&15)+(Z&15)*CS]+.05,Z+.5)}},onStamp(n,N){if(n===N){achieve('rndall');if(survival())thmGive(DIAMOND,6);toast('走遍北歐！六顆鑽石送給你',true)}},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#9cc4e4',0,0,120,72);R('#dceaf2',0,30,120,20);['#d84030','#f0c040','#3a70b0','#e88030','#f0f0ec','#58a060','#e890a0','#b04038'].forEach((c,i)=>{const h=22+(i*7%9),x=i*15;R(c,x,54-h,14,h);R('#a04830',x,50-h,14,5);for(let a=0;a<3;a++)for(let b=0;b<4;b++)R('#f8f8f0',x+2+a*4,57-h+b*5,2,3)});R('#8a7a68',0,54,120,3);R('#3a6a90',0,57,120,15);R('#5a3a20',30,56,34,5);R('#5a3a20',46,24,2,33);R('#f4ecd8',49,30,11,20);R('#5a3a20',80,57,26,4);R('#5a3a20',92,32,2,26)}});
for(const m of rndT.marks)if(RNDB[m.k])m.build=RNDB[m.k];
const RNDIB={hal:rndiHal,sel:rndiSel,rey:rndiRey,gey:rndiGey,tor:rndiTor,blu:rndiBlu};let rndiG=null,rndiGT=12;
/* 史托克間歇泉：每分鐘噴一次，用幾個半透明的白方塊疊成水柱 */
function rndiTick(dt,u,w){if(!rndiG){const T3=window.THREE;rndiG=new T3.Group();const mt=new T3.MeshBasicMaterial({color:0xe8f6ff,transparent:true,opacity:.72});for(let i=0;i<16;i++){const m=new T3.Mesh(new T3.BoxGeometry(1,1,1),mt);rndiG.add(m)}rndiG.visible=false;scene.add(rndiG)}
  const d=Math.hypot(u-235,w+110);rndiGT-=dt;if(rndiGT<-6){rndiGT=48+Math.random()*20;rndiG.visible=false}if(rndiGT>0||d>220){rndiG.visible=false;return}
  const t=-rndiGT,h=20*Math.min(1,t/1.1)*(t<3.4?1:Math.max(0,1-(t-3.4)/2.4));rndiG.visible=h>.3;rndiG.position.set(THX+235.5,RNGY+1,rndiT.Z-109.5);rndiG.children.forEach((m,i)=>{const q=i/15,s=1.6+q*2.6+Math.sin(t*9+i*2)*.4;m.scale.set(s,h/13,s);m.position.set(Math.sin(i*2.4+t*3)*q*1.6,q*h,Math.cos(i*1.7+t*4)*q*1.6)});if(t<dt*1.5&&d<60)snd('splash')}
function rndiSp(){rndGuS(rndiT);const u=P.p.x-THX,w=P.p.z-rndiT.Z,n=k=>mobs.reduce((a,m)=>a+(m.type===k?1:0),0),at=(k,x,z)=>{const X=THX+x,Z=rndiT.Z+z;if(!loadedAt(X,Z))return;const y=chunks.get(K(X>>4,Z>>4)).hmap[(X&15)+(Z&15)*CS];spawnMob(k,X+.5,y+.05,Z+.5)},r=Math.random;
  if(Math.hypot(u-150,w-372)<70&&n('rndpuf')<7)at('rndpuf',112+r()*50|0,384+r()*8|0);if(Math.hypot(u+230,w+75)<60&&n('sheep')<4)at('sheep',-216+r()*12|0,-59+r()*12|0)}
const rndiT=thmAdd({k:'iceland1',real:1,H:112,n:'真實比例・冰島',sn:'冰與火的車票',d:'哈爾格林姆教堂高 74.5 公尺，走到 60 公尺高的瀑布後面',in:'這裡的一切都是真實大小',R:560,G:RNGY,sp:[0,-60,0,.2],fr:[9,-8],fb:BXCO+9,pad:4,col:rndiCol,trees:rndiTrees,tick:rndiTick,
 marks:[{k:'hal',n:'哈爾格林姆教堂',h:'彩虹街的盡頭，高 74.5 公尺，塔裡有光柱',u:0,w:-190,r:50,br:70,lod:2,a:[6,56]},{k:'gey',n:'間歇泉谷',h:'市區東邊，史托克每分鐘噴一次',u:235,w:-110,r:46,br:52,lod:2,a:[-42,20]},{k:'tor',n:'草皮屋農莊',h:'市區西邊，屋頂上長著草',u:-230,w:-75,r:34,br:46,lod:2,a:[4,6]},{k:'blu',n:'藍湖溫泉',h:'往南的公路旁，熔岩中間的淡藍色溫泉',u:235,w:130,r:62,br:90,lod:2,a:[-88,0]},{k:'sel',n:'塞里雅蘭瀑布',h:'西南邊的懸崖，小路繞到水簾後面',u:-262,w:180,r:30,br:42,lod:2,a:[24,17]},{k:'rey',n:'雷尼斯黑沙灘',h:'公路最南端，玄武岩柱和海蝕柱',u:150,w:372,r:46,br:112,lod:2,a:[-28,12]}],
 zone:(u,w)=>rndiSh(u,w)>0?'大西洋':Math.abs(u)<96&&w<0&&w>-260?'雷克雅維克':rndiHt(u,w)[1]===6?'冰河':'熔岩荒原',loot:()=>[[BREAD,2,5,.7],[EMERALD,3,8,.6],[GINGOT,2,6,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]],
 spawn:rndiSp,onStamp(n,N){if(n===N){achieve('rndiall');if(survival())thmGive(DIAMOND,6);toast('冰島環島成功！六顆鑽石送給你',true)}},clear(){if(rndiG)rndiG.visible=false},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#5a78a0',0,0,120,72);R('#8ab0c8',0,30,120,24);g.fillStyle='rgba(120,240,170,.5)';for(let i=0;i<12;i++)g.fillRect(i*10,8+Math.sin(i)*6,10,14);R('#3a4a3a',0,54,120,18);for(let i=-12;i<=12;i++){const a=Math.abs(i),h=a<2?50:a<4?40:4+26*Math.pow((13-a)/9,2);R(i&1?'#d8dadc':'#eceef0',34+i*2.4,56-h,2.4,h)}R('#20242a',74,30,46,28);R('#e8f4fa',92,30,7,30);R('#6ac0dc',84,58,24,6)}});
for(const m of rndiT.marks)if(RNDIB[m.k])m.build=RNDIB[m.k];
/* 海鸚：站在黑沙灘邊的小鳥 */
MOBDEF.rndpuf={name:'海鸚',hp:4,w:.4,h:.6,speed:.9,body:0x20222a,drops:[],sound:[300,380],use:mb=>{swing();mobSound(mb,1);toast('海鸚：嗚——（牠搖搖擺擺地走開了）');return true},mk:({P2,m,mat,mats,pivot,legs,root})=>{const w=mat(0xf4f4f0),o=mat(0xf08030),k=mat(0x16181e);mats.push(w,o,k);for(const q of[-1,1]){const p=pivot(q*.08,.16,0);boxM(.08,.16,.12,o,0,-.08,.02,p);legs.push(p);boxM(.05,.24,.2,k,q*.16,.32,0,root)}boxM(.28,.3,.26,m,0,.32,0,root);boxM(.2,.26,.05,w,0,.31,.13,root);const h=pivot(0,.47,.02);P2.head=h;boxM(.22,.2,.22,m,0,.1,0,h);boxM(.23,.13,.12,w,0,.1,.07,h);boxM(.07,.12,.16,o,0,.08,.19,h);for(const q of[-1,1])boxM(.02,.04,.04,k,q*.12,.13,.08,h)}};
BCW.rndpuf='真實比例的冰島，雷尼斯黑沙灘';TAPFRIEND.add('rndpuf');
/* 當地導覽員：每個地標門口站一位，每說一次換一件真實的事 */
const RNDG={nyh:['新港運河是 1670 年代挖的，讓船可以直接開到國王新廣場。','安徒生先後住過這條街的 20 號、67 號和 18 號。','街上最老的房子是 9 號，1681 年蓋好。'],
 sta:['市政廳 1923 年啟用，用了大約八百萬塊紅磚。','藍廳其實是紅色的：建築師覺得磚牆太漂亮，捨不得漆成藍色。','每年十二月十日，諾貝爾獎晚宴就在藍廳舉行。','金廳的牆上貼了超過一千八百萬片馬賽克。'],
 vas:['瓦薩號 1628 年第一次出航，開了大約 1300 公尺就沉了。','船身太高太窄，壓艙石又不夠，一陣風就把它吹倒。','它在海底躺了 333 年，1961 年才打撈起來，九成五以上是原來的木頭。'],
 hel:['大教堂 1852 年完工，由恩格爾設計，四座小圓頂是後來加上的。','屋頂上站著十二使徒的鋅像。','天氣好的時候，大家喜歡坐在大階梯上曬太陽。'],
 ope:['歌劇院 2008 年開幕，屋頂從海面斜斜升起，誰都可以走上去。','屋頂和廣場鋪的是義大利卡拉拉的白色大理石。','裡面的波浪牆是用橡木一條一條拼起來的。'],
 bry:['布呂根是漢薩商人的碼頭，十四世紀起在這裡買賣鱈魚乾。','1702 年大火後照原來的樣子重建，現在還有 62 棟。','木屋裡禁止生火，所以煮飯取暖都在後面的石屋。'],
 bor:['博爾貢木板教堂大約 1180 到 1200 年蓋好，是保存最完整的一座。','整座教堂用直立的木柱和木板組成，底下墊著石頭，才沒有爛掉。','屋頂的龍頭和十字架一起守著教堂。'],
 san:['聖誕老人村就在北極圈線上，北緯 66 度 33 分附近。','每年有好幾十萬封信從世界各地寄到這裡的郵局。','冬天最冷的時候，太陽一整天都躲在地平線附近。'],
 hal:['哈爾格林姆教堂高 74.5 公尺，1945 年動工，1986 年才完工。','正面的一根根柱子，是模仿玄武岩冷卻後裂開的樣子。','門口是最早到北美洲的探險家萊夫．艾瑞克森，雕像是美國送的。'],
 sel:['塞里雅蘭瀑布高約 60 公尺，可以沿著小路走到水簾後面。','以前海水就在這片懸崖下面，陸地上升以後才退到遠方。'],
 rey:['沙子是黑的，因為它是火山熔岩碎成的。','六角形的柱子是熔岩慢慢冷卻時裂開來的。','這裡的浪很危險，會突然衝上來，不要背對大海。'],
 gey:['史托克間歇泉大約每六到十分鐘噴一次，多半有 15 到 20 公尺高。','英文的間歇泉「geyser」就是從旁邊的大間歇泉「Geysir」來的。'],
 tor:['冰島樹少，古人就用草皮和石頭蓋厚厚的牆，冬天比較暖。','好幾間小屋靠一條長走廊連在一起，不用出門就能走到每個房間。'],
 blu:['藍湖的水來自旁邊的地熱發電廠，溫度大約 38 度。','水會變成淡藍色，是因為裡面有很多二氧化矽。']};
let rndGuT=0;
const rndTk=(c1,c2,c3,hat)=>({P2,m,mat,mats,pivot,legs,root})=>{const s=mat(c1),l=mat(c2),h1=mat(c3),r=mat(hat),k=mat(0x1c1614),w=mat(0xf4f4f0);mats.push(s,l,h1,r,k,w);for(const q of[-1,1]){const p=pivot(q*.14,.75,0);boxM(.24,.6,.26,l,0,-.3,0,p);boxM(.22,.16,.3,k,0,-.67,.03,p);legs.push(p);boxM(.17,.62,.22,s,q*.39,1.06,.04,root);boxM(.18,.1,.23,w,q*.39,.78,.04,root)}boxM(.58,.74,.34,s,0,1.1,0,root);boxM(.6,.08,.36,w,0,1.32,0,root);boxM(.6,.08,.36,h1,0,1.22,0,root);const h=pivot(0,1.48,0);P2.head=h;boxM(.44,.44,.42,m,0,.22,0,h);boxM(.48,.1,.46,w,0,.42,0,h);boxM(.42,.18,.4,r,0,.54,0,h);boxM(.14,.14,.14,w,0,.69,0,h);for(const q of[-1,1])boxM(.07,.08,.03,k,q*.1,.24,.22,h);return h};
function rndGuS(T){const u=P.p.x-THX,w=P.p.z-T.Z;if(mobs.some(m=>m.type==='rndgu'))return;const m=T.marks.find(m=>m.a&&Math.hypot(m.u+m.a[0]-u,m.w+m.a[1]-w)<44);if(!m)return;const x=THX+m.u+m.a[0]+1,z=T.Z+m.w+m.a[1]+1;if(!loadedAt(x,z)||Math.hypot(x-P.p.x,z-P.p.z)<1)return;const y=chunks.get(K(x>>4,z>>4)).hmap[(x&15)+(z&15)*CS];if(Math.abs(y-thmG(T,m))>4)return;const g=spawnMob('rndgu',x+.5,y+.05,z+.5);if(g){g.home=[x+.5,y,z+.5];g.gk=m.k}}
function rndGu(mb){swing();mobSound(mb,1);const L=RNDG[mb.gk]||RNDG.nyh;toast(L[rndGuT++%L.length]);const d=ST.days||0;if(survival()&&ST.rndg!==d){ST.rndg=d;dirtySave=true;thmGive(BREAD,2)}return true}
MOBDEF.rndgu={name:'導覽員',hp:20,w:.6,h:1.8,speed:.8,body:0xf4d0b0,drops:[],sound:[440,540],use:rndGu,steer:(mb,dt)=>rdeGuW(mb,dt),mk:rndTk(0x2a4a8a,0x3a3a44,0xc83030,0xc83030)};
BCW.rndgu='真實比例的北歐和冰島世界，每個名勝門口';TAPFRIEND.add('rndgu');
ACHV.push(['rndall','北歐全壘打','走遍真實比例北歐的每個地標'],['rndiall','冰與火之島','走遍真實比例冰島的每個地標']);
/* 白天的室內有反射光，不會一片黑；離開這兩個世界就還原 */
let rndAm=false,rndMk=0;{const s=sky;sky=function(dt,a,b){s(dt,a,b);const T=thmAt(),on=!!T&&(T===rndT||T===rndiT);if(on)matO.uniforms.amb.value=Math.max(.03+.022*bright,.14+.42*(typeof daylight==='number'?daylight:1));else if(rndAm)applyBright();rndAm=on;
  // 藍湖的水含二氧化矽，是乳藍色：走近時慢慢變色，離開就還原
  const k=T===rndiT?1-sm(75,125,Math.hypot(P.p.x-THX-235,P.p.z-T.Z-130)):0;if(k>0||rndMk>0){const d=typeof daylight==='number'?daylight:1;matW.emissive.setRGB(.42*k*d,.56*k*d,.56*k*d);matW.opacity=.78+.14*k;rndMk=k}}}
/* 冰島和拉普蘭的晴朗夜晚也有極光：借用 aurora.js，只在這一次呼叫裡假裝站在主世界的針葉林 */
{const ta=tickAurora;tickAurora=function(dt){const T=thmAt();if(!(T===rndiT||T===rndT&&P.p.z-T.Z<-280))return ta(dt);const c=column,x=P.p.x;column=()=>({bio:'taiga'});P.p.x=0;try{ta(dt)}finally{column=c;P.p.x=x}}}
