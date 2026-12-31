'use strict';
/* 真實比例：古埃及當年。1 格 = 1 公尺，都是全盛時期的復原樣貌。尺寸來源、估計、復原想像見 NOTES.md。
   nilean1：蓋到一半的大金字塔、金字塔港口、工人村、上色的卡納克多柱廳、圖坦卡門墓下葬當天、尼羅河船隊（現在的樣子在 realegypt.js）
   nilean2：亞歷山大圖書館與街道、阿瑪納王城、丹德拉神殿、布亨堡壘（燈塔在 realwonders.js） */
const RNLG=20,rnlC=(x,a,b)=>x<a?a:x>b?b:x,rnlS=t=>{t=rnlC(t,0,1);return t*t*(3-2*t)},rnlM=(a,n)=>((a%n)+n)%n,rnlD=(u,w,a,b)=>Math.hypot(u-a,w-b);
const rnlMx=(a,b,c)=>(x,y,z)=>{const e=hash(x>>1,y,z>>1);return e<.72?a:e<.9?b:c},rnlMud=rnlMx(DIRT,DIRT,SANDSTONE),rnlLim=rnlMx(PALE,CALCITE,SANDSTONE),rnlCore=rnlMx(SANDSTONE,PALE,SAND),rnlSt=rnlMx(PALE,SANDSTONE,PALE);
/* 彩色浮雕：一格一像素的埃及人像。k 黑髮 s 紅褐膚 w 白裙 y 金 b 藍 g 綠 r 紅 */
const RNLK={k:BXCO+3,s:TERRA+2,w:BXCO,y:BXCO+6,b:BXCO+9,g:BXCO+7,r:BXCO+4},RNLF=[
 ['.bbb..','.bss..','..s...','ysssss','s.ss.y','..ww..','.wwww.','.wwww.','..s.s.','..s.s.','.ss.ss'],
 ['.yry..','.kss..','..s...','.gggss','.gg...','.gg...','.gg...','.ggg..','.ggg..','..s...','..ss..'],
 ['..w...','.wws..','..s...','.sssss','s.ss..','..yy..','.wwbw.','.wwww.','..s.s.','..s.s.','.ss.ss'],
 ['.k.k..','.kkkk.','..k...','.sssss','s.ss..','..rr..','.rrrr.','..rr..','..s.s.','..s.s.','.ss.ss']];
/* s 沿牆的位置、y 0～10，回傳方塊或 0 */
const rnlFg=(s,y,q)=>{if(y<0||y>10)return 0;const c=rnlM(s,7);return c>5?0:RNLK[RNLF[hash(Math.floor(s/7),q,5)*4|0][10-y][c]]||0};
/* 象形文字帶：直欄裡深淺交錯的小字 */
const rnlGl=(s,y,q)=>{if(rnlM(s,3)===0)return BXCO+9;const e=hash(s,y,q);return e<.3?BXCO+4:e<.5?BXCO+7:e<.62?BXCO+3:0};
/* 內凹簷口的彩色條紋 */
const rnlCv=s=>[BXCO+9,BXCO+6,BXCO+4,BXCO+6,BXCO+7,BXCO+6][rnlM(s,6)];
const rnlPalm=(put,u,w,g,H)=>{for(let y=1;y<=H;y++)put(u,g+y,w,BXWD+24);put(u,g+H+1,w,LEAVES);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]])for(let i=1;i<=(a&&b?2:3);i++)put(u+a*i,g+H+1-(i>2?1:0)-(a&&b&&i>1?1:0),w+b*i,LEAVES)};
/* 船：長 L、寬 B，水面在 Y（最上面一層水），甲板 Y+1。ax=1 船身沿 u，否則沿 w。
   o：r 兩端翹起、cab 艙房 [起,迄]、mast 桅高、sail 帆半寬、oar 每邊幾支槳、pap 紙莎草束船首、c 船身顏色 */
function rnlBo(p,X,Y,Z,L,B,o={}){const q=o.ax?(x,y,z,k)=>p(X+z,y,Z+x,k):(x,y,z,k)=>p(X+x,y,Z+z,k),h=L/2,W=o.c||BXWD+9;
  const hb=i=>B/2*Math.pow(Math.max(0,1-Math.pow(Math.abs(i/h),2.4)),.65),up=i=>{const t=Math.abs(i/h);return t<.55?0:Math.round(Math.pow((t-.55)/.45,2)*(o.r||2))};
  for(let i=-Math.floor(h);i<=h;i++){const b=hb(i),r=up(i),n=Math.floor(b);for(let x=-n;x<=n;x++){const e=Math.abs(x)>=n;q(x,Y+r,i,W);q(x,Y+1+r,i,e?(o.st||BXCO+12):PLANKS);if(!r&&!e)q(x,Y-1,i,W);for(let y=2;y<4;y++)q(x,Y+y+r,i,AIR)}}
  const e0=Math.floor(h);for(const s of[-1,1]){const r=up(e0);for(let k=0;k<(o.pap?5:2);k++)q(0,Y+1+r+k,s*(e0+(o.pap&&k<4?1:0)),o.pap?(k===4?BXCO+6:BXCO+7):W)}
  if(o.cab){const[a,b]=o.cab,c=Math.max(1,Math.floor(B/2)-1);for(let i=a;i<=b;i++)for(let x=-c;x<=c;x++){const e=Math.abs(x)===c||i===a||i===b;for(let y=2;y<=4;y++)q(x,Y+y,i,e&&!(i===a&&x===0&&y<4)?(y===3&&(i+x)%2?BXCO+6:BXCO+4):AIR);q(x,Y+5,i,e?BXCO+9:BXCO)}q(0,Y+4,b-1,LANTERN)}
  if(o.mast){const m=o.mz||0,s=o.sail||0;for(let y=2;y<=o.mast;y++)q(0,Y+y,m,BXWD+8);if(s){const y0=Y+5,y1=Y+o.mast-1;for(let y=y0;y<=y1;y++)for(let x=-s;x<=s;x++)q(x,y,m+1,y===y0||y===y1?BXWD+8:(y-y0)%4===2?BXCO+4:BXCO)}}
  if(o.oar)for(let k=0;k<o.oar;k++){const z=Math.round((k-(o.oar-1)/2)*3);for(const s of[-1,1]){const b=Math.floor(hb(z));q(s*(b+1),Y+1,z,FENCE);q(s*(b+2),Y,z,BXWD+9)}}
  for(const s of[-1,1]){const z=Math.round(h*.78),b=Math.floor(hb(z))+1;for(let y=0;y<=up(z)+2;y++)q(s*b,Y+y,z,FENCE)}}
