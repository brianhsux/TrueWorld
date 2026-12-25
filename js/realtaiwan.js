'use strict';
/* 真實比例：台灣。1 格 = 1 公尺，地面 G=12。兩個世界：台北（taipei1）、台灣名勝（formosa1）。
   平面尺寸取自 OpenStreetMap 的建物輪廓，高度取自官方或 OSM；查不到的照照片比例估（NOTES.md 有標）。
   實際尺寸／遊戲尺寸（公尺）：
   台北 101 508／508，頂樓平台 390.6／391，塔頂 448／448，購物中心 120×120 高 30／同；中正紀念堂 高 70、台基 125／高 70、台基 121；
   牌樓 75×17 高 30／同；兩廳院 103×108 高 37／同；牌樓到紀念堂 434／434；總統府 140×85 塔高 60／同；東門 18×13／同；龍山寺 正殿 21×18、全寺 41 寬／同
   台灣名勝 龍虎塔 高 31.6、七層／32、七層；慈恩塔 高 46／46；赤崁樓 海神廟 17×19、文昌閣 18×19／17×17、19×19；鵝鑾鼻 高 21.4／21；九份 豎崎路約 225／約 210，昇平戲院 29×14／同 */
const RTG=12,rtpM=(a,n)=>((a%n)+n)%n,rtpI=(u,w,r)=>u>=r[0]&&u<=r[2]&&w>=r[1]&&w<=r[3];
/* ---------- 共用工具 ---------- */
/* 轉向：建築都照「正面朝南」寫，f=0 南、1 東、2 北、3 西；(U,Y,W) 是平移 */
function rtpR(p,f,U=0,Y=0,W=0){const X=(x,z)=>f===0?U+x:f===1?U+z:f===2?U-x:U-z,Z=(x,z)=>f===0?W+z:f===1?W-x:f===2?W-z:W+x;const q=(x,y,z,b,m)=>p(X(x,z),Y+y,Z(x,z),b,m);
  q.box=(a,b,c,d,e,g,k)=>{for(let y=b;y<=e;y++)for(let z=c;z<=g;z++)for(let x=a;x<=d;x++)q(x,y,z,k)};q.chest=(x,y,z,d,lv)=>p.chest(X(x,z),Y+y,Z(x,z),d,lv);
  q.disc=(x,y,z,r,k,ri)=>p.disc(X(x,z),Y+y,Z(x,z),r,k,ri);q.st=(x,y,z,b,d)=>q(x,y,z,b,[[0,1,2,3],[3,2,0,1],[1,0,3,2],[2,3,1,0]][f][d]);q.f=f;return q}
/* 高度圖屋頂：h(x,z) 回傳高度（沒有就 null），只鋪表面，不留洞 */
function rtpH(q,X,Y,Z,a,b,h,k){for(let x=-a;x<=a;x++)for(let z=-b;z<=b;z++){const v=h(x,z);if(v==null)continue;const t=Math.round(v);let n=t;for(const[i,j]of SIDE4){const o=h(x+i,z+j);if(o!=null)n=Math.min(n,Math.round(o)+1)}for(let y=n;y<=t;y++)q(X+x,Y+y,Z+z,typeof k==='function'?k(x,z,y):k)}}
/* 中式屋頂：屋脊沿 x。a、b 半寬半深，H 屋頂高，o.g 歇山收山比例（1 是廡殿、0 是硬山）、o.l 翹角、o.t 燕尾、o.k 瓦、o.r 脊 */
function rtpRf(q,X,Y,Z,a,b,H,o={}){const g=o.g??.45,L=o.l??2,tl=o.t??1,[k0,k1]=o.k||[BXCO+5,TERRA],R=o.r??BXCO+4,pw=o.p??1.3;const S=(x,z)=>{const s=(b-Math.abs(z))/b,e=(a-Math.abs(x))/b;return[s,e]};
  const h=(x,z)=>{x=Math.abs(x);z=Math.abs(z);if(x>a||z>b)return null;const[s,e]=S(x,z);let v=H*Math.pow(s,pw);if(g&&e<g)v=Math.min(v,H*Math.pow(e,pw));const c=Math.max(0,x/a-.72)/.28,d=Math.max(0,z/b-.5)/.5;return v+L*c*c*(g?d*d:.6)};
  rtpH(q,X,Y,Z,a,b,h,(x,z,y)=>{const[s,e]=S(x,z),sd=g&&e<g&&e<s;if(g&&Math.abs(e-s)<.9/b&&e<g)return R;return(sd?z:x)&1?k1:k0});
  const n=Math.round(g?a-g*b:a);if(g&&g<1)for(const s of[-1,1])for(let z=-b;z<=b;z++){const v=H*Math.pow((b-Math.abs(z))/b,pw),v0=H*Math.pow(g,pw);for(let y=Math.round(v0);y<Math.round(v);y++)q(X+s*n,Y+y,Z+z,o.gb??BXCO+4);if(v>v0)q(X+s*(n+1),Y+Math.round(v),Z+z,R)}
  for(let x=-n;x<=n;x++){const t=Math.pow(Math.abs(x)/n,3)*tl*2;for(let i=1;i<=(o.rh??1)+(t>.6?1:0);i++)q(X+x,Y+Math.round(H+t)+i-1,Z,i>1&&o.dec?[BXCO+7,BXCO+6,BXCO+8,BXCO+4][(hash(x,5,Z)*4)|0]:R)}
  if(tl)for(const s of[-1,1])for(let i=0;i<3;i++)q(X+s*(n+i-1),Y+Math.round(H+tl*2)+i+1,Z,R);return n}
/* 人像畫不出細節時用的字牌：真正的中文字，貼在牆面外側（見最下面 rtpFx） */
const RTPL={};const rtpTx=(T,t,u,y,w,f,W,H,o={})=>{(RTPL[T]||(RTPL[T]=[])).push({t,u,y,w,f,W,H,...o})};
/* 路燈 */
const rtpLp=(p,u,w,h=6,y=1)=>{p.box(u,y,w,u,y+h-1,w,LPOST);p(u,y+h,w,LHEAD+1,0)};
function rtpBall(put,u,y,w,r,k,ry=r*.75){for(let a=-Math.ceil(r);a<=r;a++)for(let b=-Math.ceil(ry);b<=ry;b++)for(let c=-Math.ceil(r);c<=r;c++)if((a*a+c*c)/(r*r)+b*b/(ry*ry)<=1.05)put(u+a,y+b,w+c,k)}

/* ---------- 台北的地面 ---------- */
/* 街廓：東西 80、南北 56 一格，前 12 格是馬路（兩側各 2 格人行道）。大塊的名勝用範圍蓋掉街廓 */
const RTA=6,RTZ=[{k:'cks',r:[-468,-212,79,223]},{k:'pal',r:[-708,-548,-241,-393]},{k:'lung',r:[-628,236,-561,391]},{k:'dihua',r:[-548,236,-481,391]},{k:'t101',r:[412,12,559,167]},{k:'xin',r:[412,-212,559,-1]}],rtpZ=(u,w)=>{for(const z of RTZ)if(rtpI(u,w,z.r))return z.k;return null};
/* 象山：101 東南方，海拔 183 */
const rtpHill=(u,w)=>{const d=Math.hypot(u-730,(w-520)*1.05)+Math.sin(u/31)*9+Math.sin(w/23+u/60)*8;if(d>345)return 0;const t=1-d/345;return Math.min(171,171*Math.pow(t,1.15)*1.12)};
const RTPW=[6,9,6,11,8,10,6,12],RTPX=[];RTPW.forEach((n,i)=>{for(let o=0;o<n;o++)RTPX.push([i,o,n])});
const RTPF=[BXCO,BXCO+1,TERRA+1,CALCITE,TERRA+3,SANDSTONE,BRICK,BXCO+1],RTPC=[BXCO+4,BXCO+6,BXCO+9,BXCO+7,BXCO,BXCO+5,BXCO+11];
/* 一棟樓的資料：格子座標加上第幾間、哪一排 */
function rtpB(cu,cw,i,row){const q=hash(cu*17+i,row+3,cw*13);return{q,n:3+(hash(cu*7+i,row+11,cw)*4.6|0),f:RTPF[hash(cu+i*3,row+5,cw*3)*8|0],s:RTPC[hash(cu*5+i,row+8,cw*7)*7|0],shut:hash(cu+i,row+21,cw*5)<.22,shed:hash(cu*3+i,row+23,cw)<.55,sl:4+(q*50|0)%4}}
const RTG0=(set,h,top)=>{set(0,BEDROCK);for(let y=1;y<h;y++)set(y,y>h-3?DIRT:STONE);set(h,top)};
const rtpTall=(cu,cw)=>cu>=3&&cu<=8&&cw>=-6&&cw<=4;
let rtpFar=0,rtpCur=rtpZ;/* rtpCur：目前世界裡「這裡不是街廓」的判斷 */
function rtpCity(u,w,set){if(rtpFar){RTG0(set,RTG,rtpM(u,80)<12||rtpM(w,56)<12?ROAD:BXCO+2);return}const cu=Math.floor(u/80),cw=Math.floor(w/56),U=u-cu*80,W=w-cw*56,G=RTG;
  if(U<12||W<12){let b=ROAD;const uR=U<12,wR=W<12;if(uR&&wR){const e=(U<2||U>9)&&(W<2||W>9);b=e?BXCO+1:(U<2||U>9)&&W>1&&W<10?ROADX+1:(W<2||W>9)&&U>1&&U<10?ROADX:ROAD}
    else if(uR)b=U<2||U>9?((u+w)&3?BXCO+1:CALCITE):U===5||U===6?(U===5&&rtpM(w,8)<5&&W>15&&W<53?ROADL:ROAD):W===54&&U>5?ROADX:ROAD;
    else b=W<2||W>9?((u+w)&3?BXCO+1:CALCITE):W===5&&rtpM(u,8)<5&&U>15&&U<77?ROADL+1:ROAD;
    RTG0(set,G,b);
    // 人行道靠樓的那一格：招牌、冷氣、雨遮
    if(!rtpTall(cu,cw)&&wR&&!uR&&(W===11||W===10)&&!rtpCur(u,w+12)){rtpFace(set,G,cu,cw,0,U-12,11-W)}else if(wR&&!uR&&W<2&&!rtpTall(cu,cw-1)&&!rtpCur(u,w-12))rtpFace(set,G,cu,cw-1,1,U-12,W);
    const lx=wR&&!uR&&(W===1||W===10)&&U%20===(W===1?18:8),lz=uR&&!wR&&(U===1||U===10)&&W%20===(U===1?18:14);if(lx||lz){for(let y=1;y<7;y++)set(G+y,LPOST);set(G+7,LHEAD+1)}return}
  const s=U-12,z=W-12;if(rtpTall(cu,cw)){rtpOff(set,G,cu,cw,s,z,u,w);return}
  if(z>=18&&z<26){RTG0(set,G,z===18||z===25?BXCO+2:ROAD);if((z===19||z===24)&&hash(u,4,w)<.06){set(G+1,FPOT)}return}
  const row=z<18?0:1,d=row?43-z:z,[i,o,n]=RTPX[s],B=rtpB(cu,cw,i,row),H=5+3*(B.n-1),e=o===0||o===n-1;RTG0(set,G,d<5?((u+w)&1?BXCO+1:TTIL):BXCO+(B.q<.5?0:12));
  if(d<4){if(d===0&&o===0)for(let y=1;y<5;y++)set(G+y,B.f)}
  else if(d===4){for(let y=1;y<5;y++)set(G+y,e?B.f:y===4?B.s:B.shut?SPWALL:o===(n>>1)&&y<3?AIR:GLASS)}
  else if(d<17){if(e)for(let y=1;y<5;y++)set(G+y,B.f);else if(!B.shut){if(o===1&&d%2){for(let y=1;y<3;y++)set(G+y,B.q<.3?BOOKSH:B.q<.6?BARREL:BXWD+1)}else if(o===n-2&&d===7)set(G+1,DTAB);else if(d===12&&o>1&&o<n-2)set(G+1,PLANKS)}}
  else for(let y=1;y<5;y++)set(G+y,B.f);
  set(G+5,o===(n>>1)&&(d===2||d===9)?GLOW:B.f);
  if(d===0||d===17){for(let y=6;y<=H;y++){const r=(y-6)%3;let b=B.f;if(!e&&r<2&&y<H){const g=B.q<.35?o%4!==0:B.q<.7?o%3!==0:true;if(g)b=hash(u,y-r,w)<.13?LITW:GLASS}else if(r===2&&B.q>.7&&!e)b=BXCO+(B.q>.85?2:0);set(G+y,b)}set(G+H+1,B.f)}
  else if(e){for(let y=6;y<=H;y++)set(G+y,B.f);set(G+H+1,B.f)}else{for(let y=8;y<H;y+=3)set(G+y,BXCO+1);set(G+H,BXCO+2)}
  // 頂樓加蓋和水塔
  if(!e&&d>0&&d<17){if(B.shed&&d>6&&d<15){const w0=d===7||d===14||o===1||o===n-2;if(w0)for(let y=1;y<3;y++)set(G+H+y,(o+d)%3?SPWALL:GLASS);set(G+H+3,B.q<.33?COPG:B.q<.66?BXCO+8:TERRA+2)}else if(n>7&&(d===3||d===4)&&(o===2||o===3)){set(G+H+1,BXPN+1);set(G+H+2,IRONBLK);set(G+H+3,IRONBLK)}}}
/* 樓面外側：直式招牌（文字由 rtpFx 貼上）、鐵窗、冷氣、雨遮 */
function rtpFace(set,G,cu,cw,row,s,d){const[i,o,n]=RTPX[s],B=rtpB(cu,cw,i,row),H=5+3*(B.n-1);if(o===n-1&&B.q>.18){const L=B.sl;for(let y=6;y<6+L&&y<H+2;y++)set(G+y,B.s);return}if(d)return;if(o===0)return;
  if(B.q>.4&&B.q<.62){for(let y=6;y<H;y++)if((y-6)%3===0&&o%4!==0)set(G+y,BXPN+1)}else if(hash(cu*9+i,row,cw+o)<.16)set(G+6+3*(o%Math.max(1,B.n-1)),IRONBLK);if(B.q>.62&&!B.shut)set(G+5,o&1?B.s:BXCO)}
/* 信義計畫區一帶的辦公大樓：一個街廓一棟 */
function rtpOff(set,G,cu,cw,s,z,u,w){const q=hash(cu,31,cw),q2=hash(cu,33,cw),h=38+Math.round(q*q*105),a=Math.abs(s-33.5),b=Math.abs(z-21.5),pw=25+(q2*7|0),pd=15+(q*4|0),t=[TGLS,BXCO+1,SANDSTONE,BXCO,TERRA+1,TGLS][q2*6|0];
  const inP=a<=pw+3&&b<=pd+2,g=((u>>1)+(w>>1))&1;RTG0(set,G,inP?BXCO+1:a>30&&b<16&&z%6>1?GRASS:g?BXCO+1:CALCITE);if(!inP){if(a>30&&b<16&&z%6>1)set(G+1,LEAVES);return}
  const edge=(ea,eb)=>a>ea-1&&a<=ea||b>eb-1&&b<=eb;if(a<=pw+3&&b<=pd+2){const e=edge(pw+3,pd+2);if(e)for(let y=1;y<=9;y++)set(G+y,y>7?t===TGLS?BXCO+1:t:(s+z)%6===0?BXCO+1:y===5?BXCO+2:q<.5&&hash(s>>2,y>>2,z)<.25?LITW:TGLS);set(G+10,BXCO+2)}
  if(a>pw||b>pd)return;const e=edge(pw,pd),st=Math.round(h*.8);if(e){const c=b>pd-1?s:z;for(let y=10;y<=st;y++){const r=y%4;set(G+y,t===TGLS?(r===0?COPG:c%7===0?BXCO+1:TGLS):r===0||c%4===0?t:hash(c>>1,y>>2,cu*9+cw)<.1?LITW:TGLS)}set(G+st+1,BXCO+1);return}
  const A=pw-5,D=pd-4;set(G+st,BXCO+2);if(a<=A&&b<=D){if(edge(A,D))for(let y=st;y<=h;y++)set(G+y,y%4?TGLS:t);else set(G+h,BXCO+2);if(a<2&&b<2)for(let y=h+1;y<h+7;y++)set(G+y,BXPN+1)}}
/* 中正紀念堂園區：牌樓在 u=-434，紀念堂在 u=0，中軸 w=6 */
function rtpCks(u,w,set){const a=w-RTA,A=Math.abs(a),G=RTG;let b=GRASS,t=0;
  // 圍牆和三座門的缺口
  const wl=A===174&&u>=-462&&u<=76||(u===-462||u===76)&&A<=174,gap=u<-460&&A<44||A===174&&Math.abs(u-35)<11;if(wl&&!gap){RTG0(set,G,BXCO+1);for(let y=1;y<5;y++)set(G+y,y===3&&rtpM(u+w,6)<2?BXPN+1:BXCO);set(G+5,BXCO+9);return}if(A>174||u<-462||u>76){RTG0(set,G,A>176||u<-464?((u+w)&3?BXCO+1:CALCITE):GRASS);return}
  const pond=Math.abs(u+20)<34&&Math.hypot((u+20)/30,(A-128)/19)+Math.sin(u/7)*.06;if(pond&&pond<1.1){if(pond<1){set(0,BEDROCK);for(let y=1;y<9;y++)set(y,STONE);set(9,SAND);set(10,WATER);set(11,WATER);set(12,WATER);if(hash(u,3,w)<.04)set(13,LILY)}else RTG0(set,G,COBBLE);return}
  if(A<=20&&u<-60){b=A===20||A===13?BXCO+2:rtpM(u,10)===0?BXCO+1:(rtpM(u,10)+A)%7===0?BXCO+1:CALCITE}
  else if(u<-384&&A<60){b=(rtpM(u,8)===0||rtpM(a,8)===0)?BXCO+2:CALCITE}
  else if(u>=-372&&u<=-240&&A<54){b=rtpM(u,12)<2||rtpM(a,12)<2?BXCO+1:rtpM((u/12|0)+(a/12|0),2)?CALCITE:BXCO}
  else if(u>=-240&&u<-72&&A<=38){b=GRASS;if(A===21||A===38){t=LEAVES}else if(A>25&&A<34&&rtpM(u,24)>4)t=hash(u,1,w)<.5?[FLOWER_R,FLOWER_Y,WFL+1][rtpM(Math.floor(u/24),3)]:0}
  else if(A>38&&A<43||A>150&&A<154||Math.abs(u+80-Math.sin(w/22)*4)<3||Math.abs(u+232)<3||Math.abs(u-66)<3)b=BXCO+1;
  else if(Math.abs(u-35)<5&&A>60)b=BXCO+1;else if(hash(u,9,w)<.05)t=TALLGRASS;
  RTG0(set,G,b);if(t)set(G+1,t)}
/* 總統府：正面朝東，凱達格蘭大道通到東門 */
function rtpPalG(u,w,set){const a=Math.abs(w+470),G=RTG;let b=GRASS,t=0;if(u<-600){const f=u===-600-6||a===76||u===-706;b=a>72||u<-698?BXCO+1:GRASS;if(u>-608&&a<=74)b=BXCO+1}
  else if(a<=20){b=ROAD;if(a===0)b=ROADL+1;else if((a===7||a===13)&&rtpM(u,8)<4)b=ROADL+1;if(a===20)b=BXCO+1;if(u<-592)b=(u+w)&1?BXCO+1:CALCITE;if(Math.hypot(u+285,a)<27)b=ROAD}
  else if(a<27){b=a===23&&rtpM(u,3)!==0?GRASS:(u+w)&3?BXCO+1:CALCITE;if(b===GRASS)t=rtpM(u,2)?FLOWER_R:FLOWER_Y}
  else if(a===28){b=GRASS;t=LEAVES}else if(Math.abs(u+430-Math.sin(w/9)*9)<2||Math.abs(a-48-Math.sin(u/14)*8)<1.6)b=BXCO+1;else if(hash(u,2,w)<.05)t=TALLGRASS;
  if(Math.hypot(u+285,w+470)<18){b=GRASS;t=0;if(Math.hypot(u+285,w+470)>16)t=LEAVES}RTG0(set,G,b);if(t)set(G+1,t)}
