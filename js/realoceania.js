'use strict';
/* 真實比例：大洋洲。1 格 = 1 公尺，地面 G=12，海面在碼頭下方 3 公尺。u 往東、w 往南。
   雪梨（sydney1）：歌劇院 183×120、最高離海面 67 公尺，屋頂每一片都從半徑 75.2 公尺的球面切下來；
   港灣大橋主跨 503、拱頂離海面 134、橋塔 89、橋面寬 49 公尺（引橋接到兩岸的高地）；AMP 大樓 117 公尺；曼利渡輪 70×13 公尺。
   各景點之間的距離比實際短一點，建築本身都是 1:1 */
const ROCG=12,rocS=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
/* 雪梨的海岸線：回傳地面高度（離 G 幾格），-1 是海 */
function rocLand(u,w){const n=Math.sin(u/47)*5+Math.sin(u/19)*2;
  if(w<-476+(u>-260?n+rocS(-260,-60,u)*50:u<-420?-rocS(-420,-520,u)*70+n:0))return Math.round(26*rocS(-540,-680,w));
  if(u>=-96&&u<=96)return w>=330?0:-1;
  if(u>96){if(u<276&&w>-92){const k=w<-40?(-40-w)*.55:0;return u>108+k-(w>120?12:0)&&u<272-k?0:-1}return w>170+80*Math.sin(Math.min(Math.PI,Math.max(0,(u-272)/300*Math.PI)))+n?Math.round(5*rocS(290,420,w)):-1}
  const s=u>-205?14+(u+205)*.75:u<-440?46+n:14;if(w<s)return -1;
  return Math.round(22*rocS(-206,-236,u)*rocS(90,170,w)+23*rocS(-286,-326,u)*rocS(215,335,w))}
const rocRoad=(u,w)=>Math.abs(u+140)<6&&w>84||Math.abs(w-376)<6&&u>-190||Math.abs(u+258)<5&&w>150||Math.abs(u-104)<5&&w>130||Math.abs(w-470)<5&&u>-190||Math.abs(u)<6&&w>376;
/* 郊區的房子：直接長在地形裡，遠遠看也有街廓；回傳 true 表示這一柱是房子 */
function rocSub(u,w,Y,set){const nth=w<-486,a=(u+2026)%60,b=(w+(nth?1961:2000))%70;if(nth){if(Math.abs(u+330)<130||a>51||b>61)return false;const i=Math.floor((u+2026)/60)*4+(a/13|0),x=a%13,r=b/20|0,z=b%20,j=Math.floor((w+1961)/70)*3+r;if(x<1||x>10||z<3||z>15||r>2||hash(i,1,j)<.14)return false;
    const T=1+(hash(i,2,j)*1.5|0),H=T*4,e=x===1||x===10||z===3||z===15,rf=Math.min(x-1,10-x),k=[BRICK,BXCO,SANDSTONE,TERRA+1,BXCO+1][hash(i,3,j)*5|0],R=[TERRA,BXCO+12,BXCO+2,BXCO+4][hash(i,4,j)*4|0];if(rocLand(u-x+1,w-z+3)<0||rocLand(u-x+10,w-z+15)<0||rocLand(u-x+10,w-z+3)<0||rocLand(u-x+1,w-z+15)<0)return false;
    set(Y,BXCO+1);if(e)for(let y=1;y<=H+(z===3||z===15?rf:0);y++)set(Y+y,y<=H&&y%4>1&&(x===1||x===10?z%3===1:x%3===1)?GLASS:k);set(Y+H+rf+1,R);return true}
  return false}
function rocCol(u,w,set){const h=rocLand(u,w);set(0,BEDROCK);if(h<0){for(let y=1;y<ROCG-9;y++)set(y,STONE);set(ROCG-9,SAND);for(let y=ROCG-8;y<=ROCG-4;y++)set(y,WATER);if(w<-380&&u%32===0&&Math.abs(u+330)>190&&rocLand(u,w-1)>=0)for(let y=ROCG-6;y<=ROCG;y++)set(y,LADDER);return}
  const Y=ROCG+h;for(let y=1;y<Y;y++)set(y,y>Y-3?DIRT:h>4&&y>=ROCG?SANDSTONE:STONE);const edge=rocLand(u+1,w)<0||rocLand(u-1,w)<0||rocLand(u,w+1)<0||rocLand(u,w-1)<0;
  if(edge){for(let y=ROCG-9;y<=Y;y++)set(y,y===Y?BXCO+1:SANDSTONE);return}
  if(w<-486&&rocSub(u,w,Y,set))return;
  if(w<-470){set(Y,Math.abs(u+330)<17&&w<-790?ROAD:Math.abs((u+2000)%60-30)<4&&w>-790||Math.abs((w+2000)%70-35)<4?ROAD:GRASS);return}
  if(Math.abs(u+330)<17&&w>=345){set(Y,ROAD);return}
  if(rocRoad(u,w)){set(Y,ROAD);return}
  if(u>112&&w>120&&w<360){set(Y,Math.abs(Math.sin(u/60)*30+225-w)<2.5||Math.abs(Math.sin(w/50)*20+200-u)<2.5?SANDSTONE:GRASS);return}
  if(u<-190&&(h>0&&u>-250||u<-300&&w<330)){set(Y,GRASS);return}
  if(u<-205&&w<140){set(Y,GRASS);return}
  const o=u>100&&w<125;set(Y,(u%6===0||w%6===0)?(o?BXCO+1:SBRICK):o?TERRA+1:BXCO+1)}
/* 樹：植物園的大榕樹、街道的行道樹、北岸的樹 */
function rocTree(put,u,w,Y,t,r){for(let y=1;y<=t+1;y++)put(u,Y+y,w,LOG,1);for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++)for(let b=-1;b<=r;b++)if(a*a+c*c+b*b*1.9<r*r+.6&&hash(u+a,b+9,w+c)>.08)put(u+a,Y+t+b,w+c,LEAVES)}
function rocTrees(u,w,put){const g=u>112&&w>125&&w<355,nth=w<-486,park=u<-205&&w>18&&w<175&&u>-440||u<-300&&w<330&&w>50;if(!(g||nth||park))return;const c=g?17:nth?15:19,i=Math.floor(u/c),j=Math.floor(w/c),x=i*c+2+Math.floor(hash(i,5,j)*(c-4)),z=j*c+2+Math.floor(hash(i,8,j)*(c-4));if(u!==x||w!==z||hash(i,3,j)<.25)return;
  if(Math.abs(u+330)<48||thmNear(rocT1,u,w,2)&&!g&&!park)return;if(rocRoad(u,w)||nth&&(hash(i,6,j)<.5||(u+2026)%13>1&&Math.abs(u+330)>=130))return;const h=rocLand(u,w);if(h<0||rocLand(u+3,w)<0||rocLand(u-3,w)<0||rocLand(u,w+3)<0||rocLand(u,w-3)<0)return;rocTree(put,u,w,ROCG+h,g?5:4,hash(u,1,w)<.5?4:3)}
/* 畫一條直線的方塊 */
function rocLine(p,a,b,k,t=0){const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])*1.2));for(let i=0;i<=n;i++){const q=i/n,u=a[0]+(b[0]-a[0])*q,y=a[1]+(b[1]-a[1])*q,w=a[2]+(b[2]-a[2])*q;p(u,y,w,k);if(t)p(u,y-1,w,k)}}
const rocLamp=(p,u,y,w)=>{p.box(u,y,w,u,y+3,w,BXPN+1);p(u,y+4,w,GLOW)};

/* ---- 雪梨歌劇院 ---- 每片屋頂給三個點：落地的腳、屋脊尖端、屋脊尾端，求出通過三點、半徑 75.2 的球，再像真的一樣從腳往屋脊放射出肋骨 */
const ROCR=75.2;
function rocSphere(F,T,B){const s=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],X=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],D=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],a=s(T,F),b=s(B,F),n=X(a,b),N=D(n,n),q=X(n,a),r=X(b,n),A=D(a,a),Bb=D(b,b),c=[0,1,2].map(i=>(A*r[i]+Bb*q[i])/(2*N)),h=Math.sqrt(Math.max(0,ROCR*ROCR-D(c,c)))/Math.sqrt(N);
  const C=[1,-1].map(g=>[0,1,2].map(i=>F[i]+c[i]+g*h*n[i]));return C[0][1]<C[1][1]?C[0]:C[1]}
