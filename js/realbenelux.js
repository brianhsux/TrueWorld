'use strict';
/* 真實比例：荷蘭、比利時（benelux1）和瑞士（swiss1）。1 格 = 1 公尺，地標照實際尺寸，只有彼此的距離縮短。
   u 往東、w 往南。北邊是阿姆斯特丹的運河帶，中間是小孩堤防的風車和鬱金香田，南邊左為布魯日、右為布魯塞爾和原子塔。
   小孩堤防風車 翼展 28；原子塔 高 102、球徑 18、管徑 3.3；國家博物館 135×84、塔 53；布魯塞爾大廣場 110×68、市政廳塔 96；
   布魯日鐘樓 高 83、市場大廳 44×84；運河寬 25、街屋寬 5～8、深 12 */
const RBNG=16,rbnM=(a,n)=>((a%n)+n)%n,rbnIn=(r,u,w)=>u>=r[0]&&u<=r[1]&&w>=r[2]&&w<=r[3],
 rbnLn=(p,a,b,k)=>{const n=Math.ceil(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]),Math.abs(b[2]-a[2])))||1;for(let i=0;i<=n;i++){const q=i/n;p(Math.round(a[0]+(b[0]-a[0])*q),Math.round(a[1]+(b[1]-a[1])*q),Math.round(a[2]+(b[2]-a[2])*q),k)}},
 rbnAr=(x,y,r,h,m)=>{x=Math.abs(x);if(x>r)return false;if(y<=h)return true;y-=h;return m?Math.hypot(x+r*.7,y)<=r*1.7+.2:x*x+y*y<=r*r+.5},
 rbnTree=(u,w,put,y,h=5)=>{for(let i=1;i<=h;i++)put(u,y+i,w,LOG,1);for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++)for(let b=0;b<=5;b++){const q=a*a+c*c+(b-2.4)*(b-2.4)*1.2;if(q<9.5&&!(q>7&&hash(u+a,b,w+c)<.35))put(u+a,y+h-1+b,w+c,LEAVES)}},
 rbnLamp=(u,w,put,y)=>{for(let i=1;i<=3;i++)put(u,y+i,w,LPOST,1);put(u,y+4,w,LHEAD,1)},
 rbnGl=(a,b,c)=>SGLASS+[2,0,2,1,2,3,0,2][(hash(a,b,c)*8)|0];
/* ---------- 街廓 ---------- [u0,u1,w0,w1,樣式]：0 阿姆斯特丹、1 布魯日、2 布魯塞爾 */
const RBNC=[-560,-440],RBNS=[-220,-110,110,220],RBNK=170,RBNB=[],RBND=12;
{const U=[[-330,-226],[-214,-116],[-104,-12],[12,104],[116,151],[189,214],[226,330]];
 for(const[a,b]of U){RBNB.push([a,b,-644,-585,0],[a,b,-535,-465,0],[a,b,-415,-362,0])}
 for(const c of[-535])RBNB.push([-11,11,c+26,-465,0]);RBNB.push([-11,11,-644,-585,0],[-11,11,-415,-362,0]);
 // 布魯日：市集廣場四周；布魯塞爾：大廣場四周
 for(const r of[[-306,-200,232,292],[-368,-318,232,292],[-368,-318,304,362],[-368,-318,374,430],[-188,-130,232,292],[-188,-130,304,362],[-188,-130,374,430],[-368,-290,442,500],[-368,-290,512,556],[-214,-130,442,500],[-214,-130,512,556],[-440,-380,232,292],[-440,-380,304,430],[-440,-380,442,556]])RBNB.push([...r,1]);
 for(const r of[[60,102,232,300],[114,226,232,300],[238,300,232,300],[60,102,312,360],[238,300,312,360],[60,100,372,428],[240,300,372,428],[60,102,440,500],[238,300,440,500],[60,102,512,570],[114,226,512,570],[238,300,512,570]])RBNB.push([...r,2])}
const rbnGrid=B=>{const M=new Map();B.forEach((r,i)=>{for(let a=r[0]-3>>5;a<=r[1]+3>>5;a++)for(let b=r[2]-3>>5;b<=r[3]+3>>5;b++){const k=a*100+b;if(!M.has(k))M.set(k,[]);M.get(k).push(i)}});return M},rbnBG=rbnGrid(RBNB);
const rbnPl=new Map();/* 一排房子怎麼切：每間 5～8 公尺寬，回傳 [第幾間, 間內位置, 寬] */
function rbnPlot(id,L,s){let A=rbnPl.get(id);if(!A){A=[];let x=0,i=0;while(x<L){let W=5+(hash(id,i,77)*3.99|0);if(L-x-W<5)W=L-x;if(W>10){W=W>>1}for(let k=0;k<W;k++)A.push([i,k,W]);x+=W;i++}rbnPl.set(id,A)}return A[s]}
/* 在哪個街廓：rbnQ=[深度,間,位置,寬,樣式,排號,是否轉角側牆]；深度 -1 是門前那一格，超過 RBND 是後院 */
let rbnQ=null;function rbnBlk(u,w,BG=rbnBG,BB=RBNB,o=0){const L=BG.get((u>>5)*100+(w>>5));if(!L)return 0;for(const i of L){const r=BB[i];if(u<r[0]-1||u>r[1]+1||w<r[2]-1||w>r[3]+1)continue;const st=r[4],a=u-r[0],b=r[1]-u,c=w-r[2],e=r[3]-w,z=Math.min(c,e),x=Math.min(a,b);
  if(z<RBND){if(x<0){if(z<0)continue;rbnQ=[-1,0,0,0,st,0,1];return 1}const id=o+i*4+(c<e?0:1),P=rbnPlot(id,r[1]-r[0]+1,a);rbnQ=[z,P[0],P[1],P[2],st,id,x===0?1:0];return 1}
  if(x<RBND&&r[3]-r[2]>30){const id=o+i*4+(a<b?2:3),P=rbnPlot(id,r[3]-r[2]+1-2*RBND,c-RBND);rbnQ=[x,P[0],P[1],P[2],st,id,0];return 1}
  rbnQ=[99,0,0,0,st,0,0];return 1}return 0}
const RBNW=[[TERRA+3,BRICK,BXCO+12,BXCO+3,TERRA+2,BRICK,BXCO+12,TERRA+3],[BRICK,TERRA+2,BRICK,TERRA+2,BRICK,PALE,TERRA+2,BXCO],[BXCO,SANDSTONE,PALE,BRICK,BXWD+1,BXCO+1,PALE,SANDSTONE]],
 rbnHt=(n,id,st)=>{const h=hash(n,id,11);return st===0?(h<.45?13:17):st===1?(h<.6?9:13):h<.5?13:17};
/* 山牆的高度：0 階梯、1 頸形、2 鐘形、3 平簷口；e 是離邊的格數，c 是半寬 */
const rbnGab=(t,e,c)=>t===0?2+e*2:t===1?(e>=c-1?7:e>=c-2?3:1):t===2?[1,3,5,6,6][e]:2;
/* 街屋的一柱（A 是地面 y） */
function rbnHouse(set,A,Q){const[d,n,x,W,st,id,side]=Q,h=hash(n,id,3),T=rbnHt(n,id,st),K=RBNW[st][h*8|0],e=Math.min(x,W-1-x),c=(W-1)/2,gt=st===2?[3,2,0,1,3][h*37%5|0]:st===1?(h*13%1<.8?0:3):[1,2,0,3,1][h*41%5|0],TR=h*7%1<.75?BXCO:RBNW[0][3],q=h*29%1;
  const win=W<6?(x===1||x===3):W===6?(x===1||x===4):W===7?(x===1||x===3||x===5):x>0&&x<W-1&&(x===1||x===W-2||Math.abs(x-c)<1),dr=x===(W<6?1:W-2);
  if(d<0){if(side)return;if(dr&&st===0){set(A+1,SLAB_S)}if(gt!==3&&st===0&&Math.abs(x-c)<.6)set(A+T+rbnGab(gt,Math.floor(c),c)-1,LOG);return}
  const fr=d===0,bk=d===RBND-1,pw=x===0||side;set(A,fr||bk||pw?K:BXWD+9);
  if(fr||bk){for(let y=1;y<=4;y++){let b=K;if(fr){if(dr)b=y<3?AIR:y===3?GLASS:TR;else if(win||st!==0&&x>0&&x<W-1&&q<.6)b=y<2?(q<.6?[BXCO+7,BXCO+4,BXCO+9,BXCO+3][q*39%4|0]:K):y<4?GLASS:TR}else if(win)b=y===2||y===3?GLASS:K;set(A+y,b)}
    set(A+5,TR);for(let y=6;y<=T;y++){const f=(y-6)&3;set(A+y,win&&f>0?(f<3?GLASS:TR):K)}}
  else{for(let y=1;y<=4;y++){let b=AIR;if(pw)b=side&&!((d%3)-1)&&(y===2||y===3)?GLASS:K;else if(d===8&&x>1&&x<W-1&&y===1)b=q<.25?CHEESEB:q<.6?BARREL:BXWD+9;else if(d===8&&x>1&&x<W-1&&y===2&&q<.25&&x&1)b=CHEESEB;else if(d===10&&x>0&&y<4)b=BOOKSH;else if(y===4&&d===5&&x===(W>>1))b=LANTERN;set(A+y,b)}
    set(A+5,K);for(let y=6;y<=T;y++){const f=(y-6)&3;set(A+y,side&&(d%3)===1&&f>0?(f<3?GLASS:TR):d===1&&win&&f>0&&f<3?(hash(n*9+x,y>>2,id)<.25?LITW:hash(n+x,y>>2,id+5)<.6?WOOL:BXCO+3):K)}}
  // 屋頂和山牆
  if(gt===3){const r=Math.min(d,RBND-1-d),H=fr?2:Math.min(4,1+r);for(let y=T+1;y<=T+H;y++)set(A+y,fr?(y===T+2?TR:K):side||x===0?K:KWARA);if(fr)set(A+T+1,TR)}
  else{const R=1+Math.floor(e*1.3),H=(fr||bk)?rbnGab(gt,Math.floor(e),c):R,RK=st===0?(q<.5?KWARA:TERRA+2):TERRA+(q<.6?0:2);for(let y=T+1;y<=T+H;y++)set(A+y,fr||bk?(y===T+H&&(gt||st===2)?TR:Math.abs(x-c)<.6&&(y===T+2||y===T+3)&&H>4?GLASS:K):y===T+H||y===T+H-1?RK:K);if(fr&&gt===0)set(A+T+H,st===0?SANDSTONE:K)}
  if(x===0&&d>=7&&d<9)for(let y=T+1;y<=T+8;y++)set(A+y,BRICK)}
