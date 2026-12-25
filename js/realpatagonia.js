'use strict';
/* 真實比例：巴塔哥尼亞與奇洛埃（patago1）、加拉巴哥與基多（galap1）。1 格 = 1 公尺，u 往東、w 往南，只有地標之間的距離縮短 */
const RPGG=16,rpgM=(a,n)=>((a%n)+n)%n,rpgS=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},
 rpgAr=(x,y,r,h)=>{x=Math.abs(x);return x<=r&&(y<=h||x*x+(y-h)*(y-h)<=r*r+.5)},
 rpgNs=(u,w,s)=>{const a=Math.floor(u/s),b=Math.floor(w/s),f=u/s-a,g=w/s-b,F=f*f*(3-2*f),H=g*g*(3-2*g);return(hash(a,s,b)*(1-F)+hash(a+1,s,b)*F)*(1-H)+(hash(a,s,b+1)*(1-F)+hash(a+1,s,b+1)*F)*H},
 rpgGr=(x,y,z)=>{const h=hash(x,y,z);return h<.6?STONE:h<.85?BXCO+1:BXCO+2},rpgWh=(x,y,z)=>hash(x,y,z)<.8?BXCO:PALE,rpgLv=(x,y,z)=>{const h=hash(x,y,z);return h<.6?BXCO+3:h<.85?COBBLE:TERRA+3};
const RPGA={},RPGB={};let rpgQ=0;
/* ---------- 巴塔哥尼亞的地形 ---------- 水面在 y=G-1 */
const RPGF1=[[0,-190,30],[250,220,0],[-250,-60,30],[270,-40,20],[-90,330,52],[-300,345,64]];
function rpgH1(u,w){rpgQ=0;let e=-99;const n=(rpgNs(u,w,22)-.5)*14;
  const l1=88-Math.hypot(u*.52,w+290)+n*.5,is=25-Math.hypot(u,w+265),l2=95-Math.hypot(u+360,w+60)+n*.4,l3=108-Math.hypot(u-390,w+40)+n*.4,i3=21-Math.hypot(u-390,(w+40)*1.3)+n*.3,b=Math.min(w-362,u+440,-170-u)+n*(w>400?1:0),rv=u>150?12-Math.abs(w-220-(u>330||u<190?Math.sin(u/30)*8*Math.min(1,Math.min(Math.abs(u-330),Math.abs(u-190))/40):0)):24-Math.hypot(u-150,w-220);
  e=Math.max(l1>0&&is<0?Math.min(l1,-is):-99,l2,l3>0&&i3<0?Math.min(l3,-i3):-99,b,rv);if(e>0){rpgQ=1;return-Math.min(9,Math.round(1+e*(rv===e?1.2:.4)))}
  if(l1>0&&is>=0)return 0;if(l3>0&&i3>=0){rpgQ=2;return Math.round(Math.min(3,i3*.45))}
  let h=3*rpgNs(u,w,50);for(const[a,c,r]of RPGF1)if(r)h*=rpgS(r,r+18,Math.max(Math.abs(u-a),Math.abs(w-c)));h=Math.min(h,-e*.4);
  const bd=Math.hypot(u-250,w-220);if(bd<130)h=Math.max(h,Math.min(22*(1-rpgS(26,125,bd)),(-rv)*8));
  if(w<-375){const m=80*rpgS(-375,-450,w)*rpgS(420,200,Math.abs(u))*(.7+.6*rpgNs(u,w,24));let t=0;for(const[a,c,r,H]of[[-62,-486,34,205],[2,-500,38,228],[68,-484,34,192],[-170,-500,48,140],[180,-505,52,150]]){const d=Math.hypot(u-a,w-c)/(r*(1+.25*(rpgNs(u,w,9)-.5))),v=H*(1-rpgS(.35,1.15,d))-(d<.4?d*20:0);t=Math.max(t,v)}h=Math.max(h,m,t);if(h>6)rpgQ=3}return Math.round(h)}
const rpgR1=(u,w)=>Math.abs(w-60)<=2&&u>-300&&u<330||Math.abs(u)<=2&&w>-200&&w<60||Math.abs(u+90)<=2&&w>60&&w<290||Math.abs(w-290)<=2&&u>-300&&u<-88||Math.abs(u+300)<=2&&w>288&&w<345||Math.abs(u-250)<=2&&w>58&&w<207||Math.abs(w+60)<=2&&u>-266&&u<0||Math.abs(w+40)<=2&&u>0&&u<285||Math.abs(w-354)<=3&&u>-385&&u<-215;
function rpgC1(u,w,set){const G=RPGG,h=rpgH1(u,w),q=rpgQ,t=G+h;set(0,BEDROCK);
  if(q===1){for(let y=1;y<t;y++)set(y,STONE);set(t,hash(u,1,w)<.6?SAND:STONE);for(let y=t+1;y<G;y++)set(y,WATER);return}
  if(q===3||q===2){for(let y=1;y<=t;y++)set(y,rpgGr(u,y,w));if(q===3){if(h>40&&h<150&&hash(u>>1,3,w>>1)<.28||h<30&&hash(u>>1,2,w>>1)<.5)set(t,h<30?GRASS:SNOWB)}return}
  for(let y=1;y<t-2;y++)set(y,STONE);for(let y=t-2;y<t;y++)set(y,h>8?STONE:DIRT);if(rpgR1(u,w)){set(t,hash(u,1,w)<.6?COBBLE:SANDSTONE);return}set(t,hash(u>>2,7,w>>2)<.14?SANDSTONE:GRASS);const f=hash(u,4,w);if(f<.13)set(t+1,f<.012?FLOWER_R:f<.02?FLOWER_Y:TALLGRASS)}
const rpgNr=(M,u,w)=>M.some(m=>Math.hypot(u-m[0],w-m[1])<m[2]),RPGN1=[[0,-265,30],[-90,330,56],[-300,370,74],[250,220,28],[0,0,16]];
function rpgT1(u,w,put){const q=hash(u,3,w)*(rpgNs(u,w,45)>.55?1:3.2);if(q>.009)return;const h=rpgH1(u,w);if(rpgQ||rpgR1(u,w)||rpgR1(u+3,w)||rpgR1(u-3,w)||rpgR1(u,w+3)||rpgR1(u,w-3)||rpgNr(RPGN1,u,w))return;const y=RPGG+h;
  if(q<.004){/* 被風吹歪的南方山毛櫸 */const n=4+(hash(u,8,w)*3|0);for(let i=1;i<=n;i++)put(u+(i>2?i-2>>1:0),y+i,w,LOG,1);for(let a=-3;a<=4;a++)for(let b=-2;b<=2;b++)for(let c=0;c<=2;c++)if((a-1)*(a-1)*.5+b*b+c*c*2<6)put(u+(n>>1)+a,y+n+c,w+b,LEAVES)}else for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(hash(u+a,2,w+b)<.7)put(u+a,y+1,w+b,LEAVES)}
