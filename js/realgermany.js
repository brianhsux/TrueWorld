'use strict';
/* 真實比例：德國，以及伊比利亞與莫斯科。1 格 = 1 公尺，地面 G=12。每個地標的「實際尺寸／遊戲尺寸」寫在各自的蓋法前面 */
const RDG=12,rdeC=k=>BXCO+k,rdeH3=(a,b,c)=>hash(a,b,c);
/* 畫牆面用的座標：a 沿著牆、d 往外；方向 0 北、1 東、2 南、3 西 */
const rdeF=(p,U,W,s)=>s===0?(a,y,d,b,m)=>p(U+a,y,W-d,b,m):s===1?(a,y,d,b,m)=>p(U+d,y,W+a,b,m):s===2?(a,y,d,b,m)=>p(U+a,y,W+d,b,m):(a,y,d,b,m)=>p(U-d,y,W+a,b,m);
/* 尖拱：拱腳以上 t 格時的半寬 */
const rdeA=(r,t)=>Math.sqrt(Math.max(0,(2*r+1)**2-t*t))-r-1,rdeTop=r=>Math.floor(Math.sqrt((2*r+1)**2-(r+1)**2));
/* 彩繪玻璃：一格一格的小圖案 */
const rdeSg=(a,y)=>{const q=hash(a>>1,y>>1,7);return SGLASS+(y%7===0?4:q<.4?2:q<.62?0:q<.7?3:q<.78?1:4)};
/* 尖拱窗：外層是窗櫺，往內 dp 格是玻璃；gb 是上面的山形飾 */
function rdeWin(f,a,r,y0,ys,K,o={}){const g=o.g||rdeSg,dp=o.dp==null?1:o.dp,tp=rdeTop(r),D=o.d||0;for(let y=y0;y<=ys+tp;y++){const h=y<=ys?r:Math.min(r,Math.round(rdeA(r,y-ys)));for(let x=-h;x<=h;x++){const m=r<2?false:y<=ys?(r<4?x===0:x%3===0):Math.abs(Math.hypot(x,y-ys-r*.55)-r*.5)<.5;if(dp)for(let q=0;q<dp;q++)f(a+x,y,D-q,q===0&&m?K:AIR);f(a+x,y,D-dp,!dp&&m?K:g==='air'?AIR:typeof g==='function'?g(a+x,y):g)}}
  if(o.gb){const h=o.gb,R=r+1.6;for(let t=0;t<=h;t++){const x=Math.round(R*(1-t/h));f(a-x,ys+t,D+1,K);f(a+x,ys+t,D+1,K);if(t%3===1&&x){f(a-x-1,ys+t,D+1,o.k2||K);f(a+x+1,ys+t,D+1,o.k2||K)}}f(a,ys+h+1,D+1,K);f(a,ys+h+2,D+1,o.k2||K)}}
/* 小尖塔：方柱加上尖頂 */
function rdePin(p,u,y,w,h,K,r=1){const b=Math.round(h*.45);for(let i=0;i<b;i++)for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++)if(Math.max(Math.abs(a),Math.abs(c))===r||i===b-1)p(u+a,y+i,w+c,K);for(let i=b;i<h;i++){const R=Math.max(0,Math.round(r*(1-(i-b)/(h-b)*1.25)));for(let a=-R;a<=R;a++)for(let c=-R;c<=R;c++)p(u+a,y+i,w+c,K);if((i-b)%3===1&&R<r){for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])p(u+a*(R+1),y+i,w+c*(R+1),K)}}}
const rdeO=(a,c)=>Math.max(Math.abs(a),Math.abs(c),(Math.abs(a)+Math.abs(c))*.7071);
/* 圓錐屋頂只畫外殼 */
function rdeCone(p,u,y,w,r,h,k){for(let i=0;i<=h;i++){const R=r*(1-i/h),Q=r*(1-(i+1.6)/h)-.4;p.disc(u,y+i,w,R,k,R<1.6?-1:Math.max(-1,Math.min(R-1.2,Q)))}}
/* 圓塔：空心牆 */
function rdeTub(p,u,y0,y1,w,r,k,t=1.2){for(let y=y0;y<=y1;y++)p.disc(u,y,w,r,k,r-t)}

/* ---------- 地形 ---------- */
/* 萊茵河：每一點 [u,w,半寬]；北邊寬 400 公尺（實際約 400），往西南上游變窄 */
const RDER=[[50,-1000,200],[50,-70,200],[10,60,150],[-130,190,84],[-420,300,52],[-1000,360,50]];
function rdePl(L,u,w,n){let b=1e9,v=0;for(let i=0;i<L.length-1;i++){const P0=L[i],Q=L[i+1],X=Q[0]-P0[0],Z=Q[1]-P0[1],t=clamp(((u-P0[0])*X+(w-P0[1])*Z)/(X*X+Z*Z),0,1),d=Math.hypot(u-P0[0]-X*t,w-P0[1]-Z*t),q=P0[2]+(Q[2]-P0[2])*t,D=n?d-q:d;if(D<b){b=D;v=q}}return[b,v]}
const rdeRiv=(u,w)=>rdePl(RDER,u,w,1)[0];
/* 上城堡的馬車路（第三個數字是高度）、峽谷 */
const RDEP=[[410,130,12],[430,200,14],[432,300,42],[372,396,86],[314,436,99],[284,440,99]],RDEQ=[[300,446,99],[296,520,100],[214,572,101],[158,560,100]],RDEJ=[[112,560,100],[70,590,104],[30,640,112]],RDEY=[[150,660,0],[136,560,0],[98,508,0],[62,430,0],[40,330,0],[-40,250,0]],RDEM=new Map();
const rdeN=(u,w)=>N.b.n2(u/90,w/90)*.6+N.c.n2(u/34,w/34)*.28+N.a.n2(u/13,w/13)*.14;
/* [地面高度, 種類]：0 草地 1 路 2 岩石 3 河 4 溪 */
function rdeHt(u,w){const key=(u+1200)*2600+w+1200;let c=RDEM.get(key);if(c)return c;const rv=rdeRiv(u,w);let h=RDG,t=0;
  if(rv<0){h=RDG-3-Math.min(5,-rv/4|0);t=3}
  else if(w>150){const n=rdeN(u,w),a=sm(230,680,w+n*70),k=sm(0,110,rv)*sm(-10,60,w-190+Math.abs(u-410)*.7);h=RDG+a*k*(92+n*96);
    // 瑪麗安橋兩側的高地
    h=Math.max(h,99-Math.max(0,Math.hypot((u-136)*.9,w-572)-44+n*14)*1.7);
    // 城堡的岩脊
    const du=Math.max(0,Math.abs(u-204)-86),dw=Math.max(0,Math.abs(w-440)-(u<172?15:24)),e=Math.hypot(du,dw)+(du+dw>0?n*7+N.a.n2(u/6,w/6)*3:0),rk=e<=0?99:e<15?99-e*4.6:30-(e-15)*.7;if(rk>h){h=rk;if(e>0&&e<16)t=2}
    const[y,]=rdePl(RDEY,u,w),fl=w>598?56:RDG+4;if(w>270){const g=fl+Math.max(0,y-5+N.a.n2(u/7,w/7)*2)*(y<9?1.2:5.4);if(g<h){h=g;if(y<26)t=2}}if(y<4&&w>270){h=fl;t=4}else if(y<4&&rv>0){h=RDG-1;t=4}
    for(const L of[RDEP,RDEQ,RDEJ]){const[d,v]=rdePl(L,u,w);if(d<17&&t!==4){const q=d<4?1:sm(0,1,1-(d-4)/13);h=h+(v-h)*q;if(d<3.4)t=1;else if(q>.5&&t!==2)t=0}}
    if(w>585&&Math.hypot(u-145,w-598)<5&&t===4)h=Math.max(h,fl)}
  h=clamp(Math.round(h),4,178);c=[h,t,rv];if(RDEM.size>260000)RDEM.clear();RDEM.set(key,c);return c}
/* ---------- 街屋：一柱一柱算，街道兩旁才不會空蕩蕩 ----------
   每一排 [u0,w0,u1,w1,正面朝向,樣式,種子]；樣式 0 科隆彩色山牆屋、1 木桁架、2 柏林石造樓房 */
const RDEZ=[[-520,-345,-160,-332,2,0,1],[-520,-108,-160,-95,0,0,2],[-534,-332,-521,-236,1,0,3],[-534,-204,-521,-108,1,0,4],[-178,-325,-165,-250,1,0,5],[-178,-190,-165,-115,1,0,6],[-178,-95,-165,10,1,0,16],
 [488,-302,604,-283,2,2,7],[488,-157,604,-138,0,2,8],[606,-290,690,-262,2,2,9],[606,-178,690,-150,0,2,10],
 [392,-66,403,-14,1,1,11],[417,-66,428,-34,3,1,12],[392,54,403,104,1,1,13],[417,58,428,104,3,1,14],[372,-30,391,-19,2,1,17],[372,54,391,65,0,1,18]];
const RDEV=[[4,11],[6,11],[12,6],[0,4],[9,8],[5,6],[1,0],[7,6]];
function rdeLot(x,sd,sz){let i=Math.floor(x/sz),o=x-i*sz;return[i,o,sz,hash(i,sd,3)]}
/* 木桁架牆：回傳方塊。o 是離左邊幾格、n 寬、y 離地高、q 亂數 */
const RDET=[0,0,6,5,1,8,7,0,12,4];
function rdeTim(o,n,y,q,e){const fl=(y-1)%4,L=BXWD+9,k=rdeC(RDET[q*10|0]);if(y<=3&&!e)return y===3?L:o===0||o===n-1?COBBLE:o===(n>>1)&&y<3?DOOR_K:(o%3===1&&y===2?GLASS:q<.5?COBBLE:rdeC(0));if(fl===3||fl===0&&y>4&&false)return L;if(o===0||o===n-1)return L;
  const m=o%4;if(m===0)return L;if(fl===1&&(m===2||n<9&&m===1))return LITG(o,y,q);if(fl===2&&m===2)return GLASS;if((m===1&&fl===0)||(m===3&&fl===0))return L;return k}
const DOOR_K=BXWD+8,LITG=(o,y,q)=>hash(o,y,q*99|0)<.25?LITW:GLASS;
function rdeHouse(u,w,set){for(const Z of RDEZ){if(u<Z[0]||u>Z[2]||w<Z[1]||w>Z[3])continue;const s=Z[4],st=Z[5],al=s===0||s===2,x=al?u-Z[0]:w-Z[1],L=al?Z[2]-Z[0]+1:Z[3]-Z[1]+1,dp=al?Z[3]-Z[1]:Z[2]-Z[0],z=s===2?Z[3]-w:s===0?w-Z[1]:s===1?Z[2]-u:u-Z[0];
    const nl=Math.max(1,Math.round(L/(st===2?29:st===1?9:8))),sz=L/nl;let i=Math.min(nl-1,Math.floor(x/sz));const a0=Math.round(i*sz),n=Math.round((i+1)*sz)-a0,o=x-a0,q=hash(i,Z[6],3),q2=hash(i,Z[6],5);
    set(RDG,st===2?rdeC(1):COBBLE);const G=RDG;
    if(st===2){// 柏林的石造樓房：22 公尺的簷高
      const h=q<.35?20:22,F=o===0||o===n-1||z===0||z===dp;for(let y=1;y<=h;y++){let b=0;if(F){const f=y<=5?0:(y-6)%4;b=z===0||z===dp?(y===5||y===h-1||y===h?rdeC(0):y<5?(o%4===2&&y<4?(y<4&&o===(n>>1)?DOOR_K:GLASS):SANDSTONE):(o%3===1&&(f===1||f===2)?(hash(o,y,i)<.2?LITW:GLASS):f===3&&o%3===1?rdeC(0):q2<.4?SANDSTONE:q2<.7?CALCITE:rdeC(1))):CALCITE}set(G+y,b)}
      const e=Math.min(z,dp-z,4);if(e<4||true)set(G+h+1+e,q<.5?COPG:KWARA);if(e<4&&e>0)set(G+h+e,q<.5?COPG:KWARA);return true}
    const nf=st===1?2+(q*2.2|0):3+(q*2|0),h=nf*4+(st===1?0:1),mid=(n-1)/2,rf=Math.round(h+(mid-Math.abs(o-mid))*1.25)+1,K=st===1?[BRICK,TERRA,BXCO+12][q2*3|0]:KWARA,F=z===0||z===dp,E=o===0||o===n-1;
    for(let y=1;y<rf;y++){let b=0;if(F){if(st===1)b=rdeTim(o,n,y,q2,z!==0);else{const f=(y-2)%4,c=RDEV[(q*97|0)%8];b=y===1?SBRICK:y<=3?(o===mid|0&&y<4?DOOR_K:o%2===1?GLASS:rdeC(c[0])):f===3?rdeC(0):(o>0&&o<n-1&&o%2===1&&(f===0||f===1))?(hash(o,y,i)<.25?LITW:GLASS):rdeC(c[0])}}else if(E&&y<=h)b=st===1?(y%4===0?BXWD+9:rdeC(0)):rdeC(1);else if(y===h)b=BXWD+1;if(b)set(G+y,b)}
    set(G+rf,K);if(rf>h+1)set(G+rf-1,F?(st===1?BXWD+9:rdeC(0)):K);return true}return false}
