'use strict';
/* 真實比例：太平洋島嶼。1 格 = 1 公尺，u 往東、w 往南。
   密克羅尼西亞與所羅門（pacific2）：水母湖 460×160；南馬都爾王陵外牆高 7.5；最大的石幣直徑 3.6；博內吉沉船從淺灘斜到深海。
   玻里尼西亞與斐濟（pacific3）：東加三石門高 5.2、長 5.8、寬 1.4；帕皮提市場兩層約 7,000 平方公尺；奧特馬努山真的高 727，這裡縮成 240 當背景。
   景點之間的距離比實際短很多 */
function rpaLine(p,a,b,k){const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])*1.2));for(let i=0;i<=n;i++){const q=i/n;p(a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q,a[2]+(b[2]-a[2])*q,k)}}
function rpaPalm(p,u,w,H=8,y=0){for(let i=1;i<=H;i++)p(u,y+i,w,BXWD+24);for(let k=0;k<8;k++)for(let q=1;q<=4;q++)p(u+Math.round(Math.cos(k*.785)*q),y+H+(q<3?1:q<4?0:-1),w+Math.round(Math.sin(k*.785)*q),LEAVES);p(u,y+H+1,w,LEAVES)}
const rpaMd=(a,n)=>((a%n)+n)%n;
const rpaLoot=()=>[[GINGOT,2,7,.6],[EMERALD,3,8,.6],[BREAD,2,4,.5],[PEARL,1,2,.35],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]];
function rpaBr(put,u,Y,w,H,R,k,lf){for(let y=1;y<=H;y++)put(u,Y+y,w,k,1);for(let y=-1;y<=2;y++)for(let a=-R;a<=R;a++)for(let c=-R;c<=R;c++){const d=Math.hypot(a,c)+Math.abs(y-.5)*.7;if(d<=R-.1&&(d<R-1||hash(u+a,y,w+c)<.8))put(u+a,Y+H+y,w+c,lf)}}
const RPAG=12;
function rpaRev(p,U,Y,W,H,rf,m){for(let y=0;y<=H;y++){const q=rf(y);if(q<0)continue;const lo=Math.min(q,Math.max(0,y<H?rf(y+1):0))-1.2,M=Math.ceil(q);for(let a=-M;a<=M;a++)for(let c=-M;c<=M;c++){const d=Math.hypot(a,c);if(d<=q+.3&&d>lo)p(U+a,Y+y,W+c,m(Math.atan2(c,a),y,d))}}}
function rpaBox(p,u0,w0,u1,w1,H,f){for(let u=u0;u<=u1;u++)for(let w=w0;w<=w1;w++){const a=u===u0||u===u1,c=w===w0||w===w1;if(!a&&!c)continue;for(let y=1;y<=H;y++){const k=f(a?w-w0:u-u0,y,a?(u===u0?3:1):(w===w0?0:2),a&&c);if(k!=null)p(u,y,w,k)}}}
function rpaHf(p,u0,w0,u1,w1,f,mat){for(let u=u0;u<=u1;u++)for(let w=w0;w<=w1;w++){const y=f(u,w);if(y<0)continue;const n=Math.min(f(u+1,w),f(u-1,w),f(u,w+1),f(u,w-1));for(let v=Math.min(y,Math.max(1,n+1));v<=y;v++)p(u,v,w,mat(u,v,w))}}
const rpaLamp=(p,u,w,y=0)=>{p.box(u,y+1,w,u,y+4,w,BXPN+1);p(u,y+5,w,GLOW)};

const rpaSm=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
const rpaAt=(T,u,w,x)=>T.marks.some(m=>Math.hypot(u-m.u,w-m.w)<=m.r+x);
/* 市區的高樓街廓 */
function rpaCity(u,w,set,G,T,Z,z,lo,hi){const bu=rpaMd(u+4,58),bw=rpaMd(w,54);if(bu>=44||bw>=42){set(G,bu===44||bu===57||bw===42||bw===53?BXCO+2:bu===51&&bw<42&&(w&3)<2||bw===47&&bu<44&&(u&3)<2?BXCO:ROAD);return}
  const a=u-bu,c=w-bw,n=hash(a,51,c);if([[a,c],[a+43,c],[a,c+41],[a+43,c+41]].some(([e,f])=>rpaAt(T,e,f,2)||Z(e,f)!==z)){set(G,(u+w)%5===0?BXCO+2:BXCO+1);return}
  const H=lo+(n*n*(hi-lo)|0),m=2+(n*31|0)%4,x=Math.min(bu-m,43-m-bu),q=Math.min(bw-m,41-m-bw);if(x<0||q<0){set(G,BXCO+1);return}const s=n*97%1,sb=H*(.55+s*.3)|0,i=Math.min(x,q),K=[TGLS,GLASS,GLASS,BXCO+1][s*4|0],V=[BXCO,BXCO+1,SANDSTONE,BXCO+2,BRICK][n*53%5|0],L=x<q?bw:bu,top=i<5&&s>.3?sb:H;set(G,BXCO+1);
  if(i===0)for(let y=1;y<=top;y++)set(G+y,y<5?(L%4===0?V:GLASS):L%(s<.5?4:3)===0||y%4===0?V:hash(u>>1,y>>2,w>>1)<.1?LITW:K);else if(i===5&&s>.3)for(let y=sb;y<=H;y++)set(G+y,L%4===0||y%4===0?V:K);set(G+top,i<2?V:BXCO+2)}
function rpaPin(put,u,Y,w,H){for(let y=1;y<=H;y++)put(u,Y+y,w,BXWD+8,1);for(let y=3;y<=H+1;y++){const r=Math.max(0,Math.round((H+1-y)/H*3.2+((y&1)?.6:-.4)));for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++)if(Math.hypot(a,c)<=r+.2&&(a||c||y>H))put(u+a,Y+y,w+c,PINE)}}
/* 四坡屋頂：從邊往中間升，sl 是坡度、mx 是最高；gb 是 1 時東西兩端做山牆 */
function rpaRf(p,u0,w0,u1,w1,Y,sl,mx,k,gb,wk){const f=(u,w)=>Math.min(mx,Math.round(Math.min(w-w0,w1-w,gb?1e3:Math.min(u-u0,u1-u))*sl));for(let u=u0;u<=u1;u++)for(let w=w0;w<=w1;w++){const y=f(u,w),i=Math.min(w-w0,w1-w,gb?1e3:Math.min(u-u0,u1-u)),b=i?Math.min(mx,Math.round((i-1)*sl))+1:0;for(let v=Math.min(b,y);v<=y;v++)p(u,Y+v,w,k);if(gb&&(u===u0+1||u===u1-1))for(let v=0;v<Math.min(b,y);v++)p(u,Y+v,w,wk)}}
/* 尖塔：方形底，越往上越細 */
function rpaSp(p,U,W,Y,r,H,k){for(let y=0;y<=H;y++){const q=Math.round(r*(1-y/H)),b=Math.max(0,Math.round(r*(1-(y+1)/H)));for(let a=-q;a<=q;a++)for(let c=-q;c<=q;c++)if(Math.max(Math.abs(a),Math.abs(c))>=b)p(U+a,Y+y,W+c,k)}}
/* 街屋：f 是門朝的方向（2 南、0 北），屋裡是空的 */
function rpaHs(p,u,w,W,D,H,k,rk,f=2){const m=W>>1;rpaBox(p,u,w,u+W-1,w+D-1,H,(t,y,s,c)=>s===f&&t===m&&y<3?AIR:c?k:s%2===0&&y%4>1&&y%4<4&&y<H&&t%3===1&&t!==m?GLASS:s%2===0&&y>4&&y%4===2&&t===m?GLASS:k);for(let a=1;a<W-1;a++)for(let c=1;c<D-1;c++){p(u+a,0,w+c,BXWD+1);for(let y=1;y<=3;y++)p(u+a,y,w+c,AIR);p(u+a,4,w+c,BXWD+1)}p(u+m,3,w+(D>>1),LANTERN);rpaRf(p,u-1,w-1,u+W,w+D,H+1,.9,12,rk,1,k)}
const rpaSeg=(P,u,w)=>{let m=1e9;for(let i=0;i+1<P.length;i++){const[a,b]=P[i],[c,d]=P[i+1],X=c-a,Z=d-b,t=Math.max(0,Math.min(1,((u-a)*X+(w-b)*Z)/(X*X+Z*Z)));m=Math.min(m,Math.hypot(u-a-t*X,w-b-t*Z))}return m};
/* 平緩的丘陵：靠近地標、城區、道路就變平，世界邊緣變高 */
function rpaHl(T,u,w,cz,A){let k=cz(u,w);for(const m of T.marks)k=Math.min(k,(Math.hypot(u-m.u,w-m.w)-m.r-5)/70);if(k<=0)return 0;const e=rpaSm((Math.hypot(u,w)-560)/280);return Math.max(0,Math.round(rpaSm(k)*(9+6*Math.sin(u/57)*Math.sin(w/49)+5*Math.sin(u/29+w/37)+e*A*(.7+.3*Math.sin(u/61+w/83)+.12*Math.sin(u/19)*Math.sin(w/23)))))}

