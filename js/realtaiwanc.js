'use strict';
/* 真實比例：澎湖、金門與馬祖。1 格 = 1 公尺，地面 G=12，海面在 11。兩個世界：澎湖（penghu1）、金門馬祖（kinmen1）。
   島和島之間的距離縮短了，建築和地景照 1:1；太大的只做一段（跨海大橋、桶盤嶼），查不到的尺寸是估的（NOTES.md 有標）。
   共用 realtaiwan.js 的 rtp… 工具和 realtaiwanb.js 的 rtbSh、rtbW、rtbOn、rtbNear */
/* ---------- 共用工具 ---------- */
const rtcCo=(a,b,c)=>[CALCITE,SANDSTONE,STONE,BXCO+1][hash(a,b,c)*4|0];/* 咾咕石 */
const rtcBare=(L,u,w)=>{for(const q of L)if(Math.abs(u-q[0])<q[2]&&Math.abs(w-q[1])<q[2])return 1;return 0};/* 地標腳下不長草 */
const rtcGr=(a,b,c)=>[SANDSTONE,BXCO+1,CALCITE,TERRA+1,SANDSTONE][hash(a>>1,b,c>>1)*5|0];/* 花崗石 */
/* 硬山屋頂的一座廳：x0..x1、z0..z1 是牆，正面朝 z+。W(c,y,邊) 牆的方塊，o.tl 燕尾翹多高，o.d 門半寬 */
function rtcHall(q,x0,z0,x1,z1,y,h,W,o={}){const X=(x0+x1)>>1,Z=(z0+z1)>>1,b=(z1-z0+1>>1)+1,a=(x1-x0>>1)+1,H=o.H??3,dw=o.d??1,T=o.t||[TERRA,BXCO+4],R=o.r??BXCO+4;
  rtbW(q,x0,y,z0,x1,y+h-1,z1,(c,Y,s)=>{const e=Math.abs(c-X),v=Y-y;if(s===2&&e<=dw&&v<3)return AIR;if(s===2&&e===dw+1&&v<4)return o.dk??BXWD+9;if(s===2&&e<=dw+1&&v===3)return o.dk??BXWD+9;if((s===2||s===0&&o.bw)&&x1-x0>8&&(e===dw+3||e===dw+4)&&v>0&&v<3)return o.wn??BXPN+1;return W(c,Y,s)});
  q.box(x0+1,y,z0+1,x1-1,y+h-1,z1-1,AIR);q.box(x0,y-1,z0,x1,y-1,z1,o.f??TERRA);
  for(const x of[x0,x1])for(let z=z0;z<=z1;z++){const v=Math.round(H*Math.pow(Math.max(0,(b-Math.abs(z-Z))/b),1.3));for(let i=0;i<v;i++)q(x,y+h+i,z,W(z,y+h+i,1))}
  rtpRf(q,X,y+h,Z,a,b,H,{k:T,r:R,g:0,l:.5,t:o.tl??1,rh:o.rh??1,dec:o.dec});if(o.hb)for(const s of[-1,1])for(const[z,i]of[[-1,0],[0,0],[1,0],[0,1]])q(X+s*(a-1),y+h+H+i,Z+z,R);q(X,y+h-1,Z,LANTERN)}
/* 閩南民宅：後面是大厝身，中間深井，兩旁櫸頭；o.n=2 前面再加一落。寬 2w+1、深 19 */
function rtcHs(p,f,X,Y,Z,o={}){const q=rtpR(p,f,X,Y,Z),w=o.w??6,K=o.k||((c,y)=>y<3?BXCO+1:BRICK),fl=o.fl??BXCO+1,n2=o.n===2;q.box(-w,0,-9,w,0,9,fl);q.box(-w,1,-9,w,9,9,AIR);
  rtcHall(q,-w,-9,w,-2,1,5,K,o);const W=(c,y,s)=>K(c+7,y,s);
  for(const s of[-1,1]){const a=s<0?-w:w-3,b=s<0?-w+3:w;rtbW(q,a,1,-1,b,3,4,(c,y,e)=>{const o2=e===(s<0?1:3);return o2&&c>0&&c<3&&y<3?AIR:o2?BXWD+9:W(c,y,e)});q.box(a+1,1,0,b-1,3,3,AIR);for(let z=-1;z<=4;z++)for(let x=a;x<=b;x++)q(x,4,z,o.flat?fl:(z&1)?(o.t||[TERRA])[0]:(o.t||[0,BXCO+4])[1]);if(o.flat)rtbW(q,a,5,-1,b,5,4,(c)=>c&1?AIR:TTIL)}
  if(n2)rtcHall(q,-w,5,w,9,1,4,K,{...o,H:2}),q.box(-1,1,5,1,3,5,AIR);
  else{for(let x=-w;x<=w;x++)for(let y=1;y<=3;y++)q(x,y,5,Math.abs(x)<=1&&y<3?AIR:Math.abs(x)===2?BXWD+9:W(x,y,2));for(let x=-w;x<=w;x++)if(Math.abs(x)>1)q(x,4,5,(o.t||[TERRA])[0]);q.box(-2,4,5,2,4,5,BXCO+4)}
  q.box(-2,1,-8,2,1,-8,BXWD+9);q(0,2,-8,CANDLE+1);q(-w+2,1,-5,BED);q(w-2,1,-7,BARREL);q(w-2,1,-6,DTAB);return q}
/* 市街的樓房：w 半寬、d 半深、n 層 */
function rtcShop(p,f,X,Z,w,d,n,c,s){const q=rtpR(p,f,X,0,Z),t=n*3+2;rtbW(q,-w,1,-d,w,t,d,(a,y,e)=>{const v=y<5?-1:(y-5)%3;if(e===2&&y<4)return Math.abs(a)<w-1?(Math.abs(a)<2?AIR:GLASS):BXCO+1;if(y===4)return e===2?s:BXCO+1;if(e===1||e===3)return c;return v===1&&rtpM(a+30,4)<2?(hash(a>>2,y,X+Z)<.3?LITW:GLASS):v===2&&e===2?c:c});q.box(-w+1,1,-d+1,w-1,3,d-1,AIR);q.box(-w,0,-d,w,0,d,BXCO+2);q.box(-w+1,4,-d+1,w-1,4,d-1,BXCO+1);q.box(-w,t,-d,w,t,d,BXCO+2);rtbW(q,-w,t+1,-d,w,t+1,d,()=>c);q.box(-w,4,d+1,w,4,d+2,s);q(0,3,0,GLOW);if(hash(X,1,Z)<.6){q.box(-2,t+1,-1,0,t+2,1,IRONBLK)}q.box(-w+2,1,-d+1,w-2,2,-d+1,BOOKSH)}

/* ==================== 澎湖（penghu1） ==================== */
const RTCT=[60,20],RTCR=[60,205],RTCE=[-420,-40],RTCL=[-500,330],RTCB=[-252,-310],RTCD=[340,470],RTCW=[640,-200];
const RTCNG=[[-500,330,11],[-521,324,11],[-479,324,11],[132,113,8],[60,112,14],[340,494,9],[600,0,9],[646,0,13],[70,-390,25],[330,-206,16]];
const rtcI=(u,w,x,z,a,b,n)=>1-Math.hypot((u-x)/a,(w-z)/b)+n*.055;
const rtcRd=(u,w)=>Math.abs(w+310)<5&&u>-483&&u<235&&!(u>-382&&u<-122)||Math.abs(u-230)<5&&w>-310&&w<104||Math.abs(w-100)<5&&u>-120&&u<234||Math.abs(u+480)<5&&w>-314&&w<318;
const rtcCell=(u,w)=>{const r=Math.floor(w/2),c=Math.floor((u+(r&1))/2);return[c*2-(r&1)+.5,r*2+.5,hash(c,r,7)]};
/* [高度, 種類]：0 草地、1 玄武岩、2 海、3 沙灘、4 石板、5 潮間帶岩盤 */
function rtcH(u,w){const G=RTG;
  // 桶盤嶼：一圈 20 公尺高的石柱，外面是海蝕平台
  if(Math.hypot(u-RTCD[0],w-RTCD[1])<175){const[x,z,q]=rtcCell(u,w),d=Math.hypot(x-RTCD[0],z-RTCD[1])+rtfN(x,z,34)*13;if(d<92)return[G+20,0];if(d<106){const e=(d-92)/14;return[G+Math.max(0,Math.round(20*(1-e*e*1.25)-q*3.5*e)),1]}if(d<128)return[d>113&&d<117?G:G-(q<.35?1:0),d>113&&d<117?4:5];return[Math.max(4,10-(d-128)*.4),2]}
  const n=rtfN(u,w,42);
  // 七美：雙心石滬在島的北岸，外面是退潮時的淺海
  {const v=rtcI(u,w,640,40,170,150,n)*150;if(v>0){const h=Math.min(26,v*3.4);return[G+h,h<25.5?1:0]}if(Math.abs(u-RTCW[0])<105&&w>-292&&w<-60)return[rtfN(u,w,9)>.3?9:10,2]}
  // 本島：西南邊有觀音亭的小海灣
  const cv=Math.hypot(u-RTCR[0],(w-235)*1.02);if(w>130&&cv<93)return cv>86?[G-1,3]:[Math.max(4,10-(86-cv)*.18),2];
  const a=rtcI(u,w,60,30,290,215,n);if(a>0)return[G,a<.035?3:0];
  // 白沙、連到本島的路堤
  const c=rtcI(u,w,110,-330,240,105,n);if(c>0)return[G,c<.05?3:0];if(Math.abs(u-230)<11+n*3&&w>-300&&w<-60)return[G,Math.abs(u-230)>7?1:0];
  // 西嶼：南端是 49 公尺高的臺地
  const b=rtcI(u,w,-480,20,170,420,n);if(b>0){const s=sm(0,1,clamp((w-130)/130,0,1)),e=b*165;return s>0?[G+Math.min(49*s,e*3.2),e*3.2<49*s-1&&s>.12?1:0]:[G,b<.035?3:0]}
  return[Math.max(4,10+Math.max(a,b,c)*34),2]}