/* ---------- 阿姆斯特丹 ---------- 運河、石拱橋、船屋 */
const RBNA=[-345,345,-660,-150],rbnWat=(set,G,b=3)=>{for(let y=1;y<G-7;y++)set(y,STONE);set(G-7,SAND);for(let y=G-6;y<=G-b;y++)set(y,WATER)};
const rbnHill=t=>2*(1-t*t);
function rbnBoat(set,G,x,z,h){// 船屋：x 沿著船身 -8～8，z 橫向
  const B=[BXCO+3,BXCO+9,BXCO+4,BXCO+12][h*4|0],a=Math.abs(x),e=Math.abs(z);if(a>8||e>2||a===8&&e>0||a===7&&e>1)return;set(G-3,B);set(G-2,e===2||a>=7?B:BXWD+9);if(a<6&&e<2){const s=a===5||e===1;set(G-1,s?(x&1&&e===1?GLASS:h<.5?BXWD+1:BXCO):AIR);if(s)set(G-2,h<.5?BXWD+1:BXCO);set(G,h*7%1<.5?BXCO+3:BXWD+9)}else if(a===6&&e===1)set(G-1,FPOT)}
function rbnAms(u,w,set){const G=RBNG;let wc=RBNC[0];if(Math.abs(w-RBNC[1])<Math.abs(w-wc))wc=RBNC[1];let z=w-wc,hw=12;if(w>-355){wc=-328;z=w-wc;hw=10}
  const inE=Math.abs(z)<=hw,n=u-RBNK,inN=Math.abs(n)<=8&&w>-650&&w<-328;let bs=9;for(const s of RBNS){const k=u-s;if(Math.abs(k)<Math.abs(bs))bs=k}if(w>-355){bs=Math.abs(u)<26?0:9}if(Math.abs(n)>8&&Math.abs(n)<=18&&w<-355)bs=Math.abs(n)-13;
  if(inE||inN){const brE=inE&&!inN&&Math.abs(bs)<=5,wr=inN&&!inE&&(()=>{for(const c of RBNC)for(const s of[-1,1]){const k=w-(c+s*18);if(Math.abs(k)<=5)return k}return 99})();rbnWat(set,G);
    if(brE||wr!==99&&wr!==false){const t=brE?z/(hw+.5):n/8.5,k=brE?(w>-355?(Math.abs(u)>22?5:0):bs):wr,y=rbnHill(t),Y=G+Math.floor(y),L=brE?hw:8,at=Math.abs(brE?z:n),pier=brE&&(at===4||at===5);if(pier||at>=L-1)for(let q=G-6;q<Y;q++)set(q,BRICK);else{set(Y-1,BRICK);if(brE&&(at===3||at===6||at===10))set(Y-2,BRICK);if(at===0)set(Y-1,SANDSTONE)}set(Y,Math.abs(k)>=4?PALE:BRICK);if(Math.abs(k)===5)set(Y+1,BXPN+1);else if(y%1>=.5)set(Y+1,SLAB_S);return}
    // 岸邊的船屋和小船
    if(inE&&!inN&&w<-355){const s=Math.abs(z);if(s>=6&&s<=11){const m=Math.floor(u/24),x=rbnM(u,24)-12,h=hash(m,z>0?1:0,wc);let near=9;for(const q of[...RBNS,RBNK])near=Math.min(near,Math.abs(m*24+12-q)<24?0:9);if(h<.62&&near)rbnBoat(set,G,x,s-9,h/.62)}}return}
  for(let y=1;y<G;y++)set(y,y>G-3?DIRT:STONE);const dE=Math.abs(z)-hw,dN=w>-650&&w<-328?Math.abs(n)-8:99,dw=Math.min(dE,dN);
  if(dw===1){for(let y=G-6;y<G;y++)set(y,BRICK);set(G,PALE);return}
  if(rbnBlk(u,w)){const Q=rbnQ;if(Q[0]===99){set(G,hash(u>>3,w>>3,5)<.3?PALE:GRASS);return}set(G,dw<14?BRICK:PALE);rbnHouse(set,G,Q);return}
  if(w>-317){set(G,Math.abs(u)<=9?ROAD:Math.abs(u)<82&&w<-212?((u+w)%7===0||rbnM(u-w,7)===0?BXCO+1:PALE):Math.hypot((u-0)/26,(w+184)/8)<1?WATER:Math.abs(rbnM(u,60)-30)<3||w>-160?PALE:GRASS);if(Math.abs(u)>=26||w<-206){}return}
  set(G,dw<=4?BRICK:dw<=9?(rbnM(u+w*2,9)?BRICK:BXCO+2):PALE)}
/* ---------- 圩田 ---------- 排水溝、牧草地、鬱金香田 */
const RBNP=[20,560,-140,200],RBNF=[[RWOOL,FLOWER_R],[RWOOL+1,FLOWER_Y],[BXCO+11,WFL+1],[WOOL,WFL+3],[BXCO+5,WFL+2],[BXCO+10,WFL],[RWOOL,FLOWER_R],[BXCO+11,WFL+1],[RWOOL+1,FLOWER_Y]],RBNY=[-365,-295];
function rbnTul(u,w,set){const G=RBNG,a=u-RBNP[0],b=w-RBNP[2],i=Math.floor(a/14),x=rbnM(a,14),y=rbnM(b,114);if(y<6){set(G,y===0||y===5?GRASS:y===2||y===3?PALE:SANDSTONE);return}if(x===0){set(G,WATER);set(G-1,DIRT);return}if(x===1||x===13){set(G,GRASS);return}
  if(rbnM(x,4)===1){set(G,DIRT);return}const F=RBNF[(hash(i,Math.floor(b/114),21)*9)|0];set(G,F[0]);if(hash(u,1,w)<.82)set(G+1,F[1])}
function rbnPol(u,w,set){const G=RBNG;for(let y=1;y<G;y++)set(y,y>G-3?DIRT:STONE);
  if(Math.abs(u+20)<=9){const a=Math.abs(u+20);set(G,a<4?(u===-20&&rbnM(w,8)<4?ROADL:ROAD):a<6?GRASS:a<9?TERRA+2:GRASS);return}
  if(w>206&&w<220&&u>-480&&u<680){set(G,Math.abs(w-213)<4?(w===213&&rbnM(u,8)<4?ROADL+1:ROAD):GRASS);return}
  if(rbnIn(RBNP,u,w)){rbnTul(u,w,set);return}
  // 小孩堤防：兩條蓄水運河，中間是堤路
  if(u>-420&&u<-240&&w>-146&&w<200){for(const c of RBNY){const d=Math.abs(u-c);if(d<=11){rbnWat(set,G,1);if(d>=10&&hash(u,2,w>>1)<.55){set(G,CANE);set(G+1,CANE)}const br=w-30;if(Math.abs(br)<=1){set(G+1,BXWD+1);if(Math.abs(br)===1&&d%3===0)set(G,LOG)}return}}
    const d=Math.abs(u+330);if(d<=3){set(G,d<2?PALE:SANDSTONE);return}if(Math.abs(w-30)<=1&&u<-300&&u>-392){set(G,SANDSTONE);return}set(G,GRASS);if(hash(u,4,w)<.1)set(G+1,hash(u,5,w)<.2?WFL+3:TALLGRASS);return}
  const e=rbnM(u,64),f=rbnM(w,150);if(e<=1||f<=1&&u<-420){set(G,WATER);set(G-1,DIRT);return}set(G,GRASS);if(e>2&&hash(u,4,w)<.06)set(G+1,hash(u,5,w)<.15?WFL+3:hash(u,6,w)<.2?FLOWER_Y:TALLGRASS)}
/* ---------- 布魯日與布魯塞爾 ---------- */
const RBNZ=[-452,-118,222,600],RBNL=[48,312,222,582],RBNT=[340,640,240,600],RBNGP=[115,225,366,434];
function rbnBel(u,w,set,bg){const G=RBNG;for(let y=1;y<G;y++)set(y,y>G-3?DIRT:STONE);
  if(bg){const d=Math.abs(w-574);if(d<=7){rbnWat(set,G);const q=rbnM(u+4,84)-42;if(Math.abs(q)<=3){const y=rbnHill(d/7.5),Y=G+Math.floor(y);if(d>5)for(let k=G-6;k<Y;k++)set(k,BRICK);else set(Y-1,BRICK);set(Y,COBBLE);if(Math.abs(q)===3)set(Y+1,BXWA+2);else if(y%1>=.5)set(Y+1,SLAB_C)}return}if(d===8){for(let y=G-6;y<=G;y++)set(y,BRICK);if(Math.abs(rbnM(u+4,84)-42)>3)set(G+1,BXWA+2);return}}
  if(rbnBlk(u,w)){const Q=rbnQ;if(Q[0]===99){set(G,hash(u>>3,w>>3,5)<.35?COBBLE:GRASS);return}set(G,PALE);rbnHouse(set,G,Q);return}
  if(!bg&&rbnIn(RBNGP,u,w)||bg&&u>=-306&&u<=-200&&w>=304&&w<=430){set(G,rbnM(u,8)===0||rbnM(w,8)===0?BXCO+1:(hash(u,8,w)<.3?STONE:COBBLE));return}
  set(G,hash(u,8,w)<.35?SBRICK:COBBLE)}
