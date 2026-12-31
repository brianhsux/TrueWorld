'use strict';
/* 真實比例：巨大工程。1 格 = 1 公尺。每個地標的「實際尺寸／遊戲尺寸」寫在各自的蓋法前面，標「估計」的是查不到可靠數字、照照片比例推算的。
   胡佛水壩在 realusab.js 已經有了，這裡不重複，改做斗輪挖掘機。
   共用 realgermany.js（rde*）、realaustria.js（rau*）、realpoland.js（rpo*）和 realbavaria.js（rbvMk、rbvLn）的小工具，要排在它們後面載入 */
/* 直線：a、b 是 [u,y,w]，r 粗細（0 一格） */
function rmgLn(p,a,b,r,k){const n=Math.max(1,Math.ceil(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]),Math.abs(b[2]-a[2])))),s=r|0;for(let i=0;i<=n;i++){const t=i/n,u=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,w=a[2]+(b[2]-a[2])*t;if(!s){p(u,y,w,k);continue}for(let x=-s;x<=s;x++)for(let v=-s;v<=s;v++)for(let z=-s;z<=s;z++)if(Math.hypot(x,v,z)<=r+.2)p(u+x,y+v,w+z,k)}}
/* 桁架：四根弦桿加斜撐。a、b 兩端中心，[ha,wa] [hb,wb] 兩端的半高、半寬，ax 主要方向 u 或 w */
function rmgTr(p,a,b,A,B,k,k2,st=9){const L=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),n=Math.max(1,Math.round(L/st)),nu=(b[2]-a[2])/L,nw=-(b[0]-a[0])/L,q=(i,s,v)=>{const t=i/n,h=A[0]+(B[0]-A[0])*t,W=A[1]+(B[1]-A[1])*t;return[a[0]+(b[0]-a[0])*t+nu*W*s,a[1]+(b[1]-a[1])*t+h*v,a[2]+(b[2]-a[2])*t+nw*W*s]};
  for(const s of[-1,1])for(const v of[-1,1])rmgLn(p,q(0,s,v),q(n,s,v),0,k);for(let i=0;i<=n;i++){for(const s of[-1,1]){rmgLn(p,q(i,s,-1),q(i,s,1),0,k2);if(i<n)rmgLn(p,q(i,s,i&1?1:-1),q(i+1,s,i&1?-1:1),0,k2)}for(const v of[-1,1])rmgLn(p,q(i,-1,v),q(i,1,v),0,k2)}}
/* 很大的東西另外登記：不算地標，走近照樣會蓋；第一次進世界時也排進遠景 */
function rmgEx(T,L){for(const m of L){m.T=T;m.done=0;m.nf=1;m.r=1;T.all.push(m)}let D=null;const o=T.tick;T.tick=dt=>{if(o)o(dt);if(typeof fvT!=='undefined'&&fvT===T&&T.fvD&&T.fvD!==D){D=T.fvD;for(const m of L)fvJ.push([0,()=>fvMark(T,m)])}}}
const rmgC=(a,y,c=0)=>hash(a>>2,y>>2,c+61)<.2?rdeC(2):rdeC(1);
/* ---------- 第一個世界 ---------- 地面 100，底下留給 92 公尺深的實驗洞。北：米約高架橋；西：ATLAS；東：福爾柯克輪；南：馬士朗防潮閘 */
const RMGG=100,rmgCh=w=>Math.abs(w-400)-180,rmgTn=(u,w)=>rdePl([[0,-1200,0],[0,-400,0],[50,-320,0],[260,-262,0],[1200,-250,0]],u,w,1)[0]-17+Math.sin(w/31+u/45)*2;
const RMGRD=[rbvLn(3,[0,60,0],[0,146,0]),rbvLn(3,[0,60,0],[-120,30,0],[-330,30,0],[-330,-14,0]),rbvLn(3,[-120,30,0],[-120,-200,0],[-171,-300,0],[-171,-384,0]),rbvLn(3,[0,60,0],[160,50,0],[286,24,0],[400,40,0],[490,6,24]),rbvLn(3,[0,146,0],[-160,170,0],[-262,200,0])];
const rmgHt=rbvMk({G:RMGG,H:464,R:740,far:34,dp:16,wt:(u,w)=>{const a=rmgCh(w),b=rmgTn(u,w);return Math.min(a<0?a*2.4:a,b)},hl:[[171,-430,26,26,24,.7,0,3],[505,-40,30,44,24,.8,0,2]],rd:RMGRD});
const RMGZ=[[-70,96,-40,110,2,1,1],[-34,96,-14,110,2,0,2],[14,96,40,110,2,1,3],[46,96,76,110,2,0,4]];
function rmgCol(u,w,set){const[h,t,wt,pl]=rmgHt(u,w);set(0,BEDROCK);if(t===3){for(let y=1;y<h;y++)set(y,STONE);set(h,SAND);for(let y=h+1;y<RMGG;y++)set(y,WATER);return}for(let y=1;y<h;y++)set(y,y>h-3&&!t?DIRT:y<RMGG-12&&hash(u>>2,y>>2,w>>2)<.25?SANDSTONE:STONE);
  const qy=rmgCh(w);let sf=GRASS;if(t===1)sf=hash(u,2,w)<.5?rdeC(2):SBRICK;else if(qy>=0&&qy<5&&h===RMGG)sf=qy<2?rdeC(1):SBRICK;else if(wt<3)sf=SAND;set(h,sf);if(h===RMGG&&rpoHouse(RMGZ,RMGG,u,w,set))return;if(sf===GRASS&&pl>3&&hash(u,51,w)<.1&&!RMGNO.some(o=>Math.hypot(u-o[0],w-o[1])<o[2]))set(h+1,TALLGRASS)}
const RMGNO=[[-171,-430,46],[0,190,46],[0,610,46],[330,-40,60],[284,-40,52],[-330,-60,56],[-244,214,24]];
function rmgTrees(u,w,put){const q=hash(u,7,w);if(q>.012)return;const[h,t,wt,pl]=rmgHt(u,w);if(t||wt<6||pl<8&&w>-200||RMGNO.some(o=>Math.hypot(u-o[0],w-o[1])<o[2])||u>330&&Math.abs(w+40)<14||Math.abs(w+430)<24||Math.abs(u)<90&&w>40&&w<240||thmNear(rmgT,u,w,4)||RMGRD.some(L=>rdePl(L,u,w)[0]<7))return;if(h<=RMGG+3&&q>.0028)return;if(q%.002<.0007)rauFir(u,h,w,put,8+(hash(u,3,w)*7|0));else rauTree(u,h,w,put,5+(hash(u,3,w)*4|0),4)}
/* ---------- 米約高架橋的一段 ----------
   實際：P2 橋墩高 245、連橋塔 343、跨距 342、橋塔約 87、橋面寬 32（另有資料 27.75）、每座塔 11 對鋼索（間隔約 12.5）；橋墩粗細估計。
   遊戲：P2 和 P3 兩座橋墩、中間一整跨 342 加兩邊各半跨，橋面寬 33、頂端 343 */
const RMGV=249;
function rmgVia(p){const W=BXCO,S=rdeC(1),D=rdeC(2),A=RMGV;for(let u=-342;u<=342;u++)for(let z=-16;z<=16;z++){const a=Math.abs(z);p(u,A,z,a===16?W:a<=2?S:a===3||a===15?W:a===9&&rauMod(u,13)<5?W:D);if(a<=15)p(u,A-1,z,S);for(let y=A-4;y<A-1;y++){const m=4+(y-A+4)*4;if(a<=m&&(a>m-4||y===A-4))p(u,y,z,S)}if(a===16)for(let y=1;y<=3;y++)p(u,A+y,z,y===3||rauMod(u,6)===0?W:GLASS);if(a===2)p(u,A+1,z,BXPN+1);if(Math.abs(u)===342)for(let y=1;y<=4;y++)p(u,A+y,z,(z+y)&2?BXCO+4:W)}
  for(const U of[-171,171]){const g=U<0?0:24;for(let y=g-2;y<A-4;y++){const t=y/245,hz=Math.round(14-6*Math.pow(t,.8)),hu=y<155?Math.round(9-1*t):8;for(let u=-hu;u<=hu;u++)for(let z=-hz;z<=hz;z++){const a=Math.abs(u),b=Math.abs(z),ed=(hz-b)+(hu-a)<3;if(ed)continue;if(y>=155){if(a<4)continue;if(!(a===4||a===8||b===hz||hu-a+hz-b===3))continue}else if(!(a===hu||b===hz||hu-a+hz-b===3))continue;p(U+u,y,z,y%4===0&&hash(u,y,z)<.5?D:S)}}
    if(U<0){for(let y=1;y<=A+1;y++)p(U+6,y,4,GLIFT);for(let y=1;y<=4;y++)for(let u=4;u<=8;u++)for(let z=9;z<=14;z++)p(U+u,y,z,AIR);p.box(U-7,0,-12,U+7,0,12,S);for(let y=8;y<240;y+=16)p(U+6,y,y<155?7:6,GLOW)}
    // 橋塔：倒 Y 形，11 對鋼索在正中央
    for(let y=1;y<=94;y++){const s=Math.max(0,8*(1-y/38)),th=y<38?1:Math.max(1,2-(y-38)/50);for(const q of s>0?[-s,s]:[0])for(let u=-Math.ceil(th);u<=Math.ceil(th);u++)for(let z=-1;z<=1;z++)if(Math.abs(u)<=th+.3)p(U+q+u,A+y,z,W)}p(U,A+94,0,GLOW);
    for(let k=1;k<=11;k++)for(const s of[-1,1])rmgLn(p,[U+s*(25+k*12.5),A+1,0],[U+s,A+42+k*4,0],0,W)}
  for(let u=-330;u<=330;u+=30)for(const z of[-14,14]){p.box(u,A+1,z,u,A+7,z,LPOST);p(u,A+8,z,LHEAD+1)}}
