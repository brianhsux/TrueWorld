'use strict';
/* 真實比例：曼谷與新加坡。1 格 = 1 公尺，u 往東、w 往南。
   曼谷（bangkok1）：鄭王廟中央塔 82 公尺（從底到頂；也有 67 的說法）、底座周長 234 公尺；臥佛長 46、高 15 公尺；
   婆羅浮屠底邊 123 公尺、頂端 35 公尺。玉佛寺、節基皇殿、海神廟的岩島、大城遺址的尺寸是估的。
   新加坡（singapore1）：濱海灣金沙 207 公尺、空中花園 340 公尺；魚尾獅 8.6 公尺；擎天樹 25～50 公尺、空中走道長 128 高 22 公尺；
   星耀樟宜 205×154 公尺、雨漩渦 40 公尺。不同國家的景點放在同一個世界，距離比實際短很多 */
function rsbLine(p,a,b,k){const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])*1.2));for(let i=0;i<=n;i++){const q=i/n;p(a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q,a[2]+(b[2]-a[2])*q,k)}}
function rsbPalm(p,u,w,H=8,y=0){for(let i=1;i<=H;i++)p(u,y+i,w,BXWD+24);for(let k=0;k<8;k++)for(let q=1;q<=4;q++)p(u+Math.round(Math.cos(k*.785)*q),y+H+(q<3?1:q<4?0:-1),w+Math.round(Math.sin(k*.785)*q),LEAVES);p(u,y+H+1,w,LEAVES)}
const rsbMd=(a,n)=>((a%n)+n)%n;
function rsbDome(p,U,Y,W,r,hd,hh,m,bul=.1){const R=y=>{if(y<hd)return r;const t=(y-hd)/hh;return t>1?-1:t<.34?r*(1+bul*Math.sin(t/.34*Math.PI)):r*Math.pow(Math.max(0,1-Math.pow((t-.34)/.66,1.75)),.62)};for(let y=0;y<=hd+hh;y++){const q=R(y),lo=Math.min(q,Math.max(0,R(y+1)))-1.15,M=Math.ceil(q);for(let a=-M;a<=M;a++)for(let c=-M;c<=M;c++){const d=Math.hypot(a,c);if(d<=q+.25&&d>lo)p(U+a,Y+y,W+c,m(Math.atan2(c,a),(y-hd)/hh,y))}}}
const rsbLoot=()=>[[GINGOT,2,7,.6],[EMERALD,3,8,.6],[BREAD,2,4,.5],[PEARL,1,2,.35],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]];
function rsbBr(put,u,Y,w,H,R,k,lf){for(let y=1;y<=H;y++)put(u,Y+y,w,k,1);for(let y=-1;y<=2;y++)for(let a=-R;a<=R;a++)for(let c=-R;c<=R;c++){const d=Math.hypot(a,c)+Math.abs(y-.5)*.7;if(d<=R-.1&&(d<R-1||hash(u+a,y,w+c)<.8))put(u+a,Y+H+y,w+c,lf)}}
const RSBG=12,rsbLamp=(p,u,w,y=0)=>{p.box(u,y+1,w,u,y+4,w,BXPN+1);p(u,y+5,w,GLOW)};
/* 旋轉體的外殼：rf(y) 半徑、m(角度,y) 顏色 */
function rsbRev(p,U,Y,W,H,rf,m){for(let y=0;y<=H;y++){const q=rf(y);if(q<0)continue;const lo=Math.min(q,Math.max(0,y<H?rf(y+1):0))-1.2,M=Math.ceil(q);for(let a=-M;a<=M;a++)for(let c=-M;c<=M;c++){const d=Math.hypot(a,c);if(d<=q+.3&&d>lo)p(U+a,Y+y,W+c,m(Math.atan2(c,a),y,d))}}}
/* 折角方形的外殼（高棉式塔、佛塔基座） */
function rsbSq(p,U,Y,W,H,rf,m,cut=1.62){for(let y=0;y<=H;y++){const q=rf(y),n=y<H?rf(y+1):0,I=(a,c,r)=>Math.max(a,c)<=r&&a+c<=r*cut+.6,M=Math.ceil(q);for(let a=-M;a<=M;a++)for(let c=-M;c<=M;c++){const A=Math.abs(a),C=Math.abs(c);if(I(A,C,q)&&!(I(A,C,q-1.05)&&I(A,C,n)))p(U+a,Y+y,W+c,m(a,y,c,q))}}}
/* 泰式多層山牆屋頂：ax=0 屋脊沿 u、1 沿 w；L 半長、b 半寬、A 瓦色、B 鑲邊、st 坡度、gd 山牆 */
function rsbRoof(p,ax,U,W,L,b,H,A,B,st=1.4,gd=GOLDL,ed=[3,7]){const q=(t,y,d,k)=>ax?p(U+d,y,W+t,k):p(U+t,y,W+d,k),sc=e=>e<ed[0]?.74:e<ed[1]?.87:1;for(let t=-L;t<=L;t++){const e=L-Math.abs(t),s=sc(e),g=e===0||e===ed[0]||e===ed[1];for(let d=-b;d<=b;d++){const x=b-Math.abs(d),f=x=>H+Math.round((x*st+(x>b*.55?(x-b*.55)*.5:0))*s),y=f(x);for(let v=x?Math.min(y,f(x-1)+1):y;v<=y;v++)q(t,v,d,d===0?BXCO+6:g||x<2||x===Math.round(b*.5)?B:A);if(g)for(let v=H;v<f(x-1);v++)q(t,v,d,(v+Math.abs(d))%3===0?B:gd)}if(g){const y=H+Math.round((b*st+b*.225)*s),o=t<0?-1:1;q(t,y+1,0,GOLDL);q(t+o,y+2,0,GOLDL);q(t+o,y+3,0,GOLDL);for(const z of[-1,1])q(t+o,H+1,z*(b+1),GOLDL)}}}
/* 鐘形佛塔 */
const rsbChd=(R,H)=>y=>{const t=y/H;return t<.16?R*(1-Math.floor(t/.04)*.075):t<.2?R*.76:t<.42?R*(.7-.16*Math.pow((t-.2)/.22,1.5)-(t>.36?(t-.36)*2.6:0)):t<.47?R*.33:Math.max(.4,R*.26*(1-(t-.47)/.5)+((y&1)?.35:0))};
/* 高棉式塔：玉米筒形 */
const rsbPr=(R,H)=>y=>{const t=y/H;return t<.3?R*(1-Math.floor(t/.1)*.14):t<.55?R*.58+(y%5===0?.6:0):t<.92?R*.58*Math.pow(1-Math.pow((t-.55)/.4,2.2),.6)+(y%3===0?.5:0):.4};
/* 守門的夜叉像，高 6 公尺 */
function rsbYak(p,u,w,f,K,s=1){const q=(a,y,c,k)=>p(f?u+c:u+a,y,f?w+a:w+c,k);for(let a=-1;a<=1;a++)for(let c=0;c<2;c++){q(a,1,c,CALCITE);if(a)q(a,2,c,K);q(a,3,c,GOLDL);q(a,4,c,K)}q(-2,4,0,K);q(2,4,0,K);q(-2,3,-1,K);q(2,3,-1,K);q(0,5,0,K);q(0,5,1,K);q(0,6,0,GOLDL);q(0,7,0,GOLDL);for(let y=1;y<=3;y++)q(0,y,-1,BXCO+6)}
/* 小船：d=0 沿 u、1 沿 w */
function rsbBoat(p,u,w,d,n,L=3,K=BXWD+1){const q=(a,y,c,k,m)=>d?p(u+c,y,w+a,k,m):p(u+a,y,w+c,k,m),F=[MELON,PUMPKIN,BXCO+6,BXCO+4,LEAVES,BXCO+5];for(let a=-L;a<=L;a++){q(a,0,0,K);if(Math.abs(a)<L){q(a,0,1,K);if(a%2===0){q(a,1,0,F[(n+a+6)%6]);q(a,1,1,F[(n+a+9)%6])}}else q(a,1,0,K)}if(n%2===0){q(0,2,0,FENCE);q(0,3,0,FENCE);for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++)q(a,4,c,(n&2)?BXCO+4:BXCO+9);q(0,5,0,BXCO+6)}}
/* 中空的房子：四面牆，f(沿牆位置,y,面) 給方塊 */
function rsbBox(p,u0,w0,u1,w1,H,f){for(let u=u0;u<=u1;u++)for(let w=w0;w<=w1;w++){const a=u===u0||u===u1,c=w===w0||w===w1;if(!a&&!c)continue;for(let y=1;y<=H;y++){const k=f(a?w-w0:u-u0,y,a?(u===u0?3:1):(w===w0?0:2),a&&c);if(k!=null)p(u,y,w,k)}}}

/* ==================== 第一個世界：曼谷和鄰近的古蹟 ==================== */
const rsbRv=w=>-236+14*Math.sin(w/170);
/* 0 稻田 1 曼谷老城 2 昭披耶河 3 吞武里 4 水上市場 5 大城 6 爪哇 7 海 8 峇里 */
function rsbZ(u,w){if(w>600+7*Math.sin(u/40))return 7;const d=u-rsbRv(w);if(Math.abs(d)<136)return 2;if(d<0)return w<-110&&w>-400?4:w>400?0:3;if(w<-400)return u<330?5:0;if(u>330)return w>60?6:0;return w>=350?8:1}
const rsbPal=(u,w)=>u>=-6&&u<=146&&w>=-296&&w<=-60;
const rsbNear=(u,w)=>rsbPal(u,w)||Math.abs(u-70)<=66&&Math.abs(w-70)<=58;
const rsbHj=(u,w)=>{const d=Math.hypot(u-560,w-330);return Math.max(0,Math.round(Math.min(1,Math.max(0,(d-96)/140),Math.max(0,(u-340)/60))*(16+12*Math.sin(u/61)*Math.sin(w/47)+6*Math.sin(u/27+w/33))))};
const rsbKh=w=>Math.abs(rsbMd(w+30,90)-45)<5;
/* 老城的店屋：三層、淡黃牆、綠百葉窗、紅瓦 */
function rsbShop(u,w,set,G){const bu=rsbMd(u+5,70),bw=rsbMd(w+9,48);if(bu>=60||bw>=38){set(G,bu===60||bu===69||bw===38||bw===47?BXCO+2:(bu===64&&bw<38&&(w&3)<2||bw===42&&bu<60&&(u&3)<2)?BXCO:ROAD);return}
  const r=bw<14?0:bw>23?1:2,z=r===1?37-bw:bw,i=Math.floor((u+5)/70)*12+(bu/5|0),j=Math.floor((w+9)/48)*2+r;if(r===2){set(G,(bw===18||bw===19)?BXCO+1:GRASS);return}
  const a=Math.floor((u+5)/70)*70-5,c=Math.floor((w+9)/48)*48-9;if(rsbNear(a,c)||rsbNear(a+59,c)||rsbNear(a,c+37)||rsbNear(a+59,c+37)||[[a,c],[a+59,c],[a,c+37],[a+59,c+37]].some(([e,f])=>rsbZ(e,f)!==1)){set(G,(u+w)%7===0?BXCO+2:BXCO+1);return}
  const x=bu%5,h=hash(Math.floor((u+5)/70),1,j),H=h<.6?10:h<.85?7:14,K=[BXCO+6,SANDSTONE,CALCITE,TERRA+1,BXCO+8,SANDSTONE][h*37%6|0],T=BXCO,e=z===0||z===13||bu===0||bu===59,fl=y=>y<5?y:(y-5)%3;set(G,z===0?BXCO+1:BXWD+1);
  if(e){for(let y=1;y<=H;y++){const o=z===0&&x>0&&x<4;set(G+y,z===0&&x===0?T:y<4?(o?(hash(i,4,j)<.4?BXWD+9:y===3?BXCO+7:x===2?BXWD+17:GLASS):K):y===4?T:fl(y)!==2&&o&&x!==2?(BXCO+7):fl(y)===0&&y>5?T:K)}}else set(G+4,BXWD+1);
  const q=Math.min(z,13-z);set(G+H+1+(q*.7|0),q===6?BXCO+2:TERRA);if(q&&(bu===0||bu===59))for(let y=H+1;y<H+1+(q*.7|0);y++)set(G+y,K);if(z===0)set(G+H+1,T)}
function rsbCol(u,w,set){set(0,BEDROCK);const G=RSBG,t=rsbZ(u,w);
  if(t===7||t===2){const k=t===7?Math.min(9,Math.max(0,(w-600)/9)):Math.min(7,(136-Math.abs(u-rsbRv(w)))/3),b=Math.max(2,Math.round(G-2-k));for(let y=1;y<=b;y++)set(y,y===b?SAND:STONE);for(let y=b+1;y<G;y++)set(y,WATER);return}
  for(let y=1;y<G;y++)set(y,y>G-3?DIRT:STONE);
  const wet=()=>{set(G-3,DIRT);set(G-2,WATER);set(G-1,WATER);set(G,AIR)};
  if(t===6){const h=rsbHj(u,w);for(let y=0;y<=h;y++)set(G+y,y===h?GRASS:DIRT);return}
  if(t===5){const d=Math.hypot((u-110),(w+570));if(d<92){set(G,hash(u>>1,1,w>>1)<.12?BRICK:GRASS);return}if(Math.abs(u-110)<5||Math.abs(w+470)<4){set(G,RSAND);return}set(G,GRASS);const a=rsbMd(u,57)-28,c=rsbMd(w,53)-26,n=hash(Math.floor(u/57),7,Math.floor(w/53));if(n<.55&&u>-80){const q=Math.max(Math.abs(a),Math.abs(c)),H=9+(n*22|0);if(q<=6){const y=Math.round(q>4?2:q>3?4:H*(1-Math.pow(q/4,.8))+3);for(let v=1;v<=y;v++)set(G+v,hash(u,v,w)<.12?MOSSY:BRICK)}}return}
  if(t===4||t===3){if(rsbKh(w)&&u>-700&&!(w>60&&w<170&&u>-520)){wet();return}if(t===4&&Math.abs(u+470)<5&&w>-330&&w<-130){wet();return}if(t===4&&Math.hypot(u+470,w+240)<74||t===3&&Math.hypot(u+440,w-110)<72){set(G,GRASS);return}
    // 果園的田埂和高腳屋
    const a=rsbMd(u,26),c=rsbMd(w,45),n=hash(Math.floor(u/26),3,Math.floor(w/45));if(a<18&&c>=4&&c<16&&n<.5&&rsbZ(u-a,w)===t&&rsbZ(u-a+17,w)===t){const e=a===3||a===13||c===5||c===14;set(G,GRASS);if(a>=3&&a<=13&&c>=5&&c<=14){if((a===3||a===13)&&(c===5||c===14))for(let y=1;y<3;y++)set(G+y,BXWD);set(G+3,BXWD+1);if(e)for(let y=4;y<=6;y++)set(G+y,y===5&&(a+c)%3===0?AIR:BXWD+1);const q=Math.min(a-3,13-a);set(G+7+q,n<.25?TERRA:BXCO+2);if((c===5||c===14))for(let y=7;y<7+q;y++)set(G+y,BXWD+9)}return}set(G,a>21&&t===4?MOSS:GRASS);return}
  if(t===8){const h=Math.max(0,Math.min(5,Math.floor((w-380)/18))),k=w>560?Math.max(0,5-Math.floor((w-560)/6)):h,f=Math.abs(rsbMd(w,18))===0;const H=Math.min(h,k);for(let y=0;y<=H;y++)set(G+y,y===H?(w>575?SAND:f?GRASS:MOSS):DIRT);if(!f&&w<560&&w>385&&hash(u,2,w)<.55)set(G+H+1,TALLGRASS);return}
  if(t===0){const a=rsbMd(u,44),c=rsbMd(w,36);if(a<2||c<2){set(G,GRASS);return}if(rsbMd(u,220)<6){set(G,ROAD);return}const n=hash(Math.floor(u/44),5,Math.floor(w/36));if(n<.35){wet();return}set(G,MOSS);if(hash(u,3,w)<.6)set(G+1,TALLGRASS);return}
  if(rsbPal(u,w)){const e=u===-6||u===146||w===-296||w===-60;set(G,e?CALCITE:Math.abs(u-70)<14?BXCO+1:GRASS);if(e){const o=(u===-6||u===146)&&Math.abs(w+172)<4||w===-60&&Math.abs(u-70)<4||w===-296&&Math.abs(u-70)<4;for(let y=1;y<=6;y++)set(G+y,o&&y<6?AIR:y===6?((u+w)&1?CALCITE:AIR):CALCITE)}return}
  if(rsbNear(u,w)){const e=Math.abs(u-70)===66||Math.abs(w-70)===58;set(G,BXCO+1);if(e&&!(Math.abs(u-70)<5||Math.abs(w-70)<5))for(let y=1;y<=4;y++)set(G+y,y===4?TERRA:CALCITE);return}
  rsbShop(u,w,set,G)}