function rbnPark(u,w,set){const G=RBNG;for(let y=1;y<G;y++)set(y,y>G-3?DIRT:STONE);const d=Math.hypot(u-480,w-420),a=Math.abs(u-480),b=Math.abs(w-420);set(G,d<34?(d>32?BXCO+1:((u+w)&3)?BXCO:BXCO+1):d<62&&(a<5||b<5)?PALE:d>=62&&d<70?ROAD:a<10&&w<420?(a<2?GRASS:PALE):b<3?PALE:GRASS)}
function rbnCol(u,w,set){set(0,BEDROCK);if(rbnIn(RBNA,u,w))return rbnAms(u,w,set);if(rbnIn(RBNZ,u,w))return rbnBel(u,w,set,1);if(rbnIn(RBNL,u,w))return rbnBel(u,w,set,0);if(rbnIn(RBNT,u,w))return rbnPark(u,w,set);rbnPol(u,w,set)}
function rbnTrees(u,w,put){const G=RBNG;
  if(rbnIn(RBNA,u,w)){if(w<=-355){for(const c of RBNC){const z=Math.abs(w-c);if(z!==15)continue;if(Math.abs(Math.abs(u-RBNK)-13)<9||Math.abs(u-RBNK)<20)return;for(const s of RBNS)if(Math.abs(u-s)<8)return;const m=rbnM(u,12);if(m===0)rbnTree(u,w,put,G,6);else if(m===6&&rbnM(u,24)===6)rbnLamp(u,w,put,G)}
      if(rbnM(u,11)===5&&rbnM(w,9)===4&&rbnBlk(u,w)&&rbnQ[0]===99&&Math.min(...RBNB.filter(r=>rbnIn(r,u,w)).map(r=>Math.min(u-r[0],r[1]-u,w-r[2],r[3]-w)))>15)rbnTree(u,w,put,G,3)}
    else if(w>-212&&w<-155&&Math.abs(u)>30&&rbnM(u,60)===22&&rbnM(w,11)===3)rbnTree(u,w,put,G,6);return}
  if(rbnIn(RBNT,u,w)){const d=Math.hypot(u-480,w-420);if(d>76&&Math.abs(u-480)>13&&Math.abs(w-420)>6&&rbnM(u*7+w*3,1)===0&&hash(u,3,w)<.012)rbnTree(u,w,put,G,4+(hash(u,8,w)*4|0));else if(d>=40&&d<60&&Math.abs(w-420)===6&&rbnM(u,12)===0)rbnLamp(u,w,put,G);return}
  if(rbnIn(RBNZ,u,w)){if(Math.abs(w-574)===10&&rbnM(u,14)===0)rbnTree(u,w,put,G,4);return}if(rbnIn(RBNL,u,w))return;
  if(Math.abs(Math.abs(u+20)-5)<.5&&u<560&&w>-140&&w<205&&rbnM(w,12)===0){rbnTree(u,w,put,G,6);return}
  if(rbnIn(RBNP,u,w)||u>-420&&u<-240)return;if(rbnM(u,64)===4&&rbnM(w,16)===5&&hash(u,9,w>>6)<.4){for(let i=1;i<=3;i++)put(u,G+i,w,LOG,1);for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++)for(let y=4;y<=6;y++)if(y<6||!a&&!c)put(u+a,G+y,w+c,LEAVES)}}
/* 遠景：每 4 格一塊 */
const rbnFar=(u,w)=>{let y=0,b=GRASS;if((rbnIn(RBNA,u,w)||rbnIn(RBNZ,u,w)||rbnIn(RBNL,u,w))&&rbnBlk(u,w)&&rbnQ[0]<RBND){const Q=rbnQ,h=hash(Q[1],Q[5],3);return[rbnHt(Q[1],Q[5],Q[4])+3,Q[4]?TERRA+2:KWARA,RBNW[Q[4]][h*8|0]]}rbnCol(u,w,(Y,k)=>{if(Y>=y&&Y<=RBNG+3&&k!==AIR&&k!==CANE&&k!==TALLGRASS&&SOLID[k]|k===WATER){y=Y;b=k}});return[y-RBNG,b,BRICK]};
const RBN={};
const RBNK1=[
 {k:'gracht',n:'運河街屋',h:'第一條運河的南岸，三種山牆排在一起，可以走到閣樓',u:0,w:-535,r:12,br:30,a:[0,-5]},
 {k:'rijks',n:'荷蘭國家博物館',h:'運河帶的南端，紅磚雙塔，中間有拱廊通道',u:0,w:-262,r:44,br:84,a:[0,-46]},
 {k:'kinder',n:'小孩堤防風車',h:'兩條蓄水運河旁邊，翼展 28 公尺，裡面可以爬到頂',u:-392,w:30,r:14,br:22,a:[4,11]},
 {k:'tulip',n:'鬱金香花田',h:'圩田的東半邊，一長條一種顏色',u:225,w:33,r:24,br:36,a:[0,12]},
 {k:'gplace',n:'布魯塞爾大廣場',h:'110 乘 68 公尺，市政廳的塔高 96 公尺',u:170,w:400,r:40,br:112,a:[0,0]},
 {k:'atom',n:'原子塔',h:'高 102 公尺，九顆直徑 18 公尺的球，正中央可以升到頂球',u:480,w:420,r:30,br:66,lod:2,a:[-24,0]},
 {k:'belfry',n:'布魯日鐘樓',h:'高 83 公尺，市集廣場的南邊',u:-252,w:442,r:36,br:92,lod:2,a:[0,-30]}];
/* ---------- 小孩堤防的風車 ---------- 圓形石造、茅草帽，翼展 28；f 是風翼朝向（0 北 1 東 2 南 3 西），X=1 時四片翼斜放 */
function rbnMill(p,f,X,full,oct){const R=(x,y,z,k,m)=>{const[a,c]=f===0?[x,z]:f===1?[-z,x]:f===2?[-x,-z]:[z,-x];p(a,y,c,k,m)},H=14,K=oct?HAYR:TERRA+3;
  for(let y=0;y<=H;y++){const r=5.7-y*.15;p.disc(0,y,0,r,(a,c)=>{const d=oct?Math.max(Math.abs(a),Math.abs(c),(Math.abs(a)+Math.abs(c))*.72):Math.hypot(a,c),e=d>r-1;return e?(oct&&y<3?BRICK:y===H?BXCO:K):y===0?BXWD+9:y===4||y===8||y===12?BXWD+1:full?AIR:y>0&&d>r-2?K:AIR})}
  for(const[x,z]of[[5,0],[-5,0],[0,5]])for(const y of[2,6,10]){const q=Math.round(5.5-y*.15);const a=Math.sign(x)*q,c=Math.sign(z)*q;R(a,y,c,GLASS);R(a,y+1,c,BXCO)}
  // 門開在後面（背風翼）
  for(let y=1;y<=2;y++){R(0,y,5,AIR);R(0,y,6,AIR);R(0,y,4,AIR)}R(0,3,5,BXCO);R(-1,1,6,BXCO+7);R(1,1,6,BXCO+7);R(-1,2,6,BXCO);R(1,2,6,BXCO);
  // 帽：前高後低的船形
  for(let y=0;y<=5;y++)for(let x=-4;x<=4;x++)for(let z=-5;z<=5;z++){const w=4.2-y*.75-(z>0?z*.25:0);if(Math.abs(x)<=w&&y<=5-(z>2?z-2:0))R(x,H+1+y,z,Math.abs(x)>w-1.2||y===5-(z>2?z-2:0)||z===-5||z===5?(z===-5?BXCO+7:HAYR):AIR)}
  for(let x=-1;x<=1;x++)R(x,H+5,-6,x?BXCO:BXCO+4);
  // 風翼
  const c=H+2,q=-8;R(0,c,-6,LOG);R(0,c,-7,LOG);for(let i=0;i<4;i++){const t=i*Math.PI/2+(X?Math.PI/4:.02),s=Math.sin(t),k=Math.cos(t);for(let j=0;j<=14;j+=.5){R(Math.round(s*j),c+Math.round(k*j),q,BXWD+9);if(j>2.5)for(let b=1;b<=2;b++){const x=Math.round(s*j+k*b),y=c+Math.round(k*j-s*b);if(y>0)R(x,y,q,b===2?BXWD+9:(i&1)===0&&full?WOOL:FENCE)}}}R(0,c,-9,BXCO+4);
  // 後面的舵桿
  const L=(a,b)=>rbnLn((x,y,z,k)=>R(x,y,z,k),a,b,LOG);L([0,H+3,5],[0,2,12]);L([-4,H+1,2],[0,3,12]);L([4,H+1,2],[0,3,12]);R(0,1,12,LOG);
  // 引水的水車棚
  for(let z=-3;z<=3;z++)for(let y=0;y<=3-Math.abs(z)/2;y++)R(-7,y,z,y>2-Math.abs(z)/2?HAYR:BXWD+9);
  if(!full)return;
  p.lad(-3,1,13,0,3);for(let y=1;y<=13;y++)p(-4,y,0,K);for(const y of[4,8,12]){p(-3,y,0,LADDER,3)}
  p(3,1,-2,BED,0);p(3,1,1,DTAB);p(2,1,2,BXWD+10,0);p(-1,1,-3,BOOKSH);p(0,1,-4,FIREPL);p(1,1,-3,BARREL);p(0,3,0,LANTERN);p(0,7,0,LANTERN);p(0,11,0,LANTERN);p.box(2,5,-2,3,6,-1,BARREL);p.box(2,9,1,2,10,2,HAYR);p.disc(0,14,0,2,BXWD+9);p(0,13,0,AIR);p.box(0,15,0,0,16,0,LOG);p.chest(1,9,-2,5,1);p.chest(2,1,-3,0,0)}
