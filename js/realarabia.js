'use strict';
/* 真實比例：阿曼、葉門與赫格拉（oman1）、路克索與薩卡拉（luxor1）。1 格 = 1 公尺，u 往東、w 往南，只有地標之間的距離縮短 */
const RARG=16,rarM=(a,n)=>((a%n)+n)%n,rarS=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},
 rarAr=(x,y,r,h)=>{x=Math.abs(x);return x<=r&&(y<=h||x*x+(y-h)*(y-h)<=r*r+.5)},
 rarNs=(u,w,s)=>{const a=Math.floor(u/s),b=Math.floor(w/s),f=u/s-a,g=w/s-b,F=f*f*(3-2*f),H=g*g*(3-2*g);return(hash(a,s,b)*(1-F)+hash(a+1,s,b)*F)*(1-H)+(hash(a,s,b+1)*(1-F)+hash(a+1,s,b+1)*F)*H},
 rarSd=(x,y,z)=>{const h=hash(x,y,z);return h<.88?SANDSTONE:PALE},rarMu=(x,y,z)=>hash(x,y,z)<.93?SANDSTONE:TERRA+1,rarWh=(x,y,z)=>hash(x,y,z)<.7?PALE:CALCITE,
 rarRk=(x,y,z)=>{const s=rarNs(x,z,5),h=hash(x,y,z);return(y>>1)%9===0&&h<.7?PALE:s<.35?(h<.7?SANDSTONE:TERRA+1):h<.93?SANDSTONE:PALE};
const RARA={},RARB={};
/* ---------- 第一張圖的地形 ---------- 平坦的礫石沙漠，東北角是瓦迪巴尼哈立德的峽谷 */
const rarWc=u=>-300+22*Math.sin(u/28)+9*Math.sin(u/11);
const rarWp=u=>Math.sin(u/15)>-.35&&u>205&&u<470;/* 有水潭的地方 */
let rarQ=0;/* 1 水潭 2 岩壁 3 谷底 */
function rarH1(u,w){rarQ=0;let h=3*rarNs(u,w,70)*rarS(60,140,Math.hypot(u,w));for(const[a,b,r]of RARF1){const d=Math.max(Math.abs(u-a),Math.abs(w-b));if(d<r+16)h*=rarS(r,r+16,d)}
  if(u>110&&w<-120){const d=Math.abs(w-rarWc(u)),E=rarS(120,220,u)*rarS(-130,-200,w>-130?-130:w),m=(34+30*rarNs(u,w,40))*E,c=Math.max(0,(d-13-3*rarNs(u,w,7))*1.9);if(d<8&&rarWp(u)){rarQ=1;return-5+Math.round(d/3)}if(c<=0&&u<500){rarQ=3;return 0}h=u<500?Math.max(0,Math.min(m+h,c)):m+h;if(h>4)rarQ=2}return Math.round(h)}
const RARF1=[[-330,-280,96],[-280,290,76],[300,300,100],[-10,-400,44]];
const rarR1=(u,w)=>Math.abs(w)<=3&&Math.abs(u)<520||Math.abs(u+330)<=3&&w>-190&&w<0||Math.abs(u+300)<=3&&w>0&&w<232||Math.abs(u-300)<=3&&w>0&&w<240||Math.abs(u)<=3&&w<0&&w>-372||Math.abs(u-140)<=2&&w<0&&w>-300||Math.abs(w-rarWc(u))<3&&u>138&&u<205;
function rarC1(u,w,set){const G=RARG,h=rarH1(u,w),q=rarQ,t=G+h;set(0,BEDROCK);
  if(q===1){for(let y=1;y<t;y++)set(y,STONE);set(t,hash(u,1,w)<.5?SAND:PALE);for(let y=t+1;y<G;y++)set(y,WATER);return}
  if(q===2){for(let y=1;y<=t;y++)set(y,y<G?STONE:rarRk(u,y,w));return}
  for(let y=1;y<t-2;y++)set(y,STONE);for(let y=t-2;y<t;y++)set(y,SANDSTONE);
  if(q===3){set(t,rarR1(u,w)?SANDSTONE:hash(u>>1,3,w>>1)<.3?GRASS:hash(u,3,w)<.5?PALE:SANDSTONE);return}
  if(rarR1(u,w)){set(t,hash(u,1,w)<.6?PALE:SANDSTONE);return}const gr=Math.hypot(u+280,w-290)>62&&Math.max(Math.abs(u+280),Math.abs(w-290))<100&&rarNs(u,w,12)>.35;set(t,gr?GRASS:hash(u,2,w)<.07?SANDSTONE:SAND);if(gr&&hash(u,4,w)<.1)set(t+1,TALLGRASS)}
/* 椰棗樹 */
function rarPm(put,u,y,w,n){for(let i=1;i<=n;i++)put(u,y+i,w,LOG,1);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const L=a&&b?2:3;for(let i=1;i<=L;i++)put(u+a*i,y+n+(i<2?1:i<3?1:0),w+b*i,LEAVES)}put(u,y+n+1,w,LEAVES)}
function rarT1(u,w,put){const q=hash(u,3,w);if(q>.02)return;const h=rarH1(u,w),k=rarQ;if(k===1||k===2||rarR1(u,w)||rarR1(u+3,w)||rarR1(u-3,w)||rarR1(u,w+3)||rarR1(u,w-3))return;const oa=Math.max(Math.abs(u+280),Math.abs(w-290))<100&&Math.max(Math.abs(u+290),Math.abs(w-290))>66&&rarNs(u,w,12)>.35;if(!(oa&&w<388||k===3&&Math.abs(w-rarWc(u))>9.5))return;if(q<(oa?.018:.02))rarPm(put,u,RARG+h,w,5+(hash(u,8,w)*5|0))}
const rarF1=(u,w)=>{const h=rarH1(u,w);return rarQ===1?[-1,WATER,SAND]:[h,rarQ===2?SANDSTONE:SAND,SANDSTONE]};
/* ---------- 第二張圖的地形 ---------- 尼羅河由南往北流，西岸是底比斯山的懸崖 */
const rarIs=(u,w)=>1-Math.pow((u-90)/44,4)-Math.pow((w-300)/92,4);/* 菲萊島 */
function rarRv(u,w){return Math.abs(u-90)-(34+46*Math.exp(-Math.pow((w-300)/110,2))+5*Math.sin(w/50))}
function rarH2(u,w){rarQ=0;const r=rarRv(u,w);if(r<0){if(rarIs(u,w)>0)return 0;rarQ=1;return Math.max(-9,Math.round(r*.6)-2)}
  let h=2.5*rarNs(u,w,60);for(const[a,b,x,z]of RARF2){const d=Math.max(Math.abs(u-a)-x,Math.abs(w-b)-z);if(d<16)h*=rarS(0,16,d)}h*=rarS(4,30,r);
  if(u<30&&w<-200){const hz=u<-250?0:20*rarS(-225,-350,w>-225?-225:w)*(1-rarS(14,70,Math.abs(u+80)));h=Math.max(h*(1-rarS(-260,-300,w)),hz);const n=rarNs(u,w,16),f=-398-10*n-(u<-392||u>-268?-26*rarNs(u,1,40):0),c=f-w;if(c>0){const m=100*(1-rarS(-60,30,u))+14*n,cl=Math.min(m,c*4.4,c>20?1e3:88);if(cl>h){h=cl;rarQ=2}}}return Math.round(h)}