/* 龍山寺：寺在北、廣州街在中間、艋舺公園在南 */
function rtpLungG(u,w,set){const G=RTG,x=u+594;let b=GRASS;if(w<336)b=(u&1)===(w&1)?BXCO+1:SBRICK;else if(w<348)b=w<338||w>345?BXCO+1:w===342&&rtpM(u,8)<5?ROADL+1:ROAD;else{const d=Math.hypot(x,(w-370));if(d<13){if(d>12)b=BXCO+1;else{set(0,BEDROCK);for(let y=1;y<11;y++)set(y,STONE);set(11,TTIL);set(12,WATER);return}}else b=Math.abs(x)<9||Math.abs(w-370)<4||Math.hypot(x,w-370)<18?(rtpM(u,4)===0||rtpM(w,4)===0?BXCO+2:CALCITE):GRASS}RTG0(set,G,b)}
function rtpCol(u,w,set){rtpCur=rtpZ;const h=u>370&&w>170?rtpHill(u,w):0;if(h>1){const H=RTG+Math.round(h);set(0,BEDROCK);for(let y=1;y<H;y++)set(y,y>H-3?DIRT:STONE);const tr=Math.abs(w-rtpTr(u))<1.6&&u>505;set(H,tr?SBRICK:GRASS);if(rtpFar){set(H+6,LEAVES);return}if(!tr&&hash(u,3,w)<.2)set(H+1,hash(u,4,w)<.5?FERN:TALLGRASS);return}
  const z=rtpZ(u,w);if(z==='cks')return rtpCks(u,w,set);if(z==='pal')return rtpPalG(u,w,set);if(z==='lung')return rtpLungG(u,w,set);if(z){const a=Math.floor(u/3)+Math.floor(w/3);RTG0(set,RTG,z==='dihua'?(rtpM(u,3)===0||rtpM(w,3)===0?BXCO+2:BXCO+1):a&1?BXCO+1:CALCITE);return}
  if(u>370&&w>170&&rtpHill(u,w)>0){RTG0(set,RTG,GRASS);return}rtpCity(u,w,set)}
const rtpTr=u=>300+(u-505)*.72+Math.sin(u/9)*5;
/* 樹：人行道的榕樹、總統府的大王椰子、園區的松樹、象山的樹林 */
function rtpTrees(u,w,put){const G=RTG;if(u>370&&w>170){const h=rtpHill(u,w);if(h>1){if(hash(u,7,w)<.028&&Math.abs(w-rtpTr(u))>3&&Math.hypot(u-RTPE[0],w-RTPE[1])>13){const H=G+Math.round(h),t=5+(hash(u,8,w)*5|0);for(let y=1;y<=t;y++)put(u,H+y,w,LOG,1);rtpBall(put,u,H+t+1,w,3.2,LEAVES,2.4)}return}if(rtpHill(u,w)>0)return}
  const z=rtpZ(u,w),ball=(r,t)=>{for(let y=1;y<=t;y++)put(u,G+y,w,LOG,1);rtpBall(put,u,G+t+1,w,r,LEAVES,r*.7)},palm=t=>{for(let y=1;y<=t;y++)put(u,G+y,w,y>t-3?BXCO+7:BXCO+1,1);for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]])for(let i=1;i<4;i++)put(u+a*i,G+t+(i===1?2:i===2?2:1),w+c*i,LEAVES);put(u,G+t+1,w,LEAVES)};
  if(z==='cks'){const a=w-RTA,A=Math.abs(a);if(A<174&&u<72&&u>-460){if(u>-240&&u<-72&&A===44&&rtpM(u,9)===0){const t=9;for(let y=1;y<=t;y++)put(u,G+y,w,BXWD+8,1);for(let y=3;y<=t+1;y++)rtpBall(put,u,G+y,w,Math.max(.6,(t+1-y)*.36),PINE,.6);return}if(A>46&&hash(u,7,w)<.007&&!(u<-236&&A<170)&&!(Math.hypot((u+20)/30,(A-128)/19)<1.4)&&!(u>-72&&A<66)&&Math.abs(u-35)>9)ball(2.6+hash(u,1,w)*1.4,4+(hash(u,2,w)*3|0));else if(u<-236&&A>164&&rtpM(u,8)===0&&A===168)ball(2.6,4)}return}
  if(z==='pal'){const a=Math.abs(w+470);if(u>-598&&a===24&&rtpM(u,10)===0&&Math.hypot(u+285,a)>24)palm(11);else if(u<-600&&u>-608&&a>12&&a<70&&a%11===0)palm(13);else if(u>-596&&a>31&&a<74&&hash(u,7,w)<.012)ball(3.4,5);return}
  if(z==='lung'){if(w>350&&Math.abs(u+594)>12&&hash(u,7,w)<.02&&Math.hypot(u+594,w-370)>21)ball(3,4);return}if(z)return;
  const U=rtpM(u,80),W=rtpM(w,56);if(U<12===W<12)return;const cu=Math.floor(u/80),cw=Math.floor(w/56);if(W<12?(W===1||W===10)&&U%10===3:(U===1||U===10)&&W%10===9){if(hash(u,6,w)<.72)ball(rtpTall(cu,cw)?2.4:1.8,rtpTall(cu,cw)?5:4)}}
