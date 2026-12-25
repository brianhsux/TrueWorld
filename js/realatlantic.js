'use strict';
/* 真實比例：葡萄牙與愛爾蘭。1 格 = 1 公尺，地面 G=12，水面比岸邊低 4 公尺。東是 +u，北是 -w。
   地標本身 1:1，彼此的距離縮短。尺寸和來源寫在 NOTES.md，標「估」的是沒有查到數字、照照片比例做的 */
const RATG=12,RATWN=BXCO+3;let ratFv=0;
const ratM=(a,n)=>((a%n)+n)%n,ratC=(v,a=0,b=1)=>v<a?a:v>b?b:v,ratS=x=>{x=ratC(x);return x*x*(3-2*x)};
const ratRf=(p,u,y,w,k)=>{p(u,y,w,k);p(u,y-1,w,k,8)};
function ratShell(p,U,Y,W,r,h,k,ri=0){const f=d=>d>=r?0:h*Math.sqrt(1-d*d/(r*r));for(let a=-Math.ceil(r);a<=r;a++)for(let c=-Math.ceil(r);c<=r;c++){const d=Math.hypot(a,c);if(d>r||d<ri)continue;const y1=Math.round(f(d)),y0=Math.min(y1,Math.round(f(d+1.15)));for(let y=y0;y<=y1;y++)p(U+a,Y+y,W+c,typeof k==='function'?k(a,c,y):k)}}
/* 直線：從 a 拉到 b */
const ratLn=(p,a,b,k)=>{const n=Math.ceil(Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]),Math.abs(a[2]-b[2])));for(let i=0;i<=n;i++){const t=n?i/n:0;p(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,k)}};
/* 四面牆：f(t,y,面,外緣) 給方塊，null 不放；面 0 南 1 北 2 東 3 西 */
const ratW4=(p,a,c,b,d,y0,y1,f)=>{for(let y=y0;y<=y1;y++){for(let u=a;u<=b;u++){const e=u===a||u===b;let k=f(u-a,y,0,e,b-a);if(k!=null)p(u,y,d,k);k=f(u-a,y,1,e,b-a);if(k!=null)p(u,y,c,k)}for(let w=c+1;w<d;w++){let k=f(w-c,y,2,false,d-c);if(k!=null)p(b,y,w,k);k=f(w-c,y,3,false,d-c);if(k!=null)p(a,y,w,k)}}};
/* 小圓塔加瓜形圓頂 */
function ratTur(p,U,W,r,y0,y1,k,dk,dh=3){for(let y=y0;y<=y1;y++)p.disc(U,y,W,r,(a,c)=>y===y1-2&&(Math.abs(a)<.5||Math.abs(c)<.5)?RATWN:k,r-1);p.disc(U,y1,W,r,k);for(let i=1;i<=dh;i++)p.disc(U,y1+i,W,r*Math.sqrt(1-(i/(dh+.6))**2),dk);p(U,y1+dh+1,W,BXWA+3)}
/* ===== 葡萄牙：北邊是波多（斗羅河），南邊是里斯本（太加斯河），西邊是辛特拉山 ===== */
function ratHt(u,w){let h=0;const d=Math.abs(w+330)-80;
  if(w<-10&&d>34)h=56*Math.min(1,(d-34)/78)*(w>-110?1-ratS((w+110)/100):1);
  if(w>-10&&u>50){const a=32*ratC((222-u)/60)*ratS((u-60)/60)*ratS((w-40)/90)*ratS((330-w)/90),b=26*ratS((u-275)/45)*ratS((405-w)/210)*ratS((w-20)/80);h=Math.max(h,a,b)}
  if(u<-200&&w>-90){const r=Math.hypot(u+430,w-60)+Math.sin(u/23)*5+Math.sin(w/19+u/40)*6;h=Math.max(h,48*ratS((205-r)/125)+(r>70&&r<200?Math.sin(u/11)*Math.cos(w/13)*2:0))}
  return h}
/* 空出來的範圍：[u0,w0,u1,w1,種類,高度]；0 石板 1 草地 2 岩石坡 3 波浪石子路 */
const RATX=[[-15,-560,15,-440,2],[-15,-220,15,-90,2],[-152,-604,-88,-530,0,56],[-236,-624,-166,-552,0,56],[215,158,274,202,3,0],[122,142,214,220,0,32],[276,212,329,256,0,24],[-206,252,116,352,0,0],[-206,353,116,446,1,0]];
const ratX=(u,w)=>{for(const r of RATX)if(u>=r[0]&&u<=r[2]&&w>=r[1]&&w<=r[3])return r;return null};
const ratCity=(u,w)=>w<-450?1:w>-228&&w<-96?2:u>116&&w>-12&&w<440?3:0;
const RATPP=[BXCO+6,BXCO+4,TTIL,BXCO+5,BXCO,TTIL,BXCO+9,TERRA+2,BXCO+6,BXCO+1],RATPL=[BXCO+6,BXCO+11,BXCO,TTIL,BXCO+8,BXCO,TERRA+1,BXCO+6,BXCO+4],RATPG=[BXCO,BXCO,BXCO+1,TERRA+1],RATPD=[BRICK,BXCO+12,BRICK,TERRA+3,BXCO,BRICK,BXCO+6,TERRA+2,BXCO+8],RATDR=[BXCO+7,BXCO+4,BXCO+12,BXCO+9,BXCO+3];
/* 一柱街屋：d 離正面幾格、D 總深度、n 第幾戶、q 戶內位置 0..5、bf/bb 前後街道高度 */
function ratHouse(set,d,D,n,q,bf,bb,sd,z){if(ratFv)return;const P=z===4?RATPD:z===3?RATPL:z===2?RATPG:RATPP,c=P[hash(n,sd,3)*P.length|0],hi=Math.max(bf,bb),lo=Math.min(bf,bb),fl=z===2?1:2+(hash(n,sd,5)*2.7|0),top=hi+4+fl*3,f=d===0||d===D-1,b=d?bb:bf,r=hash(n,sd,11),dr=RATDR[r*5|0];
  for(let y=lo+1;y<=top;y++){let k=c;if(f){const e=y-b;if(e>0&&e<4)k=q===0?BXCO+1:q===1?(e<3?dr:LITW):q===2||q===5?(e===3?BXCO+1:c):e===1?BXCO+1:e===2||e===3?(r<.45?LITW:RATWN):c;else if(e>=4){const g=(e-4)%3;k=y===top?BXCO:q===0?BXCO:(q===2||q===4)?(g===0?BXCO:hash(n*7+q,e,sd)<.14?LITW:RATWN):c}else k=e%4===0?SBRICK:COBBLE}set(y,k)}
  const m=Math.min(d,D-1-d)>>1;for(let y=0;y<=m;y++)set(top+1+y,z===4?KWARA:TERRA);if(d===4&&q===4&&r<.6){set(top+m+2,BXCO);set(top+m+3,TERRA)}}
const ratTm=(u,w)=>u>=330&&u<=341&&w>=70&&w<=440;
function ratRd(set,h,k,sl){const g=Math.floor(h+.25);for(let y=RATG-2;y<RATG+g;y++)set(y,STONE);set(RATG+g,k);if(sl&&h+.25-g>=.5)set(RATG+g+1,sl);return RATG+g}
function ratCol(u,w,set){const G=RATG,d=Math.abs(w+330)-80;set(0,BEDROCK);
  if(d<0||w>460){const e=d<0?-d:w-460,b=e<6?4:3;for(let y=1;y<b;y++)set(y,STONE);set(b,hash(u,5,w)<.3?COBBLE:SAND);for(let y=b+1;y<=G-4;y++)set(y,WATER);return}
  for(let y=1;y<G;y++)set(y,y>G-3?DIRT:STONE);
  if(d<2||w>458){for(let y=2;y<=G;y++)set(y,SBRICK);if(d<1||w>459){if(ratM(u,16)===0&&Math.abs(u)>12){set(G+1,BXCO+1);set(G+2,BXPN+1);set(G+3,LANTERN)}}return}
  const X=ratX(u,w);
  if(X){const t=X[4],h=t===2?Math.round(ratHt(u,w)):X[5];const ed=h>20&&t===0&&(u===X[0]||u===X[2]||w===X[1]||w===X[3]),q=ratM(u+w,7);for(let y=G;y<G+h;y++)set(y,ed?(y%9===0||q===0?BXCO:(q===3||q===4)&&y%9>2&&y%9<7?BXCO+1:TERRA+1):STONE);if(ed&&Math.abs(ratHt(u,w)-h)>1.2)set(G+h+1,BXWA+3);
    if(t===2)set(G+h,h>=56?(Math.abs(u)<5?SBRICK:BXCO+1):h===0?SBRICK:hash(u,h,w)<.35?STONE:hash(w,h,u)<.3?MOSSY:GRASS);
    else if(t===1){const pa=Math.abs(u+45)<4||ratM(w-353,31)<3||ratM(u+206,64)<3;set(G,pa?BXCO:GRASS);if(!pa&&(ratM(w-353,31)===3||ratM(w-353,31)===30))set(G+1,LEAVES);else if(!pa&&hash(u,9,w)<.02)set(G+1,WFL+(hash(u>>4,2,w>>4)*6|0))}
    else if(t===3)set(G+h,ratM(w+Math.round(Math.sin(u/3.2)*2.2),6)<3?BXCO:BXCO+2);else set(G+h,((u>>1)+(w>>1))&1?BXCO:BXCO+1);return}
  if(d<(w<-330?41:32)){set(G,d<14?(((u>>1)+w)&1?SBRICK:BXCO+1):d<16?ROAD:((u+w)&1?COBBLE:SBRICK));return}
  if(ratTm(u,w)){const s=u<332||u>339;ratRd(set,ratHt(336,w),s?BXCO:COBBLE,s?BXSL+9:BXSL);return}
  const z=ratCity(u,w);
  if(z){
    if(z===3&&w>=70&&w<=440&&(u>=313&&u<330||u>341&&u<=358)){const dd=u<330?329-u:u-342;if(dd>11){ratRd(set,ratHt(336,w),COBBLE,BXSL);return}const t=ratM(w,65);if(t<5){ratRd(set,ratHt(336,w),SBRICK,BXSL);return}const n=(t-5)/6|0,q=(t-5)%6,b=Math.floor(ratHt(336,w-q+3)+.25);for(let y=G;y<=G+b;y++)set(y,STONE);ratHouse(set,dd,12,Math.floor(w/65)*10+n,q,G+b,G+b,u<330?5:9,3);return}
    const i=Math.floor((u-342)/59),x=u-342-59*i,j=Math.floor(w/18),v=w-18*j;
    if(x<5){const h=Math.round(ratHt(342+59*i+2,w));for(let y=G;y<G+h;y++)set(y,STONE);set(G+h,(u+w)&1?SBRICK:COBBLE);return}
    if(v<5){const h=Math.round(ratHt(u,18*j+2));for(let y=G;y<G+h;y++)set(y,STONE);set(G+h,v===0||v===4?BXCO+1:COBBLE);return}
    const n=(x-5)/6|0,q=(x-5)%6,c=342+59*i+8+n*6,a=Math.round(ratHt(c,18*j+2)),b=ratCity(u,18*j+20)===z?Math.round(ratHt(c,18*j+20)):w<-400?0:a,lo=Math.min(a,b);for(let y=G;y<=G+lo;y++)set(y,STONE);ratHouse(set,v-5,13,n+i*9,q,G+a,G+b,j,z);return}
  const h=Math.round(ratHt(u,w)),T=G+h;for(let y=G;y<T;y++)set(y,y<T-2?STONE:DIRT);
  if(h>3&&hash(u>>2,h>>2,w>>2)<.12){set(T,hash(u,1,w)<.5?MOSSY:STONE);return}
  if(h===0&&w>100&&(Math.abs(w-449)<3||Math.abs(u+225)<3&&w>250||Math.abs(w-230)<3&&u>-300)){set(T,BXCO+1);return}
  if(h>0&&Math.abs(Math.hypot(u+430,w-60)-124-Math.sin(u/20)*8)<2||w<64&&w>56&&u>-370&&u<-200){set(T,COBBLE);return}
  set(T,GRASS);const r=hash(u,9,w);if(r<.05)set(T+1,r<.03?TALLGRASS:r<.04?FERN:WFL+(r*1e4%6|0))}
/* 河岸和庭園的樹，辛特拉山上比較密 */
function ratTrees(u,w,put){const r=hash(u,7,w);if(r>.012)return;const d=Math.abs(w+330)-80;if(d<8||w>452||ratTm(u,w)||ratCity(u,w)||thmNear(ratP,u,w,7))return;const X=ratX(u,w);if(X&&(X[4]!==1||r>.006))return;if(d<34)return;const h=Math.round(ratHt(u,w)),T=RATG+h;if(h<2&&r>.004)return;
  if(h>2&&hash(u,4,w)<.45){const H=11+(r*1e5%6|0);for(let y=1;y<=H;y++)put(u,T+y,w,LOG,1);for(let y=3;y<=H+2;y++){const q=y>H?0:Math.max(1,Math.min(3,((H-y)*.35+.6)|0));for(let a=-q;a<=q;a++)for(let c=-q;c<=q;c++)if((a||c||y>H)&&a*a+c*c<=q*q+.4)put(u+a,T+y,w+c,PINE)}return}
  const H=5+(r*1e5%3|0);for(let y=1;y<=H;y++)put(u,T+y,w,LOG,1);for(let x=-3;x<=3;x++)for(let y=-2;y<=3;y++)for(let z=-3;z<=3;z++)if((x*x+z*z)/9+y*y/7<1+hash(u+x,y,w+z)*.25-.12)put(u+x,T+H+1+y,w+z,LEAVES)}
