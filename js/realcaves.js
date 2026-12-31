'use strict';
/* 真實比例：地底奇觀。cave1：拉斯科、波斯托伊納、冰島冰洞、圖爾達鹽礦。1 格 = 1 公尺，u 往東、w 往南，只有洞穴之間的距離縮短 */
const rcvM=(a,n)=>((a%n)+n)%n,rcvS=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},rcvL=(a,b,t)=>a+(b-a)*t,
 rcvAr=(x,y,r,h)=>{x=Math.abs(x);return x<=r&&(y<=h||x*x+(y-h)*(y-h)<=r*r+.5)},
 rcvNs=(u,w,s)=>{const a=Math.floor(u/s),b=Math.floor(w/s),f=u/s-a,g=w/s-b,F=f*f*(3-2*f),H=g*g*(3-2*g);return(hash(a,s,b)*(1-F)+hash(a+1,s,b)*F)*(1-H)+(hash(a,s,b+1)*(1-F)+hash(a+1,s,b+1)*F)*H};
/* 洞穴引擎：洞是一串節點 [x,z,地面高,半徑,洞高]，null 表示斷開。rcvAt 算某一柱在洞裡的地面和洞頂，結果放在下面幾個變數 */
let rcvF=0,rcvC=0,rcvQ=9,rcvD=0,rcvI=0;
function rcvAt(S,x,z,ns=.2){let q=9,y=0,h=0,r=1,dd=0,I=0;for(let i=0;i<S.length-1;i++){const a=S[i],b=S[i+1];if(!a||!b)continue;const dx=b[0]-a[0],dz=b[1]-a[1],L=dx*dx+dz*dz,t=L?Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/L)):0,d=Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t),R=rcvL(a[3],b[3],t),k=d/R;if(k<q){q=k;y=rcvL(a[2],b[2],t);h=rcvL(a[4],b[4],t);r=R;dd=d;I=i}}
  rcvQ=q;if(q>1.3)return false;const w=dd>2.2?q*(1+ns*(rcvNs(x+500,z+500,7)-.5)*2):q;rcvD=dd;rcvI=I;rcvQ=w;if(w>=1)return false;rcvF=Math.round(y+(w>.72?(w-.72)*r*.9:0));rcvC=Math.round(y+h*Math.sqrt(1-w*w*.96)+(h>7?(rcvNs(x+90,z+40,5)-.5)*h*.12:0));if(rcvC<rcvF+4&&dd<2.2)rcvC=rcvF+4;return rcvC>rcvF+1}
/* 沿著洞走一遍，每隔 st 格叫一次 f(x,z,地面,方向x,方向z,第幾段) */
function rcvWk(S,st,f,ns){let c=0;for(let i=0;i<S.length-1;i++){const a=S[i],b=S[i+1];if(!a||!b)continue;const L=Math.hypot(b[0]-a[0],b[1]-a[1]);for(;c<L;c+=st){const t=c/L,x=rcvL(a[0],b[0],t),z=rcvL(a[1],b[1],t);f(Math.round(x),Math.round(z),Math.round(rcvL(a[2],b[2],t)),(b[0]-a[0])/L,(b[1]-a[1])/L,i)}c-=L}}
/* 步道邊的燈柱：燈一路接著燈，跟著走就不會迷路 */
function rcvLt(p,S,st,ns,hi=2){let k=0;rcvWk(S,st,(x,z,y,dx,dz)=>{const s=k++%2?1:-1,X=Math.round(x-dz*2.6*s),Z=Math.round(z+dx*2.6*s);if(!rcvAt(S,X,Z,ns))return;for(let i=1;i<hi;i++)p(X,rcvF+i,Z,FENCE);p(X,rcvF+hi,Z,LANTERN)})}
/* ---------- 第一張圖 ---------- 地面 y=RCVG */
const RCVG=128;
/* 波斯托伊納：車站→小火車→大山→俄羅斯橋→義大利麵洞→紅廳→輝煌石筍→音樂廳→回到車站，繞一圈 */
const RCVP=[[0,80,0,6,7],[0,20,-4,8,8],[-70,20,-10,9,9],[-78,-14,-10,12,14],[-64,-74,-6,34,32],[-20,-100,-8,13,20],[26,-98,-12,16,12],[66,-76,-16,14,11],[88,-40,-18,17,15],[80,10,-22,31,40],[44,36,-14,9,10],[14,24,-5,7,7],[0,20,-4,8,8]];
const RCVK=[[-4,92,0,9,9],[0,70,0,8,8],[7,44,0,7,7],[-5,18,1,10,10],[-18,-6,2,7,6],[-6,-32,3,9,12],[8,-54,3,6,5],[14,-72,4,8,8],null,[-5,18,1,6,6],[16,8,1,6,6],[30,-10,1,8,9]];
const RCVO=[-330,-300,320,-290,-320,290,310,300];/* 四個洞的中心 */
let rcvZ=0;/* 地表種類：0 草地 1 冰河 2 岩山 3 鹽礦園區 */
function rcvG1(u,w){rcvZ=0;let h=3*rcvNs(u,w,60)*rcvS(20,70,Math.hypot(u,w));for(const[a,b,x,z]of[[320,-196,40,18],[-330,-250,24,14],[-320,400,50,14],[310,300,62,60]]){const d=Math.hypot(Math.max(0,Math.abs(u-a)-x),Math.max(0,Math.abs(w-b)-z));if(d<24)h*=rcvS(0,24,d)}
  const x=u-320,z=w+290;if(Math.abs(x)<190&&z<90&&z>-190){const n=(rcvNs(u,w,20)-.5)*12,m=52*rcvS(74+n*.3,34,z)*rcvS(-185,-120,z)*rcvS(185,120,Math.abs(x));if(m>1){h=Math.max(h,m+n*Math.min(1,m/15));if(m>8)rcvZ=2}}
  const a=u+330,b=w+300,l=9*rcvS(52,20,Math.hypot(a,b-6)*.6)*rcvS(46,30,b);if(l>h)h=l;
  const c=u+320,d=w-290,g=rcvS(140,110,Math.abs(c)+(rcvNs(u,w,16)-.5)*20)*rcvS(96+(rcvNs(u,1,11)-.5)*8,82,d)*rcvS(-150,-110,d);if(g>.02){h=Math.max(h,g*(22+9*rcvNs(u,w,26)+3*rcvNs(u,w,7)));if(h>3)rcvZ=1}return Math.round(h)}
const rcvR1=(u,w)=>Math.abs(w)<=2&&Math.abs(u)<334||Math.abs(u-320)<=2&&w>-206&&w<0||Math.abs(u+330)<=2&&w>-254&&w<0||Math.abs(u+324)<=2&&w>0&&w<470&&Math.abs(w-250)>420||Math.abs(u+170)<=2&&w>0&&w<404||Math.abs(w-404)<=2&&u>-326&&u<-168||Math.abs(u-310)<=2&&w>0&&w<258;
/* 天然岩石和鹽 */
const rcvLm=(x,y,z)=>{const h=hash(x,y,z),b=(y+Math.round(rcvNs(x,z,9)*3))%7;return b===0?BXCO+2:h<.7?STONE:BXCO+1},rcvDp=(x,y,z)=>{const n=rcvNs(x+y*.35,z-y*.35,4)+(hash(x,y,z)-.5)*.3;return n<.3?DSTONE:n<.62?SANDSTONE:n<.85?PALE:CALCITE},rcvIc=(x,y,z)=>{const v=rcvM(y*.9+rcvNs(x,z,12)*9,7);return v<.7?BXCO+3:v<3?PICE:v<5?BXCO+8:hash(x,y,z)<.5?PICE:SNOWB},rcvSa=(x,y,z)=>{const v=rcvM(y*.55+rcvNs(x,z,18)*12+rcvNs(x+70,y*3+z,8)*3,6);return v<1.2?BXCO+2:v<2.4?BXCO+1:v<4.4?CALCITE:PALE};
/* 圖爾達：魯道夫礦 80×50×42，特蕾莎礦鐘形、直徑 87、高 90 */
function rcvTd(x,z){rcvQ=9;if(x>=-64&&x<=-14&&z>=-40&&z<=40){const e=Math.min(x+64,-14-x,z+40,40-z);rcvF=-80;rcvC=-80+Math.min(42,Math.round(14+e*3.4));rcvQ=.1;rcvI=1;return true}
  const r=Math.hypot(x-46,z);if(r<43.5){rcvF=-112;rcvC=-112+Math.round(90*Math.sqrt(1-r/43.6))+1;rcvQ=.1;rcvI=2;return rcvC>rcvF+1}return false}
/* 某一柱屬於哪個洞：回傳 0 沒有、1～4 */
function rcvW1(u,w){let x=u-320,z=w+290;if(Math.abs(x)<130&&z>-150&&z<92&&rcvAt(RCVP,x,z))return 2;x=u+320;z=w-290;if(Math.abs(x)<60&&z>-90&&z<106&&rcvAt(RCVK,x,z,.35))return 3;x=u-310;z=w-300;if(x>-66&&x<92&&Math.abs(z)<46&&rcvTd(x,z))return 4;return 0}
function rcvC1(u,w,set){const G=RCVG,h=rcvG1(u,w),k=rcvZ,t=G+h,c=rcvW1(u,w),f=rcvF,e=rcvC,q=rcvQ,D=rcvD,I=rcvI,salt=u>210&&u<440&&w>220&&w<380;set(0,BEDROCK);
  const R=k===1?rcvIc:salt?rcvSa:k===2?rcvLm:null,lo=c?G+f:999,hi=c?G+e:-1;
  for(let y=1;y<=t;y++){if(y>lo&&y<hi)continue;if(c&&(y<=lo&&y>lo-3||y>=hi&&y<hi+3)||salt&&y<t-3)set(y,c===2?rcvDp(u,y,w):c===3?rcvIc(u,y,w):salt?rcvSa(u,y,w):STONE);else if(R&&!salt)set(y,k===1&&y>t-3?SNOWB:R(u,y,w));else set(y,y<t-3?STONE:y<t?DIRT:GRASS)}
  if(!c||hi<=t){if(k===2)set(t,hash(u>>1,3,w>>1)<.5||h<40&&hash(u,3,w)<.6?GRASS:rcvLm(u,t,w));else if(k===1)set(t,hash(u>>1,3,w>>1)<.06?BXCO+3:SNOWB);else if(rcvR1(u,w))set(t,hash(u,1,w)<.6?COBBLE:SANDSTONE);else if(u+320>-150&&u+320<150&&w>370&&w<440)set(t,hash(u,1,w)<.8?BXCO+3:COBBLE);else if(hash(u,4,w)<.1)set(t+1,hash(u,5,w)<.15?FLOWER_Y:TALLGRASS)}
  if(c===2){if(D<2.1)set(lo,hash(u,1,w)<.7?BXCO+2:BXCO+1);else if(I>2){/* 鐘乳石、石筍和石柱 */const H=e-f,n=rcvNs(u,w,2.6),m=hash(u,9,w);if(D>3.4&&n>.7){const L=Math.min(H-1,Math.round((n-.7)*H*(I===3||I===8?2.4:3.4)));for(let i=1;i<=L;i++)set(lo+i,i%5===0?PALE:rcvDp(u,i,w))}else if(D>3.4&&m<.03)set(lo+1,DRIPU);const g=rcvNs(u+300,w+90,2.2);if(g>.68){const L=Math.min(H-5,Math.round((g-.66)*H*2.2));for(let i=1;i<=L;i++)set(hi-i,rcvDp(u,i,w))}else if(H>6&&(m>.72||I===6&&m>.3)){const L=Math.min(H-5,1+Math.floor(hash(u,8,w)*(I===6?6:4)));for(let i=1;i<=L;i++)set(hi-i,i===L?DRIPD:I===6?CALCITE:DSTONE)}}}
  if(c===3){if(D<1.6)set(lo,PALE);else if(q>.45&&q<.62&&I<7)set(lo,WATER),set(lo-1,PICE);else set(lo,hash(u,2,w)<.5?PICE:hash(u,2,w)<.8?SNOWB:BXCO+3);if(e-f>5&&hash(u,8,w)<.1&&hi<t)set(hi-1,ICE)}
  if(c===4){if(I===2){const r=Math.hypot(u-356,w-300);if(r<39){set(lo,WATER);for(let i=1;i<=Math.min(5,(39-r)*.5);i++)set(lo-i,WATER);if(r<15+2*rcvNs(u,w,5)){for(let i=0;i<6;i++)set(lo-i,rcvSa(u,i,w));set(lo,PALE)}}}else set(lo,rcvM(u,2)+rcvM(w,2)===1?BXCO+1:PALE)}}
function rcvT1(u,w,put){const q=hash(u,3,w);if(q>.013)return;const h=rcvG1(u,w),k=rcvZ;if(k===1||rcvR1(u+2,w)||rcvR1(u-2,w)||rcvR1(u,w+2)||rcvR1(u,w-2)||w>370&&w<440&&u<-160||Math.hypot(u,w)<14||Math.hypot(u-310,w-300)<74||Math.hypot(u-320,w+200)<34||Math.hypot(u-271,w-246)<34||Math.hypot(u+330,w+262)<20||Math.abs(u+330)<9&&w<-230&&w>-330||rcvW1(u,w)&&rcvC>h-3)return;const y=RCVG+h;
  if(q<.007){for(let i=1;i<=10;i++)for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const r=i<2?0:(10-i)*.3+.4-(i%2)*.4;if(Math.hypot(a,b)<=r)put(u+a,y+i,w+b,PINE)}put(u,y+1,w,LOG,1)}else{for(let i=1;i<=4;i++)put(u,y+i,w,LOG,1);for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)for(let c=0;c<=3;c++)if(a*a+b*b+(c-1)*(c-1)*2<9)put(u+a,y+4+c,w+b,LEAVES)}}
