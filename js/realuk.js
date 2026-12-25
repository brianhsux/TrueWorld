'use strict';
/* 真實比例：倫敦。1 格 = 1 公尺，地面 G=12，泰晤士河水面比岸邊低 4 公尺。東是 +u，北是 -w；河從南邊流上來，在南岸轉彎往東。
   地標本身 1:1，彼此的距離縮短。實際尺寸／遊戲尺寸：
   大笨鐘（伊莉莎白塔）高 96.3／96、塔身寬 12.2／13、鐘面直徑 7／7、鐘面中心離地 55／55
   國會大廈 河岸立面長 266／267、維多利亞塔高 98.5／98 寬 23／23、中央塔高 91／91、西敏廳 73×21×28／74×21×28
   倫敦塔橋 全長 244／245、兩塔間開合橋 61／61、塔頂離水面 65／65、空中走道離水面約 42／42
   倫敦眼 總高 135／135、輪徑 120／120、32 個座艙，座艙 8×4／9×5
   聖保羅大教堂 高 111／111、長 158／158、翼廊寬 75／75、外圓頂直徑 34／34、耳語廊離地 30、石廊 53、金廊 85
   西敏寺 長 156／156、中殿拱頂高 31／31、西塔高 69／69；納爾遜紀念柱 總高 51.6／52；國家藝廊 立面長 141／141（只做前面兩排展廳）
   倫敦塔的白塔 36×32×27／37×33×27
   西敏橋 長 250／250 寬 26／27；千禧橋 長 325（河面上 220 公尺這一段）寬 4／5 */
const RUKG=12,RUKS=SANDSTONE,RUKWN=BXCO+3,RUKTR=TERRA+1;let rukFv=0;
/* 離河中心線多遠：正的是北岸和西岸，負的是南岸 */
const rukS=(u,w)=>w>=0?(u<0?-(u+200):-200-Math.min(u,w)):u>=0?-(w+200):Math.hypot(u,w)-200;
const rukTt=(u,w)=>w>=0&&u<0?w:u>=0&&w<0?-u-314:u<0?Math.round(Math.atan2(w,-u)*200):0;
/* 空出來的範圍：[u0,w0,u1,w1,鋪面] 0 石板 1 草地 */
const RUKX=[[-628,404,-612,438,0],[-450,414,-436,428,0],[-628,376,-436,470,1],[-482,-20,-350,96,0],[-490,-66,-340,-19,0],[-70,-503,20,-486,1],[60,-503,125,-486,1],[-60,-401,18,-376,1],[62,-401,125,-376,1],[185,-470,316,-336,1],[-28,186,26,228,0],[-425,244,-311,540,0],[-520,250,-426,372,1],[-90,16,-6,172,1],[-78,-505,130,-372,0],[24,-372,56,-334,0],[322,-392,358,-310,0],[322,-90,358,-8,0],[-88,216,-60,244,0],[-425,216,-311,243,0]];
const rukX=(u,w)=>{for(const r of RUKX)if(u>=r[0]&&u<=r[2]&&w>=r[1]&&w<=r[3])return r;return null};
/* 街區：路中心在 u=62i+30、w=46j；路寬 8、兩邊人行道 3 */
const rukPm=new Map();
function rukPk(i,j){const k=i*4096+j;let v=rukPm.get(k);if(v!=null)return v;const a=62*i+37,b=46*j+7;v=0;for(const r of RUKX)if(a<=r[2]&&a+48>=r[0]&&b<=r[3]&&b+32>=r[1])v=1;for(const x of[0,24,48])for(const y of[0,16,32]){const s=rukS(a+x,b+y);if(s>-131&&s<138)v=1}if(!v&&hash(i,41,j)<.07)v=2;rukPm.set(k,v);return v}
const RUKW=[[BRICK,BXCO],[BXCO+12,BXCO],[BXCO,BXCO],[BXCO+1,BXCO],[BRICK,SANDSTONE],[SANDSTONE,BXCO],[TERRA+3,BXCO]],RUKD=[BXCO+3,BXCO+4,BXCO+9,BXCO+7,BXCO+3,BXCO+6];
/* 一柱街屋：d 離街面幾格、t 沿街位置、h0 這一排的亂數 */
function rukHouse(d,t,h0,set,G,shop){const n=Math.floor(t/6),q=t-n*6,r=hash(n,h0,7),st=RUKW[hash(n>>1,h0,3)*7|0],fl=3+(hash(n>>1,h0,5)*2.6|0),top=5+fl*3+1;
  if(d===0){for(let y=1;y<=top;y++){let k=st[0];if(y<5){k=shop?(y===4?RUKD[r*6|0]:q===0?RUKD[r*6|0]:y===1?RUKD[r*6|0]:q===5?BXWD+9:r<.5?LITW:RUKWN):st[1];if(!shop){if(q===1&&y<3)k=RUKD[r*6|0];else if(q===1&&y===3)k=LITW;else if((q===3||q===4)&&(y===2||y===3))k=RUKWN;else if(y===4)k=BXCO+1}}
      else if(y>=top-1)k=st[1];else{const e=(y-5)%3;if((q===1||q===4)&&e<2)k=hash(n*7+q,y,h0)<.13?LITW:RUKWN;else if((q===1||q===4)&&e===2)k=st[1]}set(G+y,k)}return}
  const roof=top+Math.min(d-1,3)-(d>8?Math.min(3,d-8):0),ch=q===0&&(d===4||d===5||d===8);for(let y=1;y<=roof;y++)set(G+y,y>=top-1?KWARA:d>10?(y%3===1&&q%3===1?RUKWN:st[0]):STONE);if(ch){for(let y=1;y<=3;y++)set(G+roof+y,BRICK);set(G+roof+4,TERRA)}}
function rukLamp(set,y){for(let i=1;i<=4;i++)set(y+i,BXPN+1);set(y+5,LANTERN)}
function rukCol(u,w,set){const G=RUKG,s=rukS(u,w),a=Math.abs(s);set(0,BEDROCK);
  if(a<110){const t=rukTt(u,w),st=((t%80)+80)%80<5&&a>=105,h=st?G-(110-a|0):a>104?4:3;for(let y=1;y<h;y++)set(y,STONE);set(h,st?SBRICK:hash(u,5,w)<.3?COBBLE:SAND);for(let y=h+1;y<=G-4;y++)set(y,WATER);return}
  for(let y=1;y<G;y++)set(y,y>G-3?DIRT:STONE);
  if(a<112){const t=rukTt(u,w),st=((t%80)+80)%80<5;for(let y=2;y<=G;y++)set(y,SBRICK);if(!st&&a<111)set(G+1,((t%20)+20)%20===0?BXCO+1:BXWA+1);if(!st&&a<111&&((t%20)+20)%20===0){set(G+2,BXPN+1);set(G+3,BXPN+1);set(G+4,LANTERN)}return}
  const X=rukX(u,w);if(X){if(X[4]===1){const e=u===X[0]||u===X[2]||w===X[1]||w===X[3],pa=Math.abs(u-(X[0]+X[2]>>1))<2||Math.abs(w-(X[1]+X[3]>>1))<2;set(G,e||pa?BXCO+1:GRASS);if(!e&&!pa&&hash(u,9,w)<.012)set(G+1,WFL+3);return}set(G,((u>>1)+(w>>1))&1?SBRICK:BXCO+1);return}
  if(s<0?a<130:a<124){set(G,((u>>1)+(w>>1))&1?SBRICK:BXCO+1);return}
  if(s>0&&a<134){set(G,a>=128.5&&a<129.5?ROADL:ROAD);return}
  if(s>0&&a<137){set(G,BXCO+1);return}
  const i=Math.floor((u-30+4)/62),x=u-30-62*i,j=Math.floor((w+4)/46),z=w-46*j;// x、z 從 -4 開始，-4..4 是路
  const ru=x<=4,rw=z<=4;if(ru||rw){if(ru&&rw)set(G,ROAD);else if(ru)set(G,(z===6||z===7||z===40||z===41)?ROADX:x===0&&(w&3)<2?ROADL:ROAD);else set(G,(x===6||x===7||x===56||x===57)?ROADX+1:z===0&&(u&3)<2?ROADL+1:ROAD);return}
  if(x<7||x>55||z<7||z>39){set(G,BXCO+1);if((x===5||x===57)&&z%16===8||(z===5||z===41)&&x%16===12)rukLamp(set,G);else if(x===6&&z===12&&hash(i,8,j)<.45){set(G+1,BXCO+4);set(G+2,SGLASS);set(G+3,BXCO+4)}else if(x===6&&z===15&&hash(i,18,j)<.4)set(G+1,BXCO+4);return}
  const pk=rukPk(i,j),A=x-7,B=z-7;if(pk){const e=A===0||B===0||A===48||B===32,g=Math.abs(A-24)<2||Math.abs(B-16)<2;set(G,e||g?BXCO+1:GRASS);if(e&&!g)set(G+1,BXPN+1);else if(!g&&hash(u,9,w)<.04)set(G+1,WFL+(hash(i,2,j)*6|0));return}
  const dA=Math.min(A,48-A),dB=Math.min(B,32-B),d=Math.min(dA,dB);if(d>11){set(G,GRASS);return}set(G,STONE);if(rukFv)return;
  const sh=hash(i,77,j)<.45;if(dB<=dA)rukHouse(d,A+1,i*31+j*7+(B<16?0:3),set,G,sh);else rukHouse(d,B+2,i*17+j*13+(A<24?0:5),set,G,sh)}
/* 法國梧桐：河岸、公園和廣場 */
function rukTrees(u,w,put){if(hash(u,7,w)>.05)return;const s=rukS(u,w),a=Math.abs(s);if(a<112)return;let ok=0;if(a>=117.5&&a<118.6&&((rukTt(u,w)%13)+13)%13<3)ok=!rukX(u,w)&&hash(u,7,w)<.045;
  else{if(hash(u,7,w)>.008)return;const X=rukX(u,w);if(X)ok=X[4]===1&&u>X[0]+3&&u<X[2]-3&&w>X[1]+2&&w<X[3]-2&&!thmNear(rukT,u,w,8)&&(u<-90||w<0||u>-50&&Math.abs(w-90)>26||w<20);else if(a>140){const i=Math.floor((u-26)/62),j=Math.floor((w+4)/46),A=u-37-62*i,B=w-7-46*j;ok=A>3&&A<45&&B>3&&B<29&&(rukPk(i,j)?1:Math.min(A,48-A,B,32-B)>14&&hash(u,7,w)<.004)}}
  if(!ok)return;const G=RUKG,H=6+(hash(u,3,w)*4|0);for(let y=1;y<=H;y++)put(u,G+y,w,LOG,1);for(let x=-4;x<=4;x++)for(let y=-3;y<=4;y++)for(let z=-4;z<=4;z++)if((x*x+z*z)/15+y*y/12<1+hash(u+x,y,w+z)*.25-.15)put(u+x,G+H+1+y,w+z,LEAVES)}
/* ===== 共用的小零件 ===== */
const rukM=(a,n)=>((a%n)+n)%n;
/* 透光的屋頂：上下兩片台階接起來，從外面看是一整片，白天室內卻照得到日光 */
const rukRf=(p,u,y,w,k)=>{p(u,y,w,k);p(u,y-1,w,k,8)};
/* 方形螺旋梯：貼著半徑 r 的方圈往上，轉角是平台 */
function rukStair(p,U,W,r,y0,y1,k,st){let y=y0,u=-r,w=-r;const D=[[1,0,0],[0,1,2],[-1,0,1],[0,-1,3]];p(U+u,y-1,W+w,k);for(let q=0;y<=y1;q++){const[a,b,m]=D[q%4];for(let i=1;i<=2*r&&y<=y1;i++){u+=a;w+=b;if(i===2*r)p(U+u,y-1,W+w,k);else{p(U+u,y,W+w,st,m);y++}}}}
/* 圓頂的殼：半徑 r、高 h，從 Y 開始 */
function rukShell(p,U,Y,W,r,h,k,ri=0){const f=d=>d>=r?0:h*Math.sqrt(1-d*d/(r*r));for(let a=-Math.ceil(r);a<=r;a++)for(let c=-Math.ceil(r);c<=r;c++){const d=Math.hypot(a,c);if(d>r||d<ri)continue;const y1=Math.round(f(d)),y0=Math.min(y1,Math.round(f(d+1.15)));for(let y=y0;y<=y1;y++)p(U+a,Y+y,W+c,typeof k==='function'?k(a,c,y):k)}}
const rukLine=(p,a,b,r,k)=>{const n=Math.ceil(Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]),Math.abs(a[2]-b[2]))*1.2);for(let i=0;i<=n;i++){const t=i/n,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,z=a[2]+(b[2]-a[2])*t;if(r<.6)p(x,y,z,k);else for(let c=-Math.ceil(r);c<=r;c++)for(let d=-Math.ceil(r);d<=r;d++)if(c*c+d*d<=r*r+.4)p(x+c,y,z+d,k)}};
/* 哥德式的長樓：扶壁、直櫺窗、小尖塔、灰色鐵屋頂；裡面是空的 */
function rukGoth(p,a,c,b,d,h,o={}){const S=RUKS,wall=(t,y,L)=>{const q=rukM(t,4),e=y%5;if(q===0||t===L)return S;if(y>=h-1)return RUKTR;if(e===0)return S;if(e===4)return RUKTR;return q===2?S:hash(t+a,y/5|0,c)<.1?LITW:RUKWN};
  for(let y=0;y<=h;y++){for(let u=a;u<=b;u++){const k=wall(u-a,y,b-a);p(u,y,c,k);p(u,y,d,k)}for(let w=c;w<=d;w++){const k=wall(w-c,y,d-c);p(a,y,w,k);p(b,y,w,k)}}
  const pin=(u,w,U,W)=>{if(o.nb)return;p.box(U,0,W,U,h+1,W,S);p(u,h+1,w,S);p.box(U,h+2,W,U,h+3,W,BXWA+3);};for(let u=a;u<=b;u++){const q=(u-a)%4===0;if(q){pin(u,c,u,c-1);pin(u,d,u,d+1)}else if((u-a)%2){p(u,h+1,c,RUKTR);p(u,h+1,d,RUKTR)}}for(let w=c;w<=d;w++){const q=(w-c)%4===0;if(q){pin(a,w,a-1,w);pin(b,w,b+1,w)}else if((w-c)%2){p(a,h+1,w,RUKTR);p(b,h+1,w,RUKTR)}}
  const A=b-a>d-c,m=A?(d-c)/2:(b-a)/2;for(let u=a+1;u<b;u++)for(let w=c+1;w<d;w++){const v=A?Math.min(w-c,d-w):Math.min(u-a,b-u),y=h-1+Math.round(Math.min(v,m)*.9);if(o.lt)rukRf(p,u,y,w,BXSL);else{p(u,y,w,BXCO+2);if(v>1)p(u,y-1,w,BXCO+2)}}
  const rd=h-1+Math.round(m*.9)+1;if(A)for(let u=a+2;u<b-1;u+=2)p(u,rd,Math.round((c+d)/2),BXPN+1);else for(let w=c+2;w<d-1;w+=2)p(Math.round((a+b)/2),rd,w,BXPN+1)}