/* 木橇上的石塊；ax=1 沿 u */
const rnlSl=(p,u,y,w,ax,k=PALE)=>{for(let i=-1;i<=1;i++){p(u+(ax?i:0),y,w+(ax?0:i),BXWD+9);if(i<1)p(u+(ax?i:0),y+1,w+(ax?0:i),k)}};
/* 土磚平房：a、b 半寬，門朝 d（1 南 -1 北），L 地面 */
function rnlHo(p,X,Z,a,b,d,h=3,L=0){for(let x=-a;x<=a;x++)for(let z=-b;z<=b;z++){const e=Math.abs(x)===a||Math.abs(z)===b;p(X+x,L,Z+z,e?rnlMud(x,1,z):SAND);for(let y=1;y<=h;y++)p(X+x,L+y,Z+z,e&&!(z===d*b&&x===0&&y<3)&&!(Math.abs(x)===a&&y===h&&z===0)?rnlMud(X+x,y,Z+z):AIR);p(X+x,L+h+1,Z+z,(x+z)%3?rnlMud(x,9,z):BXWD+9);if(e&&(x+z)%2===0)p(X+x,L+h+2,Z+z,rnlMud(x,8,z))}p(X-a+1,L+1,Z-d*(b-1),VASE);p(X+a-1,L+1,Z-d*(b-1),BARREL);p(X,L+h,Z,LANTERN)}
/* 塔門：沿 w 展開、厚度沿 u。L 半長、t 半厚、H1 高、gw 門半寬、gh 門高、f 正面朝 ±u。中空，牆面往內斜，正面彩色大浮雕 */
function rnlPy(p,U,Z,t,L,H1,gw,gh,f,K=rnlSt){for(let y=1;y<=H1;y++){const s=y*.06,q=y>H1-2?-1:0,e=Math.round(L-s*.8-q),o=Math.max(2,Math.round(t-s*.7-q));for(let w=-e;w<=e;w++){const a=Math.abs(w);if(a<=gw&&y<=gh)continue;if(a<gw+3&&y>gh+3)continue;const in_=a<gw+3?1:0;for(let u=-o;u<=o;u++){const eu=Math.abs(u)>=o;if(!(eu||a>=e-1||y===H1||a<=gw+1&&a>gw||in_&&y>gh))continue;let k=K(U+u,y,w);if(y>H1-2)k=rnlCv(w);else if(y===H1-2)k=BXCO+4;else if(in_&&y>gh)k=y===gh+2&&a<2?BXCO+4:y===gh+2?BXCO+9:BXCO+6;else if(eu&&a>gw+2&&a<e-1){if(y<3)k=y===1?BXCO+3:BXCO+4;else if(y<H1-3){const g=rnlFg(w>>1,(y-4)>>1,(H1+f)|0);if(g)k=g;else if(y>27)k=rnlGl(w,y,2)||k}}p(U+u,y,Z+w,k)}}}for(let u=-t;u<=t;u++)for(let w=-L;w<=L;w++)p(U+u,0,Z+w,PALE)}
/* 旗桿：高 h，頂上兩條旗 */
const rnlMa=(p,u,w,h,f)=>{for(let y=1;y<=h;y++)p(u,y,w,y%9===0?GOLDL:BXWD+16);for(let i=1;i<=4;i++){p(u,h-1,w+i,BXCO+4);p(u,h-2,w+i,BXCO)}p(u,h+1,w,GOLDL)};
/* 坐像（高約 9）：面向 fx、fz */
function rnlSi(p,X,Z,fx,fz,s=1){const b=(a,y,c,d,e,f,k)=>{for(let i=a;i<=d;i++)for(let h=y;h<=e;h++)for(let j=c;j<=f;j++)p(X+(fx?fx*i:j),h,Z+(fz?fz*i:j),k)},K=s?TERRA+2:PALE;b(-2,1,-2,3,1,2,BXCO+3);b(-2,2,-2,0,4,2,BXCO+9);b(-2,2,-1,-2,7,1,BXCO+9);b(0,4,-1,2,4,1,BXCO);b(2,2,-1,2,4,-1,K);b(2,2,1,2,4,1,K);b(3,2,-1,3,2,-1,K);b(3,2,1,3,2,1,K);b(-1,5,-1,0,7,1,K);b(-1,5,-2,0,7,-2,K);b(-1,5,2,0,7,2,K);b(0,7,-1,0,7,1,BXCO+6);b(-1,8,-1,0,9,1,BXCO+9);b(0,8,0,0,9,0,K);b(-1,10,0,0,11,0,BXCO);b(-1,10,-1,-1,10,1,BXCO+4)}
const rnlPB=[-300,-200],rnlPt=[-70,-200],rnlTo=[-80,150],rnlHy=[120,380],rnlTu=[-330,330],rnlFl=[312,-40];
const RNLB1={
 pyr(p){// 大金字塔工地：底 231 見方，蓋到 44 公尺（完工是 146.6）。西側是運石坡道，坡度約 1:5（坡道的樣子是假設）
  const HF=y=>Math.round(115.2*(1-(y-1)/146.6)),T=44;
  for(let y=1;y<=T;y++){const a=HF(y),n=y===T?a+1:a-HF(y+1)+2;for(let i=0;i<n;i++){const x=a-i,K=i<1&&y<T?rnlLim:rnlCore;for(let c=-x;c<=x;c++){p(c,y,x,K(c,y,x));p(c,y,-x,K(c,y,-x));p(x,y,c,K(x,y,c));p(-x,y,c,K(-x,y,c))}}}
  // 還沒鋪完的第 45 層：東北半邊已經排好石塊
  for(let u=-60;u<=78;u++)for(let w=-78;w<=78;w++){if(Math.abs(u-3)<22&&w>-20&&w<32)continue;const e=u*.6-w*.7+9*Math.sin(u/11)+7*Math.sin(w/9);if(e>42&&hash(u>>1,7,w>>1)<.93)p(u,45,w,Math.max(Math.abs(u),Math.abs(w))>=77?rnlLim(u,1,w):rnlCore(u,1,w))}
  // 國王墓室：紅花崗岩牆剛砌好，石棺先放進去，屋頂的大石樑只蓋了一半（內部 11×5×6）
  for(let y=45;y<=50;y++)for(let u=-4;u<=10;u++)for(let w=8;w<=16;w++){const i=u>=-2&&u<=8&&w>=10&&w<=14;p(u,y,w,i||u===7&&w<10&&y<47?AIR:TERRA)}for(let u=-4;u<=2;u++)for(let w=7;w<=17;w++)p(u,51,w,u%2?TERRA:TERRA+3);p.box(-1,45,11,0,45,13,TERRA+3);for(const w of[10,14])p(-2,47,w,GLOW);p(3,44,12,GLOW);p.chest(8,45,14,0,2);
  // 大走廊：從墓室往北一路降到離地 22，兩側石牆一層層內縮；上段還沒封頂
  for(let i=0;i<=42;i++){const w=6-i,f=45-Math.ceil(i/2),t=f+6;for(let u=4;u<=10;u++)for(let y=f-2;y<=Math.min(t+1,T);y++){const c=y-f,op=c>=0&&y<t&&Math.abs(u-7)<=(c<2?1:c<4?1:0);p(u,y,w,op?AIR:PALE)}if(i%3===1&&f+1<T)for(const u of[5,9])p(u,f+1+(i%2),w,GLOW);if(t>=T)for(let u=6;u<=8;u++)for(let y=45;y<=46;y++)p(u,y,w,AIR)}p.box(6,24,-38,8,28,-37,PALE);p.chest(7,24,-36,5,1);p(5,26,-36,GLOW);
  // 運石坡道：貼著西面往北爬
  for(let w=150;w>=-81;w--){const h=Math.min(T,Math.max(0,(150-w)/5)),y0=Math.floor(h),fa=-HF(Math.max(1,y0)),o=fa-14;for(let u=o;u<=fa;u++){p(u,y0,w,w%5===0&&u>o+2&&u<fa-2?BXWD+9:u<=o+1?rnlMud(u,y0,w):hash(u,3,w)<.5?SAND:PALE);if(y0>1)p(u,y0-1,w,rnlCore(u,1,w));if(y0>=T-1)for(let y=1;y<3;y++)p(u,y0+y,w,AIR)}for(let y=0;y<y0;y++){const x=Math.round(o-(y0-y)*.32);p(x,y,w,rnlMud(x,y,w));p(x+1,y,w,rnlMud(x,y,w))}if(w<=-79)for(let y=1;y<y0;y++)for(let u=o;u<=-HF(y);u++)p(u,y,w,rnlMud(u,y,w));if(w%9===0&&w<140){p(o,y0+1,w,BXWD+8);p(o,y0+2,w,BXWD+8)}}
  for(const w of[118,92,64,38,12,-14,-40,-62]){const y=Math.floor((150-w)/5);rnlSl(p,-HF(y)-6,y+2,w,0);p.box(-HF(y)-7,y+1,w-1,-HF(y)-5,y+1,w+1,BXWD+9)}
  // 頂上的工作面：木橇、槓桿架、遮陽棚、水罐、鷹架
  for(const[u,w]of[[-50,-60],[-30,-66],[-58,-30],[-44,20],[-20,50],[20,-40],[-62,56]])rnlSl(p,u,45,w,1);for(const[u,w]of[[-40,-10],[-26,40],[22,20]]){for(const s of[-2,2]){p.box(u,45,w+s,u,49,w+s,BXWD+8)}p.box(u,50,w-2,u,50,w+2,BXWD+8);p.box(u-4,51,w,u+4,51,w,BXWD+8);p.box(u-4,48,w,u-4,50,w,CHAIN);p(u-4,47,w,PALE);p(u+4,50,w,COBBLE)}
  for(const[u,w]of[[-66,-50],[-70,10],[-10,64]]){for(const a of[-3,3])for(const b of[-2,2])p.box(u+a,45,w+b,u+a,47,w+b,BXWD+8);p.box(u-3,48,w-2,u+3,48,w+2,WOOL);p(u,45,w,BARREL);p(u+1,45,w,VASE);p(u+2,47,w,LANTERN)}
  for(let i=0;i<=8;i++)p(78,45+(i>>1),-20+i,i%2?BXWD+9:PALE);
  // 地面的工場：切石、打磨外殼石、木匠棚
  for(let i=0;i<46;i++){const u=-70+(i%12)*15+(hash(i,1,1)*6|0),w=128+(i/12|0)*11+(hash(i,2,1)*4|0);if(Math.abs(u)<5||Math.hypot(u,w)>192)continue;const n=1+hash(i,3,1)*2|0;p.box(u,1,w,u+1+n,n,w+1,rnlLim(i,1,1));if(i%5===0){for(const a of[-1,5])for(const b of[-2,4])p.box(u+a,1,w+b,u+a,3,w+b,BXWD+8);p.box(u-1,4,w-2,u+5,4,w+4,i%2?WOOL:HAYR);p(u+2,3,w+3,LANTERN)}}
  for(let u=-108;u<=4;u++)for(let w=152;w<=156;w++)p(u,0,w,PALE);for(let w=118;w<=156;w++)for(let u=-3;u<=3;u++)p(u,0,w,PALE);p.chest(-20,1,150,5,0);rnlSl(p,-90,1,154,1);rnlSl(p,-60,1,154,1);
  // 往港口的參道
  p.box(116,0,-3,119,0,3,PALE)},
 port(p){// 金字塔港口：水池由運河接到尼羅河。梅勒日誌記載從圖拉把石灰岩運來；水池的形狀和大小是估計
  for(let u=-46;u<=34;u++)for(let w=-41;w<=41;w++){const b=Math.max(Math.abs(u+5)-35,Math.abs(w)-35);if(b<=0&&b>-1||b===1||b===2){if(u>29&&Math.abs(w)<11)continue;for(let y=b===0||b===1?-6:0;y<=0;y++)p(u,y,w,b===2?PALE:rnlLim(u,y,w))}}
  for(const w of[-20,20])for(let i=0;i<4;i++)p.box(-39+i,-3,w-3,-39+i,-i,w+3,PALE);
  rnlBo(p,-22,-2,-18,22,6,{r:2,cab:[5,8]});rnlBo(p,-22,-2,14,22,6,{r:2,cab:[5,8]});rnlBo(p,4,-2,18,22,6,{r:2,mast:12,sail:0,cab:[5,8]});rnlBo(p,54,-2,0,22,6,{ax:1,r:2,mast:13,sail:5,oar:4});
  for(const[X,Z]of[[-22,-18],[-22,14],[4,18],[54,0]])for(const k of[-4,-1,2])for(let a=0;a<2;a++)X===54?p(X+k+a,0,Z,PALE):p(X,0,Z+k+a,PALE);
  p.box(-39,-1,-19,-26,-1,-17,PLANKS);p.box(-39,-1,13,-26,-1,15,PLANKS);for(const u of[-36,-30])for(const w of[-19,-17,13,15])p.box(u,-6,w,u,-2,w,LOG);
  for(let i=0;i<30;i++){const u=-60+(i%5)*4,w=-34+(i/5|0)*13;if(Math.abs(w)<6)continue;p.box(u,1,w,u+1+(i%2),1+(i%3===0?1:0),w+1,rnlLim(i,2,2))}
  for(const[x,z]of[[-52,-48],[-34,-52],[-14,-50],[-52,48],[-32,52],[-10,50],[12,50]])rnlHo(p,x,z,5,4,z<0?1:-1);for(let u=-72;u<=-46;u++)for(let w=-3;w<=3;w++)p(u,0,w,PALE);rnlSl(p,-52,1,0,1);rnlSl(p,-64,1,0,1);
  for(const[u,w]of[[-45,-30],[-45,30],[-45,8],[-45,-8]]){p(u,1,w,BXWD+8);p(u,2,w,LANTERN)}p.chest(-46,1,-14,1,1);p.chest(-22,0,17,4,1)},
 town(p){// 吉薩工人村：烏鴉牆 200×10×10，城門寬 3 高 7；四排長廊宿舍、麵包坊、糧倉、東邊的小屋
  for(let u=-100;u<=100;u++)for(let w=-96;w<=-87;w++)for(let y=0;y<=10;y++){const g=Math.abs(u-40)<=1&&y>=1&&y<=7,s=y>5?1:0;if(w<-96+s||w>-87-s)continue;const e=w<=-95+s||w>=-88-s||y===10||y===0||Math.abs(u)===100||Math.abs(u-40)<4;if(g)p(u,y,w,AIR);else if(e)p(u,y,w,Math.abs(u-40)<=4&&y>7&&y<10?CALCITE:rnlMx(PALE,SANDSTONE,CALCITE)(u,y,w))}
  for(let i=0;i<=10;i++)for(let y=1;y<=i;y++)p.box(-70+i,y,-86,-70+i,y,-85,SANDSTONE);p.box(-59,10,-88,-59,10,-85,SANDSTONE);p.box(-60,11,-88,-58,13,-85,AIR);
  // 長廊宿舍：寬約 5、長 35，一間睡 40 人左右。前面是通鋪、後面是廚房；屋頂是拱形（推測）
  for(let r=0;r<4;r++){const w0=-80+r*40;for(let g=0;g<10;g++){const u0=-62+g*5,ro=(g+r)%4;for(let w=w0;w<=w0+34;w++)for(let x=0;x<=5;x++){const e=x===0||x===5||w===w0||w===w0+34||w===w0+9&&x!==2;for(let y=1;y<=3;y++)p(u0+x,y,w,e&&!(w===w0+34&&x===2&&y<3)?rnlMud(u0+x,y,w):AIR);p(u0+x,0,w,e?rnlMud(x,1,w):SAND);if(ro)p(u0+x,x===0||x===5?4:x===1||x===4?4:5,w,rnlMud(u0+x,5,w));if(ro&&(x===2||x===3)&&(w===w0||w===w0+34))p(u0+x,4,w,rnlMud(x,4,w))}
    for(let w=w0+12;w<w0+31;w+=3){p(u0+4,1,w,BXSL+2);p(u0+4,1,w+1,CARPET);if((w-w0)%6===0)p(u0+1,1,w,BXSL+2)}p(u0+1,1,w0+2,CAMPFIRE);p(u0+4,1,w0+2,VASE);p(u0+4,1,w0+4,BARREL);p(u0+3,3,w0+6,LANTERN);p(u0+3,ro?4:3,w0+20,LANTERN);if(!ro)p(u0+3,3,w0+20,LANTERN)}}
  for(let w=-84;w<=80;w++)for(let u=-9;u<=-5;u++)p(u,0,w,hash(u,2,w)<.4?PALE:SANDSTONE);for(const w0 of[-44,-4,36,76])for(let u=-62;u<=-5;u++)for(let w=w0-1;w<=w0+2;w++)p(u,0,w,hash(u,2,w)<.3?PALE:SANDSTONE);for(let w=-104;w<=-84;w++)for(let u=38;u<=42;u++)p(u,0,w,PALE);for(let u=-9;u<=42;u++)for(let w=-84;w<=-81;w++)p(u,0,w,PALE);
  // 麵包坊：每間兩個和麵槽、一排烤麵包的陶模
  for(let i=0;i<4;i++)for(let j=0;j<5;j++){const X=2+i*10,Z=-74+j*11;for(let x=0;x<=8;x++)for(let z=0;z<=8;z++){const e=x===0||x===8||z===0||z===8;p(X+x,0,Z+z,e?SANDSTONE:SAND);for(let y=1;y<=2;y++)p(X+x,y,Z+z,e&&!(z===8&&x===4)?rnlMud(X+x,y,Z+z):AIR)}for(const x of[1,7])p(X+x,1,Z+1,CAMPFIRE);for(let x=2;x<=6;x++)p(X+x,1,Z+1,x%2?VASE:FURNACE);for(const x of[1,7])p(X+x,1,Z+4,BARREL);if((i+j)%2)for(let x=0;x<=8;x++)for(let z=0;z<=3;z++)p(X+x,3,Z+z,HAYR)}
  // 王室行政區：十座圓錐糧倉
  for(let x=4;x<=46;x++)for(let z=-8;z<=40;z++){const e=x<6||x>44||z<-6||z>38;if(e)for(let y=1;y<=4;y++)p(x,y,z,Math.abs(z-10)<2&&x<6?AIR:rnlMud(x,y,z));p(x,0,z,SAND)}for(let i=0;i<10;i++){const X=13+(i%2)*9,Z=-1+(i>>1)*8;for(let y=1;y<=7;y++){const r=y<4?3:3-(y-3)*.7;p.disc(X,y,Z,r,rnlMud(i,y,1),y<7?Math.max(-1,r-1.2):-1)}p.box(X,1,Z+(i%2?-3:-3),X,2,Z-3,BXWD+9)}rnlHo(p,37,2,6,6,1,4);rnlHo(p,37,28,6,6,-1,4);p.chest(33,1,-3,5,1);
  // 東邊的小屋、西邊 400 平方公尺的大宅
  for(let i=0;i<4;i++)for(let j=0;j<7;j++){const X=56+i*11,Z=-66+j*17+(i%2)*4;if(Math.hypot(X,Z)>112)continue;rnlHo(p,X,Z,3+(hash(i,j,1)*2|0),4+(hash(j,i,2)*3|0),j%2?1:-1,3)}
  for(let x=-92;x<=-72;x++)for(let z=10;z<=30;z++){const e=x===-92||x===-72||z===10||z===30,c=x===-82&&z>16||z===19&&x<-76;p(x,0,z,e?SANDSTONE:PALE);for(let y=1;y<=4;y++)p(x,y,z,e&&!(z===30&&x===-77&&y<3)||c&&!(x===-82&&z===24&&y<3)&&!(z===19&&x===-88&&y<3)?rnlMud(x,y,z):AIR);if(x<-81||z<19)p(x,5,z,(x+z)%3?rnlMud(x,5,z):BXWD+9)}for(const[x,z]of[[-87,25],[-87,14],[-77,14]])p(x,4,z,LANTERN);for(const z of[21,23])p(-91,1,z,BED);p(-74,1,12,BARREL);p(-76,1,20,BXWD+8);p.chest(-90,1,12,5,1);p.chest(-60,1,-77,5,0)},
 hypo(p){// 卡納克多柱廳上色的樣子：103×53、134 根柱（中央 12 根高 21、其餘 15）。正面朝 +u（河）
  for(let u=-46;u<=82;u++)for(let w=-60;w<=60;w++)if(Math.hypot(u,w)<83&&(u<42||Math.abs(w)<14))p(u,0,w,Math.abs(w)<5?PALE:SANDSTONE);
  rnlPy(p,34,0,6,49,30,4,20,1);rnlPy(p,-34,0,5,49,26,3,16,-1);for(const s of[-1,1])for(const w of[16,34])rnlMa(p,42,s*w,38);
  for(const s of[-1,1])for(let u=-29;u<=28;u++)for(let y=1;y<=18;y++){const dr=Math.abs(u+7)<=1&&y<=5;for(let k=0;k<2;k++){const w=s*(51+k);let b=rnlSt(u,y,w);if(y<=2)b=BXCO+3;else if(y===3||y===15)b=BXCO+4;else if(y===16)b=BXCO+9;else if(y>=17)b=k?rnlCv(u):rnlSt(u,y,w);else b=rnlFg(u,y-4,s+k)||(k?rnlSt(u,y,w):BXCO);p(u,y,w,dr?AIR:b)}}
  // 柱子：柱腳白、下端藍綠葉、柱身有國王獻祭的彩色畫面和橫帶；中央是盛開的紙草花、兩側是花苞
  const cs=(u,w,r,h,big)=>{p.disc(u,1,w,r+.9,BXCO);for(let y=2;y<=h;y++){let R=r;if(big&&y>h-5)R=r+[.2,.5,1,1.6,1.9][y-h+4];if(!big&&y>h-4)R=r+[.5,.5,.3,0][y-h+3];p.disc(u,y,w,R,(a,c)=>{const q=Math.round((Math.atan2(c,a)/6.2832+1)*(big?12:8));if(y<(big?6:5))return(q+(y>3?1:0))%2?BXCO+9:BXCO+7;const t=big?h-5:h-4;if(y>t)return big?(q%3===0?BXCO+9:q%3===1?BXCO+7:y===h?BXCO+6:BXCO+4):(q%2?BXCO+7:y===h?BXCO+4:BXCO+8);if(y>=t-1)return[BXCO+4,BXCO+9][t-y];if((y-(big?6:5))%5===0)return q%2?GLOW:BXCO+6;if(big)return rnlFg(q+(u+99)*3,y<11?y-5:y-6,w)||BXCO;return y<10?(q%4===1?(y===6||y===9?BXCO+6:y===7?BXCO+9:BXCO+4):BXCO):q%2?BXCO+9:BXCO})}for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++)p(u+a,h+1,w+c,BXCO+6)};
  for(let i=0;i<6;i++)for(const s of[-1,1])cs(-22+i*9,s*5,1.8,21,1);for(const s of[-1,1])for(let j=0;j<7;j++)for(let i=0;i<9;i++){if(j===0&&(i===0||i===8))continue;cs(-24+i*6,s*(12+j*6),1.3,14,0)}
  // 石樑、天花板（深藍底黃星星）、高窗的石格
  for(const s of[-1,1]){for(let u=-28;u<=28;u++){for(let c=-1;c<=1;c++){p(u,23,s*5+c,rnlGl(u,1,s)||BXCO);p(u,24,s*5+c,BXCO+6)}for(let j=0;j<7;j++)for(let c=-1;c<=1;c++)p(u,16,s*(12+j*6)+c,rnlGl(u,j,s)||BXCO);for(let y=17;y<=24;y++)p(u,y,s*11,rnlM(u+27,9)>2&&y>18&&y<24?(u%2?AIR:PALE):y===24?BXCO+4:rnlFg(u,y-15,3)||BXCO)}}
  for(let u=-28;u<=28;u++)for(let w=-50;w<=50;w++){const a=Math.abs(w),y=a<=11?25:17;if(a===11)p(u,25,w,rnlCv(u));p(u,y,w,rnlM(u,3)===0&&rnlM(a,3)===0?GLOW:(u*3+w*5)%7===0?BXCO+6:BXCO+9);p(u,y+1,w,rnlSt(u,1,w))}
  for(let i=-21;i<=24;i+=9)for(const s of[-1,1]){p(i-3,1,s*9,BRZ1);p(i-3,0,s*2,GLOW)}for(let i=-21;i<=24;i+=12)for(const w of[-45,-33,-21,21,33,45])p(i,0,w,GLOW);for(let i=-27;i<=27;i+=6)for(const s of[-1,1])for(let j=0;j<7;j++)p(i,0,s*(15+j*6),GLOW);
  // 塔門裡的升降光柱通到門樓頂
  p.box(33,1,5,35,3,8,AIR);p.box(34,1,9,34,30,9,GLIFT);p.box(33,1,8,33,3,8,AIR);p.box(33,31,8,35,33,10,AIR);p(34,2,7,LANTERN);
  // 門前的拉美西斯二世坐像、公羊頭獅身像大道
  for(const s of[-1,1])rnlSi(p,47,s*9,1,0);for(let u=54;u<=78;u+=6)for(const s of[-1,1]){const W=s*10;p.box(u-1,1,W-2,u+1,1,W+2,PALE);p.box(u-1,2,W-(s>0?0:2),u+1,3,W+(s>0?2:0),SANDSTONE);p(u,2,W-s*2,SANDSTONE);p(u,4,W-s,CALCITE);p(u,3,W-s,SANDSTONE);p(u,4,W-s*2,BXCO+3);p(u-1,4,W-s,BXCO+6);p(u+1,4,W-s,BXCO+6)}
  p.chest(-26,1,48,1,2);p.chest(26,1,-48,0,1);p.chest(33,31,14,5,1)},
 tut(p){// 圖坦卡門墓（KV62），照公元前 1323 年下葬、封門前的樣子。原點是前室，地面在墓室上方 8 公尺
  const F=-8,rm=(a,y0,c,d,y1,f,K=CALCITE)=>{p.box(a-1,y0-1,c-1,d+1,y1+1,f+1,K);p.box(a,y0,c,d,y1,f,AIR)};
  rm(-4,-9,-10,2,-6,-6,BXCO+6);rm(4,-9,-10,7,-7,-6);rm(-3,F,-4,0,-6,3);rm(-7,-9,0,-5,-7,4);rm(2,F,0,9,-7,1);
  // 入口階梯（原本 16 級）往西下降；走廊長 8、寬 1.7
  for(let i=0;i<9;i++){p.box(9+i,F-1+i,-1,9+i,0,2,PALE);p.box(9+i,F+i,0,9+i,2,1,AIR);p.box(9+i,F-1+i,0,9+i,F-1+i,1,CALCITE)}p.box(1,F,0,1,-7,1,AIR);
  p.box(-4,-9,2,-4,-7,2,AIR);p.box(-1,F,-5,-1,-7,-5,AIR);p.box(3,-9,-7,3,-8,-7,AIR);
  // 墓室壁畫：金黃底。北牆是眼開儀式和奧西里斯，東牆送葬，南牆哈托爾和阿努比斯，西牆 12 隻狒狒
  for(let y=-9;y<=-6;y++){for(let u=-4;u<=2;u++){p(u,y,-11,y===-9?BXCO+3:y===-6?BXCO+9:(u&1)?BXCO+6:y===-7?(u%4===0?BXCO+3:BXCO+9):(u%4===0?BXCO:BXCO+4));if(u!==-1)p(u,y,-5,y===-9?BXCO+3:(u&1)?BXCO+6:y===-7?BXCO+3:BXCO)}for(let w=-10;w<=-6;w++){p(-5,y,w,y===-9?BXCO+3:(w&1)?BXCO+12:BXCO+6);if(!(w===-7&&y<-7))p(3,y,w,y===-9?BXCO+3:y===-7?(w&1?BXCO:TERRA+2):BXCO+6)}}
  // 四層金色神龕（最外層 5.08×3.28×2.75），東側的門打開，看得到石英岩石棺和金棺
  p.box(-3,-9,-9,1,-7,-7,GOLDL);for(let u=-3;u<=1;u+=2)for(const w of[-9,-7])p(u,-8,w,BXCO+9);p.box(-1,-9,-8,1,-8,-8,AIR);p.box(-2,-9,-8,0,-9,-8,BXCO+6);p(-1,-8,-8,GOLDL);p(-2,-8,-8,GLOW);
  // 前室：三張金色獸形床、兩尊黑色守衛像、拆開的戰車、箱子和食物盒
  for(let k=0;k<3;k++){const z=-3+k*2-1;p(-3,F,z,GOLDL);p(-3,F,z+1,GOLDL);p(-3,F+1,z,[BXCO,BARREL,CSAND][k]);p(-3,F+1,z+1,[VASE,BXCO,VASE][k])}for(const u of[-2,0]){p(u,F,-4,BXCO+3);p(u,F+1,-4,GOLDL);p(u,F+2,-4,BXCO+3)}p(0,F,3,GOLDL);p(0,F+1,3,FENCE);p(-1,F,3,LOG);p(-1,F+1,3,GOLDL);p(-3,F,3,CSAND);p.chest(0,F,-2,0,1);
  // 附室：床、籃子、油罐、酒罐；寶庫：阿努比斯神龕、卡諾卜神龕、船模型
  p(-7,-9,0,BED);p(-7,-9,1,GOLDL);p(-7,-8,1,VASE);p(-7,-9,3,BARREL);p(-7,-9,4,VASE);p(-6,-9,4,CSAND);p(-6,-9,0,VASE);p.chest(-7,-9,2,1,1);
  p.box(7,-9,-9,7,-8,-8,GOLDL);p(7,-7,-9,GOLDL);p(5,-9,-9,GOLDL);p(5,-8,-9,BXCO+3);for(const u of[4,6])p(u,-9,-10,BXSL+2);p(4,-9,-6,BXWD+9);p(6,-9,-6,GOLDL);p.chest(7,-9,-6,0,2);
  // 燈：真的墓裡只有油燈，這裡加亮
  for(let u=-3;u<=0;u++)for(let w=-4;w<=3;w++)if((u+w)%2===0)p(u,-5,w,GLOW);for(let u=-4;u<=2;u++)for(let w=-10;w<=-6;w++)if((u+w)%2===0)p(u,-5,w,GLOW);for(let u=4;u<=7;u++)for(let w=-10;w<=-6;w++)if((u+w)%2===0)p(u,-6,w,GLOW);for(let u=-7;u<=-5;u++)for(let w=0;w<=4;w++)if((u+w)%2===0)p(u,-6,w,GLOW);for(let u=2;u<=9;u+=2)p(u,-6,u&2?0:1,GLOW);
  for(const[u,y,w]of[[1,-7,-3],[1,-7,3],[-4,-6,0],[-4,-6,-3],[8,-9,-8],[-8,-8,2],[-2,-8,-11],[1,-8,-11],[2,F-1,-1],[-2,F-1,1],[-5,-8,-8],[-2,-5,-2],[-1,-5,1],[-4,-5,-6],[2,-5,-6],[-4,-5,-10],[2,-5,-10],[-1,-5,-6],[5,-6,-8],[-6,-6,2],[4,-6,0],[8,-6,1]])p(u,y,w,GLOW);
  // 地面：墓口、棚子、工匠小屋、要搬進去的陪葬品
  for(let u=-34;u<=36;u++)for(let w=-34;w<=34;w++)if(Math.hypot(u,w)<36&&hash(u,4,w)<.2&&!(u>7&&u<19&&w>-2&&w<3))p(u,0,w,PALE);for(let u=9;u<=16;u++)for(const w of[-1,2])p(u,1,w,PALE);p.box(8,1,-1,8,2,2,PALE);
  for(let i=0;i<10;i++){const u=20+(i%5)*2,w=-6-(i/5|0)*2;p(u,1,w,[GOLDL,BARREL,VASE,CSAND,BXCO][i%5])}for(const a of[18,30])for(const b of[-10,-4])p.box(a,1,b,a,3,b,BXWD+8);p.box(18,4,-10,30,4,-4,WOOL);p(24,3,-10,BXWD+9);p(24,3,-7,LANTERN);p(24,4,-7,BXWD+9);rnlHo(p,24,14,4,4,-1);rnlHo(p,12,20,4,3,-1);for(const w of[-3,4]){p(19,1,w,BRZ1)}p.chest(28,1,-5,4,0)},
 fleet(p){// 尼羅河船隊：原點在西岸碼頭。胡夫王船 43.6×5.9、龐特遠航船 20.3×4.9、運方尖碑的大駁船（約 63×21，估計）
  for(let w=-80;w<=70;w++)for(let u=-6;u<=1;u++){p(u,0,w,PALE);if(u>-1)for(let y=-7;y<0;y++)p(u,y,w,rnlLim(u,y,w))}const pl=(a,c,d,f)=>{p.box(a,0,c,d,0,f,PLANKS);for(let u=a;u<=d;u+=6)for(let w=c;w<=f;w+=6)p.box(u,-7,w,u,-1,w,LOG)};pl(2,-3,68,2);
  rnlBo(p,12,-2,-28,44,6,{r:4,cab:[2,12],oar:5,pap:1,c:BXWD+9,st:BXCO+6});pl(6,-44,7,-4);
  for(const[u,s]of[[12,5],[26,5]]){rnlBo(p,u,-2,17,20,5,{r:3,mast:10,mz:0,sail:u===12?5:0,oar:5,st:BXCO+9,pap:1});pl(u-6,3,u-5,24)}rnlBo(p,42,-2,17,22,6,{r:2,cab:[4,8]});pl(36,3,37,24);for(const z of[10,13,16])p.box(41,0,z,42,0,z+1,PALE);
  rnlBo(p,46,-2,-40,63,21,{r:3,c:BXWD+9,cab:[24,28]});pl(32,-60,33,-4);p.box(33,0,-42,38,0,-38,PLANKS);for(const X of[42,49]){p.box(X-1,0,-62,X+2,0,-22,BXWD+9);for(let z=-61;z<=-33;z++){const r=z<-58?0:1;p.box(X,1,z,X+r,1+r,z,TERRA)}p(X,1,-62,GOLDL)}
  rnlBo(p,82,-2,24,20,5,{r:3,mast:11,sail:6,oar:5,pap:1,st:BXCO+9});rnlBo(p,92,-2,-14,20,5,{r:3,mast:11,sail:6,oar:5,pap:1,st:BXCO+4});rnlBo(p,76,-2,-22,8,2,{r:1,c:BXCO+7,st:BXCO+6});rnlBo(p,72,-2,44,8,2,{r:1,c:BXCO+7,st:BXCO+6});rnlBo(p,60,-2,56,22,6,{r:2,mast:12,sail:5,cab:[5,8]});
  for(let w=-72;w<=64;w+=17)for(let y=1;y<=2;y++)p(-1,y,w,y<2?BXWD+8:LANTERN);for(let i=0;i<14;i++){const w=-66+i*9;if(Math.abs(w)<6)continue;p(-4,1,w,[BARREL,VASE,GOLDL,CSAND][i%4]);p(-4,1,w+1,[VASE,BARREL,BXCO,VASE][i%4])}
  for(const w of[-60,-36,30,52])rnlHo(p,-16,w,6,5,w<0?1:-1);for(let u=-26;u<=-6;u++)for(let w=-3;w<=3;w++)p(u,0,w,PALE);p.chest(-14,1,-38,5,1);p.chest(12,0,-31,4,2);p.chest(47,0,-34,5,1)}};