function rtcCol(u,w,set){const G=RTG,[h0,t]=rtcH(u,w),h=Math.round(h0);set(0,BEDROCK);
  if(t===2){const r=h<10&&rtfN(u,w,13)>.42;for(let y=1;y<=h;y++)set(y,y===h&&r?DSTONE:SAND);for(let y=h+1;y<12;y++)set(y,WATER);return}
  if(t===1||t===5||h>G+18&&t===0&&u>200&&w>300){const q=rtcCell(u,w)[2],B=[BASALT,BXCO+2,STONE,DSTONE,BASALT][q*5|0];for(let y=1;y<=h;y++)set(y,B);if(t===0){set(h,GRASS);set(h-1,DIRT)}else if(t===1&&hash(u,2,w)<.05&&h>G+2)set(h+1,TALLGRASS);if(t)return}
  else{for(let y=1;y<h;y++)set(y,y>h-3?DIRT:t===0&&h>G?BASALT:STONE)}
  if(t===3){set(h,SAND);return}if(t===4){set(h,BXCO+1);return}
  if(rtcRd(u,w)){const x=Math.abs(w+310)<5&&u<235?w+310:Math.abs(u-230)<5?u-230:Math.abs(u+480)<5?u+480:w-100;set(h,Math.abs(x)===4?BXCO+1:x===0&&rtpM(u+w,8)<5?ROADL+(Math.abs(w+310)<5||Math.abs(w-100)<5&&Math.abs(u-230)>4?1:0):ROAD);return}
  const x=u-RTCT[0],z=w-RTCT[1];if(Math.abs(x)<125&&w>-75&&w<128){set(h,Math.abs(x)<34&&Math.abs(z)<46?(rtpM(x,5)===0||rtpM(z,5)===0?BXCO+2:BXCO+1):rtpM(u,4)===0||rtpM(w,4)===0?BXCO+1:SBRICK);return}
  if(Math.abs(u-RTCE[0])<58&&Math.abs(w-RTCE[1])<62){const a=Math.abs(rtpM(u-RTCE[0],24)-12)<2||Math.abs(rtpM(w-RTCE[1],30)-15)<3;set(h,a?SBRICK:GRASS);return}
  set(h,GRASS);if(rtcBare(RTCNG,u,w))return;const q=hash(u,3,w);if(q<.1)set(h+1,TALLGRASS);else if(q>.965)set(h+1,WFL+[1,2,4][(q*1e4|0)%3]);
  // 菜宅：咾咕石矮牆圍起來的小菜園
  if(h===G&&u<-300&&!rtcRd(u,w)&&hash(Math.floor(u/14),2,Math.floor(w/10))<.35){const e=rtpM(u,14)===0||rtpM(w,10)===0;if(e){set(h+1,rtcCo(u,1,w))}else if(rtpM(w,2)===0)set(h,FARMLAND),set(h+1,hash(Math.floor(u/14),5,Math.floor(w/10))<.5?CARROT0+3:CORN0+2)}}
function rtcTrees(u,w,put){const q=hash(u,7,w);if(q>.004)return;const[h0,t]=rtcH(u,w),h=Math.round(h0);if(t||h>RTG||rtcRd(u,w)||Math.abs(u-RTCT[0])<128&&w>-80&&w<150||Math.abs(u-RTCE[0])<66&&Math.abs(w-RTCE[1])<70||Math.abs(w+310)<9||Math.abs(u+480)<9||Math.abs(u-230)<9)return;
  // 東北季風把樹吹得矮矮斜斜的
  const s=2+(hash(u,1,w)*2|0);for(let y=1;y<=s;y++)put(u-(y>1?1:0),h+y,w,LOG,1);rtpBall(put,u-3,h+s+1,w,3.2,q<.002?LEAVES:PINE,1.5)}

