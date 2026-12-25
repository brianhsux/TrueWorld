'use strict';
/* 真實比例：東歐與土耳其。1 格 = 1 公尺。
   實際尺寸／遊戲尺寸（東歐 easteu1）：
   查理大橋 長 516 寬 9.5～10、16 個橋拱、30 座雕像／516、11、16、30；舊城橋塔 47／47
   舊市政廳塔樓 66～70（各家不同）／70；提恩教堂 雙塔 80、本體約 52×28／80、52×29
   匈牙利國會大廈 268×123、圓頂 96／268×123、96；塞切尼鏈橋 長 375、主跨 202、寬 14.8、橋塔約 48／375、202、15、48（含水面下的橋墩）
   漁人堡 長約 140／140；馬加什教堂 塔高約 80／79；布蘭城堡 岩山約 60／58
   布拉格、布達佩斯、布蘭相隔幾百公里，這裡放在同一個世界，彼此距離不是真的 */
const REEG=16,reeS=t=>{t=t<0?0:t>1?1:t;return t*t*(3-2*t)};
const reeV=w=>-560+Math.sin(w/210)*18,reeD=w=>500+Math.sin(w/260)*10;// 伏爾塔瓦河、多瑙河的中線
/* 地形：平地 16，布達城堡山高 40，北邊是喀爾巴阡山和布蘭的岩山 */
function reeH(u,w){let h=REEG;const e=Math.max(Math.abs(u-170)-105+6*Math.sin(w/19),Math.abs(w+60)-190+9*Math.sin(u/17));if(e<26&&u<300)h+=40*reeS((26-e)/26);
  if(w<-330){const m=reeS((-330-w)/170)*(26+16*Math.sin(u/61+1)+11*Math.sin(w/43+u/90)+5*Math.sin(u/19-w/23)),v=reeS((Math.hypot((u-60)/1.5,w+470)-62)/80);h+=Math.max(0,m)*v;const b=Math.hypot((u-60)/1.25,(w+480)*1.0);if(b<48)h=Math.max(h,REEG+Math.min(58,Math.round((48-b+2.5*Math.sin(u/3)+2*Math.sin(w/2.3+u/7))*3.6)))}
  return Math.round(h)}
/* 房子外牆的灰泥色 */
const REEP=[BXCO+6,TERRA+1,BXCO,CALCITE,SANDSTONE,PALE,BXCO+11,ROSES,BXCO+8,TERRA];
/* 街區：52 公尺一格，四周一圈連棟樓房，中間是天井；布拉格是紅瓦斜頂，布達佩斯高一點。
   reeBlk 傳回這格街區的範圍，不能蓋房子的地方傳回 0；兩座橋的橋頭街道加寬 */
function reeBlk(u,w){const i=Math.floor(u/52),j=Math.floor((w+4)/52),u0=i*52+9,u1=u0+42,q=u<150,t=u0<-290||u>600;let w0=j*52+5,w1=w0+42;if(w0<-256||w1>420)return 0;
  if(u<0){if(u0<-880||u1>0||u0>-780&&u1<-360||u1>-360&&u0<-360)return 0;if(u1>-258&&u0<-48&&w1>-56&&w0<56)return 0}else if(u<300){if(u0!==113||w0<-240||w1>120)return 0}else if(u0<684||u1>890||w1>-215&&w0<95)return 0;
  if(t){const c=u<0?0:312;if(w0===c+5)w0=c+14;if(w1===c-5)w1=c-14}return[u0,u1,w0,w1,i,j]}
function reeTown(u,w,h,set,B,pest=u>600){const[u0,u1,w0,w1,i,j]=B,a=u-u0,b=w-w0,A=u1-u0,D=w1-w0;if(a<0||b<0||b>D){const c=u===u0-5||w===w0-5;set(h,a===-1||b===-1||b===D+1||a===-9||b===-9?BXCO+1:pest?(c&&(u+w)%6<3?ROADL:ROAD):hash(u,1,w)<.6?COBBLE:BXCO+2);return}
  const eb=Math.min(b,D-b),ea=Math.min(a,A-a),m=Math.min(ea,eb);if(m>12){set(h,GRASS);return}const al=eb<=ea,t=al?a:b,side=al?(b<21?0:1):(a<21?2:3),L=10+((i*7+j*3+side)&1),n=Math.floor(t/L),q=hash(i*8+side,n,j*3),x=t-n*L,H0=((pest?4:3)+(q*2.99|0))*4,K=REEP[(q*977|0)%10],wall=m===0||m===12,edge=wall||x===0&&t>0,y2=H0+Math.min(m,12-m);set(h,PLANKS);
  if(!edge)for(let y=4;y<=H0;y+=4)set(h+y,PLANKS);else for(let y=1;y<=H0;y++){const f=(y-1)%4,win=wall&&x%3===2&&f>0&&f<3;set(h+y,m===0&&x===5&&y<3?AIR:win?(hash(t,y,i+side*9)<.22?LITW:GLASS):f===3&&m===0?CALCITE:y===1?BXCO+2:K)}
  if(m===6&&x===5)set(h+3,LANTERN);if(wall)set(h+H0+1,BRICK);else if(x===0)for(let y=H0+1;y<=y2;y++)set(h+y,y===y2?BRICK:K);else{set(h+y2,BRICK);if(m===6&&q<.5&&x===4){set(h+y2+1,K);set(h+y2+2,K)}}}
const reeSq=(u,w)=>u>-258&&u<-48&&Math.abs(w)<57;// 舊城廣場與提恩教堂一帶不排街屋
function reeCol(u,w,set){set(0,BEDROCK);const G=REEG,dv=Math.abs(u-reeV(w)),dd=Math.abs(u-reeD(w)),riv=dv<164?dv-164:dd<158?dd-158:1,pr=u<-20,e=hash(u,3,w);
  if(riv<=0&&w>-420){const b=riv>-3?G-1:G-Math.min(10,5-riv>>1)-3;for(let y=1;y<b;y++)set(y,STONE);set(b,riv>-3?BXCO+1:SAND);if(riv>-3){for(let y=1;y<=G;y++)set(y,y>G-9?(y%4?SANDSTONE:BXCO+1):STONE);if(riv===0||riv>-1)set(G+1,BXWA+1)}else for(let y=b+1;y<=G-4;y++)set(y,WATER);return}
  const h=reeH(u,w);for(let y=1;y<h-2;y++)set(y,STONE);const hill=h>G+1,sl=hill&&h<G+40&&w>-270;for(const y of[h-2,h-1])set(y,sl?(hash(u,y,w)<.7?LEAVES:MOSSY):DIRT);
  if(Math.hypot((u-60)/1.25,w+480)<52&&h>G+3&&h<G+56){for(let y=G;y<=h;y++)set(y,hash(u>>1,y,w>>1)<.3?BXCO+1:hash(u,y,w)<.12?MOSSY:STONE);if(e<.3)set(h,GRASS);return}
  if(reeSq(u,w)){set(h,(u+w)%16===0||(u-w)%16===0?BXCO+1:e<.3?COBBLE:e<.7?BXCO+2:e<.85?TERRA+1:BXCO+1);return}
  if(u>655&&w>-215&&w<95){set(h,u>800&&u<900?((u+w)%8===0||(u-w)%8===0?BXCO:Math.abs(w+60)<10?BXCO+1:GRASS):BXCO+1);return}
  if(!hill||h===G+40){const B=reeBlk(u,w);if(B){reeTown(u,w,h,set,B);return}}
  if(!hill&&(Math.abs(w)<13&&u<-20&&u>-890||Math.abs(w-312)<13&&(u>640&&u<892||u<360&&u>300))){set(h,e<.5?COBBLE:BXCO+2);return}
  if(hill&&h===G+40&&u>155){set(h,u%5===0||w%5===0?BXCO+1:BXCO);return}
  set(h,h>G+58?STONE:GRASS);if(e<.02)set(h+1,TALLGRASS);else if(e<.026)set(h+1,[FLOWER_R,FLOWER_Y,WFL+3][e*5e3%3|0])}
function reeTree(u,w,put,g,h,pine){for(let y=1;y<=h;y++)put(u,g+y,w,LOG,1);if(pine){for(let y=2;y<=h+2;y++){const r=Math.min(3,(h+3-y)*.42)*(y%2?1:.72);for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++)if((a||c)&&Math.hypot(a,c)<=r+.2)put(u+a,g+y,w+c,PINE)}put(u,g+h+1,w,PINE);put(u,g+h+2,w,PINE);return}
  for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++)for(let b=-1;b<=3;b++)if(a*a+c*c+(b-1)*(b-1)*1.6<9.5)put(u+a,g+h+b,w+c,LEAVES)}
function reeTrees(u,w,put){const e=hash(u,7,w);if(e>.02)return;const G=REEG,dv=Math.abs(u-reeV(w)),dd=Math.abs(u-reeD(w));if((dv<170||dd<164)&&w>-424)return;const h=reeH(u,w);
  if(w<-300){if(Math.hypot((u-60)/1.25,w+480)<54||Math.abs(u-60)<14&&w>-440&&w<-380)return;reeTree(u,w,put,h,6+(e*3e4%5|0),e<.015);return}
  if(Math.abs(w)<14&&u<0||Math.abs(w-312)<60&&u>280&&u<900||reeSq(u,w))return;if(u>655&&w>-215&&w<95){if(u>806&&Math.abs(w+60)>20&&e<.004)reeTree(u,w,put,h,6);return}
  const B=reeBlk(u,w);if(B){if(e<.005&&Math.min(u-B[0],B[1]-u,w-B[2],B[3]-w)>16)reeTree(u,w,put,h,5);return}if(e>.006||h===G+40)return;for(const[a,c]of[[4,0],[-4,0],[0,4],[0,-4]])if(reeBlk(u+a,w+c))return;reeTree(u,w,put,h,5+(e*3e4%4|0))}