/* sh：[腳的半寬, 腳 n, 尖端 n, 尖端高, 尾端 n, 尾端高]；n 往北為正 */
function rocHall(p,o){const PO=9,ca=Math.cos(o.a),sa=Math.sin(o.a),at=(x,y,n,k,m)=>p(o.u+x*ca+n*sa,y,o.w-n*ca+x*sa,k,m),env=new Map(),ek=(x,n)=>(Math.round(x)+100)*400+Math.round(n)+200;
  const S=o.sh.map(([a,nf,nt,h,nb,hb])=>{const F=[a,PO,nf],T=[0,h,nt],B=[0,hb,nb],C=rocSphere(F,T,B),rr=Math.hypot(T[1]-C[1],T[2]-C[2]),A0=Math.atan2(T[1]-C[1],T[2]-C[2]),A1=Math.atan2(B[1]-C[1],B[2]-C[2]),rg=t=>{const q=A0+(A1-A0)*t;return[0,C[1]+Math.sin(q)*rr,C[2]+Math.cos(q)*rr]};return{F,T,B,C,rg,L:Math.abs(A1-A0)*rr}});
  // 玻璃幕牆：從兩隻腳往屋脊斜上去
  S.forEach((s,i)=>{const Q=s.rg(.13),C=s.C,d=Math.sign(s.T[2]-s.B[2]);for(let y=PO+1;y<Q[1];y++){const n=s.F[2]+(Q[2]-s.F[2])*(y-PO)/(Q[1]-PO),v=ROCR*ROCR-(y-C[1])**2-(n-C[2])**2,hw=v>0?C[0]+Math.sqrt(v):0;for(let x=-Math.floor(hw);x<=hw;x+=.5){const X=Math.round(x),door=y<PO+4&&(s.out?0:1)&&(i>0&&i<S.length-1&&S.length>2||Math.abs(X)<=3);at(x,y,n,door?AIR:X%4===0||y%6===0?BXCO+12:GLASS)}}});
  // 屋頂：白色和米色的瓷磚，肋骨的邊緣是米色
  for(const lay of[0,1])for(const s of S){const nt=Math.ceil(s.L*1.8);for(let i=0;i<=nt;i++){const R=s.rg(i/nt),v0=[0,1,2].map(j=>s.F[j]-s.C[j]),v1=[0,1,2].map(j=>R[j]-s.C[j]),om=Math.acos(Math.min(1,(v0[0]*v1[0]+v0[1]*v1[1]+v0[2]*v1[2])/ROCR/ROCR)),m=Math.ceil(om*ROCR*1.6),so=Math.sin(om)||1;
    for(let j=0;j<=m;j++){const q=j/m,k0=Math.sin((1-q)*om)/so,k1=Math.sin(q*om)/so,V=[0,1,2].map(c=>v0[c]*k0+v1[c]*k1),X=Math.max(0,s.C[0]+V[0]),Y=s.C[1]+V[1],N=s.C[2]+V[2],K=i<2||j>m-2||i>nt-2?CALCITE:BXCO;if(Y<PO)continue;for(const g of[-1,1]){if(!lay){for(const t of[.7,1.4]){const f=(ROCR-t)/ROCR;at(g*Math.max(0,s.C[0]+V[0]*f),s.C[1]+V[1]*f,s.C[2]+V[2]*f,BXCO)}continue}at(g*X,Y,N,K);const e=ek(g*X,N),z=env.get(e);if(z==null||Y<z)env.set(e,Y)}}}
    for(const g of[-1,1])for(let y=PO-1;y<=PO+2;y++)for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++)at(g*s.F[0]+a,y,s.F[2]+c,BXCO+1)}
  // 兩片之間的側殼：從最外側的屋頂往下封到平台
  const n0=Math.min(...S.map(s=>s.F[2])),n1=Math.max(...S.map(s=>s.F[2]));for(let n=n0;n<=n1;n++){let x=45;while(x>0&&!env.has(ek(x,n)))x--;if(!x)continue;const e=env.get(ek(x,n));for(const g of[-1,1])for(let y=PO+1;y<=e;y++)for(const d of[0,.5])at(g*x,y,n+d,y<PO+5&&e>PO+7?(Math.round(n)%4===0?BXCO+12:GLASS):BXCO)}
  if(!o.hall)return;
  // 廳堂：觀眾席往下沉到平台裡，南邊舞台、往北一排排升高；寬度跟著屋頂走，不會凸出去
  const{s0,s1,st,hw,wall,seat,ceil}=o.hall,wood=ceil>18?BXWD+1:BXCO+3,fl=n=>n<=st?PO-3:PO-4+Math.floor(Math.min(4,Math.max(0,n-st-4)*.25)+Math.max(0,n-st-23)*.5),ev=(x,n)=>{let e=99;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const q=env.get(ek(x+a,n+b));if(q==null)return 0;if(q<e)e=q}return e};
  const W0=[];for(let n=s0;n<=s1;n++){let x=0;while(x<hw&&ev(x+1,n)-3>=Math.max(PO,fl(n))+4&&ev(-x-1,n)>0)x++;W0[n-s0]=x}const wd=n=>{let m=hw;for(let k=-1;k<=1;k++){const q=W0[n-s0+k];if(q!=null&&q<m)m=q}return m};
  const B=hw+Math.ceil(Math.abs(sa)*60)+4;for(let W=-Math.ceil(s1)-6;W<=-s0+6;W++)for(let U=-B;U<=B;U++){const x=U*ca+W*sa,n=U*sa-W*ca,X=Math.round(x),N=Math.round(n);if(N<s0||N>s1)continue;const w1=wd(N),ax=Math.abs(X);if(ax>w1+1||w1<3)continue;
    const f=fl(N),e=ev(X,N),top=Math.max(f+4,Math.min((e||PO+9)-3|0,PO+ceil)),P2=(y,k,m)=>p(o.u+U,y,o.w+W,k,m),side=ax>=w1-(wd(Math.min(s1,N+1))<w1||wd(Math.max(s0,N-1))<w1?1:0),end=N===s0||N===s1,door=f===PO&&side;
    if(side||end){for(let y=f;y<=top;y++)P2(y,door&&y>PO&&y<PO+4?AIR:y>f&&(N%3===0&&side||X%4===0&&end)&&(y-f)%4===3?GLOW:wall[(y>>1)+(N>>2)&1]);continue}
    for(let y=f+1;y<top;y++)P2(y,AIR);P2(f-1,PLANKS);P2(f,N===st&&X%3===0||N<st&&X%6===0&&N%5===0||(ax===5||ax===6)&&N%5===0&&N>st+3?GLOW:N<=st?BXWD+1:PLANKS);
    for(let y=top;y<=Math.max(top,Math.min(top+3,e-2));y++)P2(y,y===top&&N%4===0&&X%4===0?SEALAN:wood);
    if(N>st+4&&ax<w1-2&&ax!==5&&ax!==6&&(N-st&1)&&f!==PO)P2(f+1,seat,2)}
  const cn=(s0+st)/2,SO=PO-4;for(const[x,n]of[[-7,cn+3],[0,cn+3],[7,cn+3],[-4,cn-2],[4,cn-2],[-10,cn-1],[10,cn-1]])if(o.hall.organ){for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++){const r=Math.hypot(a,c);if(r<2.4)at(x+a,PO+7,n+c,r<1?GLOW:BXCO+11)}}
  if(o.hall.organ){for(let x=-9;x<=9;x++){const h=8+Math.round(Math.abs(Math.sin(x*.7))*4)-(Math.abs(x)>7?3:0);for(let y=SO+3;y<=SO+h;y++)at(x,y,s0+2,x%3===0?BXWD+9:BXCO+1);for(let y=SO+1;y<SO+4;y++)at(x,y,s0+2,BXWD+9)}at(0,SO+2,s0+4,JUKEBOX);for(const[x,n]of[[-5,2],[-3,4],[3,4],[5,2],[-6,5],[6,5]])at(x,SO+2,s0+3+n,NOTE)}
  else{for(let x=-hw+4;x<=hw-4;x++)for(let y=SO+2;y<=SO+13;y++){const ax=Math.abs(x);if(y>SO+10||ax>8)at(x,y,st,y>SO+10&&y%2?GOLDL:RWOOL)}for(let x=-7;x<=7;x++)at(x,SO+1,st+4,BXCO+3)}
  for(let n=st+8;n<s1-4;n+=8)for(const g of[-1,1])at(g*(wd(n)-1),fl(n)+4,n,GLOW)}
function rocOpera(p){const K=SANDSTONE,PO=9,in0=(u,w)=>{const d=w<-62?(-62-w)*.8:0;return Math.abs(u)<=60-d&&w>=-91&&w<=58};
  // 平台：外牆、頂面、北邊臨海的長窗
  for(let w=-91;w<=58;w++)for(let u=-60;u<=60;u++){if(!in0(u,w))continue;const e=!in0(u+1,w)||!in0(u-1,w)||!in0(u,w-1)||w===58;p(u,0,w,K);if(e)for(let y=1;y<PO;y++)p(u,y,w,y>=5&&y<=7&&((u+w)%5+5)%5?GLASS:y===3?CSAND:K);p(u,PO,w,(u%6===0||w%6===0)?BXCO+1:K);if(e&&w<58){p(u,PO+1,w,BXPN+1)}}
  // 南面的大階梯：寬 86 公尺，半格半格往上
  for(let w=59;w<=91;w++)for(let u=-43;u<=43;u++){const h=(91-w)*.28+.5,q=Math.round(Math.min(9,h)*2),f=q>>1;if(f>0)p(u,f,w,K);if(Math.abs(u)>=42)for(let y=1;y<=f;y++)p(u,y,w,K);if(q&1)p(u,f+1,w,BXSL+2)}
  // 大階梯底下的車道大廳（從西側和東側都走得進去）
  for(let w=40;w<=57;w++)for(let u=-59;u<=59;u++){p(u,0,w,(u+w)&1?BXCO+1:BXCO);for(let y=1;y<=6;y++)p(u,y,w,w===40?(u%7===0?BXCO+1:TERRA+3):AIR);p(u,7,w,u%4===0?BXCO+2:BXCO+1);if(u%8===0&&w===48)p(u,7,w,GLOW)}for(const s of[-60,60])p.box(s,1,43,s,5,55,AIR);for(let u=-56;u<=56;u+=14)for(const w of[44,54])p.box(u,1,w,u,6,w,BXCO+1);
  p.box(-12,1,42,12,1,42,BXWD+9);for(let u=-10;u<=10;u+=5)p(u,3,41,LITW);
  // 大廳通往平台的樓梯
  for(const s of[-1,1]){for(let i=0;i<9;i++){p.box(s*30-1,1+i,56-i,s*30+1,1+i,56-i,K);for(let y=2+i;y<=Math.max(9,4+i);y++)p.box(s*30-1,y,56-i,s*30+1,y,56-i,AIR);p.box(s*30-1,PO,56-i,s*30+1,PO,56-i,i===8?K:AIR)}for(let w=49;w<=57;w++)for(const u of[-2,2])p(s*30+u,PO+1,w,BXPN+1);for(let u=-2;u<=2;u++)p(s*30+u,PO+1,57,BXPN+1)}
  const big=[[20,46,64,40,32,13],[27,14,34,64,-18,22],[25,-14,5,50,-42,17],[18,-50,-65,35,-36,15]],sm=big.map(([a,f,t,h,b,k])=>[a*.84,f*.88,t*.88,PO+(h-PO)*.84,b*.88,PO+(k-PO)*.84]);
  rocHall(p,{u:-29,w:-14,a:-.07,sh:big,hall:{s0:-31,s1:16,st:-15,hw:16,wall:[BXWD+1,PLANKS],seat:BXWD+18,ceil:24,organ:1}});
  rocHall(p,{u:30,w:-14,a:.07,sh:sm,hall:{s0:-27,s1:14,st:-13,hw:13,wall:[BXCO+3,BXCO+12],seat:BXWD+10,ceil:17}});
  rocHall(p,{u:-45,w:46,a:-.07,sh:[[9,3,12,28,-8,14],[8,-4,-13,23,5,14]]});
  for(let u=-54;u<=54;u+=12){p(u,PO+1,-60+Math.max(0,Math.abs(u)-46),LANTERN)}for(const u of[-56,56])for(let w=-40;w<=50;w+=15)p(u,PO+1,w,LANTERN);
  for(const w of[-30,0,30,60])p.lad(-83,-6,0,w,1);for(const w of[-30,20])p.lad(82,-6,0,w,3);
  p.chest(-29,PO-3,-4,5,2);p.chest(20,1,41,5,1);
  // 西側水邊的歌劇院酒吧：陽傘和桌子
  for(let w=-50;w<=50;w+=8){p(-68,1,w,DTAB);p(-68,1,w+1,STAIR_P,3);p(-68,1,w-1,STAIR_P,2);p.box(-66,1,w,-66,3,w,FENCE);p.disc(-66,4,w,2,(w/8|0)&1?WOOL:RWOOL)}}