const rcvF1=(u,w)=>{const h=rcvG1(u,w);return[h,rcvZ===1?SNOWB:rcvZ===2&&h>42?STONE:u<-170&&w>370&&w<440?BXCO+3:GRASS,rcvZ===1?PICE:rcvZ===2?STONE:DIRT]};
const RCVA={};
/* ---------- 拉斯科 ---------- 洞全長約 250 公尺，公牛大廳長 19～20、寬 5～6 */
RCVA.lasc=p=>{// 原點 (-330,-300)，入口在南邊（z=46）
  const W=(x,y,z)=>{const h=hash(x,y,z);return h<.72?CALCITE:h<.9?PALE:BXCO+1},E=(x,y,z)=>{const h=hash(x,y,z);return h<.5?SANDSTONE:h<.8?TERRA+1:BXCO+1};
  /* 一段洞：x0..x1、z0..z1、地面 y、高 h（下半是土色岩架，上半是白色方解石，洞頂是圓的） */
  const rm=(x0,x1,z0,z1,y,h)=>{const lx=x1-x0>z1-z0,c=lx?(z0+z1)/2:(x0+x1)/2,r=(lx?z1-z0:x1-x0)/2;for(let x=x0-1;x<=x1+1;x++)for(let z=z0-1;z<=z1+1;z++)for(let k=0;k<=h+1;k++){const i=x>=x0&&x<=x1&&z>=z0&&z<=z1,a=Math.abs((lx?z:x)-c)/(r+.5),top=h-Math.round(a*a*1.6);if(i&&k&&k<=top)Q.push(x,y+k,z);else p(x,y+k,z,k===0?SANDSTONE:k<3?E(x,k,z):W(x,k,z))}},Q=[];
  for(let i=0;i<=11;i++){const z=44-i*2;for(let j=0;j<2;j++)for(let x=-3;x<=3;x++)for(let k=-1;k<=6;k++){const y=-Math.min(i,9);p(x,y+k,z-j,Math.abs(x)===3||k===6?rcvLm(x,k,z):k<=0?PALE:AIR)}}
  rm(-3,3,1,21,-9,6);rm(-1,1,-29,0,-10,6);rm(-3,2,-36,-30,-11,5);/* 大廳、中軸甬道 */rm(4,20,4,7,-9,4);/* 通道 */rm(21,28,1,8,-10,5);/* 後殿 */rm(23,27,9,14,-10,4);/* 豎井上方 */rm(24,29,-24,0,-12,7);/* 中殿 */rm(25,27,-58,-25,-14,4);/* 貓科動物室 */
  for(let i=0;i<Q.length;i+=3)p(Q[i],Q[i+1],Q[i+2],AIR);
  // 高低差接起來
  for(const[x,z,y,ax]of[[0,0,-10,0],[24,0,-11,0],[24,-1,-12,0],[26,-24,-13,0],[26,-25,-14,0],[-1,-29,-11,0]])for(let a=-1;a<=1;a++)p(x+a,y,z,SANDSTONE);
  // 豎井：掉下去 5 公尺的「鳥頭人」場景
  for(let x=22;x<=28;x++)for(let z=10;z<=16;z++)for(let y=-17;y<=-10;y++){const e=x===22||x===28||z===10||z===16;p(x,y,z,e||y===-17?(y>-14?W(x,y,z):E(x,y,z)):y===-10?((x===23&&z===12)?AIR:SANDSTONE):AIR)}p.lad(23,-16,-10,12,3);
  // 壁畫是真實尺寸的平面圖，見 rcvPnt；這裡先打通樓梯到大廳
  for(let x=-2;x<=2;x++)for(let y=-8;y<=-5;y++)p(x,y,22,AIR);
  for(let x=23;x<=26;x++)for(let y=-10;y<=-6;y++)p(x,y,0,y===-10?SANDSTONE:x===23||x===26?W(x,y,0):AIR);
  // 燈放在地上，像當年的油脂燈
  for(const[x,z,y]of[[-3,3,-8],[3,8,-8],[-3,13,-8],[3,18,-8],[1,-6,-9],[-1,-14,-9],[1,-22,-9],[-3,-34,-10],[8,7,-8],[15,4,-8],[21,3,-9],[28,7,-9],[24,-8,-11],[29,-16,-11],[27,-32,-13],[25,-42,-13],[27,-52,-13],[27,14,-16],[27,9,-9]])p(x,y,z,LANTERN);for(let z=24;z<=42;z+=6)p(2,-Math.min(9,(44-z)>>1)+4,z,LANTERN);
  // 入口小屋和解說牌
  for(let x=-5;x<=5;x++)for(let z=45;z<=52;z++){p(x,0,z,PALE);for(let y=1;y<=6;y++)p(x,y,z,y===5?BXWD+9:(Math.abs(x)===5)&&(z===45||z===52)?LOG:y<5?AIR:AIR)}for(let x=-5;x<=5;x++)for(let y=1;y<=5;y++)p(x,y,44,Math.abs(x)<3&&y<5?AIR:rcvLm(x,y,1));
  p.chest(2,-10,-35,4,2);p.chest(26,-13,-57,5,2);p.chest(25,-16,14,5,1)};
/* ---------- 波斯托伊納 ---------- */
RCVA.post=p=>{// 原點 (320,-290)
  const S=RCVP;rcvLt(p,S.slice(2),9);
  // 洞口的石造立面和售票廣場
  for(let x=-16;x<=16;x++)for(let y=0;y<=13;y++)for(let z=76;z<=79;z++)if(y<11||Math.abs(x)<10)p(x,y,z,y&&rcvAr(x,y,5,4)?AIR:y===11||y===13||rcvAr(x,y,6,4)&&z===79?PALE:rcvM(y,3)===0?BXCO+1:SANDSTONE);for(let x=-24;x<=24;x++)for(let z=80;z<=100;z++){p(x,0,z,rcvM(x,6)===0||rcvM(z,6)===0?BXCO+1:PALE);p(x,1,z,AIR)}for(const x of[-20,-12,12,20]){p.box(x,1,92,x,3,92,FENCE);p(x,4,92,LANTERN)}
  // 立面後面的洞頂：補一段岩拱接到山壁，不留露天的缺口
  for(let z=62;z<=75;z++)for(let x=-17;x<=17;x++){const t=13-Math.round(Math.max(0,Math.abs(x)-11)*.6)+Math.round((rcvNs(x+60,z+60,5)-.5)*2);for(let y=1;y<=t;y++)if(!rcvAr(x,y,7,2))p(x,y,z,y===t?GRASS:y>t-2?DIRT:rcvDp(x,y,z));else if(y>4)p(x,y,z,AIR)}
  // 雙線鐵軌：洞口到裡面的車站，走道在中間
  const fl=(x,z)=>{rcvAt(S,x,z);return rcvF};
  const tr=(P)=>{let prev=null;for(const[x,z]of P){const y=fl(x,z);for(let k=1;k<=3;k++)p(x,y+k,z,AIR);p(x,y,z,BXCO+2);p(x,y+1,z,(x+z)%6===0?PRAIL:RAIL)}};
  const A=[],B=[];for(let z=90;z>=24;z--)A.push([-4,z]);for(let x=-5;x>=-74;x--)A.push([x,24]);for(let z=90;z>=16;z--)B.push([4,z]);for(let x=3;x>=-74;x--)B.push([x,16]);for(const P of[A,B])for(const[x,z]of P){if(z>79){p(x,0,z,BXCO+2);p(x,1,z,(x+z)%6===0?PRAIL:RAIL)}}tr(A.filter(q=>q[1]<80));tr(B.filter(q=>q[1]<80));
  for(let z=70;z>=26;z-=9){const y=fl(0,z);p(0,y+6,z,LANTERN)}for(let x=-10;x>=-66;x-=9)p(x,fl(x,20)+6,20,LANTERN);
  // 兩條鐵軌在兩頭接起來，成一個圈；小火車見 rcvTrn
  for(let z=16;z<=24;z++){const y=fl(-74,z);p(-74,y,z,BXCO+2);p(-74,y+1,z,RAIL);for(let k=2;k<=3;k++)p(-74,y+k,z,AIR)}for(let x=-4;x<=4;x++){p(x,0,90,BXCO+2);p(x,1,90,RAIL)}
  // 大山：洞裡 20 多公尺高的岩堆，步道繞上去；這裡只疊到一半
  for(let a=-20;a<=20;a++)for(let b=-20;b<=20;b++){const d=Math.hypot(a,b*1.1),h=Math.round(15*(1-d/20)+(rcvNs(a+80,b+80,5)-.5)*4);if(h<=0)continue;const X=-76+a,Z=-76+b;if(!rcvAt(S,X,Z)||rcvD<5)continue;for(let k=1;k<=Math.min(h,rcvC-rcvF-2);k++)p(X,rcvF+k,Z,rcvDp(X,k,Z))}
  // 俄羅斯橋：橋下的裂谷
  for(let x=-12;x<=2;x++)for(let z=-116;z<=-84;z++){if(!rcvAt(S,x,z))continue;const f=rcvF,on=rcvD<1.7;for(let y=-22;y<=f+(on?4:0);y++)p(x,y,z,y===-22?DSTONE:y<-20?WATER:on&&y===f?BXWD+9:AIR);if(rcvD>=1.7&&rcvD<2.7){p(x,f,z,PALE);p(x,f+1,z,FENCE);for(let k=2;k<5;k++)p(x,f+k,z,AIR)}}for(let y=-20;y<=-12;y++)for(const x of[-9,-1])p(x,y,-100,PALE);
  // 輝煌石筍：5 公尺高、雪白；旁邊是巴洛克石柱
  {const X=98,Z=-44,f=fl(X,Z);for(let a=-6;a<=6;a++)for(let b=-6;b<=6;b++)for(let y=1;y<=9;y++)if(Math.hypot(a,b)<6-y*.2)p(X+a,f+y,Z+b,AIR);for(let y=0;y<=5;y++)p.disc(X,f+y,Z,y<1?3:y<2?2.2:y<4?1.5:.7,SNOWB);p(X,f+5,Z,CALCITE);for(let y=0;y<=11;y++)p.disc(X-1,f+y,Z+7,1.6+Math.sin(y*1.3)*.6,y%4===3?PALE:DSTONE);for(const[a,b]of[[-4,-3],[-4,4]]){p(X+a,f+1,Z+b,FENCE);p(X+a,f+2,Z+b,LANTERN)}for(let b=-5;b<=5;b++)p(X-5,f+1,Z+b,FENCE)}
  // 音樂廳：可以站一萬人的大廳
  for(let a=-24;a<=24;a++)for(let b=-24;b<=24;b++){const X=80+a,Z=10+b;if(Math.hypot(a,b)>23||!rcvAt(S,X,Z))continue;for(let k=1;k<=6;k++)p(X,-22+k,Z,AIR);p(X,-22,Z,(a>>2)+(b>>2)&1?BXCO+2:BXCO+1)}
  for(let a=-9;a<=9;a++)for(let b=0;b<=6;b++){p(80+a,-21,24+b,BXWD+9);if(b===6&&Math.abs(a)%3===0)p.box(80+a,-20,31,80+a,-14+(Math.abs(a)>>1),31,CALCITE)}for(let z=-6;z<=16;z+=3)for(const s of[-1,1])p.box(80+s*3,-21,z,80+s*13,-21,z,BXWD+2);
  for(const[a,b]of[[-14,-12],[14,-12],[-14,12],[14,12],[0,0],[0,-20],[0,20]]){if(rcvAt(S,80+a,10+b)){const t=rcvC;p.box(80+a,-8,10+b,80+a,t,10+b,CHAIN);for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++)p(80+a+x,-9,10+b+z,x||z?IRONBLK:MLAMP);p(80+a,-8,10+b,MLAMP)}}
  for(const[x,z]of[[-64,-60],[-52,-84],[-80,-88],[-44,-70],[-64,-98]])if(rcvAt(S,x,z)){const y=Math.min(rcvC-1,rcvF+18);p.box(x,y+1,z,x,rcvC,z,CHAIN);p(x,y,z,MLAMP)}
  // 洞螈的水族箱
  for(let x=60;x<=66;x++)for(let z=20;z<=22;z++)if(rcvAt(S,x,z))for(let y=1;y<=3;y++)p(x,-22+y,z,y===3?AIR:x===60||x===66||z===20||z===22?GLASS:WATER);
  // 岔路口的牌子：綠燈是出口
  for(const[x,z]of[[6,14],[8,30]])if(rcvAt(S,x,z)){p(x,rcvF+1,z,FENCE);p(x,rcvF+2,z,QZLA)}
  p.chest(92,-21,2,4,2);p.chest(-70,fl(-70,-52)+1,-52,5,1);p.chest(28,fl(28,-92)+1,-92,5,1)};
