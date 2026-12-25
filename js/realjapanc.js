'use strict';
/* 真實比例：九州（kyushu1）、北海道（hokkaido1）。1 格 = 1 公尺，地面 G=12。
   零件用 nippon.js 的 ja*、realchina.js 的 rcn*、realkorea.js 的 rko*、realjapanb.js 的 rjb* */
const RJCG=12;let rjcAT=null,rjcBT=null;
const rjcRd=(L,u,w)=>{let n=999,k=-1;for(const[a,b,x,y,q,t]of L){const l=(x-a)**2+(y-b)**2||1,f=clamp(((u-a)*(x-a)+(w-b)*(y-b))/l,0,1),d=Math.hypot(u-a-f*(x-a),w-b-f*(y-b))-q;if(d<n){n=d;k=t}}return[n,k]};
const rjcNr=(T,u,w)=>T.all.some(m=>m.lx?rkoBox(u-m.u,w-m.w,...m.lx)<=0:Math.hypot(u-m.u,w-m.w)<=m.r);
/* 城的石牆：底下斜、越往上越陡（武者返） */
const rjcIsh=(q,U,W,a,b,y0,y1,E,top)=>{for(let y=y0;y<=y1;y++){const e=Math.round(((y1-y)/(y1-y0))**1.9*E),A=a+e,B=b+e;for(let u=-A;u<=A;u++)for(let w=-B;w<=B;w++){const d=rkoBox(u,w,A,B);if(d>-3||y===y1)q(U+u,y,W+w,y===y1&&d<-1?top:jaStn(U+u,y,W+w))}}};
/* 天守：S 是每層的半寬；黑色下見板、白牆、每層一圈屋簷，裡面有梯子 */
function rjcTen(q,U,Y,W,S,o={}){const g=jaQ(q,U,Y,W),n=S.length,hs=o.hs||4;let y=0;S.forEach(([a,b],i)=>{g.box(-a,y,-b,a,y,b,JAP);g.room(-a,y+1,-b,a,y+hs-1,b,(u,Z,w)=>{const m=Math.abs(w)===b?u:w,c=Z-y;return c<hs-1?(c===2&&(m+60)%4===1?LITW:JAK):JAW});g.box(-a,y+hs,-b,a,y+hs,b,JAP);
  if(i<n-1){const[c,d]=S[i+1];rcnRoof(g,y+hs-1,a+2,b+2,1,{k:KWARA,k2:BXCO+2,un:JAW,ed:BXCO,r:BXCO+2,ia:Math.min(c,a),ib:Math.min(d,b),lift:1,pw:1.1})}else jaRoof(g,a+2,b+2,y+hs,{h:o.rh||4,g:a-1,o:o.o});for(const s of[-a+2,a-2])g(s,y+hs-1,0,SPLAMP);y+=hs});
 for(let v=1;v<=(n-1)*hs;v++)g(2,v,-1,BXWD+9);g.lad(2,1,(n-1)*hs,0,0);for(const[i,k]of o.gb||[])jaGab(g,0,i*hs+hs,S[i][1]+2,k,3);return g}
/* ---- 九州的地形 ---- */
const RJKU=[0,-170],RJOU=[-250,110],RJGU=[-590,130],RJHI=[290,130],RJBP=[330,-190],RJAS=[40,-560],RJCR=[300,-600];
const RJCL=[[-250,60,120,20],[-330,-330,220,60],[330,-330,120,46],[560,-120,200,52],[600,380,240,46],[-180,-560,150,44],[RJCR[0],RJCR[1],260,104]];
const RJCR1=[[0,20,0,-64,5,9],[0,20,0,330,5,9],[-250,20,470,20,5,9],[-250,20,-250,60,4,9],[330,20,330,-130,5,9],[-250,160,-330,160,4,5],[0,-20,-130,-60,4,10],[-130,-60,-130,-330,4,10],[-130,-330,20,-430,4,10],[150,-540,236,-586,3,10]];
const rjcAM=new Map();function rjcA(u,w){const key=(u+2000)*8192+w+2000;let c=rjcAM.get(key);if(c)return c;let h=0,t=0;const R=Math.hypot(u,w);for(const[a,b,r,H0]of RJCL){const d=((u-a)**2+(w-b)**2)/(r*r);if(d<1)h=Math.max(h,H0*(1-d)**1.5)}if(R>700&&u>-250)h=Math.max(h,sm(700,840,R)*(36+N.b.n2(u/70,w/70)*20));
 if(h>1){t=3;h+=(N.b.n2(u/50,w/50)*5+N.c.n2(u/22,w/22)*2)*Math.min(1,h/25)}
 // 阿蘇草千里：直徑幾百公尺的草原，四周隆起，中間有水池
 {const d=Math.hypot(u-RJAS[0],w-RJAS[1]),k=1-sm(120,190,d);if(k>0){h=h*(1-k)+(12+26*sm(70,150,d))*k;if(d<150)t=0;const p=Math.min(Math.hypot((u-RJAS[0]+24)/40,(w-RJAS[1]+10)/26),Math.hypot((u-RJAS[0]-42)/26,(w-RJAS[1]+24)/18))+N.c.n2(u/12,w/12)*.14;if(p<1){h=RJCG>0?10.4:0;t=8}}}
 // 中岳火山口：半徑 90、深 60，底下是乳藍色的熱水
 {const d=Math.hypot(u-RJCR[0],w-RJCR[1]);if(d<230){const n=N.c.n2(u/16,w/16)*3;if(d<92){h=Math.max(38,92-(92-d)*1.35+n);t=7;if(d<52){h=36;t=14}}else if(d<135){h=91+n*.6-(d-92)*.62;t=7}}}
 h=thmFlat(rjcAT,u,w,h+RJCG,30);if(h<RJCG+1.2&&t===3)t=0;const nr=rjcNr(rjcAT,u,w),co=u+400+N.a.n2(w/60,2)*16;
 if(co<0&&h<RJCG+4){h=RJCG-1-Math.min(8,-co/7);t=co>-6?12:4;if(t===12)h=RJCG-1}else if(co<14&&!nr&&t===0){t=12;h=RJCG}
 if(!nr&&(t===0||t===3)){const[d,k]=rjcRd(RJCR1,u,w),A=Math.hypot(u-RJAS[0],w-RJAS[1])<165||Math.hypot(u-RJCR[0],w-RJCR[1])<220;if(d<=.4){t=k;if(!A)h=RJCG}else if(d<28&&h>RJCG&&!A){h=RJCG+(h-RJCG)*d/28;if(h<RJCG+1.2)t=0}}
 // 廣島的元安川
 if(Math.abs(u-RJHI[0]+62)<=22&&w>44&&w<700&&t!==9){h=RJCG-4;t=4}
 if(t===0&&!nr&&h<=RJCG+.8){h=RJCG;if(w>30&&w<330&&u>-190&&u<560)t=1;else if(w>-66&&w<16&&u>-190&&u<280)t=2}
 c=[clamp(Math.round(h),3,130),t];if(rjcAM.size>300000)rjcAM.clear();rjcAM.set(key,c);return c}
const rjcAL=rkoLots(rjcA,()=>rjcAT);
/* 一欄方塊：兩個世界共用 */
function rjcCol(T,F,L1,L2,u,w,set){const G=RJCG,[h,t]=F(u,w),q=hash(u,71,w);set(0,BEDROCK);for(let y=1;y<h;y++)set(y,t===7||t===14?(hash(u>>1,y>>1,w>>1)<.4?BASALT:y%7<2?TERRA+3:STONE):y>h-4?(t===4||t===12?SANDSTONE:DIRT):STONE);
 const FL=[WFL,WFL+4,FLOWER_R,WFL+3,WFL,WFL+1,FLOWER_Y,WFL+2];set(h,[GRASS,0,GRASS,GRASS,SANDSTONE,q<.3?STONE:SBRICK,0,hash(u>>2,5,w>>2)<.5?BASALT:q<.6?STONE:COBBLE,DIRT,ROAD,q<.4?DIRT:SANDSTONE,SNOWB,SAND,GRASS,BXCO+8][t]||GRASS);
 if(t===4||t===8||t===14){for(let y=h+1;y<(t===4?G:h+(t===14?3:1));y++)set(y,WATER);if(t===8)set(h,WATER);return}
 if(t===1)return rkoCity(u,w,set,G,L1,{h:.9});if(t===2)return rkoMachi(u,w,set,G,L2);if(t===9){if(rkoMod(u+w,6)<3&&(Math.abs(w-20)<.5||Math.abs(u)<.5))set(h,ROADL);return}
 if(t===13){const i=rkoMod(Math.floor((u*.8+w*.45)/7),8),k=[BXCO+10,BXCO+6,BXCO+4,GRASS,BXCO+10,BXCO+11,BXCO+6,BXCO][i];for(let y=h-2;y<=h;y++)set(y,k);if(!rkoFv&&q<.75)set(h+1,FL[i]);return}
 if(t===5||t===10||t===7||t===12||t===11||thmNear(T,u,w,0))return;
 if(q<(t===3?.16:.09))set(h+1,q<.03?FERN:TALLGRASS);else if(q<(t===3?.21:.092))set(h+1,BUSH);else if(t===0&&q>.994)set(h+1,WFL+3)}
function rjcTr(T,F,u,w,put,cold){const q=hash(u,7,w);if(q>.03)return;const[h,t]=F(u,w);if(t!==0&&t!==3||q>(t===3?.026:.0035)||thmNear(T,u,w,5)||h>RJCG+80)return;if(!cold&&(Math.hypot(u-RJAS[0],w-RJAS[1])<175||Math.hypot(u-RJCR[0],w-RJCR[1])<230))return;for(const[a,b]of[[4,0],[-4,0],[0,4],[0,-4]]){const k=F(u+a,w+b)[1];if(k!==0&&k!==3)return}
 const v=hash(u,3,w),k=hash(u,11,w);if(cold&&k<.55)return void jaSug(put,u,h,w,8+(v*6|0));if(k<.3)rkoPin(put,u,h,w,6+(v*4|0));else jaSak(put,u,h,w,4+(v*4|0),k<.85?LEAVES:cold?MPL+(k*97|0)%3:PINKLEAF)}
