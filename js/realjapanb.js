'use strict';
/* 真實比例：沖繩（okinawa1）、日光與東京（nikko1）。1 格 = 1 公尺，地面 G=12。
   建築零件用 nippon.js 的 ja*、realchina.js 的 rcn*、realkorea.js 的 rko* */
const RJG=12;let rjbAT=null,rjbBT=null;
/* 琉球石灰岩：淺灰和米白混在一起 */
const rjbLs=(u,y,w)=>{const a=hash(u>>1,y>>1,w>>1),b=hash(u,y,w);return a<.42?BXCO+1:a<.72?CALCITE:b<.4?STONE:b<.7?SANDSTONE:BXCO+1},
 RJOR={k:TERRA+2,k2:TERRA+2,r:BXCO,un:JAR,ed:TERRA+2,gb:JAR,pw:1.2,uw:3};
/* 沿著一圈點畫出彎彎的石牆：每個點是 [u,w,牆頂高]，底下補到 yb */
function rjbWal(p,pts,yb,th,o={}){const n=pts.length,m=o.open?n-1:n,at=i=>pts[o.open?Math.max(0,Math.min(n-1,i)):(i+n)%n],cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
 for(let i=0;i<m;i++){const A=at(i-1),B=at(i),C=at(i+1),D=at(i+2),L=Math.hypot(C[0]-B[0],C[1]-B[1])*1.6|0;for(let s=0;s<=L;s++){const t=s/L,u=cr(A[0],B[0],C[0],D[0],t),w=cr(A[1],B[1],C[1],D[1],t),H1=Math.round(B[2]+(C[2]-B[2])*t);for(let a=-th;a<=th;a++)for(let c=-th;c<=th;c++){const d=Math.hypot(a,c);if(d>th+.2)continue;const U=Math.round(u+a),W=Math.round(w+c);p.box(U,yb,W,U,H1-1,W,0);for(let y=yb;y<H1;y++)p(U,y,W,rjbLs(U,y,W));p(U,H1,W,d>th-.9?rjbLs(U,H1,W):AIR)}}}}
/* 拱門：把牆挖開，面向 +w */
const rjbArc=(q,U,W,a,h,dp)=>{for(let u=-a-1;u<=a+1;u++)for(let w=-dp;w<=dp;w++)for(let y=0;y<=h+1;y++){const k=Math.abs(u)<=a&&y>0&&(y<h||Math.abs(u)<a&&y===h);if(k)q(U+u,y,W+w,AIR);else if(Math.abs(w)===dp&&y&&y<=h+1&&Math.abs(u)>=a)q(U+u,y,W+w,CALCITE)}for(let u=-a;u<=a;u++)for(let w=-dp;w<=dp;w++)q(U+u,0,W+w,SBRICK)};
/* 石獅：s 朝前。一對站在門口 */
const rjbSh=(q,u,y,w,k=RSAND)=>{q.box(u-1,y,w-1,u+1,y,w+1,CALCITE);q.box(u-1,y+1,w-1,u+1,y+2,w,k);q(u-1,y+1,w+1,k);q(u+1,y+1,w+1,k);q.box(u-1,y+3,w-1,u+1,y+4,w+1,k);q(u-1,y+5,w-1,k);q(u+1,y+5,w-1,k);q(u,y+3,w+2,BXCO);q(u,y+4,w+2,k);q(u-1,y+4,w+1,JAK);q(u+1,y+4,w+1,JAK);q(u,y+3,w-2,k);q(u,y+4,w-2,k)};
/* 小石獅：一格，放在屋頂上 */
/* ---- 地形 ---- */
const RJSH=[0,-215],RJSM=[0,-58],RJNK=[380,-260],RJVL=[-330,-60],RJAQ=[-330,262],RJBE=[120,322],RJMZ=[420,300];
const RJAL=[[0,-250,170,16],[380,-280,230,52],[-120,-480,300,58],[250,-560,280,66],[-430,-420,260,50],[620,-60,220,46],[-660,-150,200,44]];
const RJAR=[[0,30,0,-70,5,5],[0,30,0,300,4,9],[-330,30,430,30,4,9],[-330,30,-330,-40,3,12],[-330,30,-330,300,4,9],[380,30,380,-190,4,10],[0,300,120,300,4,12],[420,30,420,262,4,9]];
const rjbCs=(u,w)=>{const c=318+N.a.n2(u/50,3)*9+(u>330&&u<520?14:0);return w-c};
/* 種類：0 草地、1 街區、2 紅瓦聚落、3 樹林、4 海、5 石板、7 岩石、9 柏油、10 泥土、12 白沙 */
const rjbAM=new Map();function rjbA(u,w){const key=(u+2000)*8192+w+2000;let c=rjbAM.get(key);if(c)return c;let h=0,t=0;for(const[a,b,r,H0]of RJAL){const d=((u-a)**2+(w-b)**2)/(r*r);if(d<1)h=Math.max(h,H0*(1-d)**1.5)}const R=Math.hypot(u,w);if(R>700&&w<200)h=Math.max(h,sm(700,840,R)*(26+N.b.n2(u/70,w/70)*16));
 if(h>1){t=3;h+=(N.b.n2(u/50,w/50)*5+N.c.n2(u/22,w/22)*2)*Math.min(1,h/25)}h=thmFlat(rjbAT,u,w,h+RJG,38);const near=rjbAT.all.some(m=>!m.nf&&Math.hypot(u-m.u,w-m.w)<=m.r);if(h<RJG+1.2&&t===3)t=0;
 if(Math.abs(u)<=5&&w<=-70&&w>=-134){t=5;h=RJG+14*clamp((-70-w)/52,0,1)}
 const d=rjbCs(u,w),cl=sm(330,365,u)*(1-sm(490,525,u));if(cl>0&&w>210){// 萬座毛：20 公尺高的珊瑚礁台地，南邊直直掉進海裡
  if(d<=0){h=RJG+20*cl*sm(212,250,w);t=d>-3?7:0}else{h=RJG-8;t=4}}
 else if(!near||t===3){if(d>0){h=RJG-1-Math.min(8,d<95?Math.min(3.4,d/9)+N.c.n2(u/13,w/13)*.9:3.4+(d-95)/4);h=Math.min(RJG-1.6,h);if(d<8)h=RJG-1;t=d<8?12:4}else if(d>-26&&h<RJG+3){t=12;h=RJG}}
 else if(near&&d>0&&w>RJBE[1]+30){}
 if(t===0&&!near&&h<=RJG+.8||t===0&&near){let r=-1;for(const[a,b,x1,y1,q,k]of RJAR){const l=(x1-a)**2+(y1-b)**2,f=clamp(((u-a)*(x1-a)+(w-b)*(y1-b))/l,0,1);if(Math.hypot(u-a-f*(x1-a),w-b-f*(y1-b))<=q+.4){r=k;break}}if(r>=0)t=r;else if(!near){if(u>-500&&u<-160&&w>-180&&w<20)t=2;else if(u>-150&&u<300&&w>-10&&w<270||u<-160&&u>-560&&w>40&&w<200)t=1}}
 c=[clamp(Math.round(h),3,110),t];if(rjbAM.size>300000)rjbAM.clear();rjbAM.set(key,c);return c}
const rjbAL=rkoLots(rjbA,()=>rjbAT);
/* 紅瓦聚落：珊瑚石矮牆、福木、紅瓦白灰的平房，屋頂上有小石獅 */
function rjbHut(u,w,set){const PU=44,PW=40,x=rkoMod(u,PU),z=rkoMod(w,PW),G=RJG;if(rkoFv||x<5||z<5){set(G,rkoFv||hash(u,2,w)<.8?SANDSTONE:SAND);return}const j=x<24?0:1,a=j?PU-1-x:x-5,b=z-5,U=u-(x-5)+j*20,W=w-b,q=hash(U,5,W);// 每戶 19×35，前面是院子
 if(j&&a>18)return;if(b===17){set(G,GRASS);set(G+1,rjbLs(u,1,w));return}const f=b>17?b-18:b,V=W+(b>17?18:0),e=a===0||f===0||f===16||a>18;if(a>18){set(G,GRASS);return}
 if(!rjbAL(2)(U,V,18,16)||hash(U,6,V)<.05){set(G,GRASS);if(hash(u,9,w)<.2)set(G+1,TALLGRASS);return}
 if(e){if(a===0&&(f===12||f===13)){set(G,SANDSTONE);return}set(G,GRASS);const r=hash(u,1,w);set(G+1,rjbLs(u,1,w));if(r<.7)set(G+2,rjbLs(u,2,w));if(r>.86){set(G+2,BUSH)}return}
 const A=a-3,B=f-1,d=Math.min(A,13-A,B,9-B);if(d<0){set(G,SANDSTONE);if(a===2&&f===15||a===17&&f>10){for(let y=1;y<6;y++)set(G+y,y<3?LOG:LEAVES)}return}
 const r=hash(U,8,V),y=G+4+Math.min(4,Math.round(d*.8));set(y,(A%3===1||B%3===1)&&d<4&&hash(A,3,B)<.75?TERRA+1:TERRA+2);if(d>0&&d<4)set(y-1,d===1?JAP:TERRA+2);if(d===4)set(y+1,A===6&&r<.6?RSAND:BXCO);if(!d)return;set(G,BXCO+1);if(d>1){set(G+1,0);set(G,TATAM);if(d===3&&A%4===2)set(G+3,CHOJI);return}
 const fr=B===8;for(let k=1;k<4;k++)set(G+k,fr?(A%4===1?BXWD+8:k===3?JAP:A===6||A===7?AIR:A%4===3?SHOJI:JAP):A%4===1?BXWD+8:k===2&&(A+B)%4===3?SHOJI:BXWD+9)}

function rjbAcol(u,w,set){const G=RJG,[h,t]=rjbA(u,w),q=hash(u,71,w);set(0,BEDROCK);const rk=w>212&&h>G+1&&u>320&&u<530;for(let y=1;y<h;y++)set(y,rk&&y>G-9?(hash(u>>1,y>>1,w>>1)<.5?BXCO+1:hash(u,y,w)<.5?STONE:COBBLE):y>h-4?(t===4||t===12?SANDSTONE:DIRT):STONE);
 set(h,[GRASS,0,0,GRASS,SANDSTONE,q<.3?CALCITE:SBRICK,0,q<.5?BXCO+1:STONE,0,ROAD,q<.3?DIRT:SANDSTONE,0,SAND][t]||GRASS);
 if(t===4){for(let y=h+1;y<G;y++)set(y,WATER);if(rkoFv)return;// 珊瑚
  const dp=G-1-h,k=N.c.n2(u/11,w/11);if(dp>=2&&k>.12&&q<.3){const c=CORAL+(hash(u>>1,3,w>>1)*3|0);set(h+1,c);if(q<.12&&dp>2)set(h+2,q<.05&&dp>3?CORAL+(q*100|0)%3:CFAN+(q*100|0)%3)}else if(dp>=2&&q>.95)set(h+1,CFAN+(q*900|0)%3);else if(dp>5&&q>.9)set(h+1,KELP);return}
 if(t===1){rkoCity(u,w,set,G,rjbAL(1),{h:.8});return}if(t===2){rjbHut(u,w,set);return}if(t===9){if(rkoMod(u+w,6)<3&&(Math.abs(w-30)<.5||Math.abs(u)<.5&&w>40||Math.abs(u+330)<.5&&w>40))set(h,ROADL);return}
 if(t===12){if(q<.004)set(h+1,CORAL+1);return}if(t===5||t===10||t===7||thmNear(rjbAT,u,w,0))return;if(rk){if(q<.12)set(h+1,TALLGRASS);return}
 if(q<(t===3?.16:.07))set(h+1,q<.03?FERN:TALLGRASS);else if(q<(t===3?.24:.08))set(h+1,q<.2?BUSH:BUSH_R);else if(t===0&&q>.992)set(h+1,WFL)}
/* 椰子樹、福木、榕樹 */
const rjbPalm=(put,u,h,w,th,k=0)=>{const bx=k<.5?1:-1;let x=u;for(let y=1;y<=th;y++){if(y===(th*.5|0))x+=bx;put(x,h+y,w,LOG,1)}for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]])for(let i=1;i<=3;i++)put(x+a*i,h+th+(i<2?1:i<3?1:0),w+b*i,LEAVES);put(x,h+th+1,w,LEAVES);put(x+1,h+th,w,LOG)};
function rjbAtree(u,w,put){const q=hash(u,7,w);if(q>.03)return;const[h,t]=rjbA(u,w);if(thmNear(rjbAT,u,w,5))return;const v=hash(u,3,w);if(t===12&&q<.0045&&rjbCs(u,w)<-6)return rjbPalm(put,u,h,w,7+(v*4|0),v);if(t!==0&&t!==3||q>(t===3?.026:.004)||w>210&&u>320&&u<530)return;for(const[a,b]of[[4,0],[-4,0],[0,4],[0,-4]]){const k=rjbA(u+a,w+b)[1];if(k!==0&&k!==3)return}const k=hash(u,11,w);if(k<.2)return rjbPalm(put,u,h,w,7+(v*4|0),v);jaSak(put,u,h,w,4+(v*4|0),k<.9?LEAVES:k<.95?PINKLEAF:PINE)}