/* ==================== 密克羅尼西亞與所羅門：海面在 40 格高，海底才放得下沉船 ==================== */
const RPAH=40;
/* 到海岸的距離：正的是陸地。水母湖是長 460、寬 160 的膠囊形，外面圍一圈石灰岩山 */
const rpaLk=(u,w)=>{const x=Math.max(0,Math.abs(u+440)-150);return Math.hypot(x,w+350)-80+5*Math.sin(u/19)*Math.sin(w/15)};
const RPAIS=[];
for(let i=0;i<46;i++){const g=hash(i,81,3)*6.283,r=150+hash(i,82,3)*660,x=Math.round(Math.cos(g)*r),z=Math.round(Math.sin(g)*r),R=9+Math.pow(hash(i,83,3),2)*34;if(Math.max(0,Math.hypot(Math.max(0,Math.abs(x+440)-150),z+350)-80)<R+110||Math.hypot(x-390,z+360)<210+R||Math.hypot(x-400,z-360)<210+R||Math.hypot(x+380,z-450)<250+R||RPAIS.some(([a,c,q])=>Math.hypot(a-x,c-z)<q+R+16)||Math.hypot(x,z)>850)continue;RPAIS.push([x,z,R])}
/* 0 海 1 洛克群島 2 水母湖 3 南馬都爾 4 雅浦 5 所羅門 6 出發的沙洲 */
function rpaZm(u,w){const l=rpaLk(u,w);if(l<0)return 2;if(l<76+9*Math.sin(u/23)+7*Math.sin(w/17+u/40))return 1;for(const[x,z,R]of RPAIS)if(Math.hypot(u-x,w-z)<R+3*Math.sin(Math.atan2(w-z,u-x)*5+x))return 1;if(Math.hypot(u,(w)*1.15)<62+6*Math.sin(Math.atan2(w,u)*3))return 6;if(u>482+10*Math.sin(w/30)&&Math.hypot(u-600,w+360)<190)return 3;if(Math.hypot(u-420,(w-360)*1.1)<168+12*Math.sin(Math.atan2(w-360,u-420)*4))return 4;if(w>468+8*Math.sin(u/31)&&Math.hypot(u+380,w-620)<215)return 5;return 0}
function rpaHm(u,w,z=rpaZm(u,w)){const G0=0;if(z===1){const l=rpaLk(u,w),D=76+9*Math.sin(u/23)+7*Math.sin(w/17+u/40);if(l<D){const s=Math.abs(u+440),n=Math.min(l*1.5+3,(D-l)*2.1+5,44+9*Math.sin(u/21)*Math.sin(w/18)+5*Math.sin(u/8+w/11));if(w<-350)return Math.max(3,Math.round(n));const k=Math.min(20,Math.min(l,D-l)*.72);if(s<=2)return Math.max(0,Math.round(k));return Math.max(3,Math.round(s<9?Math.min(n,k+(s-2)*4):n))}for(const[x,c,R]of RPAIS){const d=Math.hypot(u-x,w-c),r=R+3*Math.sin(Math.atan2(w-c,u-x)*5+x);if(d<r)return Math.max(4,Math.round(Math.min(R*1.25,46)*Math.pow(1-(d/r)**2,.42)+3*Math.sin(u/5+w/7)))}}
  if(z===4)return Math.max(0,Math.round(24*rpaSm((Math.hypot(u-420,w-360)-85)/70)*rpaSm((330-w)/60)*rpaSm((168-Math.hypot(u-420,(w-360)*1.1))/40)));if(z===5)return Math.max(0,Math.round(34*rpaSm((w-540)/120)*(1+.3*Math.sin(u/37))));if(z===3)return Math.max(0,Math.round((40+9*Math.sin(u/19+w/31)+7*Math.sin(w/14))*rpaSm((u-540)/140)*rpaSm((190-Math.hypot(u-600,w+360))/50)));return G0}
/* 海底：一般約 5 公尺深；沉船那一帶往外變深到 37 公尺；水母湖中間深 24 公尺 */
function rpaBm(u,w,z){const G=RPAH;if(z===2)return G-1-Math.round(Math.min(24,3+Math.max(0,-rpaLk(u,w))*.42));const x=Math.abs(u+380);if(x<48&&w<470&&w>250){const d=468-w,q=rpaSm((48-x)/16);return G-1-Math.round(Math.max(1,Math.min(37,d*.27)*q+Math.min(5,d*.2)*(1-q)))}if(Math.hypot(u-390,w+360)<125)return G-3;return G-4-Math.round(2*Math.sin(u/29)*Math.sin(w/23)+hash(u>>4,5,w>>4)*2)}
function rpaColm(u,w,set){set(0,BEDROCK);const G=RPAH,z=rpaZm(u,w);if(z===0||z===2){const b=Math.max(1,rpaBm(u,w,z)),q=hash(u>>1,1,w>>1),wr=Math.abs(u+380)<48&&w>250&&w<470;for(let y=1;y<=b;y++)set(y,y===b?(z===2?(b<G-14?DIRT:SAND):q<.05&&b<G-3?CORAL+(hash(u>>1,2,w>>1)*3|0):SAND):STONE);for(let y=b+1;y<G;y++)set(y,WATER);if(z===0&&b<G-3&&b>G-12&&hash(u,3,w)<.07)set(b+1,CFAN+(hash(u,4,w)*3|0));
    // 石灰岩島腳下被海水蝕出的凹洞：上面的岩石伸出海面
    if(z===0){let e=9,h=0;for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1],[2,0],[-2,0],[0,2],[0,-2],[1,1],[-1,-1],[1,-1],[-1,1]])if(rpaZm(u+a,w+c)===1){const s=Math.abs(a)+Math.abs(c);if(s<e){e=s;h=rpaHm(u+a,w+c,1)}}if(e<9&&h>6&&!(Math.abs(u+440)<4&&w>-350))for(let y=G+2+e;y<=G+Math.min(h-e,3+h*.5|0);y++)set(y,y===G+Math.min(h-e,3+h*.5|0)?MOSS:hash(u,y>>1,w)<.3?MOSSY:STONE)}return}
  for(let y=1;y<G;y++)set(y,y>G-3&&z!==1?SAND:STONE);const h=rpaHm(u,w,z);if(z===1){const p=Math.abs(u+440)<=2&&w>-350&&rpaLk(u,w)<90;for(let y=0;y<=h;y++)set(G+y,y===h?(p?COBBLE:MOSS):hash(u>>1,y>>1,w>>1)<.3?MOSSY:hash(u,y>>1,w)<.12?CALCITE:STONE);return}
  const bch=z===6?Math.hypot(u,w*1.15)>44:z===5?w<484:z===4?Math.hypot(u-420,(w-360)*1.1)>146:u<492;for(let y=0;y<=h;y++)set(G+y,y===h?(bch?SAND:GRASS):y>h-3?DIRT:STONE)}