function rsbTr(u,w,put){const t=rsbZ(u,w),r=hash(u,11,w),G=RSBG;if(t===6){const d=Math.hypot(u-560,w-330);if(d<92)return;const y=G+rsbHj(u,w);if(r<.012)(r<.006?rsbPalm((a,b,c,k)=>put(a,b,c,k,1),u,w,9+(hash(u,12,w)*7|0),y):rsbBr(put,u,y,w,7+(r*500|0),3,LOG,LEAVES));else if(r>.95)put(u,y+1,w,r>.975?FERN:TALLGRASS);return}
  if(t===3||t===4){if(rsbKh(w)||rsbKh(w-2)||rsbKh(w+2)||Math.hypot(u+440,w-110)<76||Math.hypot(u+470,w+240)<76)return;const a=rsbMd(u,26),c=rsbMd(w,45);if(a<20&&c<20)return;if(r<.014)(r<.009?rsbPalm((a,b,c,k)=>put(a,b,c,k,1),u,w,7+(hash(u,12,w)*6|0),G):rsbBr(put,u,G,w,5,3,LOG,LEAVES));return}
  if(t===5){if(Math.hypot(u-110,w+570)<95)return;if(r<.004)rsbBr(put,u,G,w,6,4,LOG,LEAVES);else if(r>.97)put(u,G+1,w,TALLGRASS);return}
  if(t===1&&!rsbNear(u,w)){const bw=rsbMd(w+9,48),bu=rsbMd(u+5,70);if((bw===16||bw===21)&&bu>3&&bu<56&&bu%9===4&&!rsbNear(u+10,w)&&!rsbNear(u-10,w)&&!rsbNear(u,w+10)&&!rsbNear(u,w-10))rsbBr(put,u,G,w,5,2,LOG,LEAVES);return}
  if(t===0&&rsbMd(u,44)===0&&r<.12)rsbPalm((a,b,c,k)=>put(a,b,c,k,1),u,w,9,G)}

const RSBMU=[SANDSTONE,GOLDL,TERRA+1,SANDSTONE,GOLDL,TERRA,BXWD+9,SANDSTONE,TERRA+1,BXCO+7,GOLDL,BXCO+12],rsbMur=(a,y,b)=>RSBMU[hash(a,y,b)*12|0];
/* 七層尖頂（王宮的攢尖頂） */
const rsbPsr=(R,H)=>y=>{const t=y/H;return t<.55?R*(1-Math.floor(t/.079)*.115)-((y%3)?0:.5):t<.62?R*.2:Math.max(.3,R*.16*(1-(t-.62)/.38))};
const rsbPsm=(A,B)=>(a,y,c,q)=>y%4===0?B:Math.abs(a)===Math.abs(c)||a===0||c===0?GOLDL:A;

/* ---- 玉佛寺 ---- */
function rsbKaew(p){for(let u=-54;u<=54;u++)for(let w=-50;w<=50;w++){const a=Math.abs(u),c=Math.abs(w),m=Math.max(a-50,c-46);p(u,0,w,m>=0?BXCO+1:(rsbMd(u,4)===0||rsbMd(w,4)===0)?BXCO+1:CALCITE);if(m<0)continue;const g=c<=2&&a>=50||a<=2&&c>=46,L=c-46>a-50?u:w;
    if(m===4)for(let y=1;y<=7;y++)p(u,y,w,g&&y<6?AIR:y===7?BXCO+5:CALCITE);else if(m===3&&!g)for(let y=1;y<=5;y++)p(u,y,w,y===1||y===5?GOLDL:rsbMur(L,y,c>a?3:5));else if(m===0&&rsbMd(L,4)===0&&!g)for(let y=1;y<=5;y++)p(u,y,w,y===5?GOLDL:CALCITE);p(u,7+(m===2?2:m===1||m===3?1:0),w,m===0||m===4?BXCO+7:BXCO+5);if(m===2&&rsbMd(L,10)===0)p(u,6,w,LANTERN)}
  for(const s of[-1,1]){rsbRoof(p,0,s*52,0,5,6,8,BXCO+5,BXCO+7,1.4,GOLDL,[2,99]);rsbRoof(p,1,0,s*48,5,6,8,BXCO+5,BXCO+7,1.4,GOLDL,[2,99]);const K=[[BXCO+7,BXCO+4],[BXCO,BXCO+9]][s>0?1:0];rsbYak(p,s*45,-6,1,K[0]);rsbYak(p,s*45,5,1,K[1]);rsbYak(p,-6,s*42,0,K[1]);rsbYak(p,6,s*42,0,K[0])}
  // 大雄寶殿：48×22 公尺（估）
  const X=6,Z=22;for(let y=1;y<=2;y++)p.box(X-32+y,y,Z-17+y,X+32-y,y,Z+17-y,y===2?CALCITE:BXCO+1);for(let u=-28;u<=28;u+=4)for(const s of[-1,1])p.box(X+u,3,Z+s*13,X+u,12,Z+s*13,(u&4)?GOLDL:BXCO+9);for(const s of[-1,1])for(const w of[-9,-5,5,9])p.box(X+s*28,3,Z+w,X+s*28,12,Z+w,GOLDL);
  rsbBox(p,X-24,Z-10,X+24,Z+10,12,(t,y,f,c)=>{if(y<3)return CALCITE;const n=f%2?Math.abs(t-10):Math.abs(rsbMd(t,6)-3);if(f%2){if(n<2&&y<9)return AIR;if(Math.abs(n-6)<2&&y<9)return y===8?GOLDL:BXWD+17}else if(n<2&&y>4&&y<10)return n===1||y===9?GOLDL:BXWD+17;return c||y===3||y>10?GOLDL:(t+y)%4===0?SGLASS+2:(t-y)%4===0?BXCO+9:GOLDL});
  p.box(X-23,2,Z-9,X+23,2,Z+9,BXCO+4);for(let u=-28;u<=28;u++)for(let w=-13;w<=13;w++)p(X+u,13,Z+w,rsbMd(u,4)===0&&rsbMd(w,4)===0?GLOW:Math.abs(u)<24&&Math.abs(w)<10?BXCO+4:GOLDL);rsbRoof(p,0,X,Z,30,15,14,BXCO+5,BXCO+9,1.25);
  for(let u=-21;u<=21;u++)for(const s of[-1,1])for(let y=5;y<=11;y++)if(Math.abs(rsbMd(u+24,6)-3)>1)p(X+u,y,Z+s*9,rsbMur(u,y,s+7));for(let i=0;i<8;i++){const h=8-i;p.box(X-16-h,3+i,Z-(h>>1)-1,X-16+(h>>1),3+i,Z+(h>>1)+1,i&1?BXCO+9:GOLDL)}p(X-16,11,Z,BXCO+7);p(X-16,12,Z,GOLDL);for(const s of[-1,1]){p.box(X-10,3,Z+s*5,X-10,7,Z+s*5,GOLDL);p(X-10,8,Z+s*5,GLOW)}for(let u=-16;u<=20;u+=9)for(const s of[-1,1]){p.box(X+u,10,Z+s*4,X+u,12,Z+s*4,CHAIN);p(X+u,9,Z+s*4,GLOW)}p.chest(X+20,3,Z+7,4,2);p(X+18,3,Z-7,SEALAN);
  // 北側高台：金塔、藏經閣、碧隆天神殿
  for(let y=1;y<=2;y++)p.box(-46+y,y,-42+y,44-y,y,-7-y,y===2?CALCITE:BXCO+1);for(let u=-43;u<=41;u++)for(const w of[-39,-10])if(Math.abs(rsbMd(u,28)-10)>3)p(u,3,w,BXWA);
  rsbRev(p,-30,3,-25,38,rsbChd(11.5,38),(g,y)=>GOLDL);for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]]){p.box(-30+a*10-1,3,-25+c*10-1,-30+a*10+1,8,-25+c*10+1,GOLDL);p(-30+a*10,9,-25+c*10,GOLDL);p(-30+a*10,10,-25+c*10,GOLDL)}
  rsbBox(p,-9,-31,3,-19,13,(t,y,f,c)=>y<3?null:Math.abs(t-6)<2&&y<9?(y===8?GOLDL:BXWD+17):c?BXCO:(t+y)%3===0?BXCO+7:GOLDL);for(let a=-8;a<=8;a+=4)for(let c=-8;c<=8;c+=4)if(Math.max(Math.abs(a),Math.abs(c))===8)p.box(-3+a,3,-25+c,-3+a,13,-25+c,(a+c)%8?BXCO+9:GOLDL);p.box(-12,14,-34,6,14,-16,GOLDL);rsbSq(p,-3,15,-25,25,rsbPsr(9,25),rsbPsm(GOLDL,BXCO+7),2);
  const U=26;for(const ax of[0,1]){const f=(t,y,s,c)=>y<3?null:c||y===3||y>10?GOLDL:s%2===(ax?0:1)&&Math.abs(t-4)<2&&y<9?BXWD+17:(t+y)%3===0?BXCO+8:(t*3+y)%5===0?GOLDL:BXCO+9;ax?rsbBox(p,U-4,-36,U+4,-14,12,f):rsbBox(p,U-13,-29,U+13,-21,12,f);rsbRoof(p,ax,U,-25,ax?13:15,7,13,BXCO+5,BXCO+7,1.35)}rsbSq(p,U,20,-25,20,rsbPr(5.5,20),(a,y)=>y%3===0?BXCO+7:GOLDL);
  // 東側一排八座瓷磚塔
  for(let i=0;i<8;i++)rsbSq(p,61,1,-42+i*12,14,rsbPr(3.4,14),(a,y,c)=>[BXCO,BXCO+9,BXCO+11,BXCO+7,BXCO+2,BXCO+8,BXCO+4,BXCO+6][i]);for(const[a,c]of[[-46,40],[42,40],[-46,8],[44,4]])rsbLamp(p,a,c);p.chest(-47,1,20,1,1)}

/* ---- 節基皇殿 ---- 西式牆身、泰式屋頂和三座尖頂；西邊是兜率宮 */
function rsbChak(p){const C=14,W=CALCITE,Y=SANDSTONE;for(let u=-66;u<=70;u++)for(let w=-40;w<=44;w++)p(u,0,w,w<-4&&w>-36&&Math.abs(u-C)>5&&Math.abs(u-C)<46&&Math.abs(u+C-0)>0?GRASS:BXCO+1);
  const f=(t,y,s,c)=>{if(c||t%6===0)return W;if(y===5||y===10||y===15)return W;const n=rsbMd(t,6)-3,o=Math.abs(n)<2;return o&&(y>1&&y<5&&!(y===4&&n)||y>6&&y<10&&!(y===9&&n)||y>11&&y<14)?GLASS:y<5?BXCO+1:Y};
  rsbBox(p,C-44,4,C+44,18,15,f);p.box(C-43,0,5,C+43,0,17,BXWD+1);rsbRoof(p,0,C,11,46,9,16,BXCO+7,BXCO+5,1.3);p.box(C-44,15,4,C+44,15,18,W);
  for(const k of[-38,0,38]){const x=C+k,b=k?8:9;p.box(x-b+1,1,-3,x+b-1,15,22,AIR);rsbBox(p,x-b,-4,x+b,23,16,(t,y,s,c)=>s===0&&Math.abs(t-b)<2&&y<5?AIR:f(t+(6-b%6),y,s,c));p.box(x-b,0,-4,x+b,0,23,BXWD+1);p.box(x-b,16,-4,x+b,16,23,W);for(const a of[-b,-3,3,b])p.box(x+a,1,-6,x+a,14,-6,W);p.box(x-b,15,-6,x+b,15,-5,W);rsbRoof(p,1,x,9,16,b+2,17,BXCO+7,BXCO+5,1.3);rsbRoof(p,0,x,9,b+6,8,17,BXCO+7,BXCO+5,1.3);rsbSq(p,x,27,9,k?20:25,rsbPsr(k?7:8,k?20:25),rsbPsm(BXCO+7,GOLDL),2);for(const w of[1,9,17])p(x,14,w,GLOW)}
  for(const s of[-1,1])for(let i=0;i<8;i++){p.box(C+s*(2+i),1,-14+(0),C+s*(2+i),1+0,-14,W)}for(let i=0;i<5;i++)for(const s of[-1,1])rsbBr((a,y,c,k)=>p(a,y,c,k),C+s*(12+i*7),0,-20,2,2,LOG,LEAVES);
  p.box(C-1,1,8,C+1,3,8,BXCO+4);p.box(C-1,4,8,C+1,4,8,GOLDL);p.box(C-1,1,9,C+1,1,10,GOLDL);p.chest(C+6,1,18,4,1);for(let w=-3;w<16;w++)p(C,0,w,BXCO+4);
  const D=-46;for(const ax of[0,1]){const g=(t,y,s,c)=>y<3?BXCO+1:c||y===3||y>11?W:Math.abs(rsbMd(t,5)-2)<1&&y>4&&y<10?GOLDL:W;ax?rsbBox(p,D-6,-10,D+6,26,13,g):rsbBox(p,D-18,2,D+14,14,13,g);rsbRoof(p,ax,D-(ax?0:2),8,ax?20:17,8,14,BXCO+7,BXCO+5,1.35)}rsbSq(p,D,24,8,28,rsbPsr(8,28),rsbPsm(BXCO+7,GOLDL),2);for(const u of[-20,C,48])rsbLamp(p,u,-30);rsbYak(p,C-5,-34,0,BXCO+7);rsbYak(p,C+5,-34,0,BXCO+4)}