const RARF2=[[-330,-320,66,78],[230,-200,40,170],[-250,-30,40,30],[-290,290,80,90]];
const rarR2=(u,w)=>Math.abs(w-20)<=3&&u<470&&u>-470||Math.abs(u+330)<=4&&w>-250&&w<20||Math.abs(u+80)<=2&&w>-385&&w<20||Math.abs(u-230)<=3&&w<20&&w>-38||Math.abs(u+214)<=3&&w>20&&w<300||Math.abs(u-90)<=3&&w>20&&w<222||Math.abs(u-180)<=2&&w<20&&w>-345||Math.abs(w+345)<=3&&u>178&&u<232;
function rarC2(u,w,set){const G=RARG,h=rarH2(u,w),q=rarQ,t=G+h,rd=rarR2(u,w);set(0,BEDROCK);
  if(q===1){for(let y=1;y<t;y++)set(y,STONE);set(t,SAND);for(let y=t+1;y<G-1;y++)set(y,WATER);if(rd){set(G,rarWh(u,1,w));set(G-1,SANDSTONE);if(rarM(u+w,12)<2)for(let y=t;y<G;y++)set(y,SBRICK)}return}
  if(q===2){for(let y=1;y<=t;y++)set(y,y<G?STONE:rarRk(u,y,w));return}
  for(let y=1;y<t-2;y++)set(y,STONE);for(let y=t-2;y<t;y++)set(y,SANDSTONE);if(rd){set(t,hash(u,1,w)<.6?PALE:SANDSTONE);return}
  const f=rarRv(u,w),gr=f>=0&&f<70+30*rarNs(u,w,30)&&w>-300;set(t,f<0?(hash(u,1,w)<.5?SANDSTONE:PALE):gr?GRASS:hash(u,2,w)<.07?SANDSTONE:SAND);if(gr&&hash(u,4,w)<.12)set(t+1,TALLGRASS)}
function rarT2(u,w,put){const q=hash(u,3,w);if(q>.009)return;const f=rarRv(u,w);if(f<3||f>80||w<-290||rarR2(u,w)||rarR2(u+3,w)||rarR2(u-3,w)||rarR2(u,w+3)||rarR2(u,w-3)||Math.abs(u-230)<44&&w<-28||Math.max(Math.abs(u+250)-40,Math.abs(w+30)-30)<0)return;rarPm(put,u,RARG+rarH2(u,w),w,5+(hash(u,8,w)*5|0))}
const rarF2=(u,w)=>{const h=rarH2(u,w);if(rarQ===1)return[-2,WATER,SAND];const f=rarRv(u,w);return[h,rarQ===2?SANDSTONE:f>0&&f<85&&w>-300?GRASS:SAND,SANDSTONE]};
/* ---------- 蘇丹卡布斯大清真寺 ---------- 禮拜殿 74.4 見方、圓頂 50、主宣禮塔 90、四角宣禮塔 45.5 */
RARA.mosq=p=>{// 原點 (-330,-300) 是圓頂正下方
  const mn=(X,Z,H,r)=>{for(let y=0;y<=H;y++){const f=y/H,q=f<.45?r:f<.75?r-1:f<.9?r-1.6:Math.max(.4,(1-f)*10*(r-1.6)),b=Math.abs(f-.45)<.02||Math.abs(f-.75)<.015;if(f<.3){const k=Math.round(r);for(let a=-k;a<=k;a++)for(let c=-k;c<=k;c++)p(X+a,y,Z+c,y%9>2&&y%9<7&&(!a||!c)?SANDSTONE:rarWh(a,y,c))}else p.disc(X,y,Z,b?q+1.4:q,f>.9?(f>.97?GOLDL:PALE):y%6===0?SANDSTONE:PALE)}};
  for(let x=-62;x<=62;x++)for(let z=-52;z<=100;z++){p(x,0,z,rarM(x,8)===0||rarM(z,8)===0?SANDSTONE:PALE);p(x,1,z,AIR)}
  for(let x=-37;x<=37;x++)for(let z=-37;z<=37;z++){const e=Math.max(Math.abs(x),Math.abs(z)),t=Math.abs(x)===e?z:x,D=Math.hypot(x,z);if(e<36)p(x,0,z,rarM(x,12)<2||rarM(z,12)<2?BXCO+4:(x+z)%5===0?GOLDL:BXCO+7);
    for(let y=1;y<=20;y++)p(x,y,z,e>=36?(rarAr(rarM(t+5,10)-5,y,1.5,e===37?7:7)&&Math.abs(t)<33?(rarM(t+5,10)===5&&Math.abs(t)<6&&z>0?AIR:Math.abs(t)<2&&z>0?AIR:GLASS):rarWh(x,y,z)):y===20?(D<13?AIR:BXWD+9):(Math.abs(Math.abs(x)-15)<=1&&Math.abs(Math.abs(z)-15)<=1)?PALE:AIR);if(e<36&&D>13)p(x,21,z,PALE);if(e>=36){p(x,21,z,PALE);if(rarM(t,2)===0)p(x,22,z,PALE)}}
  for(let y=20;y<=30;y++)for(let a=-14;a<=14;a++)for(let c=-14;c<=14;c++){const d=Math.hypot(a,c);if(d<=14&&d>12)p(a,y,c,y>22&&y<28&&rarM(Math.round(Math.atan2(c,a)*7),3)===0?GLASS:rarWh(a,y,c))}
  for(let y=0;y<=19;y++){const r=13.6*Math.pow(Math.max(0,1-Math.pow(y/19.5,2.2)),.6);for(let a=-14;a<=14;a++)for(let c=-14;c<=14;c++){const d=Math.hypot(a,c);if(d<=r&&(d>r-2.1||y>17))p(a,31+y,c,(a+c+y)%3===0?PALE:GOLDL)}}p.box(0,50,0,0,53,0,GOLDL);
  // 水晶吊燈、朝向牆（壁龕）
  p.box(0,17,0,0,40,0,CHAIN);for(let y=0;y<4;y++)for(let a=-4;a<=4;a++)for(let c=-4;c<=4;c++)if(Math.abs(Math.hypot(a,c)-(1.2+y))<.6)p(a,13+y,c,(a+c)&1?LANTERN:GLASS);for(let x=-4;x<=4;x++)for(let y=1;y<=11;y++)if(rarAr(x,y,4,7))p(x,y,-36,rarAr(x,y,2,5)?GOLDL:BXCO+9);for(const x of[-25,0,25])for(const z of[-25,25])p(x,19,z,LANTERN);
  // 前庭的拱廊和主宣禮塔
  for(const s of[-1,1])for(let z=38;z<=84;z++)for(let d=0;d<=6;d++){const x=s*(42+d);for(let y=1;y<=9;y++)p(x,y,z,y>=8?PALE:d===0||d===6?(rarAr(rarM(z-38,6)-3,y,2,4)?AIR:rarWh(x,y,z)):AIR)}
  for(let x=-48;x<=48;x++)for(let d=0;d<=5;d++)for(let y=1;y<=10;y++)p(x,y,84+d,y>=9?PALE:Math.abs(x)<5&&rarAr(x,y,4,4)?AIR:d===0||d===5?(rarAr(rarM(x+3,6)-3,y,2,4)?AIR:rarWh(x,y,84+d)):AIR);
  mn(0,-46,90,4);for(const s of[-1,1])for(const q of[-46,94])mn(s*56,q,45,3);p.disc(0,0,62,5,SANDSTONE);p.disc(0,0,62,4,WATER);
  p.chest(20,1,0,4,2);p.chest(-45,1,60,5,1);p.chest(30,1,-30,5,1)};