function rpaTrm(u,w,put){const r=hash(u,11,w);if(r>.05&&r<.97)return;const z=rpaZm(u,w);if(z===0||z===2||rpaAt(rpaTm,u,w,3)&&z!==1)return;const h=rpaHm(u,w,z),Y=RPAH+h;if(z===1){if(Math.abs(u+440)<7&&w>-350)return;if(r<.034)rpaBr(put,u,Y,w,3+(r*90|0),r<.012?3:2,LOG,LEAVES);else if(r>=.97)put(u,Y+1,w,FERN);return}if(r<.009||z===6&&r<.012)rpaPalm(put,u,w,8+(r*400|0),Y);else if(r<.014&&h>4)rpaBr(put,u,Y,w,7,4,LOG,LEAVES);else if(r>.975&&h>0)put(u,Y+1,w,FERN)}

/* ---- 水母湖 ---- 從碼頭走過山脊的小徑，到湖上的浮台 */
function rpaJel(p,m){const Z=(u,w)=>rpaZm(m.u+u,m.w+w),h=(u,w)=>rpaHm(m.u+u,m.w+w);let s=0;while(Z(0,s)!==2&&s>-140)s--;let n=0;while(Z(0,n)!==0&&n<140)n++;
  // 海邊的碼頭
  for(let w=n-2;w<=n+22;w++)for(let u=-2;u<=2;u++){p(u,0,w,BXWD+1);for(let y=1;y<=5;y++)p(u,y,w,AIR);if(Math.abs(u)===2&&rpaMd(w,5)===0)p.box(u,-7,w,u,1,w,BXWD+9)}p.box(-8,0,n+16,8,0,n+20,BXWD+1);p.box(-8,1,n+20,8,1,n+20,FENCE);
  p.box(-1,-1,n+23,1,-1,n+23,BXWD+1);p.box(-1,-2,n+24,1,-2,n+24,BXWD+1);
  // 把小徑修成一次只升一格
  {const q=[];for(let w=s+1;w<n-1;w++)q.push(h(0,w));q[0]=q[q.length-1]=0;for(let i=1;i<q.length;i++)q[i]=Math.min(q[i],q[i-1]+1);for(let i=q.length-2;i>=0;i--)q[i]=Math.min(q[i],q[i+1]+1);q.forEach((y,i)=>{for(let u=-1;u<=1;u++){p(u,y,s+1+i,COBBLE);for(let v=1;v<=4;v++)p(u,y+v,s+1+i,AIR)}})}
  // 小徑的繩欄
  for(let w=s+3;w<n-2;w+=4)for(const q of[-2,2])p(q,h(q,w)+1,w,rpaMd(w,12)<4?LANTERN:FENCE);
  // 湖邊浮台
  for(let w=s-12;w<=s+1;w++)for(let u=-3;u<=3;u++){p(u,0,w,BXWD+1);for(let y=1;y<=4;y++)p(u,y,w,AIR)}for(let u=-9;u<=9;u++)for(let w=s-18;w<=s-12;w++){p(u,0,w,BXWD+1);if(Math.abs(u)===9&&w%2===0)p(u,1,w,FENCE)}p.chest(7,1,s-13,0,2);p.box(-7,1,s-13,-4,1,s-13,BXWD+9);for(let i=1;i<=3;i++)p.box(-1,-i,s-18-i,1,-i,s-18-i,BXWD+1);
  // 黃金水母：靠陽光生活，幾乎不螫人
  for(let i=0;i<420;i++){const a=(hash(i,1,7)-.5)*190,c=s-22-hash(i,2,7)*70,u=Math.round(a),w=Math.round(c);if(Math.hypot(u,w)>m.br-2||Z(u,w)!==2)continue;const d=RPAH-1-rpaBm(m.u+u,m.w+w,2);if(d<4)continue;const y=-1-Math.floor(hash(i,3,7)*Math.min(d-2,12));p(u,y,w,hash(i,4,7)<.75?SGLASS+1:NEOB+1)}
  p.chest(6,1,n+18,0,1);
  // 停在碼頭的快艇
  const X=-14;for(let a=-5;a<=5;a++){const b=a<-3?Math.max(0,1-(-3-a)+0):1;for(let c=-b;c<=b;c++){p(X+a,-1,n+18+c,BXCO);p(X+a,0,n+18+c,Math.abs(c)===b?BXCO+9:BXWD+1)}}p.box(X,1,n+17,X+3,1,n+17,FENCE);p.box(X,1,n+19,X+3,1,n+19,FENCE);p.box(X-1,2,n+17,X+3,2,n+19,BXCO)}

