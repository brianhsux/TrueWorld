'use strict';
/* 真實比例：中國古都當年（dynas1 唐・北魏・北宋，dynas2 秦・元・明・清）。1 格 = 1 公尺，+w 是南。
   這些建築今天大多只剩地基：平面照考古和史料，地面以上多半是學者的復原，尺寸和來源寫在 NOTES.md。
   含元殿 大台頂 76.7×42.6、殿上地面離平地 14.94、面闊連副階 67　西市 南北 1031、東西 927、街寬 16
   虹橋 長約 21、寬約 8、拱頂離水 5　永寧寺塔 塔基 38.2 見方、九層、金盤下 134、連塔剎 147（高度有爭議） */
const RDYG=12,rdyR=BXCO+4,rdyW=BXCO,rdyN=BXCO+7,rdyK=KWARA,rdyMd=(a,n)=>((a%n)+n)%n;
const rdyLoot=()=>[[EMERALD,3,8,.6],[GINGOT,2,6,.5],[IINGOT,3,7,.5],[BREAD,2,4,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]];
/* 轉方向：r 0 朝南、1 朝東、2 朝北、3 朝西 */
function rdyV(p,U,Y,W,r=0){const q=(u,y,w,b,m)=>r===0?p(U+u,Y+y,W+w,b,m):r===1?p(U+w,Y+y,W-u,b,m):r===2?p(U-u,Y+y,W-w,b,m):p(U-w,Y+y,W+u,b,m);q.box=(a,b,c,d,e,f,k)=>{for(let y=b;y<=e;y++)for(let w=c;w<=f;w++)for(let u=a;u<=d;u++)q(u,y,w,typeof k==='function'?k(u,y,w):k)};return q}
const rdyLn=(p,a,b,k)=>{const n=Math.max(1,...a.map((v,i)=>Math.abs(b[i]-v)));for(let i=0;i<=n;i++)p(...a.map((v,j)=>Math.round(v+(b[j]-v)*i/n)),k)};
/* 夯土包磚的高台：往上微微內收，只做外皮和頂面 */
function rdyPlat(p,u0,w0,u1,w1,yb,yt,o={}){const k=o.k||BXCO+1;for(let y=yb+1;y<=yt;y++){const e=Math.floor((yt-y)/4),c=y===yt?STONE:(y-yb)%4===0?BXCO+2:k,a=u0-e,b=u1+e,f=w0-e,g=w1+e;for(let u=a;u<=b;u++){p(u,y,f,c);p(u,y,g,c)}for(let w=f;w<=g;w++){p(a,y,w,c);p(b,y,w,c)}}
  for(let u=u0+1;u<u1;u++)for(let w=w0+1;w<w1;w++)p(u,yt,w,(u+w)&1?SBRICK:o.f||BXCO+2);if(o.rail)for(let u=u0;u<=u1;u++)for(let w=w0;w<=w1;w++)if(u===u0||u===u1||w===w0||w===w1)p(u,yt+1,w,(u+w)%4===0?rdyR:BXWA+1)}
/* 台階：從高 yt 往 w+ 降到 yb，每步半格 */
function rdyStep(q,u0,u1,w,yt,yb,k=BXCO+1,sl=BXSL+9){const n=(yt-yb)*2;for(let i=1;i<=n;i++){const h=2*yt-i,f=h>>1,W=w+i-1;if(h<=2*yb)break;for(let u=u0;u<=u1;u++){for(let y=yb+1;y<=f;y++)q(u,y,W,k);if(h&1)q(u,f+1,W,sl);for(let y=f+(h&1)+1;y<=yt+3;y++)q(u,y,W,AIR)}for(const u of[u0-1,u1+1]){for(let y=yb+1;y<=f+1;y++)q(u,y,W,k)}}}
/* 殿堂：a×b 牆的半寬，po 副階（外廊），h 柱高；白牆紅柱、直櫺窗、斗拱、灰瓦綠邊。mono 就是單簷 */
function rdyHall(q,Y,o){const{a,b,h,xs}=o,po=o.po||0,A=a+po,B=b+po,C=o.c||rdyR,wl=o.wl||rdyW,X=new Set(xs.flatMap(x=>[x,-x])),Zs=new Set((o.zs||[b,Math.round(b/3)]).flatMap(x=>[x,-x])),D=o.doors||[0],dw=o.dw||1,up=o.up||0,ov=o.ov==null?4:o.ov;if(po){X.add(A).add(-A);Zs.add(B).add(-B)}
  for(let u=-A;u<=A;u++)for(let w=-B;w<=B;w++){const U=Math.abs(u),V=Math.abs(w),wall=U===a&&V<=b||V===b&&U<=a,col=U===a||U===A?(V===b||V===B||Zs.has(w)):X.has(u),pc=po&&(U===A||V===B)&&col;q(u,Y,w,o.fl||((u+w)&1?SBRICK:BXCO+2));
    for(let y=1;y<=h+up+2;y++){let c=AIR;if(wall){const l=V===b?u:w,dr=(w===b||o.back&&w===-b)&&V===b&&D.some(d=>Math.abs(u-d)<=dw),sd=o.side&&U===a&&Math.abs(w-(o.sw||0))<=1;if(y>h)c=y===h+up+1?C:y===h+up+2?(l&1?C:rdyW):y===h+1?C:up?(col?C:y===h+up?C:wl):C;else if(o.open&&w===b)c=col?C:y===h?C:AIR;else if(dr||sd)c=y<=Math.min(3,h-1)?AIR:C;else if(col||y===h)c=C;else if(w===b&&y>1&&y<h-1)c=l&1?SHOJI:C;else c=y===1?C:wl}else if(pc&&y<=h)c=C;else if(po&&(U===A||V===B)&&y===h)c=C;q(u,Y+y,w,c)}
    if(o.in&&!wall&&U<a&&V<b&&X.has(u)&&o.in.includes(V))for(let y=1;y<=h+up+1;y++)q(u,Y+y,w,C)}
  const R=o.rf||{},K={k:rdyK,ed:o.ed||rdyN,r:o.ed||rdyN,un:C,pw:1.25,...R};if(po){rcbRoof(q,Y+h+1,A+ov,B+ov,o.sk||3,{...K,g:null,pyr:0,ia:a,ib:b,pw:1.1,lift:1});for(let u=-A;u<=A;u++)for(const w of[-B,B])if(u&1)q(u,Y+h+1,w,C)}
  const y0=Y+h+up+2;for(let u=-a+1;u<a;u++)for(let w=-b+1;w<b;w++)q(u,y0,w,(u%5===0||w%5===0)?C:PLANKS);rcbRoof(q,y0,a+ov,b+ov,o.rh||Math.round(b*.8)+2,K);
  if(o.chi){const m=R.g!=null?R.g:a+ov-(R.ra||b+ov),t=y0+(o.rh||Math.round(b*.8)+2)+1;for(const s of[-1,1]){q.box(Math.min(s*m,s*(m+1)),t,0,Math.max(s*m,s*(m+1)),t+1,0,rdyN);q(s*(m+1),t+2,0,rdyN);q(s*m,t+2,0,rdyN);q(s*m,t+3,0,rdyN)}}
  for(const x of o.lamp||[0])for(const w of b>6?[-3,3]:[0]){const t=Math.min(h+up-1,5);for(let y=t+1;y<=h+up+1;y++)q(x,Y+y,w,CHAIN);q(x,Y+t,w,LANTERN)}return y0}
/* 店鋪一柱：l 沿街、d 進深（-1 屋簷、0 店面、D 後牆），一間寬 5～9 公尺；goods 決定賣什麼 */
function rdyShop(G,l,d,D,sd,song,set){const i=Math.floor(l/14),s=5+Math.floor(hash(i,sd,3)*5),m=l-i*14,A=m<s,t=A?m:m-s,L=A?s:14-s,id=hash(i,sd,A?11:17),g=Math.floor(id*9),W=song?BXWD+9:rdyW,C=song?BXWD+8:rdyR,H=id>.55?5:4,R=G+H+Math.round(Math.min(d+1,D+1-d)*.65);
  if(d>=0)set(G,d?PLANKS:SBRICK);const end=t===0;
  if(end&&d>=0){for(let y=G+1;y<R;y++)set(y,d===0||d===D||y===G+H?C:W)}else if(d===D){for(let y=G+1;y<R;y++)set(y,y===G+H?C:y===G+2&&t%2?SHOJI:W)}
  else if(d===0){set(G+H,C);if(H>4)set(G+H-1,t%2?C:AIR);if(t<=L-3)set(G+1,g===5?BARREL:t%2?STALL:BXWD+9)}
  else if(d===D-1){const k=[RWOOL+Math.floor(hash(l,2,sd)*3),TERRA+Math.floor(hash(l,2,sd)*4),WHEAT0+3,BXWD+1,t&1?GOLDL:BXCO+7,BARREL,BOOKSH,IRONBLK,BXCO+7][g];set(G+1,k===WHEAT0+3?BARREL:k);if(g<2||g===6||g===3)set(G+2,g===3?FPOT:k)}
  else if(d===D>>1&&t===L>>1)set(G+H-1,LANTERN);else if(d===2&&t===2&&g===0)set(G+1,CARPET+Math.floor(id*63)%4);
  if(d===-1&&t===1){set(G+H-1,RWOOL+[0,2,1,3][Math.floor(id*36)%4]);set(G+H-2,RWOOL+[0,2,1,3][Math.floor(id*36)%4])}
  if(d===-1&&t===L-1&&id>.4)set(G+H-1,TWLAN);set(R,song&&id<.18?SANDSTONE:rdyK);if((d===D>>1)&&end)set(R+1,rdyK)}
const rdyTr=(put,u,g,w,H,r,L,V)=>{for(let y=1;y<=H;y++)put(u,g+y,w,L,1);for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)for(let y=-1;y<=r;y++)if(i*i+j*j+y*y*1.5<r*r+1)put(u+i,g+H+y,w+j,V)};
const rdyLan=(p,u,w)=>{p.box(u,1,w,u,3,w,BXWD+8);p(u,4,w,CHOJI)};
/* 漕船：S 是船長的一半，船頭朝 -w；mast 0 把桅桿放倒 */
function rdyBoat(q,S,B,mast,Y){for(let w=-S;w<=S;w++){const e=Math.abs(w)/S,b=Math.round(B*(w<0?1-e**3*.75:1-e**4*.35)),up=e>.75?1:0;for(let u=-b;u<=b;u++){const x=Math.abs(u)===b;q(u,Y,w,BXWD+8);q(u,Y+1,w,x?BXWD+8:PLANKS);for(let y=2;y<=5;y++)q(u,Y+y,w,AIR);if(x||Math.abs(w)===S){q(u,Y+2,w,BXWD+9);if(up)q(u,Y+3,w,BXWD+8)}}}
  const c0=-Math.round(S*.35),c1=Math.round(S*.7),r=B-1;for(let w=c0;w<=c1;w++)for(let u=-r;u<=r;u++){const x=Math.abs(u)===r;for(let y=2;y<=3;y++)q(u,Y+y,w,(w===c0||w===c1)&&u?BXWD+9:x?(w%3?SHOJI:BXWD+8):AIR);q(u,Y+4+(Math.abs(u)<r-1?1:0),w,(w&1)?SANDSTONE:BXWD+9)}q(0,Y+4,c0+3,LANTERN);
  q.box(-1,Y+2,-S+3,1,Y+2,-S+5,BARREL);const m=c0-2;if(mast)for(let y=2;y<=mast;y++)q(0,Y+y,m,BXWD+8);else for(let i=0;i<S;i++)q(0,Y+6,m+i,BXWD+8);q.box(0,Y-1,S+1,0,Y+3,S+1,BXWD+8)}
/* ======== dynas1 的位置 ======== */
const RDYH=[300,-330],RDYM=[-520,0],RDYP=[300,330],RDYB=680,RDYC=500,rdyIn=(u,w,a,b,c,d)=>u>=a&&u<=b&&w>=c&&w<=d;
/* 西市裡面：x、z 離中心的距離。圍牆、沿牆街 14、井字街 16、九個街區 */
function rdyMk(x,z){const X=Math.abs(x),Z=Math.abs(z);if(X>=460||Z>=512)return X>463||Z>515?'out':(X>=460&&Math.abs(Z-168)<=5||Z>=512&&Math.abs(X-151)<=5)?'gate':'wall';if(X>=446||Z>=498)return'per';const a=X>=144&&X<=159,b=Z>=161&&Z<=176;if(a&&b)return'x';if(a)return'ns';if(b)return'ew';if(rdyIn(x,z,23,95,106,160))return'off';if(rdyIn(x,z,178,204,180,196))return'inn';return'blk'}
function rdyZone(u,w){if(u<=-56)return u<-984||Math.abs(w)>516?'field':'mkt';
  if(u<=-34&&Math.abs(w)<=520)return'road';if(Math.abs(w)<=9&&u<491&&u>-34)return'road';
  if(rdyIn(u,w,RDYH[0]-130,RDYH[0]+130,RDYH[1]-70,RDYH[1]+230))return'pal';if(Math.abs(u-300)<=12&&w>-100&&w<180)return'road';
  if(Math.abs(u-RDYP[0])<=106&&Math.abs(w-RDYP[1])<=150)return'tem';
  const x=u-RDYB;if(Math.abs(x)<=14&&!(Math.abs(w)<=9&&Math.abs(x)>=12))return'river';if(Math.abs(w)<=9&&u>=491&&u<800)return'street';if(u>=491&&u<=508&&Math.abs(w)<=330)return Math.abs(w)<=9?'gateb':'cwall';
  if(u>=430&&u<=800&&Math.abs(w)<=64)return rdyIn(u,w,632,662,10,34)?'inn2':rdyIn(u,w,438,472,-40,-10)?'inn1':'song';
  if(u>-34&&u<180&&Math.abs(w)>=14&&Math.abs(w)<470)return'ward';return'field'}
