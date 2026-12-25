'use strict';
/* 真實比例：羅馬尼亞與巴爾幹。1 格 = 1 公尺，u 往東、w 往南。
   羅馬尼亞（romania1）：布加勒斯特議會宮正面 270 公尺、高 84（只做正面這一段）；錫吉什瓦拉鐘樓 64；佩萊什城堡、胡內多拉城堡的尺寸是估的。
   巴爾幹（balkan1）：涅夫斯基大教堂 73×52、鐘樓 53；里拉修道院的石塔 23；科托爾山上的要塞離海約 268。
   景點之間的距離比實際短很多 */
function rbkLine(p,a,b,k){const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])*1.2));for(let i=0;i<=n;i++){const q=i/n;p(a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q,a[2]+(b[2]-a[2])*q,k)}}
function rbkPalm(p,u,w,H=8,y=0){for(let i=1;i<=H;i++)p(u,y+i,w,BXWD+24);for(let k=0;k<8;k++)for(let q=1;q<=4;q++)p(u+Math.round(Math.cos(k*.785)*q),y+H+(q<3?1:q<4?0:-1),w+Math.round(Math.sin(k*.785)*q),LEAVES);p(u,y+H+1,w,LEAVES)}
const rbkMd=(a,n)=>((a%n)+n)%n;
const rbkLoot=()=>[[GINGOT,2,7,.6],[EMERALD,3,8,.6],[BREAD,2,4,.5],[PEARL,1,2,.35],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]];
function rbkBr(put,u,Y,w,H,R,k,lf){for(let y=1;y<=H;y++)put(u,Y+y,w,k,1);for(let y=-1;y<=2;y++)for(let a=-R;a<=R;a++)for(let c=-R;c<=R;c++){const d=Math.hypot(a,c)+Math.abs(y-.5)*.7;if(d<=R-.1&&(d<R-1||hash(u+a,y,w+c)<.8))put(u+a,Y+H+y,w+c,lf)}}
const RBKG=12;
function rbkRev(p,U,Y,W,H,rf,m){for(let y=0;y<=H;y++){const q=rf(y);if(q<0)continue;const lo=Math.min(q,Math.max(0,y<H?rf(y+1):0))-1.2,M=Math.ceil(q);for(let a=-M;a<=M;a++)for(let c=-M;c<=M;c++){const d=Math.hypot(a,c);if(d<=q+.3&&d>lo)p(U+a,Y+y,W+c,m(Math.atan2(c,a),y,d))}}}
function rbkBox(p,u0,w0,u1,w1,H,f){for(let u=u0;u<=u1;u++)for(let w=w0;w<=w1;w++){const a=u===u0||u===u1,c=w===w0||w===w1;if(!a&&!c)continue;for(let y=1;y<=H;y++){const k=f(a?w-w0:u-u0,y,a?(u===u0?3:1):(w===w0?0:2),a&&c);if(k!=null)p(u,y,w,k)}}}
function rbkHf(p,u0,w0,u1,w1,f,mat){for(let u=u0;u<=u1;u++)for(let w=w0;w<=w1;w++){const y=f(u,w);if(y<0)continue;const n=Math.min(f(u+1,w),f(u-1,w),f(u,w+1),f(u,w-1));for(let v=Math.min(y,Math.max(1,n+1));v<=y;v++)p(u,v,w,mat(u,v,w))}}
const rbkLamp=(p,u,w,y=0)=>{p.box(u,y+1,w,u,y+4,w,BXPN+1);p(u,y+5,w,GLOW)};

const rbkSm=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
const rbkAt=(T,u,w,x)=>T.marks.some(m=>Math.hypot(u-m.u,w-m.w)<=m.r+x);
/* 市區的高樓街廓 */
function rbkCity(u,w,set,G,T,Z,z,lo,hi){const bu=rbkMd(u+4,58),bw=rbkMd(w,54);if(bu>=44||bw>=42){set(G,bu===44||bu===57||bw===42||bw===53?BXCO+2:bu===51&&bw<42&&(w&3)<2||bw===47&&bu<44&&(u&3)<2?BXCO:ROAD);return}
  const a=u-bu,c=w-bw,n=hash(a,51,c);if([[a,c],[a+43,c],[a,c+41],[a+43,c+41]].some(([e,f])=>rbkAt(T,e,f,2)||Z(e,f)!==z)){set(G,(u+w)%5===0?BXCO+2:BXCO+1);return}
  const H=lo+(n*n*(hi-lo)|0),m=2+(n*31|0)%4,x=Math.min(bu-m,43-m-bu),q=Math.min(bw-m,41-m-bw);if(x<0||q<0){set(G,BXCO+1);return}const s=n*97%1,sb=H*(.55+s*.3)|0,i=Math.min(x,q),K=[TGLS,GLASS,GLASS,BXCO+1][s*4|0],V=[BXCO,BXCO+1,SANDSTONE,BXCO+2,BRICK][n*53%5|0],L=x<q?bw:bu,top=i<5&&s>.3?sb:H;set(G,BXCO+1);
  if(i===0)for(let y=1;y<=top;y++)set(G+y,y<5?(L%4===0?V:GLASS):L%(s<.5?4:3)===0||y%4===0?V:hash(u>>1,y>>2,w>>1)<.1?LITW:K);else if(i===5&&s>.3)for(let y=sb;y<=H;y++)set(G+y,L%4===0||y%4===0?V:K);set(G+top,i<2?V:BXCO+2)}
function rbkPin(put,u,Y,w,H){for(let y=1;y<=H;y++)put(u,Y+y,w,BXWD+8,1);for(let y=3;y<=H+1;y++){const r=Math.max(0,Math.round((H+1-y)/H*3.2+((y&1)?.6:-.4)));for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++)if(Math.hypot(a,c)<=r+.2&&(a||c||y>H))put(u+a,Y+y,w+c,PINE)}}
/* 四坡屋頂：從邊往中間升，sl 是坡度、mx 是最高；gb 是 1 時東西兩端做山牆 */
function rbkRf(p,u0,w0,u1,w1,Y,sl,mx,k,gb,wk){const f=(u,w)=>Math.min(mx,Math.round(Math.min(w-w0,w1-w,gb?1e3:Math.min(u-u0,u1-u))*sl));for(let u=u0;u<=u1;u++)for(let w=w0;w<=w1;w++){const y=f(u,w),i=Math.min(w-w0,w1-w,gb?1e3:Math.min(u-u0,u1-u)),b=i?Math.min(mx,Math.round((i-1)*sl))+1:0;for(let v=Math.min(b,y);v<=y;v++)p(u,Y+v,w,k);if(gb&&(u===u0+1||u===u1-1))for(let v=0;v<Math.min(b,y);v++)p(u,Y+v,w,wk)}}
/* 尖塔：方形底，越往上越細 */
function rbkSp(p,U,W,Y,r,H,k){for(let y=0;y<=H;y++){const q=Math.round(r*(1-y/H)),b=Math.max(0,Math.round(r*(1-(y+1)/H)));for(let a=-q;a<=q;a++)for(let c=-q;c<=q;c++)if(Math.max(Math.abs(a),Math.abs(c))>=b)p(U+a,Y+y,W+c,k)}}
/* 街屋：f 是門朝的方向（2 南、0 北），屋裡是空的 */
function rbkHs(p,u,w,W,D,H,k,rk,f=2){const m=W>>1;rbkBox(p,u,w,u+W-1,w+D-1,H,(t,y,s,c)=>s===f&&t===m&&y<3?AIR:c?k:s%2===0&&y%4>1&&y%4<4&&y<H&&t%3===1&&t!==m?GLASS:s%2===0&&y>4&&y%4===2&&t===m?GLASS:k);for(let a=1;a<W-1;a++)for(let c=1;c<D-1;c++){p(u+a,0,w+c,BXWD+1);for(let y=1;y<=3;y++)p(u+a,y,w+c,AIR);p(u+a,4,w+c,BXWD+1)}p(u+m,3,w+(D>>1),LANTERN);rbkRf(p,u-1,w-1,u+W,w+D,H+1,.9,12,rk,1,k)}
const rbkSeg=(P,u,w)=>{let m=1e9;for(let i=0;i+1<P.length;i++){const[a,b]=P[i],[c,d]=P[i+1],X=c-a,Z=d-b,t=Math.max(0,Math.min(1,((u-a)*X+(w-b)*Z)/(X*X+Z*Z)));m=Math.min(m,Math.hypot(u-a-t*X,w-b-t*Z))}return m};
/* 平緩的丘陵：靠近地標、城區、道路就變平，世界邊緣變高 */
function rbkHl(T,u,w,cz,A){let k=cz(u,w);for(const m of T.marks)k=Math.min(k,(Math.hypot(u-m.u,w-m.w)-m.r-5)/70);if(k<=0)return 0;const e=rbkSm((Math.hypot(u,w)-560)/280);return Math.max(0,Math.round(rbkSm(k)*(9+6*Math.sin(u/57)*Math.sin(w/49)+5*Math.sin(u/29+w/37)+e*A*(.7+.3*Math.sin(u/61+w/83)+.12*Math.sin(u/19)*Math.sin(w/23)))))}

