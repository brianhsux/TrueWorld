'use strict';
/* 真實比例：奧地利與聖彼得堡。1 格 = 1 公尺，地面 G=12。每個地標的「實際尺寸／遊戲尺寸」寫在各自的蓋法前面，標「估計」的是查不到官方數字、照照片比例推算的。
   共用 realgermany.js 的小工具：rdeC 水泥、rdeF 牆面座標、rdeO 八角、rdePl 折線距離、rdeCone 圓錐、rdeTub 圓塔、rdeGab 山牆屋頂、rdeN 起伏、rdePin 小尖塔、rdeWin 尖拱窗 */
const RAUG=12,rauW=BXWD+9,rauL=BXWD+8,rauGl=(a,y,k=0)=>hash(a,y,k+31)<.16?LITW:GLASS,rauMod=(a,n)=>((a%n)+n)%n,rauSB=(a,y,c=0)=>{const q=hash(a,y,c+7);return q<.13?rdeC(1):q<.3?rdeC(2):q<.36?SANDSTONE:SBRICK};
/* 換一個原點畫東西 */
function rauOff(p,U,W,Y=0){const f=(u,y,w,b,m)=>p(U+u,Y+y,W+w,b,m);f.box=(a,b,c,d,e,g,k)=>p.box(U+a,Y+b,W+c,U+d,Y+e,W+g,k);f.disc=(u,y,w,r,k,ri)=>p.disc(U+u,Y+y,W+w,r,k,ri);f.cone=(u,y,w,r,h,k)=>p.cone(U+u,Y+y,W+w,r,h,k);f.lad=(u,a,b,w,m)=>p.lad(U+u,Y+a,Y+b,W+w,m);f.chest=(u,y,w,g,l)=>p.chest(U+u,Y+y,W+w,g,l);f.room=(a,b,c,d,e,g,k)=>p.room(U+a,Y+b,W+c,U+d,Y+e,W+g,typeof k==='function'?(u,y,w)=>k(u-U,y-Y,w-W):k);return f}
/* 圓頂外殼：r 半徑、h 高；k 方塊或 (a,c,i)=>方塊 */
function rauDome(p,u,y,w,r,h,k,t=1.3){for(let i=0;i<=h;i++){const R=r*Math.sqrt(Math.max(0,1-(i/(h+.6))**2)),Q=r*Math.sqrt(Math.max(0,1-((i+1)/(h+.6))**2));p.disc(u,y+i,w,R,typeof k==='function'?(a,c)=>k(a,c,i):k,i===h?-1:Math.max(-1,Math.min(R-t,Q-.7)))}}
/* 十字架：東西向 */
const rauX=(p,u,y,w,h,k=GOLDL)=>{p.box(u,y,w,u,y+h,w,k);const s=Math.max(1,Math.round(h*.25));p.box(u-s,y+Math.round(h*.62),w,u+s,y+Math.round(h*.62),w,k)};
/* 雕像：台座上的人形 */
const rauSt=(p,u,y,w,k=rdeC(1))=>{p(u,y,w,k);p(u,y+1,w,k);p(u,y+2,w,k)};
/* ---------- 街屋：一柱一柱算 ----------
   [u0,w0,u1,w1,正面朝向(0 北 1 東 2 南 3 西),樣式,種子]；樣式 0 維也納公寓、1 薩爾斯堡老城、2 聖彼得堡大樓 */
const RAUHC=[[CALCITE,SANDSTONE,PALE,ICING+2,BXCO+1,SANDSTONE],[SANDSTONE,ICING+2,BXCO+11,ICING+1,PALE,BXCO+1,ICING+3,CALCITE],[SANDSTONE,BXCO+11,ICING+1,ROSES,PALE,BXCO+1,SANDSTONE,ICING+3]];
function rauHouse(L,u,w,set){for(const Z of L){if(u<Z[0]||u>Z[2]||w<Z[1]||w>Z[3])continue;const s=Z[4],st=Z[5],al=s===0||s===2,x=al?u-Z[0]:w-Z[1],n0=al?Z[2]-Z[0]+1:Z[3]-Z[1]+1,dp=al?Z[3]-Z[1]:Z[2]-Z[0],z=s===2?Z[3]-w:s===0?w-Z[1]:s===1?Z[2]-u:u-Z[0];
    const nl=Math.max(1,Math.round(n0/[19,9.4,25][st])),sz=n0/nl,i=Math.min(nl-1,Math.floor(x/sz)),a0=Math.round(i*sz),n=Math.round((i+1)*sz)-a0,o=x-a0,q=hash(i,Z[6],3),q2=hash(i,Z[6],5),G=RAUG,F=z===0||z===dp,E=o===0||o===n-1,md=n>>1,e=Math.min(z,dp-z),se=al?(x===0||x===n0-1):(x===0||x===n0-1),K=RAUHC[st][(i*5+Z[6]*3)%RAUHC[st].length],W=rdeC(0);
    set(G,rdeC(1));const side=se&&!F,a=side?z:o,win=(y,m)=>side?z%m===2&&z<dp-1:o%m===m>>1&&!E;
    if(st===0){const H=20+(q*3|0),fl=(H-5)/4|0;for(let y=1;y<=H;y++){let b=0;const f=(y-6)%4;if(F||side)b=y===5||y===H||y===9?W:y<5?(side?(y===1?SBRICK:K):o===md?(y<4?rauLw():W):o%4===0||y===4?SBRICK:y===1?SBRICK:rauGl(a,y,i)):win(y,3)&&f<2?rauGl(a,y,i):win(y,3)&&f===2&&y<14?W:(E&&!side)?W:K;else if(E)b=K;else if(y===H)b=rdeC(1);if(b)set(G+y,b)}
      const R=q2<.4?KWARA:q2<.75?TERRA+2:COPG,t=H+1+Math.min(4,e>1?1+(e>>1)*2:e);for(let y=H+1;y<=t;y++)if(y>=t-1||E||se)set(G+y,E&&!F&&y<t?K:R);if(e===2&&o%5===2&&!E){set(G+H+2,rauGl(o,3,i));set(G+H+3,W)}if(E&&i&&Math.abs(z-(dp>>1))<1)set(G+t+1,BRICK);return true}
    if(st===1){const nf=4+(q*2|0),H=nf*3+3;for(let y=1;y<=H;y++){let b=0;const f=(y-5)%3;if(F||side)b=y===1?SBRICK:y<=3?(side?K:o===md?(y<3?rauLw():SBRICK):Math.abs(o-md)===1?SBRICK:o%3===1?rauGl(o,y,i):K):y===4||y===H?W:win(y,2)&&f===1&&y<H-1?rauGl(a,y,i):K;else if(E)b=K;else if(y===H-1)b=rdeC(2);if(b)set(G+y,b)}return true}
    {const H=17+(q*2|0)*4;for(let y=1;y<=H;y++){let b=0;const f=(y-6)%4,m=Math.abs(o-(n-1)/2)<=5;if(F||side)b=y===5||y===H||y===H-1&&o%2===0?W:y<5?(side?(z%4===2&&y>1&&y<4?rauGl(a,y,i):y===1?rdeC(2):K):o===md?(y<4?rauLw():W):o%4===1&&y>1&&y<4?rauGl(a,y,i):y===1?rdeC(2):K):o%4===1&&!side&&f<3||side&&z%4===2&&f<3?rauGl(a,y,i):!side&&m&&o%4===3||E&&!side?W:f===3&&o%4===1?W:K;else if(E)b=K;if(b)set(G+y,b)}
      const t=H+1+Math.min(3,e>>1),R=q2<.5?COPG:q2<.8?BXCO+12:TERRA+2;set(G+t,R);if(e&&(E||se))for(let y=H+1;y<t;y++)set(G+y,K);if(E&&i&&z===4)for(let y=1;y<3;y++)set(G+t+y,BRICK);return true}}return false}
const rauLw=()=>BXWD+8;
const rauIn=(L,u,w,e)=>L.some(Z=>u>Z[0]-e&&u<Z[2]+e&&w>Z[1]-e&&w<Z[3]+e);
/* ---------- 奧地利的地形 ----------
   北半是維也納（平地、美泉宮的小山丘），中間一條河，南半是薩爾斯堡（要塞山高 82 公尺）和哈修塔特湖 */
const rauRv=(u,w)=>Math.abs(w-96-Math.sin(u/150)*12)-38;
const RAUP=[[-62,284,12],[34,322,36],[66,402,58],[30,474,78],[-36,440,94],[-60,432,94]],RAUQ=[[306,140,13],[300,196,13],[286,250,13],[284,420,13],[292,470,13]],RAUU=[[284,372,13],[262,378,20],[252,350,29],[250,326,33]],RAUJ=[[-438,-196,12],[-440,-172,12],[-458,-134,24],[-454,-100,36],[-430,-82,46],[-400,-84,48]],RAUM=new Map();
/* 湖：西岸在 u=300，圓潤的一個大湖 */
const rauLk=(u,w)=>Math.max(300+Math.sin(w/23)*3+Math.max(0,Math.abs(w-330)-120)*.5-u,Math.hypot((u-440)*.9,w-330)-190+N.b.n2(u/40,w/40)*18);
/* [高度, 種類]：0 草 1 路 2 岩 3 河 4 湖 */
function rauHt(u,w){const key=(u+1200)*2600+w+1200;let c=RAUM.get(key);if(c)return c;let h=RAUG,t=0;const rv=rauRv(u,w),lk=rauLk(u,w);
  if(rv<0){h=RAUG-3-Math.min(3,-rv/5|0);t=3}
  else if(lk<0&&w>140){h=RAUG-3-Math.min(8,-lk/4|0);t=4}
  else if(w>140){const n=rdeN(u,w);
    // 要塞山：橢圓形的山頂，四周是岩壁
    const e=Math.hypot(Math.max(0,Math.abs(u+180)-62),Math.max(0,Math.abs(w-430)-18))-56,g=RAUG+82-Math.max(0,e)*2.1-Math.max(0,e-24)*.6+(e>3?n*10+N.a.n2(u/6,w/6)*4:0);if(g>h){h=g;if(e>1&&e<20)t=2}
    // 哈修塔特後面的陡山
    const x=274+Math.sin(w/31)*5-u,k=sm(190,250,w)*sm(560,500,w)*sm(110,190,u+Math.max(0,0));if(x>0&&w>170){const q=RAUG+1+k*(x*2.2*sm(0,12,x)+n*18*sm(4,30,x));const v=Math.min(q,132+n*14);if(v>h){h=v;if(x>8&&hash(u>>2,1,w>>2)<.5)t=2}}
    h=Math.max(h,RAUG+sm(520,680,w)*(40+n*50),RAUG+sm(560,690,u)*(50+n*50)*sm(140,230,w));if(u>255&&u<310&&w>190&&w<480&&h<RAUG+1)h=RAUG+1;
    for(const L of[RAUP,RAUQ,RAUU]){const[d,v]=rdePl(L,u,w),wd=L===RAUU?1.6:3;if(d<16){const q=d<wd+1?1:sm(0,1,1-(d-wd-1)/(L===RAUU?5:11));h=h+(v-h)*q;if(d<wd)t=1;else if(q>.6&&t!==2)t=0}}}
  else if(u<-240&&w>-172){const d=Math.max(0,Math.hypot((u+400)*.55,w+70)-22);h=RAUG+36*sm(74,0,d)*sm(-172,-120,w)*sm(50,0,w);const[q,v]=rdePl(RAUJ,u,w);if(q<14){const k=q<3?1:sm(0,1,1-(q-3)/11);h=h+(v-h)*k;if(q<2.6)t=1}if(Math.abs(w+75)<14&&Math.abs(u+400)<74){h=RAUG+36}}
  h=clamp(Math.round(h),3,150);c=[h,t,rv,lk];if(RAUM.size>260000)RAUM.clear();RAUM.set(key,c);return c}
const RAUZ=[[-86,-352,62,-339,2,0,1],[-86,-181,-8,-168,0,0,2],[8,-181,86,-168,0,0,3],[-100,-339,-87,-181,1,0,4],[100,-352,113,-272,3,0,5],[100,-246,113,-168,3,0,6],[76,-352,99,-339,2,0,7],
 [-170,-352,-114,-339,2,0,8],[-128,-338,-115,-181,3,0,9],[-20,-132,130,-119,0,0,11],[-170,-132,-40,-119,0,0,12],[-170,-60,-40,-47,2,0,13],[-20,-60,130,-47,2,0,14],[-170,-118,-157,-61,3,0,15],[117,-118,130,-61,1,0,16],
 [146,-152,190,-139,0,0,17],[146,-138,159,-102,3,0,18],[146,-82,159,-60,3,0,29],[200,-82,298,-69,0,0,19],[312,-230,325,-90,3,0,20],[176,-250,300,-237,2,0,21],[128,-250,141,-168,1,0,22],
 [-330,158,-206,170,0,1,30],[-330,180,-206,192,2,1,31],[-330,202,-206,214,0,1,32],[-330,226,-206,238,2,1,33],[-68,170,-56,262,3,1,34],[-46,158,40,170,0,1,35],[-46,182,40,194,2,1,36],[-46,206,30,218,0,1,37],[60,158,140,170,0,1,38],[60,182,130,194,2,1,39],[-190,158,-76,168,0,1,40],[-420,158,-344,170,0,1,41],[-420,182,-344,194,2,1,42]];
const RAUTC=(u,w)=>Math.max(Math.abs(u+400)-(w<-466?60:128),Math.max(-560-w,w+176));
function rauPave(u,w){if(rauRv(u,w)<9){const q=rauRv(u,w);return q<1.4?SBRICK:q>7.6?rdeC(1):hash(u,4,w)<.3?rdeC(2):SBRICK}
  if(w<58){const e=RAUTC(u,w);if(e<0){if(w<-412)return hash(u,3,w)<.1?rdeC(1):SAND;const x=Math.abs(u+400);if(x<8||Math.abs(x-56)<5||x>116)return SAND;if(Math.abs(w+400)<11||Math.abs(w+300)<4||w>-200)return SAND;const a=rauMod(Math.round(x)-8,48),b=rauMod(w+389,43),r=Math.hypot(a-24,(b-20)*1.1),v=Math.abs(r-9+Math.sin(Math.atan2(b-20,a-24)*4)*3);
        return a<2||a>41||b<2||b>38?DGRS:v<1.2?RSAND:r<3?RSAND:GRASS}
    if(u<-240)return Math.abs(w+455)<5&&u<-240&&u>-520||Math.abs(u+236)<5?ROAD:0;
    if(u>=-113&&u<=99&&w>=-338&&w<=-182)return rauMod(u,8)===0||rauMod(w,8)===0?rdeC(2):hash(u,2,w)<.12?SBRICK:rdeC(1);
    if(u>232&&w<-268)return Math.abs(w+300)<4||Math.abs(u-330)<5||Math.hypot(u-330,w+390)<34?rdeC(1):0;
    if(u>-236&&u<340){const r=[-159,-92].some(a=>Math.abs(w-a)<6)&&u>-236||Math.abs(w+359)<6||[-30,134,306].some(a=>Math.abs(u-a)<6)||Math.abs(w+26)<6||Math.abs(u+196)<6||Math.abs(w+262)<5&&u>113;if(r)return Math.abs(w+92)<1&&rauMod(u,6)<3||Math.abs(w+159)<1&&rauMod(u,6)<3?ROADL+1:Math.abs(u+30)<1&&rauMod(w,6)<3?ROADL:ROAD;return w>-20||u>-156&&u<-41&&w>-118&&w<-61||u>-19&&u<116&&w>-118&&w<-61||u>196&&u<298&&w>-232&&w<-205?0:hash(u>>1,6,w>>1)<.1||rauMod(u,9)===0||rauMod(w,9)===0?rdeC(2):rdeC(1)}return 0}
  if(w<276&&u<150&&u>-430&&!(u>-76&&w>240)||u>-90&&u<-40&&w<286)return rauMod(u,7)===0||rauMod(w,7)===0?rdeC(2):hash(u,4,w)<.3?SBRICK:COBBLE;
  if(u>252&&u<rauQw(w)&&w>190&&w<480)return hash(u,4,w)<.3?SBRICK:COBBLE;return 0}
const rauQw=w=>303+Math.sin(w/23)*3+Math.max(0,Math.abs(w-330)-120)*.5;
/* 橋：兩座，接到老城和往哈修塔特的路 */
const rauBr=(u,w)=>rauRv(u,w)<3&&(Math.abs(u+30)<6||Math.abs(u-306)<5);
const RAUK=[STONE,STONE,BXCO+1,STONE,BXCO+2,DSTONE];
function rauCol(u,w,set){const[h,t,rv,lk]=rauHt(u,w);set(0,BEDROCK);if(t===3||t===4){for(let y=1;y<h;y++)set(y,STONE);set(h,t===4?rdeC(2):SAND);for(let y=h+1;y<(t===4?RAUG+1:RAUG);y++)set(y,WATER);
    if(rauBr(u,w)){const e=Math.abs(u+30)<6?6-Math.abs(u+30):5-Math.abs(u-306),a=Math.abs(rauMod(Math.round(w-96),26)-13);set(RAUG,e<=1?rdeC(1):ROAD);set(RAUG-1,rdeC(2));if(a<3)for(let y=h;y<RAUG-1;y++)set(y,SBRICK);else if(a<6)set(RAUG-2,SBRICK);if(e<=1)set(RAUG+1,BXPN+1)}return}
  if(rauBr(u,w)){for(let y=1;y<RAUG;y++)set(y,SBRICK);const e=Math.abs(u+30)<6?6-Math.abs(u+30):5-Math.abs(u-306);set(RAUG,e<=1?rdeC(1):ROAD);if(e<=1)set(RAUG+1,BXPN+1);return}
  if(rv<1.4){for(let y=1;y<=RAUG;y++)set(y,SBRICK);return}if(w>140&&lk<1.2&&h<RAUG+4){for(let y=1;y<=h;y++)set(y,SBRICK);return}
  let sf=GRASS,rk=0;const d=h>RAUG+3?Math.max(Math.abs(rauHt(u+2,w)[0]-h),Math.abs(rauHt(u,w+2)[0]-h),Math.abs(rauHt(u-2,w)[0]-h)):0;
  if(t===1)sf=h>RAUG+1||w>200?(hash(u,9,w)<.4?SBRICK:COBBLE):SAND;else if(d>=5||t===2&&d>=3){rk=1;sf=N.a.n2(u/9,(w+h*2)/7)>.3?MOSS:STONE}else if(h<=RAUG+1){const q=rauPave(u,w);if(q)sf=q}
  for(let y=1;y<h;y++)set(y,rk?RAUK[(Math.floor(y/4+N.c.n2(u/9,w/9)*3+hash(u,y,w)*.7)%6+6)%6]:y>h-3?DIRT:STONE);set(h,sf);
  if(h===RAUG&&rauHouse(RAUZ,u,w,set))return;
  if(sf===DGRS){set(h,GRASS);set(h+1,LEAVES)}
  if(sf===GRASS){const q=hash(u,51,w);if(RAUTC(u,w)<0&&w>-389){if(q<.1)set(h+1,[FLOWER_R,FLOWER_Y,WFL+1][hash(u,52,w)*3|0])}else if(q<.06)set(h+1,TALLGRASS);else if(q<.075)set(h+1,[FLOWER_Y,WFL,FLOWER_B,WFL+3][hash(u,52,w)*4|0])}}
/* 樹：美泉宮修剪整齊的樹牆、普拉特公園的栗樹、山上的雲杉 */
function rauTree(u,h,w,put,th,sz=3){for(let y=1;y<=th;y++)put(u,h+y,w,LOG,1);for(let a=-sz;a<=sz;a++)for(let b=-2;b<=3;b++)for(let c=-sz;c<=sz;c++)if((a*a+c*c)/(sz*sz)+b*b/9<1.05-hash(u+a,b,w+c)*.25)put(u+a,h+th+b,w+c,LEAVES)}
function rauFir(u,h,w,put,th){for(let y=1;y<=th;y++)put(u,h+y,w,BXWD+8,1);for(let y=3;y<=th+1;y++){const R=y>th?0:Math.max(1,Math.min(3,Math.round((th-y)*.32+((th-y)%2?.9:0))));for(let a=-R;a<=R;a++)for(let c=-R;c<=R;c++)if(Math.abs(a)+Math.abs(c)<R*1.6+.5)put(u+a,h+y,w+c,PINE)}}
const rauLamp=(u,h,w,put)=>{for(let y=1;y<=4;y++)put(u,h+y,w,LPOST);put(u,h+5,w,LHEAD+1)};
function rauTrees(u,w,put){if(w<140){const x=Math.abs(u+400);if(w>-396&&w<-190&&x>=118&&x<=126){for(let y=1;y<=9;y++)put(u,RAUG+y,w,y<3?((u+w)%4===0?LOG:AIR):LEAVES);return}
    if(rauRv(u,w)>0&&rauRv(u,w)<9&&u%24===0&&rauRv(u,w)>=6&&rauRv(u,w+1)<6+1&&!rauBr(u,w)&&w<60){rauLamp(u,RAUG,w,put);return}
    if((w===-85||w===-166||w===-19)&&u>-230&&u<300&&u%22===0&&!rauIn(RAUZ,u,w,1)&&Math.abs(u+30)>7&&Math.abs(u-134)>7){rauLamp(u,RAUG,w,put);return}
    const pr=u>232&&w<-268&&w>-560&&u<470,ok=(w===-85||w===-19)&&u>-230&&u<300&&u%22===11||pr&&hash(u,7,w)<.011||hash(u,7,w)<(u<-240?.012:.0014);if(!ok||rauRv(u,w)<8||thmNear(rauT,u,w,3)||rauIn(RAUZ,u,w,4)||(!pr&&rauPave(u,w)===ROAD)||RAUTC(u,w)<3||pr&&rauPave(u,w)||Math.abs(u+30)<8||Math.abs(u-134)<8||Math.abs(u-306)<8)return;const h=rauHt(u,w);if(h[1])return;rauTree(u,h[0],w,put,5+(hash(u,3,w)*4|0));return}
  const q=hash(u,7,w);if(q>.02||rdePl(RAUP,u,w)[0]<7||rdePl(RAUQ,u,w)[0]<7||rdePl(RAUU,u,w)[0]<5||rauIn(RAUZ,u,w,4)||rauPave(u,w)&&rauHt(u,w)[0]<=RAUG+1)return;const[h,t,rv,lk]=rauHt(u,w);if(t===3||t===4||t===1||rv<10||lk<5||h>118||thmNear(rauT,u,w,h>80&&u<0?0:2))return;if(u<0&&h>66)return;if(Math.abs(rauHt(u+2,w)[0]-h)>5||Math.abs(rauHt(u,w+2)[0]-h)>5)return;if(h<RAUG+3&&hash(u,8,w)<.7)return;
  if(hash(u,5,w)<.3)rauTree(u,h,w,put,5+(hash(u,3,w)*3|0));else rauFir(u,h,w,put,9+(hash(u,3,w)*8|0))}