/* 地面鋪面：科隆大教堂前的石板廣場、六月十七日大街、巴黎廣場、菩提樹下大街、老街 */
function rdePave(u,w){if(u>=-520&&u<=-165&&w>=-331&&w<=-109)return u%6===0||w%6===0?rdeC(2):hash(Math.floor(u/6),2,Math.floor(w/6))<.12?STONE:rdeC(1);
  if(u>-178&&u<=-150&&w>-420&&w<30)return u>-153?SBRICK:rdeC(1);
  const a=Math.abs(w+220);if(u>251&&u<455&&a<=26)return a<=11?(a===0?(u%6<3?ROADL+1:ROAD):ROAD):a<=13?rdeC(1):a>=24?rdeC(1):a>=18&&a<=22?SAND:GRASS;
  if(u>=455&&u<=487&&a<=70)return(u+w&3)===0?rdeC(2):rdeC(1);
  if(u>=488&&u<=605&&a<=62){if(a>=20&&a<=46&&u>505&&u<590)return a>31&&a<35&&Math.abs(u-547)<4?rdeC(0):GRASS;return(u+(w>>1)&3)===0?rdeC(2):hash(u,3,w)<.2?SBRICK:rdeC(1)}
  if(u>605&&u<=712&&a<=41)return a<=5?SAND:a<=6?rdeC(1):a<=17?(a===12?(u%6<3?ROADL+1:ROAD):ROAD):rdeC(1);
  if(u>=404&&u<=416&&w>=-90&&w<=128||u>=372&&u<=450&&w>=-13&&w<=53)return hash(u,4,w)<.35?SBRICK:COBBLE;
  if(u>=362&&u<=460&&w>-90&&w<128&&(u<366||u>456||w<-86||w>124))return SANDSTONE;
  if(Math.abs(u-410)<=3&&w>-206&&w<=-90)return SANDSTONE;
  return 0}
function rdeCol(u,w,set){const[h,t,rv]=rdeHt(u,w);set(0,BEDROCK);if(t===3){for(let y=1;y<h;y++)set(y,STONE);set(h,SAND);for(let y=h+1;y<RDG;y++)set(y,WATER);return}
  if(rv<2.5&&w<250){for(let y=1;y<=RDG;y++)set(y,SBRICK);return}
  if(t===4){for(let y=1;y<h;y++)set(y,STONE);set(h,hash(u,1,w)<.4?COBBLE:STONE);set(h+1,WATER);if(w>270&&w>596&&w<600)return;if(w>=594&&w<=598)for(let y=h+1;y<=57;y++)set(y,WATER);return}
  let sf=GRASS,sub=DIRT;if(t===1)sf=hash(u,9,w)<.4?SBRICK:COBBLE;else if(w>200&&h>RDG+3){const d=Math.max(Math.abs(rdeHt(u+2,w)[0]-h),Math.abs(rdeHt(u,w+2)[0]-h));if(t===2||d>=4||h>150){sf=sub=h>146+N.a.n2(u/9,w/9)*10?SNOW:N.a.n2(u/11,(w+h*2)/7)>.12?BXCO+1:N.c.n2(u/8,h/5)>0?STONE:CALCITE}}else if(w<250){const q=rdePave(u,w);if(q)sf=q}
  for(let y=1;y<h;y++)set(y,y>h-3?sub:STONE);set(h,sf);if(w<130&&h===RDG&&rdeHouse(u,w,set))return;
  if(sf===GRASS&&h<146){const q=hash(u,51,w);if(q<.05)set(h+1,TALLGRASS);else if(q<.062)set(h+1,[FLOWER_R,FLOWER_Y,WFL+3,WFL][hash(u,52,w)*4|0])}}
/* 樹：阿爾卑斯的針葉林、大街兩旁的椴樹 */
function rdeTrees(u,w,put){if(w<130){const a=Math.abs(w+220);let ok=0;if(u>262&&u<452&&(a===20)&&u%9===0)ok=1;if(u>612&&u<708&&a===3&&u%8===0)ok=1;if(u>-515&&u<-180&&(w===-322||w===-118)&&u%12===0)ok=1;if(u>262&&u<452&&a>30&&a<140&&hash(u,7,w)<.012)ok=2;if(!ok&&hash(u,7,w)<.0022&&rdeRiv(u,w)>30&&!rdePave(u,w)&&!thmNear(rdeT,u,w,4)&&!RDEZ.some(Z=>u>Z[0]-5&&u<Z[2]+5&&w>Z[1]-5&&w<Z[3]+5))ok=2;if(!ok)return;
    if((a===20||ok===1)&&u%27===0&&u>0){for(let y=1;y<=5;y++)put(u,RDG+y,w,LPOST);put(u,RDG+6,w,LHEAD+1);return}const th=ok===2?7+(hash(u,3,w)*5|0):6;for(let y=1;y<=th;y++)put(u,RDG+y,w,LOG,1);const R=ok===2?4:3;for(let a=-R;a<=R;a++)for(let b=-2;b<=R+1;b++)for(let c=-R;c<=R;c++)if((a*a+c*c)/(R*R)+(b-1)*(b-1)/((R+.2)**2)<1.05-hash(u+a,b,w+c)*.25)put(u+a,RDG+th+b,w+c,LEAVES);return}
  const q=hash(u,7,w);if(q>.022)return;if(Math.abs(u-204)<92&&Math.abs(w-440)<31||rdePl(RDEP,u,w)[0]<6||rdePl(RDEQ,u,w)[0]<6||rdePl(RDEJ,u,w)[0]<6)return;const[h,t,rv]=rdeHt(u,w);if(t||rv<5||h>140||h<RDG+2&&q>.004)return;if(Math.abs(rdeHt(u+2,w)[0]-h)>5||Math.abs(rdeHt(u,w+2)[0]-h)>5)return;
  const v=hash(u,3,w),th=9+(v*8|0);for(let y=1;y<=th;y++)put(u,h+y,w,BXWD+8,1);for(let y=3;y<=th+1;y++){const R=y>th?0:Math.max(1,Math.min(3,Math.round((th-y)*.32+((th-y)%2?.9:0))));for(let a=-R;a<=R;a++)for(let c=-R;c<=R;c++)if(Math.abs(a)+Math.abs(c)<R*1.6+.5)put(u+a,h+y,w+c,PINE)}}
/* ---------- 科隆大教堂 ----------
   實際：長 144.5、含側翼寬 86.25、西立面寬 61.5、塔高 157.4、屋脊 61.1、十字交會小尖塔 109、中殿拱頂 43.35、側廊 19.8 公尺
   遊戲：長 145、寬 87、西立面 61、塔高 157、屋脊 61、小尖塔 109、拱頂 44、側廊 20 格 */