const RJCA={
 // 熊本城：黑牆的大天守 30 公尺、小天守 19，西北角宇土櫓立在 21 公尺高的石牆上
 kuma(p){const q=jaQ(p,0,0,0),T=13;for(let u=-86;u<=86;u++)for(let w=-86;w<=86;w++)if(Math.hypot(u,w)<86)q(u,0,w,Math.abs(u)<5&&w>40?SAND:GRASS);
  // 西邊和北邊的空堀
  for(let u=-72;u<=-46;u++)for(let w=-64;w<=20;w++){const e=Math.min(u+72,20-w,w+64),d=Math.min(8,e);if(d>0){for(let y=1-d;y<=0;y++)q(u,y,w,AIR);q(u,-d,w,GRASS)}}
  rjcIsh(q,0,-8,44,42,1,T,6,SAND);for(let w=-56;w<=20;w++)for(let y=-8;y<=T;y++){const e=Math.round(((T-y)/21)**1.9*8);for(let u=-44-e;u<=-42;u++)q(u,y,w,jaStn(u,y,w))}
  for(let u=-40;u<=40;u++)for(let w=-46;w<=30;w++)if(hash(u>>2,3,w>>2)<.35)q(u,T,w,GRASS);
  // 南邊的石階與櫓門
  for(let i=0;i<T;i++)for(let u=-4;u<=4;u++){q.box(u,0,35+i,u,T-1-i,35+i,jaStn(u,i,3));q.st(u,T-i,35+i,BXST+1,3);for(let y=T+1-i;y<=T+5;y++)q(u,y,35+i,AIR)}for(const s of[-5,5])for(let i=0;i<=T+1;i++)q.box(s,0,34+i,s,T+1-i,34+i,jaStn(s,i,4));
  for(const s of[-1,1])jaWall(q,s*6,33,s*43,33,T);jaWall(q,43,33,43,-49,T);jaWall(q,43,-49,-30,-49,T);jaWall(q,-43,33,-43,-28,T);{const g=jaQ(q,0,T,27);jaGate(g,7,3,5,4,{s:3,d:3,p:JAK,w:JAW})}
  // 大天守和小天守
  rjcIsh(q,4,-26,13,12,T,T+6,5,JAP);rjcTen(q,4,T+6,-26,[[12,11],[11,10],[9,8],[8,7],[6,5],[5,4]],{rh:5,gb:[[0,4],[2,3]],o:GOLDL});rjcIsh(q,-17,-19,8,8,T,T+5,3,JAP);rjcTen(q,-17,T+5,-19,[[7,7],[6,6],[5,5],[4,4]],{rh:3,gb:[[1,3]],hs:4});
  // 入口：大天守南面的石階
  for(let i=0;i<=6;i++)for(let u=2;u<=6;u++){q.box(u,T,-13+i,u,T+6-i,-13+i,jaStn(u,i,1));if(i)q.st(u,T+7-i,-13+i,BXST+1,3);for(let y=T+7-i+(i?1:0);y<=T+10;y++)q(u,y,-13+i,AIR)}q.box(2,T+7,-15,6,T+9,-14,AIR);q.box(-13,T+6,-23,-6,T+6,-20,JAP);q.box(-13,T+7,-22,-6,T+9,-21,AIR);
  // 宇土櫓
  rjcTen(q,-34,T,-40,[[8,7],[7,6],[6,5],[5,4]],{hs:4,rh:3,gb:[[0,3]]});q.box(-35,T+1,-33,-33,T+3,-33,AIR);
  // 本丸御殿、大銀杏（熊本城也叫銀杏城）
  {const g=jaQ(q,25,T,6);jaHall(g,14,9,5,{p:BXWD+9,w:(u,y,w)=>(u+w)%4===2?SHOJI:JAW,r:6,d:2,s:4});for(let u=-13;u<=13;u++)for(let w=-8;w<=8;w++)g(u,0,w,TATAM);g.box(-13,1,-8,13,4,-8,GOLDL);for(let u=-10;u<=10;u+=5)g(u,4,0,CHOJI);g.chest(9,1,-5,5,1)}jaSak(q,-14,T,8,9,MPL+2);
  q.chest(12,T+7,-22,0,1);q.chest(1,T+27,-28,5,2);q.chest(-38,T+1,-43,5,1);for(const[a,b]of[[-20,62],[22,60],[62,20],[64,-20],[-64,50],[40,58],[-40,60]])jaSak(q,a,0,b,5,PINKLEAF)},
 // 大浦天主堂與哥拉巴園（1865 年、1863 年）
 oura(p){const q=jaQ(p,0,0,0),B=BXCO,D=KWARA;for(let u=-52;u<=52;u++)for(let w=-46;w<=50;w++)if(Math.hypot(u,w)<54)q(u,0,w,GRASS);const Y=5;q.box(-34,0,-34,-6,Y,14,(SBRICK));
  for(let i=0;i<Y;i++)for(let u=-26;u<=-14;u++){q.box(u,0,15+i,u,Y-1-i,15+i,SBRICK);q.st(u,Y-i,15+i,BXST+1,3)}for(let w=20;w<=50;w++)q.box(-23,0,w,-17,0,w,SBRICK);
  // 教堂：中殿加兩側廊，三座小尖塔，尖拱窗
  const c=jaQ(q,-20,Y,-8);c.box(-8,0,-20,8,0,14,BXCO+1);c.room(-8,1,-20,8,8,14,(u,y,w)=>{const e=Math.abs(u)===8,m=e?rkoMod(w,5):-1;return e&&(m===2||m===3)&&y>2&&y<8?[SGLASS,SGLASS+1,SGLASS+2,SGLASS+3][(y+m)%4]:B});c.room(-4,9,-20,4,14,14,(u,y,w)=>Math.abs(u)===4&&rkoMod(w,5)===2&&y>10&&y<13?SGLASS+2:B);
  for(let w=-21;w<=15;w++){for(let i=0;i<=5;i++)for(const s of[-1,1]){c(s*i,20-i,w,D);if(i<5)for(let y=15;y<20-i;y++)c(s*i,y,w,w===14||w===-20?B:AIR)}for(let i=5;i<=9;i++)for(const s of[-1,1])c(s*i,9+Math.round((9-i)*.6),w,D)}
  for(let w=-15;w<=10;w+=5)for(const s of[-4,4]){c.box(s,1,w,s,12,w,BXWD+9);c(s*.75,12,w,BXWD+9);c(s*.5,13,w,BXWD+9);c(0,14,w,BXWD+9);c(s*2-Math.sign(s),6,w,CHOJI)}for(let w=-10;w<=8;w+=2)for(const s of[-1,1])c.box(s>0?1.99|0||2:-3,1,w,s>0?3:-2,1,w,BXST+7>0?BXWD+9:0);
  c.box(-3,1,-18,3,2,-18,B);c.box(-1,3,-19,1,8,-19,GOLDL);c(0,3,-18,GLOW);for(const s of[-2,2])c(s,3,-18,CHOJI);c.box(0,5,-18,0,8,-18,BXWD+9);c.box(-1,7,-18,1,7,-18,BXWD+9);
  for(let u=-1;u<=1;u++)for(let y=1;y<=5;y++)c(u,y,14,y===5&&u?B:AIR);for(let u=-2;u<=2;u++)for(let y=9;y<=13;y++)if(Math.abs(u)+(y>11?y-11:0)<=2)c(u,y,14,SGLASS+2);for(const s of[-6,6])for(let y=2;y<=5;y++)c(s,y,14,y===5||Math.abs(s)===6?SGLASS+1:B);
  for(let y=15;y<=19;y++)c.room(-2,y,9,2,y,13,(u,Z,w)=>Math.abs(u)<2&&y>16&&y<19?AIR:B);for(let y=20;y<=28;y++){const r=Math.round((28-y)*.3);c.box(-r,y,11-r,r,y,11+r,D)}c.box(0,29,11,0,31,11,B);c.box(-1,30,11,1,30,11,B);for(const s of[-7,7]){c.box(s-1,9,12,s+1,13,14,B);for(let y=14;y<=18;y++)c.box(s-(y<16?1:0),y,13-(y<16?1:0),s+(y<16?1:0),y,13+(y<16?1:0),D)}c.chest(6,1,12,3,1);
  // 哥拉巴宅：三葉草形的平房，一整圈迴廊
  const g=jaQ(q,24,1,-10);g.box(-16,-1,-12,16,0,14,STONE);const lobe=[[0,0,9,7],[-9,5,5,6],[9,5,5,6]];const D0=(u,w)=>Math.min(...lobe.map(([a,b,x,z])=>{const f=w>b+z-4?Math.max(0,(w-b-z+4)):0;return Math.max(Math.abs(u-a)-x+f*.6,Math.abs(w-b)-z)}));for(let u=-17;u<=17;u++)for(let w=-12;w<=15;w++){const d=D0(u,w);if(d>2.6)continue;g(u,0,w,d>0?SBRICK:JAP);const e=d>-1&&d<=0;for(let y=1;y<=4;y++)g(u,y,w,e?((u+w)%3===0?JAW:y===1?JAW:y<4?GLASS:BXCO+7):d>1.6&&(u+w*2)%5===0?BXCO+7:AIR);g(u,5+Math.round(Math.min(4,Math.max(0,2.6-d)*.5)),w,D)}
  for(let y=1;y<=3;y++)g.box(-1,y,5,1,y,9,AIR);g.box(-3,1,-4,3,1,-4,JAP);g(0,4,0,CHOJI);g.chest(-5,1,-4,5,1);g.box(4,1,-5,5,2,-5,BOOKSH);
  // 花園、噴水池、看港口的長廊
  for(let u=8;u<=42;u++)for(let w=12;w<=38;w++){const k=hash(u>>1,5,w>>1);if(rkoMod(u,9)<3||rkoMod(w,9)<3)q(u,0,w,SBRICK);else if(k<.7)q(u,1,w,[WFL+1,WFL+2,FLOWER_R,WFL+3][k*5.7|0])}for(let u=21;u<=29;u++)for(let w=21;w<=29;w++){const d=Math.hypot(u-25,w-25);if(d<5){q(u,0,w,d<3.4?WATER:SBRICK);q(u,1,w,d<3.4?AIR:BXCO+1)}}q.box(25,0,25,25,2,25,BXCO);q(25,3,25,FOUNTAIN);for(const[a,b]of[[4,30],[44,8],[-40,20],[-42,-14],[2,-34]])jaSak(q,a,0,b,6,LEAVES)},
 // 廣島原爆圓頂館：1945 年 8 月 6 日以後保存的樣子。圍欄外參觀，不放寶箱
 hiro(p){const q=jaQ(p,0,0,0),K=(u,y,w)=>{const h=N.c.n2((u+w)/6,y/4+(u-w)/9);return h>.02?BRICK:hash(u,y,w)<.15?STONE:BXCO+1};for(let u=-36;u<=40;u++)for(let w=-34;w<=40;w++)if(Math.hypot(u,w)<44)q(u,0,w,Math.abs(w-26)<4||Math.abs(u+30)<3?SBRICK:GRASS);
  const H=(u,w)=>{const c=Math.hypot(u,w);let h=9+N.c.n2(u/5,w/5)*7+hash(u>>1,2,w>>1)*2;if(c<13)h+=4;return Math.max(1,Math.min(14,Math.round(h)))};
  // 三層樓的外牆：後面直的，面向河的一側往前彎
  const W=[];for(let u=-24;u<=24;u++){const f=Math.round(9-Math.pow(Math.abs(u)/24,2)*5);W.push([u,f],[u,-9]);if(Math.abs(u)>6&&Math.abs(u)<19&&u%4===0)for(let w=-8;w<f;w++)if(hash(u,4,w)<.5)W.push([u,w,1])}for(let w=-9;w<=4;w++)for(const s of[-24,24])W.push([s,w]);
  for(const[u,w,i]of W){const h=i?Math.round(H(u,w)*.45):H(u,w),m=Math.abs(u)===24?w:u;for(let y=1;y<=h;y++){const v=rkoMod(m,4),s=(y-1)%5;if(!i&&v>0&&v<3&&s>0&&s<4&&y<14){if(s===3&&hash(u,y,w)<.12)q(u,y,w,STONE);continue}q(u,y,w,K(u,y,w))}}
  for(let u=-23;u<=23;u++)for(let w=-8;w<=8;w++){const r=hash(u>>1,6,w>>1);q(u,0,w,r<.5?STONE:COBBLE);if(r<.16)q(u,1,w,r<.08?BRICK:COBBLE)}
  // 中央橢圓形的樓梯間和圓頂的鋼骨（直徑 11）
  for(let y=1;y<=18;y++)for(let a=0;a<48;a++){const t=a/48*6.283,u=Math.round(Math.cos(t)*6),w=Math.round(Math.sin(t)*6),v=a%8;if(v>1&&v<6&&(y-1)%5>0&&(y-1)%5<4||y>14&&hash(a>>1,y>>1,5)<.25)continue;q(u,y,w,y%5===0?BXCO+1:K(u,y,w))}
  for(let y=19;y<=25;y++){const r=5.6*Math.sqrt(Math.max(0,1-((y-19)/6.6)**2));for(let a=0;a<12;a++){const t=a/12*6.283;q(Math.round(Math.cos(t)*r),y,Math.round(Math.sin(t)*r),BXWA?IRONBLK:0)}if(y%2===1)for(let a=0;a<40;a++){const t=a/40*6.283;q(Math.round(Math.cos(t)*r),y,Math.round(Math.sin(t)*r),FENCE)}}q.box(-1,25,-1,1,25,1,FENCE);
  // 圍欄、慰靈的花和水、樹
  for(let u=-29;u<=29;u++)for(const w of[-14,15])q(u,1,w,FENCE);for(let w=-14;w<=15;w++)for(const u of[-27,29])q(u,1,w,FENCE);q.box(-2,1,20,2,1,20,BXCO+1);for(let u=-2;u<=2;u++)q(u,2,20,WFL+3);for(let u=8;u<=12;u++)for(let w=18;w<=21;w++)q(u,0,w,u===8||u===12||w===18||w===21?SBRICK:WATER);for(const[a,b]of[[-20,34],[20,34],[34,10],[34,-12],[-34,10],[-10,-28],[14,-28]])jaSak(q,a,0,b,6,LEAVES);for(const s of[-16,16]){q.box(s,1,24,s,3,24,LPOST);q(s,4,24,GLOW)}},
 // 別府地獄：海地獄（藍）、血池地獄（紅）、白池、泥地獄、龍捲地獄的間歇泉
 bepp(p){const q=jaQ(p,0,0,0);for(let u=-54;u<=54;u++)for(let w=-46;w<=54;w++)if(Math.hypot(u,w)<56)q(u,0,w,Math.abs(u)<3||Math.abs(w-22)<3||Math.abs(w+18)<2?SBRICK:hash(u,3,w)<.12?MOSS:GRASS);
  const P=(U,W,a,b,k,f)=>{for(let u=-a-2;u<=a+2;u++)for(let w=-b-2;w<=b+2;w++){const d=Math.hypot(u/a,w/b)+N.c.n2((u+U)/6,(w+W)/6)*.16;if(d<1){q(U+u,-3,W+w,STONE);q(U+u,-2,W+w,k);q(U+u,-1,W+w,f===2?k:WATER);q(U+u,0,W+w,f===2?k:f?f:AIR);if(f===2&&hash(u,1,w)<.05)q(U+u,1,W+w,SLAB_S)}else if(d<1.22)q(U+u,0,W+w,STONE),q(U+u,1,W+w,hash(u,1,w)<.6?STONE:MOSSY);else if(d<1.3)q(U+u,1,W+w,FENCE)}};
  P(-28,2,17,13,BXCO+8,SGLASS+2);P(28,2,17,12,TERRA+2,SGLASS);P(-28,-34,11,8,BXCO,0);P(24,-34,9,7,TERRA+3,2);for(const[a,b]of[[-28,2],[28,2],[-28,-34],[24,-34]])for(let i=0;i<3;i++){const x=a-6+i*6,z=b+(i%2?3:-3);q(x,0,z,STONE);q(x,1,z,GEYSER)}
  // 紅色鳥居、稻荷小祠、龍捲地獄
  jaTo(q,-28,0,24,3,6);{const g=jaQ(q,-46,0,22,3);jaHall(g,2,2,3,{r:2,d:0})}q.box(-6,0,-44,6,0,-36,STONE);for(let u=-6;u<=6;u++)for(let y=1;y<=5-Math.abs(u)/2;y++)q(u,y,-44,hash(u,y,1)<.5?STONE:MOSSY);q(0,0,-40,GEYSER);
  // 足湯、蒸籠小屋（地獄蒸）、茶屋
  {const g=jaQ(q,20,0,38);jaHall(g,9,5,4,{p:BXWD+8,open:1,r:4,k:HAYR,e:HAYR,f:SBRICK});for(let u=-6;u<=6;u++)for(let w=-1;w<=1;w++)g(u,0,w,WATER);g.box(-7,1,-3,7,1,-3,JAP);g.chest(7,1,3,5,0)}
  {const g=jaQ(q,-20,0,38);jaHall(g,10,6,5,{p:BXWD+9,r:5,d:2,w:(u,y,w)=>(u+w)%3===0?SHOJI:JAW});for(let u=-7;u<=7;u+=3){g(u,1,-3,BARREL);g(u,2,-3,HAYR)}g(0,4,0,CHOJI);g.chest(8,1,2,5,1)}for(const s of[-1,1])for(const w of[14,30,46])jaLamp(q,s*5,w);for(const[a,b]of[[-48,-14],[48,-14],[0,-26],[46,24],[-8,8],[8,10]])jaPine(q,a,0,b,5)},
 // 阿蘇草千里：兩個淺水池、放牧的馬、休息站
 asoo(p){const q=jaQ(p,0,0,0);for(let u=-14;u<=14;u++)for(let w=-10;w<=12;w++)q(u,0,w,w>5?SBRICK:GRASS);const g=jaQ(q,0,0,-3);jaHall(g,11,5,5,{p:BXWD+9,w:(u,y,w)=>y>1&&(u+w)%3?GLASS:BXWD+9,r:4,d:1,k:TERRA+3});for(let u=-8;u<=8;u+=4)g(u,1,1,DTAB);g.box(-9,1,-3,-4,1,-3,PLANKS);g(0,4,0,CHOJI);g.chest(8,1,-3,5,1);for(let u=-14;u<=14;u++)if(Math.abs(u)>2)q(u,1,12,FENCE)},
 // 中岳火山口：從邊緣往下看，乳藍色的火口湖冒著煙
 crat(p){const q=jaQ(p,0,0,0);for(let u=-7;u<=7;u++)for(let w=-6;w<=6;w++){q(u,0,w,SBRICK);for(let y=1;y<6;y++)q(u,y,w,AIR)}for(let w=-6;w<=6;w++)q(7,1,w,FENCE);for(const w of[-4,4]){for(let x=-5;x<=-2;x++)for(let z=-1;z<=1;z++)for(let y=1;y<=3;y++)q(x,y,w+z,y===3||x===-5||z?BXCO+1:AIR)}q.chest(4,1,0,3,1)},
};
/* 軍艦島：島寬 160，只蓋北邊 260 公尺這一段。混凝土大樓只剩骨架 */
function rjcRu(q,U,Y,W,a,b,n,s=0){const g=jaQ(q,U,Y,W),C=(u,y,w)=>{const h=hash(u>>2,y>>2,w>>2),j=hash(u,y,w);return j<.05?TERRA+3:h<.62?BXCO+1:j<.5?STONE:BXCO+1};for(let i=0;i<n;i++)for(let u=-a;u<=a;u++)for(let w=-b;w<=b;w++){const y=i*4,e=Math.abs(u)===a,f=Math.abs(w)===b,in1=s&&Math.abs(u)<a-7&&Math.abs(w)<b-7,ed=s&&!in1&&(Math.abs(u)===a-7&&Math.abs(w)<=b-7||Math.abs(w)===b-7&&Math.abs(u)<=a-7),r=hash(u>>2,i,w>>2);if(in1)continue;const lost=i===n-1&&r<.35;if(lost)continue;if(r>.07||e||f)g(u,y+4,w,C(u,y,w));if(e||f||ed){const m=e||ed&&Math.abs(u)===a-7?w+b:u+a;for(let k=1;k<4;k++)if(m%4===0||k===1&&hash(u,i,w)<.8||hash(u>>1,i*3+k,w>>1)<.1)g(u,y+k,w,C(u,y+k,w));else if(k===3&&hash(u,i,w)<.05)g(u,y+k,w,BXWD+9)}else if((u+a)%8===0&&(w+b)%4===0)g.box(u,y+1,w,u,y+3,w,C(u,y,w));else if(i===0&&r<.12)g(u,1,w,r<.06?COBBLE:MOSSY)}
 for(let i=0;i<14;i++){const u=Math.round((hash(i,1,U)-.5)*2*a),z=hash(i,2,W)<.5?b:-b,h=Math.round(hash(i,3,U)*n*4);for(let y=Math.max(1,h-5);y<h;y++)if(g.dum||1)g(u,y,z+Math.sign(z),LEAVES)}g.box(-1,1,b,1,3,b,AIR);return g}