/* ---- 臥佛寺 ---- 臥佛長 46、高 15 公尺；殿堂 70×26（估） */
function rsbPho(p){const Z=20,L=35,B=13;for(let u=-64;u<=64;u++)for(let w=-56;w<=56;w++)if(Math.hypot(u,w)<72)p(u,0,w,rsbMd(u,5)===0||rsbMd(w,5)===0?BXCO+2:BXCO+1);
  p.box(-L-3,1,Z-B-3,L+3,1,Z+B+3,CALCITE);for(let u=-L-2;u<=L+2;u+=5)for(const s of[-1,1])p.box(u,2,Z+s*(B+2),u,16,Z+s*(B+2),CALCITE);
  rsbBox(p,-L,Z-B,L,Z+B,18,(t,y,f,c)=>{if(y<2)return CALCITE;const n=f%2?Math.abs(t-B):Math.abs(rsbMd(t,7)-3);if(f%2&&(Math.abs(n-9)<2)&&y<8)return y===7?GOLDL:AIR;if(!(f%2)&&n<2&&y>4&&y<12)return n===1&&y>10||y===11?GOLDL:n?BXWD+17:GLASS;return CALCITE});
  for(let u=-L-2;u<=L+2;u++)for(let w=-B-2;w<=B+2;w++)p(u,19,Z+w,rsbMd(u,5)===2&&rsbMd(w,6)===0?GLOW:rsbMd(u,5)===2||rsbMd(w,6)===0?GOLDL:BXCO+4);rsbRoof(p,0,0,Z,L+4,B+4,20,BXCO+5,BXCO+7,1.05);p.box(-L+1,1,Z-B+1,L-1,1,Z+B-1,BXCO+1);
  for(let u=-L+1;u<L;u++)for(const s of[-1,1])if(Math.abs(rsbMd(u+L,7)-3)>1)for(let y=4;y<=16;y++)p(u,y,Z+s*(B-1),rsbMur(u,y,s+20));for(let u=-31;u<=31;u++)for(let y=12;y<=15;y++)p(u,y,Z-B+1,rsbMur(u,y,33));
  // 佛像：頭在東、臉朝南，右手托著頭
  const X=0,S=Z+0,H=x=>x<-19?6:x<-4?6.5+(x+19)*.17:x<3?9.3:x<8?8.6+(x-3)*.5:x<13?11.2-Math.abs(x-11)*.5:7,D=x=>x<-19?2.6:x<-4?3.1+(x+19)*.07:x<8?4.2:4.6;p.box(-26,2,S-6,25,2,S+6,BXCO+1);for(let u=-26;u<=25;u++)for(const s of[-6,6])p(u,2,S+s,u%2?GOLDL:BXCO+4);
  for(let x=-22;x<=14;x++){const h=H(x),d=D(x);for(let y=0;y<=h;y++)for(let c=-5;c<=5;c++){const q=((y-h/2)/(h/2+.3))**2+(c/d)**2;if(q<=1.05&&(q>.45||x===-22||x===14||y===0))p(X+x,3+y,S+c,c>1&&(x+22)%9===0&&y<h-1?BXCO+5:GOLDL)}}
  for(let y=3;y<=9;y++)for(let c=-2;c<=2;c++){const m=Math.abs(y-6)+Math.abs(c);p(-23,y,S+c,y===6&&c===0||y===9?GOLDL:m===2?BXCO:BXCO+3)}
  for(let i=0;i<3;i++)p.box(15+i,3+i*0,S-4,23,3+i,S+4,i&1?GOLDL:BXCO+9);gtBall(p,18,12,S,(3.6),(a,b,c)=>a+b*.35>2.4?BXCO+3:GOLDL,4.1,3.3);gtBall(p,22,14,S,1.6,BXCO+3);p.box(24,15,S,24,16,S,GOLDL);p.box(18,6,S+2,20,10,S+3,GOLDL);p.box(13,3,S+3,20,5,S+4,GOLDL);rsbLine(p,[11,12,S+3],[-2,11,S+3],GOLDL);rsbLine(p,[11,13,S+3],[-2,12,S+2],GOLDL);rsbLine(p,[-2,11,S+3],[-10,9,S+2],GOLDL);
  for(const x of[16,17])p(x,12,S+(x===16?3:4),GOLDL);p(17,14,S+3,BXCO);p(17,11,S+3,BXCO);p(16,14,S+3,BXCO+3);p(16,11,S+3,BXCO+3);p(19,13,S+4,GOLDL);p.box(15,10,S+2,15,13,S+2,BXCO+4);
  // 殿柱、一百零八個銅缽
  for(let u=-30;u<=30;u+=6)for(const s of[-1,1]){if(s>0&&u>12&&u<22)continue;p.box(u,2,S+s*8,u,18,S+s*8,(u/6)&1?BXCO+7:BXCO+9);for(let y=3;y<18;y+=3)p(u,y,S+s*8,GOLDL);p(u,11,S+s*9,LANTERN)}for(let i=0;i<54;i++)for(const w of[0,1])p(-27+i,2,Z-B+2+w,CAUL);for(let u=-24;u<=24;u+=4)p(u,2,S+6,GLOW);for(const u of[-20,-8,4,16,24]){p.box(u,16,S+5,u,18,S+5,CHAIN);p(u,15,S+5,GLOW)}p.chest(31,2,S+4,0,2);p(-31,2,S+5,SEALAN);p(28,2,S+7,SEALAN);
  // 四座王塔（約 42 公尺）和圍廊邊的小塔
  [[BXCO+7,BXCO+6],[BXCO,BXCO+5],[BXCO+6,BXCO+7],[BXCO+9,BXCO+6]].forEach(([k,e],i)=>{const x=-36+i*24;rsbSq(p,x,1,-28,41,rsbChd(8.5,41),(a,y,c)=>y<2?CALCITE:y%5===0?e:(a+c+y)%4===0?BXCO:k,1.7);p.disc(x,0,-28,10,CALCITE)});for(let i=0;i<13;i++)rsbSq(p,-48+i*8,1,-47,11,rsbChd(2.7,11),(a,y)=>y%3===0?BXCO+5:CALCITE,1.7);
  for(const u of[-58,58])for(const w of[-14,14])rsbBr((a,y,c,k)=>p(a,y,c,k),u,0,w,5,3,LOG,LEAVES);rsbYak(p,-5,-13,0,BXCO+2);rsbYak(p,5,-13,0,BXCO+2);for(const u of[-24,24])rsbLamp(p,u,-13)}

/* 階梯狀的大基座：T=[半寬,頂高,是否圓形]；四個方向的階梯 1:1，回傳每格高度 */
function rsbTier(p,T,cut,mat,bal){const h=(a,c)=>{let y=-1;for(const[q,H,o]of T)if(o?Math.hypot(a,c)<=q+.3:Math.max(a,c)<=q&&a+c<=2*q-cut(q))y=H;return y},M=Math.max(...T.map(t=>t[0]+t[1]))+1,s=r=>{let y=-1;for(const[q,H]of T)y=Math.max(y,r<=q?H:H-(r-q));return y};
  for(let u=-M;u<=M;u++)for(let w=-M;w<=M;w++){const a=Math.abs(u),c=Math.abs(w),st=Math.min(a,c)<=1,H=h(a,c),r=Math.max(a,c),y=st?Math.max(H,s(r)):H;if(y<0)continue;let n=99;for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]])n=Math.min(n,Math.max(0,h(Math.abs(u+i),Math.abs(w+j))));for(let v=Math.min(n,y);v<=y;v++)p(u,v,w,mat(u,v,w,st));if(st&&y>H){for(let v=Math.max(0,H);v<y;v++)p(u,v,w,mat(u,v,w,1))}else if(!st&&n<H&&bal)bal(u,H,w,Math.min(a,c)===2)}return h}

/* ---- 鄭王廟 ---- 底座周長 234 公尺、頂端 82 公尺 */
function rsbPor(a,y,c){const n=y%6;return n===0?CALCITE:n===3?((a+c)&1?[BXCO+11,BXCO+7,BXCO+6,BXCO+8][(y/6|0)%4]:BXCO):n===1&&(a+c)%3===0?[BXCO+4,BXCO+9,BXCO+7][Math.abs(a+y)%3]:hash(a+50,y,c)<.2?BXCO+1:hash(a+50,y+99,c)<.06?BXCO+5:CALCITE}
function rsbArun(p){for(let u=-64;u<=64;u++)for(let w=-64;w<=64;w++)if(Math.hypot(u,w)<74)p(u,0,w,Math.max(Math.abs(u),Math.abs(w))<46?(rsbMd(u,6)===0||rsbMd(w,6)===0?BXCO+2:BXCO+1):rsbMd(u,20)<3||rsbMd(w,20)<3?BXCO+1:GRASS);
  rsbTier(p,[[29,5],[24,12],[17,20]],q=>q*.32,(a,y,c,s)=>s?BXCO+1:rsbPor(a,y,c),(u,y,w,e)=>{p(u,y+1,w,CALCITE);if((u+w)%3===0||e)p(u,y+2,w,e?BXCO+7:BXCO)});
  const f=y=>y<14?11.5-(y>>2)*.6:y<26?9-((y-14)>>2)*.5:y<52?7.6*Math.pow(1-Math.pow((y-26)/30,2.4),.55)+(y%4===0?.5:0):y<55?1.6:.4;rsbSq(p,0,20,0,62,f,(a,y,c)=>y>54?GOLDL:rsbPor(a,y,c),1.6);
  for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=a*8,Z=c*8;p.box(X-1,34,Z-1,X+1,41,Z+1,CALCITE);p.box(X+a*2-(c?1:0),35,Z+c*2-(a?1:0),X+a*2+(c?1:0),39,Z+c*2+(a?1:0),BXCO+7);p(X+a*2,37,Z+c*2,GOLDL);rsbSq(p,X,42,Z,9,rsbPr(2.4,9),(i,y,j)=>rsbPor(i,y,j));p.box(a*2,76,c*2,a*2,79,c*2,GOLDL);p(a,76,c,GOLDL)}
  for(const s of[-1,1])for(const t of[-1,1]){const X=s*36,Z=t*36;p.box(X-7,1,Z-7,X+7,2,Z+7,CALCITE);rsbSq(p,X,3,Z,27,rsbPr(6.5,27),(a,y,c)=>y>25?GOLDL:rsbPor(a,y,c));rsbLamp(p,s*45,t*22)}
  // 正殿和門口的兩尊夜叉、河邊的涼亭
  p.box(-22,1,-66,22,1,-52,CALCITE);rsbBox(p,-18,-65,18,-53,8,(t,y,f,c)=>f===2&&Math.abs(t-18)<2&&y<6?AIR:f%2===0&&Math.abs(rsbMd(t,6)-3)<1&&y>3&&y<7?BXWD+17:c||y===8?GOLDL:CALCITE);rsbRoof(p,0,0,-59,20,8,9,BXCO+5,BXCO+7,1.2);rsbYak(p,-5,-49,0,BXCO+7);rsbYak(p,5,-49,0,BXCO);p.box(-1,2,-63,1,3,-62,GOLDL);p(0,4,-62,GOLDL);p(0,5,-62,GOLDL);p(-8,7,-59,LANTERN);p(8,7,-59,LANTERN);
  for(const w of[-24,24]){for(const a of[-3,3])for(const c of[-3,3])p.box(58+a,1,w+c,58+a,5,w+c,CALCITE);rsbRoof(p,1,58,w,5,5,6,BXCO+5,BXCO+7,1.2,GOLDL,[2,99])}p.chest(16,21,4,1,2);p.chest(12,2,-57,4,1);for(let i=0;i<3;i++)rsbLamp(p,50,-12+i*12)}

/* ---- 水上市場 ---- */
function rsbMark(p){const H=(u,w,L,s,K,R)=>{for(let x=0;x<L;x++)for(let d=0;d<9;d++){const q=(y,k,m)=>p(u+x,y,w+s*d,k,m),e=x===0||x===L-1;q(1,BXWD+1);q(0,d<2?BXWD+1:DIRT);if(d===0){if(x%4===0){q(2,BXWD);q(3,BXWD);q(4,BXWD)}}else if(d===8||e&&d>2)for(let y=2;y<=5;y++)q(y,K);else if(d===3&&(x%4===1||x%4===2)){q(2,[MELON,PUMPKIN,BXCO+6,BARREL,BXCO+11,BXCO+7][hash(u,x,w)*6|0]);if(hash(x,u,w)<.3)q(3,[FLOWER_Y,FLOWER_R][x&1])}q(5+Math.min(d+1,9-d)*.6|0,R);if(d===4&&x===(L>>1))q(5,LANTERN)}};
  // 沿著主運河（w=-60..60 的南北水道，寬 9）兩岸
  const RF=[BXCO+2,TERRA,BXWD+17,BXCO+7,TERRA+2],KK=[BXWD+1,BXWD+9,BXCO+8,BXWD+25,BXCO+7];for(let i=0;i<9;i++)for(const s of[-1,1]){const w=-58+i*13;if(Math.abs(w+6)<13&&0)continue;const k=(i*2+(s>0?1:0))%5;const q=(a,y,c,b,m)=>p(s*(6+c*0)+0,y,a,b,m);
    for(let x=0;x<11;x++)for(let d=0;d<9;d++){const U=s*(6+d),W=w+x,e=x===0||x===10;if(rsbKh(-240+W)||rsbKh(-240+W-1)||rsbKh(-240+W+1))continue;p(U,1,W,BXWD+1);if(d>1)p(U,0,W,DIRT);if(d===0){if(x%5===0)p.box(U,2,W,U,4,W,BXWD)}else if(d===8||e&&d>3)p.box(U,2,W,U,5,W,KK[k]);else if(d===3&&(x%4===1||x%4===2)){p(U,2,W,[MELON,PUMPKIN,BXCO+6,BARREL,BXCO+11,BXCO+7][hash(i,x,s+3)*6|0]);if(hash(x,i,s+9)<.3)p(U,3,W,x&1?FLOWER_Y:FLOWER_R)}p(U,6+(Math.min(d,8-d)*.6|0),W,RF[(k+i)%5]);if(d===4&&x===5)p(U,5,W,LANTERN);if(d===0&&x%2)p(U,5,W,[BXCO+4,BXCO,BXCO+6,BXCO+8][(i+x)%4])}
    for(let x=0;x<13;x++)if(!rsbKh(-240+w+x)&&!rsbKh(-240+w+x-1)&&!rsbKh(-240+w+x+1)){p(s*6,1,w+x,BXWD+1);p(s*5,1,w+x,BXWD+1);p(s*5,0,w+x,BXWD)}}
  // 兩條橫水道上的拱橋
  for(let w=-60;w<=60;w++){if(!rsbKh(-240+w)&&!rsbKh(-240+w-1)&&!rsbKh(-240+w+1))continue;}
  const C=[];for(let w=-62;w<=62;w++)if(rsbKh(-240+w)&&!rsbKh(-240+w-1))C.push(w);for(const c of C)for(const s of[-1,1])for(let i=-1;i<=9;i++)for(let d=0;d<2;d++){const h=1+Math.min(2,Math.max(0,Math.min(i+1,9-i)));p(s*(7+d),h,c+i,BXWD+9);p(s*(6),h+1,c+i,FENCE);p(s*(9),h+1,c+i,FENCE);p(s*6,h,c+i,BXWD+9);p(s*9,h,c+i,BXWD+9)}
  for(let u=-6;u<=6;u++){const h=1+Math.min(3,6-Math.abs(u));for(let w=-3;w<=0;w++)p(u,h,w,BXWD+1);p(u,h+1,-4,FENCE);p(u,h+1,1,FENCE);p(u,h,-4,BXWD+1);p(u,h,1,BXWD+1)}
  let n=0;for(let w=-56;w<=56;w+=8){if(Math.abs(w+1)<6){n++;continue}rsbBoat(p,(n%3)-2-(n%3===0?1:0),w,1,n++,3,n%3?BXWD+1:BXWD+17)}for(const c of C){rsbBoat(p,-24,c+3,0,2);rsbBoat(p,22,c+5,0,1)}for(const y of[1])p.chest(12,2,-3,0,1)}