RBN.kinder=p=>rbnMill(p,0,1,1,0);
const RBNMI=[[-392,-62,1,1,0],[-392,-20,0,0,0],[-392,120,1,1,0],[-392,176,0,1,0],[-268,-100,3,1,1],[-268,-40,3,0,1],[-268,62,3,1,1],[-268,124,3,0,1],[-268,180,3,1,1],[-392,-112,1,0,0]];
/* ---------- 原子塔 ---------- 高 102、九顆直徑 18 的球、管徑 3.3（邊長 29、對角 23），底座直徑 26 */
RBN.atom=p=>{const R=9,E=48.5,S=[],V=[],s=E/Math.sqrt(3)/1;// 立方體站在一個角上：軸向每層差 28
  const Y0=9,h=28,r=E*Math.sqrt(2/3);V.push([0,Y0,0]);for(let i=0;i<3;i++){const t=i*2*Math.PI/3+Math.PI/2;V.push([Math.cos(t)*r,Y0+h,Math.sin(t)*r])}for(let i=0;i<3;i++){const t=i*2*Math.PI/3-Math.PI/2+2*Math.PI/3*0;V.push([Math.cos(t)*r,Y0+2*h,Math.sin(t)*r])}V.push([0,Y0+3*h,0]);const C=[0,Y0+1.5*h,0];
  const D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),ed=[];for(let i=0;i<8;i++){for(let j=i+1;j<8;j++)if(Math.abs(D(V[i],V[j])-E)<1)ed.push([V[i],V[j]]);ed.push([V[i],C])}
  // 管子：外徑 3.3 的銀色圓管，裡面有階梯
  const tube=(a,b,w)=>{const L=D(a,b),d=[(b[0]-a[0])/L,(b[1]-a[1])/L,(b[2]-a[2])/L],lo=[0,1,2].map(i=>Math.floor(Math.min(a[i],b[i]))-3),hi=[0,1,2].map(i=>Math.ceil(Math.max(a[i],b[i]))+3);const seen=new Set();for(let t=8;t<=L-8;t+=.5){const m=[a[0]+d[0]*t,a[1]+d[1]*t,a[2]+d[2]*t].map(Math.round);for(let x=-3;x<=3;x++)for(let y=-3;y<=3;y++)for(let z=-3;z<=3;z++){const X=m[0]+x,Yy=m[1]+y,Z=m[2]+z,k=((X+99)*300+Yy)*300+Z+99;if(seen.has(k))continue;const v=[X-a[0],Yy-a[1],Z-a[2]],u=v[0]*d[0]+v[1]*d[1]+v[2]*d[2],q=Math.hypot(v[0]-d[0]*u,v[1]-d[1]*u,v[2]-d[2]*u);if(q>w+.35)continue;seen.add(k);p(X,Yy,Z,q>w-.75?(rbnM(Math.round(u),7)===0?BXCO+1:SPWALL):AIR)}}};
  for(const[a,b]of ed)tube(a,b,1.75);
  // 球：外殼是一塊塊三角形鋼板，中間一圈窗
  const ball=(c,n)=>{const X=Math.round(c[0]),Y=Math.round(c[1]),Z=Math.round(c[2]);for(let x=-9;x<=9;x++)for(let y=-9;y<=9;y++)for(let z=-9;z<=9;z++){const d=Math.hypot(x,y,z);if(d>R+.25)continue;const a=Math.atan2(z,x)/Math.PI*8,sh=d>R-.9,seam=Math.abs(a-Math.round(a))<.07||y===0&&0||Math.abs(y)===5;let k=AIR;if(sh)k=n!==0&&(y===2||y===1)&&Math.abs(a*3-Math.round(a*3))>.2?GLASS:y===-3&&rbnM(Math.round(a*3),3)===0?SEALAN:seam?BXCO+1:SPWALL;else if(y===-1||y===-6)k=y===-1?BXWD+9:BXCO+2;p(X+x,Y+y,Z+z,k)}p(X+4,Y+4,Z,SEALAN);p(X-4,Y+4,Z,SEALAN);p(X,Y-2,Z+5,SEALAN);p(X,Y-2,Z-5,SEALAN)};
  V.forEach((v,i)=>ball(v,i));ball(C,8);
  // 中央電梯：從底球一路到頂球
  for(let y=1;y<=101;y++)for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++)if(Math.hypot(a,c)<=1.5&&(y<18||Math.abs(y-51)<9||y>84)&&y<93)p(a,y,c,(a||c)?AIR:GLIFT);for(let y=1;y<=93;y++)p(0,y,0,GLIFT);
  for(const y of[8,50,92])for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]])p(a,y,c,BXWD+9);p.box(0,94,0,0,94,0,AIR);
  // 底球到三顆下球：電扶梯管裡的階梯
  // 階梯本身和兩側、上方的管壁；先畫管壁再挖通道
  const run=i=>{const b=V[i],n=Math.hypot(b[0],b[2]),ux=b[0]/n,uz=b[2]/n,at=(t,o)=>[Math.round(ux*t-uz*o),Math.round(uz*t+ux*o)];for(let w=0;w<2;w++)for(let t=1.4;t<=n-1;t+=.34){const y=Math.round(8+28*t/n);if(!w){if(t>8.5&&t<n-8.5)for(const o of[-2,-1.2,-.4,.4,1.2,2]){const[X,Z]=at(t,o);for(let k=-1;k<=4;k++)p(X,y+k,Z,SPWALL)}}else for(const o of[-.6,0,.6]){const[X,Z]=at(t,o);for(let k=1;k<=3;k++)p(X,y+k,Z,AIR);p(X,y,Z,y>8?BXCO+4:BXWD+9)}}};
  // 底座展館、三支斜撐
  for(let y=0;y<=4;y++)p.disc(0,y,0,13,(a,c)=>{const d=Math.hypot(a,c);return y===0?((Math.round(a)+Math.round(c))&1?BXCO:BXCO+1):y===4?(d<9?AIR:BXCO):d>12?(Math.abs(a)<2&&y<4?AIR:y===1?BXCO:rbnM(Math.round(Math.atan2(c,a)*12),4)===0?BXCO+1:GLASS):AIR});ball(V[0],0);for(let y=1;y<=3;y++)p.disc(0,y,0,4,AIR);p.box(-1,1,-9,1,2,9,AIR);run(1);run(2);run(3);for(let y=1;y<=20;y++)p(0,y,0,GLIFT);for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){p(a,3,c,AIR);p(a,4,c,AIR)}
  for(let i=1;i<4;i++){const v=V[i],n=Math.hypot(v[0],v[2]);for(const o of[-1,1]){const a=[v[0]-v[0]/n*0,v[1]-8,v[2]],b=[v[0]*1.12-v[2]/n*o*7,0,v[2]*1.12+v[0]/n*o*7];rbnLn(p,a,b,SPWALL);rbnLn(p,[a[0]+1,a[1],a[2]],[b[0]+1,b[1],b[2]],SPWALL);p.disc(Math.round(b[0]),0,Math.round(b[2]),2,BXCO+1)}}
  p.box(0,102,0,0,103,0,IRONBLK);for(const[x,z]of[[8,0],[-8,0],[0,8],[0,-8]]){p(x,1,z,FPOT);p(x*1.2|0,3,z*1.2|0,SEALAN)}
  p.box(-5,92+1,-5,-5,94,5,AIR);p(5,93,0,DTAB);p(5,93,2,DTAB);p.chest(-6,93,0,1,2);p.chest(5,51,0,0,1);const v=V[1];p.chest(Math.round(v[0]),Math.round(v[1]),Math.round(v[2])+4,4,1);for(const i of[1,2,3])for(const k of[[3,0],[-3,0]])p(Math.round(V[i][0])+k[0],Math.round(V[i][1]),Math.round(V[i][2]),RWOOL+i-1)};
/* ---------- 運河街屋 ---------- 三間連在一起：階梯、頸形、鐘形山牆；中間那間可以一路走到閣樓 */
RBN.gracht=p=>{const D=13;for(const[x0,W,K,g,T,ds]of[[-11,8,BRICK,0,17,1],[-3,7,BXCO+3,1,17,5],[4,8,TERRA+3,2,17,6]]){const c=(W-1)/2;for(let x=0;x<W;x++)for(let d=0;d<D;d++){const X=x0+x,e=Math.min(x,W-1-x),f=d===0,b=d===D-1,s=x===0||x===W-1,wi=W===8?(x===1||x===3||x===4||x===6):(x===1||x===3||x===5);p(X,0,d,f||b||s?K:(X+d)&1?BXCO:BXCO+2);
      for(let y=1;y<=T;y++){const q=(y-6)&3;let k=AIR;if(f||b){k=K;if(y<5){if(f&&x===ds)k=y<4?AIR:BXCO;else if(wi&&y>1)k=y<4?GLASS:BXCO}else if(y===5)k=BXCO;else if(wi&&q>0)k=q<3?GLASS:BXCO}else if(s)k=K;else if(y===5||y>5&&q===3)k=BXWD+9;p(X,y,d,k)}
      const H=f||b?rbnGab(g,Math.floor(e),c):1+Math.floor(e*1.6);for(let y=T+1;y<=T+H;y++)p(X,y,d,f||b?(y===T+H?(g?BXCO:SANDSTONE):Math.abs(x-c)<.6&&y<T+5&&y>T+1?(y===T+4?BXCO:AIR):K):y===T+H?(g===1?KWARA:TERRA+2):s?K:AIR);if(f&&g===1&&e>=c-2&&e<c-1)p(X,T+4,d,BXCO)}
    p(x0+Math.round(c),T+rbnGab(g,Math.floor(c),c)-1,-1,LOG);p(x0+Math.round(c),T+rbnGab(g,Math.floor(c),c)-2,-1,CHAIN);
    // 門前的石階
    p(x0+ds,1,-1,SLAB_S);p(x0+(ds?ds-1:1),1,-1,BXPN+1);
    // 每層樓梯：靠東牆往裡走，左右輪流
    const F=[0,5,9,13,17];for(let j=0;j<4;j++){const n=F[j+1]-F[j],xs=x0+W-2,z0=j&1?9:3;for(let i=0;i<n;i++){const z=j&1?z0-i:z0+i;p(xs,F[j]+1+i,z,BXWD+10,j&1?3:2);for(let y=1;y<=3;y++)if(F[j]+1+i+y<=F[j+1]+3)p(xs,F[j]+1+i+y,z,AIR)}}
    for(let j=0;j<4;j++){p(x0+3,F[j]+(j?3:4),6,LANTERN);p(x0+1,F[j]+1,D-2,BOOKSH);p(x0+1,F[j]+2,D-2,BOOKSH);p(x0+2,F[j]+1,D-2,j&1?BARREL:FIREPL);p(x0+2,F[j]+1,4,j===2?BED:DTAB);if(j!==2)p(x0+1,F[j]+1,4,BXWD+10,1)}p(x0+2,19,6,LANTERN)}
  p.chest(-1,18,6,1,2);p.chest(-9,1,9,5,1);p.chest(6,14,10,4,1);// 門前的腳踏車架、花盆
  for(let x=-9;x<=9;x+=6){p(x,1,-3,BXPN+1);p(x,1,-2,FPOT)}p.box(-11,0,13,11,0,24,GRASS);for(const x of[-8,0,8]){p.box(x,1,20,x,3,20,LOG);p.disc(x,4,20,2,LEAVES);p.disc(x,5,20,1,LEAVES)}for(let x=-11;x<=11;x++)if(x&1)p(x,1,16,x%3?WFL+1:FLOWER_R)};