const RATP={
 belem(p){// 貝倫塔：塔樓高 30 公尺，稜堡伸進河裡。中心是塔樓，稜堡在 +w；寬度為估
  const S=SANDSTONE,L=BXCO,K=(u,y,w)=>hash(u,y,w)<.12?BXCO+1:S,ed=u=>28-Math.max(0,Math.abs(u)-6)*1.15|0,inB=(u,w)=>Math.abs(u)<=13&&w>=4&&w<=ed(u);
  for(let u=-13;u<=13;u++)for(let w=4;w<=28;w++){if(!inB(u,w))continue;const e=!inB(u+1,w)||!inB(u-1,w)||!inB(u,w+1)||!inB(u,w-1),e2=!e&&(!inB(u+2,w)||!inB(u-2,w)||!inB(u,w+2)||!inB(u,w-2)),pt=Math.abs(u)<=3&&w>=13&&w<=19;for(let y=-9;y<=0;y++)p(u,y,w,y<-4&&!e?STONE:K(u,y,w));
    if(e||e2){const t=Math.abs(u)===13?w:u;for(let y=1;y<=8;y++)p(u,y,w,ratM(t,5)===0&&(y===2||y===3)&&w>6?(e?AIR:AIR):y===6&&e?L:K(u,y,w))}else for(let y=1;y<=7;y++)p(u,y,w,AIR);
    if(!pt&&!e)p(u,8,w,!e2&&ratM(u,6)===0&&ratM(w,5)===0?GLOW:S);if(e){p(u,8,w,L);p(u,9,w,L);p(u,10,w,((u+w)%3+3)%3===1?BXCO+4:L);if(((u+w)%3+3)%3!==0)p(u,11,w,BXSL+9)}else if(Math.abs(u)<=4&&w>=12&&w<=20&&(Math.abs(u)===4||w===12||w===20))p(u,9,w,BXWA+3)}
  for(const u of[-9,-4,4,9])for(const w of[10,22])if(inB(u,w)&&w<ed(u)-2)p.box(u,1,w,u,7,w,S);for(const[u,w,m]of[[-11,10,3],[-11,15,3],[11,10,1],[11,15,1],[0,25,5],[-5,25,5],[5,25,5]])p(u,1,w,CANNON,m);
  for(const[u,w]of[[-13,5],[13,5],[-13,19],[13,19],[-6,28],[6,28]])ratTur(p,u,w,1.6,5,12,S,L,3);
  // 塔樓：四層房間、南面的七拱涼廊、頂上退縮的一層
  ratW4(p,-6,-6,6,6,-9,24,(t,y,s,e)=>{const a=Math.abs(t-6);if(y<1)return K(t,y,s);if(y===8||y===13||y===19||y===24)return L;if((y>=9&&y<=11||y>=20&&y<=22)&&(a===3||a===2)&&s!==0)return y===22?L:GLASS;if(y>=15&&y<=17&&(a===0||a===4)&&s)return a===0&&y===17?L:GLASS;return K(t+s*9,y,s)});
  for(let u=-5;u<=5;u++)for(let w=-5;w<=5;w++){for(let y=-8;y<=0;y++)p(u,y,w,y?STONE:((u+w)&1?BXCO:BXCO+1));for(const y of[8,13,19,24])p(u,y,w,(Math.abs(u)===3&&Math.abs(w)===3)?GLOW:S);for(let y=1;y<24;y++)if(y!==8&&y!==13&&y!==19)p(u,y,w,AIR)}
  p.box(-1,1,-6,1,3,-6,AIR);p(0,4,-6,AIR);p.box(-1,1,4,1,3,6,AIR);p.box(-1,9,6,1,11,6,AIR);p.box(-1,14,6,1,16,6,AIR);
  for(let u=-6;u<=6;u++){p(u,13,7,L);p(u,13,8,L);p(u,12,7,BXST+3,3);for(let y=14;y<=17;y++)p(u,y,8,u%2===0?(y===14?L:BXWA+3):y===14?BXWA+3:AIR);p(u,18,8,L);p(u,18,7,BXSL+9)}for(const u of[-6,6])for(let y=14;y<=17;y++)p(u,y,7,y===14?L:AIR);
  for(let t=-7;t<=7;t++)for(const s of[-7,7]){p(t,24,s,BXSL+9);p(s,24,t,BXSL+9);if(Math.abs(t)<7){const e=Math.sign(s)*6,k=(t+9)%3===1?BXCO+4:L;p(t,25,e,L);p(e,25,t,L);p(t,26,e,k);p(e,26,t,k);if(k!==L){p(t,27,e,BXSL+9);p(e,27,t,BXSL+9)}}}
  for(const a of[-7,7])for(const c of[-7,7])ratTur(p,a,c,1.5,21,27,S,L,3);
  ratW4(p,-4,-4,4,4,25,29,(t,y,s)=>y===29?L:t===4&&y<28&&s===0?AIR:t%3===1&&y===27?GLASS:S);p.box(-4,29,-4,4,29,4,S);for(let t=-4;t<=4;t++)for(const s of[-4,4])if(t&1){p(t,30,s,L);p(s,30,t,L)}for(const a of[-4,4])for(const c of[-4,4]){p(a,30,c,L);p(a,31,c,BXWA+3)}
  for(const[y,x]of[[1,-5],[9,-4],[14,-5],[20,-4],[25,-3]]){const b=y===1?9:y===9?14:y===14?20:y===20?25:30,w=y===25?-3:-5;p.box(x,y,w,x,b-1,w,LADDER);if(y===25)p(x,29,w,LADDER)}p(-3,28,3,LANTERN);
  // 內院的聖母像、房間擺設
  p.box(0,9,11,0,10,11,L);p(0,11,11,BXWA+3);p(0,12,11,CANDLE);p.box(-2,1,16,2,1,16,BXWA+3);p.box(2,9,-4,4,9,-4,BXWD+9);p(3,10,-4,CANDLE+1);p.box(-1,14,-4,2,14,-3,CARPET);p.box(4,20,-2,4,20,2,BXWD+10,1);for(let w=-1;w<=1;w++)p(5,16,w,RWOOL);p.chest(4,14,-4,0,1);p.chest(3,20,4,4,2);p.chest(-6,1,22,1,1);
  // 木棧橋
  for(let w=-24;w<=-7;w++)for(let u=-2;u<=2;u++){p(u,0,w,BXWD+9);if(Math.abs(u)===2)p(u,1,w,w%4===0?BXWD+8:BXWD+12);if(w%6===0&&Math.abs(u)===2)p.box(u,-9,w,u,-1,w,BXWD+8)}},
 dluis(p){// 路易一世大橋：上層 385 公尺、拱跨 172、拱高 44.6；上下層的離水高度和寬度為估
  const I=BXCO+2,yi=w=>9+44.6*(1-(w/86)**2)-6.6,yo=w=>16+38*(1-(w/92)**2);
  for(let w=-88;w<=88;w++)for(const s of[-1,1]){const a=yi(w),b=yo(w);if(Math.abs(w)<=86)for(let i=0;i<2;i++)p(s*4,Math.round(a)+i,w,I);p(s*4,Math.round(b),w,I);p(s*4,Math.round(b)-1,w,I);p(s*3,Math.round(b),w,BXSL);
    const q=ratM(w,8),lo=Math.max(1,a+2),t=q/8;if(q===0){for(let y=Math.round(lo);y<b;y++)p(s*4,y,w,I);if(s>0){p.box(-3,Math.round(b)-1,w,3,Math.round(b)-1,w,I);if(a>12)p.box(-3,Math.round(a),w,3,Math.round(a),w,I)}}else{p(s*4,Math.round(lo+(b-lo)*t),w,I);p(s*4,Math.round(b-(b-lo)*t),w,I)}}
  // 下層橋面和吊桿
  for(let w=-86;w<=86;w++){for(let u=-4;u<=4;u++)p(u,4,w,Math.abs(u)>2?BXCO+1:w%7===0&&u===0?ROADL:ROAD);for(const s of[-1,1]){p(s*4,3,w,I);p(s*4,2,w,w&1?I:AIR);if(yi(w)>6||Math.abs(w)<70)p(s*4,5,w,BXPN+1);if(ratM(w+88,22)===0&&yi(w)>8)p.box(s*4,5,w,s*4,Math.round(yi(w)),w,I);if(ratM(w,14)===7)p(s*4,6,w,LANTERN)}}
  for(const s of[-1,1])for(let i=0;i<4;i++)for(let u=-3;u<=3;u++){p.box(u,0,s*(95+i),u,3-i,s*(95+i),SBRICK);p(u,4-i,s*(95+i),BXST+1,s>0?3:2)}
  // 上層橋面、桁架和鐵橋墩
  for(let w=-192;w<=192;w++){for(let u=-4;u<=4;u++)p(u,56,w,Math.abs(u)>2?BXCO+1:Math.abs(u)===1?I:SBRICK);for(const s of[-1,1]){p(s*4,55,w,I);p(s*4,52,w,I);const q=ratM(w,6);p(s*4,52+(q<3?q+.5:6-q),w,I);if(q===0)p.box(s*4,52,w,s*4,55,w,I);p(s*5,56,w,BXSL,8);p(s*5,57,w,BXPN+1);if(ratM(w,24)===0){p(s*5,58,w,BXPN+1);p(s*5,59,w,LANTERN)}}}
  for(const s of[-1,1])for(const c of[62,112,136,160]){const y0=c===62?Math.round(yo(62)):Math.max(0,Math.round(56*(c-80-34)/78));for(let y=y0;y<52;y++)for(const u of[-4,4])for(const e of[-1.5,1.5]){const k=Math.round(e*(1+(52-y)/52));p(u,y,s*c+k,I);if(y%6===0)for(let x=-3;x<=3;x++)p(x,y,s*c+k,I);if(y%6===3)p(u,y,s*c,I)}}
  // 兩岸的花崗岩橋塔：下層從拱門穿過，西側的光柱通到上層
  for(const s of[-1,1]){for(let y=-9;y<=56;y++)for(let u=-9;u<=9;u++)for(let w=87;w<=94;w++){const a=Math.abs(u),e=a===9||w===87||w===94;if(y>=5&&y<=11&&a<=3&&y<=11-Math.max(0,a-1)){p(u,y,s*w,AIR);continue}if(y===4&&a<=3){p(u,y,s*w,ROAD);continue}p(u,y,s*w,e?(y%14===0||y===55?BXCO:a>6&&(y>>1)&1?BXCO+1:hash(u,y,w)<.3?BXCO+1:BXCO+1):STONE)}
    for(let t=-9;t<=9;t++)for(const w of[87,94])if(Math.abs(t)>4)p(t,57,s*w,BXWA+1);for(let w=88;w<94;w++)for(const u of[-9,9])p(u,57,s*w,BXWA+1);
    p.box(-6,5,s*90,-4,6,s*90,AIR);p.box(-6,5,s*90,-6,57,s*90,GLIFT);p(-6,4,s*90,GOLDL);p(-5,7,s*90,LANTERN);for(const u of[-2,2])p(u,10,s*90,GLOW)}
  p.chest(7,57,91,3,1);p.chest(7,57,-91,3,2)},
 justa(p){// 聖胡斯塔升降機：高 45 公尺，25 公尺的空橋在 32 公尺高處通到卡爾莫
  const I=BXCO+2,D=BXCO+1;for(const[a,c]of[[-5,-4],[5,-4],[-5,4],[5,4],[0,-4],[0,4]])for(let y=0;y<=39;y++){p(a,y,c,I);if(Math.abs(a)===5&&y%7<6)p(a-Math.sign(a),y,c,y%7>3?I:BXPN+1)}
  ratW4(p,-5,-4,5,4,1,38,(t,y,s,e,L)=>{if(e||s<2&&t===5)return null;const f=y%7,m=s<2?Math.abs(t%5-2.5):Math.abs(t-4)*.7;if(f===0)return I;if(f===6)return D;if(f===5)return m>1?I:D;if(f===4)return m>1.6?I:BXPN+1;if(y<6&&s<2&&f<4)return null;return f===1?D:(t+y)&1?BXPN+1:null});
  for(let u=-5;u<=5;u++)for(let w=-4;w<=4;w++){p(u,0,w,(u+w)&1?BXCO:BXCO+3);p(u,33,w,w&&u<4&&u>-5&&Math.abs(w)<3&&Math.abs(u)<3&&Math.abs(w)>5?AIR:BXWD+9);p(u,39,w,BXWD+9)}
  // 兩座木頭車廂的井道：南邊的光柱往上，北邊的車廂停在一樓
  p.box(-2,1,2,-2,33,2,GLIFT);p(-2,0,2,GOLDL);p.box(1,1,-3,3,1,-1,BXWD+9);for(let y=2;y<=4;y++)for(let u=0;u<=4;u++)for(let w=-3;w<=-1;w++)if(u===0||u===4||w===-3)p(u,y,w,y===2?BXWD+9:GLASS);p.box(0,5,-3,4,5,-1,BXWD+9);p(2,4,-2,LANTERN);p.box(1,1,-1,3,1,-1,AIR);p(2,2,-1,AIR);p.box(1,1,-3,3,1,-3,BXWD+10,2);p.box(1,1,-2,3,1,-2,AIR);
  // 螺旋梯到觀景平台
  p.box(3,34,2,3,39,2,GLIFT);p.box(3,33,2,3,33,2,GOLDL);p(3,40,2,AIR);
  for(let t=-6;t<=6;t++)for(const s of[-5,5]){p(t,39,s,I);p(t,40,s,BXPN+1);p(t,38,s,BXST+1,s>0?3:2)}for(let t=-5;t<=5;t++)for(const s of[-6,6]){p(s,39,t,I);p(s,40,t,BXPN+1)}
  for(const a of[-3,3])for(const c of[-2,2]){if(a===3&&c===2)p.box(4,40,3,4,43,3,I);else p.box(a,40,c,a,43,c,I)}for(let u=-4;u<=4;u++)for(let w=-3;w<=3;w++)p(u,44,w,BXSL);p.box(-1,45,-1,1,45,1,I);for(let t=-4;t<=4;t+=4)for(const s of[-3,3])p(t,45,s,BXPN+1);p(-4,43,0,LANTERN);for(const y of[5,12,19,26,32])for(const u of[-4,4])p(u,y,0,LANTERN);p(0,38,0,LANTERN);
  // 空橋
  for(let u=-30;u<=-5;u++)for(let w=-2;w<=2;w++){p(u,32,w,BXWD+9);if(Math.abs(w)===2){p(u,31,w,I);p(u,30,w,(u&3)?AIR:I);p(u,33,w,BXPN+1);p(u,34,w,u%5===0?I:BXPN+1);if(u%5===0)p(u,35,w,I);p(u,36,w,BXSL)}else p(u,36,w,BXSL)}
  p.box(-5,33,-1,-5,35,1,AIR);p(-5,33,0,BXSL);p.box(-31,33,-1,-30,35,1,AIR);for(const y of[33])p.box(-4,33,-1,-4,33,1,BXWD+9);for(const c of[-2,2])for(let y=0;y<30;y++){p(-17,y,c,I);p(-18,y,c,y%5===0?I:BXPN+1)}for(let y=0;y<30;y+=5)p.box(-17,y+4,-1,-17,y+4,1,I);for(const u of[-10,-20])p(u,35,0,LANTERN);
  p.chest(-4,40,-3,1,2);p.chest(3,34,-3,0,1)}
};
Object.assign(RATP,{
 jeron(p){// 熱羅尼莫斯修道院：面河立面長約 300 公尺；教堂 92×23、拱頂高 25、迴廊 55×55 為常見說法，這次沒有查到出處。+w 是南面
  const S=SANDSTONE,L=BXCO,D=BXCO+1,inC=(u,w)=>{const b=Math.abs(w);return u>=58&&u<=128&&b<=11||u>=108&&u<=128&&b<=15||u>128&&u<=150&&b<=7};
  for(let u=58;u<=150;u++)for(let w=-15;w<=15;w++){if(!inC(u,w))continue;const n=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>!inC(u+a,w+b)),h=u>128?22:26;p(u,0,w,((u>>1)+(w>>1))&1?L:D);
    if(n.length){const x=n[0][0]?w+60:u-58,q=ratM(x,12),c=n.length>1;for(let y=0;y<=h;y++){const a=Math.abs(q-6);let k=hash(u,y,w)<.12?D:S;if(!c&&a<=1&&y>7&&y<19-(a?1:0))k=y===13?L:(a===0&&y%3===0?SGLASS+(y%2?0:1):GLASS);else if(!c&&a===2&&y>6&&y<20)k=L;else if(q===0||c)k=y%6===5?D:L;else if(y===h-1||y===5||y===h)k=L;p(u,y,w,k)}
      p(u,h+1,w,q%2?BXWA+3:L);if(q===0||c){for(const[a,b]of n)p.box(u+a,0,w+b,u+a,h-3,w+b,S);p.box(u,h+2,w,u,h+4,w,BXWA+3)}continue}
    for(let y=1;y<h;y++)p(u,y,w,AIR);const m=Math.min(ratM(u-58,12),12-ratM(u-58,12)),e=u>108||Math.abs(w)>11?9:Math.max(m,Math.abs(Math.abs(w)-4)),v=h-2-Math.max(0,4-e);ratRf(p,u,v,w,ratM(u+w,6)===0||ratM(u-w,6)===0?BXSL+9:BXSL+2);
    if(u<108&&u>62&&m===0&&Math.abs(w)===4)for(let y=1;y<=v;y++)p(u,y,w,y%5===0?S:L);if(m===6&&Math.abs(w)===4&&u<126)p(u,v-1,w,GLOW)}
  for(let u=70;u<108;u+=12)for(const s of[-1,1])for(const y of[5,14])p(u,y,s*5,LANTERN);
  for(let w=-7;w<=7;w++)for(let y=20;y<=26;y++)p(128,y,w,y===20?L:S);
  // 祭壇、長椅、達伽馬和賈梅士的石棺
  p.box(140,1,-4,148,1,4,L);p.box(139,1,-4,139,1,4,BXST+3,0);p.box(146,2,-2,147,2,2,GOLDL);p.box(149,3,-4,149,14,4,GOLDL);for(let y=4;y<14;y+=3)for(let w=-3;w<=3;w+=2)p(149,y,w,BXCO+9);for(const w of[-2,2])p(146,3,w,CANDLE+2);for(const w of[-6,6])for(const y of[4,12])p(140,y,w,LANTERN);
  for(let u=74;u<=104;u+=3)for(const s of[-1,1])for(let w=1;w<=3;w++)p(u,1,s*w+(s<0?0:0),w===1?AIR:BXWD+10,1);for(const s of[-1,1]){p.box(64,1,s*8,67,1,s*8,D);p.box(64,2,s*8,67,2,s*8,BXSL+9);p(63,1,s*8,CANDLE+1)}
  // 南門：32 公尺高、一層層的石雕
  for(let t=-7;t<=7;t++){const a=Math.abs(t),h=a===7?22:a>4?19:a===4?28:a>1?25:32;for(let y=0;y<=h;y++)for(let w=11;w<=13;w++){const dr=a>=1&&a<=3&&y>=1&&y<=8-(a===3?1:0);if(dr){p(86+t,y,w,AIR);continue}if(w===13&&!(a===7||a===4||a===0||y<12&&a>4||y===h))continue;p(86+t,y,w,y===h||a===7||a===4?L:(y+a)%4===0?D:a<=1&&y>12&&y<20?(a?S:L):a>1&&a<4&&y>11&&y<22&&w===12?(y%3?BXCO+8:L):(y*3+t)%5===0?L:S)}p(86+t,h+1,12,a%3===1?L:BXWA+3)}p.box(86,33,12,86,34,12,L);
  for(let t=-3;t<=3;t++)if(t)p(86+t,0,13,D);
  // 西南角的鐘塔和白色圓頂
  ratW4(p,48,2,59,13,0,34,(t,y,s,e,N)=>{const a=Math.abs(t-5.5);if(e||t===0||t===N)return y%6===5?D:L;if(y===16||y===33||y===34)return L;if(a<1&&y>19&&y<30)return RATWN;if(a<1&&y>7&&y<13)return GLASS;return hash(t,y,s)<.12?D:S});p.box(49,16,3,58,16,12,BXWD+1);p.box(48,34,2,59,34,13,S);p.box(49,0,3,58,0,12,D);
  for(let y=35;y<=42;y++)p.disc(53.5,y,7.5,5,(a,c)=>y===42||y===35?L:Math.abs(Math.abs(a)-Math.abs(c))>1.6&&y<41?AIR:S,4);p.disc(53,42,7,5,S);ratShell(p,53,42,7,5.4,8,(a,c)=>a===0||c===0||Math.abs(a)===Math.abs(c)?D:L);p.box(53,50,7,53,53,7,L);p.box(52,52,7,54,52,7,L);p(53,39,7,BELL);for(const[a,c]of[[48,2],[59,2],[48,13],[59,13]]){p.box(a,35,c,a,38,c,L);p(a,39,c,BXWA+3)}
  p.box(53,1,13,54,4,13,AIR);p.box(58,1,6,59,5,8,AIR);p.box(48,1,6,48,4,7,AIR);p(53,15,7,GLOW);p(50,5,4,LANTERN);
  // 西側長廊：下層連續拱、上層雙窗、屋頂的小尖塔
  for(let u=-150;u<=47;u++){const q=ratM(u+150,6),ctr=Math.abs(u+100)<8,h=ctr?19:15;for(const w of[1,13])for(let y=0;y<=h;y++){let k=hash(u,y,w)<.12?D:S;if(q===0)k=L;else if(y===8||y===h)k=L;else if(y<8){const o=y>0&&y<=(q===3?6:q===2||q===4?5:3);k=o?(w===13&&(q===3)?GLASS:w===13&&y>1?GLASS:y===1&&w===13?D:S):S;if(w===1)k=q===3&&y>2&&y<6?GLASS:S}else if((q===2||q===4)&&y>=10&&y<=13)k=y===13?L:GLASS;p(u,y,w,k)}p(u,h+1,13,q===0?L:BXWA+3);p(u,h+1,1,BXWA+3);if(q===0){p(u,h+2,13,L);p(u,h+3,13,BXWA+3)}
    for(let w=2;w<=12;w++){p(u,0,w,(u+w)&1?L:D);for(let y=1;y<h;y++)p(u,y,w,y===8?BXWD+1:u===-150||u===47?S:AIR);p(u,h,w,BXSL+2);if(q===3&&(w===4||w===10)){p(u,7,w,LANTERN);p(u,14,w,LANTERN)}}}
  for(const u of[-98,-20,20])p.box(u,1,13,u+1,4,13,AIR);p.box(-4,1,1,-3,4,1,AIR);p.box(44,1,3,44,9,3,GLIFT);p(44,8,3,GLIFT);for(const u of[-150,47])for(const w of[1,13])ratTur(p,u,w,2,0,18,S,L,4);p.box(47,1,6,47,4,7,AIR);
  // 航海博物館：卡拉維爾帆船的船身、大砲、航海圖
  for(let i=-6;i<=6;i++){const b=i>4?0:i<-4?1:2;for(let c=-b;c<=b;c++){p(-60+i,2,7+c,BXWD+9);if(Math.abs(c)===b||i===-6)p(-60+i,3,7+c,BXWD+8)}}p.box(-60,3,7,-60,7,7,BXWD+8);for(let y=4;y<=6;y++)p.box(-59,y,6,-59,y,8,BXCO);p(-59,5,7,BXCO+4);for(let u=-140;u<-10;u+=16){p(u,1,5,CANNON,1);p(u,1,9,DTAB);p(u,2,9,CANDLE)}p.chest(-145,1,7,1,1);
  // 迴廊
  for(let u=62;u<=116;u++)for(let w=-67;w<=-13;w++){const eu=Math.min(u-62,116-u),ew=Math.min(w+67,-13-w),e=Math.min(eu,ew),t=eu<ew?w+67:u-62,q=ratM(t-7,6);
    if(e===0){for(let y=0;y<=17;y++)p(u,y,w,y===8||y===17?L:hash(u,y,w)<.12?D:S);p(u,18,w,BXWA+3);continue}
    if(e<7){p(u,0,w,(u+w)&1?L:D);for(let y=1;y<=16;y++)p(u,y,w,AIR);p(u,8,w,S);p(u,7,w,q===0||e===1?BXSL+9:BXSL+2,8);ratRf(p,u,17,w,BXSL+2);if(q===3&&e===3){p(u,7,w,GLOW);p(u,15,w,LANTERN)}continue}
    if(e===7){const c=eu===ew,a=Math.abs(q-3);for(let y=0;y<=17;y++){const Y=y>8?y-9:y-1,o=!c&&q&&Y>=0&&Y<=(a===0?6:a===1?6:5)&&y!==8&&y<17;let k=o?(Y===0&&!(a<2&&Math.abs(t-27)<5&&y<8)?BXWA+3:Y>=5&&a!==0?BXWA+3:Y>=4&&a===0?BXWA+3:Y>0&&a===1&&y>8?BXWA+3:AIR):y===8||y===17||q===0?(y%4===2?D:L):S;p(u,y,w,k)}p(u,18,w,q%2?BXWA+3:L);if(q===0){p(u,19,w,L);p(u,20,w,BXWA+3)}continue}
    const A=Math.abs(u-89),B=Math.abs(w+40);p(u,0,w,A<2||B<2||Math.hypot(A,B)<6||e===8?L:GRASS);if(Math.hypot(A,B)<2.5)p(u,0,w,WATER);else if((A===5||B===5||e===10)&&Math.hypot(A,B)>7&&A>2&&B>2)p(u,1,w,LEAVES)}
  p.box(89,0,-40,89,1,-40,L);p(89,2,-40,FOUNTAIN);p.box(88,1,-15,90,5,-10,AIR);p.box(87,0,-15,91,0,-10,L);for(const u of[87,91])p.box(u,1,-12,u,6,-12,S);p.box(88,6,-12,90,6,-12,S);p.box(64,1,-65,64,9,-65,GLIFT);p(64,0,-65,GOLDL);p(64,10,-65,AIR);p.chest(114,9,-65,5,2);p.chest(130,1,5,4,1)},
 pena(p){// 佩納宮：紅色鐘塔、黃色大圓塔、藍磚的特里同門；真正的宮殿比這裡更曲折，尺寸為估
  const R=TERRA+2,Y=BXCO+6,L=BXCO,T=TTIL,Z=BXCO+1,SD=SANDSTONE;
  for(let u=-50;u<=52;u++)for(let w=-26;w<=30;w++){const e=(u/51)**2+((w-2)/28)**2;if(e<1)p(u,0,w,(u+w)&1?Z:SBRICK);if(e<1)for(let y=-6;y<0;y++)p(u,y,w,STONE);if(e>.93&&e<1.04&&!(u>44&&Math.abs(w-2)<4)){p.box(u,-8,w,u,2,w,hash(u,w,3)<.4?COBBLE:SBRICK);if((u+w)&1)p(u,3,w,SBRICK)}}
  const wing=(a,c,b,d,h,k,o)=>{ratW4(p,a,c,b,d,0,h,(t,y,s,e)=>{const q=ratM(t,5);if(y===h||y===7||e)return e&&k===T?Z:y===7||y===h?L:k;if((q===2||q===3)&&(y>2&&y<6||y>8&&y<12))return y===5||y===11?L:GLASS;return k});for(let u=a+1;u<b;u++)for(let w=c+1;w<d;w++){p(u,0,w,(u+w)&1?L:BXWD+9);for(let y=1;y<h;y++)p(u,y,w,y===7?BXWD+9:AIR);p(u,h,w,SD);if(ratM(u,6)===3&&ratM(w,6)===3){p(u,6,w,LANTERN);p(u,h-1,w,GLOW)}}for(let u=a;u<=b;u++)for(const w of[c,d]){p(u,h+1,w,k);if((u-a)%3!==1)p(u,h+2,w,k)}for(let w=c;w<=d;w++)for(const u of[a,b]){p(u,h+1,w,k);if((w-c)%3!==1)p(u,h+2,w,k)}};
  wing(6,-16,42,8,13,R);wing(-22,-14,-6,8,14,Y);wing(-6,-12,6,10,17,T);
  // 舊修道院中間的小迴廊
  for(let u=17;u<=33;u++)for(let w=-11;w<=3;w++){const e=Math.min(u-17,33-u,w+11,3-w),q=e===3?(Math.min(u-17,33-u)<Math.min(w+11,3-w)?w+11:u-17):0;for(let y=1;y<=16;y++)if(e>3)p(u,y,w,AIR);if(e>=3)p(u,0,w,e===3?T:GRASS);if(e===3)for(let y=1;y<=13;y++)p(u,y,w,y===7||y===13?L:q%3===0?T:y===1||y===8?BXWA+3:y===6||y===12?BXWA+3:AIR)}p.box(25,1,-4,25,1,-4,FOUNTAIN);p.box(24,1,0,26,3,0,AIR);
  // 紅色鐘塔
  ratW4(p,6,-16,16,-6,0,29,(t,y,s,e)=>{const a=Math.abs(t-5);if(y===13||y===22||y===29)return L;if(y>=23&&y<=27&&a<3){const d=Math.hypot(a,y-25);return d<1.2?(a?L:BXCO+3):d<=2.5?L:R}if(a<2&&(y>15&&y<20))return y===19?L:GLASS;if(a<2&&y>8&&y<12)return GLASS;return R});p.box(7,29,-15,15,29,-7,R);for(let t=-6;t<=6;t++)for(const s of[-6,6]){p(11+t,30,-11+s,BXSL+9);p(11+s,30,-11+t,BXSL+9)}for(let t=-5;t<=5;t++)if(t&1)for(const s of[-5,5]){p(11+t,30,-11+s,R);p(11+s,30,-11+t,R)}
  for(const a of[6,16])for(const c of[-16,-6])ratTur(p,a,c,1.6,25,33,R,Y,3);for(let y=30;y<=36;y++)p.disc(11,y,-11,2.6,(a,c)=>y===36?L:(a===0||c===0)&&y<34?AIR:R,1.6);ratShell(p,11,36,-11,3,5,Y);p.box(11,42,-11,11,43,-11,GOLDL);p.box(14,1,-14,14,30,-14,GLIFT);p(14,0,-14,GOLDL);p.box(7,1,-6,15,3,-6,R);p.box(10,1,-6,12,3,-6,AIR);p(11,28,-11,LANTERN);p(9,14,-9,LANTERN);
  // 黃色大圓塔
  for(let y=0;y<=26;y++)for(let a=-10;a<=10;a++)for(let c=-10;c<=10;c++){const r=Math.hypot(a,c),g=ratM(Math.round(Math.atan2(c,a)/Math.PI*24),6);if(r>10.3)continue;if(r>9.2){p(-30+a,y,-3+c,y===8||y===17||y===26?L:(g===0||g===1)&&(y>10&&y<15||y>19&&y<24||y>2&&y<6)?(y===14||y===23||y===5?L:GLASS):y<8&&y&1?SD:Y)}else p(-30+a,y,-3+c,y===0||y===8||y===17?((a+c)&1?BXWD+9:BXWD+1):y===26?SD:(y===7||y===16||y===25)&&Math.abs(a)===4&&Math.abs(c)===4?GLOW:AIR)}
  for(let i=0;i<48;i++){const g=i/48*6.283,x=Math.round(Math.cos(g)*10.8),z=Math.round(Math.sin(g)*10.8);p(-30+x,26,-3+z,BXSL+9);if(i%4<2){p(-30+Math.round(Math.cos(g)*9.5),27,-3+Math.round(Math.sin(g)*9.5),Y);p(-30+Math.round(Math.cos(g)*9.5),28,-3+Math.round(Math.sin(g)*9.5),Y)}else p(-30+Math.round(Math.cos(g)*9.5),27,-3+Math.round(Math.sin(g)*9.5),Y)}
  p.box(-25,1,-3,-25,27,-3,GLIFT);p(-25,0,-3,GOLDL);for(const y of[1,9])p.box(-22,y,-4,-20,y+2,-2,AIR);ratTur(p,-37,5,2.6,0,34,Y,L,4);
  // 阿拉伯廳：地毯和矮桌
  p.box(-33,9,-6,-28,9,0,CARPET);p.box(-31,9,-3,-30,9,-3,BXWD+9);p(-31,10,-3,CANDLE+1);p.chest(-30,18,-9,5,2);
  // 特里同門：貝殼和海神的窗台
  for(let y=1;y<=7;y++)for(let t=-3;t<=3;t++){const a=Math.abs(t),o=a<=2&&y<=6-(a===2?1:0);if(o)for(let w=8;w<=10;w++)p(t,y,w,AIR);else p(t,y,11,Z)}p.box(-1,1,-12,1,3,-12,AIR);for(const s of[-1,1]){p.box(s*4,0,11,s*4,17,11,Z);p(s*4,18,11,BXWA+3)}
  for(let t=-3;t<=3;t++){p(t,8,11,CU3);p(t,9,12,t&1?BXWA+3:AIR);p(t,8,12,BXSL+9);p(t,9,11,Math.abs(t)<2?CU2:MOSS);if(Math.abs(t)<3)for(let y=10;y<=13;y++)p(t,y,10,GLASS)}p(0,10,11,BXCO+12);p(0,11,11,CU2);
  p.box(6,1,-1,6,3,1,AIR);p.box(-6,1,-1,-6,3,1,AIR);p.box(-22,1,-3,-22,3,-2,AIR);
  // 拱廊露台：摩爾式的馬蹄拱
  for(let u=-44;u<=-8;u++){const q=ratM(u,6),a=Math.abs(q-3);for(let y=1;y<=8;y++){const o=a<3&&(y<=4?a<2||y<3:y===5?a<3:y===6?a<2:false)&&y<8;if(!o)p(u,y,20,y===8||y===7?(y===8?L:Y):a===3?Y:Y)}p(u,9,20,q%2?Y:AIR);p(u,8,19,BXSL+9)}
  for(const[a,c,h]of[[-45,20,14],[-7,20,14],[40,14,12],[-44,-14,13]])ratTur(p,a,c,2.6,0,h,a>0?R:Y,a>0?Y:Z,5);
  // 東邊的入口大門和吊橋
  for(let w=-4;w<=8;w++)for(let u=46;u<=49;u++)for(let y=0;y<=9;y++){const a=Math.abs(w-2);if(a<=2&&y>0&&y<=5-(a===2?1:0)){p(u,y,w,AIR);continue}p(u,y,w,y===9?((u+w)&1?SD:AIR):(u===49&&(y+w)%4===0)?L:SD)}for(const w of[-4,8])ratTur(p,48,w,2,0,12,SD,Y,3);p.box(50,0,0,58,0,4,BXWD+9);
  p.box(20,1,8,22,3,8,AIR);p.box(12,8,-3,15,8,-3,BXWD+9);p(13,9,-3,CANDLE);p.chest(39,1,-13,3,1);p.box(8,1,5,8,8,5,GLIFT);p(8,0,5,GOLDL)},
 carmo(p){// 卡爾莫修道院遺址：1755 年大地震後就沒有屋頂；尺寸為估
  const S=SANDSTONE,L=BXCO+1;for(let u=-26;u<=30;u++)for(let w=-12;w<=12;w++){const b=Math.abs(w),q=ratM(u+26,9),e=u===-26||b===12||u===30&&b<=12;p(u,0,w,u<16?(hash(u,3,w)<.25?L:GRASS):L);if(e){const h=u===30?16:b===12?11+(hash(u>>2,1,w)*4|0):19-Math.round(b*.6),x=b===12?q-4.5:b%9-4.5;for(let y=1;y<=h;y++)p(u,y,w,b===12&&Math.abs(x)<1.6&&y>4&&y<11?AIR:u===-26&&(b<=2&&y<=6-(b===2?1:0)||Math.hypot(b,y-12)<2.6)?AIR:hash(u,y,w)<.2?L:S)}
    else if(b===5&&q===0&&u>-26)for(let y=1;y<=14;y++)p(u,y,w,y%5===0?L:S);else if(q===0&&b<5&&u>-26){const y=14+Math.round(Math.sqrt(30-b*b)*.9);p(u,y,w,S);p(u,y-1,w,b>3?S:BXWA+3)}else if(b===5&&u>-26){const y=10+Math.round(Math.sqrt(Math.max(0,20-(q-4.5)**2)));if(u<28)for(let i=y;i<=15;i++)p(u,i,w,i===y?L:S)}else if(q===0&&b>5&&b<12){const y=9+Math.round(Math.sqrt(16-(b-8.5)**2));p(u,y,w,S)}}
  for(let u=20;u<=29;u++)for(let w=-11;w<=11;w++)if(Math.abs(w)<=5)ratRf(p,u,18,w,BXSL+2);p.box(26,1,-2,27,1,2,L);for(const w of[-4,4]){p(24,6,w,LANTERN);p(-22,1,w*2,CANDLE)}p.box(-10,1,8,-8,1,9,L);p.box(-10,2,8,-8,2,9,BXSL+2);p.chest(28,1,4,3,1);p.box(-3,1,-9,-3,2,-9,L);p(-3,3,-9,BXWA+3)},
 lello(p){// 萊羅書店：天窗彩色玻璃 8×3.5；房子大小為估。正面朝 +w
  const W=BXWD+9,DK=BXWD+8,L=BXCO;for(let u=-7;u<=7;u++)for(let w=-15;w<=12;w++){const e=Math.abs(u)===7||w===-15||w===12;p(u,0,w,e?BXCO+1:(u+w)&1?BXWD+1:W);if(e){for(let y=1;y<=15;y++)p(u,y,w,w===12?L:Math.abs(u)===7?BXCO+1:L);continue}
    for(let y=1;y<=14;y++)p(u,y,w,AIR);const op=Math.abs(u)<=4&&w>=-6&&w<=3;if(!op)p(u,7,w,Math.abs(u)===3&&(w===-9||w===5||w===9)?GLOW:W);const sk=Math.abs(u)<=1&&w>=-6&&w<=1;if(sk)p(u,15,w,u===0&&(w===-3||w===-2)?SGLASS+0:SGLASS+[1,2,3,1][ratM(u*2+w,4)]);else ratRf(p,u,15,w,BXSL+9);
    if(Math.abs(u)===6)for(const b of[1,8])for(let y=b;y<b+6;y++)p(u,y,w,y===b+5?W:ratM(w+15,4)===0?DK:y===b+3?W:BOOKSH);if(w===-14&&Math.abs(u)<6&&u)for(const b of[1,8])for(let y=b;y<b+5;y++)p(u,y,w,Math.abs(u)===3?DK:BOOKSH)}
  // 紅色樓梯：一段往上，在平台分成左右兩邊折回二樓
  for(let u=-1;u<=1;u++)for(let i=0;i<3;i++){for(let y=1;y<=i;y++)p(u,y,2-i,DK);p(u,1+i,2-i,BXST+2,3)}for(let u=-4;u<=4;u++)for(let w=-3;w<=-1;w++){p(u,3,w,BRICK);if(w===-3)p(u,4,w,BXWD+12)}for(const s of[-1,1])for(let i=0;i<4;i++)for(const u of[3,4]){p(s*u,4+i,i,i===3?W:BXST+2,2);p(s*u,3+i,i,DK);if(u===3&&i<3)p(s*2,5+i,i,BXWD+12)}
  for(let w=-6;w<=3;w++)for(const s of[-5,5])if(w<0)p(s,8,w,BXWD+12);for(let u=-4;u<=4;u++)p(u,8,-7,BXWD+12);for(let u=-2;u<=2;u++)p(u,8,4,BXWD+12);
  for(const s of[-1,1])for(const w of[-10,6,9]){p(s*4,6,w,LANTERN);p(s*4,13,w,LANTERN)}for(const s of[-1,1])for(const w of[-5,1]){p(s*5,6,w,LANTERN);p(s*5,13,w,LANTERN)}p(0,3,8,AIR);
  for(const[u,w]of[[-3,8],[3,8],[-3,-10],[3,-10]]){p(u,1,w,W);p(u,2,w,BOOKSH);p(u,1,w+1,BXWD+10,2)}p.box(-1,1,-10,1,1,-9,W);p(0,2,-9,CANDLE+1);
  // 新哥德式的白色立面
  for(let u=-7;u<=7;u++){const a=Math.abs(u);for(let y=1;y<=17;y++){let k=L;if(a===7||a===4)k=y%5===4?BXCO+1:L;else if(y<=6){const o=y<=6-(a>2?1:0);if(a<=3&&o)k=a<=1&&y<=4?AIR:y===5&&a<2?SGLASS+1:GLASS;else if(a>4)k=y>1&&y<6?GLASS:L}else if(y>=9&&y<=14){if(a<=3)k=a%2===1&&y<14?GLASS:a===2||a===0?L:GLASS;else if(a===5||a===6)k=y===9||y===14?L:(a===5?BXCO+6:BXCO+5)}else if(y===8)k=BXCO+7;if(y>15&&a!==7&&a!==4&&u%2)k=BXWA+3;p(u,y,12,k)}if(a===7||a===4){p(u,18,12,L);p(u,19,12,BXWA+3)}if(a===0)p(u,18,12,L)}
  p.chest(5,8,-13,3,1);p.chest(-4,1,10,1,1)},
 cleri(p){// 牧師塔：高約 75 公尺（常見說法，沒有查到出處）；六層的巴洛克鐘塔，後面是教堂
  const S=BXCO+1,L=BXCO+2;let y0=0;for(const[r,h]of[[5,16],[5,14],[4,14],[4,12],[3,9]]){ratW4(p,-r,-r,r,r,y0,y0+h,(t,y,s,e)=>{const a=Math.abs(t-r),Y=y-y0;if(Y===h||e)return L;if(a<=1&&Y>h*.4&&Y<h-2)return y0>25&&a===0?AIR:a===0?GLASS:Y===h-3||Y<h*.4+1.5?L:S;if(a===2&&Y>h*.35)return L;return S});for(let u=-r+1;u<r;u++)for(let w=-r+1;w<r;w++){p(u,y0,w,L);for(let y=y0+1;y<y0+h;y++)p(u,y,w,AIR);p(u,y0+h,w,L)}
    for(let t=-r-1;t<=r+1;t++)for(const s of[-r-1,r+1]){p(t,y0+h,s,BXSL);p(s,y0+h,t,BXSL);if(y0>12){p(t,y0+h+1,s,BXPN+1);p(s,y0+h+1,t,BXPN+1)}}for(const a of[-r,r])for(const c of[-r,r]){p(a,y0+h+1,c,L);p(a,y0+h+2,c,BXWA+1)}p(0,y0+h-1,1,LANTERN);y0+=h}
  for(let i=0;i<=5;i++)p.disc(0,y0+i,0,3*Math.sqrt(1-(i/6)**2),i%2?S:L);p.box(0,y0+6,0,0,y0+9,0,L);p.box(-1,y0+8,0,1,y0+8,0,L);p.box(-2,1,-2,-2,57,-2,GLIFT);p(-2,0,-2,GOLDL);p(-2,57,-2,AIR);p(-2,56,-2,GLIFT);p(-2,57,-2,GLIFT);for(const y of[48,50])p(0,y,0,BELL);p.box(-1,1,5,1,4,5,AIR);p.box(-1,1,-5,1,4,-5,AIR);p.box(-1,57,4,1,59,4,AIR);p.chest(2,57,-2,3,2);
  // 橢圓形的教堂
  for(let u=-9;u<=9;u++)for(let w=-34;w<=-6;w++){const e=(u/9.4)**2+((w+20)/14.4)**2;if(e>1)continue;const n=((Math.abs(u)+1)/9.4)**2+((Math.abs(w+20)+1)/14.4)**2>1;p(u,0,w,(u+w)&1?BXCO:S);if(n)for(let y=1;y<=15;y++)p(u,y,w,y===15||y===8?L:(ratM(w,6)===2&&y>9&&y<13)?GLASS:S);else{for(let y=1;y<15;y++)p(u,y,w,AIR);ratRf(p,u,15+Math.round(3*(1-e)),w,BXSL+9)}}p.box(-1,1,-8,1,4,-5,AIR);p.box(-3,1,-31,3,1,-29,BXCO);p.box(-1,2,-31,1,6,-31,GOLDL);for(const u of[-5,5])for(const w of[-12,-20,-28])p(u,6,w,LANTERN)},
 se(p){// 里斯本主教座堂：厚牆、兩座有城垛的方塔、玫瑰窗；尺寸為估。正面朝 +u，就在電車街旁
  const S=SANDSTONE,L=BXCO+1,K=(u,y,w)=>hash(u,y,w)<.22?L:S;for(let u=-24;u<=14;u++)for(let w=-12;w<=12;w++){const b=Math.abs(w),e=u===-24||u===14||b===12,q=ratM(u+24,8);p(u,0,w,(u+w)&1?BXCO:L);if(e){const h=b<=5||u===-24?20-(u===-24?b>>1:0):13;for(let y=1;y<=h;y++)p(u,y,w,b===12&&q===4&&y>5&&y<10?GLASS:K(u,y,w));continue}
    for(let y=1;y<=19;y++)p(u,y,w,AIR);if(b===5){const a=Math.abs(q-4);for(let y=1;y<=18;y++)if(q===0||y>5+Math.round(Math.sqrt(Math.max(0,16-a*a))))p(u,y,w,q===4&&y>13&&y<17?GLASS:K(u,y,w))}else if(b<5){const y=15+Math.round(Math.sqrt(25-b*b)*.7);ratRf(p,u,y,w,q===0?BXSL+9:BXSL+2)}else ratRf(p,u,13,w,BXSL+2);if(q===4&&b===5)p(u,11,w,GLOW)}
  for(const s of[-1,1]){ratW4(p,8,s*9-5,18,s*9+5,0,26,(t,y,d,e)=>{const a=Math.abs(t-5);return e||a===4?(y%5===4?L:S):y===13||y===26?L:a<=1&&y>17&&y<23?(a?S:AIR):a===2&&y>17&&y<23?AIR:a===0&&y>6&&y<11?GLASS:K(t,y,d)});for(let u=9;u<18;u++)for(let w=s*9-4;w<s*9+5;w++){for(let y=1;y<26;y++)p(u,y,w,AIR);p(u,0,w,L);p(u,14,w,L);p(u,26,w,S)}for(let t=-5;t<=5;t+=2)for(const e of[-5,5]){p(13+t,27,s*9+e,S);p(13+e,27,s*9+t,S)}p(13,21,s*9,BELL);p(13,22,s*9,BXWD+8);p.box(12,22,s*9,14,22,s*9,BXWD+8);p(13,13,s*9,LANTERN);p.box(9,1,s*4,11,3,s*4,AIR)}
  for(let w=-3;w<=3;w++)for(let y=0;y<=21;y++){const b=Math.abs(w),d=Math.hypot(w,y-15);p(15,y,w,b<=2&&y>0&&y<=7-b?AIR:d<=2.6?(d<1?SGLASS+1:(w+y)&1?SGLASS:SGLASS+2):d<=3.4?L:y===10||y===21?L:K(1,y,w));p(14,y,w,b<=2&&y>0&&y<=7-b||d<=2.6?AIR:S)}for(let w=-3;w<=3;w++){p(16,8,w,BXSL+2);if(w&1)p(15,22,w,S)}
  p.box(-22,1,-3,-20,1,3,BXCO);p.box(-23,2,-2,-23,8,2,GOLDL);p(-21,2,-2,CANDLE+2);p(-21,2,2,CANDLE+2);for(let u=-14;u<=4;u+=3)for(const s of[-1,1])for(let w=2;w<=3;w++)p(u,1,s*w,BXWD+10,1);for(let u=-20;u<=4;u+=8)for(const s of[-1,1])p(u,6,s*4,LANTERN);p.chest(-20,1,9,1,1)},
 tram(p){// 28 號電車的起站：8.4×2.4×3.3 公尺的老電車，可以走進車廂
  const Y=BXCO+6,L=BXCO;for(let a=-5;a<=4;a++)for(let c=-2;c<=1;c++){const e=a===-5||a===4||c===-2||c===1;p(c,1,a,c===-2||c===1||a===-5||a===4?(e&&(a===-3||a===2)&&(c===-2||c===1)?BXCO+3:Y):BXWD+9);if(e){p(c,2,a,Y);p(c,3,a,(a&1)&&(c===-2||c===1)?L:GLASS);p(c,4,a,L)}else{p(c,2,a,AIR);p(c,3,a,AIR);p(c,4,a,AIR)}p(c,5,a,e?BXSL+2:BXSL+9)}for(const c of[-1,0]){p(c,2,-5,c?Y:Y);}for(let y=2;y<=4;y++){p(1,y,3,AIR);p(1,y,-4,AIR)}p(1,1,3,BXWD+9);p(1,1,-4,BXWD+9);p(2,0,3,BXCO+1);p(2,1,3,BXSL);p(2,1,-4,BXSL);for(const a of[-2,0,2])p(-1,2,a-1,BXWD+10,2);p(0,4,0,LANTERN);p(0,2,-3,AIR);p.chest(-1,2,2,1,1);
  p.box(5,1,-3,5,4,-3,BXPN+1);p(5,5,-3,BXCO+6);p(5,4,-2,BXCO+6);p.box(5,1,0,5,1,2,BXWD+10,1)}
});
/* 會動的東西：上下坡的 28 號電車、斗羅河的運酒帆船 */
const ratH3=globalThis['THREE'];let ratG=null,ratV=[];const ratMt=new Map(),ratMat=c=>{let m=ratMt.get(c);if(!m)ratMt.set(c,m=new ratH3.MeshLambertMaterial({color:c}));return m};
function ratCar(t){const g=new ratH3.Group(),B=(w,h,d,c,x,y,z)=>boxM(w,h,d,ratMat(c),x,y,z,g);// 車頭朝 +x
  if(t==='tram'){B(8.2,1.1,2.3,0xf0b818,0,1.05,0);B(8,.3,2,0x202020,0,.4,0);B(8.2,1.1,2.3,0x2c3844,0,2.1,0);for(let x=-3.9;x<=3.9;x+=1.3)B(.18,1.12,2.36,0xf8f4e4,x,2.1,0);for(const x of[-4.06,4.06])for(const z of[-1,0,1])B(.12,1.14,.2,0xf8f4e4,x,2.1,z*1.05);B(8.3,.4,2.4,0xf8f4e4,0,2.85,0);B(7.4,.25,1.8,0xd8d4c4,0,3.15,0);for(const s of[-1,1]){B(.1,.3,.3,0xfff6c0,s*4.14,1.1,0);B(.1,.3,.9,0x101010,s*4.17,2.86,0)}B(1.2,.7,2.34,0xf8f4e4,0,1.1,0);for(const x of[-1.6,1.6])for(const z of[-.8,.8])B(.7,.7,.2,0x181818,x,.35,z);const m=B(2.8,.08,.08,0x303030,-1.4,3.9,0);if(m&&m.rotation)m.rotation.z=-.5}
  else{B(13,1,3,0x5a3a20,0,.5,0);for(const s of[-1,1]){B(2.6,1.2,1.8,0x5a3a20,s*7,1,0);B(1.6,1.2,.8,0x5a3a20,s*8.8,1.7,0)}for(let x=-3.6;x<=2;x+=1.4)for(const z of[-.8,0,.8]){B(1.2,.7,.7,0x8a5a30,x,1.35,z);B(.1,.74,.74,0x282828,x,1.35,z)}B(.3,9,.3,0x4a3020,1.6,5,0);B(.3,.3,6,0x4a3020,1.7,8.8,0);B(.12,5.6,5.8,0xf0e8d8,1.9,6,0);B(.14,1,2.4,0x8a2020,1.92,6.4,0);B(5,.3,.3,0x4a3020,-9,2.6,0)}return g}
