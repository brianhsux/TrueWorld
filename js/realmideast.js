'use strict';
/* 真實比例：中東。1 格 = 1 公尺，地面 G=12。u 往東、w 往南。
   杜拜（dubai1）：哈里發塔混凝土樓層 585 公尺全部 1:1，尖塔實際到 828，遊戲高度上限只夠蓋到離地 627，上面約 200 公尺切掉（不縮小）；
   帆船飯店 321 公尺、未來博物館 77 公尺、杜拜之框 150×95 公尺、阿聯酋雙塔 355／309 公尺。景點之間的距離比實際短很多 */
const RMEG=12,rmeS=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const rmeLamp=(p,u,w,y=0)=>{p.box(u,y+1,w,u,y+5,w,BXPN+1);p(u,y+6,w,GLOW)};
function rmePalm(p,u,w,H=8,y=0){for(let i=1;i<=H;i++)p(u,y+i,w,BXWD+24);for(let k=0;k<8;k++)for(let q=1;q<=4;q++)p(u+Math.round(Math.cos(k*.785)*q),y+H+(q<3?1:q<4?0:-1),w+Math.round(Math.sin(k*.785)*q),LEAVES);p(u,y+H+1,w,LEAVES)}
function rmeLine(p,a,b,k){const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])*1.2));for(let i=0;i<=n;i++){const q=i/n;p(a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q,a[2]+(b[2]-a[2])*q,k)}}
const rmeCar=(p,u,w,k,y=1)=>{p.box(u,y,w-2,u+1,y,w+2,k);p.box(u,y+1,w-1,u+1,y+1,w+1,TGLS)};
/* 依平面形狀往上長的樓：f(x,z) 在不在裡面，只放外牆，回傳格子 */
function rmePlan(R,f){const n=2*R+3,g=new Uint8Array(n*n),C=[];for(let z=-R;z<=R;z++)for(let x=-R;x<=R;x++)if(f(x,z))g[x+R+1+(z+R+1)*n]=1;const at=(x,z)=>x<-R-1||z<-R-1||x>R+1||z>R+1?0:g[x+R+1+(z+R+1)*n];for(let z=-R;z<=R;z++)for(let x=-R;x<=R;x++)if(at(x,z))C.push([x,z,!at(x+1,z)||!at(x-1,z)||!at(x,z+1)||!at(x,z-1)]);return{C,at}}
/* 升降井：中間光柱、外面一圈牆，fs 是停靠樓層（南北兩邊開門） */
function rmeLift(p,x,z,y1,fs,k){for(let y=0;y<=y1;y++)for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){if(!a&&!c){p(x,y,z,y?GLIFT:k);continue}const o=fs.some(f=>y>f&&y<f+4)&&a===0;p(x+a,y,z+c,o?AIR:k)}}

/* ---- 杜拜的地形 ---- 0 城市 1 沙灘 2 海 3 河灣 4 噴泉湖 5 飯店小島 6 堤道 */
const rmeIsl=(u,w)=>Math.min(Math.hypot((u+452)/82,(w-330)/66),Math.hypot((u+330)/84,(w+100)/84)),rmeCw=w=>Math.min(Math.abs(w-330),Math.abs(w+100));
function rmeDub(u,w){if(rmeIsl(u,w)<1)return 5;if(rmeCw(w)<7&&u>(w>100?-390:-260)&&u<-150)return 6;
  if(u<430&&Math.abs(w+600+Math.sin(u/90)*16)<55)return 3;const s=-158+Math.sin(w/60)*6;if(u<s-26)return 2;if(u<s+34)return 1;
  if(Math.hypot((u-318)/118,(w-218)/52)<1&&Math.hypot((u-330)/50,(w-188)/14)>1)return 4;return 0}
const rmeSand=(u,w)=>-158+Math.sin(w/60)*6;
/* 住宅區：平屋頂的白色、米色房子，直接長在地形裡 */
function rmeSub(u,w){const a=(u+2000)%44,b=(w+2000)%36;if(a>37||b>29)return[1];const i=Math.floor((u+2000)/44)*2+(a>18?1:0),j=Math.floor((w+2000)/36)*2+(b>14?1:0),x=a%19,z=b%15;if(x<2||x>16||z<2||z>12||hash(i,1,j)<.16)return[0];return[2,x,z,4+4*(hash(i,2,j)*1.7|0),i,j]}
function rmeCol(u,w,set){set(0,BEDROCK);const t=rmeDub(u,w),G=RMEG;
  if(t>1&&t<5){const bed=t===4?G-3:t===3?G-6:Math.max(3,Math.min(G-2,Math.round(G-2+(u-rmeSand(u,w)+26)/14)));for(let y=1;y<bed;y++)set(y,STONE);set(bed,t===4?BXCO+8:SAND);for(let y=bed+1;y<=G-1;y++)set(y,WATER);return}
  if(t===6){for(let y=1;y<G-7;y++)set(y,STONE);for(let y=G-7;y<=G-1;y++)set(y,(u%16===0)&&rmeCw(w)<6?BXCO+1:WATER);set(G-1,BXCO+1);const d=rmeCw(w);set(G,d<5?(d===0&&(u&7)<4?BXCO:ROAD):BXCO+1);if(d===6)set(G+1,BXPN+1);return}
  for(let y=1;y<G;y++)set(y,y>G-4?SAND:SANDSTONE);
  if(t===5){set(G,rmeIsl(u,w)>.94?COBBLE:(u+w)%7===0?BXCO+1:BXCO);return}
  if(t===1){const d=u-rmeSand(u,w),h=d<-10?G-1:G;if(h<G)set(G-1,SAND);else set(G,SAND);return}
  const dc=Math.abs(w+600+Math.sin(u/90)*16);if(u<430&&dc<62){set(G,BXCO+1);return}
  // 謝赫扎耶德大道：十二線道，東側是高架捷運
  const au=Math.abs(u);if(w>-470&&au<31){set(G,au<2?GRASS:au===30||au===2?BXCO+1:(au%5===0&&(w&7)<4)?BXCO:ROAD);return}
  if(w>-470&&u>40&&u<51){set(G,BXCO+1);const e=u===41||u===50;set(G+10,e?BXCO+1:IRONBLK);set(G+11,e?BXCO+1:u===43||u===45||u===47||u===49?IRONBLK:BXCO+2);if(e)set(G+12,BXPN+1);if((w+2000)%30<3&&u>43&&u<48)for(let y=1;y<10;y++)set(G+y,BXCO+1);return}
  if(Math.abs(w+400)<7||Math.abs(w-300)<7&&u>-150&&Math.hypot(u-318,w-218)>150||Math.abs(u-520)<8){set(G,ROAD);return}
  if(u>300&&u<540&&w>-455&&w<-215){const k=Math.hypot((u-420)/110,(w+330)/100);set(G,Math.abs(k-.82)<.03||Math.abs(u-420)<4?SANDSTONE:GRASS);return}
  if(u>220&&u<460&&w>-75&&w<300||rmeNear(u,w)){const g=(u*7+w*3)%11===0;set(G,(rmeMd(u,8)===3||rmeMd(w,8)===3)?BXCO+1:g?TERRA+1:SANDSTONE);return}
  const q=rmeSub(u,w);if(q[0]===2){const[,x,z,H,i,j]=q,e=x===2||x===16||z===2||z===12;set(G,BXCO+1);const k=[SANDSTONE,BXCO,CALCITE,TERRA+1][hash(i,3,j)*4|0];if(e)for(let y=1;y<=H+1;y++)set(G+y,y<=H&&y%4>1&&(x===2||x===16?z%3===1:x%3===1)?GLASS:k);set(G+H,k);return}set(G,q[0]?ROAD:SAND)}
const rmeNear=(u,w)=>rmeT1.all.some(m=>m.k!=='szr'&&Math.hypot(u-m.u,w-m.w)<=m.r+2);
function rmeTrees(u,w,put){if(!((u===-36||u===-33||u===36)&&w%14===0||u%23===0&&w%19===0&&rmeDub(u,w)===1&&u>rmeSand(u,w)+8||u>305&&u<535&&w>-450&&w<-220&&u%13===0&&w%13===0&&hash(u,1,w)<.6&&Math.hypot(u-420,w+330)>72))return;if(rmeDub(u,w)>1||w<-468&&u<60)return;const H=7+(hash(u,3,w)*4|0);for(let y=1;y<=H;y++)put(u,RMEG+y,w,BXWD+24,1);for(let k=0;k<8;k++)for(let q=1;q<=4;q++)put(u+Math.round(Math.cos(k*.785)*q),RMEG+H+(q<3?1:q<4?0:-1),w+Math.round(Math.sin(k*.785)*q),LEAVES)}

/* ---- 哈里發塔 ---- 三翼的 Y 字形平面，27 次退縮沿著螺旋往上 */
const RMEKY=(()=>{const L=[];for(let j=1;j<=27;j++)L.push(Math.round(42+Math.pow(j/27,.93)*526));const fix=v=>{let b=0;L.forEach((y,i)=>{if(Math.abs(y-v)<Math.abs(L[b]-v))b=i});L[b]=v};fix(452);fix(555);return L})();
function rmeKhalifa(p){const len=j=>[0,1,2].map(k=>64-6.2*Math.floor((j+2-k)/3)),inn=(x,z,L)=>{if(x*x+z*z<=121)return true;for(let k=0;k<3;k++){const a=Math.PI/2+k*2.0944,t=x*Math.cos(a)+z*Math.sin(a),s=Math.abs(-x*Math.sin(a)+z*Math.cos(a)),l=L[k];if(t<0)continue;if(t<=l-6&&s<=9.5-(t>l-9?2:0)||s<=5&&t<=l-5||(t-l+5)**2+s*s<=26)return true}return false};
  let pre=null;for(let j=0;j<=27;j++){const y0=j?RMEKY[j-1]:0,y1=j<27?RMEKY[j]:585,S=rmePlan(68,(x,z)=>inn(x,z,len(j))),deck=y0===0||y0===452||y0===555;
    if(pre)for(const[x,z,e]of pre.C)if(!S.at(x,z)){p(x,y0,z,BXCO+1);if(e)p(x,y0+1,z,deck?GLASS:IRONBLK)}
    for(const[x,z,e]of S.C){if(deck){p(x,y0,z,(x+z)%6===0||(x-z)%6===0?BXCO+1:BXCO);if(!e)p(x,y0+7,z,x%4===0&&z%4===0?GLOW:BXCO+1)}if(!e)continue;const fin=((x*2+z*3)%4+4)%4===0;for(let y=y0+1;y<=y1;y++){const m=y%108;p(x,y,z,y>30&&m>=70&&m<76?BXCO+2:fin?IRONBLK:y%12===0?BXCO+1:TGLS)}}
    if(deck&&y0&&pre)for(const[x,z,e]of S.C)if(e&&(x+z)%4===0&&[[1,0],[-1,0],[0,1],[0,-1]].some(([a,c])=>pre.at(x+a,z+c)&&!S.at(x+a,z+c)))p.box(x,y0+1,z,x,y0+3,z,AIR);pre=S}
  for(const[x,z,e]of pre.C){p(x,585,z,BXCO+1);if(e)p(x,586,z,BXPN)}
  // 尖塔：最下面留門，往上越來越細，在高度上限被切斷
  for(let y=586;y<=627;y++){const r=y<598?5:y<612?4:3;for(let x=-r;x<=r;x++)for(let z=-r;z<=r;z++){const d=Math.hypot(x,z);if(d<=r+.3&&d>r-.7&&!(y<590&&Math.abs(x)<2))p(x,y,z,(x+z)&1?IRONBLK:BXCO+1)}if(y===598||y===612)p.disc(0,y,0,5,IRONBLK,3)}p.disc(0,627,0,3,IRONBLK);p(0,592,0,GLOW);
  rmeLift(p,0,0,585,[0,452,555],BXCO+1);p(0,585,0,GLIFT);for(const a of[-1,1])for(const c of[-1,0,1]){p(a,585,c,BXCO+1);p(0,585,a,BXCO+1)}p.box(0,586,0,0,586,0,GLIFT);
  // 大廳入口、寶箱、望遠鏡旁的燈
  for(let k=0;k<3;k++){const a=Math.PI/2+k*2.0944+1.047;for(let t=8;t<=26;t++)for(let s=-2;s<=2;s++)for(let y=1;y<=4;y++){const x=Math.round(Math.cos(a)*t-Math.sin(a)*s),z=Math.round(Math.sin(a)*t+Math.cos(a)*s);p(x,y,z,AIR);p(x,0,z,BXCO+1);if(t>14)p(x,5,z,BXCO+2)}}
  for(const y of[0,452,555])for(const x of[-5,5])p(x,y+1,-5,LANTERN);p.chest(4,453,4,5,1);p.chest(-4,556,4,5,2);p.chest(6,1,0,1,1);
  // 旁邊的飯店和湖邊的棕櫚；湖上的橋
  for(const[u,w,a,b,H,k]of[[122,84,13,20,190,BXCO],[-118,-64,15,15,150,SANDSTONE],[112,-92,14,16,170,BXCO+1]])rmeTower(p,u,w,a,b,H,k,TGLS);for(let i=-5;i<=5;i++){if(i)rmePalm(p,i*14,92,9);if(i)rmeLamp(p,i*14+7,88)}for(let k=0;k<3;k++)for(let q=20;q<70;q+=12){const a=Math.PI/2+k*2.0944+1.047;rmePalm(p,Math.round(Math.cos(a)*q-Math.sin(a)*8),Math.round(Math.sin(a)*q+Math.cos(a)*8),8)}}