/* ---- 港灣大橋 ---- 高度都從海面算，再減 3 換成地面座標 */
const rocLo=w=>6+107*(1-(w/252)**2),rocUp=w=>{const s=Math.abs(w/252);return 131-68*(1.15*s*s-.15*s**6)};
/* 橋面：兩邊引橋和主橋共用同一個斷面 */
function rocDeck(p,y,w,rail){for(let u=-24;u<=24;u++)p(u,y,w,u<=-23||u>=22?BXCO+1:u<=-17?(u===-19||u===-22?IRONBLK:w%2?BXCO+12:COBBLE):Math.abs(u)===15||Math.abs(u)===16?BXCO+2:((u+30)%5===0&&(w&7)<4)?BXCO:ROAD);for(const u of[-24,24,21,-22])if(u!==-22)for(let i=1;i<=(rail&&u!==21?2:1);i++)p(u,y+i,w,BXPN+1)}
const rocCar=(p,u,y,w,k)=>{p.box(u,y,w-2,u+1,y,w+2,k);p.box(u,y+1,w-1,u+1,y+1,w+1,TGLS)},rocBus=(p,u,y,w)=>{p.box(u,y,w-6,u+2,y,w+6,BXCO+8);p.box(u,y+1,w-6,u+2,y+1,w+6,TGLS);p.box(u,y+2,w-6,u+2,y+2,w+6,BXCO)};
const rocTrain=(p,u,y,w,n)=>{for(let i=0;i<n;i++){const a=w+i*20;p.box(u-1,y,a,u+1,y,a+18,BXCO+6);p.box(u-1,y+1,a,u+1,y+2,a+18,TGLS);for(let z=a;z<=a+18;z+=6)p.box(u-1,y+1,z,u+1,y+2,z,IRONBLK);p.box(u-1,y+3,a,u+1,y+3,a+18,IRONBLK)}};
function rocBridge(p){const K=BXCO+2,D=53,pt=i=>-252+18*i;
  for(let w=-252;w<=252;w++){const a=Math.round(rocLo(w)),b=Math.round(rocUp(w));for(const s of[-1,1]){for(let u=14;u<=16;u++)p.box(s*u,a-1,w,s*u,a+1,w,K);for(let u=14;u<=17;u++)p.box(s*u,b-2,w,s*u,b,w,K);p(s*14,b+1,w,BXPN+1);p(s*17,b+1,w,BXPN+1)}}
  for(let i=0;i<=28;i++){const w=pt(i),a=Math.round(rocLo(w)),b=Math.round(rocUp(w));for(const s of[-1,1]){p.box(Math.min(s*15,s*16),Math.min(a,D),w,Math.max(s*15,s*16),b-1,w,K);if(i<28){const v=pt(i+1),o=i<14;// 斜桿：靠岸的上端接到靠中央的下端
      const e=o?[[s*15,rocUp(w)-1,w],[s*15,rocLo(v),v]]:[[s*15,rocLo(w),w],[s*15,rocUp(v)-1,v]];rocLine(p,e[0],e[1],K,1)}}
    // 兩片桁架之間的橫樑和交叉斜撐，讓出車道上方
    if(b>D+8)p.box(-14,b-1,w,14,b-1,w,K);if(a<D-6||a>D+8)p.box(-14,a,w,14,a,w,K);if(i<28){const v=pt(i+1),c=rocUp(v)-1,d=rocLo(v);rocLine(p,[-14,b-1,w],[14,c,v],K);rocLine(p,[14,b-1,w],[-14,c,v],K);if(Math.min(a,d)>D+8||Math.max(a,d)<D-6){rocLine(p,[-14,a,w],[14,d,v],K);rocLine(p,[14,a,w],[-14,d,v],K)}}
    p.box(-24,D-4,w,24,D-2,w,K)}
  for(let w=-281;w<=281;w++){rocDeck(p,D,w,1);for(const u of[-24,-20,-15,-10,-5,0,5,10,15,20,24])p(u,D-1,w,K);for(const u of[-24,-15,15,24])p(u,D-2,w,K)}for(const s of[-1,1])for(let i=0;i<=28;i++){const w=pt(i),a=Math.round(rocLo(w)),b=Math.round(rocUp(w));p.box(Math.min(s*15,s*16),Math.min(a,D),w,Math.max(s*15,s*16),b-1,w,K)}
  // 兩岸的橋塔和橋台：花崗岩，離海面 89 公尺
  const Q=BXCO+1;for(const t of[-1,1]){const W=t*270;for(let y=-3;y<=D-2;y++)for(let u=-24;u<=24;u++)for(const w of[W-11,W+11])p(u,y,w,y%8===0?CALCITE:Q);p.box(-24,D-1,W-11,24,D-1,W+11,Q);
    for(const s of[-1,1]){const U=s*32;for(let y=-3;y<=86;y++){const a=y<D-6?7:y<74?6:y<80?5:6,b=y<D-6?11:y<74?10:y<80?9:10;for(let u=-a;u<=a;u++)for(let w=-b;w<=b;w++){const e=Math.abs(u)===a||Math.abs(w)===b;if(e||y===86||y===D||y===-3){const slot=Math.abs(w)<=b-4&&Math.abs(u)===a&&y>62&&y<74&&w%3===0||Math.abs(u)<=2&&Math.abs(w)===b&&y>58&&y<72&&u%2===0;p(U+u,y,W+w,slot?AIR:y%8===0?CALCITE:Q)}else if(y>D&&y<86)p(U+u,y,W+w,AIR)}}for(let u=-6;u<=6;u++)for(let w=-10;w<=10;w++)if(Math.abs(u)===6||Math.abs(w)===10)p(U+u,87,W+w,(u+w)&1?Q:BXPN+1);
      for(let u=-7;u<=7;u++)for(let w=-11;w<=11;w++)if(Math.abs(u)===7||Math.abs(w)===11)p(U+u,D-6,W+w,CALCITE)}}
  // 東南橋塔瞭望台：地面進門、升降光柱，中途可以到橋面、上拱的走道、展覽室和塔頂
  {const U=32,W=270;p.box(U-6,0,W-10,U+6,0,W+10,BXCO);p.box(U+7,1,W-1,U+7,3,W+1,AIR);for(let y=1;y<=8;y++)p(U+5,y,W-6,y===4?LITW:AIR);for(const y of[63,73])p.box(U-5,y,W-9,U+5,y,W+9,BXWD+9);p.box(U,1,W,U,87,W,GLIFT);
    p.box(U-7,D+1,W-1,U-6,D+3,W+1,AIR);p.box(U-8,D,W-1,U-6,D,W+1,Q);p(24,D+1,W,AIR);p(24,D+2,W,AIR);p.box(24,D+1,W-1,24,D+2,W+1,AIR);
    for(let w=W-14;w<=W-7;w++)for(let u=24;u<=27;u++){p(u,63,w,K);p(u,64,w,AIR);p(u,65,w,AIR)}p.box(26,64,W-10,27,66,W-7,AIR);p.box(17,63,253,27,63,257,K);p.box(17,64,253,27,66,257,AIR);p.box(18,64,257,23,64,257,BXPN+1);p.box(18,64,253,27,64,253,BXPN+1);p.box(28,64,253,28,64,258,BXPN+1);p.box(14,63,252,17,63,256,K);p.box(15,64,250,17,66,256,AIR);p(14,64,256,BXPN+1);p.box(14,64,252,14,64,256,BXPN+1);
    for(const w of[-6,6])for(const u of[-4,4]){p(U+u,64,W+w,GLOW);p(U+u,74,W+w,GLOW)}for(let w=-6;w<=6;w+=3){p(U+4,74,W+w,BOOKSH);p(U+4,75,W+w,BOOKSH)}for(const[u,w]of[[3,3],[-3,-3]])p(U+u,D+1,W+w,GLOW);p.chest(U-3,74,W+7,4,1);p.chest(U+3,87,W+7,4,1)}
  // 拱頂：橫走道、兩支旗杆
  {const b=131;p.box(-14,b,-1,14,b,1,K);p.box(-14,b+1,-1,-14,b+1,1,AIR);p.box(14,b+1,-1,14,b+1,1,AIR);for(let u=-13;u<=13;u++)for(const w of[-2,2])p(u,b+1,w,BXPN+1);for(let u=-13;u<=13;u++)for(const w of[-2,2])p(u,b,w,K);for(const[u,f]of[[-9,0],[9,1]]){p.box(u,b+1,0,u,b+11,0,BXPN+1);for(let i=1;i<=6;i++)for(let y=0;y<4;y++)p(u+i,b+8+y,0,f?(Math.hypot(i-3.5,y-1.5)<1.2?BXCO+6:y>1?BXCO+3:BXCO+4):(i<4&&y>1?(i===2?BXCO+4:BXCO):(i*7+y*3)%5===0?BXCO:BXCO+9))}p(0,b+1,0,NEOB);p.chest(-4,b+1,1,4,2)}
  // 車、公車、電車
  for(let i=0;i<18;i++){const w=-250+i*28+(hash(i,1,1)*9|0),L=[-13,-8,-3,2,7,12][hash(i,2,1)*6|0];hash(i,3,1)<.2?rocBus(p,L,D+1,w):rocCar(p,L,D+1,w,[BXCO,BXCO+4,BXCO+9,BXCO+3,BXCO+6][hash(i,4,1)*5|0])}rocTrain(p,-20,D+1,-120,8)}

/* ---- 房子 ---- 一棟有窗的樓：f 是門開在哪一面（0 東 1 西 2 南 3 北） */
function rocHouse(p,a,c,b,d,fl,o){const{k,win=GLASS,tr=BXCO,f=0,roof=0,shop,fh=4,y0=0,rk=BXCO+2,ver}=o,H=fl*fh;
  for(let y=0;y<=H;y++)for(let w=c;w<=d;w++)for(let u=a;u<=b;u++){const eu=u===a||u===b,ew=w===c||w===d,e=eu||ew,r=y%fh;if(!e){if(y===0||y===H)p(u,y0+y,w,y===H?rk:BXWD+9);else if(r===0)p(u,y0+y,w,BXWD+1);else p(u,y0+y,w,AIR);continue}const q=eu&&ew?0:eu?w-c:u-a,L=eu?d-c:b-a,wn=q>0&&q<L&&q%3!==0&&r>=2&&r<=3;p(u,y0+y,w,y===H||r===0&&y?tr:wn?(q%3===1&&fh>3||1?win:k):k)}
  const mu=(a+b)>>1,mw=(c+d)>>1,D=f<2?[[f?a:b,mw],[f?a:b,mw+1]]:[[mu,f===3?c:d],[mu+1,f===3?c:d]];for(const[u,w]of D)p.box(u,y0+1,w,u,y0+3,w,AIR);
  if(roof)for(let i=0,A=roof===1?b-a:d-c;i<=A/2+1;i++){if(roof===1){for(const u of[a-1+i,b+1-i]){p.box(u,y0+H+i,c-1,u,y0+H+i,d+1,rk);}for(const w of[c,d])if(a+i<=b-i)p.box(a+i,y0+H+i,w,b-i,y0+H+i,w,k)}else{for(const w of[c-1+i,d+1-i])p.box(a-1,y0+H+i,w,b+1,y0+H+i,w,rk);for(const u of[a,b])if(c+i<=d-i)p.box(u,y0+H+i,c+i,u,y0+H+i,d-i,k)}}
  else for(let w=c;w<=d;w++)for(let u=a;u<=b;u++)if(u===a||u===b||w===c||w===d)p(u,y0+H+1,w,tr);
  p(mu,y0+3,mw,LANTERN);for(let y=1;y<4;y++);if(shop){p.box(a+2,y0+1,c+1,b-2,y0+1,c+1,BARREL);p(a+1,y0+1,d-1,DTAB);p(b-1,y0+1,d-1,BOOKSH)}
  if(ver){const s=f?-1:1,u0=f?a:b;for(let i=1;i<=3;i++)for(let w=c;w<=d;w++){p(u0+s*i,y0+fh,w,i===3&&w%4===0?tr:BXWD+1);if(i===3){p(u0+s*3,y0+fh+1,w,BXPN+1);if((w-c)%5===0)p.box(u0+s*3,y0+1,w,u0+s*3,y0+fh*2-1,w,BXPN+1)}p(u0+s*i,y0+fh*2,w,rk)}}}
