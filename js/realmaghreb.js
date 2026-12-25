'use strict';
/* 真實比例：突尼西亞與利比亞。1 格 = 1 公尺。尺寸來源與估計見 NOTES.md。
   tunis1：埃爾傑姆競技場、迦太基安東尼浴場、西迪布賽、凱魯萬大清真寺、馬特馬塔地穴屋 */
const RMBG=20,rmbS=t=>{t=t<0?0:t>1?1:t;return t*t*(3-2*t)},rmbM=(a,n)=>((a%n)+n)%n,rmbD=(u,w,a,b)=>Math.hypot(u-a,w-b);
const rmbMx=(a,b,c)=>(x,y,z)=>{const e=hash(x>>1,y,z>>1);return e<.74?a:e<.92?b:c},rmbTan=rmbMx(SANDSTONE,SANDSTONE,PALE);
/* 棕櫚樹 */
const rmbPalm=(put,u,w,g,H)=>{for(let y=1;y<=H;y++)put(u,g+y,w,LOG);put(u,g+H+1,w,LEAVES);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]])for(let i=1;i<=(a&&b?2:3);i++)put(u+a*i,g+H+1-(i>2?1:0)-(a&&b&&i>1?1:0),w+b*i,LEAVES)};
/* 橢圓內插：回傳從場地邊往外的距離（公尺），D 是看台總深度 */
const rmbEl=(u,w,a0,b0,D)=>{if(Math.hypot(u/a0,w/b0)<=1)return-1;let lo=0,hi=D+4;for(let i=0;i<11;i++){const m=(lo+hi)/2;if(Math.hypot(u/(a0+m),w/(b0+m))>1)lo=m;else hi=m}return hi};
/* 藍白屋：白牆、藍門、藍色凸窗，f：臨街面朝 ±u；屋裡一間房 */
function rmbBw(p,x0,x1,z0,z1,b,H,f,sd){const F=f>0?x1:x0,m=z0+z1>>1;for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const e=x===x0||x===x1||z===z0||z===z1;for(let y=-1;y<=H+1;y++){let k=y===H+1?(e?BXCO:AIR):y===0?(e?BXCO:CU3):y<0?BXCO:e?BXCO:y===H?BXCO:AIR;if(e&&!(x===F)&&(z===m||x===(x0+x1>>1))&&(y===2||y===3))k=BXPN;if(x===F){if(z===m&&y>0&&y<3)k=AIR;else if(Math.abs(z-m)<=1&&y>0&&y<4)k=y===3&&z===m?BXCO+3:BXCO+9;else if(Math.abs(z-m)===3&&(y===2||y===3)||H>5&&z===m&&(y===5||y===6))k=BXCO+9}p(x,b+y,z,k)}}
  if(H>5)for(let z=m-1;z<=m+1;z++)for(let y=5;y<=7;y++)p(F+f,b+y,z,y===7?BXCO+9:y===5?BXCO+9:(z===m?BXCO+9:CU3));p(x0+x1>>1,b+H-1,m,LANTERN);if(hash(sd,1,2)<.4){const X=x0+x1>>1;p.disc(X,b+H+1,m,2,BXCO);p.disc(X,b+H+2,m,1,BXCO)}}