/* 一般高樓：r 圓角、頂端收尖 */
function rmeTower(p,u,w,a,b,H,k,g,o={}){for(let i=-a;i<=a;i++)for(let j=-b;j<=b;j++){const eu=Math.abs(i)===a,ew=Math.abs(j)===b,c=eu&&ew;if(!eu&&!ew){p(u+i,0,w+j,BXCO+1);p(u+i,H,w+j,BXCO+2);continue}if(c)continue;for(let y=0;y<=H;y++)p(u+i,y,w+j,y<6?(y%5===0?k:g):(eu?j+b:i+a)%4===1||y%16===0?k:hash(u+i>>1,y>>2,w+j>>1)<.05?LITW:g)}
  if(o.top)for(let q=1;q<=o.top;q++){const A=Math.round(a*(1-q/o.top)),B=Math.round(b*(1-q/o.top));for(let i=-A;i<=A;i++)for(const s of[-B,B])p(u+i,H+q,w+s,k);for(let j=-B;j<=B;j++)for(const s of[-A,A])p(u+s,H+q,w+j,k)}else p.box(u-4,H+1,w-4,u+4,H+5,w+4,BXCO+2);if(o.mast)p.box(u,H+(o.top||5),w,u,H+(o.top||5)+o.mast,w,IRONBLK)}

/* ---- 帆船飯店 ---- 兩翼從海側的桅杆往陸地張開 60 度，中間是帆布牆和 180 公尺高的中庭 */
const rmeAD=y=>y>279?0:76*Math.sqrt(Math.max(0,1-((y-30)/250)**2));
function rmeArab(p){const X=-38,C=Math.cos(Math.PI/6),Sn=.5,HU=[BXCO+9,BXCO+8,BXCO+7,BXCO+6,BXCO+5,BXCO+4];
  for(let x=0;x<=78;x++)for(let z=-42;z<=42;z++){const n=-x*Sn+Math.abs(z)*C,r=Math.hypot(x,z);if(n>.5||r>77)continue;const wing=n>-15.5,out=n>-.6,inr=n<=-14.5&&wing;for(let y=0;y<=200;y++){const D=rmeAD(y);if(r>D+.5)continue;const skin=r>D-.8;let k=null;if(y===0)k=(x+z)%5===0?GOLDL:BXCO;else if(y===200)k=BXCO+1;else if(skin&&!wing)k=y%16===0?BXCO+1:BXCO;else if(out||skin&&wing)k=y%4===0||y%4===3?BXCO:SGLASS+2;else if(inr)k=y%7===0?GOLDL:y%7===1?BXPN:y%7===5&&(x+z)%3===0?GLOW:y%7===6?BXCO:HU[Math.min(5,y/34|0)];if(k!=null)p(X+x,y,z,k)}}
  // 外骨架：兩側三組大斜撐，和頂端彎回桅杆的弧
  for(const s of[-1,1]){const at=(t,y)=>[X+t*C-Sn*1.6,y,s*(t*Sn+C*1.6)];for(let i=0;i<3;i++){const a=8+i*64,b=a+62;for(const o of[0,1]){rmeLine(p,at(3,a+o),at(rmeAD(b)-2,b+o),BXCO);rmeLine(p,at(3,b+o),at(rmeAD(a)-2,a+o),BXCO)}}for(let y=0;y<=279;y++){const D=rmeAD(y);p(X+D*C+.5,y,s*(D*Sn+.6),BXCO);p(X+D*C+1,y,s*(D*Sn+.6),BXCO);if(y>206&&y%14===0)rmeLine(p,[X,y,0],[X+D*C,y,s*D*Sn],BXCO)}}
  for(let y=207;y<=279;y+=14){const D=rmeAD(y);rmeLine(p,[X+D*C,y,-D*Sn],[X+D*C,y,D*Sn],BXCO)}
  for(let y=0;y<=321;y++){const a=y<215?2:y<285?1:0;p.box(X-a-1,y,-a,X-1+(a?0:0),y,a,BXCO)}
  // 高空餐廳（200 公尺）：往北伸出去
  for(let y=201;y<=206;y++)for(let x=0;x<=60;x++)for(let z=-34;z<=34;z++){const n=-x*Sn+Math.abs(z)*C,r=Math.hypot(x,z);if(n>.5||r>rmeAD(200)+.5)continue;const e=n>-.6||r>rmeAD(200)-.8;p(X+x,y,z,y===206?(x%6===0&&z%6===0?GLOW:BXCO):e?GLASS:AIR);if(y===201&&!e)p(X+x,200,z,(x+z)&1?BXCO+9:GOLDL)}
  p.box(-28,199,-46,-10,206,-14,BXCO);p.box(-27,201,-45,-11,205,-13,AIR);for(let x=-28;x<=-10;x++)for(let y=201;y<=204;y++){p(x,y,-46,GLASS)}for(let z=-45;z<=-20;z++)for(let y=201;y<=204;y++){p(-28,y,z,GLASS);p(-10,y,z,GLASS)}for(let z=-42;z<-18;z+=5)for(const x of[-25,-14]){p(x,201,z,DTAB);p(x,201,z+1,STAIR_P,3);p(x,201,z-1,STAIR_P,2)}for(const z of[-40,-28,-18])p(-19,206,z,GLOW);p.box(-27,200,-45,-11,200,-14,BXWD+1);for(let y=9;y<200;y+=9)for(const z of[-9,9])p(-1,y,z,SEALAN);
  // 直升機坪：離地 212 公尺，直徑 24
  p.disc(-4,212,48,12,(a,c)=>{const d=Math.hypot(a,c);return d>10.6?BXCO:Math.abs(Math.abs(a)-3)<1&&Math.abs(c)<5||Math.abs(a)<3&&c===0?BXCO:BXCO+7});for(let i=0;i<48;i++){const q=i/48*6.283;p(-4+Math.cos(q)*13,212,48+Math.sin(q)*13,BXPN+1)}for(const x of[-12,-4,4])rmeLine(p,[x,211,48],[-4,200,20],BXCO);
  p.box(-5,212,0,-3,212,37,BXCO+1);for(let z=2;z<=35;z++)for(const x of[-5,-3])p(x,213,z,BXPN+1);
  // 中庭：升降光柱、噴泉、燈
  p.box(-4,1,0,-4,213,0,GLIFT);p.box(-5,212,-1,-3,212,-1,BXCO+1);p(-4,213,-1,BXPN+1);p.disc(6,0,0,6,(a,c)=>Math.hypot(a,c)>4.7?GOLDL:WATER);p.box(6,0,0,6,4,0,BXCO+8);for(let z=-8;z<=8;z+=16)for(const x of[14,20,26])p(x,1,z,LANTERN);
  p.box(34,1,-2,42,5,2,AIR);p.box(36,6,-5,46,6,5,BXCO);for(const z of[-5,5])p.box(46,1,z,46,5,z,BXCO);for(let z=-1;z<=1;z++)for(let x=20;x<=40;x++)p(x,1,z,CARPET+1);p.chest(16,1,5,5,1);p.chest(-19,201,-42,5,2);
  for(const[x,z]of[[50,-24],[50,24],[30,-46],[30,46],[-20,-46],[56,-12],[56,12]])rmePalm(p,x,z,9);for(const z of[-32,32])rmeLamp(p,60,z);rmeCar(p,54,3,BXCO);rmeCar(p,50,-6,BXCO+6)}

/* ---- 杜拜之框 ---- 高 150、寬 95、厚 10；兩根腿裡有升降井，頂層地板中間是玻璃 */
function rmeFrame(p){const A=47,T=13,D=5;for(let y=0;y<=150;y++)for(let u=-A;u<=A;u++){const leg=Math.abs(u)>A-T,top=y>=138;if(!leg&&!top&&y>6)continue;for(let w=-D;w<=D;w++){const e=Math.abs(w)===D||Math.abs(u)===A||Math.abs(u)===A-T+1&&!top||y===0||y===150||y===138||y===6&&!leg;if(!e){if(top||y<6)p(u,y,w,AIR);continue}const f=Math.abs(w)===D,a=((u+70)%8+8)%8-3.5,b=(y%8)-3.5,h=Math.hypot(a,b);let k=GOLDL;if(f)k=h>3&&h<4.2?BXCO+6:h<1.6?BXCO+6:h>4.6?BXCO+5:GOLDL;if(top&&f&&y>140&&y<148)k=y===144||(u&7)===0?GOLDL:GLASS;if(y===138&&!f)k=Math.abs(w)<=1&&!leg?GLASS:BXCO;if(!leg&&y===6)k=BXCO+1;if(y<6&&!leg&&f)k=y===5||(u%6===0)?GOLDL:GLASS;p(u,y,w,k)}}
  for(const u of[-41,41]){rmeLift(p,u,0,146,[0,138],BXCO+1);p.box(u-3,1,D,u+3,4,D,AIR)}for(let u=-28;u<=28;u+=8){p(u,149,0,GLOW);p(u,5,0,GLOW)}for(const s of[-1,1]){p.box(s*35,139,-3,s*35,143,3,AIR);p.box(s*35,1,-3,s*35,4,3,AIR);p(s*41,148,3,GLOW);p(s*41,5,3,GLOW)}
  p.box(-2,1,D,2,4,D,AIR);p.chest(0,139,-3,5,2);p.chest(20,1,-3,5,1);for(let u=-40;u<=40;u+=10){rmePalm(p,u,22,8);p.box(u-3,1,30,u+3,1,31,PINKLEAF)}p.box(-20,0,40,20,0,52,WATER);p.box(-21,0,39,21,0,39,BXCO);p.box(-21,0,53,21,0,53,BXCO);for(const s of[-21,21])p.box(s,0,39,s,0,53,BXCO)}

