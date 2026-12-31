'use strict';
/* 真實比例：從珊瑚礁到深海。1 格 = 1 公尺，u 往東、w 往南。生物都照真實大小，會游動。實際尺寸／遊戲尺寸：
   deep1 陽光照得到的海（水深都照 1:1）：永嘉拉號沉船 長 109、寬 13.8、沉在 30 公尺深、最高處離水面約 14／同；巨藻 平均 30 公尺／30；
     藍鯨 確認過最長 29.9／30，小藍鯨 7～8／8；鯨鯊 最大 18.8、成年雄鯊 8～9／12；沙丁魚 約 0.2／0.2
   deep2 沒有陽光的海（水深縮短，只有海底的東西是 1:1）：「哥吉拉」黑煙囪 高 45／45，實際在約 2,000 公尺深；聖卡塔利娜海盆的鯨落 長 21／21，實際 1,240 公尺深；
     大王烏賊 全長約 12／12；抹香鯨 16／16；的里雅斯特號 長 18.14、寬 3.51、高 5.64／18、4、6；挑戰者深淵 實際約 10,900 公尺，遊戲裡 108 公尺
   景點之間的距離縮短了 */
const rdpMd=(a,n)=>((a%n)+n)%n,rdpSm=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
const rdpLoot=()=>[[GINGOT,2,7,.6],[EMERALD,3,8,.6],[BREAD,2,4,.5],[PEARL,1,3,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]];
const RDPTC=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches;
/* ---- 立體模型：一圈一圈的橢圓接成身體，鰭是薄片；顏色存在頂點上 ---- */
function rdpGeo(f){const p=[],c=[],T=(a,b,d,k)=>{for(const v of[a,b,d])p.push(v[0],v[1],v[2]);for(let i=0;i<3;i++)c.push((k>>16&255)/255,(k>>8&255)/255,(k&255)/255)};
  // rings：[z,半寬,半高,中心高,中心左右]；col(角度 0 上 .5 下, z, 第幾段)
  const G={T,loft(R,n,col){const V=R.map(([z,a,b,y=0,x=0])=>Array.from({length:n},(_,i)=>{const t=i/n*6.2832;return[Math.sin(t)*a+x,Math.cos(t)*b+y,z]}));for(let r=0;r+1<R.length;r++)for(let i=0;i<n;i++){const j=(i+1)%n,k=col(Math.min((i+.5)/n,1-(i+.5)/n)*2,(R[r][0]+R[r+1][0])/2,i);T(V[r][i],V[r][j],V[r+1][i],k);T(V[r][j],V[r+1][j],V[r+1][i],k)}},
    fin(P,k){for(let i=1;i+1<P.length;i++)T(P[0],P[i],P[i+1],k)},pair(P,k){G.fin(P,k);G.fin(P.map(([x,y,z])=>[-x,y,z]).reverse(),k)},
    box(x,y,z,w,h,d,k){const a=[x-w/2,x+w/2],b=[y-h/2,y+h/2],e=[z-d/2,z+d/2],v=(i,j,l)=>[a[i],b[j],e[l]];for(const[q,r,s,t]of[[v(0,0,1),v(1,0,1),v(1,1,1),v(0,1,1)],[v(1,0,0),v(0,0,0),v(0,1,0),v(1,1,0)],[v(1,0,1),v(1,0,0),v(1,1,0),v(1,1,1)],[v(0,0,0),v(0,0,1),v(0,1,1),v(0,1,0)],[v(0,1,1),v(1,1,1),v(1,1,0),v(0,1,0)],[v(0,0,0),v(1,0,0),v(1,0,1),v(0,0,1)]]){T(q,r,s,k);T(q,s,t,k)}}};
  f(G);return[p,c]}
function rdpBuf(f,B=new THREE.BufferGeometry()){const[p,c]=rdpGeo(f);B.setAttribute('position',new THREE.Float32BufferAttribute(p,3));B.setAttribute('color',new THREE.Float32BufferAttribute(c,3));B.computeVertexNormals();return B}
/* 材質：在顯示卡上擺動，不用每幀改模型。wag 左右擺（魚）、flk 上下擺（鯨）、flap 兩側的鰭拍動 */
const RDPU={value:0};
const RDPCM={value:new THREE.Vector3()};
function rdpMat(L,o={}){const F=x=>Number(x).toFixed(4),m=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,emissive:o.em||0});
  let s='';if(o.wag||o.flk)s+=`float rk=clamp((${F(L*.2)}-position.z)/${F(L*.7)},0.,1.);transformed.${o.wag?'x':'y'}+=sin(rT*${F(o.f)}+rA.x+position.z*${F(4/L)})*rk*rk*${F(o.wag||o.flk)};`;
  if(o.flap)s+=`transformed.y+=max(0.,abs(position.x)-${F(o.x0||0)})*${F(o.flap)}*sin(rT*${F(o.f2||o.f)}+rA.x-abs(position.x)*${F(o.lag||0)});`;
  // 成群的：rA＝(半徑,高度,起始角,角速度)，自己繞圈；rise 往上飄；sway 立在海底搖；snow 跟著鏡頭的海雪
  if(o.ring)s+='float ra=rA.z+rT*rA.w,rc=cos(ra),rs=sin(ra),rg=rA.x*(1.+.16*sin(rT*.23+rA.z*2.));transformed=vec3(rc*transformed.x-rs*transformed.z*sign(rA.w),transformed.y,rs*transformed.x+rc*transformed.z*sign(rA.w))+vec3(rc*rg,rA.y+.5*sin(rT*.7+rA.z*3.),rs*rg);';
  if(o.rise)s+=`float rq=fract(rA.w+rT*${F(o.rise)}),rl=rq*${F(o.h)};transformed*=(.35+rq*${F(o.grow||1)})*(1.-smoothstep(.75,1.,rq));transformed+=vec3(rA.x*(.3+rq*${F(o.sp)})+sin(rl*.35+rA.z)*rq*1.6,rl,rA.y*(.3+rq*${F(o.sp)})+cos(rl*.3+rA.z)*rq*1.6);`;
  if(o.sway)s+='transformed*=rA.w;transformed.x+=sin(rT*.9+rA.z)*position.y*position.y*.03;transformed+=vec3(rA.x,0.,rA.y);';
  if(o.snow)s+='transformed+=mod(rA.xyz-vec3(0.,rT*.22,0.)-rC+16.,32.)-16.;';
  m.onBeforeCompile=S=>{S.uniforms.rT=RDPU;S.uniforms.rC=RDPCM;S.vertexShader='uniform float rT;uniform vec3 rC;attribute vec4 rA;\n'+S.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+s)};m.customProgramCacheKey=()=>'rdp'+s;return m}
