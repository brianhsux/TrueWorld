'use strict';
/* 真實比例：黎凡特與馬爾他。1 格 = 1 公尺。
   黎凡特 levant1，實際尺寸／遊戲尺寸：
   朱庇特神廟 基座 88×48、原有 54 根柱子（10×19）、現存 6 根、柱高約 20／89×49、54 個柱位、6、20
   巴克斯神廟 66×35、8×15 柱、高約 31（長寬高為記憶值）／67×35、8×15、約 31；大庭院 134×112（記憶值）／134×113
   傑拉什橢圓廣場 90×80、56 柱（另有一說 160）／90×80、56；列柱街 長 800／只做 200；哈德良拱門 中央拱約 11、原高約 21（記憶值）／11、21
   騎士堡 內外兩圈城牆、南面大斜坡，外圈約 200×140（估計）／約 200×140
   帕邁拉（復原樣貌）貝爾神廟聖區 約 205 見方、列柱大街 長 1200／205、只做 200；柱高 9.5 為記憶值
   五處實際相隔幾十到幾百公里，放在同一個世界，距離不是真的 */
const RLVG=16,rlvS=t=>{t=t<0?0:t>1?1:t;return t*t*(3-2*t)},rlvM=(a,n)=>((a%n)+n)%n,rlvR=(u,w,a,b)=>Math.hypot(u-a,w-b),rlvRnd=(s,y,w,h1)=>y<=h1?s<=w:s*s+(y-h1)*(y-h1)<=w*w+.6,rlvAr=(s,y,w,h1,h)=>y<=h1?s<=w:y<=h&&s<=w*Math.pow(Math.max(0,1-Math.pow((y-h1)/(h-h1+.6),1.7)),.75);
const rlvRot=(p,d)=>{const f=d==='E'?(x,z)=>[z,x]:d==='W'?(x,z)=>[-z,x]:d==='N'?(x,z)=>[x,-z]:(x,z)=>[x,z],q=(x,y,z,k,m)=>{const[u,w]=f(x,z);p(u,y,w,k,m)};q.box=(a,b,c,d2,e,g,k)=>{const[u,w]=f(a,c),[U,V]=f(d2,g);p.box(Math.min(u,U),b,Math.min(w,V),Math.max(u,U),e,Math.max(w,V),k)};
  q.disc=(x,y,z,r,k,ri=-1)=>{for(let a=-Math.ceil(r);a<=r;a++)for(let c=-Math.ceil(r);c<=r;c++){const t=Math.hypot(a,c);if(t<=r+.3&&t>ri+.3)q(x+a,y,z+c,typeof k==='function'?k(a,c,y):k)}};q.chest=(x,y,z,g,l)=>{const[u,w]=f(x,z),t={E:{5:1,4:0,1:5,0:4},W:{5:0,4:1,1:5,0:4},N:{5:4,4:5,1:1,0:0}}[d];p.chest(u,y,w,t?t[g]:g,l)};return q};
const rlvSt=(u,y,w)=>{const e=hash(u>>1,y,w>>1);return e<.76?SANDSTONE:e<.84?CSAND:PALE};
/* 羅馬柱：柱礎、柱身、科林斯柱頭 */
const rlvCo=(p,u,w,y,h,k,r=1)=>{p.box(u-1,y,w-1,u+1,y,w+1,k);if(r)for(let i=1;i<h-1;i++){p(u,y+i,w,k);p(u+1,y+i,w,k);p(u-1,y+i,w,k);p(u,y+i,w+1,k);p(u,y+i,w-1,k)}else p.box(u,y+1,w,u,y+h-2,w,k);p.box(u-1,y+h-1,w-1,u+1,y+h-1,w+1,SANDSTONE);if(r){p(u-2,y+h-1,w,SANDSTONE);p(u+2,y+h-1,w,SANDSTONE);p(u,y+h-1,w-2,SANDSTONE);p(u,y+h-1,w+2,SANDSTONE)}};
/* 圍柱式神廟，正面朝 +x。L 長 W 寬（基座），nl×nw 柱，pod 基座高，ch 柱高；keep 決定哪些柱子還站著；roof 蓋不蓋屋頂；side 門開在長邊（-z） */
function rlvTem(p,o){const{L,W,nl,nw,pod,ch,keep,roof,side}=o,X=L>>1,Z=W>>1,k=o.k||PALE,T=pod+ch;for(let x=-X;x<=X;x++)for(let z=-Z;z<=Z;z++){const e=Math.abs(x)===X||Math.abs(z)===Z;if(e)for(let y=1;y<pod;y++)p(x,y,z,y===1||y===pod-1?SANDSTONE:rlvSt(x+z,y,z));p(x,pod,z,e?SANDSTONE:(x%6===0||z%6===0)?BXCO+1:PALE)}
  const xs=[],zs=[];for(let i=0;i<nl;i++)xs.push(Math.round(-X+2+i*(L-5)/(nl-1)));for(let i=0;i<nw;i++)zs.push(Math.round(-Z+2+i*(W-5)/(nw-1)));const at=(x,z,i,s)=>{if(!keep||keep(i,s))rlvCo(p,x,z,pod+1,ch,k);else{const n=hash(x,3,z)*5|0;if(n)for(const[a,c]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]])p.box(x+a,pod+1,z+c,x+a,pod+n,z+c,k)}};
  xs.forEach((x,i)=>{at(x,zs[0],i,0);at(x,zs[nw-1],i,1)});zs.forEach((z,i)=>{if(i&&i<nw-1){at(xs[0],z,i,2);at(xs[nl-1],z,i,3)}});
  const en=(x,z)=>{p(x,T+1,z,SANDSTONE);p(x,T+2,z,rlvM(x+z,3)?PALE:BXCO+1);p(x,T+3,z,rlvM(x+z,4)===0?BXWD+1:SANDSTONE)};if(!o.nen)for(let x=-X+1;x<X;x++)for(let z=-Z+1;z<Z;z++){const m=Math.min(X-Math.abs(x),Z-Math.abs(z));if(m>3)continue;const s=Z-Math.abs(z)<=3?(z<0?0:1):x<0?2:3;if(keep){if(s>1)continue;const i=(x+X-2)/((L-5)/(nl-1));if(!keep(Math.floor(i+.35),s)||!keep(Math.ceil(i-.35),s))continue}en(x,z)}
  // 內殿
  if(o.cel){const[a0,a1,c,H]=o.cel;for(let x=a0;x<=a1;x++)for(let z=-c;z<=c;z++){const e=x<=a0+1||x>=a1-1||Math.abs(z)>=c-1;if(!e)continue;const dr=side?z<0&&Math.abs(x)<=3:x>=a1-1&&Math.abs(z)<=3;for(let y=1;y<=H;y++){if(dr&&y<=12)continue;const out=x===a0||x===a1||Math.abs(z)===c,t=x<=a0+1||x>=a1-1?z:x;let q=rlvSt(x,y,z);if(!out&&rlvM(t,6)===0)q=PALE;if(!out&&y%8===0)q=rlvM(t,3)?SANDSTONE:GLOW;if(!out&&rlvM(t,6)>1&&rlvM(t,6)<5&&(y>3&&y<7||y>11&&y<15))q=y===3||y===11?PALE:BXWD+1;if(y===H||y===1)q=SANDSTONE;p(x,pod+y,z,q)}}}
  if(roof)for(let x=-X;x<=X;x++)for(let z=-Z;z<=Z;z++){const a=Math.abs(z),y=T+4+Math.round((Z-a)*.42);p(x,y,z,roof);if(Math.abs(x)>=X-1)for(let i=T+4;i<y;i++)p(x,i,z,PALE);else if(rlvM(x,6)===0)p(x,T+3,z,BXWD+10);if(Math.abs(x)<X-1&&a<Z-3)p(x,T+3,z,rlvM(x,4)===0&&rlvM(z,4)===0?GLOW:BXWD+9)}
  // 正面（或長邊）的階梯
  const sw=o.sw||Math.round(Z*.6);for(let i=0;i<pod;i++){if(side)p.box(-sw,1,-Z-1-i,sw,pod-i,-Z-1-i,SANDSTONE);else p.box(X+1+i,1,-sw,X+1+i,pod-i,sw,SANDSTONE)}}