/* ---- 未來博物館 ---- 橢圓環面，立在綠色小丘上；外牆的書法窗是用曲線模仿，不是真的文字 */
function rmeMuseum(p){const Y0=46,A=38,B=31,ha=17,hb=13,hx=4,hy=3;
  p.disc(0,0,0,52,GRASS);for(let y=1;y<=16;y++)for(let u=-52;u<=52;u++)for(let w=-40;w<=40;w++){const d=Math.hypot(u/52,w/40),h=16*Math.min(1,(1-d)*1.9);if(y<=h&&(y>h-1.6))p(u,y,w,hash(u,2,w)<.08?LEAVES:GRASS)}
  const s=(u,y)=>{const o=Math.hypot(u/A,(y-Y0)/B),i=Math.hypot((u-hx)/ha,(y-Y0-hy)/hb);if(o>1||i<1)return null;const a=1-o,b=(i-1)*.42;return a/(a+b)},dep=(u,y)=>{const q=s(u,y);return q==null?-1:16.5*Math.sqrt(Math.max(0,1-(2*q-1)**2))};
  for(let y=15;y<=77;y++)for(let u=-A;u<=A;u++){const d=dep(u,y);if(d<0)continue;const m=Math.min(dep(u+1,y),dep(u-1,y),dep(u,y+1),dep(u,y-1)),D=Math.round(d),lo=Math.max(0,Math.min(D,Math.floor(m)));for(let w=lo;w<=D;w++){const q=Math.sin(u*.34+Math.sin(y*.21)*2.6)+Math.sin(y*.47+Math.cos(u*.19)*2.2),g=Math.abs(q)<.17||Math.abs(q-1.15)<.07;for(const t of[-1,1])p(u,y,t*w,g?(hash(u>>2,y>>2,t)<.3?LITW:SGLASS+4):IRONBLK)}}
  // 裡面三層展廳和升降井；南面小丘挖一條入口
  const fl=[17,62];for(const f of fl)for(let u=-A;u<=A;u++){const d=Math.round(dep(u,f))-1;for(let w=-d;w<=d;w++)p(u,f,w,(u+w)&1?BXCO:BXCO+1)}
  rmeLift(p,-28,0,66,[0,17,41,62],BXCO);p.box(-34,41,-7,-22,41,7,BXCO);rmeLift(p,-28,0,66,[0,17,41,62],BXCO);for(let w=3;w<=44;w++)for(let u=-31;u<=-25;u++){p(u,0,w,BXCO+1);for(let y=1;y<=5;y++)p(u,y,w,u===-31||u===-25?BXCO:AIR);p(u,6,w,w%6===0&&u===-28?GLOW:BXCO)}p.box(-31,0,-3,-25,0,3,BXCO+1);for(let u=-31;u<=-25;u++)for(let w=-3;w<=3;w++)for(let y=1;y<=6;y++)if(Math.max(Math.abs(u+28),Math.abs(w))>1)p(u,y,w,y===6?BXCO:Math.abs(u+28)===3||w===-3?BXCO:AIR);
  for(const f of[17,41,62])for(const[x,z]of[[-24,4],[-24,-4],[-32,3]])p(x,f+1,z,LANTERN);for(let u=-16;u<=16;u+=8)p(u,63,3,SEALAN);p.chest(-10,63,0,1,2);p.chest(-24,18,0,1,1);
  for(let a=0;a<14;a++){const q=a/14*6.283;rmePalm(p,Math.round(Math.cos(q)*56),Math.round(Math.sin(q)*47),7)}
  // 阿聯酋雙塔：三角形平面，355 和 309 公尺，頂端斜切
  for(const[U,W,H,f]of[[-6,172,355,1],[52,128,309,-1]]){const S=27,S0=rmePlan(S,(x,z)=>{z*=f;return z>=-14&&z*.577+Math.abs(x)*1<=17+0&&true&&z<=28});for(const[x,z,e]of S0.C){const top=H-60+Math.round(Math.max(0,Math.min(1,(z*f+14)/42))*60);p(U+x,0,W+z,BXCO+1);if(e)for(let y=1;y<=top;y++)p(U+x,y,W+z,y%9===0?BXCO+1:(x+z&3)===0?IRONBLK:SGLASS+2);else p(U+x,top,W+z,BXCO+1)}p.box(U,H-2,W+f*26,U,H,W+f*26,IRONBLK)}}

/* ---- 謝赫扎耶德大道 ---- 兩旁的高樓、捷運站和車流 */
function rmeSzr(p){const L=[[-64,-150,15,17,186,BXCO,{top:24}],[-66,-100,16,16,232,SANDSTONE,{top:30,mast:26}],[-64,-50,14,18,268,BXCO+1,{mast:20}],[-66,2,16,18,170,BXCO+8,{}],[-64,54,15,15,305,BXCO+1,{top:28,mast:20}],[-66,106,17,17,210,BXCO,{top:40}],[-64,156,14,16,150,TERRA+1,{}],[84,-120,15,18,200,BXCO,{top:22,mast:15}],[86,-64,16,16,255,BXCO+2,{top:44}],[84,-8,14,18,162,SANDSTONE,{}],[86,46,16,17,288,BXCO+1,{top:36,mast:24}],[84,102,15,18,190,BXCO+12,{}],[86,154,16,14,140,BXCO,{top:18}]];L.forEach(([u,w,a,b,H,k,o],i)=>rmeTower(p,u,w,a,b,H,k,i%3===1?SGLASS+2:TGLS,o));
  for(let i=0;i<64;i++){const s=i&1?1:-1,l=[4,9,14,19,24][hash(i,1,2)*5|0],w=-190+(i*5.9+hash(i,2,2)*5|0);rmeCar(p,s*l+(s<0?-1:0)+1,w,[BXCO,BXCO+3,BXCO+1,BXCO,BXCO+4,BXCO+6][hash(i,3,2)*6|0])}
  // 捷運站：金色的貝殼屋頂；天橋接到對面
  for(let w=-32;w<=32;w++){const r=13*Math.sqrt(1-(w/36)**2);for(let a=0;a<=60;a++){const q=a/60*Math.PI,x=Math.cos(q)*r,y=Math.sin(q)*r*.75;p(45.5+x,10+y,w,w%6===0?BXCO+5:GOLDL)}for(let u=35;u<=56;u++){if(Math.abs(u-45.5)>r-1)continue;const tr=u>41&&u<50;if(!tr){p(u,11,w,BXCO+1)}for(let y=12;y<=14;y++)p(u,y,w,AIR);if(w%16===0&&!tr)p(u,14,w,LANTERN)}}
  for(let w=-26;w<=8;w++){const k=w/8|0;p.box(42,12,w,44,14,w,(w&7)===0?IRONBLK:w%8===1?BXCO+9:TGLS);p.box(42,12,w,44,12,w,BXCO+9)}
  for(const u of[38,53]){for(let i=0;i<=10;i++){p.box(u-1,1+i,20-i,u+1,1+i,20-i,BXCO+1);for(let y=2+i;y<=5+i;y++)p.box(u-1,y,20-i,u+1,y,20-i,AIR)}p.box(u-1,11,6,u+1,11,10,BXCO+1);p.box(u-2,1,8,u-2,11,8,BXCO+1);p.box(u+2,1,8,u+2,11,8,BXCO+1)}
  p.box(-34,11,-2,36,11,2,BXCO+1);for(let u=-34;u<=36;u++){for(const w of[-3,3])for(let y=12;y<=14;y++)p(u,y,w,u%5===0?IRONBLK:GLASS);for(let y=12;y<=14;y++)for(let w=-2;w<=2;w++)p(u,y,w,AIR);p.box(u,15,-3,u,15,3,u%10===0?GLOW:BXCO+1)}for(let i=0;i<=10;i++){p.box(-46+i,1+i,-2,-46+i,1+i,2,BXCO+1);p.box(-46+i,2+i,-2,-46+i,5+i,2,AIR)}p.box(-36,11,-2,-34,11,2,BXCO+1);p.box(0,1,0,0,10,0,BXCO+1);p.chest(39,12,-20,5,1);p.chest(55,1,-60,0,1);for(let w=-180;w<=180;w+=20)for(const s of[-32,32])rmeLamp(p,s,w)}

/* ---- 老城 ---- 阿法迪：珊瑚石和灰泥的房子、風塔、窄巷；北邊是河灣和水上計程車 */
function rmeWindT(p,u,w,h,K){for(let y=1;y<=h+8;y++)for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++){const e=Math.abs(a)===2||Math.abs(c)===2,co=Math.abs(a)===2&&Math.abs(c)===2;if(y>h&&y<h+7){if(co||Math.abs(a)===Math.abs(c)||e&&(a===0||c===0)&&false)p(u+a,y,w+c,K);else if(e)p(u+a,y,w+c,(a===0||c===0)?AIR:BXCO+12)}else if(e||y===h+7&&true)p(u+a,y,w+c,y===h+7?BXWD+9:K)}for(const s of[-3,3]){p(u+s,h+3,w,LOG);p(u,h+3,w+s,LOG)}}
function rmeHouse(p,a,c,b,d,i){const K=[SANDSTONE,TERRA+1,CALCITE,SANDSTONE][i&3],h=i%3?5:9,mu=a+b>>1,mw=c+d>>1,ya=b-a>11&&d-c>11;for(let w=c;w<=d;w++)for(let u=a;u<=b;u++){const e=u===a||u===b||w===c||w===d,cy=ya&&Math.abs(u-mu)<=2&&Math.abs(w-mw)<=2;p(u,0,w,cy?SAND:TERRA+3);for(let y=1;y<=h+1;y++){if(e)p(u,y,w,y===h+1?((u+w)&1?K:AIR):y===h-1&&(u+w)%3===0&&y>3?BXWD+9:y===2&&(u+w)%4===0&&!(u===a&&w===c)?BXPN+1:K);else p(u,y,w,y===h&&!cy?(u+w)%5===0?LOG:K:AIR)}}
  const s=i&1;p.box(mu,1,s?d:c,mu+1,3,s?d:c,AIR);p.box(mu-1,1,s?d:c,mu-1,4,s?d:c,BXWD+9);p.box(mu+2,1,s?d:c,mu+2,4,s?d:c,BXWD+9);p.box(mu-1,4,s?d:c,mu+2,4,s?d:c,BXWD+9);p(a+2,3,c+2,LANTERN);p(b-2,1,d-2,[BARREL,BOOKSH,DTAB][i%3]);for(let u=a+2;u<a+6&&u<b-1;u++)p(u,1,mw,CARPET+1);if(ya)rmePalm(p,mu,mw,h+2);if(i%5<3)rmeWindT(p,a+3,d-3,h,K)}
function rmeAbra(p,u,w){for(let z=-5;z<=5;z++){const b=Math.abs(z)>4?0:Math.abs(z)>3?1:1;for(let x=-b;x<=b;x++){p(u+x,-1,w+z,LOG);p(u+x,0,w+z,Math.abs(x)===b||Math.abs(z)>4?BXWD+9:PLANKS)}if(Math.abs(z)<4&&z%3===0)for(const x of[-1,1])p.box(u+x,1,w+z,u+x,2,w+z,FENCE);if(Math.abs(z)<4)p.box(u-1,3,w+z,u+1,3,w+z,WOOL)}}
function rmeDhow(p,u,w){for(let z=-13;z<=13;z++){const q=Math.abs(z)/13,b=Math.round(3.4*Math.sqrt(Math.max(0,1-q**3))),up=z>8?3:z<-9?2:1;for(let x=-b;x<=b;x++){const e=Math.abs(x)===b;for(let y=-3;y<=up;y++)p(u+x,y,w+z,e||y===-3?(y===up?BXCO+8:LOG):y<0?AIR:y===0?PLANKS:AIR)}}p.box(u,1,w,u,14,w,LOG);rmeLine(p,[u,8,w-9],[u,16,w+7],LOG);p.box(u-2,1,w+7,u+2,3,w+10,BXWD+1);p.box(u-1,1,w+7,u+1,2,w+9,AIR);p.box(u-1,1,w-6,u+1,2,w-4,BARREL)}
function rmeOld(p){let i=0;for(let w=-44;w<=70;w+=19){let u=-92+(hash(w,1,1)*7|0);while(u<84){const L=11+(hash(u,2,w)*8|0),D=12+(hash(u,3,w)*4|0);if(Math.hypot(Math.max(Math.abs(u),Math.abs(u+L)),w+D)<108&&!(u+L>-24&&u<22&&w>2&&w<46))rmeHouse(p,u,w,u+L,w+D,i++);u+=L+4}}
  for(let w=-50;w<=88;w++)for(let u=-95;u<=95;u++)if(Math.hypot(u,w)<106&&hash(u,5,w)<.02)p(u,0,w,TERRA+1);
  // 阿法迪堡（1787 年）：方形土牆、三座角塔
  const K=SANDSTONE;for(let u=-20;u<=20;u++)for(let w=6;w<=42;w++){const e=u===-20||u===20||w===6||w===42;p(u,0,w,SAND);if(e)for(let y=1;y<=8;y++)p(u,y,w,y===8?(u+w&1?K:AIR):hash(u,y,w)<.2?TERRA+1:K)}for(const[a,c,r,h]of[[-20,6,4,13],[20,42,4,12]]){for(let y=1;y<=h;y++)p.disc(a,y,c,r,(x,z)=>Math.hypot(x,z)>r-1?(y===h&&(x+z&1)?AIR:K):y===h-1?PLANKS:AIR)}p.box(17,1,3,23,14,9,K);p.box(18,1,4,22,13,8,AIR);p.box(-2,1,6,2,4,6,AIR);p.box(-3,1,6,-3,5,6,BXWD+9);p.box(3,1,6,3,5,6,BXWD+9);p.box(-3,5,6,3,5,6,BXWD+9);{const q=(x,y,z,k,m)=>p(x,y+4,z,k,m);q.box=(a,b,c,d,e,f,k)=>p.box(a,b+4,c,d,e+4,f,k);rmeDhow(q,10,26)}p.box(3,1,10,4,1,11,CANNON);p.chest(-16,1,12,1,1);for(const a of[-14,14])rmePalm(p,a,12,8);
  // 紡織市集：木頭屋頂的長廊
  for(let u=-60;u<=60;u++){for(let w=-56;w<=-50;w++){p(u,0,w,SANDSTONE);const h=6+Math.round((3-Math.abs(w+53))*.7);p(u,h,w,u%4===0?LOG:BXWD+9);if(Math.abs(w+53)===3&&u%6===0)p.box(u,1,w,u,h,w,LOG)}if(u%10===5)p(u,6,-53,LANTERN);if(u%6===3)for(const w of[-57]){p(u,1,w,BARREL);p(u-1,1,w,CARPET+(u/6&3));p(u+1,1,w,WOOL);p(u,2,w,CARPET+1+(u/6&3))}}
  // 河邊：石岸、碼頭、水上計程車、木帆船（河的中心線是彎的）
  const by=u=>-130-Math.round(Math.sin((u+60)/90)*16)+55;for(const u of[-70,-40,-8,26,58]){const w=by(u);p.box(u-2,0,w-9,u+2,0,w,PLANKS);for(const s of[-2,2])p.box(u+s,-6,w-9,u+s,1,w-9,LOG);rmeAbra(p,u-5,w-7);if(u!==-8)rmeAbra(p,u+5,w-8)}rmeDhow(p,-24,by(-24)-20);rmeDhow(p,44,by(44)-22);rmeAbra(p,8,by(8)-26);
  for(let u=-84;u<=84;u+=14)rmePalm(p,u,by(u)+4,8);p.chest(0,1,-53,5,1)}