RJCA.guna=p=>{const q=jaQ(p,0,-8,0),Y=8,L=(u,w)=>rkoBox(u*1.0,w,78+N.c.n2(w/40,2)*5-Math.max(0,Math.abs(w)-90)*.7,128);for(let u=-86;u<=86;u++)for(let w=-130;w<=130;w++){const d=L(u,w);if(d>0)continue;const rg=Math.max(0,26*(1-(Math.hypot((u+4)/22,w/92))**2)+N.c.n2(u/9,w/9)*3),e=d>-3,t=e?Y+2:Math.round(Y+(Math.abs(u+4)<30?rg:0));for(let y=e?-10:t-3;y<=t;y++)q(u,y,w,e?(y%5===0?BXCO+2:BXCO+1):y===t?(rg>3?(hash(u,1,w)<.5?GRASS:STONE):hash(u>>1,3,w>>1)<.3?COBBLE:hash(u,3,w)<.25?GRASS:STONE):STONE)}
  // 西邊的住宅：30 號棟（7 層，中間是天井）、日給社宅、65 號棟（9 層，ㄈ字形）、學校（7 層）
  rjcRu(q,-54,Y,62,13,13,7,1);for(let i=0;i<3;i++)rjcRu(q,-52,Y,30-i*20,16,6,8+(i%2));rjcRu(q,-34,Y,-78,28,9,9);rjcRu(q,-54,Y,-58,8,11,9);rjcRu(q,32,Y,-92,26,8,7);rjcRu(q,-56,Y,94,12,8,5);
  // 東邊的礦坑設施：輸送帶的柱子、豎坑入口、磚牆
  for(let w=-60;w<=96;w+=9)for(const u of[52,60]){q.box(u,Y+1,w,u,Y+7,w,BXCO+1);if(u===52&&hash(w,1,2)<.75)q.box(52,Y+8,w,60,Y+8,w,BXCO+1)}for(let u=36;u<=48;u++)for(let y=1;y<=9;y++)if(!(y>2&&y<7&&rkoMod(u,4)>1)&&y<6+hash(u>>1,1,2)*5)q(u,Y+y,40,BRICK);for(let i=0;i<8;i++)q.box(40,Y+1,-10+i,44,Y+8-i,-10+i,BXCO+1);
  // 山頂的神社小祠和燈塔
  const T=Y+24;q.box(-10,T,-6,2,T,6,STONE);for(let y=1;y<6;y++)q.box(-10,T+y,-6,2,T+y,6,AIR);{const g=jaQ(q,-4,T,0);jaHall(g,2,2,3,{r:2,d:0,p:BXWD+9})}{q.disc(-4,T-2,30,3,STONE);for(let y=T-4;y<T+10;y++)q.disc(-4,y,30,1.5,BXCO);q.disc(-4,T+10,30,2.4,BXCO);q(-4,T+11,30,SEALAN);q(-4,T+12,30,BXCO)}
  // 南邊的登島碼頭、參觀步道和欄杆
  for(let u=-3;u<=3;u++)for(let w=100;w<=142;w++){const h=w>128?0:Y;if(w>128||w<=128&&w>=100){q(u,w>128+2?0:h+(w>125?0:0),w,BXCO+1)}if(w>130)for(let y=-8;y<0;y++)if(Math.abs(u)===3&&w%5===0)q(u,y,w,BXCO+2);for(let y=(w>130?1:Y+1);y<Y+6;y++)q(u,y,w,AIR)}for(let i=0;i<Y+1;i++)for(let u=-3;u<=3;u++){q.box(u,0,129+i,u,Y-1-i,129+i,BXCO+1);if(Y-i>0)q.st(u,Y-i,129+i,BXST+1,3)}
  for(let w=70;w<=127;w++)for(let u=20;u<=24;u++){q(u,Y,w,BXCO);for(let y=1;y<4;y++)q(u,Y+y,w,AIR);if(u===20||u===24)q(u,Y+1,w,FENCE)}for(let u=0;u<=24;u++)for(let w=112;w<=116;w++){q(u,Y,w,BXCO);for(let y=1;y<4;y++)q(u,Y+y,w,AIR)}q.chest(22,Y+1,72,0,2);q.chest(8,Y+1,108,0,1);q(22,Y+1,114,SBRICK)};