/* ---------- 共用零件 ---------- */
const reeArch=(s,y,w,h1,h)=>y<=h1?s<=w:y<=h&&s<=w*Math.pow(Math.max(0,1-Math.pow((y-h1)/(h-h1+.6),1.7)),.75),reeRnd=(s,y,w,h1)=>y<=h1?s<=w:s*s+(y-h1)*(y-h1)<=w*w+.6;
const reeOld=(u,y,w)=>{const e=hash(u>>1,y,w>>1);return e<.42?DSTONE:e<.72?SANDSTONE:e<.9?BXCO+2:TERRA+1};// 被煤煙燻黑的布拉格砂岩
/* 尖塔：方形或圓形底座往上收，頂上金球；r0 底半寬、h 高 */
const reeSpire=(p,U,Y,W,r0,h,k,sq,tip=GOLDL)=>{for(let y=0;y<=h;y++){const r=r0*(1-y/h),R=Math.round(r);if(sq){for(let a=-R;a<=R;a++)for(let c=-R;c<=R;c++)if(Math.max(Math.abs(a),Math.abs(c))>=R-1)p(U+a,Y+y,W+c,k)}else p.disc(U,Y+y,W,r,(a,c)=>Math.hypot(a,c)>r-1.6?k:AIR)}p(U,Y+h+1,W,tip);p(U,Y+h+2,W,tip)};
/* 方塔：空心，四面開窗；fl 每層高度 */
const reeTow=(p,U,W,a,b,y0,y1,k,fl=9,win=1)=>{for(let y=y0;y<=y1;y++)for(let u=-a;u<=a;u++)for(let w=-b;w<=b;w++){const e=Math.abs(u)===a||Math.abs(w)===b;let q=e?(typeof k==='function'?k(U+u,y,W+w):k):(y-y0)%fl===0&&y>y0?PLANKS:AIR;const f=(y-y0)%fl;if(e&&f===fl-1)q=SANDSTONE;if(e&&win&&f>=3&&f<=6&&(Math.abs(u)===a&&Math.abs(w)<=1&&!(f===6&&w)||Math.abs(w)===b&&Math.abs(u)<=1&&!(f===6&&u)))q=GLASS;p(U+u,y,W+w,q)}};
/* 人像：站在台座上的雕像，t 決定姿勢 */
const reeStat=(p,u,y,w,k,t,f=1)=>{p.box(u-1,y,w-1,u+1,y+1,w+1,SANDSTONE);p.box(u,y+2,w,u,y+4,w,k);p(u,y+5,w,k);if(t%4===0){p(u-1,y+4,w,k);p(u+1,y+4,w,k);p(u+1,y+5,w,k)}else if(t%4===1){p(u-1,y+2,w,k);p(u-1,y+3,w,k);p(u+1,y+3,w,k)}else if(t%4===2){p(u,y+3,w+f,k);p(u+1,y+2,w,k);p(u+1,y+3,w,k);p(u+1,y+4,w,k)}else{p(u-1,y+2,w,k);p(u+1,y+2,w,k);p(u-1,y+3,w,k);p(u-1,y+4,w,k)}};
const reeLamp=(p,u,y,w)=>{p.box(u,y,w,u,y+2,w,BXPN+1);p(u,y+3,w,LANTERN)};
/* 只蓋一段：把 p 換成平移過、超出 [lo,hi] 就不放的版本（長橋分成兩個地標蓋） */
const reeClip=(p,du,lo,hi)=>{const q=(u,y,w,k,m)=>{u=Math.round(u);if(u>=lo&&u<=hi)p(u-du,y,w,k,m)};q.box=(a,b,c,d,e,f,k)=>{a=Math.max(a,lo);d=Math.min(d,hi);if(a<=d)p.box(a-du,b,c,d-du,e,f,k)};q.disc=(u,y,w,r,k,ri=-1)=>{for(let a=-Math.ceil(r);a<=r;a++)for(let c=-Math.ceil(r);c<=r;c++){const d=Math.hypot(a,c);if(d<=r+.3&&d>ri+.3)q(u+a,y,w+c,typeof k==='function'?k(a,c,y):k)}};q.chest=(u,...o)=>{if(u>=lo&&u<=hi)p.chest(u-du,...o)};return q};
function reeBridge(p){// 查理大橋：沿 u 軸，東端是舊城橋塔、西端是小城橋塔
  const dk=u=>Math.round(4*reeS((258-Math.abs(u))/70));for(let u=-258;u<=258;u++){const q=((u+258)%32.25)-16.1,D=dk(u),pier=Math.abs(q)>11.6,x=Math.abs(q)/11.6,top=pier?-13:Math.round(-5+(D+2)*Math.sqrt(Math.max(0,1-x*x)));
    for(let w=-5;w<=5;w++){for(let y=pier?-13:Math.max(top,-4);y<D;y++)if(pier||y>=top)p(u,y,w,reeOld(u,y,w));p(u,D,w,Math.abs(w)>=4?SANDSTONE:hash(u,1,w)<.55?COBBLE:BXCO+2)}for(const s of[-5,5])p(u,D+1,s,reeOld(u,D,s));
    if(pier){const n=Math.round(5*(1-(Math.abs(Math.abs(q)-16.1)/4.6)));for(let k=1;k<=n+1;k++)for(const s of[-1,1])for(let y=-13;y<=0-(k>3?1:0);y++)p(u,y,s*(5+k),reeOld(u,y,k))}}
  for(let i=1;i<=15;i++){const u=-258+Math.round(i*32.25),D=dk(u);for(const s of[-1,1]){const k=i===5&&s<0?GOLDL:i%3===0?BXCO+2:i%3===1?DSTONE:BXCO+3;p.box(u-1,D+1,s*6-1,u+1,D+1,s*6+1,SANDSTONE);reeStat(p,u,D+1,s*6,k,i+(s>0?2:0),-s);if(i===5&&s<0){p.box(u,D+3,s*6,u,D+8,s*6,DSTONE);p.box(u-2,D+6,s*6,u+2,D+6,s*6,DSTONE);p.box(u,D+4,s*6+1,u,D+6,s*6+1,GOLDL);p(u-1,D+6,s*6+1,GOLDL);p(u+1,D+6,s*6+1,GOLDL)}}if(i<15)for(const s of[-1,1])reeLamp(p,u+16,dk(u+16)+1,s*5)}
  // 橋塔：城門拱道、哥德式雕像牆、陡峭的石板屋頂和四個角樓
  const tw=(U,W,a,b,h,gate)=>{reeTow(p,U,W,a,b,1,h,reeOld,10);if(gate){for(let u=-a;u<=a;u++)for(let w=-b;w<=b;w++)for(let y=1;y<=10;y++)if(Math.abs(w)<=b-1){const g=reeArch(Math.abs(w),y,3,5,9);p(U+u,y,W+w,g?AIR:reeOld(u,y,w))}p.box(U-a,11,W-b,U+a,11,W+b,SANDSTONE)}
    for(let k=-b;k<=b;k+=2)for(const s of[-a-1,a+1]){p(U+s,h,W+k,SANDSTONE);p(U+s,h+1,W+k,SANDSTONE)}p.box(U-a-1,h,W-b-1,U+a+1,h,W+b+1,SANDSTONE);for(let y=0;y<=13;y++){const x=Math.max(0,Math.round(a*(1-y/13))),z=Math.max(1,Math.round(b*(1-y/20)));for(let u=-x;u<=x;u++)for(let w=-z;w<=z;w++)if(Math.abs(u)>=x-1||Math.abs(w)>=z-0)p(U+u,h+1+y,W+w,KWARA)}for(const s of[-1,1])p(U,h+15,W+s,GOLDL);
    for(const s of[-1,1])for(const t of[-1,1]){p.box(U+s*a-(s<0?1:0),h-2,W+t*b-(t<0?1:0),U+s*a+(s>0?1:0),h+4,W+t*b+(t>0?1:0),SANDSTONE);reeSpire(p,U+s*a,h+5,W+t*b,1.4,5,KWARA,1)}};
  tw(251,0,5,5,31,1);for(const u of[245,257])for(let k=0;k<3;k++){p.box(u,14,-2+k*2,u,17,-2+k*2,k===1?GOLDL:SANDSTONE);p(u,19,-3+k*3,[TERRA+2,BXCO+6,BXCO+9][k])}
  tw(-251,-11,4,5,27,0);tw(-251,10,4,4,16,0);for(let w=-6;w<=5;w++)for(let u=-253;u<=-249;u++)for(let y=1;y<=13;y++)p(u,y,w,reeArch(Math.abs(w),y,4,5,9)?AIR:y===13&&w%2?AIR:reeOld(u,y,w));
  // 舊城橋塔可以上去
  p.box(248,1,4,248,32,4,GLIFT);p.box(249,1,4,251,3,4,AIR);p.box(248,1,3,248,2,3,AIR);p.box(249,33,3,253,34,4,AIR);p.box(247,32,-3,254,32,3,PLANKS);p.box(247,33,-3,253,35,3,AIR);p(248,32,4,GLIFT);p.box(248,33,3,248,34,4,AIR);p.chest(252,33,-2,5,1);p(250,36,0,GLOW);p.chest(-240,1,-3,5,0)}
