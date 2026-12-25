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
const rdeN=(u,w)=>N.b.n2(u/90,w/90)*.74+N.c.n2(u/40,w/40)*.2+N.a.n2(u/15,w/15)*.05;
/* [地面高度, 種類]：0 草地 1 路 2 岩石 3 河 4 溪 */
function rdeHt(u,w){const key=(u+1200)*2600+w+1200;let c=RDEM.get(key);if(c)return c;const rv=rdeRiv(u,w);let h=RDG,t=0;
  if(rv<0){h=RDG-3-Math.min(5,-rv/4|0);t=3}
  else if(w>150){const n=rdeN(u,w),a=sm(230,680,w+n*70),k=sm(0,110,rv)*sm(-10,60,w-190+Math.abs(u-410)*.7);h=RDG+a*k*(92+n*96);
    // 瑪麗安橋兩側的高地
    h=Math.max(h,99-Math.max(0,Math.hypot((u-136)*.9,w-582)-36+n*8)*2.2);if(w>462&&w<552&&u>70&&u<250)h=Math.min(h,Math.max(62,99-(552-w)*3)+n*8);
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
 [392,-66,403,-14,1,1,11],[417,-66,428,-34,3,1,12],[392,54,403,104,1,1,13],[417,58,428,104,3,1,14],[372,-30,391,-19,2,1,17],[372,54,391,65,0,1,18],[376,-68,387,-34,3,1,19],[431,-68,442,-28,1,1,20],[376,69,387,104,3,1,21],[431,60,442,104,1,1,22]];
const RDEV=[[4,11],[6,11],[12,6],[0,4],[9,8],[5,6],[1,0],[7,6]];
function rdeLot(x,sd,sz){let i=Math.floor(x/sz),o=x-i*sz;return[i,o,sz,hash(i,sd,3)]}
/* 木桁架牆：回傳方塊。o 是離左邊幾格、n 寬、y 離地高、q 亂數 */
const RDET=[BXCO,CALCITE,SANDSTONE,BXCO,BXCO+6,CALCITE,TERRA,BXCO,ROSES,BXCO+1];
function rdeTim(o,n,y,q,e){const fl=(y-1)%4,L=BXWD+9,k=RDET[q*10|0];if(fl===3)return L;if(y<=3&&!e)return o===0||o===n-1?SBRICK:o===(n>>1)&&y<3?DOOR_K:o%3===1&&y===2?GLASS:o%3===1&&y===1?BXWD+9:k;
  const c=(n-1)/2,m=Math.abs(o-c);if(o===0||o===n-1)return L;const g=Math.floor(m+.5)%4;if(g===3)return L;if(fl===1&&(g===1||n%2===0&&g===0&&m<1))return g===1?LITG(o,y,q):k;if(fl===0&&g===1)return hash(o,y,q*50|0)<.5?LEAVES:k;return k}
const DOOR_K=BXWD+8,LITG=(o,y,q)=>hash(o,y,q*99|0)<.25?LITW:GLASS;
function rdeHouse(u,w,set){for(const Z of RDEZ){if(u<Z[0]||u>Z[2]||w<Z[1]||w>Z[3])continue;const s=Z[4],st=Z[5],al=s===0||s===2,x=al?u-Z[0]:w-Z[1],L=al?Z[2]-Z[0]+1:Z[3]-Z[1]+1,dp=al?Z[3]-Z[1]:Z[2]-Z[0],z=s===2?Z[3]-w:s===0?w-Z[1]:s===1?Z[2]-u:u-Z[0];
    const nl=Math.max(1,Math.round(L/(st===2?29:st===1?9:8))),sz=L/nl;let i=Math.min(nl-1,Math.floor(x/sz));const a0=Math.round(i*sz),n=Math.round((i+1)*sz)-a0,o=x-a0,q=hash(i,Z[6],3),q2=hash(i,Z[6],5);
    set(RDG,st===2?rdeC(1):COBBLE);const G=RDG;
    if(st===2){// 柏林的石造樓房：22 公尺的簷高
      const h=q<.35?20:22,F=o===0||o===n-1||z===0||z===dp;for(let y=1;y<=h;y++){let b=0;if(F){const f=y<=5?0:(y-6)%4;b=z===0||z===dp?(y===5||y===h-1||y===h?rdeC(0):y<5?(o%4===2&&y<4?(y<4&&o===(n>>1)?DOOR_K:GLASS):SANDSTONE):(o%3===1&&(f===1||f===2)?(hash(o,y,i)<.2?LITW:GLASS):f===3&&o%3===1?rdeC(0):q2<.4?SANDSTONE:q2<.7?CALCITE:rdeC(1))):CALCITE}set(G+y,b)}
      const e=Math.min(z,dp-z,4);if(e<4||true)set(G+h+1+e,q<.5?COPG:KWARA);if(e<4&&e>0)set(G+h+e,q<.5?COPG:KWARA);return true}
    const nf=st===1?2+(q*2.2|0):3+(q*2|0),h=nf*4+(st===1?0:1),mid=(n-1)/2,rf=Math.round(h+(mid-Math.abs(o-mid))*1.25)+1,K=st===1?[BRICK,TERRA,BXCO+12][q2*3|0]:KWARA,F=z===0||z===dp,E=o===0||o===n-1;
    for(let y=1;y<rf;y++){let b=0;if(F){if(st===1)b=rdeTim(o,n,y,q2,z!==0);else{const f=(y-2)%4,c=RDEV[(q*97|0)%8];b=y===1?SBRICK:y<=3?(o===mid|0&&y<4?DOOR_K:o%2===1?GLASS:rdeC(c[0])):f===3?rdeC(0):(o>0&&o<n-1&&o%2===1&&(f===0||f===1))?(hash(o,y,i)<.25?LITW:GLASS):rdeC(c[0])}}else if(E&&y<=h)b=st===1?rdeTim(z,dp+1,y,q2,1):rdeC(1);else if(y===h)b=BXWD+1;if(b)set(G+y,b)}
    set(G+rf,K);if(rf>h+1)set(G+rf-1,F?(st===1?BXWD+9:rdeC(0)):K);return true}return false}
/* 地面鋪面：科隆大教堂前的石板廣場、六月十七日大街、巴黎廣場、菩提樹下大街、老街 */
function rdePave(u,w){if(u>=-520&&u<=-165&&w>=-331&&w<=-109)return u%6===0||w%6===0?rdeC(2):hash(Math.floor(u/6),2,Math.floor(w/6))<.12?STONE:rdeC(1);
  if(u>-178&&u<=-150&&w>-420&&w<30)return u>-153?SBRICK:rdeC(1);
  const a=Math.abs(w+220);if(u>251&&u<455&&a<=26)return a<=11?(a===0?(u%6<3?ROADL+1:ROAD):ROAD):a<=13?rdeC(1):a>=24?rdeC(1):a>=18&&a<=22?SAND:GRASS;
  if(u>=455&&u<=487&&a<=70)return(u+w&3)===0?rdeC(2):rdeC(1);
  if(u>=488&&u<=605&&a<=62){if(a>=20&&a<=46&&u>505&&u<590)return a>31&&a<35&&Math.abs(u-547)<4?rdeC(0):GRASS;return(u+(w>>1)&3)===0?rdeC(2):hash(u,3,w)<.2?SBRICK:rdeC(1)}
  if(u>605&&u<=712&&a<=41)return a<=5?SAND:a<=6?rdeC(1):a<=17?(a===12?(u%6<3?ROADL+1:ROAD):ROAD):rdeC(1);
  if(u>=404&&u<=416&&w>=-90&&w<=128||u>=372&&u<=450&&w>=-13&&w<=53)return hash(u,4,w)<.35?SBRICK:COBBLE;
  if(u>=362&&u<=460&&w>-90&&w<128)return hash(u,4,w)<.3?SBRICK:COBBLE;
  if(Math.abs(u-410)<=3&&w>-206&&w<=-90)return SANDSTONE;
  return 0}
function rdeCol(u,w,set){const[h,t,rv]=rdeHt(u,w);set(0,BEDROCK);if(t===3){for(let y=1;y<h;y++)set(y,STONE);set(h,SAND);for(let y=h+1;y<RDG;y++)set(y,WATER);return}
  if(rv<2.5&&w<250){for(let y=1;y<=RDG;y++)set(y,SBRICK);return}
  if(t===4){for(let y=1;y<h;y++)set(y,STONE);set(h,hash(u,1,w)<.4?COBBLE:STONE);set(h+1,WATER);if(w>270&&w>596&&w<600)return;if(w>=594&&w<=598)for(let y=h+1;y<=57;y++)set(y,WATER);return}
  let sf=GRASS,sub=DIRT;if(w>415&&w<465&&u>118&&u<290&&h===99)sf=SBRICK;else if(t===1)sf=hash(u,9,w)<.4?SBRICK:COBBLE;else if(w>200&&h>RDG+3){const d=Math.max(Math.abs(rdeHt(u+2,w)[0]-h),Math.abs(rdeHt(u,w+2)[0]-h));if(t===2||d>=4||h>150){sf=sub=h>146+N.a.n2(u/9,w/9)*10?SNOW:N.a.n2(u/11,(w+h*2)/7)>.2?BXCO+1:STONE}}else if(w<250){const q=rdePave(u,w);if(q)sf=q}
  if(sub!==DIRT&&h>RDG+3&&h<150)for(let y=1;y<h;y++)set(y,y<RDG-2?STONE:[BXCO+1,STONE,STONE,BXCO+2,STONE][(Math.floor(y/3+N.c.n2(u/9,w/9)*3+hash(u,y,w)*.8)%5+5)%5]);else for(let y=1;y<h;y++)set(y,y>h-3?sub:STONE);set(h,sf);if(w<130&&h===RDG&&rdeHouse(u,w,set))return;
  if(sf===GRASS&&h<146){const q=hash(u,51,w);if(q<.05)set(h+1,TALLGRASS);else if(q<.062)set(h+1,[FLOWER_R,FLOWER_Y,WFL+3,WFL][hash(u,52,w)*4|0])}}
/* 樹：阿爾卑斯的針葉林、大街兩旁的椴樹 */
function rdeTrees(u,w,put){if(w<130){const a=Math.abs(w+220);let ok=0;if(u>262&&u<452&&(a===20)&&u%9===0)ok=1;if(u>612&&u<708&&a===3&&u%8===0)ok=1;if(u>-515&&u<-180&&(w===-322||w===-118)&&u%12===0)ok=1;if(u>262&&u<452&&a>30&&a<140&&hash(u,7,w)<.012)ok=2;if(!ok&&hash(u,7,w)<.0022&&rdeRiv(u,w)>30&&!rdePave(u,w)&&!thmNear(rdeT,u,w,4)&&!RDEZ.some(Z=>u>Z[0]-5&&u<Z[2]+5&&w>Z[1]-5&&w<Z[3]+5))ok=2;if(!ok)return;
    if((a===20||ok===1)&&u%27===0&&u>0){for(let y=1;y<=5;y++)put(u,RDG+y,w,LPOST);put(u,RDG+6,w,LHEAD+1);return}const th=ok===2?7+(hash(u,3,w)*5|0):6;for(let y=1;y<=th;y++)put(u,RDG+y,w,LOG,1);const R=ok===2?4:3;for(let a=-R;a<=R;a++)for(let b=-2;b<=R+1;b++)for(let c=-R;c<=R;c++)if((a*a+c*c)/(R*R)+(b-1)*(b-1)/((R+.2)**2)<1.05-hash(u+a,b,w+c)*.25)put(u+a,RDG+th+b,w+c,LEAVES);return}
  const q=hash(u,7,w);if(q>.022||w>462&&w<568&&u>85&&u<235&&rdeHt(u,w)[0]>66)return;if(Math.abs(u-204)<92&&Math.abs(w-440)<31||rdePl(RDEP,u,w)[0]<6||rdePl(RDEQ,u,w)[0]<6||rdePl(RDEJ,u,w)[0]<6)return;const[h,t,rv]=rdeHt(u,w);if(t||rv<5||h>140||h<RDG+2&&q>.004)return;if(Math.abs(rdeHt(u+2,w)[0]-h)>5||Math.abs(rdeHt(u,w+2)[0]-h)>5)return;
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
        const wx=ap?Math.abs(xa):Math.abs(xa),op=u<=50&&u>=5&&u<=21&&a<=8,end=a===43;if(!op&&!end){const ar=11+7*rdeP1(xa);for(let y=1;y<=46;y++){let k=0;if(y<ar)continue;else if(y>=20&&y<=24)k=y===20||y===24||wx>.85?'s':(ap?Math.round(an*7):u+w)%2===0?'s':LITW;else if(y>=26&&y<=43&&wx<.72&&(y<37||(y-37)/6<rdeP1(wx/.72))){const m=wx<.08||Math.abs(wx-.42)<.06||y>=37&&Math.abs(Math.hypot(wx*3.4,(y-38.5))-2)<.45;k=m?'s':rdeSg(ap?Math.round(an*7):u+w,y)}else k='s';T(u,y,w,k)}}else if(op){for(let y=45;y<=46;y++)S(u,y,w)}}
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
  for(let i=0;i<RDCB.length-1;i++){const m=Math.round((RDCB[i]+RDCB[i+1])/2);p(m,43,0,SEALAN);if(m>5&&m<21)continue;for(const x of[-1,1]){p(m,22,x*9,SEALAN);p(m,17,x*11,LANTERN);p(m,17,x*18,LANTERN);p(RDCB[i],12,x*6,LANTERN);for(const y of[5,25,34])p(RDCB[i],y,x*6,LANTERN);for(const y of[30,38])p(RDCB[i],y,x*7,SEALAN)}}
  rdeXm(p);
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
/* 大教堂南側羅卡利廣場的聖誕市集：紅色攤位、25 公尺高的聖誕樹、像帳篷一樣拉開的燈串 */
function rdeXm(p){const C0=-6,Z=72;for(let y=1;y<=4;y++)p(C0,y,Z,BXWD+8);for(let y=4;y<=23;y++){const r=(y%3===0?1:.86)*6.4*(1-(y-4)/20.5);p.disc(C0,y,Z,r,(a,c)=>{const q=hash(a,y,c),e=Math.hypot(a,c)>r-1.3;return e&&q<.1?GLOW:e&&q<.17?BXCO+4:e&&q<.22?GOLDL:PINE},r-2.4)}p.box(C0,23,Z,C0,25,Z,GOLDL);p(C0-1,24,Z,GOLDL);p(C0+1,24,Z,GOLDL);
  for(let k=0;k<12;k++){const t=k*Math.PI/6,cu=Math.cos(t),cw=Math.sin(t);for(let i=3;i<=17;i++){const u=C0+cu*i*1.25,w=Z+cw*i,y=Math.round(20-i*.92);if(w<50||Math.hypot(u,w)>95)continue;p(u,y,w,CHAIN);if(i%3===0)p(u,y-1,w,LANTERN)}}
  for(const[u,w]of[[-44,60],[-36,60],[-28,60],[16,60],[24,60],[32,60],[-44,70],[-36,70],[24,70],[32,70],[-34,80],[-26,80],[14,80],[22,80],[-16,56],[4,56],[-14,87],[2,87]]){const s=w<72?1:-1;p.box(u-2,0,w-2,u+2,0,w+2,BXWD+1);p.box(u-2,1,w-s*2,u+2,3,w-s*2,BXWD+9);for(const x of[-2,2]){p.box(u+x,1,w-1,u+x,3,w+1,BXWD+9)}p.box(u-1,1,w+s,u+1,1,w+s,BXWD+1);p(u-1,2,w-s,[BREAD_B,GIFTB,BARREL,BOOKSH][(u+60)%4]);p(u+1,2,w-s,GIFTB);p(u+1,1,w-s,BARREL);p(u-1,1,w-s,BARREL);p(u,3,w,LANTERN);for(let i=0;i<3;i++)p.box(u-3+i,4+i,w-3+i,u+3-i,4+i,w+3-i,BXCO+4);p(u,7,w,GOLDL)}}
const BREAD_B=PUMPKIN;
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
  rdeGab(p,-78,-11,-26,11,31,1.25,R,0,K);for(const s of[-1,1])for(let u=-78;u<=-26;u+=2)p(u,30,s*12,C);
  // 老虎窗
  for(let u=-70;u<=-34;u+=9)for(const s of[-1,1]){p.box(u-1,33,s*9,u+1,36,s*9,K);p(u,34,s*9,GLASS);p(u,35,s*9,GLASS);p.box(u-1,33,s*8,u+1,36,s*7,AIR);p.box(u-2,37,Math.min(s*9,s*6),u+2,37,Math.max(s*9,s*6),R);p.box(u-1,38,Math.min(s*9,s*6),u+1,38,Math.max(s*9,s*6),R);p.box(u,39,Math.min(s*9,s*6),u,39,Math.max(s*9,s*6),R)}
  // 山牆：東面有溼壁畫和獅子，西面有騎士像與兩層陽台
  for(const[u,s]of[[-26,1],[-78,-1]]){for(const w of[-3,0,3])for(let y=33;y<=38;y++)if(y<37||w===0)p(u,y,w,y===33?C:GLASS);for(let y=0;y<4;y++)p(u,45+y,0,y<1?C:GOLDL);p(u,41,0,GLASS);p(u,42,0,GLASS)}
  p.box(-25,45,0,-24,46,0,GOLDL);p(-24,47,0,GOLDL);const FR=['..aaa..','.abcba.','.acdca.','.abdba.','.acbca.','.aaaaa.'];for(const w of[-7,7])ncPic(p,w-3,17,-26,FR,{a:GOLDL,b:BXCO+4,c:BXCO+9,d:BXCO+6},1);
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
  p.box(-56,22,-10,-27,22,10,BXWD+1);p.box(-57,23,-10,-57,31,10,BXWD+9);for(let w=-9;w<=9;w++){const h=Math.min(35,30+Math.round((10-Math.abs(w))*.8));for(let u=-56;u<=-27;u++)p(u,h,w,(u%4===0||w%3===0)?GOLDL:BXWD+9)}for(let w=-6;w<=6;w++)for(let y=24;y<=29;y++)p(-56,y,w,y===24||y===29||w%4===0?GOLDL:hash(w,y,4)<.5?LEAVES:y>27?BXCO+8:BXCO+7);p.box(-56,23,-6,-53,23,6,BXWD+9);for(const u of[-49,-42,-35])for(const w of[-4,4]){p.box(u-1,28,w,u+1,28,w,GOLDL);p.box(u,28,w-1,u,28,w+1,GOLDL);p.box(u,29,w,u,33,w,CHAIN);for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])p(u+a,29,w+c,LANTERN)}p.box(-57,23,8,-57,25,9,AIR);p.chest(-55,24,0,1,2);for(let u=-52;u<=-28;u+=4)for(const w of[-9,9]){p(u,27,w,LANTERN);p.box(u,23,w,u,26,w,GOLDL)}
  // 牆面的彩繪：避開窗戶
  {const PT=(a,y)=>y===23?BXWD+9:a%4===0||y===29?GOLDL:y%3===0?SANDSTONE:hash(a>>1,y>>1,6)<.5?BXCO+4:TERRA,ok=(a,y,n)=>{const v=wf(a,y-4,n);return v!==GLASS&&v!==LITW};for(let y=23;y<=29;y++){for(let w=-9;w<=9;w++)if(ok(w,y,11))p(-27,y,w,PT(w+20,y));for(let u=-56;u<=-28;u++)for(const w of[-10,10])if(ok(u+52,y,26)&&ok(u+52,y,5)&&!(w<0&&u>=-37&&u<=-31&&y<26)&&!(w>0&&Math.abs(u+52)<4))p(u,y,w,PT(u+80,y))}}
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
   for(const s of[-1,1]){rdeTub(p,75,-12,20,s*15,4.4,(a,c,y)=>y<4?SBRICK:y%6===0?Y:y>4&&y%6>2&&y%6<5&&(a===0||c===0)?GLASS:B);for(let i=0;i<2;i++)p.disc(75,20+i,s*15,5.2,Y,3.4);p.disc(75,20,s*15,4,rdeC(1));p.disc(75,22,s*15,5.2,(a,c)=>Math.round(Math.atan2(c,a)*4)%2===0?B:AIR,4.2)}for(const w of[-4,4])p(78,4,w,LANTERN);for(const u of[62,65,68,71,74])for(const w of[-2,2])p(u,5,w,LANTERN);p(68,8,0,LANTERN);p.box(62,1,-4,62,3,-4,AIR);p.box(61,1,-13,75,1,-5,AIR)}
  for(const[u,w]of[[34,0],[48,0],[48,12],[34,12]]){p.box(u,1,w,u,3,w,LPOST);p(u,4,w,LHEAD+1)}for(const[u,w]of[[-14,-2],[2,-2]]){p(u,5,w,BXWA+3);p(u,6,w,LANTERN)}
  p.chest(30,1,18,4,1)}