/* ---- 生物的模型（公尺） ---- */
const RDPG={
 // 藍鯨：長 L，頭又寬又平，背鰭很小，喉嚨有一條條的摺溝
 bwhale:L=>g=>{const k=L/30,m=v=>v.map(x=>x*k),body=[[15,.35,.12,-.2],[14.2,1.05,.45,-.25],[12.4,1.55,.95,-.2],[9.6,1.85,1.55,-.15],[6.5,2,1.95,-.1],[2.5,2,2.05,0],[-1.5,1.75,1.85,.05],[-5.5,1.25,1.4,.1],[-9,.72,.95,.1],[-12,.3,.6,.1],[-13.4,.2,.28,.1]].map(m);
  g.loft(body,14,(a,z,i)=>a>.62?(z>1.5*k?(i&1?0x8ea6b8:0x5c7890):0xa8bcc8):hash(i,z*3|0,5)<.3?0x6a88a2:a<.25?0x486682:0x54728e);
  g.pair([[1.7,-.9,7.4],[2.6,-1.3,6.2],[4.9,-1.9,3.4],[4.4,-1.8,3.5],[1.8,-1,5.4]].map(m),0x4a6884);g.pair([[0,.1,-12.6],[3.7,.15,-14.6],[3.4,.15,-15],[0,.1,-14.1]].map(m),0x44607a);g.fin([[0,1.5,-6.4],[0,2.05,-7.4],[0,1.3,-7.9]].map(m),0x44607a);for(const s of[-1,1])g.box(1.75*k*s,-.35*k,10*k,.14*k,.14*k,.2*k,0x10161c);g.box(0,.95*k,10*k,.5*k,.22*k,1*k,0x54728e)},
 // 鯨鯊 12 公尺：扁平的寬頭、背上的白點、直立的尾鰭
 wshark:g=>{const B=0x46607a,W=0xdde6ea,R=[[6,1.05,.28,0],[5.5,1.25,.5,0],[4.2,1.3,.8,0],[2.2,1.2,1,.05],[0,1,.95,.1],[-2.2,.68,.7,.15],[-4,.32,.4,.2],[-4.8,.12,.25,.25]];g.loft(R,12,(a)=>a>.6?W:B);g.fin([[0,.8,.4],[0,2,-1],[0,1.7,-1.4],[0,.85,-1.2]],B);g.fin([[0,.5,-3],[0,.95,-3.6],[0,.4,-3.7]],B);g.pair([[1.05,-.3,3],[2.9,-.7,1.2],[2.6,-.7,1],[1,-.35,1.7]],B);g.fin([[0,.3,-4.4],[0,2.1,-6.1],[0,1.7,-6],[0,.3,-5.1],[0,-.9,-5.7],[0,.05,-4.6]],B);g.box(0,-.02,6.02,1.7,.12,.06,0x202830);for(const s of[-1,1])g.box(1.2*s,.05,5.2,.1,.14,.14,0x101418);
  for(let z=5;z>-3.6;z-=.62){const i=R.findIndex(r=>r[0]<z),a=R[i-1],b=R[i],t=(a[0]-z)/(a[0]-b[0]),x=a[1]+(b[1]-a[1])*t,h=a[2]+(b[2]-a[2])*t,y=(a[3]||0)+((b[3]||0)-(a[3]||0))*t;for(let j=-2;j<=2;j++){const q=j*.42+((z*10|0)&1?.2:0);g.box(Math.sin(q)*x*.99,Math.cos(q)*h*.99+y,z,.15,.07,.15,W)}}},
 // 綠蠵龜：殼長約 1 公尺，前肢像翅膀一樣划
 turtle:g=>{g.loft([[.52,.1,.04,0],[.36,.33,.13,0],[.05,.42,.2,0],[-.28,.32,.14,0],[-.52,.06,.03,0]],8,(a,z,i)=>a>.55?0xe0d8a0:(i+(z*6|0))&1?0x5a6a34:0x74703a);g.loft([[.86,.05,.05,0],[.76,.1,.1,0],[.6,.09,.09,0],[.46,.08,.07,0]],6,()=>0x7a7c48);g.pair([[.28,-.02,.38],[.6,-.03,.34],[1,-.06,-.02],[.92,-.06,-.1],[.3,-.02,.16]],0x68703e);g.pair([[.2,-.02,-.36],[.46,-.03,-.6],[.34,-.03,-.7],[.1,-.02,-.46]],0x68703e)},
 // 鬼蝠魟：翼展 4.5 公尺
 manta:g=>{for(const[y,k]of[[.12,0x22282e],[-.1,0xd8dcdc]]){g.pair([[0,y,1],[.5,y,.95],[2.25,0,-.25],[.6,y*.5,-.8],[0,y,-.9]],k)}g.pair([[.38,.06,.95],[.62,.05,.98],[.55,.02,1.5],[.42,.02,1.45]],0x22282e);g.box(0,0,-1.6,.05,.05,1.5,0x22282e)},
 // 一般魚：L 長、H 高、W 厚；k1 背、k2 肚、k3 尾
 fish:(L,H,W,k1,k2,k3,st)=>g=>{g.loft([[L*.5,W*.1,H*.1],[L*.36,W*.4,H*.36],[L*.1,W*.5,H*.5],[-L*.15,W*.36,H*.36],[-L*.34,W*.1,H*.12]],6,(a,z)=>st&&rdpMd(Math.floor((z/L+.5)*6),2)?st:a>.55?k2:k1);g.fin([[0,0,-L*.3],[0,H*.45,-L*.52],[0,0,-L*.42],[0,-H*.45,-L*.52]],k3);g.fin([[0,H*.4,L*.18],[0,H*.72,-L*.05],[0,H*.3,-L*.22]],k3)},
 sardine:g=>{g.loft([[.1,.004,.006],[.03,.016,.024],[-.06,.005,.008]],4,a=>a>.4?0xe8f0f4:0x4a7a90);g.fin([[0,0,-.055],[0,.026,-.1],[0,-.026,-.1]],0x8ab0c0)},
 // 礁鯊、睡鯊：長 L
 shark:(L,k1,k2,tip)=>g=>{const k=L/2,m=v=>v.map(x=>x*k);g.loft([[1,.03,.03],[.8,.12,.11],[.45,.19,.2],[.05,.18,.2],[-.4,.1,.12],[-.72,.035,.05]].map(m),8,a=>a>.6?k2:k1);g.fin([[0,.17,.25],[0,.46,-.02],[0,.4,-.06],[0,.17,-.05]].map(m),tip);g.pair([[.15,-.06,.42],[.52,-.16,.08],[.46,-.16,.04],[.14,-.06,.18]].map(m),k1);g.fin([[0,.02,-.62],[0,.36,-1],[0,.05,-.82],[0,-.16,-.92]].map(m),tip);for(const s of[-1,1])g.box(.1*k*s,.03*k,.78*k,.03*k,.03*k,.03*k,0x101010)},
 // 海獅 2 公尺
 sealion:g=>{g.loft([[1,.05,.05,.1],[.86,.12,.12,.1],[.62,.13,.14,.06],[.3,.25,.26,0],[-.1,.24,.24,0],[-.55,.13,.12,0],[-.85,.05,.05,0]],8,a=>a>.6?0x7a5a3a:0x5a3e28);g.pair([[.2,-.1,.34],[.72,-.22,.02],[.62,-.22,-.08],[.2,-.1,.1]],0x3a2a1e);g.pair([[.03,0,-.78],[.26,0,-1.05],[.08,0,-1.05]],0x3a2a1e)},
 // 海獺：仰躺在水面，1.2 公尺
 otter:g=>{g.loft([[.6,.05,.05,.05],[.48,.11,.1,.05],[.3,.13,.12,0],[-.1,.17,.14,0],[-.4,.09,.08,0],[-.6,.03,.03,0]],7,(a,z)=>z>.34?0xc8b090:0x5a4028);g.pair([[.08,.12,.2],[.1,.2,.12],[.02,.17,.06]],0x4a3420)},
 // 抹香鯨 16 公尺：方形的頭佔三分之一，細細的下顎，尾幹上一排小突起
 sperm:g=>{const A=0x4c5054,D=0x3e4246;g.loft([[8,.75,1,.15],[7.7,1,1.3,.1],[5,1.25,1.55,.05],[2.6,1.35,1.5,0],[0,1.4,1.5,0],[-2.5,1.05,1.15,.05],[-5,.55,.7,.1],[-6.8,.22,.38,.12]],10,(a,z,i)=>hash(i,z*2|0,9)<.35?D:A);g.loft([[6.6,.1,.08,-1.5],[5,.17,.14,-1.55],[3.4,.3,.22,-1.45]],6,()=>0xb8b4ac);g.pair([[1.2,-.8,3],[2.3,-1.4,1.8],[1.9,-1.4,1.4],[1.1,-.8,1.9]],D);g.fin([[0,1.1,-2.3],[0,1.7,-3.2],[0,.9,-3.7]],D);for(const z of[-4,-4.7,-5.4])g.box(0,.85-(-4-z)*.2,z,.14,.22,.4,D);g.pair([[0,.1,-6.5],[2.1,.1,-7.9],[1.9,.1,-8.1],[0,.1,-7.4]],D);for(const s of[-1,1])g.box(1.3*s,-.5,3.4,.1,.16,.2,0x101010)},
 // 大王烏賊：全長 12 公尺，外套膜 2 公尺，八條腕約 2.6 公尺，兩條觸腕伸到最前面
 squid:g=>{const K=0xa84038,L=0xc86a58,E=0xd8a090;g.loft([[-6,.02,.02],[-5.4,.22,.22],[-4.4,.33,.33],[-4,.3,.3]],8,(a,z,i)=>i&1?K:L);g.pair([[.05,0,-6],[.5,0,-5.6],[.1,0,-5]],L);g.loft([[-4,.2,.2],[-3.6,.24,.22],[-3.2,.16,.16]],7,()=>K);for(const s of[-1,1])g.box(.24*s,.02,-3.62,.06,.27,.27,0x101820),g.box(.265*s,.02,-3.62,.03,.12,.12,0xf0f0e0);
  for(let i=0;i<8;i++){const t=(i+.5)/8*6.283,x=Math.sin(t),y=Math.cos(t),q=.12+.1*(i%3);g.loft([0,.65,1.3,1.95,2.6].map((d,j)=>[-3.2+d,.085-j*.019,.085-j*.019,y*(.1+q*j*.55),x*(.1+q*j*.55)]),4,(a,z)=>a>.6?L:K)}
  for(const s of[-1,1]){g.fin([[s*.06,-.1,-3.2],[s*.2,-.2,1.5],[s*.13,-.12,-3.2]],L);g.fin([[s*.2,-.2,1.5],[s*.5,-.1,5],[s*.26,-.2,1.5]],L);g.box(s*.48,-.1,5.5,.16,.08,1,E)}},
 crab:g=>{g.box(0,.06,0,.16,.06,.12,0xe8ded0);for(const s of[-1,1])for(let i=-1;i<=1;i++)g.box(s*.15,.05,i*.05,.16,.025,.02,0xd8cabc);g.box(.1,.07,.12,.05,.04,.09,0xf0e6d8);g.box(-.1,.07,.12,.05,.04,.09,0xf0e6d8)},
 // 盲鰻 0.5、獅子魚 0.25
 eel:(L,W,k)=>g=>g.loft([[L*.5,W*.3,W*.3],[L*.35,W*.5,W*.5],[0,W*.5,W*.5],[-L*.35,W*.3,W*.5],[-L*.5,W*.05,W*.4]],6,()=>k),
 snail:g=>{g.loft([[.125,.02,.018],[.09,.04,.035],[.03,.035,.034],[-.05,.012,.022],[-.125,.002,.012]],7,a=>a>.6?0xf8e8ec:0xf0ccd4);g.pair([[.035,-.01,.07],[.08,-.02,.02],[.03,-.02,.02]],0xf8dce4)},
 // 管蟲：白管子上面是紅色的羽狀鰓，大約 1.8 公尺高
 worm:g=>{g.loft([[0,.03,.03],[1.45,.035,.035]].map(([z,a,b])=>[z,a,b]),5,()=>0xf0ece0);g.loft([[1.42,.03,.03],[1.62,.085,.085],[1.8,.02,.02]],6,(a,z,i)=>i&1?0xd82830:0xb01820)},
 amphi:g=>{g.loft([[.03,.004,.006,0],[.01,.009,.013,.004],[-.03,.004,.006,-.006]],5,()=>0xf4ead8)},
 // 海參 0.2
 cuke:g=>{g.loft([[.1,.02,.02,.03],[.06,.04,.035,.035],[-.06,.04,.035,.035],[-.1,.015,.015,.03]],6,()=>0xe0a8b8);for(let i=0;i<4;i++)g.pair([[.03,.02,.06-i*.04],[.05,-.01,.06-i*.04],[.03,.02,.045-i*.04]],0xd090a4)},
 puff:g=>g.box(0,0,0,1,1,1,0x26262c),snow:g=>g.box(0,0,0,.05,.05,.05,0xc8d8e0),bub:g=>g.box(0,0,0,.1,.1,.1,0xd8f4ff)};