const REEB={
 charles(p){reeBridge(reeClip(p,129,0,262))},charles2(p){reeBridge(reeClip(p,-129,-262,-1))},
 orloj(p){// 舊市政廳塔樓與天文鐘：塔高 70，鐘在南面（+w）
  reeTow(p,0,0,5,5,1,42,reeOld,8);p.box(-6,43,-6,6,43,6,SANDSTONE);for(let k=-6;k<=6;k++)for(const s of[-6,6]){p(k,44,s,k%2?SANDSTONE:BXPN+1);p(s,44,k,k%2?SANDSTONE:BXPN+1)}reeTow(p,0,0,4,4,44,50,reeOld,8,0);for(const s of[-1,1]){p.box(s*4,44,0,s*4,45,0,AIR);p.box(-1,47,s*4,1,49,s*4,BXCO);p(0,48,s*4,GOLDL)}
  for(const s of[-1,1])for(const t of[-1,1]){p.box(s*5,45,t*5,s*5,51,t*5,SANDSTONE);reeSpire(p,s*5,52,t*5,1.4,6,KWARA,1)}reeSpire(p,0,51,0,4,11,KWARA,1);p.box(-1,60,-1,1,63,1,SANDSTONE);reeSpire(p,0,63,0,1.4,5,KWARA,1);
  // 天文鐘：上面是星盤、下面是月曆盤，兩側小雕像，頂上兩扇使徒窗
  p.box(-4,1,6,4,19,6,SANDSTONE);for(let y=1;y<=4;y++)p.box(-1,y,6,1,y,6,y<4?BXWD+1:DSTONE);for(const[Y,ty]of[[13,0],[7,1]])for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){const d=Math.hypot(a,b);if(d<=3.3)p(a,Y+b,7,d>2.6?(ty?GOLDL:BXCO+3):ty?(d<1.2?BXCO+9:(a+b)%2?GOLDL:BXCO+6):d<.5?GOLDL:b<-1?BXCO+5:b<0&&a<0?TERRA:(a===b||a===-b)&&a>0?GOLDL:BXCO+9)}
  for(const Y of[7,13])for(const s of[-1,1]){p.box(s*4,Y-3,7,s*4,Y-2,7,DSTONE);p.box(s*4,Y-1,7,s*4,Y+1,7,[BXCO+2,TERRA,BXCO+6,BXCO+9][(Y>9?2:0)+(s>0?1:0)]);p(s*4,Y+2,7,SANDSTONE)}for(const s of[-1,1])p.box(s*2-(s<0?1:0),17,7,s*2+(s>0?1:0),18,7,BXCO+9);p(0,18,7,GOLDL);p.box(-4,20,7,4,20,7,SANDSTONE);for(let i=0;i<4;i++)p.box(-4+i,21+i,6,4-i,21+i,6,KWARA);
  // 西側相連的市政廳老房子和東側禮拜堂凸窗
  const hs=(a,b,H0,K,rk)=>{for(let y=1;y<=H0;y++)for(let u=a;u<=b;u++)for(let w=-6;w<=5;w++){const e=u===a||u===b||w===-6||w===5,f=(y-1)%5;p(u,y,w,e?(f>1&&f<4&&(u-a)%3===1&&u<b&&(w===5||w===-6)?GLASS:f===4?SANDSTONE:K):f===4?PLANKS:AIR)}for(let i=0;i<=5;i++)for(let u=a;u<=b;u++)for(const w of[-6+i,5-i]){p(u,H0+1+i,w,BRICK);if(u===a||u===b)for(let z=-6+i;z<=5-i;z++)p(u,H0+1+i,z,K)}p.box(a+4,1,5,a+4,2,5,AIR)};
  hs(-17,-6,15,TERRA,1);hs(-29,-18,15,CALCITE,1);hs(-41,-30,20,ROSES,1);for(let y=12;y<=24;y++)p.disc(5,y,0,3,(a,c)=>a<0?AIR:Math.hypot(a,c)>2?(y>14&&y<22&&(a+c)%2===0?SGLASS+(y%4):SANDSTONE):y===12?SANDSTONE:AIR);reeSpire(p,6,25,0,3,6,KWARA);
  p.box(-1,1,-5,1,3,-5,AIR);p.box(3,1,-3,3,43,-3,GLIFT);p.box(3,44,-3,3,45,-3,AIR);for(let y=9;y<=41;y+=8)p(3,y,-3,GLIFT);p.box(3,1,-4,3,2,-4,AIR);p(-3,9,3,PLANKS);p.box(4,44,-3,4,45,-3,AIR);p(0,8,0,GLOW);p(0,46,0,LANTERN);p.chest(-3,44,2,5,1);p.chest(-3,1,-2,1,0);
  // 揚·胡斯紀念碑（廣場中間）和長椅
  p.disc(30,1,-32,7,BXCO+2);p.disc(30,2,-32,5,BXCO+2);p.box(27,3,-34,33,3,-30,CU3);p.box(30,4,-32,30,8,-32,CU3);p(29,7,-32,CU3);p(31,7,-32,CU3);for(const[a,c]of[[27,-33],[32,-31],[28,-30],[33,-33]])p.box(a,4,c,a,5,c,CU3);for(const[u,w]of[[20,20],[20,-20],[42,24],[-20,30],[40,40]])reeLamp(p,u,1,w);
  // 市集：紅白條紋頂的攤位
  [[14,30],[22,34],[30,30],[-14,36],[-6,40],[2,36],[38,14],[38,22]].forEach(([u,w],i)=>{for(const a of[-2,2])for(const c of[-1,1])p.box(u+a,1,w+c,u+a,2,w+c,BXWD+10);p.box(u-1,1,w,u+1,1,w,[BXWD+1,PUMPKIN,MELON][i%3]);for(let a=-2;a<=2;a++)p.box(u+a,3,w-1,u+a,3,w+1,a%2?BXCO:i%2?RWOOL:BXCO+6);p(u,4,w,LANTERN)})},
 tyn(p){// 提恩教堂：正面朝西（−u），雙塔 80 公尺；中殿 52 長、29 寬
  const N=reeOld;for(let y=1;y<=36;y++)for(let u=-26;u<=28;u++)for(let w=-14;w<=14;w++){const b=Math.abs(w),apse=u>20?14-(u-20)*.9:14,nv=b<=6,top=nv?28:17,e=b>=Math.floor(apse)||u===-26||u===28||y===top&&1;if(b>apse||y>top)continue;let k=AIR;
    if(e)k=y===top?SANDSTONE:N(u,y,w);else if(!nv&&y>=top-1)k=CALCITE;else if(nv&&y>=26&&Math.abs(b)>=8-(y-25)*2)k=CALCITE;if(b===7&&u<20&&(u+22)%8<2)k=y===7||y===15||y===22?SEALAN:CALCITE;if(b===7&&y>=11&&u<21&&y<=17&&k===AIR&&(y-10)>=6-Math.abs((((u+22)%8)+8)%8-4.5)*1.6)k=CALCITE;
    if(b>=Math.floor(apse)&&u<20&&u>-20&&y>4&&y<14&&(((u+22)%8)+8)%8===4)k=SGLASS+(y%4);if(u>21&&b>=Math.floor(apse)-0&&y>5&&y<24&&w%4===0)k=SGLASS+((y+b)%4);p(u,y,w,k)}
  for(let u=-26;u<=27;u++)for(const s of[-1,1])for(let y=18;y<=28;y++)p(u,y,s*7,y>20&&y<26&&(((u+22)%8)+8)%8===4?SGLASS+(y%3):N(u,y,s*7));for(let i=0;i<=8;i++)for(let u=-26;u<=22-(i>>1);u++)for(const s of[-1,1]){p(u,29+i*2,s*(8-i),KWARA);p(u,30+i*2,s*(8-i),KWARA)}for(let i=0;i<=6;i++)for(let u=-26;u<=20;u++)for(const s of[-1,1])p(u,18+(i>>0),s*(14-i),KWARA);
  for(let y=29;y<=45;y++)for(let w=-8;w<=8;w++)if(Math.abs(w)<=8-(y-29)/2){p(-26,y,w,N(1,y,w));}p.box(20,1,-14,20,1,14,CALCITE);for(let u=-25;u<=27;u++)for(let w=-13;w<=13;w++)if(Math.abs(w)<=(u>20?13-(u-20)*.9:13))p(u,0,w,(u+w)%2?BXCO+1:BXCO+2);
  // 雙塔：塔身 50、尖頂 30；每座有八支小尖塔和金球
  for(const s of[-1,1]){const W=s*11,r=s>0?5:5;reeTow(p,-26,W,5,r,1,48,N,12);p.box(-32,49,W-r-1,-20,49,W+r+1,SANDSTONE);reeSpire(p,-26,50,W,5,26,KWARA,1);for(const a of[-1,1])for(const c of[-1,1]){p.box(-26+a*5,46,W+c*r,-26+a*5,54,W+c*r,SANDSTONE);reeSpire(p,-26+a*5,55,W+c*r,1.5,9,KWARA,1);p.box(-26+a*3,59,W+c*3,-26+a*3,62,W+c*3,KWARA);reeSpire(p,-26+a*3,62,W+c*3,1.2,6,KWARA,1)}p.box(-32,1,W-1,-30,3,W+1,AIR)}
  // 正面大窗、金色聖母、大門
  for(let y=8;y<=24;y++)for(let w=-4;w<=4;w++)if(reeArch(Math.abs(w),y-7,4,11,17))p(-26,y,w,Math.abs(w)%2&&y%5?SGLASS+((y>>1)+Math.abs(w))%4:SANDSTONE);for(let y=1;y<=6;y++)for(let w=-2;w<=2;w++)if(reeArch(Math.abs(w),y,2,3,6))p.box(-27,y,w,-25,y,w,AIR);p.box(-27,33,-1,-27,38,1,BXCO+3);p.box(-28,34,0,-28,37,0,GOLDL);p(-28,38,0,GOLDL);p(-28,35,1,GOLDL);
  // 前面的提恩學校：一排有山牆的矮樓，底下是拱廊，穿過去才到教堂
  for(let u=-46;u<=-34;u++)for(let w=-22;w<=22;w++){const i=Math.floor((w+22)/11.3),z=(w+22)-i*11.3-5.6,H0=13;for(let y=1;y<=26;y++){const gb=H0+Math.max(0,11-Math.abs(z)*1.9);if(y>gb)break;const f=u===-46||u===-34||Math.abs(w)===22,pass=Math.abs(w)<=2&&y<=5;let k=f?(i%2?BXCO+6:CALCITE):(y%5===0&&y<=H0?PLANKS:y>=gb-1.2?BRICK:AIR);if(f&&y>6&&y<H0+4&&(y%5===2||y%5===3)&&Math.abs(Math.round(z))%3===1)k=GLASS;if(y===6&&f)k=SANDSTONE;if(u<=-43&&y<=5&&reeRnd(Math.abs(Math.abs(Math.round(z))-2.5),y,1.6,3))k=AIR;if(pass)k=AIR;else if(Math.abs(w)===3&&y<=5&&!f)k=CALCITE;p(u,y,w,k)}}
  p.box(-34,0,-22,-27,0,22,COBBLE);for(const s of[-1,1])p.box(-33,1,s*17,-32,3,s*17,AIR);
  // 主祭壇、管風琴、長椅
  p.box(22,1,-3,24,2,3,CALCITE);p.box(25,1,-4,25,14,4,BXCO+3);for(let y=3;y<=13;y+=2)p.box(24,y,-3,24,y,3,GOLDL);p.box(24,6,-1,24,10,1,ROSES);p(24,14,0,GOLDL);p.box(-25,10,-5,-22,10,5,PLANKS);for(let w=-4;w<=4;w++)p.box(-24,11,w,-24,14+(Math.abs(w)>>1),w,GOLDL);for(let u=-16;u<=14;u+=3)for(const s of[-1,1])p.box(u,1,s>0?2:-5,u,1,s>0?5:-2,BXWD+10);
  for(let u=-14;u<=18;u+=8){p(u,10,0,LANTERN);p.box(u,11,0,u,25,0,CHAIN);for(const s of[-1,1])p(u,15,s*11,GLOW)}p.chest(23,1,-6,0,1);p.chest(-23,1,12,1,1)},
 parl(p){// 匈牙利國會：長邊沿 w（268），深 123；正門在東（+u）科蘇特廣場，西面對著多瑙河
  const M=CALCITE,N=BXCO,R=TERRA+2,L=134;
  const wall=(y,s)=>{const f=(y-1)%9,x=((s%5)+5)%5;return y%9===0?N:x===2&&f>=1&&f<=6?(f===6?N:GLASS):x===0?N:M};
  // 主體：長翼深 44，中央橫翼深 123，兩端和中間突出的樓閣
  const box=(u0,u1,w0,w1,H0,rh)=>{for(let y=1;y<=H0;y++)for(let u=u0;u<=u1;u++)for(let w=w0;w<=w1;w++){const eu=u===u0||u===u1,ew=w===w0||w===w1;p(u,y,w,eu?wall(y,w):ew?wall(y,u):y%9===0?(y===H0?M:PLANKS):AIR)}const a=(u1-u0)/2,b=(w1-w0)/2,m=Math.min(a,b);for(let y=0;y<=rh;y++){const c=y/rh*m*.86;for(let u=u0;u<=u1;u++)for(let w=w0;w<=w1;w++){const d=Math.min(u-u0,u1-u,w-w0,w1-w);if(d>=c-.01&&d<c+1.6)p(u,H0+1+y,w,y===rh?BXCO+2:R)}if(y===rh)p.box(Math.ceil(u0+c),H0+1+y,Math.ceil(w0+c),Math.floor(u1-c),H0+1+y,Math.floor(w1-c),BXCO+2)}
    for(let w=w0;w<=w1;w+=5)for(const u of[u0,u1]){p.box(u,H0+1,w,u,H0+3,w,N);p(u,H0+4,w,M)}for(let u=u0;u<=u1;u+=5)for(const w of[w0,w1]){p.box(u,H0+1,w,u,H0+3,w,N);p(u,H0+4,w,M)}};
  box(-22,22,-L+10,L-10,27,13);for(const s of[-1,1]){const c=s*(L-13);box(-34,34,c-13,c+13,27,14);const c2=s*64;box(-30,30,c2-17,c2+17,36,18)}box(-61,61,-19,19,27,12);box(-27,27,-24,24,36,10);
  // 小尖塔：每個樓閣的四角
  const pin=(u,w,h,r=2)=>{for(let y=1;y<=h;y++)p.disc(u,y,w,r,(a,c)=>Math.hypot(a,c)>r-1?(y%9===0?N:y>h-7&&y<h-1&&(a===0||c===0)?AIR:M):AIR);reeSpire(p,u,h+1,w,r,Math.round(h*.32),M,0,GOLDL)};
  for(const s of[-1,1])for(const t of[-1,1]){pin(s*34,t*(L-1),38);pin(s*34,t*(L-26),38);pin(s*30,t*47,46,2.6);pin(s*30,t*81,46,2.6);pin(s*61,t*19,36);pin(s*27,t*24,48,2.6)}
  // 圓頂：十六邊形鼓座、肋拱、尖端 96
  for(let y=28;y<=52;y++)p.disc(0,y,0,14,(a,c)=>{const d=Math.hypot(a,c);if(d<=12.6)return AIR;const t=Math.atan2(c,a)/Math.PI*8,x=Math.abs(t-Math.round(t));return x<.16?N:y>=38&&y<=48&&x>.24?GLASS:y%6===0?N:M});for(let i=0;i<16;i++){const t=i*Math.PI/8,x=Math.round(Math.cos(t)*17),z=Math.round(Math.sin(t)*17);p.box(x,28,z,x,48,z,M);reeSpire(p,x,49,z,1,7,N,0,N);for(let k=0;k<3;k++)p(Math.round(Math.cos(t)*(16-k)),45+k*2,Math.round(Math.sin(t)*(16-k)),N)}
  for(let y=53;y<=76;y++){const Rd=y=>14*Math.pow(Math.max(0,1-Math.pow((y-53)/24,2)*.93),.62),r=Rd(y),ri=Math.min(r-1.8,Rd(y+1)-.8);p.disc(0,y,0,r,(a,c)=>{const d=Math.hypot(a,c);if(d<ri)return AIR;const g=Math.atan2(c,a)/Math.PI*8;return Math.abs(g-Math.round(g))<.13?N:y%7===0?BXCO+2:R})}p.disc(0,77,0,4,N);for(let y=78;y<=82;y++)p.disc(0,y,0,3,(a,c)=>Math.hypot(a,c)>2&&(a*c===0||Math.abs(a)===Math.abs(c))?M:AIR);reeSpire(p,0,83,0,3,10,M,0,GOLDL);p(0,95,0,TERRA+2);
  // 河岸一側的拱廊
  for(let w=-L+27;w<=L-27;w++)if(Math.abs(w)>25&&!(Math.abs(Math.abs(w)-64)<19))for(let y=1;y<=8;y++){const x=((w%5)+5)%5;p(-25,y,w,x===0||y===8||y===7&&x!==2&&x!==3?N:AIR);p.box(-24,8,w,-23,8,w,M)}
  // 內部：東門 → 96 級主樓梯 → 圓頂大廳（聖冠）→ 南北兩個議事廳
  p.box(20,1,-9,60,26,9,AIR);for(let u=20;u<=60;u++)for(const s of[-10,10])for(let y=1;y<=26;y++)p(u,y,s,(u%6===0)?(y%6===3?SEALAN:GOLDL):y%9===0?GOLDL:y<6?ROSES:BXCO+6);for(let u=20;u<=60;u++)for(let w=-9;w<=9;w++){p(u,26,w,u%6===0&&w%6===0?GLOW:(u%6===0||w%6===0)?GOLDL:BXCO+9);p(u,0,w,(u+w)%2?CALCITE:TERRA)}
  p.box(60,1,-2,62,6,2,AIR);p.box(59,1,-2,61,6,2,AIR);p.box(61,7,-4,62,8,4,N);for(const w of[-7,7])p.box(61,1,w-1,61,4,w+1,GLASS);for(let i=0;i<9;i++){p.box(46-i,1,-6,46-i,1+i,6,CALCITE);p.box(46-i,1+i,-2,46-i,1+i,2,RWOOL);for(const s of[-6,6])p(46-i,2+i,s,GOLDL)}p.box(13,1,-9,37,9,9,CALCITE);for(let u=13;u<=37;u++)for(let w=-9;w<=9;w++)p(u,9,w,Math.abs(w)<=2?RWOOL:(u+w)%2?CALCITE:BXCO+1);p.box(13,10,-9,37,25,9,AIR);for(let u=22;u<=52;u+=10)for(const s of[-1,1])p(u,24,s*4,GLOW);
  for(let y=1;y<=50;y++)p.disc(0,y,0,13.4,(a,c)=>{const d=Math.hypot(a,c);if(y<9)return d<12?CALCITE:M;if(y===9)return d<3?RWOOL:(Math.round(d)%4===0?GOLDL:(a+c)%2?CALCITE:BXCO+1);const t=Math.atan2(c,a)/Math.PI*8,x=Math.abs(t-Math.round(t));if(d>11.4)return y>37&&y<49?(x<.16?GOLDL:GLASS):x<.17?(y%5===0?SEALAN:ROSES):y%9===0?GOLDL:y>30?BXCO+6:BXCO;return y>=10&&d>10&&x<.12&&y<30?TERRA:AIR});for(let y=51;y<=60;y++)p.disc(0,y,0,12.4*Math.sqrt(Math.max(0,1-Math.pow((y-50)/10.5,2)))+1.2,(a,c)=>{const r=12.4*Math.sqrt(Math.max(0,1-Math.pow((y-50)/10.5,2)));return Math.hypot(a,c)>r-.6?((a*c===0||Math.abs(a)===Math.abs(c))?(y%2?GLOW:GOLDL):BXCO+9):AIR});p.disc(0,61,0,6,GOLDL);
  p.box(-1,10,-1,1,10,1,ROSES);p(0,11,0,GOLDL);p(0,12,0,GLASS);for(const s of[-1,1])for(const t of[-1,1]){reeLamp(p,s*3,10,t*3);p(s*7,31,t*7,GLOW)}for(let i=0;i<16;i++){const t=(i+.5)*Math.PI/8;p(Math.round(Math.cos(t)*12),29,Math.round(Math.sin(t)*12),GLOW)}p.box(10,10,-3,14,16,3,AIR);
  for(const s of[-1,1]){const c=s*64,W0=(a,b)=>s>0?[a,b]:[-b,-a];{const[a,b]=W0(10,47);p.box(-4,10,a,4,17,b,AIR);p.box(-4,9,a,4,9,b,CALCITE);p.box(-1,9,a,1,9,b,RWOOL);for(let w=a;w<=b;w++){for(const u of[-5,5])for(let y=10;y<=17;y++)p(u,y,w,w%6===0?GOLDL:BXCO+6);p.box(-4,18,w,4,18,w,w%6===0?GOLDL:CALCITE);if(w%8===0)p(0,17,w,LANTERN)}p.box(-3,10,s*46,3,15,s*49,AIR)}
   // 議事廳：馬蹄形階梯座位
   p.box(-14,9,c-13,14,9,c+13,PLANKS);p.box(-14,10,c-13,14,33,c+13,AIR);for(let y=10;y<=33;y++)for(let k=-14;k<=14;k++){const q=y%6===0&&k%3===0?SEALAN:y%8===0?GOLDL:y<15?BXWD+10:k%5===0?GOLDL:BXCO+6;p(-15,y,c+Math.max(-13,Math.min(13,k)),q);p(15,y,c+Math.max(-13,Math.min(13,k)),q);if(!(Math.abs(k)<=3&&y<=14)){p(k,y,c-14*s,q)}p(k,y,c+14*s,q)}for(let r=5;r<=12;r+=1.5)for(let a=-90;a<=90;a+=3){const t=a/180*Math.PI,z=c-2*s-Math.cos(t)*r*s,x=Math.sin(t)*r,h=Math.floor((r-5)/3);if(Math.abs(x)>1.2)p.box(Math.round(x),10,Math.round(z),Math.round(x),10+h,Math.round(z),(Math.round(r*2)%2)?RWOOL:BXWD+10)}
   p.box(-4,10,c+8*s-1,4,11,c+8*s+1,BXWD+10);p.box(-2,12,c+10*s-(s>0?0:1),2,16,c+10*s+(s>0?1:0),GOLDL);for(let x=-12;x<=12;x+=4)for(let z=-10;z<=10;z+=5)p(x,34,c+z,GLOW);for(const x of[-7,7])for(const z of[-6,6]){p.disc(x,18,c+z,1,LANTERN);p.box(x,19,c+z,x,33,c+z,CHAIN)}}
  p.chest(3,10,-6,5,2);p.chest(11,10,64,0,1);p.chest(52,1,7,4,0);p.box(-1,10,-9,1,10,-9,RWOOL)},
 chain(p){// 塞切尼鏈橋：沿 u 軸；橋塔相距 202
  const dk=u=>Math.round(6*reeS((190-Math.abs(u))/40)),K=(u,y,w)=>y%4===0?BXCO+1:hash(u>>1,y,w>>1)<.5?SANDSTONE:BXWD+1;
  for(let u=-190;u<=190;u++){const D=dk(u);for(let w=-7;w<=7;w++){const s=Math.abs(w)>4;p(u,D,w,s?BXCO+1:w===0&&u%6<3?ROADL:ROAD);if(Math.abs(u)<158)p(u,D-1,w,BXCO+3);else for(let y=0;y<D;y++)p(u,y,w,K(u,y,w))}for(const s of[-7,7]){p(u,D+1,s,BXPN+1)}
    const a=Math.abs(u),c=a<=101?9+Math.pow(a/101,2)*21:30-(a-101)/85*25;if(a>4&&a<186)for(const s of[-5,5]){p(u,Math.round(c),s,BXCO+3);p(u,Math.round(c)+1,s,BXCO+3);if(u%4===0)for(let y=D+1;y<c;y++)p(u,y,s,BXPN+1)}}
  for(const s of[-1,1]){const U=s*101;for(let y=-13;y<=36;y++){const b=y<0?6:y<30?4:5,W=y<0?13:y<30?10:11;for(let u=-b;u<=b;u++)for(let w=-W;w<=W;w++)if(y<0&&Math.abs(w)>9&&Math.abs(u)+Math.abs(w)-9>6||y>4&&y<30&&reeRnd(Math.abs(w),y-6,4,13));else p(U+u,y,w,y>=30&&y%2?SANDSTONE:K(u,y,w))}for(let u=-4;u<=4;u++)for(let y=7;y<=22;y++)for(let w=-4;w<=4;w++)if(reeRnd(Math.abs(w),y-6,4,12))p(U+u,y,w,AIR);p.box(U-4,37,-10,U+4,37,10,BXCO+1);
    for(const t of[-1,1]){p.box(U+t*5,19,-1,U+t*5,22,1,CU3);p.box(U-5,25,-9,U+5,25,9,BXCO+1);reeLamp(p,U+t*7,7,-6);reeLamp(p,U+t*7,7,6);
     // 橋頭的石獅子
     const x=s*184,z=t*10;for(let y=0;y<=4;y++)p.disc(x,y,z,3,K(x,y,z));p.box(x-3,5,z-1,x+2,6,z+1,BXCO+1);p.box(x+s*2,7,z-1,x+s*2+s,8,z+1,BXCO+1);p.box(Math.min(x+s*2,x+s*4),7,z,Math.max(x+s*2,x+s*4),8,z,BXCO+1);p(x+s*4,5,z,BXCO+1);p(x-s*4,5,z,BXCO+1)}
    p.box(U-3,7,8,U-3,37,8,GLIFT);p.box(U-3,7,4,U-3,8,7,AIR);p.box(U-3,38,8,U-3,39,8,AIR);p.box(U-4,38,-9,U+4,39,9,AIR);for(let w=-10;w<=10;w+=2)for(const t of[-4,4])p(U+t,38,w,BXCO+1);p.box(U-3,7,8,U-3,8,8,GLIFT);p.chest(U+2,38,s*6,5,s>0?1:0)}
  for(let u=-80;u<=80;u+=20)for(const s of[-7,7])p(u,8,s,LANTERN)},
 bastion(p){// 漁人堡：沿 w 軸 140，面向東邊的多瑙河；七座圓錐頂的塔代表七個馬扎爾部族
  const K=(u,y,w)=>hash(u>>1,y,w>>1)<.75?CALCITE:BXCO;
  for(let w=-68;w<=68;w++){const x=((w+68)%6);for(let u=-3;u<=4;u++){const f=u===4||u===-3;for(let y=-18;y<=8;y++)p(u,y,w,y<=0?(u===4&&y%5===0?BXCO+1:K(u,y,w)):y===8?BXCO+1:f&&(x===0||y>=6&&!(x>=2&&x<=4&&y===6))?BXCO:AIR);p(u,9,w,f?(x%2===0?BXCO:BXPN):AIR);if(f&&x===0){p(u,10,w,BXCO)}}if(x===3&&w%12===7)p(0,7,w,GLOW)}
  const tw=(W,U,r,h,sp)=>{for(let y=-18;y<=h;y++)p.disc(U,y,W,r,(a,c)=>{const d=Math.hypot(a,c),t=Math.atan2(c,a)/Math.PI*4,x=Math.abs(t-Math.round(t));if(y<=0||y===8||y===16||y===24&&h>30)return y===0?BXCO+1:K(U+a,y,W+c);if(d<=r-1.2)return AIR;const f=(y-1)%8;return f>=1&&f<=5&&x>.3?AIR:f===6||f===7?BXCO:CALCITE});p.disc(U,h+1,W,r+.6,BXCO+1);reeSpire(p,U,h+2,W,r+.4,sp,CALCITE,0,BXCO);for(let i=0;i<8;i++){const t=i*Math.PI/4;p(U+Math.round(Math.cos(t)*r*.62),h+2+Math.round(sp*.35),W+Math.round(Math.sin(t)*r*.62),BXCO+3)}
    // 兩側和靠廣場一面開門，讓走廊穿過去
    for(const Y of[1,9]){p.box(U-1,Y,W-Math.ceil(r)-1,U+1,Y+3,W+Math.ceil(r)+1,AIR);if(Y<9)p.box(U-Math.ceil(r)-1,Y,W-1,U,Y+3,W+1,AIR)}p(U,15,W,GLOW);p(U,7,W,GLOW)};
  for(const s of[-1,1]){tw(s*66,0,5,16,13);tw(s*42,0,4,16,11);tw(s*21,0,4,16,11)}tw(0,0,7,32,19);p.box(3,9,3,3,24,3,GLIFT);p.box(3,17,2,3,18,2,AIR);p.box(3,25,3,3,26,3,AIR);p.box(3,9,2,3,10,2,AIR);
  // 靠廣場的兩道樓梯上到城牆頂
  for(const s of[-1,1])for(let i=0;i<8;i++)for(let u=-6;u<=-4;u++){p.box(u,1,s*(22+i),u,i+1,s*(22+i),BXCO+1)}for(const s of[-1,1]){p.box(-6,8,Math.min(s*30,s*32),-4,8,Math.max(s*30,s*32),BXCO+1);p.box(-6,1,Math.min(s*30,s*32),-4,7,Math.max(s*30,s*32),CALCITE);p.box(-3,9,Math.min(s*30,s*32),-3,11,Math.max(s*30,s*32),AIR)}
  // 聖史蒂芬騎馬像
  const q=[-16,24];p.disc(q[0],1,q[1],5,BXCO+1);p.box(q[0]-2,2,q[1]-4,q[0]+2,6,q[1]+4,CALCITE);p.box(q[0]-1,9,q[1]-2,q[0]+1,10,q[1]+2,CU3);for(const a of[-1,1])for(const c of[-2,2])p.box(q[0]+a,7,q[1]+c,q[0]+a,8,q[1]+c,CU3);p.box(q[0],11,q[1]+3,q[0],12,q[1]+3,CU3);p(q[0],12,q[1]+4,CU3);p.box(q[0],11,q[1],q[0],13,q[1],CU3);p(q[0],14,q[1],GOLDL);p.box(q[0]+1,11,q[1]+1,q[0]+1,15,q[1]+1,GOLDL);p.box(q[0],14,q[1]+1,q[0]+2,14,q[1]+1,GOLDL);
  p.chest(-3+1,9,50,5,1);p.chest(0,25,4,5,1);for(const w of[-34,-12,12,34])reeLamp(p,-9,1,w)},
 matthias(p){// 馬加什教堂：正面朝西（−u），彩色菱格瓦屋頂，南側高塔 79
  const K=(u,y,w)=>hash(u>>1,y,w>>1)<.7?CALCITE:BXCO,RT=(u,y)=>{const a=((u+y*1)%8+8)%8,b=((u-y)%8+8)%8;return a===0||b===0?BXCO+6:a===4&&b===4?BXCO+9:(a+b)%8<4?TERRA+3:TERRA};
  for(let y=1;y<=17;y++)for(let u=-26;u<=26;u++)for(let w=-12;w<=12;w++){const b=Math.abs(w),lim=u>18?12-(u-18):12;if(b>lim)continue;const e=b===lim||u===-26||u===26||u>18&&b>=lim-1,x=((u+24)%8+8)%8;let k=e?(y===17?BXCO+1:b>=lim-1&&y>3&&y<14&&x>=3&&x<=4&&u<24?SGLASS+(y%4):K(u,y,w)):AIR;if(!e&&b===6&&x<2&&u<18)k=y===5||y===11?SEALAN:(y+u+40)%4<2?TERRA:BXCO+4;if(!e&&b===6&&y>=11&&u<18&&k===AIR&&y-10>=5-Math.abs(x-4.5))k=(u+y)%3?PALE:TERRA;if(y===17&&!e)k=(u+w)%4?BXCO+9:GOLDL;p(u,y,w,k)}
  for(let u=-25;u<=25;u++)for(let w=-11;w<=11;w++)if(Math.abs(w)<=(u>18?11-(u-18):11))p(u,0,w,(u>>1)+(w>>1)&1?TERRA:CALCITE);
  for(let i=0;i<=12;i++)for(let u=-26;u<=(26-Math.max(0,i-0));u++)for(const s of[-1,1]){const z=s*(12-i);for(const y of[18+i,19+i])if(u<=26-Math.abs(z)*0-(u>18?0:0)&&!(u>18&&Math.abs(z)>26-u+4))p(u,y,z,RT(u,y))}for(let i=0;i<=12;i++)for(let w=-(12-i);w<=12-i;w++)p(-26,18+i,w,K(1,i,w));p.box(-26,31,0,14,31,0,BXCO+1);
  // 南塔（+w）：下方方形、上面八角、石造尖頂；北邊是矮的貝拉塔
  reeTow(p,-25,15,4,4,1,38,K,10);for(let y=39;y<=52;y++)p.disc(-25,y,15,4,(a,c)=>Math.hypot(a,c)<=2.8?AIR:y>41&&y<50&&(a===0||c===0)?AIR:K(a,y,c));p.disc(-25,39,15,4.6,BXCO+1);p.disc(-25,53,15,4.6,BXCO+1);for(const a of[-1,1])for(const c of[-1,1]){p.box(-25+a*4,39,15+c*4,-25+a*4,43,15+c*4,CALCITE);reeSpire(p,-25+a*4,44,15+c*4,1,6,BXCO,0,BXCO)}reeSpire(p,-25,54,15,4,23,CALCITE,0,GOLDL);
  reeTow(p,-25,-15,4,4,1,24,K,8);reeSpire(p,-25,25,-15,4.4,14,BRICK,1);
  // 正門、玫瑰窗、祭壇、長椅
  for(let y=1;y<=6;y++)for(let w=-2;w<=2;w++)p(-26,y,w,reeArch(Math.abs(w),y,1,3,6)?AIR:GOLDL);for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){const d=Math.hypot(a,b);if(d<4.4)p(-26,13+b,a,d>3.4?BXCO:Math.round(d)%2?SGLASS+((a+b+8)%4):BXCO)}p.box(19,1,-3,21,2,3,CALCITE);p.box(22,1,-2,22,10,2,GOLDL);p.box(21,4,-1,21,7,1,BXCO+9);for(let u=-14;u<=12;u+=3)for(const s of[-1,1])p.box(u,1,s>0?2:-5,u,1,s>0?5:-2,BXWD+10);
  for(let u=-18;u<=18;u+=9){p(u,9,0,LANTERN);p.box(u,10,0,u,16,0,CHAIN);for(const s of[-1,1])p(u,16,s*9,GLOW)}p.box(-23,1,11,-23,3,13,AIR);p.box(-23,1,17,-23,39,17,GLIFT);p.box(-24,40,16,-23,42,17,AIR);p(-23,40,17,AIR);p(-25,8,15,GLOW);p.chest(-26,40,16,5,1);p.chest(17,1,4,1,1);for(const t of[-1,1])p.box(8,1,t*12,9,3,t*12,AIR)},
 bran(p){// 布蘭城堡：y=58 是岩山頂。從山腳的隧道走到井底，坐升降光柱上中庭（真的城堡也把水井改成了升降梯）
  const B=58,K=(u,y,w)=>{const e=hash(u>>1,y,w>>1);return y<B+5&&e<.35?STONE:e<.8?CALCITE:PALE};
  for(let u=-34;u<=34;u++)for(let w=-22;w<=22;w++)if(Math.hypot(u/1.45,w)<25){for(let y=B-14;y<=B;y++)p(u,y,w,y===B?COBBLE:hash(u,y,w)<.5?STONE:BXCO+1);p.box(u,B+1,w,u,B+9,w,AIR)}
  const wing=(u0,u1,w0,w1,H0,rh)=>{for(let y=1;y<=H0;y++)for(let u=u0;u<=u1;u++)for(let w=w0;w<=w1;w++){const e=u===u0||u===u1||w===w0||w===w1,f=(y-1)%5,t=(u===u0||u===u1)?w-w0:u-u0;p(u,B+y,w,e?(f>1&&f<4&&t%5===2&&y>5?(f===2&&hash(u,y,w)<.3?LITW:GLASS):K(u,B+y,w)):f===4&&y<H0?PLANKS:y===H0?BXWD+10:AIR)}const m=Math.min(u1-u0,w1-w0)/2+1;for(let i=0;i<=m;i++){for(let u=u0-1+i;u<=u1+1-i;u++)for(const w of[w0-1+i,w1+1-i])for(const y of[i,i+(rh>1?1:0)])p(u,B+H0+1+y,w,hash(u,y,w)<.8?BRICK:TERRA+3);for(let w=w0-1+i;w<=w1+1-i;w++)for(const u of[u0-1+i,u1+1-i])for(const y of[i,i+(rh>1?1:0)])p(u,B+H0+1+y,w,hash(u,y,w)<.8?BRICK:TERRA+3)}
    for(let y=4;y<H0;y+=5){p((u0+u1)>>1,B+y,(w0+w1)>>1,LANTERN)}};
  wing(-29,-13,-14,13,20,1);wing(-13,14,-19,-9,15,1);wing(-13,14,9,18,10,1);wing(14,27,-13,12,15,1);
  // 四座塔：方形瞭望塔、圓塔、門塔、火藥塔
  reeTow(p,-20,-13,5,5,B+1,B+32,K,8);reeSpire(p,-20,B+33,-13,6.4,12,BRICK,1);
  for(let y=B-8;y<=B+22;y++)p.disc(-26,y,13,6,(a,c)=>Math.hypot(a,c)>4.6||y<=B?(y>B+14&&y<B+18&&(a===0||c===0)?GLASS:K(a,y,c)):(y-B)%8===0?PLANKS:AIR);reeSpire(p,-26,B+23,13,7.2,13,BRICK);
  for(let y=B-8;y<=B+17;y++)p.disc(25,y,12,5,(a,c)=>Math.hypot(a,c)>3.6||y<=B?K(a,y,c):(y-B)%8===0?PLANKS:AIR);reeSpire(p,25,B+18,12,6.2,11,BRICK);reeTow(p,25,-13,4,4,B+1,B+23,K,8);reeSpire(p,25,B+24,-13,5.4,10,BRICK,1);
  // 中庭：木造迴廊、藤蔓、水井；四面房間都有門
  p.box(-12,B+1,-8,13,B+9,8,AIR);for(let u=-12;u<=13;u++)for(const s of[-1,1]){if(u%4===0)p.box(u,B+1,s*7,u,B+8,s*7,BXWD+10);p(u,B+5,s*8,PLANKS);p(u,B+5,s*7,PLANKS);if(u%4)p(u,B+6,s*7,BXPN+1)}for(let w=-8;w<=8;w++)for(let u=-12;u<=13;u++)p(u,B,w,hash(u,2,w)<.5?COBBLE:BXCO+2);
  for(const[a,c]of[[0,-9],[-13,0],[14,0],[0,9]])p.box(a-(c?1:0),B+1,c-(c?0:1),a+(c?1:0),B+3,c+(c?0:1),AIR);
  for(let y=1;y<=B+1;y++)for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++)p(a,y,c,Math.max(Math.abs(a),Math.abs(c))===2?(y===B+1?AIR:y%6===0?GLOW:BXCO+1):y>B?(a||c?AIR:GLIFT):GLIFT);p.box(-2,B,-2,2,B,2,BXCO+1);p.box(0,B,0,0,B+1,0,GLIFT);for(const s of[-2,2]){p.box(s,B+1,0,s,B+4,0,BXWD+10)}p.box(-2,B+5,-1,2,B+5,1,BRICK);
  for(let w=2;w<=62;w++)for(let u=-2;u<=2;u++)for(let y=0;y<=5;y++){if(w>50&&y>0){if(Math.abs(u)<2)p(u,y,w,AIR);continue}p(u,y,w,y===0?COBBLE:Math.abs(u)===2||y===5?(y===4||w%8?BXCO+2:GLOW):AIR)}
  // 上樓的升降光柱、家具
  p.box(-15,B+1,3,-15,B+19,3,GLIFT);p.box(-16,B+1,3,-16,B+3,3,AIR);p.box(-20,B+1,-9,-20,B+33,-9,GLIFT);for(let y=6;y<20;y+=5)p.box(-20,B+y,-8,-20,B+y+2,-7,AIR);p.box(-18,B+1,-9,-17,B+3,-7,AIR);for(let y=8;y<=30;y+=8)p(-17,B+y+6,-15,GLOW);p(-22,B+14,-15,GLOW);for(const y of[1,6,11,16]){p.box(-27,B+y,-3,-25,B+y,2,y%2?RWOOL:BXWD+10);p.box(-22,B+y,8,-20,B+y,9,BXWD+10)}for(let u=-8;u<=8;u+=3)p.box(u,B+1,14,u,B+1,15,BXWD+10);p.box(-6,B+1,-18,6,B+4,-18,BXWD+10);
  p.box(12,B+1,-11,12,B+14,-11,GLIFT);p.chest(-24,B+16,5,5,2);p.chest(9,B+1,-12,5,1);p.chest(22,B+1,0,0,1);p.chest(-18,B+25,-16,1,2);for(const s of[-1,1]){reeLamp(p,s*4,1,56)}}};
