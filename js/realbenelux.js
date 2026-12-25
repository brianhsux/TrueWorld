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
const RBNA=[-345,345,-660,-150],rbnWat=(set,G,b=3)=>{for(let y=1;y<G-7;y++)set(y,STONE);set(G-7,SAND);for(let y=G-6;y<=G-b;y++)set(y,WATER);for(let y=G-b+1;y<=G;y++)set(y,AIR)};
const rbnHill=t=>2*(1-t*t);
function rbnBoat(set,G,x,z,h){// 船屋：x 沿著船身 -8～8，z 橫向
  const B=[BXCO+3,BXCO+9,BXCO+4,BXCO+12][h*4|0],a=Math.abs(x),e=Math.abs(z);if(a>8||e>2||a===8&&e>0||a===7&&e>1)return;set(G-3,B);set(G-2,e===2||a>=7?B:BXWD+9);if(a<6&&e<2){const s=a===5||e===1;set(G-1,s?(x&1&&e===1?GLASS:h<.5?BXWD+1:BXCO):AIR);if(s)set(G-2,h<.5?BXWD+1:BXCO);set(G,h*7%1<.5?BXCO+3:BXWD+9)}else if(a===6&&e===1)set(G-1,FPOT)}
function rbnAms(u,w,set){const G=RBNG;let wc=RBNC[0];if(Math.abs(w-RBNC[1])<Math.abs(w-wc))wc=RBNC[1];let z=w-wc,hw=12;if(w>-355){wc=-328;z=w-wc;hw=10}
  const inE=Math.abs(z)<=hw,n=u-RBNK,inN=Math.abs(n)<=8&&w>-650&&w<-328;let bs=9;for(const s of RBNS){const k=u-s;if(Math.abs(k)<Math.abs(bs))bs=k}if(w>-355){bs=Math.abs(u)<26?0:9}if(Math.abs(n)>8&&Math.abs(n)<=18&&w<-355)bs=Math.abs(n)-13;
  if(inE||inN){const brE=inE&&!inN&&Math.abs(bs)<=5,wr=inN&&!inE&&(()=>{for(const c of RBNC)for(const s of[-1,1]){const k=w-(c+s*18);if(Math.abs(k)<=5)return k}return 99})();rbnWat(set,G);
    if(brE||wr!==99&&wr!==false){const t=brE?z/(hw+.5):n/8.5,k=brE?(w>-355?(Math.abs(u)>22?5:0):bs):wr,y=rbnHill(t),Y=G+Math.floor(y),L=brE?hw:8,at=Math.abs(brE?z:n),pier=brE&&(at===4||at===5);if(pier||at>=L-1)for(let q=G-6;q<Y;q++)set(q,BRICK);else{set(Y-1,BRICK);if(brE&&(at===3||at===6||at===10))set(Y-2,BRICK);if(at===0)set(Y-1,SANDSTONE)}set(Y,Math.abs(k)>=4?PALE:BRICK);if(Math.abs(k)===5)set(Y+1,BXPN+1);else if(y%1>=.5)set(Y+1,SLAB_S);return}
    // 下水石階：掉進運河可以從這裡上岸
    if(inE&&!inN&&Math.abs(z)===hw){const m=rbnM(u,24)-1;if(m>=0&&m<3){for(let y=G-6;y<=G-3+m;y++)set(y,BRICK);return}}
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
  if(bg){const d=Math.abs(w-574);if(d<=7){rbnWat(set,G);const q=rbnM(u+4,84)-42,sm=rbnM(u,28)-1;if(d===7&&sm>=0&&sm<3&&Math.abs(q)>3){for(let y=G-6;y<=G-3+sm;y++)set(y,BRICK);return}if(Math.abs(q)<=3){const y=rbnHill(d/7.5),Y=G+Math.floor(y);if(d>5)for(let k=G-6;k<Y;k++)set(k,BRICK);else set(Y-1,BRICK);set(Y,COBBLE);if(Math.abs(q)===3)set(Y+1,BXWA+2);else if(y%1>=.5)set(Y+1,SLAB_C)}return}if(d===8){for(let y=G-6;y<=G;y++)set(y,BRICK);if(Math.abs(rbnM(u+4,84)-42)>3&&(rbnM(u,28)<2||rbnM(u,28)>4))set(G+1,BXWA+2);return}}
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
  const ball=(c,n)=>{const X=Math.round(c[0]),Y=Math.round(c[1]),Z=Math.round(c[2]);for(let x=-9;x<=9;x++)for(let y=-9;y<=9;y++)for(let z=-9;z<=9;z++){const d=Math.hypot(x,y,z);if(d>R+.25)continue;const a=Math.atan2(z,x)/Math.PI*8,sh=d>R-.9,seam=Math.abs(a-Math.round(a))<.07||y===0&&0||Math.abs(y)===5;let k=AIR;if(sh)k=n!==0&&(y===2||y===1)&&Math.abs(a*3-Math.round(a*3))>.2?GLASS:y===-3&&rbnM(Math.round(a*3),3)===0?SEALAN:seam?BXCO+1:SPWALL;else if(y===-1||y===-6)k=y===-1?BXCO+1:BXCO+2;p(X+x,Y+y,Z+z,k)}p(X+4,Y+4,Z,SEALAN);p(X-4,Y+4,Z,SEALAN);p(X,Y-2,Z+5,SEALAN);p(X,Y-2,Z-5,SEALAN)};
  V.forEach((v,i)=>ball(v,i));ball(C,8);
  // 中央電梯：從底球一路到頂球
  for(let y=1;y<=101;y++)for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++)if(Math.hypot(a,c)<=1.5&&(y<18||Math.abs(y-51)<9||y>84)&&y<93)p(a,y,c,(a||c)?AIR:GLIFT);for(let y=1;y<=93;y++)p(0,y,0,GLIFT);
  for(const y of[8,50,92])for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]])p(a,y,c,BXCO+1);p.box(0,94,0,0,94,0,AIR);
  // 底球到三顆下球：電扶梯管裡的階梯
  // 階梯本身和兩側、上方的管壁；先畫管壁再挖通道
  const run=i=>{const b=V[i],n=Math.hypot(b[0],b[2]),ux=b[0]/n,uz=b[2]/n,at=(t,o)=>[Math.round(ux*t-uz*o),Math.round(uz*t+ux*o)];for(let w=0;w<2;w++)for(let t=1.4;t<=n-1;t+=.34){const y=Math.round(8+28*t/n);if(!w){if(t>8.5&&t<n-8.5)for(const o of[-2,-1.2,-.4,.4,1.2,2]){const[X,Z]=at(t,o);for(let k=-1;k<=4;k++)p(X,y+k,Z,SPWALL)}}else for(const o of[-.6,0,.6]){const[X,Z]=at(t,o);for(let k=1;k<=3;k++)p(X,y+k,Z,AIR);p(X,y,Z,y>8?BXCO+4:BXCO+1)}}};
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
/* ==================== 第二個世界：瑞士 ====================
   卡貝爾橋 204.7、水塔 34.5；伯恩鐘塔 54.5、平面 11.2×10.75；西庸城堡 110×50、主塔 25；蘭德瓦薩高架橋 長 136、高 65、六拱各 20、彎道半徑 100；
   施陶河瀑布 297；斯芬克斯觀景台：岩石裡的電梯 108。山太大放不下，只做瀑布那面峭壁、冰河的一角和觀景台那座岩峰，這幾處照 1:1 */
