'use strict';
/* 真實比例：梅黛奧拉、德爾菲、奧林匹亞與科林斯運河（meteora1）。1 格 = 1 公尺，u 往東、w 往南，只有地標之間的距離縮短 */
const RGKG=16,rgkM=(a,n)=>((a%n)+n)%n,rgkS=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},rgkBx=(u,w,a,b,c,d)=>Math.hypot(Math.max(0,a-u,u-b),Math.max(0,c-w,w-d)),
 rgkAr=(x,y,r,h)=>{x=Math.abs(x);return x<=r&&(y<=h||x*x+(y-h)*(y-h)<=r*r+.5)},
 rgkNs=(u,w,s)=>{const a=Math.floor(u/s),b=Math.floor(w/s),f=u/s-a,g=w/s-b,F=f*f*(3-2*f),H=g*g*(3-2*g);return(hash(a,s,b)*(1-F)+hash(a+1,s,b)*F)*(1-H)+(hash(a,s,b+1)*(1-F)+hash(a+1,s,b+1)*F)*H},
 rgkSt=(x,y,z)=>{const h=hash(x,y,z);return h<.6?SBRICK:h<.85?SANDSTONE:PALE},rgkMb=(x,y,z)=>hash(x,y,z)<.7?PALE:CALCITE;
/* 岩柱 [u,w,半徑,高] ；前三根是地標 */
const RGKP=[[-430,-380,50,373],[-170,-500,30,400],[-112,-470,34,255],[-330,-520,34,300],[-520,-500,40,330],[-560,-300,30,240],[-300,-300,26,190],[-240,-410,22,280],[-474,-250,22,130],[-620,-420,32,280],[-470,-620,36,310],[-250,-640,34,340],[-60,-600,30,260],[-20,-420,20,150],[-360,-430,18,210],[-190,-330,18,110]];
let rgkK=0;/* 最近一次 rgkH 是不是岩柱 */
const RGKF=[[336,424,-392,-344,40],[338,422,-478,-402,60],[430,470,-300,-262,12]];/* 德爾菲的平台 */
function rgkH(u,w){let h=4*rgkNs(u,w,60)*rgkS(0,200,Math.hypot(u,w));rgkK=0;
  if(u<120&&w<-160){for(const[a,b,r,H]of RGKP){const x=u-a,z=w-b,d=Math.hypot(x,z);if(d>r*1.7)continue;const q=d/(r*(1+.13*Math.sin(Math.atan2(z,x)*3+a)+.12*(rgkNs(u,w,9)-.5))),v=H*(1-rgkS(.97,1.16,q))+Math.min(H*.12,30)*(1-rgkS(1.1,1.65,q));if(q<.97){rgkK=1;return H}if(v>h){h=Math.min(H,v);rgkK=q<1.2?1:2}}
    const t=Math.min(w>-322?Math.abs(u+430):99,w>-432?Math.abs(u+112):99);if(t<40)h=Math.min(h,Math.max(0,t-4)*1.6);return Math.round(h)}/* 兩道吊網光柱腳下到大路的平地 */
  if(u>150&&w<-160){const x=Math.max(0,Math.abs(u-385)-190),m=(-240-w)*.42+(rgkNs(u,w,30)-.5)*10*rgkS(250,300,-w);let t=Math.max(0,m)*(1-rgkS(0,150,x));if(w<-490)t+=(-490-w)*.9*(1-rgkS(0,150,x));h=Math.max(h,Math.min(330,t));for(const f of RGKF){const d=rgkBx(u,w,f[0],f[1],f[2],f[3]);if(d<14)h=f[4]*(1-d/14)+h*d/14}return Math.round(h)}
  if(u>100&&w>200){const d=rgkBx(u,w,250,550,340,460);if(d<120)h=Math.max(h,79*(1-rgkS(0,115,d)))}
  if(u<-100&&w>140)h*=1-(u<-160&&w>220?1:0)*Math.min(1,(-160-u)/30,(w-220)/30);return Math.round(Math.max(0,h))}
/* 運河：水面寬 21，往上微微變寬；兩端接海灣 */
const rgkC=(u,w)=>{if(w<330||w>470||u<96)return-9;const a=Math.abs(w-400),e=Math.max(56-Math.hypot(u-150,w-400),56-Math.hypot(u-650,w-400));return Math.max(u>150&&u<650?12.5-a:-9,e)};
const rgkRk=(x,y,z)=>{const s=rgkNs(x,z,5),h=hash(x,y,z);return (y>>1)%23===0&&h<.7?SANDSTONE:s<.3?(h<.75?BXCO+2:COBBLE):h<.62?STONE:h<.8?BXCO+2:h<.9?COBBLE:h<.95?SANDSTONE:BXCO+1};
function rgkCol(u,w,set){const G=RGKG,hh=rgkH(u,w),kk=rgkK,h=G+hh,c=rgkC(u,w);set(0,BEDROCK);
  if(c>0){const pl=u<206&&Math.hypot(u-150,w-400)<56||u>594&&Math.hypot(u-650,w-400)<56;for(let y=1;y<G-9;y++)set(y,STONE);set(G-9,SAND);for(let y=G-8;y<G;y++)set(y,WATER);if(!pl&&hh>0){const a=Math.abs(w-400),o=Math.round((a-10.7)/1.8*hh);if(a>10.7)for(let y=G-8;y<=Math.min(h,G+o);y++)set(y,(y>>2)%5===0?TERRA+1:hash(u,y>>1,w)<.7?SANDSTONE:SANDSTONE)}return}
  if(c>-2.2&&w>330){for(let y=1;y<=h;y++)set(y,y<G-8?STONE:(y>>2)%5===0?TERRA+1:hash(u,y>>1,w)<.7?SANDSTONE:SANDSTONE);set(h,hh<2?PALE:SANDSTONE);return}
  if(kk===1){for(let y=1;y<h;y++)set(y,rgkRk(u,y,w));set(h,hash(u>>1,2,w>>1)<.55?GRASS:rgkRk(u,h,w));return}
  const dl=u>150&&w<-240;for(let y=1;y<h-3;y++)set(y,STONE);for(let y=Math.max(1,h-3);y<h;y++)set(y,dl?SANDSTONE:DIRT);
  if(Math.abs(w+130)<=3&&Math.abs(u)<640||Math.abs(u-60)<=3&&w>-130&&w<620||Math.abs(w-250)<=2&&u>-380&&u<60||Math.abs(u+430)<=2&&w>-320&&w<-128||Math.abs(u+112)<=2&&w>-428&&w<-128||Math.abs(u-385)<=2&&w>-262&&w<-128||Math.abs(w-318)<=2&&u>60&&u<160){set(h,Math.abs(w+130)===3?SANDSTONE:hash(u,1,w)<.7?SANDSTONE:PALE);return}
  // 德爾菲的聖道：之字形往上
  if(dl&&w>-346&&w<-240){const t=(-240-w)/104,x=385+Math.sin(t*9.4)*46;if(Math.abs(u-x)<3.2){set(h,hash(u,1,w)<.6?PALE:SBRICK);return}}
  if(dl)for(const f of RGKF)if(rgkBx(u,w,f[0],f[1],f[2],f[3])<1){set(h,hash(u,1,w)<.45?GRASS:hash(u,2,w)<.6?SANDSTONE:PALE);return}
  if(dl&&hh>60&&hash(u>>1,5,w>>1)<.4){set(h,rgkRk(u,h,w));return}
  set(h,hash(u>>2,7,w>>2)<.12?SANDSTONE:GRASS);const q=hash(u,4,w);if(q<.07)set(h+1,q<.006?FLOWER_R:q<.012?FLOWER_Y:TALLGRASS)}
function rgkTrees(u,w,put){const q=hash(u,3,w);if(q>.011)return;if(rgkC(u,w)>-14&&w>330||Math.abs(w+130)<7||Math.abs(u-60)<7||Math.abs(w-250)<6||Math.abs(u+430)<6||Math.abs(u+112)<6&&w>-432&&w<-128||Math.abs(u-385)<6&&w>-262&&w<-128||w>300&&w<330&&u>60&&u<160||Math.hypot(u,w)<16)return;
  for(const m of rgkMarks)if(Math.hypot(u-m[0],w-m[1])<m[2])return;const hh=rgkH(u,w);if(rgkK===1||u>150&&w<-240&&w>-350&&Math.abs(u-385)<56)return;const y=RGKG+hh;
  if(q<.0035){for(let i=1;i<=11;i++)for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if((i<10&&i>1)||!a&&!b)put(u+a,y+i,w+b,PINE);put(u,y+1,w,LOG,1)}else if(q<.0095){for(let i=1;i<=3;i++)put(u,y+i,w,LOG,1);for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)for(let i=0;i<=3;i++){const d=a*a+b*b+(i-1.2)*(i-1.2)*2;if(d<8.6&&!(d>5.5&&hash(u+a,i,w+b)<.4))put(u+a,y+3+i,w+b,LEAVES)}}}