const reeT=thmAdd({k:'easteu1',real:1,H:144,n:'真實比例・布拉格與布達佩斯',sn:'中歐車票',d:'查理大橋、天文鐘、國會大廈、鏈橋、漁人堡和布蘭城堡',in:'老橋那一頭，就是布拉格的舊城',R:1000,G:REEG,sp:[-262,0,1.57,.02],fr:[-250,12],fb:TERRA+2,pad:4,col:reeCol,trees:reeTrees,
 marks:[{k:'charles',n:'查理大橋・舊城端',h:'516 公尺長、30 座雕像；舊城橋塔可以升上去',u:-431,w:0,r:132,br:135,lod:2,a:[134,0]},{k:'charles2',n:'查理大橋・小城端',h:'兩座高低不同的橋塔，中間是拱門',u:-689,w:0,r:132,br:135,lod:2,a:[-134,0]},{k:'orloj',n:'布拉格天文鐘',h:'舊市政廳塔樓高 70 公尺，有升降光柱到塔頂',u:-200,w:-10,r:46,br:58,lod:2,a:[6,22]},{k:'tyn',n:'提恩教堂',h:'雙塔高 80 公尺；從前面矮樓的拱門穿進去',u:-92,w:-10,r:52,br:54,lod:2,a:[-52,0]},
  {k:'parl',n:'匈牙利國會大廈',h:'268 公尺長、圓頂高 96 公尺；從東邊廣場的大門進去',u:732,w:-60,r:150,br:152,lod:4,a:[70,0]},{k:'chain',n:'塞切尼鏈橋',h:'兩座橋塔相距 202 公尺，塔上可以升到頂',u:509,w:312,r:150,s:196,br:196,lod:4,a:[-193,0]},
  {k:'bastion',n:'漁人堡',h:'七座白色尖塔，從這裡看多瑙河對岸',u:266,w:-60,r:74,br:76,lod:2,g:REEG+40,a:[-20,0]},{k:'matthias',n:'馬加什教堂',h:'彩色菱格瓦屋頂，高塔 79 公尺',u:204,w:-60,r:36,br:38,lod:2,g:REEG+40,a:[-31,0]},{k:'bran',n:'布蘭城堡',h:'從山腳的隧道走到井底，再升上岩山頂的中庭',u:60,w:-480,r:64,br:66,lod:2,a:[0,63]}],
 zone:(u,w)=>w<-330?'喀爾巴阡山':u<-20?(Math.abs(u-reeV(w))<164?'伏爾塔瓦河':'布拉格'):Math.abs(u-reeD(w))<158?'多瑙河':u<350?'布達城堡山':'佩斯',
 loot:()=>[[GINGOT,2,6,.6],[EMERALD,2,7,.5],[BREAD,2,5,.6],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]],onStamp(n,N){if(n===N)achieve('reeall1')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},V=(c,x,y,w,h)=>{g.fillStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(x+w/2,y-h);g.lineTo(x+w,y);g.fill()};R('#f3c79a',0,0,120,72);R('#fbe7c8',0,30,120,18);R('#4d7f9e',0,54,120,18);R('#e9e2d2',52,36,66,18);for(let x=54;x<118;x+=4)R('#8b97a0',x,42,1,9);g.fillStyle='#8c3a30';g.beginPath();g.arc(85,30,9,3.14,0);g.fill();R('#e9e2d2',77,29,16,8);V('#e9e2d2',82,22,6,14);for(const x of[54,66,102,113])V('#8c3a30',x-2,36,6,12);R('#8d7a62',0,50,50,4);for(let x=0;x<50;x+=10)R('#8d7a62',x,53,4,8);R('#6d5f50',34,26,12,28);V('#33363c',33,27,14,16);R('#6d5f50',6,30,5,20);R('#6d5f50',16,30,5,20);V('#33363c',5,31,7,18);V('#33363c',15,31,7,18)}});