/* ---------- 聖史蒂芬主教座堂 ----------
   實際：長 107 公尺、中殿寬約 34～39（資料不一）、南塔 136.4、北塔 68.3、西側兩座羅馬塔約 66、大屋頂鋪了約 23 萬片彩釉瓦；中殿內高約 28、屋脊約 60（估計）。
   遊戲：長 108、寬 39、南塔 136、北塔 68、羅馬塔 66、內高 27、屋脊 62。大門朝西 */
const rauTile=(a,t,s)=>{const z=Math.abs(rauMod(a+t*0,16)-8),v=rauMod(t+z,9);return v<2?BXCO+3:v<4?BXCO:v<6?BXCO+6:v<7?BXCO+3:COPG};
/* 維也納哥德式塔：r(y) 半寬、每一段有尖拱長窗和山形飾 */
function rauGTw(p,U,W,y0,y1,r,seg){for(let y=y0;y<=y1;y++){const R=Math.round(r(y)),f0=(y-y0)%seg,op=f0>5&&f0<seg-4;for(let a=-R;a<=R;a++)for(let c=-R;c<=R;c++){const m=Math.max(Math.abs(a),Math.abs(c));if(m<R-1)continue;const f=Math.abs(a)>=Math.abs(c)?c:a,af=Math.abs(f),hw=f0>seg-7?Math.max(0,seg-4-f0):2;let b=rauSB(a+9,y,c+9);if(op&&af<=hw&&R>3)b=m===R?(af===0?rdeC(1):AIR):(f0%5===0?rdeC(1):GLASS);else if(m===R&&(af===R-1||af===3)&&f0%3===0)b=rdeC(1);else if(f0===0||f0===1)b=m===R?rdeC(1):b;p(U+a,y,W+c,b)}
    if(f0===seg-2)for(let s=0;s<4;s++){const F=rdeF(p,U,W,s);for(let t=0;t<7;t++){F(-Math.round(3-t*.5),y-4+t,R+1,rdeC(1));F(Math.round(3-t*.5),y-4+t,R+1,rdeC(1))}F(0,y+3,R+1,rdeC(1))}
    if(f0===seg-1)for(const a of[-1,1])for(const c of[-1,1])rdePin(p,U+a*(R+1),y-6,W+c*(R+1),13,rdeC(1),1)}}
function rauSte(p){const S=rauSB,VT=27;
  for(let u=-54;u<=54;u++)for(let w=-20;w<=20;w++)p(u,0,w,(u+w)&1?rdeC(1):rdeC(2));
  // 東端的三個多邊形後殿：回傳這一柱在不在教堂裡
  const inn=(u,w)=>{const a=Math.abs(w);if(u<-44)return false;if(u<=12)return a<=19;if(u<=40)return a<=18;if(a<=6.5)return u<=54-Math.max(0,a-3)*1.4;return u<=45-Math.max(0,Math.abs(a-12.5)-2.5)*1.3&&a<=18};
  const E=[-44,-37,-30,-23,-16,-9,-2,5,12,19,26,33,40];
  for(let u=-44;u<=54;u++)for(let w=-19;w<=19;w++){if(!inn(u,w))continue;const e=!inn(u+1,w)||!inn(u-1,w)||!inn(u,w+1)||!inn(u,w-1),e2=!e&&(!inn(u+2,w)||!inn(u-2,w)||!inn(u,w+2)||!inn(u,w-2)),a=Math.abs(w),side=a>=17&&u<=40,o=side?Math.abs(rauMod(u+44,7)-3.5):99,cw=a<=6.5?a/6.5:Math.abs(a-13)/6.5,ap=u>40;
    const vh=Math.round(VT-cw*cw*6),rib=rauMod(u+44,7)===0||cw>.92&&!side;
    for(let y=1;y<=VT+1;y++){let b=AIR;if(e||e2){const h=y>18?Math.max(0,2.6-(y-18)*.6):2.6,win=y>=5&&y<=22&&(side?o<=h:ap&&(rauMod(a<=6.5?w+1:a-12,6)<3||a<2)&&y<21);b=win?(e?rdeSg(side?u:w+u,y):AIR):y%6===0?rdeC(1):S(u+3,y,w)}
      else if(y>=vh)b=rib?rdeC(1):CALCITE;p(u,y,w,b)}}
  // 一排排的束柱和拱
  for(const u of E)for(const w of[-6,-7,6,7]){if(u>=40||u<=-44)continue;for(let y=1;y<=22;y++){p(u,y,w,rdeC(1));if(y<21){p(u-1,y,w,rdeC(1));p(u+1,y,w,rdeC(1))}}if(Math.abs(w)===6){const v=w>0?5:-5;p(u,8,v,SANDSTONE);p(u,9,v,rdeC(2));p(u,10,v,rdeC(2));p(u,12,v,SANDSTONE)}}
  // 外牆的扶壁、小尖塔
  for(const u of E)for(const s of[-1,1])if(Math.abs(u-8)>9||u<0){const w0=u>12?19:20;for(let y=0;y<=26;y++)for(let d=0;d<(y>18?2:3);d++)p(u,y,s*(w0+d),y%9===0?rdeC(1):S(u,y,d));rdePin(p,u,27,s*(w0+1),10,rdeC(1),1)}
  // 大屋頂：中殿到屋脊 62，聖壇較低 52。之字形彩釉瓦，聖壇南坡是雙頭鷹
  const roof=(u0,u1,hw,y0,rd,ea)=>{for(let u=u0;u<=u1;u++)for(let a=0;a<=hw;a++){const t0=y0+Math.round((hw-a)*(rd-y0)/hw),t1=a?y0+Math.round((hw-a+1)*(rd-y0)/hw)-1:rd;for(const s of a?[-1,1]:[1])for(let y=t0;y<=Math.max(t0,t1);y++){let b=rauTile(u,y,s);if(ea){b=y%7<1?BXCO+6:rauMod(u+(y>>1),6)<3?COPG:BXCO+7;if(y<y0+3||y>rd-3)b=BXCO+3;if(s>0){const r=RAUEG[y0+20-y];const c=r&&r[u-22];if(c==='#')b=BXCO+3;else if(c==='o')b=BXCO+6;else if(c==='r')b=BXCO+4;else if(c==='.')b=BXCO}else{for(const[cx,k]of[[21,0],[35,1]]){const du=Math.abs(u-cx),v=y-y0-5;if(v>=0&&v<=13&&du<=5-Math.max(0,3-v)*1.2){b=du>4||v>12?BXCO+6:k?(v>4&&v<9?BXCO:BXCO+4):(du<1||v>6&&v<8.5?BXCO:BXCO+4)}}}}p(u,y,s*a,b)}
      if(a>1&&(u===u0||u===u1))for(let y=y0;y<t0;y++)for(const s of[-1,1])p(u,y,s*a,S(u,y,a));if(a<=1&&(u===u0||u===u1))for(let y=y0;y<rd-1;y++)for(const s of[-1,1])p(u,y,s*a,S(u,y,a))}for(let u=u0;u<=u1;u+=2)p(u,rd+1,0,GOLDL)};
  roof(-44,12,19,27,62,0);roof(13,41,18,27,52,1);for(let y=28;y<=53;y++){const h=Math.round(18*(1-(y-28)/25)),e=42+Math.round((53-y)*.42);for(let u=42;u<=e;u++)for(let a=-h;a<=h;a++)if(u>=e-1||Math.abs(a)>=h-1)p(u,y,a,(y+a)%5===0?COPG:BXCO+3)}
  for(let u=42;u<=53;u++)for(let w=-18;w<=18;w++)if(inn(u,w))p(u,28,w,BXCO+3);for(let y=53;y<=60;y++)p.disc(26,y,0,1.6,y<57?rdeC(1):COPG);p.cone(26,60,0,2,7,COPG);
  // 中殿兩側的山牆：四座帶窗花的三角形
  for(const s of[-1,1])for(let k=0;k<4;k++){const c=-37+k*14-(k>0?0:0)+3;if(c>4)continue;for(let y=27;y<=46;y++){const h=Math.round(6*(1-(y-27)/19.5));for(let a=-h;a<=h;a++){const e=Math.abs(a)>=h-1,d=20;p(c+a,y,s*d,e?rdeC(1):(a+y)%3===0||a===0?rdeC(1):S(a,y,k));for(let q=19;q>Math.max(0,19-(y-27)*.55);q--)if(Math.abs(a)===h)p(c+a,y,s*q,rauTile(c+a+q,y,s))}if(h&&y%4===0){p(c-h-1,y,s*20,rdeC(1));p(c+h+1,y,s*20,rdeC(1))}}p.box(c,47,s*20,c,50,s*20,rdeC(1))}
  // 西面：巨人之門和兩座羅馬塔
  for(let w=-20;w<=20;w++)for(let y=0;y<=33;y++)for(let u=-54;u<=-45;u++){const a=Math.abs(w),e=u===-54||a===20||u===-51&&a>17;if(u<=-52&&a>17)continue;let b=e||a===19||u===-53?S(u,y,w):y===0?rdeC(1):y===33||y===14&&a<8?rdeC(1):AIR;if(a>=18&&u<=-52)b=AIR;if((u===-54||u===-53)&&a<4&&y>16&&y<27)b=a<=3-(y>23?y-23:0)?(u===-53?rdeSg(w,y):AIR):b;if(u===-54&&y>=31&&y%2===0)b=rdeC(1);if(u===-54&&(y===14||y===30))b=rdeC(1);if(y||e)p(u,y,w,b)}
  for(let d=0;d<=4;d++){const u=-56+d,h=5-d*.8;for(let w=-7;w<=7;w++)for(let y=1;y<=10;y++){const r=Math.hypot(w,Math.max(0,y-5)),o=r<=h&&(y<=5?Math.abs(w)<=h:true);if(o)p(u,y,w,AIR);else if(d<2||r<h+1.3)p(u,y,w,y===10||Math.abs(w)===7?rdeC(1):(Math.round(r)&1)?SANDSTONE:S(d,y,w))}}p.box(-54,1,-2,-45,6,2,AIR);p.box(-45,1,-2,-42,6,2,AIR);for(let w=-2;w<=2;w++)p(-52,7,w,rdeC(1));
  for(const s of[-1,1]){const W=s*13;for(let y=28;y<=54;y++)p.disc(-49,y,W,5.4,(a,c)=>{if(rdeO(a,c)>5.2)return AIR;const f=Math.abs(a)>Math.abs(c)?c:a;return y%9===0||y===54?rdeC(1):y%9>2&&y%9<7&&Math.abs(f)===1?AIR:y%9>2&&y%9<8&&f===0?rdeC(1):S(a,y,c)},3.6);for(let i=0;i<=11;i++)p.disc(-49,55+i,W,Math.max(0,5.2*(1-i/11.5)),i%2?BXCO+2:SBRICK,Math.max(-1,5.2*(1-i/11.5)-2));p(-49,67,W,GOLDL);for(let k=0;k<4;k++){const t=k*Math.PI/2+.78;rdePin(p,-49+Math.round(Math.cos(t)*5),53,W+Math.round(Math.sin(t)*5),7,rdeC(1),0)}}
  // 室內：主祭壇、講道壇、長椅、管風琴、燭光
  for(let u=-30;u<=10;u+=2)for(const s of[-1,1])for(let a=2;a<=5;a++)if(rauMod(u+44,7)>0)p(u,1,s*a,BXWD+9);
  p.box(14,1,-5,40,1,5,rdeC(1));for(let w=-5;w<=5;w++)p(13,1,w,SLAB_S);p.box(44,1,-4,50,2,4,rdeC(1));p.box(43,2,-3,43,2,3,SLAB_S);p.box(47,3,-1,47,3,1,CALCITE);p.box(49,3,-3,49,14,3,BXCO+3);p.box(48,5,-1,48,11,1,SANDSTONE);p.box(48,6,0,48,10,0,BXCO+4);for(const w of[-3,3]){p.box(48,3,w,48,13,w,GOLDL)}p(48,13,0,GOLDL);p(48,14,0,GOLDL);p(47,4,-1,CANDLE+2);p(47,4,1,CANDLE+2);
  for(let u=18;u<=34;u++)for(const s of[-1,1]){p(u,2,s*5,BXWD+9);if(u%3===0)p(u,3,s*5,BXWD+8)}
  p.disc(-9,5,-4,1.6,SANDSTONE);p.box(-9,1,-4,-9,4,-4,SANDSTONE);p.disc(-9,6,-4,1.6,CSAND,.9);p.disc(-9,10,-4,1.5,BXWD+9);
  p.box(-44,11,-12,-40,11,12,rdeC(1));for(let w=-12;w<=12;w++)p(-40,12,w,BXWA+1);for(let w=-9;w<=9;w++)for(let y=0;y<9-(Math.abs(w)%4);y++)p(-43,12+y,w,w%4===0?BXWD+9:IRONBLK);for(const w of[-7,7])p.box(-40,1,w,-40,10,w,rdeC(1));
  for(let u=-33;u<=36;u+=7){for(let y=21;y<=26;y++)p(u-4,y,0,CHAIN);p(u-4,20,0,GLOW);for(const s of[-1,1]){p(u-4,19,s*13,GLOW);p(u-4,20,s*13,CHAIN);p(u-4,8,s*16,LANTERN)}}
  p.chest(36,1,-13,0,2);p.box(38,1,11,38,1,15,rdeC(1));p.box(38,2,12,38,5,14,GOLDL);p.box(37,2,13,37,4,13,BXCO+4);
  // 南塔
  const U=8,W=27,r=y=>y<72?8.4-y*.055:4.6;rauGTw(p,U,W,0,71,r,24);for(let y=0;y<=26;y++)for(let a=-6;a<=6;a++)for(let c=-10;c<=-6;c++)if(W+c<20)p(U+a,y,W+c,y===0?rdeC(1):Math.abs(a)>4||y>12?S(a,y,c):AIR);
  for(const y of[24,48,70])p.box(U-4,y,W-4,U+4,y,W+4,rdeC(1));for(let y=71;y<=88;y++)p.disc(U,y,W,5.4,(a,c)=>{const o=rdeO(a,c);if(o>5.1)return AIR;const f=Math.abs(a)>Math.abs(c)?c:a;return o<3.9?(y===71||y===88?rdeC(1):AIR):Math.abs(f)<=1&&y>=74&&y<=84?(f===0?AIR:AIR):S(a,y,c)},3);
  for(let k=0;k<8;k++){const t=k*Math.PI/4;rdePin(p,U+Math.round(Math.cos(t)*6.4),72,W+Math.round(Math.sin(t)*6.4),k%2?26:20,rdeC(1),1)}
  for(let i=0;i<=43;i++){const R=4.6*(1-i/45);p.disc(U,89+i,W,R,(a,c)=>(i%6===2&&Math.hypot(a,c)>R-1)?rdeC(1):S(a,i,c),R-1.6);if(i%4===0&&R>1.2)for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])p(U+a*Math.round(R+1),89+i,W+c*Math.round(R+1),rdeC(1))}p.box(U,132,W,U,136,W,GOLDL);p.box(U-1,134,W,U+1,134,W,GOLDL);
  for(let y=1;y<=71;y++)p(U+3,y,W+3,GLIFT);p(U+3,72,W+3,GLIFT);p.box(U-4,72,W-4,U+2,73,W+4,AIR);p.box(U-1,1,W+6,U+1,4,W+9,AIR);p.box(U-1,0,W+6,U+1,0,W+9,rdeC(1));p.chest(U-3,72,W-1,1,2);p(U,87,W,LANTERN);for(const y of[8,30,52])p(U,y,W,LANTERN),p(U,y+1,W,CHAIN);p.box(U-1,1,W-9,U+1,5,W-5,AIR);
  // 北塔：蓋到一半就停工，頂上是文藝復興小圓頂，裡面掛著大鐘普默林
  const N0=-27;rauGTw(p,U,N0,0,52,()=>7.6,26);for(let y=0;y<=26;y++)for(let a=-6;a<=6;a++)for(let c=6;c<=10;c++)if(N0+c>-20)p(U+a,y,N0+c,y===0?rdeC(1):Math.abs(a)>4||y>12?S(a,y,c):AIR);p.box(U-6,0,N0-6,U+6,0,N0+6,rdeC(1));p.box(U-6,40,N0-6,U+6,40,N0+6,rdeC(1));p.box(U-7,53,N0-7,U+7,53,N0+7,rdeC(1));for(let a=-8;a<=8;a++)for(const s of[-8,8]){p(U+a,54,N0+s,BXWA+1);p(U+s,54,N0+a,BXWA+1)}
  for(let y=54;y<=60;y++)p.disc(U,y,N0,4.2,(a,c)=>{const f=Math.abs(a)>Math.abs(c)?c:a;return Math.abs(f)<=1&&y>54&&y<59?AIR:SANDSTONE},3);rauDome(p,U,61,N0,4.6,4,COPG);p.box(U,66,N0,U,68,N0,GOLDL);p.disc(U,48,N0,1.4,CU1);p.disc(U,47,N0,2,CU1);p.disc(U,46,N0,2,CU1);p.disc(U,45,N0,2.6,CU1,1.4);p.box(U,49,N0,U,51,N0,BXWD+8);p.box(U-6,51,N0,U+6,51,N0,BXWD+8);
  for(let y=1;y<=41;y++)p(U-4,y,N0-4,GLIFT);p.box(U-1,1,N0-9,U+1,4,N0-6,AIR);p.box(U-1,1,N0+5,U+1,5,N0+9,AIR);p(U,8,N0,LANTERN);p(U+4,41,N0+4,LANTERN);
  // 廣場：馬車、瘟疫柱、路燈
  for(const[a,c]of[[-52,45],[-38,45],[-22,45]]){p.box(a,1,c,a+2,1,c+1,BXCO+3);p.box(a,2,c,a,3,c+1,BXCO+3);p(a+2,2,c,BXCO+4);p.box(a+4,1,c,a+5,2,c,BXCO);p(a+6,3,c,BXCO)}
  for(const[a,c]of[[-64,-34],[-64,50],[-30,48],[30,50],[50,40],[50,-40],[0,-48],[-40,-44]]){for(let y=1;y<=4;y++)p(a,y,c,LPOST);p(a,5,c,LHEAD+1)}}
const RAUEG=['....#...#....','...##o#o##...','..#.#####.#..','.##..###..##.','###.#rrr#.###','###########.#','#.###r.r###.#','..#.#rrr#.#..','.##..###..##.','....#####....','...##.#.##...','..o#..#..#o..','......#......','.....###.....'];
/* ---------- 維也納摩天輪 ----------
   實際：高 64.75 公尺、直徑 60.96、原本 30 節車廂，1944 年火災後剩 15 節。遊戲：高 65、直徑 61、15 節車廂。旁邊的光柱可以上到最高的那一節 */
function rauRie(p){const cy=34,I=EIFF,ln=(a,b,k)=>{const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]));for(let i=0;i<=n;i++)p(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,a[2]+(b[2]-a[2])*i/n,k)};
  p.disc(0,0,0,34,(a,c)=>Math.hypot(a,c)>32?rdeC(2):(a+c)%4===0?SBRICK:rdeC(1));
  for(const z of[-2,2]){for(let k=0;k<240;k++){const t=k*Math.PI/120;p(Math.cos(t)*27.6,cy+Math.sin(t)*27.6,z,I);if(k%8<4)p(Math.cos(t)*25.2,cy+Math.sin(t)*25.2,z,BXWA+0*1)}for(let k=0;k<30;k++){const t=k*Math.PI/15+.1;ln([Math.cos(t)*3,cy+Math.sin(t)*3,z],[Math.cos(t)*27,cy+Math.sin(t)*27,z],k%2?CHAIN:I)}p.disc(0,cy,z,0,I);for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)if(a*a+b*b<6)p(a,cy+b,z,rdeC(2))}
  for(let k=0;k<30;k++){const t=k*Math.PI/15+.1;ln([Math.cos(t)*27.6,cy+Math.sin(t)*27.6,-2],[Math.cos(t)*27.6,cy+Math.sin(t)*27.6,2],I)}p.box(-1,cy-1,-7,1,cy+1,7,BXCO+2);
  // 四對支架
  for(const s of[-1,1]){for(const x of[-15,-6,6,15]){ln([x,1,s*(x%5?10:8)],[Math.sign(x),cy-1,s*5],I);ln([x+Math.sign(x),1,s*(x%5?10:8)],[Math.sign(x)*2,cy-1,s*5],I);p.box(x-1,0,s*(x%5?10:8)-1,x+1,1,s*(x%5?10:8)+1,rdeC(2))}for(const y of[10,18,26]){const q=15*(1-(y-1)/33);for(let a=-q;a<=q;a++)p(a,y,s*(9-(y/33)*4),I)}}
  // 紅色車廂
  for(let k=0;k<15;k++){const t=Math.PI/2+k*Math.PI*2/15,x=Math.round(Math.cos(t)*28),y=cy+Math.round(Math.sin(t)*28)-(k===0?1:1);for(let a=-2;a<=2;a++)for(let c=-3;c<=3;c++)for(let q=-1;q<=3;q++){const e=Math.abs(a)===2||Math.abs(c)===3;p(x+a,y+q,c,q===-1?rauW:q===3?BXCO+4:!e?AIR:q===0?BXCO+4:Math.abs(a)===2&&Math.abs(c)===3?BXCO+4:q===2&&Math.abs(c)===3&&a===0?GLASS:Math.abs(c)===3&&a?GLASS:Math.abs(a)===2&&c%2===0?BXCO+4:Math.abs(c)===3&&a===0?BXCO+4:GLASS)}p(x,y+2,0,LANTERN);if(k===0){p(x-1,y,-2,BXWD+9);p(x+1,y,-2,BXWD+9);p.box(x,y,3,x,y+1,3,AIR);p.box(x-1,y-1,4,x+1,y-1,7,rauW);p.box(x-1,y,4,x-1,y,7,FENCE);p.box(x+1,y,4,x+1,y,7,FENCE);p.box(x,y,4,x,y+1,7,AIR);for(let q=1;q<=y+1;q++)p(x,q,8,GLIFT);p.box(x-1,y-1,8,x-1,y,9,FENCE);p.box(x+1,y-1,8,x+1,y,9,FENCE);p.chest(x+1,y,1,0,2)}}
  // 車站：上面兩張圓拱頂，掛著招牌燈
  for(let a=-9;a<=9;a++)for(let c=11;c<=19;c++){const e=Math.abs(a)===9||c===11||c===19;for(let y=1;y<=6;y++)p(a,y,c,y===6?TERRA+2:e?(y===5?BXCO:(a+c)%3===0?BXCO+4:y>1?GLASS:BXCO+4):AIR);p(a,0,c,(a+c)&1?rdeC(1):rdeC(4))}for(const c of[11,19]){p.box(-1,1,c,1,3,c,AIR)}p(0,5,15,GLOW);p.chest(-7,1,13,5,1);p.box(4,1,13,7,1,13,DTAB);for(let a=-8;a<=8;a++)p(a,7,19,a%2?GLOW:BXCO+4);
  // 普拉特的小攤、旋轉木馬
  for(const[a,c,k]of[[-26,18,4],[-20,26,9],[22,22,6],[28,12,7]]){p.box(a-2,1,c-2,a+2,1,c+2,BXCO);p.box(a-1,1,c-1,a+1,1,c+1,AIR);for(const x of[-2,2])for(const z of[-2,2])p.box(a+x,1,c+z,a+x,3,c+z,FENCE);for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++)p(a+x,4+(Math.max(Math.abs(x),Math.abs(z))<2?1:0),c+z,x%2?rdeC(k):BXCO);p(a,3,c,LANTERN)}
  p.disc(-22,0,-20,8,rauW);p.box(-22,1,-20,-22,6,-20,GOLDL);p.cone(-22,6,-20,8,4,(a,c)=>Math.round(Math.atan2(c,a)*4)%2?BXCO+4:BXCO);for(let k=0;k<8;k++){const t=k*Math.PI/4,x=Math.round(-22+Math.cos(t)*6),z=Math.round(-20+Math.sin(t)*6);p.box(x,1,z,x,5,z,FENCE);p(x,2,z,k%2?BXCO:BXCO+12);p(x,3,z,GOLDL)}p(-22,5,-19,GLOW)}
