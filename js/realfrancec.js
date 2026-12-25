'use strict';
/* 真實比例：阿爾薩斯與香檳（alsace1）。1 格 = 1 公尺，u 往東、w 往南，只有地標之間的距離縮短。
   史特拉斯堡主教座堂 長 112、立面寬 51.5、平台高 66、尖塔 142、中殿高 32；沃邦水壩 約 120 */
const RFCG=16,rfcM=(a,n)=>((a%n)+n)%n,rfcS=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},
 rfcAr=(x,y,r,h)=>{x=Math.abs(x);return x<=r&&(y<=h||x*x+(y-h)*(y-h)<=r*r+.5)},
 rfcPt=(x,y,r,h)=>{x=Math.abs(x);return x<=r&&(y<=h||Math.hypot(x+r*.8,y-h)<=r*1.8+.2)},// 尖拱
 rfcTree=(u,w,put,y,h=5)=>{for(let i=1;i<=h;i++)put(u,y+i,w,LOG,1);for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++)for(let b=0;b<=5;b++){const q=a*a+c*c+(b-2.4)*(b-2.4)*1.2;if(q<9.5&&!(q>7&&hash(u+a,b,w+c)<.35))put(u+a,y+h-1+b,w+c,LEAVES)}};
/* ---------- 街廓 ---------- [u0,u1,w0,w1] */
const RFCB=[],RFCX=[[-92,74,-46,46],[466,516,258,334],[-460,-392,60,240]];
{const hit=(a,b,c,d)=>RFCX.some(r=>b>r[0]&&a<r[1]&&d>r[2]&&c<r[3]),add=(a,b,c,d)=>{if(!hit(a,b,c,d))RFCB.push([a,b,c,d])};
 for(let i=0;i<13;i++){const a=-340+46*i,b=a+40;for(let j=0;j<8;j++){const c=-156+34*j;if(b<-240&&c>60)add(a,b,78,94);else add(a,b,c,c+28)}for(const c of[174,208])if(b<-240)add(a,b,208,236);else add(a,b,c,c+28)}
 for(const r of[[-376,-314,121,138],[-300,-256,121,138],[-376,-314,162,179],[-300,-256,162,179]])RFCB.push(r);
 for(let i=0;i<7;i++){const a=330+46*i,b=a+40;for(const[c,d]of[[262,294],[300,332],[338,364],[376,402],[408,440],[446,478]])add(a,b,c,d)}
 for(let i=0;i<5;i++)for(const c of[-498,-464])add(-72+30*i+(i>2?6:0),-46+30*i+(i>2?6:0),c,c+26)}
const rfcBI=new Map();RFCB.forEach((r,i)=>{for(let a=r[0]>>5;a<=r[1]>>5;a++)for(let b=r[2]>>5;b<=r[3]>>5;b++){const k=a*100+b;if(!rfcBI.has(k))rfcBI.set(k,[]);rfcBI.get(k).push(i)}});
const rfcBk=(u,w)=>{const L=rfcBI.get((u>>5)*100+(w>>5));if(L)for(const i of L){const r=RFCB[i];if(u>=r[0]&&u<=r[1]&&w>=r[2]&&w<=r[3])return i}return-1};
/* 阿爾薩斯木桁架屋：石造一樓、彩色灰泥、深色木架、又高又陡的屋頂 */
const RFCK=[BXCO,SANDSTONE,BXCO+1,TERRA+1,BXCO+8,BXCO+6,ROSES,BXCO,BXWD+1,PALE,BXCO+7,TERRA];
function rfcHouse(u,w,i,A,set){const r=RFCB[i],a=u-r[0],b=r[1]-u,c=w-r[2],e=r[3]-w,dz=Math.min(c,e),dx=Math.min(a,b),thin=r[3]-r[2]<20,lx=thin||dz<=dx,d=lx?dz:dx,t=lx?a:c,L=lx?r[1]-r[0]:r[3]-r[2],back=lx?(c<e?0:1):(a<b?2:3);
  if(d>8){set(A,GRASS);if(hash(u,1,w)<.06)set(A+1,FLOWER_R);return}let n=t>>3,m=t&7;if(L-n*8<4&&n>0){n--;m=7}const id=hash(i*7+n,back,31),K=RFCK[id*97%12|0],B=id*13%1<.8?BXWD+9:BXCO+12,H=id*29%1<.55?13:9,gb=id*7%1<.62,end=t===0||t===L,wl=d===0||d===8||m===0||end,f0=d===0||end;
  set(A,wl?STONE:BXWD+9);for(let y=1;y<=H;y++){const f=(y-1)&3;let k=AIR;if(f0)k=y<4?(end&&d?(d===4&&y>1?GLASS:SBRICK):m===2?AIR:(m===4||m===5)&&y>1?GLASS:SBRICK):y===4||f===3?B:m===0?B:m===2||m===5||end&&d===4?(f===0?(m===5&&y<9?RWOOL:K):GLASS):(m===1||m===6)&&f===0||m===3&&f===1||m===4&&f===2?B:K;else if(wl)k=f===3?B:K;else if(f===3)k=BXWD+9;else if(y===3&&m===4&&d===4)k=LANTERN;else if(y===1&&d===5&&m>2&&m<6)k=BXWD+9;else if(y<4&&d===7&&m===6)k=BARREL;set(A+y,k)}
  const q=gb?Math.min(m,7-m)*1.9:Math.min(d,8-d)*1.55,h=H+1+Math.floor(q);for(let y=H+1;y<h;y++)set(A+y,wl?((y-H)%4===0||m===0||m===7?B:m===3&&d===0&&(y-H)%4===2?GLASS:K):BXWD+9);set(A+h,id*19%1<.75?TERRA+2:TERRA+3);
  if(!gb&&(m===3||m===4)&&d===2){set(A+h,GLASS);set(A+h+1,TERRA+2)}if(d===6&&m===(gb?1:4))for(let y=1;y<4;y++)set(A+h+y,BRICK);if(d===6&&m===(gb?1:4)&&id<.12)set(A+h+4,HAYR)}
/* ---------- 水路 ---------- 伊爾河在小法蘭西分成三道；科爾馬是窄窄的勞赫河 */
const rfcR=(u,w)=>{if(w>90&&w<212&&u<760){const o=Math.abs(w-150);if(u<-392)return Math.min(60-o,50);const k=rfcS(-262,-238,u);if(u<-238){const c=Math.max(8-Math.abs(w-(110+40*k)),8-Math.abs(w-(190-40*k)),8+6*k-o);return u<-384?Math.max(c,60-o-(u+392)*8):c}return 14-o}return w>350&&w<390&&u>312&&u<664?5-Math.abs(w-370):-99};
const RFCD=[-311,-251,-200,-62,76,214];/* 橋 */
const rfcHill=(u,w)=>{const a=Math.max(0,Math.abs(u-340)-120),d=Math.hypot(a,(w+430)*1.35);return d};
function rfcH(u,w){let h=0;const d=rfcHill(u,w);if(d<210)h=62*(1-rfcS(42,205,d));const v=Math.hypot(u,w+470);if(v>78&&v<330&&w<-215)h=Math.max(h,11*rfcS(80,190,v)*(1-rfcS(210,330,v))*(.7+.3*Math.sin(u/37+w/29)));const R=Math.hypot(u,w);if(R>650)h=Math.max(h,26*rfcS(650,840,R)*(.7+.3*Math.sin(u/70)*Math.cos(w/60)));if(Math.abs(w-150)<90)h=0;return Math.round(h)}
const rfcTown=(u,w)=>u>-346&&u<262&&w>-162&&w<240||u>-470&&u<-340&&w>70&&w<230?1:u>322&&u<660&&w>254&&w<484?2:Math.abs(u)<84&&w>-508&&w<-430?3:Math.abs(u+430)<105&&Math.abs(w+400)<70?4:0;
function rfcCol(u,w,set){const G=RFCG;set(0,BEDROCK);const h=G+rfcH(u,w),r=rfcR(u,w),T=rfcTown(u,w);for(let y=1;y<h-6;y++)set(y,STONE);
  if(r>0){set(G-6,SAND);const col=T===2;for(let y=G-5;y<=G-(col?1:3);y++)set(y,WATER);
    if(T===2){const m=rfcM(u-324,46);if(m<5){set(G-1,SBRICK);set(G,m===0||m===4?PALE:COBBLE);if(m===0||m===4)set(G+1,BXWA+1);return}if(r<1.1&&m<8){for(let y=G-5;y<=G-1;y++)set(y,SBRICK);return}if(r>1&&r<4&&w<370&&rfcM(u,23)>9&&rfcM(u,23)<16){set(G-1,BXWD+9);if(r<2||r>=3||rfcM(u,23)===10||rfcM(u,23)===15)set(G,[BXCO+4,BXCO+7,BXCO+9][rfcM(Math.floor(u/23),3)]);else set(G,AIR)}return}
    for(const b of RFCD)if(Math.abs(u-b)<=4){const o=Math.abs(u-b);if(u<-238||w>130&&w<170){const s=rfcM(w-150,14)-7;for(let y=G-1;y<=G;y++)set(y,y===G?(o<4?COBBLE:PALE):SBRICK);if(r<2)for(let y=G-5;y<G;y++)set(y,SBRICK);if(o===4){set(G+1,BXWA+1);if(rfcM(w,3)===0&&T)set(G+2,hash(u,1,w)<.5?FLOWER_R:FLOWER_Y)}if(o===4&&rfcM(w,3)===0)set(G+1,SBRICK);return}}
    if(r<=1){const m=rfcM(u,24)-1;if(m>=0&&m<3)for(let y=G-5;y<=G-3+m;y++)set(y,PALE)}return}
  if(r>-1.6){for(let y=G-6;y<=G;y++)set(y,SBRICK);let br=0;if(T===2)return;for(const b of RFCD)if(Math.abs(u-b)<=4)br=1;if(!br&&T&&rfcM(u,24)>4)set(G+1,BXPN+1);return}
  for(let y=Math.max(1,h-6);y<h;y++)set(y,y>h-3?DIRT:STONE);
  if(T){const i=rfcBk(u,w);if(i>=0){rfcHouse(u,w,i,h,set);return}if(T===1&&Math.abs(u+9)<=83&&Math.abs(w)<=46){set(h,rfcM(u,9)===0||rfcM(w,9)===0?PALE:hash(u,8,w)<.35?SBRICK:COBBLE);return}set(h,hash(u,8,w)<.3?SBRICK:hash(u,9,w)<.2?PALE:COBBLE);return}
  if(Math.abs(u-76)<=3&&w>-600&&w<-156||Math.abs(w-246)<=3&&Math.abs(u)<800||Math.abs(u-494)<=3&&w>240&&w<258||Math.abs(w+300)<=3&&u>-440&&u<80||Math.abs(u+430)<=3&&w>-332&&w<-298){set(h,Math.abs(w-246)===3||Math.abs(u-76)===3?SANDSTONE:ROAD);return}
  const v=Math.hypot(u,w+470);if(v<330&&w<-215&&rfcHill(u,w)>120){const m=rfcM(Math.round(w+Math.sin(u/40)*6),4);if(rfcM(u,60)<3||m!==0){set(h,m===2||rfcM(u,60)<3?SANDSTONE:GRASS);return}set(h,DIRT);set(h+1,rfcM(u,4)===0?FENCE:LEAVES);set(h+2,LEAVES);return}
  set(h,rfcHill(u,w)<60&&hash(u>>1,3,w>>1)<.35?STONE:GRASS);if(hash(u,4,w)<.06)set(h+1,hash(u,5,w)<.3?WFL+3:hash(u,6,w)<.2?FLOWER_Y:TALLGRASS)}
function rfcTrees(u,w,put){const hh=hash(u,3,w);if(hh>.022)return;const T=rfcTown(u,w),r=rfcR(u,w);if(T){if(T===1&&r<-5&&r>-14&&hh<.006&&rfcBk(u,w)<0&&w>70)rfcTree(u,w,put,RFCG,5);return}if(r>-6||Math.abs(w-246)<7||Math.abs(u-76)<7||Math.abs(w+300)<6||Math.abs(u+430)<6)return;
  const d=rfcHill(u,w),v=Math.hypot(u,w+470);if(d<48||v<330&&w<-215&&d>120)return;const n=d<200?.02:.0035+.014*(hash(u>>5,2,w>>5)>.6);if(hh>n||d<62&&w>-430&&u>180&&u<480&&hh>.004)return;const y=RFCG+rfcH(u,w);if(d<200&&hash(u,9,w)<.6){for(let i=1;i<=9;i++)for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++)if(i>2&&Math.hypot(a,c)<=(10-i)*.34+(i%2)*.5)put(u+a,y+i,w+c,PINE);for(let i=1;i<=3;i++)put(u,y+i,w,LOG,1)}else rfcTree(u,w,put,y,4+(hh*3000%4|0))}