const rpgF1=(u,w)=>{const h=rpgH1(u,w);return rpgQ===1?[-1,WATER,SAND]:[h,rpgQ===3?(h>45&&h<150&&hash(u>>3,3,w>>3)<.3?SNOWB:STONE):rpgQ===2?STONE:GRASS,rpgQ===3?STONE:DIRT]};
/* ---------- 加拉巴哥的地形 ---------- 五座島用石堤接起來 */
const RPGL=[[0,0,0,-190],[0,0,-185,-190],[0,0,200,-200],[0,0,190,205],[0,0,-170,172]];
const rpgLd=(u,w)=>{let m=99;for(const[a,b,c,d]of RPGL){const L=(c-a)*(c-a)+(d-b)*(d-b),t=Math.max(0,Math.min(1,((u-a)*(c-a)+(w-b)*(d-b))/L));m=Math.min(m,Math.hypot(u-a-(c-a)*t,w-b-(d-b)*t))}return m},rpgIn=(u,w,a,b,c,d)=>Math.min(u-a,b-u,w-c,d-w);
const rpgTu=(x,y,z)=>{const v=rpgNs(x+y*.5,z,9)+(hash(x,y,z)-.5)*.35;return v<.42?TERRA+3:v<.62?TERRA:TERRA+1};
const rpgBt=(u,w)=>Math.max(0,114-Math.hypot(u-345,w-300)*.9);
function rpgH2(u,w){rpgQ=0;const n=(rpgNs(u,w,24)-.5)*20,A=[52-Math.hypot(u,w)+n*.4,74-Math.hypot(u,w+250)+n*.3,rpgIn(u,w,-430,-170,-380,-155)+n*.6,rpgIn(u,w,180,430,-385,-180)+n*.8,Math.min(172-Math.hypot(u-315,w-270)+n,Math.hypot(u-222,w-166)-37),rpgIn(u,w,-450,-145,140,400)+n*.4];let k=0;for(let i=1;i<6;i++)if(A[i]>A[k])k=i;const e=A[k];
  if(e>0){rpgQ=10+k;if(k===4){const p=Math.abs(w-300)<4&&u<345,b=rpgBt(u,w);return Math.round(Math.max(0,b+(p?0:(rpgNs(u,w,16)-.5)*Math.min(12,b*.5))))}if(k===2){let h=5*rpgNs(u,w,40)*rpgS(3,30,e);h*=rpgS(56,80,Math.hypot(u+300,w+265));return Math.round(h)}return e<5&&k===3?0:0}
  if(rpgLd(u,w)<3.6){rpgQ=5;return 0}rpgQ=1;return-Math.min(9,Math.round(1-e*.22))}
function rpgC2(u,w,set){const G=RPGG,h=rpgH2(u,w),q=rpgQ,t=G+h;set(0,BEDROCK);
  if(q===1){for(let y=1;y<t;y++)set(y,STONE);set(t,SAND);for(let y=t+1;y<G;y++)set(y,WATER);return}
  if(q===5){for(let y=1;y<=t;y++)set(y,y<t?COBBLE:hash(u,1,w)<.6?PALE:BXCO+1);return}
  if(q===14){for(let y=1;y<=t;y++)set(y,rpgTu(u,y,w));if(h<2)set(t,SAND);if(Math.abs(w-300)<2&&u<346&&h>1){set(t,BXWD+9)}return}
  for(let y=1;y<t-2;y++)set(y,STONE);for(let y=t-2;y<t;y++)set(y,q===13?SAND:DIRT);
  if(q===13){const l=rpgNs(u,w,14);set(t,l>.62?rpgLv(u,1,w):SAND);if(l>.72&&hash(u>>1,2,w>>1)<.7)set(t+1,rpgLv(u,2,w));return}
  if(q===15){set(t,hash(u,1,w)<.25?COBBLE:hash(u,2,w)<.3?BXCO+1:STONE);return}
  if(q===11){set(t,w===-250?BXCO+6:Math.abs(u)<4||Math.abs(w+250)<4?PALE:hash(u>>2,7,w>>2)<.12?SANDSTONE:GRASS);return}
  const rd=q===12&&(Math.abs(w+190)<2&&u>-305||Math.abs(u+300)<2&&w>-262&&w<-188)||q===10&&Math.hypot(u,w)<12;set(t,rd?SANDSTONE:GRASS);if(!rd){const f=hash(u,4,w);if(f<.16)set(t+1,f<.012?FLOWER_Y:TALLGRASS)}}
const RPGN2=[[-300,-265,54],[0,-250,40],[0,0,14]];
function rpgT2(u,w,put){const q=hash(u,3,w);if(q>.016)return;const h=rpgH2(u,w),k=rpgQ,y=RPGG+h;if(k===13&&q<.004||k===14&&h>2&&h<70&&q<.0025&&Math.abs(w-300)>5){/* 仙人掌 */const n=3+(hash(u,8,w)*4|0);for(let i=1;i<=n;i++)put(u,y+i,w,CACTUS,1);return}
  if(!(k===12||k===10)||rpgLd(u,w)<7||rpgNr(RPGN2,u,w)||k===12&&Math.abs(w+190)<6)return;const n=5+(hash(u,8,w)*3|0);for(let i=1;i<=n;i++)put(u,y+i,w,LOG,1);for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)for(let c=0;c<=2;c++)if(a*a+b*b+c*c*3<11)put(u+a,y+n+c,w+b,LEAVES)}
const rpgF2=(u,w)=>{const h=rpgH2(u,w),q=rpgQ;return q===1?[-1,WATER,SAND]:[h,q===14?(h<2?SAND:TERRA):q===13?SAND:q===15||q===5?STONE:GRASS,q===14?TERRA:DIRT]};
/* 木屋：牆色 c、屋頂 r；屋脊沿 z */
function rpgHs(p,x0,x1,z0,z1,y0,H,c,r,ds){for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const e=x===x0||x===x1||z===z0||z===z1,h=H+1+Math.min(x-x0,x1-x),t=x===x0||x===x1?z-z0:x-x0;p(x,y0,z,BXWD+9);for(let y=1;y<h;y++)p(x,y0+y,z,e&&(y<=H||z===z0||z===z1)?(y%5===3&&rpgM(t,3)===1&&y<=H?GLASS:c):y%5===0&&y<H?BXWD+9:AIR);p(x,y0+h,z,r)}for(const[a,b]of ds)for(let y=1;y<=3;y++)p(a,y0+y,b,AIR);p(x0+(x1-x0>>1),y0+4,z0+(z1-z0>>1),LANTERN)}
/* ---------- 百內塔峰前的湖畔旅館 ---------- 小島上的紅屋頂，木橋接到岸邊；後面三座花崗岩塔是遠景 */
RPGA.pain=p=>{// 原點 (0,-265)
  for(let z=20;z<=68;z++)for(let x=-1;x<=1;x++){p(x,0,z,BXWD+9);for(let y=1;y<=3;y++)p(x,y,z,AIR);if(x&&z%2===0)p(x,1,z,FENCE);if(z%6===0&&x&&z<62)for(let y=-7;y<0;y++)p(x,y,z,LOG)}for(const z of[20,68])for(const x of[-1,1])p(x,1,z,LOG);
  for(let x=-19;x<=19;x++)for(let z=-20;z<=20;z++)if(Math.hypot(x,z)<22)p(x,1,z,AIR);
  rpgHs(p,-6,6,-15,11,0,5,BXCO,BXCO+4,[[0,11],[0,-15],[6,0]]);rpgHs(p,-15,-7,-8,2,0,5,BXCO,BXCO+4,[[-11,2],[-7,-3]]);for(let y=1;y<=3;y++)p(-6,y,-3,AIR);rpgHs(p,8,15,-4,8,0,4,BXCO,BXCO+4,[[8,2]]);
  for(let x=-12;x<=12;x++)for(let z=-20;z<=-16;z++)if(Math.hypot(x,z)<22){p(x,0,z,BXWD+9);if(z===-20)p(x,1,z,FENCE)}for(const x of[-4,4]){p(x,1,-6,BXWD+9);p(x,1,2,BXWD+9)}p.box(-1,1,-5,1,1,-4,BRICK);p.box(-1,2,-5,1,14,-5,BRICK);p.chest(3,1,8,5,1);p.chest(-11,1,-5,4,2)};