/* ---------- 尼茲瓦堡 ---------- 圓形巨塔直徑約 36、高約 30 */
RARA.nizw=p=>{// 原點 (-300,290) 是圓塔中心，城堡在東邊
  for(let x=-19;x<=64;x++)for(let z=-26;z<=26;z++){p(x,0,z,hash(x,1,z)<.5?SANDSTONE:SANDSTONE);p(x,1,z,AIR)}
  for(let x=-19;x<=19;x++)for(let z=-19;z<=19;z++){const d=Math.hypot(x,z);if(d>18.4)continue;const a=(Math.atan2(z,x)+6.283)%6.283,s=d>=8&&d<12.6&&a<3.3?Math.min(22,Math.floor(a/.145)+1):0;
    for(let y=0;y<=31;y++){let b=AIR;if(d>12.6)b=y>30?(rarM(Math.round(a*d),4)<2?rarMu(x,y,z):AIR):y>22&&d<14.5?AIR:rarM(Math.round(a*18),14)===0&&y%8===5?AIR:rarMu(x,y,z);else if(y===0)b=SANDSTONE;else if(s&&y<=s)b=y===s?SANDSTONE:rarMu(x,y,z);else if(y===22)b=s&&s<22&&s>16?AIR:s&&s<=16?AIR:PALE;if(d<8&&d>7&&y<22&&y)b=rarMu(x,y,z);p(x,y,z,b)}}
  // 塔門（東側）和塔頂的砲
  for(let x=5;x<=20;x++)for(let z=-7;z<=-4;z++)for(let y=1;y<=4;y++)if(Math.hypot(x,z)>8)p(x,y,z,AIR);for(let k=0;k<6;k++){const t=k*1.047+.5,x=Math.round(Math.cos(t)*10),z=Math.round(Math.sin(t)*10);if(t>3.5||t<0)p.box(x,23,z,x,23,z,IRONBLK)}p.box(0,23,0,0,33,0,LOG);for(let x=1;x<=6;x++)for(let y=30;y<=33;y++)p(x,y,0,y===33?BXCO:y===30?BXCO+7:BXCO+4);p.box(1,30,0,1,33,0,BXCO+4);
  // 城堡：四面兩層樓圍著院子
  for(let x=22;x<=62;x++)for(let z=-24;z<=24;z++){const q=Math.min(x-22,62-x,24-Math.abs(z)),t=Math.min(x-22,62-x)<24-Math.abs(z)?z:x;if(q>9)continue;for(let y=1;y<=11;y++)p(x,y,z,q===0?(y===8&&rarM(t,5)===2?AIR:rarMu(x,y,z)):q===9?(y<5&&rarM(t,6)!==0?AIR:y>6&&y<9&&rarM(t,6)===3?AIR:rarMu(x,y,z)):y===6?BXWD+9:y===10?SANDSTONE:y===11?AIR:rarM(t,12)===0&&y!==3&&!(q>2&&q<6)?rarMu(x,y,z):AIR);if(q===0&&rarM(t,3)<2)p(x,12,z,rarMu(x,1,z));if(q===4&&rarM(t,12)===6)p(x,5,z,LANTERN)}
  for(let x=17;x<=32;x++)for(let z=-7;z<=-4;z++)for(let y=1;y<=4;y++)p(x,y,z,AIR);for(let z=14;z<=25;z++)for(let x=40;x<=44;x++)for(let y=1;y<=5;y++)if(rarAr(x-42,y,2,3))p(x,y,z,AIR);for(let x=39;x<=45;x++)for(let y=1;y<=8;y++)if(!rarAr(x-42,y,2,3))p(x,y,25,rarWh(x,y,1));
  p.disc(42,1,0,2,SANDSTONE,1);p(42,1,0,WATER);for(const[x,z]of[[36,8],[48,-8]])rarPm((a,y,b,v)=>p(a,y,b,v),x,0,z,6);
  p.chest(0,23,-9,4,2);p.chest(42,1,-20,5,1);p.chest(-4,1,0,5,1);for(let y=1;y<=3;y++)p(-7,y,0,AIR);for(let y=1;y<=3;y++)for(let x=-8;x<=-7;x++)p(x,y,-1,AIR)};
/* ---------- 瓦迪巴尼哈立德 ---------- 峽谷裡的藍綠水潭 */
RARA.wadi=p=>{// 原點 (330,-300)，y=0 是谷底
  const c=x=>Math.round(rarWc(330+x)+300);
  for(let x=-120;x<=130;x++)if(rarWp(330+x)&&hash(x,1,9)<.1){const z=c(x)+(hash(x,2,2)<.5?-9:9);p.disc(x,0,z,2,PALE);p(x,1,z,PALE)}
  for(const x of[-92,2,88]){const z=c(x);for(let i=-11;i<=11;i++)for(let a=-1;a<=1;a++){p(x+a,1,z+i,BXWD+9);for(let y=2;y<5;y++)p(x+a,y,z+i,AIR);if(a&&Math.abs(i)%3===0)p(x+a,2,z+i,FENCE)}}
  // 餐館的棕櫚棚和跳水的岩石
  {const x=-60,z=c(-60)+11;for(let a=0;a<=8;a++)for(let b=0;b<=4;b++){p(x+a,0,z+b,PALE);for(let y=1;y<=3;y++)p(x+a,y,z+b,(a===0||a===8)&&(b===0||b===4)?LOG:AIR);p(x+a,4,z+b,HAYR)}p(x+3,1,z+3,BXWD+9);p(x+5,1,z+3,BXWD+9);p(x+4,3,z+2,LANTERN);p.chest(x+7,1,z+3,5,1)}
  // 岩洞：爬進谷壁
  {const x=60,z=c(60)-10;for(let i=0;i<=22;i++)for(let a=-3;a<=3;a++)for(let y=0;y<=5;y++){const d=Math.hypot(a*1.1,y-1);if(y===0)p(x+a,0,z-i,PALE);else if(d<3.4+Math.sin(i)*.4)p(x+a,y,z-i,AIR)}for(let a=-6;a<=6;a++)for(let b=-6;b<=6;b++)for(let y=0;y<=6;y++)if(Math.hypot(a,b,y)<6.5)p(x+a,y,z-26+b,y?AIR:Math.hypot(a,b)<3?WATER:PALE);p(x+3,5,z-26,LANTERN);p(x-5,1,z-26,LANTERN);p.chest(x+4,1,z-28,5,2)}};