/* ---------- 荷蘭國家博物館 ---------- 135×84，兩座塔 53；一樓中間是可以穿過去的拱廊，二樓是榮譽畫廊 */
RBN.rijks=p=>{const K=BRICK,D=SANDSTONE,L=KWARA,X=67,Z=42,atr=(x,z)=>Math.abs(x)>=23&&Math.abs(x)<=51&&Math.abs(z)<=24;
  const bay=t=>rbnM(t,5);
  for(let x=-X;x<=X;x++)for(let z=-Z;z<=Z;z++){const ax=Math.abs(x),az=Math.abs(z),dO=Math.min(X-ax,Z-az),pav=ax>=50&&az>=27,ctr=ax<=20,H=pav?25:20;
    if(atr(x,z)){// 玻璃屋頂的中庭
      p(x,0,z,rbnM(x,6)===0||rbnM(z,6)===0?BXCO+1:BXCO);const r=22+Math.min(5,Math.floor((25-az)/4));p(x,r,z,ax%4===3||az%6===0?BXCO+1:GLASS);if(az===24||ax===23||ax===51)for(let y=20;y<r;y++)p(x,y,z,GLASS);continue}
    const dA=ax>20?Math.max(Math.max(23-ax,ax-51),az-24):Math.max(0,21-ax)+0,e=dO===0,ia=!ctr&&dA===1,cw=ax===20;
    p(x,0,z,ax<=8?BRICK:(x+z)&1?BXCO:BXCO+2);
    const hz=az===Z,t=hz?x:z;
    if(e||ia||cw&&!e){for(let y=1;y<=H;y++){let k=K,b=bay(t),w=b===1||b===2||b===3;
        if(e){if(y===6||y===11||y===17||y===H)k=D;else if(ctr&&hz){// 中央立面：下面三個大拱是通道，上面是高窗
              k=y<10&&(rbnAr(ax,y,3,5)||rbnAr(ax-7.5,y,2,4))?AIR:y>=12&&y<=18&&(rbnAr(ax,y,2,15)||rbnAr(ax-5,y,1.2,15)||rbnAr(ax-9,y,1.2,15))?rbnGl(x,y>>1,z):K}
            else if(w){if(y>=2&&y<=5)k=b===2?D:GLASS;else if(y>=8&&y<=10)k=b===2?D:GLASS;else if(y>=13&&y<=16)k=b===2?(y===16?rbnGl(x,1,z):D):y===16?D:GLASS;else if(y===18||y===19)k=y===18?BXCO+9:GOLDL}else if(b===0)k=y%6===3?D:K}
        else if(ia)k=y===10||y===19?D:w&&(y<9&&y>0&&y<7||y>11&&y<17)?(y<7?(y===6&&b!==2?D:AIR):y===16?D:GLASS):K;
        else k=az<=24&&w&&y<8?(y===7?D:AIR):az>24&&az<41&&w&&y>10&&y<15?AIR:az>28&&az<38&&w&&y<5?AIR:K;
        p(x,y,z,k)}}
    else{for(let y=1;y<=H;y++)p(x,y,z,y===10?BXWD+1:AIR);
      if(ax===9&&az<42){for(let y=1;y<=9;y++)p(x,y,z,rbnM(z,5)<=1?D:y<7&&y>0?(az<=24||rbnM(z,5)===3?(y<4&&rbnM(z,5)===3?AIR:GLASS):K):K)}
      if(ax===9)p(x,9,z,D);if(ax<9)p(x,9,z,Math.abs(rbnM(z,7))<1?D:K)}
    // 屋頂
    if(ctr){const r=Math.min(20-ax,Math.min(9,Z-az+2)),h=21+Math.min(11,Math.floor(r*1.2));p(x,h,z,az<30&&ax<4?GLASS:L);p(x,h-1,z,L);if(az===Z||ax===20)for(let y=20;y<h;y++)p(x,y,z,az===Z?(rbnM(x,4)===2&&y>23?GLASS:K):K)}
    else{const q=pav?Math.min(X-ax,ax-50,Z-az,az-27):Math.min(dO,Math.max(0,dA-1)),h=H+1+(pav?Math.floor(q*1.9):Math.min(8,Math.floor(q*1.35)));p(x,h,z,L);p(x,h-1,z,L);if(pav&&q===0)for(let y=1;y<=H;y++)if(!e&&y>19)p(x,y,z,y===H?D:K);if(pav&&q>=8)p(x,h+1,z,BXPN+1);if(!pav&&q===2&&rbnM(t,10)===2&&dO===2){p(x,h+1,z,D);p(x,h+2,z,GLASS);p(x,h+3,z,L)}}}
  // 南北兩面的雙塔
  for(const[s,c]of[[-1,-38],[1,-38],[-1,38],[1,38]]){const T=c<0?40:34;for(let y=1;y<=T;y++)for(let a=-5;a<=5;a++)for(let b=-5;b<=5;b++){const A=Math.abs(a),B=Math.abs(b),m=Math.max(A,B),n=Math.min(A,B);if(m<5&&y<21)continue;const u=s*15+a;if(m===5&&y<21&&(Math.abs(c+b)<Z-1&&A!==5))continue;p(u,y,c+b*1,m===5?(n===5?D:y%6===5?D:y>22&&y<T-3&&(n===1||n===2)&&rbnM(y,6)<4?GLASS:K):y===21||y===T?BXWD+9:AIR)}
    for(let i=0;i<=(c<0?12:9);i++){const r=5.4*(1-i/13)+.3;for(let a=-6;a<=6;a++)for(let b=-6;b<=6;b++){const m=Math.max(Math.abs(a),Math.abs(b));if(m<=r+.5&&m>r-1.2)p(s*15+a,T+1+i,c+b,i===0?D:i%5===4?D:L)}}p(s*15,T+(c<0?13:10),c,GOLDL);for(const a of[-5,5])for(const b of[-5,5])p.cone(s*15+a,T+1,c+b,1,4,D)}
  // 正面的山牆和雕像
  for(let i=0;i<=8;i++)for(let a=-(9-i);a<=9-i;a++)p(a,21+i,-Z,Math.abs(a)===9-i?D:i<4&&Math.abs(a)<3?BXCO+9:K);p.box(0,30,-Z,0,32,-Z,D);for(const x of[-11,11]){p.box(x,1,-Z-1,x,17,-Z-1,D);p.box(x,18,-Z-1,x,20,-Z-1,PALE)}
  // 通道兩側的樓梯：上到二樓的榮譽畫廊
  for(const s of[-1,1]){for(let i=0;i<10;i++)for(let a=13;a<=16;a++){p(s*a,1+i,-18+i,BXST,2);for(let y=2+i;y<=Math.min(9,4+i)||y<=10&&i>=5;y++)p(s*a,y,-18+i,AIR);if(i>5)for(let y=11;y<=13;y++)p(s*a,y,-18+i,AIR)}for(let z=-13;z<=-9;z++)p(s*12,11,z,BXPN+1),p(s*17,11,z,BXPN+1);for(let a=12;a<=17;a++)p(s*a,11,-14,BXPN+1)}
  // 榮譽畫廊：兩側的小展間和柱子，盡頭是「夜巡」（4.5×3.8 公尺）
  for(let z=-30;z<=30;z+=10)for(const s of[-1,1]){p.box(s*7,11,z-1,s*7,18,z+1,D);if(z>-10)for(let a=8;a<20;a++)for(let y=11;y<=18;y++)p(s*a,y,z,y<14&&a>11&&a<15?AIR:BXCO+9);p(s*6,16,z,LANTERN)}
  for(let z=-36;z<=36;z++)for(let x=-19;x<=19;x++){if(Math.abs(x)<=6&&rbnM(z,10)===0)p(x,19,z,D);if(x===0&&rbnM(z,8)===0)p(x,20,z,SEALAN);if(Math.abs(x)===13&&rbnM(z,8)===0){p(x,19,z,SEALAN)}}
  p.box(-9,11,38,9,18,38,BXCO+2);ncPic(p,-3,12,37,['ddddddd','dkkkkkd','dkykrkd','dkkykkd','dkwkykd','ddddddd'],{d:GOLDL,k:BXCO+3,y:BXCO+6,r:BXCO+4,w:BXCO});p(-5,11,36,BXPN+1);p(5,11,36,BXPN+1);p.box(-2,11,30,2,11,30,BXWD+10);
  const F=[[BXCO+9,BXCO+6],[BXCO+12,BXCO],[BXCO+7,BXCO+8],[BXCO+4,BXCO+3]];let n=0;for(let z=-5;z<=35;z+=10)for(const s of[-1,1]){const f=F[n++%4];for(let y=12;y<=14;y++)for(let b=-1;b<=1;b++)p(s*19,y,z+b,Math.abs(b)===1||y!==13?GOLDL:f[0]);p(s*19,13,z,f[1])}
  // 中庭裡的白色吊架、長椅；四周展廳的展品
  for(const s of[-1,1]){for(let x=30;x<=44;x++)for(let z=-14;z<=14;z++)if((x===30||x===44||Math.abs(z)===14)||rbnM(z,7)===0&&x%2){p(s*x,17,z,BXCO);if(rbnM(z,7)===0&&(x===30||x===44)){p(s*x,16,z,SEALAN);p.box(s*x,18,z,s*x,21,z,CHAIN)}}for(const z of[-16,-8,8,16])p.box(Math.min(s*32,s*36),1,z,Math.max(s*32,s*36),1,z,BXWD+9);p.box(s*42-2,1,-2,s*42+2,1,2,BXWD+9);
    for(let x=26;x<=64;x+=6)for(const z of[-34,34]){p(s*x,1,z,BXCO);p(s*x,2,z,[VASE,GOLDL,IRONBLK,BONEB,FPOT][x%5]);p(s*x,9,z,LANTERN);p(s*x,18,z,LANTERN);p(s*x,8,z,LANTERN)}for(let z=-20;z<=20;z+=8){p(s*59,9,z,LANTERN);p(s*59,18,z,LANTERN);p(s*59,1,z,BXCO);p(s*59,2,z,VASE)}}
  for(let z=-36;z<=36;z+=9)p(0,8,z,LANTERN);p.chest(-16,11,34,4,2);p.chest(58,1,0,0,1);p.chest(-36,1,0,1,1);
  // 前庭的噴水池和鑄鐵燈
  for(const s of[-1,1]){p.disc(s*40,0,-53,5,(a,c)=>Math.hypot(a,c)>4?BXCO+1:WATER)}for(const x of[-14,14]){for(let y=1;y<4;y++)p(x,y,-46,LPOST);p(x,4,-46,LHEAD)}};
