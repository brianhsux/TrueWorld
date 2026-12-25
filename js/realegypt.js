'use strict';
/* 真實比例：埃及。1 格 = 1 公尺。河谷地面 G=22，吉薩高地 G=40（真的吉薩高地就比河谷高），所以金字塔地底 30 公尺的石室也挖得下去。
   吉薩三座金字塔和人面獅身像的相對位置照實際地圖（+u 東、+w 南）；卡納克（實際在南方 500 公里的路克索）和阿布辛貝（再往南 230 公里）拉近到同一段尼羅河邊。
   實際尺寸／遊戲尺寸：
   胡夫金字塔 底 230.3 現高 138.5（原 146.6）／231、139；大走廊長 46.7 高 8.6；國王墓室 10.5×5.2×5.8／11×5×6；地下室深 30／30
   卡夫拉金字塔 底 215.3 現高 136.4／215、136；孟卡拉金字塔 底 108.5×104.6 現高 61／109×105、61
   人面獅身像 長 73.5 高 20 寬 19／74、20、19
   阿布辛貝大神殿 立面寬 38 高 33、坐像 20、深 63／39、33、20、62
   卡納克多柱廳 103×52、134 根柱（中央 12 根高 21、其餘高 15）／103×53、134 根、21、15；第一塔門 寬 113 高 43 厚 15／同；哈謝普蘇方尖碑 29.6／30 */
const REGV=22,REGP=40,REGPV=PALE;let regTn=null;
/* 沙漠的光：天空帶一點沙塵，陽光偏金色 */
function regSky(day){if(!regTn)regTn=[scene.background.clone().setRGB(1.12,1,.72),scene.background.clone().setRGB(.94,.86,.69)];scene.background.lerp(regTn[1],.16*day);scene.fog.color.copy(scene.background).lerp(regTn[1],.3*day);matO.uniforms.tint.value.lerp(regTn[0],.8*day)}
const regC=(x,a,b)=>x<a?a:x>b?b:x,regS=t=>{t=regC(t,0,1);return t*t*(3-2*t)};
const regRiv=w=>620+Math.sin(w/170)*16;// 尼羅河中線
/* 地形高度：河谷 → 高地的斜坡、阿布辛貝的山、最外圈的沙丘 */
function regH(u,w){let h=REGV+(REGP-REGV)*regS(1-(u-232-22*Math.sin(w/90)-6*Math.sin(w/23))/78);
  const d=regC(Math.max(-660-u,-430-w,(u<230?w-560:w-760),u-1045)/110,0,1);if(d)h+=d*(9+9*Math.sin(u/47+w/90)+6*Math.sin(w/38-u/120)+3*Math.sin((u+w)/17));
  const a=w-600;if(u<500&&Math.abs(a)<170&&u>300){const c=478+3*Math.sin(w/7)+2*Math.sin(w/2.7),k=regS((170-Math.abs(a))/90)*regS((u-300)/110);if(u<c)h=Math.max(h,REGV+(38+5*Math.sin(w/31)+3*Math.sin(u/13))*k*regS((c-u+7)/13));if(Math.abs(a)<24&&u>470)h=REGV}
  if(u>283&&u<378&&w>114&&w<154)h=REGV;return Math.round(h)}
const regLot=(u,w)=>u>=452&&u<548&&(w>=-380&&w<56||w>=250&&w<430);
const regWay=(u,w)=>u>-200&&u<380&&Math.abs(w-(39+(u+322)*.2))<4;// 卡夫拉的參道：從河谷神殿一路通到金字塔
function regCol(u,w,set){set(0,BEDROCK);const rv=regRiv(w),d=Math.abs(u-rv);
  if(d<62){const br=Math.abs(w-150)<6;for(let y=1;y<13;y++)set(y,STONE);const b=d>56?REGV-1-(62-d>>1):13;for(let y=13;y<=b;y++)set(y,SAND);for(let y=b+1;y<REGV-1;y++)set(y,WATER);
    if(br){const k=Math.round(d)%14;if(k<3)for(let y=b+1;y<REGV;y++)set(y,SANDSTONE);set(REGV-1,REGPV);set(REGV,Math.abs(w-150)>4?REGPV:SANDSTONE);if(Math.abs(w-150)>5)set(REGV+1,BXWA+3)}return}
  const h=regH(u,w),e=hash(u,3,w);if(u>=890&&u<=1010&&w>=216&&w<=292){// 聖湖 120×77 公尺
    const m=Math.min(u-890,1010-u,w-216,292-w),b=REGV-Math.min(6,m);for(let y=1;y<=b;y++)set(y,SANDSTONE);for(let y=b+1;y<REGV-1;y++)set(y,WATER);return}for(let y=1;y<h-2;y++)set(y,y<Math.min(h-5,REGV-3)?STONE:y%5?SANDSTONE:TERRA+1);let t=SAND;
  if(d<104&&u<rv+104&&Math.abs(w-150)>7)t=(w+400)%26<2?DIRT:GRASS;else if(h>REGV+4&&u<520&&u>300)t=SANDSTONE;else if(e<.05)t=SANDSTONE;
  if(h>=REGP-1&&u<230&&regWay(u,w)||Math.abs(w-150)<5&&u>545&&u<740||regWay(u,w)&&u<290)t=REGPV;
  set(h-2,SAND);set(h-1,t===GRASS?DIRT:SAND);set(h,t);
  if(regLot(u,w)&&Math.abs(w-150)>8){// 納茲雷特村：土磚平房
    const i=Math.floor(u/16),j=Math.floor(w/18),x=u-i*16,z=w-j*18,q=hash(i,5,j),W=11+(q*3|0),Z=11+(q*23%1*4|0),H0=q<.12?0:q<.6?4:q<.88?7:10;if(!H0){return}if(x<1||z<1||x>W||z>Z)return;
    const K=[SANDSTONE,TERRA+1,BXCO,TERRA+1,SANDSTONE,PALE][q*97%6|0],ex=x===1||x===W,ez=z===1||z===Z;if(ex||ez){for(let y=1;y<=H0+1;y++){const f=(y-1)%3;let k=K;if(f===1&&y<H0&&(ex?z%3===0:x%3===0)&&!(ex&&ez))k=hash(x,y,q*999)<.3?LITW:BXWD+1;set(h+y,k)}if(z===Z&&(x===6||x===7)){set(h+1,AIR);set(h+2,AIR)}}
    else{for(let y=0;y<=H0;y+=3)if(y<=H0)set(h+y,y?PLANKS:SANDSTONE);set(h+H0,PLANKS);if(x===3&&z===3)set(h+1,LANTERN);if(x===W-1&&z<4)set(h+1,CARPET+1)}}}
/* 椰棗樹：樹幹 9 公尺以上，樹冠是往外垂的羽狀葉 */
function regPalm(u,w,put,h,H0){for(let y=1;y<=H0;y++)put(u,h+y,w,BXWD+24,1);const t=h+H0;put(u,t+1,w,LEAVES,1);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const n=a&&b?3:4;for(let i=1;i<=n;i++)put(u+a*i,t+(i<2?1:i<n?1-(i>2?1:0):-1),w+b*i,LEAVES);put(u+a,t+2,w+b,LEAVES)}}
function regTrees(u,w,put){if(u<440||u>760)return;const e=hash(u,7,w);if(e>.012)return;const d=Math.abs(u-regRiv(w));if(d<65||d>104&&!(regLot(u,w)&&e<.0012&&((u%16)+16)%16===15)||Math.abs(w-150)<12||Math.abs(w-600)<34&&u<540)return;
  if(e<.0055)regPalm(u,w,put,regH(u,w),8+(e*9e4%6|0));else if(d<68)for(let y=1;y<4;y++)put(u,REGV+y,w,CANE)}
/* ---------- 金字塔 ---------- */
const regStone=(u,y,w)=>{const e=hash(u,y,w);return e<.62?SANDSTONE:e<.8?PALE:e<.95?SAND:TERRA+1};
/* 空心殼：一層一層往內縮。a、b 是東西、南北的半寬，H0 原本高度，H1 現在高度；cap 以上保留光滑的外殼石；中線和零星的崩落石塊讓四面都爬得上去 */
function regPyr(p,U,W,a,b,H0,H1,K,cap=999,capK=PALE,Y0=0){const hf=(s,y)=>Math.round(s*(1-(y-1)/H0))+(y>=cap?1:0);
  for(let y=1;y<=H1;y++){const A=hf(a,y),B=hf(b,y),n=y>H1-3?99:A-hf(a,y+1)+3,sm=y>=cap;for(let i=0;i<n&&A-i>=0&&B-i>=0;i++){const x=A-i,z=B-i;for(let u=-x;u<=x;u++)for(const s of z?[-z,z]:[0])p(U+u,Y0+y,W+s,sm?capK:K(u,y,s));for(let w=-z+1;w<z;w++)for(const s of x?[-x,x]:[0])p(U+s,Y0+y,W+w,sm?capK:K(s,y,w))}
    if(y>1&&y<H1&&hf(a,y+1)===A&&!sm){const q=(t,k)=>Math.abs(t)===0||hash(t,y,k)<.2;for(let u=-A;u<=A;u++){if(q(u,1))p(U+u,Y0+y,W-B-1,K(u,y,1));if(q(u,2))p(U+u,Y0+y,W+B+1,K(u,y,2))}for(let w=-B;w<=B;w++){if(q(w,3))p(U-A-1,Y0+y,W+w,K(w,y,3));if(q(w,4))p(U+A+1,Y0+y,W+w,K(w,y,4))}}}}
/* 金字塔內部的通道：先包石頭、再挖空，最後鋪斜坡（每 2 公尺升 1 公尺，就是真正的 26.5 度） */
function regDig(p){const L=[],A=[],F=[];return{box(a,b,c,d,e,f,k=SANDSTONE){L.push([a-2,b-2,c-2,d+2,e+2,f+2,k]);A.push([a,b,c,d,e,f])},
  ramp(u,w0,y0,w1,s,k=SANDSTONE,W=0,h=2){const g=Math.sign(w1-w0);for(let i=0;i<=Math.abs(w1-w0);i++){const t=y0+s*i/2,f=Math.floor(t),w=w0+g*i;L.push([u-W-1,f-2,w-1,u+W+1,f+h+1,w+1,k]);A.push([u-W,f,w,u+W,f+h,w]);if(t!==f)F.push([u-W,f,w,u+W])}},
  end(){for(const q of L)p.box(...q);for(const q of A)p.box(...q,AIR);for(const[a,y,w,b]of F)for(let u=a;u<=b;u++)p(u,y,w,BXSL+2)}}}