/* ---------- 冰島藍色冰洞 ---------- */
RCVA.icec=p=>{// 原點 (-320,290)，洞口朝南
  rcvLt(p,RCVK.slice(0,8),11,.35,1);rcvLt(p,RCVK.slice(9),10,.35,1);
  // 天井：陽光從冰頂照下來
  for(const[X,Z,r]of[[-6,-32,3.4],[-5,18,2.2]])for(let a=-5;a<=5;a++)for(let b=-5;b<=5;b++){const d=Math.hypot(a,b)+(hash(a+9,X,b+9)-.5)*.7;if(d<r)for(let y=8;y<=46;y++)p(X+a,y,Z+b,AIR);else if(d<r+1.3)for(let y=11;y<=22;y++)p(X+a,y,Z+b,hash(a,y,b)<.5?ICE:PICE)}
  // 冰柱、嚮導營地和越野車
  for(const[x,z]of[[-10,24],[1,12],[-12,-28],[2,-38],[32,-6]])if(rcvAt(RCVK,x,z,.35))for(let y=rcvF+1;y<rcvC;y++){p(x,y,z,ICE);if(y<rcvF+3||y>rcvC-3)for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])p(x+a,y,z+b,PICE)}
  for(const[x,z]of[[34,-14],[30,-16],[18,-74]])if(rcvAt(RCVK,x,z,.35))p(x,rcvF+1,z,ICELAMP);
  const X=24,Z=112;p.box(X,1,Z,X+8,2,Z+4,BXCO);p.box(X+1,3,Z,X+6,4,Z+4,BXCO);p.box(X+1,3,Z,X+6,3,Z,GLASS);p.box(X+1,3,Z+4,X+6,3,Z+4,GLASS);for(const x of[X+1,X+7])for(const z of[Z-1,Z+5])p.box(x-1,0,z,x+1,1,z,BXCO+3);for(let i=0;i<4;i++)p(-20+i*4,1,112,TENT);for(const x of[-10,10]){p(x,1,100,LOG);p(x,2,100,BXCO+5)}
  if(rcvAt(RCVK,12,-72,.35))p.chest(12,rcvF+1,-72,5,2);if(rcvAt(RCVK,30,-11,.35))p.chest(30,rcvF+1,-11,5,1);p.chest(-24,1,110,5,1)};
/* ---------- 圖爾達鹽礦 ---------- 魯道夫礦 80×50×42；特蕾莎礦高 90、直徑 87，最深 112 */
RCVA.turd=p=>{// 原點 (310,300)，地面入口館在北邊
  const box=(x0,y0,z0,x1,y1,z1,b)=>p.box(x0,y0,z0,x1,y1,z1,b);
  // 入口館：白色現代建築，兩道光柱往下
  for(let x=-54;x<=-24;x++)for(let z=-52;z<=-30;z++){const e=x===-54||x===-24||z===-52||z===-30;p(x,0,z,PALE);for(let y=1;y<=8;y++)p(x,y,z,y===8?BXCO:e?(z===-52&&Math.abs(x+39)<3&&y<5?AIR:y>1&&y<6&&rcvM(x+z,5)!==0?TGLS:BXCO):AIR)}
  for(let x=-39;x<=-1;x++)for(let z=-60;z<=-53;z++){p(x,0,z,PALE);p(x,1,z,AIR)}for(let x=-1;x<=1;x++)for(let z=-60;z<=-40;z++)p(x,0,z,PALE);
  // 甲：到 -38 的迴廊；乙：直達礦底
  const sh=(X,Z,y1)=>{for(let y=y1;y<=0;y++)for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const e=Math.abs(a)===2||Math.abs(b)===2;if(e)p(X+a,y,Z+b,rcvSa(X+a,y,Z+b));else p(X+a,y,Z+b,a||b?(y===y1?PALE:AIR):GLIFT)}p(X,1,Z,AIR);for(const[a,b]of[[1,1],[-1,1],[1,-1],[-1,-1]]){p(X+a,0,Z+b,PALE);for(let y=y1+7;y<0;y+=9)p(X+a,y,Z+b,MLAMP)}for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])p(X+a,0,Z+b,PALE)};
  sh(-46,-44,-80);sh(-32,-44,-80);
  for(const X of[-46,-32])for(const y0 of[-80,-38])for(let z=-46;z<=-35;z++)for(let a=-1;a<=1;a++)for(let y=0;y<=4;y++)if(z>=-42)p(X+a,y0+y,z,y?AIR:BXWD+9);
  // -38 的木迴廊，和沿東牆往下的樓梯
  for(let x=-54;x<=-22;x++)for(let z=-36;z<=-32;z++){p(x,-38,z,BXWD+9);for(let y=-37;y<=-34;y++)p(x,y,z,AIR);if(z===-32&&x!==-24&&x!==-23)p(x,-37,z,FENCE)}for(let x=-54;x<=-22;x+=8)p(x,-34,-36,MLAMP);
  for(let i=0;i<=42;i++){const z=-31+i;for(const x of[-24,-23]){p(x,-38-i,z,BXWD+9);for(let y=1;y<=4;y++)p(x,-38-i+y,z,AIR)}p(-25,-37-i,z,FENCE);if(i%6===0)box(-24,-80,z,-24,-39-i,z,LOG)}
  // 魯道夫礦：一排排垂直的長燈管
  for(let x=-56;x<=-30;x+=8)for(let z=-26;z<=34;z+=12){const c=-39,L=10+(hash(x,1,z)*14|0);box(x,c-L-6,z,x,c,z,CHAIN);box(x,c-L-5,z,x,c-L,z,MLAMP)}
  // 摩天輪：直徑約 20
  {const X=-44,Y=-68,Z=-14;for(const s of[-2,2]){for(let i=0;i<=11;i++)for(const d of[-1,1])p(X+s,Y-i,Z+d*Math.round(i*.5),BXCO+1);}}
  // 圓形劇場、迷你高爾夫、保齡球、桌球、遊樂器材
  for(let a=-14;a<=14;a++)for(let b=0;b<=14;b++){const d=Math.hypot(a,b);if(d<5)p(-44+a,-80,24+b,BXWD+9);else if(d<14)for(let k=1;k<=Math.floor((d-3)/2.2);k++)p(-44+a,-80+k,24+b,BXWD+9)}
  for(let x=-62;x<=-52;x++)for(let z=2;z<=18;z++){p(x,-80,z,GTURF);if((x===-57&&z%5===2))p(x,-80,z,GHOLE);else if((x===-62||x===-52||z===2||z===18)&&hash(x,1,z)<.5)p(x,-79,z,BXCO+4)}
  for(let k=0;k<3;k++){for(let x=-40;x<=-28;x++)p(x,-80,6+k*3,BXWD+1);p(-40,-79,6+k*3,PINSET)}for(let k=0;k<4;k++){box(-60+k*5,-79,-32,-58+k*5,-79,-31,BXCO+9)}for(const[x,z,c]of[[-34,-26,4],[-30,-22,6],[-34,-18,7]]){box(x,-79,z,x,-77,z,BXCO+c);p(x+1,-77,z,BXCO+c);p(x+2,-78,z,BXCO+c);p(x+3,-79,z,BXCO+c)}
  // 往特蕾莎礦的通道和觀景台
  for(let x=-16;x<=16;x++)for(let z=-3;z<=3;z++)for(let y=-80;y<=-74;y++){const e=Math.abs(z)===3||y===-74;if(x<=-14&&e)continue;p(x,y,z,y===-80?PALE:e?rcvSa(x,y,z):AIR)}for(let x=-12;x<=14;x+=8)p(x,-75,0,MLAMP);
  for(let x=10;x<=22;x++)for(let z=-6;z<=6;z++){if(Math.hypot(x-46,z)>40)continue;p(x,-80,z,BXWD+9);for(let y=-79;y<=-75;y++)p(x,y,z,AIR);if((x===22||Math.abs(z)===6))p(x,-79,z,FENCE)}
  // 下到湖面的光柱塔與木橋
  box(20,-111,0,20,-80,0,GLIFT);p(20,-79,0,AIR);for(let y=-112;y<=-81;y++)for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])p(20+a,y,b,y%5===0?MLAMP:BXWD+9);for(let x=18;x<=36;x++)for(let z=-2;z<=2;z++){p(x,-112,z,BXWD+9);for(let y=-111;y<=-108;y++)if(x!==20||z)if(!(Math.abs(x-20)===1&&Math.abs(z)===1))p(x,y,z,AIR);if(x>22&&Math.abs(z)===2)p(x,-111,z,FENCE)}
  // 湖心島：白色圓環燈和飛碟形的木平台
  for(const[X,Z,r,h]of[[42,-7,5,4],[52,3,6,6],[43,8,4,3]]){for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){const d=Math.hypot(a,b);if(d<=r)p(X+a,-112+h,Z+b,BXWD+9);if(d<=r&&d>r-1.2)p(X+a,-111+h,Z+b,(a+b)%3===0?MLAMP:BXCO)}for(const[a,b]of[[-2,-2],[2,2],[-2,2],[2,-2]])box(X+a,-111,Z+b,X+a,-113+h,Z+b,BXWD+9)}
  for(let a=0;a<7;a++){const z=-28+a*9;box(46,-60+Math.abs(a-3)*5,z,46,-40,z,CHAIN);box(46,-66+Math.abs(a-3)*5,z,46,-61+Math.abs(a-3)*5,z,MLAMP)}for(const x of[22,34,58,70]){box(x,-74,0,x,-60,0,CHAIN);box(x,-80,0,x,-75,0,MLAMP)}
  // 小船
  for(const[x,z]of[[30,7],[32,-9],[64,18],[60,-20]])for(let a=-2;a<=2;a++)for(let b=-1;b<=1;b++)if(Math.abs(a)+Math.abs(b)<3)p(x+a,-111,z+b,Math.abs(a)===2||b?BXCO+(z>0?6:4):AIR);
  for(let k=0;k<20;k++){const t=k/20*6.283;p(46+Math.round(Math.cos(t)*39),-111,Math.round(Math.sin(t)*39),k%2?LANTERN:AIR)}
  // 地面：停車場和礦車展示
  for(let k=0;k<4;k++){const x=-20+k*7;box(x,1,-44,x+3,1,-42,BXCO+2);box(x,2,-44,x+3,2,-42,rcvSa(x,1,1))}
  p.chest(-58,-79,-24,4,1);p.chest(48,-111,-1,4,2);p.chest(-50,-37,-34,5,1)};
/* ---------- 會動的東西和壁畫 ---------- 大小都照實物；離開世界時收掉 */
const rcvH3=globalThis['THREE'];let rcvGp=null,rcvTr=null,rcvWh=null,rcvS0=0,rcvWt=6,rcvRd=null;const rcvMt=new Map(),rcvMa=c=>{let m=rcvMt.get(c);if(!m)rcvMt.set(c,m=new rcvH3.MeshLambertMaterial({color:c}));return m};
/* 壁畫：100×60 的畫布單位，動物朝右。用寬線條和不均勻的填色，像赭石和錳黑噴上去的樣子 */
const RCVD={
 bull:g=>{g.S('#17120f',2.6,'M8 24C20 16 40 20 55 15C62 9 72 10 79 17L94 27C97 31 94 35 88 34L79 33C75 40 70 43 66 45L65 58L60 58L58 46C44 49 34 47 26 43L25 58L19 58L17 43C8 41 5 32 8 24');g.S('#17120f',2.2,'M56 46L54 57M30 45L33 57M8 24C2 30 4 39 3 46M80 16C84 5 92 10 96 2M76 14C77 4 85 6 87 0');g.F('#17120f','M79 18L93 27C96 31 93 34 88 33L78 31Z',.75);g.F('#2a1c14','M22 42L20 56L24 56L26 43ZM61 45L61 57L64 57L65 45Z',.8);for(let i=0;i<26;i++)g.D('#17120f',58+hash(i,1,1)*18,18+hash(i,2,1)*16,.8)},
 horse:g=>{const b='M10 26C22 18 46 22 60 20C66 12 72 7 80 9L90 16C91 19 88 21 84 20L79 20C76 28 72 36 66 42C48 50 26 48 14 41C8 36 7 30 10 26Z';g.F('#c8862c',b,.9);g.F('#f0d8a0','M20 44C34 50 52 48 64 42C50 44 34 43 20 40Z',.8);g.S('#1c1410',1.8,b);g.F('#1c1410','M58 20C64 11 72 5 81 8L76 13C70 15 66 19 62 22Z',.95);g.S('#1c1410',2.4,'M20 45L17 56M26 46L27 57M58 46L56 57M64 43L67 55M10 27C4 32 4 42 2 48')},
 cow:g=>{const b='M8 24C24 18 44 22 58 18C66 14 74 14 80 18L92 26C94 30 91 32 86 31L78 31C74 39 68 42 64 43C46 47 28 46 18 42C8 38 6 30 8 24Z';g.F('#9a3c1c',b,.85);g.F('#1c1410','M74 16L92 26C94 30 91 32 86 31L74 30Z',.7);g.S('#4a1c10',1.4,b);g.S('#1c1410',1.6,'M80 17C83 8 89 10 91 4M77 16C78 8 83 8 84 2M22 43L21 56M28 45L30 57M60 44L58 56M65 43L67 55M8 24C3 30 5 40 3 46')},
 deer:g=>{const b='M12 34C26 28 44 32 56 29L68 18C72 15 78 17 84 22L82 25L73 26C70 34 66 41 60 44C44 47 26 47 16 43C10 40 10 37 12 34Z';g.F('#8a4a24',b,.7);g.S('#2a1a12',1.5,b);g.S('#2a1a12',1.5,'M70 17C66 10 60 8 56 0M66 11L58 11M62 7L64 0M74 16C76 8 72 6 76 0M75 10L82 6M76 7L70 4M20 45L18 58M25 46L27 58M54 46L53 58M59 44L62 57')},
 swim:g=>{for(let i=0;i<5;i++){const x=i*19;g.S('#241812',1.6,`M${x+1} 44C${x+4} 38 ${x+6} 32 ${x+9} 27L${x+16} 30L${x+14} 33L${x+10} 33C${x+10} 38 ${x+12} 42 ${x+13} 45M${x+9} 27C${x+5} 20 ${x+8} 14 ${x+3} 8M${x+7} 19L${x+1} 18M${x+11} 27C${x+13} 19 ${x+10} 13 ${x+15} 7M${x+12} 18L${x+18} 14`)}},
 bison:g=>{for(const s of[0,1]){g.save();if(s){g.translate(100,0);g.scale(-1,1)}const b='M50 26C58 18 66 12 76 13C86 14 94 22 96 32C94 38 88 38 84 36C80 42 74 44 68 43C60 44 54 42 51 36Z';g.F(s?'#241812':'#5a2a18',b,.88);if(!s)g.F('#a8401c','M58 22C64 17 72 18 74 24L70 36L60 36Z',.8);g.S('#17100c',1.6,b);g.S('#17100c',2,'M56 41L54 56M62 43L63 56M78 42L79 55M84 37L88 53M90 22C92 16 97 18 97 12');g.restore()}},
 lion:g=>{for(const y of[0,22]){g.S('#5a4030',1.4,`M10 ${y+16}C26 ${y+8} 50 ${y+12} 66 ${y+10}C74 ${y+4} 82 ${y+4} 90 ${y+12}L88 ${y+17}L78 ${y+18}C70 ${y+24} 40 ${y+24} 16 ${y+24}M18 ${y+24}L14 ${y+34}M60 ${y+23}L64 ${y+33}M10 ${y+16}C4 ${y+12} 4 ${y+6} 1 ${y+4}`)}for(let i=0;i<7;i++)g.S('#3a2820',1,`M${40+i*4} 16L${36+i*4} 28`)},
 man:g=>{g.S('#17120f',1.8,'M34 20L20 44M34 20L30 14L36 12L38 16L34 18M31 24L44 28M31 24L36 34M20 44L10 54M20 44L26 56M46 40L46 58M43 38L49 38L47 33L43 36M8 32L30 50');const b='M58 26C66 16 80 14 90 20C98 28 96 40 90 44C78 46 66 44 60 40Z';g.F('#5a3a20',b,.35);g.S('#17120f',2.2,b);g.S('#17120f',2,'M58 26C52 28 52 36 58 40M54 28C48 24 50 20 46 18M66 44L64 56M88 44L90 56M62 46L98 14M96 22L100 12')},
 dots:g=>{for(let i=0;i<13;i++)g.D('#17120f',6+i*7.2,30+(i%2),2);for(let a=0;a<3;a++)for(let b=0;b<3;b++)g.F(['#c8862c','#7a2c1c','#3a2820'][(a+b)%3],`M${40+a*7} ${38+b*6}h6v5h-6Z`,.85)}};