const RTCP={
 temple(p){const O=[BXCO+5,TERRA],R=BXCO+4,D=BXWD+9,S=BXCO+1,q=rtpR(p,0);/* 天后宮：約 25×50，三落順著坡一落比一落高：三川殿、正殿、清風閣。木雕多半不上彩 */
  const K=(c,y,s)=>y<4?S:s===2?D:SANDSTONE;p.box(-12,0,-25,12,0,25,S);p.box(-12,1,-25,12,1,21,S);p.box(-12,2,-25,12,2,9,S);p.box(-12,3,-25,12,3,-11,S);
  p.box(-5,1,22,5,1,22,BXSL);p.box(-3,2,10,3,2,10,BXSL);p.box(-3,3,-10,3,3,-10,BXSL);
  // 三川殿：中間屋頂高、兩邊低
  for(const s of[-1,1])rtcHall(q,s<0?-12:6,12,s<0?-6:12,20,2,6,K,{t:O,tl:1.2,d:1,dec:1,f:S});rtcHall(q,-6,12,6,20,2,7,K,{t:O,tl:1.6,d:1,H:4,dec:1,rh:2,f:S});for(const x of[0,-9,9])p.box(x-1,2,12,x+1,4,12,AIR);
  for(const x of[-4,4]){p.box(x,2,21,x,7,21,BXCO+2);p(x,4,21,DSTONE);p(x,6,21,DSTONE)}for(const x of[-3,3])p(x,5,21,TWLAN);for(const s of[-1,1]){p.box(s*7,1,24,s*7,2,24,BXCO+2);p(s*7,3,24,BXCO+1)}
  // 兩側過水廊
  for(const s of[-1,1]){const x=s*12;p.box(x,2,-24,x,7,12,SANDSTONE);p.box(x,2,-24,x,3,12,S);for(let z=-9;z<=11;z++){for(let i=0;i<4;i++)p(s*(12-i),7-(i>2?1:0),z,z&1?O[0]:O[1])}for(const z of[-8,4,10])p.box(s*9,2,z,s*9,6,z,D)}
  // 正殿：重簷
  p.box(-9,3,-9,9,3,3,S);rtbW(q,-8,3,-8,8,9,2,(c,y,s)=>s===2&&Math.abs(c)<6?(Math.abs(c)%4===2||y>7?D:AIR):K(c,y,s));p.box(-7,3,-7,7,9,1,AIR);p.box(-7,2,-7,7,2,1,TERRA);
  rtpH(p,0,8,-3,11,8,(x,z)=>{const d=Math.min(11-Math.abs(x),8-Math.abs(z));return d>3?null:d*.6+(Math.abs(x)>9&&Math.abs(z)>6?1:0)},(x,z)=>(Math.abs(x)-11>Math.abs(z)-8?z:x)&1?O[0]:O[1]);rtbW(q,-8,10,-8,8,11,2,c=>c%3===0?D:BXCO+7);rtpRf(p,0,12,-3,10,7,5,{k:O,r:R,g:.4,l:1.6,t:1.6,rh:2,dec:1,gb:R});
  p.box(-3,3,-6,3,4,-5,D);p.box(-1,5,-6,1,6,-6,GOLDL);p(0,7,-6,GOLDL);p.box(-4,3,-3,4,3,-2,D);p(-3,4,-2,CANDLE+2);p(3,4,-2,CANDLE+2);p(0,4,-2,BRZ1);p.box(-4,8,-5,4,8,-5,BXCO+4);for(const x of[-5,5])p(x,8,-1,TWLAN);p.chest(6,3,-6,5,1);
  // 清風閣：最後一落，兩層
  rtbW(q,-9,4,-24,9,12,-14,(c,y,s)=>s===2&&Math.abs(c)<2&&y<7?AIR:s===2&&c%3!==0&&(y>4&&y<8||y>9&&y<12)?SHOJI:y===8?D:K(c,y+3,s));p.box(-8,4,-23,8,12,-15,AIR);p.box(-8,8,-23,8,8,-15,D);p.box(-10,8,-13,10,8,-12,D);p.box(-10,9,-12,10,9,-12,BXWD+3);for(const x of[-9,-3,3,9])p.box(x,3,-12,x,12,-12,D);p.box(-1,9,-14,1,11,-14,AIR);for(let y=4;y<=9;y++)p(-7,y,-22,GLIFT);p.chest(6,9,-22,5,1);rtpRf(p,0,13,-18,12,8,5,{k:O,r:R,g:.4,l:1.6,t:1.4,gb:R});p(0,11,-19,GLOW);p(0,7,-19,GLOW);
  p.box(-1,1,30,1,1,32,BXCO+2);p(0,2,31,BRZ1);for(const[x,z]of[[-20,34],[20,34],[-20,-10],[20,-10]])rtpLp(p,x,z,5)},
 rainbow(p){/* 西瀛虹橋：長 200、淨寬 4.6、橋底最高離海面 15；晚上兩側亮起彩虹燈 */
  const L=100,N=[BXCO+4,BXCO+5,BXCO+6,BXCO+7,BXCO+8,BXCO+9,BXCO+10];for(let x=-L;x<=L;x++){const t=x/L,v=Math.max(0,15.5*(1-t*t)),y=Math.floor(v),hf=v-y>=.5,c=Math.floor((x+L)/9)%7;for(let z=-3;z<=3;z++){const e=Math.abs(z)===3;p(x,y,z,e?BXCO:BXCO+1);if(y>1)p(x,y-1,z,BXCO+2);if(e){p(x,y+1,z,NEOB+c%4);p(x,y+2,z,BXPN+1)}else{if(hf)p(x,y+1,z,BXSL,0);for(let q=hf?2:1;q<5;q++)p(x,y+q,z,AIR)}}
    // 橋上的拱肋
    if(Math.abs(x)<=62){const k=Math.round(9.5*(1-(x/62)*(x/62)));for(const z of[-4,4]){p(x,y+k,z,N[c]);p(x,y+k+1,z,BXCO);if(x%6===0)for(let q=0;q<k;q++)p(x,y+q,z,BXPN+1)}if(k>5&&x%12===0)p.box(x,y+k+1,-3,x,y+k+1,3,BXCO)}}
  for(const x of[-62,62]){const y=Math.round(15.5*(1-(x/L)*(x/L)))-2;p.box(x-2,-8,-4,x+2,y,4,BXCO+1)}
  // 觀音亭園區的步道、看煙火的石階和沙灘
  for(let i=0;i<4;i++)p.box(-48,i?-i+1:0,-86+i*2,48,1-i<0?0:1-i,-85+i*2,BXCO+1);p.box(-60,0,-98,60,0,-87,BXCO+1);for(let x=-54;x<=54;x+=12)rtpLp(p,x,-97,5);for(const x of[-30,0,30]){p.box(x-2,1,-91,x+2,1,-91,SLAB_P)}
  // 八角涼亭
  for(const[a,b]of[[4,0],[-4,0],[0,4],[0,-4],[3,3],[-3,3],[3,-3],[-3,-3]])p.box(72+a,1,-92+b,72+a,4,-92+b,BXCO+4);p.disc(72,0,-92,6,BXCO+1);for(let i=0;i<5;i++)p.disc(72,5+i,-92,6-i*1.3,i&1?BXCO+5:TERRA);p(72,10,-92,GOLDL);p.chest(72,1,-92,5,1);
  // 海上放煙火的平台船
  p.box(-14,-1,72,14,-1,82,BXCO+3);p.box(-14,0,72,14,0,82,BXWD+1);for(let x=-12;x<=12;x+=4)p(x,1,77,FWBOX,(x+12)/4%8|((x+12)/4%9)<<3|2<<7)},
 erkan(p){/* 二崁聚落：咾咕石牆的三合院，中間是陳宅（兩落，立面有洋樓味道） */
  const K=(c,y)=>rtcCo(c,y,3),T=[TERRA,TERRA+3];const L=[[-24,-30],[0,-30],[24,-30],[-48,-30],[48,-30],[-24,0],[24,0],[-48,0],[48,0],[-24,30],[0,30],[24,30],[-48,30]];
  L.forEach(([x,z],i)=>rtcHs(p,0,x,0,z,{k:(c,y)=>rtcCo(c+x,y,z),t:i%3===1?[BXCO+2,STONE]:T,r:BXCO,tl:0,hb:1,w:i%4===3?5:6,flat:i%2,f:TERRA+2}));
  const q=rtcHs(p,0,0,0,0,{k:(c,y)=>y<4?BXCO+2:BXCO,t:T,r:BXCO,tl:0,hb:1,w:7,n:2,flat:1,f:TERRA+2});for(let x=-7;x<=7;x++){const h=6+(Math.abs(x)<3?2:0)-(Math.abs(x)===7?1:0);for(let y=1;y<=h;y++){const a=Math.abs(x),d=a<=1&&y<4,c=a===2||a===4||a===7;p(x,y,10,d?AIR:c?BXCO+1:y===5?BXCO+8:a>4&&y>1&&y<4?BXPN+1:BXCO)}}p.box(-1,1,8,1,3,10,AIR);p.chest(4,1,-6,5,1);rtpTx('penghu1','陳宅',.5,6.7,11.06,0,3,1.2,{m:'erkan',big:1,bg:'#f0ece0',fg:'#3a2a1a'});
  // 村口賣杏仁茶的攤子、石磨
  p.box(8,1,16,11,1,16,SLAB_P);p(9,2,16,GRIND);for(const x of[7,12])p.box(x,1,16,x,3,16,BXWD);p.box(6,4,14,13,4,18,BXWD+1);for(const[x,z]of[[-12,15],[12,-15],[36,15],[-36,-15]])rtpLp(p,x,z,4)},
 light(p){const W=BXCO,K=BXCO+3;/* 漁翁島燈塔：白色圓形鐵塔，高 11.5；旁邊是白牆的宿舍和霧砲 */
  p.disc(0,0,0,9,BXCO+1);p.box(-2,0,8,2,0,34,SBRICK);for(let y=1;y<=7;y++)p.disc(0,y,0,2.4,(a,c)=>Math.hypot(a,c)>1.5?(y===5&&a===0&&c>0?GLASS:W):AIR);p.box(0,1,1,0,2,3,AIR);p.disc(0,7,0,3.4,(a,c)=>Math.hypot(a,c)<1.5?AIR:K);p.box(-1,7,-1,1,7,1,K);p.disc(0,8,0,3.4,(a,c)=>Math.hypot(a,c)>2.6?BXPN+1:AIR);for(let y=8;y<=9;y++)p.disc(0,y,0,1.6,(a,c)=>Math.hypot(a,c)>1.2&&c<=0?GLASS:AIR);p(0,9,0,SEALAN);p.disc(0,10,0,2,K);p(0,11,0,K);for(let y=1;y<=8;y++)p(1,y,0,GLIFT);p(1,8,0,AIR);p.chest(-1,8,2,5,1);
  // 圍牆
  for(let x=-34;x<=34;x++)for(let z=-24;z<=34;z++)if((Math.abs(x)===34||z===-24||z===34)&&!(z===34&&Math.abs(x)<3)){p.box(x,1,z,x,2,z,W);p(x,3,z,BXCO+1)}for(const s of[-1,1]){p.box(s*3,1,34,s*3,4,34,W);p(s*3,5,34,BXCO+1)}
  // 宿舍：英式的平屋頂、有迴廊
  for(const s of[-1,1]){const X=s*21;p.box(X-8,0,-14,X+8,0,2,BXCO+1);rtbW(p,X-7,1,-13,X+7,4,-3,(c,y,e)=>{const o=c-(e&1?-8:X);return e===2&&Math.abs(o)<1&&y<3?AIR:y>1&&y<4&&(o+20)%4===0&&Math.abs(o)>1?GLASS:W});p.box(X-6,1,-12,X+6,4,-4,AIR);for(let x=-8;x<=8;x+=4)p.box(X+x,1,2,X+x,4,2,W);p.box(X-8,5,-14,X+8,5,2,BXCO+1);rtbW(p,X-8,6,-14,X+8,6,2,()=>W);p.box(X+4,6,-10,X+5,8,-9,W);p(X,4,-8,LAMP_ON);p(X-5,1,-11,BED);p(X+4,1,-11,DTAB)}
  p.box(12,1,20,14,1,22,BXCO+2);p.box(13,2,19,13,2,24,BXCO+3);p.box(-13,1,20,-13,1,20,BXCO+2);p.box(-13,2,19,-13,2,23,BXCO+3);p.box(-22,1,18,-22,9,18,BXCO);p(-22,10,18,LROD)},
 sea(p){/* 澎湖跨海大橋的一段：全長 2494、寬 13，這裡做 260 公尺，兩頭有拱門 */
  const L=130,V=x=>Math.min(8,Math.max(0,(L-6-Math.abs(x))/6));for(let x=-L;x<=L;x++){const v=V(x),y=Math.floor(v),hf=v-y>=.5;for(let z=-6;z<=6;z++){const a=Math.abs(z),b=a===6?BXCO:a===5?BXCO+1:z===0&&rtpM(x,8)<5?ROADL+1:ROAD;p(x,y,z,b);if(y>0)p(x,y-1,z,BXCO+1);if(y>3&&(a===5||a===1))p(x,y-2,z,BXCO+1);if(a<6)for(let i=1;i<5;i++)p(x,y+i,z,AIR);if(hf&&a<6)p(x,y+1,z,BXSL,0);if(a===6){p(x,y+1,z,BXCO);if(x%3===0)p(x,y+2,z,BXCO)}}
    if(y<4)for(const z of[-6,6])p.box(x,-9,z,x,Math.max(0,y-1),z,x&3?STONE:BXCO+2)}
  for(let x=-90;x<=90;x+=30){const y=Math.floor(V(x));p.box(x-1,y-2,-6,x+1,y-2,6,BXCO+1);p.box(x-1,-9,-4,x+1,y-3,4,BXCO+1);p.box(x-3,-9,-6,x+3,-1,6,BXCO+2)}for(let x=-105;x<=105;x+=30)for(const s of[-1,1]){const y=Math.floor(V(x));p.box(x,y+2,s*6,x,y+8,s*6,LPOST);p(x,y+9,s*6,LHEAD+1,0)}
  // 兩頭的拱門：白色的弧形門
  for(const s of[-1,1])for(let k=0;k<3;k++){const x=s*(L-3)-s*k;for(let z=-10;z<=10;z++)for(let y=0;y<=13;y++){const o=Math.hypot(z/10.4,y/13.4),i=Math.hypot(z/7.6,y/10.4);if(o<=1&&i>1)p(x,y,z,o>.93?BXCO+8:BXCO)}}for(const s of[-1,1])rtpTx('penghu1','澎湖跨海大橋',s*(L-2)+(s>0?.06+0:1-.06),11.9,.5,s>0?1:3,8,1.4,{m:'sea',big:1,bg:'#f4f4f0',fg:'#205088'});p.chest(-L+1,1,5,4,1)},
 basalt(p){/* 桶盤嶼的玄武岩：石柱高約 20、每根寬約 1.5。真的島約 811×695，這裡只做直徑約 210 的一塊 */
  // 上島的石階（南邊），島上的觀景亭
  for(let i=0;i<=20;i++){const z=112-i*2;p.box(-2,i,z-1,2,i,z,BXCO+1);p.box(-2,Math.max(-3,i-6),z-1,2,i-1,z,STONE);p.box(-2,i+1,z-1,2,i+5,z,AIR);for(const s of[-3,3]){p(s,i+1,z,BXWA+1);p(s,i,z,STONE);p(s,i,z-1,STONE)}}p.box(-2,20,30,2,20,72,SBRICK);p.box(-2,21,60,2,25,72,AIR);
  p.box(-6,20,18,6,20,30,BXCO+1);for(const x of[-5,5])for(const z of[19,29])p.box(x,21,z,x,24,z,BXCO+4);rtpRf(p,0,25,24,8,8,4,{k:[BXCO+5,TERRA],g:.4,l:1.4,t:1});p.chest(3,21,24,5,1);p.box(-3,21,20,3,21,20,SLAB_P);
  // 碼頭和漁船
  p.box(20,-1,112,28,0,150,BXCO+1);for(let z=114;z<=148;z+=8)p.box(20,1,z,20,1,z,BXCO+3);for(const[x,z]of[[34,130],[34,146]]){for(let i=-6;i<=6;i++){const r=i>3?6-i:2;p.box(x-r,-2,z+i,x+r,-1,z+i,BXCO+9);p.box(x-r,0,z+i,x+r,0,z+i,i>4||Math.abs(r)<2?BXCO:BXWD+1);p(x-r,1,z+i,BXCO);p(x+r,1,z+i,BXCO)}p.box(x-1,1,z-3,x+1,3,z-1,BXCO);p(x,2,z-1,GLASS);p.box(x-1,4,z-3,x+1,4,z-1,BXCO+4);p.box(x,5,z-2,x,8,z-2,BXPN+1)}},
 hearts(p){/* 雙心石滬：兩個心形相扣的石堤，在退潮的淺海裡；石堤寬 2、高約 2（整體大小照照片比例估） */
  const s1=(x,z,k)=>{for(let a=0;a<2;a++)for(let b=0;b<2;b++){p(x+a,-3,z+b,BASALT);p(x+a,-2,z+b,BASALT);p(x+a,-1,z+b,hash(x+a,1,z+b)<.5?BASALT:STONE);p(x+a,0,z+b,hash(x+a,2,z+b)<.25?DSTONE:hash(x+a,3,z+b)<.5?BXCO+3:BASALT)}};
  const heart=(X,Z,k,rot,gap)=>{for(let i=0;i<720;i++){const t=i/720*6.2832;if(gap(t))continue;const x=16*Math.sin(t)**3,y=13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t),c=Math.cos(rot),s=Math.sin(rot);s1(Math.round(X+(x*c+y*s)*k),Math.round(Z+(-y*c+x*s)*k))}};
  // 裡面那顆心離岸遠，開口接著外面這顆；尾巴一長一短伸向岸邊
  heart(-10,34,1.75,-.25,t=>t<.16||t>6.12);heart(12,-12,1.5,.2,t=>Math.abs(t-Math.PI)<.2);
  const arc=(P0)=>{for(let i=0;i<=160;i++){const t=i/160,m=1-t,b=(a,c,d)=>m*m*a+2*m*t*c+t*t*d;s1(Math.round(b(P0[0],P0[2],P0[4])),Math.round(b(P0[1],P0[3],P0[5])))}};arc([-1,63,16,86,70,90]);arc([-36,32,-60,46,-66,80]);
  // 觀景台：在崖頂
  const Y=26;p.box(-9,Y,98,9,Y,112,BXCO+1);p.box(-9,Y-14,98,9,Y-1,99,BASALT);for(let x=-9;x<=9;x++)p(x,Y+1,98,BXWA+1);for(let z=99;z<=104;z++)for(const s of[-9,9])p(s,Y+1,z,BXWA+1);p.box(-9,Y+1,99,9,Y+6,112,AIR);p.box(-7,Y+1,109,-4,Y+1,109,SLAB_P);p.box(4,Y+1,109,7,Y+1,109,SLAB_P);p.chest(6,Y+1,102,4,1);rtpTx('penghu1','雙心石滬',.5,Y+2.7,111,0,4,1.2,{m:'hearts',big:1,bg:'#3a5a68',fg:'#fff4d8'});p.box(-2,Y+1,110,2,Y+3,110,BXCO+1)}};