/* ---------- 峽谷吊橋 ---------- 一次只能過兩個人的那種 */
RPGA.hang=p=>{// 原點 (250,220)，y=0 是崖頂（離水面約 22）
  for(const s of[-1,1])for(let z=15;z<=24;z++)for(let x=-3;x<=3;x++){for(let y=-4;y<=0;y++)p(x,y,s*z,y?STONE:SANDSTONE);for(let y=1;y<=9;y++)p(x,y,s*z,AIR)}
  for(let z=-17;z<=17;z++){const f=1-(z/17)*(z/17),y=-Math.round(3*f),c=6-Math.round(5*f);for(let x=-1;x<=1;x++){p(x,y,z,BXWD+9);for(let k=1;k<=3;k++)p(x,y+k,z,AIR)}for(const x of[-2,2]){p(x,Math.max(c,y+1),z,CHAIN);if(z%3===0)for(let k=y;k<Math.max(c,y+1);k++)p(x,k,z,CHAIN);else p(x,y+1,z,FENCE)}}
  for(const s of[-1,1]){for(const x of[-2,2])p.box(x,1,s*17,x,7,s*17,LOG);p.box(-2,8,s*17,2,8,s*17,LOG)}p(3,1,20,FENCE);p(3,2,20,BXCO+6);p.chest(-3,1,22,5,1);p.chest(2,1,-22,5,1)};
/* ---------- 大理石洞穴 ---------- 湖水磨出來的藍白波紋 */
RPGA.marb=p=>{// 原點 (-360,-60)，y=0 是岸邊地面，洞裡的地在 -1
  const W=(x,y,z)=>{const v=rpgM(y*.8+rpgNs(x+200,z+200,15)*13,5);return v<1.6?BXCO:v<2.6?CALCITE:v<3.4?BXCO+8:v<4?BXCO+1:v<4.3?BXCO+9:BXCO};
  for(let x=-34;x<=34;x++)for(let z=-23;z<=23;z++){const e=Math.pow(Math.abs(x)/33,2.4)+Math.pow(Math.abs(z)/22,2.4)+(rpgNs(x+50,z+50,7)-.5)*.35;if(e>1)continue;const T=Math.round(15*Math.sqrt(1-Math.max(0,e))+4*rpgNs(x+20,z+70,6)),q=rpgNs(x+300,z+130,7),mid=Math.abs(z+Math.sin(x/7)*4)<2.6||Math.abs(x+Math.sin(z/5)*4)<2.2,c=mid?4+Math.round(4*rpgNs(x+7,z+3,6)):q>.6?-2:Math.round(1.6+(.6-q)*16);
    for(let y=-9;y<=T;y++)p(x,y,z,y<-1?W(x,y,z):y===-1?(mid||c>1?(hash(x>>1,1,z>>1)<.55?BXCO+8:CALCITE):W(x,y,z)):y<Math.max(c,mid?4:0)&&y<=T-1?AIR:y===T&&rpgNs(x+9,z+9,5)>.6&&T>10?GRASS:W(x,y,z))}
  for(let x=24;x<=100;x++)for(let z=-1;z<=1;z++){p(x,0,z,BXWD+9);for(let y=1;y<=4;y++)p(x,y,z,AIR);if(x%6===0&&z&&x<94)for(let y=-8;y<0;y++)p(x,y,z,LOG)}for(let x=18;x<=26;x++)for(let z=-1;z<=1;z++){p(x,-1,z,CALCITE);for(let y=0;y<=3;y++)p(x,y,z,AIR)}
  for(const[x,z]of[[-12,0],[8,-12]])for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){p(x+a,-1,z+b,CALCITE);for(let y=0;y<=3;y++)p(x+a,y,z+b,AIR)}p.chest(-12,0,0,4,2);p.chest(6,0,-12,5,1);for(let z=-12;z<=0;z++)for(let x=8;x<=9;x++){p(x,-1,z,CALCITE);for(let y=0;y<=2;y++)p(x,y,z,AIR)}for(const x of[-22,-4,14])p(x,3,Math.round(-Math.sin(x/7)*4),LANTERN);
  // 小皮艇
  for(let i=-3;i<=3;i++)p(60+i,-1,5,Math.abs(i)===3?BXCO+4:BXCO+6)};
/* ---------- 火地島燈塔 ---------- 埃克萊雷爾燈塔：紅白紅三段，高約 11 */
RPGA.ecla=p=>{// 原點 (390,-40)
  for(let x=-112;x<=-14;x++)for(let z=-1;z<=1;z++){p(x,1,z,z?COBBLE:BXWD+9);for(let y=2;y<=5;y++)p(x,y,z,AIR);if(x%8===0&&x>-104)for(let y=-8;y<1;y++)p(x,y,z,COBBLE)}for(let x=-114;x<=-112;x++)for(let z=-1;z<=1;z++)p(x,0,z,SANDSTONE);
  for(let i=0;i<=4;i++)for(let z=-1;z<=1;z++){const y=Math.min(3,1+(i>>1));p(-17+i,y,z,SANDSTONE);for(let k=1;k<=3;k++)p(-17+i,y+k,z,AIR)}for(let x=-12;x<=4;x++)for(let z=-1;z<=1;z++){p(x,3,z,SANDSTONE);for(let k=1;k<=3;k++)p(x,3+k,z,AIR)}
  for(let y=3;y<=14;y++){const r=y<6?3.4:y<13?3:3.6;for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){const d=Math.hypot(a,b);if(d<=r)p(a,y,b,y===3?STONE:d>r-1.2?(a<0&&!b&&y<7?AIR:y<7||y>10?BXCO+4:BXCO):y===13?BXCO+2:AIR)}}for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){const d=Math.hypot(a,b);if(d<=3.6&&d>2.6)p(a,14,b,FENCE);else if(d<=2.6)p(a,14,b,AIR)}
  for(let y=14;y<=17;y++)for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)p(a,y,b,y===17?BXCO+4:a||b?(Math.abs(a)+Math.abs(b)===2?IRONBLK:GLASS):MLAMP);p.lad(2,4,0,10,1);p(2,14,0,AIR);
  // 鸕鶿和海獅（方塊做的）
  for(let i=0;i<34;i++){const a=hash(i,1,5)*6.28,r=9+hash(i,2,5)*7,x=Math.round(Math.cos(a)*r),z=Math.round(Math.sin(a)*r*.75);if(Math.abs(z)<3&&x<0)continue;const h=rpgH1(390+x,-40+z);if(rpgQ!==2)continue;if(i%3){p(x,h+1,z,BXCO);p(x,h+2,z,BXCO+3)}else{p.box(x-1,h+1,z,x+1,h+1,z,BXCO+12);p(x+1,h+2,z,BXCO+12)}}
  p.chest(-1,4,-1,5,2);for(let x=4;x<=6;x++)for(let z=-1;z<=4;z++){p(x,3,z,STONE);for(let y=4;y<=6;y++)if(Math.hypot(x,z)>3.6)p(x,y,z,AIR)}p.chest(5,4,3,5,1)};