const RMBS=w=>Math.max(0,Math.min(12,Math.round((40-w)/6.5)));// 西迪布賽主街往上走，每 6.5 公尺高一格
const RMBB={
 jem(p){// 埃爾傑姆競技場：外圍 148×122、高 36，場地 64×39；三層各 64 個拱，北側有一段缺口
  const A=32,B=19.5,D=42;for(let u=-75;u<=75;u++)for(let w=-63;w<=63;w++){const d=rmbEl(u,w,A,B,D);if(d>D)continue;if(d<0){p(u,0,w,SAND);continue}
   const t=Math.atan2(w/(B+d),u/(A+d)),q=rmbM(t/6.28318*64,64),c=Math.abs(q%1-.5),gx=Math.abs(w)<=2,gz=Math.abs(u)<=2,br=t<-.75&&t>-1.95,rg=br?11+Math.round(7*hash(q|0,3,1))+(d<36?-3:0):99;p(u,0,w,d>33?SANDSTONE:rmbTan(u,0,w));
   if(d>=39){for(let y=1;y<=Math.min(36,rg);y++){const s=y<12?y:y<24?y-12:y-24,F=y===12||y===24||y===36||y===11||y===23,ar=c<.3&&s>0&&(s<7||s<9&&c<.18)&&y<33&&(y<24||s>1);if(gx&&y<9||ar)p(u,y,w,AIR);else if(y>32&&!br&&hash(q|0,7,2)<.35&&t>0&&t<2.2)continue;else p(u,y,w,F?PALE:c>.44&&d>41?SANDSTONE:rmbTan(u,y,w))}continue}
   if(d>=35){for(const y of[12,24])if(y<rg)p(u,y,w,SANDSTONE);continue}
   if(d>=33){for(let y=1;y<=Math.min(30,rg);y++){const s=y<12?y:y<24?y-12:y-24;p(u,y,w,(gx||c<.22)&&s>0&&s<(y>24?5:7)?AIR:rmbTan(u,y,w))}continue}
   let h=3+Math.round(d*.65);if(br)h=Math.min(h,Math.max(3,Math.round(12+6*Math.sin(t*9)-Math.max(0,d-14)*.3)));if(gz&&w>0)h=Math.min(h,Math.round(d));const st=c<.12;if(gx){for(let y=1;y<=6;y++)p(u,y,w,AIR);if(h>6)p.box(u,7,w,u,h,w,SANDSTONE);continue}const fr=Math.abs(w)<=4||gz||Math.abs(u)<=4||d<2;for(let y=fr?1:Math.max(1,h-2);y<=h;y++)p(u,y,w,y===h&&st?PALE:rmbTan(u,y,w))}
  // 場地下面的走廊：從西邊的階梯下去
  for(let u=-24;u<=24;u++)for(let w=-2;w<=2;w++)for(let y=-6;y<=0;y++)p(u,y,w,Math.abs(w)===2||y===-6||Math.abs(u)===24?SANDSTONE:y===0?(u%6===0?SANDSTONE:Math.abs(w)<2&&u%3===0?BXWD+9:BXWD+25):AIR);for(let i=0;i<6;i++){p.box(-24-i+6,-5+i,-1,-24-i+6,-5+i,1,SANDSTONE);p.box(-18-i,-4+i,-1,-18-i,0,1,AIR)}p.box(-24,-5,-1,-23,0,1,AIR);for(let i=0;i<5;i++)p.box(-24+i-1,-1-i,-1,-24+i-1,-1-i,1,SANDSTONE);p.box(-23,-6,-1,-18,-6,1,SANDSTONE);
  for(let u=-24;u<=-17;u++)for(let w=-1;w<=1;w++){const y=-(u+24);for(let k=-5;k<=0;k++)p(u,k,w,k<=Math.max(-6,y)&&k<0?SANDSTONE:k===0&&u===-24?SANDSTONE:AIR)}for(let u=-12;u<=20;u+=8)p(u,-3,-1,LANTERN);for(let a=0;a<20;a+=2)p(Math.round(Math.cos(a)*(A-1)),1,Math.round(Math.sin(a)*(B-1)),LANTERN);p.chest(22,-5,0,1,1);p.chest(-3,1,57,4,2)},
 bath(p){// 迦太基安東尼浴場：現在留下的是地下層的粗石墩，冷水廳 47×22，豎著一根 15 公尺高的柱子
  for(let u=-62;u<=62;u++)for(let w=-34;w<=34;w++)p(u,0,w,Math.abs(u)>58||Math.abs(w)>30?SAND:hash(u>>1,1,w>>1)<.5?SAND:hash(u,2,w)<.4?GRASS:SANDSTONE);
  const wall=(x,z)=>{const h=2+Math.round(5*hash(x>>2,9,z>>2));if(hash(x>>2,4,z>>2)<.16)return;for(let y=1;y<=h;y++)p(x,y,z,rmbTan(x,y,z))};const rect=(a,b,c,d)=>{for(let x=a;x<=c;x++)for(let z=b;z<=d;z++)if(x-a<2||c-x<2||z-b<2||d-z<2)if(Math.abs(x-(a+c>>1))>2&&Math.abs(z-(b+d>>1))>2)wall(x,z)};
  rect(-24,-11,24,12);for(const s of[-1,1]){rect(Math.min(s*28,s*56),-28,Math.max(s*28,s*56),-2);for(const[cx,cz,r]of[[s*38,12,9],[s*16,22,7],[s*53,14,6]])for(let i=0;i<48;i++){const t=i/48*6.2832,o=r/Math.cos((rmbM(t,1.0472))-.5236)*.87;if(i%8<2)continue;for(const e of[0,1])wall(Math.round(cx+Math.cos(t)*(o+e)),Math.round(cz+Math.sin(t)*(o+e)))}}
  for(const u of[-18,-6,6,18])for(const w of[-6,6]){p.box(u-1,1,w-1,u+1,2,w+1,PALE);const full=u===6&&w===-6;p.disc(u,3,w,1,CALCITE);if(full){for(let y=3;y<=13;y++)p.disc(u,y,w,1,PALE);p.box(u-1,14,w-1,u+1,14,w+1,CALCITE);p.box(u-1,15,w-1,u+1,15,w+1,CALCITE)}else if(hash(u,5,w)<.6)p.disc(u,4,w,1,PALE)}
  for(const[a,b]of[[-34,-10],[34,-20],[44,-8],[-46,-20]]){p.box(a-2,1,b,a+2,1,b,PALE);p(a+3,1,b,CALCITE)}for(let u=-52;u<=52;u+=13)rmbPalm((a,b,c,k)=>p(a,b,c,k),u,-32,0,6+(u&1));p.chest(0,1,0,5,1);p.chest(38,1,12,1,0)},
 sidi(p){// 西迪布賽：白牆、藍門窗的坡道老街，坡頂是咖啡館，後面能看到海
  for(let w=-46;w<=46;w++){const b=RMBS(w);for(let u=-4;u<=4;u++){p(u,b,w,Math.abs(u)===4?PALE:hash(u,1,w)<.7?COBBLE:BXCO+1);for(let y=1;y<=6;y++)p(u,b+y,w,AIR)}}
  let i=0;for(let w=42;w>=-26;w-=11){const b=RMBS(w-4);for(const s of[-1,1]){const H=hash(i,1,s)<.5?5:8,x=s*5,X=s*(13+(hash(i,2,s)*3|0));rmbBw(p,Math.min(x,X),Math.max(x,X),w-9,w,b,H,-s,i+s*9);p(s*4,b+1,w-7,BXCO+11);p(s*4,b+2,w-7,LEAVES);const y0=RMBS(w-1),y1=RMBS(w-8);if(s>0){p(s*4,b+1,w-3,BXCO+9)}}i++}
  // 坡頂咖啡館：寬階梯、紅綠條紋柱
  const b=12;for(let u=-13;u<=13;u++)for(let w=-60;w<=-46;w++){const e=Math.abs(u)===13||w===-60||w===-46;for(let y=0;y<=8;y++)p(u,b+y,w,y===0?(e?BXCO:TERRA):e?(y>2&&y<6&&Math.abs(u)%5===3?BXPN:y>2&&y<6&&w===-60&&Math.abs(u)<9?BXPN:BXCO):y===8?BXCO:AIR);if(e)p(u,b+9,w,(u+w)%2?BXCO:AIR)}for(let y=1;y<=4;y++)for(let u=-2;u<=2;u++)p(u,b+y,-46,y===4||Math.abs(u)===2?BXCO+3:AIR);for(const u of[-8,0,8])for(const w of[-56,-51]){for(let y=1;y<8;y++)p(u,b+y,w,y%2?BXCO+4:BXCO+7);p(u+1,b+5,w,LANTERN)}for(const s of[-1,1])for(const w of[-58,-53,-49])p.box(s*9,b+1,w,s*11,b+1,w,s>0?BXCO+4:BXWD+1);
  // 白色宣禮塔與小圓頂
  for(let y=1;y<=16;y++)for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++)if(Math.max(Math.abs(a),Math.abs(c))===2||y===16)p(20+a,b+y,-50+c,y===13||y===15?BXCO+9:BXCO);p.box(18,b+17,-52,22,b+17,-48,BXCO);p.box(19,b+17,-51,21,b+19,-49,BXCO);p.disc(20,b+20,-50,1,BXCO+7,0);p.chest(-8,b+1,-58,5,1);p.chest(9,RMBS(38)+1,34,0,0)},
 kair(p){// 凱魯萬大清真寺：周長約 405；中庭 67×52、宣禮塔底邊 10.7 高 31.5、祈禱大廳 17 廊 8 間
  const X=38,N=-67,S=67;for(let u=-X-3;u<=X+3;u++)for(let w=N-3;w<=S+3;w++){const o=Math.abs(u)>X||w<N||w>S;p(u,0,w,o?SAND:w>24?(Math.abs(u)<3?BXCO+4:BXCO+(rmbM(w,6)<3?4:12)):Math.abs(u)<27&&w>-46?CALCITE:PALE)}
  // 外牆與扶壁
  for(let u=-X;u<=X;u++)for(let w=N;w<=S;w++){const e=u===-X||u===X||w===N||w===S;if(!e)continue;for(let y=1;y<=9;y++)p(u,y,w,rmbTan(u,y,w));if((u+w)%3)p(u,10,w,SANDSTONE)}for(let w=N;w<=S;w+=12)for(const s of[-1,1])for(let a=1;a<=2;a++)p.box(Math.min(s*(X+a),s*(X+a)),1,w,s*(X+a),9-a*2,w+2,SANDSTONE);
  for(const s of[-1,1])for(const w of[-30,6]){for(let y=1;y<=5;y++)for(let c=-2;c<=2;c++)for(let a=0;a<=2;a++)if(y<5||Math.abs(c)<2)p(s*(X+a),y,w+c,AIR);for(let a=1;a<=2;a++)for(let y=1;y<=8;y++)for(const c of[-3,3])p(s*(X+a),y,w+c,SANDSTONE);p.box(Math.min(s*X,s*(X+2)),7,w-3,Math.max(s*X,s*(X+2)),8,w+3,PALE)}
  // 中庭迴廊
  for(let u=-X+1;u<X;u++)for(let w=N+1;w<=24;w++){const c=Math.abs(u)>27||w<-46;if(!c)continue;const col=Math.abs(u)===28||w===-47&&Math.abs(u)<=28;p(u,9,w,PALE);if(col)for(let y=1;y<=8;y++){const k=w===-47?rmbM(u,4):rmbM(w,4);if(y<6?k===0:y===6?k!==2:true)p(u,y,w,y<6?CALCITE:SANDSTONE)}else if(rmbM(u,4)===2&&rmbM(w,4)===0&&Math.abs(u)>30&&Math.abs(u)<36)for(let y=1;y<=8;y++)p(u,y,w,CALCITE)}
  // 宣禮塔：三層
  for(let y=1;y<=30;y++){const r=y<=19?5:y<=25?4:2;for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++){const m=Math.max(Math.abs(a),Math.abs(c));p(a,y,-56+c,m===r?(y<4&&Math.abs(a)<1&&c===r?AIR:(y===19||y===25)&&(a+c)%2?AIR:y<19&&y%5===3&&a===0?BXPN:y>19&&Math.abs(a)<2&&y>21&&y<24?AIR:rmbTan(a,y,c)):y===18||y===24?SANDSTONE:AIR)}}p.disc(0,31,-56,2,PALE);p.disc(0,32,-56,1,PALE);p(0,33,-56,GOLDL);p.box(3,1,-59,3,18,-59,GLIFT);for(let a=-4;a<=4;a++)for(let c=-4;c<=4;c++)if(Math.max(Math.abs(a),Math.abs(c))===4&&Math.abs(a)<2&&c>0)p.box(a,19,-56+c,a,21,-56+c,AIR);
  p.box(-1,1,-52,1,3,-47,AIR);p.box(-1,4,-51,1,4,-51,PALE);
  // 祈禱大廳：成排的古羅馬柱
  for(let u=-X+1;u<X;u++)for(let w=25;w<S;w++){p(u,9,w,PALE);if(w===25)for(let y=1;y<=9;y++){const k=rmbM(u+2,5);if(k===0||k===4||y>6)p(u,y,w,y>6?SANDSTONE:BXWD+9);else p(u,y,w,AIR)}}const cs=[];for(let i=0;i<8;i++)cs.push(3+Math.round(i*4.5));for(const c of cs)for(const s of[-1,1])for(let w=26;w<S;w++){const k=(w-29)%5;if(k===0){p.box(s*c,1,w,s*c,5,w,[CALCITE,PALE,BXCO+1,BXCO+12][(c+w)%4]);p(s*c,6,w,PALE)}p(s*c,8,w,BXCO);if(k!==2&&k!==3)p(s*c,7,w,BXCO)}for(let w=31;w<S-2;w+=5)for(const u of[-23,-14,0,14,23]){p(u,8,w,CHAIN);p(u,7,w,LANTERN)}
  // 米哈拉布與兩個圓頂
  for(let u=-2;u<=2;u++)for(let y=1;y<=6;y++)p(u,y,S-1,Math.abs(u)===2||y===6?CU3:y===5&&Math.abs(u)===1?CU3:PALE);for(const w of[28,61]){p.disc(0,9,w,3,AIR);for(let y=9;y<=12;y++)for(let a=-4;a<=4;a++)for(let c=-4;c<=4;c++){const d=Math.hypot(a,c);if(d<4.6&&d>3.4)p(a,y,w+c,(y===10||y===11)&&(a+c)%3===0?BXPN:SANDSTONE)}for(let y=0;y<=4;y++){const r=Math.sqrt(18-y*y);p.disc(0,13+y,w,r,(a,c)=>Math.hypot(a,c)>Math.sqrt(Math.max(0,18-(y+1)*(y+1)))-1||y===4?PALE:AIR)}}
  p.box(-2,0,-12,2,0,-8,BXCO+1);p(0,0,-10,BXPN);p(6,1,-14,PALE);p(6,2,-14,PALE);p.chest(34,1,-60,5,1);p.chest(4,19,-56,0,2)},
 cave(p){// 馬特馬塔地穴屋：往地下挖 8 公尺的圓形天井，房間挖在四周的土壁裡
  const P=[[0,0,6],[-26,12,5],[24,14,5]];const K=(x,y,z)=>hash(x,y>>1,z)<.8?SANDSTONE:TERRA+1;
  const room=(x0,y0,z0,x1,y1,z1)=>{for(let x=x0-1;x<=x1+1;x++)for(let z=z0-1;z<=z1+1;z++)for(let y=y0-1;y<=y1+1;y++){const i=x>=x0&&x<=x1&&z>=z0&&z<=z1&&y>=y0&&y<=y1;if(!i)p(x,y,z,y<y0?SANDSTONE:y>-1?SAND:BXCO)}R.push([x0,y0,z0,x1,y1,z1])},R=[];
  for(const[a,b,r]of P){for(let y=-8;y<=0;y++)p.disc(a,y,b,r+2,(i,j)=>Math.hypot(i,j)<=r+.3?(y===-8?SANDSTONE:AIR):K(i,y,j));}
  room(-2,-7,-15,2,-5,-9);room(9,-7,-2,15,-5,2);room(-15,-7,-2,-9,-5,2);room(-32,-7,20,-24,-5,24);room(20,-7,22,28,-5,26);room(-2,-3,-14,2,-1,-9);
  for(const[a,b,c,d,e,f]of R)p.box(a,b,c,d,e,f,AIR);
  p.box(-1,-7,-9,1,-6,-5,AIR);p.box(5,-7,-1,9,-6,1,AIR);p.box(-9,-7,-1,-5,-6,1,AIR);p(0,-3,-8,AIR);p.box(0,-3,-9,0,-2,-6,AIR);p.box(3,-7,-6,3,-4,-6,GLIFT);p.box(1,-4,-6,3,-4,-6,SANDSTONE);p.box(3,-7,-6,3,-3,-6,GLIFT);p.box(1,-3,-6,2,-2,-6,AIR);p(3,-2,-6,AIR);
  // 地道把三個天井連起來
  p.box(-23,-7,1,-15,-5,2,AIR);for(let z=2;z<=12;z++)p.box(-24,-7,z,-22,-5,z,AIR);p.box(15,-7,1,23,-5,2,AIR);for(let z=2;z<=12;z++)p.box(22,-7,z,24,-5,z,AIR);p.box(-28,-7,16,-26,-5,20,AIR);p.box(23,-7,18,25,-5,22,AIR);
  // 入口斜坡地道
  for(let i=0;i<=8;i++){const z=22-i*2;for(let a=0;a<2;a++){p.box(-2,-i-1,z-a,2,-i-1,z-a,SANDSTONE);if(i<8||1){p.box(-1,-i,z-a,1,Math.min(0,-i+3),z-a,AIR);if(-i+4<=0)p.box(-1,-i+4,z-a,1,-i+4,z-a,SANDSTONE)}}}p.box(-1,-7,5,1,-5,7,AIR);p.box(-2,-8,4,2,-8,8,SANDSTONE);
  for(const s of[-2,2]){p.box(s,1,23,s,3,23,BXCO)}p.box(-2,4,23,2,4,23,LOG);
  for(const[x,y,z]of[[-2,-5,-14],[14,-5,2],[-15,-5,-2],[-28,-5,24],[24,-5,26],[-2,-1,-13],[3,-7,3],[-23,-5,8],[23,-5,8]])p(x,y,z,LANTERN);p.box(-1,-7,-15,1,-7,-14,BXCO+4);p.box(14,-7,-2,15,-7,-1,BXCO+9);for(const x of[-32,-30,-28])p(x,-7,24,TERRA);p(-3,-7,3,TERRA);p.box(15,-7,0,15,-6,0,BXWD+1);p.box(-15,-7,1,-15,-7,2,BXCO+6);
  for(const[x,z]of[[10,20],[-12,24],[30,-8]])rmbPalm((a,b,c,k)=>p(a,b,c,k),x,z,0,6);p.chest(28,-7,24,1,1);p.chest(0,-3,-13,5,1)}};