/* ---------- 鬱金香花田 ---------- 農舍、木造觀景台、花箱 */
RBN.tulip=p=>{p.disc(0,0,0,17,(a,c)=>Math.hypot(a,c)>16?GRASS:rbnM(a*3+c,5)?TERRA+2:BRICK);for(let x=-11;x<=11;x++)for(let z=-9;z<=1;z++){const e=Math.min(z+9,1-z),s=Math.abs(x)===11,f=z===-9||z===1;for(let y=1;y<=4;y++)p(x,y,z,s||f?(f&&x===0&&y<3?AIR:f&&rbnM(x,4)===2&&(y===2||y===3)?GLASS:y===1?BXCO+3:f&&rbnM(x,4)===2&&y===4?BXCO:BRICK):AIR);p(x,0,z,BXWD+9);const h=5+Math.floor(e*1.5);for(let y=5;y<=h;y++)p(x,y,z,y>=h-1?HAYR:s?(y<8&&e>1&&z%2?GLASS:BXCO+7):AIR)}
  p(-9,1,-8,BED,0);p(-6,1,-4,DTAB);p(-7,1,-4,BXWD+10,1);p(8,1,-8,FIREPL);p.box(3,1,-8,5,2,-8,BOOKSH);p(0,4,-4,LANTERN);p(-7,4,-4,LANTERN);p(7,4,-4,LANTERN);p.chest(9,1,-1,0,1);for(let x=4;x<=8;x++)p(x,1,-1,CHEESEB);
  for(let i=0;i<14;i++){const x=-13+i*2,F=[FLOWER_R,FLOWER_Y,WFL+1,WFL+2,WFL+3];if(Math.abs(x)>2){p(x,1,3,BARREL);p(x,2,3,F[i%5])}}
  // 觀景台
  for(const x of[9,14])for(const z of[7,12])p.box(x,1,z,x,8,z,LOG);p.box(8,6,6,15,6,13,BXWD+1);for(let x=8;x<=15;x++)for(const z of[6,13]){p(x,7,z,FENCE);p(z+2-(z===6?0:0),7,x-2,FENCE)}for(let i=0;i<6;i++){p.box(7-5+i,1+i,9,7-5+i,1+i,10,BXWD+2+0);for(const z of[9,10])for(let y=2+i;y<5+i;y++)p(2+i,y,z,AIR)}p.box(8,7,9,8,8,10,AIR);p.chest(13,7,11,0,1);
  // 鬱金香市集推車
  p.box(-12,1,8,-6,1,9,BXWD+1);for(let x=-12;x<=-6;x++)for(const z of[8,9])p(x,2,z,[FLOWER_R,WFL+1,FLOWER_Y,WFL+2,WFL+3,WFL][rbnM(x+z,6)]);for(const x of[-12,-6]){p.box(x,1,7,x,3,7,FENCE)}for(let x=-13;x<=-5;x++)for(let z=7;z<=9;z++)p(x,4,z,rbnM(x,2)?BXCO+4:BXCO)};
/* ---------- 布魯塞爾大廣場 ---------- 110×68；南邊市政廳（塔 96）、北邊國王之家、四周行會館 */
/* 一間行會館：f 0 在南側朝北、1 在北側朝南、2 在東側朝西、3 在西側朝東 */
function rbnGuild(p,f,x0,z0,W,D,o){const{K=PALE,G=GOLDL,H=17,g=0,B=null,P=3}=o,q=(a,y,d,k,m)=>f===0?p(x0+a,y,z0+d,k,m):f===1?p(x0+a,y,z0-d,k,m):f===2?p(x0+d,y,z0+a,k,m):p(x0-d,y,z0+a,k,m),c=(W-1)/2,mid=Math.floor(c);
  for(let a=0;a<W;a++)for(let d=0;d<D;d++){const e=Math.min(a,W-1-a),fr=d===0,bk=d===D-1,s=a===0||a===W-1,pil=s||rbnM(a,P)===0||W%P!==1&&e%P===0;q(a,0,d,fr||bk||s?K:(a+d)&1?BXCO+3:BXCO);
    for(let y=1;y<=H;y++){const r=(y-1)%5;let k=AIR;if(fr){k=y<=5?(r===4?G:pil?K:Math.abs(a-c)<1&&y<4?AIR:GLASS):r===4?(pil?G:SANDSTONE):pil?K:r===0?(y===6?G:SANDSTONE):GLASS}else if(bk||s)k=bk&&!pil&&r>0&&r<4?GLASS:BRICK;else if(y===5)k=BXWD+9;else if(y>5)k=d===1?(hash(a,y>>2,x0+z0)<.3?LITW:BXCO+3):STONE;q(a,y,d,k)}
    // 屋頂和巴洛克山牆
    const R=Math.floor(e*1.2);for(let y=H+1;y<=H+1+R;y++)if(!fr)q(a,y,d,y>=H+R?KWARA:s||bk?BRICK:STONE);
    if(fr){const t=e/Math.max(1,c),h=g===0?Math.round(2+8*Math.pow(t,.7)):g===1?(t>.75?9:t>.35?5:2):g===2?(t>.5?8:3):3;for(let y=H+1;y<=H+h;y++)q(a,y,0,y===H+h?G:Math.abs(a-c)<1&&y>H+1&&y<H+h-2?GLASS:y===H+1?SANDSTONE:K)}}
  const top=H+(g===3?3:g===1?9:g===2?8:10);q(mid,top+1,0,G);q(mid,top+2,0,G);q(0,H+3,0,G);q(W-1,H+3,0,G);if(B!=null)for(let a=mid-1;a<=mid+1;a++){q(a,6,-1,B);q(a,5,-1,G)}
  q(mid,4,Math.floor(D/2),LANTERN);if(D>6){q(1,1,D-3,BARREL);q(1,1,D-2,BOOKSH);q(1,2,D-2,BOOKSH);q(W-2,1,D-2,FIREPL);q(W-2,1,3,DTAB);q(W-3,1,3,BXWD+10,1)}}