/* ---------- 希巴姆 ---------- 泥磚高樓，五到八層、約 30 高；只做城的一角 */
RARA.shib=p=>{// 原點 (300,300)，城門在北邊接路
  const X=78,Z=58;for(let x=-X-3;x<=X+3;x++)for(let z=-Z-3;z<=Z+3;z++){p(x,0,z,hash(x,1,z)<.6?SANDSTONE:SAND);p(x,1,z,AIR);const q=Math.min(X-Math.abs(x),Z-Math.abs(z));if(q===0||q===1)for(let y=1;y<=8;y++)p(x,y,z,z<0&&Math.abs(x)<=2&&y<6?AIR:y===8&&(q||(x+z)&1)?AIR:rarMu(x,y,z))}
  for(const s of[-1,1])for(let a=0;a<=5;a++)for(let b=0;b<=5;b++)for(let y=1;y<=13;y++)p(s*(3+a),y,-Z-2+b,y>11?((a+b)&1&&y<13?PALE:y===12?PALE:AIR):rarMu(a,y,b));
  for(let i=-4;i<=4;i++)for(let k=-3;k<=3;k++){if(!i&&k<0||Math.abs(i)<=1&&k===0)continue;const cx=i*16+(k%2?1:0),cz=k*15,hw=5+(hash(i,1,k)*2|0),hd=5+(hash(i,2,k)*2|0),n=5+(hash(i,3,k)*4|0),H=n*4,lift=i===2&&k===-1,op=lift||hash(i,4,k)<.3;
    for(let y=1;y<=H+1;y++){const t=y>H*.66?1:0,w=hw-t,d=hd-t;for(let a=-hw;a<=hw;a++)for(let b=-hd;b<=hd;b++){if(Math.abs(a)>w||Math.abs(b)>d)continue;const e=Math.abs(a)===w||Math.abs(b)===d;if(y>H&&!e)continue;const s=Math.abs(a)===w?b:a;p(cx+a,y,cz+b,e?(y>H?((a+b)&1?PALE:AIR):y>H-3?PALE:y%4===3&&rarM(s,3)===0&&Math.abs(s)<w?(op&&hash(a,y,b)<.4?GLASS:BXWD+9):y%4===2&&rarM(s,3)===0&&y>4&&Math.abs(s)<w?BXCO:rarMu(cx+a,y,cz+b)):y%4===0?(y===H?PALE:BXWD+9):AIR)}}
    const dz=k<=0?1:-1;for(let a=0;a<=1;a++)for(let y=1;y<=3;y++)p(cx+a,y,cz+dz*hd,op?AIR:BXWD+9);p(cx-1,4,cz+dz*(hd+1),BXCO);p(cx+2,2,cz+dz*(hd+1),LANTERN);if(lift){p.box(cx-2,1,cz,cx-2,H,cz,GLIFT);p(cx-2,H+1,cz,AIR);p.chest(cx+2,H+1,cz+1,4,2)}}
  p.disc(0,1,0,3,SANDSTONE,1);p(0,1,0,WATER);rarPm((a,y,b,v)=>p(a,y,b,v),12,0,0,7);rarPm((a,y,b,v)=>p(a,y,b,v),-12,0,1,8);p.chest(8,1,4,5,1)};
/* ---------- 赫格拉的法里德墓 ---------- 一整塊砂岩刻出來的孤墓，高約 22 */
RARA.hegr=p=>{// 原點 (0,-410)，墓面朝南
  const K=(X,Z,rx,rz,H,s)=>{for(let y=0;y<=H;y++){const f=y/H,k=f<.12?1.12:f>.62?Math.sqrt(Math.max(0,1-Math.pow((f-.62)/.4,2)))*.98+.02:1;for(let a=-rx-3;a<=rx+3;a++)for(let b=-rz-3;b<=rz+3;b++){const d=Math.pow(Math.pow(Math.abs(a)/rx,3)+Math.pow(Math.abs(b)/rz,3),.333)+(rarNs(a+X*3+40,b+y*.7+s,5)-.5)*.2;if(d<=k)p(X+a,y,Z+b,rarRk(X+a,y,Z+b))}}};
  K(0,0,12,10,26,3);K(-28,-14,11,9,18,9);K(27,-18,13,10,21,14);K(38,8,7,6,11,22);
  // 墓面：四根壁柱、兩道橫簷、頂上兩座五階梯形
  for(let x=-8;x<=8;x++)for(let y=0;y<=22;y++){for(let z=8;z<=14;z++)p(x,y,z,AIR);const X=Math.abs(x);for(let z=5;z<=7;z++)p(x,y,z,SANDSTONE);if(X===8||X===3)if(y<13)p(x,y,8,y>10?PALE:SANDSTONE);if(y===13||y===14||y===17)p(x,y,8,PALE);if(y===17)p(x,y,9,PALE);if(y>17){const q=X<1?9:8-X;if(y-17<=Math.max(0,Math.abs(X-0)-3)*1)p(x,y,8,SANDSTONE);else if(q<9)for(let z=5;z<=7;z++)p(x,y,z,SANDSTONE)}}
  for(let x=-9;x<=9;x++)for(let z=8;z<=15;z++)p(x,0,z,SAND);for(let x=-2;x<=2;x++)for(let y=1;y<=7;y++)p(x,y,8,Math.abs(x)===2&&y<6||y===6?PALE:y===7?(Math.abs(x)<2?PALE:AIR):AIR);p(0,8,8,PALE);
  for(let z=0;z<=8;z++)for(let x=-1;x<=1;x++)for(let y=1;y<=4;y++)p(x,y,z,AIR);for(let x=-5;x<=5;x++)for(let z=-5;z<=2;z++)for(let y=0;y<=5;y++)p(x,y,z,y?AIR:SANDSTONE);for(const x of[-5,5])p.box(x,1,-3,x,1,0,SANDSTONE);p(0,5,-2,LANTERN);p.chest(3,1,-4,4,2);
  for(const[X,Z]of[[-28,-5],[27,-8]]){for(let x=-5;x<=5;x++)for(let y=0;y<=12;y++){for(let z=0;z<=6;z++)p(X+x,y,Z+z,y||z<1?AIR:SAND);p(X+x,y,Z-1,Math.abs(x)===5?PALE:SANDSTONE);if(y===9||y===12)p(X+x,y,Z,PALE)}for(let z=-5;z<=0;z++)for(let x=-1;x<=1;x++)for(let y=1;y<=3;y++)p(X+x,y,Z+z,AIR)}
  p.chest(-28,1,-9,5,1)};