/* ==================== 第一個世界：羅馬尼亞 ==================== */
const RBKR1=[[[0,-240],[0,60],[-60,120]],[[0,60],[330,60]],[[-60,120],[-430,20]],[[-60,120],[-360,480]],[[-60,120],[230,400]]];
const rbkCz1=(u,w)=>Math.max((Math.abs(u)-250)/60,(w+195)/60,-1);
function rbkZ1(u,w){if(Math.abs(u)<250&&w<-195&&w>-620)return Math.abs(u)<158&&w>-452&&w<-268||Math.abs(u)<16&&w>-300?1:2;return 0}
const rbkH1=(u,w)=>rbkHl(rbkT1,u,w,rbkCz1,84);
function rbkCol1(u,w,set){set(0,BEDROCK);const G=RBKG,t=rbkZ1(u,w);for(let y=1;y<G;y++)set(y,y>G-3?DIRT:STONE);if(t===1){const a=Math.abs(u);set(G,a<16&&w>-268?(a<4?GRASS:a<13?ROAD:BXCO+1):(rbkMd(u,8)===0||rbkMd(w,8)===0)?BXCO+2:BXCO+1);return}if(t===2){rbkCity(u,w,set,G,rbkT1,rbkZ1,2,12,42);return}
  const h=rbkH1(u,w);let r=9;if(!rbkAt(rbkT1,u,w,0))for(const P of RBKR1)r=Math.min(r,rbkSeg(P,u,w));for(let y=0;y<=h;y++)set(G+y,y===h?(r<3?BXCO+1:r<4?COBBLE:h>86?SNOWB:h>66&&hash(u,2,w)<.6?STONE:GRASS):y>h-3?DIRT:STONE)}
function rbkTr1(u,w,put){if(rbkZ1(u,w)||rbkAt(rbkT1,u,w,4))return;const r=hash(u,11,w),h=rbkH1(u,w);if(h>70||r>.03&&r<.96)return;for(const P of RBKR1)if(rbkSeg(P,u,w)<6)return;if(r>=.96){put(u,RBKG+h+1,w,r>.994?FLOWER_R:TALLGRASS);return}const d=Math.hypot(u,w),n=.004+.02*rbkSm((d-430)/200)+.012*rbkSm((-280-u)/90)*(w<200?1:0);if(r<n)r<n*.3?rbkBr(put,u,RBKG+h,w,6,3,LOG,LEAVES):rbkPin(put,u,RBKG+h,w,10+(hash(u,5,w)*7|0))}

/* ---- 議會宮 ---- 正面寬 270 公尺、高 84 公尺；真的深 240 公尺，這裡只做前面 60 公尺 */
function rbkPar(p){const W=CALCITE,A=BXCO,wf=(h0,k)=>(t,y,f,c)=>{const n=rbkMd(t,6),z=rbkMd(y+h0,9);if(c||z===0||z===8)return W;if(n===0)return W;if(n===1||n===5)return A;return z>1&&z<7&&(z<6||n===3)?(z===2?BXPN+1:GLASS):A};const tier=(x,z0,z1,y0,y1)=>{rbkBox((u,y,w,k)=>p(u,y0+y,w,k),-x,z0,x,z1,y1-y0,(t,y,f,c)=>y0===0&&f===2&&Math.abs(t-x)<8&&y<13?null:wf(0)(t-x,y,f,c));for(let u=-x;u<=x;u++)for(let w=z0;w<=z1;w++){p(u,y1,w,BXCO+1);if(u===-x||u===x||w===z0||w===z1){p(u,y1+1,w,rbkMd(u+w,3)===0?W:BXPN+1)}}};
  tier(135,-30,24,0,36);tier(98,-30,16,36,54);tier(64,-28,9,54,72);tier(42,-24,3,72,84);
  // 中間突出的柱廊與兩側角樓
  for(let u=-40;u<=40;u++)for(let w=25;w<=30;w++){p(u,0,w,W);const m=rbkMd(u,8);for(const y of[15,16,36,37])p(u,y,w,y===37&&w<30?BXCO+1:W);if(w>28&&(m===0||m===1))for(let y=1;y<36;y++)p(u,y,w,W);if(w===30&&m>1){p(u,17,w,BXPN+1);const h=Math.abs(m-4.5);p(u,14,w,W);if(h>2)p(u,13,w,W);p(u,35,w,W);if(h>2)p(u,34,w,W)}}
  for(const s of[-1,1])for(const[x,z,y0]of[[128,24,36],[91,16,54]]){for(let a=-7;a<=7;a++)for(let c=-6;c<=0;c++){const e=Math.abs(a)===7||c===-6||c===0;for(let y=1;y<=7;y++)if(e)p(s*x+a,y0+y,z+c,rbkMd(a,4)===3||y===7?W:y>1&&y<6?GLASS:A);p(s*x+a,y0+7,z+c,W)}}
  // 大廳：大理石地板、紅地毯、柱子和水晶燈
  for(let u=-32;u<=32;u++)for(let w=-22;w<=24;w++){const e=Math.abs(u)===32||w===-22;for(let y=1;y<=17;y++)if(e)p(u,y,w,rbkMd(u+w,8)===0?SANDSTONE:y>13?W:A);p(u,0,w,Math.abs(u)<3?BXCO+4:(u+w)&1?W:rbkMd(u,6)<3?TERRA+1:BXCO+1);p(u,18,w,rbkMd(u,8)===0||rbkMd(w,8)===0?SANDSTONE:A)}for(let u=-7;u<=7;u++)for(let y=1;y<=12;y++)p(u,y,24,y>8&&Math.hypot(u,y-6)>7?W:Math.abs(u)===3||Math.abs(u)===7||y===7?W:y<7?AIR:GLASS);
  for(const s of[-1,1])for(let w=-16;w<=20;w+=9){for(const u of[14,26])p.box(s*u,1,w,s*u+s,17,w+1,W);p.box(s*20,14,w,s*20,17,w,CHAIN);p.disc(s*20,13,w,2,GLOW,1);p(s*20,13,w,GLOW)}for(const w of[-10,8]){p.box(0,14,w,0,17,w,CHAIN);p.disc(0,13,w,3,GLOW,2);p.disc(0,12,w,1.5,GLOW)}for(let i=0;i<5;i++)p.box(-9,1,-21+i,9,5-i,-21+i,i<4?W:W);p.chest(12,1,-12,4,2);p.chest(-29,1,6,1,1);
  // 正面的台階、旗桿、草坪和噴泉
  for(let i=0;i<3;i++)p.box(-42,0,31+i,42,0,31+i,W);for(const s of[-1,1]){for(let u=50;u<=120;u++)for(let w=34;w<=70;w++)if(Math.hypot(u,w)<136)p(s*u,0,w,GRASS);for(const x of[56,70,84,98,112])rbkBr((u,y,w,k)=>p(u,y,w,k),s*x,0,40,5,3,LOG,LEAVES);p.disc(s*32,1,58,8,W,7);p.disc(s*32,0,58,7,WATER);p.disc(s*32,1,58,7,WATER);p.box(s*32,1,58,s*32,5,58,WATER);for(const x of[46,20])rbkLamp(p,s*x,38);p.box(s*12,1,36,s*12,14,36,BXCO+1);for(let a=1;a<=6;a++)for(let y=11;y<=14;y++)p(s*12+a,y,36,a<3?BXCO+9:a<5?BXCO+6:BXCO+4)}}

/* ---- 佩萊什城堡 ---- 山谷裡的新文藝復興城堡；中央塔約 66 公尺（憑記憶），其他尺寸是估的 */
function rbkPel(p){const S=SANDSTONE,T=BXCO,D=BXWD+9,R=BXCO+2;for(let u=-56;u<=56;u++)for(let w=-50;w<=56;w++)if(Math.hypot(u,w)<58){const pa=w>14&&(Math.abs(u)<5||w<20||Math.abs(w-38)<2);p(u,0,w,pa?BXCO+1:GRASS)}
  const half=(b)=>(t,y,f,c)=>{const m=rbkMd(t,4);if(y<=b)return c||y===b?S:m===2&&y%5>1&&y%5<5&&y>1?GLASS:y%5===1&&m!==2?S:BXCO+1;if(c)return D;const v=(y-b)%5;return v===0||m===0?D:m===2&&(v===2||v===3)?GLASS:(t+v)%8===5?D:T};
  const blk=(u0,w0,u1,w1,H,b,sl,mx,door)=>{rbkBox(p,u0,w0,u1,w1,H,(t,y,f,c)=>f===2&&door&&Math.abs(t+u0)<2&&y<5?AIR:half(b)(t,y,f,c));rbkRf(p,u0-1,w0-1,u1+1,w1+1,H+1,sl,mx,R);for(let u=u0+5;u<u1-3;u+=7){const y=H+2;p.box(u-1,y,w1-1,u+1,y+3,w1,T);p(u,y+1,w1,GLASS);p(u,y+2,w1,GLASS);p.box(u-1,y+4,w1-2,u+1,y+4,w1,R);p(u,y+5,w1,R)}};
  blk(-34,-14,-10,12,15,10,1.3,14);blk(12,-16,34,10,17,10,1.3,14);blk(-12,-12,13,14,20,10,1.4,16,1);
  // 塔樓
  const tw=(U,W,r,H,sh,b)=>{for(let y=1;y<=H;y++)for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++){const m=Math.max(Math.abs(a),Math.abs(c)),n=Math.min(Math.abs(a),Math.abs(c));if(m===r)p(U+a,y,W+c,n===r?S:y>b?(y%4===0||n===r-1?D:n<2&&y%4===2?GLASS:T):y%8===0?S:n===0&&y%8>2&&y%8<6?GLASS:BXCO+1)}for(let a=-r-1;a<=r+1;a++)for(let c=-r-1;c<=r+1;c++)p(U+a,H+1,W+c,D);rbkSp(p,U,W,H+2,r+1,sh,R);p(U,H+sh+3,W,GOLDL)};
  tw(4,-6,4,42,21,32);tw(-34,12,3,22,14,14);tw(34,-16,4,28,16,20);tw(14,12,2,24,13,16);tw(-14,-14,3,28,14,20);
  for(let y=1;y<=22;y++)p.disc(34,y,12,4,(a,c)=>Math.hypot(a,c)<2.8?AIR:y%6===0?S:y%6>2&&(a===0||c===0)?GLASS:T,2.8);rbkRev(p,34,23,12,13,y=>5-y*.37,()=>R);
  // 門廳：深色木雕、紅地毯
  for(let u=-11;u<=12;u++)for(let w=-11;w<=13;w++){p(u,0,w,Math.abs(u)<2?BXCO+4:BXWD+9);for(let y=1;y<=8;y++)p(u,y,w,(u===-11||u===12)&&y<6?BXWD+9:AIR);p(u,9,w,rbkMd(u,4)&&rbkMd(w,4)?SGLASS+(u+w&3):BXWD+9)}p.box(0,7,0,0,8,0,CHAIN);p.disc(0,6,0,2,GLOW,1);for(const s of[-1,1]){p.box(s*8,1,-10,s*8+1,5,-10,BOOKSH);p.box(s*7,1,2,s*7,1,6,BXWD+17)}for(let i=0;i<5;i++)p.box(-3,1,-6-i,3,1+i,-6-i,BXWD+9);p.chest(9,1,-6,0,2);
  // 露台花園
  for(const s of[-1,1]){for(let u=8;u<=34;u++){p(s*u,1,24,rbkMd(u,3)===0?S:BXPN+1);if(u%5===0)p(s*u,1,34,LEAVES)}for(const[a,c]of[[12,28],[24,28],[12,44],[24,44]]){p(s*a,1,c,S);p(s*a,2,c,BXCO);p(s*a,3,c,BXCO)}for(let u=8;u<=28;u++)for(let w=31;w<=35;w++)if(u===8||u===28||w===31||w===35)p(s*u,1,w,LEAVES);else p(s*u,1,w,(u+w)%3?FLOWER_R:FLOWER_B);rbkLamp(p,s*6,22);rbkLamp(p,s*6,48)}p.chest(-30,1,40,1,1)}