/* ---- 南馬都爾 ---- 用玄武岩柱一層橫一層直疊起來的王陵；外牆高約 7.5 公尺 */
const rpaBa=(u,y,w,t)=>y%2?((t+y*3)%7===0?BXCO+2:BASALT):(rpaMd(u+w+y,3)?BXCO+2:BXCO+3);
function rpaNan(p,m){const W=(u0,w0,u1,w1,H,T,gates)=>{for(let u=u0;u<=u1;u++)for(let w=w0;w<=w1;w++){const i=Math.min(u-u0,u1-u,w-w0,w1-w);if(i>=T)continue;const ew=Math.min(w-w0,w1-w)<T,t=ew?u:w,mid=gates&&Math.min(u-u0,u1-u)<T&&Math.abs(w-((w0+w1)>>1))<3&&(gates&1&&u-u0<T||gates&2&&u1-u<T);const c=Math.min(Math.min(u-u0,u1-u),Math.min(w-w0,w1-w))<T?Math.max(Math.min(u-u0,u1-u),Math.min(w-w0,w1-w)):99,h=H+(c<6?Math.round((6-c)*.5):0)-(i===T-1?1:0);for(let y=1;y<=h;y++)p(u,y,w,mid&&y<H-1?AIR:rpaBa(u,y,w,t+400))}};
  const isl=(u0,w0,u1,w1,k)=>{for(let u=u0;u<=u1;u++)for(let w=w0;w<=w1;w++){const e=u===u0||u===u1||w===w0||w===w1;for(let y=-3;y<=0;y++)p(u,y,w,e?(y&1?BASALT:BXCO+3):y===0?(hash(u>>1,k,w>>1)<.2?COBBLE:GRASS):STONE)}};
  // 王陵島 Nandauwas：兩道牆、中間是墓室
  isl(-40,-34,40,34,1);W(-33,-28,33,28,7,3,1);W(-15,-13,15,13,5,2,1);for(let u=-6;u<=6;u++)for(let w=-5;w<=5;w++){const e=Math.abs(u)>4||Math.abs(w)>3;for(let y=1;y<=3;y++)p(u,y,w,e?(u<0&&Math.abs(w)<2&&y<3?AIR:rpaBa(u,y,w,u+w+400)):AIR);if(u!==5&&u!==-5)p(u,4,w,(w&1)?BASALT:BXCO+3)}p(0,3,2,LANTERN);p.chest(3,1,0,0,2);for(let i=0;i<3;i++)p.box(-44+i,-2+i,-3,-44+i,-2+i,3,BASALT);
  // 周圍的人工小島和水道
  const L=[[-86,-34,-50,-8],[-86,2,-50,34],[-78,-72,-44,-44],[-34,-74,-6,-44],[4,-72,38,-44],[-78,44,-46,72],[-36,44,0,74],[10,44,40,70],[50,-30,74,4],[50,14,76,40]];L.forEach(([a,b,c,d],i)=>{isl(a,b,c,d,i+3);if(i%3!==2)W(a+4,b+4,c-4,d-4,2+(i%2),1,3);else p.box(a+8,1,b+8,c-8,1,d-8,BASALT);for(let k=0;k<4;k++)rpaPalm(p,Math.round(a+6+hash(i,k,1)*(c-a-12)),Math.round(b+6+hash(i,k,2)*(d-b-12)),8+k)});
  // 退潮時可以踩的石頭
  for(let u=-50;u<=-40;u++)if(u%2===0)p.box(u,-3,-1,u,-1,1,BASALT);p.box(-52,0,-8,-48,0,2,COBBLE);p.box(-52,-3,-8,-48,-1,2,STONE);p.box(-44,0,-1,-41,0,1,COBBLE);p.box(-47,0,-1,-45,0,1,BASALT);
  for(const[a,c]of[[-92,-20],[-92,18],[46,-50],[44,46],[-40,40]])for(let i=0;i<7;i++){const u=a+Math.round((hash(a,i,c)-.5)*9),w=c+Math.round((hash(c,i,a)-.5)*9);if(rpaZm(m.u+u,m.w+w)===0){p.box(u,-3,w,u,1,w,LOG);for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++)p(u+x,2,w+z,LEAVES);p(u,3,w,LEAVES)}}
  // 獨木舟和入口小棧道
  for(let a=-4;a<=4;a++){p(-46,-1,16+a,BXWD+9);p(-46,0,16+a,Math.abs(a)===4?BXWD+9:null)}p.box(-49,0,12,-49,0,20,BXWD+1);p.box(-48,0,14,-47,0,14,BXWD+1);p.box(-48,0,18,-47,0,18,BXWD+1);p.chest(-68,1,-20,1,1)}

/* 石幣：圓盤中間有洞；r=1 直徑 3、r=2 直徑 4（最大的實物 3.6 公尺） */
function rpaRai(p,u,w,r,d){const P=(a,y)=>d?p(u,y,w+a,CALCITE):p(u+a,y,w,CALCITE);if(r===0){P(0,1);return}if(r===1){for(let a=-1;a<=1;a++)for(let y=1;y<=3;y++)if(a||y!==2)P(a,y);return}for(let a=0;a<4;a++)for(let y=1;y<=4;y++){const c=(a===0||a===3)&&(y===1||y===4),h=(a===1||a===2)&&(y===2||y===3);if(!c&&!h)P(a-1,y)}}
/* 雅浦的大屋：石砌平台、往外伸的尖屋頂（尺寸是估的） */
function rpaFal(p,U,W,L,D,H){for(let u=-L-4;u<=L+4;u++)for(let w=-D-3;w<=D+3;w++){const e=Math.abs(u)===L+4||Math.abs(w)===D+3;p(U+u,1,W+w,e?COBBLE:hash(u,1,w)<.4?STONE:COBBLE)}for(let i=0;i<3;i++)p.box(U-2,0,W+D+4,U+2,0,W+D+4,COBBLE);for(let u=-L;u<=L;u+=4)for(const s of[-1,1])p.box(U+u,2,W+s*D,U+u,5,W+s*D,LOG);for(let u=-L-3;u<=L+3;u++){const q=Math.abs(u)>L?Math.abs(u)-L:0;for(let w=-D-2;w<=D+2;w++){const y=5+Math.round((D+2-Math.abs(w))*(H/(D+2)));if(q>0&&y<5+H-(4-q)*3)continue;p(U+u,y,W+w,BXWD+1);p(U+u,y-1,W+w,BXWD+1);if(Math.abs(u)===L&&Math.abs(w)<D)for(let v=7;v<y-1;v++)p(U+u,v,W+w,(v+w)&1?BXWD+9:BXWD+1)}}for(const s of[-1,1])p.box(U-L+1,2,W+s*(D-1),U+L-1,2,W+s*(D-1),BXWD+9);p(U,5,W,LANTERN)}
function rpaYap(p,m){for(let u=-62;u<=62;u++)for(let w=-56;w<=70;w++)if(Math.hypot(u,w)<72&&rpaZm(m.u+u,m.w+w)===4){const s=Math.abs(u-Math.round(5*Math.sin(w/14)))<2||Math.abs(w-4)<2&&u<34;p(u,0,w,s?COBBLE:GRASS)}
  rpaFal(p,-28,-14,11,5,9);rpaFal(p,28,24,8,4,8);rpaFal(p,30,-26,7,4,7);
  // 石幣銀行：沿著路邊排開
  for(let i=0;i<9;i++)rpaRai(p,-46+i*5,1,i%4===0?1:i%3===1?0:1,0);for(let i=0;i<7;i++)rpaRai(p,-46+i*6,8,i%3===2?0:1,0);rpaRai(p,12,-6,2,1);rpaRai(p,12,12,1,1);rpaRai(p,20,-14,1,0);rpaRai(p,20,36,1,0);rpaRai(p,-12,-24,1,1);p.box(15,1,-5,15,1,-5,STONE);
  // 海邊的獨木舟
  let n=20;while(rpaZm(m.u,m.w+n)===4&&n<100)n++;if(n<80){const z=Math.min(n+3,78);for(let a=-6;a<=6;a++){const e=Math.abs(a)>4;p(a,0,z,e?BXWD+9:null);p(a,-1,z,BXWD+9);p(a,1,z,Math.abs(a)===6?BXCO+4:null)}p.box(-4,0,z-4,4,0,z-4,BXWD+1);p.box(-2,1,z-3,-2,1,z,BXWD+1);p.box(2,1,z-3,2,1,z,BXWD+1);p.box(0,1,z,0,10,z,BXWD+1);for(let y=3;y<=10;y++)p.box(1,y,z,Math.max(1,(11-y)*.7|0),y,z,BXCO+6)}
  for(const[a,c]of[[-52,-24],[-46,-32],[-6,-36],[8,-44],[48,2],[50,14],[-50,34],[-10,34],[14,46],[-34,44],[44,42]])rpaPalm(p,a,c,10);for(const[a,c]of[[-54,14],[8,30],[-20,-34],[46,-14]])rpaBr((u,y,w,k)=>p(u,y,w,k),a,0,c,6,4,LOG,LEAVES);p.chest(-24,2,-14,0,2);p.chest(28,2,24,4,1)}