const rgkMarks=[[-430,-380,52],[-170,-500,32],[380,-368,56],[380,-440,52],[450,-281,26],[-380,380,76],[400,400,30]];
const rgkFar=(u,w)=>{if(rgkC(u,w)>0)return[-1,WATER,SANDSTONE];const h=rgkH(u,w);return[h,rgkK===1?STONE:u>150&&w<-240&&h>60?SANDSTONE:GRASS,rgkK?STONE:SANDSTONE]};
const RGK={};
/* 筒瓦斜屋頂的石屋：x0..x1、z0..z1，高 H；g 屋脊沿長邊 */
function rgkHs(p,x0,x1,z0,z1,H,W,dr,y0=0){const lx=x1-x0>=z1-z0;for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const e=x===x0||x===x1||z===z0||z===z1,t=x===x0||x===x1?z:x,q=lx?Math.min(z-z0,z1-z):Math.min(x-x0,x1-x),h=H+1+Math.round(q*.55),en=lx?x===x0||x===x1:z===z0||z===z1;p(x,y0,z,e?SBRICK:PALE);for(let y=1;y<h;y++)p(x,y0+y,z,e&&(y<=H||en)?(rgkM(t,4)===2&&y%5>1&&y%5<4&&!(x===x0&&z===z0)?GLASS:W(x,y,z)):y%5===0&&y<H-1?BXWD+9:y===3&&rgkM(x,6)===3&&rgkM(z,6)===3?LANTERN:AIR);p(x,y0+h,z,TERRA+2)}for(const[a,b]of dr||[])for(let y=1;y<=3;y++)p(a,y0+y,b,AIR)}
/* 拜占庭小教堂：十字平面、一大圓頂；x 向長 2L+1、寬 2B+1 */
function rgkCh(p,X,Z,L,B,H){const W=(x,y,z)=>y%4===3?TERRA:hash(x,y,z)<.7?SANDSTONE:PALE;for(let x=-L;x<=L;x++)for(let z=-B;z<=B;z++){const e=Math.abs(x)===L||Math.abs(z)===B,cr=Math.abs(x)<=3||Math.abs(z)<=3,h=cr?H+2:H;p(X+x,0,Z+z,(x+z)&1?PALE:BXCO+4);for(let y=1;y<=h;y++)p(X+x,y,Z+z,e?(y>3&&y<6&&rgkM(x+z,4)===0?GLASS:y<4&&x===-L&&Math.abs(z)<1?AIR:W(x,y,z)):y===h?(hash(x,1,z)<.5?GOLDL:BXCO+9):AIR);p(X+x,h+1,Z+z,TERRA+2)}
  for(let y=H+2;y<=H+6;y++)for(let a=-4;a<=4;a++)for(let c=-4;c<=4;c++){const d=Math.hypot(a,c);if(d<=4.3)p(X+a,y,Z+c,d>3.2?(y>H+2&&y<H+6&&(a*c===0||Math.abs(a)===Math.abs(c))?GLASS:W(a,y,c)):AIR)}for(let y=0;y<=3;y++)for(let a=-5;a<=5;a++)for(let c=-5;c<=5;c++){const d=Math.hypot(a,c,y*1.4);if(d<=5&&(d>3.8||y===3))p(X+a,H+7+y,Z+c,TERRA+2)}p.box(X,H+11,Z,X,H+13,Z,GOLDL);p(X,H+12,Z-1,GOLDL);p(X,H+12,Z+1,GOLDL);p(X+L-2,1,Z,PALE);p(X+L-2,2,Z,CANDLE+2);p(X,H+5,Z,CHAIN);p(X,H+4,Z,LANTERN);for(const s of[-1,1])p(X-2,1,Z+s*(B-2),BXWD+2)}
/* 多立克柱 */
const rgkCo=(p,x,z,y0,H,r)=>{for(let y=0;y<H;y++)p.disc(x,y0+y,z,r,rgkMb(x,y>>1,z));p.box(x-1,y0+H,z-1,x+1,y0+H,z+1,PALE)};
/* ---------- 瓦爾拉姆修道院 ---------- 岩柱高 373；以前的人和補給都是用繩網吊上來的 */
RGK.varl=p=>{// 原點 (-430,-380)，y=0 是岩頂
  for(let x=-40;x<=40;x++)for(let z=-40;z<=40;z++){const d=Math.hypot(x,z);if(d<37)p(x,0,z,hash(x,1,z)<.6?PALE:SANDSTONE);else if(d<=39)for(let y=0;y<=3;y++)p(x,y,z,x>-3&&x<3&&z>0&&y?AIR:y===3?((x+z)&1?SANDSTONE:AIR):rgkSt(x,y,z))}
  rgkCh(p,4,-6,10,7,9);rgkHs(p,-30,-12,-24,-8,11,rgkSt,[[-12,-16]]);rgkHs(p,-8,20,-34,-24,10,rgkSt,[[6,-24]]);rgkHs(p,-32,-20,0,20,9,(x,y,z)=>BXCO,[[-20,10]]);rgkHs(p,18,30,10,24,8,rgkSt,[[18,17]]);
  // 懸在崖外的木陽台
  for(let x=-8;x<=20;x++)for(let z=-38;z<=-35;z++){p(x,5,z,BXWD+9);p(x,9,z,TERRA+2);if(z===-38){p(x,6,z,FENCE);if(rgkM(x,4)===0)for(let y=7;y<9;y++)p(x,y,z,LOG)}}for(let x=-6;x<=18;x+=4)for(let i=0;i<4;i++)p(x,4-i,-37+i,LOG);
  // 吊網塔：崖邊的塔樓，旁邊一道升降光柱通到山腳
  const Z0=62;for(let z=36;z<=Z0+2;z++)for(let x=-2;x<=2;x++){p(x,0,z,BXWD+9);for(let y=1;y<=3;y++)p(x,y,z,Math.abs(x)===2&&y===1?FENCE:AIR)}for(let z=40;z<=Z0;z+=4)for(let i=1;i<5;i++)p(0,-i,z,BXWD+9);
  for(let y=1;y<=9;y++)for(let a=-5;a<=5;a++)for(let c=-4;c<=4;c++){const e=Math.abs(a)===5||Math.abs(c)===4;p(a,y,34+c,e?(Math.abs(a)<2&&y<4?AIR:y>5&&y<8&&!a?AIR:rgkSt(a,y,c)):AIR)}for(let a=-6;a<=6;a++)for(let c=-5;c<=5;c++)p(a,10+Math.round((5-Math.abs(c))*.6),34+c,TERRA+2);
  p.box(0,-372,Z0,0,0,Z0,GLIFT);p(0,1,Z0,AIR);for(let y=-373;y<=0;y+=1)if(y%12===0)for(const[a,c]of[[1,0],[-1,0],[0,1]])p(a,y,Z0+c,BXWD+9);for(let y=-371;y<0;y++)for(const a of[-2,2])if(y%2)p(a,y,Z0,CHAIN);for(let x=-3;x<=3;x++)for(let z=Z0-1;z<=Z0+8;z++)for(let y=-373;y<=-368;y++)p(x,y,z,y===-373?PALE:AIR);p.box(0,-372,Z0,0,-366,Z0,GLIFT);p.box(-1,3,Z0,1,3,Z0,BXWD+9);for(const x of[-2,2])p.box(x,1,Z0,x,3,Z0,LOG);
  for(const[x,z]of[[-8,12],[8,16],[-2,22]]){p.box(x,1,z,x,4,z,LOG);p.disc(x,5,z,3,LEAVES);p.disc(x,6,z,2,LEAVES)}p.disc(-14,1,8,2,BXWA+1,1);p(-14,1,8,WATER);p.chest(10,1,-3,4,2);p.chest(-26,1,-20,5,1);p.chest(24,1,20,4,1)};