/* ---- 錫吉什瓦拉 ---- 鐘樓 64 公尺：塔身 30、彩瓦屋頂 34；城牆和彩色街屋是示意 */
function rbkSig(p){const K=[BXCO+6,BXCO+8,BXCO+5,BXCO+7,BXCO+11,SANDSTONE,TERRA+2,BXCO+1];for(let u=-58;u<=58;u++)for(let w=-58;w<=58;w++){const d=Math.hypot(u,w);if(d<62)p(u,0,w,d>52?GRASS:(u*3+w*5&3)?COBBLE:BXCO+2);if(d>=49&&d<51&&!(Math.abs(u)<9&&w>0)&&!(Math.abs(w)<3&&u<0))for(let y=1;y<=(rbkMd(Math.round(Math.atan2(w,u)*50),4)<2?8:7);y++)p(u,y,w,hash(u,y,w)<.5?COBBLE:SBRICK)}
  for(let i=0;i<7;i++){const g=-2.75+i*.72;if(Math.abs(Math.sin(g))<.12&&Math.cos(g)<0)continue;const U=Math.round(Math.cos(g)*50),W=Math.round(Math.sin(g)*50);for(let y=1;y<=13;y++)for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++)if(Math.max(Math.abs(a),Math.abs(c))===3)p(U+a,y,W+c,y===10&&!(a&&c)?GLASS:y>11?BXWD+9:hash(U+a,y,W+c)<.4?COBBLE:SANDSTONE);rbkSp(p,U,W,14,4,9,TERRA)}
  // 鐘樓：下面是城門通道
  const X=0,Z=44;for(let y=1;y<=30;y++)for(let a=-7;a<=7;a++)for(let c=-5;c<=5;c++){const e=Math.abs(a)===7||Math.abs(c)===5;if(!e){if(y===8||y===24)p(a,y,Z+c,BXWD+1);continue}let k=Math.abs(a)===7&&Math.abs(c)===5?SBRICK:y<9?(hash(a,y,c)<.5?COBBLE:SBRICK):BXCO+6;if(Math.abs(c)===5){if(Math.abs(a)<3&&y<(Math.abs(a)<2?7:6))k=AIR;const q=Math.hypot(a,y-20);if(q<4.4)k=q>3.4?BXCO+9:(a===0&&y>=20&&y<23||y===20&&a>0&&a<3)?BXCO+3:BXCO}if(y>24&&y<30&&(a+c)%3===0&&Math.abs(a)<7)k=BXWD+9;if(y>25&&y<29&&(a+c)%3===1)k=AIR;p(a,y,Z+c,k)}for(let a=-8;a<=8;a++)for(let c=-6;c<=6;c++)p(a,30,Z+c,BXWD+9);
  const tile=(u,y,w)=>[TERRA,BXCO+7,TERRA,BXCO+6][rbkMd(u+w+y,8)>>1];for(let y=0;y<=31;y++){const t=y<11?1-y*.055:y<17?.36:y<21?.44-(y-17)*.05:Math.max(0,.24*(1-(y-21)/11)),A=Math.round(8*t),C=Math.round(6*t);for(let a=-A;a<=A;a++)for(let c=-C;c<=C;c++)if(Math.abs(a)>=A-1||Math.abs(c)>=C-1)p(a,31+y,Z+c,y>=11&&y<17&&Math.abs(a)!==A?GLASS:tile(a,y,c))}p(0,63,Z,GOLDL);p(0,64,Z,GOLDL);for(const s of[-1,1])for(const t of[-1,1]){p.box(s*7-1,31,Z+t*5-1,s*7+1,33,Z+t*5+1,BXCO+6);rbkSp(p,s*7,Z+t*5,34,2,8,TERRA)}
  // 彩色街屋：四排，中間是廣場
  let n=0;for(const[w,f]of[[-38,2],[-22,0],[6,2],[20,0]])for(let u=-38;u<=32;u+=9){if([[u,w],[u+8,w],[u,w+11],[u+8,w+11]].some(([a,c])=>Math.hypot(a,c)>45)||Math.abs(u+4)<6)continue;const q=hash(u,w,3);rbkHs(p,u,w,8,10,q<.5?8:9,K[(n++*3+(q*3|0))%8],q<.6?TERRA:BRICK,f)}
  // 廣場的井和攤位
  p.disc(0,1,-4,2.4,COBBLE,1.4);p.disc(0,0,-4,1.4,WATER);for(const s of[-1,1]){p.box(s*2,2,-4,s*2,4,-4,BXWD+9);p(s*20,1,-4,BARREL);p(s*24,1,-4,DTAB)}p.box(-2,5,-4,2,5,-4,BXWD+9);
  // 有頂蓋的學生階梯入口（示意）
  for(let w=-46;w<=-40;w++){p(-3,1,w,BXWD+9);p(3,1,w,BXWD+9);p.box(-3,4,w,3,4,w,BXWD+9);if(w%3===0)for(const s of[-3,3])p.box(s,1,w,s,3,w,BXWD+9)}for(const[a,c]of[[-6,-10],[6,-10],[-10,2],[10,2],[-5,30],[5,30]])rbkLamp(p,a,c);p.chest(0,1,-44,5,2);p.chest(28,1,-6,0,1)}