/* 馬斯塔巴：高官的長方形平頂墓 */
const regMas=(p,U,W,a,b,h,K)=>{for(let y=1;y<=h;y++){const s=y>h/2?1:0;for(let u=-a+s;u<=a-s;u++)for(let w=-b+s;w<=b-s;w++)if(y===h||Math.abs(u)>=a-s-1||Math.abs(w)>=b-s-1)p(U+u,y,W+w,K(u,y,w))}p.box(U+a-1,1,W-1,U+a,2,W,AIR)};
const REGB={
 khufu(p){// 胡夫金字塔（大金字塔）
  regPyr(p,0,0,115,115,146.6,139,regStone);const X=7,D=regDig(p);
  // 下降通道：北面離地 17 公尺的原始入口 → 地底 30 公尺的石室
  D.ramp(X,-102,18,-6,-1);D.box(X,-30,-6,X,-28,2);D.box(0,-31,3,13,-28,10);
  // 上升通道 → 大走廊 → 國王墓室
  D.ramp(X,-73,6,-42,1);D.box(X-1,22,-41,X+1,24,-40);D.ramp(X,-40,22,2,1,PALE,1,6);for(let i=0;i<=42;i++){const f=22+(i>>1);D.box(X,f+6,-40+i,X,f+8,-40+i,PALE)}
  D.box(X-1,44,3,X+1,49,4,PALE);D.box(X,44,5,X,46,9,TERRA);D.box(-2,44,10,8,49,14,TERRA);
  // 王后墓室：從大走廊底下的水平通道進去
  D.box(X+1,21,-42,X+1,23,-42);D.box(X+1,20,-41,X+1,24,-41);D.box(X+1,19,-40,X+1,21,-40);D.box(X+1,19,-39,X+1,20,-4);D.box(X,19,-4,X+1,20,-4);D.box(2,19,-3,7,23,2,PALE);D.box(4,24,-3,5,25,2,PALE);
  // 盜墓者隧道：現在遊客走的入口，離地 7 公尺
  D.box(-1,8,-112,1,10,-74);D.box(-1,8,-73,X,10,-71);D.end();
  for(let i=0;i<5;i++){const y=52+i*4;p.box(-4,y-2,8,10,y+2,16,TERRA)}for(let i=0;i<5;i++)p.box(-2,52+i*4,10,8,53+i*4,14,AIR);for(let k=0;k<=3;k++)p.box(-2+k,72+k,10,8-k,72+k,14,AIR);// 五層減壓室
  p.lad(X,45,71,4,0);p.box(X-1,50,2,X+1,75,2,PALE);for(let y=50;y<=73;y++)p(X,y,4,LADDER,0);p.box(X,72,5,X,73,9,AIR);p.box(X,50,3,X,75,3,PALE);
  for(let i=0;i<5;i++)p.box(X,52+i*4,5,X,53+i*4,9,AIR);p.box(X,76,4,X,76,4,PALE);
  // 國王墓室：紅花崗岩石棺在西側
  p.box(0,44,11,0,44,13,TERRA+3);p.box(-1,44,11,-1,44,13,TERRA+3);p(0,44,12,BXSL+2);p(-1,44,12,BXSL+2);for(const w of[9,15])for(const u of[-1,3,7])p(u,46,w,GLOW);p(-2,44,10,BRZ1);p(-2,44,14,BRZ1);p(3,50,12,GLOW);p(8,44,14,BRZ1);p.chest(3,44,10,5,2);
  // 王后墓室的壁龕、地下室沒挖完的坑
  p.box(8,19,0,8,22,0,AIR);p(4,26,0,GLOW);p.chest(3,19,-2,5,1);for(const[u,y,w]of[[7,19,2],[2,19,2],[0,-31,10],[13,-31,3]])p(u,y,w,BRZ1);p.box(3,-33,5,5,-32,7,AIR);p(7,-27,6,GLOW);p(2,-27,8,GLOW);p.chest(12,-31,9,4,1);
  // 通道照明：牆腳的燈
  for(let w=-98;w<-8;w+=9)p(X+1,Math.floor(18-(w+102)/2)+2,w,GLOW);for(let w=-70;w<-44;w+=8)p(X-1,Math.floor(6+(w+73)/2)+2,w,GLOW);for(let w=-38;w<2;w+=5)for(const s of[-2,2])p(X+s,Math.floor(22+(w+40)/2)+1+(w&1)*2,w,GLOW);for(let w=-36;w<-5;w+=9)p(X+2,20,w,GLOW);for(let w=-108;w<-74;w+=8)p(2,9,w,GLOW);p(3,11,-72,GLOW);p(X,48,7,GLOW);
  for(let w=-38;w<=2;w++){const f=22+(w+40>>1);for(const s of[-1,1]){if(w%2)p(X+s,f+6,w,BXST+3,s>0?4:5)}}
  // 原始入口上方的人字形巨石
  for(let y=16;y<=28;y++){const z=-Math.round(115*(1-(y-1)/146.6));p.box(X-6,y,z-1,X+6,y,z+4,AIR);p.box(X-6,y,z+4,X+6,y,z+5,regStone(1,y,2));for(let k=0;k<2;k++){const r=27-y+k;if(r>=1&&r<=6&&y>=20)for(const s of[-1,1])p.box(X+s*r-(s<0?1:0),y,z+2,X+s*r+(s>0?1:0),y,z+3,PALE)}}
  p.box(X-6,16,-103,X+6,17,-96,SANDSTONE);p.box(X-1,18,-101,X-1,21,-97,PALE);p.box(X+1,18,-101,X+1,21,-97,PALE);p.box(X-2,21,-101,X+2,22,-97,PALE);p.box(X,18,-104,X,20,-97,AIR);
  // 從地面走上盜墓者入口的石階；再往上到原始入口
  for(let y=1;y<=7;y++)p.box(-2,1,-119+y,2,y,-119+y,SANDSTONE);p.box(-2,1,-111,2,7,-111,SANDSTONE);for(let y=5;y<=7;y++)p.box(-1,y+1,-119+y,1,11,-119+y,AIR);p.box(-1,8,-112,1,10,-110,AIR);for(let y=8;y<=16;y++){const z=-Math.round(115*(1-(y-1)/146.6));p.box(3,y,z-1,4,y,z,SANDSTONE);p.box(3,y+1,z-1,4,y+3,z,AIR)}
  p.box(-1,139,-1,1,139,1,SANDSTONE);p.box(0,140,0,0,147,0,BXPN+1);for(const s of[-1,1])p(s,140,0,BXWA+3);p.chest(3,140,2,5,2);
  // 東側：三座王后金字塔、東西兩片馬斯塔巴墓群、太陽船坑
  for(const[w,h]of[[-34,20],[22,24],[76,26]])regPyr(p,157,w,24,24,30,h,regStone);for(let i=0;i<3;i++)for(let j=0;j<4;j++)regMas(p,-146-i*20,-78+j*40,7,15,5,regStone);for(let i=0;i<2;i++)regMas(p,150+i*24,-100,8,14,6,regStone);
  p.box(-22,0,125,22,0,131,REGPV);p.box(40,0,124,64,0,130,REGPV);for(let u=-120;u<=120;u++)for(const w of[-120,120])if(hash(u,1,w)<.7)p(u,1,w,SANDSTONE)},
 khafre(p){// 卡夫拉金字塔：頂端還留著原本的石灰岩外殼
  regPyr(p,0,0,107,107,143.5,136,regStone,106,PALE);const D=regDig(p);D.box(-1,1,-112,1,3,-10);D.box(-1,1,-9,1,6,-3);D.box(-7,1,-2,7,6,2,PALE);D.box(-4,7,-1,4,7,1,PALE);D.end();
  p.box(-1,1,-114,1,3,-106,AIR);p.box(-2,1,-112,-2,4,-106,PALE);p.box(2,1,-112,2,4,-106,PALE);p.box(-2,4,-112,2,4,-106,PALE);for(let w=-102;w<-10;w+=9){p(2,2,w,GLOW);p(-2,2,w+4,GLOW)}p.box(-6,1,-1,-5,1,1,BASALT);p(-5,1,0,BXSL+2);p(0,8,0,GLOW);p(5,7,0,GLOW);p.chest(6,1,0,0,2);for(const[u,w]of[[7,2],[7,-2],[-7,2],[-7,-2]])p(u,1,w,BRZ1);
  // 東側的葬祭殿遺跡
  p.box(116,0,-24,158,0,24,REGPV);for(let u=116;u<=158;u++)for(let w=-24;w<=24;w++){const e=u===116||u===158||Math.abs(w)===24||u===136;if(e&&!(Math.abs(w)<3)){const h=1+hash(u>>2,2,w>>2)*5|0;p.box(u,1,w,u,h,w,SANDSTONE)}else if(u%6===0&&w%8===0&&w)p.box(u,1,w,u,2+hash(u,1,w)*5|0,w,PALE)}},
 menka(p){// 孟卡拉金字塔：底下 16 公尺包著紅花崗岩，南邊有三座王后金字塔
  regPyr(p,0,0,54,52,66,61,(u,y,w)=>y<=15&&hash(u,y,w)<.85-Math.abs(y-6)*.05?TERRA:regStone(u,y,w));const D=regDig(p);D.box(-1,5,-52,1,7,-8);D.box(-7,5,-7,7,10,-3);D.box(0,5,-2,0,7,3);D.box(-3,5,4,3,8,6,TERRA);D.end();for(let y=1;y<=4;y++)p.box(-2,1,-57+y,2,y,-57+y,SANDSTONE);p.box(-2,1,-52,2,4,-49,SANDSTONE);p.box(-1,4,-54,1,7,-54,AIR);p.box(-1,5,-53,1,7,-49,AIR);for(let w=-46;w<-8;w+=8)p(2,6,w,GLOW);p(0,11,-5,GLOW);p(0,9,5,GLOW);p.box(-2,5,5,-1,5,5,BASALT);p.chest(3,5,5,0,1);
  for(let y=12;y<=40;y++){const z=-Math.round(52*(1-(y-1)/66));p.box(-2,y,z-1,2,y,z,AIR);p.box(-3,y,z+1,3,y,z+4,SANDSTONE)}
  for(const[u,k]of[[50,28],[2,20],[-44,20]])regPyr(p,u,84,k===28?22:17,k===28?22:17,k,k-2,regStone)},
 sphinx(p){// 人面獅身像：面向東（+u），從一整塊岩石雕出來，一層硬一層軟的岩層風化成橫紋
  const K=(u,y,w)=>{const s=(y+(hash(u>>2,1,w>>2)*2|0))%5;return y>13?(s===0?PALE:SANDSTONE):s===0?(hash(u,y,w)<.55?DSTONE:SANDSTONE):s===3?PALE:SANDSTONE};
  const put=(a,b,c,d,f)=>{for(let u=a;u<=b;u++)for(let w=-20;w<=20;w++)for(let y=c;y<=d;y++)if(f(u,y,w))p(u,y,w,K(u,y,w))};
  put(-35,20,1,13,(u,y,w)=>{const t=(u+35)/55,hw=u<-14?9.5-Math.pow((-14-u)/21,3)*4:7+1.5*Math.sin(t*9),top=u<-14?12.6-Math.pow((-14-u)/21,2)*4:u<6?11.4:11.4+(u-6)*.12,e=y/top;return y<=top&&Math.abs(w)<=hw*Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,e-.45)/.62,2)))});
  for(const s of[-1,1]){put(-32,-13,1,6,(u,y,w)=>w*s>=8&&w*s<=10&&y<=6-Math.max(0,-26-u)*.6&&!(y===6&&w*s===10));put(-16,-6,1,2,(u,y,w)=>w*s>=8&&w*s<=10);put(16,38,1,4,(u,y,w)=>w*s>=3&&w*s<=7&&!(y===4&&(w*s===3||w*s===7||u>36))&&!(y>=3&&u===38));put(8,20,1,9,(u,y,w)=>w*s>=4&&w*s<=9-(y>6?1:0)&&y<=10-Math.max(0,u-14)*.9)}
  for(let i=0;i<20;i++)p.box(-34+i,1,11,-33+i,2,11,TERRA+1);// 尾巴
  put(8,21,9,14,(u,y,w)=>Math.abs(w)<=5-(y>11?1:0)&&u<=21-(y-9)*.4&&u>=8+(y-9)*.3);// 胸、頸
  // 頭：尼美斯頭巾往兩側張開，臉寬 5 公尺、整個頭寬約 9 公尺
  put(9,19,13,20,(u,y,w)=>{const a=Math.abs(w),o=y>=20?2.5:y>=19?3.6:y>=17?4.4:y>=15?5:5.2;return a<=o&&u>=(a>3?12:10)&&u<=(a>3?16:18)&&!(y===20&&(u<11||u>17))});
  const F=SANDSTONE;p.box(18,14,-2,18,19,2,F);p.box(19,14,-2,19,15,2,F);p.box(19,15,-1,19,15,1,TERRA);p.box(19,16,-2,19,16,2,F);p(19,17,0,DSTONE);// 斷掉的鼻子
  for(const s of[-1,1]){p(19,17,s*2,F);p(19,17,s,F);p(18,18,s,TERRA+3);p(18,18,s*2,PALE);p(17,17,s*3,F);p(17,18,s*3,F);p(16,17,s*4,F)}p.box(18,18,0,19,18,0,F);for(const s of[-1,1])p(19,18,s*2,F);p.box(19,19,-2,19,19,2,F);p(19,20,0,SANDSTONE);p(20,14,0,F);for(let y=14;y<20;y+=2)for(const s of[-1,1])p.box(12,y,s*5,16,y,s*5,PALE);
  // 兩腳之間的夢碑（圖特摩斯四世，高 3.6 公尺）和小祭壇
  p.box(22,1,-1,22,4,1,TERRA);p(23,3,0,CSAND);p.box(22,0,-2,38,0,2,REGPV);p.box(33,1,-1,33,1,1,SANDSTONE);p.box(23,1,-2,30,1,-2,SANDSTONE);p.chest(26,1,1,1,1);
  // 岩坑四周的峭壁，東邊是獅身像神殿和河谷神殿的遺跡
  for(let u=-44;u<=42;u++)for(const w of[-20,20]){const h=u<-20?8:7-(u+20)/14;for(let y=1;y<=h;y++)p(u,y,w,y%3?SANDSTONE:TERRA+1)}for(let w=-20;w<=20;w++)for(let y=1;y<=8;y++)p(-45,y,w,y%3?SANDSTONE:TERRA+1);
  const T=(U,W,a,b,q)=>{p.box(U-a,0,W-b,U+a,0,W+b,REGPV);for(let u=-a;u<=a;u++)for(let w=-b;w<=b;w++){const e=Math.max(Math.abs(u)-a,Math.abs(w)-b)>-3;if(e&&!(Math.abs(w)<3&&u>0)){const h=3+hash(u+a>>2,q,w+b>>2)*6;for(let y=1;y<=h;y++)p(U+u,y,W+w,y%2?SANDSTONE:PALE)}}
   for(let u=-a+6;u<a-4;u+=5)for(let w=-b+7;w<=b-7;w+=6){const h=hash(u,q,w)<.25?2:5;p.box(U+u,1,W+w,U+u+1,h,W+w+1,TERRA);if(h>4&&w+6<=b-7&&hash(u,q,w+6)>=.25)p.box(U+u,6,W+w,U+u+1,6,W+w+7,TERRA)}};
  T(66,-2,20,22,3);T(66,46,21,21,4);p.chest(66,1,44,5,1)},
 simbel(p){// 阿布辛貝大神殿：立面朝東（+u）。u=0 是立面底部，往西挖進山裡 62 公尺
  const N=TERRA+1,fu=y=>-Math.round(y*.09),hw=y=>19-Math.round(y*.06);
  for(let y=1;y<=33;y++){const f=fu(y);for(let w=-hw(y)-3;w<=hw(y)+3;w++){const a=Math.abs(w),e=a>hw(y);p.box(f-6,y,w,f,y,w,e?SANDSTONE:y===30?CSAND:N);if(!e)for(let u=f+1;u<=14;u++)p(u,y,w,AIR);if(a===hw(y)||y===26||y===29)p(f+1,y,w,SANDSTONE)}}
  p.box(-9,34,-22,-4,36,22,SANDSTONE);for(let w=-16;w<=16;w+=2)for(let y=31;y<=32;y++){p(fu(y)+1,y,w,y===31?SANDSTONE:TERRA);}// 頂上一排迎接日出的狒狒
  for(let w=-15;w<=15;w++)if(w%3)p(fu(28)+1,28,w,w%2?CSAND:TERRA);
  p.box(0,0,-21,16,0,21,REGPV);p.box(1,1,-19,10,1,19,N);p.box(1,1,-2,11,1,2,AIR);
  // 四尊 20 公尺的拉美西斯坐像；左邊數來第二尊的上半身在古代地震時掉下來了
  for(const[W,ok]of[[14,1],[6,0],[-6,1],[-14,1]]){const b=(a,c,d,e,f,g,k=SANDSTONE)=>p.box(a,c+1,W+d,e,f+1,W+g,k);
   b(0,1,-3,5,7,3);b(0,8,-3,1,9,3);for(const s of[-1,1]){const l=s>0?1:-2;b(5,1,l,7,7,l+1);b(5,1,l,9,1,l+1);b(2,7,l,7,8,l+1);b(5,1,l+(s>0?1:0),6,8,l+(s>0?1:0),TERRA+1);b(4,9,l,7,9,l+1,N)}b(5,1,0,5,6,0,DSTONE);b(6,1,0,6,3,0,TERRA+1);b(4,8,-1,6,8,1);
   for(let y=2;y<7;y+=2)for(const s of[-3,3])b(1,y,s,4,y,s,CSAND);
   if(ok){b(0,9,-2,3,13,2);b(0,12,-3,3,13,3);b(3,11,-1,4,12,1);for(const s of[-3,3]){b(1,9,s,2,12,s);b(2,9,s,4,9,s)}for(const s of[-2,2])b(4,9,s,6,9,s,TERRA+1);b(4,9,-1,4,9,1,TERRA+1);
    b(0,13,-3,2,17,3);b(0,14,-1,4,18,1);b(3,14,-2,3,17,2);b(4,14,-1,4,17,1,PALE);for(const s of[-1,1]){b(4,16,s,4,16,s,DSTONE);b(3,13,s*3,3,14,s*3)}b(5,15,0,5,15,0);b(4,12,0,4,13,0,TERRA+1);b(4,14,0,4,14,0,TERRA);b(0,18,-2,3,18,2,TERRA+1);b(4,18,0,4,19,0,TERRA+1);b(1,19,-1,3,20,1);b(2,21,0,2,21,0);for(let y=14;y<18;y+=2)for(const s of[-3,3])b(1,y,s,2,y,s,TERRA+1)}
   else{b(0,9,-2,2,10,1);b(0,11,-1,1,12,0)}}
  for(const[a,y,w,d,e,f]of[[12,1,7,14,3,10],[13,1,3,15,2,5],[10,1,10,11,2,11]])p.box(a,y,w,d,e,f,N);// 掉在地上的頭和軀幹
  // 門與門上的太陽神壁龕（拉-哈拉胡提，隼頭）
  p.box(-2,16,-2,-2,24,2,AIR);p.box(-1,16,-2,0,24,2,AIR);p.box(-2,15,-1,-1,20,1,N);p.box(-2,21,-1,-1,22,1,SANDSTONE);p(0,21,0,TERRA);p.box(-2,23,-1,-2,25,1,TERRA+2);
  // 室內：大柱廳 18×16，八根奧西里斯神柱
  p.box(-62,1,-10,-1,12,10,N);p.box(-6,1,-1,3,6,1,AIR);p.box(-24,1,-8,-6,10,8,AIR);p.box(-24,0,-8,0,0,8,REGPV);for(let u=-24;u<=-6;u++)for(let w=-8;w<=8;w++){if(Math.abs(w)<2)p(u,11,w,u%3?BXCO+9:BXCO+6);if(Math.abs(w)===8)for(let y=2;y<=9;y++)if(hash(u,y,w)<.5)p(u,y,w*9/8,[TERRA,BXCO+6,CSAND,TERRA+2,CSAND][hash(y,u,w)*5|0])}
  for(const s of[-1,1])for(let i=0;i<4;i++){const u=-9-i*4,w=s*4;p.box(u,1,w-(s<0?1:0),u+1,10,w+(s>0?1:0),N);const q=w-s;p.box(u,1,q,u+1,8,q,SANDSTONE);p(u,8,q,N);p(u+1,8,q,N);p.box(u,9,q,u+1,10,q,BXCO);p.box(u,5,q,u+1,5,q,CSAND);p.box(u,3,q,u+1,3,q,BXCO+6);p(u,1,s*7,GLOW);p(u-1,1,s*2,BRZ1);p(u+1,11,s*2,GLOW)}
  // 側室、第二柱廳、前室、聖所的四尊神像
  p.box(-26,1,-1,-24,5,1,AIR);p.box(-35,1,-5,-27,8,5,AIR);for(const u of[-33,-30])for(const w of[-3,2])p.box(u,1,w,u+1,8,w+1,TERRA);p.box(-38,1,-1,-35,5,1,AIR);p.box(-42,1,-6,-39,7,6,AIR);p.box(-45,1,-1,-42,5,1,AIR);p.box(-54,1,-2,-46,6,2,AIR);p.box(-62,0,-8,-24,0,8,REGPV);
  p.box(-54,1,-2,-54,2,2,N);for(const[w,k]of[[-2,TERRA+2],[-1,BXCO+6],[0,BXCO+9],[1,BXCO+6]]){p(-53,1,w,N);p(-54,3,w,k);p(-54,4,w,N)}p(-50,1,0,SANDSTONE);
  for(const s of[-1,1]){p.box(-18,1,s*9,-17,4,s*9,AIR);p.box(-26,1,s>0?10:-18,-16,5,s>0?18:-10,N);p.box(-25,1,s>0?10:-17,-17,4,s>0?17:-10,AIR);p(-21,5,s*13,GLOW)}for(const u of[-33,-29,-41,-46])for(const s of[-1,1])if(u!==-46)p(u,0,s*3,GLOW);for(const u of[-31,-40,-49])p(u,u===-31?9:u===-40?8:7,0,GLOW);p.chest(-52,1,2,1,2);p.chest(-23,1,15,1,1);
  // 往北 60 公尺：皇后娜芙塔莉的小神殿，立面寬 28 高 12，六尊 10 公尺立像
  const Z=-62;for(let y=1;y<=13;y++)for(let w=-15;w<=15;w++){const f=-Math.round(y*.12);p.box(f-5,y,Z+w,f,y,Z+w,y===13?CSAND:N);for(let u=f+1;u<=12;u++)p(u,y,Z+w,AIR);if((Math.abs(w)+2)%5===4&&y<12)p.box(f,y,Z+w,f+1,y,Z+w,SANDSTONE)}p.box(-8,14,Z-17,-1,15,Z+17,SANDSTONE);
  p.box(0,0,Z-16,10,0,Z+16,REGPV);for(const[w,q]of[[-12,1],[-8,0],[-4,1],[4,1],[8,0],[12,1]]){const b=(a,c,d,e,f,g,k=SANDSTONE)=>p.box(a,c,Z+w+d,e,f,Z+w+g,k);b(0,1,-1,1,4,1);b(2,1,-1,2,2,-1);b(1,5,-1,1,7,1);b(1,8,0,2,9,0);b(1,8,-1,1,8,1,q?SANDSTONE:TERRA);b(1,10,0,1,q?11:10,0,q?N:BXCO+6)}
  p.box(-26,1,Z-6,-1,7,Z+6,N);p.box(-7,1,Z-1,3,4,Z,AIR);p.box(-18,1,Z-5,-7,5,Z+4,AIR);for(const u of[-16,-13,-10])for(const w of[-3,2]){p.box(u,1,Z+w,u,5,Z+w,SANDSTONE);p(u,5,Z+w,BXCO+9)}p.box(-20,1,Z-1,-18,3,Z,AIR);p.box(-24,1,Z-3,-21,4,Z+2,AIR);p(-13,6,Z,GLOW);p(-22,5,Z,GLOW);p.chest(-23,1,Z+1,1,1)},
 karnak(p){// 卡納克：阿蒙神殿。原點是多柱廳中心，入口朝西（−u），往東走
  const N=SANDSTONE,gl=(u,y,w)=>(y%7===0?CSAND:(hash(u,y,w)<.12?PALE:N));
  // 塔門：牆面往內斜，中間開門，頂上有內凹的簷口
  const pyl=(U,t,L,H1,gw,gh,br)=>{for(let y=1;y<=H1;y++){const s=Math.round(y*.05),q=y>H1-2?-1:0,e=L-s-q,o=t-s-q;for(let w=-e;w<=e;w++){const top=br?H1-(hash(w>>3,9,1)*br|0)*(w>0?1.5:1):H1;if(y>top)continue;const a=Math.abs(w);if(a<=gw&&y<=gh)continue;if(a<gw+6&&y>gh+3)continue;for(let u=-o;u<=o;u++)if(Math.abs(u)>=o-1||a>=e-1||y>=top-1||a<=gw+3||y===1)p(U+u,y,w,y===H1-2?CSAND:gl(U+u,y,w))}}p.box(U-t,0,-gw,U+t,0,gw,REGPV);
    p.box(U-1,gh+1,-gw,U+1,gh+3,gw,CSAND);p.box(U,gh+2,0,U,gh+2,0,BXCO+6)};
  p.box(-190,0,-58,130,0,58,SANDSTONE);for(let u=-190;u<130;u++)for(let w=-4;w<=4;w++)p(u,0,w,Math.abs(w)===4?CSAND:REGPV);
  pyl(-134,7,56,43,4,27,0);pyl(-34,6,48,30,4,20,14);pyl(34,6,48,26,4,18,18);
  for(const s of[-1,1])for(const w of[18,34])for(const y of[24,33])p.box(-143,y,s*w,-125,y+2,s*w+1,AIR);
  // 公羊頭獅身像大道
  for(let u=-186;u<-146;u+=5)for(const s of[-1,1]){const W=s*9,b=(a,y,c,d,e,f,k)=>p.box(u+a,y,Math.min(W+c*s,W+f*s),u+d,e,Math.max(W+c*s,W+f*s),k||N);b(-1,1,-2,1,1,3);b(-1,2,-1,1,3,2);b(0,2,-3,0,2,-1);b(0,4,-1,0,5,0);p(u,4,W-s*2,N);p(u-1,4,W-s,DSTONE);p(u+1,4,W-s,DSTONE)}
  // 大庭院：兩側柱廊，中間塔哈爾卡的大柱（高 21 公尺）只剩一根站著
  for(const s of[-1,1]){for(let u=-122;u<=-46;u+=5){p.disc(u,1,s*46,1.6,N);for(let y=2;y<=12;y++)p.disc(u,y,s*46,y>9?1.8:1.3,y===9?CSAND:N);p.box(u-1,13,s*46-1,u+1,13,s*46+1,N)}p.box(-125,14,s*46-1,-42,15,s*46+1,N);p.box(-126,1,s*51-(s<0?1:0),-41,16,s*51+(s>0?1:0),N);p.box(-125,16,Math.min(s*45,s*50),-42,16,Math.max(s*45,s*50),N);p.box(-126,17,s*51,-41,17,s*51,CSAND);
   for(let i=0;i<5;i++){const u=-104+i*8,h=s>0&&i===2?19:2+hash(i,s,3)*5|0;for(let y=1;y<=h;y++)p.disc(u,y,s*8,y>16?2+(y-16)*.6:1.6,y%6===0?CSAND:N);if(h>18)p.box(u-1,20,s*8-1,u+1,21,s*8+1,N)}}
  // 第二塔門前的拉美西斯二世立像（15 公尺）
  for(const s of[-1,1]){const b=(a,y,c,d,e,f,k=TERRA+1)=>p.box(-44+a,y,s*9+c,-44+d,e,s*9+f,k);b(-2,1,-2,2,2,2,N);b(-1,3,-1,1,8,1);b(-2,3,s>0?-1:1,-2,4,s>0?-1:1);b(-1,8,-2,1,12,2);b(-1,13,-1,1,15,1);b(-2,14,0,-2,14,0);b(-1,16,0,0,17,0)}
  // 多柱廳 103×53：外牆、134 根大柱
  for(const s of[-1,1])p.box(-28,1,s*51,28,16,s*51,N);for(let u=-28;u<=28;u++)for(const s of[-1,1])for(let y=3;y<=13;y++)if(hash(u>>1,y>>1,s)<.35)p(u,y,s*50,CSAND);for(const s of[-1,1]){p.box(-8,1,s*50-(s<0?1:0),-6,5,s*50+(s>0?1:0),AIR);for(let y=1;y<=5;y++)p.box(-8,y,s*51,-6,y,s*51,AIR)}
  const cs=(u,y,w,r,h,big)=>{p.disc(u,1,w,r+.8,N);for(let y=2;y<=h;y++){let R=r;if(big&&y>h-5)R=r+[.2,.6,1.2,1.7,1.7][y-h+4];if(!big&&y>h-4)R=r+[.4,.5,.2,0][y-h+3];const band=y%5===0||y===h-(big?5:4);p.disc(u,y,w,R,(a,c)=>{if(Math.hypot(a,c)<R-1.4&&y<h)return N;if(band)return CSAND;const e=hash(u+a,y,w+c);return e<.05?TERRA:e<.08?BXCO+8:e<.2?PALE:N})}p.box(u-1,h+1,w-1,u+1,h+1,w+1,N)};
  for(let i=0;i<6;i++)for(const s of[-1,1])cs(-22+i*9-.5|0,0,s*5,1.8,21,1);
  for(const s of[-1,1])for(let j=0;j<7;j++)for(let i=0;i<9;i++){if(j===0&&(i===0||i===8))continue;cs(-24+i*6,0,s*(12+j*6),1.3,14,0)}
  // 石樑和高窗：中間高、兩側低，光從石格窗斜照進來
  for(const s of[-1,1]){p.box(-27,23,s*5-1,27,24,s*5+1,N);for(let j=0;j<7;j++)p.box(-27,16,s*(12+j*6)-1,27,17,s*(12+j*6)+1,N);for(let u=-27;u<=27;u++){const g=((u+27)%9)>2;for(let y=18;y<=24;y++)p(u,y,s*11,g&&y<24?BXPN+1:N)}p.box(-27,25,Math.min(s*4,s*11),27,25,Math.max(s*4,s*11),N);for(let u=-27;u<=27;u++)for(let w=12;w<=48;w++)if(hash(u>>2,4,s*w>>2)<.42)p(u,18,s*w,N)}
  for(let u=-27;u<=27;u++)for(let w=-4;w<=4;w++)if(hash(u>>2,8,w>>2)<.4)p(u,25,w,(u+w)%4?BXCO+9:BXCO+6);
  // 東側：圖特摩斯一世（20 公尺）和哈謝普蘇（30 公尺）的方尖碑、聖所
  const ob=(u,w,h)=>{p.box(u-2,1,w-2,u+2,1,w+2,N);for(let y=2;y<=h;y++){const f=y>h-3?0:1;p.box(u-(y<h*.55?1:f?1:0),y,w-(y<h*.55?1:f?1:0),u+(y<h*.55?1:0),y,w+(y<h*.55?1:0),y%6===3?TERRA+1:TERRA)}};
  ob(46,-9,20);ob(62,9,30);p.box(52,1,-40,55,9,-6,N);p.box(52,1,6,55,12,40,N);for(let i=0;i<14;i++){const u=70+hash(i,1,1)*40|0,w=(hash(i,2,1)-.5)*70|0;if(Math.abs(w)>9)p.box(u,1,w,u+2+(i%3),1+i%3,w+2,N)}
  for(const s of[-1,1]){p.box(84,1,s>0?4:-9,108,8,s>0?9:-4,TERRA);p.box(86,1,s>0?5:-8,106,6,s>0?8:-5,AIR);p.box(94,1,s*4,95,3,s*4,AIR)}p.box(84,9,-9,108,9,9,TERRA);p.box(107,1,-3,108,8,3,TERRA);p.box(97,1,-1,99,2,1,CSAND);p(104,8,0,GLOW);p(90,8,0,GLOW);p.chest(105,1,0,0,2);p.chest(-26,1,48,4,1);p.chest(-122,1,-48,5,1);
  for(let i=-24;i<=24;i+=12)for(const s of[-1,1])p(i+3,1,s*9,BRZ1)},
 nile(p){// 尼羅河碼頭和三角帆船（費盧卡，長 12 公尺、桅高 13 公尺）；原點在西岸
  p.box(-8,0,-3,12,0,3,PLANKS);for(let u=4;u<=12;u+=4)for(const w of[-3,3])p.box(u,-9,w,u,1,w,LOG);for(const w of[-3,3])p(12,2,w,LANTERN);p.chest(2,1,2,4,1);p.box(-6,1,2,-4,1,3,BARREL);
  const fl=(U,W,g)=>{for(let i=-6;i<=6;i++){const b=i<-4?1:Math.abs(i)>5?0:Math.abs(i)>3?1:2;for(let c=-b;c<=b;c++){p(U+c,-1,W+i,PLANKS);if(Math.abs(c)===b||Math.abs(i)===6)p(U+c,0,W+i,i%2?BXCO:BXCO+9);else p(U+c,0,W+i,AIR)}}p.box(U,0,W+2,U,9,W+2,LOG);for(let y=2;y<=13;y++){const z=Math.round(3-(y-2)*.45+0),n=Math.round((13-y)*.75);p(U,y,W+g*(z+1),LOG);for(let k=0;k<n;k++)p(U,y,W+g*(z-k),BXCO)}};
  fl(9,-14,1);fl(36,22,1);fl(28,-58,-1);fl(52,-30,1);fl(44,72,-1)}};