function ratOff(){if(ratG){scene.remove(ratG);ratG.traverse(o=>{if(o.geometry)o.geometry.dispose()})}ratG=null;ratV=[]}
const ratTy=w=>RATG+1+ratHt(336,w)+.15;
function ratOn(){ratG=new ratH3.Group();scene.add(ratG);const X=THX+.5,Z=ratP.Z+.5,B=(w,h,d,c,x,y,z,r)=>{const m=new ratH3.Mesh(new ratH3.BoxGeometry(w,h,d),ratMat(c));m.position.set(X+x,y,Z+z);m.rotation.x=r;ratG.add(m)};
  // 鋼軌和電車線順著坡走，每 6 公尺一段
  for(let w=76;w<436;w+=6){const a=ratTy(w),b=ratTy(w+6),l=Math.hypot(6,b-a)+.1,r=-Math.atan2(b-a,6);for(const c of[-2.5,1.5]){for(const s of[-.45,.45])B(.1,.12,l,0xb8bcc4,336+c+s,(a+b)/2+.02,w+3,r);B(.05,.05,l,0x303030,336+c,(a+b)/2+4.6,w+3,r)}}
  for(let i=0;i<4;i++){const g=ratCar('tram');ratG.add(g);ratV.push({g,k:'tram',d:i&1?1:-1,s:110+i*72,v:5,p:0})}for(let i=0;i<4;i++){const g=ratCar('boat');ratG.add(g);ratV.push({g,k:'boat',d:i&1?-1:1,s:-260+i*140,v:1.6})}}