/* 馬公老街的樓房和老宅：圍著天后宮 */
function rtcTown(p){const C=[BXCO,BXCO+1,SANDSTONE,TERRA+1,CALCITE,BXCO+11],S=[BXCO+4,BXCO+9,BXCO+7,BXCO+5,BXCO+8];for(const s of[-1,1])for(let r=0;r<2;r++)for(let i=0;i<10;i++){const z=-86+i*14,x=s*(50+r*34),q=hash(x,i,3);if(z>66)continue;if(q<.22)rtcHs(p,s>0?3:1,x+s*3,0,z+1,{k:(c,y)=>rtcCo(c+i*9,y,x),t:[TERRA,TERRA+3],r:BXCO,tl:0,hb:1,w:5,flat:1});else rtcShop(p,s>0?3:1,x,z,6,8,1+(q*37|0)%3,C[(q*91|0)%6],S[(q*53|0)%5])}
  for(let i=0;i<5;i++){const x=-32+i*16;rtcShop(p,0,x,-68,7,7,1+(hash(i,3,9)*3|0),C[i%6],S[i%5])}for(const x of[-34,34])for(let z=-60;z<=70;z+=26)rtpLp(p,x,z,6)}
const rtcT=thmAdd({k:'penghu1',real:1,H:128,n:'真實比例・澎湖',sn:'菊島船票',d:'天后宮、西瀛虹橋、跨海大橋、二崁、漁翁島燈塔、桶盤石柱和雙心石滬。大橋和桶盤太大，只做其中一段',in:'到澎湖了，前面就是天后宮，身後海灣上的橋晚上會放煙火',R:880,G:RTG,sp:[60,112,0,.05],fr:[66,114],fb:BXCO+1,pad:5,col:rtcCol,trees:rtcTrees,
 marks:[{k:'temple',n:'澎湖天后宮',h:'馬公老街中間，三落的老廟，屋脊兩頭是燕尾',u:RTCT[0],w:RTCT[1],r:34,br:46,a:[0,40]},{k:'rainbow',n:'西瀛虹橋',h:'馬公南邊的小海灣，長 200 公尺，晚上海面會放煙火',u:RTCR[0],w:RTCR[1],r:60,br:118,a:[0,-93]},{k:'erkan',n:'二崁聚落',h:'過跨海大橋往南，咾咕石牆的古厝聚落',u:RTCE[0],w:RTCE[1],r:56,br:72,a:[0,16]},{k:'light',n:'漁翁島燈塔',h:'西嶼最南端的臺地上，白色鐵塔高 11.5 公尺',u:RTCL[0],w:RTCL[1],r:34,br:44,g:RTG+49,a:[0,28]},
  {k:'sea',n:'澎湖跨海大橋',h:'北邊連接白沙和西嶼，全長 2494 公尺，這裡做 260 公尺',u:RTCB[0],w:RTCB[1],r:60,br:134,a:[-133,0]},{k:'basalt',n:'桶盤嶼玄武岩',h:'東南邊的小島，石柱高約 20 公尺，沿著海邊走一圈',u:RTCD[0],w:RTCD[1],r:110,br:156,a:[0,116]},{k:'hearts',n:'雙心石滬',h:'最東邊七美島的北岸，從崖頂往下看最清楚',u:RTCW[0],w:RTCW[1],r:80,br:118,a:[0,106,27]}],
 zone(u,w){return u<-300?(w>200?'外垵臺地':'西嶼'):w<-215&&u<360?'白沙':Math.hypot(u-RTCD[0],w-RTCD[1])<140?'桶盤嶼':u>450?'七美':Math.hypot(u-60,(w-30)*1.3)<300?'馬公':'澎湖灣'},loot:rtpLoot,onStamp(n,N){if(n===N)achieve('rtcph')},spawn(){rtpSpawn(rtcT,'rtcman',6)},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#a8dcf0',0,0,120,34);R('#38a8c0',0,34,120,38);R('#58c8c8',0,52,120,20);R('#4a4a48',86,10,34,30);for(let i=0;i<8;i++)R(i&1?'#6a625a':'#3a3a3a',86+i*4,8+i%3*2,4,32);R('#7aa858',84,6,36,4);g.strokeStyle='#383430';g.lineWidth=3;const H=(X,Y,k)=>{g.beginPath();for(let i=0;i<=60;i++){const t=i/60*6.283,x=16*Math.sin(t)**3,y=13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t);g.lineTo(X+x*k,Y-y*k)}g.stroke()};H(36,46,.95);H(58,34,.7);g.beginPath();g.moveTo(38,62);g.quadraticCurveTo(50,72,80,68);g.stroke()}});
for(const m of rtcT.marks){m.build=RTCP[m.k];m.nf=1}
rtcT.all.push({k:'_t',u:RTCT[0],w:RTCT[1],r:112,nf:1,fv:1,build:rtcTown});
ACHV.push(['rtcph','菊島跳島完成','在真實比例的澎湖到過每一個地標']);
rtpTx('penghu1','天后宮',.5,8.3,21.06,0,3.4,1.2,{m:'temple',big:1,bg:'#2a1a10',fg:'#f0c860'});

/* ==================== 金門與馬祖（kinmen1） ====================
   南邊是金門，北邊是馬祖的南竿、北竿和東莒，實際相隔兩百多公里，這裡放在一起 */
const RTCK=[-60,240],RTCO=[-270,330],RTCJ=[200,290],RTCQ=[-250,-420],RTCN=[330,-330],RTCX=[600,0],RTCM=[70,-390];
const rtcRd2=(u,w)=>Math.abs(w-385)<5&&u>-350&&u<330||Math.abs(u-70)<5&&w>90&&w<386;
const rtcTr=z=>clamp(Math.floor((z+36)/18),0,5)*5;/* 芹壁的梯田狀平台：z 是離村子中心多遠，往南一階一階高 */
/* [高度, 種類]：0 草、1 花崗岩壁、2 海、3 沙灘、4 石板、5 水泥 */
function rtcH2(u,w){const G=RTG,n=rtfN(u,w,40);
  // 北竿芹壁：面北的山坡，海灣裡有龜島
  {const x=u-RTCQ[0],z=w-RTCQ[1],t=Math.hypot(x+4,(z+158)*1.05)+n*6;if(t<44)return[G-1+Math.round(Math.pow(Math.max(0,1-t/44),.6)*13+rtfN(u,w,7)*1.5),1];
    if(Math.abs(x)<76&&z>-60&&z<58){if(z<-36)return z<-54?[G-1,3]:[G,z<-50?3:4];const s=Math.abs(x)<3;return s?[G+Math.min(25,Math.max(0,(z+27)/18*5)),4]:[G+rtcTr(z),Math.abs(x)<74?4:1]}
    const v=rtcI(u,w,-250,-330,230,150,n)*150;if(v>0){const e=Math.max(0,Math.min(v-4,(w+462)*.9)),k=Math.min(25+Math.max(0,z-54)*.7,64),b=Math.abs(x)<130&&z<70?Math.max(0,(z+36)/18*5):99;return[G+Math.min(e*.75,z>50||Math.abs(x)>76?Math.max(k,26):k,b),v<5?1:0]}}
  // 南竿：花崗岩山，裡面是北海坑道；西邊的岬角是媽祖巨神像
  {const v=rtcI(u,w,330,-330,195,175,n*.6)*175,m=62-Math.hypot(u-RTCM[0],w-RTCM[1])+n*5;if(m>0)return[G+Math.min(8,m*1.4),m<6?1:0];
    if(v>0){const z=w-RTCN[1],x=Math.abs(u-RTCN[0]);let h=Math.min(50+n*6,Math.max(0,v-5)*1.05);if(z>96&&x<40){const c=Math.max(0,(x-14)*1.1);h=Math.min(h,z>108?c:h)}return[G+h,v<6||h>1&&h<8?1:0]}}
  // 東莒：燈塔在 66 公尺高的山頭
  {const v=rtcI(u,w,600,0,140,140,n)*140;if(v>0){const h=Math.min(66,Math.max(0,v-4)*1.35);return[G+h,v<16?1:0]}}
  const k=rtcI(u,w,0,300,420,225,n);if(k>0)return[G,k<.03?3:0];return[Math.max(4,10+k*36),2]}
function rtcCol2(u,w,set){const G=RTG,[h0,t]=rtcH2(u,w),h=Math.round(h0);set(0,BEDROCK);if(t===2){for(let y=1;y<=h;y++)set(y,y===h&&rtfN(u,w,11)>.4?STONE:SAND);for(let y=h+1;y<12;y++)set(y,WATER);return}
  for(let y=1;y<h;y++)set(y,w<60&&y>G-2?rtcGr(u,y,w):y>h-3?DIRT:STONE);if(t===3){set(h,SAND);return}if(t===1){set(h,rtcGr(u,h,w));if(hash(u,2,w)<.1)set(h+1,TALLGRASS);return}if(t===4){set(h,rtcGr(u*2,3,w*2));return}
  if(w>60&&rtcRd2(u,w)){const a=Math.abs(w-385)<5?w-385:u-70;set(h,Math.abs(a)===4?BXCO+1:a===0&&rtpM(u+w,8)<5?ROADL+(Math.abs(w-385)<5?1:0):ROAD);return}
  if(w>60){const x=u-RTCK[0],z=w-RTCK[1],X=u-RTCO[0],Z=w-RTCO[1];if(Math.abs(x)<72&&Math.abs(z)<56){set(h,Math.abs(rtpM(x,26)-13)<3||Math.abs(rtpM(z,30)-15)<4||x>8&&z>-22&&z<28?(((u*3+w)&3)?BXCO+1:SANDSTONE):GRASS);return}if(Math.abs(X)<56&&Math.abs(Z)<50){set(h,((u&3)===0||(w&3)===0)?BXCO+1:TERRA+1);return}if(Math.abs(u-RTCJ[0])<46&&Math.abs(w-RTCJ[1])<90){const c=Math.abs(u-RTCJ[0]);set(h,c<7||Math.hypot(u-RTCJ[0],w-RTCJ[1])<34?((u&3)===0||(w&3)===0?BXCO+2:BXCO+1):GRASS);if(c===8&&Math.hypot(u-RTCJ[0],w-RTCJ[1])>35)set(h+1,LEAVES);return}
    // 高粱田
    const a=Math.floor(u/34),b=Math.floor(w/26),q=hash(a,8,b),e=rtpM(u,34)<2||rtpM(w,26)<2;if(q<.5&&!e&&Math.hypot(u/420,(w-300)/225)<.86){set(h,FARMLAND);if(rtpM(w,2)===0)set(h+1,q<.3?CORN0+3:WHEAT0+3);return}}
  set(h,GRASS);if(rtcBare(RTCNG,u,w))return;const q=hash(u,3,w);if(q<.14)set(h+1,TALLGRASS);else if(q>.985)set(h+1,WFL+(q*1e4|0)%6);else if(h>G+12&&q>.93)set(h,rtcGr(u,h,w))}
function rtcTrees2(u,w,put){const q=hash(u,7,w);if(q>.012)return;const[h0,t]=rtcH2(u,w),h=Math.round(h0);if(t)return;if(w>60){if(rtcRd2(u,w)||Math.abs(u-RTCK[0])<78&&Math.abs(w-RTCK[1])<62||Math.abs(u-RTCO[0])<64&&Math.abs(w-RTCO[1])<58||Math.abs(u-RTCJ[0])<48&&Math.abs(w-RTCJ[1])<92||Math.abs(w-385)<9||Math.abs(u-70)<9||q>.007)return;const s=7+(hash(u,1,w)*4|0);for(let y=1;y<=s;y++)put(u,h+y,w,LOG,1);for(let y=3;y<=s+2;y++)rtpBall(put,u,h+y,w,Math.max(.7,(s+3-y)*.32),PINE,.6);return}
  if(Math.hypot(u-RTCX[0],w-RTCX[1])<70||Math.hypot(u-RTCM[0],w-RTCM[1])<40||Math.hypot(u-RTCQ[0],w-RTCQ[1])<95&&w<RTCQ[1]+62||Math.hypot(u-RTCN[0],w-RTCN[1]-130)<45)return;const s=2+(hash(u,1,w)*2|0);for(let y=1;y<=s;y++)put(u,h+y,w,LOG,1);rtpBall(put,u,h+s+1,w,2.6,LEAVES,1.6)}
/* 芹壁的石頭屋：花崗石砌的兩層方屋，小窗、四坡屋頂，瓦上壓著石頭防風。正面朝 f */
function rtcQb(p,f,X,Y,Z,w,d,i){const q=rtpR(p,f,X,Y,Z),T=hash(i,4,9)<.3?[TERRA,BXCO+4]:[BXCO+2,STONE];q.box(-w,0,-d,w,0,d,BXCO+1);rtbW(q,-w,1,-d,w,7,d,(c,y,s)=>{if(s===2&&Math.abs(c)<=(i&1?0:1)&&y<4)return AIR;if(s===2&&Math.abs(c)<3&&y===4)return BXCO;const a=rtpM(c+30,4)===(i&1)*2;return a&&(y===6||y===2&&s!==2)&&Math.abs(c)<(s&1?d:w)-1?BXPN+1:rtcGr(c+X+(s&1)*5,y,Z+s*7)});q.box(-w+1,1,-d+1,w-1,7,d-1,AIR);q.box(-w+1,4,-d+1,w-1,4,d-1,BXWD+1);q.box(-w+1,4,-d+1,-w+1,4,-d+2,AIR);for(let y=1;y<=4;y++)q(-w+1,y,-d+1,GLIFT);
  rtpH(q,0,8,0,w+1,d+1,(x,z)=>Math.min(w+1-Math.abs(x),d+1-Math.abs(z))*.62,(x,z)=>(w-Math.abs(x)<d-Math.abs(z)?z:x)&1?T[0]:T[1]);for(let x=-w;x<=w;x+=2)for(let z=-d;z<=d;z+=2)if(hash(x+X,z,Z)<.55)q(x,8+Math.round(Math.min(w+1-Math.abs(x),d+1-Math.abs(z))*.62)+1,z,BXWA+1);q(0,3,0,GLOW);q(0,7,0,GLOW);q(w-1,1,-d+1,DTAB);q(w-1,5,-d+1,BED);if(i%3===0)q(-w+2,1,d-1,BARREL)}
const RTCP2={
 shuitou(p){const B=BRICK,W=BXCO;/* 水頭：得月樓高 11.26、四層的防盜槍樓，旁邊是兩層洋樓，四周是閩南老宅 */
  const X=22,Z=-6;rtbW(p,X-3,1,Z-3,X+3,10,Z+3,(c,y,s)=>{const o=c-(s&1?Z:X);return s===2&&o===0&&y<3?AIR:Math.abs(o)===3?BXCO+1:y%3===2&&Math.abs(o)===1&&y>3?BXCO+3:y<4?rtcGr(c,y,s):BXCO+2});for(let y=1;y<=10;y++)p.box(X-2,y,Z-2,X+2,y,Z+2,y%3===0?BXWD+1:AIR);for(let y=1;y<=10;y++)p(X-2,y,Z-2,GLIFT);p.box(X-4,10,Z-4,X+4,10,Z+4,BXCO+1);p(X-2,10,Z-2,GLIFT);p.box(X-4,3,Z-3,X-4,3,Z+3,BXCO);rtbW(p,X-4,11,Z-4,X+4,11,Z+4,c=>c&1?W:AIR);p.chest(X+2,11,Z+1,4,1);rtpTx('kinmen1','得月樓',X+.5,8,Z+4.06,0,3,1,{m:'shuitou',big:1,bg:'#e8e0cc',fg:'#7a2418'});for(const y of[4,7])p(X+2,y,Z-2,LANTERN);
  // 黃輝煌洋樓：兩層，正面三個拱圈的外廊，屋頂有山牆
  const U=36,V=-6;p.box(U-8,0,V-8,U+8,0,V+6,BXCO+1);rtbW(p,U-7,1,V-7,U+7,9,V+2,(c,y,s)=>{const o=Math.abs(c-(s&1?V-2:U));return s===2&&o<2&&(y<4||y>5&&y<9)?AIR:y===5?W:y>1&&y<9&&y!==4&&o%4===0&&o?GLASS:s===2?W:B});for(const y of[1,6])p.box(U-6,y,V-6,U+6,y+(y===1?3:3),V+1,AIR);p.box(U-6,5,V-6,U+6,5,V+1,BXWD+1);p.box(U-8,5,V+3,U+8,5,V+6,BXCO+1);p.box(U-8,10,V-8,U+8,10,V+6,TERRA);
  for(let x=-8;x<=8;x++)for(const o of[0,5])for(let y=1;y<=4;y++){const c=Math.abs(rtpM(x+2.5,5)-2.5),a=y+o;if(Math.abs(x)===8||Math.abs(x)===3)p(U+x,a,V+6,W);else if(y===4||y===3&&(Math.abs(x)===7||Math.abs(x)===4||Math.abs(x)===2))p(U+x,a,V+6,W);else p(U+x,a,V+6,o&&y===1?BXCO+7:AIR)}for(let x=-8;x<=8;x++)p(U+x,11,V+6,x&1?TTIL:W);for(let x=-4;x<=4;x++)for(let y=11;y<=15-Math.abs(x)*.8;y++)p(U+x,y,V+6,y===12&&!x?GOLDL:Math.abs(x)<2?BXCO+8:W);for(let y=1;y<=6;y++)p(U-6,y,V-6,GLIFT);p.box(U-5,6,V-6,U-5,7,V-6,AIR);p(U,4,V-2,GLOW);p(U,9,V-2,GLOW);p.box(U+3,1,V-6,U+5,1,V-6,DTAB);p.chest(U+5,6,V-5,5,1);rtpTx('kinmen1','水頭洋樓',U+.5,10.5,V+7.06,0,4,1,{m:'shuitou',big:1,bg:'#f4f0e4',fg:'#285070'});p.box(X+5,1,Z-9,U-10,3,Z-9,B);
  // 閩南老宅：紅磚牆、花崗石牆腳、燕尾脊
  [[-52,-30,2],[-26,-30,1],[0,-34,2],[-52,4,1],[-26,4,2],[0,4,1],[-52,36,2],[-26,36,1],[0,36,2],[30,38,2],[56,36,1],[60,2,2],[30,-38,1],[58,-34,2]].forEach(([x,z,n],i)=>rtcHs(p,0,x,0,z,{n,w:i%3?6:7,tl:i%4===1?0:.8,hb:i%4===1,t:[TERRA,BXCO+4],k:(c,y)=>y<3?rtcGr(c+x,y,z):i%5===2?W:B,dk:BXCO+1}));
  // 風獅爺：村口的石獅，披著紅披風
  p.box(-14,1,18,-12,1,20,BXCO+2);p.box(-14,2,18,-12,4,20,BXCO+6);p.box(-14,2,18,-12,4,18,BXCO+4);p.box(-14,5,18,-12,7,20,BXCO+5);p(-14,6,21,BXCO+3);p(-12,6,21,BXCO+3);p.box(-14,5,21,-12,5,21,BXCO+4);p(-13,6,21,BXCO);p(-13,8,19,BXCO+4);for(const[x,z]of[[13,12],[13,-24],[-39,18],[44,22]])rtpLp(p,x,z,4)},
 minnan(p){const B=BRICK;/* 閩南古厝群：三排雙落大厝，燕尾脊一座接一座，做法參考山后民俗村 */
  for(let r=0;r<3;r++)for(let i=0;i<5;i++){const x=-40+i*20,z=-32+r*30;rtcHs(p,0,x,0,z,{n:2,w:7,tl:1.1,rh:1,t:[TERRA,BXCO+4],k:(c,y)=>y<3?BXCO+1:y===3?B:(c+y)%4===0?TERRA+3:B,dk:BXCO+1,dec:1})}p.chest(5,1,-36,5,1);for(let r=0;r<2;r++)for(const x of[-50,-10,10,50])rtpLp(p,x,-17+r*30,4);
  // 前埕的旗杆石和水井
  for(const x of[-30,30]){p.box(x-1,1,44,x+1,2,46,BXCO+2);p.box(x,3,45,x,10,45,BXWD+9);p.box(x-1,8,45,x+1,8,45,BXCO+4)}p.disc(0,1,46,2,BXCO+1,1);p(0,0,46,WATER)},
 juguang(p){const R=BXCO+4,Yl=[BXCO+6,GOLDL],W=BXCO+1,q=rtpR(p,0),r=rtpR(p,1);/* 莒光樓：1953 年落成的三層仿古城樓，十字平面、十字脊屋頂，平面約 17×17（OSM），高度照照片估 */
  p.box(-17,1,-17,17,3,17,BXCO+2);p.box(-18,3,-18,18,3,18,W);rtbW(p,-18,4,-18,18,4,18,()=>BXWA+1);for(let i=0;i<3;i++)for(const f of[0,1,2,3]){const g=rtpR(p,f);g.box(-4,1,21-i,4,1+i,21-i,W);g.box(-4,1+i+1,21-i,4,6,21-i,AIR)}for(const f of[0,1,2,3])rtpR(p,f).box(-4,4,18,4,5,18,AIR);
  // 一樓：石砌的厚牆，四面有拱門
  rtbW(p,-8,4,-8,8,10,8,(c,y)=>{const a=Math.abs(c);return a<=2&&(y<8||a<2&&y===8)?AIR:a===3&&y<9?R:y===10?R:(y%3===0||rtpM(c+y*2,5)===0)?BXCO+2:W});p.box(-7,4,-7,7,10,7,AIR);p.box(-7,3,-7,7,3,7,CALCITE);
  const skirt=(y,a,b)=>rtpH(p,0,y,0,b,b,(x,z)=>{const m=Math.max(Math.abs(x),Math.abs(z)),k=Math.min(Math.abs(x),Math.abs(z));return m<a?null:(b-m)*.6+(k>b-3?1.4*(k-b+3)/3:0)},(x,z)=>(Math.abs(x)>Math.abs(z)?z:x)&1?Yl[0]:Yl[1]);
  // 二、三樓：紅柱和格窗，外面一圈迴廊
  p.box(-9,11,-9,9,11,9,R);skirt(11,9,13);for(const[y,a]of[[12,7],[17,6]]){rtbW(p,-a,y,-a,a,y+4,a,(c,Y)=>{const e=Math.abs(c);return e<=1&&Y<y+3?AIR:e%3===2||e===a?R:Y===y+4?BXCO+9:Y===y?W:SHOJI});p.box(-a+1,y,-a+1,a-1,y+4,a-1,AIR);p.box(-a,y-1,-a,a,y-1,a,BXWD+9);rtbW(p,-a-2,y,-a-2,a+2,y,a+2,()=>BXWA+3);if(y===17){p.box(-9,16,-9,9,16,9,R);skirt(16,9,11)}}
  // 十字脊屋頂
  p.box(-7,22,-7,7,22,7,R);for(const g of[q,r])rtpRf(g,0,22,0,11,7,6,{k:Yl,r:Yl[0],g:.45,l:1.6,t:.7,gb:R});skirt(22,8,10);p.box(0,29,0,0,31,0,GOLDL);for(let y=4;y<=17;y++)p(-5,y,-5,GLIFT);p.box(4,4,-5,5,4,-3,DTAB);p(0,10,0,GLOW);p(0,15,0,GLOW);p(0,20,0,GLOW);p.chest(4,17,-4,5,2);p.chest(5,4,5,4,1);
  rtpTx('kinmen1','莒光樓',.5,14.2,8.06,0,5,1.4,{m:'juguang',big:1,bg:'#28406a',fg:'#f0c860'});for(const s of[-1,1])for(const z of[34,50,66])rtpLp(p,s*8,z,5);p.box(-20,1,24,-14,1,25,LEAVES);p.box(14,1,24,20,1,25,LEAVES)},
 qinbi(p){/* 芹壁：山坡上的花崗石老屋，一層一層疊上去，前面是海灣和龜島 */
  let i=0;for(let k=0;k<5;k++){const z=-26+k*18,Y=rtcTr(z);for(const x of[-64,-48,-32,-15,15,32,48,64]){i++;if(hash(x,k,5)<.14&&!(x===15&&k<2))continue;const w=5+(hash(x,k,8)*2|0);if(k===0&&x===15){// 天后宮：紅色的封火山牆像火焰
      const q=rtpR(p,2,24,Y,z);q.box(-12,0,-5,12,0,5,BXCO+1);rtbW(q,-6,1,-5,6,8,5,(c,y,s)=>s===2&&Math.abs(c)<2&&y<5?AIR:s===2&&Math.abs(c)===2&&y<6?BXCO:BXCO+4);q.box(-5,1,-4,5,8,4,AIR);for(let x2=-6;x2<=6;x2++){const h=9+Math.round(2.5*Math.abs(Math.sin((x2+6)/12*Math.PI*2))+(Math.abs(x2)<2?2:0));for(let y=9;y<=h;y++)q(x2,y,5,y===h?BXCO+3:BXCO+4)}rtpH(q,0,8,0,6,5,(x2,z2)=>(5-Math.abs(z2))*.6,(x2)=>x2&1?STONE:BXCO+2);q.box(-2,1,-3,2,2,-3,BXCO+4);q(0,3,-3,GOLDL);q(-1,3,-3,CANDLE+1);q(1,3,-3,CANDLE+1);q(0,7,0,TWLAN);continue}
      if(k===0&&x===32)continue;rtcQb(p,2,x,Y,z,w,4+(i&1),i);if(x===15&&k===1)p.chest(x+3,Y+1,z-2,4,1)}}
  // 每一階的擋土牆和欄杆；中間是石階
  for(let k=1;k<=5;k++){const z=-36+k*18,Y=k*5;for(let x=-74;x<=74;x++)if(Math.abs(x)>3&&rtpM(x+76,24)>2)p(x,Y+1,z,BXWA+1)}
  for(const x of[-40,40])p.box(x-3,1,-46,x+3,1,-46,SLAB_P);for(let x=-60;x<=60;x+=24)rtpLp(p,x,-47,4);rtpTx('kinmen1','芹壁',.5,2.2,-49.06,2,3,1.3,{m:'qinbi',big:1,bg:'#8a7a60',fg:'#fff4d8'});p.box(-2,1,-49,2,3,-48,BXCO+2)},
 tunnel(p){/* 北海坑道：高 18、寬 10，井字形水道總長 640，步道沿著水邊。花崗岩山是做來蓋住坑道的 */
  const A=80,C=30,In=(x,z)=>Math.abs(Math.abs(x)-C)<=5&&Math.abs(z)<=A||Math.abs(Math.abs(z)-C)<=5&&Math.abs(x)<=A;for(let x=-A;x<=A;x++)for(let z=-A;z<=A;z++){if(!In(x,z))continue;const dx=Math.abs(z)<=A&&Math.abs(Math.abs(x)-C)<=5?Math.abs(Math.abs(x)-C):9,dz=Math.abs(x)<=A&&Math.abs(Math.abs(z)-C)<=5?Math.abs(Math.abs(z)-C):9,d=Math.min(dx,dz),top=13-Math.round(d*d*.16)+Math.round(hash(x>>1,2,z>>1)*1.6-.8);
    // 步道：每條水道外側 2 格，交叉口留給水
    const wa=dx<=5&&Math.abs(x)>=C+4&&dz>5||dz<=5&&Math.abs(z)>=C+4&&dx>5||Math.abs(x)>=C+4&&Math.abs(z)>=C+4&&dx<=5&&dz<=5;const br=(Math.abs(x)>=C+4&&dx<=5&&dz<=5||Math.abs(z)>=C+4&&dx<=5&&dz<=5);
    if(wa||br){p(x,0,z,BXCO+1);p(x,-1,z,BXCO+2)}else{for(let y=-5;y<=-1;y++)p(x,y,z,WATER);p(x,-6,z,hash(x,4,z)<.03?SEALAN:STONE);p(x,0,z,AIR)}for(let y=1;y<=top;y++)p(x,y,z,AIR);if(d>=4)for(let y=1;y<=top+1;y++){/* 岩壁鑿痕 */if(d===5&&hash(x>>1,y>>1,z>>1)<.16&&!wa&&!br)p(x,y,z,rtcGr(x,y,z))}}
  for(let x=-A;x<=A;x++)for(let z=-A;z<=A;z++){if(In(x,z)||!(In(x+1,z)||In(x-1,z)||In(x,z+1)||In(x,z-1)))continue;for(let y=-6;y<=14;y++)p(x,y,z,rtcGr(x,y,z))}
  for(let a=-72;a<=72;a+=18)for(const s of[-1,1]){if(Math.abs(Math.abs(a)-C)<8)continue;p(s*(C+5),4,a,LANTERN);p(a,4,s*(C+5),LANTERN)}for(let a=-78;a<=78;a++)for(const s of[-1,1]){if(Math.abs(Math.abs(a)-C)>5){if(a%2===0){p(s*(C+3),1,a,BXWA+1);p(a,1,s*(C+3),BXWA+1)}}}
  // 小艇
  for(const[x,z]of[[-C,50],[C-1,-52]]){for(let i=-5;i<=5;i++){const r=i>3?1:2;p.box(x-r,-1,z+i,x+r,-1,z+i,BXCO+2);p(x-r,0,z+i,BXCO+3);p(x+r,0,z+i,BXCO+3)}p.box(x-1,0,z-2,x+1,0,z-2,BXWD+1)}
  // 入口：從南邊走進去
  for(let z=35;z<=130;z++){for(let x=-2;x<=2;x++){p(x,0,z,BXCO+1);for(let y=1;y<=5;y++)p(x,y,z,Math.abs(x)===2&&y===5?STONE:AIR)}if(z>40&&z%10===0)p(0,6,z,GLOW)}for(let x=-9;x<=9;x++)for(let y=1;y<=9;y++)if(Math.abs(x)>2||y>5)p.box(x,y,108,x,y,109,y>7&&Math.abs(x)>6?AIR:(x+y)%5===0?BXCO+2:BXCO+1);rtpTx('kinmen1','北海坑道',.5,7.8,110.06,0,7,1.8,{m:'tunnel',big:1,bg:'#c8c0b0',fg:'#a02018'});p.chest(34,1,78,4,2);p.chest(-4,1,35,5,1);p.box(-12,0,110,12,0,140,BXCO+1);for(const x of[-10,10])rtpLp(p,x,124,5)},
 dongju(p){const W=BXCO,G=BXCO+1,K=BXCO+3;/* 東莒燈塔：1872 年的花崗石燈塔，連塔頂風標高 19.5、塔身高 10.7，和辦公室之間有 30 公尺的白色防風矮牆 */
  p.disc(0,0,0,8,G);for(let y=1;y<=2;y++)p.disc(0,y,0,5,(a,c)=>Math.hypot(a,c)>1.5?G:AIR);for(let y=1;y<=11;y++)p.disc(0,y,0,y<3?5:3.7-y*.05,(a,c)=>Math.hypot(a,c)>1.7?((y===5||y===9)&&a===0&&c>0?GLASS:y%4===0?CALCITE:W):AIR);for(let z=1;z<=5;z++){p.box(-1,1,z,1,3,z,AIR)}p.box(-1,0,4,1,0,8,G);
  p.disc(0,12,0,4.6,G);p.disc(0,13,0,4.6,(a,c)=>Math.hypot(a,c)>3.8?BXPN+1:AIR);for(let y=13;y<=15;y++)p.disc(0,y,0,2.4,(a,c)=>Math.hypot(a,c)>1.6?(c>0&&Math.abs(a)<1&&y<15?AIR:GLASS):AIR);p(0,14,0,SEALAN);p.disc(0,16,0,3,K);p.disc(0,17,0,1.8,K);p(0,18,0,K);p(0,19,0,LROD);p.box(-1,12,-1,1,12,1,G);for(let y=1;y<=12;y++)p(1,y,0,GLIFT);p.chest(-1,13,3,5,1);
  // 防風矮牆、霧砲、辦公室
  p.box(6,1,0,35,2,0,W);p.box(6,3,0,35,3,0,BXWA+0);const X=46;p.box(X-11,0,-9,X+11,0,9,G);rtbW(p,X-10,1,-8,X+10,5,4,(c,y,s)=>{const o=c-(s&1?-2:X);return s===2&&Math.abs(o)<1&&y<4?AIR:y>1&&y<4&&(o+24)%4===0&&Math.abs(o)>1?GLASS:W});p.box(X-9,1,-7,X+9,5,3,AIR);for(let x=-10;x<=10;x+=5)p.box(X+x,1,8,X+x,5,8,W);for(let z=5;z<=9;z++)p.box(X-11,6,z,X+11,6,z,G);rtpRf(p,X,6,-2,12,8,4,{k:[BXCO+2,STONE],r:G,g:1,l:0,t:0});p(X-4,5,-2,LAMP_ON);p(X+5,5,-2,LAMP_ON);p(X-8,1,-6,BED);p.box(X+6,1,-6,X+8,1,-6,DTAB);
  for(const z of[14,18]){p.box(-14,1,z-1,-12,1,z+1,BXCO+2);p.box(-17,2,z,-11,2,z,BXCO+3)}for(let x=-26;x<=60;x++)for(const z of[-24,26])if(!(z===26&&Math.abs(x)<3)){p.box(x,1,z,x,2,z,G)}for(let z=-24;z<=26;z++)for(const x of[-26,60])p.box(x,1,z,x,2,z,G);p.box(-2,0,8,2,0,34,SBRICK)},
 mazu(p){const S=[BXCO,CALCITE,BXCO+1];/* 媽祖巨神像：連基座高 28.8，花崗石一塊一塊疊起來，面向大海 */
  p.disc(0,0,0,24,(a,c)=>(Math.hypot(a,c)|0)%6===0?BXCO+2:BXCO+1);p.disc(0,1,0,9,BXCO+2);p.disc(0,2,0,8,BXCO+1);const k=(x,y,z)=>S[hash(x>>1,y>>1,z>>1)*3|0];
  const el=(x,z,a,b)=>x*x/(a*a)+z*z/(b*b)<=1,f=(x,y,z)=>{const A=Math.abs(x);
    // 長裙往下散開，披風從肩膀垂到腳邊
    if(y<20){const t=y/19,a=5.6-2.4*Math.pow(t,.7)+(y>14?(y-14)*.16:0),b=4.6-1.9*Math.pow(t,.7),fold=y<10&&(x+20)%2===0?.35:0;if(el(x,z,a-fold,b-fold))return y<10&&A<2&&z>0?BXCO+1:k(x,y,z);
      // 兩隻大袖子在胸前合攏，手上捧著笏板
      if(y>8&&y<19){const c=y>15?3.4:3.4-(15-y)*.1,zz=y>15?.2:.2+(15-y)*.45;if(Math.hypot(A-c,z-zz)<(y>15?1.6:2.1)&&!(y<11&&z<1))return k(x,y,z)}if(y>=12&&y<15&&A<3&&z>2&&z<4.6)return k(x,y,z);if(A<1&&z>3&&z<5.4&&y>=12&&y<18)return BXCO+2;return 0}
    if(y===20)return el(x,z,2.4,2)?k(x,y,z):0;
    if(y<25)return el(x,z+.2,2.7-(y===21?.5:0),2.6-(y===21?.4:0))?(z>1.7&&y===23&&A===1?BXCO+2:A>1&&z<0?BXCO+1:BXCO):0;
    // 冕冠：帽圈、方形的冕板
    if(y===25)return el(x,z,2.7,2.7)?BXCO+1:0;if(y===26)return A<=2&&z>=-3&&z<=4?BXCO+1:0;return 0};rtbSh(p,0,3,0,8,26,7,f);for(const x of[-2,-1,1,2])p(x,28,4,CHAIN);
  for(const s of[-1,1])for(const z of[12,18])rtpLp(p,s*9,z,4);p.box(-1,1,11,1,1,12,BXCO+2);p(0,2,11,BRZ1);p.chest(5,1,12,5,1);for(let i=0;i<4;i++)for(const x of[-14,14])p.box(x-1,1,-8+i*6,x+1,1,-8+i*6,SLAB_P)}};
const rtcT2=thmAdd({k:'kinmen1',real:1,H:160,n:'真實比例・金門與馬祖',sn:'戰地船票',d:'水頭得月樓、莒光樓、閩南古厝、芹壁石頭屋、北海坑道、東莒燈塔和媽祖巨神像。兩地相隔很遠，這裡放在一起',in:'到金門了，前面就是莒光樓，馬祖在北邊的海上',R:800,G:RTG,sp:[200,372,0,.05],fr:[206,373],fb:BXCO+4,pad:5,col:rtcCol2,trees:rtcTrees2,
 marks:[{k:'juguang',n:'莒光樓',h:'金門的三層仿古城樓，屋頂是十字脊',u:RTCJ[0],w:RTCJ[1],r:30,br:72,a:[0,26]},{k:'shuitou',n:'水頭聚落與得月樓',h:'金門西邊的老村子，得月樓高 11.26 公尺，是防海盜的槍樓',u:RTCK[0],w:RTCK[1],r:56,br:82,a:[13,14]},{k:'minnan',n:'閩南古厝群',h:'水頭西南邊，三排燕尾脊的紅磚大厝',u:RTCO[0],w:RTCO[1],r:48,br:66,a:[0,42]},
  {k:'tunnel',n:'北海坑道',h:'馬祖南竿，高 18、寬 10 公尺的水道，水底的藍光是藍眼淚的示意',u:RTCN[0],w:RTCN[1],r:40,br:142,a:[0,126]},{k:'mazu',n:'媽祖巨神像',h:'南竿西邊的岬角，高 28.8 公尺，面向大海',u:RTCM[0],w:RTCM[1],r:26,br:34,g:RTG+8,a:[0,20]},{k:'qinbi',n:'芹壁石頭屋',h:'馬祖北竿面海的山坡，花崗石老屋一層層往上，海灣裡是龜島',u:RTCQ[0],w:RTCQ[1],r:60,br:86,a:[0,-44]},{k:'dongju',n:'東莒燈塔',h:'東邊海上的小島山頂，花崗石燈塔高 19.5 公尺',u:RTCX[0],w:RTCX[1],r:40,br:66,g:RTG+66,a:[0,14]}],
 zone(u,w){return w>60?(Math.abs(u-RTCK[0])<78&&Math.abs(w-RTCK[1])<62?'水頭':u>420?'金廈海域':'金門'):u>450&&w>-170?'東莒':u<-10?'北竿':w<-120?'南竿':'馬祖海域'},loot:rtpLoot,onStamp(n,N){if(n===N)achieve('rtckm')},
 spawn(){rtpSpawn(rtcT2,'rtcman',5,(u,w)=>w>60||Math.abs(u-RTCQ[0])<90);rtpSpawn(rtcT2,'rtcdeer',4,(u,w)=>w<60&&Math.abs(u-RTCQ[0])>=90)},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},P=(c,L)=>{g.fillStyle=c;g.beginPath();g.moveTo(...L[0]);for(const q of L)g.lineTo(...q);g.fill()};R('#b8dcf0',0,0,120,72);R('#4a90b0',0,40,120,14);P('#6a8a58',[[70,52],[92,16],[120,10],[120,72],[70,72]]);for(const[x,y]of[[78,50],[94,50],[86,38],[102,38],[110,50],[96,27]]){R('#c8b898',x,y,11,10);P('#8a4a38',[[x-1,y],[x+5,y-5],[x+12,y]]);R('#3a3028',x+4,y+4,2,3)}R('#d8c8a0',0,54,70,18);R('#a84030',8,42,40,18);P('#c85838',[[4,43],[10,32],[46,32],[52,43]]);g.strokeStyle='#a02818';g.lineWidth=2;g.beginPath();g.moveTo(3,25);g.quadraticCurveTo(12,33,28,32);g.quadraticCurveTo(44,33,53,25);g.stroke();R('#4a2818',24,48,8,12);R('#d8d0c0',56,28,8,32);for(let i=0;i<4;i++)R('#4a4a4a',59,32+i*7,2,3)}});