const regT=thmAdd({k:'egypt1',real:1,H:192,n:'真實比例・埃及',sn:'尼羅河通行證',d:'大金字塔 139 公尺，走進大走廊到國王墓室',in:'沙漠的風吹過來，金字塔就在那座高地上',R:1100,G:REGV,sp:[432,146,1.62,.05],fr:[437,152],fb:BXCO+6,pad:4,col:regCol,trees:regTrees,
 marks:[{k:'khufu',n:'胡夫金字塔',h:'高 139 公尺；北面石階走進去，可以上到國王墓室',u:0,w:-300,r:125,br:215,g:REGP,lod:4,a:[0,-128]},{k:'khafre',n:'卡夫拉金字塔',h:'高 136 公尺，頂端還留著外殼石；北面有入口',u:-322,w:39,r:115,br:165,g:REGP,lod:4,a:[0,-120]},{k:'menka',n:'孟卡拉金字塔',h:'高 61 公尺，底部包著紅花崗岩',u:-563,w:440,r:66,br:132,g:REGP,lod:4,a:[0,-66]},{k:'sphinx',n:'人面獅身像',h:'長 74 公尺、高 20 公尺，望著東方的日出',u:329,w:134,r:42,br:113,g:REGV,lod:2,a:[43,0]},{k:'simbel',n:'阿布辛貝神殿',h:'四尊 20 公尺坐像，走進山裡 60 公尺',u:480,w:600,r:42,br:88,g:REGV,lod:2,a:[34,0]},{k:'nile',n:'尼羅河碼頭',h:'三角帆船停在河邊',u:556,w:210,r:20,br:92,g:REGV,lod:2,a:[-12,0]},{k:'karnak',n:'卡納克神廟',h:'過橋往東；多柱廳有 134 根石柱',u:876,w:150,r:60,br:202,g:REGV,lod:4,a:[-170,0],s:140}],
 zone(u,w){return Math.abs(u-regRiv(w))<62?'尼羅河':u>regRiv(w)?'東岸':regLot(u,w)?'納茲雷特村':u<260?'吉薩高地':'河谷'},
 loot:()=>[[GINGOT,2,6,.6],[EMERALD,3,8,.55],[BREAD,2,4,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]],spawn:()=>regSpawn(),sky:regSky,
 onStamp(n,N){if(n===N)achieve('regall')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},t=(c,...q)=>{g.fillStyle=c;g.beginPath();g.moveTo(q[0],q[1]);g.lineTo(q[2],q[3]);g.lineTo(q[4],q[5]);g.fill()};R('#7ab4e4',0,0,120,72);R('#f4e0b4',0,34,120,20);t('#e2c07c',28,56,64,12,100,56);t('#b48c4c',64,12,100,56,76,56);t('#ecd090',0,56,22,24,48,56);t('#c09a58',22,24,48,56,32,56);R('#e8c884',0,56,120,16);R('#c89c5c',74,54,34,9);R('#c89c5c',104,60,14,3);R('#d8b070',94,42,12,14);R('#b88a4c',92,46,2,10);R('#b88a4c',106,46,2,10);R('#5a4028',102,47,2,2)}});