/* 地形：西邊是沙漠和高地，東邊是尼羅河。每個地標各有一塊整平的地 */
const RNLO=[[...rnlPB,206,246,28],[...rnlPt,80,110,20],[...rnlTo,148,176,20],[...rnlHy,86,104,20],[...rnlTu,38,74,24]];
const rnlQy=(u,w)=>u>-400&&u<-292&&w>14&&w<76;// 採石場
function rnlH1(u,w){const G=RNLG;let h=G+rnlS((-120-u)/200)*9+1.6*Math.sin(u/45+w/67)+1.3*Math.sin(w/31-u/71);h+=rnlS((Math.hypot(u*.9,w)-520)/90)*(u>250?0:16+9*Math.sin(u/37+w/51));if(u>150)h+=(G-h)*rnlS((u-150)/60);const d=rnlD(u,w,...rnlTu);if(d<190){const v=w-330+.05*(u+330),g=u>-330&&Math.abs(v)<34?1:0;h+=(g?.12:1)*(38+9*Math.sin(u/13)+7*Math.sin(w/17+u/29))*rnlS((d-34)/34)*rnlS((190-d)/80)*(g?1:rnlS((Math.abs(v)-(u>-330?26:-40))/20))}
  for(const[a,b,r0,r1,g]of RNLO){const q=rnlD(u,w,a,b);if(q<r1)h+=(g-h)*rnlS((r1-q)/(r1-r0))}if(rnlQy(u,w)){const m=Math.min(u+400,-292-u,w-14,76-w);h=28-Math.min(3,m/5|0)*3}return Math.round(h)}