const RDCB=[-46,-39,-31,-24,-16,-9,-2,5,21,28,35,43,50],RDCW=[8,15,22,29,36,43];
const rdeBay=(L,v)=>{for(let i=0;i<L.length-1;i++)if(v>=L[i]&&v<=L[i+1]){const s=(v-L[i])/(L[i+1]-L[i]);return[s*2-1,L[i],L[i+1],v===L[i]||v===L[i+1]]}return[0,v,v,false]};
const rdeP1=x=>Math.sqrt(Math.max(0,4-(Math.abs(x)+1)**2))/1.732;
const rdeS=(u,y,w)=>{const q=hash(u>>1,y>>2,w>>1),r=hash(u,y,w);return q<.34?BXCO+2:r<.16?STONE:SBRICK};
function rdeDom(p){const S=(u,y,w,k)=>p(u,y,w,k||rdeS(Math.round(u),y,Math.round(w))),T=(u,y,w,b,m)=>b==='s'?p(u,y,w,rdeS(Math.round(u),y,Math.round(w))):p(u,y,w,b,m);T.box=p.box;T.disc=p.disc;const sb=(a,b,c,d,e,f)=>{for(let y=b;y<=e;y++)for(let w=Math.min(c,f);w<=Math.max(c,f);w++)for(let u=Math.min(a,d);u<=Math.max(a,d);u++)S(u,y,w)};
  const inP=(u,w)=>{const a=Math.abs(w);return u>=-46&&u<=50&&a<=22||u>=-2&&u<=28&&a<=43||u>50&&Math.hypot(u-50,w)<=22.4},inC=(u,w)=>{const a=Math.abs(w);return u>=-71&&u<=50&&a<=8||u>=5&&u<=21&&a<=43||u>50&&Math.hypot(u-50,w)<=8.4};
  const N4=[[1,0],[-1,0],[0,1],[0,-1]],edge=(F,u,w)=>N4.some(([a,c])=>!F(u+a,w+c));
  // 地板、牆、側廊拱頂、中殿高窗、中殿拱頂
  for(let u=-71;u<=73;u++)for(let w=-43;w<=43;w++){const P0=inP(u,w),C=inC(u,w),a=Math.abs(w);if(!P0&&!C)continue;const ap=u>50,d=ap?Math.hypot(u-50,w):0,an=ap?Math.atan2(w,u-50)/Math.PI*7+3.5:0,tr=a>22||a>8&&u>=5&&u<=21;
    p(u,0,w,C?((u>>1)+(w>>1)&1?BXCO+1:u>28?((u+w)%5===0?BXCO+4:BXCO):SBRICK):(u+w)%4===0?BXCO+2:BXCO+1);
    const o=P0&&edge(inP,u,w),i2=P0&&!o&&N4.some(([x,z])=>edge(inP,u+x,w+z)||!inP(u+x,w+z)),bu=rdeBay(RDCB,u),bw=rdeBay(RDCW,a),xa=ap?(an-Math.floor(an))*2-1:tr?(u>=5&&u<=21&&a>40?(u-13)/8:bw[0]):bu[0];
    if((o||i2)&&!(u<-44&&a<=30)){for(let y=1;y<=22;y++)S(u,y,w);if(o)for(let y=23;y<=24;y++)y===24||(u+w&1)?S(u,y,w,BXCO+2):0}
    if(C){const ce=ap?d>7.4:edge(inC,u,w);if(ce&&u>-46){// 高窗牆：下面是拱廊，中間是三層拱廊，上面 17 公尺高的彩色窗
        const wx=ap?Math.abs(xa):Math.abs(xa),op=u<=50&&u>=5&&u<=21&&a<=8,end=a===43;if(!op&&!end){const ar=11+7*rdeP1(xa);for(let y=1;y<=46;y++){let k=0;if(y<ar)continue;else if(y>=20&&y<=24)k=y===20||y===24||wx>.85?'s':(ap?Math.round(an*7):u+w)%2===0?'s':BXCO+3;else if(y>=26&&y<=43&&wx<.72&&(y<37||(y-37)/6<rdeP1(wx/.72))){const m=wx<.08||Math.abs(wx-.42)<.06||y>=37&&Math.abs(Math.hypot(wx*3.4,(y-38.5))-2)<.45;k=m?'s':rdeSg(ap?Math.round(an*7):u+w,y)}else k='s';T(u,y,w,k)}}else if(op){for(let y=45;y<=46;y++)S(u,y,w)}}
      // 交叉肋拱頂
      const cu=u>=5&&u<=21&&a>8,xw=cu?(u-13)/8:ap?d/8:w/8,xl=cu?bw[0]:ap?1:u<-46?((u+71)%8)/4-1:u>5&&u<21?(u-13)/8:bu[0],V=Math.max(rdeP1(xw),ap?0:rdeP1(xl)),vy=Math.round(32+12*V),rib=!ap&&Math.abs(Math.abs(xw)-Math.abs(xl))<.13||Math.abs(xl)>.97;if(!(ce&&u>-46&&!(u>=5&&u<=21&&a<=8))||a===43)for(let y=vy;y<=Math.min(46,vy+(rib?0:0)+2);y++)p(u,y,w,rib?rdeC(1):rdeC(0));if(rib)p(u,vy-1,w,SANDSTONE)}
    else if(!o&&!i2){const xw=ap?((d-8)%7)/3.5-1:tr?(u<13?rdeBay([-2,5],u)[0]:rdeBay([21,28],u)[0]):rdeBay([8,15,22],a)[0],xl=ap?xa:tr?bw[0]:bu[0],V=Math.max(rdeP1(xw),rdeP1(xl)),vy=Math.round(12+7*V),rib=Math.abs(Math.abs(xw)-Math.abs(xl))<.16;for(let y=vy;y<=Math.min(21,vy+1);y++)p(u,y,w,rib?SANDSTONE:rdeC(0));p(u,21,w,rdeC(2));p(u,22,w,(u+w)%6===0?rdeC(3):KWARA)}
    // 屋頂：山脊高 61
    if(C&&u>-47){const r=ap?d:u>=5&&u<=21&&a>8?Math.abs(u-13):u>=5&&u<=21?Math.min(a,Math.abs(u-13)):a,hy=q=>Math.round(61-q*1.68);for(let y=Math.max(46,hy(r+1)+1);y<=hy(r);y++)p(u,y,w,(ap?Math.round(an*4):u+w)%8===0?rdeC(2):KWARA);if(r===0&&(u+w&1))p(u,62,w,rdeC(2))}}
  // 柱子：成束的圓柱
  const col=(u,w,h,r=1)=>{for(let y=1;y<=h;y++){p(u,y,w,SBRICK);for(const[a,c]of N4)p(u+a*r,y,w+c*r,y===1||y===h?rdeC(1):y%9===0?rdeC(2):STONE);if(y<3||y>h-2)for(const a of[-1,1])for(const c of[-1,1])p(u+a,y,w+c,rdeC(1))}};
  for(const s of[-1,1]){for(const u of RDCB){if(u>5&&u<21)continue;col(u,s*8,14);if(u<5||u>21){for(let y=15;y<=33;y++)p(u,y,s*7,rdeC(1))}if(u!==5&&u!==21)col(u,s*15,12)}for(const w of RDCW.slice(1,5))for(const u of[5,21])col(u,s*w,12);for(const u of[5,21])for(let y=1;y<=34;y++)for(const[a,c]of[[0,0],...N4])p(u+a,y,s*8+c,a||c?rdeC(1):SBRICK)}
  for(let k=1;k<7;k++){const t=(k/7-.5)*Math.PI;col(Math.round(50+Math.cos(t)*8),Math.round(Math.sin(t)*8),14);col(Math.round(50+Math.cos(t)*15),Math.round(Math.sin(t)*15),12);// 十二使徒像
  }for(const u of[28,35,43])for(const s of[-1,1]){p.box(u,8,s*6,u,10,s*6,rdeC(4));p(u,11,s*6,rdeC(12));p(u,12,s*6,GOLDL);p(u,7,s*6,GOLDL)}
  // 側廊外牆的窗、扶壁與飛扶壁
  const pier=(u,w,su,sw,h)=>{for(let y=1;y<=h;y++)for(let i=0;i<(y<14?4:3);i++)for(let j=-1;j<=1;j++)S(u+su*i+(su?0:j),y,w+sw*i+(sw?0:j));rdePin(p,u+su,h+1,w+sw,12,rdeC(2))},
   fly=(u,w,su,sw)=>{for(const[y0,x0]of[[41,1],[31,1]])for(let i=x0;i<=14;i++){const y=y0-Math.round(i*.62),b=i%7,g=Math.round(Math.sin(Math.min(1,b/7)*Math.PI)*0);for(let j=0;j<=2;j++)S(u+su*i,y-j-g,w+sw*i,j===2?BXCO+2:0);if(i%2===0)S(u+su*i,y+1,w+sw*i,BXCO+2)}
     for(let y=20;y<=39;y++){S(u+su*7,y,w+sw*7);S(u+su*8,y,w+sw*8);S(u+su*7+(su?0:1),y,w+sw*7+(sw?0:1));S(u+su*7-(su?0:1),y,w+sw*7-(sw?0:1))}rdePin(p,u+su*7,40,w+sw*7,11,rdeC(2))};
  for(const s of[-1,1]){const F=rdeF(T,0,s*22,s<0?0:2);for(let i=0;i<RDCB.length-1;i++){const a=RDCB[i],b=RDCB[i+1];if(a>=-2&&b<=28)continue;rdeWin(F,Math.round((a+b)/2),2,4,13,'s',{gb:9,k2:BXCO+1,dp:1})}
    for(const u of RDCB){if(u>-2&&u<28)continue;if(u>-46){pier(u,s*23,0,s,31);fly(u,s*8,0,s)}}
    // 側翼的側面
    for(const[U,d]of[[-2,3],[28,1]]){const H=rdeF(T,U,0,d);for(let i=2;i<RDCW.length-1;i++)rdeWin(H,s*Math.round((RDCW[i]+RDCW[i+1])/2),2,4,13,'s',{gb:9,k2:BXCO+1});for(const w of[29,36,43]){const su=d===1?1:-1;pier(U+su,s*w,su,0,w===43?34:31);for(const y0 of[41,31])for(let k=1;k<=7;k++)for(let j=0;j<3;j++)S((U<0?5:21)+su*k,y0-Math.round(k*.7)-j,s*w)}}
    // 南北立面：大門、六扇拼成的大窗、山牆
    const H=rdeF(T,13,s*43,s<0?0:2);for(let x=-8;x<=8;x++)for(let y=1;y<=61;y++){if(y>46&&Math.abs(x)>(61-y)/1.68+1)continue;for(let q=0;q<2;q++)H(x,y,-q,'s')}
    const RG=(a,y)=>[SGLASS,SGLASS+1,SGLASS+2,SGLASS+3,SGLASS+1,SGLASS+2][hash(a,y,s*3)*6|0];rdeWin(H,0,5,21,34,'s',{g:s>0?RG:null,gb:15,k2:BXCO+1});rdeWin(H,0,2,48,51,'s',{});
    for(const x of[-9,9]){for(let y=1;y<=50;y++)for(let j=-1;j<=1;j++)for(let q=0;q<3;q++)H(x+j,y,q,'s');const uu=13+x;rdePin(p,uu,51,s*44,18,rdeC(2),1)}for(let i=0;i<=3;i++)for(let y=1;y<=18;y++){const R=5-i,yy=y<=10?R:Math.round(rdeA(R,y-10));for(let x=-8;x<=8;x++)H(x,y,2-i+0,Math.abs(x)<=yy&&yy>=0?AIR:'s')}
    for(let x=-2;x<=2;x++)for(let y=1;y<=16;y++)H(x,y,-1,y<=6?(x===0?'s':AIR):y<=10+rdeA(2,y-10)*2||y<13?(y===7?BXCO+1:hash(x,y,5)<.5?BXCO+1:SANDSTONE):'s');for(let x=-2;x<=2;x++)for(let y=1;y<=6;y++)H(x,y,-2,x===0?'s':AIR);for(let t=0;t<=9;t++){const x=9-t;H(x,18+t-3,3,BXCO+2);H(-x,18+t-3,3,BXCO+2)}for(let x=-1;x<=1;x++)for(let y=1;y<=60;y++)if(y>62)H(x,y,0,'s');for(let i=1;i<=3;i++)H(0,61+i,0,BXCO+1);
    for(const[x,r]of[[-12,2],[12,2]])rdeWin(H,x,r,4,13,'s',{gb:9,k2:BXCO+1})}
  // 東端：七座放射狀禮拜堂的窗、扶壁、雙層飛扶壁
  for(let k=0;k<7;k++){const t=((k+.5)/7-.5)*Math.PI,cu=Math.cos(t),cw=Math.sin(t);for(let x=-2;x<=2;x++)for(let y=4;y<=17;y++){const h=y<=13?2:Math.round(rdeA(2,y-13));if(Math.abs(x)>h)continue;for(let q=20.4;q<=23.4;q+=.5){const U=50+cu*q-cw*x,W=cw*q+cu*x;p(U,y,W,q<21.4?(x===0?SBRICK:rdeSg(x+k*5,y)):AIR)}}for(let i=0;i<=9;i++){const x=4*(1-i/9);for(const g of[-1,1])S(50+cu*23.2-cw*x*g,14+i,cw*23.2+cu*x*g,BXCO+2)}rdePin(p,Math.round(50+cu*23),23,Math.round(cw*23),4,rdeC(1),0)}
  for(let k=0;k<=7;k++){const t=(k/7-.5)*Math.PI,cu=Math.cos(t),cw=Math.sin(t);if(k>0&&k<7){for(let y=1;y<=31;y++)for(let q=22;q<=25;q+=.6)for(const j of[-.7,0,.7])S(50+cu*q-cw*j,y,cw*q+cu*j);rdePin(p,Math.round(50+cu*24),32,Math.round(cw*24),12,rdeC(2));for(const y0 of[41,31])for(let q=9;q<=23;q+=.5)for(let j=0;j<3;j++)S(50+cu*q,y0-Math.round((q-8)*.62)-j,cw*q);for(let y=20;y<=39;y++)for(let q=15;q<=16;q++)S(50+cu*q,y,cw*q);rdePin(p,Math.round(50+cu*15.5),40,Math.round(cw*15.5),11,rdeC(2),0)}}
  // 中殿屋簷的欄杆與小尖塔
  for(const s of[-1,1])for(let u=-46;u<=50;u++){if(u>=5&&u<=21)continue;S(u,47,s*9,BXCO+2);if(u&1)S(u,48,s*9,BXCO+2);if(RDCB.includes(u))rdePin(p,u,47,s*9,8,rdeC(2),0)}
  // 十字交會的小尖塔（109 公尺）
  for(let y=58;y<=76;y++){for(let a=-4;a<=4;a++)for(let c=-4;c<=4;c++){const o=rdeO(a,c);if(o<=4&&o>2.9)p(13+a,y,c,y%9===4||Math.abs(a)===4&&Math.abs(c)<1||Math.abs(c)===4&&Math.abs(a)<1||Math.abs(a)===3&&Math.abs(c)===3?rdeC(2):y>62&&y%9<4?AIR:BASALT)}}for(let y=77;y<=106;y++){const r=4*(1-(y-77)/30);for(let a=-4;a<=4;a++)for(let c=-4;c<=4;c++)if(rdeO(a,c)<=r)p(13+a,y,c,y%6===0?rdeC(2):KWARA)}for(const[a,c]of N4)rdePin(p,13+a*4,77,c*4,9,rdeC(2),0);p.box(13,106,0,13,109,0,GOLDL);
  // 西立面中央：正門、大窗、山牆
  {const H=rdeF(T,-72,0,3);for(let x=-6;x<=6;x++)for(let y=1;y<=64;y++){if(y>46&&Math.abs(x)>(64-y)*.36+.5)continue;for(let q=0;q<3;q++)H(x,y,-q,'s')}rdeWin(H,0,4,24,37,'s',{gb:14,k2:BXCO+1,dp:2});rdeWin(H,0,1,49,53,'s',{});rdePor(H,0,5,14,12);for(let x=-6;x<=6;x++){H(x,22,1,BXCO+2);if(x&1)H(x,23,1,BXCO+2);H(x,46,1,BXCO+2)}}
  for(const s of[-1,1])rdeDomT(p,T,S,s);
  // 塔樓底層通往中殿和側廊
  for(const s of[-1,1]){for(let u=-67;u<=-49;u++)for(let y=1;y<=16;y++)for(let w=6;w<=9;w++){const x=(u+58)/9;if(y<11+6*rdeP1(x)&&Math.abs(x)<.9)p(u,y,s*w,AIR)}for(let w=11;w<=26;w++)for(let y=1;y<=16;y++)for(let u=-49;u<=-44;u++){const x=(w-18.5)/8;if(y<11+6*rdeP1(x)&&Math.abs(x)<.9)p(u,y,s*w,AIR)}}
  // 室內：長椅、聖壇、三王聖龕、管風琴、燭台
  for(let u=-40;u<=-6;u+=2)for(const s of[-1,1])for(let w=2;w<=5;w++)p(u,1,s*w,BXWD+10,1);p.box(8,0,-6,50,0,6,BXCO);p.box(26,1,-5,48,1,5,BXCO+1);p.box(25,1,-5,25,1,5,BXST+10,0);p.box(33,2,-2,35,2,2,BASALT);p.box(33,3,-2,35,3,2,BXCO);for(const w of[-2,2])p(34,4,w,LANTERN);
  p.box(44,2,-1,47,2,1,BXCO+3);p.box(44,3,-1,47,4,1,GOLDL);p.box(44,5,0,47,5,0,GOLDL);for(const u of[43,48])for(const w of[-2,2])p.box(u,2,w,u,4,w,BXPN+1);for(const s of[-1,1])for(let u=27;u<=31;u++){p(u,2,s*5,BXWD+9);p(u,3,s*5,BXWD+9)}
  p.box(-20,20,-7,-12,20,-4,BXWD+9);for(let u=-20;u<=-12;u++){const h=26+Math.round(Math.abs(u+16)*1.3);for(let y=21;y<=h;y++)p(u,y,-6,y===h?GOLDL:u%2?BXCO+1:IRONBLK);p(u,21,-4,BXWD+9)}for(let y=22;y<=33;y++)for(const u of[-21,-11])p(u,y,-6,BXWD+9);
  for(const u of[-35,-20,-5,32,46])for(const w of[-5,5]){p.box(u,27,w,u,34,w,CHAIN);p(u,26,w,LANTERN)}for(const u of[-42,-27,-12,40])for(const s of[-1,1])for(const w of[11,18]){p(u,11,s*w,LANTERN);p(u,12,s*w,CHAIN)}for(const u of[10,16])for(const s of[-1,1])for(const w of[14,26,36]){p.box(u,24,s*w,u,34,s*w,CHAIN);p(u,23,s*w,LANTERN)}
  for(let i=0;i<RDCB.length-1;i++){const m=Math.round((RDCB[i]+RDCB[i+1])/2);p(m,43,0,SEALAN);if(m>5&&m<21)continue;for(const x of[-1,1]){p(m,22,x*9,SEALAN);p(m,17,x*11,LANTERN);p(m,17,x*18,LANTERN);p(RDCB[i],12,x*6,LANTERN);p(RDCB[i],25,x*6,LANTERN)}}
  p.chest(46,2,3,5,2);p.chest(-60,1,24,4,1);p.chest(-6,1,-20,5,1);
  // 廣場邊的塔尖十字花複製品（實物高 9.5 公尺，就放在西南角的廣場上）
  p.box(-88,1,34,-86,2,36,rdeC(1));p.box(-87,3,35,-87,11,35,SBRICK);for(const[y,r]of[[5,2],[9,1]])for(const[a,c]of N4){p.box(Math.min(-87,-87+a*r),y,Math.min(35,35+c*r),Math.max(-87,-87+a*r),y,Math.max(35,35+c*r),SBRICK);p(-87+a*r,y+1,35+c*r,rdeC(2))}
  for(let u=-94;u<=-70;u+=8)for(const s of[-1,1]){const w=s*(40);if(Math.hypot(u,w)<92){p.box(u,1,w,u,4,w,LPOST);p(u,5,w,LHEAD+1)}}}
