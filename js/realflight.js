'use strict';
/* 真實比例：飛行的歷史。1 格 = 1 公尺。
   flight1：萊特飛行器 翼展 12.3 長 6.4、興登堡號 長 245 直徑 41.2、DC-3 翼展 29 長 19.7、H-4（史普魯斯之鵝）翼展 97.5 長 66.6 高 24.2
   機身外殼和地板都要佔一格，為了讓走道走得過去，窄的機身比實際寬；長度和翼展照實際 */
const RFLG=12,rflSm=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)},rflMo=(a,n)=>((a%n)+n)%n;
function rflPin(put,u,w,g,h){for(let y=1;y<=h;y++)put(u,g+y,w,LOG);for(let y=3;y<=h+1;y++){const r=Math.max(0,(h+1-y)*.38+((h-y)&1?.7:0));for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++)if((a||c||y>h)&&Math.hypot(a,c)<=Math.min(3,r))put(u+a,g+y,w+c,PINE)}}
function rflOak(put,u,w,g,h,k){for(let y=1;y<=h;y++)put(u,g+y,w,LOG);for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++)for(let b=-1;b<=2;b++)if(Math.hypot(a,c,b*1.2)<3.2)put(u+a,g+h+b,w+c,k||LEAVES)}
function rflMan(p,u,y,w,k,h=4){for(let i=0;i<h;i++)p(u,y+i,w,h>2&&i===h-1?SANDSTONE:h>2&&!i?BXCO+3:k);if(h>1){p(u-1,y+h-2,w,k);p(u+1,y+h-2,w,k)}}
const rflLoot=()=>[[GINGOT,2,6,.6],[EMERALD,3,8,.6],[BREAD,2,4,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]];
function rflSpawn(T,L){for(const[k,N,ok]of L){let n=0;for(const m of mobs)if(m.type===k)n++;if(n>=N||Math.random()<.6)continue;const A=Math.random()*6.283,r=12+Math.random()*22,u=Math.floor(P.p.x-THX+Math.cos(A)*r),w=Math.floor(P.p.z-T.Z+Math.sin(A)*r),x=THX+u,z=T.Z+w;if(ok&&!ok(u,w)||!loadedAt(x,z))continue;const y=chunks.get(K(x>>4,z>>4)).hmap[(x&15)+(z&15)*CS];if(Math.abs(y-P.p.y)>4||!SOLID[getBlock(x,y-1,z)])continue;const m=spawnMob(k,x+.5,y+.05,z+.5);if(m)m.home=[x+.5,y,z+.5]}}
/* 機身：機頭在 x=0、往 +x 是機尾。o：L 長、a 半寬、H 外高、nl/tl 機頭機尾收尖的長度、yo(x) 高低、nd 機頭往下垂多少、sk(x,y,w) 外皮、fl 地板 [[離底高度,方塊,x0,x1]]、wy 窗戶離底高度 */
function rflFu(p,X,Y,W,o){const n=o.nl,t=o.tl,yo=o.yo||(()=>0),sc=x=>{if(x<0||x>o.L)return null;const a=x<n?Math.pow(1-Math.pow(1-(x+.4)/n,2),.55):1,b=x>o.L-t?Math.pow(1-(x-o.L+t)/(t+.6),1.5):1,q=(o.L-t<x)?(1-b):0,h=Math.max(1,(o.H-1)*Math.min(a,b)),lo=yo(x)+(1-a)*(o.H-1)*(o.nd==null?.42:o.nd)+q*(o.H-1)*(o.tu==null?.85:o.tu);return[Math.max(.6,o.a*a*b),lo,lo+h]},S=[];for(let x=-1;x<=o.L+1;x++)S.push(sc(x));const ins=(x,y,w)=>{const s=S[x+1];if(!s)return 0;const h=(s[2]-s[1])/2+.5,c=(s[1]+s[2])/2;return Math.pow(Math.abs(w)/s[0],o.e||2.6)+Math.pow(Math.abs(y-c)/h,o.e||2.6)<=1};
  const m=Math.ceil(o.a);for(let x=0;x<=o.L;x++){const s=S[x+1],b0=Math.round(s[1]);for(let y=Math.floor(s[1])-1;y<=s[2]+1;y++)for(let w=-m;w<=m;w++){if(!ins(x,y,w))continue;const sk=!(ins(x-1,y,w)&&ins(x+1,y,w)&&ins(x,y-1,w)&&ins(x,y+1,w)&&ins(x,y,w-1)&&ins(x,y,w+1));if(sk){const side=!ins(x,y,w-1)||!ins(x,y,w+1),dy=y-Math.round(yo(x));p(X+x,Y+y,W+w,side&&w&&o.wy&&o.wy.some(q=>q[0]===dy&&x>=q[1]&&x<=q[2]&&rflMo(x,q[3]||2)===0)?GLASS:o.sk(x,dy,w));continue}const f=(o.fl||[]).find(q=>y===Math.round(yo(x))+q[0]&&x>=q[2]&&x<=q[3]);p(X+x,Y+y,W+w,f?f[1]:AIR)}}}