for(const m of regT.marks)if(REGB[m.k])m.build=REGB[m.k];
/* 駱駝在高地和村子邊走動，可以騎 */
function regSpawn(){let n=0;for(const m of mobs)if(m.type==='camel')n++;if(n>=4||Math.random()<.5)return;const A=Math.random()*6.283,r=18+Math.random()*22,x=Math.floor(P.p.x+Math.cos(A)*r),z=Math.floor(P.p.z+Math.sin(A)*r),u=x-THX,w=z-regT.Z;if(!loadedAt(x,z)||Math.abs(u-regRiv(w))<70)return;const h=regH(u,w),c=chunks.get(K(x>>4,z>>4));if(!c||c.hmap[(x&15)+(z&15)*CS]>h+1)return;const m=spawnMob('camel',x+.5,h+1.05,z+.5);if(m)m.home=[x+.5,h+1,z+.5]}
ACHV.push(['regall','尼羅河之旅','走遍真實比例的埃及']);
/* ==================== 第二個世界：泰姬瑪哈陵、佩特拉、聖索菲亞 ====================
   實際尺寸／遊戲尺寸：
   泰姬瑪哈陵 總高 73、基座 95×95 高 6.7、本體 57×57、宣禮塔 41.6／73、95×95×6、57×57、41；花園 300×300／同；大門高 30／30
   佩特拉卡茲尼神殿 立面 25×39、主室 12×12／25×39、13×13；蛇道實長 1200，這裡只做最後 230 公尺，寬 3～10、壁高 60 以上
   聖索菲亞大教堂 長 82 寬 73、圓頂內徑 31、離地 55.6、宣禮塔約 60／約 86（含外前廳）×73、31、56、60 */