const RBNHG=20,rbnhS=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const RBNHB=[[-250,-122,28,56],[-98,30,28,56],[-250,-122,72,100],[-98,30,72,100],[-250,-122,-12,16],[-98,30,-12,16],[-250,-122,112,140],[-98,30,112,140],[44,84,138,182],[44,84,194,238],[44,84,250,284],[236,280,138,182],[236,280,194,238],[236,280,250,284],[292,330,138,182],[292,330,194,238],[-8,34,194,238],[-8,34,250,284]].map(r=>[...r,3]),rbnhBG=rbnGrid(RBNHB),rbnhBlk=(u,w)=>rbnBlk(u,w,rbnhBG,RBNHB,5000);
/* 河：從瀑布下面往南流進湖裡，到琉森那一段變成 130 公尺寬。傳回離岸的距離（正的在水裡） */
const rbnhC=w=>w>120?160:w>-120?160-90*(1-rbnhS(-120,120,w))-0:70-190*(1-rbnhS(-380,-120,w)),rbnhHW=w=>w>140?65:6+59*rbnhS(70,140,w),rbnhLk=u=>300+14*Math.sin(u/90)+6*Math.sin(u/31),rbnhSt=w=>432+14*Math.sin(w/60);
function rbnhW(u,w){const r=rbnhHW(w)-Math.abs(u-rbnhC(w));return Math.max(w>-396?r:-99,w-rbnhLk(u),w>-420?4.5-Math.abs(u-rbnhSt(w)):-99)}
/* 地面高度；rbnhK 是地表種類：0 草地、1 峭壁、2 雪、3 冰河 */
let rbnhK=0;const rbnhE=u=>-420+16*Math.sin(u/70)+7*Math.sin(u/23)+2*Math.sin(u/7);
function rbnhH(u,w){rbnhK=0;let h=0;const e=rbnhE(u),d=e-w;
  if(d>-45){const T=297-107*rbnhS(0,70,u),n=Math.sin(u/9)*Math.cos(w/7)*2;if(d<=0){const s=d+45;h=s*s*.011*(1-rbnhS(150,230,Math.abs(u+150)>230?0:0));if(Math.abs(u+150)<14&&d>-14)h=Math.min(h,3);if(u>172&&u<208)h=0}else{const c=Math.min(T,22+d*(16+n*2));h=c;if(c<T-1)rbnhK=1;else{rbnhK=u>45?3:d<60&&u<20?0:2;h=T+(u<20&&d>50?Math.min(28,(d-50)*.35)*(.7+.3*Math.sin(u/27+w/19)):0);
      const q=Math.hypot((u-190)/1.15,w+540);if(q<74){const s=(74-q)*2.05+Math.sin(u/5+w/9)*3;const t=Math.min(117,s);if(t>h-190){h=Math.max(h,190+t);rbnhK=q<9?1:t>8?(Math.sin(u/4)*Math.cos(w/5)>.15?2:1):3}}}}}
  // 高架橋的峽谷：西邊一道山脊、東邊是直立的岩壁
  const f=rbnhS(-330,-250,w)*(1-rbnhS(-20,70,w));if(f>0&&u>230){const W=u<404?65*Math.min(1,Math.max(0,(403-u)/34))*rbnhS(240,300,u):0,E=u>492?Math.min(112,(u-492)*15)+Math.min(40,(u-492)*.4):0,q=(W+E)*f;if(q>h){h=q;rbnhK=u>492&&u<501||u>366&&u<404&&Math.sin(u/3+w/5)>.2?1:0}}
  // 世界邊緣的山
  const R=Math.hypot(u,w*.9),m=rbnhS(500,690,R)*(w>200?1-rbnhS(200,290,w):1);if(m>0&&d<0){const q=m*(150+40*Math.sin(u/61+1)+36*Math.sin(w/53)+12*Math.sin((u+w)/19));if(q>h){h=q;rbnhK=q>135+8*Math.sin(u/9)?2:q>60&&Math.sin(u/11+w/17)*Math.cos(w/9-u/13)>.45?1:0}}
  return h}
const rbnhFl=(u,w)=>{const r=rbnhW(u,w);return r>-14?0:1};
/* 伯恩和琉森的街屋：一樓是拱廊，屋脊跟街道平行，窗邊有天竺葵 */
const RBNHF=[SANDSTONE,PALE,BXCO+1,SANDSTONE,BXWD+1,BXCO,TERRA+1,PRISM];
function rbnhHouse(set,A,Q,bern){const[d,n,x,W,,id,side]=Q,h=hash(n,id,3),T=h<.5?14:17,K=bern?RBNHF[h*3|0]:RBNHF[h*8|0],e=Math.min(x,W-1-x),win=W<6?x===1||x===3:W===6?x===1||x===4:W===7?x&1:x===1||x===3||x===4||x===6,bk=d===RBND-1;
  if(d<0){if(side)return;set(A+T+1,BXWD+9);if(x===(W>>1)&&h*13%1<.3)set(A+8,RWOOL),set(A+7,WOOL),set(A+6,RWOOL);return}
  set(A,d<3?PALE:BXWD+9);const arc=d<3,sh=d===3;
  for(let y=1;y<=4;y++){let b=AIR;if(bk||side&&d>=3||x===0&&d>=3)b=K;else if(arc)b=d===0&&(e===0||y===4)||side&&d===0?K:AIR;else if(sh)b=y===4?K:x===(W>>1)?(y<3?AIR:K):y===1?BXWD+9:GLASS;else if(d===9&&e>0&&y===1)b=BXWD+9;else if(d===10&&e>0&&y<4)b=BOOKSH;else if(y===4&&d===6&&x===(W>>1))b=LANTERN;set(A+y,b)}
  set(A+5,d===0?SANDSTONE:K);if(d===1&&x===(W>>1))set(A+4,LANTERN);
  for(let y=6;y<=T;y++){const f=(y-6)&3;set(A+y,(d===0||bk)?(win?(f===0?(d?K:RWOOL):f<3?GLASS:K):K):side&&d%3===1&&f>0&&f<3?GLASS:d===1&&win&&f>0&&f<3?(hash(n+x,y>>2,id)<.25?LITW:BXCO+3):STONE)}
  const r=Math.min(d,RBND-1-d),H=T+1+Math.floor(r*1.1);for(let y=T+1;y<H;y++)set(A+y,side||x===0?K:STONE);set(A+H,h*7%1<.6?TERRA+2:TERRA+3);if(d===3&&x===(W>>1)){set(A+H+1,GLASS);set(A+H+2,TERRA+2)}if(x===0&&d===8)for(let y=1;y<4;y++)set(A+H+y,BRICK)}