const rlvDr=(p,n,r0,r1,sd)=>{for(let i=0;i<n;i++){const t=hash(i,sd,1)*6.283,r=r0+hash(i,sd,2)*(r1-r0),u=Math.round(Math.cos(t)*r),w=Math.round(Math.sin(t)*r),q=hash(i,sd,3);if(q<.5)p.box(u,1,w,u+3,2,w+1,PALE);else p.box(u,1,w,u+1,1+(q*3|0),w+1,SANDSTONE)}};
const rlvKf=(u,w,a,b)=>Math.pow(Math.pow(Math.abs(u)/a,2.6)+Math.pow(Math.abs(w)/b,2.6),1/2.6);
const RLVB={
 jupiter(p){rlvTem(p,{L:89,W:49,nl:19,nw:10,pod:8,ch:20,k:PALE,keep:(i,s)=>s===1&&i>=9&&i<=14,sw:20});rlvDr(p,0,0,0,1);for(let i=0;i<16;i++){const u=-36+hash(i,2,9)*70|0,w=-16+hash(i,4,9)*28|0;p.box(u,9,w,u+3,10,w+1,hash(i,1,1)<.5?PALE:SANDSTONE)}p.chest(-30,9,8,5,2);p.chest(20,9,16,4,1)},
 bacchus(p){// 保存最好的一座：柱廊、完整的內殿和雕花大門；內殿盡頭有臺階通到神龕
  rlvTem(p,{L:67,W:35,nl:15,nw:8,pod:5,ch:18,k:SANDSTONE,cel:[-26,22,11,20],keep:(i,s)=>s!==1||i<4||i>8,sw:12});for(let i=0;i<4;i++)p.box(-24,6,-9,-14-i,6+i,9,PALE);for(const s of[-1,1])rlvCo(p,-19,s*5,10,9,PALE,0);p.box(-19,19,-6,-19,20,6,SANDSTONE);p.box(-22,10,-1,-22,14,1,BXCO);for(const s of[-8,8]){p(-10,6,s,BRZ1);p(10,6,s,BRZ1)}for(let y=6;y<=18;y++)for(const s of[-4,4])p(23,y,s,y%3?PALE:GOLDL);p.box(23,18,-4,23,18,4,PALE);p.chest(-16,10,7,1,2);p.chest(28,6,-13,5,0)},
 court(p){// 大庭院 134×112：三面是帶半圓龕的牆和柱廊，中間兩座祭壇塔、兩個水池
  for(let u=-67;u<=67;u++)for(let w=-56;w<=56;w++){const a=Math.abs(w),m=Math.min(67-u,56-a);p(u,0,w,(u%8===0||w%8===0)?BXCO+1:hash(u,1,w)<.8?SANDSTONE:PALE);if(m<3){const t=56-a<67-u?u:w,H=9+Math.floor(hash(t>>3,7,a>40?w>0?1:2:3)*5),c=rlvM(t+9,18)-9,nic=Math.abs(c)<=5;if(u===67&&a<=5)continue;for(let y=1;y<=H;y++){if(nic&&m>0&&rlvRnd(Math.abs(c),y,5,5)&&y<H)continue;p(u,y,w,y===H-1&&m===2?PALE:rlvSt(u+w,y,w))}}}
  for(let i=0;i<=20;i++){const u=-62+i*6;for(const s of[-1,1]){const h=hash(i,s+3,1)<.28;if(h)rlvCo(p,u,s*47,1,8,ROSES,0);else p.box(u,1,s*47,u,1+(hash(i,s,4)*3|0),s*47,ROSES)}}for(let i=-7;i<=7;i++)if(Math.abs(i)>1)rlvCo(p,58,i*6,1,hash(i,2,2)<.4?8:3,ROSES,0);
  p.box(-34,1,-10,-14,14,10,SANDSTONE);p.box(-33,1,-9,-15,13,9,AIR);p.box(-33,14,-9,-15,14,9,SANDSTONE);for(let y=1;y<=13;y++)for(let w=-9;w<=9;w++)if(y%5===0)p(-14,y,w,PALE);p.box(-14,1,-2,-14,5,2,AIR);p.box(-32,1,0,-32,14,0,GLIFT);p.box(-32,15,0,-32,16,0,AIR);p(-24,12,0,GLOW);p.box(4,1,-4,12,4,4,SANDSTONE);for(const s of[-1,1]){p.box(-24,1,s*30-4,-3,1,s*30+4,PALE);p.box(-23,1,s*30-3,-4,1,s*30+3,WATER)}
  // 東側門廊（十二根柱子）和臺階；六角形前庭沒有做
  for(let i=0;i<12;i++)rlvCo(p,74,-27+i*5-(i<6?1:-1),1,11,ROSES,0);p.box(72,12,-30,76,13,30,SANDSTONE);p.chest(-20,1,6,4,1);p.chest(40,1,-50,5,0)},
 krak(p){// 騎士堡：外圈城牆與圓塔、內圈高牆、南面的大斜坡（glacis）、中庭、哥德式迴廊、騎士廳、教堂
  const A=98,B=68,a2=62,b2=39,K=(u,y,w)=>{const e=hash(u>>1,y,w>>1);return e<.55?SANDSTONE:e<.62?CSAND:e<.93?PALE:BXCO+1};
  for(let u=-A;u<=A;u++)for(let w=-B;w<=B;w++){const f=rlvKf(u,w,A,B);if(f>1)continue;const g=rlvKf(u,w,a2,b2),d=(1-f)*B;
    if(d<4){const ga=u>80&&Math.abs(w)<=2;p(u,0,w,K(u,0,w));for(let y=1;y<=11;y++)if(!(ga&&y<=5))p(u,y,w,y===11?(d<1&&rlvM(u+w,4)<2?K(u,y,w):AIR):y===6&&d<1&&rlvM(u+w,7)===0?BXCO+3:K(u,y,w));continue}
    if(g>1){// 斜坡：南面和西面最厚
      const wd=w>0||u<-40?.3:.12,t=(g-1)/wd,h=t<1?Math.round(16*(1-t)):0;p(u,0,w,h?SANDSTONE:hash(u,1,w)<.6?GRASS:SAND);for(let y=Math.max(1,h-2);y<=h;y++)p(u,y,w,K(u,y,w));if(h&&t>.9)for(let y=1;y<=h;y++)p(u,y,w,K(u,y,w));continue}
    // 內堡：y=8 是中庭地面，四周兩層有拱頂的房間
    const ct=g<.6,wl=g>.93||g>=.6&&g<.65,rm=!ct&&!wl;for(let y=1;y<=22;y++){let k;if(ct)k=y<8?(y===7?SANDSTONE:AIR):y===8?((u%5===0||w%5===0)?BXCO+1:SANDSTONE):AIR;else if(y===22)k=g>.96&&rlvM(u+w,4)<2?K(u,y,w):AIR;else if(y===21||y===15||y===8)k=y===8?SANDSTONE:rlvM(u,7)===0||rlvM(w,7)===0?PALE:SANDSTONE;else if(wl)k=g>.93&&(y===12||y===18)&&rlvM(u+w,9)===0?BXPN+1:K(u,y,w);else k=y<8?AIR:((y===14||y===20)&&(rlvM(u,7)===3&&rlvM(w,7)===3))?GLOW:AIR;if(k!==AIR||y>=8)p(u,y,w,k)}}
  // 外圈圓塔十座、內圈五座大塔（南面三座最大）
  for(let i=0;i<12;i++){const t=(i+.5)*Math.PI/6,c=Math.cos(t),s=Math.sin(t),r=1/rlvKf(c,s,A,B),u=Math.round(c*r*.985),w=Math.round(s*r*.985);for(let y=1;y<=15;y++)p.disc(u,y,w,5,(a,b)=>{const d=Math.hypot(a,b);return y===15?(d>4&&rlvM(a+b,3)?K(a,y,b):AIR):d>3.2||y===14||y===1?((y===6||y===10)&&(a===0||b===0)&&d>4.4?BXCO+3:K(u+a,y,w+b)):AIR})}
  for(const[u,w,r,H]of[[-34,34,8,31],[0,37,9,33],[34,33,8,31],[-56,-8,7,28],[50,-24,7,28]]){for(let y=1;y<=H;y++)p.disc(u,y,w,r+Math.max(0,(10-y)*.35),(a,b)=>{const d=Math.hypot(a,b);if(y===H)return d>r-1.2&&rlvM(Math.round(Math.atan2(b,a)*r),4)<2?K(a,y,b):AIR;return y<9||d>r-2.2||y===H-1||y===22||y===15||y===8?((y===12||y===18||y===26)&&(a===0||b===0)&&d>r-.7?BXCO+3:K(u+a,y,w+b)):y%7===0&&a===0&&Math.abs(b)===Math.round(r-3)?GLOW:AIR})}
  // 東門：穿過外牆、斜坡道往上進內堡
  for(let u=52;u<=99;u++){const y=u>84?0:Math.min(8,Math.floor((85-u)/3.4)+0);for(let w=-4;w<=4;w++){const a=Math.abs(w);if(u<=84){if(a<=2){for(let i=1;i<=y;i++)p(u,i,w,i===y?COBBLE:SANDSTONE);p.box(u,y+1,w,u,y+5,w,AIR)}else if(u<70)for(let i=1;i<=y+6;i++)p(u,i,w,K(u,i,w));if(a<=2&&u<70)p(u,y+6,w,K(u,y+6,w))}else if(a<=2)p.box(u,1,w,u,5,w,AIR)}if(u<70&&u%5===0)p(u,y+5,2,GLOW)}p.box(34,9,-2,56,13,2,AIR);for(let u=88;u<=99;u++)p(u,0,0,COBBLE);p(99,4,-3,BRZ1);p(99,4,3,BRZ1);
  // 四面通中庭的門
  for(const[u,w]of[[0,-24],[-37,0],[0,24],[20,-23],[-20,23]])p.box(u-(u&&Math.abs(u)>30?4:1),9,w-(Math.abs(u)>30?1:3),u+(Math.abs(u)>30?4:1),12,w+(Math.abs(u)>30?1:3),AIR);
  // 迴廊與騎士廳（西側，27×8）、教堂（北側，21×9）
  p.box(-32,8,-14,-22,18,14,K(1,1,1));p.box(-31,9,-13,-26,16,13,AIR);p.box(-24,9,-13,-23,14,13,AIR);for(let w=-13;w<=13;w++){const c=rlvM(w,5);for(let y=9;y<=15;y++)p(-22,y,w,c===0?PALE:!rlvAr(Math.abs(c-2.5),y-8,2,3,6)?PALE:c===2&&y>12?BXPN+1:AIR);if(c===2||w===0){p.box(-25,9,w,-25,12,w,AIR)}if(c===0){p(-28,16,w,GLOW)}}p.box(-22,9,0,-22,13,1,AIR);p.box(-36,9,-1,-31,12,1,AIR);p.box(-29,9,-9,-28,9,9,BXWD+10);
  p.box(2,8,-21,24,20,-11,K(1,2,3));for(let u=3;u<=23;u++)for(let w=-20;w<=-12;w++)for(let y=9;y<=19;y++)p(u,y,w,rlvRnd(Math.abs(w+16),y-8,4,6)?AIR:y%2?PALE:SANDSTONE);p.box(2,9,-17,2,13,-15,AIR);p.box(20,9,-17,21,10,-15,CALCITE);p.box(24,12,-16,24,15,-16,SGLASS+2);for(let u=6;u<=18;u+=6)p(u,17,-16,LANTERN);
  p.box(5,9,33,5,32,33,GLIFT);p.box(5,33,33,5,34,33,AIR);p.box(-2,9,26,2,12,33,AIR);p.box(-6,9,30,6,11,36,AIR);p.box(5,9,33,5,32,33,GLIFT);p.box(-14,8,-3,-10,9,1,SANDSTONE);p.box(-13,9,-2,-11,9,0,WATER);for(const[u,w]of[[14,6],[14,-6],[-16,8]])rlvLamp(p,u,9,w);
  p.chest(-3,33,38,5,2);p.chest(22,9,-19,0,1);p.chest(-30,9,12,1,1);p.chest(88,1,-14,0,0)},
 oval(p){// 傑拉什橢圓廣場：90×80，56 根愛奧尼柱，石板沿著橢圓一圈圈鋪
  for(let u=-42;u<=42;u++)for(let w=-47;w<=47;w++){const f=Math.hypot(u/40,w/45);if(f<1.05)p(u,0,w,Math.floor(f*22)%3===0?BXCO+1:hash(Math.round(Math.atan2(w,u)*14),3,Math.floor(f*22))<.7?SANDSTONE:PALE)}
  const P=[];for(let i=0;i<63;i++){const t=(i+.5)/63*6.2832-1.5708,u=Math.cos(t)*40,w=Math.sin(t)*45;if(Math.abs(u)<8&&w<0||Math.abs(u)<7&&w>0)continue;P.push([Math.round(u),Math.round(w)])}while(P.length>56)P.splice(P.length>>1,1);for(const[u,w]of P)rlvCo(p,u,w,1,7,SANDSTONE,0);P.forEach(([u,w],i)=>{const n=P[i+1];if(n&&Math.hypot(n[0]-u,n[1]-w)<8)for(let j=0;j<=6;j++)p.box(Math.round(u+(n[0]-u)*j/6),8,Math.round(w+(n[1]-w)*j/6),Math.round(u+(n[0]-u)*j/6),8,Math.round(w+(n[1]-w)*j/6),PALE)});
  p.disc(0,1,0,2,SANDSTONE);rlvCo(p,0,0,2,9,PALE,0);p(0,11,0,LANTERN);for(const s of[-1,1])for(let i=0;i<4;i++)p(s*26,1,-24+i*16,LANTERN);p.chest(-36,1,3,1,1);
  // 西南高處的宙斯神廟（只剩幾根柱子）
  const q=(x,y,z,k)=>p(x-66,y,z+22,k);q.box=(a,b,c,d,e,f,k)=>p.box(a-66,b,c+22,d-66,e,f+22,k);rlvTem(q,{L:41,W:29,nl:12,nw:8,pod:6,ch:14,cel:[-14,12,8,9],keep:(i,s)=>s===1&&i<3||s===3&&i>4,nen:1,sw:9});p.chest(-70,7,22,1,1)},
 cardo(p){// 列柱街：路面 12 寬、斜鋪石板、車轍；兩側柱子和店面殘牆；北端四面門
  for(let w=-100;w<=100;w++){for(let u=-13;u<=13;u++){const a=Math.abs(u);p(u,0,w,a<=6?(rlvM(u+w,4)===0?BXCO+1:a===2?SANDSTONE:PALE):SANDSTONE)}for(const s of[-1,1])if(rlvM(w,5)===0){const h=hash(w,s+4,1);if(h<.82)rlvCo(p,s*8,w,1,w<-10?9:7,h<.3?PALE:SANDSTONE,0);else p.box(s*8,1,w,s*8,2,w,PALE);if(hash(w,s+4,1)<.82&&hash(w+5,s+4,1)<.82&&w<96)p.box(s*8,w<-10?10:8,w,s*8,w<-10?10:8,w+5,SANDSTONE)}
    for(const s of[-1,1]){const H=2+Math.floor(hash(w>>2,s+9,2)*5);if(rlvM(w,10)>3||rlvM(w,10)===0)for(let y=1;y<=H;y++)p(s*13,y,w,rlvSt(13,y,w))}}
  // 水神殿（西側，寬 22、兩層龕）
  for(let w=-11;w<=11;w++)for(let u=-20;u<=-13;u++){const c=Math.sqrt(Math.max(0,121-w*w))*.55,b=u<-13-c+1;p(u,0,w,PALE);if(b)for(let y=1;y<=13;y++)p(u,y,w,y===7||y===13?SANDSTONE:rlvM(w,5)===2&&(y>1&&y<6||y>8&&y<12)&&u>-13-c-1?(y===2||y===9?CALCITE:AIR):y<7?CU3:rlvSt(u,y,w));else p.box(u,1,w,u,13,w,AIR);if(u===-13)p(u,1,w,SANDSTONE);else if(!b)p(u,1,w,WATER)}
  // 四面門
  for(const a of[-1,1])for(const b of[-1,1])p.box(a>0?4:-7,1,-88+(b>0?4:-7),a>0?7:-4,8,-88+(b>0?7:-4),SANDSTONE);for(let u=-7;u<=7;u++)for(let w=-7;w<=7;w++){for(let y=5;y<=11;y++){const m=Math.max(Math.abs(u),Math.abs(w)),s=Math.abs(u)>=4?w:u;if(m>=4&&!rlvRnd(Math.abs(s),y,3,5))p(u,y,-88+w,y===11?PALE:SANDSTONE)}p(u,12,-88+w,SANDSTONE)}p(0,11,-88,GLOW);for(let w=-60;w<=80;w+=20)for(const s of[-10,10])p(s,1,w,LANTERN);p.chest(-11,1,30,1,1);p.chest(10,1,-60,0,1)},
 hadrian(p){// 哈德良拱門：三個拱，中央拱高 11；上半部是復原
  for(let u=-13;u<=13;u++)for(let w=-3;w<=3;w++)for(let y=1;y<=21;y++){const a=Math.abs(u);if(y>14&&a>12)continue;if(rlvRnd(a,y,3,8)||rlvRnd(Math.abs(a-8),y,1.4,4))continue;const f=Math.abs(w)===3;p(u,y,w,y===14||y===21?PALE:f&&(a===5||a===11)&&y<14?PALE:f&&Math.abs(a-8)<=1&&y>=8&&y<=11?BXWD+1:y===17&&f?BXCO+1:rlvSt(u,y,w))}for(const s of[-1,1])for(const a of[-11,-5,5,11]){for(let y=1;y<=13;y++)p(a,y,s*4,y<3?SANDSTONE:PALE);p(a,14,s*4,PALE)}for(let i=0;i<4;i++)p.box(-8+i*2,22+i,-2,8-i*2,22+i,2,SANDSTONE);p.chest(16,1,2,1,0);p(-15,1,5,LANTERN);p(15,1,5,LANTERN)},
 palmyra(p){// 帕邁拉凱旋門和列柱大街（復原樣貌）：從東邊的三拱門往西 200 公尺
  for(let u=-104;u<=84;u++){for(let w=-14;w<=14;w++)p(u,0,w,Math.abs(w)<=6?SAND:SANDSTONE);if(rlvM(u,5)===0&&Math.abs(u+10)>12)for(const s of[-1,1]){rlvCo(p,u,s*8,1,10,SANDSTONE,0);p.box(u,7,s*7,u,7,s*6,PALE);if(rlvM(u,10)===0){p.box(u,8,s*6,u,9,s*6,BXCO+2);p(u,10,s*6,BXCO+2)}}if(Math.abs(u+10)>12)for(const s of[-1,1]){p(u,11,s*8,PALE);p(u,12,s*8,rlvM(u,3)?SANDSTONE:PALE);for(let y=1;y<=7;y++)p(u,y,s*14,rlvM(u,8)<3&&y<5?AIR:y===7?PALE:rlvSt(u,y,s));for(let k=9;k<=13;k++)p(u,12,s*k,rlvM(u,5)===0?BXWD+10:BRICK);if(rlvM(u,10)===5)p(u,11,s*11,GLOW)}}
  // 四塔門：四個基座，各四根粉紅花崗岩柱
  for(const a of[-1,1])for(const b of[-1,1]){const U=-10+a*6,W=b*6;p.box(U-3,1,W-3,U+3,3,W+3,SANDSTONE);for(const c of[-2,2])for(const d of[-2,2])rlvCo(p,U+c,W+d,4,8,ROSES,0);p.box(U-3,12,W-3,U+3,13,W+3,PALE);p.box(U-2,14,W-2,U+2,14,W+2,SANDSTONE);p.box(U,4,W,U,7,W,CALCITE)}
  for(let w=-16;w<=16;w++)for(let u=88;u<=94;u++)for(let y=1;y<=17;y++){const a=Math.abs(w);if(y>12&&a>9)continue;if(rlvRnd(a,y,3.5,8)||rlvRnd(Math.abs(a-11),y,2,5))continue;const f=u===88||u===94;p(u,y,w,y===12||y===17?PALE:f&&(a===5||a===8||a===14)?PALE:f&&rlvM(y+w,4)===0?BXWD+1:rlvSt(u,y,w))}
  p.chest(-60,1,-11,5,1);p.chest(40,1,11,4,1);for(let u=-90;u<=70;u+=20)for(const s of[-3,3])p(u,1,s*2-(s>0?1:-1),LANTERN)},
 bel(p){// 貝爾神廟（復原樣貌；2015 年被毀）：205 見方的聖區，中間是圍柱式神廟
  const X=102;for(let t=-X;t<=X;t++)for(const s of[-1,1])for(const v of[0,1]){const u=v?t:s*X,w=v?s*X:t,gate=!v&&s<0&&Math.abs(t)<=4;for(let i=0;i<2;i++){const U=v?u:u-s*i,W=v?w-s*i:w;for(let y=1;y<=13;y++)if(!(gate&&y<=9))p(U,y,W,y===13?PALE:rlvM(t,8)===0&&!i?PALE:rlvM(t,8)===4&&y>4&&y<9&&!i?BXWD+1:rlvSt(U,y,W))}if(rlvM(t,8)===0&&Math.abs(t)<=88&&!gate){const c=X-13;rlvCo(p,v?t:s*c,v?s*c:t,1,10,PALE,0)}if(Math.abs(t)<=X-13)for(let i=2;i<=13;i++){p(v?t:s*(X-i),12,v?s*(X-i):t,rlvM(t,8)===0?BXWD+10:i>11?SANDSTONE:BRICK)}if(rlvM(t,24)===12)p(v?t:s*(X-7),11,v?s*(X-7):t,GLOW)}
  for(let i=-1;i<=1;i+=2)p.box(-X-2,1,i*5-1,-X+2,15,i*5+1,SANDSTONE);p.box(-X-2,10,-5,-X+2,15,5,SANDSTONE);
  const q=rlvRot(p,'W'),r=(x,y,z,k)=>p(z,y,x,k);r.box=(a,b,c,d,e,f,k)=>p.box(c,b,a,f,e,d,k);rlvTem(r,{L:55,W:31,nl:15,nw:8,pod:4,ch:15,k:PALE,cel:[-20,20,8,15],roof:BRICK,side:1,sw:7});for(let x=-26;x<=26;x++)for(const s of[-1,1])if(rlvM(x,3)===0){p(s*15,24,x,SANDSTONE);p(s*15,25,x,PALE)}
  p.box(-6,5,-17,6,8,-15,PALE);p.box(-1,9,-16,1,11,-16,GOLDL);p.box(-6,5,15,6,8,17,PALE);p.box(-5,17,-10,5,17,10,BXCO+9);for(let w=-16;w<=16;w+=8)for(const s of[-5,5])p(s,5,w,BRZ1);p.box(-50,1,-40,-30,1,-24,PALE);p.box(-49,1,-39,-31,1,-25,WATER);p.box(-50,1,24,-38,4,36,SANDSTONE);for(let u=-98;u<=-16;u++)for(let w=-3;w<=3;w++)p(u,0,w,Math.abs(w)===3?PALE:BXCO+1);p.chest(0,5,13,4,2);p.chest(90,1,50,0,1)},
 camp(p){// 瓦地倫的貝都因營地：黑山羊毛帳篷、公共大帳、營火、透明圓頂帳
  const tent=(U,W,a,b,f)=>{for(let u=-a;u<=a;u++)for(let w=-b;w<=b;w++){const h=3+Math.round((1-Math.abs(w)/b)*1.6);p(U+u,h,W+w,rlvM(u,4)===0?BXCO:BXCO+3);if(Math.abs(u)===a||w===-f*b)for(let y=1;y<h;y++)p(U+u,y,W+w,y===2?TERRA+2:BXCO+3);p(U+u,0,W+w,rlvM(u+w,3)?RWOOL:BXCO+3)}p(U,2,W-f*(b-1),LANTERN);p.box(U-a+1,1,W-f*(b-1),U-a+2,1,W-f*(b-2),RWOOL)};
  for(const[u,w,f]of[[-26,-16,1],[-14,-22,1],[14,-22,1],[26,-16,1],[-26,18,-1],[26,18,-1]])tent(u,w,4,3,f);tent(0,-26,8,4,1);for(let w=-29;w<=-27;w++)p.box(-6,1,w,6,1,w,w===-28?BXWD+10:AIR);
  p.disc(0,0,0,8,SANDSTONE);p.disc(0,1,0,2,COBBLE,1);p(0,1,0,BRZ1);for(let i=0;i<10;i++){const t=i*.628;p(Math.round(Math.cos(t)*6),1,Math.round(Math.sin(t)*6),i%2?RWOOL:BXWD+10)}for(const[u,w]of[[-13,27],[0,31],[13,27]]){for(let y=1;y<=4;y++)p.disc(u,y,w,Math.sqrt(17-y*y*.98),(a,c)=>Math.hypot(a,c)>Math.sqrt(17-y*y)-1.2?GLASS:AIR);p.disc(u,0,w,4,RWOOL);p.box(u-1,1,w,u+1,1,w+1,BXCO);p.box(u,1,w-5,u,2,w-3,AIR);p(u,4,w,LANTERN)}
  for(let i=0;i<14;i++){const t=i*.449;p(Math.round(Math.cos(t)*36),1,Math.round(Math.sin(t)*36),LANTERN)}p.chest(-4,1,-24,5,2);p.chest(26,1,19,4,1)},
 fruth(p){// 天然石橋（參考烏姆夫魯斯）：高約 15 公尺的紅砂岩拱
  const K=(u,y,w)=>{const z=(y+(Math.sin(u/5)*1.5|0))%7;return z<3?TERRA:z<5?RSAND:z<6?SANDSTONE:TERRA+2};for(let u=-22;u<=22;u++)for(let w=-7;w<=7;w++){const top=15-Math.pow(Math.abs(u)/22,3)*13+Math.sin(u/3+w)*.8,th=5.5+Math.abs(u)*.16+Math.sin(u/4)*.8;if(Math.abs(w)>th)continue;for(let y=1;y<=top;y++){if(y<=10-Math.pow(Math.abs(u+2)/8,2)*8&&Math.abs(u+2)<9)continue;p(u,y,w,K(u,y,w))}}
  for(let i=0;i<14;i++){const u=22-i;p.box(u,1,-1,u,i+1,1,TERRA);p.box(u,i+2,-1,u,i+4,1,AIR)}p.chest(-2,16,0,5,1);p.chest(-12,1,9,5,0)}};