/* ---------- 聖三一修道院 ---------- 岩柱高約 400；最後一段是鑿在岩壁上的 145 級石階 */
RGK.trin=p=>{// 原點 (-170,-500)；石階繞岩柱往下 145，接到東邊 255 高的岩頂
  for(let x=-24;x<=24;x++)for(let z=-24;z<=24;z++){const d=Math.hypot(x,z);if(d<21)p(x,0,z,hash(x,1,z)<.5?PALE:SANDSTONE);else if(d<=23&&!(x>16&&Math.abs(z)<5))for(let y=0;y<=2;y++)p(x,y,z,rgkSt(x,y,z))}
  rgkCh(p,-4,8,8,5,7);rgkHs(p,-16,10,-16,-7,9,rgkSt,[[-2,-7]]);rgkHs(p,-19,-14,-4,4,6,()=>BXCO,[[-14,0]]);
  const R=31,N=145,ps=[];for(let i=0;i<=N;i++){const t=-(N-i)/R*1.24+.53;ps.push([Math.cos(t)*R,Math.sin(t)*R,-i])}
  // 岩頂到第一級的平台
  const f=ps[0],n=Math.ceil(Math.hypot(f[0],f[1]));
  for(const[x,z,y]of ps)for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++)for(let b=1;b<=5;b++)p(Math.round(x)+a,y+b,Math.round(z)+c,AIR);
  for(const[x,z,y]of ps)for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){p(Math.round(x)+a,y,Math.round(z)+c,PALE);for(let b=1;b<=4;b++)p(Math.round(x)+a,y-b,Math.round(z)+c,rgkRk(x+a|0,y,z+c|0))}
  for(let i=14;i<=n;i++){const x=Math.round(f[0]*i/n),z=Math.round(f[1]*i/n);for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){p(x+a,0,z+c,PALE);for(let b=1;b<=3;b++)p(x+a,b,z+c,AIR)}}
  // 往 255 岩頂的石橋，和下山的吊籃光柱
  const l=ps[N];for(let i=0;i<=34;i++){const x=Math.round(l[0]+(58-l[0])*i/34),z=Math.round(l[1]+(30-l[1])*i/34);for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){p(x+a,-145,z+c,PALE);for(let b=1;b<=4;b++)p(x+a,-145+b,z+c,AIR)}}
  const X=58,Z=72;for(let z=30;z<=Z+2;z++)for(let x=X-1;x<=X+1;x++){p(x,-145,z,BXWD+9);for(let b=1;b<=3;b++)p(x,-145+b,z,AIR)}for(let y=-400;y<=-390;y++)for(let x=X-2;x<=X+2;x++)for(let z=Z-1;z<=Z+4;z++)p(x,y,z,y===-400?PALE:AIR);p.box(X,-399,Z,X,-145,Z,GLIFT);p(X,-144,Z,AIR);
  p.chest(1,1,10,4,2);p.chest(-10,1,-13,5,1);p.chest(12,1,12,4,1)};
/* ---------- 德爾菲阿波羅神廟 ---------- 60.3×23.8，原本 6×15 根柱子，現在立著 6 根 */
RGK.apollo=p=>{// 原點 (380,-368)
  for(let x=-32;x<=32;x++)for(let z=-14;z<=14;z++){const e=Math.max(Math.abs(x)-30,Math.abs(z)-12);if(e>2)continue;for(let y=0;y<=2-Math.max(0,e);y++)p(x,y,z,rgkSt(x,y,z));if(e<=0)p(x,2,z,hash(x,2,z)<.2?GRASS:hash(x,3,z)<.6?PALE:SBRICK)}
  for(let i=0;i<15;i++)for(let j=0;j<6;j++){if(i&&i<14&&j&&j<5)continue;const x=Math.round(-28.5+i*4.07),z=Math.round(-10.5+j*4.2),st=i===14||i===13&&j===5;if(st)rgkCo(p,x,z,3,10,1.2);else{const h=1+(hash(i,5,j)*3|0);p.disc(x,3,z,1.2,rgkMb(x,0,z));for(let y=1;y<h;y++)p.disc(x,3+y,z,1.2,rgkMb(x,y,z))}}for(let z=-10;z<=2;z++)p(29,14,z,PALE);
  for(let x=-20;x<=16;x++)for(const z of[-6,6])if(hash(x,6,z)<.8)p(x,3,z,SBRICK);for(let i=0;i<4;i++)for(let z=-3;z<=3;z++){p(33+i,1-(i>>1),z,PALE)}
  // 雅典人寶庫、蛇柱
  for(let x=-42;x<=-36;x++)for(let z=8;z<=18;z++){const e=x===-42||x===-36||z===8||z===18;p(x,0,z,PALE);for(let y=1;y<=7;y++)p(x,y,z,z===18&&Math.abs(x+39)<2?(Math.abs(x+39)===1?PALE:AIR):e?rgkMb(x,y,z):AIR);p(x,8+Math.round((3-Math.abs(x+39))*.6),z,PALE)}for(let y=1;y<=7;y++)p(39,y,6,y%2?COPG:CU3);p.chest(0,3,0,5,2);p.chest(-39,1,11,5,1)};
/* ---------- 德爾菲劇場 ---------- 35 排石階座位，往下看得到神廟 */
RGK.theat=p=>{// 原點 (380,-430)，觀眾席朝南
  for(let x=-38;x<=38;x++)for(let z=-46;z<=22;z++){const d=Math.hypot(x,z),a=Math.atan2(-z,Math.abs(x));if(d<=9.5){p(x,0,z,d>8.5?PALE:hash(x,1,z)<.6?PALE:SANDSTONE);for(let y=1;y<30;y++)p(x,y,z,AIR)}else if(d<=37&&a>-.18){const s=Math.floor((d-9.5)*.62)+1,rd=rgkM(Math.round(a/(3.1416/7)*100),100)<4+60/d,g=d>26&&d<28;for(let y=-2;y<=s;y++)p(x,y,z,y===s?(g?PALE:rd?SBRICK:hash(x,y,z)<.75?PALE:SANDSTONE):SANDSTONE);for(let y=s+1;y<34;y++)p(x,y,z,AIR)}}
  for(let x=-14;x<=14;x++)for(let z=12;z<=17;z++){p(x,0,z,PALE);if((z===12||z===17||Math.abs(x)===14)&&hash(x,2,z)<.8)p(x,1,z,rgkSt(x,1,z))}p(0,1,13,AIR);p(0,1,12,AIR);p.chest(0,1,0,5,1);p.chest(10,2,-1,5,1)};
/* 雅典娜聖域的圓形神廟（Tholos）：立著三根柱子 */
RGK.tholos=p=>{for(let y=0;y<=2;y++)p.disc(0,y,0,8.5-y*.6,rgkMb(1,y,1));for(let i=0;i<20;i++){const t=i/20*6.283,x=Math.round(Math.cos(t)*6.4),z=Math.round(Math.sin(t)*6.4);if(i<3){for(let y=3;y<=9;y++)p(x,y,z,PALE)}else if(hash(i,1,1)<.7)p(x,3,z,PALE)}for(let i=0;i<=8;i++){const t=i/8*.95,x=Math.round(Math.cos(t)*6.4),z=Math.round(Math.sin(t)*6.4);p(x,10,z,PALE);p(x,11,z,CALCITE)}};
/* ---------- 奧林匹亞宙斯神廟（復原） ---------- 64.1×27.7，6×13 根柱子，裡面是黃金象牙宙斯像 */
RGK.zeus=p=>{// 原點 (-380,380)，正面朝東
  for(let x=-50;x<=60;x++)for(let z=-34;z<=34;z++)if(Math.hypot(x,z)<70)p(x,0,z,hash(x,1,z)<.3?GRASS:hash(x,2,z)<.6?SANDSTONE:SANDSTONE);
  for(let x=-35;x<=35;x++)for(let z=-17;z<=17;z++){const e=Math.max(Math.abs(x)-32,Math.abs(z)-14);for(let y=1;y<=3-Math.max(0,e);y++)p(x,y,z,rgkMb(x,y,z))}
  for(let i=0;i<13;i++)for(let j=0;j<6;j++)if(!(i&&i<12&&j&&j<5))rgkCo(p,-30+i*5,Math.round(-12.5+j*5),4,10,1.3);
  for(let x=-32;x<=32;x++)for(let z=-14;z<=14;z++){const e=Math.abs(x)>=31||Math.abs(z)>=13;if(e){p(x,15,z,PALE);p(x,16,z,rgkM(x+z,4)<2?BXCO+9:rgkM(x+z,4)===2?BXCO:BXCO+4);p(x,17,z,PALE)}else p(x,17,z,BXWD+9);const h=18+Math.round((14-Math.abs(z))*.36);for(let y=18;y<h;y++)p(x,y,z,Math.abs(x)>=31?(Math.abs(x)===32?AIR:BXCO+9):AIR);p(x,h,z,hash(x,1,z)<.7?PALE:CALCITE)}
  for(const s of[-1,1]){for(let z=-9;z<=9;z+=2){const h=Math.max(1,Math.round((12-Math.abs(z))*.33));for(let y=0;y<h;y++)p(s*32,18+y,z,PALE)}p.box(s*32,23,0,s*32,25,0,GOLDL)}
  // 內殿
  for(let x=-22;x<=22;x++)for(let z=-7;z<=7;z++){const e=Math.abs(x)===22||Math.abs(z)===7;for(let y=4;y<=16;y++)p(x,y,z,e?(x===22&&Math.abs(z)<=2&&y<13?AIR:hash(x,y,z)<.8?PALE:BXCO+4):AIR);p(x,3,z,x<-2&&Math.abs(z)<4?BXCO+3:PALE);if(!e&&Math.abs(z)===4&&rgkM(x,5)===0&&x>-20)for(let y=4;y<=15;y++)p(x,y,z,PALE)}
  // 宙斯像：坐像高約 12
  p.box(-20,4,-3,-12,5,3,BXCO+3);p.box(-20,6,-3,-19,13,3,GOLDL);p.box(-18,6,-2,-14,8,2,GOLDL);p.box(-14,6,-2,-13,6,2,PALE);for(const z of[-1,1])p.box(-13,6,z,-13,8,z,PALE);p.box(-18,9,-2,-16,12,2,PALE);p.box(-18,9,-2,-17,10,2,GOLDL);p.box(-17,13,-1,-16,14,1,PALE);p(-16,13,0,BXWD+9);p.box(-17,15,-1,-16,15,1,LEAVES);p.box(-15,10,3,-13,10,3,PALE);p.box(-13,11,3,-13,13,3,GOLDL);p.box(-14,7,-4,-14,15,-4,GOLDL);for(const z of[-5,5])p(-8,4,z,CANDLE+2);
  for(let i=0;i<8;i++)for(let z=-4;z<=4;z++)p(36+i,Math.max(0,3-(i>>1)),z,PALE);
  // 希拉神廟的遺跡、運動場的石拱入口
  for(let i=0;i<9;i++)for(const z of[-31,-25]){const x=-24+i*5,h=2+(hash(i,3,z)*5|0);for(let y=1;y<=h;y++)p.disc(x,y,z,.9,SANDSTONE)}for(let x=48;x<=58;x++)for(let z=-31;z<=-23;z++)for(let y=1;y<=6;y++){const a=Math.abs(z+27);if(a<=1&&y<4)p(x,y,z,AIR);else if(a<=3&&y<=5-(a>2?1:0))p(x,y,z,rgkSt(x,y,z))}
  p.chest(-10,4,5,4,2);p.chest(20,1,-28,5,1);p.chest(25,4,10,4,1)};