/* ---------- 台北的地標 ---------- */
const RTPE=[640,Math.round(rtpTr(640))],RTPEH=RTG+Math.round(rtpHill(...RTPE));
/* 101 的平面：正方形，四個角各退兩階 */
const rtpIn=(a,b,r)=>a<=r&&b<=r-5||b<=r&&a<=r-5||a<=r-2.5&&b<=r-2.5;
const rtpT101=y=>y<=112?30-9.5*y/112:y<118?21:y<390?20.6+3.9*((y-118)%34)/34:y<404?13+2*(y-390)/14:y<421?9+2*(y-404)/17:y<439?8.6+2*(y-421)/18:6.8;
const RTB={
 t101(p){const Rr=[AIR,TGLS,COPG,BXCO+1,PRISM];p.box(-34,0,-34,34,0,34,BXCO+1);
  for(let y=1;y<=448;y++){const r=rtpT101(y),R=Math.ceil(r),m=y>=118&&y<390?(y-118)%34:-1,M=(y-118)/34|0,ob=y===382||y===383||y===384||y===385||y>=377&&y<=380;
   for(let u=-R;u<=R;u++)for(let w=-R;w<=R;w++){const a=Math.abs(u),b=Math.abs(w);if(!rtpIn(a,b,r))continue;const e=!rtpIn(a+1,b,r)||!rtpIn(a,b+1,r);if(!e)continue;const c=b>a?a:b,cor=c>r-5.5;let k;
     if(m>=0)k=m===0?BXCO+2:m>=32?BXCO+1:ob&&!cor?GLASS:m%4===3?COPG:c===0||c===9?BXCO+1:cor&&m%4===1?PRISM:TGLS;
     else if(y<118)k=y>112?BXCO+1:y<=6?(c%5===0?BXCO+1:TGLS):y%4===3?COPG:c%6===0?BXCO+1:TGLS;else k=y===403||y===420||y===438||y===448||y===390?BXCO+1:y%4===3?COPG:c%4===0?BXCO+1:TGLS;p(u,y,w,k)}
   }
  const cap=(y,r,k)=>{const R=Math.ceil(r);for(let u=-R;u<=R;u++)for(let w=-R;w<=R;w++)if(rtpIn(Math.abs(u),Math.abs(w),r))p(u,y,w,k)};
  for(let i=0;i<8;i++){const y=118+i*34;cap(y-1,i?24.5:21,BXCO+1)}cap(112,22,BXCO+1);cap(390,24.5,BXCO+1);cap(404,15,BXCO+1);cap(421,11,BXCO+1);cap(439,10.6,BXCO+1);cap(448,6.8,BXCO+1);
  // 每節頂端的如意和四角的龍頭
  const ry=['..###..','.#...#.','.#.#.#.','##.#.##','...#...','...#...'];for(let i=0;i<8;i++){const y=118+i*34+27;for(let f=0;f<4;f++){const q=rtpR(p,f);ry.forEach((s,j)=>[...s].forEach((c,x)=>{if(c==='#')q(x-3,y+5-j,25,IRONBLK)}));q.box(-24,y+6,25,-19,y+6,25,BXCO+1);q.box(19,y+6,25,24,y+6,25,BXCO+1);for(const s of[-1,1]){q(s*22,y+4,23,IRONBLK);q(s*22,y+5,24,IRONBLK);q(s*22,y+6,24,IRONBLK)}}}
  // 基座頂端四面的古錢幣
  for(let f=0;f<4;f++){const q=rtpR(p,f);for(let a=-6;a<=6;a++)for(let b=-6;b<=6;b++){const d=Math.hypot(a,b);if(d>6.2)continue;const h=Math.max(Math.abs(a),Math.abs(b));if(h<2){q(a,107+b,22,BXCO+2);continue}q(a,107+b,22,h===2||d>5?GOLDL:BXCO+1);q(a,107+b,21,BXCO+1)}
   // 入口：大廳四面開門，南面有雨棚
   q.box(-4,1,24,4,6,31,AIR);q.box(-5,7,27,5,7,36,BXCO+2);q.box(-5,1,29,-5,6,31,BXCO+1);q.box(5,1,29,5,6,31,BXCO+1);for(const x of[-5,5])q.box(x,1,36,x,6,36,IRONBLK)}
  // 尖塔：一節一節往上收，環狀的節
  for(let y=449;y<=506;y++){const r=y<462?3.2:y<480?2.2:y<496?1.2:0;if(y%6===0&&y<498)p.disc(0,y,0,r+1.2,BXCO+1);else if(r)p.disc(0,y,0,r,(a,c)=>Math.hypot(a,c)>r-1.2?(y%2?BXCO+1:IRONBLK):AIR);else p(0,y,0,IRONBLK)}p(0,507,0,GLOW);p(0,508,0,NEOB);
  // 大廳
  for(let u=-26;u<=26;u++)for(let w=-26;w<=26;w++){const d=Math.hypot(u,w);p(u,0,w,Math.abs(d-14)<.7||Math.abs(d-20)<.7?BXCO+2:(u+w)&3?CALCITE:BXCO+1);p(u,13,w,(u%6===0&&w%6===0)?GLOW:BXCO)}for(const s of[-1,1])for(const t of[-1,1])for(const[a,b]of[[17,8],[8,17]])p.box(s*a-1,1,t*b-1,s*a+1,12,t*b+1,BXCO+2);p.box(-6,1,-8,6,1,-8,BXCO+2);p.box(-6,1,-12,6,9,-12,BXCO+3);p.box(-5,2,-11,5,8,-11,GOLDL);
  // 電梯井：大廳、87 樓阻尼器、89 樓觀景台、91 樓戶外
  for(let y=1;y<=392;y++)for(let a=10;a<=12;a++)for(let b=10;b<=12;b++)p(a,y,b,a===11&&b===11?GLIFT:BXCO+2);const stop=y=>{p(11,y,11,GLIFT);p.box(10,y+1,11,10,y+3,11,AIR);p(10,y+4,11,SEALAN)};stop(0);
  const deck=(y,h)=>{cap(y,20,BXCO+2);cap(y+h,20,BXCO);for(let u=-18;u<=18;u+=4)for(let w=-18;w<=18;w+=4)if(Math.max(Math.abs(u),Math.abs(w))>8)p(u,y+h,w,GLOW);for(let a=-6;a<=6;a++)for(let b=-6;b<=6;b++){const e=Math.max(Math.abs(a),Math.abs(b));if(e<6)for(const Y of[y,y+h])p(a,Y,b,AIR);else p(a,y+1,b,BXPN)}for(let y1=y;y1<=y+h;y1++)for(let a=10;a<=12;a++)for(let b=10;b<=12;b++)p(a,y1,b,a===11&&b===11?GLIFT:BXCO+2);stop(y)};
  cap(371,20,BXCO+3);p(11,371,11,GLIFT);deck(376,5);deck(381,6);p.box(-9,382,14,9,382,14,BXCO+1);for(const u of[-14,0,14])for(const s of[-1,1])p(u,382,s*18,LANTERN);
  // 風阻尼器：直徑 5.5、660 公噸，用鋼索從 92 樓吊下來
  gtBall(p,0,379,0,2.75,(a,b,c)=>b===0?BXCO+5:GOLDL);for(const s of[-2,2])for(const t of[-2,2])p.box(s,381,t,s,389,t,CHAIN);for(const s of[-1,1]){p.box(s*4,375,0,s*4,377,0,BXCO+4);p.box(0,375,s*4,0,377,s*4,BXCO+4)}p.box(-5,374,-5,5,374,5,BXCO+2);p.chest(-13,382,-13,5,2);p.chest(13,377,-13,5,1);
  // 91 樓戶外平台
  for(let u=-25;u<=25;u++)for(let w=-25;w<=25;w++){const a=Math.abs(u),b=Math.abs(w);if(rtpIn(a,b,24.5)&&(!rtpIn(a+1,b,24.5)||!rtpIn(a,b+1,24.5))){p(u,391,w,BXCO+1);p(u,392,w,BXPN+1)}}p.box(10,391,10,12,394,12,BXCO+2);p.box(11,391,11,11,392,11,GLIFT);p(11,390,11,GLIFT);p.box(13,391,11,16,393,11,AIR);p.box(12,391,11,12,392,11,AIR);p(13,394,11,SEALAN);p.chest(20,391,0,3,2);
  // 購物中心：塔的西北邊，120×120、高 30，六層樓圍著中庭
  const mall=(u,w)=>u>=-94&&u<=26&&w>=-99&&w<=20&&!(u>-36&&w>-34);for(let u=-94;u<=26;u++)for(let w=-99;w<=20;w++){if(!mall(u,w))continue;const e=!mall(u-1,w)||!mall(u+1,w)||!mall(u,w-1)||!mall(u,w+1),c=!mall(u-1,w)||!mall(u+1,w)?w:u,at=Math.abs(u+50)<=11&&w>-80&&w<0;
   if(e){for(let y=1;y<=30;y++){const pil=rtpM(c,12)<2,r=y%5;p(u,y,w,y===30||y===29?BXCO+1:pil?BXCO+1:y<=5?(r===0?BXCO+2:TGLS):r===0?SANDSTONE:rtpM(c,12)===7?BXCO+1:(y>20?TGLS:rtpM(c,24)<12?SANDSTONE:TGLS))}p(u,31,w,BXCO+1);continue}
   p(u,0,w,(u+w)%4===0?BXCO+1:CALCITE);if(at){p(u,30,w,u%5===0||w%5===0?BXCO+1:GLASS);continue}for(let f=1;f<=4;f++)p(u,f*6-1,w,(u%8===0&&w%8===0)?GLOW:BXCO+1);p(u,30,w,(u%8===0&&w%8===0)?GLOW:BXCO+2);const rim=Math.abs(u+50)<=12&&w>=-80&&w<=0;if(rim)for(let f=1;f<=4;f++)p(u,f*6,w,BXPN)
   ;const sh=u===-70||u===-30&&w<-34;if(sh)for(let f=0;f<=4;f++){const y=f*6-(f?1:0),k=RTPC[(hash(w>>3,f,u)*7)|0];if(rtpM(w,8)===0)p.box(u,y+1,w,u,y+5,w,BXCO);else{p(u,y+4,w,k);p(u,y+5,w,BXCO);if(rtpM(w,8)===1||rtpM(w,8)===7)for(let q=1;q<4;q++)p(u,y+q,w,GLASS)}}}
  p.box(-52,1,-99,-46,5,-99,AIR);p.box(-94,1,-44,-94,5,-38,AIR);p.box(-52,1,20,-46,5,20,AIR);
  // 中庭的電扶梯
  for(let f=0;f<4;f++){const y=f?f*6-1:0,h=f?6:5,w0=f&1?-20:-62,d=f&1?-1:1;for(let i=0;i<h;i++)for(const u of[-51,-50])p(u,y+1+i,w0+d*i,BXST+10,d>0?2:3);for(let i=0;i<=h;i++){for(const u of[-52,-49])p.box(u,y+1+i,w0+d*i,u,y+1+i,w0+d*i,GLASS)}for(let i=0;i<9;i++)p.box(-61,y+h,w0+d*(h+i),-39,y+h,w0+d*(h+i),i<3?BXCO+1:AIR);if(f)p.box(-61,y,w0-d*3,-39,y,w0,BXCO+1);p.box(-52,y+h+1,w0+d*h,-49,y+h+3,w0+d*(h+1),AIR);for(const s of[-62,-38])p.box(s,y+h+1,w0+d*h,s,y+h+1,w0+d*(h+2),AIR);if(f)for(const s of[-62,-38])p.box(s,y+1,w0-d*2,s,y+1,w0-d,AIR)}
  p.box(-62,1,-88,-62,25,-88,GLIFT);p.chest(-65,24,-40,1,1);
  // 廣場的 LOVE 雕塑
  for(const[t,x,y]of[['L',0,3],['O',3,3],['V',0,0],['E',3,0]]){const g={L:['#.','#.','##'],O:['##','##','##'],V:['##','##','#.'],E:['##','#.','##']}[t];g.forEach((s,j)=>[...s].forEach((c,i)=>{if(c==='#')p(-66+x+i,y+3-j,34,BXCO+4)}))}},
 cks(p){const K=BXCO,B=BXCO+9;p=rtpR(p,3);/* 面朝西：x 是南北、z 向外 */
  // 三層台基，正面兩道共 89 階的白石階
  const T=[[60,56,-60,5],[48,42,-46,10],[34,28,-30,16]];let y0=1;for(const[a,z1,z0,h]of T){for(let x=-a;x<=a;x++)for(let z=z0;z<=z1;z++){const e=Math.abs(x)===a||z===z0||z===z1;for(let y=y0;y<=h;y++)if(e)p(x,y,z,y===h?BXCO+1:K);p(x,h,z,e?BXCO+1:(x+z)%4===0?BXCO+1:CALCITE);if(e){p(x,h+1,z,(x+z)%3===0?K:BXWA+3);if((x+z)%3===0)p(x,h+2,z,(x+z)%6===0?K:AIR)}}y0=h+1}
  const sh=t=>t<12?16-t/2:t<16?10:t<26?10-(t-15)/2:t<30?5:Math.max(0,5-(t-29)/2);for(let t=0;t<=40;t++){const z=28+t,h=sh(t),fl=Math.floor(h);for(let x=-19;x<=19;x++){const a=Math.abs(x);for(let y=Math.max(1,fl-9);y<=fl;y++)p(x,y,z,K);if(h>fl)p(x,fl+1,z,a<4||a===19?K:BXSL+9,a<4||a===19?null:0);for(let y=fl+(h>fl?2:1);y<=fl+7;y++)p(x,y,z,AIR);if(a<4){p(x,h>fl?fl+1:fl,z,((x+3)%6===0||t%8===0)?BXCO+1:(x*x+(t%8-4)**2<7?BXCO+8:CALCITE))}else if(a===4||a===19){const Y=(h>fl?fl+1:fl)+1;p(x,Y,z,t%4===0?K:BXWA+3)}}}
  // 堂體：白色大理石，正面 16 公尺高的大門
  const D=24;for(let y=17;y<=42;y++)for(let x=-D;x<=D;x++)for(let z=-D-1;z<=D-1;z++){const a=Math.abs(x),b=Math.abs(z+1),e=Math.max(a,b);if(e<D-2)continue;let k=y===17||y===18?BXCO+1:y===38?B:y===39?BXCO+1:y===40?B:y===42?BXCO+6:K;if(e===D&&y<38&&y>18&&(y%5===0))k=CALCITE;const c=z+1>=D-2?a:99;if(c<=6&&y<=34&&(y<=31||c<=6-(y-31)))k=AIR;p(x,y,z,k)}
  for(let y=17;y<=35;y++)for(const s of[-1,1]){p(s*7,y,D,BXCO+1);p(s*8,y,D,BXCO+1)}p.box(-8,35,D,8,36,D,BXCO+1);p.box(-7,17,D-3,-6,33,D-3,CU1);p.box(6,17,D-3,7,33,D-3,CU1);p.box(-4,36,D+1,4,37,D+1,B);
  // 側面的高窗
  for(const s of[-1,1])for(const z of[-14,-1,12]){for(let y=22;y<=33;y++)for(let q=-2;q<=2;q++){p(s*D,y,z+q,Math.abs(q)===2||y===22||y===33?BXCO+1:(q+y)&1?B:GLASS);if(Math.abs(q)<2&&y>22&&y<33)for(let i=1;i<3;i++)p(s*(D-i),y,z+q,AIR)}}
  // 八角雙簷藍色琉璃瓦：每個角往上翹，頂上是金色寶頂
  const oct=(a,b)=>Math.max(Math.abs(a),Math.abs(b),(Math.abs(a)+Math.abs(b))*.7071),vn=(a,b)=>(1-Math.cos(8*Math.atan2(a,b)))/2,rf=(Y,R0,H,Ri,pw)=>{const h=(x,z)=>{const d=oct(x,z);if(d>R0+.2||d<Ri-1.5)return null;return H*Math.pow(1-(d-Ri)/(R0-Ri),pw)+2.6*Math.pow(vn(x,z),2)*Math.pow(Math.min(1,d/R0),7)};rtpH(p,0,Y,-1,R0+1,R0+1,h,(x,z,y)=>oct(x,z)>R0-1?BXCO+6:vn(x,z)>.975?BXCO+8:B)};
  for(let x=-31;x<=31;x++)for(let z=-31;z<=31;z++)if(oct(x,z)<=31&&oct(x,z)>20)p(x,42,z-1,(x+z)&1?BXCO+8:K);
  rf(43,33,9,18,1.5);for(let y=48;y<=56;y++)for(let x=-18;x<=18;x++)for(let z=-18;z<=18;z++){const d=oct(x,z);if(d<=18&&d>16.9)p(x,y,z-1,y===55?BXCO+4:y===56||y===54?B:(x+z)%4===0?BXCO+1:K)}for(let x=-24;x<=24;x++)for(let z=-24;z<=24;z++)if(oct(x,z)<=24)p(x,56,z-1,(x+z)&1?BXCO+8:K);rf(57,25.5,11,.5,1.55);p.disc(0,67,-1,2,BXCO+6);gtBall(p,0,69,-1,1.6,GOLDL);p(0,70,-1,GOLDL);
  // 大廳：紅地毯、坐像、藻井上的國徽
  for(let x=-21;x<=21;x++)for(let z=-22;z<=20;z++){const a=Math.abs(x);p(x,16,z,a<3?BXCO+4:(x%6===0||z%6===0)?BXCO+2:BXCO+1);const d=Math.hypot(x,z+1);p(x,41,z,d<7.5?(d<2.6?K:d<3.4?B:((Math.atan2(x,z+1)*6/Math.PI+12.5)%1)<(7.4-d)/3.6?K:B):d<9?BXCO+4:(a%7===0||(z+1)%7===0)?BXCO+6:BXCO+12)}for(let z=16;z<=28;z++)p.box(-2,16,z,2,16,z,BXCO+4);
  p.box(-7,17,-19,7,19,-9,CALCITE);p.box(-5,18,-9,5,18,-8,BXCO+1);const Z=BXCO+12;p.box(-3,20,-17,3,21,-11,Z);p.box(-3,22,-17,3,26,-16,Z);p.box(-2,22,-15,2,25,-13,Z);p.box(-2,20,-10,-1,22,-10,Z);p.box(1,20,-10,2,22,-10,Z);p.box(-3,22,-14,-3,23,-11,Z);p.box(3,22,-14,3,23,-11,Z);p.box(-1,26,-15,1,28,-13,Z);p.box(-9,17,-21,9,36,-21,BXCO+1);p.box(-22,17,-22,22,17,-22,K);
  for(const s of[-1,1]){p.box(s*11,17,-18,s*11,28,-18,IRONBLK);p.box(s*11-(s>0?0:3),24,-18,s*11+(s>0?3:0),27,-18,BXCO+4);p(s*(s>0?11:14),27,-18,B);for(const z of[-16,-4,8]){p(s*17,40,z,GLOW);p(s*17,17,z,BXCO+2);p(s*17,18,z,FPOT)}}p(0,40,6,GLOW);p(0,40,-8,GLOW);for(const s of[-9,9])for(const z of[-14,0,12])p(s,41,z,GLOW);p.chest(12,17,-16,5,2);
  // 台基裡的展覽廳，兩側有門，光柱通到大廳
  for(let x=-30;x<=30;x++)for(let z=-26;z<=24;z++){const e=Math.abs(x)===30||z===-26||z===24;if(e)p.box(x,1,z,x,8,z,K);else{p(x,0,z,(x+z)&1?BXCO+1:CALCITE);p(x,9,z,x%6===0&&z%6===0?GLOW:K)}}for(const s of[-1,1]){for(let x=30;x<=60;x++){for(const z of[-3,3])p.box(s*x,1,z,s*x,4,z,K);p.box(s*x,5,-3,s*x,5,3,x%6===0?GLOW:K);p.box(s*x,1,-2,s*x,4,2,AIR);p.box(s*x,0,-2,s*x,0,2,BXCO+1)}p.box(s*61,5,-4,s*61,6,4,B)}
  for(const s of[-1,1])for(const z of[-18,-9,9,18]){p.box(s*22,1,z-2,s*22,3,z+2,BXCO+2);p(s*22,2,z,AMCLUSTER);p(s*22,2,z,GLASS)}p.box(-1,1,-12,1,2,-6,BXCO+3);p.box(-1,3,-10,1,3,-8,GLASS);p.box(18,1,-20,18,17,-20,GLIFT);p(18,16,-20,GLIFT);p.box(17,10,-21,19,15,-19,K);p.box(18,9,-20,18,17,-20,GLIFT);p.chest(-26,1,20,1,1)},
 gate(p){p=rtpR(p,3);const K=BXCO,B=BXCO+9;/* 自由廣場牌樓：五間六柱十一樓 */
  p.box(-38,0,-8,38,0,8,BXCO+1);const px=[8,21,34];for(const s of[-1,1])px.forEach((x,i)=>{const h=[25,20,15][i];p.box(s*x-2,1,-3,s*x+2,3,3,BXCO+1);p.box(s*x-1,4,-2,s*x+1,h,2,K);p.box(s*x-1,4,0,s*x+1,h,0,K);for(const y of[6,h-3])p.box(s*x-1,y,3,s*x+1,y,3,CALCITE)});
  const beam=(x0,x1,h)=>{p.box(x0,h,-1,x1,h+1,1,K);p.box(x0,h+2,-1,x1,h+2,1,B);p.box(x0,h+3,-2,x1,h+4,2,K);for(let x=x0;x<=x1;x+=2)for(const s of[-2,2]){p(x,h+3,s,B);p(x,h+4,s,BXCO+8)}};
  beam(-7,7,18);for(const s of[-1,1]){beam(s>0?10:-20,s>0?20:-10,14);beam(s>0?23:-33,s>0?33:-23,10)}
  p.box(-6,19,2,6,22,2,K);p.box(-6,19,-2,6,22,-2,K);
  const rf=(x,y,a,b,h)=>rtpRf(p,x,y,0,a,b,h,{k:[B,BXCO+9],r:BXCO+9,g:.6,l:1.4,t:.7,gb:K});rf(0,24,8,5,3);for(const s of[-1,1]){rf(s*15,20,7,5,3);rf(s*28,16,7,5,3);rf(s*8,27,4,4,2);rf(s*21,22,4,4,2);rf(s*34,17,4,4,2)}p.chest(36,1,6,5,0)},
 opera(p,m){/* 國家戲劇院（廡殿頂，朝北）、國家音樂廳（歇山頂，朝南） */
  const th=m.k==='theatre';p=rtpR(p,th?2:0);const R=BXCO+4,K=BXCO,O=[BXCO+5,TERRA];for(let x=-51;x<=51;x++)for(let z=-52;z<=52;z++){const e=Math.abs(x)===51||Math.abs(z)===52;p(x,1,z,K);p(x,2,z,K);p(x,3,z,e?BXCO+1:(x%6===0||z%6===0)?BXCO+1:CALCITE);if(e&&Math.abs(x)>14)p(x,4,z,x%4===0||z%4===0?K:BXWA+3)}
  for(let i=0;i<6;i++){const h=3-i/2,f=Math.floor(h);p.box(-14,1,53+i,14,Math.max(1,f),53+i,K);p.box(-14,1,53+i,14,3,53+i,AIR);if(f)p.box(-14,1,53+i,14,f,53+i,K);if(h>f)for(let x=-14;x<=14;x++)p(x,f+1,53+i,BXSL+9,0)}p.box(-14,4,52,14,4,52,AIR);
  // 外圈紅柱廊，裡面是白牆紅窗
  const X=44,Z=37;for(let y=4;y<=20;y++)for(let x=-X;x<=X;x++)for(const z of[-Z,Z])if((x+X)%8<2)p.box(x,y,z,x,y,z,y<5?K:R);for(let y=4;y<=20;y++)for(let z=-Z;z<=Z;z++)for(const x of[-X,X])if((z+Z)%8<2)p(x,y,z,y<5?K:R);
  const X2=38,Z2=31;for(let y=4;y<=27;y++)for(let x=-X2;x<=X2;x++)for(let z=-Z2;z<=Z2;z++){const a=Math.abs(x),b=Math.abs(z);if(a<X2&&b<Z2)continue;const c=b===Z2?a:b,r=c%8;let k=r<2?R:y<6?K:y>19?(y%2?B0(c):BXCO+7):y===12||y===13?K:r===4||y%4===0?R:GLASS;p(x,y,z,k)}function B0(c){return c&1?BXCO+9:BXCO+6}
  p.box(-X,20,-Z,X,20,Z,BXCO+7);p.box(-X,21,-Z,X,21,Z,BXCO+9);p.box(-X2+1,20,-Z2+1,X2-1,21,Z2-1,AIR);
  // 下簷（一圈）和上簷
  {const a0=48,b0=41,h=(x,z)=>{const e=Math.min(a0-Math.abs(x),b0-Math.abs(z));if(e<0||e>11)return null;const c=Math.max(0,Math.abs(x)/a0-.8)/.2,d=Math.max(0,Math.abs(z)/b0-.76)/.24;return 6*Math.pow(e/11,1.25)+2.4*c*c*d*d};rtpH(p,0,21,0,a0,b0,h,(x,z)=>{const ex=a0-Math.abs(x),ez=b0-Math.abs(z);return Math.abs(ex-ez)<1?R:(ex<ez?z:x)&1?O[1]:O[0]})}
  p.box(-X2-2,27,-Z2-2,X2+2,27,Z2+2,BXCO+9);p.box(-X2+1,27,-Z2+1,X2-1,27,Z2-1,BXCO+12);const n=rtpRf(p,0,28,0,43,36,9,{k:O,r:BXCO+5,g:th?1:.45,l:2.4,t:0,p:1.25});for(const s of[-1,1]){p.box(s*(n||7)-1,38,-1,s*(n||7)+1,40,1,BXCO+6)}
  // 門廳和廳堂
  for(const s of[-1,0,1]){p.box(s*16-3,4,Z2,s*16+3,10,Z2,AIR)}p.box(-X2+1,3,-Z2+1,X2-1,3,Z2-1,BXCO+2);for(let x=-X2+1;x<X2;x++)for(let z=16;z<Z2;z++)p(x,3,z,Math.abs(x)<4?BXCO+4:(x+z)&1?CALCITE:BXCO+1);p.box(-X2+1,4,15,X2-1,26,15,BXCO+1);for(const s of[-20,0,20]){p.box(s-2,4,15,s+2,8,15,AIR);gtBall(p,s,22,23,1.6,GLOW);p.box(s,24,23,s,26,23,CHAIN)}for(const x of[-30,30])p.box(x,4,18,x,8,18,VASE);
  // 觀眾席一排排往下，前面是舞台
  for(let z=14;z>=-8;z--){const h=3-Math.floor((14-z)/8);for(let x=-26;x<=26;x++){p.box(x,1,z,x,Math.max(1,h),z,BXCO+12);for(let y=Math.max(1,h)+1;y<=3;y++)p(x,y,z,AIR);const ai=Math.abs(x)<2||Math.abs(Math.abs(x)-14)<2;if(z%2===0&&!ai&&z<13)p.st(x,Math.max(1,h)+1,z,BXWD+18,2)}}
  for(const s of[-1,1])for(const y of[10,16])for(let z=-6;z<=12;z++){p.box(s>0?22:-26,y,z,s>0?26:-22,y,z,BXCO+6);p(s*22,y+1,z,R)}p.box(-20,1,-26,20,4,-10,BXWD+1);p.box(-27,1,-30,27,3,-27,BXCO+3);for(const s of[-1,1]){p.box(s>0?21:-26,4,-10,s>0?26:-21,20,-9,th?R:BXWD+9);}p.box(-20,18,-10,20,20,-9,th?R:BXWD+9);
  if(th){p.box(-26,5,-27,26,20,-27,BXCO+9);for(let x=-20;x<=20;x++)p(x,17,-11,x&1?BXCO+6:R)}else for(let x=-16;x<=16;x++)p.box(x,6,-27,x,8+Math.round(8*Math.cos(x/8)**2+3),-27,x&1?IRONBLK:BXCO+1);
  for(const x of[-22,-8,8,22])for(const z of[8,-4])p(x,26,z,GLOW);for(const x of[-14,0,14])p(x,21,-16,GLOW);p.box(15,2,-8,18,2,-8,BXWD+1);p.chest(0,5,-22,5,1)},
 palace(p){p=rtpR(p,1);const N=BRICK,W=BXCO,S=BXCO+1,X=70,Z=42;/* 面朝東：x 是正面寬 140、z 是進深 85，「日」字形，兩個中庭 */
  const solid=(x,z)=>{const a=Math.abs(x);return a<=X&&Math.abs(z)<=Z&&!(a>9&&a<X-15&&Math.abs(z)<Z-15)};
  // 每一面：花崗石底層、紅磚白飾帶、連續的拱廊
  const face=(c,y)=>{const r=rtpM(c,6);if(y<=1)return S;if(y===7||y===13||y===19)return W;if(y>=20)return y===20?W:y===21?S:(c&1?W:BXWA+3);const f=(y-2)%6;if(y<7)return r<2?S:f>=4?S:r===3||r===4||r===2||r===5?(f===3&&(r===2||r===5)?S:GLASS):S;if(r<2)return f===0||f===3?W:N;if(f===5)return N;if(f===4)return r===2||r===5?N:W;if(f===3&&(r===2||r===5))return W;return f===0?N:GLASS};
  for(let x=-X;x<=X;x++)for(let z=-Z;z<=Z;z++){if(!solid(x,z))continue;const ex=!solid(x-1,z)||!solid(x+1,z),ez=!solid(x,z-1)||!solid(x,z+1);if(ex||ez){const c=ez?x+3:z;for(let y=1;y<=22;y++)p(x,y,z,face(c,y));continue}p(x,0,z,(x+z)&1?BXCO+1:CALCITE);for(const y of[7,13,19])p(x,y,z,x%9===0&&z%7===0?GLOW:W);p(x,20,z,BXCO+2)}
  // 屋頂的銅綠斜頂
  for(const s of[-1,1])for(let x=-X+2;x<=X-2;x++)for(let i=0;i<5;i++){if(!(Math.abs(x)<=X-2-i))continue;p(x,20+i,s*(Z-2)-s*i,COPG);p(x,20+i,s*(Z-13)+s*i,COPG)}for(const s of[-1,1])for(let z=-Z+7;z<=Z-7;z++)for(let i=0;i<5;i++){p(s*(X-2-i),20+i,z,COPG);if(Math.abs(z)<Z-11)p(s*(X-13+i),20+i,z,COPG)}
  // 四角的塔樓和正面兩座衛塔
  const tw=(cx,cz,r,h,dm)=>{for(let y=1;y<=h;y++)for(let x=-r;x<=r;x++)for(let z=-r;z<=r;z++){const a=Math.abs(x),b=Math.abs(z);if(Math.max(a,b)<r)continue;const c=a===r?z:x,cor=Math.min(a,b)>=r-1;let k=y<7?S:y%6===1?W:cor?(y%2?N:W):y===h?W:(Math.abs(c)%3===1||r<4&&c===0)&&y%6>2&&y%6<6?GLASS:y%6===2?W:N;p(cx+x,y,cz+z,k)}p.box(cx-r-1,h,cz-r-1,cx+r+1,h,cz+r+1,W);for(let i=0;i<=dm;i++){const q=r*Math.sqrt(Math.max(0,1-(i/dm)**2));for(let x=-r;x<=r;x++)for(let z=-r;z<=r;z++)if(Math.max(Math.abs(x),Math.abs(z),(Math.abs(x)+Math.abs(z))*.72)<=q)p(cx+x,h+1+i,cz+z,COPG)}p.box(cx,h+dm+1,cz,cx,h+dm+4,cz,BXPN+1)};
  for(const s of[-1,1]){for(const t of[-1,1])tw(s*(X-5),t*(Z-5),6,26,5);tw(s*21,Z-2,4,33,5)}
  // 正面中央：山牆、門廊
  p.box(-15,1,Z-1,15,24,Z+2,N);for(let x=-15;x<=15;x++)for(let y=1;y<=24;y++){const a=Math.abs(x);let k=y<7?S:y===7||y===13||y===19||y===24?W:a%5===0?(y%3===0?W:N):a%5<4&&a%5>1&&(y%6>2&&y%6<6)?GLASS:y%6===2?W:N;p(x,y,Z+2,k)}for(let i=0;i<=8;i++){p.box(-13+i*1.6|0,25+i,Z,13-i*1.6|0,25+i,Z+2,i%3===2?W:N);p(-14+(i*1.6|0),25+i,Z+2,W);p(14-(i*1.6|0),25+i,Z+2,W)}for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){const d=Math.hypot(a,b);if(d<3.4)p(a,28+b,Z+2,d>2.4?W:BXCO+9)}
  p.box(-10,8,Z+3,10,8,Z+12,W);p.box(-10,9,Z+12,10,9,Z+12,BXWA+3);for(const s of[-10,10])p.box(s,9,Z+3,s,9,Z+12,BXWA+3);for(const x of[-10,-5,5,10])for(const z of[Z+4,Z+12]){p.box(x,1,z,x,7,z,W);p.box(x-(x<0?0:1)*0,1,z,x,2,z,S)}p.box(-10,0,Z+3,10,0,Z+12,S);p(0,7,Z+7,LANTERN);p.box(-10,7,Z+3,10,7,Z+3,W);
  p.box(-2,1,Z-3,2,5,Z+2,AIR);p.box(-2,6,Z+1,2,6,Z+2,AIR);
  // 門廳：兩層挑高、大階梯、柱列
  p.box(-9,1,-20,9,18,Z-3,AIR);for(let x=-10;x<=10;x++)for(let z=-21;z<=Z-2;z++)if(Math.abs(x)===10||z===-21)p.box(x,1,z,x,18,z,(x+z)%5===0?W:TERRA+1);for(const s of[-7,7])for(let z=-16;z<=34;z+=6){p.box(s,1,z,s,17,z,W);p(s,12,z+3,s?W:0);p.box(s,18,z,s,18,z,W)}p.box(-10,13,-21,-7,13,Z-3,W);p.box(7,13,-21,10,13,Z-3,W);p.box(-9,7,-21,-7,7,Z-3,W);p.box(7,7,-21,9,7,Z-3,W);for(let z=-18;z<=Z-4;z++)for(const s of[-7,7])if(p.f!=null&&z%6!==2)p(s,8,z,BXWA+3);
  for(let i=0;i<6;i++){p.box(-4,1,4-i,4,1+i,4-i,CALCITE);for(let x=-4;x<=4;x++)p.st(x,1+i,4-i,BXST+10,2);for(let x=-1;x<=1;x++)p(x,1+i,4-i,BXCO+4)}p.box(-9,1,-20,9,7,-2,W);p.box(-9,7,-20,9,7,-2,CALCITE);for(const x of[-8,-7,7,8])p.box(x,8,-20,x,10,-2,AIR);for(let z=-1;z<=4;z++)for(const s of[-5,5])p(s,Math.max(1,6-Math.max(0,z+1))+1,z,BXWA+3);for(let z=6;z<=40;z++)p.box(-1,0,z,1,0,z,BXCO+4);for(const z of[-12,6,22])p(0,18,z,GLOW);p.chest(6,8,-18,5,1);
  // 中央塔：高 60 公尺，光柱從門廳二樓通到塔頂
  for(let y=20;y<=52;y++){const r=y<44?7:6;for(let x=-r;x<=r;x++)for(let z=-r;z<=r;z++){const a=Math.abs(x),b=Math.abs(z);if(Math.max(a,b)!==r)continue;const c=a===r?b:a,cor=c>=r-1;let k=y%6===1||y===43||y===44||y===52?W:cor?(y%2?N:W):c<=1&&y%6>1&&y<43?GLASS:c===3?W:y%3===0?W:N;if(y>=45&&y<=50&&c<=4)k=c===2?W:AIR;if(y===45&&c<=4)k=BXWA+3;p(x,y,z+Z-16,k)}}
  const tz=Z-16;p.box(-8,43,tz-8,8,43,tz+8,W);p.box(-5,43,tz-5,5,43,tz+5,W);p.box(-5,44,tz-5,5,44,tz+5,CALCITE);p.box(-7,52,tz-7,7,52,tz+7,W);for(let i=0;i<=6;i++)p.box(-6+i,53+i,tz-6+i,6-i,53+i,tz+6-i,i===6?W:COPG);p(0,60,tz,W);p.box(0,61,tz,0,67,tz,BXPN+1);for(let x=1;x<=6;x++)for(let y=64;y<=67;y++)p(x,y,tz,x<4&&y>65?(x===2&&y===66?W:BXCO+9):BXCO+4);for(const[x,z]of[[-4,0],[4,0]])p(x,51,tz+z,GLOW);
  p.box(5,8,tz+0,5,45,tz,GLIFT);p(5,7,tz,GLIFT);for(let y=8;y<=18;y++)p.box(4,y,tz-1,6,y,tz-1,W);p.box(4,7,tz-3,9,7,tz+3,W);p(5,7,tz,GLIFT);p.box(5,1,tz,5,7,tz,GLIFT);p.box(4,1,tz-1,6,6,tz-1,AIR);p(5,13,tz,GLIFT);p(5,18,tz,GLIFT);p(5,19,tz,GLIFT);p(5,20,tz,GLIFT);p(5,43,tz,GLIFT);p(5,44,tz,GLIFT);p.box(5,45,tz,5,46,tz,GLIFT);p.chest(-4,45,tz-4,5,2)},
 east(p){p=rtpR(p,1);const S=SBRICK,R=BXCO+4;/* 景福門（東門）：石砌城座 18×13，上面是北方宮殿式城樓 */
  for(let y=1;y<=6;y++)for(let x=-9;x<=9;x++)for(let z=-6;z<=6;z++){const a=Math.abs(x);if(a<=2&&(y<=3||a*a+(y-3)**2<=6)){p(x,y,z,AIR);continue}p(x,y,z,(a===9||Math.abs(z)===6||a===3||y===6)?S:STONE)}for(let x=-9;x<=9;x++)for(let z=-6;z<=6;z++)if(Math.abs(x)===9||Math.abs(z)===6)p(x,7,z,(x+z)&1?S:BXWA+1);
  for(let x=-7;x<=7;x++)for(let z=-4;z<=4;z++){const a=Math.abs(x),b=Math.abs(z);if(a===7&&b%4===0||b===4&&a%3===1)p.box(x,7,z,x,10,z,R);if(a===5&&b<3||b===2&&a<=5)p.box(x,7,z,x,10,z,x===0?AIR:(x+z)&1?R:BXCO+7);p(x,11,z,BXCO+9)}rtpRf(p,0,12,0,9,6,3,{g:1,k:[BXCO+5,TERRA],r:BXCO+7,l:1.3,t:0});p.box(-4,14,-2,4,15,2,R);rtpRf(p,0,16,0,7,4,3,{g:.5,k:[BXCO+5,TERRA],r:BXCO+7,l:1.3,t:.6});p.box(7,1,0,7,7,0,GLIFT);p.box(8,1,0,9,2,0,AIR);p(6,7,0,AIR);p(6,8,0,AIR);p(7,8,0,AIR);p.chest(-3,7,0,1,1)},
 lungshan(p){const R=BXCO+4,O=[BXCO+5,TERRA],G=BXCO+1,dec={k:O,r:BXCO+7,dec:1,rh:3,l:2,t:1.3};
  /* 龍的樣子：屋脊上的剪黏 */
  const drg=(x,y,z,s)=>{const c=[BXCO+7,BXCO+6,BXCO+4,BXCO+8];for(let i=0;i<7;i++)p(x+s*i,y+Math.round(Math.sin(i*1.1)*1+1),z,c[i%3]);p(x+s*7,y+2,z,BXCO+6);p(x+s*7,y+3,z,BXCO+4);p(x+s*8,y+2,z,BXCO+7)};
  p.box(-20,0,-30,20,0,26,G);for(let x=-20;x<=20;x++)for(let z=-30;z<=26;z++)p(x,0,z,(x%5===0||z%4===0)?BXCO+2:G);
  // 前殿（三川殿）：十一開間，中央三間抬高
  for(let x=-20;x<=20;x++)for(let z=16;z<=25;z++){const a=Math.abs(x);p(x,1,z,G);if(z===20){const col=a%4===2;if(!(a<2||a>=7&&a<=9||a>=14&&a<=16))p.box(x,2,z,x,6,z,col?R:x&1?BXCO+4:STONE);else p.box(x,6,z,x,6,z,BXCO+6)}else if((z===16||z===25)&&a%4===2){p.box(x,2,z,x,6,z,z===25&&a===2?CU1:STONE);if(z===25&&a===2)for(let y=2;y<7;y++){p(x+(y&1?1:-1),y,z,CU0);p(x,y,z+(y%4<2?1:0),CU0)}}p(x,7,z,(x+z)%3?BXCO+9:BXCO+6);if(a===20&&z!==25&&z!==16)p.box(x,2,z,x,6,z,BRICK)}
  for(let x=-20;x<=20;x+=2)for(const z of[16,25])p(x,7,z,BXCO+7);for(const s of[-1,1])rtpRf(p,s*14,8,20,8,7,4,{...dec,g:0,gb:BRICK});p.box(-7,8,17,7,10,24,R);for(let x=-7;x<=7;x++)for(const z of[17,24])p(x,9,z,x&1?BXCO+6:BXCO+9);rtpRf(p,0,11,20,9,7,4,{...dec,g:.35});drg(-1,17,20,-1);drg(1,17,20,1);p(0,18,20,GOLDL);p(0,17,20,BXCO+4);for(const s of[-14,14])for(const t of[-1,1])drg(s+t,14,20,t);
  for(let x=-18;x<=18;x+=4)for(const z of[23,18])p(x,6,z,TWLAN);for(let i=0;i<1;i++)p.box(-20,1,26,20,1,26,BXSL);
  // 正殿 21×18：四面走廊的龍柱、歇山重簷，高約 17
  const Z=-3;p.box(-10,1,Z-9,10,1,Z+9,G);p.box(-11,1,Z+10,11,1,Z+10,BXSL);for(const s of[-11,11])p.box(s,1,Z-9,s,1,Z+9,BXSL);for(let x=-10;x<=10;x++)for(let z=-9;z<=9;z++){const a=Math.abs(x),b=Math.abs(z);if((a===10||b===9)&&(a===10?b%4===1:a%4===2)){p.box(x,2,Z+z,x,7,Z+z,STONE);if(b===9&&a===2){p(x+1,3,Z+z,CU0);p(x-1,5,Z+z,CU0)}}
    if(a===7&&b<=6||b===6&&a<=7){for(let y=2;y<=8;y++)p(x,y,Z+z,z===6&&(a<=1||a===4||a===5)&&y<6?AIR:y===2?STONE:z===6?(y===7?BXCO+6:R):(a%3===1&&y>3&&y<6)?BXCO+7:BRICK)}p(x,8,Z+z,(a===10||b===9)?(a+b&1?BXCO+7:BXCO+9):a===7||b===6?BXCO+6:a%4===0&&b%4===0?GLOW:BXCO+12)}
  {const a0=13,b0=12,h=(x,z)=>{const e=Math.min(a0-Math.abs(x),b0-Math.abs(z));if(e<0||e>5)return null;const c=Math.max(0,Math.abs(x)/a0-.7)/.3,d=Math.max(0,Math.abs(z)/b0-.7)/.3;return 2.6*Math.pow(e/5,1.2)+2*c*c*d*d};rtpH(p,0,8,Z,a0,b0,h,(x,z)=>{const ex=a0-Math.abs(x),ez=b0-Math.abs(z);return Math.abs(ex-ez)<1?BXCO+7:(ex<ez?z:x)&1?O[1]:O[0]})}
  for(let x=-8;x<=8;x++)for(let z=-7;z<=7;z++)if(Math.abs(x)===8||Math.abs(z)===7){p(x,10,Z+z,R);p(x,11,Z+z,(x+z)&1?BXCO+6:BXCO+9);p(x,12,Z+z,BXCO+7)}rtpRf(p,0,12,Z,11,10,5,{...dec,g:.42});drg(-2,20,Z,-1);drg(2,20,Z,1);p.box(0,19,Z,0,22,Z,GOLDL);p(0,21,Z,R);
  // 神龕和供桌
  p.box(-5,2,Z-5,5,2,Z-3,BXWD+9);p.box(-5,3,Z-5,5,7,Z-5,GOLDL);for(const x of[-4,0,4]){p.box(x,3,Z-4,x,4,Z-4,GOLDL);p(x,5,Z-4,BXCO+12)}p.box(-4,2,Z,4,2,Z,BXCO+4);for(let x=-4;x<=4;x++)p(x,3,Z,x%4===0?CANDLE+3:x&1?FPOT:AIR);for(const x of[-5,5])p(x,7,Z+2,TWLAN);p.chest(6,2,Z-4,3,1);
  // 香爐、天公爐
  for(const[x,z]of[[0,11],[0,31]]){p.box(x-1,1,z-1,x+1,1,z+1,STONE);for(const s of[-1,1])for(const t of[-1,1])p(x+s,2,z+t,CU0);p.box(x-1,3,z-1,x+1,3,z+1,CU0);p(x,4,z,CAMPFIRE);for(const s of[-1,1]){p.box(x+s,4,z,x+s,5,z,CU0)}p.box(x-1,6,z-1,x+1,6,z+1,CU1);p(x,7,z,GOLDL)}
  // 後殿和兩側護龍、鐘鼓樓
  for(let x=-20;x<=20;x++)for(let z=-30;z<=-22;z++){const a=Math.abs(x);p(x,1,z,G);if(z===-24&&a%3!==0||z===-30||a===20)p.box(x,2,z,x,6,z,z===-24?(a%3===1&&a<18?AIR:R):BRICK);else if(z===-22&&a%4===2)p.box(x,2,z,x,6,z,STONE);if(z===-24&&a%3===0)p.box(x,2,z,x,6,z,a%6===0?R:BXCO+7);p(x,7,z,x%5===0&&z===-27?GLOW:BXCO+12)}for(const s of[-14,14])rtpRf(p,s,8,-26,7,6,3,{...dec,g:0,gb:BRICK});rtpRf(p,0,9,-26,9,6,4,{...dec,g:.35});p.box(-7,8,-29,7,9,-23,R);for(const x of[-15,-9,-3,3,9,15]){p.box(x-1,2,-29,x+1,2,-29,BXWD+9);p.box(x-1,3,-29,x+1,5,-29,GOLDL);p(x,6,-23,TWLAN)}p.box(-20,1,-21,20,1,-21,BXSL);
  for(const s of[-1,1]){for(let z=-21;z<=15;z++){p.box(s*20,1,z,s*20,5,z,z%6===0?BXCO:BRICK);p.box(Math.min(s*16,s*19),0,z,Math.max(s*16,s*19),0,z,BXCO+2);if(z%5===0)p.box(s*16,1,z,s*16,5,z,STONE);p.box(Math.min(s*16,s*20),6,z,Math.max(s*16,s*20),6,z,BXCO+12)}for(let z=-21;z<=15;z++)for(let i=0;i<=3;i++){p(s*(15+i),6+(i>>1)+(i?1:0),z,z&1?O[0]:O[1]);p(s*(21-i),6+(i>>1)+(i?1:0),z,z&1?O[0]:O[1])}
   // 六角轎頂的鐘樓、鼓樓
   const cx=s*18,cz=-2,hx=(a,c)=>Math.max(Math.abs(a),Math.abs(a)*.5+Math.abs(c)*.87);for(let y=9;y<=12;y++)for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++){const d=hx(a,c);if(d<=3&&d>2)p(cx+a,y,cz+c,y===9||y===12?BXCO+6:(a+c)&1?R:AIR)}const cap=(Y,r,h)=>rtpH(p,cx,Y,cz,r+1,r+1,(a,c)=>{const d=hx(a,c);return d>r+.3?null:h*Math.pow(1-d/r,.8)+(d>r-1?1:0)},(a,c)=>hx(a,c)>r-.7?BXCO+7:(a+c)&1?O[0]:O[1]);cap(13,5,3);cap(16,3,3);p.box(cx,19,cz,cx,21,cz,GOLDL);p(cx,10,cz,s<0?BELL:JUKEBOX)}
  // 山門（牌樓）和外牆、左邊的瀑布
  for(let x=-31;x<=31;x++){const a=Math.abs(x);if(a>10)p.box(x,1,46,x,3,46,x%4===0?STONE:x&1?BXWA+1:SBRICK)}for(const[x,h]of[[2,9],[-3,9],[-9,7],[9,7]])p.box(x,1,46,x+1,h,46,STONE);for(const[a,b,y]of[[-9,-2,6],[2,10,6],[-3,3,8]]){p.box(a,y,46,b,y+1,46,y>7?BXCO+9:R)}rtpRf(p,0,10,46,5,3,2,{...dec,rh:2,g:.4,l:1,t:.6});for(const s of[-6,7])rtpRf(p,s,8,46,4,3,2,{...dec,rh:1,g:.4,l:1,t:.6});
  for(let x=22;x<=31;x++)for(let z=34;z<=43;z++){const d=Math.hypot(x-31,z-38);if(d<10){const h=Math.round(6-d*.9+hash(x,2,z)*2);if(h>1)p.box(x,1,z,x,h,z,hash(x,h,z)<.4?MOSSY:STONE);else p(x,0,z,WATER)}}p.box(27,1,37,27,5,39,WATER);p.box(26,0,36,26,0,40,WATER);for(const x of[-16,16])for(const z of[32,40]){p.box(x,1,z,x,2,z,STONE);p(x,3,z,CHOJI);p(x,4,z,STONE)}},
 dihua(p){/* 迪化街：街寬 7.8，兩側是巴洛克式紅磚街屋，亭仔腳連成一條 */
  let z=-76,i=0;for(let x=-4;x<=4;x++)for(let w=-77;w<=77;w++)p(x,0,w,Math.abs(x)===4?BXCO+2:(w%4===0||x%2===0&&w%2===0)?BXCO+1:BXCO+2);
  while(z<72){const n=[6,5,7,6,5][i%5];for(const s of[-1,1]){const q=hash(i,s+2,7),v=(i+(s>0?2:0))%5,F=[BRICK,TERRA+1,BRICK,BXCO+1,SANDSTONE][v],T=v===0||v===2?BXCO:v===3?BXCO:CALCITE,fl=q<.35?3:2,H=5+fl*5-5+4,sh=(i*2+(s>0))%9,row=[BXCO+6,BXCO+4,BXCO+12,MCAP_R,HAYR,TERRA+3,BXCO+5,BXCO+7,BXCO+0][sh];const P=(d,y,o,k)=>p(s*(4+d),y,z+o,k);
     for(let o=0;o<n;o++){const e=o===0||o===n-1,c=Math.abs(o-(n-1)/2);for(let d=1;d<=26;d++){P(d,0,o,d<5?(d+o&1?TTIL:BXCO+1):BXCO+(q<.5?12:1));const fr=d===1,bk=d===26;
        // 一樓：亭仔腳的拱、店門
        if(fr){for(let y=1;y<=5;y++)P(d,y,o,o===0?F:y===5?T:y===4&&(o===1||o===n-1)?F:AIR)}else if(d<5)P(d,5,o,d===3&&o===(n>>1)?LANTERN:BXWD+9);else if(d===5){for(let y=1;y<=5;y++)P(d,y,o,o===0?F:y===4?BXWD+9:y===5?F:y===1&&o!==(n>>1)&&o!==(n>>1)+1?BXWD+9:AIR)}
        else{for(let y=1;y<=4;y++)P(d,y,o,o===0||bk?F:AIR);P(d,5,o,d%7===1&&o===(n>>1)?GLOW:BXWD+9)}
        // 店裡：一桶一桶的南北貨
        if(d===6&&o>0&&o!==(n>>1)&&o!==(n>>1)+1){P(d,1,o,BARREL);P(d,2,o,o&1?row:HAYR)}if(d>7&&d<22&&o===1&&d%5!==0){P(d,1,o,d&1?BOOKSH:BXWD+9);P(d,2,o,d%3?BOOKSH:VASE);P(d,3,o,d%4===0?FPOT:AIR)}if(d===10&&o===n-1)P(d,1,o,DTAB);
        // 二、三樓
        for(let y=6;y<=H;y++){const f=(y-6)%5;let k=AIR;if(fr){const win=!e&&(n>6?c%2<1:true)&&f>=1&&f<=3;k=f===4||y===H?T:o===0?F:win?(f===3&&(o===1||o===n-1)?F:f===1&&v===1?BXWA+3:GLASS):F;if(e&&f<4&&v!==3)k=(y&1)?F:T}else if(bk||o===0)k=F;else if(f===4&&y<H)k=BXWD+9;P(d,y,o,k)}if(!fr)P(d,H,o,bk?F:TERRA+2);
        // 山牆：每一間都不一樣
        if(fr){const g=v===0?3-Math.abs(c-0)*1.1:v===1?(c<1.2?4:c<2.2?2:1):v===2?Math.sqrt(Math.max(0,9-c*c)):v===3?(c<.8?3:1):2.4-c*.6;const m=Math.max(1,Math.round(g));for(let y=1;y<=m;y++)P(d,H+y,o,y===m?T:F);if(c<1&&v!==3)P(d,H+Math.max(1,m-1),o,v===2?BXCO+7:BXCO+6)}}}
     // 直立招牌和布簾
     for(let y=6;y<10;y++)p(s*4,y,z,[BXCO+4,BXCO,BXCO+9,BXCO+6][i%4]);if(i%3===0)for(const d of[2,4])P(d,4,(n>>1),TWLAN);rtpTx('taipei1',['百年蔘行','南北雜貨','金泰茶莊','永樂布行','順發中藥','香菇烏魚子','乾元藥行','福記米店','竹木器行'][sh],s<0?-3.97:4.97,5.5,z+n/2,s<0?1:3,Math.min(4.4,n-1),1,{m:'dihua',bg:'#5a2f1c',fg:'#ffe08a'});rtpTx('taipei1',['蔘茸','乾貨','茶葉','布莊','中藥','魷魚','藥材','白米','竹器'][sh],s*4+.5,8,z-.03,2,1,4,{m:'dihua',v:1,bg:['#b82c2a','#ecece8','#304ea6','#f0c034'][i%4],fg:['#fff','#b82c2a','#fff','#7a1c10'][i%4],two:1.06})}
    z+=n;i++}
  // 其中一間整理成可以上樓的老茶行：光柱到二樓，陽台看街
  p.box(6,1,-72,6,1,-72,AIR);p.box(20,1,-73,20,8,-73,GLIFT);p(20,5,-73,GLIFT);p.chest(12,6,-73,1,1);p.box(8,6,-73,11,6,-73,TATAM);for(const w of[-60,-40,-20,0,20,40,60])for(let x=-3;x<=3;x+=3){p(x,9,w,CHOJI);for(let u=-4;u<=4;u++)p(u,10,w,CHAIN)}},
 xinyi(p){/* 信義商圈：香堤大道兩側的百貨、空橋、電視牆 */
  const bd=(x0,z0,x1,z1,h,t,n)=>{const cx=(x0+x1)/2,cz=(z0+z1)/2;for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const cr=(x===x0||x===x1)&&(z===z0||z===z1),e=x===x0||x===x1||z===z0||z===z1;if(cr)continue;if(!e){p(x,0,z,(x+z)&1?CALCITE:BXCO+1);p(x,6,z,x%6===0&&z%6===0?GLOW:BXCO);p(x,h,z,BXCO+2);continue}const c=x===x0||x===x1?z:x;for(let y=1;y<=h+1;y++){let k;const f=(y-7)%5;if(y<=5)k=c%7===0?BXCO+1:TGLS;else if(y===6)k=BXCO+3;else if(y>=h)k=BXCO+1;
     if(k==null)k=t===0?(f===4?BXCO:c%9<2?BXCO:TGLS):t===1?((c+y)%7<2?BXCO+1:(c+y)%7<4?TGLS:BXCO+2):t===2?(hash(c>>2,y>>2,n)<.4?LITW:hash(c>>2,y>>2,n)<.7?TGLS:TERRA+1):t===3?(c%4===0?SANDSTONE:f===0?SANDSTONE:TGLS):t===4?(y%6<2?BXCO:Math.sin(c/5+y/4)>.3?SGLASS+2:TGLS):(c%3===0?BXCO+3:hash(c,y>>3,n)<.12?LITW:TGLS);p(x,y,z,k)}}
    const sd=cx<0?x1:x0;p.box(sd,1,Math.round(cz)-3,sd,5,Math.round(cz)+3,AIR);p.box(sd+(cx<0?0:-3),6,Math.round(cz)-5,sd+(cx<0?3:0),6,Math.round(cz)+5,BXCO+1);for(let z=z0+4;z<z1-3;z+=5)for(const x of[x0+6,x1-6]){p(x,1,z,IRONBLK);p(x,2,z,z&1?VASE:FPOT)}
    // 電視牆
    const X=sd+(cx<0?1:-1);p.box(X,12,Math.round(cz)-9,X,22,Math.round(cz)+9,BXCO+3)};
  bd(-66,-98,-14,-52,44,0,1);bd(-66,-40,-14,4,58,4,2);bd(-66,16,-14,64,38,2,3);bd(-66,74,-14,98,50,1,4);bd(14,-98,66,-46,62,3,5);bd(14,-34,66,20,40,5,6);bd(14,32,66,98,48,0,7);
  // 林蔭大道
  for(let z=-104;z<=104;z++)for(let x=-12;x<=12;x++){p(x,0,z,Math.abs(x)===9?BXCO+2:z%8===0||x===0?BXCO+1:((x>>1)+(z>>1))&1?CALCITE:BXCO);if(Math.abs(x)===5&&z%12===0){for(let y=1;y<5;y++)p(x,y,z,LOG);for(const s of[1])gtBall(p,x,6,z,2.6,LEAVES,2)}else if(Math.abs(x)===5&&Math.abs(z%12)<3)p(x,1,z,Math.abs(z%12)===1?LEAVES:BXWD+3);if(x===8&&z%24===6)rtpLp(p,x,z,6)}
  // 空橋：架在一樓上方，兩頭有樓梯，通往 101 方向
  const sx=10;for(let z=-92;z<=92;z++){p.box(sx-1,6,z,sx+2,6,z,BXCO+1);p(sx-1,7,z,BXPN);p(sx+2,7,z,BXPN);p.box(sx-1,10,z,sx+2,10,z,z%4===0?BXCO+1:GLASS);if(z%12===0){for(const x of[sx-1,sx+2])p.box(x,7,z,x,9,z,IRONBLK);p.box(sx,1,z,sx+1,5,z,BXCO+1);p(sx,10,z,GLOW)}}for(const s of[-1,1])for(let i=0;i<6;i++){for(const x of[sx,sx+1]){p.box(x,1,s*(98-i),x,Math.max(1,i),s*(98-i),BXCO+1);p(x,i+1,s*(98-i),BXST+10,s>0?3:2);for(let y=i+2;y<i+6;y++)p(x,y,s*(98-i),y<10?AIR:AIR)}for(const x of[sx-1,sx+2])p(x,i+2,s*(98-i),BXPN+1)}
  const xz=[[-13,-75],[-13,-18],[-13,40],[-13,86],[13,-72],[13,-7],[13,65]];xz.forEach(([x,z],i)=>{rtpTx('taipei1',['年終慶開跑','台北好好玩','全新登場','聖誕快樂','信義商圈','夜貓電影城','歡迎光臨'][i],x+(x<0?1.03:-.03),17.5,z+.5,x<0?1:3,18,10,{m:'xinyi',scr:i+1})});p.chest(-40,1,-20,5,1);p.chest(sx,7,0,5,0)},
 elephant(p){p.disc(0,0,0,11,(a,c)=>Math.hypot(a,c)>10?SBRICK:hash(a,1,c)<.3?SBRICK:STONE);for(let y=-9;y<0;y++)p.disc(0,y,0,11,(a,c)=>Math.hypot(a,c)>9.5?SBRICK:STONE);for(let y=1;y<=13;y++)p.disc(0,y,0,11.5,AIR);
  // 六巨石和木棧平台
  for(const[x,z,r,h]of[[6,3,3,3.5],[7,-2,2.4,2.6],[3,7,2.6,3],[-2,8,2,2],[8,6,2.6,4],[4,-7,1.8,2]])gtBall(p,x,1,z,r,(a,b,c)=>hash(a,b,c)<.3?DSTONE:STONE,h);p.box(-9,1,-6,-3,1,2,BXWD+1);for(let z=-6;z<=2;z++)p(-9,2,z,FENCE);for(let x=-9;x<=-3;x++)p(x,2,-6,FENCE);p.box(-2,1,-5,-2,1,1,BXWD+3);for(let i=0;i<3;i++)p.box(6,4,3,6,4,3,BXWD+1);p.chest(0,1,-7,5,2);rtpLp(p,-8,4,4)}};