/* ---- 一群生物 ---- 每種一個 InstancedMesh；離玩家 far 以外就不更新也不畫 */
let rdpL=[],rdpOf=null;
function rdpMake(T){rdpDrop();rdpOf=T;const D=new THREE.Object3D();for(const d of T.life){const X=THX+d.c[0],Z=T.Z+d.c[1];let m;if(d.P){const n=d.P.length,g=rdpBuf(d.g);if(d.rev)g.rotateY(Math.PI);const a=new Float32Array(n*4);for(let i=0;i<n;i++)a[i*4]=i*1.7;g.setAttribute('rA',new THREE.InstancedBufferAttribute(a,4));m=new THREE.InstancedMesh(g,rdpMat(d.L,d.o),n);m.position.set(THX,0,T.Z)}
    else{const g=rdpBuf(d.g,new THREE.InstancedBufferGeometry()),n=RDPTC&&!d.all?d.n*.45|0:d.n,a=new Float32Array(n*4);for(let i=0;i<n;i++)a.set(d.a(i,n),i*4);g.instanceCount=n;g.setAttribute('rA',new THREE.InstancedBufferAttribute(a,4));if(d.up)g.rotateX(-Math.PI/2);m=new THREE.Mesh(g,rdpMat(d.L||1,d.o));m.position.set(X,d.y,Z)}
    m.frustumCulled=false;m.visible=false;scene.add(m);rdpL.push({d,m,X,Z,one:0})}}
function rdpDrop(){for(const q of rdpL){scene.remove(q.m);q.m.geometry.dispose();q.m.material.dispose()}rdpL=[];rdpOf=null}
const rdpV=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3(),new THREE.Matrix4()];
/* 路線 [中心u,中心w,半徑u,半徑w,高度,上下幅度,每秒幾公尺,起始角]；速度負的就反方向 */
function rdpSwim(q,t){const[x,y,z,M]=rdpV;q.d.P.forEach(([cu,cw,ru,rw,h,dh,sp,ph,k=1],i)=>{const a=ph+t*sp/((ru+rw)/2||1),s=Math.sign(sp)||1,A=Math.sin(a),C=Math.cos(a);z.set(-A*ru*s,dh*Math.cos(a*2)*2*s,C*rw*s);if(ru+rw<.1)z.set(Math.sin(ph),0,Math.cos(ph));z.normalize();x.set(0,1,0).cross(z).normalize();y.copy(z).cross(x);M.makeBasis(x,y,z);if(k!==1)M.scale(x.set(k,k,k));M.setPosition(cu+C*ru,h+dh*Math.sin(a*2),cw+A*rw);q.m.setMatrixAt(i,M)});q.m.instanceMatrix.needsUpdate=true}
/* 每一幀：水下的光和霧、生物、保持氧氣（進來就穿著潛水裝備） */
const rdpC=new THREE.Color(),rdpC2=new THREE.Color();
function rdpRun(dt,a,b){const T=thmAt();if(!T||!T.life){if(rdpOf){rdpDrop();matW.opacity=.78}return}if(rdpOf!==T)rdpMake(T);RDPU.value=(RDPU.value+Math.min(dt,.1))%3600;const c=camera.position,t=RDPU.value;
  for(const q of rdpL){if(q.d.me){q.m.visible=c.y<T.S;q.m.position.copy(c);RDPCM.value.copy(c);continue}const v=Math.hypot(c.x-q.X,c.z-q.Z)<q.d.far;q.m.visible=v;if(v&&q.d.P&&(!q.d.fix||!q.one)){rdpSwim(q,t);q.one=1}}
  const d=T.S+1-c.y;matW.opacity=d<.1?(T.dark2?.97:.78):.13;if(d<.1||b)return;// 在水下時水面幾乎透明，才看得到氣泡外面
  const n=.35+.65*daylight,k=Math.min(1,d/T.dk);rdpC.setHex(T.wc[0]).lerp(rdpC2.setHex(T.wc[1]),Math.pow(k,.7)).multiplyScalar(T.lit+(1-T.lit)*n);scene.background.copy(rdpC);scene.fog.color.copy(rdpC);scene.fog.near=T.fog[0];scene.fog.far=T.fog[1]+(T.fog[2]-T.fog[1])*k;
  if(fvG)fvG.visible=false;sun.visible=moon.visible=stars.visible=clouds.visible=false;const u=matO.uniforms;u.day.value=Math.min(u.day.value,1)*(1-k)+T.day*k;u.amb.value=u.amb.value*(1-k)+T.amb*k;u.tint.value.setRGB(...T.tn);hemi.intensity=T.hemi;hemi.color.setRGB(.75,.92,1);sunL.intensity*=1-k*T.dark2}