/* 坊裡的宅院：40×40 一戶，夯土圍牆，正房在北 */
function rdyWard(u,w,set){const G=RDYG,cu=Math.floor(u/44),cw=Math.floor(w/44),x=rdyMd(u,44)-4,z=rdyMd(w,44)-4,v=hash(cu,9,cw);if(x<0||z<0){set(G,hash(u,1,w)<.2?DIRT:SANDSTONE);return}set(G,GRASS);
  const hs=(a,b,L,D,H,f)=>{const S=Math.min(b,D-b),y=H+Math.round((S+1)*.7);if(a<0||a>L||b<0||b>D)return false;set(G,PLANKS);const e=a===0||a===L,g=b===0||b===D;if(e||g)for(let k=1;k<y;k++)set(G+k,k===H||(e&&g)||a%5===0&&g?rdyR:b===f&&Math.abs(a-(L>>1))<=1&&k<=3?AIR:b===f&&k>1?SHOJI:rdyW);else if(a===L>>1&&b===D>>1)set(G+H-1,LANTERN);set(G+y,rdyK);return true};
  if(x===0||x===39||z===0||z===39){if(z===39&&Math.abs(x-19)<2)return;for(let k=1;k<=3;k++)set(G+k,SANDSTONE);set(G+4,rdyK);return}
  if(hs(x-10,z-4,18,8,5,8))return;if(hs(z-16,x-3,14,6,4,6))return;if(v<.6&&hs(z-16,36-x,14,6,4,6))return;if(Math.abs(x-19)<=1&&z>12){set(G,SBRICK);return}if(z>30&&x>4&&x<14)set(G+1,WHEAT0+2);else if(hash(u,3,w)<.05)set(G+1,hash(u,4,w)<.5?TALLGRASS:FLOWER_Y)}
function rdyMkCol(u,w,set){const G=RDYG,x=u-RDYM[0],z=w-RDYM[1],k=rdyMk(x,z),X=Math.abs(x),Z=Math.abs(z),v=hash(u,1,w);
  if(k==='wall'){set(G,DIRT);const e=Math.min(X>=460?Math.min(X-460,463-X):9,Z>=512?Math.min(Z-512,515-Z):9);for(let y=1;y<=(e?5:4);y++)set(G+y,y===5?rdyK:y%2?SANDSTONE:CSAND);if(!e)set(G+5,rdyK);return}
  if(k==='out'){set(G,GRASS);return}
  const di=(a,t)=>{/* 街兩邊的水溝，每隔一段架石板 */if(rdyMd(t,16)<4){set(G,STONE);return}set(G,AIR);set(G-1,PLANKS)};
  if(k==='blk'){const X0=x<-143?-445:x>143?160:-143,Z0=z<-160?-497:z>160?177:-160,a=x-X0,b=z-Z0,r=Math.floor(b/26),m=b-r*26,wd=x<-143||x>143?286:287;if(r>=12||m<4||rdyMd(a,97)<4){set(G,v<.12?DIRT:SANDSTONE);if(r>=12&&b===316&&rdyMd(a,9)===5)set(G+1,TALLGRASS);return}if(a>=wd-4){set(G,SANDSTONE);return}const sd=(X0+500)*7+Z0+r*40+Math.floor(a/97)*3;if(m===4){set(G,SBRICK);rdyShop(G,rdyMd(a,97)-4,-1,9,sd,0,set);return}if(m===25){set(G,SBRICK);rdyShop(G,rdyMd(a,97)-4,-1,9,sd+1,0,set);return}rdyShop(G,rdyMd(a,97)-4,m<15?m-5:24-m,9,m<15?sd:sd+1,0,set);return}
  if(k==='ns'&&(X===146||X===157))return di(X,z);if(k==='ew'&&(Z===163||Z===174))return di(Z,x);
  if(k==='off'||k==='inn'){set(G,SBRICK);return}
  const c=k==='ns'?X-151.5:k==='ew'?Z-168.5:9;set(G,Math.abs(Math.abs(c)-1.5)<.6||v<.1?DIRT:SANDSTONE)}
function rdyCol(u,w,set){const G=RDYG,z=rdyZone(u,w),v=hash(u,5,w);set(0,BEDROCK);for(let y=1;y<G;y++)set(y,y>G-3?DIRT:STONE);
  if(z==='mkt')return rdyMkCol(u,w,set);if(z==='ward')return rdyWard(u,w,set);
  if(z==='road'){set(G,v<.12?DIRT:SANDSTONE);return}
  if(z==='pal'){const x=Math.abs(u-RDYH[0]),y=w-RDYH[1];set(G,x<=9||y>110?((u>>1)+(w>>1)&1?SBRICK:BXCO+1):x<110?SBRICK:GRASS);if(x>112&&v<.04&&y<100)set(G+1,TALLGRASS);return}
  if(z==='tem'){const x=u-RDYP[0],y=w-RDYP[1],X=Math.abs(x),Y=Math.abs(y);if(X>=105||Y>=149){if(X<=22&&y>0||Y>=149&&X<=6||X>=105&&Y<=5){set(G,SBRICK);return}for(let k=1;k<=4;k++)set(G+k,k===4?rdyK:X===105||Y===149?rdyW:BXCO+4);set(G,STONE);return}set(G,X<=5||Y<=5||X<=52&&Y<=52?((x+y)&1?SBRICK:BXCO+2):GRASS);if(X>54&&Y>8&&v<.05)set(G+1,v<.02?FLOWER_Y:TALLGRASS);return}
  if(z==='river'){const x=u-RDYB,X=Math.abs(x);if(X===14){const m=rdyMd(w,60);if(Math.abs(w)>20&&m<8){const h=m>>1;for(let y=G-h+(m&1?0:1);y<=G;y++)set(y,AIR);set(G-h-1+(m&1?0:1),STONE);if(m&1)set(G-h,BXSL);return}set(G,STONE);return}for(let y=G-7;y<=G-3;y++)set(y,WATER);set(G-8,SAND);for(let y=G-2;y<=G;y++)set(y,AIR);return}
  if(z==='cwall'){const x=u-499.5,W=Math.abs(w);if(rdyIn(u,W,491,492,24,48)&&u===491){}for(let y=1;y<=12;y++){if(Math.abs(x)>8.5-(y>>2))break;set(G+y,y%3?SANDSTONE:CSAND)}if(Math.abs(x)<=5){set(G+12,GRASS);if(rdyMd(w,14)===0&&Math.abs(x)<.6)set(G+13,LPOST)}return}
  if(z==='street'||z==='gateb'){set(G,Math.abs(Math.abs(w)-2)<.5||v<.1?DIRT:SANDSTONE);return}
  if(z==='inn1'||z==='inn2'){set(G,SBRICK);return}
  if(z==='song'){const W=Math.abs(w),s=w<0?1:2,x=u-RDYB,bk=Math.abs(x)<24;if(bk){set(G,v<.15?DIRT:GRASS);return}const l=u-(u<491?430:u<RDYB?509:704),L=u<491?60:u<RDYB?146:96;if(l<0||l>=L-3||l%70>=66){set(G,SANDSTONE);return}const a=l%70,m=W-10;if(m<0){set(G,SANDSTONE);return}if(m<=10)return void(m||set(G,SBRICK),rdyShop(G,a,m-1,9,s*50+(l/70|0)+(u<491?9:u<RDYB?0:20),1,set));if(m>=26&&m<=36){rdyShop(G,a,35-m,9,s*60+(l/70|0)+(u<491?9:0),1,set);return}set(G,v<.3?DIRT:GRASS);if(m>14&&m<22&&v>.6)set(G+1,WHEAT0+2);return}
  const x=rdyMd(u,24),y=rdyMd(w,32),q=hash(Math.floor(u/24),2,Math.floor(w/32));if(x<2||y<2){set(G,x===0||y===0?SANDSTONE:GRASS);return}if(q<.55){set(G,DIRT);set(G+1,WHEAT0+3)}else{set(G,GRASS);if(v<.12)set(G+1,v<.1?TALLGRASS:FLOWER_R)}}
function rdyTrees(u,w,put){const z=rdyZone(u,w),G=RDYG,q=hash(u,7,w);
  if(z==='mkt'){const x=u-RDYM[0],y=w-RDYM[1],k=rdyMk(x,y),X=Math.abs(x),Y=Math.abs(y);if(k==='ns'&&(X===145||X===158)&&rdyMd(y,16)===2||k==='ew'&&(Y===162||Y===175)&&rdyMd(x,16)===2)rdyTr(put,u,G,w,6,2,LOG,LEAVES);return}
  if(z==='road'){if(Math.abs(w)===9&&rdyMd(u,12)===0&&Math.abs(u-300)>16&&u>-30&&u<430||Math.abs(u-300)===12&&rdyMd(w,12)===0&&Math.abs(w)>14&&Math.abs(w)<170)rdyTr(put,u,G,w,6,3,LOG,LEAVES);return}
  if(z==='tem'){const x=Math.abs(u-RDYP[0]),y=w-RDYP[1];if(x>58&&x<100&&Math.abs(y)>12&&rdyMd(u,9)===4&&rdyMd(w,11)===5&&Math.abs(y)<142){const H=8+(q*4|0);for(let k=1;k<=H;k++)put(u,G+k,w,LOG,1);for(let k=2;k<=H+3;k++){const r=k>H?1:2;for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)if(Math.abs(i)+Math.abs(j)<=r)put(u+i,G+k,w+j,PINE)}}return}
  if(z==='pal'){const x=Math.abs(u-RDYH[0]);if(x>116&&x<126&&rdyMd(w,10)===3&&rdyMd(u,8)===2)rdyTr(put,u,G,w,7,3,LOG,LEAVES);return}
  if(z==='ward'){if(rdyMd(u,44)-4===33&&rdyMd(w,44)-4===10)rdyTr(put,u,G,w,5,3,LOG,q<.4?PINKLEAF:LEAVES);return}
  if((z==='song'||z==='field')&&Math.abs(Math.abs(u-RDYB)-18)<1&&rdyMd(w,9)===4&&Math.abs(w)>16){/* 汴河岸的柳樹 */if(u!==RDYB-18&&u!==RDYB+18)return;for(let k=1;k<=5;k++)put(u,G+k,w,LOG,1);for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const d=Math.hypot(i,j);if(d>3.2)continue;put(u+i,G+7-(d>2?1:0),w+j,LEAVES);put(u+i,G+6-(d>2?1:0),w+j,LEAVES);if(d>2&&hash(u+i,8,w+j)<.6)for(let k=2+((q*9+i)&1);k<=5;k++)put(u+i,G+k,w+j,LEAVES)}return}
  if(z==='field'&&rdyMd(u,24)===1&&rdyMd(w,32)===1&&q<.7)rdyTr(put,u,G,w,5,3,LOG,LEAVES)}