function rlvLamp(p,u,y,w){p.box(u,y,w,u,y+2,w,BXPN+1);p(u,y+3,w,LANTERN)}
/* 瓦地倫：紅沙地上一座座垂直的砂岩山 */
function rlvRum(u,w){const d=rlvR(u,w,520,-300);if(d>310)return 0;const c=rlvS((310-d)/60),clr=Math.min(rlvS((rlvR(u,w,400,-290)-62)/26),rlvS((rlvR(u,w,560,-180)-48)/26),rlvS((Math.abs(w+230)+(u<400?0:200)-24)/20)),n=Math.sin(u/47+2)+Math.sin(w/39+u/90)+.7*Math.sin((u+w)/29)+.35*Math.sin(u/11-w/13),m=rlvS((n-.55)/.42)*(62+22*Math.sin(u/60+w/50)+4*Math.sin(u/5)+4*Math.sin(w/6));return c*clr*(1+1.5*Math.sin(u/19+w/31)+m)}
function rlvH(u,w){let h=RLVG;const r=Math.hypot(u/1.1,w+330);if(r<185)h+=Math.round(36*rlvS((185-r)/72));const m=rlvRum(u,w);if(m)h+=Math.round(m);const b=-w-420+(u<-200?0:80);if(u<140&&b>0)h+=Math.round(rlvS(b/200)*(30+12*Math.sin(u/60)+7*Math.sin(u/21+w/25))*rlvS((r-150)/60));return h}
function rlvCol(u,w,set){set(0,BEDROCK);const h=rlvH(u,w),e=hash(u,3,w),G=RLVG;for(let y=1;y<h-2;y++)set(y,STONE);const rum=rlvR(u,w,520,-300)<310;
  if(rum){if(h>G+5){for(let y=G-2;y<=h;y++){const z=(y+(Math.sin(u/14+w/17)*2|0))%11;set(y,z<4?TERRA:z<7?RSAND:z<8?SANDSTONE:z<10?TERRA:TERRA+2)}}else{set(h-2,RSAND);set(h-1,RSAND);set(h,RSAND);if(e<.004)set(h+1,TALLGRASS)}return}
  set(h-2,h>G+3?STONE:DIRT);set(h-1,h>G+3?STONE:DIRT);
  if(Math.abs(w)<=3&&u>-420&&u<330||Math.abs(u+380)<=3&&w<=40&&w>-40||Math.abs(u)<=3&&w>-130&&w<330||Math.abs(u+380)<=4&&w>375&&w<520||Math.abs(w-330)<=5&&u>-10&&u<270||Math.abs(u+300)<=3&&w<0&&w>-300){set(h,e<.7?SANDSTONE:e<.9?PALE:BXCO+1);return}
  if(h>G+24&&Math.hypot(u/1.1,w+330)<112){set(h,e<.6?GRASS:SANDSTONE);return}
  const des=u>90&&w>90||u>150;if(u<-280&&u>-565&&w>-370&&w<-195){set(h,e<.4?SANDSTONE:GRASS);return}set(h,des?SAND:e<.12?SANDSTONE:hash(u>>4,2,w>>4)<.2?SAND:GRASS);if(e<.02)set(h+1,TALLGRASS);else if(!des&&e<.028)set(h+1,[FLOWER_R,FLOWER_Y][e*5e3&1])}