/* ---------- 卡斯楚聖方濟教堂 ---------- 全木造，長 52、寬 27、雙塔 42 */
RPGA.cast=p=>{// 原點 (-90,330)，正面朝北
  const Y=BXCO+6,V=BXCO+10;for(let x=-24;x<=24;x++)for(let z=-46;z<=32;z++){p(x,0,z,z<-24?(rpgM(x,6)===0||rpgM(z,6)===0?SANDSTONE:PALE):BXWD+9);p(x,1,z,AIR)}
  for(let x=-13;x<=13;x++)for(let z=-20;z<=30;z++){const X=Math.abs(x),e=X===13||z===-20||z===30,nv=X<=6,h=nv?17+Math.round((6-X)*.9):10+Math.round((13-X)*.4);for(let y=1;y<h;y++){let b=AIR;if(e&&(y<=(X===13?10:h)))b=X===13&&y>3&&y<8&&rpgM(z,5)===0?GLASS:y%6===0?V:Y;else if(X===6)b=y<8&&rpgM(z,5)!==0?AIR:y<17?BXWD+9:AIR;else if(nv&&y>=h-4){const v=6-X;b=y>=h-1-(X>3?2:0)?BXWD+1:AIR}else if(!nv&&y===9)b=BXWD+1;p(x,y,z,b)}p(x,h,z,IRONBLK);}
  for(let x=-2;x<=2;x++)for(let y=1;y<=6;y++)if(rpgAr(x,y,2,4))p(x,y,-20,AIR);
  for(const s of[-1,1])for(let y=0;y<=42;y++){const c=s*9,r=y<22?4:y<28?3:y<33?2:Math.max(0,2-Math.floor((y-33)/3.5));for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){const e=Math.abs(a)===r||Math.abs(b)===r;if(y<28)p(c+a,y,-23+b,y&&e&&(y%7===4||y%7===5)&&(!a||!b)?(y>20?AIR:GLASS):e?(y%7===0?V:y>21?BXCO+4:Y):y%7===0&&!(a===2&&b===2)?BXWD+9:AIR);else if(r===0?!a&&!b:true)p(c+a,y,-23+b,y<33?(e&&(!a||!b)&&y<32?AIR:V):IRONBLK)}}
  for(let x=-4;x<=4;x++)for(let z=-26;z<=-21;z++)for(let y=0;y<=22;y++){const w=y>16?Math.abs(x)<=22-y:1;if(!w)continue;p(x,y,z,y===0?PALE:rpgAr(x,y,3,5)?AIR:z===-26?(y===9||y===15?V:Math.hypot(x,y-12)<1.6?GLASS:Y):y===10?BXWD+9:AIR)}
  for(let z=-12;z<=16;z+=3)for(const s of[-1,1])p.box(s*2,1,z,s*4,1,z,BXWD+2);p.box(-2,1,27,2,1,28,PALE);p.box(0,2,29,0,7,29,LOG);p.box(-2,5,29,2,5,29,LOG);for(const z of[-10,5,20])p(0,12,z,LANTERN);for(const x of[-3,3])p(x,1,27,CANDLE+2);p.chest(4,1,28,4,2);p.chest(-10,1,24,5,1)};
/* ---------- 高腳屋 ---------- 奇洛埃島卡斯楚的彩色木屋，後半截立在水上 */
RPGA.pala=p=>{// 原點 (-300,365)，北邊是街，南邊是水
  const C=[BXCO+4,BXCO+6,BXCO+8,BXCO+5,BXCO+7,BXCO+9,BXCO+11,BXCO+12,BXCO+6,BXCO+4];for(let n=0;n<10;n++){const x0=-72+n*14+(n%2),x1=x0+10,z1=11+(n%3)*2,H=n%2?9:5;
    for(let x=x0;x<=x1;x+=5)for(let z=-4;z<=z1+4;z+=3)for(let y=-9;y<0;y++)p(x,y,z,LOG);for(let x=x0;x<=x1;x++)for(let z=z1+1;z<=z1+4;z++){p(x,0,z,BXWD+9);for(let y=1;y<4;y++)p(x,y,z,y===1&&(z===z1+4||x===x0||x===x1)?FENCE:AIR)}for(let x=x0;x<=x1;x++)for(let z=-7;z<-4;z++){p(x,0,z,BXWD+9);p(x,1,z,AIR);p(x,2,z,AIR)}
    rpgHs(p,x0,x1,-4,z1,0,H,C[n],n%3?BXCO+2:BXCO+12,[[x0+5,-4],[x0+5,z1]]);if(H>5)p.lad(x1-1,1,z1-2,5,1);p(x0+7,2,-5,BXCO)}
  // 石頭灘和小漁船
  for(const[x,z]of[[-50,28],[10,34],[48,27]])for(let a=-4;a<=4;a++)for(let b=-1;b<=1;b++)if(Math.abs(a)+Math.abs(b)<5){p(x+a,-1,z+b,Math.abs(a)>3||b?BXCO+6:BXWD+9);if(b&&Math.abs(a)<3)p(x+a,0,z+b,BXCO+4)}
  p.chest(-66,1,6,5,1);p.chest(3,1,3,5,1)};
/* ---------- 象龜保護區 ---------- 高地草原、泥水塘和走得進去的熔岩隧道 */
RPGB.tort=p=>{// 原點 (-300,-265)
  for(const[X,Z,r]of[[-26,-20,9],[24,-26,7],[-34,8,6]])for(let a=-r-1;a<=r+1;a++)for(let b=-r-1;b<=r+1;b++){const d=Math.hypot(a,b*1.2)+(hash(a+9,X,b+9)-.5);if(d<r){p(X+a,1,Z+b,AIR);p(X+a,0,Z+b,d<r-1?WATER:DIRT);p(X+a,-1,Z+b,DIRT);p(X+a,-2,Z+b,DIRT)}}
  rpgHs(p,10,22,2,14,0,4,BXWD+9,HAYR,[[16,2],[10,8]]);for(let x=-46;x<=46;x++)if(Math.abs(x)>3)p(x,1,40,FENCE);
  // 空龜殼，可以鑽進去
  for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)for(let y=1;y<=3;y++){const d=Math.hypot(a,b,(y-1)*1.3);if(d<=3.3)p(-8+a,y,12+b,d>2.3?(b===3&&!a?AIR:(a+b+y)%3?BXCO+12:TERRA+3):AIR)}for(let y=1;y<=2;y++)p(-8,y,15,AIR);
  // 熔岩隧道
  for(let x=-44;x<=44;x++){const Z=Math.round(28+Math.sin(x/13)*3),f=-9+Math.round(Math.sin(x/9));for(let a=-5;a<=5;a++)for(let y=-1;y<=8;y++){const d=Math.hypot(a,(y-2.5)*1.05);if(d<=5.2&&f+y<-1)p(x,f+y,Z+a,y<=0?rpgLv(x,1,a):d<4.1?AIR:rpgLv(x,y,a))}if(x%11===0)p(x,f+1,Z+3,LANTERN)}
  for(const s of[-1,1]){const x0=s*40,Z=Math.round(28+Math.sin(x0/13)*3),f=-9+Math.round(Math.sin(x0/9));for(let i=0;i<=-f;i++)for(let a=-2;a<=2;a++){const x=x0+s*(i-3),y=f+i;p(x,y,Z+a,COBBLE);for(let k=y+1;k<=Math.max(2,y+4)&&k<=4;k++)p(x,k,Z+a,AIR)}}
  p.chest(0,rpgTf(0)+1,30,5,2);p.chest(19,1,11,5,1)};