/* ---- 杜拜之眼 ---- 高 250 公尺的摩天輪，48 個車廂；轉軸高度 127 公尺是用支腳 126 公尺推的 */
function rmeAin(p){const Y=127,R=118;for(let i=0;i<900;i++){const q=i/900*6.2832,c=Math.cos(q),s=Math.sin(q);for(const[r,e]of[[R,3],[R,-3],[R-6,0]])for(const o of[0,1])p(e,Y+s*(r-o),c*(r-o),BXCO);if(i%12===0){rmeLine(p,[3,Y+s*R,c*R],[0,Y+s*(R-6),c*(R-6)],BXCO+1);rmeLine(p,[-3,Y+s*R,c*R],[0,Y+s*(R-6),c*(R-6)],BXCO+1);p.box(-3,Math.round(Y+s*R),Math.round(c*R),3,Math.round(Y+s*R),Math.round(c*R),BXCO+1)}}
  for(let i=0;i<48;i++){const q=i/48*6.2832,c=Math.cos(q),s=Math.sin(q);if(i%2===0)rmeLine(p,[i%4?2:-2,Y+s*5,c*5],[0,Y+s*(R-6),c*(R-6)],IRONBLK);if(i===12)continue;gtBall(p,0,Math.round(Y+s*(R+2)),Math.round(c*(R+2)),4,(a,b,d)=>b<-1?BXCO:b>1?BXCO+1:SGLASS+2,2.6,2.6)}
  // 轉軸和四根向外張開的大支腳
  for(let x=-14;x<=14;x++)p.disc(x,Y,0,0,BXCO);for(let x=-14;x<=14;x++)for(let a=-5;a<=5;a++)for(let b=-5;b<=5;b++){const d=Math.hypot(a,b);if(d<=5.2&&d>3.9||b===-3&&d<5)p(x,Y+a,b,Math.abs(x)===14?BXCO+1:BXCO);else if(d<=3.9)p(x,Y+a,b,AIR)}for(let x=-13;x<=13;x++)for(let b=-3;b<=3;b++){p(x,Y-3,b,BXCO+1);if(b===0&&x%4===0)p(x,Y+3,b,GLOW)}for(const x of[-14,14])for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)p(x,Y+a,b,GLASS);
  for(const s of[-1,1])for(const t of[-1,1])for(let y=0;y<=Y;y++){const k=1-y/Y,x=s*(12+k*40),z=t*(2+k*44),a=Math.round(2+k*1.4);for(let i=-a;i<=a;i++)for(let j=-a;j<=a;j++)if(Math.abs(i)===a||Math.abs(j)===a)p(x+i,y,z+j,BXCO)}
  // 上下車的平台、直達轉軸和最高車廂的光柱
  p.box(-10,0,-16,10,0,16,CALCITE);for(const x of[-10,10])for(let z=-16;z<=16;z++)p(x,1,z,z%8===0||Math.abs(z)<3?AIR:BXPN+1);gtBall(p,0,Y+R+2,0,5,(a,b,d)=>b<=-2?BXCO:b>=2?BXCO+1:Math.hypot(a/5,b/3.4,d/5)>.72?GLASS:AIR,3.4,5);p.box(0,1,0,0,Y+R+1,0,GLIFT);p.box(0,Y+R+2,0,0,Y+R+2,0,AIR);p.chest(2,Y+R+1,2,5,2);p.chest(3,Y-2,2,5,1);
  // 島上的商店街和棕櫚
  for(let i=0;i<9;i++){const q=.5+i*.66,u=Math.round(Math.cos(q)*66),w=Math.round(Math.sin(q)*66);if(Math.abs(w)<12&&u>0)continue;p.box(u-5,1,w-5,u+5,6,w+5,[BXCO,SANDSTONE,CALCITE][i%3]);p.box(u-4,1,w-4,u+4,5,w+4,AIR);p.box(u-3,2,w-5,u+3,4,w-5,GLASS);p.box(u-3,2,w+5,u+3,4,w+5,GLASS);p.box(u-1,1,w-5,u+1,3,w-5,AIR);p(u,5,w,GLOW);p(u+3,1,w,BARREL)}for(let i=0;i<20;i++){const q=i/20*6.283;if(Math.abs(Math.sin(q)*76)<9)continue;rmePalm(p,Math.round(Math.cos(q)*76),Math.round(Math.sin(q)*76),8)}for(let u=16;u<=72;u+=14)for(const w of[-8,8])rmeLamp(p,u,w)}