const rnlCa=(u,w)=>w>=-210&&w<=-190&&u>=-41&&u<=312||u>=-110&&u<=-40&&w>=-235&&w<=-165;
const rnlR1=(u,w)=>u>-330&&u<150&&Math.abs(w+12-u*.02)<=3&&u<306&&Math.hypot(u,w)<600&&!(u<-40&&w>10)||Math.abs(u-60)<=3&&w>=-20&&w<=300||u>=60&&u<=306&&Math.abs(w+12+(u-60)*.11)<=3||u>=200&&u<=306&&Math.abs(w-380)<=4||Math.abs(w-300)<=3&&u>-290&&u<=62||Math.abs(u+298)<=3&&w>=-48&&w<=-10||Math.abs(w+200)<=3&&u>-186&&u<-135;
function rnlC1(u,w,set){set(0,BEDROCK);const G=RNLG,W=G-2,e=hash(u,3,w);let b=310+(Math.abs(w+40)<96||Math.abs(w+200)<24?0:5*Math.sin(w/40));const rv=u>=b&&u<=b+232;
  if(rv||rnlCa(u,w)){const d=rv?Math.min(u-b,b+232-u):9,f=rv?Math.max(G-9,G-2-(Math.abs(w+40)<90?9:d>>1)):G-6;for(let y=1;y<f;y++)set(y,STONE);set(f,SAND);for(let y=f+1;y<=W;y++)set(y,WATER);return}
  const h=rnlH1(u,w),st=Math.abs(rnlH1(u+1,w)-h)>1||Math.abs(rnlH1(u,w+1)-h)>1;for(let y=1;y<h-2;y++)set(y,y>G+1&&y%6===0?TERRA+1:u<200?SANDSTONE:STONE);const fi=u>190&&!(Math.hypot(u-120,w-380)<100)&&!(u>262&&Math.abs(w+40)<88),rd=rnlR1(u,w);let t=SAND;
  if(rd)t=PALE;else if(rnlQy(u,w))t=rnlM(u,9)===0||rnlM(w,9)===0?SAND:PALE;else if(fi){const x=rnlM(w,34),z=rnlM(u,46);t=x===0?WATER:x===1||x===33||z===0?DIRT:GRASS}else if(st)t=SANDSTONE;else if(u>120&&Math.sin(u/9)+Math.sin(w/8)+e>1.2)t=GRASS;else if(e<.06)t=SANDSTONE;
  set(h-2,t===GRASS||t===DIRT||t===WATER?DIRT:SANDSTONE);set(h-1,t===GRASS||t===DIRT||t===WATER?DIRT:SAND);set(h,t===DIRT?GRASS:t);if(fi&&t===GRASS&&h===G){const c=hash(Math.floor(w/34),5,Math.floor(u/46));if(c<.55)set(h+1,WHEAT0+3);else if(c<.7&&e<.5)set(h+1,e<.25?FLOWER_B:TALLGRASS)}if(rnlQy(u,w)&&t===PALE&&hash(Math.floor(u/9),2,Math.floor(w/9))<.5)for(let y=1;y<4;y++)set(h+y,PALE)}