const rcvTx={};function rcvTex(k){if(rcvTx[k])return rcvTx[k];const c=document.createElement('canvas');c.width=512;c.height=310;const g=c.getContext('2d');g.scale(5.12,5.12);g.lineCap=g.lineJoin='round';
  g.S=(s,w,d)=>{g.strokeStyle=s;for(const[a,o]of[[1.7,.28],[1,.8]]){g.globalAlpha=o;g.lineWidth=w*a;g.stroke(new Path2D(d))}g.globalAlpha=1};g.F=(s,d,a)=>{g.globalAlpha=a;g.fillStyle=s;g.fill(new Path2D(d));g.globalAlpha=1};g.D=(s,x,y,r)=>{g.fillStyle=s;g.beginPath();g.arc(x,y,r,0,7);g.fill()};RCVD[k](g);
  // 剝落的斑點
  g.globalCompositeOperation='destination-out';for(let i=0;i<260;i++){g.globalAlpha=.25+hash(i,4,k.length)*.45;g.beginPath();g.arc(hash(i,1,k.length)*100,hash(i,2,k.length)*60,.2+hash(i,3,k.length)*.7,0,7);g.fill()}const t=new rcvH3.CanvasTexture(c);t.anisotropy=4;return rcvTx[k]=new rcvH3.MeshBasicMaterial({map:t,color:0xd8d0c4,transparent:true,depthWrite:false,side:rcvH3.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2})}
/* [圖, 牆的方向 w/e/n/s（牆在哪一邊）, 牆面座標, 沿牆位置, 底部高度, 寬（公尺）, 朝另一邊] 公牛 5.6、3.7 公尺是文化部網站的數字，其他照比例估 */
const RCVPT=[['bull','w',-3,5,-7.1,5.6],['bull','w',-3,11.4,-6.9,4.8],['horse','w',-3,15.6,-6.8,2.6],['deer','w',-3,8.2,-7.6,1.8],['bull','w',-3,19.3,-6.6,3.7,1],['bull','e',4,12,-7,5.2],['bull','e',4,18.4,-6.9,4.6,1],['cow','e',4,15.2,-7.5,2.2],['deer','e',4,2.4,-7,1.8],['horse','e',4,9.3,-7.4,1.6],
 ['cow','w',-1,-4.5,-8.2,2.8],['horse','w',-1,-9,-8,2.4],['horse','w',-1,-12.5,-7.9,2.4],['bull','w',-1,-18,-8.3,3.7],['deer','w',-1,-23,-8,1.9],['horse','e',2,-5,-8,2.2],['cow','e',2,-9.5,-8.2,3],['dots','e',2,-13.5,-8,2.6],['horse','e',2,-17,-7.9,2.6],['cow','e',2,-22.5,-8.1,2.8],['horse','e',2,-27,-8,1.8,1],
 ['horse','n',4,9,-7.6,1.6],['deer','n',4,14,-7.6,1.6],['horse','s',8,11,-7.6,1.6],['bison','s',8,17,-7.6,1.8],
 ['bull','w',24,-7,-10.2,3.2],['horse','w',24,-12,-9.8,2],['dots','w',24,-15.5,-10,2.4],['deer','w',24,-20,-9.8,2],['swim','e',30,-7,-9.8,5],['bison','e',30,-15,-10,2.4],['horse','e',30,-20.5,-9.8,2],
 ['lion','w',25,-36,-12.3,1.4],['lion','e',28,-43,-12.3,1.4],['horse','w',25,-47,-12.3,1.2],['deer','e',28,-52,-12.3,1.2],['man','s',16,25.5,-15.3,2.6]];
function rcvPnt(G,X,Y,Z){for(const[k,s,f,q,y,w,r]of RCVPT){const m=new rcvH3.Mesh(new rcvH3.PlaneGeometry(w,w*.605),rcvTex(k)),e=.03;if(s==='w'||s==='e'){m.position.set(X-330+f+(s==='w'?e:-e),Y+y+w*.3,Z-300+q);m.rotation.y=s==='w'?Math.PI/2:-Math.PI/2;if((s==='e')!==!!r)m.scale.x=-1}else{m.position.set(X-330+q,Y+y+w*.3,Z-300+f+(s==='n'?e:-e));m.rotation.y=s==='n'?0:Math.PI;if((s==='s')!==!!r)m.scale.x=-1}G.add(m)}}
/* 小火車的路線：兩條鐵軌接成的圈，轉彎取平均變圓 */
const RCVTP=(()=>{const L=[];for(let z=90;z>24;z--)L.push([-4,z]);for(let x=-4;x>-74;x--)L.push([x,24]);for(let z=24;z>16;z--)L.push([-74,z]);for(let x=-74;x<4;x++)L.push([x,16]);for(let z=16;z<90;z++)L.push([4,z]);for(let x=4;x>-4;x--)L.push([x,90]);return L.map(([x,z])=>[x,z,z>79?0:rcvAt(RCVP,x,z)?rcvF:0])})();
function rcvTk(s){const N=RCVTP.length;let x=0,y=0,z=0;for(let i=-3;i<=3;i++){const t=rcvM(s+i,N),a=Math.floor(t),f=t-a,p=RCVTP[a],q=RCVTP[(a+1)%N];x+=p[0]+(q[0]-p[0])*f;z+=p[1]+(q[1]-p[1])*f;y+=p[2]+(q[2]-p[2])*f}return[x/7+.5,y/7+1.1,z/7+.5]}
const RCVST=[22,122];/* 兩個停靠站：洞口外、洞裡 */
function rcvOn(){const G=rcvGp=new rcvH3.Group(),X=THX,Y=RCVG,Z=rcvT.Z;scene.add(G);rcvPnt(G,X,Y,Z);
  rcvTr=[];for(let c=0;c<6;c++){const g=new rcvH3.Group(),B=(w,h,d,k,x,y,z)=>boxM(w,h,d,rcvMa(k),x,y,z,g);if(!c){B(3.4,.7,1.3,0xd8a818,0,.55,0);B(1.3,.7,1.3,0xd8a818,-.9,1.2,0);B(1.2,.1,1.4,0x303030,-.9,1.95,0);B(.1,.24,.24,0xfff4c0,1.74,.7,0);B(.1,.24,.9,0x303030,1.72,.35,0)}else{B(3.6,.2,1.3,0x484848,0,.25,0);for(const s of[-1,1])B(3.6,.4,.08,0xd8a818,0,.5,s*.64);for(let i=0;i<4;i++){B(.5,.1,1.1,0x8a5a2a,-1.3+i*.9,.55,0);B(.08,.5,1.1,0x8a5a2a,-1.55+i*.9,.8,0)}}for(const x of[-1.1,1.1])for(const s of[-.5,.5])B(.42,.42,.1,0x202020,x,.12,s);G.add(g);rcvTr.push(g)}rcvS0=RCVST[0];rcvWt=8;
  // 摩天輪：直徑約 20，八個車廂
  rcvWh=new rcvH3.Group();rcvWh.cb=[];const W=rcvWh.rt=new rcvH3.Group();rcvWh.add(W);for(const s of[-.8,.8]){const t=new rcvH3.Mesh(new rcvH3.TorusGeometry(9.4,.12,6,48),rcvMa(0xf0f0f0));t.rotation.y=Math.PI/2;t.position.x=s;W.add(t);const q=new rcvH3.Mesh(new rcvH3.TorusGeometry(5,.08,6,32),rcvMa(0xf0f0f0));q.rotation.y=Math.PI/2;q.position.x=s;W.add(q);for(let k=0;k<8;k++){const m=boxM(.14,9.4,.14,rcvMa(0xd8dce0),0,0,0,W);const a=k*Math.PI/4;m.position.set(s,Math.cos(a)*4.7,Math.sin(a)*4.7);m.rotation.x=a}}boxM(4.2,.5,.5,rcvMa(0x606870),0,0,0,rcvWh);
  for(let k=0;k<8;k++){const g=new rcvH3.Group(),c=rcvMa([0xd03030,0xe8b020,0x2a6ac0,0x30a050][k%4]);boxM(1.3,.7,1.5,c,0,-1.4,0,g);boxM(1.4,.12,1.6,c,0,.1,0,g);for(const a of[-.6,.6])for(const b of[-.7,.7])boxM(.07,1.2,.07,rcvMa(0xf0f0f0),a,-.5,b,g);rcvWh.add(g);rcvWh.cb.push(g)}rcvWh.position.set(X+266.5,Y-67.5,Z+286.5);G.add(rcvWh)}
function rcvOff(){if(!rcvGp)return;scene.remove(rcvGp);rcvGp.traverse(o=>{if(o.geometry)o.geometry.dispose()});rcvGp=rcvTr=rcvWh=rcvRd=null}
let rcvAg=0;
function rcvTick(dt){if(!rcvGp)rcvOn();dt=Math.min(dt,.1);rcvAg+=dt*.12;rcvWh.rt.rotation.x=rcvAg;rcvWh.cb.forEach((g,k)=>{const a=k*Math.PI/4+rcvAg;g.position.set(0,Math.cos(a)*9.4,Math.sin(a)*9.4)});
  // 小火車：到站停八秒，站進車廂就會被載著走，走出去就下車
  const X=THX+320,Z=rcvT.Z-290,N=RCVTP.length,far=Math.hypot(P.p.x-X,P.p.z-Z)>200,S=rcvS0;if(far){for(const g of rcvTr)g.visible=false;rcvRd=null;return}
  let on=-1;rcvTr.forEach((g,i)=>{if(!i||!g.visible)return;const dx=P.p.x-g.position.x,dz=P.p.z-g.position.z,c=Math.cos(g.rotation.y),s=Math.sin(g.rotation.y),a=dx*c-dz*s,b=dx*s+dz*c;if(Math.abs(a)<2&&Math.abs(b)<.85&&Math.abs(P.p.y-g.position.y)<1.6)on=i});
  if(rcvWt>0)rcvWt-=dt;else{rcvS0+=dt*5;for(const q of RCVST)if(rcvM(S,N)<q&&rcvM(rcvS0,N)>=q){rcvS0=q;rcvWt=8;if(on>0)toast('小火車到站，停八秒')}if(rcvS0>N&&S>N)rcvS0-=N}
  rcvTr.forEach((g,i)=>{const s=rcvS0-i*4.1,a=rcvTk(s+1.2),b=rcvTk(s-1.2),x=X+(a[0]+b[0])/2,y=RCVG+(a[1]+b[1])/2,z=Z+(a[2]+b[2])/2;if(i===on&&g.visible){const mx=x-g.position.x,mz=z-g.position.z;if(Math.hypot(mx,mz)<2){P.p.x+=mx;P.p.z+=mz;if(rcvWt<=0){P.p.y=Math.max(P.p.y,y+.35);P.v.y=0}}if(rcvRd!==i&&rcvWt>0)toast('坐好了，小火車等一下就開')}g.visible=true;g.position.set(x,y,z);g.rotation.y=Math.atan2(b[2]-a[2],a[0]-b[0]);g.rotation.z=Math.atan2(a[1]-b[1],2.4)});rcvRd=on}