const RJAB={
 // 守禮門：四根柱子、雙層紅瓦，匾額寫著「守禮之邦」
 shrm(p){const q=jaQ(p,0,0,0);for(let u=-9;u<=9;u++)for(let w=-6;w<=6;w++)q(u,0,w,rkoBox(u,w,8,5)>0?SBRICK:CALCITE);for(const u of[-4,-2,2,4])for(const w of u%4?[0]:[-2,0,2]){q(u,1,w,CALCITE);q.box(u,2,w,u,5,w,JAR)}for(let u=-4;u<=4;u++){q(u,4,0,JAR);q(u,5,0,u%2?GOLDL:JAR)}for(const u of[-3,3])for(let y=1;y<4;y++)q(u,y,0,AIR);
  rcnRoof(q,5,6,4,1,{...RJOR,ia:4,ib:1,lift:1,uw:2});q.box(-4,6,-1,4,6,1,JAR);q.box(-2,6,1,2,6,2,JAK);ncPic(q,-1,6,3,['g.g'],{g:GOLDL});jaRoof(q,5,3,7,{h:2,g:3,k:TERRA+2,e:BXCO,w:JAR});for(const s of[-1,1])rjbSh(q,s*8,0,5);p.chest(6,1,-4,5,0)},
 // 首里城：石灰岩城牆、歡會門、奉神門、紅白條紋的御庭、正殿 29×17×18，兩旁是北殿和南殿
 shuri(p){const q=jaQ(p,0,0,0);for(let u=-74;u<=74;u++)for(let w=-74;w<=70;w++)if(Math.hypot(u,w)<74)q(u,0,w,hash(u,3,w)<.12?CALCITE:Math.abs(u)<24&&w<42?SANDSTONE:w>42&&Math.abs(u)<7?SBRICK:GRASS);
  const pts=[];for(let i=0;i<14;i++){const a=i/14*6.283,r=72+7*Math.sin(a*5+1);pts.push([Math.cos(a)*r,Math.sin(a)*r,i%2?6:5])}rjbWal(q,pts,-15,2);
  // 歡會門：石拱門上面一座木造門樓
  for(let u=-9;u<=9;u++)for(let w=68;w<=78;w++)for(let y=-6;y<=6;y++)q(u,y,w,y===6&&rkoBox(u,w-73,9,5)<0?SBRICK:rjbLs(u,y,w));rjbArc(q,0,73,2,4,5);q.box(-7,7,69,7,9,77,AIR);{const g=jaQ(q,0,6,73);jaHall(g,6,3,3,{p:JAR,k:TERRA+2,e:BXCO,w:JAR,d:1,bk:1,ov:2,r:3,g:4,gw:JAR})}for(const s of[-1,1])rjbSh(q,s*5,0,80,CALCITE);for(let w=79;w<=84;w++)q.box(-3,0,w,3,0,w,SBRICK);
  // 御庭
  for(let u=-22;u<=22;u++)for(let w=-10;w<=36;w++)q(u,0,w,Math.abs(u)<2?SBRICK:rkoMod(u,5)===0?CALCITE:TERRA+2);
  const HR=(U,W,r,a,b,o)=>{const g=jaQ(q,U,1,W,r);g.box(-a-1,-1,-b-1,a+1,0,b+1,CALCITE);rcnHall(g,{a,b,h:5,xs:[3,a],zs:[b],po:0,doors:[0],door:2,c:JAR,wl:JAR,dr:JAR,lt:SHOJI,b1:JAR,b2:GOLDL,b3:JAR,fl:JAP,ov:3,rh:4,roof:{...RJOR,g:a-2},...o});return g};
  {const n=HR(-31,13,3,15,5,{doors:[-8,0,8]});n.chest(10,1,-3,5,1);const s=HR(31,13,1,15,5,{c:RKWD,wl:BXWD+9,dr:BXWD+9,b1:RKWD,b2:RKWD,b3:RKWD,roof:{...RJOR,un:RKWD,g:13}});for(let u=-12;u<=12;u+=4)s.box(u,1,-3,u,1,-2,JAP)}
  // 奉神門：三個門洞
  {const g=HR(0,43,0,20,4,{h:5,xs:[3,9,14,20],empty:1,back:1,doors:[-11,0,11],door:2,rh:4});for(const x of[-11,0,11])g.box(x-2,1,-4,x+2,3,4,AIR);for(let w=48;w<=52;w++)q.box(-3,0,w,3,0,w,SBRICK)}
  // 正殿
  const z=jaQ(q,0,2,-26);z.box(-19,-1,-13,19,0,14,CALCITE);for(let u=-19;u<=19;u++)for(const w of[-13,14])if(Math.abs(u)>5||w<0)z(u,1,w,BXWA+1);for(let w=-13;w<=14;w++)for(const u of[-19,19])z(u,1,w,BXWA+1);
  for(let i=0;i<2;i++)for(let u=-4-i;u<=4+i;u++)z.st(u,-i,15+i,BXST+1,3);
  rcnHall(z,{a:14,b:8,h:5,xs:[3,7,11,14],zs:[8,3],po:2,doors:[0],door:2,c:JAR,wl:JAR,dr:JAR,lt:SHOJI,b1:JAR,b2:GOLDL,b3:JAR,fl:JAP,ov:3,d:{in:1,sk:2,h2:2},rh:6,roof:{...RJOR,g:9}});
  for(let u=-11;u<=11;u++)if(Math.abs(u)>1)z(u,7,8,u%2?SHOJI:JAR);for(let u=-6;u<=6;u++){const h=Math.round(4*Math.pow(Math.cos(u/6.4*Math.PI/2),1.3));for(let w=7;w<=12;w++)z(u,7+h,w,TERRA+2);for(let y=6;y<7+h;y++)z(u,y,11,Math.abs(u)<2&&y===8?GOLDL:(u+y)%3===0?GOLDL:JAR);z(u,8+h,12,BXCO)}for(const s of[-6,-3,3,6])z.box(s,1,11,s,6,11,JAR);
  // 屋脊上三個龍頭、台階旁的大龍柱（約 4 公尺）
  for(const x of[-9,0,9]){z.box(x,16,0,x,18,0,JAV);z(x,17,1,GOLDL);z(x-1,18,0,GOLDL);z(x+1,18,0,GOLDL)}for(const s of[-1,1]){z.box(s*7,-1,16,s*7,2,16,BXCO+1);z(s*7,3,16,CALCITE);z(s*7,3,17,BXCO+1);z.box(s*6,1,14,s*6,2,14,BXCO+1)}
  // 御差床：國王的寶座
  z.box(-4,1,-6,4,1,-3,JAR);z.box(-2,2,-6,2,2,-5,GOLDL);z(0,3,-6,GOLDL);for(const u of[-4,4])z.box(u,2,-3,u,4,-3,(GOLDL));z.box(-3,3,-7,3,4,-7,BXCO+9);z(0,4,-6,GLOW);z.chest(8,1,-4,5,2);z.chest(-8,1,-4,5,1);
  // 京之內的樹林、首里杜御嶽
  for(let i=0;i<26;i++){const a=2.2+hash(i,1,4)*2.8,r=48+hash(i,2,4)*14,u=Math.round(Math.cos(a)*r),w=Math.round(Math.sin(a)*r);if(Math.abs(u)<24&&w>-46)continue;jaSak(q,u,0,w,5,i%6?LEAVES:PINKLEAF)}for(const[u,w]of[[-50,30],[50,34],[-44,46],[46,50]])rjbPalm((a,y,b,k)=>q(a,y,b,k),u,0,w,8,0)},
 // 中城城跡：三個城郭用彎彎的石牆連在一起，牆高 7～12
 naka(p){const q=jaQ(p,0,0,0);for(let u=-70;u<=70;u++)for(let w=-64;w<=64;w++)if(Math.hypot(u,w)<70)q(u,0,w,hash(u,3,w)<.04?CALCITE:GRASS);
  const E=(U,W,a,b,h,n,f)=>{const L=[];for(let i=0;i<n;i++){const t=i/n*6.283,r=1+.13*Math.sin(t*3+f);L.push([U+Math.cos(t)*a*r,W+Math.sin(t)*b*r,h+(i%3===0?2:0)])}rjbWal(q,L,-9,2);return L};E(14,18,40,28,9,14,0);E(-22,-18,28,24,8,12,2);E(18,-32,24,18,10,11,4);
  for(const[U,W,r]of[[14,46,0],[-22,-18+24,0],[0,-24,1],[-51,-18,1],[36,-14,0]]){const g=jaQ(q,U,0,W,r);rjbArc(g,0,0,2,5,8);}
  // 牆頂的走道：兩條石階
  for(const[U,W,r]of[[14,40,0],[-30,-36,2]]){const g=jaQ(q,U+8,0,W,r);for(let i=0;i<9;i++)g.box(-i-1,1,-2,-i-1,9-i-1,-1,CALCITE)}
  q.box(4,1,14,24,1,26,CALCITE);for(const u of[6,14,22])for(const w of[16,24])q(u,2,w,CALCITE);q.chest(14,2,20,5,1);q.chest(-24,1,-22,0,1);q.chest(18,1,-34,5,2);for(const[u,w]of[[-10,-10],[36,26],[-34,-6]])jaSak(q,u,0,w,5,LEAVES);for(let w=50;w<=68;w++)q.box(12,0,w,16,0,w,SANDSTONE)},
 // 紅瓦大宅：石牆圍起來的主屋、離屋和穀倉，門口有屏風牆和一對大石獅
 vill(p){const q=jaQ(p,0,0,0);for(let u=-26;u<=26;u++)for(let w=-24;w<=24;w++)q(u,0,w,SANDSTONE);for(let u=-24;u<=24;u++)for(let w=-22;w<=20;w++)if(rkoBox(u,w+1,24,21)>-2&&!(w>17&&Math.abs(u)<3))for(let y=1;y<=2+(hash(u>>2,1,w>>2)<.4?1:0);y++)q(u,y,w,rjbLs(u,y,w));
  const HS=(U,W,r,a,b,h,k)=>{const g=jaQ(q,U,0,W,r);jaHall(g,a,b,h,{p:BXWD+8,k:(u,y,w)=>rkoMod(u,3)===0?TERRA+1:TERRA+2,e:BXCO,w:(u,y,w)=>y===2&&(u+w)%3===0?SHOJI:BXWD+9,d:k?3:1,ov:2,r:k?5:4,g:a-3,gw:BXCO,f:JAP});g(0,h,0,CHOJI);return g};
  const M=HS(-2,-10,0,10,6,4,1);for(let u=-9;u<=9;u++)for(let w=-5;w<=4;w++)M(u,0,w,TATAM);M.box(-1,1,-4,1,1,-4,JAP);M(0,2,-4,GOLDL);M.chest(6,1,-3,5,1);M.box(-10,0,7,10,0,8,JAP);HS(16,4,1,6,4,3);HS(-17,4,3,6,4,3);M(0,12,0,RSAND);
  q.box(-4,1,12,4,3,12,CALCITE);for(let u=-4;u<=4;u++)q(u,4,12,TERRA+2);for(const s of[-1,1]){rjbSh(q,s*5,1,22);q.box(s*5-1,1,21,s*5+1,1,23,CALCITE)}q.disc(14,1,-14,1.6,CALCITE,.6);q(14,0,-14,WATER);for(const[u,w]of[[-20,-18],[20,-18],[-20,16],[20,16]])jaSak(q,u,0,w,6,LEAVES);for(const u of[-22,-12,12,22])q(u,3,20,PINKLEAF);q.chest(-8,1,8,0,0)},
 // 水族館：黑潮之海 35×27×10，觀景窗 22.5×8.2。裡面有真實大小的鯨鯊（見 rjbTank）
 aqua(p){const q=jaQ(p,0,0,0),C=BXCO+1,D=NCPL,Bk=BXCO+9;for(let u=-46;u<=46;u++)for(let w=-34;w<=52;w++)q(u,0,w,w>27?(rkoMod(u,8)===0||rkoMod(w,8)===0?SANDSTONE:C):BXCO+2);
  // 外殼：三層往後退的露台，外面一格一格的水泥框架
  q.room(-40,1,-32,40,14,26,(u,y,w)=>y===14?C:w===26&&Math.abs(u)>9&&y%6!==0&&u%6!==0?TGLS:C);for(let u=-39;u<=39;u++)for(let w=-31;w<=25;w++){for(let y=1;y<=13;y++)q(u,y,w,AIR);q(u,14,w,C);q(u,0,w,D)}q.room(-30,15,-32,30,19,12,(u,y,w)=>y%5===4||u%6===0?C:TGLS);q.box(-31,20,-33,31,20,14,C);for(let k=0;k<3;k++){const w=30+k*0,y=14-k*4;for(let u=-40;u<=40;u+=8)if(u){q.box(u,1,28+k*4,u,y,28+k*4,BXCO);q.box(u,y,26,u,y,28+k*4,BXCO)}q.box(-40,y,28+k*4,40,y,28+k*4,BXCO)}
  // 大水槽
  for(let u=-19;u<=19;u++)for(let w=-28;w<=1;w++){const e=Math.abs(u)>17||w<-26||w>0;for(let y=0;y<=11;y++)q(u,y,w,e?(w===1&&Math.abs(u)<=11&&y>=1&&y<=8?GLASS:D):y===0?SANDSTONE:y<=10?WATER:AIR)}
  for(let i=0;i<60;i++){const u=Math.round((hash(i,1,2)-.5)*32),w=-2-Math.round(hash(i,2,2)*23),k=hash(i,3,2);if(k<.5){q(u,1,w,k<.2?STONE:CORAL+i%3);if(k<.15)q(u,2,w,CORAL+(i+1)%3)}else q(u,1,w,k<.75?CFAN+i%3:SEALAN)}for(const u of[-17,17])for(let w=-24;w<=-2;w+=5){q(u,1,w,SEALAN);q(u,9,w,SEALAN)}for(let u=-14;u<=14;u+=4){q(u,10,-26,SEALAN);q(u,0,-3,SEALAN)}for(let u=-15;u<=15;u+=5)for(let w=-23;w<=-3;w+=5){q(u,0,w,SEALAN);q(u,11,w,SPLAMP)}for(let u=-15;u<=15;u+=6)for(const y of[3,6])q(u,y,-26,SEALAN);
  // 玻璃小屋「水中觀景室」：從右邊伸進水槽，抬頭就是魚群
  for(let u=11;u<=19;u++)for(let w=-16;w<=-10;w++)for(let y=0;y<=5;y++){const e=u===11||w===-16||w===-10||y===5;q(u,y,w,y===0?D:e?(u>17?D:GLASS):AIR)}q.box(18,1,-14,19,3,-12,AIR);
  // 觀景大廳：階梯座位、藍色的牆
  for(let u=-24;u<=24;u++)for(let w=2;w<=25;w++){q(u,12,w,D);if(Math.abs(u)===24)for(let y=1;y<=11;y++)q(u,y,w,w>16&&w<22&&y<5?AIR:Bk);if(w===2&&Math.abs(u)>19)for(let y=1;y<=11;y++)q(u,y,2,Bk);q(u,0,w,w<8?D:BXCO+9)}for(let u=-20;u<=20;u+=5)for(const w of[14,21])q(u,12,w,SPLAMP);for(let i=0;i<3;i++)for(const s of[-1,1])q.box(s>0?8:-20,1,14+i*2,s>0?20:-8,1+i,15+i*2,Bk);
  for(let u=-4;u<=4;u++)for(let y=1;y<=5;y++)for(let w=25;w<=26;w++)q(u,y,w,AIR);q.box(-9,6,26,9,6,29,BXCO);
  // 左翼：珊瑚之海；右翼：通往玻璃小屋的走廊和升到水槽上面的光柱
  for(let u=-39;u<=-25;u++)for(let w=-8;w<=10;w++){const e=u===-39||u===-25||w===-8||w===10;for(let y=0;y<=7;y++)q(u,y,w,y===0?SAND:e?(u===-25||w===10?GLASS:D):y<7?WATER:AIR);if(!e&&hash(u,4,w)<.5){q(u,1,w,CORAL+(hash(u>>1,2,w>>1)*3|0));if(hash(u,5,w)<.5)q(u,2,w,hash(u,6,w)<.4?CORAL+(hash(u,7,w)*3|0):CFAN+(hash(u,8,w)*3|0));if(hash(u,9,w)<.15)q(u,3,w,CORAL)}}for(let u=-36;u<=-28;u+=4)for(let w=-5;w<=7;w+=4){q(u,0,w,SEALAN);q(u,13,w,SPLAMP)}
  q.box(-24,1,3,-24,11,12,Bk);q.box(-24,1,4,-24,5,9,GLASS);for(let w=-14;w<=22;w+=6){q(30,13,w,SPLAMP);q(-32,13,w,SPLAMP)}for(let w=14;w<=22;w+=8)q(26,13,w,SPLAMP);
  q.box(-19,12,-28,19,12,-28,D);for(let w=-28;w<=1;w++)for(const u of[-20,-19,18,19,20])q(u,12,w,D);for(let u=-20;u<=20;u++)for(const w of[-14,-13])q(u,12,w,D);for(let w=-28;w<=1;w++)for(const u of[-18,18])if(w!==-14&&w!==-13)q(u,13,w,FENCE);q.box(20,12,-20,28,12,-10,D);q.box(-18,14,-26,18,14,0,GLASS);
  q.box(25,1,-15,25,13,-15,GLIFT);for(const y of[1,13]){q.box(24,y,-16,26,y+(y>9?0:1),-14,AIR)}q.box(25,1,-15,25,13,-15,GLIFT);q.chest(-14,1,24,0,1);q.chest(15,1,-15,0,2);q.chest(34,1,-24,0,1);
  // 門口的鯨鯊像
  {const g=jaQ(p,-22,2,40,3);rkoEll(g,0,3,0,1.9,1.8,5.4,(u,y,w)=>y<2?BXCO:(hash(u,y,w)<.3?BXCO+1:BXCO+9));for(let i=0;i<4;i++)g(0,3+i,-6-(i>>1),BXCO+9);g(0,2,-6,BXCO+9);g(0,5,-1,BXCO+9);for(const s of[-1,1]){g.box(s>0?2:-4,2,1,s>0?4:-2,2,2,BXCO+9)}g.box(0,-1,0,0,1,0,BXCO+2);g.box(-2,-2,-5,2,-2,5,BXCO+2)}
  for(const u of[-38,-30,30,38])for(const w of[36,46])rjbPalm((a,y,b,k)=>q(a,y,b,k),u,0,w,8,.2);q.box(12,1,40,20,1,40,JAP);ncPic(q,-9,8,27,['w.w','.w.'],{w:BXCO+9})},
 // 珊瑚海灘：伸進淺海的木棧橋、茅草陽傘、海之家
 beac(p){const q=jaQ(p,0,0,0);for(let u=-36;u<=36;u++)for(let w=-30;w<=6;w++)if(Math.hypot(u,w)<38)q(u,0,w,SAND);for(let w=-8;w<=56;w++){for(let u=-1;u<=1;u++){q(u,1,w,JAP);q(u,2,w,AIR);q(u,3,w,AIR)}if(w%5===0)for(const s of[-2,2]){q.box(s,-8,w,s,2,w,LOG)}}q.box(-1,0,-9,1,0,-9,SAND);for(let u=-1;u<=1;u++)q.st(u,1,-9,BXST+3,2);q.box(-6,1,52,6,1,60,JAP);for(const s of[-6,6])for(const w of[52,60])q.box(s,-8,w,s,5,w,LOG);for(let i=0;i<4;i++)q.box(-7+i*2,6+i,51+i,7-i*2,6+i,61-i,HAYR);q(0,5,56,CHOJI);q.chest(4,2,54,0,1);for(let u=-6;u<=6;u++)if(u%2)q(u,2,60,FENCE);
  for(const[a,b]of[[-24,-4],[-15,-8],[14,-6],[23,-10],[30,-3]]){q.box(a,1,b,a,3,b,LOG);for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)if(Math.abs(i)+Math.abs(j)<4)q(a+i,Math.abs(i)+Math.abs(j)<2?4:3,b+j,Math.abs(i)+Math.abs(j)||0?HAYR:HAYR);q(a+2,1,b,BXSL+9);q(a+2,1,b+1,BXSL+9);q(a-2,1,b,BXSL+9)}
  {const h=jaQ(q,-16,0,-22);jaHall(h,8,4,3,{p:LOG,open:1,k:HAYR,e:HAYR,f:JAP,g:6,r:4});h.box(-7,1,-3,7,3,-3,JAP);h.box(-5,1,1,5,1,1,PLANKS);h(-2,2,1,MELON);h(2,2,1,BARREL);h(0,3,0,CHOJI);h.chest(6,1,-1,5,0)}for(const[u,w]of[[26,-20],[6,-24],[-30,-12],[34,-12]])rjbPalm((a,y,b,k)=>q(a,y,b,k),u,0,w,8,.3);
  // 透明底的小船
  for(let u=8;u<=16;u++){const e=u===8||u===16;for(let w=20;w<=23;w++)if(!e||w===21||w===22)q(u,-1,w,w===20||w===23||e?BXCO:GLASS);if(!e)for(const w of[20,23])q(u,0,w,BXCO+9)}},
 // 萬座毛：20 公尺高的礁岩，海水沖出一個像象鼻的洞
 manz(p){const q=jaQ(p,0,0,0),K=(u,y,w)=>hash(u>>1,y>>1,w>>1)<.5?BXCO+1:hash(u,y,w)<.5?STONE:COBBLE;for(let u=-40;u<=40;u++)for(let w=-28;w<=22;w++)if(Math.abs(Math.hypot(u*.8,w*1.5)-28)<1.7)q(u,0,w,CALCITE);
  // 象頭往海裡伸，鼻子垂到海面以下
  for(let w=20;w<=56;w++)for(let u=-9;u<=9;u++){const t=(w-20)/36,n=N.c.n2((u+w)/7,w/7),hw=8-t*3.5+n*1.2;if(Math.abs(u)>hw)continue;const top=-Math.round(t*t*4+n),dx=(w-37)/8.6,tr=Math.abs(dx)<1?-6-Math.round((1-Math.sqrt(1-dx*dx))*18):-30;for(let y=Math.max(-28,tr);y<top;y++)q(u,y,w,K(u,y,w));q(u,top,w,t<.8&&Math.abs(u)<hw-1?GRASS:K(u,top,w))}
  for(let u=-10;u<=10;u++){q(u,1,20,FENCE)}q(12,1,18,CALCITE);q.chest(-14,1,6,0,1);for(const[u,w]of[[-24,-14],[22,-16],[30,2]])jaPine(p,u,0,w,4)}
};
/* 真實大小的鯨鯊（8.7 公尺）和鬼蝠魟（寬 4 公尺），在大水槽裡繞圈 */
let rjbFs=null;const rjbFm={};
function rjbMk(){const m=c=>rjbFm[c]||(rjbFm[c]=new THREE.MeshLambertMaterial({color:c})),L=[],B=(g,c,w,h,d,x,y,z)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m(c));q.position.set(x,y,z);g.add(q);return q};
 for(let i=0;i<2;i++){const g=new THREE.Group(),b=0x4a6484,w=0xe4ecf0;B(g,b,1.7,.9,3.6,0,.25,1.6);B(g,w,1.6,.5,3.6,0,-.4,1.6);B(g,b,1.9,.7,.9,0,.1,3.6);B(g,0x202830,1.5,.12,.06,0,-.05,4.08);B(g,b,1.2,.9,2.2,0,.1,-1.2);B(g,b,.7,.7,1.6,0,.1,-3);B(g,b,.12,.9,.8,0,1,-.6);for(const s of[-1,1]){const f=B(g,b,1.7,.12,.8,s*1.6,-.35,1.9);f.rotation.y=s*.5;B(g,0x101418,.06,.16,.16,s*.96,.1,3.5)}for(let k=0;k<22;k++)B(g,w,.14,.03,.14,(k%4-1.5)*.36,k<14?.71:.56,2.9-(k>>2)*.75);const t=new THREE.Group();t.position.set(0,.1,-3.7);B(t,b,.14,1.7,.6,0,.3,-.4);g.add(t);g.tl=t;L.push({g,r:[10,7],y:i?7.2:4.6,s:i?.16:-.13,a:i*2})}
 for(let i=0;i<3;i++){const g=new THREE.Group(),b=0x28303c;B(g,b,1.1,.3,1.6,0,0,0);B(g,0xf0f0f0,1,.1,1.4,0,-.18,0);B(g,b,.08,.08,1.6,0,0,-1.5);g.wg=[];for(const s of[-1,1]){const v=new THREE.Group();v.position.set(s*.5,0,.1);B(v,b,1.5,.14,1,s*.75,0,0);g.add(v);g.wg.push([v,s]);B(g,b,.14,.12,.5,s*.4,0,1)}L.push({g,r:[12-i*2,8-i],y:3+i*2.4,s:.22+i*.04,a:i*2.1})}for(const f of L){f.g.traverse(o=>{o.frustumCulled=true});scene.add(f.g)}return L}