/* ---- 大城遺址 ---- 瑪哈泰寺：主塔只剩塔基，旁邊是樹根抱著的佛頭 */
function rsbAyu(p){const B=(u,y,w)=>hash(u,y,w)<.1?MOSSY:hash(u,y+7,w)<.2?TERRA:hash(u,y+13,w)<.1?SANDSTONE:BRICK;
  for(let u=-80;u<=80;u++)for(let w=-80;w<=80;w++)if(Math.hypot(u,w)<83){const m=Math.max(Math.abs(u),Math.abs(w));if(m<62&&(rsbMd(u,31)<3||rsbMd(w,31)<3))p(u,0,w,BRICK);if(m===62&&!(Math.abs(u)<4||Math.abs(w)<4)){const h=1+(hash(u>>2,1,w>>2)*3|0);p.box(u,1,w,u,h,w,B(u,1,w))}}
  // 崩塌的主塔：塔基 40 公尺見方、留下 15 公尺高的殘跡（估）
  rsbTier(p,[[20,3],[15,7],[10,11]],q=>q*.4,(a,y,c)=>B(a,y,c),null);for(let u=-8;u<=8;u++)for(let w=-8;w<=8;w++){const m=Math.max(Math.abs(u),Math.abs(w));if(m<5||Math.min(Math.abs(u),Math.abs(w))<2)continue;const h=1+(hash(u>>1,2,w>>1)*5|0);p.box(u,12,w,u,11+h,w,B(u,3,w))}p.chest(-2,12,-2,5,2);
  // 高低不一的磚塔，有幾座歪了
  const P=[[-34,-30,20],[34,-30,17],[-34,30,14],[36,28,22],[0,-40,24],[-46,0,13],[48,-4,15],[-20,-50,9],[22,-50,10],[52,-42,12],[-52,-44,11]];P.forEach(([x,z,h],i)=>{const l=i%3===0?.09:0;for(let y=0;y<=h;y++){const q=(i&1?rsbPr:rsbChd)(5.2,h)(y);if(y>h*.86&&i%2)break;const M=Math.ceil(q);for(let a=-M;a<=M;a++)for(let c=-M;c<=M;c++)if((i&1?Math.max(Math.abs(a),Math.abs(c))+.3*Math.min(Math.abs(a),Math.abs(c)):Math.hypot(a,c))<=q+.2)p(x+a+Math.round(y*l),1+y,z+c,B(x+a,y,z+c))}});
  // 沒有屋頂的大殿：成排磚柱、石佛
  p.box(-14,1,28,14,1,58,BRICK);for(let w=30;w<=56;w+=5)for(const s of[-1,1]){const h=2+(hash(w,s+2,5)*7|0);p.disc(s*7,2,w,1.2,BRICK);p.box(s*7,2,w,s*7,1+h,w,TERRA+1);p.box(s*7-1,2,w,s*7-1,h,w,BRICK)}for(let w=28;w<=58;w++)for(const s of[-1,1]){const h=1+(hash(w>>1,s+5,8)*6|0);if(rsbMd(w,8)>1)p.box(s*14,2,w,s*14,1+h,w,B(s*14,w,3))}
  const bud=(u,w,y,s)=>{p.box(u-1,y,w,u+1,y,w+1,SANDSTONE);p.box(u-(s>1?1:0),y+1,w,u+(s>1?1:0),y+2,w,SANDSTONE);if(s>1){p(u,y+3,w,SANDSTONE);p(u,y+4,w,SANDSTONE)}};bud(0,32,2,2);p.box(-2,1,31,2,1,34,BRICK);for(const s of[-1,1])for(let i=0;i<7;i++){p.box(s*24-1,1,32+i*4,s*24+1,1,33+i*4,BRICK);bud(s*24,32+i*4,2,i%3===1?2:1)}
  // 樹中佛頭：真正的佛頭不到 1 公尺，這裡用 2 格高表示
  const X=-26,Z=16;for(let y=1;y<=9;y++)for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++){const d=Math.hypot(a,c),q=y<3?3.2-y*.2:2.4;if(d<=q+.2)p(X+a,y,Z+c,LOG)}for(let i=0;i<14;i++){const g=i*.449,r=5+hash(i,1,4)*3;rsbLine(p,[X+Math.cos(g)*2,4,Z+Math.sin(g)*2],[X+Math.cos(g)*r,1,Z+Math.sin(g)*r],LOG)}for(let y=-1;y<=5;y++)for(let a=-9;a<=9;a++)for(let c=-9;c<=9;c++){const d=Math.hypot(a,c)+Math.abs(y-1)*1.4;if(d<9.4&&(d>6.5||y<0)&&hash(X+a,y,Z+c)<.82)p(X+a,11+y,Z+c,LEAVES)}for(let i=0;i<6;i++)rsbLine(p,[X,9,Z],[X+Math.cos(i*1.05)*6,12,Z+Math.sin(i*1.05)*6],LOG);
  p.box(X-1,1,Z+3,X+2,3,Z+5,AIR);p.box(X-1,1,Z+3,X+1,3,Z+3,LOG);p(X,1,Z+4,SANDSTONE);p(X,2,Z+4,CALCITE);p(X-1,1,Z+4,LOG);p(X+1,1,Z+4,LOG);p(X-1,2,Z+4,LOG);p(X+1,2,Z+4,LOG);p(X,3,Z+4,LOG);p.box(X-3,0,Z+6,X+3,0,Z+9,SAND);for(const a of[-3,3])p(X+a,1,Z+7,BXPN+1);p.chest(X+7,1,Z+8,0,1)}

/* ---- 海神廟 ---- 退潮時可以走到的岩島（大小是估的） */
function rsbLot(p){const h=(u,w)=>{const g=Math.atan2(w,u),r=Math.hypot(u*.82,w)/(22+3*Math.sin(g*3+1)+2*Math.sin(g*7));return r>1?-1:Math.round(17*Math.pow(1-Math.pow(r,5),.5)-(r>.75?(r-.75)*16*hash(u>>1,1,w>>1):0))},K=(u,y,w)=>y>15?MOSS:hash(u>>1,y>>1,w)<.18?MOSSY:hash(u,y,w>>1)<.3?BASALT:y%5===0?COBBLE:STONE;
  for(let u=-32;u<=32;u++)for(let w=-26;w<=26;w++){let y=h(u,w);if(y<0)continue;const n=Math.min(h(u+1,w),h(u-1,w),h(u,w+1),h(u,w-1));for(let v=-6;v<=y;v++)if(v<=1||v>=n-1||v>y-2)p(u,v,w,v===y&&y>13?GRASS:K(u,v,w))}
  for(let w=-88;w<=-16;w++){const c=Math.round(3*Math.sin(w/11)),b=6+2*Math.sin(w/7);for(let u=-9;u<=9;u++)if(Math.abs(u)<b)for(let y=-6;y<=0;y++)p(c+u,y,w,y===0&&hash(u,3,w)<.18&&Math.abs(u)>2?MOSS:y===0?(hash(u,4,w)<.5?BASALT:STONE):STONE)}
  for(let u=-46;u<=46;u++)for(let w=-34;w<=30;w++){const y=h(u,w);if(y<0&&hash(u>>2,8,w>>2)<.35&&Math.hypot(u,w)<46&&Math.abs(u)>8)p.box(u,-6,w,u,hash(u,5,w)<.3?0:-1,w,BASALT)}
  // 岩島腳下的聖泉洞；上面的寺只給信徒進去
  p.box(-3,1,-25,3,4,-13,AIR);p.box(-3,0,-25,3,0,-13,STONE);p.box(-2,5,-22,2,5,-14,AIR);p(0,1,-13,WATER);p(-1,1,-13,MOSSY);p(1,1,-13,MOSSY);p(-3,3,-17,SEALAN);p(3,3,-17,SEALAN);p.chest(2,1,-15,0,2);
  for(let i=0;i<=17;i++){const u=5+i,w=-22+Math.round(i*.35);p.box(u,Math.max(0,i-2),w-1,u,i,w,STONE);p.box(u,i+1,w-1,u,i+4,w,AIR)}
  const meru=(u,w,n,b)=>{const y0=Math.max(1,h(u,w))+1;p.box(u-b,y0-2,w-b,u+b,y0,w+b,SBRICK);let y=y0+1;for(const a of[-1,1])for(const c of[-1,1])p.box(u+a*(b-1),y,w+c*(b-1),u+a*(b-1),y+2,w+c*(b-1),BXWD+9);p.box(u-b+2,y,w-b+2,u+b-2,y+2,w+b-2,BRICK);y+=3;for(let i=0;i<n;i++){const r=b+1-i*(b/n);for(let k=0;k<=1;k++){const q=Math.round(r-k);if(q>=0)p.box(u-q,y+k,w-q,u+q,y+k,w+q,BXCO+3)}p.box(u,y+2,w,u,y+2,w,BXWD+9);y+=n>4?2:3}p.box(u,y,w,u,y+1,w,BXCO+3)};meru(-6,4,5,3);meru(6,6,3,3);meru(14,-4,3,2);meru(-16,-2,2,2);
  for(const s of[-1,1])for(let i=0;i<6;i++)p.box(s*(2+0),17,-9,s*(2+Math.max(0,5-i)),17+i,-8,i%2?BRICK:SANDSTONE);for(let u=-20;u<=22;u+=1)for(const w of[-9,13])if(h(u,w)>14&&Math.abs(u)>7)p.box(u,17,w,u,18,w,u%3?BRICK:SANDSTONE);
  for(const s of[-1,1]){p.box(s*7,1,-52,s*7,7,-52,BXWD+1);p(s*6,8,-52,BXCO+6);p(s*5,8,-52,BXCO+6);p(s*5,7,-52,BXCO)}}

/* ---- 婆羅浮屠 ---- 底邊 123 公尺、頂端 35 公尺；七十二座鏤空小佛塔 */
function rsbBoro(p){const K=(u,y,w)=>{const n=hash(u,y,w);return n<.3?COBBLE:n<.38?MOSSY:n<.62?SBRICK:STONE};for(let u=-70;u<=70;u++)for(let w=-70;w<=70;w++)if(Math.hypot(u,w)<89&&Math.max(Math.abs(u),Math.abs(w))>58)p(u,0,w,Math.min(Math.abs(u),Math.abs(w))<4?SBRICK:GRASS);
  const T=[[61,3],[55,7],[49,11],[43,15],[37,18],[31,20],[25,22,1],[19,23,1],[13,24,1]];
  rsbTier(p,T,q=>q>33?9:q>30?14:0,(a,y,c)=>K(a,y,c),(u,y,w,e)=>{if(y>=20||y<4)return;const L=Math.abs(u)>Math.abs(w)?w:u,n=rsbMd(L,6);p(u,y+1,w,K(u,y+1,w));if(e){p.box(u,y+1,w,u,y+4,w,K(u,y,w));return}p(u,y+2,w,n===3?SANDSTONE:n===0?SBRICK:K(u,1,w));if(n!==3)p(u,y+3,w,n===2||n===4?SBRICK:n===0?SLAB_S:K(u,2,w));else p(u,y+3,w,AIR);if(n>1&&n<5)p(u,y+4,w,n===3?SBRICK:SLAB_S)});
  for(const[q,H]of T.slice(1,5))for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])for(let i=-2;i<=2;i++){p(a*q+(a?0:i),H+4,c*q+(c?0:i),SBRICK);if(Math.abs(i)<2)p(a*q+(a?0:i),H+5,c*q+(c?0:i),i?SBRICK:MOSSY)}
  // 廊道牆上的浮雕帶
  for(const[q,H]of T.slice(2,6))for(let t=-q+8;t<=q-8;t++)if(Math.abs(t)>3)for(const s of[-1,1]){const k=rsbMd(t,5)===0?SBRICK:hash(t,H,q)<.5?TERRA+2:STONE;p(t,H-2,s*q,k);p(s*q,H-2,t,k)}
  for(const[n,r,y]of[[32,22.5,23],[24,16.5,24],[16,10.5,25]])for(let i=0;i<n;i++){const g=(i+.5)/n*6.2832,u=Math.round(Math.cos(g)*r),w=Math.round(Math.sin(g)*r);p.box(u-1,y,w-1,u+1,y,w+1,SBRICK);for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]]){p(u+a,y+1,w+c,SBRICK);p(u+a,y+2,w+c,SLAB_S);p(u+(a||c),y+1,w+(a?a:-c),SLAB_S)}p(u,y+1,w,STONE);p(u,y+2,w,STONE);p(u,y+3,w,SLAB_S)}
  rsbRev(p,0,25,0,10,y=>y<1?7.5:y<2?6.5:y<7?5.5-Math.pow((y-2)/5,2)*2.2:y<8?1.6:.8,(g,y)=>K(Math.round(g*4),y,3));p.chest(9,25,0,1,2);p.chest(52,8,6,1,1);for(const s of[-1,1])for(const t of[-1,1]){rsbPalm(p,s*68,t*10,11);p.box(s*4,1,t*66,s*4,3,t*66,STONE);p(s*4,4,t*66,SBRICK)}}

