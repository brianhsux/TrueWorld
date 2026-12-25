'use strict';
/* 真實比例：中國。1 格 = 1 公尺，地面 G=12。建築一律坐北朝南（+w 是南）
   太和殿 連台基高 35.05、殿面寬 63.96、進深 37.2、台基高 8.13 → 遊戲 35／65／37／8
   午門 通高 37.95、墩台高 12、正樓 60.05×25 → 遊戲 38／12／61／25
   祈年殿 通高 38.2、殿身直徑 24.2、壇徑約 91 → 遊戲 38／25／91
   長城 牆高約 7.8、頂寬約 5.8 → 遊戲 8／7（走道 5 加兩側女牆），連續 400 公尺
   兵馬俑一號坑 230×62、深約 5、陶俑約 1.8～1.9 → 遊戲 230×62／5／1.85 */
const RCG=12,RCWZ=-480,rcn3=window.THREE;
const rcnR=BXCO+4,rcnY=BXCO+6,rcnW=BXCO,rcnB=BXCO+9,rcnN=BXCO+7;
/* 轉向：front 朝 +w；r=1 朝 +u、2 朝 −w、3 朝 −u */
function rcnV(p,U,Y,W,r=0){const q=(u,y,w,b,m)=>r===0?p(U+u,Y+y,W+w,b,m):r===1?p(U+w,Y+y,W-u,b,m):r===2?p(U-u,Y+y,W-w,b,m):p(U-w,Y+y,W+u,b,m);
  q.box=(a,b,c,d,e,f,k)=>{for(let y=b;y<=e;y++)for(let w=c;w<=f;w++)for(let u=a;u<=d;u++)q(u,y,w,k)};return q}
/* 屋頂：a×b 是含出簷的半寬，h 升起。g 歇山的山花位置（沒有就是廡殿），ia/ib 是下簷裡面的開口，曲線往上越來越陡，四角起翹 */
function rcnRoof(q,y0,a,b,h,o={}){const k=o.k||rcnY,k2=o.k2||k,rg=o.r||k,un=o.un||rcnN,pw=o.pw||1.35,g=o.g,ia=o.ia,ib=o.ib,sk=ia!=null,n=sk?a-ia:0,ra=o.ra||b,L=o.lift==null?2:o.lift;
  const f=(u,w)=>{u=Math.abs(u);w=Math.abs(w);if(u>a||w>b)return-1;let t=sk?Math.min(a-u,b-w)/n:g!=null&&u<=g?(b-w)/b:Math.min((a-u)/ra,(b-w)/b);const c=Math.max(0,1-(a-u)/7)*Math.max(0,1-(b-w)/7);return Math.round(h*Math.pow(Math.max(0,Math.min(1,t)),pw)+L*c*c)};
  for(let u=-a;u<=a;u++)for(let w=-b;w<=b;w++){const U=Math.abs(u),V=Math.abs(w);if(sk&&U<=ia&&V<=ib)continue;const y=f(u,w),e=U===a||V===b;let lo=y;for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]]){const z=f(u+i,w+j);if(z>=0&&z<lo&&!(sk&&Math.abs(u+i)<=ia&&Math.abs(w+j)<=ib))lo=z}
    const A=(a-U)/(sk?1:ra),B=(b-V)/(sk?1:b),side=(g!=null&&U<=g)?0:A<B,hip=!(g!=null&&U<=g)&&Math.abs(A-B)<(sk?.6:.6/b),t=((side?w:u)&1)?k:k2;
    for(let Y=Math.min(lo+1,y);Y<=y;Y++)q(u,y0+Y,w,g!=null&&U===g&&Y<y?(o.gb||rcnR):e?(o.ed||k):t);
    if(Math.min(a-U,b-V)<(o.uw||4)&&y>0)q(u,y0+y-1,w,((side?w:u)%6===0)&&Math.min(a-U,b-V)===2?GLOW:un);
    if(hip||g!=null&&U===g&&B>0)q(u,y0+y+1,w,rg)}
  if(!sk){const m=g!=null?g:Math.max(0,Math.round(a-ra));if(o.pyr){q.box(-1,y0+h,-1,1,y0+h+1,1,BXCO+6);q(0,y0+h+2,0,GOLDL);q(0,y0+h+3,0,GOLDL)}else{for(let u=-m;u<=m;u++){q(u,y0+h+1,0,rg)}for(const s of[-1,1]){q(s*m,y0+h+2,0,rg);q(s*m,y0+h+3,0,rg);q(s*(m-1),y0+h+2,0,rg)}}}}
/* 一座殿：a×b 是外圈柱子的半寬，xs 是柱子位置（正數，左右對稱），h 柱高；d 有第二層簷：in 內縮、sk 下簷升起、h2 上層牆高；rh 主屋頂升起 */
function rcnHall(q,o){const{a,b,h,xs}=o,ov=o.ov||4,rf=o.roof||{},C=o.c||rcnR,wl=o.wl||C,po=o.po==null?4:o.po,X=[...new Set(xs.flatMap(x=>[x,-x]))],zs=o.zs||[b,Math.round(b/3)];
  for(let u=-a;u<=a;u++)for(let w=-b;w<=b;w++){q(u,0,w,o.fl||BXCO+2);for(let y=1;y<=h;y++)q(u,y,w,AIR)}
  // 地毯下面藏著燈，殿裡才不會一片漆黑
  if(!o.empty){const rug=(u,w)=>{q(u,1,w,CARPET+1);if(u%3===0&&w%3===0)q(u,0,w,GLOW)};for(let w=1;w<b-po;w++)for(let u=-1;u<=1;u++)rug(u,w);for(let u=-a+2;u<=a-2;u++)for(const z of[b-po-4,-(b>12?14:b-3)])for(let i=0;i<3;i++)rug(u,z+i)}
  const beam=(A,B,y)=>{const t=(u,w,i)=>{q(u,y,w,(i%6)<3?o.b1||rcnB:o.b2||rcnN);q(u,y+1,w,i&1?o.b2||rcnN:o.b3||(i%4?rcnB:rcnY))};for(let u=-A;u<=A;u++){t(u,B,u+60);t(u,-B,u+60)}for(let w=-B;w<=B;w++){t(A,w,w+60);t(-A,w,w+60)}};
  // 山牆與後牆（下面灰磚腰線）、前面的隔扇門
  for(let w=-b;w<=b-po;w++)for(const u of[-a,a])for(let y=1;y<h;y++)q(u,y,w,y<2?BXCO+2:wl);
  for(let u=-a;u<=a;u++){for(let y=1;y<h;y++){const m=X.some(x=>x===u);q(u,y,-b,y<2?BXCO+2:wl);q(u,y,b-po,m?C:y===1?(o.dr||rcnR):y===h-1?rcnR:((u+y)&1?(o.lt||BXWD+9):(o.dr||rcnR)))}}
  const D=o.door||2;for(const x of o.doors||[0])for(let u=x-D;u<=x+D;u++)for(let y=1;y<=Math.min(h-2,5);y++)q(u,y,b-po,AIR);if(o.back)for(let u=-D;u<=D;u++)for(let y=1;y<=Math.min(h-2,5);y++)q(u,y,-b,AIR);
  for(const x of X){for(const z of[b,-b])q.box(x,1,z,x,h-1,z,C);if(Math.abs(x)<a&&!o.empty)for(const z of zs.slice(1))for(const s of[-1,1])q.box(x,1,s*z,x,h+(o.d?o.d.sk:0),s*z,C)}
  beam(a,b,h);for(const x of X)for(const s of[-1,1]){if(Math.abs(x)<a){q(x+1,h-1,b-po+1,GLOW);if(!o.empty)q(x,h-1,s*(b-po-2),GLOW)}}let y=h+1,A=a,B=b;
  if(o.d){const d=o.d;A=a-d.in;B=b-d.in;rcnRoof(q,y,a+ov,b+ov,d.sk,{...rf,g:null,pyr:0,ia:A,ib:B,pw:1.15});y+=d.sk;for(let i=h+1;i<=y+d.h2-1;i++){for(let u=-A;u<=A;u++)for(const w of[-B,B])q(u,i,w,wl);for(let w=-B;w<=B;w++)for(const u of[-A,A])q(u,i,w,wl)}beam(A,B,y+d.h2-2+(d.h2<2?1:0));y+=d.h2;}
  // 天花：彩繪方格
  for(let u=-A+1;u<A;u++)for(let w=-B+1;w<B;w++)q(u,y-1,w,u%6===0&&w%6===3?GLOW:(u%3===0||w%3===0)?rcnY:(u+w)&1?rcnN:rcnB);
  if(!o.empty){const S=[...X].sort((m,n)=>m-n);for(let i=1;i<S.length;i++){const x=(S[i]+S[i-1])>>1;for(const z of[Math.round(b*.6)-po,0,-Math.round(b*.6)]){if(Math.abs(x)<2&&z<1)continue;q.box(x,6,z,x,y-2,z,CHAIN);q(x,5,z,TWLAN)}if(po>2){q(x,h-2,b-2,TWLAN);q(x,h-1,b-2,CHAIN);q(x,h,b-2,CHAIN);q(x,h+1,b-2,rcnN)}}}
  rcnRoof(q,y,A+ov,B+ov,o.rh,rf);return y+o.rh+1}
/* 往外走的斜階：每兩格降一格。從台邊 w 開始往 dir 方向 */
function rcnRamp(q,u0,u1,w,dir,yt,yb,k=rcnW,sl=BXSL+9){const n=(yt-yb)*2;for(let i=1;i<n+1;i++){const h2=2*yt-i,f=h2>>1,W=w+dir*i;if(h2<=2*yb)break;for(let u=u0;u<=u1;u++){q.box(u,yb+1,W,u,f,W,k);if(h2&1)q(u,f+1,W,sl);for(let y=f+(h2&1)+1;y<=yt+3;y++)q(u,y,W,AIR)}for(const u of[u0-1,u1+1]){q.box(u,yb+1,W,u,f+1,W,rcnW);if(i%3===0)q(u,f+2,W,rcnW)}}for(let u=u0;u<=u1;u++){q(u,yt+1,w,AIR);q(u,yt+2,w,AIR)}}
/* 廊廡：一長條，前面有柱子、後面是紅牆 */
function rcnGal(q,L,b,h,o={}){const k=o.k||rcnY;for(let u=-L;u<=L;u++){for(let w=-b;w<=b;w++){q(u,0,w,BXCO+2);for(let y=1;y<=h;y++)q(u,y,w,AIR)}const c=(u+L)%4===0;for(let y=1;y<h;y++){q(u,y,-b,y<2?BXCO+2:rcnR);if(o.open){if(c)q(u,y,b,rcnR)}else{q(u,y,b-1,c?rcnR:y===1||y===h-1?rcnR:(u+y)&1?BXWD+9:rcnR);if(c)q(u,y,b,rcnR)}}for(const w of[-b,b]){q(u,h,w,(u&3)<2?rcnB:rcnN)}
    const B=b+2;for(let w=-B;w<=B;w++){const t=(B-Math.abs(w))/B,y=Math.round((o.rh||b)*Math.pow(t,1.2)),t2=(B-Math.abs(w)-1)/B,lo=t2<0?y:Math.round((o.rh||b)*Math.pow(t2,1.2));for(let Y=Math.min(lo+1,y);Y<=y;Y++)q(u,h+1+Y,w,k)}q(u,h+2+(o.rh||b),0,o.r||k)}
  for(const u of[-L,L])for(let w=-b;w<=b;w++){const t=(b+2-Math.abs(w))/(b+2);q.box(u,1,w,u,h+Math.round((o.rh||b)*Math.pow(t,1.2)),w,rcnR)}}
/* 銅獅子、銅缸、銅鶴 */
const rcnLion=(q,u,y,w,k=BXCO+12)=>{q.box(u-1,y,w-2,u+1,y+1,w+2,rcnW);q.box(u-1,y+2,w-2,u+1,y+3,w,k);q.box(u-1,y+2,w+1,u-1,y+3,w+1,k);q.box(u+1,y+2,w+1,u+1,y+3,w+1,k);q.box(u-1,y+4,w-1,u+1,y+5,w+1,k);q(u,y+4,w+2,k)};
const rcnRng=(a,b,s)=>{const r=[];for(let x=a;x<=b;x+=s)r.push(x);return r};
/* ---- 地形 ---- */
const rcnWz=u=>RCWZ+Math.sin(u/53)*17+Math.sin(u/23+2)*5,rcnWh=u=>52+13*Math.sin(u/47+.6)+4.5*Math.sin(u/19+1);
const rcnPitU=-440,rcnPitW=60,rcnQu=420,rcnQw=100;
function rcnHill(u,w){if(w>-330)return RCG;const n=N.b.n2(u/60,w/60),m=N.c.n2(u/17,w/17),e=sm(-330,-440,w);let h=RCG+e*(14+n*9+m*2.5+(w<-540?Math.min(1,(-540-w)/120)*(26+18*Math.sin(u/90+1)+n*10):0));const U=Math.max(-215,Math.min(215,u)),d=Math.hypot(Math.abs(w-rcnWz(U)),(u-U)*1.1),r=rcnWh(U)-Math.max(0,d-3)*.62+(d>5?m*1.6:0);return Math.max(RCG,Math.round(Math.max(h,r)))}
/* 胡同：一格一戶四合院，灰瓦；宮裡的用黃瓦紅牆 */
function rcnHut(u,w,set,pal){const G=RCG,cu=Math.floor(u/36),cw=Math.floor(w/32),x=u-cu*36-3,z=w-cw*32-2;if(x<0||x>30||z<0||z>27){set(G,pal?BXCO+2:BXCO+2);return}set(G,BXCO+1);const T=pal?rcnY:KWARA,Q=pal?rcnR:BXCO+1,v=hash(cu,3,cw);
  const hs=(d,D,l,E,H,door)=>{// d 進深方向 0..D，l 長度方向 0..E
    const e=d===0||d===D||l===0||l===E,t=Math.min(d,D-d),top=H+1+t;if(e)for(let y=1;y<top;y++)set(G+y,d===door&&y<=2&&l===(E>>1)?AIR:d===door&&y<H&&y>1&&l%3!==0?SHOJI:d===door&&l%3===0?(rcnR):Q);set(G+top,T)};
  if(z<=7&&x>=5&&x<=25)return hs(z,6+(z>6?1:0),x-5,20,4,z>6?7:6);if(z>=21&&x>=5&&x<=25)return hs(z-21,6,x-5,20,3,0);if(x<=6&&z>=9&&z<=19)return hs(x,6,z-9,10,3,6);if(x>=24&&z>=9&&z<=19)return hs(x-24,6,z-9,10,3,0);
  if(x===0||x===30||z===0||z===27){if(z===27&&x>26&&x<29)return;for(let y=1;y<=3;y++)set(G+y,Q);set(G+4,T);return}
  if(!pal){const a=x-11-(v*3|0),b=z-14;if(a===0&&b===0){for(let y=1;y<6;y++)set(G+y,LOG)}if(a*a+b*b<7)for(let y=5;y<=8;y++)if(a*a+b*b+(y-6)**2<8&&(a||b||y>5))set(G+y,LEAVES);if(x===19&&z===13)set(G+1,BXCO+2)}}