for(const m of reeT.marks)if(REEB[m.k])m.build=REEB[m.k];
ACHV.push(['reeall1','中歐車票','走遍布拉格、布達佩斯和布蘭城堡']);
/* ==================== 土耳其 turkey1 ====================
   實際尺寸／遊戲尺寸：
   藍色清真寺 大殿約 73×65、圓頂高 43、直徑 23.5、六座宣禮塔 64／73×65、43、24、64
   地下水宮殿 138×65、柱高 9、12 排×28 根＝336 根／139×65、9、336 根
   加拉達塔 高 62.6、外徑 16.45、內徑 8.95／63、17、9；多瑪巴切宮 建築長約 284、典禮大廳圓頂 36、鐘塔 27／285、36、27
   塞爾蘇斯圖書館 正面 21×17、閱覽室 17×11／21×17、17×11
   卡帕多奇亞 仙人煙囪最高約 40、熱氣球約 30（球囊加吊籃，記憶值）／14～40、30
   棉堡 整座山坡落差約 200、長 2700，這裡只做一段：落差 60、寬約 200，每階 3 公尺
   伊斯坦堡、卡帕多奇亞、棉堡、以弗所實際相隔幾百公里，放在同一個世界，距離不是真的 */
const RETG=24,retR=(u,w,a,b)=>Math.hypot(u-a,w-b),retW=(u,w)=>Math.max(300+8*Math.sin(w/70)-u,u-560)<0&&w<470?Math.min(u-300-8*Math.sin(w/70),560-u,470-w):w>-345&&w<-205&&u>-250&&u<330?Math.min(w+345,-205-w,u+250):0;
/* 棉堡的山坡：f 是從山腳到山頂的高度 0~60，加上波浪讓每一階的邊緣彎彎的 */
function retPam(u,w){const a=u+470,b=w-400;if(Math.abs(a)>150||b<-85||b>130)return 0;const s=Math.min(1,(150-Math.abs(a))/40);let t=(b+75)/125*60;t+=2.6*Math.sin(a/7+Math.sin(b/11))+1.8*Math.sin(a/3.7+b/9);return Math.max(0,Math.min(60,t))*reeS(s)}
function retH(u,w){let h=RETG;const g=retR(u,w,40,-490);if(g<175)h+=Math.round(20*reeS((175-g)/45));const c=retR(u,w,-560,-150);if(c<260)h+=Math.round(reeS((260-c)/70)*(3+3*Math.sin(u/23)+3*Math.cos(w/19+u/40))*reeS((retR(u,w,-560,-100)-46)/20));const p=retPam(u,w);if(p>0)h=Math.max(h,RETG+Math.round(p));if(u>570)h+=Math.round(reeS((u-570)/120)*(14+8*Math.sin(w/50)));return h}
/* 仙人煙囪：34 公尺一格，每格一根，錐形的凝灰岩，頂上一塊深色硬岩帽；傳回這一柱的高度 */
function retChim(u,w){const c=retR(u,w,-560,-150);if(c>235)return 0;let H=0;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const I=Math.floor(u/30)+i,J=Math.floor(w/30)+j,q=hash(I,3,J),q2=hash(J,5,I);if(q<.28)continue;const x=I*30+8+q*14,z=J*30+8+q2*14;if(retR(x,z,-560,-100)<62||retR(x,z,-560,-150)>220)continue;const h=14+q2*26,r=4+h*.13,d=Math.hypot(u-x,w-z)*(1+.12*Math.sin(Math.atan2(w-z,u-x)*3+q*9));if(d>r+.4)continue;const k=1-d/r,y=k<.22?h*k*1.1:h*(.24+.62*Math.pow((k-.22)/.78,.55));H=Math.max(H,d<r*.34?1000+Math.round(h):Math.round(y))}return H}
function retBlk(u,w){const i=Math.floor(u/52),j=Math.floor((w+4)/52),u0=i*52+9,u1=u0+42,w0=j*52+5,w1=w0+42;if(u0<-240||u1>285||w1>250||w0<-640)return 0;const hit=(a,b,c,d)=>u1>a&&u0<b&&w1>c&&w0<d;if(hit(-110,58,-130,62)||hit(92,248,52,128)||hit(-250,300,-350,-200)||hit(205,300,-760,-350)||hit(10,72,-522,-458))return 0;const h=retH(u0,w0);if(w0<-345)for(const[a,b]of[[u1,w0],[u0,w1],[u1,w1],[(u0+u1)/2,w0],[(u0+u1)/2,w1],[u0,(w0+w1)/2],[u1,(w0+w1)/2]])if(retH(a,b)!==h)return 0;return[u0,u1,w0,w1,i,j]}
function retCol(u,w,set){set(0,BEDROCK);const G=RETG,e=hash(u,3,w),wd=retW(u,w);
  if(wd>0){const b=wd<3?G:G-Math.min(16,3+(wd>>1));for(let y=1;y<b;y++)set(y,y<G-8?STONE:wd<3?(y%3?CALCITE:BXCO+1):SAND);set(b,wd<3?BXCO+1:SAND);for(let y=b+1;y<=G-2;y++)set(y,WATER);return}
  const h=retH(u,w);for(let y=1;y<h-2;y++)set(y,STONE);
  const P=retPam(u,w);
  if(P>0){for(let y=G-3;y<=h;y++)set(y,CALCITE);const L=Math.floor(P/3),f=P/3-L,t=G+L*3,path=Math.abs(u+470)<4;if(path){for(let y=G;y<=h;y++)set(y,(y+u)%5?CALCITE:BXCO);return}for(let y=G;y<=G+62;y++)if(y<=t)set(y,hash(u>>1,y,w>>1)<.12?PALE:hash(u,y,w)<.5?CALCITE:BXCO);else set(y,AIR);if(L>0&&P<59.5){if(f<.2)set(t+1,BXCO);else set(t,WATER)}return}
  const c=retR(u,w,-560,-150);if(c<255){const k=y=>{const z=(y+Math.round(1.5*Math.sin(u/9)))%9;return z<2?PALE:z<6?SANDSTONE:z<7?TERRA+1:PALE};for(let y=G-3;y<=h;y++)set(y,k(y));if(e<.02)set(h+1,TALLGRASS);const H=retChim(u,w);if(H){const cap=H>=1000,T=cap?H-1000:H,B=cap?T-Math.max(2,Math.round(T*.1)):T;for(let y=1;y<=T;y++)set(h+y,y>B?BXCO+3:y>5&&hash(u>>1,y,w>>1)<.018?DSTONE:k(h+y))}return}
  set(h-2,DIRT);set(h-1,DIRT);const B=retBlk(u,w);if(B){reeTown(u,w,h,set,B,false);return}
  if(u>-110&&u<58&&w>-130&&w<62||u>92&&u<248&&w>52&&w<128){const g=u<-46||w>52&&u>92&&u>120;set(h,g&&(u+w)%23&&Math.abs(w-90)>3&&Math.abs(u+80)>5?GRASS:u%5===0||w%5===0?BXCO+1:BXCO);return}
  if(u>205&&u<302&&w>-760&&w<-345){set(h,u>285?((u+w)%2?BXCO:BXCO+1):u>240&&u<286?BXCO+1:GRASS);return}
  if(retR(u,w,40,-490)<34||Math.abs(u-40)<6&&w>-490&&w<-344){set(h,e<.5?COBBLE:BXCO+2);return}
  if(Math.abs(u-28)<=2&&w>240&&w<500||Math.abs(w-470)<=5&&u>18&&u<230||u>58&&u<84&&w>452&&w<500){set(h,(u%4===0||w%4===0)?BXCO+1:CALCITE);return}
  if(Math.abs(w+22)<=3&&u<-110&&u>-350||Math.abs(u+240)<=3&&w>-22&&w<300||Math.abs(w-300)<=3&&u<-237&&u>-480){set(h,e<.4?SAND:e<.7?BXWD+1:COBBLE);return}
  set(h,GRASS);if(e<.02)set(h+1,TALLGRASS);else if(e<.03)set(h+1,[FLOWER_R,FLOWER_Y,WFL+3][e*5e3%3|0])}