/* ---- 胡內多拉城堡 ---- 又叫科爾文城堡：長木橋、尖塔與紅瓦（尺寸是估的） */
function rbkCor(p){const S=(u,y,w)=>hash(u,y,w)<.35?COBBLE:hash(u,y+7,w)<.5?BXCO+1:SBRICK,R=TERRA;for(let u=-62;u<=62;u++)for(let w=-62;w<=62;w++){const d=Math.hypot(u*.95,w);if(d>=64)continue;const y=d<33?0:d<44?-9:Math.min(0,-9+Math.round((d-44)*.9));if(y<0)for(let v=y+1;v<=0;v++)p(u,v,w,AIR);p(u,y,w,y===-9?(d>36&&d<42?WATER:COBBLE):y===0?(d<33?COBBLE:Math.abs(u)<3?BXCO+1:GRASS):GRASS);if(d>=31&&d<33)for(let v=-9;v<0;v++)p(u,v,w,S(u,v,w));if(d>=31.5&&d<33&&!(Math.abs(u)<2&&w>0))for(let v=1;v<=12;v++)p(u,v,w,v===12&&(u+w&1)?AIR:S(u,v,w))}
  // 有石橋墩的長木橋
  for(let w=30;w<=56;w++){for(let u=-2;u<=2;u++){p(u,0,w,BXWD+1);p.box(u,1,w,u,4,w,AIR)}for(const s of[-3,3]){p(s,0,w,BXWD+9);p(s,1,w,BXPN+1)}if(w%7===0&&w<54){p.box(-2,-8,w-1,2,-1,w+1,SBRICK)}}
  // 門塔
  for(let y=1;y<=26;y++)for(let a=-6;a<=6;a++)for(let c=-5;c<=5;c++){const e=Math.abs(a)===6||Math.abs(c)===5,w=28+c;if(!e){if(y<=7)p(a,y,w,AIR);else if(y===8)p(a,y,w,BXWD+1);continue}p(a,y,w,Math.abs(a)<2&&Math.abs(c)===5&&y<6?AIR:y>22&&(a+c)%3===0?AIR:y%8===5&&(a===0||Math.abs(a)===3||c===0)&&y>8?GLASS:S(a,y,w))}for(let y=1;y<=6;y++)for(const s of[-2,2])p(s,y,33,BXCO+1);rbkRf(p,-7,22,7,34,27,1.9,14,R);p(0,41,28,GOLDL);
  // 東側的騎士大廳：一排小尖塔和陽台
  rbkBox(p,12,-22,28,14,18,(t,y,f,c)=>f===3&&Math.abs(t-20)<2&&y<5?AIR:c?BXCO+1:y%6>2&&y%6<6&&rbkMd(t,5)===2?GLASS:f===3&&y===9?SANDSTONE:S(t,y,f));for(let u=13;u<28;u++)for(let w=-21;w<14;w++){p(u,0,w,(u+w)&1?TERRA+2:BXCO+1);for(let y=1;y<9;y++)p(u,y,w,AIR);p(u,9,w,BXWD+1)}rbkRf(p,11,-23,29,15,19,1.7,15,R);for(let w=-18;w<=10;w+=7){p.box(11,14,w-1,12,22,w+1,BXCO+1);p(11,18,w,GLASS);rbkSp(p,11,w,23,2,9,R);p.box(20,1,w,20,8,w,BXCO+12);p(20,7,w+1,GLOW)}p.box(16,1,-14,16,1,6,BXWD+9);p.box(24,1,-14,24,1,6,BXWD+9);p.chest(24,1,-19,5,2);
  // 西側禮拜堂與圓塔
  rbkBox(p,-27,-12,-13,12,13,(t,y,f,c)=>f===1&&Math.abs(t-12)<2&&y<5?AIR:c?BXCO+1:y>3&&y<11&&rbkMd(t,5)===2?SGLASS+(t&3):S(t,y,f));rbkRf(p,-28,-13,-12,13,14,1.6,12,R);for(const[U,W,r,H,h]of[[-22,20,5,24,15],[-24,-20,6,28,17],[4,-28,5,30,16],[24,22,5,20,13]]){for(let y=-8;y<=H;y++)p.disc(U,y,W,r,(a,c)=>y===H?BXWD+1:rbkMd(Math.round(Math.atan2(c,a)*4),6)===0&&y%7>3&&y>4?GLASS:(U===-22&&y>4)?((Math.round(Math.atan2(c,a)*6)+y>>1)&1?BXCO+4:BXCO+1):S(U+a,y,W+c),y===H?0:r-1.3);rbkRev(p,U,H+1,W,h,y=>(r+1)*(1-y/h),()=>R);p(U,H+h+2,W,GOLDL)}
  p.disc(0,1,0,2.4,SBRICK,1.4);p.disc(0,0,0,1.4,WATER);p.box(-2,2,0,-2,4,0,BXWD+9);p.box(2,2,0,2,4,0,BXWD+9);p.box(-2,5,0,2,5,0,BXWD+9);for(const[a,c]of[[-8,14],[8,14],[-8,-14],[8,-14]])rbkLamp(p,a,c);p.chest(-8,1,-20,1,1)}

/* ---- 歡樂墓園 ---- 瑟彭察村：藍色木十字，畫著每個人的一生；大小是估的 */
function rbkSap(p){for(let u=-44;u<=44;u++)for(let w=-46;w<=46;w++)if(Math.hypot(u,w)<50){const pa=Math.abs(u)<3||Math.abs(w-20)<2&&Math.abs(u)<34||Math.abs(w+22)<2&&Math.abs(u)<34;p(u,0,w,pa?BXCO+1:GRASS)}
  const C=[BXCO+4,BXCO+6,BXCO+7,BXCO,BXCO+11,BXCO+5];for(let u=-33;u<=33;u+=4)for(let w=-38;w<=38;w+=4){if(Math.abs(u)<12&&w>-20&&w<19||Math.abs(u)<5||Math.abs(w-20)<3||Math.abs(w+22)<3||Math.hypot(u,w)>43)continue;p(u,1,w,BXCO+9);p(u,2,w,C[hash(u,1,w)*6|0]);p.box(u-1,3,w,u+1,3,w,BXCO+9);p(u,4,w,BXCO+9);if(hash(u,2,w)<.7)p(u,1,w+1,hash(u,3,w)<.5?FLOWER_R:FLOWER_B)}
  // 教堂
  rbkBox(p,-6,-14,6,12,9,(t,y,f,c)=>f===2&&Math.abs(t-6)<2&&y<4?AIR:c?SANDSTONE:f%2&&y>3&&y<8&&rbkMd(t,5)===2?SGLASS+(t&3):y===9?BXCO+9:BXCO);for(let u=-5;u<=5;u++)for(let w=-13;w<=11;w++)p(u,0,w,Math.abs(u)<1?BXCO+4:BXWD+1);rbkRf(p,-7,-15,7,13,10,1.3,9,TERRA);for(let y=1;y<=22;y++)for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++)if(Math.max(Math.abs(a),Math.abs(c))===3)p(a,y,14+c,Math.abs(a)<2&&y<4?AIR:Math.abs(a)===3&&Math.abs(c)===3?SANDSTONE:y>16&&y<21&&Math.min(Math.abs(a),Math.abs(c))<2?AIR:y%8===0?BXCO+9:BXCO);p(0,19,14,BELL);p(0,20,14,BXWD+1);p.box(-2,21,12,2,21,16,BXWD+1);for(let y=0;y<=18;y++){const r=Math.round(4*(1-y/18));for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++)if(Math.max(Math.abs(a),Math.abs(c))>=r-1)p(a,23+y,14+c,[BXCO+4,BXCO+6,BXCO+7,BXCO+9][rbkMd(a+c+y,8)>>1])}for(const s of[-1,1])for(const t of[-1,1])rbkSp(p,s*4,14+t*4,22,1,5,BXCO+4);
  for(let w=-8;w<=6;w+=2)for(const s of[-1,1])p.box(s*2,1,w,s*4,1,w,BXWD+9);for(let u=-5;u<=5;u++)for(let y=1;y<=5;y++)if(Math.abs(u)>0||y>3)p(u,y,-11,y===3||u%2===0?GOLDL:BXCO+9);p(0,8,0,GLOW);p(0,8,-7,GLOW);p.chest(4,1,8,0,1);
  // 馬拉穆列什木門
  for(const s of[-3,3])p.box(s,1,44,s,6,44,BXWD+9);p.box(-4,6,44,4,6,44,BXWD+9);rbkRf(p,-5,42,5,46,7,1,3,BXWD+1);for(let u=-34;u<=34;u++)if(Math.abs(u)>3&&Math.hypot(u,38)<49)p(u,1,42,FENCE);p.chest(-30,1,21,1,1)}

const RBKB1={parl:rbkPar,pele:rbkPel,sigh:rbkSig,corv:rbkCor,sapa:rbkSap};
const rbkT1=thmAdd({k:'romania1',real:1,H:144,n:'真實比例・羅馬尼亞',sn:'喀爾巴阡山車票',d:'1 格就是 1 公尺：正面 270 公尺寬的議會宮、64 公尺高的錫吉什瓦拉鐘樓，還有兩座森林裡的城堡（距離縮短了）',in:'松林後面露出一排尖塔',R:900,G:RBKG,sp:[0,-215,0,.12],fr:[8,-215],fb:BXCO+9,pad:5,col:rbkCol1,trees:rbkTr1,
 marks:[{k:'parl',n:'議會宮',h:'正面寬 270 公尺、高 84 公尺，走進大廳看水晶燈',u:0,w:-380,r:90,br:142,nf:1,lod:2,a:[0,60]},{k:'pele',n:'佩萊什城堡',h:'森林裡的木桁架城堡，有好多尖塔',u:-480,w:-20,r:58,br:64,nf:1,lod:2,a:[0,46]},{k:'sigh',n:'錫吉什瓦拉老城',h:'從 64 公尺高的鐘樓底下走進彩色老城',u:390,w:60,r:62,br:68,nf:1,lod:2,a:[0,56]},{k:'corv',n:'胡內多拉城堡',h:'走過護城河上的長木橋',u:-400,w:480,r:62,br:68,nf:1,lod:2,a:[0,59]},{k:'sapa',n:'歡樂墓園',h:'藍色木十字用圖畫和詩記住每個人的一生，請輕聲慢走',u:260,w:460,r:50,br:58,nf:1,lod:2,a:[0,40]}],
 zone:(u,w)=>rbkZ1(u,w)?'布加勒斯特':u<-200&&w<200?'錫納亞森林':u>200&&w<220?'錫吉什瓦拉':w>300&&u<-150?'胡內多拉':w>300&&u>100?'瑟彭察村':'喀爾巴阡山腳',loot:rbkLoot,onStamp(n,N){if(n===N)achieve('rbkro')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},M=(c,...q)=>{g.fillStyle=c;g.beginPath();q.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.fill()};R('#90c4e8',0,0,120,72);M('#3c6448',[0,50],[24,26],[50,44],[84,22],[120,46],[120,60],[0,60]);R('#4c8c44',0,54,120,18);R('#eee8dc',34,34,52,22);R('#5c4030',34,42,52,2);for(let i=0;i<6;i++)R('#5c4030',38+i*8,34,2,22);M('#50586a',[30,34],[46,20],[74,20],[90,34]);R('#eee8dc',56,16,8,20);M('#50586a',[53,16],[60,0],[67,16]);R('#eee8dc',30,26,7,30);M('#50586a',[28,26],[33,10],[39,26]);R('#eee8dc',84,28,7,28);M('#50586a',[82,28],[87,12],[93,28]);[[8,62],[20,58],[102,58],[112,64]].forEach(([x,y])=>M('#28503c',[x-7,y],[x,y-20],[x+7,y]))}});