const REG2=12;
const regSiq=w=>-430+Math.sin((w-60)/26)*15*regC((w-68)/30,0,1)+Math.sin(w/11)*2.5*regC((w-68)/30,0,1),regSiqW=w=>2.2+1.6*(1+Math.sin(w/19))+(w>270?(w-270)*.25:0);
/* 佩特拉的岩山高度（離地）；0 是平地 */
function regRock(u,w){const e=Math.hypot((u+430)/135,(w-140)/185);if(e>1)return 0;let h=regS((1-e)*3.4)*(58+7*Math.sin(u/21+w/37)+5*Math.sin(w/16-u/29)+2*Math.sin((u-w)/6));
  const s=w>60&&w<330?Math.abs(u-regSiq(w))-regSiqW(w)-Math.sin(w/3.1+u*.3)*.4:99;if(s<0)return 0;if(w>40&&w<=72&&Math.hypot((u+430)/(34+Math.sin(w/3)*1.5),(w-47)/25)<1)return 0;if(w<=48&&w>39&&Math.abs(u+430)<17)return 0;
  if(s<9&&w>62)h=Math.min(h,46+s*2.2+4*Math.sin(w/8));return Math.max(0,Math.round(h))}
const regStr=(u,y,w)=>{const q=y+2.6*Math.sin(u/17)+2.2*Math.sin(w/13)+hash(u>>1,y,w>>1),k=((q%13)+13)%13;return k<4?ROSES:k<6?TERRA:k<9.5?ROSES:k<10.5?TERRA+1:k<11.4?TERRA+2:TERRA};
function regCol2(u,w,set){set(0,BEDROCK);const G=REG2;for(let y=1;y<G-2;y++)set(y,STONE);set(G-2,DIRT);set(G-1,DIRT);const a=Math.abs(u),e=hash(u,3,w);
  if(u<-280){const h=regRock(u,w);const t=regS((-280-u)/30);set(G-1,SAND);set(G,e<t?(e<.06?RSAND:SAND):GRASS);if(h>0)for(let y=1;y<=h;y++)set(G+y,regStr(u,y,w));else if(w>60&&w<330&&Math.abs(u-regSiq(w))<regSiqW(w)+1)set(G,e<.35?COBBLE:e<.5?TERRA:SANDSTONE);return}
  if(w<-232&&u<300){const s=-232-w;if(s<130){for(let y=G-6;y<G;y++)set(y,s<4?SAND:WATER);if(s>=4)set(G-7,SAND);if(s<4)set(G,SAND);return}}
  if(u>300){regCity(u-430,w-40,set,e);return}
  if(a<=152&&w>=-228&&w<=202){
    if(a>=150||w>200&&a>24){set(G,TERRA);for(let y=1;y<=8;y++)set(G+y,y===7?BXCO:y===8&&(u+w&1)?AIR:y===8?TERRA:(y%3===0?TERRA+2:TERRA));return}
    if(w<-100){set(G,(u+3*w)%7===0||a%12===0||(w+4)%12===0?BXCO+1:TERRA);return}
    const c=w-50,b=Math.abs(c),x=Math.min(a,b);let t=GRASS;if(a<=11&&b<=11){if(a>9||b>9||a>6||b>6){set(G,CALCITE);set(G+1,CALCITE)}else{set(G,WATER);set(G-1,BXCO+8);set(G+1,a===6||b===6?CALCITE:WATER)}return}
    if(x<=3){set(G-2,BXCO+8);set(G-1,WATER);set(G,WATER);if((a===0&&b%12===6||b===0&&a%12===6))set(G,SEALAN);return}if(x===4)t=CALCITE;else if(x<=9)t=(u+w)%3===0?TERRA+2:TERRA;else if(x===10)t=CALCITE;else if(Math.abs(a-75)<=2||Math.abs(b-75)<=2)t=TERRA;else if(Math.abs(a-75)===3||Math.abs(b-75)===3)t=CALCITE;else if(e<.02)set(G+1,[FLOWER_R,FLOWER_Y,WFL+3][e*150|0]);set(G,t);return}
  if(a<26&&w>200&&w<330)set(G,(u+w)%9===0?BXCO+1:TERRA);else{set(G,GRASS);if(e<.03&&e>.012)set(G+1,TALLGRASS)}}
/* 聖索菲亞廣場：石板廣場、草坪、噴水池，外圈是伊斯坦堡的老木屋 */
function regCity(u,w,set,e){const G=REG2,a=Math.abs(u),b=Math.abs(w);let t=(u%4===0||w%4===0)?BXCO+1:e<.5?PALE:BXCO+1;
  const f=Math.hypot(u+92,w);if(f<15){if(f<12){set(G-1,BXCO+8);set(G,WATER);if(f<1.5)for(let y=0;y<3;y++)set(G+y,CALCITE);return}set(G,CALCITE);if(f>=13.5)set(G+1,CALCITE);return}
  if(u<-56&&a<128&&b>12&&b<48&&f>22)t=GRASS;if(t===GRASS&&e<.05)set(G+1,[FLOWER_R,FLOWER_Y,WFL+1,WFL+2][e*80|0]);
  if((b>72||u>66||u<-134)&&u<240&&b<250){const i=Math.floor(u/15),j=Math.floor(w/17),x=u-i*15,z=w-j*17,q=hash(i,8,j);if(j%4===0||i%5===0||q<.15){set(G,ROAD);return}
    if(x>0&&x<13&&z>0&&z<13){set(G,PLANKS);const H0=q<.5?7:10,K=[BXCO+8,TERRA,BXCO+6,CALCITE,BXCO+11,TERRA+2][q*611%6|0],ex=x===1||x===12,ez=z===1||z===12;if(ex||ez)for(let y=1;y<=H0;y++){const m=(y-1)%3,c=ex?z:x;set(G+y,ex&&ez?CALCITE:y<=2&&ez&&z===12&&(c===6||c===7)?AIR:m===1&&c%3===2?(q*c*7%1<.4?LITW:GLASS):m===2&&y>3?BXWD+1:K)}else{for(let y=3;y<=H0;y+=3)set(G+y,PLANKS);if(x===3&&z===3)set(G+1,LANTERN)}
      const r=Math.min(x,13-x);for(let y=0;y<=r-1&&y<6;y++)if(y===r-1||ez)set(G+H0+1+y,BRICK);return}t=ROAD}
  set(G,t)}
function regTrees2(u,w,put){const G=REG2,a=Math.abs(u),e=hash(u,7,w);if(u<-280)return;
  if(u>300){const x=u-430,z=w-40;if(x<-60&&x>-128&&Math.abs(z)>12&&Math.abs(z)<48&&x%11===0&&z%9===0&&Math.hypot(x+92,z)>20)regTree(u,w,put,5);return}
  if(a<150&&w>-98&&w<200){const b=Math.abs(w-50),cy=(a===12&&b>14&&w%8===0)||(b===12&&a>14&&a%8===0);if(cy){for(let y=1;y<=8;y++)for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if((!i||!j)&&(y<7||!i&&!j)&&(y>1||!i&&!j))put(u+i,G+y,w+j,i||j||y>6?PINE:LOG,1);return}
    if(e<.0045&&a>20&&b>20&&Math.abs(a-75)>7&&Math.abs(b-75)>7)regTree(u,w,put,5+(e*2e3|0)%4);return}
  if(a<=156&&w>-232&&w<206||w<=-226||a<30&&w>200)return;if(e<.004)regTree(u,w,put,5+(e*2e3|0)%4)}