/* ======== dynas1 的建築 ======== */
const RDYBD={
  /* 含元殿：三層大台、主殿、東西飛廊、鐘鼓樓、翔鸞閣和棲鳳閣、兩條龍尾道 */
  hanyuan(p){rdyPlat(p,-56,-26,56,33,0,6,{rail:1});rdyPlat(p,-45,-23,45,27,6,9,{rail:1});rdyPlat(p,-38,-21,38,21,9,13,{rail:1});
    for(const s of[-1,1]){const n=s<0?[-57,-38]:[38,57];rdyPlat(p,n[0],-3,n[1],3,0,13);const c=s*68;rdyPlat(p,c-11,-8,c+11,8,0,13,{rail:1});rdyPlat(p,s*72-3,8,s*72+3,27,0,13,{rail:1});rdyPlat(p,s*72-9,26,s*72+9,50,0,13,{rail:1});
      p.box(s*72-2,14,8,s*72+2,16,8,AIR);p.box(s*72-2,14,26,s*72+2,16,27,AIR);p.box(Math.min(s*57,s*56),14,-2,Math.max(s*57,s*56),16,2,AIR);p.box(s*38,14,-2,s*38,16,2,AIR);
      // 飛廊：一面牆、一面開敞的列柱
      rdyHall(rdyV(p,s*48,0,0),13,{a:9,b:2,h:4,xs:[1,5,9],zs:[2],open:1,ov:2,rh:3,rf:{g:9},side:1,lamp:[-5,5]});rdyHall(rdyV(p,s*72,0,17,s<0?1:3),13,{a:9,b:2,h:4,xs:[1,5,9],zs:[2],open:1,ov:2,rh:3,rf:{g:9},side:1,lamp:[-5,5]});
      // 鐘樓、鼓樓：兩層歇山
      rcbTow(rdyV(p,c,0,0),13,[{a:9,b:6,h:5,s:2,ov:3},{a:7,b:4,h:4,ov:4}],{k:rdyK,r:rdyN,c:rdyR,wall:rdyW,lt:SHOJI,rh:6,roof:{g:7,ra:4,ed:rdyN,gb:rdyR},un:rdyR,fl:SBRICK});p.box(c-10,14,-1,c-8,16,1,AIR);p.box(c+8,14,-1,c+10,16,1,AIR);p.box(s*72-1,14,5,s*72+1,16,8,AIR);if(s<0){p.box(c-2,14,-3,c+2,14,-1,BXWD+9);for(let a=-2;a<=2;a++)for(let b=0;b<=4;b++)if(Math.hypot(a,b-2)<2.6)p(c+a,15+b,-2,Math.hypot(a,b-2)>1.7?rdyR:SANDSTONE)}else{p(c,18,-2,CHAIN);p(c,17,-2,BELL)}
      // 翔鸞閣（東）、棲鳳閣（西）
      rcbTow(rdyV(p,s*72,0,39),13,[{a:7,b:5,h:5,s:2,ov:3,g:1},{a:6,b:4,h:5,ov:4,g:1}],{k:rdyK,r:rdyN,c:rdyR,wall:rdyW,lt:SHOJI,rh:6,roof:{g:6,ra:4,ed:rdyN,gb:rdyR},un:rdyR,fl:SBRICK});for(const w of[36,42]){}p.box(s*72-1,14,34,s*72+1,16,37,AIR);p.box(s*72+4,14,37,s*72+4,24,37,GLIFT);p.box(s*72+3,21,37,s*72+3,23,38,AIR);
      // 龍尾道：從廣場七折上到大台，一段斜一段平
      let y2=26,w=22;for(let k=0;k<7;k++){const n=k<5?4:3;for(let i=0;i<5+n;i++,w++){if(i>=5)y2--;const f=y2>>1;for(let a=32;a<=37;a++){const u=s*a;for(let y=0;y<=f;y++)p(u,y,w,y===f&&!(y2&1)?((a+w)&1?BXCO+1:SBRICK):BXCO+1);if(y2&1)p(u,f+1,w,BXSL+9);for(let y=f+1+(y2&1);y<=f+5;y++)p(u,y,w,AIR)}for(const a of[31,38]){for(let y=0;y<=f+1;y++)p(s*a,y,w,y===f+1&&w%4?BXWA+1:BXCO+1);if(w%4===0)p(s*a,f+2,w,rdyR)}}}p.box(Math.min(s*32,s*37),14,21,Math.max(s*32,s*37),17,22,AIR)}
    rdyPlat(p,-34,-15,34,15,13,15);for(const u of[-19,0,19])rdyStep(rdyV(p,0,0,0),u-3,u+3,16,15,13);
    rdyHall(rdyV(p,0,0,0),15,{a:29,b:10,po:4,h:6,up:7,xs:[3,8,13,19,24,29],zs:[10,5],in:[5],doors:[0,-11,11,-22,22],dw:2,back:1,side:1,sk:3,ov:4,rh:11,chi:1,rf:{ra:16},lamp:[-21,-10,10,21],fl:0});
    p.box(-30,15,-1,-29,15,1,SBRICK);
    // 御座、屏風和香爐
    const q=rdyV(p,0,15,-6);q.box(-6,1,-2,6,1,2,BXCO+12);q.box(-5,2,-2,5,2,1,BXWD+9);q.box(-5,3,-2,5,6,-2,(u,y)=>y===6||Math.abs(u)===5?GOLDL:(u+y)&1?rdyN:BXCO+9);q.box(-1,3,-1,1,3,0,GOLDL);q.box(-1,4,-1,1,4,-1,rdyR);for(const u of[-8,8]){q(u,1,3,CU1);q(u,2,3,CAMPFIRE)}for(let w=1;w<=16;w++)for(let u=-1;u<=1;u++)if(w<16)q(u,1,w-(w>2?0:-2),CARPET+1);p.chest(4,18,-6,5,2);p.chest(72,14,36,5,1);
    // 殿前的儀仗旗
    for(const s of[-1,1])for(let w=70;w<=108;w+=8)for(const u of[14,22]){p.box(s*u,1,w,s*u,8,w,BXWD+8);p.box(s*u,5,w+1,s*u,8,w+2,[rdyR,BXCO+6,BXCO+9,rdyN][(w>>3)&3])}},
  /* 西市中央：市署（鼓樓）、十字街口的酒樓、駱駝商隊的貨 */
  market(p0){const O=-92;let p=(u,y,w,b,m)=>p0(u,y,w-6,b,m);p.box=(a,b,c,d,e,f,k)=>p0.box(a,b,c-6,d,e,f-6,k);p.chest=(u,y,w,f,l)=>p0.chest(u,y,w-6,f,l);
    p.box(O-34,1,-54,O+34,3,-54,SANDSTONE);p.box(O-34,1,-4,O+34,3,-4,SANDSTONE);for(const u of[O-34,O+34])p.box(u,1,-54,u,3,-4,SANDSTONE);for(let u=O-34;u<=O+34;u++)for(const w of[-54,-4])p(u,4,w,rdyK);for(let w=-54;w<=-4;w++)for(const u of[O-34,O+34])p(u,4,w,rdyK);
    p.box(O-2,1,-4,O+2,4,-4,AIR);rcbTow(rdyV(p,O,0,-8),0,[{a:8,b:4,h:5,s:2,ov:2},{a:6,b:3,h:4,ov:3,g:1}],{k:rdyK,c:rdyR,wall:rdyW,lt:SHOJI,rh:5,roof:{g:5,ra:4,gb:rdyR},un:rdyR,fl:SBRICK});p.box(O-1,1,-12,O+1,3,-12,AIR);p.box(O+5,1,-10,O+5,8,-10,GLIFT);p(O+5,9,-10,AIR);p.box(O+3,8,-11,O+4,10,-10,AIR);for(let a=-1;a<=1;a++)for(let b=0;b<=2;b++)p(O+a,8+b,-9,a&&b!==1?rdyR:SANDSTONE);
    rdyPlat(p,O-15,-42,O+15,-26,0,1);rdyHall(rdyV(p,O,0,-34),1,{a:12,b:6,h:5,xs:[2,7,12],zs:[6,2],doors:[0,-5,5],back:1,rh:7,chi:1,rf:{g:10,ra:6},ed:rdyK,lamp:[-6,6],in:[2]});for(const u of[-2,2])rdyStep(rdyV(p,O,0,0),-2,2,-25,1,0);p.box(O-3,2,-38,O+3,2,-38,BXWD+9);p.box(O-2,3,-38,O-2,3,-38,BOOKSH);p.chest(O,2,-39,5,2);
    for(const s of[-1,1])rdyHall(rdyV(p,O+s*27,0,-32,s<0?1:3),0,{a:9,b:3,h:4,xs:[1,5,9],zs:[3],rh:4,rf:{g:9},ed:rdyK,ov:2});
    // 胡姬酒樓：兩層，面向十字街口
    p=p0;const C=40;rcbTow(rdyV(p,C,0,20),0,[{a:12,b:7,h:5,s:2,ov:2},{a:10,b:5,h:4,ov:3,g:1}],{k:rdyK,c:rdyR,wall:rdyW,lt:SHOJI,rh:5,roof:{g:9,ra:4,gb:rdyR},un:rdyR,fl:PLANKS});p.box(C-1,1,13,C+1,3,13,AIR);p.box(C+7,1,17,C+7,8,17,GLIFT);p.box(C+5,8,17,C+6,10,18,AIR);p.box(C+7,9,17,C+7,10,17,AIR);for(let u=-8;u<=6;u+=4)for(const w of[17,23]){p(C+u,1,w,DTAB);p(C+u+1,1,w,BXWD+11)}p.box(C-10,1,25,C-3,1,25,BARREL);p.chest(C-4,8,20,5,1);p.box(C-3,0,10,C+3,0,13,SBRICK);
    // 街口：水井、駱駝卸下來的貨、地毯攤、旗幟
    p.box(5,1,9,7,1,11,STONE);p(6,1,10,WATER);p(6,0,10,WATER);p.box(5,2,10,5,4,10,BXWD+8);p.box(7,2,10,7,4,10,BXWD+8);p.box(5,4,10,7,4,10,BXWD+8);
    for(let i=0;i<9;i++){const u=-26+i*6;for(const w of[-3,4]){p.box(u,1,w,u+2,1,w,i&1?STALL:BARREL);for(const x of[u-1,u+3])p.box(x,1,w,x,3,w,BXWD+8);}}
    for(let i=0;i<9;i++){const u=-26+i*6;for(const w of[-3,4])for(let a=-1;a<=3;a++)for(let b=-1;b<=1;b++)p(u+a,4,w+b,(a&1)?rdyW:[RWOOL,RWOOL+1,RWOOL+2,RWOOL+3][i&3])}
    p.chest(12,1,0,5,1)},
  /* 永寧寺塔：九層木塔，中間是土坯塔心；金盤下 134 公尺，塔剎頂 147 公尺 */
  yongning(p){rdyPlat(p,-19,-19,19,19,0,2,{rail:1});for(let r=0;r<4;r++){const q=rdyV(p,0,0,0,r);q.box(-3,3,18,3,5,19,AIR);rdyStep(q,-3,3,20,2,0);for(const s of[-1,1]){q.box(s*4,1,24,s*4,2,24,BXCO+1);q(s*4,3,24,STONE)}}
    const R=[15,14,14,13,12,12,11,10,10],Hs=[10,9,9,8,7,7,6,6,5],K=[9,9,8,8,7,6,0,0,0];let Y=2;
    R.forEach((r,i)=>{const h=Hs[i],k=K[i],bay=l=>Math.min(8,Math.floor((l+r)*9/(2*r+1))),cl=l=>l===-r||l===r||bay(l)!==bay(l-1);
      for(let u=-r-2;u<=r+2;u++)for(let w=-r-2;w<=r+2;w++){const U=Math.abs(u),V=Math.abs(w),m=Math.max(U,V);if(!u&&!w)continue;if(i||m<=r)p(u,Y,w,m>r?PLANKS:(u%4===0||w%4===0)?BXWD+9:PLANKS);if(i&&m===r+2)p(u,Y+1,w,(u+w)%4===0?rdyR:BXWD+12);
        if(m===r){const l=V===r?u:w,b=bay(l),c=cl(l),dr=b===1||b===4||b===7;for(let y=1;y<=h+7;y++){let x;if(y<=h)x=c||y>=h-1?rdyR:dr?(b===4&&y<=(i?3:5)?AIR:y>Math.min(6,h-2)?rdyW:y%2&&(l&1)?GOLDL:rdyR):y===1||y>Math.min(6,h-2)?rdyW:(l&1)?rdyN:SHOJI;else x=y<=h+2?((l+y)&1?rdyR:BXCO+6):y>=h+6?((l&1)?rdyR:rdyW):rdyR;if(y<h+7||i<8)p(u,Y+y,w,x)}}
        else if(m<r){for(let y=1;y<=Math.min(h,5);y++)p(u,Y+y,w,AIR);if(k&&m===k){const l=V===k?u:w;for(let y=1;y<=h;y++){const n=Math.abs(l)<=2&&y>=2&&y<=6-(Math.abs(l)>1?1:0);p(u,Y+y,w,n?BXCO+6:y===1||y===h?rdyR:SANDSTONE)}}if(m===r-1||m<r&&m>k)p(u,Y+h+1,w,(u+w)%3===0?rdyR:BXWD+9)}}
      // 塔心四面的佛龕，一尊小金佛；北面留通道進到中央的升降光柱
      if(k){for(let s=0;s<4;s++){const q=rdyV(p,0,Y,0,s);if(s===2)continue;for(let a=-1;a<=1;a++)q(a,2,k+1,BXCO+12),q(a,1,k+1,BXCO+12);q.box(-1,3,k+1,1,3,k+1,GOLDL);q(0,4,k+1,GOLDL);q(0,5,k+1,GOLDL);for(const a of[-5,0,5]){for(let y=a?6:7;y<=h;y++)q(a,y,k+2,CHAIN);if(h>6||a)q(a,a?5:6,k+2,LANTERN)}}p.box(-1,Y+1,-k,1,Y+3,-1,AIR);p.box(-1,Y+4,-k,1,Y+4,-1,SANDSTONE);for(let z=-k;z<=-1;z++)for(const u of[-2,2])p.box(u,Y+1,z,u,Y+3,z,SANDSTONE);p(1,Y+1,-k+2,LANTERN)}
      else{for(const a of[-3,3])for(const b of[-3,3])p.box(a,Y+1,b,a,Y+h,b,rdyR);for(const a of[-6,6])for(const b of[-6,6]){p(a,Y+h,b,CHAIN);p(a,Y+h-1,b,LANTERN)}}
      if(i<8){rcbRoof(rdyV(p,0,0,0),Y+h+2,r+5,r+5,3,{k:rdyK,ed:rdyK,r:rdyK,un:rdyR,ia:r,ib:r,pw:1.1,lift:1});for(const a of[-1,1])for(const b of[-1,1]){p(a*(r+5),Y+h+1,b*(r+5),GOLDL);p(a*(r+4),Y+h+1,b*(r+4),CHAIN)}Y+=h+7}
      else{const y=Y+h+2;rcbRoof(rdyV(p,0,0,0),y,r+5,r+5,8,{k:rdyK,ed:rdyK,r:rdyK,un:rdyR,ra:r+5,pw:1.35});Y=y+8}});
    // 塔剎：剎柱、金盤、寶瓶，四條鐵鏈連到屋角
    p.box(-2,Y,-2,2,Y+1,2,BXCO+1);const T=147;for(let y=Y+2;y<=T;y++)p(0,y,0,GOLDL);for(let y=Y+3,i=0;y<T-3;y+=2,i++){const d=2.6-i*.3;p.disc(0,y,0,d,GOLDL,d-1.4)}p.box(-1,T-2,-1,1,T-1,1,GOLDL);p(0,T,0,GOLDL);for(const a of[-1,1])for(const b of[-1,1]){rdyLn(p,[a,T-4,b],[a*13,Y-7,b*13],CHAIN);p(a*7,Math.round((T-4+Y-7)/2)-1,b*7,GOLDL)}
    for(let y=3;y<=122;y++)p(0,y,0,GLIFT);
    {let y=2;Hs.forEach((h,i)=>{p.box(-1,y+1,-2,1,y+3,-1,AIR);if(i===0)p.box(-1,y+1,1,1,y+3,1,SANDSTONE);y+=h+7})}
    p.chest(5,3,12,5,1);p.chest(4,121,7,5,2);
    // 佛殿：台基 54×25，中間一尊丈八金像
    const Z=-82;rdyPlat(p,-27,Z-12,27,Z+12,0,2,{rail:1});p.box(-3,3,Z+12,3,4,Z+12,AIR);rdyStep(rdyV(p,0,0,Z),-3,3,13,2,0);rdyHall(rdyV(p,0,0,Z),2,{a:21,b:7,po:3,h:6,up:4,xs:[3,9,15,21],zs:[7,2],in:[2],doors:[0,-6,6],dw:1,rh:9,chi:1,ed:rdyK,rf:{ra:13},lamp:[-14,14]});const b=rdyV(p,0,2,Z-3);b.box(-3,1,-2,3,1,2,BXCO+12);b.box(-1,2,-1,1,2,1,GOLDL);b.box(-1,3,0,1,5,0,GOLDL);b(-2,5,0,GOLDL);b(2,4,0,GOLDL);b(2,5,0,GOLDL);b.box(0,6,0,0,7,0,GOLDL);b.box(-2,3,-1,2,9,-1,(u,y)=>Math.hypot(u,y-6)<2.8?BXCO+6:rdyR);for(const s of[-10,10]){b.box(s-1,1,-1,s+1,1,1,BXCO+12);b.box(s,2,0,s,4,0,GOLDL)}p.chest(-6,3,Z+3,5,1);
    // 南門：三層門樓
    const g=rdyV(p,0,0,150);rcbTow(g,0,[{a:21,b:8,h:9,s:3,ov:4},{a:18,b:6,h:7,s:3,ov:4,g:1},{a:15,b:5,h:6,ov:4,g:1}],{k:rdyK,c:rdyR,wall:rdyW,lt:SHOJI,nx:6,rh:8,roof:{g:13,ra:6,gb:rdyR},un:rdyR,fl:SBRICK});for(const u of[-12,0,12])for(const w of[-8,8])g.box(u-2,1,w,u+2,5,w,AIR);for(const s of[-1,1]){const G=rdyV(p,s*14,0,161);G.box(-1,1,-1,1,1,1,BXCO+1);G.box(0,2,-1,0,3,1,BXCO+2);G(0,4,1,BXCO+2);G(0,4,0,BXCO+2)}},
  /* 虹橋：沒有橋柱的木拱橋，兩套拱骨交錯。畫裡量出來長約 21、寬約 8，拱頂離水面 5 */
  bridge(p){const L=16,H=x=>Math.max(0,Math.round(9*(1-(x/L)**2)))/2;for(const s of[-1,1])for(let x=11;x<=13;x++)for(let w=-9;w<=9;w++)for(let y=-7;y<=0;y++)p(s*x,y,w,y===0?STONE:(y+w)&1?BXCO+1:STONE);
    for(let x=-L-1;x<=L+1;x++)for(let w=-5;w<=5;w++){const X=Math.abs(x),h=X>L?0:H(x),f=Math.floor(h),W=Math.abs(w);if(X>10)for(let y=1;y<=f;y++)p(x,y,w,STONE);else{p(x,f,w,BXWD+9);if(f>1)p(x,f-1,w,(w&1)?rdyR:X%4===0?BXWD+8:AIR)}if(h>f){p(x,f+1,w,W===5?rdyR:BXSL+2)}else p(x,f,w,W===5?rdyR:PLANKS);if(W===5){p(x,Math.ceil(h)+1,w,x%3===0?rdyR:BXWD+12);if(x%3===0)p(x,Math.ceil(h)+2,w,rdyR)}}
    // 拱骨：單數排三根長木、雙數排四根，中間五道橫木綁在一起
    const A=[[-11,-2],[-5,2],[5,2],[11,-2]],B=[[-11,-1],[-8,1],[0,3],[8,1],[11,-1]];for(let w=-4;w<=4;w++){const S=w&1?A:B;for(let i=1;i<S.length;i++)rdyLn(p,[S[i-1][0],S[i-1][1],w],[S[i][0],S[i][1],w],w&1?rdyR:BXWD+8)}for(const[x,y]of[[-8,0],[-5,1],[0,2],[5,1],[8,0]])for(let w=-5;w<=5;w++)p(x,y,w,BXWD+8);
    // 橋上靠欄杆的攤子，中間留走道
    for(const x of[-9,-5,5,9])for(const s of[-1,1]){const y=Math.ceil(H(x))+1;p(x,y,s*4,STALL);p(x+1,Math.ceil(H(x+1))+1,s*4,BARREL);for(let a=-1;a<=2;a++)for(let b=3;b<=5;b++)p(x+a,y+3,s*b,b===4?SANDSTONE:BXWD+9);for(const a of[-1,2])p.box(x+a,Math.ceil(H(x+a))+1,s*4,x+a,y+2,s*4,BXWD+8)}
    // 橋頭四根華表，頂上一隻白鶴
    for(const a of[-18,18])for(const b of[-7,7]){p.box(a,1,b,a,9,b,rdyR);p(a-1,8,b,rdyR);p(a+1,8,b,rdyR);p(a,10,b,rdyW);p(a+1,10,b,rdyW);p(a+1,11,b,rdyW)}
    rdyBoat(rdyV(p,0,0,-24),12,3,0,-3);rdyBoat(rdyV(p,-9,0,38),11,2,12,-3);rdyBoat(rdyV(p,9,0,-52),11,2,11,-3);rdyBoat(rdyV(p,9,0,34),12,2,13,-3);rdyBoat(rdyV(p,-9,0,-58),10,2,0,-3);
    // 上船的跳板
    for(let x=12;x<=14;x++){p(x,0,34,PLANKS);p(-x,0,38,PLANKS)}
    // 腳店：橋頭南邊的兩層酒樓，門口紮彩樓歡門
    const q=rdyV(p,-33,0,23,2);rcbTow(q,0,[{a:11,b:7,h:5,s:2,ov:2},{a:9,b:5,h:4,ov:3,g:1}],{k:rdyK,c:BXWD+8,wall:BXWD+9,lt:SHOJI,rh:5,roof:{g:8,ra:4,gb:BXWD+9},un:BXWD+8,fl:PLANKS});q.box(7,1,-4,7,8,-4,GLIFT);q.box(5,8,-4,6,10,-3,AIR);for(let u=-7;u<=5;u+=4)for(const w of[-3,3]){q(u,1,w,DTAB);q(u+1,1,w,BXWD+11)}rdyHuan(q,10,9);p.chest(-31,8,23,4,2);p.chest(20,1,-10,5,1);
    for(const w of[-13,13])for(const x of[-20,20])rdyLan(p,x,w)},
  /* 城門和街道：夯土城牆、梯形木架門洞，上面一座廡殿頂城樓；城裡是正店酒樓 */
  gate(p){for(let u=-9;u<=8;u++)for(let w=-9;w<=9;w++){for(let y=1;y<=12;y++){const e=9-(y>>2);if(u<-e||u>e-1)continue;const V=Math.abs(w),in_=y<=7&&V<=(y<=4?4:4-(y-4));p(u,y,w,in_?AIR:y<=8&&V<=(y<=4?5:9-y)?(u%3===0?rdyR:BXWD+9):y===12?SBRICK:y%3?SANDSTONE:CSAND)}}
    const q=rdyV(p,0,0,0,1);rdyPlat(p,-5,-13,4,13,12,13,{rail:1});for(let u=-4;u<=3;u++)for(const w of[-13,13])if(Math.abs(u)<2)p(u,14,w,AIR);rdyHall(rdyV(p,0,0,0,1),13,{a:9,b:3,h:5,po:1,xs:[2,5,9],zs:[3],doors:[0,-6,6],back:1,rh:6,chi:1,ed:rdyK,ov:3,sk:2,rf:{ra:6},side:1});void q;
    // 上城牆的馬道（城裡這一側）
    rcbStep(rdyV(p,-13,0,0,1),-14,-1,0,3,12,SBRICK,BXSL,-1);p.box(-13,12,38,-5,12,41,SBRICK);p.box(-13,13,38,-5,15,41,AIR);p(-9,12,39,SBRICK);
    // 孫羊正店：三層酒樓
    const a=rdyV(p,-45,0,-25);rcbTow(a,0,[{a:15,b:10,h:5,s:2,ov:2},{a:12,b:8,h:5,s:2,ov:2,g:1},{a:10,b:6,h:4,ov:3,g:1}],{k:rdyK,c:rdyR,wall:BXWD+9,lt:SHOJI,rh:6,roof:{g:9,ra:5,gb:BXWD+9},un:rdyR,fl:PLANKS});a.box(7,1,-4,7,16,-4,GLIFT);for(const y of[8,15])a.box(5,y,-4,6,y+2,-3,AIR);for(const Y of[1,8,15])for(let u=-8;u<=4;u+=4)for(const w of[-3,3]){a(u,Y,w,DTAB);a(u+1,Y,w,BXWD+11)}a.box(-12,1,-7,-5,1,-7,BARREL);a.box(-12,2,-7,-9,2,-7,BARREL);rdyHuan(a,13,11);p.chest(-45,15,-25,5,2);p.chest(0,14,0,1,1);
    for(let u=16;u<=130;u+=14)for(const s of[-1,1])if(u<125){if((u/14|0)%2){p.box(u,1,s*7,u+2,1,s*7,STALL);for(const x of[u-1,u+3])p.box(x,1,s*7,x,2,s*7,BXWD+8);p.box(u-1,3,s*7-1,u+3,3,s*7+1,SANDSTONE)}else rdyLan(p,u,s*8)}}
};
/* 彩樓歡門：木架紮上彩帛和燈 */
function rdyHuan(q,z,H){for(const u of[-4,4])q.box(u,1,z,u,H,z,BXWD+8);for(const u of[-2,2])q.box(u,5,z,u,H+2,z,BXWD+8);for(const y of[5,H])q.box(-5,y,z,5,y,z,BXWD+8);for(let u=-3;u<=3;u++)for(let y=6;y<H;y++)if((u+y)%3===0)q(u,y,z,[RWOOL,RWOOL+1,RWOOL+2,RWOOL+3][(u+y+9)/3&3]);q.box(-2,H+2,z,2,H+2,z,RWOOL);for(const u of[-5,5])q(u,H-1,z,TWLAN);for(const u of[-3,3])q(u,4,z,TWLAN)}
/* ======== 街上的人 ======== */
const RDYSAY={hanyuan:['每年元旦和冬至，皇帝在這裡接受各國使節朝賀，所以王維寫「萬國衣冠拜冕旒」。','兩條長坡道叫龍尾道，轉了七次才上到大台。','這座殿在西元 886 年毀於戰火，今天只看得到復原過的台基。'],market:['西市南北 1031 公尺、東西 927 公尺，這裡照實際大小鋪出來。','中午敲三百下鼓才開市，太陽下山前敲三百下鉦就收市。','粟特和波斯的商人都住在附近，所以西市又叫金市。'],yongning:['塔高有好幾種記載，這裡照《水經注》的四十九丈，再加上塔剎。也有學者認為不可能超過 76 公尺。','塔在西元 516 年開始蓋，534 年就被雷火燒掉了。','塔心是土坯砌的，外面才是木造樓閣。'],bridge:['虹橋沒有橋柱，船可以直接從底下過去。','船上的桅桿要先放倒才過得了橋，《清明上河圖》畫的就是這個緊張時刻。'],gate:['有彩樓歡門的就是大酒樓，叫做正店，可以自己釀酒。','《清明上河圖》畫的是哪座城門，到現在還沒有定論。'],
  hai:['這裡照清代的銅版畫重建，今天的現場只剩石柱和殘牆。','十二生肖每兩小時換一個噴水，正午十二個一起噴。'],bao:['史書寫寶船長四十四丈四尺，很多學者認為木船做不到這麼長。','六作塘挖出過十公尺以上的大舵桿。'],xian:['這座宮殿是一層一層繞著夯土台蓋的，所以看起來像好幾層樓。','考古隊在這裡發現了取暖的爐子和排水池，附近的三號宮殿還找到畫著車馬的壁畫。'],ji:['南方來的糧船走大運河，一路開進大都城裡。','橋邊趴在岸上的石獸是用來鎮水的。']};