/* ---- 博內吉沉船 ---- 船頭在沙灘邊的淺水，船尾沉到深處；船長約 140 公尺是估的 */
function rpaWre(p,m){const R=(u,y,w)=>{const q=hash(u,y,w);return q<.1?CORAL+(hash(u,y+1,w)*3|0):q<.42?TERRA:q<.66?BXCO+12:q<.86?BXCO+2:MOSSY},L=140,z0=-14,sl=.235;
  // 沿著船身的座標：a 是離船頭多遠、c 是左右、y 是離船底多高；整艘船往左傾
  const S=(a,c,y,k)=>{if(k==null)return;const g=.32,C=c*Math.cos(g)-y*Math.sin(g)*.55,Y=y*Math.cos(g)+c*Math.sin(g),X=Math.round(C),W=Math.round(z0-a),V=Math.round(-2-a*sl+Y-3);if(V>1&&a>14)return;p(X,V,W,k)};
  for(let a=0;a<=L;a+=.7){const b=a<26?1+8*Math.sqrt(a/26):a>124?9-(a-124)*.35:9,H=a<18?12:10;for(let y=0;y<=H;y+=.7){const w=y<3?b*(.55+y*.15):b;for(const s of[-1,1])if(!(hash(a/6|0,y/3|0,s)<.17))S(a,s*w,y,R(a|0,y|0,s+3))}for(let c=-b;c<=b;c+=.8){S(a,c,0,R(a|0,9,c|0));const hold=(a>30&&a<52||a>58&&a<72||a>98&&a<118)&&Math.abs(c)<5.5;if(!hold&&hash(a|0,8,c|0)>.1)S(a,c,H,R(a|0,8,c|0))}if([28,55,75,97,120].some(q=>Math.abs(a-q)<.4))for(let c=-b;c<=b;c+=.8)for(let y=0;y<=H;y+=.8)if(!(Math.abs(c)<2.5&&y>2&&y<8))S(a,c,y,R(a|0,y|0,7))}
  // 船橋、煙囪、桅杆
  for(let a=76;a<=94;a+=.8)for(let c=-7;c<=7;c+=.8)for(let y=10;y<=17;y+=.8){const e=a<77||a>93.2||Math.abs(c)>6.2||y>16.2;if(e&&!(y>11.5&&y<14.5&&hash(a|0,1,c|0)<.5))S(a,c,y,R(a|0,y|0,c+20|0))}for(let y=17;y<=24;y+=.7)for(let g=0;g<6.28;g+=.35)S(85+Math.cos(g)*2.4,Math.sin(g)*2.4,y,R(y|0,g*9|0,2));for(const q of[45,108])for(let y=10;y<=26;y+=.6)S(q,0,y,BXCO+12);
  // 珊瑚與海扇
  for(let i=0;i<170;i++){const a=hash(i,1,9)*L,c=(hash(i,2,9)-.5)*26,X=Math.round(c),W=Math.round(z0-a),g=rpaBm(m.u+X,m.w+W,0)-RPAH;if(rpaZm(m.u+X,m.w+W)===0&&g<-3){p(X,g,W,CORAL+(i%3));p(X,g+1,W,CFAN+((i>>2)%3))}}
  // 沙灘：椰子樹、草棚、停車的小路
  let e=0;while(rpaZm(m.u,m.w+e)!==5&&e<40)e++;for(const[a,c]of[[-24,8],[-14,14],[-34,16],[16,10],[28,16],[38,8],[22,24]])rpaPalm(p,a,e+c,10+(a&3));for(const x of[-6,2])for(const z of[8,13])p.box(x,1,e+z,x,3,e+z,BXWD+9);for(let i=0;i<4;i++)p.box(-8+i,4+i,e+6+i,4-i,4+i,e+15-i,BXWD+1);p.box(-5,1,e+13,1,1,e+13,BXWD+9);p.box(-3,1,e+10,-1,1,e+10,DTAB);p.chest(1,1,e+9,0,1);
  // 船頭艙裡的寶箱
  {const W=z0-10,g=rpaBm(m.u+13,m.w+W,0)-RPAH;p.box(12,g,W-1,14,g,W+1,SAND);p.box(12,g+1,W-1,14,g+2,W+1,WATER);p.chest(13,g+1,W,5,2)}}

/* ---- 出發的沙洲 ---- */
const RPABM={jell:rpaJel,nanm:rpaNan,yapm:rpaYap,wrec:rpaWre};let rpaMt=0;
const rpaTm=thmAdd({k:'pacific2',real:1,H:128,n:'真實比例・帛琉與南太平洋群島',sn:'獨木舟航海圖',d:'1 格就是 1 公尺：460 公尺長的水母湖、南馬都爾的玄武岩王陵、比人還高的雅浦石幣，還有斜躺在海裡的沉船（距離縮短了）',in:'海水清到看得見底下的珊瑚',R:900,G:RPAH,sp:[0,0,.5,.1],fr:[7,6],fb:BXCO+8,pad:5,col:rpaColm,trees:rpaTrm,
 marks:[{k:'jell',n:'洛克群島・水母湖',h:'帛琉｜走過山脊上的小徑，到浮台看黃金水母',u:-440,w:-222,r:40,br:150,nf:1,lod:2,a:[0,38]},{k:'nanm',n:'南馬都爾',h:'密克羅尼西亞波納佩｜蓋在珊瑚礁上的石城，王陵外牆高 7.5 公尺',u:390,w:-360,r:92,br:112,nf:1,lod:2,a:[-52,-6]},{k:'yapm',n:'雅浦石幣村',h:'密克羅尼西亞雅浦｜路邊排著中間有洞的大石幣，最大的直徑將近 4 公尺',u:420,w:380,r:66,br:84,nf:1,lod:2,a:[0,-6]},{k:'wrec',n:'博內吉沉船礁',h:'所羅門群島｜從沙灘下水，沿著長滿珊瑚的船身往深處游；這是二戰沉船，請安靜參觀',u:-380,w:474,r:46,br:160,nf:1,lod:2,a:[8,18]}],
 zone:(u,w)=>['太平洋','洛克群島','水母湖','波納佩','雅浦','瓜達康納爾','沙洲'][rpaZm(u,w)],loot:rpaLoot,onStamp(n,N){if(n===N)achieve('rpami')},
 // 湖裡慢慢漂的水母光點
 tick(dt,u,w){if((rpaMt-=dt)>0)return;rpaMt=.25;if(rpaLk(u,w)>12)return;const n=Math.floor(performance.now()/250);for(let i=0;i<4;i++){const a=u+(hash(i,n,1)-.5)*30,c=w+(hash(i,n,2)-.5)*30;if(rpaLk(a,c)<-8)glowBurst(THX+a,RPAH-1-hash(i,n,3)*8,rpaTm.Z+c,0xffb84a,2,.25)}},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},E=(c,x,y,a,b)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()};R('#8cd4f4',0,0,120,34);R('#2c9cc0',0,34,120,38);R('#48c0d0',0,34,120,8);for(const[x,r]of[[20,15],[48,10],[70,13]]){E('#3c7c40',x,28,r,r*.8);R('#a8a890',x-r*.7,33,r*1.4,3)}E('#e8e4d4',98,34,15,15);E('#48c0d0',98,34,4,4);for(const[x,y]of[[18,52],[34,62],[52,50],[66,64],[84,58]]){E('#f8b040',x,y,5,4);R('#f8d080',x-3,y+3,1,5);R('#f8d080',x+2,y+3,1,5)}}});
for(const m of rpaTm.marks)m.build=p=>RPABM[m.k](p,m);
ACHV.push(['rpami','石幣與水母','到過帛琉與南太平洋群島的每個地標']);