function retTrees(u,w,put){const e=hash(u,7,w);if(e>.007||retW(u,w)>-1&&retW(u,w)!==0)return;for(const[a,c]of[[4,0],[-4,0],[0,4],[0,-4]])if(retW(u+a,w+c))return;if(retPam(u-4,w)>0||retPam(u+4,w)>0||retPam(u,w+4)>0||retPam(u,w-4)>0||retR(u,w,-560,-150)<262)return;
  if(Math.abs(u-28)<8&&w>200||Math.abs(w-470)<40&&u>0&&u<240||Math.abs(w+22)<8&&u<-60||Math.abs(u+240)<8||Math.abs(w-300)<8||u>-52&&u<62&&w>-135&&w<70||u>90&&u<125&&w>50&&w<130||u>205&&u<305&&w<-340&&w>-765||retR(u,w,40,-490)<40||Math.abs(u-40)<11&&w<-330)return;for(const[a,c]of[[0,0],[5,0],[-5,0],[0,5],[0,-5]])if(retBlk(u+a,w+c))return;const h=retH(u,w);if(e<.003)reeTree(u,w,put,h,6);else{for(let y=1;y<=11;y++)put(u,h+y,w,y<2?LOG:PINE);for(let y=2;y<=9;y++)for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])put(u+a,h+y,w+c,PINE)}}