function rjbDel(){if(!rjbFs)return;for(const f of rjbFs){scene.remove(f.g);f.g.traverse(o=>{if(o.geometry)o.geometry.dispose()})}rjbFs=null}
function rjbTank(dt,u,w){const near=Math.hypot(u-RJAQ[0],w-RJAQ[1])<90;if(!near){rjbDel();return}if(!rjbFs)rjbFs=rjbMk();for(const f of rjbFs){f.a+=dt*f.s;const g=f.g,x=Math.cos(f.a)*f.r[0]-2,z=Math.sin(f.a)*f.r[1]-13,dx=-Math.sin(f.a)*f.r[0]*Math.sign(f.s),dz=Math.cos(f.a)*f.r[1]*Math.sign(f.s);g.position.set(THX+RJAQ[0]+.5+x,RJG+f.y+Math.sin(f.a*3)*.4,rjbAT.Z+RJAQ[1]+.5+z);g.rotation.y=Math.atan2(dx,dz);const t=performance.now()/1000;if(g.tl)g.tl.rotation.y=Math.sin(t*1.6+f.a)*.4;if(g.wg)for(const[v,s]of g.wg)v.rotation.z=s*Math.sin(t*1.8+f.y)*.4}}
/* ================= 日光與東京 ================= */
const RJTK=[0,-70],RJKM=[330,250],RJSS=[330,-50],RJMT=[-330,150],RJGZ=[-420,-330],RJNI=[330,-390],RJSN=[330,-226],RJKG=[-60,-545];
const RJBL=[[330,-480,250,78],[-250,-330,150,58],[-590,-330,190,66],[620,-330,220,60],[-420,-560,220,70],[640,100,190,44],[-680,60,190,50],[140,-430,120,44]];
const RJBR=[[0,25,0,275,11,9],[-330,275,470,275,6,9],[-330,275,-330,214,4,5],[0,-20,-205,-20,4,9],[0,-20,226,-20,4,9],[-205,-20,-205,-190,4,9],[-205,-190,-420,-190,4,10],[-420,-190,-420,-246,4,10],[-205,-190,-60,-300,4,10],[-60,-300,-60,-500,4,10],[226,275,226,-150,4,9],[226,-150,330,-190,4,10],[330,-190,330,-210,4,10],[330,-242,330,-262,4,5]];
const rjbNr=(u,w)=>rjbBT.all.some(m=>m.lx?rkoBox(u-m.u,w-m.w,...m.lx)<=0:Math.hypot(u-m.u,w-m.w)<=m.r);
/* 種類：0 草地、1 街區、2 老街、3 樹林、5 石板、6 仲見世、7 岩石、8 河、9 柏油、10 碎石、11 雪地 */
const rjbBM=new Map();function rjbB(u,w){const key=(u+2000)*8192+w+2000;let c=rjbBM.get(key);if(c)return c;let h=0,t=0;for(const[a,b,r,H0]of RJBL){const d=((u-a)**2+(w-b)**2)/(r*r);if(d<1)h=Math.max(h,H0*(1-d)**1.5)}const R=Math.hypot(u,w);if(R>690)h=Math.max(h,sm(690,840,R)*(44+N.b.n2(u/70,w/70)*24));
 if(h>1){t=3;h+=(N.b.n2(u/50,w/50)*6+N.c.n2(u/22,w/22)*2.4)*Math.min(1,h/25)}h=thmFlat(rjbBT,u,w,h+RJG,30);if(h<RJG+1.2)t=0;
 // 華嚴瀑布：97 公尺的懸崖，中間凹進去成一個半圓
 {const x=u-RJKG[0],z=w-RJKG[1],e=-6+N.c.n2(u/9,w/9)*2-Math.max(0,1-(x/34)**2)*26+Math.min(26,Math.max(0,Math.abs(x)-40)*.35),k=1-sm(120,215,Math.abs(x)),b=1-sm(-120,-190,z);if(z<e+14&&z>-230&&k>0){const top=97*k*(z<-110?1-sm(110,225,-z):1);if(z<=e){h=Math.max(h,RJG+top);t=z>e-3?7:3;if(Math.abs(x)<4&&z>-125){h=RJG+94;t=8}else if(k>=1&&z>-110){h=RJG+97;if(z<=e-3)t=3}}else{h=Math.max(h,RJG+top*.18*(1-(z-e)/14));if(top>20)t=7}}}
 // 銀山溫泉：河谷兩邊是雪坡
 {const x=Math.abs(u-RJGZ[0]),z=w-RJGZ[1];if(Math.abs(z)<150){const f=1-sm(84,140,Math.abs(z));if(x<=24&&z>=-84&&z<=92){h=RJG;t=11;if(x<=4)t=8}else if(x<90&&z>=-84&&z<=92){h=Math.max(RJG+(x-24)*.75,h-20*(1-sm(24,90,x)));h=RJG+Math.min(h-RJG,(x-24)*.9);t=11}else if(f>0&&h>RJG+2&&x<150+N.c.n2(z/20,5)*20)t=11;if(z<-84&&x<60&&z>-150){h=Math.max(h,RJG+22*sm(-84,-90,z)+ -(z+90)*.3);t=x<3?8:11}}}
 // 大谷川
 if(u>120&&u<700&&Math.abs(w-RJSN[1]-Math.round(Math.sin(u/60)*0))<=8){h=RJG-3;t=8}
 const nr=rjbNr(u,w);
 if((t===0||t===3&&h<RJG+3)&&!nr||t===0&&nr&&Math.hypot(u-RJMT[0],w-RJMT[1])<=75||t===3&&!nr){let r=-1,near9=0;for(const[a,b,x1,y1,q,k]of RJBR){const l=(x1-a)**2+(y1-b)**2,f=clamp(((u-a)*(x1-a)+(w-b)*(y1-b))/l,0,1);const d=Math.hypot(u-a-f*(x1-a),w-b-f*(y1-b));if(d<=q+.4){r=k;break}if(d<q+30)near9=Math.max(near9,1-(d-q)/30)}
  if(r>=0){t=r;h=RJG}else if(near9&&h>RJG){h=RJG+(h-RJG)*(1-near9);if(h<RJG+1.2)t=0}
  if(t===0&&!nr&&h<=RJG+.8&&r<0){h=RJG;const x=Math.abs(u-330);if(x<=12&&w>24&&w<237)t=6;else if(Math.abs(u)<=46&&w>-46&&w<26)t=5;else if(w>-10&&w<266&&u>232&&u<470)t=2;else if(w>-150&&w<268&&u>-215&&u<222&&(w>-6||w<-116))t=1}}
 if(t===0&&(rkoBox(u-RJTK[0],w-RJTK[1],176,54)<=0||Math.abs(u-330)<=16&&w>232&&w<270))t=5;
 // 東照宮參道：從神橋爬 24 公尺上山
 if(Math.abs(u-330)<=6&&w<-262&&w>-306){h=RJG+24*clamp((-262-w)/42,0,1);t=Math.abs(u-330)<=5?5:0}
 c=[clamp(Math.round(h),3,150),t];if(rjbBM.size>300000)rjbBM.clear();rjbBM.set(key,c);return c}