/* 王座廳：20×13 公尺、兩層柱廊（下層紅、上層藍）、金底壁畫、藍色星空圓頂、皇冠吊燈、動物馬賽克地板；沒有王座（國王過世時還沒做好） */
function rdeThr(p){const u0=-77,u1=-58,uc=-68;for(let w=-10;w<=10;w++)p.box(u0,17,w,u1,Math.min(34,29+Math.floor((11-Math.abs(w))*1.2)),w,AIR);for(let u=u0;u<=u1;u++)for(let w=-10;w<=10;w++){const d=Math.hypot(u-uc,w-2),e=Math.max(Math.abs(u-uc+.5)/9.5,Math.abs(w)/10);p(u,16,w,d<1.6?BXCO+9:d<2.6?GOLDL:d<4?BXCO+7:d<5?BXCO+12:d<6?GOLDL:e>.9?BXCO+4:(u+w)%4===0||(u-w)%4===0?SANDSTONE:hash(u>>1,2,w>>1)<.4?TERRA:BXCO+12);
    const V=Math.hypot(u-uc,(w-1)*.95),vy=Math.round(26+Math.sqrt(Math.max(0,81-V*V))*.62);if(vy<=34&&V<9&&vy<29+(11-Math.abs(w))*1.2)for(let y=vy;y<=vy+1;y++)p(u,y,w,y>vy?CALCITE:V<1.5?GOLDL:hash(u,3,w)<.16?GLOW:BXCO+9);else p(u,26,w,GOLDL)}
  for(let y=17;y<=25;y++)for(let w=-10;w<=10;w++)for(const u of[u0,u1])if(u===u1||!(Math.abs(w)<7&&y<24))p(u,y,w,y===21||y===25?BXCO+4:hash(u,y>>1,w>>1)<.22?BXCO+9:hash(w>>1,y>>1,2)<.2?BXCO+4:GOLDL);
  for(const u of[-74,-62])for(let w=-7;w<=10;w+=4){for(let y=17;y<=20;y++)p(u,y,w,y===17||y===20?GOLDL:BXCO+4);p(u,21,w,SANDSTONE);for(let y=22;y<=25;y++)p(u,y,w,y===22||y===25?GOLDL:BXCO+9)}for(const u of[-74,-62])for(let w=-7;w<=10;w++){p(u,21,w,(w&1)?GOLDL:SANDSTONE);if((w+7)%4&&w<10)p(u,22,w,BXPN+1)}
  for(let i=0;i<5;i++)p.box(-71+(i>3?0:0),17,-6-i,-65,17+i,-6-i,BXCO);for(let y=17;y<=26;y++)for(let u=-72;u<=-64;u++){const h=y<22?4:Math.sqrt(Math.max(0,16-(y-22)**2));if(Math.abs(u-uc)<=h&&y>21)p(u,y,-10,Math.hypot(u-uc,y-24)<1.3?BXCO+4:Math.hypot(u-uc,y-24)<2.2?BXCO+8:GOLDL)}
  p.box(uc,28,1,uc,33,1,CHAIN);p.disc(uc,25,1,2.4,GOLDL,1.4);p.disc(uc,27,1,1.4,GOLDL,.4);for(let k=0;k<8;k++){const t=k*Math.PI/4;p(uc+Math.cos(t)*2.6,26,1+Math.sin(t)*2.6,LANTERN)}p(uc,26,1,GOLDL);p(uc,27,1,GOLDL);for(const u of[-76,-60])for(const w of[-5,3,9])p(u,20,w,LANTERN);p.box(u1,17,-1,u1,19,1,AIR);p.box(-57,17,-1,-57,19,1,AIR);p.box(-78,17,-1,-78,19,1,AIR);p.chest(uc-3,17,9,4,1)}
/* 瑪麗安橋：實際跨距約 35 公尺、高出波拉特瀑布約 90 公尺；遊戲跨距 35、高 83 格 */
function rdeMar(p){for(let u=-23;u<=22;u++){const s=Math.abs(u)<=18;p.box(u,0,-1,u,0,1,BXWD+9);for(const w of[-2,2]){p(u,0,w,EIFF);p(u,1,w,BXPN+1);if(s){const b=Math.round(-2-(u/18)**2*7);p(u,b,w,EIFF);p(u,-1,w,EIFF);if(u%4===0)for(let y=b;y<0;y++)p(u,y,w,EIFF);else p(u,b+Math.round((((u%4)+4)%4)/4*(-1-b)),w,EIFF)}}if(s&&u%4===0){const b=Math.round(-2-(u/18)**2*7);for(let w=-1;w<=1;w++)p(u,b,w,EIFF)}}for(const s of[-1,1])for(let y=-14;y<0;y++)p.box(s*20-2,y,-3,s*20+2,y,3,SBRICK);p.chest(-21,1,0,1,1)}
/* ---------- 布蘭登堡門 ----------
   實際：寬 62.5（含兩側門房）、深 11、高 26 公尺（含四馬戰車；門體 20.3）、12 根多立克柱高 13.5 公尺、中央通道 5.65 公尺
   遊戲：寬 63、深 11、高 26、柱高 14、中央通道 5 格 */