/* 刻滿圖像的石牆 */
const rarHi=(x,y,z)=>{const h=hash(x,y,z);return y%5===3&&h<.35?[BXCO+4,BXCO+9,BXCO+6][h*8.5|0]:h<.75?SANDSTONE:CSAND};
/* 塔門：寬 2W+1、高 H、厚 2D+1，往上收；中間留門 */
function rarPy(p,Z,W,H,D,dw,dh){for(let y=0;y<=H;y++){const t=Math.round(y*.09);for(let x=-W+t;x<=W-t;x++)for(let z=-D+(t>>1);z<=D-(t>>1);z++){const m=Math.abs(x)<=dw+3,h=m?dh+4:H;if(y>h)continue;p(x,y,Z+z,Math.abs(x)<=dw&&y&&y<=dh?AIR:y===H||m&&y===h?PALE:rarHi(x,y,z))}}}
/* 紙莎草柱 */
const rarCo=(p,x,z,y0,H,r)=>{for(let y=0;y<H;y++)p.disc(x,y0+y,z,y===0?r+.6:y>=H-2?r+.7+(y===H-1?.5:0):r,y%5===2?[BXCO+4,BXCO+9,BXCO+6][(x+y&3)%3]:y>=H-2?PALE:SANDSTONE)};
/* 坐著的國王：朝 +x（d=0）或 -z（d=1），高約 14.5s */
function rarKg(p,X,Z,s,d,B){const b=(x0,y0,z0,x1,y1,z1)=>{for(let x=Math.round(x0*s);x<=Math.round(x1*s);x++)for(let y=Math.round(y0*s);y<=Math.round(y1*s);y++)for(let z=Math.round(z0*s);z<=Math.round(z1*s);z++)d?p(X+z,y,Z-x,B(x,y,z)):p(X+x,y,Z+z,B(x,y,z))};b(-4,0,-3,6,1.4,3);b(-3.6,1.5,-2.4,0,5.6,2.4);b(0,5,-2.2,4,6.2,2.2);b(3,1.5,-2,4,5,-.7);b(3,1.5,.7,4,5,2);b(4,1.5,-2,5.4,2,-.7);b(4,1.5,.7,5.4,2,2);b(-3,6,-1.8,-.6,10.4,1.8);b(-2.6,7,-2.6,-1,10,2.6);b(-1,6.3,-2.4,2.4,6.9,-1.6);b(-1,6.3,1.6,2.4,6.9,2.4);b(-2.6,10.5,-1.8,-.8,13,1.8);b(-1,10.8,-1,-.2,12.8,1);b(-2.4,13,-1.2,-1,14.4,1.2)}
/* ---------- 哈特謝普蘇特神殿 ---------- 三層柱廊平台，靠著百公尺高的懸崖 */
RARB.hats=p=>{// 原點 (-330,-320)，懸崖在北邊（-z）
  const cl=(z,y,H,x0,x1)=>{for(let x=x0;x<=x1;x++){for(let a=0;a<=7;a++){p(x,y,z-a,PALE);for(let b=1;b<=H;b++)p(x,y+b,z-a,a===7?rarHi(x,b,z):b===H?PALE:(a===0||a===4)&&rarM(x,4)===0?SANDSTONE:AIR);}}};
  for(let x=-50;x<=50;x++){for(let z=-76;z<=0;z++){const y=z<-38?16:8;for(let b=1;b<=y;b++)p(x,b,z,b===y?(hash(x,1,z)<.7?PALE:SANDSTONE):rarSd(x,b,z));for(let b=y+1;b<=y+(z<-66?9:5);b++)p(x,b,z,AIR)}for(let z=1;z<=70;z++){p(x,0,z,hash(x,1,z)<.4?PALE:SANDSTONE);p(x,1,z,AIR)}}
  for(const s of[-1,1]){cl(0,0,7,s>0?7:-50,s>0?50:-7);cl(-38,8,7,s>0?7:-50,s>0?50:-7)}for(let x=-50;x<=50;x++){p(x,8,0,PALE);p(x,16,-38,PALE);if(Math.abs(x)>5){p(x,9,0,PALE);p(x,17,-38,PALE)}}
  // 坡道：每格升 1/2
  for(const[z0,y0]of[[16,0],[-22,8]])for(let i=0;i<=16;i++)for(let x=-5;x<=5;x++){const y=y0+Math.ceil(i/2);for(let b=y0;b<=y;b++)p(x,b,z0-i,b===y?PALE:SANDSTONE);for(let b=y+1;b<=y+5;b++)p(x,b,z0-i,AIR);if(Math.abs(x)===5)p(x,y+1,z0-i,PALE)}
  // 第三層：奧塞里斯像柱廊、庭院、鑿進山裡的聖所
  for(let x=-44;x<=44;x++)for(let z=-52;z<=-46;z++)if(Math.abs(x)>3)for(let b=17;b<=24;b++)p(x,b,z,b===24?PALE:z===-46?(rarM(x,5)===0?(b>22?BXCO+4:PALE):AIR):z===-52?rarHi(x,b,z):AIR);p.box(-3,23,-52,3,24,-46,PALE);
  for(let x=-22;x<=22;x+=4)for(const z of[-58,-64])if(Math.abs(x)>3)rarCo(p,x,z,17,6,.9);for(let z=-96;z<=-72;z++)for(let x=-5;x<=5;x++)for(let b=16;b<=24;b++){const e=Math.abs(x)===5||b>=23||z===-96;p(x,b,z,b===16?PALE:e?(b===23?BXCO+9:rarHi(x,b,z)):z===-72&&!(Math.abs(x)<2&&b<21)?rarHi(x,b,z):AIR)}for(const z of[-78,-88]){p(-4,17,z,CANDLE+2);p(4,17,z,CANDLE+2)}p.box(-1,17,-95,1,20,-95,GOLDL);
  for(let z=30;z<=62;z+=8)for(const s of[-1,1]){p.box(s*9-1,1,z-2,s*9+1,2,z+2,SANDSTONE);p.box(s*9-1,3,z+1,s*9+1,4,z+2,PALE)}
  p.chest(3,17,-92,4,2);p.chest(-30,9,-41,5,1);p.chest(30,1,-3,5,1)};