const RMEB={ain:rmeAin,khalifa:rmeKhalifa,burjar:rmeArab,frame:rmeFrame,mofut:rmeMuseum,szr:rmeSzr,fahidi:rmeOld};
const rmeLoot=()=>[[GINGOT,2,7,.6],[EMERALD,3,8,.6],[BREAD,2,4,.5],[PEARL,1,2,.35],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]];
let rmeFt=0;
const rmeT1=thmAdd({k:'dubai1',real:1,H:640,n:'真實比例・杜拜',sn:'杜拜捷運票',d:'1 格就是 1 公尺；哈里發塔蓋到離地 627 公尺，再往上的尖塔超過天空的高度上限',in:'抬頭看，塔頂快碰到天空的盡頭了',R:900,G:RMEG,sp:[330,280,0,.45],fr:[340,284],fb:GOLDL,pad:5,col:rmeCol,trees:rmeTrees,
 marks:[{k:'khalifa',n:'哈里發塔',h:'樓層 585 公尺全是真實高度；光柱停 452、555 和 585 公尺',u:330,w:60,r:88,br:172,lod:4,a:[0,96]},{k:'burjar',n:'帆船飯店',h:'高 321 公尺，走過海上的堤道',u:-440,w:330,r:62,br:80,nf:1,lod:4,a:[56,0]},{k:'mofut',n:'未來博物館',h:'高 77 公尺的銀色橢圓環，南邊有隧道進小丘',u:120,w:-240,r:62,br:206,lod:2,a:[-28,54]},{k:'frame',n:'杜拜之框',h:'高 150 公尺的金色畫框，腳下可以升上去',u:420,w:-330,r:56,br:66,lod:2,a:[0,34]},{k:'ain',n:'杜拜之眼',h:'高 250 公尺的摩天輪；光柱可以到轉軸和最高的車廂',u:-330,w:-100,r:82,br:128,nf:1,lod:4,a:[60,0]},{k:'szr',n:'謝赫扎耶德大道',h:'兩旁都是高樓，金色貝殼是捷運站',u:0,w:190,r:60,br:216,nf:1,lod:4,a:[29,41]},{k:'fahidi',n:'阿法迪老城',h:'北邊河灣旁，有風塔和窄巷',u:60,w:-470,r:84,br:138,nf:1,lod:2,a:[0,-64]}],
 zone:(u,w)=>rmeDub(u,w)===5&&w<100?'藍水島':['杜拜市區','朱美拉海灘','波斯灣','杜拜河灣','杜拜噴泉','飯店小島','海上堤道'][rmeDub(u,w)],loot:rmeLoot,
 onStamp(n,N){if(n===N)achieve('rmedub')},
 // 噴泉：靠近湖就看得到水柱擺動
 tick(dt,u,w){if((rmeFt-=dt)>0||Math.hypot(u-318,w-218)>170)return;rmeFt=.12;const t=performance.now()/1000;for(let i=0;i<5;i++){const a=hash(i,Math.floor(t*8),3)*6.283,h=8+20*Math.abs(Math.sin(t*.7+a*2));glowBurst(THX+318+Math.cos(a)*62,RMEG+hash(i,Math.floor(t*8),5)*h,rmeT1.Z+226+Math.sin(a)*20,0xe8f6ff,3,.6)}},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#f2b27a',0,0,120,72);R('#f8d8a0',0,30,120,26);R('#d8b478',0,58,120,14);for(let i=0;i<13;i++)R(i&1?'#b08c74':'#a07e6c',i*10,58-10-(i*37%17),8,10+(i*37%17));g.fillStyle='#7c8698';g.beginPath();g.moveTo(62,0);g.lineTo(64,16);g.lineTo(67,17);g.lineTo(68,34);g.lineTo(72,36);g.lineTo(74,60);g.lineTo(50,60);g.lineTo(52,42);g.lineTo(56,40);g.lineTo(58,22);g.lineTo(60,20);g.fill();g.fillStyle='#fbfbf4';g.beginPath();g.moveTo(16,16);g.quadraticCurveTo(38,34,34,62);g.lineTo(16,62);g.fill();R('#5c6470',14,12,2,50);g.strokeStyle='#e0a830';g.lineWidth=3;g.strokeRect(92,34,16,25)}});
for(const m of rmeT1.marks)m.build=RMEB[m.k];
ACHV.push(['rmedub','杜拜天際線','到過真實比例杜拜的每個地標']);

/* ==================== 第二個世界：阿布達比、伊斯法罕、巴林 ==================== */
const rmeMd=(a,n)=>((a%n)+n)%n;
/* 用「底面高度 V、頂面高度 T」描述的大房子：只放看得到的面，裡面不填。f 回傳 [V,T] 或 null；V=0 是實牆 */
function rmeSolid(p,u0,w0,u1,w1,f,mat,fl){const W=u1-u0+3,D=w1-w0+3,V=new Int16Array(W*D).fill(999),T=new Int16Array(W*D).fill(-1);for(let w=w0;w<=w1;w++)for(let u=u0;u<=u1;u++){const r=f(u,w);if(!r)continue;const i=u-u0+1+(w-w0+1)*W;V[i]=r[0];T[i]=r[1];if(fl)p(u,0,w,fl(u,w))}
  for(let w=w0;w<=w1;w++)for(let u=u0;u<=u1;u++){const i=u-u0+1+(w-w0+1)*W,v=Math.max(1,V[i]),t=T[i];if(t<0)continue;for(let y=v;y<=t;y++){let k=V[i]>0&&y===v?1:0;if(!k)for(const j of[i-1,i+1,i-W,i+W])if(y<V[j]||y>T[j]){k=2;break}if(k||y===t)p(u,y,w,mat(u,y,w,k?k:3))}}}
/* 圓頂：直筒鼓座 hd、球莖狀的頂 hh；m(角度格,高度比例,y) 給顏色 */
function rmeDome(p,U,Y,W,r,hd,hh,m,bul=.1){const R=y=>{if(y<hd)return r;const t=(y-hd)/hh;return t>1?-1:t<.34?r*(1+bul*Math.sin(t/.34*Math.PI)):r*Math.pow(Math.max(0,1-Math.pow((t-.34)/.66,1.75)),.62)};for(let y=0;y<=hd+hh;y++){const q=R(y),lo=Math.min(q,Math.max(0,R(y+1)))-1.15,M=Math.ceil(q);for(let a=-M;a<=M;a++)for(let c=-M;c<=M;c++){const d=Math.hypot(a,c);if(d<=q+.25&&d>lo)p(U+a,Y+y,W+c,m(Math.atan2(c,a),(y-hd)/hh,y))}}}
/* 尖拱的高度：半寬 b、起拱高 s、拱高 h */
const rmeArch=(a,b,s,h)=>a>=b?0:Math.round(s+h*Math.pow(1-Math.pow(a/b,1.9),.7));
/* 波斯磁磚：深藍、天藍、白、黃交織的花紋 */
const rmeTile=(a,y)=>{const m=rmeMd(a,8),n=rmeMd(y,8);return m===n||m+n===7?((m===0||m===7)?GOLDL:BXCO+8):(m===0||n===0)?BXCO:(m+n)%5===0?BXCO+6:BXCO+9};

/* ---- 謝赫扎耶德大清真寺 ---- 中央圓頂高 85 公尺、四座宣禮塔 104 公尺、中庭約 17,000 平方公尺 */
const RMEZD=[[-79,0,16,34,19],[-79,-36,12,28,14],[-79,36,12,28,14]];
function rmeZayed(p){const W=BXCO,H0=-112,H1=-46;
  const f=(x,z)=>{const a=Math.abs(z);if(x>=H0&&x<=H1&&a<=54){for(const[cx,cz,r,T,b]of RMEZD){const dx=Math.abs(x-cx),dz=Math.abs(z-cz);if(Math.hypot(dx,dz)<r-1.2)return null;if(dx<=b&&dz<=b){if((Math.abs(dx-b+2)<=1||false)&&Math.abs(dz-b+2)<=1)return[0,T];return[19+Math.round(6*Math.max(0,1-Math.hypot(dx,dz)/b)),T]}}
      if(x===H0||a===54)return[0,23];if(x===H1){const o=a<4?rmeArch(a,4,9,5):Math.abs(a-24)<3?rmeArch(Math.abs(a-24),3,6,3):0;return[o,a<9?30:23]}const cx=rmeMd(x-H0,11),cz=rmeMd(z+54,12);return cx===6&&cz===0?[0,22]:[20,22]}
    // 環繞中庭的拱廊：兩側一排排柱子
    if(x<H1||x>124||a>72)return null;const dx=x<=-30?x+46:x>112?x-112:-1,dz=a>60?a-60:-1;if(dx<0&&dz<0)return null;
    const ex=x===124||x===113||x===-30||x===-45&&a>54,ez=a===72||a===61&&x>-31&&x<113;if(x===-30&&a>60||x===113&&a>60)return[9,12];if(!ex&&!ez)return[10,12];if(ex&&ez||a===72&&x===-46)return[0,13];const t=rmeMd(ez?x-113:z,6),v=rmeArch(Math.abs(t-3),3,6,3),T=x>112&&a<12?17:13;if(x>112&&a<6)return[rmeArch(a,6,7,6),17];return[t===0?0:v,T]};
  const mat=(x,y,z,k)=>{const a=Math.abs(z);if(k===1)return x<H1?(rmeMd(x,5)===0&&rmeMd(z,6)===3?GLOW:rmeMd(x+z,6)===0?GOLDL:W):rmeMd(x+z*3,12)===0?GLOW:W;if(x>H1&&(rmeMd(z,6)===0||rmeMd(x-113,6)===0)&&y<9)return y===7||y===8?GOLDL:y<6&&y>1&&hash(x,y,z)<.3?[BXCO+11,BXCO+7,BXCO+8][y%3]:CALCITE;if(x<H1&&y<20&&y>2&&x>H0&&a<54)return y>16?GOLDL:x>H0&&x<H1&&(y===5||y===12)?SEALAN:hash(x,y,z)<.12?BXCO+11:CALCITE;if((x===H0||a===54)&&y>4&&y<18&&rmeMd(x===H0?z:x,6)<2)return rmeMd(y,3)===0?SGLASS+1:SGLASS+2;return y>21&&k===3?BXCO+1:W};
  const fl=(x,z)=>x<H1?BXCO+7:rmeMd(x,6)===0&&rmeMd(z,6)===0?GOLDL:CALCITE;rmeSolid(p,H0,-72,124,72,f,mat,fl);
  for(let x=H0+1;x<H1;x++)for(let z=-53;z<=53;z++){if(!f(x,z)&&true||f(x,z)?.[0]>0){p(x,0,z,BXCO+7);p(x,1,z,CARPET+((Math.hypot(rmeMd(x+79,24)-12,rmeMd(z,24)-12)|0)%5===0?1:rmeMd(x*z,7)===0?2:4))}}
  // 朝拜牆：發光的花葉紋樣和金色壁龕（不寫任何文字）
  for(let z=-25;z<=25;z++)for(let y=1;y<=18;y++){const v=Math.sin(z*.7+Math.sin(y*.5)*2)*Math.cos(y*.6);p(H0,y,z,Math.abs(v)<.13?GOLDL:hash(z,y,8)<.07?LITW:W)}for(let z=-3;z<=3;z++)for(let y=1;y<=rmeArch(Math.abs(z),4,6,4);y++)p(H0,y,z,rmeMd(y+z,2)?GOLDL:BXCO+6);
  // 大圓頂、兩座副圓頂
  for(const[cx,cz,r,T]of RMEZD){const big=r===16,hd=big?17:13,hh=big?30:22;rmeDome(p,cx,T,cz,r,hd,hh,(q,t,y)=>t<0?(y>2&&y<hd-1&&rmeMd(Math.round(q*r/1),4)===0?SGLASS+1:y===hd-1?GOLDL:W):t<.05?BXCO+1:W,.08);const Y=T+hd+hh;for(let y=Y-1;y<=(big?85:69);y++)p(cx,y,cz,GOLDL);p.disc(cx,Y+1,cz,1,GOLDL);
    for(const a of[-1,1])for(const c of[-1,1]){const b=big?16:12;rmeDome(p,cx+a*b,T+1,cz+c*b,2.6,2,5,()=>W);p.box(cx+a*b,T+8,cz+c*b,cx+a*b,T+10,cz+c*b,GOLDL)}
    // 水晶吊燈：大的直徑 10 公尺、高 12 公尺
    const R=big?5:3,h=big?12:7,y0=big?20:18;p.box(cx,y0+h,cz,cx,T+hd+hh-2,cz,CHAIN);for(let y=0;y<=h;y++){const q=R*Math.pow(Math.sin(Math.PI*(.12+.8*y/h)),.8);p.disc(cx,y0+y,cz,q,(a,c)=>{const d=Math.hypot(a,c);return d>q-1?(y%3===0?GOLDL:y%3===1?GLOW:[SGLASS,SGLASS+3,LITW][rmeMd(a+c,3)]):AIR},-1)}}
  // 拱廊頂上的小圓頂
  const sd=(x,z,r=4)=>{rmeDome(p,x,13,z,r,2,Math.round(r*1.9),(q,t)=>W);const y=15+Math.round(r*1.9);p.box(x,y,z,x,y+2,z,GOLDL)};let n=0;for(let x=-22;x<=106;x+=12.8)for(const s of[-1,1]){sd(Math.round(x),s*66);n++}for(let z=-48;z<=48;z+=12)if(Math.abs(z)>10){sd(118,z);n++;if(Math.abs(z)<54)sd(-38,z);n++}sd(118,0,7);sd(-38,0,6);
  // 中庭地面：大朵的花卉鑲嵌
  const FL=[[-8,-38,20],[-8,38,20],[41,0,26],[92,-38,20],[92,38,20]];for(let x=-29;x<=112;x++)for(let z=-60;z<=60;z++){let k=(x+z&15)===0?CALCITE:BXCO;for(const[cx,cz,R]of FL){const dx=x-cx,dz=z-cz,d=Math.hypot(dx,dz);if(d>R)continue;const q=Math.atan2(dz,dx),e=R*(.55+.4*Math.cos(q*5+d*.12)),v=Math.abs(Math.sin(q*2.5+d*.16));k=d<3?BXCO+6:Math.abs(d-e)<1?[BXCO+11,BXCO+4,BXCO+10][(q+4)*1.6%3|0]:d<e&&v<.16?BXCO+7:d<e*.45&&d>e*.38?BXCO+8:k}p(x,0,z,k)}
  // 四座宣禮塔：方形、八角、圓形三段
  for(const x of[-38,118])for(const z of[-66,66]){for(let y=1;y<=97;y++){const oc=y>=28&&y<62,r=y<28?4:oc?4:y<88?3:2;for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++){const A=Math.abs(a),B=Math.abs(c),d=Math.hypot(a,c);if(y<28?Math.max(A,B)!==r:oc?!(A+B<=r*1.45&&(A===r||B===r||A+B>r*1.45-1)):!(d<=r+.3&&d>r-.8))continue;p(x+a,y,z+c,y>12&&y<24&&(a===0||c===0)?(y%2?BXCO+1:SGLASS+2):y>88&&y<95&&(a===0||c===0)?AIR:W)}}for(const[y,r]of[[27,6],[61,6],[87,5]]){p.disc(x,y,z,r,W,1);p.disc(x,y+1,z,r,BXWA+0===undefined?W:BXPN,r-1)}rmeDome(p,x,95,z,2.4,0,5,()=>GOLDL);p.box(x,100,z,x,104,z,GOLDL);p(x,92,z,GLOW)}
  // 外圍的倒影水池、椰棗樹
  for(let x=-124;x<=128;x++)for(const s of[-1,1])for(let q=80;q<=94;q++){const e=q===80||q===94||x===-124||x===128;p(x,0,s*q,e?BXCO:WATER);if(!e)p(x,-1,s*q,(x+q)%3?BXCO+9:BXCO+8)}for(let x=-134;x<=-120;x++)for(let z=-79;z<=79;z++){const e=x===-134||x===-120||Math.abs(z)===79;p(x,0,z,e?BXCO:WATER);if(!e)p(x,-1,z,(x+z)%3?BXCO+9:BXCO+8)}
  for(let x=-112;x<=124;x+=12)for(const s of[-1,1]){rmePalm(p,x,s*99,8);rmeLamp(p,x+6,s*77)}for(const s of[-1,1]){for(let x=132;x<=156;x+=8)rmePalm(p,x,s*12,8);p.box(134,0,s*22,154,0,s*50,WATER);p.box(134,-1,s*22,154,-1,s*50,BXCO+9)}for(let y=1;y<=2;y++)for(const s of[-1,1])p.box(133,y,s*20,133,y,s*20,BXCO);p.chest(130,1,16,1,1);p.chest(-20,1,68,4,1)}

/* ---- 伊瑪目清真寺（沙阿清真寺）---- 門廳朝廣場，本體轉 45 度朝麥加；主圓頂 53 公尺 */
function rmeImam(p){const q=Math.SQRT1_2,L=(u,w)=>[(u+w)*q,(w-u)*q],pw=-67,pu=41; // x 橫、z 往西南；門廳在 (41,-67)
  const reg=(u,w)=>{const P=u-pu,Q=w-pw,A=Math.abs(P);
    if(A<=16&&Q>=0&&Q<=16){if(A<8&&Q<10)return[rmeArch(A,8+0,15-Q*.4,9-Q*.35),Q<3?29:24];if(A<3&&Q>=10)return[6,24];return[0,Q<3?(A<8?29:27):20]}
    const dv=Math.hypot(P,Q-26);if(dv<8.2)return[dv<1.2?13:11+(dv<5?1:0),15];if(dv<11&&Q>16){const[x,z]=L(u,w);if(A<3&&Q<20)return[6,15];if(Math.abs(x)<3.2&&z<-48)return[7,15];return[0,15]}
    const[x,z]=L(u,w),a=Math.abs(x),b=Math.abs(z);if(Q<16)return null;
    // 主圓頂的方室
    const dz=z-61,dr=Math.hypot(x,dz);if(a<=16&&dz>=-15.5&&dz<=16){if(dr<12.3)return null;if(a<5&&dz<0)return[rmeArch(a,5.5,9,6),24];if(a>12&&Math.abs(dz)<3)return[7,24];return[0,24]}
    if(a>51||z<-58||z>62)return null;if(a<26&&b<33)return null;
    // 四座拱廳：西南主拱廳最高
    if(a<=13&&z>=33&&z<47){if(a<8)return[rmeArch(a,8.2,13,8),z<36?33:25];return[0,z<36?33:25]}
    if(a<=11&&z<=-33&&z>-49){if(a<6)return[a<3.2&&z<-46?7:rmeArch(a,6.4,9,6),z>-36?21:16];return[0,z>-36?21:16]}
    if(b<=11&&a>=26&&a<41){if(b<6.5)return[rmeArch(b,6.8,10,6),a<29?23:18];return[0,a<29?23:18]}
    // 其餘是兩層拱龕，後面是有柱子的禮拜廳
    const side=a>=26&&b<33,c=side?a-26:b-33,t=side?z:x,m=rmeMd(t,7)-3.5;if(c<4&&c>=0&&!(a>=26&&b>=33)){if(Math.abs(m)<2.4)return[c>2.6&&rmeMd(Math.floor(t/7),2)?0:rmeArch(Math.abs(m),2.7,4,2),13];return[0,13]}
    if(a>49.3||z>60.3||z<-56.3||Q<18)return[0,12];const gx=rmeMd(x,7),gz=rmeMd(z,7);if(gx<1.45&&gz<1.45)return[0,12];return[8+(Math.abs(gx-4.2)<1.6&&Math.abs(gz-4.2)<1.6?2:0),12]};
  const mat=(u,y,w,k)=>{const P=u-pu,Q=w-pw,A=Math.abs(P),[x,z]=L(u,w),a=Math.abs(x),b=Math.abs(z);if(A<=16&&Q<=16&&Q>=0){if(Q===0&&(A===16||A===8||A===9))return y%6===0?GOLDL:BXCO+8;return y<3?CALCITE:k===1?((P+Q&1)?BXCO+8:BXCO+9):y>=26?(y===27?BXCO:BXCO+9):rmeTile(P+Q,y)}
    const lt=k===1&&rmeMd(u,6)===0&&rmeMd(w,6)===0;if(k===3)return SANDSTONE;const court=a<48&&b<48||Math.hypot(x,z-61)<17;if(!court||a>41||y<2&&y>0&&k===2)return lt?GLOW:y<2?CALCITE:SANDSTONE;if(k===1)return lt?GLOW:rmeMd(u+w,4)===0?BXCO+8:rmeMd(u-w,4)===0?BXCO+6:BXCO+9;
    const side=a>=25&&b<33,t=side?z:x,m=Math.abs(rmeMd(t,7)-3.5);if(y>=7&&y<=11&&m<1.8&&a>12&&b>11)return y===7?BXCO+8:SGLASS+2;if(y===12||y===13)return y===13?BXCO:BXCO+9;return m>2.9?BXCO+8:rmeTile(Math.round(t),y)};
  const fl=(u,w)=>{const[x,z]=L(u,w);return Math.hypot(x,z-61)<14?((u+w)%5===0?BXCO+9:CALCITE):(u+w)&1?CALCITE:SANDSTONE};rmeSolid(p,-100,-67,100,100,reg,mat,fl);
  for(let u=-60;u<=60;u++)for(let w=-60;w<=60;w++){const[x,z]=L(u,w),a=Math.abs(x),b=Math.abs(z);if(a>=26||b>=33)continue;p(u,0,w,a<9&&b<7?(a<8&&b<6?WATER:CALCITE):Math.hypot(x,b-22)<1.5?BXCO+1:rmeMd(x,9)<1.4||rmeMd(z,9)<1.4?SANDSTONE:CALCITE)}
  // 主圓頂：天藍底、黃白相間的藤蔓；方室挑空
  const at=(x,z)=>[Math.round((x-z)*q),Math.round((x+z)*q)],[du,dw]=at(0,61);rmeDome(p,du,25,dw,13.3,8,17,(a,t,y)=>t<0?(y<2||y===7?BXCO:y>2&&y<6&&rmeMd(Math.round(a*8),6)===0?SGLASS+2:rmeTile(Math.round(a*13),y)):(()=>{const v=Math.sin(a*8+Math.sin(t*9)*1.4),w=Math.sin(t*17+Math.cos(a*8)*1.2);return Math.abs(v)<.16?BXCO+6:Math.abs(w)<.14?BXCO:t<.06?BXCO+9:BXCO+8})(),.12);p.box(du,50,dw,du,53,dw,GOLDL);p.box(du,34,dw,du,47,dw,CHAIN);p.box(du,16,dw,du,33,dw,CHAIN);for(const[y,R]of[[15,5],[18,3]])p.disc(du,y,dw,R,(a,c)=>Math.hypot(a,c)>R-1?((a+c)&1?GLOW:GOLDL):!a||!c?GOLDL:AIR);for(let i=0;i<24;i++){const g=i/24*6.283,u=Math.round(du+Math.cos(g)*12.9),w=Math.round(dw+Math.sin(g)*12.9);if(reg(u,w)?.[0]===0)for(const y of[4,11,19])p(u,y,w,i&1?SEALAN:BXCO+9)}for(let i=0;i<16;i++){const g=i/16*6.283;p(du+Math.cos(g)*11.8,27,dw+Math.sin(g)*11.8,GLOW)}
  // 壁龕在西南牆；側廳的小圓頂；四座宣禮塔
  for(let i=-3;i<=3;i++)for(let y=1;y<=rmeArch(Math.abs(i),4,6,4);y++){const[u,w]=at(i,73.4);p(u,y,w,(i+y)&1?BXCO+9:BXCO)}for(const s of[-1,1]){const[u,w]=at(s*42,0);rmeDome(p,u,13,w,6,3,8,(a,t)=>t<0?BXCO+9:rmeMd(Math.round(a*6),4)===0?BXCO:BXCO+8)}
  const mn=(u,w,y0,H)=>{for(let y=y0;y<=H-5;y++)p.disc(u,y,w,2,(a,c)=>rmeMd(Math.round(Math.atan2(c,a)*2)+y,5)===0?BXCO:rmeMd(y,9)===0?BXCO+6:BXCO+8,1);p.disc(u,H-10,w,3.4,SANDSTONE,0);p.disc(u,H-9,w,3.4,BXPN+1,2.4);rmeDome(p,u,H-5,w,2,0,4,()=>BXCO+9);p(u,H,w,GOLDL)};for(const s of[-1,1]){const[u,w]=at(s*11,35);mn(u,w,33,48);mn(pu+s*13,pw+3,20,42)}
  // 門前：半圓的前庭小水池和石椅
  p.disc(pu,0,pw-9,4,(a,c)=>Math.hypot(a,c)>3?CALCITE:WATER);for(const s of[-1,1])p.box(pu+s*11,1,pw-3,pu+s*11+1,1,pw-2,CALCITE);{const[u,w]=at(-20,-28);p.chest(u,1,w,5,1)}p.chest(pu+10,1,pw-6,4,1)}

/* ---- 謝赫洛特芙拉清真寺 ---- 沒有宣禮塔也沒有中庭，奶油色的圓頂（高度是估的） */
function rmeLotf(p){const q=Math.SQRT1_2,X=6,Z=8,L=(u,w)=>[(u-X-(w-Z))*q,(u-X+w-Z)*q],E=-28;
  rmeSolid(p,E,-20,24,28,(u,w)=>{const d=u-E,a=Math.abs(w),[x,z]=L(u,w),m=Math.max(Math.abs(x),Math.abs(z)),r=Math.hypot(x,z);if(d<=8&&a<=13){if(d<6&&a<6)return[rmeArch(a,6.2,9-d*.4,6-d*.4),d<3?20:15];if(d>=6&&a<2)return[5,14];return[0,d<3?20:14]}
    if(m<=13){if(r<9.6)return null;if(Math.abs(w)<1.6&&u<X)return[5,16];return m<9.6?[12,16]:[0,16]}if(a<1.6&&u<X)return[5,9];if(d<=8)return null;return u<=X+14&&w>=-14&&w<=24&&(a<4&&u<X||m<16)?[0,9]:null},
   (u,y,w,k)=>{const d=u-E,[x,z]=L(u,w);if(d<=8&&Math.abs(w)<=13)return k===3?SANDSTONE:y<3?CALCITE:d===0&&y>=18?BXCO+9:rmeTile(w+d,y);if(k===1)return(u&3)===0&&(w&3)===0?GLOW:BXCO+8;return Math.max(Math.abs(x),Math.abs(z))<11&&k===2?rmeTile(Math.round(u-w>>1),y):SANDSTONE},(u,w)=>(u+w)&1?BXCO+9:SANDSTONE);
  rmeDome(p,X,17,Z,11,5,11,(a,t,y)=>t<0?(y===4||y===0?BXCO+9:y>0&&rmeMd(Math.round(a*7),6)===0?SGLASS+2:rmeTile(Math.round(a*11),y)):Math.abs(Math.sin(a*6+Math.sin(t*8)*1.5))<.17?BXCO+9:Math.abs(Math.sin(t*15+Math.cos(a*6)))<.13?BXCO:t>.93?BXCO+8:TERRA+1,.06);p.box(X,33,Z,X,35,Z,GOLDL);for(let i=0;i<12;i++)p(X+Math.cos(i*.5236)*9.7,17,Z+Math.sin(i*.5236)*9.7,GLOW);p.disc(X,0,Z,8,(a,c)=>rmeMd(Math.round(Math.hypot(a,c)*1.5),4)===0?GOLDL:BXCO+9);p.box(X,14,Z,X,31,Z,CHAIN);p.disc(X,13,Z,3,(a,c)=>Math.hypot(a,c)>2?GLOW:!a||!c?GOLDL:AIR);for(let i=0;i<16;i++){const g=i*.3927,u=Math.round(X+Math.cos(g)*10.2),w=Math.round(Z+Math.sin(g)*10.2);if(!(Math.abs(w)<3&&u<X))for(const y of[4,11])p(u,y,w,SEALAN)}for(let i=-12;i<=-0;i+=4)p(i,4,0,LANTERN);p.chest(E-3,1,9,0,1)}

/* ---- 阿里卡普宮 ---- 前面是十八根木柱的露台，後面高樓頂端是音樂廳 */
function rmeAliq(p){const E=12,H=48;const f=(u,w)=>{const d=E-u,a=Math.abs(w);if(d<0||d>40||a>16)return null;if(d<=20){if(a<4)return[rmeArch(a,4.4,9,5),20];const m=Math.abs(rmeMd(w,6)-3);return d<3&&m<2?[rmeArch(m,2.2,4,2),20]:[0,20]}if(a>12)return null;return a<3?[8,20]:[0,20]};
  rmeSolid(p,E-40,-16,E,16,f,(u,y,w,k)=>{const m=Math.abs(rmeMd(w,6)-3);if(k===3)return SANDSTONE;if(k===1)return(u&3)===0&&w===0?GLOW:SANDSTONE;return y===20||y===10?BXCO+8:y>12&&y<18&&m<2&&u===E?(y===13?BXCO+9:SGLASS+2):y<2?CALCITE:SANDSTONE},()=>SANDSTONE);
  for(let u=E-19;u<=E;u++)for(let w=-16;w<=16;w++){p(u,20,w,(u+w)%4===0?BXCO+8:CALCITE);p(u,32,w,(u&1)&&(w&1)?GOLDL:BXWD+9);p(u,33,w,BXWD+1);if(u===E||Math.abs(w)===16)p(u,21,w,BXPN+1)}for(const d of[2,8,14])for(const w of[-14,-8,-3,3,8,14]){p.box(E-d,21,w,E-d,31,w,BXWD+8);p.box(E-d,31,w-1,E-d,31,w+1,GOLDL)}p.box(E-9,20,-2,E-6,20,2,CU2);p.box(E-8,20,-1,E-7,20,1,WATER);
  // 後面的塔樓：樓層 20、28、38（音樂廳）
  for(let y=21;y<=H;y++)for(let u=E-40;u<=E-20;u++)for(let w=-12;w<=12;w++){const e=u===E-40||u===E-20||Math.abs(w)===12;if(y===28||y===38||y===H){p(u,y,w,y===H?SANDSTONE:e?BXCO+8:BXWD+1);continue}if(!e)continue;const m=Math.abs(rmeMd(u===E-40||u===E-20?w:u,6)-3),r=y>38?y-39:y>28?y-29:y-21;p(u,y,w,r>1&&r<6&&m<2&&y<46?BXPN:y===H-1?BXCO+9:SANDSTONE)}
  // 音樂廳：牆上一格格挖成瓶子和壺的形狀
  for(let y=39;y<=47;y++)for(let u=E-38;u<=E-22;u++)for(let w=-10;w<=10;w++){const e=u===E-38||u===E-22||Math.abs(w)===10;if(!e){if(y===47)p(u,y,w,(u+w)%3===0?GOLDL:TERRA);continue}const t=rmeMd(u===E-38||u===E-22?w:u,5)-2,s=(y-39)%5,hole=s===1||s===2?Math.abs(t)<2:s===3?t===0:false;if(!(Math.abs(w)===10&&Math.abs(u-E+30)<2&&y<42))p(u,y,w,hole&&!(u===E-22&&Math.abs(w)<2&&y<42)?AIR:u===E-22&&Math.abs(w)<2&&y<42?AIR:TERRA+1)}for(const u of[E-34,E-26])for(const w of[-6,6]){p(u,46,w,GLOW);p(u,45,w,CHAIN);p(u,43,w,GLOW);p(u,44,w,CHAIN);p(u,27,w,GLOW);p(u,37,w,GLOW)}
  for(let w=-1;w<=1;w++)p.box(E-20,21,w,E-20,24,w,AIR);p.box(E-31,1,0,E-31,39,0,GLIFT);for(const y of[20])p(E-31,y,0,GLIFT);for(let u=E-36;u<=E-24;u+=3)p(u,39,-7,CARPET+1);p(E-28,39,5,NOTE);p.chest(E-25,39,6,0,2);p.chest(E-10,21,-10,5,1)}

/* ---- 蓋薩里耶門與大市集 ---- 廣場北端 */
function rmeQeys(p){const S=12;rmeSolid(p,-20,-110,20,S,(u,w)=>{const a=Math.abs(u),d=S-w;if(d<=14&&a<=14){if(a<6&&d<9)return[rmeArch(a,6.2,10,6),d<3?21:17];if(a<3.2)return[7,17];return[0,d<3?21:17]}if(a>9)return null;const t=rmeMd(w,6);if(a<=3)return a===0&&t===3&&rmeMd(w,12)===3?null:[7+(a<2?1:0)+(Math.abs(t-3)<2&&a<3?1:0),11];return a<9&&t>0&&t<6?[4+(Math.abs(t-3)<2?1:0),11]:[0,11]},
  (u,y,w,k)=>{const d=S-w,a=Math.abs(u);if(d<=14&&a<=14){if(k===3)return SANDSTONE;if(d<9&&y>8&&a<7)return y<15?[TERRA,BXCO+9,TERRA+1,BXCO+4,BXCO+7][hash(u>>1,y>>1,3)*5|0]:rmeTile(u+d,y);return y===20||y===21?BXCO+9:y<2?CALCITE:d<1?rmeTile(u,y):SANDSTONE}return k===1&&rmeMd(w,6)===3&&a>5&&a<8?GLOW:k===1?(rmeMd(u+w,2)?SANDSTONE:TERRA+1):y===7?BXCO+8:SANDSTONE},()=>SBRICK);
  let i=0;for(let w=-107;w<=-6;w++)if(rmeMd(w,6)===3)for(const s of[-1,1]){const n=i++%6;p(s*7,1,w,[BARREL,CARPET+2,CU0,BOOKSH,WOOL,DTAB][n]);p(s*8,1,w-1,[CU1,WOOL,GOLDL,BXWD+1,BARREL,CU2][n]);p(s*8,1,w+1,[BARREL,CARPET+1,LANTERN,FPOT,CARPET+3,LANTERN][n]);p(s*8,2,w,[LANTERN,CU2,BXCO+9,BXCO+4,BXCO+8,CU0][n]);if(n===1||n===4)p.box(s*8,2,w-1,s*8,3,w+1,[BXCO+4,BXCO+9][n>>2])}
  p.disc(0,0,S+10,5,(a,c)=>Math.hypot(a,c)>4?CALCITE:WATER);p.box(-6,18,S-12,6,18,S-4,SANDSTONE);p.chest(5,1,-100,0,1)}

/* ---- 巴林世界貿易中心 ---- 兩片 240 公尺的帆，中間三座橋各吊一座直徑 29 公尺的風機（橋的高度憑記憶） */
const RMEBY=[60,98,136];
function rmeBwtc(p){const sh=(y,w)=>{const t=y/240,b=34,f=b-66*Math.pow(1-Math.pow(t,1.75),.8);if(w>b||w<f)return null;const s=(w-f)/Math.max(2,b-f),inn=16+Math.round(7*Math.pow(Math.abs(s-.45)*1.8,2)),th=(6+16*Math.pow(1-t,.75))*Math.sin(Math.PI*Math.min(1,.12+s*.8));return[inn,inn+Math.max(2,Math.round(th))]};
  for(const s of[-1,1])for(let y=0;y<=240;y++){for(let w=-34;w<=35;w++){const c=sh(y,w);if(!c)continue;const e0=sh(y,w-1),e1=sh(y,w+1),up=sh(y+1,w),fl=y===0||RMEBY.includes(y);for(let u=c[0];u<=c[1];u++){const sk=u===c[0]||u===c[1]||!e0||!e1||u<e0[0]||u>e0[1]||u<e1[0]||u>e1[1]||!up||u<up[0]||u>up[1];if(!sk){if(fl)p(s*u,y,w,(u+w)&1?BXCO+1:BXCO);else if(RMEBY.includes(y-6)||y===7)p(s*u,y,w,(u%4===0&&w%4===0)?GLOW:BXCO);continue}p(s*u,y,w,u===c[1]?(y%4===0?BXCO+1:y%4===3&&w%6===0?BXCO+1:SGLASS+2):u===c[0]?(y%4===0?BXCO:TGLS):BXCO+1)}}}
  // 外側兩條白色的帆骨
  for(const s of[-1,1])for(let y=0;y<=240;y++){const t=y/240,f=34-66*Math.pow(1-Math.pow(t,1.75),.8),c=sh(y,Math.ceil(f));if(c)p.box(Math.min(s*c[0],s*c[1]),y,Math.ceil(f)-1,Math.max(s*c[0],s*c[1]),y,Math.ceil(f)-1,BXCO)}
  // 三座橋：V 字形微微往後彎，風機面向海風
  for(const Y of RMEBY){const bw=u=>12+Math.round((1-Math.abs(u)/22)*4);for(let u=-22;u<=22;u++){const w=bw(u);for(let c=-2;c<=2;c++){p(u,Y,w+c,Math.abs(c)===2?BXCO:IRONBLK);for(let y=1;y<=3;y++)p(u,Y+y,w+c,y===1&&Math.abs(c)===2?BXPN+1:AIR)}p.box(u,Y-1,w-1,u,Y-1,w+1,BXCO+1)}p.box(-1,Y+1,8,1,Y+2,13,BXCO);p.box(-1,Y+1,7,1,Y+2,7,BXCO+1);for(let b=0;b<3;b++){const g=b*2.0944+1.5708+(Y===98?.35:Y===136?.7:0);for(let r=1;r<=14.5;r+=.4){const x=Math.cos(g)*r,y=Math.sin(g)*r;p(x,Y+1.4+y,6,BXCO);if(r<8)p(x-Math.sin(g),Y+1.4+y+Math.cos(g),6,BXCO)}}p.disc(0,Y+1,6,1,BXCO+1);
    for(const s of[-1,1]){const w=bw(21);for(let u=15;u<=25;u++)for(let y=1;y<=3;y++)for(let c=-1;c<=1;c++)p(s*u,Y+y,w+c,AIR);for(let u=16;u<=25;u++)for(let c=-1;c<=1;c++)p(s*u,Y,w+c,BXCO)}}
  // 升降井、購物中心裙樓
  rmeLift(p,27,20,137,[0,60,98],BXCO+1);for(let y=134;y<=140;y++)for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++)if(a||c)p(27+a,y,20+c,y===136?BXCO:AIR);p.box(27,137,20,27,137,20,GLIFT);for(const Y of RMEBY)for(let u=22;u<=27;u++)for(let w=12;w<=18;w++)for(let y=1;y<=3;y++)if(!(u>=26&&w>=19))p(u,Y+y,w,AIR);for(const Y of RMEBY)for(let u=20;u<=29;u++)for(let w=11;w<=19;w++)p(u,Y,w,BXCO);
  for(let u=-58;u<=58;u++)for(let w=36;w<=64;w++){const e=Math.abs(u)===58||w===36||w===64;p(u,0,w,(u+w)&1?CALCITE:BXCO+1);p(u,12,w,(u%8===0||w%7===0)?BXCO:TGLS);if(e)for(let y=1;y<12;y++)p(u,y,w,u%6===0||y===6?BXCO:TGLS);if(!e&&w<44&&w>37)p(u,6,w,BXCO);if(!e&&w===44)p(u,7,w,BXPN)}for(let u=-48;u<=48;u+=12){p.box(u,1,50,u,11,50,BXCO);p(u,11,51,GLOW);p(u,5,40,GLOW);p.box(u+4,1,38,u+6,3,38,BOOKSH)}p.box(-4,1,64,4,5,64,AIR);p.box(24,1,30,30,4,37,AIR);p.box(26,1,21,28,4,30,AIR);for(let u=24;u<=30;u++)for(let w=22;w<=37;w++)p(u,0,w,BXCO);p.box(27,1,22,27,3,22,AIR);
  p.chest(24,61,18,5,2);p.chest(-40,1,52,5,1);p.chest(24,137,13,5,2);for(let u=-54;u<=54;u+=12){rmePalm(p,u,72,8);rmeLamp(p,u+6,70)}for(let u=-60;u<=60;u+=15)if(Math.abs(u)>12)rmePalm(p,u,-42,8);rmeCar(p,20,78,BXCO);rmeCar(p,-30,78,BXCO+4)}