const RCVM1=[
 {k:'lasc',n:'拉斯科洞窟',h:'一萬七千年前的壁畫；沿著地上的燈走，最裡面有貓科動物室',u:-330,w:-300,g:RCVG,r:30,br:76,lod:1,a:[0,56]},
 {k:'post',n:'波斯托伊納鐘乳石洞',h:'小火車停站時站進車廂就能搭；再跟著燈走，繞一圈會回到車站',u:320,w:-290,g:RCVG,r:40,br:140,lod:1,a:[0,88]},
 {k:'icec',n:'冰島藍色冰洞',h:'洞口在冰河前緣的黑沙灘上；有天井的地方抬頭看',u:-320,w:290,g:RCVG,r:40,br:122,lod:1,a:[-2,112]},
 {k:'turd',n:'圖爾達鹽礦樂園',h:'入口館裡有兩道光柱：下到礦底有摩天輪，再往東走有地下湖',u:310,w:300,g:RCVG,r:60,br:98,lod:1,a:[-39,-57]}];
/* 蝙蝠嚮導：洞穴探險員 */
function rcvSpw(T,F){const u=P.p.x-THX,w=P.p.z-T.Z,n={};for(const m of mobs)n[m.type]=(n[m.type]||0)+1;const A=Math.random()*6.283,r=8+Math.random()*24,U=Math.floor(u+Math.cos(A)*r),W=Math.floor(w+Math.sin(A)*r),x=THX+U,z=T.Z+W;if(!loadedAt(x,z))return;let y=Math.floor(P.p.y)+4;for(let i=0;i<12&&!(SOLID[getBlock(x,y-1,z)]&&!SOLID[getBlock(x,y,z)]&&!SOLID[getBlock(x,y+1,z)]);i++)y--;const b=getBlock(x,y-1,z);if(!SOLID[b]||b===LEAVES||getBlock(x,y,z)!==AIR||getBlock(x,y+1,z)!==AIR)return;const t=F(U,W,b,y);if(!t||(n[t]||0)>=5)return;const m=spawnMob(t,x+.5,y+.05,z+.5);if(m){m.home=[x+.5,y,z+.5];if(t==='villager'){m.prof=PROFS[Math.random()*PROFS.length|0];m.R.mats[0].color.setHex([0xe07a20,0xd03030,0xe0c030,0x2a6ab0][Math.random()*4|0])}}}
const rcvLoot=()=>[[EMERALD,3,8,.6],[CART,1,1,.3],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]];
const rcvT=thmAdd({k:'cave1',real:1,H:208,n:'真實比例・歐洲地底奇觀',sn:'探洞頭燈',d:'1 格就是 1 公尺：史前壁畫、鐘乳石洞小火車、藍色冰洞和一百多公尺深的鹽礦樂園',in:'每個洞裡都有燈，跟著燈走就不會迷路',R:660,G:RCVG,sp:[0,8,0,0],fr:[4,2],fb:SANDSTONE,pad:4,col:rcvC1,trees:rcvT1,marks:RCVM1.filter(m=>RCVA[m.k]),
 zone:(u,w)=>{const y=P.p.y-RCVG,s=y<rcvG1(u,w)-3;return Math.hypot(u+320,w-290)<140?(s?'藍色冰洞':'瓦特納冰河'):Math.hypot(u-320,w+290)<170?(s?'波斯托伊納洞':'斯洛維尼亞喀斯特'):Math.hypot(u-310,w-300)<105?(y<-85?'特蕾莎礦':s?'魯道夫礦':'圖爾達'):Math.hypot(u+330,w+290)<80?(s?'拉斯科洞窟':'韋澤爾河谷'):'草原'},
 loot:rcvLoot,tick:rcvTick,clear:rcvOff,spawn(){rcvSpw(rcvT,(u,w,b)=>b===GRASS&&P.p.y>RCVG-2?(typeof MOBDEF.sheep!=='undefined'?'sheep':null):RCVM1.some(m=>Math.hypot(u-m.u,w-m.w)<m.br)?'villager':null)},
 onStamp(n,N){if(n===N){achieve('rcvone');if(survival())thmGive(DIAMOND,6);toast('四個洞都走過了！得到六顆鑽石',true)}},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},T=(c,...q)=>{g.fillStyle=c;g.beginPath();g.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=2)g.lineTo(q[i],q[i+1]);g.fill()};R('#2a2220',0,0,120,72);g.fillStyle='#8a6a48';g.beginPath();g.ellipse(60,44,54,30,0,0,7);g.fill();g.fillStyle='#c89a60';g.beginPath();g.ellipse(60,48,40,20,0,0,7);g.fill();for(const[x,h]of[[20,20],[34,14],[48,22],[74,16],[88,24],[102,14]])T('#d8c0a0',x-4,8,x+4,8,x,14+h);for(const[x,h]of[[28,14],[86,18],[98,10]])T('#e8d8c0',x-5,68,x+5,68,x,68-h);T('#ffffff',52,66,64,66,58,44);R('#e8b830',36,58,14,6);R('#c83a2a',28,57,8,7)}});
for(const m of rcvT.marks){m.nf=1;m.build=RCVA[m.k]}
ACHV.push(['rcvone','地底旅人','在真實比例的歐洲地底奇觀，每個洞都走到過']);
if(typeof rpFw!=='undefined')rpFw.set(rcvT,rcvF1);
/* ---------- 第二張圖 ---------- 地面 RCVH；韓松洞在一座石灰岩高原底下，洞高約 200 公尺 */
const RCVH=96;
/* 韓松洞的一段：入口斜坡→繩索谷→狗掌石筍→天坑一→伊甸園天坑→越南長城，[x,z,地面,半徑,洞高]。洞是東西向 */
const RCVV=[[-430,30,0,9,10],[-385,22,-12,16,24],[-340,10,-34,40,70],[-270,0,-52,60,130],[-190,-6,-56,70,170],[-100,0,-58,74,190],[-10,8,-44,72,196],[80,0,-40,70,180],[165,-8,-34,66,170],[235,0,-50,52,130],[280,0,-54,40,110]];
const RCVW=[[0,84,2,6,6],[0,60,0,6,6],[-8,42,-3,7,8],[-22,28,-6,9,11],[-34,8,-10,8,8],[-24,-12,-14,11,18],[-4,-18,-15,6,6],[16,-18,-16,12,12],[36,-14,-16,14,11],[58,2,-16,12,10],[64,30,-16,7,8],[60,60,-16,6,9],[60,86,-16,7,11]];/* 懷托摩：入口、墓穴廳、宴會廳、大教堂、碼頭、螢火蟲洞、水路出口 */
let rcvY=0;/* 0 草地 1 石灰岩 2 沙漠 3 馬爾他街道 4 河 */
/* 兩個天坑：洞頂塌掉、陽光照得進來 */
const rcvDl=(x,z)=>Math.min(Math.hypot((x+10)/46,(z-8)/40),Math.hypot((x-165)/54,(z+8)/44))+(rcvNs(x+600,z+600,11)-.5)*.22;
function rcvG2(u,w){rcvY=0;let h=4*rcvNs(u,w,50)*rcvS(20,70,Math.hypot(u,w));for(const[a,b,x,z]of[[-330,330,60,50],[330,-330+640,46,60],[330,60,30,30]]){const d=Math.hypot(Math.max(0,Math.abs(u-a)-x),Math.max(0,Math.abs(w-b)-z));if(d<24)h*=rcvS(0,24,d)}
  // 高原和旁邊的喀斯特尖峰
  const x=u,z=w+330,q=rcvS(-436,-330,x)*rcvS(430,330,x)*rcvS(-190,-120,z)*rcvS(180,112,z);if(q>.01){const n=rcvNs(u,w,44),m=rcvNs(u+300,w,17);h=Math.max(h,q*(122+34*n+22*m));if(h>9)rcvY=1}
  const ex=u+430,ez=w+300;if(rcvY===1&&Math.abs(ez)<13&&x<-424)h=Math.min(h,0);if(Math.hypot(u+452,w+300)<26){h=0;rcvY=0}
  // 懷托摩的山丘
  const a=u-330,b=w-310,g=30*rcvS(110,60,Math.hypot((a-16)*.95,(b-8)))*rcvS(88,66,b);if(g>h)h=g+(rcvNs(u,w,12)-.5)*3*rcvS(3,14,g);if(a>42&&a<78&&b>76&&b<150){h=Math.min(h,Math.round(-18*rcvS(17,9,Math.abs(a-60))*rcvS(150,132,b)));if(h<-16)rcvY=4}
  // 奈卡的沙漠
  if(u<-215&&w>190){rcvY=2;const r=46*rcvS(110,30,Math.hypot(u+330,(w-250)*1.2))*rcvS(290,266,w);h=Math.max(Math.min(h,2),r+rcvNs(u,w,14)*5*rcvS(2,12,r))}
  if(Math.abs(u-330)<46&&Math.abs(w-60)<44){rcvY=3;h=0}return Math.round(h)}
const rcvR2=(u,w)=>Math.abs(w)<=2&&Math.abs(u)<332||Math.abs(u+330)<=2&&w>0&&w<316||Math.abs(u-330)<=2&&w>0&&w<420&&!(w>370)||Math.abs(u+452)<=2&&w>-300&&w<0||Math.abs(w)<=2&&u<0&&u>-454||Math.abs(w+300)<=2&&u>-456&&u<-428;
const rcvKs=(x,y,z)=>{const n=rcvNs(x+z,y,9)+(hash(x,y,z)-.5)*.35;return n<.25?BXCO+2:n<.68?STONE:n<.9?BXCO+1:MOSSY};
/* 某一柱在哪個洞：1 韓松洞 2 懷托摩 */
function rcvW2(u,w){let x=u,z=w+330;if(Math.abs(x)<446&&Math.abs(z)<112&&rcvAt(RCVV,x,z,.12)){return 1}x=u-330;z=w-310;if(x>-56&&x<82&&z>-40&&z<96&&rcvAt(RCVW,x,z,.15))return 2;return 0}
function rcvC2(u,w,set){const G=RCVH,h=rcvG2(u,w),k=rcvY,t=Math.min(251+36,G+h),x=u,z=w+330;let c=rcvW2(u,w),f=rcvF,e=rcvC,D=rcvD,I=rcvI,q=rcvQ,dl=9;if(c===2&&k===4)c=0;set(0,BEDROCK);
  if(c===1){// 底部：河在最低的地方，兩邊是崩落的大石；天坑底下是叢林
    dl=rcvDl(x,z);const n=rcvNs(x+900,z,13);if(q>.3&&D>5)f+=Math.round(rcvS(.3,.95,q)*16*n+(rcvNs(x,z+70,5)-.5)*5*rcvS(.3,.6,q));if(x>210)f=rcvF;if(dl<1){const b=Math.round(26*Math.pow(1-Math.min(1,dl),.7));f=Math.max(f,Math.min(rcvF+b,f+b));e=999}else if(dl<1.5&&e>rcvF+60)e+=Math.round((1.5-dl)*24);e=Math.max(e,f+4);if(x<-330)e=Math.min(e,rcvC)}
  const lo=c?G+f:999,hi=c?G+e:-1,R=k===1?rcvKs:null;
  for(let y=1;y<=t;y++){if(y>lo&&y<hi)continue;if(c&&(y<=lo&&y>lo-3||y>=hi&&y<hi+3))set(y,c===1?rcvKs(u,y,w):rcvDp(u,y,w));else if(R)set(y,R(u,y,w));else if(k===2)set(y,y<t-4?STONE:h>5?(rcvM(y+Math.round(rcvNs(u,w,20)*4),6)<2?TERRA+1:SANDSTONE):SAND);else if(k===3)set(y,y<t?SANDSTONE:BXCO+1);else set(y,y<t-3?STONE:y<t?DIRT:GRASS)}
  if(!c||hi<=t){if(k===1)set(t,hash(u>>1,3,w>>1)<.62?GRASS:rcvKs(u,t,w));else if(k===4){set(t,SAND);for(let y=t+1;y<=G-16;y++)set(y,WATER)}else if(rcvR2(u,w))set(t,hash(u,1,w)<.6?COBBLE:SANDSTONE);else if(k===2){if(hash(u,4,w)<.006&&h<3)for(let i=1;i<=3;i++)set(t+i,CACTUS)}else if(k===0&&hash(u,4,w)<.12)set(t+1,TALLGRASS)}
  if(c===1){const jg=dl<1;if(jg){set(lo,hash(u,1,w)<.8?GRASS:MOSS);if(hash(u,4,w)<.3)set(lo+1,TALLGRASS)}
    else if(D<2.2&&I<8)set(lo,hash(u,1,w)<.6?SAND:BXCO+1);else if(I>1&&I<4&&D>5&&D<11&&z>0){set(lo,WATER);set(lo-1,SAND);set(lo+1,AIR)}
    else if(q>.35&&hash(u,9,w)<.02)set(lo+1,DRIPU);if(dl>1.5){const g=rcvNs(u+300,w+90,3);if(g>.76){const H=e-f,L=Math.min(H>>1,Math.round((g-.74)*H*.9));for(let i=1;i<=L;i++)set(hi-i,rcvDp(u,i,w))}}}
  if(c===2){if(I>=6&&f<=-16){for(let y=lo;y>lo-2;y--)set(y,WATER);set(lo-2,STONE)}else if(D<1.8)set(lo,PALE);const H=e-f,m=hash(u,8,w);if(I>6){if(D<1&&(x+z)%9===0&&I<12)set(lo-1,SEALAN)}else if(H>5&&m>.62){const L=Math.min(H-4,1+Math.floor(hash(u,7,w)*4));for(let i=1;i<=L;i++)set(hi-i,i===L?DRIPD:i&1?CALCITE:PALE)}else if(D>3&&hash(u,9,w)<.09)set(lo+1,DRIPU)}}
