'use strict';
/* 真實比例：北京與張家界。beijing1 北京、zhangjia1 張家界。1 格 = 1 公尺，地面 G=12。+w 是南。會用到 realchina.js 的 rcnV、rcnHall */
const RBJG=12;
/* ---- 共用的小工具 ---- */
const rbjMod=(a,n)=>((a%n)+n)%n,rbjV=(k,u,y,w)=>typeof k==='function'?k(u,y,w):k;
// 一塊平面形狀的外框：[u,w,沿著牆的座標,朝向 0 南北 1 東西 2 轉角]
function rbjEdge(a,b,c,d,ins){const L=[];for(let u=a;u<=b;u++)for(let w=c;w<=d;w++){if(!ins(u,w))continue;const x=!ins(u-1,w)||!ins(u+1,w),z=!ins(u,w-1)||!ins(u,w+1);if(x||z)L.push([u,w,x?w:u,x&&z?2:x?1:0])}return L}
const rbjRect=(a,b,c,d)=>rbjEdge(a,b,c,d,(u,w)=>u>=a&&u<=b&&w>=c&&w<=d);
const rbjLine=(p,a,b,k)=>{const n=Math.max(1,Math.ceil(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]),Math.abs(b[2]-a[2]))));for(let i=0;i<=n;i++){const t=i/n;p(Math.round(a[0]+(b[0]-a[0])*t),Math.round(a[1]+(b[1]-a[1])*t),Math.round(a[2]+(b[2]-a[2])*t),k)}};
const rbjOff=(p,U,Y,W)=>{const q=(u,y,w,b,m)=>p(u+U,y+Y,w+W,b,m);q.box=(a,b,c,d,e,f,k)=>p.box(a+U,b+Y,c+W,d+U,e+Y,f+W,k);q.disc=(u,y,w,r,k,i)=>p.disc(u+U,y+Y,w+W,r,k,i);q.chest=(u,y,w,f,l)=>p.chest(u+U,y+Y,w+W,f,l);return q};
/* 一棟有斜屋頂的翼樓：o 是 {W 牆,Q 石角,G 窗,R 屋頂,k 屋頂每升一格往內縮幾格,rh 屋頂最高幾格,fl 樓高,bay 窗距,dm 老虎窗間距,op 開口,y0} */
function rbjWing(p,x0,x1,z0,z1,h,o){const{W,Q,G=KWARA,R,k=.55,rh=99,fl=4,bay=4,dm=8,y0=0,op}=o,L=rbjRect(x0,x1,z0,z1);
  for(let y=y0;y<=h;y++)for(const[u,w,t,e]of L){if(op&&op(u,y,w)){p(u,y,w,AIR);continue}const v=rbjMod(y-1,fl),c=rbjMod(t,bay);let b=rbjV(W,u,y,w);if(e===2||y<2||y===h||y===h-1&&c%2===0)b=Q;else if(y<h-1){if(v>=1&&v<=fl-2&&(c===1||c===2&&bay>3))b=G===LITW?G:hash(t,y/fl|0,x0+z0+e)<.07?LITW:G;else if(v===0&&c&&c<3)b=Q}p(u,y,w,b)}
  const a=(x1-x0)/2,d=(z1-z0)/2,m=Math.min(a,d);let i=0;for(;i<rh&&i*k<=m;i++){const s=Math.floor(i*k),q=Math.floor((i+1)*k);for(let u=x0+s;u<=x1-s;u++)for(let w=z0+s;w<=z1-s;w++){const n=Math.min(u-x0-s,x1-s-u,w-z0-s,z1-s-w);if(n<=Math.max(0,q-s-1))p(u,h+1+i,w,rbjV(R,u,i,w))}}
  const s=Math.floor((i-1)*k);for(let u=x0+s;u<=x1-s;u++)for(let w=z0+s;w<=z1-s;w++)p(u,h+i,w,rbjV(R,u,i,w));if(m-s<2)for(const[u,w]of rbjRect(x0+s,x1-s,z0+s,z1-s))if((u+w)%2===0)p(u,h+i+1,w,BXPN+1);
  if(dm){const D=(u,w,ax,s)=>{for(let j=-1;j<=1;j++)for(let y=1;y<=4;y++)for(let q=0;q<3;q++){const U=ax?u-s*q:u+j,V=ax?w+j:w-s*q;p(U,h+y,V,q===0?(j||y===1?Q:G):y===4?rbjV(R,U,y,V):j?W:AIR)}for(let q=0;q<3;q++){p(ax?u-s*q:u,h+5,ax?w:w-s*q,rbjV(R,u,5,w));for(const j of[-1,1])p(ax?u-s*q:u+j,h+4,ax?w+j:w-s*q,rbjV(R,u,4,w))}};
    for(let u=x0+4;u<=x1-4;u+=dm){D(u,z1,0,1);D(u,z0,0,-1)}for(let w=z0+4;w<=z1-4;w+=dm){D(x1,w,1,1);D(x0,w,1,-1)}}}
/* 圓塔加尖錐屋頂 */
function rbjTur(p,U,W,r,h,rh,o){const E=rbjEdge(-r-1,r+1,-r-1,r+1,(a,c)=>Math.hypot(a,c)<=r+.3);for(let y=o.y0||0;y<=h;y++)E.forEach(([a,c],i)=>{const g=Math.atan2(c,a)/6.2832*Math.round(r*1.6);p(U+a,y,W+c,y<2||y>=h-1?o.Q:rbjMod(y-1,o.fl||4)>=1&&rbjMod(y-1,o.fl||4)<=2&&rbjMod(g,1)<.45?(o.G||KWARA):rbjV(o.W,a,y,c))});
  for(let i=0;i<=rh;i++){const q=(r+1)*(1-i/rh);p.disc(U,h+1+i,W,q,(a,c)=>rbjV(o.R,a,i,c),i<2?-1:q-2)}p.box(U,h+rh+1,W,U,h+rh+3,W,BXPN+1)}
/* 一般的現代高樓：樣式 [骨架,玻璃,直條間距,有沒有陽台] */
const RBJS=[[BXCO+2,TGLS,4,0],[BXCO+3,KWARA,2,0],[BXCO,TGLS,3,0],[GOLDL,GOLDL,6,0],[TERRA+2,KWARA,3,0],[BXCO+1,TGLS,5,1],[BXCO,KWARA,6,1],[NCWN,TGLS,8,0]];
function rbjTow(p,x0,x1,z0,z1,h,s,cr=0){const[F,L,n,bal]=RBJS[s],E=rbjRect(x0,x1,z0,z1);for(let y=1;y<=h;y++){const v=y%4;for(const[u,w,t,e]of E)p(u,y,w,y<5?(y===4?F:e===2||t%6===0?F:hash(t>>2,3,x0)<.4?LITW:TGLS):e===2||rbjMod(t,n)===0||v===0||y>h-3?F:hash(t>>1,y>>2,x0+e)<.05?LITW:L);if(bal&&v===0&&y<h-6&&y>6)for(const[u,w,t]of rbjRect(x0-1,x1+1,z0-1,z1+1))if(rbjMod(t,10)>2){p(u,y,w,BXCO);p(u,y+1,w,BXPN)}}
  p.box(x0+1,h,z0+1,x1-1,h,z1-1,BXCO+2);const c=(x0+x1)>>1,d=(z0+z1)>>1;p.box(c-6,h+1,d-5,c+6,h+4,d+5,BXCO+1);if(cr)for(let y=5;y<=cr;y++)p(c,h+y,d,y%6<3?RWOOL:WOOL)}