/* 高樓：玻璃帷幕空心殼 */
function rocTower(p,u,w,a,b,H,k,g,st=4){for(let y=0;y<=H;y++)for(let i=-a;i<=a;i++)for(let j=-b;j<=b;j++){const eu=Math.abs(i)===a,ew=Math.abs(j)===b;if(y===H||y===0){p(u+i,y,w+j,y?BXCO+2:BXCO+1);continue}if(!eu&&!ew)continue;p(u+i,y,w+j,eu&&ew||y%4===0||(eu?j+b:i+a)%st===0?k:hash(u+i>>1,y>>2,w+j>>1)<.12?LITW:g)}p.box(u-3,H+1,w-3,u+3,H+5,w+3,BXCO+2)}

/* ---- 引橋 ---- 從橋塔到高地，t 是方向，y 從 53 慢慢降；每 48 公尺一對橋墩 */
function rocViaduct(p,U,w0,n,t,y1,gr){for(let i=0;i<=n;i++){const w=w0+t*i,y=Math.round(53+(y1-53)*i/n);p.box(U-24,y-3,w,U-24,y-1,w,BXCO+2);p.box(U+24,y-3,w,U+24,y-1,w,BXCO+2);for(const u of[-16,-8,0,8,16])p.box(U+u,y-2,w,U+u,y-1,w,BXCO+2);const q=(u,Y,z,k)=>p(U+u,Y,z,k);rocDeck(q,y,w,1);for(let u=-24;u<=24;u++)if(u%6===0&&i%6===0)p.box(U+u-(u===24?0:0),y-3,w,U+u,y-3,w,BXCO+2);
    if(i%48===24||i%48===26){const g=gr(w);for(const s of[-1,1])for(let u=11;u<=21;u++)for(let Y=g;Y<y-3;Y++)p(U+s*u,Y,w,Y%8===0?CALCITE:BXCO+1)}else if(i%48===25){const g=gr(w);for(const s of[-1,1])for(const u of[11,21])p.box(U+s*u,g,w,U+s*u,y-4,w,BXCO+1);p.box(U-22,y-5,w-1,U+22,y-4,w+1,BXCO+1)}}}

/* ---- 岩石區 ---- 中心 (-170,190)；喬治街在 du=30 */
function rocRocks(p){const G=30,gy=(du,dw)=>Math.max(0,rocLand(du-170,dw+190));
  const S=[SANDSTONE,BRICK,SANDSTONE,BXCO+1,BRICK,TERRA+1],R=[BXCO+2,BXCO+4,BXCO+12,COPG];
  let w=-92;for(let i=0;w<134;i++){const L=9+(hash(i,2,7)*8|0),e=Math.min(w+L,140),fl=2+(hash(i,3,7)*2.4|0);if(!(w>-20&&w<-6))rocHouse(p,G-24,w,G-8,e-1,fl,{k:S[hash(i,4,7)*6|0],f:0,roof:hash(i,5,7)<.6?2:0,rk:R[hash(i,6,7)*4|0],shop:1,ver:hash(i,7,7)<.45&&fl>1});w=e+(i%4===3?3:0)}
  // 街道另一邊（靠碼頭）：坎貝爾倉庫，十一個連在一起的山牆
  for(let i=0;i<11;i++){const a=-60+i*8;rocHouse(p,G+16,a,G+34,a+8,3,{k:i&1?BRICK:SANDSTONE,f:1,roof:2,rk:BXCO+2,shop:i%3===0})}
  // 卡德曼小屋（1816 年，雪梨最老的房子之一）
  rocHouse(p,G+18,42,G+26,56,2,{k:SANDSTONE,f:1,roof:1,rk:BXWD+9,fh:3});for(let i=0;i<4;i++){const a=66+i*17;rocHouse(p,G+14,a,G+30,a+13,3+(i&1),{k:S[i+1],f:1,roof:i&1?2:0,rk:R[i],shop:1,ver:0})}
  for(let z=-88;z<=136;z+=16)for(const u of[G-7,G+7])rocLamp(p,u,1,z);for(let z=-80;z<=130;z+=16){const u=G+7;if(!(Math.abs(z-2)<4)){p.box(u,1,z,u,4,z,LOG);gtBall(p,u,6,z,2,LEAVES)}}for(let z=-90;z<140;z+=6)p.box(G,0,z,G,0,z+2,BXCO);for(const[z,k]of[[-70,BXCO+4],[-30,BXCO],[24,BXCO+9],[70,BXCO+6],[112,BXCO+3]])rocCar(p,G+3,1,z,k);
  // 阿蓋爾石階：穿過砂岩壁爬到坎伯蘭街
  for(let i=0;i<=56;i++){const u=-20-i,h=gy(u,-13);p.box(u,h,-15,u,h,-10,SBRICK);for(const z of[-16,-9]){p.box(u,h,z,u,h+1,z,SANDSTONE)}}
  // 坎伯蘭街的連棟屋
  for(let i=0;i<8;i++){const a=2+i*14,h=22;if(a>125)break;rocHouse(p,-79,a,-67,a+12,2,{k:S[(i*5+2)%6],f:1,roof:2,rk:R[i%4],y0:h,shop:i%2,ver:1})}
  rocViaduct(p,-160,-139,300,1,45,z=>gy(-160,z));
  // 橋的階梯：從坎伯蘭街走上橋東側的人行道
  {const W=66,y1=Math.round(53-8*(W+139)/300),g=22;for(let y=g;y<=y1;y++)for(let u=-135;u<=-127;u++)for(let z=W-6;z<=W+6;z++)if(u===-127||z===W-6||z===W+6)p(u,y,z,y%6===0?CALCITE:BRICK);p.box(-134,g,W-5,-128,g,W+5,SBRICK);p.box(-127,g+1,W-1,-127,g+3,W+1,AIR);let y=g,z=W-4,d=1,s=0;while(y<y1){const u=s?-133:-130;y++;p.box(u-1,y,z,u,y,z,SBRICK);z+=d;if(z>W+4||z<W-4){z-=d;for(let q=0;q<2;q++){}p.box(-134,y,z,-129,y,z,SBRICK);p.box(-134,y,z+d,-129,y,z+d,SBRICK);d=-d;s=1-s}}p.box(-135,y1,W-5,-128,y1,W-5,SBRICK);
    p.box(-136,y1+1,W-6,-134,y1+3,W+5,AIR);p.box(-135,y1,W-5,-134,y1,W+5,SBRICK);p(-131,g+3,W+5,LANTERN)}
  for(const z of[-60,-20,20,60,100])p.lad(75,-6,0,z,3);
  p.chest(G+22,1,50,3,1);p.chest(G-20,1,-85,1,1);
  rocBus(p,-153,Math.round(53-8*.5)+1,10)}

/* ---- 環形碼頭 ---- 中心 (0,330)：五座渡輪碼頭、兩層高架（火車站和卡希爾快速道路）、海關大樓、AMP 大樓 */
function rocFerry(p,U,W,L,B,nm){// L 長、B 寬；船頭船尾都尖（曼利渡輪兩頭都能開）
  const gr=BXCO+7,cr=BXWD+1,wd=w=>{const q=Math.abs(w)/(L/2);return Math.round(B/2*Math.sqrt(Math.max(0,1-Math.pow(q,4))))};
  for(let w=-L/2;w<=L/2;w++){const b=wd(w);for(let u=-b;u<=b;u++){const e=Math.abs(u)===b||wd(w+1)<Math.abs(u)||wd(w-1)<Math.abs(u);for(let y=-5;y<=-2;y++)p(U+u,y,W+w,e||y===-5?(y===-4?BXCO+6:gr):AIR);p(U+u,-1,W+w,BXWD+9);if(e){p(U+u,0,W+w,gr);}const in1=Math.abs(w)<L/2-5,q=Math.abs(u)===b-1&&in1;if(in1&&Math.abs(u)<=b-1){const nd=Math.abs(w)>L/2-7;for(let y=0;y<=2;y++)p(U+u,y,W+w,q||nd&&Math.abs(u)>2?(y===1&&w%4?GLASS:cr):AIR);p(U+u,3,W+w,BXWD+1);if(q){p(U+u,4,W+w,BXPN+1)}if(Math.abs(w)<L/2-10&&Math.abs(u)<=b-2){const c=Math.abs(u)===b-2||Math.abs(w)>L/2-12;for(let y=4;y<=6;y++)p(U+u,y,W+w,c&&!(Math.abs(u)<2&&y<6)?(y===5&&w%4?GLASS:cr):AIR);p(U+u,7,W+w,gr)}if(w%3===0&&Math.abs(u)<b-2&&Math.abs(u)>1&&Math.abs(w)<L/2-12){p(U+u,0,W+w,STAIR_P,3)}}}}
  for(const s of L>40?[-1,1]:[1]){p.box(U-2,8,W+s*(L/2-14)-1,U+2,9,W+s*(L/2-14)+1,cr);p.box(U-2,9,W+s*(L/2-14)-1,U+2,9,W+s*(L/2-14)+1,GLASS);p.box(U-3,10,W+s*(L/2-14)-2,U+3,10,W+s*(L/2-14)+2,gr)}
  p.box(U-1,8,W-1,U+1,12,W+1,gr);p.box(U-1,11,W-1,U+1,11,W+1,cr);p.lad(U+3,0,3,W+5,1);p(U+4,0,W+5,cr);p.box(U+4,0,W+5,U+4,3,W+5,cr);for(const w of[-L/4,0,L/4])p(U,2,W+Math.round(w),LANTERN);const g=wd(0);p.box(U-g,0,W-1,U-g+1,2,W+1,AIR);p.box(U+g-1,0,W-1,U+g,2,W+1,AIR)}