function rlvTree(u,w,put,h,k){if(k===2){for(let y=1;y<=9;y++)put(u,h+y,w,LOG);put(u,h+10,w,LEAVES);for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const n=a&&c?2:3;for(let i=1;i<=n;i++)put(u+a*i,h+10-(i>1?1:0)-(i>2?1:0),w+c*i,LEAVES)}return}if(k===1){for(let y=1;y<=11;y++)put(u,h+y,w,y<2?LOG:PINE);for(let y=2;y<=9;y++)for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])put(u+a,h+y,w+c,PINE);return}for(let y=1;y<=3;y++)put(u,h+y,w,LOG);for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++)for(let b=0;b<=2;b++)if(a*a+c*c+(b-1)*(b-1)*1.7<6)put(u+a,h+3+b,w+c,LEAVES)}
const rlvClr=[[-500,-300,64],[-480,-226,46],[-385,-300,100],[0,-330,112],[-380,330,54],[-446,352,34],[-380,470,24],[370,330,112]];
function rlvTrees(u,w,put){const e=hash(u,7,w);if(e>.007||rlvR(u,w,520,-300)<316)return;for(const[a,b,r]of rlvClr)if(rlvR(u,w,a,b)<r+5)return;if(Math.abs(w)<9||Math.abs(u)<9||Math.abs(u+380)<20&&w>70||Math.abs(w-330)<21&&u>-20||Math.abs(u+300)<9)return;const des=u>90&&w>90||u>150;if(des){if(w>90&&e<.004&&rlvR(u,w,330,480)<140||e<.0004)rlvTree(u,w,put,rlvH(u,w),2);return}rlvTree(u,w,put,rlvH(u,w),e<.002?1:0)}
function rlvSpawn(){let n=0;for(const m of mobs)if(m.type==='camel')n++;if(n>=5||Math.random()<.5)return;const A=Math.random()*6.283,r=16+Math.random()*24,x=Math.floor(P.p.x+Math.cos(A)*r),z=Math.floor(P.p.z+Math.sin(A)*r),u=x-THX,w=z-rlvT.Z;if(!loadedAt(x,z)||u<140)return;const h=rlvH(u,w),c=chunks.get(K(x>>4,z>>4));if(h>RLVG+5||!c||c.hmap[(x&15)+(z&15)*CS]>h+1)return;const m=spawnMob('camel',x+.5,h+1.05,z+.5);if(m)m.home=[x+.5,h+1,z+.5]}
const rlvT=thmAdd({k:'levant1',real:1,H:144,n:'真實比例・黎凡特古蹟',sn:'黎凡特通行證',d:'巴勒貝克、傑拉什、騎士堡、帕邁拉和瓦地倫沙漠',in:'山頂上那座兩圈城牆的堡壘就是騎士堡',R:800,G:RLVG,sp:[0,-60,0,.12],fr:[14,-62],fb:TERRA,pad:4,col:rlvCol,trees:rlvTrees,
 marks:[{k:'krak',n:'騎士堡',h:'兩圈城牆的十字軍城堡；從東門走斜坡道進中庭',u:0,w:-330,r:104,br:108,lod:2,g:RLVG+36,a:[103,0]},{k:'jupiter',n:'朱庇特神廟',h:'六根 20 公尺高的柱子還站著',u:-500,w:-300,r:58,br:62,lod:2,a:[53,24]},{k:'bacchus',n:'巴克斯神廟',h:'保存最完整的羅馬神廟之一，可以走進內殿',u:-480,w:-226,r:44,br:46,lod:2,a:[42,0]},{k:'court',n:'巴勒貝克大庭院',h:'134 公尺長的庭院，中間是祭壇塔',u:-385,w:-300,r:88,br:92,lod:2,a:[80,0]},
  {k:'oval',n:'傑拉什橢圓廣場',h:'90×80 公尺，56 根柱子圍成橢圓；旁邊是宙斯神廟',u:-380,w:330,r:96,br:98,lod:2,a:[0,50]},{k:'cardo',n:'傑拉什列柱街',h:'實際長 800 公尺，這裡是其中 200 公尺',u:-380,w:184,r:102,br:104,lod:2,a:[0,96]},{k:'hadrian',n:'哈德良拱門',h:'中央拱高 11 公尺；上半部是復原樣貌',u:-380,w:470,r:18,br:22,lod:2,a:[0,12]},
  {k:'palmyra',n:'帕邁拉列柱大街',h:'復原樣貌：凱旋門、四塔門和 200 公尺列柱街',u:140,w:330,r:106,br:108,lod:2,a:[100,0]},{k:'bel',n:'帕邁拉貝爾神廟',h:'復原樣貌：神廟在 2015 年被毀，這裡是原本的樣子',u:370,w:330,r:146,br:148,lod:2,a:[-108,0]},{k:'camp',n:'瓦地倫沙漠營地',h:'紅沙漠裡的貝都因帳篷和營火',u:400,w:-290,r:42,br:46,lod:2,a:[0,12]},{k:'fruth',n:'瓦地倫天然石橋',h:'爬上紅砂岩石橋看整片沙漠',u:560,w:-180,r:28,br:32,lod:2,a:[0,16]}],
 zone:(u,w)=>rlvR(u,w,520,-300)<310?'瓦地倫':u<-250&&w<-120?'巴勒貝克':u<-250&&w>40?'傑拉什':u>-20&&w>200?'帕邁拉':w<-130?'騎士堡':'黎凡特',spawn:rlvSpawn,
 loot:()=>[[GINGOT,2,6,.6],[EMERALD,3,8,.55],[BREAD,2,4,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]],onStamp(n,N){if(n===N)achieve('rlvall1')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#7fb6e6',0,0,120,72);R('#f2d9a6',0,46,120,26);R('#a8472a',84,20,36,34);R('#c65f38',90,14,18,40);for(let i=0;i<6;i++){R('#ead9b0',10+i*9,20,4,34);R('#d8c190',9+i*9,18,6,3)}R('#d8c190',7,12,54,6);R('#c9b282',4,54,60,5);R('#2a2422',70,54,16,8);R('#f4efe0',74,54,3,8)}});
for(const m of rlvT.marks)if(RLVB[m.k])m.build=RLVB[m.k];
ACHV.push(['rlvall1','黎凡特通行證','走遍巴勒貝克、傑拉什、騎士堡、帕邁拉和瓦地倫']);

/* ===== 馬爾他 malta1（1 格 = 1 公尺），實際尺寸／遊戲尺寸（標 * 的是記憶值，沒有查到來源）：
   上巴拉卡花園與禮炮台 高出海面約 56*／56，禮炮 8 門*／8；電梯高 58*／約 54
   聖約翰副主教座堂 內部長約 58、寬約 39（含側堂）*／58、39；中殿拱頂高約 20*／20
   姆迪納 城門 1724 年、跨過護城河的石拱橋；城牆範圍約 200×200（縮小）；聖保祿主教座堂 約 50 長*／51，圓頂
   莫斯塔圓頂教堂 圓頂內徑約 37*／37，高約 60*／59
   馬薩什洛克 彩色漁船 luzzu 長 2.7～7.6／7；吉甘提亞 南神廟五個圓龕、龕最寬 9、現存牆高 6～7／同
   各地在同一座島上，但距離縮短很多 */
const RLVMG=20,RLVMV=RLVMG+54,rlvmK=(u,y,w)=>{const e=hash(u>>1,y,w>>1);return e<.8?SANDSTONE:e<.88?CSAND:PALE};
/* 沿街的石灰岩樓房：x0..x1 × z0..z1，f 是臨街那一面（+1 朝 +z、-1 朝 -z）；有彩色的封閉式木陽台 gallarija */
const RLVMP=[BXCO+7,BXCO+4,BXCO+9,BXCO+12,BXCO+8,BXCO+7];
function rlvmHs(p,x0,x1,z0,z1,fl,f,sd){const H=fl*4+1,F=f>0?z1:z0,mid=x0+x1>>1,c=RLVMP[hash(sd,x0,z0)*6|0];for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const e=x===x0||x===x1||z===z0||z===z1;for(let y=0;y<=H;y++){const s=y%4,fr=z===F&&x>x0&&x<x1;let k=y===0||s===0?(e?PALE:BXWD+1):e?rlvmK(x,y,z):AIR;if(y===H)k=e?SANDSTONE:AIR;else if(e&&y&&s>1&&(z===F||z===(f>0?z0:z1))&&rlvM(x-x0,4)===2)k=BXPN;if(fr&&x===mid&&(y===1||y===2))k=AIR;if(!e&&s===3&&rlvM(x-x0,6)===3&&rlvM(z-z0,5)===2)k=LANTERN;p(x,y,z,k)}}
  for(let q=1;q<fl;q++)for(let b=0;b<2;b++){const X=b?x1-2:x0+2;if(X-x0<2||hash(sd,q,b+X)<.3||b&&x1-x0<9)continue;const Y=q*4,Z=F+f;p.box(X-1,Y,Z,X+1,Y,Z,SANDSTONE);for(let i=-1;i<=1;i++){p(X+i,Y+1,Z,c);p(X+i,Y+2,Z,i?BXPN:c===BXCO+9?BXPN:BXPN);p(X+i,Y+3,Z,c)}}
  p(mid-1,3,F+f,LANTERN);if(hash(sd,8,x0)<.6){p.box(x0+2,H,z0+2,x0+4,H+1,z0+4,SANDSTONE)}}
/* 巴洛克教堂：正面在 x=0，往 +x 延伸。L 長、a 中殿半寬、b 含側堂半寬、H 中殿拱頂高、cx/cr 圓頂位置與半徑、tw 鐘塔高、fh 正面高、rich 內部金飾 */
function rlvmCh(p,o){const{L,a,b,H,cx,cr,tw,fh,rich}=o,sh=H>16?9:8,sp=H-a;
  for(let x=0;x<=L;x++)for(let z=-b;z<=b;z++){const A=Math.abs(z),e=x===0||x===L||A===b,nv=A<=a,c=rlvM(x-3,8);p(x,0,z,e?SANDSTONE:nv&&rich?(rlvM(x,4)===0||rlvM(z,4)===2?BXCO+1:rlvM(x,4)===2&&rlvM(z,4)===0?GOLDL:[BXCO+3,BXCO+12,BXCO+3,BXCO+4,BXCO+9][hash(x>>2,2,z+42>>2)*5|0]):(x+z)%2?BXCO+1:BXCO+3);
    const top=nv||A===a+1?H+1:sh+3;for(let y=1;y<=top;y++){let k=AIR;
      if(e&&!(A<=a+1&&y>sh+3&&A===b))k=rlvmK(x,y,z);
      else if(A===a+1){k=y<sh&&c>1&&c<7&&rlvRnd(Math.abs(c-4),y,2.2,sh-3)?AIR:y>=sh&&y<=sh+1?(y===sh?GOLDL:PALE):y>H-6&&y<H-2&&c===4?SGLASS+1:rich?(c===0?CU3:hash(x,y,z)<.4?GOLDL:SANDSTONE):c===0?PALE:SANDSTONE}
      else if(nv){const v=y>sp&&Math.hypot(A,y-sp)>=a+.3;if(v||y===top)k=Math.hypot(A,y-sp)<a+1.4||y===top?(c===0?GOLDL:c===4&&A===a-2?SEALAN:rich?(A>4||c===1||c===7?((x+y)%2?GOLDL:PALE):[BXCO+8,BXCO+12,BXCO+8,BXCO][hash(x>>1,4,z>>1)*4|0]):(hash(x,y,z)<.25?GOLDL:BXCO)):SANDSTONE}
      else{if(y>=sh+1)k=y===top?SANDSTONE:SANDSTONE;else if(c===0)k=SANDSTONE;else if(A===b-1&&c>2&&c<6&&y>1&&y<7)k=c===4&&y>2?[BXCO+4,BXCO+9,BXCO+6,CU3][hash(x>>3,z>0?1:0,3)*4|0]:GOLDL;else if(y===sh&&c===4&&A===(a+b>>1)||y===4&&c===7&&A===b-1)k=SEALAN}
      if(x===0&&A<=2&&y<=6)k=AIR;p(x,y,z,k)}}
  // 側堂之間的小門，讓側廊可以走通
  for(const s of[-1,1])for(let x=3+8;x<L-2;x+=8)p.box(x,1,s*(a+3),x,4,s*(a+3),AIR);
  // 祭壇、燈
  p.box(L-7,1,-a+1,L-1,1,a-1,CALCITE);p.box(L-5,2,-2,L-4,3,2,GOLDL);p.box(L-1,2,-3,L-1,10,3,rich?BXCO+9:GOLDL);p.box(L-1,4,-1,L-1,8,1,CALCITE);for(const s of[-1,1]){p(L-5,2,s*4,LANTERN);p(L-7,2,s*(a-2),BRZ1)}for(let x=8;x<L-10;x+=8)for(const s of[-1,1]){p(x,sh+1,s*a,LANTERN);p.box(x,1,s*(a-3),x,1,s*2,BXWD+11);p.box(x+4,1,s*(a-3),x+4,1,s*2,BXWD+11)}
  if(cr){for(let y=H-1;y<=H+6;y++)p.disc(cx,y,0,cr,(i,j)=>{const d=Math.hypot(i,j);return d>cr-1?(y>H+1&&y<H+5&&rlvM(Math.round(Math.atan2(j,i)*cr),4)===0?BXPN:y===H+6?PALE:SANDSTONE):AIR});for(let y=0;y<=cr;y++){const r=Math.sqrt(cr*cr-y*y+.5),q=Math.sqrt(Math.max(0,cr*cr-(y+1)*(y+1)));p.disc(cx,H+7+y,0,r,(i,j)=>{const d=Math.hypot(i,j);return d>Math.min(q,r-1.2)-.2?(rlvM(Math.round(Math.atan2(j,i)*4/Math.PI*4),4)===0?o.rib||PALE:o.dk||SANDSTONE):AIR})}p.disc(cx,H+7+cr,0,2,PALE);p.box(cx-1,H+8+cr,-1,cx+1,H+10+cr,1,GLOW);p.disc(cx,H+11+cr,0,1,o.dk||SANDSTONE);p(cx,H+12+cr,0,GOLDL);p.disc(cx,H+6,0,cr-1,(i,j)=>GOLDL,cr-2)}
  // 正面和兩座鐘塔
  for(let z=-b;z<=b;z++)for(let y=1;y<=fh;y++){const A=Math.abs(z),q=b-7;if(A>q&&!tw)continue;if(A<=2&&y<=6)continue;const pi=A===q||A===a+1||A===4;p(-1,y,z,pi&&y%11?PALE:y%11===0||y===fh?PALE:A<2&&y>12&&y<17?BXPN:rlvmK(-1,y,z));if(y>top0(z))p(0,y,z,rlvmK(0,y,z))}function top0(z){return Math.abs(z)<=a+1?H+1:sh+3}
  for(let i=0;i<=5;i++)p.box(-1,fh+1+i,-10+i*2,0,fh+1+i,10-i*2,i===5?GOLDL:PALE);p.box(-1,7,-3,-1,7,3,PALE);
  if(tw)for(const s of[-1,1]){const z=s*(b-3);for(let y=1;y<=tw;y++)for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const m=Math.max(Math.abs(i),Math.abs(j)),t=Math.abs(i)===3?j:i,bl=y>tw-9&&y<tw-2;if(y<=sh+3&&m<3)continue;if(m<3&&y!==tw&&y!==tw-10)continue;if(m===3&&bl&&Math.abs(t)<=1)continue;p(2+i,y,z+j,y===tw||y===tw-10||m===3&&Math.abs(t)===3?PALE:rlvmK(i,y,j))}for(let i=0;i<=5;i++)p.disc(2,tw+1+i,z,3*(1-i/6),o.dk||SANDSTONE);p(2,tw+7,z,GOLDL);p(2,tw-6,z,GOLDL);p(2,tw-5,z,CHAIN)}}
/* luzzu 漁船：船身一圈圈的藍、紅、黃、綠，船頭翹起、兩側有眼睛 */
function rlvmLz(p,x,z,y,al,c){const q=al?(i,h,j,k)=>p(x+i,y+h,z+j,k):(i,h,j,k)=>p(x+j,y+h,z+i,k);for(let i=-3;i<=3;i++){const v=Math.abs(i)===3?0:1;for(let j=-v;j<=v;j++){q(i,0,j,c);const e=Math.abs(j)===v||!v;if(e){q(i,1,j,BXCO+(c===BXCO+9?6:9));}else q(i,1,j,BXWD+1)}}for(const i of[-3,3]){q(i,2,0,BXCO+4);q(i,1,0,BXCO+6)}q(3,3,0,BXCO+6);for(const j of[-1,1])q(2,1,j,BXCO+3);q(-1,2,0,BXCO)}
const RLVMB={
 barrakka(p){// 花園在上層（y=0），禮炮台在 -10，碼頭在 -53；電梯從碼頭直上花園
  for(let u=-46;u<=46;u++)for(let w=-34;w<=27;w++)p(u,0,w,Math.abs(u)<3||rlvM(w,14)<3||Math.abs(Math.abs(u)-24)<2?SANDSTONE:Math.hypot(u,w+10)<7?PALE:GRASS);
  // 兩排石拱廊（原本有屋頂，現在是露天的）
  for(const w of[12,25])for(let u=-44;u<=44;u++)for(let y=1;y<=9;y++){const c=rlvM(u+44,8)-4,o=rlvRnd(Math.abs(c),y,2.5,4.5);if(!o)p(u,y,w,y===9||y===7?PALE:rlvmK(u,y,w))}for(let u=-44;u<=44;u++){if(rlvM(u+44,8)===4){p(u,7,12,PALE)}p(u,0,26,PALE);p(u,1,27,BXWA)}for(const s of[-46,46])for(let w=-34;w<=27;w++)p(s,1,w,BXWA);
  p.disc(0,1,-10,4,PALE,3);p.disc(0,1,-10,3,WATER);p.box(0,1,-10,0,3,-10,CALCITE);p.disc(0,4,-10,1,CALCITE);for(const s of[-1,1]){for(const w of[-28,-8,4])rlvTree(s*13,w,(x,y,z,k)=>p(x,y,z,k),0,0);rlvTree(s*34,-20,(x,y,z,k)=>p(x,y,z,k),0,2);rlvTree(s*34,0,(x,y,z,k)=>p(x,y,z,k),0,2);p.box(s*20,1,-20,s*20,3,-20,PALE);p(s*20,4,-20,CALCITE);p(s*20,5,-20,BXCO+3);for(let i=0;i<5;i++)for(let j=0;j<4;j++)p(s*8+i,1,-24+j,(i+j)&1?FLOWER_R:FLOWER_Y);for(const w of[-30,-14,2,18])p(s*5,1,w,LANTERN)}
  // 禮炮台
  for(let u=-38;u<=38;u++)for(let w=28;w<=44;w++){for(let y=-10;y>=-14;y--)p(u,y,w,y===-10?((u+w)%5===0?BXCO+1:SANDSTONE):rlvmK(u,y,w));for(let y=-9;y<=1;y++)p(u,y,w,w===28&&y<0?rlvmK(u,y,w):y===1&&w===28?AIR:AIR);if(w===44||Math.abs(u)===38){p(u,-9,w,rlvmK(u,-9,w));if(rlvM(u,8)!==4)p(u,-8,w,PALE)}for(let y=-15;y>=-54;y--)if(w===44||Math.abs(u)===38)p(u,y,w,rlvmK(u,y,w));else p(u,y,w,SANDSTONE)}
  for(let i=0;i<8;i++){const u=-28+i*8;p.box(u-1,-9,38,u+1,-9,40,BXWD+11);p.box(u,-8,37,u,-8,44,BXCO+3);p(u,-8,45,BXCO+3)}for(let u=-28;u<=28;u+=14)p(u,-7,29,LANTERN);for(let u=-12;u<=12;u++)if(rlvM(u,6)<3)p.box(u,-9,28,u,-7,28,BXCO+3);
  for(let i=0;i<10;i++){p.box(40+0,-i-0,28+i,45,-i,28+i,SANDSTONE);p.box(40,1-i,28+i,45,4-i,28+i,AIR);for(let y=-i-1;y>=-54;y--)p.box(40,y,28+i,45,y,28+i,SANDSTONE)}for(let w=38;w<=44;w++)for(let u=38;u<=45;u++){for(let y=-54;y<=-10;y++)p(u,y,w,SANDSTONE);for(let y=-9;y<=-4;y++)p(u,y,w,(w===44||u===45)&&y===-9?PALE:AIR)}p.box(38,-9,39,38,-7,43,AIR);p.box(40,1,26,45,3,27,AIR);p.box(46,-9,28,46,2,38,BXPN+1);
  // 電梯塔（實際約 58 公尺）
  for(let y=-53;y<=6;y++)for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const m=Math.max(Math.abs(i),Math.abs(j));if(m===3)p(-46+i,y,34+j,y%6===0||Math.abs(i)===Math.abs(j)?BXCO+2:BXPN+1);else p(-46+i,y,34+j,y===6||y===-53?BXCO+2:AIR)}p.box(-46,-52,34,-46,0,34,GLIFT);p.box(-47,0,31,-45,0,33,SANDSTONE);p.box(-46,1,28,-46,3,31,AIR);p.box(-47,0,26,-45,0,31,SANDSTONE);p.box(-46,1,26,-46,3,31,AIR);p(-45,0,34,SANDSTONE);p(-47,0,34,SANDSTONE);p(-46,5,32,GLOW);p.box(-47,-52,37,-45,-50,37,AIR);for(const y of[-40,-28,-16])p(-48,y,36,GLOW);p(-48,-50,36,GLOW);
  // 碼頭
  for(let u=-54;u<=54;u++)for(let w=45;w<=52;w++){if(Math.hypot(u,w)>74)continue;for(let y=-58;y<=-53;y++)p(u,y,w,y===-53?(w===52?PALE:SANDSTONE):rlvmK(u,y,w))}for(let u=-54;u<=-38;u++)for(let w=38;w<=45;w++){for(let y=-58;y<=-53;y++)p(u,y,w,SANDSTONE);if(w>37&&!(u>=-49&&u<=-43&&w<38))for(let y=-52;y<=-46;y++)if(Math.abs(u)>38)p(u,y,w,AIR)}for(let u=-48;u<=48;u+=16)p(u,-52,51,LANTERN);for(let i=0;i<4;i++)rlvmLz(p,-30+i*18,55,-55,1,[BXCO+9,BXCO+7,BXCO+4,BXCO+8][i]);
  p.chest(8,1,-32,5,0);p.chest(20,-9,31,5,1);p.chest(-20,-52,47,5,1)},
 stjohn(p){// 外觀樸素、裡面全是金飾和彩色大理石墓碑；正面朝西
  const q=(x,y,z,k,m)=>p(x-29,y,z,k,m);q.box=(a,b,c,d,e,f,k)=>p.box(a-29,b,c,d-29,e,f,k);q.disc=(x,y,z,r,k,ri)=>p.disc(x-29,y,z,r,k,ri);for(let u=-46;u<=-30;u++)for(let w=-22;w<=22;w++)p(u,0,w,(u+w)%6===0?BXCO+1:SANDSTONE);rlvmCh(q,{L:58,a:8,b:19,H:20,cx:0,cr:0,tw:30,fh:22,rich:1});for(const s of[-1,1])p.box(-32,8,-4,-31,8,4,PALE);p.box(-31,7,-4,-31,11,-4,PALE);p.box(-31,7,4,-31,11,4,PALE);for(const w of[-14,14])p(-40,1,w,LANTERN);
  // 祈禱室：卡拉瓦喬《聖約翰被斬首》掛在盡頭（這裡只畫出明暗的色塊）
  p.box(0,0,20,24,10,31,SANDSTONE);p.box(1,1,20,23,9,30,AIR);p.box(8,1,19,10,4,20,AIR);p.box(1,0,20,23,0,30,BXCO+3);p.box(23,3,22,23,7,28,BXCO+12);p.box(23,4,23,23,6,24,BXCO+3);p.box(23,4,25,23,5,25,BXCO+4);p(23,4,26,BXCO);p.box(23,8,21,23,8,29,GOLDL);p.box(23,2,21,23,2,29,GOLDL);for(let x=4;x<=20;x+=8){p(x,9,25,SEALAN);p(x+4,9,22,GLOW)}p.chest(3,1,28,1,1);p.chest(-26,1,6,1,2)},
 street(p){// 瓦萊塔的街道：兩邊是有彩色木陽台的石灰岩樓房
  for(let u=-64;u<=64;u++)for(let w=-5;w<=5;w++)p(u,0,w,Math.abs(w)===4?BXCO+1:hash(u>>1,1,w>>1)<.7?SANDSTONE:PALE);let i=0;for(let u=-62;u<=50;){const n=9+(hash(u,3,1)*4|0);if(Math.abs(u+n/2+.5)<8){u+=n+4;continue}rlvmHs(p,u,u+n,-17,-6,3+(hash(u,1,1)*2|0),1,i);rlvmHs(p,u,u+n,6,17,3+(hash(u,2,1)*2|0),-1,i+50);u+=n;i++}for(let u=-56;u<=56;u+=14)for(const s of[-1,1])p(u,1,s*3,LANTERN);p.box(0,1,-14,0,3,-14,PALE);p.disc(0,1,-14,2,PALE);p(0,4,-14,CALCITE);p(0,5,-14,CALCITE);p.box(-60,8,-5,-60,8,5,CHAIN);for(let u=-50;u<=50;u+=20)for(let w=-5;w<=5;w++)p(u,11,w,w%2?BXCO+4:BXCO);p.chest(2,1,-10,5,1)},
 mdina(p){// 城牆、乾護城河、石拱橋、1724 年的巴洛克城門；門內是彎彎的窄巷
  const R=84;for(let u=-R-12;u<=R+12;u++)for(let w=-R-12;w<=R+12;w++){const d=Math.hypot(u,w);if(d>R+12)continue;const br=Math.abs(u)<=3&&w>0;if(d>R){if(!br){for(let y=-7;y<=1;y++)p(u,y,w,AIR);p(u,-8,w,d>R+11?SANDSTONE:GRASS)}else{p(u,0,w,Math.abs(u)===3?PALE:SANDSTONE);for(let y=-7;y<0;y++)p(u,y,w,rlvRnd(Math.abs(rlvM(w-84,12)-6),y+8,4,3)?AIR:rlvmK(u,y,w));p(u,1,w,Math.abs(u)===3?BXWA:AIR)}continue}
    if(d>R-4){for(let y=-8;y<=11;y++)if(!(Math.abs(u)<=2&&w>0&&y>0&&rlvRnd(Math.abs(u),y,2,4)))p(u,y,w,y===8?PALE:y===11?(d>R-1&&rlvM(u+w,5)<3?SANDSTONE:AIR):y>9&&d<R-1?AIR:rlvmK(u,y,w));else p(u,y,w,AIR);continue}
    p(u,0,w,Math.abs(u)<=3||Math.abs(w-20)<=2||Math.hypot(u,w+12)<16||Math.abs(d-70)<=2?(hash(u,2,w)<.8?SANDSTONE:PALE):SANDSTONE)}
  // 城門正面：成對壁柱、頂上的獅子紋章
  for(let u=-9;u<=9;u++)for(let y=1;y<=15;y++){const a=Math.abs(u);if(rlvRnd(a,y,2,4))continue;if(y>12&&a>6-(y-12))continue;p(u,y,85,(a===5||a===8)&&y<10?PALE:y===10||y===12?PALE:a<2&&y>7&&y<10?BXCO+6:rlvmK(u,y,85));p(u,y,84,rlvmK(u,y,84))}for(const s of[-1,1]){p.box(s*5,1,96,s*5,3,96,PALE);p.box(s*5,4,96,s*5,5,96,CALCITE);p(s*3,3,86,LANTERN)}
  // 上城牆的樓梯
  for(let i=0;i<10;i++){p.box(12+i,1,76,12+i,i+1,78,SANDSTONE);p.box(12+i,i+2,76,12+i,i+5,78,AIR)}p.box(21,10,76,24,10,80,SANDSTONE);p.box(21,11,76,24,13,80,AIR);
  // 房子：沿著南北大街和東西巷
  const blk=[[-34,-5,24,66,-1],[5,34,24,66,1]];let i=0;for(const s of[-1,1]){for(let w=26;w<=62;w+=12)rlvmHsS(p,s*5,s*17,w,w+11,2+(hash(w,s,1)*2|0),-s,i++);for(let w=-66;w<=-42;w+=12)if(w<-52)rlvmHsS(p,s*5,s*17,w,w+11,2,-s,i++);for(let u=22;u<=52;u+=13){rlvmHs(p,s>0?u:-u-12,s>0?u+12:-u,23,34,2+(hash(u,s,4)*2|0),-1,i++);rlvmHs(p,s>0?u:-u-12,s>0?u+12:-u,6,17,2+(hash(u,s,5)*2|0),1,i++)}}
  for(let w=70;w>=-60;w-=16)for(const s of[-1,1])if(Math.abs(w+12)>20)p(s*3,1,w,LANTERN);p.chest(-10,1,72,5,0);p.chest(46,1,20,0,1)},
 stpaul(p){// 聖保祿主教座堂：正面朝西，兩座鐘塔、紅白條紋的圓頂
  const q=(x,y,z,k,m)=>p(x-22,y,z,k,m);q.box=(a,b,c,d,e,f,k)=>p.box(a-22,b,c,d-22,e,f,k);q.disc=(x,y,z,r,k,ri)=>p.disc(x-22,y,z,r,k,ri);for(let u=-40;u<=-23;u++)for(let w=-18;w<=18;w++)p(u,0,w,(u%4===0||w%4===0)?BXCO+1:SANDSTONE);rlvmCh(q,{L:50,a:6,b:14,H:16,cx:36,cr:8,tw:26,fh:19,rich:1,dk:BXCO+4,rib:BXCO});for(const s of[-1,1]){p.box(-27,1,s*9,-25,1,s*9,BXCO+3);p(-26,2,s*9,BXCO+3)}p.chest(26,2,4,0,2)},
 mosta(p){// 圓頂教堂：圓形大廳內徑 37，牆厚約 9；正面六根柱子的門廊、兩座鐘塔
  const ri=18.5,ro=26;p.disc(0,0,0,ro,(a,c)=>{const d=Math.hypot(a,c);return d>ri?SANDSTONE:d<3?BXCO+9:(Math.floor(d/3)+Math.floor(Math.atan2(c,a)*6+30))%2?BXCO+1:BXCO+3});for(let y=1;y<=22;y++)p.disc(0,y,0,ro,(a,c)=>{const d=Math.hypot(a,c),t=Math.atan2(c,a),q=rlvM(Math.round(t/6.2832*64),8),ni=q>2&&q<6;if(d<=ri)return AIR;if(ni&&d<ri+4&&rlvRnd(Math.abs(q-4)*1.8,y,2.2,9))return d>ri+3?(y===1||y>8?GOLDL:BXCO+9):AIR;if(d<ri+1.3)return y===14||y===22?GOLDL:y===15&&q===0?SEALAN:q===0?PALE:SANDSTONE;if(d>ro-1.2)return y===22||y===11?PALE:q===4&&y>13&&y<18?BXPN:rlvmK(a,y,c);return SANDSTONE});
  for(let y=0;y<=26;y++){const r=Math.sqrt(Math.max(0,1-(y/27)*(y/27)))*21.5,n=Math.sqrt(Math.max(0,1-((y+1)/27)*((y+1)/27)))*21.5;p.disc(0,23+y,0,r,(a,c)=>{const d=Math.hypot(a,c);return d>Math.min(n,r-1.5)-.3?(d<r-.9||y<1?(((Math.floor(y/3)+Math.floor(rlvM(Math.atan2(c,a),6.2832)*7))&1)?BXCO+8:rlvM(y,3)?BXCO:GOLDL):rlvM(Math.round(rlvM(Math.atan2(c,a),6.2832)/6.2832*64),8)===0?PALE:BXCO+1):AIR})}for(let y=6;y<22;y+=8){const r=Math.sqrt(1-(y/27)**2)*21.5-1.6;for(let i=0;i<16;i++)p(Math.round(Math.cos(i*.3927)*r),23+y,Math.round(Math.sin(i*.3927)*r),SEALAN)}
  p.disc(0,49,0,4,PALE);for(let y=50;y<=55;y++)p.disc(0,y,0,3,(a,c)=>Math.hypot(a,c)>2.2?(a===0||c===0?BXPN:SANDSTONE):y===55?GLOW:AIR);for(let i=0;i<3;i++)p.disc(0,56+i,0,3-i,PALE);p(0,59,0,GOLDL);
  // 門廊（朝 +w）
  p.box(-15,0,24,15,0,36,SANDSTONE);for(let u=-15;u<=15;u++)for(let w=23;w<=27;w++)for(let y=1;y<=17;y++)if(!(Math.abs(u)<=3&&y<=8))p(u,y,w,w===27?rlvmK(u,y,w):SANDSTONE);p.box(-3,1,17,3,8,27,AIR);p.box(-2,8,20,2,8,22,GLOW);for(const u of[-13,-8,-4,4,8,13]){rlvCo(p,u,34,1,13,SANDSTONE,0);p(u+1,7,34,SANDSTONE)}p.box(-15,14,28,15,16,35,SANDSTONE);p.box(-14,14,28,14,14,33,PALE);for(let i=0;i<=6;i++)p.box(-14+i*2,17+i,28,14-i*2,17+i,35,i%2?SANDSTONE:PALE);for(let u=-10;u<=10;u+=10)p(u,13,30,GLOW);
  for(const s of[-1,1]){for(let y=1;y<=32;y++)for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){const m=Math.max(Math.abs(i),Math.abs(j)),t=Math.abs(i)===4?j:i;if(m<4&&y%16)continue;if(y>21&&y<29&&Math.abs(t)<2&&m===4)continue;p(s*20+i,y,30+j,y%16===0||Math.abs(t)===4?PALE:rlvmK(i,y,j))}for(let i=0;i<4;i++)p.disc(s*20,33+i,30,4-i,PALE);p(s*20,37,30,GOLDL);p(s*20,25,30,GOLDL)}
  p.box(-3,1,-17,3,1,-13,CALCITE);p.box(-2,2,-16,2,3,-15,GOLDL);for(const s of[-1,1]){p(s*4,1,-13,BRZ1);for(let w=-7;w<=11;w+=3)p.box(s>0?3:-10,1,w,s>0?10:-3,1,w,BXWD+11)}
  // 1942 年的一枚炸彈穿過圓頂沒有爆炸；聖器室裡有一枚複製品
  p.box(11,1,-12,11,1,-12,BXCO+1);p(11,2,-12,BXCO+3);p.chest(-11,1,-11,5,1);p.chest(0,1,38,5,0)},
 marsa(p){// 漁港：岸邊是彩色房子、市集和教堂，海灣裡停滿 luzzu。海在 +w 側
  for(let u=-80;u<=80;u++)for(let w=-44;w<=12;w++)p(u,0,w,w===12?PALE:w>-8?((u+w)%7===0?BXCO+1:SANDSTONE):SANDSTONE);
  const C=[BXCO,BXCO+6,CSAND,BXCO+8,BXCO+11,SANDSTONE,BXCO+5];let i=0;for(let u=-76;u<=66;){const n=8+(hash(u,5,1)*4|0);if(u+n>-15&&u<15){u=16;continue}rlvmHs(p,u,u+n,-26,-13,2+(hash(u,1,3)*2|0),1,i);const c=C[hash(u,6,2)*7|0],H=0;for(let x=u+1;x<u+n;x++)for(let y=1;y<=8;y++){if(y%4===0||rlvM(x-u,4)===2&&y%4>1||x===(u+u+n>>1)&&y<3)continue;p(x,y,-13,c)}u+=n;i++}
  // 龐貝聖母教堂
  const q=(x,y,z,k,m)=>p(z,y,-14-x,k,m);q.box=(a,b,c,d,e,f,k)=>p.box(c,b,-14-d,f,e,-14-a,k);q.disc=(x,y,z,r,k,ri)=>p.disc(z,y,-14-x,r,(a,c,y)=>typeof k==='function'?k(-c,a,y):k,ri);rlvmCh(q,{L:28,a:5,b:12,H:13,cx:19,cr:5,tw:20,fh:15,dk:BXCO+4});
  // 市集攤位
  for(let k=0;k<9;k++){const u=-64+k*15;if(Math.abs(u)<8)continue;for(const a of[0,6])for(const b of[-4,-1])p.box(u+a,1,b,u+a,3,b,BXWD+11);for(let a=0;a<=6;a++){for(let b=-5;b<=0;b++)p(u+a,4,b,a%2?[BXCO+4,BXCO+9,BXCO+7,BXCO+6][k%4]:BXCO);if(a>0&&a<6){p(u+a,1,-3,BXWD+1);if(hash(k,a,1)<.7)p(u+a,2,-3,[BXCO+8,BXCO+4,BXCO+6,CHOJI][hash(k,a,2)*4|0])}}p(u+3,3,-4,LANTERN)}
  // 碼頭、繫船柱、漁網
  for(let u=-78;u<=78;u+=6)p(u,1,11,BXCO+3);for(const u of[-50,-10,30,62]){p.box(u-1,0,13,u+1,0,36,BXWD+11);for(let w=14;w<=36;w+=5)for(const s of[-1,1])for(let y=-6;y<0;y++)p(u+s,y,w,BXWD+10);p(u,1,36,LANTERN)}for(let k=0;k<8;k++){const u=-70+k*19;p.box(u,1,7,u+2,1,8,hash(k,1,1)<.5?BXCO+7:BXCO+5)}
  const B=[BXCO+9,BXCO+8,BXCO+7,BXCO+9,BXCO+4];let n=0;for(let u=-74;u<=74;u+=10)for(let w=18;w<=66;w+=9){if([-50,-10,30,62].some(a=>Math.abs(a-u)<7&&w<41)||hash(u,w,1)<.28||Math.hypot(u,w)>94)continue;rlvmLz(p,u+(hash(u,2,w)*4|0),w,-2,hash(u,3,w)<.6?1:0,B[n++%5])}
  p.chest(9,1,-9,5,0);p.chest(-10,1,34,4,1)},
 ggantija(p){// 吉甘提亞：兩座並排的巨石神廟，外牆共用。南神廟五個圓龕
  const K=(u,y,w)=>{const e=hash(u>>1,y>>2,w>>1);return e<.45?PALE:e<.8?SANDSTONE:e<.93?BXCO+1:CSAND},T=[[0,-7,5.2],[0,7,5.2],[-14,-8.5,6.2],[-14,8.5,6.2],[-22,0,4.6]],N=[[2,-20.5+0,0]];
  for(let u=-34;u<=24;u++)for(let w=-44;w<=24;w++){const o=Math.min(Math.pow(Math.abs((u+7)/23),2.6)+Math.pow(Math.abs((w-2)/19),2.6),Math.pow(Math.abs((u+4)/16),2.6)+Math.pow(Math.abs((w+28)/14),2.6));if(o>1)continue;const fc=u>9+Math.pow(Math.abs(w-2)/8,2)*1.1&&w>-14||u>7+Math.pow(Math.abs(w+28)/7,2)&&w<=-14;if(fc)continue;let d=1e9;for(const[a,b,r]of T)d=Math.min(d,Math.hypot(u-a,w-2-b)-r);if(Math.abs(w-2)<=1&&u>-22)d=Math.min(d,-1);for(const[a,b,r]of[[2,-34,3.6],[2,-22,3.6],[-8,-34,4],[-8,-22,4]])d=Math.min(d,Math.hypot(u-a,w-b)-r);if(Math.abs(w+28)<=1&&u>-9)d=Math.min(d,-1);
    if(d<=0){p(u,0,w,Math.hypot(u,w)<60&&hash(u>>1,1,w>>1)<.7?BXCO+1:SANDSTONE);continue}const ed=o>.8||u>6&&(u>8+Math.pow(Math.abs(w-2)/8,2)*1.1-1.5||w<-14&&u>6+Math.pow(Math.abs(w+28)/7,2)-1.5),in1=d<1.4,h=ed?5+Math.floor(hash(u>>1,9,w>>1)*3):in1?4+Math.floor(hash(u>>1,5,w>>1)*2):4;for(let y=1;y<=h;y++)p(u,y,w,ed||in1?K(u,y,w):y===h?(hash(u,1,w)<.6?GRASS:PALE):SANDSTONE)}
  // 門石（三石門）、祭壇、火塘
  for(const[u,w]of[[9,2],[-7,2],[-18,2],[6,-28],[-3,-28]]){for(const s of[-2,2])p.box(u,1,w+s,u+1,4,w+s,PALE);p.box(u,5,w-3,u+1,5,w+3,PALE);p.box(u,1,w-1,u+1,4,w+1,AIR)}for(const s of[-1,1]){p.box(-1,1,2+s*11,1,1,2+s*11,PALE);p.box(-1,3,2+s*11,1,3,2+s*11,PALE);p.box(-16,1,2+s*13,-13,1,2+s*13,PALE);for(const a of[-16,-13])p(a,2,2+s*13,PALE);p.box(-16,3,2+s*13,-13,3,2+s*13,PALE)}p.disc(-14,0,8,1,TERRA);p.box(-25,1,1,-24,2,3,PALE);
  for(let u=11;u<=30;u++)for(let w=-40;w<=22;w++)if(Math.hypot(u,w+8)<40)p(u,0,w,hash(u>>1,3,w>>1)<.75?SANDSTONE:BXCO+1);for(const w of[-26,0,8])p(26,1,w,LANTERN);for(const[u,w]of[[-14,-3],[-14,9],[0,-3],[0,7],[2,-34],[-8,-22]])p(u,1,w+1,LANTERN);p.chest(-22,1,4,1,1);p.chest(-9,1,-34,1,1)}};