/* ---------- 美泉宮 ----------
   實際：正面寬約 175～180 公尺、一共 1441 個房間、大廊廳約 43×10；高度和深度以約 24、55 估計。遊戲：寬 175、含兩側前伸的翼樓深 58、高 24（中央含閣樓 28），大廊廳 43×10。花園在南邊 */
function rauSch(p){const Y=SANDSTONE,W=BXCO,L=rdeC(1),H=22;
  const wall=(a,y,n,mid)=>{const o=rauMod(a,5);if(y===1)return rdeC(2);if(y===7||y===H||y===H-1&&o===0||y===17)return W;if(y<7)return y%3===0?L:o===2||o===3?(y<6?(o===2?rauGl(a,y,3):COPG):Y):Y;if(o===0)return W;const f=y<17?y-8:y-17;if(o===2&&(y>=9&&y<=13||y>=18&&y<=20))return rauGl(a,y,5);if((o===1||o===3)&&(y>=9&&y<=13||y>=18&&y<=20))return BXCO+7;if(o===2&&(y===14||y===15))return W;return Y};
  const body=(u0,w0,u1,w1,H1)=>{for(let u=u0;u<=u1;u++)for(let w=w0;w<=w1;w++){const eu=u===u0||u===u1,ew=w===w0||w===w1,e=eu||ew;p(u,0,w,(u+w)&1?rdeC(1):CALCITE);for(let y=1;y<=H1;y++)p(u,y,w,e?(y>H?(rauMod(eu?w:u,5)===0||y===H1?W:y===H+3&&rauMod(eu?w:u,5)===2?GLASS:Y):wall(eu?w:u,y)):y===7||y===17?rauW:y===H1?rdeC(1):AIR);if(e){p(u,H1+1,w,rauMod(u+w,3)?BXWA+1:W);}else{const d=Math.min(u-u0,u1-u,w-w0,w1-w);if(d<=6||true)p(u,H1+Math.min(3,1+(d>>1)),w,BXCO+12)}}};
  body(-87,-12,87,12,H);body(-87,-45,-62,-13,H-5);body(62,-45,87,-13,H-5);body(-22,-15,22,15,H+5);
  for(let u=-85;u<=85;u+=10)for(const w of[-12,12])if(Math.abs(u)>23)rauSt(p,u,H+1,w);for(let u=-20;u<=20;u+=8)for(const w of[-15,15])rauSt(p,u,H+6,w);
  p.box(-21,8,-14,21,16,14,AIR);p.box(-21,17,-14,21,17,14,rauW);p.box(-21,7,-14,21,7,14,rauW);
  // 大廊廳：白牆金飾、三幅天頂畫、水晶燈、長鏡
  for(let u=-21;u<=21;u++)for(let w=-14;w<=-4;w++){p(u,7,w,(u+w)%4===0||(u-w)%4===0?BXWD+9:BXWD+1);const v=Math.abs(rauMod(u+21,14)-7);p(u,17,w,v>5||w===-14||w===-4?GOLDL:hash(u>>1,4,w>>1)<.3?BXCO+8:hash(u>>1,5,w>>1)<.4?BXCO+11:ICING+2);if(w===-4)for(let y=8;y<=16;y++){const o=rauMod(u,6);p(u,y,w,o===0?GOLDL:y===16||y===8?W:Math.abs(u)<=1&&y<12?AIR:o===3&&y<14?PICE:W)}}
  for(let u=-21;u<=21;u++)for(let y=8;y<=16;y++){const o=rauMod(u,6);p(u,y,-14,o===0?(y===12?GOLDL:W):o===3||o===2||o===4?(y<15?AIR:W):W);if(y<15&&(o===3||o===2||o===4))p(u,y,-15,o===3||y%3?GLASS:W)}for(const u of[-14,0,14])for(const w of[-9]){p(u,16,w,CHAIN);p(u,15,w,CHAIN);p.disc(u,14,w,2,(a,c)=>(a+c)&1?GLOW:GOLDL,.8);p(u,13,w,GLOW)}for(let u=-18;u<=18;u+=6){p(u,11,-13,LANTERN);p(u,12,-5,LANTERN)}
  // 小廊廳（面花園）
  for(let u=-21;u<=21;u++)for(let w=-3;w<=14;w++)p(u,17,w,(u+w)%7===0?GOLDL:W);for(let u=-12;u<=12;u+=12){p(u,16,6,CHAIN);p(u,15,6,GLOW)}for(let u=-20;u<=20;u+=4){p(u,8,-2,BXWD+9)}for(let u=-16;u<=16;u+=4)p.box(u,8,3,u,8,8,BXCO);for(let u=-16;u<=16;u+=4)p(u,9,5,CANDLE+3);
  p.box(-1,8,15,1,11,15,AIR);p.box(-1,8,-15,1,11,-14,AIR);p.box(-1,8,-4,1,11,-4,AIR);
  // 南北兩側都有上到二樓的雙臂樓梯
  for(const s of[-1,1]){for(let u=-6;u<=6;u++)for(let d=16;d<=20;d++){p(u,7,s*d,L);if(d===20||Math.abs(u)===6)p(u,8,s*d,BXWA+1);if(d===20&&u%4===0||Math.abs(u)===6&&d%4===0)p.box(u,1,s*d,u,6,s*d,W)}for(const q of[-1,1])for(let i=0;i<=7;i++)for(let k=0;k<2;k++)for(let d=16;d<=19;d++){const u=q*(7+i*2+k),h=7-i;if(h<1)continue;p.box(Math.min(u,u),1,Math.min(s*d,s*d),u,h,s*d,L);if(d===19)p(u,h+1,s*d,BXWA+1)}for(const q of[-1,1])p.box(q*6,8,Math.min(s*16,s*19),q*6,9,Math.max(s*16,s*19),AIR);for(const q of[-1,1])p.box(q*6,8,s*19,q*6,8,s*19,AIR);
    p.box(-2,1,Math.min(s*12,s*15),2,5,Math.max(s*12,s*15),AIR)}p.box(-2,0,-15,2,0,15,rdeC(1));for(let u=-18;u<=18;u+=9)for(const w of[-8,0,8]){p.box(u,1,w,u,6,w,W);p(u+3,6,w,LANTERN)}
  // 底層貫通，掛燈；兩側房間：藍色中國廳、鏡廳
  for(const s of[-1,1]){const a=s*23,b=s*86;for(let u=Math.min(a,b);u<=Math.max(a,b);u++){if(u%12===0)for(let w=-11;w<=11;w++)for(let y=8;y<=16;y++)p(u,y,w,Math.abs(w-6)<2&&y<12?AIR:s<0?(hash(u,y,w)<.2?BXCO+9:BXCO+8):(y%4===0?GOLDL:hash(u,y,w)<.25?ICING:ICING+2));if(u%12===6){p(u,16,0,CHAIN);p(u,15,0,GLOW);p(u,6,0,LANTERN);p(u,8,-8,DTAB);p(u+1,8,-8,BXWD+9);p.box(u-2,8,-3,u+2,8,2,WRUG)}}p.box(Math.min(s*22,s*23),8,4,Math.max(s*22,s*23),11,7,AIR);p.box(Math.min(s*22,s*23),1,-1,Math.max(s*22,s*23),4,1,AIR);p.box(s*22,7,4,s*23>0?s*23:s*22,7,7,rauW)}p(-40,8,-9,BED);p.chest(78,8,-6,0,2);p.chest(-19,8,-12,1,1);
  for(const s of[-1,1])p.box(s*74-1,1,-46,s*74+1,4,-45,AIR);
  // 前庭：兩座噴泉、鐵門、哨亭
  for(const s of[-1,1]){const x=s*30;p.disc(x,1,-52,7,L,5.6);p.disc(x,1,-52,5,WATER);p.disc(x,0,-52,7,L);p.box(x,1,-52,x,4,-52,L);p.disc(x,5,-52,1.5,L);p(x,6,-52,WATER);p.box(s*52-2,1,-70,s*52+2,9,-66,Y);p.box(s*52-3,10,-71,s*52+3,10,-65,W);p.box(s*52,11,-68,s*52,16,-68,L);p(s*52,17,-68,GOLDL)}for(let u=-49;u<=49;u++)if(Math.abs(u)>4){p.box(u,1,-68,u,u%7===0?5:3,-68,u%7===0?Y:BXPN+1);if(u%7===0)p(u,6,-68,GOLDL)}}
/* ---------- 海神噴泉與凱旋亭 ----------
   實際：凱旋亭長 135 公尺、寬約 15、高 26，1775 年蓋在約 60 公尺高的山丘上。遊戲：135×15×26；山丘只做 36 公尺高，花園也比實際短 */
function rauGlo(p){const S=(a,y)=>hash(a,y,5)<.2?CALCITE:hash(a,y,5)<.6?PALE:SANDSTONE,W=CALCITE;
  p.box(-68,0,-8,68,0,8,rdeC(1));
  for(let u=-67;u<=67;u++)for(let w=-7;w<=7;w++){const a=Math.abs(u),cen=a<=14,top=cen?17:13,o=cen?rauMod(u+14,28/3)-14/3:rauMod(a-14,8.4)-4.2,ar=Math.abs(o),F=Math.abs(w)>=6,end=a>=57;if(end){const h=Math.max(0,13-(a-57));if(a<=57)for(let y=1;y<=13;y++)p(u,y,w,S(u,y));else if(Math.abs(w)<=4)for(let y=1;y<=h;y++)p(u,y,w,y===h?W:S(u,y));else for(let y=1;y<=Math.min(4,h+1);y++)p(u,y,w,S(u+w,y));continue}
    const R=cen?3.2:2.7,sp=cen?9:7,open=y=>y<=sp?ar<=R:Math.hypot(o,y-sp)<=R;
    for(let y=1;y<=top;y++){let b=AIR;if(F){b=open(y)?(cen&&Math.abs(w)===6?(y%4===0||Math.abs(ar-1.5)<.4?W:GLASS):AIR):y===top||y===top-1?W:ar>R+.6&&Math.abs(w)===7&&y<sp?W:S(u,y)}else if(y===top)b=S(u,w);else if(cen&&a===14)b=S(w,y);else if(!cen&&y===top-1)b=W;p(u,y,w,b)}p(u,top+1,w,F||cen&&a===14||a===56?BXWA+1:AIR)}
  // 屋頂平台的欄杆在樓梯口斷開；中央頂上的戰利品和老鷹
  for(const s of[-1,1]){p.box(s*56,14,-3,s*56,14,3,AIR);p.box(Math.min(s*14,s*15),14,-1,Math.max(s*14,s*15),17,1,AIR);for(let i=0;i<4;i++)p.box(s*(18-i),13,-5,s*(18-i),14+i,-5+1,W),p.box(Math.min(s*14,s*15),18,-5,Math.max(s*14,s*15),19,-4,AIR)}
  for(let i=0;i<=3;i++)p.box(-7+i,18+i,-4+i,7-i,18+i,4-i,S(i,2));p.disc(0,22,0,1,W);p.box(-1,23,0,1,24,0,COPG);p.box(-4,24,0,4,24,0,COPG);p.box(-3,25,0,3,25,0,COPG);p(0,26,0,COPG);p.box(0,1,-6,0,4,6,AIR);p.box(-1,1,-7,1,4,7,AIR);p.box(-1,1,6,1,3,6,AIR);
  for(const a of[-9,0,9]){p(a,15,0,GLOW);p(a,16,0,CHAIN)}for(const a of[-10,-6,6,10])for(const c of[-3,3]){p(a,1,c,DTAB);p(a+1,1,c,BXWD+9)}p.chest(-12,1,0,1,1);for(const s of[-1,1])for(let k=0;k<4;k++){const a=s*(14+8.4*k+8.4);for(const c of[-7,7]){p.box(Math.round(a),14,c,Math.round(a),16,c,W);p(Math.round(a),17,c,SANDSTONE)}}
  // 山腳的海神噴泉（在花園底端，低 36 公尺）
  const B=-36,Z=-109,q=rauOff(p,0,Z,B);q.box(-30,0,-14,30,0,10,rdeC(1));for(let a=-27;a<=27;a++)for(let c=-12;c<=8;c++){const e=Math.max(Math.abs(a)-24,Math.abs(c+2)-8)+(Math.abs(a)>18?Math.hypot(Math.abs(a)-18,c+2)*.2-1:0);q(a,1,c,e>1.4?AIR:e>.2?W:WATER)}
  for(let a=-27;a<=27;a++)for(let c=7;c<=11;c++){const h=8-Math.abs(a)*.02;for(let y=0;y<=h;y++)q(a,y,c,y===Math.floor(h)?W:Math.abs(a)%9===0?W:S(a,y));if(Math.abs(a)%9===0)rauSt(q,a,9,c===9?9:7)}for(let i=0;i<90;i++){const a=Math.round((hash(i,1,1)-.5)*24),c=Math.round(hash(i,2,1)*9-2),h=Math.max(1,Math.round((1-Math.abs(a)/13)*6*hash(i,3,1)+1));for(let y=1;y<=h;y++)q(a,y,c,hash(i,y,3)<.3?MOSSY:rdeC(1))}
  rauSt(q,0,8,3,W);q.box(0,11,3,0,12,3,W);q.box(2,8,3,2,14,3,GOLDL);q(1,10,3,W);for(const a of[-9,-4,5,10]){q.box(a,2,-3,a+2,3,-3,W);q.box(a+2,4,-3,a+2,5,-3,W);q(a,4,-3,W)}for(const a of[-6,0,7])for(let y=1;y<=6;y++)q(a,y,0,WATER)}
/* ---------- 薩爾斯堡：主教座堂與主教宮廣場 ----------
   實際：長 101 公尺、橫廳寬 69（另有 68 的說法）、雙塔 81、圓頂 79、中殿高 32。遊戲：101×69、塔 81、圓頂 79、中殿 32。正面朝西 */
function rauDom(p){const W=CALCITE,L=rdeC(1),S=(a,y,c=0)=>hash(a>>1,y>>1,c>>1)<.25?PALE:hash(a>>1,y>>1,c>>1)<.6?rdeC(1):CALCITE,R=COPG;
  // 十字形平面：中殿寬 45、橫廳和聖壇都是三葉形
  const inn=(u,w)=>{const a=Math.abs(w);return u>=-42&&u<=12&&a<=16||u>=-42&&u<=12&&a<=22||u>12&&u<=36&&a<=20||Math.hypot(u-24,a-20)<=14.5||u>=36&&Math.hypot(u-38,w)<=12.5},hi=(u,w)=>Math.abs(w)<=9&&u<=40||Math.abs(u-24)<=10&&Math.abs(w)<=24||Math.hypot(u-24,Math.abs(w)-22)<=12.5||u>=36&&Math.hypot(u-38,w)<=12.5;
  for(let u=-44;u<=52;u++)for(let w=-36;w<=36;w++){if(!inn(u,w))continue;const e=!inn(u+1,w)||!inn(u-1,w)||!inn(u,w+1)||!inn(u,w-1),h=hi(u,w),H=h?30:17,he=h&&(!hi(u+1,w)||!hi(u-1,w)||!hi(u,w+1)||!hi(u,w-1)),f=Math.abs(w)>=Math.abs(u-24)||u<12?u:w,o=rauMod(f,8);
    for(let y=0;y<=H+1;y++){let b=AIR;if(y===0)b=(u+w)&1?rdeC(1):TERRA+1;else if(e){b=y===16||y===H||y===H+1?L:o===0?L:(o>=3&&o<=5)&&(y>=5&&y<=11||h&&y>=20&&y<=26)?rauGl(f,y,2):S(f,y)}else if(he&&u<14){b=y>=18?((o>=3&&o<=5)&&y>=20&&y<=26?rauGl(f,y,2):y>=H?L:S(f,y)):o===0||o===7||y>=14||o===1&&y>11||o===6&&y>11?(y===13||y===15?L:W):AIR}
      else if(h){const c=Math.abs(u-24)>10||u<13?Math.abs(w)/9:0,v=30-Math.round(Math.min(1,c)**2*4);b=y>=v?(y===v&&(rauMod(u,8)===0||Math.abs(w)===3)?BXCO+2:W):AIR}else b=y>=16?W:AIR;p(u,y,w,b)}
    const r=h?Math.max(0,Math.round((10-Math.min(10,Math.abs(u-24)<=10&&Math.abs(w)>9?Math.abs(u-24):Math.abs(w)))*.7)):0;p(u,H+1+(h?1+r:0),w,h||e?R:R);if(h&&r)p(u,H+1+r,w,R)}
  // 十字中央與圓頂
  for(let y=26;y<=36;y++)p.disc(24,y,0,9.4,AIR);for(let y=31;y<=40;y++)for(let a=-11;a<=11;a++)for(let c=-11;c<=11;c++){const o=rdeO(a,c);if(o<=11&&o>9.4)p(24+a,y,c,y===40||y===31?L:S(a,y,c))}
  for(let y=41;y<=54;y++)p.disc(24,y,0,12,(a,c)=>{const o=rdeO(a,c);if(o>11||o<9.4)return AIR;const f=Math.abs(a)>Math.abs(c)?c:a;return y===54||y===41?L:Math.abs(f)<=1&&y>43&&y<52?GLASS:S(a,y,c)},8);p.disc(24,55,0,12,L,9);
  rauDome(p,24,56,0,11,13,(a,c)=>Math.abs(Math.sin(Math.atan2(c,a)*4))<.12?CU3:R);for(let y=69;y<=74;y++)p.disc(24,y,0,2.4,(a,c)=>a&&c?W:GLASS,1);p.cone(24,75,0,2.4,2,R);p.box(24,77,0,24,79,0,GOLDL);
  // 西面：大理石正面與雙塔
  for(let w=-17;w<=17;w++)for(let y=0;y<=44;y++)for(let u=-46;u<=-43;u++){const a=Math.abs(w),m=[-10,0,10].some(c=>Math.abs(w-c)<=(y>9?1:3))&&y>=1&&y<=10,top=y>32?a>12-(y-33)*1:false;if(top)continue;let b=u===-46?(m?AIR:y===12||y===13||y===23||y===32?W:[-15,-5,5,15].includes(w)?W:[-10,0,10].includes(w)&&(y>=16&&y<=20||y>=26&&y<=29)||Math.abs(Math.abs(w)-10)===1&&y>=16&&y<=20?GLASS:S(w,y)):u===-43?(m?AIR:S(w,y)):y===0?L:y===14||y===32?L:AIR;if(u===-46&&y>32)b=a>10-(y-33)?W:S(w,y);if(y===33)b=W;p(u,y,w,b)}
  for(const w of[-10,0,10]){p.box(-46,11,w-1,-46,11,w+1,GOLDL);p.box(-43,1,w-2,-42,8,w+2,AIR);}for(const w of[-14,-6,6,14]){p.box(-48,0,w,-48,1,w,L);p.box(-48,2,w,-48,5,w,W);p(-48,6,w,GOLDL)}for(const w of[-6,6]){rauSt(p,-46,34,w,W)}rauSt(p,-46,45,0,GOLDL);
  for(const s of[-1,1])for(let y=0;y<=62;y++)for(let a=-5;a<=5;a++)for(let c=-5;c<=5;c++){const m=Math.max(Math.abs(a),Math.abs(c)),f=Math.abs(a)>Math.abs(c)?c:a,W0=s*22;if(m<5){if(y===0||y%16===0)p(-44+a,y,W0+c,L);else p(-44+a,y,W0+c,AIR);continue}const f0=y%16;p(-44+a,y,W0+c,f0===0||f0===15||y===62?W:Math.abs(f)===5||Math.abs(f)===4?W:Math.abs(f)<=1&&f0>=4&&f0<=11?(y>48?AIR:GLASS):S(a+c,y))}
  for(const s of[-1,1]){const w=s*22;p.disc(-44,63,w,5.5,W);for(let y=64;y<=69;y++)p.disc(-44,y,w,4.6,(a,c)=>rdeO(a,c)>4.4?AIR:a===0||c===0?AIR:W,3);rauDome(p,-44,70,w,4.8,4,R);p.disc(-44,75,w,1.2,W);p.disc(-44,76,w,1.2,W);p.disc(-44,77,w,1.4,R);p(-44,78,w,R);p.box(-44,79,w,-44,81,w,GOLDL);p(-44,66,w,BELL);p(-44,67,w,BXWD+8);p.box(-40,1,w-s*1-1,-38,3,w-s*1+1,AIR)}
  for(let y=1;y<=64;y++)p(-47,y,-25,GLIFT);p.box(-46,64,-24,-42,65,-20,AIR);p.box(-49,49,-24,-49,50,-20,AIR);
  // 祭壇、長椅、五座管風琴、天頂燈
  p.box(40,0,-6,48,1,6,L);p.box(44,2,-1,45,2,1,W);p.box(48,2,-3,48,12,3,W);p.box(47,4,-2,47,9,2,BXCO+3);p.box(47,5,-1,47,8,1,BXCO+9);p.box(47,10,0,47,12,0,GOLDL);p(44,3,-1,CANDLE+3);p(44,3,1,CANDLE+3);
  for(let u=-34;u<=8;u+=2)for(const s of[-1,1])for(let a=2;a<=6;a++)p(u,1,s*a,BXWD+9);for(const u of[14,33])for(const s of[-1,1]){p.box(u,1,s*8,u,9,s*8,W);p.box(u,10,s*8,u,14,s*8,IRONBLK);p(u,15,s*8,GOLDL)}p.box(-41,12,-8,-38,12,8,W);for(let w=-7;w<=7;w++)for(let y=0;y<9-Math.abs(w)%3*2;y++)p(-41,13+y,w,w%3===0?GOLDL:IRONBLK);
  for(let u=-30;u<=6;u+=9){for(let y=24;y<=29;y++)p(u,y,0,CHAIN);p(u,23,0,GLOW);for(const s of[-1,1]){p(u,12,s*15,GLOW);for(let y=13;y<16;y++)p(u,y,s*15,CHAIN)}}for(let k=0;k<8;k++){const t=k*Math.PI/4+.4;p(24+Math.cos(t)*9,42,Math.sin(t)*9,LANTERN)}p.chest(42,2,4,0,2);p.disc(-34,1,8,1.4,CU1);
  // 主教宮廣場的巴洛克噴泉（北側）
  const q=rauOff(p,0,-44);q.disc(0,0,0,8,L);q.disc(0,1,0,7.4,L,6);q.disc(0,1,0,6,WATER);q.disc(0,1,0,2,W);q.box(-1,2,-1,1,4,1,W);q.disc(0,5,0,3,W);q.box(0,6,0,0,8,0,W);q.disc(0,9,0,1.4,W);q(0,10,0,W);q(0,11,0,W);q(0,12,0,WATER);for(const[a,c]of[[4,0],[-4,0],[0,4],[0,-4]]){q(a,1,c,W);q(a,2,c,W);q(a,3,c,W)}}