function rcnZone(u,w){const a=Math.abs(u);if(w<-325)return'hill';if(a<=212&&w>=-232&&w<=366)return'pal';if(a<=264&&w>=-288&&w<=430)return'moat';if(a<60&&w>366&&w<560)return'ax';if(Math.abs(u-rcnQu)<=130&&Math.abs(w-rcnQw)<=150)return'tt';if(Math.abs(u-rcnPitU)<=145&&Math.abs(w-rcnPitW)<=100)return'pit';return'city'}
const rcnRiv=u=>258-13*Math.cos(u/62);
function rcnCol(u,w,set){const G=RCG;set(0,BEDROCK);const z=rcnZone(u,w),a=Math.abs(u);
  if(z==='hill'){const h=rcnHill(u,w);for(let y=1;y<=h;y++)set(y,y===h?(hash(u,3,w)<.06?STONE:GRASS):y>h-3?DIRT:STONE);if(Math.abs(u-12)<=1&&w>RCWZ){set(h,hash(u,2,w)<.4?COBBLE:STONE);return}const q=hash(u,71,w);if(Math.abs(w-rcnWz(Math.max(-215,Math.min(215,u))))>9&&q<.09)set(h+1,q<.01?BUSH:TALLGRASS);return}
  for(let y=1;y<G;y++)set(y,y>G-3?DIRT:STONE);const v=hash(u,5,w);
  if(z==='pal'){// 宮牆高 8、厚 6，四面圍起來
    const wl=a>=206||w<=-226||w>=360&&a>66;if(wl){const o=a===212||w===-232||w===366,i=!o&&(a===206||w===-226||w===360);set(G,BXCO+2);for(let y=1;y<=8;y++)set(G+y,BXCO+2);if(o){set(G+9,BXCO+2);if((u+w)&1)set(G+10,BXCO+2)}if(i)set(G+9,rcnY);return}
    if(w>200&&w<330&&Math.abs(w-rcnRiv(u))<=4&&a<150){const d=Math.abs(w-rcnRiv(u));if(d>3.1){set(G,rcnW);set(G+1,rcnW);if((u&1)===0)set(G+2,rcnW);return}set(G-3,SAND);set(G-2,WATER);set(G-1,WATER);set(G,AIR);return}
    if(a<=3&&w>58){set(G,BXCO+1);return}if(a>118&&w<345||w<-172){return rcnHut(u,w,set,1)}
    set(G,v<.12?STONE:hash(u>>1,6,w>>1)<.3?BXCO+2:SBRICK);return}
  if(z==='moat'){const e=a>=257||w<=-281||w>=423&&a>66,i=a<=216&&w>=-236&&w<=370;if(a<70&&w>360){set(G,a<=3?BXCO+1:SBRICK);return}if(e||i||a>=70&&a<=72&&w>366){set(G,BXCO+1);if((a===257||w===-281||w===423&&a>72)&&(u+w)%2===0)set(G+1,BXCO+2);return}set(G-6,SAND);for(let y=G-5;y<G;y++)set(y,WATER);set(G,AIR);return}
  if(z==='ax'){set(G,a<=3?BXCO+1:a<44?SBRICK:GRASS);return}
  if(z==='tt'){const x=Math.abs(u-rcnQu),y=w-rcnQw;if(x<=3&&y>40){set(G,BXCO+1);return}if(x<=84&&Math.abs(y)<=100){set(G,hash(u>>1,6,w>>1)<.3?BXCO+2:SBRICK);return}set(G,GRASS);if(v<.05)set(G+1,TALLGRASS);return}
  if(z==='pit'){const x=u-rcnPitU,y=w-rcnPitW;if(Math.abs(x)<=132&&Math.abs(y)<=54){set(G,(u%6===0||w%6===0)?BXCO+1:BXCO);return}if(x>120&&Math.abs(y)<9||Math.abs(y-70)<5){set(G,BXCO+1);return}set(G,GRASS);if(v<.06)set(G+1,v<.01?FLOWER_R:TALLGRASS);return}
  const dr=(x,c)=>Math.abs(x-c)<=7,rd=dr(w,444)||dr(w,-306)||dr(u,278)||dr(u,-278)||dr(w,-70)&&a>264;if(rd){const c=Math.abs(w-444)<=7?w-444:Math.abs(w+306)<=7?w+306:Math.abs(w+70)<=7&&a>270?w+70:a-278;set(G,Math.abs(c)>=6?BXCO+1:c===0?ROADL:ROAD);return}
  rcnHut(u,w,set,0)}
function rcnTrees(u,w,put){const z=rcnZone(u,w),a=Math.abs(u);const tree=(h,L,V,r)=>{const b=z==='hill'?rcnHill(u,w):RCG;for(let y=1;y<=h;y++)put(u,b+y,w,L,1);for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)for(let y=0;y<=r+1;y++)if(i*i+j*j+(y-1)*(y-1)*1.4<r*r+1)put(u+i,b+h-1+y,w+j,V)};
  if(z==='hill'){if(hash(u,7,w)>.012)return;const U=Math.max(-215,Math.min(215,u));if(Math.abs(w-rcnWz(U))<15||w>-338||u>4&&u<24&&w>rcnWz(U)&&w<rcnWz(U)+60)return;if(hash(u,8,w)<.5){const b=rcnHill(u,w),h=6+hash(u,9,w)*4|0;for(let y=1;y<=h;y++)put(u,b+y,w,BXWD+8,1);for(let i=2;i<=h+1;i++){const r=i>h?0:((h-i)%3)*.6+(h-i)*.22+.6;for(let x=-3;x<=3;x++)for(let c=-3;c<=3;c++)if(Math.hypot(x,c)<=r)put(u+x,b+i,w+c,PINE)}return}return tree(4,LOG,hash(u,2,w)<.25?MPL+1:LEAVES,2)}
  if(z==='ax'){if((a===48||a===54)&&w%9===0&&w>380)tree(5,LOG,LEAVES,2);return}
  if(z==='tt'){const x=Math.abs(u-rcnQu),y=Math.abs(w-rcnQw);if((x>90||y>106)&&x>8&&u%7===0&&w%7===0&&hash(u,4,w)<.8)tree(6,BXWD+8,PINE,2);return}
  if(z==='pit'){const y=w-rcnPitW;if(Math.abs(u-rcnPitU)>138||Math.abs(y)>60)if(u%8===0&&w%8===0&&Math.abs(y-70)>8&&!(u-rcnPitU>120&&Math.abs(y)<14))tree(4,LOG,LEAVES,2);return}
  if(z==='moat'&&(a===262||w===-286)&&(u+w)%10===0)tree(5,LOG,LEAVES,2)}