function rdeBra(p){const K=SANDSTONE,C=SANDSTONE,L=CALCITE,WL=[3,9,15];
  p.box(-9,0,-33,20,0,33,rdeC(1));p.box(-6,0,-17,6,0,17,SBRICK);
  for(const s of[-1,1])for(const a of WL){p.box(-3,1,Math.min(s*a,s*(a+1)),3,14,Math.max(s*a,s*(a+1)),K);for(const u of[-5,4]){const w0=Math.min(s*a,s*(a+1));for(let y=1;y<=14;y++)p.box(u,y,w0,u+1,y,w0+1,y===1||y===14?C:K);p.box(u-(u<0?0:0),14,w0-(1),u+1,14,w0+2,C);p.box(u<0?u-1:u,1,w0-1+0,u<0?u+1:u+2,1,w0+2,K)}for(const u of[-3,3])for(let y=8;y<=11;y++)for(const w of[s*a-(s>0?1:-1),s*(a+1)+(s>0?1:-1)])if(Math.abs(w)<17)p(u>0?1:-1,y,w,y===8||y===11?L:C)}
  // 楣樑、三槽板與浮雕、簷口、階梯狀的頂樓
  p.box(-6,15,-17,6,15,17,K);for(let w=-17;w<=17;w++)for(let u=-6;u<=6;u++){const e=Math.abs(w)===17||Math.abs(u)===6,t=Math.abs(w)===17?u:w;p(u,16,w,e?(t%3===0?L:C):K);if(e)p(u,17,w,t%3===0?L:K)}p.box(-7,18,-18,7,18,18,L);for(let y=19;y<=20;y++)p.box(-5,y,-15,5,y,15,K);p.box(-4,20,-7,5,21,7,K);for(let w=-7;w<=7;w++)for(const u of[-5,6]){p(u,19,w,hash(w,1,u)<.5?C:L);p(u,20,w,hash(w,2,u)<.4?L:C);p(u,21,w,L)}for(let y=19;y<=20;y++)p.box(-4,y,-14,4,y,14,K);
  // 四馬戰車：勝利女神駕車往東（巴黎廣場）
  const Q=COPG,E=CU2;p.box(-4,22,-5,5,22,5,K);for(const w of[-4,-2,2,4]){p(1,23,w,Q);p(4,23,w,Q);p.box(0,24,w,4,24,w,Q);p.box(4,25,w,5,25,w,Q);p(5,26,w,Q);p(6,26,w,E);p(0,23,w,E)}
  p.box(-3,23,-1,-1,23,1,E);for(const w of[-1,1]){p.box(-3,24,w,-1,24,w,Q)}p(-1,24,0,Q);p(-3,23,-2,E);p(-3,23,2,E);p.box(-2,24,0,-2,26,0,E);p(-2,27,0,GOLDL);p(-2,26,-1,E);p(-2,26,1,E);p(-3,26,-1,Q);p(-3,26,1,Q);p(-3,27,-1,Q);p(-3,27,1,Q);p.box(-1,25,1,-1,28,1,BXPN+1);p(-1,28,1,E)
  // 兩側門房：多立克柱廊與山牆
  for(const s of[-1,1]){const a=Math.min(s*20,s*30),b=Math.max(s*20,s*30);p.room(-4,1,a+1,14,7,b-1,(u,y,w)=>y===7?C:y>2&&y<6&&u%4===2&&(w===a+1||w===b-1)?GLASS:K);p.box(-6,0,a-1,16,0,b+1,C);p.box(-6,8,a-1,16,8,b+1,K);for(let u=-6;u<=16;u++)for(const w of[a-1,b+1])p(u,9,w,u%3===0?L:K);for(let w=a-1;w<=b+1;w++)for(const u of[-6,16])p(u,9,w,w%3===0?L:K);p.box(-5,9,a,15,9,b,K);rdeGab(p,-6,a-1,16,b+1,10,.5,COPG,0,C);for(let u=-5;u<=15;u+=4)for(const w of[a-1,b+1])for(let y=1;y<=7;y++)p(u,y,w,y===7?C:K);for(let w=a+2;w<b;w+=3)for(const u of[-6,16])for(let y=1;y<=7;y++)p(u,y,w,y===7?C:K);p.box(14,1,s*25-1,14,4,s*25+1,AIR);p.box(-3,0,a+2,13,0,b-2,BXWD+9);for(const u of[-1,5,11])p(u,6,s*25,LANTERN);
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
  // 停在東岸的萊茵河遊船：長 65 公尺、三層甲板
  if(x1>200)for(let i=0;i<=65;i++)for(let j=0;j<=11;j++){const e=i<12?Math.max(0,(12-i)*.45):i>61?(i-61)*.5:0,m=Math.abs(j-5.5);if(m>5.6-e)continue;const E2=m>4.5-e||i===65,x=168+j,w=48+i;for(let y=-4;y<=0;y++)if(E2||y===-4)P(x,y,w,y<-1?BXCO+9:BXCO);P(x,0,w,BXWD+1);if(i>10&&i<60)for(let y=1;y<=8;y++){const n=y>4?1:0,ee=(m>4.5-n&&m<=5.5-n)||i===11+n*3||i===59-n*5;if(i<11+n*3||i>59-n*5||m>5.5-n)continue;P(x,y,w,y===4||y===8?BXCO:ee?(y%4===1?BXCO:i%5===0?BXCO:GLASS):AIR)}if(i>16&&i<54&&m>4&&m<=5)P(x,9,w,BXPN+1);if(i===16&&m<2)for(let y=9;y<=11;y++)P(x,y,w,y===10?GLASS:BXCO);if(e===0&&E2&&(i<=10||i>=60))P(x,1,w,BXPN+1)}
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
  house(26,-22,40,-9,3,4,.12,TERRA);p.box(38,1,-20,38,3,-12,BOOKSH);T(33,-14,DTAB);house(26,13,40,25,3,3,.85,BXCO+12);for(let w=15;w<24;w+=2){T(38,w,BXCO+4+(w%5));T(38,w+1,GIFTB)}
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
/* ==================== 第二個世界：伊比利亞與莫斯科 ==================== */
const RIBG=12;
/* 巴塞隆納的八角街廓：每 133 公尺一格、街寬 20、切角 */
function ribBlk(u,w){const A=133,x=((u+66+A*9)%A)-66,z=((w+66+A*9)%A)-66,a=Math.abs(x),b=Math.abs(z);return[a,b,Math.max(a,b,(a+b)*.7071+9),Math.round((u-x)/A),Math.round((w-z)/A),x,z]}
const RIBC=[SANDSTONE,CALCITE,TERRA,SANDSTONE,ROSES,CALCITE,BXCO+1,SANDSTONE];
function ribHt(u,w){// 阿爾罕布拉宮的丘陵
  let h=RIBG;const d=Math.hypot((u+330)*.8,w-300);if(w>90&&u<-60)h=RIBG+Math.max(0,sm(0,1,clamp((190-d)/70,0,1)))*26;if(w>330&&u<120)h=Math.max(h,RIBG+sm(360,640,w+rdeN(u,w)*60)*sm(-20,140,120-u)*(70+rdeN(u,w)*60));return Math.round(h)}
const ribRiv=(u,w)=>Math.abs(w-150-Math.sin(u/70)*8)-34;
function ribCol(u,w,set){set(0,BEDROCK);
  if(u>70&&w>40&&ribRiv(u,w)<0&&u>70){const d=-ribRiv(u,w),q=u<78+Math.sin(w/9)*3;if(!q){const h=RIBG-2-Math.min(5,d/3|0);if(Math.abs(u-258)<=7){for(let y=1;y<=h;y++)set(y,STONE);for(let y=h+1;y<RIBG-2;y++)set(y,WATER);set(RIBG-1,rdeC(1));set(RIBG,Math.abs(u-258)>4?rdeC(1):Math.abs(u-258)===0&&w%6<3?ROADL:ROAD);if(Math.abs(u-258)===7){set(RIBG+1,BXWA+1);if(w%12===0){set(RIBG+2,SBRICK);set(RIBG+3,LANTERN)}}return}for(let y=1;y<h;y++)set(y,STONE);set(h,SAND);for(let y=h+1;y<RIBG;y++)set(y,WATER);return}}
  const h=ribHt(u,w);let sf=GRASS;const bcn=w<82&&w>-420&&u>-420&&u<440;
  if(bcn){for(let y=1;y<h;y++)set(y,STONE);const[a,b,m,i,j,x,z]=ribBlk(u,w),park=(j===0&&(i===1||i===-1)),sf0=i===0&&j===0;if(m>56&&!sf0||sf0&&m>=57){const c=m>=61;set(h,c?(a<b?(a===0&&false?0:z===66&&a%6<3?ROADL+1:ROAD):x===66&&b%6<3?ROADL:ROAD):((u+w)%5===0||(u-w)%5===0?rdeC(2):rdeC(1)));return}
    if(sf0){set(h,rdeC(1));return}
    if(park){const pond=i===1?Math.hypot(x,z)<18:false;if(pond){set(h-2,SAND);set(h-1,WATER);set(h,Math.hypot(x,z)>17?SANDSTONE:WATER);return}set(h,Math.abs(x-z)<3||Math.abs(x+z)<3||m>52?SAND:GRASS);if(hash(u,51,w)<.05&&m<=52&&Math.abs(x-z)>=3&&Math.abs(x+z)>=3)set(h+1,TALLGRASS);return}
    // 街廓四邊的樓房（六到七層，約 22 公尺），中間是綠地
    const e=56-m,dp=18;if(e>dp){set(h,GRASS);if(hash(u,51,w)<.03)set(h+1,TALLGRASS);return}
    const cham=(a+b)*.7071+9>=Math.max(a,b),side=cham?2+(x>0?1:0)+(z>0?2:0):a>b?(x>0?0:1):(z>0?6:7),al=cham?Math.round((x*Math.sign(z)-z*Math.sign(x))*.5*(x*z>0?1:-1)+40):(a>b?z:x)+56,li=Math.floor(al/14),o=((al%14)+14)%14,q=hash(i*9+side,j*7+li,3),H=20+(q*3|0)*3,F=e<1||e>=dp-1,K=RIBC[q*61%8|0];
    set(h,rdeC(1));for(let y=1;y<=H;y++){let b2=0;if(F){const f=(y-6)%3,v=o%4;b2=y<=5?(v===1||v===2?(y<4?GLASS:K):K):y===6||y===H?rdeC(0):(v===1||v===2)&&f!==0?(hash(al,y,i)<.14?LITW:v===1?GLASS:GLASS):f===0&&(v===1||v===2)?rdeC(0):K}else if(y===H)b2=TERRA;else if(o===0)b2=K;if(b2)set(h+y,b2)}if(F)set(h+H+1,SANDSTONE);else if(e>3&&hash(al,i,j)<.01)set(h+H+1,TERRA);return}
  if(u>70&&w>40){// 莫斯科：紅場
    const riv=ribRiv(u,w),sq=u>=214&&u<=300&&w>=192&&w<=470;if(riv<4)sf=rdeC(1);else if(sq)sf=(u+w)%7===0?rdeC(2):hash(u,3,w)<.4?SBRICK:COBBLE;else if(u>=324&&u<=430&&w>205&&w<470)sf=(u-324)%26<4||(w-205)%40<5?rdeC(1):GRASS;else if(u>140&&u<214&&w>192&&w<480||w>86&&w<=120&&u<330||w>470&&w<476&&u<330)sf=rdeC(1);for(let y=1;y<h;y++)set(y,y>h-3?DIRT:STONE);if(riv<4&&riv>=0){set(h,SBRICK);return}set(h,sf);
    // 紅場西邊的古姆百貨：三條玻璃拱廊
    if(u>=155&&u<=211&&w>=262&&w<=450){const e=Math.min(u-155,211-u,w-262,450-w),o=((u===155||u===211?w:u)%6+6)%6,HH=e<3?22:18;if(e===0){for(let y=1;y<=22;y++)set(h+y,y%7===0||y>20?rdeC(0):o===0?CALCITE:o!==3&&y%7>1&&y%7<6?(hash(u,y,w)<.3?LITW:GLASS):SANDSTONE);if(o===0)set(h+23,rdeC(0))}else{const g=(u-155)%19;set(h+HH+(e>=3&&g>6&&g<13?3-(Math.abs(g-9.5)|0):0),e>=3&&g>6&&g<13?GLASS:COPG);if(e===3)for(let y=1;y<=HH;y++)set(h+y,rdeC(1))}}
    else if(sf===GRASS&&hash(u,51,w)<.04)set(h+1,TALLGRASS);return}
  const dq=Math.hypot(u+330,w-300);let gd=0;if(dq<118){const x=u+318,z=w-300,a=((x%16)+16)%16,b=((z%16)+16)%16;if(x>-66&&x<40&&z>-58&&z<34||a<3||b<3)sf=hash(u,4,w)<.5?SANDSTONE:SAND;else gd=a===3||a===15||b===3||b===15?1:hash(u,8,w)<.3?2:0}for(let y=1;y<h;y++)set(y,y>h-3?DIRT:STONE);if(h>RIBG+48)sf=h>RIBG+92?SNOW:hash(u>>2,3,w>>2)<.5?STONE:GRASS;
  if(rdePl(RIBP,u,w)[0]<3.2)sf=SANDSTONE;set(h,sf);if(gd&&sf===GRASS)set(h+1,gd===1?LEAVES:[FLOWER_R,WFL,WFL+3,FLOWER_Y][hash(u>>4,9,w>>4)*4|0]);else if(sf===GRASS&&dq>=118){const q=hash(u,51,w);if(q<.03)set(h+1,TALLGRASS);else if(q<.036)set(h+1,WFL)}}
const RIBP=[[-66,70,0],[-90,120,0],[-120,200,0],[-190,262,0],[-226,290,0]],RIBQ=[[-66,90,0],[70,96,0],[200,100,0],[258,108,0]];
function ribTrees(u,w,put){const tr=(h,th,R,k=LEAVES)=>{for(let y=1;y<=th;y++)put(u,h+y,w,LOG,1);for(let a=-R;a<=R;a++)for(let b=-2;b<=R;b++)for(let c=-R;c<=R;c++)if((a*a+c*c)/(R*R)+b*b/(R*R)<1.05-hash(u+a,b,w+c)*.25)put(u+a,h+th+b,w+c,k)};
  if(w<82&&w>-420&&u>-420&&u<440){const[a,b,m,i,j,x,z]=ribBlk(u,w),sf=i===0&&j===0;if((a===59&&b<50&&b%8===0||b===59&&a<50&&a%8===0)&&m<61){if((a===59?b:a)%24===8){for(let y=1;y<=5;y++)put(u,RIBG+y,w,LPOST);put(u,RIBG+6,w,LHEAD+1)}else tr(RIBG,6,2)}else if(!sf&&!(j===0&&i===1&&(b<30||x>40))&&m<52&&hash(u,7,w)<((j===0&&(i===1||i===-1))?.02:.006)&&!(i===1&&j===0&&Math.hypot(x,z)<22)&&(56-m>22||j===0&&Math.abs(i)===1&&Math.abs(x-z)>5&&Math.abs(x+z)>5))tr(RIBG,6,3);return}
  if(hash(u,7,w)>(Math.hypot(u+330,w-300)<119?.8:.012))return;if(thmNear(ribT,u,w,5)||u>70&&(w<192||u>138&&u<330&&w<482||ribHt(u,w)>RIBG+60)||rdePl(RIBP,u,w)[0]<7||rdePl(RIBQ,u,w)[0]<7)return;const h=ribHt(u,w);if(h>RIBG+60)return;if(Math.hypot(u+330,w-300)<119&&(u+318>-68&&u+318<42&&w-300>-60&&w-300<36||(((u+318)%16)+16)%16!==9||(((w-300)%16)+16)%16!==9))return;
  if(u<20&&hash(u,3,w)<.5){const th=10+(hash(u,5,w)*6|0);put(u,h+1,w,LOG,1);for(let y=2;y<=th;y++){put(u,h+y,w,PINE,1);if(y>2&&y<th-1)for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])put(u+a,h+y,w+c,PINE)}}else tr(h,6,3)}
/* ---------- 聖家堂 ----------
   實際：耶穌塔 172.5、聖母塔 138、四福音塔 135、誕生立面鐘塔 98～107、受難立面 107～112、內部長 90、側翼長 60、中殿寬 45、中殿拱頂 45、交會處 60 公尺
   遊戲：172、138、135、98／107、107／112、長 90、側翼 60、寬 45、拱頂 45、交會處 60 格。北邊是半圓後殿、東邊誕生立面、西邊受難立面、南邊榮耀立面 */