/* 八角小塔 */
function rukTur(p,U,W,r,y0,y1,k,ck,ch){for(let y=y0;y<=y1;y++)p.disc(U,y,W,r,(a,c)=>y%7===6?(k===RUKS?RUKTR:BXCO):(Math.abs(a)<.5||Math.abs(c)<.5)&&y%7>1&&y%7<5?RUKWN:k,r-1);p.disc(U,y1,W,r,RUKTR);p.disc(U,y1,W,r+.8,k===RUKS?BXSL+2:BXSL+9,r);for(let i=1;i<=ch;i++)p.disc(U,y1+i,W,r*(1-i/ch),ck);p(U,y1+ch+1,W,GOLDL);p(U,y1+ch+2,W,GOLDL)}
const RUKB={
 bigben(p){const S=RUKS;p.box(-8,0,-8,8,0,8,SBRICK);
  for(let y=0;y<=47;y++)for(let t=-6;t<=6;t++)for(const s of[-1,1]){const a=Math.abs(t),b=y%9===8||y<2||y>45,rib=a>4||a%2===1||b;if(rib){const k=b?RUKTR:S;p(t,y,s*6,k);p(s*6,y,t,k)}if(a<6){const k=!rib&&y%9>1&&y%9<7?GLASS:S;p(t,y,s*5,k);p(s*5,y,t,k)}}
  // 鐘面那一層：和塔身切齊，線腳用台階做，才不會擋掉下面的光
  for(let y=48;y<=62;y++)for(let t=-6;t<=6;t++)for(const s of[-1,1]){const d=Math.hypot(t,y-55),a=Math.abs(t),b=Math.abs(y-55);const k=a===6?(y%3?S:RUKTR):b>5?RUKTR:d<=3.6?BXCO:d<=4.6?GOLDL:a===5||b===5?GOLDL:BXCO+9;p(t,y,s*6,k);p(s*6,y,t,k);if(a<6){const g=d<=3.6?SEALAN:S;p(t,y,s*5,g);p(s*5,y,t,g)}}
  for(let t=-7;t<=7;t++)for(const s of[-7,7])for(const y of[47,49,61,63,71]){p(t,y,s,BXSL+2);p(s,y,t,BXSL+2)}for(let t=-6;t<=6;t++)for(const s of[-6,6])for(const y of[47,63]){p(t,y,s,y===63?GOLDL:RUKTR);p(s,y,t,y===63?GOLDL:RUKTR)}
  for(const s of[-7,7])for(const t of[-7,7]){p.box(s,46,t,s,72,t,BXWA+3);p(s,73,t,BXPN+1)}
  p.box(-6,63,-6,6,63,6,BXWD+9);for(let t=-6;t<=6;t++)for(const s of[-6,6]){p(t,63,s,GOLDL);p(s,63,t,GOLDL)}// 鐘室：四面透空的尖拱
  for(let y=64;y<=71;y++)for(let t=-6;t<=6;t++)for(const s of[-6,6]){const a=Math.abs(t),o=a%2===1&&a<6&&y<70,k=o?(y===64?BXWA+3:AIR):y>69?(y===70?GOLDL:RUKTR):S;p(t,y,s,k);p(s,y,t,k)}
  // 大鐘 2.7 公尺寬，四個報刻的小鐘
  for(let y=66;y<=68;y++)p.disc(0,y,0,y===66?1.5:1,CU2);p.box(-5,69,0,5,69,0,BXWD+8);for(const[a,c]of[[-4,-4],[4,-4],[-4,4],[4,4]]){p(a,67,c,BELL);p(a,68,c,CHAIN);p(a,69,c,BXWD+8)}
  // 鐵屋頂、金色老虎窗、燈室和尖塔
  p.box(-6,72,-6,6,72,6,BXCO+2);for(let y=72;y<=82;y++){const h=Math.round(6.4-(y-72)*.34);for(let t=-h;t<=h;t++)for(const s of[-h,h]){const a=Math.abs(t),k=a===h?GOLDL:(y===75||y===76)&&a%3===0&&a<h-1?GOLDL:y===79&&a===1?GOLDL:BXCO+2;p(t,y,s,k);p(s,y,t,k)}}
  p.box(-3,83,-3,3,83,3,GOLDL);for(let y=84;y<=87;y++)for(let t=-3;t<=3;t++)for(const s of[-3,3]){if(Math.abs(t)%3===0||y===87){p(t,y,s,GOLDL);p(s,y,t,GOLDL)}}p.box(-1,84,-1,1,86,1,GLOW);p.box(-3,88,-3,3,88,3,BXCO+2);for(let y=89;y<=93;y++){const h=Math.round(2.6-(y-89)*.6);p.box(-h,y,-h,h,y,h,y%3?BXCO+2:GOLDL)}p.box(0,94,0,0,96,0,GOLDL);
  // 門、樓梯、光柱
  p.box(-4,0,-4,4,0,4,BXCO+1);rukStair(p,0,0,4,1,46,SBRICK,BXST+1);p.box(-1,1,5,1,3,6,AIR);p.box(-1,4,6,1,4,6,RUKTR);p.box(0,1,0,0,64,0,GLIFT);p.box(-4,48,-4,4,48,4,BXWD+1);p(0,48,0,GLIFT);p(0,63,0,GLIFT);p.box(-4,47,-4,-4,48,-2,AIR);p.box(-1,64,-1,1,65,1,AIR);p(0,64,0,GLIFT);for(const y of[5,14,23,32,41,52,58])p(2,y,2,LANTERN);p.chest(3,49,3,5,1);p.chest(4,64,-3,0,2)},
 parl(p){const S=RUKS;
  // 臨河的露台
  p.box(46,0,-134,54,0,134,BXCO+1);
  rukGoth(p,30,-118,44,118,21);for(const w of[-126,126])rukGoth(p,28,w-7,45,w+7,27);for(const w of[-27,27])rukGoth(p,29,w-6,45,w+6,28);
  rukGoth(p,-15,-133,28,-121,20);rukGoth(p,-15,-80,30,-68,19);rukGoth(p,-22,70,30,82,19);rukGoth(p,-24,113,28,133,23);rukGoth(p,-36,20,-22,112,19);rukGoth(p,-20,-120,-9,-38,17);
  rukGoth(p,0,-64,14,-28,20,{lt:1});rukGoth(p,0,28,14,64,20,{lt:1});rukGoth(p,2,-28,12,-8,15);rukGoth(p,2,8,12,28,15);rukGoth(p,-36,-7,-2,7,20,{lt:1});
  for(const[u,w]of[[28,-134],[46,-134],[28,-118],[46,-118],[28,118],[46,118],[28,134],[46,134],[29,-34],[46,-34],[29,-20],[46,-20],[29,20],[46,20],[29,34],[46,34],[-37,-8],[-37,8]])rukTur(p,u,w,2,0,w===8||w===-8?26:33,S,BXCO+2,6);
  // 西敏廳：74×21，屋脊 28 公尺，錘梁木屋頂
  for(let w=-112;w<=-39;w++)for(let u=-44;u<=-24;u++){const e=Math.min(u+44,-24-u),end=w===-112||w===-39,y=13+Math.round(e*1.45);p(u,0,w,(u+w)&1?SBRICK:BXCO+1);p(u,y,w,KWARA);p(u,y-1,w,end?S:BXWD+9);if(e===0)for(let q=1;q<y;q++)p(u,q,w,rukM(w,7)>1&&rukM(w,7)<6&&q>5&&q<11?(rukM(w,7)===2||rukM(w,7)===5?SGLASS+1:GLASS):S);else if(end)for(let q=1;q<y;q++)p(u,q,w,e>4&&q>5&&q<9+e?(rukM(u,3)?SGLASS+(q>12?2:1):S):S);if(rukM(w,7)===0&&!end){if(e===0)p.box(u<-34?u-1:u+1,0,w,u<-34?u-1:u+1,15,w,S);p(u,y-2,w,BXWD+8);if(e>0&&e<6)p(u,12,w,BXWD+8);if(e===5)p.box(u,12,w,u,y-2,w,BXWD+8);if(e>4)p(u,20,w,BXWD+8);if(e===5)p(u,11,w,LANTERN);if(e===2)p(u,5,w,LANTERN);if(e===10)p(u,21,w,GLOW)}}
  for(const u of[-45,-23])rukTur(p,u,-113,3,0,22,S,BXCO+2,5);p.box(-36,1,-112,-32,5,-112,AIR);p.box(-35,6,-112,-33,6,-112,AIR);p.box(-37,1,-112,-37,7,-112,RUKTR);p.box(-31,1,-112,-31,7,-112,RUKTR);for(let i=0;i<4;i++)p.box(-43,1+i,-46+i,-25,1+i,-40,BXCO+1);p.chest(-34,5,-41,4,1);
  // 中央大廳：八角形，尖塔 91 公尺
  const oc=(a,c)=>Math.max(Math.abs(a),Math.abs(c),(Math.abs(a)+Math.abs(c))*.7071);for(let a=-11;a<=11;a++)for(let c=-11;c<=11;c++){const d=oc(a,c);if(d>10.5)continue;const U=7+a;p(U,0,c,((a>>1)+(c>>1))&1?BXCO+4:SANDSTONE);if(d<9.5){p.box(U,1,c,U,14,c,AIR);const y=17+Math.round(Math.sqrt(Math.max(0,90-d*d))*.75);p.box(U,15,c,U,y-1,c,AIR);p(U,y,c,rukM(a,4)===0||rukM(c,4)===0?GOLDL:BXCO+9)}else for(let y=1;y<=30;y++)p(U,y,c,(Math.abs(a)===3||Math.abs(c)===3||Math.abs(a)===0||Math.abs(c)===0)&&y>14&&y<24?SGLASS+2:y%8===7?RUKTR:S)}
  for(let y=30;y<=52;y++){const r=y<34?10:8;for(let a=-10;a<=10;a++)for(let c=-10;c<=10;c++){const d=oc(a,c);if(d<=r+.5&&d>r-.5)p(7+a,y,c,(Math.abs(a)%4===2||Math.abs(c)%4===2)&&y>37&&y<49?RUKWN:y%6===0?RUKTR:S);else if(d<=r&&(y===34||y===52))p(7+a,y,c,BXCO+2)}}
  for(let y=53;y<=88;y++){const r=Math.max(.4,7*(1-(y-53)/37));for(let a=-8;a<=8;a++)for(let c=-8;c<=8;c++){const d=oc(a,c);if(d<=r+.5&&d>r-.9)p(7+a,y,c,y%7===5&&d>r-.3?RUKTR:y%7<4&&y%7>1&&(a===0||c===0)?RUKWN:S)}}p.box(7,89,0,7,91,0,GOLDL);for(let q=0;q<8;q++){const a=q*Math.PI/4+.39,U=Math.round(7+Math.cos(a)*9.6),W=Math.round(Math.sin(a)*9.6);p.box(U,30,W,U,56,W,S);p.box(U,57,W,U,59,W,BXWA+3);p(U,60,W,GOLDL)}
  // 聖史蒂芬廳：從西邊的大門一路走到中央大廳
  p.box(-35,0,-6,-3,0,6,BXCO+1);p.box(-36,0,-1,-2,0,1,BXCO+4);p.box(-37,1,-2,-36,5,2,AIR);p.box(-36,6,-1,-36,7,1,AIR);p.box(-3,1,-2,-2,6,2,AIR);p.box(-3,7,-1,-2,7,1,AIR);for(let u=-32;u<=-6;u+=5)for(const w of[-5,5]){p.box(u,1,w,u,2,w,BXCO+1);p.box(u,3,w,u,4,w,BXCO);p(u,6,w,LANTERN)}p.box(-35,14,-6,-3,14,6,BXWD+11);
  // 走廊通到上議院（紅色）和下議院（綠色）
  for(const s of[-1,1]){const k=s>0?BXCO+4:BXCO+7,wo=s>0?RWOOL:RWOOL+3,B=(a,y,c,b,z,d,q)=>p.box(a,y,Math.min(s*c,s*d),b,z,Math.max(s*c,s*d),q);B(3,0,8,11,0,28,BXCO+1);B(5,1,8,9,4,10,AIR);B(5,1,27,9,4,30,AIR);B(1,0,29,13,0,63,k);B(1,13,29,13,13,63,s>0?BXSL+2:BXWD+11);B(3,9,11,11,9,27,BXWD+9);for(const w of[14,20,26])p(7,8,s*w,GLOW);for(const w of[29,63]){B(1,1,w,13,4,w,BXWD+9);B(1,5,w,13,12,w,S);for(const u of[3,7,11])B(u,6,w,u,10,w,s>0?GOLDL:SGLASS+3)}B(5,1,29,9,4,29,AIR);
    for(let q=0;q<4;q++)for(const e of[0,1]){const u=e?13-q:1+q;if(q<3)B(u,1,36,u,3-q,54,wo)}B(6,1,58,8,1,61,BXWD+9);B(7,2,61,7,6,61,s>0?GOLDL:BXWD+9);B(6,2,60,6,4,60,s>0?GOLDL:BXWD+8);B(8,2,60,8,4,60,s>0?GOLDL:BXWD+8);B(6,1,48,8,1,52,BXWD+9);for(const w of[32,38,44,50,56])for(const u of[1,13])p(u,6,s*w,LANTERN);for(const w of[36,46,56]){p(7,12,s*w,CHAIN);p(7,11,s*w,CHAIN);for(const[a,c]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]])p(7+a,10,s*w+c,GLOW)}p.chest(3,1,s*60,s>0?4:5,1);B(0,3,32,0,10,62,S);for(let w=33;w<62;w+=3){p.box(0,5,s*w,0,10,s*w,SGLASS+(w%2?1:2));p.box(14,5,s*w,14,10,s*w,SGLASS+(w%2?2:1))}}
  for(const[a,c]of[[-6,-6],[6,-6],[-6,6],[6,6]]){p.box(7+a,1,c,7+a,1,c,BXCO+1);p.box(7+a,2,c,7+a,3,c,BXCO)}p.box(7,11,0,7,24,0,CHAIN);p.disc(7,10,0,2.3,GLOW,1);for(const[a,c]of[[-8,-3],[8,-3],[-8,3],[8,3],[-3,-8],[3,-8],[-3,8],[3,8]])p(7+a,5,c,LANTERN);p.box(7-3,1,-9,7+3,5,-8,AIR);p.box(4,1,8,10,5,9,AIR);p.box(-4,1,-2,-1,5,2,AIR);
  // 維多利亞塔：高 98 公尺、每邊 23 公尺，塔底是君主專用的大拱門
  const V=-36,X=124;for(let y=0;y<=84;y++)for(let t=-11;t<=11;t++)for(const s of[-1,1]){const a=Math.abs(t),e=y<20?9:y%16,rib=a>8||a===4||a===0,bd=y%16===15||y===20||y>82;let k=bd?RUKTR:rib?S:y>22&&(y-20)%16>2&&(y-20)%16<13?((a===2||a===6)?S:RUKWN):S;if(a<=5&&y>0&&y<=9+Math.sqrt(Math.max(0,25-t*t))*1.3)k=AIR;p(V+t,y,X+s*11,k);p(V+s*11,y,X+t,k);if((rib||bd)&&k!==AIR&&a>3){const j=rib?k:BXSL+2;p(V+t,y,X+s*12,j);p(V+s*12,y,X+t,j)}}
  p.box(V-10,18,X-10,V+10,18,X+10,RUKTR);p.box(V-10,0,X-10,V+10,0,X+10,BXCO+1);p.box(V-10,84,X-10,V+10,84,X+10,BXCO+2);for(let t=-11;t<=11;t++)if(t&1)for(const s of[-11,11]){p.box(V+t,85,X+s,V+t,86,X+s,S);p.box(V+s,85,X+t,V+s,86,X+t,S)}
  for(const s of[-1,1])for(const t of[-1,1])rukTur(p,V+s*11,X+t*11,3,0,90,S,BXCO+2,6);for(let i=0;i<=7;i++)for(let a=-7+i;a<=7-i;a++)for(let c=-7+i;c<=7-i;c++)if(Math.max(Math.abs(a),Math.abs(c))===7-i&&i<6)p(V+a,85+i,X+c,BXCO+2);p.box(V,85,X,V,110,X,BXPN+1);
  // 英國國旗
  ncPic(p,V+1,104,X,['wbbwrwbbw','bwbwrwbwb','wwwwrwwww','rrrrrrrrr','wwwwrwwww','bwbwrwbwb','wbbwrwbbw'],{w:BXCO,b:BXCO+9,r:BXCO+4});
  p.box(V+6,1,X-8,V+6,85,X-8,GLIFT);p.box(V+5,18,X-9,V+7,18,X-7,RUKTR);p(V+6,18,X-8,GLIFT);for(let y=85;y<=88;y++)for(let a=5;a<=7;a++)for(let c=-9;c<=-7;c++)if(!(a===6&&c===-8&&y===85))p(V+a,y,X+c,AIR);p.chest(V-8,85,X+8,5,2);for(const[a,c]of[[-6,-6],[6,6],[-6,6]])p(V+a,17,X+c,LANTERN);
  // 舊王宮廣場的圍欄、理查一世和邱吉爾的雕像
  for(let w=-104;w<=104;w++)if(Math.abs(w)>10)p(-56,1,w,w%6?BXPN+1:S);p.box(-49,1,-22,-46,3,-18,BXCO+1);p.box(-49,4,-21,-46,5,-19,CU2);p.box(-46,6,-20,-46,7,-20,CU2);p.box(-48,6,-20,-48,8,-20,CU2)},
 westb(p){// 西敏橋：七個綠色鐵拱
  const dk=u=>Math.round(2.4*(1-(u/128)**2));for(let u=-125;u<=125;u++){const y=dk(u),a=Math.abs(u);for(let w=-13;w<=13;w++){const b=Math.abs(w);p(u,y,w,b>8?BXCO+1:w===0&&(u&3)<2?ROADL+1:ROAD);if(a<110&&y>-1)p(u,y-1,w,BXCO+7);if(b>8&&b<13&&0)p(u,y+1,w,SLAB_S)}
    const q=rukM(u+109,31.2),pier=(q<3||q>30)&&a<112;for(const w of[-13,13]){p(u,y+1,w,(u&1)?BXCO+7:BXPN+1);if(a<110){const f=-3+Math.sqrt(Math.max(0,1-((q-16.6)/14)**2))*(dk(u)+1.6);for(let v=-4;v<y;v++)if(v>=f)p(u,v,w,v>=f+1&&v<y-1&&(u%3===0)?BXCO+6:BXCO+7)}}if(pier)for(let w=-15;w<=15;w++)p.box(u,-9,w,u,Math.abs(w)>13?1:y-1,w,Math.abs(w)>13?BXCO+1:SBRICK);
    if(q>=1&&q<2&&a<112)for(const w of[-13,13]){p.box(u,y+1,w,u,y+5,w,BXCO+7);p(u,y+6,w,LANTERN);p(u-1,y+4,w,BXCO+7);p(u+1,y+4,w,BXCO+7);p(u-1,y+5,w,LANTERN);p(u+1,y+5,w,LANTERN)}}
  p.chest(-60,dk(-60)+1,-12,5,1)},
 eye(p){const C=BXCO,Y=71,at=(r,a)=>[Y+Math.sin(a)*r,Math.cos(a)*r];
  // 三弦桁架的輪圈
  for(let i=0;i<1500;i++){const a=i/1500*Math.PI*2;for(const u of[-2,2]){const[y,w]=at(60,a);p(u,y,w,C)}const[y,w]=at(56.5,a);p(0,y,w,C)}
  for(let i=0;i<128;i++){const a=i/128*Math.PI*2,b=(i+.5)/128*Math.PI*2,A=at(60,a),B=at(56.5,b);rukLine(p,[-2,...A],[2,...A],.5,C);for(const u of[-2,2])rukLine(p,[u,...A],[0,...B],.5,BXCO+1)}
  for(let u=-4;u<=12;u++)for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)if(Math.hypot(a,b)<=(u<-2||u>2&&u<11?1.6:2.6))p(u,Y+a,b,C);
  // 32 個蛋形座艙，長軸和輪軸平行
  for(let i=0;i<32;i++){const a=i/32*Math.PI*2+Math.PI/2,[y0,w0]=at(62,a),y=Math.round(y0),w=Math.round(w0);for(let u=-4;u<=4;u++){const r=Math.abs(u)===4?1.5:2.3;for(let b=-2;b<=2;b++)for(let c=-2;c<=2;c++){const d=Math.hypot(b,c);if(d>r+.1)continue;p(u,y+b,w+c,Math.abs(u)===4?GLASS:d>1.5?(b===-2||Math.abs(u)===2?C:GLASS):AIR)}}p.box(-1,y-1,w,1,y-1,w,BXWD+3)}
  // 斜撐的兩隻腳和後拉鋼索（都在岸上那一側）
  for(const s of[-1,1]){rukLine(p,[42,0,s*13],[11,Y,s*1.5],1.6,C);p.box(39,0,s*13-3,45,1,s*13+3,BXCO+2);rukLine(p,[72,0,s*10],[13,Y,0],.5,BXCO+1);rukLine(p,[72,0,s*4],[13,Y+1,0],.5,BXCO+1)}p.box(70,0,-13,75,2,13,BXCO+2);
  // 登艙平台
  for(let w=-24;w<=24;w++)for(let u=-7;u<=11;u++)p(u,6,w,Math.abs(w)===24||u===-7||u===11?BXCO+2:BXWD+1);for(let w=-24;w<=24;w++)for(const u of[-7,11])if(!(u===11&&w>20))p(u,7,w,BXPN);for(let u=-7;u<=11;u++)for(const w of[-24,24])p(u,7,w,BXPN);for(const w of[-20,-7,7,20])for(const u of[-6,2,10])p.box(u,-9,w,u,5,w,BXCO+1);
  for(let i=0;i<=30;i++){const y=6-Math.floor(i/5);for(let u=12;u<=14;u++)p.box(u,Math.max(0,y-1),21-i,u,y,21-i,BXCO+1);p(15,y+1,21-i,BXPN);if(i>3)p(11,y>5?7:y+1,21-i,y>5?BXPN:BXPN)}p.box(11,7,21,11,8,23,AIR);p.box(12,5,21,14,6,23,BXCO+1);for(let u=12;u<=15;u++)p(u,7,24,BXPN);p.box(15,7,21,15,7,23,BXPN);
  for(const y of[7,8])p(-4,y+1,0,AIR);p(-4,132,0,AIR);p(-4,133,0,AIR);p.box(-4,7,0,-4,7,0,C);p.box(-4,131,0,-4,131,0,C);p.box(-6,7,-1,-5,7,1,BXCO+1);p.box(-5,7,0,-5,132,0,GLIFT);p.chest(3,132,0,0,2);p.box(-1,8,0,1,8,0,AIR);p.box(-1,132,0,1,132,0,AIR);p(2,133,1,LANTERN);
  p.box(24,1,-34,34,4,-24,BXCO);p.box(25,1,-33,33,3,-25,AIR);p.box(24,2,-32,24,3,-26,GLASS);p.box(24,1,-30,24,3,-28,AIR);p(29,3,-29,GLOW);p.chest(32,1,-29,0,0)},
 towerb(p){const D=5,S=BXCO+1,B=BXCO+8,N=BXCO+9,PI=[-41,41];
  // 橋面和引道
  for(let w=-176;w<=176;w++){const a=Math.abs(w),y=a<=136?D:Math.max(0,D-Math.floor((a-136)/8));for(let u=-9;u<=9;u++){const b=Math.abs(u);p(u,y,w,b>5?BXCO+1:u===0&&(w&3)<2?ROADL:ROAD);if(a<31&&b<9)p(u,y-1,w,b===8||b===4?N:B);else if(a>=31&&a<136)p(u,y-1,w,BXCO+2);else if(a>=136)for(let q=0;q<y;q++)p(u,q,w,SBRICK)}for(const u of[-9,9])if(a<112||a>122)p(u,y+1,w,a<=136?(w%4?B:N):BXWA+1);
    if(a<31)for(const u of[-8,8])for(let q=0;q<=Math.round(4*(a/30)**2);q++)p(u,D-2-q,w,q?B:N)}p.box(-9,D,0,9,D,0,BXCO+2);
  for(const s of[-1,1]){const T=s*41;// 橋墩：船形的石頭墩座
   for(let w=-10;w<=10;w++)for(let u=-28;u<=28;u++){const a=Math.abs(u),e=a>18?(a-18):0;if(Math.abs(w)>10-e)continue;p(u,3,T+w,S);if(Math.abs(w)>=9-e||a>26)p.box(u,-9,T+w,u,3,T+w,(u+w)%5?SBRICK:S);if(a>9&&(Math.abs(w)>=10-e))p(u,4,T+w,BXWA+1)}
   // 塔身 18×16，路從中間的大拱門穿過去
   for(let y=4;y<=47;y++)for(let u=-9;u<=9;u++)for(let w=-8;w<=8;w++){const a=Math.abs(u),b=Math.abs(w);if(a<9&&b<8){if(y===16||y===26||y===37||y===47)p(u,y,T+w,y===47?BXCO+2:BXWD+1);continue}let k=y%10===6||y===47?BXCO:hash(u,y,w+T)<.42?SANDSTONE:hash(u,w,y)<.12?BXCO+2:S;const t=b===8?a:b;if(y>17&&y<45&&(y-17)%10>1&&(y-17)%10<8&&(t===0||t===1||t===4||t===5))k=(y-17)%10===7&&(t===1||t===5)?BXCO:y%10>7||y%10<6?RUKWN:k;if(b===8&&a<=5&&y>D&&y<=D+5+Math.sqrt(36-u*u))k=AIR;p(u,y,T+w,k)}
   for(const a of[-9,9])for(const b of[-8,8]){rukTur(p,a,T+b,2.4,4,49,S,BXCO+2,7)}for(let u=-9;u<=9;u++)for(const w of[-8,8])if(u&1)p(u,48,T+w,BXCO);for(let w=-8;w<=8;w++)for(const u of[-9,9])if(w&1)p(u,48,T+w,BXCO);
   // 山牆和陡屋頂
   for(let i=0;i<=11;i++){const a=Math.round(7*(1-i/12.5)),b=Math.round(6*(1-i/11));for(let u=-a;u<=a;u++)for(let w=-b;w<=b;w++)if(Math.abs(u)>=a-1||Math.abs(w)>=b-1)p(u,48+i,T+w,(Math.abs(u)<2&&i===3)||(Math.abs(w)<2&&i===3)?LITW:BXCO+2)}p.box(0,59,T,0,61,T,GOLDL);for(const b of[-8,8])for(let i=0;i<5;i++)p.box(-4+i,48+i,T+b,4-i,48+i,T+b,i<3&&0?RUKWN:BXCO);
   // 塔裡的光柱：橋面到空中走道
   for(let y=D+1;y<=38;y++)p(7,y,T+s*5,GLIFT);p.box(6,D+1,T+s*4,8,D+13,T+s*4,S);p.box(6,D+1,T+s*4,6,D+13,T+s*6,S);p.box(6,D+1,T+s*6,8,D+13,T+s*6,S);p.box(8,D+1,T+s*5,9,D+3,T+s*5,AIR);p.box(8,D,T+s*5,9,D,T+s*5,S);for(const y of[24,34,44])p(0,y,T,LANTERN);
   // 塔外的步道
   p.box(9,D,T-10,13,D,T+10,S);for(let w=-10;w<=10;w++)p(13,D+1,T+w,BXPN+1);for(const w of[-10,10])for(let u=10;u<13;u++)p(u,D+1,T+w,BXPN+1);p.box(9,D+1,T-10,9,D+2,T-9,AIR);p.box(9,D+1,T+9,9,D+2,T+10,AIR);p.box(8,D,T-10,9,D,T-9,BXCO+1);for(let w=-7;w<=7;w++)p.box(10,D+1,T+w,12,D+3,T+w,AIR);p.box(10,D+1,T-9,12,D+3,T+9,AIR);
   // 岸邊的橋頭塔
   const Q=s*117;for(let y=0;y<=22;y++)for(let u=-13;u<=13;u++)for(let w=-5;w<=5;w++){const a=Math.abs(u),b=Math.abs(w);if(y<=D&&a<10&&b<5)continue;if(!(a===13||b===5||y===22||a===8&&y>D))continue;if(a<8&&y>D&&y<=D+4+Math.sqrt(64-u*u)*.9)continue;p(u,y,Q+w,y%8===7?BXCO:y>10&&y<19&&a>9&&a<12&&b===5?RUKWN:S)}for(const a of[-13,13])for(const b of[-5,5])rukTur(p,a,Q+b,1.6,0,25,S,BXCO+2,4);for(let i=0;i<4;i++)for(let u=-11+i;u<=11-i;u++)for(const w of[-4+i,4-i])p(u,23+i,Q+w,BXCO+2);
   // 藍白色的懸索：從塔身垂到橋頭塔，每 4 公尺一根吊桿
   for(let i=0;i<=62;i++){const w=s*(50+i),t=i/62,y=D+3+30*Math.pow(1-t,2.1)*1.0+(t>.72?(t-.72)*32:0),h=Math.max(2,5*Math.sin(Math.min(1,t*1.2)*Math.PI));for(const u of[-9,9]){p(u,y,w,N);p(u,y+1,w,B);p(u,y+h,w,N);p(u,y+h+1,w,B);if(i%4===0){p.box(u,D+2,w,u,Math.round(y),w,BXPN+1);p.box(u,Math.round(y),w,u,Math.round(y+h),w,BXCO)}}}
  }
  // 兩條空中走道
  for(const s of[-1,1]){const c=s*6;for(let w=-34;w<=34;w++){const x=rukM(w,6);for(let u=c-2;u<=c+2;u++){const e=Math.abs(u-c)===2;p(u,37,w,e?N:w>-6&&w<6&&u===c?GLASS:BXWD+1);p(u,36,w,e?B:x===0?BXCO:AIR);p(u,42,w,e?N:BXCO);if(e){p(u,38,w,x===0||x===1&&0?BXCO:BXPN);p(u,41,w,B);if(x===0)p.box(u,38,w,u,41,w,BXCO);else for(const y of[39,40])p(u,y,w,GLASS)}}if(x===3)p(c,41,w,LANTERN)}
   for(const t of[-1,1]){p.box(c-1,38,t*33-1,c+1,40,t*33+1,AIR)}}
  p.chest(-6,38,30,4,2);p.chest(5,38,-44,0,1);rukBus(p,-3,D+1,-66,0,1);rukBus(p,3,D+1,78,0,1);rukCab(p,3,D+1,14,1)},
 mill(p){// 千禧橋：4 公尺寬的鋁面步道，兩側是低低的鋼索
  for(let w=-128;w<=128;w++){const a=Math.abs(w),y=Math.max(0,Math.min(3,Math.floor((128-a)/5)));for(let u=-2;u<=2;u++){p(u,y,w,Math.abs(u)===2?BXCO+2:IRONBLK);if(a>=110)for(let q=0;q<y;q++)p(u,q,w,BXCO+1)}for(const u of[-2,2])p(u,y+1,w,BXPN);if(a<112)for(const s of[-1,1]){const t=a<40?a/40:Math.abs(a-75)/35,h=y-1+Math.round(Math.min(1.2,t)**2*3);for(const e of[0,1])p(s*(4+e),h,w,BXCO+1);if(w%8===0)rukLine(p,[s*2,y,w],[s*5,h,w],.5,BXCO+1)}}
  for(const w of[-40,40]){for(let y=-9;y<=2;y++)for(const s of[-1,1])p.box(Math.min(s*(y>0?y+1:1),0),y,w-1,Math.max(s*(y>0?y+1:1),0),y,w+1,SBRICK);for(const s of[-1,1])rukLine(p,[0,0,w],[s*5,5,w],1,BXCO+1)}p.box(-2,3,-41,2,3,41,IRONBLK);p.box(-1,4,-41,1,5,41,AIR);p.chest(1,4,0,0,0)},
 paul(p){rukPaul(p)},
 street(p){// 兩排四層樓的喬治亞式連棟街屋，每戶寬 6 公尺、深 11 公尺，一樓都可以進去，梯子通到樓上
  const kind=['pub','pub','tea','book','home','shop','home','tea'],col=[BXCO+3,BXCO+3,BXCO+7,BXCO+9,BXCO,BXCO+4,BXCO,BXCO+8];
  for(const s of[-1,1])for(let n=0;n<8;n++){const x=-24+n*6,K=kind[s>0?n:7-n],C=col[s>0?n:7-n],wall=[BRICK,BXCO+12,BRICK,SANDSTONE,BXCO,BRICK,BXCO,BXCO+12][(n+(s>0?0:3))%8],Q=(u,y,d,k,m)=>p(u,y,s*(16-d),k,m),B=(u0,y0,d0,u1,y1,d1,k)=>{for(let y=y0;y<=y1;y++)for(let u=u0;u<=u1;u++)for(let d=d0;d<=d1;d++)Q(u,y,d,k)};
   B(x,0,0,x+6,0,11,BXWD+9);B(x,1,1,x,17,10,wall);B(x+6,1,1,x+6,17,10,wall);
   for(const d of[0,11])for(let y=1;y<=17;y++)for(let i=0;i<=6;i++){const e=(y-5)%4,w=y>4&&(i===2||i===4)&&(e===1||e===2);Q(x+i,y,d,y===17||y===5?BXCO:y<5?(d?wall:C):w?GLASS:y>4&&(i===2||i===4)&&(e===3||e===0)?BXCO:wall)}
   for(const y of[5,9,13,17])B(x+1,y,1,x+5,y,10,BXWD+1);
   // 門面
   if(K==='home'){B(x+1,1,0,x+1,2,0,AIR);Q(x+1,3,0,LITW);for(const y of[2,3])B(x+3,y,0,x+5,y,0,GLASS);for(const u of[x,x+2])for(let y=1;y<4;y++)Q(u,y,-1,BXWA+3);Q(x+1,4,-1,BXSL+9);for(const u of[x+4,x+5])Q(u,1,-1,BXPN+1)}else{B(x+1,1,0,x+1,2,0,AIR);Q(x+1,3,0,GLASS);B(x+2,2,0,x+5,3,0,GLASS);Q(x+1,4,0,LITW);for(let u=x+1;u<=x+5;u++)Q(u,4,-1,BXSL+(K==='tea'?9:1))}
   // 樓梯用梯子，屋頂和煙囪
   for(let y=1;y<=13;y++)Q(x+5,y,10,LADDER,s>0?0:2);Q(x+5,14,10,AIR);for(let i=0;i<3;i++)B(x,18+i,1+i,x+6,18+i,10-i,KWARA);B(x,18,4,x,22,6,BRICK);Q(x,23,4,TERRA);Q(x,23,6,TERRA);for(const y of[4,8,12,16])Q(x+3,y,5,LANTERN);
   if(K==='pub'){B(x+3,1,4,x+3,1,9,BXWD+9);Q(x+3,2,6,CANDLE+1);B(x+1,1,8,x+1,3,10,BARREL);Q(x+4,1,2,DTAB);Q(x+5,1,2,BXWD+10,s>0?2:3)}else if(K==='tea'){for(const d of[3,6]){Q(x+4,1,d,DTAB);Q(x+5,1,d,BXWD+10,0);Q(x+3,1,d,BXWD+10,1)}}else if(K==='book'){for(const u of[x+1,x+3])B(u,1,3,u,3,8,BOOKSH);B(x+1,1,3,x+1,3,3,BOOKSH)}else if(K==='shop'){for(let d=2;d<8;d+=2){Q(x+5,1,d,GIFTB);Q(x+4,1,d,BXCO+4)}}else{B(x+3,1,9,x+4,1,9,RWOOL);Q(x+2,1,10,BOOKSH);Q(x+2,2,10,BOOKSH);B(x+2,1,4,x+4,1,7,CARPET+1);Q(x+4,1,5,DTAB)}
   for(const y of[6,10,14]){if(y===14)Q(x+2,y,3,BOOKSH);else{Q(x+1,y,2,BED);Q(x+3,y,2,BOOKSH)}B(x+2,y,5,x+4,y,7,CARPET+(n%5))}}
  p.chest(-9,1,13,5,1);p.chest(9,10,-13,4,1);
  // 地鐵站的圓標、公車站牌、電話亭、郵筒、計程車
  for(const[u,w]of[[-26,18],[14,18],[-10,-18],[20,-18]]){p(u,1,w,BXCO+4);p(u,2,w,SGLASS);p(u,3,w,BXCO+4)}p(-23,1,18,BXCO+4);p(-23,2,18,BXCO+4);p.box(26,1,0,26,4,0,BXPN+1);ncPic(p,24,5,0,['.rrr.','r...r','bbbbb','r...r','.rrr.'],{r:BXCO+4,b:BXCO+9});
  p.box(0,1,18,0,4,18,BXPN+1);p(0,5,18,BXCO+4);for(let u=-8;u<=-5;u++)p(u,1,18,BXWD+10,3);for(const u of[-16,6,22])for(const w of[-18,18]){p.box(u,1,w,u,4,w,BXPN+1);p(u,5,w,LANTERN)}rukBus(p,4,1,20,1);rukCab(p,-14,1,20)},
 abbey(p){// 西敏寺：東西向，十字交會處在 (18,0)；西面雙塔 69 公尺
  const M=BXCO+1,L=BXCO,Z=BXCO+2,X0=18,inP=(u,w)=>{const b=Math.abs(w);return u>=-78&&u<=44&&b<=11||u>=X0-9&&u<=X0+9&&b<=30||u>44&&u<=60&&Math.hypot((u-44)*.75,w)<=12.4||u>54&&u<=77&&b<=9||u>=-78&&u<=-65&&b<=15};
  const sg=(a,b)=>SGLASS+[0,2,1,2,3][hash(a,b,5)*5|0];
  for(let u=-78;u<=77;u++)for(let w=-30;w<=30;w++){if(!inP(u,w))continue;const b=Math.abs(w),n=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,c])=>!inP(u+a,w+c)),tr=Math.abs(u-X0)<=9&&b>5,v=tr?Math.abs(u-X0):b,x=tr?w:u,q=rukM(x,6),hen=u>60;
    p(u,0,w,((u>>1)+(w>>1))&1?BXCO:Z);p(u,1,w,AIR);
    if(n.length){const top=hen?20:tr&&b===30?34:15,g=n[0][0]?w:u,t=rukM(g,6),gb=tr&&b===30;for(let y=0;y<=top;y++){let k=y<2?Z:M;if(n.length<2){if(gb){const d=Math.hypot(u-X0,y-24);if(d<5.4)k=d>4.6?L:rukM(Math.round(Math.atan2(y-24,u-X0)*3.82),2)||d<1?sg(u,y):L;else if(Math.abs(u-X0)<8&&y>8&&y<17&&(u-X0)%3)k=sg(u,y)}else if(t>=2&&t<=4&&y>3&&y<(hen?17:12)+(t===3?1:0))k=t===3&&hen&&y===10?L:sg(u,y>>1)}if(y===top)k=L;p(u,y,w,k)}if(t===0&&!gb&&u>-65)for(const[a,c]of n)for(let i=1;i<=3;i++)p.box(u+a*i,0,w+c*i,u+a*i,(hen?20:26)-i*3,w+c*i,i===3?L:M);if(!hen)continue}
    if(hen){// 亨利七世禮拜堂：扇形拱頂
      if(!n.length){p(u,16-Math.round(Math.abs(Math.sin(u*.52)*Math.sin(w*.52))*-2),w,rukM(u+w,3)?L:GOLDL);if(b===8&&rukM(u,3)===0){p.box(u,1,w,u,3,w,BXWD+9);p.box(u,9,w,u,10,w,RWOOL+(rukM(u,5)))}}p(u,21+Math.round((9-b)*.4),w,Z);continue}
    if(v>5.5){if(!n.length){p(u,12,w,q===0?L:BXSL+9);if(q===3&&v===8)p(u,11,w,LANTERN)}rukRf(p,u,15+Math.round(Math.max(0,11-v)*.4),w,BXSL)}
    if(v<=5){if(v===5){for(let y=1;y<=31;y++){const d=Math.abs(q-3),ar=q!==0&&y<=9+Math.sqrt(Math.max(0,6.5-d*d))*1.1;if(Math.abs(u-X0)<=5&&b<=5||Math.abs(u-X0)===5&&b===5&&0)continue;if(ar)continue;p(u,y,w,q===0?L:y>13&&y<17?(q%2?AIR:L):y>19&&y<29&&q>1&&q<5?sg(x,y>>1):y===18||y===12?(q===3?GLOW:L):M)}}
      else{const y=26+Math.round(Math.sqrt(Math.max(0,27-v*v))),cr=Math.abs(u-X0)<=5&&b<=5;if(cr)p(u,31,w,(u+w)&1?BXSL+2:BXSL+9);else rukRf(p,u,y,w,q===0||q===Math.min(3,v)||q===6-Math.min(3,v)?BXSL+2:BXSL+9)}
      rukRf(p,u,34+(5-v),w,BXSL);if(v===5)p.box(u,32,w,u,33,w,L)}}
  // 飛扶壁
  for(let u=-60;u<=42;u+=6){if(Math.abs(u-X0)<13)continue;for(const s of[-1,1]){for(let i=0;i<=9;i++){p(u,27-Math.round(i*.9),s*(5+i),L);p(u,26-Math.round(i*.9),s*(5+i),M)}p.box(u,20,s*14,u,24,s*14,M);p(u,25,s*14,L)}}
  // 西面：雙塔、大窗和大門
  for(const s of[-1,1]){const U=-72,W=s*10;for(let y=0;y<=62;y++)for(let t=-6;t<=6;t++)for(const e of[-6,6])for(const ax of[0,1]){const a=Math.abs(t),c=ax?U+e:U+t,d=ax?W+t:W+e;if(ax===1&&e===6&&y<12||ax===0&&e===-6*s&&y<31)continue;let k=a>4?L:y===15||y===32||y===46||y===62?L:M;if(a<=2&&(y>17&&y<30||y>49&&y<60))k=a===0&&y>17?L:y>49?RUKWN:sg(t,y>>1);if(s<0&&y>34&&y<45&&ax&&e<0){const r=Math.hypot(t,y-39.5);if(r<4)k=r>3?GOLDL:BXCO+9}p(c,y,d,k)}for(const y of[31,62])p.box(U-5,y,W-5,U+5,y,W+5,Z);for(const a of[-6,6])for(const c of[-6,6]){p.box(U+a,63,W+c,U+a,67,W+c,L);p.box(U+a,68,W+c,U+a,69,W+c,BXWA+3)}for(let t=-5;t<=5;t+=2)for(const e of[-6,6]){p(U+t,63,W+e,L);p(U+e,63,W+t,L)}}
  for(let w=-4;w<=4;w++)for(let y=0;y<=33;y++){const a=Math.abs(w);p(-78,y,w,a<=1&&y>0&&y<6-a?AIR:y>12&&y<28&&a<4?(a%2?sg(w,y>>1):L):y===9||y===31?L:M)}for(let i=0;i<5;i++)p.box(-78,34+i,-4+i,-78,34+i,4-i,L);p.box(-66,1,-4,-66,30,4,AIR);p.box(-77,1,-4,-67,1,4,AIR);
  // 唱詩班屏風、加冕椅、愛德華聖殿、管風琴
  p.box(-10,1,-4,-9,7,4,BXWD+9);p.box(-10,1,-1,-9,4,1,AIR);p.box(-10,8,-4,-9,8,4,GOLDL);for(let u=-7;u<=6;u++)for(const s of[-1,1]){p(u,1,s*3,BXWD+10,s>0?2:3);p.box(u,1,s*4,u,3,s*4,BXWD+9);if(rukM(u,3)===0){p(u,4,s*4,CANDLE+2)}}for(const s of[-1,1])for(let u=-8;u<=-4;u++)p.box(u,8,s*4,u,12-Math.abs(u+6),s*4,u&1?GOLDL:BXWD+8);
  p.box(24,0,-3,34,0,3,BXCO+4);p.box(32,1,-3,34,1,3,BXCO);p(33,2,0,GOLDL);p.box(35,1,-4,35,6,4,GOLDL);p.box(35,1,-3,35,2,-3,AIR);p.box(38,1,-1,40,3,1,BXCO+7);p.box(38,4,-1,40,4,1,GOLDL);for(let u=-58;u<=-14;u+=3)for(const s of[-1,1])for(let w=2;w<=4;w++)p(u,1,s*w,BXWD+10,1);p.box(-66,1,-2,-64,1,2,BXCO+3);for(let i=-3;i<=3;i++){p(-67,1,i,FLOWER_R);}
  for(let u=-56;u<=40;u+=12){p.box(u,13,0,u,30,0,CHAIN);p.disc(u,12,0,1,GLOW)}for(const s of[-1,1])for(let w=10;w<=26;w+=8){p.box(X0,13,s*w,X0,28,s*w,CHAIN);p(X0,12,s*w,GLOW)}for(let u=56;u<=74;u+=6)p(u,11,0,LANTERN);p.box(52,1,-1,56,5,1,AIR);
  p.box(-77,1,-10,-67,1,-10,AIR);p.box(-73,1,-11,-73,63,-11,GLIFT);p(-73,64,-11,AIR);p.chest(-70,63,-8,5,2);p.chest(70,1,0,0,1);p.box(X0-1,1,-30,X0+1,5,-30,AIR)},
 traf(p){// 特拉法加廣場：納爾遜紀念柱、四隻獅子、兩座噴泉；北邊是國家藝廊
  p.disc(0,0,0,9,BXCO+2);for(let i=0;i<4;i++)p.box(-6+i,1+i,-6+i,6-i,1+i,6-i,BXCO+1);p.box(-3,1,-3,3,10,3,BXCO+1);for(const s of[-3,3]){p.box(-2,5,s+Math.sign(s),2,8,s+Math.sign(s),CU1);p.box(s+Math.sign(s),5,-2,s+Math.sign(s),8,2,CU1)}p.box(-3,11,-3,3,11,3,BXCO);for(let y=12;y<=41;y++)p.disc(0,y,0,y<14?2:1.5,y%6?BXCO+1:BXCO);p.box(-2,42,-2,2,43,2,CU1);p.box(-1,44,-1,1,46,1,BXCO+1);
  p.box(0,47,0,0,51,0,SANDSTONE);p.box(-1,49,0,1,50,0,SANDSTONE);p.box(-1,52,0,1,52,0,SANDSTONE);p(1,48,0,BXWA+3);
  for(const s of[-1,1])for(const t of[-1,1]){const u=s*10,w=t*7;p.box(u-3,1,w-1,u+3,3,w+1,BXCO+1);p.box(u-3,4,w-1,u+2,4,w+1,BXCO+3);p.box(u-2,5,w,u+1,5,w,BXCO+3);p.box(u+s*2-(s>0?0:1),5,w-1,u+s*2+(s>0?1:0),6,w+1,BXCO+3);p(u+s*3,7,w,BXCO+3)}
  for(const s of[-1,1]){const U=s*26;for(let a=-10;a<=10;a++)for(let c=-10;c<=10;c++){const d=Math.min(Math.hypot(Math.abs(a)-4,c)-5,Math.hypot(a,Math.abs(c)-4)-5);if(d<=0){p(U+a,0,-18+c,BXCO+8);p(U+a,1,-18+c,d>-1?BXCO+1:WATER)}}p.box(U,1,-18,U,3,-18,BXCO+1);p.disc(U,4,-18,2.4,BXCO+1);p.disc(U,5,-18,1.4,WATER);p(U,5,-18,FOUNTAIN);for(const e of[-5,5])p(U+e,1,-18,FOUNTAIN)}
  for(let u=-54;u<=54;u++)if(Math.abs(u)>8){p(u,1,-39,SBRICK);p(u,2,-39,u%3?BXWA+1:BXCO+1)}for(const u of[-50,-30,30,50])for(const w of[-34,30]){p.box(u,1,w,u,4,w,BXPN+1);p(u,5,w,LANTERN)}
  // 國家藝廊：立面 141 公尺，中央八柱門廊和小圓頂
  const M=BXCO+1,L=BXCO,N=-62,B=-80;for(let u=-70;u<=70;u++)for(let w=B;w<=N;w++){const e=Math.abs(u)===70||w===B||w===N,a=Math.abs(u);p(u,0,w,BXWD+1);if(e)for(let y=1;y<=15;y++){const q=rukM(u,7);p(u,y,w,y===1?BXCO+2:y===14||y===8&&a>14?L:w===N&&a<70&&(q===0)?L:w===N&&q>2&&q<5&&(y>2&&y<6)?BXCO+2:M)}else{p(u,9,w,u%8===0||w%9===0?BXSL+9:GLASS);p(u,10,w,GLASS);if(w===-71&&a>10&&rukM(a,20)>3)p.box(u,1,w,u,8,w,BXCO+4);if(a===10||a===40)if(Math.abs(w+66)>1&&Math.abs(w+76)>1)p.box(u,1,w,u,8,w,BXCO+7);if(w===N-1&&a>10)p.box(u,1,w,u,8,w,BXCO+4);if(w===B+1)p.box(u,1,w,u,8,w,BXCO+9)}if(w===N&&u&1)p(u,16,w,BXWA+3)}
  for(let u=-14;u<=14;u++)for(let w=N+1;w<=N+7;w++){p(u,1,w,M);p(u,14,w,L);if(Math.abs(u)<=13){const h=15+Math.round((13-Math.abs(u))*.42);p(u,h,w,BXCO+2);if(w===N+7)p.box(u,15,w,u,h,w,Math.abs(u)<9&&h>17?M:L)}}for(let i=0;i<8;i++)for(const w of[N+6]){const u=Math.round(-12.25+i*3.5);p.box(u,2,w,u,13,w,L)}for(let i=0;i<2;i++)p.box(-14,0,N+8+i,14,1-i,N+8+i,M);p.box(-2,1,N,2,6,N,AIR);p.box(-2,0,N,2,1,N+0,M);p.box(-2,1,N-1,2,1,N-1,BXST+10);p.box(-2,2,N-1,2,6,N-1,AIR);for(let y=16;y<=20;y++)p.disc(0,y,-71,5,y===20?L:y>16&&y<20?M:L,4);rukShell(p,0,20,-71,5.4,5,BXCO+2);p(0,26,-71,GOLDL);
  const C={k:BXCO+3,y:BXCO+6,b:BXCO+9,s:BXCO+8,g:BXCO+7,w:BXCO,r:BXCO+4,o:BXCO+5,n:BXCO+12},art=[['yyoyy','yoyoy','ygygy','.ggg.'.replace(/\./g,'y'),'yssy'.padEnd(5,'y')],['sswss','swwos','bbbob','bkkkb','bbbbb'],['gggng','gsbsg','wbbbw','gbsbg','ggggg'],['kkykk','kkwkk','krwrk','krrrk','kkkkk'],['bbbyb','bybbb','kbbbb','kggng','ggggg'],['ooooo','oywyo','ookoo','bbkbb','bkkkb']];
  for(let i=0;i<10;i++){const u=(i<5?-66+i*11:16+(i-5)*11);art[i%6].forEach((r,j)=>[...r].forEach((c,k)=>{p(u+k,7-j,N-1,C[c]);p(u+k,7-j,B+1,C[art[(i+3)%6][j][k]])}));for(let k=-1;k<=5;k++){p(u+k,8,N-1,GOLDL);p(u+k,2,N-1,GOLDL);p(u+k,8,B+1,GOLDL);p(u+k,2,B+1,GOLDL)}for(let j=3;j<=7;j++)for(const k of[-1,5]){p(u+k,j,N-1,GOLDL);p(u+k,j,B+1,GOLDL)}for(const w of[-67,-76])p(u+2,1,w,BXWD+10,2);p(u+2,8,-66,LANTERN);p(u+2,8,-76,LANTERN)}
  p.chest(67,1,-66,0,1)},
 tower(p){// 倫敦塔的白塔：36×32 公尺、牆高 27 公尺，四個角塔；外面是一段內城牆
  const K=(u,y,w)=>hash(u,y,w)<.3?SANDSTONE:hash(w,u,y)<.15?BXCO+2:BXCO+1;for(let y=0;y<=27;y++)for(let u=-18;u<=18;u++)for(let w=-16;w<=16;w++){const a=Math.abs(u),b=Math.abs(w),e=a>15||b>13;if(!e){if(y===0||y===6||y===13||y===20)p(u,y,w,y?BXWD+1:SBRICK);else if(y===27)p(u,y,w,BXCO+2);else if(u===2&&y<20&&Math.abs(w)>2)p(u,y,w,K(u,y,w));else if(y===1)p(u,y,w,AIR);continue}
    if(!(a===18||a===16||b===16||b===14))continue;const out=a===18||b===16,t=b===16||b===14?u:w,q=rukM(t+2,6),wn=(q===1||q===2||q===3)&&(y>7&&y<11||y>14&&y<18||y>21&&y<24),h=q===2&&(y===11||y===18||y===24);p(u,y,w,out&&(rukM(t+2,6)===5)?SANDSTONE:wn&&(q===2||!out)||h?(out?BXCO+3:AIR):wn?BXCO:K(u,y,w))}
  for(let t=-18;t<=18;t++)if(t&1)for(const s of[-1,1]){p(t,28,s*16,BXCO+1);if(Math.abs(t)<17)p(s*18,28,t,BXCO+1)}
  for(const s of[-1,1])for(const t of[-1,1]){const R=s>0&&t<0?3.6:3;for(let y=0;y<=33;y++)p.disc(s*17,y,t*15,R,(a,c)=>y>28&&(a===0||c===0)&&y<32?BXCO+3:K(a+s,y,c+t),R-1);for(let i=0;i<=4;i++)p.disc(s*17,34+i,t*15,R*(1-i/5.5)+.2,CU3);p.box(s*17,39,t*15,s*17,41,t*15,GOLDL)}
  // 南面高處的入口：木樓梯，和真的一樣在二樓
  p.box(-10,6,16,-8,9,16,AIR);p.box(-10,6,14,-8,9,15,AIR);p.box(-10,6,14,-8,6,16,BXWD+9);p.box(-11,0,17,-8,6,19,BXWD+9);for(let i=0;i<6;i++)for(let w=17;w<=19;w++){p.box(-7+i,0,w,-7+i,5-i,w,BXWD+9);p(-7+i,6-i,w,BXWD+10,1)}for(let u=-11;u<=-8;u++)p(u,7,20,BXWD+12);
  p.box(1,7,-1,3,10,1,AIR);p.box(1,14,-1,3,17,1,AIR);for(let y=1;y<=20;y++)p(-15,y,-13,LADDER,0);for(let y=1;y<27;y++)p(15,y,13,GLIFT);p(15,27,13,GLIFT);p(15,28,13,AIR);
  // 兵器廳、王冠展示台、聖約翰禮拜堂
  for(let u=-12;u<=-2;u+=3)for(const w of[-8,8]){p(u,7,w,BXCO+3);p(u,8,w,IRONBLK);p(u,9,w,IRONBLK);p(u,10,w,GOLDL)}p.box(-14,7,-4,-14,9,4,RWOOL);for(let w=-3;w<=3;w+=2)p(-13,8,w,BXPN+1);for(let w=-10;w<=10;w+=5)for(const u of[-13,-8,-3,5,9,13])for(const y of[5,12,19,26])p(u,y,w,LANTERN);
  p.box(8,14,-6,10,14,-4,RWOOL+4);p.box(8,15,-6,10,16,-4,GLASS);p(9,15,-5,GOLDL);p(9,16,-5,GOLDL);for(let w=-9;w<=9;w+=3)for(const u of[6,12]){if(Math.abs(w-(-5))<3)continue;p.box(u,14,w,u,18,w,BXCO)}p.chest(-12,7,10,4,1);p.chest(13,14,-10,5,2);
  // 內城牆和圓塔，南邊留門
  for(let t=-52;t<=52;t++)for(const s of[-1,1]){for(const[u,w]of[[t,s*48],[s*52,t*48/52|0]]){if(s>0&&w===48&&Math.abs(u)<4)continue;for(let y=0;y<=9;y++)p(u,y,w,K(u,y,w));if(t&1)p(u,10,w,BXCO+1)}}for(const[u,w]of[[-52,-48],[52,-48],[-52,48],[52,48],[0,-48],[-6,48],[6,48]]){const r=Math.abs(u)<10?3:5;for(let y=0;y<=13;y++)p.disc(u,y,w,r,(a,c)=>y>6&&y<10&&(a===0||c===0)?BXCO+3:K(a+u,y,c+w),r-1);p.disc(u,13,w,r,BXCO+2);for(let q=0;q<16;q+=2)p(u+Math.round(Math.cos(q*.3927)*r),14,w+Math.round(Math.sin(q*.3927)*r),BXCO+1)}
  for(let w=20;w<=52;w++)p.box(-2,0,w,2,0,w,BXCO+1);p.box(-10,0,20,2,0,22,BXCO+1);
  p.box(30,1,-20,31,1,-18,BXWD+9);p.box(29,1,-19,29,2,-19,BXWD+4)}};