/* 陽光照出來的水波光紋隨深度變淡，深海裡沒有 */
{const f=tickPostFx;tickPostFx=function(dt){f(dt);const T=thmAt();if(T&&T.life)blComp.uniforms.uCs.value*=Math.max(0,1-(T.S+1-camera.position.y)/T.dk*(T.dark2?2.5:1))}}
{const sk=sky;sky=function(dt,a,b){sk(dt,a,b);rdpRun(dt,a,b)};const ck=clearKraken;clearKraken=function(){ck();rdpDrop();matW.opacity=.78}}
let rdpQ=0;
function rdpTick(dt){P.air=10;P.drownT=0;if((rdpQ-=dt)>0)return;rdpQ=1;for(const m of[...mobs])if((m.type==='jelly'||m.type==='shark'||m.type==='octopus')&&!m.tame&&!m.owned)removeMob(m)}
/* ---- 海底走道 ---- 空氣把海水撐開的氣泡走道：內部寬 5、高 4，兩邊一格高的玻璃矮牆，每 12 格一圈拱架；跨過矮牆就能游出去。c 離中線幾格、s 沿線幾格、Y 地板 */
function rdpTube(set,c,s,Y,gl){if(c>3)return;const r=rdpMd(s,12)===0;set(Y,c===3?BXCO+2:rdpMd(s,6)===3&&c===2?SEALAN:gl&&c<2&&!r?GLASS:c<2?BXCO:BXCO+1);for(let y=1;y<=4;y++)if(c<3)set(Y+y,AIR);else if(r||y===1)set(Y+y,r?BXCO+8:GLASS);if(r&&c<3)set(Y+5,BXCO+8)}
/* 觀景圓頂：半徑 R 的半球形大氣泡，四根拱架；dr 是走道接進來的方向 [du,dw]；gl 是玻璃地板 */
function rdpDome(p,R,dr,gl){for(let u=-R;u<=R;u++)for(let w=-R;w<=R;w++){const d=Math.hypot(u,w);if(d>R+.4)continue;p(u,-1,w,gl&&d<R-2?WATER:BXCO+2);p(u,0,w,d>R-1.2?BXCO+2:gl&&d<R-3?GLASS:Math.abs(d-R+2.5)<.5&&rdpMd(u+w,3)===0?SEALAN:BXCO+1);for(let y=1;y<=R;y++){const q=Math.hypot(d,y*1.12);if(q>R+.4)continue;const e=q>R-.7||Math.hypot(d,(y+1)*1.12)>R+.4||Math.hypot(d+1,y*1.12)>R+.4;p(u,y,w,e&&Math.abs(u)===Math.abs(w)?BXCO+8:e&&y===1?GLASS:AIR)}}
  for(const[a,c]of dr)for(let t=R-3;t<=R+1;t++)for(let i=-2;i<=2;i++)for(let y=1;y<=4;y++)p(a?a*t:i,y,c?c*t:i,AIR)}
/* 海面平台和底下的中心站：光柱上下、四個方向的走道 */
function rdpHub(p,S,F){const G=S+1;// p 的 y=0 是海面平台的地板
  const B=F-G;rdpDome((u,y,w,k)=>p(u,B+y,w,k),10,[[1,0],[-1,0],[0,1],[0,-1]],0);
  for(let y=B+1;y<=3;y++)for(let u=-2;u<=2;u++)for(let w=-2;w<=2;w++){const e=Math.max(Math.abs(u),Math.abs(w))===2;if(e&&(y<B+5||y>0))continue;p(u,y,w,e?(Math.abs(u)===2&&Math.abs(w)===2||rdpMd(y,8)===0?BXCO+8:GLASS):GLIFT)}
  for(let u=-12;u<=12;u++)for(let w=-12;w<=12;w++){const d=Math.hypot(u,w);if(d>12.4||Math.max(Math.abs(u),Math.abs(w))<2)continue;p(u,0,w,d>11.2?BXCO+8:(u+w)&1?BXWD+1:BXCO);if(d>11.4&&!(Math.abs(u)<3))p(u,1,w,FENCE)}
  for(const s of[-1,1])for(let i=0;i<4;i++)p.box(-2,-1-i,s*(13+i),2,-1-i,s*(13+i),BXCO+1);for(const s of[-1,1])for(const c of[-1,1]){for(let y=B-14;y<0;y++)p(s*8,y,c*8,BXCO+2);p.box(s*3,1,c*3,s*3,5,c*3,BXCO+8)}
  for(let i=0;i<4;i++)p.box(-5+i,6+i,-5+i,5-i,6+i,5-i,i===3?GLOW:BXCO+8);
  for(const[a,c]of[[5,5],[-5,5],[5,-5],[-5,-5]])p(a,B+1,c,LANTERN)}

/* ==================== deep1：陽光照得到的海 ==================== 海面在 y=59，水深都是真的 */
const RDPS1=59;
const RDPF1=31;
/* 珊瑚牆的位置：u 比這個小就是礁台 */
const rdpWl=(w,y=0)=>-187+7*Math.sin(w/23)+4*Math.sin(w/9+1)+3*Math.sin(y/5+w/13)+2*Math.sin(y/2.3+w/7);
function rdpB1(u,w){let b=22;const f=(U,W,r,h)=>{const k=rdpSm((r-Math.hypot(u-U,w-W))/45);b+=(h-b)*k};f(190,0,130,29);f(0,-190,125,29);f(0,200,140,14);return Math.round(b+(Math.abs(u)<12||Math.abs(w)<12?0:1.3*Math.sin(u/17)*Math.sin(w/21)))}
const rdpKp=(u,w)=>Math.hypot(u,w+195)<92&&hash(u>>2,31,w>>2)<.42&&hash(u,32,w)<.2;
function rdpCol1(u,w,set){set(0,BEDROCK);const S=RDPS1,au=Math.abs(u),aw=Math.abs(w),E=rdpWl(w),x=u-E;let b=rdpB1(u,w);
  if(x<22){// 珊瑚牆：上緣離水面 3～5 公尺，一路垂直往下
    const tp=S-3-Math.round(1.5+1.5*Math.sin(u/11)*Math.sin(w/13)),K=y=>{const h=hash(u>>2,y>>2,w>>2),q=hash(u,y,w);return q<.3?(q<.15?CALCITE:MOSSY):h<.2?CORAL:h<.32?CORAL+1:h<.46?CORAL+2:h<.54?BXCO+5:h<.64?BXCO+12:h<.72?BXCO+11:CALCITE};const fl=Math.max(2,b-Math.round(Math.min(6,Math.max(0,x)*.25)));for(let y=1;y<fl;y++)set(y,STONE);set(fl,SAND);for(let y=fl+1;y<=S;y++){const e=rdpWl(w,y)+(y>S-9?(y-S+9)*.7:0)-(hash(u>>2,y>>2,w>>2)<.16?3:0);set(y,y<=tp&&u<e?(u>e-3||y>=tp-1?K(y):STONE):y===tp+1&&u<e&&hash(u,3,w)<.34||y<tp&&u<e+1&&hash(u,y,w)<.3?CFAN+(hash(u,y+1,w)*3|0):WATER)}}
  else{const kz=Math.hypot(u,w+195)<100,wz=Math.hypot(u-190,w)<110;for(let y=1;y<=b;y++)set(y,y===b?(kz?(hash(u>>1,1,w>>1)<.5?STONE:hash(u>>1,2,w>>1)<.4?MOSSY:SAND):SAND):y>b-3?SAND:STONE);for(let y=b+1;y<=S;y++)set(y,WATER);const q=hash(u,3,w);
    if(kz&&rdpKp(u,w)&&aw>4&&au>4&&Math.hypot(u,w+190)>11){const t=hash(u,33,w)<.75?S:S-6-(q*9|0);for(let y=b+1;y<=t;y++)set(y,KELP)}else if(kz&&Math.hypot(u,w+195)<88&&Math.hypot(u,w+190)>4&&hash(u>>1,34,w>>1)<.3&&q<.7)set(S,KELP);
    else if(q<.012)set(b+1,CFAN+(q*250%3|0));else if(q<.02&&!kz){set(b+1,hash(u,5,w)<.5?CORAL+(q*400%3|0):MOSSY);if(wz)set(b+2,CFAN)}}
  // 十字形的走道，每 16 格一根支柱
  const L=au<=3&&aw<=192||0,M=aw<=3&&au<=192&&(u>0||u>-173);if(L||M){const c=L&&M?Math.min(au,aw):L?au:aw,s=L&&(!M||au<aw)?w:u;if(rdpMd(s,16)===8&&c<2)for(let y=b;y<RDPF1;y++)set(y,BXCO+2);rdpTube(set,c,s,RDPF1,L&&w>120)}}

