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

const RSBMU=[GOLDL,BXCO+7,TERRA,BXCO+9,GOLDL,BXCO+4,SANDSTONE],rsbMur=(a,y,b)=>RSBMU[hash(a>>1,y,b)*7|0];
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
  for(let u=-21;u<=21;u++)for(const s of[-1,1])for(let y=5;y<=11;y++)if(Math.abs(rsbMd(u+24,6)-3)>1)p(X+u,y,Z+s*9,rsbMur(u,y,s+7));for(let i=0;i<8;i++){const h=8-i;p.box(X-16-h,3+i,Z-(h>>1)-1,X-16+(h>>1),3+i,Z+(h>>1)+1,i&1?BXCO+9:GOLDL)}p(X-16,11,Z,BXCO+7);p(X-16,12,Z,GOLDL);for(const s of[-1,1]){p.box(X-10,3,Z+s*5,X-10,7,Z+s*5,GOLDL);p(X-10,8,Z+s*5,GLOW)}p.chest(X+20,3,Z+7,4,2);p(X+18,3,Z-7,SEALAN);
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
  for(let i=0;i<3;i++)p.box(15+i,3+i*0,S-4,23,3+i,S+4,i&1?GOLDL:BXCO+9);gtBall(p,18,12,S,(3.6),(a,b,c)=>a+b*.35>1.6?BXCO+3:GOLDL,4.1,3.3);gtBall(p,22,14,S,1.6,BXCO+3);p.box(24,15,S,24,16,S,GOLDL);p.box(18,6,S+2,20,10,S+3,GOLDL);p.box(13,3,S+3,20,5,S+4,GOLDL);rsbLine(p,[11,12,S+3],[-2,11,S+3],GOLDL);rsbLine(p,[11,13,S+3],[-2,12,S+2],GOLDL);rsbLine(p,[-2,11,S+3],[-10,9,S+2],GOLDL);
  for(const x of[16,17])p(x,12,S+(x===16?3:4),GOLDL);p(17,14,S+3,BXCO);p(17,11,S+3,BXCO);p(16,14,S+3,BXCO+3);p(16,11,S+3,BXCO+3);p(19,13,S+4,GOLDL);p.box(15,10,S+2,15,13,S+2,BXCO+4);
  // 殿柱、一百零八個銅缽
  for(let u=-30;u<=30;u+=6)for(const s of[-1,1]){if(s>0&&u>12&&u<22)continue;p.box(u,2,S+s*8,u,18,S+s*8,(u/6)&1?BXCO+7:BXCO+9);for(let y=3;y<18;y+=3)p(u,y,S+s*8,GOLDL);p(u,11,S+s*9,LANTERN)}for(let i=0;i<54;i++)for(const w of[0,1])p(-27+i,2,Z-B+2+w,CAUL);p.chest(31,2,S+4,0,2);p(-31,2,S+5,SEALAN);p(28,2,S+7,SEALAN);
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
  for(const[n,r,y]of[[32,22.5,23],[24,16.5,24],[16,10.5,25]])for(let i=0;i<n;i++){const g=(i+.5)/n*6.2832,u=Math.round(Math.cos(g)*r),w=Math.round(Math.sin(g)*r);p.box(u-1,y,w-1,u+1,y,w+1,SBRICK);for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]]){p(u+a,y+1,w+c,BXWA+0);p(u+a,y+2,w+c,SLAB_S)}p(u,y+1,w,STONE);p(u,y+2,w,STONE);p(u,y+3,w,SBRICK);p(u,y+4,w,COBBLE)}
  rsbRev(p,0,25,0,10,y=>y<1?7.5:y<2?6.5:y<7?5.5-Math.pow((y-2)/5,2)*2.2:y<8?1.6:.8,(g,y)=>K(Math.round(g*4),y,3));p.chest(9,25,0,1,2);p.chest(52,8,6,1,1);for(const s of[-1,1])for(const t of[-1,1]){rsbPalm(p,s*68,t*10,11);p.box(s*4,1,t*66,s*4,3,t*66,STONE);p(s*4,4,t*66,SBRICK)}}