/* ---------- 科林斯運河 ---------- 水面寬約 21、岩壁高 79、水深 8；只做中間 400 公尺 */
RGK.canal=p=>{// 原點 (400,400)，y=0 是海面旁的地面，橋面在 79
  for(let z=-26;z<=26;z++)for(let x=-5;x<=5;x++){const X=Math.abs(x);p(x,79,z,X>=4?BXWD+9:ROAD);p(x,80,z,X===5?IRONBLK:AIR);for(let y=81;y<=83;y++)p(x,y,z,AIR);if(X===5&&Math.abs(z)<=14){p(x,81,z,rgkM(z,4)===0?IRONBLK:AIR);const h=Math.abs(rgkM(z+14,8)-4);p(x,78,z,IRONBLK);p(x,74,z,IRONBLK);p(x,74+h,z,BXCO+2)}else if(X===5)p(x,81,z,AIR)}
  // 岸邊的光柱：從崖頂下到水邊小碼頭
  for(let x=24;x<=32;x++)for(let z=-12;z<=-8;z++){p(x,0,z,PALE);for(let y=1;y<=4;y++)p(x,y,z,AIR)}for(let z=-22;z<=-13;z++)for(let y=0;y<=4;y++)for(let x=27;x<=29;x++)p(x,y,z,y===0?PALE:AIR);for(let x=27;x<=29;x++)for(let z=-22;z<=-20;z++)for(let y=79;y<=83;y++)p(x,y,z,y===79?PALE:AIR);p.box(28,1,-21,28,79,-21,GLIFT);p(28,80,-21,AIR);
  // 正在通過的遊輪：長 80、寬 15，兩側只剩幾公尺
  for(let x=-70;x<=10;x++)for(let z=-7;z<=7;z++){const w=x>-8?7-(x+8)*.38:x<-66?5:7,Z=Math.abs(z);if(Z>w)continue;const e=Z>w-1||x===-70;for(let y=-4;y<=3;y++)p(x,y,z,y===3?BXWD+1:e?(y<0?BXCO+9:BXCO):y===-1?BXWD+1:AIR);if(e)p(x,4,z,FENCE);if(x>-62&&x<-14&&Z<=5)for(let y=4;y<=11;y++){const f=(y-4)%4,q=Z===5||x===-61||x===-15;p(x,y,z,y===11?BXCO+1:q?(f===1||f===2?GLASS:BXCO):f===3?BXWD+1:AIR)}}p.box(-40,12,-2,-36,16,2,BXCO+9);for(let y=4;y<=6;y++)p(-15,y,0,AIR);p.lad(-17,4,11,3,1);p(-18,11,3,AIR);
  p.chest(30,1,-9,5,1);p.chest(3,80,-24,5,1)};
const RGKMK=[
 {k:'varl',n:'瓦爾拉姆修道院',h:'373 公尺高的岩柱頂；崖邊吊網塔的光柱通到山腳',u:-430,w:-380,g:RGKG+373,r:38,br:74,lod:2,a:[-2,8]},
 {k:'trin',n:'聖三一修道院',h:'岩柱約 400 公尺高，最後 145 級石階鑿在岩壁上',u:-170,w:-500,g:RGKG+400,r:22,br:98,lod:2,a:[14,0]},
 {k:'apollo',n:'德爾菲阿波羅神廟',h:'沿著聖道之字形往上走；六根柱子還立著',u:380,w:-368,g:RGKG+40,r:36,br:50,lod:2,a:[36,-10]},
 {k:'theat',n:'德爾菲劇場',h:'神廟上方的山坡，坐在最上面一排看山谷',u:380,w:-430,g:RGKG+60,r:38,br:62,lod:2,a:[0,8]},
 {k:'zeus',n:'奧林匹亞宙斯神廟',h:'照考古復原的完整神廟，黃金象牙宙斯像坐在裡面',u:-380,w:380,r:40,br:74,lod:2,a:[50,0]},
 {k:'canal',n:'科林斯運河',h:'站在 79 公尺高的橋上往下看；橋東邊有光柱下到水邊',u:400,w:400,g:RGKG,r:30,br:78,lod:2,a:[0,-24,80]}];
/* 山羊：希臘山坡上到處都是 */
Object.assign(MOBDEF,{rgkgot:{name:'長角山羊',hp:12,w:.6,h:1,speed:1.6,body:0x8a6a4a,drops:[],sound:[380,340],use:rgkPet,mk:({P2,m,mat,mats,pivot,legs,root})=>{const r=mat(0xe8e0d0),k=mat(0x4a3c30);mats.push(r,k);boxM(.4,.42,.85,m,0,.78,0,root);boxM(.36,.12,.7,r,0,.54,0,root);for(const[x,z]of[[-.13,.3],[.13,.3],[-.13,-.3],[.13,-.3]]){const l=pivot(x,.58,z);boxM(.11,.58,.11,k,0,-.29,0,l);legs.push(l)}const h=pivot(0,1,.42);P2.head=h;boxM(.24,.28,.36,m,0,.12,.12,h);boxM(.08,.16,.08,r,0,-.08,.24,h);for(const x of[-.08,.08]){boxM(.06,.3,.06,k,x,.38,.02,h);boxM(.06,.06,.24,k,x,.52,-.1,h)}}}});
Object.assign(BCW,{rgkgot:'真實比例・希臘山城'});TAPFRIEND.add('rgkgot');
function rgkPet(mb){swing();mobSound(mb,1);glowBurst(mb.p.x,mb.p.y+1,mb.p.z,0xffe0a0,6,.6);toast(['山羊嚼著野百里香，抬頭看了你一眼','牠用角輕輕頂了你一下','山羊跳上旁邊的石頭，站得很穩'][Math.random()*3|0]);return true}
function rgkSpw(T,F){const u=P.p.x-THX,w=P.p.z-T.Z,n={};for(const m of mobs)n[m.type]=(n[m.type]||0)+1;const A=Math.random()*6.283,r=14+Math.random()*28,U=Math.floor(u+Math.cos(A)*r),W=Math.floor(w+Math.sin(A)*r),x=THX+U,z=T.Z+W;if(!loadedAt(x,z))return;const y=chunks.get(K(x>>4,z>>4)).hmap[(x&15)+(z&15)*CS],b=getBlock(x,y-1,z);if(!SOLID[b]||b===LEAVES||getBlock(x,y,z)!==AIR||getBlock(x,y+1,z)!==AIR||Math.abs(y-P.p.y)>12)return;const t=F(U,W,b,y);if(!t||(n[t]||0)>=5)return;const m=spawnMob(t,x+.5,y+.05,z+.5);if(m){m.home=[x+.5,y,z+.5];if(t==='villager'){m.prof=PROFS[Math.random()*PROFS.length|0];m.R.mats[0].color.setHex([0xf0ece0,0x2a5ab0,0xb8482a,0x4a6a3a][Math.random()*4|0])}}}
const rgkLoot=()=>[[EMERALD,3,8,.6],[GINGOT,2,6,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]];
const rgkT=thmAdd({k:'meteora1',real:1,H:448,n:'真實比例・梅黛奧拉與古希臘聖地',sn:'月桂葉冠',d:'1 格就是 1 公尺：四百公尺高岩柱上的修道院、德爾菲、奧林匹亞和科林斯運河',in:'西北邊那些直直站著的石頭，頂上真的有人住',R:880,G:RGKG,sp:[-20,-120,.75,-.2],fr:[-17,-116],fb:SANDSTONE,pad:4,col:rgkCol,trees:rgkTrees,marks:RGKMK.filter(m=>RGK[m.k]),
 zone:(u,w)=>u<120&&w<-160?'梅黛奧拉岩柱群':u>150&&w<-240?'德爾菲聖域':u<-200&&w>220?'奧林匹亞':rgkC(u,w)>0?'科林斯運河':u>120&&w>220?'科林斯地峽':'希臘鄉間',
 loot:rgkLoot,spawn(){rgkSpw(rgkT,(u,w,b,y)=>y>RGKG+rgkH(u,w)+2?null:rgkMarks.some(m=>Math.hypot(u-m[0],w-m[1])<m[2])?'villager':b===GRASS?'rgkgot':null)},
 onStamp(n,N){if(n===N){achieve('rgkall');if(survival())thmGive(DIAMOND,6);toast('古希臘聖地走遍了！得到六顆鑽石',true)}},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},T=(c,...q)=>{g.fillStyle=c;g.beginPath();g.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=2)g.lineTo(q[i],q[i+1]);g.fill()};R('#8cc4ec',0,0,120,72);R('#e8f2f8',70,10,30,4);T('#8a8478',6,72,10,24,34,22,40,72);T('#a09888',10,24,16,22,20,72,8,72);T('#7c766c',46,72,49,34,62,32,68,72);R('#d8c8a0',13,14,16,8);T('#b8482a',11,14,21,8,31,14);R('#e8dcc0',50,26,10,6);T('#b8482a',49,26,55,21,61,26);R('#6a8a44',0,62,120,10);for(let i=0;i<6;i++)R('#f0ead8',78+i*6,42,3,20);R('#e8e0c8',75,38,39,4);T('#f0ead8',74,38,94,29,115,38);R('#d8d0b8',74,62,41,3)}});