const rbjLeaf=(put,u,y,w,r,b)=>{for(let a=-r;a<=r;a++)for(let q=-r;q<=r;q++)for(let c=-r;c<=r;c++)if(a*a+q*q*1.4+c*c<r*r+1.2)put(u+a,y+q,w+c,b)};
const rbjPine=(put,u,Y,w,th)=>{for(let y=1;y<=th;y++)put(u,Y+y,w,LOG,1);for(let y=3;y<=th+2;y++){const r=Math.max(0,(th+3-y)*.3)*(y&1?1:.7);for(let a=-3;a<=3;a++)for(let k=-3;k<=3;k++)if(Math.hypot(a,k)<=r+.2)put(u+a,Y+y,w+k,PINE)}};
const rbjDm=(p,U,Y,W,r,h,k)=>{for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++){const d=Math.hypot(a,c);if(d>r+.3)continue;const f=e=>Math.round(h*Math.sqrt(Math.max(0,1-(e/(r+.4))**2))),y=f(d),z=f(d+1.3);for(let q=Math.min(y,z);q<=y;q++)p(U+a,Y+q,W+c,k(a,c,q))}};
const rbjD4=[[1,0],[-1,0],[0,1],[0,-1]],rbjFlt=(p,u,y,w,d,n,h,st,f)=>{const[a,c]=rbjD4[d];for(let i=0;i<n;i++)for(let j=-h;j<=h;j++){const U=u+a*i+c*j,W=w+c*i+a*j;for(let q=1;q<=i;q++)p(U,y+q,W,f);p(U,y+1+i,W,st,d);for(let q=2;q<5;q++)p(U,y+i+q,W,AIR)}};
const rbjNear=(L,x)=>{let b=999,k=0;for(const v of L){const d=Math.abs(x-v);if(d<b){b=d;k=v}}return[b,k]};
const rbjFill=(at,G)=>(u,w,set)=>{const[h,b,t,sl,wt]=at(u,w),Y=G+h,W=G+(wt||0);set(0,BEDROCK);for(let y=1;y<Y;y++)set(y,y>Y-3&&b===GRASS?DIRT:h<0||h>1?BXCO+1:STONE);set(Y,b);if(t===2)for(let y=Y+1;y<W;y++)set(y,WATER);if(sl)set(Y+1,sl)};
const rbjTree=(put,u,Y,w,th,r,b)=>{for(let y=1;y<=th;y++)put(u,Y+y,w,LOG,1);rbjLeaf(put,u,Y+th+1,w,r,b)};
const rbjCar=(p,u,w,ax,k)=>{const a=ax?2:1,b=ax?1:2;p.box(u-a+(ax?0:1),1,w-b+(ax?1:0),u+a-(ax?1:0),1,w+b-(ax?0:1),k);p(u,2,w,SGLASS+4);if(ax)p(u-1,2,w,SGLASS+4);else p(u,2,w-1,SGLASS+4)};
const rbjExtra=(T,X)=>{for(const m of X){m.T=T;m.done=0;T.all.unshift(m)}T.rbjx=X};
{const f=fvTick;let D=null;fvTick=function(){f();const T=fvT;if(T&&T.rbjx&&T.fvD!==D){D=T.fvD;for(const m of T.rbjx)fvJ.push([-1,()=>fvMark(T,m)]);for(const m of T.marks)if(m.pre)fvJ.push([-1,()=>fvMark(T,m)]);for(const m of[...T.all].reverse())if(m.build)fvJ.push([-1,()=>{if(!m.done)thmBuild(T,m)}])}}}// 先全部蓋好再取樣，遠景才不會缺一半；pre 的地標最先取樣，才會用自己的細緻度
/* 地標疊在大建築上面時，一定要先蓋大建築，不然寶箱會被蓋掉 */
const rbjLink=(T,B,X,need)=>{for(const m of T.marks){const f=B[m.k],n=need[m.k]||[];if(f)m.build=p=>{for(const x of X)if(n.includes(x.k)&&!x.done)thmBuild(T,x);f(p)}}};
const rbjLoot=()=>[[EMERALD,3,8,.6],[GINGOT,2,6,.5],[IINGOT,3,7,.5],[BREAD,2,4,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]];
/* ======== 北京 ======== */
const RBJN=[-230,-400],RBJQ=[210,-400],RBJF=[-330,276],RBJC=[-220,336],RBJHT=[250,300],RBJY=[250,-30],RBJSW=[520,60];
const rbjSm=t=>t*t*(3-2*t);
function rbjAt(u,w){const n=N.b.n2(u/50,w/50),P=BXCO+1;
  // 萬壽山和昆明湖
  if(u<90&&w>90){const x=u-RBJF[0],l=346+n*4;if(w>l&&u<70)return w<l+2?[0,P,1]:[-4,SAND,2];if(Math.abs(w-336)<=6)return[0,Math.abs(w-336)<=3?SBRICK:GRASS,1];if(Math.abs(x)<=24&&w>=254&&w<=300)return[w<=280?38:Math.max(0,318-w),STONE,3];if(Math.abs(x)<9&&w>280&&w<330)return[Math.max(0,Math.min(38,318-w)),P,1];
    const d=Math.hypot(x/330,Math.min(0,w-255)/140),s=clamp((322-w)/75,0,1),h=(58+n*8)*rbjSm(clamp((1-d)*1.9,0,1))*rbjSm(s);return[Math.round(h),GRASS,h>1?3:0]}
  const e=Math.hypot((u-RBJN[0])/148,(w-RBJN[1])/166);if(e<1.16)return[0,e<.36?GRASS:e<.5?(Math.floor(e*70)%4===0?BXCO:TERRA+2):P,1];
  if(Math.abs(u-RBJQ[0])<112&&Math.abs(w-RBJQ[1])<112)return[0,rbjMdB(u,8)===0||rbjMdB(w,8)===0?BXCO+2:P,1];if(Math.abs(u+10)<24&&w<-60)return[0,Math.abs(u+10)<20&&rbjMdB(w,12)<1?BXCO+2:P,1];
  if(Math.abs(u-RBJSW[0])<=5&&w>-160&&w<280)return[0,Math.abs(u-RBJSW[0])<2?SANDSTONE:P,1];
  if(Math.abs(u-RBJHT[0])<112&&Math.abs(w-RBJHT[1])<84)return[0,BXCO+2,1];if(Math.abs(u-RBJY[0])<46&&w>-90&&w<50)return[0,SBRICK,1];
  if(Math.abs(w-180)<=7&&u>70||Math.abs(u-110)<=7||Math.abs(w+190)<=7||Math.abs(w-60)<=6&&u<110)return[0,Math.abs(w-180)<.6&&rbjMdB(u,6)<3?ROADL+1:ROAD,1];return[0,n>.55?DGRS:GRASS,0]}