function rmgMil(p){p.disc(0,0,0,27,(a,c)=>rmgC(a,c));for(let u=-9;u<=9;u++)for(let w=-14;w<=14;w++)if(Math.abs(u)===9&&Math.abs(w)>9)p(u,1,w,AIR);p.chest(-4,1,5,1,1);p(-4,3,-10,GLOW);p(4,3,-10,GLOW);// 旁邊的展示牆
  p.box(16,1,14,26,5,15,rdeC(3));p.box(17,2,16,25,4,16,BXCO+8);p.box(18,2,17,18,4,17,BXCO);p.box(24,2,17,24,4,17,BXCO);p.box(17,3,17,25,3,17,BXCO);for(const u of[-20,20]){p.box(u,1,20,u,5,20,LPOST);p(u,6,20,LHEAD+1)}}
function rmgMid(p){for(const z of[-13,13]){p.box(-6,1,z,-2,1,z,rauW);p.box(2,1,z,6,1,z,rauW)}p.chest(0,1,13,4,2);p.box(-9,1,-14,-7,3,-12,BXCO+6);p.box(-9,4,-14,-7,4,-12,GLOW);for(const[u,z,k]of[[22,6,4],[-26,-6,9],[40,-11,0]]){p.box(u-2,1,z-1,u+2,1,z+1,BXCO+k);p.box(u-1,2,z-1,u+1,2,z+1,GLASS);p.box(u-1,3,z-1,u+1,3,z+1,BXCO+k)}}
/* ---------- 馬士朗防潮閘 ----------
   實際：水道寬 360，兩扇閘門各長 210、高 22、厚 15，每扇兩根 237 公尺長、約 20 高的鋼臂，球形接頭直徑 10。
   遊戲：水道 360、閘門弧長約 215、高 22（水面下 17）、厚 15、鋼臂約 235、接頭直徑 11；關閉的樣子，兩扇在水道中央會合 */
function rmgGate(p,s){const J=s>0?-210:210,W=BXCO,R0=239,R1=253,a0=.105,a1=1.0225,at=(r,a)=>[-r*Math.cos(a),J+s*r*Math.sin(a)];// p 的中心是水道中央 (0,400)
  for(let a=a0;a<=a1;a+=.0036)for(let r=R0;r<=R1;r+=.7){const[u,z]=at(r,a),i=Math.round(a/.0036),e=r<R0+1||r>R1-1,rb=i%14===0;for(let y=-17;y<=4;y++){if(!(e||y===-17||y===4||y===-6&&!rb||rb&&y>-17))continue;p(u,y,z,y===4?(e?W:rdeC(1)):y<-1?(rb?rdeC(1):W):rb?rdeC(1):W)}if(e&&i%2===0)p(u,5,z,BXPN+1)}
  for(let i=0;i<5;i++){const a=a0-(i+1)*.0085;for(let r=R0+2;r<=R1-2;r+=.7)for(let q=0;q<.0085;q+=.003){const[u,z]=at(r,a+q);p.box(Math.round(u),0,Math.round(z),Math.round(u),4-i,Math.round(z),rdeC(1));p.box(Math.round(u),5-i,Math.round(z),Math.round(u),8,Math.round(z),AIR)}}
  for(const a of[.33,.84]){const[u,z]=at(R0-1,a),[u1,z1]=at(12,a);rmgTr(p,[u1,5,z1],[u,5,z],[2,2],[9,8],W,W,11);for(const v of[-4,4]){const c=at(R0-1,a+v/60);rmgLn(p,[c[0],14,c[1]],[c[0],4,c[1]],0,W)}}
  {const a=at(118,.33),b=at(118,.84);for(const y of[1,9])rmgLn(p,[a[0],y,a[1]],[b[0],y,b[1]],0,W)}
  // 球形接頭和三角形的混凝土基座
  for(let i=0;i<=34;i++){const m=9+i*.45;for(let z=-m;z<=m;z++)for(let y=0;y<=Math.min(6,Math.round(i*.35));y++)if(i>30||Math.abs(z)>m-1.5||y>=Math.min(6,Math.round(i*.35))-1)p(i+3,y,J+z,rmgC(i,z))}
  for(let a=-6;a<=6;a++)for(let y=-6;y<=6;y++)for(let c=-6;c<=6;c++){const d=Math.hypot(a,y,c);if(d<=5.6&&d>4.2)p(a,y+5,J+c,d>5.2&&Math.abs(y)<2?rdeC(1):BXCO)}for(let w=-9;w<=9;w++)for(let y=0;y<=11;y++)if(Math.hypot(w,y-5)>6&&Math.hypot(w,y-5)<9.5){p(1,y,J+w,rdeC(2));p(0,y,J+w,rdeC(2))}
  p.chest(-132,5,s>0?-3:3,s>0?4:5,2)}
function rmgMae(p){// 展示館 Keringhuis（外觀估計）和控制塔
  for(let u=-12;u<=12;u++)for(let w=-46;w<=-34;w++){const e=Math.abs(u)===12||w===-46||w===-34,f=Math.abs(u)===12?w:u;p(u+34,0,w,(u+w)&1?rdeC(1):rdeC(2));for(let y=1;y<=7;y++)p(u+34,y,w,e?(y>5?BXCO+9:rauMod(f,4)===0?BXCO:y>1?GLASS:BXCO):AIR);p(u+34,8,w,rdeC(1))}p.box(21,1,-41,22,3,-40,AIR);p(34,7,-40,GLOW);p(26,7,-40,GLOW);p(42,7,-40,GLOW);p.box(32,1,-42,38,1,-38,BXCO+8);for(const s of[-1,1])for(let i=0;i<5;i++)p(35+(i>>1),2,-40+s*(2-(i>>1)),BXCO);p.chest(44,1,-44,0,1);
  p.box(-30,0,-46,-22,0,-38,rdeC(2));for(let y=1;y<=18;y++)for(let u=-29;u<=-23;u++)for(let w=-45;w<=-39;w++){const e=u===-29||u===-23||w===-45||w===-39;p(u,y,w,e?(y>13&&y<17?GLASS:y%6===0?rdeC(1):BXCO):y===13||y===18?rdeC(1):AIR)}for(let y=1;y<=13;y++)p(-24,y,-42,GLIFT);p.box(-27,1,-39,-26,3,-39,AIR);p(-26,17,-42,GLOW);p.box(-28,14,-44,-26,14,-44,BXCO+2);for(const u of[-14,14]){p.box(u,1,-30,u,5,-30,LPOST);p(u,6,-30,LHEAD+1)}
  for(let u=-46;u<=46;u++){if(Math.abs(u)>7)p(u,1,28,BXPN+1)}}
/* ---------- 福爾柯克輪 ----------
   實際：輪子直徑 35、兩條運河高低差 24、船廂寬 6.5 長 21.3、主軸長 27.3 粗 3.8；高架水道長度估計約 130。遊戲：直徑 35、高低差 24、船廂 7×23、軸長 28 粗 4 */