const RSBB={kaew:rsbKaew,chak:rsbChak,pho:rsbPho,arun:rsbArun,mark:rsbMark,ayut:rsbAyu,lot:rsbLot,boro:rsbBoro};
const rsbT1=thmAdd({k:'bangkok1',real:1,H:112,n:'真實比例・曼谷',sn:'昭披耶河渡船票',d:'1 格就是 1 公尺：昭披耶河兩岸的玉佛寺、臥佛寺和鄭王廟，往外走還有大城遺址、峇里島海神廟和婆羅浮屠（不同地方放在一起，距離縮短了）',in:'河上吹來溼熱的風',R:900,G:RSBG,sp:[-66,150,.9,.15],fr:[-60,160],fb:BXCO+6,pad:5,col:rsbCol,trees:rsbTr,
 marks:[{k:'kaew',n:'玉佛寺',h:'金塔、藏經閣和大雄寶殿，四周是畫滿壁畫的迴廊',u:70,w:-230,r:60,br:80,nf:1,lod:2,a:[36,6]},{k:'chak',n:'節基皇殿',h:'西式牆身配泰式屋頂，三座尖頂',u:70,w:-118,r:44,br:85,nf:1,lod:2,a:[14,-26]},{k:'pho',n:'臥佛寺',h:'臥佛長 46、高 15 公尺；北邊是四座王塔',u:70,w:70,r:60,br:74,nf:1,lod:2,a:[0,-8]},{k:'arun',n:'鄭王廟',h:'中央塔從底到頂 82 公尺，陡梯可以爬到第三層',u:-440,w:110,r:60,br:78,nf:1,lod:2,a:[54,6]},{k:'mark',n:'水上市場',h:'高腳木屋之間的水道，賣水果的小船',u:-470,w:-240,r:50,br:70,nf:1,lod:2,a:[8,-3,2]},{k:'ayut',n:'大城遺址',h:'瑪哈泰寺的磚塔廢墟；看樹中佛頭時請蹲低，頭不要高過佛頭',u:110,w:-570,r:70,br:88,nf:1,lod:2,a:[-19,27]},{k:'lot',n:'海神廟',h:'退潮時沿著岩石走過去，岩洞裡有聖泉；上面的寺只給信徒進去',u:80,w:690,r:50,br:92,nf:1,lod:2,a:[0,-60]},{k:'boro',n:'婆羅浮屠',h:'底邊 123 公尺，一層一層爬到七十二座小佛塔',u:560,w:330,r:70,br:92,nf:1,lod:2,a:[0,68]}],
 zone:(u,w)=>['稻田','曼谷老城','昭披耶河','吞武里','水上市場','大城','爪哇的山林','海邊','峇里島梯田'][rsbZ(u,w)],loot:rsbLoot,onStamp(n,N){if(n===N)achieve('rsbbkk')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},V=(c,x,b,h,w)=>{g.fillStyle=c;g.beginPath();g.moveTo(x-w,b);g.quadraticCurveTo(x-w*.5,b-h*.5,x,b-h);g.quadraticCurveTo(x+w*.5,b-h*.5,x+w,b);g.fill()};R('#f6b878',0,0,120,72);R('#f9d8a0',0,26,120,30);V('#e8e0d0',34,56,48,14);V('#d8c8b8',14,56,22,6);V('#d8c8b8',54,56,22,6);V('#e8b030',92,56,34,10);R('#c8542c',68,42,16,6);R('#3a8850',66,47,20,3);R('#f4ecd8',69,50,14,6);R('#3c78a8',0,56,120,16);for(let i=0;i<8;i++)R('#7ab0d0',i*16,60+i%3*4,9,1);R('#6a4024',44,62,24,4);R('#e84838',52,56,8,3)}});
for(const m of rsbT1.marks)m.build=p=>RSBB[m.k](p,m);
ACHV.push(['rsbbkk','寺塔與河流','到過真實比例曼谷的每個地標']);

/* ==================== 第二個世界：新加坡和下龍灣 ==================== */
const rsbW=u=>{const t=Math.max(0,Math.min(1,(-150-u)/260));return -60-130*t*t*(3-2*t)+6*Math.sin(u/60)*t};
/* 0 濱海灣 1 市中心 2 金沙岸邊 3 濱海花園 4 牛車水 5 下龍灣 6 樟宜 7 市政區 8 新加坡河 9 公園 */
function rsbY(u,w){if(((u+8)/158)**4+((w-20)/170)**4<1)return 0;if(w>400+8*Math.sin(u/37)&&u<150)return 5;if(u<-140&&Math.abs(w-rsbW(u))<20)return 8;if(u>=150)return w>400?6:u<300?2:3;if(w>300)return 9;if(u<-330)return w>rsbW(u)?4:7;if(u<-150)return w>rsbW(u)?1:7;return w>190?9:7}
const rsbAt=(u,w,x)=>rsbT2.marks.some(m=>m.k!=='long'&&Math.hypot(u-m.u,w-m.w)<=m.r+x);
/* 石灰岩島：每 95 公尺一格，各有一座陡峭的山 */
function rsbKar(u,w){let y=-1;const i=Math.floor(u/95),j=Math.floor(w/95);for(let a=i-1;a<=i+1;a++)for(let c=j-1;c<=j+1;c++){const n=hash(a,31,c);if(n<.3)continue;const x=a*95+18+hash(a,32,c)*60,z=c*95+18+hash(a,33,c)*60,R=15+n*24;if(Math.hypot(x+300,z-660)<118+R||z-R<424)continue;const g=Math.atan2(w-z,u-x),r=Math.hypot(u-x,w-z)/(R*(1+.14*Math.sin(g*3+n*9)+.08*Math.sin(g*5+a)));if(r<1)y=Math.max(y,Math.round((38+n*92)*Math.pow(1-Math.pow(r,3.2),.62)))}return y}
const RSBPA=[BXCO+6,BXCO+8,BXCO+11,BXCO,BXCO+7,SANDSTONE,BXCO+9,TERRA+1,BXCO+5,CALCITE];
/* 店屋一柱：x 沿街 0..4、z 進深 0..15（0、1 是騎樓）、i 門牌 */
function rsbHo(set,G,x,z,i,H){const K=RSBPA[hash(i,41,3)*10|0],T=K===BXCO?BXCO+7:BXCO,sh=[BXCO+7,BXCO+9,BXWD+9,BXCO+12][hash(i,42,3)*4|0],s=x===0;set(G,z<2?(x+z)&1?TERRA:BXCO+1:BXWD+1);for(let y=4;y<H;y+=4)set(G+y,z===0?T:BXWD+1);
  if(z===0){for(let y=1;y<=H;y++){const f=(y-1)&3;if(s)set(G+y,f===2&&y>4?K:T);else if(y===3&&x!==2)set(G+y,y===3&&(x===1||x===4)?K:AIR);else if(y>4&&f!==3)set(G+y,x===2&&f===2?SGLASS+(i&3):f===2?T:x===2||x===3?sh:x===1||x===4?sh:K)}set(G+H+1,x===2?K:T)}
  else if(z===2||z===15){for(let y=1;y<=H;y++)if(((y-1)&3)!==3)set(G+y,z===2&&y<4?(x===2?AIR:x===0?K:y===1?BXWD+9:GLASS):K)}else if(s&&z>2)for(let y=1;y<=H;y++)set(G+y,K);
  if(z===1&&x===2)set(G+3,LANTERN);const q=Math.min(z,15-z);if(z){set(G+H+1+(q*.6|0),q>6?BXCO+2:TERRA);if(s)for(let y=H+1;y<H+1+(q*.6|0);y++)set(G+y,K)}}
function rsbCol2(u,w,set){set(0,BEDROCK);const G=RSBG,t=rsbY(u,w);
  if(t===0||t===8||t===5){const k=t===5?rsbKar(u,w):-1;if(k>=0){for(let y=1;y<=G+k;y++)set(y,y===G+k?(k>8?MOSS:STONE):y>G+k-3&&k>12?MOSS:y<G+2&&y>=G-1?BASALT:hash(u>>1,y>>2,w>>1)<.2?MOSS:hash(u,y>>1,w)<.3?COBBLE:STONE);return}const b=t===5?3:t===8?7:5;for(let y=1;y<=b;y++)set(y,y===b?SAND:STONE);for(let y=b+1;y<G;y++)set(y,WATER);return}
  for(let y=1;y<G;y++)set(y,y>G-3?DIRT:STONE);
  if(t===9||t===3){set(G,Math.abs(rsbMd(u+18*Math.sin(w/40),70))<4||Math.abs(rsbMd(w+18*Math.sin(u/50),76))<4?TERRA+1:GRASS);return}
  if(t===6){const a=Math.abs(w-740);set(G,a<30?(a<1&&rsbMd(u,20)<12?BXCO:a>27&&a<29?BXCO:ROAD):Math.abs(w-660)<12?(Math.abs(w-660)<1?BXCO+6:ROAD):GRASS);return}
  if(t===2){set(G,u<166?(rsbMd(u,5)===0?BXWD+17:BXWD+9):rsbMd(u,8)===0||rsbMd(w,8)===0?BXCO+2:BXCO+1);return}
  if(rsbAt(u,w,2)){set(G,rsbMd(u,6)===0||rsbMd(w,6)===0?BXCO+2:BXCO+1);return}
  if(t===4){const bu=rsbMd(u,44),bw=rsbMd(w,72);if(bu>=36||bw>=60){set(G,bu===36||bu===43||bw===60||bw===71?BXCO+2:bu===40&&bw<60&&(w&3)<2?BXCO:ROAD);return}
    const a=u-bu,c=w-bw;if([[a,c],[a+35,c],[a,c+59],[a+35,c+59]].some(([e,f])=>rsbAt(e,f,2)||rsbY(e,f)!==4)){set(G,GRASS);return}if(hash(a,44,c)<(u<-640?.75:.12)){const e=bu===8||bu===21||bw===4||bw===55,H=36+(hash(a,45,c)*24|0);if(bu<8||bu>21||bw<4||bw>55){set(G,GRASS);return}set(G,BXCO+1);const K=[BXCO+8,BXCO+5,BXCO+7,BXCO+11][hash(a,46,c)*4|0];if(e)for(let y=1;y<=H;y++)set(G+y,y<4?(bw%6===4?BXCO+1:AIR):y%3===0?BXCO:bw%10===5?K:y%3===1&&(bu===8)?BXCO+1:bw%3?GLASS:BXCO);set(G+H,BXCO+1);return}
    const r=bu<16?0:bu>19?1:2,z=r?35-bu:bu;if(r===2){set(G,BXCO+2);return}rsbHo(set,G,bw%5,z,Math.floor(w/5)*7+Math.floor(u/44)*31+r,hash(Math.floor(w/5),47,a+r)<.35?8:11);return}
  const bu=rsbMd(u+4,58),bw=rsbMd(w,54);if(bu>=44||bw>=42){set(G,bu===44||bu===57||bw===42||bw===53?BXCO+2:bu===51&&bw<42&&(w&3)<2||bw===47&&bu<44&&(u&3)<2?BXCO:ROAD);return}
  const a=u-bu,c=w-bw,n=hash(a,51,c),bad=[[a,c],[a+43,c],[a,c+41],[a+43,c+41]].some(([e,f])=>rsbAt(e,f,2)||rsbY(e,f)!==t);if(bad||t===7&&n<.45){set(G,t===7||hash(a,2,c)<.5?GRASS:BXCO+1);return}
  const H=t===1?70+(n*125|0):18+(n*50|0),m=2+(n*31|0)%4,x=Math.min(bu-m,43-m-bu),z=Math.min(bw-m,41-m-bw);if(x<0||z<0){set(G,BXCO+1);return}const s=n*97%1,sb=H*(.55+s*.3)|0,i=Math.min(x,z),K=[TGLS,TGLS,GLASS,BXCO+1][s*4|0],V=[BXCO,BXCO+1,BXCO+2,BXCO+3][n*53%4|0],L=x<z?bw:bu;set(G,BXCO+1);const top=i<5&&s>.3?sb:H;
  if(i===0)for(let y=1;y<=top;y++)set(G+y,y<6?(L%4===0?V:GLASS):L%(s<.5?4:7)===0||y%4===0?V:hash(u>>1,y>>2,w>>1)<.12?LITW:K);else if(i===5&&s>.3)for(let y=sb;y<=H;y++)set(G+y,L%4===0||y%4===0?V:K);set(G+top,i<2?V:BXCO+2)}
function rsbTr2(u,w,put){const t=rsbY(u,w),G=RSBG,r=hash(u,11,w);if(t===5){const k=rsbKar(u,w);if(k>14&&r<.05)rsbBr(put,u,G+k,w,2,2,LOG,LEAVES);else if(k>8&&r>.75)put(u,G+k+1,w,FERN);return}if(t===3||t===9){if(rsbAt(u,w,30)&&(Math.hypot(u-440,w+200)<128||Math.hypot(u-430,w-70)<76))return;if(r<.009)r<.003?rsbPalm((a,b,c,k)=>put(a,b,c,k,1),u,w,9+(r*1500|0),G):rsbBr(put,u,G,w,6+(r*300|0),4,LOG,LEAVES);else if(r>.985)put(u,G+1,w,[FLOWER_R,FLOWER_Y,FERN][w%3===0?0:w&1?1:2]);return}
  if(t===2&&u===158&&rsbMd(w,9)===0&&Math.abs(w)<150&&w>-105){rsbPalm((a,b,c,k)=>put(a,b,c,k,1),u,w,9,G);return}if(t===7&&!rsbAt(u,w,8)){const bu=rsbMd(u+4,58),bw=rsbMd(w,54);if(bu>4&&bu<40&&bw>4&&bw<38&&hash(u-bu,51,w-bw)<.45&&r<.012)rsbBr(put,u,G,w,6,4,LOG,LEAVES)}}

/* 用高度圖蓋的薄殼屋頂：f 回傳高度或 -1 */
function rsbHf(p,u0,w0,u1,w1,f,mat){for(let u=u0;u<=u1;u++)for(let w=w0;w<=w1;w++){const y=f(u,w);if(y<0)continue;const n=Math.min(f(u+1,w),f(u-1,w),f(u,w+1),f(u,w-1));for(let v=Math.min(y,Math.max(1,n+1));v<=y;v++)p(u,v,w,mat(u,v,w))}}