/* ================= 北海道 ================= */
const RJTV=[0,-90],RJTO=[-110,20],RJOT=[-360,60],RJGO=[340,-330],RJGT=[340,-122],RJKN=[330,190],RJBI=[-300,-360],RJAO=[-110,-420],RJAH=[-130,230];
const RJDL=[[-560,-420,240,60],[-60,-620,260,76],[640,60,170,50],[-600,-120,120,30],[620,-600,240,60]];
const RJDR=[[0,30,0,-70,9,5],[-280,30,470,30,5,9],[0,30,0,250,5,9],[340,30,340,-100,4,5],[340,30,340,150,5,9],[-110,30,-110,212,4,9],[-150,30,-150,-300,4,10],[-150,-300,-250,-340,4,10],[-150,-300,-110,-390,3,10],[-280,30,-296,60,4,9]];
/* 五稜郭的星形：回傳離邊線的距離，負的在裡面 */
const RJST=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5+Math.PI/5,r=i%2?152:86;RJST.push([Math.cos(a)*r,Math.sin(a)*r])}
const rjcSr=(u,w)=>{let d=1e9,s=0;for(let i=0,j=9;i<10;j=i++){const[a,b]=RJST[i],[c,e]=RJST[j],f=clamp(((u-a)*(c-a)+(w-b)*(e-b))/((c-a)**2+(e-b)**2),0,1);d=Math.min(d,Math.hypot(u-a-f*(c-a),w-b-f*(e-b)));if((b>w)!==(e>w)&&u<(c-a)*(w-b)/(e-b)+a)s^=1}return s?-d:d};
const rjcBM=new Map();function rjcB(u,w){const key=(u+2000)*8192+w+2000;let c=rjcBM.get(key);if(c)return c;let h=0,t=0;const R=Math.hypot(u,w);for(const[a,b,r,H0]of RJDL){const d=((u-a)**2+(w-b)**2)/(r*r);if(d<1)h=Math.max(h,H0*(1-d)**1.5)}if(R>700&&w<250)h=Math.max(h,sm(700,840,R)*(50+N.b.n2(u/70,w/70)*28));
 if(h>1){t=3;h+=(N.b.n2(u/50,w/50)*6+N.c.n2(u/22,w/22)*2)*Math.min(1,h/25)}
 // 美瑛：一座一座的緩丘，種成一條一條的顏色
 {const d=Math.hypot((u-RJBI[0])/1.35,w-RJBI[1]);if(d<150){const k=1-sm(105,150,d);h=h*(1-k)+k*(9+N.b.n2(u/55+3,w/55)*8+(w<RJBI[1]?sm(0,120,RJBI[1]-w)*14:0));t=d<112?13:0}}
 h=thmFlat(rjcBT,u,w,h+RJCG,30);if(h<RJCG+1.2&&t===3)t=0;const nr=rjcNr(rjcBT,u,w);
 {const x=u-RJGO[0],z=w-RJGO[1];if(Math.hypot(x,z)<200){const d=rjcSr(x,z);h=RJCG;t=0;if(d>0&&d<=28){h=RJCG-5;t=4}else if(d>28&&d<33)t=10;else if(d<=0){h=RJCG+1;if(d<-2&&d>-18)h=RJCG+1+Math.round(Math.min(5,Math.min(-2-d,d+18)*.9))}
   if(Math.abs(x)<=4&&z>0&&d>-24&&d<34){h=RJCG+1;t=d<=0?10:t;if(d>0&&d<=28){h=RJCG-5;t=4}else if(d>28)h=RJCG}}}
 // 函館港和小樽港
 const co=w-250-N.a.n2(u/60,2)*10;if(u>170&&co>0&&h<RJCG+4){h=RJCG-1-Math.min(8,co/6);t=4}else{const o=-402-u;if(o>0&&w>-60&&w<260&&h<RJCG+4){h=RJCG-1-Math.min(8,o/6);t=4}}
 if(!nr&&(t===0||t===3||t===13)){const[d,k]=rjcRd(RJDR,u,w);if(d<=.4){t=k;h=RJCG+(t===10&&w<-300&&u<-160?Math.max(0,h-RJCG):0)}else if(d<28&&h>RJCG&&t!==13){h=RJCG+(h-RJCG)*d/28;if(h<RJCG+1.2)t=0}}
 if(t===0&&!nr&&h<=RJCG+.8){h=RJCG;if(w>42&&w<250&&u>-280&&u<440||w>-150&&w<18&&u>-250&&u<240&&Math.abs(u)>26)t=1}
 if(t===3&&h>RJCG+52)t=11;c=[clamp(Math.round(h),3,130),t];if(rjcBM.size>300000)rjcBM.clear();rjcBM.set(key,c);return c}