/* ---------- 帝王谷的墓 ---------- 往下斜的彩繪走道，通到星空天花板的墓室 */
RARB.tomb=p=>{// 原點 (-80,-385)，往北（-z）進山
  const F=z=>z>-12?0:Math.max(-13,-Math.floor((-12-z)/3));
  for(let x=-7;x<=7;x++)for(let z=-9;z<=4;z++){p(x,0,z,hash(x,1,z)<.5?SANDSTONE:PALE);for(let y=1;y<=7;y++)p(x,y,z,AIR)}for(let x=-7;x<=7;x++)for(let y=1;y<=8;y++)for(let z=-12;z<=-10;z++)p(x,y,z,Math.abs(x)<=2&&y<=5?AIR:rarSd(x,y,z));p.box(-3,6,-9,3,6,-9,PALE);
  const paint=(x,y,z)=>{const h=hash(x>>1,y,z);return y%7===1?BXCO+9:h<.55?PALE:h<.7?BXCO+6:h<.82?BXCO+4:h<.92?BXCO+8:BXCO+12};
  for(let z=-52;z<=-10;z++)for(let x=-3;x<=3;x++){const f=F(z);for(let y=-1;y<=6;y++)p(x,f+y,z,y<=0?PALE:y>=5?((x+z)%3?BXCO+9:BXCO+6):Math.abs(x)===3?paint(x,y+1,z):AIR);if(rarM(z,9)===0)p(0,f+5,z,LANTERN)}
  // 前室和墓室
  for(const[z0,z1,X,h]of[[-66,-53,8,6],[-92,-67,12,9]])for(let z=z0;z<=z1;z++)for(let x=-X;x<=X;x++){const e=Math.abs(x)===X||z===z0||z===z1;for(let y=-14;y<=-13+h;y++)p(x,y,z,y===-14||y===-13?PALE:y===-13+h?(hash(x,1,z)<.16?BXCO+6:BXCO+9):e&&!(Math.abs(x)<=1&&y<-9&&z>-80)?paint(x>>0,y+16,z+x):AIR)}
  for(const x of[-7,7])for(const z of[-73,-80,-87])for(let y=-12;y<=-5;y++)for(let a=0;a<=1;a++)for(let b=0;b<=1;b++)p(x+a,y,z+b,paint(y,x+16,z));
  p.box(-2,-12,-86,2,-11,-79,BXCO+12);p.box(-1,-10,-85,1,-10,-80,GOLDL);p(0,-9,-84,GOLDL);p(-1,-10,-84,BXCO+9);p(1,-10,-84,BXCO+9);for(const x of[-4,4]){p(x,-12,-78,CANDLE+2);p(x,-12,-88,CANDLE+2)}p(0,-5,-74,LANTERN);p(0,-5,-88,LANTERN);p(0,-8,-59,LANTERN);
  p.chest(9,-12,-90,4,3);p.chest(-6,-12,-57,5,1)};
/* ---------- 路克索神殿 ---------- 塔門寬 65、高 24，方尖碑 25（另一根在巴黎協和廣場） */
RARB.luxr=p=>{// 原點 (230,-200)，正面朝北
  for(let x=-34;x<=34;x++)for(let z=-150;z<=104;z++){p(x,0,z,Math.abs(x)<4||z>-92?(hash(x,1,z)<.55?PALE:SANDSTONE):SAND);p(x,1,z,AIR)}
  rarPy(p,-90,32,24,5,3,14);for(const x of[-20,-10,10,20]){p.box(x,1,-97,x,28,-97,LOG);for(let a=0;a<5;a++)p.box(x+1,25,-97,x+4,28,-97,a%2?BXCO+4:BXCO+9)}
  for(let y=0;y<=25;y++){const r=y<2?2:y>23?0:1;for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)p(-13+a,y,-106+b,y>23?GOLDL:y%4===2&&hash(a,y,b)<.4?CSAND:TERRA)}p.box(12,0,-107,14,1,-105,SBRICK);
  for(const s of[-1,1])rarKg(p,s*7,-101,1,1,rarSd);
  for(let z=-148;z<=-116;z+=6)for(const s of[-1,1]){p.box(s*7-1,1,z-2,s*7+1,1,z+2,PALE);p.box(s*7-(s>0?1:0),2,z-1,s*7+(s<0?1:0),2,z+2,SANDSTONE);p.box(s*7,3,z-1,s*7,4,z-1,SANDSTONE)}
  // 拉美西斯二世的庭院
  for(const s of[-1,1])for(let z=-84;z<=-32;z++){for(let y=1;y<=12;y++)p(s*28,y,z,rarHi(s,y,z));for(let d=20;d<=28;d++)p(s*d,13,z,PALE);if(rarM(z+84,6)===2)for(const d of[21,25])rarCo(p,s*d,z,1,12,1.2)}
  // 大柱廊：七對 19 高的柱子
  for(let k=0;k<7;k++)for(const s of[-1,1])rarCo(p,s*6,-25+k*8,1,19,1.8);for(const s of[-1,1]){for(let z=-28;z<=27;z++){p.box(s*7,20,z,s*5,21,z,PALE);for(let y=1;y<=7;y++)p(s*14,y,z,rarHi(s,y,z))}}for(const s of[-1,1])for(let d=8;d<=28;d++)for(let y=1;y<=8;y++)if(d>13)p(s*d,y,-31,rarHi(d,y,s));
  // 太陽庭院和聖所
  for(const s of[-1,1])for(let z=30;z<=72;z++){for(let y=1;y<=10;y++)p(s*27,y,z,rarHi(s,y,z));for(let d=17;d<=27;d++)p(s*d,12,z,PALE);if(rarM(z,5)===2)for(const d of[18,23])rarCo(p,s*d,z,1,11,1)}for(let x=-14;x<=14;x+=5)for(const z of[60,65,70])if(Math.abs(x)>2)rarCo(p,x,z,1,11,1);
  for(let z=74;z<=100;z++)for(let x=-14;x<=14;x++){const e=Math.abs(x)===14||z===74||z===100||z===86;for(let y=1;y<=10;y++)p(x,y,z,y===10?PALE:e?(z<100&&Math.abs(x)<2&&y<6?AIR:rarHi(x,y,z)):AIR)}p(0,9,80,LANTERN);p(0,9,93,LANTERN);p.box(-2,1,96,2,2,98,PALE);p(0,3,97,GOLDL);
  p.chest(8,1,96,4,2);p.chest(-23,1,-60,5,1);p.chest(20,1,50,5,1)};
/* ---------- 菲萊神殿 ---------- 尼羅河小島上，塔門寬 45、高 18 */
RARB.phil=p=>{// 原點 (90,300)，從北邊的橋上島；神殿正面朝北
  for(let x=-36;x<=36;x++)for(let z=-78;z<=80;z++)if(rarIs(90+x,300+z)>.05){p(x,0,z,hash(x,1,z)<.5?PALE:SANDSTONE);p(x,1,z,AIR)}
  for(let z=-66;z<=-14;z++)for(const s of[-1,1]){if(rarM(z,4)===0)rarCo(p,s*13,z,1,7,.9);for(let y=1;y<=8;y++)p(s*18,y,z,rarHi(s,y,z));p.box(s*12,8,z,s*18,8,z,PALE);p.box(s*12,9,z,s*18,9,z,PALE)}
  rarPy(p,-6,22,18,3,2,8);rarPy(p,26,16,13,2,2,7);for(const s of[-1,1])for(let z=-2;z<=23;z++){for(let y=1;y<=8;y++)p(s*16,y,z,rarHi(s,y,z));p.box(s*10,8,z,s*16,8,z,PALE);if(rarM(z,4)===2)rarCo(p,s*10,z,1,7,.9)}
  for(let z=29;z<=58;z++)for(let x=-11;x<=11;x++){const e=Math.abs(x)===11||z===58||z===42;for(let y=1;y<=10;y++)p(x,y,z,y===10?PALE:e?(z<58&&Math.abs(x)<2&&y<6?AIR:rarHi(x,y,z)):AIR);if(z<40&&rarM(z,4)===2&&Math.abs(x)===6)rarCo(p,x,z,1,9,1)}p(0,9,50,LANTERN);p(0,9,35,LANTERN);p.box(-1,1,55,1,2,56,PALE);
  // 圖拉真亭：約 15×20，十四根柱子
  for(let x=22;x<=34;x++)for(let z=4;z<=22;z++){const e=x===22||x===34||z===4||z===22;p(x,0,z,PALE);if(e){const c=(x-22)%4===0&&(z===4||z===22)||(z-4)%6===0&&(x===22||x===34);for(let y=1;y<=13;y++)p(x,y,z,y>11?PALE:c?SANDSTONE:y<4&&!(x===28)&&!(x===22&&Math.abs(z-13)<2)?rarHi(x,y,z):AIR)}}
  p.chest(5,1,54,4,2);p.chest(28,1,12,5,1)};