const rbnhBern=(u,w)=>u>-264&&u<44&&w>-26&&w<154,rbnhLuz=(u,w)=>(u>-20&&u<95||u>225&&u<342)&&w>126&&w<297;
function rbnhCol(u,w,set){const G=RBNHG;set(0,BEDROCK);const r=rbnhW(u,w),e=rbnhE(u);
  if(r>=0&&w>e+1){const lake=w>rbnhLk(u)+2||rbnhHW(w)>20,b=lake?Math.min(12,3+(r>>1)):2,deep=G-2-b;for(let y=1;y<deep;y++)set(y,STONE);set(deep,lake?SAND:COBBLE);for(let y=deep+1;y<=G-2;y++)set(y,WATER);if(r<1&&rbnhLuz(u<160?u-3:u+3,w)){const m=rbnM(w,24)-1;if(m>=0&&m<3)for(let y=deep;y<=G-2+m;y++)set(y,PALE)}if(!lake&&rbnhPath(u,w))set(G,BXWD+1);return}
  let h=rbnhH(u,w);const k=rbnhK,town=rbnhBern(u,w)||rbnhLuz(u,w);if(town)h=0;else if(r>-16&&w>e)h=Math.min(h,Math.max(0,(-r-3)*.35+h*Math.max(0,(-r-2)/14)));
  const F=r>-1.7&&w>e&&!town&&!rbnhPath(u,w)?-1:Math.round(h),Y=G+F,hi=k===1;for(let y=1;y<Y-2;y++)set(y,hi&&y>G?((y+Math.floor(Math.sin(u/13)*4))%17<2?BXCO+1:y%29<2?DSTONE:STONE):STONE);
  if(r>-1.6&&town){for(let y=Math.max(1,G-6);y<=Y;y++)set(y,PALE);const m=rbnM(w,24);if(m<2||m>4)set(Y+1,BXPN+1);return}
  if(town){for(let y=Y-2;y<Y;y++)set(y,DIRT);if(rbnhBlk(u,w)){const Q=rbnQ;if(Q[0]===99)set(Y,GRASS);else{set(Y,PALE);rbnhHouse(set,Y,Q,w<150&&u<44)}return}const st=rbnhBern(u,w)&&Math.abs(w-64)<2;set(Y,st?SBRICK:hash(u,8,w)<.4?STONE:COBBLE);return}
  if(hi){for(let y=Math.max(1,Y-2);y<=Y;y++)set(y,hash(u,y,w)<.2?DSTONE:STONE);if(F>90&&hash(u,2,w)<.3)set(Y,k===1&&F>200?SNOWB:MOSSY);return}
  if(k===2||k===3){for(let y=Y-2;y<Y;y++)set(y,k===3?PICE:STONE);set(Y,k===3&&rbnM(Math.floor(u*.8+Math.sin(w/14)*9),31)===0&&w<-470?ICE:SNOWB);return}
  for(let y=Math.max(1,Y-(F>6?4:2));y<Y;y++)set(y,F>6?MOSS:DIRT);if(r>-2.5&&w>e){set(Y,w>rbnhLk(u)-4?SAND:COBBLE);return}
  if(rbnhPath(u,w)){set(Y,SANDSTONE);return}set(Y,F>6?MOSS:GRASS);const q=hash(u,4,w);if(q<.12)set(Y+1,q<.02?FLOWER_Y:q<.035?WFL+3:q<.045?FLOWER_B:TALLGRASS)}
/* 山谷裡的步道：把每個地標連起來 */
const RBNHP=[[160,130,20,120],[36,100,36,-20],[36,-20,-60,-150],[-60,-150,-130,-216],[-130,-216,-150,-396],[-130,-216,60,-330],[60,-330,190,-380],[36,-20,250,-10],[250,-10,410,60],[410,60,418,-60],[-250,64,-330,120],[-330,120,-330,280],[100,-30,190,-380]];
function rbnhPath(u,w){for(const[a,b,c,d]of RBNHP){const x=c-a,z=d-b,t=Math.max(0,Math.min(1,((u-a)*x+(w-b)*z)/(x*x+z*z)));if(Math.hypot(u-a-x*t,w-b-z*t)<1.7)return true}return false}
function rbnhPine(u,w,put,y,h){for(let i=1;i<=h;i++)put(u,y+i,w,LOG,1);for(let i=2;i<=h+2;i++){const r=i>h?(i===h+1?1:0):Math.max(1,Math.round((h+2-i)*.33)-(i&1));for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++)if(a*a+c*c<=r*r+.5)put(u+a,y+i,w+c,PINE)}}
function rbnhTrees(u,w,put){const q=hash(u,7,w);if(rbnhBern(u,w)){if(Math.abs(w-64)===6&&rbnM(u,22)===3&&Math.abs(u+110)>14)rbnLamp(u,w,put,RBNHG);return}if(q>.02||rbnhLuz(u,w))return;const e=rbnhE(u);if(w<e+3&&!(w<e-20&&u<0&&w>e-50))return;if(u>120&&u<215&&w<-330||u>-215&&u<-45&&w>-305&&w<-175||Math.hypot(u+150,w+405)<34||u<404&&u>395&&0||Math.hypot(u-430,w+100)<76&&u>366||Math.hypot(u+330,w-318)<90)return;const r=rbnhW(u,w);if(r>-7)return;const h=rbnhH(u,w),k=rbnhK;if(k||rbnhPath(u,w)||rbnhPath(u+2,w)||rbnhPath(u,w+2))return;const hh=r>-16?0:h;if(r>-18&&h>2)return;
  if(h>12||w<-330||Math.sin(u/47)*Math.cos(w/39)>.5){if(q<(h>12?.017:.012))rbnhPine(u,w,put,RBNHG+Math.round(hh),7+(hash(u,8,w)*7|0))}else if(q<.0022)rbnTree(u,w,put,RBNHG+Math.round(hh),5)}
const rbnhFar=(u,w)=>{if((rbnhBern(u,w)||rbnhLuz(u,w))&&rbnhBlk(u,w)&&rbnQ[0]<RBND)return[19,TERRA+2,SANDSTONE];const r=rbnhW(u,w),e=rbnhE(u);if(r>=0&&w>e+1)return[-2,WATER,STONE];const h=rbnhH(u,w),k=rbnhK;return[r>-16&&w>e?0:Math.round(h),k===1?STONE:k>1?SNOWB:h>12?(hash(u>>2,3,w>>2)<.4?PINE:MOSS):GRASS,k===0&&h<200?MOSS:STONE]};
const RBNH={};
/* ---------- 卡貝爾橋與水塔 ---------- 橋長 204.7（木造有頂），八角水塔 34.5 */
RBNH.kapell=p=>{const P=[[-72,-62],[-20,-24],[18,22],[72,70]];// 折線：總長約 205
  const W=BXWD+9,cell=new Map();let L=0;for(let i=1;i<P.length;i++){const[a,b]=P[i-1],[c,d]=P[i],l=Math.hypot(c-a,d-b),ux=(c-a)/l,uz=(d-b)/l;for(let t=0;t<=l;t+=.4)for(let o=-3.2;o<=3.2;o+=.4){const x=Math.round(a+ux*t-uz*o),z=Math.round(b+uz*t+ux*o),k=x*1000+z,q=Math.abs(o);const m=cell.get(k);if(!m||m[0]>q)cell.set(k,[q,L+t])}L+=l}
  for(const[k,[q,s]]of cell){const x=Math.round(k/1000),z=k-x*1000,S=Math.round(s),r=6-Math.floor(q*.75);
    if(q<=2.4){p(x,1,z,BXWD+1);p(x,0,z,W);for(let y=2;y<r;y++)p(x,y,z,AIR);if(q>1.7){p(x,2,z,W);if(rbnM(S,4)===0)for(let y=3;y<=r;y++)p(x,y,z,LOG)}}
    if(q>2.4&&q<3.1){p(x,1,z,W);p(x,2,z,rbnM(S,2)?RWOOL:LEAVES)}if(q<=3.1){p(x,r,z,W);p(x,r+1,z,TERRA+3)}
    // 屋架下的三角形彩繪
    if(q<1.3&&rbnM(S,9)===4){p(x,5,z,[BXCO+4,BXCO+6,BXCO+9,BXCO+7][rbnM(x*3+z,4)])}if(q<.5&&rbnM(S,9)===0)p(x,5,z,LANTERN);
    if(q<=2.6&&q>1.8&&rbnM(S,8)===0)for(let y=-10;y<0;y++)p(x,y,z,LOG);if(q<2.4&&rbnM(S,8)===0)p(x,-1,z,LOG)}
  // 兩端的石階
  for(const[x,z,s]of[[-72,-62,-1],[72,70,1]])for(let i=0;i<2;i++)for(let a=-3;a<=3;a++){const X=x+s*(2+i),Z=z+a+s*i;p(X,i<2?1:0,Z,i<2?PALE:COBBLE);for(let y=2;y<5;y++)p(X,y,Z,AIR)}
  // 水塔：八角形，石牆 20 多公尺，上面是木造樓層和尖頂
  const tx=20,tz=8,oct=(a,c)=>Math.max(Math.abs(a),Math.abs(c),(Math.abs(a)+Math.abs(c))*.71);for(let y=-12;y<=22;y++)for(let a=-6;a<=6;a++)for(let c=-6;c<=6;c++){const d=oct(a,c);if(d>5.6)continue;const e=d>4.2,A=Math.min(Math.abs(a),Math.abs(c));p(tx+a,y,tz+c,e?(y===17?SANDSTONE:y>18?(rbnM(a+c,3)===0?W:BXWD+1):A===0&&(y===6||y===7||y===12||y===13)?AIR:hash(a,y,c)<.3?STONE:COBBLE):y===0||y===8||y===16||y<-4?BXWD+9:AIR)}
  for(let i=0;i<=11;i++){const r=6.6*(1-i/12);for(let a=-7;a<=7;a++)for(let c=-7;c<=7;c++){const d=oct(a,c);if(d<=r+.4&&d>r-1.4)p(tx+a,23+i,tz+c,TERRA+2)}}p(tx,34,tz,GOLDL);
  p.box(tx-2,1,tz+4,tx,1,tz+12,BXWD+1);for(let y=2;y<=4;y++)p.box(tx-2,y,tz+4,tx,y,tz+11,AIR);p(tx,1,tz,BXWD+9);p.box(tx-4,1,tz-4,tx+4,1,tz+4,BXWD+9);p.lad(tx+4,2,21,tz,1);for(const y of[8,16])p(tx+4,y,tz,LADDER,1);p.box(tx+5,1,tz-1,tx+5,22,tz+1,COBBLE);
  for(const y of[6,14,21])p(tx,y,tz-3,LANTERN);p.chest(tx-3,17,tz-1,1,2);p.chest(tx-3,9,tz+1,1,1);
  // 天鵝
  for(const[x,z]of[[-30,20],[-26,24],[44,10],[48,14],[-8,40]]){p(x,-1,z,WOOL);p(x+1,-1,z,WOOL);p(x-1,0,z,BXWA+3)}};