/* 熱氣球：球囊直徑 18、總高 30，吊籃可以站人 */
const reeBal=(p,U,Y,W,c1,c2)=>{for(let y=0;y<=23;y++){const t=y/23,r=t>.45?9.2*Math.sqrt(Math.max(0,1-Math.pow((t-.58)/.44,2))):1.6+7.3*Math.pow(t/.45,.85);p.disc(U,Y+7+y,W,r,(a,c)=>{const d=Math.hypot(a,c);if(d<r-1.3&&y<23)return AIR;const s=Math.floor((Math.atan2(c,a)/Math.PI+1)*6);return y>9&&y<13?BXCO:s%2?c1:c2})}for(const a of[-1,1])for(const c of[-1,1])p.box(U+a,Y+2,W+c,U+a,Y+6,W+c,CHAIN);p.box(U-2,Y,W-2,U+2,Y+1,W+2,BXWD+10);p.box(U-1,Y+1,W-1,U+1,Y+1,W+1,AIR);p(U,Y+7,W,GLOW)};
const RETB={
 blue(p){// 藍色清真寺：大殿在北（−w）、庭院在南（+w）。大殿用室內／外殼兩個條件逐格算
  const C=-33,LD=STONE,K=(u,y,w)=>y%6===0?BXCO+1:hash(u>>1,y,w>>1)<.7?CALCITE:PALE;
  const inn=(a,b,y)=>{if(y<1||a>27||b>27)return false;if(y<=15)return true;const m=Math.max(a,b),n=Math.min(a,b);if(m<=12)return y<=31?a*a+b*b+Math.pow(Math.max(0,y-20),2)<=292:a*a+b*b+(y-31)*(y-31)<=139;if((m-12)*(m-12)+n*n+Math.pow(Math.max(0,y-19),2)<=140)return true;return Math.hypot(a-20,b-20,Math.max(0,y-15))<=6.3};
  const out=(a,b,y)=>{if(a<=36&&b<=32&&y<=(a>30||b>30?12:18))return 1;if(a<=14&&b<=14&&y<=32)return 1;if(y>=31&&a*a+b*b+(y-31)*(y-31)<=182)return 2;const m=Math.max(a,b),n=Math.min(a,b);if(m>12&&(m-12)*(m-12)+n*n+Math.pow(Math.max(0,y-19),2)<=182)return 2;if(Math.hypot(a-20,b-20,Math.max(0,y-16))<=7.6)return 2;if(Math.hypot(a-15,b-15)<=3.2&&y<=34)return 1;return Math.hypot(a-15,b-15)<=3.4*(1-(y-35)/5)?2:0};
  for(let y=1;y<=45;y++)for(let u=-36;u<=36;u++)for(let w=-32;w<=32;w++){const a=Math.abs(u),b=Math.abs(w),o=out(a,b,y);if(!o)continue;let k;if(inn(a,b,y)){// 四根「象腳」大柱，直徑 5
      const pr=Math.hypot(a-13.5,b-13.5);k=pr<=2.6&&y<=22?(y%6===0?((u+w)%2?SEALAN:GOLDL):Math.round(Math.atan2(w-13,u-13)*4)%2?CALCITE:BXCO+1):AIR}
    else{const face=inn(Math.abs(u-1),b,y)||inn(Math.abs(u+1),b,y)||inn(a,Math.abs(w-1),y)||inn(a,Math.abs(w+1),y)||inn(a,b,y-1);const q=hash(u,y,w);
      if(face)k=y<4?CALCITE:y===14||y===31?GOLDL:y<14?((y===9||y===5)&&(u+w)%4===0?SEALAN:y%5===4?BXCO+9:(u+w+90)%4===0&&y%5!==1?BXCO+8:BXCO):y%4===2&&(u+w+90)%3===0?SEALAN:y%4===0&&(u+w+90)%3===0?BXCO+8:CALCITE;else k=o===2||!out(a,b,y+1)?LD:K(u,y,w);
      // 窗：大圓頂底一圈、半圓頂底一圈、牆上三排
      if(o===2&&y>=32&&y<=34&&a*a+b*b>130){const t=Math.atan2(w,u)/Math.PI*14;if(Math.abs(t-Math.round(t))<.25)k=SGLASS+(Math.round(t)&1?3:1)}if(o===2&&y>=20&&y<=22&&Math.max(a,b)>13&&Math.min(a,b)<=11&&Math.min(a,b)%4===1)k=GLASS;if((a>=28&&a<=36||b>=28)&&(y>=5&&y<=8||y>=10&&y<=11||y>=14&&y<=16)&&(a>27?b:a)%5===2&&(a<=26||b<=26))k=(y>9?SGLASS+(y+u&3):GLASS)}
    p(u,y,w+C,k)}
  for(let u=-27;u<=27;u++)for(let w=-27;w<=27;w++)p(u,0,w+C,w%5===0?TERRA+2:(u%6===0&&w%5===2)?GOLDL:RWOOL);for(let y=44;y<=47;y++)p(0,y,C,GOLDL);
  // 大門（朝庭院）、米哈拉布、敏拜爾、蘇丹廂房、低垂的大吊燈圈
  for(let w=C+28;w<=C+32;w++)for(let u=-3;u<=3;u++)for(let y=1;y<=8;y++)if(reeArch(Math.abs(u),y,2,5,8))p(u,y,w,AIR);p.box(-4,9,1+C+32,4,12,C+33,CALCITE);p.box(-3,10,C+33,3,11,C+33,BXCO+7);for(let u=-2;u<=2;u+=2)p(u,10,C+33,GOLDL);
  p.box(-3,1,C-28,3,10,C-28,CALCITE);p.box(-1,1,C-28,1,6,C-28,BXCO+8);p.box(-2,7,C-28,2,7,C-28,GOLDL);p.box(-2,11,C-28,2,12,C-28,BXCO+7);for(let i=0;i<8;i++)p.box(8,1,C-17-i,9,1+i,C-17-i,CALCITE);p.box(8,1,C-27,9,8,C-25,CALCITE);p.box(8,9,C-27,9,12,C-25,AIR);p.box(8,13,C-27,9,13,C-25,BXCO+2);p(8,14,C-26,GOLDL);for(const s of[8,9])for(const z of[-27,-25])p.box(s,9,C+z,s,12,C+z,CALCITE);
  for(let i=0;i<72;i++){const t=i/36*Math.PI;for(const[r,y]of[[10,5],[6,6]])p(Math.round(Math.cos(t)*r),y,C+Math.round(Math.sin(t)*r),i%2?LANTERN:BXPN+1)}for(let i=0;i<8;i++){const t=i*Math.PI/4;p.box(Math.round(Math.cos(t)*10),6,C+Math.round(Math.sin(t)*10),Math.round(Math.cos(t)*10),28,C+Math.round(Math.sin(t)*10),CHAIN)}for(const a of[-1,1])for(const c of[-1,1]){p.disc(a*20,5,C+c*20,3,LANTERN,2);p.box(a*20,6,C+c*20,a*20,20,C+c*20,CHAIN);p.disc(a*20,5,C,3,LANTERN,2);p.disc(0,5,C+c*20,3,LANTERN,2);p.box(0,6,C+c*20,0,26,C+c*20,CHAIN);p.box(a*20,6,C,a*20,26,C,CHAIN)}
  // 庭院：64×62，四周拱廊和小圓頂，中間六角形的噴泉亭
  for(let u=-34;u<=34;u++)for(let w=1;w<=62;w++){const a=Math.abs(u),m=Math.min(34-a,62-w,w-1);p(u,0,w,m>8?((u%7===0||w%7===0)?BXCO+1:CALCITE):BXCO);if(m>8)continue;const t=34-a===m?w:u,x=((t%7)+7)%7;for(let y=1;y<=12;y++){let k=AIR;if(m===0&&w>1)k=y===12?BXCO+1:y>2&&y<6&&x>2&&x<5||y>7&&y<10&&x===3?BXPN+1:K(u,y,w);else if(m===8)k=y<=9?(x===0?(y<6?CALCITE:BXCO):y>5&&!reeArch(Math.abs(x-3.5),y-4,3,1.5,5)?(x%2?CALCITE:TERRA+1):AIR):K(u,y,w);else if(y===10)k=CALCITE;else if(y===11)k=LD;p(u,y,w,k)}}
  const dm=(u,w)=>{for(let y=11;y<=14;y++)p.disc(u,y,w,Math.sqrt(Math.max(0,11.5-(y-11)*(y-11)*1.1)),LD);p(u,15,w,GOLDL);p(u,9,w,GLOW)};for(let i=-4;i<=4;i++){dm(i*7,58);dm(i*7,5)}for(let i=0;i<=6;i++)for(const s of[-1,1])dm(s*30,12+i*7);
  for(let y=1;y<=14;y++)for(let u=-5;u<=5;u++)for(let w=60;w<=64;w++)p(u,y,w,reeArch(Math.abs(u),y,2,5,9)?AIR:y>12&&Math.abs(u)>3?AIR:y===10&&Math.abs(u)<3?BXCO+7:CALCITE);for(let i=1;i<=3;i++)p.disc(0,14+i,62,3.6-i,LD);p(0,18,62,GOLDL);for(const s of[-1,1])for(let y=1;y<=7;y++)for(let w=29;w<=35;w++)for(let u=32;u<=35;u++)p(s*u,y,w,reeArch(Math.abs(w-32),y,2,4,7)?AIR:CALCITE);p.box(-2,1,1,2,8,9,AIR);
  p.disc(0,1,32,4,BXCO+1);p.disc(0,1,32,2,WATER);for(let i=0;i<6;i++){const t=i*Math.PI/3;p.box(Math.round(Math.cos(t)*4),2,32+Math.round(Math.sin(t)*4),Math.round(Math.cos(t)*4),6,32+Math.round(Math.sin(t)*4),CALCITE)}p.disc(0,7,32,5,CALCITE);for(let i=0;i<4;i++)p.disc(0,8+i,32,4-i*1.1,LD);p(0,12,32,GOLDL);
  // 六座宣禮塔：大殿四角的有三層陽台，庭院前面兩座兩層
  for(const[u,w,H,n]of[[-38,-64,64,3],[38,-64,64,3],[-38,-1,64,3],[38,-1,64,3],[-36,64,56,2],[36,64,56,2]]){p.box(u-3,1,w-3,u+3,10,w+3,CALCITE);const T=H-15;for(let y=11;y<=T;y++)p.disc(u,y,w,2,(a,c)=>(a+c)%2?CALCITE:BXCO);for(let i=1;i<=n;i++){const y=Math.round(10+(T-12)*i/n);p.disc(u,y-1,w,2.6,BXCO+1);p.disc(u,y,w,2.9,CALCITE);p.disc(u,y+1,w,2.9,BXPN,2)}for(let y=T+1;y<=H-2;y++)p.disc(u,y,w,2.3*(1-(y-T)/(H-T)),LD);p(u,H-1,w,GOLDL);p(u,H,w,GOLDL)}
  p.chest(-22,1,C-22,5,1);p.chest(22,1,C+22,4,1);p.chest(-25,1,50,1,0)},
 cistern(p){// 地下水宮殿：y=-14 是池底，柱子 9 公尺，336 根；從西端的小屋走樓梯下去
  const F=-14;for(let u=-70;u<=70;u++)for(let w=-33;w<=33;w++){const e=Math.abs(u)===70||Math.abs(w)===33;for(let y=F-1;y<=-1;y++)p(u,y,w,e?(y%3?BRICK:SANDSTONE):y===F-1?BXCO+2:y===F?WATER:y>=-2?BRICK:AIR)}
  const cu=i=>Math.round(-66.6+i*4.93),cw=j=>Math.round(-29.7+j*5.4),nu=u=>{let m=9;for(let i=0;i<28;i++)m=Math.min(m,Math.abs(u-cu(i)));return m},nw=w=>{let m=9;for(let j=0;j<12;j++)m=Math.min(m,Math.abs(w-cw(j)));return m};
  for(let u=-69;u<=69;u++)for(let w=-32;w<=32;w++){const a=nu(u),b=nw(w);if(a===0||b===0||a+b<2)p(u,-3,w,(u+w)%2?BRICK:SANDSTONE);if(a===0&&b<2||b===0&&a<2)p(u,-4,w,BRICK)}
  for(let i=0;i<28;i++)for(let j=0;j<12;j++){const u=cu(i),w=cw(j),q=hash(i,2,j);p.box(u,F,w,u,-5,w,q<.6?CALCITE:q<.8?BXCO+1:SANDSTONE);p(u,F,w,(i+j)%2?GLOW:BXCO+2);if((i+j)%2===0)p(u,-6,w,GLOW)}
  // 木棧道：兩條縱向、五條橫向；水深 1 公尺
  const wk=(a,b,c,d)=>{for(let u=a;u<=b;u++)for(let w=c;w<=d;w++){if(nu(u)||nw(w))p(u,F+1,w,PLANKS)}};for(const w of[0,-24,24])wk(-67,67,w-1,w+1);for(const u of[-59,-29,1,30,59])wk(u-1,u+1,-25,25);
  // 兩顆美杜莎頭：一個倒放、一個側放，墊在西北角的柱子底下
  for(const[i,j,t]of[[1,0,0],[1,1,1]]){const u=cu(i),w=cw(j);p.box(u-1,F,w-1,u+1,F+2,w+1,CALCITE);for(const[a,b]of[[-1,1],[1,1]])p(u+2,F+1+(t?a:0),w+(t?0:a),DSTONE);p.box(u+2,F,w-1,u+2,F+2,w+1,CALCITE);if(t){p(u+2,F+2,w-0,DSTONE);p(u+2,F,w,DSTONE);p(u+2,F+1,w+1,BXCO+2);for(let y=F;y<=F+2;y++)p(u+2,y,w-1,CU3)}else{p(u+2,F+1,w-1,DSTONE);p(u+2,F+1,w+1,DSTONE);p(u+2,F+2,w,BXCO+2);for(let c=-1;c<=1;c++)p(u+2,F,w+c,CU3)}p(u+3,F+4,w,GLOW)}wk(-60,-56,-32,-22);
  // 樓梯：從地面往東走下去；入口小屋
  for(let i=0;i<=13;i++){const u=-69+i,y=-i;for(let w=-1;w<=1;w++){for(let k=F;k<y;k++)p(u,k,w,BXCO+2);p(u,y,w,BXCO+1);for(let k=1;k<=4;k++)p(u,y+k,w,AIR)}for(const s of[-2,2])for(let k=y;k<=-1;k++)p(u,k,s,BRICK);if(i%4===2)p(u,Math.min(y+3,-1),2,GLOW)}
  for(let u=-71;u<=-54;u++)for(let w=-5;w<=5;w++){const e=u===-71||u===-54||Math.abs(w)===5;for(let y=1;y<=6;y++)p(u,y,w,y===6?BRICK:e?(y>1&&y<5&&(u+w)%3===0?GLASS:CALCITE):AIR);if(u<-69||Math.abs(w)>2||u>-64)p(u,0,w,BXCO+1)}p.box(-71,1,-1,-71,4,1,AIR);for(const s of[-3,3])for(let u=-69;u<=-64;u++)p(u,1,s*.67|0,BXWA+1);p(-63,1,0,BXWA+1);p(-63,1,-1,BXWA+1);p(-63,1,1,BXWA+1);p(-60,5,3,GLOW);
  p.chest(-58,F+2,-26,5,1);p.chest(59,F+2,25,4,2);p.chest(1,F+2,-25,5,0)},
 galata(p){// 加拉達塔：外徑 16.45、高 62.6；升降光柱通到 52 公尺的環形陽台
  for(let y=1;y<=50;y++){const r=8.2,ri=y<16?4.5:y<34?5.4:6.2;p.disc(0,y,0,r,(a,c)=>{const d=Math.hypot(a,c),t=Math.atan2(c,a)/Math.PI*8,x=Math.abs(t-Math.round(t));if(d<=ri)return y%8===0?PLANKS:AIR;if(y===34||y===42||y===50)return BXCO+1;if((y>=36&&y<=40||y>=44&&y<=48)&&x<.27)return d<7?AIR:GLASS;if((y%8===4||y%8===5)&&y<34&&x<.12&&(Math.round(t)&3)===0)return GLASS;const e=hash(a+(c>>1),y,c);return e<.35?SANDSTONE:e<.62?BXWD+1:e<.85?DSTONE:PALE})}
  p.disc(0,51,0,9.4,BXCO+1);p.disc(0,52,0,9.4,BXPN+1,8.4);for(let y=52;y<=54;y++)p.disc(0,y,0,6.4,(a,c)=>Math.hypot(a,c)<=5.2?AIR:Math.round(Math.atan2(c,a)*4)%3===0&&y<54?GLASS:PALE);p.box(-7,52,-1,7,53,1,AIR);p.box(-1,52,-7,1,53,7,AIR);for(let y=55;y<=62;y++){const r=7.6*(1-(y-55)/9);p.disc(0,y,0,r,(a,c)=>Math.hypot(a,c)<r-1.6?AIR:BXCO+2)}p(0,63,0,GOLDL);
  p.box(-1,1,4,1,4,9,AIR);p.box(-2,5,8,2,5,9,CALCITE);for(const s of[-2,2])p.box(s,1,9,s,4,9,CALCITE);p.box(3,1,-2,3,53,-2,GLIFT);p(3,51,-2,GLIFT);for(let y=5;y<=49;y+=8)p(-3,y+2,-2,GLOW);p(0,54,0,LANTERN);p.chest(-3,41,2,1,1);p.chest(-3,1,1,1,0);p.chest(0,52,-4,5,1)},
 dolma(p){// 多瑪巴切宮：沿岸長 285，正面朝東（+u）臨海；中央是 36 公尺高的典禮大廳
  const N=BXCO,M=CALCITE,body=(u0,u1,w0,w1,H,fl)=>{for(let y=1;y<=H;y++)for(let u=u0;u<=u1;u++)for(let w=w0;w<=w1;w++){const eu=u===u0||u===u1,ew=w===w0||w===w1,t=((eu?w:u)%5+5)%5,f=(y-1)%fl;let k=y===H?BXCO+2:f===fl-1?PLANKS:AIR;if(eu||ew)k=f===fl-1||y===H?N:t===0?N:t>=2&&t<=3&&f>=1&&f<=fl-3?(f===fl-3?BXCO+1:GLASS):M;p(u,y,w,k)}for(let u=u0;u<=u1;u++)for(let w=w0;w<=w1;w++)if(u===u0||u===u1||w===w0||w===w1){p(u,H+1,w,(u+w)%2?N:AIR);p(u,H+2,w,N)}for(let i=1;i<=4;i++)p.box(u0+2+i*2,H+i,w0+2+i*2,u1-2-i*2,H+i,w1-2-i*2,BXCO+2)};
  body(-20,16,-142,-23,14,7);body(-20,16,23,142,14,7);for(const s of[-1,1])for(const c of[52,100,132])body(-22,19,Math.min(s*(c-9),s*(c+9)),Math.max(s*(c-9),s*(c+9)),c===100?14:19,c===100?7:9);
  // 典禮大廳 44×46，圓頂離地 36
  for(let y=1;y<=26;y++)for(let u=-22;u<=22;u++)for(let w=-23;w<=23;w++){const a=Math.abs(u),b=Math.abs(w),e=a>=21||b>=22,t=((a>=21?w:u)%6+6)%6;p(u,y,w,y===26?BXCO+2:e?(y===13||y===25?GOLDL:t===0?(y%5===3&&a<22&&b<23?SEALAN:N):t>1&&t<4&&(y>2&&y<11||y>14&&y<22)&&a>=21?GLASS:(y===11||y===22)&&t<5?GOLDL:M):y===25?(u%6===0&&w%6===0?GLOW:(u%6===0||w%6===0)?GOLDL:BXCO+6):AIR)}
  for(let y=24;y<=36;y++){const R=y=>y<28?14:14*Math.sqrt(Math.max(0,1-Math.pow((y-28)/8.4,2))),r=R(y),ri=Math.min(r-1.4,R(y+1)-.8);p.disc(0,y,0,r,(a,c)=>{const d=Math.hypot(a,c),t=Math.atan2(c,a)/Math.PI*12,x=Math.abs(t-Math.round(t));if(d<ri)return AIR;return d>r-.6&&y>27?BXCO+2:y<28?(x>.25?GLASS:GOLDL):x<.15?GOLDL:hash(a,y,c)<.1?GLOW:BXCO+9})}
  for(let u=-20;u<=20;u++)for(let w=-21;w<=21;w++)p(u,0,w,Math.hypot(u,w)<13?TERRA+2:(u+w)%2?BXWD+1:PLANKS);let n=0;for(const s of[-1,1])for(const t of[-1,1])for(const[a,b]of[[13,13],[13,15],[15,13],[15,15],[17,13],[13,17],[17,17],[13,19],[19,13],[17,15],[15,17],[19,17],[17,19],[19,19]]){p.box(s*a,1,t*b,s*a,11,t*b,(a+b)%4?BXCO+9:N);p(s*a,12,t*b,GOLDL);n++}// 56 根柱子
  p.box(0,14,0,0,35,0,CHAIN);for(const[r,y]of[[5,10],[4,11],[3,12],[1.5,13]])p.disc(0,y,0,r,(a,c)=>(a+c)%2?LANTERN:GLASS,r-1.6);for(const s of[-1,1])for(const t of[-1,1]){p(s*9,24,t*9,GLOW);p(s*18,24,t*18,GLOW);p(s*20,8,t*11,GLOW)}
  for(let y=1;y<=8;y++)for(const s of[-1,1])for(let u=20;u<=23;u++)for(let w=-2;w<=2;w++)if(reeRnd(Math.abs(w),y,2,6))p(s*u,y,w,AIR);for(const s of[-1,1])for(let i=0;i<4;i++)p.box(23,1,s*(6+i*4),24,24,s*(6+i*4),N);p.box(22,25,-20,25,26,20,N);
  // 兩翼一樓的長廊、水晶樓梯
  for(const s of[-1,1]){const g=(a,b)=>[Math.min(s*a,s*b),Math.max(s*a,s*b)];{const[a,b]=g(20,138);p.box(-3,1,a,3,5,b,AIR);p.box(-1,0,a,1,0,b,RWOOL)}for(let c=26;c<=138;c+=8){p(0,6,s*c,GLOW);for(const t of[-1,1]){p(t*10,6,s*c,GLOW);p(t*10,1,s*c,c%16?BXWD+10:FPOT)}}for(let i=0;i<7;i++)p.box(6,1,s*(66+i),8,1+i,s*(66+i),i%2?CALCITE:GLASS);p.box(6,7,s*66,8,7,s*71,AIR);p.box(6,8,s*66,8,12,s*76,AIR);for(const c of[70,90,110])p(0,13,s*c,GLOW)}
  // 臨海的白色圍欄和海門
  for(let w=-150;w<=150;w++)p(33,1,w,w%6===0?N:BXPN+1),w%6===0&&(p(33,2,w,N),p(33,3,w,w%12===0?LANTERN:BXCO));for(const c of[-60,0,60]){for(let w=-4;w<=4;w++)for(let y=1;y<=10;y++)p(33,y,c+w,reeRnd(Math.abs(w),y,2,5)?AIR:y>7&&Math.abs(w)>10-y+2?AIR:y===8?GOLDL:N)}for(const s of[-1,1]){p.disc(28,1,s*30,3,BXCO+1);p.disc(28,1,s*30,2,WATER);p(28,2,s*30,N)}
  // 鐘塔：27 公尺四層，在南端外面
  const Z=176;for(let y=1;y<=23;y++){const r=y<3?5:y<10?4:y<17?3:2;for(let u=-r;u<=r;u++)for(let w=-r;w<=r;w++){const a=Math.abs(u),b=Math.abs(w),e=Math.max(a,b)===r;p(10+u,y,Z+w,y===2||y===9||y===16||y===23?BXCO+1:e?(a===b?N:y>10&&y<15&&Math.min(a,b)===0&&y===13?GOLDL:y>2&&y<8&&Math.min(a,b)<=1?AIR:M):AIR)}}for(const[a,c]of[[3,0],[-3,0],[0,3],[0,-3]])p(10+a,12,Z+c,BXCO+3);for(let i=0;i<3;i++)p.disc(10,24+i,Z,2-i*.8,BXCO+2);p(10,27,Z,GOLDL);
  p.chest(-16,1,0,4,2);p.chest(0,1,136,2,1);p.chest(0,1,-136,3,1);p.chest(7,8,73,2,1)},
 celsus(p){// 塞爾蘇斯圖書館：正面朝東（+u）21×17；後面是 17×11 的閱覽室
  const L=PALE,D=CALCITE,B=SANDSTONE;for(let i=0;i<9;i++)p.box(1,1+(i>>1),-10,9-i,1+(i>>1),10,i%2?L:B);const b0=5;p.box(-14,1,-10,1,b0,10,B);
  for(let y=b0+1;y<=b0+17;y++)for(let w=-10;w<=10;w++){const h=y-b0,a=Math.abs(w);let k=hash(1,y,w)<.7?L:D;if(a<=1&&h<=5||a>=5&&a<=6&&h<=4)k=AIR;else if((a<=1||a>=5&&a<=6)&&h>=6&&h<=7)k=BXPN+1;else if((a<=1||a>=5&&a<=6)&&h>=11&&h<=13)k=AIR;else if((a===3||a===8)&&h>=2&&h<=4)k=AIR;p(-1,y,w,k);if(h===9||h===17)p(0,y,w,B)}
  // 下層四對柱子托著挑出的楣梁；上層錯開半格，交替三角與弧形山牆
  for(const c of[-9,-4,4,9]){for(const z of[c-(c<0?0:1),c+(c<0?1:0)]){p.box(2,b0+1,z,2,b0+7,z,L);p(2,b0+8,z,D);p(2,b0,z,B)}p.box(0,b0+9,c-1,2,b0+9,c+1,B);const w=c<0?c+1:c-1;p(0,b0+1,w,B);p.box(0,b0+2,w,0,b0+3,w,BXCO);p(0,b0+4,w,BXCO)}
  for(const c of[-6,0,6]){for(const z of[c-2,c+2]){p.box(2,b0+10,z,2,b0+14,z,L);p(2,b0+9,z,B)}p.box(0,b0+15,c-3,2,b0+15,c+3,B);if(c)for(let i=0;i<2;i++)p.box(1,b0+16+i,c-2+i*(i?1:0),2,b0+16+i,c+2-i,D);else for(let i=0;i<2;i++)p.box(1,b0+16+i,c-3+i*2,2,b0+16+i,c+3-i*2,L)}for(const s of[-9,9]){p.box(2,b0+10,s,2,b0+14,s,L);p.box(0,b0+15,s-1,2,b0+15,s+1,B)}
  // 閱覽室：沒有屋頂的遺跡，牆上是放書卷的壁龕，正中半圓後龕
  for(let u=-13;u<=-2;u++)for(let w=-10;w<=10;w++){const e=u<=-13||Math.abs(w)>=9,H=9+Math.floor(hash(u>>2,1,w>>2)*5);p(u,b0,w,(u+w)%2?B:TERRA+1);for(let h=1;h<=14;h++){const nic=(h>=2&&h<=4||h>=7&&h<=9)&&(u===-13?Math.abs(w)%4===2:Math.abs(w)===9&&u%4===0&&u>-13);p(u,b0+h,w,e?(h>H?AIR:nic&&(Math.abs(w)===9||u===-13)?(h===2||h===7?BXWD+10:AIR):Math.abs(w)===10||u===-13||Math.abs(w)===9?(hash(u,h,w)<.6?D:BRICK):AIR):AIR)}}p.box(-14,b0+1,-10,-14,b0+9,10,D);for(let h=1;h<=7;h++)p.box(-13,b0+h,-1,-13,b0+h,1,h<2?B:h<6?AIR:D);p.box(-13,b0+2,0,-13,b0+4,0,BXCO);
  // 旁邊的馬澤烏斯與米特里達梯門（三個拱）、倒在路邊的柱子
  for(let w=11;w<=27;w++)for(let u=0;u<=4;u++)for(let y=1;y<=13;y++){const z=Math.abs(w-19);p(u,y,w,z<=1&&reeRnd(z,y,1.5,6)||z>=4&&z<=7&&reeRnd(Math.abs(z-5.5),y,1.5,5)?AIR:y===9||y===13?B:(u===0||u===4)&&y>9&&z%3===0?D:L)}for(let i=0;i<9;i++){const w=i%2?-14:32,u=16+i*4,h=2+(i*5)%6;p.box(u,1,w,u,h,w,L);p(u,0,w,B);if(h>5)p(u,h+1,w,D)}p.box(20,1,20,26,1,20,L);p.box(12,1,-18,12,1,-14,L);for(const s of[-7,7])p(-6,b0+1,s,LANTERN);
  p.chest(-11,b0+1,6,1,2);p.chest(14,1,22,5,0);p.chest(-3,b0+1,-7,1,1)},
 cappa(p){// 卡帕多奇亞：三根可以進去的大煙囪、岩窟教堂、熱氣球
  const K=y=>{const z=(y+40)%9;return z<2?PALE:z<6?SANDSTONE:z<7?TERRA+1:PALE},ch=(U,W,H,r0)=>{for(let y=-2;y<=H;y++){const t=y/H,r=t<.8?r0*(1-.62*Math.max(0,t)):t<.86?r0*.34:r0*.44*(1-(t-.86)*3.2);p.disc(U,y,W,r,(a,c)=>t>=.86?BXCO+3:K(y+Math.round(Math.sin(a/3))))}};
  const rm=(U,W,y,r,h)=>{for(let k=0;k<h;k++)p.disc(U,y+k,W,k===h-1?r-1:r,AIR)};
  // 高 40：三層洞屋
  ch(0,-28,40,12);rm(0,-28,1,7,5);rm(0,-28,8,6,5);rm(0,-28,15,5,4);p.box(-1,1,-20,1,3,-15,AIR);p.box(5,1,-28,5,18,-28,GLIFT);p.box(4,1,-28,4,17,-28,AIR);for(const y of[7,14])for(let k=0;k<1;k++)p.disc(0,y,-28,7,(a,c)=>a===5&&c===0?GLIFT:PALE);for(const y of[9,16]){p.box(0,y,-24,0,y+1,-16,AIR);p.box(-2,y,-22,-2,y,-17,AIR);p.box(-12,y,-28,-4,y+1,-28,AIR)}for(const y of[4,11,17])p(-3,y,-31,GLOW);for(const y of[5,12,18])p(0,y,-28,LANTERN);p.box(-5,1,-29,-4,1,-27,RWOOL);p.box(-1,8,-32,1,8,-32,BXWD+10);p.chest(-3,15,-29,1,2);
  for(let i=0;i<14;i++){const y=22+(i%4)*2,a=(i%7)-3;p(a,y,-28+Math.round(Math.sqrt(Math.max(0,Math.pow(12*(1-.62*y/40),2)-a*a))),DSTONE)}// 鴿子洞
  // 高 26：岩窟教堂，壁畫和十字形圓頂
  ch(-32,-8,30,13);rm(-32,-8,1,8,7);for(let y=1;y<=7;y++)p.disc(-32,y,-8,9,(a,c)=>{const d=Math.hypot(a,c);if(d<=7.6)return AIR;const q=hash(a,y,c);return y===1?TERRA+2:y===4||y===7?TERRA:q<.12?GLOW:q<.35?BXCO+8:q<.55?BXCO+6:q<.7?TERRA+2:CALCITE});p.disc(-32,8,-8,5,(a,c)=>(a*c===0?TERRA+2:Math.hypot(a,c)>4?BXCO+6:BXCO+8));for(const a of[-1,1])for(const c of[-1,1])p.box(-32+a*4,1,-8+c*4,-32+a*4,7,-8+c*4,PALE);p.box(-24,1,-9,-17,3,-7,AIR);p.box(-37,1,-9,-37,2,-7,CALCITE);p.box(-24,4,-8,-22,4,-8,TERRA);p.chest(-32,1,-14,5,1);for(const c of[-5,5])p(-32,1,-8+c,BRZ1);
  // 高 34：三頭一體的「仙女」煙囪
  ch(30,-10,34,8);ch(38,-16,28,7);ch(33,-20,22,6);rm(30,-10,1,4,4);p.box(29,1,-6,31,3,2,AIR);p(30,4,-10,LANTERN);p.chest(30,1,-13,5,0);
  // 熱氣球：一顆拴在地面、可以搭升降光柱上去；其餘飄在空中
  reeBal(p,0,40,22,TERRA+2,BXCO+6);p.box(0,1,22,0,40,22,GLIFT);p(0,41,22,AIR);p.box(-1,41,21,1,41,23,AIR);p.box(-2,0,20,2,0,24,BXCO+1);p.chest(1,41,23,0,1);reeBal(p,30,26,28,BXCO+8,BXCO+6);reeBal(p,-34,34,26,TERRA,BXCO+9);reeBal(p,-2,58,-34,BXCO+10,BXCO+2);reeBal(p,-40,56,-20,TERRA+2,BXCO+3);reeBal(p,42,60,-6,BXCO+9,TERRA);reeBal(p,8,1,46,BXCO+6,TERRA+2);p.box(6,1,44,6,2,48,BXWD+10);p.box(6,2,46,6,2,46,AIR)},
 pamuk(p){// 棉堡：地形本身在 retPam 裡；這裡是山腳的池塘和山頂的希拉波利斯殘柱
  for(let i=0;i<7;i++){const u=-36+i*12,h=3+(i*4)%5;p.box(u,1,56,u,60+h,56,AIR);const y=61;p.box(u,y-1,56,u,y+h,56,CALCITE);if(h>5)p(u,y+h+1,56,BXCO+1)}p.box(-26,68,56,-10,68,56,AIR);p.chest(5,61,54,5,1);p.chest(6,1,-88,5,0);for(const s of[-6,6])p(s,1,-86,LANTERN)}};