const rfcFar=(u,w)=>{const i=rfcTown(u,w)?rfcBk(u,w):-1;if(i>=0)return[14,TERRA+2,i%3?BXCO:SANDSTONE];if(rfcR(u,w)>0)return[-3,WATER,SBRICK];const h=rfcH(u,w);if(rfcHill(u,w)<190&&rfcHill(u,w)>40&&hash(u>>2,2,w>>2)<.6)return[h+6,PINE,PINE];return[h,rfcTown(u,w)?COBBLE:GRASS,DIRT]};
const RFC={};
/* ---------- 史特拉斯堡主教座堂 ---------- 孚日山的粉紅砂岩；只有北邊有尖塔，142 公尺 */
const rfcRk=(x,y,z)=>{const h=hash(x,y,z);return h<.86?ROSES:h<.95?TERRA:SANDSTONE};
RFC.cath=p=>{// x 向東：西立面 -56，後殿 56；z 負的是北
  const S=rfcRk,gl=(a,b)=>SGLASS+[0,2,2,1,3,0,2,1][(hash(a,b,3)*8)|0];
  // 西立面：寬 52、深 12、平台高 66；外面一層細石柱像豎琴的弦
  for(let x=-56;x<=-45;x++)for(let z=-26;z<=26;z++){const Z=Math.abs(z),fr=x===-56,e=fr||x===-45||Z===26,bt=Z===9||Z===10||Z>=25,c=Z<9?z:Z-17.5,fl=y=>y===20||y===42||y===66;for(let y=0;y<=66;y++){let k=AIR;
      if(y===0)k=PALE;else if(e){k=S(x,y,z);if(fr||x===-45){if(Z<9){if(y<=13&&rfcPt(z,y,fr?4.5:6,8))k=fr&&Math.abs(z)<.5?S(x,y,z):y>9&&fr?gl(y,z):AIR;const d=Math.hypot(z,y-31);if(fr&&d<=7.4)k=d>6.6||d<1.2?SANDSTONE:rfcM(Math.round(Math.atan2(y-31,z)/6.283*32),2)?gl(d|0,z):BXCO+3;else if(!fr&&d<7)k=AIR;if(y>45&&y<61&&(Math.abs(Z-4)<1.6)&&rfcPt(Z-4,y-45,1.6,11))k=fr?GLASS:AIR}
          else if(!bt){if(y<=10&&rfcPt(c,y,3,6))k=fr?(y>7?gl(y,z):Math.abs(c)<1?AIR:BXWD+9):AIR;if(fr&&y>23&&y<39&&rfcPt(c,y-23,3,11))k=Math.round(Math.abs(c)*2)===3?SANDSTONE:gl(y,z);if(y>45&&y<62&&rfcPt(c,y-45,3,12))k=Math.round(Math.abs(c)*2)===3?SANDSTONE:GLASS}}
        else if(y>24&&y%22>4&&y%22<17&&rfcM(x,4)<2)k=GLASS;if(y===21||y===43||y===65)k=SANDSTONE}else if(bt&&Z<11&&y<=42)k=S(x,y,z);else if(fl(y)&&!(y===20&&Z<9))k=SBRICK;if(k||e)p(x,y,z,k)}
    if(e)p(x,67,z,BXWA+3)}
  for(let z=-26;z<=26;z++){const Z=Math.abs(z),bt=Z===9||Z===10||Z>=25;if(bt)for(let y=1;y<=68;y++){p(-57,y,z,S(-57,y,z));if(y<44)p(-58,y,z,S(-58,y,z))}else if(rfcM(z,3)===0&&Z>9)for(let y=22;y<=41;y++)p(-57,y,z,SANDSTONE);else if(rfcM(z,3)===0)for(const[a,b]of[[17,23],[40,62]])for(let y=a;y<=b;y++)p(-57,y,z,SANDSTONE)}
  // 三個山牆、門口的使徒像、中央門上的三角楣
  for(const[c,r,b]of[[0,6,14],[-17.5,4,11],[17.5,4,11]])for(let i=0;i<=r;i++)for(const s of[-1,1])for(let y=0;y<2;y++)p(-57,b+Math.round((r-i)*1.6)+y,Math.round(c+s*i),SANDSTONE);for(const c of[-17,-5,5,17])for(const s of[-1,1]){const z=c+s*(Math.abs(c)>9?4:1);p(-57,2,z,PALE);p(-57,3,z,PALE);p(-57,4,z,BXWA+3)}for(let z=-7;z<=7;z+=2)for(let y=39;y<=40;y++)p(-57,y,z,PALE);
  // 北塔八角層、四座角樓、鏤空尖塔
  const X0=-50,Z0=-16,oc=(a,c)=>Math.max(Math.abs(a),Math.abs(c),(Math.abs(a)+Math.abs(c))*.7071);
  for(let y=67;y<=103;y++)for(let a=-8;a<=8;a++)for(let c=-8;c<=8;c++){const d=oc(a,c);if(d>7.6||d<=6.3&&y!==103&&y!==84)continue;const m=Math.min(Math.abs(a),Math.abs(c)),q=Math.abs(Math.abs(a)-Math.abs(c)),op=(m<=1.5||q<=1)&&(y>69&&y<82||y>86&&y<100);if(op){p(X0+a,y,Z0+c,m===0&&d>6.9?SANDSTONE:AIR);continue}if(d<=1&&y===84)continue;p(X0+a,y,Z0+c,y===84||y===103||y===67?SANDSTONE:S(a,y,c))}
  for(const s of[-1,1])for(const t of[-1,1]){for(let y=67;y<=106;y++)p.disc(X0+s*7,y,Z0+t*7,2,(a,c)=>Math.hypot(a,c)<1.2?AIR:(a+c+y)%4===0&&a*c===0&&y%3?AIR:rfcRk(a,y,c));p.cone(X0+s*7,107,Z0+t*7,2,6,ROSES)}
  for(let y=104;y<=138;y++){const r=7.4*(1-(y-104)/36);for(let a=-8;a<=8;a++)for(let c=-8;c<=8;c++){const d=oc(a,c);if(d>r+.3||d<r-1)continue;const co=Math.abs(Math.abs(a)-Math.abs(c)*2)<1.2||Math.abs(Math.abs(c)-Math.abs(a)*2)<1.2;if(y%5===4||co||r<2.4)p(X0+a,y,Z0+c,y%5===4?SANDSTONE:rfcRk(a,y,c))}if(y%5===4)for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])p(X0+Math.round(a*(r+1)),y+1,Z0+Math.round(c*(r+1)),BXWA+3)}p.box(X0,138,Z0,X0,142,Z0,ROSES);p(X0,140,Z0-1,ROSES);p(X0,140,Z0+1,ROSES);
  // 中殿：中央寬 16、拱頂高 32，兩側走道高 16，外面飛扶壁
  for(let x=-44;x<=12;x++)for(let z=-19;z<=19;z++){const Z=Math.abs(z),b=rfcM(x+44,8),pl=(Z===8||Z===9)&&(b===0||b===1);p(x,0,z,Z>17?PALE:(x+z)&1?PALE:SANDSTONE);
    if(Z>=18){for(let y=1;y<=16;y++)p(x,y,z,Z===19?(b<2?S(x,y,z):AIR):y>4&&y<14&&b>2&&b<7&&rfcPt(b-4.5,y-4,1.6,7)?gl(x,y):S(x,y,z))}else for(let y=1;y<=31;y++){let k=AIR;if(pl)k=S(x,y,z);else if(Z===8||Z===9)k=y<14&&rfcPt(b-4.5,y,3,9)?AIR:y<16?S(x,y,z):Z===9?(y>18&&y<30&&b>2&&b<7?gl(x,y):S(x,y,z)):AIR;else if(Z>9&&y>=16)continue;p(x,y,z,k)}
    if(Z>9&&Z<19){p(x,16,z,S(x,16,z));p(x,17+Math.floor((18-Z)*.4),z,CU3)}if(Z<=9){const v=32-Math.floor(Math.max(0,Z-3)*.45);for(let y=v;y<=32;y++)p(x,y,z,b<2||Z===0?SANDSTONE:PALE);const r=33+Math.round((9.5-Z)*1);p(x,r,z,COPG);p(x,r-1,z,COPG)}if(b===0&&Z>9){const y=19+Math.round((19-Z)*.9);p(x,y,z,S(x,y,z));p(x,y+1,z,SANDSTONE)}if(b===0&&Z===19){for(let y=16;y<=22;y++)p(x,y,z,S(x,y,z));p(x,23,z,BXWA+3)}}
  // 橫廳、交叉部的矮塔、後殿
  for(let x=13;x<=30;x++)for(let z=-29;z<=29;z++){const Z=Math.abs(z),e=x===13||x===30||Z===29,op=x===13&&(Z<8||Z>10&&Z<17)&&1,hi=x===13?(Z<8?30:12):0,E=x===30&&Z<8;p(x,0,z,(x+z)&1?PALE:SANDSTONE);for(let y=1;y<=26;y++){let k=e?S(x,y,z):AIR;if(op&&y<hi||E&&y<22&&rfcAr(z,y,7,15))k=AIR;else if(Z===29&&y>8&&y<22&&Math.abs(Math.abs(x-21.5)-4)<2)k=gl(x,y);else if(Z===29&&z>0&&Math.abs(Math.abs(x-21.5)-3)<1.2&&y<5)k=AIR;else if(!e&&(x===21||x===22)&&(Z===10||Z===11||Z===20)&&y<27)k=S(x,y,z);p(x,y,z,k)}p(x,27,z,PALE);const q=Math.min(x-13,30-x),r=28+Math.round(q*.9);p(x,r,z,COPG);if(Z===29)for(let y=28;y<r;y++)p(x,y,z,S(x,y,z))}
  for(let y=27;y<=44;y++)for(let a=-9;a<=9;a++)for(let c=-9;c<=9;c++){const d=oc(a,c);if(d>8.6||d<7.4&&y>27)continue;if(d<7.4){p(22+a,y,c,PALE);continue}p(22+a,y,c,y>32&&y<41&&(rfcM(a+c,3)===0)?AIR:y===44?SANDSTONE:S(a,y,c))}for(let i=0;i<=13;i++){const r=9.2*(1-i/14);for(let a=-10;a<=10;a++)for(let c=-10;c<=10;c++){const d=oc(a,c);if(d<=r+.3&&d>r-1.5)p(22+a,45+i,c,COPG)}}p(22,59,0,GOLDL);
  for(let x=31;x<=54;x++)for(let z=-9;z<=9;z++){const d=x<46?9-Math.abs(z):9-Math.hypot(x-46,z);if(d<0)continue;p(x,0,z,PALE);for(let y=1;y<=24;y++)p(x,y,z,d<1.2?(x>52&&Math.abs(z)<3&&y>7&&y<20?gl(z,y):S(x,y,z)):y===24?BXCO+9:y===23&&rfcM(x+z,4)===0?GOLDL:y===1&&x>32?PALE:AIR);p(x,25+Math.round(d),z,COPG);p(x,24+Math.round(d),z,COPG)}
  p.box(44,2,-2,45,2,2,PALE);p(45,3,0,GOLDL);p(45,3,-2,CANDLE+2);p(45,3,2,CANDLE+2);
  // 南橫廳的天文鐘（高 18）和天使柱
  for(let y=1;y<=18;y++)for(let z=14;z<=20;z++){const Z=Math.abs(z-17),w=y<8?3:y<14?2:y<17?1:0;if(Z>w)continue;p(29,y,z,Z===w?(y%3?BXWD+9:GOLDL):BXCO+9);p(28,y,z,y===7||y===13?GOLDL:AIR)}for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const d=Math.hypot(a,b);if(d<2.5){p(28,4+b,17+a,d>1.6?GOLDL:b===0||a===0?BXCO+3:BXCO);if(d<1.6)p(28,10+b,17+a,d<1?GOLDL:BXCO+8)}}
  // 講道壇、管風琴、長椅、燈
  p.box(-8,1,-6,-7,3,-5,PALE);p(-8,4,-6,BXWA+3);for(let y=17;y<=27;y++)for(let x=-24;x<=-20;x++)p(x,y,-7,y<19||Math.abs(x+22)===2?GOLDL:y%2?IRONBLK:BXCO+4);for(let x=-36;x<=4;x+=3)for(const s of[-1,1])p.box(x,1,s>0?2:-6,x,1,s>0?6:-2,BXWD+2);for(let x=-40;x<=8;x+=8)for(const z of[-13,0,13]){for(let y=z?12:20;y<(z?16:31);y++)p(x+4,y,z,CHAIN);p(x+4,z?11:19,z,LANTERN)}for(const z of[-14,-24,14,24])p(18,14,z,LANTERN);
  // 登塔：南側塔樓的升降光柱（真的是 332 階）
  p.box(-51,1,17,-51,66,17,GLIFT);p(-51,67,17,AIR);for(const y of[20,42]){p(-52,y,17,SBRICK)}p(-48,4,14,LANTERN);p(-48,46,14,LANTERN);p.box(-49,67,20,-47,70,24,BXWD+1);p.box(-48,67,20,-48,69,23,AIR);p.box(-48,71,20,-48,71,24,TERRA+2);p.chest(-48,67,14,4,2);p.chest(36,2,6,4,2);p.chest(18,1,-26,5,1)};