/* ---------- 伯恩鐘塔 ---------- 高 54.5、平面 11.2×10.75，跨在大街中間 */
RBNH.zyt=p=>{const K=SANDSTONE,D=PALE;for(let y=0;y<=24;y++)for(let a=-6;a<=5;a++)for(let c=-5;c<=5;c++){const e=a===-6||a===5||Math.abs(c)===5,co=(a===-6||a===5)&&Math.abs(c)===5;let k=e?(co?D:y===8||y===16||y===24?D:K):y===8||y===16||y===24?BXWD+9:AIR;if(y<8&&rbnAr(c,y,2,4))k=y?AIR:SBRICK;else if(y<8&&!e)k=Math.abs(c)===3?K:y===7||Math.abs(c)<3&&y===6?K:Math.abs(c)>3?AIR:k;if(e&&!co&&Math.abs(c)===5&&(a===-3||a===2)&&(y===11||y===12||y===19||y===20))k=GLASS;p(a,y,c,k)}
  // 屋頂：帶弧度的紅瓦，上面是小鐘樓和尖針
  for(let i=0;i<=15;i++){const r=(i<2?8:i<5?7.2-i*.3:6.6*(1-(i-3)/16));for(let a=-9;a<=8;a++)for(let c=-9;c<=9;c++){const m=Math.max(Math.abs(a+.5)-.5,Math.abs(c));if(m<=r&&m>r-1.6)p(a,24+i,c,TERRA+2)}}for(let y=38;y<=45;y++)for(let a=-2;a<=1;a++)for(let c=-2;c<=1;c++){const e=a===-2||a===1||c===-2||c===1,co=(a===-2||a===1)&&(c===-2||c===1);p(a,y,c,co||y===38||y===45?BXCO+2:e?AIR:AIR)}p(0,44,0,BELL);p(0,45,0,LOG);p.cone(-.5,46,-.5,2.4,6,TERRA+2);p.box(0,52,0,0,54,0,GOLDL);
  for(const s of[-1,1]){p.box(s>0?6:-7,27,-1,s>0?6:-7,29,1,D);p(s>0?7:-8,28,0,GLASS)}
  // 東西兩面的大鐘；東面下方是天文鐘和報時的小丑、熊、公雞
  for(const s of[-1,1]){const X=s>0?6:-7;for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){const d=Math.hypot(a,b);if(d<=4.3)p(X,20+b-1,a,d>3.4?GOLDL:d>2.6?(Math.abs(Math.atan2(b,a)/Math.PI*6-Math.round(Math.atan2(b,a)/Math.PI*6))<.25?BXCO+3:BXCO):a===0&&b>=0||b===a&&a<0&&a>-3?GOLDL:BXCO+4)}}
  for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const d=Math.hypot(a,b);if(d<2.6)p(6,11+b,a,d>1.7?GOLDL:a===0&&b===0?BXCO+6:b>0?BXCO+9:BXCO+8)}p.box(6,9,3,6,12,4,BXCO+9);p(7,10,3,BXCO+12);p(7,11,4,BXCO+4);p(7,12,3,GOLDL);p(7,9,3,D);p(7,10,4,D);p(7,11,3,D);
  p.box(0,1,4,0,37,4,GLIFT);p.box(-1,1,5,1,2,5,AIR);p.box(-1,0,5,1,0,5,SBRICK);for(const y of[9,17,25])for(const x of[-1,1])p(x,y-1,4,BXWD+9);for(const y of[8,16,24])p(0,y,4,GLIFT);p.box(-3,25,-3,3,25,3,AIR);
  for(const y of[14,22,30])p(-2,y,0,LANTERN);p(-1,5,0,LANTERN);p(2,9,-2,IRONBLK);p(2,10,-2,CHAIN);p(3,9,-2,IRONBLK);p(3,17,-1,CRAFT);p.chest(-4,17,-3,1,1);p.chest(-4,25,0,1,2);
  // 噴泉：披盔甲的熊
  p.disc(26,0,0,4,PALE);p.disc(26,1,0,3,(a,c)=>Math.hypot(a,c)>2.3?BXWA+3:WATER);p.box(26,1,0,26,4,0,D);p.box(26,5,0,26,7,0,BXCO+12);p(26,6,1,BXCO+4);p(26,8,0,GOLDL);for(const x of[-22,-14,14,36])for(const s of[-5,5]){p(x,1,s,LPOST);p(x,2,s,LANTERN)}
  // 街上掛的旗子
  for(const x of[-24,16,40])for(let z=-5;z<=5;z++){p(x,15,z,CHAIN);if(rbnM(z,4)!==3)p(x,14,z,rbnM(z,4)===1?BXCO+6:RWOOL)}};