/* 層層內縮的大門：半寬 r、拱腳 ys、拱頂上是山形飾 */
function rdePor(H,x0,r,ys,gb){for(let i=0;i<4;i++){const R=r-i;for(let y=1;y<=ys+rdeTop(r)+1;y++){const h=y<=ys-i?R:Math.round(rdeA(R,y-ys+i));if(h<0||y>ys-i&&rdeA(R,y-ys+i)<=0)continue;for(let x=-h;x<=h;x++)H(x0+x,y,1-i,Math.abs(x)===h&&i<3?(y>4&&y<9&&i<2?(y===8?SANDSTONE:BXCO+1):'s'):AIR)}}
  const R=r-3;for(let y=1;y<=ys+4;y++)for(let x=-R;x<=R;x++)for(let q=2;q<4;q++)H(x0+x,y,-q,y<=6?AIR:y===7?BXCO+2:hash(x,y,q)<.55?BXCO+1:SANDSTONE);for(let t=0;t<=gb;t++){const x=Math.round((r+1.5)*(1-t/gb));for(const g of[-1,1]){H(x0+g*x,ys+t,2,BXCO+2);if(t%3===0)H(x0+g*(x+1),ys+t,2,BXCO+1)}}H(x0,ys+gb+1,2,BXCO+1)}
/* 西塔：四方塔身三層、八角層、鏤空的石頭尖頂。s=1 是南塔，裡面有光柱能上到 97 公尺的觀景層 */
function rdeDomT(p,T,S,s){const CU=-59,CW=s*18;
  const ST=[[1,21,12,3],[22,45,12,2],[46,70,11,1]];
  for(const[y0,y1,R,D]of ST){for(let y=y0;y<=y1;y++)for(let a=-R;a<=R;a++)for(let c=-R;c<=R;c++){const m=Math.max(Math.abs(a),Math.abs(c));if(m<R-1)continue;S(CU+a,y,CW+c)}
    for(const d of[0,1,2,3]){if(y0===1&&(d===1||d===(s>0?0:2)))continue;const F=rdeF(T,CU,CW,d);for(let y=y0;y<=y1;y++)for(const b of[-R,0,R])for(let j=-1;j<=1;j++){const k=b+j;if(Math.abs(k)>R+0)continue;for(let q=1;q<=D;q++)if(!(y>y1-3&&q===D))F(k,y,R+q,j===0?'s':q===D?(y%4===0?BXCO+1:'s'):'s')}
      const w0=y0===1?(d===3?16:5):y0+3,ys=y1-6;for(const x of[-6,6]){if(!(y0===1&&d===3))rdeWin((a,y,q,b,m)=>F(a,y,R+q,b,m),x,2,w0,ys,'s',{gb:7,k2:BXCO+1,g:y0>=46?BXPN:null});for(const e of[-3,3])for(let y=w0;y<=ys;y++)F(x+e,y,R+1,y%5===0?BXCO+1:'s')}
      for(let a=-R-1;a<=R+1;a++){F(a,y1,R+1,BXCO+2);if(a&1)F(a,y1+1,R+1,BXCO+2)}for(const b of[-R,0,R])rdePinF(F,b,y1-1,R+D,y0===46?16:13)}}
  // 西面的側門
  rdePor((a,y,q,b,m)=>rdeF(T,CU,CW,3)(a,y,12+q,b,m),0,4,10,11);
  // 八角層（70～97）
  for(let y=71;y<=98;y++)for(let a=-10;a<=10;a++)for(let c=-10;c<=10;c++){const o=rdeO(a,c);if(o>10||o<=8.6)continue;const dg=(Math.abs(a)+Math.abs(c))*.7071>=Math.max(Math.abs(a),Math.abs(c)),t=dg?(Math.abs(a)-Math.abs(c))*.7071:Math.abs(a)>Math.abs(c)?c:a,h=y<89?2:Math.round(rdeA(2,y-89));if(y>=74&&y<=92&&Math.abs(t)<=h&&h>=0){if(Math.abs(t)<.6&&y<89&&o>9)p(CU+a,y,CW+c,SBRICK);continue}S(CU+a,y,CW+c)}
  for(let k=0;k<8;k++){const t=k*Math.PI/4,cu=Math.cos(t),cw=Math.sin(t);for(let i=0;i<=11;i++){const x=4.2*(1-i/11);for(const g of[-1,1])S(CU+cu*10.6-cw*x*g,90+i,CW+cw*10.6+cu*x*g,BXCO+2)}for(const g of[1]){const t2=t+Math.PI/8;for(let y=71;y<=99;y++)S(CU+Math.cos(t2)*11,y,CW+Math.sin(t2)*11);rdePin(p,Math.round(CU+Math.cos(t2)*11),99,Math.round(CW+Math.sin(t2)*11),9,rdeC(2),0)}}
  for(const a of[-1,1])for(const c of[-1,1]){const u=CU+a*10,w=CW+c*10;for(let y=71;y<=84;y++)for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const m=Math.max(Math.abs(i),Math.abs(j));if(m===2&&(Math.abs(i)===Math.abs(j)||y%7<2))S(u+i,y,w+j)}rdePin(p,u,84,w,20,rdeC(2),2)}
  // 鏤空尖頂（97～157）
  for(let y=99;y<=150;y++){const r=9*(1-(y-99)/54)+.2;for(let a=-10;a<=10;a++)for(let c=-10;c<=10;c++){const o=rdeO(a,c);if(o>r||o<=r-1.25)continue;const an=Math.atan2(c,a)/Math.PI*4,v=Math.abs(an-.5-Math.floor(an-.5)-.5),e=(.5-v)*r*.785;const f=(y-99)%7;if(r<2.4||e<.75||f===0||f===3&&v<.12||(f===2||f===4||f===1||f===5)&&Math.abs(v-(.12+Math.abs(f-3)*.1))<.055)p(CU+a,y,CW+c,f===0?rdeC(2):rdeS(CU+a,y,CW+c))}
    if(y%4===0&&r>1.4)for(let k=0;k<8;k++){const t=(k+.5)*Math.PI/4;p(CU+Math.cos(t)*(r+.9),y,CW+Math.sin(t)*(r+.9),rdeC(1))}}
  for(let y=150;y<=157;y++)S(CU,y,CW);for(const[y,r]of[[151,2],[155,1]])for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])for(let i=1;i<=r;i++){S(CU+a*i,y,CW+c*i,BXCO+2);if(i===r)S(CU+a*i,y+1,CW+c*i,BXCO+1)}
  // 樓板
  for(const y of[21,45,70,97])for(let a=-11;a<=11;a++)for(let c=-11;c<=11;c++){const R=y===97?8.6:y===70?9:y===45?10:10;if(y===97?rdeO(a,c)<=R:Math.max(Math.abs(a),Math.abs(c))<=R)p(CU+a,y,CW+c,y===21?rdeC(1):BXWD+9)}
  p(CU,20,CW,LANTERN);if(s<0)return;
  // 南塔：聖彼得大鐘（24 噸、口徑 3.2 公尺）、升降光柱
  for(let y=0;y<=9;y++){const r=y<2?3.2:y<6?2.4:y<8?1.8:1;p.disc(CU+4,51+y,CW,r,CU1,y>7?-1:r-1)}p.box(CU-8,61,CW-1,CU+10,62,CW+1,BXWD+8);for(const u of[-8,9])for(const c of[-5,5])p.box(CU+u,46,CW+c,CU+u,62,CW+c,BXWD+8);for(const c of[-5,5])p.box(CU-8,62,CW+c,CU+10,62,CW+c,BXWD+8);
  const L=CU-6;p.box(L-1,0,CW-1,L+1,0,CW+1,GOLDL);p.box(L,1,CW,L,98,CW,GLIFT);p.box(L,61,CW-1,L,62,CW+1,AIR);p.box(L,61,CW,L,62,CW,GLIFT);p.chest(CU,98,CW+5,4,2);for(let a=-7;a<=7;a+=7)for(const c of[-7,7])p(CU+a*.6|0,103,CW+(c*.6|0),AIR);p(CU+2,98,CW+2,LANTERN);p(CU+3,46,CW+6,LANTERN)}