const ribS=(u,y,w)=>{const q=hash(u>>1,y>>1,w>>1);return q<.86?SANDSTONE:q<.95?CALCITE:BXCO+1};
/* 拋物線塔：外殼、直條開口、彩色塔尖。w0 是開口幾條 */
function ribTow(p,U,W,y0,H,r0,o={}){const n=o.n||12,top=H-(o.pin==null?14:o.pin),K=o.k||ribS;for(let y=y0;y<=top;y++){const t=(y-(o.b||0))/(top+6-(o.b||0)),R=Math.max(1.6,r0*Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,t),o.e||2))));for(let a=-Math.ceil(R);a<=R;a++)for(let c=-Math.ceil(R);c<=R;c++){const d=Math.hypot(a,c);if(d>R+.35||d<=R-1.1)continue;const an=(Math.atan2(c,a)/Math.PI/2+1)*n,f=an-Math.floor(an),open=y>(o.o||y0+8)&&y<top-4&&f>.3&&f<.72&&((y+(Math.floor(an)&1)*2)%5!==0);p(U+a,y,W+c,open?(o.g?o.g(Math.floor(an),y):AIR):typeof K==='function'?K(U+a,y,W+c):K)}}
  if(o.pin!==0){const P=o.pin||14;for(let i=0;i<P;i++){const y=top+i,r=i<P*.35?1.4:i<P*.6?.9:i<P*.85?1.9:0;p.disc(U,y,W,r,(a,c)=>i<P*.35?(i%2?GOLDL:BXCO+4):i<P*.6?BXCO+6:(a+c&1)?BXCO:o.c||BXCO+4)}p(U,H,W,BXCO)}}
function ribSag(p){const S=(u,y,w,k)=>p(u,y,w,k||ribS(Math.round(u),Math.round(y),Math.round(w)));
  // 平面：中殿 |u|<=22、w -10..45；側翼 |u|<=30、w -30..-1（三廊）；後殿半圓中心 w=-28、半徑 22
  const inP=(u,w)=>{const a=Math.abs(u);return a<=22&&w>=-28&&w<=45||a<=30&&w>=-30&&w<=0||w<-28&&Math.hypot(u,w+28)<=22.4},edge=(u,w)=>!inP(u+1,w)||!inP(u-1,w)||!inP(u,w+1)||!inP(u,w-1);
  const CX=[-22.5,-15,-7.5,7.5,15,22.5],CZ=[-30,-22.5,-7.5,0,7.5,15,22.5,30,37.5,45];
  // 柱網（樹狀柱）：[u,w,粗細,分枝高,材質]
  const COL=[];for(const w of[7.5,15,22.5,30,37.5])for(const s of[-1,1]){COL.push([s*7.5,w,1.3,22,BXCO+1]);COL.push([s*15,w,1.1,15,SANDSTONE])}for(const s of[-1,1]){for(const w of[-22,-7])COL.push([s*7.5,w,2.3,30,TERRA]);for(const w of[-22,-7,0])COL.push([s*15,w,1.3,20,BASALT]);for(const w of[-22,-7])COL.push([s*23,w,1.3,18,BXCO+2])}for(let k=0;k<=6;k++){const t=Math.PI+k/6*Math.PI;if(k>0&&k<6)COL.push([Math.cos(t)*11,-28+Math.sin(t)*11,1.4,20,BXCO+1])}
  const hall=(u,w)=>{const a=Math.abs(u);return a<=7.5&&w>=-22&&w<=-7?60:a<=7.5&&w<-22?(Math.hypot(u,w+28)<11||w>-28?70:30):a<=7.5?45:w>=-22&&w<=-7&&a<=30?45:30},wn=hash;
  for(let u=-30;u<=30;u++)for(let w=-51;w<=45;w++){if(!inP(u,w))continue;p(u,0,w,Math.hypot(u,w+14)<3?GOLDL:u%8===0||w%8===0?BXCO+1:CALCITE);if(edge(u,w))continue;
    // 拱頂：雙曲面的星形，柱頂周圍往下收，中間是透光的圓孔
    const h=hall(u,w);let dm=99;for(const c of COL)dm=Math.min(dm,Math.hypot(u-c[0],w-c[1]));const v=Math.round(h-Math.max(0,3.4-dm)*1.7),st=(Math.abs(u%8)===4&&Math.abs(w%8)===4);for(let y=v;y<=h+1;y++)p(u,y,w,y===v&&dm>3?(st||u%4===0&&w%4===0?SEALAN:(Math.abs(Math.abs(u%8)-4)===Math.abs(Math.abs(w%8)-4)?GOLDL:y%2?CALCITE:BXCO)):CALCITE);p(u,h+2,w,(u+w)%3?SANDSTONE:TERRA)}
  // 不同高度的廳之間的牆：開滿彩色高窗
  for(let u=-30;u<=30;u++)for(let w=-51;w<=45;w++){if(!inP(u,w)||edge(u,w))continue;const h=hall(u,w);for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])if(inP(u+a,w+c)&&!edge(u+a,w+c)){const g=hall(u+a,w+c);if(g<h)for(let y=g;y<=h;y++){const t=a?w:u,z=((t%8)+8)%8;p(u,y,w,z>1&&z<7&&y>g+3&&y<h-3&&!(z===4&&y%6===0)?ribGl(u,y,w):CALCITE)}}}
  // 外牆：兩層大窗，東邊冷色、西邊暖色
  for(let u=-30;u<=30;u++)for(let w=-51;w<=45;w++){if(!inP(u,w)||!edge(u,w))continue;const ap=w<-28,t=ap?Math.round((Math.atan2(w+28,u)+Math.PI)*22/7.5*7.5):Math.abs(u)===22||Math.abs(u)===30?w+75:u+75,z=((t%8)+8)%8,x=Math.abs(z-4);for(let y=1;y<=31;y++){const L=y<16?[3,11]:[17,25],k=y<=L[0]?0:y<=L[1]?(x<=2):(x<=2&&y-L[1]<=3-x),r=Math.hypot(x,y-L[1]+0);S(u,y,w,k?(x===0&&y%5===0?CALCITE:ribGl(u,y,w)):y===15||y===31?CALCITE:0)}if(x===4){S(u,32,w);for(let y=32;y<=38;y++)S(u,y,w);p(u,39,w,[BXCO+4,BXCO+6,BXCO+5,BXCO+7][t&3]);p(u,40,w,[BXCO+4,BXCO+6,BXCO+5,BXCO+7][t&3])}else if(x<=2)for(let y=32;y<=36-x;y++)S(u,y,w)}
  // 樹狀柱：往上分成四枝，再分小枝
  for(const[U,W,r,b,k]of COL){for(let y=1;y<=b;y++){const R=y<3?r+.7:r;p.disc(U,y,W,R,(a,c)=>y<3?BXCO+2:(Math.round(Math.atan2(c,a)*4+y/6)&1)?k:k===BASALT?BXCO+2:k===TERRA?SANDSTONE:CALCITE)}p.disc(U,b,W,r+1.2,(a,c)=>Math.hypot(a,c)>r?GOLDL:LITW);p.disc(U,b+1,W,r+.8,CALCITE);for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]]){p(U+a*(r+1.6),b+1,W+c*(r+1.6),SEALAN);p(U+a*(r+1),8,W+c*(r+1),LANTERN)}const H=Math.min(hall(Math.round(U*.8),Math.round(W)),hall(Math.round(U),Math.round(W)))-1,HH=Math.max(H,b+6);for(const a of[-1,1])for(const c of[-1,1])for(let y=b+2;y<=HH;y++){const t=(y-b)/(HH-b),d=.6+t*t*3+t*.8;p(U+a*d,y,W+c*d,CALCITE);if(t<.5)p(U+a*d*.5,y,W+c*d*.5,CALCITE);if(t>.55){p(U+a*(d+(t-.55)*5),y,W+c*d*.7,CALCITE);p(U+a*d*.7,y,W+c*(d+(t-.55)*5),CALCITE)}}}
  ribIn(p);
  // 屋頂上的塔：四福音塔、聖母塔、耶穌塔（十七公尺寬的十字）
  for(const[a,c]of[[-11,-26],[11,-26],[-11,-4],[11,-4]])ribTow(p,a,c,46,135,5.4,{n:10,b:20,pin:10,o:60,e:1.7,c:BXCO+6,g:(i,y)=>y%9<5?BXPN:SANDSTONE});
  ribTow(p,0,-37,60,138,8,{n:12,b:30,pin:12,o:72,e:1.8,c:BXCO+9,g:(i,y)=>y%8<5?SGLASS+2:SANDSTONE});p.disc(0,129,-37,2.4,BXCO+9);for(let k=0;k<12;k++){const t=k*Math.PI/6;for(let i=1;i<4;i++)p(Math.cos(t)*i,132+Math.sin(t)*i,-37,GOLDL)}p.box(0,132,-37,0,138,-37,GLOW);
  ribTow(p,0,-15,62,158,9.6,{n:12,b:30,pin:0,o:74,e:1.8,g:(i,y)=>y%10<7?((i+y)%3?BXPN:SGLASS+1):CALCITE});for(let i=0;i<4;i++)p.disc(0,155+i,-15,3.4-i*.4,BXCO+(i&1?1:0));p.box(-1,158,-16,1,172,-14,BXCO);p.box(-6,164,-16,6,167,-14,BXCO);p.box(-1,164,-21,1,167,-9,BXCO);for(const[a,b,c]of[[0,166,-13],[0,170,-13],[0,166,-17],[-5,166,-13],[5,166,-13]])p(a,b,c,GLASS);p(0,172,-15,GLOW);
  // 南北長屋頂上的小三角牆
  for(let w=4;w<=44;w+=8)for(const s of[-1,1]){for(let i=0;i<=5;i++)p.box(s*8,46,w-4+i,s*8,46+i+3,w+4-i,SANDSTONE);p(s*8,55,w,[BXCO+4,BXCO+6,BXCO+5][(w>>3)%3])}
  ribNat(p);ribPas(p);ribGlo(p);
  // 升降光柱：誕生立面南側的塔，63 公尺高的小橋
  const X=36,Z=-5;p.box(X,1,Z,X,64,Z,GLIFT);p.chest(X-2,65,Z,1,2);p.chest(-4,1,-30,5,1);p.chest(-14,1,40,4,1);p.chest(18,1,26,3,1)}
/* 玻璃的顏色跟著方向走：誕生面（東）藍綠、受難面（西）紅橘黃 */
const ribGl=(u,y,w)=>{const q=hash(u,y,w);return u>2?(q<.5?SGLASS+2:q<.85?SGLASS+3:BXPN0):u<-2?(q<.5?SGLASS:q<.9?SGLASS+1:BXPN0):q<.3?SGLASS+1:q<.6?GLASS:q<.8?SGLASS+2:SGLASS},BXPN0=GLASS;
function ribIn(p){// 聖壇、華蓋與懸著的十字架、長椅、管風琴
  p.disc(0,0,-20,10,BXCO);for(let i=1;i<=2;i++)p.disc(0,i,-24,9-i*2,BXCO+1);p.box(-2,3,-22,2,3,-22,ROSES);p.disc(0,16,-22,4,(a,c)=>Math.hypot(a,c)>2.6?GOLDL:BXCO+6);for(let k=0;k<10;k++){const t=k*Math.PI/5;p(Math.cos(t)*4,15,-22+Math.sin(t)*4,LANTERN)}p.box(0,17,-22,0,57,-22,CHAIN);p.box(0,9,-22,0,14,-22,BXWD+9);p.box(-2,12,-22,2,12,-22,BXWD+9);p(0,11,-21,SANDSTONE);p(0,12,-21,SANDSTONE);p(0,13,-21,SANDSTONE);p(-1,12,-21,SANDSTONE);p(1,12,-21,SANDSTONE);
  for(let w=2;w<=34;w+=2)for(const s of[-1,1])for(let u=2;u<=5;u++)p(s*u,1,w,BXWD+2,3);for(let u=-7;u<=7;u++)if(Math.abs(u)>2){const h=6+Math.round(Math.sin(Math.abs(u)*1.3)*2)+Math.abs(u);p.box(u,3,-34,u,3+h,-34,u&1?IRONBLK:BXCO+1)}
  for(const w of[-10,4,12,20,28,36])for(const s of[-1,1]){p(s*19,11,w,LANTERN);p(s*19,12,w,CHAIN);p(s*11,14,w,LANTERN);p(s*11,15,w,CHAIN)}
  // 中殿的門
  for(const s of[-1,1])for(let y=1;y<=6;y++)for(let w=-18;w<=-12;w++)p(s*30,y,w,y<6||w>-17&&w<-13?AIR:CALCITE);for(let u=-3;u<=3;u++)for(let y=1;y<=7;y++)p(u,y,45,u===0?CALCITE:AIR)}
/* 誕生立面（東）：四座鐘塔、三座山洞般的門、滿滿的雕像、柏樹與白鴿 */
function ribNat(p){const U=36,TZ=[[-29,98],[-20,107],[-10,107],[-1,98]];const S=(u,y,w,k)=>p(u,y,w,k||ribS(u,y,w));
  for(const[z,h]of TZ)ribTow(p,U,z,1,h,4.6,{n:10,b:0,pin:16,o:24,e:2.6,c:BXCO+4});
  // 三座門洞與鐘乳石般的山牆
  for(let w=-34;w<=4;w++){const c=Math.abs(w+15);let H=c<6?48-c*c*.35:c<14?34-Math.pow(Math.abs(c-10),1.6)*1.4:20-(c-14)*2;H=Math.round(H+hash(w,1,1)*3);for(let y=1;y<=H;y++)for(let i=0;i<=6;i++){const u=33+i,y2=y+i*2;if(y2>H)continue;const cd=c<=4?Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,y-9)/9,2)))*4.4:Math.abs(c-10)<=2.6?Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,y-6)/7,2)))*2.7:0,inn=c<=4?c<=cd&&y<18:Math.abs(c-10)<=cd&&y<13;if(inn){if(i>0||y<7)p(u,y,w,AIR);else S(u,y,w,CALCITE);continue}const n=hash(u,y>>1,w);S(u,y,w,i===Math.floor((H-y)/2)||i===6?(n<.12?BXCO+1:n<.2?MOSSY0:0):0);if(n<.09&&y>7&&y<H-2&&i>3)p(u+1,y,w,n<.05?CALCITE:SANDSTONE)}}
  for(let w=-18;w<=-12;w++)for(let y=1;y<=6;y++)for(let u=30;u<=39;u++)if(!(w===-15&&u===36))p(u,y,w,AIR);p.box(36,1,-15,36,7,-15,CALCITE);for(const c of[-25,-5])for(let u=30;u<=39;u++)for(let y=1;y<=4;y++)for(let w=c-1;w<=c+1;w++)p(u,y,w,AIR);
  // 聖母加冕、報喜的天使、聖誕星、柏樹
  const fig=(u,y,w,k)=>{p(u,y,w,k);p(u,y+1,w,k);p(u,y+2,w,CALCITE)};for(const[y,w]of[[20,-15],[20,-18],[20,-12],[25,-16],[25,-14],[31,-15],[15,-20],[15,-10],[14,-27],[14,-3],[17,-24],[17,-6],[10,-20],[10,-10]]){p(39,y-1,w,SANDSTONE);p(38,y-1,w,SANDSTONE);p(38,y,w,AIR);fig(39,y,w,hash(y,w,1)<.5?BXCO:CALCITE)}
  for(let k=0;k<8;k++){const t=k*Math.PI/4;for(let i=0;i<3;i++)p(40,37+Math.sin(t)*i,-15+Math.cos(t)*i,GOLDL)}p(41,37,-15,GLOW);for(let y=44;y<=66;y++){const r=y<48?1.6:2.9*(1-(y-48)/19)+.4;p.disc(37,y,-15,r,y<47?SANDSTONE:LEAVES)}for(const[y,a,b]of[[50,40,-15],[53,39,-13],[55,39,-17],[58,39,-15],[61,38,-14]])p(a,y,b,BXCO);p.box(37,67,-15,37,70,-15,BXCO+4);p.box(37,69,-16,37,69,-14,BXCO+4);
  // 63 公尺的小橋連起中間兩座塔
  p.box(35,64,-20,37,64,0,CALCITE);for(let w=-20;w<=0;w++){p(35,65,w,AIR);p(36,65,w,AIR);p(36,66,w,AIR);p(35,66,w,AIR);p(34,65,w,BXPN+1);p(38,65,w,BXPN+1);p(34,64,w,CALCITE);p(38,64,w,CALCITE);p(37,65,w,AIR);p(37,66,w,AIR)}p.box(36,1,-5,36,5,-5,AIR);
  for(let y=1;y<=3;y++)p.box(37,y,-6,43,y,-4,AIR);p.box(35,0,-6,43,0,-4,CALCITE);for(let y=4;y<=62;y+=1)for(const[a,c]of[[-1,0],[1,0],[0,1],[0,-1]])if(y>40&&y<63)p(36+a,y,-5+c,y%4===0?CALCITE:BXPN)}