/* ---------- 西庸城堡 ---------- 110×50，湖邊岩島上的城堡，主塔 25 */
RBNH.chillon=p=>{const K=BXCO+1,S=STONE,D=SANDSTONE,R=TERRA+3,G0=5,wk=(a,b,c)=>{const h=hash(a,b,c);return h<.6?SBRICK:h<.94?STONE:BXCO+1};
  const ov=(x,z)=>Math.hypot(x/56,z/25.5)+.03*Math.sin(Math.atan2(z,x)*5);
  for(let x=-60;x<=60;x++)for(let z=-29;z<=29;z++){const d=ov(x,z);if(d>1.06)continue;const e=d>.93;for(let y=-13;y<=G0;y++)p(x,y,z,d>1?(y<1?S:AIR):y===G0&&!e?((x+z)%5?COBBLE:PALE):y<0?S:wk(x,y,z));if(d<=1)for(let y=G0+1;y<=G0+11;y++)if(e)p(x,y,z,y===G0+11?((x+z)&1?PALE:AIR):y===G0+10&&d>.97?D:(y===G0+6||y===G0+7)&&(x+z*2)%9===0?AIR:wk(x,y,z))}
  // 一棟有屋頂的樓：n 樓層
  const hall=(x0,z0,x1,z1,h,roof=R,o={})=>{for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const e=x===x0||x===x1||z===z0||z===z1,co=(x===x0||x===x1)&&(z===z0||z===z1);p(x,G0,z,(x+z)&1?BXWD+9:BXWD+1);for(let y=G0+1;y<=G0+h;y++){const f=(y-G0-1)%5,t=x===x0||x===x1?z-z0:x-x0;p(x,y,z,e?(co?PALE:rbnM(t,4)===2&&(f===2||f===3)?(f===3?D:GLASS):wk(x,y,z)):f===4?BXWD+9:AIR)}
      const wd=x1-x0>z1-z0,q=wd?Math.min(z-z0,z1-z):Math.min(x-x0,x1-x),H=G0+h+1+Math.floor(q*1.2);p(x,H,z,roof);p(x,H-1,z,roof);if(wd?x===x0||x===x1:z===z0||z===z1)for(let y=G0+h;y<H;y++)p(x,y,z,wk(x,y,z))}
    for(const[a,c]of o.d||[])p.box(a,G0+1,c,a,G0+3,c,AIR);for(let y=G0+4;y<=G0+h;y+=5)p((x0+x1)>>1,y,(z0+z1)>>1,LANTERN)};
  hall(-46,6,-22,18,14,R,{d:[[-34,6],[-22,12]]});hall(-18,8,8,20,14,R,{d:[[-4,8],[-18,14],[8,14]]});hall(12,6,36,18,14,R,{d:[[24,6],[12,12]]});hall(-44,-16,-30,-4,9,R,{d:[[-37,-4]]});hall(26,-15,42,-5,9,R,{d:[[34,-5]]});
  // 圓塔（靠陸地那面三座）和方塔
  for(const[x,z,r,h]of[[-24,-22,4.5,18],[0,-24,4.5,19],[24,-22,4.5,18],[-52,2,4,16],[52,2,4,17]]){for(let y=-6;y<=G0+h;y++)p.disc(x,y,z,r,(a,c)=>{const d=Math.hypot(a,c);return d>r-1.2?(y===G0+h-1?D:y>G0+4&&(y-G0)%6===0&&(a===0||c===0)?AIR:wk(a,y,c)):y<=G0?S:(y-G0)%6===5?BXWD+9:AIR});p.cone(x,G0+h+1,z,r+1,9,R)}
  // 主塔：四方形，25 公尺，木造戰樓
  for(let y=0;y<=25;y++)for(let a=-6;a<=5;a++)for(let c=-6;c<=5;c++){const e=a===-6||a===5||c===-6||c===5;p(a-8,G0+y,c-6,e?(y>20?(rbnM(a+c,3)?BXWD+1:BXWD+9):y%7===4&&(a===0||c===0)?AIR:wk(a,y,c)):y%6===0?BXWD+9:AIR)}for(let i=0;i<=7;i++)for(let a=-7;a<=6;a++)for(let c=-7;c<=6;c++){const m=Math.max(Math.abs(a+.5)-.5,Math.abs(c+.5)-.5);if(m<=6-i&&m>4.6-i)p(a-8,G0+26+i,c-6,R)}
  p.box(-9,G0+1,-1,-8,G0+3,-1,AIR);p.lad(-13,G0+1,G0+24,-9,3);for(let y=6;y<=24;y+=6)p(-13,G0+y,-9,LADDER,3);for(const y of[4,10,16,22])p(-8,G0+y,-6,LANTERN);
  // 吊橋和城門（北邊接到湖岸）
  for(let z=-44;z<=-23;z++)for(let x=9;x<=14;x++){const e=x===9||x===14,l=z>-42;p(x,G0-4+Math.min(4,Math.max(0,(z+44)>>1)),z,l?BXWD+9:PALE);const y=G0-4+Math.min(4,Math.max(0,(z+44)>>1));for(let q=1;q<=4;q++)p(x,y+q,z,AIR);if(e)p(x,y+1,z,z>-42?FENCE:BXWA+3);if(rbnM(z,6)===0&&e)for(let q=-12;q<y;q++)p(x,q,z,LOG)}
  for(let x=7;x<=16;x++)for(let z=-25;z<=-19;z++)for(let y=G0;y<=G0+15;y++){const op=rbnAr(x-11.5,y-G0,2,3)&&y>G0,e=x===7||x===16||z===-25||z===-19;p(x,y,z,op?AIR:y===G0?COBBLE:e?(y===G0+15?((x+z)&1?PALE:AIR):wk(x,y,z)):y===G0+9?BXWD+9:AIR)}
  // 地牢：拱頂和一排石柱（拜倫寫過的那間），從中庭走樓梯下去
  for(let x=-44;x<=6;x++)for(let z=9;z<=17;z++)for(let y=-1;y<=4;y++){const c=z===13&&rbnM(x,6)===0;p(x,y,z,y===-1?S:c?D:y===4||Math.abs(Math.abs(z-13)-3)>0&&y>=3&&Math.min(Math.abs(z-9),Math.abs(z-17))===0?S:AIR)}for(let x=-41;x<=4;x+=6)p(x,3,11,LANTERN);p(-24,1,13,CHAIN);p(-24,2,13,CHAIN);for(let x=-38;x<=2;x+=10){p(x,2,18,GLASS);p(x,2,19,AIR)}
  for(let i=0;i<6;i++)for(let z=2;z<=3;z++){p(-26+i*0,0,0,S)}for(let i=0;i<=5;i++)for(const x of[-20,-19]){const z=3+i;p(x,G0-1-i,z,BXST,3);p(x,G0-1-i,z,BXST+1,3);for(let y=G0-i;y<=G0+3;y++)p(x,y,z,AIR);p(x,G0-2-i,z,S)}for(const x of[-20,-19])for(let y=0;y<=3;y++)p(x,y,9,AIR);for(let z=2;z<=8;z++)for(const x of[-21,-18])p(x,G0+1,z,BXWA+1);
  for(const x of[-28,4,20,40])p(x,G0+1,-2,LANTERN);p.disc(18,G0+1,-6,2,BXWA+1,1);p(18,G0+1,-6,WATER);for(const[x,z]of[[-24,-10],[42,4],[-12,3]]){p.box(x,G0+1,z,x,G0+4,z,LOG);p.disc(x,G0+5,z,2,LEAVES);p.disc(x,G0+6,z,1,LEAVES)}
  p.box(-40,G0+1,12,-28,G0+1,12,BXWD+9);p.box(-14,G0+1,14,2,G0+1,14,BXWD+9);p(24,G0+1,17,FIREPL);p.chest(-40,0,15,1,2);p.chest(-6,G0+25,-9,0,2);p.chest(32,G0+1,16,4,1)};