function rlvmHsS(p,a,b,w0,w1,fl,f,sd){// 臨街面朝 ±x 的房子：把 rlvmHs 轉 90 度
  const x0=Math.min(a,b),x1=Math.max(a,b),q=(x,y,z,k)=>p(z,y,x,k);q.box=(A,B,C,D,E,F,k)=>p.box(C,B,A,F,E,D,k);rlvmHs(q,w0,w1,x0,x1,fl,f,sd)}
/* 地形：島、瓦萊塔半島（兩側都是海灣）、姆迪納山丘、馬薩什洛克灣 */
const rlvmP=(u,w)=>{const t=8*(1-Math.abs(rlvM(u,70)-35)/17.5);return Math.min(430+Math.max(0,t)-u+0,82-w+Math.max(0,t)*.8,w+128+Math.max(0,t)*.8,u-120+400)};
function rlvmH(u,w){const G=RLVMG,pn=rlvmP(u,w);if(u>30&&pn>=0&&w>-150&&w<110){if(Math.abs(u-330)<=54&&w>55)return G-6;return Math.round(G+1+53*rlvS((u-10)/115))}
  let h=G+2+2*Math.sin(u/61+w/83)+1.5*Math.sin(w/37-u/71);const rr=Math.hypot(u/1.04,w)+22*Math.sin(Math.atan2(w,u)*5)+9*Math.sin(Math.atan2(w,u)*13);let s=(612-rr)/18;if(u>60)s=Math.min(s,Math.max((w-225)/14,(-240-w)/14,(60+26-u)/14));if(u>395&&w<225&&w>-240)s=Math.min(s,-1);const b=Math.max(-(w-405),Math.hypot((u-400)/1.15,w-470)-92);if(w>380)s=Math.min(s,w<=404&&Math.abs(u-400)<92?1:Math.min((Math.hypot((u-400)/1.1,w-480)-100)/10,Math.abs(u-400)<70&&w>470?-2:9));
  for(const[a,c,r0,r1,H]of[[-380,-300,100,190,34],[-330,330,44,130,14],[-80,-380,46,80,3]]){const d=Math.hypot(u-a,w-c);h+=(G+H-h)*rlvS((r1-d)/(r1-r0))}
  if(Math.abs(u-400)<92&&w<=404&&w>330)h+=(G-h)*rlvS((w-330)/16);
  if(s<=0)return Math.round(G-5+Math.max(-10,s*2));return Math.round(G-1+(h-G+1)*rlvS(s))}