/* 廣場上的卡梅澤爾之家：深色木雕，1427 年起蓋 */
RFC.kamm=p=>{for(let x=-6;x<=6;x++)for(let z=-5;z<=5;z++){const e=Math.abs(x)===6||Math.abs(z)===5,t=Math.abs(z)===5?x:z;p(x,0,z,PALE);for(let y=1;y<=16;y++){const f=(y-5)%4;p(x,y,z,e?(y<=4?(rfcM(t,4)===2&&rfcAr(0,y,1,3)?(z===5&&t===2&&y<3?AIR:GLASS):SANDSTONE):f===3?BXWD+9:(t&1)&&f?SGLASS+1:BXCO+12):f===3||y===4?BXWD+9:y===3&&!x&&!z?LANTERN:AIR)}const h=17+Math.round((6-Math.abs(x))*1.8);for(let y=17;y<h;y++)p(x,y,z,Math.abs(z)===5?((y-17)%3===1&&x%2===0&&Math.abs(x)<4?GLASS:BXCO+12):AIR);p(x,h,z,TERRA+2)}p.chest(3,1,-3,5,1)};
/* ---------- 小法蘭西 ---------- 加蓋橋的塔樓、沃邦水壩、皮匠之家、船閘 */
RFC.petite=p=>{// 原點 (-388,150)：河面在 y=-3
  const S=(x,y,z)=>{const h=hash(x,y,z);return h<.75?SANDSTONE:h<.88?TERRA:PALE};
  // 沃邦水壩：120 公尺長、13 個拱，屋頂是看風景的平台
  for(let z=-61;z<=61;z++)for(let x=-62;x<=-50;x++){const m=rfcM(z+4.5,9)-4.5,e=x===-62||x===-50;for(let y=-6;y<=9;y++){const ar=Math.abs(z)<59&&rfcAr(m,y+6,3,3);if(ar&&y<1){if(y>-3)p(x,y,z,AIR);continue}p(x,y,z,y===1||y===9?PALE:e?(y>3&&y<7&&Math.abs(m)<1.2?(y===6?SANDSTONE:GLASS):S(x,y,z)):y>1?(Math.abs(z)===61?AIR:y===7&&m===.5&&x===-56?LANTERN:AIR):S(x,y,z))}p(x,10,z,e?BXWA+3:Math.abs(x+56)<3&&rfcM(z,3)?GRASS:PALE)}
  for(const s of[-1,1]){for(let y=2;y<=4;y++)for(let x=-57;x<=-55;x++)p(x,y,s*61,AIR);for(let i=0;i<=1;i++)for(let x=-57;x<=-55;x++){p(x,0,s*(62+i),PALE);p(x,1,s*62,PALE)}p.lad(-51,2,10,s*56,1);p(-51,11,s*56,AIR);p.box(-52,10,s*56,-52,10,s*56,PALE)}
  // 三座方塔和一段橋（橋的木頂十八世紀就拆了）
  for(let z=-50;z<=56;z++)for(let x=-3;x<=3;x++){const m=rfcM(z+5,14)-5;for(let y=-6;y<=0;y++)if(!(Math.abs(m)<4.5&&y<-1&&rfcAr(m,y+6,4,2)))p(x,y,z,y===0?(Math.abs(x)===3?PALE:COBBLE):S(x,y,z));if(Math.abs(x)===3)p(x,1,z,BXWA+3);else for(let y=1;y<4;y++)p(x,y,z,AIR)}
  for(const z0 of[-22,20,58]){for(let y=-6;y<=20;y++)for(let a=-4;a<=4;a++)for(let c=-4;c<=4;c++){const e=Math.max(Math.abs(a),Math.abs(c))===4;p(8+a,y,z0+c,e?(y===17?PALE:y>4&&y%6===0&&a*c===0&&(a||c)?AIR:a===-4&&Math.abs(c)<1&&y>0&&y<4?AIR:S(a,y,c+z0)):y<=0||y===8||y===16?BXWD+9:AIR)}for(let i=0;i<=8;i++)for(let a=-5;a<=5;a++)for(let c=-5;c<=5;c++){const d=Math.max(Math.abs(a),Math.abs(c));if(d<=5-i*.6&&d>3.8-i*.6)p(8+a,21+i,z0+c,TERRA+2)}p.box(3,0,z0-1,4,0,z0+1,COBBLE);p(3,1,z0,AIR);p.lad(11,1,16,z0,1);p(8,6,z0,LANTERN)}
  // 船閘和河面的遊船、花箱
  for(const z of[-8,7])p.box(100,-5,z,101,0,z,SBRICK);p.box(100,-5,-7,100,-1,-1,BXWD+9);p.box(100,-5,1,100,-1,6,BXWD+9);for(let x=-34;x<=-18;x++)for(let z=-3;z<=3;z++){const e=Math.abs(z)===3||x===-34||x===-18;p(x,-3,z,BXCO);p(x,-2,z,e?BXCO+9:BXWD+1);if(e)p(x,-1,z,GLASS);else p(x,-1,z,AIR);p(x,0,z,GLASS)}
  p.chest(10,17,-24,4,2);p.chest(-60,2,0,1,1);p.chest(5,1,17,5,1)};
/* ---------- 科爾馬 ---------- 舊海關大樓和普菲斯特之家；運河在南邊 */
RFC.colmar=p=>{// 原點 (491,296)，廣場 48×74
  const S=(x,y,z)=>hash(x,y,z)<.7?SANDSTONE:PALE;p.disc(0,0,14,5,PALE);p.disc(0,1,14,4,(a,c)=>Math.hypot(a,c)>3.2?BXWA+3:WATER);p.box(0,1,14,0,4,14,PALE);p.box(0,5,14,0,7,14,CU3);
  // 舊海關（1480）：石造兩層、綠釉花紋屋頂、穿堂拱門
  for(let x=-20;x<=14;x++)for(let z=-28;z<=-14;z++){const e=x===-20||x===14||z===-28||z===-14,t=z===-28||z===-14?x:z,m=rfcM(t,5),pas=Math.abs(x+3)<=3;p(x,0,z,COBBLE);for(let y=1;y<=11;y++)p(x,y,z,pas&&y<6?(rfcAr(x+3,y,3,2)?AIR:PALE):e?(y===6||y===11?PALE:(m===2||m===3)&&(y>7&&y<10||y>1&&y<4)?GLASS:x===9&&z===-14&&y<3?AIR:S(x,y,z)):y===6?BXWD+9:y===10&&m===2&&z===-21?LANTERN:AIR);const q=Math.min(z+28,-14-z),h=12+Math.round(q*1.25);p(x,h,z,[COPG,TERRA+2,GOLDL,COPG][rfcM(x+z,4)]);if(x===-20||x===14)for(let y=12;y<h;y++)p(x,y,z,S(x,y,z));if(z===-14||z===-28)p(x,12,z,rfcM(x,2)?BXWA+3:PALE)}p.lad(13,1,6,-16,1);p(13,7,-16,AIR);p.chest(8,7,-26,5,2);p.box(-12,7,-22,2,7,-20,BXWD+17);
  // 普菲斯特之家（1537）：轉角的兩層凸窗、木造長廊、八角樓梯塔
  for(let x=2;x<=16;x++)for(let z=24;z<=34;z++){const e=x===2||x===16||z===24||z===34,t=z===24||z===34?x:z;p(x,0,z,BXWD+9);for(let y=1;y<=12;y++){let k=AIR;if(e)k=y<=8?(y===4||y===8?PALE:x===8&&z===24&&y<3?AIR:rfcM(t,3)===1&&y%4>1?GLASS:SANDSTONE):y===9?BXWD+9:y===12?BXWD+9:rfcM(t,2)?AIR:BXWD+9;else if(y===4||y===8)k=BXWD+9;p(x,y,z,k)}if(e)p(x,9,z,FENCE);const h=13+Math.round(Math.min(z-24,34-z)*1.5);p(x,h,z,TERRA+2);if(x===2||x===16)for(let y=13;y<h;y++)p(x,y,z,BXCO)}
  for(let y=4;y<=14;y++)for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++){const d=Math.hypot(a,c);if(d<2.6)p(2+a,y,24+c,d>1.5&&y>4&&y!==9&&y!==14&&(a+c)&1?GLASS:d>1.5||y===4?BXCO+12:AIR)}p.cone(2,15,24,3,7,TERRA+2);p.lad(15,1,8,26,1);p(9,3,29,LANTERN);p(9,7,29,LANTERN);p.chest(12,1,32,4,1);
  for(const x of[-14,-7,0])for(const z of[4]){p.box(x-2,1,z-1,x+2,1,z+1,BXWD+1);for(const a of[-2,2])for(let y=2;y<4;y++)p(x+a,y,z-1,LOG);for(let a=-2;a<=2;a++)for(let c=-1;c<=1;c++)p(x+a,4,z+c,a&1?RWOOL:WOOL);p(x,2,z,FPOT);p(x+1,2,z,CHEESEB)}};
/* ---------- 上國王堡 ---------- 孚日山脊上的紅砂岩城堡，長 260、寬約 36；1900 年代照 15 世紀的樣子重建 */
RFC.hk=p=>{const S=rfcRk,op=(x,y,z)=>(x+z)&1?SANDSTONE:AIR;
  // 房子：x0..x1、z0..z1，n 層，屋脊沿長邊
  const hs=(x0,x1,z0,z1,n,rf=TERRA+2,drs=[])=>{const lx=x1-x0>=z1-z0,H=n*5;for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const e=x===x0||x===x1||z===z0||z===z1,t=x===x0||x===x1?z:x;p(x,0,z,e?SBRICK:BXWD+9);for(let y=1;y<=H;y++){const f=(y-1)%5;p(x,y,z,e?(rfcM(t,5)===2&&f>0&&f<4&&y>1?GLASS:rfcM(t,5)===2&&f===4?SANDSTONE:S(x,y,z)):f===4?BXWD+9:f===3&&rfcM(x,7)===3&&rfcM(z,7)===3?LANTERN:AIR)}
      const q=lx?Math.min(z-z0,z1-z):Math.min(x-x0,x1-x),h=H+1+Math.round(q*1.35);for(let y=H+1;y<h;y++)p(x,y,z,(lx?x===x0||x===x1:z===z0||z===z1)?(rfcM(y,3)===0||rfcM(q,3)===0?BXWD+9:BXCO):AIR);p(x,h,z,rf)}for(const[a,c]of drs)for(let y=1;y<=3;y++)for(let i=-1;i<=1;i++)p(a+(c===z0||c===z1?i:0),y,c+(c===z0||c===z1?0:i),AIR)};
  // 外牆和走道
  for(let x=-128;x<=128;x++)for(let z=-20;z<=20;z++){const X=Math.abs(x),Z=Math.abs(z),wd=20-(X>100?(X-100)*.28:0);if(Z>wd)continue;const e=Z>wd-1.6||X>126;p(x,0,z,e?SBRICK:x<-48?GRASS:hash(x,1,z)<.4?SBRICK:COBBLE);if(e)for(let y=1;y<=11;y++)p(x,y,z,y===11?(Z>wd-.7||X===128?op(x,y,z):AIR):Z>wd-.7&&y===6&&rfcM(x,6)===0?AIR:S(x,y,z));if(e)for(let y=-6;y<0;y++)p(x,y,z,S(x,y,z))}
  // 西端的大稜堡：兩座砲塔夾著厚牆
  for(const s of[-1,1]){for(let y=-6;y<=20;y++)p.disc(-118,y,s*11,8.5,(a,c)=>{const d=Math.hypot(a,c);return d>5.8?(y===20?SANDSTONE:y>2&&y%7===4&&(a===0||c===0)?AIR:S(a,y,c)):y<=0?SBRICK:y%7===0?BXWD+9:AIR});p.cone(-118,21,s*11,9.5,11,TERRA+2);p(-118,5,s*11,LANTERN);for(let y=1;y<=3;y++)for(let x=-113;x<=-108;x++)for(let i=-1;i<=1;i++)p(x,y,s*11+i,AIR);p.lad(-113,8,20,s*11,1);p.lad(-113,4,7,s*11+3,1)}
  for(let z=-5;z<=5;z++)for(let x=-124;x<=-119;x++)for(let y=1;y<=16;y++)p(x,y,z,y===16?op(x,y,z):S(x,y,z));
  // 主堡：四面樓房圍著小中庭，中間是方形主塔
  hs(-46,14,-18,-9,4,TERRA+2,[[-20,-9],[4,-9]]);hs(-46,14,9,18,4,TERRA+2,[[-20,9],[4,9]]);hs(-46,-36,-9,9,4,TERRA+2,[[-46,0],[-36,0]]);for(const s of[-1,1])for(let x=-34;x<=12;x++)for(const y of[10,15]){p(x,y,s*8,BXWD+9);p(x,y+1,s*8,FENCE)}
  for(let y=1;y<=44;y++)for(let x=16;x<=28;x++)for(let z=-7;z<=5;z++){const e=x<18||x>26||z<-5||z>3;p(x,y,z,e?(y===44?op(x,y,z):y%9===5&&(x===22||z===-1)?AIR:S(x,y,z)):y%9===0?BXWD+9:AIR)}for(let y=1;y<=3;y++)for(let x=14;x<=18;x++)for(let z=-2;z<=0;z++)p(x,y,z,AIR);for(let i=0;i<=8;i++)for(let a=-8;a<=8;a++)for(let c=-8;c<=8;c++){const d=Math.max(Math.abs(a),Math.abs(c));if(d<=7-i*.8&&d>5.4-i*.8&&i>=0)p(22+a,47+i,-1+c,TERRA+2)}for(const[a,c]of[[17,-6],[27,-6],[17,4],[27,4]])p.box(a,44,c,a,47,c,LOG);p.box(18,1,-1,18,44,-1,GLIFT);p(18,2,-1,GLIFT);p(20,43,-1,BXWD+9);for(let x=19;x<=26;x++)for(let z=-5;z<=3;z++){p(x,42,z,BXWD+9);p(x,45,z,AIR);p(x,43,z,AIR);p(x,44,z,AIR)}p(18,45,-1,AIR);
  // 八角旋梯塔、水井
  for(let y=1;y<=26;y++)p.disc(-32,y,5,2.6,(a,c)=>Math.hypot(a,c)>1.6?(c<0&&a===0&&y<4?AIR:y%6===4&&(a+c)&1?GLASS:SANDSTONE):AIR);p.cone(-32,27,5,3.4,8,TERRA+2);p.disc(0,1,0,2,BXWA+1,1);p(0,0,0,WATER);for(const s of[-1,1])p.box(s*2,2,0,s*2,4,0,LOG);p.box(-2,5,0,2,5,0,TERRA+2);
  // 下庭：打鐵屋、馬廄、風車塔、城門
  hs(40,62,-18,-9,2,TERRA+2,[[50,-9]]);hs(72,96,-17,-9,2,TERRA+2,[[84,-9]]);for(let y=1;y<=17;y++)p.disc(108,y,-6,5,(a,c)=>{const d=Math.hypot(a,c);return d>3.6?(c>3&&Math.abs(a)<1&&y<4?AIR:S(a,y,c)):y===16?BXWD+9:AIR});p.cone(108,18,-6,6,7,TERRA+2);for(let i=-7;i<=7;i++){p(108+i,16+i,0,BXWD+9);p(108-i,16+i,0,BXWD+9);if(i&&Math.abs(i)>1){p(109+i,16+i,0,WOOL);p(109-i,16+i,0,WOOL)}}
  for(let x=54;x<=66;x++)for(let z=14;z<=22;z++){const e=x===54||x===66||z===14||z===22;for(let y=0;y<=15;y++)p(x,y,z,y===0?COBBLE:Math.abs(x-60)<=2&&rfcAr(x-60,y,2,3)?AIR:e?S(x,y,z):y===8?BXWD+9:AIR);p(x,16+Math.round(Math.min(z-14,22-z)*1.2),z,TERRA+2);if(x===54||x===66)for(let y=16;y<16+Math.round(Math.min(z-14,22-z)*1.2);y++)p(x,y,z,BXCO)}for(let x=57;x<=63;x++)for(let z=23;z<=30;z++){p(x,0,z,COBBLE);for(let y=1;y<5;y++)p(x,y,z,AIR);for(let y=-4;y<0;y++)p(x,y,z,SBRICK)}
  for(let x=30;x<=33;x++)for(let z=-18;z<=18;z++){for(let y=1;y<=10;y++)p(x,y,z,Math.abs(z-4)<=2&&rfcAr(z-4,y,2,3)?AIR:y===10&&x>30&&x<33?SBRICK:S(x,y,z))}for(let x=-49;x<=-47;x++)for(let z=-18;z<=18;z++)for(let y=1;y<=9;y++)p(x,y,z,Math.abs(z)<=2&&rfcAr(z,y,2,3)?AIR:S(x,y,z));for(let x=-104;x<=-56;x+=8)for(const s of[-1,1])p(x,1,s*4,x%16?FLOWER_R:WFL+3);
  p.box(-28,1,-14,-8,1,-13,BXWD+17);p(10,1,-17,FIREPL);p.chest(-40,1,-16,1,1);p.chest(24,43,2,4,2);p.chest(-118,1,-14,5,1)};