/* ---- 地標 ---- */
const RCB={
 taihe(p){// 工字形三層漢白玉台基：上層半寬 50，每層外推 7
  const RC=[[50,-26,44],[30,-112,-20],[42,-160,-106]],HT=[3,6,8],lev=(u,w)=>{const a=Math.abs(u);for(let k=2;k>=0;k--){const e=(2-k)*7;for(const[h,c,d]of RC)if(a<=h+e&&w>=c-e&&w<=d+e)return HT[k]}return 0};
  for(let u=-65;u<=65;u++)for(let w=-175;w<=59;w++){const y=lev(u,w);if(!y)continue;let lo=y;for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]])lo=Math.min(lo,lev(u+i,w+j));const e=lo<y;p(u,y,w,e?rcnW:(Math.abs(u)<=3?BXCO+1:(u>>1)+(w>>1)&1?BXCO+2:STONE));if(!e){p(u,0,w,STONE);continue}
    for(let Y=lo+1;Y<y;Y++)p(u,Y,w,Y===lo+1||Y===y-1?rcnW:(u+w)&1?rcnW:BXCO+1);p(u,y+1,w,(u+w)&1?BXSL+9:rcnW);if(((u+w)&3)===0){p(u,y+2,w,BXSL+9)}
    if((u+w)%4===0)for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]])if(lev(u+i,w+j)<y)p(u+i,y-1,w+j,BXSL+9)}
  const q=rcnV(p,0,0,0);for(const[d,e]of[[1,44],[-1,-160]])for(let k=2;k>=0;k--){const W=e+d*(2-k)*7,t=HT[k],b=k?HT[k-1]:0;for(const[x0,x1]of d>0?[[-4,4],[-20,-15],[15,20],[-42,-38],[38,42]]:[[-4,4],[-18,-14],[14,18]])rcnRamp(q,x0,x1,W,d,t,b);// 正中的雲龍石雕
     for(let i=1;i<(t-b)*2;i++){const h2=2*t-i;for(let u=-1;u<=1;u++){p(u,h2>>1,W+d*i,(u+i)&1?BXCO+1:rcnW)}}}
  // 太和殿
  const h=rcnV(p,0,8,0);rcnHall(h,{a:32,b:18,h:7,xs:[4,10,15,21,26,32],zs:[18,12,5],doors:[0,-7,7,-13,13],door:2,back:1,ov:4,fl:BXCO+2,d:{in:4,sk:4,h2:2},rh:11,roof:{k:rcnY,k2:rcnY,pw:1.3,ra:16}});
  for(const x of[-4,4])for(const z of[-5,5,-12])h.box(x,1,z,x,12,z,GOLDL);// 六根蟠龍金柱
  for(let i=0;i<4;i++)h.box(-6+i,1+(i>>1),-10+0,6-i,1+(i>>1),-3-i,i&1?BXCO+12:GOLDL);h.box(-3,1,-10,3,2,-6,BXCO+12);h.box(-3,2,-10,3,2,-6,rcnR);h.box(-3,3,-10,3,7,-10,GOLDL);h.box(-1,8,-10,1,8,-10,GOLDL);h.box(-1,3,-9,1,3,-8,GOLDL);h.box(-1,4,-9,1,5,-9,GOLDL);h(-1,4,-8,GOLDL);h(1,4,-8,GOLDL);for(let u=-1;u<=1;u++){h(u,1,-2,BXSL+9);h(u,1,-3,GOLDL);h(u,2,-4,BXSL+9);h(u,2,-5,GOLDL)}
  h.box(0,11,0,0,12,0,CHAIN);h(0,10,0,SEALAN);for(const u of[-24,-13,13,24])for(const w of[-8,6]){h(u,11,w,SEALAN);h(u,12,w,CHAIN)}for(const u of[-6,6]){h(u,1,-3,BXCO+12);h(u,2,-3,LANTERN)}
  p.box(-2,20,14,2,22,14,rcnB);p.box(-1,20,15,1,22,15,rcnB);p(0,21,15,GOLDL);p(0,20,15,GOLDL);p(0,22,15,GOLDL);p.chest(8,9,-14,5,2);
  // 月台上的銅龜、銅鶴、香爐，殿前的鎏金大缸
  for(const s of[-1,1]){for(const w of[26,34,41])for(const x of[8,24]){p(s*x,9,w,rcnW);p(s*x,10,w,CU1);p(s*x,11,w,BXSL+9)}p.box(s*30,9,30,s*30,11,30,BXCO+12);p(s*30,12,31,BXCO+12);p.box(s*36-1,9,33,s*36+1,9,35,BXCO+12);for(const x of[36,44]){p.box(s*x-1,9,20,s*x,10,21,GOLDL)}p.box(s*44,9,38,s*44,11,38,rcnW);p(s*44,12,38,BXCO+1)}
  // 中和殿、保和殿
  const m=rcnV(p,0,8,-72);rcnHall(m,{a:12,b:12,h:6,xs:[4,8,12],zs:[12,4],back:1,rh:9,ov:4,roof:{pyr:1,ra:16,pw:1.25}});m.box(-1,1,-3,1,1,-2,GOLDL);m.box(-1,2,-3,1,4,-3,GOLDL);m(0,5,0,SEALAN);
  const b=rcnV(p,0,8,-134);rcnHall(b,{a:25,b:12,h:6,xs:[3,8,14,19,25],zs:[12,5],back:1,ov:4,d:{in:3,sk:3,h2:2},rh:9,roof:{g:19,pw:1.25,gb:rcnR}});b.box(-3,1,-8,3,1,-5,BXCO+12);b.box(-2,2,-8,2,5,-8,GOLDL);b(0,2,-7,GOLDL);for(const u of[-14,0,14])b(u,8,0,SEALAN);p.chest(0,9,-138+2,5,1);
  // 體仁閣、弘義閣：兩層的樓閣，和廊廡圍成廣場
  for(const s of[-1,1]){const r=s<0?1:3,g=rcnV(p,s*104,0,90,r);g.box(-26,0,-12,26,2,12,BXCO+1);for(let u=-26;u<=26;u++)for(const w of[12])g(u,3,w,(u&1)?BXSL+9:rcnW);const t=rcnV(p,s*104,2,90,r);rcnHall(t,{a:23,b:9,h:7,xs:[3,8,13,18,23],zs:[9,4],ov:3,d:{in:2,sk:3,h2:7},rh:7,roof:{pw:1.2}});for(let u=-20;u<=20;u++)for(let y=12;y<=15;y++)t(u,y,7,u%5===0?rcnR:(u+y)&1?BXWD+9:rcnR);rcnRamp(g,-3,3,12,1,2,0);
    for(const[c,L]of[[18,44],[151,33]]){const e=rcnV(p,s*106,0,c,r);rcnGal(e,L,5,6,{rh:5})}
    const e=rcnV(p,s*46,0,190,0);rcnGal(rcnV(p,s*82,0,190,0),20,5,6,{rh:5,open:1});rcnGal(rcnV(p,s*38,0,190,0),7,5,6,{rh:5,open:1});const z=rcnV(p,s*53,1,190,0);rcnHall(z,{a:9,b:7,h:6,xs:[3,9],empty:1,back:1,door:2,ov:3,rh:7,roof:{g:7,pw:1.2}});z.box(-9,-1,-9,9,-1,9,rcnW);
    rcnLion(rcnV(p,s*14,0,212,0),0,1,0)}
  // 太和門
  {const g=rcnV(p,0,0,190);g.box(-29,1,-17,29,3,-17,rcnW);g.box(-29,1,17,29,3,17,rcnW);for(const u of[-29,29])g.box(u,1,-17,u,3,17,rcnW);g.box(-29,3,-17,29,3,17,BXCO+2);for(let u=-29;u<=29;u++)for(const w of[-17,17])g(u,4,w,u&1?BXSL+9:rcnW);for(let w=-17;w<=17;w++)for(const u of[-29,29])g(u,4,w,w&1?BXSL+9:rcnW);const t=rcnV(p,0,3,190);rcnHall(t,{a:24,b:12,h:6,xs:[3,8,13,18,24],zs:[12,5],po:8,back:1,ov:3,d:{in:3,sk:3,h2:2},rh:8,roof:{g:18,pw:1.2}});for(const d of[-1,1])for(const[x0,x1]of[[-4,4],[-16,-12],[12,16]])rcnRamp(g,x0,x1,d*17,d,3,0)}},
 wumen(p){// ㄇ字形墩台：高 12，正面寬 126，兩翼往南伸 92
  const ins=(u,w)=>{const a=Math.abs(u);return a<=63&&w>=-20&&w<=20||a<=63&&a>=38&&w>=20&&w<=92},gates=[[0,3],[-13,2],[13,2],[-31,2],[31,2]];
  for(let u=-63;u<=63;u++)for(let w=-20;w<=92;w++){if(!ins(u,w))continue;const e=!ins(u+1,w)||!ins(u-1,w)||!ins(u,w+1)||!ins(u,w-1);p(u,12,w,e?BXCO+2:SBRICK);if(e){for(let y=1;y<=11;y++)p(u,y,w,y<=2?BXCO+1:y===11?BXCO+2:rcnR);p(u,13,w,BXCO+2);p(u,14,w,(u+w)&2?BXCO+2:rcnY)}}
  for(const[c,r]of gates){const H=r===3?8:6;for(let w=-20;w<=20;w++)for(let u=c-r-1;u<=c+r+1;u++){const d=Math.abs(u-c);for(let y=0;y<=H+1;y++){const o=y<1?1:d<=r&&y<=H&&(w>16||y<=H-r||d*d+(y-(H-r))**2<=r*r+1)?0:1;p(u,y,w,o?(y===0?BXCO+1:w===20||w===-20?(d>r||y>H?rcnW:rcnR):BXCO+2):AIR)}}for(const s of[-1,1]){p.box(c+s*r,1,-2,c+s*r,H-2,2+r-2,rcnR);p(c+s*r,3,0,GOLDL)}p(c,H,-8,SEALAN);p(c,H,8,SEALAN)}
  // 正樓：60×25，重簷廡殿，總高 38
  p.box(-33,13,-15,33,13,15,rcnW);for(let u=-33;u<=33;u++)for(const w of[-15,15])if(Math.abs(u)>4)p(u,14,w,u&1?BXSL+9:rcnW);const h=rcnV(p,0,13,0);rcnHall(h,{a:30,b:12,h:7,xs:[4,11,17,24,30],zs:[12,5],back:1,doors:[0,-14,14],ov:4,d:{in:4,sk:4,h2:2},rh:10,roof:{ra:11,pw:1.25}});p.box(-2,1+24,9,2,26,9,rcnB);p(0,25,9,GOLDL);for(const u of[-20,-8,8,20])h(u,9,0,SEALAN);h.box(-1,1,-8,1,2,-7,GOLDL);p.chest(6,14,-9,5,1);h(-12,1,-4,JUKEBOX);h(12,1,-4,BELL);
  for(const s of[-1,1]){const r=s<0?1:3;for(const w of[0,82]){const t=rcnV(p,s*51,13,w);t.box(-9,0,-9,9,0,9,BXCO+2);rcnHall(t,{a:8,b:8,h:5,xs:[3,8],empty:1,back:1,door:1,po:2,ov:3,d:{in:2,sk:3,h2:2},rh:7,roof:{pyr:1,ra:9,pw:1.2}});t(0,5,0,SEALAN);for(const x of[-8,8])t.box(x,1,-1,x,3,1,AIR)}const e=rcnV(p,s*52,12,41,r);rcnGal(e,31,4,5,{rh:4});
   // 城台北面的馬道
   for(let i=0;i<=24;i++){const h2=24-i,f=h2>>1,u=s*(34+i);for(let w=-26;w<=-21;w++){if(f)p.box(u,1,w,u,f,w,w===-26||w===-21?BXCO+2:SBRICK);if(h2&1)p(u,f+1,w,BXSL);}p(u,f+1+(h2&1),-26,BXCO+2)}for(let w=-26;w<=-21;w++){p.box(s*33,1,w,s*33,12,w,SBRICK);p.box(s*32,1,w,s*32,12,w,SBRICK);}for(let u=32;u<=33;u++){p(s*u,13,-20,AIR);p(s*u,14,-20,AIR);p(s*u,13,-26,BXCO+2)}for(let w=-26;w<=-21;w++)p(s*31,13,w,BXCO+2)}
  // 內金水橋五座
  for(const c of[0,-13,13,-26,26]){const r=c?2:3;const wc=Math.round(rcnRiv(c))-370;for(let i=-9;i<=9;i++){const y=Math.abs(i)<3?2:Math.abs(i)<6?1:0;for(let u=c-r;u<=c+r;u++){p(u,y,wc+i,BXCO+1);if(Math.abs(i)<6)p(u,y-1,wc+i,Math.abs(i)<2?AIR:rcnW);p(u,y+1,wc+i,Math.abs(i)===6||Math.abs(i)===3?BXSL+9:AIR);p(u,y+2,wc+i,AIR)}for(const u of[c-r-1,c+r+1]){p.box(u,Math.max(0,y-1),wc+i,u,y+1,wc+i,rcnW);if(i%3===0)p(u,y+2,wc+i,rcnW)}}}}};
RCB.qinian=p=>{const T=[[45,2],[40,4],[35,5]];// 祈穀壇三層
  for(let u=-46;u<=46;u++)for(let w=-46;w<=46;w++){const l=(a,b)=>{const d=Math.hypot(a,b);return d<=35.3?5:d<=40.3?4:d<=45.3?2:0},y=l(u,w);if(!y)continue;let lo=y;for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]])lo=Math.min(lo,l(u+i,w+j));p(u,0,w,STONE);p(u,y,w,lo<y?rcnW:Math.hypot(u,w)%4<1?BXCO+1:STONE);if(lo<y){p.box(u,lo+1,w,u,y,w,rcnW);p(u,y+1,w,(u+w)&1?BXSL+9:rcnW)}}
  for(let r=0;r<4;r++){const q=rcnV(p,0,0,0,r);for(let k=2;k>=0;k--){const W=T[k][0],t=T[k][1],b=k?T[k-1][1]:0;for(const x of r&1?[0]:[0,-11,11]){const e=Math.round(Math.sqrt(W*W-x*x));q.box(x-3,t,e-3,x+3,t,e,rcnW);for(let u=x-3;u<=x+3;u++)for(let w=e-3;w<=e;w++){q(u,t+1,w,AIR);q(u,t+2,w,AIR)}rcnRamp(q,x-2,x+2,e,1,t,b)}}}
  const D=BXCO+9,wall=(y0,y1,r,fn)=>{for(let y=y0;y<=y1;y++)p.disc(0,y,0,r,(a,c)=>fn(a,c,y),r-1)},ang=(a,c)=>((Math.atan2(c,a)/Math.PI*6+12+.5)%1+1)%1;
  p.disc(0,6,0,14,(a,c)=>Math.hypot(a,c)>13?rcnW:Math.hypot(a,c)<2?BXCO+1:(Math.hypot(a,c)|0)%3?BXCO+2:STONE);p.disc(0,6,0,2,BXCO+1);
  for(let y=7;y<=14;y++)p.disc(0,y,0,12,(a,c)=>{const d=Math.hypot(a,c);if(d<11.3)return AIR;const k=Math.abs(ang(a,c)-.5)<.12;return y>=13?((a+c+40)&1?rcnN:rcnB):k?rcnR:y===7?rcnR:y===12?rcnB:(a+c+y)&1?GOLDL:rcnR});
  for(const[a,c]of[[0,12],[0,-12],[12,0],[-12,0]])for(let i=-2;i<=2;i++)for(let y=7;y<=11;y++)for(let j=0;j<2;j++){const s=c?Math.sign(c)*(12-j):i,t=a?Math.sign(a)*(12-j):i;a?p(t,y,i,AIR):p(i,y,s,AIR)}
  // 三層藍瓦圓簷
  const eave=(y0,R,r,h)=>{for(let a=-R;a<=R;a++)for(let c=-R;c<=R;c++){const d=Math.hypot(a,c);if(d>R+.3||d<=r-.7)continue;const f=x=>Math.round(h*Math.pow(Math.max(0,Math.min(1,(R-x)/(R-r))),1.15)),y=f(d),lo=f(d+1);for(let Y=Math.min(lo+1,y);Y<=y;Y++)p(a,y0+Y,c,d>R-.8?rcnB:D);if(d>R-3&&y>0)p(a,y0+y-1,c,rcnN)}};
  eave(14,16,11,4);wall(15,20,11,(a,c,y)=>y>=19?((a+c)&1?rcnN:rcnB):y>17?rcnR:rcnB);wall(18,20,10.4,(a,c,y)=>y===20?rcnY:(a+c)&1?rcnN:rcnB);eave(20,14,8,4);wall(21,26,8,(a,c,y)=>y>=25?((a+c)&1?rcnN:rcnB):y>23?rcnR:rcnB);
  const R=12;for(let a=-R;a<=R;a++)for(let c=-R;c<=R;c++){const d=Math.hypot(a,c);if(d>R+.3)continue;const f=x=>Math.round(9*Math.pow(Math.max(0,1-x/R),1.22)),y=f(d),lo=f(d+1);for(let Y=Math.min(lo+1,y);Y<=y;Y++)p(a,26+Y,c,D);if(d>R-3&&y>0)p(a,25+y,c,rcnN)}p.disc(0,35,0,1.4,GOLDL);p.box(0,36,0,0,38,0,GOLDL);p.disc(0,36,0,1,GOLDL);
  // 四根龍井柱、十二根金柱、藻井
  for(const s of[-1,1])for(const t of[-1,1])p.box(s*4,7,t*4,s*4,25,t*4,GOLDL);for(let i=0;i<12;i++){const t=(i+.5)*Math.PI/6,u=Math.round(Math.cos(t)*8.4),w=Math.round(Math.sin(t)*8.4);p.box(u,7,w,u,20,w,rcnR)}p.disc(0,25,0,7,(a,c)=>{const d=Math.hypot(a,c);return d<2?GOLDL:d<3?rcnR:((d|0)&1)?rcnN:rcnB});
  p(0,24,0,SEALAN);for(const[u,w]of[[6,0],[-6,0],[0,6]])p(u,20,w,SEALAN);p.box(-2,7,-6,2,7,-4,rcnR);p.box(-1,8,-6,1,10,-6,GOLDL);p(0,8,-5,GOLDL);for(const u of[-2,2])p(u,8,-5,CANDLE+3);p.chest(6,7,-3,0,2);p.box(-1,19,16,1,22,15,rcnB);p.box(-1,28,12,1,30,12,AIR);for(let y=22;y<=24;y++)p.box(-1,y,9,1,y,9,y===23?GOLDL:rcnB);p.box(-1,19,16,1,22,16,AIR);p.box(-1,19,15,1,22,15,AIR);
  // 圍牆、東西配殿、祈年門
  const C={k:rcnB,r:rcnB,pw:1.2};for(let k=-98;k<=98;k++)for(const s of[-82,82]){p.box(s,1,k,s,4,k,rcnR);p(s,5,k,rcnB);p(s-1,5,k,rcnB);p(s+1,5,k,rcnB);p(s,6,k,rcnB)}for(let u=-82;u<=82;u++)for(const w of[-98,98]){if(Math.abs(u)<4&&w<0||w>0&&Math.abs(u)<18)continue;p.box(u,1,w,u,4,w,rcnR);p.box(u,5,w-1,u,5,w+1,rcnB);p(u,6,w,rcnB)}
  for(const s of[-1,1]){const h=rcnV(p,s*66,2,0,s<0?1:3);h.box(-24,-1,-9,24,0,11,rcnW);rcnHall(h,{a:21,b:7,h:6,xs:[3,9,15,21],zs:[7,3],doors:[0,-12,12],ov:3,rh:7,fl:BXCO+2,roof:{...C,g:18}});rcnRamp(rcnV(p,s*66,0,0,s<0?1:3),-3,3,11,1,2,0)}
  {const g=rcnV(p,0,2,90);g.box(-18,-1,-9,18,0,9,rcnW);rcnHall(g,{a:15,b:6,h:6,xs:[3,9,15],zs:[6],empty:1,po:6,back:1,door:3,doors:[0,-9,9],ov:3,rh:7,roof:C});for(let u=-3;u<=3;u++)g.box(u,1,6,u,5,6,u===-3||u===3?rcnR:AIR);for(const d of[-1,1])rcnRamp(rcnV(p,0,0,90),-4,4,9*d,d,2,0)}};