for(const m of rgkT.marks){m.nf=1;m.build=RGK[m.k]}
{const m={k:'_tho',u:450,w:-281,g:RGKG+12,r:10,br:14,nf:1,build:RGK.tholos};m.T=rgkT;m.done=0;rgkT.all.push(m)}
ACHV.push(['rgkall','岩柱上的僧侶','在真實比例的梅黛奧拉與古希臘聖地，每個地標都到過']);
if(typeof rpFw!=='undefined')rpFw.set(rgkT,rgkFar);
/* ============ 第二張圖：羅德島、林多斯、米克諾斯、克諾索斯（rhodes1） ============ 四座島用海上石堤接起來，水面在 y=G-2 */
const RGKL=[[0,0,180,-320],[0,0,-40,-250],[0,0,-240,245],[0,0,250,190]];
const rgkLd=(u,w)=>{let m=99;for(const[a,b,c,d]of RGKL){const L=(c-a)*(c-a)+(d-b)*(d-b),t=Math.max(0,Math.min(1,((u-a)*(c-a)+(w-b)*(d-b))/L));m=Math.min(m,Math.hypot(u-a-(c-a)*t,w-b-(d-b)*t))}return m};
const rgkIn=(u,w,a,b,c,d)=>Math.min(u-a,b-u,w-c,d-w);
/* 林多斯的岩山：西坡可以走，其他三面是懸崖；頂上海拔 116 */
function rgkLi(u,w){const x=(u-365)/57,z=(w+320)/52,d=Math.pow(x*x*x*x+z*z*z*z,.25),j=(rgkNs(u,w,8)-.5)*.1,a=116*(1-rgkS(1,1.32,d<=1?d:Math.max(1,d+j))),r=Math.max(0,Math.min(116,(u-160)*.79)),b=Math.min(r,u>322?116:r)-Math.max(0,Math.abs(w+320)-26-rgkNs(u,w,14)*10)*1.35;return Math.round(Math.max(a,u<330?b:0,0))}
let rgkQ=0;/* 1 石堤 2 沙灘 3 岩山 */
function rgkI(u,w){rgkQ=0;const n=(rgkNs(u,w,26)-.5)*22,e=Math.max(58-Math.hypot(u,w)+n*.5,rgkIn(u,w,-400,-10,-350,-165)+n*.4,176-Math.hypot(u-300,w+320)+n,rgkIn(u,w,-430,-230,190,385)+(u>-262?0:n*.5),rgkIn(u,w,180,425,170,395)+n*.5);
  if(e>6){let h=0;if(u>120&&w<-150){h=rgkLi(u,w);if(h>3)rgkQ=3}else if(u<-280&&w>200)h=Math.round(7*rgkS(50,28,rgkBx(u,w,-400,-320,285,315)));return h}
  if(rgkLd(u,w)<4.6){rgkQ=1;return 0}rgkQ=2;return Math.max(-10,Math.round(e>0?-2+e/3:-2+e*.35))}
function rgkIc(u,w,set){const G=RGKG,h=rgkI(u,w),q=rgkQ;set(0,BEDROCK);const t=G+h;
  if(q===3){for(let y=1;y<t;y++)set(y,y<G?STONE:rgkRk(u,y,w));set(t,w>-346&&w<-294&&u<312&&Math.abs(w+320+Math.sin(u*.11)*9)<2.6?(hash(u,1,w)<.6?PALE:SBRICK):hash(u>>1,2,w>>1)<.3?GRASS:rgkRk(u,t,w));return}
  for(let y=1;y<t-2;y++)set(y,STONE);for(let y=Math.max(1,t-2);y<t;y++)set(y,q===2?SAND:DIRT);
  if(q===2){set(t,SAND);for(let y=t+1;y<=G-2;y++)set(y,WATER);return}
  if(q===1){for(let y=4;y<t;y++)set(y,SBRICK);const d=rgkLd(u,w);set(t,d>3.4?PALE:hash(u,1,w)<.6?SBRICK:SANDSTONE);return}
  const pv=rgkLd(u,w)<3.5||u<-25&&u>-345&&w>-300&&w<-205||u>-262&&u<-225&&w>195&&w<380||Math.abs(w-300)<2.5&&u>-330&&u<-240;
  if(pv){set(t,u<-200&&w>150?(rgkM(u*7+w*3,11)<3||hash(u,3,w)<.2?BXCO:STONE):hash(u,1,w)<.6?SBRICK:hash(u,2,w)<.5?SANDSTONE:COBBLE);return}
  set(t,hash(u>>2,7,w>>2)<.3?SANDSTONE:GRASS);const f=hash(u,4,w);if(f<.06)set(t+1,f<.008?FLOWER_R:f<.014?FLOWER_Y:TALLGRASS)}
const rgkM2=[[-300,-250,60],[330,-320,96],[-360,300,56],[-240,300,60],[305,285,64],[0,0,14]];
function rgkIt(u,w,put){const q=hash(u,3,w);if(q>.008)return;const h=rgkI(u,w);if(rgkQ||rgkLd(u,w)<8||u<-20&&u>-350&&w>-305&&w<-200||Math.abs(w-300)<7&&u<-230)return;for(const m of rgkM2)if(Math.hypot(u-m[0],w-m[1])<m[2])return;const y=RGKG+h;
  if(q<.003){for(let i=1;i<=9;i++)for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if((i<8&&i>1)||!a&&!b)put(u+a,y+i,w+b,PINE);put(u,y+1,w,LOG,1)}else{for(let i=1;i<=2;i++)put(u,y+i,w,LOG,1);for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)for(let i=0;i<=2;i++)if(a*a+b*b+i*i<6)put(u+a,y+2+i,w+b,LEAVES)}}