const rpgTf=x=>-9+Math.round(Math.sin(x/9));
/* ---------- 海鬣蜥海灘 ---------- 黑色熔岩和白沙 */
RPGB.igua=p=>{// 原點 (300,-280)
  for(let x=-60;x<=60;x++){const z=Math.round(Math.sin(x/16)*9);for(let a=-1;a<=1;a++){p(x,1,z+a,BXWD+9);for(let y=2;y<=4;y++)p(x,y,z+a,AIR)}if(x%8===0){p(x,2,z-2,FENCE);p(x,1,z-2,LOG)}}for(const s of[-1,1])for(let a=-1;a<=1;a++)p(s*61,0,Math.round(Math.sin(s*61/16)*9)+a,SANDSTONE);
  for(let i=0;i<16;i++){const X=-52+(hash(i,1,7)*104|0),Z=(hash(i,2,7)<.5?-1:1)*(18+hash(i,3,7)*24|0),r=3+hash(i,4,7)*4;for(let a=-8;a<=8;a++)for(let b=-8;b<=8;b++){const h=(r-Math.hypot(a,b))*.8+hash(X+a,1,Z+b);if(h>.6)for(let y=1;y<=h;y++)p(X+a,y,Z+b,rpgLv(a,y,b))}
    // 趴著曬太陽的海鬣蜥（方塊）
    const y=Math.floor(r*.8+.9);if(i%2)for(let k=0;k<4;k++)p(X-1+k,Math.max(1,Math.floor((r-Math.abs(k-1))*.8+hash(X-1+k,1,Z)))+1,Z,k===3?TERRA+3:BXCO+3)}
  for(const[X,Z]of[[-20,-30],[26,28]]){for(let a=-7;a<=7;a++)for(let b=-5;b<=5;b++){const d=Math.hypot(a,b*1.4);if(d<7){for(let y=1;y<=7;y++)p(X+a,y,Z+b,AIR);p(X+a,0,Z+b,d<6?WATER:rpgLv(a,0,b));p(X+a,-1,Z+b,d<6?SAND:STONE);p(X+a,-2,Z+b,STONE)}}}
  for(let x=-4;x<=4;x++)for(let z=8;z<=14;z++){p(x,0,z,PALE);for(let y=1;y<=4;y++)p(x,y,z,Math.abs(x)===4&&(z===8||z===14)?LOG:AIR);p(x,5,z,HAYR)}p.chest(0,1,12,5,1);for(let z=-26;z<=0;z++)for(let x=-1;x<=0;x++){p(x+46,0,z,SAND);for(let y=1;y<=8;y++)if(z<-3)p(x+46,y,z,AIR)}p.chest(45,1,-24,5,1)};
/* ---------- 巴爾托洛梅島 ---------- 尖峰石和通往 114 公尺山頂的木棧道 */
RPGB.bart=p=>{// 原點 (240,210)
  for(let y=-8;y<=42;y++){const f=y/42,r=11*(1-Math.pow(Math.max(0,f),1.4))+1,cx=y*.12,cz=-y*.05;for(let a=-14;a<=14;a++)for(let b=-14;b<=14;b++){const d=Math.hypot((a-cx)*1.25,b-cz)+(rpgNs(a+60,b+y*.6+60,4)-.5)*3;if(d<r)p(-22+a,y,-22+b,y%7<2?SANDSTONE:rpgTu(a,y,b))}}
  // 山頂瞭望台
  for(let x=-4;x<=4;x++)for(let z=-4;z<=4;z++){for(let y=108;y<=114;y++)p(105+x,y,90+z,y===114?BXWD+9:LOG);for(let y=115;y<=118;y++)p(105+x,y,90+z,y===115&&(Math.abs(x)===4||Math.abs(z)===4)&&!(x===-4&&Math.abs(z)<2)?FENCE:AIR)}
  for(let x=97;x<=105;x++)for(let z=89;z<=91;z++){const h=Math.round(rpgBt(x+240,300));p(x,h,z,BXWD+9);for(let k=1;k<=4;k++)p(x,h+k,z,AIR)}
  for(let u=218;u<=340;u++){const h=Math.round(rpgBt(u,300));if(h<3)continue;if(u%4===0)for(const s of[-3,3]){const g=rpgH2(u,300+s);p(u-240,g+1,90+s,FENCE)}}
  p.chest(105,115,92,4,2);p.chest(-6,1,6,5,1)};
/* ---------- 赤道紀念碑 ---------- 高 30，頂上的地球儀直徑 4.5；黃線就是赤道 */
RPGB.mita=p=>{// 原點 (0,-250)
  for(let y=0;y<=24;y++){const r=y<3?8-y:Math.round(6-y*.09);for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){const e=Math.max(Math.abs(a),Math.abs(b))>=r-1;p(a,y,b,y===0?PALE:Math.abs(a)<=1&&y<=4&&b>0?AIR:e?(Math.abs(a)===r&&Math.abs(b)===r?BXCO+1:!a||!b?(y>5&&y%4===2?GLASS:SANDSTONE):rpgM(y,4)===0?PALE:SANDSTONE):y===24?PALE:AIR)}}
  for(let a=-5;a<=5;a++)for(let b=-5;b<=5;b++){p(a,24,b,PALE);if(Math.max(Math.abs(a),Math.abs(b))===5)p(a,25,b,FENCE)}for(let y=25;y<=31;y++)for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)if(Math.hypot(a,y-28,b)<2.7)p(a,y,b,y===28?BXCO+6:hash(a,y,b)<.35?BXCO+7:BXCO+9);p.box(0,25,0,0,25,0,IRONBLK);p.box(3,1,-2,3,24,-2,GLIFT);p(3,25,-2,AIR);p(0,4,0,LANTERN);
  p.box(-60,0,0,60,0,0,BXCO+6);for(let z=1;z<=8;z++)for(let y=1;y<=4;y++)for(let a=-1;a<=1;a++)p(a,y,z,AIR);
  [[-34,-30],[22,-30],[-34,18],[22,18]].forEach(([x,z],i)=>rpgHs(p,x,x+10,z,z+12,0,4,BXCO,TERRA+2,[[x+5,i<2?z+12:z]]));p.chest(-3,1,-3,5,1);p.chest(-3,25,3,4,2);p.chest(26,1,24,5,1)};