function rocQuay(p){const X=[-72,-36,0,36,72];X.forEach((U,i)=>{// 碼頭棧橋
    p.box(U-6,-1,-62,U+6,0,0,BXCO+2);p.box(U-6,0,-62,U+6,0,0,BXWD+9);for(let w=-60;w<=0;w+=12)for(const s of[-6,6])p.box(U+s,-9,w,U+s,-2,w,LOG);for(let w=-58;w<=-4;w++){for(const s of[-4,4]){if(w%6===0)p.box(U+s,1,w,U+s,5,w,BXCO+1);else if(w<-10)p(U+s,1,w,w%6===-3?AIR:BXPN+1)}for(let u=-6;u<=6;u++)p(U+u,6,w,Math.abs(u)<2?GLASS:BXCO);if(w%12===0)p(U,5,w,GLOW)}p.box(U-3,3,-3,U+3,4,-3,BXCO+9);for(let k=0;k<=i+1;k++)p(U-2+k,4,-2,BXCO+6);for(let w=-50;w<-10;w+=8)p.box(U,1,w,U,1,w+3,STAIR_P)});
  rocFerry(p,54,-46,70,13);rocFerry(p,-54,-38,26,11);rocFerry(p,18,-38,26,11);
  p.box(61,-1,-46,65,-1,-45,BXWD+1);for(const[a,b]of[[-49,-43],[23,29],[-65,-59],[7,13]])p.box(a,-1,-39,b,-1,-38,BXWD+1);
  // 車站：一樓大廳、二樓月台、頂樓快速道路
  for(let w=8;w<=30;w++)for(let u=-92;u<=92;u++){p(u,7,w,BXCO+1);const pl=w<13||w>25;p(u,8,w,pl?BXCO+2:COBBLE);if(w===15||w===17||w===21||w===23)p(u,8,w,IRONBLK);p(u,15,w,BXCO+2);p(u,16,w,w===8||w===30?BXCO+1:w===19?(u&7)<4?BXCO:ROAD:ROAD);if(w===8||w===30){p(u,17,w,BXPN+1);p(u,9,w,BXPN+1);p(u,14,w,BXCO+1);if(Math.abs(u)<60)p(u,13,w,GLASS)}if(u%12===0&&(w===10||w===28)){p.box(u,1,w,u,6,w,BXCO+1);p.box(u,9,w,u,14,w,BXCO+1)}if(u%12===6&&(w===10||w===28)){p(u,14,w,GLOW);p(u,6,w,GLOW)}}
  for(const s of[-1,1]){p.box(s*30-14,1,12,s*30+14,6,26,TERRA+1);p.box(s*30-13,1,13,s*30+13,6,25,AIR);p.box(s*30-13,0,13,s*30+13,0,25,BXCO);for(const w of[12,26]){p.box(s*30-12,2,w,s*30+12,4,w,GLASS);p.box(s*30-2,1,w,s*30+2,3,w,AIR)}for(let i=0;i<8;i++){p.box(s*48-1+0,1+i,27-i,s*48+1,1+i,27-i,SBRICK);for(let y=2+i;y<=Math.max(8,4+i);y++)p.box(s*48-1,y,27-i,s*48+1,y,27-i,AIR)}p.box(s*48-1,8,19,s*48+1,8,20,SBRICK);p(s*30,5,18,LANTERN);p.box(s*30-8,1,22,s*30+8,1,22,BXWD+9)}
  rocTrain(p,16,9,16,0);for(let i=0;i<4;i++){const a=-40+i*20;p.box(a,9,15,a+18,9,17,BXCO+6);p.box(a,10,15,a+18,11,17,TGLS);p.box(a,12,15,a+18,12,17,IRONBLK)}for(let i=0;i<9;i++)rocCar(p,-80+i*18,17,12+(i&1)*10,[BXCO,BXCO+4,BXCO+9][i%3]);
  // 海關大樓：砂岩、六層、柱廊，前面有時鐘
  rocHouse(p,-27,60,27,92,6,{k:SANDSTONE,f:3,fh:5,tr:CSAND,shop:1});for(let u=-24;u<=24;u+=6)p.box(u,1,58,u,14,58,BXCO+1);p.box(-26,15,57,26,15,59,CSAND);p.disc(0,28,59,0,BXCO);for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)if(a*a+b*b<6)p(a,27+b,59,a===0&&b>=0||b===0&&a>=0?BXCO+3:BXCO);p.box(-1,1,59,2,4,60,AIR);
  rocTower(p,70,82,17,24,117,BXCO+2,TGLS);// AMP 大樓：1962 年蓋好時是全澳洲最高
  for(const[u,w,a,b,h,k]of[[-72,82,17,19,96,BXCO+12],[-62,164,16,20,128,BXCO],[-22,172,14,17,104,BXCO+2],[30,168,16,18,138,BXCO+1],[76,166,17,18,118,BXCO+3]])rocTower(p,u,w,a,b,h,k,h%8?TGLS:SGLASS+2,h%3+3);
  for(let u=-88;u<=88;u+=16){rocLamp(p,u,1,4);if(Math.abs(u)>8){const U=u+8;p.box(U,1,50,U,8,50,BXWD+24);for(let i=0;i<8;i++){const q=i*.785;for(let j=1;j<=3;j++)p(U+Math.round(Math.cos(q)*j),9-(j>2?1:0),50+Math.round(Math.sin(q)*j),LEAVES)}}}
  for(const u of[-88,-18,18,88])p.lad(u,-6,0,-1,2);
  p.chest(-30,1,24,4,1);p.chest(54,0,-20,4,1)}

/* ---- 米爾遜角和月神公園 ---- 中心 (-330,-600)：北邊引橋、笑臉大門、摩天輪 */
function rocLuna(p){rocViaduct(p,0,88,287,-1,30,z=>Math.max(0,rocLand(-330,z-600)));
  // 笑臉大門：臉寬約 9 公尺，兩側高塔
  const U=-62,W=92;for(let u=-8;u<=8;u++)for(let y=0;y<=14;y++){const r=Math.hypot(u,(y-6)*1.05);if(r>8.2)continue;let k=BXCO+6;const A=Math.abs(u),lip=A<3?4:A<5?5:A<7?6:7;if(A<=5&&y<=lip-1)k=y===lip-1?BXCO:AIR;else if(y===lip&&A<=7||A===6&&y<lip&&y>2)k=BXCO+4;else if(y>=8&&y<=10&&Math.abs(Math.abs(u)-3)<=1)k=Math.abs(u)===3&&y===9?BXCO+3:y===10?BXCO+9:BXCO;else if(u===0&&y>=6&&y<=8)k=BXCO+4;else if((A===5||A===6)&&y===7)k=BXCO+11;p(U+u,y,W,k);if(k!==AIR)p(U+u,y,W-1,BXCO+6)}for(let i=-8;i<=8;i++){const h=Math.round(Math.sqrt(Math.max(0,72-i*i)));for(let j=1;j<=3;j++)if((i+j)%2)p(U+i,6+h+j,W,NEOB+2)}
  for(const s of[-1,1]){for(let y=0;y<=24;y++)p.box(U+s*12-2,y,W-2,U+s*12+2,y,W+2,y%5===4?NEOB+(y%3):y>18?BXCO+9:BXCO+6);for(let i=0;i<6;i++)p.box(U+s*12-2+(i>>1),25+i,W-2+(i>>1),U+s*12+2-(i>>1),25+i,W+2-(i>>1),i&1?BXCO+4:BXCO+6)}
  // 摩天輪：直徑 34 公尺
  {const u0=-82,w0=40,r=17,Y=20;for(let a=0;a<220;a++){const q=a/220*6.2832;for(const s of[-1,1])p(u0+Math.cos(q)*r,Y+Math.sin(q)*r,w0+s*2,a%5?BXCO:NEOB+(a%4))}for(let i=0;i<12;i++){const q=i/12*6.2832;for(const s of[-1,1])rocLine(p,[u0,Y,w0+s*2],[u0+Math.cos(q)*r,Y+Math.sin(q)*r,w0+s*2],BXPN+1);const x=Math.round(u0+Math.cos(q)*r),y=Math.round(Y+Math.sin(q)*r);p.box(x-1,y-3,w0-1,x+1,y-3,w0+1,BXCO+[4,6,9,7][i&3]);p.box(x-1,y-1,w0-1,x+1,y-1,w0+1,BXCO+[4,6,9,7][i&3])}for(const s of[-3,3])for(const d of[-9,9])rocLine(p,[u0,Y,w0+s],[u0+d,0,w0+s],BXCO,1)}
  // 旋轉木馬亭、遊樂屋和攤位
  rocHouse(p,-56,20,-36,60,3,{k:BXCO+8,f:1,roof:1,rk:BXCO+4,tr:BXCO+6,shop:1});p.disc(-66,0,66,8,BXCO+11);for(let i=0;i<8;i++){const q=i*.785;p.box(Math.round(-66+Math.cos(q)*7),1,Math.round(66+Math.sin(q)*7),Math.round(-66+Math.cos(q)*7),5,Math.round(66+Math.sin(q)*7),BXCO)}for(let i=0;i<=5;i++)p.disc(-66,6+i,66,8-i*1.5,(a,c)=>(Math.atan2(c,a)*4/Math.PI+8|0)&1?BXCO+4:BXCO);p(-62,1,66,PKW+1);p(-70,1,66,PKW+1);
  for(let i=0;i<9;i++){const u=40+(i%3)*24,w=20+(i/3|0)*-34;rocHouse(p,u,w,u+15,w+14,2+(hash(i,1,4)*5|0),{k:[BRICK,TERRA+1,BXCO,SANDSTONE][i&3],f:2,roof:i%2,rk:BXCO+[4,2,12][i%3],y0:Math.max(0,rocLand(-330+u+7,-600+w+7))})}
  for(let u=-52;u<=100;u+=14)rocLamp(p,u,1,108);p.chest(-46,1,50,4,1)}