const rgkIf=(u,w)=>{const h=rgkI(u,w);return h<-2?[-2,WATER,SAND]:[h,rgkQ===3?STONE:rgkQ===2?SAND:rgkQ===1?PALE:GRASS,rgkQ===3?STONE:SANDSTONE]};
const RGKB={};/* 羅德島的蜂蜜色砂岩 */
const rgkHo=(x,y,z)=>{const h=hash(x,y,z);return h<.88?SANDSTONE:PALE};
/* ---------- 大團長宮 ---------- 80×75，四面圍著中庭；大門兩側是圓塔 */
RGKB.pal=p=>{// 原點 (-300,-250)，大門朝東接騎士團大道
  const X=40,Z=37,I=14,W=rgkHo;
  for(let x=-X;x<=X;x++)for(let z=-Z;z<=Z;z++){const q=Math.min(X-Math.abs(x),Z-Math.abs(z)),t=X-Math.abs(x)<=Z-Math.abs(z)?z:x,ct=q>I;p(x,0,z,ct?((x>>1)+(z>>1)&1?PALE:SBRICK):(x+z)%2?PALE:BXCO+4);
    for(let y=1;y<=20;y++){let b=AIR;if(q<=1)b=y%9>2&&y%9<7&&rgkM(t,7)<2&&y<18?GLASS:W(x,y,z);else if(ct)b=AIR;
      else if(q===I){const m=rgkM(t,6);b=y<9?(m===0||y>6-(m===1||m===5?1:0)&&y>5?W(x,y,z):AIR):y<18?(m===0||y===10||y>15?W(x,y,z):y===9?W(x,y,z):AIR):AIR}
      else if(y===9)b=W(x,y,z);else if(y===18)b=W(x,y,z);
      if(q<=1&&y>18)b=y===20&&rgkM(t,3)===0?AIR:W(x,y,z);if(q===I&&y===18)b=W(x,y,z);if(q===I&&y===19)b=W(x,y,z);p(x,y,z,b)}
    if(!ct&&q>2&&q<I&&rgkM(x,8)===4&&rgkM(z,8)===4){p(x,8,z,LANTERN);p(x,17,z,LANTERN)}}
  // 二樓地上的馬賽克：從科斯島搬來的梅杜莎
  for(let x=-38;x<=-27;x++)for(let z=-10;z<=10;z++){const d=Math.hypot(x+32.5,z);p(x,9,z,d<1.6?BXCO+7:d<2.6?BXCO:d<5.4?((Math.floor(d*2)+Math.floor(Math.atan2(z,x+32.5)*5)&1)?BXCO+3:BXCO):Math.abs(z)>8?BXCO+4:SANDSTONE)}
  // 兩座圓塔和門洞
  for(const s of[-1,1])for(let y=0;y<=26;y++)for(let a=-7;a<=7;a++)for(let c=-7;c<=7;c++){const d=Math.hypot(a,c);if(d>7.3)continue;if(y>=25){if(d>5.8&&(y===25||(a+c)&1))p(X+a,y,s*11+c,W(a,y,c))}else p(X+a,y,s*11+c,d>5.6||y===0||y===24?W(a,y,c):y%8===0?BXWD+9:AIR)}
  for(let x=X-I-1;x<=X+8;x++)for(let z=-3;z<=3;z++)for(let y=0;y<=6;y++)if(y===0)p(x,0,z,PALE);else if(rgkAr(z,y,3,3))p(x,y,z,AIR);
  for(let y=9;y<=13;y++)for(let z=-2;z<=2;z++)p(X+1,y,z,z===0||y===11?BXCO:BXCO+4);
  // 大樓梯：一樓到二樓、二樓到屋頂
  for(const[x0,y0]of[[29,0],[33,9]])for(let i=0;i<9;i++)for(let a=0;a<3;a++){const z=18+i,x=x0+a;for(let y=y0+1;y<=y0+i;y++)p(x,y,z,W(x,y,z));p(x,y0+i+1,z,PALE);for(let y=y0+i+2;y<=y0+i+5;y++)p(x,y,z,AIR)}
  // 大廳家具
  for(let z=-14;z<=14;z+=7)p.box(-36,1,z,-31,1,z+1,BXWD+9);for(const[x,z]of[[-30,-30],[0,-30],[14,30],[-20,30]]){p.box(x-3,10,z,x+3,10,z+1,BXWD+1);p(x,11,z,CANDLE+2)}
  p.disc(0,1,0,3,PALE,1);p(0,1,0,WATER);for(const[x,z]of[[-16,-12],[-16,12],[14,-14],[14,14]]){p.box(x,1,z,x,4,z,LOG);p.disc(x,5,z,2,LEAVES);p(x,6,z,LEAVES)}
  p.chest(-33,10,5,4,2);p.chest(0,1,-30,5,1);p.chest(-30,19,30,4,2)};
/* ---------- 騎士團大道 ---------- 長約 200、寬 6～8；兩側是各國騎士的會館 */
RGKB.ippo=p=>{// 原點 (-140,-250)
  for(let x=-96;x<=98;x++)for(let z=-3;z<=3;z++)p(x,0,z,Math.abs(z)<1?PALE:hash(x,1,z)<.6?COBBLE:STONE);
  const F=[BXCO+9,BXCO+4,BXCO+6,BXCO+7,BXCO+10];
  for(const s of[-1,1])for(let x0=-94,n=0;x0<92;n++){const L=Math.min(15+(hash(x0,s,1)*9|0),94-x0),H=10+(hash(x0,s,2)*4|0),D=15,m=x0+(L>>1),ar=n%2;
    for(let x=x0;x<=x0+L;x++)for(let d=4;d<=D+3;d++){const e=x===x0||x===x0+L||d===4||d===D+3,a=Math.abs(x-m),z=s*d;p(x,0,z,(x+d)&1?PALE:SBRICK);for(let y=1;y<=H;y++){let b=e?rgkHo(x,y,z):y===5?BXWD+9:y===H?PALE:AIR;if(d===4){if(rgkAr(x-m,y,1.5,3))b=AIR;else if(y>6&&y<9&&rgkM(x-x0,4)===2)b=GLASS;else if(y===6)b=PALE;else if(ar&&y<5&&a>3&&a<7&&rgkAr(a-5,y,1.5,2))b=y<4?AIR:b}p(x,y,z,b)}
      if(e&&(d>4||rgkM(x,2)===0))p(x,H+1,z,rgkHo(x,H,z))}
    p(m,5,s*4,F[n%5]);p(m,6,s*3,FENCE);p(m-3,7,s*3,F[(n+s+5)%5]);p(m-3,6,s*3,F[(n+s+5)%5]);p(m+3,4,s*3,LANTERN);
    p(m+3,4,s*9,LANTERN);p.box(m-3,1,s*14,m+1,1,s*14,BXWD+9);if(n%3===1)for(let i=0;i<5;i++){p(x0+3+i,i+1,s*15,BXWD+9);for(let y=i+2;y<=i+5;y++)p(x0+3+i,y,s*15,AIR)}
    x0+=L}
  for(const x of[-40,35])for(let a=0;a<=3;a++)for(let z=-3;z<=3;z++)for(let y=5;y<=9;y++)p(x+a,y,z,rgkAr(z,y,3,5)&&y<7?AIR:y>6&&y<9&&Math.abs(z)<2&&(a===0||a===3)?GLASS:y<9&&y>6&&a%3?AIR:rgkHo(x+a,y,z));
  p.chest(-85,1,12,5,1);p.chest(80,1,-12,5,1)};
/* ---------- 林多斯衛城 ---------- 騎士的城牆圍著希臘化時代的長廊、大階梯和雅典娜神廟 */
RGKB.lind=p=>{// 原點 (365,-320)，y=0 是山頂；從西邊上來
  const pc=(x,z,y0,H)=>{for(let y=0;y<H;y++)p(x,y0+y,z,rgkMb(x,y>>1,z));for(let a=-1;a<=1;a++)p(x,y0+H,z+a,PALE)};
  const D=(x,z)=>Math.pow(Math.pow(x/54,4)+Math.pow(z/49,4),.25);
  for(let x=-54;x<=54;x++)for(let z=-49;z<=49;z++){const d=D(x,z);if(d>1)continue;const gt=x<-40&&Math.abs(z)<=2,k=x>-4?6:0;if(d>.955){for(let y=0;y<=k+7;y++)p(x,y,z,gt&&y&&y<5?AIR:y===k+7?((x+z)&1?rgkHo(x,y,z):AIR):y>k+4&&d<.975?AIR:rgkHo(x,y,z));continue}
    for(let y=0;y<=k;y++)p(x,y,z,y===k?(hash(x,1,z)<.55?PALE:SANDSTONE):SANDSTONE)}
  for(const z of[-6,6])for(let y=0;y<=11;y++)for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++)if(Math.hypot(a,c)<3.4)p(-52+a,y,z+c,y===11&&(a+c)&1?AIR:rgkHo(a,y,c));
  for(let x=-60;x<=-50;x++)for(let z=-2;z<=2;z++){p(x,0,z,PALE);for(let y=1;y<=4;y++)p(x,y,z,AIR)}
  // 長廊：約 87 公尺寬，42 根柱子（正面一排加兩翼）
  for(let z=-43;z<=43;z++)for(let x=-24;x<=-16;x++){if(D(x,z)>.95)continue;p(x,0,z,PALE);const mid=Math.abs(z)<11;if(x===-24&&rgkM(z+43,3)===0)pc(x,z,1,6);if(x===-16&&!mid)for(let y=1;y<=6;y++)p(x,y,z,rgkHo(x,y,z));if(!mid&&Math.abs(z)>27||x<-22)p(x,8,z,PALE)}
  // 大階梯
  for(let i=0;i<12;i++)for(let z=-10;z<=10;z++){const h=Math.ceil((i+1)/2);for(let y=0;y<=h;y++)p(-15+i,y,z,y===h?PALE:SANDSTONE);for(let y=h+1;y<h+6;y++)p(-15+i,y,z,AIR)}for(let x=-4;x<=2;x++)for(let z=-10;z<=10;z++)p(x,6,z,PALE);
  // 山門的柱列
  for(let z=-14;z<=14;z+=4){pc(4,z,7,6);p.box(4,14,z,4,14,Math.min(14,z+3),PALE)}
  // 雅典娜神廟：約 22×8，前後各四根柱子
  for(let x=20;x<=42;x++)for(let z=16;z<=24;z++){const zz=z-20;p(x,6,z,PALE);p(x,7,z,PALE);const c=(x===20||x===42)&&Math.abs(zz)%3===1&&Math.abs(zz)>0,wl=x>23&&x<39&&(Math.abs(zz)===4||x===24||x===38);for(let y=8;y<=13;y++)p(x,y,z,c||wl?(x===24&&!zz&&y<12?AIR:rgkMb(x,y>>1,z)):AIR);if(x>=20&&(x<30||Math.abs(zz)===4)){p(x,14,z,PALE);p(x,15+Math.round((4-Math.abs(zz))*.45),z,TERRA+2);for(let y=15;y<15+Math.round((4-Math.abs(zz))*.45);y++)p(x,y,z,PALE)}}for(let z=18;z<=22;z++)p(19,7,z,PALE);
  for(let z=18;z<=22;z++)p(18,6,z,PALE);p.box(35,8,20,35,11,20,GOLDL);p(35,12,20,PALE);
  // 聖約翰教堂的殘牆
  for(let x=-44;x<=-30;x++)for(let z=22;z<=34;z++){const e=x===-44||x===-30||z===22||z===34;if(e){const h=2+(hash(x>>2,1,z>>2)*5|0);for(let y=1;y<=h;y++)p(x,y,z,x===-44&&Math.abs(z-28)<2?AIR:rgkHo(x,y,z))}}
  p.chest(30,8,20,4,2);p.chest(-37,1,28,5,1);p.chest(44,7,-25,4,1)};