/* ---------- 薩爾斯堡要塞 ----------
   實際：整座約 250×150 公尺，站在老城南邊的山上，11 世紀開始蓋；各棟高度查不到官方數字，照照片估計。遊戲：250×148（含岩壁上的外牆），地面比老城高 82 公尺，主樓高 34（含屋頂約 47）、照照片估計 */
function rauFor(p){const S=(a,y,c=0)=>{const q=hash(a>>1,y>>1,(c>>1)+5);return q<.12?rdeC(1):q<.8?CALCITE:PALE},R=TERRA+3,R2=BXCO+2;
  const ell=(u,w)=>Math.hypot(Math.max(0,Math.abs(u)-62),Math.max(0,Math.abs(w)-18))-54;
  for(let u=-122;u<=122;u++)for(let w=-76;w<=76;w++){const e=ell(u,w);if(e>2)continue;if(e<0){p(u,0,w,hash(u,1,w)<.3?SBRICK:hash(u,1,w)<.9?COBBLE:GRASS);for(let y=1;y<6;y++)p(u,y,w,AIR);if(e>-6)p(u,5,w,SBRICK)}else for(let y=-16;y<=9;y++){const a=rauMod(Math.round(Math.atan2(w,u)*60),4);p(u,y,w,y===9?(a<2?S(u,y,w):AIR):y===8?rdeC(1):e<1?S(u,y,w):y===4&&a===0?AIR:S(u,y,w))}}
  const bd=(u0,w0,u1,w1,H,rk,rf=.9,o=3)=>{for(let u=u0;u<=u1;u++)for(let w=w0;w<=w1;w++){const eu=u===u0||u===u1,ew=w===w0||w===w1,e=eu||ew,f=eu?w:u;p(u,0,w,rauW);for(let y=-2;y<=H;y++)if(e||y>0)p(u,y,w,e?(rauMod(f,4)===2&&y>3&&y%5>1&&y%5<4&&y<H-1?rauGl(f,y,1):y===H?rdeC(1):S(f,y)):y%5===0||y===H?rauW:AIR)}rdeGab(p,u0,w0,u1,w1,H+1,rf,rk,u1-u0<w1-w0,S(1,1))};
  // 主樓「高城」：四角圓塔、紅褐屋頂
  bd(-34,-18,18,14,34,R,.7);for(const[a,c]of[[-34,-18],[18,-18],[-34,14],[18,14]]){for(let y=-2;y<=39;y++)p.disc(a,y,c,4.6,(x,z)=>y%6===3&&(x===0||z===0)?GLASS:y===39?rdeC(1):S(x,y,z),3.2);rdeCone(p,a,40,c,5.4,8,R);p(a,49,c,GOLDL)}
  // 外圍各棟：軍械庫、廚房、鐘塔、聖喬治禮拜堂、鐘樓
  bd(-80,-40,-48,-26,20,R2);bd(-84,-12,-70,26,16,R);bd(34,-40,66,-26,20,R);bd(76,-20,90,18,12,R2);bd(-40,30,20,44,13,R);bd(-64,34,-50,48,20,R2,1.1);
  for(let y=0;y<=30;y++)for(let a=-4;a<=4;a++)for(let c=-4;c<=4;c++)if(Math.max(Math.abs(a),Math.abs(c))===4)p(44+a,y,24+c,y===30||y===22?rdeC(1):y>23&&y<29&&Math.abs(a)<2||y>23&&y<29&&Math.abs(c)<2?AIR:S(a+c,y));for(let i=0;i<=8;i++)for(let a=-5;a<=5;a++)for(let c=-5;c<=5;c++)if(Math.max(Math.abs(a),Math.abs(c))===Math.round(5*(1-i/8.5)))p(44+a,31+i,24+c,R);p(44,26,24,BELL);p(44,27,24,BXWD+8);p.box(44,40,24,44,42,24,GOLDL);p.box(43,1,20,45,3,20,AIR);
  for(let u=0;u<=14;u++)for(let w=20;w<=27;w++){const e=u===0||u===14||w===20||w===27;for(let y=1;y<=8;y++)p(u,y,w,e?(u%4===2&&y>2&&y<7?GLASS:S(u,y)):AIR);p(u,0,w,rdeC(1))}rdeGab(p,0,20,14,27,9,1.2,R,false,S(1,1));p.box(0,1,23,0,3,24,AIR);p.box(12,1,22,12,2,25,rdeC(1));p(12,3,23,CANDLE+2);for(const u of[3,5,7])for(const w of[22,25])p(u,1,w,BXWD+9);p(7,8,23,LANTERN);
  // 大門與東側入口
  for(let u=114;u<=122;u++)for(let w=-6;w<=8;w++)for(let y=-6;y<=13;y++){const g=Math.abs(w-1)<=2&&y>=1&&y<=5;if(ell(u,w)<4&&(y<1||!g))p(u,y,w,y<1?SBRICK:y===13?(w%2?S(w,y):AIR):y===12?rdeC(1):u===114||u===122||Math.abs(w-1)>=6||y>8?(u===122&&y>6&&y<10&&Math.abs(w-1)<2?BXCO+4:S(u+w,y)):S(u,y,w));else if(g)p(u,y,w,AIR)}p.box(112,0,-1,126,0,3,COBBLE);p.box(112,1,-1,114,5,3,AIR);p(118,5,1,LANTERN);
  // 進主樓：王公廳與金色大廳
  p.box(18,1,-3,18,4,-1,AIR);p.box(-34,1,-3,-34,4,-1,AIR);p.box(-9,1,14,-7,4,14,AIR);p.box(48,1,-26,50,3,-26,AIR);p.box(-66,1,-26,-64,3,-26,AIR);p.box(-70,1,6,-70,3,8,AIR);p.box(76,1,-2,76,3,0,AIR);p.box(-12,1,30,-10,3,30,AIR);for(const[a,c]of[[50,-29],[-64,-28],[-77,7],[83,-1],[-10,37]])p(a,4,c,LANTERN);for(let y=1;y<=26;y++)p(15,y,9,GLIFT);for(const y of[5,10,15,20,25])p.box(12,y+1,6,14,y+2,10,AIR);
  for(let u=-28;u<=8;u++)for(let w=-15;w<=11;w++)for(let y=16;y<=24;y++){const e=u===-28||u===8||w===-15||w===11;p(u,y,w,y===24?((rauMod(u,4)===0&&rauMod(w,4)===0)?GOLDL:BXCO+9):e?(y===16?rauW:y<20?BXCO+4:y===20?GOLDL:hash(u,y,w)<.2?GOLDL:BXCO+9):AIR);if(y===16)p(u,15,w,(u+w)&1?rauW:rauL)}p.box(8,16,7,8,18,9,AIR);for(const w of[-7,3])for(const u of[-20,-10,0]){p.box(u,16,w,u,23,w,TERRA+2);p(u,17,w,GOLDL);p(u+4,23,w,CHAIN);p(u+4,22,w,GLOW)}p.box(-27,16,-3,-27,21,-1,BXCO+7);p(-27,22,-2,GOLDL);p(-26,16,-2,BXWD+9);p.chest(-26,16,8,1,2);
  p.box(-30,1,-14,-30,3,10,BXCO+2);for(let w=-12;w<=8;w+=4){p(-29,1,w,CANNON);p(-20,4,w,LANTERN);p(0,4,w,LANTERN);p(-10,9,w,LANTERN)}
  // 庭院：老椴樹、水井、朝北看老城的平台
  const T=[30,2];for(let y=1;y<=7;y++)p(T[0],y,T[1],LOG);for(let a=-5;a<=5;a++)for(let b=-3;b<=4;b++)for(let c=-5;c<=5;c++)if((a*a+c*c)/25+b*b/16<1.05-hash(a,b,c)*.2)p(T[0]+a,10+b,T[1]+c,LEAVES);p.disc(56,1,-6,2.4,rdeC(1),1.2);p.disc(56,0,-6,1.4,WATER);for(const w of[-8,-4])p.box(56,2,w,56,5,w,rauL);p.box(56,6,-8,56,6,-4,TERRA+3);p.chest(58,1,-30,5,1);
  for(let k=0;k<14;k++){const t=k*.45,a=Math.round(Math.cos(t)*100),c=Math.round(Math.sin(t)*56);if(ell(a,c)<-3)p(a,1,c,LANTERN)}for(let u=-66;u<=70;u+=8){p.box(u,1,-70,u,5,-70,AIR);p(u,1,-69,CANNON)}
  // 上城牆的步道
  for(const s of[-1,1])for(let i=0;i<=5;i++)p.box(s*(40+i),1,s*-62,s*(40+i),i,s*-62+(s>0?2:0),SBRICK)}
/* ---------- 哈修塔特湖畔 ----------
   實際：小鎮夾在陡山和湖之間，最寬只有一兩百公尺；教堂尖塔的高度查不到官方數字，以約 48 估計。遊戲：湖岸一段約 230 公尺，尖塔 48 */
function rauHal(p){const ox=300,oz=330,g=(u,w)=>rauHt(u+ox,w+oz)[0]-RAUG,W=BXCO,K=[ICING+2,SANDSTONE,ROSES,BXCO+8,CALCITE,BXCO+6,ICING+1,BXCO+11,PALE,TERRA+3];
  // 房子：u0,w0 起，寬 n（沿湖）、深 d；下兩層粉刷、上層木造、陡屋頂和花臺；朝東（湖）
  const hs=(u0,w0,n,d,fl,k,wd,op)=>{let y0=1;for(let c=0;c<n;c++)y0=Math.max(y0,Math.min(30,g(u0+d,w0+c)));const y1=1,H=y0-0+fl*3+1;for(let a=0;a<=d;a++)for(let c=0;c<n;c++){const e=a===0||a===d||c===0||c===n-1,f=a===0||a===d?c:a;for(let y=y1-1;y<=H;y++){if(!e){p(u0+a,y,w0+c,y<=y0?(y===y0?rauW:STONE):(y-y0)%3===0?rauW:AIR);continue}const v=(y-y0+30)%3,up=y>y0+3*(fl-wd);p(u0+a,y,w0+c,y<=y0?SBRICK:v===2&&f%2===1&&f<(a===0||a===d?n:d)-1?rauGl(f,y,u0):up?(v===0?rauL:rauW):K[k])}}
    rdeGab(p,u0,w0,u0+d,w0+n-1,H+1,1.15,hash(u0,1,w0)<.5?BXCO+2:TERRA+3,false,rauW);for(let y=y0+3;y<H;y+=3)for(let c=1;c<n-1;c++){p(u0+d+1,y,w0+c,rauW);p(u0+d+1,y+1,w0+c,c%2?FENCE:[FLOWER_R,WFL+1,FLOWER_Y][c%3]);if(c%2)p(u0+d+1,y+1,w0+c,FENCE)}
    const m=n>>1;p.box(u0+d,y0+1,w0+m,u0+d,y0+2,w0+m,op?AIR:rauL);if(op){for(let y=y0+1;y<=y0+2;y++)p.box(u0+1,y,w0+1,u0+d-1,y,w0+n-2,AIR);p(u0+2,y0+1,w0+1,DTAB);p(u0+4,y0+1,w0+1,BXWD+9);p(u0+d-3,y0+3,w0+m,LANTERN)}return y0};
  // 市集廣場兩側、沿湖、山坡上三排
  let i=0;for(const[u,w,n,d,f]of[[-32,-112,9,10,3],[-32,-100,8,10,4],[-32,-88,10,10,3],[-31,-74,8,9,4],[-32,-62,9,10,3],[-34,-49,9,10,4],[-36,-26,10,10,4],[-36,-12,9,10,3],[-37,1,9,10,4],[-36,14,10,10,3],[-32,54,9,10,4],[-32,66,8,10,3],[-32,78,10,10,4],[-32,92,9,10,3],[-10,-108,8,9,2],[-10,-96,9,9,3],[-9,-82,8,8,2],[-9,-70,9,8,3],[-9,56,8,8,2],[-9,68,9,8,3],[-9,82,8,8,2]])hs(u,w,n,d,f,(i*7+3)%10,1+(i%2),i===8||i===3),i++;
  for(const[u,w,n,d,f]of[[-52,-94,8,8,2],[-50,-78,9,8,2],[-53,-60,8,8,3],[-54,-30,8,8,2],[-56,-14,9,8,2],[-56,4,8,8,3],[-53,24,8,8,2],[-52,70,9,8,2],[-52,86,8,8,3]])hs(u,w,n,d,f,(i*7+3)%10,2),i++;
  // 市集廣場：聖三一柱、噴泉、咖啡座
  for(let u=-25;u<=-1;u++)for(let w=-38;w<=26;w++)if(g(u,w)<=1)p(u,1,w,(u+w)%6===0||rauMod(u-w,6)===0?rdeC(1):hash(u,3,w)<.4?SBRICK:COBBLE);p.disc(-13,2,-4,3,rdeC(1));p.disc(-13,3,-4,2,rdeC(1));p.box(-13,4,-4,-13,10,-4,W);p.disc(-13,11,-4,1,GOLDL);p(-13,12,-4,GOLDL);p.disc(-13,2,8,2.4,rdeC(1),1.2);p.disc(-13,2,8,1.2,WATER);p.box(-13,2,8,-13,4,8,rdeC(1));for(const[a,c]of[[-20,-14],[-20,-20],[-7,-16],[-19,18],[-7,16]]){p(a,2,c,DTAB);p(a+1,2,c,BXWD+10);p(a-1,2,c,BXWD+10);p.box(a,3,c,a,4,c,FENCE);p.box(a-1,5,c-1,a+1,5,c+1,BXCO+(c&1?4:6))}
  // 湖邊的福音教堂：細高的尖塔
  const X=-14,Z=40,C=(a,y)=>hash(a,y,8)<.12?PALE:CALCITE;for(let a=-9;a<=9;a++)for(let c=-6;c<=6;c++){const e=Math.abs(a)===9||Math.abs(c)===6;for(let y=1;y<=13;y++)p(X+a,y,Z+c,y===1?rdeC(1):e?(rauMod(a+9,4)===2&&Math.abs(c)===6&&y>4&&y<11?GLASS:y===13?rdeC(1):C(a+c,y)):AIR)}rdeGab(p,X-9,Z-6,X+9,Z+6,14,1.3,BXCO+2,false,CALCITE);
  for(let y=1;y<=27;y++)for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++){const m=Math.max(Math.abs(a),Math.abs(c));p(X+12+a,y,Z+c,m<3?(y===1||y===20?rauW:AIR):y===27||y===14?rdeC(1):(a===0||c===0)&&y>21&&y<26?AIR:y===17&&(a===0||c===0)?GOLDL:C(a+c,y))}
  for(let k=0;k<=20;k++){const r=k<4?4-k*.35:2.6*(1-(k-4)/17);p.disc(X+12,28+k,Z,r,BXCO+2,r>1.5?r-1.4:-1)}p(X+12,49,Z,GOLDL);p(X+12,24,Z,BELL);p(X+12,25,Z,BXWD+8);p.box(X-9,2,Z-1,X-9,4,Z+1,AIR);p.box(X+8,2,Z-1,X+10,4,Z+1,AIR);p.box(X+4,2,Z-2,X+5,2,Z+2,CALCITE);p(X+5,3,Z,CANDLE+2);for(let a=-6;a<=1;a+=2)for(const s of[-1,1])p.box(X+a,2,s>0?Z+2:Z-4,X+a,2,s>0?Z+4:Z-2,BXWD+9);for(const a of[-5,1]){p(X+a,12,Z,LANTERN);p(X+a,13,Z,CHAIN)}p.chest(X+7,2,Z+4,0,1);for(let y=2;y<=21;y++)p(X+14,y,Z+2,GLIFT);p.box(X+10,21,Z-2,X+13,23,Z+2,AIR);
  // 山坡上的天主堂和墓園
  const Y=g(-52,-4+0)>0?18:18,U=-50,V=-4;for(let a=-9;a<=9;a++)for(let c=-9;c<=9;c++)if(g(U+a,V+c)<Y+6)for(let y=Math.max(1,g(U+a,V+c)-1);y<=Y;y++)p(U+a,y,V+c+44,y===Y?rdeC(1):SBRICK);
  // 船屋、木棧橋、小船與天鵝
  for(const w of[-90,-64,64,90]){p.box(3,1,w,14,1,w+1,rauW);for(let x=5;x<=14;x+=3){p.box(x,-6,w,x,0,w,rauL)}p.box(8,0,w+4,13,0,w+5,rauW);p.box(8,1,w+3,13,1,w+3,rauL);p.box(8,1,w+6,13,1,w+6,rauL);p(14,1,w+4,rauL);p(14,1,w+5,rauL)}
  for(const w of[-42,30]){for(let a=3;a<=11;a++)for(let c=0;c<=6;c++){const e=c===0||c===6||a===11;p(a,1,w+c,e?rauW:WATER);if(e)for(let y=2;y<=4;y++)p(a,y,w+c,rauW);p(a,5+Math.round(3-Math.abs(c-3)),w+c,TERRA+3);if(a===3||a===11)for(let y=5;y<5+Math.round(3-Math.abs(c-3));y++)p(a,y,w+c,rauW)}p.box(11,1,w+2,11,3,w+4,AIR);p.box(11,1,w+2,11,1,w+4,WATER)}
  for(let w=-112;w<=104;w+=9)if(g(1,w)===1){p(1,2,w,FENCE);p(1,3,w,LANTERN)}for(const[a,c]of[[16,-20],[20,-14],[18,8]]){p(a,2,c,BXCO);p(a+1,2,c,BXCO);p(a+2,3,c,BXCO)}p.chest(-22,2,24,1,1)}
/* ---------- 百水公寓 ----------
   實際：1985 年完工，約 50～53 戶、屋頂和陽台上有兩百多棵樹和灌木；高度查不到，照照片以約 32 估計。遊戲：沿街 54 公尺、最高處 32。每扇窗都不一樣、線條彎彎曲曲 */
function rauHun(p){const K=[BXCO,ICING+3,BXCO+8,BXCO+4,BXCO+6,TERRA+1,BXCO+9,ROSES,ICING+2],HT=(a)=>a<10?20:a<20?26:a<30?32:a<40?24:a<48?17:12;
  const ln=(a,k)=>Math.round(k*4+1+Math.sin(a/5+k*1.7)*.9),kd=(a)=>{const x=a+Math.sin(a*.9)*1.2;return Math.floor(x/9)};
  for(let y=0;y<1;y++)for(let a=-32;a<=32;a++)for(let c=-24;c<=24;c++)if(Math.hypot(a,c)<38)p(a,Math.round(Math.max(0,Math.sin(a/6)*Math.sin(c/5)*.9)),c,hash(a>>1,2,c>>1)<.12?[TERRA,BXCO+8,BXCO+6][Math.abs(a)%3]:COBBLE);
  const seg=(L0,F,dep)=>{for(let a=0;a<L0;a++)for(let d=0;d<=dep;d++){const x=a,H=HT(x),e=d===0||d===dep||a===0||a===L0-1||HT(x+1)<H&&true||HT(x-1)<H;for(let y=0;y<=H;y++){let k=0;while(y>=ln(a,k+1))k++;const f=y-ln(a,k),z=kd(a+(k%3)*3),q=hash(z,k,3),o=rauMod(a+Math.round(q*3),5),wd=q<.5?2:3;let b=AIR;if(y===0)b=rdeC(1);else if(e){b=f===0?[BXCO+3,BXCO,BXCO+9][k%3]:K[(z*5+k*2+90)%9];if(o<wd&&f>=1&&f<=(q<.3?2:3)&&!(o===0&&f===3))b=rauGl(a,y,z);else if(o===wd&&f===1)b=[BXCO+4,BXCO+6,BXCO+9][(z+k+30)%3]}else if(f===0)b=rauW;if(y===H)b=d&&d<dep?GRASS:BXCO;F(a,y,d,b)}
      if(d>1&&d<dep-1&&hash(a,9,d)<.09&&!(a>13&&a<18)){const h=2+hash(a,8,d)*3|0;for(let y=1;y<=h;y++)F(a,H+y,d,LOG);for(let i=-2;i<=2;i++)for(let j=-1;j<=2;j++)for(let l=-2;l<=2;l++)if(i*i+l*l+j*j<5.5&&(i||l||j>0))F(a+i,H+h+j,d+l,LEAVES)}else if(d&&d<dep&&hash(a,7,d)<.2)F(a,H+1,d,[TALLGRASS,FLOWER_Y,FLOWER_R,BUSH][hash(a,6,d)*4|0])}};
  seg(54,(a,y,d,b)=>p(a-27,y,8-d,b),13);
  // 金色洋蔥頂、彩色柱子撐起的入口
  for(const[a,c,h]of[[-1,1,33],[-17,-3,21],[14,1,25]]){p.disc(a,h,c,2.4,BXCO);p.disc(a,h+1,c,2,BXCO+9);p.disc(a,h+2,c,2,BXCO);rauDome(p,a,h+3,c,2.8,4,a<-10?BXCO+9:GOLDL);p(a,h+8,c,GOLDL);p(a,h+9,c,GOLDL)}
  for(let i=0;i<5;i++){const a=4+i*4;for(let y=1;y<=5;y++)p.disc(a,y,10,y===3?1.4:.9,[BXCO+9,BXCO+4,BXCO+6,BXCO+7,BXCO+8][(i+y)%5]);p(a,6,10,GOLDL)}p.box(2,7,8,22,7,11,BXCO);p.box(9,1,7,11,3,8,AIR);for(let a=-2;a<=24;a++)for(let c=-3;c<=7;c++){for(let y=1;y<=3;y++)if(a>-2&&a<24&&c>-3)p(a,y,c,AIR);p(a,Math.round(Math.max(0,Math.sin(a/3)*.6)),c,(a+c)%3?TERRA:BXCO+6)}p(5,3,2,LANTERN);p(15,3,2,LANTERN);p.box(-1,1,0,-1,2,3,BXCO+8);p(0,1,5,DTAB);p.chest(20,1,-1,0,1);
  for(let y=1;y<=32;y++)p(-10+13,y,-1,GLIFT);p.box(2,33,-1,2,34,1,AIR);p.box(3,33,-1,3,34,-1,AIR);p.box(1,33,-2,4,34,-1,AIR);p(3,33,-1,AIR);p(3,32,-1,GLIFT);
  // 噴泉
  p.disc(-14,1,18,3.4,(a,c)=>[BXCO+8,BXCO+9,BXCO][Math.abs(a+c)%3],2.2);p.disc(-14,1,18,2.2,WATER);p.box(-14,1,18,-14,4,18,BXCO+9);p(-14,5,18,GOLDL);for(const a of[-24,24]){for(let y=1;y<=4;y++)p(a,y,16,LPOST);p(a,5,16,LHEAD+1)}}