function ratTick(dt,u,w){if(!ratG)ratOn();const X=THX+.5,Z=ratP.Z+.5;for(const c of ratV){if(c.k==='boat'){c.s+=c.v*c.d*dt;if(c.s*c.d>420)c.d*=-1;c.g.position.set(X+c.s,RATG-3.25+Math.sin(performance.now()/800+c.s*.02)*.08,Z-330+c.d*(26+(ratV.indexOf(c)&2)*8));c.g.rotation.y=c.d>0?0:Math.PI;continue}
    const x=336+(c.d>0?-2.5:1.5),ah=(w-c.s)*c.d,pl=ah>0&&ah<10&&Math.abs(u-x)<2.2;let bl=pl;for(const o of ratV)if(o!==c&&o.k==='tram'&&o.d===c.d){const q=(o.s-c.s)*c.d;if(q>0&&q<13)bl=true}c.p+=((bl?0:c.v)-c.p)*Math.min(1,dt*(bl?5:1));c.s+=c.p*c.d*dt;if(c.s>398)c.d=-1,c.s=398;if(c.s<82)c.d=1,c.s=82;
    const a=ratTy(c.s-2),b=ratTy(c.s+2);c.g.position.set(X+x,(a+b)/2,Z+c.s);c.g.rotation.order='YXZ';c.g.rotation.y=-Math.PI/2*c.d;c.g.rotation.z=Math.atan2(b-a,4)*c.d}}