for(const m of rbkT1.marks)m.build=p=>RBKB1[m.k](p,m);
ACHV.push(['rbkro','尖塔與木十字','到過真實比例羅馬尼亞的每個地標']);

/* ==================== 第二個世界：巴爾幹 ==================== */
const RBKR2=[[[0,-210],[0,20]],[[0,-20],[-400,-60]],[[0,-20],[330,270],[352,360]],[[0,20],[-60,120],[-330,330],[-380,390]]];
const rbkCz2=(u,w)=>Math.max((Math.abs(u)-240)/60,(w+205)/60,-1);
/* 科托爾：城後的山坡，坡度不到 1，頂上是離海約 268 公尺的要塞 */
const rbkKt=(u,w)=>{if(u<440||w<130)return 0;const s=rbkSm((w-130)/170)*rbkSm((640-w)/170),b=Math.min(268,(u-440)*.92),o=Math.min(1,Math.max(0,(Math.abs(w-360)-64)/40));return Math.max(0,Math.round((b+o*(18*Math.sin(u/27)*Math.sin(w/31)+9*Math.sin(u/9+w/13)))*s*rbkSm((888-u)/70)))};
/* 貝爾格勒要塞的高地（14 公尺）和奧赫里德的岩岬（18 公尺） */
const rbkRv=u=>232+12*Math.sin(u/90),rbkOh=(u,w)=>Math.min(w-(505+9*Math.sin(u/21)+4*Math.sin(u/8)),1e3);
const rbkP2=(u,w)=>{let h=0;const d=Math.hypot(u,(w-150)*1.05);if(d<112)h=Math.round(14*rbkSm((112-d)/30));const e=Math.hypot(u+380,w-450);if(e<100)h=Math.max(h,Math.round(18*rbkSm((100-e)/42)));return h};
/* 0 山地 1 索非亞 2 多瑙河 3 奧赫里德湖 4 科托爾灣 5 科托爾老城與山 6 廣場 */
function rbkZ2(u,w){if(Math.abs(u)<240&&w<-205&&w>-600)return Math.abs(u)<62&&w>-442&&w<-318||Math.abs(u)<14&&w>-330?6:1;if(w>rbkRv(u)&&w<rbkRv(u)+110&&u>-230&&u<150)return 2;if(w>300&&u<-150&&rbkOh(u,w)>0)return 3;if(w>200&&u>150&&u<338+5*Math.sin(w/40))return 4;if(u>300&&w>130&&w<640&&(rbkKt(u,w)>0||u<460))return 5;return 0}
const rbkWa=(u,w)=>{const z=rbkZ2(u,w);return z>1&&z<5};
const rbkH2=(u,w)=>{const z=rbkZ2(u,w);if(z===5)return rbkKt(u,w);let h=rbkHl(rbkT2,u,w,(a,c)=>Math.min(rbkCz2(a,c),(Math.max(130-u,w>=200?-1:190-w,w-660)+(u>120&&w>100?0:900))/70,(Math.abs(w-(w>300&&u<-150?505:rbkRv(u)+55))-(u<150?70:0))/60),u<-200&&w<250?120:70);return Math.max(h,rbkP2(u,w))};
function rbkCol2(u,w,set){set(0,BEDROCK);const G=RBKG,t=rbkZ2(u,w);if(rbkWa(u,w)){const b=t===4?8:5;for(let y=1;y<=b;y++)set(y,y===b?SAND:STONE);for(let y=b+1;y<G;y++)set(y,WATER);return}for(let y=1;y<G;y++)set(y,y>G-3?DIRT:STONE);if(t===6){set(G,(rbkMd(u,7)===0||rbkMd(w,7)===0)?BXCO+6:Math.abs(u)<14&&w>-318?(Math.abs(u)<10?BXCO+6:BXCO+1):BXCO+1);return}if(t===1){rbkCity(u,w,set,G,rbkT2,rbkZ2,1,8,30);return}
  const h=rbkH2(u,w);if(t===5){const st=h>0&&Math.abs(w-360)<=2;for(let y=0;y<=h;y++)set(G+y,y===h?(h===0?((u+w)&1?CALCITE:BXCO+1):st?COBBLE:hash(u>>1,3,w>>1)<.5?STONE:hash(u,4,w)<.5?MOSS:BXCO+1):STONE);return}
  let r=9;if(!rbkAt(rbkT2,u,w,0))for(const P of RBKR2)r=Math.min(r,rbkSeg(P,u,w));const cl=h>5&&(rbkWa(u,w+3)||rbkWa(u,w+1)||rbkWa(u-3,w)||rbkWa(u+3,w));for(let y=0;y<=h;y++)set(G+y,cl?(w<300?SBRICK:hash(u>>1,y>>1,w>>1)<.3?MOSS:STONE):y===h?(r<3?BXCO+1:h>96?SNOWB:h>74&&hash(u,2,w)<.6?STONE:GRASS):y>h-3?DIRT:STONE)}
function rbkTr2(u,w,put){const z=rbkZ2(u,w);if(z&&z!==5||rbkAt(rbkT2,u,w,4))return;const r=hash(u,11,w);if(r>.03&&r<.965)return;const h=rbkH2(u,w);if(z===5){if(h<4||Math.abs(w-360)<62||r>.012||h>250)return;rbkPin(put,u,RBKG+h,w,6+(r*400|0));return}if(h>76||h>5&&(rbkWa(u,w+6)||rbkWa(u+6,w)||rbkWa(u-6,w)))return;for(const P of RBKR2)if(rbkSeg(P,u,w)<6)return;if(r>=.965){put(u,RBKG+h+1,w,r>.994?FLOWER_B:TALLGRASS);return}const n=.004+.02*rbkSm((-250-u)/120)*(w<240?1:0);if(r<n)r<n*.35?rbkBr(put,u,RBKG+h,w,6,3,LOG,LEAVES):rbkPin(put,u,RBKG+h,w,10+(hash(u,5,w)*7|0))}
/* 圓頂：鼓座加半圓頂，頂端有十字 */
function rbkDm(p,U,W,Y,r,dh,H,wk,dk,ck){rbkRev(p,U,Y,W,dh,()=>r,(g,y)=>{const n=rbkMd(Math.round(g*r*1.02),4);return y===0||y===dh?wk:n===0||y<2||y>dh-2?wk:GLASS});rbkRev(p,U,Y+dh+1,W,H,y=>(r+.6)*Math.sqrt(Math.max(0,1-(y/(H+.4))**2)),()=>dk);const T=Y+dh+H+2;p.box(U,T,W,U,T+3,W,ck);p(U-1,T+2,W,ck);p(U+1,T+2,W,ck)}

/* ---- 涅夫斯基大教堂 ---- 長約 73、寬約 52，金頂 45、鐘樓 53 公尺 */
function rbkNev(p){const W=CALCITE,A=SANDSTONE,C=COPG,D=GOLDL;for(let u=-34;u<=34;u++)for(let w=-46;w<=50;w++)if(Math.hypot(u,w)<60)p(u,0,w,rbkMd(u,5)===0||rbkMd(w,5)===0?BXCO+6:BXCO+1);
  const wl=(o,H)=>(t,y,f,c)=>{const n=rbkMd(t-o,6);if(c||y===H||y===1||n===0)return W;const b=y%4===0?BXCO+6:A;const q=Math.abs(n-3);return q<2&&(y>2&&y<9&&(y<8||q===0)||y>11&&y<17&&(y<16||q===0))?GLASS:b};
  // 主體、側廊、耳堂
  rbkBox(p,-26,-22,26,16,18,wl(26,18));rbkBox(p,-15,-30,15,24,27,(t,y,f,c)=>y<19&&(f===1||f===3)&&t>8&&t<46?(t%8<2||y>13+Math.sqrt(Math.max(0,9-(t%8-4.5)**2))?W:AIR):f===2&&y<10&&Math.abs(t-15)<4?AIR:wl(15,27)(t,y,f,c));
  for(let u=-26;u<=26;u++)for(let w=-22;w<=16;w++)if(Math.abs(u)>15)p(u,19+Math.round((26-Math.abs(u))*.25),w,C),u%26||p(u,19,w,W);rbkRf(p,-16,-31,16,25,28,.35,5,C);for(let a=-9;a<=9;a++)for(let c=-9;c<=9;c++)if(Math.hypot(a,c)<8.2)for(let y=28;y<=33;y++)p(a,y,-6+c,AIR);
  for(let u=-14;u<=14;u++)for(const w of[-22,16])for(let y=1;y<=18;y++)p(u,y,w,AIR);for(let u=-25;u<=25;u++)for(let w=-29;w<=23;w++){if(Math.abs(u)>14&&(w<-21||w>15))continue;p(u,0,w,Math.abs(u)<2?BXCO+4:(u+w)&1?W:TERRA+1)}
  // 中央金頂 45 公尺，旁邊的小金頂與綠頂
  for(const a of[-9,9])for(const c of[-9,9])p.box(a-1,1,-6+c-1,a+1,27,-6+c+1,W);rbkDm(p,0,-6,28,9,8,8,W,D,D);for(const s of[-1,1]){rbkDm(p,s*19,-6,21,6,5,5,W,C,D);for(const z of[-17,10])rbkDm(p,s*21,z,20,3.6,4,3,W,C,D);rbkDm(p,s*11,20,28,3,4,3,W,D,D)}
  // 東端的半圓後殿
  for(const[u,r,H]of[[0,9,18],[-19,5,13],[19,5,13]]){const z=u?-22:-30;for(let y=0;y<=H+r;y++){const q=y<=H?r:Math.sqrt(Math.max(0,r*r-(y-H)**2));for(let a=-r;a<=r;a++)for(let c=-r;c<0;c++){const d=Math.hypot(a,c);if(d<=q+.3&&d>q-1.4)p(u+a,Math.max(1,y),z+c,y>H?C:rbkMd(a,4)===0&&y>4&&y<H-3?GLASS:y%4===0?BXCO+6:W)}}}
  // 正門上的鐘樓 53 公尺
  rbkBox(p,-10,24,10,38,24,(t,y,f,c)=>{const h=y-9;if(f===2&&Math.abs(t-10)<5&&(h<0||Math.hypot(t-10,h)<4.5))return AIR;if(f===0&&Math.abs(t-10)<4&&y<10)return AIR;if(f%2&&Math.abs(t-7)<4&&y<11)return AIR;return wl(10,24)(t,y,f,c)});p.box(-9,18,25,9,18,37,W);p.box(-10,25,24,10,25,38,W);for(const s of[-1,1])for(const z of[27,35])rbkDm(p,s*8,z,26,1.8,3,2,W,D,D);
  for(let y=26;y<=42;y++)for(let a=-6;a<=6;a++)for(let c=-6;c<=6;c++){const m=Math.max(Math.abs(a),Math.abs(c)),n=Math.min(Math.abs(a),Math.abs(c));if(m===6)p(a,y,31+c,y===26||y===42||y===34||n===6?W:n<4&&n!==0&&y>27&&(y<33||y>35&&y<40)?AIR:y%4===0?BXCO+6:A)}p.disc(0,43,31,8,W);p(0,41,31,CHAIN);p(0,40,31,BELL);p(0,34,31,W);p(0,33,31,CHAIN);p(0,32,31,BELL);rbkRev(p,0,43,31,8,y=>6.4*Math.sqrt(Math.max(0,1-(y/7.4)**2)),()=>D);p.box(0,50,31,0,53,31,D);p(-1,52,31,D);p(1,52,31,D);
  for(let i=0;i<3;i++)p.box(-11-i,0,39+i,11+i,0,39+i,W);
  // 室內
  for(let u=-14;u<=14;u++)for(let y=1;y<=10;y++)if(Math.abs(u)>1||y>6)p(u,y,-22,y===10||rbkMd(u,4)===0?D:y>2&&y<9?[BXCO+4,BXCO+9,D][rbkMd(u+y,3)]:W);p.box(0,20,-6,0,33,-6,CHAIN);p.disc(0,19,-6,4,GLOW,3);p.disc(0,18,-6,2,GLOW,1);p.box(-3,19,-6,3,19,-6,D);for(const s of[-1,1])for(const z of[-14,4,14]){p(s*20,12,z,GLOW);p.box(s*20,13,z,s*20,18,z,CHAIN)}p.chest(11,1,-18,4,2);p.chest(-22,1,8,1,1);for(const s of[-1,1])for(const z of[44,20])rbkLamp(p,s*30,z)}