function rmgFal(p){const X=11,W=BXCO,S=rdeC(1),D=rdeC(2);// 輪子的乾井
  for(let u=-17;u<=17;u++)for(let w=-20;w<=20;w++){const e=Math.abs(u)===17||Math.abs(w)===20;for(let y=-8;y<=0;y++)p(u,y,w,y===-8||e?S:AIR);if(e)p(u,1,w,BXPN+1)}
  // 西邊的下層船池、往外的水道
  for(let a=-31;a<=31;a++)for(let c=-31;c<=31;c++){const d=Math.hypot(a,c);if(d<=30)for(let y=-4;y<=0;y++)p(a-46,y,c,d>28.5?S:y===-4?S:y<0?WATER:AIR);else if(d<=33)p(a-46,0,c,SBRICK)}for(let u=-18;u<=-12;u++)for(let w=-4;w<=4;w++)for(let y=-3;y<=1;y++)p(u,y,w,Math.abs(w)===4?(y<1?S:BXPN+1):y===-3?S:y<0?WATER:AIR);
  const gon=y0=>{for(let u=-11;u<=11;u++)for(let w=-4;w<=4;w++){const e=Math.abs(w)===4;for(let y=-3;y<=1;y++)p(u,y0+y,w,e?(y===1?BXPN+1:W):y===-3?W:y<0?WATER:AIR);p(u,y0-4,w,Math.abs(w)<3?D:AIR)}},boat=(U,Y,c)=>{for(let u=-8;u<=8;u++)for(let w=-1;w<=1;w++){if(Math.abs(u)===8&&w)continue;p(U+u,Y-1,w,BXCO+c);p(U+u,Y,w,u<-5||u>5?rauW:Math.abs(w)===1?(u%3===0?GLASS:BXCO+c):AIR);if(Math.abs(u)<=5)p(U+u,Y+1,w,BXCO+4)}};
  gon(-0);gon(24);boat(0,0,7);boat(0,24,9);p(-7,25,0,AIR);p.chest(7,25,0,0,2);boat(-46,0,4);
  // 兩支雙頭斧形的轉臂
  for(const s of[-1,1])for(let q=0;q<2;q++)for(let y=-18;y<=18;y++)for(let w=-13;w<=13;w++){const Y=Math.abs(y),m=y<0?-w:w,rg=Math.hypot(w,Y-12),hub=Math.hypot(w,y)<=4.6,ring=rg<=5.7&&rg>4.4,neck=Y<9&&Math.abs(w)<=3+Y*.12,beak=m>3&&m<=12.5&&Y>4+(m-3)*.9&&Y<17.4-(m-3)*.52&&rg>4.4&&Math.hypot(w,y)<=17.7;if(hub||ring||neck&&rg>4.4||beak)p(s*(13+q),X+y,w,hub&&Math.hypot(w,y)<2?D:hash(w>>2,y>>2,s)<.12?S:W)}
  for(let u=-14;u<=18;u++)for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++)if(Math.hypot(a,c)<=2.3)p(u,X+a,c,S);
  // 高架水道：環形開口的橋墩一直排到山坡
  for(let u=16;u<=150;u++)for(let w=-4;w<=7;w++){const e=w===-4||w===4;for(let y=20;y<=26;y++){if(w>4){if(y===24)p(u,y,w,S);else if(y>24)p(u,y,w,w===7&&y===25?BXPN+1:AIR);continue}p(u,y,w,y<=21?S:e?(y<=24?W:AIR):y<24?WATER:AIR)}}
  for(let w=-3;w<=3;w++)for(let y=21;y<=23;y++)for(let u=12;u<=15;u++)p(u,y,w,y===21?W:WATER);
  for(let i=0;i<6;i++){const u=17+i*25;for(let y=0;y<20;y++)for(let w=-7;w<=8;w++){const r=Math.hypot(w-.5,y-12),b=Math.abs(w-.5)<=3+Math.max(0,5-y)*.4;if((b&&r>6.2)||r<=8&&r>6.2)for(let q=0;q<3;q++)p(u+q,y,w,(y+q)%7===0?S:W)}for(let q=0;q<3;q++)for(let y=24;y<=34;y++)for(let w=-8;w<=9;w++){const r=Math.hypot(w-.5,y-25);if(r<=8.4&&r>7.2)p(u+q,y,w,W)}}
  // 弧形玻璃的遊客中心
  for(let a=-1.25;a<=1.25;a+=.014)for(let r=36;r<=48;r+=.7){const u=-46+Math.sin(a)*r,w=Math.cos(a)*r,e=r<36.7||r>47.4||Math.abs(a)>1.236,i=Math.round(a/.014);p(u,0,w,rdeC(1));for(let y=1;y<=7;y++)p(u,y,w,e?(i%9===0?W:Math.abs(a)<.06&&y<4&&r<37?AIR:GLASS):AIR);p(u,8,w,S);if(i%18===0&&r>41&&r<42)p(u,7,w,GLOW)}p.box(-48,1,35,-44,3,38,AIR);p.chest(-30,1,40,4,1);for(let u=-60;u<=-32;u+=7)p.box(u,1,42,u+2,1,43,rauW)}
/* ---------- 大型強子對撞機與 ATLAS 偵測器 ----------
   實際：偵測器長 46、直徑 25；實驗洞 53×30×35、洞底深約 92；隧道內徑 3.8、周長 26.7 公里、二極磁鐵長 15。內部各層的半徑憑記憶。
   遊戲：偵測器 47、直徑 25；洞 53×31×35、深 92；隧道內部 5 寬 4 高，照真正的弧度各做 155 公尺；面向走道的一側剖開，看得到裡面 */
const rmgBd=u=>-Math.round(u*u/8500);
function rmgAtl(p){const F=-92,B=-79,S=rdeC(1),D=rdeC(2),W=BXCO,O=BXCO+5;
  // 地面大廳：牆上畫著偵測器的正面
  for(let u=-32;u<=32;u++)for(let w=-16;w<=26;w++){const e=Math.abs(u)===32||w===-16||w===26,f=Math.abs(u)===32?w:u;p(u,0,w,(u+w)&1?S:D);for(let y=1;y<=15;y++)p(u,y,w,e?(y>12?rauMod(f,4)===0?W:GLASS:rauMod(f,8)===0?S:BXCO+(y<2?2:0)):y===15&&rauMod(u,8)===0?EIFF:AIR);p(u,16,w,rmgC(u,w))}
  for(let u=-9;u<=9;u++)for(let y=1;y<=15;y++){const d=Math.hypot(u,y-8),a=Math.atan2(y-8,u);if(d<=7.4&&y<15)p(u+18,y,27,d<1.6?BXCO+6:d<3.4?BXCO+4:d<4?W:d<6.6&&Math.abs(Math.sin(a*4))>.8?O:d>6.6?BXCO+9:BXCO+8)}p.box(-3,1,26,3,6,26,AIR);for(const u of[-24,-8,8,24])for(const w of[-6,16]){p(u,14,w,GLOW);p(u,13,w,CHAIN)}
  // 直徑約 13 的豎井：蓋著玻璃，看得到底下
  for(let y=F+34;y<=0;y++)p.disc(-12,y,-2,7.4,(a,c)=>Math.hypot(a,c)>6.4?S:y===0?GLASS:y%12===0&&Math.hypot(a,c)>5.4&&(a===0||c===0)?GLOW:AIR);
  // 實驗洞
  for(let u=-27;u<=27;u++)for(let w=-16;w<=16;w++){const top=F+Math.round(23+12.5*Math.sqrt(Math.max(0,1-(w/16.5)**2)));for(let y=F;y<=top;y++){const e=Math.abs(u)===27||Math.abs(w)===16||y===F||y===top;if(y===top&&Math.hypot(u+12,w+2)<6.4)p(u,y,w,AIR);else p(u,y,w,e?(y===F?((u+w)&1?BXCO+7:BXCO+7):rauMod(u,9)===0||rauMod(w,9)===0?S:W):AIR)}if(Math.abs(w)===16&&rauMod(u,3)===1&&rauMod(u,9)>0)for(const y of[F+5,F+11,F+18,F+24])p(u,y,w,GLOW);if(rauMod(u,9)===4&&rauMod(w,8)===0)p(u,top,w,GLOW);if(Math.abs(w)===12&&rauMod(u,6)===0)p(u,F,w,GLOW)}
  // 偵測器：軸沿 u，中心 (0,B,0)
  const cyl=(u0,u1,r,ri,k,cut)=>{for(let y=-Math.ceil(r);y<=r;y++)for(let c=-Math.ceil(r);c<=r;c++){const d=Math.hypot(y,c);if(d>r+.3||d<=ri+.3)continue;if(cut&&c>0&&Math.abs(Math.atan2(y,c))<(cut===1?.62:cut))continue;for(let u=u0;u<=u1;u++)p(u,B+y,c,typeof k==='function'?k(u,y,c,d):k)}};
  cyl(-26,26,0,-1,GOLDL);cyl(-3,3,1.2,.1,GLOW,1);cyl(-4,4,2.2,1.3,BXCO+8,1);cyl(-6,6,4.2,2.3,(u,y,c,d)=>d>3.6?(rauMod(Math.round(Math.atan2(y,c)*10),3)===0?BXCO+4:D):BXCO+6,1);for(const s of[-1,1]){const a=s>0?8:-11;cyl(a,a+3,4.2,.4,(u,y,c)=>(y+c+u)&1?D:BXCO+4);cyl(s>0?13:-14,s>0?14:-13,5.4,.4,(u,y,c)=>Math.abs(y)<1||Math.abs(c)<1?W:rdeC(1))}
  for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4,q=(r,u)=>[u,B+Math.sin(a)*r,Math.cos(a)*r],k=(p2,A,E)=>{const n=Math.ceil(Math.hypot(E[0]-A[0],E[1]-A[1],E[2]-A[2]));for(let j=0;j<=n;j++){const t=j/n,z=[0,1,2].map(x=>Math.round(A[x]+(E[x]-A[x])*t));p2(z[0],z[1],z[2],j%5<4?O:W)}};for(const[r0,r1]of[[5.6,10.2],[6.4,9.4]]){k(p,q(r0,-12),q(r0,12));k(p,q(r1,-12),q(r1,12));k(p,q(r0,-12),q(r1,-12));k(p,q(r0,12),q(r1,12))}for(const u of[-8,-3,3,8])rmgLn(p,q(6,u),q(10,u),0,S)}
  cyl(-11,11,12.2,11.4,(u,y,c)=>rauMod(u,6)===0?S:rauMod(Math.round(Math.atan2(y,c)*12),5)===0?AIR:IRONBLK,1.15);for(const u of[-23,-17,17,23])cyl(u,u,12.3,1.2,(x,y,c,d)=>{const a=rauMod(Math.round(Math.atan2(y,c)*8/Math.PI*2),4);return d>11.4||Math.abs(d-6)<.6?S:a===0?W:a===2?BXCO+8:Math.round(d)%3===0?rdeC(1):BXCO+9});for(const u of[-20,-10,0,10,20])for(const w of[-6,6])p.box(u,F+1,w,u,B-Math.round(Math.sqrt(150-36)),w,O);
  // 走道：在隧道的高度，沿南牆繞到兩端的隧道口；升降光柱在南邊的小豎井
  const Y=B-2;for(let u=-26;u<=26;u++)for(const w of[13,14,15]){p(u,Y,w,EIFF);if(w===13&&Math.abs(u)<24)p(u,Y+1,w,BXPN+1)}for(const s of[-1,1])for(let w=-3;w<=15;w++)for(const u of[25,26]){p(s*u,Y,w,EIFF);p(s*u,Y+1,w,AIR);p(s*u,Y+2,w,AIR);if(u===25&&w<13&&Math.abs(w)>0)p(s*u,Y+1,w,BXPN+1)}
  for(let y=F;y<=1;y++)p.disc(0,y,21,3,(a,c)=>Math.hypot(a,c)>2.3?S:y===F||y===Y&&!(a===0&&c===0)?D:y===0&&!(a===0&&c===0)?S:AIR,-1);for(let y=F+1;y<=1;y++)p(0,y,21,GLIFT);for(let y=F+8;y<-4;y+=10)p(2,y,20,GLOW);p.disc(0,1,21,3,AIR,.4);
  for(const y of[F+1,Y+1])p.box(-1,y,16,1,y+2,19,AIR);p.box(-1,F,16,1,F,19,D);p.box(-1,Y,16,1,Y,19,D);for(const u of[-2,2])for(let y=1;y<=1;y++)p(u,y,23,BXPN+1);p.chest(18,F+1,14,4,1);p.box(-22,F+1,14,-18,F+2,15,BXCO+9);p.box(-22,F+3,14,-18,F+3,15,GLASS);
  // 加速器隧道：藍色的二極磁鐵，每 15 公尺一節
  for(const s of[-1,1])for(let i=27;i<=182;i++){const u=s*i,z=rmgBd(i),m=rauMod(i-27,15);for(let c=-3;c<=3;c++)for(let y=Y;y<=Y+5;y++){const e=Math.abs(c)===3||y===Y||y===Y+5||Math.abs(c)===2&&y===Y+4;p(u,y,z+c,i===182||e?(y===Y?D:S):AIR)}if(i===182)continue;p(u,Y+2,z-1,m===0?rdeC(1):m===1||m===14?W:BXCO+9);if(m===3||m===11)p(u,Y+1,z-1,BXCO+6);p(u,Y+5,z,m%4===0?GLOW:S);p(u,Y+4,z+1,AIR);p(u,Y+3,z-2,BXCO+(i&1?1:2))}p.chest(170,Y+1,rmgBd(170)+2,4,2);
  for(const u of[-26,26]){p.box(u,1,30,u,5,30,LPOST);p(u,6,30,LHEAD+1)}}