/* 白色方塊屋 */
function rgkWh(p,x,z,a,c,y0,H,D,s=1){for(let i=0;i<=a;i++)for(let k=0;k<=c;k++){const e=!i||i===a||!k||k===c;for(let y=-6;y<=0;y++)p(x+i,y0+y,z+k,y?STONE:BXCO);for(let y=1;y<=H;y++)p(x+i,y0+y,z+k,y===H||y===5&&!e?BXCO:e?(i===a>>1&&(s>0?k===c:!k)&&y<4?(y<4?AIR:D):y%5===3&&rgkM(i+k,4)===2&&(!!i&&i<a||!!k&&k<c)?GLASS:BXCO):AIR);if(e)p(x+i,y0+H+1,z+k,BXCO)}const d=s>0?z+c+1:z-1;p(x+(a>>1)-1,y0+2,d,D);p(x+(a>>1)-1,y0+3,d,D);p(x+(a>>1)+2,y0+1,d,FLOWER_R);p(x+2,y0+4,z+(c>>1),LANTERN)}
/* 林多斯村：山腳的白屋 */
RGKB.vil=p=>{const q=[[-14,30,9,8],[2,34,8,9],[-22,46,10,8],[-2,50,9,8],[-30,-38,9,8],[-12,-42,10,9],[-24,-56,8,8],[-6,-58,9,8]];q.forEach(([x,z,a,c],i)=>rgkWh(p,x,z,a,c,rgkI(170+x+4,-320+z+4),i%3?5:9,BXCO+9,z<0?1:-1))};
/* ---------- 米克諾斯風車 ---------- 白色圓筒、茅草頂、帆桿（真的有十二根，這裡做八根才看得清楚） */
RGKB.mill=p=>{// 原點 (-360,300)，y=0 是小丘頂；五座一排
  for(let n=0;n<5;n++){const X=-36+n*18;for(let y=0;y<=9;y++)p.disc(X,y,0,y===9?4.6:4.3,y===0?SBRICK:BXCO);for(let y=1;y<=8;y++)for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++)if(Math.hypot(a,c)<=3.2)p(X+a,y,c,y===5?BXWD+9:AIR);for(let y=1;y<=3;y++)for(let c=4;c<=5;c++)p(X,y,c,AIR);p(X+1,3,5,BXCO+9);p(X-2,6,4,BXCO+9);
    for(let i=0;i<=4;i++)p.disc(X,10+i,0,4.6-i*1.1,HAYR);p(X,4,0,LANTERN);p.disc(X,1,0,1.2,STONE);
    // 帆輪朝北
    for(let k=0;k<8;k++){const t=k*Math.PI/4;for(let r=1;r<=7;r++)p(X+Math.round(Math.cos(t)*r),10+Math.round(Math.sin(t)*r),-6,r>4&&r<7&&k%2?BXCO:LOG)}p.box(X,10,-6,X,10,-3,LOG)}
  rgkWh(p,-8,14,10,8,0,5,BXCO+9);p.chest(-36,1,-2,5,1);p.chest(36,1,-2,5,1)};
/* ---------- 小威尼斯 ---------- 房子直接蓋在海邊，彩色木陽台伸到水上；旁邊是帕拉波爾蒂阿尼教堂 */
RGKB.ven=p=>{// 原點 (-240,300)，海在東邊
  const C=[BXCO+9,BXCO+4,BXCO+7,BXCO+5,BXCO+8,BXCO+10,BXCO+4,BXCO+9];let z0=-44;
  for(let n=0;n<8;n++){const L=8+(hash(n,3,1)*3|0),H=n%3===1?14:10,c=C[n],W=n%3===2?BXCO+6:BXCO;
    for(let x=-6;x<=8;x++)for(let z=z0;z<=z0+L;z++){const e=x===-6||x===8||z===z0||z===z0+L;for(let y=-9;y<=0;y++)p(x,y,z,y===0?PALE:STONE);for(let y=1;y<=H;y++)p(x,y,z,y===H?BXCO:e?(x===-6&&Math.abs(z-z0-(L>>1))<1&&y<4?AIR:Math.abs(x-1)>6&&y%5===3&&rgkM(z-z0,3)===2&&z<z0+L-1?GLASS:W):y%5===0?BXWD+9:AIR);if(e)p(x,H+1,z,BXCO)}
    for(let y=5;y<H;y+=5)for(let z=z0+1;z<z0+L;z++){for(let x=9;x<=11;x++)p(x,y,z,c);p(11,y+1,z,FENCE);if(z===z0+1||z===z0+L-1)p.box(11,y+1,z,11,y+4,z,c);if(y+5>=H)for(let x=9;x<=11;x++)p(x,y+5,z,TERRA+2);p(9,y+1,z,AIR);if(z===z0+(L>>1))p.box(8,y+1,z,8,y+3,z,AIR)}
    p(1,4,z0+(L>>1),LANTERN);p(-7,2,z0+(L>>1)+1,c);p(-7,3,z0+(L>>1)+1,c);for(let i=0;i<5;i++){p(-3+i,i+1,z0+1,BXWD+9);for(let y=i+2;y<=i+5;y++)p(-3+i,y,z0+1,AIR)}z0+=L}
  // 教堂：幾個圓滾滾的白色小堂疊在一起
  for(const[x,z,r,h]of[[-6,42,6,6],[2,44,5,5],[-2,50,6,5],[-9,50,5,4]])for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++)if(Math.max(Math.abs(a),Math.abs(c))<r-(Math.abs(a)===Math.abs(c)?1:0))for(let y=-6;y<=h;y++)p(x+a,y,z+c,BXCO);
  for(let y=6;y<=13;y++)for(let a=-5;a<=5;a++)for(let c=-5;c<=5;c++){const d=Math.hypot(a,c,Math.max(0,y-8)*1.05);if(d<4.8&&y>5)p(-4+a,y,46+c,BXCO)}p.box(-4,13,46,-4,15,46,BXCO);p(-4,14,45,BXCO);p(-4,14,47,BXCO);
  p.chest(5,1,-40,5,1);p.chest(5,6,-30,5,1)};