/* ---------- 漢斯主教座堂 ---------- 長 149、寬 49、拱頂 38、雙塔 81；法國國王在這裡加冕 */
RFC.reims=p=>{const S=(x,y,z)=>hash(x,y,z)<.7?SANDSTONE:PALE,gl=(a,b)=>SGLASS+[2,0,2,2,0,2,1,2][(hash(a,b,9)*8)|0];
  // 西立面：三個深門、大玫瑰窗、國王廊、雙塔
  for(let x=-74;x<=-62;x++)for(let z=-24;z<=24;z++){const Z=Math.abs(z),fr=x===-74,e=fr||x===-62||Z===24,c=Z-16,bt=Z===8||Z===9||Z>=23,top=Z>=8?81:52;p(x,0,z,PALE);for(let y=1;y<=top;y++){let k=AIR;const tw=y>54;
      if(tw){const a=x+68,b=c,A=Math.abs(a),B=Math.abs(b);if(Math.max(A,B)>7)continue;const w=Math.max(A,B)>5||A+B>9.5;if(A+B>11)continue;k=w?((Math.min(A,B)<2)&&y>57&&y<75?(Math.min(A,B)===0?S(x,y,z):AIR):y>78?((x+z)&1?PALE:AIR):S(x,y,z)):y===76?PALE:AIR}
      else if(e){k=S(x,y,z);if(fr||x===-62){if(Z<8){if(y<=15&&rfcPt(z,y,fr?4:6,9))k=fr?(y>9?gl(y,z):z===0?PALE:AIR):AIR;const d=Math.hypot(z,y-32);if(fr&&d<7)k=d>6.2||d<1?PALE:rfcM(Math.round(Math.atan2(y-32,z)/6.283*24),2)?gl(d|0,z):PALE;else if(!fr&&y>17&&y<42)k=AIR}else if(!bt){if(y<=11&&rfcPt(c,y,3,7))k=fr?(y>8?gl(y,z):Math.abs(c)<2?AIR:BXWD+9):AIR;if(y>20&&y<41&&rfcPt(c,y-21,4,13))k=Math.abs(c)%2===0?S(x,y,z):AIR}if(fr&&y>=44&&y<=51)k=rfcM(z,3)===0?(y===51?PALE:S(x,y,z)):y<46||y===51?PALE:BXCO+1}if(y===18||y===42||y===52)k=PALE}
      else if(y===18&&Z>9||y===43||y===52)k=PALE;else if(Z===9&&y<18)k=S(x,y,z);p(x,y,z,k)}}
  for(let z=-24;z<=24;z++){const Z=Math.abs(z);if(Z===8||Z===9||Z>=23)for(let x=-77;x<=-75;x++)for(let y=0;y<=(x===-75?46:x===-76?30:16);y++)p(x,y,z,S(x,y,z))}for(const[c,r,b]of[[0,6,15],[-16,5,12],[16,5,12]])for(let i=0;i<=r;i++)for(const s of[-1,1])for(let x=-77;x<=-75;x++){const y=b+Math.round((r-i)*1.5);p(x,y,c+s*i,PALE);p(x,y+1,c+s*i,PALE)}
  for(let z=-22;z<=22;z++){const Z=Math.abs(z);if((Z===5||Z===12||Z===20)){for(let y=2;y<=5;y++)p(-75,y,z,y===5?BXWA+3:PALE);p(-75,1,z,SANDSTONE)}}
  // 中殿和後殿
  const In=(x,z)=>x<=52?Math.abs(z)<=19:Math.hypot(x-52,z)<=21;for(let x=-61;x<=74;x++)for(let z=-21;z<=21;z++){if(!In(x,z)||x>=14&&x<=30&&Math.abs(z)>7)continue;const apse=x>52,Z=apse?Math.hypot(x-52,z):Math.abs(z),b=apse?rfcM(Math.round(Math.atan2(z,x-52)*14),7):rfcM(x+61,7),in7=Z<=8.5,wl=Z>(apse?19.6:17.5),pl=Z>7&&Z<=8.6&&b<2;p(x,0,z,wl?PALE:x<-20&&Math.abs(Math.max(Math.abs(x+42),Math.abs(z)*1.6)%4)<1&&Z<7?BXCO+3:(x+z)&1?PALE:BXCO+1);
    if(wl)for(let y=1;y<=16;y++)p(x,y,z,y>4&&y<14&&b>1&&b<6?gl(x+z,y):S(x,y,z));else for(let y=1;y<=38;y++){let k=AIR;if(pl)k=y===13||y===28?PALE:S(x,y,z);else if(Z>7&&in7)k=y<15?(rfcPt(b-4,y,2.6,11)?AIR:S(x,y,z)):y<20?((x+z)&1&&y>16&&y<19?AIR:PALE):Z>7.6&&y<36?gl(x+z,y):AIR;else if(Z>8.6&&y>16)continue;if(in7&&y>=38-Math.max(0,Z-3)*.6)k=b<1?SANDSTONE:PALE;p(x,y,z,k)}
    if(Z>8.6&&!wl||wl){p(x,17,z,b<1?PALE:CU0)}if(in7){const r=39+Math.round((8.6-Z)*1.9);for(let y=r-1;y<=r;y++)p(x,y,z,KWARA)}}
  // 飛扶壁和小尖塔
  for(let x=-54;x<=52;x+=7){if(x>10&&x<34)continue;for(const s of[-1,1]){for(let y=0;y<=27;y++)for(let z=20;z<=23;z++)p(x,y,s*z,S(x,y,z));for(let y=28;y<=33;y++)p(x,y,s*22,y===33?BXWA+3:PALE);for(const h of[20,28])for(let z=9;z<=20;z++){const y=h+Math.round((20-z)*.6);p(x,y,s*z,PALE);p(x,y-1,s*z,S(x,y,z))}}}for(let i=0;i<9;i++){const t=(-80+i*20)*Math.PI/180;const a=52+Math.cos(t)*23,c=Math.sin(t)*23;for(let y=0;y<=26;y++)p(Math.round(a),y,Math.round(c),S(i,y,1));p(Math.round(a),27,Math.round(c),BXWA+3);for(let r=9;r<=22;r++)p(Math.round(52+Math.cos(t)*r),20+Math.round((22-r)*.7),Math.round(Math.sin(t)*r),PALE)}
  // 橫廳
  for(let x=14;x<=30;x++)for(let z=-30;z<=30;z++){const Z=Math.abs(z),e=Z===30||(x===14||x===30)&&Z>7;if(Z<=7)continue;p(x,0,z,(x+z)&1?PALE:BXCO+1);for(let y=1;y<=38;y++){const d=Math.hypot(x-22,y-27),as=(x===14||x===30)&&Z<17&&Z>9&&y<14;p(x,y,z,e?(as?AIR:Z===30&&d<6.4?(d>5.5||d<1?PALE:gl(x,y)):Z===30&&z<0&&Math.abs(x-22)<=1&&y<5?AIR:Z<30&&y>20&&y<35&&rfcM(z,6)>2?gl(z,y):S(x,y,z)):y===38?PALE:AIR)}const r=39+Math.round((8-Math.abs(x-22))*1.9);for(let y=r-1;y<=r;y++)p(x,y,z,KWARA);if(Z===30)for(let y=39;y<r;y++)p(x,y,z,S(x,y,z))}for(const s of[-1,1])for(const a of[13,31])for(let y=0;y<=44;y++)p.box(a,y,s*30,a,y,s*30,y===44?BXWA+3:S(a,y,1));
  p.cone(62,55,0,2.4,30,KWARA);p(62,86,0,GOLDL);
  // 祭壇、夏卡爾的藍窗、長椅、燈、登塔光柱
  p.box(24,1,-3,26,1,3,PALE);p(25,2,0,GOLDL);p(25,2,-3,CANDLE+2);p(25,2,3,CANDLE+2);for(let x=-46;x<=8;x+=3)for(const s of[-1,1])p.box(x,1,s>0?2:-6,x,1,s>0?6:-2,BXWD+2);for(let x=-50;x<=50;x+=10){for(let y=22;y<37;y++)p(x,y,0,CHAIN);p(x,21,0,LANTERN);for(const s of[-13,13])p(x,8,s,LANTERN)}for(const s of[-1,1])for(let x=14;x<=30;x+=8)p(x===14?16:x===30?28:x,12,s*20,LANTERN);
  p.box(-68,1,16,-68,76,16,GLIFT);p(-68,77,16,AIR);for(const y of[18,43,52])p(-67,y,16,PALE);p.chest(-66,77,16,0,2);p.chest(27,1,0,1,2);p.chest(20,1,27,4,1)};
/* ---------- 葡萄園村莊 ---------- 里克威爾：城牆、25 公尺高的多爾德門樓、石板大街 */
RFC.village=p=>{// 原點 (-80,-468)，大街往東
  const S=(x,y,z)=>hash(x,y,z)<.7?SBRICK:SANDSTONE;for(let z=-40;z<=38;z++)for(let x=-2;x<=0;x++)for(let y=0;y<=8;y++)p(x,y,z,y===8?(x===-2?((z&1)?SBRICK:AIR):AIR):S(x,y,z));
  for(let y=0;y<=25;y++)for(let x=-5;x<=3;x++)for(let z=-4;z<=4;z++){const e=x===-5||x===3||Math.abs(z)===4;if(y>21&&(Math.abs(z)>1||Math.abs(x+1)>1))continue;p(x,y,z,y===0?COBBLE:y>21?(y===25?TERRA+2:y===23?BELL:BXWD+9):Math.abs(z)<=2&&rfcAr(z,y,2,3)?AIR:e?(x===-5||y<7?(y>6&&y%4===2&&z===0?GLASS:S(x,y,z)):(y-7)%4===0||Math.abs(z)%4===0||(y+z)%4===0&&y%4!==3?BXWD+9:Math.abs(z)===2&&y%4>1?GLASS:BXCO):y%4===3&&y>6?BXWD+9:AIR)}for(let i=0;i<=3;i++)for(let x=-6;x<=4;x++)for(let z=-5;z<=5;z++){const d=Math.max(Math.abs(x+1),Math.abs(z));if(d<=5-i&&d>=4-i&&d>1)p(x,19+i,z,TERRA+2)}
  p.lad(2,1,16,3,1);p.box(1,1,3,1,16,3,AIR);p(0,5,3,AIR);for(let y=1;y<=3;y++)p(1,y,2,AIR);for(let y=1;y<=2;y++){p(3,y,3,BXWD+9)}p(-1,9,0,LANTERN);p.chest(-3,8,-2,1,2);
  p.disc(26,0,0,4,PALE);p.disc(26,1,0,2,(a,c)=>Math.hypot(a,c)>1.4?BXWA+1:WATER);p.box(26,1,0,26,3,0,PALE);p(26,4,0,FPOT);for(const x of[12,40,56])for(const s of[-3,3]){p(x,1,s,BARREL);p(x+1,1,s,BARREL);p(x,2,s,FPOT)}for(const x of[18,34,50,66]){for(let z=-4;z<=4;z++)p(x,9,z,z%2?CHAIN:[RWOOL,WOOL,GWOOL][rfcM(z,3)])}p.chest(41,1,3,4,1);
  // 村外的葡萄酒壓榨架
  p.box(-18,1,8,-14,1,11,BXWD+9);p.box(-17,2,9,-15,2,10,BXCO+10);for(const x of[-18,-14])p.box(x,2,8,x,5,8,LOG);p.box(-18,6,8,-14,6,8,LOG);p.box(-16,3,8,-16,5,8,IRONBLK)};