const rmgT=thmAdd({k:'mega1',real:1,H:464,n:'真實比例・巨大工程',sn:'工程師參觀證',d:'343 公尺高的米約高架橋、地底 92 公尺的 ATLAS 偵測器、會抬船的福爾柯克輪，還有擋住大海的馬士朗防潮閘',in:'這裡的一切都是真實大小，北邊的大橋比艾菲爾鐵塔還高',R:740,G:RMGG,sp:[0,64,0,.15],fr:[0,54],fb:rdeC(2),pad:6,col:rmgCol,trees:rmgTrees,
 marks:[{k:'millau',n:'米約高架橋',h:'北邊最高的橋墩，走進去搭光柱上橋面',u:-171,w:-430,r:30,br:60,lod:2,a:[0,34],build:rmgMil},{k:'milmid',n:'米約高架橋的橋面',h:'離地 249 公尺，從橋墩裡的光柱上來，往東走到橋中央',u:0,w:-430,g:RMGG+RMGV,r:16,br:60,nf:1,lod:2,a:[-6,8,1],build:rmgMid},{k:'atlas',n:'大型強子對撞機 ATLAS',h:'西邊的大廳，搭光柱下到地底 92 公尺',u:-330,w:-60,r:44,br:190,lod:2,a:[0,34],build:rmgAtl},{k:'falkirk',n:'福爾柯克輪',h:'東邊的大轉輪；從山坡走上高架水道，可以走到輪子頂端',u:330,w:-40,r:44,br:154,lod:2,a:[-20,46],build:rmgFal},{k:'maesl',n:'馬士朗防潮閘',h:'南邊的水道；閘門頂端可以走到對岸',u:0,w:190,r:46,br:74,lod:2,a:[0,-34],build:rmgMae}],
 zone:(u,w)=>rmgCh(w)<4?'新水道':w>540?'水道南岸':w<-230?'塔恩河谷':u<-200&&w<60?'日內瓦近郊':u>200&&w<60?'福爾柯克':'工程師之路',loot:()=>[[BREAD,2,5,.7],[EMERALD,3,8,.6],[GINGOT,2,6,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]],
 onStamp(n,N){if(n===N){achieve('rmgall');if(survival())thmGive(DIAMOND,6);toast('歐洲的巨大工程全都走過了！六顆鑽石送給你',true)}},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#a8d0f0',0,0,120,72);R('#7aa860',0,60,120,12);R('#e8eef2',0,34,120,3);for(const x of[34,86]){R('#d4d8dc',x-3,37,6,27);R('#ffffff',x-1,8,2,26);g.strokeStyle='#ffffff';g.lineWidth=.7;for(let i=1;i<7;i++){g.beginPath();g.moveTo(x-i*4,34);g.lineTo(x,8+i*2);g.lineTo(x+i*4,34);g.stroke()}}R('#5a90c8',0,66,120,6)}});
rmgEx(rmgT,[{k:'_via',u:0,w:-430,br:346,lod:2,build:rmgVia},{k:'_gate',u:0,w:400,br:300,lod:2,build:p=>{rmgGate(p,1);rmgGate(p,-1)}}]);
ACHV.push(['rmgall','巨大工程師','走遍真實比例巨大工程的每個地標']);
/* ---------- 第二個世界 ---------- 地面 80。西：阿雷西博電波望遠鏡；東南：露天礦坑；西南：斗輪挖掘機；東北：沙漠裡的超大型望遠鏡 */
const RMNG=80,RMND=[-290,-100],RMNP=[280,235],RMNV=[250,-270];
const RMNRD=[rbvLn(3,[0,60,0],[-60,130,0],[-290,130,0],[-290,96,0]),rbvLn(3,[-60,130,0],[-160,240,0],[-230,276,0]),rbvLn(4,[0,60,0],[90,70,0],[140,52,0]),rbvLn(3,[0,60,0],[60,-60,0],[90,-150,0],[110,-300,6],[150,-392,24],[262,-404,46],[262,-346,59],[262,-330,60])];
const rmnH0=rbvMk({G:RMNG,H:224,R:740,far:36,dp:4,wt:()=>99,hl:[[-468,3,15,15,30,.9,0,3],[-112,3,15,15,30,.9,0,3],[250,-270,86,66,60,.95,1,4]],rd:RMNRD});
/* 露天礦坑：外緣半徑 165、深 75，每階高 15；坡道繞一圈多到坑底，坡度約 1:10 */
const RMNA=-2.1,rmnRp=t=>165-1.4*t-8;
function rmnPit(u,w){const x=u-RMNP[0],z=w-RMNP[1],d=Math.hypot(x,z);if(d>182)return null;const dd=d+N.b.n2(u/34,w/34)*7*(d>70?1:0);let h=0,t=2;if(dd<165){const k=Math.min(5,Math.floor((165-dd)/21)+1),in1=dd-(165-21*(k-1));h=-15*k+Math.max(0,Math.round(15+in1*3));if(h===-15*k)t=4}
  let a=Math.atan2(z,x)-RMNA;a=((a%6.2832)+6.2832)%6.2832;for(const q of[a,a+6.2832]){const s=q*10.9;if(s>75)continue;const c=d-rmnRp(s);if(Math.abs(c)<=11){h=-Math.round(s);t=c>9?5:1}else if(c>11&&c<18)h=Math.min(h===0&&d>165?0:Math.max(h,-Math.round(s)),Math.round(-s+(c-11)*3));else if(c<-11&&c>-17&&h>-s)h=Math.max(h,-Math.round(s))===h?Math.min(h,-Math.round(s)):h}
  if(d<56){h=-75;t=4}return[RMNG+clamp(h,-75,0),h>=0&&t!==1&&t!==5?0:t]}
/* 盤面：球面半徑 265、口徑 305、深約 49；底下留空間，可以走到盤子下面 */
const rmnDs=d=>Math.round(-49+265-Math.sqrt(265*265-d*d));
const rmnSd=(u,w)=>u>70&&w<-70+N.b.n2(u/60,w/60)*30;
const rmnKs=y=>[TERRA,TERRA+1,SANDSTONE,CSAND,STONE,BXCO+12,RSAND,STONE,TERRA+2,rdeC(2)][(y/4|0)%10];
function rmnCol(u,w,set){set(0,BEDROCK);const pd=Math.hypot(u-RMND[0],w-RMND[1]);if(pd<172){const G=RMNG;if(pd<=153){const s=G+rmnDs(pd),g=Math.max(4,s-6-(pd<120?2:0)),x=u-RMND[0],z=w-RMND[1];for(let y=1;y<g;y++)set(y,y>g-3?DIRT:STONE);set(g,GRASS);if(hash(u,5,w)<.18)set(g+1,TALLGRASS);if(rauMod(x,14)===0&&rauMod(z,14)===0)for(let y=g+1;y<s;y++)set(y,rdeC(1));set(s,rauMod(x,8)===0||rauMod(z,4)===0?rdeC(1):hash(u>>2,1,w>>2)<.12?CALCITE:BXCO);return}
    for(let y=1;y<G;y++)set(y,y>G-3?DIRT:STONE);if(pd>156&&pd<=160){set(G,rdeC(1));if(pd>159)set(G+1,BXPN+1)}else if(pd<=156)set(G,rdeC(2));else set(G,GRASS);return}
  const P=rmnPit(u,w);if(P&&P[1]!==0){const[h,t]=P;for(let y=1;y<h;y++)set(y,y>h-30?rmnKs(y+(N.b.n2(u/40,w/40)*4|0)):STONE);set(h,t===1?(hash(u,2,w)<.5?CSAND:SAND):t===5?CSAND:t===4?(hash(u>>1,2,w>>1)<.3?STONE:CSAND):rmnKs(h));if(t===5)set(h+1,COBBLE);return}
  const[h,t,wt,pl]=rmnH0(u,w),sd=rmnSd(u,w),top=h>=RMNG+58&&Math.abs(u-250)<90&&Math.abs(w+270)<70;for(let y=1;y<h;y++)set(y,sd?(hash(u>>1,y>>1,w>>1)<.3?TERRA:RSAND):y>h-3&&!t?DIRT:STONE);
  let sf=sd?(hash(u>>1,3,w>>1)<.2?TERRA:RSAND):GRASS;if(t===1&&!top)sf=hash(u,2,w)<.6?rdeC(2):SBRICK;else if(top)sf=hash(u,2,w)<.3?rdeC(1):CSAND;else if(P||pd>180&&Math.hypot(u-140,w-60)<34)sf=hash(u,2,w)<.4?SAND:CSAND;else if(Math.abs(u+230)<150&&Math.abs(w-345)<62)sf=hash(u>>1,2,w>>1)<.35?BXCO+12:DIRT;set(h,sf);if(sf===GRASS&&hash(u,51,w)<.13)set(h+1,TALLGRASS)}
function rmnTrees(u,w,put){const q=hash(u,7,w);if(q>.016)return;if(rmnSd(u,w)||rmnPit(u,w))return;const d=Math.hypot(u-RMND[0],w-RMND[1]);if(d<172)return;const[h,t,wt,pl]=rmnH0(u,w);if(t||pl<10||Math.abs(u+230)<154&&Math.abs(w-345)<66||Math.hypot(u-140,w-60)<38||Math.hypot(u+290,w-84)<34||Math.hypot(u,w-60)<26||Math.abs(u+290)<11&&w<-280&&w>-330||thmNear(rmnT,u,w,4)||RMNRD.some(L=>rdePl(L,u,w)[0]<7))return;if(d>300&&q>.004)return;rauTree(u,h,w,put,6+(hash(u,3,w)*6|0),4)}
/* ---------- 阿雷西博電波望遠鏡 ----------（2020 年倒塌前的樣子）
   實際：盤面口徑 305、深約 51；三座塔高 111、81、81，塔頂同高；接收平台在盤面上方約 150；方位臂長 93；圓頂直徑約 26。平台三角形邊長、線饋源長度憑記憶。
   遊戲：口徑 305、深 49；塔 111、81、81；平台底部離盤底 147；方位臂 93；圓頂直徑 26 */
const RMNTW=[[0,-205,0],[178,103,30],[-178,103,30]];
function rmnAre(p){const S=rdeC(1),W=BXCO,E=EIFF,PY=98;// p 的中心是盤面中心，y=0 是地面
  for(const[U,Z,g]of RMNTW){for(let y=g-2;y<=111;y++){const r=Math.round(6-3*(y-g)/(111-g));for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++){const A=Math.abs(a),C=Math.abs(c);if(A>2&&C>2||!(A===r&&C<=2||C===r&&A<=2||A===2&&C>=2||C===2&&A>=2))continue;p(U+a,y,Z+c,y%10===0?rdeC(2):S)}}for(let a=-4;a<=4;a++)for(let c=-4;c<=4;c++)if(a||c)p(U+a,111,Z+c,rdeC(2));for(let a=-4;a<=4;a++)for(const c of[-4,4]){p(U+a,112,Z+c,BXPN+1);p(U+c,112,Z+a,BXPN+1)}
    const L=Math.hypot(U,Z),nu=U/L,nz=Z/L,q=[nu*36,nz*36];for(const s of[-3,-1,1,3])rmgLn(p,[U+nz*s*.6,112,Z-nu*s*.6],[q[0]+nz*s*2,PY+10,q[1]-nu*s*2],0,rdeC(2));for(const s of[-2,2])rmgLn(p,[U+nz*s,111,Z-nu*s],[U+nu*78+nz*s*3,1,Z+nz*78-nu*s*3],0,rdeC(2));p.box(Math.round(U+nu*78)-5,0,Math.round(Z+nz*78)-5,Math.round(U+nu*78)+5,3,Math.round(Z+nz*78)+5,S)}
  // 三角形平台
  const V=RMNTW.map(([U,Z])=>{const L=Math.hypot(U,Z);return[U/L*38,Z/L*38]});for(let i=0;i<3;i++){const a=V[i],b=V[(i+1)%3];rmgTr(p,[a[0],PY+5,a[1]],[b[0],PY+5,b[1]],[5,2],[5,2],W,S,7);for(let t=0;t<=1;t+=.008)for(let k=-2;k<=2;k+=.7){const l=Math.hypot(b[0]-a[0],b[1]-a[1]),x=a[0]+(b[0]-a[0])*t+(b[1]-a[1])/l*k,z=a[1]+(b[1]-a[1])*t-(b[0]-a[0])/l*k;p(x,PY+10,z,E);p(x,PY,z,E)}}
  for(let r=0;r<3;r++){const a=V[r];for(let t=0;t<=1;t+=.02)for(let k=-2;k<=2;k++){const l=38;p(a[0]*(1-t)-a[1]/l*k,PY+10,a[1]*(1-t)+a[0]/l*k,E)}rmgLn(p,[a[0],PY,a[1]],[0,PY,0],0,W)}p.disc(0,PY+10,0,8,E);p.disc(0,PY-1,0,19,W,17);p.disc(0,PY-2,0,19,S,17);
  // 方位臂：上緣平、下緣是弧形
  for(let i=-46;i<=46;i++){const b=Math.round(PY-13+i*i/265);for(const w of[-4,4]){p(i,PY-3,w,W);p(i,b,w,W);if(i%6===0)for(let y=b;y<PY-3;y++)p(i,y,w,S);else{const f=((i%6)+6)%6/6,y=Math.round(b+(PY-3-b)*((Math.floor(i/6)&1)?f:1-f));p(i,y,w,S)}}if(i%6===0)for(let w=-3;w<=3;w++){p(i,PY-3,w,S);p(i,b,w,S)}}
  // 格里高利圓頂和線饋源
  const DY=PY-24,DU=22;for(let a=-13;a<=13;a++)for(let c=-13;c<=13;c++)for(let y=-13;y<=13;y++){const d=Math.hypot(a,y,c);if(d>13.2||d<=11.8)continue;if(y<-9&&Math.hypot(a,c)<7)continue;p(DU+a,DY+y,c,(Math.round(Math.atan2(c,a)*6)+(y>>1))%4===0?S:W)}p.box(DU-3,DY+13,-3,DU+3,PY-10,3,S);p.disc(DU,DY-8,0,8,rdeC(1),6);for(let y=PY-40;y<=PY-11;y++){p(-24,y,0,y%3?W:BXCO+4);if(y%6===0)for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])p(-24+a,y,c,S)}p.box(-27,PY-12,-3,-21,PY-10,3,S);
  // 空中走道：從東南塔的山丘走上平台
  {const a=[178*.93,103*.93],b=V[1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),nu=(b[1]-a[1])/L,nz=-(b[0]-a[0])/L;for(let t=0;t<=1.02;t+=.0025){const y=Math.round(31+(PY+10-31)*Math.min(1,t)-Math.sin(Math.min(1,t)*Math.PI)*5);for(let k=-1.6;k<=1.6;k+=.55){const x=a[0]+(b[0]-a[0])*t+nu*k,z=a[1]+(b[1]-a[1])*t+nz*k;p(x,y,z,E);if(t<.97&&Math.abs(k)>1.4)p(x,y+1,z,BXPN+1);else for(let v=1;v<=4;v++)if(t>.95||v>1)p(x,y+v,z,AIR)}}}
}
function rmnVis(p){// 遊客中心：盤面南緣的觀景平台；底下的樓梯通到盤子底下
  for(let u=-22;u<=22;u++)for(let w=-6;w<=10;w++){const e=Math.abs(u)===22||w===-6||w===10,f=Math.abs(u)===22?w:u;p(u,0,w,(u+w)&1?rdeC(1):CSAND);for(let y=1;y<=6;y++)p(u,y,w,e?(w===-6?(rauMod(u,5)===0?BXCO:GLASS):y>2&&y<5&&rauMod(f,4)<2?GLASS:hash(f>>1,y>>1,2)<.3?SANDSTONE:BXCO):AIR);p(u,7,w,rdeC(1));if(e)p(u,8,w,BXPN+1)}p.box(-2,1,10,2,4,10,AIR);p.box(-2,1,-6,2,4,-6,AIR);for(const u of[-14,0,14])p(u,6,2,GLOW);p.box(-16,1,1,-10,1,5,BXCO+7);rauDome(p,-13,2,3,2,1,BXCO);p.disc(12,1,3,3,rdeC(2));p.disc(12,2,3,3.4,BXCO,1.6);p(12,3,3,EIFF);p.chest(19,1,7,0,1);
  for(let y=1;y<=8;y++)p(-19,y,7,GLIFT);for(let u=-22;u<=22;u++)for(let w=-15;w<=-7;w++)p(u,0,w,rdeC(1));for(const u of[-24,24]){p.box(u,1,14,u,5,14,LPOST);p(u,6,14,LHEAD+1)}
  for(let i=0;i<=8;i++)for(let u=-34;u<=-31;u++){p(u,-i,-13-i,SBRICK);for(let y=1;y<=4+(i<4?3:0);y++)p(u,y-i,-13-i,AIR)}}