/* 雙層巴士 8.4×2.5×4.4 公尺；ax=1 時車身沿 w */
function rukBus(p,U,Y,W,dir,ax){const R=BXCO+4,q=(a,y,c,k)=>ax?p(U+c,Y+y,W+a,k):p(U+a,Y+y,W+c,k);for(let a=-4;a<=4;a++)for(let c=-1;c<=1;c++){const e=Math.abs(a)===4||Math.abs(c)===1;q(a,0,c,Math.abs(c)===1&&(a===-3||a===3)?BXCO+3:R);q(a,2,c,Math.abs(a)===4&&c===0?BXCO+6:R);q(a,4,c,R);if(e){q(a,1,c,Math.abs(c)===1&&a%3===0&&a?R:SGLASS+4);q(a,3,c,SGLASS+4)}else{q(a,1,c,AIR);q(a,3,c,AIR)}}for(const c of[-1,1])for(const a of[-2,2])q(a,2,c,BXCO)}
/* 黑色計程車 4.6×2×1.8 */
function rukCab(p,U,Y,W,ax){for(let a=-2;a<=2;a++)for(let c=0;c<=1;c++){const f=(y,k)=>ax?p(U+c,Y+y,W+a,k):p(U+a,Y+y,W+c,k);f(0,BXCO+3);if(Math.abs(a)<2)f(1,a===0?BXCO+3:SGLASS+4)}ax?p(U,Y+2,W,BXSL+9):p(U,Y+2,W,BXSL+9)}
/* 聖保羅大教堂：圓頂中心在 (0,0)，西面正門在 u=-88 */
function rukPaul(p){const M=BXCO+1,L=BXCO,F=2,Z=BXCO+2,inP=(u,w)=>{const a=Math.abs(u),b=Math.abs(w);return u>=-70&&u<=60&&b<=18||a<=18&&b<=37||u>=-88&&u<=-70&&b<=27||u>60&&Math.hypot(u-60,w)<=10.4};
  const fac=(t,y,o)=>{const q=rukM(t,8);if(y<F+1)return Z;if(y===15||y===16||y===30||y===31)return L;if(y===14||y===29)return M;if(q===0||q===2)return L;if(y<15){if(q>=4&&q<=6&&y>=6&&y<=(q===5?12:11))return o?null:GLASS;return M}if(q>=4&&q<=6&&y>=20&&y<=(q===5?27:26))return q===5&&y<25?Z:Z;return M};
  for(let u=-88;u<=71;u++)for(let w=-38;w<=38;w++){if(!inP(u,w))continue;const n=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>!inP(u+a,w+b)),r=Math.hypot(u,w);p.box(u,0,w,u,1,w,Z);
    p(u,F,w,r<13?(r<2?GOLDL:r>11.4?BXCO+3:Math.abs(Math.sin(Math.atan2(w,u)*8))>r/13?BXCO+3:BXCO):((u>>1)+(w>>1))&1?BXCO:BXCO+3);
    if(n.length){const c=n.length>1,t=n[0][0]?w:u;for(let y=0;y<=32;y++){const k=c?(y%16===15||y===30?L:M):fac(t,y);p(u,y,w,k);if(y===15||y===16||y===30||y===31||(y>F&&y<30&&(c||rukM(t,8)===0||rukM(t,8)===2)))for(const[a,b]of n)if(u>-88)p(u+a,y,w+b,L)}p(u,33,w,c||rukM(t,8)<3?L:(t&1)?L:BXCO+1);continue}
    const a=Math.abs(u),b=Math.abs(w);if(r<22.6&&a<=18&&b<=18)continue;const lng=u>60?1:b<=18&&a>18,v=lng?b:a;if(u<-69){p(u,16,w,b<=7?AIR:M);if(b>7&&b<10||u===-70&&b>6)p.box(u,F+1,w,u,29,w,M);p(u,30,w,Z);if(b<=6)p(u,20+Math.round(Math.sqrt(36-b*b)),w,L);continue}
    if(v<=8){const x=lng?u:w,q=rukM(x,11);if(v>=7){// 柱墩和拱、上方的高窗
        for(let y=F+1;y<=28;y++){const ar=y<=9+Math.sqrt(Math.max(0,17-(q-6.5)**2))*1.2&&q>2;if(!ar)p(u,y,w,v===8&&y>19&&y<26&&q>4&&q<9?GLASS:y===16||y===17?(y===17?(q===6||q===1?GLOW:GOLDL):L):q<3&&v===7&&q!==1?L:M)}}
      else{const y=20+Math.round(Math.sqrt(Math.max(0,38-v*v)));rukRf(p,u,y,w,q===0||q===2?BXSL+2:BXSL+9)}if(v>=7)p(u,29,w,Z);else p(u,29,w,BXSL)}
    else{const x=lng?u:w,q=rukM(x,11);p(u,14,w,q===1?L:q===6&&v===13?GLOW:BXSL+9);if(q===1&&(v===9||v===16))p(u,7,w,LANTERN);p(u,15,w,BXSL)}}
  // 十字交會處：八根大墩、耳語廊、鼓座
  for(let a=-23;a<=23;a++)for(let c=-23;c<=23;c++){const r=Math.hypot(a,c),A=Math.abs(a),C=Math.abs(c),an=Math.atan2(c,a),v=Math.min(A,C);if(r>23)continue;
    if(r>=14&&A<=18&&C<=18){const dg=Math.abs(A-C)<=4;for(let y=F+1;y<=29;y++){if(r>18.4&&!(v===7||v===8)&&!(y>=28))continue;const o=v<=6?y<=20+Math.sqrt(36-v*v):dg&&y<=9+Math.sqrt(Math.max(0,20-(A-C)**2));if(!o&&(r<=18.4||y>=16&&(v===7||v===8)))p(a,y,c,y===27?((a+c)%5===0?GLOW:GOLDL):y===16||y===17?L:!o&&dg&&r<15.2&&y>17&&y<26?(hash(a>>1,y,c>>1)<.5?GOLDL:BXCO+9):M)}if(r>18.4&&v>8)p(a,15,c,Z);if(v>8&&r>16)p(a,14,c,BXCO)}
    if(r>=13.2&&r<=18){p(a,30,c,((an*8|0)&1)?BXCO:BXCO+3);if(r<14.2)p(a,31,c,BXPN+1)}
    if(r>21&&r<=22.4)for(let y=28;y<=39;y++)p(a,y,c,y===39?L:M);else if(r>17&&r<22.4)p(a,28,c,Z);
    if(r>=16&&r<17.6){const q=rukM(Math.round(an/Math.PI*12*8),8);for(let y=31;y<=62;y++){const wn=y>34&&y<44&&q>2&&q<6,wt=y>55&&y<60&&q>2&&q<6;if(r<16.6&&!(y<55))continue;p(a,y,c,wn?GLASS:wt?GLASS:y===45||y===33?(q%4===0?GLOW:GOLDL):y>=61?L:M)}}
    if(r>=17&&r<22.6){p(a,39,c,L);if(r>=16.6)p.box(a,51,c,a,52,c,L);p(a,53,c,M);if(r>21.6)p(a,54,c,(a+c)&1?L:BXWA+3)}
    if(r>16.6&&r<18.6)p(a,62,c,L)}
  for(let i=0;i<32;i++){const q=(i+.5)/32*Math.PI*2,x=Math.cos(q),z=Math.sin(q);if(i%4===1){for(let r=18;r<=21;r++)p.box(Math.round(x*r),40,Math.round(z*r),Math.round(x*r),50,Math.round(z*r),L)}p.box(Math.round(x*21),40,Math.round(z*21),Math.round(x*21),50,Math.round(z*21),L)}
  // 內圓頂（有開口）、外圓頂 34 公尺寬
  rukShell(p,0,46,0,16,21,(a,c,y)=>{const n=rukM(Math.round(Math.atan2(c,a)/Math.PI*32),8);return n===0?(y%5===0?GLOW:GOLDL):y%7===0?(n===4?GLOW:GOLDL):n===4?BXCO+12:y>9?SANDSTONE:BXCO+1},3);
  rukShell(p,0,63,0,17.4,23,(a,c)=>Math.abs(Math.sin(Math.atan2(c,a)*8))*Math.hypot(a,c)/8<.5?Z:M,3);
  // 金廊、燈亭、金球和十字架
  p.disc(0,85,0,5,L);p.disc(0,86,0,5,BXPN+1,4.2);for(let y=86;y<=98;y++)p.disc(0,y,0,3,(a,c)=>y===92||y===98?L:(a===0||c===0)&&y!==97?(y<89?AIR:GLASS):L,2);p.disc(0,99,0,3.6,L);for(let y=100;y<=104;y++)p.disc(0,y,0,3-(y-100)*.55,Z);gtBall(p,0,106,0,1.4,GOLDL);p.box(0,108,0,0,111,0,GOLDL);p.box(0,110,-1,0,110,1,GOLDL);
  // 西面：雙層柱廊、山牆、兩座鐘塔
  for(let w=-26;w<=26;w++)for(let y=F;y<=31;y++)if(Math.abs(w)<15)p(-88,y,w,y===16||y===17||y>29?L:Math.abs(w)<=2&&y<11||(Math.abs(w)===8||Math.abs(w)===7)&&y<8&&0?AIR:M);
  for(let u=-94;u<=-89;u++)for(let w=-15;w<=15;w++){p.box(u,0,w,u,F,w,M);p(u,16,w,L);p(u,17,w,L);if(Math.abs(w)<=11){p(u,30,w,L);p(u,31,w,L);const h=32+Math.round((11-Math.abs(w))*.6);p(u,h,w,Z);if(u===-94||u===-93)for(let y=32;y<h;y++)p(u,y,w,u===-94?((w===0||Math.abs(w)===3)&&y<h-1?L:M):M)}}
  for(const b of[2,4,7,9,12,14])for(const s of[-1,1]){p.box(-94,F+1,s*b,-94,15,s*b,L);if(b<10)p.box(-94,18,s*b,-94,29,s*b,L)}for(let w=-15;w<=15;w++)if(Math.abs(w)>9)p(-94,18,w,BXWA+3);
  for(let i=1;i<=6;i++)p.box(-94-i,0,-18,-94-i,i<3?2:i<5?1:0,18,BXCO+1);p.box(0,32+8,0,0,32+8,0,AIR);p.box(-94,39,0,-94,41,0,BXCO+1);
  p.box(-88,F+1,-2,-88,10,2,AIR);p.box(-70,F+1,-6,-69,22,6,AIR);for(const s of[-1,1]){p.box(-88,F+1,s*8-1,-88,7,s*8+1,AIR);p.box(-89,F+1,s*8-1,-89,7,s*8+1,AIR)}
  for(const s of[-1,1]){const U=-80,W=s*20;for(let y=33;y<=46;y++)for(let t=-6;t<=6;t++)for(const e of[-6,6]){const a=Math.abs(t),k=y>44||y===33?L:a>4?L:a<3&&y>35&&y<43?(s>0&&y>36&&Math.hypot(t,y-39.5)<2.8&&y<43?(Math.hypot(t,y-39.5)<2?BXCO:BXCO+3):AIR):M;p(U+t,y,W+e,k);p(U+e,y,W+t,k)}p.box(U-6,33,W-6,U+6,33,W+6,Z);p.box(U-7,46,W-7,U+7,46,W+7,L);
    for(let y=47;y<=56;y++)for(let a=-6;a<=6;a++)for(let c=-6;c<=6;c++){const r=Math.hypot(a,c),q=rukM(Math.round(Math.atan2(c,a)/Math.PI*8),2);if(r<=5.4&&r>4.4&&q===0||y===56&&r<6.2)p(U+a,y,W+c,L);else if(r<=3.4&&r>2.4)p(U+a,y,W+c,M)}for(let y=57;y<=65;y++)p.disc(U,y,W,y<60?4.2:4.2*Math.pow(1-(y-59)/7.5,.7),y===57||y===60?L:Z);p.box(U,66,W,U,67,W,GOLDL)}
  // 南北翼廊的半圓門廊和階梯
  for(const s of[-1,1]){for(let a=-8;a<=8;a++)for(let c=0;c<=10;c++){const r=Math.hypot(a,c);if(r<=7.2)p.box(a,0,s*(37+c),a,F,s*(37+c),M);else if(r<=8.6&&c)p.box(a,0,s*(37+c),a,1,s*(37+c),BXCO+1);if(r<=6.6)p(a,14,s*(37+c),L);if(r<=5)p(a,15,s*(37+c),L)}for(let i=0;i<=5;i++){const q=i/5*Math.PI;p.box(Math.round(Math.cos(q)*6),F+1,s*(38+Math.round(Math.sin(q)*5)),Math.round(Math.cos(q)*6),13,s*(38+Math.round(Math.sin(q)*5)),L)}p.box(-1,F+1,s*37,1,7,s*37,AIR);p.box(-1,F+1,s*38,1,7,s*38,AIR);for(let i=0;i<8;i++)p.box(-10+i,32+i*.6,s*37,10-i,32+i*.6+1,s*37,i>5?L:M)}
  // 唱詩班席、管風琴、祭壇和華蓋
  for(const s of[-1,1]){for(let u=20;u<=42;u++){p(u,F+1,s*5,BXWD+10,s>0?2:3);p.box(u,F+1,s*6,u,F+3,s*6,BXWD+9);if(u%3===0)p(u,F+4,s*6,CANDLE+2)}for(let u=20;u<=24;u++){for(let y=F+4;y<=F+13;y++)p(u,y,s*6,y>F+12-Math.abs(u-22)?BXWD+9:u&1?GOLDL:IRONBLK)}}
  p.box(50,F,-6,59,F+1,6,BXCO);p.box(49,F+1,-6,49,F+1,6,BXST+3,0);p.box(55,F+2,-2,56,F+2,2,GOLDL);p(55,F+3,0,CANDLE+2);for(const w of[-4,4])for(const u of[53,58]){p.box(u,F+2,w,u,F+10,w,BXWD+8);p(u,F+6,w,GOLDL)}p.box(52,F+11,-5,59,F+12,5,BXWD+9);for(let w=-5;w<=5;w++){p(52,F+12,w,GOLDL);p(59,F+12,w,GOLDL)}for(let i=0;i<4;i++)p.box(53+i,F+13+i,-3+i,58-i,F+13+i,3-i,i===3?GOLDL:BXWD+9);
  for(let w=-6;w<=6;w+=3)for(let y=7;y<=12;y++)p(70-(Math.abs(w)>4?2:Math.abs(w)>2?1:0),y,w,SGLASS+(w+6)/3%5);
  // 中殿的椅子和吊燈
  for(let u=-60;u<=-22;u+=3)for(const s of[-1,1])for(let w=2;w<=5;w++)p(u,F+1,s*w,BXWD+10,1);for(let u=-58;u<=-24;u+=11){p.box(u,15,0,u,25,0,CHAIN);p.disc(u,14,0,1,GLOW)}for(const u of[26,37,48]){p.box(u,16,0,u,25,0,CHAIN);p(u,15,0,GLOW)}for(let q=0;q<8;q++){const a=q/8*6.283+.39;p(Math.round(Math.cos(a)*13.6),F+9,Math.round(Math.sin(a)*13.6),LANTERN);p(Math.round(Math.cos(a)*15),32,Math.round(Math.sin(a)*15),LANTERN)}
  for(const s of[-1,1])for(let x=-66;x<=56;x+=11){if(Math.abs(x)<20)continue;const u=x-rukM(x,11)+1;if(Math.abs(u)>18)p(u,7,s*6,LANTERN)}for(const s of[-1,1])for(const e of[-1,1])for(const w of[23,34])p(e*6,7,s*w,LANTERN);
  for(let q=0;q<8;q++){const a=q/8*6.283,x=Math.round(Math.cos(a)*10),z=Math.round(Math.sin(a)*10);if(q%2){p.box(x,F+1,z,x,F+3,z,BXPN+1);p(x,F+4,z,GLOW)}}
  // 光柱接力：地面 → 耳語廊 → 石廊；石廊 → 圓頂夾層 → 金廊
  p.box(-17,16,-10,-15,31,-8,M);p.box(-16,F+1,-9,-16,54,-9,GLIFT);p.box(-15,30,-9,-13,30,-9,BXCO);p.box(-15,31,-9,-13,32,-9,AIR);p.box(-16,F+1,-10,-16,F+3,-10,AIR);p(-16,F,-9,GOLDL);p.box(-19,54,0,-17,55,0,AIR);p(-16,54,0,L);p.box(-16,55,0,-16,65,0,GLIFT);p.box(-17,54,0,-17,54,0,L);p.box(-17,55,0,-17,56,0,AIR);p.box(-19,54,0,-18,54,0,BXCO+1);p.box(-19,55,0,-18,56,0,AIR);
  for(let a=-16;a<=16;a++)for(let c=-16;c<=16;c++){const r=Math.hypot(a,c);if(r>=10&&r<16&&!(a===-16&&c===0))p(a,64,c,BXWD+1);if(r<12.6)p(a,76,c,BXWD+1);if(r>9&&r<10.2)p(a,65,c,BXPN+1)}p.box(-10,65,3,-10,76,3,GLIFT);p.box(2,77,0,2,85,0,GLIFT);p(2,86,0,GLIFT);p(3,86,0,AIR);p(3,87,0,AIR);p(0,79,0,LANTERN);p(-13,67,-4,LANTERN);p.chest(-8,77,-3,5,2);p.chest(14,31,2,0,1);p.chest(57,F+2,3,4,1);p(1,86,0,L)}