const RSBB={kaew:rsbKaew,chak:rsbChak,pho:rsbPho,arun:rsbArun,mark:rsbMark,ayut:rsbAyu,lot:rsbLot,boro:rsbBoro};
const rsbT1=thmAdd({k:'bangkok1',real:1,H:112,n:'真實比例・曼谷',sn:'昭披耶河渡船票',d:'1 格就是 1 公尺：昭披耶河兩岸的玉佛寺、臥佛寺和鄭王廟，往外走還有大城遺址、峇里島海神廟和婆羅浮屠（不同地方放在一起，距離縮短了）',in:'河上吹來溼熱的風',R:900,G:RSBG,sp:[-66,150,.9,.15],fr:[-60,160],fb:BXCO+6,pad:5,col:rsbCol,trees:rsbTr,
 marks:[{k:'kaew',n:'玉佛寺',h:'金塔、藏經閣和大雄寶殿，四周是畫滿壁畫的迴廊',u:70,w:-230,r:60,br:80,nf:1,lod:2,a:[36,6]},{k:'chak',n:'節基皇殿',h:'西式牆身配泰式屋頂，三座尖頂',u:70,w:-118,r:44,br:85,nf:1,lod:2,a:[14,-26]},{k:'pho',n:'臥佛寺',h:'臥佛長 46、高 15 公尺；北邊是四座王塔',u:70,w:70,r:60,br:74,nf:1,lod:2,a:[0,-8]},{k:'arun',n:'鄭王廟',h:'中央塔從底到頂 82 公尺，陡梯可以爬到第三層',u:-440,w:110,r:60,br:78,nf:1,lod:2,a:[54,6]},{k:'mark',n:'水上市場',h:'高腳木屋之間的水道，賣水果的小船',u:-470,w:-240,r:50,br:70,nf:1,lod:2,a:[8,-3,2]},{k:'ayut',n:'大城遺址',h:'瑪哈泰寺的磚塔廢墟；看樹中佛頭時請蹲低，頭不要高過佛頭',u:110,w:-570,r:70,br:88,nf:1,lod:2,a:[-19,27]},{k:'lot',n:'海神廟',h:'退潮時沿著岩石走過去，岩洞裡有聖泉；上面的寺只給信徒進去',u:80,w:690,r:50,br:92,nf:1,lod:2,a:[0,-60]},{k:'boro',n:'婆羅浮屠',h:'底邊 123 公尺，一層一層爬到七十二座小佛塔',u:560,w:330,r:70,br:92,nf:1,lod:2,a:[0,68]}],
 zone:(u,w)=>['稻田','曼谷老城','昭披耶河','吞武里','水上市場','大城','爪哇的山林','海邊','峇里島梯田'][rsbZ(u,w)],loot:rsbLoot,onStamp(n,N){if(n===N)achieve('rsbbkk')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},V=(c,x,b,h,w)=>{g.fillStyle=c;g.beginPath();g.moveTo(x-w,b);g.quadraticCurveTo(x-w*.5,b-h*.5,x,b-h);g.quadraticCurveTo(x+w*.5,b-h*.5,x+w,b);g.fill()};R('#f6b878',0,0,120,72);R('#f9d8a0',0,26,120,30);V('#e8e0d0',34,56,48,14);V('#d8c8b8',14,56,22,6);V('#d8c8b8',54,56,22,6);V('#e8b030',92,56,34,10);R('#c8542c',68,42,16,6);R('#3a8850',66,47,20,3);R('#f4ecd8',69,50,14,6);R('#3c78a8',0,56,120,16);for(let i=0;i<8;i++)R('#7ab0d0',i*16,60+i%3*4,9,1);R('#6a4024',44,62,24,4);R('#e84838',52,56,8,3)}});
for(const m of rsbT1.marks)m.build=p=>RSBB[m.k](p,m);
ACHV.push(['rsbbkk','寺塔與河流','到過真實比例曼谷的每個地標']);