/* ==================== 玻里尼西亞與斐濟 ==================== */
const RPAIL=[[-420,-420,240,1],[400,-380,240,2],[-400,400,225,3],[400,390,215,4],[0,0,58,5]];
/* 到海岸的距離：正的在陸地上 */
const rpaCo=(u,w,[x,c,R])=>{const a=Math.atan2(w-c,u-x);return R*(1+.05*Math.sin(a*3+x)+.035*Math.sin(a*7+c))-Math.hypot(u-x,w-c)};
const rpaMo=(u,w)=>{const d=Math.hypot(u+420,w+420),a=Math.atan2(w+420,u+420);return Math.min(16-Math.abs(d-418-6*Math.sin(a*9)),70*(Math.sin(a*6+1.2)-.25))};
/* 0 海 1 波拉波拉 2 大溪地 3 斐濟 4 東加 5 出發的沙洲 6 環礁上的小島 */
function rpaZp(u,w){for(const I of RPAIL)if(rpaCo(u,w,I)>0)return I[3];return rpaMo(u,w)>0&&Math.hypot(u,w)>80?6:0}
function rpaHp(u,w,z=rpaZp(u,w)){if(!z||z===6)return 0;const I=RPAIL[z-1],l=rpaCo(u,w,I);if(z===5)return 0;if(z===1){const r=Math.sin(Math.atan2(w+470,u+470)*9)*.5+.5,t=Math.hypot((u+470)*.8+(w+470)*.3,(w+470)*1.5),t2=Math.hypot(u+540,(w+400)*1.2);return Math.max(0,Math.round(92*Math.pow(rpaSm((l-34)/190),1.25)*(.78+.22*r)+148*Math.pow(rpaSm((66-t)/52),.8)+62*rpaSm((44-t2)/40)))}
  let k=1;for(const m of rpaTp.marks)k=Math.min(k,(Math.hypot(u-m.u,w-m.w)-m.r-4)/60);k=rpaSm(k)*rpaSm((l-26)/70);if(z===2)return Math.max(0,Math.round(k*(6+118*rpaSm((-400-w)/130)*(.72+.28*Math.sin(u/17+Math.sin(w/40)*2)))));if(z===3)return Math.max(0,Math.round(k*(18+44*rpaSm((w-430)/120)+9*Math.sin(u/33)*Math.sin(w/27))));return Math.round(k*(4+2*Math.sin(u/41)*Math.sin(w/37)))}
function rpaColp(u,w,set){set(0,BEDROCK);const G=RPAG,z=rpaZp(u,w);if(!z){const d=Math.hypot(u+420,w+420),a=Math.atan2(w+420,u+420);let l=-99;for(const I of RPAIL)l=Math.max(l,rpaCo(u,w,I));l=Math.max(l,rpaMo(u,w));const lag=d<418+6*Math.sin(a*9),b=lag?G-2-Math.min(2,-l*.12|0):Math.max(2,G-2-Math.floor(-l*.09)),q=hash(u>>1,1,w>>1);for(let y=1;y<b;y++)set(y,STONE);set(b,!lag&&b<G-3&&q<.18||lag&&q<.03?CORAL+(hash(u>>1,2,w>>1)*3|0):SAND);for(let y=b+1;y<G;y++)set(y,WATER);if(!lag&&b<G-3&&hash(u,3,w)<.06)set(b+1,CFAN+(hash(u,4,w)*3|0));return}
  const h=rpaHp(u,w,z),bch=z>4||rpaCo(u,w,RPAIL[z-1])<13;for(let y=1;y<G;y++)set(y,y>G-3?(bch?SAND:DIRT):STONE);const cl=z===1&&(h>105||Math.abs(rpaHp(u+1,w,z)-h)>3);for(let y=0;y<=h;y++)set(G+y,y===h?(cl?(hash(u>>1,y>>1,w>>1)<.45?MOSS:STONE):bch&&h<2?SAND:GRASS):y>h-3&&!cl?DIRT:hash(u,y>>1,w)<.25?BASALT:STONE)}
function rpaTrp(u,w,put){const r=hash(u,11,w);if(r>.03&&r<.95)return;const z=rpaZp(u,w);if(!z||rpaAt(rpaTp,u,w,4)||z===5&&Math.hypot(u,w)<16)return;const h=rpaHp(u,w,z),Y=RPAG+h;if(h>105||z===1&&Math.abs(rpaHp(u+1,w,z)-h)>3)return;if(r<(z>4?.014:h<3?.011:.002))rpaPalm(put,u,w,8+(r*600|0),Y);else if(r<.03&&h>2)rpaBr(put,u,Y,w,5+(r*200|0)%4,r<.016?4:3,LOG,LEAVES);else if(r>.95&&z<5&&h>0)put(u,Y+1,w,r>.985?(r>.992?FLOWER_R:FLOWER_B):FERN)}

/* 茅草屋：方形木牆、很陡的四坡草頂。W、D 是半寬，H 是屋頂高，f 是門朝的方向 0 北 1 東 2 南 3 西；y0 是地板高 */
function rpaBu(p,U,W,a,b,h,H,f,wk,rk,y0=0){for(let u=-a;u<=a;u++)for(let w=-b;w<=b;w++){p(U+u,y0,W+w,BXWD+1);const e=Math.abs(u)===a||Math.abs(w)===b,c=Math.abs(u)===a&&Math.abs(w)===b,dr=f===0&&w===-b&&u===0||f===2&&w===b&&u===0||f===1&&u===a&&w===0||f===3&&u===-a&&w===0;for(let y=1;y<=h;y++)p(U+u,y0+y,W+w,!e||dr&&y<3?AIR:c?LOG:typeof wk==='function'?wk(u,y,w):wk)}for(let u=-a-2;u<=a+2;u++)for(let w=-b-2;w<=b+2;w++){const g=(u,w)=>{const i=Math.min(a+2-Math.abs(u),b+2-Math.abs(w));return i<0?-1:Math.min(H,Math.round(i*H/(Math.min(a,b)+2)))},y=g(u,w),q=Math.min(g(u+1,w),g(u-1,w),g(u,w+1),g(u,w-1));for(let v=Math.min(y,Math.max(0,q+1));v<=y;v++)p(U+u,y0+h+v,W+w,rk)}p(U,y0+h,W,LANTERN)}