function regTree(u,w,put,h){const G=REG2;for(let y=1;y<=h;y++)put(u,G+y,w,LOG,1);for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++)for(let b=-1;b<=3;b++)if(a*a+c*c+(b-1)*(b-1)*1.6<9.5)put(u+a,G+h+b,w+c,LEAVES)}
/* 尖拱：s 離中線多遠、y 高度；w 半寬、h1 直的部分、h 總高 */
const regArch=(s,y,w,h1,h)=>y<=h1?s<=w:y<=h&&s<=w*Math.pow(Math.max(0,1-Math.pow((y-h1)/(h-h1+.6),1.7)),.75);
/* 洋蔥圓頂的外形：t 0（底）～1（尖） */
const regBulb=(t,r)=>t<.28?r*(.93+.25*t):r*Math.pow(Math.max(0,1-Math.pow((t-.28)/.72,1.55)),.72);
const regOnion=(p,U,Y,W,r,h,k,th=1.6)=>{for(let y=0;y<=h;y++){const R=regBulb(y/h,r),q=regBulb(Math.min(1,(y+1)/h),r);p.disc(U,Y+y,W,R,(a,c)=>Math.hypot(a,c)>Math.min(R,q)-th||y===h?k:AIR)}};
const regFin=(p,U,Y,W,h)=>{for(let y=0;y<h;y++)p(U,Y+y,W,GOLDL);if(h>5){p.disc(U,Y+1,W,1,GOLDL);p.disc(U,Y+4,W,1,GOLDL)}};
/* 小涼亭：八根柱子撐著圓頂 */
const regChat=(p,U,Y,W,r,k,h=5,dk=k)=>{p.disc(U,Y,W,r+.6,k);for(let i=0;i<8;i++){const t=i*Math.PI/4+.39;p.box(Math.round(U+Math.cos(t)*r),Y+1,Math.round(W+Math.sin(t)*r),Math.round(U+Math.cos(t)*r),Y+h,Math.round(W+Math.sin(t)*r),k)}p.disc(U,Y+h+1,W,r+1,k);regOnion(p,U,Y+h+2,W,r,Math.round(r*1.5),dk);regFin(p,U,Y+h+3+Math.round(r*1.5),W,3)};
/* 紅砂岩建築：長 2a、深 2b，正面在 +f 方向；清真寺和對面的客舍共用 */
const regRed=(p,U,W,dir)=>{const q=(f,y,s,k)=>p(U+dir*f,y,W+s,k);for(let y=1;y<=21;y++)for(let s=-28;s<=28;s++)for(let f=-11;f<=12;f++){const a=Math.abs(s),pi=a<=9,top=pi?21:15;if(y>top||f>11&&!pi)continue;const e=a===28||f===-11||f===(pi?12:11)||y===top;let k=e?(y===top||y===top-2||a===9||a===28?CALCITE:TERRA+(hash(s,y,f)<.25?2:0)):TERRA;
    const big=regArch(a,y,6,10,17),sm=regArch(Math.abs(a-18),y,5,6,11);if(f>4&&(big||sm))k=AIR;else if(f>-9&&f<=4&&y<=12&&a<=26&&!(Math.abs(a-11)<=1&&Math.abs(f+2)>3))k=y===12?CALCITE:AIR;else if(f>=3&&f<=4&&regArch(a,y,3,6,9))k=AIR;else if(f>=3&&f<=4&&regArch(Math.abs(a-18),y,2,4,7))k=AIR;else if(f===-9&&regArch(a,y,3,5,9))k=CALCITE;if(k===AIR&&!(y>0))continue;q(f,y,s,k)}
  for(const[s,r]of[[0,7],[-18,6],[18,6]]){p.disc(U-dir*2,16,W+s,r,CALCITE);for(let y=0;y<(s?3:6);y++)p.disc(U-dir*2,16+y,W+s,r-.5,CALCITE);regOnion(p,U-dir*2,s?19:22,W+s,r,s?10:12,CALCITE);regFin(p,U-dir*2,s?30:35,W+s,4)}
  for(const s of[-28,28])for(const f of[-11,11]){for(let y=1;y<=17;y++)p.disc(U+dir*f,y,W+s,2,y%6===0?CALCITE:TERRA);regChat(p,U+dir*f,18,W+s,2,CALCITE,3)}for(const s of[-18,0,18])p(U,12,W+s,GLOW)};