function rdyTalk(mb){swing();mobSound(mb,1);const L=RDYSAY[mb.gk];if(!L){const S=['借過借過，趕著去做生意！','今天天氣真好。','慢慢看，別走丟了。','剛出爐的胡餅，香得很！'];toast('路人：「'+S[Math.random()*S.length|0]+'」',true);return true}mb.gi=((mb.gi==null?-1:mb.gi)+1)%L.length;toast('說書人：「'+L[mb.gi]+'」',true);return true}
function rdySpawn(){const T=thmAt();if(!T)return;const u=P.p.x-THX,w=P.p.z-T.Z,put=(U,W,gk,Y)=>{const x=Math.floor(THX+U),z=Math.floor(T.Z+W);if(!loadedAt(x,z))return;let y=Y;if(y==null){y=T.G+4;while(y>1&&!SOLID[getBlock(x,y-1,z)])y--}if(SOLID[getBlock(x,y,z)]||SOLID[getBlock(x,y+1,z)])return;const v=spawnMob('rdygd',x+.5,y+.05,z+.5);if(v){v.gk=gk;v.home=[v.p.x,v.p.y,v.p.z]}return v};
  for(const m of T.marks){const U=m.u+m.a[0]+2,W=m.w+m.a[1]+2;if(Math.hypot(U-u,W-w)<45&&!mobs.some(b=>b.type==='rdygd'&&b.gk===m.k)){put(U,W,m.k,m.a[2]!=null?thmG(T,m)+m.a[2]:null);return}}
  if(!T.busy||!T.busy(u,w)||mobs.filter(m=>m.type==='rdygd').length>9)return;const a=Math.random()*6.28,r=10+Math.random()*16;if(T.busy(u+Math.cos(a)*r,w+Math.sin(a)*r))put(u+Math.cos(a)*r,w+Math.sin(a)*r,'')}