/* ---------- 國家誓願大教堂 ---------- 基多老城的新哥德式教堂：長 140、雙塔 115 */
RPGB.basi=p=>{// 原點 (-330,270)，正面朝東
  const S=(x,y,z)=>{const h=hash(x,y,z);return y%12===0?BXCO+2:h<.88?BXCO+1:STONE},V=[BXCO+9,BXCO+4,BXCO+6,BXCO+7];
  for(let x=-72;x<=74;x++)for(let z=-34;z<=34;z++)p(x,0,z,hash(x>>1,1,z>>1)<.5?BXCO+1:STONE);
  for(let x=-68;x<=52;x++)for(let z=-32;z<=32;z++){const Z=Math.abs(z),tr=Math.abs(x+22)<=8,W=tr?32:20;if(Z>W||x<-52&&Math.hypot((x+52)/16*20,z)>20)continue;const nv=Z<=8||Math.abs(x+22)<=7,e=Z===W||tr&&Z>20&&Math.abs(x+22)===8||x===-68||x<-52&&Math.hypot((x+52)/16*20,z)>18.4||x===52,T=nv?30:14,t=Z===W?x:z;
    p(x,0,z,(x+z)&1?PALE:BXCO+2);const roof=nv?T+8-Math.min(8,tr&&Z>8?Math.abs(x+22):Z):T+3-Math.floor((Z-9)/4);for(let y=1;y<=roof;y++){let b=AIR;if(e)b=y>4&&y<(nv?26:11)&&rpgAr(rpgM(t+3,7)-3,y,1.5,nv?23:9)?(y%3===0?V[(t>>2)&3]:GLASS):S(x,y,z);else if(y===roof)b=BXCO+2;else if(Z===8&&!tr||Math.abs(Math.abs(x+22)-7)<1&&Z>8&&Z<21)b=y<13?(rpgM(x,8)<2&&!tr?S(x,y,z):AIR):y<T?(y>17&&y<27&&rpgM(x,8)>2?GLASS:S(x,y,z)):AIR;else if(nv&&y>=T-Math.max(0,5-(8-Math.min(8,Z)))&&y<=T)b=y===T||Z>5?BXCO+1:AIR;p(x,y,z,b)}
    if(Z===20&&!tr&&rpgM(x,8)<2&&x>-52)for(let k=1;k<=5;k++)for(let y=1;y<=18-k*2;y++)if(k<3||y>8-k)p(x,y,Math.sign(z)*(20+k),S(x,y,k))}
  // 兩座塔
  for(const s of[-1,1])for(let y=0;y<=115;y++){const r=y<72?8:y<78?7:Math.max(0,Math.round(6*(1-(y-78)/37))),c=s*14;for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){const m=Math.max(Math.abs(a),Math.abs(b)),d=Math.abs(a)+Math.abs(b);if(y>=78&&d>r*1.45)continue;const e=m>=r-(y<78?1:0)||y>=78&&d>=r*1.45-1.5;if(y<72)p(60+a,y,c+b,y===0?PALE:e?(y>8&&rpgAr(rpgM(Math.abs(a)===r||Math.abs(a)===r-1?b:a,99)>50?1:Math.abs(Math.abs(a)>=r-1?b:a)-3,y%22,1.5,17)&&Math.abs(Math.abs(a)>=r-1?b:a)>1&&y%22>5?AIR:S(a,y,b)):y%22===0?BXCO+1:AIR);else if(e||r<2)p(60+a,y,c+b,S(a,y,b))}if(y===72)for(const a of[-8,8])for(const b of[-8,8])p.box(60+a,72,c+b,60+a,82,c+b,BXCO+1)}
  for(let z=-6;z<=6;z++)for(let y=0;y<=44;y++)for(let x=52;x<=66;x++){if(y>30&&Math.abs(z)>(44-y)*.5)continue;const g=rpgAr(z,y,4,9);p(x,y,z,y===0?PALE:g?AIR:x===66||x===52?(Math.hypot(z,y-23)<4.6?(Math.hypot(z,y-23)<1.2?BXCO+4:(Math.round(Math.atan2(y-23,z)*4)&1?BXCO+9:GLASS)):S(x,y,z)):y===16?BXCO+1:AIR)}for(let y=1;y<=3;y++)for(const s of[-1,1])p.box(58,y,s*6,60,y,s*7,AIR);
  // 南塔的光柱：上到鐘面平台
  p.box(60,1,14,60,66,14,GLIFT);p(60,67,14,AIR);for(let a=-6;a<=6;a++)for(let b=-6;b<=6;b++)if((a||b))for(const y of[66])p(60+a,y,14+b,BXCO+1);
  // 滴水獸是加拉巴哥的動物
  for(let x=-48;x<=44;x+=16)for(const s of[-1,1]){p.box(x,15,s*21,x,15,s*24,BXCO+2);p(x,16,s*23,x%32?BXCO+12:BXCO+3);p(x,16,s*22,x%32?BXCO+12:BXCO+3)}
  for(let x=-10;x<=40;x+=4)for(const s of[-1,1])p.box(x,1,s*2,x,1,s*6,BXWD+2);p.box(-56,1,-3,-54,2,3,PALE);p.box(-58,1,0,-58,9,0,GOLDL);for(const x of[-40,-10,20,44])p(x,16,0,LANTERN);p.chest(-50,1,5,4,2);p.chest(63,67,14,4,2);p.chest(20,1,-15,5,1)};
/* ---------- 聖方濟廣場 ---------- 基多最老的教堂，白牆雙塔 */
RPGB.sfra=p=>{// 原點 (-200,205)，教堂在北、廣場在南
  for(let x=-30;x<=30;x++)for(let z=-2;z<=44;z++)p(x,0,z,(x>>2)+(z>>2)&1?BXCO+1:BXCO+2);
  for(let x=-12;x<=12;x++)for(let z=-44;z<=-6;z++){const X=Math.abs(x),e=X===12||z===-44||z===-6,h=15+Math.round((12-X)*.4);p(x,0,z,(x+z)&1?PALE:BXCO+4);for(let y=1;y<h;y++)p(x,y,z,e?(y>8&&y<12&&rpgM(z,6)===0&&X===12?GLASS:rpgWh(x,y,z)):y===14?(hash(x,1,z)<.6?GOLDL:BXCO+4):X===11&&y<12&&rpgM(z,6)<4?(y%4===0?BXCO+4:GOLDL):AIR);p(x,h,z,TERRA+2)}
  for(let x=-14;x<=14;x++)for(let y=1;y<=20;y++){const X=Math.abs(x);if(X>8&&y<=20||X<=8&&y<=18+Math.round((8-X)*.4)){p(x,y,-5,X<=2&&y<6?AIR:X===4||X===8||X===14?BXCO+2:y===8||y===15?BXCO+2:X<2&&y>9&&y<13?GLASS:BXCO);if(X<=2&&y<6)p(x,y,-6,AIR)}}
  for(const s of[-1,1])for(let y=1;y<=31;y++){const c=s*11,r=y<26?3:Math.max(0,3-Math.floor((y-26)*.7));for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){const e=Math.max(Math.abs(a),Math.abs(b))===r;if(y>17)p(c+a,y,-8+b,y>=26?BXCO+1:e?(y>19&&y<24&&(!a||!b)?AIR:BXCO):y===18?PALE:AIR)}}
  for(const s of[-1,1])for(let d=15;d<=30;d++)for(let z=-20;z<=-5;z++){const e=d===15||d===30||z===-20||z===-5;for(let y=1;y<=8;y++)p(s*d,y,z,e?(z===-5&&d===22&&y<4?AIR:y===5&&d%3===0?GLASS:BXCO):AIR);p(s*d,9,z,TERRA+2)}
  // 圓形石階
  for(let z=-4;z<=3;z++)for(let x=-8;x<=8;x++)if(Math.hypot(x,z+4)<8){p(x,1,z,AIR);p(x,0,z,Math.hypot(x,z+4)%2<1?PALE:BXCO+2)}p.disc(0,1,24,3,PALE,1);p.disc(0,1,24,2,WATER);p.box(0,1,24,0,4,24,PALE);p.box(-3,1,-42,3,1,-40,PALE);p.box(-2,2,-43,2,9,-43,GOLDL);for(const z of[-14,-28,-38])p(0,13,z,LANTERN);for(let z=-32;z<=-12;z+=4)for(const s of[-1,1])p.box(s*2,1,z,s*7,1,z,BXWD+2);
  // 老城街屋
  const C=[BXCO+6,BXCO+8,BXCO,BXCO+11,BXCO+5,BXCO+7];for(let n=0;n<3;n++)for(const s of[-1,1]){const z=2+n*14,x0=s>0?31:-41;rpgHs(p,x0,x0+10,z,z+12,0,7,C[(n*2+(s>0?1:0))%6],TERRA+2,[[s>0?x0:x0+10,z+6]])}
  p.chest(6,1,-40,4,2);p.chest(36,1,24,5,1)};