const RFCMK=[
 {k:'cath',n:'史特拉斯堡主教座堂',h:'粉紅砂岩立面，南塔樓裡的光柱直上 66 公尺平台',u:0,w:0,r:40,br:68,lod:4,a:[-72,0]},
 {k:'petite',n:'小法蘭西',h:'三道運河、加蓋橋的塔樓；沃邦水壩的屋頂可以上去',u:-388,w:150,r:46,br:104,lod:2,a:[0,-60]},
 {k:'colmar',n:'科爾馬',h:'舊海關的彩釉屋頂和普菲斯特之家，往南走就是小威尼斯',u:491,w:296,r:26,br:42,lod:2,a:[-16,14]},
 {k:'hk',n:'上國王堡',h:'山脊上的紅色城堡，從南邊城門進去，方塔裡有光柱到頂',u:340,w:-430,g:RFCG+62,r:50,br:134,lod:2,a:[60,28]},
 {k:'reims',n:'漢斯主教座堂',h:'法國國王加冕的地方，南塔可以上去',u:-430,w:-400,r:46,br:90,lod:4,a:[-86,0]},
 {k:'village',n:'葡萄園村莊',h:'穿過 25 公尺高的多爾德門樓，走進石板大街',u:-80,w:-468,r:30,br:74,lod:2,a:[-14,0]}];
/* 白鸛：阿爾薩斯的吉祥物，屋頂上有牠的窩 */
Object.assign(MOBDEF,{rfcstk:{name:'白鸛',hp:10,w:.5,h:1.1,speed:1.2,body:0xf4f2ec,drops:[],sound:[300,340],use:rfcPet,mk:({P2,m,mat,mats,pivot,legs,root})=>{const r=mat(0xd8402a),k=mat(0x1c1c22);mats.push(r,k);boxM(.3,.3,.56,m,0,.82,0,root);boxM(.32,.16,.34,k,0,.8,-.3,root);for(const x of[-.08,.08]){const l=pivot(x,.68,0);boxM(.05,.68,.05,r,0,-.34,0,l);legs.push(l)}const h=pivot(0,.94,.24);P2.head=h;boxM(.1,.4,.1,m,0,.18,.02,h);boxM(.16,.16,.18,m,0,.42,.06,h);boxM(.05,.05,.36,r,0,.4,.3,h)}}});
Object.assign(BCW,{rfcstk:'真實比例・阿爾薩斯'});TAPFRIEND.add('rfcstk');
function rfcPet(mb){swing();mobSound(mb,1);glowBurst(mb.p.x,mb.p.y+1,mb.p.z,0xffd0b0,6,.7);toast(['白鸛仰起頭，嘴巴喀喀喀敲個不停','牠單腳站著，瞇起眼睛','阿爾薩斯人相信白鸛會帶來好運'][Math.random()*3|0]);return true}
function rfcSpw(T,F){const u=P.p.x-THX,w=P.p.z-T.Z,n={};for(const m of mobs)n[m.type]=(n[m.type]||0)+1;const A=Math.random()*6.283,r=16+Math.random()*28,U=Math.floor(u+Math.cos(A)*r),W=Math.floor(w+Math.sin(A)*r),x=THX+U,z=T.Z+W;if(!loadedAt(x,z))return;const y=chunks.get(K(x>>4,z>>4)).hmap[(x&15)+(z&15)*CS],b=getBlock(x,y-1,z);if(!SOLID[b]||b===LEAVES||getBlock(x,y,z)!==AIR||getBlock(x,y+1,z)!==AIR||Math.abs(y-P.p.y)>12)return;const t=F(U,W,b,y);if(!t||(n[t]||0)>=(t==='rfcstk'?2:5))return;const m=spawnMob(t,x+.5,y+.05,z+.5);if(m){m.home=[x+.5,y,z+.5];if(t==='villager'){m.prof=PROFS[Math.random()*PROFS.length|0];m.R.mats[0].color.setHex([0xb8342a,0x2a3a6a,0x3a7a4a,0xd8c8a0][Math.random()*4|0])}}}
const rfcLoot=()=>[[EMERALD,3,8,.6],[GINGOT,2,6,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]];
const rfcT=thmAdd({k:'alsace1',real:1,H:160,n:'真實比例・阿爾薩斯與香檳',sn:'白鸛羽毛',d:'1 格就是 1 公尺：142 公尺高的粉紅大教堂、木桁架老屋、運河和葡萄園',in:'抬頭看，那座尖塔曾經是世界最高的建築',R:880,G:RFCG,sp:[-82,30,-.9,.25],fr:[-84,38],fb:TERRA+2,pad:4,col:rfcCol,trees:rfcTrees,marks:RFCMK.filter(m=>RFC[m.k]),
 zone:(u,w)=>{const T=rfcTown(u,w);return rfcR(u,w)>0?(w>300?'小威尼斯':'伊爾河上'):T===1?(u<-240&&w>70?'小法蘭西':'史特拉斯堡老城'):T===2?'科爾馬':T===3?'葡萄園村莊':T===4?'漢斯':rfcHill(u,w)<200?'孚日山':'阿爾薩斯平原'},
 loot:rfcLoot,spawn(){rfcSpw(rfcT,(u,w,b,y)=>y>RFCG+rfcH(u,w)+2?null:rfcTown(u,w)?(Math.random()<.15?'rfcstk':'villager'):b===GRASS?(Math.random()<.5?'cow':Math.random()<.5?'sheep':'rfcstk'):null)},
 onStamp(n,N){if(n===N){achieve('rfcall');if(survival())thmGive(DIAMOND,6);toast('阿爾薩斯走遍了！得到六顆鑽石',true)}},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},T=(c,...q)=>{g.fillStyle=c;g.beginPath();g.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=2)g.lineTo(q[i],q[i+1]);g.fill()};R('#a4d0f0',0,0,120,72);R('#f4f8fc',80,8,28,4);R('#b06a58',40,24,34,30);T('#b06a58',42,24,49,1,56,24);R('#7a3a30',52,42,8,12);g.fillStyle='#4a6ab0';g.beginPath();g.arc(57,33,5,0,7);g.fill();[['#f0e8d8',4],['#e8b84a',20],['#d87a5a',78],['#f0e8d8',94]].forEach(([c,x])=>{R(c,x,36,15,18);T('#8a3a28',x-1,36,x+7,24,x+16,36);R('#4a3020',x,44,15,1);R('#4a3020',x+7,36,1,18);R('#5a7a9a',x+3,39,3,4);R('#5a7a9a',x+10,39,3,4)});R('#4a8ac8',0,54,120,18);R('#c83a3a',30,60,20,4)}});
for(const m of rfcT.marks){m.nf=1;m.build=RFC[m.k]}
{const m={k:'_kam',u:-70,w:-40,r:8,br:14,nf:1,build:RFC.kamm};m.T=rfcT;m.done=0;rfcT.all.push(m)}
ACHV.push(['rfcall','阿爾薩斯之旅','在真實比例的阿爾薩斯，每個地標都到過']);
if(typeof rpFw!=='undefined')rpFw.set(rfcT,rfcFar);
/* 真實比例：普羅旺斯與白朗峰（provence1）。海在南邊，海面 = G-1。
   亞爾競技場 136×109×21（60 拱兩層）、守護聖母山 154、聖母像 11；其他查不到的尺寸在 NOTES.md 標成估計 */
const RFPG=16,rfpCoast=u=>u<-130?500+600*rfcS(130,230,-u):500-70*rfcS(580,800,u);
const rfpPort=(u,w)=>u<-420&&w>120&&w<290?Math.min(-420-u,w-120,290-w):-99;
const rfpGar=(u,w)=>Math.hypot(u+430,w-530),rfpMt=(u,w)=>Math.hypot(u-440,w+500);
const rfpN=(u,w,s)=>{const a=Math.floor(u/s),b=Math.floor(w/s),f=u/s-a,g=w/s-b,F=f*f*(3-2*f),H=g*g*(3-2*g);return(hash(a,s,b)*(1-F)+hash(a+1,s,b)*F)*(1-H)+(hash(a,s,b+1)*(1-F)+hash(a+1,s,b+1)*F)*H};
function rfpH(u,w){const c=rfpCoast(u);if(w>c)return-Math.min(12,2+Math.floor((w-c)*.25));const p=rfpPort(u,w);if(p>0)return-6;
  const d=rfpGar(u,w);if(d<215)return Math.round(154*Math.max(0,Math.min(1,(212-d)/164)));
  const m=rfpMt(u,w);if(m<240){const t=Math.max(0,Math.min(1,(236-m)/196)),n=(rfpN(u,w,34)-.5)*34+(rfpN(u,w,12)-.5)*10;return Math.max(0,Math.round(150*t+(m<48?0:n*Math.min(1,t*4)*Math.min(1,(m-48)/26))))}
  if(u>-130&&w>c-170){const e=c-w;if(e<22)return Math.abs(rfcM(u,60)-30)<3?Math.min(3,Math.floor(e/5)):e<1?0:Math.floor(e/14);return Math.round(3*rfcS(-170,-110,-e))}
  const R=Math.hypot(u,w);let h=0;if(R>700)h=22*rfcS(700,860,R)*(.6+.4*rfpN(u,w,50));const s=Math.hypot(u-160,(w-60)*1.1);if(s>190&&s<300&&u>-20&&w<240)h=Math.max(h,9*rfcS(190,230,s)*(1-rfcS(240,300,s))*rfcS(-20,40,u)*(1-rfcS(200,240,w)));return Math.round(h)}
/* 城鎮：1 亞維儂 2 亞爾 3 馬賽 4 尼斯 */
const rfpTown=(u,w)=>u>-660&&u<-290&&w>-450&&w<-150?1:u>-220&&u<130&&w>-560&&w<-330?2:u>-800&&u<-260&&w>50&&w<345&&rfpPort(u,w)<-8?3:u>60&&u<720&&w>rfpCoast(u)-150&&w<rfpCoast(u)-48?4:0;
const RFPX=[[-590,-405,-392,-208],[-128,28,-516,-384],[-424,-366,140,270],[370,470,420,500]],rfpBM=new Map();
function rfpBk(u,w){const i=Math.floor(u/48),j=Math.floor(w/34),k=i*1000+j;let v=rfpBM.get(k);if(v===undefined){const a=i*48+4,b=a+40,c=j*34+3,d=c+27,T=rfpTown(a,c);v=T&&rfpTown(b,c)===T&&rfpTown(a,d)===T&&rfpTown(b,d)===T&&!RFPX.some(r=>b>r[0]&&a<r[1]&&d>r[2]&&c<r[3])&&rfpH(a,c)===rfpH(b,d)&&rfpH(b,c)===rfpH(a,d)&&rfpH(a,c)===rfpH(b,c)?[a,b,c,d,T,(i*31+j*17)&1023]:0;rfpBM.set(k,v)}return v&&u>=v[0]&&u<=v[1]&&w>=v[2]&&w<=v[3]?v:0}
/* 南法老屋：赭色灰泥、彩色木百葉窗、平緩的筒瓦屋頂 */
const RFPK=[SANDSTONE,TERRA+1,BXCO+6,PALE,TERRA,BXCO+11,CSAND,SANDSTONE];
function rfpHouse(u,w,r,A,set){const a=u-r[0],b=r[1]-u,c=w-r[2],e=r[3]-w,d=Math.min(c,e),back=c<e?0:1,L=40;if(d>9){set(A,GRASS);if(hash(u,1,w)<.05)set(A+1,WFL);return}
  let n=a>>3,m=a&7;if(n>4){n=4;m=8}const id=hash(r[0]+n,back,r[2]),K=RFPK[id*97%8|0],V=[BXCO+9,BXCO+7,BXCO+8,BXWD+1,BXCO+12][id*41%5|0],F=2+(id*29%3|0)+(r[4]===4?1:0),H=F*4,end=a===0||b===0,wl=d===0||d===9||m===0||end,f0=d===0||end,t=end?d:m;
  set(A,wl?SBRICK:BXWD+1);for(let y=1;y<=H;y++){const f=(y-1)&3;let k=AIR;if(f0)k=y===H?PALE:y<4&&!end?(m===2?AIR:m>3&&m<7?(y===3?V:GLASS):K):f>0&&f<3&&(t===3||t===6)?GLASS:f>0&&f<3&&(t===2||t===4||t===5||t===7)&&y>4?V:K;else if(wl)k=K;else if(f===3)k=BXWD+1;else if(y===3&&m===4&&d===4)k=LANTERN;else if(y===1&&d===6&&m>3&&m<6)k=BXWD+1;set(A+y,k)}
  const h=H+1+Math.floor(Math.min(d,9-d)*.5);for(let y=H+1;y<h;y++)set(A+y,wl?K:AIR);set(A+h,hash(u,2,w)<.7?TERRA:TERRA+2);if(d===6&&m===5)for(let y=1;y<3;y++)set(A+h+y,K)}