/* ---------- 台北世界 ---------- */
const rtpLoot=()=>[[PINEC,2,5,.8],[TEAEG,2,4,.7],[SUNCK,1,3,.6],[BOBA,1,2,.5],[EMERALD,3,8,.6],[GINGOT,2,6,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]];
const rtpT=thmAdd({k:'taipei1',real:1,H:528,n:'真實比例・台北',sn:'悠遊台北',d:'1 格就是 1 公尺，101 高 508 格，街上有騎樓和機車',in:'抬頭看，那就是真正大小的台北 101',R:1000,G:RTG,sp:[520,178,0,.62],fr:[530,180],fb:BXCO+9,pad:4,col:rtpCol,trees:rtpTrees,
 marks:[{k:'t101',n:'台北 101',h:'高 508 公尺，電梯在大廳東南角，89 樓看阻尼器，91 樓在戶外',u:520,w:118,r:60,br:138,a:[0,45]},{k:'xinyi',n:'信義商圈',h:'101 北邊的百貨大道，有空橋',u:486,w:-106,r:60,br:124,a:[0,100]},{k:'elephant',n:'象山六巨石',h:'101 東南方的山上，看 101 最好的地方',u:RTPE[0],w:RTPE[1],r:11,br:13,g:RTPEH,a:[-4,4]},
  {k:'cks',n:'中正紀念堂',h:'高 70 公尺，爬 89 階進大廳，側門有展覽廳',u:0,w:RTA,r:70,br:92,a:[-76,0]},{k:'gate',n:'自由廣場牌樓',h:'寬 75、高 30 公尺，在紀念堂西邊',u:-434,w:RTA,r:38,br:40,a:[-14,0]},{k:'concert',n:'國家音樂廳',h:'廣場北側，歇山頂，裡面有管風琴',u:-306,w:RTA-106,r:58,br:78,a:[0,62]},{k:'theatre',n:'國家戲劇院',h:'廣場南側，廡殿頂，裡面有舞台',u:-306,w:RTA+106,r:58,br:78,a:[0,-62]},
  {k:'palace',n:'總統府',h:'正面寬 140、中央塔高 60 公尺，在大道的西端',u:-650,w:-470,r:70,br:92,a:[62,0]},{k:'east',n:'東門（景福門）',h:'大道東端的圓環中間',u:-285,w:-470,r:14,a:[12,0]},{k:'lungshan',n:'艋舺龍山寺',h:'城西的老廟，三進四合院',u:-594,w:279,r:40,br:57,a:[0,53]},{k:'dihua',n:'迪化街',h:'龍山寺東邊的紅磚老街，有騎樓和南北貨',u:-514,w:313,r:34,br:84,a:[0,26]}],
 zone(u,w){const z=rtpZ(u,w);return z==='cks'?'中正紀念公園':z==='pal'?'凱達格蘭大道':z==='lung'?'艋舺公園':rtpHill(u,w)>1&&u>370&&w>170?'象山步道':u>240?'信義計畫區':u<-440&&w>120?'萬華':'台北街頭'},loot:rtpLoot,
 onStamp(n,N){if(n===N)achieve('rtptp')},spawn:()=>rtpSpawn(rtpT,'rtpman'),
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#7fb8e0',0,0,120,72);R('#d8e8f0',0,34,120,20);g.fillStyle='#5a8a68';g.beginPath();g.moveTo(0,52);g.quadraticCurveTo(30,34,60,50);g.quadraticCurveTo(90,38,120,48);g.lineTo(120,72);g.lineTo(0,72);g.fill();for(let i=0;i<16;i++)R(['#c8c4bc','#a8b0b8','#d8cfc0'][i%3],i*8,50-(i*37%13),7,24);R('#4a9a92',70,48,14,16);for(let i=0;i<8;i++){R('#5ab4a8',72,44-i*4.6,10,4.6);R('#8ad0c4',71,44-i*4.6,12,1.4)}R('#cfe0dc',74,5,6,4);R('#cfe0dc',76,0,2,6);R('#f4f4f0',14,46,30,14);g.fillStyle='#2f55a8';g.beginPath();g.moveTo(8,46);g.lineTo(29,30);g.lineTo(50,46);g.fill();R('#e8c040',28,27,3,4);R('#6a6a70',0,62,120,10);for(let i=0;i<8;i++)R('#fff',i*16+3,66,8,1)}});
for(const m of rtpT.marks){const b=RTB[m.k]||RTB.opera;m.build=b;m.nf=1}
rtpT.all.push({k:'_n',u:-594,w:342,r:34,nf:1,build:p=>rtpNight(p)});
/* 廣州街夜市：龍山寺和公園之間的馬路，兩排攤位，面對面做生意 */
const RTPNM=['蚵仔煎','臭豆腐','炭烤魷魚','鹹酥雞','木瓜牛奶','胡椒餅','大腸麵線','地瓜球','烤玉米','滷肉飯','青草茶','彈珠台','車輪餅','藥燉排骨','套圈圈','糖葫蘆','甘蔗汁','肉圓','芋頭冰','射氣球'];
function rtpNight(p){let i=0;for(const s of[-1,1])for(let x=-32;x<=27;x+=6){if(x>-10&&x<6){i++;continue}const c=[BXCO+4,BXCO+8,BXCO+6,BXCO+7,BXCO+5][(i*3+(s>0))%5],n=i++;
  for(let q=0;q<5;q++)for(let d=0;d<3;d++){const z=s*(5-d);p(x+q,4,z,q&1?BXCO:c);if(d===2)p(x+q,1,z,q===4?AIR:q&1?BARREL:DTAB)}for(const q of[0,4])p.box(x+q,1,s*5,x+q,3,s*5,FENCE);p(x+2,3,s*4,LANTERN);p(x+1,1,s*5,n%3?BARREL:FURNACE);p(x+3,1,s*5,BARREL);
  rtpTx('taipei1',RTPNM[n%20],-594+x+2.5,4.5,342+(s<0?-2+.03:3-.03),s<0?0:2,4.2,1.1,{bg:['#c82a20','#f4c430','#1f5aa8','#1f7a3a'][n%4],fg:n%4===1?'#8a1010':'#fff'})}
 for(let x=-30;x<=30;x+=10){if(!x)continue;p.box(x,1,-6,x,7,-6,FENCE);p.box(x,1,6,x,7,6,FENCE);for(let z=-6;z<=6;z++){p(x,8,z,z%3===0?BXWD+9:CHAIN);if(z%3===0)p(x,7,z,TWLAN)}}}
rtpTx('taipei1','自由廣場',-2.04,21,.5,3,11,3.2,{m:'gate',big:1,bg:'#f4f2ea',fg:'#1c1c1c'});rtpTx('taipei1','龍山寺',.5,9,47.04,0,6,1.7,{m:'lungshan',big:1,bg:'#28408c',fg:'#ffd75a'});rtpTx('taipei1','景福門',4.04,14.6,.5,1,5,1.5,{m:'east',big:1,bg:'#28408c',fg:'#ffd75a'});rtpTx('taipei1','TAIPEI 101',.5,8.6,154.9-118+.13,0,10,1.6,{m:'t101',big:1,bg:'#5c6068',fg:'#ffffff'});

/* ---------- 招牌文字、機車和車流 ----------
   只是畫面，不是方塊：招牌是貼圖平面，車子是同一種模型畫很多份。車流跟著紅綠燈，一次開過一個街廓 */
const RTPH=['阿財牛肉麵','老張豆漿店','金山西藥房','順心眼鏡','巷口咖啡','四海遊龍鍋','百香水果行','美美髮廊','大同電器','正記便當','永和鎖店','台北書局','鮮果茶飲','福星當鋪','快樂幼兒園','古早味剉冰','安心牙醫','新光五金','阿嬤的滷味','日日便利店','東門水餃','小林機車行','來來影印','花好月圓花店'],RTPVT=['牙醫診所','停車場','美語補習','卡拉ＯＫ','旅館','銀樓','中醫','麵包','洗衣','眼鏡','火鍋','房屋仲介','自助餐','書店','婚紗攝影','健身房','珍珠奶茶','電腦維修','西藥房','豆花','足體養生','燒臘','文具','檳榔'],RTPSC=[['#b82c2a','#fff'],['#f0c034','#8a1a10'],['#304ea6','#fff'],['#3f8a3a','#fff'],['#f4f2ea','#c02020'],['#e06a18','#fff'],['#f4f2ea','#20408c'],['#1c1c22','#ffd040']];
const rtpG3=window.THREE;let rtpAt=null,rtpFX=null;
function rtpAtlas(k){if(rtpAt&&rtpAt.k===k)return rtpAt;if(rtpAt)rtpAt.x.dispose();const c=document.createElement('canvas');c.width=1024;c.height=2048;const g=c.getContext('2d'),M=new Map(),F='"PingFang TC","Microsoft JhengHei","Noto Sans TC","Heiti TC",sans-serif';let X=0,Y=0,L=0;
  const put=(key,t,W,H,bg,fg,v,scr)=>{if(M.has(key))return;if(X+W>1024){X=0;Y+=L;L=0}L=Math.max(L,H);if(Y+H>2048)return;g.save();g.translate(X,Y);if(scr){const q=g.createLinearGradient(0,0,W,H);q.addColorStop(0,['#ff5090','#2060e0','#ff9020','#10a060','#8030d0','#101830','#e02040'][scr-1]);q.addColorStop(1,['#ffb050','#40e0f0','#ffe060','#d02030','#ff60c0','#4060c0','#ffa0a0'][scr-1]);g.fillStyle=q}else g.fillStyle=bg;g.fillRect(0,0,W,H);if(!scr){g.strokeStyle=fg;g.lineWidth=2;g.strokeRect(3,3,W-6,H-6)}g.fillStyle=fg||'#fff';g.textAlign='center';g.textBaseline='middle';const a=[...t];
    if(v){const s=Math.min(W*.8,(H-14)/a.length);g.font='bold '+(s*.96|0)+'px '+F;a.forEach((ch,i)=>g.fillText(ch,W/2,H/2+(i-(a.length-1)/2)*s))}else{const latin=/^[ -~]+$/.test(t);let s=Math.min(H*.76,(W-14)/(latin?a.length*.62:a.length));g.font='bold '+(s|0)+'px '+F;g.fillText(t,W/2,H/2+H*.03)}g.restore();M.set(key,[X/1024,1-(Y+H)/2048,(X+W)/1024,1-Y/2048]);X+=W};
  const all=(RTPL[k]||[]).slice().sort((a,b)=>(a.big?0:a.scr?1:a.v?2:3)-(b.big?0:b.scr?1:b.v?2:3));for(const s of all){s.key=s.t+(s.bg||'')+(s.scr||'')+(s.v||'');put(s.key,s.t,s.v?64:s.big?512:256,s.v?170:s.scr?144:s.big?Math.min(160,Math.round(512*s.H/s.W)):64,s.bg,s.fg,s.v,s.scr)}RTPH.forEach((t,i)=>{const q=RTPSC[i%8];put('h'+i,t,256,48,q[0],q[1])});RTPVT.forEach((t,i)=>{const q=RTPSC[(i*3+1)%8];put('v'+i,t,64,170,q[0],q[1],1)});
  const x=new rtpG3.CanvasTexture(c);x.minFilter=rtpG3.LinearMipmapLinearFilter;x.anisotropy=4;return rtpAt={M,x,k}}
/* 模型：一堆有陰影的方塊合成一個；顏色 1 是「每台車不同的顏色」 */
function rtpGeo(L){const P0=[],C=[],I=[];for(const[x,y,z,w,h,d,c]of L){const q=new rtpG3.Color(c===1?0xffffff:c);FD.forEach((f,i)=>{const o=P0.length/3,s=FVN[i]?FVN[i][3]:.8;for(const v of f.c){P0.push(x+(v[0]-.5)*w,y+(v[1]-.5)*h,z+(v[2]-.5)*d);C.push(q.r*s,q.g*s,q.b*s)}I.push(o,o+1,o+2,o+2,o+1,o+3)})}const g=new rtpG3.BufferGeometry();g.setAttribute('position',new rtpG3.Float32BufferAttribute(P0,3));g.setAttribute('color',new rtpG3.Float32BufferAttribute(C,3));g.setIndex(I);return g}
const RTPK=0x16161a,RTPSCO=[[-.62,.24,0,.46,.46,.12,RTPK],[.62,.24,0,.46,.46,.12,RTPK],[-.35,.52,0,.8,.34,.3,1],[-.32,.75,0,.78,.12,.28,RTPK],[.1,.32,0,.5,.1,.32,RTPK],[.42,.6,0,.12,.62,.36,1],[.46,.98,0,.16,.2,.24,1],[.42,1.04,0,.06,.05,.66,RTPK],[.56,.94,0,.05,.12,.16,0xfff4c0],[-.78,.62,0,.05,.1,.2,0xe02020],[.3,1.2,.3,.03,.16,.12,0x9098a0],[.3,1.2,-.3,.03,.16,.12,0x9098a0]],
 RTPRID=[...RTPSCO,[-.18,.95,0,.3,.62,.42,1],[.02,.72,.13,.44,.16,.16,0x2c3650],[.02,.72,-.13,.44,.16,.16,0x2c3650],[.2,.45,.13,.14,.46,.14,0x2c3650],[.2,.45,-.13,.14,.46,.14,0x2c3650],[.12,1.12,.26,.52,.12,.12,1],[.12,1.12,-.26,.52,.12,.12,1],[-.14,1.46,0,.34,.36,.34,1],[.02,1.44,0,.08,.18,.28,0x30343c]],
 RTPCAR=[[0,.62,0,4.4,.56,1.76,1],[-.2,1.16,0,2.5,.54,1.56,0x26303a],[-.2,1.46,0,2.1,.1,1.5,1],...[-1.4,1.4].flatMap(x=>[-.8,.8].map(z=>[x,.34,z,.66,.66,.24,RTPK])),[2.2,.66,.6,.06,.16,.34,0xfff4c8],[2.2,.66,-.6,.06,.16,.34,0xfff4c8],[-2.2,.7,.62,.06,.16,.34,0xd02020],[-2.2,.7,-.62,.06,.16,.34,0xd02020],[2.2,.42,0,.06,.12,.5,0xf0f0f0]],RTPTAX=[...RTPCAR,[-.1,1.6,0,.3,.18,.7,0xfff0a0]],
 RTPBUS=[[0,1.65,0,10.6,2.5,2.4,1],[0,2.1,0,10.64,.95,2.44,0x26303a],[0,.62,0,10.4,.5,2.36,0x3a4048],[5.3,2.1,0,.06,1.3,2.1,0x26303a],[5.34,2.86,0,.06,.3,1.6,0xffa020],...[-3.4,3.4].flatMap(x=>[-1.1,1.1].map(z=>[x,.5,z,1,1,.3,RTPK]))];
const RTPCC=[0xe84040,0xf4f4f4,0x30343c,0x3a78c8,0xc0c4cc,0x5aa890,0xf0b030,0x8a4a9a];
function rtpOn(T){const g=new rtpG3.Group(),mt=new rtpG3.MeshBasicMaterial({vertexColors:true}),sm=new rtpG3.MeshBasicMaterial({map:rtpAtlas(T.k).x}),mk=(L,n)=>{const m=new rtpG3.InstancedMesh(rtpGeo(L),mt,n);m.frustumCulled=false;m.setColorAt(0,new rtpG3.Color(1,1,1));m.count=0;g.add(m);return m};scene.add(g);rtpFX={T,g,mt,sm,s:null,pu:1e9,pw:1e9,park:mk(RTPSCO,360),ride:mk(RTPRID,110),car:mk(RTPCAR,110),taxi:mk(RTPTAX,60),bus:mk(RTPBUS,24),t:0}}
function rtpOff2(){if(!rtpFX)return;scene.remove(rtpFX.g);rtpFX.g.traverse(o=>{if(o.geometry)o.geometry.dispose()});rtpFX.mt.dispose();rtpFX.sm.dispose();rtpFX=null}
const RTPMX=new rtpG3.Matrix4(),RTPCL=new rtpG3.Color();
function rtpPut(m,x,y,z,a,c){if(m.count>=m.instanceMatrix.count)return;RTPMX.makeRotationY(a);RTPMX.setPosition(x,y,z);m.setMatrixAt(m.count,RTPMX);m.setColorAt(m.count,RTPCL.setHex(c));m.count++}
const rtpFree0=(u,w)=>!rtpZ(u,w)&&!(u>370&&w>170&&rtpHill(u,w)>0);
const RTPSH=T=>T===rtpT?0:400,rtpFree=(T,u,w)=>T===rtpT?rtpFree0(u,w):rtfTown(u,w);
/* 附近的招牌和停好的機車：玩家走遠才重排 */
function rtpNearby(X,u,w){const T=X.T,ps=[],uv=[],ix=[],A=rtpAt.M;const quad=(x,y,z,f,W,H,key)=>{const r=A.get(key);if(!r)return;const o=ps.length/3,dx=[1,0,-1,0][f]*W/2,dz=[0,-1,0,1][f]*W/2;for(const[s,t]of[[-1,-1],[1,-1],[-1,1],[1,1]]){ps.push(x+dx*s,y+t*H/2,z+dz*s);uv.push(s<0?r[0]:r[2],t<0?r[1]:r[3])}ix.push(o,o+1,o+2,o+2,o+1,o+3)};
  for(const s of RTPL[T.k]||[]){const m=T.marks.find(q=>q.k===s.m),U=s.u+(m?m.u:0),V=s.w+(m?m.w:0);if(Math.hypot(U-u,V-w)>(s.big||s.scr?420:130))continue;const y=s.y+(m?thmG(T,m):T.G);quad(U,y,V,s.f,s.W,s.H,s.key);if(s.two)quad(U,y,V+s.two,0,s.W,s.H,s.key)}
  const P0=X.park;P0.count=0;{const sh=RTPSH(T);for(let cu=Math.floor((u-110)/80);cu<=Math.floor((u+110)/80);cu++)for(let cw=Math.floor((w-110)/56);cw<=Math.floor((w+110)/56);cw++){if(sh===0&&rtpTall(cu,cw)||!rtpFree(T,cu*80+12,cw*56+13)||!rtpFree(T,cu*80+79,cw*56+55))continue;for(let row=0;row<2;row++){let x0=0;const fz=cw*56+(row?56:12);RTPW.forEach((n,i)=>{const B=rtpB(cu+sh,cw+sh,i,row),q=hash(cu*3+i,row+31,cw*5),a=cu*80+12+x0,H=5+3*(B.n-1),L=Math.min(B.sl,H-4);if(B.q>.18){const k='v'+(q*24|0),z=fz+(row?1:-1);quad(a+n-1.03,RTG+6+L/2,z,3,2,L,k);quad(a+n+.03,RTG+6+L/2,z,1,2,L,k)}if(B.q<=.62||B.shut)quad(a+n/2,RTG+5.5,fz+(row?.03:-.03),row?0:2,Math.min(n-.6,7.6),.96,'h'+((q*977|0)%24));x0+=n});
      for(let s=1;s<67;s++)if(hash(cu*11+(s/7|0),row+41,cw)<.55&&hash(cu*7+s,row,cw)<.86){const U=(s+12)%20,M=(s+12)%10;if(U===8||U===18||Math.abs(M-3)<1)continue;rtpPut(P0,THX+cu*80+12+s+.5,RTG+1,T.Z+fz+(row?1.2:-1.2),row?Math.PI/2:-Math.PI/2,RTPCC[hash(s,cu,cw+row)*8|0])}}}
   if(!sh&&Math.hypot(u+514,w-313)<170)for(let s=-74;s<74;s++)for(const q of[-1,1])if(hash(s>>2,q+51,7)<.3)rtpPut(P0,THX-514+.5+q*2.9,RTG+1,T.Z+313+s+.5,q>0?Math.PI:0,RTPCC[hash(s,q+3,5)*8|0])}
  P0.instanceMatrix.needsUpdate=true;P0.instanceColor.needsUpdate=true;if(X.s){X.g.remove(X.s);X.s.geometry.dispose()}const g=new rtpG3.BufferGeometry();g.setAttribute('position',new rtpG3.Float32BufferAttribute(ps,3));g.setAttribute('uv',new rtpG3.Float32BufferAttribute(uv,2));g.setIndex(ix);X.s=new rtpG3.Mesh(g,X.sm);X.s.position.set(THX,0,T.Z);X.s.frustumCulled=false;X.g.add(X.s)}
/* 車流：26 秒一輪，先東西向再南北向，每次剛好前進一個街廓 */
function rtpCars(X,u,w){const T=X.T,cy=Math.floor(X.t/26),t=X.t-cy*26,ez=q=>{q=clamp(q,0,1);return q*q*(3-2*q)},V=[X.ride,X.car,X.taxi,X.bus];for(const m of V)m.count=0;const go=(along,line,dir,lane)=>{const L=along?80:56,me=along?u:w,mv=ez((along?t:t-13)/11),c0=Math.floor((me-115)/L)-1,c1=Math.floor((me+115)/L)+1;
    for(let c=c0;c<=c1;c++)for(let k=0;k<(along?7:5);k++){const id=c-dir*cy,h=hash(id*13+k,line*7+(dir>0?3:0)+(along?0:50),lane*9);if(h>(k<3?.62:.42))continue;const q=hash(id*5+k,line+77,dir+9),ty=q<.52?0:q<.75?1:q<.96?2:3,a=c*L+(dir>0?L-6-k*7:18+k*7)+dir*L*mv;
      for(const j of ty===0?[0,1]:[0]){const off=ty===0?(j?.9:-.7):0,b=line+lane+off,U=along?a+(j?1.6:0):b,W=along?b:a+(j?1.6:0);if(Math.hypot(U-u,W-w)>118||!rtpFree(T,U,W)||Math.hypot(U-u,W-w)<(ty===3?6:2.6))continue;rtpPut(V[ty],THX+U,RTG+1,T.Z+W,along?(dir>0?0:Math.PI):(dir>0?-Math.PI/2:Math.PI/2),ty===2?0xf6c018:ty===3?(q>.98?0x3a8ad0:0xe8e8ec):RTPCC[(h*997|0)%8])}}};
  for(let c=Math.floor((w-115)/56);c<=Math.floor((w+115)/56);c++){go(1,c*56,-1,4);go(1,c*56,1,8)}for(let c=Math.floor((u-115)/80);c<=Math.floor((u+115)/80);c++){go(0,c*80,1,4);go(0,c*80,-1,8)}for(const m of V){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}}
function rtpFx(dt){const T=thmAt(),on=T&&(T===rtpT||T===rtfT)?T:null;if(rtpFX&&rtpFX.T!==on){rtpOff2();applyBright()}if(!on)return;if(!rtpFX)rtpOn(on);const X=rtpFX,u=P.p.x-THX,w=P.p.z-on.Z,d=typeof daylight==='number'?daylight:1;X.t+=Math.min(dt||0,.1);/* 白天的騎樓、廊下和室內有反射光，不會一片黑 */matO.uniforms.amb.value=Math.max(.03+.022*bright,.16+.5*d);X.mt.color.setScalar(.22+.78*d);X.sm.color.setScalar(.72+.28*d);if(Math.hypot(u-X.pu,w-X.pw)>20){X.pu=u;X.pw=w;rtpNearby(X,u,w)}if(P.p.y<RTG+130)rtpCars(X,u,w);else for(const m of[X.ride,X.car,X.taxi,X.bus])m.count=0}
{const s=sky;sky=function(dt,a,b){s(dt,a,b);rtpFx(dt)};const c=clearKraken;clearKraken=function(){c();if(rtpFX){rtpOff2();applyBright()}}}
/* 遠景的樓：引擎的遠景會把一棟棟樓抹成山丘，所以遠景時地面只畫馬路，樓房另外畫成方方正正的盒子 */
function rtpSky(T,a0,b0,a1,b1){const sh=RTPSH(T);const ps=[],cs=[],ix=[],box=(x0,y0,z0,x1,y1,z1,c,rc)=>{const V=[[x0,x1],[y0,y1],[z0,z1]];FD.forEach((f,i)=>{if(i===2)return;const o=ps.length/3,h=FVN[i][3],q=i===3?rc||c:c;for(const v of f.c){ps.push(V[0][v[0]],V[1][v[1]],V[2][v[2]]);cs.push(q[0]*h,q[1]*h,q[2]*h)}ix.push(o,o+1,o+2,o+2,o+1,o+3)})},G=RTG+1,mix=(a,b,t)=>a.map((v,i)=>v*(1-t)+b[i]*t),gl=fvCol(TGLS,1),rf=fvCol(BXCO+2,0),dk=[70,84,96];
  for(let cu=a0;cu<a1;cu++)for(let cw=b0;cw<b1;cw++){const U=cu*80+12,W=cw*56+12;if(Math.hypot(U+34,W+22)>1090||!rtpFree(T,U,W)||!rtpFree(T,U+67,W+43)||!rtpFree(T,U+67,W)||!rtpFree(T,U,W+43))continue;
    if(!sh&&rtpTall(cu,cw)){const q=hash(cu,31,cw),q2=hash(cu,33,cw),h=38+Math.round(q*q*105),pw=25+(q2*7|0),pd=15+(q*4|0),t=fvCol([TGLS,BXCO+1,SANDSTONE,BXCO,TERRA+1,TGLS][q2*6|0],1),X=U+33.5,Z=W+21.5,st=Math.round(h*.8);box(X-pw-3,G,Z-pd-2,X+pw+4,G+10,Z+pd+3,mix(t,gl,.4),rf);for(let y=10;y<st;y+=4)box(X-pw,G+y,Z-pd,X+pw+1,G+Math.min(st,y+4),Z+pd+1,(y>>2)&1?mix(t,gl,.72):mix(t,gl,.4),rf);box(X-pw+5,G+st,Z-pd+4,X+pw-4,G+h,Z+pd-3,mix(t,gl,.6),rf);continue}
    for(let r=0;r<2;r++){let x0=0;for(let i=0;i<8;i++){const n=RTPW[i],B=rtpB(cu+sh,cw+sh,i,r),H=5+3*(B.n-1),c=fvCol(B.f,1),z=W+(r?26:0);box(U+x0,G,z,U+x0+n,G+H,z+18,mix(c,dk,.3),B.shed?fvCol(B.q<.33?COPG:B.q<.66?BXCO+8:TERRA+2,0):rf);x0+=n}}}
  if(ix.length)fvMk(ps,cs,ix)}
{const f=fvTick;fvTick=function(){const T0=fvT;rtpFar=1;f();rtpFar=0;if(fvT&&(fvT===rtpT||fvT===rtfT)&&T0!==fvT){const T=fvT;for(let a=-14;a<14;a+=4)for(let b=-20;b<20;b+=5)fvJ.push([0,()=>rtpSky(T,a,b,a+4,b+5)])}}}
/* ---------- 當地人 ---------- */
Object.assign(MOBDEF,{rtpman:{name:'台灣路人',hp:20,w:.6,h:1.8,speed:1.1,body:0xe8bc94,drops:[],sound:[420,520],use:rtpTalk,mk:({P2,m,mat,mats,pivot,legs,root})=>{const s=mat([0xf4f4f0,0x3a78c0,0xe0708a,0x58a070,0xe0a838,0x50505c][Math.random()*6|0]),t=mat([0x2c3a58,0x3a3a42,0x8a7a60][Math.random()*3|0]),k=mat(0x1a1410),b=mat(0xc87838);mats.push(s,t,k,b);for(const q of[-1,1]){const p=pivot(q*.13,.78,0);boxM(.22,.78,.25,t,0,-.39,0,p);legs.push(p);boxM(.15,.6,.2,m,q*.36,1.08,.04,root);boxM(.17,.24,.22,s,q*.36,1.3,.04,root)}boxM(.54,.68,.3,s,0,1.12,0,root);boxM(.36,.42,.16,b,0,1.14,-.23,root);const h=pivot(0,1.48,0);P2.head=h;boxM(.42,.42,.4,m,0,.21,0,h);boxM(.46,.18,.44,k,0,.38,-.02,h);boxM(.44,.3,.12,k,0,.24,-.18,h);for(const q of[-1,1])boxM(.06,.07,.03,k,q*.1,.2,.21,h)}},
 rtpegr:{name:'白鷺鷥',hp:6,w:.5,h:1,speed:1.2,body:0xf8f8f4,drops:[[FEATHER,0,1]],sound:[700,520],use(mb){swing();mobSound(mb,1);mb.v.y=5;toast('白鷺鷥拍拍翅膀，又站回水邊');return true},mk:({P2,m,mat,mats,pivot,legs,root})=>{const k=mat(0x24242a),y=mat(0xe8b830);mats.push(k,y);for(const q of[-1,1]){const p=pivot(q*.07,.46,0);boxM(.04,.46,.04,k,0,-.23,0,p);legs.push(p)}boxM(.26,.26,.52,m,0,.58,-.04,root);boxM(.18,.12,.24,m,0,.56,-.38,root);const h=pivot(0,.66,.2);P2.head=h;boxM(.09,.42,.1,m,0,.18,.04,h);boxM(.14,.13,.2,m,0,.42,.1,h);boxM(.04,.04,.28,y,0,.41,.32,h);for(const q of[-1,1])boxM(.02,.03,.03,k,q*.075,.44,.14,h)}}});
Object.assign(BCW,{rtpman:'真實比例・台北和台灣的街上',rtpegr:'真實比例・台灣的蓮池潭和日月潭邊'});for(const k of['rtpman','rtpegr'])TAPFRIEND.add(k);
const RTPSAY=['89 樓那顆金色大球是風阻尼器，直徑 5.5 公尺，重 660 公噸。','下雨也不怕，騎樓可以一路走到底。','中正紀念堂的石階有 89 階，慢慢爬。','爬象山看 101，傍晚最漂亮。','迪化街過年前最熱鬧，什麼年貨都有。','九份的石階兩百多公尺，腳要有準備。','龍虎塔要從龍口進、虎口出。','慈恩塔的塔頂剛好是海拔一千公尺。'];
function rtpTalk(mb){swing();mobSound(mb,1);const d=ST.days||0;if(ST.rtpd!==d){ST.rtpd=d;dirtySave=true;thmGive([BOBA,PINEC,TEAEG][Math.random()*3|0],1);toast('「第一次來嗎？這個請你吃！」',true);return true}toast(RTPSAY[Math.random()*RTPSAY.length|0]);return true}
/* 在玩家附近的露天平地放一個人或一隻鳥 */
function rtpSpawn(T,k,max=7,ok){let n=0;for(const m of mobs)if(m.type===k)n++;if(n>=max||daylight<.2&&n>2)return;const a=Math.random()*6.283,r=12+Math.random()*26,x=Math.floor(P.p.x+Math.cos(a)*r),z=Math.floor(P.p.z+Math.sin(a)*r);if(!loadedAt(x,z))return;const y=chunks.get(K(x>>4,z>>4)).hmap[(x&15)+(z&15)*CS],b=getBlock(x,y-1,z);if(Math.abs(y-P.p.y)>8||!SOLID[b]||b===LEAVES||b===ROAD||b===ROADL||getBlock(x,y,z)===WATER||ok&&!ok(x-THX,z-T.Z,b,y))return;const m=spawnMob(k,x+.5,y+.05,z+.5);if(m)m.home=[m.p.x,m.p.y,m.p.z]}
ACHV.push(['rtptp','走遍台北','在真實比例的台北到過每一個地標']);
/* ==================== 第二個世界：台灣名勝（formosa1） ====================
   實際尺寸／遊戲尺寸（公尺）：九份豎崎路 全長約 225／上下 210、落差約 70；龍虎塔 高 31.6、塔寬 15～16、九曲橋 48／高 32、寬 15、橋 46；
   赤崁樓 海神廟 17×19、文昌閣 18×19／同；慈恩塔 高 46、塔身寬 9／同，山頂比潭面高 206／同；鵝鑾鼻燈塔 高 21.4、塔寬 7／21、7。
   日月潭只做潭的一角，山和海岸的地形是示意 */
const RTFJ=[-320,-530],RTFP=[430,250],RTFD=[-470,60],RTFC=[-74,230],RTFE=[-290,640];
const rtfRc=[[-800,-112,-641,223],[-240,168,79,391]],rtfCZ=[-148,180,-1,279];
const rtfTown=(u,w)=>rtfRc.some(r=>rtpI(u,w,r))&&!rtpI(u,w,rtfCZ);
/* 豎崎路每一公尺的高度：三段石階，中間兩處和橫街交會的平台 */
const RTFS=[];{let h=14;for(let z=-105;z<=105;z++){RTFS.push(h);const land=z<-98||z>=-44&&z<-37||z>=30&&z<37||z>98;if(!land)h+=.4}}
const rtfS=z=>RTFS[clamp(Math.round(z)+105,0,210)];
const rtfN=(u,w,k)=>N.c.n2(u/k,w/k);
/* [高度, 種類]：0 草、1 沙、2 樹林、3 水、4 礁石、5 街廓、6 石板 */
function rtfH(u,w){let h=RTG,t=0;const n=rtfN(u,w,40);
  // 北海岸和九份的山坡
  const cn=-655+n*14,cs=715+n*16+(u<-420||u>-160?-20:0);if(w<cn)return[w<cn-10?4:8,3];if(w>cs)return[w>cs+8?4:8,3];if(w>cs-26)t=4;
  const jx=sm(0,1,clamp(1-(Math.abs(u-RTFJ[0])-190)/170,0,1));if(jx>0&&w<-190){const z=w-RTFJ[1],s=z<=105?rtfS(z):rtfS(105)+(z-105)*.42*Math.max(0,1-(z-105)/160);const back=w>-330?sm(0,1,clamp((-190-w)/140,0,1)):1;const v=(s+(Math.abs(u-RTFJ[0])>16?n*5*Math.min(1,(Math.abs(u-RTFJ[0])-16)/20):0))*jx*back;if(v>1){h=RTG+v;t=2}}
  // 日月潭
  const la=Math.hypot((u-430)/235,(w+215)/165)+n*.06+rtfN(u+90,w,90)*.07;if(la<1&&Math.hypot(u-360,w+180)>13)return[la>.96?10:4,3];if(la<1.05)t=0;
  // 慈恩塔所在的山
  const an=Math.atan2(u-RTFP[0],w-RTFP[1]),d=Math.hypot(u-RTFP[0],w-RTFP[1])*(1+.13*Math.sin(an*3+.6)+.08*Math.sin(an*5+2)+.05*Math.sin(an*9)),m=d<330?206*sm(0,1,1-d/330)*(1+n*.06*Math.min(1,d/60)):0;if(m>1&&la>1.02){h=Math.max(h,RTG+m);t=2}if(m<1&&u>150&&w>10&&la>1.05){const e=Math.hypot(u-690,(w-110)*.8);if(e<230){h=Math.max(h,RTG+118*sm(0,1,1-e/230)*(1+n*.15));t=2}}if(Math.hypot(u-RTFP[0],w-RTFP[1])<16){h=RTG+206;t=6}
  // 蓮池潭
  const pd=Math.hypot((u+490)/128,(w-20)/ (w>20?96:190))+n*.03;if(pd<1)return[pd>.96?10:7,3];if(pd<1.06)t=6;
  if(rtfTown(u,w))t=5;return[h,t]}
function rtfCol(u,w,set){rtpCur=(a,b)=>!rtfTown(a-32000,b-22400);if(rtfTown(u,w)){rtpCity(u+32000,w+22400,set);return}const[h0,t]=rtfH(u,w),h=Math.round(h0);set(0,BEDROCK);
  if(t===3){for(let y=1;y<=h;y++)set(y,SAND);for(let y=h+1;y<=11;y++)set(y,WATER);if(u<-370&&w<200&&w>-170&&Math.hypot(u-RTFD[0],w-RTFD[1])>34&&hash(u,5,w)<.05)set(12,LILY);return}
  for(let y=1;y<h;y++)set(y,y>h-3&&t!==4?DIRT:STONE);if(rtpI(u,w,rtfCZ)){set(h,(rtpM(u,6)===0||rtpM(w,6)===0)?BRICK:BXCO+1);return}
  const hs=Math.abs(u-RTFJ[0])<16&&w<-420;set(h,t===4?(hash(u>>1,1,w>>1)<.55?DSTONE:hash(u,2,w)<.4?SAND:STONE):t===6?SBRICK:t===1?SAND:GRASS);if((t===2||t===0)&&!hs&&!thmNear(rtfT,u,w,0)){if(rtpFar&&t===2){set(h+6,LEAVES);return}const q=hash(u,3,w);if(q<(t===2?.22:.08))set(h+1,q<.05?FERN:TALLGRASS);else if(q>.985)set(h+1,WFL+(q*1e4|0)%6)}}
function rtfTrees(u,w,put){const q=hash(u,7,w);if(rtfTown(u,w)){rtpTrees2(u,w,put);return}if(q>.03||rtpI(u,w,rtfCZ)||Math.hypot(u-RTFD[0],w-RTFD[1]-20)<92)return;const[h,t]=rtfH(u,w);if(t===3||t===4||t===6||Math.abs(u-RTFJ[0])<34&&Math.abs(w-RTFJ[1])<112||thmNear(rtfT,u,w,0)&&!(Math.abs(w-RTFJ[1])<112&&Math.abs(u-RTFJ[0])<120))return;const H=Math.round(h),v=hash(u,3,w);if(q>(t===2?.022:.003))return;
  if(w>430||t===0&&v<.35){const T=7+(v*9|0);for(let y=1;y<=T;y++)put(u,H+y,w,BXWD+24,1);for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])for(let i=1;i<=3;i++)put(u+a*i,H+T+(i===3?0:1),w+c*i,LEAVES);put(u,H+T+1,w,LEAVES);return}
  const T=5+(v*5|0);for(let y=1;y<=T;y++)put(u,H+y,w,LOG,1);rtpBall(put,u,H+T+1,w,2.6+v,LEAVES,2.2)}