function rlvmCol(u,w,set){set(0,BEDROCK);const h=rlvmH(u,w),e=hash(u,3,w),G=RLVMG,pn=rlvmP(u,w),V=u>30&&pn>=0&&w>-150&&w<110&&h>G;for(let y=1;y<h-2;y++)set(y,V&&pn<3||V&&u<130?(y%13===0?PALE:rlvmK(u,y,w)):y>h-6?SANDSTONE:STONE);
  if(h<=G-2){for(let y=h-2;y<=h;y++)set(y,SAND);for(let y=h+1;y<=G-2;y++)set(y,WATER);return}
  if(V){for(let y=h-2;y<=h;y++)set(y,SANDSTONE);if(pn<1.2)set(h+1,BXWA);if(e<.15)set(h,PALE);return}
  set(h-2,SANDSTONE);set(h-1,DIRT);const rd=Math.abs(w+20)<=4&&u>-380&&u<=30||Math.abs(u+80)<=3&&w<-20&&w>-345||Math.abs(u+380)<=3&&w<=-20&&w>-206||Math.abs(u+300)<=3&&w>-20&&w<330&&w>=-20||Math.abs(w-330)<=3&&u>-300&&u<400||Math.abs(u-400)<=3&&w>327&&w<350;if(rd){set(h,e<.7?SANDSTONE:PALE);return}
  // 用石牆隔開的田地
  const f=rlvM(u+Math.round(6*Math.sin(w/40)),34)===0||rlvM(w+Math.round(6*Math.sin(u/40)),28)===0,cl=rlvmC(u,w);if(cl){set(h,e<.7?SANDSTONE:GRASS);return}if(h<=G){set(h,SAND);return}set(h,hash(u/34|0,2,w/28|0)<.25?SAND:e<.1?SANDSTONE:GRASS);if(f&&e<.9)set(h+1,BXWA+1);else if(e<.03)set(h+1,TALLGRASS);else if(e<.04)set(h+1,e<.035?FLOWER_R:FLOWER_Y)}