const rjcBL=rkoLots(rjcB,()=>rjcBT);
const RJCB={
 // 札幌電視塔：高 147.2，展望台地板在 90，65 公尺處有電子鐘
 tvto(p){const q=jaQ(p,0,0,0),R=BXCO+4,hw=y=>y<90?3+11*Math.pow(1-y/90,1.5):Math.max(1,3-(y-90)*.05);for(let u=-20;u<=20;u++)for(let w=-20;w<=20;w++)q(u,0,w,rkoMod(u,5)===0||rkoMod(w,5)===0?STONE:BXCO+1);
  for(let y=1;y<=125;y++){const h=Math.round(hw(y));for(const a of[-h,h])for(const b of[-h,h]){q(a,y,b,y%12===0?GLOW:R);if(y<60){q(a-Math.sign(a),y,b,R);q(a,y,b-Math.sign(b),R)}}if(y>14&&h>1){const z=y%(2*h||1),v=z-h;for(const s of[-h,h]){q(v,y,s,R);q(-v,y,s,R);q(s,y,v,R);q(s,y,-v,R)}if(y%15===0)for(let i=-h;i<=h;i++)for(const s of[-h,h]){q(i,y,s,R);q(s,y,i,R)}}}for(let y=126;y<=147;y++)q(0,y,0,y%6<3?R:BXCO);
  // 底下的三層樓
  q.room(-10,1,-9,10,11,9,(u,y,w)=>y%4===0?BXCO+8:Math.abs(w)===9&&Math.abs(u)<3&&y<4?AIR:(u+w)%5===0?BXCO:TGLS);for(const y of[4,8,12])q.box(-10,y,-9,10,y,9,y===12?BXCO+1:BXCO);q.box(-9,0,-8,9,0,8,BXCO+1);for(const u of[-6,6])for(const y of[4,8])q(u,y,5,GLOW);
  // 展望台
  q.box(-7,89,-7,7,89,7,R);q.room(-7,90,-7,7,94,7,(u,y,w)=>y===90||y===94?BXCO+8:TGLS);q.box(-7,90,-7,7,90,7,BXCO+1);q.box(-7,95,-7,7,95,7,BXCO+8);q.box(-6,96,-6,6,96,6,R);for(const s of[-4,4])q(s,94,s,GLOW);for(let y=1;y<=94;y++)for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(a||b)q(a,y,b,y>90||y<4?AIR:y===90?BXCO+1:(a&&b)?R:GLASS);q.box(0,1,0,0,91,0,GLIFT);for(let y=5;y<=8;y+=4);
  // 電子鐘
  for(const s of[-1,1]){const g=jaQ(q,0,62,s*5,s>0?0:2);g.box(-6,0,0,6,6,0,BXCO+3);ncPic(g,-5,1,1,['g.g.g.ggg.g'.slice(0,11),'g.g...g.g.g'.slice(0,11),'ggg.g.g.g.g'.slice(0,11),'..g...g.g.g'.slice(0,11),'..g...ggg.g'.slice(0,11)],{g:NEON+3})}q.chest(5,91,-5,5,2);q.chest(-6,1,-6,5,0)},
 // 札幌時計台：1878 年的演武場，白牆紅頂，高 19.8
 toke(p){const q=jaQ(p,0,0,0),B=BXCO,R=TERRA+2;for(let u=-17;u<=17;u++)for(let w=-17;w<=17;w++)if(Math.hypot(u,w)<19)q(u,0,w,Math.abs(u)<3&&w>8?SBRICK:GRASS);q.room(-7,1,-11,7,9,7,(u,y,w)=>{const e=Math.abs(u)===7,m=e?rkoMod(w,4):rkoMod(u,4),z=y%5;return y===5?BXCO+1:(m===1||m===2)&&(z===2||z===3)?(z===3&&m===1?LITW:GLASS):B});q.box(-7,0,-11,7,0,7,JAP);q.box(-6,5,-10,6,5,6,JAP);
  for(let w=-12;w<=8;w++)for(let i=0;i<=8;i++)for(const s of[-1,1]){const y=10+Math.round((8-i)*.62);q(s*i,y,w,R);if((w===-11||w===7)&&i<8)for(let z=9;z<y;z++)q(s*i,z,w,B)}
  q.room(-3,1,6,3,15,12,(u,y,w)=>{const e=Math.abs(u)===3,m=e?w-9:u;return w===12&&Math.abs(u)<2&&y<4||w===6&&Math.abs(u)<2&&y<4?AIR:y===5||y===10?BXCO+1:Math.abs(m)===1&&(y%5===2||y%5===3)&&y<10?GLASS:B});q.box(-3,0,6,3,0,12,JAP);q.box(-2,1,7,2,3,11,AIR);
  for(const[r,x,z]of[[0,0,13],[2,0,5],[1,-4,9],[3,4,9]]){const g=jaQ(q,x,0,z,r);for(let u=-1;u<=1;u++)for(let y=12;y<=14;y++)g(u,y,0,u||y!==13?BXCO:JAK);g(0,14,1,JAK);g(1,13,1,JAK);g(0,12,0,GLOW)}for(let y=16;y<=19;y++){const a=Math.max(0,Math.round((19-y)*1.3));q.box(-a,y,9-a,a,y,9+a,R)}q(0,20,9,LROD);
  // 二樓講堂、一樓展覽
  for(let w=-8;w<=2;w+=2)for(const s of[-1,1])q.box(s>0?2:-5,6,w,s>0?5:-2,6,w,JAP);q.box(-3,6,-10,3,6,-9,JAP);for(const w of[-8,0]){q(0,4,w,CHOJI);q(0,12,w,CHOJI)}for(let y=1;y<=5;y++)q(6,y,-10,LADDER);q.lad(6,1,5,-10,0);q.chest(4,1,-9,5,1);q.chest(-5,6,-9,5,1);for(const[a,b]of[[-12,6],[12,6],[-12,-6],[12,-8]])jaSak(q,a,0,b,5,LEAVES)},
 // 小樽運河：寬 20 的水面，一邊是石造倉庫，一邊是有煤氣燈的步道
 otar(p){const q=jaQ(p,0,0,0),SN=(u,y,w)=>hash(u>>1,y,w>>1)<.5?SANDSTONE:hash(u,y,w)<.5?STONE:BXCO+1;for(let u=-38;u<=30;u++)for(let w=-100;w<=100;w++){if(Math.abs(u+0)<=10){for(let y=-3;y<=0;y++)q(u,y,w,y<-2?STONE:y<0?WATER:AIR)}else if(u===11||u===-11){q.box(u,-3,w,u,0,w,SN(u,1,w))}else q(u,0,w,u>0?(rkoMod(u+w,3)?SBRICK:BXCO+1):STONE)}
  for(let w=-98;w<=98;w++){if(rkoMod(w,2)===0)q(11,1,w,FENCE);if(rkoMod(w,12)===0){q.box(13,1,w,13,3,w,LPOST);q(13,4,w,GLOW);q(13,5,w,BXSL+6)}if(rkoMod(w,12)===6){q(17,1,w,BUSH);q(18,1,w,rkoMod(w,24)===6?WFL:FLOWER_R)}}
  // 倉庫：石牆、鐵門、常春藤，屋頂不一樣高
  const WH=[[-84,14,9],[-54,13,8],[-26,12,10],[2,14,8],[32,13,9],[64,16,10]];WH.forEach(([w,b,h],i)=>{const g=jaQ(q,-24,0,w,3),br=i%3===1,Kk=(u,y,z)=>br?BRICK:SN(u,y,z);g.room(-b,1,-12,b,h,12,(u,y,z)=>{const f=Math.abs(z)===12;if(Math.abs(u)<2&&f&&y<4)return z<0||1?AIR:0;return f&&rkoMod(u,6)===3&&(y===h-3||y===3)?(y===3?LITW:BXCO+8):f&&z>0&&hash(u>>1,4,i)<.3&&y>2?LEAVES:Kk(u,y,z)});g.box(-b,0,-12,b,0,12,SBRICK);for(let u=-b-1;u<=b+1;u++)for(let z=-13;z<=13;z++){const y=h+1+Math.round((13-Math.abs(z))*.5);g(u,y,z,i%2?TERRA+2:KWARA);if(Math.abs(u)===b)for(let k=h+1;k<y;k++)g(u,k,z,Kk(u,k,z))}for(let u=-b+4;u<b;u+=7)g(u,h-1,0,GLOW);for(let u=-b+3;u<b-1;u+=4){g(u,1,-6,i%2?BARREL:DTAB);if(i%2)g(u,2,-6,BARREL)}if(i===1||i===4)g.chest(b-3,1,4,5,1)});
  // 兩座橋（淺草橋、中央橋）和遊船
  for(const z of[-92,46])for(let w=z-3;w<=z+3;w++)for(let u=-13;u<=13;u++){const h=Math.abs(u)>12?0:Math.abs(u)>10?1:2;q(u,h,w,SBRICK);if(h===2)q(u,1,w,SBRICK);for(let y=h+1;y<h+5;y++)q(u,y,w,AIR);if(Math.abs(w-z)===3)q(u,h+1,w,BXWA+1)}
  for(let w=-34;w<=-24;w++)for(let u=2;u<=6;u++){const e=u===2||u===6||w===-34||w===-24;if((w===-34||w===-24)&&(u===2||u===6))continue;q(u,-1,w,BXCO+9);q(u,0,w,e?BXCO:AIR);if(!e&&w%2===0&&u!==4)q(u,0,w,JAP)}q.chest(24,1,60,3,1);for(const w of[-70,-20,30,80])jaSak(q,25,0,w,5,LEAVES)},
 // 五稜郭：箱館奉行所（2010 年照原樣重建）、兩座橋、武田斐三郎的星形土壘在地形裡
 gory(p){const q=jaQ(p,0,1,0);for(let u=-34;u<=34;u++)for(let w=-26;w<=34;w++)q(u,0,w,SAND);
  // 南邊的橋：跨過護城河
  let a=0,b=0;for(let w=40;w<170;w++){const d=rjcSr(0,w);if(d>0&&!a)a=w;if(d<=28)b=w}for(let w=a-1;w<=b+1;w++)for(let u=-4;u<=4;u++){q(u,0,w,Math.abs(u)<4?JAP:LOG);if(Math.abs(u)===4)q(u,1,w,FENCE);for(let y=1+(Math.abs(u)===4);y<5;y++)q(u,y,w,AIR);if(w%6===0&&Math.abs(u)===3)for(let y=-6;y<0;y++)q(u,y,w,LOG)}for(let u=-4;u<=4;u++)q.st(u,0,b+2,BXST+1,3);for(let w=35;w<a;w++)q.box(-3,0,w,3,0,w,SAND);
  // 奉行所：平房加太鼓櫓（16.5 公尺）
  const g=jaQ(q,0,1,0);g.box(-24,-1,-14,24,-1,16,STONE);jaHall(g,23,12,5,{p:BXWD+8,w:(u,y,w)=>(u+w)%4===2?SHOJI:JAW,r:5,d:2,s:4,k:TERRA+3,g:18});for(let u=-22;u<=22;u++)for(let w=-11;w<=11;w++)g(u,0,w,Math.abs(u)<3?JAP:TATAM);for(let u=-18;u<=18;u+=6)if(u){g.box(u,1,-11,u,4,-2,SHOJI);g(u+3,4,4,CHOJI)}jaHall(jaQ(g,0,0,14),4,3,4,{p:BXWD+8,open:1,r:3,k:TERRA+3});g.room(-4,6,-4,4,11,4,(u,y,w)=>Math.abs(u)===4&&Math.abs(w)===4?BXWD+8:y>8&&y<11?SHOJI:JAW);jaRoof(g,6,6,12,{h:3,g:-1,k:TERRA+3});g.box(0,15,0,0,17,0,BXWD+8);g.chest(14,1,-6,5,1);g.chest(-14,1,-6,5,2);
  for(let i=0;i<70;i++){const t=i/70*6.283,r=38+hash(i,1,3)*70,u=Math.round(Math.cos(t)*r),w=Math.round(Math.sin(t)*r);if(rjcSr(u,w)<-22&&Math.abs(u)>7&&(Math.abs(u)>36||Math.abs(w)>38))jaSak(q,u,0,w,5,i%6?PINKLEAF:LEAVES)}for(const[u,w]of[[-30,24],[30,24],[-30,-20],[30,-20]])jaPine(q,u,0,w,5)},
 // 五稜郭塔：107 公尺，五角形的展望台，可以看到整顆星星
 gtow(p){const q=jaQ(p,0,0,0),B=BXCO,r5=(u,w)=>{let m=0;for(let i=0;i<5;i++){const a=i/5*6.283-1.571;m=Math.max(m,u*Math.cos(a)+w*Math.sin(a))}return m};for(let u=-20;u<=20;u++)for(let w=-20;w<=20;w++)if(Math.hypot(u,w)<20)q(u,0,w,rkoMod(u,4)===0?STONE:BXCO+1);
  for(let y=1;y<=9;y++)for(let u=-13;u<=13;u++)for(let w=-13;w<=13;w++){const d=Math.max(Math.abs(u),Math.abs(w));if(d===13)q(u,y,w,y===9||y===5?B:Math.abs(u)<3&&w>0&&y<4?AIR:(u+w)%6===0?B:TGLS);else if(y===9)q(u,y,w,B)}
  for(let y=10;y<=84;y++)for(let u=-5;u<=5;u++)for(let w=-5;w<=5;w++){const d=r5(u,w);if(d<=4&&d>2.8)q(u,y,w,hash(u,0,w)<.12&&y%4===0?GLASS:B)}
  for(let y=82;y<=98;y++){const R=y<86?5+(y-82)*1.8:y>95?11-(y-95):12;for(let u=-14;u<=14;u++)for(let w=-14;w<=14;w++){const d=r5(u,w);if(d>R)continue;const e=d>R-1.1,f=y===86||y===91||y===98||y===82;q(u,y,w,f?B:e?(y>86&&y<95?TGLS:B):y<86?B:AIR)}}q.box(0,99,0,0,107,0,IRONBLK);for(const s of[-5,5]){q(s,90,0,GLOW);q(s,97,0,GLOW)}
  for(let y=1;y<=94;y++)for(let u=-1;u<=1;u++)for(let w=-1;w<=1;w++)if(u||w)q(u,y,w,AIR);for(const y of[86,91])for(let u=-1;u<=1;u++)for(let w=-1;w<=1;w++)q(u,y,w,B);q.box(0,1,0,0,92,0,GLIFT);q.chest(5,87,-5,5,2);q.chest(-8,1,-8,5,1);for(const s of[-8,8])q(s,8,4,GLOW)},
 // 函館金森紅磚倉庫：一排山牆朝海，旁邊有運河
 kane(p){const q=jaQ(p,0,0,0);for(let u=-60;u<=60;u++)for(let w=-34;w<=40;w++)q(u,0,w,rkoMod(u,2)?SBRICK:BXCO+1);[-45,-26,-7,26,45].forEach((U,i)=>{const g=jaQ(q,U,0,0);g.room(-8,1,-20,8,8,20,(u,y,w)=>{const e=Math.abs(u)===8,m=rkoMod(w,6);return !e&&Math.abs(u)<2&&y<5?(y===4?BXCO:AIR):e&&m===3&&y>2&&y<6?(y===5?BXCO:LITW):y===8?BXCO+1:BRICK});g.box(-7,0,-19,7,0,19,JAP);for(let w=-21;w<=21;w++)for(let u=-9;u<=9;u++){const y=9+Math.round((9-Math.abs(u))*.6);g(u,y,w,KWARA);if(Math.abs(w)===20)for(let k=9;k<y;k++)g(u,k,w,BRICK)}for(const s of[-20,20]){g.box(-2,9,s+Math.sign(s),2,12,s+Math.sign(s),BXCO);g.box(-1,10,s+2*Math.sign(s),1,11,s+2*Math.sign(s),i%2?BXCO+3:BXCO+4)}for(const w of[-12,0,12]){g(0,8,w,GLOW);for(const s of[-5,5]){g(s,1,w,i%2?BARREL:DTAB);g(s,2,w,i%2?AIR:LANTERN)}}if(i===1||i===3)g.chest(5,1,-16,5,1)});
  // 中間的小運河和橋、碼頭
  for(let w=-24;w<=44;w++)for(let u=6;u<=13;u++){if(u===6||u===13)q.box(u,-4,w,u,0,w,SBRICK);else for(let y=-4;y<=0;y++)q(u,y,w,y<-3?STONE:y<0?WATER:AIR);if((u===6||u===13)&&Math.abs(w-30)>3)q(u,1,w,FENCE)}for(let w=27;w<=33;w++)for(let u=5;u<=14;u++){const h=u===5||u===14?0:u<8||u>11?1:2;q(u,h,w,SBRICK);for(let y=h+1;y<h+4;y++)q(u,y,w,AIR)}for(let u=-58;u<=58;u+=8)if(u<5||u>14){q.box(u,1,36,u,3,36,LPOST);q(u,4,36,GLOW)}for(let u=-60;u<=60;u++)if(u<6||u>13)q(u,1,40,FENCE);for(let u=-50;u<=50;u+=20)jaSak(q,u,0,-28,4,LEAVES)},
 // 美瑛花田的觀景小屋
 biei(p){const q=jaQ(p,0,0,0);for(let u=-10;u<=10;u++)for(let w=-8;w<=8;w++)q(u,0,w,GRASS);const g=jaQ(q,0,0,-2);jaHall(g,6,4,5,{p:BXCO,w:(u,y,w)=>y>1&&y<4&&(u+w)%3===0?GLASS:BXWD+3>0?BXCO+4:0,r:6,d:1,k:KWARA,gw:BXCO+4});g(0,4,0,CHOJI);g.chest(4,1,-2,5,1);for(let u=-10;u<=10;u++)if(Math.abs(u)>1)q(u,1,8,FENCE);jaSak(q,-8,0,4,7,LEAVES)},
 // 青池：乳藍色的水、泡在水裡的枯樹
 aoik(p){const q=jaQ(p,0,0,0);for(let u=-44;u<=44;u++)for(let w=-26;w<=26;w++){const d=Math.hypot(u/36,w/19)+N.c.n2(u/9,w/9)*.18;if(d<1){for(let y=-3;y<=0;y++)q(u,y,w,y<-1?BXCO+8:y<0?SGLASS+2>0?WATER:0:AIR);if(hash(u,5,w)<.035&&d<.9){const n=6+(hash(u,6,w)*7|0);for(let y=-1;y<=n;y++)q(u,y,w,BXWD);if(n>8){q(u+1,n-3,w,BXWD);q(u,n-5,w-1,BXWD)}}}else if(d<1.18)q(u,0,w,SAND)}for(let u=-40;u<=40;u++)for(let w=23;w<=27;w++){q(u,0,w,SANDSTONE);for(let y=1;y<4;y++)q(u,y,w,AIR);if(w===23&&u%2===0)q(u,1,w,FENCE)}q.chest(16,1,26,0,1);for(let i=0;i<34;i++){const t=i/34*6.283+3.3,u=Math.round(Math.cos(t)*42),w=Math.round(Math.sin(t)*25);if(w<18){for(let y=1;y<9;y++)q(u,y,w,BXWD);for(let y=6;y<=11;y++)for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if((a||b||y>8)&&hash(u+a,y,w+b)<.8)q(u+a,y,w+b,LEAVES)}}},
 // 旭山動物園企鵝館：水裡的玻璃隧道，企鵝從頭頂游過去
 asah(p){const q=jaQ(p,0,0,0),B=BXCO;for(let u=-28;u<=28;u++)for(let w=-24;w<=28;w++)if(Math.hypot(u,w)<31)q(u,0,w,Math.abs(u)<4&&w>12?SBRICK:GRASS);
  // 水池：20×16、深 6，水面在 7；上面露天
  for(let u=-15;u<=15;u++)for(let w=-13;w<=13;w++){const e=Math.abs(u)>12||Math.abs(w)>9;for(let y=0;y<=9;y++){let k=e?(Math.abs(u)===15||Math.abs(w)===13?(y>1&&y<8&&(u+w)%5===0?GLASS:B):y===9?SBRICK:Math.abs(u)>13||Math.abs(w)>11?AIR:SBRICK):y===0?BXCO+8:y<=7?WATER:AIR;if(e&&(Math.abs(u)===13||Math.abs(w)===10)&&Math.abs(w)<=10&&Math.abs(u)<=13)k=y===0?B:BXCO+8;if(y===0&&e)k=BXCO+2;q(u,y,w,k)}}
  for(let u=-15;u<=15;u++)for(let w=-13;w<=13;w++)if(Math.abs(u)>13||Math.abs(w)>10){q(u,9,w,SBRICK);if(Math.abs(u)===15||Math.abs(w)===13)q(u,10,w,FENCE)}
  // 隧道：沿著 w 方向穿過池底
  for(let w=-10;w<=10;w++)for(let u=-3;u<=3;u++)for(let y=0;y<=4;y++){const e=Math.abs(u)===3||y===4||Math.abs(u)===2&&y===4;if(y===4&&Math.abs(u)===3)continue;q(u,y,w,y===0?BXCO+2:e?GLASS:AIR)}for(const w of[-13,-12,-11,11,12,13])q.box(-2,1,w,2,3,w,AIR);for(let w=-8;w<=8;w+=4)for(const s of[-6,6,-10,10]){q(s,0,w,SEALAN)}for(let w=-6;w<=6;w+=6)for(const s of[-12.6,12.6])q(Math.round(s*.92),4,w,SEALAN);
  // 企鵝的岩石島、往屋頂的樓梯
  for(let u=6;u<=12;u++)for(let w=-9;w<=-3;w++){const h=8+(u>8&&w<-5?1:0);if(u+w*-1>11)q.box(u,1,w,u,h,w,h===9?SNOWB:STONE)}for(let i=0;i<9;i++)for(let w=14;w<=16;w++){q.box(-14+i,0,w,-14+i,i,w,SBRICK);q.st(-14+i,i+1,w,BXST+1,1)}for(let w=13;w<=16;w++)q.box(-5,9,w,-3,9,w,SBRICK);for(let y=10;y<13;y++)q.box(-5,y,13,-3,y,13,AIR);q.chest(11,1,-12,0,1);q.chest(-12,10,12,0,0);
  for(const[a,b]of[[-22,4],[22,4],[-20,-14],[20,-14],[14,22],[-16,22]])jaSak(q,a,0,b,5,LEAVES)}
};
/* 隧道上面游泳的企鵝 */
let rjcPg=null;const rjcPd=()=>{if(!rjcPg)return;for(const f of rjcPg)scene.remove(f.g);const q=rjcPg[0];q.gs.forEach(g=>g.dispose());q.ms.forEach(m=>m.dispose());rjcPg=null};
function rjcPn(dt,u,w){if(Math.hypot(u-RJAH[0],w-RJAH[1])>60){rjcPd();return}if(!rjcPg){const m=c=>new THREE.MeshLambertMaterial({color:c}),ms=[m(0x20242c),m(0xf4f6f8),m(0xf0a030)],gs=[new THREE.BoxGeometry(.42,.38,.95),new THREE.BoxGeometry(.36,.12,.8),new THREE.BoxGeometry(.3,.3,.3),new THREE.BoxGeometry(.1,.08,.22),new THREE.BoxGeometry(.5,.06,.24)];rjcPg=[];for(let i=0;i<9;i++){const g=new THREE.Group(),B=(a,b,x,y,z)=>{const q=new THREE.Mesh(gs[a],ms[b]);q.position.set(x,y,z);g.add(q);return q};B(0,0,0,0,0);B(1,1,0,-.16,.02);B(2,0,0,.05,.58);B(3,2,0,.02,.8);const W=[-1,1].map(s=>B(4,0,s*.42,0,.1));B(3,2,.1,-.05,-.55);B(3,2,-.1,-.05,-.55);scene.add(g);rjcPg.push({g,W,gs,ms,a:i*.7,s:(i%2?1:-1)*(.5+i*.05),r:i%3?[1.6+i%4*.7,7.6]:[8.5,6],y:5.2+(i%4)*.45})}}
 const t=performance.now()/1000;for(const f of rjcPg){f.a+=dt*f.s;const s=Math.sign(f.s),y=f.y+Math.sin(f.a*2)*.4;f.g.position.set(THX+RJAH[0]+.5+Math.cos(f.a)*f.r[0],RJCG+y,rjcBT.Z+RJAH[1]+.5+Math.sin(f.a)*f.r[1]);f.g.rotation.y=Math.atan2(-Math.sin(f.a)*f.r[0]*s,Math.cos(f.a)*f.r[1]*s);f.W[0].rotation.z=Math.sin(t*7+f.a)*.6;f.W[1].rotation.z=-f.W[0].rotation.z}}