/* ---- 里拉修道院 ---- 五邊形的院子，四層拱廊；赫雷洛石塔 23 公尺，圍牆約 22 公尺 */
const RBKRP=[[-44,-34],[26,-46],[50,-8],[40,40],[-46,38]];
function rbkRil(p){const I=(u,w)=>{let m=1e9,t=0,e=0;for(let i=0;i<5;i++){const[a,b]=RBKRP[i],[c,d]=RBKRP[(i+1)%5],L=Math.hypot(c-a,d-b),X=(c-a)/L,Z=(d-b)/L,q=(w-b)*X-(u-a)*Z;if(q<m){m=q;t=(u-a)*X+(w-b)*Z;e=i}}return[Math.floor(m),Math.round(t),e]};
  for(let u=-60;u<=60;u++)for(let w=-60;w<=60;w++){if(Math.hypot(u,w)>=68)continue;const[d,t,e]=I(u,w);if(d<0){p(u,0,w,d>-4?COBBLE:Math.abs(w)<3?BXCO+1:GRASS);continue}if(d>12){p(u,0,w,hash(u,1,w)<.3?COBBLE:BXCO+1);continue}
    const gate=Math.abs(w)<3&&(u<0||u>0)&&(e===4||e===1||e===2)&&Math.abs(w)<3;p(u,0,w,gate?BXCO+1:BXWD+1);const n=rbkMd(t,5);for(let y=1;y<=21;y++){const z=y%5;let k=AIR;if(gate&&y<6){if(y===5)k=BXCO+4;p(u,y,w,k);continue}if(d===0)k=y>8&&z>1&&z<4&&n===2?GLASS:hash(u,y,w)<.4?COBBLE:STONE;else if(z===0)k=BXWD+1;else if(d===8)k=z<4&&n===2&&z<3?(y<5?AIR:BXWD+9):z===3&&n%4===1?GLASS:t%2&&y>5?BXCO:y%2?BXCO:BXCO+4;else if(d===12){const v=n===0?0:Math.abs(n-2.5);if(y<20)k=n===0?(y%2?BXCO:BXCO+3):z===4||z===3&&v>1?((n+y)&1?BXCO:BXCO+4):y>5&&z===1?BXWD+9:AIR;else k=BXCO}p(u,y,w,k)}if(d>8&&d<12&&n===2&&y20(t))p(u,4,w,LANTERN);const y=22+Math.round(Math.min(d,12-d)*.8);p(u,y,w,TERRA);if(d===0||d===12)p(u,21,w,BXWD+9)}
  function y20(t){return rbkMd(t,10)===2}
  // 聖母誕生教堂：條紋拱廊、五個圓頂（尺寸是估的）
  const U=0,Z=2;rbkBox(p,U-16,Z-8,U+12,Z+8,11,(t,y,f,c)=>f===3&&Math.abs(t-8)<2&&y<5?AIR:c?BXCO:y>4&&y<9&&t%5===2?GLASS:y%3===0?BXCO+4:BXCO);for(let u=-15;u<=11;u++)for(let w=Z-7;w<=Z+7;w++)p(u,0,w,Math.abs(w-Z)<1?BXCO+4:(u+w)&1?CALCITE:BXCO+2);for(let u=-22;u<=13;u++)for(let w=Z-13;w<=Z+13;w++){const o=u<-16||Math.abs(w-Z)>8;if(!o||u>4&&Math.abs(w-Z)>8)continue;const ed=u===-22||Math.abs(w-Z)===13||u===4,q=u===-22?w-Z:u,n=rbkMd(q,4);p(u,0,w,CALCITE);p(u,7,w,BXCO+2);if(ed){for(let y=1;y<=6;y++)p(u,y,w,n===0?(y>4?(y&1?BXCO+3:BXCO):BXCO):y===6||y===5&&n!==2?((q+y)&1?BXCO+3:BXCO):AIR)}else if((u===-17||Math.abs(w-Z)===9)&&0)p(u,6,w,BXCO+9)}for(let w=Z-1;w<=Z+1;w++)p.box(-22,1,w,-22,4,w,AIR);
  for(let w=Z-7;w<=Z+7;w++)if(Math.abs(w-Z)>1)for(let y=2;y<=6;y++)p(-16,y,w,[BXCO+9,GOLDL,BXCO+4,BXCO+7][hash(w,y,4)*4|0]);rbkRf(p,-17,Z-9,13,Z+9,12,.4,3,BXCO+2);for(let a=-5;a<=5;a++)for(let c=-5;c<=5;c++)if(Math.hypot(a,c)<4.5)p.box(4+a,12,Z+c,4+a,15,Z+c,AIR);rbkDm(p,4,Z,14,5,6,4,BXCO,BXCO+2,GOLDL);rbkDm(p,-9,Z,14,4,4,3,BXCO,BXCO+2,GOLDL);for(const s of[-1,1])rbkDm(p,-3,Z+s*6,13,2.6,3,2,BXCO,BXCO+2,GOLDL);p.box(9,1,Z-7,9,7,Z+7,GOLDL);p.box(9,1,Z,9,3,Z,AIR);p.box(4,9,Z,4,13,Z,CHAIN);p.disc(4,8,Z,2,GLOW,1);p.chest(-13,1,Z+5,1,2);
  // 赫雷洛石塔：底 8×8、高 23
  for(let y=1;y<=23;y++)for(let a=-4;a<=4;a++)for(let c=-4;c<=4;c++){const m=Math.max(Math.abs(a),Math.abs(c)),n=Math.min(Math.abs(a),Math.abs(c));if(m<4){if(y===21)p(21+a,y,18+c,BXWD+1);continue}p(21+a,y,18+c,y===23&&(a+c&1)?AIR:n===2&&y<20?SBRICK:y>5&&y%6===3&&n===0?AIR:hash(a,y,c)<.5?COBBLE:STONE)}for(const s of[-1,1])for(const c of[-4,4]){p(21+s,22,18+c,SBRICK)}rbkSp(p,21,18,22,3,4,BXCO+2);p.disc(-28,1,18,2,COBBLE,1);p(-28,1,18,WATER);p.box(-28,2,18,-28,3,18,COBBLE);for(const[a,c]of[[-28,-14],[24,-18],[-6,26]])rbkLamp(p,a,c);p.chest(29,1,8,0,1)}