/* ---------- 門農巨像 ---------- 約 18 高，兩尊阿蒙霍特普三世坐像朝東 */
RARB.memn=p=>{// 原點 (-250,-30)
  const B=(x,y,z)=>{const h=hash(x,y,z);return h<.12?PALE:h<.7?SANDSTONE:SANDSTONE};for(let x=-20;x<=24;x++)for(let z=-22;z<=22;z++)p(x,1,z,AIR);for(const s of[-1,1])rarKg(p,0,s*10,1.25,0,B);for(let i=0;i<30;i++){const x=-30+(hash(i,1,1)*18|0),z=-20+(hash(i,2,2)*40|0);p(x,1,z,B(x,1,z))}p.chest(-9,1,10,5,1);p.chest(10,1,0,5,1)};
/* ---------- 薩卡拉階梯金字塔 ---------- 121×109、六階、高 62.5；圍牆 10.5 */
RARB.djos=p=>{// 原點 (-290,290)
  const n=6;for(let k=0;k<n;k++){const y0=[0,11,22,33,43,53][k],y1=[11,22,33,43,53,62][k],a=60-k*9,b=54-k*9;for(let y=y0;y<=y1;y++){const t=Math.floor((y-y0)*.22),X=a-t,Z=b-t;for(let x=-X;x<=X;x++)for(let z=-Z;z<=Z;z++){const q=Math.min(X-Math.abs(x),Z-Math.abs(z));if(q<2||y===y1)p(x,y,z,y===y1?(hash(x,1,z)<.6?SANDSTONE:SANDSTONE):hash(x,y,z)<.12?PALE:hash(x,y,z)<.7?SANDSTONE:SANDSTONE)}}}
  // 南庭、入口柱廊和圍牆的一段（東南角）
  for(let x=-60;x<=76;x++)for(let z=55;z<=88;z++){p(x,0,z,hash(x,1,z)<.8?SAND:SANDSTONE);p(x,1,z,AIR)}
  for(let x=-60;x<=76;x++)for(let d=0;d<=2;d++)for(let y=1;y<=10;y++)p(x,y,86+d,rarM(x,8)<2&&d===2?AIR:y===10?PALE:rarWh(x,y,d));for(let z=20;z<=88;z++)for(let d=0;d<=2;d++)for(let y=1;y<=10;y++)p(74+d,y,z,z>=74&&z<=77&&y<6?AIR:rarM(z,8)<2&&d===2?AIR:y===10?PALE:rarWh(d,y,z));
  for(let x=32;x<=73;x++)for(let z=70;z<=81;z++){const e=z===70||z===81;for(let y=1;y<=8;y++)p(x,y,z,y===8?PALE:e?rarWh(x,y,z):(rarM(x,4)===0&&(z<=73||z>=78)&&(z!==74)&&(z!==77))?SANDSTONE:AIR)}
  // 沿著每一階往上爬的石階（現場不能爬）
  {let y=0,k=0;for(;k<6;k++){const a=[0,11,22,33,43,53,62],Z=54-k*9,H=a[k+1]-a[k],s=k%2?-1:1;for(let i=0;i<=H;i++)for(let d=1;d<=3;d++){const x=s*(i-(H>>1)),z=Z+d-1,h=a[k]+i;for(let q=a[k]+1;q<=h;q++)p(x,q,z,q===h?PALE:SANDSTONE);for(let q=h+1;q<=h+4;q++)p(x,q,z,AIR)}for(let q=1;q<=4;q++)for(let z=Z-9;z<=Z;z++){const x=s*(H-(H>>1));p(x,a[k+1],z,PALE);p(x,a[k+1]+q,z,AIR)}}}
  p.chest(0,63,-2,4,2);p.chest(70,1,79,5,1);p.chest(-40,1,70,5,1)};
const RARM1=[
 {k:'mosq',n:'蘇丹卡布斯大清真寺',h:'主宣禮塔高 90 公尺；進禮拜殿抬頭看圓頂下的水晶燈',u:-330,w:-300,g:RARG,r:62,br:122,lod:2,a:[0,96]},
 {k:'nizw',n:'尼茲瓦堡',h:'圓塔裡的石階沿著牆轉上塔頂平台',u:-300,w:290,g:RARG,r:40,br:70,lod:2,a:[42,30]},
 {k:'wadi',n:'瓦迪巴尼哈立德',h:'沿著峽谷走過三座木橋，岩壁上藏著一個水洞',u:330,w:-300,g:RARG,r:60,br:134,lod:2,a:[6,-9]},
 {k:'shib',n:'希巴姆泥磚高樓',h:'沙漠裡的老摩天樓；有一棟裡面有光柱可以上屋頂',u:300,w:300,g:RARG,r:80,br:100,lod:2,a:[0,-66]},
 {k:'hegr',n:'赫格拉的法里德墓',h:'一整塊岩石刻出來的墓，門後是空的墓室',u:0,w:-410,g:RARG,r:30,br:54,lod:2,a:[0,20]}];
const RARM2=[
 {k:'hats',n:'哈特謝普蘇特神殿',h:'兩道長坡道往上，最裡面的聖所鑿進懸崖',u:-330,w:-320,g:RARG,r:56,br:108,lod:2,a:[0,40]},
 {k:'tomb',n:'帝王谷的墓',h:'彩繪走道一路往下，墓室的天花板畫滿星星',u:-80,w:-385,g:RARG+20,r:14,br:94,lod:1,a:[0,0]},
 {k:'luxr',n:'路克索神殿',h:'方尖碑少了一根：另外一根在巴黎',u:230,w:-200,g:RARG,r:44,br:154,lod:2,a:[0,-120]},
 {k:'phil',n:'菲萊神殿',h:'在尼羅河的小島上，從北邊的橋走過去',u:90,w:300,g:RARG,r:44,br:90,lod:2,a:[0,-72]},
 {k:'memn',n:'門農巨像',h:'兩尊十八公尺高的坐像，在路邊坐了三千多年',u:-250,w:-30,g:RARG,r:26,br:36,lod:2,a:[16,0]},
 {k:'djos',n:'階梯金字塔',h:'世界上最早的金字塔；南面有石階一階一階往上',u:-290,w:290,g:RARG,r:64,br:122,lod:2,a:[20,66]}];