/* 火山口和地獄的蒸氣：幾團半透明的方塊往上飄 */
let rjcSm=null;const rjcSd=()=>{if(!rjcSm)return;for(const m of rjcSm.L)scene.remove(m);rjcSm.g.dispose();rjcSm.m.dispose();rjcSm=null};
function rjcSt(dt,u,w){const S=Math.hypot(u-RJCR[0],w-RJCR[1])<330?[RJCR[0],RJCR[1],48,34,5]:Math.hypot(u-RJBP[0],w-RJBP[1])<110?[RJBP[0],RJBP[1],14,34,1.1]:0;if(!S){rjcSd();return}if(rjcSm&&rjcSm.S!==S[2])rjcSd();if(!rjcSm){const g=new THREE.BoxGeometry(1,1,1),m=new THREE.MeshBasicMaterial({color:0xf4f6f8,transparent:true,opacity:.22,depthWrite:false}),L=[];for(let i=0;i<26;i++){const b=new THREE.Mesh(g,m);b.userData.t=i/26;scene.add(b);L.push(b)}rjcSm={g,m,L,S:S[2]}}
 rjcSm.L.forEach((b,i)=>{const o=b.userData;o.t=(o.t+dt*.07)%1;const cr=S[2]===48,k=i%4,x=cr?(hash(i,1,2)-.5)*50:[-28,28,-28,24][k]+(hash(i,1,2)-.5)*16,z=cr?(hash(i,2,2)-.5)*50:[2,2,-34,-34][k]+(hash(i,2,2)-.5)*12,y=RJCG+(cr?S[2]-8+o.t*80:1+o.t*12),s=S[4]*(1+o.t*2.4)*Math.min(1,(1-o.t)*3);b.position.set(THX+S[0]+x+o.t*S[4]*3,y,rjcAT.Z+S[1]+z);b.scale.set(s,s*.8,s);b.rotation.y=o.t*2+i})}