/* ---- 珊瑚牆 ---- 圓頂離牆十公尺左右；補上認得出來的大型珊瑚、海綿和硨磲貝 */
const rdpWet=(p,m)=>{const q=(u,y,w,k)=>{if(Math.hypot(u,w)<10.6&&y<11&&y>-2||Math.abs(w)<=3&&u>0&&y>-1&&y<6||y>27)return;p(u,y,w,k)};return q};
function rdpReef(p,m){rdpDome(p,9,[[1,0]],0);const q=rdpWet(p,m),wl=(w,y)=>Math.round(rdpWl(m.w+w,y+RDPF1))-m.u;
  // 桌面軸孔珊瑚：從牆上往外長的平台
  for(let i=0;i<26;i++){const w=Math.round((hash(i,1,1)-.5)*92),y=Math.round(-6+hash(i,2,1)*27),r=2+(hash(i,3,1)*3|0),e=wl(w,y),k=[CORAL,BXCO+12,BXCO+5,CORAL+2,CORAL+1][i%5];for(let a=0;a<=r*2;a++)for(let c=-r;c<=r;c++)if(Math.hypot(a-r+1,c)<=r+.2)q(e+a,y,w+c,k);for(let a=0;a<2;a++)q(e+a,y-1,w,k)}
  // 腦珊瑚、桶狀海綿、海扇
  for(let i=0;i<20;i++){const w=Math.round((hash(i,4,1)-.5)*92),y=Math.round(-7+hash(i,5,1)*28),r=1.6+hash(i,6,1)*1.5,e=wl(w,y),k=i%2?SPONGE:CORAL,R=Math.ceil(r);for(let a=-R;a<=R;a++)for(let b=-R;b<=R;b++)for(let c=-R;c<=R;c++)if(Math.hypot(a,b,c)<=r)q(e+a,y+b,w+c,(a+b*2+c)%3===0?BXCO+12:k)}
  for(let i=0;i<16;i++){const w=Math.round((hash(i,7,1)-.5)*90),y=Math.round(-6+hash(i,8,1)*24),e=wl(w,y);if(i%2){for(let h=0;h<3;h++)for(let a=0;a<3;a++)for(let c=0;c<3;c++)if(a!==1||c!==1||h===0)q(e+a,y+h,w+c,BXCO+10)}else for(let a=0;a<=4;a++)for(let h=0;h<=5;h++)if(Math.hypot(a-1,h-2)<3.2&&(a+h)%2===0||a===h)q(e+1+a,y+h,w,CORAL+2)}
  p.chest(-5,1,5,1,2);p.box(-2,1,7,2,1,7,BXWD+1)}