function rdePinF(F,a,y,d,h){for(let i=0;i<h;i++){const r=i<h*.45?1:0;for(let x=-r;x<=r;x++)for(let q=-r;q<=0;q++)F(a+x,y+i,d+q,'s');if(i===Math.round(h*.6)||i===Math.round(h*.8)){F(a-1,y+i,d,BXCO+1);F(a+1,y+i,d,BXCO+1);F(a,y+i,d+1,BXCO+1)}}}
/* ---------- 共用的房屋零件 ---------- */
/* 山形屋頂：ax=0 屋脊沿 u，ax=1 屋脊沿 w；兩端是山牆，stp 是階梯狀山牆 */
function rdeGab(p,u0,w0,u1,w1,y,sl,k,ax,wall,stp){const A=ax?u0:w0,B=ax?u1:w1,L0=ax?w0:u0,L1=ax?w1:u1,m=(A+B)/2,hf=(B-A)/2,hy=d=>y+Math.round((hf-d)*sl);for(let v=A-1;v<=B+1;v++){const d=Math.abs(v-m),t=hy(d),b=d>=hf?t:Math.max(y,hy(d+1)+1);for(let l=L0;l<=L1;l++){const e=l===L0||l===L1;for(let q=Math.min(b,t);q<=t;q++)ax?p(v,q,l,k):p(l,q,v,k);if(e&&d<=hf){const h=stp?y+Math.round((hf-Math.floor(d/2)*2)*sl)+2:t;for(let q=y;q<=(stp?h:t);q++)ax?p(v,q,l,wall):p(l,q,v,wall)}}}}
/* 圓拱雙扇窗的石牆：樓層高 fh */
const rdeStW=(K,C,gl)=>(a,y,n,fh=6)=>{const f=y%fh,o=((a%5)+5)%5,e=Math.abs(a)>=n-1;if(f===fh-1)return C;if(e)return K;if((o===1||o===3)&&f>=1&&f<=3)return gl(a,y);if(f===4&&(o>=1&&o<=3))return C;if(o===2&&f>=1&&f<=3)return C;return K};
const rdeGl=(a,y)=>hash(a,y,9)<.18?LITW:GLASS;
/* ---------- 新天鵝堡 ----------
   實際：最高塔約 65 公尺（從北側底部算）、全長約 150 公尺、宮殿樓五層、王座廳 20×12×15 公尺、歌手廳 27×10 公尺；山崖高出峽谷約 90 公尺
   遊戲：塔尖 65、全長 157、王座廳 20×13×15、歌手廳 27×17、崖頂高出山谷 87 格 */