/* ---- 魚尾獅 ---- 高 8.6 公尺，朝東對著海灣噴水 */
function rsbMerl(p){for(let u=-30;u<=26;u++)for(let w=-20;w<=20;w++)if(u<14||Math.abs(w)<13-(u-14)*.5){p(u,0,w,u>10?((u+w)&1?BXCO+1:CALCITE):rsbMd(u,5)===0||rsbMd(w,5)===0?BXCO+2:BXCO+1);if(u>4&&u%6===0&&w%6===0)p.box(u,-7,w,u,-1,w,BXCO+1)}
  const X=17;p.disc(X,1,0,4,(a,c)=>(Math.round(Math.atan2(c,a)*4)&1)?BXCO+8:BXCO);p.disc(X,1,0,2.7,BXCO);const D=[2.3,2.5,2.4,2.1,1.9];D.forEach((r,i)=>p.disc(X-(i>2?0:0),1+i,0,r,(a,c)=>(Math.round(Math.atan2(c,a)*3)+i)&1?BXCO+1:BXCO));
  p.box(X-4,1,-1,X-3,2,1,BXCO);p.box(X-5,2,-1,X-4,4,1,BXCO+1);p.box(X-6,4,-2,X-5,5,-1,BXCO);p.box(X-6,4,1,X-5,5,2,BXCO);p(X-6,6,-2,BXCO+1);p(X-6,6,2,BXCO+1);
  gtBall(p,X,7,0,2.4,(a,b,c)=>(Math.round(Math.atan2(c,b)*4)&1)&&a<2?BXCO+1:BXCO,2.4,2.5);p.box(X+2,6,-1,X+3,7,1,BXCO);p(X+3,7,0,BXCO+1);p(X+3,6,0,AIR);p.box(X+2,5,-1,X+3,5,1,BXCO);for(const s of[-1,1]){p(X+2,8,s,BXCO+3);p(X-1,9,s*2,BXCO);p(X+1,9,s,BXCO)}p(X+2,8,0,BXCO);p(X,9,0,BXCO);
  for(let i=0;i<=10;i++){const y=6-Math.round(i*i*.07);p(X+3+i,Math.max(-1,y),0,WATER);if(i>6)p(X+3+i,Math.max(-1,y-1),0,WATER)}for(let w=-12;w<=12;w++)if(Math.abs(w)>5)p(20,1,w,BXPN+1);
  // 兩公尺高的小魚尾獅
  p(-4,1,9,BXCO+8);p(-4,2,9,BXCO);p(-4,3,9,BXCO+1);p(-5,2,9,BXCO+1);p.chest(-4,1,-9,1,1);
  // 後面的富麗敦：新古典的柱廊（尺寸是估的）
  rsbBox(p,-62,-24,-34,24,34,(t,y,f,c)=>{const a=f%2?Math.abs(t-24):Math.abs(t-14);if(y>31||y===8||y===7)return BXCO+1;if(f===1&&a<3&&y<6)return AIR;if(c||y<7&&rsbMd(a,5)===0)return CALCITE;if(y<7)return rsbMd(a,5)===2||rsbMd(a,5)===3?(y===6?CALCITE:GLASS):BXCO+1;if(f%2&&a<=16&&y<28)return rsbMd(a,4)===2?CALCITE:(y%4===0?BXCO+2:GLASS);return rsbMd(a,4)>1&&y%4>1?GLASS:CALCITE});for(let w=-16;w<=16;w+=4)p.box(-32,8,w,-32,28,w,CALCITE);p.box(-33,29,-18,-32,31,18,CALCITE);p.box(-33,7,-18,-32,7,18,BXCO+1);p.box(-61,34,-23,-35,34,23,BXCO+2);p.box(-61,0,-23,-35,0,23,BXCO+1);for(let w=-20;w<=20;w+=8)for(const u of[-56,-48,-40])p(u,6,w,GLOW);p.box(-61,7,-23,-35,7,23,CALCITE);p(-50,1,0,BXCO+4);
  for(const w of[-16,16])for(const u of[-24,-8])rsbPalm(p,u,w,8);for(const w of[-9,9])for(const u of[-14,4])rsbLamp(p,u,w)}

/* ---- 濱海灣金沙 ---- 三座塔 194 公尺、上面是 340 公尺長的空中花園，頂端 207 公尺 */
function rsbMbs(p){const SP=[34,27,20];for(let u=-32;u<=60;u++)for(let w=-140;w<=140;w++)p(u,0,w,u<-18?(u===-26&&(w&3)<2?BXCO:u<-31||u>-20?BXCO+2:ROAD):rsbMd(u,6)===0||rsbMd(w,6)===0?BXCO+1:CALCITE);
  [-98,0,98].forEach((Z,n)=>{for(let y=1;y<=194;y++){const x=Math.round(2+(y<100?SP[n]*Math.pow(1-y/100,1.7):0)),fl=y%7===0||y%7===4,gap=x>-1&&y<100&&x>-3+0?x-1>-3:false;const F=(u,w,s)=>{const t=w+32;let k=fl?BXCO:t%8===0?BXCO+1:s===2?(hash(t>>2,y/3.5|0,n)<.3?LEAVES:GLASS):hash(t>>1,y/3.5|0,n+5)<.14?LITW:TGLS;p(u,y,Z+w,k)};
      for(let w=-32;w<=32;w++){if(!(n===0&&y<4&&Math.abs(w)<2))F(-14,w,1);if(y<100&&x>-2){if(!(y<5&&Math.abs(w)<3))p(-4,y,Z+w,fl?BXCO:w%8===0?BXCO+1:GLASS);if(!(y<5&&Math.abs(w)<3))p(x,y,Z+w,fl?BXCO:w%8===0?BXCO+1:GLASS)}if(!(y<5&&Math.abs(w)<3))F(x+10,w,2)}
      for(let u=-13;u<x+10;u++)for(const s of[-32,32]){const o=y<100&&u>-4&&u<x;if(o&&y>24)continue;if(o&&y<6&&u>2&&u<x-2)continue;p(u,y,Z+s,o?(y%6===0||u%6===0?BXCO:GLASS):fl?BXCO:u%5===0?BXCO+1:TGLS)}
      if(y===24)for(let u=-3;u<x;u++)for(let w=-31;w<=31;w++)p(u,y,Z+w,w%6===0?BXCO:GLASS)}for(let w=-28;w<=28;w+=14){p(6,1,Z+w,BXCO+1);p(6,2,Z+w,LEAVES);p(3,23,Z+w,GLOW)}});
  // 塔與塔之間的大廳
  for(const Z of[-49,49])for(let u=-14;u<=30;u++)for(let w=-16;w<=16;w++){p(u,20,Z+w,u%5===0||w%6===0?BXCO:GLASS);if(u===-14||u===30)for(let y=1;y<20;y++)if(!(y<5&&Math.abs(w)<3))p(u,y,Z+w,y%6===0||w%6===0?BXCO:GLASS)}
  // 空中花園
  const c=w=>Math.round(8*((w+30)/170)**2-3),hw=w=>19*Math.pow(Math.max(0,1-Math.pow(Math.abs(w+30)/171,5)),.5);
  for(let w=-200;w<=140;w++){const C=c(w),h=hw(w);for(let u=Math.ceil(C-h);u<=C+h;u++){const d=(u-C)/h,b=Math.round(200-5.4*Math.sqrt(Math.max(0,1-d*d))),e=u-1<C-h||u+1>C+h,x=u-Math.ceil(C-h),pool=w>=-29&&w<=116&&x<8;p(u,b,w,u%4===0?BXCO+1:BXCO);if(b<199&&(w%12===0))p(u,b+1,w,BXCO+1);const g=!pool&&w>-128&&Math.abs(u-C-3)<3&&rsbMd(w,14)>3;p(u,200,w,pool?(x===0?IRONBLK:WATER):e?BXCO:w<-132?(rsbMd(u+w,4)===0?BXWD+9:BXWD+1):g?GRASS:BXWD+9);if(pool)p(u,199,w,BXCO+8);if(e&&!pool)p(u,201,w,BXPN);if(pool&&(w===-29||w===116))p(u,200,w,BXCO);if(!pool&&x===9&&w>-26&&w<114&&w%5===0){p(u,201,w,BXCO);p(u+1,201,w,BXCO+8)}if(g&&rsbMd(w,14)===9&&u===C+3)rsbPalm(p,u,w,4,200)}}
  for(const Z of[-108,122]){const C=c(Z);rsbBox(p,C-5,Z-9,C+12,Z+9,6,(t,y,f,k)=>k||y===6?BXCO:y<4&&Math.abs(t-8)<2?AIR:t%4===0?BXCO+1:GLASS);p.box(C-6,207,Z-10,C+13,207,Z+10,BXCO);for(let u=C-5;u<=C+12;u++)for(const w of[Z-9,Z+9])for(let y=1;y<=6;y++)p(u,200+y,w,y===6||u%4===0?BXCO:y<4&&Math.abs(u-C-3)<2?AIR:GLASS);for(let w=Z-9;w<=Z+9;w++)for(const u of[C-5,C+12]){for(let y=1;y<=6;y++)p(u,200+y,w,y===6||w%4===0?BXCO:y<4&&Math.abs(w-Z)<2?AIR:GLASS)}p(C+3,206,Z,GLOW)}
  // 中間殘留在地面的亭子改成大廳裡的服務台
  p.box(-9,1,-98,-9,201,-98,GLIFT);p.box(-14,1,-99,-14,3,-97,AIR);p.box(-10,200,-98,-8,200,-98,BXWD+9);p(-9,200,-98,GLIFT);p.box(-9,202,-98,-9,204,-98,AIR);p(-12,4,-98,GLOW);p.chest(-2,201,-186,5,2);p.chest(4,1,-80,4,1);
  for(let i=0;i<4;i++)p(c(-150-i*10),201,-150-i*10,LANTERN);
  // 商場的弧形玻璃屋頂
  for(const[a,b]of[[-108,-6],[8,128]]){const f=(u,w)=>u<-70||u>-36||w<a||w>b?-1:Math.round(8+12*Math.pow((u+70)/34,.6)-3*Math.abs(Math.sin((w-a)/(b-a)*3.14*3)));rsbHf(p,-70,a,-36,b,f,(u,y,w)=>rsbMd(w,6)===0||rsbMd(u,8)===0?BXCO:GLASS);for(let w=a;w<=b;w++)for(const u of[-70,-36]){const m=Math.abs(rsbMd(w-a,34)-17)<3;for(let y=1;y<f(u,w);y++)p(u,y,w,m&&y<5?AIR:w%6===0?BXCO+1:GLASS)}p.box(-69,0,a+1,-37,0,b-1,CALCITE);for(let w=a+8;w<b-4;w+=9)for(const u of[-62,-44]){p.box(u-3,1,w,u+3,4,w,(w&1)?BXCO+1:BXCO+3);p(u,3,w,NEOB+((w%4+4)%4));p(u,6,w,GLOW);p.box(u-3,5,w-3,u+3,5,w+3,BXCO+1)}}
  // 蓮花形的藝術科學博物館：十片花瓣，最高 60 公尺（估）
  const X=-76,Z=-152;p.disc(X,0,Z,30,(a,b)=>Math.hypot(a,b)>27?BXCO+1:LILY&&WATER);p.disc(X,0,Z,12,BXCO+1);p.box(X,0,Z+8,X+4,0,Z+32,BXCO+1);for(let i=0;i<10;i++){const g=i*.6283+.3,L=14+hash(i,61,1)*9,H=24+34*Math.pow(Math.abs(Math.cos((g-1)/2)),1.5);for(let y=5;y<=H;y++){const t=(y-5)/(H-5),r=4+L*Math.pow(t,.8),q=2+4.6*Math.sin(Math.min(1,t*.75+.12)*2.6);p.disc(X+Math.cos(g)*r,y,Z+Math.sin(g)*r,q,t>.97?GLASS:BXCO,Math.max(0,q-1.3))}}for(let i=0;i<10;i++){const g=i*.6283;rsbLine(p,[X+Math.cos(g)*11,1,Z+Math.sin(g)*11],[X+Math.cos(g+.3)*6,9,Z+Math.sin(g+.3)*6],BXCO+2)}
  for(let w=-120;w<=120;w+=24)rsbLamp(p,-31,w)}

/* ---- 擎天樹 ---- 十二棵 25～50 公尺；空中走道長 128、高 22 公尺 */
const RSBTR=[[0,8,50,15],[-41,8,42,12],[41,8,42,12],[-22,-26,37,10],[22,-28,30,9],[0,-48,37,10],[-48,-34,25,8],[48,-34,30,9],[-15,29,25,7],[17,28,28,8],[-55,44,28,8],[55,44,25,8]];
function rsbTree(p){for(let u=-76;u<=76;u++)for(let w=-76;w<=76;w++){const d=Math.hypot(u,w-8);if(Math.hypot(u,w)<78)p(u,0,w,Math.abs(d-41)<3||d<16||Math.abs(u)<3||Math.abs(w-8)<2?((u+w)%5===0?BXCO+2:BXCO+1):GRASS)}
  RSBTR.forEach(([x,z,H,R],n)=>{const big=n<3,r0=big?3.6:2.6;p.disc(x,0,z,r0+3,BXCO+1);for(let y=1;y<=H*.72;y++){const r=r0*(1-.18*Math.min(1,y/H*1.6))+(y<4?(4-y)*.35:0);p.disc(x,y,z,r,(a,c)=>{const h=hash(x+a,y,z+c);return h<.5?LEAVES:h<.64?MOSS:h<.72?PINKLEAF:h<.8?PINE:LEAVES},big?r-1.4:0)}
    for(let i=0;i<22;i++){const g=i/22*6.2832+n,C=Math.cos(g),S=Math.sin(g);let o=null;for(let y=0;y<=H;y+=1){const t=y/H,r=t<.5?r0+.8:r0+.8+(R-r0-.8)*Math.pow((t-.5)/.5,2.3),q=[x+C*r,y,z+S*r];if(o&&(t>.45||i%3===0))rsbLine(p,o,q,i&1?BXCO+10:BXCO+11);o=q}p(x+C*R,H,z+S*R,NEOB+(n&1?0:1));const e=g+.14;rsbLine(p,[x+C*R*.72,H-3,z+S*R*.72],[x+Math.cos(e)*R,H,z+Math.sin(e)*R],BXCO+10)}
    for(const[q,y]of[[R,H],[R*.6,H-4]])for(let i=0;i<q*7;i++){const g=i/(q*7)*6.2832;p(x+Math.cos(g)*q,y,z+Math.sin(g)*q,BXCO+11)}for(let i=0;i<4;i++)p(x+Math.cos(i*1.57)*(r0+1.6),1,z+Math.sin(i*1.57)*(r0+1.6),SEALAN);
    if(big){const T=n?22:46;p.box(x,1,z,x,T,z,GLIFT);p.box(x-1,1,z+1,x+1,3,z+5,AIR);p.box(x,0,z+1,x,0,z+5,BXCO+1);p.disc(x,T,z,n?6:6.4,(a,c)=>a||c?BXWD+9:GLIFT);p.disc(x,T+1,z,n?6:6.4,BXPN+1,n?5:5.4);if(n){for(let y=T+1;y<T+4;y++)p.disc(x,y,z,4.6,AIR)}else p.disc(x,T,z,6.4,(a,c)=>a||c?BXWD+9:GLIFT)}});
  // 空中走道：半徑 41 公尺的半圓，正好 128 公尺；欄杆在兩側
  for(let i=0;i<=300;i++){const g=i/300*Math.PI,C=Math.cos(g),S=Math.sin(g);for(let r=39;r<=43;r+=.5){const u=Math.round(C*r),w=Math.round(8+S*r);if(w!==8||Math.abs(u)!==41)p(u,22,w,BXCO+6)}for(const r of[38.4,43.6]){const u=Math.round(C*r),w=Math.round(8+S*r);if(Math.hypot(u-41,w-8)<5.4||Math.hypot(u+41,w-8)<5.4)continue;p(u,22,w,BXCO+6);p(u,23,w,BXPN+1)}}for(const s of[-1,1])for(let u=-2;u<=2;u++)for(let w=3;w<=7;w++)p(s*41+u,23,8+w,AIR);for(let i=1;i<12;i++){const g=i/12*Math.PI,C=Math.cos(g)*43,S=Math.sin(g)*43;if(i%2)rsbLine(p,[C,22,8+S],[C*.5,40,8+S*.5],BXCO+1)}
  p.chest(3,47,8,0,2);p.chest(-44,23,8,1,1);for(const[a,c]of[[-28,8],[28,8],[0,52],[0,-28]])rsbLamp(p,a+4,c+4)}