const reeT2=thmAdd({k:'turkey1',real:1,H:128,n:'真實比例・土耳其',sn:'熱氣球船票',d:'藍色清真寺、地下水宮殿、加拉達塔、熱氣球、棉堡和以弗所',in:'六座宣禮塔的後面，就是藍色清真寺',R:900,G:RETG,sp:[0,44,0,.05],fr:[14,42],fb:BXCO+9,pad:4,col:retCol,trees:retTrees,
 marks:[{k:'blue',n:'藍色清真寺',h:'圓頂高 43 公尺、六座 64 公尺的宣禮塔',u:0,w:-40,r:76,br:80,lod:2,a:[0,70]},{k:'cistern',n:'地下水宮殿',h:'從小屋走樓梯下去，336 根柱子立在水裡',u:170,w:90,r:76,br:80,lod:2,a:[-75,0]},{k:'galata',n:'加拉達塔',h:'高 63 公尺，升到 52 公尺的環形陽台',u:40,w:-490,r:14,br:20,lod:2,g:RETG+20,a:[0,16]},
  {k:'dolma',n:'多瑪巴切宮',h:'臨海長 285 公尺；典禮大廳有 56 根柱子',u:255,w:-560,r:150,s:184,br:184,lod:4,a:[28,8]},{k:'celsus',n:'塞爾蘇斯圖書館',h:'以弗所的兩層石造立面，寬 21 公尺',u:60,w:470,r:44,br:60,lod:2,a:[20,0]},{k:'cappa',n:'卡帕多奇亞',h:'走進仙人煙囪；拴著的熱氣球可以升上去',u:-560,w:-100,r:60,br:66,lod:2,a:[0,8]},{k:'pamuk',n:'棉堡',h:'60 公尺高的一段白色石灰華梯田，沿中間的坡道走上去',u:-470,w:400,r:90,br:92,lod:2,a:[0,-88]}],
 zone:(u,w)=>retW(u,w)>0?(u>300?'博斯普魯斯海峽':'金角灣'):retR(u,w,-560,-150)<262?'卡帕多奇亞':u<-300&&w>270?'棉堡':u<250&&w>300?'以弗所':'伊斯坦堡',
 loot:()=>[[GINGOT,2,6,.6],[EMERALD,3,8,.55],[BREAD,2,4,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]],onStamp(n,N){if(n===N)achieve('reeall2')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},O=(c,x,y,r,a=0,b=7)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,a,b);g.fill()};R('#f7b98e',0,0,120,72);R('#fbe3c4',0,34,120,20);R('#5b87a8',0,58,120,14);O('#9aa3ad',46,38,11,3.14,0);O('#9aa3ad',34,44,7,3.14,0);O('#9aa3ad',58,44,7,3.14,0);R('#ece6d8',26,43,40,15);for(const x of[18,25,67,74])R('#ece6d8',x,18,3,40),R('#9aa3ad',x+1,12,1,7);for(const[x,y,c]of[[96,18,'#c0392b'],[110,34,'#2f6db5'],[84,8,'#e0a030']]){O(c,x,y,7);R(c,x-2,y+5,5,4);R('#6b4a2a',x-1,y+11,3,2)}g.fillStyle='#d8b8a0';for(const x of[88,98,108]){g.beginPath();g.moveTo(x-6,58);g.lineTo(x,42);g.lineTo(x+6,58);g.fill()}}});
for(const m of reeT2.marks)if(RETB[m.k])m.build=RETB[m.k];
ACHV.push(['reeall2','熱氣球船票','走遍伊斯坦堡、卡帕多奇亞、棉堡和以弗所']);