function rcvTree(put,x,y,z,H,r){for(let i=1;i<=H;i++)put(x,y+i,z,LOG,1);for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)for(let c=-1;c<=2;c++)if(a*a+b*b+c*c*4<=r*r+.5&&(a||b||c>0)&&hash(x+a,y+c,z+b)<.93)put(x+a,y+H+c,z+b,LEAVES)}
function rcvT2(u,w,put){const q=hash(u,3,w);if(q>.03)return;const x=u,z=w+330;if(Math.abs(x)<240&&Math.abs(z)<90){const c=rcvW2(u,w),f=rcvF,D=rcvD;if(c===1&&rcvDl(x,z)<.92&&D>3.2){// 天坑裡的叢林，樹高可達 30 公尺；從地面往上找
      const dl=rcvDl(x,z),n=rcvNs(x+900,z,13);let F=f;if(rcvQ>.3&&D>5)F+=Math.round(rcvS(.3,.95,rcvQ)*16*n+(rcvNs(x,z+70,5)-.5)*5*rcvS(.3,.6,rcvQ));F=F+Math.round(26*Math.pow(1-Math.min(1,dl),.7));if(q<.022)rcvTree(put,u,RCVH+F,w,8+Math.floor(hash(u,6,w)*17),q<.008?4:3);return}if(c===1&&rcvDl(x,z)<1.3)return}
  if(q>.009)return;const h=rcvG2(u,w),k=rcvY;if(k>1||h<0||rcvR2(u+2,w)||rcvR2(u-2,w)||rcvR2(u,w+2)||rcvR2(u,w-2)||Math.hypot(u,w)<14||Math.hypot(u-330,w-400)<22||Math.hypot(u+438,w+300)<30||Math.hypot(u-395,w-430)<30)return;if(k===1&&rcvDl(x,z)<1.15&&Math.abs(z)<80)return;rcvTree(put,u,RCVH+h,w,5+Math.floor(hash(u,6,w)*4),3)}
const rcvF2=(u,w)=>{const h=rcvG2(u,w);return[h,rcvY===1?(hash(u>>3,1,w>>3)<.6?GRASS:STONE):rcvY===2?(h>5?TERRA+1:SAND):rcvY===3?SANDSTONE:GRASS,rcvY===1?STONE:rcvY===2?SANDSTONE:DIRT]};
const RCVE={};
/* ---------- 奈卡水晶洞 ---------- 洞約 27～30 公尺長、9～10 公尺寬，最長的水晶約 11～12 公尺；真的在地下 300 公尺，這裡在 60 公尺 */
RCVE.naic=p=>{// 原點 (-330,310)，坑口在北邊山腳
  const R=(x,y,z)=>{const h=hash(x,y,z);return h<.5?BXCO+12:h<.8?TERRA+0:h<.93?STONE:IRON};
  // 礦場：井架、辦公室、礦堆
  p.box(-12,0,-14,20,0,22,BXCO+2);p.box(-12,1,-14,20,8,22,AIR);for(const x of[-4,4])for(const z of[-4,4])for(let y=1;y<=17;y++)p(x+(y>12?-Math.sign(x):0),y,z+(y>12?-Math.sign(z):0),IRONBLK);for(const y of[6,12])for(let i=-4;i<=4;i++)for(const s of[-4,4]){p(i,y,s,IRONBLK);p(s,y,i,IRONBLK)}for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++)if(a*a+b*b<14&&a*a+b*b>6)p(0,18+a,b,BXCO+5);p.box(-3,17,-3,3,17,3,IRONBLK);p(0,17,0,AIR);
  for(let y=-62;y<=0;y++)for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const e=Math.abs(a)===2||Math.abs(b)===2;p(a,y,b,e?(y===0?BXCO+2:R(a,y,b)):a||b?(y===-62?BXCO+2:AIR):GLIFT)}for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])p(a,0,b,BXCO+2);p(0,1,0,AIR);for(let y=-52;y<0;y+=9)p(1,y,1,LANTERN),p(1,y+1,1,CHAIN);
  for(let x=10;x<=18;x++)for(let z=6;z<=14;z++){const e=x===10||x===18||z===6||z===14;for(let y=0;y<=5;y++)p(x,y,z,y===5?BXCO+1:y&&!e?AIR:y===0?PALE:x===10&&z===10&&y<4?AIR:y===2&&(x+z)%3?GLASS:SANDSTONE)}p(17,4,10,LANTERN);p(17,1,7,CRAFT);
  // 巷道：岔路一條通往準備室和水晶洞，一條通往劍之洞
  const T=(x0,x1,z0,z1,y)=>{const lx=x1-x0>z1-z0;for(let x=x0-1;x<=x1+1;x++)for(let z=z0-1;z<=z1+1;z++)for(let k=0;k<=5;k++){const i=x>=x0&&x<=x1&&z>=z0&&z<=z1;Q.push([x,y+k,z,i&&k&&k<5?AIR:k===0&&i?BXCO+2:R(x,k,z)])}if(lx)for(let x=x0+3;x<=x1;x+=7)Q.push([x,y+4,z0,LANTERN]);else for(let z=z0+3;z<=z1;z+=7)Q.push([x0,y+4,z,LANTERN])},Q=[];
  T(-1,1,2,20,-62);T(-24,24,18,21,-62);T(22,24,21,34,-62);T(-24,-22,21,30,-62);const q=Q.filter(v=>v[3]!==AIR&&v[3]!==LANTERN),o=Q.filter(v=>v[3]===AIR),l=Q.filter(v=>v[3]===LANTERN);for(const v of[...q,...o,...l])p(...v);for(let x=-22;x<=22;x++)p(x,-61,20,RAIL);for(let x=-1;x<=1;x++)for(let z=1;z<=2;z++)for(let y=-61;y<=-58;y++)p(x,y,z,AIR);// 光柱到巷道的開口

  // 準備室：冷卻衣和紅色鐵門
  p.box(18,-62,30,28,-62,37,BXCO+1);p.box(18,-61,31,28,-57,36,AIR);for(let x=17;x<=29;x++)for(let z=30;z<=37;z++)for(let y=-62;y<=-56;y++){const e=x===17||x===29||z===30||z===37||y===-56;if(e&&!(z===30&&x>=22&&x<=24&&y>-62&&y<-57)&&!(z===37&&Math.abs(x-23)<2&&y>-62&&y<-57))p(x,y,z,z===37&&Math.abs(x-23)===2?BXCO+4:BXCO)}for(const x of[19,20,26,27]){p(x,-61,36,BXCO+5);p(x,-60,36,BXCO+5);p(x,-59,36,BXCO+1)}p(19,-57,33,MLAMP);p(27,-57,33,MLAMP);
  // 水晶洞：橢圓形的洞，地面有高低
  const X=23,Z=52,F=-62;for(let a=-17;a<=17;a++)for(let b=-15;b<=15;b++)for(let c=-3;c<=13;c++){const d=Math.hypot(a/6.2,(c-3.5)/6.6,b/14.6)+(hash((X+a)>>1,c>>1,(Z+b)>>1)-.5)*.12;if(d<1)p(X+a,F+c,Z+b,c<(Math.abs(a)>4?2:Math.abs(a)>2?1:1)?BXCO+12:AIR);else if(d<1.25&&!(b<-13&&Math.abs(a)<2&&c>0&&c<5))p(X+a,F+c,Z+b,hash(a,c,b)<.13?CALCITE:R(a,c,b))}
  for(let z=37;z<=65;z++)for(let a=-1;a<=1;a++){p(X+a,F,z,BXCO+12);if(z<41)for(let y=1;y<=4;y++)p(X+a,F+y,z,AIR)}
  // 大水晶是斜的六角柱，方塊做不出來，用模型：見 RCVXT。這裡只長小水晶
  for(let i=0;i<46;i++){const s=i%2?1:-1,x=X+s*(3+Math.floor(hash(i,1,1)*3)),z=Z-12+Math.floor(hash(i,2,1)*25),h=1+Math.floor(hash(i,3,1)*3);for(let y=1;y<=h+1;y++)if(y<=Math.min(h,2)-(i%3===0?1:0))p(x,F+y,z,CALCITE)}
  for(let z=39;z<=64;z++)for(let a=-1;a<=1;a++)for(let y=1;y<=3;y++)p(X+a,F+y,z,AIR);p(X+2,F+1,41,LANTERN);p(X-2,F+1,54,LANTERN);p(X+2,F+1,63,LANTERN);
  // 劍之洞：較淺、水晶小很多
  for(let a=-6;a<=6;a++)for(let b=0;b<=20;b++)for(let c=0;c<=7;c++){const d=Math.hypot(a/5,(c-2.5)/4.6,(b-9)/9.6);if(d<1)p(-23+a,F+c,30+b,c<1?BXCO+12:AIR);else if(d<1.4&&!(b<2&&Math.abs(a)<2&&c>0&&c<5))p(-23+a,F+c,30+b,hash(a,c,b)<.4?CALCITE:R(a,c,b))}for(let a=-1;a<=1;a++)for(let b=0;b<=2;b++)for(let c=1;c<=4;c++)p(-23+a,F+c,30+b,AIR);for(let i=0;i<60;i++){const a=(i%2?1:-1)*(2+Math.floor(hash(i,1,2)*3)),b=2+Math.floor(hash(i,2,2)*14);if(Math.hypot(a/5,(b-9)/9.6)<.85){p(-23+a,F+1,30+b,CALCITE);if(i===20||i===41)p(-23+a,F+2,30+b,LANTERN)}}
  p.chest(X,F+1,64,4,2);p.chest(-23,F+1,45,4,1);p.chest(27,F+1,32,5,1)};
/* ---------- 韓松洞 ---------- 高約 200、寬約 150 公尺；真的長 9 公里，這裡做 700 公尺的一段 */
function rcvVf(x,z){let c=rcvAt(RCVV,x,z,.12);if(!c)return null;let f=rcvF;const n=rcvNs(x+900,z,13),q=rcvQ,D=rcvD;if(q>.3&&D>5)f+=Math.round(rcvS(.3,.95,q)*16*n+(rcvNs(x,z+70,5)-.5)*5*rcvS(.3,.6,q));if(x>210)f=rcvF;const dl=rcvDl(x,z);if(dl<1)f+=Math.round(26*Math.pow(1-Math.min(1,dl),.7));return f}
RCVE.sond=p=>{// 原點 (0,-330)，入口在西邊
  // 沿路的燈和探險隊的繩索柱
  let k=0;rcvWk(RCVV.slice(0,10),11,(x,z,y,dx,dz)=>{const s=k++%2?1:-1,X=Math.round(x-dz*3*s),Z=Math.round(z+dx*3*s),f=rcvVf(X,Z);if(f==null)return;p(X,f+1,Z,FENCE);p(X,f+2,Z,FENCE);p(X,f+3,Z,LANTERN)});
  // 狗掌石筍：約 70 公尺高，層層疊疊往上收
  for(let y=-62;y<=14;y++){const t=(y+62)/76,r=17*Math.pow(1-t,.8)+3+Math.sin(y*.55)*1.3+Math.sin(y*.17)*1.5;p.disc(-190+Math.sin(y*.08)*2,y,30,r,(x,Y,z)=>rcvM(y,5)===0?PALE:hash(x,y,z)<.5?DSTONE:SANDSTONE,Math.max(0,r-3))}for(const[a,b,h,r]of[[-14,-8,34,5],[12,-10,42,5],[18,8,26,6],[-18,10,22,6]])for(let y=-62;y<=-62+h;y++)p.disc(-190+a,y,30+b,r*(1-(y+62)/h*.7)+Math.sin(y*.6)*.7+.6,rcvM(y,5)===0?PALE:DSTONE);
  // 大石筍群、石灰華梯田和洞穴珍珠
  for(let i=0;i<30;i++){const x=-300+hash(i,1,7)*470,z=(hash(i,2,7)<.5?-1:1)*(18+hash(i,3,7)*34),f=rcvVf(Math.round(x),Math.round(z));if(f==null||rcvDl(x,z)<1.1||Math.hypot(x+190,z-30)<34)continue;const h=6+Math.floor(hash(i,4,7)*24),r=2+h*.09;for(let y=-1;y<=h;y++)p.disc(x,f+y,z,r*(1-y/h*.75)+Math.sin(y*.9)*.4,rcvM(y,4)===0?PALE:DSTONE)}
  for(let a=0;a<5;a++){const X=-104+a*9,Z=-22,f=rcvVf(X,Z);if(f==null)continue;p.disc(X,f+1,Z,4.4,PALE);p.disc(X,f+1,Z,3.2,a%2?WATER:SAND);if(!(a%2))for(let i=0;i<8;i++)p(X-2+i%4,f+2,Z-1+(i>>2),i%3?BXWA:AIR)}
  // 營地：第一個天坑前的沙地
  for(let i=0;i<9;i++){const X=-72+i%5*4,Z=12+(i/5|0)*5,f=rcvVf(X,Z);if(f!=null){p(X,f,Z,SAND);p(X,f+1,Z,TENT)}}{const f=rcvVf(-64,8);p(-64,f,8,COBBLE);p(-64,f+1,8,CAMPFIRE)}
  // 越南長城：查到的高度約 61 公尺（200 英尺）；攀登梯加上繩索
  for(let z=-54;z<=54;z++)for(let y=-62;y<=9;y++){const o=Math.round(rcvNs(z+200,y+200,8)*5+Math.sin(z*.5)*1.2),X=262+o-Math.round((y+54)*-.06);if(!rcvAt(RCVV,262,z,.12)||y>rcvC)continue;for(let a=0;a<4;a++)p(X+a,y,z,rcvM(z+Math.round(y*.2),7)<2?DSTONE:hash(z,y,a)<.5?SANDSTONE:PALE)}
  for(let y=-53;y<=9;y++)for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)p(258+a,y,b,a===0&&b===0?GLIFT:y===-53?PALE:AIR);for(let y=-52;y<=9;y+=8)for(const b of[-2,2]){p(258,y,b,IRONBLK);p(258,y+1,b,LANTERN)}for(let x=256;x<=284;x++)for(let z=-6;z<=6;z++){if(x<260&&Math.abs(z)<2)continue;p(x,9,z,x<260?BXWD+9:PALE);for(let y=10;y<=15;y++)p(x,y,z,AIR)}for(let y=10;y<=13;y++)p(258,y,0,AIR);for(let x=257;x<=259;x++)for(const z of[-1,0,1])if(x!==258||z)p(x,9,z,BXWD+9);
  for(let z=-6;z<=6;z++)p(284,10,z,FENCE);for(let x=266;x<=284;x++)for(const z of[-6,6])p(x,10,z,FENCE);p(270,10,-5,LANTERN);p(278,10,5,LANTERN);p.box(282,10,-1,282,10,1,TENT);
  // 入口牌和背包架
  p.box(-452,1,-4,-452,2,-4,LOG);p.box(-454,3,-4,-450,4,-4,BXWD+1);for(let i=0;i<5;i++)p(-458+i*2,1,24,BXCO+[4,5,6,9,7][i]);
  p.chest(280,10,0,0,2);{const f=rcvVf(-60,-6);p.chest(-60,f+1,-6,4,2);const g=rcvVf(-10,14);p.chest(-10,g+1,14,5,1)}};