/* 基多老城的街屋 */
RPGB._qt=p=>{// 原點 (-300,350)
  const C=[BXCO+6,BXCO+8,BXCO,BXCO+11,BXCO+5,BXCO+7,BXCO,BXCO+1];for(let r=0;r<2;r++)for(let n=0;n<17;n++){const x=-136+n*15+(n>>2)*3,z=-28+r*36,H=n*7%3===1?9:6;if(x>126)continue;rpgHs(p,x,x+13,z,z+13,0,H,C[(n*5+r*3)&7],TERRA+2,[[x+6,r?z:z+13]]);if(H>6)for(let k=x+2;k<=x+11;k++){const q=r?z-1:z+14;p(k,5,q,BXWD+9);p(k,6,q,FENCE)}if(n%3===0)p(x+14,1,r?z-2:z+15,FENCE),p(x+14,2,r?z-2:z+15,FENCE),p(x+14,3,r?z-2:z+15,LANTERN)}};
const RPGM1=[
 {k:'pain',n:'百內湖畔旅館',h:'小島上的紅屋頂，木橋通到岸邊；後面就是三座花崗岩塔',u:0,w:-265,g:RPGG,r:26,br:76,lod:2,a:[0,72]},
 {k:'hang',n:'峽谷吊橋',h:'橋會往下垂，走到中間看看腳下的河',u:250,w:220,g:RPGG+22,r:20,br:32,lod:2,a:[0,22]},
 {k:'marb',n:'大理石洞穴',h:'沿著木棧橋走進湖中的石頭裡，牆上全是藍白波紋',u:-360,w:-60,g:RPGG,r:36,br:104,lod:2,a:[98,0]},
 {k:'ecla',n:'世界盡頭的燈塔',h:'比格爾海峽小島上的紅白燈塔，裡面有梯子',u:390,w:-40,g:RPGG,r:24,br:118,lod:2,a:[-112,0]},
 {k:'cast',n:'卡斯楚聖方濟教堂',h:'從牆到屋頂全用木頭蓋的教堂，雙塔 42 公尺',u:-90,w:330,g:RPGG,r:32,br:56,lod:2,a:[0,-40]},
 {k:'pala',n:'奇洛埃高腳屋',h:'十棟彩色木屋，走進去從後門可以看海',u:-300,w:365,g:RPGG,r:74,br:80,lod:2,a:[0,-11]}];
const RPGM2=[
 {k:'tort',n:'象龜保護區',h:'草地上找巨大的象龜；南邊有走得進去的熔岩隧道',u:-300,w:-265,g:RPGG,r:48,br:66,lod:2,a:[0,0]},
 {k:'igua',n:'海鬣蜥海灘',h:'走木棧道，別踩到曬太陽的海鬣蜥',u:300,w:-280,g:RPGG,r:60,br:78,lod:2,a:[0,0]},
 {k:'bart',n:'巴爾托洛梅島',h:'海邊立著尖峰石；沿木棧道爬上 114 公尺高的山頂',u:240,w:210,g:RPGG,r:44,br:150,lod:2,a:[-6,2]},
 {k:'mita',n:'赤道紀念碑',h:'地上的黃線是赤道，一腳在北半球一腳在南半球',u:0,w:-250,g:RPGG,r:36,br:64,lod:2,a:[0,30]},
 {k:'basi',n:'國家誓願大教堂',h:'滴水獸是象龜和鬣蜥；南塔裡有光柱可以上去',u:-330,w:270,g:RPGG,r:76,br:84,lod:2,a:[72,0]},
 {k:'sfra',n:'聖方濟廣場',h:'基多老城最老的教堂，裡面金光閃閃',u:-200,w:205,g:RPGG,r:46,br:62,lod:2,a:[0,34]}];
/* 原駝、象龜、海鬣蜥 */
Object.assign(MOBDEF,{
 rpggua:{name:'原駝',hp:14,w:.7,h:1.7,speed:2,body:0xb8763c,drops:[],sound:[420,380],use:rpgPet,mk:({P2,m,mat,mats,pivot,legs,root})=>{const c=mat(0xf0e4d0),k=mat(0x55504a);mats.push(c,k);boxM(.46,.5,1.05,m,0,1.12,0,root);boxM(.4,.14,.95,c,0,.84,0,root);for(const[x,z]of[[-.15,.4],[.15,.4],[-.15,-.4],[.15,-.4]]){const l=pivot(x,.86,z);boxM(.11,.86,.11,c,0,-.43,0,l);legs.push(l)}const h=pivot(0,1.3,.5);P2.head=h;boxM(.2,.72,.2,m,0,.3,.06,h);boxM(.22,.22,.38,k,0,.72,.16,h);for(const x of[-.08,.08])boxM(.06,.18,.05,k,x,.9,.04,h)}},
 rpgtor:{name:'加拉巴哥象龜',hp:40,w:1.2,h:1.1,speed:.4,body:0x5a5240,drops:[],sound:[110,90],use:rpgPet,mk:({P2,m,mat,mats,pivot,legs,root})=>{const s=mat(0x3e3a2c),d=mat(0x6e6448);mats.push(s,d);boxM(1.2,.34,1.5,s,0,.62,0,root);boxM(1,.26,1.26,s,0,.9,0,root);boxM(.64,.16,.84,d,0,1.08,0,root);for(const[x,z]of[[-.42,.5],[.42,.5],[-.42,-.5],[.42,-.5]]){const l=pivot(x,.5,z);boxM(.3,.5,.32,m,0,-.25,0,l);legs.push(l)}const h=pivot(0,.7,.74);P2.head=h;boxM(.2,.2,.5,m,0,.1,.2,h);boxM(.26,.26,.34,m,0,.24,.5,h)}},
 rpgigu:{name:'海鬣蜥',hp:8,w:.5,h:.4,speed:1,body:0x34343a,drops:[],sound:[600,520],use:rpgPet,mk:({P2,m,mat,mats,pivot,legs,root})=>{const r=mat(0x8a4a3c),g=mat(0x5a6a58);mats.push(r,g);boxM(.28,.2,.7,m,0,.22,0,root);boxM(.1,.1,.8,m,0,.18,-.7,root);boxM(.05,.1,.8,g,0,.36,-.06,root);boxM(.29,.1,.3,r,0,.24,.1,root);for(const[x,z]of[[-.18,.22],[.18,.22],[-.18,-.22],[.18,-.22]]){const l=pivot(x,.16,z);boxM(.1,.16,.12,m,0,-.08,0,l);legs.push(l)}const h=pivot(0,.26,.36);P2.head=h;boxM(.22,.2,.26,m,0,.04,.1,h);boxM(.16,.07,.1,g,0,.14,.06,h)}}});