/* ---------- 聖彼得堡的地形 ----------
   涅瓦河（實際在這一帶寬約 600 公尺，這裡縮短成 250）、兩條運河、北岸的要塞島、東邊彼得霍夫的 15 公尺高臺地 */
const RAUSM=new Map(),rausNv=(u,w)=>Math.max(w,-250-w,-900),rausCa=(u,w)=>Math.min(w>-4&&w<418?Math.abs(u-300)-9:99,u<309?Math.abs(w-410)-8:99),rausKr=(u,w)=>{const q=Math.hypot((u-140)*.92,(w+392)*1.18);return w<-240?Math.max(148-q,q-172):99},rausPc=(u,w)=>w>-4&&w<=190?Math.abs(u-560)-7:99;
const rausSe=(u,w)=>Math.min(rausNv(u,w),rausCa(u,w),rausKr(u,w),rausPc(u,w));
const RAUSZ=[[-560,18,-262,32,0,2,1],[128,18,214,32,0,2,2],[242,18,284,32,0,2,29],[318,18,392,32,0,2,3],[128,62,214,76,2,2,4],[232,62,246,88,3,2,5],[232,106,246,392,3,2,30],[268,62,282,88,1,2,6],[268,106,282,190,1,2,31],[268,268,282,392,1,2,7],[128,110,214,124,0,2,8],[322,62,392,76,2,2,9],[322,140,392,154,0,2,10],[322,300,392,314,0,2,11],[322,378,392,392,2,2,12],
 [-560,62,-448,76,2,2,13],[-560,120,-462,134,0,2,14],[-462,136,-448,370,1,2,15],[-430,62,-232,76,2,2,16],[-430,120,-262,134,0,2,17],[-430,378,-358,392,2,2,18],[-334,378,-232,392,2,2,32],[-246,136,-232,370,3,2,19],[-560,428,-358,442,0,2,20],[-334,428,-264,442,0,2,33],[-236,428,-14,442,0,2,34],[14,428,208,442,0,2,21],[232,428,392,442,0,2,35],[-560,494,-14,508,2,2,23],[14,494,392,508,2,2,24],
 [-560,-290,-262,-276,2,2,25],[-560,-370,-120,-356,2,2,26],[352,-290,560,-276,2,2,27],[352,-370,560,-356,0,2,28]];
const rausBr=(u,w)=>{const s=rausSe(u,w);if(s>=2)return 0;if(w<6&&w>-256&&Math.abs(u-228)<=8)return 1;if(Math.abs(w-410)<14&&[0,-346,-250,220].some(a=>Math.abs(u-a)<=6))return 2;if(Math.abs(u-300)<14&&[46,97,340].some(a=>Math.abs(w-a)<=5))return 3;if(rausKr(u,w)<2&&(Math.abs(w+400)<=4&&u>270||Math.abs(u-140)<=4&&w<-500))return 4;return 0};
/* [高度, 種類]：0 草 1 路 3 水 */
function rausHt(u,w){const key=(u+1200)*2600+w+1200;let c=RAUSM.get(key);if(c)return c;let h=RAUG,t=0;const s=rausSe(u,w);if(s<0){h=RAUG-3-Math.min(rausNv(u,w)<0?7:1,-s/3|0);t=3}else{
    if(u>400&&w>150){const k=sm(404,424,u)*sm(716,700,u)*sm(400,330,w);const a=Math.abs(u-560);h=RAUG+15*k*(a<=61?(w>=(a<=20?235:227)?1:0):sm(200,232,w))}
    const e=Math.hypot(u,w);if(e>700||w>560)h=Math.max(h,RAUG+sm(560,760,Math.max(w,e-60))*(6+rdeN(u,w)*16))}
  h=clamp(Math.round(h),3,60);c=[h,t,s];if(RAUSM.size>260000)RAUSM.clear();RAUSM.set(key,c);return c}
function rausPave(u,w){const g=()=>hash(u,4,w)<.25?rdeC(2):rdeC(1);
  if(u>398&&w>-4){// 彼得霍夫下花園：沙徑和圓形花圃
    const a=Math.abs(u-560);if(w>206&&a>61||w>234)return w<232||w>300?(a<30||Math.abs(w-318)<5?SAND:0):SAND;return a<14||Math.abs(w-150)<5||Math.abs(w-70)<4||Math.abs(a-70)<3||w<10||Math.abs(a-(200-w))<3&&w>110?SAND:0}
  if(w<-250){if(u>255&&u<320&&Math.abs(w+392)<13&&Math.abs(w+400-Math.max(0,300-u)*.45)<4)return hash(u,4,w)<.3?SBRICK:COBBLE;if(u>-20&&u<300&&rausKr(u,w)>-1&&Math.hypot((u-140)*.92,(w+392)*1.18)<=149)return 0;if(w>-262)return g();if(Math.abs(w+267)<5||Math.abs(w+323)<5&&(u<-20||u>300))return ROAD;if(u<-60&&w>-380||u>320&&w>-380&&u<570)return rdeC(1);return 0}
  if(w<8)return g();if(w<=17&&u<398)return Math.abs(w-12)<4?(Math.abs(w-12)<1&&rauMod(u,6)<3?ROADL+1:ROAD):g();
  if(rausCa(u,w)<8)return rausCa(u,w)<1.4?rdeC(2):g();
  if(Math.abs(u)<=228&&w>192&&w<400){const x=rauMod(u+11,22),y=rauMod(w-265+11,22),r=Math.hypot(u,w-265);return r<24&&r>=22||r<12&&r>=11||x===0||y===0?rdeC(0):Math.abs(x-11)+Math.abs(y-11)===7?rdeC(1):hash(u,4,w)<.12?TERRA+1:hash(u,4,w)<.5?SBRICK:rdeC(2)}
  if(u>-420&&u<-268&&w>144&&w<372)return hash(u,4,w)<.2?rdeC(1):SBRICK;
  if(u>310&&u<398&&w>160&&w<296)return hash(u,4,w)<.3?SBRICK:rdeC(1);
  if([-222,222,-440,-256,256].some(a=>Math.abs(u-a)<6)&&w<400||[47,97].some(a=>Math.abs(w-a)<6)&&Math.abs(u)>112||w>444&&w<492&&Math.abs(w-468)<6||[0,-346,220].some(a=>Math.abs(u-a)<5)&&w>390&&w<520)return u<398?ROAD:0;
  if(w<520&&u>-570)return w>444&&w<492?(Math.abs(w-468)<13?rdeC(1):0):rdeC(1);return 0}
function rausCol(u,w,set){const[h,t,s]=rausHt(u,w),br=rausBr(u,w);set(0,BEDROCK);
  if(br){const x=br===1?Math.abs(u-228):br===2?[0,-346,-250,220].map(a=>Math.abs(u-a)).reduce((a,b)=>Math.min(a,b)):br===3?[46,97,340].map(a=>Math.abs(w-a)).reduce((a,b)=>Math.min(a,b)):Math.abs(w+400)<=4&&u>270?Math.abs(w+400):Math.abs(u-140),R=br===1?8:br===2?6:br===3?5:4,a=br===1?Math.abs(rauMod(w+125,50)-25):99,g=t===3?h:RAUG;
    for(let y=1;y<=g;y++)set(y,y===h&&t===3?SAND:SBRICK);if(t===3)for(let y=h+1;y<RAUG;y++)set(y,WATER);set(RAUG,x>=R-1?rdeC(1):br===1&&x<1&&rauMod(w,6)<3?ROADL:ROAD);if(t===3){set(RAUG-1,br===1?EIFF:SBRICK);if(a<4)for(let y=h;y<RAUG;y++)set(y,SBRICK);else if(a<9&&br===1)set(RAUG-2,EIFF)}if(x===R)set(RAUG+1,br===1&&rauMod(w,12)===0?rdeC(1):BXPN+1);return}
  if(t===3){for(let y=1;y<h;y++)set(y,STONE);set(h,SAND);for(let y=h+1;y<RAUG;y++)set(y,WATER);return}
  if(s<1.5){for(let y=1;y<=RAUG;y++)set(y,y===RAUG?rdeC(1):y%3===0?rdeC(2):SBRICK);if(rausNv(u,w)>=0&&w<2&&w>-2&&rauMod(u,40)>4&&u<398)set(RAUG+1,rdeC(1));return}
  let sf=GRASS;const q=rausPave(u,w);if(q)sf=q;for(let y=1;y<h;y++)set(y,y>h-3?DIRT:STONE);set(h,sf);
  if(h===RAUG&&u<570&&rauHouse(RAUSZ,u,w,set))return;
  if(sf===GRASS){const f=hash(u,51,w);if(u>398&&w>=212&&w<300)return;if(f<.05)set(h+1,TALLGRASS);else if(f<.065)set(h+1,[FLOWER_Y,WFL,WFL+3][hash(u,52,w)*3|0])}}
function rausTrees(u,w,put){const s=rausSe(u,w);
  if(u<398&&(rausCa(u,w)>=3&&rausCa(u,w)<4&&(Math.abs(u-300)<14?w:u)%20===0||w===8&&u%24===0||Math.abs(w-265)===70&&Math.abs(u)<150&&u%30===0)&&w>4){if(rausBr(u,w)||rausCa(u,w)<9&&(Math.abs(u-300)<14?[46,97,340].some(a=>Math.abs(w-a)<8):[0,-346,-250,220].some(a=>Math.abs(u-a)<9)))return;if(Math.abs(u-308)<30&&w>190&&w<275)return;rauLamp(u,RAUG,w,put);return}
  const pk=u>398&&w>-4&&w<206,fort=w<-262&&Math.hypot((u-140)*.92,(w+392)*1.18)<140,q=hash(u,7,w);if(q>(pk?.022:.008)||s<4||fort)return;const v=rausPave(u,w);if(v||thmNear(rausT,u,w,pk?-9:3)&&!pk||rauIn(RAUSZ,u,w,4))return;if(pk&&Math.abs(u-560)<22||u>398&&w>=200&&w<340)return;const[h,t]=rausHt(u,w);if(t)return;if(Math.hypot(u,w)<560&&!pk&&w>-250&&w<520)return;
  if(hash(u,5,w)<.25)rauFir(u,h,w,put,9+(hash(u,3,w)*7|0));else rauTree(u,h,w,put,6+(hash(u,3,w)*4|0))}
/* 洋蔥頂：k(a,c,i,t) 決定花紋 */
function rauOn(p,U,Y,W,r,k){const h=r*1.95;for(let y=0;y<=h;y++){const t=y/h,R=t<.32?r*(.8+.24*Math.sin(t/.32*1.57)):r*1.04*Math.pow(Math.max(0,1-(t-.32)/.68),.8),T=(y+1)/h,Q=T<.32?R:r*1.04*Math.pow(Math.max(0,1-(T-.32)/.68),.8);p.disc(U,Y+y,W,R,(a,c)=>k(a,c,y,Math.atan2(c,a)),R<1.6?-1:Math.min(R-1.3,Q-.7))}const z=Y+Math.floor(h);p.box(U,z,W,U,z+2,W,GOLDL);rauX(p,U,z+3,W,Math.max(3,Math.round(r*.7)))}
/* ---------- 冬宮與宮殿廣場 ----------
   實際：面廣場的一面約 215 公尺；深度約 175、高約 24（加屋頂雕像約 30）為估計；亞歷山大柱 47.5。遊戲：215×175、高 25、含雕像 30、柱 47 */
function rauWin(p){const G0=COPG,W=BXCO,L=rdeC(1),H=25,X=107,Z0=-87,Z1=87,ins=(u,w)=>{const a=Math.abs(u);if(a>X||w<Z0||w>Z1)return false;if(a>=100&&w>-28&&w<28&&a>102)return false;return!(a<=46&&w>-44&&w<50)};
  const wall=(f,y,cor)=>{const o=rauMod(f,6);if(y===1)return rdeC(2);if(y===9||y===H||y===H-1)return W;if(y===10)return L;if(o===0||cor)return y===8||y===24?GOLDL:y===18&&o===0?W:W;const v=y<9?y:y<18?y-9:y-17;if(o>=2&&o<=4){if(y<9)return v>=3&&v<=6?(o===3||v<6?rauGl(f,y,1):W):v===7&&o===3?GOLDL:G0;if(y<18)return v>=2&&v<=6?rauGl(f,y,2):v===7?(o===3?GOLDL:W):G0;return v>=2&&v<=4?rauGl(f,y,3):v===5&&o===3?GOLDL:G0}return G0};
  for(let u=-X;u<=X;u++)for(let w=Z0;w<=Z1;w++){if(!ins(u,w)){if(Math.abs(u)<=46&&w>-44&&w<50)p(u,0,w,Math.abs(u)<9||Math.abs(w-3)<9?rdeC(1):GRASS);continue}const ex=!ins(u+1,w)||!ins(u-1,w),ez=!ins(u,w+1)||!ins(u,w-1),e=ex||ez,f=ez&&!ex?u:w,cor=ex&&ez;p(u,0,w,(u+w)&1?rdeC(1):rdeC(2));
    if(e){for(let y=1;y<=H;y++)p(u,y,w,wall(f,y,cor));p(u,H+1,w,rauMod(f,3)?BXWA+1:W);if(rauMod(f,6)===0)rauSt(p,u,H+2,w,rauMod(f,12)===0?rdeC(2):W)}
    else{p(u,9,w,(u+w)&1?rauW:BXWD+1);p(u,18,w,W);p(u,H,w,rauMod(u,6)===0||rauMod(w,6)===0?GOLDL:W);p(u,H+1,w,COPG)}}
  // 外牆立體的雙層柱：每 6 格一根半柱
  for(let u=-X+1;u<X;u++)if(rauMod(u,6)===0)for(const[w,s]of[[Z0,-1],[Z1,1]]){if(s>0&&Math.abs(u)<11)continue;for(let y=1;y<=H-1;y++)if(y!==9)p(u,y,w+s,y===8||y===24?GOLDL:W);p(u,9,w+s,L)}for(let w=Z0+3;w<Z1;w++)if(rauMod(w,6)===0&&Math.abs(w)>30)for(const s of[-1,1])for(let y=1;y<=H-1;y++)p(s*(X+1),y,w,y===8||y===24?GOLDL:W);
  for(const[w,s]of[[Z0,-1],[Z1,1]])for(let t=0;t<=4;t++)for(let u=-13+t*3;u<=13-t*3;u++)p(u,H+1+t,w+s,t===4||Math.abs(u)>=11-t*3?W:Math.abs(u)<3&&t<3?GOLDL:G0);
  // 南面三道拱門通進內院
  for(const c of[-8,0,8]){for(let w=49;w<=89;w++)for(let y=1;y<=7;y++)for(let a=-3;a<=3;a++){const o=y<=5||Math.hypot(a,y-5)<=3;const ed=Math.abs(a)===3;p(c+a,y,w,o&&!ed?AIR:w>86||w<51?W:L)}for(let w=49;w<=89;w++){p.box(c-2,0,w,c+2,0,w,SBRICK);p.box(c-4,1,w,c-4,8,w,L);p.box(c+4,1,w,c+4,8,w,L);p.box(c-4,8,w,c+4,8,w,L)}p(c,7,60,LANTERN);p(c,7,76,LANTERN);for(let y=5;y<=7;y++)for(let a=-2;a<=2;a++)if((a+y)&1)p(c+a,y,88,y===7&&Math.abs(a)>1?W:BXPN+1);p(c,7,88,GOLDL)}
  // 內院：噴泉和樹
  p.disc(0,1,3,6,L,4.8);p.disc(0,1,3,4.8,WATER);p.box(0,1,3,0,3,3,L);p(0,4,3,WATER);for(const a of[-32,-20,20,32])for(const c of[-26,32]){for(let y=1;y<=5;y++)p(a,y,c,LOG);for(let i=-3;i<=3;i++)for(let j=-2;j<=3;j++)for(let k=-3;k<=3;k++)if(i*i+j*j+k*k<10)p(a+i,7+j,c+k,LEAVES)}
  // 北翼一樓大廳、約旦樓梯（東北角）
  p.box(-3,1,-45,3,5,-43,AIR);p.box(-46,1,-86,46,8,-45,AIR);p.box(-3,1,-88,3,5,-86,AIR);for(let u=-42;u<=99;u+=8)for(const w of[-74,-56]){if(u>58&&u<98)continue;p.box(u,1,w,u,8,w,W);p(u,8,w,GOLDL);p(u+4,8,w,LANTERN)}
  const A=60,B=98;p.box(47,1,-86,A,8,-45,AIR);for(let u=A;u<=B;u++)for(let w=-85;w<=-46;w++){const e=u===A||u===B||w===-85||w===-46,f=u===A||u===B?w:u,o=rauMod(f,5);for(let y=1;y<=24;y++)p(u,y,w,e?(u===A&&Math.abs(w+65)<=3&&y<7?AIR:y===9||y===17||y===23?GOLDL:o===0?(y>9&&y<17?rdeC(2):W):(o===2||o===3)&&y>10&&y<16?(w===-85?GLASS:PICE):y===12&&o===1?LANTERN:o===2&&y===20?GOLDL:W):AIR);if(!e){const r=Math.hypot((u-79)/18,(w+65)/19);p(u,24,w,r<.9?(hash(u>>2,3,w>>2)<.35?BXCO:hash(u>>2,4,w>>2)<.25?ICING:BXCO+8):r<1?GOLDL:W);p(u,0,w,(u+w)&1?CALCITE:rdeC(2))}}
  for(let i=0;i<9;i++){// 中央一段往東，再分成左右兩段回頭往上
    if(i<5)for(let w=-68;w<=-62;w++)for(const d of[0,1]){const u=68+i*2+d;p.box(u,1,w,u,i+1,w,Math.abs(w+65)<2?BXCO+4:W);if(Math.abs(w+65)===3)p(u,i+2,w,BXWA+1)}}
  for(let u=78;u<=84;u++)for(let w=-80;w<=-50;w++){p.box(u,1,w,u,5,w,W);if(u===84)p(u,6,w,BXWA+1)}for(const s of[-1,1])for(let i=0;i<4;i++)for(let k=0;k<5;k++)for(const d of[0,1]){const u=77-i*2-d,w=-65+s*(10+k);p.box(u,1,w,u,6+i,w,k===2?BXCO+4:W);if(k===0||k===4)p(u,7+i,w,BXWA+1)}
  for(let u=A+1;u<=69;u++)for(let w=-84;w<=-47;w++){if(Math.abs(w+65)<8&&u>64)continue;p(u,9,w,W);if(u===64&&Math.abs(w+65)<8||u===69&&(Math.abs(w+65)<10||Math.abs(w+65)>14)&&Math.abs(w+65)>=8)p(u,10,w,BXWA+1)}for(const u of[66,72,78,84])for(const w of[-82,-48]){p.box(u,1,w,u,9,w,rdeC(2));p.box(u,10,w,u,16,w,rdeC(2));p(u,17,w,GOLDL)}p.box(A,10,-67,A,14,-63,AIR);p(79,23,-65,CHAIN);p(79,22,-65,CHAIN);p.disc(79,21,-65,2.4,(a,c)=>(a+c)&1?GLOW:GOLDL,1);p.disc(79,20,-65,1,GLOW);p.chest(88,1,-65,0,1);
  // 二樓：紋章廳（金柱）和往西的走廊
  for(let u=-46;u<=59;u++)for(let w=-86;w<=-45;w++){const e=u===-46||u===59||w===-45,sp=w===-66;for(let y=10;y<=17;y++){if(w===-86||w===-87)continue;p(u,y,w,e?(rauMod(e&&w!==-45?w:u,5)===0?GOLDL:W):sp?(rauMod(u,14)<4&&y<15?AIR:rauMod(u,7)===6?GOLDL:W):AIR)}}
  for(let u=-42;u<=56;u+=7){for(const w of[-83,-69])p.box(u,10,w,u,17,w,GOLDL);if(rauMod(u,14)===0)for(const w of[-76,-55]){p(u+3,17,w,CHAIN);p(u+3,16,w,GLOW)}}p.box(59,10,-67,60,14,-63,AIR);p.box(60,10,-80,61,14,-76,AIR);p.box(57,10,-82,59,14,-76,AIR);
  // 聖喬治廳：大理石柱與紅色王座（二樓西北，49×16）
  for(let u=-98;u<=-49;u++)for(let w=-86;w<=-70;w++){const e=u===-98||u===-49||w===-70;p(u,9,w,(u+w)%4===0||rauMod(u-w,4)===0?BXWD+9:BXWD+1);for(let y=10;y<=23;y++)p(u,y,w,w===-86&&!e?(rauMod(u,6)===3&&y<17?GLASS:W):e?(rauMod(e&&w!==-70?w:u,6)===0?CALCITE:W):AIR);p(u,24,w,rauMod(u,7)===0||rauMod(w,5)===0?GOLDL:W)}for(let u=-94;u<=-53;u+=6)for(const w of[-84,-72]){p.box(u,10,w,u,21,w,CALCITE);p(u,22,w,GOLDL);p(u,10,w,GOLDL)}for(let u=-90;u<=-55;u+=9){p(u,23,-78,CHAIN);p(u,22,-78,CHAIN);p.disc(u,21,-78,1.3,(a,c)=>a||c?GOLDL:GLOW)}
  p.box(-97,10,-82,-94,10,-74,BXCO+4);p.box(-97,11,-80,-96,11,-76,BXCO+4);p.box(-97,12,-80,-97,20,-76,BXCO+4);p.box(-97,21,-81,-95,21,-75,GOLDL);p(-96,12,-78,GOLDL);p(-97,13,-78,GOLDL);p(-97,17,-78,GOLDL);p.box(-49,10,-80,-45,14,-76,AIR);p.box(-48,9,-86,-45,9,-46,W);p.chest(-96,11,-76,1,2);
  // 廣場中央的亞歷山大柱
  const q=rauOff(p,0,160);for(let i=0;i<3;i++)q.box(-6+i,i+1,-6+i,6-i,i+1,6-i,rdeC(1));for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++)for(let y=4;y<=10;y++)q(a,y,c,y===10||y===4?ROSES:Math.max(Math.abs(a),Math.abs(c))===3&&Math.abs(a)<3&&y>5&&y<9?CU0+1:ROSES);for(let y=11;y<=37;y++)q.disc(0,y,0,1.75-(y-11)*.012,TERRA+2);q.box(-2,38,-2,2,38,2,CU0+1);q.box(-2,39,-2,2,39,2,CU0+1);q.disc(0,40,0,1.2,CU0+1);for(let y=41;y<=44;y++)q(0,y,0,CU0+1);q(-1,43,0,CU0+1);q(1,43,0,CU0+1);q(-2,44,0,CU0+1);q(0,43,1,CU0+1);q(1,44,-1,CU0+1);q.box(1,44,0,1,47,0,CU0+1);q(2,46,0,CU0+1);for(const a of[-8,8])for(const c of[-8,8]){for(let y=1;y<=5;y++)q(a,y,c,EIFF);q.box(a-1,6,c-1,a+1,6,c+1,EIFF);for(const[i,j]of[[-1,0],[1,0],[0,1],[0,-1]])q(a+i,7,c+j,LANTERN)}for(let a=-8;a<=8;a++)for(const s of[-8,8])if(Math.abs(a)<8&&Math.abs(a)>1){q(a,1,s,BXPN+1);q(s,1,a,BXPN+1)}}