for(const m of rtcT2.marks){m.build=RTCP2[m.k];m.nf=1}
ACHV.push(['rtckm','戰地風光全紀錄','在真實比例的金門與馬祖到過每一個地標']);
/* 梅花鹿：大坵島上的那種 */
Object.assign(MOBDEF,{rtcdeer:{name:'梅花鹿',hp:14,w:.8,h:1.4,speed:1.8,body:0xb07840,drops:[],sound:[780,620],use(mb){swing();mobSound(mb,1);mb.v.y=4;toast('梅花鹿豎起耳朵看著你。看看就好，不要餵');return true},mk:({P2,m,mat,mats,pivot,legs,root})=>{const f=mat(0xf4ecd8),k=mat(0x2a2018),b=mat(0x7a5a38);mats.push(f,k,b);for(const s of[-1,1])for(const z of[.34,-.34]){const p=pivot(s*.16,.68,z);boxM(.11,.68,.12,m,0,-.34,0,p);legs.push(p)}boxM(.42,.42,1,m,0,.86,0,root);for(const s of[-1,1])for(const[y,z]of[[.95,.3],[.9,0],[.98,-.28],[.8,.15],[.82,-.16]])boxM(.02,.06,.06,f,s*.215,y,z,root);boxM(.12,.16,.06,f,0,.9,-.52,root);const h=pivot(0,1.02,.46);P2.head=h;boxM(.2,.5,.2,m,0,.16,.04,h);boxM(.24,.24,.36,m,0,.46,.14,h);boxM(.12,.08,.04,k,0,.42,.33,h);for(const s of[-1,1]){boxM(.03,.06,.05,k,s*.125,.5,.18,h);boxM(.12,.08,.04,m,s*.18,.58,.02,h);boxM(.04,.34,.04,b,s*.09,.74,.02,h);boxM(.04,.04,.18,b,s*.09,.78,.1,h)}}}});
Object.assign(BCW,{rtcdeer:'真實比例・馬祖的山坡'});TAPFRIEND.add('rtcdeer');