Object.assign(MOBDEF,{rdygd:{name:'古城居民',hp:20,w:.6,h:1.8,speed:.8,body:0xe8c09a,drops:[],sound:[400,540],use:rdyTalk,mk:({P2,m,mat,mats,pivot,legs,root})=>{const c=mat([0x8a3a2c,0x2c5a7c,0x4a6a3a,0x7a5a86,0xb88a3a,0xd8d0c0][Math.random()*6|0]),d=mat([0x5a2a20,0x203a50,0x5a4a30][Math.random()*3|0]),k=mat(0x18120e);mats.push(c,d,k);for(const s of[-1,1]){const p=pivot(s*.13,.6,0);boxM(.22,.6,.26,d,0,-.3,0,p);legs.push(p);boxM(.2,.62,.24,c,s*.38,1.04,.02,root);boxM(.14,.14,.14,m,s*.38,.68,.04,root)}boxM(.56,1.06,.34,c,0,.92,0,root);boxM(.58,.09,.36,k,0,.94,0,root);const h=pivot(0,1.46,0);P2.head=h;boxM(.4,.4,.4,m,0,.2,0,h);boxM(.44,.16,.44,k,0,.42,0,h);boxM(.2,.2,.18,k,0,.56,-.1,h);for(const s of[-1,1])boxM(.06,.07,.03,k,s*.1,.22,.21,h)}}});
Object.assign(BCW,{rdygd:'真實比例的中國古都'});TAPFRIEND.add('rdygd');
/* ======== 世界 dynas1 ======== */
const rdyA=thmAdd({k:'dynas1',real:1,H:176,n:'真實比例・中國古都當年（上）',sn:'古都通關文牒',d:'回到當年：大明宮含元殿、整座長安西市、汴京虹橋和 147 公尺高的永寧寺塔。平面照考古，地面以上是學者的復原',in:'這些建築今天只剩地基，眼前是照考古和史料復原的樣子',R:1130,G:RDYG,sp:[300,34,0,.1],fr:[312,40],fb:rdyR,pad:4,col:rdyCol,trees:rdyTrees,busy:(u,w)=>{const z=rdyZone(Math.floor(u),Math.floor(w));return z==='street'||z==='mkt'||z==='road'},
 marks:[{k:'hanyuan',n:'大明宮含元殿',h:'出生點往北，沿著龍尾道走上十五公尺高的大台',u:RDYH[0],w:RDYH[1],r:60,br:112,nf:1,lod:2,a:[0,96]},
  {k:'market',n:'長安西市',h:'沿大路往西，從東門走進去，南邊的十字街口就是',u:RDYM[0]+151,w:RDYM[1]+168,r:50,br:150,nf:1,lod:2,a:[0,0]},
  {k:'yongning',n:'永寧寺塔',h:'出生點往南，九層木塔高 147 公尺，塔裡可以上到第九層',u:RDYP[0],w:RDYP[1],r:60,br:176,nf:1,lod:2,a:[0,32]},
  {k:'gate',n:'汴京城門與街市',h:'沿大路往東，穿過夯土城牆的城門',u:RDYC,w:0,r:46,br:132,nf:1,lod:2,a:[22,0]},
  {k:'bridge',n:'汴河虹橋',h:'出城門再往東，橋下有漕船經過',u:RDYB,w:0,r:34,br:78,nf:1,lod:2,a:[-23,0]}],
 zone:(u,w)=>({mkt:'長安西市',road:'大道',pal:'含元殿前廣場',tem:'永寧寺',river:'汴河',street:'汴京街市',gateb:'汴京城門',cwall:'汴京城牆',song:'汴京街市',inn1:'正店',inn2:'腳店',ward:'長安里坊',field:'城外田野'})[rdyZone(Math.floor(u),Math.floor(w))],loot:rdyLoot,spawn:rdySpawn,onStamp(n,N){if(n===N)achieve('rdyta')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#a8cce4',0,0,120,72);R('#d8c49a',0,58,120,14);R('#c8c4bc',4,48,62,12);R('#b03a2c',14,38,42,10);for(let i=0;i<5;i++)R('#3a4048',10+i*4,37-i*2,50-i*8,2);R('#2c7a5a',26,27,18,2);for(let i=0;i<9;i++){const a=13-i;R('#a8342a',90-a+3,54-i*5,a*2-6,4);R('#3a4048',90-a,53-i*5,a*2,2)}R('#e8c040',89,4,2,10);g.strokeStyle='#8a3a24';g.lineWidth=3;g.beginPath();g.arc(60,82,22,3.6,5.8);g.stroke()}});
for(const m of rdyA.marks)m.build=RDYBD[m.k];
ACHV.push(['rdyta','夢回古都','走遍含元殿、西市、永寧寺塔和汴京虹橋']);
/* ======== dynas2 的位置 ======== 海晏堂前樓 十一開間、錫海 27.4×5.7×1.4；寶船照五千料 71×14（史書另有四十四丈的說法）；
   六作塘 長 421、口寬 44、底寬 14；咸陽宮一號 60×45、台高 6、主殿 13.4×12；萬寧橋 長 34.6、寬 17、拱跨 7.2 */
const RDYX=[-300,-230],RDYQ=[70,-250],RDYF=[215,-255],RDYD=[200,240],RDYS=[552,225],RDYJ=[-230,250],RDYL=[-400,250];
const rdyLk=(u,w)=>((u-RDYL[0])/150)**2+((w-RDYL[1])/88)**2;
function rdyZn2(u,w){const x=Math.abs(w-240);if(u>=521&&u<=584)return'river2';if(u>=95&&u<=515&&x<=22)return'dock';if(u>90&&u<521&&w>150&&w<330)return'yard';
  const c=Math.abs(w-250);if(rdyLk(u,w)<1&&u<=-254)return'lake';if(u>-268&&u<-52&&c<=8||u>=-68&&u<-52&&w>242)return'canal';if(Math.abs(u+230)<=9&&w>60&&w<430)return'road';if(rdyLk(u,w)<1.18&&u<-246||u>-268&&u<-40&&c<=15)return'quay';
  if(u>-222&&u<-84&&c<=52||u<-238&&u>-262&&w<230&&w>150)return'song';
  if(rdyIn(u,w,-20,330,-330,-170))return'yuan';if(rdyIn(u,w,-370,-230,-285,-140))return'qin';
  if(Math.abs(w)<=8&&u>-300&&u<521||Math.abs(u)<=8&&w>-170&&w<0||u<-238&&u>-254&&Math.abs(w+70)<72||Math.abs(u-300)<=8&&w>0&&w<152||Math.abs(u+300)<=8&&w>-142&&w<0||Math.abs(u+230)<=9&&w>0&&w<=60||u>-270&&u<-218&&Math.abs(w-250)<46)return'road';return'field'}
function rdyFld(u,w,set){const G=RDYG,v=hash(u,5,w),x=rdyMd(u,24),y=rdyMd(w,32),q=hash(Math.floor(u/24),2,Math.floor(w/32));if(x<2||y<2){set(G,x===0||y===0?SANDSTONE:GRASS);return}if(q<.45){set(G,DIRT);set(G+1,WHEAT0+3)}else{set(G,GRASS);if(v<.12)set(G+1,v<.1?TALLGRASS:FLOWER_R)}}
/* 作塘的斷面：口寬 44、底寬 14、深 6 */
const rdyDk=x=>{const a=Math.abs(x);return a<=7?6:Math.max(0,6-Math.ceil((a-7)/2.5))};
function rdyCol2(u,w,set){const G=RDYG,z=rdyZn2(u,w),v=hash(u,5,w);set(0,BEDROCK);const low=z==='river2'?2:z==='lake'||z==='canal'?5:z==='dock'?G-rdyDk(w-240):G;for(let y=1;y<low;y++)set(y,y>low-3?DIRT:STONE);
  if(z==='river2'){set(2,SAND);for(let y=3;y<=G-2;y++)set(y,WATER);return}
  if(z==='lake'||z==='canal'){set(5,SAND);for(let y=6;y<=G-2;y++)set(y,WATER);return}
  if(z==='quay'){let e=0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=rdyZn2(u+a,w+b);if(k==='lake'||k==='canal')e=1}set(G,e?STONE:v<.2?SBRICK:BXCO+2);const m=rdyMd(u,30);if(e&&m<6&&Math.abs(w-250)===9&&Math.abs(u+230)>20){const h=m>>1;for(let y=G-h+(m&1?0:1);y<=G;y++)set(y,AIR);set(G-h-1+(m&1?0:1),STONE);if(m&1)set(G-h,BXSL)}return}
  if(z==='dock'){const x=w-240,d=rdyDk(x),y=G-d;set(y,d===6?(v<.4?DIRT:SAND):v<.3?GRASS:DIRT);/* 塘底中線上 34 處造船基礎：木樁和橫木 */if(d===6&&Math.abs(x)<=5&&rdyMd(u-97,12)<2)set(y+1,(x+40)%2?BXWD+8:BXWD+9);return}
  if(z==='yard'){const d=Math.abs(w-240);set(G,d<=28||Math.abs(u-300)<=8&&w<240?(v<.12?DIRT:SANDSTONE):v<.05?DIRT:GRASS);if(d>28&&v>.95)set(G+1,TALLGRASS);return}
  if(z==='road'){set(G,v<.12?DIRT:SANDSTONE);return}
  if(z==='yuan'){const x=u,y=w;if(u===-20||u===330||w===-330||w===-170){if(Math.abs(u)>9||w!==-170){for(let k=1;k<=4;k++)set(G+k,k===4?rdyK:BXCO+4)}set(G,STONE);return}const pa=Math.abs(w+250)<=6||rdyIn(u,w,20,62,-272,-228)||rdyIn(u,w,190,240,-268,-190)||Math.abs(u)<=6&&w>-250||rdyIn(u,w,48,130,-276,-224);set(G,pa?((u+w)&1?SBRICK:BXCO+1):GRASS);void x;void y;if(!pa&&v<.02)set(G+1,WFL+3);return}
  if(z==='qin'){const x=Math.abs(u+300),y=w+230;set(G,x<=5&&y>22?BXCO+2:v<.1?DIRT:SANDSTONE);if(x===70||y===90||y===-55){if(y===90&&x<=7)return;for(let k=1;k<=5;k++)set(G+k,k===5?rdyK:k===1?TERRA+3:CSAND)}return}
  if(z==='song'){if(u<-238){const a=u+262,b=w-150;if(a<=10){rdyShop(G,b,10-a>9?9:10-a-1,9,77,1,set);return}set(G,SANDSTONE);return}const N=w<250,m=(N?235-w:w-265),l=u+221;if(l%46<4){set(G,SANDSTONE);return}const a=l%46-4,sd=(l/46|0)*3+(N?100:140);if(m<0){set(G,SBRICK);return}if(m<=10){rdyShop(G,a,m-1,9,sd,1,set);return}if(m<=14){set(G,SANDSTONE);return}if(m<=25){rdyShop(G,a,m-16,9,sd+20,1,set);return}set(G,GRASS);return}
  rdyFld(u,w,set)}
function rdyTrees2(u,w,put){const z=rdyZn2(u,w),G=RDYG,q=hash(u,7,w);
  if(z==='field'&&rdyMd(u,24)===1&&rdyMd(w,32)===1&&q<.7){if(rdyZn2(u-4,w)==='field'&&rdyZn2(u+4,w)==='field')rdyTr(put,u,G,w,5,3,LOG,LEAVES);return}
  if(z==='yuan'){/* 西式花園：修剪成圓錐的柏樹 */if(rdyMd(u,10)===5&&rdyMd(w,10)===8&&!(Math.abs(w+250)<=9)&&!rdyIn(u,w,14,136,-282,-218)&&!rdyIn(u,w,184,246,-300,-186)&&Math.abs(u)>9&&u>-16&&u<326&&w>-326&&w<-174){put(u,G+1,w,LOG,1);for(let k=0;k<=6;k++){const r=k>4?0:k>2?1:2;for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)if(Math.abs(i)+Math.abs(j)<=r+(r>1?1:0))put(u+i,G+2+k,w+j,PINE)}}return}
  if(z==='quay'&&q<.05&&Math.abs(u+230)>24&&rdyLk(u,w)>1.08&&u<-262){for(let k=1;k<=5;k++)put(u,G+k,w,LOG,1);for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const d=Math.hypot(i,j);if(d<3.2){put(u+i,G+7-(d>2?1:0),w+j,LEAVES);if(d>2&&hash(u+i,8,w+j)<.6)for(let k=3;k<=5;k++)put(u+i,G+k,w+j,LEAVES)}}}}