const rtpTrees2=(u,w,put)=>{const U=rtpM(u,80),W=rtpM(w,56);if(U<12===W<12)return;if((W<12?(W===1||W===10)&&U%10===3:(U===1||U===10)&&W%10===9)&&hash(u,6,w)<.6){for(let y=1;y<=4;y++)put(u,RTG+y,w,LOG,1);rtpBall(put,u,RTG+5,w,1.8,LEAVES,1.3)}};
/* 八角形 */
const rtfO=(a,b)=>Math.max(Math.abs(a),Math.abs(b),(Math.abs(a)+Math.abs(b))*.7071);
/* 八角簷：從牆外挑出去，角上翹 */
const rtfEv=(p,U,Y,W,r,out,k,tr,h=1.6,lf=1.4)=>{const R=r+out;rtpH(p,U,Y,W,Math.ceil(R),Math.ceil(R),(a,b)=>{const d=rtfO(a,b);if(d>R+.2||d<r-.8)return null;const v=(1-Math.cos(8*Math.atan2(a,b)))/2;return h*(R-d)/out+(d>R-1.3?v*v*lf:0)},(a,b)=>rtfO(a,b)>R-1.5&&(1-Math.cos(8*Math.atan2(a,b)))/2>.86?tr:k)};
const RTFB={
 jiufen(p){const S=z=>rtfS(z);/* y=0 是海邊的地面，石階往南（+z）一路往上 */
  for(let z=-105;z<=105;z++){const h=S(z),f=Math.floor(h*2+.01)/2,b=Math.floor(f);for(let x=-2;x<=2;x++){for(let y=Math.max(1,b-3);y<=b;y++)p(x,y,z,SBRICK);const e=Math.abs(x)===2;if(f>b)p(x,b+1,z,BXSL,0);else p(x,b,z,x===0?STONE:SBRICK);for(let y=b+(f>b?2:1);y<b+14;y++)p(x,y,z,AIR)}}
  // 橫街：輕便路和基山街
  for(const z0 of[-41,33]){const y=Math.floor(S(z0));for(let x=-62;x<=62;x++){for(let z=z0-2;z<=z0+2;z++){p.box(x,Math.max(1,y-12),z,x,y-1,z,z===z0-2?COBBLE:STONE);p(x,y,z,(x+z)&1?SBRICK:BXCO+2);for(let q=1;q<9;q++)p(x,y+q,z,AIR)}if(Math.abs(x)>13)p(x,y+1,z0-2,x%6===0?FENCE:FENCE)}}
  const house=(x0,z0,x1,z1,y,n,k,dir,lan=1,sg)=>{/* dir：門口朝 x 的哪一邊（±1）或朝北（0） */const g=Math.max(0,y-16);for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const e=x===x0||x===x1||z===z0||z===z1,cor=(x===x0||x===x1)&&(z===z0||z===z1);if(e)for(let q=g;q<=y;q++)p(x,q,z,hash(x,q,z)<.4?COBBLE:SBRICK);p(x,y,z,BXWD+9);for(let f=0;f<n;f++)for(let q=1;q<=4;q++){const Y=y+f*4+q;if(!e){p(x,Y,z,q===4?BXWD+9:AIR);continue}const c=x===x0||x===x1?z-z0:x-x0;p(x,Y,z,cor?BXWD+8:q===4?BXWD+9:q===1?k:(c%3===0?k:f===0&&q===3&&c%3===1?k:GLASS))}const top=y+n*4+1;p(x,top,z,e?BXCO+3:BXCO+3)}
     const top=y+n*4+1,cx=(x0+x1)>>1,cz=(z0+z1)>>1;for(let x=x0-1;x<=x1+1;x++)for(let z=z0-1;z<=z1+1;z++){const r=Math.min(z-z0+1,z1+1-z);p(x,top+Math.min(3,r>>1),z,KWARA);if((x===x0-1||x===x1+1)&&r>1)for(let q=0;q<Math.min(3,r>>1);q++)p(x===x0-1?x0:x1,top+q,z,k)}
     const X=dir>0?x1:x0;if(dir){p.box(X,y+1,cz,X,y+2,cz+1,AIR);for(let f=0;f<n;f++)if(lan)for(let z=z0;z<=z1;z+=2)p(X+dir,y+f*4+4,z,TWLAN);for(let z=z0;z<=z1;z++)if(n>1&&z%2===0)p(X,y+5,z,BXWD+4);if(sg)rtpTx('formosa1',sg,X+(dir>0?1.03:-.03),y+3.45,cz+1,dir>0?1:3,Math.min(5,z1-z0-1),1.1,{m:'jiufen',bg:'#3a1c10',fg:'#ffd870'})}
     p(cx,y+3,cz,LANTERN);for(let f=1;f<n;f++)p(cx,y+f*4+3,cz,LANTERN);p(cx-1,y+1,z0+1,DTAB);p(cx+2,y+1,z1-1,BARREL)};
  const nm=['芋圓','草仔粿','紅糟肉圓','花生捲冰淇淋','山城茶坊','手作木屐','魚丸湯','老街陶笛','黃金礦工便當','黑糖糕','海景民宿','鐵道茶舍'];let i=0;
  for(let z=-96;z<98;z+=8){const mid=z+3;if(z>-52&&z<-34||z>22&&z<42)continue;for(const s of[-1,1]){if(s<0&&z>38&&z<74)continue;if(s>0&&z<-66&&z>-92)continue;const y=Math.floor(S(mid)),n=2+(hash(z,s+3,1)*1.9|0),w=8+(hash(z,s+5,2)*4|0),k=[BXWD+9,BXCO+12,SPKW,BRICK,BXCO+7][hash(z,s+7,3)*5|0];house(s>0?4:-4-w,z,s>0?4+w:-4,z+6,y,n,k,-s,1,nm[i++%12]);p.box(s*3,Math.max(1,y-3),mid-1,s*3,y,mid+3,SBRICK);p.box(s*3,y+1,z,s*3,y+4,z+6,AIR);for(let q=z;q<=z+6;q+=2)p(s*3,y+4,q,TWLAN)}}
  // 掛在石階上方的紅燈籠
  for(let z=-90;z<=95;z+=7){const y=Math.floor(S(z))+6;for(let x=-2;x<=2;x++)p(x,y,z,CHAIN);for(const x of[-2,0,2])p(x,y-1,z,TWLAN)}
  // 山城大茶樓：三層樓，每一層都有露臺和成排的燈籠
  const y=Math.floor(S(58));{const x0=-20,x1=-4,z0=44,z1=70,K=BXWD+9;for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const e=x===x0||x===x1||z===z0||z===z1;p.box(x,Math.max(0,y-26),z,x,y-1,z,e?(hash(x,z,3)<.4?COBBLE:SBRICK):STONE);p(x,y,z,BXWD+1)}
   for(let f=0;f<3;f++){const Y=y+f*5,a=x0+f,b=x1-f*2,c=z0+f*3,d=z1-f;for(let x=a;x<=b;x++)for(let z=c;z<=d;z++){const e=x===a||x===b||z===c||z===d,cc=x===a||x===b?z:x;for(let q=1;q<=4;q++)p(x,Y+q,z,e?(cc%4===0?BXWD+8:q===1?BXCO+7:q===4?K:GLASS):AIR);p(x,Y+5,z,BXWD+1);if(e&&f<2)p(x,Y+6,z,FENCE)}
     for(let z=c;z<=d;z++){p(b+1,Y+5,z,BXCO+7);if(z%2===0)p(b+1,Y+4,z,TWLAN)}for(let x=a;x<=b+1;x++){p(x,Y+5,c-1,BXCO+7);p(x,Y+5,d+1,BXCO+7);if(x%2===0){p(x,Y+4,c-1,TWLAN);p(x,Y+4,d+1,TWLAN)}}for(const[u,w]of[[-14,52],[-10,58],[-14,64]]){p(u,Y+1,w,DTAB);p(u-1,Y+1,w,BXWD+3);p(u+1,Y+1,w,BXWD+3);p(u,Y+4,w,TWLAN)}}
   rtpRf(p,-11,y+16,58,9,11,4,{g:.5,k:[KWARA,BXCO+3],r:BXCO+7,l:1.4,t:.5,gb:BXWD+9});p.box(-4,y+1,57,-4,y+2,58,AIR);p.box(-3,y-3,55,-3,y,60,SBRICK);p.box(-3,y+1,55,-3,y+4,60,AIR);p.box(-17,y+1,60,-17,y+13,60,GLIFT);p(-17,y+5,60,GLIFT);p(-17,y+10,60,GLIFT);p.chest(-8,y+11,62,3,2);rtpTx('formosa1','山城大茶樓',-2.94,y+5.5,58.5,1,8,1,{m:'jiufen',big:1,bg:'#1f4a2c',fg:'#ffd870'})}
  // 昇平戲院：29×14，山腳平台旁
  {const Y=Math.floor(S(-80)),x0=5,z0=-84,x1=33,z1=-71;for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const e=x===x0||x===x1||z===z0||z===z1;p.box(x,Math.max(0,Y-10),z,x,Y,z,e?COBBLE:STONE);for(let q=1;q<=9;q++)p(x,Y+q,z,e?(x===x0?(q<4&&(z+84)%5>1?AIR:q===5||q===9?BXWD+9:q>5&&z%4!==0&&q<8?GLASS:TERRA+1):q%4===0?BXWD+9:SPKW):AIR);p(x,Y+10,z,KWARA);if(!e){const r=Math.min(z-z0,z1-z)>>1;p(x,Y+10+r,z,KWARA)}if(!e&&x>14&&x%2===0&&Math.abs(z+77.5)>1&&Math.abs(z+77.5)<5.6&&x<27)p(x,Y+1,z,BXWD+10,0)}p.box(31,Y+3,-82,31,Y+8,-73,BXCO);p.box(28,Y+1,-83,31,Y+1,-72,BXWD+1);p.box(3,Y-3,-86,4,Y,-69,SBRICK);p.box(3,Y+1,-86,4,Y+5,-69,AIR);for(let z=-83;z<=-72;z+=4){p(4,Y+5,z,TWLAN);p(18,Y+9,z,LANTERN)}p.chest(29,Y+2,-78,3,1);rtpTx('formosa1','昇平戲院',4.96,Y+7,-77,3,9,2,{m:'jiufen',big:1,bg:'#f0e4c8',fg:'#a02020'})}
  // 山坡上的民宅，黑色油毛氈屋頂
  const Yat=(x,z)=>Math.max(1,Math.floor(rtfH(RTFJ[0]+x,RTFJ[1]+z)[0]-RTG)+1),KK=[BXCO+1,TERRA+1,BXCO+12,SPKW,BXCO,BRICK];
  // 橫街兩側的小吃店：門口對著街，上面搭著雨棚
  for(const z0 of[-41,33]){const y=Math.floor(S(z0));for(const s of[-1,1])for(let x=15;x<=56;x+=8){const a=s>0?x:-x-6;for(const t of[-1,1]){if(z0===33&&s<0&&x<24&&t>0||z0===-41&&s>0&&x<34&&t<0)continue;const k=hash(x,z0+t,s);house(a,t>0?z0+3:z0-9,a+6,t>0?z0+9:z0-3,y,2,KK[k*6|0],0);const zz=t>0?z0+3:z0-3;p.box(a+2,y+1,zz,a+3,y+2,zz,AIR);for(let q=a;q<=a+6;q+=2)p(q,y+4,zz-t,TWLAN);p.box(a+4,y+1,zz,a+5,y+1,zz,BARREL);p.box(a+4,y+2,zz,a+5,y+2,zz,AIR);rtpTx('formosa1',nm[i++%12],a+3.5,y+3.5,t>0?z0+2.97:z0-1.97,t>0?2:0,4.6,1,{m:'jiufen',bg:'#3a1c10',fg:'#ffd870'})}for(let q=a;q<=a+6;q++)for(let z=z0-2;z<=z0+2;z++)if((q+z0)%8<5)p(q,y+6,z,z===z0?GLASS:(q&1?SPKW:BXCO+2))}}
  // 山坡上一層一層的民宅，黑色油毛氈屋頂
  for(let z=-92;z<=92;z+=9)for(const s of[-1,1])for(let c=0;c<8;c++){const x=s*(20+c*12)-(s<0?8:0)+((hash(c,z,s)*4)|0);if(z>-60&&z<-28&&Math.abs(x)<66||z>15&&z<46&&Math.abs(x)<66||x>0&&x<36&&z>-90&&z<-68||x<0&&x>-34&&z>28&&z<78||hash(x,z,9)<.16||Math.hypot(x,z)>122)continue;house(x,z,x+7,z+5,Yat(x+3,z+3),1+(hash(x,z,4)<.5?1:0),KK[hash(x,z,6)*6|0],0)}},
 dragon(p){const Y0=BXCO+6,R=BXCO+4,O=BXCO+5,G=BXCO+7,W=BXCO;/* 岸在南邊，九曲橋通到龍口和虎口 */
  for(const s of[-1,1]){const U=s*10;p.disc(U,-6,-2,8.5,STONE);for(let y=-5;y<=0;y++)p.disc(U,y,-2,8.6,(a,c)=>rtfO(a,c)<=8.4?(y===0?((a+c)&1?BXCO+1:CALCITE):STONE):AIR);
   for(let f=0;f<7;f++){const y=f*4,r=f<1?7:f<5?6:5.4;for(let a=-8;a<=8;a++)for(let c=-8;c<=8;c++){const d=rtfO(a,c);if(d>r)continue;const e=d>r-1,ang=(Math.atan2(a,c)*4/Math.PI+8.5)%1,cor=Math.abs(ang)<.08||ang>.92;for(let q=1;q<=3;q++)p(U+a,y+q,-2+c,e?(cor?R:q===1?Y0:(Math.abs(a)<1||Math.abs(c)<1)?AIR:Y0):AIR);p(U+a,y+4,-2+c,e?R:BXWD+1);if(e&&!cor)p(U+a,y+1,-2+c,f&&(Math.abs(a)<1||Math.abs(c)<1)?FENCE:Y0)}rtfEv(p,U,y+4,-2,r,1.7,O,O,.45,.8)}
   // 塔頂：八角攢尖加葫蘆，總高 32
   rtpH(p,U,28,-2,8,8,(a,c)=>{const d=rtfO(a,c);return d>7.6?null:.4+3*Math.pow(1-d/7.6,1.3)+(d>6.4?1:0)},(a,c)=>rtfO(a,c)>6.6&&(1-Math.cos(8*Math.atan2(a,c)))/2>.86?G:O);p.box(U,31,-2,U,32,-2,GOLDL);p(U,27,-2,GLOW);p.box(U-3,1,-3,U-3,28,-3,GLIFT);for(let f=1;f<7;f++){p(U-3,f*4,-3,GLIFT);p(U+2,f*4+3,-3,LANTERN)}p(U-3,28,-3,O);p.box(U-1,1,3,U+1,3,6,AIR);p.box(U-1,0,3,U+1,0,7,BXCO+1);p(U+3,3,-3,LANTERN)}
  p.chest(-8,25,-4,5,2);p.chest(12,25,-4,5,1);p.box(-3,0,-3,3,0,-1,BXCO+1);for(const z of[-4,0])p.box(-3,1,z,3,1,z,FENCE);p.box(-5,1,-3,-3,3,-1,AIR);p.box(3,1,-3,5,3,-1,AIR);
  // 通道：龍身和虎身，走進嘴裡直通塔底
  const tube=(U,z0,z1,k)=>{for(let z=z0;z<=z1;z++)for(let a=-4;a<=4;a++)for(let y=-4;y<=7;y++){const d=Math.hypot(a/4.2,(y-2.6)/4.2);if(y<0){if(Math.abs(a)<4)p(U+a,y,z,STONE);continue}if(y===0){p(U+a,0,z,Math.abs(a)<2?R:STONE);continue}if(d<=1)p(U+a,y,z,Math.abs(a)<2&&y<4?AIR:k(a,y,z))}};
  tube(-10,6,19,(a,y,z)=>y>5?(z%2?Y0:O):Math.abs(a)>2&&y<2?Y0:(a+y+z)%3===0?BXCO+8:G);tube(10,6,18,(a,y,z)=>y<2?W:(z+(Math.abs(a)>>1))%3===0?BXCO+3:Y0);
  // 龍頭
  {const U=-10;for(let z=18;z<=26;z++)for(let a=-5;a<=5;a++)for(let y=1;y<=9;y++){const t=(z-18)/8,up=y>=5&&y<=8.6-t*2.2&&Math.abs(a)<=5-t*1.2,lo=y<=1&&Math.abs(a)<=4-t;if(up)p(U+a,y,z,y===5?R:Math.abs(a)<2&&y>7-t*2?Y0:G);else if(lo&&Math.abs(a)>1)p(U+a,y,z,G);else if(Math.abs(a)>=4&&y<5&&z<21)p(U+a,y,z,G)}p.box(U-5,0,18,U+5,0,26,STONE);p.box(U-1,0,18,U+1,0,27,R);for(const s of[-1,1]){p.box(U+s*3,8,22,U+s*3,9,23,W);p(U+s*3,9,24,BXCO+3);p(U+s*3,8,24,W);p(U+s*3,10,22,Y0);for(let i=0;i<5;i++){p(U+s*(3+(i>>1)),9+i,19-(i>>1),Y0);if(i===3)p(U+s*(5+1),12,19,Y0)}for(let i=0;i<5;i++){p(U+s*(5+(i>>1)),5-(i>>1),23-i,i&1?O:R)}p(U+s*2,7,26,G);p(U+s*2,8,26,R);p(U+s*3,4,25,W);p(U+s*3,3,25,W);p(U+s*2,4,26,W);p(U+s*3,2,25,W);for(let i=0;i<6;i++)p(U+s*(3+i*.7),6+Math.round(Math.sin(i)),27+(i&1),Y0)}for(let a=-3;a<=3;a++)p(U+a,5,26,a%2?W:G)}
  // 虎頭
  {const U=10,B=BXCO+3;for(let z=17;z<=23;z++)for(let a=-5;a<=5;a++)for(let y=1;y<=10;y++){const d=Math.hypot(a/5.4,(y-5)/5.4);if(d>1)continue;const mouth=Math.abs(a)<=2&&y<=4;p(U+a,y,z,mouth?AIR:z<23?((y+(a>>1))%3===0?B:Y0):y<4?W:Math.abs(a)===3&&y===7?W:a===0&&y>7?B:Math.abs(a)>3&&y%2?B:Y0)}p.box(U-5,0,17,U+5,0,23,STONE);p.box(U-1,0,17,U+1,0,27,R);p.box(U-5,1,17,U-3,1,22,Y0);p.box(U+3,1,17,U+5,1,22,Y0);for(const s of[-1,1]){p(U+s*3,7,24,B);p(U+s*3,8,24,W);p.box(U+s*4-1,10,19,U+s*4+1,11,20,Y0);p(U+s*4,11,20,BXCO+11);p(U+s*2,4,24,W);p(U+s*2,3,24,W);p.box(U+s*2-(s<0?1:0),5,24,U+s*2+(s>0?1:0),5,24,W)}p.box(U-1,6,24,U+1,6,24,BXCO+11);p.box(U-1,9,23,U+1,9,23,B);p.box(U-1,5,24,U+1,5,24,R)}
  // 九曲橋：一折一折，白欄杆
  for(const s of[-1,1]){let u=s*10;for(let k=0;k<7;k++){const z=27+k*6,nx=s*10+(k&1?0:s*5)*(k<6?1:0);const t=k===6?s*6:nx;p.box(u-1,0,z,u+1,0,z+6,BXCO+1);for(const e of[-2,2])for(let q=z;q<=z+6;q++){p(u+e,0,q,W);p(u+e,1,q,q%3===0?R:FENCE)}const a=Math.min(u,t),b=Math.max(u,t);p.box(a-1,0,z+4,b+1,0,z+6,BXCO+1);for(let x=a-2;x<=b+2;x++)for(const e of[z+3,z+7])if(Math.abs(x-(e>z+5?t:u))>1){p(x,0,e,W);if(e<z+5||k<6)p(x,1,e,x%3===0?R:FENCE)}p.box(a-1,1,z+4,b+1,1,z+6,AIR);p(a-2,1,z+5,R);p(b+2,1,z+5,R);for(const q of[z,z+6])for(let y=-5;y<0;y++)p(u,y,q,STONE);u=t}p.box(u-1,1,68,u+1,2,73,AIR)}p.box(-14,0,70,14,0,76,SBRICK);p.box(-14,-5,70,14,-1,76,STONE);for(const x of[-6,6])p.box(x-1,1,66,x+1,2,76,AIR);for(const x of[-13,0,13])rtpLp(p,x,75,5)},
 chihkan(p){const B=BRICK,R=BXCO+4,O=[BXCO+5,TERRA],W=BXCO;/* 荷蘭時期普羅民遮城的紅磚台基上，前後兩座重簷樓閣 */
  const hall=(Z,a,b,st)=>{for(let x=-a-3;x<=a+3;x++)for(let z=-b-3;z<=b+3;z++){const e=Math.abs(x)===a+3||Math.abs(z)===b+3;for(let y=1;y<=4;y++)p(x,y,Z+z,e?(y===4?SBRICK:B):y===4?((x+z)&1?TERRA:BRICK):STONE);if(e&&!(z===b+3&&Math.abs(x)<3))p(x,5,Z+z,(x+z)%4===0?SBRICK:TTIL)}
    for(let i=0;i<4;i++)p.box(-2,1,Z+b+4+i,2,4-i,Z+b+4+i,SBRICK);const lv=(y,A,C,h,up)=>{for(let x=-A;x<=A;x++)for(let z=-C;z<=C;z++){const ax=Math.abs(x),az=Math.abs(z),e=ax===A||az===C;p(x,y,Z+z,BXWD+1);if(e){if((ax===A?az%3===C%3:ax%3===A%3))p.box(x,y+1,Z+z,x,y+h,Z+z,R);else if(up)p(x,y+1,Z+z,BXWD+20);p(x,y+h,Z+z,BXCO+7)}else if(ax===A-2&&az<=C-2||az===C-2&&ax<=A-2){const c=ax===A-2?az:ax;p.box(x,y+1,Z+z,x,y+h,Z+z,c<1?AIR:c===2?BXWD+9:W);p(x,y+h,Z+z,R)}p(x,y+h+1,Z+z,ax%4===0&&az%4===0&&!e?GLOW:BXWD+9)}};
    lv(4,a,b,5,0);{const A=a+2,C=b+2,h=(x,z)=>{const e=Math.min(A-Math.abs(x),C-Math.abs(z));if(e<0||e>4)return null;const c=Math.max(0,Math.abs(x)/A-.72)/.28,d=Math.max(0,Math.abs(z)/C-.72)/.28;return e*.62+2*c*c*d*d};rtpH(p,0,10,Z,A,C,h,(x,z)=>Math.abs((A-Math.abs(x))-(C-Math.abs(z)))<1?BXCO+7:(A-Math.abs(x)<C-Math.abs(z)?z:x)&1?O[1]:O[0])}
    lv(11,a-2,b-2,4,1);rtpRf(p,0,16,Z,a+1,b+1,4,{k:O,r:BXCO+7,g:.42,l:2,t:1.1,gb:W,dec:1,rh:2});p.box(a-4,5,Z-b+3,a-4,14,Z-b+3,GLIFT);p(a-4,10,Z-b+3,GLIFT);p(a-4,11,Z-b+3,GLIFT);for(const s of[-1,1]){p(s*(a-3),9,Z+b-1,TWLAN);p(s*2,9,Z+b-1,TWLAN)}for(const s of[-1,1])p.box(s*(a-3),5,Z,s*(a-3),7,Z,BOOKSH);p.box(-1,5,Z-b+3,1,5,Z-b+3,BXWD+9);p(0,6,Z-b+3,st);p.chest(-a+5,12,Z,1,1)};
  hall(8,8,9,CANDLE+2);hall(-20,9,9,BOOKSH);
  // 前庭的九座贔屭馱碑，貼著台基南面一字排開
  for(let i=0;i<9;i++){const x=-24+i*6;if(Math.abs(x)<3)continue;p.box(x-1,1,30,x+1,1,32,BXCO+2);p(x,1,33,BXCO+2);p(x,2,33,BXCO+2);p.box(x-1,2,30,x+1,5,30,STONE);p.box(x-1,6,30,x+1,6,30,SBRICK);p(x,3,30,BXCO+2);p(x,4,30,BXCO+2)}
  // 議和雕像、池塘、蓬壺書院門廳
  for(const[x,z]of[[-22,8],[22,8]]){p.disc(x,0,z,6,(a,c)=>Math.hypot(a,c)>5?BXCO+2:WATER);p.disc(x,-1,z,6,STONE);p.disc(x,1,z,.5,LILY)}p.box(20,1,-12,24,1,-8,SBRICK);p.box(21,2,-11,21,4,-11,CU1);p(21,5,-11,CU1);p.box(23,2,-9,23,3,-9,CU2);p(23,4,-9,CU2);
  for(let x=-28;x<=-18;x++)for(let z=-34;z<=-29;z++){const e=x===-28||x===-18||z===-34||z===-29;for(let y=1;y<=4;y++)p(x,y,z,e?(z===-29&&Math.abs(x+23)<2&&y<4?AIR:y===1?STONE:B):AIR);p(x,0,z,TERRA)}rtpRf(p,-23,5,-31,7,4,2,{g:0,k:O,r:BXCO+4,l:1,t:1,gb:B});
  // 紅磚圍牆，南面是入口
  for(let x=-34;x<=34;x++)for(const z of[-40,41]){if(z===41&&Math.abs(x)<4)continue;p.box(x,1,z,x,2,z,B);p(x,3,z,x%4===0?B:TTIL);p(x,4,z,TERRA)}for(let z=-40;z<=41;z++)for(const x of[-34,34]){p.box(x,1,z,x,2,z,B);p(x,3,z,z%4===0?B:TTIL);p(x,4,z,TERRA)}for(const s of[-1,1]){p.box(s*4,1,41,s*4,5,41,SBRICK);p(s*4,6,41,CHOJI)}for(const[x,z]of[[-28,24],[28,24],[-29,-14],[29,-26],[14,36],[-14,37]]){p.box(x,1,z,x,4,z,LOG);gtBall(p,x,6,z,3.2,LEAVES,2.2)}},
 cien(p){const W=BXCO,R=BXCO+4,Y=BXCO+6;/* 八角十二層：下面三層白色塔基，上面九層紅色塔身，總高 46 */
  for(let y=-6;y<=0;y++)p.disc(0,y,0,15.5,(a,c)=>y===0?(rtfO(a,c)>14?SBRICK:(a+c)%4===0?BXCO+2:BXCO+1):STONE);for(let y=1;y<=48;y++)p.disc(0,y,0,14,AIR);for(let i=0;i<72;i++){const t=i*Math.PI/36,x=Math.round(Math.cos(t)*15),z=Math.round(Math.sin(t)*15);if(!(z>12&&Math.abs(x)<4)){p(x,1,z,i%3?BXWA+3:W)}}
  let y=0;for(let f=0;f<12;f++){const base=f<3,h=base?4:3,r=f===0?8:base?7:5.2-(f-3)*.12;for(let a=-9;a<=9;a++)for(let c=-9;c<=9;c++){const d=rtfO(a,c);if(d>r)continue;const e=d>r-1.05,face=Math.abs(a)<1||Math.abs(c)<1,cor=!face&&Math.abs(Math.abs(a)-Math.abs(c))>1.6&&Math.min(Math.abs(a),Math.abs(c))>1;for(let q=1;q<h;q++)p(a,y+q,c,e?(face&&(q<3||base)?(f===0?AIR:GLASS):base?W:cor?BXCO+12:R):AIR);p(a,y+h,c,e?(base?BXCO+1:Y):BXWD+1)}rtfEv(p,0,y+h,0,r,1.2,Y,Y,.4,.4);y+=h}
  rtpH(p,0,y,0,6,6,(a,c)=>{const d=rtfO(a,c);return d>5.6?null:.3+3*Math.pow(1-d/5.6,1.4)},(a,c)=>rtfO(a,c)>4.8&&Math.abs(Math.abs(a)-Math.abs(c))<1?BXCO+5:Y);p.box(0,y+3,0,0,45,0,GOLDL);p(0,46,0,GLOW);
  for(let q=1;q<y-3;q++)p(2,q,-2,GLIFT);p(2,y-3,-2,GLIFT);for(let q=1;q<y-3;q++)p(3,q,-2,q%8===0?GLOW:W);p(-1,y-2,1,BELL);p.chest(-2,y-2,-1,1,2);p.chest(-4,1,-3,5,1);let k=0;for(let f=0;f<12;f++){k+=f<3?4:3;if(f<11)p(-2,k-1,-2,LANTERN)}p.box(-1,1,5,1,2,8,AIR);
  // 山門和石階的起點、相思樹下的石椅
  for(const s of[-1,1]){p.box(s*3,1,14,s*3,4,14,W);rtpLp(p,s*8,11,4);p.box(s*10-1,1,-8,s*10+1,1,-8,BXSL)}},
 eluan(p){const W=BXCO,K=BXCO+3;/* 有圍牆和砲眼的武裝燈塔，塔身白色圓柱，高 21.4 */
  p.disc(0,0,0,38,(a,c)=>Math.hypot(a,c)<17?BXCO+1:GRASS);p.disc(0,-1,0,38,DIRT);p.box(-2,0,16,2,0,38,SBRICK);
  for(let x=-20;x<=20;x++)for(let z=-20;z<=20;z++){const d=Math.hypot(x,z),dr=z>0&&Math.abs(x)<3,a=Math.floor((Math.atan2(x,z)+Math.PI)*17/2);if(d>15.6&&d<=16.9&&!dr){for(let y=1;y<=4;y++)p(x,y,z,y===2&&a%4===0?AIR:W);p(x,5,z,W)}else if(d>17.6&&d<19.4&&!dr){p(x,0,z,AIR);p(x,-1,z,AIR);p(x,-2,z,STONE)}}for(const s of[-1,1]){p.box(s*3,1,16,s*3,6,17,W)}p.box(-3,5,16,3,6,17,W);p.box(-2,1,15,2,4,18,AIR);
  // 塔基是圓形的堡壘，塔身往上微微收
  for(let y=1;y<=16;y++){const r=y<=4?6:3.5-y*.02;p.disc(0,y,0,r,(a,c)=>Math.hypot(a,c)>r-1?(y===2&&y<4&&(Math.abs(a)<1||Math.abs(c)<1)?GLASS:(y===8||y===12)&&c>0&&a===0?GLASS:W):AIR)}p.disc(0,5,0,6,(a,c)=>Math.hypot(a,c)<2.6?AIR:W);p.disc(0,6,0,6,(a,c)=>Math.hypot(a,c)>5.2?BXWA+3:Math.hypot(a,c)<3.7?W:AIR);p.disc(0,6,0,2.4,AIR);p.box(-1,1,4,1,3,7,AIR);
  p.disc(0,16,0,4.2,K);p.disc(0,17,0,4.2,(a,c)=>Math.hypot(a,c)>3.6?BXPN+1:AIR);for(let y=17;y<=19;y++)p.disc(0,y,0,3,(a,c)=>Math.hypot(a,c)>2.2?(a&&c&&(a+c)%3===0?K:GLASS):AIR);p.box(0,17,3,0,18,3,AIR);p.box(0,17,0,0,18,0,SEALAN);p.disc(0,20,0,3.4,K);p.disc(0,21,0,1.6,K);p.box(0,1,-1,0,16,-1,GLIFT);p.chest(-1,17,1,5,1);
  // 守燈人的白色平房
  for(const s of[-1,1]){const U=s*27;for(let x=-5;x<=5;x++)for(let z=-8;z<=8;z++){const e=Math.abs(x)===5||Math.abs(z)===8;p(U+x,0,z,BXCO+1);for(let y=1;y<=4;y++)p(U+x,y,z,e?(x===-s*5&&Math.abs(z)<1&&y<3?AIR:Math.abs(x)===5&&Math.abs(z)%4===2&&y>1&&y<4?GLASS:W):AIR);p(U+x,5,z,e||x%3?BXCO+1:LAMP_ON)}for(let i=0;i<=6;i++)p.box(U-6+i,5+(i>>1),-9,U+6-i,5+(i>>1),9,i%2?BXCO+1:W)}}};