const RMBF=[[0,-270,84,130],[-310,-30,80,130],[-280,280,44,90],[300,-150,66,100]];
/* 地形：東邊是海、東南是西迪布賽的山丘、西南是馬特馬塔的荒丘 */
function rmbH(u,w){const G=RMBG;let h=G+1.6*Math.sin(u/47+w/71)+1.3*Math.sin(w/37-u/83);const m=rmbS(1-rmbD(u,w,-280,280)/260);h+=m*(9+9*Math.sin(u/19+w/43)*Math.sin(w/23-u/61));for(const[a,b,r0,r1]of RMBF){const q=rmbD(u,w,a,b);if(q<r1)h+=(G-h)*rmbS((r1-q)/(r1-r0))}
  const q=Math.hypot((u-300)/1,(w-240)/1.15),k=rmbS((150-q)/84);if(k>0)h+=(G+22+RMBS(w-240)-h)*k;const s=rmbS((u-352-10*Math.sin(w/40))/34);h=h*(1-s)+(G-12)*s;return Math.max(4,Math.round(h))}
function rmbCol(u,w,set){set(0,BEDROCK);const h=rmbH(u,w),e=hash(u,3,w),G=RMBG,SE=G-3,dry=rmbD(u,w,-280,280)<230+20*Math.sin(u/21);for(let y=1;y<=h-3;y++)set(y,h>G+8&&(y&3)===0?SANDSTONE:STONE);if(h<=SE){for(let y=Math.max(1,h-2);y<=h;y++)set(y,SAND);for(let y=h+1;y<=SE;y++)set(y,WATER);return}const rd=Math.abs(w-60)<=3&&u>-235&&u<200||Math.abs(u)<=3&&w>-206&&w<60||Math.abs(u+280)<=3&&w>60&&w<240||Math.abs(u-200)<=3&&w>-150&&w<=60||Math.abs(w+150)<=3&&u>200&&u<240,sl=rmbH(u+1,w)-h<-1||rmbH(u,w+1)-h<-1;for(let y=h-2;y<h;y++)set(y,h>G+6||dry?SANDSTONE:DIRT);set(h,rd?PALE:dry?(e<.75?SAND:SANDSTONE):sl?SANDSTONE:h<=SE+2&&u>300?SAND:Math.sin(u/9+Math.sin(w/13)*2)+Math.sin(w/8-u/21)+e>1.5?DGRS:GRASS);if(!rd&&!dry&&e>.95&&h>SE+2&&!RMBF.some(m=>rmbD(u,w,m[0],m[1])<m[2])&&rmbD(u,w,300,240)>64)set(h+1,TALLGRASS)}
function rmbTrees(u,w,put){const e=hash(u,7,w);if(e>.003||u>340)return;for(const[a,b,r]of RMBF)if(rmbD(u,w,a,b)<r+6)return;if(rmbD(u,w,300,240)<72||Math.abs(w-60)<8||Math.abs(u)<8||Math.abs(u+280)<8||Math.abs(u-200)<8)return;const h=rmbH(u,w);if(rmbD(u,w,-280,280)<230){if(e<.0004)rmbPalm(put,u,w,h,6);return}if(e<.0008)rmbPalm(put,u,w,h,6+(u&1));else{for(let y=1;y<=3;y++)put(u,h+y,w,LOG);for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++)for(let b=0;b<2;b++)if(a*a+c*c+b*3<6)put(u+a,h+4+b,w+c,LEAVES)}}
const RMBL=()=>[[GINGOT,2,6,.6],[EMERALD,3,8,.55],[BREAD,2,4,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]];
const rmbA=thmAdd({k:'tunis1',real:1,H:96,n:'真實比例・突尼西亞',sn:'突尼西亞通行證',d:'埃爾傑姆競技場、迦太基浴場、藍白小鎮和地穴屋',in:'往北是競技場，東邊山丘上是藍白小鎮西迪布賽',R:600,G:RMBG,sp:[0,60,0,.05],fr:[10,68],fb:BXCO+9,pad:4,col:rmbCol,trees:rmbTrees,
 marks:[{k:'jem',n:'埃爾傑姆競技場',h:'長 148、寬 122、高 36 公尺；場地下面有走廊，寶箱在裡面',u:0,w:-270,r:76,br:80,lod:2,a:[-30,0]},{k:'bath',n:'迦太基安東尼浴場',h:'海邊的羅馬浴場遺址，留著一根 15 公尺高的柱子',u:300,w:-150,r:58,br:72,lod:2,a:[0,-20]},{k:'sidi',n:'西迪布賽',h:'白牆藍窗的坡道老街，走到坡頂有咖啡館',u:300,w:240,r:52,br:66,lod:2,g:RMBG+22,a:[0,45]},{k:'kair',n:'凱魯萬大清真寺',h:'西元 670 年創建；宣禮塔高 31.5 公尺，大廳有成排的古羅馬石柱',u:-310,w:-30,r:72,br:84,lod:2,a:[0,10]},{k:'cave',n:'馬特馬塔地穴屋',h:'往地下挖的圓形天井，房間都在土壁裡，夏天很涼快',u:-280,w:280,r:36,br:42,lod:2,a:[0,26]}],
 zone:(u,w)=>u>230&&w>110?'西迪布賽':u>210?'迦太基':u<-200&&w>120?'馬特馬塔':u<-200?'凱魯萬':'埃爾傑姆',loot:RMBL,onStamp(n,N){if(n===N)achieve('rmball1')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#8ec4ee',0,0,120,72);R('#d9b98a',0,50,120,22);R('#c79a5e',10,18,70,36);for(let y=0;y<3;y++)for(let x=0;x<9;x++)R('#6b4a2c',13+x*7.4,21+y*11,4,8);R('#ffffff',88,26,28,28);R('#2f6fc4',98,40,8,14);R('#2f6fc4',91,31,5,6);R('#2f6fc4',108,31,5,6)}});
for(const m of rmbA.marks)if(RMBB[m.k])m.build=RMBB[m.k];
ACHV.push(['rmball1','突尼西亞通行證','走遍競技場、迦太基、西迪布賽、凱魯萬和地穴屋']);
/* ---------- libya1：大萊普提斯、加達梅斯、提姆加德（阿爾及利亞）、加布倫綠洲湖 ---------- */
/* 科林斯柱：柱礎、柱身、柱頭，總高 H */
const rmbCo=(p,x,z,y0,H,k,r=0)=>{const b=(y,q,c)=>{for(let a=-q;a<=q;a++)for(let e=-q;e<=q;e++)p(x+a,y,z+e,c)};if(r)b(y0,r,PALE);for(let y=y0+(r?1:0);y<y0+H;y++)p(x,y,z,k);b(y0+H,r||0,CALCITE)};
const RMBK={
 arch(p){// 塞維魯凱旋門：蓋在兩條大街路口的四面拱門，八根科林斯柱托著斷開的三角楣
  for(let u=-54;u<=54;u++)for(let w=-54;w<=54;w++){if(Math.hypot(u,w)>56)continue;const a=Math.abs(u),b=Math.abs(w);if(a<=9||b<=9)p(u,0,w,(a<=5||b<=5)?((u*3+w)%7?PALE:SANDSTONE):SANDSTONE);else p(u,0,w,hash(u,1,w)<.6?SAND:SANDSTONE)}
  for(let u=-7;u<=7;u++)for(let w=-7;w<=7;w++){const a=Math.abs(u),b=Math.abs(w);for(let y=1;y<=15;y++){const o=c=>c<=2&&y<=9||c<=1&&y===10||c<1&&y===11;let k=AIR;if(o(a)&&b<=7||o(b)&&a<=7)k=AIR;else if(a<=6&&b<=6)k=a<4&&b<4&&y<13?AIR:y>=13?PALE:y===12?CALCITE:rmbTan(u,y,w);else if(y===12||y===15)k=CALCITE;else if(y>12)k=y===13&&(u+w)%2?SANDSTONE:PALE;if(a<4&&b<4&&y===12)k=a+b<2?GLOW:SANDSTONE;if(k||a<=6&&b<=6)p(u,y,w,k)}for(let k=0;k<3;k++)for(let e=0;e<1;e++)if(Math.max(a,b)===7&&Math.min(a,b)>=3+k&&Math.min(a,b)<=5)p(u,16+(2-k)*0+k,w,PALE)}
  for(const s of[-1,1])for(const t of[-1,1]){rmbCo(p,s*4,t*8,1,10,CALCITE);rmbCo(p,s*8,t*4,1,10,CALCITE);p(s*4,12,t*8,CALCITE);p(s*8,12,t*4,CALCITE)}for(const s of[-1,1])for(let q=-1;q<=1;q++)for(let i=0;i<3;i++){const x=s*(5+q);p(x,12-i%2,s*0+7,CALCITE)}
  // 列柱大街
  for(let q=14;q<=52;q+=4)for(const s of[-1,1])for(const t of[-1,1]){const H=hash(q,s,t)<.55?7:1+(hash(q,t,s)*4|0);rmbCo(p,s*8,t*q,1,H,H>6?BXCO+1:PALE);const H2=hash(q,s+5,t)<.5?7:1+(hash(q,t+5,s)*4|0);rmbCo(p,t*q,s*8,1,H2,H2>6?BXCO+1:PALE)}
  for(let u=12;u<=44;u++)for(let w=12;w<=44;w++)for(const s of[-1,1])for(const t of[-1,1]){if(Math.hypot(u,w)>50)continue;if((u%11===1||w%11===1)&&!(u%11===6||w%11===6)){const h=1+Math.round(3*hash(u>>2,s+t*3,w>>2));for(let y=1;y<=h;y++)p(s*u,y,t*w,rmbTan(u,y,w))}}
  for(const[a,b]of[[10,10],[-10,-10]])p(a,1,b,LANTERN);p.chest(28,1,-30,5,1);p.chest(-5,1,-10,5,0)},
 thea(p){// 大萊普提斯劇場：西元 1～2 年完工；半圓看台、舞台和舞台後的列柱
  for(let u=-37;u<=37;u++)for(let w=-24;w<=37;w++){const d=Math.hypot(u,w);if(w>=0){if(d>35.4)continue;if(d<9){p(u,0,w,(u+w)%2?CALCITE:BXCO+1);continue}const t=Math.atan2(w,Math.abs(u)),ai=[.02,.56,1.05,1.571].some(q=>Math.abs(t-q)*d<1.1),h=d>33?18:Math.round(1+(d-9)*.62),dr=d>33;for(let y=1;y<=h;y++){if(!dr&&y<h-2&&w>1)continue;p(u,y,w,dr?(Math.abs(rmbM(t*11,1)-.5)<.24&&y<6?AIR:hash(u>>1,8,w>>1)<.3&&y>16?AIR:rmbTan(u,y,w)):ai&&y===h?PALE:SANDSTONE)}p(u,0,w,SANDSTONE)}
   else p(u,0,w,w>-3?PALE:SANDSTONE)}
  // 舞台與三個凹龕的列柱牆
  for(let u=-22;u<=22;u++){for(let w=-11;w<=-3;w++)p(u,1,w,w===-3?CALCITE:BXWD+1);const n=Math.abs(u)%15,bk=-13-((Math.abs(u)<5)?3:Math.abs(Math.abs(u)-14)<4?2:0),dr=u===0||Math.abs(u)===14;for(let w=bk-1;w<=bk;w++)for(let y=1;y<=7+(hash(u>>1,3,1)<.5?2:0);y++)p(u,y,w,(dr||Math.abs(u)===1)&&y>1&&y<6?AIR:rmbTan(u,y,w));for(let w=bk+1;w<=-11;w++)p(u,1,w,PALE)}
  for(let u=-21;u<=21;u+=3){const z=-11-(Math.abs(u)<4?2:Math.abs(Math.abs(u)-14)<3?1:0);rmbCo(p,u,z,2,6,u%2?CALCITE:BXCO+1);p.box(u-1,9,z,u+1,9,z,PALE);if(Math.abs(u)<13||hash(u,2,2)<.4){rmbCo(p,u,z,10,4,CALCITE);if(Math.abs(u)<8)p.box(u-1,15,z,u+1,15,z,PALE)}}
  for(const s of[-1,1]){p.box(s*24,1,-2,s*24,2,-2,PALE);p(s*24,3,-2,LANTERN);p.box(s*22,1,-2,s*22,1,-2,PALE)}p.box(-1,1,-2,1,1,-2,PALE);for(let a=-30;a<=30;a+=6)rmbCo(p,a,-23,1,hash(a,1,4)<.6?6:2,PALE);p.chest(0,2,-10,4,1);p.chest(0,Math.round(1+23*.62)+1,32,4,2)},
 ghad(p){// 加達梅斯老城：三層的泥磚白屋擠在一起，巷子都有頂蓋，屋頂平台彼此相連
  const n=40;for(let u=-n;u<=n;u++)for(let w=-n;w<=n;w++){const U=rmbM(u+1,13),V=rmbM(w+1,13),cx=Math.floor((u+1)/13),cz=Math.floor((w+1)/13),mu=cx*13+7,mw=cz*13+7,al=U<3||V<3,X=U<3&&V<3;if(Math.max(Math.abs(u),Math.abs(w))===n){const q=rmbM((Math.abs(u)===n?w:u)+1,13),c=Math.abs(u)===Math.abs(w);p(u,0,w,PALE);for(let y=1;y<=(c?14:q===1?13:q<3?12:11);y++)p(u,y,w,q<3&&y<5&&!c?AIR:q<3&&y===5?LOG:y<5?rmbMx(BXCO,BXCO,PALE)(u,y,w):(y===7||y===8)&&(q===6||q===9)?BXPN:BXCO);continue}const sq=cx===0&&cz===0&&!al,edge=Math.max(Math.abs(u),Math.abs(w))===n;
   if(sq){p(u,0,w,PALE);for(let y=1;y<=13;y++)p(u,y,w,AIR);continue}
   if(al){p(u,0,w,SAND);for(let y=1;y<=4;y++)p(u,y,w,(U===0&&V>3||V===0&&U>3)&&y===1&&hash(u>>2,3,w>>2)<.4?BXCO:AIR);if(X&&(cx+cz)%2===0)continue;for(let y=5;y<=10;y++)p(u,y,w,y===5?LOG:y===10?BXCO:(U===0||U===2)&&V>2||(V===0||V===2)&&U>2?BXCO:AIR);if(edge)for(let y=6;y<10;y++)p(u,y,w,BXCO);continue}
   const a=U-3,c=V-3,e=a===0||a===9||c===0||c===9;p(u,0,w,e?SANDSTONE:SAND);for(let y=1;y<=10;y++){let k=AIR;if(e){k=y<5?rmbMx(BXCO,BXCO,PALE)(u,y,w):BXCO;if(a===4&&c===0&&y<3)k=AIR;else if(c===0&&y<4&&(a===3||a===5||a===4))k=y===3&&a===4?BXCO+4:BXWD+9;if(y===8&&(a===4||a===5||c===4||c===5)&&edge)k=BXPN}else if(y===5)k=BXWD+1;else if(y===10)k=BXCO;else if(y>5&&y<10&&(a===1||c===8)&&(a+c+y)%3===0&&!(a===8&&c===8))k=y===7?BXCO+4:y===8&&(a+c)%2?BXCO+6:AIR;p(u,y,w,k)}
   if(e){p(u,11,w,BXCO);if((a===0||a===9)&&(c===0||c===9)){p(u,12,w,BXCO);p(u,13,w,BXCO)}else if((a<2||a>7)&&(c<2||c>7))p(u,12,w,BXCO);if((a===4||c===4)&&!edge)p(u,11,w,AIR)}
   if(a===4&&c===4){p(u,4,w,LANTERN);p(u,9,w,LANTERN)}if(c===7&&a>1&&a<5)p(u,6,w,BXCO+(a%2?4:7));if(a===2&&c===6)p(u,1,w,TERRA);if(a===8&&c===8)for(let y=1;y<=10;y++)p(u,y,w,GLIFT)}
  // 小廣場的水井與棕櫚
  p.box(5,1,5,8,1,8,PALE);p.box(6,0,6,7,1,7,WATER);p.box(6,-1,6,7,-1,7,STONE);for(const x of[3,10])rmbPalm((a,b,c,k)=>p(a,b,c,k),x,10,0,7);for(let u=-39;u<=39;u+=13)for(let w=-32;w<=39;w+=13)p(u,4,w,LANTERN);
  p.chest(-20+13*2,1,3,5,0);{const x=-26+2+7,z=13+2+7;p.chest(x,6,z,1,1)}},
 timg(p){// 提姆加德（阿爾及利亞）：圖拉真凱旋門高 12、三個門洞；棋盤式街道和房屋殘牆
  for(let u=-62;u<=62;u++)for(let w=-62;w<=62;w++){if(Math.hypot(u,w)>66)continue;const X=rmbM(u+3,26),Z=rmbM(w+3,26),st=X<6||Z<6;p(u,0,w,st?((u*2+w)%5?BXCO+1:PALE):hash(u,1,w)<.55?SAND:SANDSTONE);if(st||Math.abs(u)<14&&Math.abs(w)<7)continue;const a=X-6,c=Z-6,wl=a===0||a===19||c===0||c===19||(a===10||c===9)&&hash(u>>4,2,w>>4)<.9,gp=a===5||c===5||a===14||c===14;if(wl&&!gp){const h=Math.round(3.4*hash(u>>2,5,w>>2));for(let y=1;y<=h;y++)p(u,y,w,rmbTan(u,y,w))}else if(!wl&&a%5===3&&c%5===3&&hash(u,6,w)<.4)rmbCo(p,u,w,1,1+(hash(u,7,w)*4|0),PALE)}
  for(let u=-60;u<=60;u+=5)for(const s of[-1,1])if(Math.abs(u)>9&&rmbM(u+3,26)>=6)rmbCo(p,u,s*4+(s<0?0:0),1,hash(u,s,3)<.5?6:2,CALCITE);
  // 凱旋門：大街從中間穿過（街道沿 u 方向）
  for(let x=-2;x<=2;x++)for(let z=-8;z<=8;z++)for(let y=1;y<=12;y++){const a=Math.abs(z),mid=a<=2&&y<=5||a<=1&&y===6,sd=(a===5||a===6||a===4&&0)&&y<=4||a===5&&0,ni=(a===5||a===6)&&y>5&&y<8&&Math.abs(x)===2;p(x,y,z,mid||sd||ni?AIR:y===9||y===12?CALCITE:y>9&&Math.abs(x)===2&&0?AIR:rmbTan(x,y,z))}for(const s of[-1,1]){for(const z of[-8,-3,3,8])rmbCo(p,s*3,z,1,7,CALCITE);p.box(Math.min(s*3,s*3),9,-8,s*3,9,8,CALCITE);for(const t of[-1,1]){for(let q=-2;q<=2;q++)p(s*3,10+(Math.abs(q)<2?1:0),t*5+q,PALE);p.box(s*3,10,t*5-2,s*3,10,t*5+2,PALE)}}
  p.chest(36,1,14,5,1);p.chest(-2-2,1,10,5,0)},
 gab(p){// 加布倫湖邊：棕櫚葉小屋、水井和小船；湖長約 300
  for(let u=-16;u<=16;u++)for(let w=-12;w<=8;w++)if(Math.hypot(u/17,w/13)<1)p(u,0,w,SAND);for(const[x,z]of[[-10,-6],[0,-9],[10,-6]]){for(let a=-3;a<=3;a++)for(let c=-2;c<=2;c++){const e=Math.abs(a)===3||Math.abs(c)===2;for(let y=1;y<=4;y++)p(x+a,y,z+c,y===4?BXWD+1:e?(c===2&&a===0&&y<3?AIR:(a+y)%3?BXWD+1:BXWD+9):AIR)}p(x,3,z,LANTERN)}
  p.disc(-9,1,4,1,SANDSTONE,0);p(-9,0,4,WATER);p.disc(4,1,0,1,COBBLE,0);p(4,1,0,BRZ1);for(const[x,z,H]of[[-14,0,7],[-6,5,8],[8,4,6],[14,1,8],[6,-11,7],[-5,-11,6]])rmbPalm((a,b,c,k)=>p(a,b,c,k),x,z,0,H);p.box(-1,0,6,1,0,15,BXWD+1);p.chest(-1,1,-10,5,1)}};
const RMBO=[[-40,-230,60,100],[190,-230,44,90],[-300,20,62,110],[290,130,70,110]],rmbLk=(u,w)=>Math.hypot((u+60)/150,(w-340)/68);
/* 地形：北邊是地中海、南邊是撒哈拉沙丘和綠洲湖 */
function rmbK(u,w){const G=RMBG;let h=G+1.3*Math.sin(u/53+w/67)+1.2*Math.sin(w/41-u/79);const L=rmbLk(u,w),s=rmbS((w-150)/80)*rmbS((L-1.12)/.45);h+=s*Math.max(0,15+13*Math.sin(u/37+Math.sin(w/45)*1.6)+9*Math.sin(w/26+u/70));for(const[a,b,r0,r1]of RMBO){const q=rmbD(u,w,a,b);if(q<r1)h+=(G-h)*rmbS((r1-q)/(r1-r0))}if(L<1.12)h=Math.min(h,G)+(L<1?-Math.min(7,(1-L)*20):0);const c=rmbD(u,w,-60,258);if(c<34)h+=(G-h)*rmbS((34-c)/16);const n=rmbS((-w-318)/40);h=h*(1-n)+(G-13)*n;return Math.max(4,Math.round(h))}
function rmbCk(u,w,set){set(0,BEDROCK);const h=rmbK(u,w),G=RMBG,L=rmbLk(u,w),e=hash(u,3,w),lk=L<1.05,wl=lk?G-1:G-3;for(let y=1;y<=h-3;y++)set(y,STONE);for(let y=Math.max(1,h-2);y<h;y++)set(y,w>120||h<=wl?SAND:SANDSTONE);const rd=Math.abs(w)<=2&&u>-250&&u<222||Math.abs(u)<=2&&w>-172&&w<246;set(h,rd&&h>=G-2?PALE:w>150||h<=wl+1?SAND:e<.1?SANDSTONE:w<-120&&w>-312&&Math.sin(u/9+Math.sin(w/13)*2)+Math.sin(w/8-u/21)+e>.9?DGRS:SAND);for(let y=h+1;y<=wl;y++)set(y,WATER);if(lk&&h>=G-1&&h<=G&&e<.25&&L>.96)set(h+1,TALLGRASS)}
function rmbTk(u,w,put){const e=hash(u,7,w);if(e>.04)return;const L=rmbLk(u,w),h=rmbK(u,w);if(L>1.03&&L<1.2){if(e<.03&&rmbD(u,w,-60,258)>20)rmbPalm(put,u,w,h,6+(e*999&1));return}const g=rmbD(u,w,-300,20);if(g>64&&g<110&&Math.abs(w)>6){if(e<.012)rmbPalm(put,u,w,h,7);return}if(e>.0007||w>140||w<-310||Math.abs(w)<7||Math.abs(u)<7)return;for(const[a,b,r]of RMBO)if(rmbD(u,w,a,b)<r+5)return;rmbPalm(put,u,w,h,6)}
const rmbZ=thmAdd({k:'libya1',real:1,H:96,n:'真實比例・利比亞',sn:'利比亞通行證',d:'大萊普提斯、加達梅斯、提姆加德和沙漠裡的綠洲湖',in:'往北是大萊普提斯，往西是加達梅斯，往南是沙丘和綠洲湖',R:600,G:RMBG,sp:[0,30,0,.05],fr:[8,36],fb:SANDSTONE,pad:4,col:rmbCk,trees:rmbTk,
 marks:[{k:'arch',n:'塞維魯凱旋門',h:'大萊普提斯兩條大街路口的四面拱門',u:-40,w:-230,r:54,br:60,lod:2,a:[0,40]},{k:'thea',n:'大萊普提斯劇場',h:'兩千年前的劇場，爬到看台最上面看舞台',u:190,w:-230,r:38,br:46,lod:2,a:[0,-20]},{k:'ghad',n:'加達梅斯老城',h:'有頂蓋的巷子很涼快；屋頂平台是另一條路',u:-300,w:20,r:54,br:70,lod:2,a:[52,0]},{k:'timg',n:'提姆加德',h:'阿爾及利亞的羅馬城：棋盤街道和 12 公尺高的凱旋門',u:290,w:130,r:64,br:70,lod:2,a:[-30,0]},{k:'gab',n:'加布倫綠洲湖',h:'沙丘中間的藍色湖，長約 300 公尺',u:-60,w:258,r:18,br:24,lod:2,a:[-3,-1]}],
 zone:(u,w)=>w<-120?'大萊普提斯':w>160?'烏巴里沙海':u<-150?'加達梅斯':u>150?'提姆加德':'沙漠公路',loot:RMBL,onStamp(n,N){if(n===N)achieve('rmball2')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#8ec4ee',0,0,120,72);for(let i=0;i<20;i++)R('#dfb46a',60-i*3,34+i,i*6,1);R('#dfb46a',0,54,120,18);R('#2f86c9',30,58,60,8);R('#d8b98c',74,16,30,40);R('#8ec4ee',84,28,10,28);R('#ecd9b8',72,14,34,4);for(const x of[20,30]){R('#5b3d22',x,38,2,20);R('#3f7d2e',x-6,34,14,4)}}});
for(const m of rmbZ.marks)if(RMBK[m.k])m.build=RMBK[m.k];
ACHV.push(['rmball2','利比亞通行證','走遍大萊普提斯、加達梅斯、提姆加德和綠洲湖']);