function rnlT1(u,w,put){if(u<110)return;const e=hash(u,7,w);if(e>.006)return;if(u>=303&&u<310||u>546&&u<560){if(rnlD(u,w,...rnlFl)>84&&!rnlCa(u,w)&&Math.abs(w+200)>16)for(let y=1;y<4;y++)put(u,RNLG+y,w,CANE);return}const x=rnlM(w,34);if(u>300&&u<560||x<3||x>31||rnlR1(u-3,w)||rnlR1(u+3,w)||rnlR1(u,w-3)||rnlR1(u,w+3)||rnlD(u,w,...rnlHy)<92||rnlD(u,w,...rnlFl)<44||Math.abs(w+200)<16||e>(u>190?.0016:.0007))return;rnlPalm(put,u,w,rnlH1(u,w),7+(hash(w,1,u)*4|0))}
const rnlLoot=()=>[[GINGOT,2,6,.6],[EMERALD,3,8,.55],[BREAD,2,4,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]];
/* 當地人：短裙、黑髮；點一下會講自己的工作 */
const RNLSAY={pyr:['「我們這一隊叫『胡夫的朋友』，每一隊都有自己的名字」','「先在沙上潑水，木橇拉起來就輕多了」','「石棺比走道還寬，所以蓋墓室的時候就先放進去了」'],port:['「梅勒的船隊今天又從圖拉載白石頭來了」','「水漲的時候，船可以一路開到高地腳下」'],town:['「麵包、啤酒、還有牛肉，工地吃得不錯」','「一間長廊睡得下四十個人」'],hypo:['「柱子有一百三十四根，光是上色就要好幾年」','「抬頭看，天花板是夜空」'],tut:['「法老走得太突然，墓很小，東西只好疊起來放」','「阿努比斯守著寶庫，腳步放輕一點」'],fleet:['「往南靠北風張帆，往北收帆順著水流走」','「那艘大駁船，一次載得動兩座方尖碑」'],alex:['「船一進港，書就要先送去抄一份」','「這裡的書是一卷一卷的」'],amar:['「王和王后會從窗口丟金項鍊給有功的人」','「阿頓的神殿沒有屋頂，陽光直接照在供桌上」'],dend:['「新年那天，女神像會被抬到屋頂上曬太陽」','「天花板畫著星星和努特女神」'],buhe:['「牆外還有一道深溝，敵人很難靠近」','「從這裡往南，就是庫施的土地」'],_:['「願尼羅河每年都漲得剛剛好」','「天氣好熱，找棵椰棗樹躲一下吧」']};
let rnlSayT=0;MOBDEF.rnlman={name:'古埃及人',hp:20,w:.6,h:1.8,speed:.9,body:0x9a5f3a,drops:[],sound:[330,280],use(mb){swing();mobSound(mb,1);const T=thmAt(),m=T&&T.marks.find(m=>Math.hypot(mb.p.x-THX-m.u,mb.p.z-T.Z-m.w)<(m.br||m.r)),L=m&&RNLSAY[m.k]||RNLSAY._;toast(L[rnlSayT++%L.length]);return true},mk:({P2,m,mat,mats,pivot,legs,root})=>{const s=mat(0xf6f0e0),k=mat(0x14100e),y=mat([0xd8a830,0x2f70b0,0x2f8a60][Math.random()*3|0]);mats.push(s,k,y);for(const q of[-1,1]){const p=pivot(q*.13,.78,0);boxM(.2,.74,.22,m,0,-.4,0,p);boxM(.25,.4,.29,s,0,-.14,0,p);legs.push(p);boxM(.14,.62,.18,m,q*.35,1.06,.03,root)}boxM(.52,.5,.28,m,0,1.2,0,root);boxM(.54,.22,.31,s,0,.88,0,root);boxM(.4,.08,.31,y,0,1.42,0,root);const h=pivot(0,1.47,0);P2.head=h;boxM(.38,.4,.36,m,0,.2,0,h);boxM(.44,.16,.42,k,0,.38,-.01,h);boxM(.44,.34,.14,k,0,.2,-.16,h);for(const q of[-1,1])boxM(.09,.05,.03,k,q*.1,.22,.18,h);return h}};
BCW.rnlman='真實比例・古埃及當年';TAPFRIEND.add('rnlman');
function rnlSpw(T){const u=P.p.x-THX,w=P.p.z-T.Z;let n=0;for(const m of mobs)if(m.type==='rnlman')n++;if(n>=9)return;const near=T.marks.some(m=>rnlD(u,w,m.u,m.w)<(m.br||m.r)+10);if(!near&&n>=3)return;const A=Math.random()*6.283,r=8+Math.random()*24,x=THX+Math.floor(u+Math.cos(A)*r),z=T.Z+Math.floor(w+Math.sin(A)*r);if(!loadedAt(x,z))return;const y=chunks.get(K(x>>4,z>>4)).hmap[(x&15)+(z&15)*CS],b=getBlock(x,y-1,z);if(!SOLID[b]||b===LEAVES||getBlock(x,y,z)!==AIR||getBlock(x,y+1,z)!==AIR||Math.abs(y-P.p.y)>5)return;const m=spawnMob('rnlman',x+.5,y+.05,z+.5);if(m)m.home=[x+.5,y,z+.5]}
const rnlA=thmAdd({k:'nilean1',real:1,H:112,n:'真實比例・古埃及當年',sn:'書記官的泥板',d:'正在蓋的大金字塔、上色的卡納克、滿是寶物的圖坦卡門墓、尼羅河船隊',in:'西邊的大金字塔才蓋到 44 公尺，工人正把石頭拖上坡道',R:640,G:RNLG,sp:[60,-16,1.35,.02],fr:[60,-24],fb:BXCO+9,pad:4,col:rnlC1,trees:rnlT1,
 marks:[{k:'pyr',n:'大金字塔工地',h:'復原：蓋到 44 公尺的大金字塔。沿西邊的坡道可以走上去，看還沒封頂的國王墓室',u:rnlPB[0],w:rnlPB[1],r:150,br:204,g:28,lod:4,a:[0,146]},{k:'port',n:'金字塔港口',h:'復原：從圖拉運來白色石灰岩的船在這裡卸貨',u:rnlPt[0],w:rnlPt[1],r:56,br:80,lod:2,a:[-44,0]},{k:'town',n:'工人村',h:'200 公尺長的烏鴉牆、長廊宿舍、麵包坊和糧倉',u:rnlTo[0],w:rnlTo[1],r:100,br:146,lod:2,a:[-7,0]},{k:'hypo',n:'上色的卡納克多柱廳',h:'復原：134 根彩色石柱和星空天花板，門樓裡有升降光柱',u:rnlHy[0],w:rnlHy[1],r:60,br:86,lod:2,a:[60,0]},{k:'tut',n:'圖坦卡門墓',h:'公元前 1323 年下葬那天，墓室裡堆滿寶物',u:rnlTu[0],w:rnlTu[1],r:22,br:40,g:24,lod:2,a:[21,0]},{k:'fleet',n:'尼羅河船隊',h:'胡夫王船、遠航龐特的帆船、載方尖碑的大駁船',u:rnlFl[0],w:rnlFl[1],r:60,br:106,lod:2,a:[-8,0]}],
 zone:(u,w)=>u>306&&u<546?'尼羅河':rnlQy(u,w)?'採石場':u<-120&&w<120?'吉薩高地':rnlD(u,w,...rnlTu)<190?'帝王谷':u>190?'尼羅河谷農田':'沙漠邊緣',loot:rnlLoot,spawn(){rnlSpw(rnlA)},onStamp(n,N){if(n===N)achieve('rnlall1')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#a8d4f0',0,0,120,72);R('#e2c47c',0,50,120,22);R('#2f80c0',0,62,120,10);for(let i=0;i<9;i++)R(i%2?'#efe3c0':'#e2d2a4',14+i*3,50-i*3,72-i*6,4);R('#b98a50',4,48,10,4);for(let i=0;i<8;i++)R('#b98a50',6+i*4,48-i*3,5,4+i*2);for(const x of[92,100,108]){R('#c0392b',x,24,5,30);R('#2f70b0',x-1,20,7,5);R('#e8c040',x,34,5,2)}R('#7a4a22',30,63,26,3);R('#fff',36,54,14,8)}});
for(const m of rnlA.marks)if(RNLB1[m.k])m.build=RNLB1[m.k];
ACHV.push(['rnlall1','法老的書記官','走遍古埃及當年的工地、神廟、墓室和船隊']);
/* ---------- nilean2：亞歷山大圖書館、卡諾普斯大道、阿瑪納、丹德拉、布亨堡壘 ---------- */
/* 希臘式圓柱（高 h，含柱頭） */
const rnlGc=(p,u,y,w,h,k=CALCITE)=>{p.box(u-1,y,w-1,u+1,y,w+1,PALE);for(let i=1;i<h-1;i++){p(u,y+i,w,k);if(h>9)for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])p(u+a,y+i,w+b,h>14&&(i===4||i===9||i===14)?GLOW:k)}p.box(u-1,y+h-1,w-1,u+1,y+h-1,w+1,CALCITE);if(h<=9)p(u,y+h-2,w,BXCO+6)};
/* 三角形山牆屋頂：a、b 半寬，屋脊沿長的方向（z=1 沿 w） */
const rnlGa=(p,X,Y,Z,a,b,z,K=TERRA)=>{const s=z?a:b,l=z?b:a;for(let i=-s-1;i<=s+1;i++)for(let j=-l-1;j<=l+1;j++){const h=Math.round((s+1-Math.abs(i))*.45),q=(y,k)=>z?p(X+i,Y+y,Z+j,k):p(X+j,Y+y,Z+i,k);q(h,K);if(Math.abs(j)>=l)for(let y=0;y<h;y++)q(y,Math.abs(i)<s-1&&y===1&&h>2&&i%3===0?BXCO+9:CALCITE)}};
/* 書架牆：一格一格的木架，裡面是莎草紙卷 */
const rnlSh=(s,y)=>s%4===0||y%4===0?BXWD+9:[BXCO,CALCITE,BXCO+6,BXWD+1][hash(s,y,7)*4|0];
/* 亞歷山卓的街屋：a、b 半寬，f 層，門朝 d */
function rnlVi(p,X,Z,a,b,f,d,q){const K=[BXCO,CALCITE,SANDSTONE,PALE,BXCO+1][q*97%5|0],H=f*4;for(let x=-a;x<=a;x++)for(let z=-b;z<=b;z++){const e=Math.abs(x)===a||Math.abs(z)===b;p(X+x,0,Z+z,e?PALE:TERRA);for(let y=1;y<=H;y++){const l=(y-1)%4,win=e&&l===2&&(Math.abs(x)===a?rnlM(z,3)===1:rnlM(x,3)===1)&&!(Math.abs(x)===a&&Math.abs(z)===b);if(e)p(X+x,y,Z+z,z===d*b&&Math.abs(x)<=(q<.5?1:0)&&y<4?AIR:y===1?BXCO+4:win?(hash(x,y,z)<.4?LITW:BXWD+1):l===3?SANDSTONE:K);else p(X+x,y,Z+z,l===3?PLANKS:AIR)}p(X+x,H+1,Z+z,q<.6?(e?K:PALE):TERRA);if(e&&q<.6)p(X+x,H+2,Z+z,(x+z)%2?BXWA+3:K)}p(X+a-1,1,Z-d*(b-1),BARREL);p(X-a+1,1,Z-d*(b-1),VASE);p(X,3,Z,LANTERN);p(X-a+1,1,Z,BXWD+9);if(q>=.6)rnlGa(p,X,H+1,Z,a,b,a<b)}
/* 阿頓神殿的磚造供桌 */
const rnlOf=(p,u,w,i)=>{p(u,1,w,BXCO);if(i%3===0)p(u,2,w,[VASE,MELON,PUMPKIN][i%9/3|0])};
const rnlLb=[0,-330],rnlCn=[0,-190],rnlAt=[395,115],rnlKg=[330,-15],rnlDe=[-80,330],rnlBu=[-430,0];
const RNLB2={
 lib(p){// 亞歷山大圖書館與繆斯神殿院：沒有留下平面圖，整座都是想像；只照斯特拉波寫的「散步道、半圓座席、大餐廳」配置
  for(let u=-60;u<=60;u++)for(let w=-49;w<=49;w++)p(u,0,w,(u+w)%7===0?SANDSTONE:PALE);
  // 中庭 57×48：四周柱廊、水池、花園
  for(let u=-28;u<=28;u++)for(let w=-8;w<=40;w++){const m=Math.min(28-Math.abs(u),w+8,40-w);if(m>5)p(u,0,w,Math.abs(u)<3||Math.abs(w-16)<3?PALE:GRASS)}for(let u=-28;u<=28;u++)for(let w=-8;w<=40;w++){const m=Math.min(28-Math.abs(u),w+8,40-w);if(m===5&&(rnlM(u,4)===0&&(w===-3||w===35)||rnlM(w,4)===1&&Math.abs(u)===23))rnlGc(p,u,1,w,7);}
  for(let u=-29;u<=29;u++)for(let w=-9;w<=41;w++){const m=Math.min(28-Math.abs(u),w+8,40-w);if(m<=5){p(u,8,w,m===5?BXCO+9:BXWD+9);p(u,9,w,TERRA);if(m===-1){const dr=w===41&&Math.abs(u)<4||w===-9&&Math.abs(u)<4||Math.abs(u)===29&&Math.abs(w-16)<3;for(let y=1;y<=8;y++)p(u,y,w,dr&&y<7?AIR:y<3?BXCO+4:y===7?BXCO+9:BXCO)}}}
  for(let u=-8;u<=8;u++)for(let w=12;w<=20;w++){const e=Math.abs(u)===8||w===12||w===20;p(u,0,w,e?CALCITE:WATER);p(u,-1,w,PALE);if(e)p(u,1,w,(u+w)%4?AIR:BXCO+4)}for(const[u,w]of[[-16,4],[16,4],[-16,28],[16,28],[-10,28],[10,28],[-10,4],[10,4]]){for(let y=1;y<=4;y++)p(u,y,w,LOG);p.disc(u,5,w,2,LEAVES);p.disc(u,6,w,1,LEAVES)}
  // 書庫大廳 61×34、高 18：兩排柱子，牆上兩層書架，中間是抄寫桌
  for(let u=-31;u<=31;u++)for(let w=-46;w<=-10;w++){const e=Math.abs(u)===31||w===-46||w===-10,i=Math.abs(u)===30||w===-45||w===-11;p(u,0,w,(u>>1)+(w>>1)&1?CALCITE:BXCO+4);for(let y=1;y<=17;y++){const dr=w>=-11&&Math.abs(u)<=3&&y<=8||Math.abs(w+28)<2&&Math.abs(u)>=30&&y<=5;if(e||i)p(u,y,w,dr?AIR:e?(y===16?BXCO+9:y===17?BXCO+4:rnlM(u+w,6)===0?PALE:CALCITE):y<=6||y>=9&&y<=14?rnlSh(Math.abs(u)===30?w:u,y):y===7||y===8?BXCO+9:CALCITE);else p(u,y,w,AIR)}
   const g=Math.min(30-Math.abs(u),w+45,-11-w);if(!e&&!i&&g<=4&&!(Math.abs(u)<=3&&w>-20)&&!(u===26&&w<-22&&w>-33)){p(u,8,w,BXWD+9);if(g===4)p(u,9,w,BXPN+1)}p(u,18,w,rnlM(u,3)===0&&rnlM(w,3)===0?GLOW:BXWD+9)}
  for(const w of[-38,-20])for(let u=-24;u<=24;u+=6)if(!(Math.abs(u)<3&&w>-30))rnlGc(p,u,1,w,17);for(let i=0;i<8;i++)p.box(26,1+i,-32+i+0,27,1+i,-32+i,BXWD+9);for(let i=0;i<8;i++)p.box(26,2+i,-32+i,27,4+i,-32+i,AIR);
  for(const u of[-16,-8,8,16])for(const w of[-32,-28,-24]){p.box(u-1,1,w,u+1,1,w,BXWD+9);p(u,2,w,CANDLE+2);p(u-1,2,w,CARPET)}for(let u=-28;u<=28;u+=7)for(const w of[-44,-12])if(Math.abs(u)>4)p(u,7,w,GLOW);for(let w=-41;w<-14;w+=6)for(const u of[-29,29])p(u,7,w,GLOW);for(let u=-20;u<=20;u+=8)p(u,0,-28,GLOW);
  rnlGa(p,0,19,-28,31,18,0);rnlSi(p,0,-42,0,1,0);p(0,13,-42,GLOW);
  // 西翼：半圓座席（討論用）；東翼：學者一起吃飯的大廳
  for(let u=-60;u<=-32;u++)for(let w=0;w<=32;w++){const d=Math.hypot(u+34,w-16);if(d<=17&&u<-33)for(let y=1;y<=5;y++)p(u,y,w,d>15.4?(y<5?BXCO:BXCO+9):y<=Math.max(0,Math.ceil((d-8)/2.4))?CALCITE:AIR)}rnlGc(p,-33,1,4,7);rnlGc(p,-33,1,28,7);p(-38,1,16,BXCO+6);
  for(let u=33;u<=58;u++)for(let w=0;w<=32;w++){const e=u===33||u===58||w===0||w===32;p(u,0,w,(u+w)&1?CALCITE:BXCO+3);for(let y=1;y<=7;y++)p(u,y,w,e?(u===33&&Math.abs(w-16)<3&&y<5?AIR:y<3?BXCO+4:y===4&&(u+w)%3===0?LITW:BXCO):AIR);p(u,8,w,rnlM(u,4)===0&&rnlM(w,4)===0?GLOW:BXWD+9)}rnlGa(p,45,9,16,12,16,1);for(const w of[6,11,21,26])for(const u of[40,46,52]){p(u,1,w,BXWD+9);p(u+1,1,w,BXWD+9);p(u,2,w,VASE);p(u+1,2,w,CANDLE+1);p(u,1,w-1,BXCO+4);p(u+1,1,w-1,BXCO+4)}for(let w=14;w<=18;w++)for(let u=30;u<=33;u++)p(u,0,w,PALE);for(let u=29;u<=33;u++)for(let w=14;w<=18;w++)for(let y=1;y<4;y++)p(u,y,w,AIR);
  // 正門與門前的雕像
  for(const u of[-8,-3,3,8])rnlGc(p,u,1,45,10);p.box(-10,11,42,10,11,47,CALCITE);rnlGa(p,0,12,44,10,2,0);for(const s of[-1,1])rnlSi(p,s*16,45,0,1,0);for(const[u,w]of[[-54,-30],[-44,-38],[44,-38],[54,-30],[-50,42],[50,42]]){for(let y=1;y<=5;y++)p(u,y,w,LOG);p.disc(u,6,w,2,LEAVES);p.disc(u,7,w,1,LEAVES)}
  p.chest(-28,1,-26,1,2);p.chest(28,9,-40,0,1);p.chest(56,1,30,0,1)},
 can(p){// 卡諾普斯大道：寬約 30 的東西向主街，兩側柱廊；兩頭是太陽門和月亮門。街屋是想像
  for(let u=-121;u<=121;u++)for(let w=-46;w<=46;w++){if(Math.hypot(u,w)>129)continue;const a=Math.abs(w);p(u,0,w,a===7&&rnlM(u,9)<6||Math.abs(a-4)===0&&hash(u,1,w)<.5?SANDSTONE:a<=20||Math.abs(u)<=7?PALE:SAND);for(let y=1;y<3;y++)p(u,y,w,AIR)}
  for(let w=-92;w<=-41;w++)for(let u=-7;u<=7;u++)p(u,0,w,PALE);
  for(const s of[-1,1]){for(let u=-108;u<=108;u+=4)if(Math.abs(u)>9)rnlGc(p,u,1,s*16,8);for(let u=-109;u<=109;u++)if(Math.abs(u)>8){for(let w=15;w<=20;w++){p(u,9,s*w,w===15?BXCO+9:BXWD+9);p(u,10,s*w,TERRA)}if(rnlM(u,8)===0)p(u,8,s*18,LANTERN)}
   for(let i=0;i<12;i++){const X=(i-5.5)*17.5;if(Math.abs(X)<12)continue;const q=hash(i,s+2,9),a=7,b=8+(q*3|0);rnlVi(p,Math.round(X),s*(22+b),a,b,2+(q*2.9|0),-s,q);if(Math.abs(X)<100){const g=hash(i,s+5,3),c=7+(g*4|0);rnlVi(p,Math.round(X),s*(47+c),6,c,1+(g*2.9|0),i&1?s:-s,g)}}
   // 街上的水渠、樹、攤位
   for(let u=-100;u<=100;u+=10)if(Math.abs(u)>12){for(let y=1;y<=4;y++)p(u,y,s*12,LOG);p.disc(u,5,s*12,2,LEAVES);p(u,6,s*12,LEAVES)}for(let u=-95;u<=95;u+=20){if(Math.abs(u)<14)continue;p.box(u-1,1,s*10,u+2,1,s*10,BXWD+9);for(const a of[-1,2])p.box(u+a,2,s*9,u+a,3,s*9,BXWD+8);p.box(u-1,4,s*9-1,u+2,4,s*9+1,u%40===5?BXCO+4:WOOL);p(u,2,s*10,VASE);p(u+1,2,s*10,[MELON,PUMPKIN,VASE][rnlM(u,3)])}}
  // 十字路口的四柱紀念亭
  for(const a of[-7,7])for(const b of[-7,7]){p.box(a-2,1,b-2,a+2,3,b+2,PALE);p.box(a-1,4,b-1,a+1,12,b+1,CALCITE);p.box(a-2,13,b-2,a+2,14,b+2,PALE);p(a,15,b,GOLDL);p(a,16,b,GOLDL);p(a,17,b,BRZ1)}
  // 太陽門、月亮門：門樓裡的升降光柱通到頂上
  for(const s of[-1,1]){const U=s*114;for(let w=-22;w<=22;w++)for(let u=-3;u<=3;u++){const a=Math.abs(w);for(let y=1;y<=15;y++){const op=a<=6&&y<=9-(a>4?1:0)||a>=11&&a<=14&&y<=6,e=Math.abs(u)===3||y===15||a===22||a===7||a===10||a===15||y===10||a>=11&&a<=14&&y===7;if(op)p(U+u,y,w,AIR);else if(e)p(U+u,y,w,y===11?BXCO+9:y===14||y===1?BXCO+4:rnlM(w,4)===0?CALCITE:PALE)}p(U+u,0,w,PALE);if(Math.abs(u)===3)p(U+u,16,w,w&1?PALE:BXWA+3)}p.disc(U-s*4,12,0,0,GOLDL);for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const d=Math.hypot(a,b);if(d<2.5&&!(s<0&&Math.hypot(a-1,b)<1.6))p(U-s*4,12+b,a,GOLDL)}p.box(U,1,8,U,15,8,GLIFT);p.box(U-1,1,7,U+1,3,7,AIR);p.box(U,1,9,U,3,9,PALE);p(U+1,5,8,GLOW)}
  p.chest(114,16,-10,5,2);p.chest(-60,1,18,1,0);p.chest(-112,16,-14,5,1)},
 aten(p){// 阿瑪納小阿頓神殿：圍牆 191×111，三進院子各有一對磚造塔門，沒有屋頂。正面朝 −u（河和王家大道）
  const Wl=rnlMx(BXCO,CALCITE,BXCO);for(let u=-95;u<=95;u++)for(let w=-55;w<=55;w++){const e=Math.max(Math.abs(u)-95,Math.abs(w)-55);if(e>-3){if(Math.abs(w)<=3&&u<0)continue;for(let y=1;y<=6;y++)if(e===0||e===-2||y===6)p(u,y,w,Wl(u,y,w))}else p(u,0,w,Math.abs(w)<4?PALE:SAND)}for(let u=-90;u<=90;u+=20)for(const s of[-1,1])p.box(u,1,s*56-(s<0?1:0),u+4,7,s*56+(s>0?1:0),BXCO);
  for(const[U,H1]of[[-93,12],[-30,11],[32,11]]){rnlPy(p,U,0,5,23,H1,3,H1,-1,Wl);for(const s of[-1,1])for(const w of[9,17])rnlMa(p,U-6,s*w,H1+7);if(U>-90)for(let w=-55;w<=55;w++)if(Math.abs(w)>22&&!(Math.abs(Math.abs(w)-38)<2))for(let y=1;y<=5;y++)p(U,y,w,Wl(U,y,w))}
  // 第一院：中央磚造大平台（有坡道），兩側 106 張供桌
  for(let i=0;i<=3;i++)p.box(-72+i,i,-3,-72+i,i,3,PALE);p.box(-68,1,-7,-52,3,7,BXCO);for(let u=-68;u<=-52;u++)for(let w=-7;w<=7;w++)p(u,3,w,PALE);p.box(-62,4,-2,-58,4,2,CALCITE);for(const[a,b]of[[-61,-1],[-59,1],[-61,1],[-59,-1],[-60,0]])p(a,5,b,a===-60?BRZ1:[VASE,MELON,PUMPKIN,VASE][(a+b+100)%4]);let n=0;for(const s of[-1,1])for(let i=0;i<53;i++)rnlOf(p,-84+(i%9)*5+(i%9>7?1:0),s*(16+(i/9|0)*5),n++);
  // 第二院：祭司的房子和倉庫
  rnlHo(p,0,30,8,7,-1,4);rnlHo(p,10,-34,9,6,1,4);for(let i=0;i<10;i++)rnlOf(p,-20+i*4,-10,i),rnlOf(p,-20+i*4,10,i);
  // 第三院：石造聖所，前面兩側各四根大柱，裡面都是供桌；外面種樹
  for(let u=48;u<=86;u++)for(let w=-17;w<=17;w++){const e=u===48||u===86||Math.abs(w)===17||u===66&&Math.abs(w)>3;p(u,0,w,PALE);if(e&&!(u===48&&Math.abs(w)<4))for(let y=1;y<=8;y++)p(u,y,w,y===8?rnlCv(u+w):rnlFg(Math.abs(w)===17?u:w,y+3,6)||BXCO)}for(const s of[-1,1])for(const u of[41,45])for(const w of[6,12]){p.disc(u,1,s*w,1.4,PALE);for(let y=2;y<=9;y++)p.disc(u,y,s*w,y>7?1.6:1,(a,c)=>y>6?(a+c&1?BXCO+7:BXCO+9):y===6?BXCO+4:BXCO);p.box(u-1,10,s*w-1,u+1,10,s*w+1,BXCO+6)}for(let u=52;u<=82;u+=3)for(const s of[-1,1])for(const w of[7,11,14])if(Math.abs(u-66)>1)rnlOf(p,u,s*w,n++);p.box(76,1,-3,81,2,3,CALCITE);p.box(74,1,-1,75,1,1,CALCITE);p(79,3,0,BRZ1);for(const w of[-2,2])p(78,3,w,GOLDL);
  // 聖所後牆：阿頓日輪，光芒往下伸
  for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)if(Math.hypot(a,b)<3.2)p(85,10+b,a,GOLDL);p.box(86,9,-4,86,13,4,BXCO);for(let i=-3;i<=3;i++)for(let y=2;y<=6;y++)p(85,y,Math.round(i*(1+(7-y)*.35)),BXCO+6);for(const[u,w]of[[56,28],[66,30],[76,28],[86,30],[56,-28],[66,-30],[76,-28],[86,-30]]){for(let y=1;y<=4;y++)p(u,y,w,LOG);p.disc(u,5,w,2,LEAVES);p.disc(u,6,w,1,LEAVES)}
  p.chest(82,1,-12,5,2);p.chest(6,1,27,4,1)},
 king(p){// 阿瑪納王居、王家大道和天橋：王居圍牆 138×120，天橋寬 9、下面兩個磚墩；西邊是大王宮的一角（全長 580 以上，只做 56×96）
  const Wl=rnlMx(BXCO,CALCITE,BXCO);for(let u=-50;u<=-31;u++)for(let w=-116;w<=116;w++)if(Math.hypot(u,w)<126)p(u,0,w,hash(u,1,w)<.15?SANDSTONE:PALE);
  // 天橋：路面離地 7；兩端在王宮和王居裡面用坡道下來
  for(let u=-54;u<=-26;u++)for(let w=6;w<=14;w++){const pr=u===-46||u===-45||u===-36||u===-35||u<=-51||u>=-30,e=w===6||w===14;for(let y=1;y<=6;y++)if(pr||y===6)p(u,y,w,y===6&&!pr?BXWD+9:Wl(u,y,w));p(u,7,w,PALE);if(e){p(u,8,w,BXCO);p(u,9,w,rnlM(u,4)===0?BXCO+4:u>-44&&u<-37?AIR:BXCO);if(u<=-51||u>=-30||Math.abs(u+40)<=4)p(u,10,w,rnlM(u,4)===0?BXCO+4:Math.abs(u+40)<4?AIR:BXCO)}else for(let y=8;y<=11;y++)p(u,y,w,AIR);if(Math.abs(u+40)<=4)p(u,12,w,rnlCv(u));if(Math.abs(u+40)===4&&e)p(u,11,w,BXCO+4);if(Math.abs(u+40)<4&&e)p(u,11,w,u===-40?GOLDL:BXCO+9)}
  for(let i=0;i<=6;i++)for(const[u]of[[-25+i*2],[-55-i*2-1]])for(let k=0;k<2;k++)p.box(u+k,0,7,u+k,7-i-(0),13,PALE);
  // 王居：花園、倉庫、住處；柱廳地面畫著水池和蘆葦
  for(let u=-28;u<=108;u++)for(let w=-60;w<=60;w++){const e=Math.max(-28-u,u-108,Math.abs(w)-60);if(e>-2){if(u<0&&w>5&&w<15||u<0&&Math.abs(w+30)<3)continue;for(let y=1;y<=6;y++)p(u,y,w,Wl(u,y,w))}else if(u<46&&w>-20&&w<52&&!(w>5&&w<15&&u<-10))p(u,0,w,Math.abs(w-32)<2||Math.abs(u-20)<2||w<5||u<-11?PALE:GRASS)}
  for(let u=-6;u<=12;u++)for(let w=36;w<=46;w++){const e=u===-6||u===12||w===36||w===46;p(u,0,w,e?PALE:WATER);p(u,-1,w,PALE)}for(let i=0;i<24;i++){const u=-8+(i%8)*7,w=[18,26,50][i/8|0];if(Math.abs(u-20)<3||u>44)continue;for(let y=1;y<=4;y++)p(u,y,w,BXWD+24);p.disc(u,5,w,2,LEAVES);p(u,6,w,LEAVES)}
  for(let u=48;u<=84;u++)for(let w=-14;w<=20;w++){const e=u===48||u===84||w===-14||w===20||(u===60||u===74)&&!(Math.abs(w-3)<2)||w===-4&&u>74||w===10&&u>74,hall=u>60&&u<74;p(u,0,w,hall?(Math.abs(w-3)<2?PALE:hash(u>>1,3,w>>1)<.16?BXCO+7:BXCO+8):PALE);for(let y=1;y<=7;y++){const dr=(u===48)&&Math.abs(w-3)<2&&y<4||w===-4&&u===78&&y<3||w===10&&u===78&&y<3;p(u,y,w,e&&!dr?(y<3?BXCO+(rnlM(u+w,2)?9:6):y===7?rnlCv(u+w):rnlFg(u+w,y+2,8)||BXCO):AIR)}p(u,8,w,rnlM(u,3)===0&&rnlM(w,3)===0?GLOW:BXCO);if(e)p(u,9,w,BXCO)}for(const u of[64,70])for(const w of[-10,-4,10,16]){for(let y=1;y<=7;y++)p(u,y,w,y>5?BXCO+7:y===5?BXCO+6:BXCO+4)}p.box(70,1,2,71,1,4,CALCITE);p(71,2,3,GOLDL);p(71,3,3,GOLDL);p(82,1,-10,BED);p(82,1,-8,GOLDL);p(80,1,16,BXWD+9);p(80,2,16,VASE);
  for(let r=0;r<2;r++)for(let i=0;i<9;i++){const X=26+i*8,Z=-50+r*16;for(let x=0;x<=8;x++)for(let z=0;z<=13;z++){const e=x===0||x===8||z===0||z===13;for(let y=1;y<=4;y++)p(X+x,y,Z+z,e?(z===(r?0:13)&&x===4&&y<3?AIR:rnlMud(X+x,y,Z+z)):AIR);p(X+x,5,Z+z,rnlMud(x,5,z))}for(let k=2;k<12;k+=2){p(X+2,1,Z+k,VASE);p(X+6,1,Z+k,BARREL)}p(X+4,4,Z+6,LANTERN)}
  // 大王宮的一角：阿肯那頓巨像庭院（立像約 5 公尺，配置是示意）
  for(let u=-108;u<=-52;u++)for(let w=-46;w<=50;w++){if(Math.hypot(u,w)>124)continue;const e=u===-52||u===-53||w===-46||w===50||u===-108;p(u,0,w,PALE);if(e&&!(u>=-53&&(w>5&&w<15||Math.abs(w+30)<3)))for(let y=1;y<=7;y++)p(u,y,w,y===7?rnlCv(u+w):y<3?BXCO+9:Wl(u,y,w))}for(let w=-40;w<=44;w+=7)for(const u of[-100,-78]){if(w>5&&w<15&&u>-80)continue;p.box(u-1,1,w-1,u+1,1,w+1,BXCO+3);p.box(u,2,w-1,u,3,w+1,TERRA+2);p.box(u,4,w-1,u,4,w+1,BXCO);p.box(u,5,w,u,6,w,TERRA+2);for(const c of[-1,1])p(u,5,w+c,TERRA+2);p(u,7,w,TERRA+2);p(u,8,w,BXCO+6);p(u,9,w,BXCO+4)}for(let u=-96;u<=-82;u++)for(let w=-20;w<=20;w++){const e=u===-96||u===-82||Math.abs(w)===20;p(u,0,w,e?CALCITE:WATER);p(u,-1,w,PALE)}
  for(const w of[-80,-60,-20,30,60,90])for(const u of[-49,-32]){p(u,1,w,BXWD+8);p(u,2,w,LANTERN)}p.chest(-40,8,11,5,1);p.chest(82,1,18,0,2);p.chest(30,1,-47,5,1)},
 dend(p){// 丹德拉哈托爾神殿：圍牆約 280 見方、厚約 10；神殿長 81、寬 35（前廳 43）、前廳高 18。正面朝北（−w）
  for(let i=-140;i<=140;i++)for(let t=0;t<9;t++){const h=10+Math.round(Math.sin(i/9)*.8);for(const[u,w]of[[i,140-t],[i,-140+t],[140-t,i],[-140+t,i]]){if(w<-130&&Math.abs(u)<=9)continue;const e=t===0||t===8||Math.abs(i)>=139;for(let y=0;y<=h;y++)if(e||y===h)p(u,y,w,rnlMud(u,y,w));if(t===0&&i%2===0)p(u,h+1,w,rnlMud(u,1,w))}}
  // 北門（圖密善門）與參道
  for(let u=-9;u<=9;u++)for(let w=-141;w<=-131;w++){const a=Math.abs(u);for(let y=1;y<=15;y++){if(a<=3&&y<=10)continue;const e=a===9||a===4||w===-141||w===-131||y===15||y===11;if(e)p(u,y,w,y>=14?rnlCv(u):y===12&&a<2&&(w===-141||w===-131)?BXCO+4:a>3?rnlFg(a===9||a===4?w:u,y-2,9)||SANDSTONE:SANDSTONE)}}for(let w=-141;w<=-46;w++)for(let u=-5;u<=5;u++)p(u,0,w,Math.abs(u)===5?SANDSTONE:PALE);
  // 前廳：正面六根哈托爾柱（女神頭像柱頭），共 24 根；柱間矮牆
  const box=(a,c,d,f,h,K,sk)=>{for(let u=a;u<=d;u++)for(let w=c;w<=f;w++){const e=u===a||u===d||w===c||w===f,i=u===a+1||u===d-1||w===f-1&&!sk;p(u,0,w,PALE);for(let y=1;y<=h;y++)p(u,y,w,e||i?K(u,y,w,u===a||u===d?w:u):AIR)}};
  const Ex=(u,y,w,s)=>y<3?BXCO+3:y===3?BXCO+4:y<15?rnlFg(s,y-4,11)||SANDSTONE:y===16?BXCO+9:SANDSTONE;box(-21,-42,21,-17,18,Ex);for(let u=-19;u<=19;u++)for(const w of[-42,-41])for(let y=1;y<=15;y++)p(u,y,w,AIR);for(let u=-20;u<=20;u++)for(let w=-41;w<=-18;w++)p(u,17,w,rnlM(u,3)===0&&rnlM(w,3)===0?GLOW:Math.abs(u)<2?BXCO+6:(u*3+w*5)%6===0?BXCO:BXCO+9);for(let u=-22;u<=22;u++)for(const w of[-43,-16])for(let y=17;y<=19;y++)p(u,y,w,y>17?rnlCv(u):SANDSTONE);for(let w=-43;w<=-16;w++)for(const u of[-22,22])for(let y=17;y<=19;y++)p(u,y,w,y>17?rnlCv(w):SANDSTONE);for(let u=-21;u<=21;u++)for(let w=-42;w<=-17;w++)p(u,19,w,SANDSTONE);p.box(-2,18,-44,2,18,-44,BXCO+9);p(0,18,-44,GOLDL);
  const hc=(u,w)=>{p.disc(u,1,w,1.9,CALCITE);for(let y=2;y<=10;y++)p.disc(u,y,w,1.2,(a,c)=>y%4===2?(a+c&1?GLOW:BXCO+6):rnlFg((Math.atan2(c,a)*1.4+9|0)+u,y,w)||BXCO);p.box(u-1,11,w-1,u+1,13,w+1,BXCO+9);for(const[a,b]of[[2,0],[-2,0],[0,2],[0,-2]]){p(u+a*.5,11,w+b*.5,BXCO+6);p(u+a*.5,12,w+b*.5,BXCO+6);p(u+a*.5,13,w+b*.5,BXCO+4)}p.box(u-1,14,w-1,u+1,15,w+1,CALCITE);p.box(u-1,16,w-1,u+1,16,w+1,BXCO+9)};
  for(let r=0;r<4;r++)for(const u of[-17,-11,-5,5,11,17])hc(u,-40+r*6);for(const s of[-1,1])for(let u=6;u<=19;u++)for(let y=1;y<=5;y++)if((u-5)%6>1&&(u-5)%6<5||u>18)p(s*u,y,-41,y===5?rnlCv(u):rnlFg(u,y+3,4)||BXCO);
  // 主殿 35×60：內柱廳 6 根柱、供品廳、九神廳、聖船聖所，周圍一圈小禮拜堂
  const In=(u,y,w,s)=>y<3?BXCO+3:y===3?BXCO+4:rnlFg(s,y-4,12)||(y>11?BXCO+9:SANDSTONE);box(-17,-16,17,39,12,Ex);for(let u=-16;u<=16;u++)for(let w=-15;w<=38;w++)for(let y=1;y<=12;y++)p(u,y,w,Math.abs(u)>15||w>37?In(u,y,w,u+w):AIR);
  const wl=(a,c,d,f)=>{for(let u=a;u<=d;u++)for(let w=c;w<=f;w++)for(let y=1;y<=11;y++)p(u,y,w,In(u,y,w,a===d?w:u))},dr=(a,c,d,f,h=5)=>p.box(a,1,c,d,h,f,AIR);
  dr(-3,-19,3,-15,9);wl(-15,-1,15,-1);wl(-15,8,15,8);wl(-9,8,-9,37);wl(9,8,9,37);wl(-9,16,9,16);wl(-4,20,-4,32);wl(4,20,4,32);wl(-4,20,4,20);wl(-4,32,4,32);wl(-11,-15,-11,-1);wl(11,-15,11,-1);dr(-2,-1,2,-1,7);dr(-2,8,2,8,6);dr(-2,16,2,16);dr(-1,20,1,20,4);for(const s of[-1,1]){dr(s*11,-9,s*11,-8,3);dr(s*9,12,s*9,13,3);dr(s*9,24,s*9,25,3);dr(s*9,34,s*9,35,3);for(const w of[19,30])for(let u=10;u<=15;u++)for(let y=1;y<=11;y++)p(s*u,y,w,In(u,y,w,u));dr(s*12,19,s*13,19,3);dr(s*12,30,s*13,30,3)}
  for(const s of[-1,1])for(const w of[-13,-8,-3])hc(s*6,w);for(let u=-15;u<=15;u++)for(let w=-15;w<=37;w++){p(u,12,w,rnlM(u,3)===0&&rnlM(w,3)===0?GLOW:(u*3+w*5)%6===0?BXCO+6:BXCO+9);if(rnlM(u,5)===0&&rnlM(w,5)===0)p(u,0,w,GLOW)}for(let w=-15;w<=37;w+=3)for(const u of[-16,16])p(u,6,w,GLOW);for(let w=21;w<32;w+=3)for(const s of[-1,1]){p(s*4,5,w,GLOW);p(s*9,5,w,GLOW)}
  for(let u=-18;u<=18;u++)for(let w=-15;w<=40;w++){const e=Math.abs(u)===18||w===40;if(!e)p(u,13,w,SANDSTONE);else for(let y=12;y<=14;y++)p(u,y,w,y>12?rnlCv(u+w):SANDSTONE);if(Math.abs(u)===17||w===39)p(u,14,w,SANDSTONE)}
  // 聖所裡的聖船
  p.box(-1,1,25,1,1,28,CALCITE);for(let z=24;z<=29;z++)p(0,2,z,GOLDL);p(0,3,24,GOLDL);p(0,3,29,GOLDL);p(0,3,26,GOLDL);p(0,3,27,GOLDL);
  // 東側直樓梯通到屋頂；屋頂西南角的哈托爾亭 12 根柱
  for(let i=0;i<13;i++){p.box(13,1,-14+i,14,i+1,-14+i,SANDSTONE);p.box(13,i+2,-14+i,14,Math.min(15,i+5),-14+i,AIR)}p.box(12,1,-14,12,12,-2,In(12,5,0,3));p.box(12,1,-14,12,3,-14,AIR);p.box(13,1,-15,14,3,-15,AIR);p.box(11,1,-14,12,3,-14,AIR);
  for(let u=-15;u<=-6;u++)for(let w=26;w<=36;w++){const e=u===-15||u===-6||w===26||w===36;if(!e)continue;const c=(u===-15||u===-6)&&(w-26)%3===(w>30?1:0)||(w===26||w===36)&&(u===-12||u===-9);for(let y=14;y<=19;y++)p(u,y,w,y===19?rnlCv(u+w):c?(y>16?BXCO+9:CALCITE):y===14?SANDSTONE:AIR)}p.box(-11,14,26,-10,18,26,AIR);
  // 南牆外側：克麗奧佩脫拉七世和兒子的大浮雕（放大兩倍的人像代表）
  for(let u=-16;u<=16;u++)for(let y=1;y<=11;y++){const x=Math.abs(u);p(u,y,39,x<4&&y>2&&y<10?(Math.hypot(u,y-6)<2.6?GOLDL:BXCO+9):y<2?BXCO+3:(k=>k||SANDSTONE)(rnlFg(u<0?u+17:u-4,y-1,u<0?21:33)))}
  // 地下密室：從南邊小禮拜堂的地板下去
  p.box(-15,-5,31,-10,-1,37,SANDSTONE);p.box(-14,-4,32,-11,-2,36,AIR);for(let y=-4;y<=0;y++)p(-14,y,36,LADDER,3);for(let u=-14;u<=-11;u++)for(let w=32;w<=36;w++)if((u+w)%2===0&&!(u===-14&&w===36))p(u,-1,w,GLOW);p.box(-15,-4,33,-15,-3,35,GOLDL);p.chest(-12,-4,32,5,2);
  // 誕生殿（西北）、療養所、聖湖（約 33×28）、伊西斯小神殿
  for(let u=30;u<=54;u++)for(let w=-88;w<=-50;w++){const e=u===30||u===54||w===-88||w===-50,i=u>35&&u<49&&w>-83&&w<-55,j=i&&(u===36||u===48||w===-82||w===-56);p(u,0,w,PALE);if(e&&(u+w)%4===0)for(let y=1;y<=7;y++)p(u,y,w,y>5?(y&1?BXCO+7:BXCO+9):CALCITE);if(j&&!(w===-82&&Math.abs(u-42)<2))for(let y=1;y<=8;y++)p(u,y,w,y<3?BXCO+4:rnlFg(u+w,y,5)||SANDSTONE);p(u,i?9:8,w,i&&rnlM(u,4)===0&&rnlM(w,4)===0?GLOW:SANDSTONE);if(e)p(u,9,w,rnlCv(u+w));if(i&&!j)p(u,8,w,rnlM(u,4)===0&&rnlM(w,4)===0?GLOW:BXCO+9)}
  for(let u=-50;u<=-26;u++)for(let w=-78;w<=-50;w++){const e=u===-50||u===-26||w===-78||w===-50||(rnlM(w,7)===0||u===-34||u===-42)&&(u<-42||u>-34);p(u,0,w,PALE);if(e&&!(u===-26&&Math.abs(w+65)<2)&&!((u===-34||u===-42)&&rnlM(w,7)===3))for(let y=1;y<=4;y++)p(u,y,w,rnlMud(u,y,w))}p.box(-40,0,-70,-36,0,-58,WATER);p.box(-40,-1,-70,-36,-1,-58,PALE);
  for(let u=-70;u<=-37;u++)for(let w=14;w<=42;w++){const m=Math.min(u+70,-37-u,w-14,42-w),h=-Math.min(6,m);for(let y=-7;y<=0;y++)p(u,y,w,y<=h?SANDSTONE:y<=-2?WATER:AIR);if(m===0)p(u,1,w,(u+w)%3?AIR:SANDSTONE)}for(const[u,w]of[[-74,10],[-74,46],[-33,10],[-33,46]])rnlPalm((a,y,b,k)=>p(a,y,b,k),u,w,0,9);
  box(-10,54,10,74,8,Ex);for(let u=-9;u<=9;u++)for(let w=55;w<=73;w++)p(u,9,w,rnlM(u,3)===0&&rnlM(w,3)===0?GLOW:SANDSTONE);p.box(-1,1,54,1,4,56,AIR);p.box(-1,1,70,1,2,71,CALCITE);p(0,3,71,GOLDL);for(const[u,w]of[[60,20],[78,30],[96,24],[60,60],[80,70],[100,64],[-90,80],[-70,90],[-50,84],[90,-60],[100,-90],[-90,-70],[-100,-30]])rnlHo(p,u,w,5,5,1);for(let i=0;i<20;i++){const u=-120+i*13,w=[-110,100,118][i%3];if(Math.abs(u)>14)rnlPalm((a,y,b,k)=>p(a,y,b,k),u,w,0,8+i%3)}
  p.chest(0,1,36,4,2);p.chest(-7,14,30,0,1);p.chest(42,1,-58,4,1)},
 buhe(p){// 布亨堡壘：150×138，主牆厚 5、高 10 以上，外面有矮牆、半圓稜堡和乾壕溝。河在東邊（+u），主門在西邊
  const A=69,B=75,H=11,Wl=rnlMud;for(let u=-A-17;u<=A;u++)for(let w=-B-17;w<=B+17;w++){const o=Math.max(-A-u,Math.abs(w)-B);
   if(o>=10&&o<=16){const e=o===10||o===16,br=Math.abs(w)<=3&&u<-A;for(let y=-4;y<=0;y++)p(u,y,w,br&&y===0?BXWD+9:y===-4?SANDSTONE:o<11&&y<-1?Wl(u,y,w):AIR);if(e)p(u,0,w,br?BXWD+9:SANDSTONE)}
   else if(o>=8&&o<10){if(!(Math.abs(w)<=3&&u<-A))for(let y=1;y<=3;y++)p(u,y,w,y===2&&rnlM(u+w,3)===0?AIR:Wl(u,y,w))}
   else if(o>=1&&o<8)p(u,0,w,PALE)}
  // 主牆：每 11 格一座方塔、轉角大塔，白灰色城垛
  for(let u=-A-3;u<=A+3;u++)for(let w=-B-3;w<=B+3;w++){const d=Math.min(A-Math.abs(u),B-Math.abs(w));if(d>=5){p(u,0,w,SAND);continue}const cr=Math.abs(u)>A-8&&Math.abs(w)>B-8,s=A-Math.abs(u)<B-Math.abs(w)?w:u,t=cr||rnlM(s+3,11)<6;if(d<0&&!t)continue;if(d<-3)continue;const gate=u<-A+6&&Math.abs(w)<=2||u>A-6&&Math.abs(Math.abs(w)-34)<=1,top=cr?H+3:H,ed=t?-3:0;for(let y=0;y<=top;y++){if(gate&&y>0&&y<=6){p(u,y,w,AIR);continue}if(d===ed||d===4||y===top||y===0||d===0||gate||y===7&&gate||Math.abs(w)===3&&u<-A+6||u>A-6&&Math.abs(Math.abs(w)-34)===2)p(u,y,w,y===0?PALE:Wl(u,y,w))}if(d===ed||d<0&&t&&(rnlM(s+3,11)===0||rnlM(s+3,11)===5)||d===4&&rnlM(s,2)===0){if(rnlM(u+w,2)===0)p(u,top+1,w,CALCITE);else if(d<=0)p(u,top+1,w,BXWA+3)}}
  // 矮牆上的半圓稜堡
  for(const[X,Z]of[[-A-9,-60],[-A-9,-36],[-A-9,36],[-A-9,60],[-50,-B-9],[-20,-B-9],[10,-B-9],[40,-B-9],[-50,B+9],[-20,B+9],[10,B+9],[40,B+9]])for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){const d=Math.hypot(a,b);if(d>4.4)continue;const x=X+a,z=Z+b,o=Math.max(-A-x,Math.abs(z)-B);if(o<8)continue;for(let y=-3;y<=4;y++)if(d>3.2||y===1)p(x,y,z,y===3&&(a+b)%2===0?AIR:Wl(x,y,z));if(d<=3.2)for(let y=2;y<=4;y++)p(x,y,z,AIR)}
  // 西門：往外突出的雙牆門道和兩扇木門、吊橋
  for(const s of[-1,1])for(let u=-A-30;u<=-A;u++)for(let w=4;w<=10;w++){if(u>-A-17&&u<-A-9){if(w>5)continue}const e=u===-A-30||w===4||w===10;for(let y=u>-A-17&&u<-A-9?-3:0;y<=H+1;y++)if(e||y===H+1||u>-A-17&&u<-A-9)p(u,y,s*w,Wl(u,y,s*w));if(e&&(u+w)%2===0)p(u,H+2,s*w,CALCITE)}for(let u=-A-34;u<=-A+5;u++)for(let w=-3;w<=3;w++)p(u,0,w,u>-A-17&&u<-A-9?BXWD+9:PALE);for(const u of[-A-28,-A-2])for(const s of[-1,1]){p.box(u,1,s*3,u,6,s*3,BXWD+9);p.box(u,1,s*3,u+2,5,s*3,BXWD+9);p(u+4,3,s*3,LANTERN)}for(let w=-3;w<=3;w++)for(const u of[-A-28,-A-2])p(u,7,w,BXWD+9);
  // 城內：棋盤格街道；西北是指揮官官邸、南邊營房、北邊倉庫、神廟
  for(let u=-62;u<=62;u++)for(let w=-68;w<=68;w++)if(Math.abs(w)<=2||Math.abs(u)<=2||Math.abs(u-34)<2||Math.abs(u+34)<2||Math.abs(Math.abs(w)-34)<=1)p(u,0,w,PALE);
  for(let u=-60;u<=-38;u++)for(let w=-66;w<=-40;w++){const e=u===-60||u===-38||w===-66||w===-40||w===-54&&u<-46;p(u,0,w,PALE);for(let y=1;y<=8;y++){const dr=w===-40&&Math.abs(u+49)<2&&y<4||w===-54&&u===-53&&y<3;p(u,y,w,e&&!dr?(y===8?CALCITE:Wl(u,y,w)):y===8?(rnlM(u,4)===0&&rnlM(w,4)===0?GLOW:BXWD+9):AIR)}}for(const u of[-55,-49,-43])for(const w of[-60,-50,-45])if(w!==-50||u!==-49)for(let y=1;y<=7;y++)p(u,y,w,y>5?BXCO+7:BXCO+4);p(-49,1,-62,BXWD+9);p(-49,1,-64,BXCO+6);
  for(const[a0,a1]of[[-60,-37],[-31,-5],[5,31],[37,60]])for(const[b0,b1,t]of[[-31,-5,0],[5,31,1],[37,66,2]])for(let X=a0;X+7<=a1+1;X+=7){if(t===0&&a0===5)continue;for(let Z=b0;Z+12<=b1+1;Z+=14){for(let x=0;x<=6;x++)for(let z=0;z<=11;z++){const e=x===0||x===6||z===0||z===11;p(X+x,0,Z+z,e?PALE:SAND);for(let y=1;y<=3;y++)p(X+x,y,Z+z,e&&!(z===11&&x===3&&y<3)?Wl(X+x,y,Z+z):AIR);p(X+x,4,Z+z,(x+z)%4?Wl(x,4,z):BXWD+9)}p(X+3,3,Z+5,LANTERN);if(t===2)for(let z=2;z<10;z+=3){p(X+1,1,Z+z,BED);p(X+5,1,Z+z,CARPET)}else if(t)for(let z=2;z<10;z+=2){p(X+1,1,Z+z,BARREL);p(X+5,1,Z+z,VASE)}else{p(X+1,1,Z+2,CAMPFIRE);p(X+5,1,Z+2,VASE)}}}
  for(let u=8;u<=28;u++)for(let w=-30;w<=-8;w++){const e=u===8||u===28||w===-30||w===-8;p(u,0,w,PALE);const c=(u===12||u===24)&&rnlM(w,5)===0;for(let y=1;y<=7;y++)p(u,y,w,e&&!(w===-8&&Math.abs(u-18)<2&&y<5)?(y===7?rnlCv(u+w):rnlFg(u+w,y+2,7)||SANDSTONE):c?(y>5?BXCO+9:CALCITE):AIR);if(!(u>12&&u<24&&w>-22))p(u,8,w,rnlM(u,3)===0&&rnlM(w,3)===0?GLOW:SANDSTONE)}p.box(17,1,-28,19,2,-27,CALCITE);p(18,3,-28,GOLDL);
  for(let i=0;i<20;i++){const u=-56+(i%10)*6,w=i<10?-64:-46;if(u<-34)continue;p(u,1,w,[BARREL,VASE,BXWD+9,COBBLE][i%4]);p(u+1,1,w,VASE)}
  // 上城牆的階梯（南北各一）
  for(const s of[-1,1]){for(let i=0;i<=H;i++)p.box(20+i,0,s*69-(s<0?0:0),20+i,i,s*69,PALE),p.box(20+i,0,s*70,20+i,i,s*70,PALE);p.box(31,H,s*69,33,H,s*70,PALE);for(let u=28;u<=33;u++)for(const w of[69,70,71])for(let y=H+1;y<=H+3;y++)p(u,y,s*w,AIR)}
  // 河邊的兩座碼頭
  for(const w of[-34,34]){for(let u=A-6;u<=A+26;u++)for(let c=-3;c<=3;c++){if(u<=A+3&&Math.abs(c)>1)continue;p(u,0,w+c,PALE);if(u>A+8)for(let y=-6;y<0;y++)if(Math.abs(c)===3||u===A+26)p(u,y,w+c,PALE)}for(const c of[-3,3]){p(A+25,1,w+c,BXWD+8);p(A+25,2,w+c,LANTERN)}}rnlBo(p,A+22,-2,-54,20,5,{r:3,mast:11,oar:5,cab:[4,7]});rnlBo(p,A+22,-2,52,20,5,{r:2,mast:11,cab:[4,7]});
  p.chest(-56,1,-64,5,2);p.chest(10,1,-28,5,1);p.chest(42,H+1,71,4,1)}};