/* ---- 花穹與雲霧林 ---- 1.2 與 0.8 公頃的玻璃溫室 */
function rsbDome2(p){for(let u=-108;u<=108;u++)for(let w=-108;w<=108;w++)if(Math.hypot(u,w)<122&&hash(u>>2,3,w>>2)<2)p(u,0,w,Math.abs(w-4)<5||rsbMd(u+w,40)<3?BXCO+1:GRASS);
  const mk=(X,Z,a,b,H,sk)=>(u,w)=>{const x=(u-X)/a,z=(w-Z)/b,q=x*x+z*z;if(q>1)return-1;return Math.max(1,Math.round(H*Math.sqrt(1-q)*(1+sk*x*.35-.1*sk*sk)))},F=mk(-6,-50,85,48,39,.6),C=mk(14,56,58,44,55,-.7),rib=(u,y,w)=>rsbMd(u,9)===0?BXCO:rsbMd(w,8)===0?BXCO+1:GLASS;rsbHf(p,-92,-99,80,-1,F,rib);rsbHf(p,-45,11,73,101,C,rib);
  // 入口
  for(const[X,z0,z1]of[[-6,-10,2],[14,10,20]])for(let u=X-4;u<=X+4;u++)for(let w=z0;w<=z1;w++){p(u,0,w,BXCO+1);for(let y=1;y<=6;y++)p(u,y,w,y===6?BXCO:Math.abs(u-X)===4?BXCO:AIR)}
  // 花穹：層層花圃
  for(let u=-90;u<=78;u++)for(let w=-97;w<=-3;w++){const y=F(u,w);if(y<3)continue;const g=Math.hypot(u+6,(w+50)*1.5),l=w<-60?Math.min(4,Math.floor((-60-w)/6)):0,pa=Math.abs(u+6)<4||Math.abs(rsbMd(g,26)-4)<2.5;if(l&&y>l+4)for(let v=0;v<=l;v++)p(u,v,w,v===l?(pa?TERRA+1:GRASS):STONE);else p(u,0,w,pa?TERRA+1:GRASS);const L=l&&y>l+4?l:0;if(!pa&&y>L+3&&hash(u,71,w)<.62)p(u,L+1,w,[FLOWER_R,FLOWER_Y,FLOWER_B,FERN][(Math.floor(g/7)+(hash(u,72,w)<.15?1:0))%4])}
  for(let i=0;i<14;i++){const u=-70+hash(i,73,1)*130,w=-82+hash(i,74,1)*56;if(F(Math.round(u),Math.round(w))>18&&Math.abs(u+6)>8)i%3===0?(p.box(u,1,w,u+1,9,w+1,BXWD+8),p.disc(u,10,w,3,LEAVES),p.disc(u,11,w,2,LEAVES)):i%3===1?rsbPalm(p,Math.round(u),Math.round(w),8):rsbBr((a,y,c,k)=>p(a,y,c,k),Math.round(u),0,Math.round(w),6,3,LOG,PINKLEAF)}p.chest(6,1,-30,5,1);for(const u of[-40,-20,14,34])rsbLamp(p,u,-26);
  // 雲霧林：35 公尺高的山和瀑布
  const X=16,Z=60,mh=(u,w)=>{const g=Math.atan2(w-Z,u-X),r=Math.hypot(u-X,w-Z)/(15+1.6*Math.sin(g*4)+Math.sin(g*7));return r>1?-1:Math.round(35*Math.pow(1-Math.pow(r,4),.5))};for(let u=-42;u<=70;u++)for(let w=14;w<=98;w++)if(C(u,w)>2)p(u,0,w,Math.hypot(u-X,w-Z)<21&&w<Z?WATER:hash(u,5,w)<.2?MOSS:BXCO+2);
  rsbHf(p,X-19,Z-19,X+19,Z+19,mh,(u,y,w)=>w<Z-6&&Math.abs(u-X)<4&&y<34?(hash(u,y>>2,w)<.35?SNOWB:WATER):y%9===0?BXCO+1:[LEAVES,MOSS,LEAVES,PINE,PINKLEAF][hash(u,y,w)*5|0]);for(const y of[12,24])for(let i=0;i<220;i++){const g=i/220*6.283;for(let r=15;r<=20;r+=.6)if(!(mh(Math.round(X+Math.cos(g)*r),Math.round(Z+Math.sin(g)*r))>y))p(X+Math.cos(g)*r,y,Z+Math.sin(g)*r,r>19.2?BXCO:BXCO+1);p(X+Math.cos(g)*20.6,y+1,Z+Math.sin(g)*20.6,BXPN+1)}
  p.disc(X,35,Z,7,(a,c)=>a||c?BXWD+9:GLIFT);p.disc(X,36,Z,7,BXPN+1,6);for(let y=1;y<=35;y++)p.disc(X,y,Z,1.5,(a,c)=>a||c?(y===35?BXWD+9:AIR):GLIFT);p.box(X-1,1,Z+1,X+1,3,Z+18,AIR);p.box(X-1,0,Z,X+1,0,Z+18,BXCO+1);for(const y of[12,24]){p.box(X-1,y+1,Z+1,X+1,y+3,Z+15,AIR);p.box(X-1,y,Z+1,X+1,y,Z+16,BXCO+1);p(X-1,y+3,Z+4,GLOW)}p(X-2,3,Z+9,GLOW);p.box(X-2,1,Z+9,X-2,2,Z+9,BXCO+2);p.chest(X+4,36,Z,0,2)}

/* ---- 牛車水 ---- 騎樓街、燈籠，街尾是佛牙寺和馬里安曼興都廟 */
function rsbChin(p){for(let u=-34;u<=34;u++)for(let w=-66;w<=70;w++)if(Math.hypot(u,w)<82)p(u,0,w,Math.abs(u)<6?(Math.abs(u)===5?BXCO+2:(u+w)%4===0?BXCO+1:BXCO+2):BXCO+1);
  for(const s of[-1,1])for(let w=-62;w<(s<0?58:12);w++){const i=Math.floor((w+100)/5),x=rsbMd(w,5),H=hash(i,81,s+2)<.3?8:11;for(let z=0;z<16;z++)rsbHo((y,k)=>p(s*(6+z),y-RSBG,w,k),RSBG,x,z,i*13+s*7+200,H)}for(let w=-62;w<58;w++)p.box(-6,0,w,-6,0,w,TERRA);
  for(const s of[-1,1])for(const w of s<0?[-62,57]:[-62,12])for(let z=2;z<16;z++)for(let y=1;y<=8;y++)p(s*(6+z),y,w,CALCITE);
  for(let w=-58;w<=56;w+=6){for(let u=-5;u<=5;u++)p(u,9-(Math.abs(u)<3?1:0),w,CHAIN);for(const u of[-3,0,3])p(u,7+(Math.abs(u)>2?1:0),w,TWLAN)}for(let w=-50;w<8;w+=11)for(const s of[-1,1]){p.box(s*4,1,w,s*4,1,w+3,[BARREL,DTAB,BXWD+1][rsbMd(w,3)]);for(let i=0;i<4;i++){p(s*4,2,w+i,[MELON,FLOWER_R,PUMPKIN,CHOJI][(i+rsbMd(w,4))%4]);p(s*4,4,w+i,w&1?BXCO+4:BXCO+6)}p(s*4,3,w,FENCE);p(s*4,3,w+3,FENCE)}
  // 佛牙寺：唐式樓閣（高度是估的）
  const X=22,Z=38,R=(y,a,b)=>{for(let i=0;i<=4;i++)for(let u=-a+i*2;u<=a-i*2;u++)for(let w=-b+i*2;w<=b-i*2;w++)if(Math.abs(u)>=a-i*2-2||Math.abs(w)>=b-i*2-2)p(X+u,y+i-(0),Z+w,i===0&&(Math.abs(u)===a||Math.abs(w)===b)?BXCO+6:KWARA)};p.box(X-14,0,Z-22,X+14,1,Z+22,CALCITE);for(const[a,b,y,h]of[[12,19,2,8],[10,17,13,5],[8,14,21,5]]){rsbBox((u,v,w,k)=>p(u,v+y-1,w,k),X-a,Z-b,X+a,Z+b,h,(t,v,f,c)=>{const L=f%2?b:a,n=rsbMd(t-L,4);return f===3&&Math.abs(t-L)<3&&y===2&&v<6?AIR:c||n===0||v===h?BXCO+4:v===1||y===2&&n===2&&v>5?CALCITE:n===2&&v>2&&v<6?SHOJI:CALCITE});p.box(X-a+1,y-1,Z-b+1,X+a-1,y-1,Z+b-1,BXCO+4);R(y+h,a+4,b+4)}p.box(X-1,31,Z-8,X+1,31,Z+8,GOLDL);
  p.box(X+4,2,Z-5,X+9,3,Z+5,GOLDL);gtBall(p,X+7,6,Z,2.2,GOLDL,2.6,2.2);p.box(X+7,9,Z,X+7,10,Z,GOLDL);for(const w of[-12,-6,6,12])for(const u of[-6,2]){p.box(X+u,2,Z+w,X+u,9,Z+w,BXCO+4);p(X+u,8,Z+w+1,LANTERN)}for(let u=X-11;u<X+4;u++)p(u,1,Z,BXCO+4);p.box(X-15,0,Z-3,X-15,0,Z+3,CALCITE);p.chest(X+9,2,Z+14,0,2);
  // 馬里安曼興都廟的彩色門塔
  for(let y=0;y<15;y++){const a=6-Math.floor(y/3),b=4-Math.floor(y/4);for(let u=-a;u<=a;u++)for(let w=-b;w<=b;w++)if((Math.abs(u)===a||Math.abs(w)===b)&&!(y<4&&Math.abs(u)<2))p(26-0+u,1+y,20-6+w-0,y%3===2?BXCO:[BXCO+8,BXCO+11,BXCO+7,BXCO+6,CALCITE][hash(u,y,w)*5|0])}for(let u=-2;u<=2;u++){p(26+u,16,14,BXCO+6);if(u%2===0)p(26+u,17,14,GOLDL)}
  p.chest(0,1,-60,5,1);p(0,1,60,FOUNTAIN);for(const w of[-64,62])for(const u of[-4,4]){p.box(u,1,w,u,8,w,BXCO+4);if(u<0){p.box(-5,8,w,5,8,w,BXCO+4);p.box(-6,9,w-1,6,9,w+1,TERRA+2);p.box(-3,10,w,3,10,w,TERRA+2)}}}

/* ---- 克拉碼頭 ---- 河邊彩色倉庫、藍白傘頂、里德橋和駁船 */
function rsbQuay(p,m){const rv=u=>Math.round(rsbW(m.u+u))-m.w;for(let u=-70;u<=70;u++){const c=rv(u);for(const s of[-1,1])for(let d=20;d<=30;d++){p(u,0,c+s*d,d<22?BXCO+2:d<30?((u+d)&1?TERRA+1:BXCO+1):BXCO+2);if(d===20){p.box(u,-5,c+s*d,u,-1,c+s*d,BXCO+2);if(u%2)p(u,1,c+s*d,BXPN+1)}}if(rsbMd(u,14)===0)for(const s of[-1,1])rsbLamp(p,u,c+s*22)}
  // 北岸五排倉庫
  const K=[[BXCO+4,BXCO+6],[BXCO+8,BXCO],[BXCO+6,BXCO+10],[BXCO+11,BXCO+7],[BXCO+7,BXCO+5]];for(let n=0;n<5;n++){const x=-62+n*25,z1=Math.min(rv(x),rv(x+17))-32,z0=z1-26,[A,B]=K[n];rsbBox(p,x,z0,x+17,z1,10,(t,y,f,c)=>{const L=f%2?26:17,q=rsbMd(t,6)-3;if(f===2&&Math.abs(t-8)<2&&y<5||f===0&&Math.abs(t-8)<2&&y<5)return AIR;return c||y===6||y===10?B:Math.abs(q)<2&&(y>1&&y<5||y>6&&y<10)?(Math.abs(q)===1&&y>6?B:y<5?GLASS:LITW):A});p.box(x+1,0,z0+1,x+16,0,z1-1,BXWD+1);for(let u=0;u<=17;u++){const h=11+Math.round(Math.min(u,17-u)*.6);for(let w=z0-1;w<=z1+1;w++)p(x+u,h,w,TERRA);for(const w of[z0,z1])for(let y=11;y<h;y++)p(x+u,y,w,A)}p.box(x+3,1,z1-10,x+14,1,z1-10,BXWD+17);for(let u=4;u<14;u+=3)p(x+u,2,z1-10,CANDLE);p(x+8,8,z1-8,GLOW);p(x+8,8,z0+8,GLOW);p.box(x+4,7,z1+1,x+13,8,z1+1,NEOB+(n&3));
    // 傘形遮篷：巷子上方
    if(n<4){const X=x+21,ZZ=[z1-4,z1-14,z1-24];for(const z of ZZ){p.box(X,1,z,X,13,z,BXCO+1);p.disc(X,14,z,4.6,(a,c)=>(Math.round(Math.atan2(c,a)*2.6)&1)?SGLASS+2:BXCO);p.disc(X,13,z,2.4,BXCO+8);p(X,12,z,NEOB+1)}}}
  // 河邊的睡蓮葉用餐平台
  for(let i=0;i<8;i++){const u=-56+i*16,z=rv(u)-25;p.disc(u,1,z,0,FENCE);p(u,1,z,FENCE);p(u,2,z,FENCE);p(u,3,z,FENCE);p.disc(u,4,z,2.6,i&1?BXCO+7:BXCO+5);p(u+1,1,z+1,DTAB);p(u-1,1,z-1,DTAB)}
  // 里德橋
  for(let w=rv(-10)-24;w<=rv(-10)+24;w++){const c=Math.abs(w-rv(-10)),h=c>22?0:Math.round(Math.min(4,(23-c)*.5));for(let u=-13;u<=-7;u++)p(u,h,w,u===-13||u===-7?BXCO+1:BXWD+9);for(const u of[-13,-7]){p(u,h+1,w,BXPN+1);if(c%11===0)p.box(u,h+1,w,u,h+4,w,c%22?BXCO+1:GLOW)}if(c===10)for(const u of[-12,-8])p.box(u,-5,w,u,h-1,w,BXCO+1)}
  // 駁船：船頭畫著眼睛
  const bo=(X,Z)=>{for(let a=-7;a<=7;a++){const b=Math.abs(a)>5?1:2;for(let c=-b;c<=b;c++){p(X+a,0,Z+c,Math.abs(c)===b||Math.abs(a)===7?BXCO+4:BXWD+1);if(Math.abs(c)===b||Math.abs(a)===7)p(X+a,1,Z+c,a>4?BXCO+7:BXWD+17)}if(a>-5&&a<4){for(const c of[-2,2])if(a%4===0)p.box(X+a,2,Z+c,X+a,3,Z+c,BXWD+1);p.box(X+a,4,Z-2,X+a,4,Z+2,BXWD+17)}}for(const s of[-1,1])p(X+6,1,Z+s,BXCO);p(X,3,Z,LANTERN)};bo(20,rv(20)-10);bo(48,rv(48)+8);bo(-44,rv(-44)+6);
  // 南岸的店屋
  for(let u=-60;u<60;u++){const z=Math.max(rv(Math.floor(u/20)*20),rv(Math.floor(u/20)*20+19))+31;for(let q=0;q<16;q++)if(Math.hypot(u,z+q)<82)rsbHo((y,k)=>p(u,y-RSBG,z+q,k),RSBG,rsbMd(u,5),q,Math.floor(u/5)+900,hash(Math.floor(u/5),82,1)<.5?8:11)}p.chest(-54,1,rv(-54)-40,5,1)}