/* 水社碼頭：出生點旁的棧橋和遊艇 */
function rtfPier(p){p.box(-2,0,-6,2,0,34,BXWD+1);for(let z=0;z<=34;z+=6)for(const s of[-2,2]){p.box(s,-6,z,s,2,z,LOG);if(z%12===0)p(s,3,z,LANTERN)}for(const[x,z]of[[7,12],[-8,20],[7,27]]){for(let i=-5;i<=5;i++){const w=i>3?1:2;p.box(x-w,-1,z+i,x+w,-1,z+i,BXCO);p.box(x-w,0,z+i,x+w,0,z+i,BXCO);if(i<4)p.box(x-1,0,z+i,x+1,0,z+i,BXWD+1);if(i<3&&i>-5){p(x-2,1,z+i,GLASS);p(x+2,1,z+i,GLASS);p.box(x-2,3,z+i,x+2,3,z+i,BXCO+8);p(x-2,2,z+i,i%3?GLASS:BXCO);p(x+2,2,z+i,i%3?GLASS:BXCO)}}}}
const rtfT=thmAdd({k:'formosa1',real:1,H:288,n:'真實比例・台灣',sn:'環島車票',d:'九份、日月潭、龍虎塔、赤崁樓、鵝鑾鼻，都是真正的大小',in:'到日月潭了，山頂那座塔就是慈恩塔',R:900,G:RTG,sp:[430,-402,3.14,.12],fr:[442,-404],fb:BXCO+7,pad:5,col:rtfCol,trees:rtfTrees,
 marks:[{k:'cien',n:'慈恩塔',h:'日月潭南邊的山頂，高 46 公尺，塔頂可以看整個潭',u:RTFP[0],w:RTFP[1],r:15,br:18,g:RTG+206,a:[0,12]},{k:'jiufen',n:'九份老街',h:'西北邊靠海的山坡，兩百公尺長的石階和茶樓',u:RTFJ[0],w:RTFJ[1],r:60,br:128,a:[0,-101,15]},{k:'dragon',n:'龍虎塔',h:'西邊的蓮池潭，從龍口進、虎口出',u:RTFD[0],w:RTFD[1],r:40,br:78,a:[0,74]},{k:'chihkan',n:'赤崁樓',h:'南邊老城裡的紅磚台基和兩座樓閣',u:RTFC[0],w:RTFC[1],r:42,br:52,a:[0,38]},{k:'eluan',n:'鵝鑾鼻燈塔',h:'最南邊的海岸，有圍牆和砲眼的白色燈塔',u:RTFE[0],w:RTFE[1],r:38,br:40,a:[0,25]}],
 zone(u,w){if(rtfTown(u,w))return u<-500?'左營':'府城';const[h,t]=rtfH(u,w);return t===3?(w<-600?'東北角海岸':w>680?'巴士海峽':u>0?'日月潭':'蓮池潭'):t===4?'海岸':u>60&&w<460?(h>RTG+20?'沙巴蘭山':'日月潭畔'):w<-190?'九份山城':w>450?'墾丁草原':'田野'},loot:rtpLoot,
 onStamp(n,N){if(n===N)achieve('rtptf')},spawn(){rtpSpawn(rtfT,'rtpman',5);rtpSpawn(rtfT,'rtpegr',4,(u,w)=>{const L=[RTFD,[430,-215]];return L.some(([a,b])=>Math.hypot(u-a,w-b)<290)})},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#f8c890',0,0,120,40);R('#ffe0b0',0,26,120,14);g.fillStyle='#4a7a5a';g.beginPath();g.moveTo(40,46);g.quadraticCurveTo(82,2,120,40);g.lineTo(120,50);g.lineTo(40,50);g.fill();for(let i=0;i<6;i++){R('#c03828',80,20-i*3,6,2);R('#f0c040',79,19-i*3,8,1)}R('#5a90b8',0,46,120,26);R('#7ab0d0',50,52,40,1);R('#7ab0d0',64,58,40,1);R('#3a2a22',0,20,34,52);R('#8a8480',10,34,14,38);for(let i=0;i<9;i++)R('#b0a8a0',10,36+i*4,14,1);for(let i=0;i<4;i++)for(const x of[5,26])R('#ff3828',x,24+i*10,4,5);R('#f4f4f0',104,44,6,18);R('#303038',103,42,8,3)}});
for(const m of rtfT.marks){m.build=RTFB[m.k];m.nf=1}rtfT.all.push({k:'_p',u:430,w:-392,r:36,nf:1,build:rtfPier});
ACHV.push(['rtptf','真實環島','在真實比例的台灣到過每一個地標']);