/* ======== 海船 ======== S 半長、B 半寬，船頭朝 -w，y=0 是水面；fr 是還在造的骨架 */
function rdyShip(q,S,B,o={}){const fr=o.fr,hb=(w,y)=>{const t=Math.abs(w)/S;if(t>1||y<-6)return-1;const k=w<0?1-t**3*.62:1-t**4*.3,d=y<0?1-(-y/7.5)**2*.75*(1+t):1;return Math.round(B*k*Math.max(.12,d))},top=w=>w<-S*.8?5:w>S*.62?8:3;
  for(let w=-S;w<=S;w++){const T=top(w);for(let y=-6;y<=T;y++){const r=hb(w,y);if(r<0)continue;const lo=hb(w,y-1),ed=Math.min(hb(w-1,y),hb(w+1,y));for(let u=-r;u<=r;u++){const U=Math.abs(u),sh=U===r||U>lo||U>ed||y===-6;if(fr){if(sh&&(w%4===0||y<=-3&&w<S*.5||y===-6))q(u,y,w,w%4===0?BXWD+8:BXWD+9);continue}q(u,y,w,sh?(y<=0?BXCO+12:y===1?rdyW:y===2?rdyR:y===3?rdyN:BXWD+9):y===3||y===-3?PLANKS:AIR)}}}
  if(fr){q.box(0,-6,-S,0,-6,S,BXWD+8);for(let w=-S+4;w<S;w+=8){const r=hb(w,3)+2;for(const s of[-1,1]){q.box(s*r,-8,w,s*r,4,w,BXWD);q.box(Math.min(s*r,s*(r+2)),0,w,Math.max(s*r,s*(r+2)),0,w,PLANKS)}}for(const s of[-1,1])for(let w=-S+4;w<S-4;w++)for(let a=1;a<=2;a++)q(s*(hb(0,3)+2+a),0,w,SLAB_P);return}
  // 隔艙板、甲板欄杆、船頭船尾的艙房
  for(let w=-27;w<=27;w+=9)for(let y=-5;y<=2;y++){const r=hb(w,y)-1;for(let u=-r;u<=r;u++)q(u,y,w,y===-3?PLANKS:Math.abs(u)<=1&&y>-3&&y<=0?AIR:BXWD+9)}
  for(let w=-S;w<=S;w++){const T=top(w),r=hb(w,3);for(const s of[-1,1])q(s*r,T+1,w,w%3?BXWD+12:rdyR);if(Math.abs(w)===S)for(let u=-r;u<=r;u++)q(u,T+1,w,BXWD+12)}
  const w1=Math.ceil(S*.62)+1;for(let w=w1;w<S;w++){const r=hb(w,3)-1;for(let u=-r;u<=r;u++){q(u,8,w,PLANKS);for(let y=4;y<=7;y++)q(u,y,w,w===w1?(Math.abs(u)<=1&&y<=6?AIR:y%2&&u%2?SHOJI:rdyR):AIR)}}const w0=-Math.floor(S*.8)-1;for(let w=-S+1;w<=w0;w++){const r=hb(w,3)-1;for(let u=-r;u<=r;u++)q(u,5,w,PLANKS)}
  for(let i=0;i<5;i++)for(const u of[-4,-3])q.box(u,4,w1-1-i,u,7-i,w1-1-i,BXWD+9);for(let u=-2;u<=2;u++)q(u,4,w0+1,BXWD+9);
  // 船尾官廳的屋頂
  {const c=S-6,r=B-3;for(let u=-r;u<=r;u++)for(let w=c-5;w<=c+4;w++){const e=Math.abs(u)===r||w===c-5||w===c+4;for(let y=9;y<=12;y++)q(u,y,w,!e?AIR:w===c-5&&Math.abs(u)<=1&&y<12?AIR:y===12||(u+w)%3===0?rdyR:SHOJI)}const Q=(u,y,w,b)=>q(u,y,w+c,b);rcbRoof(Q,13,r+2,7,4,{k:rdyK,ed:rdyN,r:rdyN,un:rdyR,ra:5,lift:1});q(0,12,c,LANTERN)}
  // 桅桿和硬帆，帆上一格一格的是竹條
  for(const[w,h]of o.mast||[]){const y0=w<w0?6:w>=w1?9:4;if(w>=w1)continue;q.box(0,y0,w,0,h,w,BXWD+8);q(0,h+1,w,rdyR);const n=Math.round((h-8)*.36);for(let y=9;y<h-1;y++)for(let t=-n;t<=n+2;t++){const cut=y>h-5&&t<-n+(y-h+5)*2;if(cut)continue;q(t,y,w+1+Math.round(t*.4),(y-9)%4===0?BXWD+8:o.sail||SANDSTONE)}}
  // 艙口：升降光柱通到船艙；船頭的眼睛、鐵錨、船舵
  for(let y=-2;y<=4;y++)q(3,y,-2,GLIFT);q.box(3,5,-2,3,6,-2,AIR);for(const w of[-24,-14,-6,4,14,24]){q(0,2,w,LANTERN);for(const s of[-1,1])if(w%4===0)q.box(s*3,-2,w,s*4,-1,w,BARREL)}for(const s of[-1,1]){const w=-S+5,r=hb(w,3);q(s*r,2,w,rdyW);q(s*r,2,w+1,BXCO+3);q(s*r,3,w,rdyW);q(s*r,3,w+1,rdyW)}q.box(0,-6,S+1,0,8,S+1,BXWD+8);q.box(0,-6,S+2,0,-1,S+4,BXWD+9)}