/* ---- 星耀樟宜 ---- 205×154 公尺的甜甜圈形玻璃屋、40 公尺的雨漩渦 */
function rsbJewl(p){const A=102.5,B=77,rh=(u,w)=>Math.hypot(u/A,w/B),f=(u,w)=>{const r=rh(u,w);if(r>1)return-1;if(Math.hypot(u,w)<5)return-1;return Math.round(r>.42?6+31*Math.sqrt(1-((r-.42)/.58)**2):37-7*Math.pow(1-r/.42,2))};
  for(let u=-104;u<=104;u++)for(let w=-79;w<=79;w++){const r=rh(u,w);if(r>1.01)continue;const e=r>.975,dr=Math.abs(w)<5||Math.abs(u)<5;const d=Math.hypot(u,w),l=d<13?-10:d>=38?0:-Math.ceil((38-d)/2.5);if(e){for(let y=1;y<=6;y++)p(u,y,w,dr&&y<5?AIR:y===6||(u+w)%5===0?BXCO:GLASS);p(u,0,w,BXCO+1);continue}
    if(l<0){for(let y=l+1;y<=0;y++)p(u,y,w,AIR);const pa=Math.min(Math.abs(u),Math.abs(w))<3;p(u,l-1,w,STONE);p(u,l,w,d<11?WATER:pa||d<13?BXCO+2:l%2?MOSS:GRASS);if(!pa&&d>13)p(u,l+1,w,hash(u,91,w)<.5?LEAVES:FERN)}else{p(u,0,w,rsbMd(u,7)===0||rsbMd(w,7)===0?BXCO+1:CALCITE);
      // 四層商店，面向中庭
      if(r>.64&&!dr){const top=f(u,w)-4,fr=r<.655;for(let L=0;L<4;L++){const y=L*5;if(y+5>top)break;p(u,y+5,w,r<.7?BXCO:BXCO+1);if(r>=.7&&r<.713)for(let v=1;v<5;v++)p(u,y+v,w,v===4?((Math.floor(Math.atan2(w,u)*12)+L)%3===0?NEOB+((L+(u>0?1:0))%4):BXCO+3):Math.floor(Math.atan2(w,u)*60)%5===0?BXCO:GLASS);if(fr)p(u,y+6,w,BXPN);if(r>.74&&r<.76&&(u+w)%9===0)p(u,y+4,w,GLOW)}}else if(r>.64&&dr&&f(u,w)-4>=10){p(u,10,w,BXCO+1);if((u+w)%8===0)p(u,9,w,GLOW)}}}
  rsbHf(p,-104,-79,104,79,(u,w)=>{const y=f(u,w);return Math.hypot(u,w)<5?30:y},(u,y,w)=>Math.hypot(u,w)<5?AIR:rsbMd(u+w,8)===0||rsbMd(u-w,8)===0?BXCO:rsbMd(u,8)===4&&y%8===0?BXCO+1:GLASS);
  // 雨漩渦：從天井往下縮
  for(let y=-10;y<=30;y++){const t=(30-y)/40,r=5.2-1.8*Math.min(1,t*1.6);p.disc(0,y,0,r,(a,c)=>hash(Math.round(Math.atan2(c,a)*5),y>>2,3)<.25?SGLASS+2:WATER,r-1.1)}for(let i=0;i<24;i++){const g=i/24*6.283;p(Math.cos(g)*12,-10,Math.sin(g)*12,SEALAN)}
  // 森林谷的樹、連接廊橋和單軌列車
  for(let i=0;i<26;i++){const g=i*2.4,d=17+hash(i,92,1)*20,u=Math.round(Math.cos(g)*d),w=Math.round(Math.sin(g)*d);if(Math.min(Math.abs(u),Math.abs(w))<5)continue;const l=-Math.ceil((38-Math.hypot(u,w))/2.5);i%3?rsbPalm(p,u,w,8+(i%5),l):rsbBr((a,y,c,k)=>p(a,y,c,k),u,l,w,6,3,LOG,LEAVES)}
  for(let u=-64;u<=64;u++){p.box(u,9,-24,u,9,-22,BXCO+1);if(u%16===0)p.box(u,u*u+529<1444?-6:1,-23,u,8,-23,BXCO+1)}for(let u=-20;u<=4;u++)for(let w=-24;w<=-22;w++){p(u,10,w,BXCO);p(u,11,w,w===-23&&Math.abs(u+8)<12?AIR:u%6===0?BXCO:GLASS);p(u,12,w,BXCO)}
  for(const[a,c]of[[44,0],[-44,0],[0,44],[0,-44]])p.disc(a,0,c,2,BXCO+2);p.chest(12,-9,0,0,2);p.chest(-60,1,3,1,1);for(let i=0;i<12;i++){const g=i/12*6.283+.2;rsbLamp(p,Math.round(Math.cos(g)*46),Math.round(Math.sin(g)*42))}}

/* ---- 下龍灣 ---- 仿英雄島（Ti Top）約 100 公尺高的石灰岩島、帆船和水上人家 */
function rsbJunk(p,X,Z,L){for(let a=-L;a<=L+2;a++){const b=a>L-3?Math.max(0,L+2-a):3.4,s=a<-L+4?2:a>L-2?1:0;for(let c=-4;c<=4;c++)if(Math.abs(c)<=b){const e=Math.abs(c)+1>b||a===-L;p(X+a,-1,Z+c,BXWD+17);for(let y=0;y<=1+s;y++)p(X+a,y,Z+c,e?(y===1+s?BXCO+6:BXWD+9):y===0?BXWD+1:AIR)}if(a>-L+2&&a<L-5)for(let c=-2;c<=2;c++){for(let y=1;y<=3;y++)if(Math.abs(c)===2)p(X+a,y,Z+c,y===2&&a%3?GLASS:BXWD+9);p(X+a,4,Z+c,BXWD+1)}}
  for(const[o,H]of[[-8,17],[1,21],[9,15]]){p.box(X+o,1,Z,X+o,H+1,Z,BXWD);for(let y=6;y<=H;y++){const t=(y-6)/(H-6),l=Math.round(1+t),r=Math.round(6*Math.sin(Math.min(1,.35+t*.8)*2.2));for(let a=-l;a<=r;a++)p(X+o+a,y,Z+1,y%3===0?BXWD+9:TERRA+2)}}p.box(X-1,1,Z-2,X,2,Z-2,AIR)}
function rsbLong(p){const h=(u,w)=>{const x=u,z=w+62,g=Math.atan2(z,x),r=Math.hypot(x,z)/(27+3*Math.sin(g*3)+2*Math.sin(g*5+1));return r>=1?-1:Math.round(98*Math.pow(1-Math.pow(r,2.6),.7))};
  for(let u=-36;u<=36;u++)for(let w=-98;w<=-26;w++){const y=h(u,w);if(y<0)continue;const n=Math.max(-4,Math.min(h(u+1,w),h(u-1,w),h(u,w+1),h(u,w-1)));for(let v=Math.min(n,y-2);v<=y;v++)p(u,v,w,v>=y-1&&y>8?MOSS:v<2?BASALT:hash(u>>1,v>>2,w>>1)<.25?MOSS:hash(u,v>>1,w)<.3?COBBLE:STONE);if(y>12&&hash(u,95,w)<.09&&Math.hypot(u,w+62)>7)rsbBr((a,b,c,k)=>p(a,b,c,k),u,y,w,2,2,LOG,LEAVES);else if(y>12&&hash(u,96,w)<.3)p(u,y+1,w,FERN)}
  // 沙灘、山洞裡的光柱、山頂涼亭
  for(let u=-24;u<=24;u++)for(let w=-46;w<=-22;w++){const d=Math.hypot(u/1.1,w+42);if(d<20&&h(u,w)<0)p.box(u,-3,w,u,0,w,SAND)}p.box(-2,0,-62,2,0,-26,STONE);p.box(-2,1,-62,2,4,-26,AIR);for(const w of[-58,-48,-38])p(2,4,w,SEALAN);p.disc(0,0,-62,4,STONE);for(let y=1;y<=5;y++)p.disc(0,y,-62,3,AIR);
  p.disc(0,98,-62,6,(a,c)=>a||c?BXCO+1:GLIFT);p.disc(0,97,-62,6,STONE);for(let y=99;y<=103;y++)p.disc(0,y,-62,6,AIR);p.disc(0,99,-62,6,BXPN+1,5);p.box(0,1,-62,0,98,-62,GLIFT);for(const a of[-3,3])for(const c of[-3,3])p.box(a,99,-62+c,a,102,-62+c,BXCO+4);for(let i=0;i<=4;i++)p.box(-5+i,103+(i>>1),-67+i,5-i,103+(i>>1),-57-i,i<2?TERRA:TERRA+2);p.box(0,99,-62,0,102,-62,AIR);p.chest(2,99,-62,0,2);
  // 碼頭、水上人家、帆船、鬥雞石
  p.box(-2,0,-26,2,0,22,BXWD+9);p.box(-14,0,10,14,0,22,BXWD+1);for(let w=-24;w<=20;w+=6)for(const u of[-2,2])p.box(u,-6,w,u,1,w,BXWD);for(let i=0;i<4;i++){const X=-44+i*8-(i&1?2:0),Z=26+(i&1)*10;p.box(X-3,0,Z-3,X+3,0,Z+3,BXWD+1);rsbBox(p,X-2,Z-2,X+2,Z+2,3,(t,y,f)=>f===1&&t===2&&y<3?AIR:t===2&&y===2?GLASS:[BXCO+8,BXCO+7,BXCO+6,BXCO+9][i]);for(let k=0;k<=3;k++)p.box(X-3+k,4+(k>>1),Z-3,X+3-k,4+(k>>1),Z+3,i&1?BXCO+4:BXCO+9);p(X,3,Z,LANTERN)}p.box(-38,0,22,-12,0,23,BXWD+1);
  rsbJunk(p,26,2,13);p.box(3,0,-2,28,0,-2,BXWD+1);rsbJunk(p,20,48,13);rsbJunk(p,-56,-14,11);
  for(const[X,Z,s]of[[58,30,1],[72,30,-1]])for(let y=-5;y<=12;y++){const r=y<0?3.4:y<4?2.4+Math.abs(2-y)*.3:y<9?3.6-Math.abs(6-y)*.4:1.8,o=y>8?s*Math.round((y-8)*.8):0;p.disc(X+o,y,Z,r,(a,c)=>y>10?MOSS:hash(X+a,y,c)<.25?MOSSY:STONE)}for(const u of[-12,12])rsbLamp(p,u,20);for(let i=0;i<4;i++)rsbBoat(p,-24+i*5,16+i%2*4,1,i*2+1,2);p.chest(12,1,12,0,1)}

const RSBB2={merl:rsbMerl,mbsd:rsbMbs,tree:rsbTree,dome:rsbDome2,chin:rsbChin,quay:rsbQuay,jewl:rsbJewl,long:rsbLong};
const rsbT2=thmAdd({k:'singapore1',real:1,H:240,n:'真實比例・新加坡',sn:'濱海灣觀光巴士票',d:'1 格就是 1 公尺：207 公尺高的濱海灣金沙、擎天樹、牛車水和樟宜機場的雨漩渦，南邊的海上是下龍灣的一段（其實在越南，距離縮短了）',in:'溼熱的海風裡有蘭花香',R:900,G:RSBG,sp:[-168,56,-.9,.1],fr:[-166,48],fb:BXCO+4,pad:5,col:rsbCol2,trees:rsbTr2,
 marks:[{k:'merl',n:'魚尾獅',h:'高 8.6 公尺，對著海灣噴水；旁邊還有 2 公尺的小魚尾獅',u:-160,w:20,r:44,br:68,nf:1,lod:1,a:[4,6]},{k:'mbsd',n:'濱海灣金沙',h:'從北塔的光柱升上 200 公尺的空中花園和無邊際泳池',u:226,w:10,r:92,br:206,nf:1,lod:2,a:[-29,-98]},{k:'tree',n:'擎天樹',h:'25 到 50 公尺高的人造樹，走一段 22 公尺高的空中走道',u:430,w:70,r:62,br:80,nf:1,lod:2,a:[-28,20]},{k:'dome',n:'花穹與雲霧林',h:'兩座玻璃溫室，一座是花園，一座有 35 公尺的山和瀑布',u:440,w:-200,r:104,br:124,nf:1,lod:2,a:[-30,4]},{k:'chin',n:'牛車水',h:'掛滿燈籠的騎樓街，街尾是佛牙寺',u:-480,w:200,r:64,br:86,nf:1,lod:2,a:[0,-55]},{k:'quay',n:'克拉碼頭',h:'新加坡河邊的彩色倉庫和傘頂巷',u:-470,w:-188,r:64,br:92,nf:1,lod:2,a:[4,-26]},{k:'jewl',n:'星耀樟宜',h:'玻璃屋裡的 40 公尺雨漩渦，走階梯下到森林谷',u:330,w:540,r:96,br:112,nf:1,lod:2,a:[-107,0]},{k:'long',n:'下龍灣',h:'石灰岩島和帆船；走進山洞可以升到山頂涼亭',u:-300,w:660,r:80,br:110,nf:1,lod:2,a:[8,14]}],
 zone:(u,w)=>['濱海灣','新加坡市中心','金沙岸邊','濱海花園','牛車水','下龍灣','樟宜機場','市政區','新加坡河','海岸公園'][rsbY(u,w)],loot:rsbLoot,onStamp(n,N){if(n===N)achieve('rsbsin')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#7cc0e8',0,0,120,72);R('#c8e4f4',0,34,120,22);for(let i=0;i<3;i++){R('#dfe8ec',44+i*18,18,9,38);R('#8fb0c4',46+i*18,18,2,38);R('#8fb0c4',50+i*18,18,2,38)}g.fillStyle='#f8f8f4';g.beginPath();g.moveTo(34,16);g.quadraticCurveTo(68,8,104,15);g.lineTo(98,20);g.lineTo(40,20);g.fill();for(const[x,h]of[[106,26],[114,18]]){R('#7a3c98',x-1,56-h,3,h);g.fillStyle='#c050a8';g.beginPath();g.moveTo(x-8,54-h);g.lineTo(x+9,54-h);g.lineTo(x+1,66-h);g.fill()}R('#2c7cb4',0,56,120,16);R('#fff',14,40,9,18);R('#fff',12,34,12,10);R('#e4e8ea',10,54,16,6);R('#333',21,37,2,2);g.strokeStyle='#d8f4ff';g.lineWidth=2;g.beginPath();g.moveTo(24,41);g.quadraticCurveTo(36,42,38,60);g.stroke()}});
for(const m of rsbT2.marks)m.build=p=>RSBB2[m.k](p,m);
ACHV.push(['rsbsin','獅城一日遊','到過真實比例新加坡的每個地標']);