const rjbBL=rkoLots(rjbB,()=>rjbBT);
/* 仲見世：250 公尺長，兩排紅綠屋簷的小店 */
function rjbNak(u,w,set){const G=RJG,x=Math.abs(u-330),z=rkoMod(w-25,46),i=(z/6|0),b=z%6;set(G,x<=4?(rkoMod(w,4)===0?STONE:SBRICK):BXCO+1);if(z>=42){return}if(x<5||x>10||rkoFv)return;const q=hash(i,u>330?1:2,(w-z)|0),e=b===0||z===41;
 const k=[GWOOL,RWOOL,YWOOL,BXCO+9,PUMPKIN,MELON,BARREL,WOOL][(q*8)|0];if(x===5){if(e)for(let y=1;y<5;y++)set(G+y,JAR);else{if(b!==3)set(G+1,PLANKS);if(b===2||b===4)set(G+2,k)}set(G+4,b%2?JAR:BXCO+6)}else if(x===10||e){for(let y=1;y<5;y++)set(G+y,x===10?(y<4&&b===3?BXWD+9:BXCO):BXCO)}else if(x===9)for(let y=1;y<4;y++)set(G+y,y===2?k:BOOKSH);
 set(G+5,x===5?JAR:x===10?KWARA:BXCO+(q<.5?0:1));if(x>5&&x<10&&b===3&&x===7)set(G+4,GLOW);set(G+(x===7||x===8?7:6),x===7||x===8?KWARA:KWARA);if(x===7||x===8)set(G+6,BXCO)}
function rjbBcol(u,w,set){const G=RJG,[h,t]=rjbB(u,w),q=hash(u,71,w);set(0,BEDROCK);const cl=t===7||h>G+40&&Math.abs(u-RJKG[0])<130&&w<-520;for(let y=1;y<h;y++)set(y,cl&&y>G-3?(y%9<2?BASALT:hash(u>>1,y>>2,w>>1)<.55?STONE:COBBLE):y>h-4?DIRT:STONE);
 const sn=t===11,W8=t===8;set(h,W8?(q<.4?STONE:COBBLE):[GRASS,0,GRASS,GRASS,0,q<.3?STONE:SBRICK,0,q<.5?STONE:MOSSY,0,ROAD,q<.35?DIRT:q<.6?SAND:STONE,SNOWB][t]||GRASS);
 if(W8){const gz=Math.abs(u-RJGZ[0])<10&&w>RJGZ[1]-90&&w<RJGZ[1]+92;if(gz){set(h,STONE);set(h-1,WATER);set(h-2,STONE);set(h,0);return}const top=h>G+50?h+2:h===G-3?G-1:h;for(let y=h+1;y<=top;y++)set(y,WATER);if(top===h)set(h,WATER);return}
 if(t===1){rkoCity(u,w,set,G,rjbBL(1),{h:1.25});return}if(t===2){rkoMachi(u,w,set,G,rjbBL(2));return}if(t===6){rjbNak(u,w,set);return}if(t===9){if(rkoMod(u+w,6)<3&&(Math.abs(w-275)<.5||Math.abs(u-226)<.5))set(h,ROADL);return}
 if(t===5||t===10||t===7||t===11&&q>.05||thmNear(rjbBT,u,w,0))return;if(sn){set(h+1,q<.02?BUSH:SNOW);return}
 if(q<(t===3?.16:.07))set(h+1,q<.05?FERN:TALLGRASS);else if(q<(t===3?.2:.075))set(h+1,BUSH);else if(t===0&&q>.994)set(h+1,WFL)}
function rjbBtree(u,w,put){const q=hash(u,7,w);if(q>.034)return;const[h,t]=rjbB(u,w);if(thmNear(rjbBT,u,w,t===11?-60:4)&&t!==11)return;if(t!==0&&t!==3&&t!==11||t===11&&Math.abs(u-RJGZ[0])<32)return;const d=Math.hypot(u-RJNI[0],w-RJNI[1]);if(q>(t===0?.004:d<210?.034:.022))return;for(const[a,b]of[[4,0],[-4,0],[0,4],[0,-4]]){const c=rjbB(u+a,w+b);if(c[1]!==t&&c[1]!==0&&c[1]!==3)return}
 const v=hash(u,3,w),k=hash(u,11,w);if(t===11){rkoPin((a,y,b,m,x)=>{put(a,y,b,m===PINE&&hash(a,y,b)<.45?SNOWB:m,x)},u,h,w,5+(v*4|0));return}
 if(t===3&&d<230&&k<.85){const H=16+(v*9|0);for(let y=1;y<=H;y++)put(u,h+y,w,LOG,1);for(let y=6;y<=H+2;y++){const r=Math.max(.8,(H+3-y)*.2+(y%3)*.5);for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)if(a*a+b*b<=r*r)put(u+a,h+y,w+b,PINE)}return}
 if(k<.45)rkoPin(put,u,h,w,6+(v*4|0));else jaSak(put,u,h,w,4+(v*3|0),k<.7?LEAVES:[MPL,MPL+1,LEAVES][(k*97|0)%3])}