/* ---- 波拉波拉 ---- 棧橋從岸邊彎進潟湖，兩邊是水上屋 */
function rpaBor(p,m){let s=0;while(rpaZp(m.u,m.w+s)!==1&&s>-86)s--;const cx=w=>Math.round(w<-10?0:26*rpaSm((w+10)/70));const post=(u,w)=>{for(let y=-4;y<0;y++)p(u,y,w,LOG)};
  for(let w=s-3;w<=70;w++){const c=cx(w);for(let u=-1;u<=1;u++)p(c+u,1,w,BXWD+1);if(rpaMd(w,6)===0)for(const q of[-1,1]){post(c+q,w);p(c+q,0,w,LOG);p(c+q,2,w,rpaMd(w,12)?FENCE:LANTERN)}}p.box(-1,0,s-5,1,0,s-4,BXWD+1);p.box(-1,0,s-3,1,0,s-3,BXWD+1);
  const hut=(U,W,d)=>{for(const x of[-4,0,4])for(const z of[-4,0,4]){post(U+x,W+z);p(U+x,0,W+z,LOG)}p.box(U-5,1,W-5,U+5,1,W+5,BXWD+1);rpaBu(p,U,W,4,4,3,6,d>0?3:1,(u,y,w)=>y===2&&(Math.abs(w)<3&&u===d*4||Math.abs(u)<3)?GLASS:BXWD+1,BXWD+9,1);p.box(U-1,1,W-1,U+1,1,W+1,GLASS);p.box(U+d*2,2,W-3,U+d*3,2,W-2,BXCO);p(U+d*3,3,W-3,BXCO+8);
    // 往外的露台和下水的階梯
    const x0=U+d*6,x1=U+d*9;for(let x=Math.min(x0,x1);x<=Math.max(x0,x1);x++)for(let z=-4;z<=4;z++)p(x,1,W+z,BXWD+1);for(const z of[-4,4]){post(U+d*9,W+z);p(U+d*9,0,W+z,LOG);p(U+d*9,2,W+z,FENCE)}p(U+d*4,2,W,AIR);p(U+d*4,3,W,AIR);for(let i=0;i<3;i++)p.box(U+d*(10+i)-0,-i,W-1,U+d*(10+i),-i,W+1,BXWD+1);p(U+d*7,2,W-3,BXCO);p(U+d*7,2,W-2,BXCO+8)};
  let n=0;for(let w=s+16;w<=66;w+=17)for(const d of[-1,1]){const c=cx(w),U=c+d*13;if(Math.hypot(U+d*12,w+5)>m.br-1)continue;let ok=1;for(const z of[-6,0,6])for(const x of[-6,6,12])if(rpaZp(m.u+U+d*x,m.w+w+z))ok=0;if(!ok)continue;hut(U,w,d);for(let i=2;i<=8;i++)for(let z=-1;z<=0;z++)p(c+d*i,1,w+z,BXWD+1);if(n===1)p.chest(U-2,2,w+3,0,2);n++}
  // 橋尾的涼亭
  const c=cx(70);for(let u=-7;u<=7;u++)for(let w=68;w<=80;w++)p(c+u,1,w,BXWD+1);for(const x of[-6,6])for(const z of[69,79]){p.box(c+x,-4,z,c+x,5,z,LOG)}for(let i=0;i<=5;i++)p.box(c-8+i,5+i,67+i,c+8-i,5+i,81-i,BXWD+9);p.box(c-4,2,76,c+4,2,76,BXWD+9);p(c,4,74,LANTERN);p.chest(c+5,2,72,3,1);
  // 有外伸浮木的獨木舟、水裡的珊瑚
  for(const[x,z]of[[-52,30],[-46,-20]]){for(let a=-4;a<=4;a++){p(x,-1,z+a,BXWD+9);p(x,0,z+a,Math.abs(a)>2?BXWD+9:null);p(x-4,-1,z+a,Math.abs(a)<4?BXWD+1:null)}for(const a of[-2,2])p.box(x-3,0,z+a,x,0,z+a,BXWD+1)}
  for(const[x,z]of[[0,-64],[-10,s-8],[10,s-9],[-22,s-12],[22,s-14]])if(rpaZp(m.u+x,m.w+z)===1)rpaPalm(p,x,z,9)}

/* ---- 帕皮提市場 ---- 70×50 公尺的兩層大廳，中間挑空；屋頂高度是估的 */
function rpaMkt(p,m){const A=35,B=25;for(let u=-58;u<=58;u++)for(let w=-44;w<=46;w++)if(Math.hypot(u,w)<66)p(u,0,w,Math.abs(u)<=A&&Math.abs(w)<=B?((u>>1)+(w>>1)&1?BXCO+1:SANDSTONE):w>34||w<-34||Math.abs(u)>46?(w===39||w===-39?((u&3)<2?BXCO:ROAD):ROAD):BXCO+1);
  rpaBox(p,-A,-B,A,B,12,(t,y,s,c)=>{const n=s%2?2*B:2*A,x=Math.abs(t-n/2);if(c||t%7===0)return BXCO;if(y<=5)return x<4&&y<5?AIR:t%7===1||t%7===6||y>4?BXCO+1:AIR;if(y===6||y===12)return BXCO+9;return y>7&&y<11&&t%7>1&&t%7<6?SGLASS+(t/7&1?2:0):BXCO+1});
  // 二樓：四周一圈，中間看得到一樓
  for(let u=-A+1;u<A;u++)for(let w=-B+1;w<B;w++){const hol=Math.abs(u)<18&&Math.abs(w)<11,ed=!hol&&Math.abs(u)<=18&&Math.abs(w)<=11;if(!hol){p(u,6,w,BXWD+1);if(ed)p(u,7,w,FENCE)}}
  for(const u of[-26,-18,-9,0,9,18,26])for(const w of[-18,-11,11,18]){p.box(u,1,w,u,u%18===0||Math.abs(w)>11?5:5,w,BXCO+9);if(Math.abs(w)===18||Math.abs(u)===26)p.box(u,7,w,u,13,w,BXCO+9);p(u+1,5,w,GLOW)}
  // 兩座樓梯
  for(const s of[-1,1])for(let i=0;i<6;i++){const u=s*(28-i);for(let w=-3;w<=3;w++){p.box(u,1,w,u,1+i,w,i===5?BXWD+1:SBRICK);for(let y=2+i;y<=9;y++)p(u,y,w,AIR)}}for(const s of[-1,1])for(let u=19;u<=22;u++)p.box(s*u,6,-3,s*u,6,3,BXWD+1);
  // 屋頂：紅色的雙坡，中脊是採光窗
  for(let u=-A-3;u<=A+3;u++)for(let w=-B-3;w<=B+3;w++){const d=B+3-Math.abs(w),y=12+Math.round(d*.36);p(u,y,w,Math.abs(w)<5&&Math.abs(u)<30?GLASS:TERRA);if(Math.abs(u)===A&&Math.abs(w)<B)for(let v=13;v<y;v++)p(u,v,w,rpaMd(w,5)===0?BXCO+9:BXCO+1)}for(let u=-28;u<=28;u+=7)for(let w=-4;w<=4;w++)p(u,12+Math.round((B+3-Math.abs(w))*.36),w,BXCO);
  // 一樓攤子：水果、花、魚、花布
  const St=[[MELON,PUMPKIN,BXCO+6],[FLOWER_R,FLOWER_B,FLOWER_R],[BXCO,BXCO+9,BXCO+1],[BXCO+5,BXCO+7,BXCO+10]];let n=0;for(let w=-20;w<=20;w+=5)for(let u=-15;u<=15;u+=6){if(w===0||Math.abs(u)<4&&0)continue;const t=n++%4;for(let i=0;i<4;i++){p(u+i-1,1,w,BXWD+(t&1?9:1));p(u+i-1,2,w,t===3?CARPET:t===1?St[1][i%3]:i%2?St[t][(i+n)%3]:null)}}
  for(const s of[-1,1])for(let u=-30;u<=30;u+=6)if(Math.abs(u)>3){const w=s*21;p.box(u-1,7,w,u+1,7,w,BXWD+1);p(u-1,8,w,BXCO+(rpaMd(u,5)));p(u+1,8,w,CARPET);p.box(u-1,10,s*24,u+1,10,s*24,BXCO+rpaMd(u*3,11))}
  p.chest(-32,7,18,1,2);p.chest(12,1,15,0,1);p.chest(31,7,-20,3,1);
  // 市場前的街：棕櫚、路燈、彩色小巴
  for(let u=-42;u<=42;u+=14)for(const w of[-31,31])if(u)rpaPalm(p,u,w,8);for(let u=-35;u<=35;u+=14)rpaLamp(p,u,33);const X=-28,Z=37;p.box(X,1,Z-1,X+9,1,Z+1,BXCO+3);p.box(X,2,Z-1,X+9,4,Z+1,BXCO+6);p.box(X+1,3,Z-1,X+8,3,Z+1,GLASS);p.box(X,5,Z-1,X+9,5,Z+1,BXCO+8)
}