const MOSSY0=MOSSY;
/* 受難立面（西）：骨頭般的斜柱、稜角分明的雕像、四座鐘塔 */
function ribPas(p){const U=-36;for(const[z,h]of[[-29,107],[-20,112],[-10,112],[-1,107]])ribTow(p,U,z,1,h,4.6,{n:10,b:0,pin:16,o:24,e:2.6,c:BXCO+6});
  for(let w=-32;w<=2;w++)for(let y=1;y<=30;y++)for(let u=-34;u<=-31;u++){const c=Math.abs(w+15),d=c<=4&&y<=10||Math.abs(c-11)<=2&&y<=6;p(u,y,w,d?(u<-31||y<6?AIR:GOLDL):y%10===0?CALCITE:BXCO+1)}
  for(let w=-18;w<=-12;w++)for(let y=1;y<=6;y++)p(-31,y,w,w===-15?CALCITE:AIR);
  // 六根斜柱撐起門廊
  for(const c of[-17,-11,-5,5,11,17])for(let y=1;y<=20;y++){const t=y/20,w=-15+c*(1.12-.3*t),u=-49+t*8;p.disc(u,y,w,1.1-Math.sin(t*Math.PI)*.5+.3,CALCITE)}for(let w=-33;w<=3;w++){const c=Math.abs(w+15),h=21+Math.round((18-c)*.35);for(let u=-46;u<=-32;u++)for(let y=h-1;y<=h;y++)p(u,y,w,CALCITE);if(w%2===0){for(let y=h;y<=h+7;y++)p(-44,y,w,BXCO+1)}p(-44,h+8,w,CALCITE);p(-43,h+8,w,CALCITE)}
  p.box(-44,36,-15,-44,46,-15,BXCO+2);p.box(-44,42,-18,-44,42,-12,BXCO+2);// 雕像群
  const f=(u,y,w)=>{p(u,y,w,BXCO+1);p(u,y+1,w,CALCITE);p(u,y+2,w,BXCO+1)};for(const w of[-27,-24,-22,-18,-12,-8,-6,-3]){f(-36,11,w);p(-36,10,w,BXCO+1);p(-35,10,w,BXCO+1)}p.box(-35,14,-16,-35,21,-14,BXCO+1);p.box(-36,15,-15,-36,20,-15,BXWD+9);p.box(-36,19,-17,-36,19,-13,BXWD+9);p.box(-37,16,-15,-37,19,-15,CALCITE);p.box(-40,1,-15,-40,5,-15,CALCITE)
  // 魔方陣：每行每列加起來都是 33
  for(let a=0;a<4;a++)for(let b=0;b<4;b++)p(-35,3+a,-23+b,(a+b)&1?BXCO+2:CALCITE)}
/* 榮耀立面（南）：還在蓋，實際上現在也是鷹架與臨時牆 */
function ribGlo(p){for(let u=-22;u<=22;u++)for(let y=1;y<=45;y++){if(y>31&&Math.abs(u)>9)continue;const d=Math.abs(u)<=3&&y<=7;for(let w=45;w<=46;w++)p(u,y,w,d?(u===0?CALCITE:AIR):Math.abs(u)%8>2&&Math.abs(u)%8<6&&y%14>4&&y%14<12?ribGl(0,y,u):ribS(u,y,w))}for(let u=-21;u<=21;u+=3)for(const w of[49,51])if(Math.abs(u)>4)p.box(u,1,w,u,24,w,SCAFF);for(const y of[8,16,24])for(let u=-21;u<=21;u++)for(let w=49;w<=51;w++)if(Math.abs(u)>4)p(u,y,w,BXWD+1)}
/* ---------- 巴特婁之家（高第，1906 改建） ---------- 實際：高 32、寬 14.5 公尺；遊戲：高 33、寬 15、深 18。中間是藍色天井，光柱能上屋頂 */
function ribBat(p){const Z=9,mos=(a,y)=>{const q=hash(a,y,77),g=y/28;return q<.34?BXCO:q<.34+.3*(1-g)?BXCO+8:q<.8?(g>.5?BXCO+8:PRISM):q<.88?BXCO+9:q<.94?BXCO+5:q<.97?BXCO+7:BXCO+11};
  p.box(-7,0,-8,7,0,Z,rdeC(1));p.box(-7,1,-8,7,36,Z+2,AIR);
  for(let y=1;y<=27;y++)for(let a=-7;a<=7;a++)for(let w=-8;w<=Z;w++){const f=y===6||y===12||y===16||y===20||y===24||y===27,e=Math.abs(a)===7||w===-8||w===Z;if(e)p(a,y,w,w===Z?mos(a,y):w===-8&&y%4===2&&a%3===0?GLASS:CALCITE);else if(f)p(a,y,w,Math.abs(a)<=2&&w>=-3&&w<=1?AIR:BXWD+1)}
  // 天井：越往上藍色越深，樓下的光才夠亮
  for(let y=1;y<=30;y++)for(let a=-3;a<=3;a++)for(let w=-4;w<=2;w++)if(Math.abs(a)===3||w===-4||w===2)p(a,y,w,(a+w+y)%5===0?BXCO:y<9?BXCO:y<16?((a+w)&1?BXCO:BXCO+8):y<23?BXCO+8:((a+w)&1?BXCO+8:BXCO+9));for(const y of[1,7,13,17,21,25]){p.box(-1,y,2,1,y+2,2,AIR);if(y>1){p.box(-1,y-1,1,1,y-1,1,BXWD+1);p(0,y-1,1,BXWD+1)}p.box(0,y+3,2,0,y+3,2,LANTERN)}
  p.box(0,1,-1,0,29,-1,GLIFT);for(const y of[6,12,16,20,24])p.box(-1,y,0,1,y,0,BXWD+1);
  // 一樓的骨頭柱子
  for(let a=-6;a<=6;a++)for(let y=1;y<=5;y++)p(a,y,Z,a%3===0?SANDSTONE:y===5?SANDSTONE:Math.abs(a)<3?AIR:GLASS);for(const a of[-6,-3,0,3,6]){p(a,1,Z+1,SANDSTONE);p(a,5,Z+1,SANDSTONE);if(a)for(let y=2;y<=4;y++)p(a,y,Z+1,y===3?BXWA+3:SANDSTONE)}p.box(0,1,Z,0,4,Z+1,AIR);p.box(-7,6,Z,7,6,Z+1,SANDSTONE);
  // 貴族樓層：連成一片的橢圓大窗，彩色圓玻璃
  for(let a=-6;a<=6;a++)for(let y=7;y<=11;y++){const c=Math.abs(a)<=3?0:Math.sign(a)*5,o=c?Math.hypot((a-c)*1.4,y-9):Math.hypot(a*.75,y-9);p(a,y,Z,AIR);p(a,y,Z+1,o<=2.4?(a%2===0&&Math.abs(a)<4&&y<11&&a?SANDSTONE:y===11?SGLASS+hash(a,y,2)*4:GLASS):SANDSTONE)}
  for(let a=-6;a<=6;a++)for(let y=7;y<=11;y++)if(y===11)p(a,y,Z+1,Math.abs(a)%4===3?SANDSTONE:SGLASS+(hash(a,y,2)*4|0));p.box(-6,12,Z,6,12,Z+1,SANDSTONE);
  // 上面四層的窗和面具陽台
  for(const y of[13,17,21,25])for(const a of y===25?[-3,0,3]:[-5,-2,1,4]){const x=y===25?a:a;for(let i=0;i<=(y===25?0:1);i++)for(let q=0;q<=(y===25?1:2);q++)p(x+i,y+q,Z,GLASS);if(y<25||a===0){for(let i=-0;i<=1;i++)p(x+i,y-1,Z+1,CALCITE);p(x-1,y,Z+1,CALCITE);p(x,y,Z+1,BXPN+1);p(x+1,y,Z+1,BXPN+1);p(x+2>7?7:x+2,y,Z+1,CALCITE)}}
  // 龍背屋頂
  const rh=a=>Math.round(30+2.6*Math.sin((a+4)/11*Math.PI));for(let a=-7;a<=7;a++){const t=rh(a);for(let y=28;y<=t;y++)for(let w=Z-3;w<=Z+1;w++){const d=Math.abs(w-(Z-1));if(y>t-d*d*.6)continue;p(a,y,w,y===t?[BXCO+7,BXCO+7,BXCO+5,BXCO+6,BXCO+8,BXCO+9][(a+7)/2.6|0]:hash(a,y,w)<.3?BXCO+8:hash(a>>1,y,3)<.5?PRISM:[BXCO+7,BXCO+7,BXCO+8,BXCO+8,BXCO+9,BXCO+11][(a+7)/2.6|0])}}
  p.box(-7,28,-8,7,28,Z-4,TERRA);p.box(-2,28,-3,2,28,1,AIR);p.box(-1,28,0,1,28,1,TERRA);p(0,28,-1,GLIFT);p(0,29,-1,GLIFT);p.box(-1,29,2,1,31,2,AIR);p.box(-3,31,-4,3,31,2,GLASS);p(0,28,2,TERRA);p.box(-1,28,2,1,28,2,TERRA);
  p.disc(-5,28,Z-1,1.6,BXCO+1);p.box(-5,29,Z-1,-5,32,Z-1,CALCITE);for(let y=30;y<=33;y++)p.disc(-5,y,Z-1,y<32?1.4:.6,y<32?mos(1,y):CALCITE);p(-5,34,Z-1,BXCO+7);p(-5,35,Z-1,BXCO);p(-6,35,Z-1,BXCO);p(-4,35,Z-1,BXCO);p(-5,36,Z-1,BXCO);
  for(const[a,w]of[[-5,-6],[-4,-6],[5,-6],[4,-5]]){for(let y=29;y<=32;y++)p(a,y,w,mos(a+w,y));p(a,33,w,BXCO+(a&1?6:4))}for(let w=-7;w<=4;w++)for(const a of[-7,7])p(a,29,w,BXPN+1);for(let a=-7;a<=7;a++)p(a,29,-8,BXPN+1);
  for(const y of[5,11,15,19,23,26])for(const a of[-5,5])for(const w of[-6,5])p(a,y,w,LANTERN);p.box(-4,7,5,-2,7,5,BXWD+9);p(4,7,6,DTAB);p.chest(5,7,3,3,1);p.chest(5,29,-1,3,2)}
/* ---------- 阿爾罕布拉宮：獅子中庭與科馬雷斯宮 ----------
   實際：獅子中庭 28.5×15.7 公尺、124 根柱子、中央十二頭獅子；香桃木中庭 36.6×23.5 公尺、水池 34×7；科馬雷斯塔高 45 公尺、大使廳 11 公尺見方
   遊戲：中庭 29×17、柱子約 1 公尺一根、香桃木中庭 37×23、水池 35×7、塔 45、大使廳 11×11 */