/* ---------- 字牌、煙火：字牌的做法和台北一樣 ---------- */
let rtcFX=null,rtcFt=0;const rtcTs=()=>[rtcT,rtcT2];
function rtcOff(){if(!rtcFX)return;scene.remove(rtcFX.g);rtcFX.g.traverse(o=>{if(o.geometry)o.geometry.dispose()});rtcFX.mt.dispose();rtcFX.sm.dispose();rtcFX=null}
function rtcFx(dt){const T=thmAt(),on=T&&rtcTs().includes(T)?T:null;if(rtcFX&&rtcFX.T!==on)rtcOff();if(!on)return;if(!rtcFX){rtbOn(on);rtcFX=rtbFX;rtbFX=null;rtcFX.A=rtpAt.M}const X=rtcFX,u=P.p.x-THX,w=P.p.z-on.Z,d=typeof daylight==='number'?daylight:1;X.sm.color.setScalar(.72+.28*d);if(Math.hypot(u-X.pu,w-X.pw)>20){X.pu=u;X.pw=w;rtbNear(X,u,w)}
  // 花火節：天黑以後，西瀛虹橋外的平台船自己放煙火
  if(on===rtcT&&d<.3&&Math.hypot(u-RTCR[0],w-RTCR[1]-20)<230&&(rtcFt-=Math.min(dt||0,.1))<0){rtcFt=1.1+Math.random()*1.6;fwkFly(Math.floor(THX+RTCR[0]-12+Math.random()*25),RTG+2,on.Z+RTCR[1]+77,Math.random()*8|0,Math.random()*9|0,30+Math.random()*16)}}
{const s=sky;sky=function(dt,a,b){s(dt,a,b);rtcFx(dt)};const c=clearKraken;clearKraken=function(){c();rtcOff()};const f=fvTick;fvTick=function(){const T0=fvT;f();if(fvT&&T0!==fvT&&rtcTs().includes(fvT)){const T=fvT;for(const m of T.all)if(m.fv)fvJ.push([0,()=>fvMark(T,m)])}}}
/* ---------- 當地人 ---------- */
const RTCSAY=['雙心石滬是抓魚用的，漲潮魚游進來，退潮就出不去了。','桶盤的石柱是火山熔岩冷掉以後裂開的，每一根大約 20 公尺高。','冬天東北季風很強，所以這裡的樹都長得矮矮的。','咾咕石就是海邊撿來的珊瑚礁石，曬過雨淋過才能蓋房子。','金門水頭的得月樓，是用來防海盜的槍樓。','北海坑道是一鎚一鎚鑿出來的，裡面可以停小艇。'];
function rtcTalk(mb){swing();mobSound(mb,1);const d=ST.days||0;if(ST.rtcd!==d){ST.rtcd=d;dirtySave=true;thmGive([PINEC,TEAEG,SUNCK][Math.random()*3|0],1);toast('「坐船來的喔？這個請你吃！」',true);return true}toast(RTCSAY[Math.random()*RTCSAY.length|0]);return true}
Object.assign(MOBDEF,{rtcman:{...MOBDEF.rtpman,name:'離島鄉親',use:rtcTalk}});Object.assign(BCW,{rtcman:'真實比例・澎湖和金門馬祖'});TAPFRIEND.add('rtcman');