/* 會動的東西：鐘面指針（照遊戲時間走）、雙層巴士和計程車（靠左行駛）、泰晤士河遊船 */
const rukH3=globalThis['THREE'];
let rukG=null,rukV=[],rukC=null,rukCt=-1,rukQ=null;const rukMt=new Map(),rukMat=c=>{let m=rukMt.get(c);if(!m)rukMt.set(c,m=new rukH3.MeshLambertMaterial({color:c}));return m};
function rukCar(t){const g=new rukH3.Group(),B=(w,h,d,c,x,y,z)=>boxM(w,h,d,rukMat(c),x,y,z,g);// 車頭朝 +x
  if(t==='bus'){B(8.4,3.9,2.5,0xc81e1e,0,2.45,0);for(const y of[1.75,3.55]){B(7.4,.8,2.56,0x1c2430,-.1,y,0);B(8.46,.8,2.1,0x1c2430,0,y,0)}for(let x=-3;x<=3;x+=1.5)B(.14,3,2.58,0xc81e1e,x,2.6,0);B(4,.42,2.6,0xf0ece0,0,2.66,0);B(8.5,.36,1.5,0x101010,0,2.66,0);B(8.52,.2,1.1,0xf0c030,0,2.66,0);B(8.2,.12,2.3,0xe8e4dc,0,4.42,0);for(const z of[-.8,.8]){B(.1,.24,.34,0xfff6c0,4.2,.95,z);B(.1,.24,.2,0x701010,-4.2,.95,z)}for(const x of[-2.7,2.6])for(const z of[-1.1,1.1])B(1,1,.32,0x111111,x,.5,z)}
  else if(t==='cab'){B(4.5,.72,1.8,0x0c0c10,0,.7,0);B(2.7,.75,1.66,0x0c0c10,-.35,1.4,0);B(2.4,.5,1.7,0x3a4654,-.35,1.42,0);B(2.74,.5,1.4,0x3a4654,-.35,1.42,0);B(.3,.16,.7,0xffb020,.4,1.86,0);for(const z of[-.6,.6])B(.1,.2,.26,0xfff6c0,2.24,.82,z);for(const x of[-1.4,1.4])for(const z of[-.8,.8])B(.68,.68,.24,0x111111,x,.34,z)}
  else{B(26,1.5,6,0xf4f2ec,0,.5,0);B(3,1.2,4,0xf4f2ec,14,.6,0);B(1.6,1,2,0xf4f2ec,16,.7,0);B(26.1,.3,6.1,0x1a3a7a,0,.9,0);B(19,2.2,5,0x2c4458,-1.5,2.3,0);for(let x=-10;x<=8;x+=2)B(.24,2.24,5.1,0xf4f2ec,x,2.3,0);B(20,.24,5.6,0xf4f2ec,-1.5,3.5,0);B(4,1.8,3,0xf4f2ec,4,4.4,0);B(4.1,.7,3.1,0x2c4458,4,4.7,0);for(let x=-10;x<1;x+=2.2)for(const z of[-1.4,1.4])B(.7,.7,1.8,0xc83030,x,4,z)}
  return g}