/* ---------- 參謀總部大樓 ----------
   實際：弧形立面約 580 公尺、凱旋門高 36 公尺，1829 年完工。遊戲：半橢圓弧加兩段直線共約 580 公尺、凱旋門連戰車 37 */
const RAUGA=(()=>{const L=[0];let s=0;for(let i=1;i<=180;i++){const a=(i-1)*Math.PI/360,b=i*Math.PI/360;s+=Math.hypot(190*(Math.sin(b)-Math.sin(a)),110*(Math.cos(b)-Math.cos(a)));L.push(s)}return L})();
function rauGen(p){const Y=SANDSTONE,W=BXCO,L=rdeC(1),C=-68;// 地標中心在 (0,330)，橢圓中心 w=262
  for(let u=-213;u<=213;u++)for(let w=-123;w<=66;w++){const v=w-C;let d,s;if(v<=0){d=Math.abs(u)-190;s=RAUGA[180]-v}else{const q=Math.hypot(u/190,v/110);if(q<.98)continue;d=(q-1)*q/Math.hypot(u/36100,v/12100);const t=Math.atan2(Math.abs(u)/190,v/110)/Math.PI*360;s=RAUGA[Math.min(180,Math.floor(t))]+(t%1)*2}if(d<-.5||d>20.5)continue;const f=d<.6,b=d>19.4,e=f||b||v<=0&&w===-123,H=22,o=Math.round(s)%5;if(Math.abs(u)<=16)continue;p(u,0,w,L);
    if(!e){p(u,7,w,rauW);p(u,15,w,rauW);p(u,H,w,L);p(u,H+1+Math.min(2,Math.min(d,20-d)/3|0),w,COPG);continue}for(let y=1;y<=H;y++){const col=s>60&&s<130||s>200&&s<260;p(u,y,w,y===7||y===H||y===15&&!col?W:y===1?rdeC(2):o===0&&(col&&y>7||y>20)?W:(o===2||o===3)&&(y>=3&&y<=5||y>=9&&y<=12||y>=17&&y<=19)?rauGl(Math.round(s),y,4):y===13&&(o===2||o===3)?W:Y)}p(u,H+1,w,o%2?BXWA+1:W)}
  // 凱旋門：雙重拱、浮雕、六匹馬的戰車（門洞中線對著冬宮和涅夫斯基大街）
  for(let u=-17;u<=17;u++)for(let z=40;z<=63;z++){const a=Math.abs(u),fr=z<=42||z>=61;for(let y=0;y<=29;y++){const ar=y<=11?a<=8:Math.hypot(u,y-11)<=8.6,ar2=y<=11?a<=9:Math.hypot(u,y-11)<=9.6;let b;if(ar)b=y===0?ROAD:AIR;else if(ar2)b=(y+z)%4===0?GOLDL:W;else b=y===0?L:y===22||y===29||y===28?W:fr?(a===16||a===12?W:y>=23&&y<=27?(u%4===0?SBRICK:Y):y>=14&&y<=19&&a===14?rdeC(2):Y):a===17||y===28?Y:null;if(b!=null&&(y||!ar||true))p(u,y,z,b)}}
  p.box(-1,20,46,1,20,46,GOLDL);p(0,18,51,LANTERN);p(0,19,51,CHAIN);const D=CU0+1;for(const a of[-10,-6,-2,2,6,10]){const z=Math.abs(a)>8?1:0;for(const c of[38,41])for(const x of[0,1])p(a+x-(a<0?1:0),30,c+z,D);p.box(a-(a<0?1:0),31,38+z,a+(a<0?0:1),32,41+z,D);p.box(a-(a<0?1:0),32,37+z,a+(a<0?0:1),33,37+z,D);p.box(a-(a<0?1:0),33,36+z,a+(a<0?0:1),34,36+z,D);p(a,33,35+z,D);p(a,32,42+z,D)}p.box(-2,30,43,2,32,46,D);p.box(0,33,44,0,36,44,D);p.box(-1,34,45,1,36,45,D);p.box(1,34,43,1,37,43,GOLDL);
  // 大門與東翼裡的展覽廳
  for(const s of[-1,1]){const a=s*201;p.box(Math.min(s*189,s*191),1,-90,Math.max(s*189,s*191),4,-87,AIR);for(let w=-120;w<=-70;w+=10){p(a,6,w,LANTERN);p(a,1,w,DTAB)}}p.chest(203,1,-116,3,1);for(let w=-115;w<-72;w+=8)for(let y=3;y<=5;y++)for(let k=0;k<4;k++)p(209,y,w+k,[BXCO+9,BXCO+6,ICING+1,BXCO+5][(hash(y,w,k)*4)|0]);for(let y=1;y<=22;y++)p(-206,y,-118,GLIFT);p.box(-207,23,-120,-203,26,-116,AIR);p(-206,22,-118,GLIFT);p.box(-205,22,-119,-204,22,-117,L);p(-206,7,-118,GLIFT);p(-206,15,-118,GLIFT)}
/* ---------- 滴血救世主教堂 ----------
   實際：高 81 公尺、平面約 49×30、九個圓頂、馬賽克超過 7000 平方公尺；西側鐘樓約 62（估計）。遊戲：81、49×31、九頂、鐘樓 62 */
function rauBlo(p){const K=BRICK,W=BXCO,til=(a,y)=>[BXCO+9,BXCO+8,BXCO+7,BXCO+6,BXCO+4][hash(a,y,3)*5|0];
  const inn=(u,w)=>u>=-22&&u<=16&&Math.abs(w)<=15||u>16&&Math.min(Math.hypot(u-16,w)-9,Math.hypot(u-16,Math.abs(w)-11.5)-5)<=0,mos=(a,y,s)=>{const x=rauMod(a,7),q=y<4?-1:y<20?rauMod(y-4,8):9;return y<4?(y===3?GOLDL:y===1?rdeC(2):ROSES):q===9?BXCO+9:q===7?BXCO+4:x===3&&q===5?TERRA+1:Math.abs(x-3)<=1&&q===5?GOLDL:x===3&&q===6?GOLDL:Math.abs(x-3)<=1&&q<5?[BXCO,BXCO+4,BXCO+7,TERRA+3][Math.floor(hash(Math.floor(a/7),y>>3,s)*4)]:hash(a,y,s)<.12?GOLDL:BXCO+9};
  p.box(-34,0,-20,28,0,20,rdeC(1));
  for(let u=-23;u<=28;u++)for(let w=-18;w<=18;w++){if(!inn(u,w))continue;const e=!inn(u+1,w)||!inn(u-1,w)||!inn(u,w+1)||!inn(u,w-1),e2=!e&&(!inn(u+2,w)||!inn(u-2,w)||!inn(u,w+2)||!inn(u,w-2)),f=Math.abs(w)>=15?u:w,o=rauMod(f,6),H=u>17?17:24;p(u,0,w,Math.hypot(u+2,w)%5<1.2?BXCO+4:Math.abs(u%6)===0||Math.abs(w%6)===0?GOLDL:(u+w)&1?rdeC(1):COPG);
    for(let y=1;y<=H;y++){const win=o===3&&(y>=6&&y<=11||y>=15&&y<=19);let b=AIR;if(e)b=win?GLASS:y===1||y===2?rdeC(2):y===12||y===H||y===H-2?W:y===13||y===22?((f&1)?til(f,y):W):(o===2||o===4)&&(y>=5&&y<=12||y>=15&&y<=20)?W:o===0?(y%3===0?W:K):y%5===0&&hash(f,y,4)<.3?til(f,y):K;else if(e2)b=win?AIR:mos(Math.abs(w)>=13&&u<17?u:w,y,Math.abs(w)>=13?w>0?1:2:u>0?3:4);else if(y===H)b=hash(u,y,w)<.25?GOLDL:BXCO+9;p(u,y,w,b)}if(!e)p(u,H+1,w,(u+w)%3?BXCO+7:BXCO+6)}
  // 三角花牆（kokoshnik）和小門廊
  for(const s of[-1,1])for(const c of[-14,-3,8])for(let t=0;t<=6;t++){const h=Math.round(5*Math.sqrt(1-(t/6.6)**2));for(let a=-h;a<=h;a++)p(c+a,24+t,s*15,Math.abs(a)>=h-0||t===6?W:Math.hypot(a,t-2)<2.2?(a||t!==2?GOLDL:BXCO+4):til(c+a,t+30));if(t<5&&h>1)for(let q=14;q>8;q--){p(c-h,24+t,s*q,BXCO+7);p(c+h,24+t,s*q,BXCO+7);if(t===4)p.box(c-h,25+t,s*q,c+h,25+t,s*q,BXCO+6)}}
  // 中央帳篷塔（81 公尺）
  for(let y=24;y<=44;y++)p.disc(-3,y,0,8.6,(a,c)=>{const o=rdeO(a,c),f=Math.abs(a)>Math.abs(c)?c:a;if(o>8.2)return AIR;if(o<6.6)return AIR;const e=o>7.4;return Math.abs(f)<=1&&y>28&&y<40&&(f===0)?(e?GLASS:AIR):!e?mos(f,y,5):y===44||y===26||y===41?W:Math.abs(f)===1||Math.abs(f)===3?W:y>41?til(f,y):K},5.5);
  for(let k=0;k<8;k++){const t=k*Math.PI/4;for(let i=0;i<4;i++)for(let a=-3+i;a<=3-i;a++){const x=-3+Math.cos(t)*8.4-Math.sin(t)*a,z=Math.sin(t)*8.4+Math.cos(t)*a;p(x,45+i,z,Math.abs(a)===3-i?W:GOLDL)}}
  for(let i=0;i<=20;i++){const r=7.6*(1-i/24);p.disc(-3,45+i,0,r,(a,c)=>{const t=Math.atan2(c,a)*4/Math.PI,v=Math.abs(t-Math.round(t));return v<.14?W:i%5===2&&v>.3?til(i,rauRd(a)):i%2?ROSES:K},r-1.7)}for(let y=65;y<=67;y++)p.disc(-3,y,0,2.6,y===66?GLASS:W,1.4);
  rauOn(p,-3,68,0,3.4,(a,c,y,t)=>rauMod(Math.floor(t*3/Math.PI*2+y*.8),3)===0?BXCO+7:rauMod(Math.floor(t*3/Math.PI*2+y*.8),3)===1?W:BXCO+6);
  // 四座彩色洋蔥頂，每一座的花紋都不同
  const P=[(a,c,y,t)=>rauMod(Math.floor(t*4/Math.PI+y*.7),2)?BXCO+9:W,(a,c,y,t)=>rauMod(Math.round(t*6)+y,4)<2?BXCO+7:BXCO+6,(a,c,y,t)=>rauMod(y,3)===0?BXCO+6:rauMod(Math.round(t*5)+y,3)?BXCO+8:W,(a,c,y,t)=>rauMod(Math.floor(t*4/Math.PI-y*.7),2)?BXCO+7:W];let n=0;
  for(const[a,c]of[[-14,-9],[8,-9],[-14,9],[8,9]]){for(let y=24;y<=38;y++)p.disc(a,y,c,3.7,(x,z)=>{const t=Math.round((Math.atan2(z,x)/Math.PI+1)*8);return y===24||y===38||y===30?W:y===37||y===31?til(t,y):t%4===0&&y>31&&y<36?GLASS:t%2?W:K},2.5);rauOn(p,a,39,c,4.5,P[n++])}
  // 三座後殿的金頂
  for(const[c,r,y0]of[[0,3,25],[-11,2.1,19],[11,2.1,19]]){for(let y=18;y<y0+4;y++)p.disc(19,y,c,r*.8,y%3===0?W:K,r*.8-1.2);rauOn(p,19,y0+4,c,r,()=>GOLDL)}for(let u=17;u<=26;u++)for(let w=-17;w<=17;w++)if(inn(u,w))p(u,18,w,GOLDL);
  // 西側鐘樓：貼著各省徽章，金色大圓頂；底下就是沙皇遇刺的地方
  for(let y=0;y<=46;y++)p.disc(-26,y,0,7,(a,c)=>{const o=rdeO(a,c),f=Math.abs(a)>Math.abs(c)?c:a;if(o>6.6)return AIR;if(o<5)return y===0?rdeC(1):y===24||y===36?rauW:AIR;return y<=2?rdeC(2):y===14||y===34||y===46||y===24?W:y>36&&y<45&&Math.abs(f)<=1?AIR:y>16&&y<23?((Math.abs(f)+y)%3===0?GOLDL:til(f,y)):Math.abs(f)===2?W:y>4&&y<11&&f===0&&a<0?GOLDL:K});
  p.disc(-26,47,0,7,W,4);rauOn(p,-26,47,0,5.6,(a,c,y,t)=>rauMod(Math.round(t*8/Math.PI),2)?GOLDL:BXCO+6);p(-26,40,0,BELL);p(-26,41,0,BXWD+8);p.box(-20,1,-2,-19,6,2,AIR);p.box(-22,1,-2,-21,6,2,AIR);
  // 兩側尖頂門廊
  for(const s of[-1,1]){for(let a=-4;a<=4;a++)for(let d=16;d<=20;d++){const e=Math.abs(a)===4;for(let y=1;y<=7;y++)p(-18+a,y,s*d,e&&(d===20||d===16)?W:y===7?W:AIR);for(let t=0;t<=5;t++)if(Math.abs(a)<=4-t*.8)p(-18+a,8+t,s*d,(a+t)%3?BXCO+7:BXCO+6)}p.box(-19,1,s>0?14:-16,-17,5,s>0?16:-14,AIR);rauOn(p,-18,13,s*18,1.4,()=>GOLDL)}
  // 室內：聖障、紀念寶蓋、吊燈
  p.box(15,1,-13,15,2,13,CALCITE);for(let w=-13;w<=13;w++)for(let y=3;y<=9-(Math.abs(w)%5>2?1:0);y++)p(15,y,w,Math.abs(w)<=1&&y<7?AIR:w%3===0?CALCITE:y%3===0?GOLDL:[BXCO+9,BXCO+4,SANDSTONE][Math.abs(w+y)%3]);p.box(15,1,-1,15,2,1,AIR);p.box(20,1,-2,21,2,2,CALCITE);p(20,3,0,CANDLE+3);
  for(const a of[-20,-16])for(const c of[-2,2])p.box(a,1,c,a,6,c,AMETHYST);p.box(-20,7,-2,-16,7,2,COPG);p.box(-19,8,-1,-17,8,1,COPG);p(-18,9,0,GOLDL);p(-18,10,0,GOLDL);p.box(-19,0,-1,-17,0,1,COBBLE);for(let a=-20;a<=-16;a++)for(const c of[-2,2])if(a>-20&&a<-16)p(a,1,c,BXPN+1);for(const c of[-1,0,1]){p(-20,1,c,BXPN+1);p(-16,1,c,BXPN+1)}p(-18,6,0,LANTERN);
  for(const a of[-10,4])for(const c of[-6,6]){p.box(a,1,c,a,23,c,1&&BXCO+9);for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]])for(let y=1;y<=22;y++)p(a+i,y,c+j,mos(i?j+y:i+y,y,6))}for(let y=14;y<=40;y++)p(-3,y,0,CHAIN);p.disc(-3,13,0,3,(a,c)=>(a+c)&1?GLOW:GOLDL,1.8);for(const[a,c]of[[-13,0],[8,0],[-3,-11],[-3,11],[-13,11],[-13,-11],[9,11],[9,-11]]){p(a,23,c,CHAIN);p(a,22,c,CHAIN);p(a,21,c,GLOW);p(a,6,c,LANTERN);for(let y=7;y<=20;y++)p(a,y,c,CHAIN)}p.chest(11,1,12,4,2);
  // 銀行橋：四隻金翅膀的獅鷲拉著橋索（在教堂南邊，跨過運河）
  const q=rauOff(p,-36,44);for(let a=-13;a<=13;a++){const y=Math.round(2.4*(1-(a/14)**2));for(let c=-1;c<=1;c++){q(a,y,c,rauW);if(c)q(a,y+1,c,BXPN+1)}if(Math.abs(a)<10){const v=Math.round(2+a*a*.035);for(const c of[-1,1])if(v>y+1)q(a,v,c,CHAIN)}}for(const s of[-1,1])for(const c of[-2,2]){const a=s*12;q.box(a-1,1,c,a+1,1,c,rdeC(2));q.box(a-1,2,c,a+1,3,c,W);q(a-s,4,c,W);q(a-s,5,c,W);q(a+s,4,c,GOLDL);q(a+s,5,c,GOLDL);q(a+2*s,6,c,GOLDL);q(a,4,c,GOLDL);q(a-s,6,c,LANTERN)}}
const rauRd=a=>Math.round(a);
/* ---------- 聖以撒主教座堂 ----------
   實際：高 101.5 公尺、含柱廊 111×98、圓頂外徑 25.8、外牆石柱高約 17。遊戲：101、111×97、圓頂 26、石柱 17。長邊東西向 */