/* ---- 第二個世界的地形 ---- 西半是伊斯法罕，東南是阿布達比，東北是巴林的海灣 */
function rmeMid(u,w){if(u>130&&w<-440+Math.sin(u/70)*8)return 3;if(u>120)return w>0?2:1;return u>-40?4:0}
const rmeDune=(u,w)=>u<=-20||u>=130?0:Math.max(0,Math.round(Math.min(1,(u+20)/40,(130-u)/40)*(5+4*Math.sin(u/19+Math.sin(w/43)*2)+2*Math.sin(w/27))));
const rmeNear2=(u,w)=>rmeT2.all.some(m=>Math.hypot(u-m.u,w-m.w)<=m.r+3);
/* 廣場四周的兩層拱廊；地形和遠景共用 */
function rmeArcd(u,w,set){const U=u+420,A=Math.abs(U),B=Math.abs(w),d=Math.max(A-80,B-280);if(d<=0)return false;
  if(d<=14&&!(w>0&&B>280&&A<17)&&!(w<0&&B>280&&A<15)&&!(A>80&&U>0&&Math.abs(w-100)<14)&&!(A>80&&U<0&&Math.abs(w-100)<17)){ // 兩層拱廊和後面的商店街
      const co=A>80&&B>280,tt=A>80?w:U,m=Math.abs(rmeMd(tt,6)-3),ps=rmeMd(tt,30)===3||rmeMd(tt,30)===4||rmeMd(tt,30)===2;set(0,SANDSTONE);if(co){for(let y=1;y<=10;y++)set(y,SANDSTONE);return true}const lo=m<2?4:m<3?3:0;
      for(let y=1;y<=10;y++){let k=SANDSTONE;if(d<4&&y<=lo)k=0;else if(d<3&&y>=6&&y<=(m<2?9:m<3?8:0))k=0;else if(d===4&&y<4&&ps)k=0;else if(d>4&&d<14&&y<8&&!(d===10&&m===3))k=0;else if(y===5||y===10)k=d===1?BXCO+8:SANDSTONE;else if(d===4&&y<4)k=m<2?[BXWD+9,BXWD+9,BXCO+9][Math.floor(tt/6)%3===0?2:0]:SANDSTONE;else if(d===3&&y>5)k=CALCITE;if(d>4&&d<14&&y===8&&m===0&&d===7)k=GLOW;if(k)set(y,k)}return true}return false}