/* ---- 斐濟村落 ---- 茅草屋圍著中間的草地，最高的是放在石台上的傳統祭屋 */
function rpaFij(p,m){for(let u=-70;u<=70;u++)for(let w=-66;w<=66;w++){const d=Math.hypot(u,w);if(d>74)continue;p(u,0,w,Math.abs(d-32)<1.6||Math.abs(d-54)<1.4||Math.abs(u)<2&&w>30||Math.abs(w)<2&&Math.abs(u)>32&&d<55?SAND:GRASS)}
  const T=[[24,40,.13],[15,62,.05]];T.forEach(([n,r,o],k)=>{for(let i=0;i<n;i++){const a=i/n*6.283+o,u=Math.round(Math.cos(a)*r*1.04),w=Math.round(Math.sin(a)*r);if(k===0&&i%2||Math.abs(u)<9&&w<0&&k===0||Math.abs(u)<7&&w>30||Math.hypot(u,w)>66)continue;const f=k?(Math.abs(u)>Math.abs(w)?(u>0?3:1):(w>0?0:2)):(Math.abs(u)>Math.abs(w)?(u>0?3:1):(w>0?0:2)),v=i%3===0?4:3;rpaBu(p,u,w,Math.abs(u)>Math.abs(w)?3:v,Math.abs(u)>Math.abs(w)?v:3,3,7,f,(a,y,c)=>(a+y+c)&1?BXWD+1:SANDSTONE,BXWD+9);if(i===4&&!k)p.chest(u+(f===3?1:-1),1,w-1,2,1)}});
  // 祭屋 bure kalou：石台、特別高的草頂，屋脊兩端有白色貝殼
  const Z=-46;for(let i=0;i<4;i++)p.box(-9+i,1+i,Z-9+i,9-i,1+i,Z+9-i,i&1?STONE:COBBLE);for(let i=0;i<4;i++)p.box(-2,1,Z+10+3-i,2,1+i,Z+10+3-i,SBRICK);p.box(-2,1,Z+7,2,4,Z+9,SBRICK);rpaBu(p,0,Z,3,3,4,17,2,(u,y,w)=>(y&1)?BXWD+9:BXWD+1,BXWD+9,4);p.box(-3,25,Z,3,25,Z,LOG);p(-4,25,Z,CALCITE);p(4,25,Z,CALCITE);p.chest(0,5,Z-2,2,2);
  // 草地上的坐墊與木碗，屋旁的芋頭田
  for(const[a,c]of[[-4,2],[-2,4],[2,4],[4,2],[0,5]])p(a,1,c,CARPET);p(0,1,0,BXWD+9);for(const[a,c]of[[-22,8],[20,-10],[-14,-20]])rpaPalm(p,a,c,10);for(let u=-14;u<=-6;u++)for(let w=60;w<=66;w++)if(Math.hypot(u,w)<68){p(u,0,w,DIRT);if((u+w)%2===0)p(u,1,w,FERN)}for(const[a,c]of[[52,-44],[-50,-46],[48,46],[-52,40]])rpaBr((u,y,w,k)=>p(u,y,w,k),a,0,c,6,4,LOG,LEAVES)}

/* ---- 東加三石門 Haʻamonga ʻa Maui ---- 高 5.2、長 5.8 公尺，兩根珊瑚石灰岩柱托著一根橫石 */
function rpaTon(p,m){for(let u=-52;u<=52;u++)for(let w=-46;w<=50;w++)if(Math.hypot(u,w)<56)p(u,0,w,Math.abs(u)<3&&Math.abs(w)>3||Math.hypot(u,w)<8&&hash(u,3,w)<.4?SAND:GRASS);const k=(u,y,w)=>hash(u,y,w)<.3?CALCITE:hash(u,y+1,w)<.4?MOSSY:STONE;for(const u of[-3,2])for(let y=1;y<=5;y++)for(let w=-2;w<=1;w++)p(u,y,w,k(u,y,w));for(let u=-3;u<=2;u++)for(let w=-1;w<=0;w++)p(u,5,w,k(u,9,w));
  // 國王靠背的大石頭
  const Z=-34;for(let u=-1;u<=1;u++)for(let y=1;y<=3;y++)if(y<3||u!==1)p(u,y,Z,k(u,y,7));for(let i=0;i<9;i++)p(-8+i*2,1,Z-5-(i%2),COBBLE);
  // 木麻黃和椰子樹，兩間東加草屋
  for(let i=0;i<34;i++){const a=i/34*6.283,r=36+(i*7)%14,u=Math.round(Math.cos(a)*r),w=Math.round(Math.sin(a)*r);if(Math.abs(u)<7||Math.abs(u)>17&&w>2&&w<34)continue;if(i%3)rpaPalm(p,u,w,8+i%4);else rpaPin(p,u,0,w,11)}rpaBu(p,-27,16,5,4,3,6,1,(u,y,w)=>(u+w)&1?BXWD+1:SANDSTONE,BXWD+9);rpaBu(p,27,16,5,4,3,6,3,(u,y,w)=>(u+w)&1?BXWD+1:SANDSTONE,BXWD+9);p.chest(-29,1,16,1,1);p.chest(5,1,Z+1,0,2);
  // 放樹皮布的木架
  for(let i=0;i<4;i++){p.box(18+i*1,1,28,18+i,2,28,i&1?BXCO+12:BXCO+4)}p.box(17,1,28,17,3,28,LOG);p.box(22,1,28,22,3,28,LOG);p.box(17,3,28,22,3,28,LOG)}

const RPABP={bora:rpaBor,pmkt:rpaMkt,fiji:rpaFij,haam:rpaTon};
const rpaTp=thmAdd({k:'pacific3',real:1,H:272,n:'真實比例・玻里尼西亞與斐濟',sn:'環礁旅行地圖',d:'1 格就是 1 公尺：潟湖上的水上屋、帕皮提的兩層大市場、斐濟的茅草村落，還有東加的三石門（距離縮短了，奧特馬努山也縮小了）',in:'天氣好的時候，看得見西北邊那座尖尖的山',R:900,G:RPAG,sp:[0,0,.7,.1],fr:[7,6],fb:BXCO+9,pad:5,col:rpaColp,trees:rpaTrp,
 marks:[{k:'bora',n:'波拉波拉水上屋',h:'法屬玻里尼西亞｜棧橋兩邊的茅草屋蓋在潟湖上，屋裡看得到水底',u:-340,w:-130,r:40,br:94,nf:1,lod:2,a:[0,-34,1]},{k:'pmkt',n:'帕皮提市場',h:'大溪地｜兩層樓的市場，一樓賣水果和花，二樓賣手工藝品',u:380,w:-260,r:66,br:76,nf:1,lod:2,a:[0,32]},{k:'fiji',n:'斐濟村落',h:'斐濟｜茅草屋圍著草地，石台上那間屋頂最高的是傳統祭屋',u:-400,w:360,r:74,br:84,nf:1,lod:2,a:[0,14]},{k:'haam',n:'東加三石門',h:'東加大島｜高 5.2 公尺的珊瑚石灰岩石門，大約是 13 世紀立起來的',u:400,w:370,r:58,br:66,nf:1,lod:2,a:[0,14]}],
 zone:(u,w)=>['太平洋','波拉波拉','大溪地','斐濟','東加大島','沙洲','環礁'][rpaZp(u,w)],loot:rpaLoot,onStamp(n,N){if(n===N)achieve('rpapo')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#8cd4f4',0,0,120,40);R('#38b8cc',0,40,120,32);R('#7ce0dc',0,40,120,8);g.fillStyle='#3c7044';g.beginPath();g.moveTo(8,40);g.lineTo(34,22);g.lineTo(42,5);g.lineTo(52,8);g.lineTo(60,24);g.lineTo(88,40);g.fill();for(const x of[12,46,80]){R('#6a4a30',x,48,26,6);R('#8a6240',x+4,43,18,5);R('#c8a878',x+4,54,18,7);R('#5a4030',x+5,61,2,7);R('#5a4030',x+19,61,2,7)}R('#c8a878',0,61,120,2)}});
for(const m of rpaTp.marks)m.build=p=>RPABP[m.k](p,m);
ACHV.push(['rpapo','環礁旅行','到過玻里尼西亞與斐濟的每個地標']);