/* 長城：沿著山脊 400 公尺，牆面用半格的磚跟著坡走，六座敵樓 */
RCB.wall=p=>{const S=SBRICK,Z=u=>Math.round(rcnWz(u))-RCWZ,H2=u=>Math.round((rcnWh(u)-RCG+8)*2),gr=(u,w)=>rcnHill(u,w+RCWZ)-RCG,K=(u,y,w)=>{const h=hash(u,y,w);return h<.07?MOSSY:h<.2?STONE:h<.27?COBBLE:S};
  for(let u=-200;u<=200;u++){const c=Z(u),h=H2(u),f=h>>1;for(let w=c-3;w<=c+3;w++){const e=Math.abs(w-c)===3,lo=Math.min(f-7,gr(u,w)-1);for(let y=lo;y<=f;y++)if(e||y>f-2||y===lo)p(u,y,w,y===f&&!e?((u+w)&1?BXCO+2:S):K(u,y,w));if(!e){if(h&1)p(u,f+1,w,BXSL);for(let y=f+1+(h&1);y<=f+6;y++)p(u,y,w,AIR)}else{p(u,f+1,w,S);p(u,f+2,w,w<c?S:(h&1?BXSL:AIR));if(w<c){if((u%4+4)%4<2)p(u,f+3,w,S);if(u%8===1)p(u,f+2,w,AIR)}if(u%12===5)p(u,f,w+Math.sign(w-c),BXSL)}}
    const c2=Z(u+1);if(c2!==c)for(let y=f-7;y<=f+2;y++)for(const w of[Math.min(c,c2)-3,Math.max(c,c2)+3])p(u,y,w,K(u,y,w))}
  const tw=[-180,-108,-38,34,104,172];tw.forEach((U,n)=>{const c=Z(U),f=H2(U)>>1;for(let a=-6;a<=6;a++)for(let b=-6;b<=6;b++){const e=Math.abs(a)===6||Math.abs(b)===6,lo=Math.min(gr(U+a,c+b)-1,f-9);for(let y=lo;y<=f+7;y++)if(e||y===f)p(U+a,y,c+b,e?K(U+a,y,c+b):BXCO+2);else if(y>f)p(U+a,y,c+b,AIR);p(U+a,f+7,c+b,e?S:BXCO+2);if(e){p(U+a,f+8,c+b,S);if((a+b)%4===0||(a+b)%4===1||(a+b)%4===-3)p(U+a,f+9,c+b,S)}}
    // 箭窗、門洞、內部的磚柱
    for(const s of[-6,6]){for(const a of[-4,0,4]){p.box(U+a,f+3,c+s,U+a,f+4,c+s,AIR);if(a)continue}for(let b=-1;b<=1;b++)for(let y=1;y<=(b?3:4);y++)p(U+s,f+y,c+b,AIR);for(const b of[-4,4])p.box(U+s,f+3,c+b,U+s,f+4,c+b,AIR)}for(const a of[-2,2])for(const b of[-2,2])p.box(U+a,f+1,c+b,U+a,f+6,c+b,S);for(let k=-5;k<=5;k++)for(const b of[-2,2])if(Math.abs(k)>3||Math.abs(k)<1)p(U+k,f+6,c+b,S);
    // 牆頂和門口的高低差：門內外接階磚
    for(const s of[-1,1]){let y=f;for(let i=7;i<=16;i++){const u=U+s*i,g=H2(u)>>1,cc=Z(u),t=g>y?Math.min(g,y+1):Math.max(g,y-1);if(t!==g)for(let w=cc-2;w<=cc+2;w++){if(t>g)p.box(u,g+1,w,u,t,w,S);else{for(let q=t+1;q<=g+1;q++)p(u,q,w,AIR);p(u,t,w,S)}for(let q=t+1;q<=t+5;q++)p(u,q,w,AIR)}y=t;if(t===g)break}for(let b=-1;b<=1;b++)for(let q=1;q<=3;q++)p(U+s*6,f+q,c+b,AIR)}
    p.lad(U-5,f+1,f+7,c-5,0);p(U,f+6,c,LANTERN);p(U+4,f+1,c-5,BARREL);if(n%2===0)p.chest(U+4,f+1,c+5,4,1);
    if(n%2){for(let a=-4;a<=4;a++)for(let b=-3;b<=3;b++)for(let y=f+8;y<=f+10;y++)p(U+a,y,c+b,Math.abs(a)===4||Math.abs(b)===3?(y===f+9&&a%3===0&&Math.abs(b)===3?AIR:S):AIR);p.box(U,f+8,c+3,U,f+9,c+3,AIR);for(let b=-4;b<=4;b++)for(let a=-5;a<=5;a++)p(U+a,f+11+Math.round((4-Math.abs(b))*.8),c+b,KWARA);for(const s of[-4,4])for(let b=-2;b<=2;b++)p(U+s,f+11+Math.round((3-Math.abs(b))*.8),c+b,S)}});
  // 南坡的登城石階（u 11～13）
  {const c=Z(12),f=H2(12)>>1;let w=c+3,y=f;for(let i=0;i<60;i++,w++){const g=gr(12,w);if(i>1&&y<=g)break;for(let u=11;u<=13;u++){p.box(u,Math.min(g,y)-1,w,u,y,w,S);for(let q=y+1;q<=y+4;q++)p(u,q,w,AIR)}for(const u of[10,14]){p.box(u,Math.min(g,y)-1,w,u,y+1,w,K(u,y,w))}if(i)y--}}};
/* 兵馬俑一號坑：拱頂大廳 230×72，坑長 230×寬 62、深 5；東端三列前鋒，後面九條過洞站滿軍陣 */
const RCPB=[];// 陶俑的位置，畫的時候用
RCB.pit=p=>{const I=IRONBLK;const rh=w=>Math.round(22*Math.sqrt(Math.max(0,1-(w/37.5)**2))*.86+3);
  for(let u=-121;u<=121;u++)for(let w=-37;w<=37;w++){const a=Math.abs(w),end=Math.abs(u)===121,y=rh(w),lo=a<37?rh(a+1):0,rib=(u+121)%11===0;for(let Y=Math.max(1,Math.min(lo+1,y));Y<=y;Y++)p(u,Y,w,a===37?(Y>2&&Y<8&&!rib?GLASS:BXCO+1):rib?I:a<3||a>7&&a<13||a>17&&a<23||a>27&&a<32?GLASS:BXCO+1);if(rib&&a<37&&!end){p(u,y-1,w,BXCO+2);p(u,y-3,w,BXPN+1);if(w%4===0)p(u,y-2,w,BXCO+2)}if(end)for(let Y=1;Y<y;Y++)p(u,Y,w,Y>8&&(w%6)&&Y%6?TGLS:BXCO+1);
    const pit=Math.abs(u)<=115&&a<=31;if(!pit){p(u,0,w,BXCO+2);continue}
    // 坑底是青磚，過洞寬 3，中間是夯土隔牆
    const m=((w+31)%6+6)%6,wall=m>=3&&w<30,front=u>107,mid=u<-107;p(u,-5,w,(u+w)&1?BXCO+2:STONE);let t=-5;if(wall&&!front&&!mid)t=-2-(hash(u>>1,4,w)<.25?1:0);const old=u<10&&hash(u>>2,8,w>>2)<.42;if(old&&!wall)t=-4+(hash(u,6,w)<.35?1:0);if(u<-30)t=wall?-2:Math.max(t,-3-(hash(u>>3,5,w>>1)<.4?1:0));for(let Y=-4;Y<=0;Y++)p(u,Y,w,Y<=t?(hash(u,Y,w)<.3?BXCO+12:TERRA+3):AIR);if(old&&u>-30&&!wall&&hash(u,9,w)<.12)p(u,t+1,w,TERRA)}
  // 坑壁和參觀走道的欄杆
  for(let u=-116;u<=116;u++)for(const w of[-32,32]){p.box(u,-5,w,u,-1,w,TERRA+3);p(u,0,w,BXCO+2);p(u,1,w,BXPN+1)}for(let w=-32;w<=32;w++)for(const u of[-116,116]){p.box(u,-5,w,u,-1,w,TERRA+3);p(u,0,w,BXCO+2);p(u,1,w,BXPN+1)}
  for(const w of[-24,0,24])for(let i=1;i<=9;i++){const f=-(i>>1)-(i&1?1:0);for(let d=-1;d<=1;d++){p(-116+i,f,w+d,TERRA+3);p.box(-116+i,-4,w+d,-116+i,f-1,w+d,TERRA+3);if(i%2)p(-116+i,f+1-0,w+d,SLAB_S);for(let y=f+1+(i&1);y<=0;y++)p(-116+i,y,w+d,AIR);p(-116,1,w+d,AIR)}}
  // 橫跨坑上的木棧道
  for(let w=-32;w<=32;w++){for(let u=-34;u<=-32;u++){p(u,0,w,BXWD+9);}for(const u of[-35,-31]){p(u,0,w,BXWD+9);p(u,1,w,BXPN+1)}if(w%8===0)for(const u of[-34,-32])p.box(u,-4,w,u,-1,w,BXWD+8)}for(const w of[-32,32])for(let u=-34;u<=-32;u++)p(u,1,w,AIR);
  // 東端大門和門口的字牌
  for(const s of[-1,1]){p.box(s*121,1,-6,s*121,6,6,GLASS);p.box(s*121,1,-2,s*121,4,2,AIR);p.box(s*121,7,-8,s*121,9,8,BXCO+3);for(let w=-5;w<=5;w+=2)p(s*122,8,w,GOLDL);p.box(s*122-(s>0?0:3),6,-9,s*122+(s>0?3:0),6,9,BXCO+2);for(const w of[-9,9])p.box(s*125,1,w,s*125,5,w,BXCO+2)}
  for(let u=-100;u<=100;u+=25)for(const w of[-35,35]){p(u,1,w,BXCO+3);p(u,2,w,LANTERN)}p.chest(118,1,-30,5,2);p.chest(-118,1,30,4,1);
  if(!RCPB.length){for(let w=-29;w<=29;w+=1.35)for(let r=0;r<3;r++)RCPB.push([113.5-r*1.7,w,r?0:1,0]);for(let k=0;k<11;k++){const c=-30+k*6;for(let i=0;i<64;i++){const u=105-i*1.55;if((k===2||k===5||k===8)&&i%16>8&&i%16<14){if(i%16===10)for(let h=0;h<4;h++)RCPB.push([u,c-1.05+h*.7,3,0]);continue}for(let j=0;j<4;j++){const z=hash(i,k,j);if(u<10&&(z<.42||hash(Math.floor(u)>>2,8,Math.floor(c)>>2)<.42))continue;RCPB.push([u+z*.2,c-1.08+j*.72,z>.96?2:z>.45?1:0,(z-.5)*.2])}}}}};