/* ---- 永嘉拉號 ---- 長 109 公尺，向右舷傾斜，甲板朝著圓頂；這裡是 122 人的長眠地，只從外面看 */
function rdpYon(p,m){const g=1.13,X0=31,cg=Math.cos(g),sg=Math.sin(g),K=(u,y,w)=>{const h=hash(u,y,w),q=hash(u>>2,y>>2,w>>2);return h<.05?CORAL+(hash(u,y+1,w)*3|0):h<.17?MOSSY:q<.4?TERRA:q<.75?BXCO+12:BXCO+2};
  const S=(a,c,y,k)=>{const X=Math.round(X0+c*cg-y*sg),Y=Math.round(-2+6.4+c*sg+y*cg),W=Math.round(a-54.5);if(Math.hypot(X,W)<11||Y<-2)return;p(X,Y,W,k||K(X,Y,W))};
  for(let a=0;a<=109;a+=.7){const b=a<20?.6+6.3*Math.sqrt(a/20):a>94?6.9-(a-94)*.28:6.9,H=a<14?10:a>90?9:8.3;for(let y=0;y<=H;y+=.7){const w=y<2.5?b*(.6+y*.16):b;for(const s of[-1,1])S(a,s*w,y)}for(let c=-b;c<=b;c+=.8){S(a,c,0);if(!((a>22&&a<30||a>74&&a<82)&&Math.abs(c)<3))S(a,c,H)}if([14,36,60,90].some(q=>Math.abs(a-q)<.4))for(let c=-b;c<=b;c+=.8)for(let y=0;y<=H;y+=.8)S(a,c,y)}
  // 中段的客艙：兩層，窗框還在；煙囪已經塌掉，只剩底座；兩根桅杆倒在沙地上
  for(let a=34;a<=70;a+=.7)for(let c=-5.4;c<=5.4;c+=.7)for(let y=8;y<=13;y+=.7){const e=a<35||a>69.2||Math.abs(c)>4.8||Math.abs(y-10.8)<.4||y>12.5;if(!e||y>8.8&&y<10.2&&(a|0)%3===1&&Math.abs(c)>4.8||y>12.4&&hash(a|0,1,c|0)<.45)continue;S(a,c,y)}
  for(let t=0;t<6.28;t+=.4)for(let y=12;y<15;y+=.7)S(52+Math.cos(t)*1.8,Math.sin(t)*1.8,y);for(const q of[26,80])for(let y=8;y<21;y+=.6)S(q+(y-8)*.3,0,y,BXCO+12);
  for(let i=0;i<90;i++){const w=Math.round((hash(i,1,4)-.5)*112),u=Math.round(17+hash(i,2,4)*30);if(Math.hypot(u,w)<62)p(u,-1,w,i%3?CFAN+(i%3):CORAL+1)}
}
function rdpYoD(p){rdpDome(p,9,[[-1,0]],0);p.chest(-4,1,6,2,2);p.box(-1,1,-7,3,1,-7,BXWD+1)}
/* ---- 藍鯨和鯨鯊 ---- 開闊水域，玻璃地板 */
function rdpWha(p,m){rdpDome(p,11,[[0,-1]],1);for(const s of[-1,1])p.box(s*8,1,-2,s*8,1,2,BXWD+1);p.chest(-6,1,6,1,2)}
/* ---- 巨藻森林 ---- 藻身在 rdpCol1 裡種，這裡只有圓頂和岩石 */
function rdpKel(p,m){rdpDome(p,9,[[0,1]],0);for(let i=0;i<30;i++){const a=hash(i,1,6)*6.28,r=14+hash(i,2,6)*34,U=Math.round(Math.cos(a)*r),W=Math.round(Math.sin(a)*r),R=1+hash(i,3,6)*2;if(Math.abs(U)<7)continue;for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++)for(let y=0;y<=2;y++)if(Math.hypot(x,y*1.3,z)<=R)p(U+x,y-1,W+z,hash(x+U,y,z+W)<.3?BXCO+10:hash(x+U,y,z+W)<.5?BXCO+5:STONE)}p.box(-6,1,-5,-6,1,-2,BXWD+1);p.chest(5,1,-5,3,2)}
const RDPB1={reef:rdpReef,yong:rdpYoD,whal:rdpWha,kelp:rdpKel};
const rdpSch=(R0,R1,H,sp)=>(i,n)=>{const r=R0+(R1-R0)*Math.sqrt(hash(i,1,9));return[r,(hash(i,2,9)-.5)*H*Math.sqrt(Math.max(.1,1-Math.pow((r-R0)/(R1-R0+.1),2)*.7)),hash(i,3,9)*6.283,sp*(.8+.4*hash(i,4,9))/Math.max(1.5,r)]};
const rdpT1=thmAdd({k:'deep1',real:1,H:80,S:RDPS1,n:'真實比例・陽光照得到的海',sn:'潛水日誌',d:'1 格就是 1 公尺：走在海底的氣泡走道裡，看珊瑚牆、沉船、巨藻森林，還有 30 公尺長的藍鯨從頭上游過（進來就穿著潛水裝備，跨過矮牆就能游出去，不會溺水）',in:'站進中間的光柱、蹲下，就會降到海底；站著不動會升回海面',R:420,G:60,sp:[0,8,0,.1],fr:[8,2],fb:BXCO+8,pad:0,col:rdpCol1,
 dk:40,wc:[0x3cb4d8,0x0e5c90],lit:0,fog:[14,84,92],day:.95,amb:.62,tn:[.72,.94,1.06],hemi:.95,dark2:.5,
 marks:[{k:'reef',n:'大堡礁珊瑚牆',h:'西邊｜珊瑚牆從海面下幾公尺一路直落到海底，海龜就在旁邊',u:-168,w:0,r:12,br:58,nf:1,lod:2,g:RDPF1,a:[3,0,1]},{k:'yong',n:'永嘉拉號沉船',h:'東邊｜1911 年沉沒的郵輪，長 109 公尺；沙丁魚群在上面繞圈',u:178,w:0,r:12,br:14,nf:1,lod:2,g:RDPF1,a:[-3,0,1]},{k:'whal',n:'藍鯨與鯨鯊',h:'南邊｜30 公尺長的藍鯨媽媽帶著 8 公尺的孩子',u:0,w:190,r:14,br:20,nf:1,lod:2,g:RDPF1,a:[0,-3,1]},{k:'kelp',n:'巨藻森林',h:'北邊｜三十公尺高的海藻從海底長到海面，海獅在裡面穿梭',u:0,w:-190,r:12,br:54,nf:1,lod:2,g:RDPF1,a:[0,3,1]}],
 zone:(u,w)=>u<-120?'珊瑚牆':u>90?'沉船海域':w>90?'開闊的大海':w<-90?'巨藻森林':'海中觀測站',loot:rdpLoot,onStamp(n,N){if(n===N)achieve('rdpd1')},tick:rdpTick,
 life:[
  {g:RDPG.bwhale(30),L:30,o:{flk:2.2,f:.75,flap:.05,x0:1.8},c:[0,190],far:150,P:[[0,190,44,36,46,1.2,2.4,0]]},{g:RDPG.bwhale(8),L:8,o:{flk:.7,f:1.5,flap:.06,x0:.5},c:[0,190],far:150,P:[[0,190,37,29,43,1,1.95,-.12]]},
  {g:RDPG.wshark,L:12,o:{wag:.9,f:1.2},c:[0,215],far:130,P:[[0,232,34,14,30,2,1.3,2]]},{g:RDPG.manta,L:3,o:{flap:.3,x0:.5,f:1.6,lag:.9},c:[30,200],far:120,P:[[38,200,16,20,33,3,1.6,0],[42,196,18,17,27,2,1.5,2.4],[-38,206,15,18,35,3,-1.5,1]]},
  {g:RDPG.turtle,L:1.4,o:{flap:.5,x0:.25,f:2.2,lag:1.2},c:[-168,0],far:100,P:[[-164,16,8,9,37,2,.7,0],[-162,-17,7,8,34,2,-.6,1],[-168,24,5,11,44,1.5,.6,3],[-158,14,12,5,41,2,.65,2],[-168,-26,6,9,40,2,.7,4.4]]},
  {g:RDPG.shark(1.6,0x7a8288,0xd8dcdc,0x2a2e32),L:1.6,o:{wag:.22,f:5},c:[-165,0],far:100,P:[[-160,20,14,10,31,2,1.3,0],[-160,-22,13,11,36,2,-1.2,2],[-158,0,17,24,43,2,1.4,4]]},
  {g:RDPG.fish(1.8,.8,.5,0x3a7a8a,0x5aa090,0x2a6a90),L:1.8,o:{wag:.14,f:3},c:[-168,0],far:90,P:[[-168,14,7,5,33,1,.5,0],[-166,-14,6,5,38,1,-.5,2]]},
  {g:RDPG.fish(.22,.12,.05,0xf07820,0xf08a30,0xf8f0e0,0xf8f8f0),L:.22,o:{wag:.03,f:9},c:[-168,0],far:45,P:Array.from({length:14},(_,i)=>[-176.6+(i%3)*.5,-6.5+i*.95,.5,.4,32.5+(i%4)*.7,.15,i&1?.3:-.3,i])},
  {g:RDPG.fish(.3,.18,.07,0x3a68d8,0xf0c830,0xf0c830),y:42,c:[-172,14],far:75,n:170,o:{ring:1},a:rdpSch(1,8,13,.9)},{g:RDPG.fish(.35,.22,.08,0xe86a90,0x58c0a8,0xf0b040),y:36,c:[-171,-15],far:75,n:130,o:{ring:1},a:rdpSch(1,7,10,-.8)},
  {g:RDPG.sardine,y:51,c:[194,-14],far:95,n:900,o:{ring:1},a:rdpSch(1.5,7.5,7,1.7)},{g:RDPG.sardine,y:38,c:[186,20],far:95,n:900,o:{ring:1},a:rdpSch(1.2,5.5,8,-1.6)},
  {g:RDPG.fish(1.1,.45,.2,0x8a9aa4,0xd8e0e4,0x5a6a74),L:1.1,o:{wag:.12,f:6},c:[190,0],far:95,P:Array.from({length:9},(_,i)=>[190,-2,17+i%3*2,24+i%4*2,49+(i%3)*1.5,1,2.2,i*.22])},{g:RDPG.fish(2.2,.9,.8,0x5a5a4a,0x8a8a70,0x4a4a3c),L:2.2,o:{wag:.12,f:2},c:[184,0],far:80,P:[[189,-22,4,9,31.6,.3,.35,0],[190,26,3,7,33,.4,-.3,2]]},
  {g:RDPG.sealion,L:2,o:{flap:.5,x0:.2,f:3,flk:.2},c:[0,-190],far:95,P:[[0,-190,14,13,38,5,2.6,0],[0,-190,17,15,43,6,-2.8,1],[4,-194,13,16,36,4,2.4,3],[-3,-188,20,18,46,5,2.7,4.6]]},{g:RDPG.otter,L:1.2,o:{flk:.04,f:1},c:[0,-190],far:95,P:[[5,-178,.6,.6,59.75,.03,.1,0],[7,-179,.5,.5,59.75,.03,-.1,2],[-9,-199,.6,.6,59.75,.03,.1,4]]},
  {g:RDPG.fish(.3,.17,.07,0xf07018,0xf08828,0xf07018),L:.3,o:{wag:.04,f:7},c:[0,-190],far:60,P:Array.from({length:16},(_,i)=>[Math.cos(i*.9)*13,-190+Math.sin(i*.9)*13,1.6,1.2,32+(i%6)*1.3,.3,i&1?.4:-.4,i])},{g:RDPG.fish(.35,.13,.06,0x5a7088,0x90a4b4,0x4a6078),y:44,c:[13,-201],far:75,n:150,o:{ring:1},a:rdpSch(2,8,9,1)}],
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},E=(c,x,y,a,b,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fill()};const q=g.createLinearGradient(0,0,0,72);q.addColorStop(0,'#58c8e4');q.addColorStop(1,'#0c4a7c');g.fillStyle=q;g.fillRect(0,0,120,72);E('#4a6c8a',62,26,36,8,-.06);E('#9cb4c4',66,30,28,4,-.06);g.fillStyle='#44607c';g.beginPath();g.moveTo(28,29);g.lineTo(12,20);g.lineTo(18,29);g.lineTo(11,36);g.fill();R('#101820',90,25,2,2);E('#4a6c8a',84,44,11,3);for(const[c,x,h]of[['#e87aa0',4,16],['#f0a040',14,11],['#a060c8',22,18],['#e8d050',100,12],['#e87aa0',108,19],['#50b890',90,8]])R(c,x,72-h,9,h);for(let i=0;i<14;i++)R('#d8f0f8',34+i*4,54+(i*7%9),3,1)}});
for(const m of rdpT1.marks)m.build=p=>RDPB1[m.k](p,m);
rdpT1.all.push({k:'_y',u:178,w:0,r:12,br:70,nf:1,g:RDPF1,T:rdpT1,done:0,build:rdpYon},{k:'_h',u:0,w:0,r:14,br:17,nf:1,g:60,T:rdpT1,done:0,build:p=>rdpHub(p,RDPS1,RDPF1)});
ACHV.push(['rdpd1','潛水日誌','到過陽光照得到的海裡每個地方']);

/* ==================== deep2：沒有陽光的海 ==================== 水深縮短：海面 y=112，一般海底 76 公尺、海溝底 108 公尺 */
const RDPS2=112;
const RDPF2=38;
const RDPF3=6;
/* 海底高度；海溝在北邊，兩側是陡壁，溝底是平的 */
function rdpB2(u,w){const e=6*Math.sin(u/31)+3*Math.sin(u/11+1),t=Math.min((-124-w+e)/36,(w+306+e)/34),n=Math.abs(u)<14||Math.abs(w)<8?0:1.5*Math.sin(u/19)*Math.sin(w/23);if(t<=0){const v=rdpSm((70-Math.hypot(u-195,w))/40);return Math.round(36+n+(Math.abs(w)>10||u>184?v*1.5*Math.sin(u/5)*Math.sin(w/6):0))}return t>=1?4:Math.round(36+n-32*t+(t<.95?2*Math.sin(u/7+w/5):0))}
function rdpCol2(u,w,set){set(0,BEDROCK);const S=RDPS2,au=Math.abs(u),aw=Math.abs(w),b=Math.max(3,rdpB2(u,w)),v=Math.hypot(u-195,w)<62,wall=b>5&&b<34,q=hash(u,3,w);for(let y=1;y<=b;y++)set(y,v||wall?(hash(u>>1,y>>1,w>>1)<.4?BASALT:hash(u>>1,y,w>>1)<.3?BXCO+3:BXCO+2):y>b-3?SAND:STONE);for(let y=b+1;y<=S;y++)set(y,WATER);
  if(!v&&!wall&&q<.004&&au>5&&aw>5)set(b+1,q<.002?BASALT:SPONGE);
  // 走道：東、西、南各一條，北邊到海溝邊；溝底另有一條
  const L=au<=3&&w<=172&&w>=-150,M=aw<=3&&au<=172;if(L||M){const c=L&&M?Math.min(au,aw):L?au:aw,s=L&&(!M||au<aw)?w:u;if(rdpMd(s,16)===8&&c<2&&s>-130)for(let y=b;y<RDPF2;y++)set(y,BXCO+2);rdpTube(set,c,s,RDPF2,0)}if(au<=3&&w<=-150&&w>=-200)rdpTube(set,au,w,RDPF3,0)}