function rfpCol(u,w,set){const G=RFPG,hh=rfpH(u,w),h=G+hh,c=rfpCoast(u),P=rfpPort(u,w);set(0,BEDROCK);for(let y=1;y<h-4;y++)set(y,STONE);
  if(hh<0){for(let y=Math.max(1,h-4);y<=h;y++)set(y,P>0?STONE:SAND);for(let y=h+1;y<G;y++)set(y,WATER);
    if(P>0){// 浮動碼頭和停泊的遊艇
      const x=rfcM(-u,46),z=rfcM(w-120,11),sd=w<205?w-120:290-w;if(sd<62&&sd>0){if(x<3){set(G-1,BXWD+1);if(x===1&&z===5)set(G,LANTERN);return}if(x>4&&x<16||x>33&&x<45){const q=x<16?x-5:44-x,bz=z-5,id=hash(Math.floor(-u/46)*2+(x>20?1:0),7,Math.floor((w-120)/11));if(id<.85&&Math.abs(bz)<=(q>8?10-q:2)){const K=[BXCO,BXCO+9,BXCO,BXCO+4,BXWD+9][id*37%5|0];set(G-1,K);set(G,Math.abs(bz)===(q>8?10-q:2)||q===0?BXCO:BXWD+1);if(!bz&&q===5){for(let y=1;y<12;y++)set(G+y,BXCO+1)}else if(!bz&&q>1&&q<5)set(G+2,id<.4?BXCO+9:BXCO);else if(Math.abs(bz)<2&&(q===6||q===7))set(G+1,BXCO)}}}}return}
  const T=rfpTown(u,w),mt=rfpMt(u,w);for(let y=Math.max(1,h-4);y<h;y++)set(y,mt<240&&hh>4?STONE:DIRT);
  if(mt<240&&hh>6){const s=hh>86+rfpN(u,w,9)*30||mt<50;set(h,s?SNOWB:hh>45?(hash(u,1,w)<.4?GRASS:STONE):GRASS);if(s&&hh>100&&rfpN(u,w,16)>.72)set(h,PICE);return}
  if(P>-2){set(h,PALE);return}
  if(u>-130&&w>c-48){const e=c-w;if(e<22){if(e>20&&Math.abs(rfcM(u,60)-30)>=3){for(let y=G;y<=G+3;y++)set(y,PALE);return}set(h,hash(u,1,w)<.55?PALE:hash(u,2,w)<.5?BXCO+1:SBRICK);return}
    if(e<36){set(h,e===22?PALE:rfcM(u,12)===0||e===35?BXCO:TERRA+1);if(e===24&&rfcM(u,5)<2&&Math.abs(rfcM(u,60)-30)>5)set(h+1,BXCO+9);if(e===30&&rfcM(u,24)===12){for(let y=1;y<5;y++)set(h+y,BXCO);set(h+5,LANTERN)}return}
    if(e<45){set(h,ROAD);if(e===40&&rfcM(u,8)<4)set(h,BXCO);return}set(h,PALE);return}
  if(T){const r=rfpBk(u,w);if(r){rfpHouse(u,w,r,h,set);return}set(h,hash(u,8,w)<.5?SANDSTONE:hash(u,9,w)<.5?PALE:COBBLE);return}
  if(rfpGar(u,w)<215){const d=rfpGar(u,w);if(d<48||Math.abs(u+430)<4&&w<530){set(h,PALE);return}set(h,rfpN(u,w,10)>.55?SANDSTONE:hash(u,1,w)<.3?STONE:GRASS);return}
  if(Math.abs(w+140)<=3&&u>-660&&u<330||Math.abs(u+235)<=3&&w>-560&&w<360||Math.abs(u-20)<=3&&w>-335&&w<360){set(h,ROAD);return}
  // 塞南克的薰衣草田：一壟一壟，朝著修道院
  if(u>40&&u<280&&w>-90&&w<215&&!(u>108&&u<222&&w>20&&w<112)){if(Math.abs(u-160)<=2||rfcM(w,70)<3){set(h,SANDSTONE);return}const m=rfcM(u,4);if(m<2){set(h,DIRT);set(h+1,WFL)}else set(h,m===2?SANDSTONE:CSAND);return}
  if(hh<3&&u<20&&u>-200&&w>-100&&w<330){const id=hash(Math.floor(u/70),5,Math.floor(w/60));if(id<.3){const m=rfcM(w,4);set(h,DIRT);if(m<2)set(h+1,WFL);return}if(id<.5){set(h,GRASS);if(hash(u,3,w)<.5)set(h+1,WFL+4);return}}
  set(h,GRASS);const q=hash(u,4,w);if(q<.09)set(h+1,q<.012?WFL:q<.02?FLOWER_Y:TALLGRASS)}
function rfpTrees(u,w,put){const hh=hash(u,3,w);
  const c=rfpCoast(u);if(u>-130&&rfcM(u,14)===6&&c-w>46.5&&c-w<=47.5){// 棕櫚
    const y=RFPG+rfpH(u,w);for(let i=1;i<=8;i++)put(u,y+i,w,LOG,1);for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)if((a===0||b===0||Math.abs(a)===Math.abs(b))&&(a||b)&&Math.abs(a)+Math.abs(b)<5)put(u+a,y+9-(Math.max(Math.abs(a),Math.abs(b))>1?1:0),w+b,LEAVES);put(u,y+9,w,LEAVES);return}
  if(hh>.012||rfpTown(u,w)||w>c-60||rfpPort(u,w)>-10)return;if(u>34&&u<286&&w>-96&&w<221)return;if(Math.abs(w+140)<8||Math.abs(u+235)<8||Math.abs(u-20)<8)return;const d=rfpGar(u,w);if(d<60||Math.abs(u+430)<8&&d<215)return;
  const m=rfpMt(u,w),h=rfpH(u,w),y=RFPG+h;if(m<240){if(h>78||h<4)return;for(let i=1;i<=9;i++)for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)if(i>2&&Math.hypot(a,b)<=(10-i)*.34+(i%2)*.5)put(u+a,y+i,w+b,PINE);for(let i=1;i<=3;i++)put(u,y+i,w,LOG,1);return}
  if(hh>.0045)return;if(hh<.0018){for(let i=1;i<=10;i++)for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if((i<9&&i>1)||!a&&!b)put(u+a,y+i,w+b,PINE);put(u,y+1,w,LOG,1)}else rfcTree(u,w,put,y,3)}
const rfpFar=(u,w)=>{const h=rfpH(u,w);if(h<0)return[-1,WATER,SAND];const r=rfpTown(u,w)?rfpBk(u,w):0;if(r)return[h+13,TERRA,SANDSTONE];const m=rfpMt(u,w);if(m<240)return[h,h>92?SNOWB:h>45?STONE:GRASS,h>100?SNOWB:STONE];const gd=rfpGar(u,w);if(gd<215)return[h,gd<48?PALE:GRASS,gd<48?PALE:GRASS];if(u>40&&u<280&&w>-90&&w<215)return[h+1,BXCO+10,DIRT];return[h,rfpTown(u,w)?SANDSTONE:GRASS,DIRT]};
const RFP={};
const rfpS=(x,y,z)=>{const h=hash(x,y,z);return h<.72?SANDSTONE:h<.9?PALE:CSAND};
/* ---------- 亞爾圓形競技場 ---------- 136×109、高 21，兩層各 60 個拱；三座中世紀塔樓 */
RFP.arles=p=>{const S=rfpS,ln=(x,z)=>{let a=-.6,b=1.05;for(let i=0;i<11;i++){const t=(a+b)/2;Math.hypot(x/(34.5+33.5*t),z/(20+34.5*t))>1?a=t:b=t}return(a+b)/2};
  for(let x=-68;x<=68;x++)for(let z=-55;z<=55;z++){const t=ln(x,z);if(t>1.01)continue;if(t<0){p(x,0,z,CSAND);continue}const an=Math.atan2(z/54.5,x/68)/6.28319*60+60.5,a=(an-Math.floor(an)-.5)*6.4,tu=Math.abs(z)<=2,A=Math.min(Math.abs(x),Math.abs(z)),out=t>.955,g=t>.87&&t<=.955;p(x,0,z,PALE);
    if(t>.84){const top=21;for(let y=1;y<=top;y++){let k=S(x,y,z);const v=y>10?y-10:y;if(y===10||y===20||y===21)k=y===10?PALE:S(x,y,z);else if(g)k=AIR;else if(rfcAr(a,v,1.9,5))k=out||Math.floor(an)%3===0?AIR:k;if(tu&&y<6)k=AIR;p(x,y,z,k)}if(t>.98)p(x,22,z,PALE)}
    else{const h=Math.max(t<.05&&Math.abs(x)>3?3:1,Math.floor(t*19)+(Math.abs(x)<=3?0:2)),s=Math.min(18,h);for(let y=1;y<=s;y++)p(x,y,z,tu&&y<6&&s>4&&Math.abs(x)>34?AIR:y===s?(rfcM(an,5)<.5?PALE:SANDSTONE):S(x,y,z));if(tu&&s<=5)for(let y=1;y<=s;y++)p(x,y,z,AIR)}}
  for(const[x0,z0]of[[-64,-4],[-4,-51],[4,51]]){const x=x0,z=z0<-10?z0:z0===51?z0-1:-7;for(let y=21;y<=34;y++)for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++){const e=Math.max(Math.abs(a),Math.abs(c))===3;p(x+a,y,z+c,e?(y===34?((a+c)&1?PALE:AIR):y>28&&y<32&&(!a||!c)?AIR:!a&&y>21&&y<24?AIR:S(a,y,c)):y===21||y===32?PALE:AIR)}
    p.box(x,1,z,x,33,z,GLIFT);p(x,34,z,AIR)}
  p.chest(-6,33,-51,4,2);p.chest(0,1,0,5,1);p.chest(20,1,8,4,1)};
/* ---------- 亞維儂教皇宮 ---------- 歐洲最大的哥德式宮殿，約 95×150；西面是廣場和正門 */
RFP.palais=p=>{const S=rfpS,op=(x,y,z)=>(x+z)&1?PALE:AIR;
  for(let x=-92;x<=48;x++)for(let z=-77;z<=77;z++)p(x,0,z,x<-46?(rfcM(x,8)===0||rfcM(z,8)===0?PALE:hash(x,1,z)<.6?SANDSTONE:COBBLE):SANDSTONE);
  // 廂房：外牆有瘦高的盲拱，牆頭是走道和雉堞；fl 是各層樓板高度
  const wing=(x0,x1,z0,z1,H,fl,out)=>{for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const e=Math.min(x-x0,x1-x,z-z0,z1-z),tx=z-z0<2||z1-z<2,t=tx?x-x0:z-z0,L=tx?x1-x0:z1-z0,m=rfcM(t-Math.floor(L/2)+4,8)-4;for(let y=1;y<=H;y++){let k=AIR;if(e<2){k=S(x,y,z);if(e===0&&y<H-3&&Math.abs(m)<=2&&rfcPt(m,y,2,H-9)&&t>3&&L-t>3)k=y<2?k:AIR;if(e===1||e===0)for(const f of fl)if(y>f+3&&y<f+8&&Math.abs(m)<1&&t>3&&L-t>3)k=e===0?AIR:GLASS;if(y===H)k=PALE}else if(y===H)k=PALE;else for(const f of fl)if(y===f&&f)k=(x+z)&1?PALE:TERRA+1;p(x,y,z,k)}if(e===0){p(x,H+1,z,S(x,H,z));p(x,H+2,z,op(x,H,z))}}
    for(const f of fl)for(let x=x0+5;x<x1-3;x+=9)for(let z=z0+5;z<z1-3;z+=9)p(x,f+7,z,LANTERN)};
  const dr=(x0,x1,z0,z1,y,h=4)=>{for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++)for(let i=1;i<=h;i++)p(x,y+i,z,AIR)};
  // 新宮（南半）：榮譽中庭 約 50×36 四周；南廂樓上是大禮拜堂 52×15×20
  wing(-44,-30,-6,74,28,[0,12]);wing(-44,30,56,75,38,[0,14]);wing(18,34,-6,56,28,[0,12]);
  // 舊宮（北半）：迴廊中庭；東廂樓上是大宴會廳 48×10
  wing(-44,34,-20,-4,26,[0,12]);wing(-44,-30,-74,-20,26,[0,12]);wing(-44,34,-75,-60,30,[0,12]);wing(20,34,-72,-20,30,[0,12]);
  for(let x=-29;x<=17;x++)for(let z=-3;z<=55;z++)for(let y=1;y<=30;y++)if(z<55||y>0)p(x,y,z,AIR);
  for(let x=-29;x<=19;x++)for(let z=-59;z<=-21;z++){const e=Math.min(x+29,19-x,z+59,-21-z);p(x,0,z,e<5?PALE:GRASS);if(e<5)p(x,6,z,TERRA);if(e===4){const t=(z+59===4||-21-z===4)?x:z;for(let y=1;y<=5;y++)p(x,y,z,rfcM(t,5)===0||y===5?PALE:y===1&&Math.abs(x+5)>2&&Math.abs(z+40)>2?PALE:AIR)}}p.disc(-5,1,-40,2,BXWA+1,1);p(-5,1,-40,WATER);
  // 正門（尚波門）：兩支胡椒罐小塔
  for(const z of[13,27]){for(let y=16;y<=36;y++)p.disc(-45,y,z,2.4,(a,c)=>S(a,y,c+z));for(let y=12;y<16;y++)p.disc(-45,y,z,(y-11)*.55,PALE);p.cone(-45,37,z,3,9,SANDSTONE)}dr(-46,-29,18,22,0,5);for(let x=-46;x<=-29;x++)for(const z of[17,23])for(let y=1;y<=7;y++)p(x,y,z,S(x,y,z));for(let x=-46;x<=-29;x++)for(let z=18;z<=22;z++)p(x,6,z,PALE);for(let i=0;i<3;i++)p.box(-48-i,0,16,-48-i,0,24,PALE);
  // 通道：中庭 → 迴廊、各廂房的門
  dr(-7,-3,-22,-2,0);dr(-31,-29,-12,-10,0);for(const[a,b,c,d]of[[16,20,24,26],[16,20,2,4],[-7,-3,54,58],[-31,-28,40,42],[18,21,-42,-38],[-32,-29,-42,-38],[-7,-3,-61,-58],[-31,-29,66,70],[-32,-28,-68,-66],[18,22,-68,-66]])dr(a,b,c,d,0);dr(17,19,64,66,14);
  // 塔樓：角樓、特魯亞塔（最高）、天使塔、鐘樓塔
  const tw=(x,z,r,H,l)=>{for(let y=1;y<=H+2;y++)for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++){const e=r-Math.max(Math.abs(a),Math.abs(c));p(x+a,y,z+c,e<2?(y>H?(e?AIR:y===H+2?op(a,y,c):S(a,y,c)):y>8&&y%12===8&&(!a||!c)?AIR:S(a,y,c)):y===H||y%12===0&&y<H-3?BXWD+9:AIR)}if(l){p.box(x,1,z,x,H,z,GLIFT);p(x,H+1,z,AIR)}};
  tw(-36,-66,8,46,0);tw(27,-66,9,52,1);tw(40,-2,8,46,0);tw(40,62,7,42,0);tw(-37,66,7,40,1);tw(40,-34,6,36,0);p.box(-36,14,65,-31,14,67,BXWD+9);for(const y of[0,12,30])for(let i=1;i<=3;i++){for(let x=17;x<=20;x++)p(x,y+i,-66,AIR);}for(let i=1;i<=3;i++)for(let x=-31;x<=-28;x++)for(const y of[0,14,28,38])p(x,y+i,66,AIR);
  // 大禮拜堂的祭壇、大宴會廳的長桌、寶箱
  for(let x=10;x<=12;x++)for(let z=63;z<=68;z++)p(x,15,z,PALE);p(11,16,65,GOLDL);for(let x=-22;x<=4;x+=3)for(const z of[60,68])p.box(x,15,z,x,15,z+3,BXWD+2);p.box(26,13,-54,27,13,-26,BXWD+1);for(let z=-52;z<=-28;z+=4)p(26,14,z,CANDLE+2);p.chest(27,53,-61,4,2);p.chest(-8,15,71,4,1);p.chest(-20,1,-68,5,1)};