/* 機翼（左右對稱）：x0 前緣、cr/ct 翼根翼尖弦長、s 半翼展、sw 翼尖往後掠、y 高度、dy 翼尖上翹、th 翼根厚 */
function rflWg(p,X,Y,W,o){for(let z=o.z0||0;z<=o.s;z++){const t=z/o.s,c=Math.max(1,o.cr+(o.ct-o.cr)*t),l=o.x0+o.sw*t,y=Math.round(o.y+(o.dy||0)*t);for(let x=Math.round(l);x<=Math.round(l+c-1);x++){const q=(x-l)/c,h=Math.max(1,Math.round((o.th||1)*(1-t*(o.tt==null?.7:o.tt))*Math.min(1,q*5+.35,(1-q)*2.4+.2)));for(let i=0;i<h;i++)for(const s of z?[-1,1]:[1])p(X+x,Y+y+i-(h>>1),W+s*z,o.k(x,z,q,i))}}}
/* 垂直尾翼 */
function rflFn(p,X,Y,W,o){for(let y=0;y<=o.h;y++){const t=y/o.h,c=o.cr+(o.ct-o.cr)*t,l=o.x0+o.sw*t;for(let x=Math.round(l);x<=Math.round(l+c);x++)for(let i=0;i<=(o.w&&t<.8?o.w:0);i++)for(const s of i?[-1,1]:[1])p(X+x,Y+y,W+s*i,o.k(x,y))}}
/* 螺旋槳：葉片在 x 那一面 */
function rflPr(p,x,y,w,r,n,a0){p(x-1,y,w,BXCO+1);for(let i=0;i<n;i++){const a=a0+i*6.2832/n;for(let d=0;d<=r;d+=.5)p(x,Math.round(y+Math.sin(a)*d),Math.round(w+Math.cos(a)*d),d>r-.6?BXCO+6:BXCO+3)}}
/* 引擎短艙 */
function rflNa(p,x0,x1,y,w,r,k){for(let x=x0;x<=x1;x++){const t=(x-x0)/(x1-x0),q=t>.6?r*(1-(t-.6)*1.6):r;for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++)if(Math.hypot(a,c)<=q+.25)p(x,y+a,w+c,x===x0&&Math.hypot(a,c)<=r-.55?BXCO+3:k)}}
/* 輪子和支柱 */
function rflWh(p,x,y0,y1,w,r){for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)if(Math.hypot(a,b)<=r+.3)p(x+a,y0+r+b,w,a||b?BXCO+3:BXCO+1);for(let y=y0+r+1;y<=y1;y++)p(x,y,w,IRONBLK)}
/* 登機梯：門在 (x..x+1, 高 y0, w0)，往 s 方向下到地面 */
function rflSr(p,x,y0,w0,s,k){for(let i=0;i<=y0;i++){const y=Math.max(0,y0-1-Math.max(0,i-1)),w=w0+s*i;if(y<=0)break;for(let u=x-1;u<=x+2;u++){const e=u===x-1||u===x+2;p(u,y,w,e?k:IRONBLK);if(e)p(u,y+1,w,BXPN+1);for(let q=y+(e?2:1);q<y+4;q++)p(u,q,w,AIR);if(y>1&&i%2===0)p(u,y-1,w,k)}}}
/* 字：3×5 的小字，往 dx 方向寫 */
const RFLF={H:'101101111101101',I:'111010010010111',N:'111101101101101',D:'110101101101110',E:'111100110100111',B:'110101110101110',U:'101101101101111',R:'110101110101101',G:'111100101101111',A:'111101111101101',S:'111100111001111',T:'111010010010010',O:'111101101101111',P:'111101111100100',L:'100100100100111',F:'111100110100100',Y:'101101010010010',W:'101101101111101'};
function rflTx(s,f){for(let i=0;i<s.length;i++){const g=RFLF[s[i]];if(g)for(let r=0;r<5;r++)for(let c=0;c<3;c++)if(g[r*3+c]==='1')f(i*4+c,4-r)}}
/* ================= 第一張：早期的飛行 ================= */
const rflSea=(u,w)=>w>184+5*Math.sin(u/33)||u<-430+9*Math.sin(w/41);
function rflAH(u,w){if(rflSea(u,w))return 0;const d=(a,b,r,e)=>rflSm((Math.hypot(u-a,w-b)-r)/e);let h=(5+4*Math.sin(u/57)*Math.cos(w/49)+2*Math.sin(u/23+w/29))*d(0,-250,150,40)*d(265,20,130,40)*d(0,0,60,60);if(u<-190){const s=rflSm((-190-u)/60);h=h*(1-s)+s*(3+2.5*Math.sin(u/17+w/23)+2*Math.sin(w/13-u/31));const k=Math.hypot(u+385,(w+40)*.9);h=Math.max(h,28*rflSm((78-k)/66))}h*=d(-300,60,46,24);if(u>-300&&u<-10&&Math.abs(w-60)<24)h*=rflSm((Math.abs(w-60)-10)/14);return Math.round(Math.max(0,h*rflSm((184-w)/30)))}
/* 老機場的跑道：從 (120,75) 到 (470,75) */
const rflRy=(u,w)=>u>110&&u<480&&Math.abs(w-88)<=11;
function rflACol(u,w,set){const G=RFLG;set(0,BEDROCK);if(rflSea(u,w)){for(let y=1;y<G;y++)set(y,y<3?SAND:WATER);return}const h=rflAH(u,w),t=G+h,sd=u<-190+12*Math.sin(w/19);for(let y=1;y<t;y++)set(y,sd||w>168?SAND:y>t-3?DIRT:STONE);if(rflRy(u,w))return set(t,Math.abs(w-88)<1&&rflMo(u,12)<7||(u<118||u>472)&&rflMo(w-77,4)<2&&Math.abs(w-88)<10?BXCO:Math.abs(w-88)>10?BXCO+1:BXCO+2);if(u>200&&u<330&&w>28&&w<78)return set(t,rflMo(u,6)===0||rflMo(w,6)===0?BXCO+2:BXCO+1);if(sd){if(hash(u>>1,5,w>>1)<.03&&h>1&&Math.hypot(u+300,w-60)>50&&Math.abs(w-60)>12){set(t,SAND);return set(t+1,LEAVES)}return set(t,SAND)}if(w>168)return set(t,SAND);if(Math.abs(u-4*Math.sin(w/30))<2.4&&w>-110&&w<120||Math.abs(w-60-3*Math.sin(u/25))<2.4&&u>-180&&u<196)return set(t,DIRT);const q=Math.hypot(u,w+250);if(q<150)return set(t,q>132&&q<134?BXCO+1:hash(u>>2,3,w>>2)<.12?DGRS:GRASS);const f=hash(Math.floor((u+w*.1)/70),7,Math.floor(w/56));set(t,f<.25?HAYR:hash(u>>2,3,w>>2)<.15?DGRS:GRASS)}
function rflATr(u,w,put){if(rflSea(u,w)||u<-170||w>160||rflRy(u,w)||Math.abs(w-88)<22&&u>90||thmNear(rflA,u,w,8)||Math.hypot(u,w+250)<150||Math.abs(u)<8||Math.abs(w-60)<8||u>120&&u<420&&Math.abs(w-20)<100)return;const q=hash(u,17,w);if(q<.004)q<.002?rflOak(put,u,w,RFLG+rflAH(u,w),4):rflPin(put,u,w,RFLG+rflAH(u,w),9)}
const RFLA={
 kitt(p){// 小鷹鎮 1903 年 12 月 17 日：飛行器停在 18 公尺長的木軌上，後面是兩間木屋；四塊石頭是四次飛行落地的地方
  const wd=BXWD+1;p.box(-9,0,0,9,0,0,wd);for(let u=-9;u<=9;u+=3)p.box(u,0,-1,u,0,1,BXWD+9);
  // 飛行器往 +u 飛：雙層機翼展 12、弦 2，前面升降舵，後面方向舵和兩支螺旋槳
  const X=-5,Y=1;for(let w=-6;w<=6;w++)for(let u=0;u<=1;u++){p(X+u,Y,w,BXCO);p(X+u,Y+2,w,BXCO)}for(const w of[-6,-3,3,6])for(const u of[0,1])p(X+u,Y+1,w,FENCE);p.box(X,Y+1,0,X+1,Y+1,0,BXWD+9);rflMan(p,X+1,Y+1,-1,BXCO+3,1);p(X+1,Y+1,1,IRONBLK);p(X,Y+1,1,IRONBLK);for(const w of[-1,1])p.box(X+2,Y,w,X+3,Y,w,wd);p.box(X+4,Y,-2,X+4,Y,2,BXCO);for(const w of[-1,1]){p.box(X-3,Y+1,w,X-1,Y+1,w,FENCE)}p.box(X-4,Y,0,X-4,Y+2,0,BXCO);for(const w of[-3,3])for(let y=0;y<=2;y++)p(X-1,Y+y,w,BXWD+17);
  // 機棚與住的木屋：約 13×5
  for(const[a,op]of[[-22,1],[-2,0]])for(let u=a;u<=a+13;u++)for(let w=-26;w<=-20;w++){const e=u===a||u===a+13||w===-26||w===-20,g=3-Math.abs(w+23);p(u,0,w,wd);for(let y=1;y<=4;y++)p(u,y,w,e?(op&&u===a+13&&Math.abs(w+23)<=2&&y<4||!op&&w===-20&&u>=a+6&&u<=a+7&&y<3?AIR:!op&&y===2&&rflMo(u,4)===1&&w===-20?GLASS:wd):AIR);p(u,5+(g>>1),w,BXWD+9);if(e&&g>1)p(u,5,w,wd)}p.box(-20,1,-25,-17,1,-25,BXWD+9);p(-19,2,-25,IRONBLK);p(-17,2,-25,BARREL);p(-10,4,-23,LANTERN);p(5,4,-23,LANTERN);p(0,1,-25,BED);p(1,1,-25,BED);p(4,1,-25,CRAFT);p(9,1,-24,DTAB);p(10,1,-24,BARREL);p.box(10,2,-25,10,3,-25,BOOKSH);p.chest(-20,1,-21,5,1);p.chest(2,1,-22,5,2);
  // 發射台和看的人
  for(const[u,w,k]of[[-8,8,BXCO+3],[-4,10,BXCO+9],[0,9,BXCO+12],[4,11,BXCO+2],[7,5,BXCO+3]])rflMan(p,u,1,w,k,3);p(-1,1,7,FENCE);p(-1,2,7,BXCO+3);p.box(9,1,-3,10,2,-2,STONE);p(9,3,-3,CALCITE);p.box(14,1,-8,14,5,-8,LPOST);p.box(15,4,-8,17,5,-8,RWOOL);
  p(37-9+0,1,3,STONE);p(37-9,2,3,CALCITE)},
 hind(p){// 興登堡號：長 245、直徑 41.2，停在繫留塔旁；上下兩層客艙在船身裡面
  const C=23,q=(x,y,w,k)=>p(x-122,y,w,k),bx=(a,b,c,d,e,f,k)=>p.box(a-122,b,c,d-122,e,f,k),r=x=>x<0||x>245?-1:20.6*(x<80?Math.pow(Math.max(0,1-Math.pow((80-x)/80,2)),.5):x<130?1:1-Math.pow((x-130)/116,2.2)),kf=x=>Math.max(4,Math.ceil(C-r(x))+1);
  for(let x=0;x<=245;x++){const R=r(x),n=Math.min(r(x-1),r(x+1)),m=Math.ceil(R);for(let w=0;w<=m;w++)for(let y=-m;y<=m;y++){const d=Math.hypot(w,y);if(d>R+.3)continue;const sh=d>R-.75||d>n+.3,rg=rflMo(x-5,15)===0&&d>R-2.2;if(!sh&&!rg)continue;const k=sh?(y===Math.round(R*.5)?BXCO:rflMo(x,15)===5?BXCO:BXCO+1):IRONBLK;q(x,C+y,w,k);if(w)q(x,C+y,-w,k)}}
  // 縱向骨架
  for(let x=12;x<=225;x++)for(const a of[.52,1.57,2.62,3.67,5.76]){const R=r(x)-1.6;q(x,Math.round(C+Math.sin(a)*R),Math.round(Math.cos(a)*R),IRONBLK)}
  // 四片尾翼和舵
  for(let x=186;x<=230;x++){const o=Math.min(21,(x-186)*.75+r(x)),I=Math.floor(r(x));for(let d=I;d<=o;d++){const k=x>221?BXCO+2:d>=o-1?BXCO:BXCO+1;for(const t of[-1,0,1])if(!t||d<o-3){q(x,C+d,t,k);q(x,C-d,t,k);q(x,C+t,d,k);q(x,C+t,-d,k)}}}
  // 船名
  for(const s of[-1,1])rflTx('HINDENBURG',(a,b)=>{const x=s>0?48+a:86-a,y=5+b,w=Math.round(Math.sqrt(Math.max(0,r(x)**2-y*y)));for(let e=-1;e<=1;e++)if(Math.hypot(w+e,y)<=r(x)+.3&&Math.hypot(w+e,y)>r(x)-.75)q(x,C+y,s*(w+e),BXCO+4)});
  // 龍骨走道：從船頭走到船尾
  for(let x=14;x<=226;x++){const y=kf(x),wd=x>40&&x<72||x>104&&x<200?5:1;for(let w=-wd;w<=wd;w++)if(Math.hypot(w,C-y)<r(x)-.8)q(x,y,w,Math.abs(w)<=1?IRONBLK:PLANKS);if(rflMo(x,12)===0)q(x,y+4,0,LANTERN)}
  for(let x=44;x<=66;x+=4)for(const s of[-1,1]){const y=kf(x);for(let e=0;e<=1;e++){q(x+e,kf(x+e)+1,s*4,BED);q(x+e,kf(x+e)+3,s*4,BED)}q(x+2,y+1,s*4,BXWD+9)}
  for(let x=108;x<=130;x+=3)for(const s of[-1,1]){q(x,5,s*4,x%2?BARREL:BXWD+9);q(x+1,5,s*4,BXWD+1);if(x%4===0)q(x,6,s*4,HAYR)}for(let x=136;x<=196;x+=5)for(const s of[-1,1]){const y=kf(x);bx(x,y+1,s*4,x+2,y+3,s*4,BXCO+1);q(x+1,y+4,s*4,BXCO+4)}
  // 兩個充滿的氣囊（其他的拿掉，才看得到骨架）
  for(const x0 of[140,156])for(let x=x0;x<=x0+13;x++){const R=r(x)-2.6,en=x===x0||x===x0+13;for(let w=-18;w<=18;w++)for(let y=-10;y<=18;y++){const d=Math.hypot(w,y);if(d>R)continue;if(en?d>2.4:(d>R-1||y===-10))q(x,C+y,w,BXCO+6)}}
  // 中央走道
  for(let x=24;x<=216;x++){q(x,C-2,0,IRONBLK);q(x,C-2,1,IRONBLK);if(rflMo(x,3)===0)q(x,C-1,2,FENCE);if(rflMo(x,15)===0)q(x,C+2,0,LANTERN)}for(let y=5;y<=C-2;y++)q(105,y,0,GLIFT);
  // B 層（下層）：吸菸室、酒吧、廚房、船員餐廳和登船梯
  for(let x=74;x<=101;x++){for(let w=-13;w<=13;w++){const h=y=>Math.hypot(w,C-y)<r(x)-.7,e=x===74||x===101;if(Math.abs(w)<=7&&h(4))q(x,4,w,Math.abs(w)<2?BXCO+4:PLANKS);for(let y=5;y<=7;y++)if(h(y))q(x,y,w,e&&Math.abs(w)>0||Math.abs(w)===2&&!(rflMo(x,9)===7)&&x<95?BXCO:AIR);if(h(8))q(x,8,w,x>=96&&x<=98&&Math.abs(w)<=1?AIR:Math.abs(w)>8?BXCO+12:BXCO+2);for(let y=9;y<=11;y++)if(h(y))q(x,y,w,e?BXCO:AIR);if(Math.abs(w)<=13&&h(12))q(x,12,w,BXCO)}for(const s of[-1,1]){// 斜斜往下看的窗
     for(let w=5;w<=15;w++)for(let y=3;y<=11;y++){const d=Math.hypot(w,C-y);if(d<=r(x)+.3&&d>r(x)-.75&&(y===9||y===10||y===5)&&rflMo(x,4)!==2&&x>75&&x<100)q(x,y,s*w,GLASS)}}}
  for(let x=82;x<=83;x++)for(const s of[-1,1])for(let w=3;w<=7;w++)for(let y=5;y<=7;y++)if(Math.hypot(w,C-y)<r(x)-.7)x===82?q(x,y,s*w,BXCO):0;for(let i=0;i<4;i++){q(96+i,5+i,0,PLANKS);q(96+i,5+i,-1,PLANKS);q(96+i,5+i,1,PLANKS)}
  bx(84,5,5,86,5,5,BXWD+9);q(85,6,5,GLASS);for(const x of[89,92]){q(x,5,4,DTAB);q(x+1,5,4,RWOOL);q(x-1,5,4,RWOOL)}bx(76,5,5,80,5,5,IRONBLK);q(78,6,5,GLOW);for(const x of[76,79]){bx(x,5,-5,x+1,5,-5,BXWD+1);q(x,5,-4,BXCO+9)}for(const x of[79,88,94])q(x,7,0,LANTERN);
  for(let i=0;i<=5;i++)for(let w=-5;w<=-4;w++){const x=90-i,y=3-i;for(let e=Math.max(1,y+1);e<=y+4&&e<=6;e++)q(x,e,w,AIR);if(y>=1)q(x,y,w,IRONBLK)}for(let x=84;x<=90;x++)for(let y=1;y<=4;y++)for(let w=-5;w<=-4;w++)if(y>3-(90-x)&&y<=3-(90-x)+4)q(x,y,w,AIR);for(let x=85;x<=90;x++)q(x,5,-3,BXPN+1);
  // A 層（上層）：左邊餐廳、右邊交誼廳和書寫室，中間是一間間雙人艙房
  for(const w of[-8,-5,-3,0,3,5,8])for(let x=75;x<=94;x++)for(let y=9;y<=11;y++){const dr=(w===-5||w===-3||w===3||w===5)&&rflMo(x-75,3)===1&&y<11;q(x,y,w,dr?AIR:BXCO+(Math.abs(w)===8?0:1))}for(let x=75;x<=94;x+=3)for(const[a,b]of[[-7,-6],[-2,-1],[1,2],[6,7]]){bx(x,9,a,x,11,b,BXCO);if(x<93){const o=Math.abs(a)>5?(a<0?a:b):(a<0?b:a);q(x+2,9,o,BED);q(x+2,11,o,BED);q(x+1,9,o,BXCO);q(x+1,10,o,LANTERN)}}for(const s of[-1,1]){for(let w=9;w<=13;w++)for(let y=9;y<=11;y++);for(let x=76;x<=93;x+=2)if(s<0){if(x%4===0){q(x,9,-10,DTAB);q(x+1,9,-10,RWOOL)}}else if(x<86){if(x%4===0){q(x,9,10,RWOOL+2);q(x+1,9,10,DTAB)}}else if(x%4===0){q(x,9,10,BXWD+9);q(x+1,9,10,BXCO+12)}q(78,11,s*11,LANTERN);q(90,11,s*11,LANTERN);q(80,11,s*4,LANTERN);q(90,11,s*4,LANTERN)}bx(83,9,12,84,9,12,BXCO+6);q(83,10,12,BXCO+3);for(let y=9;y<=11;y++)for(let x=95;x<=95;x++)for(const w of[-8,8])q(x,y,w,AIR);
  // 控制艙
  for(let x=26;x<=38;x++)for(let w=-2;w<=2;w++){const e=x===26||x===38||Math.abs(w)===2;q(x,2,w,BXCO+1);for(let y=3;y<=5;y++)q(x,y,w,e?(y===5?BXCO+1:GLASS):AIR);for(let y=6;y<=C-r(x)+1.5;y++)q(x,y,w,BXCO+1)}q(28,3,0,BXWD+9);q(28,4,0,BXPN+1);q(32,3,1,BXWD+9);q(32,4,1,NEOB+1);q(34,3,-1,DTAB);{const y1=kf(36);for(let y=3;y<=y1;y++)q(36,y,0,GLIFT);for(let y=4;y<=5;y++)q(35,y,0,AIR)}
  // 四具引擎短艙，槳在後面
  for(const x of[118,165])for(const s of[-1,1]){const w=s*(Math.round(r(x)*.9)+4),y=12;for(let e=0;e<=6;e++)for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)if(Math.hypot(a,b)<=(e===0||e===6?1.2:2.2))q(x+e,y+a,w+b,e===0?BXCO+3:BXCO+1);for(let e=1;e<=4;e++)q(x+3,y+1,w-s*(e+1),IRONBLK);rflPr(p,x+8-122,y,w,3,4,.785);q(x+7,y,w,IRONBLK)}
  // 繫留塔與地勤
  for(let y=0;y<=C+1;y++)for(const a of[-1,1])for(const c of[-1,1]){const e=y<C-6?2:1;p(-126+a*e,y,c*e,IRONBLK);if(y%4===0)p.box(-126-e,y,c*e,-126+e,y,c*e,IRONBLK)}p.box(-126,C,0,-123,C,0,BXCO+4);p(-126,C+2,0,GLOW);for(const x of[60,140,200])for(const s of[-1,1])for(let i=0;i<9;i++)q(x,Math.round((8-i)*.7),s*(12+i),i%2?CHAIN:FENCE);for(let i=0;i<14;i++)rflMan(p,-70+i*9,1,i%2?26:-26,i%3?BXCO+9:BXCO+3,3);p.box(-30,1,-32,-26,2,-30,BXCO+3);for(const u of[-30,-26])for(const w of[-32,-30])p(u,1,w,BXCO+2);p.chest(91-122,5,6,4,2);p.chest(76-122,9,-12,5,2);p.chest(27-122,3,1,4,1)}};