/* 海溝邊的升降井：從 y=38 往下 32 公尺到溝底 */
function rdpShaft(p){const D=RDPF2-RDPF3;rdpDome((u,y,w,k)=>p(u,D+y,w,k),7,[[0,1]],0);rdpDome(p,7,[[0,-1]],0);for(let y=1;y<=D+4;y++)for(let u=-2;u<=2;u++)for(let w=-2;w<=2;w++){const e=Math.max(Math.abs(u),Math.abs(w))===2;if(e&&(y<=4||y>=D))continue;p(u,y,w,e?(Math.abs(u)===2&&Math.abs(w)===2?(y%4===0?SEALAN:BXCO+8):GLASS):GLIFT)}}
const rdpLt=(p,u,y,w,h=5)=>{for(let i=0;i<h;i++)p(u,y+i,w,FENCE);p(u,y+h,w,SEALAN);p(u,y+h+1,w,BXCO+8)};

/* ---- 海底熱泉 ---- 「哥吉拉」高 45 公尺；煙囪壁上一層層往外伸的平台 */
function rdpVen(p,m){const B=(u,w)=>rdpB2(m.u+u,m.w+w)-RDPF2,K=(u,y,w)=>{const h=hash(u,y,w);return h<.4?BASALT:h<.62?BXCO+3:h<.8?BXCO+2:h<.9?TERRA:h<.96?BXCO+12:CALCITE};
  const chim=(U,W,H,R,s)=>{const f=(y,a)=>R*(1-.72*y/H)+.9*Math.sin(a*3+y*.35+s)+.6*Math.sin(a*5-y*.6)+(y<4?(4-y)*.7:0),b=B(U,W);for(let y=0;y<=H;y++){const M=Math.ceil(R+5);for(let u=-M;u<=M;u++)for(let w=-M;w<=M;w++){const d=Math.hypot(u,w),a=Math.atan2(w,u),r=Math.max(.8,f(y,a)),fl=H>20&&y>6&&rdpMd(y+s,9)===0&&Math.cos(a-y*.7)>.25?2.6:0;if(d<=r+fl&&(d>r-1.9||y>H-1))p(U+u,b+y,W+w,fl&&d>r?(d>r+fl-1?CALCITE:TERRA):K(U+u,y,W+w))}}};
  chim(27,0,45,5.6,0);chim(16,-20,13,2.6,2);chim(18,21,9,2.2,4);chim(40,-18,17,3,1);chim(37,22,11,2.4,3);
  // 研究用的燈：繞著煙囪往上，照出高度
  for(let i=0;i<11;i++){const y=3+i*4,a=2.4+i*.95,r=8.4-y*.09;p(27+Math.round(Math.cos(a)*r),B(27,0)+y,Math.round(Math.sin(a)*r),SEALAN)}for(const[u,w]of[[13,-9],[13,10],[22,-13],[23,14],[34,-11],[33,13],[14,-26],[14,27]])rdpLt(p,u,B(u,w)+1,w,3);
}
function rdpVeD(p){rdpDome(p,10,[[-1,0]],0);p.chest(-5,1,-5,1,2);p.box(-2,1,7,2,1,7,BXWD+1)}

/* ---- 鯨落 ---- 21 公尺長的鬚鯨骨架，一半埋在泥裡 */
function rdpFal(p,m){const X=-19,b=(u,w)=>rdpB2(m.u+u,m.w+w)-RDPF2,W=BXCO,s=(u,y,w,k=W)=>p(X+u,b(X+u,w)+y,w,k);
  // 白色的菌毯和被咬剩的鯨脂
  for(let u=-7;u<=7;u++)for(let w=-14;w<=14;w++)if((u/7)**2+(w/14)**2<.7+.4*hash(u>>1,1,w>>1))s(u,0,w,hash(u,2,w)<.35?CALCITE:hash(u,2,w)<.5?BXCO+2:SAND);
  // 頭骨 5 公尺多：中間窄窄的上顎、兩條往外彎的下顎
  for(let i=0;i<=5;i++){const w=-10+i;s(0,1,w);if(i>2)for(const q of[-1,1])s(q,1,w);if(i>3){s(0,2,w);for(const q of[-2,2])s(q,1,w)}const j=[1,2,3,3,3,2][i];for(const q of[-1,1])s(q*j,0,w)||s(q*j,1,w)}
  // 脊椎與肋骨
  for(let w=-4;w<=11;w++){const h=w<7?1:0;s(0,h,w);if(w%2===0&&w<8)s(0,h+1,w);if(w%2===0&&w>-4&&w<5){const r=w<3?3:2;for(const q of[-1,1]){s(q,2,w);s(q*2,2,w);s(q*r,1,w);if(hash(w,1,q)<.7)s(q*(r+1),1,w)}}}for(const q of[-1,1]){s(q*4,1,-3);s(q*5,1,-2);s(q*6,1,-1)}
  for(let i=0;i<14;i++)s(Math.round((hash(i,1,2)-.5)*9),1+(i&1),Math.round((hash(i,2,2)-.5)*20),CFAN);
  for(const[u,w]of[[-8,-9],[8,-10],[-8,8],[7,11],[-10,0]])rdpLt(p,X+u,b(X+u,w)+1,w,3);}
function rdpFaD(p){rdpDome(p,9,[[1,0]],0);p.chest(5,1,5,3,1);p.box(-1,1,-7,2,1,-7,BXWD+1)}
/* ---- 抹香鯨與大王烏賊 ---- */
function rdpSqu(p,m){rdpDome(p,11,[[0,-1]],0);for(const s of[-1,1])p.box(s*8,1,-2,s*8,1,2,BXWD+1);p.chest(6,1,6,3,2);for(const[u,w]of[[-17,8],[17,8],[0,20],[-13,-14],[13,-14]])rdpLt(p,u,rdpB2(m.u+u,m.w+w)-RDPF2+1,w,14)}
/* ---- 挑戰者深淵 ---- 的里雅斯特號：上面是裝汽油的長筒，兩個人坐在底下的小圓球裡 */
function rdpTri(p,m){const Z=-20,W=BXCO;for(let u=-9;u<=8;u++){const e=u===-9||u===8;for(let y=2;y<=5;y++)for(let w=-2;w<=1;w++){const c=(y===2||y===5)&&(w===-2||w===1);if(c||e&&(y===2||y===5||w===-2||w===1))continue;p(u,y,Z+w,y===5?BXCO+5:u===-5||u===4?BXCO+2:W)}}
  p.box(-1,-1,Z-1,0,1,Z,BXCO+2);p(0,0,Z+1,GLASS);p(-1,0,Z+1,BXCO+3);for(const u of[-6,4])p.box(u,1,Z-1,u+1,1,Z,BXCO+3);p.box(-1,6,Z-1,1,6,Z,W);p(0,7,Z,BXPN+1);p(-1,7,Z-1,BXPN+1);for(const u of[-6,5]){p(u,6,Z,BXCO+2);p(u,7,Z,BXPN+1)}for(const u of[-4,3])p(u,1,Z+1,SEALAN);p(7,2,Z,SEALAN);p(-8,2,Z,SEALAN);
  for(const[u,w]of[[-13,-12],[13,-12],[-14,-28],[14,-28],[-20,0],[20,0],[0,-32]])rdpLt(p,u,-1,w,4);}