const RNLO2=[[...rnlLb,84,110],[...rnlCn,134,160],[...rnlAt,118,140],[...rnlKg,130,150],[...rnlDe,202,226],[...rnlBu,112,140]];
const rnlN2=w=>-300+(Math.abs(w)<130?0:rnlS((Math.abs(w)-130)/120)*(8*Math.sin(w/50)));
function rnlH2(u,w){const G=RNLG;let h=G+1.5*Math.sin(u/43+w/61)+1.2*Math.sin(w/29-u/67);h+=rnlS((u-515)/60)*(34+8*Math.sin(w/19)+6*Math.sin(w/7+u/11))+rnlS((-u-545)/50)*(14+6*Math.sin(w/23));h+=rnlS((w-520)/60)*(18+7*Math.sin(u/27));for(const[a,b,r0,r1]of RNLO2){const q=rnlD(u,w,a,b);if(q<r1)h+=(G-h)*rnlS((r1-q)/(r1-r0))}const d=Math.abs(u-rnlN2(w));if(d<120)h+=(G-h)*rnlS((120-d)/60);h=Math.max(h,G-1);const s=rnlS((-w-410+6*Math.sin(u/31))/30);h=h*(1-s)+(G-12)*s;return Math.round(h)}
const rnlR2=(u,w)=>Math.abs(u-150)<=3&&w>-172&&w<172||Math.abs(w+175)<=5&&u>118&&u<=153||Math.abs(w-172)<=3&&u>=-80&&u<=153||Math.abs(u+80)<=4&&w>=169&&w<=192||Math.abs(w-30)<=3&&u>-246&&u<300||Math.abs(w-34)<=3&&u>=-352&&u<=-240||Math.abs(u-287)<=8&&Math.abs(w)<210||Math.abs(w+0)<=3&&u<-515&&u>-570;
function rnlC2(u,w,set){set(0,BEDROCK);const G=RNLG,W=G-2,e=hash(u,3,w),d=Math.abs(u-rnlN2(w)),h=rnlH2(u,w);
  if(w>-404&&d<46){const br=w>=31&&w<=37,f=Math.max(G-9,G-2-(46-d>>1));for(let y=1;y<f;y++)set(y,STONE);set(f,SAND);for(let y=f+1;y<=W;y++)set(y,WATER);if(w>180&&hash(u>>2,6,w>>2)<.05)for(let y=f;y<=G-1;y++)set(y,TERRA);if(br){if(rnlM(u,8)<2)for(let y=f;y<G;y++)set(y,BXWD+8);set(G,BXWD+9)}return}
  if(h<=W){for(let y=1;y<h;y++)set(y,STONE);set(h,SAND);for(let y=h+1;y<=W;y++)set(y,WATER);return}
  const st=Math.abs(rnlH2(u+1,w)-h)>1||Math.abs(rnlH2(u,w+1)-h)>1,rd=rnlR2(u,w),fi=d<92&&w>-380&&!(u<-300&&Math.abs(w)<118)&&!RNLO2.some(q=>rnlD(u,w,q[0],q[1])<q[2]+2),al=w<-60&&u>-250&&u<250;for(let y=1;y<h-2;y++)set(y,y>G+1&&y%6===0?TERRA+1:SANDSTONE);let t=SAND;
  if(rd)t=PALE;else if(fi){const x=rnlM(w,34);t=x===0&&h===G?WATER:GRASS}else if(st)t=SANDSTONE;else if(al&&w>-400&&Math.sin(u/13)+Math.sin(w/11)+e>.6)t=GRASS;else if(e<.05)t=SANDSTONE;const g=t===GRASS||t===WATER;set(h-2,g?DIRT:SANDSTONE);set(h-1,g?DIRT:SAND);set(h,t);if(fi&&t===GRASS&&h===G){const c=hash(Math.floor(w/34),5,Math.floor(u/46));if(c<.5)set(h+1,WHEAT0+3);else if(c<.7&&e<.5)set(h+1,e<.25?FLOWER_B:TALLGRASS)}}