const rdeW=(u,y,w)=>hash(u>>1,y,w>>1)<.16?BXCO:CALCITE;
function rdeNeu(p){const K=CALCITE,C=BXCO+1,R=KWARA,Y=SANDSTONE,wf=rdeStW(K,C,rdeGl);
  const shell=(u0,w0,u1,w1,y0,y1,f,fy=0)=>{for(let y=y0;y<=y1;y++){for(let u=u0;u<=u1;u++)for(const w of[w0,w1])p(u,y,w,f(u-Math.round((u0+u1)/2),y-fy,(u1-u0)/2));for(let w=w0+1;w<w1;w++)for(const u of[u0,u1])p(u,y,w,f(w-Math.round((w0+w1)/2),y-fy,(w1-w0)/2))}},base=(u0,w0,u1,w1,y1,d=16)=>{for(let y=-d;y<=y1;y++){for(let u=u0;u<=u1;u++)for(const w of[w0,w1])p(u,y,w,y===y1?C:rdeW(u,y,w));for(let w=w0;w<=w1;w++)for(const u of[u0,u1])p(u,y,w,y===y1?C:rdeW(u,y,w))}},floor=(u0,w0,u1,w1,y,k)=>p.box(u0,y,w0,u1,y,w1,k);
  // 上中庭的平台（高 4）、下中庭鋪面
  floor(-26,-22,64,22,0,SBRICK);for(let u=-26;u<=64;u++)for(let w=-22;w<=22;w++)p(u,0,w,(u+w)%7===0||(u-w)%7===0?rdeC(1):SBRICK);p.box(-26,1,-11,13,4,7,SBRICK);p.box(-26,4,-11,13,4,7,rdeC(1));for(let u=-26;u<=13;u++)for(let w=-11;w<=7;w++)if((u+w)%6===0||(u-w)%6===0)p(u,4,w,SBRICK);
  for(let i=0;i<4;i++)p.box(14+i,1,-4,14+i,3-i,2,rdeC(1));for(let w=-11;w<=7;w++)if(w<-4||w>2)p(13,5,w,BXWA+3);for(const w of[-5,3]){p.box(14,1,w,18,1,w,Y);p(13,6,w,LANTERN);}
  // 宮殿樓
  base(-78,-11,-26,11,4);shell(-78,-11,-26,11,5,30,wf,4);for(const y of[4,10,16,22])floor(-77,-10,-27,10,y,y===4?rdeC(1):BXWD+9);
  rdeGab(p,-78,-11,-26,11,31,1.5,R,0,K);for(const s of[-1,1])for(let u=-78;u<=-26;u+=2)p(u,30,s*12,C);
  // 老虎窗
  for(let u=-70;u<=-34;u+=9)for(const s of[-1,1]){p.box(u-1,33,s*9,u+1,36,s*9,K);p(u,34,s*9,GLASS);p(u,35,s*9,GLASS);p.box(u-1,33,s*8,u+1,36,s*7,AIR);p.box(u-2,37,Math.min(s*9,s*6),u+2,37,Math.max(s*9,s*6),R);p.box(u-1,38,Math.min(s*9,s*6),u+1,38,Math.max(s*9,s*6),R);p.box(u,39,Math.min(s*9,s*6),u,39,Math.max(s*9,s*6),R)}
  // 山牆：東面有溼壁畫和獅子，西面有騎士像與兩層陽台
  for(const[u,s]of[[-26,1],[-78,-1]]){for(const w of[-3,0,3])for(let y=33;y<=38;y++)if(y<37||w===0)p(u,y,w,y===33?C:GLASS);for(let y=0;y<4;y++)p(u,48+y,0,y<1?C:GOLDL);p(u,41,0,GLASS);p(u,42,0,GLASS)}
  p.box(-25,48,0,-24,49,0,GOLDL);p(-24,50,0,GOLDL);const FR=['..aaa..','.abcba.','.acdca.','.abdba.','.acbca.','.aaaaa.'];for(const w of[-7,7])ncPic(p,w-3,17,-26,FR,{a:GOLDL,b:BXCO+4,c:BXCO+9,d:BXCO+6},1);
  for(const y of[16,22]){p.box(-83,y,-6,-79,y,6,C);for(let w=-6;w<=6;w++){p(-83,y+1,w,BXWA+3);p(-83,y+6,w,C)}for(const s of[-6,6])for(let u=-83;u<=-79;u++)p(u,y+1,s,BXWA+3);for(const w of[-6,-3,0,3,6])for(let q=1;q<=5;q++)p(-83,y+q,w,q===1||q===5?C:rdeC(0));p.box(-78,y+1,-1,-78,y+3,1,AIR)}p.box(-83,28,-6,-79,28,6,R);p.box(-83,29,-5,-80,29,5,R);for(const w of[-6,-3,0,3,6])for(let i=0;i<4;i++)p.box(-79-i,12+i,w,-79,12+i,w,C);
  // 西側與南側的圓角塔
  const tur=(u,w,y0,y1,r,h,cor=4)=>{for(let i=0;i<cor;i++)p.disc(u,y0-cor+i,w,r*(i+1)/(cor+1),K);rdeTub(p,u,y0,y1,w,r,(a,c,y)=>{const f=y%6,t=Math.round(Math.atan2(c,a)*3);return y===y1||y===y1-6?C:f>1&&f<4&&t%2===0?rdeGl(t,y):K});p.disc(u,y0,w,r-1,C);p.disc(u,y1+1,w,r+1,C);rdeCone(p,u,y1+2,w,r+1,h,R);p.box(u,y1+h+2,w,u,y1+h+4,w,GOLDL)};
  tur(-78,-11,20,33,2.6,11);tur(-78,11,20,33,2.6,11);tur(-26,11,16,35,2.8,12);
  // 南塔：宮殿樓東南的細塔
  // 主塔（北側樓梯塔）：方座、圓身、出挑的觀景環
  {const U=-34,W=-15;base(U-5,W-5,U+5,W+5,4,26);shell(U-5,W-5,U+5,W+5,5,31,(a,y,n)=>Math.abs(a)>=n-0?C:a===0&&y%6>1&&y%6<4?GLASS:y%6===5?C:K,4);for(const s of[-1,1])for(const t of[-1,1])rdePin(p,U+s*5,32,W+t*5,5,C,0);rdeTub(p,U,32,48,W,4.6,(a,c,y)=>y%8===0?C:y%8>3&&y%8<7&&(a===0||c===0)?GLASS:K);for(let i=0;i<3;i++)p.disc(U,46+i,W,5+i*.7,(a,c)=>Math.round(Math.atan2(c,a)*5)%2===0||i===2?C:K,4);p.disc(U,48,W,6.6,C);for(let y=49;y<=50;y++)p.disc(U,y,W,6.6,(a,c)=>y===49||(a+c&1)?K:AIR,5.6);
   rdeTub(p,U,49,55,W,3.4,(a,c,y)=>y===55?C:(a===0||c===0)&&y<53&&y>50?GLASS:K);p.box(U+2,49,W,U+4,51,W,AIR);p.disc(U,56,W,4.2,C);rdeCone(p,U,57,W,4.2,7,R);p.box(U,64,W,U,65,W,GOLDL);const T1=(a,b)=>rdeCone(p,a,53,b,1.6,6,R);
   // 掛在塔身旁邊的小塔
   for(let i=0;i<3;i++)p.disc(U-4,40+i,W+3,.8+i*.5,K);rdeTub(p,U-4,43,51,W+3,1.8,(a,c,y)=>y%4===1&&(a===0||c===0)?GLASS:K);T1(U-4,W+3);
   for(const y of[4,10,16,22]){p.box(U-3,y,W-3,U+3,y,W+3,C);p.box(U-1,y+1,W+4,U+1,y+3,-10,AIR);p.box(U-1,y,W+4,U+1,y,-10,C)}for(const y of[30,40])p.disc(U,y,W,3.4,C);p.box(U,5,W-2,U,49,W-2,GLIFT);p(U,48,W,LANTERN);p.disc(U,48,W,2.4,C);p(U,48,W-2,GLIFT);p(U+2,9,W-3,LANTERN);p.chest(U-2,49,W,1,2)}
  // 宮殿樓南面的塔
  {const U=-52,W=12;p.box(U-4,-14,W-1,U+4,30,W+2,K);for(let y=5;y<=30;y++)for(let a=-4;a<=4;a++)p(U+a,y,W+2,wf(a,y-4,5));p.box(U-3,5,W-1,U+3,30,W+1,AIR);for(const y of[4,10,16,22,30])p.box(U-3,y,W-1,U+3,y,W+1,C);for(const y of[4,10,16,22])p.box(U-2,y+1,11,U+2,y+3,11,AIR);rdeGab(p,U-4,W-2,U+4,W+2,31,1.6,R,1,K)}
  // 往宮殿樓的大門
  p.box(-26,5,-2,-26,8,2,AIR);p.box(-26,5,-3,-26,9,-3,C);p.box(-26,5,3,-26,9,3,C);p.box(-26,9,-3,-26,9,3,C);p.box(-25,4,-3,-23,4,3,C);
  // 底層：玄關與廊柱
  for(let u=-72;u<=-32;u+=8)for(const w of[-4,4]){p.box(u,5,w,u,9,w,BXCO+4);p(u,5,w,GOLDL);p(u,9,w,GOLDL);p(u+4,9,w,LANTERN)}p.box(-74,5,-9,-74,7,-4,BOOKSH);p.box(-60,5,8,-50,5,9,BXWD+9);p.box(-74,11,-9,-66,13,-9,BOOKSH);for(let u=-70;u<=-32;u+=6)for(const w of[-5,5])p(u,15,w,LANTERN);for(let u=-66;u<=-36;u+=10)p(u,11,0,DTAB);
  // 三樓：國王的起居室和臥室（木雕床與藍色帷幔）
  p.box(-57,17,-10,-57,21,10,BXWD+9);p.box(-57,17,-2,-57,19,0,AIR);p.box(-44,17,-10,-44,21,10,BXCO+9);p.box(-44,17,-1,-44,19,1,AIR);p.box(-55,17,5,-51,17,9,BXWD+9);p.box(-54,18,6,-52,18,9,BXCO+9);p.box(-55,17,5,-55,20,5,BXWD+8);p.box(-51,17,5,-51,20,5,BXWD+8);p.box(-55,21,5,-51,21,9,BXWD+9);for(const u of[-50,-38,-32]){p(u,21,0,LANTERN);p(u,17,-8,BXWD+9)}p.box(-42,17,8,-30,19,9,BOOKSH);p(-36,17,0,DTAB);
  // 歌手廳（27 公尺長）：木格天花板、吊燈、舞台上的森林壁畫
  p.box(-56,22,-10,-27,22,10,BXWD+1);p.box(-57,23,-10,-57,31,10,BXWD+9);for(let w=-9;w<=9;w++){const h=Math.min(35,31+Math.round((10-Math.abs(w))*.9));for(let u=-56;u<=-27;u++)p(u,h,w,(u%4===0||w%3===0)?GOLDL:BXWD+9)}for(let w=-6;w<=6;w++)for(let y=24;y<=29;y++)p(-56,y,w,y===24||y===29||w%4===0?GOLDL:hash(w,y,4)<.5?LEAVES:y>27?BXCO+8:BXCO+7);p.box(-56,23,-6,-53,23,6,BXWD+9);for(const u of[-49,-42,-35])for(const w of[-4,4]){p.box(u-1,28,w,u+1,28,w,GOLDL);p.box(u,28,w-1,u,28,w+1,GOLDL);p.box(u,29,w,u,33,w,CHAIN);for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])p(u+a,29,w+c,LANTERN)}p.box(-57,23,8,-57,25,9,AIR);p.chest(-55,24,0,1,2);
  rdeThr(p);
  // 騎士樓（北）、仕女樓（南）
  base(-20,-22,18,-12,0,14);shell(-20,-22,18,-12,1,15,(a,y,n)=>rdeStW(K,C,rdeGl)(a,y,n,5));rdeGab(p,-20,-22,18,-12,16,1.3,R,0,K);p.box(-19,5,-21,17,5,-13,BXWD+9);p.box(-19,10,-21,17,10,-13,BXWD+9);p.box(-2,5,-12,0,8,-12,AIR);for(let u=-18;u<=14;u+=4){p.box(u,5,-11,u,8,-11,rdeC(0));p.box(u,9,-11,u+3,9,-11,C)}for(let u=-20;u<=16;u++)p(u,10,-11,R);for(let u=-16;u<16;u+=6){p(u,9,-17,LANTERN);p(u,6,-19,DTAB)}p.box(-2,4,-13,0,4,-13,BXWD+9);
  base(-22,8,8,20,0,14);shell(-22,8,8,20,1,16,(a,y,n)=>rdeStW(K,C,rdeGl)(a,y,n,5));rdeGab(p,-22,8,8,20,17,1.2,R,0,K);p.box(-21,5,9,7,5,19,BXWD+9);p.box(-21,10,9,7,10,19,BXWD+9);p.box(-8,5,8,-6,8,8,AIR);p.box(-8,4,8,-6,5,8,BXWD+9);p(-7,5,7,rdeC(1));p.box(-8,6,8,-6,8,8,AIR);p(-8,5,7,rdeC(1));p(-6,5,7,rdeC(1));for(let u=-18;u<8;u+=6)p(u,9,14,LANTERN);tur(8,20,9,19,2.4,9);tur(-22,20,9,19,2.4,9);
  // 方塔（45 公尺）
  base(20,-23,30,-13,0,18);shell(20,-23,30,-13,1,36,(a,y,n)=>Math.abs(a)>=n?C:y%7===6?C:a===0&&y%7>1&&y%7<5?GLASS:K);for(let i=0;i<3;i++)shell(19-(i>1?1:0),-24-(i>1?1:0),31+(i>1?1:0),-12+(i>1?1:0),35+i,35+i,(a)=>i===2||a%2===0?C:K);p.box(19,37,-24,31,37,-12,C);for(let a=-6;a<=6;a++)for(const s of[-6,6])for(const[x,z]of[[25+a,-18+s],[25+s,-18+a]]){p(x,38,z,K);if(a%2===0)p(x,39,z,K)}for(let y=38;y<=43;y++)p.disc(25,y,-18,3,(a,c)=>y===40&&(a===0||c===0)?GLASS:K,2);p.disc(25,44,-18,3.6,C);p.disc(25,45,-18,2.6,(a,c)=>(a+c&1)?K:AIR,1.6);p.box(24,1,-13,26,3,-13,AIR);p.box(25,1,-21,25,38,-21,LADDER,2);for(let y=1;y<=38;y++)p(25,y,-22,LADDER,0);p.box(25,1,-21,25,38,-21,AIR);p(26,2,-22,LANTERN);p.chest(28,38,-21,3,1);
  // 連接的廊屋與南側圍牆
  base(31,-22,57,-15,0,14);shell(31,-22,57,-15,1,9,(a,y,n)=>y===9?C:rdeStW(K,C,rdeGl)(a,y,n,5));rdeGab(p,31,-22,57,-15,10,1.1,R,0,K);p.box(40,1,-15,42,3,-15,AIR);p(41,4,-18,LANTERN);
  base(9,22,60,23,5,14);for(let u=9;u<=60;u++)p(u,6,22,u%3?K:AIR);
  // 紅磚門樓：外側紅磚、內側黃石，階梯狀山牆，兩邊圓塔
  {const B=BRICK;base(60,-14,76,14,0,12);for(let y=1;y<=15;y++){for(let w=-14;w<=14;w++){const v=rdeStW(1,2,()=>GLASS)(w,y+3,14,5);p(76,y,w,y<5?SBRICK:v===1?B:v===2?Y:v);p(60,y,w,v===1?Y:v===2?C:v)}for(let u=61;u<76;u++)for(const w of[-14,14]){const v=rdeStW(1,2,()=>GLASS)(u-68,y+3,8,5);p(u,y,w,v===1?B:v===2?Y:v)}}p.box(61,10,-13,75,10,13,BXWD+9);rdeGab(p,60,-14,76,14,16,1.2,R,0,B,0);for(const u of[60,76])for(let w=-8;w<=8;w++){const h=16+Math.round((8-Math.floor(Math.abs(w)/2)*2)*1.7)+9;if(Math.abs(w)<8)for(let y=16;y<=h-8;y++)p(u,y,w,y===h-8?C:(w===-2||w===2)&&y>18&&y<22?GLASS:u===76?B:Y)}
   for(let u=60;u<=77;u++)for(let w=-3;w<=3;w++)for(let y=1;y<=8;y++){const h=y<=5?2:Math.round(Math.sqrt(Math.max(0,9-(y-5)**2)))-1;p(u,y,w,Math.abs(w)<=h?AIR:u===77&&Math.abs(w)===3?Y:u===77?(Math.abs(w)<=h+1?Y:B):u===76||u===60?Y:rdeC(1))}p.box(60,0,-2,86,0,2,COBBLE);ncPic(p,-2,11,77,['aabaa','abcba','.aba.'],{a:GOLDL,b:BXCO+9,c:BXCO},1);
   for(const s of[-1,1]){rdeTub(p,75,-12,20,s*15,4.4,(a,c,y)=>y<4?SBRICK:y%6===0?Y:y>4&&y%6>2&&y%6<5&&(a===0||c===0)?GLASS:B);for(let i=0;i<2;i++)p.disc(75,20+i,s*15,5.2,Y,3.4);p.disc(75,20,s*15,4,rdeC(1));p.disc(75,22,s*15,5.2,(a,c)=>Math.round(Math.atan2(c,a)*4)%2===0?B:AIR,4.2)}for(const w of[-4,4])p(78,4,w,LANTERN);p(68,8,0,LANTERN);p.box(62,1,-4,62,3,-4,AIR);p.box(61,1,-13,75,1,-5,AIR)}
  for(const[u,w]of[[34,0],[48,0],[48,12],[34,12]]){p.box(u,1,w,u,3,w,LPOST);p(u,4,w,LHEAD+1)}for(const[u,w]of[[-14,-2],[2,-2]]){p(u,5,w,BXWA+3);p(u,6,w,LANTERN)}
  p.chest(30,1,18,4,1)}
/* 王座廳：20×13 公尺、兩層柱廊（下層紅、上層藍）、金底壁畫、藍色星空圓頂、皇冠吊燈、動物馬賽克地板；沒有王座（國王過世時還沒做好） */
function rdeThr(p){const u0=-77,u1=-58,uc=-68;p.box(u0,17,-10,u1,34,10,AIR);for(let u=u0;u<=u1;u++)for(let w=-10;w<=10;w++){const d=Math.hypot(u-uc,w-2),e=Math.max(Math.abs(u-uc+.5)/9.5,Math.abs(w)/10);p(u,16,w,d<1.6?BXCO+9:d<2.6?GOLDL:d<4?BXCO+7:d<5?BXCO+12:d<6?GOLDL:e>.9?BXCO+4:(u+w)%4===0||(u-w)%4===0?SANDSTONE:hash(u>>1,2,w>>1)<.4?TERRA:BXCO+12);
    const V=Math.hypot(u-uc,(w-1)*.95),vy=Math.round(26+Math.sqrt(Math.max(0,81-V*V))*.62);if(vy<=34&&V<9)for(let y=vy;y<=vy+1;y++)p(u,y,w,y>vy?CALCITE:V<1.5?GOLDL:hash(u,3,w)<.16?GOLDL:BXCO+9);else p(u,26,w,GOLDL)}
  for(let y=17;y<=25;y++)for(let w=-10;w<=10;w++)for(const u of[u0,u1])if(u===u1||!(Math.abs(w)<7&&y<24))p(u,y,w,y===21||y===25?BXCO+4:hash(u,y>>1,w>>1)<.22?BXCO+9:hash(w>>1,y>>1,2)<.2?BXCO+4:GOLDL);
  for(const u of[-74,-62])for(let w=-7;w<=10;w+=4){for(let y=17;y<=20;y++)p(u,y,w,y===17||y===20?GOLDL:BXCO+4);p(u,21,w,SANDSTONE);for(let y=22;y<=25;y++)p(u,y,w,y===22||y===25?GOLDL:BXCO+9)}for(const u of[-74,-62])for(let w=-7;w<=10;w++){p(u,21,w,(w&1)?GOLDL:SANDSTONE);if((w+7)%4&&w<10)p(u,22,w,BXPN+1)}
  for(let i=0;i<5;i++)p.box(-71+(i>3?0:0),17,-6-i,-65,17+i,-6-i,BXCO);for(let y=17;y<=26;y++)for(let u=-72;u<=-64;u++){const h=y<22?4:Math.sqrt(Math.max(0,16-(y-22)**2));if(Math.abs(u-uc)<=h&&y>21)p(u,y,-10,Math.hypot(u-uc,y-24)<1.3?BXCO+4:Math.hypot(u-uc,y-24)<2.2?BXCO+8:GOLDL)}
  p.box(uc,28,1,uc,33,1,CHAIN);p.disc(uc,25,1,2.4,GOLDL,1.4);p.disc(uc,27,1,1.4,GOLDL,.4);for(let k=0;k<8;k++){const t=k*Math.PI/4;p(uc+Math.cos(t)*2.6,26,1+Math.sin(t)*2.6,LANTERN)}p(uc,26,1,GOLDL);p(uc,27,1,GOLDL);for(const u of[-76,-60])for(const w of[-5,3,9])p(u,20,w,LANTERN);p.box(u1,17,-1,u1,19,1,AIR);p.box(-57,17,-1,-57,19,1,AIR);p.box(-78,17,-1,-78,19,1,AIR);p.chest(uc-3,17,9,4,1)}