rjcAT=thmAdd({k:'kyushu1',real:1,H:160,n:'真實比例・九州',sn:'九州鐵道票',d:'1 格就是 1 公尺：熊本城、軍艦島、會冒煙的阿蘇火山和別府地獄',in:'正前方的石牆上，就是黑色的熊本城',R:800,G:RJCG,sp:[0,-6,0,.06],fr:[8,-4],fb:JAK,pad:5,col:(u,w,s)=>rjcCol(rjcAT,rjcA,rjcAL(1),rjcAL(2),u,w,s),trees:(u,w,p)=>rjcTr(rjcAT,rjcA,u,w,p),
 marks:[{k:'kuma',n:'熊本城',h:'一進來就看得到，黑色的大天守',u:RJKU[0],w:RJKU[1],r:88,br:88,lod:4,a:[0,72]},{k:'oura',n:'大浦天主堂與哥拉巴園',h:'西邊的山坡上，看得到海',u:RJOU[0],w:RJOU[1],r:54,br:56,g:RJCG+6,lod:4,a:[-20,40]},{k:'guna',n:'軍艦島',h:'西邊海上的廢墟島，從地圖直接搭船過去',u:RJGU[0],w:RJGU[1],r:90,br:148,nf:1,g:RJCG+8,lod:4,a:[0,118]},{k:'hiro',n:'原爆圓頂館',h:'東南邊的河岸，請安靜地看',u:RJHI[0],w:RJHI[1],r:44,br:46,lod:4,a:[0,27]},{k:'bepp',n:'別府地獄溫泉',h:'東北邊，藍色和紅色的熱水池',u:RJBP[0],w:RJBP[1],r:56,br:58,lod:4,a:[0,48]},{k:'asoo',n:'阿蘇草千里',h:'北邊的大草原，馬在水池邊吃草',u:RJAS[0],w:RJAS[1]+62,r:17,br:18,g:RJCG+12,lod:4,a:[0,9]},{k:'crat',n:'中岳火山口',h:'草千里東邊冒煙的地方',u:RJCR[0]-100,w:RJCR[1]+10,r:9,br:10,g:RJCG+88,lod:4,a:[0,0]}],
 zone:(u,w)=>{const t=rjcA(Math.floor(u),Math.floor(w))[1];return t===4?(u<-380?'五島灘':'元安川'):Math.hypot(u-RJCR[0],w-RJCR[1])<220?'中岳':Math.hypot(u-RJAS[0],w-RJAS[1])<170?'草千里':t===1?'城下町':t===3?'九州的山':'九州'},
 loot:()=>[[ONIGI,2,4,.6],[EMERALD,3,8,.6],[GINGOT,2,6,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]],onStamp(n,N){if(n===N)achieve('rjckyu')},tick:rjcSt,clear:rjcSd,
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#9cc8ee',0,0,120,72);g.fillStyle='#6a9a58';g.beginPath();g.moveTo(70,40);g.lineTo(98,16);g.lineTo(120,34);g.lineTo(120,50);g.lineTo(60,50);g.fill();R('#eef0f2',94,6,8,10);R('#8a8a86',14,50,64,22);R('#a09c94',20,46,52,8);for(const[y,a]of[[38,24],[29,18],[20,12],[12,7]]){R('#1c1c22',46-a,y,a*2,7);R('#f4f4f0',46-a,y-1,a*2,2);R('#3a4250',43-a,y-3,a*2+6,3)}R('#e8c040',38,6,2,3);R('#e8c040',52,6,2,3);R('#70a050',78,54,42,18)}});
for(const m of rjcAT.marks)if(RJCA[m.k])m.build=RJCA[m.k];
ACHV.push(['rjckyu','九州縱貫','從熊本城走到火山口，到過九州的所有地標']);
rjcBT=thmAdd({k:'hokkaido1',real:1,H:176,n:'真實比例・北海道',sn:'北海道周遊券',d:'1 格就是 1 公尺：札幌電視塔、小樽運河、整座星形的五稜郭和美瑛花田',in:'正前方就是 147 公尺高的札幌電視塔',R:800,G:RJCG,sp:[0,-6,0,.1],fr:[8,-4],fb:BRICK,pad:5,col:(u,w,s)=>rjcCol(rjcBT,rjcB,rjcBL(1),rjcBL(2),u,w,s),trees:(u,w,p)=>rjcTr(rjcBT,rjcB,u,w,p,1),
 marks:[{k:'tvto',n:'札幌電視塔',h:'一進來就在正前方，紅色的鐵塔',u:RJTV[0],w:RJTV[1],r:20,br:22,lod:4,a:[0,17]},{k:'toke',n:'札幌時計台',h:'西邊大樓中間的白色木屋',u:RJTO[0],w:RJTO[1]-20,r:19,br:20,lod:4,a:[0,15]},{k:'otar',n:'小樽運河',h:'一直往西走，石造倉庫倒映在水面上',u:RJOT[0],w:RJOT[1]+30,r:46,lx:[40,102],br:108,nf:1,g:RJCG,lod:4,a:[20,8]},{k:'gory',n:'五稜郭',h:'東北邊，從塔上看是一顆星星',u:RJGO[0],w:RJGO[1],r:36,lx:[190,190],br:140,nf:1,g:RJCG,lod:4,a:[0,28]},{k:'gtow',n:'五稜郭塔',h:'五稜郭南邊的白色高塔',u:RJGT[0],w:RJGT[1],r:20,br:22,lod:4,a:[0,17]},{k:'kane',n:'金森紅磚倉庫',h:'東南邊的港口，一整排紅磚倉庫',u:RJKN[0],w:RJKN[1]+8,r:62,lx:[62,42],br:74,nf:1,g:RJCG,lod:4,a:[-16,32]},{k:'biei',n:'美瑛花田',h:'西北邊的緩丘，一條一條的花',u:RJBI[0],w:RJBI[1],r:11,br:13,g:RJCG+8,lod:4,a:[0,6]},{k:'aoik',n:'青池',h:'北邊的森林裡，牛奶藍的水池',u:RJAO[0],w:RJAO[1],r:46,br:48,lod:4,a:[0,25]},{k:'asah',n:'旭山動物園企鵝館',h:'南邊，可以走進水裡的玻璃隧道',u:RJAH[0],w:RJAH[1],r:31,br:32,lod:4,a:[0,20]}],
 zone:(u,w)=>{const t=rjcB(Math.floor(u),Math.floor(w))[1];return Math.hypot(u-RJGO[0],w-RJGO[1])<200?'五稜郭':t===4?'港口':t===13?'美瑛的花田':t===1?(u>200?'函館':u<-220?'小樽':'札幌'):t===3||t===11?'北海道的山':'北海道'},
 loot:()=>[[ONIGI,2,4,.5],[FISH,2,5,.6],[EMERALD,3,8,.6],[GINGOT,2,6,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]],onStamp(n,N){if(n===N)achieve('rjchok')},tick:rjcPn,clear:rjcPd,
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#a4d0f0',0,0,120,72);R('#e8eef4',0,30,120,6);['#9a6cc8','#e86a8a','#f4d048','#f0f0f0','#58a048','#e85040'].forEach((c,i)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,40+i*5.4);g.quadraticCurveTo(60,30+i*6,120,42+i*5);g.lineTo(120,72);g.lineTo(0,72);g.fill()});g.strokeStyle='#d03028';g.lineWidth=2;g.beginPath();g.moveTo(22,52);g.lineTo(32,14);g.lineTo(42,52);g.moveTo(26,38);g.lineTo(38,38);g.moveTo(32,14);g.lineTo(32,3);g.stroke();R('#58a0c8',27,18,10,4);R('#a84838',74,40,34,14);R('#38404c',72,36,38,5);for(let x=78;x<106;x+=7)R('#f4d890',x,44,3,5)}});
for(const m of rjcBT.marks)if(RJCB[m.k])m.build=RJCB[m.k];
ACHV.push(['rjchok','北國之旅','從札幌電視塔走到美瑛花田，到過北海道的所有地標']);
Object.assign(RCNSAY,{tvto:['塔高 147.2 公尺，展望台在 90 公尺高的地方。','紅色鐵架中間的電子鐘，是很多人約見面的地方。'],toke:['1878 年蓋的時候，這裡是農學校的演武場。','鐘到現在還會敲，整點敲幾下就是幾點。'],otar:['運河 1923 年完成，全長 1140 公尺，這裡蓋了 200 公尺。','天黑以後，63 盞煤氣燈會一起點亮。'],gory:['星形的城牆沒有死角，每一面都互相看得到。','中間的奉行所是 2010 年照原樣重建的。'],gtow:['塔高 107 公尺，坐電梯光柱上去就能看到整顆星星。'],kane:['這些紅磚倉庫一百多年前用來放貨物，現在是商店。'],biei:['每一條顏色都是不同的花。請走在小路上，不要踩進田裡。'],aoik:['水裡有很細的白色粒子，把陽光裡的藍色散射出來。','這個池子其實是防災工程意外形成的。'],asah:['企鵝在水裡游得很快，看起來就像在飛。']});
rjcBT.spawn=()=>{rcnSpawn();rjcSpn(rjcBT,rjcB,[['cow',4,(u,w)=>u<-380&&w<-220],['fox',2,(u,w)=>w<-250]]);const u=P.p.x-THX,w=P.p.z-rjcBT.Z;if(Math.hypot(u-RJAH[0],w-RJAH[1])<50){let c=0;for(const m of mobs)if(m.type==='penguin')c++;const x=THX+RJAH[0]+10,z=rjcBT.Z+RJAH[1]-8;if(c<4&&loadedAt(x,z)){const m=spawnMob('penguin',x+.5,RJCG+10.1,z+.5);if(m)m.home=[x,RJCG+10,z]}}};
rjcBM.clear();
Object.assign(RCNSAY,{kuma:['大天守高 30 公尺，小天守高 19 公尺。','石牆越往上越陡，敵人爬不上去，叫做「武者返」。','西北角的宇土櫓立在 21 公尺高的石牆上。'],oura:['大浦天主堂 1865 年完成，是日本現存最古老的教堂。','哥拉巴宅是日本現存最古老的木造洋房。'],guna:['島南北長約 480 公尺、東西寬約 160 公尺，這裡蓋了其中一段。','30 號棟 1916 年完成，是日本第一棟鋼筋混凝土高樓公寓。'],hiro:['這棟樓 1915 年完工，當時叫做物產陳列館。','1945 年 8 月 6 日，原子彈在離這裡約 160 公尺的上空爆炸。','保留它的樣子，是希望世界上不再有核武器。'],bepp:['海地獄的水有 98 度，千萬不能碰。','血池地獄的紅色，來自泥土裡的氧化鐵。'],asoo:['草千里是很久以前的火山口，現在長滿了草。'],crat:['真正的中岳火山口更大，這裡只做了一部分。','風向不對的時候，火山氣體很危險，真正的火口會關閉。']});
function rjcSpn(T,col,L){const u=P.p.x-THX,w=P.p.z-T.Z;for(const[ty,n,ok]of L){let c=0;for(const m of mobs)if(m.type===ty)c++;if(c>=n||Math.random()>.5)continue;const A=Math.random()*6.283,r=10+Math.random()*24,U=Math.floor(u+Math.cos(A)*r),W=Math.floor(w+Math.sin(A)*r),x=THX+U,z=T.Z+W;if(!loadedAt(x,z)||!ok(U,W)||col(U,W)[1]!==0)continue;const y=chunks.get(K(x>>4,z>>4)).hmap[(x&15)+(z&15)*CS];if(y>col(U,W)[0]+3)continue;const m=spawnMob(ty,x+.5,y+.05,z+.5);if(m)m.home=[x+.5,y,z+.5]}}
rjcAT.spawn=()=>{rcnSpawn();rjcSpn(rjcAT,rjcA,[['horse',6,(u,w)=>Math.hypot(u-RJAS[0],w-RJAS[1])<120],['cow',4,(u,w)=>Math.hypot(u-RJAS[0],w-RJAS[1])<150]])};
/* 遠景：和 realjapanb.js 一樣，街上的房子改成一棟一個方盒子 */
{const f=fvLand;fvLand=function(T,a0,b0,n){if(!T||T!==rjcAT&&T!==rjcBT)return f(T,a0,b0,n);rkoFv=1;try{f(T,a0,b0,n)}finally{rkoFv=0}
 const p=[],c=[],ix=[],A=T===rjcAT,col=A?rjcA:rjcB,G=RJCG,S=n*8,mix=(a,b,k)=>a.map((v,i)=>v*(1-k)+b[i]*k),bx=(u,w,du,dw,y0,y1,k,k2)=>{const v=(x,y,z)=>[u+x*du,y?y1:y0,w+z*dw];for(const[F,sh]of[[[[0,0,0],[1,0,0],[0,1,0],[1,1,0]],.7],[[[0,0,1],[1,0,1],[0,1,1],[1,1,1]],.7],[[[0,0,0],[0,0,1],[0,1,0],[0,1,1]],.8],[[[1,0,0],[1,0,1],[1,1,0],[1,1,1]],.8],[[[0,1,0],[1,1,0],[0,1,1],[1,1,1]],1]]){const o=p.length/3;for(const q of F){p.push(...v(...q));const m=sh===1?k2:k;c.push(m[0]*sh,m[1]*sh,m[2]*sh)}ix.push(o,o+1,o+2,o+2,o+1,o+3)}},gl=fvCol(TGLS,1),L=A?rjcAL:rjcBL,L1=L(1),L2=L(2),
 each=(PU,PW,N,x0,sx,z0,sz,t,g)=>{for(let cu=Math.floor(a0/PU);cu<=(a0+S)/PU;cu++)for(let cw=Math.floor(b0/PW);cw<=(b0+S)/PW;cw++)for(let i=0;i<N;i++)for(let j=0;j<2;j++){const U=cu*PU+x0+i*sx,W=cw*PW+z0+j*sz;if(U<a0||U>=a0+S||W<b0||W>=b0+S||col(U,W)[1]!==t)continue;g(U,W,j)}};
 each(72,52,4,12,15,12,20,1,(U,W,j)=>{if(hash(U,8,W)<.06||!L1(U,W,14,19))return;const q=hash(U,5,W),C=[BXCO+1,BXCO,BXCO+2,TERRA+1,BRICK,CALCITE,BXCO+1][hash(U,8,W)*7|0],H1=Math.max(2,Math.round((3+q*q*13)*.9))*3+2;bx(U,W+(j?2:0),14,18,G,G+H1+2,mix(fvCol(C,1),gl,hash(U,6,W)<.6?.45:.2),fvCol(BXCO+2,1))});
 each(52,36,4,8,11,8,14,2,(U,W,j)=>{if(hash(U,5,W)<.07||!L2(U,W,10,13))return;bx(U,W+(j?2:0),11,12,G,G+9,mix(fvCol(BXCO,1),fvCol(BXWD+9,1),.5),fvCol(KWARA,1))});
 if(ix.length)fvMk(p,c,ix)}}
rjcAM.clear();