/* ---- 貝爾格勒要塞 ---- 卡萊梅格丹：贊丹門、斯坦博爾門式的鐘塔、勝利者紀念碑（尺寸是估的） */
function rbkBel(p){const S=(u,y,w)=>hash(u,y,w)<.3?COBBLE:hash(u>>1,y,w>>1)<.45?SBRICK:SANDSTONE;for(let u=-64;u<=64;u++)for(let w=-62;w<=66;w++){const d=Math.hypot(u,w);if(d>=70||rbkP2(u,w+150)<14)continue;p(u,0,w,Math.abs(u)<4||Math.abs(w-20)<2||Math.abs(d-26)<1.5?BXCO+1:GRASS)}
  const wall=(a,b,H=8)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*1.5);for(let i=0;i<=n;i++){const u=Math.round(a[0]+(b[0]-a[0])*i/n),w=Math.round(a[1]+(b[1]-a[1])*i/n);for(let c=-1;c<=1;c++)for(let y=-3;y<=H;y++)p(u,y,w+c,S(u,y,w+c));if((u+w)%3)p(u,H+1,w-1,BRICK)}};wall([-52,-30],[-13,-36]);wall([13,-36],[52,-30]);wall([-52,-30],[-60,20],6);wall([52,-30],[60,20],6);
  // 贊丹門：兩座圓塔夾著拱門
  for(const s of[-1,1]){for(let y=-2;y<=14;y++)p.disc(s*11,y,-36,7,(a,c)=>Math.hypot(a,c)<5.6?(y===13?BXWD+1:y===0?COBBLE:null):y===14?((Math.round(Math.atan2(c,a)*7)&1)?S(a,y,c):AIR):y>5&&y<8&&Math.abs(a)<1?AIR:S(s*11+a,y,c),0)}for(let u=-5;u<=5;u++)for(let w=-39;w<=-33;w++)for(let y=1;y<=11;y++)p(u,y,w,Math.abs(u)<3&&y<5+Math.sqrt(Math.max(0,9-u*u))?AIR:y===11&&(u&1)?AIR:y===10?BRICK:S(u,y,w));
  // 內門的鐘塔
  for(let y=1;y<=22;y++)for(let a=-4;a<=4;a++)for(let c=-4;c<=4;c++){const m=Math.max(Math.abs(a),Math.abs(c)),n=Math.min(Math.abs(a),Math.abs(c));if(m<4){if(y===8)p(a,y,-10+c,BXWD+1);else if(y<8)p(a,y,-10+c,AIR);continue}p(a,y,-10+c,Math.abs(c)===4&&Math.abs(a)<3&&y<6?AIR:y>15&&y<21&&Math.hypot(n,y-18)<2.6?(n===0&&y>=18?BXCO+3:BXCO):n===4||y%8===0?SANDSTONE:BXCO)}rbkRev(p,0,23,-10,6,y=>5*Math.sqrt(Math.max(0,1-(y/6.4)**2)),()=>TERRA);p.box(0,29,-10,0,31,-10,GOLDL);
  // 勝利者紀念碑：面向河口
  for(let i=0;i<4;i++)p.box(-5+i,i,42+i,5-i,i,52-i,CALCITE);p.disc(0,4,47,1.6,CALCITE);for(let y=4;y<=13;y++)p.disc(0,y,47,1,y%3?BXCO:BXCO+1);p.disc(0,14,47,1.6,CALCITE);p.box(0,15,47,0,18,47,CU0);p(-1,17,47,CU0);p(1,17,47,CU0);p(1,18,47,CU0);p(-1,16,47,CU0);p(-1,18,47,CU0);p(-2,18,47,CU0);
  // 聖羅塞塔（薔薇）小教堂
  rbkBox(p,30,4,40,18,8,(t,y,f,c)=>f===3&&Math.abs(t-7)<2&&y<4?AIR:f%2===0&&y>3&&y<7&&t%4===2?GLASS:S(t,y,f));p.box(31,0,5,39,0,17,TERRA+1);rbkRf(p,29,3,41,19,9,1,5,TERRA);rbkRev(p,35,13,11,8,y=>y<4?2.4:2.6*(1-(y-4)/4.4),(g,y)=>y<4?BRICK:TERRA);for(let w=5;w<18;w++)for(let y=1;y<=8;y++)if(hash(1,y,w)<.45&&Math.abs(w-11)>2)p(29,y,w,LEAVES);p(35,7,11,GLOW);p.box(38,1,9,38,2,13,CALCITE);
  // 老砲與公園
  for(const[a,c]of[[-34,40],[-22,48],[22,48],[34,40]]){p.box(a,1,c,a,1,c+2,BXWD+9);p.box(a,2,c-1,a,2,c+3,BXCO+3)}for(const[a,c]of[[-30,-6],[-40,10],[-20,8],[22,-14],[-34,24],[16,30],[44,-10]])rbkBr((u,y,w,k)=>p(u,y,w,k),a,0,c,7,4,LOG,LEAVES);for(const[a,c]of[[-6,-26],[6,-26],[-6,10],[6,10],[-6,32],[6,32]])rbkLamp(p,a,c);p.chest(37,1,15,0,2);p.chest(8,1,40,5,1)}

/* ---- 科托爾 ---- 海灣老城；城牆沿著山坡一路爬到要塞 */
function rbkKot(p,m){const h=(u,w)=>rbkKt(m.u+u,m.w+w),S=(u,y,w)=>hash(u,y,w)<.35?COBBLE:hash(u,y+3,w)<.4?SBRICK:BXCO+1;
  // 老城：石屋、橘紅屋頂、臨海城牆
  for(let u=-54;u<=40;u++)for(let w=-50;w<=50;w++){const L=Math.abs(w)<=48&&u>=-44;if(u===-44&&Math.abs(w)<=48||Math.abs(w)===48&&u>-44){for(let c=0;c<2;c++)for(let y=1;y<=11;y++)p(u+(u===-44?c:0),y,w-(w===48?c:w===-48?-c:0),u===-44&&Math.abs(w)<3&&y<6?AIR:y===11&&(u+w&1)?AIR:S(u,y,w))}else if(u<-44&&!rbkWa(m.u+u,m.w+w))p(u,0,w,BXCO+1);else if(L&&u<39)p(u,0,w,(u+w)&1?CALCITE:BXCO+1)}
  for(const w of[-44,-31,20,33])for(let u=-38;u<=24;u+=11){const q=hash(u,w,5);rbkHs(p,u,w,9,9,q<.4?9:12,[BXCO+1,SANDSTONE,CALCITE][q*17%3|0],TERRA,w<0?2:0)}for(const w of[-18,8])for(const u of[8,20])rbkHs(p,u,w,9,9,9,[SANDSTONE,BXCO+1][w<0?0:1],TERRA,w<0?2:0);
  // 聖特里芬主教座堂的雙塔
  rbkBox(p,12,-5,34,4,11,(t,y,f,c)=>f===3&&Math.abs(t-4)<2&&y<4?AIR:f%2===0&&y>5&&y<9&&t%5===2?GLASS:c?CALCITE:BXCO+1);for(let u=13;u<34;u++)for(let w=-4;w<4;w++)p(u,0,w,CALCITE);rbkRf(p,14,-6,35,5,12,.8,5,TERRA,1,BXCO+1);for(const s of[-1,1]){const c0=s*6;for(let y=1;y<=30;y++)for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++)if(Math.max(Math.abs(a),Math.abs(c))===3&&!(Math.abs(c0+c)<3&&y<6))p(13+a,y,c0+c,y%8===5&&Math.min(Math.abs(a),Math.abs(c))<2||y>24&&y<29&&Math.min(Math.abs(a),Math.abs(c))<2?AIR:y%8===0?CALCITE:BXCO+1);rbkSp(p,13,c0,31,3,5,TERRA)}p(24,8,0,GLOW);p.box(31,1,-1,31,2,1,CALCITE);
  // 鐘塔與武器廣場
  rbkBox(p,-32,-12,-26,-6,16,(t,y,f,c)=>y<5&&t===3&&f===2?AIR:y>10&&y<14&&Math.abs(t-3)<2?(t===3&&y===12?BXCO+3:BXCO):S(t,y,f));rbkSp(p,-29,-9,17,4,4,TERRA);
  // 登山城牆：兩條從老城兩端往上收攏到要塞
  const T=300;for(const s of[-1,1])for(let u=39;u<=T;u++){const w0=Math.round(s*(48-Math.max(0,(u-60)/(T-60))*22+3*Math.sin(u/17)*Math.min(1,(u-39)/30)));for(let c=0;c<2;c++){const w=w0-s*c,b=h(u,w);for(let y=b;y<=b+6;y++)p(u,y,w,y===b+6&&(c||u%3===0)?AIR:S(u,y,w))}if(rbkMd(u,52)<7&&u>60)for(let c=-3;c<=3;c++){const w=w0+c,b=h(u,w);for(let y=b;y<=b+9;y++)if(Math.abs(c)===3||rbkMd(u,52)===0||rbkMd(u,52)===6||y===b+8)p(u,y,w,y===b+9&&(u+c&1)?AIR:S(u,y,w))}}
  for(let u=42;u<T;u+=9)for(const s of[-3,3]){const b=h(u,s);p(u,b+1,s,u%2?COBBLE:LANTERN)}
  // 半山腰的小教堂（救濟聖母堂，尺寸是估的）
  {const X=130,b=h(X+4,12);for(let u=X;u<=X+12;u++)for(let w=7;w<=17;w++){const g=h(u,w);for(let y=Math.min(g,b);y<=b;y++)p(u,y,w,y===b?COBBLE:S(u,y,w));for(let y=b+1;y<=Math.max(g,b+7);y++)p(u,y,w,AIR)}rbkBox((u,y,w,k)=>p(u,b+y,w,k),X+3,9,X+12,16,6,(t,y,f)=>f===0&&t===4&&y<4?AIR:y>2&&y<5&&f%2===0&&t%4===2?GLASS:BXCO+1);rbkRf(p,X+2,8,X+13,17,b+7,.9,4,TERRA);p.box(X+3,b+7,11,X+5,b+15,13,BXCO+1);rbkSp(p,X+4,12,b+16,1,3,TERRA);p(X+8,b+5,12,GLOW);for(let w=3;w<=8;w++)for(let u=X+4;u<=X+7;u++){const g=h(u,w),e=h(X+6,3);const y=Math.round(e+(b-e)*(w-3)/5);for(let v=Math.min(g,y);v<=y;v++)p(u,v,w,COBBLE);for(let v=y+1;v<=Math.max(g,y+4);v++)p(u,v,w,AIR)}}
  // 山頂的聖約翰要塞
  const Y=h(340,0);for(let u=T+36;u<=T+72;u++)for(let w=-26;w<=26;w++){const g=h(u,w),e=u===T+36||u===T+72||Math.abs(w)===26;for(let y=Math.min(g,Y);y<=Y;y++)p(u,y,w,y===Y?COBBLE:S(u,y,w));for(let y=Y+1;y<=Math.max(g,Y+9);y++)p(u,y,w,e&&y<Y+8&&!(u===T+36&&Math.abs(w)<3&&y<Y+5)&&!(y===Y+7&&(u+w&1))?S(u,y,w):AIR)}for(const s of[-1,1])for(let u=T;u<=T+36;u++){const b=h(u,s*26);for(let y=b;y<=b+6;y++)p(u,y,s*26,y===b+6&&u%3===0?AIR:S(u,y,s*26))}rbkBox((u,y,w,k)=>p(u,Y+y,w,k),T+52,-18,T+68,4,9,(t,y,f,c)=>f===3&&Math.abs(t-18)<2&&y<4?AIR:y>3&&y<7&&t%5===2?AIR:S(t,y,f));p.box(T+44,Y+1,16,T+44,Y+12,16,BXWD+9);for(let a=1;a<=5;a++)for(let y=10;y<=12;y++)p(T+44+a,Y+y,16,y===10||y===12?GOLDL:BXCO+4);p.chest(T+65,Y+1,-10,0,2);p.chest(-40,1,14,1,1);for(const[a,c]of[[-20,-4],[-20,6],[-4,0]])rbkLamp(p,a,c);
  // 碼頭小船
  for(const w of[-30,24]){for(let a=-5;a<=5;a++)for(let c=-2;c<=2;c++)if(Math.abs(c)<=2-Math.max(0,Math.abs(a)-3)){p(-72+a,-1,w+c,BXCO);p(-72+a,0,w+c,Math.abs(c)===2-Math.max(0,Math.abs(a)-3)||Math.abs(a)===5?BXCO+9:BXWD+1)}p.box(-72,1,w,-72,8,w,BXWD+9)}}