function rdpTrD(p){rdpDome(p,9,[[0,1]],0);p.chest(5,1,5,3,2);p.box(-6,1,-3,-6,1,0,BXWD+1)}
const RDPB2={vent:rdpVeD,fall:rdpFaD,sqwh:rdpSqu,chal:rdpTrD};
const rdpSmk=(R)=>i=>[(hash(i,1,5)-.5)*R,(hash(i,2,5)-.5)*R,hash(i,3,5)*6.28,hash(i,4,5)];
const rdpT2=thmAdd({k:'deep2',real:1,H:128,S:RDPS2,n:'真實比例・沒有陽光的深海',sn:'深海航行紀錄',d:'海底的東西 1 格就是 1 公尺：45 公尺高的黑煙囪、鯨魚的骨架、大王烏賊和的里雅斯特號。水深縮短了很多：挑戰者深淵真的有將近 11 公里深，這裡只做 108 公尺',in:'站進中間的光柱、蹲下，就會降到漆黑的海底；站著不動會升回海面',R:420,G:113,sp:[0,8,0,.1],fr:[8,2],fb:BXCO+9,pad:0,col:rdpCol2,
 dk:46,wc:[0x1c6c9c,0x010610],lit:0,fog:[3,72,74],day:.3,amb:.4,tn:[.72,.86,1.12],hemi:.8,dark2:1,
 marks:[{k:'vent',n:'海底熱泉黑煙囪',h:'東邊｜45 公尺高的「哥吉拉」，1995 年倒塌之前的樣子；真的在大約 2 公里深',u:168,w:0,r:13,br:15,nf:1,lod:2,g:RDPF2,a:[-3,0,1]},{k:'fall',n:'鯨落',h:'西邊｜21 公尺長的鯨魚骨架，養活一整群深海動物；真的在 1,240 公尺深',u:-168,w:0,r:12,br:14,nf:1,lod:2,g:RDPF2,a:[3,0,1]},{k:'sqwh',n:'抹香鯨與大王烏賊',h:'南邊｜16 公尺長的抹香鯨在追 12 公尺長的大王烏賊',u:0,w:168,r:14,br:24,nf:1,lod:2,g:RDPF2,a:[0,-3,1]},{k:'chal',n:'挑戰者深淵',h:'北邊｜在海溝邊搭光柱再往下；1960 年兩個人坐著這艘潛水器來到海洋最深處',u:0,w:-200,r:12,br:14,nf:1,lod:2,g:RDPF3,a:[0,3,1]}],
 zone:(u,w)=>w<-124?'挑戰者深淵':u>90?'海底熱泉':u<-90?'鯨落平原':w>90?'深海水層':'深海觀測站',loot:rdpLoot,onStamp(n,N){if(n===N)achieve('rdpd2')},tick:rdpTick,
 life:[
  {g:RDPG.sperm,L:16,o:{flk:1.5,f:1.3,em:0x2a323c},c:[0,168],far:110,P:[[0,172,25,21,56,3,2,0]]},{g:RDPG.squid,L:12,rev:1,o:{wag:.5,f:2.2,em:0x481c14},c:[0,168],far:110,P:[[0,172,25,21,56,3,2,.68]]},
  {g:RDPG.puff,y:36+45,c:[195,0],far:120,all:1,n:90,o:{rise:.045,h:28,sp:2.6,grow:5,em:0x08080a},a:rdpSmk(2)},{g:RDPG.puff,y:36+13,c:[184,-20],far:110,n:45,o:{rise:.06,h:20,sp:2.4,grow:3,em:0x08080a},a:rdpSmk(1.4)},{g:RDPG.puff,y:36+17,c:[208,-18],far:110,n:45,o:{rise:.06,h:22,sp:2.4,grow:3.4,em:0x08080a},a:rdpSmk(1.4)},{g:RDPG.puff,y:36+9,c:[186,21],far:110,n:36,o:{rise:.07,h:16,sp:2.2,grow:2.6,em:0x08080a},a:rdpSmk(1.2)},
  {g:RDPG.worm,y:36,c:[195,0],far:80,up:1,all:1,n:260,o:{sway:1,em:0x181010},a:i=>{const q=i%5,a=q*1.26+1.9+(hash(i,1,3)-.5)*.8,r=9.6+hash(i,2,3)*3;return[Math.cos(a)*r,Math.sin(a)*r,hash(i,3,3)*6,.7+.5*hash(i,4,3)]}},{g:RDPG.worm,y:35.5,c:[182,0],far:80,up:1,all:1,n:70,o:{sway:1,em:0x181010},a:i=>[(hash(i,1,8)-.5)*3,(i&1?1:-1)*(7+hash(i,2,8)*4),hash(i,3,8)*6,.7+.4*hash(i,4,8)]},
  {g:RDPG.crab,L:.2,o:{em:0x202020},c:[182,0],far:50,fix:1,P:Array.from({length:26},(_,i)=>[180+hash(i,1,2)*4,(i&1?1:-1)*(4+hash(i,2,2)*8),0,0,37.2,0,0,i])},
  {g:RDPG.shark(4.4,0x4a4844,0x5c5852,0x3c3a36),L:4.4,o:{wag:.5,f:1.6,em:0x080808},c:[-187,0],far:90,P:[[-187,0,8,12,40.5,.6,.6,0],[-187,0,9,14,42,.7,-.5,2]]},{g:RDPG.eel(.5,.05,0xc89098),L:.5,o:{wag:.1,f:6,em:0x181010},c:[-187,0],far:55,P:Array.from({length:30},(_,i)=>[-187+(hash(i,1,2)-.5)*5,(hash(i,2,2)-.5)*18,.6+hash(i,3,2),.8,38.4+hash(i,4,2)*1.2,.2,i&1?.25:-.25,i])},{g:RDPG.crab,L:.2,o:{em:0x202020},c:[-187,0],far:50,fix:1,P:Array.from({length:22},(_,i)=>[-187+(hash(i,1,6)-.5)*12,(hash(i,2,6)-.5)*24,0,0,37.1,0,0,i])},
  {g:RDPG.snail,L:.25,o:{wag:.05,f:5,em:0x302828},c:[0,-150],far:60,P:Array.from({length:12},(_,i)=>[(i&1?1:-1)*2.2,-150+(hash(i,1,4)-.5)*2,1.6,1.6,19+i*1.1,.3,i%3?.15:-.15,i])},
  {g:RDPG.amphi,y:7.5,c:[0,-217],far:60,n:160,o:{ring:1,em:0x302c28},a:rdpSch(1,9,4,.35)},{g:RDPG.cuke,L:.2,o:{em:0x201418},c:[0,-210],far:50,fix:1,P:Array.from({length:18},(_,i)=>[(hash(i,1,5)-.5)*24,-211.5-hash(i,2,5)*5,0,0,5,0,0,i])},
  {g:RDPG.snow,y:0,me:1,c:[0,0],n:420,o:{snow:1,em:0x283038},a:i=>[hash(i,1,7)*32,hash(i,2,7)*32,hash(i,3,7)*32,0]}],
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},E=(c,x,y,a,b)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()};const q=g.createLinearGradient(0,0,0,72);q.addColorStop(0,'#0c3454');q.addColorStop(1,'#02060e');g.fillStyle=q;g.fillRect(0,0,120,72);for(let i=0;i<26;i++)R('#6a8a9a',i*37%118,i*23%60,1,1);for(let i=0;i<7;i++)E('#3a3a44',92+(i%2?3:-3)+i,24-i*4,4+i*.9,3+i*.5);R('#4a4440',87,26,10,40);R('#4a4440',83,46,18,20);R('#c86030',84,40,16,2);R('#ffe8b0',86,54,2,2);R('#ffe8b0',96,34,2,2);R('#f0f0ec',14,38,46,9);R('#e88030',14,36,46,3);E('#8a929a',37,52,5,5);R('#d8f8ff',35,50,4,3);g.globalAlpha=.25;g.fillStyle='#fff4c0';g.beginPath();g.moveTo(37,54);g.lineTo(16,68);g.lineTo(58,68);g.fill();g.globalAlpha=1;R('#5a5244',0,67,120,5);for(let i=0;i<6;i++){R('#f0ece0',72+i*2,58+(i&1),1,9);R('#d82830',72+i*2,56+(i&1),1,3)}}});
for(const m of rdpT2.marks)m.build=p=>RDPB2[m.k](p,m);
rdpT2.all.push(...[['_v',168,0,56,RDPF2,rdpVen],['_f2',-168,0,34,RDPF2,rdpFal],['_t',0,-200,36,RDPF3,rdpTri]].map(([k,u,w,br,g,build])=>({k,u,w,r:12,br,nf:1,g,T:rdpT2,done:0,build})),{k:'_h',u:0,w:0,r:14,br:17,nf:1,g:113,T:rdpT2,done:0,build:p=>rdpHub(p,RDPS2,RDPF2)},{k:'_s',u:0,w:-150,r:9,br:10,nf:1,g:RDPF3,T:rdpT2,done:0,build:p=>rdpShaft(p)});
ACHV.push(['rdpd2','深海航行','到過沒有陽光的深海裡每個地方']);