const REGB2={
 taj(p){const M=CALCITE,N=BXCO;
  // 紅砂岩平台上的白色大理石基座：95 公尺見方、高 6
  for(let y=1;y<=6;y++)for(let k=-47;k<=47;k++)for(const s of[-47,47]){const v=y<5&&Math.abs(((k%7)+7)%7-3)<=2&&y>1&&!(Math.abs((((k%7)+7)%7)-3)===2&&y===4)?BXCO+1:y===6?N:M;p(k,y,s,v);p(s,y,k,v)}
  for(let u=-47;u<=47;u++)for(let w=-47;w<=47;w++)p(u,6,w,Math.max(Math.abs(u),Math.abs(w))===47?N:((u>>1)+(w>>1))%2?M:N);for(let k=-47;k<=47;k+=1)for(const s of[-47,47]){if(k%2===0&&Math.abs(k)>4||s<0&&k%2===0)p(k,7,s,BXSL+9);if(k%2===0)p(s,7,k,BXSL+9)}
  // 南面往兩側下去的階梯
  p.box(-3,1,48,3,6,50,M);for(let i=0;i<6;i++){p.box(3,i+1,48,9-i,i+1,50,N);p.box(-9+i,i+1,48,-3,i+1,50,N)}p.box(-3,7,47,3,7,47,AIR);
  // 本體：57 公尺見方、四角切斜。四面完全對稱，用 d（離牆面多深）和 s（離中線多遠）判斷
  for(let y=7;y<=38;y++)for(let u=-29;u<=29;u++)for(let w=-29;w<=29;w++){const a=Math.abs(u),b=Math.abs(w),mx=Math.max(a,b),s=Math.min(a,b),c=a+b,pi=s<=11&&mx>=22,top=pi?38:31;if(y>top||mx>28&&!pi||c>47)continue;
    const d=(pi?29:28)-mx,dc=(47-c)*.7,sc=Math.abs(a-b)*.7;let k=M;const Y=y-6;
    // 大拱門（高 26）、側邊兩層小拱、斜角兩層小拱
    if(pi&&regArch(s,Y,7,16,26)&&d<=6)k=d===6?(regArch(s,Y,2,4,7)?AIR:regArch(s,Y,2,14,18)&&Y>10?BXPN:Y===9||Y===10?N:M):AIR;
    else if(!pi&&d<=4&&mx>s+3&&(regArch(Math.abs(s-16),Y,3,7,11)||Y>13&&regArch(Math.abs(s-16),Y-13,3,6,10)))k=d===4?(Math.abs(s-16)<=1&&(Y>1&&Y<8||Y>14&&Y<20)?BXPN:BXCO+1):AIR;
    else if(!pi&&dc<4&&s>17&&(regArch(sc,Y,2.4,7,11)||Y>13&&regArch(sc,Y-13,2.4,6,10)))k=dc>=2.6?(sc<1&&(Y>1&&Y<8||Y>14&&Y<20)?BXPN:BXCO+1):AIR;
    else if(d===0||!pi&&dc<.8){const fr=pi?(s===9||Y===29):0;// 黑色書法鑲邊、拱肩的寶石花紋
      if(fr)k=(s===9?Y:s)%2?BXCO+2:N;else if(pi&&(s===11||Y===32))k=N;else if(pi&&Y>17&&Y<28&&s<8&&hash(s,Y,3)<.28)k=[TERRA,BXCO+7,BXCO+6][hash(s,Y,5)*3|0];else if(!pi&&(Y===25||Y===12||Y===13))k=N;else if(!pi&&Y===24)k=(s+Y)%2?BXCO+1:N}
    // 室內：八角形主室（直徑 17.7）、四個角室、連通的走道
    const o=Math.max(mx,c*.7071);if(o<=9&&Y<=16)k=AIR;else if(o<=9&&Y>16&&Math.hypot(o,(Y-16)*1.25)<=9.2)k=AIR;else if(o<=10.2&&Y===16)k=s%4===0?SEALAN:N;else if(o<=10.2&&Y===8&&s%5===0)k=SEALAN;const x=a-17,z=b-17;if(Math.max(Math.abs(x),Math.abs(z),(Math.abs(x)+Math.abs(z))*.7071)<=4&&Y<=8)k=Y===8&&Math.hypot(x,z)>2.5?M:AIR;
    if(Y<=4&&(s<=1&&mx<24||Math.abs(s-16)<=1&&mx<19&&s>0))k=AIR;p(u,y,w,k)}
  for(const s of[-1,1])for(const t of[-1,1]){p.box(Math.min(s*2,s*14),7,t*16,Math.max(s*2,s*14),10,t*18,AIR);p.box(s*16,7,Math.min(t*2,t*14),s*18,10,Math.max(t*2,t*14),AIR);p.box(s*28,39,t*10,s*28,44,t*10,N);p.box(t*10,39,s*28,t*10,44,s*28,N);p(s*17,15,t*17,GLOW)}
  for(const s of[-1,1]){p.box(Math.min(s*8,s*18),7,-1,Math.max(s*8,s*18),10,1,AIR);p.box(-1,7,Math.min(s*8,s*23),1,10,Math.max(s*8,s*23),AIR)}
  // 屋頂女兒牆與大門楣上的小尖塔
  for(let k=-11;k<=11;k++)for(const s of[-29,29])if(k%2){p(k,39,s,N);p(s,39,k,N)}for(let k=12;k<=19;k++)for(const s of[-1,1])for(const t of[-28,28])if(k%2){p(s*k,32,t,N);p(t,32,s*k,N)}
  // 鼓座與大圓頂：最寬 28 公尺，尖端到 73
  for(let y=32;y<=43;y++)p.disc(0,y,0,y>41?13:12.4,(a,c)=>Math.hypot(a,c)>9.5?(y===42?BXCO+1:y===35||y===36?((a+c)%3?N:TERRA):M):y===32?M:AIR);regOnion(p,0,44,0,14.2,21,M,1.7);p.disc(0,63,0,2.6,N);p.disc(0,64,0,2,N);regFin(p,0,65,0,9);
  for(const s of[-1,1])for(const t of[-1,1])regChat(p,s*17,32,t*17,4.2,M,6);
  // 紀念碑：慕塔芝在正中央，沙賈汗在西側；外面圍著鏤空大理石屏風
  for(let u=-6;u<=6;u++)for(let w=-6;w<=6;w++){const o=Math.max(Math.abs(u),Math.abs(w),(Math.abs(u)+Math.abs(w))*.7071),r=Math.round(o);p(u,6,w,(u+w)%2?N:BXCO+2);if(r===5&&!(w>0&&Math.abs(u)<=1)){p(u,7,w,BXPN);p(u,8,w,BXPN);p(u,9,w,N)}}
  p.box(-1,7,-2,0,7,1,N);p.box(-1,8,-1,0,8,0,M);p.box(-3,7,-2,-3,8,1,N);p(-3,9,0,M);p(0,21,0,CHAIN);p(0,20,0,CHAIN);p(0,19,0,CHAIN);p(0,18,0,SEALAN);for(const s of[-1,1])for(const t of[-1,1]){p(s*8,6,t*4,SEALAN);p(s*4,6,t*8,SEALAN)}for(const s of[-1,1])for(const[y,q]of[[12,24],[24,24]]){p(0,y,s*q,LANTERN);p(s*q,y,0,LANTERN);for(let j=y+1;j<=31;j++){p(0,j,s*q,CHAIN);p(s*q,j,0,CHAIN)}}p.chest(5,7,-4,5,2);p.chest(17,7,-19,5,1);
  // 四座宣禮塔：41 公尺，微微往外傾（這裡是直的），三層陽台，頂上涼亭；裡面有升降光柱
  for(const s of[-1,1])for(const t of[-1,1]){const U=s*43,W=t*43;for(let y=7;y<=40;y++){const r=3.4-(y-7)*.028;p.disc(U,y,W,r,(a,c)=>Math.hypot(a,c)>r-1.2?(y%4===0?BXCO+1:M):AIR);if(y===18||y===29||y===40){p.disc(U,y,W,r+.6,N);p.disc(U,y+1,W,r+.6,BXPN,r-.4)}}p.disc(U,7,W,4.2,N,3.2);
    regChat(p,U,41,W,2.4,M,4);p.box(U,7,W,U,41,W,GLIFT);p.box(U-(s>0?4:0),7,W,U-(s>0?1:0)+(s>0?0:4),8,W,AIR);p(U,7,W,GLIFT);p(U,8,W,GLIFT);p.box(U,41,W,U,41,W,GLIFT);if(s<0&&t>0)p.chest(U+1,42,W,1,1)}
  // 兩側的清真寺（西）和客舍（東）
  regRed(p,-118,0,1);regRed(p,118,0,-1)},
 gate(p){// 大門（Darwaza）：高 30 公尺，紅砂岩配白色大理石書法
  const M=CALCITE;for(let y=1;y<=25;y++)for(let u=-21;u<=21;u++)for(let w=-16;w<=16;w++){const a=Math.abs(u),b=Math.abs(w),pi=a<=10,top=pi?25:20,D=pi?16:14;if(y>top||b>D)continue;const d=D-b,e=d===0||a===21||y===top;let k=e?(pi&&(a===10||a===8||y===24||y===22)?M:y===top||y===10?M:hash(u,y,w)<.2?TERRA+2:TERRA):TERRA;
    if(pi&&d<=7&&regArch(a,y,6,13,20))k=AIR;else if(pi&&regArch(a,y,3,6,9))k=AIR;else if(!pi&&d<=3&&(regArch(Math.abs(a-15),y,2.6,5,8)||y>10&&regArch(Math.abs(a-15),y-10,2.6,5,8)))k=d===3?M:AIR;else if(a<=9&&b<=8&&y<=15)k=AIR;else if(pi&&d===0&&y>13&&y<22&&hash(a,y,2)<.4)k=M;p(u,y,w,k)}
  p.box(-21,0,-16,21,0,16,BXCO+1);for(const s of[-1,1])for(const t of[-1,1]){for(let y=1;y<=24;y++)p.disc(s*21,y,t*14,3,y%8===0?M:TERRA);regChat(p,s*21,25,t*14,2.6,M,3)}for(const t of[-1,1])for(let i=-5;i<=5;i++){const u=i*2;p.box(u,26,t*15,u,27,t*15,M);if(i<5)p(u+1,28,t*15,M);p(u,28,t*15,M);p(u,29,t*15,M);p(u,30,t*15,GOLDL)}
  p(0,16,0,GLOW);p(-8,15,0,GLOW);p(8,15,0,GLOW);p.chest(8,1,-6,0,1)},
 petra(p){// 卡茲尼神殿：立面在 w=0、面向南（+w），整個從玫瑰色砂岩山壁刻出來；寬 25、高 39
  const K=ROSES,D=TERRA,L=TERRA+1,b=(u0,y0,z0,u1,y1,z1,k=K)=>p.box(u0,y0,z0,u1,y1,z1,k),sy=(u0,y0,z0,u1,y1,z1,k=K)=>{b(u0,y0,z0,u1,y1,z1,k);b(-u1,y0,z0,-u0,y1,z1,k)};
  b(-16,1,-9,16,42,-5,K);b(-14,1,-4,14,41,9,AIR);sy(13,1,-4,15,41,3,K);b(-13,0,-9,13,0,10,SANDSTONE);
  b(-13,1,-4,13,1,4,K);b(-13,2,-4,13,2,3,K);b(-3,1,5,3,1,5,K);// 台基與踏階
  const col=(u,z,y0,y1)=>{b(u-1,y0,z-1,u+1,y0,z+1,L);for(let y=y0+1;y<y1-1;y++)p.disc(u,y,z,1,hash(u,y,9)<.2?D:K);for(let y=y0+1;y<y1-1;y++)for(const[i,j]of[[-1,-1],[1,1],[-1,1],[1,-1]])if(y%1===0&&z>2)p(u+i,y,z+j,AIR);b(u-1,y1-1,z-1,u+1,y1-1,z+1,L);b(u-1,y1,z-1,u+1,y1,z+1,D)};
  // 下層：六根科林斯柱（約 12 公尺），中間四根撐著門廊
  b(-13,3,-4,13,15,-3,K);b(-7,3,-4,7,14,-2,AIR);sy(8,3,-3,12,15,-1,K);b(-7,3,-9,7,14,-3,AIR);for(const u of[-11,-7,-3,3,7,11])col(u,1,3,15);sy(9,5,-1,9,11,0,L);b(-13,16,-9,13,17,2,K);b(-13,18,-9,13,18,3,L);for(let u=-12;u<=12;u++)p(u,17,3,u%2?D:L);sy(8,6,0,10,9,0,D);sy(9,10,0,9,11,0,D);// 騎士浮雕
  // 中層：三角楣
  b(-13,19,-6,13,21,1,K);for(let i=0;i<=4;i++)b(-8+i*2,19+i,1,8-i*2,19+i,2,i%2?D:K);b(-1,23,2,1,23,2,L);b(-13,22,-6,13,22,1,L);
  // 上層：兩側斷開的山牆和中央的圓形小神殿
  b(-13,23,-7,13,38,-5,K);b(-13,23,-5,13,32,-4,D);for(const u of[-12,-7,7,12])col(u,-2,23,32);sy(9,24,-3,10,29,-3,L);p(9,30,-3,D);p(-9,30,-3,D);sy(6,33,-5,13,34,0,K);sy(6,35,-5,13,35,1,L);for(let i=0;i<4;i++)sy(6+0,36+i,-5,12-i*2,36+i,0,i%2?D:K);
  for(let y=23;y<=32;y++)p.disc(0,y,-2,2.4,K);for(let i=0;i<8;i++){const t=i*Math.PI/4;p.box(Math.round(Math.cos(t)*3.4),23,Math.round(Math.sin(t)*3.4)-2,Math.round(Math.cos(t)*3.4),32,Math.round(Math.sin(t)*3.4)-2,L)}p.disc(0,33,-2,4,K);p.disc(0,34,-2,4.4,L);for(let i=0;i<3;i++)p.disc(0,35+i,-2,3.6-i*1.2,i%2?D:K);b(0,38,-2,0,38,-2,L);p.disc(0,39,-2,1,L);p(0,40,-2,D);b(-1,25,1,1,29,1,D);p(0,30,1,L);b(0,24,1,0,30,2,D);
  // 門廊後的主室（13×13）與兩間側室
  b(-10,2,-28,10,16,-9,D);b(-7,3,-8,7,14,-3,AIR);b(-1,3,-11,1,10,-8,AIR);b(-2,3,-9,-2,11,-9,L);b(2,3,-9,2,11,-9,L);b(-2,11,-9,2,11,-9,L);b(-6,3,-24,6,13,-12,AIR);for(let w=-24;w<=-12;w++)for(let u=-6;u<=6;u++)p(u,2,w,(u+w)%2?K:L);
  for(const s of[-1,1]){b(s>0?8:-15,2,-9,s>0?15:-8,10,-2,D);b(s>0?9:-14,3,-8,s>0?14:-9,8,-3,AIR);b(s*8,3,-6,s*8,6,-5,AIR);p(s*12,9,-5,GLOW);b(s>0?7:-9,4,-19,s>0?9:-7,7,-17,AIR)}b(-1,4,-27,1,7,-25,AIR);b(0,4,-27,0,4,-26,L);
  for(const w of[-22,-18,-14])for(const s of[-1,1]){p(s*7,8,w,GLOW);p(s*3,14,w,GLOW)}p(0,15,-6,GLOW);p(0,14,-18,GLOW);p(-5,3,-23,BRZ1);p(5,3,-23,BRZ1);p(-6,3,-7,BRZ1);p(6,3,-7,BRZ1);p.chest(4,3,-14,5,2);p.chest(13,3,-7,5,1);b(-6,1,5,-4,1,6,L);b(5,1,6,8,1,7,D);for(const s of[-1,1])p(s*12,1,8,BRZ1)},
 siq(p){// 蛇道入口：殘存的拱門基座；峽谷裡有納巴泰人的水渠
  for(const s of[-1,1])p.box(s*7-1,1,-1,s*7+1,8,1,SANDSTONE);p.chest(6,1,4,5,0);p(-6,1,4,BRZ1);p(8,1,8,BRZ1)},
 sofia(p){// 聖索菲亞：正門朝西（−u），半圓形後殿朝東。用「裡面是空的」和「外殼」兩個條件逐格算出來
  const R=15.5,GO=BXCO+6,LD=BXCO+2,WALL=(u,y,w)=>{const e=hash(u>>1,y,w>>1);return y%7===0?TERRA+1:e<.18?BRICK:ROSES};
  const half=(e,w,y,r,c)=>e*e+w*w+Math.pow(Math.max(0,y-c),2)<=r*r,ex=(a,b,y,r)=>Math.hypot(a-26,b-10,Math.max(0,y-15))<=r;
  const nave0=(u,y,w)=>{const a=Math.abs(u),b=Math.abs(w);if(y<1)return false;if(a<=15&&b<=15)return y<=25||(y<=40?u*u+w*w+(y-25)*(y-25)<=481:(u*u+w*w)/(R*R)+(y-41)*(y-41)/225<=1);if(a>15&&half(a-15,w,y,R,25)&&a<=30)return true;if(ex(a,b,y,7)&&a<=32)return true;return u>0&&(a<=32&&a>26&&b<=6&&y<=17+Math.sqrt(36-b*b)||half(Math.max(0,a-32),w,y,6.4,17)&&a>=32)};
  const outer0=(u,y,w)=>{const a=Math.abs(u),b=Math.abs(w);if(a<=17&&b<=17&&y<=42)return 1;const d=Math.hypot(u,w);if(y>42&&(y<=46?d<=17.8:d*d/(17*17)+(y-41)*(y-41)/(16.4*16.4)<=1))return 2;if(a>17&&half(a-15,w,y,17.4,25)&&y>22)return 2;if(a<=33&&b<=36&&y<=24)return 1;if(b<=36&&b>17&&a>=9&&a<=17&&y<=40-Math.max(0,b-26)*1)return 1;if(ex(a,b,y,8.6)&&y>22)return 2;if(u>0&&half(Math.max(0,a-32),w,y,8,17)&&a>=32)return y>20?2:1;if(u<-33&&u>=-41&&b<=36&&y<=19)return 1;if(u<-41&&u>=-48&&b<=33&&y<=11)return 1;return 0};
  // 兩個條件先各算一次存表，下面查表（0 沒有、1 牆、2 圓頂殼；第 3 位是室內）
  const TB=new Uint8Array(95*77*61),ti=(u,y,w)=>(u+50)+(w+38)*95+y*7315;for(let y=0;y<=59;y++)for(let w=-37;w<=37;w++)for(let u=-49;u<=43;u++){const o=outer0(u,y,w);TB[ti(u,y,w)]=o|(o&&nave0(u,y,w)?4:0)}const outer=(u,y,w)=>TB[ti(u,y,w)]&3,nave=(u,y,w)=>TB[ti(u,y,w)]&4;
  for(let y=1;y<=57;y++)for(let u=-48;u<=42;u++)for(let w=-36;w<=36;w++){const o=outer(u,y,w);if(!o)continue;const a=Math.abs(u),b=Math.abs(w);let k;
    if(nave(u,y,w)){p(u,y,w,AIR);continue}
    const shell=!outer(u,y+1,w)||o===2;k=shell&&(o===2||y>20)?LD:WALL(u,y,w);
    // 靠室內的一面：下半大理石、上半金色馬賽克
    if(nave(u-1,y,w)||nave(u+1,y,w)||nave(u,y,w-1)||nave(u,y,w+1)||nave(u,y-1,w))k=y>23?(hash(u,y,w)<.06?GLOW:hash(u,y,w)<.16?BXCO+9:hash(w,y,u)<.12?CALCITE:y===24||y===41?BXCO+3:GO):y===12||y===23?(hash(u,y,w)<.3?GLOW:BXCO+3):y%6===0?(hash(u,y,w)<.12?GLOW:TERRA+2):(y>>1)%2?CALCITE:BXCO+1;
    // 圓頂底部一圈 40 扇窗
    if(y>=43&&y<=45&&o===2){const t=Math.atan2(w,u)/Math.PI*20;if(Math.abs(t-Math.round(t))<.24)k=GLASS}
    // 半圓頂、後殿的窗
    if(o===2&&a>17&&y>=27&&y<=29&&b<=12&&b%4===0)k=GLASS;if(u>36&&(y>=6&&y<=9||y>=13&&y<=16)&&(b===0||b===4))k=GLASS;
    // 南北兩面大拱下的牆：底層 5 拱、樓座 7 拱、上面兩排窗
    if(b>=16&&b<=17&&a<=14){if(y<=11){if(regArch(Math.abs(((u+33)%6)-3),y,2,7,10))k=AIR;else if(y<8)k=u%2?TERRA+2:COPG}else if(y>=13&&y<=22){if(regArch(Math.abs(((u+42)%4)-2),y-12,1,6,8))k=AIR;else if(y<19)k=COPG}else if(y>=26&&y<=29&&a<=13&&a%4!==2&&a%4!==3)k=GLASS;else if(y>=32&&y<=35&&a<=9&&a%4<2)k=GLASS}
    // 側廊與樓座
    else if(b>=18&&b<=34&&a<=31&&!(a>=10&&a<=16&&(b<=22||b>=31))){if(!ex(a,b,y,8)){if(y<=11&&y>=1)k=y===11&&((u+w)%6===0||(u-w)%6===0)?GO:y===11?CALCITE:AIR;else if(y>=13&&y<=22)k=y===22?((u+w)%5?GO:TERRA):AIR;if(k===AIR&&b===26&&a%8===4&&y<22)k=y%11<9&&y!==11?COPG:CALCITE;if(k===AIR&&y===13&&b===18)k=BXPN+1}}
    {if(ex(a,b,y,8)&&!ex(a,b,y,7)&&a<=32&&(b>10||a>28)&&b<=18){const m=(u+w*2)%3===0;if(y<=9||y>=13&&y<=19)k=m?TERRA+2:b>10?AIR:k;}}
    // 外牆的窗
    if(b>=35&&(y>=4&&y<=8||y>=15&&y<=19)&&a%5<2&&a<30&&!(a>8&&a<18))k=b===36||b===35?GLASS:k;
    // 內外前廳和九道門
    if(u<=-35&&u>=-39&&b<=34){if(y<=9)k=y===9?GO:AIR;else if(y>=12&&y<=17)k=AIR}if(u<=-43&&u>=-46&&b<=31&&y<=9)k=AIR;
    if(u<=-31&&u>=-34&&(b<=2&&y<=7||(b>=5&&b<=6||b>=9&&b<=10)&&y<=5))k=AIR;if(u<=-40&&u>=-42&&(b<=1&&y<=6||(b>=8&&b<=9||b>=16&&b<=17)&&y<=5))k=AIR;if(u<=-47&&(b<=1&&y<=5||(b>=16&&b<=17)&&y<=5))k=AIR;if(u<=-47&&y>=4&&y<=7&&b%5===3&&k!==AIR)k=GLASS;
    if(u<=-32&&u>=-34&&b<=8&&y>=13&&y<=17&&b%4<2)k=AIR;if(u<=-32&&u>=-34&&b>=24&&b<=26&&(y<=5||y>=13&&y<=17))k=AIR;if(u<=-32&&u>=-34&&b<=10&&y>=19&&y<=22&&b%4===0)k=GLASS;
    p(u,y,w,k)}
  for(let u=-48;u<=39;u++)for(let w=-36;w<=36;w++)if(outer(u,1,w))p(u,0,w,Math.abs(w)<=15&&Math.abs(u)<31?((u%8===0||w%8===0)?BXCO+2:CALCITE):(u+w)%4?CALCITE:BXCO+1);p.disc(8,0,-8,3,TERRA+2);p.disc(8,0,-8,2,BXCO+7);
  // 坡道上樓座：西北角的升降光柱通到樓座和屋頂
  p.box(-30,1,33,-30,24,33,GLIFT);p(-30,12,33,GLIFT);p(-30,24,33,GLIFT);p.box(-31,25,32,-29,27,34,AIR);p(-30,25,33,GLIFT);
  // 八面圓形大匾（直徑 7.5 公尺，墨綠底金字）、吊燈、講壇、壁龕
  for(const s of[-1,1])for(const t of[-1,1])for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){const d=Math.hypot(a,b);if(d<=4.1){const k=d>3.3?GOLDL:(Math.abs(a*3+b*5+t)%7<2&&d<3)?GOLDL:BXCO+7;p(s*12+a*1,18+b,t*15,k)}}
  for(const[u,w]of[[0,0],[-9,0],[9,0],[0,-9],[0,9],[-20,0],[20,0]]){const T=u||w?(Math.abs(u)>15?30:33):54;p.disc(u,6,w,2.4,LANTERN,1.4);p.box(u,7,w,u,T,w,CHAIN)}
  p.box(33,1,-1,34,5,1,CALCITE);p.box(35,1,-1,35,4,1,BXCO+9);for(let i=0;i<7;i++)p.box(19+i,1,8,19+i,1+i,8,CALCITE);p.box(26,1,8,27,6,9,CALCITE);p.box(26,7,8,27,8,9,AIR);p.box(26,9,8,27,9,9,BXCO+7);p(26,10,8,GOLDL);
  for(const s of[-1,1]){for(const u of[-24,-8,8,24]){p(u,10,s*29,GLOW);p(u,21,s*29,GLOW)}for(const w of[4,16,28]){p(-37,10,s*w,GLOW);p(-37,18,s*w,GLOW);p(-45,10,s*w,GLOW)}}
  for(let y=57;y<=60;y++)p(0,y,0,GOLDL);p.disc(0,58,0,1,GOLDL);
  // 四座宣禮塔：約 60 公尺；東南角那座是紅磚的
  for(const[u,w,k]of[[-44,-41,CALCITE],[-44,41,CALCITE],[41,-40,CALCITE],[41,40,BRICK]]){p.box(u-4,1,w-4,u+4,12,w+4,k);for(let y=13;y<=46;y++)p.disc(u,y,w,y<18?3.4:2.6,k);p.disc(u,38,w,3.2,k);p.disc(u,39,w,3.2,BXPN,2.4);for(let y=47;y<=60;y++)p.disc(u,y,w,2.6*(1-(y-47)/14),LD);p(u,61,w,GOLDL)}
  p.chest(30,1,-3,0,1);p.chest(-28,13,28,5,2);p.chest(-37,1,30,5,1)}};