/* DC-3 與老機場 */
RFLA.dcth=p=>{const cr=(u,w)=>rflMo(u,6)===0||rflMo(w,6)===0?BXCO+2:BXCO+1;for(let u=-64;u<=64;u++)for(let w=-46;w<=50;w++)if(Math.hypot(u,w)<72)p(u,0,w,w<-18?SBRICK:cr(u,w));
  // DC-3：尾輪著地，機頭往上抬
  const X=-10,W=20,yo=x=>2.7*(1-x/19);rflWg(p,X,0,W,{x0:4,cr:5,ct:2,s:14,sw:1.6,y:2,dy:1,th:1,k:(x,z)=>z>11&&x<6?BXCO+5:IRONBLK});rflFu(p,X,0,W,{L:19,a:2.55,H:5,nl:4,tl:8,yo,e:3,sk:(x,y,w)=>y===2&&x>3?BXCO+9:y>3?BXCO:IRONBLK,wy:[[2,6,14,2]]});rflWg(p,X,0,W,{x0:15.5,cr:3,ct:2,s:4,sw:.5,y:4,k:()=>IRONBLK});rflFn(p,X,4,W,{x0:14.5,cr:4,ct:2,sw:2.2,h:3,k:(x,y)=>y>1?BXCO+9:IRONBLK});for(const s of[-1,1]){rflNa(p,X+2,X+7,3,W+s*5,1,IRONBLK);rflPr(p,X+1,3,W+s*5,1.6,3,.5);rflWh(p,X+4,0,2,W+s*5,1)}p(X+18,1,W,BXCO+3);
  // 機艙：前面是駕駛艙，後面左右各一排座位，門在後面左側
  const fy=x=>Math.round(yo(x));for(let x=1;x<=2;x++)for(let w=-2;w<=2;w++)for(let y=3;y<=5;y++)0;for(const w of[-1,0,1])p(X+1,fy(1)+3,W+w,GLASS);for(const w of[-2,2])p(X+2,fy(2)+3,W+w,GLASS);for(const w of[-1,1])for(let y=1;y<=3;y++)p(X+5,fy(5)+y,W+w,BXCO);p(X+3,fy(3)+1,W-1,BXCO+12);p(X+3,fy(3)+1,W+1,BXCO+12);p(X+2,fy(2)+1,W,BXCO+3);p(X+2,fy(2)+1,W-1,BXCO+3);p(X+2,fy(2)+1,W+1,NEOB+1);for(let x=6;x<=12;x+=2)for(const s of[-1,1])p(X+x,fy(x)+1,W+s,BXCO+9);for(let x=13;x<=14;x++)for(let y=1;y<=3;y++)p(X+x,fy(x)+y,W+2,y<3?AIR:IRONBLK),p(X+x,fy(x)+y,W+3,AIR);p.box(X+13,1,W+3,X+14,1,W+3,IRONBLK);p.chest(X+14,fy(14)+1,W-1,5,2);p(X+10,fy(10)+3,W,LANTERN);
  // 機棚：拱形屋頂，40×32
  for(let u=-62;u<=-24;u++)for(let w=-44;w<=-14;w++){if(Math.hypot(u,w)>74)continue;const a=u+43,h=Math.round(6+8*Math.sqrt(Math.max(0,1-(a/20)**2))),e=Math.abs(a)>=19||w===-44||w===-14;p(u,0,w,BXCO+2);for(let y=1;y<h;y++)if(e&&!(w===-14&&Math.abs(a)<15&&y<9))p(u,y,w,y===4&&w!==-14&&rflMo(u+w,4)<2?GLASS:BXCO+1);p(u,h,w,rflMo(w,6)===0?IRONBLK:BXCO+2);if(rflMo(w,10)===0&&Math.abs(a)===8)p(u,h-1,w,LANTERN)}rflTx('AIRPORT',(a,b)=>p(-56+a,Math.min(16,15)+0-4+b-0,-13,BXCO+4));
  // 小教練機
  {const x=-50,w=-30;p.box(x,2,w-5,x+1,2,w+5,BXCO+6);p.box(x,4,w-5,x+1,4,w+5,BXCO+6);for(const z of[-4,4])p(x,3,w+z,FENCE);p.box(x-1,2,w,x+6,2,w,BXCO+9);p(x+2,3,w,AIR);p.box(x+6,3,w-1,x+6,3,w+1,BXCO+6);p(x+6,4,w,BXCO+6);rflPr(p,x-2,2,w,1,2,1.57);p(x,1,w-1,BXCO+3);p(x,1,w+1,BXCO+3)}
  // 航站：兩層樓、中間是塔台
  for(let u=-12;u<=52;u++)for(let w=-42;w<=-20;w++){if(Math.hypot(u,w)>74)continue;const md=u>=12&&u<=28,H=md?12:7,e=u===-12||u===52||w===-42||w===-20;p(u,0,w,(u+w)&1?BXCO:BXCO+3);for(let y=1;y<=H;y++){const dr=(w===-20||w===-42)&&Math.abs(u-20)<=2&&y<5,wl=e||(md&&y>6&&(u===12||u===28));p(u,y,w,dr?AIR:wl?(y>1&&y<5&&rflMo(u+w*3,5)>1||md&&y>7&&y<11&&rflMo(u,4)>1?GLASS:y===6||y===H?BXCO+8:BXCO):AIR)}p(u,H+1,w,BXCO+1);if(e)p(u,H+2,w,y0(u))}function y0(u){return rflMo(u,2)?BXCO:BXCO+8}
  for(let y=13;y<=22;y++)for(let a=-4;a<=4;a++)for(let c=-4;c<=4;c++){const o=Math.max(Math.abs(a),Math.abs(c),(Math.abs(a)+Math.abs(c))*.72),R=y>17?4.2:3.2;if(o>R)continue;const e=o>R-1;p(20+a,y,-31+c,y===18||y===22?BXCO+8:e?(y>18?GLASS:BXCO):AIR)}for(let y=1;y<=18;y++)p(20,y,-31,GLIFT);p(20,23,-31,IRONBLK);p(20,24,-31,GLOW);p(22,19,-31,BXWD+9);p(22,20,-31,NEOB+1);p.chest(18,19,-31,5,1);
  for(const u of[-6,0,6,34,40,46]){p.box(u,1,-30,u+2,1,-30,BXWD+9);p.box(u,1,-34,u+2,1,-34,BXWD+9);p(u+1,6,-31,LANTERN)}p.box(8,1,-40,8,1,-34,BXWD+1);p.box(32,1,-40,32,1,-34,BXWD+1);p(8,2,-37,BELL);for(const w of[-40,-38,-36])p(33,1,w,BARREL);rflTx('AIRPORT',(a,b)=>p(-10+0+a*0+(a<0?0:a)+0,8+b,-20,AIR));
  // 停機坪上的人、行李車、油車、風向袋
  for(const[u,w,k]of[[6,27,BXCO+9],[8,29,BXCO+4],[10,27,BXCO+12],[-14,16,BXCO+3],[2,30,BXCO+6]])rflMan(p,u,1,w,k,3);p.box(12,1,30,14,1,31,BXWD+9);p(12,2,30,BXCO+12);p(13,2,31,BXCO+4);p.box(-34,1,16,-29,3,18,BXCO+4);p.box(-36,1,16,-35,2,18,BXCO+4);p(-36,2,17,GLASS);for(const u of[-35,-30])for(const w of[16,18])p(u,1,w,BXCO+3);p.box(58,1,10,58,8,10,LPOST);for(let i=1;i<=4;i++)p(58+i,8,10,i&1?BXCO+5:BXCO)};