/* 西洋柱式的牆面：每 4 格一根壁柱，中間開拱窗；l 沿牆、y 高、H 樓高 */
const rdyEu=(l,y,H,L)=>{const m=rdyMd(l,4);if(y===H)return rdyW;if(y===H-1)return BXCO+1;if(m===0||Math.abs(l)===L)return rdyW;if(y===1)return BXCO+1;return m===2?(y<H-1?GLASS:rdyW):y===H-2||y<2?BRICK:m===1||m===3?(y>1&&y<H-2?TERRA+1:BRICK):rdyW};
const RDYAN=[['子鼠',BXCO+2],['寅虎',BXCO+5],['辰龍',BXCO+7],['午馬',BXCO+12],['申猴',BXWD+9],['戌狗',BXWD+8],['丑牛',BXCO+12],['卯兔',BXCO+1],['巳蛇',BXCO+7],['未羊',BXCO],['酉雞',BXCO+4],['亥豬',BXCO+11]];
const RDYBB={
  /* 海晏堂：正門朝西，兩層十一開間，前面是十二生肖噴水池，後面是工字形的蓄水樓 */
  hai(p){const q=rdyV(p,0,0,0,3),A=21,B=5,H=6;for(let f=0;f<2;f++){const Y=f*H;for(let u=-A;u<=A;u++)for(let w=-B;w<=B;w++){const U=Math.abs(u),V=Math.abs(w),e=U===A||V===B;q(u,Y,w,f?PLANKS:(u+w)&1?BXCO+1:BXCO+2);for(let y=1;y<=H;y++)q(u,Y+y,w,!e?AIR:V===B&&U<=1&&y<=4&&(f||w>0)?AIR:rdyEu(V===B?u:w,y,H,V===B?A:B))}for(const u of[-16,-8,0,8,16]){q(u,Y+5,0,LANTERN);q(u,Y+6,0,CHAIN)}}
    for(let u=-A;u<=A;u++)for(let w=-B;w<=B;w++)q(u,12,w,rdyW);for(let u=-A-1;u<=A+1;u++)for(const w of[-B-1,B+1]){q(u,12,w,rdyW);q(u,13,w,u%4===0?rdyW:BXWA+1)}for(let w=-B;w<=B;w++)for(const u of[-A-1,A+1]){q(u,12,w,rdyW);q(u,13,w,BXWA+1)}rcbRoof(q,13,A-1,B-1,5,{k:BXCO+9,k2:BXCO+8,ed:BXCO+6,r:BXCO+6,un:rdyW,ra:5,lift:0,pw:1});for(const u of[-20,-10,10,20]){q(u,14,6,rdyW);q(u,15,6,BXCO+1)}
    // 二樓正門前的平台和兩道弧形石階
    q.box(-6,0,6,6,6,10,(u,y,w)=>y===6?BXCO+1:Math.abs(u)===6||w===10||y<6&&Math.abs(u)>4?rdyW:AIR);q.box(-1,1,10,1,4,10,AIR);q.box(-1,1,6,1,4,9,AIR);for(let u=-6;u<=6;u++)q(u,7,10,u%3===0?rdyW:BXWA+1);for(const s of[-1,1])for(let i=1;i<=12;i++){const h=12-i,f=h>>1,u=s*(6+i),c=Math.round(4*(i/12)**2);for(let k=0;k<4;k++){const w=6+k+c;for(let y=1;y<=f;y++)q(u,y,w,rdyW);if(h&1)q(u,f+1,w,BXSL+9);for(let y=f+1+(h&1);y<=f+4;y++)q(u,y,w,AIR)}for(const w of[5+c,10+c]){if(w<=6&&0)continue;if(w>5)for(let y=1;y<=f+1;y++)q(u,y,w,rdyW);if(w>5)q(u,f+2,w,BXWA+1)}}q.box(-6,7,6,-6,9,9,AIR);q.box(6,7,6,6,9,9,AIR);
    // 噴水池：菱形，池邊八字排開十二生肖；池東一座大石貝
    const pool=(u,w)=>Math.abs(u)/16+Math.abs(w-26)/11;for(let u=-17;u<=17;u++)for(let w=14;w<=38;w++){const d=pool(u,w);if(d<=1.1){if(d>.96){q(u,0,w,rdyW);q(u,1,w,BXSL+9)}else{q(u,-2,w,BXCO+8);q(u,-1,w,WATER);q(u,0,w,WATER)}}}
    for(let u=-3;u<=3;u++)for(let y=0;y<=4;y++){const r=Math.hypot(u,y);if(r<=4)q(u,y,16,r>3||(u&1)?rdyW:BXCO+1)}q.disc=(U,y,W,r,k)=>{for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)if(a*a+b*b<=r*r+.5)q(U+a,y,W+b,k)};q.disc(0,-1,26,2,rdyW);q.disc(0,0,26,2,BXCO+1);q.box(0,1,26,0,2,26,rdyW);q.disc(0,3,26,1,rdyW);q.box(0,4,26,0,8,26,ICE);
    RDYAN.forEach((a,i)=>{const s=i<6?1:-1,k=i%6,u=s*(5+k*2),w=Math.round(26-11*(1-(5+k*2)/16))-3+0,W=Math.max(12,w);/* 石座、銅身、獸首，噴出的水落進池裡 */q(u,1,W,rdyW);q(u,2,W,BXCO+1);q(u,3,W,CU1);q(u,4,W,a[1]);if(i%6===3||i===9||i===1)q(u,5,W,BXSL+9);for(let j=1;j<=3;j++)q(u,4-(j>2?1:0),W+j,BXPN)});
    // 蓄水樓：一樓是走廊，屋頂上一池水（錫海）
    const T=rdyV(q,0,0,-24);for(let u=-8;u<=8;u++)for(let w=-18;w<=18;w++){const U=Math.abs(u),V=Math.abs(w),in_=U<=6;q(u,0,w-24,BXCO+2);for(let y=1;y<=11;y++){const e=U===8||V===18;T(u,y,w,U===8?rdyEu(w,((y-1)%6)+1,6,18):U===5||V===18&&U<=8?(U<=1&&y<=4?AIR:U===6||U===7?y<=3?AIR:rdyW:BRICK):U<5?(y<11?AIR:rdyW):y===6?PLANKS:AIR)}T(u,12,w,rdyW);const tk=U<=3&&V<=14;if(tk){T(u,11,w,BXCO+1);T(u,12,w,WATER)}else if(U===4&&V<=15||V===15&&U<=4){T(u,13,w,BXSL+9)}if(U===8||V===18)T(u,13,w,(u+w)%4===0?rdyW:BXWA+1)}
    for(let i=0;i<4;i++)T(0,5,-14+i*9,LANTERN);
    // 東樓：工字的另一橫，外面兩道石階上到水池
    for(let u=-14;u<=14;u++)for(let w=-6;w<=0;w++){const U=Math.abs(u),e=U===14||w===-6||w===0;q(u,0,w-43,BXCO+2);for(let y=1;y<=12;y++)q(u,y,w-43,y===12?rdyW:y===6?PLANKS:e?(w===-6&&U<=1&&(y<=4||y>6&&y<=10)||w===0&&U<=1&&y<=4?AIR:rdyEu(w===-6||w===0?u:w,((y-1)%6)+1,6,w===-6||w===0?14:3)):AIR);if(e&&!(w===0&&U<=8))q(u,13,w-43,(u+w)%4===0?rdyW:BXWA+1)}for(let w=-2;w<=0;w++)q.box(-7,13,w-43,7,15,w-43,AIR);T.box(-7,13,-18,7,15,-18,AIR);q.box(6,1,-46,6,13,-46,GLIFT);q(6,14,-46,AIR);q(0,5,-46,LANTERN);q(0,11,-46,LANTERN);
    q.box(16,1,0,16,7,0,GLIFT);q.box(16,8,0,16,9,0,AIR);for(let u=-14;u<=14;u+=7){q.box(u,7,-3,u+2,7,-3,BOOKSH);q(u,7,2,FPOT)}
    const c=(u,y,w,f,l)=>p.chest(-w,y,u,f,l);c(-10,7,0,5,1);c(6,13,-24,5,2);c(-5,1,0,5,1)},
  /* 大水法和遠瀛觀：石龕、菊花形水池、銅鹿和十隻獵狗、兩座十三層噴水塔；北邊高台上是遠瀛觀，南邊是觀水法 */
  dashui(p){const W=rdyW,J=(u,y0,y1,w)=>p.box(u,y0,w,u,y1,w,ICE);
    rdyPlat(p,-24,-44,24,-13,0,4,{k:W,f:BXCO+1});for(let u=-24;u<=24;u++)for(const w of[-44,-13])p(u,5,w,u%4===0?W:BXWA+1);for(let w=-44;w<=-13;w++)for(const u of[-24,24])p(u,5,w,w%4===0?W:BXWA+1);
    for(const s of[-1,1]){rdyStep(p,s>0?16:-21,s>0?21:-16,-12,4,0,W);p.box(s>0?16:-21,5,-13,s>0?21:-16,7,-13,AIR)}
    // 石龕：五道的牌坊，正中大拱門，左右兩根雕花石柱
    for(let u=-13;u<=13;u++)for(let y=1;y<=15;y++){const U=Math.abs(u),h=U<=5?13+(U<=3?1:0)+(U<=1?1:0):U<=9?10:8;if(y>h)continue;const a1=U<=3&&y<=6+Math.sqrt(Math.max(0,12-u*u)),a2=(U-8)**2<1.5&&y<=6;for(let w=-11;w<=-9;w++)p(u,y,w,a1||a2?(w===-11?BXCO+1:AIR):y===h||y===h-2?BXCO+1:U===4||U===6||U===10||U===13?W:CALCITE)}for(const s of[-1,1]){p.box(s*4,1,-8,s*4,10,-8,W);p(s*4,11,-8,BXCO+1);p.box(s*10,1,-8,s*10,7,-8,W)}p.box(-1,5,-10,1,6,-10,BXCO+1);p(0,5,-9,CU1);for(let i=0;i<4;i++){p.box(-2-(i>>1),4-i,-9+i,2+(i>>1),4-i,-9+i,W);p.box(-1,5-i,-9+i,1,5-i,-9+i,i<3?WATER:AIR)}
    // 水池：橢圓的菊花邊；銅鹿在中間，獵狗分兩邊
    for(let u=-15;u<=15;u++)for(let w=-6;w<=12;w++){const a=Math.atan2(w-3,u),d=Math.hypot(u/14,(w-3)/8.2)/(1+.07*Math.cos(a*10));if(d<=1.06){if(d>.92){p(u,0,w,W);p(u,1,w,BXSL+9)}else{p(u,-2,w,BXCO+8);p(u,-1,w,WATER);p(u,0,w,WATER)}}}
    p.box(-1,0,3,1,0,3,W);p.box(-1,1,3,1,1,3,W);p(-1,2,3,CU1);p(1,2,3,CU1);p.box(-1,3,3,1,3,3,CU1);p(1,4,3,CU1);p(2,5,3,CU1);p(1,5,3,CU1);p(1,6,2,BXWD+12);p(1,6,4,BXWD+12);J(1,7,9,3);for(const s of[-1,1])for(let i=0;i<5;i++){const a=(i-2)*.5,u=Math.round(s*8*Math.cos(a)),w=3+Math.round(6*Math.sin(a));p(u,0,w,W);p(u,1,w,CU2);p(u-s,1,w,CU2);p(u-s,2,w,CU2);p(u-2*s,2,w,ICE)}
    for(const s of[-1,1]){/* 十三層噴水塔 */const U=s*20;p.box(U-2,0,1,U+2,1,5,W);for(let i=0;i<13;i++){const r=i<5?1:0;p.box(U-r,2+i,3-r,U+r,2+i,3+r,i%2?W:BXCO+1);if(i<10&&i%2===0)for(const[a,b]of[[r+1,0],[-r-1,0],[0,r+1],[0,-r-1]])p(U+a,2+i,3+b,BXSL+9)}J(U,15,18,3)}for(const u of[-10,-5,5,10])J(u,1,4,9);
    // 觀水法：皇帝看噴水的寶座，後面五塊石屏風和兩座方塔
    for(let u=-9;u<=9;u++)for(let w=36;w<=48;w++)p(u,1,w,BXCO+1);for(let u=-9;u<=9;u++)p(u,1,35,BXSL+9);p.box(-2,2,41,2,2,44,W);p.box(-1,3,43,1,3,43,rdyR);p.box(-1,3,44,1,5,44,GOLDL);[-8,-4,0,4,8].forEach((u,i)=>{const h=[4,5,6,5,4][i],w=47-Math.abs(u>>2);p.box(u-1,2,w,u+1,1+h,w,CALCITE);p(u,2+h,w,W);p.box(u,3,w-1,u,h,w-1,BXCO+1)});for(const s of[-1,1])for(let y=1;y<=9;y++)p.box(s*13-(y<4?1:0),y,42-(y<4?1:0),s*13+(y<4?1:0),y,42+(y<4?1:0),y%3?W:BXCO+1);
    // 遠瀛觀：倒凹字形，中段三重簷，兩側是鐘形屋頂
    const Z=-30,Y=4,E=(a,b,c,d,h,dr)=>{for(let u=a;u<=b;u++)for(let w=c;w<=d;w++){const s1=u===a||u===b,s2=w===c||w===d,L=(b-a)/2;p(u,Y,w,(u+w)&1?BXCO+1:BXCO+2);for(let y=1;y<=h;y++)p(u,Y+y,w,!(s1||s2)?AIR:dr(u,y,w)?AIR:rdyEu(s2?u-(a+b)/2:w-(c+d)/2,((y-1)%7)+1,7,s2?L:(d-c)/2));p(u,Y+h+1,w,W)}};
    E(-9,9,Z-9,Z+3,14,(u,y,w)=>w===Z+3&&Math.abs(u)<=1&&y<=5||Math.abs(u)===9&&w>=Z-1&&w<=Z+1&&y<=3);for(const s of[-1,1]){const c=s*14;E(c-5,c+5,Z-7,Z+9,7,(u,y,w)=>w===Z+9&&Math.abs(u-c)<=1&&y<=4||u===c-s*5&&w>=Z-1&&w<=Z+1&&y<=3);for(let y=0;y<=8;y++){const r=y<2?6-y*.6:y<6?4.6-Math.abs(y-3)*.25:Math.max(0,3.6-(y-6)*1.4);for(let a=-6;a<=6;a++)for(let b=-9;b<=9;b++){const d=Math.max(Math.abs(a),Math.abs(b)-3);if(d<=r&&d>r-1.4)p(c+a,Y+8+y,Z+1+b,(y&1)?BXCO+8:BXCO+9)}}p.box(c,Y+17,Z+1,c,Y+18,Z+1,GOLDL);p(c,Y+6,Z+1,LANTERN);p(c,Y+7,Z+1,CHAIN)}
    const V=rdyV(p,0,0,Z-3);rcbRoof(V,Y+15,12,9,2,{k:BXCO+9,k2:BXCO+8,ed:BXCO+6,r:BXCO+6,un:W,ia:7,ib:4,pw:1,lift:0});V.box(-7,Y+17,-4,7,Y+19,4,(u,y,w)=>Math.abs(u)===7||Math.abs(w)===4?(u%3?W:GLASS):AIR);rcbRoof(V,Y+19,9,6,2,{k:BXCO+9,k2:BXCO+8,ed:BXCO+6,r:BXCO+6,un:W,ia:5,ib:2,pw:1,lift:0});V.box(-5,Y+21,-2,5,Y+23,2,(u,y,w)=>Math.abs(u)===5||Math.abs(w)===2?W:AIR);rcbRoof(V,Y+23,7,4,4,{k:BXCO+9,k2:BXCO+8,ed:BXCO+6,r:BXCO+6,un:W,ra:4,pw:1,lift:0});
    for(const u of[-4,4]){p.box(u,Y+6,Z-3,u,Y+14,Z-3,CHAIN);p(u,Y+5,Z-3,CHOJI)}p.box(-2,Y+1,Z-8,2,Y+1,Z-6,BXCO+12);p.box(-1,Y+2,Z-8,1,Y+4,Z-8,GOLDL);p.chest(3,Y+1,Z-7,5,2);p.chest(5,2,45,4,1)},
  /* 寶船：照五千料海船復原，長 71、寬 14，停在碼頭邊 */
  ship(p){const q=rdyV(p,0,-2,0);rdyShip(q,35,7,{mast:[[-31,17],[-22,24],[-9,34],[4,31],[16,24]]});for(let u=-31;u<=-7;u++)for(let w=-4;w<=4;w++){p(u,0,w,u===-31||Math.abs(w)===4?BXWD+8:PLANKS);if(Math.abs(w)===4&&u%5===0){for(let y=-9;y<0;y++)p(u,y,w,BXWD+8);p(u,1,w,BXWD+8);p(u,2,w,u%10?AIR:LANTERN)}for(let y=1;y<=3;y++)if(Math.abs(w)<4)p(u,y,w,AIR)}
    for(let w=-1;w<=1;w++){p(-8,1,w,BXSL+2);p(-7,2,w,AIR);p(-7,3,w,AIR);p(-7,1,w,PLANKS)}for(const u of[-26,-20,-14])for(const w of[-3,3]){p(u,1,w,BARREL);if(u===-20)p(u,2,w,BARREL)}p.chest(0,7,30,4,2);p.chest(-2,-4,8,5,2);p.chest(-24,1,2,5,1);
    // 小一號的馬船，遠一點
    rdyBoat(rdyV(p,18,0,-58),14,3,16,-3);rdyBoat(rdyV(p,-16,0,62),12,3,14,-3)},
  /* 寶船廠六作塘：塘底一艘還沒造好的船；北邊草地上用木樁拉出史書寫的四十四丈四尺×十八丈 */
  dock(p){rdyShip(rdyV(p,0,1,0,1),35,7,{fr:1});
    const S=69,B=28,X=100,Z=-54;/* 四十四丈四尺約 138、十八丈約 56 公尺 */for(let x=-S;x<=S;x++){const t=x/S,b=Math.round(B*(t<0?1-(-t)**3*.75:1-t**4*.35));for(const s of[-1,1]){const w=Math.round(Z+s*b);p(X+x,1,w,x%6===0?BXWD+8:BXWA+2);if(x%6===0)p(X+x,2,w,rdyR)}}
    // 大舵桿 11 公尺（出土最長的 11.07）、鐵錨、木料和工棚
    p.box(-30,1,-29,-19,1,-29,BXWD+8);p.box(-22,1,-30,-19,1,-28,BXWD+9);p.box(-32,0,-32,-17,0,-26,STONE);for(const u of[-28,-22])p(u,1,-30,BXWA+1);
    for(const a of[-60,-10]){p.box(a,1,-34,a,5,-34,IRONBLK);for(const[x,z]of[[1,0],[-1,0],[0,1],[0,-1]]){p(a+x,1,-34+z,IRONBLK);p(a+2*x,2,-34+2*z,IRONBLK)}}
    for(let i=0;i<4;i++)for(let k=0;k<3;k++)p.box(-60+i*18,1+k,28,-49+i*18-k,1+k,31-k,k&1?LOG:BXWD+8);
    for(const u of[-90,60]){const q=rdyV(p,u,0,40);for(let a=-11;a<=11;a++)for(let b=-5;b<=5;b++){const pt=(Math.abs(a)===11||a%5===0&&Math.abs(b)===5)&&(Math.abs(b)===5);if(pt)q.box(a,1,b,a,4,b,BXWD+8);q(a,5+Math.round((5-Math.abs(b))*.5),b,(a&1)?SANDSTONE:BXWD+9);q(a,0,b,DIRT)}q.box(-8,1,0,-3,1,0,CRAFT);q.box(2,1,-1,7,1,1,BXWD+9);q(0,1,0,ANVIL);q(0,4,0,LANTERN)}
    for(const s of[-1,1])for(let y=1;y<=9;y++){p(s*46,y,-24,BXWD+8);if(y===9)p.box(s*46-3,9,-24,s*46+3,9,-24,BXWD+8)}p.chest(-90,1,42,4,1);p.chest(0,-4,0,5,1);p.chest(X,1,Z,5,1)},
  /* 秦咸陽宮一號：夯土高台上的主殿，下面一圈廊屋靠著台邊蓋 */
  xian(p){const K=BXCO+3,C=TERRA+2;for(let u=-20;u<=20;u++)for(let w=-14;w<=14;w++){const e=Math.abs(u)===20||Math.abs(w)===14;for(let y=1;y<=5;y++)if(e||y===5)p(u,y,w,y===5?C:TERRA+1)}
    // 下層：廊屋（隔間、門朝外）和最外面的迴廊
    for(let u=-30;u<=30;u++)for(let w=-22;w<=22;w++){const U=Math.abs(u),V=Math.abs(w);if(U<=20&&V<=14)continue;p(u,0,w,(u+w)&1?BXCO+2:SBRICK);const wl=U===26&&V<=18||V===18&&U<=26,pt=!wl&&(V<18&&U>20&&U<26&&V%9===5||U<26&&V>14&&V<18&&U%10===5||(U===26||V===18)&&0),l=V===18?u:w,col=(U===30||V===22)&&(U===30?w%4===2||V===22:u%5===0);for(let y=1;y<=4;y++){let b=AIR;if(wl)b=rdyMd(l,10)<=1&&y<=3?AIR:y===1||l%5===0?K:y===3&&l%2?SHOJI:rdyW;else if(pt)b=rdyW;else if(col&&y<=3)b=K;p(u,y,w,b)}}
    rcbRoof(rdyV(p,0,0,0),4,32,24,3,{k:rdyK,ed:rdyK,r:rdyK,un:K,ia:20,ib:14,pw:1,lift:0});for(let u=-21;u<=21;u++)for(let w=-15;w<=15;w++)if(Math.abs(u)===21||Math.abs(w)===15)p(u,7,w,(u+w)%3?BXWD+12:K);
    for(let u=-20;u<=20;u++)for(let w=-14;w<=14;w++)p(u,5,w,(u%6===0||w%6===0)?TERRA+3:C);
    // 正面的台階；一直切過廊屋
    p.box(-4,1,15,4,9,26,AIR);p.box(-4,6,14,4,8,15,AIR);rdyStep(p,-3,3,15,5,0,BXCO+2,BXSL);
    // 主殿：13.4×12，正中一根都柱；左右兩間是休息的房間
    const R={pw:1,lift:0};rdyHall(p2(p,0,0),5,{a:7,b:6,h:6,up:4,xs:[2,7],zs:[6,2],c:K,rh:6,ov:3,ed:rdyK,dw:1,side:1,rf:{...R,ra:7},fl:C,lamp:[-4,4],back:1});p.box(0,6,0,0,15,0,rdyR);
    for(const s of[-1,1])rdyHall(p2(p,s*14,0),5,{a:5,b:5,h:4,xs:[2,5],zs:[5,2],c:K,rh:4,ov:2,ed:rdyK,rf:{...R,ra:5},fl:C,side:1,lamp:[-2,2]});
    // 壁畫：白牆上的車馬和幾何紋
    ncPic(p,-6,8,-5,['.kk...rr.','kkkk.rrrr','k..k.r..r'],{k:K,r:rdyR},0);
    for(let w=-5;w<=5;w++)for(const s of[-1,1]){if(Math.abs(w)<2)continue;p(s*6,9,w,(w&1)?rdyR:K);p(s*6,11,w,(w&1)?BXCO+6:rdyR)}
    // 東南角：有壁爐和排水池的浴室；西邊的窖穴
    p.box(21,1,6,21,3,8,BRICK);p.box(21,1,7,21,1,7,CAMPFIRE);p(21,2,7,AIR);p.box(23,0,8,25,0,11,BXCO+1);p.box(24,0,9,24,0,10,WATER);p(24,-1,9,STONE);p(24,-1,10,STONE);for(const[u,w]of[[23,-2],[-23,-2],[-23,6],[8,16],[-12,16],[8,-16],[-8,-16]])p(u,3,w,LANTERN);p.disc(-23,0,-8,1,BXCO+2);p.box(-23,-3,-8,-23,0,-8,AIR);p.box(-24,1,2,-24,1,3,BARREL);
    // 宮前的十二銅人：史書說始皇收天下兵器鑄成，樣子是想像的
    for(let i=0;i<6;i++)for(const s of[-1,1]){const u=s*13,w=32+i*8;p.box(u-1,1,w-1,u+1,1,w+1,STONE);p(u,2,w-1,CU2);p(u,2,w+1,CU2);p(u,3,w-1,CU2);p(u,3,w+1,CU2);p.box(u,4,w-1,u,6,w+1,CU2);p(u,5,w-2,CU2);p(u,5,w+2,CU2);p(u,4,w+2,CU2);p(u,4,w-2,CU2);p(u,7,w,CU1);p(u,8,w,CU2)}
    p.chest(3,6,-4,5,2);p.chest(23,1,12,4,1);p.chest(-14,6,-3,5,1)},
  /* 元大都積水潭：萬寧橋、澄清閘、鎮水獸和擠滿湖面的漕船；北邊是鼓樓（齊政樓） */
  ji(p){const H=z=>Math.max(0,Math.round(6*(1-(z/17.5)**2)))/2;for(let z=-17;z<=17;z++)for(let x=-9;x<=9;x++){const h=H(z),f=Math.floor(h),X=Math.abs(x),Zz=Math.abs(z),v=Zz<=3?-1+Math.sqrt(Math.max(0,14-z*z)):-99;for(let y=-7;y<=f;y++){if(Zz>9&&y<1)continue;if(Zz<=3&&y<=Math.min(v,f-1)){if(y<=-2)p(x,y,z,WATER);else p(x,y,z,AIR);continue}p(x,y,z,X===9&&Zz<=5?BXCO+1:y===f?(X<=1?STONE:SBRICK):(y+z)&1?STONE:BXCO+2)}if(h>f)p(x,f+1,z,BXSL);if(X===9){p(x,Math.ceil(h)+1,z,z%4===0?BXCO+1:BXWA+1);if(z%4===0)p(x,Math.ceil(h)+2,z,BXCO+1)}}
    // 鎮水獸：趴在橋邊的岸上，頭往水面探
    for(const[a,b]of[[-13,-9],[-13,9],[13,-9],[13,9]]){const s=b<0?1:-1;p.box(a-1,1,b-s*3,a+1,1,b,BXCO+2);p.box(a,2,b-s*2,a,2,b,STONE);p.box(a-1,1,b+s,a+1,2,b+s,STONE);p(a,3,b,BXCO+1);p(a-1,3,b,BXWA+1);p(a+1,3,b,BXWA+1);p(a,1,b-s*4,BXWA+1)}
    // 澄清上閘：橋西兩座石閘墩，木閘板吊起來讓船過
    for(const s of[-1,1])for(let x=-22;x<=-18;x++)for(let z=4;z<=9;z++)for(let y=-7;y<=1;y++)p(x,y,s*z,y===1?STONE:(x===-20&&z===4)?BXCO+3:BXCO+1);for(const s of[-1,1])p.box(-20,2,s*5,-20,6,s*5,BXWD+8);p.box(-20,6,-5,-20,6,5,BXWD+8);p.box(-20,3,-3,-20,5,3,BXWD+9);p.box(-23,2,8,-21,2,8,BXWA+1);
    // 漕船：湖面上一排一排
    for(const[x,z,r,m]of[[-34,0,1,0],[60,1,1,0],[-52,-14,1,10],[-54,14,1,11],[-74,-4,0,10],[-84,-4,0,11],[-94,-2,0,10],[-104,2,0,12],[-70,26,0,10],[-80,28,0,11],[-92,30,0,10],[-68,-32,0,11],[-80,-36,0,10],[-92,-34,0,0],[-116,20,0,11],[-120,-24,0,10]])rdyBoat(rdyV(p,x,-0,z,r),8,2,m,-3);
    for(const z of[-38,-12,14,36]){const x0=-44-(Math.abs(z)>30?12:0);void x0}
    for(const x of[24,40,72,96])for(const s of[-1,1]){rdyLan(p,x,s*13);if(s<0)p.box(x+4,1,s*12,x+6,1,s*12,BARREL)}for(const s of[-1,1])for(let i=0;i<3;i++)p.box(-14-i*2,1,s*14,-14-i*2,1+(i&1),s*14,BARREL);
    // 齊政樓：台座穿門洞，上面兩層樓，裡面有大鼓
    const Z=-150;for(let u=-21;u<=21;u++)for(let w=-13;w<=13;w++){const U=Math.abs(u),e=Math.abs(w);for(let y=1;y<=9;y++){const c=y>>2;if(U>21-c+1||e>13-c+1)continue;const a=U<=3&&y<=(U===3?4:5),w2=(e<=3||0)&&0;p(u,y,Z+w,a||w2?AIR:y===9?SBRICK:BXCO+2)}if(U<=19&&e<=11&&(U===19||e===11))p(u,10,Z+w,(u+w)%3?BXWA+1:SBRICK)}
    const T=rdyV(p,0,9,Z);rcbTow(T,0,[{a:15,b:8,h:7,s:3,ov:3,g:1},{a:12,b:6,h:5,ov:4,g:1}],{k:rdyK,r:BXCO+7,c:rdyR,wall:rdyW,lt:SHOJI,nx:5,rh:7,roof:{g:9,ra:5,gb:rdyR,ed:BXCO+7},un:rdyR,fl:SBRICK});for(const s of[-1,1]){for(let a=-2;a<=2;a++)for(let b=0;b<=4;b++)if(Math.hypot(a,b-2)<2.6)T(s*7+a,1+b,0,Math.hypot(a,b-2)>1.7?rdyR:SANDSTONE);}T.box(10,1,-3,10,11,-3,GLIFT);T.box(8,11,-3,9,13,-2,AIR);T(10,12,-3,AIR);
    rcbStep(rdyV(p,0,0,Z),-22,1,14,16,9,SBRICK,BXSL,1);p.box(-4,9,Z+13,-1,9,Z+16,SBRICK);p.box(-4,10,Z+11,-1,12,Z+16,AIR);p.chest(0,10,Z,5,1);p.chest(6,20,Z,5,2);p.chest(-20,2,8,5,1)}
};
const p2=(p,U,W)=>rdyV(p,U,0,W);
const rdyB2=thmAdd({k:'dynas2',real:1,H:96,n:'真實比例・中國古都當年（下）',sn:'四朝通關文牒',d:'秦咸陽宮、元大都碼頭、鄭和寶船廠和圓明園西洋樓。平面照考古與史料，看不到的部分是復原想像',in:'寶船的大小到今天還在爭論，先去船廠看看兩種說法',R:760,G:RDYG,sp:[0,20,0,.05],fr:[12,28],fb:BXCO+9,pad:4,col:rdyCol2,trees:rdyTrees2,busy:(u,w)=>{const z=rdyZn2(Math.floor(u),Math.floor(w));return z==='road'||z==='quay'||z==='yard'},
 marks:[{k:'xian',n:'秦咸陽宮',h:'出生點往西北，夯土高台上的宮殿和十二銅人',u:RDYX[0],w:RDYX[1],r:36,br:88,nf:1,lod:2,a:[0,72]},
  {k:'hai',n:'海晏堂',h:'出生點往北，西洋樓最大的一座，前面有十二生肖噴水池',u:RDYQ[0],w:RDYQ[1],r:36,br:58,nf:1,lod:2,a:[-44,0]},
  {k:'dashui',n:'大水法與遠瀛觀',h:'海晏堂再往東，巨大的石龕和噴水池',u:RDYF[0],w:RDYF[1],r:34,br:62,nf:1,lod:2,a:[0,22]},
  {k:'dock',n:'寶船廠六作塘',h:'出生點往東南，長 421 公尺的造船塘',u:RDYD[0],w:RDYD[1],r:50,br:190,nf:1,lod:2,a:[-46,-30]},
  {k:'ship',n:'鄭和寶船',h:'船廠東邊的江上，順著棧橋走上甲板',u:RDYS[0],w:RDYS[1],r:38,br:82,nf:1,lod:2,a:[-36,0]},
  {k:'ji',n:'積水潭與萬寧橋',h:'出生點往西南，大運河最北端的碼頭',u:RDYJ[0],w:RDYJ[1],r:44,br:180,nf:1,lod:2,a:[0,-22]}],
 zone:(u,w)=>({river2:'長江邊',dock:'六作塘',yard:'寶船廠',lake:'積水潭',canal:'通惠河',quay:'碼頭',song:'大都街市',road:'大道',yuan:'圓明園西洋樓',qin:'咸陽宮',field:'田野'})[rdyZn2(Math.floor(u),Math.floor(w))],loot:rdyLoot,spawn:rdySpawn,onStamp(n,N){if(n===N)achieve('rdytb')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#a8cce4',0,0,120,72);R('#4a88b8',60,54,60,18);R('#8ab070',0,54,60,18);R('#e8e6e0',4,32,46,24);R('#3a6ac0',2,26,50,6);for(let i=0;i<8;i++)R('#7a98b0',7+i*5.6,38,3,12);R('#5a3a24',64,48,52,9);R('#a8342a',64,46,52,2);for(const x of[72,86,100]){R('#5a3a24',x,14,2,34);R('#e4cf98',x-6,18,13,24);for(let i=0;i<4;i++)R('#5a3a24',x-6,18+i*7,13,1)}}});
for(const m of rdyB2.marks)m.build=RDYBB[m.k];
ACHV.push(['rdytb','四朝行腳','走遍咸陽宮、大都碼頭、寶船廠和圓明園西洋樓']);