const regT2=thmAdd({k:'taj1',real:1,H:96,n:'真實比例・泰姬陵與古城',sn:'古文明通行證',d:'泰姬瑪哈陵、佩特拉和聖索菲亞，走進去都是真的大小',in:'穿過大門，白色的陵墓就在水池的盡頭',R:720,G:REG2,sp:[0,194,0,.02],fr:[14,196],fb:BXCO+6,pad:4,col:regCol2,trees:regTrees2,
 marks:[{k:'taj',n:'泰姬瑪哈陵',h:'高 73 公尺；宣禮塔裡可以升上去',u:0,w:-162,r:66,br:162,lod:2,a:[0,56]},{k:'gate',n:'泰姬陵大門',h:'高 30 公尺的紅砂岩大門',u:0,w:218,r:24,br:32,lod:2,a:[0,26]},{k:'petra',n:'佩特拉卡茲尼神殿',h:'穿過蛇道，峽谷盡頭突然出現',u:-430,w:40,r:26,br:44,lod:2,a:[0,24]},{k:'siq',n:'佩特拉蛇道',h:'兩邊岩壁高 50 公尺以上的窄峽谷',u:-430,w:336,r:16,br:20,a:[0,10]},{k:'sofia',n:'聖索菲亞大教堂',h:'圓頂離地 55 公尺；門在西側',u:430,w:40,r:52,br:66,lod:2,a:[-60,0]}],
 zone:(u,w)=>u<-280?'佩特拉':u>300?'伊斯坦堡':w<-232?'亞穆納河':'阿格拉',sky(day){regSky(day*.45)},
 loot:()=>[[GINGOT,2,6,.6],[EMERALD,3,8,.55],[BREAD,2,4,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]],onStamp(n,N){if(n===N)achieve('regall2')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},O=(c,x,y,r)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};R('#f6c8a4',0,0,120,72);R('#fbe6cc',0,30,120,20);R('#5c8a4a',0,54,120,18);R('#f8f6f0',40,34,40,19);O('#f8f6f0',60,25,10);R('#f8f6f0',59,8,2,9);for(const x of[43,73]){O('#f8f6f0',x+2,31,4)}R('#c8c4bc',55,38,10,15);for(const x of[28,90]){R('#f8f6f0',x,18,3,36);O('#f8f6f0',x+1.5,17,2.6)}R('#f0ece4',22,53,76,3);R('#6aa8d8',56,56,8,16);for(const x of[50,68])for(let y=58;y<72;y+=6)R('#2e5a34',x,y,3,5)}});
for(const m of regT2.marks)if(REGB2[m.k])m.build=REGB2[m.k];
ACHV.push(['regall2','古文明通行證','走遍泰姬陵、佩特拉和聖索菲亞']);