/* ---------- 塞南克修道院 ---------- 1148 年創立的熙篤會修院；宿舍長 30 公尺，迴廊每邊 12 拱 */
RFP.senan=p=>{// 教堂朝北，圓形後殿對著薰衣草田
  const S=(x,y,z)=>hash(x,y,z)<.62?SANDSTONE:hash(x,y,z+9)<.6?BXCO+1:PALE;for(let x=-50;x<=55;x++)for(let z=-40;z<=50;z++)p(x,0,z,x>-46&&x<56&&z>-30?(hash(x,1,z)<.6?GRASS:SANDSTONE):GRASS);
  const nave=(x0,x1,z0,z1,H,rk,ax,dv)=>{for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const e=x===x0||x===x1||z===z0||z===z1,q=ax==='z'?Math.min(x-x0,x1-x):Math.min(z-z0,z1-z),t=ax==='z'?z:x,h=H+1+Math.floor(q*rk),en=ax==='z'?z===z0||z===z1:x===x0||x===x1;p(x,0,z,PALE);for(let y=1;y<h;y++)p(x,y,z,e&&(y<=H||en)?(rfcM(t,6)===3&&y>H-5&&y<H-1&&!en?GLASS:S(x,y,z)):y===dv?BXWD+1:AIR);p(x,h,z,hash(x,2,z)<.7?SBRICK:STONE)}};
  nave(-8,8,-14,28,10,.9,'z');nave(-14,14,-22,-13,11,.8,'x');for(let x=-7;x<=7;x++)for(let z=-14;z<=-13;z++)for(let y=1;y<=10;y++)p(x,y,z,Math.abs(x)===7&&y>7?S(x,y,z):AIR);
  for(let z=-13;z<=27;z++)for(const s of[-1,1]){const m=rfcM(z+13,8);for(let y=1;y<=10;y++)p(s*4,y,z,m<2?S(s,y,z):rfcPt(m-4.5,y,2.6,5)?AIR:S(s,y,z))}
  for(let x=-5;x<=5;x++)for(let z=-28;z<=-22;z++){const d=Math.hypot(x,z+22);if(d>5.6)continue;for(let y=1;y<=9;y++)p(x,y,z,d>4.4&&z<-22?((x===0||Math.abs(x)===3)&&y>3&&y<7?GLASS:S(x,y,z)):AIR);if(z<-22)p(x,10+Math.round((5.6-d)*.7),z,SBRICK);p(x,0,z,PALE)}
  for(let y=16;y<=27;y++)for(let a=-4;a<=4;a++)for(let c=-4;c<=4;c++){const e=Math.max(Math.abs(a),Math.abs(c))===4;if(e)p(a,y,-17+c,y>20&&y<25&&(Math.abs(a)===2||Math.abs(c)===2)?AIR:S(a,y,c));else if(y===20)p(a,y,-17+c,BXWD+9)}for(let i=0;i<=5;i++)p.box(-5+i,28+i,-22+i,5-i,28+i,-12-i,SBRICK);p(0,25,-17,BELL);
  for(let y=1;y<=3;y++)for(let a=-1;a<=1;a++)p(a,y,28,rfcAr(a,y,1,2)?AIR:PALE);for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)if(Math.hypot(a,b)<3.3)p(a,8+b,28,Math.hypot(a,b)>2.4||(a+b)%2===0?PALE:SGLASS+2);
  // 迴廊（28×28）在西側，外圈是食堂、暖房；樓上宿舍長 30
  for(let x=-38;x<=-10;x++)for(let z=-8;z<=20;z++){const e=Math.min(x+38,-10-x,z+8,20-z);p(x,0,z,e<4?PALE:Math.abs(x+24)<2||Math.abs(z-6)<2?SANDSTONE:GRASS);if(e<4)p(x,5,z,SBRICK);else if(e>5&&hash(x,3,z)<.25)p(x,1,z,WFL);if(e===3){const t=z+8===3||20-z===3?x+24:z-6;for(let y=1;y<=4;y++)p(x,y,z,y===4||rfcM(t+20,4)===0&&Math.abs(t)>1?PALE:y===1&&Math.abs(t)>1?PALE:AIR)}}
  nave(-38,-9,-22,-9,11,.7,'x',5);nave(-50,-39,-22,28,8,.7,'z',5);for(let y=1;y<=3;y++){for(let z=5;z<=7;z++)p(-39,y,z,AIR);for(let x=-25;x<=-23;x++)p(x,y,-9,AIR);for(let z=4;z<=6;z++)for(const x of[-10,-9,-8])p(x,y,z,AIR);p(-45,y,28,AIR);p(-44,y,28,AIR)}p.lad(-11,1,5,-11,1);p(-12,5,-11,AIR);
  for(let x=-36;x<=-14;x+=4){p.box(x,6,-20,x,6,-18,BXWD+1);p(x,6,-20,WOOL)}for(const z of[-6,2,10,18])p(0,9,z,LANTERN);p(-24,4,-15,LANTERN);p(-24,9,-15,LANTERN);p(-45,4,2,LANTERN);p.box(-1,1,-23,1,1,-22,PALE);p(0,2,-23,CANDLE+2);for(let z=0;z<=24;z+=3)for(const s of[-2,1])p.box(s,1,z,s+1,1,z,BXWD+1);
  p.chest(-36,6,-12,1,2);p.chest(-47,1,24,4,1)};
/* ---------- 馬賽守護聖母教堂 ---------- 154 公尺山頂；白石灰岩和深綠石條紋，鐘塔頂著 11 公尺的鍍金聖母像 */
RFP.garde=p=>{// 正面朝北（山路從北邊上來），塔在北端
  const S=(x,y,z)=>y%3===0?BXCO+2:hash(x,y,z)<.75?PALE:CALCITE;
  for(let x=-24;x<=24;x++)for(let z=-34;z<=34;z++){const e=Math.min(24-Math.abs(x),34-Math.abs(z));for(let y=-10;y<=8;y++)if(e<2||y===8||y===0)p(x,y,z,y===8?((x+z)&1?PALE:SANDSTONE):SANDSTONE);else if(y>0)p(x,y,z,STONE);if(e===0){p(x,9,z,PALE)}}
  // 正面大樓梯，每階 1 格
  for(let i=0;i<=8;i++)for(let x=-7;x<=7;x++){const z=-34-8+i;for(let y=0;y<=i;y++)p(x,y,z,y===i?PALE:SANDSTONE)}for(let x=-6;x<=6;x++)p(x,9,-34,AIR);
  const F=8;// 教堂本體：地面在 y=8
  for(let x=-9;x<=9;x++)for(let z=-18;z<=28;z++){const X=Math.abs(x),e=X===9||z===-18||z===28,t=X===9?z:x,m=rfcM(t+18,9);p(x,F,z,[PALE,BXCO+4,BXCO+9][rfcM(Math.floor(x/2)+Math.floor(z/2),3)]);for(let y=1;y<=17;y++)p(x,F+y,z,e?(X===9&&y>7&&y<14&&rfcAr(m-4.5,y-7,1.6,4)?SGLASS+2:S(x,F+y,z)):y===17?(hash(x,1,z)<.7?GOLDL:BXCO+9):X>5&&m<2?((y>>1)&1?BXCO+4:PALE):X===6&&y>12?(y&1?BXCO+4:PALE):AIR);p(x,F+18,z,e?PALE:BXCO+1);if(e&&(x+z)&1)p(x,F+19,z,PALE)}
  for(let x=-14;x<=14;x++)for(let z=10;z<=22;z++){const X=Math.abs(x);if(X<9)continue;const e=X===14||z===10||z===22;p(x,F,z,PALE);for(let y=1;y<=17;y++)p(x,F+y,z,X===9?(z>11&&z<21&&y<13?AIR:S(x,y+F,z)):e?(X===14&&y>6&&y<13&&Math.abs(z-16)<2?SGLASS+1:S(x,F+y,z)):y===17?GOLDL:AIR);p(x,F+18,z,PALE)}
  // 圓頂和後殿
  for(let y=18;y<=25;y++)p.disc(0,F+y,16,6.5,(a,c)=>Math.hypot(a,c)>5.2?(y>19&&y<24&&rfcM(Math.round(Math.atan2(c,a)*6.4),4)===0?GLASS:S(a,F+y,c)):AIR);for(let y=17;y<=18;y++)p.disc(0,F+y,16,5.2,AIR);for(let a=-7;a<=7;a++)for(let c=-7;c<=7;c++)for(let y=0;y<=8;y++){const d=Math.hypot(a,c,y);if(d<=7&&d>5.6)p(a,F+26+y,16+c,d>6.2?BXCO+1:GOLDL)}p.box(0,F+33,16,0,F+36,16,GOLDL);
  for(let x=-7;x<=7;x++)for(let z=28;z<=35;z++){const d=Math.hypot(x,z-28);if(d>7)continue;for(let y=z>33?-8:1;y<=14;y++)p(x,F+y,z,y<1?SANDSTONE:d>5.6?S(x,F+y,z):y===14?GOLDL:AIR);p(x,F,z,PALE);p(x,F+15,z,PALE)}
  // 鐘塔：由教堂地面起 41 公尺，再加聖母像
  for(let y=1;y<=41;y++)for(let a=-5;a<=5;a++)for(let c=-5;c<=5;c++){const X=Math.max(Math.abs(a),Math.abs(c)),z=-23+c,r=y<32?5:4;if(X>r)continue;const m=Math.min(Math.abs(a),Math.abs(c));let k=X===r?(y>33&&y<39&&m<2?AIR:y>19&&y<27&&(m===1||m===2)?AIR:y<6&&rfcAr(a,y,1.6,3)&&Math.abs(c)===5?AIR:S(a,F+y,c)):y===18||y===30||y===41?PALE:AIR;p(a,F+y,z,k)}
  for(let y=1;y<=5;y++)for(let a=-1;a<=1;a++)for(let z=-19;z<=-17;z++)p(a,F+y,z,y===5?PALE:AIR);p(-1,F+24,-23,BELL);p(1,F+24,-23,BELL);p.box(-3,F+1,-21,-3,F+30,-21,GLIFT);p(-3,F+31,-21,AIR);
  for(let y=42;y<=45;y++)p.disc(0,F+y,-23,3.2,PALE);for(let y=46;y<=56;y++){const r=y<52?1.9-(y-46)*.08:y<54?1.3:.6;p.disc(0,F+y,-23,r,GOLDL)}p(2,F+52,-23,GOLDL);p(2,F+53,-23,GOLDL);p(3,F+53,-23,GOLDL);p(1,F+53,-24,GOLDL);p(0,F+57,-23,GOLDL);
  // 還願的船模型掛在天花板下、祭壇、長椅
  for(let i=0;i<4;i++){const z=-10+i*5,x=i&1?-2:2;for(let y=11;y<17;y++)p(x,F+y,z,CHAIN);p.box(x,F+10,z-1,x,F+10,z+1,BXWD+9);p(x,F+11,z,BXCO)}for(const z of[-12,-2,8,24])p(0,F+12,z,LANTERN);p.box(-2,F+1,29,2,F+1,30,PALE);p.box(0,F+2,31,0,F+4,31,GOLDL);p(-2,F+2,29,CANDLE+2);p(2,F+2,29,CANDLE+2);for(let z=-12;z<=8;z+=3)for(const s of[-1,1])p.box(s>0?2:-4,F+1,z,s>0?4:-2,F+1,z,BXWD+1);
  p.chest(3,F+31,-25,4,2);p.chest(-4,F+1,26,4,1)};
/* ---------- 馬賽舊港 ---------- 東岸碼頭的鏡面遮棚（48×22）和魚市 */
RFP.port=p=>{// 原點 (-392,205)
  for(let x=-24;x<=20;x++)for(let z=-60;z<=60;z++)p(x,0,z,rfcM(x,10)===0||rfcM(z,10)===0?SANDSTONE:PALE);
  for(let x=-10;x<=11;x++)for(let z=-24;z<=23;z++)p(x,7,z,x===-10||x===11||z===-24||z===23?BXCO:IRONBLK);for(const x of[-8,9])for(const z of[-21,-7,6,20])p.box(x,1,z,x,6,z,IRONBLK);
  for(let i=0;i<8;i++){const z=-52+i*15,x=-17;if(Math.abs(z)<3)continue;p.box(x-1,1,z-2,x+1,1,z+2,BXCO+8);for(const a of[-2,2])for(let y=2;y<4;y++)p(x+1,y,z+a,LOG);for(let a=-1;a<=1;a++)for(let c=-2;c<=2;c++)p(x+a,4,z+c,c&1?BXCO+9:BXCO);p(x,2,z-1,ICE);p(x,2,z+1,ICE)}
  for(const z of[-40,40]){for(let y=1;y<6;y++)p(4,y,z,BXCO+2);p(4,6,z,LANTERN)}p.chest(2,1,-30,4,1);p.chest(2,1,30,5,1)};