/* ---------- 克諾索斯宮殿（復原） ---------- 中庭 50×25；上粗下細的紅柱子、聖牛角、迷宮一樣的房間 */
RGKB.knos=p=>{// 原點 (305,285)，北在 -z
  const col=(x,y0,z,H)=>{for(let y=0;y<H;y++)p(x,y0+y,z,y===0?PALE:y>=H-1?BXCO+3:BXCO+4)},horn=(x,y,z,v)=>{for(let i=-2;i<=2;i++)for(let k=0;k<=(Math.abs(i)===2?3:Math.abs(i)===1?1:0);k++)p(v?x:x+i,y+k,v?z+i:z,PALE)};
  for(let x=-48;x<=48;x++)for(let z=-44;z<=44;z++)p(x,1,z,AIR),p(x,0,z,Math.abs(x)<=12&&Math.abs(z)<=25?((x>>1)+(z>>1)&1?PALE:SBRICK):hash(x,1,z)<.7?SBRICK:PALE);
  const fl=(i,k,s)=>i===3?(k%3===1?2:1):s>0&&(k===4||k===5)?1:1+(hash(i,s,k)*2.4|0);
  for(const s of[-1,1])for(let i=0;i<4;i++)for(let k=0;k<10;k++){const x0=s<0?-45+i*8:13+(3-i)*8,z0=-40+k*8,n=fl(i,k,s),op=hash(i,s+5,k)<.14&&i<3,fr=[BXCO+4,BXCO+6,BXCO+8,SANDSTONE][hash(k,s+3,i)*4|0];
    for(let a=0;a<=8;a++)for(let c=0;c<=8;c++){const x=x0+a,z=z0+c,e=a===0||a===8||c===0||c===8,dr=(a===4||c===4)&&e&&Math.abs(x)<45&&Math.abs(z)<40;for(let f=0;f<n;f++)for(let y=1;y<=5;y++){const Y=f*5+y;p(x,Y,z,y===5?(op&&!e?AIR:e?BXCO+4:SBRICK):e?(dr&&y<4?AIR:f&&y>1&&y<4&&(a%4===2||c%4===2)?AIR:y===2?fr:rgkHo(x,Y,z)):AIR)}if(e&&!op&&(a+c)%2===0&&n>1&&(a===0&&s<0&&!i||a===8&&s>0&&!i))p(x,n*5+1,z,PALE)}
    if(!op)p(x0+2,4,z0+2,LANTERN);if((i+k)%3===0)for(const a of[2,6])col(x0+a,1,z0+6,4)}
  // 面向中庭的柱廊和聖牛角
  for(const s of[-1,1]){for(let z=-24;z<=24;z+=4)col(s*11,1,z,5);for(let z=-25;z<=25;z++){p(s*11,6,z,BXCO+4);p(s*12,6,z,SBRICK)}for(const z of[-20,-4,12])horn(s*11,7,z,1);horn(s*42,6+5*(fl(0,0,s)-1),-36,0)}
  // 王座廳：西側，紅牆和獅鷲
  for(let x=-28;x<=-14;x++)for(let z=-15;z<=-9;z++){const e=x===-28||z===-15||z===-9||x===-14;for(let y=1;y<=5;y++)p(x,y,z,y===5?BXWD+9:e?(x===-14&&z>-14&&z<-10&&y<4||x===-28&&z===-12&&y<4?AIR:y===1?PALE:y===4?BXCO:BXCO+4):AIR)}p.box(-21,1,-14,-21,1,-14,PALE);p(-21,2,-15,PALE);p(-21,3,-15,PALE);for(const d of[-3,3]){p.box(-21+d,2,-15,-20+d,2,-15,BXCO+6);p(-21+(d<0?-2:4),3,-15,BXCO)}for(let x=-26;x<=-16;x+=2)if(x!==-22&&x!==-20)p(x,1,-14,PALE);p(-16,4,-12,LANTERN);p(-25,4,-12,LANTERN);
  // 東側大階梯：上到屋頂
  for(let x=14;x<=20;x++)for(let z=1;z<=7;z++)for(let y=1;y<=8;y++)p(x,y,z,AIR);for(let i=0;i<5;i++)for(let a=0;a<3;a++)for(let y=1;y<=i+1;y++)p(18+a-1,y,2+i,y===i+1?PALE:SBRICK);for(let x=14;x<=20;x++)p(x,5,7,PALE);for(const z of[2,5])col(15,1,z,5);
  // 北門：公牛浮雕的柱廊
  for(let z=-43;z<=-27;z++)for(const x of[-6,6]){for(let y=1;y<=5;y++)p(x,y,z,rgkHo(x,y,z));if(x<0)for(let y=6;y<=10;y++)p(x,y,z,BXCO+4)}for(let z=-42;z<=-28;z+=3)col(-4,6,z,5);for(let z=-43;z<=-27;z++)for(let x=-5;x<=-3;x++){p(x,5,z,SBRICK);p(x,11,z,BXWD+9)}
  for(const[z,y]of[[-38,7],[-37,7],[-36,8],[-35,8],[-34,8],[-33,8],[-36,7],[-35,7],[-34,7],[-33,7],[-32,8],[-32,9],[-31,9],[-38,6],[-33,6]])p(-6,y,z,BXCO+12);p(-6,10,-31,BXCO);
  // 南門的大聖牛角
  for(let i=-5;i<=5;i++)for(let y=1;y<=(Math.abs(i)>3?9-(Math.abs(i)===5?0:2):2);y++)p.box(i,y,36,i,y,37,PALE);
  // 大陶甕
  for(const[x,z]of[[-8,32],[8,32],[9,-30],[9,-34]]){p.disc(x,1,z,1,TERRA+1);p.disc(x,2,z,1.5,TERRA+2);p.disc(x,3,z,1,TERRA+1)}
  p.chest(-18,1,-11,4,2);p.chest(-41,1,-20,5,2);p.chest(39,1,28,5,1)};
const RGKN=[
 {k:'pal',n:'羅德島大團長宮',h:'大門兩側是圓塔；二樓地上有梅杜莎馬賽克，樓梯可以上屋頂',u:-300,w:-250,g:RGKG,r:44,br:60,lod:2,a:[50,0]},
 {k:'ippo',n:'騎士團大道',h:'兩百公尺長的石板路，兩側是各國騎士的會館',u:-140,w:-250,g:RGKG,r:98,br:100,lod:2,a:[90,0]},
 {k:'lind',n:'林多斯衛城',h:'海拔 116 公尺；從西邊的山路一路走上來',u:365,w:-320,g:RGKG+116,r:56,br:76,lod:2,a:[-40,0]},
 {k:'mill',n:'米克諾斯風車',h:'五座白色風車站在小丘上，門都開著',u:-360,w:300,g:RGKG+7,r:44,br:50,lod:2,a:[-27,8]},
 {k:'ven',n:'小威尼斯',h:'彩色陽台伸到海面上，旁邊是圓滾滾的白教堂',u:-240,w:300,g:RGKG,r:48,br:60,lod:2,a:[-12,0]},
 {k:'knos',n:'克諾索斯宮殿',h:'照復原圖蓋的米諾斯宮殿，房間多得像迷宮，找找王座廳',u:305,w:285,g:RGKG,r:52,br:68,lod:2,a:[0,0]}];
const rgkU=thmAdd({k:'rhodes1',real:1,H:192,n:'真實比例・羅德島與愛琴海',sn:'騎士團徽章',d:'1 格就是 1 公尺：騎士的城堡、懸崖上的衛城、白色風車和米諾斯迷宮',in:'四座島用石堤連著，海風裡聽得到風車轉',R:560,G:RGKG,sp:[0,12,.75,-.1],fr:[4,8],fb:PALE,pad:4,col:rgkIc,trees:rgkIt,marks:RGKN.filter(m=>RGKB[m.k]),
 zone:(u,w)=>{const h=rgkI(u,w);return h<-2?'愛琴海':u<-20&&w<-150?'羅德島老城':u>120&&w<-140?'林多斯':u<-200&&w>150?'米克諾斯':u>170&&w>150?'克里特・克諾索斯':'愛琴海石堤'},
 loot:rgkLoot,spawn(){rgkSpw(rgkU,(u,w,b,y)=>y>RGKG+rgkI(u,w)+2||b===WATER?null:b===GRASS||rgkQ===3?'rgkgot':rgkQ===2?null:'villager')},
 onStamp(n,N){if(n===N){achieve('rgksea');if(survival())thmGive(DIAMOND,6);toast('愛琴海四座島都走過了！得到六顆鑽石',true)}},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},T=(c,...q)=>{g.fillStyle=c;g.beginPath();g.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=2)g.lineTo(q[i],q[i+1]);g.fill()};R('#7cc0f0',0,0,120,72);R('#2a6ac0',0,52,120,20);R('#e8d8b0',0,48,120,6);for(const x of[18,46]){R('#ffffff',x-7,28,14,21);T('#b89858',x-9,28,x,16,x+9,28);g.strokeStyle='#5a4428';g.lineWidth=1;for(let i=0;i<6;i++){const a=i*Math.PI/6;g.beginPath();g.moveTo(x-Math.cos(a)*13,26-Math.sin(a)*13);g.lineTo(x+Math.cos(a)*13,26+Math.sin(a)*13);g.stroke()}}R('#d8c090',70,22,42,28);for(let i=0;i<6;i++)R('#d8c090',70+i*8,18,4,5);R('#c8ac78',80,14,8,36);R('#c8ac78',94,14,8,36);R('#5a4428',88,36,6,14)}});
for(const m of rgkU.marks){m.nf=1;m.build=RGKB[m.k]}
{const m={k:'_vil',u:170,w:-320,g:RGKG,r:62,br:66,nf:1,build:RGKB.vil};m.T=rgkU;m.done=0;rgkU.all.push(m)}
ACHV.push(['rgksea','愛琴海的旅人','在真實比例的羅德島與愛琴海，每個地標都到過']);
if(typeof rpFw!=='undefined')rpFw.set(rgkU,rgkIf);