const ratP=thmAdd({k:'portugal1',real:1,H:160,n:'真實比例・葡萄牙',sn:'葡萄牙花磚護照',d:'波多、里斯本和辛特拉，1 格就是 1 公尺',in:'前面就是斗羅河和路易一世大橋',R:700,G:RATG,sp:[-70,-424,-2.2,.02],fr:[-62,-428],fb:TTIL,pad:5,col:ratCol,trees:ratTrees,tick:ratTick,clear:ratOff,spawn:ratSpawn,
 onStamp(n,N){if(n>=N)achieve('ratall')},
 marks:[{k:'dluis',n:'路易一世大橋',h:'上層長 385 公尺，橋塔裡的光柱連接上下兩層橋面',u:0,w:-330,r:60,br:198,lod:2,a:[-9,-104]},
  {k:'justa',n:'聖胡斯塔升降機',h:'高 45 公尺的鐵塔，空橋通到卡爾莫高地',u:244,w:180,r:14,br:32,lod:2,a:[14,0]},
  {k:'belem',n:'貝倫塔',h:'1519 年完工，守著太加斯河口的白色石塔',u:-270,w:484,r:26,br:32,lod:2,a:[0,-30]},
  {k:'jeron',n:'熱羅尼莫斯修道院',h:'面河的立面長 300 公尺，教堂北邊有兩層的迴廊',u:-50,w:330,r:60,br:158,lod:2,a:[-30,30]},
  {k:'pena',n:'辛特拉佩納宮',h:'山頂上紅、黃、藍三色的宮殿，圓塔可以上到頂',u:-430,w:60,g:60,r:52,br:62,lod:2,a:[0,17]},
  {k:'tram',n:'28 號電車',h:'黃色老電車沿著斜坡街上上下下',u:336,w:424,r:8,br:12,lod:2,a:[0,12]},
  {k:'se',n:'里斯本主教座堂',h:'兩座方塔像城堡一樣，28 號電車就從門口經過',u:304,w:234,g:36,r:22,br:28,lod:2,a:[22,0]},
  {k:'carmo',n:'卡爾莫修道院遺址',h:'大地震震垮了屋頂，只留下尖拱',u:166,w:181,g:44,r:26,br:33,lod:2,a:[-32,0]},
  {k:'lello',n:'萊羅書店',h:'紅色的雙向樓梯，頭上是 8 公尺長的彩色天窗',u:-120,w:-562,g:68,r:14,br:18,lod:2,a:[0,17]},
  {k:'cleri',n:'牧師塔',h:'波多最高的鐘塔，光柱通到塔頂陽台',u:-200,w:-582,g:68,r:20,br:36,lod:2,a:[12,8]}],
 zone:(u,w)=>{const d=Math.abs(w+330)-80;return d<0?'斗羅河':w<-330?'波多':w<-90?'加亞':w>460?'太加斯河':u>116?'里斯本市區':w>200?'里斯本・貝倫':u<-200?'辛特拉':'里斯本近郊'},
 loot:()=>[[EMERALD,3,8,.7],[BREAD,1,3,.5],[GINGOT,2,6,.5],[IINGOT,2,6,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]],
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#a8d0f0',0,0,120,72);R('#3a6aa0',0,52,120,20);['#e8c040','#c84030','#4a80c0','#f0f0f0','#e08840','#d8b0b8'].forEach((c,i)=>{R(c,i*8,30-(i%3)*3,8,24);R('#b85a30',i*8,27-(i%3)*3,8,3)});R('#606870',0,20,120,3);g.strokeStyle='#606870';g.lineWidth=3;g.beginPath();g.moveTo(44,54);g.quadraticCurveTo(80,-6,116,54);g.stroke();for(let x=50;x<116;x+=8)R('#606870',x,22,1,28);R('#606870',40,46,80,2)}});
ACHV.push(['ratall','葡萄牙人的海','走遍真實比例葡萄牙的每一個地標']);
for(const m of ratP.marks)if(RATP[m.k])m.build=RATP[m.k];
/* 遠景的街屋：地形只留街道的高度，另外畫上一棟棟有顏色的房子和屋頂 */
function ratFar(T,i0,i1){const p=[],c=[],ix=[],Q=(v,k,h)=>{const o=p.length/3;for(const q of v){p.push(...q);c.push(k[0]*h,k[1]*h,k[2]*h)}ix.push(o,o+1,o+2,o,o+2,o+3)},wn=[38,42,54],P1=T===ratP;
  const box=(ax,a0,b0,D,y0,y1,top,k,rk)=>{const V=(a,y,b)=>ax?[b,y,a]:[a,y,b],a1=a0+6,b1=b0+D,m=(b0+b1)/2,K=fvCol(k,1),R=fvCol(rk,0),H=top+1,rh=H+D/4;for(const[b,y,f,e]of[[b0,y0,.75,-.12],[b1,y1,.82,.12]]){Q([V(a0,y,b),V(a1,y,b),V(a1,H,b),V(a0,H,b)],K,f);for(let q=y+5;q<H-1;q+=3)for(const a of[a0+2,a0+4])Q([V(a,q,b+e),V(a+1,q,b+e),V(a+1,q+2,b+e),V(a,q+2,b+e)],wn,1)}
    for(const a of[a0,a1])Q([V(a,Math.min(y0,y1),b0),V(a,Math.min(y0,y1),b1),V(a,H,b1),V(a,H,b0)],K,.68);Q([V(a0,H,b0),V(a1,H,b0),V(a1,rh,m),V(a0,rh,m)],R,1);Q([V(a0,rh,m),V(a1,rh,m),V(a1,H,b1),V(a0,H,b1)],R,.9)};
  const go=(ax,a0,b0,D,n,bf,bb,sd,z)=>{const P=z===4?RATPD:z===3?RATPL:z===2?RATPG:RATPP,fl=z===2?1:2+(hash(n,sd,5)*2.7|0);box(ax,a0,b0,D,bf+1,bb+1,Math.max(bf,bb)+4+fl*3,P[hash(n,sd,3)*P.length|0],z===4?KWARA:TERRA)};
  for(let i=i0;i<=i1;i++)for(let j=-40;j<=28;j++)for(let n=0;n<9;n++){const u=342+59*i+5+n*6,w=18*j+5,c=u+3;if(Math.hypot(c,w)>T.R+60)continue;const z=P1?ratCity(c,w):ratIct(u,w)&&ratIct(u+5,w+12)?4:0;if(!z||P1&&(ratCity(c,w+12)!==z||ratX(u,w)||ratX(u+5,w+12)||z===3&&w>58&&w<440&&u>307&&u<359||Math.abs(w+330)<118))continue;const G=RATG,h=(x,y)=>P1?Math.round(ratHt(x,y)):0,a=h(c,18*j+2),b=P1&&ratCity(u,18*j+20)!==z?(w<-400?0:a):h(c,18*j+20);go(0,u,w,13,n+i*9,G+a,G+b,j,z)}
  if(P1&&i0<=0&&i1>=0)for(let w0=65;w0<435;w0+=65)for(let n=0;n<10;n++){const w=w0+5+n*6;if(w<70||w>434)continue;const X=ratX(324,w+3);const b=RATG+Math.floor(ratHt(336,w+3)+.25),s=Math.floor(w0/65)*10+n;if(!X)go(1,w,318,12,s,b,b,5,3);go(1,w,342,12,s,b,b,9,3)}
  if(ix.length)fvMk(p,c,ix)}
{const f=fvLand;fvLand=function(T,...a){ratFv=T===ratP||T===ratI?1:0;try{f(T,...a)}finally{ratFv=0}};
  const t=fvTick;fvTick=function(){const o=fvT;t();const T=fvT;if(T!==ratP&&T!==ratI||o===T)return;for(let i=-18;i<=6;i+=2)fvJ.push([-1,()=>ratFar(T,i,i+1)]);for(const m of T.marks)fvJ.push([-1,()=>{if(!m.done)thmBuild(T,m)}])}}
/* ===== 愛爾蘭：西邊是莫赫懸崖，北邊是巨人堤道，東南邊是都柏林（利菲河），中間是布拉尼城堡和石牆牧場 ===== */
const ratIe=w=>-330+24*Math.sin(w/41)+13*Math.sin(w/17+1)+3*Math.sin(w/6),ratIn=u=>-470+9*Math.sin(u/29)+4*Math.sin(u/11);
const ratIt=w=>w<-110?210*(1-ratS((-110-w)/300)):210-90*ratS((w+80)/330)-120*ratS((w-250)/200);
const RATIM=new Map(),RATIX=[[186,122,262,190,0],[288,232,470,352,1],[196,60,236,140,0]];
/* [高度, 種類]：0 草地 1 岩壁 2 海 3 都柏林 4 河 5 步道 6 石牆 */
function ratIh(u,w){const k=(u+1200)*2560+w+1200;let c=RATIM.get(k);if(c)return c;const d=u-ratIe(w),n=w-ratIn(u);let h=0,t=0;
  const sr=Math.hypot(u+398,w+10)+hash(u>>1,2,w>>1)*2;
  if(sr<13){h=sr<5?63:sr<8?Math.round(56-hash(u>>1,4,w>>1)*8):sr<10?Math.round(34-hash(u>>1,5,w>>1)*12):Math.round(6-hash(u,5,w)*6);t=1}
  else if(d<0||n<0)t=2;
  else{const top=ratIt(w);h=top*(1-ratS((d-45)/330));if(d<10&&top>4){const st=Math.pow(10-d,1.55)+hash(u>>1,3,w>>1)*4;h=Math.max(1,h-st*Math.min(1,top/60));t=1}else if(top>20&&d<18)t=d<12?6:d>=13&&d<16?5:0;
    if(u>20&&u<520){const e=ratS((u-20)/60)*ratS((520-u)/80),b=34*e*ratS((n-62)/16)*(1-ratS((n-100)/150));if(b>h){h=b;if(n<80&&b>3)t=1}}
    if(u>-20&&w>-300&&w<0){const r=Math.hypot(u-80,(w+160)*1.1);if(r<34){const b=8*ratS((34-r)/9);if(b>h){h=b;if(r>24&&r<33)t=1}}}
    if(u>100&&w>40){if(Math.abs(w-100)<22)t=4;else t=3;h=0}}
  c=[Math.round(h),t];if(RATIM.size>150000)RATIM.clear();RATIM.set(k,c);return c}
const ratIx=(u,w)=>{for(const r of RATIX)if(u>=r[0]&&u<=r[2]&&w>=r[1]&&w<=r[3])return r;return null},ratIct=(u,w)=>u>104&&(w<62&&w>40||w>136)&&!ratIx(u,w);
const ratIr=(u,y,w)=>{const s=hash(y>>1,3,7),q=hash(u>>2,y,w>>2);return q<.05?MOSSY:s<.3?BASALT:s<.55?COBBLE:s<.8?STONE:BXCO+2};
function ratIcol(u,w,set){const G=RATG,[h,t]=ratIh(u,w);set(0,BEDROCK);
  if(t===2||t===4){const b=t===4?5:3+(hash(u>>2,1,w>>2)*3|0);for(let y=1;y<b;y++)set(y,STONE);set(b,t===4||hash(u,5,w)<.5?COBBLE:SAND);for(let y=b+1;y<=G-4;y++)set(y,WATER);return}
  const T=G+h;
  if(t===3){for(let y=1;y<G;y++)set(y,STONE);const a=Math.abs(w-100);if(a<24||u<103){set(G,SBRICK);if(a===22||u===101&&w>60)set(G+1,ratM(u,14)===0&&a===22?BXCO+1:a===22&&u>=213&&u<=217?AIR:BXWA+1);if(a===22&&ratM(u,14)===0){set(G+2,BXPN+1);set(G+3,BXPN+1);set(G+4,LANTERN)}return}
    const X=ratIx(u,w);if(X){if(X[4]===1){const cx=Math.abs(u-346)<3,cy=Math.abs(w-262)<3||Math.abs(w-322)<2,e=u===X[0]||u===X[2]||w===X[1]||w===X[3];set(G,e||cx||cy?((u+w)&1?COBBLE:SBRICK):GRASS)}else set(G,hash(u,3,w)<.4?COBBLE:SBRICK);return}
    if(a<27){set(G,BXCO+1);return}if(a<35){set(G,a===31&&(u&3)<2?ROADL+1:ROAD);return}if(a<38||w<=40){set(G,BXCO+1);return}
    if(w<62){set(G,GRASS);return}
    const i=Math.floor((u-342)/59),x=u-342-59*i,j=Math.floor(w/18),v=w-18*j;if(x<5||v<5){set(G,x>0&&x<4||v>0&&v<4?((x===2||v===2)&&((u+w)&3)<2&&(x<5)!==(v<5)?ROADL:ROAD):BXCO+1);return}set(G,STONE);ratHouse(set,v-5,13,((x-5)/6|0)+i*9,(x-5)%6,G,G,j,4);return}
  if(t===1){for(let y=1;y<=T;y++)set(y,w<-330&&u>0?(hash(u,1,w)<.6?BASALT:BXCO+2):ratIr(u,y,w));if(hash(u>>1,6,w>>1)<.35)set(T,GRASS);return}
  for(let y=1;y<T;y++)set(y,y<T-3?(u<-290?ratIr(u,y,w):STONE):DIRT);
  if(t===6){set(T,GRASS);if(ratM(w,2)===0||hash(w,1,2)<.5)set(T+1,hash(u,1,w)<.5?BXCO+2:STONE);if(Math.floor(u-ratIe(w))!==11)set(T+1,AIR);return}
  if(t===5){set(T,(u+w)&1?SBRICK:BXCO+2);return}
  const pa=Math.abs(w-30-12*Math.sin(u/40))<2&&u>-310&&u<104||Math.abs(u-120-10*Math.sin(w/30))<2&&w<40&&w>-460;if(pa){set(T,hash(u,3,w)<.5?COBBLE:DIRT);return}
  set(T,GRASS);const fu=ratM(u+Math.round(6*Math.sin(w/25)),58),fw=ratM(w+Math.round(5*Math.sin(u/31)),44);if((fu===0||fw===0)&&hash(u>>3,4,w>>3)<.86&&Math.hypot(u-80,w+160)>44){set(T+1,hash(u,2,w)<.5?COBBLE:MOSSY);return}
  const r=hash(u,9,w);if(r<.09)set(T+1,TALLGRASS);else if(r<.1)set(T+1,WFL+(r*1e4%6|0))}
function ratItrees(u,w,put){const r=hash(u,7,w);if(r>.004)return;const[h,t]=ratIh(u,w);const X=t===3?ratIx(u,w):null;if(t!==0&&!(X&&X[4]===1&&r<.0025)||h>90||r>.0022&&h>12||thmNear(ratI,u,w,X?-4:6)||X&&(Math.abs(u-346)<6||w>300||w<266&&w>256))return;const T=RATG+h,H=5+(r*1e6%4|0);for(let y=1;y<=H;y++)put(u,T+y,w,LOG,1);for(let x=-4;x<=4;x++)for(let y=-3;y<=4;y++)for(let z=-4;z<=4;z++)if((x*x+z*z)/14+y*y/11<1+hash(u+x,y,w+z)*.25-.15)put(u+x,T+H+1+y,w+z,LEAVES)}
const RATIB={
 moher(p){// 奧布萊恩塔：1835 年建，方塔加圓樓梯塔；高度為估。懸崖本身在地形裡，最高 214 公尺
  const K=(u,y,w)=>hash(u,y,w)<.3?STONE:hash(w,y,u)<.4?COBBLE:BXCO+2;p.disc(0,0,0,11,(a,c)=>(a+c)&1?SBRICK:BXCO+2);
  ratW4(p,-4,-4,4,4,0,10,(t,y,s,e)=>{const a=Math.abs(t-4);if(s===2&&a<=1&&y>0&&y<4)return AIR;if(a===0&&(y>1&&y<5||y>6&&y<9))return GLASS;return y===5||y===10?BXCO+2:K(t+s*9,y,s)});for(let u=-3;u<=3;u++)for(let w=-3;w<=3;w++){p(u,5,w,BXWD+9);p(u,10,w,SBRICK);for(let y=1;y<10;y++)if(y!==5)p(u,y,w,AIR)}
  for(let t=-4;t<=4;t++)for(const s of[-4,4])if(t%2===0){p(t,11,s,STONE);p(s,11,t,STONE)}else{p(t,11,s,BXWA+1);p(s,11,t,BXWA+1)}
  for(let y=0;y<=13;y++)p.disc(-5,y,4,2.2,(a,c)=>y===13?BXCO+2:K(a,y,c),1.2);for(let q=0;q<8;q+=2){const g=q*.785;p(-5+Math.round(Math.cos(g)*2.2),14,4+Math.round(Math.sin(g)*2.2),STONE)}p.box(-2,1,-3,-2,10,-3,LADDER);p(3,4,3,LANTERN);p(3,9,3,LANTERN);p.chest(3,1,-3,0,1);p.chest(3,11,3,4,2);
  p.box(6,1,-3,6,1,-1,BXWD+10,1);p.box(7,1,5,7,2,5,BXCO+2);p(7,3,5,BXWA+3)},
 cause(p){// 巨人堤道：約四萬根玄武岩柱，最高約 12 公尺；真的石柱直徑約半公尺，這裡一格一根，所以柱子粗一倍
  const f=(u,w)=>{const a=(u/(27-Math.max(0,-w)*.3)),q=1-a*a,l=w<-58?0:w>20?0:1;return q>0&&l?Math.max(0,q*(w<-8?4.5+(w+8)*.075:5.5)+Math.max(0,1-Math.hypot((u+5)/9,(w+4)/9))*5):0};
  for(let u=-28;u<=28;u++)for(let w=-58;w<=22;w++){const v=f(u,w);if(v<=0)continue;const H=Math.round(v+hash(u,3,w)*1.6-.8+hash(u>>2,8,w>>2)*1.4)-Math.round(1+3*ratS(-w/18));const sea=H<=-3;for(let y=-9;y<=H;y++)p(u,y,w,y===H?(sea?MOSSY:hash(u,1,w)<.45?BXCO+2:hash(w,2,u)<.5?BASALT:STONE):hash(u,5,w)<.55?BASALT:BXCO+2);for(let y=Math.max(1,H+1);y<=H+2;y++)p(u,y,w,AIR)}
  // 管風琴：山壁上 12 公尺高的石柱；許願椅
  for(let u=-24;u<=24;u++)for(let w=56;w<=64;w++){const H=Math.round(12-Math.abs(u)*.16-(w<60?(60-w)*(1.4+hash(u,1,w)):0)+hash(u,2,w)*1.5);if(H>0)for(let y=0;y<=H;y++)p(u,y,w,hash(u,5,w>>1)<.5?BASALT:hash(u,6,w>>1)<.5?BXCO+2:STONE)}
  p.box(-3,6,-1,3,10,3,AIR);for(let u=-2;u<=2;u++)for(let w=0;w<=3;w++){for(let y=2;y<=5;y++)p(u,y,w,BASALT);if(w===3||Math.abs(u)===2)for(let y=6;y<=(w===3?8:6);y++)p(u,y,w,w===3||w>0?BASALT:AIR)}
  for(let i=0;i<6;i++)for(let u=-1;u<=1;u++){p.box(u,0,9-i,u,i,9-i,BASALT);p.box(u,i+1,9-i,u,i+4,9-i,AIR)}p.chest(-8,-0+1,24,5,1);p.chest(27,1,50,4,1)},
 hapen(p){// 半便士橋：1816 年的鑄鐵拱橋，跨 43、寬 3.66、拱起 3.35
  const I=BXCO,dk=w=>1+Math.round(3.35*(1-(w/23)**2));for(let w=-24;w<=24;w++){const y=Math.max(1,dk(w)),n=Math.max(1,dk(Math.abs(w)+1)),st=n<y&&Math.abs(w)<24;for(let u=-2;u<=2;u++)p(u,y-1,w,Math.abs(u)===2?I:BXCO+2);if(Math.abs(w)<=22)for(const u of[-2,0,2]){const a=Math.round(-3+5.6*(1-(w/22)**2));p(u,Math.min(y-2,a),w,I);if(ratM(w,4)===0)for(let q=Math.min(y-2,a);q<y-1;q++)p(u,q,w,I)}
    for(const u of[-2,2]){p(u,y,w,BXPN+1);p(u,y+1,w,BXSL+9)}for(let u=-1;u<=1;u++)for(let q=y;q<y+4;q++)p(u,q,w,AIR)}
  for(const w of[-13,0,13]){const y=dk(w);for(const u of[-2,2])p.box(u,y,w,u,y+3,w,I);p(-1,y+4,w,I);p(1,y+4,w,I);p(0,y+5,w,I);p(0,y+4,w,LANTERN)}for(const s of[-1,1])for(const u of[-3,3]){p.box(u,1,s*24,u,3,s*24,BXCO+1);p(u,4,s*24,LANTERN)}p.chest(5,1,25,4,1)},
 temple(p){// 聖殿酒吧區：紅色的老酒館和一整排彩色店面；尺寸為估
  const pub=(a,b,c,d,k,h,sg,dr)=>{for(let u=a;u<=b;u++)for(let w=c;w<=d;w++){const e=u===a||u===b||w===c||w===d;p(u,0,w,e?BXCO+3:(u+w)&1?BXWD+9:BXWD+25);if(!e){for(let y=1;y<h;y++)p(u,y,w,y===5?((u-a)%4===2&&(w-c)%4===2?GLOW:BXWD+25):AIR);p(u,h,w,KWARA);for(let i=1;i<=Math.min(u-a,b-u,w-c,d-w)*.7;i++)p(u,h+i,w,KWARA);continue}const t=w===c||w===d?u-a:w-c,q=ratM(t,4),F=w===c||u===b||u===a;for(let y=1;y<=h;y++){let j=k;if(y===4)j=sg;else if(y===5||y===h)j=BXCO;else if(y<4)j=y===1?BXCO+3:q===1||q===2?(w===d?k:GLASS):BXCO+3;else if((q===1||q===2)&&(y===7||y===8))j=q===1?GLASS:BXCO;p(u,y,w,w===d&&y<5?k:j)}p(u,h+1,w,BXSL+9)}
    p.box(dr,1,c,dr+1,3,c,AIR);for(let u=a+1;u<b;u+=3)p(u,6,c-1,LEAVES),p(u,5,c-1,BXSL+9,8),p(u+1<b?u+1:u,6,c-1,LEAVES),p(u+1<b?u+1:u,5,c-1,BXSL+9,8);for(let u=a+3;u<b;u+=5)for(let w=c+3;w<d;w+=5){p(u,4,w,LANTERN);p(u,h-1,w,LANTERN)}
    p.box(b-3,1,c+3,b-3,1,d-2,BXWD+9);p.box(b-1,1,c+2,b-1,1,d-2,BARREL);p.box(b-1,2,c+2,b-1,3,d-2,BOOKSH);for(let w=c+3;w<=d-2;w+=2)p(b-5,1,w,BXWD+11);p(b-3,2,c+4,CANDLE);for(let w=c+4;w<d-1;w+=4){p(a+2,1,w,BXWD+12);p(a+2,2,w,CARPET);p(a+1,1,w,BXWD+10,1)}};
  pub(-14,3,2,16,BXCO+4,10,GOLDL,-6);pub(6,15,2,14,BXCO+9,11,BXCO+6,10);pub(17,28,2,13,BXCO+7,10,BXCO,21);p.box(-29,0,2,-16,0,2,BXCO+3);pub(-29,-16,2,14,BXCO+6,11,BXCO+3,-23);
  // 酒館的小舞台：提琴手的位子、豎琴
  p.box(-13,1,13,-9,1,15,BXWD+1);p(-12,2,14,BXWD+10,1);p.box(-10,2,15,-10,4,15,GOLDL);p(-9,4,15,GOLDL);p(-9,2,15,BXPN+1);p(-9,3,15,BXPN+1);p.chest(-4,1,14,4,1);for(let u=-26;u<=26;u+=13){p.box(u,1,-6,u,3,-6,BXPN+1);p(u,4,-6,LANTERN)}for(const u of[-10,0,12]){p(u,1,-1,BARREL);p(u,2,-1,CANDLE)}},
 trinity(p){// 三一學院老圖書館：長廳長約 65 公尺；寬 12.2 和拱頂高為常見說法。前面是鐘樓（約 30 公尺，估）
  const S=BXCO+1,L=BXCO+2,W=BXWD+9,D=BXWD+8;
  for(let u=-35;u<=35;u++)for(let w=-8;w<=8;w++){const e=Math.abs(u)>=34||Math.abs(w)===8,o=Math.abs(u)===35||Math.abs(w)===8,q=ratM(u+34,4),b=Math.abs(w);p(u,0,w,L);if(e){for(let y=1;y<=19;y++){const wn=o&&b===8&&q===2&&(y>1&&y<5||y>8&&y<12||y>14&&y<17);p(u,y,w,!o?(y<7?S:W):y===6||y===19?BXCO:q===0&&b===8?BXCO:wn?GLASS:S)}if(b<7)for(let y=20;y<=22-(b>4?1:0);y++)p(u,y,w,S);else if(o)p(u,20,w,BXWA+1);continue}
    for(let y=1;y<=18;y++)p(u,y,w,AIR);p(u,0,w,(u+w)&1?BXCO:L);p(u,6,w,S);p(u,7,w,b<=1?BXWD+1:W);if(b===7){p.box(u,8,w,u,20,w,W);if(q===2){p.box(u,9,w,u,11,w,GLASS);p.box(u,15,w,u,16,w,GLASS)}}
    // 兩層樓高的書架，一格一格伸進來；中間走道 5 公尺
    if(b>=3&&b<7){if(q===0){for(let y=8;y<=12;y++)p(u,y,w,b===3?D:y===12?W:BOOKSH);for(let y=14;y<=17;y++)p(u,y,w,b===3?D:y===17?W:BOOKSH)}p(u,13,w,b===3?W:BXWD+11);if(b===3&&q){p(u,14,w,BXWD+12)}if(q===2&&b===5){p(u,12,w,LANTERN);p(u,17,w,LANTERN)}}
    const v=b<7?18+Math.round(Math.sqrt(Math.max(0,49-w*w))*.62):18;if(q===0)p(u,v,w,D);else ratRf(p,u,v,w,BXWD+11);if(b===6)p(u,18,w,W)}
  for(let u=-32;u<=32;u+=4)for(const s of[-1,1]){p(u,8,s*2,D);p(u,9,s*2,BXCO);p(u,10,s*2,BXSL+9)}for(let u=-30;u<=30;u+=12)p.box(u,8,-1,u,8,1,BXWD+9),p.box(u,9,-1,u,9,1,GLASS),p(u,8,-1,AIR),p(u,9,-1,AIR),p(u,8,1,AIR),p(u,9,1,AIR);
  // 樓下：凱爾經展示廳；兩端的光柱上長廳和樓上書廊
  p.box(-1,1,-1,1,1,1,BXCO+3);p(0,2,0,GOLDL);p.box(-1,2,-1,1,3,-1,GLASS);p.box(-1,2,1,1,3,1,GLASS);p(-1,2,0,GLASS);p(1,2,0,GLASS);for(let u=-28;u<=28;u+=8)for(const w of[-4,4])p(u,5,w,LANTERN);p.box(-2,1,-8,2,4,-8,AIR);for(let u=-3;u<=3;u++)p(u,5,-9,BXSL);for(const s of[-1,1]){p.box(s*33,1,0,s*33,8,0,GLIFT);p(s*33,0,0,GOLDL);p(s*33,7,0,GLIFT);p(s*33,8,0,GLIFT);p.box(s*33,8,5,s*33,14,5,GLIFT);p.box(s*33,8,4,s*33,10,4,AIR);p.box(s*33,14,3,s*33,15,4,AIR)}
  p.box(30,8,0,30,8,0,BXWD+9);p.box(29,9,0,29,11,0,GOLDL);p(30,11,0,GOLDL);p(30,9,0,BXPN+1);p(30,10,0,BXPN+1);p.chest(-27,8,5,5,2);p.chest(20,1,5,4,1);
  // 鐘樓
  const U=0,Z=-34;for(let y=0;y<=3;y++)p.box(U-5+(y>>1),y===0?0:0,Z-5+(y>>1),U+5-(y>>1),0,Z+5-(y>>1),SBRICK);for(const a of[-1,1])for(const c of[-1,1])p.box(U+a*4-(a>0?1:0),1,Z+c*4-(c>0?1:0),U+a*4+(a<0?1:0),10,Z+c*4+(c<0?1:0),S);for(let a=-4;a<=4;a++)for(let c=-4;c<=4;c++){const e=Math.max(Math.abs(a),Math.abs(c)),m=Math.min(Math.abs(a),Math.abs(c));if(e>=3&&m<=2)for(let y=6+Math.round(Math.sqrt(9-m*m));y<=11;y++)p(U+a,y,Z+c,S);p(U+a,12,Z+c,e===4?BXCO:S)}
  for(let y=13;y<=21;y++)p.disc(U,y,Z,3.3,(a,c)=>y===13||y===21?BXCO:(Math.abs(a)<=1||Math.abs(c)<=1)&&y<20?AIR:S,2.3);p(U,19,Z,BELL);p(U,20,Z,D);p.disc(U,21,Z,3.3,S);ratShell(p,U,21,Z,3.6,5,(a,c)=>a===0||c===0?L:S);p.disc(U,26,Z,1.3,BXCO);p.box(U,27,Z,U,30,Z,S);p.box(U-1,29,Z,U+1,29,Z,S)},
 blarn(p){// 布拉尼城堡：塔樓底 18.3×11.9、高約 27 公尺，屋頂和樓板早已不在
  const K=(u,y,w)=>{const h=hash(u,y,w);return h<.35?STONE:h<.6?COBBLE:h<.72?MOSSY:BXCO+2},H=23;
  for(let u=-10;u<=10;u++)for(let w=-7;w<=7;w++){p(u,0,w,COBBLE);for(let y=-4;y<0;y++)p(u,y,w,STONE)}
  for(let u=-9;u<=9;u++)for(let w=-6;w<=6;w++){const a=Math.abs(u),b=Math.abs(w),i=Math.min(9-a,6-b);if(i>=3){for(let y=1;y<=H+4;y++)p(u,y,w,AIR);for(const y of[7,14])if(i===3)p(u,y,w,BXWD+9);continue}
    for(let y=1;y<=H;y++){const s=9-a<6-b,t=s?w:u,wn=(t===0||!s&&a===4)&&(y>8&&y<12||y>15&&y<19||y>3&&y<6&&t===0);p(u,y,w,wn?(i===0?(y%3===0?GLASS:AIR):AIR):K(u,y,w))}}
  // 往外挑出的城垛：石牛腿之間留空，布拉尼石就在南面的缺口下
  for(let u=-10;u<=10;u++)for(let w=-7;w<=7;w++){const e=Math.max(Math.abs(u)-9,Math.abs(w)-6);if(e!==1)continue;const t=Math.abs(w)===7?u:w,q=ratM(t,3)===0;if(q){p(u,H-1,w,BXWA+1);p(u,H-2,w,BXST+1,Math.abs(w)===7?(w>0?3:2):(u>0?1:0))}p(u,H,w,q?BXWA+1:AIR);p(u,H+1,w,BXWA+0);p(u,H+2,w,ratM(t,4)<2?BXWA+1:AIR);if(ratM(t,4)<2)p(u,H+3,w,BXWA+1)}
  p.box(-1,H,7,1,H,7,AIR);p(0,H+1,7,BXCO+1);p(0,H,7,BXPN+1);p(-1,H,7,BXPN+1);p(1,H,7,BXPN+1);
  // 舊塔和圓形螺旋梯塔
  ratW4(p,-15,-8,-9,-2,-4,27,(t,y,s,e)=>y>0&&t===3&&(y%8===4||y%8===5)?AIR:s===2&&0?null:K(t+s*7,y,s));for(let u=-14;u<=-10;u++)for(let w=-7;w<=-3;w++){for(let y=1;y<=26;y++)p(u,y,w,AIR);p(u,0,w,COBBLE);p(u,H,w,SBRICK)}for(let t=0;t<=6;t+=2)for(const s of[-8,-2]){p(-15+t,28,s,STONE)}
  p.box(-10,1,-5,-6,3,-4,AIR);p.box(-14,1,-7,-14,H+1,-7,GLIFT);p(-14,0,-7,GOLDL);p.box(-9,H+1,-6,-9,H+3,-4,AIR);p(-10,4,-5,LANTERN);p(-12,H-1,-5,LANTERN);
  p.box(8,1,-1,12,4,1,AIR);p.box(-1,1,-3,1,4,-3,AIR);p(6,1,3,CAMPFIRE);for(const u of[-5,5])p(u,6,0,AIR);p(-6,5,-3,LANTERN);p(6,5,-3,LANTERN);p(-6,5,3,LANTERN);p(6,13,-3,LANTERN);p(-6,13,3,LANTERN);p.box(7,1,-1,9,3,1,AIR);
  for(let w=-2;w<=2;w++)for(let u=10;u<=14;u++)p(u,0,w,COBBLE);p.chest(-5,1,2,1,1);p.chest(7,H+1,4,3,2);
  // 旁邊的圓形瞭望塔
  for(let y=-6;y<=12;y++)p.disc(20,y,12,2.6,(a,c)=>y>3&&y%4===1&&a===0?AIR:K(a,y,c),y>0?1.6:-1);p.disc(20,12,12,2.6,STONE);for(let i=1;i<=3;i++)p.disc(20,12+i,12,2.6-i*.8,KWARA)}
};
/* 生物：花公雞（巴塞羅斯公雞是葡萄牙的幸運象徵）、莫赫懸崖上的海鸚 */
const RATSAY=['花公雞抬頭挺胸，叫了一聲：喔喔喔！','花公雞拍拍彩色的翅膀，好像在說「祝你好運」','花公雞繞著你走了一圈'];
Object.assign(MOBDEF,{
 ratgal:{name:'幸運花公雞',hp:10,w:.6,h:.9,speed:1.6,body:0x181418,drops:[],sound:[880,1180],use(mb){swing();mobSound(mb,1);mb.v.y=4;glowBurst(mb.p.x,mb.p.y+.9,mb.p.z,0xffd040,7,.7);toast(RATSAY[Math.random()*3|0]);return true},mk:({P2,m,mat,mats,pivot,legs,root})=>{const r=mat(0xd02020),y=mat(0xf0c030),b=mat(0x2a60c0),w=mat(0xf8f4e8);mats.push(r,y,b,w);boxM(.36,.36,.5,m,0,.5,0,root);for(const s of[-1,1]){boxM(.05,.24,.34,r,s*.2,.52,-.02,root);boxM(.03,.1,.1,y,s*.24,.54,-.02,root);const p=pivot(s*.1,.32,0);boxM(.06,.32,.06,y,0,-.16,0,p);legs.push(p)}[[r,.62],[y,.76],[b,.9]].forEach(([k,h],i)=>boxM(.1,.34,.12,k,0,h,-.26-i*.06,root));const h=pivot(0,.66,.2);P2.head=h;boxM(.2,.38,.2,m,0,.14,0,h);boxM(.08,.16,.26,r,0,.4,0,h);boxM(.08,.12,.08,r,0,.02,.13,h);boxM(.08,.07,.14,y,0,.18,.16,h);for(const s of[-1,1])boxM(.03,.07,.07,w,s*.11,.24,.05,h)}},
 ratpuf:{name:'海鸚',hp:8,w:.45,h:.7,speed:1.3,body:0x14161c,drops:[],sound:[260,210],use(mb){swing();mobSound(mb,1);mb.v.y=5;glowBurst(mb.p.x,mb.p.y+.7,mb.p.z,0xffa040,5,.6);toast('海鸚歪著頭看你，橘色的嘴巴一開一合');return true},mk:({P2,m,mat,mats,pivot,legs,root})=>{const w=mat(0xf6f6f2),o=mat(0xf07820),k=mat(0x3a4a60);mats.push(w,o,k);boxM(.32,.42,.3,m,0,.36,0,root);boxM(.26,.34,.06,w,0,.34,.15,root);for(const s of[-1,1]){boxM(.05,.3,.2,m,s*.19,.38,0,root);const p=pivot(s*.09,.15,0);boxM(.1,.05,.14,o,0,-.12,.03,p);boxM(.05,.14,.05,o,0,-.06,0,p);legs.push(p)}const h=pivot(0,.58,.02);P2.head=h;boxM(.26,.24,.24,m,0,.1,0,h);boxM(.27,.16,.16,w,0,.1,.06,h);boxM(.08,.14,.16,o,0,.08,.2,h);boxM(.085,.14,.05,k,0,.08,.13,h);for(const s of[-1,1])boxM(.02,.05,.05,m,s*.14,.13,.08,h)}}});
Object.assign(BCW,{ratgal:'真實比例葡萄牙的街上',ratpuf:'真實比例愛爾蘭的莫赫懸崖上'});TAPFRIEND.add('ratgal').add('ratpuf');
function ratSpawn(){const P1=P.p,n={};for(const m of mobs)n[m.type]=(n[m.type]||0)+1;const I=Math.abs(P1.z-ratI.Z)<Math.abs(P1.z-ratP.Z),W=I?ratI:ratP,A=Math.random()*6.283,r=16+Math.random()*22,x=Math.floor(P1.x+Math.cos(A)*r),z=Math.floor(P1.z+Math.sin(A)*r),u=x-THX,w=z-W.Z;if(!loadedAt(x,z)||Math.hypot(u,w)>W.R)return;const c=chunks.get(K(x>>4,z>>4)),y=c.hmap[(x&15)+(z&15)*CS];if(y<RATG||Math.abs(y-P1.y)>14||getBlock(x,y,z)!==AIR||getBlock(x,y+1,z)!==AIR)return;const b=getBlock(x,y-1,z);if(b===ROAD||b===ROADL||b===TERRA||b===KWARA||b===LEAVES||b===BXCO+2)return;
  const guy=()=>{if((n.villager||0)<8&&daylight>.2){const m=spawnMob('villager',x+.5,y+.05,z+.5);if(m){m.prof=PROFS[Math.random()*PROFS.length|0];m.home=[x+.5,y,z+.5]}}};
  if(I){const[,t]=ratIh(u,w);if(t===2||t===4)return;if(t===3)guy();else if(u<-250&&(n.ratpuf||0)<5&&Math.random()<.6)spawnMob('ratpuf',x+.5,y+.05,z+.5);else if(b===GRASS&&(n.sheep||0)<7)spawnMob('sheep',x+.5,y+.05,z+.5);return}
  if(Math.random()<.3&&(n.ratgal||0)<3)spawnMob('ratgal',x+.5,y+.05,z+.5);else if(b!==GRASS)guy()}
const ratI=thmAdd({k:'ireland1',real:1,H:256,n:'真實比例・愛爾蘭',sn:'愛爾蘭三葉草護照',d:'莫赫懸崖、巨人堤道和都柏林，1 格就是 1 公尺',in:'往西邊走就是 214 公尺高的懸崖',R:740,G:RATG,sp:[-296,-136,.6,.05],fr:[-290,-142],fb:BXCO+7,pad:5,col:ratIcol,trees:ratItrees,spawn:ratSpawn,
 onStamp(n,N){if(n>=N)achieve('ratirl')},
 marks:[{k:'moher',n:'莫赫懸崖與奧布萊恩塔',h:'懸崖比海面高 214 公尺，站在塔頂看大西洋',u:-296,w:-100,g:0,r:16,br:20,lod:2,a:[12,0]},
  {k:'cause',n:'巨人堤道',h:'四萬根玄武岩石柱一路走進海裡',u:200,w:-462,r:34,br:74,lod:2,a:[0,29]},
  {k:'blarn',n:'布拉尼城堡',h:'傳說親吻城垛上的布拉尼石，說話就會變得動聽',u:80,w:-160,g:20,r:16,br:26,lod:2,a:[13,0]},
  {k:'hapen',n:'半便士橋',h:'1816 年的白色鑄鐵橋，以前過橋要付半便士',u:215,w:100,r:14,br:28,lod:2,a:[0,27]},
  {k:'temple',n:'都柏林酒館街',h:'紅色的老酒館，裡面有吧台和小舞台',u:222,w:160,r:20,br:34,lod:2,a:[0,-3]},
  {k:'trinity',n:'三一學院長廳',h:'65 公尺長的圖書館，兩層書架一路排到拱頂',u:346,w:322,r:34,br:48,lod:2,a:[0,-14]}],
 zone:(u,w)=>{const t=ratIh(u,w)[1];return t===2?'大西洋':t===4?'利菲河':t===3?'都柏林':u<-150?'克萊爾郡・莫赫懸崖':w<-330?'安特里姆海岸':'愛爾蘭鄉間'},
 loot:()=>[[EMERALD,3,8,.7],[BREAD,1,3,.5],[GINGOT,2,6,.5],[IINGOT,2,6,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]],
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#b8d0e0',0,0,120,72);R('#2a5a88',0,48,120,24);R('#5a9a40',50,18,70,54);for(let i=0;i<9;i++)R(i&1?'#4a4844':'#6a6862',46+(i%3)*2,22+i*5,40-(i%3)*5,5);R('#5a9a40',44,18,76,5);R('#8a8a84',92,6,10,13);R('#a0a098',90,4,4,15);g.fillStyle='#fff';for(let i=0;i<5;i++)g.fillRect(8+i*8,58+(i%2)*4,6,1)}});
for(const m of ratI.marks){if(m.k==='moher')m.g=RATG+ratIh(m.u,m.w)[0];if(RATIB[m.k])m.build=RATIB[m.k]}
ACHV.push(['ratirl','翡翠之島','走遍真實比例愛爾蘭的每一個地標']);