const ROCB={opera1:rocOpera,hbridge:rocBridge,rocks:rocRocks,cquay:rocQuay,luna:rocLuna};
const rocLoot=()=>[[GINGOT,2,6,.5],[EMERALD,3,8,.6],[BREAD,2,4,.5],[PEARL,1,2,.3],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]];
const rocT1=thmAdd({k:'sydney1',real:1,H:160,n:'真實比例・雪梨',sn:'雪梨渡輪票',d:'1 格就是 1 公尺，歌劇院和港灣大橋都是原尺寸',in:'海風吹過來，前面就是環形碼頭',R:820,G:ROCG,sp:[104,150,0,.1],fr:[116,152],fb:BXCO+9,pad:5,col:rocCol,trees:rocTrees,
 marks:[{k:'opera1',n:'雪梨歌劇院',h:'環形碼頭東岸的盡頭，南面有大階梯',u:190,w:12,r:96,br:112,lod:2,a:[0,100]},{k:'hbridge',n:'雪梨港灣大橋',h:'東南橋塔的光柱通到橋面和拱頂的走道',u:-330,w:-230,r:285,br:288,nf:1,s:130,a:[44,270]},{k:'rocks',n:'岩石區',h:'環形碼頭西岸的老街',u:-170,w:190,r:100,br:252,nf:1,s:80,a:[30,20]},{k:'cquay',n:'環形碼頭',h:'海灣最裡面，渡輪從這裡出發',u:0,w:330,r:100,br:210,nf:1,a:[0,40]},{k:'luna',n:'月神公園',h:'大橋北端的西邊，有一張大笑臉',u:-330,w:-600,r:120,br:216,nf:1,a:[-62,104]}],
 zone(u,w){return w<-470?'北雪梨':rocLand(u,w)<0?'雪梨港':u>108&&w>110&&w<360?'皇家植物園':u<-190?'天文台山':'雪梨市區'},loot:rocLoot,spawn:()=>rocSpawn(rocT1,'ibisw',(u,w)=>rocLand(u,w)),
 onStamp(n,N){if(n===N)achieve('rocsyd')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#7cc0ee',0,0,120,72);R('#c4e4f6',0,30,120,16);R('#2f6f9c',0,46,120,26);g.strokeStyle='#5c646c';g.lineWidth=3;g.beginPath();g.arc(38,62,42,3.6,5.82);g.stroke();g.lineWidth=2;g.beginPath();g.arc(38,68,41,3.75,5.67);g.stroke();R('#5c646c',0,41,76,2);for(let x=8;x<70;x+=6)R('#7c848c',x,26,1,15);R('#c8bca4',0,30,5,18);R('#c8bca4',72,30,5,18);R('#c0a078',68,54,50,6);g.fillStyle='#fbfaf4';for(const[x,h,s]of[[76,14,9],[84,24,12],[95,18,11],[105,12,8]]){g.beginPath();g.moveTo(x,54);g.quadraticCurveTo(x-1,54-h*.7,x+s*.7,54-h);g.quadraticCurveTo(x+s*1.3,54-h*.4,x+s*1.4,54);g.fill()}}});
for(const m of rocT1.marks)m.build=ROCB[m.k];
ACHV.push(['rocsyd','雪梨港一日遊','到過真實比例雪梨的每個地標']);

/* ==== 第二個世界：南太平洋 ==== 復活節島（拉帕努伊）和紐西蘭，中間用棧橋連起來。
   東加里基：15 尊石像 5～9 公尺，中央石台 100 公尺、連兩翼 220 公尺；拉諾拉拉庫：火山口照 1:1 做成真的地形（長約 500 公尺），
   採石場的「巨人」石像長 21 公尺；毛利會堂 25×10 公尺；戰舟長 35 公尺；矮丘小屋是紐西蘭電影村風格的原創設計 */
const ROCV=[-400,-400],ROCN=[540,-500];
function rocVol(u,w){const a=(u-ROCV[0])/250,b=(w-ROCV[1])/205,d=Math.hypot(a,b);if(d>1.75)return[0,d];const c=(a*.5+b*.86)/(d||1),n=Math.sin(Math.atan2(b,a)*7)*3,rim=46+46*Math.pow(Math.max(0,c),2)+n;
  if(d>1){const steep=Math.max(0,c),q=(d-1)/.75;return[rim*((1-steep)*(1-rocS(0,1,q))+steep*(q<.13?1-q*3.6:.532*Math.pow(1-(q-.13)/.87,1.5))),d]}return[26+(rim-26)*Math.pow(Math.max(0,(d-.5)/.5),1.7),d]}
/* 回傳 [高度（-1 是海）, 種類]：0 草原 1 火山 2 火山湖 3 波伊克半島 4 紐西蘭 5 棧橋 */
function rocIsle(u,w){const n=Math.sin(u/41)*5+Math.sin(w/37)*5+Math.sin((u+w)/17)*2,dn=Math.hypot(u-ROCN[0],w-ROCN[1]);
  if(dn<232+n){const r=Math.max(0,1-dn/232),t=Math.hypot(u-440,w+560),f=rocS(100,130,t)*rocS(62,95,Math.hypot(u-640,w+430)),hill=6+10*(Math.sin(u/29)*Math.cos(w/33)*.5+.5),v=t<130?rocS(-548,-650,w)*17:0;return[Math.round((hill*f*rocS(0,.18,r)+v*(1-f))),4]}
  const sea=w>-503&&w<-497&&u>170&&u<330?[0,5]:[-1,0];if(dn<296+n)return sea;
  const poi=Math.hypot(u-300,w+90),land=Math.hypot((u+260)/560,(w+330)/470)<1+n/180||poi<215;if(!land||w>34+n*.7-(u<-120?rocS(-120,-300,u)*60:0))return sea;
  const pl=8*rocS(-60,-260,w)*(1-rocS(130,205,u)*rocS(30,8,Math.abs(w+500))),[v,d]=rocVol(u,w),pk=72*(1-rocS(50,205,poi));if(d<.52)return[26,2];const h=Math.max(pl,v,pk);return[Math.round(h),d<1.75&&v>pl?1:pk>pl+1?3:0]}
function rocCol2(u,w,set){const[h,t]=rocIsle(u,w);set(0,BEDROCK);if(h<0||t===5){for(let y=1;y<ROCG-9;y++)set(y,STONE);set(ROCG-9,SAND);for(let y=ROCG-8;y<=ROCG-4;y++)set(y,WATER);if(t===5){const e=w===-502||w===-498;if(w%1===0&&Math.abs(w+500)<3){set(ROCG,PLANKS);if(e){if(u%8===0)for(let y=ROCG-8;y<ROCG;y++)set(y,LOG);set(ROCG+1,FENCE)}}}return}
  const Y=ROCG+h;for(let y=1;y<Y-3;y++)set(y,STONE);if(t===2){for(let y=Math.max(1,Y-3);y<Y;y++)set(y,DIRT);const a=Math.hypot((u-ROCV[0])/250,(w-ROCV[1])/205);if(a<.4){set(Y,WATER);set(Y-1,WATER);set(Y-2,DIRT)}else{set(Y,hash(u,2,w)<.5?MOSS:GRASS);if(hash(u,4,w)<.5)set(Y+1,a<.47?CANE:TALLGRASS)}return}
  const q=Math.max(Math.abs(rocIsle(u+2,w)[0]-h),Math.abs(rocIsle(u,w+2)[0]-h),Math.abs(rocIsle(u-2,w)[0]-h),Math.abs(rocIsle(u,w-2)[0]-h)),rock=t===1?q>=4:q>=5,bk=t===1?(hash(u,h>>2,w)<.4?DSTONE:SANDSTONE):t===4?STONE:hash(u,h>>1,w)<.4?BASALT:COBBLE;for(let y=Math.max(1,Y-3);y<Y;y++)set(y,rock||h<=1?bk:DIRT);if(rock)for(let y=ROCG;y<Y-3;y++)set(y,bk);
  if(rock){set(Y,bk);return}if(t===4){set(Y,rocLane(u,w)?SANDSTONE:GRASS);const g=hash(u,3,w);if(!rocLane(u,w)&&g<.1)set(Y+1,g<.012?WFL+3:g<.02?FLOWER_Y:TALLGRASS);return}
  const path=Math.abs(u-Math.sin(w/40)*6+rocS(-60,-120,w)*(w+60)*-1.9)<2&&w<-40&&w>-125;set(Y,path?TERRA+3:Math.sin(u/13+w/31)+Math.sin(w/11-u/23)+hash(u,6,w)*1.6<.7?DGRS:GRASS);if(!path&&hash(u,3,w)<.13)set(Y+1,TALLGRASS)}
const rocLane=(u,w)=>Math.abs(w+500)<2.2&&u<470||Math.abs(u-440-Math.sin(w/16)*5)<1.8&&w<-498&&w>-640||[-528,-560,-596].some((z,i)=>Math.abs(w-z+Math.sin(u/14+i)*2)<1.3&&Math.abs(u-440)<72-i*8)||Math.abs(w+500-(u-466)*.42)<2.2&&u>=466&&u<612;
function rocTrees2(u,w,put){const[h,t]=rocIsle(u,w);if(h<0||t===5||t===2)return;const c=t===4?16:46,i=Math.floor(u/c),j=Math.floor(w/c),x=i*c+3+Math.floor(hash(i,5,j)*(c-6)),z=j*c+3+Math.floor(hash(i,8,j)*(c-6));if(u!==x||w!==z||hash(i,3,j)<.3)return;if(thmNear(rocT2,u,w,2)||t===1||t===4&&(Math.hypot(u-440,w+560)<96||rocLane(u,w)))return;
  if(t===4&&hash(i,7,j)<.45){// 銀蕨：高高的樹幹、傘一樣的葉子
    const H=5+(hash(i,9,j)*4|0);for(let y=1;y<=H;y++)put(u,ROCG+h+y,w,BXWD+24,1);for(let k=0;k<8;k++)for(let q=1;q<=4;q++)put(u+Math.round(Math.cos(k*.785)*q),ROCG+h+H+(q<3?1:q<4?0:-1),w+Math.round(Math.sin(k*.785)*q),LEAVES);return}rocTree(put,u,w,ROCG+h,4,3)}
/* 石像：高 h 公尺，臉朝 f（-1 北、1 南），b 是埋在土裡幾公尺；側看有眉骨、鼻子和下巴 */
function rocMoai(p,U,Y,W,h,f,b=0,pk=0){const k=(u,y,w)=>{const q=hash(U+u,y,W+w);return q<.09?DSTONE:STONE},hd=Math.max(3,Math.round(h*.46)),bd=h-hd,P=(u,y,w,q)=>{if(y>=b)p(U+u,Y+y-b,W+f*w,q||k(u,y,w))};
  // 身體：一塊長方石，肚子微凸，兩側是貼著身體的手臂（用矮牆表現，比整格窄）
  for(let y=0;y<bd;y++)for(let u=-1;u<=1;u++)for(let w=-1;w<=0;w++)P(u,y,w);if(bd>=4){for(let u=-1;u<=1;u++)P(u,1,1,BXSL)}for(const s of[-2,2])for(let y=1;y<bd;y++)P(s,y,0,BXWA+1);
  // 頭：後腦平，額頭和鼻子往前突，眼窩內凹，下巴厚
  for(let y=0;y<hd;y++)for(let u=-1;u<=1;u++){P(u,bd+y,0);if(!(y===hd-2&&u))P(u,bd+y,1)}for(let y=0;y<hd-1;y++)for(let u=-1;u<=1;u++)P(u,bd+y,-1);
  for(const s of[-1,1])P(s,bd+hd-2,0,BXCO+2);for(let y=0;y<=hd-2;y++)P(0,bd+y,2,BXWA+1);for(const s of[-2,2])for(let y=1;y<hd-1;y++)P(s,bd+y,0,BXWA+1);
  if(pk){p.disc(U,Y+h-b,W,1.4,BXCO+4);p.disc(U,Y+h+1-b,W,1.4,BXCO+4);p(U,Y+h+2-b,W,BXCO+4)}}
/* 躺著的石像：頭朝 -u */
function rocLie(p,U,Y,W,L){const a=L>15?2:1;for(let i=0;i<L;i++){const hd=i<L*.38;for(let w=-a-(hd?0:1);w<=a+(hd?0:1);w++)for(let y=0;y<(L>15?3:2);y++)p(U+i,Y+y,W+w,hash(i,y,w)<.25?DSTONE:STONE);if(hd&&i>L*.1&&i<L*.27)p(U+i,Y+(L>15?3:2),W,DSTONE)}const e=Math.round(L*.1);for(let w=-a;w<=a;w++)p(U+e,Y+(L>15?3:2),W+w,DSTONE);for(const s of[-1,1])p(U+e+1,Y+(L>15?2:1),W+s,BXCO+3)}
function rocTonga(p){const hs=[6,7,6,8,7,9,7,6,8,7,7,6,8,7,5];
  // 石台：靠海是疊石高牆，靠陸地是鋪圓石的斜坡，兩邊有往下斜的翼
  for(let u=-110;u<=110;u++){const a=Math.abs(u),top=a<=50?4:Math.max(0,Math.round(4-(a-50)/15));for(let w=-14;w<=5;w++){const h=w>=-4?top:Math.min(top,Math.round(top*(w+15)/11));for(let y=0;y<=h;y++)if(y===h||w===5||a===50)p(u,y,w,w>=-4&&a<=50?(hash(u>>1,y,w)<.5?BXCO+2:COBBLE):hash(u,y,w)<.5?COBBLE:STONE)}}
  hs.forEach((h,i)=>{const U=-46+Math.round(i*6.571);p.box(U-3,4,-2,U+3,4,3,STONE);rocMoai(p,U,5,1,h,-1,0,i===13)});
  // 廣場：沒有豎起來的石像、散落的紅色頭飾、迎賓石像、石圈
  rocLie(p,-34,1,-38,8);rocLie(p,22,1,-46,7);for(const[u,w]of[[-8,-24],[2,-22],[10,-25],[31,-23],[40,-27]])p.disc(u,1,w,1.3,BXCO+4);rocMoai(p,-66,1,-52,5,-1);for(let a=0;a<40;a++){const q=a/40*6.283;p(Math.round(66+Math.cos(q)*7),1,Math.round(-44+Math.sin(q)*7),COBBLE)}
  for(let u=-100;u<=100;u+=3)if(Math.abs(u)>4)p(u,1,-78,BXWA);p.box(-104,0,-90,-92,0,-82,TERRA+3);rocHouse(p,-104,-96,-94,-88,1,{k:COBBLE,f:2,roof:2,rk:HAYR,shop:1});p.chest(0,1,-17,4,1)}
function rocQuarry(p){const B=rocT2.marks[1],g=B.g-ROCG,hy=(u,w)=>rocIsle(B.u+u,B.w+w)[0]-g;
  // 半埋在山坡上的石像：露出頭和肩膀；真的在地下還有身體
  let n=0;for(let i=0;i<150&&n<52;i++){const u=Math.round((hash(i,1,9)-.5)*170),w=Math.round((hash(i,2,9)-.62)*92),y=hy(u,w);if(Math.hypot(u,w)>92||Math.abs(u)<3&&w>10||rocIsle(B.u+u,B.w+w)[1]!==1||Math.abs(hy(u,w+3)-y)>3)continue;const h=6+(hash(i,3,9)*5|0);let m=99;for(let a=-2;a<=2;a++)for(let c=-1;c<=2;c++)m=Math.min(m,hy(u+a,w+c));const b=Math.round(h*(.3+hash(i,4,9)*.3));rocMoai(p,u,m+1,w,h,1,b);n++}
  // 巨人：長 21 公尺，還連在岩壁上
  {const w=-46,y=hy(0,w);p.box(-13,y+1,w-5,13,y+8,w+4,AIR);p.box(-13,y,w-5,13,y,w+4,DSTONE);for(let u=-13;u<=13;u++)for(let q=0;q<9;q++)if(hy(u,w-6)>=y+q)p(u,y+q,w-6,SANDSTONE);rocLie(p,-10,y+1,w-1,21);p.chest(12,y+1,w+2,5,2);for(const u of[-12,11])p(u,y+1,w+3,LANTERN);
    for(let a=0;a<14;a++){const z=w+5+a,t=hy(0,z);if(t<y-a)p.box(-1,t,z,1,y-a,z,DSTONE);else{p.box(-1,y-a,z,1,y-a,z,DSTONE);p.box(-1,y-a+1,z,1,y-a+4,z,AIR)}if(t>=y-a-1&&t<=y-a)break}}
  p.box(-9,1,38,-9,3,38,FENCE);rocHouse(p,-22,34,-13,42,1,{k:COBBLE,f:0,roof:2,rk:HAYR,shop:1,y0:Math.max(0,hy(-17,38))})}
/* 矮丘小屋：草皮蓋在圓頂上，圓門圓窗 */
function rocBur(p,U,Y,W,r,col,i){const h=Math.round(r*.62)+1;for(let u=-r;u<=r;u++)for(let w=-r*2;w<=0;w++){const d=Math.hypot(u/r,(w+r*.9)/(r*1.1));if(d>1)continue;const t=Math.round(h*Math.sqrt(1-d*d*.96))+1;for(let y=0;y<=t;y++){const shell=y>=t-1||d>.84;p(U+u,Y+y,W+w,y===0?BXWD+9:shell?(y===t?GRASS:d<.93?BXWD+1:DIRT):AIR)}if(hash(U+u,2,W+w)<.12)p(U+u,Y+t+1,W+w,hash(u,1,w)<.3?WFL+3:TALLGRASS)}
  // 正面石牆
  for(let u=-r+1;u<=r-1;u++){const t=Math.round(h*Math.sqrt(1-(u/r)**2)*.9)+1;for(let y=0;y<=t;y++)p(U+u,Y+y,W,y===t?GRASS:hash(u,y,i)<.2?COBBLE:SANDSTONE);for(let y=1;y<=t+3;y++)p(U+u,Y+y,W+1,AIR)}
  for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const d=Math.hypot(a,b);if(d<2.9)p(U+a,Y+2+b+(b<-1?0:0),W,d>2.5?BXWD+9:a===0&&b<=0&&b>=-1?AIR:col)}p(U,Y+3,W,AIR);p(U,Y+1,W,AIR);p(U,Y+2,W,AIR);p(U,Y,W,BXWD+9);
  for(const s of[-1,1])if(r>7){for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)p(U+s*5+a,Y+3+b,W,a&&b?BXWD+9:GLASS);p.box(U+s*5-1,Y+1,W+1,U+s*5+1,Y+1,W+1,WFL+(i+s+6)%6)}
  // 屋裡：木地板、壁爐、床、書架
  for(const s of[-3,3])p(U+s,Y+h-1,W-r,LANTERN);for(const u of[-3,3])for(const w of[-3,-r-3])p(U+u,Y,W+w,GLOW);p(U,Y+1,W-r-2,DTAB);p(U+1,Y+1,W-r-2,STAIR_P,1);p(U-1,Y+1,W-r-2,STAIR_P,0);p(U-r+3,Y+1,W-r,FURNACE);p(U-r+3,Y+2,W-r,BXCO+4);p(U+r-3,Y+1,W-r,BED);p(U+r-3,Y+1,W-r+2,BOOKSH);p(U+r-3,Y+2,W-r+2,BOOKSH);p(U+2,Y+1,W-r*1.5,BARREL);
  p.box(U-r+3,Y+h,W-r,U-r+3,Y+h+4,W-r,BRICK);
  for(let u=-r;u<=r;u++)if(Math.abs(u)>1)p(U+u,Y+1,W+6,FENCE);for(let w=1;w<=6;w++){p(U,Y,W+w,SANDSTONE);for(const s of[-2,2,-3,3])if(w>1&&w<6)p(U+s,Y+1,W+w,hash(U+s,w,i)<.6?[FLOWER_R,FLOWER_Y,FLOWER_B][(w+i)%3]:AIR)}p.box(U+2,Y+1,W+6,U+2,Y+2,W+6,FENCE);p(U+2,Y+3,W+6,LANTERN)}
function rocBurrow(p){const h=(u,w)=>rocIsle(440+u,-560+w)[0],C=[BXCO+7,BXCO+6,BXCO+9,BXCO+4,BXCO+5,BXCO+8,BXCO+12];let i=0;for(const[u,w,r]of[[-44,2,8],[-18,4,9],[24,3,9],[50,2,7],[-38,-32,9],[22,-33,8],[46,-34,8],[-16,-34,7],[-26,-68,9],[20,-68,10]]){const Y=h(u,w+4);for(let a=-r;a<=r;a++)for(let z=1;z<=6;z++){p(u+a,Y,w+z,GRASS);for(let y=1;y<=5;y++)p(u+a,Y+y,w+z,AIR)}rocBur(p,u,Y,w,r,C[i%7],i);i++}
  p.chest(24,h(24,7)+1,-9,5,1);p.chest(20,h(20,-64)+1,-83,5,2);
  // 派對大樹、長桌、水車磨坊和池塘
  {const U=-34,W=42;for(let y=1;y<=15;y++)p.disc(U,y,W,y<3?3:2,LOG);for(const[a,b,c,r]of[[0,17,0,9],[-7,14,3,6],[7,15,-3,6],[2,13,7,5],[-3,14,-7,5]])gtBall(p,U+a,b,W+c,r,(x,y,z)=>Math.hypot(x,y*1.6,z)>r-2.2&&hash(U+x,y+b,W+z)>.12?LEAVES:AIR,r*.6);for(let y=1;y<=15;y++)p.disc(U,y,W,1.5,LOG);for(let k=0;k<10;k++){const q=k*.628;p(Math.round(U+Math.cos(q)*9),1,Math.round(W+Math.sin(q)*9),FENCE);p(Math.round(U+Math.cos(q)*9),2,Math.round(W+Math.sin(q)*9),LANTERN)}for(let a=-5;a<=5;a++){p(U+14+a,1,W+14,DTAB);p(U+14+a,1,W+15,STAIR_P,3);p(U+14+a,1,W+13,STAIR_P,2)}}
  p.disc(38,0,40,18,(a,c)=>Math.hypot(a,c*1.5)<16?WATER:GRASS);p.disc(38,1,40,18,AIR);p.disc(38,-1,40,17,(a,c)=>Math.hypot(a,c*1.5)<16?SAND:DIRT);rocHouse(p,54,26,64,38,2,{k:COBBLE,f:2,roof:2,rk:HAYR,fh:4,shop:1});p(52,2,32,WWHEEL)}
/* 毛利會堂：紅色的雕刻山牆、門廊、裡面兩排祖先雕板 */
function rocMarae(p){const R=BXCO+4,D=BXCO+12,K=BXCO+3;for(let u=-26;u<=26;u++)for(let w=6;w<=34;w++)p(u,0,w,GRASS);
  for(let w=-20;w<=5;w++)for(let u=-6;u<=6;u++){const a=Math.abs(u),t=3+Math.round((6-a)*.85),wall=a===5&&w<=4,end=w===-19||w===0;p(u,0,w,a<6?BXWD+9:SBRICK);if(a<=5&&w>-20)for(let y=1;y<t;y++)p(u,y,w,wall?(w%3===0?R:BXCO):end&&a<5?(y%2?R:D):AIR);if(w>-20){p(u,t,w,HAYR);p(u,t-1,w,a>5?HAYR:w%3===0?R:(a&1)?BXCO:K)}}
  // 門廊正面的山形板、手臂和屋頂人像
  for(let a=0;a<=7;a++){const t=3+Math.round((6-a)*.85);for(const s of[-1,1]){p(s*a,t,6,a&1?R:BXCO);p(s*a,t+1,6,R)}}p.box(0,8,6,0,9,7,R);p.box(0,10,6,0,12,6,D);p(0,11,7,BXCO);for(const s of[-1,1]){p.box(s*6,1,6,s*6,3,6,R);p(s*6,2,7,K);p(s*7,1,6,D)}p.box(0,1,4,0,7,4,R);p(0,3,5,D);
  p.box(-2,1,0,-1,3,0,AIR);p.box(2,2,0,3,3,0,GLASS);for(let w=-17;w<=-2;w+=3)for(const s of[-4,4]){p.box(s,1,w,s,3,w,R);p(s,2,w,D);p(s,3,w,GLOW);p(s,1,w+1,(w&1)?BXCO+3:BXCO+6)}for(const w of[-14,-7]){p.box(0,1,w,0,6,w,R);p(0,3,w,D)}for(const w of[-16,-10,-4])for(const s of[-2,2])p(s,5,w,LANTERN);for(let w=-17;w<=-2;w++)for(const s of[-3,3])if(w%3)p(s,1,w,CARPET+((w&1)?1:4));p.chest(0,1,-17,5,2);
  // 大門、木柵欄
  for(const s of[-1,1]){p.box(s*3,1,34,s*3,6,34,R);p(s*3,4,35,D)}p.box(-4,7,34,4,7,34,R);p.box(-1,8,34,1,9,34,D);p(0,10,34,R);for(let u=-26;u<=26;u++)if(Math.abs(u)>3){const h=2+(u%4===0?1:0);p.box(u,1,34,u,h,34,u%4===0?LOG:BXWD+9)}for(const u of[-26,26])for(let w=-24;w<=34;w++)p.box(u,1,w,u,w%4===0?3:2,w,w%4===0?LOG:BXWD+9);
  // 戰舟：長 35 公尺，停在棚子底下
  {const U=16;for(let w=-17;w<=18;w++){const q=Math.abs(w-.5)/17.5,b=q>.85?0:1;for(let u=-b;u<=b;u++){p(U+u,1,w,D);if(b&&Math.abs(u)===1||!b)p(U+u,2,w,R)}if(b&&w%3===0)p(U,2,w,BXWD+1)}p.box(U,2,18,U,4,19,R);p.box(U,2,-19,U,7,-18,R);p(U,6,-20,D);for(let w=-16;w<=16;w+=8)for(const s of[-4,4])p.box(U+s,1,w,U+s,5,w,LOG);for(let w=-18;w<=18;w++)for(let u=-5;u<=5;u++)p(U+u,6+Math.round((5-Math.abs(u))*.5),w,HAYR)}
  rocHouse(p,-22,-14,-12,2,1,{k:BXCO,f:0,roof:1,rk:BXCO+4,shop:1})}
const rocT2=thmAdd({k:'pacific1',real:1,H:160,n:'真實比例・南太平洋',sn:'南太平洋航海圖',d:'復活節島的石像和火山口，還有紐西蘭的矮丘小屋與毛利會堂',in:'十五尊石像背對著大海，看著你走過來',R:800,G:ROCG,sp:[0,-62,Math.PI,.05],fr:[14,-66],fb:TERRA+3,pad:5,col:rocCol2,trees:rocTrees2,
 marks:[{k:'tongari',n:'東加里基石像',h:'海邊一字排開的十五尊石像',u:0,w:0,r:100,br:146,lod:2,nf:1,a:[0,-40]},{k:'raraku',n:'拉諾拉拉庫採石場',h:'石像西北邊的火山，山坡上到處是石像',u:-236,w:-118,r:95,br:110,nf:1,lod:2,a:[0,40]},{k:'burrow',n:'矮丘村',h:'過了東北邊的棧橋，圓門的小屋蓋在山丘裡',u:440,w:-560,r:90,br:104,nf:1,lod:2,a:[0,56]},{k:'marae',n:'毛利會堂',h:'矮丘村的東南邊，紅色雕刻的山牆',u:640,w:-430,r:48,br:52,nf:1,lod:2,a:[0,26]}],
 zone(u,w){const[h,t]=rocIsle(u,w);return h<0?'南太平洋':['拉帕努伊草原','拉諾拉拉庫火山','火山湖','波伊克半島','紐西蘭丘陵','跨海棧橋'][t]},loot:rocLoot,spawn:()=>rocSpawn(rocT2,'kiwib',(u,w)=>{const q=rocIsle(u,w);return q[1]===4?q[0]:-1}),
 onStamp(n,N){if(n===N)achieve('rocpac')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#f0b48a',0,0,120,72);R('#f8d8a8',0,22,120,18);R('#3f7fa8',0,38,120,12);R('#8a9a50',0,50,120,22);R('#5c5a54',4,50,112,5);for(let i=0;i<7;i++){const x=8+i*16,h=20+(i*7%9);R('#6e6658',x,50-h,9,h);R('#807868',x+1,50-h,7,h*.45);R('#38322c',x+1,50-h+4,7,2);R('#8c8474',x+3,50-h+4,3,6)}R('#a04030',88,20,11,5)}});
{const M=rocT2.marks,B={tongari:rocTonga,raraku:rocQuarry,burrow:rocBurrow,marae:rocMarae};for(const m of M){m.build=B[m.k];if(m.k==='raraku')m.g=ROCG+rocIsle(m.u,m.w+40)[0]}}
ACHV.push(['rocpac','南太平洋航海家','到過真實比例南太平洋的每個地標']);

/* 動物：雪梨街上的白䴉、紐西蘭的鷸鴕（奇異鳥），都很友善 */
function rocSpawn(T,k,hf){let n=0;for(const m of mobs)if(m.type===k)n++;if(n>=5||Math.random()<.6)return;const A=Math.random()*6.283,r=14+Math.random()*22,u=Math.floor(P.p.x-THX+Math.cos(A)*r),w=Math.floor(P.p.z-T.Z+Math.sin(A)*r),h=hf(u,w),x=THX+u,z=T.Z+w;if(h<0||!loadedAt(x,z))return;const y=chunks.get(K(x>>4,z>>4)).hmap[(x&15)+(z&15)*CS];if(Math.abs(y-T.G-h)>2)return;spawnMob(k,x+.5,y+.05,z+.5)}
const rocPet=L=>mb=>{swing();mobSound(mb,1);mb.v.y=3;glowBurst(mb.p.x,mb.p.y+.7,mb.p.z,0xffe0a0,5,.7);toast(L[Math.random()*L.length|0]);return true};
Object.assign(MOBDEF,{
 ibisw:{name:'白䴉',hp:8,w:.5,h:1,speed:1.6,body:0xf4f2ea,drops:[],sound:[260,220],use:rocPet(['白䴉歪著頭，看你手上有沒有三明治','白䴉用長長的嘴翻了翻地上，什麼也沒找到','白䴉拍拍翅膀，慢慢走開了']),mk:({P2,m,mat,mats,pivot,legs,root})=>{const k=mat(0x24201e),g=mat(0x5a4a44);mats.push(k,g);for(const s of[-1,1]){const p=pivot(s*.09,.42,0);boxM(.05,.42,.05,g,0,-.21,0,p);legs.push(p)}boxM(.3,.28,.56,m,0,.55,0,root);boxM(.2,.14,.2,k,0,.56,-.34,root);const h=pivot(0,.66,.24);P2.head=h;boxM(.09,.32,.09,k,0,.14,.04,h);boxM(.14,.14,.18,k,0,.34,.08,h);const b=boxM(.05,.05,.38,k,0,.26,.32,h);b.rotation.x=.45}},
 kiwib:{name:'奇異鳥',hp:8,w:.5,h:.6,speed:1.5,body:0x7a5a3c,drops:[],sound:[900,1200],use:rocPet(['奇異鳥把長長的嘴伸進草裡聞了聞','奇異鳥抖抖身體，毛茸茸的','奇異鳥繞著你的腳邊走了一圈']),mk:({P2,m,mat,mats,pivot,legs,root})=>{const b=mat(0xe0cca0),k=mat(0x1a1410);mats.push(b,k);for(const s of[-1,1]){const p=pivot(s*.1,.22,0);boxM(.06,.22,.06,b,0,-.11,0,p);boxM(.1,.04,.16,b,0,-.2,.05,p);legs.push(p)}boxM(.38,.34,.48,m,0,.36,-.04,root);const h=pivot(0,.46,.2);P2.head=h;boxM(.22,.22,.24,m,0,.08,.04,h);const q=boxM(.05,.05,.32,b,0,.02,.3,h);q.rotation.x=.3;for(const s of[-1,1])boxM(.03,.04,.04,k,s*.11,.12,.1,h)}}});
Object.assign(BCW,{ibisw:'真實比例雪梨的街上和公園',kiwib:'真實比例南太平洋的紐西蘭丘陵'});for(const k of['ibisw','kiwib'])TAPFRIEND.add(k);