/* H-4「史普魯斯之鵝」：木頭做的大水上飛機，浮在港裡。機身軸向 u、機頭朝 −u */
RFLA.goos=p=>{const X=-33,K=(x,y)=>BXCO+1,V=BXCO,sk=(x,y,w)=>y<3?BXCO+1:V;
  // 機翼很厚，裡面可以走到引擎旁邊
  for(let z=0;z<=48;z++){const t=z/48,c=16-9*t,l=20+3*t,h=z<34?4:Math.max(1,Math.round(4-(z-33)*.2));for(let x=Math.round(l);x<=Math.round(l+c);x++)for(let y=0;y<h;y++){const q=(x-l)/c,th=q<.12||q>.8?1:q>.62?2:0;if(th&&(y<1||y>=h-(th===1&&h>2?1:0))&&h>2&&q>.62&&y===3)continue;const inn=h===4&&y>0&&y<3&&x>l+2&&x<l+c*.55;for(const s of z?[-1,1]:[1])p(X+x,3+y,s*z,inn?AIR:rflMo(z,8)===0?BXCO+1:V)}}
  rflFu(p,X,-3,0,{L:66,a:4.5,H:10,nl:12,tl:30,e:2.8,tu:.75,nd:.35,sk,fl:[[5,PLANKS,5,48]],wy:[[7,6,46,3],[4,10,40,5]]});
  for(let z=5;z<=33;z++)if(z%6===0)for(const s of[-1,1])p(X+24,5,s*z,LANTERN);for(let z=3;z<=6;z++)for(const s of[-1,1])for(let x=23;x<=26;x++)for(let y=4;y<=5;y++)p(X+x,y,s*z,AIR);for(const s of[-1,1])for(let x=23;x<=26;x++)p(X+x,3,s*3,PLANKS);
  for(const s of[-1,1])for(const z of[10,17,24,31]){rflNa(p,X+16,X+22,5,s*z,1.6,V);rflPr(p,X+15,5,s*z,2.6,4,z*.3)}
  // 尾翼：頂端離船底 24 公尺
  rflFn(p,X,6,0,{x0:49,cr:16,ct:7,sw:9,h:15,w:1,k:(x,y)=>x>61?BXCO+1:V});rflWg(p,X,0,0,{x0:53,cr:10,ct:5,s:17,sw:3,y:9,th:2,k:(x,z,q)=>q>.7?BXCO+1:V,z0:1});
  // 翼尖浮筒
  for(const s of[-1,1]){for(let x=20;x<=30;x++)for(let a=-1;a<=1;a++)for(let y=-2;y<=0;y++)if(Math.abs(a)+(x<21||x>29?1:0)<2)p(X+x,y,s*38+a,V);for(const x of[23,27])p.box(X+x,1,s*38,X+x,4,s*38,IRONBLK)}
  // 駕駛艙：下層是貨艙，上層是機組艙
  for(let x=2;x<=8;x++)for(let w=-4;w<=4;w++)for(let y=3;y<=5;y++)0;for(let y=3;y<=5;y++)for(let w=-4;w<=4;w++)if(Math.abs(w)>0)p(X+12,y,w,Math.abs(w)<4?BXCO+12:V);for(const w of[-2,2]){p(X+8,3,w,BXCO+4);p(X+8,4,w,AIR)}for(let w=-2;w<=2;w++)p(X+6,3,w,w%2?NEOB+1:BXCO+3);for(let x=3;x<=7;x++)for(let w=-4;w<=4;w++)for(const y of[4,5]){const fr=x<6;if(fr)p(X+x,y,w,Math.abs(w)<=(x-2)?GLASS:AIR)}for(let x=15;x<=19;x+=2)for(const s of[-1,1]){p(X+x,3,s*2,BXWD+9);p(X+x,4,s*2,NEOB+(x%3));p(X+x+1,3,s*2,BXCO+12)}
  for(let y=-2;y<=2;y++)p(X+30,y,-2,GLIFT);for(let i=0;i<34;i++){const x=34+(hash(i,1,2)*14|0),w=(hash(i,2,3)*5|0)-2;p(X+x,-2,w,[BXCO+4,BXCO+6,BXCO+9,BXCO][i%4])}for(let x=12;x<=30;x+=6)p(X+x,1,0,LANTERN);for(let x=9;x<=40;x+=10)p(X+x,5,0,LANTERN);p.box(X+20,-2,1,X+24,-1,3,BXCO+7);p(X+19,-2,2,BXCO+3);p.box(X+25,-2,2,X+27,-2,2,BXCO+3);
  // 門與碼頭（北側）
  for(let x=9;x<=11;x++){for(let w=-5;w<=-4;w++)for(let y=0;y<=1;y++)p(X+x,y,w,AIR);p(X+x,-1,-5,PLANKS);p(X+x,-1,-4,PLANKS);p(X+x,-2,-4,PLANKS);for(let y=0;y<=1;y++)p(X+x,y,-3,AIR);p(X+x,-1,-3,AIR);p(X+x,-2,-3,PLANKS)}for(let x=7;x<=13;x++)for(let w=-61;w<=-6;w++){if(Math.hypot(X+x,w)>70)continue;p(X+x,-1,w,PLANKS);if((x===7||x===13)&&w%6===0){p.box(X+x,-7,w,X+x,0,w,BXWD+8);if(w%12===0){p(X+x,1,w,FENCE);p(X+x,2,w,LANTERN)}}}for(const[x,w,k]of[[8,-20,BXCO+3],[12,-26,BXCO+12],[8,-34,BXCO+9]])rflMan(p,X+x,0,w,k,3);p.chest(X+16,-2,-2,5,1);p.chest(X+14,3,0,1,2)};