/* 陶俑模型：小方塊拼成真人大小，全部用一次繪製 */
let rcnPM=null,rcnPC=0;
function rcnGeo(B){const P=[],C=[],Nn=[],X=[];for(const[x,y,z,a,b,c,s]of B){const g=new rcn3.BoxGeometry(a,b,c);g.translate(x,y,z);const o=P.length/3,q=g.attributes;for(let i=0;i<q.position.count;i++){P.push(q.position.getX(i),q.position.getY(i),q.position.getZ(i));Nn.push(q.normal.getX(i),q.normal.getY(i),q.normal.getZ(i));C.push(s,s,s)}for(const i of g.index.array)X.push(o+i);g.dispose()}const g=new rcn3.BufferGeometry();g.setAttribute('position',new rcn3.Float32BufferAttribute(P,3));g.setAttribute('normal',new rcn3.Float32BufferAttribute(Nn,3));g.setAttribute('color',new rcn3.Float32BufferAttribute(C,3));g.setIndex(X);return g}
function rcnWar(t){const B=[[0,.03,0,.5,.06,.42,.8]];for(const s of[-1,1])B.push([s*.12,.12,.04,.15,.12,.28,.6],[s*.12,.36,0,.17,.4,.2,.95]);B.push([0,.72,0,.46,.36,.34,.86],[0,.55,0,.5,.08,.38,.7],[0,1.1,0,.46,.5,.28,1]);if(t)for(let i=0;i<4;i++)B.push([0,.86+i*.13,0,.49,.05,.31,.72]);for(const s of[-1,1]){B.push([s*.3,1.16,0,.16,.42,.2,t?.8:.95],[s*.31,.9,.1,.13,.16,.3,.95],[s*.31,.86,.27,.09,.11,.1,1.1])}B.push([0,1.38,0,.26,.08,.22,.75],[0,1.44,0,.14,.1,.14,1],[0,1.6,.01,.21,.27,.23,1.08],[0,1.58,.135,.05,.09,.04,1.1],[0,1.51,.13,.12,.025,.02,.6],[-.055,1.63,.13,.05,.02,.02,.5],[.055,1.63,.13,.05,.02,.02,.5],[0,1.7,-.03,.24,.12,.24,.7]);if(t===2)B.push([0,1.79,-.02,.32,.07,.2,.6],[-.1,1.86,-.1,.12,.12,.12,.6],[.1,1.86,-.1,.12,.12,.12,.6]);else B.push([.05,1.81,-.05,.12,.14,.12,.7]);return rcnGeo(B)}
function rcnHorse(){const B=[[0,1.05,-.1,.5,.55,1.5,1],[0,1.38,.7,.28,.62,.34,1],[0,1.66,.98,.24,.28,.58,1.04],[0,1.6,1.28,.2,.2,.1,.85],[0,1.62,.6,.08,.4,.4,.65],[0,1,-.92,.1,.5,.12,.7]];for(const s of[-1,1]){for(const z of[-.68,.48])B.push([s*.17,.42,z,.15,.84,.17,.94],[s*.17,.05,z+.02,.17,.1,.2,.7]);B.push([s*.08,1.86,.82,.06,.14,.06,.9])}return rcnGeo(B)}
function rcnArmy(T){if(rcnPM||!RCPB.length)return;rcnPM=new rcn3.Group();const M=new rcn3.MeshLambertMaterial({vertexColors:true}),o=new rcn3.Object3D(),c=new rcn3.Color();for(let t=0;t<4;t++){const L=RCPB.filter(v=>v[2]===t),m=new rcn3.InstancedMesh(t===3?rcnHorse():rcnWar(t),M,L.length);L.forEach(([u,w,,r],i)=>{o.position.set(THX+rcnPitU+u+.5,RCG-4,T.Z+rcnPitW+w+.5);o.rotation.set(0,Math.PI/2+r,0);const s=.97+hash(i,t,5)*.07;o.scale.set(s,s,s);o.updateMatrix();m.setMatrixAt(i,o.matrix);const k=hash(i,t,9);c.setRGB(.5+k*.12,.36+k*.1,.26+k*.09);m.setColorAt(i,c)});m.frustumCulled=false;m.castShadow=false;rcnPM.add(m)}scene.add(rcnPM)}
function rcnTick(dt,u,w){if((rcnPC-=dt)<=0){rcnPC=.3;rcnArmy(rcnT);if(rcnPM)rcnPM.visible=Math.hypot(u-rcnPitU,w-rcnPitW)<230}}
/* 紫禁城角樓：九梁十八柱，三重簷，高 27.5 公尺 */
RCB.tower=p=>{p.box(-10,8,-10,10,8,10,BXCO+2);for(let k=-10;k<=10;k++)for(const s of[-10,10]){p.box(k,0,s,k,8,s,BXCO+2);p.box(s,0,k,s,8,k,BXCO+2);p(k,9,s,k&1?BXCO+2:BXSL);p(s,9,k,k&1?BXCO+2:BXSL)}const t=rcnV(p,0,8,0);rcnHall(t,{a:6,b:6,h:4,xs:[2,6],empty:1,back:1,door:1,po:1,ov:2,d:{in:1,sk:2,h2:2},rh:8,roof:{pyr:1,ra:7,pw:1.2,uw:2}});for(let r=0;r<4;r++){const g=rcnV(p,0,8,0,r);for(let w=4;w<=9;w++)for(let u=-3;u<=3;u++){const y=5+Math.round((3-Math.abs(u))*1.1);g(u,y,w,rcnY);if(w===9){for(let q=4;q<y;q++)g(u,q,w,q===4?rcnB:rcnR);if(Math.abs(u)===2)g.box(u,1,w,u,4,w,rcnR)}}for(let u=-1;u<=1;u++)for(let y=1;y<=3;y++)for(let w=5;w<=8;w++)g(u,y,w,AIR)}t(0,4,0,SEALAN);
  const g=p.jq||1;p.box(-g*13-2,8,-2,-g*13+2,8,2,BXCO+2);p.box(-g*10,9,-1,-g*10,10,1,AIR);for(let i=0;i<16;i++){const h2=16-i,f=h2>>1;for(let w=11;w<=13;w++){p.box(-g*(10+i)+0,1,-w,-g*(10+i),f,-w,BXCO+2);if(h2&1)p(-g*(10+i),f+1,-w,BXSL)}}p.box(-10,9,-10,-10,10,-10,AIR);p.box(-10,8,-13,-9,8,-11,BXCO+2);p.box(-9,1,-13,-9,7,-11,BXCO+2);p.box(-9,9,-10,-9,10,-10,AIR);p.chest(3,9,-3,5,1)};
const rcnT=thmAdd({k:'china1',real:1,H:128,n:'真實比例・中國',sn:'神州通行證',d:'1 格就是 1 公尺：紫禁城、天壇、長城、兵馬俑',in:'這裡的一切都是真實大小，往北走就是午門',R:760,G:RCG,sp:[0,520,0,.08],fr:[14,520],fb:BXCO+6,pad:4,col:rcnCol,trees:rcnTrees,
 marks:[{k:'wumen',n:'紫禁城午門',h:'高 38 公尺，北面有馬道可以上城台',u:0,w:370,r:62,br:130,nf:1,lod:4,a:[0,60]},{k:'taihe',n:'太和殿',h:'穿過午門和太和門，連台基高 35 公尺',u:0,w:0,r:90,br:216,nf:1,lod:4,a:[0,90]},{k:'qinian',n:'天壇祈年殿',h:'紫禁城東邊，高 38 公尺',u:rcnQu,w:rcnQw,r:50,br:112,nf:1,lod:2,a:[0,60]},{k:'wall',n:'萬里長城',h:'北邊的山脊上，連續 400 公尺、六座敵樓',u:0,w:RCWZ,r:34,br:206,nf:1,lod:4,a:[2,5,(Math.round((rcnWh(2)-RCG+8)*2)>>1)+1]},{k:'pit',n:'兵馬俑一號坑',h:'紫禁城西邊的拱頂大廳，坑長 230 公尺',u:rcnPitU,w:rcnPitW,r:60,br:130,nf:1,lod:4,a:[128,0]},{k:'tower',n:'紫禁城角樓',h:'宮城東南角，三重簷的角樓，高 27.5 公尺',u:209,w:363,r:16,br:30,nf:1,lod:2,a:[-30,-20]}],
 zone(u,w){return{hill:'燕山山脊',pal:'紫禁城',moat:'筒子河',ax:'午門前',tt:'天壇',pit:'秦始皇陵',city:'胡同'}[rcnZone(Math.floor(u),Math.floor(w))]},
 loot:()=>[[BREAD,2,4,.6],[TEAEG,2,4,.5],[TANGH,1,3,.5],[EMERALD,3,8,.6],[GINGOT,2,6,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]],tick:rcnTick,clear(){if(rcnPM){scene.remove(rcnPM);for(const m of rcnPM.children)m.geometry.dispose();rcnPM=null}},
 onStamp(n,N){if(n===N)achieve('rcnall')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#9cc8ea',0,0,120,72);R('#e6eef4',0,30,120,14);g.fillStyle='#7f9a86';g.beginPath();g.moveTo(0,40);for(let x=0;x<=120;x+=4)g.lineTo(x,30+Math.sin(x/13)*6);g.lineTo(120,60);g.lineTo(0,60);g.fill();for(let x=0;x<=120;x+=3)R('#cfc4b0',x,27+Math.sin(x/13)*6,2,4);R('#b9b4aa',0,60,120,12);for(const[y,w]of[[58,84],[54,76],[50,68]])R('#f6f4ee',60-w/2,y,w,3.4);R('#a83226',34,38,52,12);for(let x=36;x<86;x+=6)R('#6d1c16',x,40,3,10);R('#2f6c9a',34,36,52,2);g.fillStyle='#e6b030';g.beginPath();g.moveTo(26,37);g.lineTo(36,31);g.lineTo(84,31);g.lineTo(94,37);g.fill();R('#2f6c9a',40,28,40,3);g.beginPath();g.fillStyle='#e6b030';g.moveTo(32,29);g.lineTo(46,17);g.lineTo(74,17);g.lineTo(88,29);g.fill();R('#e6b030',45,14,3,4);R('#e6b030',72,14,3,4)}});
for(const m of rcnT.marks)if(RCB[m.k])m.build=RCB[m.k];
ACHV.push(['rcnall','萬里江山','走遍真實比例的中國五大名勝']);

/* ==== 第二個世界：東南亞與韓國 ====
   吳哥窟 中央塔高 65（地面起算）、第一迴廊 215×187、第二迴廊 115×100、第三層 60×60、護城河寬 190、參道長 350 → 遊戲同尺寸。正面朝西（−u）
   雙子星塔 高 452、樓面直徑 46、天橋長 58、離地 170 → 遊戲同尺寸
   勤政殿 30×21、連月台約 25 高 → 遊戲 31×21／25 */
const RSA=[200,0],RSK=[620,420],RSS=[200,-560];
const rsaZ=(u,w)=>{if(w<-330)return'kr';if(u>395&&w>120||u>470)return'kl';if(u<-495)return'way';if(u<-305)return'moat';if(Math.abs(w)<330)return'ang';return'jun'};
const rsaHill=(u,w)=>{if(w>-720)return RCG;const n=N.b.n2(u/70,w/70),m=N.c.n2(u/19,w/19),e=sm(-720,-900,w);return Math.max(RCG,Math.round(RCG+e*(70+45*Math.exp(-(((u-150)/120)**2))+n*22+m*4)))};
/* 吉隆坡街區：48 格一塊，馬路 12。離雙子星塔 176 格內的高樓在 rsaTown 蓋，這裡只鋪路；更外圍是三層店屋 */
const rsaIn=(cu,cw)=>{const u=cu*48+29-RSK[0],w=cw*48+29-RSK[1];return Math.abs(u)<=158&&Math.abs(w)<=(w>0?210:158)&&!(Math.abs(u)<128&&w>-93&&w<208)};
function rsaCity(u,w,set){const cu=Math.floor(u/48),cw=Math.floor(w/48),x=u-cu*48,z=w-cw*48,G=RCG;if(x<12||z<12){const c=x<12&&z<12,t=x<12?x:z;if(!c&&(t<2||t>9))set(G,BXCO+1);else set(G,!c&&t===6&&((x<12?w:u)&3)<2?ROADL:ROAD);return}
  const v=hash(cu,7,cw),a=x-13,b=z-13,W=33;set(G,BXCO+2);if(rsaIn(cu,cw))return;if(v<.2){set(G,GRASS);if(hash(u,3,w)<.05)set(G+1,FLOWER_R);return}if(a<0||b<0||a>W||b>W)return;
  // 三排店屋，每戶寬 6
  const d=b%12,sh=Math.floor(a/6),q=hash(sh+cu*9,2,cw*9+(b/12|0)),H=8+(q*3|0);if(d>9)return;const e=d===0||d===9||a===0||a===W||a%6===0;if(e)for(let y=1;y<H;y++)set(G+y,(d===0||d===9)&&a%6?(y<4?(y<3&&a%6===3?AIR:GLASS):y%4===2&&a%6%2?LITW:[BXCO,SANDSTONE,BXCO+11,BXCO+8,BXCO+6][q*5|0]):BXCO+1);set(G+H,d===0||d===9?BXCO:TERRA)}
/* 高樓群：玻璃帷幕、分段退縮、裙樓 */
function rsaTown(p){const G=0;for(let cu=Math.floor((RSK[0]-200)/48);cu<=Math.floor((RSK[0]+200)/48);cu++)for(let cw=Math.floor((RSK[1]-220)/48);cw<=Math.floor((RSK[1]+220)/48);cw++){if(!rsaIn(cu,cw))continue;const v=hash(cu,7,cw),U=cu*48+29-RSK[0],W=cw*48+29-RSK[1],H=48+(v*110|0),t=v*7%1*4|0,K1=[BXCO,BXCO+1,SANDSTONE,IRONBLK][t],K2=t===2?BXCO+8:TGLS,R=9+(v*31%1*4|0);
    const box=(r,r2,y0,y1,f)=>{for(let y=y0;y<=y1;y++){for(let a=-r;a<=r;a++){p(U+a,y,W-r2,f(a,y));p(U+a,y,W+r2,f(a,y))}for(let c=-r2;c<=r2;c++){p(U-r,y,W+c,f(c,y));p(U+r,y,W+c,f(c,y))}}for(let a=-r;a<=r;a++)for(let c=-r2;c<=r2;c++)p(U+a,y1,W+c,BXCO+2)};
    box(16,16,G,7,(a,y)=>y===0?BXCO+1:y<4?(a%6===0?K1:Math.abs(a)<2&&y<4?AIR:GLASS):y<7?(a%6?LITW:K1):K1);const f=(a,y)=>y%4===0||(t===1||t===2)&&a%4===0?K1:hash(a+U,y>>2,W)<.07?LITW:K2;box(R,R+1,8,H*.72|0,f);box(R-2,R-1,(H*.72|0)+1,H,f);box(R-5,R-4,H+1,H+4,()=>K1);if(v>.6)p.box(U,H+5,W,U,H+18,W,BXPN+1)}}
function rsaCol(u,w,set){const G=RCG,z=rsaZ(u,w),v=hash(u,5,w);set(0,BEDROCK);
  if(z==='kr'){const h=rsaHill(u,w);for(let y=1;y<h;y++)set(y,y>h-3?DIRT:STONE);if(h>G){set(h,h>70&&N.c.n2(u/14,w/14)>.25?STONE:GRASS);if(v<.04)set(h+1,TALLGRASS);return}
    const x=u-RSS[0],y=w-RSS[1],a=Math.abs(x);if(a<=75&&y>=-75&&y<=190){if(a<=55&&y>=-48&&y<=82){set(G,a<=2?BXCO+1:a<=5&&y>0?BXCO+2:v<.06?BXCO:hash(u>>1,5,w)<.6?BXCO+1:STONE);return}set(G,a<=4&&y>82?BXCO+1:SAND);return}
    if(a<=82&&y>=-82&&y<=196){set(G,GRASS);if(a===80||y===-80||y===194&&a>14){for(let i=1;i<=5;i++)set(G+i,i<3?STONE:BXCO+1);set(G+6,KWARA)}return}if(Math.abs(y-206)<=9){set(G,y===206?ROADL:Math.abs(y-206)>7?BXCO+1:ROAD);return}return rcnHut(u,w,set,0)}
  for(let y=1;y<G;y++)set(y,y>G-3?DIRT:STONE);
  if(z==='kl'){const x=u-RSK[0],y=w-RSK[1],a=Math.abs(x);if(a<=110&&y>=-75&&y<=190){const d=Math.hypot(x/58,(y-118)/34);if(d<1){set(G-2,BXCO+8);set(G-1,WATER);set(G,WATER);return}if(d<1.12){set(G,BXCO+1);return}if(y<66){set(G,(u+w)%4===0?BXCO+2:BXCO+1);return}const p2=Math.hypot(x/78,(y-118)/54);if(Math.abs(p2-1)<.035){set(G,TERRA);return}set(G,GRASS);if(v<.03)set(G+1,v<.012?FLOWER_R:TALLGRASS);return}return rsaCity(u,w,set)}
  if(z==='jun'){set(G,GRASS);if(v<.18)set(G+1,v<.06?FERN:TALLGRASS);return}
  const L=RSA[0]-u,a=Math.abs(w);// L 是往西離中央塔幾公尺
  if(z==='moat'){if(a<=6){set(G,a===6?STONE:SANDSTONE);set(G+1,a===6?BXCO+2:v<.3?STONE:SANDSTONE);if(a===6)set(G+2,L%3?BXSL+0:SBRICK);return}if(a===7){for(let y=G-5;y<=G;y++)set(y,SBRICK);return}if(u<=-493||u>=-307){set(G,SBRICK);return}for(let y=G-5;y<=G-1;y++)set(y,WATER);set(G-6,SAND);set(G,AIR);if(v<.012&&a>14)set(G,LILY);return}
  if(z==='way'){set(G,a<=6?SANDSTONE:GRASS);if(a>8&&v<.08)set(G+1,TALLGRASS);return}
  if(L>=160&&L<476&&a<=5){set(G,STONE);set(G+1,a===5?BXCO+2:v<.25?STONE:SANDSTONE);if(a===5)set(G+2,L%4?BXSL+0:SBRICK);if(a===5&&L%4===0)set(G+3,BXSL+0);return}
  const pd=Math.abs(L-212),pw=a-42;if(pd<=33&&Math.abs(pw)<=26){if(pd>31||Math.abs(pw)>24){set(G,SBRICK);return}set(G-3,SAND);set(G-2,WATER);set(G-1,WATER);set(G,v<.06?LILY:AIR);return}
  if(L>=482&&L<=486&&a>116){if(a<300)for(let y=1;y<=5;y++)set(G+y,y===5?STONE:TERRA+2);set(G,SANDSTONE);return}
  set(G,v<.04&&L<130?SAND:GRASS);if(v>.86)set(G+1,TALLGRASS)}
function rsaTrees(u,w,put){const z=rsaZ(u,w),G=RCG;const palm=h=>{for(let y=1;y<=h;y++)put(u,G+y,w,BXWD+24,1);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]])for(let i=1;i<4;i++)put(u+a*i,G+h+(i>2?0:1),w+b*i,LEAVES);put(u,G+h+1,w,LEAVES)},rnd=(g,h,r,L,V)=>{for(let y=1;y<=h;y++)put(u,g+y,w,L,1);for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)for(let y=-1;y<=r;y++)if(i*i+j*j+y*y*2<r*r+1)put(u+i,g+h+y,w+j,V)};
  if(z==='kr'){const h=rsaHill(u,w),x=u-RSS[0],y=w-RSS[1],a=Math.abs(x);if(h>G){if(hash(u,7,w)<.012)rnd(h,5,2,BXWD+8,PINE);return}if(a>60&&a<78&&y>-74&&y<186&&u%9===0&&w%9===0)rnd(G,6,2,BXWD+8,PINE);return}
  if(z==='kl'){const x=u-RSK[0],y=w-RSK[1];if(Math.abs(x)<=106&&y>70&&y<186){const d=Math.hypot(x/58,(y-118)/34);if(d>1.42&&u%9===0&&w%9===0)(hash(u,1,w)<.45?palm(9):rnd(G,6,3,LOG,LEAVES));return}if(Math.abs(x)<=106&&y>-75&&y<66&&Math.abs(x)>88&&w%10===0&&Math.abs(x)===96)palm(10);return}
  if(z==='moat')return;const L=RSA[0]-u,a=Math.abs(w),q=hash(u,7,w);
  if(z==='jun'||z==='way'&&a>16||a>150&&L<475||L<-105){if(q<.011){const g=hash(u,8,w);g<.3?palm(12+(g*20|0)):rnd(G,9+(g*7|0),4,BXWD+24,LEAVES)}return}
  if(L>165&&L<470&&(a===22||a===80)&&(L|0)%14===0)palm(13)}