RBN.gplace=p=>{const K=PALE,D=SANDSTONE,L=BXCO+2;
  // 花毯：77×24，每兩年的八月用五十萬朵秋海棠鋪成
  for(let x=-38;x<=38;x++)for(let z=-12;z<=12;z++){const a=Math.abs(x),b=Math.abs(z),r=[0,-26,26].map(c=>Math.hypot(x-c,z)),m=Math.min(...r),i=r.indexOf(m),t=Math.atan2(z,x-[0,-26,26][i]);let k=RWOOL+3;if(a===38||b===12)k=WOOL;else if(a>=36||b>=10)k=(a+b)%4<2?BXCO+4:BXCO+6;else if(m<9.5){const s=Math.cos(t*8)*2;k=m<2?BXCO+6:m<4.5+s?BXCO+4:m<7+s*.6?BXCO+11:m<8.6?WOOL:BXCO+5}else k=(a%6===0||b%5===0)?BXCO+5:((a>>1)+(b>>1))%3===0?BXCO+10:RWOOL+3;p(x,0,z,k)}
  // 市政廳
  const X0=-32,X1=28,TX=5,Z0=35;for(let x=X0;x<=X1;x++)for(let z=Z0;z<=94;z++){const fz=z<=52,wx=x<=X0+10||x>=X1-10,bz=z>=84;if(!fz&&!wx&&!bz){p(x,0,z,Math.hypot(x+2,z-68)<4?((Math.atan2(z-68,x+2)*5/Math.PI+10)%2<1?PALE:BXCO+2):COBBLE);continue}
    const e=x===X0||x===X1||z===Z0||z===94||(fz&&z===52&&!wx)||(bz&&z===84&&!wx)||(!fz&&!bz&&(x===X0+10||x===X1-10)),front=z===Z0,t=(z===Z0||z===52||z===84||z===94)?x:z,b=rbnM(t-X0,5);p(x,0,z,(x+z)&1?BXCO+1:BXCO+2);
    for(let y=1;y<=22;y++){let k=AIR;if(e){k=K;if(front){if(y<=7)k=Math.abs(b-2.5)<=2.5&&rbnAr(b-2.5,y,2,4,1)?AIR:y===7?D:K;else if(y===8||y===15||y===22)k=D;else if((b===2||b===3)&&(y<14&&y>9||y>16&&y<21))k=y===13||y===20?rbnGl(x,y,1):GLASS;else if(b===0)k=y%7===4?AIR:y%7===3||y%7===5?PALE:D}else if((b===2||b===3)&&(y>2&&y<6||y>9&&y<14||y>16&&y<21))k=GLASS;else if(y===8||y===15||y===22)k=D;if(!front&&(z===52||z===84||x===X0+10||x===X1-10)&&(b===2||b===3)&&y<4)k=AIR;if(z===94&&Math.abs(x+2)<3&&y<6)k=AIR}else if(y===8||y===15)k=BXWD+1;else if(front===false&&z===39&&fz&&y<8)k=b===2||b===3?(y<4?AIR:K):K;p(x,y,z,k)}
    // 陡屋頂，前面有四排老虎窗
    const q=fz?Math.min(z-Z0,52-z,x-X0,X1-x):bz?Math.min(94-z,z-84,x-X0,X1-x):Math.min(x<0?x-X0:X1-x,x<0?X0+10-x:x-X1+10),h=23+Math.floor(q*(fz?1.75:1.4));for(let y=23;y<=h;y++)if(y>=h-2||e)p(x,y,z,L);if(fz&&z<Z0+8&&q===z-Z0&&q>0&&q%2===1&&rbnM(x-X0+q,5)===2){p(x,h+1,z,K);p(x,h+2,z,GOLDL)}if(front){p(x,23,z,b===0?K:BXWA+3);if(b===0){p(x,24,z,K);p(x,25,z,D)}}}
  for(const[x,z]of[[X0,Z0],[X1,Z0],[X0,52],[X1,52]]){for(let y=1;y<=30;y++)p.disc(x,y,z,2,y%8===7?D:K);p.disc(x,31,z,3,D);p.cone(x,32,z,2.6,10,L);p(x,43,z,GOLDL)}
  // 塔：方塔到 45，八角鏤空塔身到 72，尖頂 91，聖米迦勒像到 96
  for(let y=1;y<=45;y++)for(let a=-6;a<=6;a++)for(let c=-6;c<=6;c++){const A=Math.abs(a),B=Math.abs(c),m=Math.max(A,B),n=Math.min(A,B),z=Z0+5+c;let k=AIR;if(m===6){k=n>=5?K:y%9===8?D:n===5||n===0&&y>9?D:K;const g=(y-1)%9;if(y>9&&(n>=1&&n<=3)&&g>1&&g<7)k=y>36?AIR:GLASS;if(y<9){k=(c===-6||c===6)&&rbnAr(a,y,3,4,1)?AIR:K}}else if(y===9||y===18||y===27||y===36||y===45)k=y===45?D:BXWD+1;p(TX+a,y,z,k);if(m===6&&n===6&&y>22)p(TX+a+Math.sign(a),y,z+Math.sign(c),D)}
  for(const s of[-1,1])for(const c of[-1,1]){p.cone(TX+s*6,46,Z0+5+c*6,2,15,K);p(TX+s*6,62,Z0+5+c*6,GOLDL)}for(let a=-6;a<=6;a++)for(const c of[-6,6]){p(TX+a,46,Z0+5+c,BXWA+3);p(TX+c,46,Z0+5+a,BXWA+3)}
  for(let y=46;y<=72;y++){const r=y<60?4.4:3.6;p.disc(TX,y,Z0+5,r+.3,(a,c)=>{const d=Math.hypot(a,c),t=Math.atan2(c,a)/Math.PI*4,o=Math.abs(t-Math.round(t))<.24;return d>r-.8?(y===59||y===60||y===72||y===46?D:o?K:y%13>9?K:AIR):y===59?BXWD+1:AIR})}
  for(let y=73;y<=91;y++){const r=3.6*(1-(y-73)/20)+.2;p.disc(TX,y,Z0+5,r,(a,c)=>Math.hypot(a,c)>r-1&&!((a===0||c===0)&&y%3===1&&r>1.6)?K:r<1.4?K:AIR)}p.box(TX,92,Z0+5,TX,95,Z0+5,GOLDL);p(TX-1,94,Z0+5,GOLDL);p(TX+1,94,Z0+5,GOLDL);p(TX+1,95,Z0+5,GOLDL);p(TX,96,Z0+5,GOLDL);
  p.box(TX,1,Z0+8,TX,60,Z0+8,GLIFT);for(const y of[59,60])p(TX,y,Z0+8,GLIFT);for(const x of[TX-1,TX+1])p.box(x,46,Z0+8,x,47,Z0+8,AIR);p.box(TX-1,46,Z0+9,TX+1,48,Z0+10,AIR);p.box(TX-5,19,Z0+10,TX-5,19,Z0+10,AIR);
  for(const y of[9,16])p.box(TX-1,y,Z0+11,TX+1,y+2,Z0+11,AIR);p.box(TX-1,8,Z0+11,TX+1,8,Z0+11,D);p.box(TX-1,15,Z0+11,TX+1,15,Z0+11,D);
  for(let x=X0+4;x<X1-3;x+=5){p(x,7,Z0+12,LANTERN);p(x,14,Z0+12,LANTERN);p(x,21,Z0+12,SEALAN)}p.box(X0+3,9,Z0+15,X0+8,9,Z0+15,BXWD+9);p.chest(TX-3,46,Z0+5,1,2);p.chest(X0+4,9,Z0+4,1,1);p.box(-10,8,Z0+6,-2,8,Z0+14,RWOOL);
  // 國王之家（布魯塞爾市立博物館）：三層鏤空迴廊、中央塔 50
  const q=-35;for(let x=-20;x<=20;x++)for(let z=q-17;z<=q;z++){const e=Math.abs(x)===20||z===q||z===q-17,b=rbnM(x+20,4),f=z===q;p(x,0,z,(x+z)&1?BXCO:BXCO+2);for(let y=1;y<=16;y++){let k=AIR;if(e)k=y===6||y===11||y===16?D:b===0?K:f?(rbnAr(b-2,(y-1)%5+1,1,3,1)?(y<6||y<11?AIR:GLASS):K):(b===2&&y%5>1&&y%5<4?GLASS:BRICK);else if(f===false&&z===q-3&&y<16)k=b===0?K:y%5===1&&y>1?D:y<4&&b===2?AIR:y%5===0?K:GLASS;else if(y===6||y===11)k=BXWD+1;p(x,y,z,k)}const m=Math.min(q-z,z-q+17,20-Math.abs(x)),h=17+Math.floor(m*1.6);p(x,h,z,KWARA);p(x,h-1,z,KWARA);if(f){p(x,17,z,BXWA+3);if(b===0)p(x,18,z,D);if(b===2){p(x,18,z-1,D);p(x,19,z-1,GLASS);p(x,20,z-1,GOLDL)}}}
  for(let y=17;y<=36;y++)p.box(-3,y,q-5,3,y,q+1-0,K);for(let y=17;y<=36;y++)for(let x=-2;x<=2;x++)for(let z=q-4;z<=q;z++)p(x,y,z,STONE);for(let y=20;y<=34;y++)for(const x of[-1,1])if(y%6>1)p(x,y,q+1,GLASS);p.cone(0,37,q-2,4,11,KWARA);p(0,49,q-2,GOLDL);p(0,50,q-2,GOLDL);p.disc(0,32,q+1,0,GOLDL);for(let x=-16;x<=16;x+=8){p(x,5,q-9,LANTERN);p(x,1,q-13,BXCO);p(x,2,q-13,VASE)}p.chest(12,1,q-14,5,1);
  // 行會館
  const C=[BXCO,PALE,SANDSTONE,BXWD+1,BRICK,BXCO+1,BXCO+7,BXCO+9];let n=0;const row=(f,z0,a,D,L)=>{for(const[W,g,H,k,b]of L){f<2?rbnGuild(p,f,a,z0,W,D,{K:C[k],g,H,B:b}):rbnGuild(p,f,z0,a,W,D,{K:C[k],g,H,B:b});a+=W}};
  row(3,-56,-34,13,[[9,3,22,1,GOLDL],[7,0,20,2,BXCO+4],[7,1,20,3,BXCO+6],[7,0,20,5,BXCO+9],[8,2,19,1,BXCO+7],[7,0,20,0,BXCO+4],[7,1,18,2,null],[8,0,19,1,BXCO+6],[8,2,20,5,null]]);
  row(0,35,-55,13,[[7,1,18,2,null],[7,0,18,1,BXCO+4],[8,2,17,5,null]]);row(0,35,31,13,[[8,0,20,2,BXCO+6],[8,1,20,1,BXCO+4],[8,0,19,3,GOLDL]]);
  row(1,-35,-55,13,[[8,0,18,1,null],[7,1,17,4,BXCO+7],[8,0,19,5,null],[8,2,18,2,BXCO+9]]);row(1,-35,24,13,[[8,1,18,3,null],[8,0,19,1,BXCO+4],[8,2,18,2,null],[7,0,17,5,BXCO+6]]);
  // 東側：布拉班特公爵館，七間共用一個大立面
  rbnGuild(p,2,56,-25,50,13,{K:PALE,g:3,H:20,P:4});for(let i=0;i<=5;i++)for(let a=-(12-i*2);a<=12-i*2;a++)p(56,24+i,a,Math.abs(a)>=11-i*2?GOLDL:PALE);for(let a=-22;a<=22;a+=8){p(56,24,a,D);p(56,25,a,D)}row(2,56,-34,13,[[9,1,17,2,null]]);row(2,56,25,13,[[9,0,18,1,null]])};
/* ---------- 布魯日鐘樓 ---------- 高 83，市場大廳寬 44、深 84，裡面有中庭；366 級樓梯改成繞著內牆上去 */
RBN.belfry=p=>{const K=BRICK,D=SANDSTONE,X=22;
  for(let x=-X;x<=X;x++)for(let z=0;z<=83;z++){const ax=Math.abs(x),dO=Math.min(X-ax,z,83-z),yd=ax<=10&&z>=17&&z<=69,dI=Math.max(ax-10,17-z,z-69);if(yd){p(x,0,z,hash(x,3,z)<.3?PALE:COBBLE);continue}const e=dO===0,i=dI===1,t=z===0||z===83||i&&ax<=10?x:z,b=rbnM(t,6);p(x,0,z,(x+z)&1?BXCO+2:BXCO+1);
    for(let y=1;y<=14;y++){let k=AIR;if(e||i){k=y===7||y===14?D:Math.abs(b-3)<=1&&(y>2&&y<6&&!i||y>8&&y<13)?(y===12&&b!==3?K:GLASS):i&&Math.abs(b-3)<=1&&y<5?AIR:b===0&&y%4===1?D:K}else if(y===7)k=BXWD+9;p(x,y,z,k)}
    const h=15+Math.floor(Math.min(dO,Math.max(0,dI-1))*1.5);p(x,h,z,TERRA+2);p(x,h-1,z,TERRA+2);if(e){p(x,15,z,D);if(b%2===0)p(x,16,z,K)}}
  for(const x of[-X,X])for(let y=1;y<=20;y++)p.disc(x,y,0,1.4,y%5?K:D);for(const x of[-X,X])p.cone(x,21,0,1.8,6,KWARA);
  // 通道：從廣場穿過塔底進到中庭
  const CZ=7,T=(y0,y1,h,k,win)=>{for(let y=y0;y<=y1;y++)for(let a=-h;a<=h;a++)for(let c=-h;c<=h;c++){const A=Math.abs(a),B=Math.abs(c),m=Math.max(A,B),n=Math.min(A,B);let q=AIR;if(m>=h-1){q=y===y1||y===y0?D:n>=h-1&&y%3===0?D:k;const w=win&&(n>=1&&n<=3);if(w&&y>y0+3&&y<y1-3&&!(n===3&&y>y1-5))q=n===2&&y%7!==0?(m===h?GLASS:AIR):m===h?(n===2?D:GLASS):AIR}p(a,y,CZ+c,q)}};
  T(1,34,7,K,0);for(let y=12;y<=30;y++)for(const s of[-1,1])for(const n of[-3,-2,2,3]){const w=y>28&&Math.abs(n)===3;if(!w&&y>14){for(const m of[7,6]){p(n,y,CZ+s*m,m===7?(y===21||y===22?D:GLASS):AIR);p(s*m,y,CZ+n,m===7?(y===21||y===22?D:GLASS):AIR)}}}
  T(35,56,6,K,1);for(const s of[-1,1])for(const c of[-1,1]){for(const[y0,h,r,q]of[[35,10,1.6,6.5],[57,7,1.3,5.5]]){for(let i=0;i<h;i++)p.disc(Math.round(s*q),y0+i,CZ+Math.round(c*q),r,i%4===3?D:PALE);p.cone(Math.round(s*q),y0+h,CZ+Math.round(c*q),r+.3,5,PALE)}for(let i=0;i<5;i++){const y=57+i*2,o=5-i*.5;p.box(Math.round(s*o),y,CZ+Math.round(c*o),Math.round(s*o),y+1,CZ+Math.round(c*o),PALE)}}
  for(let a=-7;a<=7;a++)for(const s of[-7,7]){p(a,35,CZ+s,BXWA+3);p(s,35,CZ+a,BXWA+3)}for(let a=-6;a<=6;a++)for(const s of[-6,6]){p(a,57,CZ+s,BXWA+3);p(s,57,CZ+a,BXWA+3)}
  // 大鐘面
  for(let k=0;k<4;k++)for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){const d=Math.hypot(a,b);if(d>3.3)continue;const q=d>2.6?GOLDL:a===0&&b>=0||b===0&&a>0?GOLDL:BXCO+3,m=6.02;p(k<2?a:(k===2?-7:7),46+b,CZ+(k===0?-7:k===1?7:a),q)}
  // 八角鐘室
  for(let y=57;y<=80;y++)for(let a=-5;a<=5;a++)for(let c=-5;c<=5;c++){const A=Math.abs(a),B=Math.abs(c),d=Math.max(A,B,(A+B)*.72);if(d>5.1)continue;const e=d>4.1,cor=A===2&&B===5||A===5&&B===2||A===3&&B===4||A===4&&B===3;p(a,y,CZ+c,e?(y===57||y===68||y===80?D:cor?PALE:y>58&&y<66||y>69&&y<78?(A===0||B===0?PALE:AIR):PALE):y===57||y===80?SBRICK:AIR)}
  for(let a=-5;a<=5;a++)for(let c=-5;c<=5;c++){const A=Math.abs(a),B=Math.abs(c),d=Math.max(A,B,(A+B)*.72);if(d<=5.1&&d>4.1){p(a,81,CZ+c,PALE);p(a,82,CZ+c,(a+c)&1?PALE:BXWA+3);if(A===3||B===3)p(a,83,CZ+c,D)}else if(d<=4.1){p(a,81,CZ+c,AIR);p(a,82,CZ+c,AIR)}}
  // 編鐘
  for(const y of[64,75]){p.box(-3,y+1,CZ,3,y+1,CZ,LOG);p.box(0,y+1,CZ-3,0,y+1,CZ+3,LOG);for(const[a,c]of[[-3,0],[-2,0],[2,0],[3,0],[0,-3],[0,-2],[0,2],[0,3]])p(a,y,CZ+c,BELL)}
  // 繞著內牆的石階，每圈 32 級
  const ring=(h,y0,y1)=>{const P=[];for(let i=-h;i<h;i++)P.push([i,-h,0]);for(let i=-h;i<h;i++)P.push([h,i,2]);for(let i=h;i>-h;i--)P.push([i,h,1]);for(let i=h;i>-h;i--)P.push([-h,i,3]);const n=P.length;for(let y=y0;y<=y1;y++){const[a,c,m]=P[(y-y0)%n],[,,m2]=P[(y-y0+n-1)%n];p(a,y,CZ+c,m!==m2?SBRICK:BXST+1,m!==m2?0:m);for(let k=1;k<=3;k++)if(y+k<=y1+3)p(a,y+k,CZ+c,AIR)}return P[(y1-y0)%n]};
  p.box(-4,34,CZ-4,4,34,CZ+4,BXWD+9);p.box(-4,20,CZ-3,4,20,CZ+3,AIR);p.box(-4,56,CZ-4,4,56,CZ+4,BXWD+9);
  for(let a=-5;a<=5;a++)for(let c=-5;c<=5;c++)p(a,34,CZ+c,BXWD+9);ring(5,1,34);for(let a=-4;a<=4;a++)for(let c=-4;c<=4;c++)p(a,56,CZ+c,BXWD+9);ring(4,35,56);
  // 中央升降光柱，一路到塔頂
  for(let y=1;y<=81;y++)p(0,y,CZ,GLIFT);for(const y of[34,56,57,80])for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])p(a,y,CZ+c,y===80||y===57?SBRICK:BXWD+9);for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])for(const y of[58,59])p(a,y,CZ+c,AIR);
  for(let z=-1;z<=17;z++)for(let x=-2;x<=2;x++)for(let y=1;y<=6;y++)if((z<2||z>12)&&rbnAr(x,y,2,4,1))p(x,y,z,AIR);p(0,8,0,D);p.box(-1,9,-1,1,11,-1,PALE);p.box(0,9,-1,0,10,-1,BXCO+9);
  for(const y of[6,16,26,44,52])for(const s of[-1,1])p(s*3,y,CZ+3,CHAIN),p(s*(y<34?4:3),y,CZ,LANTERN);for(let z=6;z<80;z+=9)for(const s of[-1,1]){p(s*16,6,z,LANTERN);p(s*16,13,z,LANTERN)}
  for(let x=-18;x<=18;x+=4)if(Math.abs(x)>9)for(const z of[24,40,56]){p(x,1,z,BXWD+9);p(x,2,z,[CHEESEB,BARREL,FPOT,VASE][rbnM(x+z,4)])}p.chest(3,81,CZ+2,4,2);p.chest(-4,35,CZ-1,1,1);p.chest(-19,1,30,1,1);
  // 廣場中央的銅像
  p.box(-3,1,-72,3,3,-66,D);p.box(-2,4,-71,2,6,-67,PALE);p.box(-1,7,-69,-1,10,-69,COPG);p.box(1,7,-69,1,10,-69,COPG);p(0,9,-69,COPG);p.disc(0,0,-69,8,BXCO+1,5)};