const RJBB={
 // 東京車站丸之內站房：長 335 公尺，紅磚配白色橫帶，兩座八角圓頂
 tkst(p){const R=BRICK,W0=CALCITE,S=KWARA,D=BXCO+2,q=jaQ(p,0,0,0),DM=[-88,88],L=167,B=10;
  for(let u=-L;u<=L;u++)for(let w=-B;w<=B;w++){let gb=0,dm=DM.some(d=>Math.abs(u-d)<=13);if(dm)continue;const e=Math.abs(u)===L,f=Math.abs(w)===B,x=rkoMod(u,5);q(u,0,w,D);if(e||f){for(let y=1;y<=16;y++){const c=y%5,m=e?rkoMod(w,5):x,wn=(m===1||m===2)&&(c===2||c===3||c===4);let k=c===0||y===1?W0:wn?(hash(u>>1,y/5|0,w>>1)<.3?LITW:GLASS):m===0&&f?W0:R;if(f&&Math.abs(u)<3&&y<6)k=AIR;q(u,y,w,k)}}else{for(const y of[5,10,15])q(u,y,w,y===15?D:JAP);if(x===0&&w%5===0){q(u,4,w,GLOW);q(u,9,w,GLOW)}if(u%25===0)for(let y=1;y<=15;y++)if(!(Math.abs(w)<2&&y%5<4&&y%5>0))q(u,y,w,W0)}
   const o=11-Math.abs(w),y=16+Math.min(5,Math.max(0,Math.round(o*1.3)));if(!e||1)q.box(u,Math.max(16,y-1),w,u,y,w,S);if(f&&x===2&&Math.abs(u)>14){q.box(u,17,w-Math.sign(w),u+1,19,w-Math.sign(w),W0);q(u,18,w,R);q(u+1,18,w,GLASS);q(u,20,w-Math.sign(w),S);q(u+1,20,w-Math.sign(w),S)}}
  // 正中間：皇室專用的入口，三角山牆
  for(let u=-13;u<=13;u++){const h=16+Math.max(0,Math.round((13-Math.abs(u))*.62));for(let y=1;y<=h;y++)q(u,y,12,Math.abs(u)===13||y%5===0||y===h?W0:y>16&&Math.hypot(u,y-19)<2.4?GLASS:(Math.abs(u)%4===2&&y%5>1&&y<16)?LITW:R);for(let w=-10;w<=11;w++)q(u,h,w,S);for(const y of[5,10])q(u,y,11,JAP)}for(const s of[-13,13])for(let y=1;y<=16;y++)q(s,y,11,W0);for(let u=-2;u<=2;u++)for(let y=1;y<=5;y++)for(let w=10;w<=12;w++)q(u,y,w,AIR);for(const s of[-4,4])for(const y of[1,2,3,4,5])q(s,y,15,W0);q.box(-5,6,12,5,6,16,S);
  // 兩座圓頂：挑高的八角形大廳，天花板有老鷹浮雕
  for(const U of DM)for(let u=-13;u<=13;u++)for(let w=-13;w<=15;w++){const a=Math.abs(u),b=Math.abs(w-1),d=Math.max(a,b,(a+b)*.72),g=U+u;if(d>13.4)continue;const e=d>12.3;q(g,0,w,d<9&&d>7.5?BXCO+7:d<2?BXCO+5:rkoMod(u+w,4)===0?W0:BXCO+1);for(let y=1;y<=21;y++){const c=y%5,dr=(a<4&&w>0||b<4)&&y<6;q(g,y,w,e?(dr?AIR:c===0||y===1?W0:((a+b*2)%5===1||(a+b*2)%5===2)&&c>1?(y>10&&c===4?LITW:GLASS):R):AIR)}
    if(!e){const i=d>9;if(i)for(const y of[10,15])q(g,y,w,W0);if(d>9&&d<10.3)for(let y=16;y<=20;y++)q(g,y,w,(a+b)%6===0?BXCO:y===18&&(a+b)%6===3?BXCO+5:BXCO+4);if(d<=9)q(g,1,w,AIR)}
    const h=22+Math.round(Math.sqrt(Math.max(0,1-(d/13.6)**2))*13);for(let y=Math.max(21,h-(d>10?4:2));y<=h;y++)q(g,y,w,d>12?W0:S);if(d>6&&d<7.5&&h>30)q(g,h-3,w,GLOW)}
  for(const U of DM){for(const[a,w]of[[0,14],[11,1],[-11,1]])for(let i=-2;i<=2;i++){const h=29-Math.abs(i);if(a)q.box(U+a,23,w+i,U+a,h,w+i,i?W0:GLASS);else q.box(U+i,23,w,U+i,h,w,i?W0:GLASS)}q.disc(U,35,1,3,W0);q.disc(U,36,1,2.4,GLASS,1.6);q.disc(U,37,1,3,S);q.disc(U,38,1,1.5,S);q.box(U,39,1,U,43,1,CU2);q.chest(U+7,1,-6,5,1);for(const s of[-3,3])for(let w=-8;w<=8;w+=4)if(Math.abs(w-1)>4)q(U+s*3,1,w,IRONBLK)}
  for(const u of[-L,L])for(const w of[-B,B]){q.disc(u,16,w,3,W0);q.disc(u,17,w,3,R);q.disc(u,18,w,3.4,S);q.disc(u,19,w,2.4,S);q.disc(u,20,w,1.2,S);q.box(u,21,w,u,24,w,CU2)}
  // 站房後面：鐵軌、月台和一列新幹線
  for(let u=-164;u<=164;u++){for(let w=-46;w<=-14;w++){const z=w+46;q(u,0,w,COBBLE);if(z%16<7){q(u,0,w,SBRICK);q(u,1,w,z%16===0||z%16===6?YWOOL:BXCO+1);if(u%12===0&&z%16===3){q.box(u,2,w,u,6,w,BXCO+2)}q(u,7,w,BXCO);if(u%12===6&&z%16===3)q(u,6,w,GLOW)}else if((z%16===9||z%16===13))q(u,1,w,RAIL)}}
  for(let u=-92;u<=92;u++){const n=Math.max(0,Math.abs(u)-80),t=5-Math.round(n*.34);for(let w=-39;w<=-36;w++)for(let y=2;y<=t;y++){const sd=w===-39||w===-36,tp=y===t;q(u,y,w,tp?CU3:sd?(y===3?BXCO+6:y===4&&n===0?(rkoMod(u,4)<2?GLASS:BXCO):y===2?BXCO:CU3):n?CU3:y===2?BXCO+2:AIR)}q.box(u,1,-38,u,1,-37,BXCO+2)}
  q.chest(6,1,-4,5,2);for(let w=-14;w<=-11;w++)q.box(-2,0,w,2,0,w,SBRICK);for(let u=-2;u<=2;u++)for(let y=1;y<=4;y++)q(u,y,-10,AIR);for(const s of[-1,1])for(let u=20;u<=60;u+=20)jaSak(q,s*u,0,24,4,MPL+1)},
 // 雷門：寬 11.4、高 11.7，正中間一個 3.9 公尺高的大燈籠
 kami(p){const q=jaQ(p,0,0,0);for(let u=-12;u<=12;u++)for(let w=-12;w<=12;w++)q(u,0,w,Math.abs(u)<5?(w%4===0?STONE:SBRICK):BXCO+1);for(const u of[-5,-2,2,5])for(const w of[-2,2]){q.box(u,1,w,u,7,w,JAR);q(u,1,w,JAK)}for(const s of[-1,1]){q.box(s>0?3:-4,1,-2,s>0?4:-3,6,-2,JAR);q.box(s>0?3:-4,1,-1,s>0?4:-3,1,1,SBRICK);for(let y=2;y<=5;y++){const k=s>0?BXCO+8:BXCO;q(s*3,y,0,y===5?JAK:k);q(s*4,y,0,y===5?GOLDL:k)}q(s*3,4,1,GOLDL);q.box(s>0?3:-4,1,2,s>0?4:-3,3,2,FENCE);q.box(s*5,1,-1,s*5,7,1,JAR)}
  q.box(-6,7,-3,6,7,3,JAR);for(let u=-6;u<=6;u+=2)q(u,7,3,u%4?GOLDL:JAW);jaRoof(q,8,5,8,{h:4,g:6,w:JAR});q.box(-1,7,3,1,7,3,JAK);
  // 大燈籠
  for(let y=3;y<=6;y++)for(let u=-1;u<=1;u++)for(let w=-1;w<=1;w++)q(u,y,w,y===3||y===6&&0?JAK:RWOOL);for(let y=4;y<=5;y++)for(const[u,w]of[[0,2],[0,-2],[2,0],[-2,0]])if(w)q(u,y,w,y===5?JAK:JAW);q.box(-1,6,-1,1,6,1,JAK);q(0,4,0,GLOW);for(const s of[-9,9]){jaLamp(q,s,4);jaSak(q,s,0,-6,4,PINKLEAF)}q.chest(9,1,0,3,0)},
 // 淺草寺：寶藏門 22.7、五重塔 53、本堂 34.5×32.8 高 29.4
 senso(p){const q=jaQ(p,0,0,0),RF={k:KWARA,k2:BXCO+2,un:JAR,r:BXCO+2,gb:JAW,ed:BXCO+2};for(let u=-72;u<=72;u++)for(let w=-68;w<=74;w++)if(Math.hypot(u,w)<74)q(u,0,w,rkoMod(u,6)===0||rkoMod(w,6)===0?STONE:BXCO+1);
  {const g=jaQ(q,0,0,48);jaGate(g,10,4,8,6,{s:4,d:3});for(const s of[-3,0,3])g.box(s-1,7,3,s+1,7,3,JAR);for(let y=4;y<=7;y++)g.box(-1,y,-1,1,y,1,y===4||y===7?JAK:RWOOL);g(0,5,2,JAK);for(const s of[-1,1]){g.box(s*6,2,-5,s*6+1,6,-5,HAYR);rkoEll(g,s*7,4,1,1.4,2.6,1.2,(u,y,w)=>y>5?TERRA+3:y>3?BXCO+4:BXWD+9);g.box(s*7-1,1,0,s*7+1,1,2,SBRICK)}}
  // 五重塔（西邊），底下有塔院
  q.box(-52,0,16,-28,3,40,BXCO+1);q.room(-51,1,17,-29,3,39,(u,y,w)=>w===39&&Math.abs(u+40)<2&&y<4?AIR:y===2&&(u+w)%3===0?JAR:JAW);q.box(-52,4,16,-28,4,40,BXCO+1);{const t=jaQ(q,-40,5,28);jaPago(t,4,5,7,10)}for(let i=0;i<5;i++)q.box(-41,1,40+i,-39,5-i-1,40+i,SBRICK);
  // 大香爐、手水舍
  q.disc(0,1,20,2.2,SBRICK);q.disc(0,2,20,1.7,CU1);q(0,3,20,CAMPFIRE);for(const[a,b]of[[-3,17],[3,17],[-3,23],[3,23]])q.box(a,1,b,a,5,b,JAR);jaRoof(jaQ(q,0,0,20),5,5,6,{h:3,g:3,w:JAR});{const g=jaQ(q,24,0,22);jaHall(g,4,3,4,{open:1,f:SBRICK,r:3});g.box(-2,1,-1,2,1,1,BXCO+1);g.box(-1,1,0,1,1,0,WATER)}
  // 本堂
  const z=jaQ(q,0,0,-30);z.box(-21,1,-19,21,2,19,BXCO+1);for(let i=0;i<3;i++)for(let u=-9;u<=9;u++){if(i<3)z.box(u,1,20+i,u,2-i,20+i,BXCO+1);z.st(u,2-i+0,20+i,BXST+1,3)}
  rcnHall(jaQ(z,0,2,0),{a:17,b:14,h:9,xs:[4,9,13,17],zs:[14,5],po:0,doors:[-6,0,6],door:2,c:JAR,wl:JAW,dr:JAR,lt:SHOJI,b1:JAR,b2:GOLDL,b3:JAR,fl:JAP,ov:4,rh:15,roof:{...RF,g:12,pw:1.3}});z.box(-6,8,18,6,8,24,JAR);for(const s of[-6,6])z.box(s,1,24,s,8,24,JAR);jaRoof(jaQ(z,0,0,20),8,6,9,{h:3,g:-1});for(let y=5;y<=8;y++)z.box(-1,y,19,1,y,21,y===5||y===8?JAK:RWOOL);z(0,6,22,JAK);z(0,7,22,JAW);
  z.box(-6,3,-8,6,4,-5,GOLDL);z.box(-2,5,-8,2,8,-6,BXCO+6);z(0,6,-6,GLOW);z.box(-3,9,-8,3,9,-5,GOLDL);z.box(-3,3,6,3,3,8,JAP);z.chest(11,3,0,5,2);for(let u=-12;u<=12;u+=8)for(const w of[-9,3])z(u,10,w,CHOJI);
  // 淺草神社、傳統的攤子、銀杏
  {const g=jaQ(q,46,0,-28);jaHall(g,7,4,4,{p:JAR,r:5});jaTo(q,46,0,-14,3,6,SBRICK)}for(const[a,b,k]of[[-20,56,2],[22,54,0],[52,20,1],[-56,-4,2],[-46,-34,0],[34,40,1],[60,-10,2]])jaSak(q,a,0,b,6,k===2?MPL:k?PINKLEAF:LEAVES);for(const s of[-1,1])for(const w of[2,14,28])jaLamp(q,s*10,w);q.chest(30,1,28,0,0)},
 // 松本城：黑漆壁板的五層天守，旁邊接著小天守和月見櫓；護城河上有紅色的橋
 mats(p){const q=jaQ(p,0,0,0),sq=(u,w,a,b)=>rkoBox(u,w,a,b);for(let u=-74;u<=74;u++)for(let w=-74;w<=74;w++){if(Math.hypot(u,w)>74)continue;const d=sq(u,w,38,34);if(d>0&&d<=16){q(u,0,w,AIR);q(u,-1,w,WATER);q(u,-2,w,WATER);q(u,-3,w,STONE)}else{q(u,0,w,Math.abs(u)<4&&w>20||d>16&&d<22?SAND:GRASS);if(d>-2&&d<=0)for(let y=-3;y<=2;y++)q(u,y,w,y===2&&d>-1?jaStn(u,y,w):jaStn(u,y,w));else if(d<=0){q(u,1,w,d>-2?jaStn(u,1,w):GRASS);q(u,2,w,GRASS)}}}
  const Y=2,TW=(U,W,S,o={})=>{const g=jaQ(q,U,Y,W);const n=S.length;const[a0,b0]=S[0],hs=o.hs||4;for(let y=0;y<=(o.st||5);y++){const e=Math.round((1-y/(o.st||5))**1.6*3),A=a0+e,B=b0+e;for(let u=-A;u<=A;u++)for(let w=-B;w<=B;w++)if(rkoBox(u,w,A,B)>-2||y===(o.st||5))g(u,y,w,jaStn(u,y,w))}
   let y=o.st||5;S.forEach(([a,b],i)=>{g.box(-a,y,-b,a,y,b,JAP);g.room(-a,y+1,-b,a,y+hs-1,b,(u,Yy,w)=>{const f=Math.abs(w)===b,m=f?u:w,c=Yy-y;return c<=2?(c===2&&(m+60)%4===1?LITW:JAK):JAW});g.box(-a,y+hs,-b,a,y+hs,b,JAP);if(i<n-1){const[c,d]=S[i+1];rcnRoof(g,y+hs-1,a+2,b+2,c===a?1:2,{k:KWARA,k2:BXCO+2,un:JAW,ed:BXCO+2,r:BXCO+2,ia:Math.min(c,a-0),ib:Math.min(d,b),lift:1,pw:1.1})}else jaRoof(g,a+2,b+2,y+hs,{h:o.rh||4,g:a-1});for(const u of[-a+2,a-2])g(u,y+3,0,SPLAMP);y+=hs});
   return g};
  const T=TW(0,0,[[9,8],[8,7],[7,6],[6,5],[5,4]],{st:6});jaGab(T,0,6+4+0,10,3,3);jaGab(T,0,6+12,8,3,3);T.box(3,7,-1,3,25,-1,BXWD+9);T.lad(3,7,22,0,0);
  // 入口：從南邊的石階上到一樓
  for(let i=0;i<=6;i++)for(let u=-2;u<=2;u++){q.box(u,Y+0,9+i,u,Y+6-i,9+i,jaStn(u,i,1));if(i)q.st(u,Y+7-i,9+i,BXST+1,3);for(let y=Y+7-i+(i?1:0);y<=Y+10;y++)q(u,y,9+i,AIR)}for(let y=7;y<=9;y++)T.box(-1,y,8,1,y,8,AIR);T.chest(5,7,3,5,1);T.chest(-3,23,2,5,2);
  const I=TW(-19,-8,[[5,4],[4,4],[3,3]],{st:5,rh:3});q.box(-14,Y,-10,-9,Y+5,-5,STONE);q.room(-15,Y+6,-10,-8,Y+9,-5,(u,y,w)=>u===-15||u===-8?AIR:y<Y+8?JAK:JAW);q.box(-15,Y+5,-10,-8,Y+5,-5,JAP);{const g=jaQ(q,-12,0,-7);jaRoof(g,5,4,Y+10,{h:2,g:4})}
  const K=TW(15,5,[[5,4]],{st:4,rh:3});{const g=jaQ(q,24,Y,6);for(let y=0;y<=3;y++)g.box(-4,y,-4,4,y,4,(jaStn(1,y,2)));g.box(-5,4,-5,5,4,5,JAP);for(let u=-5;u<=5;u++)for(const w of[-5,5])g(u,5,w,JAR);for(let w=-5;w<=5;w++)g(5,5,w,JAR);for(const u of[-3,3])for(const w of[-3,3])g.box(u,5,w,u,8,w,JAW);for(let w=-2;w<=2;w++)g(-3,6,w,SHOJI);jaRoof(g,6,6,9,{h:3,g:3});g(0,8,0,CHOJI)}
  // 南邊的木橋和西邊的紅橋
  for(let w=32;w<=53;w++){for(let u=-3;u<=3;u++){q(u,w>34?1:2,w,Math.abs(u)===3&&w%3===0?JAP:JAP);q.box(u,w>34?2:3,w,u,6,w,AIR)}for(const s of[-3,3])q(s,w>34?2:3,w,FENCE);if(w%5===0)for(const s of[-2,2])q.box(s,-3,w,s,0,w,LOG)}for(let u=-3;u<=3;u++){q(u,1,54,JAP);q.st(u,1,55,BXST+1,3)}{const g=jaQ(q,0,2,29);jaGate(g,5,2,5,3,{s:3,d:2,p:JAK,w:JAW})}
  for(let i=0;i<=20;i++){const u=-36-i,h=1+Math.round(2.4*Math.sin(i/20*3.14));for(let w=6;w<=10;w++){q(u,h,w,JAR);if(w===6||w===10){q(u,h+1,w,JAR);if(i%4===0)q(u,h+2,w,GOLDL)}else for(let y=h+1;y<h+4;y++)q(u,y,w,AIR)}if(i%5===0)for(const w of[6,10])q.box(u,-3,w,u,h-1,w,JAR)}
  for(let i=0;i<22;i++){const a=i/22*6.283,u=Math.round(Math.cos(a)*64),w=Math.round(Math.sin(a)*64);if(Math.abs(u)<9||Math.abs(w-8)<7)continue;jaSak(q,u,0,w,5,PINKLEAF)}for(const[a,b]of[[-28,24],[28,-24],[-30,-26],[26,24]])jaPine(q,a,2,b,5)},
 // 銀山溫泉：河的兩岸是三、四層樓的木造旅館，路邊是煤氣燈
 ginz(p){const q=jaQ(p,0,0,0);for(let w=-84;w<=90;w++)for(let u=-24;u<=24;u++){const x=Math.abs(u);if(x<=4){if(w>84)continue;q(u,-3,w,STONE);q(u,-2,w,STONE);q(u,-1,w,WATER);q(u,0,w,AIR)}else q(u,0,w,x===5?SBRICK:x<9?(hash(u,3,w)<.25?SNOWB:rkoMod(w,2)?BRICK:SBRICK):hash(u,2,w)<.9?SNOWB:STONE)}
  for(let w=-84;w<=84;w++)for(const s of[-1,1]){q(s*5,-1,w,SBRICK);q(s*5,-2,w,SBRICK);if(rkoMod(w,2)===0)q(s*5,1,w,FENCE);if(rkoMod(w,12)===6){q.box(s*8,1,w,s*8,3,w,LPOST);q(s*8,4,w,GLOW);q(s*8,5,w,BXSL+6)}}
  const N4=[[4,8],[3,7],[4,9],[3,8],[3,7],[4,8],[3,8],[3,7]];for(const s of[-1,1])for(let i=0;i<8;i++){const[n,a]=N4[(i+(s>0?0:3))%8],w=-70+i*20,g=jaQ(q,s*15,0,w,s>0?1:3);jaRyo(g,a,5,n,{p:i%3?BXWD+8:BXWD+9,k:(u,y,z)=>hash(u,y,z+i)<.88?SNOWB:KWARA});if(i%3===0){const b=n*4+1;for(const x of[-2,2])g.box(x,b+1,2,x,b+5,2,BXWD+9);jaRoof(jaQ(g,0,0,1),4,3,b+6,{h:2,g:-1,k:SNOWB})}g.box(-1,5,7,1,6,7,i%2?GOLDL:JAW);if(i===2||i===5)g.chest(-3,1,-2,5,s>0?1:0)}
  for(const w of[-60,-20,20,60]){for(let u=-5;u<=5;u++){const h=Math.abs(u)<3?2:Math.abs(u)<5?1:0;for(let z=-1;z<=1;z++){q(u,h,w+z,h?JAP:SBRICK);for(let y=h+1;y<h+4;y++)q(u,y,w+z,AIR)}for(const z of[-2,2]){q(u,h,w+z,JAR);q(u,h+1,w+z,JAR)}}}
  // 白銀瀑布：22 公尺高
  for(let y=0;y<=26;y++)for(let u=-7;u<=7;u++)for(let w=-92;w<=-84;w++){if(w>-88+Math.round(hash(u>>1,y>>2,3)*2)-(Math.abs(u)>5?0:1))continue;q(u,y,w,hash(u>>1,y>>1,w)<.3?SNOWB:STONE)}for(let y=0;y<=24;y++)for(let u=-2;u<=2;u++)q(u,y,-87,y===0&&0?STONE:WATER);for(let u=-4;u<=4;u++)for(let w=-86;w<=-84;w++)q(u,-1,w,WATER);
  // 足湯
  {const g=jaQ(q,-7,0,82,3);}for(let u=8;u<=12;u++)for(let w=84;w<=88;w++)q(u,0,w,u===8||u===12||w===84||w===88?JAP:WATER);q.box(-5,0,85,5,0,90,SBRICK);q.chest(-12,1,86,0,0)},
 // 東照宮：石鳥居、五重塔、表門、神廄舍（三猴）、陽明門、唐門、本殿
 nikk(p){const q=jaQ(p,0,0,0),A=6,B2=12;for(let u=-60;u<=60;u++)for(let w=-70;w<=78;w++){if(Math.hypot(u,w)>83)continue;const L=w>18?0:w>-16?A:B2;for(let y=1;y<=L;y++)q(u,y,w,y===L?(hash(u,2,w)<.3?STONE:BXCO+1):w===18||w===-16||Math.abs(u)>58||y>L-2?jaStn(u,y,w):STONE);if(!L)q(u,0,w,Math.abs(u)<6?SBRICK:hash(u,2,w)<.3?STONE:SAND)}
  const ST=(w0,y0,n,a)=>{for(let i=0;i<n;i++)for(let u=-a;u<=a;u++){q.box(u,y0,w0+n-i,u,y0+i,w0+n-i,SBRICK);q.st(u,y0+i+1,w0+n-i,BXST+1,3)}};ST(18,0,A,4);ST(-16,A,A,4);
  jaTo(q,0,0,70,4,9,BXCO+1);{const t=jaQ(q,-32,0,50);t.box(-8,0,-8,8,1,8,SBRICK);const z=jaQ(q,-32,2,50);jaPago(z,3,5,5,7,{w:(u,y,w)=>[JAR,BXCO+6,CU3][rkoMod(y+u+w,3)]});for(let i=0;i<2;i++)q.box(-33,1,59+i-0,-31,2-i-1+0,59+i,SBRICK)}
  {const g=jaQ(q,0,0,33);jaGate(g,5,3,6,3,{s:3,d:2,w:JAR});for(const s of[-1,1])for(let u=6;u<=56;u++){for(let y=1;y<=4;y++)g(s*u,y,0,y===4?KWARA:y===1?SBRICK:u%4===0?JAK:JAR)}}
  // 中段（+6）：三座神庫、神廄舍的三隻猴子、御水舍、銅燈籠
  const m=jaQ(q,0,A,0);for(const[u,w]of[[34,8],[34,-8]]){const g=jaQ(m,u,0,w,1);jaHall(g,8,5,5,{p:JAR,w:(x,y,z)=>(x+z)%2?JAR:GOLDL,r:5,d:1});}{const g=jaQ(m,-32,0,6,3);jaHall(g,6,3,4,{p:BXWD+9,w:BXWD+9,r:4,d:2});ncPic(g,-4,4,4,['bbb.bbb.bbb'.slice(0,9)],{b:BXWD+8});for(let i=0;i<3;i++){const u=-4+i*4;g(u,4,4,BXWD+8);g(u,5,4,RSAND);g(u-1,4,4,i===0?RSAND:JAP);g(u+1,4,4,i===2?RSAND:JAP)}}
  {const g=jaQ(m,-46,0,-4);jaHall(g,4,2,4,{p:BXCO+1,open:1,f:SBRICK,r:3,k:KWARA});g.box(-2,1,0,2,1,0,WATER);for(let u=-3;u<=3;u++)for(const w of[-1,1])g(u,1,w,BXCO+1)}for(const s of[-1,1])for(const w of[14,6,-2,-10]){jaLamp(m,s*8,w);jaLamp(m,s*14,w)}
  for(const[s,k]of[[-1,0],[1,1]]){const g=jaQ(m,s*20,0,-9);g.box(-3,0,-3,3,1,3,BXWA?SBRICK:0);for(const a of[-2,2])for(const b of[-2,2])g.box(a,2,b,a,6,b,JAR);jaRoof(g,4,4,7,{h:3,g:2});g.box(-1,5,-1,1,6,1,k?GOLDL:CU1)}
  // 陽明門：7×4.4 高 11.1，白柱和金色雕刻；兩邊的迴廊
  const h=jaQ(q,0,B2,0),y=jaQ(h,0,0,-21);y.box(-5,0,-4,5,0,4,CALCITE);for(const u of[-4,-2,2,4])for(const w of[-2,0,2])y.box(u,1,w,u,4,w,BXCO);for(const s of[-1,1]){y.box(s*3,1,0,s*3,4,0,GOLDL);y.box(s*3,1,1,s*3,3,1,BXCO+9);y(s*3,3,1,JAW)}y.box(-5,5,-3,5,5,3,GOLDL);for(let u=-5;u<=5;u++)for(const w of[-3,3]){y(u,5,w,u%2?GOLDL:BXCO+9);y(u,6,w,u%2?JAR:BXCO)}for(let w=-3;w<=3;w++)for(const u of[-5,5]){y(u,5,w,w%2?GOLDL:BXCO+9);y(u,6,w,BXCO)}y.room(-4,6,-2,4,8,2,(u,v,w)=>v===6?GOLDL:(u+v)%2?BXCO:GOLDL);y.box(-4,6,-1,4,6,1,JAP);y.box(-1,7,3,1,7,3,BXCO+9);y(0,7,3,GOLDL);jaRoof(y,7,5,8,{h:3,g:-1,e:GOLDL});jaGab(y,0,8,5,3,3,KWARA,GOLDL);y(0,4,0,GLOW);
  for(const s of[-1,1]){rkoCor(q,s*6,-21,s*38,-21,B2,{side:s>0?1:1,w:GOLDL,l:CU3,f:JAP,e:GOLDL,b:2});rkoCor(q,s*38,-23,s*38,-66,B2,{side:s>0?-1:1,w:GOLDL,l:CU3,f:JAP,e:GOLDL,b:2})}
  // 唐門、透塀、拜殿和本殿
  {const g=jaQ(h,0,0,-34);g.box(-3,0,-2,3,0,2,CALCITE);for(const u of[-2,2])for(const w of[-1,1])g.box(u,1,w,u,4,w,BXCO);g.box(-3,5,-2,3,5,2,GOLDL);jaRoof(g,4,3,6,{h:3,g:3,w:GOLDL,e:GOLDL});g(0,5,2,BXCO+9);for(const s of[-1,1])for(let u=4;u<=24;u++)for(let v=1;v<=4;v++)g(s*u,v,0,v===4?KWARA:v===1?JAR:v===2?GOLDL:(u%2?CU3:GOLDL));for(const s of[-1,1])for(let w=-1;w>=-34;w--)for(let v=1;v<=4;v++)g(s*24,v,w,v===4?KWARA:v===1?JAR:v===2?GOLDL:(w%2?CU3:GOLDL))}
  {const g=jaQ(h,0,1,-46);g.box(-12,-1,-7,12,-1,8,CALCITE);jaHall(g,10,5,5,{p:JAK,w:(u,v,w)=>v===4?BXCO+6:(u+w)%3===0?SHOJI:JAK,lo:GOLDL,r:6,d:2,e:GOLDL,gw:GOLDL,o:GOLDL});jaGab(g,0,6,8,4,4,KWARA,GOLDL);g.box(-2,1,-3,2,1,-3,GOLDL);g(0,2,-3,GOLDL);g(0,4,0,CHOJI);g.chest(6,1,-2,5,2);for(let u=-2;u<=2;u++)g.st(u,0,9,BXST+1,3);const k=jaQ(h,0,1,-60);k.box(-9,-1,-6,9,-1,6,CALCITE);jaHall(k,7,4,6,{p:GOLDL,w:JAK,r:6,d:-1,e:GOLDL,gw:GOLDL,o:GOLDL});g.box(-3,0,-9,3,5,-6,JAK)}
  q.chest(20,1,60,0,0);q.chest(-50,A+1,-12,0,1);for(const[u,w]of[[16,60],[-16,66],[44,46],[52,24],[-54,28],[20,46]])for(let i=1;i<=22;i++){q(u,i,w,LOG);if(i>7){const r=Math.max(.8,(24-i)*.2+(i%3)*.4);for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)if(a*a+b*b<=r*r&&(a||b))q(u+a,i,w+b,PINE)}}for(const[u,w]of[[16,60],[-16,66],[44,46],[52,24],[-54,28],[20,46]])q(u,23,w,PINE)},
 // 神橋：長 28、寬 7.4 的朱紅木橋
 shin(p){const q=jaQ(p,0,0,0);for(let i=-14;i<=14;i++){const h=Math.round(2.4*Math.cos(i/14*1.571));for(let u=-3;u<=3;u++){q(u,h,i,Math.abs(u)===3?JAR:JAP);if(Math.abs(i)<9)q(u,h-1,i,JAR);for(let y=h+1;y<h+5;y++)q(u,y,i,AIR);if(Math.abs(i)>8)for(let y=0;y<h;y++)q(u,y,i,SBRICK)}for(const s of[-3,3]){q(s,h+1,i,JAR);if(i%4===0){q(s,h+2,i,GOLDL)}}}for(const w of[-7,7]){for(const s of[-3,3])q.box(s,-4,w,s,1,w,BXCO+1);q.box(-3,0,w,3,0,w,BXCO+1)}for(const s of[-6,6])jaLamp(q,s,16);q.chest(6,1,12,3,0)},
 // 華嚴瀑布：97 公尺，懸崖上有觀景台，電梯光柱直達谷底
 kego(p){const q=jaQ(p,0,0,0),K=(u,y,w)=>y%9<2?BASALT:hash(u>>1,y>>2,w>>1)<.55?STONE:COBBLE;let W=0;for(let w=-20;w>-60;w--)if(rjbB(RJKG[0],RJKG[1]+w)[0]>90){W=w;break}
  for(let y=-3;y<=96;y++){const c=W+1;for(let u=-3;u<=3;u++){const f=Math.abs(u)+(y%7===0?1:0)<4;if(f)q(u,y,c,WATER)}if(y<30&&y%3===0)for(const s of[-9,-6,6,9])q(s,y>20?y:y,c+(0),y<24?WATER:K(s,y,c))}
  // 水潭
  for(let u=-22;u<=22;u++)for(let w=W+1;w<=W+34;w++){const d=Math.hypot(u,(w-W-14)*1.2);if(d<19+hash(u>>2,1,w>>2)*3){const g=0;q(u,0,w,AIR);for(let y=1;y<14;y++)if(w>W+2)q(u,y,w,AIR);q(u,-1,w,w<W+7&&Math.abs(u)<6?BXCO:WATER);q(u,-2,w,WATER);q(u,-3,w,STONE)}}for(let i=0;i<14;i++){const u=Math.round((hash(i,1,7)-.5)*36),w=W+5+Math.round(hash(i,2,7)*22);q(u,-1,w,STONE);q(u,0,w,MOSSY)}
  // 觀瀑台
  for(let u=-14;u<=14;u++)for(let w=6;w<=16;w++){q(u,0,w,SBRICK);for(let y=1;y<5;y++)q(u,y,w,AIR);q(u,3,w,AIR)}for(let u=-14;u<=14;u++)q(u,1,6,FENCE);{const g=jaQ(q,-9,0,12);jaHall(g,4,2,3,{r:3,p:BXWD+8,w:SHOJI})}
  q.chest(10,1,12,3,0);
  // 上層觀景台
  {const g=rjbB(RJKG[0]+34,RJKG[1]-30)[0]-RJG;for(let u=28;u<=40;u++)for(let w=-36;w<=-22;w++){q(u,97,w,JAP);for(let y=98;y<104;y++)q(u,y,w,AIR);if(u===28||u===40||w===-22)q(u,98,w,FENCE);if((u===30||u===38)&&(w===-34||w===-24))for(let y=96;y>-1;y--)q(u,y,w,SBRICK)}for(let y=0;y<=99;y++)for(let a=32;a<=36;a++)for(let b=-34;b<=-30;b++){const e=a===32||a===36||b===-34||b===-30;q(a,y,b,e?(y<98&&y>3?SBRICK:y<=3&&b===-30&&a===34?AIR:y>97?AIR:SBRICK):AIR)}q.box(33,0,-33,35,0,-31,SBRICK);q.box(33,97,-33,35,97,-31,JAP);q.box(34,1,-32,34,98,-32,GLIFT);for(let w=-29;w<=8;w++)for(let u=32;u<=36;u++){q(u,0,w,SBRICK);for(let y=1;y<5;y++)q(u,y,w,AIR)}q.box(14,0,6,36,0,10,SBRICK);for(let y=1;y<5;y++)q.box(14,y,7,36,y,10,AIR);q.chest(38,98,-34,0,2);for(let w=-29;w<=5;w+=8)q(34,4,w,GLOW)}}
};
rjbAT=thmAdd({k:'okinawa1',real:1,H:128,n:'真實比例・沖繩',sn:'沖繩巴士票',d:'1 格就是 1 公尺：首里城、中城城跡，還有住著鯨鯊的大水槽',in:'前面就是守禮門，往上走是首里城',R:800,G:RJG,sp:[0,-8,0,.06],fr:[9,-6],fb:JAR,pad:5,col:rjbAcol,trees:rjbAtree,
 marks:[{k:'shrm',n:'守禮門',h:'一進來就看得到的紅瓦門',u:RJSM[0],w:RJSM[1],r:12,br:12,lod:4,a:[0,10]},{k:'shuri',n:'首里城',h:'穿過守禮門往上走，紅色的正殿在最裡面',u:RJSH[0],w:RJSH[1],r:84,br:86,g:RJG+14,lod:4,a:[0,56]},{k:'naka',n:'中城城跡',h:'東邊的山丘上，彎彎的石牆',u:RJNK[0],w:RJNK[1],r:72,br:72,g:RJG+44,lod:4,a:[14,58]},{k:'vill',n:'紅瓦聚落',h:'西邊的村子，屋頂上都有石獅',u:RJVL[0],w:RJVL[1],r:27,br:28,lod:4,a:[0,25]},{k:'aqua',n:'水族館黑潮之海',h:'西南邊的海邊，大水槽裡有鯨鯊',u:RJAQ[0],w:RJAQ[1],r:50,br:56,nf:1,g:RJG,lod:4,a:[0,34]},{k:'beac',n:'珊瑚海灘',h:'一直往南走到海邊，木棧橋下面全是珊瑚',u:RJBE[0],w:RJBE[1],r:34,br:64,nf:1,g:RJG,lod:4,a:[-6,-14]},{k:'manz',n:'萬座毛',h:'東南邊的懸崖，礁岩像一隻大象',u:RJMZ[0],w:RJMZ[1],r:36,br:60,nf:1,g:RJG+20,lod:4,a:[0,-10]}],
 zone:(u,w)=>{const t=rjbA(Math.floor(u),Math.floor(w))[1];return t===4?'珊瑚礁':t===12?'白沙灘':t===2?'紅瓦聚落':t===1?'那霸':w<-100?'首里的山丘':'沖繩'},
 loot:()=>[[ONIGI,2,4,.5],[FISH,2,5,.6],[EMERALD,3,8,.6],[GINGOT,2,6,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]],onStamp(n,N){if(n===N)achieve('rjboki')},tick:rjbTank,clear:rjbDel,
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#7cc8f0',0,0,120,72);R('#e8f4f0',0,34,120,8);R('#28b8c0',0,42,120,14);R('#f4e8c8',0,54,120,18);g.fillStyle='#a03828';for(const[y,a,h]of[[14,24,9],[28,32,6]]){g.beginPath();g.moveTo(60-a*.7,y);g.lineTo(60+a*.7,y);g.lineTo(60+a,y+h);g.lineTo(60-a,y+h);g.fill()}R('#f4f0e8',43,13,34,1);R('#c83028',38,23,44,5);R('#c83028',34,34,52,14);for(let x=36;x<86;x+=8)R('#e8b840',x,35,3,2);R('#702018',56,38,8,10);R('#d8d4c8',28,48,64,6);R('#b8b4a8',52,54,16,18)}});
for(const m of rjbAT.marks)if(RJAB[m.k])m.build=RJAB[m.k];
ACHV.push(['rjboki','沖繩漫遊','從首里城走到珊瑚海灘，到過沖繩的所有地標']);
rjbBT=thmAdd({k:'nikko1',real:1,H:176,n:'真實比例・日光與東京',sn:'東武特急券',d:'1 格就是 1 公尺：東京車站、淺草寺、松本城、日光東照宮和 97 公尺高的瀑布',in:'前面這棟長長的紅磚房子就是東京車站',R:800,G:RJG,sp:[0,6,0,.06],fr:[12,0],fb:BRICK,pad:5,col:rjbBcol,trees:rjbBtree,
 marks:[{k:'tkst',n:'東京車站',h:'一進來就看得到，335 公尺長的紅磚站房',u:RJTK[0],w:RJTK[1],r:172,lx:[172,50],br:174,g:RJG,nf:1,lod:4,a:[0,26]},{k:'kami',n:'雷門與仲見世',h:'東邊的老街，正中間有大燈籠',u:RJKM[0],w:RJKM[1],r:13,br:14,lod:4,a:[0,10]},{k:'senso',n:'淺草寺',h:'從雷門穿過仲見世，一直走到底',u:RJSS[0],w:RJSS[1],r:75,br:75,lod:4,a:[0,64]},{k:'mats',n:'松本城',h:'西南邊，護城河圍著的黑色天守',u:RJMT[0],w:RJMT[1],r:75,br:76,lod:4,a:[2,62]},{k:'ginz',n:'銀山溫泉',h:'西北邊的山谷，雪地裡的木造旅館',u:RJGZ[0],w:RJGZ[1],r:90,lx:[24,88],br:96,nf:1,g:RJG,lod:4,a:[7,80]},{k:'nikk',n:'日光東照宮',h:'北邊的杉樹林，過了紅色神橋再往上走',u:RJNI[0],w:RJNI[1],r:84,br:84,g:RJG+24,lod:4,a:[0,76]},{k:'shin',n:'神橋',h:'東照宮參道的入口，朱紅色的橋',u:RJSN[0],w:RJSN[1],r:9,br:18,nf:1,g:RJG,lod:4,a:[0,16]},{k:'kego',n:'華嚴瀑布',h:'東京車站正北邊的山裡，從 97 公尺高的地方落下來',u:RJKG[0],w:RJKG[1],r:42,br:62,nf:1,g:RJG,lod:4,a:[0,14]}],
 zone:(u,w)=>{const t=rjbB(Math.floor(u),Math.floor(w))[1];return t===6?'仲見世':t===2?'淺草':t===1?'丸之內':t===11?'銀山溫泉':t===8?'河谷':Math.hypot(u-RJNI[0],w-RJNI[1])<200?'日光的杉林':w<-440&&Math.abs(u-RJKG[0])<150?'華嚴瀑布':t===3?'山裡':'東京'},
 loot:()=>[[ONIGI,2,4,.6],[EMERALD,3,8,.6],[GINGOT,2,6,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]],onStamp(n,N){if(n===N)achieve('rjbnik')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#a8cce8',0,0,120,72);g.fillStyle='#5a7a68';g.beginPath();g.moveTo(0,40);g.lineTo(30,14);g.lineTo(62,40);g.fill();R('#eef6fa',29,18,3,24);R('#c8b8a0',0,56,120,16);R('#a84838',6,36,108,20);for(let y=41;y<56;y+=5)R('#f0e4d4',6,y,108,1);for(let x=10;x<112;x+=5)R('#4a3830',x,43,2,3),R('#4a3830',x,48,2,3);R('#38404c',6,32,108,5);for(const x of[24,82]){g.fillStyle='#38404c';g.beginPath();g.arc(x+7,34,9,Math.PI,0);g.fill();R('#a84838',x,34,14,22);R('#f0e4d4',x,40,14,1)}R('#c82828',52,20,16,20);R('#1a1a1a',52,20,16,2);R('#1a1a1a',52,38,16,2);R('#f4ecd8',57,25,6,10)}});
for(const m of rjbBT.marks)if(RJBB[m.k])m.build=RJBB[m.k];
ACHV.push(['rjbnik','日光與東京','從東京車站走到華嚴瀑布，到過所有地標']);
/* 導覽員、水槽裡的魚 */
Object.assign(RCNSAY,{shrm:['匾額上寫著「守禮之邦」，意思是很重視禮節的國家。'],shuri:['正殿外面看是兩層，裡面其實有三層樓。','2019 年的大火燒掉了正殿，後來照原樣重新蓋起來。','台階旁的兩根大龍柱，是琉球國王的象徵。'],naka:['這裡的石牆順著山的形狀彎來彎去，六百多年了還很堅固。','石頭是琉球石灰岩，以前是海底的珊瑚。'],vill:['屋頂上的石獅叫 shisa，張嘴的招福，閉嘴的守福。','大門後面的矮牆叫 hinpun，可以擋風，也擋住外面的視線。'],aqua:['大水槽長 35 公尺、深 10 公尺，裝了 7500 噸海水。','鯨鯊身長 8.7 公尺，嘴巴很大，卻只吃小小的浮游生物。','右邊的走廊可以走進水槽裡的玻璃小屋，電梯光柱通到水面上。'],beac:['珊瑚是動物不是植物，請不要踩到牠們。'],manz:['「萬座毛」的意思是可以坐一萬個人的草原。','懸崖被海浪沖出一個洞，看起來像大象的鼻子。'],
 tkst:['站房長 335 公尺，1914 年開業，2012 年恢復成原來三層樓的樣子。','抬頭看圓頂裡面，八個角落都有老鷹浮雕。','後面的月台停著一列新幹線。'],kami:['大燈籠高 3.9 公尺，重約 700 公斤。','左邊是雷神，右邊是風神。往裡面走就是 250 公尺長的仲見世。'],senso:['寶藏門後面掛著 4.5 公尺長的大草鞋。','五重塔連底座有 53 公尺高。','大香爐的煙，聽說碰到哪裡，哪裡就會變好。'],mats:['外牆塗黑漆，所以也叫「烏鴉城」。','從外面看是五層，裡面有六層。','旁邊有紅欄杆的是月見櫓，專門用來賞月。'],ginz:['這些旅館大多是一百年前蓋的，晚上點起煤氣燈最漂亮。','最裡面的白銀瀑布高 22 公尺。'],nikk:['陽明門上有五百多個雕刻，看一整天都看不完，所以又叫「日暮之門」。','神廄舍的三隻猴子：不看、不聽、不說。','五重塔中間的柱子是吊起來的，地震時會跟著搖。'],shin:['神橋長 28 公尺，以前只有將軍和天皇的使者可以走。'],kego:['水從 97 公尺高的懸崖一口氣落下來。','坐電梯光柱可以到上面的觀景台。']});
rjbAT.spawn=()=>{rcnSpawn();const u=P.p.x-THX,w=P.p.z-rjbAT.Z;if(Math.hypot(u-RJAQ[0],w-RJAQ[1])<70){let c=0;for(const m of mobs)if(m.type==='fish')c++;for(let i=c;i<9;i++){const x=THX+RJAQ[0]-13+Math.random()*22,z=rjbAT.Z+RJAQ[1]-24+Math.random()*21;if(!loadedAt(Math.floor(x),Math.floor(z)))break;const y=RJG+2+(Math.random()*7|0);if(getBlock(Math.floor(x),y,Math.floor(z))===WATER)spawnMob('fish',x,y,z)}}};
rjbBT.spawn=()=>rcnSpawn();
/* 遠景：和 realkorea.js 一樣，地形照抓，房子改成一棟一個方盒子 */
{const f=fvLand;fvLand=function(T,a0,b0,n){if(T!==rjbAT&&T!==rjbBT)return f(T,a0,b0,n);rkoFv=1;try{f(T,a0,b0,n)}finally{rkoFv=0}
 const p=[],c=[],ix=[],A=T===rjbAT,col=A?rjbA:rjbB,G=RJG,S=n*8,mix=(a,b,k)=>a.map((v,i)=>v*(1-k)+b[i]*k),bx=(u,w,du,dw,y0,y1,k,k2)=>{const v=(x,y,z)=>[u+x*du,y?y1:y0,w+z*dw];for(const[F,sh]of[[[[0,0,0],[1,0,0],[0,1,0],[1,1,0]],.7],[[[0,0,1],[1,0,1],[0,1,1],[1,1,1]],.7],[[[0,0,0],[0,0,1],[0,1,0],[0,1,1]],.8],[[[1,0,0],[1,0,1],[1,1,0],[1,1,1]],.8],[[[0,1,0],[1,1,0],[0,1,1],[1,1,1]],1]]){const o=p.length/3;for(const q of F){p.push(...v(...q));const m=sh===1?k2:k;c.push(m[0]*sh,m[1]*sh,m[2]*sh)}ix.push(o,o+1,o+2,o+2,o+1,o+3)}},W0=fvCol(BXCO,1),D0=fvCol(KWARA,1),gl=fvCol(TGLS,1),R0=fvCol(TERRA+2,1),L=(A?rjbAL:rjbBL),L1=L(1),L2=L(2),
 each=(PU,PW,N,x0,sx,z0,sz,t,g)=>{for(let cu=Math.floor(a0/PU);cu<=(a0+S)/PU;cu++)for(let cw=Math.floor(b0/PW);cw<=(b0+S)/PW;cw++)for(let i=0;i<N;i++)for(let j=0;j<2;j++){const U=cu*PU+x0+i*sx,W=cw*PW+z0+j*sz;if(U<a0||U>=a0+S||W<b0||W>=b0+S||col(U,W)[1]!==t)continue;g(U,W,j)}};
 each(72,52,4,12,15,12,20,1,(U,W,j)=>{if(hash(U,8,W)<.06||!L1(U,W,14,19))return;const q=hash(U,5,W),C=[BXCO+1,BXCO,BXCO+2,TERRA+1,BRICK,CALCITE,BXCO+1][hash(U,8,W)*7|0],H1=Math.max(2,Math.round((3+q*q*13)*(A?.8:1.25)))*3+2;bx(U,W+(j?2:0),14,18,G,G+H1+2,mix(fvCol(C,1),gl,hash(U,6,W)<.6?.45:.2),fvCol(BXCO+2,1))});
 if(A)each(44,40,2,5,20,5,18,2,(U,W)=>{if(!L2(U,W,18,16)||hash(U,6,W)<.05)return;bx(U+3,W+1,14,10,G,G+7,mix(W0,fvCol(BXWD+9,1),.5),R0)});
 else{each(52,36,4,8,11,8,14,2,(U,W,j)=>{if(hash(U,5,W)<.07||!L2(U,W,10,13))return;bx(U,W+(j?2:0),11,12,G,G+9,mix(W0,fvCol(BXWD+9,1),.5),D0)});for(let w=25;w<236;w+=46)for(const u of[320,335])if(u>=a0&&u<a0+S&&w>=b0&&w<b0+S)bx(u,w,6,42,G,G+6,fvCol(JAR,1),D0)}
 if(ix.length)fvMk(p,c,ix)}}
rjbAM.clear();rjbBM.clear();