const RSB={
 petronas(p){rsaTown(p);const D=51,sec=y=>y<=236?23:y<=290?21.4:y<=326?19:y<=344?16:y<=360?12.5:y<=370?9:y<=378?6:0,ins=(a,c,R)=>{const x=Math.abs(a),z=Math.abs(c),s=.72*R;if(Math.max(x,z)<=s||(x+z)*.7071<=s)return true;for(let k=0;k<8;k++){const t=(k+.5)*Math.PI/4;if(Math.hypot(a-Math.cos(t)*.745*R,c-Math.sin(t)*.745*R)<=.215*R)return true}return false};
  const M=new Map(),cells=R=>{let c=M.get(R);if(!c){c={e:[],f:[]};const n=Math.ceil(R);for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++)if(ins(a,b,R))(ins(a+1,b,R)&&ins(a-1,b,R)&&ins(a,b+1,R)&&ins(a,b-1,R)?c.f:c.e).push([a,b]);M.set(R,c)}return c};
  const ob=y=>y>=170&&y<=177||y>=341&&y<=345;for(const s of[-1,1]){const U=s*D;for(let y=0;y<=378;y++){const R=sec(y),c=cells(R),n=sec(y+1);for(const[a,b]of c.e)p(U+a,y,b,y<9?(y===8?IRONBLK:(a+b)%5===0?BXCO+1:GLASS):ob(y)&&y%4?GLASS:(y>=236&&n<R||y%12===0&&(a*3+b*5)%7===0||y>340&&y%4===0&&(a+b)%3===0)?SEALAN:y%4===0?IRONBLK:y%4===3?BXCO+1:hash(a+U,y>>2,b)<.025?LITW:TGLS);
      if(y===0||y===170||y===174||y===340||n<R||y%12===8&&y<330)for(const[a,b]of c.f)p(U+a,y,b,n<R?BXCO+1:y===0?((a^b)&3?BXCO:BXCO+12):BXCO+1);if((y%12===4&&y<330||y===177||y===173||y===344||y===7))for(let k=0;k<8;k++){const t=k*Math.PI/4;p(U+Math.cos(t)*R*.55,y,Math.sin(t)*R*.55,SEALAN)}
      if(y===340)for(let k=0;k<16;k++){const t=k*Math.PI/8;p(U+Math.cos(t)*R*.75,y,Math.sin(t)*R*.75,SEALAN)}
      if(n<R&&n)for(const[a,b]of c.e)p(U+a,y+1,b,BXPN+1)}
     // 塔尖：桅杆、環和頂端的球
     for(let y=379;y<=452;y++){const r=y<390?3:y<412?2:y<430?1:0;p.disc(U,y,0,r,(a,c)=>y%4===0?BXCO+1:IRONBLK,r>1?r-1.2:-1);if(r&&y>384&&y<424&&y%3===0)p.disc(U,y,0,r+1,y%6===0?SEALAN:IRONBLK,r)}gtBall(p,U,430,0,2.4,IRONBLK);p(U,452,0,GLOW);
     // 側面 44 層的副樓
     {const X=U+s*10,Z=-31,n=cells(12);for(let y=0;y<=178;y++){for(const[a,b]of n.e)if(!ins(X+a-U,Z+b,23))p(X+a,y,Z+b,y<9?(y===8?IRONBLK:GLASS):y%4===0?IRONBLK:y%4===3?BXCO+1:hash(a+X,y>>2,b)<.025?LITW:TGLS);if(y===178||y===0)for(const[a,b]of n.f)p(X+a,y,Z+b,BXCO+1)}}
     // 入口：南面大門和雨庇
     for(let a=-3;a<=3;a++)for(let b=10;b<=24;b++)for(let y=1;y<=5;y++)p(U+a,y,b,AIR);for(let a=-8;a<=8;a++)for(let b=16;b<=28;b++)if(!ins(a,b,23)){p(U+a,7,b,IRONBLK);p(U+a,0,b,BXCO+1)}for(const a of[-8,8])p.box(U+a,1,28,U+a,6,28,IRONBLK);
     p.box(U,1,0,U,341,0,GLIFT);for(let y=8;y<=332;y+=4)if(y%12===8)p(U,y,0,GLIFT);p.box(U-6,1,-9,U+6,1,-9,BXWD+9);p.chest(U+5,341,-4,5,2);p(U-5,341,-4,JUKEBOX);
     // 天橋入口
     for(let y=170;y<=177;y++)for(let i=16;i<=26;i++)for(let b=-2;b<=2;b++){const x=U-s*i;if(y===170||y===174)p(x,y,b,BXCO+1);else if(ins(U-s*i-U,b,23))p(x,y,b,AIR)}}
  // 天橋：兩層，長 58，下面是人字形的撐腳
  for(let u=-30;u<=30;u++){for(let w=-2;w<=2;w++){p(u,170,w,BXCO+1);p(u,174,w,BXCO+1);p(u,178,w,IRONBLK);for(const y of[171,172,173,175,176,177])if(Math.abs(w)<2)p(u,y,w,AIR);else p(u,y,w,u%6===0?IRONBLK:GLASS);p(u,169,w,u%6===0||Math.abs(w)===2?IRONBLK:AIR)}if(u%10===0){p(u,173,0,SEALAN);p(u,177,0,SEALAN)}}
  for(const s of[-1,1])for(let i=0;i<=100;i++){const t=i/100;for(const w of[-1,1]){const x=Math.round(s*(2+t*27)),y=Math.round(168-t*52);p(x,y,w,IRONBLK);p(x,y-1,w,IRONBLK)}}gtBall(p,0,168,0,2,IRONBLK);p.chest(3,171,1,4,1);
  // 南側水舞與階梯廣場
  for(const x of[-36,-24,-12,0,12,24,36])for(let y=0;y<=(x%24===0?7:4);y++)p(x,y,86+Math.round(x*x/200),y>5?ICE:BXPN);for(const x of[-88,88])for(const w of[-40,-10,20,50]){p.box(x,1,w,x,5,w,LPOST);p(x,6,w,LHEAD)}
  p.box(-9,1,30,9,1,34,BXCO+12);p.box(-8,1,31,8,1,33,WATER)},
 angkor(p){const q=rcnV(p,0,0,0,3),K=(u,y,w)=>{const h=hash(u,y,w);return hash(u>>1,y>>1,w>>1)<.16?SANDSTONE:h<.5?SBRICK:h<.7?BXCO+2:h<.84?STONE:h<.94?COBBLE:MOSSY},RF=(l,y)=>(l&1)?BXCO+2:STONE;
  /* 一圈迴廊：u0..u1、w0..w1 外框，y 地板高，H 牆高，D 深；open 外側是方柱（第一迴廊），不然是有石欞窗的牆 */
  const ring=(u0,u1,w0,w1,y,H,D,yb,open)=>{for(let u=u0-3;u<=u1+3;u++)for(let w=w0-3;w<=w1+3;w++){const d=Math.min(u-u0,u1-u,w-w0,w1-w);if(d>D+1)continue;const l=(d===u-u0||d===u1-u)?w:u;
     if(d<0){const t=y+d*2+1;if(t>yb)for(let Y=yb+1;Y<=(d===-1?y-1:d===-2?yb+Math.ceil((y-yb)/2):yb+1);Y++)q(u,Y,w,K(u,Y,w));continue}
     if(d<=D)for(let Y=yb+1;Y<=y;Y++)if(d===0||d===D||Y===y)q(u,Y,w,Y===y?(hash(u,Y,w)<.3?STONE:SANDSTONE):K(u,Y,w));if(d>D)continue;
     for(let Y=1;Y<=H;Y++)q(u,y+Y,w,d===0?(open?(l%3===0||Y===H?K(u,Y,w):AIR):(l%6<3&&l%6>-1&&Y>1&&Y<H-1?BXPN+1:K(u,Y,w))):d===D?(open&&Y>1&&Y<H?(hash(l>>1,Y,3)<.35?BXCO+1:SANDSTONE):K(u,Y,w)):AIR);
     const m=D/2,r=Math.round(3.4*Math.sqrt(Math.max(0,1-((d-m)/(m+.9))**2)));q(u,y+H+r,w,RF(l));q(u,y+H+Math.max(1,r-1),w,RF(l));if(d===Math.round(m)&&l%2===0)q(u,y+H+r+1,w,BXSL+0);}};
  const fill=(u0,u1,w0,w1,y)=>{for(let u=u0;u<=u1;u++)for(let w=w0;w<=w1;w++)q(u,y,w,hash(u,y,w)<.5?SBRICK:hash(u,1,w)<.5?STONE:BXCO+2)};
  /* 蓮苞形的塔：折角方形，九層，每層邊緣有尖飾 */
  const bud=(U,W,y0,R,H,top=1)=>{const n=9,rd=(a,c)=>Math.max(Math.abs(a),Math.abs(c),(Math.abs(a)+Math.abs(c))*.7);for(let y=0;y<H*top;y++){const i=Math.floor(y/H*n),t=i/n,r=Math.max(.6,R*Math.pow(1-Math.pow(t,1.75),.72)),lst=Math.floor((y+1)/H*n)!==i,r2=lst?r+.6:r,N0=Math.ceil(r2);for(let a=-N0;a<=N0;a++)for(let c=-N0;c<=N0;c++){const d=rd(a,c);if(d<=r2+.2&&(d>r2-2.2||y>H*.8))q(U+a,y0+y,W+c,K(U+a,y,c));else if(lst&&d<=r2+1.2&&d>r2+.2&&(a+c+40)%3===0)q(U+a,y0+y,W+c,BXWA+1)}}if(top===1){q.box(U,y0+H-1,W,U,y0+H,W,STONE)}};
  /* 塔身：四面有門廊 */
  const cella=(U,W,y0,R,H)=>{for(let a=-R;a<=R;a++)for(let c=-R;c<=R;c++){const d=Math.max(Math.abs(a),Math.abs(c),(Math.abs(a)+Math.abs(c))*.7);if(d>R)continue;for(let y=1;y<=H;y++)q(U+a,y0+y,W+c,d>R-2?K(U+a,y,W+c):AIR);q(U+a,y0+H,W+c,K(a,H,c))}
    for(let k=0;k<4;k++){const g=rcnV(q,U,y0,W,k);for(let w=R-3;w<=R+3;w++)for(let u=-2;u<=2;u++){for(let y=1;y<=5;y++)g(u,y,w,Math.abs(u)===2?K(u+U,y,w+W):AIR);g(u,6+(2-Math.abs(u)),w,STONE);g(u,6,w,SBRICK)}for(let u=-2;u<=2;u++)for(let y=6;y<=9-Math.abs(u);y++)g(u,y,R+4,SANDSTONE)}q(U,y0+H-1,W,SEALAN)};
  /* 1:1 的石階：從 (w 高處) 往外往下 */
  const st=(g,x0,x1,w,yt,yb)=>{for(let i=0;yt-i>yb;i++)for(let x=x0-1;x<=x1+1;x++){const e=x<x0||x>x1;for(let y=yb+1;y<=yt-i;y++)if(e||y>yt-i-2)g(x,y,w+i,e?K(x,y,w+i):SANDSTONE);if(e&&i%3===0)g(x,yt-i+1,w+i,BXSL+0);if(!e)for(let y=1;y<=4;y++)g(x,yt-i+y,w+i,AIR)}};
  // 第一層：迴廊 187×215，地板高 3
  fill(-93,93,-84,130,2);ring(-93,93,-85,130,3,6,6,0,1);
  // 第二層：115×100，地板高 11
  for(let u=-50;u<=50;u++)for(let w=-50;w<=65;w++)if(Math.max(Math.abs(u)-28,Math.abs(w)-28)>-2)q(u,11,w,hash(u,2,w)<.5?SBRICK:STONE);ring(-50,50,-50,65,11,5,4,2,0);
  // 第三層：60×60 的陡壁高台，地板高 23
  for(let y=12;y<=23;y++){const e=30+Math.round((23-y)*.45)+((y-12)%4===3?1:0);for(let k=-e;k<=e;k++)for(const s of[-e,e])for(let i=0;i<2;i++){q(k,y,s-Math.sign(s)*i,K(k,y,s));q(s-Math.sign(s)*i,y,k,K(s,y,k))}}for(let u=-30;u<=30;u++)for(let w=-30;w<=30;w++)q(u,23,w,hash(u,3,w)<.4?SBRICK:STONE);ring(-28,28,-28,28,23,5,4,22,0);
  // 第三層內的十字迴廊
  for(let k=-24;k<=24;k++)for(let j=-3;j<=3;j++)for(const x of[0,1]){const u=x?k:j,w=x?j:k;if(Math.abs(k)<9)continue;for(let y=24;y<=28;y++)q(u,y,w,Math.abs(j)===3?(k%3===0||y===28?K(u,y,w):AIR):AIR);q(u,29+Math.round(2.4*Math.sqrt(1-(j/3.6)**2)),w,RF(k))}
  cella(0,0,23,8,11);bud(0,0,34,9,31);for(const s of[-1,1])for(const t of[-1,1]){cella(s*26,t*26,23,5,9);bud(s*26,t*26,32,6,18);cella(s*46,(t>0?61:-46),11,4,8);bud(s*46,t>0?61:-46,19,5,14,.62)}
  // 十二道陡梯；四面塔門
  for(let k=0;k<4;k++){const g=rcnV(q,0,0,0,k);for(const x of[0,-26,26]){st(g,x-1,x+1,29,23,11);for(let i=-1;i<=1;i++)for(let y=24;y<=27;y++)for(let w=23;w<=30;w++)g(x+i,y,w,AIR);for(let y=24;y<=28;y++)for(const i of[-2,2])g(x+i,y,29,SANDSTONE);for(let i=-3;i<=3;i++)for(let y=28;y<=31-Math.abs(i);y++)g(x+i,y,29,SANDSTONE)}}
  const gate=(U,W,y,k,D,h)=>{const g=rcnV(q,U,y,W,k);for(let w=-1;w<=D+2;w++)for(let u=-4;u<=4;u++){const a=Math.abs(u);if(a>1&&a<4&&w<=D-0&&w>=0)continue;for(let Y=1;Y<=h;Y++)g(u,Y,-w,a<=1&&Y<=h-1?AIR:a===2||a>=1&&Y===h?K(u,Y,w):a<=1?AIR:K(u,Y,w))}for(let w=-D-1;w<=1;w++)for(let u=-5;u<=5;u++){g(u,h+1+Math.max(0,4-Math.abs(u)),w,STONE);if(w===1||w===-D-1)for(let Y=h;Y<=h+Math.max(0,4-Math.abs(u));Y++)g(u,Y,w,SANDSTONE)}};
  gate(0,130,3,0,6,6);gate(0,-85,3,2,6,6);gate(93,22,3,1,6,6);gate(-93,22,3,3,6,6);gate(0,65,11,0,4,6);gate(0,-50,11,2,4,6);gate(50,8,11,1,4,6);gate(-50,8,11,3,4,6);
  st(rcnV(q,0,0,0,0),-2,2,131,3,0);st(rcnV(q,0,0,0,2),-2,2,86,3,0);st(rcnV(q,0,0,22,1),-2,2,94,3,0);st(rcnV(q,0,0,22,3),-2,2,94,3,0);
  // 第一層到第二層：十字形中庭，四個水池，三道上坡的石階
  for(let w=66;w<=124;w++)for(let u=-24;u<=24;u++){const x=Math.abs(u),c=x<=3||Math.abs(w-96)<=3||x>=20||w>=118||w<=75,col=(x===3||x===20||x===24)&&w%3===0||(Math.abs(w-96)===3||w===118)&&u%3===0;q(u,3,w,c?SANDSTONE:AIR);if(!c){q(u,2,w,WATER);continue}if(w<76||w>120)continue;if(col&&!(x<3&&Math.abs(w-96)<=3)&&!(Math.abs(w-96)<3&&(x===3||x===20))&&!(x<3&&w===118))for(let y=4;y<=8;y++)q(u,y,w,K(u,y,w));if(x<=3||Math.abs(w-96)<=3||x>=20)q(u,9+(x<=3?Math.round(2.4*Math.sqrt(1-(x/3.6)**2)):Math.abs(w-96)<=3?Math.round(2.4*Math.sqrt(1-((w-96)/3.6)**2)):Math.round(1.8*Math.sqrt(1-((x-22)/2.6)**2))),w,RF(x<=3||x>=20?w:u))}
  for(const x of[0,-22,22]){st(rcnV(q,0,0,0,0),x-1,x+1,66,11,3);for(let i=-1;i<=1;i++)for(let y=12;y<=15;y++)for(let w=60;w<=66;w++)q(x+i,y,w,AIR)}
  // 參道盡頭的十字平台
  for(let w=131;w<=161;w++)for(let u=-16;u<=16;u++){if(!(Math.abs(u)<=7||w>=140&&w<=152)||w<135&&Math.abs(u)<4)continue;const e=Math.abs(u)===(w>=140&&w<=152?16:7);q(u,1,w,K(u,1,w));q(u,2,w,SANDSTONE);if(e&&w%4)q(u,3,w,BXSL+0)}for(let u=-3;u<=3;u++)q(u,1,162,SANDSTONE);
  for(const s of[-1,1]){q.box(s*7,3,159,s*7,5,160,STONE);q.box(s*8-(s>0?0:2),5,161,s*8,7,161,STONE);
   // 第二層前面的藏經閣
   for(let u=-4;u<=4;u++)for(let w=-6;w<=6;w++){const e=Math.abs(u)===4||Math.abs(w)===6;q(s*36+u,12,46+w,K(u,1,w));for(let y=13;y<=16;y++)q(s*36+u,y,46+w,e&&!(Math.abs(w)===6&&u===0&&y<16)?K(u,y,w):AIR);q(s*36+u,17+Math.round(3*Math.sqrt(1-(u/4.6)**2)),46+w,RF(w))}}
  // 中央塔裡的佛龕、浮雕迴廊的燈火
  q.box(-1,24,-2,1,25,-1,SANDSTONE);q.box(-1,26,-2,1,28,-2,GOLDL);q(0,26,-1,GOLDL);q(0,27,-1,GOLDL);for(const x of[-2,2])q(x,24,-2,CANDLE+2);p.chest(4,24,0,0,2);p.chest(-128,4,4,1,1);for(let k=-84;k<=128;k+=8)for(const s of[-90,90])q(s,4,k,k%16?AIR:LANTERN);for(let k=-88;k<=88;k+=16)for(const w of[-82,127])if(Math.abs(k)>6)q(k,4,w,LANTERN)},
 angwest(p){// 西塔門：寬 235，三座塔門；兩側藏經閣。中心在 L=486
  const q=rcnV(p,0,0,0,3),K=(u,y,w)=>{const h=hash(u,y,w);return hash(u>>1,y>>1,w>>1)<.16?SANDSTONE:h<.5?SBRICK:h<.7?BXCO+2:h<.84?STONE:h<.94?COBBLE:MOSSY};for(let u=-117;u<=117;u++)for(let w=-6;w<=6;w++){const a=Math.abs(w),dr=[0,-14,14,-112,112].some(c=>Math.abs(u-c)<=(c?1:2));q(u,0,w,SANDSTONE);q(u,1,w,a>4?K(u,1,w):SANDSTONE);if(a>4)continue;for(let y=2;y<=6;y++)q(u,y,w,dr?AIR:w===4?(u%3===0||y===6?K(u,y,w):AIR):w===0||w===-4&&!(u%6>1&&u%6<5&&y>2&&y<6)?K(u,y,w):w===-4?BXPN+1:AIR);const r=Math.round(3*Math.sqrt(1-(w/5)**2));q(u,6+Math.max(1,r),w,(u&1)?BXCO+2:STONE);if(r>1)q(u,5+r,w,STONE)}
  for(const[U,H]of[[0,12],[-14,9],[14,9]]){for(let y=7;y<=8+H;y++){const t=(y-7)/(H+1),r=(U?5:6)*Math.pow(1-t*t*(U?.6:.5),.7),n=Math.ceil(r);for(let a=-n;a<=n;a++)for(let c=-n;c<=n;c++){const d=Math.max(Math.abs(a),Math.abs(c),(Math.abs(a)+Math.abs(c))*.7);if(d<=r&&(d>r-2||y>6+H)&&!(y>6+H&&hash(a+U,y,c)<.5))q(U+a,y,c,K(a+U,y,c))}}for(const s of[-1,1])for(let a=-4;a<=4;a++)for(let y=6;y<=10-Math.abs(a);y++)q(U+a,y,s*7,SANDSTONE);for(const s of[-1,1])for(const a of[-3,3])q.box(U+a,1,s*7,U+a,6,s*7,K(a,3,s));q(U,6,0,SEALAN)}
  for(const s of[-1,1]){for(let w=7;w<=9;w++)for(let u=-5;u<=5;u++)q(u,1,s*w,SANDSTONE);
   for(let u=-7;u<=7;u++)for(let w=-20;w<=20;w++){const X=s*38+u,Z=-156+w,x=Math.abs(u),z=Math.abs(w);if(x>5&&z>5&&z<18)continue;q(X,1,Z,K(u,1,w));q(X,2,Z,SANDSTONE);if(x>4||z>17)continue;const e=x===4||z===17;for(let y=3;y<=7;y++)q(X,y,Z,e&&!(z===17&&x<2&&y<6)&&!(x===4&&z%4===2&&y>3&&y<6)&&!(x===4&&z<2&&y<6)?K(u,y,w):AIR);q(X,8+Math.round(3*Math.sqrt(1-(u/4.7)**2)),Z,(w&1)?BXCO+2:STONE)}for(let i=0;i<2;i++)for(let u=-1;u<=1;u++)q(s*38+u,1,-156+21+i,i?BXSL+0:STONE)}
  // 那伽（七頭蛇）
  for(const s of[-1,1]){for(let y=1;y<=5;y++)q(s*6,y,13,STONE);for(let k=-3;k<=3;k++)q.box(s*6+k,4+3-Math.abs(k)>>0,14,s*6+k,6+(3-Math.abs(k)),14,hash(k,1,s)<.5?STONE:BXCO+2)}p.chest(0,2,20,4,1)},
 geun(p){const S=BXCO+1,KR={k:KWARA,k2:BXCO+3,r:rcnW,gb:BRICK,pw:1.3,un:rcnN,ed:BXCO+2};
  // 兩層月台
  for(const[a,c0,c1,y0,y1]of[[27,-18,34,0,1],[22,-14,27,1,3]])for(let u=-a;u<=a;u++)for(let w=c0;w<=c1;w++){const e=Math.abs(u)===a||w===c0||w===c1;p(u,y1,w,hash(u,y1,w)<.4?STONE:S);if(e){for(let y=y0+1;y<=y1;y++)p(u,y,w,S);p(u,y1+1,w,(u+w)%3===0?S:BXSL+9)}}
  {const q=rcnV(p,0,0,0);for(const[x0,x1]of[[-3,3],[-15,-12],[12,15]]){rcnRamp(q,x0,x1,27,1,3,1,S);rcnRamp(q,x0,x1,34,1,1,0,S)}for(const r of[1,3]){const g=rcnV(p,0,0,8,r);rcnRamp(g,-2,2,22,1,3,1,S);rcnRamp(g,-2,2,27,1,1,0,S)}p.box(0,2,28,0,2,28,BXCO)}
  for(const s of[-1,1])for(const[x,w,y]of[[22,27,4],[27,34,2],[22,-14,4],[27,-18,2],[4,27,4],[4,34,2]]){p(s*x,y,w,S);p(s*x,y+1,w,STONE)}for(const s of[-1,1]){p.box(s*19,4,14,s*19,5,14,CU1);p(s*19,6,14,GOLDL)}
  const h=rcnV(p,0,3,0);rcnHall(h,{a:15,b:10,h:6,xs:[4,9,15],zs:[10,5],po:0,back:1,doors:[0],door:2,ov:4,wl:rcnN,c:rcnR,dr:rcnN,lt:SHOJI,fl:BXCO+2,b1:rcnN,b2:rcnR,b3:rcnN,d:{in:3,sk:3,h2:3},rh:8,roof:{...KR,g:10}});
  for(let u=-14;u<=14;u++)for(const w of[-10])if(Math.abs(u)>2)for(let y=2;y<=5;y++)h(u,y,w,u%5===0?rcnR:(u+y)&1?rcnN:SHOJI);for(let w=-9;w<=9;w++)for(const u of[-15,15])for(let y=2;y<=5;y++)h(u,y,w,w%5===0?rcnR:(w+y)&1?rcnN:SHOJI);
  h.box(-4,1,-8,4,1,-4,rcnR);h.box(-2,2,-7,2,2,-5,rcnR);h(0,3,-6,GOLDL);h.box(-1,3,-7,1,4,-7,rcnR);ncPic(h,-4,3,-8,['bbbbbbbbb','brbbbbbwb','bbbbgbbbb','bgbgggbgb','ggggggggg'],{b:rcnB,r:rcnR,w:rcnW,g:rcnN});h.box(-4,8,-8,4,8,-4,rcnR);h.box(-1,8,-6,1,8,-5,SEALAN);for(const u of[-4,4])for(const w of[-8,-4])h.box(u,2,w,u,7,w,rcnR);for(const u of[-9,9])for(const w of[-5,5])h(u,9,w,SEALAN);h(0,12,0,GOLDL);p.chest(10,4,-7,5,2);p.box(-1,15,8,1,16,8,BXCO+3);
  // 品階石
  for(let i=0;i<12;i++)for(const s of[-1,1])p(s*7,1,40+i*3,BXWA+1);
  // 四周的雙排行閣（102×126）和勤政門
  const cor=(q,L)=>{for(let u=-L;u<=L;u++){const c=u%4===0;for(let w=-4;w<=4;w++){q(u,1,w,S);for(let y=2;y<=6;y++)q(u,y,w,AIR);const t=6-Math.abs(w);q(u,7+Math.round(t*.8),w,KWARA);q(u,6+Math.round(t*.8),w,rcnN)}for(const w of[-6,-5,5,6])q(u,7+(Math.abs(w)===5?1:0),w,KWARA);q(u,13,0,rcnW);for(let y=2;y<=5;y++){q(u,y,-4,c?rcnR:y<4?S:y===4&&u%4===2?SHOJI:BXCO);if(c){q(u,y,0,rcnR);q(u,y,4,rcnR)}}q(u,6,4,u&2?rcnN:rcnR);q(u,6,0,rcnN);if(u%12===0)q(u,6,2,GLOW)}};
  const q1=rcnV(p,-51,0,17,1),q2=rcnV(p,51,0,17,3);cor(q1,62);cor(q2,62);cor(rcnV(p,0,0,-45,0),51);cor(rcnV(p,-30,0,79,2),21);cor(rcnV(p,30,0,79,2),21);
  p.box(-2,2,-49,2,5,-49,AIR);
  {const g=rcnV(p,0,1,79);g.box(-13,-1,-8,13,0,8,S);rcnHall(g,{a:9,b:5,h:6,xs:[3,9],zs:[5],empty:1,po:5,back:1,door:2,doors:[0,-6,6],ov:4,wl:rcnR,dr:rcnR,b1:rcnN,b2:rcnR,b3:rcnN,fl:S,d:{in:2,sk:3,h2:2},rh:5,roof:{...KR,ra:5}});for(const x of[-6,0,6])for(let u=x-2;u<=x+2;u++)for(let y=1;y<=5;y++){g(u,y,0,AIR);g(u,y,-5,AIR)}for(const d of[-1,1])for(let u=-9;u<=9;u++){p(u,1,79+d*9,BXSL+9)}}
  // 光化門：石造城台三個拱門，上面重簷門樓
  for(let u=-17;u<=17;u++)for(let w=186;w<=198;w++){const e=Math.abs(u)===17||w===186||w===198;for(let y=0;y<=7;y++){const d=[0,-10,10].some(c=>{const x=Math.abs(u-c),r=c?1.5:2.5,h=c?4:5;return y>0&&y<=h&&x<=r&&(y<=h-1||x<r-.5)}),wl=[0,-10,10].some(c=>Math.abs(Math.abs(u-c)-(c?2:3))<.6);p(u,y,w,d?AIR:(e||y===7||y===0||wl||y>4)?(hash(u,y,w)<.3?BXCO+1:STONE):AIR)}if(e){p(u,8,w,BRICK);p(u,9,w,KWARA)}}
  {const g=rcnV(p,0,7,192);rcnHall(g,{a:12,b:4,h:4,xs:[4,12],zs:[4],empty:1,po:4,back:1,ov:2,dr:rcnN,wl:rcnR,b1:rcnN,b2:rcnR,b3:rcnN,fl:S,d:{in:1,sk:2,h2:2},rh:4,roof:{...KR,ra:4,uw:2}});for(let i=0;i<14;i++){const f=7-(i>>1);for(let w=182;w<=185;w++){p.box(4+i,1,w,4+i,f-(i&1),w,STONE);if(i&1)p(4+i,f,w,BXSL)}}p.box(2,1,182,3,7,185,STONE);p.box(2,8,186,3,9,186,AIR)}
  // 石燈
  for(const s of[-1,1])for(const w of[100,120,140,160]){p.box(s*12,1,w,s*12,2,w,STONE);p(s*12,3,w,LANTERN)}rcnLion(rcnV(p,-16,0,176),0,1,0,STONE);rcnLion(rcnV(p,16,0,176),0,1,0,STONE)}};