const ribTi=(a,y)=>{const q=((a%4)+4)%4,r=y%4;return q===r||q+r===4?BXCO+9:(q+r)%2?BXCO:q===0?BXCO+7:BXCO+6},ribSt=(a,y)=>(a+y)%2===0?SANDSTONE:hash(a,y,8)<.16?GOLDL:hash(a,y,9)<.4?CALCITE:SAND;
/* 蜂巢狀的鐘乳拱頂：一層一層往內退 */
function ribMuq(p,U,Y,W,r,h,star){for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++){const t=Math.atan2(c,a),d=star?Math.hypot(a,c)*(1+.16*Math.abs(Math.cos(t*4))):Math.max(Math.hypot(a,c),0),R=r*1.02,y=Math.round(h*Math.sqrt(Math.max(0,1-(d/R)**2)))-(d<R?((a+c)&1?1:0)+((a&1)&(c&1)):0),k=d<1.5?GLOW:(a*a+c*c)%7===0?GOLDL:(a+c)&1?CALCITE:(a*3+c)%5===0?BXCO+9:SANDSTONE;for(let q=Math.max(0,y);q<=Math.max(0,y)+1;q++)p(U+a,Y+q,W+c,k);if(d>=R)for(let q=0;q<=h*.3;q++)p(U+a,Y+q,W+c,CALCITE)}}
function ribAlh(p){const TW=(u0,w0,u1,w1,y0,y1,f,no)=>{for(let y=y0;y<=y1;y++){for(let u=u0;u<=u1;u++)for(const w of[w0,w1])if(!no||!no(u,w))p(u,y,w,f(u,y,w));for(let w=w0+1;w<w1;w++)for(const u of[u0,u1])if(!no||!no(u,w))p(u,y,w,f(w,y,u))}},
   wall=(a,y)=>y<=3?ribTi(a,y):y===4?BXCO:y<9?ribSt(a,y):y===9?BXWD+9:hash(a,y,2)<.5?SANDSTONE:CALCITE,room=(u0,w0,u1,w1,h)=>{TW(u0,w0,u1,w1,1,h,wall);for(let u=u0+1;u<u1;u++)for(let w=w0+1;w<w1;w++)p(u,0,w,(u+w)&1?BXCO:CALCITE)},hip=(u0,w0,u1,w1,y)=>{const m=Math.floor(Math.min(u1-u0,w1-w0)/2)+1;for(let i=0;i<=m;i++)for(let u=u0-1+i*1;u<=u1+1-i;u++)for(let w=w0-1+i;w<=w1+1-i;w++)if(u===u0-1+i||u===u1+1-i||w===w0-1+i||w===w1+1-i)p(u,y+Math.floor(i*.55),w,TERRA)};
  p.box(-60,0,-52,34,0,30,SANDSTONE);
  // 外牆從外面看是素面的紅土色，花磚只在室內
  {const RR=[[-18,-12,18,12,9],[-5,12,5,23,16],[-5,-23,5,-12,16],[18,-14,26,14,9],[-26,-12,-18,12,8],[-59,-29,-31,13,9]],ins=(u,w)=>RR.some(r=>u>=r[0]&&u<=r[2]&&w>=r[1]&&w<=r[3]);for(const r of RR)TW(r[0]-1,r[1]-1,r[2]+1,r[3]+1,1,r[4],(u,y,w)=>hash(u,y,w)<.25?TERRA:ROSES,ins)}
  // ---- 獅子中庭 ----
  for(let u=-17;u<=17;u++)for(let w=-11;w<=11;w++)p(u,0,w,Math.abs(u)>14||Math.abs(w)>8?((u+w)&1?BXCO:CALCITE):(Math.abs(u)<1||Math.abs(w)<1)?BXCO:CALCITE);
  for(let u=-17;u<=17;u++)if(Math.abs(u)>3)p(u,0,0,WATER);for(let w=-11;w<=11;w++)if(Math.abs(w)>3)p(0,0,w,WATER);
  room(-18,-12,18,12,9);
  // 迴廊：成雙成單的細柱、垂花拱、灰泥透雕
  const colm=(u,w)=>{p(u,1,w,BXWA+3);p(u,2,w,BXWA+3);p(u,3,w,BXWA+3);p(u,4,w,BXCO)},arc=(u,w,a)=>{const m=((a%3)+3)%3;p(u,4,w,m===0?BXCO:AIR);for(let y=5;y<=9;y++)p(u,y,w,y===5&&m!==0?((a&1)?CALCITE:SANDSTONE):y===9?BXWD+9:ribSt(a,y))};
  for(let u=-15;u<=15;u++)for(const w of[-9,9]){arc(u,w,u);if(u%3===0)colm(u,w);else if(u%6===1||u%6===-1)colm(u,w)}for(let w=-9;w<=9;w++)for(const u of[-15,15]){arc(u,w,w);if(w%3===0)colm(u,w)}
  for(const s of[-1,1]){// 突出的涼亭
    const c=s*12;for(const w of[-3,3])for(let u=9;u<=14;u++){arc(s*u,w,u);if(u%2===1||u===9)colm(s*u,w)}for(let w=-3;w<=3;w++){arc(s*9,w,w);if(Math.abs(w)===3||Math.abs(w)===1)colm(s*9,w)}ribMuq(p,c,9,0,3,3);hip(c-3,-3,c+3,3,11);for(let w=-2;w<=2;w++)for(let y=1;y<=4;y++)p(s*15,y,w,Math.abs(w)===2?(y<4?BXWA+3:BXCO):AIR);p(s*11,0,0,WATER)}
  for(let u=-18;u<=18;u++)for(let w=-12;w<=12;w++){const e=Math.max(Math.abs(u)-15,Math.abs(w)-9);if(e<0&&!(Math.abs(u)>=9&&Math.abs(w)<=3))continue;if(e>=0){p(u,9,w,BXWD+9);p(u,10+Math.max(0,Math.floor(e*.5)),w,TERRA)}}
  // 十二頭獅子的噴泉
  p.disc(0,0,0,3.4,BXCO);const LI=[[3,0],[3,1.7],[1.7,3],[0,3],[-1.7,3],[-3,1.7],[-3,0],[-3,-1.7],[-1.7,-3],[0,-3],[1.7,-3],[3,-1.7]];for(const[a,c]of LI){p(a,1,c,CALCITE);}for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]])p(a,1,c,BXCO);p.disc(0,2,0,2.4,(a,c)=>Math.hypot(a,c)>1.6?BXCO:WATER);p(0,2,0,BXCO);p(0,3,0,BXCO);p(0,4,0,WATER);
  for(const s of[-1,1])for(const[a,c]of[[16,6],[16,-6],[8,10],[-8,10]]){p(a*s,8,c*s,LANTERN)}for(const s of[-12,12])p(s,8,2,LANTERN);
  // 四角的橘子樹
  for(const a of[-6,6])for(const c of[-5,5]){p(a,0,c,GRASS);p(a,1,c,LOG);p(a,2,c,LOG);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let q=3;q<=4;q++)p(a+i,q,c+j,hash(a+i,q,c+j)<.2?BXCO+5:LEAVES)}
  // 兩姊妹廳（北）、阿本塞拉赫廳（南）：八角星形拱頂
  for(const s of[-1,1]){const c=s*18;room(-5,Math.min(s*12,s*23),5,Math.max(s*12,s*23),13);for(let y=1;y<=6;y++)for(let u=-2;u<=2;u++)if(y<5||Math.abs(u)<7-y)p(u,y,s*12,AIR);for(const y of[10,11])for(const u of[-3,0,3]){p(u,y,s*23,BXPN);}for(const w of[-3,0,3])for(const u of[-5,5])for(const y of[10,11])p(u,y,c+w,BXPN);ribMuq(p,0,13,c,5,6,s>0);TW(-6,c-6,6,c+6,13,16,(a,y)=>a%3===0&&y<16&&y>13?SANDSTONE:CALCITE);hip(-6,c-6,6,c+6,17);for(const u of[-4,4])p(u,8,c-3,LANTERN);for(const u of[-4,4])p(u,8,c+3,LANTERN);p(0,1,c,s>0?BXCO:CALCITE);if(s>0)p.disc(0,1,c,1.2,(a,b)=>a||b?BXCO:WATER)}
  // 北邊的林達拉哈觀景台
  p.box(-5,1,-24,5,16,-24,AIR);room(-3,-30,3,-23,8);for(let y=1;y<=3;y++)p.box(-1,y,-23,1,y,-23,AIR);for(let u=-1;u<=1;u++)for(let y=2;y<=5;y++)p(u,y,-30,u===0&&y>3?BXWA+3:GLASS);p.box(-3,9,-30,3,9,-23,TERRA);p(0,7,-27,LANTERN);
  // 國王廳（東）與鐘乳石廳（西）
  room(18,-14,26,14,9);for(const w of[-9,0,9]){ribMuq(p,22,9,w,3,3);for(let y=1;y<=4;y++)for(let i=-1;i<=1;i++)p(18,y,w*.55+i,AIR);p(22,8,w+4>12?11:w+4,LANTERN)}for(const w of[-4,5]){for(let u=19;u<26;u++)for(let y=1;y<=8;y++)p(u,y,w,Math.abs(u-22)<=2&&y<6?AIR:ribSt(u,y))}hip(18,-14,26,14,11);room(-26,-12,-18,12,8);for(let y=1;y<=4;y++)for(let w=-2;w<=2;w++)p(-18,y,w,AIR);hip(-26,-12,-18,12,9);for(const w of[-8,0,8])p(-22,7,w,LANTERN);
  p.box(-1,1,-24,1,3,-24,AIR);
  // ---- 香桃木中庭 ----
  const U=-45;for(let u=-58;u<=-32;u++)for(let w=-28;w<=12;w++)p(u,0,w,CALCITE);room(-59,-29,-31,13,9);for(let u=-58;u<=-32;u++)for(let w=-28;w<=12;w++){const x=Math.abs(u-U);if(x>11)p(u,0,w,BXWD+9);else p(u,0,w,x<=3&&w>=-25&&w<=9?WATER:x<=3?BXCO:x>=5&&x<=6&&w>-22&&w<6?GRASS:BXCO+0);if(x<=3&&w>=-25&&w<=9)p(u,-1,w,BXCO+7);if(x>=5&&x<=6&&w>-22&&w<6)p(u,1,w,LEAVES)}
  for(const[w,s]of[[-23,-1],[7,1]]){for(let u=-56;u<=-34;u++){const m=Math.abs(u-U);if(m<=3&&true){}if(m<=11){for(let y=6;y<=9;y++)p(u,y,w,y===9?BXWD+9:ribSt(u,y));if(m%4===2||m===11){for(let y=1;y<=5;y++)p(u,y,w,y===5?BXCO:BXWA+3)}else if(m%4!==0)p(u,5+(m%4===0?1:0),w,CALCITE)}for(let i=0;i<=5;i++)if(m<=12)p(u,10+(i<3?i:5-i)*.5|0,w+s*i,TERRA)}}
  for(let w=-28;w<=12;w++)for(const u of[-57,-33]){for(let y=1;y<=9;y++)p(u,y,w,w%7===0&&y<5||(w%7===1||w%7===-6)&&y<5?AIR:wall(w,y))}for(const[a,b]of[[-59,-57],[-33,-31]])for(let w=-29;w<=13;w++)for(let u=a;u<=b;u++)p(u,10,w,TERRA);
  p.box(-46,1,13,-44,4,14,AIR);p.box(-46,5,14,-44,5,14,CALCITE);for(const x of[-47,-43])p.box(x,1,14,x,5,14,CALCITE);p.box(-3,1,-24,3,8,-24,AIR);p.box(-31,1,-1,-26,4,1,AIR);for(let u=-31;u<=-26;u++){for(const w of[-2,2])for(let y=1;y<=5;y++)p(u,y,w,wall(u,y));p.box(u,5,-1,u,5,1,TERRA)}p.box(-33,1,-1,-32,4,1,AIR);
  // ---- 科馬雷斯塔（45 公尺）與大使廳 ----
  for(let y=-6;y<=45;y++)for(let a=-8;a<=8;a++)for(let c=-8;c<=8;c++){const m=Math.max(Math.abs(a),Math.abs(c));if(m<6)continue;if(m<8&&y>1&&y!==20&&y<44&&m===7)continue;p(U+a,y,-38+c,m===6&&y>0&&y<20?(y<=4?ribTi(a+c,y):y<=6?BXCO:y<16?ribSt(a+c,y):y>=16&&y<=17&&(a+c)%3===0?GLASS:SANDSTONE):m===8&&y>30&&y<37&&((Math.abs(a)===8?c:a)+16)%4!==0&&Math.abs(Math.abs(a)===8?c:a)<7?(y<35?BXCO+3:SANDSTONE):y===29||y===43?SANDSTONE:hash(a,y,c)<.3?TERRA:ROSES)}
  p.box(U-7,0,-45,U+7,0,-31,BXCO);for(let a=-5;a<=5;a++)for(let c=-5;c<=5;c++){const m=Math.max(Math.abs(a),Math.abs(c));p(U+a,0,-38+c,(a+c)%2?BXCO+9:BXCO);p(U+a,20-Math.max(0,m-2),-38+c,(a*a+c*c)%5===0?GOLDL:(a+c)%3===0?BXCO+1:BXWD+9)}
  // 三面各三扇窗、入口、祝福廳
  for(const x of[-4,0,4])for(let i=-1;i<=1;i++)for(let y=2;y<=6-(Math.abs(i));y++)for(let q=6;q<=8;q++){const k=q===8?(i===0&&y<4?BXWA+3:BXPN):AIR;p(U+x+i,y,-38-q,k);p(U-q,y,-38+x+i,k);p(U+q,y,-38+x+i,k)}for(let i=-1;i<=1;i++)for(let y=1;y<=5-(i?1:0);y++)for(let w=-33;w<=-29;w++)p(U+i,y,w,AIR);
  for(const c of[-41,-35])for(const a of[-3,3])p(U+a,9,c,LANTERN);for(let a=-8;a<=8;a++)for(const s of[-8,8]){if(a%2===0){p(U+a,46,-38+s,SANDSTONE);p(U+s,46,-38+a,SANDSTONE)}}for(let a=-7;a<=7;a++)for(let c=-7;c<=7;c++)p(U+a,45,-38+c,SBRICK);
  p.box(U+5,1,-33,U+5,46,-33,GLIFT);p(U+5,45,-33,GLIFT);p.chest(U-4,46,-38,1,2);p.chest(24,1,11,4,1);p.chest(U,1,-42,5,1);p(U,1,11,AIR)}
/* ---------- 聖瓦西里大教堂 ----------
   實際：中央帳篷頂塔 47.5 公尺，周圍八座小教堂圍成八角星；遊戲：中央塔 47、四座大的約 34、四座小的約 25、鐘塔 27 */