/* ---------- 尼斯天使灣 ---------- 英國人散步道、藍椅子、白色棚架，和粉紅圓頂的內格雷斯科酒店（1913） */
RFP.nice=p=>{// 原點 (420,440)，地面比海高 3；海岸在 z=60
  for(let x=-44;x<=44;x++)for(let z=-16;z<=11;z++)p(x,0,z,(x+z)&1?PALE:BXCO+1);
  for(let x=-32;x<=32;x++)for(let z=-14;z<=6;z++){const e=Math.abs(x)===32||z===-14||z===6,t=z===-14||z===6?x:z,m=rfcM(t+32,5);p(x,0,z,(x+z)&1?PALE:BXCO+3);for(let y=1;y<=21;y++){const f=(y-1)%4;p(x,y,z,e?(z===6&&Math.abs(x)<=2&&y<4?AIR:f===3?BXCO+1:(m===2||m===3)&&f<(y<4?3:2)?GLASS:BXCO):f===3&&y<21&&Math.hypot(x,z+4)>8?BXWD+1:y===3&&rfcM(x,8)===4&&rfcM(z,6)===2?LANTERN:y===21?PALE:AIR)}const q=Math.min(32-Math.abs(x),z+14,6-z);if(q<3)for(let y=22;y<=22+q*2;y++)p(x,y,z,y>21+q*2-1?BXCO+11:q===0?PALE:BXCO+11);else p(x,27,z,BXCO+1);if(e&&m===2&&z===6)p(x,24,z,GLASS)}
  for(let a=-7;a<=7;a++)for(let c=-7;c<=7;c++){const d=Math.hypot(a,c);if(d>7)continue;p(0+a,20,-4+c,d>5.5?GOLDL:SGLASS+2);p(a,21,-4+c,d>5.5?PALE:SGLASS+1);if(d<7)p(a,27,-4+c,d>5.5?BXCO+1:AIR)}for(let y=16;y<20;y++)p(0,y,-4,CHAIN);p.disc(0,15,-4,2,MLAMP);
  for(const s of[-1,1]){for(let y=22;y<=29;y++)p.disc(s*29,y,3,4.4,(a,c)=>Math.hypot(a,c)>3.2?(y>23&&y<28&&(!a||!c)?GLASS:BXCO):AIR);for(let y=0;y<=7;y++)p.disc(s*29,30+y,3,Math.sqrt(Math.max(0,1-(y/8)*(y/8)))*4.8,BXCO+11);p.box(s*29,38,3,s*29,41,3,COPG)}
  p.lad(30,1,26,-12,1);p(29,27,-12,AIR);p(30,27,-12,AIR);for(const y of[4,8,12,16,20])p(29,y,-12,BXWD+1);
  // 海邊白色棚架和 #ILoveNice 觀景字（紅藍白）
  for(let x=-36;x<=36;x++)for(let z=26;z<=29;z++){if(Math.abs(x)<5)continue;if(rfcM(x,6)===0&&(z===26||z===29))p.box(x,1,z,x,3,z,BXCO);p(x,4,z,rfcM(x,2)===0||z===26||z===29?BXCO:AIR)}for(let x=-34;x<=34;x+=6)if(Math.abs(x)>6)p.box(x,1,28,x+1,1,28,BXCO+9);
  p.chest(-28,1,-10,1,1);p.chest(12,28,-2,5,2);p.chest(22,1,2,4,1)};
/* ---------- 南針峰 ---------- 只做山頂約 200 公尺：北峰纜車站、天橋、中央峰電梯、3842 露台和玻璃盒 */
RFP.midi=p=>{// 原點 (440,-500)，y=0 是雪坡；天橋在 y=26
  const R=(x,y,z)=>{const h=hash(x,y,z);return h<.55?STONE:h<.7?SBRICK:h<.82?TERRA:h<.9?PICE:SNOWB},rg=(x,y,z)=>(rfpN(x*3+y,z*3+y*2,9)-.5)*5;
  const pit=(cx,cz,r0,r1,y1)=>{for(let y=-4;y<y1;y++){const r=r0+(r1-r0)*Math.max(0,y)/y1;for(let a=-26;a<=26;a++)for(let c=-26;c<=26;c++){const d=Math.hypot(a,c),q=r+(y>y1-3?0:rg(cx+a,y,cz+c));if(d<=q)p(cx+a,y,cz+c,d<q-2.5?STONE:R(a+cx,y,c+cz));else if(d<=q+1&&hash(a,y,c)<.12)p(cx+a,y,cz+c,SNOWB)}}};
  pit(0,14,22,9,46);pit(0,-24,21,15,26);
  // 北峰：平台、纜車站
  p.disc(0,26,-24,17,(a,c)=>Math.hypot(a,c)>16?IRONBLK:BXWD+1);for(let a=-17;a<=17;a++)for(let c=-17;c<=17;c++){const d=Math.hypot(a,c);if(d>16&&d<=17&&!(Math.abs(a)<3&&c>0))p(a,27,-24+c,FENCE)}
  for(let x=-11;x<=4;x++)for(let z=-38;z<=-26;z++){const e=x===-11||x===4||z===-38||z===-26;for(let y=27;y<=33;y++)p(x,y,z,e?(z===-26&&x>-3&&x<1&&y<30?AIR:z===-38&&x>-8&&x<2&&y<32?AIR:y>28&&y<31&&rfcM(x+z,4)<2?GLASS:SBRICK):AIR);p(x,34,z,SNOWB)}
  p.box(-6,27,-45,-1,27,-39,IRONBLK);for(let y=28;y<=31;y++)for(let x=-6;x<=-1;x++)for(let z=-45;z<=-39;z++){const e=x===-6||x===-1||z===-45||z===-39;p(x,y,z,y===31?BXCO+4:e?(z===-39&&x>-5&&x<-2&&y<30?AIR:y===28?BXCO+4:GLASS):AIR)}for(let i=0;i<34;i++)p(-3,34-Math.round(i*.35),-42-i,CHAIN);p.box(-3,32,-42,-3,34,-42,IRONBLK);p(-4,32,-30,LANTERN);
  // 天橋和中央峰裡的隧道、電梯
  for(let z=-12;z<=6;z++)for(let x=-2;x<=2;x++){const X=Math.abs(x);p(x,26,z,X===2?IRONBLK:BXWD+1);for(let y=27;y<=30;y++)p(x,y,z,X===2?(z<0&&y===27?FENCE:z<0?AIR:R(x,y,z)):AIR)}
  for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++)for(let y=26;y<=31;y++)p(a,y,10+c,y===26||y===31?SBRICK:Math.abs(a)===3||c===3?SBRICK:AIR);p(2,30,8,LANTERN);p.box(0,27,12,0,46,12,GLIFT);p(0,47,12,AIR);p(0,48,12,AIR);
  // 3842 露台、玻璃盒「步入虛空」、天線
  p.disc(0,46,14,11,(a,c)=>a===0&&c===-2?GLIFT:Math.hypot(a,c)>10?IRONBLK:BXWD+1);for(let a=-11;a<=11;a++)for(let c=-11;c<=11;c++){const d=Math.hypot(a,c);if(d>10&&d<=11&&!(a<-9&&Math.abs(c)<2))p(a,47,14+c,FENCE)}
  for(let x=-14;x<=-11;x++)for(let z=12;z<=16;z++)for(let y=46;y<=50;y++)p(x,y,z,y===46||y===50||z===12||z===16||x===-14?GLASS:AIR);
  for(let y=47;y<=52;y++)p.disc(4,y,18,3,(a,c)=>Math.hypot(a,c)>2?(y>48&&y<51&&!a?GLASS:SBRICK):STONE);for(let y=53;y<=76;y++)p(4,y,18,y%6<3?BXCO+4:BXCO);for(let y=53;y<=62;y++)for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])if(y%3)p(4+a,y,18+c,IRONBLK);p(4,77,18,LANTERN);
  // 從雪坡進來的冰隧道，電梯直上平台
  for(let z=-48;z<=-24;z++)for(let x=-2;x<=2;x++)for(let y=0;y<=5;y++)if(z>-46||y===0){const e=Math.abs(x)===2||y===5||y===0;p(x,y,z,e?PICE:AIR)}for(let x=-2;x<=2;x++)for(let y=1;y<=5;y++)p(x,y,-23,PICE);p(1,4,-32,LANTERN);p.box(0,1,-24,0,26,-24,GLIFT);for(let y=27;y<=29;y++)p(0,y,-24,AIR);
  p.chest(-9,27,-36,5,1);p.chest(-7,47,20,4,2);p.chest(1,1,-27,3,1)};
const RFPM=[
 {k:'senan',n:'塞南克修道院',h:'薰衣草田中間的灰石修院，1148 年創立',u:160,w:60,r:30,br:86,lod:2,a:[0,34]},
 {k:'palais',n:'亞維儂教皇宮',h:'正門在西邊廣場；東北角的高塔有光柱到頂',u:-470,w:-300,r:48,br:124,lod:4,a:[-60,20]},
 {k:'arles',n:'亞爾圓形競技場',h:'兩層各 60 個拱，三座塔樓都能上去',u:-50,w:-450,r:44,br:90,lod:2,a:[72,0]},
 {k:'port',n:'馬賽舊港',h:'鏡面遮棚下抬頭，看得到自己腳下的碼頭',u:-392,w:205,r:26,br:68,lod:2,a:[14,0]},
 {k:'garde',n:'守護聖母教堂',h:'154 公尺的山頂，金色聖母像看著整個馬賽',u:-430,w:530,g:RFPG+154,r:26,br:60,lod:4,a:[0,-45]},
 {k:'nice',n:'尼斯天使灣',h:'粉紅圓頂的內格雷斯科酒店，過馬路就是藍椅子和海',u:420,w:440,g:RFPG+3,r:40,br:60,lod:2,a:[0,14]},
 {k:'midi',n:'南針峰觀景台',h:'過天橋、搭電梯上 3842 露台，走進玻璃盒',u:440,w:-500,g:RFPG+150,r:36,br:84,lod:4,a:[8,-24,27]}];
/* 紅鶴：卡馬格濕地的鳥 */
Object.assign(MOBDEF,{rfcflm:{name:'紅鶴',hp:10,w:.5,h:1.3,speed:1,body:0xf48a9a,drops:[],sound:[360,300],use:rfcPet2,mk:({m,mat,mats,pivot,legs,root,P2})=>{const r=mat(0xe0607a),k=mat(0x1c1c22);mats.push(r,k);boxM(.32,.32,.6,m,0,1,0,root);for(const x of[-.08,.08]){const l=pivot(x,.85,0);boxM(.05,.85,.05,r,0,-.42,0,l);legs.push(l)}const h=pivot(0,1.1,.28);P2.head=h;boxM(.09,.6,.09,m,0,.28,.02,h);boxM(.16,.15,.2,m,0,.62,.08,h);boxM(.07,.1,.14,k,0,.57,.22,h)}}});
Object.assign(BCW,{rfcflm:'真實比例・普羅旺斯'});TAPFRIEND.add('rfcflm');
function rfcPet2(mb){swing();mobSound(mb,1);glowBurst(mb.p.x,mb.p.y+1.2,mb.p.z,0xffa0b8,6,.7);toast(['紅鶴彎下長脖子，輕輕碰了你的手','牠單腳站著，一點也不晃','紅鶴吃小蝦，羽毛才會是粉紅色'][Math.random()*3|0]);return true}
const rfpT=thmAdd({k:'provence1',real:1,H:256,n:'真實比例・普羅旺斯與南針峰',sn:'薰衣草束',d:'1 格就是 1 公尺：薰衣草田、教皇宮、羅馬競技場、馬賽和尼斯的海，還有雪山天橋',in:'風裡都是薰衣草的味道',R:900,G:RFPG,sp:[160,200,0,.02],fr:[163,204],fb:SANDSTONE,pad:4,col:rfpCol,trees:rfpTrees,marks:RFPM.filter(m=>RFP[m.k]),
 zone:(u,w)=>{const T=rfpTown(u,w);return rfpPort(u,w)>0?'馬賽舊港':w>rfpCoast(u)-48&&u>-130?'天使灣':T?['','亞維儂','亞爾','馬賽','尼斯'][T]:rfpGar(u,w)<215?'守護聖母山':rfpMt(u,w)<240?'白朗峰山區':u>40&&u<280&&w>-90&&w<215?'薰衣草田':'普羅旺斯鄉間'},
 loot:rfcLoot,spawn(){rfcSpw(rfpT,(u,w,b,y)=>y>RFPG+rfpH(u,w)+2||rfpMt(u,w)<240?null:rfpTown(u,w)||rfpCoast(u)-w<48&&u>-130?'villager':b===GRASS?(Math.random()<.45?'sheep':'rfcflm'):null)},
 onStamp(n,N){if(n===N){achieve('rfpall');if(survival())thmGive(DIAMOND,6);toast('普羅旺斯走遍了！得到六顆鑽石',true)}},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},T=(c,...q)=>{g.fillStyle=c;g.beginPath();g.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=2)g.lineTo(q[i],q[i+1]);g.fill()};R('#8cc8f0',0,0,120,72);R('#ffe8a0',98,6,10,10);T('#e8f0f8',0,40,18,12,40,40);T('#7a8494',0,42,10,28,30,42);R('#7a9a54',0,38,120,8);R('#a8a08c',44,24,34,18);T('#7a766c',42,24,61,14,80,24);R('#a8a08c',56,8,10,12);T('#7a766c',54,8,61,1,68,8);R('#5a564c',58,30,6,8);for(let i=-7;i<8;i++)T(i&1?'#8a5ac0':'#6f42a8',60+i*5,44,63+i*5,44,68+i*18,72,58+i*18,72)}});
for(const m of rfpT.marks){m.nf=1;m.build=RFP[m.k]}
ACHV.push(['rfpall','普羅旺斯的陽光','在真實比例的普羅旺斯，每個地標都到過']);
if(typeof rpFw!=='undefined')rpFw.set(rfpT,rfpFar);