/* 瑪麗安橋：實際跨距約 35 公尺、高出波拉特瀑布約 90 公尺；遊戲跨距 35、高 83 格 */
function rdeMar(p){for(let u=-23;u<=22;u++){const s=Math.abs(u)<=18;p.box(u,0,-1,u,0,1,BXWD+9);for(const w of[-2,2]){p(u,0,w,EIFF);p(u,1,w,BXPN+1);if(s){const b=Math.round(-2-(u/18)**2*7);p(u,b,w,EIFF);p(u,-1,w,EIFF);if(u%4===0)for(let y=b;y<0;y++)p(u,y,w,EIFF);else p(u,b+Math.round((((u%4)+4)%4)/4*(-1-b)),w,EIFF)}}if(s&&u%4===0){const b=Math.round(-2-(u/18)**2*7);for(let w=-1;w<=1;w++)p(u,b,w,EIFF)}}for(const s of[-1,1])for(let y=-14;y<0;y++)p.box(s*20-2,y,-3,s*20+2,y,3,SBRICK);p.chest(-21,1,0,1,1)}
/* ---------- 布蘭登堡門 ----------
   實際：寬 62.5（含兩側門房）、深 11、高 26 公尺（含四馬戰車；門體 20.3）、12 根多立克柱高 13.5 公尺、中央通道 5.65 公尺
   遊戲：寬 63、深 11、高 26、柱高 14、中央通道 5 格 */
function rdeBra(p){const K=SANDSTONE,C=CSAND,L=BXCO+0,WL=[3,9,15];
  p.box(-9,0,-33,20,0,33,rdeC(1));p.box(-6,0,-17,6,0,17,SBRICK);
  for(const s of[-1,1])for(const a of WL){p.box(-3,1,Math.min(s*a,s*(a+1)),3,14,Math.max(s*a,s*(a+1)),K);for(const u of[-5,4]){const w0=Math.min(s*a,s*(a+1));for(let y=1;y<=14;y++)p.box(u,y,w0,u+1,y,w0+1,y===1||y===14?C:K);p.box(u-(u<0?0:0),14,w0-(1),u+1,14,w0+2,C);p.box(u<0?u-1:u,1,w0-1+0,u<0?u+1:u+2,1,w0+2,K)}for(const u of[-3,3])for(let y=8;y<=11;y++)for(const w of[s*a-(s>0?1:-1),s*(a+1)+(s>0?1:-1)])if(Math.abs(w)<17)p(u>0?1:-1,y,w,y===8||y===11?L:C)}
  // 楣樑、三槽板與浮雕、簷口、階梯狀的頂樓
  p.box(-6,15,-17,6,15,17,K);for(let w=-17;w<=17;w++)for(let u=-6;u<=6;u++){const e=Math.abs(w)===17||Math.abs(u)===6,t=Math.abs(w)===17?u:w;p(u,16,w,e?(t%3===0?L:C):K);if(e)p(u,17,w,t%3===0?L:K)}p.box(-7,18,-18,7,18,18,L);for(let y=19;y<=20;y++)p.box(-5,y,-15,5,y,15,K);p.box(-4,20,-7,5,21,7,K);for(let w=-7;w<=7;w++)for(const u of[-5,6]){p(u,19,w,hash(w,1,u)<.5?C:L);p(u,20,w,hash(w,2,u)<.4?L:C);p(u,21,w,L)}for(let y=19;y<=20;y++)p.box(-4,y,-14,4,y,14,K);
  // 四馬戰車：勝利女神駕車往東（巴黎廣場）
  const Q=COPG,E=CU2;for(const w of[-4,-2,1,3]){p.box(1,23,w,4,24,w,Q);p(1,22,w,E);p(4,22,w,E);p(5,22,w+0,E);p(4,25,w,Q);p(5,25,w,Q);p(5,26,w,E);p(6,25,w,E);p(0,24,w,E)}p.box(-4,22,-2,-1,22,1,Q);for(const w of[-3,2]){p(-3,22,w,E);p(-3,23,w,E);p(-2,22,w,E)}p.box(-1,23,-2,-1,24,1,E);p.box(-3,23,-1,-3,25,0,Q);p(-3,26,0,Q);p(-3,26,-1,Q);p(-4,25,-2,E);p(-4,25,1,E);p(-4,26,-2,E);p(-4,26,1,E);p.box(-2,24,2,-2,27,2,E);p(-2,27,1,E);p(-2,27,3,E);p(-2,28,2,E);
  // 兩側門房：多立克柱廊與山牆
  for(const s of[-1,1]){const a=Math.min(s*20,s*30),b=Math.max(s*20,s*30);p.room(-4,1,a+1,14,8,b-1,(u,y,w)=>y===8?C:y>2&&y<6&&u%4===2&&(w===a+1||w===b-1)?GLASS:K);p.box(-6,0,a-1,16,0,b+1,C);p.box(-6,9,a-1,16,9,b+1,K);for(let u=-6;u<=16;u++)for(const w of[a-1,b+1])p(u,10,w,u%3===0?L:C);for(let w=a-1;w<=b+1;w++)for(const u of[-6,16])p(u,10,w,w%3===0?L:C);p.box(-5,10,a,15,10,b,K);rdeGab(p,-6,a-1,16,b+1,11,.5,COPG,0,C);for(let u=-5;u<=15;u+=4)for(const w of[a-1,b+1])for(let y=1;y<=8;y++)p(u,y,w,y===8?C:K);for(let w=a+2;w<b;w+=3)for(const u of[-6,16])for(let y=1;y<=8;y++)p(u,y,w,y===8?C:K);p.box(14,1,s*25-1,14,4,s*25+1,AIR);p.box(-3,0,a+2,13,0,b-2,BXWD+9);p(5,7,s*25,LANTERN);p(-1,7,s*25,LANTERN);p(11,7,s*25,LANTERN);
    p.box(-6,1,Math.min(s*17,s*19),2,9,Math.max(s*17,s*19),K);p.box(-6,10,Math.min(s*17,s*19),2,10,Math.max(s*17,s*19),C);p.box(-6,1,s*18,2,4,s*18,AIR)}
  // 南門房是展示室，梯子通到門頂；北門房是「寧靜室」
  p.lad(-3,1,12,22,1);p.box(-3,13,22,-3,14,22,AIR);p.box(-4,1,22,-4,12,22,K);p(-3,0,22,K);p.lad(-3,1,12,22,3);for(let y=10;y<=13;y++)p.box(-3,y,22,-3,y,22,y<13?LADDER:AIR,3);p.lad(1,11,20,18,0);p.box(1,11,17,1,17,17,K);p.box(-1,11,18,1,11,18,K);p(1,11,18,LADDER,0);p.box(1,19,17,1,19,17,L);p.box(1,18,18,1,18,18,LADDER,0);for(let w=-16;w<=16;w++)for(const u of[-6,6])p(u,19,w,BXPN+1);
  p.chest(8,1,24,4,1);p(0,1,28,GOLDL);p.box(4,1,26,10,1,26,BXWD+10);for(let u=2;u<=10;u+=2)p.box(u,1,-27,u,1,-23,BXWD+10,0);p.box(-2,1,-28,-2,4,-22,BXCO+0);p.chest(0,1,-25,1,1);
  for(const w of[-44,-38,38,44])for(const u of[-20,-8,26,38]){if(Math.hypot(u,w)>58)continue;p.box(u,1,w,u,4,w,LPOST);p(u,5,w,LHEAD+1)}}
/* ---------- 霍亨索倫橋 ----------
   實際：長 409 公尺，三跨 119＋168＋122，寬約 26 公尺；遊戲：長 409、三跨 119＋168＋122、寬 29。南側步道掛滿愛情鎖。x0、x1 是這一段要蓋的範圍 */
const RDEHP=[-204,-85,83,205];
function rdeHoh(p,off,x0,x1){const P=(x,y,w,b,m)=>{if(x>=x0&&x<=x1)p(x-off,y,w,b,m)},bx=(a,b,c,d,e,f,k)=>{for(let x=Math.max(a,x0);x<=Math.min(d,x1);x++)for(let y=b;y<=e;y++)for(let w=c;w<=f;w++)p(x-off,y,w,k)},K=BXCO+2,D=10;
  for(let x=-240;x<=241;x++){if(x<x0||x>x1)continue;const o=Math.max(0,-205-x,x-206),y=Math.max(0,D-Math.ceil(o*.31));if(y<=0)continue;for(let w=-14;w<=16;w++){const e=w===-14||w===16,tr=[-11,-9,-3,-1,6,8].includes(w);P(x,y,w,w>=11?BXWD+9:e?SBRICK:tr?SBRICK:rdeC(2));if(!o)P(x,y-1,w,e||x%6===0?K:AIR);else for(let q=0;q<y;q++)if(e||q===0)P(x,q,w,SBRICK);if(tr&&!o)P(x,y+1,w,w<11?RAIL:AIR,1)}
    P(x,y+1,16,BXPN+1);P(x,y+1,-14,BXPN+1);if(!o){const h=hash(x,1,3);P(x,y+1,10,BXPN+1);P(x,y+2,10,h<.2?SGLASS:h<.4?SGLASS+1:h<.6?SGLASS+2:h<.75?SGLASS+3:BXPN+1);if(x%24===0){P(x,y+2,16,LANTERN);P(x,y+1,16,SBRICK)}}}
  for(let i=0;i<3;i++){const a=RDEHP[i],b=RDEHP[i+1],n=b-a,H0=i===1?25:19;for(let x=a;x<=b;x++){const t=(x-a)/n,q=4*t*(1-t),lo=Math.round(5+H0*q),hi=Math.round(10+(H0+1)*q+2*(1-q));for(const w of[-14,-6,2,10]){P(x,lo,w,K);P(x,lo+1,w,K);P(x,hi,w,K);const m=(x-a)%8,z=lo+Math.round((hi-lo)*(m<4?m/4:(8-m)/4));P(x,z,w,K);if(m===0)for(let y=lo>D?D+1:lo;y<(lo>D?lo:hi);y++)P(x,y,w,lo>D?BXPN+1:K)}if((x-a)%16===0&&lo>D+5)for(let w=-14;w<=10;w++){P(x,hi,w,K);P(x,lo,w,K)}}}
  // 石砌橋墩與橋頭塔座
  for(const c of[-85,83])for(let x=c-4;x<=c+4;x++)for(let w=-17;w<=19;w++){const r=Math.abs(w-1)>15&&Math.abs(x-c)+Math.abs(w-1)-15>5;if(r)continue;for(let y=-9;y<=8;y++)if(Math.abs(x-c)===4||Math.abs(w-1)>=16||Math.abs(x-c)+Math.abs(w-1)-15>=4||y===8)P(x,y,w,SBRICK)}
  for(const c of[-206,207])for(const w of[-18,20]){bx(c-3,0,w-3,c+3,13,w+3,SBRICK);bx(c-3,14,w-3,c+3,14,w+3,rdeC(1));// 騎馬像
    for(const d of[-2,1])for(const e of[-1,1]){P(c+d,15,w+e,COPG);P(c+d,16,w+e,COPG)}bx(c-2,17,w-1,c+2,18,w+1,COPG);bx(c+2,19,w,c+3,20,w,COPG);P(c+4,20,w,COPG);bx(c-1,19,w,c,21,w,CU2);P(c-1,22,w,CU2);P(c+1,20,w+1,CU2)}
  if(x0<-100)p.chest(-100-off,D+1,13,5,1);else p.chest(100-off,D+1,13,5,1)}