/* ---------- 懷托摩螢火蟲洞 ---------- 大教堂高 18、豎井 16、螢火蟲洞約 30×10 */
RCVE.wait=p=>{// 原點 (330,310)，入口在南邊
  rcvLt(p,RCVW.slice(0,8),9,.15,1);
  // 遊客中心：木格子的拱形屋頂
  for(let x=-22;x<=22;x++)for(let z=88;z<=106;z++){const y=Math.round(9*Math.sqrt(1-(x/23)*(x/23)))+1;p(x,0,z,rcvM(x,5)===0?BXWD+1:PALE);for(let k=1;k<=9;k++)p(x,k,z,AIR);if((x+z)%4===0||(x-z+80)%4===0||z===88||z===106)p(x,y,z,BXWD+1);else p(x,y,z,GLASS);if(Math.abs(x)===22)p(x,1,z,(z&3)?AIR:BXWD+1)}for(let z=84;z<=88;z++)for(let x=-3;x<=3;x++)p(x,z<86?1:0,z,PALE);
  // 豎井（Tomo）：16 公尺，連接上下兩層
  for(let y=-14;y<=3;y++)p.disc(-34,y,24,3.4,(x,Y,z)=>{const d=Math.hypot(x+34,z-24);return d>2.4?rcvDp(x,y,z):y===-14?PALE:AIR});for(let x=-34;x<=-28;x++)for(let y=-6;y<=-3;y++)p(x,y,24,y===-6?PALE:AIR);p.lad(-34,-13,-6,22,0);for(let y=-13;y<=-7;y++)p(-34,y,21,PALE);for(let z=10;z<=24;z++)for(let x=-35;x<=-33;x++)for(let y=-14;y<=-10;y++){if(z>21&&y>-14)continue;if(y===-14)p(x,y,z,PALE)}p(-32,-12,24,LANTERN);
  // 大教堂：高 18 公尺，管風琴形的石柱
  for(let a=0;a<9;a++){const t=Math.PI*.7+a*.22,x=Math.round(-24+Math.cos(t)*8),z=Math.round(-12+Math.sin(t)*8);if(rcvAt(RCVW,x,z,.15))for(let y=rcvF+1;y<=Math.min(rcvC,rcvF+5+(a*5)%8);y++)p(x,y,z,a%2?CALCITE:PALE)}
  // 碼頭和小船；繩子拉著船走，天花板全是螢火蟲
  for(let x=8;x<=15;x++)for(let z=-21;z<=-15;z++)if(rcvAt(RCVW,x,z,.15)){p(x,-16,z,BXWD+9);for(let y=-15;y<=-13;y++)p(x,y,z,AIR)}p(8,-15,-20,LANTERN);for(const[x,z]of[[20,-18],[48,-4]]){for(let a=-3;a<=3;a++)for(let b=-1;b<=1;b++)if(rcvAt(RCVW,x+a,z+b,.15))p(x+a,-16,z+b,Math.abs(a)===3||b?BXWD+1:BXWD+9)}
  rcvWk(RCVW.slice(7),2,(x,z)=>{if(rcvAt(RCVW,x,z,.15)&&rcvC-rcvF>6){for(let k=0;k<3;k++){const a=x+Math.round(hash(x,k,z)*8-4),b=z+Math.round(hash(z,k,x)*8-4);if(rcvAt(RCVW,a,b,.15)&&rcvC-rcvF>5)p(a,rcvC-1,b,DRIPD)}}});
  // 水路旁的步道：不搭船也能走出去
  rcvWk(RCVW.slice(7),1,(x,z,y,dx,dz)=>{for(const s of[4,5]){const a=Math.round(x+dz*s*.9),b=Math.round(z-dx*s*.9);if(!rcvAt(RCVW,a,b,.15))continue;const f=Math.round(y)+1;p(a,f-1,b,STONE);p(a,f,b,PALE);for(let k=1;k<=3;k++)p(a,f+k,b,AIR)}});
  // 出口平台和回地面的階梯
  for(let i=0;i<=18;i++)for(let a=0;a<=2;a++){const f=-15+Math.min(15,i);p(66+i,f,90+a,PALE);for(let y=1;y<=5;y++)p(66+i,f+y,90+a,AIR);for(let y=-18;y<f;y++)p(66+i,y,90+a,STONE);if(i%5===2){p(66+i,f+1,89,FENCE);p(66+i,f+2,89,LANTERN)}}p.disc(85,0,91,3,PALE);for(let y=1;y<=4;y++)p.disc(85,y,91,3,AIR);for(let x=60;x<=67;x++)for(let z=84;z<=92;z++){if(x<64)continue;p(x,-15,z,PALE);p(x,-16,z,STONE);for(let y=-14;y<=-9;y++)p(x,y,z,AIR)}
  if(rcvAt(RCVW,-26,-16,.15))p.chest(-26,rcvF+1,-16,5,2);p.chest(12,-15,-20,5,1);p.chest(86,1,92,0,1)};
/* ---------- 哈爾薩夫列尼地下宮殿 ---------- 三層、約 500 平方公尺，最深的房間在路面下 10.6 公尺 */
RCVE.hypo=p=>{// 原點 (330,60)
  const S=(x,y,z)=>{const h=hash(x,y,z);return h<.78?SANDSTONE:PALE},Q=[];
  // 圓形的石室：先挖房間，最後再挖門，門才不會被別的牆蓋住
  const O=(x,z,rx,rz,y,h)=>{for(let a=-Math.ceil(rx);a<=Math.ceil(rx);a++)for(let b=-Math.ceil(rz);b<=Math.ceil(rz);b++){const d=Math.hypot(a/rx,b/rz);if(d<=1){p(x+a,y,z+b,PALE);for(let k=1;k<=h+1;k++)if(k<=h-(d>.75?1:0))p(x+a,y+k,z+b,AIR)}}},D=(x0,x1,z0,z1,y,y1=y)=>{const n=Math.max(x1-x0,z1-z0,1);for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const t=x1-x0>z1-z0?(x-x0)/n:(z-z0)/n,f=Math.round(rcvL(y,y1,t));p(x,f,z,PALE);for(let k=1;k<=3;k++)p(x,f+k,z,AIR)}};
  for(let x=-20;x<=20;x++)for(let z=-20;z<=20;z++)for(let y=-13;y<=-1;y++)p(x,y,z,S(x,y,z));
  // 上層（-3 左右）：天然洞加上旁邊的墓室
  O(0,8,5,4,-4,3);O(-9,9,3.4,3,-4,3);O(9,9,3.4,3,-4,3);O(-9,2,3,2.6,-4,3);O(10,2,2.6,2.6,-4,3);D(-7,-4,8,9,-4);D(4,7,8,9,-4);D(-9,-8,4,7,-4);D(9,10,4,7,-4);
  // 中層（-8）：主廳、至聖所、神諭室、裝飾室
  O(0,-4,4.6,4.6,-8,4);O(0,-13,3.6,3.2,-8,4);O(-11,-6,3,4.6,-8,3);O(-12,4,2.4,2.8,-8,3);O(11,-6,3.4,3.4,-8,3);O(11,3,2.4,2.4,-8,3);D(-9,-4,-5,-4,-8);D(4,9,-5,-4,-8);D(-12,-11,-3,2,-8);D(10,11,-4,2,-8);D(0,1,-11,-7,-8);D(0,1,0,6,-8,-4);
  // 下層：地面在 -11（路面下約 10.6 公尺），四邊各有一個凹室；從至聖所走七階下去
  O(9,-14,3.4,3.2,-12,4);for(const[a,b]of[[4,0],[-4,0],[0,3],[0,-4]])O(9+a,-14+b,1.6,1.6,-12,2);D(2,6,-14,-13,-8,-12);
  // 牛角形的門框、假窗和紅赭石的螺旋
  const T=(x,z,y,ax)=>{for(const s of[-2,2])for(let k=1;k<=4;k++)p(ax?x:x+s+(s<0?0:1),y+k,ax?z+s+(s<0?0:1):z,PALE);for(let s=-2;s<=3;s++)p(ax?x:x+s,y+4,ax?z+s:z,CALCITE)};T(0,-9,-8,0);T(-7,-5,-8,1);T(6,-5,-8,1);
  for(const[x,z,y]of[[-3,10,-3],[3,10,-3],[-11,10,-3],[11,10,-3],[-10,1,-3],[11,1,-3],[-3,-6,-7],[3,-2,-7],[-2,-14,-7],[2,-14,-7],[-10,-8,-7],[-12,5,-7],[12,-7,-7],[11,4,-7],[7,-15,-11],[11,-13,-11]])p(x,y,z,LANTERN);p(-10,-7,-4,BXSL+9);
  // 地面的展館：白牆、鐵欄杆；裡面有階梯往下
  for(let x=-9;x<=9;x++)for(let z=10;z<=24;z++){const e=Math.abs(x)===9||z===10||z===24;p(x,0,z,PALE);for(let y=1;y<=6;y++)p(x,y,z,y===6?BXCO:e?(z===24&&Math.abs(x)<2&&y<4?AIR:z===24&&y>1&&y<4&&Math.abs(x)%3?GLASS:SANDSTONE):AIR)}for(let i=0;i<=4;i++)for(let x=-1;x<=1;x++)for(let y=-i;y<=3-(i>2?i:0);y++)p(x,y,17-i*1,y===-i?PALE:AIR);D(-1,1,11,13,-4);for(const s of[-2,2])for(let z=12;z<=17;z++)p(s,1,z,FENCE);p(-7,4,22,LANTERN);p(7,4,22,LANTERN);p(-6,1,12,BXSL+9);
  // 旁邊的馬爾他街屋：蜂蜜色石牆、彩色木陽台
  for(const[X,Z,s]of[[-32,-28,1],[-20,-28,1],[-8,-28,1],[4,-28,1],[16,-28,1],[-32,34,-1],[-20,34,-1],[-8,34,-1],[6,34,-1],[18,34,-1]]){const H=8+(hash(X,1,Z)*4|0),c=BXCO+[4,7,9,12,6][(X+40)/4%5|0];for(let x=0;x<11;x++)for(let z=-5;z<=5;z++)for(let y=0;y<=H+1;y++){const e=x===0||x===10||Math.abs(z)===5,f=z===5*s;p(X+x,y,Z+z,y===H+1?(e?SANDSTONE:AIR):y===H||y===0||y===4?PALE:!e?AIR:f&&x>=4&&x<=6&&y<4?(x===5&&y<3?AIR:SANDSTONE):f&&(x===2||x===8)&&(y%4===2)?GLASS:hash(X+x,y,Z+z)<.8?SANDSTONE:PALE)}for(let x=3;x<=7;x++)for(let y=5;y<=7;y++)p(X+x,y,Z+6*s,y===6&&x%2===0?GLASS:c)}
  p.chest(9,-11,-17,5,2);p.chest(-12,-7,6,4,1);p.chest(10,-3,10,4,1)};