/* ---- 卡內奧聖約翰教堂 ---- 奧赫里德湖邊岩岬上的十字形小教堂（尺寸是估的） */
function rbkKan(p){const S=(u,y,w)=>y%4===3?BRICK:hash(u,y,w)<.5?SANDSTONE:hash(u,y+3,w)<.4?TERRA+1:BXCO+1;for(let u=-34;u<=34;u++)for(let w=-34;w<=38;w++){const z=Math.hypot(u,w);if(z>40||rbkWa(-380+u,450+w))continue;if(rbkP2(-380+u,450+w)!==18)continue;p(u,0,w,Math.abs(u)<2&&w<4||z<13?COBBLE:GRASS)}
  const X=0,Z=18;for(const[a,b,c,d,H]of[[-5,-9,5,9,8]]){rbkBox(p,a,Z+b,c,Z+d,H,(t,y,f,e)=>f===0&&Math.abs(t-5)<1&&y<4?AIR:y>3&&y<7&&t%5===(f%2?4:0)&&!e?GLASS:S(t,y,f))}for(let u=-4;u<=4;u++)for(let w=Z-8;w<=Z+8;w++){p(u,0,w,(u+w)&1?CALCITE:TERRA+2);p(u,8,w,Math.hypot(u,w-Z)<2.6?AIR:BXCO+6)}rbkRf(p,-6,Z-10,6,Z+10,9,.6,3,TERRA);for(let u=-6;u<=6;u++)for(let w=Z-3;w<=Z+3;w++){const y=13-Math.abs(w-Z);for(let v=9;v<=y;v++)if(Math.hypot(u,w-Z)>2.6)p(u,v,w,v===y?TERRA:Math.abs(u)>=5?S(u,v,w):null)}for(let w=Z-10;w<=Z+10;w++)for(let u=-3;u<=3;u++){const y=13-Math.abs(u);if(Math.hypot(u,w-Z)>2.6){p(u,y,w,TERRA);if(Math.abs(w-Z)>8)for(let v=9;v<y;v++)p(u,v,w,S(u,v,w))}}
  rbkRev(p,X,12,Z,7,()=>3.2,(g,y)=>rbkMd(Math.round(g*3.2),3)===1&&y>1&&y<6?GLASS:y%3===0?BRICK:SANDSTONE);rbkRev(p,X,19,Z,6,y=>4.4*(1-y/6),()=>TERRA);p.box(0,25,Z,0,27,Z,IRONBLK);p(-1,26,Z,IRONBLK);p(1,26,Z,IRONBLK);p.disc(0,0,Z+10,3,COBBLE);
  for(let y=1;y<=5;y++)for(let u=-4;u<=4;u++)if(Math.abs(u)>0||y>3)p(u,y,Z+5,y===5||u%2===0?GOLDL:BXCO+4);p(-3,4,Z-3,LANTERN);p(3,4,Z-3,LANTERN);p.chest(3,1,Z,0,2);for(let u=-14;u<=14;u++)if(Math.abs(u)>7&&rbkP2(-380+u,450+36)===18)p(u,1,36,FENCE);
  for(const[a,c]of[[-16,10],[14,6],[-20,-6],[18,-12],[-12,26],[12,28]])rbkPin((u,y,w,k)=>p(u,y,w,k),a,0,c,11);p.box(9,1,20,9,1,24,BXWD+9);rbkLamp(p,-4,2);rbkLamp(p,4,2);rbkLamp(p,-4,-14)}

const RBKB2={sofi:rbkNev,rila:rbkRil,belg:rbkBel,koto:rbkKot,kane:rbkKan};
const rbkT2=thmAdd({k:'balkan1',real:1,H:320,n:'真實比例・巴爾幹',sn:'巴爾幹山路車票',d:'1 格就是 1 公尺：索非亞的金頂大教堂、里拉修道院的條紋拱廊，還有一路爬上科托爾山頂的城牆（距離縮短了）',in:'遠處傳來修道院的鐘聲',R:900,G:RBKG,sp:[0,-225,0,.12],fr:[8,-225],fb:BXCO+4,pad:5,col:rbkCol2,trees:rbkTr2,
 marks:[{k:'sofi',n:'涅夫斯基大教堂',h:'金色圓頂高 45 公尺、鐘樓 53 公尺；請安靜參觀',u:0,w:-380,r:56,br:66,nf:1,lod:2,a:[0,50]},{k:'rila',n:'里拉修道院',h:'穿過大門，院子四周是四層條紋拱廊，中間有石塔和彩繪教堂',u:-460,w:-60,r:66,br:74,nf:1,lod:2,a:[56,0]},{k:'belg',n:'貝爾格勒要塞',h:'穿過贊丹門，走到俯瞰大河的勝利者紀念碑',u:0,w:150,r:66,br:76,nf:1,lod:2,g:RBKG+14,a:[0,-52,0]},{k:'koto',n:'科托爾',h:'從海灣老城沿著石徑爬到離海約 268 公尺的要塞',u:400,w:360,r:50,br:378,nf:1,lod:2,a:[-20,0]},{k:'kane',n:'卡內奧聖約翰教堂',h:'奧赫里德湖邊岩岬上的小教堂',u:-380,w:450,r:42,br:48,nf:1,lod:2,g:RBKG+18,a:[0,-10,0]}],
 zone:(u,w)=>['巴爾幹山區','索非亞','多瑙河','奧赫里德湖','科托爾灣','科托爾','涅夫斯基廣場'][rbkZ2(u,w)],loot:rbkLoot,onStamp(n,N){if(n===N)achieve('rbkba')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},M=(c,...q)=>{g.fillStyle=c;g.beginPath();q.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.fill()},D=(c,x,y,r)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,Math.PI,0);g.fill()};R('#8cc4ec',0,0,120,72);M('#6c7c74',[60,56],[96,8],[120,24],[120,56]);g.strokeStyle='#d8d0c0';g.lineWidth=2;g.beginPath();g.moveTo(74,54);g.lineTo(92,30);g.lineTo(96,12);g.stroke();R('#2c74b0',60,54,60,18);R('#58984c',0,56,62,16);R('#ece4d0',10,34,44,24);R('#ece4d0',24,24,16,12);D('#e8b830',32,24,9);R('#ece4d0',6,24,8,34);D('#e8b830',10,24,5);D('#5ca088',46,34,6);R('#e8b830',31,10,2,6);for(let i=0;i<5;i++)R('#5878a0',18+i*7,42,3,9);[[72,48],[82,50],[92,47],[104,50]].forEach(([x,y])=>{R('#dcd4c0',x,y,8,8);M('#c86038',[x-1,y],[x+4,y-4],[x+9,y])})}});
for(const m of rbkT2.marks)m.build=p=>RBKB2[m.k](p,m);
ACHV.push(['rbkba','山海之間','到過真實比例巴爾幹的每個地標']);