function ribOni(p,U,Y,W,r,f){const h=Math.round(r*2.2);for(let y=0;y<=h;y++){const t=y/h,R=t<.32?r*(.7+t*.94):r*Math.pow(Math.max(0,1-(t-.32)/.68),.72)*(1-.18*Math.sin((t-.32)/.68*Math.PI));for(let a=-Math.ceil(R);a<=R;a++)for(let c=-Math.ceil(R);c<=R;c++){const d=Math.hypot(a,c);if(d>R+.35||d<R-1.6&&y>0)continue;p(U+a,Y+y,W+c,f((Math.atan2(c,a)/Math.PI/2+1)*1,y,h))}}p.box(U,Y+h,W,U,Y+h+3,W,GOLDL);p(U-1,Y+h+2,W,GOLDL);p(U+1,Y+h+2,W,GOLDL)}
const RIBD=[(a,y)=>(Math.floor(a*12+y*.5)&1)?BXCO+9:BXCO,(a,y)=>((Math.floor(a*10)+(y>>1))&1)?BXCO+7:BXCO+6,(a,y)=>(y+Math.floor(Math.abs(((a*8)%1)-.5)*6))%4<2?BXCO+4:BXCO,(a,y)=>(Math.floor(a*12-y*.6)&1)?BXCO+4:BXCO+7,(a,y)=>((Math.floor(a*8)+(y>>1))&1)?BXCO+7:BXCO+4,(a,y)=>Math.floor(a*10)&1?BXCO+8:BXCO+7,(a,y)=>y%3===0?BXCO+6:(Math.floor(a*8)&1)?BXCO+5:BXCO+7,(a,y)=>(Math.floor(a*10+y*.4)%3)===0?BXCO+6:BXCO+9];
function ribBas(p){const B=BRICK,L=BXCO,oct=(U,W,r,y0,y1,f)=>{for(let y=y0;y<=y1;y++)for(let a=-Math.ceil(r);a<=r;a++)for(let c=-Math.ceil(r);c<=r;c++){const o=rdeO(a,c);if(o>r+.1||o<=r-1.15)continue;const cr=Math.abs(Math.abs(Math.atan2(c,a)/Math.PI*4)%1-.5)<.16,t=Math.abs(a)>Math.abs(c)?c:a;const v=f(y,cr,t,o);if(v!=null)p(U+a,y,W+c,v)}},
   koko=(U,W,r,y,n,g)=>{for(let q=0;q<n;q++){const R=r-q*1.1;for(let k=0;k<8;k++){const t=(k+(q&1)*.5)*Math.PI/4,cu=Math.cos(t),cw=Math.sin(t),s=R*.42;for(let x=-Math.ceil(s);x<=s;x++)for(let i=0;i<=s+.4;i++){const d=Math.hypot(x,i);if(d>s+.4)continue;p(Math.round(U+cu*R-cw*x),y+q*2+i,Math.round(W+cw*R+cu*x),d>s-.6?L:q&1?g:B)}}for(let a=-Math.ceil(R);a<=R;a++)for(let c=-Math.ceil(R);c<=R;c++)if(rdeO(a,c)<=R-.6)for(let i=0;i<2;i++)p(U+a,y+q*2+i,W+c,rdeO(a,c)>R-2.2||q===n-1&&i===1?B:AIR)}};
  // 石砌平台與環繞的有頂迴廊
  const R0=20;for(let a=-R0;a<=R0;a++)for(let c=-R0;c<=R0;c++){const o=rdeO(a,c);if(o>R0)continue;p(a,0,c,SBRICK);const e=o>R0-1.1;for(let y=1;y<=4;y++)if(e)p(a,y,c,y===4?L:Math.abs((a-c)%4)===0?L:y<3&&Math.abs((a-c)%4)===2?B:B);p(a,4,c,e?L:(a+c)&1?TERRA:SBRICK);if(e){const m=((Math.abs(a)>Math.abs(c)?c:a)%4+4)%4;p(a,5,c,B);p(a,6,c,m===0?L:AIR);p(a,7,c,m===0?L:AIR);p(a,8,c,m===0?B:L);p(a,9,c,(a+c)&1?BXCO+4:L)}if(o>R0-5&&o<=R0+.1){const q=Math.round((R0-o)*.6);p(a,10+q,c,COPG)}else if(o>R0-6&&o<=R0-5)for(let y=10;y<=12;y++)p(a,y,c,B)}
  // 八座小教堂
  const big=[[13,0],[0,13],[-13,0],[0,-13]],sm8=[[9,9],[-9,9],[-9,-9],[9,-9]];
  const face=(y0,h)=>(y,cr,t,o)=>{const f=(y-y0)%7;return y-y0>=h-1||f===0?L:cr?L:Math.abs(t)<=.6&&f>=2&&f<=4?GLASS:(f===5||f===1)&&Math.abs(t)<=1.2?L:B};
  big.forEach(([a,c],i)=>{oct(a,c,5,5,19,face(5,15));koko(a,c,5,20,2,BXCO+7);oct(a,c,2.8,24,28,(y,cr,t)=>y===28||cr?L:Math.abs(t)<.6&&y>24&&y<28?GLASS:y===24?L:BXCO+4);p.disc(a,29,c,3.4,L);ribOni(p,a,30,c,4.1,RIBD[i])});
  sm8.forEach(([a,c],i)=>{oct(a,c,3.7,5,13,face(5,9));koko(a,c,3.6,14,1,BXCO+9);oct(a,c,2,16,19,(y,cr,t)=>y===19||cr?L:y>16&&Math.abs(t)<.6?GLASS:B);p.disc(a,20,c,2.6,L);ribOni(p,a,21,c,3,RIBD[4+i])});
  // 中央帳篷頂
  oct(0,0,6,5,21,face(5,17));koko(0,0,6,22,3,BXCO+7);oct(0,0,3.7,28,32,(y,cr,t)=>y===32||cr?L:Math.abs(t)<.6&&y>28?GLASS:B);for(let y=33;y<=42;y++){const r=4.2*(1-(y-33)/12);for(let a=-5;a<=5;a++)for(let c=-5;c<=5;c++){const o=rdeO(a,c);if(o<=r&&o>r-1.4){const g=Math.abs(Math.atan2(c,a)/Math.PI*4);p(a,y,c,Math.abs(g%1-.5)<.2?L:(y+Math.round(g))%3===0?BXCO+7:(y&1)?BXCO+6:BXCO+4)}}}ribOni(p,0,41,0,1.7,()=>GOLDL);p.box(0,45,0,0,47,0,GOLDL);
  // 東南的鐘塔與東北的聖瓦西里小禮拜堂
  {const a=20,c=17;for(let y=1;y<=14;y++)for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)if(Math.max(Math.abs(i),Math.abs(j))===4)p(a+i,y,c+j,y%5===0||Math.abs(i)===4&&Math.abs(j)===4?L:Math.abs(i+j)%8<=1&&y%5>1&&y%5<4?GLASS:B);p.box(a-4,14,c-4,a+4,14,c+4,L);oct(a,c,3.6,15,18,(y,cr)=>cr||y===18?L:AIR);p(a,17,c,BELL);p(a,18,c,BXWD+9);for(let y=19;y<=27;y++){const r=4.2*(1-(y-19)/9.5);p.disc(a,y,c,r,(i,j)=>(Math.floor((Math.atan2(j,i)/Math.PI+1)*4)+y)&1?BXCO+7:L,r-1.4)}ribOni(p,a,27,c,1.3,()=>GOLDL)}
  {const a=17,c=-15;oct(a,c,4.4,1,10,face(1,10));p.disc(a,11,c,4.4,L);koko(a,c,3.6,11,1,BXCO+7);oct(a,c,1.9,13,16,(y,cr,t)=>y===16||cr?L:B);ribOni(p,a,17,c,2.8,(q,y)=>(Math.floor(q*8)+(y>>1))&1?BXCO+7:BXCO+6);for(let q=-1;q<=1;q++)for(let y=1;y<=3;y++)p(a+4,y,c+q,AIR);p(a,8,c,LANTERN);p(a-2,1,c,GOLDL)}
  // 南面兩座帶尖頂的樓梯門廊
  for(const s of[-1,1]){const u=s*10;for(let i=0;i<5;i++)p.box(u-2,1,17+i+1,u+2,Math.max(0,4-i),17+i+1,SBRICK);for(let w=17;w<=24;w++){for(const x of[-3,3]){for(let y=1;y<=8;y++)p(u+x,y,w,w%3===2?L:y<=5-Math.max(0,w-19)*.5||y===8?B:AIR)}p.box(u-3,9,w,u+3,9,w,B)}for(let i=0;i<=5;i++){const r=5-i;for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++)if(Math.max(Math.abs(a),Math.abs(c))===r)p(u+a,10+i,21+c,(i&1)?BXCO+7:L)}for(let i=16;i<=17;i++)for(let y=5;y<=8;y++)for(let x=-1;x<=1;x++)p(u+x,y,i,AIR);p(u,8,21,LANTERN);for(let i=0;i<5;i++)for(let y=5-i;y<=7;y++)for(let x=-2;x<=2;x++)if(y>4-i)p(u+x,y,18+i,AIR)}
  // 走道與門、濕壁畫、金色聖像屏
  const door=(u0,w0,u1,w1)=>p.box(u0,5,w0,u1,7,w1,AIR);door(-1,5,1,9);door(-1,-9,1,-5);door(5,-1,9,1);door(-9,-1,-5,1);door(-1,17,1,19);door(17,-1,18,1);door(-18,-1,-17,1);door(-1,-18,1,-17);
  for(const[a,c]of sm8){const s=Math.sign(a),t=Math.sign(c);p.box(Math.min(a,a+s*4),5,c,Math.max(a,a+s*4),7,c,AIR)}
  const fr=(a,y,c)=>[BXCO+4,GOLDL,BXCO+9,CALCITE,TERRA,BXCO+7][hash(a>>1,y>>1,c)*6|0];for(let y=8;y<=19;y++)for(let a=-5;a<=5;a++)for(let c=-5;c<=5;c++){const o=rdeO(a,c);if(o<=5.1&&o>4&&y%7!==0)p(a,y,c,fr(a,y,c))}for(let a=-3;a<=3;a++)for(let y=5;y<=11;y++)if(!(Math.abs(a)<=1&&y<8))p(a,y,-4,(a&1)&&y&1?BXCO+4:GOLDL);for(const[a,c]of[[3,3],[-3,3],[3,-2],[-3,-2]])p(a,14,c,LANTERN);p(0,18,0,LANTERN);p.box(0,19,0,0,27,0,CHAIN);for(const[a,c]of big){p(a,13,c,LANTERN);p.box(a,14,c,a,19,c,CHAIN)}for(const[a,c]of sm8)p(a,11,c,LANTERN);p.box(0,20,0,0,21,0,CHAIN);
  for(let k=0;k<16;k++){const t=(k+.5)*Math.PI/8;p(Math.cos(t)*16.5,9,Math.sin(t)*16.5,LANTERN)}
  // 濕壁畫之間的壁燈，照亮中央帳篷頂和各個小教堂
  for(const y of[9,16])for(const[a,c]of[[4,2],[4,-2],[-4,2],[-4,-2],[2,4],[-2,4],[2,-4],[-2,-4]])p(a,y,c,GLOW);for(const[a,c]of big)for(const y of[9,17])for(const s of[-1,1])p(a?a:s*3,y,a?s*3:c,GLOW);for(const[a,c]of sm8)for(const s of[-1,1])p(a+s*2,9,c,LANTERN);
  p.chest(2,5,2,4,2);p.chest(-13,5,2,4,1);
  // 米寧與波扎爾斯基銅像
  p.box(-2,1,30,2,2,33,ROSES);p.box(-1,3,31,-1,5,31,CU3);p.box(1,3,31,1,4,31,CU3);p(1,3,32,CU3);p(-1,6,31,CU3);p(-2,6,31,CU3);p(1,5,31,CU3)}
/* ---------- 救世主塔（斯帕斯卡婭塔）與克里姆林宮牆 ---------- 實際：塔高 71 公尺（含紅星）、鐘面直徑 6.12 公尺、宮牆高 5～19 公尺、燕尾垛；遊戲：塔 71、鐘面 7、牆高 12 */
function ribSpa(p){const B=BRICK,L=BXCO;const sq=(r,y0,y1,f)=>{for(let y=y0;y<=y1;y++)for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++){const m=Math.max(Math.abs(a),Math.abs(c));if(m<r-1)continue;p(a,y,c,f(Math.abs(a)>=Math.abs(c)?c:a,y,Math.abs(a)===Math.abs(c)&&m===r,m===r))}};
  for(let w=-62;w<=208;w++){for(let y=1;y<=12;y++)for(let u=-1;u<=2;u++){if(y>10&&u>-1&&u<2)continue;p(u,y,w,y===9&&u===-1?L:y>9&&u===2?AIR:B)}for(const u of[-1])for(let y=11;y<=13;y++){const m=((w%4)+4)%4;p(u,y,w,m<3&&(y<13||m!==1)?B:AIR)}if((w+62)%54===0&&Math.abs(w)>20)for(let y=1;y<=26;y++)for(let a=-4;a<=4;a++)for(let c=-4;c<=4;c++){const m=Math.max(Math.abs(a),Math.abs(c)),r=y<=18?4:4*(1-(y-18)/9);if(y<=18?m===4:m<=r&&m>r-1.3)p(a,y,w+c,y===17?L:y>18?COPG:B)}}
  sq(8,1,26,(t,y,cr)=>y===26||y===13?L:cr?L:(y===20||y===21)&&Math.abs(t)<=.5?GLASS:Math.abs(t)===5&&y>14&&y<25?L:B);
  for(let y=1;y<=9;y++)for(let c=-3;c<=3;c++)if(y<7||Math.abs(c)<=9-y)for(let u=-9;u<=9;u++)p(u,y,c,AIR);p.box(-9,0,-4,9,0,4,SBRICK);p.box(-9,11,-1,-9,12,1,L);p(-9,12,0,GOLDL);
  // 白色石雕的拱飾與小尖塔
  for(let t=-8;t<=8;t++)for(const s of[-9,9]){const v=((t%4)+4)%4;for(let y=24;y<=28;y++){const k=y===27&&v===2||y<27&&y>24?(v===0?L:y===26?L:null):y===28?(v===0?L:null):L;if(k){p(t,y,s,k);p(s,y,t,k)}}}for(const a of[-8,8])for(const c of[-8,8])rdePin(p,a,27,c,9,L,1);
  p.box(-7,27,-7,7,27,7,SBRICK);sq(6,28,42,(t,y,cr)=>y===42||y===35?L:cr?L:B);
  // 大鐘
  for(let d=0;d<4;d++){const F=rdeF(p,0,0,d);for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){const r=Math.hypot(a,b);if(r<=4.2)F(a,38+b,7,r>3.1?GOLDL:r>2.4&&(a===0||b===0)?GOLDL:a===0&&b>=0&&b<3||b===0&&a>0&&a<2?GOLDL:BXCO+3)}}
  p.box(-6,43,-6,6,43,6,L);sq(4,44,49,(t,y,cr)=>y===49||cr?L:Math.abs(t)<=2&&y<48?AIR:B);p(0,48,0,BELL);p.box(-4,49,-4,4,49,4,L);for(const a of[-6,6])for(const c of[-6,6])rdePin(p,a,44,c,6,L,0);
  for(let y=50;y<=66;y++){const r=4.6*(1-(y-50)/19);for(let a=-5;a<=5;a++)for(let c=-5;c<=5;c++){const o=rdeO(a,c);if(o<=r&&o>r-1.5)p(a,y,c,Math.abs(Math.abs(Math.atan2(c,a)/Math.PI*4)%1-.5)<.15?L:y%4===0?GOLDL:COPG)}}
  for(const[a,b]of[[0,3],[0,2],[-1,1],[0,1],[1,1],[-2,1],[2,1],[0,0],[-1,0],[1,0],[-1,-1],[1,-1]])p(0,68+b,a,BXCO+4);p(0,68,0,GLOW);p(0,67,0,GOLDL);
  p.box(5,1,5,5,43,5,GLIFT);p(5,27,5,GLIFT);p.box(4,1,5,4,2,6,AIR);p.box(3,1,5,5,2,5,AIR);p(5,1,5,GLIFT);p(5,2,5,GLIFT);p.box(5,1,3,5,2,4,AIR);p.box(-5,43,-5,-5,43,-5,L);p.chest(-5,44,0,1,2);for(let t=-6;t<=6;t++)for(const s of[-6,6]){if(Math.abs(t)<6){p(t,44,s,BXPN+1);p(s,44,t,BXPN+1)}}
  // 列寧墓：階梯狀的紅黑花崗岩（實際長 24、高 12 公尺）
  for(let i=0;i<6;i++)p.box(-22+i,1+(i?i*1.6|0:0),66+i*1.6|0,-8-i,2+(i*1.6|0),90-(i*1.6|0),i===1?BASALT:ROSES);p.box(-19,10,73,-11,11,83,ROSES);for(let w=73;w<=83;w+=2)p.box(-19,10,w,-19,11,w,BASALT);p.box(-23,1,76,-20,3,80,BASALT)}