function rnlT2(u,w,put){const e=hash(u,7,w);if(e>.004)return;const d=Math.abs(u-rnlN2(w));if(d<56&&d>46&&w>-400){if(Math.abs(w)>112)for(let y=1;y<4;y++)put(u,RNLG+y,w,CANE);return}if(d<60||u<-360&&Math.abs(w)<130||e>(w<-60&&w>-395&&Math.abs(u)<250?.0022:d<110?.0014:.0003)||RNLO2.some(q=>rnlD(u,w,q[0],q[1])<q[2]+5)||rnlR2(u-4,w)||rnlR2(u+4,w)||rnlR2(u,w-4)||rnlR2(u,w+4))return;const h=rnlH2(u,w);if(h<RNLG-1||h>RNLG+12)return;rnlPalm(put,u,w,h,7+(hash(w,1,u)*4|0))}
const rnlZ2=thmAdd({k:'nilean2',real:1,H:96,n:'真實比例・亞歷山大到布亨',sn:'尼羅河通行令',d:'亞歷山大圖書館與大道、阿瑪納王城、丹德拉神殿、布亨堡壘',in:'北邊靠海的是亞歷山大城，沿著尼羅河往南是神殿和堡壘',R:640,G:RNLG,sp:[150,20,.7,.02],fr:[158,14],fb:BXCO+6,pad:4,col:rnlC2,trees:rnlT2,
 marks:[{k:'lib',n:'亞歷山大圖書館',h:'想像復原：沒有人知道它真正的樣子，配置照古人寫的散步道、半圓座席和大餐廳',u:rnlLb[0],w:rnlLb[1],r:58,br:80,lod:2,a:[0,49]},{k:'can',n:'卡諾普斯大道',h:'寬約 30 公尺的柱廊大街，兩頭是太陽門和月亮門',u:rnlCn[0],w:rnlCn[1],r:76,br:131,lod:2,a:[12,0]},{k:'aten',n:'小阿頓神殿',h:'復原：露天的神殿，院子裡擺滿供桌',u:rnlAt[0],w:rnlAt[1],r:62,br:116,nf:1,lod:2,a:[-104,0]},{k:'king',n:'阿瑪納王居與天橋',h:'復原：天橋跨過王家大道，連接王居和大王宮',u:rnlKg[0],w:rnlKg[1],r:60,br:128,nf:1,lod:2,a:[-40,-20]},{k:'dend',n:'丹德拉哈托爾神殿',h:'復原上色：24 根女神頭柱、星空天花板，樓梯通到屋頂，地下有密室',u:rnlDe[0],w:rnlDe[1],r:120,br:206,lod:2,a:[0,-60]},{k:'buhe',n:'布亨堡壘',h:'復原：努比亞邊境的大堡壘，有壕溝、雙層城牆和吊橋',u:rnlBu[0],w:rnlBu[1],r:80,br:127,lod:2,a:[-103,0]}],
 zone:(u,w)=>w<-410?'地中海':w<-100&&Math.abs(u)<250?'亞歷山卓':Math.abs(u-rnlN2(w))<46?'尼羅河':u<-346?'努比亞':u>200?'阿瑪納':w>120?'丹德拉':'尼羅河谷',loot:rnlLoot,spawn(){rnlSpw(rnlZ2)},onStamp(n,N){if(n===N)achieve('rnlall2')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#9cd0ee',0,0,120,72);R('#2f80c0',0,40,120,10);R('#e2c47c',0,50,120,22);R('#e0d2b0',10,22,60,30);R('#2f70b0',8,18,64,4);for(let i=0;i<6;i++){R('#c0392b',14+i*10,26,5,26);R('#e8c040',13+i*10,26,7,4)}R('#6a4028',80,30,36,24);for(let i=0;i<6;i++)R('#f0e8d8',80+i*6,27,3,3);R('#1c1614',94,42,7,12)}});
for(const m of rnlZ2.marks)if(RNLB2[m.k])m.build=RNLB2[m.k];
ACHV.push(['rnlall2','尼羅河通行令','走遍亞歷山大城、阿瑪納、丹德拉和布亨']);