const rbjMdB=(a,n)=>((a%n)+n)%n;
function rbjTr(u,w,put){const q=hash(u,7,w);if(q>.012)return;const c=rbjAt(u,w);if(c[1]!==GRASS&&c[1]!==DGRS||c[2]===1||thmNear(rbjT,u,w,3))return;if(c[0]>3&&Math.abs(u-RBJF[0])<34&&w>240)return;const Y=RBJG+c[0];if(q<.004||c[0]>1)rbjPine(put,u,Y,w,6+(hash(u,3,w)*4|0));else if(q<.007)rbjTree(put,u,Y,w,5,3,LEAVES)}
const rbjO=(a,c)=>Math.max(Math.abs(a),Math.abs(c),(Math.abs(a)+Math.abs(c))*.7071);
/* 灰瓦的小房子：x 範圍、z 範圍、牆高，dr 門在哪一邊（0 +w、1 −w、2 +u、3 −u） */
function rbjHs(p,x0,x1,z0,z1,h,dr){const al=dr<2,D=al?z1-z0:x1-x0,L=al?x1-x0:z1-z0,at=(l,d)=>al?[x0+l,z0+d]:[x0+d,z0+l],f=dr===0||dr===2?D:0;for(let l=0;l<=L;l++)for(let d=0;d<=D;d++){const t=Math.min(d,D-d),[u,w]=at(l,d);p(u,0,w,BXCO+2);for(let y=1;y<=h+t;y++){const e=l===0||l===L||(d===0||d===D)&&y<=h;if(!e)continue;const m=(L>>1),k=d===f&&y<=h?(Math.abs(l-m)<=1&&y<=3?AIR:l%4===0||y===h?TERRA+2:y>1?SHOJI:SBRICK):SBRICK;p(u,y,w,k)}p(u,h+1+t,w,KWARA)}for(let l=0;l<=L;l++)for(const d of[-1,D+1]){const[u,w]=at(l,d);p(u,h,w,KWARA)}const[a,b]=at(L>>1,D>>1);p(a,h,b,GLOW)}
function rbjYd(p,X,Z){rbjHs(p,X-9,X+9,Z-14,Z-7,5,0);rbjHs(p,X-9,X+9,Z+9,Z+14,4,1);rbjHs(p,X-15,X-10,Z-6,Z+7,4,2);rbjHs(p,X+10,X+15,Z-6,Z+7,4,3);for(const s of[-1,1])for(let w=Z-14;w<=Z+14;w++){if(s>0||1){p.box(X+s*16,1,w,X+s*16,3,w,SBRICK);p(X+s*16,4,w,KWARA)}}for(let u=X-16;u<=X+16;u++)for(const w of[Z-15,Z+15])if(!(w>Z&&u>=X+11&&u<=X+13)){p.box(u,1,w,u,3,w,SBRICK);p(u,4,w,KWARA)}for(const k of[10,14])p.box(X+k,1,Z+15,X+k,5,Z+15,TERRA+2);p.box(X+10,5,Z+14,X+14,5,Z+16,KWARA);p(X+11,4,Z+15,GLOW);p.box(X-5,1,Z,X-5,4,Z,LOG);for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++)for(let y=4;y<=7;y++)if(Math.hypot(a,c,(y-5)*1.3)<3.3&&(a||c||y>4))p(X-5+a,y,Z+c,LEAVES);p(X+4,1,Z+2,BXCO+1);p(X+3,1,Z+2,BXST+1);p(X+5,1,Z+2,BXST+1)}
/* 石像生：石獸 [身長, 身高, 腿高, 頭高]，kn 表示臥著 */
function rbjAn(p,u,w,t,kn,s){const S=BXCO+1,D=BXCO+2,[L,B,G,H]=[[3,1,1,1],[3,1,1,1],[4,1,2,3],[4,2,1,2],[3,1,1,2],[4,1,2,2]][t],g=kn?0:G;p.box(u-1,1,w-2,u+1,1,w+L-1,D);const y=2;if(!kn)for(const a of[-1,1])for(const c of[-1,L-2])p.box(u+a,y,w+c,u+a,y+g-1,w+c,S);p.box(u-1,y+g,w-1,u+1,y+g+B-1,w+L-2,S);const q=w+(L>>1)-1;if(t===2){p(u,y+g+B,w,S);p(u,y+g+B,w+2,S);p.box(u,y+g+B,w-2,u,y+g+B+1,w-2,S);p(u,y+g+B+1,w-3,S)}else if(t===3){p.box(u-1,y+g,w-2,u+1,y+g+1,w-2,S);p.box(u,y,w-3,u,y+g+1,w-3,S)}else if(t===5||t===4){p.box(u,y+g+B,w-2,u,y+g+B+H-2,w-2,S);p(u,y+g+B+H-2,w-3,S)}else{p.box(u-1,y+g+B-1,w-2,u+1,y+g+B+1,w-1,S)}}
const rbjMn=(p,u,w,o)=>{const S=BXCO+1;p.box(u-1,1,w-1,u+1,1,w+1,BXCO+2);p.box(u-1,2,w,u+1,3,w,S);p.box(u,4,w,u,4,w,S);if(o){p.box(u-1,4,w,u+1,4,w,S);p(u,5,w,S)}else p(u,5,w,BXCO+2);p(u,3,w-1,S)};
const RBJLB=BXCO+8;
const RBJB={
  /* 鳥巢：南北 333、東西 296、最高 69，外面是交錯的鋼梁，裡面是紅色看台 */
  nest(p){const A=148,B=166,f=(u,w)=>Math.hypot(u/A,w/B),rim=(t)=>55+14*Math.cos(t*2+Math.PI)*-1*1;for(let u=-A;u<=A;u++)for(let w=-B;w<=B;w++){const d=f(u,w);if(d>1.004)continue;const t=Math.atan2(w/B,u/A),T=t/6.2832,top=Math.round(62-7*Math.cos(2*t)),gate=Math.abs(w)<=4||Math.abs(u)<=4;
      if(d>=.5&&d<.87){const y=1+Math.floor((d-.5)*92);if(!(gate&&y<7)){const a=rbjMdB(T*48,1)<.05;p(u,y,w,a?BXCO+1:hash(u,y,w)<(d-.5)*1.4?BXCO+1:BXCO+4);if(y>1)p(u,y-1,w,BXCO+2)}}
      if(d>=.86&&d<.875&&!gate)for(let y=1;y<=35;y++)if(y%9<7||y<2)p(u,y,w,y%9===0?BXCO+2:TERRA+2);
      const L=(a,s,k)=>Math.abs(rbjMdB(T*a+s,1)-.5)<k;if(d>.988)for(let y=1;y<=top;y++){const v=y/70;if(gate&&y<8)continue;if(L(24,v*1.3,.075)||L(24,-v*1.9+.3,.075)||L(15,v*3.1,.05)||y>top-2)p(u,y,w,BXCO+1)}
      if(d>.56&&d<=.99){const v=(1-d)*2.6,y=top-Math.round((1-d)*6);if(L(24,v*1.3+top/54,.06)||L(24,-v*1.9+.2,.06)||L(15,v*3,.045)||d<.575)p(u,y,w,BXCO+1)}}
    for(const s of[-1,1])for(let k=-24;k<=24;k+=8)p(k,top0(s),s*96,GLOW);p.box(-3,1,-44,-3,1,44,BXCO);p.box(-26,1,58,-26,2,58,BXCO);p.chest(0,1,62,2,2);p.chest(-60,1,3,0,1)},
  /* 水立方：177×177×31，泡泡外牆 */
  cube(p){const H=31,A=88,C=[RBJLB,RBJLB,RBJLB,BXCO+9,TGLS],M=new Map(),pt=(X,Y,s)=>{const e=(s*64+X+32)*64+Y+32;let o=M.get(e);if(!o)M.set(e,o=[(X+hash(X,s,Y))*9,(Y+hash(Y,s+5,X))*9,hash(X,s,Y)]);return o},Q=[];let ky='';const v=(a,b,s)=>{const x=Math.floor(a/9),y=Math.floor(b/9),K=(s*64+x+32)*64+y+32;if(K!==ky){ky=K;Q.length=0;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)Q.push(pt(x+i,y+j,s))}let m=1e9,n=1e9,k=0;for(const o of Q){const d=(o[0]-a)**2+(o[1]-b)**2;if(d<m){n=m;m=d;k=o[2]}else if(d<n)n=d}return Math.sqrt(n)-Math.sqrt(m)<1.1?BXCO:C[k*97%5|0]};for(let t=-A;t<=A;t++)for(let y=1;y<=H;y++){for(const s of[-1,1]){p(s*A,y,t,v(t,y,s+2));if(!(s>0&&Math.abs(t)<=4&&y<=6))p(t,y,s*A,v(t,y,s+7))}}for(let u=-A;u<=A;u++)for(let w=-A;w<=A;w++){p(u,H,w,v(u,w,11));p(u,0,w,BXCO+1);if(u%14===0&&w%14===0)p(u,H-1,w,GLOW)}
    p.box(-26,0,-13,26,0,13,RBJLB);p.box(-25,1,-12,25,1,12,WATER);for(const[u,w]of rbjRect(-26,26,-13,13))p(u,1,w,BXCO);for(let k=-10;k<=10;k+=5)for(let u=-24;u<=24;u+=2)p(u,0,k,BXCO+4);for(let i=0;i<9;i++)p(-28,1,-12+i*3,BXCO+9);for(const s of[-1,1])for(let i=0;i<14;i++)p.box(-50,1+i,s*(26+i),50,1+i,s*(26+i),i%4===3?BXCO:BXCO+9);p.box(-2,1,26,2,15,39,AIR);for(const s of[-3,3])for(let i=0;i<14;i++)p.box(s,1,26+i,s,1+i,26+i,BXCO);p.chest(34,1,6,1,2);p.chest(-20,1,60,2,1)},
  /* 佛香閣：20 公尺的石台上，八角三層四重簷，高 36。y=0 是石台頂 */
  fox(p){for(let u=-24;u<=24;u++)for(let w=-22;w<=4;w++)p(u,0,w+0,BXCO+1);for(const[u,w]of rbjRect(-24,24,-22,4))if(!(w===4&&Math.abs(u)<=3))p(u,1,w,BXWA+1);const Z=-9,R=TERRA+2,Y=BXCO+6,E=BXCO+7,rf=(r0,r1,y,h)=>{for(let a=-r1;a<=r1;a++)for(let c=-r1;c<=r1;c++){const d=rbjO(a,c);if(d>r1+.3||d<r0-.3)continue;const f=e=>Math.round(h*Math.pow(clamp((r1-e)/(r1-r0),0,1),1.35)),q=f(d),z=f(d+1.2);for(let j=Math.min(q,z+1);j<=q;j++)p(a,y+j,Z+c,d>r1-1||Math.abs(Math.abs(a)-Math.abs(c)*.414)<.6?E:Y)}};
    for(const[r,y0,y1]of[[11,1,8],[9,11,17],[8,20,25]])for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++){const d=rbjO(a,c);if(d>r+.3)continue;const e=d>r-.7,k=rbjMdB(a+c*2,4);if(y0>1)p(a,y0-1,Z+c,BXWD+9);if(e)for(let y=y0;y<=y1;y++)p(a,y,Z+c,y===y1?BXCO+9:y===y1-1?E:k===0?R:y===y0&&y0>1?R:y>y0+1?SHOJI:R)}rf(11,14,9,3);rf(9,12,18,2);rf(8,11,26,2);for(let a=-7;a<=7;a++)for(let c=-7;c<=7;c++){const d=rbjO(a,c);if(d<=7.3&&d>6.3)p.box(a,27,Z+c,a,29,Z+c,R)}rf(0,10,29,6);p.box(0,35,Z,0,37,Z,GOLDL);
    p.box(-2,1,Z+11,2,5,Z+11,AIR);p.disc(0,1,Z-3,2,BXCO);p.box(-1,2,Z-4,1,3,Z-2,GOLDL);p.box(0,4,Z-3,0,6,Z-3,GOLDL);p.box(-2,1,Z+1,2,1,Z+1,BXWD+9);p(0,2,Z+1,LANT0());for(const s of[-6,6])p(s,7,Z,GLOW);p.box(8,1,Z,8,30,Z,AIR);p.chest(-7,1,Z+3,0,2);p.chest(18,1,0,1,1);for(const s of[-1,1])for(let i=0;i<3;i++)p.box(s*20-1,1,-18+i*8,s*20+1,1,-18+i*8,BXWD+9)},
  /* 長廊：遊人從彩畫底下走過 */
  cor(p){for(const u of[-14,-2,10])p(u,4,0,GLOW);p.chest(-12,1,1,1,1);p.chest(14,1,-1,0,2)},
  hut(p){for(const X of[-72,-36,0,36,72])for(const Z of[-54,-18,18,54])rbjYd(p,X,Z);for(const X of[-90,-54,-18,18,54,90])for(const Z of[-36,0,36]){p.box(X,1,Z+1,X,4,Z+1,LPOST);p(X,5,Z+1,LHEAD)}p.chest(0,1,14,2,2);p.chest(38,1,-22,1,1);p.chest(-36,1,22,0,1)},
  /* 雍和宮萬福閣：裡面是地面上高 18 公尺的彌勒像 */
  yong(p){const q=rcnV(p,0,0,-22);rcnHall(q,{a:19,b:14,h:9,xs:[3,9,14,19],empty:1,d:{in:3,sk:4,h2:9},rh:9,roof:{g:11},doors:[0]});const G=GOLDL,Z=-24;for(let y=1;y<=2;y++)p.disc(0,y,Z,5-y,BXCO);for(let y=3;y<=18;y++)p.disc(0,y,Z,y<6?2.4:y<12?2.1:y<14?2.8:y<15?1:1.4,G);for(const s of[-1,1]){p.box(s*3,8,Z,s*3,13,Z+1,G);p.box(s*2,9,Z+2,s*3,9,Z+2,G)}p.box(-2,6,Z+2,2,7,Z+2,BXCO+6);for(const s of[-1,1])p.box(s*9,1,-24,s*9,1,-18,BXWD+9);p.disc(0,1,8,2,BXCO+2);p.disc(0,2,8,2,BXCO+12,1);p.disc(0,3,8,2,BXCO+12,1);for(const s of[-1,1]){const h=rcnV(p,s*34,0,6,s>0?3:1);rcnHall(h,{a:12,b:6,h:5,xs:[3,8,12],rh:5,po:2,roof:{g:8}})}p.chest(8,1,-16,1,2);p.chest(-14,1,18,0,1)},
  /* 明十三陵石像生：獅、獬豸、駱駝、象、麒麟、馬各四，加十二位文武官員 */
  sheng(p){let w=-130;for(let t=0;t<6;t++)for(const k of[1,0]){for(const s of[-1,1])rbjAn(p,s*8,w,t,k,s);w+=16}for(let i=0;i<6;i++){for(const s of[-1,1])rbjMn(p,s*8,w,i<2);w+=13}for(const s of[-1,1])for(let z=-140;z<=140;z+=14){const h=6;p.box(s*15,1,z,s*15,h,z,LOG);for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++)for(let y=h-1;y<=h+3;y++)if(Math.hypot(a,c,y-h-1)<3.3&&(a||c||y>h))p(s*15+a,y,z+c,LEAVES)}p.chest(4,1,-60,1,1);p.chest(-4,1,80,0,2)}
};
const top0=()=>50,LANT0=()=>SEALAN;
function rbjCorr(p){for(let u=-364;u<=364;u++){const c=rbjMdB(u,4)===0,m=rbjMdB(u,91)<10;for(const s of[-2,2]){if(c)p.box(u,1,s,u,3,s,BXCO+7);p(u,4,s,rbjMdB(u,4)<2?BXCO+9:rbjMdB(u>>2,3)?BXCO+7:BXCO+6);if(rbjMdB(u,4)>0&&!m)p(u,1,s,u%2?AIR:TERRA+2)}for(let w=-3;w<=3;w++)p(u,5+(m?3:0)+(3-Math.abs(w)>>0>1?1:0),w,BXCO+2);if(m)for(const s of[-2,2])p.box(u,5,s,u,7,s,TERRA+2);if(u%24===0)p(u,m?7:5,0,GLOW)}}
const RBJX=[{k:'_cor',u:-330,w:336,r:0,nf:1,br:380,lod:2,build:rbjCorr}];
const rbjT=thmAdd({k:'beijing1',real:1,H:128,n:'真實比例・北京',sn:'京城遊覽票',d:'鳥巢和水立方、佛香閣與長廊、雍和宮、四合院胡同、石像生',in:'北邊是鳥巢和水立方，西南邊的山上是佛香閣',R:900,G:RBJG,sp:[-10,-150,0,.1],fr:[0,-142],fb:TERRA+2,pad:5,col:rbjFill(rbjAt,RBJG),trees:rbjTr,
 marks:[{k:'nest',n:'鳥巢',h:'南北長 333 公尺，走進紅色看台圍著的田徑場',u:RBJN[0],w:RBJN[1],r:150,br:170,nf:1,lod:2,pre:1,a:[0,70]},{k:'cube',n:'水立方',h:'鳥巢東邊，177 公尺見方的泡泡外牆',u:RBJQ[0],w:RBJQ[1],r:90,br:96,nf:1,lod:2,pre:1,a:[0,94]},{k:'fox',n:'頤和園佛香閣',h:'萬壽山前面，爬上石台看昆明湖',u:RBJF[0],w:RBJF[1],r:26,br:30,nf:1,lod:2,pre:1,g:RBJG+38,a:[16,2]},{k:'cor',n:'頤和園長廊',h:'佛香閣山腳的湖邊，彩畫走廊長 728 公尺',u:RBJC[0],w:RBJC[1],r:18,br:20,nf:1,lod:2,a:[0,6]},{k:'hut',n:'四合院胡同',h:'南邊，灰瓦院子一戶接一戶',u:RBJHT[0],w:RBJHT[1],r:92,br:98,nf:1,lod:2,pre:1,a:[0,0]},{k:'yong',n:'雍和宮萬福閣',h:'裡面有 18 公尺高的彌勒像，請保持安靜',u:RBJY[0],w:RBJY[1],r:44,br:50,nf:1,lod:2,pre:1,a:[0,24]},{k:'sheng',n:'明十三陵石像生',h:'東邊的神道，兩旁站著石獸和官員',u:RBJSW[0],w:RBJSW[1],r:140,br:146,nf:1,lod:2,pre:1,a:[0,0]}],
 zone:(u,w)=>w<-200?'奧林匹克公園':u<80&&w>90?'頤和園':u>470?'神道':w>200?'胡同':'城裡',loot:rbjLoot,
 onStamp(n,N){if(n===N)achieve('rbjbj')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#a8ccec',0,0,120,72);R('#6a9a58',0,46,60,26);R('#b8b4a8',18,36,28,14);R('#a83028',24,26,16,10);R('#e0b030',20,24,24,3);R('#a83028',26,18,12,6);R('#e0b030',23,16,18,3);R('#e0b030',29,10,6,6);R('#c0c4c8',62,34,54,20);for(let i=0;i<12;i++)R('#8a8e94',62+i*4.5,34+(i%3)*2,2,18);R('#b03030',66,40,46,3);R('#3878b0',0,58,120,14)}});
rbjExtra(rbjT,RBJX);rbjLink(rbjT,RBJB,RBJX,{cor:['_cor']});
ACHV.push(['rbjbj','京城走透透','在真實比例的北京走遍每個景點']);
/* ======== 張家界 ======== 北邊是高原，前面是一根根石柱；東邊的峽谷上是玻璃橋 */
const RBZL=[0,-150],RBZB=[380,60],RBZN=[-170,60];
/* 石柱：每 62 公尺一格，各放一根；玻璃橋、天梯和步道附近不放 */
const rbzOk=(x,z)=>!(z>90&&Math.abs(x-60)<(z>285?90:36))&&!(x>300&&x<460)&&!(Math.abs(x)<46&&z<10)&&Math.abs(z-100)>32&&!(Math.hypot(x+170,z-40)<62);
let rbzE=false,rbzF=false;// 是不是石柱的邊緣：邊緣用砂岩色，遠看側面才不會變綠
function rbzPil(u,w){let h=0;if(w<-153||w>450)return 0;const d1=Math.hypot(u+170,w-40),d0=d1<22?d1+N.b.n2(u/8,w/8)*3:99;rbzE=rbzF=false;if(d0<23)rbzF=true;if(d0<16){h=150-Math.max(0,d0-11)*2;rbzE=d0>5}const X=Math.floor(u/62),Z=Math.floor(w/62);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const a=X+i,b=Z+j,q=hash(a,31,b);if(q<.18)continue;const x=(a+.2+hash(a,32,b)*.6)*62,z=(b+.2+hash(a,33,b)*.6)*62;if(!rbzOk(x,z)||z<-150||z>420||Math.abs(u-x)>34||Math.abs(w-z)>28)continue;const r=9+hash(a,34,b)*13,d=Math.hypot((u-x)*(.8+q*.4),w-z)+N.b.n2(u/8+a,w/8)*3.4;if(d<r){const v=(110+hash(a,35,b)*170)-Math.max(0,d-r+4)*3;if(v>h){h=v;rbzE=d>r*.35}}else if(d<r+7)rbzF=true}return h}
const rbzEdge=u=>Math.abs(u)<16?-150:-150-6*Math.abs(N.b.n2(u/30,3))-Math.max(0,Math.min(1,(Math.abs(u)-16)/20))*N.b.n2(u/14,9)*7;
/* ---- 鳳凰古城、天門山、黃山的地形 ---- 回傳 [高, 表面, 類別, 半磚, 水面]；類別 4 花崗岩 5 石灰岩 6 雲海 */
const RBZF=[-480,330],RBZT=[60,620],RBZH=[-500,-30],RBZCY=140;
/* 天門洞：高 131、寬 57、深 60。洞口 110 公尺高，回傳某個離中線距離的洞頂高度 */
const rbzHole=x=>x>28.5?0:110+80+Math.round(51*Math.sqrt(1-(x/28.6)**2));
/* 上天梯：999 級，用半格做成五段加平台，爬 110 公尺 */
const rbzStr=w=>{const t=w-340;if(t<0)return 0;if(t>=250)return 220;return 44*Math.floor(t/50)+Math.min(44,t%50)};
const rbzTop=(x,w)=>290+Math.round(N.b.n2(x/34,w/34)*9-sm(90,190,Math.abs(x))*70);
function rbzTm(u,w){const x=u-RBZT[0],X=Math.abs(x);if(w<332||w>722||X>205)return null;const e=1-sm(135,205,X),n=N.b.n2(u/22,w/22);
  if(X<=6&&w<590){const s=rbzStr(w);return[s>>1,X===6?BXCO+1:SBRICK,5,X<6&&s&1?BXSL:0]}
  if(w>=590&&w<=650){if(X<=60)return[110,SBRICK,5];return[Math.round(e*rbzTop(x,w)),STONE,5]}
  const L=w<590?rbzStr(w)/2:110*(1-sm(650,720,w)),h=Math.round(e*Math.max(0,L+n*8*sm(8,34,X)+(w<590?sm(552,590,w)*46*sm(34,70,X):0)-(X<12?1:0)));return h<1?null:[h,w>560&&w<680&&X>30?STONE:GRASS,5]}
const RBZPK=[[78,-34,262,30],[-84,-20,250,32],[30,-95,215,22],[-40,-100,232,24],[-62,60,190,20],[66,54,205,20],[112,30,176,16],[-122,50,182,18],[0,88,168,13],[-135,-60,196,20],[130,-80,200,20]];
function rbzHs(u,w){const x=u-RBZH[0],z=w-RBZH[1],o=Math.hypot(x/165,(z+30)/178)+N.b.n2(u/26,w/26)*.09;if(o>1)return null;const n=N.c.n2(u/7,w/7)*2.6,d0=Math.hypot(x,z)+n;let h=d0<30?180:180-(d0-30)*5,flat=d0<30;for(const[a,b,H,r]of RBZPK){const d=Math.hypot(x-a,z-b)+n*1.4,y=d<r?H-46*(d/r)**2+(N.c.n2(u/4,w/4)*5):H-46-(d-r)*6;if(y>h){h=y;flat=false}}h=Math.round(h);if(h<=RBZCY)return[Math.max(0,h),h>0?STONE:GRASS,6];return[h,flat?(Math.abs(x)<=20&&Math.abs(z)<=20?BXCO+1:GRASS):hash(u>>1,3,w>>1)<.3?GRASS:STONE,4]}
function rbzFh(u,w){const x=u-RBZF[0],z=w-RBZF[1];if(Math.abs(x)>192||Math.abs(z)>125)return null;if(Math.abs(z)<=27)return[-3,Math.abs(z)>24?BXCO+1:SAND,2];if(Math.abs(z)<=46||Math.abs(x)<=3)return[0,(x+z*2)%5===0?STONE:SBRICK,1];if(z<-60){const h=Math.round(sm(-66,-90,z)*(1-sm(-106,-124,z))*(30+N.b.n2(u/30,w/30)*12)*sm(8,34,Math.abs(x)));return[h,GRASS,h>1?3:0]}if(z>46&&z<108&&x>-172&&x<176)return[0,BXCO+2,1];return[0,GRASS,0]}
const rbzNew=(u,w)=>u<-280?rbzFh(u,w)||(w<240?rbzHs(u,w):null):w>330?rbzTm(u,w):null;
/* 岩石的紋路：花崗岩是直的裂縫，石灰岩是橫的層理 */
const rbzRk=(t,u,y,w)=>t===4?(hash(u>>1,1,w>>1)<.34?BXCO+1:hash(u>>1,y>>3,w>>1)<.12?MOSS:STONE):rbjMdB(y+(hash(u>>4,2,w>>4)*3|0),13)<2?BXCO+2:hash(u>>2,y>>2,w>>2)<.1?MOSS:hash(u>>2,y>>1,w>>2)<.45?BXCO+1:STONE;
function rbzCl(u,w,set){const c=rbzNew(u,w);if(!c||c[2]<4)return rbzCol(u,w,set);const[h,b,t,sl]=c,Y=RBJG+h;set(0,BEDROCK);for(let y=1;y<Y;y++)set(y,y>Y-3&&b===GRASS?DIRT:y>RBJG?rbzRk(t===6?4:t,u,y,w):STONE);set(Y,b);if(sl)set(Y+1,sl);if(t===6){const n=N.b.n2(u/13,w/13)*3+N.c.n2(u/5,w/5)*1.2,o=RBJG+RBZCY-1;for(let y=Math.max(Y+1,o-2);y<=o+Math.max(0,Math.round(n));y++)set(y,WOOL)}}
/* 黃山松：平頂、枝葉一層一層往旁邊伸 */
function rbzHp(put,u,Y,w){const H=4+(hash(u,3,w)*4|0),a=hash(u,4,w)*6.28,c=Math.cos(a),s=Math.sin(a);for(let y=1;y<=H;y++)put(u,Y+y,w,LOG,1);for(const[y,r,o]of[[H,2.3,1],[H-2,1.6,2]])for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)if(Math.hypot(i,j)<=r+.2)put(u+i+Math.round(c*o*(y===H?1:-1)),Y+y+(y===H&&Math.hypot(i,j)<1.2?1:0),w+j+Math.round(s*o*(y===H?1:-1)),PINE)}
function rbzAt(u,w){const nw=rbzNew(u,w);if(nw)return nw;const n=N.b.n2(u/40,w/40);if(u>330&&u<430&&w>=275&&w<430)return[300,Math.abs(u-380)<9?BXCO+1:GRASS,1];
  const E=rbzEdge(u);if(w<E){const e=u<-300?Math.max(60,326-(-300-u)*3):u>250?300:u>210?326-(u-210)*.65:326;if(Math.abs(w+175)<=3||Math.abs(u)<14&&w>-178||Math.abs(u-380)<9&&w>-178)return[Math.round(e),SBRICK,1];return[Math.round(e+Math.max(0,n)*Math.min(1,(-190-w)/40>0?(-190-w)/40:0)*14),w>E-13?SANDSTONE:GRASS,3]}
  const h=rbzPil(u,w);if(h>3)return[Math.round(h),rbzE?(n>.1?TERRA+1:SANDSTONE):GRASS,3];if(Math.abs(w-100)<=3||Math.abs(u-60)<=3&&w>100&&w<340||Math.abs(u+480)<=3&&w>100&&w<206||Math.abs(u)<=4&&w>-150&&w<=100||Math.abs(u+170)<=3&&w>60&&w<100)return[0,SBRICK,1];if(Math.abs(w-118-6*Math.sin(u/40))<4)return[-2,BXCO+1,2];return[0,rbzF||w<E+9?(n>.1?TERRA+1:SANDSTONE):n>.4?DGRS:GRASS,0]}
/* 砂岩：一層一層的顏色 */
const rbzCol=(u,w,set)=>{const[h,b,t]=rbzAt(u,w),Y=RBJG+h,o=(N.b.n2(u/30,w/30)*3)|0;set(0,BEDROCK);for(let y=1;y<Y;y++){const L=rbjMdB(y+o,17);set(y,y>Y-3&&b===GRASS?DIRT:h>3&&y>RBJG?(L<1?BXCO+2:L<8?SANDSTONE:L<12?TERRA+1:BXCO+1):STONE)}set(Y,b);if(t===2)for(let y=Y+1;y<RBJG;y++)set(y,WATER)};
function rbzTr(u,w,put){const q=hash(u,7,w);if(q>.05)return;const c=rbzAt(u,w);if(c[2]===4){if(c[0]>150&&q<.04&&Math.hypot(u-RBZH[0],w-RBZH[1])>33)rbzHp(put,u,RBJG+c[0],w);return}if(c[2]===6)return;if(c[2]===5&&(Math.abs(u-RBZT[0])<10||c[0]>200&&Math.abs(u-RBZT[0])<62))return;if(c[1]!==GRASS&&c[1]!==DGRS)return;if(thmNear(rbzT,u,w,3)&&c[0]<100)return;if(c[0]>50?(q<(w<-150?.012:.05)):q<.008)rbjPine(put,u,RBJG+c[0],w,4+(hash(u,3,w)*4|0))}
const RBZBD={
  /* 百龍天梯：326 公尺，貼著懸崖的鋼架，玻璃電梯 */
  lift(p){const S=BXCO+2,D=BXCO+3;for(let y=1;y<=330;y++){for(const u of[-9,-3,3,9])for(const w of[2,6])if(w===6||y%6===0)p(u,y,w,S);if(y%6===0){p.box(-9,y,6,9,y,6,S);for(const u of[-9,-3,3,9])p.box(u,y,0,u,y,6,S)}else if(y>5&&y<326)for(const u of[-6,6])if(rbjMdB(y,3)===0)p(u,y,6,S)}
    for(const[u,y]of[[-6,90],[6,210]]){p.box(u-2,y,2,u+2,y+5,5,GLASS);p.box(u-2,y,2,u+2,y,5,D);p.box(u-2,y+5,2,u+2,y+5,5,D)}p.box(0,1,4,0,327,4,GLIFT);p.box(-9,326,0,9,326,6,D);p(0,326,4,GLIFT);for(let u=-9;u<=9;u++)p(u,327,7,BXPN+1);p.box(-9,326,7,9,326,7,D);p.box(-10,331,-2,10,331,7,D);for(const u of[-6,6])p(u,330,2,GLOW);p.box(-9,327,6,9,330,6,GLASS);
    p.box(-10,6,2,10,6,12,D);p(0,6,4,GLIFT);p.box(-10,1,12,-10,5,12,S);p.box(10,1,12,10,5,12,S);p(-5,5,9,GLOW);p(5,5,9,GLOW);p.chest(7,1,9,1,1);p.chest(5,327,-8,1,2)},
  /* 玻璃橋：長 430、寬 13，離谷底 300 公尺。y=0 是橋面 */
  bridge(p){for(let w=-214;w<=214;w++){for(let u=-6;u<=6;u++)p(u,0,w,Math.abs(u)===6||rbjMdB(w,6)===0||u===0?BXCO:GLASS);for(const s of[-1,1]){p(s*6,1,w,GLASS);p(s*6,2,w,BXPN+1);const t=w/214,y=Math.round(3+34*t*t);p(s*8,y,w,BXCO+2);if(w%8===0)p.box(s*7,1,w,s*7,Math.max(1,y),w,BXPN+1)}p.box(-6,-2,w,-6,-1,w,BXCO);p.box(6,-2,w,6,-1,w,BXCO)}for(const z of[-216,216])for(const s of[-1,1])p.box(s*9-1,-3,z-1,s*9+1,40,z+1,BXCO);for(const z of[-216,216])p.box(-8,34,z,8,35,z,BXCO);p.box(-1,-3,0,1,-1,0,BXCO+2);p.chest(4,1,-90,1,2);p.chest(-4,1,120,0,1)},
  /* 南天一柱：高 150 公尺的石柱，底下的步道和涼亭 */
  pillar(p){for(let y=1;y<=4;y++)for(const u of[-4,4])for(const w of[14,22])p(u,y,w,TERRA+2);for(let i=0;i<5;i++)p.box(-6+i,5+i,12+i,6-i,5+i,24-i,KWARA);p(0,4,18,GLOW);p.box(-3,1,15,3,1,15,BXWD+9);p.box(-8,1,10,-8,4,12,BXCO+1);p.chest(3,1,20,1,1);p.chest(-12,1,24,0,2)}
};
/* 沱江邊的吊腳樓：Z 是臨水面，s 是河在哪一邊（1 南 -1 北），木柱站在水裡 */
function rbzDj(p,X,Z,s,L,D,n,lit){const at=(l,d)=>[X+l,Z-s*d],W=BXWD+9,F=BXWD+8,H=n*4;for(let l=0;l<=L;l++)for(let d=-1;d<=D;d++){const[u,w]=at(l,d),e=l===0||l===L||d===0||d===D,cr=l%4===0;if(d<=1&&cr&&(d===-1||d===1))for(let y=-3;y<1;y++)p(u,y,w,F);for(let i=0;i<n;i++){const y0=1+i*4;if(i||d<8)p(u,y0,w,d<0?F:PLANKS);else p(u,y0,w,AIR);for(let j=1;j<4;j++){const y=y0+j;let b=AIR;if(d<0)b=j===1?FENCE:cr&&l%8===0?F:AIR;else if(e){const g=d===0||d===D;b=d===D&&Math.abs(l-(L>>1))<=1&&!i&&j<4?AIR:g&&d===0&&(l===2||l===L-2)&&j<0?AIR:cr||l===0&&d%4===0?F:g&&j>1?(hash(X+l>>1,y,Z+d)<lit?LITW:SHOJI):!g&&j===2&&d%4===2?SHOJI:W}p(u,y,w,b)}}if(d>=8)p(u,0,w,SBRICK)}
  for(let l=-1;l<=L+1;l++)for(let d=-2;d<=D+2;d++){const t=Math.min(d+2,D+2-d),[u,w]=at(l,d),y=H+1+(t*.6|0);p(u,y,w,KWARA);if((l===0||l===L)&&d>0&&d<D)for(let k=H+1;k<y;k++)p(u,k,w,W);if((l===-1||l===L+1)&&(d===-2||d===D+2))p(u,y+1,w,KWARA)}for(let l=-1;l<=L+1;l++){const[u,w]=at(l,D>>1);p(u,H+2+((D+4>>1)*.6|0),w,BXCO+2)}for(let l=2;l<L;l+=4){const[u,w]=at(l,-2);p(u,H,w,TWLAN)}const[a,b]=at(L>>1,D>>1);for(let i=0;i<n;i++)p(a,4+i*4,b,LANTERN)}
/* 歇山頂的城樓：石砌城門、上面一層木樓，總高 11 */
function rbzGt(p,X,Z){const S=TERRA+3;for(let x=-7;x<=7;x++)for(let z=-4;z<=4;z++)for(let y=1;y<=6;y++){const X2=Math.abs(x);p(X+x,y,Z+z,X2<=2&&y<=(X2===2?3:4)?AIR:y===6?BXCO+1:X2===3&&y<5||X2<3&&y===5?BXCO+1:hash(x,y,z)<.2?BRICK:S)}for(let x=-5;x<=5;x++)for(let z=-3;z<=3;z++)for(let y=7;y<=9;y++){const e=Math.abs(x)===5||Math.abs(z)===3;p(X+x,y,Z+z,!e?AIR:x===0&&y<9?AIR:(x+z)%3===0||y===9?TERRA+2:SHOJI)}for(let i=0;i<4;i++)p.box(X-7+i*2-(i?1:0),9+i,Z-5+i*2-(i>2?1:0),X+7-i*2+(i?1:0),9+i,Z+5-i*2+(i>2?1:0),KWARA);for(const s of[-1,1]){p(X+s*8,10,Z-5,KWARA);p(X+s*8,10,Z+5,KWARA);p(X+s*7,7,Z-4,BXWA+1);p(X+s*6,8,Z+4,TWLAN)}p(X,8,Z,LANTERN)}
/* 山體的薄殼：只蓋看得到的面，洞才會連遠景都是通的 */
Object.assign(RBZBD,{
  tianmen(p){const R=(x,y,z)=>p(x,y,z,rbzRk(5,x+RBZT[0],y+RBJG,z+RBZT[1]));for(let x=-70;x<=70;x++){const X=Math.abs(x),h=rbzHole(X);for(let z=-30;z<=30;z++){const T=rbzTop(x,z+RBZT[1]),fc=Math.min(z+30,30-z),lo=h?h+1:111;for(let q=0;q<3;q++)p(x,T-q,z,q?DIRT:GRASS);if(fc<3)for(let y=lo;y<=T-3;y++)R(x,y,z);else{if(h){const m=X<28?Math.max(h+2,rbzHole(Math.max(0,X-1))+1):h+3;for(let y=h+1;y<=m;y++)R(x,y,z);}else if(X<=31)for(let y=111;y<=195;y++)R(x,y,z)}}
      if(h)for(const z of[-30,30])if(hash(x,1,z)<.35)for(let k=0;k<2+hash(x,2,z)*5;k++)p(x,h-k,z,k?LEAVES:LEAVES)}
    for(let z=-28;z<=28;z+=7)for(const s of[-24,24]){p.box(s,111,z,s,113,z,BXCO+1);p(s,114,z,LANTERN)}p.box(-3,111,10,3,111,14,BXCO+1);p.box(-1,112,12,1,112,12,BXCO+4);p(0,113,12,LANTERN);
    // 洞裡的升降光柱通到棧道和山頂，棧道是盤龍崖玻璃棧道：長 100、寬 1.6（用 2 格）
    const X0=33,Tz=-24;p.box(26,111,Tz-2,X0+2,114,Tz+2,AIR);p.box(25,110,Tz-2,X0+2,110,Tz+2,SBRICK);for(let y=111;y<=278;y++)for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)if(Math.max(Math.abs(a),Math.abs(b))===2&&(y>114||a===2||b))R(X0+a,y,Tz+b);const Y=278,yt=rbzTop(X0,Tz+RBZT[1]);p.box(X0-2,Y,-30,X0+2,Y,Tz+2,SBRICK);p.box(X0-1,Y+1,-32,X0+1,Y+3,Tz+1,AIR);for(let y=Y+1;y<=yt+1;y++)for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(y>Y+3&&(a||b))R(X0+a,y,Tz+b);for(let y=111;y<=yt+1;y++)p(X0,y,Tz,GLIFT);p.box(X0-1,yt+1,Tz-3,X0+1,yt+3,Tz-1,AIR);
    for(let x=31;x<=134;x++){for(let z=-33;z<=-31;z++){p(x,Y,z,z===-33?BXCO+2:GLASS);for(let y=1;y<=4;y++)p(x,Y+y,z,AIR)}p(x,Y+1,-33,BXPN);p(x,Y+2,-33,BXPN);if(x%6===0){p(x,Y,-31,BXCO+2);p(x,Y,-32,BXCO+2);for(let k=1;k<=3;k++)p(x,Y-k,-34+k,BXCO+2)}}p.box(135,Y+1,-33,135,Y+2,-31,BXPN);p.box(30,Y+1,-33,30,Y+2,-31,BXPN);
    // 山頂的觀景台和小亭
    const y0=rbzTop(0,RBZT[1]-22)+1;p.box(-9,y0-1,-30,9,y0-1,-14,SBRICK);p.box(-9,y0,-30,9,y0+5,-14,AIR);for(let x=-9;x<=9;x++)p(x,y0,-30,x%3?FENCE:BXCO+1);for(const a of[-3,3])for(const b of[-24,-18])p.box(a,y0,b,a,y0+3,b,TERRA+2);for(let i=0;i<4;i++)p.box(-5+i,y0+4+i,-26+i,5-i,y0+4+i,-16-i,KWARA);p(0,y0+3,-21,GLOW);p.chest(0,y0,-21,5,2);p.chest(0,111,8,4,1)},
  huang(p){// 玉屏峰頂的平台：迎客松、青獅石、玉屏樓；y=0 是平台，底下 40 公尺是雲海
    const X=0,Z=16,L=LOG,G=PINE,pad=(x,y,z,a,b)=>{for(let i=-Math.ceil(a);i<=a;i++)for(let j=-Math.ceil(b);j<=b;j++){const d=(i/a)**2+(j/b)**2;if(d<=1.05){p(x+i,y,z+j,G);if(d<.35)p(x+i,y+1,z+j,G);else if(d>.75&&hash(x+i,y,z+j)<.35)p(x+i,y-1,z+j,G)}}};
    for(let y=1;y<=8;y++)p(X+(y>5?-1:0),y,Z,L);const arm=(y,n,dz,k)=>{for(let i=1;i<=n;i++)p(X+k*i,y+(i>n*.6?1:0),Z+Math.round(dz*i/n),L);pad(X+k*(n-1),y+2,Z+dz,3,1.8);pad(X+k*Math.round(n*.55),y+1,Z+Math.round(dz*.5),2,1.4)};arm(3,8,2,1);arm(4,6,-1,1);arm(5,3,1,-1);pad(X-1,7,Z,3.4,2.4);pad(X-1,9,Z,2.4,1.8);p(X-1,10,Z,G);
    for(const[a,b,r]of[[-5,14,3],[-7,16,2],[-4,18,2]])for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)for(let y=0;y<=r;y++)if(i*i+j*j+y*y*1.2<=r*r+.6)p(a+i,1+y,b+j,hash(a+i,y,b+j)<.3?BXCO+1:STONE);for(let i=-3;i<=10;i++){p(i,1,13,i%3?FENCE:BXCO+1);p(i,1,20,FENCE)}for(let j=13;j<=20;j++){p(11,1,j,FENCE)}
    const q=rcnV(p,-4,0,-12);rcnHall(q,{a:13,b:6,h:5,xs:[3,8,13],rh:5,po:2,roof:{g:9,k:BXCO+2,k2:KWARA,r:KWARA,ed:KWARA}});
    // 平台邊的欄杆和往外伸的觀景台
    for(let a=0;a<220;a++){const t=a/220*6.2832,x=Math.round(27*Math.cos(t)),z=Math.round(27*Math.sin(t));if(Math.abs(z-6)>3||x<0)p(x,1,z,a%5?FENCE:BXCO+1)}p.box(24,0,3,42,0,9,PLANKS);for(let x=26;x<=42;x++)for(const z of[3,9])p(x,1,z,FENCE);for(let z=3;z<=9;z++)p(42,1,z,FENCE);for(const x of[30,40])for(const z of[3,9])for(let y=-1;y>=-34;y--)p(x,y,z,BXWD+8);p.box(33,1,5,36,1,5,BXWD+11);
    // 從山腳上來：隧道和升降光柱
    p.box(20,-179,1,24,-176,122,AIR);p.box(20,-180,1,24,-180,122,SBRICK);for(let z=4;z<=120;z+=9)p(22,-175,z,SEALAN);for(let y=-179;y<=1;y++)p(22,y,2,GLIFT);p.box(21,1,1,23,4,4,AIR);p(22,1,2,GLIFT);
    p.chest(-9,1,8,1,1);p.chest(40,1,6,0,2);for(const[a,b]of[[-16,14],[16,-6],[14,14]]){p.box(a,1,b,a,3,b,LPOST);p(a,4,b,LHEAD)}},
  feng(p){let i=0;for(let x=-182;x<=172;x+=13){i++;const h=hash(i,1,7),ok=(a,b)=>x+11<a||x>b;if(ok(-117,-99)&&ok(-6,6)&&ok(32,50))rbzDj(p,x,-27,1,11,12,h<.45?3:2,.3);if(ok(32,50)&&ok(-6,6))rbjHs(p,x,x+11,-57,-48,4+(h*3|0),0);if(x>52&&ok(96,112))rbzDj(p,x,27,-1,11,12,h<.6?3:2,.3)}
    for(const[a,b]of[[50,59],[66,75],[82,91],[97,105]])for(let x=-168;x<=160;x+=16)if(!(x+12>-5&&x<5)&&!(x+12>-116&&x<-104))rbjHs(p,x,x+12,a,b,4+(hash(x,a,1)*3|0),(a>>4)&1);
    // 城牆、北門和東門
    for(let x=-150;x<=22;x++)for(let z=34;z<=37;z++){if(Math.abs(x+110)<=7||Math.abs(x+30)<=7)continue;for(let y=1;y<=5;y++)p(x,y,z,y===5?SBRICK:hash(x,y,z)<.2?BRICK:TERRA+3);if(z===34)p(x,6,z,x%3?TERRA+3:AIR)}for(const X of[-110,-30])rbzGt(p,X,36);
    // 跳岩：兩排石墩，旁邊是木板橋
    for(let z=-28;z<=28;z++){if(rbjMdB(z,2)===0)p.box(-112,-3,z,-111,0,z,BXCO+1);if(rbjMdB(z,4)<2)p.box(-109,-3,z,-109,-1,z,BXCO+2);p.box(-105,0,z,-104,0,z,PLANKS);if(z%5===0)for(const x of[-105,-104])p.box(x,-3,z,x,-1,z,BXWD+8)}
    // 虹橋：三孔紅石拱橋，橋上是兩層木樓，中間走道 3.6 公尺
    const C=41,S=TERRA+3;for(let z=-29;z<=29;z++)for(let x=-5;x<=5;x++){const d=Math.min(Math.abs(z+19),Math.abs(z),Math.abs(z-19));for(let y=-3;y<=6;y++)if(!(d<7.4&&y<=-2+Math.sqrt(55-d*d)))p(C+x,y,z,Math.abs(x)===5&&d<9&&y<=-1+Math.sqrt(Math.max(0,76-d*d))?BXCO+1:y===6?SBRICK:S)}
    for(const s of[-1,1])for(let t=0;t<=12;t++){const h2=12-t,z=s*(30+t);for(let x=-5;x<=5;x++){for(let y=0;y<=h2>>1;y++)p(C+x,y,z,S);p(C+x,h2>>1,z,SBRICK);if(h2&1&&Math.abs(x)<5)p(C+x,(h2>>1)+1,z,BXSL);for(let y=(h2>>1)+1+(h2&1);y<=11;y++)p(C+x,y,z,AIR);if(Math.abs(x)===5)p(C+x,(h2>>1)+1,z,BXWA+1)}}
    for(let z=-27;z<=27;z++){const c=rbjMdB(z,4)===3,hi=Math.abs(z)<=5||Math.abs(z)>=22?2:0;for(let x=-4;x<=4;x++){const X=Math.abs(x),e=Math.abs(z)===27;for(let y=7;y<=10;y++)p(C+x,y,z,X===4?(c||y===7?TERRA+2:SHOJI):X===2?(c?TERRA+2:y===7&&!e&&rbjMdB(z,4)!==1?BXWD+11:AIR):e&&X===3?TERRA+2:AIR);p(C+x,11,z,PLANKS);for(let y=12;y<=14+hi;y++)p(C+x,y,z,X===3?(c||y===14+hi?TERRA+2:hash(x,y,z)<.4?LITW:SHOJI):X<3?(e?TERRA+2:AIR):AIR)}for(const s of[-1,1]){p(C+s*5,11,z,KWARA);p(C+s*6,11,z,KWARA);p(C+s*4,12,z,KWARA)}for(let x=-5;x<=5;x++)p(C+x,15+hi+((5-Math.abs(x))*.7|0),z,KWARA);p(C,19+hi,z,BXCO+2);if(z%8===0){p(C,10,z,LANTERN);for(const s of[-6,6])p(C+s,10,z,TWLAN)}}
    // 萬名塔：七層六角，高約 23
    {const X=104,Z=36;p.disc(X,1,Z,6,BXCO+1);let y=2;for(let k=0;k<7;k++){const r=4-k*.33;for(let j=0;j<2;j++)p.disc(X,y+j,Z,r,(a,c)=>Math.hypot(a,c)>r-1?(k===0&&c>0&&Math.abs(a)<1?AIR:Math.abs(a)<1||Math.abs(c)<1?SHOJI:BXCO):k===0||j?AIR:PLANKS);p.disc(X,y+2,Z,r+1.2,KWARA);for(const s of[-1,1])p(X+s*Math.round(r+1),y+1,Z,TWLAN);y+=3}p.box(X,y,Z,X,y+1,Z,GOLDL)}
    for(const[x,z]of[[-60,8],[-20,-12],[10,14],[70,-6],[120,10],[-150,-8]]){for(let a=-5;a<=5;a++)for(let b=-1;b<=1;b++)if(Math.abs(a)<5||!b)p(x+a,0,z+b,Math.abs(b)||Math.abs(a)>4?BXWD+8:PLANKS);for(const a of[-2,2])for(const b of[-1,1])p.box(x+a,1,z+b,x+a,2,z+b,FENCE);p.box(x-3,3,z-1,x+3,3,z+1,SANDSTONE);p(x,2,z,LANTERN)}
    for(let x=-180;x<=180;x+=18)if(Math.abs(x-41)>9){for(const z of[-43,31]){if(z>0&&x>52)continue;p.box(x,1,z,x,3,z,LPOST);p(x,4,z,LHEAD)}}p.chest(41,7,0,4,2);p.chest(-30,1,44,4,1);p.chest(104,2,37,5,1)}
});
const rbzT=thmAdd({k:'zhangjia1',real:1,H:384,n:'真實比例・張家界',sn:'峰林登山證',d:'石柱峰林、百龍天梯、玻璃橋，還有鳳凰古城、天門山的天門洞和黃山迎客松',in:'沿著溪谷的步道走，北邊的懸崖上就是天梯',R:760,G:RBJG,sp:[0,90,0,-.3],fr:[8,84],fb:SANDSTONE,pad:4,col:rbzCl,trees:rbzTr,
 marks:[{k:'lift',n:'百龍天梯',h:'步道往北走到懸崖底下，光柱一路通到 326 公尺高的山頂',u:RBZL[0],w:RBZL[1],r:20,br:26,nf:1,lod:2,pre:1,a:[0,16]},{k:'bridge',n:'玻璃橋',h:'東邊的峽谷上，離谷底 300 公尺，長 430 公尺',u:RBZB[0],w:RBZB[1],r:20,br:222,nf:1,lod:2,pre:1,g:RBJG+300,a:[0,-100]},{k:'pillar',n:'南天一柱',h:'西邊，150 公尺高的石柱',u:RBZN[0],w:RBZN[1],r:26,br:30,nf:1,lod:2,pre:1,a:[-14,18]},{k:'tianmen',n:'天門山天門洞',h:'南邊，爬上天梯就到 131 公尺高的山洞；山和階梯都縮短了',u:RBZT[0],w:RBZT[1],r:32,br:140,nf:1,lod:4,pre:1,a:[0,-33,111]},{k:'feng',n:'鳳凰古城',h:'西南邊的沱江兩岸，吊腳樓、虹橋和跳岩',u:RBZF[0],w:RBZF[1],r:60,br:192,nf:1,lod:2,pre:1,a:[-60,30]},{k:'huang',n:'黃山迎客松與雲海',h:'西邊的雲海上，山腳有隧道和升降光柱；實際在安徽',u:RBZH[0],w:RBZH[1],r:30,br:126,nf:1,lod:2,pre:1,g:RBJG+180,a:[6,6]}],
 zone:(u,w)=>u<-280&&w>200?'鳳凰古城':u<-330?'黃山':w>330&&u<300?'天門山':w<-150?'高原':u>300&&u<460?'大峽谷':'峰林溪谷',loot:rbjLoot,
 onStamp(n,N){if(n===N)achieve('rbjzj')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#c8dce8',0,0,120,72);for(const[x,y,w,c]of[[6,20,10,'#a8a090'],[96,14,12,'#a8a090'],[24,10,13,'#b89870'],[52,4,15,'#c0a078'],[78,24,11,'#b89870']]){R(c,x,y,w,72-y);R('#4a7a40',x-1,y-3,w+2,5);for(let i=y+8;i<70;i+=9)R('#8a7458',x,i,w,1)}R('#e4ecf0',0,56,120,16);R('#5a8a4c',0,66,120,6)}});
rbjExtra(rbzT,[]);rbjLink(rbzT,RBZBD,[],{});
ACHV.push(['rbjzj','雲端漫步','在真實比例的張家界走遍每個景點']);