const RDEB={dom:rdeDom,neu:rdeNeu,marien:rdeMar,bra:rdeBra,hoh:p=>rdeHoh(p,-125,-240,0),deu:p=>rdeHoh(p,125,1,241),fach:rdeFac};
const rdeT=thmAdd({k:'germany1',real:1,H:192,n:'真實比例・德國',sn:'德國火車票',d:'科隆雙塔 157 公尺、新天鵝堡立在 88 公尺高的山崖上',in:'這裡的一切都是真實大小',R:740,G:RDG,sp:[-462,-219,-1.571,.2],fr:[-466,-212],fb:BXCO+6,pad:6,col:rdeCol,trees:rdeTrees,
 marks:[{k:'dom',n:'科隆大教堂',h:'雙塔高 157 公尺，南塔底層有光柱能上觀景層',u:-300,w:-220,r:92,br:98,lod:2,a:[-90,0]},{k:'hoh',n:'霍亨索倫橋',h:'大教堂東邊，南側步道掛滿愛情鎖',u:-75,w:-220,r:40,br:128,a:[-118,0]},{k:'deu',n:'道伊茲岸邊',h:'走過 409 公尺的橋，回頭看大教堂',u:175,w:-220,r:80,br:124,a:[117,0]},{k:'bra',n:'布蘭登堡門',h:'沿著大街往東，高 26 公尺，屋頂是四馬戰車',u:470,w:-220,r:34,br:62,lod:2,a:[-24,0]},{k:'fach',n:'木桁架老街',h:'從大街往南走，四棟房子可以進去',u:410,w:20,r:70,br:122,lod:2,a:[0,9]},{k:'neu',n:'新天鵝堡',h:'老街南門出去，沿馬車路上山',u:200,w:440,g:99,r:92,br:96,lod:2,a:[87,0]},{k:'marien',n:'瑪麗安橋',h:'城堡南邊的山路，看城堡最美的地方',u:135,w:560,g:100,r:18,br:30,lod:2,a:[24,0]}],
 zone:(u,w)=>w>300?'阿爾卑斯山麓':rdeRiv(u,w)<0?'萊茵河':u<-150?'科隆':w<-90?'柏林':'老街',loot:()=>[[BREAD,2,5,.7],[EMERALD,3,8,.6],[GINGOT,2,6,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]],
 spawn(){rdeGuS(rdeT)},onStamp(n,N){if(n===N){achieve('rdeall');if(survival())thmGive(DIAMOND,6);toast('德國走透透！六顆鑽石送給你',true)}},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},T=(c,a,b,d)=>{g.fillStyle=c;g.beginPath();g.moveTo(a,b);g.lineTo(a+d,b);g.lineTo(a+d/2,b-d*1.9);g.fill()};R('#a8c8e8',0,0,120,72);R('#dce8f0',0,34,120,20);T('#7a8a98',60,58,40);T('#8c9ca8',84,58,36);R('#6a8a58',0,56,120,16);for(const x of[14,32]){R('#5a5852',x,28,12,30);T('#5a5852',x,29,12)}R('#66645c',26,34,6,24);R('#e8e8ea',74,30,34,18);for(const[x,y,w]of[[76,20,6],[92,14,7],[104,24,5]]){R('#f2f2f4',x,y,w,30);T('#4a5a78',x-1,y,w+2)}R('#8a7a68',70,46,42,12)}});
for(const m of rdeT.marks)if(RDEB[m.k])m.build=RDEB[m.k];
const RIBB={sagr:ribSag,batl:ribBat,alha:ribAlh,basil:ribBas,spas:ribSpa};
const ribT=thmAdd({k:'iberia1',real:1,H:192,n:'真實比例・巴塞隆納、格拉納達與莫斯科',sn:'高第與沙皇的車票',d:'聖家堂的耶穌塔高 172.5 公尺，1 格就是 1 公尺',in:'這裡的一切都是真實大小',R:660,G:RIBG,sp:[158,-14,1.571,.2],fr:[158,-6],fb:BXCO+6,pad:6,col:ribCol,trees:ribTrees,
 marks:[{k:'sagr',n:'聖家堂',h:'耶穌塔高 172.5 公尺，東邊的誕生立面可以上小橋',u:0,w:0,r:56,br:60,lod:2,a:[50,-15]},{k:'batl',n:'巴特婁之家',h:'聖家堂北邊隔一條街，龍背形的屋頂高 32 公尺',u:27,w:-86,r:14,br:20,lod:2,a:[0,14]},{k:'basil',n:'聖瓦西里大教堂',h:'過河就是紅場，彩色洋蔥頂',u:257,w:228,r:28,br:40,lod:2,a:[0,36]},{k:'spas',n:'救世主塔與克里姆林宮牆',h:'紅場東邊，高 71 公尺，塔底有光柱',u:324,w:262,r:20,br:212,lod:2,a:[-14,0]},{k:'alha',n:'阿爾罕布拉宮',h:'西南邊的山丘上，獅子中庭和水池倒影',u:-318,w:300,g:RIBG+26,r:62,br:82,lod:2,a:[-45,24]}],
 zone:(u,w)=>w<100?'巴塞隆納擴展區':u>70?'莫斯科':'格拉納達',loot:()=>[[BREAD,2,5,.7],[EMERALD,3,8,.6],[GINGOT,2,6,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]],
 spawn(){rdeGuS(ribT)},onStamp(n,N){if(n===N){achieve('riball');if(survival())thmGive(DIAMOND,6);toast('從高第走到紅場！六顆鑽石送給你',true)}},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},E=(c,x,y,a,b)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()};R('#f6c890',0,0,120,72);R('#fbe4bc',0,36,120,20);R('#b89868',0,58,120,14);for(const[x,h,w]of[[14,34,6],[22,42,6],[30,56,9],[39,42,6],[47,34,6]]){E('#b89468',x+w/2,60-h*.4,w/2+1,h*.62);R('#b89468',x,60-h*.5,w,h*.5)}R('#ffffff',33,-1,3,8);R('#ffffff',31,1,7,2);R('#a04030',72,38,38,22);for(const[x,y,c,d]of[[76,34,'#3a60c0','#fff'],[90,26,'#e0b030','#c04030'],[104,34,'#38a050','#f0d040']]){R('#b04838',x-3,y,7,12);E(c,x,y-3,6,6);R(d,x-1,y-9,2,11);R('#e8c040',x,y-13,1,5)}R('#fff',72,46,38,1)}});
for(const m of ribT.marks)if(RIBB[m.k])m.build=RIBB[m.k];
/* 當地導覽員：每個地標門口站一位，每說一次換一件真實的事 */
const RDEG={dom:['科隆大教堂從 1248 年開始蓋，中間停工三百多年，1880 年才完工。','雙塔高 157 公尺，剛蓋好時是全世界最高的建築。','聖彼得大鐘重 24 噸，掛在南塔裡，大家叫它「胖彼得」。','南側翼的大窗有一萬多片彩色方格玻璃，2007 年才裝上去。'],
 hoh:['這座橋長 409 公尺，火車和行人走，汽車不能過。','欄杆上掛滿了愛情鎖，鑰匙通常被丟進萊茵河。'],deu:['從這一岸看過去，橋的弧線和大教堂排在一起，是科隆最有名的風景。'],
 bra:['布蘭登堡門 1791 年完工，照著雅典衛城的山門設計。','門頂的四馬戰車被拿破崙搬去巴黎，1814 年才送回來。','柏林圍牆曾經從門的西邊經過，1989 年才重新開放。'],
 fach:['木桁架房子是先立好木頭骨架，再用泥土和磚頭把空格填滿。','二樓比一樓寬，是為了在狹窄的城裡多一點空間。','蓋房子的木頭常在冬天砍，那時樹裡的水分比較少。'],
 neu:['新天鵝堡 1869 年動工，路德維希二世只在裡面住了一百七十多天。','王座廳裡沒有王座，國王過世時還沒做好。','城堡看起來像中世紀，其實有暖氣、自來水和電鈴。'],
 marien:['瑪麗安橋離峽谷底大約九十公尺，用國王母親的名字命名。','底下就是波拉特瀑布，看城堡最美的地方就在這裡。'],
 sagr:['聖家堂從 1882 年蓋到現在，高第知道自己看不到完工。','裡面的柱子像樹一樣往上分枝，早上的光偏藍綠，傍晚偏橘紅。','耶穌塔高 172.5 公尺，故意比旁邊的蒙特惠克山矮一點。','受難立面上的數字方陣，每一行加起來都是 33。'],
 batl:['巴特婁之家的屋頂像龍的背，鱗片會隨著光線變色。','陽台的欄杆看起來像面具，柱子像骨頭，所以也叫「骨頭之家」。'],
 basil:['聖瓦西里大教堂是八座小教堂圍著中間一座，一共九座蓋在一起。','1561 年剛蓋好時沒有這麼多顏色，彩色圓頂是後來才畫上的。'],
 spas:['救世主塔高 71 公尺，鐘面直徑超過六公尺。','宮牆上燕尾形的垛口，是義大利工匠帶來的樣式。'],
 alha:['獅子中庭有 124 根細柱子，中間的水盤由十二頭石獅子撐著。','牆上的花紋裡藏著許多詩句。','香桃木中庭的水池像鏡子，塔會完整地映在水裡。']};
let rdeGuT=0;
function rdeGuS(T){const u=P.p.x-THX,w=P.p.z-T.Z;if(mobs.some(m=>m.type==='rdegu'))return;const m=T.marks.find(m=>m.a&&Math.hypot(m.u+m.a[0]-u,m.w+m.a[1]-w)<44);if(!m)return;const x=THX+m.u+m.a[0]+(m.k==='marien'?1:2),z=T.Z+m.w+m.a[1]+(m.k==='marien'?1:2);if(!loadedAt(x,z)||Math.hypot(x-P.p.x,z-P.p.z)<2)return;const y=chunks.get(K(x>>4,z>>4)).hmap[(x&15)+(z&15)*CS];if(Math.abs(y-thmG(T,m))>4)return;const g=spawnMob('rdegu',x+.5,y+.05,z+.5);if(g){g.home=[x+.5,y,z+.5];g.gk=m.k}}
function rdeGu(mb){swing();mobSound(mb,1);const L=RDEG[mb.gk]||RDEG.dom;toast(L[rdeGuT++%L.length]);const d=ST.days||0;if(survival()&&ST.rdeg!==d){ST.rdeg=d;dirtySave=true;thmGive(BREAD,2)}return true}
function rdeGuW(mb,dt){const h=mb.home;if(h&&Math.hypot(mb.p.x-h[0],mb.p.z-h[2])>5)return[Math.atan2(h[0]-mb.p.x,h[2]-mb.p.z),mb.D.speed];const d=Math.hypot(P.p.x-mb.p.x,P.p.z-mb.p.z);return d<5?[Math.atan2(P.p.x-mb.p.x,P.p.z-mb.p.z),0]:null}
MOBDEF.rdegu={name:'導覽員',hp:20,w:.6,h:1.8,speed:.8,body:0xf0c8a0,drops:[],sound:[440,540],use:rdeGu,steer:rdeGuW,mk:({P2,m,mat,mats,pivot,legs,root})=>{const s=mat(0xf8f4ea),l=mat(0x6a4a2c),h1=mat(0x2f5a3a),r=mat(0xc03030),k=mat(0x1c1614);mats.push(s,l,h1,r,k);for(const q of[-1,1]){const p=pivot(q*.14,.75,0);boxM(.24,.4,.26,l,0,-.2,0,p);boxM(.18,.26,.2,m,0,-.5,0,p);boxM(.22,.14,.3,k,0,-.68,.03,p);legs.push(p);boxM(.17,.62,.22,s,q*.39,1.06,.04,root);boxM(.08,.7,.34,l,q*.17,1.1,0,root)}boxM(.56,.72,.32,s,0,1.1,0,root);boxM(.42,.1,.35,l,0,1.2,0,root);boxM(.14,.1,.35,r,0,1.4,0,root);const h=pivot(0,1.48,0);P2.head=h;boxM(.44,.44,.42,m,0,.22,0,h);boxM(.6,.06,.6,h1,0,.44,0,h);boxM(.4,.2,.4,h1,0,.55,0,h);boxM(.06,.24,.06,r,.2,.62,0,h);for(const q of[-1,1])boxM(.07,.08,.03,k,q*.1,.24,.22,h);boxM(.16,.04,.03,k,0,.1,.22,h)}};
BCW.rdegu='真實比例的德國和伊比利亞世界，每個名勝門口';TAPFRIEND.add('rdegu');
ACHV.push(['rdeall','德國走透透','走遍真實比例德國的每個地標'],['riball','從高第到紅場','走遍真實比例的巴塞隆納、格拉納達與莫斯科']);
/* 白天的室內有反射光，不會一片黑；離開這兩個世界就還原 */
let rdeAm=false;{const s=sky;sky=function(dt,a,b){s(dt,a,b);const T=thmAt(),on=!!T&&(T===rdeT||T===ribT);if(on)matO.uniforms.amb.value=Math.max(.03+.022*bright,.14+.42*(typeof daylight==='number'?daylight:1));else if(rdeAm)applyBright();rdeAm=on}}