/* ---------- 木桁架老街（取自羅滕堡、丁克爾斯比爾的樣式） ----------
   實際：街屋寬 7～11、高 12～18 公尺，門塔約 30 公尺；遊戲同尺寸。四角的四棟可以進去 */
function rdeFac(p){// 可以進去的大屋：u0,w0,u1,w1 朝向 s（1 東、3 西、0 北、2 南）
  const house=(u0,w0,u1,w1,s,fl,q,rk,nm)=>{const ax=s===0||s===2?1:0,h=fl*4,W=u1-u0,D=w1-w0;for(let y=1;y<=h;y++)for(let u=u0;u<=u1;u++)for(let w=w0;w<=w1;w++){const eu=u===u0||u===u1,ew=w===w0||w===w1;if(!eu&&!ew){p(u,y,w,y%4===0?BXWD+9:AIR);continue}const o=ew?u-u0:w-w0,n=(ew?W:D)+1;p(u,y,w,rdeTim(o,n,y,q,!(s===0&&w===w0||s===2&&w===w1||s===1&&u===u1||s===3&&u===u0)&&y>0?1:0))}
     // 二樓以上往外出挑
     for(let y=5;y<=h;y++)for(let a=0;a<=(ax?W:D);a++){const v=rdeTim(a,(ax?W:D)+1,y,q,1);s===1?p(u1+1,y,w0+a,v):s===3?p(u0-1,y,w0+a,v):s===0?p(u0+a,y,w0-1,v):p(u0+a,y,w1+1,v)}for(let y=5;y<=h;y++)for(let a=1;a<(ax?W:D);a++){const v=y%4===0?BXWD+9:AIR;s===1?p(u1,y,w0+a,v):s===3?p(u0,y,w0+a,v):s===0?p(u0+a,y,w0,v):p(u0+a,y,w1,v)}
     const eu0=s===3?u0-1:u0,eu1=s===1?u1+1:u1,ew0=s===0?w0-1:w0,ew1=s===2?w1+1:w1;rdeGab(p,eu0,ew0,eu1,ew1,h+1,1.25,rk,ax,BXWD+9);
     const m=(ax?ew0+ew1:eu0+eu1)/2;// 山牆補上木桁架
     const A=ax?eu0:ew0,B=ax?eu1:ew1,mm=(A+B)/2,hf=(B-A)/2;for(const l of ax?[ew0,ew1]:[eu0,eu1])for(let v=A;v<=B;v++)for(let y=h+1;y<h+1+Math.round((hf-Math.abs(v-mm))*1.25);y++){const k=rdeTim(v-A,B-A+1,y,q,1);ax?p(v,y,l,k):p(l,y,v,k)}
     const cu=(u0+u1)>>1,cw=(w0+w1)>>1;if(s===1)p.box(u1,1,cw-1,u1,3,cw+0,AIR);else if(s===3)p.box(u0,1,cw-1,u0,3,cw,AIR);else if(s===0)p.box(cu-1,1,w0,cu,3,w0,AIR);else p.box(cu-1,1,w1,cu,3,w1,AIR);
     p.box(u0+1,0,w0+1,u1-1,0,w1-1,BXWD+9);for(let y=0;y<fl;y++)p(cu,y*4+3,cw,LANTERN);p.lad(u0+1,1,h,w0+1,0);p(u0+1,h+1,w0+1,AIR);p.box(u0+1,h,w0+1,u1-1,h,w1-1,BXWD+9);p(u0+1,h,w0+1,LADDER,0);return[cu,cw,h]};
  // 市集酒館、麵包店、藥局、玩具店，圍著中央的市集廣場
  const T=(u,w,b)=>p(u,1,w,b);house(-36,-31,-22,-18,1,3,.05,BRICK);for(const[a,c]of[[-30,-28],[-30,-22],[-26,-28]])T(a,c,DTAB);p.box(-34,1,-22,-34,1,-19,BARREL);p.box(-34,2,-20,-34,2,-19,BARREL);p.chest(-24,9,-29,3,1);
  house(-36,19,-24,31,1,3,.35,BRICK);p.box(-34,1,29,-27,1,29,BXWD+9);T(-33,30,FURNACE);T(-32,30,FURNACE);p.box(-34,1,21,-34,3,24,BOOKSH);p.chest(-26,1,30,4,1);
  house(26,-22,40,-9,3,4,.62,TERRA);p.box(38,1,-20,38,3,-12,BOOKSH);T(33,-14,DTAB);house(26,13,40,25,3,3,.85,BXCO+12);for(let w=15;w<24;w+=2){T(38,w,BXCO+4+(w%5));T(38,w+1,GIFTB)}
  // 聖喬治噴泉：水池、石柱、金色人像（實物高 8 公尺）
  p.disc(0,0,0,16,(a,c)=>{const d=Math.hypot(a,c);return Math.round(d)%4===0?rdeC(2):SBRICK});p.disc(0,1,0,5.2,(a,c)=>Math.hypot(a,c)>4.2?SANDSTONE:WATER);p.disc(0,2,0,5.2,(a,c)=>Math.round(Math.atan2(c,a)*4)%3===0?CSAND:AIR,4.2);p.box(0,1,0,0,6,0,CSAND);for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]]){p(a,3,c,GOLDL);p(a*1,4,c,CSAND)}p(0,7,0,BXCO+4);p(0,8,0,GOLDL);
  // 市集攤位
  for(const[a,c,k]of[[-14,-8,4],[-15,4,9],[14,2,7],[12,-26,6],[-12,24,4]]){p.box(a-2,1,c-1,a+2,1,c-1,BXWD+9);for(const x of[-2,2])for(const z of[-1,1])p.box(a+x,1,c+z,a+x,3,c+z,FENCE);for(let x=-2;x<=2;x++)for(let z=-1;z<=1;z++)p(a+x,4,c+z,x&1?rdeC(0):rdeC(k));p(a-1,2,c-1,BREADB_K);p(a,3,c,LANTERN)}
  // 城牆（有屋頂的走道）和南北兩座門塔
  for(const s of[-1,1]){const W=s>0?106:-107;for(let u=-48;u<=50;u++){if(Math.abs(u)<=4)continue;for(let y=1;y<=8;y++){p(u,y,W,rdeWs(u,y));if(y===5)p(u,y,W-s,BXWD+9);if(y===5)p(u,y,W-s*2,BXWD+9)}if(u%4===0){p.box(u,1,W-s*2,u,4,W-s*2,BXWD+8);p.box(u,6,W-s*2,u,7,W-s*2,BXWD+8)}else p(u,6,W-s*2,FENCE);p(u,9,W+s,BRICK);p(u,9,W,BRICK);p(u,9,W-s,BRICK);p(u,8,W-s*2,BRICK);p(u,8,W-s*3,BRICK);if(u%8===4){p(u,7,W,AIR);p(u,6,W,AIR)}}
    p.lad(-8,1,5,W-s,s>0?2:0);rdeSie(p,0,W,s)}
  for(let w=-84;w<=84;w+=14)if(Math.abs(w)>18){for(const u of[-5,5]){p.box(u,1,w,u,3,w,LPOST);p(u,4,w,LHEAD+1)}}}
const BREADB_K=PUMPKIN,rdeWs=(u,y)=>hash(u,y,3)<.3?COBBLE:hash(u,y,5)<.3?CSAND:SANDSTONE;
/* 西伯斯塔樣式的門塔：高 30 公尺，下面是拱門 */
function rdeSie(p,U,W,s){for(let y=1;y<=22;y++)for(let a=-4;a<=4;a++)for(let c=-4;c<=4;c++){const m=Math.max(Math.abs(a),Math.abs(c));if(m<4&&!(y<=7&&Math.abs(a)===3))continue;if(y<=6&&Math.abs(a)<=(y<5?2:7-y))continue;p(U+a,y,W+c,Math.abs(a)===4&&Math.abs(c)===4?(y&1?CSAND:SBRICK):y===16&&Math.abs(c)===4&&Math.abs(a)<=1?BXCO:y>=18&&y<=20&&Math.abs(a)===0||y>=18&&y<=20&&c===0||y===11&&a===0?GLASS:rdeWs(a+c*3,y))}
  for(const c of[-5,5]){for(let a=-1;a<=1;a++)for(let y=13;y<=15;y++)p(U+a,y,W+c,a===0&&y===14?GOLDL:BXCO+0)}for(const y of[7,17])p.box(U-3,y,W-3,U+3,y,W+3,BXWD+9);for(let i=0;i<=8;i++){const r=Math.round(5*(1-i/9));for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++)if(Math.max(Math.abs(a),Math.abs(c))>=r-1)p(U+a,22+i,W+c,BRICK)}p(U,31,W,GOLDL);p.box(U-4,6,W-s*4,U-4,7,W-s*4,AIR)}
const RDEB={dom:rdeDom,neu:rdeNeu,marien:rdeMar,bra:rdeBra,hoh:p=>rdeHoh(p,-125,-240,0),deu:p=>rdeHoh(p,125,1,241),fach:rdeFac};
const rdeT=thmAdd({k:'germany1',real:1,H:192,n:'真實比例・德國',sn:'德國火車票',d:'科隆雙塔 157 公尺、新天鵝堡立在 88 公尺高的山崖上',in:'這裡的一切都是真實大小',R:740,G:RDG,sp:[-462,-219,-1.571,.2],fr:[-466,-212],fb:BXCO+6,pad:6,col:rdeCol,trees:rdeTrees,
 marks:[{k:'dom',n:'科隆大教堂',h:'雙塔高 157 公尺，南塔底層有光柱能上觀景層',u:-300,w:-220,r:92,br:98,lod:2,a:[-90,0]},{k:'hoh',n:'霍亨索倫橋',h:'大教堂東邊，南側步道掛滿愛情鎖',u:-75,w:-220,r:40,br:128,a:[-118,0]},{k:'deu',n:'道伊茲岸邊',h:'走過 409 公尺的橋，回頭看大教堂',u:175,w:-220,r:80,br:124,a:[117,0]},{k:'bra',n:'布蘭登堡門',h:'沿著大街往東，高 26 公尺，屋頂是四馬戰車',u:470,w:-220,r:34,br:62,lod:2,a:[-24,0]},{k:'fach',n:'木桁架老街',h:'從大街往南走，四棟房子可以進去',u:410,w:20,r:70,br:122,lod:2,a:[0,9]},{k:'neu',n:'新天鵝堡',h:'老街南門出去，沿馬車路上山',u:200,w:440,g:99,r:92,br:96,lod:2,a:[87,0]},{k:'marien',n:'瑪麗安橋',h:'城堡南邊的山路，看城堡最美的地方',u:135,w:560,g:100,r:18,br:30,lod:2,a:[24,0]}],
 zone:(u,w)=>w>300?'阿爾卑斯山麓':rdeRiv(u,w)<0?'萊茵河':u<-150?'科隆':w<-90?'柏林':'老街',loot:()=>[[BREAD,2,5,.7],[EMERALD,3,8,.6],[GINGOT,2,6,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]],
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},T=(c,a,b,d)=>{g.fillStyle=c;g.beginPath();g.moveTo(a,b);g.lineTo(a+d,b);g.lineTo(a+d/2,b-d*1.9);g.fill()};R('#a8c8e8',0,0,120,72);R('#dce8f0',0,34,120,20);T('#7a8a98',60,58,40);T('#8c9ca8',84,58,36);R('#6a8a58',0,56,120,16);for(const x of[14,32]){R('#5a5852',x,28,12,30);T('#5a5852',x,29,12)}R('#66645c',26,34,6,24);R('#e8e8ea',74,30,34,18);for(const[x,y,w]of[[76,20,6],[92,14,7],[104,24,5]]){R('#f2f2f4',x,y,w,30);T('#4a5a78',x-1,y,w+2)}R('#8a7a68',70,46,42,12)}});
for(const m of rdeT.marks)if(RDEB[m.k])m.build=RDEB[m.k];