const rmeArcs=(p,m,u0,w0,u1,w1)=>{for(let w=w0;w<=w1;w++)for(let u=u0;u<=u1;u++)rmeArcd(u,w,(y,k)=>p(u-m.u,y,w-m.w,k))};
function rmeCol2(u,w,set){set(0,BEDROCK);const G=RMEG,t=rmeMid(u,w);if(t===3){const b=Math.max(4,G-2-Math.round((-440-w)/9));for(let y=1;y<b;y++)set(y,STONE);set(Math.min(b,G-2),SAND);for(let y=Math.min(b,G-2)+1;y<G;y++)set(y,WATER);return}
  for(let y=1;y<G;y++)set(y,y>G-4?SAND:SANDSTONE);if(t===4){const h=rmeDune(u,w);for(let y=0;y<=h;y++)set(G+y,SAND);return}
  if(t===0){const U=u+420,A=Math.abs(U),B=Math.abs(w),d=Math.max(A-80,B-280);if(d<=0){ // 廣場：中央長水池、草坪、馬車道、馬球石柱
      if(A<20&&w>-120&&w<30){const e=A>17||w<-117||w>27;set(G,e?CALCITE:WATER);if(!e)set(G-1,BXCO+8);return}if((A===4||A===5)&&B===258){for(let y=1;y<=3;y++)set(G+y,CALCITE);set(G,CALCITE);return}
      if(A<52&&B<235&&A>4&&B>5&&rmeMd(w,60)>4&&A!==28){const e=A===51||A===5||rmeMd(w,60)===5||rmeMd(w,60)===59;set(G,GRASS);if(e)set(G+1,LEAVES);return}set(G,A>58&&A<68?SBRICK:rmeMd(U,6)===0||rmeMd(w,6)===0?SANDSTONE:CALCITE);return}
    if(d<=14&&rmeArcd(u,w,(y,k)=>set(G+y,k)))return}
  if(rmeNear2(u,w)){if(u<0){set(G,(u+w)%9===0?TERRA+1:SANDSTONE);return}set(G,rmeMd(u,8)===3||rmeMd(w,8)===3?BXCO+1:BXCO);return}
  if(u>125&&w<-402){set(G,rmeMd(w,8)===3||rmeMd(u,8)===3?BXCO+1:CALCITE);return}
  if(u>120&&Math.abs(w)<12||u>180&&w<-180&&w>-195){set(G,Math.abs(w)===0&&(u&7)<4?BXCO:ROAD);return}if(t===2&&Math.hypot(u-420,w-330)<235){set(G,rmeMd(u,47)<3||rmeMd(w,47)<3?SANDSTONE:GRASS);return}
  const q=rmeSub(u,w);if(q[0]===2){const[,x,z,,i,j]=q,H=u<0?(hash(i,2,j)<.3?8:4):4+4*(hash(i,2,j)*3|0),e=x===2||x===16||z===2||z===12,k=u<0?[SANDSTONE,TERRA+1,TERRA+1,SANDSTONE][hash(i,3,j)*4|0]:[BXCO,CALCITE,SANDSTONE,BXCO+1][hash(i,3,j)*4|0];set(G,BXCO+1);if(e)for(let y=1;y<=H+1;y++)set(G+y,y<=H&&y%4>1&&(x===2||x===16?z%3===1:x%3===1)?GLASS:k);set(G+H,k);return}set(G,q[0]?(u<0?TERRA+1:ROAD):SAND)}