function rmnPlt(p){// 平台上的控制小屋
  p.box(-4,1,-4,4,4,4,BXCO);p.box(-3,1,-3,3,3,3,AIR);p.box(-1,1,4,1,3,4,AIR);p.box(-4,2,-2,-4,3,2,GLASS);p(0,4,0,GLOW);p.chest(-2,1,-2,1,2);p.box(1,1,-3,3,1,-3,BXCO+2);p(2,2,-3,GLASS)}
/* ---------- 斗輪挖掘機 Bagger 293 ----------
   實際：長 225、寬 46、高 96，斗輪直徑 21.6、18 個斗（斗數憑記憶）；各部分的位置照照片估計。遊戲：長 225、寬 47、高 96，斗輪直徑 21 */
function rmnBag(p){const Y=BXCO+6,S=rdeC(1),D=rdeC(2),W=BXCO,E=EIFF;// 履帶：三組，每組四條
  for(const[U,Z]of[[-14,-15],[-14,15],[17,0]])for(const s of[-7,-2,2,7])for(let u=-10;u<=10;u++)for(let y=1;y<=4;y++)for(let w=-1;w<=1;w++){if((y===1||y===4)&&Math.abs(u)===10)continue;p(U+u,y,Z+s+w,y===1||y===4||Math.abs(u)>=9?BXCO+3:w?(u%4===0?S:D):D)}
  for(const[U,Z]of[[-14,-15],[-14,15],[17,0]])p.box(U-6,5,Z-8,U+6,7,Z+8,Y);p.box(-20,8,-17,-8,9,17,Y);p.box(-18,8,-6,23,9,6,Y);
  // 轉盤和主機體
  p.disc(0,10,0,12,D);p.disc(0,11,0,13,S);p.disc(0,12,0,13,Y);p.box(-15,13,-11,20,13,11,E);for(const s of[-1,1]){rmgTr(p,[-14,20,s*9],[20,20,s*9],[7,1],[7,1],Y,Y,7);p.box(-15,14,s*12,20,14,s*12,BXPN+1)}p.box(-15,27,-11,20,27,11,E);for(let u=-15;u<=20;u+=5)p.box(u,28,-11,u,28,11,Y);
  p.box(2,14,-6,16,22,6,W);p.box(3,14,-5,15,21,5,AIR);for(let u=4;u<=14;u+=3)for(const w of[-6,6])p.box(u,17,w,u+1,19,w,GLASS);p.box(2,14,-1,2,16,1,AIR);p(9,21,0,GLOW);p.box(6,14,-4,12,17,-3,BXCO+7);
  // 斗輪臂和斗輪
  rmgTr(p,[-12,28,0],[-88,16,0],[5,5],[3,3],Y,Y,8);for(let u=-90;u<=-12;u++){const y=Math.round(28-12*(-12-u)/76)-3;for(let w=-1;w<=1;w++)p(u,y,w,E);p(u,y+1,-2,BXPN+1);p(u,y+1,2,BXPN+1);for(let w=-1;w<=1;w++)for(let k=1;k<=3;k++)p(u,y+k,w,AIR)}
  for(let a=-13;a<=13;a++)for(let y=-13;y<=13;y++){const d=Math.hypot(a,y),g=Math.atan2(y,a);for(let w=4;w<=8;w++){if(d<=9.6&&d>7.6)p(-97+a,12+y,w,Y);else if(d<=2.4)p(-97+a,12+y,w,D);else if(d<=8&&(w===4||w===8)&&Math.abs(Math.sin(g*4))<.3)p(-97+a,12+y,w,S);else if(d<=11&&d>9.6&&rauMod(Math.round(g*18/6.2832*3),3)<2)p(-97+a,12+y,w,w===4||w===8?D:S)}}p.box(-98,11,-3,-96,13,9,D);p.box(-97,12,-3,-88,16,-2,Y);p.box(-97,12,2,-88,17,3,Y);
  p.box(-90,14,-9,-84,18,-5,W);p.box(-89,15,-8,-85,17,-6,AIR);p.box(-90,15,-8,-90,17,-6,GLASS);p.box(-88,16,-9,-86,17,-9,GLASS);p.box(-87,14,-4,-84,14,-2,E);p.box(-86,15,-5,-85,17,-2,AIR);p(-87,18,-7,GLOW);
  // 兩支高塔和拉索、後面的配重臂
  for(const s of[-1,1]){rmgTr(p,[-8,28,s*8],[10,92,s*4],[2,2],[1,1],Y,Y,7);rmgTr(p,[18,28,s*8],[14,92,s*4],[2,2],[1,1],Y,Y,7)}p.box(6,92,-6,18,93,6,Y);p.box(7,94,-5,17,94,5,E);for(let a=-5;a<=5;a++){p(7,95,a,BXPN+1);p(17,95,a,BXPN+1);p(12+a,95,-5,BXPN+1);p(12+a,95,5,BXPN+1)}p(12,96,0,GLOW);
  for(const s of[-2,0,2]){rmgLn(p,[8,92,s],[-84,20,s*1.4],0,D);rmgLn(p,[8,92,s],[-52,26,s*1.4],0,D);rmgLn(p,[16,92,s],[58,46,s*2],0,D)}
  rmgTr(p,[16,34,0],[62,42,0],[5,6],[4,6],Y,Y,8);p.box(54,34,-9,68,46,9,D);p.box(55,35,-10,67,45,10,BXCO+3);for(let y=36;y<46;y+=3)p.box(53,y,-9,69,y,9,Y);
  // 卸料橋：伸到東邊，中間有一組履帶撐著
  rmgTr(p,[16,18,0],[76,20,0],[3,4],[3,4],Y,Y,8);rmgTr(p,[76,20,0],[116,30,0],[3,3],[2,2],Y,Y,8);for(let u=16;u<=116;u++){const y=Math.round(u<76?18+(u-16)/30:20+(u-76)/4)-2;for(let w=-1;w<=1;w++)p(u,y,w,BXCO+3)}p.box(114,14,-2,117,28,2,D);for(const s of[-7,7])for(let u=-9;u<=9;u++)for(let y=1;y<=4;y++)for(let w=-1;w<=1;w++)p(76+u,y,s+w,y===1||y===4||Math.abs(u)===9?BXCO+3:D);p.box(70,5,-8,82,6,8,Y);for(const s of[-5,5])p.box(74,7,s-1,78,17,s+1,Y);
  // 上去的路：樓梯到主機體，光柱到塔頂
  for(let i=0;i<13;i++){for(let w=13;w<=15;w++){p(-30+i,i+1,w+4,E);p(-30+i,i+2,w+4,AIR);p(-30+i,i+3,w+4,AIR);p(-30+i,i+4,w+4,AIR)}p(-30+i,i+2,16,BXPN+1);p(-30+i,i+2,20,BXPN+1)}p.box(-17,13,12,-13,13,19,E);p.box(-17,14,12,-13,16,19,AIR);for(let y=14;y<=94;y++)p(19,y,-9,GLIFT);p.box(12,94,-9,18,94,-5,E);p.box(16,95,-6,18,97,-4,AIR);p.box(18,27,-10,20,27,-8,E);p(19,27,-9,GLIFT);p(19,28,-10,Y);
  // 從上層甲板走進斗輪臂
  p.box(-15,14,-1,-15,16,1,AIR);for(let i=0;i<=11;i++){p.box(-1-i,14+i,-9,-1-i,14+i,-7,E);p.box(-1-i,15+i,-9,-1-i,17+i,-7,AIR)}p.box(-15,25,-9,-12,25,3,E);p.box(-15,26,-8,-13,29,3,AIR);p.box(-13,25,-1,-12,25,1,E);
  p.chest(14,14,3,0,1);p.chest(-88,15,-7,1,2);// 被挖的土坡
  for(let u=-122;u<=-100;u++)for(let w=-14;w<=22;w++){const t=Math.round((-102-u)*1.2+N.b.n2(u/6,w/6)*2);if(t>0&&Math.hypot(u+97,1)>12)for(let y=1;y<=Math.min(16,t);y++)p(u,y,w,rmnKs(y*2))}}