const rlvmC=(u,w)=>rlvR(u,w,-380,-300)<100||rlvR(u,w,-330,330)<46||rlvR(u,w,-80,-380)<46||Math.abs(u-400)<92&&w>344&&w<=406;
function rlvmTrees(u,w,put){const e=hash(u,7,w);if(e>.0016||u>30&&w>-260&&w<235||rlvmC(u,w)||rlvR(u,w,-380,-300)<106||rlvmH(u,w)<=RLVMG)return;for(const a of[-380,-300,-80])if(Math.abs(u-a)<7)return;if(Math.abs(w+20)<8||Math.abs(w-330)<7)return;rlvTree(u,w,put,rlvmH(u,w),e<.0004?1:e<.0007?2:0)}
const rlvmT=thmAdd({k:'malta1',real:1,H:144,n:'真實比例・馬爾他',sn:'馬爾他通行證',d:'瓦萊塔、姆迪納、馬薩什洛克漁港和吉甘提亞巨石神廟',in:'前面就是瓦萊塔，走到底是上巴拉卡花園',R:640,G:RLVMG,sp:[176,-20,0,-1.57],fr:[180,-26],fg:RLVMV,fb:SANDSTONE,pad:4,col:rlvmCol,trees:rlvmTrees,
 marks:[{k:'barrakka',n:'上巴拉卡花園與禮炮台',h:'從花園的石拱看大港；可以走到下層的八門禮炮，或搭電梯到碼頭',u:330,w:28,r:54,br:80,lod:2,g:RLVMV,a:[0,-4]},{k:'stjohn',n:'聖約翰副主教座堂',h:'外面樸素，裡面全是金飾和彩色大理石墓碑',u:238,w:14,r:44,br:52,lod:2,g:RLVMV,a:[-38,0]},{k:'street',n:'瓦萊塔老街',h:'石灰岩樓房和一整排彩色木陽台',u:250,w:-68,r:64,br:68,lod:2,g:RLVMV,a:[0,0]},
  {k:'mdina',n:'姆迪納古城門',h:'走石橋過護城河，穿過 1724 年的城門進「寂靜之城」',u:-380,w:-300,r:92,br:98,lod:2,g:RLVMG+34,a:[0,94]},{k:'stpaul',n:'姆迪納聖保祿主教座堂',h:'紅白條紋圓頂和兩座鐘塔',u:-355,w:-318,r:40,br:44,lod:2,g:RLVMG+34,a:[-30,0]},{k:'mosta',n:'莫斯塔圓頂教堂',h:'圓形大廳內徑 37 公尺',u:-80,w:-380,r:42,br:44,lod:2,g:RLVMG+3,a:[0,40]},
  {k:'marsa',n:'馬薩什洛克漁港',h:'船頭畫著眼睛的彩色漁船 luzzu',u:400,w:392,r:80,br:96,lod:2,a:[0,8]},{k:'ggantija',n:'吉甘提亞巨石神廟',h:'五千多年前的神廟，走進五個圓龕',u:-330,w:330,r:42,br:54,lod:2,g:RLVMG+14,a:[28,2]}],
 zone:(u,w)=>rlvR(u,w,-380,-300)<100?'姆迪納':u>40&&w>-150&&w<110?'瓦萊塔':rlvR(u,w,400,400)<130?'馬薩什洛克':rlvR(u,w,-80,-380)<70?'莫斯塔':'馬爾他',
 loot:()=>[[GINGOT,2,6,.6],[EMERALD,3,8,.55],[BREAD,2,4,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]],onStamp(n,N){if(n===N)achieve('rlvall2')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#7cc0ef',0,0,120,72);R('#2f7fc0',0,48,120,24);R('#e6cf9c',0,26,74,24);R('#cdb27c',0,46,74,4);for(let i=0;i<6;i++)R('#7cc0ef',6+i*11,34,6,10);R('#d9c08a',20,12,22,14);R('#b94a3a',24,6,14,7);R('#2459b0',70,56,34,6);R('#f0c53a',68,53,38,3);R('#c83a2c',72,62,30,3);R('#ffffff',98,55,4,4);R('#1a1a1a',99,56,2,2)}});
for(const m of rlvmT.marks)if(RLVMB[m.k])m.build=RLVMB[m.k];
ACHV.push(['rlvall2','馬爾他通行證','走遍瓦萊塔、姆迪納、莫斯塔、馬薩什洛克和吉甘提亞']);