function rmeTrees2(u,w,put){const A=Math.abs(u+420),pine=A<52&&A>8&&Math.abs(w)<230&&rmeMd(w,60)===30&&A%22===0,pal=u>130&&rmeMid(u,w)===2&&u%16===0&&w%16===0&&Math.hypot(u-420,w-330)>172&&Math.hypot(u-420,w-330)<232;if(pine){for(let y=1;y<=9;y++)for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++)if(y<2?!a&&!c:Math.hypot(a,c)<=2.4-y*.2)put(u+a,RMEG+y,w+c,!a&&!c&&y<8?LOG:PINE);return}if(pal){for(let y=1;y<=8;y++)put(u,RMEG+y,w,BXWD+24,1);for(let k=0;k<8;k++)for(let q=1;q<=4;q++)put(u+Math.round(Math.cos(k*.785)*q),RMEG+8+(q<3?1:q<4?0:-1),w+Math.round(Math.sin(k*.785)*q),LEAVES)}}

/* ---- 阿扎迪塔 ---- 德黑蘭；高 45 公尺、底長 63 公尺，四隻腳往外張 */
function rmeAzadi(p){const X=y=>11+20.5*Math.pow(Math.max(0,1-y/30),2.3)+Math.max(0,y-34)*.14,Z=y=>9+12*Math.pow(Math.max(0,1-y/30),2.1)+Math.max(0,y-34)*.12,ma=y=>y>21?0:13*Math.pow(1-y/21.5,.55),sa=y=>y>14?0:9*Math.pow(1-y/14.5,.55),I=(x,y,z)=>y>=0&&y<=45&&Math.abs(x)<=X(y)&&Math.abs(z)<=Z(y)&&!(y<=21&&Math.abs(x)<ma(y))&&!(y<=14&&Math.abs(z)<sa(y));
  for(let y=0;y<=45;y++)for(let x=-32;x<=32;x++)for(let z=-21;z<=21;z++){if(!I(x,y,z)||I(x+1,y,z)&&I(x-1,y,z)&&I(x,y+1,z)&&I(x,y-1,z)&&I(x,y,z+1)&&I(x,y,z-1))continue;const a=Math.abs(x),front=Math.abs(z)>=Z(y)-1.2,up=y>21&&front,v=y-21,rib=up&&a<9*Math.pow(Math.max(0,1-v/17),.6);p(x,y,z,rib?(rmeMd(a+v,4)===0?BXCO+8:rmeMd(a-v,4)===0?CU3:CALCITE):y>39&&y<43&&rmeMd(front?x:z,3)===1?SGLASS+4:up&&rmeMd(x,4)===0?BXCO+1:y===45?BXCO+1:(rmeMd(y,4)===0&&hash(x,y,z)<.4)?BXCO+1:CALCITE)}
  for(const y of[23,33])for(let x=-10;x<=10;x++)for(let z=-8;z<=8;z++)if(I(x,y,z))p(x,y,z,(x+z)&1?CALCITE:BXCO+8);for(const y of[31,43])for(const x of[-6,6])for(const z of[-4,4])p(x,y,z,GLOW);for(const y of[23,33,45])p(0,y,0,GLIFT);p.box(0,1,0,0,45,0,GLIFT);for(const x of[-5,5])for(const z of[-3,3])p.box(x,34,z,x,34,z,BXCO+8);p.chest(4,34,0,1,2);p.chest(-4,24,0,0,1);
  // 橢圓形的廣場：花壇和噴水池
  for(let u=-64;u<=64;u++)for(let w=-50;w<=50;w++){const d=Math.hypot(u/64,w/50);if(d>1||Math.abs(u)<33&&Math.abs(w)<22)continue;const q=Math.atan2(w/50,u/64),l=Math.abs(Math.sin(q*6+d*5)),g=d>.55&&d<.95&&l>.3&&Math.abs(w)>4&&Math.abs(u)>4;p(u,0,w,g?GRASS:l<.12?BXCO+8:CALCITE);if(g&&l<.4)p(u,1,w,hash(u,1,w)<.5?PINKLEAF:LEAVES)}for(const s of[-1,1]){p.box(-3,0,s*28,3,0,s*42,WATER);p.box(-3,-1,s*28,3,-1,s*42,BXCO+8)}for(let i=0;i<16;i++){const q=(i+.5)/16*6.283;rmeLamp(p,Math.round(Math.cos(q)*62),Math.round(Math.sin(q)*48))}}

/* ---- 科威特塔 ---- 主塔 187、第二塔 147、第三塔約 113 公尺；球的大小憑記憶 */
function rmeKuw(p){const sk=(U,W,cy,R)=>{for(let a=-R;a<=R;a++)for(let b=-R;b<=R;b++)for(let c=-R;c<=R;c++){const d=Math.hypot(a,b,c);if(d>R+.3||d<=R-1)continue;const q=Math.atan2(c,a)*R*Math.sqrt(Math.max(.05,1-b*b/R/R));p(U+a,cy+b,W+c,[BXCO+9,CU3,BXCO+8,BXCO+1,CU2,BXCO+9][rmeMd(Math.round(q*.6+b*.9),6)])}},ta=(U,W,H,r)=>{for(let y=0;y<=H;y++){const R=Math.max(.4,r*Math.pow(1-y/H,.8));p.disc(U,y,W,R,(a,c)=>Math.hypot(a,c)>R-1.2?BXCO:AIR)}};
  ta(0,0,187,9);ta(-34,22,147,8);ta(26,30,113,5);sk(0,0,78,16);sk(0,0,121,9);sk(-34,22,82,15);
  // 主塔：大球上半是餐廳，小球是觀景廳
  for(const[y,R]of[[80,15],[120,8]]){p.disc(0,y,0,R,(a,c)=>(a+c)&1?BXCO:BXCO+1);for(let h=2;h<=3;h++)for(let i=0;i<120;i++){const q=i/120*6.2832,r=Math.sqrt((R===15?16.3:9.3)**2-(y+h-(R===15?78:121))**2);p(Math.cos(q)*r,y+h,Math.sin(q)*r,TGLS)}for(let a=-6;a<=6;a++)for(let c=-6;c<=6;c++)if((a||c)&&Math.hypot(a,c)<6.5)for(let h=1;h<=4;h++)p(a,y+h,c,Math.max(Math.abs(a),Math.abs(c))===1&&a&&c?BXCO:AIR);for(const[a,c]of[[5,5],[-5,5],[5,-5],[-5,-5]])p(a,y+5,c,GLOW)}for(let i=0;i<8;i++){const q=i*.785+.4,u=Math.round(Math.cos(q)*11),w=Math.round(Math.sin(q)*11);p(u,81,w,DTAB);p(u,89,w,GLOW)}
  p.box(0,1,0,0,121,0,GLIFT);p.box(-1,1,7,1,4,10,AIR);p.box(-1,0,0,1,0,12,CALCITE);p.box(-2,5,8,2,5,13,BXCO);p.chest(4,81,-3,5,1);p.chest(-3,121,3,5,2);
  for(let i=0;i<18;i++){const q=i/18*6.283,u=Math.round(Math.cos(q)*46),w=Math.round(Math.sin(q)*46);if(Math.abs(u)>4)rmePalm(p,u,w,8)}for(let u=-46;u<=46;u+=12)rmeLamp(p,u,-20)}

const RMEB2={azadi:rmeAzadi,kuw:rmeKuw,zayed:rmeZayed,imamq:rmeImam,lotf:rmeLotf,aliq:rmeAliq,qeys:rmeQeys,bwtc:rmeBwtc};
const rmeT2=thmAdd({k:'mideast1',real:1,H:256,n:'真實比例・波斯灣與伊斯法罕',sn:'中東旅行票',d:'1 格就是 1 公尺：伊斯法罕 560 公尺長的伊瑪目廣場、阿布達比的白色大清真寺、巴林的雙帆大樓，還有德黑蘭和科威特的高塔',in:'廣場大得要走好一陣子才到另一頭',R:800,G:RMEG,sp:[-420,200,3.14,.1],fr:[-412,206],fb:BXCO+9,pad:4,col:rmeCol2,trees:rmeTrees2,
 marks:[{k:'imamq',n:'伊瑪目清真寺',h:'廣場南端；門廳朝廣場，本體轉了 45 度，圓頂高 53 公尺',u:-461,w:347,r:92,br:138,nf:1,lod:2,a:[41,-81]},{k:'aliq',n:'阿里卡普宮',h:'廣場西側，木柱露台後面可以升到音樂廳',u:-512,w:100,r:30,br:212,nf:1,lod:2,a:[22,0]},{k:'lotf',n:'謝赫洛特芙拉清真寺',h:'廣場東側，奶油色的圓頂，沒有宣禮塔',u:-312,w:100,r:34,br:212,nf:1,lod:2,a:[-36,0]},{k:'qeys',n:'蓋薩里耶大市集',h:'廣場北端的大門，進去是有拱頂的市集街',u:-420,w:-292,r:30,br:206,nf:1,lod:2,a:[0,28]},{k:'azadi',n:'阿扎迪塔',h:'德黑蘭的白色大理石塔，高 45 公尺；光柱在拱門正中央',u:-170,w:-470,r:66,br:70,nf:1,lod:2,a:[0,30]},{k:'kuw',n:'科威特塔',h:'主塔 187 公尺，球裡是餐廳和觀景廳',u:215,w:-370,r:52,br:56,nf:1,lod:2,a:[0,22]},{k:'zayed',n:'謝赫扎耶德大清真寺',h:'大圓頂高 85 公尺，中庭約 17,000 平方公尺',u:420,w:330,r:166,br:170,nf:1,lod:4,a:[146,0]},{k:'bwtc',n:'巴林世界貿易中心',h:'兩片 240 公尺的帆，三座橋上有風機',u:430,w:-340,r:88,br:96,nf:1,lod:4,a:[0,80]}],
 zone:(u,w)=>u<-40&&w<-400&&u>-300?'德黑蘭':u>130&&u<300&&w<-250&&w>-440?'科威特':['伊斯法罕','巴林','阿布達比','波斯灣','沙丘'][rmeMid(u,w)],loot:rmeLoot,onStamp(n,N){if(n===N)achieve('rmemid')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#9fd0ee',0,0,120,72);R('#e8d2a0',0,54,120,18);R('#c8a468',0,46,120,12);for(let i=0;i<15;i++)R('#3c64b0',i*8+2,50,4,6);R('#2c58a8',18,30,28,26);R('#0e2c5c',26,38,12,18);g.fillStyle='#38a8b8';g.beginPath();g.arc(66,34,13,Math.PI,0);g.lineTo(77,44);g.lineTo(55,44);g.fill();R('#38a8b8',20,14,3,18);R('#38a8b8',41,14,3,18);g.fillStyle='#fff';g.beginPath();g.arc(98,38,9,Math.PI,0);g.fill();R('#fff',88,38,20,14);R('#fff',84,18,2,34);R('#fff',110,18,2,34);R('#e0b030',97,24,2,5)}});
const RMEAR={aliq:[[-514,-110,-501,294]],lotf:[[-339,-110,-326,294]],qeys:[[-514,-294,-326,-281],[-514,-280,-501,-111],[-339,-280,-326,-111]],imamq:[[-500,281,-340,294]]};
for(const m of rmeT2.marks)m.build=p=>{for(const a of RMEAR[m.k]||[])rmeArcs(p,m,...a);RMEB2[m.k](p)};
ACHV.push(['rmemid','波斯灣到伊斯法罕','到過真實比例中東的每個地標']);