/* ---------- 巨型礦車 797F ----------
   實際：長 15.1、寬 9.75、車斗舉起時高 15.7、載重 363 公噸；空車高約 7.7、輪胎直徑約 4（憑記憶）。遊戲：長 15、寬 10、高 8、輪胎 4 */
function rmnTrk(p,U,V,Z,d,ld,sw){const q=(a,y,c,b)=>sw?p(U+c,V+y,Z+a*d,b):p(U+a*d,V+y,Z+c,b),bx=(a,y,c,a1,y1,c1,b)=>{for(let i=a;i<=a1;i++)for(let j=y;j<=y1;j++)for(let k=c;k<=c1;k++)q(i,j,k,b)},Y=BXCO+6,D=rdeC(2),T=BXCO+3;
  for(const a of[-4,4])for(const c of a<0?[-5,-4,-3,2,3,4]:[-5,-4,3,4])for(let x=-2;x<=1;x++)for(let y=0;y<=3;y++)if(!((x===-2||x===1)&&(y===0||y===3)))q(a+x,1+y,c,(x===-1||x===0)&&(y===1||y===2)&&(c===-5||c===4)?Y:T);bx(-6,2,-2,6,3,1,D);bx(5,2,-5,7,4,4,Y);bx(7,3,-3,7,4,2,D);bx(4,5,-5,7,5,4,Y);bx(4,6,1,6,7,4,Y);bx(5,6,2,5,7,3,AIR);q(6,7,2,GLASS);q(6,7,3,GLASS);q(5,7,4,GLASS);for(let c=-5;c<=0;c++)if(c!==-1)q(7,6,c,BXPN+1);
  for(let a=-7;a<=3;a++){const y=4+(a<-4?(-4-a>>1):0);for(let c=-5;c<=4;c++){q(a,y,c,Y);const e=c===-5||c===4||a===3;for(let v=y+1;v<=7;v++)q(a,v,c,e?Y:ld&&v<=6+(Math.abs(c)<3?1:0)?rmnKs(a*c+40):AIR)}}bx(3,8,-5,7,8,4,Y);if(!sw)for(let i=1;i<=5;i++)p(U+8*d,V+i,Z-1,LADDER,d>0?3:1);q(7,4,-4,GLOW);q(7,4,3,GLOW)}