Object.assign(BCW,{rpggua:'真實比例・巴塔哥尼亞',rpgtor:'真實比例・加拉巴哥',rpgigu:'真實比例・加拉巴哥'});for(const k of['rpggua','rpgtor','rpgigu'])TAPFRIEND.add(k);
function rpgPet(mb){swing();mobSound(mb,1);glowBurst(mb.p.x,mb.p.y+1,mb.p.z,0xc0ffd0,6,.6);const L={rpggua:['原駝豎起耳朵看著你','牠叫了一聲，像在笑','風好大，原駝一點也不在意'],rpgtor:['象龜慢慢伸出脖子讓你摸','牠可能比你的曾祖父還老','象龜嚼著草，完全不急'],rpgigu:['海鬣蜥打了個噴嚏，噴出一點鹽水','牠趴著曬太陽，動都不想動','海鬣蜥瞇起眼睛看你']}[mb.type]||['牠看了你一眼'];toast(L[Math.random()*L.length|0]);return true}
function rpgSpw(T,F){const u=P.p.x-THX,w=P.p.z-T.Z,n={};for(const m of mobs)n[m.type]=(n[m.type]||0)+1;const A=Math.random()*6.283,r=14+Math.random()*28,U=Math.floor(u+Math.cos(A)*r),W=Math.floor(w+Math.sin(A)*r),x=THX+U,z=T.Z+W;if(!loadedAt(x,z))return;const y=chunks.get(K(x>>4,z>>4)).hmap[(x&15)+(z&15)*CS],b=getBlock(x,y-1,z);if(!SOLID[b]||b===LEAVES||getBlock(x,y,z)!==AIR||getBlock(x,y+1,z)!==AIR||Math.abs(y-P.p.y)>12)return;const t=F(U,W,b,y);if(!t||(n[t]||0)>=6)return;const m=spawnMob(t,x+.5,y+.05,z+.5);if(m){m.home=[x+.5,y,z+.5];if(t==='villager'){m.prof=PROFS[Math.random()*PROFS.length|0];m.R.mats[0].color.setHex([0xb83a2a,0x2a5a8a,0xe0a030,0x3a6a4a][Math.random()*4|0])}}}
const rpgLoot=()=>[[EMERALD,3,8,.6],[GINGOT,2,6,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]],rpgAt=(M,u,w)=>M.some(m=>Math.hypot(u-m.u,w-m.w)<m.r+6);
const rpgT=thmAdd({k:'patago1',real:1,H:256,n:'真實比例・巴塔哥尼亞與奇洛埃',sn:'南十字星徽章',d:'1 格就是 1 公尺：湖中的旅館、大理石洞穴、世界盡頭的燈塔、木造教堂和高腳屋；百內塔峰是縮小的遠景',in:'風從西邊來，樹都往東邊歪',R:580,G:RPGG,sp:[0,8,0,-.05],fr:[4,2],fb:SANDSTONE,pad:4,col:rpgC1,trees:rpgT1,marks:RPGM1.filter(m=>RPGA[m.k]),
 zone:(u,w)=>w<-385?'百內塔峰':w<-190&&Math.abs(u)<175?'百內湖區':u<-240&&w<50&&w>-180?'卡雷拉將軍湖':u>270&&w<80&&w>-160?'比格爾海峽':u<-20&&w>270?'奇洛埃島・卡斯楚':u>130&&w>90?'峽谷':'巴塔哥尼亞草原',
 loot:rpgLoot,spawn(){rpgSpw(rpgT,(u,w,b,y)=>y>RPGG+rpgH1(u,w)+2?null:rpgAt(RPGM1,u,w)?'villager':b===GRASS?'rpggua':null)},
 onStamp(n,N){if(n===N){achieve('rpgpat');if(survival())thmGive(DIAMOND,6);toast('巴塔哥尼亞走遍了！得到六顆鑽石',true)}},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},T=(c,...q)=>{g.fillStyle=c;g.beginPath();g.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=2)g.lineTo(q[i],q[i+1]);g.fill()};R('#a8c8e0',0,0,120,72);T('#7a7f88',10,50,30,30,40,10,46,12,52,34,58,6,65,8,70,34,77,12,83,14,92,34,114,50);T('#f0f4f8',22,40,30,30,36,34,30,42);R('#2a7aa8',0,46,120,16);R('#6a8a48',0,60,120,12);R('#ffffff',48,42,22,8);T('#c83a2a',45,42,52,36,66,36,73,42);R('#8a6a44',58,50,3,14);R('#d83a30',100,34,8,22);R('#ffffff',100,41,8,7)}});
const rpgU=thmAdd({k:'galap1',real:1,H:160,n:'真實比例・加拉巴哥與基多',sn:'象龜徽章',d:'1 格就是 1 公尺：象龜和海鬣蜥的島、尖峰石、赤道紀念碑和基多老城',in:'站在地上的黃線上，你就同時站在兩個半球',R:560,G:RPGG,sp:[0,10,0,-.05],fr:[4,6],fb:PALE,pad:4,col:rpgC2,trees:rpgT2,marks:RPGM2.filter(m=>RPGB[m.k]),
 zone:(u,w)=>{rpgH2(u,w);return['','','','','','海上石堤'][rpgQ]||{10:'碼頭小島',11:'赤道',12:'聖克魯斯高地',13:'海鬣蜥海灘',14:'巴爾托洛梅島',15:'基多老城'}[rpgQ]||'太平洋'},
 loot:rpgLoot,spawn(){rpgSpw(rpgU,(u,w,b,y)=>{if(y>RPGG+rpgH2(u,w)+3)return null;const q=rpgQ;return q===12?(b===GRASS?'rpgtor':null):q===13?'rpgigu':q===14?(b===SAND?'rpgigu':null):q===1||q===5?null:'villager'})},
 onStamp(n,N){if(n===N){achieve('rpggal');if(survival())thmGive(DIAMOND,6);toast('加拉巴哥與基多走遍了！得到六顆鑽石',true)}},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},T=(c,...q)=>{g.fillStyle=c;g.beginPath();g.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=2)g.lineTo(q[i],q[i+1]);g.fill()};R('#8cd0f0',0,0,120,72);R('#2a8ab8',0,40,120,18);R('#f0e4c0',0,56,120,16);T('#b8643c',70,48,96,18,120,40,120,50,70,50);T('#c89058',62,48,68,16,76,48);g.fillStyle='#4a4430';g.beginPath();g.ellipse(32,54,20,13,0,Math.PI,0);g.fill();R('#6a604a',14,54,8,8);R('#6a604a',40,54,8,8);R('#6a604a',50,44,5,12);R('#6a604a',50,41,11,7);R('#111111',57,43,2,2)}});
for(const[T,B]of[[rpgT,RPGA],[rpgU,RPGB]])for(const m of T.marks){m.nf=1;m.build=B[m.k]}
{const m={k:'_qt',u:-300,w:350,g:RPGG,r:142,br:150,nf:1,build:RPGB._qt};m.T=rpgU;m.done=0;rpgU.all.push(m)}
ACHV.push(['rpgpat','世界的盡頭','在真實比例的巴塔哥尼亞與奇洛埃，每個地標都到過'],['rpggal','達爾文的客人','在真實比例的加拉巴哥與基多，每個地標都到過']);
if(typeof rpFw!=='undefined'){rpFw.set(rpgT,rpgF1);rpFw.set(rpgU,rpgF2)}