const rsaT=thmAdd({k:'seasia1',real:1,H:480,n:'真實比例・吳哥、吉隆坡、首爾',sn:'亞洲通行證',d:'1 格就是 1 公尺：吳哥窟、452 公尺的雙子星塔、景福宮',in:'走過護城河，前面就是吳哥窟',R:960,G:RCG,sp:[-512,0,-1.571,.05],fr:[-512,9],fb:SANDSTONE,pad:5,col:rsaCol,trees:rsaTrees,
 marks:[{k:'angwest',n:'吳哥窟西塔門',h:'走過 190 公尺寬的護城河就到',u:RSA[0]-486,w:0,r:40,br:182,nf:1,lod:4,a:[-15,0,2]},{k:'angkor',n:'吳哥窟中央塔群',h:'參道長 350 公尺，中央塔高 65 公尺',u:RSA[0],w:0,r:110,br:166,nf:1,lod:2,a:[-170,0,2]},{k:'petronas',n:'雙子星塔',h:'高 452 公尺，塔中央可以升到天橋和觀景層',u:RSK[0],w:RSK[1],r:85,br:192,nf:1,lod:4,a:[0,56]},{k:'geun',n:'景福宮勤政殿',h:'北邊的首爾，月台上的雙層大殿',u:RSS[0],w:RSS[1],r:70,br:202,nf:1,lod:4,a:[0,52]}],
 zone:(u,w)=>({kr:'首爾',kl:'吉隆坡',moat:'吳哥窟護城河',way:'吳哥窟西參道',ang:'吳哥窟',jun:'熱帶雨林'})[rsaZ(Math.floor(u),Math.floor(w))],
 loot:()=>[[BREAD,2,4,.6],[TEAEG,2,4,.5],[EMERALD,3,8,.6],[GINGOT,2,6,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]],onStamp(n,N){if(n===N)achieve('rsaall')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#f6b878',0,0,120,72);R('#fbdca6',0,34,120,16);R('#56774e',0,54,120,18);for(const x of[88,104]){g.fillStyle='#8fa6b8';g.beginPath();g.moveTo(x+4,2);g.lineTo(x+6,14);g.lineTo(x+9,24);g.lineTo(x+10,58);g.lineTo(x-2,58);g.lineTo(x-1,24);g.lineTo(x+2,14);g.fill();for(let y=18;y<58;y+=4)R('#d5e0e8',x-1,y,10,1)}R('#d5e0e8',96,38,9,3);for(const[x,h,w]of[[10,22,9],[24,26,10],[38,36,12],[54,26,10],[67,22,9]]){g.fillStyle='#6b5a4c';g.beginPath();g.moveTo(x-w/2,58);g.quadraticCurveTo(x-w/2-1,58-h*.6,x,58-h);g.quadraticCurveTo(x+w/2+1,58-h*.6,x+w/2,58);g.fill()}R('#6b5a4c',2,48,74,10);for(let x=4;x<74;x+=4)R('#40342c',x,51,2,5);R('#6fa0a8',0,60,84,12);R('#c9a878',34,58,9,14)}});
for(const m of rsaT.marks)if(RSB[m.k])m.build=RSB[m.k];
ACHV.push(['rsaall','亞洲奇觀','走遍吳哥窟、雙子星塔和勤政殿']);
/* 導覽員：站在每個地標入口，說尺寸和故事 */
const RCNSAY={taihe:['太和殿面寬 64 公尺，從廣場走上來要爬三層漢白玉台基。','殿裡六根金柱圍著寶座，皇帝登基就在這裡。'],wumen:['午門城台高 12 公尺，正面的門以前只有皇帝能走。','北邊的馬道可以走上城台，看看整座紫禁城。'],qinian:['祈年殿沒有用一根大樑，全靠柱子和斗栱撐起來。','中間四根龍井柱代表四季，外圈十二根代表十二個月。'],wall:['這一段城牆高 8 公尺，牆頂寬得可以五個人並排走。','敵樓裡面有梯子，爬到屋頂可以看見遠方的下一座敵樓。'],pit:['每一尊陶俑的臉都不一樣，身高大約 1.8 公尺。','坑裡的土牆原本架著木頭屋頂，塌下來才把陶俑埋住。'],tower:['角樓有三重屋簷，傳說是照著蟈蟈籠子設計的。'],angwest:['護城河寬 190 公尺，吳哥窟是少見的面朝西方的寺廟。'],angkor:['第一迴廊繞一圈約 800 公尺，牆上刻滿浮雕。','通往最高層的石階非常陡，慢慢走。'],petronas:['塔的正中央有升降光柱，天橋在 170 公尺高的地方。','兩座塔都是 452 公尺，1998 年蓋好時是世界最高。'],geun:['廣場上的石碑叫品階石，文武百官照官階站好。','殿裡的屏風畫著太陽、月亮和五座山峰。']};
function rcnGuide(mb){swing();mobSound(mb,1);const T=thmAt(),L=T&&RCNSAY[mb.gk]||['這裡的一切都是真實大小，慢慢看。'];mb.gi=((mb.gi==null?-1:mb.gi)+1)%L.length;toast('導覽員：「'+L[mb.gi]+'」',true);return true}
function rcnSpawn(){const T=thmAt();if(!T||mobs.some(m=>m.type==='rcngd'))return;const u=P.p.x-THX,w=P.p.z-T.Z;for(const m of T.marks){const U=m.u+m.a[0]+3,W=m.w+m.a[1]+(m.k==='wall'?0:2);if(Math.hypot(U-u,W-w)>45)continue;const x=THX+U,z=T.Z+W;if(!loadedAt(x,z))return;let y=thmG(T,m)+(m.a[2]||1)+3;while(y>1&&!SOLID[getBlock(x,y-1,z)])y--;const v=spawnMob('rcngd',x+.5,y+.05,z+.5);if(v){v.gk=m.k;v.home=[v.p.x,v.p.y,v.p.z]}return}}
Object.assign(MOBDEF,{rcngd:{name:'導覽員',hp:20,w:.6,h:1.8,speed:.7,body:0xe8b890,drops:[],sound:[440,540],use:rcnGuide,mk:({P2,m,mat,mats,pivot,legs,root})=>{const s=mat(0x2f6fb0),t=mat(0x2a3040),k=mat(0x1c1614),y=mat(0xffd040),r=mat(0xd83830);mats.push(s,t,k,y,r);for(const q of[-1,1]){const p=pivot(q*.13,.75,0);boxM(.22,.75,.25,t,0,-.37,0,p);legs.push(p);boxM(.16,.6,.2,s,q*.37,1.06,.04,root)}boxM(.54,.72,.3,s,0,1.1,0,root);boxM(.2,.14,.03,y,0,1.14,.17,root);const h=pivot(0,1.48,0);P2.head=h;boxM(.42,.44,.42,m,0,.22,0,h);boxM(.46,.16,.46,r,0,.44,0,h);boxM(.36,.05,.2,r,0,.38,.3,h);for(const q of[-1,1])boxM(.06,.08,.03,k,q*.1,.22,.22,h);boxM(.14,.03,.03,k,0,.1,.22,h);boxM(.04,1.4,.04,k,.46,1.3,.16,root);boxM(.36,.24,.02,y,.64,1.88,.16,root)}}});
Object.assign(BCW,{rcngd:'真實比例世界的地標入口'});TAPFRIEND.add('rcngd');rcnT.spawn=rsaT.spawn=rcnSpawn;
// 西南角的角樓（和東南角同一座，不另外算地標）
rcnT.all.push({k:'_jl',u:-209,w:363,r:16,br:30,nf:1,T:rcnT,done:0,build:p=>{p.jq=-1;RCB.tower(p)}});