const rukDk=u=>{const b=u+200;return Math.abs(b)<=125?Math.round(2.4*(1-(b/128)**2)):0};
function rukOff(){if(rukG){scene.remove(rukG);rukG.traverse(o=>{if(o.geometry)o.geometry.dispose()});if(rukC)rukC.t.dispose()}rukG=null;rukC=null;rukV=[];rukCt=-1;rukQ=null}
function rukOn(){rukG=new rukH3.Group();scene.add(rukG);const X=THX+.5,Z=rukT.Z+.5;
  const c=document.createElement('canvas');c.width=c.height=256;const t=new rukH3.CanvasTexture(c);rukC={x:c.getContext('2d'),t};const m=new rukH3.MeshBasicMaterial({map:t,transparent:true});for(let i=0;i<4;i++){const q=new rukH3.Mesh(new rukH3.PlaneGeometry(7.6,7.6),m),a=i*Math.PI/2;q.position.set(X-374+Math.sin(a)*6.56,RUKG+55.5,Z+261+Math.cos(a)*6.56);q.rotation.y=a;rukG.add(q)}
  {const sm=new rukH3.MeshBasicMaterial({color:0xd4dae2}),sg=new rukH3.BoxGeometry(.12,1,.12),up=new rukH3.Vector3(0,1,0);for(let i=0;i<64;i++){const a=(i+.25)/64*Math.PI*2,A=new rukH3.Vector3(i&1?-2.4:2.4,Math.sin(a)*2,Math.cos(a)*2),b=new rukH3.Vector3(0,Math.sin(a)*56.5,Math.cos(a)*56.5),q=new rukH3.Mesh(sg,sm),d=b.clone().sub(A);q.scale.y=d.length();q.position.copy(A).add(b).multiplyScalar(.5).add(new rukH3.Vector3(X-97,RUKG+71.5,Z+90));q.quaternion.setFromUnitVectors(up,d.normalize());rukG.add(q)}}
  // 路線：西敏橋那條東西向的路，開到底就從另一線回來
  for(let i=0;i<9;i++){const k=i%3?'cab':'bus',g=rukCar(k);rukG.add(g);rukV.push({g,k,d:i&1?1:-1,s:-420+i*113,v:k==='bus'?6.5:8.5,p:0})}
  for(let i=0;i<3;i++){const g=rukCar('boat');rukG.add(g);rukV.push({g,k:'boat',d:i&1?-1:1,s:i*330,v:3.2})}}