/* ---------- 蘭德瓦薩高架橋 ---------- 長 136、高 65，六個 20 公尺的拱，彎道半徑 100，東端直接鑽進岩壁 */
RBNH.landw=p=>{const R=100,cx=0,cz=-100,H=65,K=(x,y,z)=>{const h=hash(x,y,z);return h<.5?STONE:h<.8?SBRICK:BXCO+1};const n=136,T=78*Math.PI/180;
  for(let x=-86;x<=74;x++)for(let z=-46;z<=12;z++){const r=Math.hypot(x-cx,z-cz),t=Math.atan2(x-cx,z-cz),s=(t/T+.5)*n;if(Math.abs(r-R)>5||s<-16||s>n+12)continue;const o=r-R,a=Math.abs(o),q=s/(n/6),i=Math.round(q),dp=Math.abs(q-i)*n/6;
    if(s>=0&&s<=n)for(let y=-3;y<=H-1;y++){const pw=1.6+(H-y)*.022,pd=2.6+(H-y)*.03,hc=(q-Math.floor(q)-.5)*n/6,ar=y>H-14&&Math.abs(hc)<9.6?y>H-13.5+Math.sqrt(Math.max(0,96-hc*hc)):y>H-14;if(i>0&&i<6&&dp<=pw&&a<=pd||y>H-14&&a<=2.5&&(ar||dp<=pw))p(x,y,z,K(x,y,z))}
    if(a<=2.6){p(x,H,z,a>2?PALE:hash(x,1,z)<.4?COBBLE:STONE);for(let y=1;y<=6;y++)p(x,H+y,z,AIR);if(a>1.9)p(x,H+1,z,s>=0&&s<=n?BXPN+1:AIR)}
    // 隧道口
    if(s>n-4&&a<=4.6){for(let y=-1;y<=7;y++)if(s>n-1&&(a>2.6||y===7||y===6&&a>1.6))p(x,H+y,z,s<n+1?PALE:STONE)}
    // 紅色列車：四節，每節 18 公尺
    if(s>40&&s<n+4){const c=(s-40)%19,e=c<.9||c>=18,w=a<=1.8;if(a<=2.05&&!(c>18.3)){const wall=a>1.15||c<1||c>17.6;for(let y=1;y<=4;y++)p(x,H+y,z,y===1?(a>1.15?BXCO+2:RWOOL+4):y===4?BXCO+1:wall?(y===3&&c>1.5&&c<17&&(c%3)>.9?GLASS:(c<1||c>17.6)&&a<=.8?AIR:BXCO+4):AIR);if((c<1||c>17.6)&&a<=.8){p(x,H+2,z,AIR);p(x,H+3,z,AIR)}if(a<.5&&Math.abs(c-9)<.6)p(x,H+3,z,LANTERN)}}}
  // 西端橋台裡的維修升降光柱
  const W0=[-66,-26];p.box(W0[0]-2,-1,W0[1]-2,W0[0]+2,H,W0[1]+2,STONE);p.box(W0[0],1,W0[1],W0[0],H+1,W0[1],GLIFT);for(let y=1;y<=2;y++)p.box(W0[0]+1,y,W0[1],W0[0]+42,y,W0[1],AIR);p.box(W0[0]+1,3,W0[1],W0[0]+42,3,W0[1],AIR);p.box(W0[0]+1,0,W0[1],W0[0]+42,0,W0[1],COBBLE);for(let x=W0[0]+3;x<W0[0]+34;x+=6)p(x,3,W0[1],LANTERN);
  p.box(W0[0]-2,H,W0[1]-2,W0[0]+6,H,W0[1]+3,PALE);p.box(W0[0]-2,H+1,W0[1]-2,W0[0]+6,H+4,W0[1]+3,AIR);p(W0[0],H,W0[1],GLIFT);p(W0[0],H+1,W0[1],GLIFT);p.chest(W0[0]-2,H+1,W0[1]+2,0,1);
  p.box(18,0,28,24,0,34,PALE);p(18,1,28,LPOST);p(18,2,28,LANTERN);p.chest(24,1,30,0,1);p.box(20,1,34,22,1,34,BXWD+9)};
/* ---------- 少女峰：斯芬克斯觀景台 ---------- 岩石裡的電梯 108，從山腳的齒軌隧道進去 */
RBNH.jung=p=>{// 座標中心是岩峰 (190,-540)，y=0 是谷底
  const S0=190,TP=S0+117;for(let z=0;z<=136;z++)for(let x=-3;x<=3;x++){const a=Math.abs(x);for(let y=0;y<=6;y++){const o=rbnAr(a,y,2,3)&&y>0;p(x,y,z,o?AIR:y===0?(a===2?IRONBLK:a<2&&z%2===0?LOG:COBBLE):z>118&&z<136?(z>130?PALE:STONE):STONE)}if(a===0&&z%10===5)p(x,5,z,LANTERN);if(a===0)p(x,0,z,BXCO+1)}
  for(let z=132;z<=134;z++)for(let x=-6;x<=6;x++)for(let y=0;y<=9;y++)if(!rbnAr(Math.abs(x),y,2,3))p(x,y,z,y===9&&(x&1)?AIR:Math.abs(x)===6||y===7?PALE:SBRICK);for(let a=-3;a<=3;a++)p(a,8,135,BXCO+4);
  p.box(-4,0,-4,4,0,4,BXCO+1);for(let y=1;y<=TP;y++){p(0,y,-2,GLIFT);if(y>6)for(let a=-1;a<=1;a++)for(let c=-3;c<=-1;c++)if(a||c!==-2)p(a,y,c,y%12===0&&a===1&&c===-1?LANTERN:BXCO+1)}p.box(-3,1,-3,3,4,3,AIR);p.box(0,1,-2,0,8,-2,GLIFT);
  // 車站大廳和冰宮：在岩石裡面，跟冰河同高
  p.box(-9,S0,-9,9,S0+7,9,STONE);p.box(-8,S0+1,-8,8,S0+6,8,AIR);p.box(-8,S0,-8,8,S0,8,BXWD+9);for(let y=S0+1;y<=S0+7;y++)p(0,y,-2,GLIFT);p(0,S0,-2,GLIFT);for(const x of[-6,6])for(const z of[-6,6])p(x,S0+6,z,SEALAN);
  p.box(-34,S0,-3,-9,S0+6,3,PICE);p.box(-33,S0+1,-2,-9,S0+4,2,AIR);for(let x=-31;x<=-12;x+=6){for(const s of[-1,1]){p.box(x,S0+1,s*2,x,S0+4,s*2,ICE)}p(x+2,S0+4,0,SEALAN)}p.box(-22,S0+1,-9,-16,S0+4,-3,AIR);p.box(-23,S0,-10,-15,S0,-3,PICE);p.box(-23,S0+5,-10,-15,S0+5,-3,PICE);for(let y=1;y<=4;y++){for(let x=-23;x<=-15;x++)p(x,S0+y,-10,ICE);for(let z=-10;z<-3;z++){p(-23,S0+y,z,PICE);p(-15,S0+y,z,PICE)}}p(-19,S0+1,-7,ICE);p(-19,S0+2,-7,ICE);p(-20,S0+1,-7,ICE);p(-19,S0+3,-7,SNOWB);
  // 往冰河的出口
  for(let z=9;z<=60;z++)for(let x=-2;x<=2;x++){for(let y=S0+1;y<=S0+4;y++)p(x,y,z,AIR);p(x,S0,z,z<44?BXCO+1:SNOWB);if(z<40&&Math.abs(x)===2)for(let y=S0+1;y<=S0+4;y++)p(x,y,z,z%8<5?BXCO+1:GLASS);if(z<40)p(x,S0+5,z,BXCO+1)}for(let z=14;z<40;z+=8)p(0,S0+4,z,LANTERN);p.box(-1,S0+1,9,1,S0+3,9,AIR);p.chest(6,S0+1,-6,5,1);p.chest(-19,S0+1,-9,5,2);
  // 觀景台：岩峰頂上的玻璃大廳、格柵露台和天文圓頂
  for(let y=TP-10;y<=TP;y++)p.disc(0,y,0,12-(TP-y)*-.4,(a,c)=>a===0&&c===-2?GLIFT:STONE);for(let x=-15;x<=15;x++)for(let z=-11;z<=11;z++){const e=Math.abs(x)===15||Math.abs(z)===11,i=Math.abs(x)<=9&&Math.abs(z)<=6,w=i&&(Math.abs(x)===9||Math.abs(z)===6);if(x===0&&z===-2)continue;p(x,TP,z,i?BXCO+2:(x+z)&1?IRONBLK:BXCO+1);for(let y=1;y<=9;y++)p(x,TP+y,z,i?(w?(y===5||y===9?IRONBLK:y<5&&(x===0||z===0)&&y<4?AIR:Math.abs(x)===9&&Math.abs(z)===6?IRONBLK:y<9?(y>5?SPWALL:GLASS):IRONBLK):y===9?SPWALL:y===5?BXCO+1:AIR):e&&y===1?BXPN+1:AIR);if(!i&&(x%7===0&&e))for(let y=1;y<=12;y++)p(x,TP-y,z,IRONBLK)}
  for(let y=1;y<=8;y++)p(0,TP+y,-2,GLIFT);p(0,TP,-2,GLIFT);p(0,TP+9,-2,GLIFT);p(0,TP+10,-2,AIR);gtBall(p,5,TP+10,0,4,(a,b,c)=>b<0?SPWALL:Math.hypot(a,b,c)>2.9?(a===0&&b>0?BXCO+2:IRONBLK):AIR,4,4);p.box(1,TP+10,-1,1,TP+11,1,AIR);p.box(-8,TP+10,3,-8,TP+17,3,IRONBLK);p(-8,TP+18,3,LROD);
  for(let x=-9;x<=9;x++)for(const z of[-6,6])p(x,TP+10,z,BXPN+1);for(const x of[-9])for(let z=-6;z<=6;z++)p(x,TP+10,z,BXPN+1);
  for(const x of[-5,5])for(const z of[-3,3]){p(x,TP+4,z,SEALAN);p(x,TP+8,z,SEALAN)}p.box(-13,TP+1,0,-13,TP+1,0,TARGET);p.box(11,TP+1,8,12,TP+1,8,BXWD+9);p.chest(7,TP+1,-4,0,2);// 瑞士國旗
  p.box(13,TP+1,-9,13,TP+8,-9,LPOST);for(let y=0;y<5;y++)for(let a=0;a<5;a++)p(13,TP+4+y,-8+a,a===2&&y>0&&y<4||y===2&&a>0&&a<4?BXCO:BXCO+4)};