/* ---------- 伯恩山犬 ---------- 兩個世界都有；圩田和高山牧場上還有牛羊 */
Object.assign(MOBDEF,{rbndog:{name:'伯恩山犬',hp:24,w:.7,h:.9,speed:1.5,body:0x1c1a1c,drops:[],sound:[180,140],use:rbnPet,mk:({P2,m,mat,mats,pivot,legs,root})=>{const w=mat(0xf4f2ec),t=mat(0xa8602c);mats.push(w,t);boxM(.46,.44,.95,m,0,.6,0,root);boxM(.34,.34,.14,w,0,.58,.46,root);for(const z of[-.32,.32])for(const e of[-1,1]){const p=pivot(e*.15,.42,z);boxM(.15,.3,.16,m,0,-.12,0,p);boxM(.15,.14,.17,t,0,-.3,0,p);legs.push(p)}const h=pivot(0,.82,.48);P2.head=h;boxM(.38,.34,.32,m,0,.1,.06,h);boxM(.1,.34,.33,w,0,.11,.07,h);boxM(.18,.16,.2,w,0,.02,.28,h);boxM(.08,.06,.04,m,0,.08,.39,h);for(const e of[-1,1]){boxM(.1,.26,.16,m,e*.22,.06,.02,h);boxM(.08,.05,.03,t,e*.1,.22,.23,h)}const q=boxM(.12,.12,.44,m,0,.68,-.62,root);q.rotation.x=.4;boxM(.1,.1,.1,w,0,.77,-.82,root)}}});
Object.assign(BCW,{rbndog:'真實比例・荷蘭、比利時與瑞士'});TAPFRIEND.add('rbndog');
function rbnPet(mb){swing();mobSound(mb,1);glowBurst(mb.p.x,mb.p.y+1,mb.p.z,0xffb0c0,5,.7);toast(['大狗把頭靠在你的腿上，尾巴搖個不停','伯恩山犬以前幫農家拉牛奶車','牠翻過來要你摸肚子'][Math.random()*3|0]);return true}
function rbnSpw(T,G,F){const u=P.p.x-THX,w=P.p.z-T.Z,n={};for(const m of mobs)n[m.type]=(n[m.type]||0)+1;const A=Math.random()*6.283,r=16+Math.random()*28,U=Math.floor(u+Math.cos(A)*r),W=Math.floor(w+Math.sin(A)*r),x=THX+U,z=T.Z+W;if(!loadedAt(x,z))return;const y=chunks.get(K(x>>4,z>>4)).hmap[(x&15)+(z&15)*CS],b=getBlock(x,y-1,z);if(!SOLID[b]||getBlock(x,y,z)!==AIR||getBlock(x,y+1,z)!==AIR||y>P.p.y+12)return;const t=F(U,W,b,y);if(!t||(n[t]||0)>=(t==='rbndog'?2:5))return;const m=spawnMob(t,x+.5,y+.05,z+.5);if(m){m.home=[x+.5,y,z+.5];if(t==='villager'){m.prof=PROFS[Math.random()*PROFS.length|0];m.R.mats[0].color.setHex([0xd86a20,0x3a5a9a,0xc03a3a,0x4a8a5a][Math.random()*4|0])}}}
function rbnSpawn(){rbnSpw(rbnT,RBNG,(u,w,b,y)=>y>RBNG+2?null:rbnIn(RBNA,u,w)||rbnIn(RBNZ,u,w)||rbnIn(RBNL,u,w)?(Math.random()<.15?'rbndog':'villager'):b===GRASS?(Math.random()<.6?'cow':'sheep'):null)}
const rbnT=thmAdd({k:'benelux1',real:1,H:128,n:'真實比例・荷蘭與比利時',sn:'低地國明信片',d:'1 格就是 1 公尺：運河街屋、風車、鬱金香田和原子塔',in:'沿著運河走，這裡的一切都是真實大小',R:760,G:RBNG,sp:[-54,-541,.6,.02],fr:[-48,-540],fb:BXCO+5,pad:4,col:rbnCol,trees:rbnTrees,
 marks:RBNK1.filter(m=>RBN[m.k]),
 zone:(u,w)=>rbnIn(RBNA,u,w)?(w>-317?'博物館廣場':'阿姆斯特丹運河帶'):rbnIn(RBNZ,u,w)?'布魯日':rbnIn(RBNL,u,w)?'布魯塞爾':rbnIn(RBNT,u,w)?'海瑟公園':rbnIn(RBNP,u,w)?'鬱金香花田':u>-420&&u<-240&&w>-150&&w<200?'小孩堤防':'圩田',
 loot:()=>[[EMERALD,3,8,.6],[GINGOT,2,6,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]],
 spawn:rbnSpawn,onStamp(n,N){if(n===N){achieve('rbnall');if(survival())thmGive(DIAMOND,6);toast('荷蘭與比利時走遍了！得到六顆鑽石',true)}},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#a8d4f4',0,0,120,72);R('#e8f0f4',10,10,26,4);R('#e8f0f4',70,6,34,4);R('#6aa84a',0,46,120,26);for(let i=0;i<6;i++)R(['#d8343a','#f0c034','#ec94b0','#ffffff','#e17822','#74389e'][i],0,50+i*4,120,3);R('#5a4030',30,26,14,22);R('#8a6a40',28,20,18,7);g.strokeStyle='#4a3020';g.lineWidth=3;g.beginPath();g.moveTo(16,6);g.lineTo(58,42);g.moveTo(58,6);g.lineTo(16,42);g.stroke();['#7a3a2a','#22242a','#a96555','#704a2e'].forEach((c,i)=>{R(c,70+i*12,24,11,24);R(c,73+i*12,18,5,6);R('#fff',72+i*12,30,3,5);R('#fff',77+i*12,30,3,5);R('#fff',72+i*12,39,3,5)})}});
for(const m of rbnT.marks){m.nf=1;m.build=RBN[m.k]}
/* 其他風車：不算地標，只是風景 */
RBNMI.forEach(([u,w,f,x,o],i)=>{const m={k:'_m'+i,u,w,r:9,br:18,nf:1,build:p=>rbnMill(p,f,x,0,o)};m.T=rbnT;m.done=0;rbnT.all.push(m)});
ACHV.push(['rbnall','低地國之旅','在真實比例的荷蘭與比利時，每個地標都到過']);
if(typeof rpFw!=='undefined')rpFw.set(rbnT,rbnFar);