/* 遊船的航線：河道中心線往左右偏 26 公尺；s 從南邊的上游算起 */
function rukRiv(s,o){const A=560,Q=314;if(s<A)return[-200-o,A-s,Math.PI/2];s-=A;if(s<Q){const a=s/200;return[-Math.cos(a)*(200+o),-Math.sin(a)*(200+o),Math.PI/2-a]}return[s-Q,-200-o,0]}
function rukTick(dt,u,w){if(!rukG)rukOn();const X=THX+.5,Z=rukT.Z+.5,mi=Math.floor(time*1440);
  if(mi!==rukCt){rukCt=mi;const g=rukC.x,h=(mi/60+6)%12,L=(a,r0,r1,n,c)=>{g.strokeStyle=c;g.lineWidth=n;g.beginPath();g.moveTo(128+Math.sin(a)*r0,128-Math.cos(a)*r0);g.lineTo(128+Math.sin(a)*r1,128-Math.cos(a)*r1);g.stroke()},D=(r,c)=>{g.fillStyle=c;g.beginPath();g.arc(128,128,r,0,7);g.fill()};g.clearRect(0,0,256,256);D(127,'#d8b040');D(120,'#1c3a78');D(114,'#faf6e4');for(let i=0;i<60;i++)L(i*Math.PI/30,i%5?106:84,112,i%5?2:7,'#1c3a78');D(66,'#1c3a78');D(63,'#faf6e4');for(let i=0;i<12;i++)L(i*Math.PI/6,18,62,2,'#b8c0d0');L(h*Math.PI/6,-14,64,13,'#142850');L((mi%60)*Math.PI/30,-22,104,8,'#142850');D(9,'#142850');rukC.t.needsUpdate=true}
  // 整點敲鐘：西敏寺鐘聲加上報時
  const hr=Math.floor(mi/60);if(hr!==rukQ){if(rukQ!=null&&ac&&hr%3===0){const d=Math.hypot(u+374,w-261);if(d<320){const v=.13*Math.max(.1,1-d/340);[330,262,294,196,196,294,330,262].forEach((f,i)=>tone(f,f*.997,1.7,'sine',v,i*.65+(i>3?.6:0)));for(let i=0;i<((hr+6)%12||12);i++)tone(165,164,2.6,'sine',v*1.4,6.6+i*1.6)}}rukQ=hr}
  for(const c of rukV){if(c.k==='boat'){c.s+=c.v*c.d*dt;if(c.s>1540)c.d=-1;if(c.s<0)c.d=1;const[a,b,r]=rukRiv(c.s,c.d*26);c.g.position.set(X+a,RUKG-3.2+Math.sin(performance.now()/900+c.v)*.08,Z+b);c.g.rotation.y=c.d>0?r:r+Math.PI;continue}
    const z=230-c.d*2.4,x=c.s,ah=(u-x)*c.d,pl=ah>0&&ah<11&&Math.abs(w-z)<2.4&&P.p.y<RUKG+7;let bl=pl;for(const o of rukV)if(o!==c&&o.d===c.d&&o.k!=='boat'){const q=(o.s-x)*c.d;if(q>0&&q<11)bl=true}c.p+=((bl?0:c.v)-c.p)*Math.min(1,dt*(bl?5:1));c.s+=c.p*c.d*dt;if(c.s*c.d>620||c.s<-430){c.d*=-1;c.s=Math.max(-430,Math.min(620,c.s))}
    const y=RUKG+1+rukDk(x),q=c.y==null?y:c.y+(y-c.y)*Math.min(1,dt*4);c.y=q;c.g.position.set(X+x,q,Z+z);c.g.rotation.y=c.d>0?0:Math.PI}}
/* 皇家衛兵和柯基 */
const RUKSAY=['（衛兵站得直直的，一動也不動。）','（衛兵的眼睛好像眨了一下。）','（熊皮帽有 45 公分高，戴起來一定很熱。）','（衛兵跺了一下腳，又恢復原來的姿勢。）','（衛兵小聲說：「大笨鐘其實是鐘的名字，塔叫伊莉莎白塔。」）','（衛兵小聲說：「聖保羅的耳語廊，貼著牆說話，對面聽得到。」）'];
Object.assign(MOBDEF,{
 ukgrd:{name:'皇家衛兵',hp:30,w:.6,h:2.3,speed:.6,body:0xc81a22,drops:[],sound:[220,200],use(mb){swing();toast(RUKSAY[Math.random()*RUKSAY.length|0]);if(mb.got!==(ST.days||0)){mb.got=ST.days||0;mb.v.y=2.5}return true},mk:({P2,m,mat,mats,pivot,legs,root})=>{const k=mat(0x14141a),f=mat(0xe8b890),w=mat(0xf4f0e8),g=mat(0xe8c040);mats.push(k,f,w,g);for(const s of[-1,1]){const p=pivot(s*.14,.8,0);boxM(.24,.8,.26,k,0,-.4,0,p);boxM(.04,.7,.28,m,s*.12,-.38,0,p);legs.push(p);boxM(.18,.66,.22,m,s*.38,1.14,.04,root);boxM(.19,.1,.23,w,s*.38,.8,.04,root)}boxM(.56,.74,.32,m,0,1.16,0,root);boxM(.58,.09,.34,w,0,.9,0,root);for(let i=0;i<4;i++)boxM(.06,.06,.03,g,0,1.02+i*.13,.17,root);const h=pivot(0,1.54,0);P2.head=h;boxM(.38,.36,.38,f,0,.16,0,h);boxM(.5,.52,.5,k,0,.56,0,h);boxM(.42,.03,.03,g,0,.04,.2,h);for(const s of[-1,1])boxM(.06,.06,.03,k,s*.09,.2,.2,h)}},
 ukcor:{name:'柯基犬',hp:10,w:.5,h:.6,speed:3,body:0xd8904a,drops:[],sound:[900,700],use(mb){swing();mobSound(mb,1);mb.v.y=4;glowBurst(mb.p.x,mb.p.y+.8,mb.p.z,0xff90b0,6,.7);toast('柯基扭著屁股轉了一圈');return true},mk:({P2,m,mat,mats,pivot,legs,root})=>{const w=mat(0xfaf4ea),k=mat(0x181210);mats.push(w,k);boxM(.34,.3,.8,m,0,.36,0,root);boxM(.35,.14,.5,w,0,.26,.1,root);boxM(.3,.26,.12,w,0,.38,-.38,root);for(const[x,z]of[[-.11,.28],[.11,.28],[-.11,-.28],[.11,-.28]]){const p=pivot(x,.22,z);boxM(.1,.22,.11,w,0,-.11,0,p);legs.push(p)}const h=pivot(0,.52,.42);P2.head=h;boxM(.32,.28,.28,m,0,.1,.04,h);boxM(.16,.14,.2,w,0,.03,.24,h);boxM(.08,.06,.04,k,0,.09,.35,h);for(const s of[-1,1]){boxM(.1,.2,.05,m,s*.11,.32,0,h);boxM(.05,.05,.03,k,s*.09,.14,.19,h)}}}});
Object.assign(BCW,{ukgrd:'真實比例倫敦的地標旁邊',ukcor:'真實比例倫敦的公園和街上'});TAPFRIEND.add('ukgrd').add('ukcor');ACHV.push(['ukall','倫敦通','走遍真實比例倫敦的每一個地標']);
function rukSpawn(){const n={};for(const m of mobs)n[m.type]=(n[m.type]||0)+1;const A=Math.random()*6.283,r=16+Math.random()*24,x=Math.floor(P.p.x+Math.cos(A)*r),z=Math.floor(P.p.z+Math.sin(A)*r),u=x-THX,w=z-rukT.Z;if(!loadedAt(x,z)||Math.abs(rukS(u,w))<113)return;const c=chunks.get(K(x>>4,z>>4)),y=c.hmap[(x&15)+(z&15)*CS];if(y!==RUKG+1||getBlock(x,y,z)!==AIR||getBlock(x,y+1,z)!==AIR)return;const b=getBlock(x,y-1,z);if(b===ROAD||b===ROADL||b===ROADL+1)return;
  const q=Math.random();if(q<.3&&(n.ukcor||0)<3)spawnMob('ukcor',x+.5,y+.05,z+.5);else if(q<.5&&(n.ukgrd||0)<3&&rukT.marks.some(m=>Math.hypot(u-m.u,w-m.w)<(m.br||m.r)+10))spawnMob('ukgrd',x+.5,y+.05,z+.5);else if((n.villager||0)<8&&daylight>.2){const m=spawnMob('villager',x+.5,y+.05,z+.5);if(m){m.prof=PROFS[Math.random()*PROFS.length|0];m.R.mats[0].color.setHex([0x303848,0x6a5a4a,0x8a2a30,0x3a5a7a,0xb0a890,0x202020][Math.random()*6|0]);m.home=[x+.5,y,z+.5]}}}