function rauIsa(p){const L=rdeC(1),D=rdeC(2),K=TERRA+2,S=(a,y,c=0)=>hash(a>>1,y>>1,(c>>1)+3)<.72?rdeC(1):SBRICK,W=CALCITE,Y0=3;
  for(let i=0;i<3;i++)for(let u=-55+i;u<=55-i;u++)for(let w=-48+i;w<=48-i;w++)if(Math.abs(u)<=43-i&&Math.abs(w)<=48-i||Math.abs(w)<=24-i)p(u,i+1,w,D),p(u,i,w,D);
  const y0=Y0+1,H=Y0+22,inn=(u,w)=>Math.abs(u)<=40&&Math.abs(w)<=29||Math.abs(u)<=22&&Math.abs(w)<=34;
  for(let u=-41;u<=41;u++)for(let w=-34;w<=34;w++){if(!inn(u,w))continue;const e=!inn(u+1,w)||!inn(u-1,w)||!inn(u,w+1)||!inn(u,w-1),f=!inn(u+1,w)||!inn(u-1,w)?w:u,o=rauMod(f,9);p(u,Y0,w,(Math.abs(u)%8<1||Math.abs(w)%8<1)?K:(u+w)&1?rdeC(1):D);
    for(let y=y0;y<=H+8;y++){let b=AIR;if(e)b=y===H-1||y===H||y===H+8||y===y0?W:y>H?(y===H+1||y===H+7?L:S(f,y)):o>=3&&o<=5&&y>=y0+4&&y<=y0+14?(o===4||y<y0+14?GLASS:L):(o===2||o===6)&&y<y0+17?W:S(f,y);else if(y===H+8)b=COPG;else{const a=Math.abs(w),c=Math.abs(u),v=c<=9?a<=33?c/9:1:a<=9?a/9:(Math.abs(a-19)/10),t=H+4-Math.round(Math.min(1,v)**2*5);if(y>=t)b=y===t?(rauMod(u,9)===0||rauMod(w,9)===0?GOLDL:hash(u>>1,4,w>>1)<.25?BXCO+8:W):S(u,y,w)}p(u,y,w,b)}}
  // 四面柱廊：南北 16 根一組、東西 8 根，紅色花崗岩整根石柱
  for(let s=0;s<4;s++){const F=rdeF(p,0,0,s),ns=s===0||s===2,d0=ns?35:41,d1=ns?46:53,hw=ns?21:19,cols=[-18,-13,-8,-3,3,8,13,18];for(let a=-hw;a<=hw;a++)for(let d=d0;d<=d1;d++){F(a,Y0,d,D);for(let y=H-3;y<=H;y++)F(a,y,d,y===H-3||y===H?W:d===d1||Math.abs(a)===hw?(y===H-1&&a%3===0&&d===d1?GOLDL:L):d%4===0?W:L)}
    for(const a of cols)for(const d of ns?[d1-1,d1-6]:[d1-1])for(let y=y0;y<=H-4;y++)for(let i=0;i<2;i++)for(let j=0;j<2;j++)F(a-(a>0?i:-i),y,d-j,y===y0||y>=H-5?CU0+1:K);
    for(let t=0;t<=8;t++){const h=Math.round((hw+1)*(1-t/8.8));for(let a=-h;a<=h;a++)for(let d=d0-6;d<=d1;d++){const ed=Math.abs(a)>=h-2;if(d===d1||ed)F(a,H+1+t,d,ed&&d>=d1-1?W:d===d1?(hash(a>>1,t,s)<.5&&t<7&&Math.abs(a)<h-3?CU0+1:L):COPG)}}
    F(0,H+10,d1,CU0+1);F(0,H+11,d1,CU0+1);F(0,H+12,d1,CU0+1);for(const a of[-hw,hw]){for(let y=1;y<=3;y++)F(a,H+y,d1,CU0+1)}
    for(let a=-3;a<=3;a++)for(let y=y0;y<=y0+9;y++)for(let d=d0-2;d<=d0;d++)F(a,y,d,Math.abs(a)===3||y===y0+9?CU0+1:y<=y0+4&&Math.abs(a)<=1?AIR:Math.abs(a)<=2&&d===d0-1?CU0+1:AIR);for(let i=0;i<3;i++)for(let a=-hw;a<=hw;a++)for(let y=0;y<=2-i;y++)F(a,y,d1+1+i,D)}
  // 四座鐘塔
  for(const a of[-27,27])for(const c of[-20,20]){for(let y=H+8;y<=H+18;y++)for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){const m=Math.max(Math.abs(i),Math.abs(j)),f=Math.abs(i)>Math.abs(j)?j:i;if(m<4)continue;p(a+i,y,c+j,y>=H+17||y===H+8?W:Math.abs(f)<=1?AIR:Math.abs(f)===3?K:L)}p.box(a-4,H+18,c-4,a+4,H+18,c+4,W);rauDome(p,a,H+19,c,4,5,GOLDL);p.box(a,H+24,c,a,H+26,c,GOLDL);rauX(p,a,H+27,c,4);p(a,H+14,c,BELL);p(a,H+15,c,L)}
  // 圓頂：24 根石柱的鼓座、欄杆雕像、鍍金大圓頂
  const B=H+8;for(let u=-13;u<=13;u++)for(let w=-13;w<=13;w++)if(Math.hypot(u,w)<=10.4)for(let y=H-3;y<=B+1;y++)p(u,y,w,AIR);for(let y=B;y<=B+4;y++)p.disc(0,y,0,16.5,y===B+4?W:S(y,3),y===B+4?10.6:14);
  for(let y=B+5;y<=B+18;y++)p.disc(0,y,0,11.8,(a,c)=>{const t=Math.floor((Math.atan2(c,a)/Math.PI+1)*24);return t%4<2&&y>B+7&&y<B+15?GLASS:y===B+18?W:S(t,y)},10.4);for(let k=0;k<24;k++){const t=k*Math.PI/12;for(let y=B+5;y<=B+16;y++)p(Math.cos(t)*15,y,Math.sin(t)*15,y===B+5||y===B+16?CU0+1:K)}
  p.disc(0,B+17,0,16.4,W,10.6);p.disc(0,B+18,0,16.4,L,10.6);for(let k=0;k<72;k++){const t=k*Math.PI/36,x=Math.cos(t)*16,z=Math.sin(t)*16;p(x,B+19,z,BXWA+1);if(k%3===0)for(let y=19;y<=21;y++)p(x,B+y,z,CU0+1)}
  for(let y=B+19;y<=B+27;y++)p.disc(0,y,0,12.2,(a,c)=>{const t=rauMod(Math.floor((Math.atan2(c,a)/Math.PI+1)*24),4);return y===B+27||y===B+19?W:t===1&&y>B+20&&y<B+26?GLASS:t===3?W:L},10.6);
  rauDome(p,0,B+28,0,13,17,(a,c,i)=>{const t=rauMod(Math.round(Math.atan2(c,a)*12/Math.PI),2);return i>3&&i<14&&t&&i%5===0?SANDSTONE:GOLDL},1.5);
  for(let y=B+45;y<=B+54;y++)p.disc(0,y,0,3.2,(a,c)=>y===B+45||y===B+54?W:(Math.abs(a)+Math.abs(c))%2?AIR:W,2);rauDome(p,0,B+55,0,3.2,4,GOLDL);p.box(0,B+59,0,0,B+61,0,GOLDL);rauX(p,0,B+62,0,Math.max(4,98-Y0-B-59+Y0));
  // 上柱廊觀景台的光柱
  for(let y=y0;y<=B+18;y++)p(-13,y,0,GLIFT);p.box(-14,B+9,0,-14,B+9,0,AIR);p(-13,B+19,0,GLIFT);p.box(-15,B+19,-1,-12,B+20,1,AIR);p(-13,B+19,0,AIR);p(-13,B+18,0,GLIFT);p.box(-14,y0,-1,-14,y0+2,1,AIR);
  // 室內：孔雀石和青金石柱的聖障、金色枝形燈、穹頂畫和白鴿
  p.disc(0,B+44,0,3,W);p(0,B+42,0,BXCO);p(-1,B+42,0,BXCO);p(1,B+42,0,BXCO);for(const u of[-11,11])for(const w of[-11,11]){p.box(u-1,y0,w-1,u+1,H+3,w+1,(0,W));p.box(u-1,y0,w-1,u+1,y0+1,w+1,K);p.box(u-1,H-2,w-1,u+1,H-1,w+1,GOLDL)}
  for(const c of[-19,0,19]){const n=c?7:9;for(let a=-n;a<=n;a++)for(let y=y0;y<=y0+13;y++){const m=rauMod(a+n,3);p(29,y,c+a,Math.abs(a)<=1&&y<y0+7?AIR:m===0?(c===0&&Math.abs(a)<4?BXCO+9:CU3):y===y0+6||y===y0+13||y===y0?GOLDL:[SANDSTONE,BXCO+4,BXCO+9,GOLDL][Math.abs(a+y)%4])}}p.box(36,y0,-4,38,y0+1,4,W);p.box(39,y0+4,-3,39,y0+12,3,SGLASS);p.box(39,y0+5,-1,39,y0+11,1,BXCO+4);
  for(let y=H-8;y<=B+44;y++)p(0,y,0,CHAIN);p.disc(0,H-9,0,4,(a,c)=>(a+c)&1?GLOW:GOLDL,2.6);p.disc(0,H-9,0,1,GLOW);for(const[a,c]of[[-24,0],[20,0],[0,-22],[0,22],[-28,-19],[-28,19],[20,-19],[20,19]]){for(let y=H-6;y<H;y++)p(a,y,c,CHAIN);p.disc(a,H-7,c,1.4,(i,j)=>i||j?GOLDL:GLOW);p(a,y0+8,c,LANTERN)}for(let k=0;k<12;k++){const t=k*Math.PI/6;p(Math.cos(t)*10,B+7,Math.sin(t)*10,LANTERN)}p.chest(26,y0,-8,0,2);p.chest(-36,y0,20,1,1)}
/* ---------- 彼得保羅要塞 ----------
   實際：大教堂尖塔 122.5 公尺；教堂平面約 61×28、城牆高約 12 為估計。遊戲：122、61×29、城牆 12；要塞島本身比實際（約 750 公尺長）小很多 */
function rauPet(p){const Y=SANDSTONE,W=BXCO,L=rdeC(1),R=ROSES,H=17;
  // 六角形城牆與稜堡：朝涅瓦河的一面是花崗岩，其餘是磚
  const V=[[-118,60],[-60,96],[60,96],[118,60],[118,-40],[50,-84],[-50,-84],[-118,-40]],n=V.length;for(let i=0;i<n;i++){const a=V[i],b=V[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l;for(let t=0;t<=l;t+=.7)for(let d=-3;d<=3;d+=.7){const u=Math.round(a[0]+dx*t-dz*d),w=Math.round(a[1]+dz*t+dx*d),e=Math.abs(d)>2.4;for(let y=0;y<=11;y++)p(u,y,w,y===8?L:y===11?(e?(Math.round(t)%3?R:L):AIR):y===10?(e?R:rdeC(2)):w>80?(y<9&&(Math.round(t)%9===0||y%4===0)?rdeC(2):SBRICK):hash(u,y,w)<.15?TERRA+2:BRICK)}}
  for(const[u,w]of[[-118,60],[118,60],[-60,96],[60,96],[118,-40],[-118,-40],[-50,-84],[50,-84]]){for(let y=0;y<=11;y++)p.disc(u,y,w,8,(a,c)=>y===8?L:y===10?rdeC(2):y===11?(Math.hypot(a,c)>7?(Math.abs(a+c)%3?R:L):AIR):w>80?SBRICK:BRICK,y>=10?-1:6);for(let y=11;y<=15;y++)p.disc(u,y,w,1.6,y===15?TERRA+2:R,.8);p.cone(u,16,w,1.8,2,TERRA+2);p(u,18,w,GOLDL)}
  // 涅瓦門（南，通往碼頭）、伊凡門（東）、北門
  const gate=(u9,Z,ax)=>{const F=ax?(a,y,d,b)=>p(u9+d,y,Z+a,b):(a,y,d,b)=>p(u9+a,y,Z+d,b);for(let a=-7;a<=7;a++)for(let d=-5;d<=5;d++)for(let y=0;y<=14;y++){const o=y>0&&(y<=5&&Math.abs(a)<=2||Math.hypot(a,y-5)<=2.6);if(o){F(a,y,d,AIR);continue}if(y===0){F(a,y,d,SBRICK);continue}if(y>11&&Math.abs(a)>7-(y-11)*2)continue;F(a,y,d,Math.abs(a)===6||Math.abs(a)===4?W:y===11||y===12&&Math.abs(d)===5?L:y>12?W:ax?R:rdeC(1))}F(0,5,0,LANTERN)};gate(0,96,0);gate(118,8,1);gate(0,-84,0);p.box(-4,-6,101,4,0,143,AIR);p.box(-4,-1,100,4,0,140,rdeC(1));for(let w=104;w<=140;w+=12)for(const s of[-5,5]){p.box(s,-8,w,s,1,w,rdeC(2));p(s,2,w,LANTERN)}
  // 內部的路、樹、鑄幣廠和營房
  for(let u=-112;u<=112;u++)for(let w=-80;w<=92;w++){const x=Math.abs(u)>60?96-(Math.abs(u)-60)*.62:96,z=Math.abs(u)>50?84-(Math.abs(u)-50)*.65:84;if(w>x-5||w<-z+5)continue;const r=Math.abs(w-8)<4||Math.abs(u)<4||Math.abs(u)<48&&Math.abs(w)<30;p(u,0,w,r?hash(u,3,w)<.3?SBRICK:COBBLE:GRASS);if(!r&&hash(u,9,w)<.012&&Math.abs(w)>34){for(let y=1;y<=6;y++)p(u,y,w,LOG);for(let a=-3;a<=3;a++)for(let b=-2;b<=3;b++)for(let c=-3;c<=3;c++)if(a*a+b*b+c*c<9.5&&(b>0||a||c))p(u+a,7+b,w+c,LEAVES)}}
  const bd=(u0,w0,u1,w1,h,k,rf)=>{for(let u=u0;u<=u1;u++)for(let w=w0;w<=w1;w++){const eu=u===u0||u===u1,ew=w===w0||w===w1,e=eu||ew,f=eu?w:u;p(u,0,w,rauW);for(let y=1;y<=h;y++)p(u,y,w,e?(rauMod(f,5)===0||y===h||y===6?W:rauMod(f,5)>=2&&rauMod(f,5)<=3&&y%6>1&&y%6<5?rauGl(f,y,2):k):y===6||y===h?rauW:AIR)}for(let u=u0-1;u<=u1+1;u++)for(let w=w0-1;w<=w1+1;w++){const d=Math.min(u-u0+1,u1+1-u,w-w0+1,w1+1-w);p(u,h+1+Math.min(4,d>>1),w,rf)}};
  bd(-104,-34,-88,40,12,Y,COPG);bd(56,-44,96,-32,11,R,TERRA+2);bd(56,40,96,52,11,Y,COPG);p.box(-88,1,2,-88,4,4,AIR);p.box(-88,1,1,-88,4,1,W);p(-92,5,3,LANTERN);p.chest(-100,1,-28,1,1);
  // 大教堂：東西向，尖塔在西端
  p.box(-34,0,-17,32,0,17,L);for(let u=-28;u<=30;u++)for(let w=-14;w<=14;w++){const eu=u===-28||u===30,ew=Math.abs(w)===14,e=eu||ew,f=eu?w:u,o=rauMod(f,8);p(u,0,w,(Math.abs(w)<2)?BXCO+4:(u+w)&1?W:rdeC(2));for(let y=1;y<=H;y++){const v=Math.round(H-1-(Math.abs(w)<=6?(Math.abs(w)/6)**2*2:3));p(u,y,w,e?(o===0||y===H||y===H-2||y===1?W:o>=3&&o<=5&&y>=4&&y<=12?(y===12&&o!==4?W:GLASS):(o===2||o===6)&&y<13&&y>2?W:Y):y>=v?(y===v&&(o===0||Math.abs(w)===6)?GOLDL:hash(u>>2,1,w>>2)<.3?BXCO+8:W):AIR)}if(!e||true){const d=14-Math.abs(w);p(u,H+1+Math.min(5,d>>1),w,COPG);if(eu)for(let y=H+1;y<H+1+Math.min(5,d>>1);y++)p(u,y,w,Y)}}
  // 東端的小圓頂
  for(let y=H+4;y<=H+13;y++)p.disc(20,y,0,5,(a,c)=>{const t=Math.floor((Math.atan2(c,a)/Math.PI+1)*8);return y===H+13||y===H+4?W:t%2&&y>H+6&&y<H+12?GLASS:t%2?Y:W},3.6);rauDome(p,20,H+14,0,5.4,6,COPG);for(let y=H+20;y<=H+23;y++)p.disc(20,y,0,1.3,W);rauDome(p,20,H+24,0,1.8,2,GOLDL);rauX(p,20,H+27,0,4);
  // 鐘塔：三層往上收，鍍金尖針頂端是天使
  const T=-26,lv=[[18,31,8],[32,44,6],[45,56,5]];for(let y=1;y<=17;y++)for(const s of[-1,1])for(let u=-34;u<=-28;u++){p(u,y,s*9,y%16===0?W:u%3===0?W:Y)}for(let w=-9;w<=9;w++)for(let y=1;y<=17;y++)p(-34,y,w,Math.abs(w)<=2&&y<=6?AIR:Math.abs(w)===9||Math.abs(w)===4||y===17?W:Math.abs(w)<=1&&y>9&&y<15?GLASS:Y);for(let u=-33;u<=-28;u++)for(let w=-8;w<=8;w++){p(u,0,w,L);for(let y=1;y<=16;y++)p(u,y,w,AIR);p(u,17,w,L)}p.box(-28,1,-2,-28,6,2,AIR);
  for(const[a,b,r]of lv){for(let y=a;y<=b;y++)for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){const m=Math.max(Math.abs(i),Math.abs(j)),f=Math.abs(i)>Math.abs(j)?j:i;if(m<r){if(y===a)p(T+i,y,j,L);else p(T+i,y,j,AIR);continue}p(T+i,y,j,y===b||y===a?W:Math.abs(f)>=r-1||Math.abs(f)===3&&r>5?W:Math.abs(f)<=1&&y>a+3&&y<b-2?(a===45?AIR:GLASS):Y)}for(const i of[-r-1,r+1])for(const j of[-r-1,r+1])for(let y=0;y<3;y++)p(T+i,b+y-1,j,y===2?GOLDL:W)}
  for(const s of[-1,1]){for(let i=0;i<4;i++)p.box(T-1,38+i,s*7,T+1,38+i,s*7,(i===1)?BXCO+3:W);}p(T,50,0,BELL);p(T,51,0,rauL);rauDome(p,T,57,0,5,5,GOLDL);for(let y=62;y<=68;y++)p.disc(T,y,0,2.4,(a,c)=>a===0||c===0?AIR:W,1);rauDome(p,T,69,0,2.8,3,GOLDL);for(let y=72;y<=113;y++){const r=2*(1-(y-72)/50);p.disc(T,y,0,r,GOLDL,r>1.6?r-1.2:-1)}p.disc(T,114,0,1,GOLDL);p.box(T,115,0,T,119,0,GOLDL);p.box(T-2,118,0,T+2,118,0,GOLDL);p(T-1,119,0,GOLDL);p(T+1,119,0,GOLDL);rauX(p,T+1,119,0,3);
  for(let y=1;y<=46;y++)p(T+3,y,3,GLIFT);p.box(T-1,46,-1,T+1,47,1,AIR);p.chest(T-3,46,-2,1,2);for(const y of[8,24,38])p(T,y,-3,LANTERN);
  // 室內：綠色粉紅色大理石柱、金色聖障、沙皇的白色石棺
  for(let u=-22;u<=14;u+=9)for(const w of[-7,7]){for(let y=1;y<=13;y++)p.box(u,y,w-(w>0?0:1),u+1,y,w+(w>0?1:0),y<=2?rdeC(2):y>=12?GOLDL:(u/9&1)?CU3:ROSES)}for(let w=-9;w<=9;w++)for(let y=1;y<=13-Math.round(Math.abs(w)*.5);y++)p(20,y,w,Math.abs(w)<=1&&y<6?AIR:Math.abs(w)%4===2?GOLDL:y%4===0?GOLDL:[SANDSTONE,BXCO+4,BXCO+9][Math.abs(w+y)%3]);p.box(24,1,-1,25,2,1,W);
  for(const u of[-14,-9,-4,1,6,11])for(const w of[-11,11]){p.box(u,1,w,u+1,1,w+1,W);p(u,2,w,GOLDL)}for(let u=-20;u<=16;u+=9){for(let y=12;y<=15;y++)p(u-3,y,0,CHAIN);p.disc(u-3,11,0,1.4,(a,c)=>a||c?GOLDL:GLOW);p(u-3,7,-12,LANTERN);p(u-3,7,12,LANTERN)}p.chest(16,1,-10,3,1)}
/* ---------- 冬宮橋 ----------
   實際：長約 250～260 公尺、寬 27.7、開合跨 56 公尺。遊戲：長 256、寬 28、開合跨 56，做成夜裡打開讓大船通過的樣子；要過河走東邊的橋 */
function rauBri(p){const E=EIFF,W2=14;// 中心 (-190,-125)；橋面比岸邊高 5
  for(let w=-128;w<=128;w++){const a=Math.abs(w),op=a<28,y=Math.min(5,Math.floor((131-a)/3)),pier=[29,30,31,32,33,34,78,79,80,81].includes(a);if(op)continue;for(let u=-W2;u<=W2;u++){const e=Math.abs(u);p(u,y,w,e>=11?rdeC(1):e<1&&rauMod(w,6)<3?ROADL:ROAD);if(e===W2)p(u,y+1,w,w%6===0?EIFF:BXPN+1);if(a<126)p(u,y-1,w,e%7===0||w%6===0?E:e===W2?E:AIR);const s=a>82?Math.abs(a-103)/22:Math.abs(a-56)/22,b=y-2-Math.round(s*s*3);if((e===W2||e===7)&&a<124&&!pier)for(let q=b;q<y;q++)p(u,q,w,E);if(pier)for(let q=-10;q<y-1;q++)p(u,q,w,q%3===0?rdeC(2):SBRICK)}if(a%16===0&&a<126)for(const s of[-13,13]){for(let q=1;q<=5;q++)p(s,y+q,w,LPOST);p(s,y+6,w,LHEAD+1)}}
  // 張開的兩片橋面，約 43 度
  for(const s of[-1,1])for(let t=0;t<=27;t++){const w=s*(28-Math.round(t*.72)),y=5+Math.round(t*.98);for(let u=-W2+1;u<W2;u++){const e=Math.abs(u);p(u,y,w,e>=11?rdeC(1):ROAD);p(u,y-1,w+s,e%6===0||t%5===0?E:AIR);if(e===13)p(u,y+1,w,BXPN+1);if(e%6===0)p(u,y-2,w+s,E)}if(t%7===3)for(const u of[-12,12])p(u,y,w,GLOW)}
  for(const s of[-1,1])for(const u of[-10,10]){p.box(u-3,6,s*31-2,u+3,11,s*31+2,rdeC(1));p.box(u-2,7,s*31-1,u+2,10,s*31+1,AIR);p.box(u-4,12,s*31-3,u+4,12,s*31+3,COPG);p.box(u,6+0,s*34-0*s,u,8,s*33,AIR);p.box(u,6,s*33,u,8,s*33,AIR);p(u,10,s*31,LANTERN)}for(const s of[-1,1])for(let u=-6;u<=6;u++)p(u,6,s*30,FENCE);p.chest(-10,6,31,5,2);
  // 正要通過的帆船
  const q=rauOff(p,30,0);for(let a=-22;a<=22;a++){const h=a>16?3-(a-16)*.5:a<-18?2:3.4;for(let c=-Math.floor(h);c<=h;c++)for(let y=-3;y<=2;y++){const e=Math.abs(c)>=Math.floor(h)||y===-3||y===2&&false;if(y===-3&&Math.abs(c)>1)continue;q(a,y,c,e?(y===1?BXCO:rauL):y===0?rauW:AIR)}if(a%2===0)q(a,2,0,AIR)}for(let a=-20;a<=16;a++)for(let c=-2;c<=2;c++)q(a,1,c,rauW);for(const[a,h]of[[-12,22],[1,27],[12,22]]){for(let y=2;y<=h;y++)q(a,y,0,rauL);for(const[y,l]of[[7,7],[13,6],[19,4]])if(y+4<h)for(let c=-l;c<=l;c++){q(a,y+4,c,rauL);for(let k=0;k<4;k++)q(a+(k===1||k===2?1:0),y+k,c,BXCO+4)}}for(let a=22;a<=28;a++)q(a,2+((a-22)>>1),0,rauL);
  // 北岸的羅斯特拉燈塔柱（32 公尺）
  for(const s of[-1,1]){const X=s*44,Z=-146;for(let i=0;i<4;i++)p.box(X-5+i,i,Z-5+i,X+5-i,i,Z+5-i,rdeC(2));for(let y=4;y<=27;y++)p.disc(X,y,Z,1.9,TERRA+2);for(const y of[9,14,19,24])for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]])for(let k=2;k<=3+(y<20?1:0);k++)p(X+i*k,y+(k>2?1:0),Z+j*k,k>3?GOLDL:CU0+1);p.disc(X,28,Z,3,rdeC(1));p.disc(X,29,Z,1.6,CU0+1);p(X,30,Z,GLOW);p(X,31,Z,GLOW);p(X,32,Z,GOLDL)}}
/* ---------- 彼得霍夫噴泉階梯 ----------
   實際：大階梯有 64 座噴泉、兩百多座雕像，參孫噴泉水柱約 20 公尺高；大宮殿正面以約 268 公尺估計。遊戲：正面 268、臺地高 15、參孫水柱 20；水渠縮短成 200 公尺 */