/* ---------- 施陶河瀑布 ---------- 落差 297 */
RBNH.staub=p=>{// 中心在崖腳；水柱往下慢慢散成水霧
  const e=z=>z;for(let y=0;y<=299;y++){const w=y>200?1:2;for(let x=-w;x<=w;x++){p(x,y,-1,hash(x,y>>2,5)<.62?SNOWB:WATER);if(y<150&&Math.abs(x)<2)p(x,y,0,y<5?WATER:hash(x,y>>1,8)<.4?COBWEB:WATER)}if(y<296)for(let x=-w-1;x<=w+1;x++)p(x,y,-2,Math.abs(x)<=w?SNOWB:STONE);if(y<12)for(const x of[-3,3])if(hash(x,y,9)<.4)p(x,y,0,COBWEB)}for(let z=-2;z>=-26;z--)for(let x=-1;x<=1;x++){p(x,297,z,STONE);p(x,298,z,WATER);p(x,299,z,AIR);p(x,300,z,AIR)}
  for(let a=-9;a<=9;a++)for(let c=0;c<=14;c++){const d=Math.hypot(a/9,(c-4)/9);if(d<=1){p(a,0,c,d>.86?COBBLE:WATER);p(a,-1,c,d>.86?STONE:WATER);p(a,-2,c,COBBLE);for(let y=1;y<4;y++)if(Math.abs(a)>2||c>0)p(a,y,c,AIR)}}
  // 瀑布後面的岩洞步道
  for(let x=-14;x<=14;x++)for(let z=-7;z<=-3;z++)for(let y=0;y<=5;y++)p(x,y,z,y===0?COBBLE:y===5||z===-7||Math.abs(x)===14&&0?STONE:AIR);for(const x of[-10,0,10])p(x,4,-5,LANTERN);for(const s of[-1,1])for(let z=-3;z<=16;z++)for(let a=12;a<=13;a++){p(s*a,0,z,PALE);for(let y=1;y<=4;y++)p(s*a,y,z,AIR)}for(let x=-2;x<=2;x++)for(let y=1;y<=3;y++)p(x,y,-3,AIR);p.chest(0,1,-6,5,2);p.box(-13,0,17,13,0,18,PALE);for(const x of[-6,6]){p.box(x-1,1,19,x+1,1,19,BXWD+9)}};
/* ---------- 木屋山村 ---------- 石造底層、深色木造二三樓、出挑的大屋頂和天竺葵陽台 */
function rbnhChalet(p,X,Z,f,h,full){const q=(a,y,c,k,m)=>f===0?p(X+a,y,Z+c,k,m):f===1?p(X-c,y,Z+a,k,m):f===2?p(X-a,y,Z-c,k,m):p(X+c,y,Z-a,k,m),K=h<.5?BXWD+9:h<.8?BXCO+12:BXWD+17+8;// 正面朝 +c
  for(let a=-6;a<=6;a++)for(let c=-6;c<=6;c++){const A=Math.abs(a),e=A===6||Math.abs(c)===6;q(a,0,c,e?STONE:BXWD+1);for(let y=1;y<=10;y++){const g=y<=3,fl=y===4||y===7&&0;let k=AIR;if(e){k=g?(hash(a,y,c+X)<.4?COBBLE:BXCO):fl?LOG:K;const w=c===6||c===-6?(A===3||a===0&&c<0||A===1&&y>4):(Math.abs(c)===3);if(w&&(y===2||y===6||y===9&&c===6))k=GLASS;if(c===6&&a===0&&y<3)k=AIR;if(c===6&&(a===0)&&(y===5||y===6))k=AIR}else if(fl)k=BXWD+1;q(a,y,c,k)}}
  // 屋頂：屋脊沿著 c 方向，前後出挑兩格
  for(let a=-8;a<=8;a++)for(let c=-8;c<=8;c++){const y=13-Math.floor(Math.abs(a)*.62);if(Math.abs(a)<=6&&Math.abs(c)===6)for(let k=10;k<y;k++)q(a,k,c,a===0&&k===11?GLASS:K);else if(Math.abs(a)<6&&Math.abs(c)<6)for(let k=9;k<y;k++)q(a,k,c,AIR);q(a,y,c,Math.abs(c)===8||Math.abs(a)===8?LOG:KWARA);if(rbnM(c,5)===0&&Math.abs(a)===4)q(a,y+1,c,COBBLE)}
  for(let y=11;y<=16;y++)q(3,y,-3,y>14?BRICK:STONE);// 陽台
  for(let a=-6;a<=6;a++){q(a,4,7,BXWD+9);q(a,5,8,AIR);q(a,4,8,BXWD+9);q(a,5,8,rbnM(a,2)?RWOOL:LEAVES)}for(const a of[-6,6]){q(a,5,7,FENCE);q(a,1,8,LOG);q(a,2,8,LOG);q(a,3,8,LOG)}q(0,3,3,LANTERN);q(0,8,0,LANTERN);q(-3,1,-5,FIREPL);q(-4,1,-5,BOOKSH);q(4,1,2,DTAB);q(3,1,2,BXWD+10,1);q(-4,1,3,BARREL);
  for(let i=0;i<4;i++){q(5,1+i,3-i,BXWD+10,f===0?3:f===1?0:f===2?2:1);for(let y=2+i;y<=Math.min(8,4+i);y++)q(5,y,3-i,AIR)}q(-4,5,-4,BED,0);q(-4,5,0,BXWD+9);}