const rflA=thmAdd({k:'flight1',real:1,H:80,n:'真實比例・飛行的歷史：起飛',sn:'早期飛行紀念票',d:'萊特飛行器、興登堡號飛船、DC-3 和木頭做的巨大水上飛機',in:'長度和翼展都是真的大小；每一架都可以走進去看',R:640,G:RFLG,sp:[0,10,0,0],fb:BXCO+1,pad:4,col:rflACol,trees:rflATr,
 marks:[{k:'hind',n:'興登堡號飛船',h:'從船腹的梯子上去；船身長 245 公尺',u:0,w:-250,r:130,br:134,s:60,lod:2,a:[-32,32]},{k:'kitt',n:'萊特兄弟的小鷹鎮',h:'1903 年第一次飛了 37 公尺，第四次飛了 260 公尺',u:-300,w:60,r:36,br:40,lod:2,a:[0,14]},{k:'dcth',n:'DC-3 與老機場',h:'門在機尾左側；尾輪著地，所以走道是斜的',u:265,w:20,r:72,br:78,lod:2,a:[12,34]},{k:'goos',n:'史普魯斯之鵝',h:'翼展 97.5 公尺，1947 年只飛過一次',u:60,w:250,r:70,br:74,lod:2,a:[-23,-54]}],
 zone:(u,w)=>rflSea(u,w)?'海上':u<-190?'小鷹鎮沙丘':Math.hypot(u,w+250)<150?'飛船場':u>150&&Math.abs(w-30)<110?'老機場':'海邊的草原',loot:rflLoot,onStamp(n,N){if(n===N){achieve('rflear');toast('早期飛行全部看過了！')}},spawn(){rflSpawn(rflA,[['villager',3,(u,w)=>!rflSea(u,w)]])},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#8cc8f2',0,0,120,72);R('#6f9c4e',0,56,120,16);for(let i=0;i<100;i++){const h=9*Math.sqrt(Math.max(0,1-Math.pow((i-45)/ (i<45?45:56),2)));R(i%14?'#c4cad2':'#aeb6c0',10+i,20-h,1,h*2)}R('#c4cad2',98,8,10,24);R('#c03030',34,18,28,3);R('#f4f0e4',12,48,34,2);R('#f4f0e4',12,54,34,2);for(let i=0;i<5;i++)R('#8a6a40',13+i*8,50,1,4);R('#d8dde4',72,50,34,6);R('#d8dde4',84,47,8,13);R('#3058a0',74,52,30,1)}});
for(const m of rflA.marks)if(RFLA[m.k])m.build=RFLA[m.k];
ACHV.push(['rflear','早期飛行紀念票','走遍萊特兄弟、興登堡號、DC-3 和史普魯斯之鵝']);
/* ================= 第二張：噴射時代 =================
   747-400 長 70.6 翼展 64.4 高 19.4 機身寬 6.5；協和號 長 61.66 翼展 25.6 高 12.2 機身寬 2.88（遊戲 5，走道才過得去）；
   A380 長 72.7 翼展 79.75 高 24.1；An-225 長 84 翼展 88.4 高 18.1 貨艙 43.35×6.4×4.4。航站和塔台是想像的 */
/* 一條有玻璃牆的空橋：pts 折線、y 地板 */
function rflJb(p,pts,y){const D=(u,w)=>{let m=9;for(let i=1;i<pts.length;i++){const[a,b]=pts[i-1],[c,d]=pts[i],x=Math.max(Math.min(a,c),Math.min(Math.max(a,c),u)),z=Math.max(Math.min(b,d),Math.min(Math.max(b,d),w));m=Math.min(m,Math.max(Math.abs(u-x),Math.abs(w-z)))}return m},U=pts.map(q=>q[0]),V=pts.map(q=>q[1]);for(let u=Math.min(...U)-2;u<=Math.max(...U)+2;u++)for(let w=Math.min(...V)-2;w<=Math.max(...V)+2;w++){const d=D(u,w);if(d>2)continue;const en=[pts[0],pts[pts.length-1]].some((q,i)=>{const o=pts[i?pts.length-2:1];return o[0]===q[0]?(w-q[1])*Math.sign(q[1]-o[1])>0:(u-q[0])*Math.sign(q[0]-o[0])>0});if(en)continue;p(u,y,w,d<2?BXCO+2:BXCO+1);for(let i=1;i<=3;i++)p(u,y+i,w,d<2?AIR:i===2?GLASS:BXCO+1);p(u,y+4,w,BXCO+1)}}
/* 一排排座位 */
const rflSe=(p,X,y,W,x0,x1,st,ws,k)=>{for(let x=x0;x<=x1;x+=st)for(const w of ws)p(X+x,y,W+w,k)};
const rflAp=(p,r,n)=>{for(let u=-r;u<=r;u++)for(let w=-r;w<=r;w++)if(Math.hypot(u,w)<=r&&(w===0||u===0&&w>0))p(u,0,w,BXCO+6)};
const rflCar=(p,u,w,k,l)=>{p.box(u,2,w,u+l,3,w+2,k);p.box(u-2,2,w,u-1,3,w+2,BXCO);p.box(u-2,3,w,u-2,3,w+2,GLASS);for(const x of[u-1,u+l-1])for(const z of[w,w+2])p(x,1,z,BXCO+3)};
const RFLB={
 b747(p){// 機頭朝 −u；主客艙地板離地 5 公尺，駝峰裡是上層客艙和駕駛艙，地板下是貨艙
  rflAp(p,44);const X=-35,Y=2,sk=(x,y,w)=>y===4||y===3?BXCO+9:y<3?BXCO+1:BXCO;
  rflWg(p,X,0,0,{x0:19,cr:16,ct:4,s:32,sw:25,y:4,dy:3,th:2,k:(x,z,q)=>q>.85?BXCO+2:BXCO+1});for(const s of[-1,1])for(let y=8;y<=9;y++)p.box(X+46,y,s*32,X+47,y,s*32,BXCO+9);
  rflFu(p,X+3,Y+5,0,{L:28,a:3.2,H:6,nl:7,tl:11,tu:0,nd:.5,e:3,sk:()=>BXCO,wy:[[3,6,18,2]]});
  rflFu(p,X,Y,0,{L:70,a:3.5,H:8,nl:9,tl:24,e:3.2,sk,fl:[[3,BXCO+2,3,56]],wy:[[5,8,52,2]]});
  for(let x=6;x<=26;x++)for(let w=-2;w<=2;w++)p(X+x,Y+7,w,BXCO+2);
  rflFn(p,X,Y+7,0,{x0:54,cr:13,ct:4,sw:12,h:10,w:1,k:(x,y)=>y>2?BXCO+9:BXCO});rflWg(p,X,0,0,{x0:58,cr:9,ct:3,s:11,sw:7,y:7,dy:1,k:()=>BXCO+1,z0:1});
  for(const s of[-1,1])for(const[z,x]of[[12,23],[21,30]]){rflNa(p,X+x,X+x+6,2+(z>15),s*z,1.6,BXCO+1);p.box(X+x+4,4+(z>15),s*z,X+x+6,5,s*z,BXCO+1)}
  for(const x of[31,35])for(const s of[-1,1]){rflWh(p,X+x,1,2,s*2,0);p(X+x+1,1,s*2,BXCO+3);rflWh(p,X+x,1,3,s*5,0);p(X+x+1,1,s*5,BXCO+3)}p(X+7,1,-1,BXCO+3);p(X+7,1,1,BXCO+3);p.box(X+7,1,0,X+7,2,0,IRONBLK);
  // 主客艙：兩條走道
  rflSe(p,X,6,0,7,12,2,[-2,2],BXCO+4);for(let x=14;x<=50;x+=2)if(x!==20&&x!==22&&x!==36)rflSe(p,X,6,0,x,x,1,[-2,0,2],BXCO+9);for(const x of[13,37])for(let y=6;y<=8;y++)p(X+x,y,0,BXCO);
  for(let x=8;x<=50;x+=7)p(X+x,8,0,LANTERN);
  // 上層：客艙和駕駛艙
  for(let y=10;y<=11;y++)for(let w=-2;w<=2;w++)if(w)p(X+9,y,w,BXCO+1);for(const w of[-1,1]){p(X+7,10,w,BXCO+12);p(X+6,10,w,NEOB+1)}p(X+6,10,0,BXCO+3);for(const w of[-2,-1,0,1,2])for(let x=3;x<=6;x++)p(X+x,11,w,x===5||Math.abs(w)===2&&x===6?GLASS:AIR);for(let x=11;x<=19;x+=2)for(const s of[-1,1])p(X+x,10,s*2,BXCO+4);p(X+15,11,2,LANTERN);
  // 升降光柱：貨艙、主客艙、上層
  for(let y=3;y<=11;y++)p(X+21,y,0,GLIFT);
  // 貨艙的貨櫃
  for(let x=12;x<=46;x+=4)if(Math.abs(x-21)>2)p.box(X+x,3,1,X+x+2,4,2,x%8?BXCO+1:IRONBLK);for(let x=16;x<=46;x+=10)p(X+x,4,-2,LANTERN);
  // 左邊兩道門和登機梯；右後的貨艙門
  for(const x of[11,48]){for(let u=0;u<=1;u++){p(X+x+u,5,3,IRONBLK);for(let y=6;y<=7;y++)for(const w of[2,3])p(X+x+u,y,w,AIR)}rflSr(p,X+x,6,4,1,BXCO)}
  for(let x=52;x<=52;x++)for(let w=-2;w<=2;w++)for(let y=6;y<=8;y++)p(X+x,y,w,BXCO+1);
  rflCar(p,-10,16,BXCO+6,7);rflCar(p,6,-18,BXCO+1,9);for(const[u,w,k]of[[-20,14,BXCO+9],[-18,16,BXCO+4],[16,12,BXCO+5],[-34,8,BXCO+5]])rflMan(p,u,1,w,k,3);
  p.chest(X+18,10,-1,5,2);p.chest(X+50,6,-1,4,2);p.chest(X+24,3,-1,5,1)},
 conc(p){// 協和號：前面 5 公尺是細長的針鼻，三角翼貼著機身底下
  rflAp(p,40);const X=-31,Y=4,sk=(x,y,w)=>y===2&&x>8?BXCO+9:BXCO;
  const hf=x=>{const t=(x-17)/37;return t<0||t>1?0:t<.5?4.6*Math.pow(t/.5,.8):4.6+8.2*Math.min(1,Math.pow((t-.5)/.42,.9))};for(let x=17;x<=54;x++){const h=hf(x);for(let w=-Math.round(h);w<=Math.round(h);w++){p(X+x,Y,w,x>51?BXCO+1:BXCO);if(Math.abs(w)<h-4&&x>24&&x<48)p(X+x,Y-1,w,BXCO+1)}}
  for(let i=0;i<=6;i++)p(X+i,Y+1-(i<3?1:0),0,i?BXCO:BXCO+3);
  rflFu(p,X+5,Y,0,{L:56,a:2.5,H:5,nl:9,tl:15,tu:.55,nd:.4,e:3,sk,wy:[[3,8,38,2]]});
  rflFn(p,X,Y+4,0,{x0:43,cr:13,ct:3,sw:12,h:4,k:(x,y)=>x>54?BXCO+4:y>2?BXCO+9:BXCO});
  // 四具引擎，兩兩一組在翼下
  for(const s of[-1,1]){p.box(X+38,2,s>0?5:-8,X+54,3,s>0?8:-5,BXCO+1);for(const w of[5,8])for(let y=2;y<=3;y++){p(X+38,y,s*w,BXCO+3);p(X+54,y,s*w,BXCO+5)}for(const x of[36,37]){p(X+x,1,s*4,BXCO+3)}p.box(X+36,2,s*4,X+36,3,s*4,IRONBLK)}p(X+15,1,0,BXCO+3);p.box(X+15,2,0,X+15,3,0,IRONBLK);
  // 駕駛艙與客艙：中間一條走道，左右各一排
  for(let y=5;y<=7;y++)for(const w of[-1,1])p(X+11,y,w,BXCO+1);p(X+9,5,-1,BXCO+12);p(X+9,5,1,BXCO+12);p(X+8,5,0,NEOB);for(const w of[-1,0,1])p(X+8,6,w,GLASS);
  for(let x=16;x<=44;x+=2)if(x!==30)for(const s of[-1,1])p(X+x,5,s,x<30?BXCO+9:BXCO+2);for(const s of[-1,1])for(let y=5;y<=7;y++)p(X+30,y,s,BXCO);for(let x=18;x<=44;x+=8)p(X+x,7,0,LANTERN);p(X+12,7,-1,NEOB+2);
  for(let u=13;u<=14;u++){p(X+u,Y,2,IRONBLK);p(X+u,Y,1,IRONBLK);for(let y=5;y<=6;y++)for(const w of[1,2])p(X+u,y,w,AIR)}rflSr(p,X+13,5,3,1,BXCO);
  rflCar(p,-6,20,BXCO+4,6);for(const[u,w,k]of[[-14,12,BXCO+9],[-12,14,BXCO+9],[-26,8,BXCO+3],[8,18,BXCO+6]])rflMan(p,u,1,w,k,3);p.chest(X+45,5,0,3,2)},
 a380(p){// A380：上下兩層客艙都接空橋，前面是航站和塔台
  const R=77;for(let u=-R;u<=R;u++)for(let w=-R;w<=R;w++)if(Math.hypot(u,w)<=R&&u>-34&&(w===0||Math.abs(w)===50))p(u,0,w,BXCO+6);
  const X=-20,Y=2,sk=(x,y,w)=>x>54&&y>1?BXCO+9:y<2?BXCO+1:BXCO;
  rflWg(p,X,0,0,{x0:20,cr:19,ct:4,s:39,sw:26,y:4,dy:4,th:3,k:(x,z,q)=>q>.85?BXCO+2:BXCO+1});rflWg(p,X,0,0,{x0:20,cr:19,ct:4,s:39,sw:26,y:4,dy:4,th:3,z0:39,k:()=>BXCO+9});
  rflFu(p,X,Y,0,{L:72,a:3.6,H:10,nl:9,tl:24,e:3.4,nd:.3,sk,fl:[[3,BXCO+2,3,58],[6,BXCO+2,5,52]],wy:[[5,8,54,2],[8,9,50,2]]});
  rflFn(p,X,Y+9,0,{x0:52,cr:16,ct:5,sw:13,h:13,w:1,k:(x,y)=>y>1?BXCO+9:BXCO});rflWg(p,X,0,0,{x0:57,cr:10,ct:4,s:15,sw:9,y:8,dy:1,k:()=>BXCO+1,z0:1});
  for(const s of[-1,1])for(const[z,x]of[[14,24],[25,32]]){rflNa(p,X+x,X+x+6,z>20?4:3,s*z,2,BXCO+1);p.box(X+x+4,5,s*z,X+x+6,6,s*z,BXCO+1)}
  for(const x of[32,36,40])for(const s of[-1,1]){p.box(X+x,1,s*2,X+x+1,1,s*2,BXCO+3);if(x<40){p.box(X+x,1,s*6,X+x+1,1,s*6,BXCO+3);p.box(X+x,2,s*6,X+x,3,s*6,IRONBLK)}}p(X+8,1,-1,BXCO+3);p(X+8,1,1,BXCO+3);p.box(X+8,1,0,X+8,2,0,IRONBLK);
  for(let x=14;x<=52;x+=2)if(Math.abs(x-24)>1&&x!==38){rflSe(p,X,6,0,x,x,1,[-2,0,2],BXCO+(x<38?9:8));if(x>=22&&x<=48)rflSe(p,X,9,0,x,x,1,[-2,2],BXCO+(x<38?4:10))}for(const x of[38])for(let y=6;y<=7;y++)p(X+x,y,0,BXCO);p.box(X+46,9,0,X+48,9,0,BXWD+1);
  // 駕駛艙在兩層中間，這裡放在主客艙前端
  for(let y=6;y<=7;y++)for(const w of[-2,2,-1,1])p(X+8,y,w,BXCO+1);for(const w of[-1,1])p(X+6,6,w,BXCO+12);for(const w of[-1,0,1]){p(X+5,6,w,w?NEOB+1:BXCO+3);p(X+4,6,w,BXCO);p(X+4,7,w,GLASS);p(X+5,7,w,AIR)}
  for(let y=3;y<=10;y++)p(X+24,y,0,GLIFT);for(let x=12;x<=50;x+=4)if(Math.abs(x-24)>2)p.box(X+x,3,1,X+x+2,4,2,x%8?BXCO+1:IRONBLK);for(let x=16;x<=50;x+=10)for(const y of[4])p(X+x,y,-2,LANTERN);for(let x=17;x<=51;x+=8){p(X+x,7,-2,LANTERN);p(X+x,10,-2,LANTERN)}
  // 門
  for(const[x,f]of[[11,5],[18,8]])for(let u=-1;u<=1;u++){p(X+x+u,f,3,BXCO+2);p(X+x+u,f,4,BXCO+2);for(let y=1;y<=2;y++)for(const w of[2,3,4])p(X+x+u,f+y,w,AIR)}
  // 航站：玻璃大廳，二樓（5 公尺）是登機門，三樓（8 公尺）接上層
  const H=15;for(let u=-60;u<=-36;u++)for(let w=-46;w<=46;w++){if(Math.hypot(u,w)>76)continue;const o=(a,b)=>a<-60||a>-36||Math.abs(b)>46||Math.hypot(a,b)>76,e=o(u-1,w)||o(u+1,w)||o(u,w-1)||o(u,w+1);p(u,0,w,rflMo(u,4)&&rflMo(w,4)?BXCO:BXCO+1);for(let y=1;y<=H;y++)p(u,y,w,e?(rflMo(u+w,6)===0||y===5||y===H?BXCO:GLASS):AIR);p(u,H+1,w,BXCO+1);if(u>=-48||w<-20)p(u,5,w,BXCO+1);if(!e&&u>=-44&&w>=8&&w<=24)p(u,8,w,BXCO+1);if(!e&&rflMo(u,8)===4&&rflMo(w,10)===0){p(u,H,w,LANTERN);p(u,4,w,p&&(u>=-48||w<-20)?LANTERN:AIR)}}
  for(let w=-19;w<=46;w++)if(Math.hypot(-48,w)<75)p(-48,6,w,BXPN+1);for(let w=8;w<=24;w++)p(-44,9,w,BXPN+1);
  // 樓梯：一樓到二樓、二樓到三樓
  for(let i=0;i<=4;i++)for(let w=-6;w<=-3;w++){for(let y=1;y<=1+i;y++)p(-53+i,y,w,BXCO+2);for(let y=2+i;y<=5+i;y++)p(-53+i,y,w,AIR)}for(let w=-6;w<=-3;w++){p(-48,6,w,AIR);p(-49,5,w,BXCO+2);p(-49,6,w,AIR)}
  for(let i=0;i<=2;i++)for(let u=-42;u<=-39;u++){for(let y=6;y<=6+i;y++)p(u,y,5+i,BXCO+2)}
  for(let w=8;w<=24;w++)p(-43,9,w,AIR);for(let u=-44;u<=-37;u++)for(const w of[8,24])if(!(w===8&&u>=-42&&u<=-39))p(u,9,w,BXPN+1);
  // 空橋
  rflJb(p,[[X+11,5],[X+11,9],[-35,9]],5);rflJb(p,[[X+18,5],[X+18,17],[-35,17]],8);for(const[a,b,y]of[[-36,9,5],[-36,17,8]])for(let w=b-1;w<=b+1;w++)for(let i=1;i<=3;i++){p(a,y+i,w,AIR);p(a,y,w,BXCO+2)}for(const[u,w,h]of[[-9,9,4],[-25,9,4],[-2,17,7],[-22,17,7]])p.box(u,1,w,u,h,w,IRONBLK);
  // 櫃檯、候機椅
  for(let w=-34;w<=34;w+=8)if(Math.abs(w+4)>3){p.box(-58,1,w,-58,1,w+4,BXWD+1);p(-58,2,w+2,NEOB+1)}for(let w=-40;w<=0;w+=5)if(Math.hypot(-42,w)<72){p.box(-43,6,w,-40,6,w,BXCO+9)}for(let w=28;w<=40;w+=4)p.box(-43,6,w,-40,6,w,BXCO+9);for(const w of[-2,-1,0,1,2])for(let y=1;y<=3;y++)p(-60,y,w,AIR);for(let y=1;y<=3;y++)for(let w=-2;w<=2;w++)p(-36,y,w,AIR);
  // 塔台：高 50 公尺
  for(let y=1;y<=50;y++)for(let a=-6;a<=6;a++)for(let c=-6;c<=6;c++){const r=Math.hypot(a,c),q=y<40?3.2:y<42?3.2+(y-39):y<48?6.2:5;if(r>q+.2)continue;const e=r>q-1;p(-24+a,y,-60+c,y===42||y===48||y===50?BXCO+1:e?(y>43&&y<47?GLASS:y<40&&y%6===3&&c===0?GLASS:BXCO):AIR)}for(let y=1;y<=43;y++)p(-24,y,-60,GLIFT);for(let y=1;y<=2;y++)for(const c of[-57,-58])p(-24,y,c,AIR);p.box(-24,51,-60,-24,55,-60,IRONBLK);p(-24,56,-60,GLOW);for(const[a,c]of[[-4,0],[4,0],[0,-4],[3,-3],[-3,-3]]){p(-24+a,43,-60+c,BXWD+9);p(-24+a,44,-60+c,NEOB+1)}p(-22,47,-60,LANTERN);p.chest(-23,43,-57,4,2);
  rflCar(p,6,20,BXCO+6,8);rflCar(p,26,-22,BXCO+1,8);for(const[u,w,k]of[[-26,6,BXCO+5],[2,24,BXCO+6],[-8,-14,BXCO+6]])rflMan(p,u,1,w,k,3);for(const[u,w,k]of[[-54,10,BXCO+4],[-55,-14,BXCO+9]])rflMan(p,u,1,w,k,1);
  p.chest(X+51,6,-1,4,2);p.chest(X+51,9,-1,4,2);p.chest(-57,1,8,3,1)},
 an22(p){// 安托諾夫 An-225：機頭往上掀開，從前面的坡道走進貨艙
  rflAp(p,58);const X=-42,Y=2,sk=(x,y,w)=>y===3?BXCO+6:y===4?BXCO+9:BXCO;
  rflWg(p,X,0,0,{x0:28,cr:15,ct:4,s:44,sw:19,y:12,dy:-3,th:2,k:(x,z,q)=>q>.85?BXCO+2:BXCO+1});
  rflFu(p,X+9,Y,0,{L:75,a:4.5,H:10,nl:1,tl:27,tu:.7,nd:0,e:3.6,sk,fl:[[6,BXCO+2,0,20]],wy:[[8,4,18,2]]});
  for(let x=8;x<=11;x++)for(let w=-4;w<=4;w++)for(let y=2;y<=11;y++){const e=Math.abs(w)===4||y===2||y===8||y===11;if(Math.abs(w)===4&&(y===11||y===2))continue;p(X+x,y,w,e?BXCO:x===8&&y>8?(y===10||y===9&&w%2===0?GLASS:BXCO):AIR);if(x===8&&y<8&&y>2&&Math.abs(w)<4)p(X+x,y,w,AIR)}
  // 掀起來的機頭：繞著 (8,12) 往上轉 80 度
  {const c=Math.cos(1.4),s=Math.sin(1.4),q=(a,b,w)=>{if(a<0||a>8)return 9;const f=Math.sqrt(Math.max(.001,1-(a/8.6)**2));return Math.pow(Math.abs(w)/(4.4*f),2.6)+Math.pow(Math.abs(b-3)/(3.4*f),2.6)};for(let f=-1;f<=9;f++)for(let u=-3;u<=10;u++)for(let w=-4;w<=4;w++){const a=f*c+u*s,b=f*s-u*c,v=q(a,b,w);if(v<=1&&(q(a+1,b,w)>1||q(a,b-1,w)>1||q(a,b+1,w)>1||q(a,b,w-1)>1||q(a,b,w+1)>1))p(X+7-f,12+u,w,BXCO+(b>4.5?1:0))}for(const w of[-2,2]){p.box(X+7,12,w,X+9,12,w,IRONBLK);p.box(X+6,13,w,X+7,14,w,IRONBLK)}}
  // 坡道
  for(let w=-3;w<=3;w++){p(X+3,1,w,SLAB_S);p(X+4,1,w,IRONBLK);p(X+5,1,w,IRONBLK);p(X+5,2,w,SLAB_S);for(let x=6;x<=8;x++){p(X+x,1,w,IRONBLK);p(X+x,2,w,IRONBLK)}}
  // 尾翼：平尾兩端各一片垂直尾翼，尾翼展 32.65
  rflWg(p,X,0,0,{x0:70,cr:9,ct:6,s:16,sw:4,y:10,dy:1,k:(x,z,q)=>q>.75?BXCO+2:BXCO+1});for(const s of[-1,1])rflFn(p,X,8,s*16,{x0:71,cr:9,ct:5,sw:4,h:10,k:(x,y)=>y>5&&y<8?BXCO+6:y>7?BXCO+9:BXCO});
  // 六具引擎、每邊七排主輪
  for(const s of[-1,1]){for(const[z,x,y]of[[12,28,8],[20,32,8],[28,35,7]]){rflNa(p,X+x,X+x+7,y,s*z,2,BXCO+1);p.box(X+x+4,y+2,s*z,X+x+6,11,s*z,BXCO+1)}for(let i=0;i<7;i++){p(X+36+i*2,1,s*4,BXCO+3);p(X+36+i*2,1,s*3,BXCO+3)}p.box(X+34,2,s*5,X+50,4,s*5,BXCO);for(const x of[13,15])p(X+x,1,s,BXCO+3)}
  // 貨艙：長 43、寬 7、高 5；綁著貨
  for(let y=3;y<=7;y++)for(let w=-4;w<=4;w++)if(Math.abs(w)<4)p(X+56,y,w,BXCO+1);for(let x=14;x<=54;x+=8){p(X+x,7,-2,LANTERN);p(X+x,7,2,LANTERN)}for(let x=12;x<=55;x++)for(const s of[-1,1])if(x%4===0)p(X+x,3,s*3,IRONBLK);
  for(const[x,k]of[[20,BXCO+4],[27,BXCO+9]])for(const s of[-1,1]){p.box(X+x,3,s>0?2:-3,X+x+5,5,s>0?3:-2,k)}
  p.box(X+36,4,-1,X+47,5,1,BXCO+7);for(let x=36;x<=47;x+=3)for(const s of[-1,1])p(X+x,3,s,BXCO+3);p.box(X+36,5,-1,X+36,5,1,GLASS);
  // 上層機組艙
  for(const w of[-2,2]){p(X+11,9,w,BXCO+12);p(X+10,9,w,NEOB+1)}for(const w of[-1,0,1])p(X+9,9,w,BXCO+3);for(let x=18;x<=24;x+=2)for(const s of[-1,1])p(X+x,9,s*2,BXCO+9);p(X+28,9,2,BED);p(X+28,9,-2,BED);for(let y=9;y<=10;y++)for(let w=-3;w<=3;w++)p(X+30,y,w,BXCO+1);for(let y=3;y<=10;y++)p(X+16,y,0,GLIFT);p(X+20,10,0,LANTERN);
  rflCar(p,-52+12,16,BXCO+6,8);for(const[u,w,k]of[[-46,5,BXCO+5],[-46,-5,BXCO+5],[-30,14,BXCO+9]])rflMan(p,u,1,w,k,3);p.chest(X+54,3,0,3,2);p.chest(X+27,9,0,3,2)}};
const rflBRw=(u,w)=>Math.abs(u)<490&&Math.abs(w-200)<=22,rflBAp=(u,w)=>u>-222&&u<190&&w>-190&&w<124,rflBTx=(u,w)=>Math.abs(u)<470&&Math.abs(w-150)<=11||Math.min(Math.abs(u+460),Math.abs(u-460),Math.abs(u))<=11&&w>124&&w<182||u>-222&&u<190&&w>=124&&w<140&&Math.abs(u)<11;
function rflBH(u,w){const d=Math.max(Math.abs(u)-505,-w-215,w-240);return d<=0?0:Math.round(rflSm(d/130)*(13+7*Math.sin(u/61)*Math.cos(w/47)+3*Math.sin(u/21+w/31)))}
function rflBCol(u,w,set){const G=RFLG,t=G+rflBH(u,w);set(0,BEDROCK);for(let y=1;y<t;y++)set(y,y>t-3?DIRT:STONE);if(rflBRw(u,w)){const z=w-200,a=490-Math.abs(u);return set(t,Math.abs(z)===21||Math.abs(z)<1&&a>60&&rflMo(u,50)<30||a>6&&a<36&&rflMo(z+22,4)<2&&Math.abs(z)<20&&Math.abs(z)>1||a>150&&a<196&&Math.abs(Math.abs(z)-9)<=2?BXCO:BXCO+3)}if(rflBTx(u,w))return set(t,Math.abs(w-150)<1||Math.abs(u)<1&&w<150?BXCO+6:BXCO+2);if(rflBAp(u,w))return set(t,w===4&&u>-215&&u<185?BXCO+6:rflMo(u,8)===0||rflMo(w,8)===0?BXCO+2:BXCO+1);set(t,hash(u>>2,3,w>>2)<.14?DGRS:GRASS)}
function rflBTr(u,w,put){if(rflBRw(u,w)||rflBH(u,w)<2||thmNear(rflB,u,w,8))return;const q=hash(u,19,w);if(q<.007)q<.004?rflPin(put,u,w,RFLG+rflBH(u,w),10):rflOak(put,u,w,RFLG+rflBH(u,w),5)}
const rflB=thmAdd({k:'flight2',real:1,H:96,n:'真實比例・飛行的歷史：噴射時代',sn:'噴射時代紀念票',d:'波音 747、協和號、A380 和安托諾夫 An-225 停在同一座機場',in:'長度和翼展都是真的大小；客艙、駕駛艙和貨艙都走得進去',R:640,G:RFLG,sp:[0,12,0,0],fb:BXCO+1,pad:4,col:rflBCol,trees:rflBTr,
 marks:[{k:'b747',n:'波音 747',h:'長 70.6 公尺；上層駝峰裡是駕駛艙',u:15,w:-95,r:46,br:50,s:30,lod:2,a:[-18,26]},{k:'conc',n:'協和號',h:'長 61.7 公尺，飛得比聲音還快',u:120,w:-95,r:42,br:46,s:20,lod:2,a:[-14,24]},{k:'a380',n:'A380 與塔台',h:'兩層客艙從頭通到尾；塔台可以上去',u:-130,w:-95,r:78,br:82,s:60,lod:2,a:[-14,34]},{k:'an22',n:'安托諾夫 An-225',h:'翼展 88.4 公尺；從掀開的機頭走進貨艙',u:80,w:62,r:59,br:63,s:30,lod:2,a:[-52,0]}],
 zone:(u,w)=>rflBRw(u,w)?'跑道':rflBTx(u,w)?'滑行道':rflBAp(u,w)?'停機坪':'機場外的樹林',loot:rflLoot,onStamp(n,N){if(n===N){achieve('rflmod');toast('噴射時代的飛機全部看過了！')}},spawn(){rflSpawn(rflB,[['villager',3,(u,w)=>rflBAp(u,w)]])},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#8cc8f2',0,0,120,72);R('#b8bcc2',0,50,120,22);R('#f4f6f8',16,30,82,13);R('#f4f6f8',10,34,8,8);R('#f4f6f8',20,24,28,7);R('#2c56a8',16,38,82,2);for(let i=0;i<16;i++)R('#28384c',24+i*4,33,2,2);R('#2c56a8',90,10,10,22);R('#f4f6f8',96,28,12,8);R('#c4cad2',46,42,30,4);R('#8a929c',46,46,12,6);R('#8a929c',64,46,12,6);R('#303438',30,43,3,9);R('#303438',78,43,3,9);R('#f4d040',0,60,120,1)}});
for(const m of rflB.marks)if(RFLB[m.k])m.build=RFLB[m.k];
ACHV.push(['rflmod','噴射時代紀念票','走遍波音 747、協和號、A380 和安托諾夫 An-225']);