/* 駱駝 */
Object.assign(MOBDEF,{rarcam:{name:'單峰駱駝',hp:20,w:.9,h:1.9,speed:1.5,body:0xc49a5c,drops:[],sound:[180,150],use:rarPet,mk:({P2,m,mat,mats,pivot,legs,root})=>{const r=mat(0xa87c42),k=mat(0xb83a2a);mats.push(r,k);boxM(.6,.6,1.4,m,0,1.4,0,root);boxM(.42,.36,.6,r,0,1.86,-.05,root);boxM(.66,.1,.7,k,0,1.72,-.05,root);for(const[x,z]of[[-.2,.5],[.2,.5],[-.2,-.5],[.2,-.5]]){const l=pivot(x,1.1,z);boxM(.16,1.1,.16,m,0,-.55,0,l);legs.push(l)}const h=pivot(0,1.55,.7);P2.head=h;boxM(.24,.9,.26,m,0,.3,.14,h);boxM(.28,.28,.56,m,0,.82,.32,h);boxM(.06,.12,.06,r,-.1,1.02,.12,h);boxM(.06,.12,.06,r,.1,1.02,.12,h)}}});
Object.assign(BCW,{rarcam:'真實比例・沙漠'});TAPFRIEND.add('rarcam');
function rarPet(mb){swing();mobSound(mb,1);glowBurst(mb.p.x,mb.p.y+1.6,mb.p.z,0xffe0a0,6,.6);toast(['駱駝慢慢嚼著嘴裡的草，看著遠方','牠低下頭讓你摸摸脖子','駱駝哼了一聲，好像在說太陽很大'][Math.random()*3|0]);return true}
function rarSpw(T,F){const u=P.p.x-THX,w=P.p.z-T.Z,n={};for(const m of mobs)n[m.type]=(n[m.type]||0)+1;const A=Math.random()*6.283,r=14+Math.random()*28,U=Math.floor(u+Math.cos(A)*r),W=Math.floor(w+Math.sin(A)*r),x=THX+U,z=T.Z+W;if(!loadedAt(x,z))return;const y=chunks.get(K(x>>4,z>>4)).hmap[(x&15)+(z&15)*CS],b=getBlock(x,y-1,z);if(!SOLID[b]||b===LEAVES||getBlock(x,y,z)!==AIR||getBlock(x,y+1,z)!==AIR||Math.abs(y-P.p.y)>12)return;const t=F(U,W,b,y);if(!t||(n[t]||0)>=(t==='rarcam'?4:6))return;const m=spawnMob(t,x+.5,y+.05,z+.5);if(m){m.home=[x+.5,y,z+.5];if(t==='villager'){m.prof=PROFS[Math.random()*PROFS.length|0];m.R.mats[0].color.setHex([0xf4f0e6,0xe8e0cc,0x3a4a6a,0x8a5a3a][Math.random()*4|0])}}}
const rarLoot=()=>[[EMERALD,3,8,.6],[GINGOT,2,6,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2],[DIAMOND,3,6,1,3]];
const rarAt=(M,u,w)=>M.some(m=>Math.hypot(u-m.u,w-m.w)<m.br);
const rarT=thmAdd({k:'oman1',real:1,H:128,n:'真實比例・阿拉伯半島',sn:'阿曼彎刀徽章',d:'1 格就是 1 公尺：馬斯開特的大清真寺、沙漠城堡、峽谷水潭、泥磚高樓和岩石墓',in:'駱駝帶路：先往西北邊那根最高的塔走',R:600,G:RARG,sp:[0,14,.78,0],fr:[4,12],fb:SANDSTONE,pad:4,col:rarC1,trees:rarT1,marks:RARM1.filter(m=>RARA[m.k]),
 zone:(u,w)=>u>130&&w<-130?'瓦迪巴尼哈立德':Math.max(Math.abs(u-300),Math.abs(w-300))<90?'希巴姆':Math.abs(u)<70&&w<-330?'赫格拉':u<-200&&w>170?'尼茲瓦綠洲':u<-220&&w<-170?'馬斯開特':'阿拉伯沙漠',
 loot:rarLoot,spawn(){rarSpw(rarT,(u,w,b,y)=>y>RARG+rarH1(u,w)+2?null:rarAt(RARM1,u,w)?'villager':b===SAND?'rarcam':null)},
 onStamp(n,N){if(n===N){achieve('raroma');if(survival())thmGive(DIAMOND,6);toast('阿拉伯半島走遍了！得到六顆鑽石',true)}},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#f0c890',0,0,120,72);R('#e8b070',0,52,120,20);R('#f8f4ea',28,34,48,20);g.fillStyle='#d8a840';g.beginPath();g.arc(52,34,11,Math.PI,0);g.fill();R('#f8f4ea',50,18,4,6);R('#f8f4ea',84,8,5,46);R('#d8a840',85,4,3,4);R('#f8f4ea',18,24,3,30);for(let i=0;i<6;i++)R('#a87c50',32+i*7,42,3,12);for(let i=0;i<4;i++){R('#b88858',94+i*7,30+(i%2)*6,6,26);R('#fff4e0',94+i*7,30+(i%2)*6,6,3)}}});
const rarU=thmAdd({k:'luxor1',real:1,H:160,n:'真實比例・路克索與薩卡拉',sn:'荷魯斯之眼',d:'1 格就是 1 公尺：懸崖下的神殿、帝王谷的墓、尼羅河小島和最早的金字塔',in:'尼羅河把世界分成兩半：東岸是神殿，西岸是陵墓',R:600,G:RARG,sp:[-30,30,1.4,0],fr:[-26,27],fb:SANDSTONE,pad:4,col:rarC2,trees:rarT2,marks:RARM2.filter(m=>RARB[m.k]),
 zone:(u,w)=>{const r=rarRv(u,w);return r<0?(rarIs(u,w)>0?'菲萊島':'尼羅河'):u>130?'路克索東岸':u<-180&&w>150?'薩卡拉':u>-170&&w<-200?'帝王谷':w<-180?'代爾巴哈里':'路克索西岸'},
 loot:rarLoot,spawn(){rarSpw(rarU,(u,w,b,y)=>y>RARG+rarH2(u,w)+2?null:rarAt(RARM2,u,w)?'villager':b===SAND||b===GRASS?'rarcam':null)},
 onStamp(n,N){if(n===N){achieve('rarlux');if(survival())thmGive(DIAMOND,6);toast('法老的土地走遍了！得到六顆鑽石',true)}},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#a8d4f0',0,0,120,72);R('#c89858',0,8,70,40);R('#b88848',10,4,46,8);for(let i=0;i<3;i++){R('#f0e0b8',6+i*4,44-i*9,58-i*8,8);for(let k=0;k<9-i;k++)R('#8a6a3a',9+i*4+k*6,46-i*9,3,6)}R('#e8c88c',0,52,120,20);R('#3a84c0',0,62,120,10);for(let i=0;i<6;i++)R('#d8a860',76+i*3,46-i*5,40-i*6,6)}});
for(const[T,B]of[[rarT,RARA],[rarU,RARB]])for(const m of T.marks){m.nf=1;m.build=B[m.k]}
ACHV.push(['raroma','沙漠旅人','在真實比例的阿拉伯半島，每個地標都到過'],['rarlux','法老的客人','在真實比例的路克索與薩卡拉，每個地標都到過']);
if(typeof rpFw!=='undefined'){rpFw.set(rarT,rarF1);rpFw.set(rarU,rarF2)}