function rauPeg(p){const Y=SANDSTONE,W=BXCO,L=rdeC(1),T=15;// 中心 (560,235)，北邊是水渠
  // 大宮殿：中央三層、兩側長廊，東西兩端是金頂的教堂和徽章樓
  const wall=(f,y,h)=>{const o=rauMod(f,5);return y===1?rdeC(2):y===h||y===7?W:o===0?W:(o===2||o===3)&&(y>=2&&y<=5||y>=9&&y<=12||y>=15&&y<=17)?rauGl(f,y,3):Y},bd=(u0,w0,u1,w1,h,rf,B=T)=>{for(let u=u0;u<=u1;u++)for(let w=w0;w<=w1;w++){const eu=u===u0||u===u1,ew=w===w0||w===w1,e=eu||ew,f=eu?w:u;p(u,B,w,(u+w)&1?rauW:BXWD+1);for(let y=1;y<=h;y++)p(u,B+y,w,e?wall(f,y,h):y===7||y===h?W:y===14?rauW:AIR);const d=Math.min(u-u0,u1-u,w-w0,w1-w);if(e)p(u,B+h+1,w,o3(f));else p(u,B+h+1+Math.min(4,d>>1),w,rf)}},o3=f=>rauMod(f,3)?BXWA+1:W;
  bd(-40,30,40,46,20,COPG);bd(-104,33,-41,43,8,COPG);bd(41,33,104,43,8,COPG);
  for(const s of[-1,1]){bd(s*119-14,28,s*119+14,48,15,COPG);const X=s*119;for(let y=T+19;y<=T+26;y++)p.disc(X,y,38,5,(a,c)=>{const o=rdeO(a,c),f=Math.abs(a)>Math.abs(c)?c:a;return o>4.7?AIR:f===0&&y<T+25&&y>T+20?GLASS:Math.abs(f)===2?W:Y},3.6);rauOn(p,X,T+27,38,5,(a,c,y,t)=>rauMod(Math.round(t*6),3)?GOLDL:BXCO+6);if(s<0)for(const a of[-10,10])for(const c of[-7,7]){for(let y=T+17;y<=T+20;y++)p.disc(X+a,y,38+c,1.6,W);rauOn(p,X+a,T+21,38+c,2,()=>GOLDL)}p.box(s*105,T+1,36,s*104,T+4,40,AIR);p.box(Math.min(s*104,s*105),T+1,36,Math.max(s*104,s*105),T+4,40,AIR);p.box(Math.min(s*40,s*41),T+1,36,Math.max(s*40,s*41),T+4,40,AIR)}
  for(let t=0;t<=5;t++)for(let u=-9+t*2;u<=9-t*2;u++)p(u,T+21+t,30,t===5||Math.abs(u)>8-t*2?W:Math.abs(u)<2?GOLDL:Y);p.box(-1,T+1,30,1,T+4,30,AIR);p.box(-1,T+1,46,1,T+4,46,AIR);
  // 舞廳：滿牆的金色雕花
  for(let u=-24;u<=24;u++)for(let w=31;w<=45;w++){if(u===-24||u===24)for(let y=8;y<=13;y++)p(u,T+y,w,(w+y)&1?GOLDL:W);if((w===31||w===45)&&rauMod(u,5)===0)for(let y=8;y<=13;y++)p(u,T+y,w,GOLDL);p(u,T+14,w,rauMod(u,6)===0||w===38?GOLDL:hash(u>>1,2,w>>1)<.4?BXCO+8:W)}for(let u=-18;u<=18;u+=9){p(u,T+13,38,CHAIN);p(u,T+12,38,GLOW);p(u,T+6,38,GLOW)}for(let i=0;i<7;i++)for(let w=40;w<=43;w++){p.box(-34+i,T+1,w,-34+i,T+1+i,w,W);p(-34+i,T+7,w,AIR)}p.box(-34,T+7,40,-28,T+7,43,AIR);p.box(-27,T+7,40,-27,T+7,43,W);p.box(-24,T+8,36,-24,T+11,40,AIR);p.chest(20,T+8,43,4,2);for(let u=-96;u<=96;u+=12)if(Math.abs(u)>42)p(u,T+6,38,LANTERN);
  // 臺地邊緣：欄杆、洞窟（上下兩層拱）
  for(let u=-60;u<=60;u++){const g=Math.abs(u)<=20;for(let w=-28;w<=28;w++)if(w>=(g?0:-8)){p(u,T,w,Math.abs(u)<16||w<4||(u+w)%2===0&&false?L:GRASS);for(let y=0;y<T;y++)p(u,y,w,y%5===0?L:SBRICK);for(let y=1;y<=6;y++)p(u,T+y,w,AIR)}}
  for(let u=-60;u<=60;u++){const w=Math.abs(u)<=20?0:-8;p(u,T+1,w,u%5===0?W:BXWA+1);if(u%10===0){p(u,T+2,w,GOLDL)}}
  for(let u=-19;u<=19;u++)for(let y=0;y<=T-1;y++){const o=rauMod(u+3,7)-3,lo=y<=6?(y<=4?Math.abs(o)<=2:Math.hypot(o,y-4)<=2.4):y>=8&&(y<=11?Math.abs(o)<=2:Math.hypot(o,y-11)<=2.4);if(y&&lo){for(let w=0;w<=(y<7?6:1);w++)p(u,y,w,w===(y<7?6:1)?(hash(u,y,1)<.3?PRISM:MOSSY):AIR)}else p(u,y,0,y===7||y===T-1?W:Math.abs(o)===3?(y%3?CSAND:L):SBRICK)}for(const u of[-14,-7,0,7,14]){p(u,5,3,LANTERN);p.box(u,8,-1,u,8,-1,L);p(u,9,-1,GOLDL);p(u,10,-1,GOLDL);p(u,11,-1,GOLDL)}for(let u=-19;u<=19;u++)p(u,7,-1,W);
  // 兩側的金色瀑布階梯：七層，每一層都有水和鍍金像；外側是可以走的石階
  for(const s of[-1,1])for(let i=0;i<15;i++){const z=-i*2-1,y=T-1-i;for(let k=0;k<2;k++){for(let a=22;a<=33;a++){const u=s*a,ed=a===22||a===33;p.box(u,0,z-k,u,Math.max(0,y),z-k,SBRICK);for(let q=Math.max(0,y)+1;q<=T+4;q++)if(q>y)p(u,q,z-k,AIR);p(u,Math.max(0,y),z-k,ed?W:i%2===0?[BXCO+9,GOLDL,BXCO][a%3]:L);if(!ed&&y>0)p(u,y+(k?0:1)-(k?0:0),z-k,k||a%4?WATER:L);if(ed&&i%2===0&&!k){p(u,y+1,z,W);p(u,y+2,z,GOLDL);p(u,y+3,z,GOLDL)}}for(let a=35;a<=40;a++){const u=s*a;p.box(u,0,z-k,u,Math.max(0,y),z-k,L);for(let q=Math.max(0,y)+1;q<=T+4;q++)p(u,q,z-k,AIR);if((a===35||a===40)&&y>0)p(u,y+1,z-k,BXWA+1)}p.box(s*34,0,z-k,s*34,Math.max(1,y+1),z-k,LEAVES)}}
  for(const s of[-1,1])for(let a=35;a<=40;a++)for(let w=0;w<=3;w++)for(let q=1;q<=4;q++)p(s*a,T+q,w,AIR);for(const s of[-1,1])p.box(Math.min(s*36,s*39),T+1,-8,Math.max(s*36,s*39),T+3,0,AIR);
  // 大水池與參孫噴泉
  for(let u=-21;u<=21;u++)for(let w=-33;w<=-1;w++){const e=Math.hypot(u*.86,w+16)-16.6;if(e<0){p(u,0,w,e>-1.6?L:WATER);p(u,-1,w,PRISM);if(e>-1.6&&!(Math.abs(u)<7&&w<-26))p(u,1,w,u%3?AIR:BXWA+1)}else p(u,0,w,L)}
  p.disc(0,0,-16,3.6,MOSSY);p.disc(0,1,-16,2.8,rdeC(2));p.disc(0,2,-16,1.8,rdeC(2));p.box(-1,3,-16,0,6,-16,GOLDL);p(0,7,-16,GOLDL);p.box(1,3,-16,2,5,-16,GOLDL);p(2,6,-16,GOLDL);for(let y=6;y<=22;y++)p(1,y,-16,y>19?(y&1?BXCO:PICE):PICE);for(const[a,c]of[[2,0],[0,0],[1,1],[1,-1]])p(a,18,-16+c,BXCO+8-0*a),p(a,20,-16+c,BXCO);for(let k=0;k<12;k++){const t=k*Math.PI/6,x=Math.cos(t)*12,z=-16+Math.sin(t)*10;p(x,0,z,L);p(x,1,z,GOLDL);for(let j=1;j<=4;j++)p(x+(1-x)*j*.17,1+Math.round(j*(5-j)*.8),z+(-16-z)*j*.17,PICE)}
  for(let w=-34;w>=-40;w--)for(let u=-7;u<=7;u++)p(u,0,w,Math.abs(u)>6?L:WATER);
  // 水渠兩側的噴泉
  for(let w=-46;w>=-100;w-=9)for(const s of[-1,1]){const x=s*11;p.disc(x,0,w,2.4,L);p.disc(x,1,w,2.3,(a,c)=>Math.hypot(a,c)>1.4?W:WATER);for(let y=1;y<=4;y++)p(x,y,w,PICE);p(x+1,3,w,PICE);p(x-1,3,w,PICE)}
  p.chest(0,1,5,4,1);for(const s of[-1,1])for(let w=-30;w<=-2;w+=7){for(let y=1;y<=4;y++)p(s*43,y,w,LPOST);p(s*43,5,w,LHEAD+1)}}
const RAUB={ste:rauSte,rie:rauRie,sch:rauSch,glo:rauGlo,dom:rauDom,'for':rauFor,hal:rauHal,hun:rauHun};
const rauT=thmAdd({k:'austria1',real:1,H:160,n:'真實比例・奧地利',sn:'奧地利車票',d:'聖史蒂芬主教座堂南塔 136 公尺，薩爾斯堡要塞立在 82 公尺高的山上',in:'這裡的一切都是真實大小',R:720,G:RAUG,sp:[-76,-215,-1.03,.35],fr:[-82,-206],fb:BXCO+4,pad:5,col:rauCol,trees:rauTrees,
 marks:[{k:'ste',n:'聖史蒂芬主教座堂',h:'南塔高 136 公尺，南北兩塔都有光柱',u:0,w:-260,r:60,br:84,lod:2,a:[-66,0]},{k:'sch',n:'美泉宮',h:'往西走，宮殿在花園北邊，從樓梯上二樓看大廊廳',u:-400,w:-440,r:92,br:114,lod:2,a:[0,32]},{k:'glo',n:'凱旋亭',h:'穿過花園和海神噴泉，沿著山路往上',u:-400,w:-75,g:48,r:70,br:116,lod:2,a:[0,-11]},{k:'rie',n:'維也納摩天輪',h:'東北邊的普拉特公園，高 65 公尺',u:330,w:-390,r:36,br:42,lod:2,a:[0,26]},{k:'hun',n:'百水公寓',h:'摩天輪南邊，彎彎曲曲的彩色房子，屋頂上長滿樹',u:250,w:-170,r:36,br:42,lod:2,a:[-20,20]},{k:'dom',n:'薩爾斯堡主教座堂',h:'過河到老城，雙塔高 81 公尺',u:-130,w:226,r:54,br:66,lod:2,a:[-60,0]},{k:'for',n:'薩爾斯堡要塞',h:'從大教堂東南邊的山路繞上去，山頂能看到整座老城',u:-180,w:430,g:94,r:60,br:132,lod:2,a:[104,1]},{k:'hal',n:'哈修塔特湖畔',h:'走東邊的橋過河，沿著湖岸往南',u:300,w:330,r:30,br:128,lod:2,a:[-13,-24]}],
 zone:(u,w)=>rauRv(u,w)<0?'河上':w<58?(RAUTC(u,w)<0?'美泉宮花園':u>232&&w<-268?'普拉特公園':'維也納'):u>120?'哈修塔特':'薩爾斯堡',loot:()=>[[BREAD,2,5,.7],[EMERALD,3,8,.6],[GINGOT,2,6,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]],
 onStamp(n,N){if(n===N){achieve('rauall');if(survival())thmGive(DIAMOND,6);toast('奧地利全都走過了！六顆鑽石送給你',true)}},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#a4c8e8',0,0,120,72);R('#e0ecf2',0,32,120,16);g.fillStyle='#7a8a7a';g.beginPath();g.moveTo(66,60);g.lineTo(92,30);g.lineTo(120,58);g.fill();R('#e8e4d8',82,26,24,8);R('#e8e4d8',88,20,8,8);R('#6a6660',30,14,6,44);R('#6a6660',32,4,2,12);R('#8a867c',8,38,44,20);for(let i=0;i<11;i++)for(let j=0;j<4;j++)R(['#2a2a2a','#e8e4d8','#d8b830','#4a9a80'][(i+j)%4],8+i*4,26+j*3,4,3);R('#5a8a48',0,57,120,15);R('#e0c088',58,48,40,10);for(let i=0;i<8;i++)R('#fff',60+i*5,51,2,4);R('#a04830',58,46,40,2)}});
for(const m of rauT.marks)if(RAUB[m.k])m.build=RAUB[m.k];
for(const m of rauT.marks)if(m.k==='hal')m.nf=1;
ACHV.push(['rauall','華爾滋之旅','走遍真實比例奧地利的每個地標']);
const RAUSB={win:rauWin,gen:rauGen,blo:rauBlo,isa:rauIsa,pet:rauPet,bri:rauBri,peg:rauPeg};
const rausT=thmAdd({k:'petersburg1',real:1,H:144,n:'真實比例・聖彼得堡',sn:'聖彼得堡船票',d:'彼得保羅大教堂尖塔 122 公尺，聖以撒主教座堂高 101 公尺',in:'這裡的一切都是真實大小',R:780,G:RAUG,sp:[14,236,3.05,.12],fr:[22,240],fb:BXCO+9,pad:5,col:rausCol,trees:rausTrees,
 marks:[{k:'win',n:'冬宮與宮殿廣場',h:'穿過南面三道拱門進內院，北翼東邊是約旦樓梯',u:0,w:105,r:108,br:178,lod:2,a:[14,128]},{k:'gen',n:'參謀總部大樓',h:'廣場南邊的弧形大樓，中間是凱旋門',u:0,w:330,r:60,br:248,lod:2,a:[0,-20]},{k:'blo',n:'滴血救世主教堂',h:'往東走到運河邊，九個彩色圓頂',u:342,w:230,r:36,br:66,lod:2,a:[4,-30]},{k:'isa',n:'聖以撒主教座堂',h:'往西走，金色大圓頂高 101 公尺，光柱上柱廊',u:-346,w:250,r:62,br:78,lod:2,a:[0,-60]},{k:'bri',n:'冬宮橋',h:'冬宮西北邊，橋面像夜裡一樣打開',u:-190,w:-125,r:40,br:154,lod:2,a:[0,130]},{k:'pet',n:'彼得保羅要塞',h:'從東邊的大橋過涅瓦河，尖塔 122 公尺',u:140,w:-392,r:120,br:150,lod:2,a:[-6,28]},{k:'peg',n:'彼得霍夫噴泉階梯',h:'一直往東，下花園的水渠盡頭',u:560,w:235,r:50,br:140,lod:2,a:[0,-44]}],
 zone:(u,w)=>rausNv(u,w)<0?'涅瓦河':u>398&&w>-4?'彼得霍夫':w<-240?(rausKr(u,w)<99&&Math.hypot((u-140)*.92,(w+392)*1.18)<150?'彼得保羅要塞':'涅瓦河北岸'):Math.abs(u)<228&&w>192&&w<400?'宮殿廣場':'聖彼得堡',loot:()=>[[BREAD,2,5,.7],[EMERALD,3,8,.6],[GINGOT,2,6,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]],
 onStamp(n,N){if(n===N){achieve('rausall');if(survival())thmGive(DIAMOND,6);toast('聖彼得堡全都走過了！六顆鑽石送給你',true)}},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},O=(c,x,y,r)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.beginPath();g.moveTo(x-r*.7,y-r*.6);g.lineTo(x,y-r*2.1);g.lineTo(x+r*.7,y-r*.6);g.fill()};R('#a8c4e4',0,0,120,72);R('#e8e4ec',0,34,120,20);R('#7ab8a4',0,44,52,14);for(let i=0;i<9;i++)R('#fff',2+i*6,44,2,14);R('#a85040',62,34,42,24);R('#a85040',78,18,10,20);O('#58a050',83,16,4);O('#3a58b0',66,30,5);O('#e0c030',100,30,5);O('#e0b830',56,30,4);R('#a85040',53,32,6,26);for(let i=0;i<6;i++)R('#fff',64+i*7,40,2,8);R('#8a8a90',0,57,120,3);R('#3a5a90',0,60,120,12)}});
for(const m of rausT.marks){m.build=RAUSB[m.k];if(m.k==='gen'||m.k==='bri')m.nf=1}
ACHV.push(['rausall','白夜之城','走遍真實比例聖彼得堡的每個地標']);
/* 當地導覽員：每個地標門口站一位，每說一次換一件真實的事 */
const RAUGF={ste:['南塔高 136 公尺，蓋了 65 年，1433 年完工。','屋頂鋪了大約 23 萬片彩色釉瓦，東邊還拼出雙頭鷹。','北塔蓋到一半就停工，裡面掛著奧地利最大的鐘「普默林」。','莫札特 1782 年就在這座教堂結婚。'],
 sch:['美泉宮一共有 1441 個房間，是哈布斯堡家族的夏宮。','莫札特六歲時，曾經在這裡彈琴給瑪麗亞．特蕾莎女皇聽。','宮殿花園裡的動物園 1752 年開園，是現存最老的動物園。'],glo:['凱旋亭 1775 年蓋在花園後面的山丘上，從這裡能看到整個維也納。','山丘底下是海神噴泉，中間站著海神和人魚。'],
 rie:['摩天輪 1897 年開始轉，原本有 30 節車廂。','1944 年的大火之後重建，只裝回 15 節車廂。','它轉得很慢，邊緣一秒只走 0.75 公尺。'],
 hun:['畫家百水覺得直線不自然，所以連走廊的地板都是起伏的。','屋頂和陽台上種了兩百多棵樹和灌木，樹也是這棟樓的「房客」。','這裡是市政府蓋的公寓，到現在還有人住，參觀請放輕聲。'],
 dom:['莫札特就是在這座教堂受洗的，後來還在這裡當管風琴師。','1944 年一顆炸彈打穿圓頂，修到 1959 年才重新開放。'],
 for:['要塞從 1077 年開始蓋，前後擴建了好幾百年。','1892 年起有纜索鐵路可以上山，現在還在開。','金色大廳的天花板是深藍色的，上面釘滿金色的小圓鈕，像星空一樣。'],
 hal:['這裡的人從幾千年前就開始挖鹽，鹽礦是全世界最老的之一。','山和湖之間的地太小，房子只好一層一層往山坡上蓋。','考古學家用這個小鎮的名字，稱呼歐洲早期的鐵器時代。'],
 win:['冬宮以前是沙皇的皇宮，現在是艾米塔吉博物館的一部分。','亞歷山大柱是一整塊紅色花崗岩，沒有釘住，全靠自己的重量站著。','約旦樓梯鋪著紅地毯，以前外國大使就從這裡走上去見沙皇。'],
 gen:['參謀總部由建築師羅西設計，1829 年完工。','凱旋門上的勝利女神戰車，紀念 1812 年打敗拿破崙。'],
 blo:['1881 年沙皇亞歷山大二世在這裡遇刺，教堂就蓋在原地紀念他。','裡裡外外的馬賽克超過七千平方公尺。','教堂修復了二十多年，1997 年才重新開放。'],
 isa:['聖以撒主教座堂從 1818 年蓋到 1858 年，整整四十年。','門口的紅色花崗岩石柱，每一根都是一整塊石頭。','地下打了一萬多根木樁，才撐得住這麼重的教堂。'],
 bri:['每年春天到秋天，橋會在深夜打開，讓大船通過。','想半夜過河的人要先查好時間，不然就得等到清晨。','對岸的紅色圓柱是古時候的燈塔，上面掛著船頭的雕刻。'],
 pet:['1703 年彼得大帝在這座小島上蓋要塞，聖彼得堡就從這裡開始。','從彼得大帝開始，大部分的沙皇都葬在這座教堂裡。','每天中午十二點，要塞會放一聲空包砲報時。'],
 peg:['參孫扳開獅子嘴的噴泉，紀念彼得大帝打贏波爾塔瓦戰役。','這裡的噴泉不用抽水機，靠高處流下來的水自己噴出來。','水渠直通海邊，以前的客人是坐船來的。']};
let rauGuT=0;
const rauTk=({P2,m,mat,mats,pivot,legs,root})=>{const s=mat(0x7a2430),l=mat(0x2e3a34),h1=mat(0xd8b048),r=mat(0x35503c),k=mat(0x1c1614),w=mat(0xf4f0e4);mats.push(s,l,h1,r,k,w);for(const q of[-1,1]){const p=pivot(q*.14,.75,0);boxM(.24,.6,.26,l,0,-.3,0,p);boxM(.22,.16,.3,k,0,-.67,.03,p);legs.push(p);boxM(.17,.62,.22,s,q*.39,1.06,.04,root);boxM(.18,.08,.23,h1,q*.39,.78,.04,root)}boxM(.58,.74,.34,s,0,1.1,0,root);boxM(.16,.6,.36,w,0,1.14,.01,root);for(const y of[.92,1.12,1.32])boxM(.06,.06,.38,h1,0,y,.01,root);const h=pivot(0,1.48,0);P2.head=h;boxM(.44,.44,.42,m,0,.22,0,h);boxM(.6,.06,.58,r,0,.45,0,h);boxM(.4,.18,.38,r,0,.56,0,h);boxM(.06,.24,.06,w,.2,.66,0,h);for(const q of[-1,1])boxM(.07,.08,.03,k,q*.1,.24,.22,h);return h};
function rauGuS(T){const u=P.p.x-THX,w=P.p.z-T.Z;if(mobs.some(m=>m.type==='raugu'))return;const m=T.marks.find(m=>m.a&&Math.hypot(m.u+m.a[0]-u,m.w+m.a[1]-w)<44);if(!m)return;const x=THX+m.u+m.a[0]+1,z=T.Z+m.w+m.a[1]+1;if(!loadedAt(x,z)||Math.hypot(x-P.p.x,z-P.p.z)<1)return;const y=chunks.get(K(x>>4,z>>4)).hmap[(x&15)+(z&15)*CS];if(Math.abs(y-thmG(T,m))>4)return;const g=spawnMob('raugu',x+.5,y+.05,z+.5);if(g){g.home=[x+.5,y,z+.5];g.gk=m.k}}
function rauGu(mb){swing();mobSound(mb,1);const L=RAUGF[mb.gk]||RAUGF.ste;toast(L[rauGuT++%L.length]);const d=ST.days||0;if(survival()&&ST.raug!==d){ST.raug=d;dirtySave=true;thmGive(BREAD,2)}return true}
rauT.spawn=()=>rauGuS(rauT);rausT.spawn=()=>rauGuS(rausT);
MOBDEF.raugu={name:'導覽員',hp:20,w:.6,h:1.8,speed:.8,body:0xf4d0b0,drops:[],sound:[440,540],use:rauGu,steer:(mb,dt)=>rdeGuW(mb,dt),mk:rauTk};
BCW.raugu='真實比例的奧地利和聖彼得堡世界，每個名勝門口';TAPFRIEND.add('raugu');