const rukT=thmAdd({k:'london1',real:1,H:160,n:'真實比例・倫敦',sn:'倫敦牡蠣卡',d:'泰晤士河兩岸，1 格就是 1 公尺',in:'大笨鐘就在河的對岸，過橋走過去看看',R:820,G:RUKG,sp:[-81,205,1.85,.08],fr:[-74,212],fb:BXCO+4,pad:5,col:rukCol,trees:rukTrees,tick:rukTick,spawn:rukSpawn,clear:rukOff,
 onStamp(n,N){if(n>=N)achieve('ukall')},
 marks:[{k:'bigben',n:'大笨鐘',h:'高 96 公尺，塔裡有樓梯和光柱通到鐘室',u:-374,w:261,r:12,br:14,s:16,lod:2,a:[-14,-8]},
  {k:'parl',n:'國會大廈',h:'河岸立面長 266 公尺，西邊的大門可以走進中央大廳',u:-366,w:403,r:62,br:150,lod:2,a:[-52,0]},
  {k:'abbey',n:'西敏寺',h:'歷代國王加冕的地方，西面雙塔高 69 公尺',u:-534,w:421,r:72,br:88,lod:2,a:[-84,0]},
  {k:'traf',n:'特拉法加廣場',h:'52 公尺高的納爾遜紀念柱，北邊是國家藝廊',u:-416,w:42,r:40,br:110,lod:2,a:[0,22]},
  {k:'westb',n:'西敏橋',h:'七個綠色鐵拱，正對著大笨鐘',u:-200,w:230,r:40,br:130,lod:2,a:[-40,-11]},
  {k:'eye',n:'倫敦眼',h:'直徑 120 公尺，從登艙平台的光柱升到最高的座艙',u:-97,w:90,r:50,br:84,lod:2,a:[26,4]},
  {k:'mill',n:'千禧橋',h:'只給人走的鋼索橋，盡頭是聖保羅大教堂',u:40,w:-200,r:30,br:132,lod:2,a:[0,-131]},
  {k:'paul',n:'聖保羅大教堂',h:'高 111 公尺，可以從耳語廊、石廊一路上到金廊',u:40,w:-442,r:60,br:104,lod:2,a:[-103,0]},
  {k:'tower',n:'倫敦塔・白塔',h:'征服者威廉蓋的城堡，角塔下可以上到屋頂',u:254,w:-402,r:56,br:78,lod:2,a:[0,54]},
  {k:'street',n:'倫敦街屋',h:'連棟的磚房、酒吧和書店，都可以進去',u:-1,w:207,r:27,br:36,lod:2,a:[-3,19]},
  {k:'towerb',n:'倫敦塔橋',h:'塔裡的光柱通到離水面 42 公尺的空中走道',u:340,w:-200,r:50,br:180,lod:2,a:[3,-179]}],
 zone:(u,w)=>{const s=rukS(u,w);return Math.abs(s)<110?'泰晤士河':s<0?'倫敦・南岸':w>120?'倫敦・西敏':u>200?'倫敦・塔丘':'倫敦市區'},
 loot:()=>[[EMERALD,3,8,.7],[BREAD,1,3,.5],[GINGOT,2,6,.5],[IINGOT,2,6,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]],
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#a8c0d8',0,0,120,72);R('#e8dcc8',0,34,120,20);R('#5a7a90',0,56,120,16);R('#c8a868',14,30,46,24);for(let x=16;x<60;x+=4)R('#8a7040',x,34,1,18);R('#c8a868',60,16,11,38);R('#e0c060',59,18,13,11);R('#fff',62,20,7,7);R('#222',65,21,1,4);g.fillStyle='#4a5058';g.beginPath();g.moveTo(59,16);g.lineTo(65.5,2);g.lineTo(72,16);g.fill();g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(98,32,18,0,7);g.stroke();g.lineWidth=.5;for(let i=0;i<12;i++){const a=i*Math.PI/6;g.beginPath();g.moveTo(98,32);g.lineTo(98+Math.cos(a)*18,32+Math.sin(a)*18);g.stroke()}R('#d02828',20,48,16,8);R('#fff',22,49,12,2);R('#7a8a70',0,56,120,2)}});
for(const m of rukT.marks)if(RUKB[m.k])m.build=RUKB[m.k];
/* 遠景的街區：地形保持平的，另外畫上一棟棟方盒子（牆色、一排排窗戶、石板屋頂），才不會變成一座座黑色的山 */
{const f=fvLand;fvLand=function(T,...a){rukFv=T===rukT||T===rueT?1:0;try{f(T,...a)}finally{rukFv=0}};
  const t=fvTick;fvTick=function(){const o=fvT;t();if(fvT!==rukT||o===rukT)return;for(let i=-16;i<=14;i+=3)fvJ.push([-1,()=>rukFar(i,i+2)]);for(const m of rukT.marks)fvJ.push([-1,()=>{if(!m.done)thmBuild(rukT,m)}])}}
function rukFar(i0,i1){const p=[],c=[],ix=[],Q=(v,k,h)=>{const o=p.length/3;for(const q of v){p.push(...q);c.push(k[0]*h,k[1]*h,k[2]*h)}ix.push(o,o+1,o+2,o,o+2,o+3)},G=RUKG+1,wn=[38,42,54];
  // 一段房子：a0..a1 沿街、b0 街面、b1 背面；ax=1 時沿 w
  const box=(ax,a0,a1,b0,b1,H,k)=>{const P=(a,y,b)=>ax?[b,y,a]:[a,y,b],n=b1>b0?-.12:.12,f=ax?(b0<b1?.8:.8):(b0<b1?.7:.7),K=fvCol(k,1),r=fvCol(KWARA,0),m=b0+(b1-b0)*.28;Q([P(a0,G,b0),P(a1,G,b0),P(a1,H,b0),P(a0,H,b0)],K,f);Q([P(a0,G,b1),P(a1,G,b1),P(a1,H,b1),P(a0,H,b1)],K,.62);for(const a of[a0,a1])Q([P(a,G,b0),P(a,G,b1),P(a,H+2,b1),P(a,H+3,m),P(a,H,b0)].slice(0,4),K,.7);Q([P(a0,H,b0),P(a1,H,b0),P(a1,H+3,m),P(a0,H+3,m)],r,1);Q([P(a0,H+3,m),P(a1,H+3,m),P(a1,H,b1),P(a0,H,b1)],r,.9);
    for(let y=G+1;y<H-2;y+=3)for(let a=a0+1;a<a1;a+=3)Q([P(a,y,b0+n),P(a+1,y,b0+n),P(a+1,y+2,b0+n),P(a,y+2,b0+n)],wn,1)};
  for(let i=i0;i<=i1;i++)for(let j=-17;j<=17;j++){const u=62*i+37,w=46*j+7;if(Math.hypot(u+24,w+16)>rukT.R+110||rukPk(i,j))continue;const go=(ax,h0,b00,b11,a00,N)=>{for(let n=0;n<N;n+=2){const st=RUKW[hash(n>>1,h0,3)*7|0],fl=3+(hash(n>>1,h0,5)*2.6|0),a=a00+n*6,e=Math.min(a+12,ax?w+33:u+49);if(e>a)box(ax,a,e,b00,b11,G+4+fl*3+1,st[0])}};
    go(0,i*31+j*7,w,w+12,u-1,9);go(0,i*31+j*7+3,w+33,w+21,u-1,9);go(1,i*17+j*13,u,u+12,w-2,6);go(1,i*17+j*13+5,u+49,u+37,w-2,6)}
  if(ix.length)fvMk(p,c,ix)}
/* ===== 第二個世界：巨石陣和愛丁堡城堡 =====
   巨石陣（今天的樣子）：石圈直徑 30／30、立石高 4.1／4（加橫石 4.9／5）、三石塔高 6～7.3／6～7、土溝外徑 110／110、踵石高 4.7／5 離中心 77／77
   愛丁堡城堡：只做東半邊的上城區。城堡岩比北邊的花園高約 70／70、廣場長約 110／112、半月砲台半徑約 22／22、
   大禮堂 29×12.5／31×13、聖瑪格麗特禮拜堂 10×5／11×7（連牆）、鐘塔約 28／28 */
const RUEC=[190,-40],RUEH=new Map(),RUEP=[[82,0,50],[70,-8,50],[60,-30,51],[46,-49,54],[8,-50,60],[-50,-47,62],[-58,-14,67],[-46,-4,70]];
const ruePt=[[-45,-40,42,42,70],[-122,-58,-40,34,60],[66,-26,190,26,50],[188,-24,420,24,0]];
function ruePath(x,z){let D=99,H=0;for(let i=0;i<RUEP.length-1;i++){const[a,b,h]=RUEP[i],[c,d,g]=RUEP[i+1],L=(c-a)**2+(d-b)**2,t=clamp(((x-a)*(c-a)+(z-b)*(d-b))/L,0,1),q=Math.hypot(x-a-(c-a)*t,z-b-(d-b)*t);if(q<D){D=q;H=Math.round(h+(g-h)*t)}}return[D,H]}
const rueRm=x=>Math.round(50-Math.max(0,Math.floor((x-190)/6)*6)*.12);
/* [高度, 種類]：0 草地 1 岩壁 2 城堡鋪面 3 路 4 皇家大道 */
function rueH(u,w){const k=(u+900)*2048+w+900;let c=RUEH.get(k);if(c)return c;const x=u-RUEC[0],z=w-RUEC[1],rs=Math.hypot(u+190,w-60);let h=2.4+2.6*Math.sin(u/47)*Math.cos(w/39)+1.4*Math.sin((u+w)/23);h*=clamp((rs-62)/40,0,1);let t=0;
  if(x>-190&&Math.abs(z)<150){const n=hash(u>>2,3,w>>2)*3+hash(u,4,w)*1.5;let on=0;for(const[a,b,e,d,H0]of ruePt){const q=Math.hypot(Math.max(a-x,0,x-e),Math.max(b-z,0,z-d)),H=H0||rueRm(x);if(q===0){if(H>=h){h=H;t=H0?2:4;on=1}}else{const v=q<16?H-q*3-n:H-48-(q-16)*.55-n*.5;if(v>h){h=v;t=v<14&&q>20?0:1}}}
    if(x>-70&&x<84){const[D,H]=ruePath(x,z);if(D<=4){h=H;t=3}else if(!on){const v=H-(D-4)*3-n;if(v>h){h=v;t=1}}}}
  if(z<-172&&z>-222&&x>-165&&x<245){const q=clamp((-172-z)/10,0,1)*clamp((z+222)/10,0,1)*clamp((x+165)/12,0,1)*clamp((245-x)/12,0,1);h=h*(1-q)+3*q;if(z<-183&&z>-207&&x>-150&&x<230){h=3;t=5}}
  c=[Math.max(0,Math.round(h)),t];if(RUEH.size>120000)RUEH.clear();RUEH.set(k,c);return c}
const rueK=(u,y,w)=>{const h=hash(u,y,w);return h<.5?STONE:h<.8?SBRICK:h<.9?COBBLE:SANDSTONE};
function rueCol(u,w,set){const G=RUKG,[h,t]=rueH(u,w),x=u-RUEC[0],z=w-RUEC[1],T=G+h;set(0,BEDROCK);const rk=(y)=>{const q=hash(u>>1,y>>1,w>>1);return q<.34?STONE:q<.6?COBBLE:q<.78?BASALT:MOSSY};
  for(let y=1;y<T;y++)set(y,t===0?(y>T-4?DIRT:STONE):y>T-26?rk(y):STONE);
  if(t===1){const s=rueH(u+1,w)[0],q=rueH(u,w+1)[0];set(T,Math.abs(s-h)<2&&Math.abs(q-h)<2||hash(u>>1,6,w>>1)<.22?GRASS:rk(T));return}
  if(t===2){set(T,((u>>1)+(w>>1))&1?COBBLE:SBRICK);return}if(t===3){set(T,COBBLE);return}
  if(t===4){const a=Math.abs(z);if(a<=5){set(T,a<4?COBBLE:BXCO+1);return}if(a<9){set(T,BXCO+1);if(a===8&&rukM(x,18)===4&&!rukFv)rukLamp(set,T);return}set(T,STONE);if(rukFv){for(let y=1;y<=16;y++)set(T+y,y>13?KWARA:SANDSTONE);return}if(a<=20)rukHouse(a-9,x-190,z<0?911:417,set,T,hash(x>>4,5,z<0?1:2)<.6);return}
  if(t===5){const a=-183-z;if(a<9){set(T,a===5&&(u&3)<2?ROADL+1:ROAD);return}if(a<12){set(T,BXCO+1);if(a===9&&rukM(x,18)===4&&!rukFv)rukLamp(set,T);return}set(T,STONE);if(rukFv){for(let y=1;y<=16;y++)set(T+y,y>13?KWARA:SANDSTONE);return}rukHouse(a-12,x+150,733,set,T,true);return}
  const rs=Math.hypot(u+190,w-60);if(rs<130){const av=rueAv(u+190,w-60);if(rs>=52&&rs<55&&!av){set(T,DIRT);set(T+1,GRASS);return}if(rs>=47&&rs<51.5&&!av){set(T,AIR);set(T-1,GRASS);return}const pt=Math.abs(rs-32)<1.6;set(T,pt?SANDSTONE:GRASS);if(!pt&&rs>30&&hash(u,9,w)<.1)set(T+1,TALLGRASS);return}
  const f=u<60&&(rukM(u,96)===0||rukM(w,72)===0)&&rukM(u+w,31)>4;set(T,GRASS);if(f){set(T+1,LEAVES);if(hash(u,3,w)<.6)set(T+2,LEAVES);return}const q=hash(u,9,w);if(q<.05)set(T+1,TALLGRASS);else if(q<.056)set(T+1,WFL+3)}
/* 東北方的大道：夏至日出的方向，方位角約 50 度 */
const RUEA=50*Math.PI/180,rueAv=(x,z)=>{const a=x*Math.sin(RUEA)-z*Math.cos(RUEA),b=Math.abs(x*Math.cos(RUEA)+z*Math.sin(RUEA));return a>38&&b<7};
function rueTrees(u,w,put){if(hash(u,7,w)>.004)return;const[h,t]=rueH(u,w);if(t!==0||Math.hypot(u+190,w-60)<150&&hash(u,8,w)<.9||thmNear(rueT,u,w,6))return;const H=5+(hash(u,3,w)*5|0),T=RUKG+h;for(let y=1;y<=H;y++)put(u,T+y,w,LOG,1);for(let x=-4;x<=4;x++)for(let y=-3;y<=4;y++)for(let z=-4;z<=4;z++)if((x*x+z*z)/14+y*y/12<1+hash(u+x,y,w+z)*.25-.15)put(u+x,T+H+1+y,w+z,LEAVES)}
const RUEB={
 henge(p){const K=(u,y,w)=>{const h=hash(u,y,w);return h<.88?STONE:h<.95?MOSSY:DSTONE};
  // 一塊石頭：az 方位角、r 離中心、寬 a 厚 b（半徑）、從 y0 到 y1；tan 是沿切線方向的偏移
  const st=(az,r,a,b,y0,y1,tan=0)=>{const s=Math.sin(az),c=-Math.cos(az),cu=s*r+(-c)*tan,cw=c*r+s*tan;for(let u=Math.floor(cu-4);u<=cu+4;u++)for(let w=Math.floor(cw-4);w<=cw+4;w++){const x=u-cu,z=w-cw,ra=Math.abs(x*s+z*c),ta=Math.abs(-x*c+z*s);if(ra<=b&&ta<=a)for(let y=y0;y<=y1;y++)p(u,y,w,K(u,y,w))}},az=n=>RUEA+(n-.5)*12*Math.PI/180;
  for(const n of[1,2,3,4,5,6,7,10,16,21,22,23,27,28,29,30])st(az(n),15.6,1.1,.62,1,4);st(az(11),15.6,.7,.6,1,2);for(const n of[29,30,1,2,4,6,21])st(az(n+.5),15.6,1.75,.62,5,5);// 還在上面的橫石
  for(const[n,d]of[[8,2],[9,1],[12,3],[14,2],[15,1],[19,3],[25,2],[26,2]])st(az(n),15.6-d,2,.8,1,1);
  // 五組三石塔排成馬蹄形，開口朝東北；最高的一組在西南
  for(const[a,h,L,R]of[[72,6,1,1],[124,6,1,1],[180,7,0,1],[236,6,1,1],[288,6,1,0]]){const q=RUEA+a*Math.PI/180,r=a===180?6.6:7.4;if(L)st(q,r,1.05,.75,1,h-1,-1.9);if(R)st(q,r,1.05,.75,1,h-1,1.9);if(L&&R)st(q,r,3,.75,h,h)}st(RUEA+Math.PI,4.2,2.6,.8,1,1);
  // 青石：外圈和裡面的馬蹄
  for(let i=0;i<28;i++)if(hash(i,3,9)<.72)st(i/28*6.283,11.8,.5,.5,1,hash(i,5,2)<.35?1:2);for(let i=0;i<11;i++)st(RUEA+(60+i*24)*Math.PI/180,5,.5,.5,1,2);st(RUEA+Math.PI,3,1.8,.5,0,0);
  st(RUEA,77,1.1,1.1,1,4);st(RUEA,76.6,.6,.6,5,5);st(RUEA+.1,46,2.4,1,1,1);
  for(let i=0;i<72;i++){const a=i/72*6.283,u=Math.round(Math.sin(a)*29),w=Math.round(Math.cos(a)*29);p(u,1,w,i%3?AIR:BXWD+12)}p.box(-2,1,35,-2,2,35,BXWD+8);p.box(-3,3,35,-1,3,35,BXWD+9);p.chest(4,1,34,5,1)},
 gate(p){const K=rueK;// 廣場兩側的矮牆、乾壕溝和 1888 年的門樓；中心在門樓
  for(let u=8;u<=104;u++)for(const w of[-25,25]){p(u,1,w,K(u,1,w));if(u%4<3)p(u,2,w,K(u,2,w))}for(let u=2;u<=8;u++)for(let w=-25;w<=25;w++)if(Math.abs(w)>2){for(let y=-5;y<=0;y++)p(u,y,w,AIR);p(u,-6,w,GRASS)}for(let u=2;u<=9;u++)for(const w of[-3,3]){p(u,1,w,BXWA+1)}for(let u=2;u<=8;u++)for(let w=-2;w<=2;w++){p(u,0,w,SBRICK);p(u,-1,w,SBRICK)}
  for(let y=-6;y<=13;y++)for(let u=-7;u<=1;u++)for(let w=-9;w<=9;w++){const a=Math.abs(w);if(u>-7&&u<1&&a<9&&y!==0&&y!==7&&y!==12){if(a===4&&y>0&&y<12)p(u,y,w,K(u,y,w));continue}if(a>5&&y>9)continue;let k=K(u,y,w);if(a<=2&&y>0&&y<=3+Math.sqrt(6.5-w*w)*.9)k=AIR;else if(u===1&&a===7&&y>3&&y<7)k=RUKWN;else if(u===1&&a<=1&&y>8&&y<11)k=y===9?BXCO+4:GOLDL;p(u,y,w,k)}
  for(const s of[-1,1]){p.box(2,3,s*4,2,3,s*4,BXWA+3);p.box(1,4,s*4,1,6,s*4,CU2);p.box(-4,1,s*4,-3,2,s*4,AIR);p(-4,5,s*6,LANTERN);for(const u of[-7,1])for(let w=-9;w<=9;w++)if(w&1){p(u,Math.abs(w)>5?10:14,w,K(u,14,w))}}for(let w=-25;w<=25;w++)if(Math.abs(w)>9)for(let y=-6;y<=5;y++){p(0,y,w,K(0,y,w));if(y===5&&w&1)p(0,6,w,K(0,6,w))}p(-3,6,0,LANTERN);p.box(-5,1,7,-5,1,7,BXWD+9);p.chest(-2,1,7,0,1);
  for(const w of[-14,14])for(let u=20;u<=100;u+=20){p.box(u,1,w,u,4,w,BXPN+1);p(u,5,w,LANTERN)}},
 crown(p){const K=rueK,S=SANDSTONE;// 樓房：a c b d 平面、h 牆高、窗戶
  const hs=(a,c,b,d,h,o={})=>{for(let y=0;y<=h;y++)for(let u=a;u<=b;u++)for(let w=c;w<=d;w++){const e=u===a||u===b||w===c||w===d;if(!e){if(o.fl&&y%5===0&&y<h||y===0)p(u,y,w,y?BXWD+1:SBRICK);continue}const t=u===a||u===b?w-c:u-a,q=rukM(t,5),wn=(q===2||q===3)&&y%5>1&&y%5<5&&y>1&&y<h;p(u,y,w,wn?(o.g?GLASS:hash(t,y/5|0,a)<.15?LITW:GLASS):(q===1||q===4)&&y%5>1&&y%5<5&&y<h?S:K(u,y,w))}
    const A=b-a>d-c,m=(A?d-c:b-a)/2;for(let u=a;u<=b;u++)for(let w=c;w<=d;w++){const v=A?Math.min(w-c,d-w):Math.min(u-a,b-u),y=h+1+Math.round(v*.95),g=A?u===a||u===b:w===c||w===d;if(o.g&&!g)rukRf(p,u,y,w,BXSL);else p(u,y,w,g?S:KWARA);if(g)for(let q=h+1;q<y;q++)p(u,q,w,K(u,q,w));if(g&&v%2===0)p(u,y+1,w,S)}for(const t of[.25,.75]){const u=A?Math.round(a+(b-a)*t):Math.round((a+b)/2),w=A?Math.round((c+d)/2):Math.round(c+(d-c)*t);p.box(u,h+1+Math.round(m*.95),w,u,h+4+Math.round(m*.95),w,K(u,1,w));p(u,h+5+Math.round(m*.95),w,TERRA)}};
  // 半月砲台：半徑 22 公尺，牆從下面的岩石一路砌上來
  for(let a=-22;a<=24;a++)for(let c=-23;c<=23;c++){const r=Math.hypot(a,c),u=42+a,w=4+c;if(r>22.4||a<0&&r<20)continue;if(a<0)continue;for(let y=r>19.8?-22:-1;y<=0;y++)p(u,y,w,y===0&&r<=20?SBRICK:K(u,y,w));if(r>20.4){const n=rukM(Math.round(Math.atan2(c,a)/Math.PI*30),4);p(u,1,w,K(u,1,w));if(n!==1)p(u,2,w,K(u,2,w))}}
  for(const q of[-1.2,-.8,-.4,0,.4,.8,1.2])p(42+Math.round(Math.cos(q)*18.6),1,4+Math.round(Math.sin(q)*18.6),CANNON,0);
  // 上城區的圍牆，西邊的福格門留口
  for(let u=-45;u<=42;u++)for(const w of[-40,42])for(let y=-3;y<=2;y++)if(y<2||u&1)p(u,y,w,K(u,y,w));for(let w=-40;w<=42;w++){for(let y=-3;y<=(Math.abs(w+4)<9?5:2);y++){if(y>0&&y<4&&Math.abs(w+4)<3)continue;if(y<2||Math.abs(w+4)<9||w&1)p(-45,y,w,K(-45,y,w))}if(Math.abs(w-4)>=22)for(let y=-3;y<=2;y++)if(y<2||w&1)p(42,y,w,K(42,y,w))}
  // 皇冠廣場四邊：東邊王宮、南邊大禮堂、北邊戰爭紀念堂、西邊安妮女王樓
  hs(14,-13,28,26,15,{fl:1});hs(-18,28,12,40,9,{g:1});hs(-20,-29,14,-16,10,{g:1});hs(-34,-10,-23,26,10,{fl:1});
  const oct=(a,c)=>Math.max(Math.abs(a),Math.abs(c),(Math.abs(a)+Math.abs(c))*.7071);for(let y=0;y<=24;y++)for(let a=-4;a<=4;a++)for(let c=-4;c<=4;c++){const d=oc2(a,c);if(d<=3.6&&(d>2.5||y===24)){const f=a===-3&&y>17&&y<22&&Math.abs(c)<2;p(14+a,y,6+c,f?(y===18||y===21||Math.abs(c)===1&&0?GOLDL:BXCO):y%6===5?S:K(a,y,c))}else if(d<=3.6)p(14+a,y,6+c,AIR)}
  function oc2(a,c){return oct(a,c)}for(let i=0;i<8;i+=1){const a=Math.round(Math.cos(i*.785)*3.4),c=Math.round(Math.sin(i*.785)*3.4);p(14+a,25,6+c,S)}p.box(14,24,6,14,36,6,BXPN+1);ncPic(p,15,33,6,['wbbbbw','bwbbwb','bbwwbb','bwbbwb','wbbbbw'].map(r=>r),{w:BXCO,b:BXCO+9});
  // 王宮一樓：王冠室
  p.box(14,1,-6,14,3,-5,AIR);p.box(15,1,-12,27,4,25,AIR);p.box(20,1,-9,22,1,-7,RWOOL+2);p.box(20,2,-9,22,3,-7,GLASS);p(21,2,-8,GOLDL);p(21,3,-8,GOLDL);for(let w=-10;w<=24;w+=6)for(const u of[16,26])p(u,4,w,LANTERN);p.box(18,1,16,24,1,16,BXWD+9);p.box(15,0,-12,27,0,25,CARPET>0?RWOOL:RWOOL);p.chest(25,1,-10,5,2);for(let y=1;y<=15;y++)p(27,y,24,LADDER,2);
  for(const y of[5,10,15])for(let w=-8;w<=20;w+=7){p(21,y-1,w,LANTERN)}p.box(27,1,25,27,15,25,S);p(27,16,24,AIR);
  // 大禮堂：紅牆、木桁架、壁爐和盔甲
  p.box(-1,1,28,1,3,28,AIR);for(let u=-17;u<=11;u++){for(let y=1;y<=4;y++)for(const w of[29,39]){if(y>3||Math.abs(u)>1||w===39)p(u,y,w,y===4?BXWD+9:BXWD+8)}for(let y=5;y<=8;y++)for(const w of[28,40]){const q=rukM(u+18,5);if(q!==2&&q!==3)p(u,y,w,BXCO+4)}if(rukM(u,5)===0){for(let i=0;i<=6;i++){if(i>1){p(u,8+i,28+i,BXWD+9);p(u,8+i,40-i,BXWD+9)}}for(const w of[33,35])p(u,7,w,LANTERN);p.box(u,9,29,u,9,32,BXWD+8);p.box(u,9,36,u,9,39,BXWD+8);p(u,8,32,LANTERN);p(u,8,36,LANTERN);p(u,4,30,LANTERN);p(u,4,38,LANTERN)}}
  p.box(11,1,32,11,4,36,BXCO+1);p.box(11,1,33,11,2,35,CAMPFIRE);p.box(10,1,33,10,1,35,BXPN+1);for(let u=-14;u<=6;u+=5){p(u,1,38,BXCO+3);p.box(u,2,38,u,3,38,IRONBLK)}p.box(-10,1,34,4,1,34,BXWD+9);p.chest(-16,1,34,1,1);
  // 紀念堂：安靜的石廳，中間一塊石頭
  p.box(-4,1,-16,-2,4,-16,AIR);p.box(-4,1,-25,-2,1,-23,BXCO+1);p.box(-4,2,-25,-2,2,-23,BXCO);for(let u=-18;u<=12;u+=5)for(const w of[-28,-17]){p.box(u,1,w,u,8,w,S);p(u,5,w+(w<-20?1:-1),LANTERN)}for(const w of[-28])for(const u of[-6,0])p.box(u,3,w-1,u,8,w-1,SGLASS+2);
  // 安妮女王樓的門
  p.box(-23,1,8,-23,3,9,AIR);for(const y of[4,9])for(let w=-7;w<=23;w+=6)p(-28,y,w,LANTERN);for(let y=1;y<=10;y++)p(-33,y,25,LADDER,2);
  // 聖瑪格麗特禮拜堂：城堡裡最老的房子
  for(let y=0;y<=5;y++)for(let u=-40;u<=-30;u++)for(let w=-36;w<=-30;w++){const e=u===-40||u===-30||w===-36||w===-30;if(e)p(u,y,w,(w===-30&&(u===-36||u===-32)||u===-30&&w===-33)&&y>1&&y<4?SGLASS+(u+44)%4:K(u,y,w));else if(!y)p(u,y,w,SBRICK)}for(let w=-36;w<=-30;w++){const h=6+3-Math.abs(w+33);p.box(-40,h,w,-30,h,w,BXCO+2);p.box(-40,6,w,-40,h-1,w,S);p.box(-30,6,w,-30,h-1,w,S)}p.box(-38,1,-30,-38,2,-30,AIR);p(-32,1,-33,BXCO);p(-32,2,-33,CANDLE+1);p(-35,4,-33,LANTERN);p.chest(-31,1,-31,0,1);
  // 蒙斯梅格巨砲：砲身 4 公尺長
  p.box(-26,1,-34,-22,1,-32,BXWD+9);p.box(-26,2,-33,-22,2,-33,BXCO+3);for(const u of[-25,-23])for(const w of[-35,-31])p(u,1,w,BXWD+8)},
 gun(p){const K=rueK;for(let u=-34;u<=34;u++){for(let y=-3;y<=1;y++)p(u,y,-14,K(u,y,-14));if(rukM(u,5)>1)p(u,2,-14,K(u,2,-14))}for(let u=-28;u<=28;u+=8)p(u,1,-12,CANNON,3);
  // 一點鐘砲和旁邊的馬車棚
  p.box(-1,0,-11,2,0,-7,BXCO+1);p.box(0,1,-10,1,1,-8,BXCO+7);p.box(0,2,-12,0,2,-9,BXCO+3);p(-1,1,-9,BXCO+3);p(2,1,-9,BXCO+3);for(let u=-22;u<=22;u++)for(let w=4;w<=13;w++){const e=u===-22||u===22||w===4||w===13;for(let y=0;y<=6;y++)if(e)p(u,y,w,w===4&&rukM(u,6)<3&&y>0&&y<4?(u<-14||u>14?GLASS:rukM(u,6)===1?AIR:GLASS):K(u,y,w));else if(!y)p(u,y,w,BXWD+1);const h=7+Math.round(Math.min(w-4,13-w)*.9);p(u,h,w,KWARA);if(u===-22||u===22)p.box(u,7,w,u,h-1,w,K(u,7,w))}for(let u=-18;u<=18;u+=6){p(u,5,8,LANTERN);p(u,1,10,DTAB);p(u+1,1,10,BXWD+10,0);p(u-1,1,10,BXWD+10,1)}p.chest(20,1,11,0,1)}};
let rueQ=null;
const rueT=thmAdd({k:'britain1',real:1,H:144,n:'真實比例・巨石陣與愛丁堡',sn:'英國遺產通行證',d:'今天的巨石陣，和城堡岩上的愛丁堡城堡（上城區）',in:'前面就是巨石陣，東邊的山岩上是愛丁堡城堡',R:440,G:RUKG,sp:[-190,112,0,.05],fr:[-178,116],fb:SANDSTONE,pad:5,col:rueCol,trees:rueTrees,spawn:rueSpawn,
 marks:[{k:'henge',n:'巨石陣',h:'石圈直徑 30 公尺，蓋好已經四千五百年',u:-190,w:60,r:56,br:84,s:20,lod:2,a:[0,40]},
  {k:'gate',n:'愛丁堡城堡・廣場與門樓',h:'每年夏天軍樂節就在這片廣場上',u:RUEC[0]+82,w:RUEC[1],r:30,br:112,nf:1,g:RUKG+50,lod:2,a:[60,0]},
  {k:'crown',n:'愛丁堡城堡・皇冠廣場',h:'半月砲台、王宮、大禮堂和最老的禮拜堂',u:RUEC[0],w:RUEC[1],r:44,br:72,g:RUKG+70,lod:2,a:[-4,8]},
  {k:'gun',n:'一點鐘砲',h:'每天下午一點開砲報時，聽得到砲聲',u:RUEC[0]-82,w:RUEC[1]-40,r:16,br:42,g:RUKG+60,lod:2,a:[0,-3]}],
 zone:(u,w)=>rueH(Math.floor(u),Math.floor(w))[1]?'愛丁堡・城堡岩':u>40?'愛丁堡・山腳的花園':'索爾茲伯里平原',
 loot:()=>[[EMERALD,3,8,.7],[BREAD,1,3,.5],[GINGOT,2,6,.5],[IINGOT,2,6,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]],onStamp(n,N){if(n>=N)achieve('ukal2')},
 tick(dt,u,w){const h=Math.floor(time*24+6)%24;if(rueQ!==null&&h!==rueQ&&h===13){const d=Math.hypot(u-RUEC[0]+82,w-RUEC[1]+40);if(d<360){if(ac)tone(90,30,1.1,'sawtooth',.2*Math.max(.15,1-d/360));glowBurst(THX+RUEC[0]-81.5,RUKG+62.6,rueT.Z+RUEC[1]-52.5,0xf0f0f0,40,3);if(d<90)toast('一點鐘砲響了！')}}rueQ=h},clear(){rueQ=null;RUEH.clear()},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#f0c890',0,0,120,72);R('#f8e0b8',0,30,120,20);R('#4a4440',74,30,46,28);R('#5a5048',80,22,34,12);R('#c8b088',84,12,24,12);R('#8a7a60',90,6,7,8);R('#3a3634',74,44,46,14);R('#6a9a4a',0,52,120,20);for(const x of[8,19,30,41,52]){R('#5a5a60',x,36,5,20);R('#6e6e74',x,36,2,20)}R('#66666c',7,32,19,5);R('#66666c',29,32,18,5)}});
for(const m of rueT.marks)if(RUEB[m.k])m.build=RUEB[m.k];
ACHV.push(['ukal2','從平原到城堡','走遍真實比例的巨石陣和愛丁堡城堡']);
/* 草原上有羊，城堡裡有衛兵和遊客 */
function rueSpawn(){const n={};for(const m of mobs)n[m.type]=(n[m.type]||0)+1;const A=Math.random()*6.283,r=16+Math.random()*24,x=Math.floor(P.p.x+Math.cos(A)*r),z=Math.floor(P.p.z+Math.sin(A)*r),u=x-THX,w=z-rueT.Z;if(!loadedAt(x,z))return;const[h,t]=rueH(u,w),c=chunks.get(K(x>>4,z>>4)),y=c.hmap[(x&15)+(z&15)*CS];if(y!==RUKG+h+1||t===1||getBlock(x,y,z)!==AIR||getBlock(x,y+1,z)!==AIR)return;
  if(t===0){if((n.sheep||0)<7&&Math.hypot(u+190,w-60)>60)spawnMob('sheep',x+.5,y+.05,z+.5);else if((n.villager||0)<4&&Math.hypot(u+190,w-60)<60)rueGuy(x,y,z)}else if(Math.random()<.3&&(n.ukgrd||0)<3)spawnMob('ukgrd',x+.5,y+.05,z+.5);else if((n.villager||0)<6)rueGuy(x,y,z)}
function rueGuy(x,y,z){const m=spawnMob('villager',x+.5,y+.05,z+.5);if(m){m.prof=PROFS[Math.random()*PROFS.length|0];m.R.mats[0].color.setHex([0x2a6a4a,0x3a5a9a,0xc03a3a,0xe0b040][Math.random()*4|0]);m.home=[x+.5,y,z+.5]}}