/* ---------- 第二張圖的模型 ---------- 斜的大水晶、螢火蟲、赭石螺旋；離開世界時收掉 */
/* 水晶洞 [從, 到, 半徑]，相對水晶洞中心 (23,-62,52)。最長的一根約 11.4 公尺、直徑 1 公尺出頭；其他是照照片的感覺排的 */
const RCVXT=[[[-5,.2,-7],[4.2,7.6,-1],.55],[[5,.4,-9],[-4,8.6,-6.5],.5],[[-4.6,.3,1],[3.8,8.8,3.6],.6],[[5,.6,3],[-3.6,9.4,6.4],.5],[[-5,.4,9.5],[2.6,8.2,5.5],.55],[[4.4,.2,11],[-2.4,8.4,9.6],.45],[[-4.8,1,-2.4],[-2.2,9,-4.2],.4],[[5,.4,-3.2],[4,9.6,.4],.42],[[-3.4,8.8,12],[-2.2,.2,8.8],.4],[[4.2,8.2,-11.4],[4.6,.2,-8],.35],[[-5.2,2.6,-10],[4.8,5,-12.2],.38],[[5.2,3,7.4],[-5,5.4,10.8],.45],[[-5.4,.3,4.6],[-3.4,6.2,6.4],.35],[[4.8,.2,.2],[2.8,6.6,1.6],.33],[[-5,4.4,-5.6],[5,6.4,-8.6],.4],[[3,.2,-11.8],[2,4.8,-13],.3]];
let rcvG3=null,rcvWm=null,rcvW3=0;
function rcvOn2(){const G=rcvG3=new rcvH3.Group(),X=THX,Y=RCVH,Z=rcvU.Z,V=(a)=>new rcvH3.Vector3(...a),M=new rcvH3.MeshLambertMaterial({color:0xf2f0e6,emissive:0x3c3f3a,transparent:true,opacity:.9}),U=new rcvH3.Vector3(0,1,0);scene.add(G);
  const fl=g=>{const n=g.toNonIndexed();n.computeVertexNormals();g.dispose();return n},cr=(a,b,r,ox,oy,oz)=>{const A=V(a),B=V(b),d=B.clone().sub(A),L=d.length();d.normalize();const g=new rcvH3.Group(),c=new rcvH3.Mesh(fl(new rcvH3.CylinderGeometry(r,r*1.06,L-r*2,6,1,true)),M),t=new rcvH3.Mesh(fl(new rcvH3.ConeGeometry(r,r*2,6,1,true)),M);t.position.y=L/2;c.position.y=0;g.add(c,t);g.position.copy(A).addScaledVector(d,L/2-r);g.position.x+=X+ox;g.position.y+=Y+oy;g.position.z+=Z+oz;g.quaternion.setFromUnitVectors(U,d);G.add(g)};
  for(const[a,b,r]of RCVXT)cr(a,b,r,-330+23.5,-61,310+52.5);
  // 牆腳一叢叢的小水晶；劍之洞的水晶細而短
  for(let i=0;i<70;i++){const s=i%2?1:-1,x=s*(3.6+hash(i,1,3)*1.6),z=-12+hash(i,2,3)*24,l=.8+hash(i,3,3)*2.2;cr([x,.1,z],[x-s*(hash(i,4,3)-.2)*l*.8,l,z+(hash(i,5,3)-.5)*l],.09+hash(i,6,3)*.13,-306.5,-61,362.5)}
  for(let i=0;i<90;i++){const a=hash(i,1,4)*6.283,x=Math.cos(a)*(2.6+hash(i,2,4)*1.6),z=Math.sin(a)*(5.5+hash(i,3,4)*2.6),l=.4+hash(i,4,4)*1.2;if(z<-5&&Math.abs(x)<2)continue;cr([x,.05,z],[x+(hash(i,5,4)-.5)*l,l,z+(hash(i,6,4)-.5)*l],.05+hash(i,7,4)*.06,-330-22.5,-61,310+39.5)}
  // 螢火蟲：洞頂每平方公尺幾隻，藍綠色的光點，底下垂著黏絲
  const Q=[[],[]],T=[];for(let x=-6;x<76;x++)for(let z=-34;z<79;z++){if(!rcvAt(RCVW,x,z,.15)||rcvI<6)continue;const C=rcvC,n=rcvI<8?2:5,I=rcvI;for(let k=0;k<n;k++){const a=x+hash(x,k,z),b=z+hash(z,k+9,x),c=C-.06-hash(x,k+20,z)*.12;Q[k&1].push(X+330+a,Y+c,Z+310+b);if(k<2&&I>7)T.push(X+330+a,Y+c,Z+310+b,X+330+a,Y+c-.15-hash(x,k+30,z)*.3,Z+310+b)}}
  rcvWm=Q.map(q=>{const g=new rcvH3.BufferGeometry();g.setAttribute('position',new rcvH3.Float32BufferAttribute(q,3));const m=new rcvH3.Points(g,new rcvH3.PointsMaterial({color:0x7cf4ff,size:.13,transparent:true,opacity:1,depthWrite:false,fog:false}));G.add(m);return m});
  {const g=new rcvH3.BufferGeometry();g.setAttribute('position',new rcvH3.Float32BufferAttribute(T,3));G.add(new rcvH3.LineSegments(g,new rcvH3.LineBasicMaterial({color:0x4a9aac,transparent:true,opacity:.35})))}
  // 神諭室天花板的赭石螺旋：示意，不是照原圖描的
  const c=document.createElement('canvas');c.width=256;c.height=384;const g=c.getContext('2d');g.strokeStyle='#8e2f1c';g.lineCap='round';const sp=(x,y,R,d)=>{g.lineWidth=5;g.beginPath();for(let t=0;t<14;t+=.2){const r=t/14*R,a=t*d;g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}g.stroke()};sp(80,70,44,1);sp(180,120,50,-1);sp(84,190,48,-1);sp(178,250,46,1);sp(90,310,44,1);g.lineWidth=5;g.beginPath();g.moveTo(130,20);g.bezierCurveTo(100,120,160,200,128,370);g.stroke();g.globalCompositeOperation='destination-out';for(let i=0;i<300;i++){g.globalAlpha=.3+hash(i,4,2)*.4;g.beginPath();g.arc(hash(i,1,2)*256,hash(i,2,2)*384,1+hash(i,3,2)*4,0,7);g.fill()}
  const s=new rcvH3.Mesh(new rcvH3.PlaneGeometry(4,6),new rcvH3.MeshBasicMaterial({map:new rcvH3.CanvasTexture(c),transparent:true,depthWrite:false,side:rcvH3.DoubleSide,color:0xc8c0b8}));s.rotation.x=Math.PI/2;s.position.set(X+330-10.5,Y-4.03,Z+60-5.5);G.add(s)}
/* 韓松洞有七百公尺長，遠的那段還沒載入：用粗略的洞壁補上，才不會看到天空。借遠景的材質，載入的範圍會自動讓開 */
let rcvFr=null;
function rcvFar(){const st=5,x0=-425,z0=-95,nx=144,nz=39,A=[],id=(i,j)=>j*nx+i;for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=x0+i*st,z=z0+j*st,f=rcvVf(x,z);let c=0;if(f!=null){c=rcvC;const d=rcvDl(x,z);if(d<1.5&&d>=1)c+=(1.5-d)*24}A.push(f==null?null:[f,Math.max(c,f+4),rcvDl(x,z)])}
  const V=[],P0=[],C=[],X=[];for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){let a=A[id(i,j)];if(!a){let n=0,m=0;for(let b=-1;b<=1;b++)for(let d=-1;d<=1;d++){const q=i+d>=0&&i+d<nx&&j+b>=0&&j+b<nz&&A[id(i+d,j+b)];if(q){n++;m+=q[0]*.6+q[1]*.4}}a=n?[m/n,m/n,rcvDl(x0+i*st,z0+j*st),1]:null}V.push(a)}
  for(const top of[0,1]){const o=P0.length/3;V.forEach((a,k)=>{const i=k%nx,j=k/nx|0,h=hash(i,top,j),g=!top&&a&&a[2]<1;P0.push(x0+i*st,a?RCVH+a[top]+(top&&!a[3]?.5:0):0,-330+z0+j*st);const l=a&&a[2]<1.4?1.5:1;C.push(...(g?[58+h*20,92+h*24,44+h*10]:[(34+h*16)*l,(35+h*16)*l,(44+h*18)*l]))});
    for(let j=1;j<nz;j++)for(let i=1;i<nx;i++){const q=[id(i-1,j-1),id(i,j-1),id(i-1,j),id(i,j)];if(q.some(k=>!V[k])||q.every(k=>V[k][3]))continue;if(top&&q.some(k=>V[k][2]<1.02))continue;const[a,b,c,d]=q.map(k=>k+o);X.push(a,c,b,b,c,d)}}
  const g=new rcvH3.BufferGeometry();g.setAttribute('position',new rcvH3.Float32BufferAttribute(P0,3));g.setAttribute('color',new rcvH3.BufferAttribute(new Uint8Array(C),3,true));g.setIndex(X);rcvFr=new rcvH3.Mesh(g,fvMat);rcvFr.position.set(THX,0,rcvU.Z);rcvFr.frustumCulled=false;rcvG3.add(rcvFr)}
function rcvOf2(){if(!rcvG3)return;scene.remove(rcvG3);rcvG3.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.isPoints||o.isLineSegments)o.material.dispose();else if(o.material&&o.material.map){o.material.map.dispose();o.material.dispose()}});rcvG3=rcvWm=rcvFr=null}
function rcvTk2(dt){if(!rcvG3)rcvOn2();if(!rcvFr&&typeof fvMat!=='undefined'&&fvMat)rcvFar();rcvW3+=dt;rcvWm[0].material.opacity=.82+.18*Math.sin(rcvW3*.9);rcvWm[1].material.opacity=.82+.18*Math.sin(rcvW3*.7+2)}
const RCVM2=[
 {k:'naic',n:'奈卡水晶洞',h:'井架下的光柱通到巷道，右轉穿過準備室就是巨大水晶',u:-330,w:310,g:RCVH,r:40,br:86,lod:1,a:[0,-13]},
 {k:'sond',n:'韓松洞',h:'從西邊的洞口走進去，跟著燈穿過兩個天坑，盡頭是越南長城',u:0,w:-330,g:RCVH,r:60,br:466,lod:1,a:[-448,30]},
 {k:'wait',n:'懷托摩螢火蟲洞',h:'穿過大教堂到碼頭，抬頭看滿天的藍光；水邊有步道通到出口',u:330,w:310,g:RCVH,r:50,br:128,lod:1,a:[0,111]},
 {k:'hypo',n:'哈爾薩夫列尼地下宮殿',h:'展館裡的階梯往下三層；最深的房間有四個凹室',u:330,w:60,g:RCVH,r:30,br:50,lod:1,a:[0,27]}];
const rcvU=thmAdd({k:'cave2',real:1,H:288,n:'真實比例・世界地底奇觀',sn:'地底通行證',d:'1 格就是 1 公尺：巨大水晶、兩百公尺高的韓松洞、螢火蟲星空和五千年前的地下宮殿',in:'走進韓松洞時記得抬頭，洞頂比六十層樓還高',R:900,G:RCVH,sp:[0,8,0,0],fr:[4,2],fb:PALE,pad:4,col:rcvC2,trees:rcvT2,marks:RCVM2.filter(m=>RCVE[m.k]),
 zone:(u,w)=>{const s=P.p.y-RCVH<rcvG2(u,w)-4;return Math.abs(u)<450&&Math.abs(w+330)<150?(s||rcvDl(u,w+330)<1?(rcvDl(u,w+330)<1?(u<80?'第一天坑':'伊甸園天坑'):u>225?'越南長城':'韓松洞'):'峰牙己榜'):Math.hypot(u+330,w-330)<120?(s?'奈卡水晶洞':'奈卡礦場'):Math.hypot(u-330,w-330)<130?(s?'懷托摩洞穴':'懷托摩'):Math.hypot(u-330,w-60)<60?(s?'地下宮殿':'馬爾他保拉鎮'):'草原'},
 loot:rcvLoot,tick:rcvTk2,clear:rcvOf2,spawn(){rcvSpw(rcvU,(u,w,b)=>b===GRASS&&P.p.y>RCVH-2?'sheep':RCVM2.some(m=>Math.hypot(u-m.u,w-m.w)<m.br)?'villager':null)},
 onStamp(n,N){if(n===N){achieve('rcvtwo');if(survival())thmGive(DIAMOND,6);toast('世界的地底都走過了！得到六顆鑽石',true)}},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},T=(c,...q)=>{g.fillStyle=c;g.beginPath();g.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=2)g.lineTo(q[i],q[i+1]);g.fill()};R('#141c22',0,0,120,72);T('#5a6a5a',0,72,0,30,20,14,46,10,54,0,72,0,80,12,104,16,120,32,120,72);T('#cfe8f0',54,0,72,0,84,56,42,56);R('#2a5a34',34,54,58,18);for(let i=0;i<9;i++)T(i%2?'#3a8a44':'#2f7238',34+i*6,58,44+i*6,58,39+i*6,44+(i%3)*4);T('#e8f4f8',2,72,12,72,30,40,24,38);T('#d0e4ec',8,72,16,72,4,44);for(let i=0;i<22;i++)R('#60d8f0',88+hash(i,1,2)*30,20+hash(i,2,2)*26,1.6,1.6);R('#e8a030',62,62,2,6)}});
for(const m of rcvU.marks){m.nf=1;m.build=RCVE[m.k]}
ACHV.push(['rcvtwo','深入地心','在真實比例的世界地底奇觀，每個地方都走到過']);
if(typeof rpFw!=='undefined')rpFw.set(rcvU,rcvF2);