/* ---------- 露天礦坑 ----------
   通用尺寸：每階高 15、運輸道坡度約 1:10（都是憑記憶的常見設計值，不是某一座真實礦場）。遊戲：外緣直徑 330、深 75、五階 */
function rmnShv(p,U,Z){// 電鏟：高約 20，估計
  const R=BXCO+4,D=rdeC(2),W=BXCO;for(const s of[-1,1])p.box(U-6,1,Z+s*5-1,U+6,3,Z+s*5+1,BXCO+3);p.disc(U,4,Z,5,D);p.box(U-10,5,Z-5,U+4,12,Z+5,W);p.box(U-10,5,Z-5,U+4,6,Z+5,R);p.box(U+3,9,Z+2,U+7,13,Z+5,W);p.box(U+7,11,Z+2,U+7,12,Z+5,GLASS);for(const s of[-1,1]){rmgLn(p,[U+4,6,Z+s*2],[U+19,20,Z+s],1,R);rmgLn(p,[U-3,12,Z+s*3],[U+1,19,Z+s*2],0,D);rmgLn(p,[U+1,19,Z+s*2],[U+19,21,Z+s],0,D)}rmgLn(p,[U+8,13,Z],[U+21,6,Z],1,D);p.box(U+19,2,Z-2,U+23,6,Z+2,R);p.box(U+20,3,Z-1,U+23,6,Z+1,AIR);rmgLn(p,[U+20,20,Z],[U+21,7,Z],0,D)}
function rmnPitB(p){rmnShv(p,-6,-18);rmnTrk(p,24,0,-16,1,1,0);rmnTrk(p,-26,0,14,-1,0,0);// 電鏟挖的岩堆
  for(let a=-14;a<=14;a++)for(let c=-9;c<=9;c++){const h=Math.round(9-Math.hypot(a*.62,c)+hash(a>>1,1,c>>1)*2);for(let y=1;y<=h;y++)if(!(a>8&&c<0&&y<4))p(a+4,y,c-34,rmnKs((a>>2)*4+y*3+40))}
  for(const[a,c]of[[-30,-24],[34,18],[0,36]]){p.box(a-1,1,c-1,a+1,1,c+1,BXCO+6);p.box(a,2,c,a,8,c,LPOST);p.box(a-1,9,c,a+1,9,c,GLOW)}p.box(14,1,24,22,4,29,BXCO+6);p.box(15,1,25,21,3,28,AIR);p.box(17,1,24,18,2,24,AIR);p(18,4,26,GLOW);p.box(20,2,24,21,2,24,GLASS);p.chest(20,1,27,0,2)}
function rmnShow(p){rmnTrk(p,0,0,0,1,0,0);p.box(-10,0,-8,10,0,7,rdeC(1));p.chest(5,6,-4,5,1);// 旁邊放一個輪胎，讓人站著比大小
  for(let a=-2;a<=2;a++)for(let y=0;y<=4;y++){const d=Math.hypot(a,y-2);if(d<=2.4&&d>.9)p(-4+a,1+y,11,BXCO+3)}p.box(-6,0,10,-2,0,12,rdeC(1));for(const[a,k]of[[4,4],[7,9]]){p.box(a,1,11,a+1,1,14,BXCO+k);p.box(a,2,12,a+1,2,13,GLASS)}for(const u of[-14,14]){p.box(u,1,-8,u,5,-8,LPOST);p(u,6,-8,LHEAD+1)}}
/* ---------- 超大型望遠鏡 VLT ----------
   實際：四座望遠鏡主鏡直徑 8.2，四座輔助望遠鏡 1.8（圓頂高 6.3、寬 3.9）；圓頂建築設計圖約 35 高 35 寬（含底座）、觀測口寬約 12；四座的相對位置和圓筒直徑 29 憑記憶。
   遊戲：圓筒直徑 29、高 30，主鏡直徑 9，輔助望遠鏡高 6、寬 5；相對位置照 1:1 */