RBNH.village=p=>{const C=[[-26,-14,0,.2,1],[2,-22,0,.6,0],[30,-16,0,.9,0],[-40,14,3,.4,0],[-14,24,2,.7,0],[16,26,2,.1,0],[42,12,1,.55,0],[-46,-34,0,.3,0],[52,-36,0,.8,0]];
  for(let x=-56;x<=56;x++)for(let z=-46;z<=36;z++)if(Math.hypot(x,z)<=62){const s=Math.abs(z-3-Math.sin(x/17)*3)<2.2||Math.abs(x)<2&&z<3&&z>-14||Math.hypot(x,z-3)<9;if(s){p(x,0,z,Math.hypot(x,z-3)<9?PALE:SANDSTONE);p(x,1,z,AIR)}}
  C.forEach(([x,z,f,h,full])=>rbnhChalet(p,x,z,f,h,full));
  // 廣場的木槽水泉、旗杆
  p.box(-3,1,1,3,1,4,BXWD+9);p.box(-2,1,2,2,1,3,WATER);p.box(0,1,1,0,3,1,LOG);p.box(7,1,-1,7,10,-1,LPOST);for(let y=0;y<5;y++)for(let a=0;a<5;a++)p(8+a,6+y,-1,a===2&&y>0&&y<4||y===2&&a>0&&a<4?BXCO:BXCO+4);
  // 教堂：白牆、尖塔 32
  const X=14,Z=-44;for(let x=-6;x<=6;x++)for(let z=-9;z<=9;z++){const A=Math.abs(x),e=A===6||Math.abs(z)===9;p(X+x,0,Z+z,(x+z)&1?PALE:BXCO+1);const h=8+Math.floor((6-A)*1.3);for(let y=1;y<h;y++)p(X+x,y,Z+z,e?(A===6&&rbnM(z,4)===2&&y>2&&y<6?rbnGl(x,y,z):z===9&&A<2&&y<4?AIR:BXCO):AIR);p(X+x,h,Z+z,KWARA)}
  for(let y=1;y<=18;y++)for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++){const e=Math.max(Math.abs(a),Math.abs(c))===2;p(X+a,y,Z+11+c,y<4&&a===0?AIR:e?(y>14&&y<17&&(a===0||c===0)?AIR:y===12&&c===2&&a===0?GOLDL:BXCO):AIR)}p.cone(X,19,Z+11,3,13,KWARA);p(X,16,Z+11,BELL);p(X,32,Z+11,GOLDL);for(let z=-5;z<=5;z+=2)for(const s of[-1,1])p.box(X+(s<0?-4:2),1,Z+z,X+(s<0?-2:4),1,Z+z,BXWD+10);p(X,1,Z-7,PALE);p(X,2,Z-7,CANDLE);for(const z of[-5,1,6])p(X,7,Z+z,LANTERN);
  // 柵欄和牛飼料槽、柴堆
  for(let x=-34;x<=-18;x++)p(x,1,-30,FENCE);for(let z=-30;z<=-22;z++){p(-35,1,z,FENCE)}p.box(-30,1,-27,-26,1,-27,TROUGH);p.box(24,1,-7,28,2,-7,LOG);p.box(-9,1,14,-6,2,14,LOG);p.chest(-30,1,-10,1,1);p.chest(-22,5,-18,0,2);p.chest(X+3,1,Z-7,5,1)};
const RBNHM=[
 {k:'village',n:'木屋山村',h:'瀑布下面的草地，九棟木屋和一座白色教堂',u:-130,w:-238,r:26,br:78,a:[0,9]},
 {k:'staub',n:'施陶河瀑布',h:'落差 297 公尺，沿著村子往北的小路走到崖腳',u:-150,w:-416,r:18,br:32,a:[10,20]},
 {k:'jung',n:'斯芬克斯觀景台',h:'峭壁下面有齒軌隧道，走進去搭升降光柱，出來就在雪地上',u:190,w:-540,g:RBNHG,r:26,s:24,br:142,lod:4,y:180,a:[0,138]},
 {k:'landw',n:'蘭德瓦薩高架橋',h:'高 65 公尺，六個石拱彎彎地接進岩壁，紅色列車停在橋上',u:430,w:-80,r:30,br:94,lod:2,a:[21,38]},
 {k:'zyt',n:'伯恩鐘塔',h:'拱廊大街的正中間，高 54.5 公尺',u:-110,w:64,r:14,br:46,lod:2,a:[12,0]},
 {k:'kapell',n:'卡貝爾橋與水塔',h:'205 公尺的木造廊橋，斜斜跨過河口',u:160,w:212,r:40,br:108,lod:2,a:[-70,-70]},
 {k:'chillon',n:'西庸城堡',h:'湖邊的岩島，110 乘 50 公尺，地下有拱頂地牢',u:-330,w:338,r:34,br:66,lod:2,a:[11,-46]}];
const rbnhT=thmAdd({k:'swiss1',real:1,H:352,n:'真實比例・瑞士',sn:'瑞士火車票',d:'1 格就是 1 公尺：廊橋、鐘塔大街、湖上城堡、高架橋和雪山觀景台',in:'抬頭看，那道瀑布真的有 297 公尺高',R:760,G:RBNHG,sp:[-95,-184,.45,.15],fr:[-88,-180],fb:BXCO+4,pad:4,col:rbnhCol,trees:rbnhTrees,marks:RBNHM.filter(m=>RBNH[m.k]),
 zone:(u,w)=>{if(rbnhBern(u,w))return'伯恩老城';if(rbnhLuz(u,w))return'琉森老城';const r=rbnhW(u,w);if(r>0)return w>rbnhLk(u)?'湖上':'河邊';const h=rbnhH(u,w);return h>170?'冰河':h>25?'山坡':w<-180&&u<100?'勞特布龍嫩山谷':'阿爾卑斯牧場'},
 loot:()=>[[EMERALD,3,8,.6],[GINGOT,2,6,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]],
 spawn(){rbnSpw(rbnhT,RBNHG,(u,w,b)=>rbnhBern(u,w)||rbnhLuz(u,w)?(Math.random()<.2?'rbndog':'villager'):b===GRASS?(Math.random()<.6?'cow':Math.random()<.5?'sheep':'rbndog'):null)},
 onStamp(n,N){if(n===N){achieve('rbnhall');if(survival())thmGive(DIAMOND,6);toast('瑞士走遍了！得到六顆鑽石',true)}},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},T=(c,...q)=>{g.fillStyle=c;g.beginPath();g.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=2)g.lineTo(q[i],q[i+1]);g.fill()};R('#8cc4f0',0,0,120,72);T('#7a828e',0,46,26,12,52,46);T('#f4f8fc',16,24,26,12,35,24);T('#6a727e',36,46,72,6,112,46);T('#f4f8fc',60,18,72,6,86,19);T('#7a828e',90,46,112,18,130,46);R('#6aa84a',0,44,120,28);R('#d8ecfa',46,20,2,26);for(let i=0;i<5;i++){R('#a8a49c',64+i*11,40,4,20)}R('#a8a49c',62,36,58,5);R('#c8282a',66,31,46,5);R('#5a3a24',12,46,22,12);T('#3a3a44',8,47,23,37,38,47);R('#fff',16,50,4,3);R('#fff',26,50,4,3);R('#3a6ab8',0,64,120,8)}});
for(const m of rbnhT.marks){m.nf=1;m.build=RBNH[m.k]}
ACHV.push(['rbnhall','阿爾卑斯火車旅行','在真實比例的瑞士，每個地標都到過']);
if(typeof rpFw!=='undefined')rpFw.set(rbnhT,rbnhFar);