const RMNUT=[[-58,48,2],[-33,-2,0],[-3,-38,0],[55,-17,2]];
function rmnUt(p,U,Z,op){const q=rauOff(p,U,Z),W=BXCO,S=rdeC(1),D=rdeC(2),M=IRONBLK;for(let y=0;y<=29;y++)for(let a=-15;a<=15;a++)for(let c=-15;c<=15;c++){const d=Math.hypot(a,c);if(d>14.8)continue;const sh=d>13.5,sl=c>0&&Math.abs(a)<=5&&y>9;if(y===0){q(a,y,c,D);continue}if(y===29){if(!sl||c<-2)q(a,y,c,(a&3)===0?S:M);continue}if(!sh){q(a,y,c,y===8&&d>10?EIFF:AIR);continue}const i=Math.round(Math.atan2(c,a)*14);if(sl){if(op<2&&c>0)q(a,y,c,y%5===0?S:M);continue}q(a,y,c,y<9?(y===8?D:W):y%10===9?S:rauMod(i,11)===0?D:y>13&&y<18&&rauMod(i,11)<6?(y&1?S:D):M)}
  q.box(-2,1,13,2,4,15,AIR);for(let y=9;y<=29;y++)for(const s of[-6,6])q.box(s,y,12,s,y,15,S);
  // 叉式支架、主鏡、鏡筒桁架、副鏡
  q.disc(0,1,0,8,S);q.disc(0,2,0,7,D);for(const s of[-1,1]){q.box(s*8-1,2,-3,s*8+1,12,3,BXCO+9);q.disc(s*8,12,0,2,BXCO+9)}const t=.62,ax=(l,r,g)=>{const y=Math.sin(t)*l+Math.cos(g)*r*Math.cos(t),z=Math.cos(t)*l-Math.cos(g)*r*Math.sin(t);return[Math.sin(g)*r,12+y,z]};
  for(let r=0;r<=5.2;r+=.5)for(let g=0;g<6.283;g+=.1){const a=ax(-3+r*r*.02,r,g);q(...a,r>4.6?W:r<.8?D:PICE);const b=ax(-4,r,g);q(...b,D)}for(const l of[0,10])for(let g=0;g<6.283;g+=.06)q(...ax(l,5.6,g),W);for(let i=0;i<8;i++){const g=i*Math.PI/4;rmgLn(q,ax(0,5.6,g),ax(10,5.6,g+(i&1?.39:-.39)),0,W)}for(let i=0;i<4;i++)rmgLn(q,ax(10,5.6,i*Math.PI/2),ax(10,1,i*Math.PI/2),0,S);for(let r=0;r<1.3;r+=.5)for(let g=0;g<6.283;g+=.5)q(...ax(10,r,g),BXCO+3);
  for(let y=1;y<=8;y++)q(-11,y,-6,GLIFT);q(-11,8,-5,EIFF);for(const[a,c]of[[-9,9],[9,9],[-9,-9],[9,-9]])q(a,7,c,GLOW);q.box(-19,0,-4,-14,5,4,W);q.box(-18,1,-3,-15,4,3,AIR);q.box(-17,1,4,-16,3,4,AIR);q(-17,5,0,GLOW)}
function rmnVlt(p){for(const[u,w,o]of RMNUT)rmnUt(p,u,w,o);// 輔助望遠鏡和軌道
  for(const w of[18,30])for(let u=-34;u<=62;u++){p(u,0,w-1,EIFF);p(u,0,w+1,EIFF)}for(const u of[-20,14,44])for(let w=10;w<=44;w++){p(u-1,0,w,EIFF);p(u+1,0,w,EIFF)}for(const[u,w,o]of[[-20,18,1],[14,30,0],[44,18,1],[44,38,0]]){p.box(u-2,0,w-2,u+2,1,w+2,BXCO);p.disc(u,2,w,2,BXCO);p.disc(u,3,w,2,BXCO,1);if(o){for(const c of[-2,2])p.disc(u,4,w+c*1.4,1,BXCO);p.box(u,3,w,u,6,w,BXCO+9);p.disc(u,6,w,1,PICE)}else{p.disc(u,4,w,2,BXCO,1);p.disc(u,5,w,2,BXCO);p.disc(u,6,w,1,BXCO)}}
  // 干涉實驗室和控制大樓
  p.box(-12,0,2,38,3,9,rdeC(1));p.box(-11,1,3,37,2,8,AIR);p.box(-12,1,5,-12,2,6,AIR);for(let u=-8;u<=34;u++){p(u,1,7,EIFF);if(u%9===0)p(u,3,5,GLOW)}for(const u of[2,14,26])p.box(u,1,8,u+3,2,8,BXCO+8);p.chest(35,1,4,0,2);
  for(let u=60;u<=80;u++)for(let w=24;w<=36;w++){const e=u===60||u===80||w===24||w===36;p(u,0,w,rdeC(2));for(let y=1;y<=5;y++)p(u,y,w,e?(y>1&&y<4&&(u+w)%3?GLASS:BXCO):AIR);p(u,6,w,rdeC(1))}p.box(60,1,29,60,3,31,AIR);p(70,5,30,GLOW);for(let u=64;u<=76;u+=4){p.box(u,1,27,u+1,1,27,rauW);p(u,2,27,BXCO+9);p(u+1,2,27,BXCO+9)}p.chest(78,1,34,0,1);p.chest(-42,1,48,1,1)}
const rmnT=thmAdd({k:'mega2',real:1,H:224,n:'真實比例・巨大機器',sn:'探險隊識別證',d:'口徑 305 公尺的阿雷西博電波望遠鏡（倒塌前的樣子）、225 公尺長的挖掘機、露天礦坑和巨型礦車，還有沙漠高原上的四座大望遠鏡',in:'這裡的一切都是真實大小，西邊是像湖一樣大的電波望遠鏡',R:740,G:RMNG,sp:[0,64,0,.1],fr:[0,54],fb:BXCO+6,pad:6,col:rmnCol,trees:rmnTrees,
 marks:[{k:'arecibo',n:'阿雷西博電波望遠鏡',h:'西邊的大盤子，遊客中心旁邊的樓梯可以走到盤子底下',u:-290,w:82,r:34,br:60,lod:2,a:[0,16],build:rmnVis},{k:'arectop',n:'阿雷西博的接收平台',h:'從東南邊的塔走空中走道，懸在盤面上方 150 公尺',u:-290,w:-100,g:RMNG+108,r:12,br:44,nf:1,lod:2,a:[0,6,1],build:rmnPlt},{k:'bagger',n:'斗輪挖掘機',h:'西南邊的黃色巨獸，長 225 公尺，走樓梯上得去',u:-230,w:345,r:60,br:134,lod:2,a:[0,-58],build:rmnBag},{k:'truck',n:'巨型礦車',h:'礦坑邊緣，輪胎比兩個人還高，爬梯子上駕駛台',u:140,w:60,r:22,br:26,lod:2,a:[14,8],build:rmnShow},{k:'pit',n:'露天礦坑',h:'沿著運輸道繞一圈，往下走 75 公尺到坑底',u:RMNP[0],w:RMNP[1],g:RMNG-75,r:50,br:60,lod:2,a:[10,8],build:rmnPitB},{k:'vlt',n:'超大型望遠鏡',h:'東北邊沙漠的山頂，四座巨大的銀色圓筒',u:RMNV[0],w:RMNV[1],g:RMNG+60,r:80,br:100,lod:2,a:[12,-56],build:rmnVlt}],
 zone:(u,w)=>Math.hypot(u-RMND[0],w-RMND[1])<175?'阿雷西博':Math.hypot(u-RMNP[0],w-RMNP[1])<170?'露天礦坑':rmnSd(u,w)?'帕瑞納山沙漠':u<-60&&w>240?'褐煤礦場':'探險基地',loot:()=>[[BREAD,2,5,.7],[EMERALD,3,8,.6],[IINGOT,2,6,.6],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]],
 onStamp(n,N){if(n===N){achieve('rmnall');if(survival())thmGive(DIAMOND,6);toast('最巨大的機器全都看過了！六顆鑽石送給你',true)}},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#9cc8f0',0,0,120,72);R('#5a8a48',0,48,120,24);g.fillStyle='#e8ecee';g.beginPath();g.ellipse(60,52,52,12,0,0,7);g.fill();g.fillStyle='#c4ccd2';g.beginPath();g.ellipse(60,55,42,8,0,0,7);g.fill();for(const x of[8,60,110])R('#d8d8d4',x-1,12,3,38);g.strokeStyle='#606468';g.beginPath();g.moveTo(8,12);g.lineTo(50,20);g.moveTo(110,12);g.lineTo(70,20);g.moveTo(60,12);g.lineTo(60,20);g.stroke();R('#f4f6f8',46,20,28,3);R('#f4f6f8',44,23,32,2);g.fillStyle='#ffffff';g.beginPath();g.arc(67,29,5,0,7);g.fill()}});
rmgEx(rmnT,[{k:'_are',u:RMND[0],w:RMND[1],br:300,lod:2,build:rmnAre},{k:'_haul',u:RMNP[0],w:RMNP[1],br:170,lod:2,build:rmnHaul}]);
/* 坡道上正在開的礦車、坑邊的護欄燈 */
function rmnHaul(p){for(const s of[9,33,56]){const a=s/10.9+RMNA,r=rmnRp(s),u=Math.round(Math.cos(a)*r),w=Math.round(Math.sin(a)*r),h=rmnPit(RMNP[0]+u,RMNP[1]+w)[0]-RMNG,sw=Math.abs(Math.cos(a))>.7;rmnTrk(p,u,h,w,1,1,sw)}for(let i=0;i<40;i++){const a=i/40*6.283,u=Math.round(Math.cos(a)*174),w=Math.round(Math.sin(a)*174);if(Math.abs(rmnRp(0)-165)>9||Math.abs(a+RMNA)>.3){p(u,1,w,rdeC(1));p(u,2,w,BXCO+(i&1?4:0))}}}
ACHV.push(['rmnall','大機器迷','走遍真實比例巨大機器的每個地標']);
