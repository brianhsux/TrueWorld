'use strict';
/* 真實比例：世界鐵道。1 格 = 1 公尺。東是 +u，北是 -w。
   車站、橋和列車長度照實際尺寸，彼此的距離縮短；標「估」的沒有查到數字，來源寫在 NOTES.md。
   路線是封閉的圈：rtrPath 用直線和圓弧接出中心線，每公尺一點 [u, 路基頂面高度, w]。
   列車是網格模型，牆很薄，車廂寬度才能照實際；玩家站進車廂後由 rtrRide 帶著走 */
const RTRI=BXCO+3,rtrM=(a,n)=>((a%n)+n)%n,rtrC=(v,a=0,b=1)=>v<a?a:v>b?b:v,rtrS=x=>{x=rtrC(x);return x*x*(3-2*x)};
const rtrOf=(p,U,Y,W)=>{const q=(u,y,w,k,...r)=>p(u+U,y+Y,w+W,k,...r);q.box=(a,b,c,d,e,f,k)=>{for(let u=a;u<=d;u++)for(let y=b;y<=e;y++)for(let w=c;w<=f;w++)p(u+U,y+Y,w+W,typeof k==='function'?k(u,y,w):k)};q.disc=(u,y,w,...r)=>p.disc(u+U,y+Y,w+W,...r);q.chest=(u,y,w,...r)=>p.chest(u+U,y+Y,w+W,...r);return q};
const rtrLT=()=>[[EMERALD,3,8,.7],[BREAD,1,3,.5],[GINGOT,2,6,.5],[IINGOT,2,6,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]];
/* 山牆屋：a..b × c..d，牆高 h，長邊是屋脊方向 */
function rtrBl(p,a,c,b,d,h,k,o={}){const A=b-a>=d-c,L=o.k2||BXCO+1,rk=o.r||KWARA,fh=o.fh||5,K=(u,y,w)=>typeof k==='function'?k(u,y,w):k,ov=o.ov||0,md=(A?d-c:b-a)>>1;
  for(let u=a-ov;u<=b+ov;u++)for(let w=c-ov;w<=d+ov;w++){const v=A?Math.min(w-c,d-w):Math.min(u-a,b-u),R=h+1+v,inn=u>=a&&u<=b&&w>=c&&w<=d;p(u,R,w,rk);if(v===md)p(u,R+1,w,o.rg||rk);if(!inn)continue;const eu=u===a||u===b,ew=w===c||w===d,x=ew?u-a:w-c,ga=A?eu:ew;p(u,0,w,o.fl||BXWD+9);
    if(eu||ew){const q=rtrM(x,o.bay||5);for(let y=1;y<=h;y++)p(u,y,w,eu&&ew?L:y===h?L:(q===2||q===3&&o.wd)&&y%fh>1&&y%fh<4?GLASS:K(u,y,w));if(ga)for(let y=h+1;y<R;y++)p(u,y,w,K(u,y,w));continue}
    for(let y=1;y<=h;y++)p(u,y,w,y%fh===0&&y<h-1?BXWD+9:AIR);for(let y=h+1;y<R;y++)p(u,y,w,AIR);if((u-a)%5===2&&(w-c)%4===2)for(let y=fh-1;y<=h;y+=fh)p(u,y,w,LANTERN)}
  for(const[u,w]of o.dr||[]){const e=u===a||u===b;for(let y=1;y<=3;y++)for(const t of[0,1])p(e?u:u+t,y,e?w+t:w,AIR)}}
/* ---------- 路線 ---------- */
/* 起點 [u,w,方向(度)]，每段 ['l',長] 或 ['a',半徑,度數]（正的右轉）；ys 是 [距離, 高度] 的折線 */
function rtrPath(st,seg,ys,open){let[u,w,h]=st;h*=Math.PI/180;const Q=[],D=.05;let s=0,nx=0;const add=()=>{while(s>=nx-1e-9){Q.push([u,0,w]);nx+=1}};for(const g of seg){const L=g[0]==='l'?g[1]:Math.abs(g[1]*g[2]*Math.PI/180),k=g[0]==='l'?0:Math.sign(g[2])/g[1],n=Math.max(1,Math.round(L/D)),d=L/n;for(let i=0;i<n;i++){add();h+=k*d/2;u+=Math.cos(h)*d;w+=Math.sin(h)*d;h+=k*d/2;s+=d}}
  Q.gap=Math.hypot(u-st[0],w-st[1]);if(open)add();else if(s-Q.length+1<.5)Q.pop();const N=Q.length,f=x=>{for(let i=1;i<ys.length;i++)if(x<=ys[i][0]){const[a,b]=ys[i-1],[c,d]=ys[i];return b+(d-b)*(x-a)/(c-a||1)}return ys[ys.length-1][1]},y=Q.map((_,i)=>f(i));Q.forEach((q,i)=>{let t=0;for(let j=-7;j<=7;j++)t+=y[open?rtrC(i+j,0,N-1):rtrM(i+j,N)];q[1]=t/15});Q.open=!!open;return Q}
/* 螺旋：外圈接內圈，內圈繞一圈後從自己的橋下鑽出去。k 是比例，1 就是半徑 70 */
const rtrSpi=(B,k,ys)=>rtrPath([B[0]+40.15*k,B[1]-57.34*k,35],[['a',70*k,170],['a',50*k,180],['l',83.2*k],['a',80*k,155],['l',150*k],['a',117.5768*k,180],['l',85.8946*k],['a',80*k,35],['l',5*k]],ys);
const rtrOva=(c,l,r,y)=>rtrPath([c[0]-l/2,c[1]+r,0],[['l',l],['a',r,-180],['l',l],['a',r,-180]],[[0,y],[9e3,y]]);
function rtrAt(P,s){const N=P.length;if(P.open)s=rtrC(s,0,N-1.001);else s=rtrM(s,N);const a=Math.floor(s),f=s-a,p=P[a],q=P[(a+1)%N];return[p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f,p[2]+(q[2]-p[2])*f]}
/* 每一格最近的軌道：只算一次。br(i) 的點在橋上，不影響地形 */
const RTRW=24;
function rtrGrid(Ls,R,nat){const W=R*2,D=new Uint8Array(W*W).fill(255),I=new Uint16Array(W*W),A=[];for(const L of Ls){const N=L.P.length;for(let i=0;i<N;i++){const q=L.P[i],id=A.length;A.push({L,i,y:Math.floor(q[1]+1e-6),t:0,e:0,d:L.dk||0});if(L.br&&L.br(i))continue;const cu=Math.round(q[0]),cw=Math.round(q[2]);for(let a=-RTRW;a<=RTRW;a++)for(let c=-RTRW;c<=RTRW;c++){const x=cu+a+R,z=cw+c+R;if(x<0||z<0||x>=W||z>=W)continue;const d=Math.hypot(cu+a-q[0],cw+c-q[2])*10|0,k=x*W+z;if(d<250&&d<D[k]){D[k]=d;I[k]=id}}}
    const o=A.length-N;for(let i=0;i<N;i++)A[o+i].t=!L.el&&nat(L.P[i][0],L.P[i][2])>L.P[i][1]+(L.th||6)+3&&!(L.br&&L.br(i))?1:0;for(let i=0;i<N;i++)if(A[o+i].t&&(!A[o+rtrM(i+2,N)].t||!A[o+rtrM(i-2,N)].t))A[o+i].e=1}
  return(u,w)=>{const x=u+R,z=w+R;if(x<0||z<0||x>=W||z>=W)return null;const k=x*W+z;return D[k]===255?null:[D[k]/10,A[I[k]]]}}
/* 一柱地形：路堤、路塹 1:1 的邊坡，山夠高就變成隧道 */
function rtrCol(set,n,g,top,wl,rock){const el=g&&g[1].L.el?g:null;if(el)g=null;n=Math.round(n);let h=n,k=0;if(g){const[d,a]=g,b=a.y-1;if(a.t){k=1;if(a.e&&d<=(a.L.tw||3.2)+2.8)h=Math.max(n,b+(a.L.th||6)+3)}else{const m=Math.max(0,d-3.2);h=d<=2.6?b:Math.round(rtrC(n,b-m,b+m));if(d<=2.6)k=2}}
  set(0,BEDROCK);for(let y=1;y<h;y++)set(y,y<h-3?STONE:rock||DIRT);set(h,k===2?COBBLE:h<wl?SAND:top);for(let y=h+1;y<=wl;y++)set(y,WATER);
  if(k===1){const[d,a]=g,b=a.y-1,tw=a.L.tw||3.2,th=a.L.th||6;if(d<=tw+1.2)for(let y=b;y<=b+th+2;y++)if(d>tw-.3||y===b||y>b+th)set(y,y===b?COBBLE:SBRICK);if(d<=tw)for(let y=b+1;y<=b+th;y++)if(!(y>b+th-(tw>4?3:1)&&d>tw-.9-(tw>4?y-b-th+2:0)))set(y,AIR);if(a.e&&d<=tw+2.8&&d>tw)for(let y=b;y<=b+th+3;y++)set(y,y===b+th+3?BXCO+1:SBRICK);if(d>tw-.4&&d<=tw+.2&&a.i%12===0)set(b+4,LANTERN)}
  // 高架：每 10 公尺一組橋墩
  if(el){const[d,a]=el,b=a.y-1;if(d<=4.2){set(b,d<=2.6?BXCO+2:BXCO+1);set(b-1,BXCO+1);if(d>3.2)set(b+1,BXCO+1);if(a.i%10<2&&d<=3.4)for(let y=h+1;y<b-1;y++)if(d>1.4||y>b-4)set(y,BXCO+1)}}
  return h}
/* ---------- 網格模型：很多方塊併成一個，省繪圖次數 ---------- */
function rtrBld(){const q={o:[[],[],[],[]],i:[[],[],[],[]],g:[[],[],[],[]]},c=new Map(),E=globalThis['THREE'];const put=(t,G,col,x,y,z,rz,ry)=>{const m=new E.Matrix4();if(rz||ry)m.makeRotationFromEuler(new E.Euler(0,ry||0,rz||0));m.setPosition(x,y,z);G.applyMatrix4(m);const[P,N,C,X]=q[t],o=P.length/3,p=G.attributes.position.array,n=G.attributes.normal.array,k=c.get(col)||c.set(col,new E.Color(col)).get(col);for(let i=0;i<p.length;i++){P.push(p[i]);N.push(n[i])}for(let i=0;i<p.length;i+=3){const s=t==='i'?n[i+1]>.5?1:n[i+1]<-.5?.72:Math.abs(n[i])>.5?.84:.93:1;C.push(k.r*s,k.g*s,k.b*s)}for(const i of G.index.array)X.push(i+o);G.dispose()};
  const B=(w,h,d,col,x,y,z,t='o',rz,ry)=>put(t,new E.BoxGeometry(w,h,d),col,x,y,z,rz,ry);
  /* 圓柱：軸 a 是 x（鍋爐）、y（煙囪）、z（輪子） */
  B.cy=(r,l,col,x,y,z,a='x',n=14,r2,t='o')=>{const G=new E.CylinderGeometry(r2==null?r:r2,r,l,n);if(a==='x')G.rotateZ(-Math.PI/2);else if(a==='z')G.rotateX(Math.PI/2);put(t,G,col,x,y,z)};
  B.sp=(rx,ry,rz,col,x,y,z)=>{const G=new E.SphereGeometry(1,20,12);G.scale(rx,ry,rz);put('o',G,col,x,y,z)};
  B.end=()=>{const g=new E.Group();for(const t of['o','i','g']){const[P,N,C,X]=q[t];if(!X.length)continue;const G=new E.BufferGeometry();G.setAttribute('position',new E.Float32BufferAttribute(P,3));G.setAttribute('normal',new E.Float32BufferAttribute(N,3));G.setAttribute('color',new E.Float32BufferAttribute(C,3));G.setIndex(X);const m=new E.Mesh(G,rtrMt(t));if(t==='g')m.renderOrder=2;g.add(m)}return g};return B}
const rtrMs={};function rtrMt(t){const E=globalThis['THREE'];return rtrMs[t]||(rtrMs[t]=t==='o'?new E.MeshLambertMaterial({vertexColors:true}):t==='i'?new E.MeshBasicMaterial({vertexColors:true}):new E.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.22,depthWrite:false}))}
/* ---------- 車廂 ----------
   座標：x 往車頭、y 從軌面算、z 往右。o：L 長、W 寬、H 高、fl 地板、dr 門的 x、wn 窗戶 [x0,x1]、c 顏色 */
const rtrGapd=(a,b,cut)=>{const r=[];let x=a;for(const[c,d]of cut.slice().sort((p,q)=>p[0]-q[0])){if(c>x)r.push([x,c]);x=Math.max(x,d)}if(x<b)r.push([x,b]);return r};
function rtrCar(o){const B=rtrBld(),{L,W,H,fl}=o,c=o.c,l=L/2,hw=W/2,sill=fl+(o.sl||.85),hd=o.hd||fl+1.8,ev=o.ev||H-.65,sol=[],dr=(o.dr||[]).map(x=>[x-.45,x+.45]),wn=o.wn||[];
  for(const s of[-1,1]){const z=s*(hw-.04),zi=s*(hw-.1),sk=(a,b,y0,y1,k)=>{B(b-a,y1-y0,.08,k,(a+b)/2,(y0+y1)/2,z);B(b-a,y1-y0,.03,o.ci||0x8a5a30,(a+b)/2,(y0+y1)/2,zi,'i')};
    for(const[a,b]of rtrGapd(-l,l,dr)){sk(a,b,fl-.35,sill,c[0]);sk(a,b,hd,ev,c[1]||c[0]);if(c[2])for(const y of[sill-.06,hd+.05])B(b-a,.05,.1,c[2],(a+b)/2,y,s*(hw-.02))}
    for(const[a,b]of rtrGapd(-l,l,dr.concat(wn)))sk(a,b,sill,hd,c[1]||c[0]);if(o.tr){const zt=s*(hw-.12);for(const[a,b]of rtrGapd(-l+.1,l-.1,dr)){B(b-a,.04,.03,o.tr,(a+b)/2,sill-.05,zt,'i');B(b-a,.05,.03,o.tr,(a+b)/2,hd+.08,zt,'i');B(b-a,.1,.03,0x4a2a14,(a+b)/2,fl+.06,zt,'i')}for(const[a,b]of rtrGapd(-l+.3,l-.3,dr.concat(wn)))if(b-a>.3){B(b-a-.16,hd-sill-.3,.02,0xc88a4c,(a+b)/2,(sill+hd)/2,zt,'i');B((b-a)*.3,(hd-sill)*.3,.03,o.tr,(a+b)/2,(sill+hd)/2,zt,'i')}for(const[a,b]of wn){B(b-a-.1,.05,.24,0xc8a040,(a+b)/2,hd+.3,s*(hw-.26),'i');for(const e of[a+.05,b-.05])B(.1,hd-sill,.05,o.cu||0x8a2438,e,(sill+hd)/2,zt,'i')}}
    for(const[a,b]of wn)B(b-a,hd-sill,.03,0xbfe0f0,(a+b)/2,(sill+hd)/2,z,'g');for(const[a,b]of dr)sk(a,b,fl+2.05,ev,c[1]||c[0])}
  // 地板、車頂、車端（中間留走道）
  B(L,.2,W-.1,0x2a2a2e,0,fl-.2,0);B(L-.05,.05,W-.2,o.cf||0x7a2430,0,fl-.02,0,'i');const rf=o.rf||0xb8b8b0;if(!o.pan){B(L,.14,W,rf,0,ev+.05,0);B(L,.3,W*.82,rf,0,ev+.24,0);B(L,.2,W*.5,rf,0,H-.1,0);B(L-.05,.04,W-.2,o.cc||0xf0e6d0,0,ev-.05,0,'i')}else{B(L,.12,W*.4,rf,0,H-.06,0);B(L-.05,.03,W*.4,o.cc||0xf0f0f0,0,H-.14,0,'i');for(const s of[-1,1]){B(L-.4,.04,W*.36,0xbfe0f0,0,(ev+H)/2,s*W*.34,'g',0);for(let x=-l+.2;x<l;x+=2)B(.08,.08,W*.36,rf,x,(ev+H)/2,s*W*.34)}}
  for(const s of[-1,1]){const g=s>0?o.gf:o.gb;for(const t of[-1,1]){const zc=t*(hw+.5)/2,wd=hw-.5;B(.08,ev-fl+.3,wd,c[0],s*(l-.04),(ev+fl)/2-.1,zc);B(.03,ev-fl,wd,o.ci||0x8a5a30,s*(l-.1),(ev+fl)/2,zc,'i')}B(.08,ev-fl-2,1,c[0],s*(l-.04),(ev+fl+2)/2,0);sol.push([s>0?l-.1:-l,s>0?l:-l+.1,.5,hw],[s>0?l-.1:-l,s>0?l:-l+.1,-hw,-.5]);if(!g){sol.push([s>0?l-.1:-l,s>0?l:-l+.1,-.5,.5]);B(.08,2.05,1,c[0],s*(l-.04),fl+1,0);B(.03,2.05,1,o.ci||0x8a5a30,s*(l-.1),fl+1,0,'i')}}
  // 轉向架和輪子
  const bg=o.bg||l*.7;for(const s of[-1,1]){B(3*(o.wb||1),.35,1.3*(o.gz||.72)*2,0x26262a,s*bg,o.wr?.42:.62,0);for(const x of[-1.1,1.1])for(const z of[-1,1])B.cy(o.wr||.45,.12,0x3a3a40,s*bg+x*(o.wb||1),o.wr||.45,z*(o.gz||.72),'z',12)}B(L*.4,.5,1.8,0x26262a,0,fl-.6,0);for(const s of[-1,1])for(const z of[-.8,.8])B.cy(.2,.35,0x303036,s*(l+.02),1,z,'x',8);
  const F=(x0,x1,z0,z1,y0,y1,k,so)=>{B(x1-x0,y1-y0,z1-z0,k,(x0+x1)/2,fl+(y0+y1)/2,(z0+z1)/2,'i');if(so)sol.push([x0,x1,z0,z1])};if(o.f)o.f(F,B,o,hw,l);
  return{L,hw:hw-.1,fl,dr:o.dr||[],sol,gf:o.gf,gb:o.gb,mk(){const g=B.end(),D=[];for(const x of o.dr||[])for(const s of[-1,1]){const b=rtrBld();b(.9,2.02,.05,c[3]||c[0],0,fl+1.02,0);b(.5,.7,.06,0xa8d0e0,0,fl+1.45,0);const m=b.end();m.position.set(x,0,s*(hw-.05));m.userData={x,s};g.add(m);D.push(m)}g.D=D;return g}}}
/* 車頭在一端多出 dx 公尺：車廂往後挪，牆不變 */
const rtrShf=(c,x,L)=>({...c,L,dr:c.dr.map(d=>d+x),sol:c.sol.map(([a,b,m,n])=>[a+x,b+x,m,n]),mk(){const g=new(globalThis['THREE'].Group)(),k=c.mk();k.position.x=x;for(const m of k.D){m.userData={x:m.userData.x+x,s:m.userData.s};m.userData.o=x}g.add(k);g.D=k.D;return g}});
/* 新幹線式的成排座位：左 3 右 2 */
const rtrRow=(c1,c2,st)=>(F,B,o,hw,l)=>{for(let x=-l+(o.t0||2.4);x+st<l-(o.t1||2.2);x+=st)for(const[a,b]of[[-hw+.12,.12],[.72,hw-.12]]){const n=a<0?3:2,w=(b-a)/n;F(x+.1,x+.24,a,b,.3,1.15,c1,1);F(x+.24,x+.7,a,b,.05,.44,c2,1);for(let i=1;i<n;i++)F(x+.2,x+.68,a+i*w-.03,a+i*w+.03,.44,.62,0x9a9aa0);F(x+.09,x+.12,a+.03,b-.03,.92,1.16,0xf4f4f0)}for(let x=-l+2;x<l-1;x+=2.4)for(const z of[-.35,.45])F(x-.9,x+.9,z-.08,z+.08,o.ev-o.fl-.12,o.ev-o.fl-.07,0xffffff)};
/* 餐車式座位：兩邊各一排對坐，中間走道 */
const rtrTab=(cs,ct,st,ai=.42)=>(F,B,o,hw,l)=>{for(let x=-l+(o.t0||2.6);x+st<l-1.2;x+=st){const D=(o.dr||[]).find(d=>d+.6>x&&d-.6<x+st);if(D!==undefined){x=D+.6-st;continue}for(const s of[-1,1]){const a=s>0?ai:-hw+.12,b=s>0?hw-.12:-ai;F(x,x+.12,a,b,0,1.15,cs,1);F(x+.12,x+.55,a,b,0,.45,cs,1);F(x+st-.55,x+st-.12,a,b,0,.45,cs,1);F(x+st/2-.3,x+st/2+.3,a,b,.68,.73,ct,1);F(x+st/2-.05,x+st/2+.05,(a+b)/2-.05,(a+b)/2+.05,0,.7,0x40302a);const z=s>0?b-.12:a+.12;F(x+st/2-.05,x+st/2+.05,z-.05,z+.05,.73,.9,0xc8a040);F(x+st/2-.1,x+st/2+.1,z-.1,z+.1,.9,1.06,0xfff0c0)}}for(let x=-l+2;x<l-1;x+=2.4)F(x-.2,x+.2,-.12,.12,(o.ev||o.H-.65)-o.fl-.14,(o.ev||o.H-.65)-o.fl-.08,0xfff6d8)};
const rtrWin=(l,a,st,w)=>{const r=[];for(let x=-l+a;x+w<=l-a+.01;x+=st)r.push([x,x+w]);return r};
/* 臥車：右側走道、左邊十間包廂 */
const rtrSlp=(F,B,o,hw,l)=>{const z=hw-.98,n=10,x0=-l+2,st=(L=>L/n)(o.L-4),wd=0x9a6230,W2=0xb87c40;for(let i=0;i<=n;i++){const x=x0+i*st;F(x-.03,x+.03,-hw+.1,z,0,2.35,wd,1);if(i===n)break;F(x,x+st-.8,z-.03,z+.03,0,2.35,wd,1);F(x+st-.8,x+st,z-.03,z+.03,2.02,2.35,wd);F(x+.03,x+.72,-hw+.12,z-.1,.02,.46,0x24406a,1);F(x+.03,x+.2,-hw+.12,z-.1,.46,1.15,0x2c4c7a);F(x+.2,x+.72,-hw+.12,-hw+.5,.46,.56,0xf0ead8);F(x+st-.45,x+st-.05,-hw+.12,-hw+.6,0,.82,W2,1);F(x+st-.4,x+st-.1,-hw+.16,-hw+.5,.82,.86,0xf4f4f0);F(x+st-.05,x+st-.03,-hw+.2,-hw+.6,1.1,1.8,0xc8e0e8);F(x+.9,x+1.1,-.4,-.2,2.2,2.28,0xfff2c8);F(x+.3,x+.5,z-.05,z+.05,1.5,1.7,0xe0b850);F(x+st/2-.1,x+st/2+.1,z+.35,z+.5,2.2,2.28,0xfff2c8)}};
/* 沙龍車：鋼琴、吧台、沙發 */
const rtrBar=(F,B,o,hw,l)=>{F(l-7,l-3.4,-hw+.55,-hw+1.05,0,1.08,0x5a3418,1);F(l-7.05,l-3.35,-hw+.5,-hw+1.12,1.08,1.14,0xd8b860);F(l-7,l-3.4,-hw+.1,-hw+.3,1.1,2,0x7a4a24);for(let i=0;i<9;i++)F(l-6.8+i*.38,l-6.7+i*.38,-hw+.18,-hw+.3,1.35,1.65,[0x3a7a4a,0xb06020,0xc8c0a0][i%3]);
  F(-l+3,-l+4.5,-hw+.12,-.15,.35,1,0x101014,1);F(-l+2.98,-l+4.52,-.35,-.05,.72,.78,0xf4f4f0);F(-l+3.4,-l+4,.12,.42,0,.48,0x5a2030,1);for(let x=-l+6;x<l-8;x+=2.6)for(const s of[-1,1]){const a=s>0?hw-.72:-hw+.12,b=s>0?hw-.12:-hw+.72;F(x,x+1.7,a,b,0,.45,s>0?0x6a2438:0x24406a,1);F(x,x+1.7,s>0?b-.15:a,s>0?b:a+.15,.45,1,s>0?0x7a2c40:0x2c4c7a);F(x+1.95,x+2.3,a+.1,b-.1,0,.6,0xb8803a,1);F(x+2.05,x+2.2,(a+b)/2-.07,(a+b)/2+.07,.6,.95,0xfff0c0)}for(let x=-l+2;x<l-1;x+=2.4)F(x-.25,x+.25,-.25,.25,2.25,2.32,0xfff2c8)};
/* 蒸汽機車：L 含煤水車；wh 動輪 [x..]、r 動輪半徑 */
function rtrLoco(o){const B=rtrBld(),c=o.c,l=o.L/2,tl=o.tl,e=l-.6,cb=-l+tl+.4,bl=e-cb-2.6,bx=cb+2.4+bl/2,y=o.by||2.75,R=o.R||.85,k=o.k||0x18181a;
  B(o.L-tl-1,.35,2,k,(cb+e)/2,1.25,0);B.cy(R,bl,c,bx,y,0,'x',20);B.cy(R*1.04,1.4,k,e-1.1,y,0,'x',20);B.cy(R*.8,.1,0x303034,e-.36,y,0,'x',20);B.cy(.05,.5,0xc8c8c8,e-.3,y,0,'y',6);for(let i=1;i<5;i++)B.cy(R*1.02,.07,o.b||0xb89030,bx-bl/2+i*bl/5,y,0,'x',20);B.cy(.3,.9,k,e-1.1,y+R+.3,0,'y',14,.36);B.cy(.34,.5,o.b||c,bx-.4,y+R+.1,0,'y',12);B.cy(.12,.5,0xc8a030,cb+3,y+R+.1,0,'y',8);
  B(2.2,1.6,1.7,c,cb+3,2,0);B(2.3,1.5,2.6,c,cb+1.1,2.1,0);for(const s of[-1,1]){B(.35,1,.06,c,cb+2,3.2,s*1.27);B(.35,1,.06,c,cb+.2,3.2,s*1.27);B(1.5,.8,.03,0xbfe0f0,cb+1.1,3.2,s*1.27,'g')}B(.08,1.1,2.5,c,cb+2.15,3.3,0);B(2.5,.12,2.7,k,cb+1.1,3.78,0);B(2.5,.16,1.8,k,cb+1.1,3.9,0);B(.08,.5,.7,0xff9030,cb+2.08,1.9,0,'i');
  B(o.L-tl-3.4,.08,2.6,k,(cb+2.2+e)/2,o.r*2+.05,0);for(const x of o.wh)for(const s of[-1,1]){B.cy(o.r,.14,o.w||c,x,o.r,s*.74,'z',20);B.cy(o.r*.82,.16,k,x,o.r,s*.74,'z',20);for(let a=0;a<4;a++)B(o.r*1.7,.09,.17,o.w||c,x,o.r,s*.74,'o',a*Math.PI/4)}for(const s of[-1,1]){B(o.wh[0]-o.wh[o.wh.length-1]+.5,.14,.07,0xb8b8c0,(o.wh[0]+o.wh[o.wh.length-1])/2,o.r-.25,s*.92);B(1.2,.6,.6,c,e-1.4,1,s*1.05);B(e-1.4-o.wh[1],.1,.07,0xb8b8c0,(e-1.4+o.wh[1])/2,o.r,s*1)}
  for(const x of[e-.6,e-2.4])for(const s of[-1,1])B.cy(.48,.12,0x303034,x,.48,s*.74,'z',12);if(o.tr)for(const s of[-1,1])B.cy(.55,.12,0x303034,o.tr,.55,s*.74,'z',12);B(.16,.5,2.6,0xb02018,e+.3,1.1,0);for(const x of[e+.5,-l+.1])for(const s of[-.85,.85])B.cy(.22,.4,0x303034,x,1.1,s,'x',10);B(.12,.3,.3,0xfff4c8,e-.35,y+R+.1,0,'i');
  const t=-l+tl/2-.1;B(tl-.7,1.7,2.55,c,t,2.1,0);B(tl-1.2,.5,2.1,0x0a0a0a,t,3.1,0);B(tl-.6,.2,2,k,t,1.1,0);for(const x of[-tl*.32,0,tl*.32])for(const s of[-1,1])B.cy(.55,.12,0x303034,t+x,.55,s*.74,'z',12);if(o.ln)for(const s of[-1,1])B(tl-1.2,.06,.02,o.ln,t,2.6,s*1.29);
  return{L:o.L,hw:1.25,fl:1.2,dr:[],sol:[],chy:y+R+1,chx:e-1.1,mk:()=>{const g=B.end();g.D=[];return g}}}
/* ---------- 列車開動和載人 ---------- */
let rtrG=null,rtrLs=[],rtrRd=null,rtrSm=[],rtrTm=0;
const rtrRY=.3;/* 軌面比路基高 */
function rtrRail(L){const E=globalThis['THREE'],P=L.P,N=P.length,X=THX+.5,Z=L.T.Z+.5,g=L.gg||.72,o=new E.Object3D(),mk=(w,h,d,c,n)=>{const m=new E.InstancedMesh(new E.BoxGeometry(w,h,d),new E.MeshLambertMaterial({color:c}),n);m.frustumCulled=false;rtrG.add(m);return m},sg=Math.floor(N/2),ns=Math.floor(N/.8),ra=mk(2.03,.16,.08,0xa8acb4,sg*2),bl=mk(2.1,1.1,2.9,0x77726a,sg),sl=mk(.24,.12,g*3.4,L.sc||0x4a3a2a,ns);
  const set=(m,i,s,dy,b,l)=>{const a=rtrAt(P,s-l),c=rtrAt(P,s+l),dx=c[0]-a[0],dz=c[2]-a[2],dh=Math.hypot(dx,dz)||1;o.rotation.order='YZX';o.rotation.set(0,Math.atan2(-dz,dx),Math.atan2(c[1]-a[1],dh));o.position.set(X+(a[0]+c[0])/2-dz/dh*b,(a[1]+c[1])/2+dy,Z+(a[2]+c[2])/2+dx/dh*b);o.updateMatrix();m.setMatrixAt(i,o.matrix)};
  for(let i=0;i<sg;i++){const s=i*2+1;set(ra,i*2,s,.22,g,1);set(ra,i*2+1,s,.22,-g,1);set(bl,i,s,-.5,0,1)}for(let i=0;i<ns;i++)set(sl,i,i*.8+.4,.09,0,.4)}
function rtrOn(T,Ls){rtrG=new(globalThis['THREE'].Group)();scene.add(rtrG);rtrRd=null;rtrLs=Ls;for(const L of Ls){L.T=T;rtrRail(L);let o=0;L.V=L.cars().map(c=>{const g=c.mk();rtrG.add(g);const v={c,g,o:o+c.L/2,x:0,y:0,z:0,r:0,p:0};o+=c.L;return v});L.len=o;L.ss=L.st.map(q=>rtrM(q.s+o/2,L.P.length));L.S=L.still?L.st[0].s+o/2:L.ss[0];L.v=0;L.wt=L.still?1e9:L.wa||18;L.at=0;L.op=0;rtrPut(L)}
  const E=globalThis['THREE'];rtrSm=[];for(let i=0;i<40;i++){const m=new E.Mesh(new E.BoxGeometry(1,1,1),new E.MeshLambertMaterial({color:0xf2f2f4,transparent:true,opacity:0}));m.visible=false;rtrG.add(m);rtrSm.push({m,a:99})}
  // 存檔時人在車上：重新進來時車已經回到車站，把人送回月台
  const u=P.p.x-THX-.5,w=P.p.z-T.Z-.5;for(const L of Ls)if(!L.still&&!P.fly&&L.P.some(q=>Math.hypot(q[0]-u,q[2]-w)<2&&P.p.y>q[1]+1&&P.p.y<q[1]+4)){const q=L.st[0];P.p.set(THX+.5+q.pf[0],q.pf[1]+.02,T.Z+.5+q.pf[2]);P.v.set(0,0,0);P.fallY=null}}
function rtrOff(){if(rtrG){applyBright();scene.remove(rtrG);rtrG.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.isInstancedMesh)o.material.dispose()});for(const s of rtrSm)s.m.material.dispose()}rtrG=null;rtrLs=[];rtrRd=null;rtrSm=[]}
function rtrPut(L){const X=THX+.5,Z=L.T.Z+.5;for(const v of L.V){const s=L.S-v.o,b=v.c.L*.35,a=rtrAt(L.P,s+b),c=rtrAt(L.P,s-b),dx=a[0]-c[0],dz=a[2]-c[2];v.x=X+(a[0]+c[0])/2;v.z=Z+(a[2]+c[2])/2;v.y=(a[1]+c[1])/2+rtrRY;v.r=Math.atan2(-dz,dx);v.p=Math.atan2(a[1]-c[1],Math.hypot(dx,dz));v.g.position.set(v.x,v.y,v.z);v.g.rotation.order='YZX';v.g.rotation.set(0,v.r,v.p);for(const m of v.g.D)m.position.x=m.userData.x-(m.userData.o||0)+(m.userData.s===L.sd?.86*L.op:0)}}
const rtrLoc=(v,x,z)=>{const c=Math.cos(v.r),s=Math.sin(v.r),dx=x-v.x,dz=z-v.z;return[dx*c-dz*s,dx*s+dz*c]},rtrWld=(v,a,b)=>{const c=Math.cos(v.r),s=Math.sin(v.r);return[v.x+a*c+b*s,v.z-a*s+b*c]};
const rtrDoor=(L,c,a,b)=>L.op>.5&&(b>0?1:-1)===L.sd&&c.dr.find(d=>Math.abs(a-d)<.55);
/* 車廂裡的家具和牆：從最近的一邊推出去 */
function rtrBump(c,a,b){const r=.2;for(let k=0;k<2;k++)for(const[x0,x1,z0,z1]of c.sol){const p=a-x0+r,q=x1+r-a,m=b-z0+r,n=z1+r-b;if(p<=0||q<=0||m<=0||n<=0)continue;const t=Math.min(p,q,m,n);if(t===p)a-=p;else if(t===q)a+=q;else if(t===m)b-=m;else b+=n}return[a,b]}
function rtrMove(L,dt){const N=L.P.length;if(L.still){L.op=1;return}if(L.wt>0){L.wt-=dt;L.op=rtrC(L.op+(L.wt>1.2?dt:-dt*1.2));if(L.wt<=0){L.op=0;L.at=(L.at+1)%L.st.length;if(rtrRd&&rtrRd.L===L)toast('開車了，下一站：'+L.st[L.at].n);if(L.sm)rtrToot(L)}return}
  let d=rtrM(L.ss[L.at]-L.S,N);if(L.v<.5&&d<1e-6)d=N;const vm=Math.min(L.sp,Math.sqrt(1.2*d)+.25);L.v=Math.min(vm,L.v+.7*dt);const m=L.v*dt;if(m>=d&&d<5){L.S=L.ss[L.at];L.v=0;L.wt=L.wa||18;const q=L.st[L.at];if(rtrRd&&rtrRd.L===L){toast(q.n+'到了，停車十幾秒，可以下車走走');if(typeof L.lap==='number')L.lap++}else if(Math.hypot(P.p.x-THX-L.P[Math.round(q.s)%N][0],P.p.z-L.T.Z-L.P[Math.round(q.s)%N][2])<90)toast(L.n+'進站了，走進打開的車門就能搭')}else L.S=rtrM(L.S+m,N)}
function rtrToot(L){const v=L.V[0];if(ac&&Math.hypot(P.p.x-v.x,P.p.z-v.z)<160)for(const f of[440,554])tone(f,f*.96,.9,'triangle',.05)}
function rtrRide(dt){// 先用上一格的車廂位置換算玩家在車裡的座標，車移動後再換回世界座標
  let R=rtrRd;if(R&&(P.fly||dead||P.riding||thmPend))R=rtrRd=null;let a,b,h;if(R){const v=R.L.V[R.i];[a,b]=rtrLoc(v,P.p.x,P.p.z);h=P.p.y-v.y-v.c.fl-a*Math.tan(v.p);if(Math.hypot(a-R.a,b-R.b)>3){R=rtrRd=null}else R.r=v.r}
  for(const L of rtrLs){rtrMove(L,dt);rtrPut(L)}
  if(R){const L=R.L,ty=rtrM(L.V[R.i].r-R.r+Math.PI,Math.PI*2)-Math.PI,ox=P.p.x,oy=P.p.y,oz=P.p.z;let v=L.V[R.i],c=v.c;P.yaw+=ty;
    // 走到隔壁車廂
    for(const[s,n,g]of[[1,R.i-1,c.gf],[-1,R.i+1,c.gb]])if(g&&L.V[n]&&a*s>c.L/2){const[x,z]=rtrWld(v,a,b);R.i=n;v=L.V[n];c=v.c;[a,b]=rtrLoc(v,x,z);break}
    const dr=rtrDoor(L,c,a,b),w=c.hw-.2;if(dr!==undefined&&Math.abs(b)>w){a=rtrC(a,dr-.35,dr+.35);if(Math.abs(b)>c.hw+.28){const[x,z]=rtrWld(v,a,b);P.p.x=x;P.p.z=z;rtrRd=null;return}}
    else{b=rtrC(b,-w,w);[a,b]=rtrBump(c,a,b);b=rtrC(b,-w,w);const lf=c.L/2-(c.gf&&L.V[R.i-1]&&Math.abs(b)<.55?-.6:.3),lb=c.L/2-(c.gb&&L.V[R.i+1]&&Math.abs(b)<.55?-.6:.3);a=rtrC(a,-lb,lf)}
    const[x,z]=rtrWld(v,a,b);P.p.x=x;P.p.z=z;const fy=v.y+c.fl+a*Math.tan(v.p);h=Math.min(h,1.1);let y=fy+h;if(h<=0){y=h>-.7?Math.min(fy,fy+h+6*dt):fy;if(P.v.y<0)P.v.y=0;P.ground=true}P.p.y=y;P.fallY=null;R.a=a;R.b=b;/* 鏡頭在這之前就擺好了，跟著補上，才不會抖 */camera.position.x+=x-ox;camera.position.y+=y-oy;camera.position.z+=z-oz;camera.rotation.y+=ty;return}
  if(P.fly||dead||P.riding||thmPend)return;
  for(const L of rtrLs){for(let i=0;i<L.V.length;i++){const v=L.V[i],c=v.c;if(Math.abs(P.p.x-v.x)+Math.abs(P.p.z-v.z)>c.L)continue;let[a,b]=rtrLoc(v,P.p.x,P.p.z);const e=c.hw+.38;if(Math.abs(a)>c.L/2||Math.abs(b)>=e||P.p.y>v.y+3.9||P.p.y<v.y-1.6)continue;
      if(rtrDoor(L,c,a,b)!==undefined&&P.p.y>v.y+c.fl-1.3){rtrRd={L,i,a,b,r:v.r};if(!L.told){L.told=1;toast(L.still?'這列車停在站裡展示，可以從車頭走到車尾':'上車了：'+L.n+'，往前後走可以到別的車廂')}return}
      if(P.p.y>v.y+c.fl+1&&Math.abs(b)<c.hw)continue;b=(b<0?-1:1)*e;const[x,z]=rtrWld(v,a,b);P.p.x=x;P.p.z=z;return}}}
function rtrSmk(dt){rtrTm-=dt;if(rtrTm<=0){rtrTm=.22;for(const L of rtrLs){if(!L.sm||Math.hypot(P.p.x-L.V[0].x,P.p.z-L.V[0].z)>400)continue;const v=L.V[0];if(L.v<1&&Math.random()<.7)continue;let b=rtrSm[0];for(const s of rtrSm)if(s.a>b.a)b=s;const[x,z]=rtrWld(v,v.c.chx,0);b.a=0;b.x=x;b.y=v.y+v.c.chy+v.c.chx*Math.tan(v.p);b.z=z;if(ac&&L.v>1){const d=Math.hypot(P.p.x-x,P.p.z-z);if(d<90)tone(88,58,.11,'triangle',.04*(1-d/90))}}}
  for(const s of rtrSm){s.a+=dt;const q=s.a/4;s.m.visible=q<1;if(q<1){s.m.position.set(s.x+s.a*.4,s.y+s.a*1.3,s.z+s.a*.2);s.m.scale.setScalar(.6+s.a*.8);s.m.material.opacity=.7*(1-q)}}}
function rtrTick(T,F,dt){dt=Math.min(dt,.1);if(!rtrG)rtrOn(T,F());/* 車站大廳和地下月台有反射光，白天不會一片黑 */matO.uniforms.amb.value=Math.max(.03+.022*bright,.18+.52*(typeof daylight==='number'?daylight:1));rtrRide(dt);rtrSmk(dt)}
/* 站務員和旅客 */
function rtrSp(){const n={};for(const m of mobs)n[m.type]=(n[m.type]||0)+1;const A=Math.random()*6.283,r=14+Math.random()*22,x=Math.floor(P.p.x+Math.cos(A)*r),z=Math.floor(P.p.z+Math.sin(A)*r);if(!loadedAt(x,z))return;let y=Math.floor(P.p.y)+4;for(let i=0;i<9&&!(SOLID[getBlock(x,y-1,z)]&&!SOLID[getBlock(x,y,z)]);i++)y--;const b=getBlock(x,y-1,z);if(!SOLID[b]||getBlock(x,y,z)!==AIR||getBlock(x,y+1,z)!==AIR)return;if(b===GRASS){if((n.sheep||0)<5&&Math.random()<.4)spawnMob('sheep',x+.5,y+.05,z+.5);return}if(b===COBBLE||b===LEAVES||b===GLASS)return;if((n.villager||0)<9&&daylight>.2){const m=spawnMob('villager',x+.5,y+.05,z+.5);if(m){m.prof=PROFS[Math.random()*PROFS.length|0];m.home=[x+.5,y,z+.5]}}}
/* ================= train1：安特衛普中央車站、東方快車、布魯西奧螺旋橋、格倫芬南車站 ================= */
const RTRG=32,RTRA=[0,-172],RTRO=[430,-190],RTRB=[-385,-40],RTRN=[60,330];
/* 布魯西奧：半徑 70 的橋接半徑 50 的彎，繞一圈後從橋下鑽出去，再繞外圈爬回來 */
const rtrL1=(()=>{let Q=null;return()=>{if(Q)return Q;const G1=RTRG+1,B=RTRB;
  const bp=rtrSpi([B[0],B[1]-.478],1,[[0,G1+25],[12,G1+25],[444,G1+1],[830,G1+1],[1310,G1+25],[1330,G1+25]]),op=rtrOva(RTRO,240,90,G1),np=rtrOva(RTRN,200,100,G1);
  const seat=rtrTab(0x2c4c7a,0xf4f0e4,1.95),lx=(g={})=>rtrCar({L:23.45,W:2.95,H:4.2,fl:1.25,c:[0x1c2c5c,0x1c2c5c,0xd8b048,0x24386c],rf:0xc8c4b4,tr:0xd8b048,cu:0x24406a,ci:0x9a6230,cf:0x24406a,dr:[-10.95,10.95],wn:rtrWin(11.72,2.3,1.945,1.15),f:rtrSlp,gf:1,gb:1,...g}),pu=(f,g={})=>rtrCar({L:23.45,W:2.95,H:4.2,fl:1.25,c:[0x1c2c5c,0xe8dcb8,0xd8b048,0x24386c],rf:0xc8c4b4,tr:0xd8b048,ci:0xa86c34,cf:0x7a2430,dr:[-10.95,10.95],wn:rtrWin(11.72,1.9,1.95,1.45),f,gf:1,gb:1,...g});
  const mk=(g={})=>rtrCar({L:20.1,W:2.82,H:3.9,fl:1.2,c:[0x6a1420,0x6a1420,0xe0b840,0x5a1018],rf:0x8a8c90,tr:0xe8d8b0,cu:0x3a5a4a,ci:0xb08048,cf:0x4a4038,dr:[-9.2,9.2],wn:rtrWin(10.05,1.6,1.9,1.4),f:rtrTab(0x3a5a4a,0xc89858,1.9),gf:1,gb:1,...g});
  const rd=(g={})=>rtrCar({L:16.5,W:2.65,H:3.75,fl:1.1,c:[0xc8102e,0xc8102e,0xe8e8ec,0x9a0c22],rf:0xa8acb0,ci:0xe8e8ea,cf:0x50545c,sl:.7,hd:3.05,dr:[-5.6,5.6],wn:[[-4.9,-1.8],[-1.6,1.6],[1.8,4.9]],f:rtrTab(0xb02838,0xd8d8dc,1.9,.36),gf:1,gb:1,...g}),nose=(s)=>(F,B,o,hw,l)=>{rtrTab(0xb02838,0xd8d8dc,1.9,.36)(F,B,o,hw,l);B(.12,1,2.1,0x101418,s*(l+.03),2.75,0);B(.14,.5,2.5,0xe8e8ec,s*(l+.04),1.5,0);for(const z of[-.95,.95])B(.1,.2,.34,0xfff8d8,s*(l+.1),1.75,z,'i')};
  const pan=()=>rd({pan:1,ev:2.9,hd:2.85,dr:[-7,7],wn:rtrWin(8.25,2.1,2.05,1.95),cc:0xf4f4f4});
  const ic=(g={})=>rtrCar({L:26.4,W:2.9,H:4.1,fl:1.25,c:[0xb8bcc4,0xb8bcc4,0x1c50a0,0x1c50a0],rf:0x80848c,ci:0xe0e0dc,cf:0x3a4458,dr:[-8.8,8.8],wn:rtrWin(13.2,5.4,2,1.6),f:rtrTab(0x1c4a8a,0xe8e8e8,1.95,.36),gf:1,gb:1,...g}),hs=(g={})=>rtrCar({L:20,W:2.9,H:3.8,fl:1.2,c:[0x9a1428,0x9a1428,0xd8d8dc,0x9a1428],rf:0xb0b4bc,ci:0xe8e0d8,cf:0x5a2030,dr:[-8.4,8.4],wn:rtrWin(10,2.4,2.1,1.7),f:rtrTab(0x8a2038,0xe0d8cc,1.95,.36),gf:1,gb:1,...g}),hn=s=>(F,B,o,hw,l)=>{rtrTab(0x8a2038,0xe0d8cc,1.95,.36)(F,B,o,hw,l);B(.2,.8,2,0x101418,s*(l+.05),2.7,0);B(.5,1.1,2.5,0x9a1428,s*(l+.2),1.5,0)};
  const sL=(u,y,w0,w1,sd,cars,n)=>({k:'s',n,still:1,open:1,dk:1,P:rtrPath([RTRA[0]+u,RTRA[1]+w0,90],[['l',w1-w0]],[[0,RTRG+y],[999,RTRG+y]],1),st:[{s:(w1-w0)/2,n}],sd,cars});
  return Q=[
    {k:'ori',n:'東方快車',P:op,st:[{s:120,n:'東方快車月台',pf:[RTRO[0]-20,G1+1,RTRO[1]+94]}],sd:1,sp:14,sm:1,wa:22,cars:()=>[rtrLoco({L:22.6,tl:7.6,c:0x4a3020,b:0xc89838,r:.95,wh:[3.6,1.5,-.6],tr:-3,w:0x6a4028,ln:0xd8b048,R:.92,by:2.85}),rtrCar({L:23.45,W:2.95,H:4.2,fl:1.25,c:[0x1c2c5c,0x1c2c5c,0xd8b048],rf:0xc8c4b4,wn:[[-3,-1.6],[1.6,3]],gf:0,gb:0}),lx({gf:0}),lx(),pu(seat),pu(rtrBar,{gb:0})]},
    {k:'ber',n:'紅色列車',P:bp,gg:.5,br:i=>i>=10&&i<=124,st:[{s:739,n:'布魯西奧車站',pf:0}],sd:-1,sp:9.5,wa:20,cars:()=>[rd({gf:0,f:nose(1)}),rd(),rd({gb:1}),pan(),rd({gb:0,f:nose(-1)})]},
    {k:'jac',n:'蒸汽火車',P:np,st:[{s:200+Math.PI*100+100,n:'格倫芬南車站',pf:[RTRN[0]+20,G1+1,RTRN[1]-104]}],sd:1,sp:12,sm:1,wa:20,cars:()=>[rtrLoco({L:19.4,tl:7,c:0x18181a,b:0x303034,r:.91,wh:[2,.1,-1.9],ln:0xb02020,R:.82}),mk({gf:0}),mk(),mk(),mk({gb:0})]},
    {k:'sid',n:'停在側線的老車廂',still:1,open:1,P:rtrPath([RTRN[0]+70,RTRN[1]-90,180],[['l',60]],[[0,G1],[999,G1]],1),st:[{s:30,n:'側線'}],sd:1,cars:()=>[mk({c:[0x7a1a24,0xe8dcc0,0xe0b840,0x5a1018],gf:0,f:rtrTab(0x7a2430,0xf4f0e4,1.9)}),lx({L:20.1,W:2.82,H:3.9,dr:[-9.2,9.2],wn:rtrWin(10.05,2.1,1.61,1),c:[0x6a1420,0x6a1420,0xe0b840,0x5a1018],gb:0})]},
    sL(14,5,-112,38,-1,()=>[ic({gf:0}),ic(),ic(),ic({gb:0})],'國內線列車'),sL(-21,5,-112,38,-1,()=>[ic({gf:0}),ic(),ic({gb:0})],'國內線列車'),
    sL(14,-18,-112,60,-1,()=>[hs({gf:0,f:hn(1)}),hs(),hs(),hs(),hs(),hs({gb:0,f:hn(-1)})],'高速列車')]}})();
const rtrGs=(u,w,a,b,h,s,t)=>h*Math.exp(-(((u-a)/s)**2+((w-b)/t)**2)/2);
/* 天然地形（相對 G） */
function rtrN1(u,w){const cit=Math.max(rtrS((Math.abs(u)-90)/80),rtrS((w-60)/90),rtrS((-w-330)/80)),d=Math.hypot(u+405,w+22);let h=cit*(1.6*Math.sin(u/47)*Math.cos(w/39)+1.2*Math.sin((u+w)/71));const ob=Math.hypot((u-430)/1.9,w+190),nb=Math.hypot((u-60)/1.7,w-330);h*=rtrS((ob-128)/40)*rtrS((nb-140)/40)*rtrS((d-215)/50);
  h+=54*rtrS((d-222)/210)*rtrS((-u-250)/130)*(.85+.15*Math.sin(u/31+w/43));if(d<150)h+=rtrGs(u,w,RTRB[0]-45,RTRB[1]+30,11,34,40);
  h+=rtrGs(u,w,440,-292,34,48,34)+rtrGs(u,w,50,438,40,46,34)+34*rtrS((w-500)/150)+20*rtrS((-w-400)/200)+rtrGs(u,w,60,325,9,40,24);
  const lk=Math.hypot((u-330)/1.25,w-420);if(lk<74)h=Math.min(h,-7*rtrS((74-lk)/26)+3*rtrS((lk-60)/14));return Math.min(h,70)}
let rtrG1=null;const rtrGd1=()=>rtrG1||(rtrG1=rtrGrid(rtrL1().filter(L=>!L.dk),760,(u,w)=>RTRG+rtrN1(u,w)));
const rtrIn1=(u,w)=>Math.abs(u-RTRA[0])<66&&w-RTRA[1]>-130&&w<34;
function rtrC1(u,w,set){const g=rtrGd1()(u,w);if(g===null&&rtrIn1(u,w)){const a=Math.abs(u),z=w-RTRA[1];rtrCol(set,RTRG,null,a>=36&&a<=43?(a===40&&rtrM(w,6)<3?ROADL:ROAD):a>43||z>121?((u>>1)+(w>>1)&1?SBRICK:BXCO+1):COBBLE,RTRG-1);return}
  const n=RTRG+rtrN1(u,w),h=n-RTRG;rtrCol(set,n,g,h>62&&u<-200?SNOW:h>44&&hash(u,3,w)<.5?STONE:GRASS,RTRG-2)}
function rtrT1(u,w,put){const q=hash(u,17,w);if(q>.011||rtrIn1(u,w)||Math.hypot(u,w)<22)return;if(thmNear(rtrW1,u,w,-20)&&Math.hypot(u-RTRB[0],w-RTRB[1])>60)return;const g=rtrGd1()(u,w);if(g&&g[0]<7)return;const n=Math.round(RTRG+rtrN1(u,w));if(n<RTRG-1||n>RTRG+58||g&&g[0]<23)return;for(const[a,b]of[RTRO,RTRN])if(Math.abs(u-a)<95&&Math.abs(w-b)<130&&Math.abs(w-b)>60&&g)return;
  if(u<-200||w>200&&q<.007){const H=8+(q*9e4%6|0);for(let y=1;y<=H;y++)put(u,n+y,w,LOG);for(let y=3;y<=H+2;y++){const r=Math.max(0,(H+2-y)*.32*(y&1?1:.7));for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++)if(Math.hypot(a,c)<=r+.2)put(u+a,n+y,w+c,PINE)}}
  else if(q<.0055){const H=4+(q*9e4%3|0);for(let y=1;y<=H;y++)put(u,n+y,w,LOG);for(let a=-3;a<=3;a++)for(let b=-2;b<=3;b++)for(let c=-3;c<=3;c++)if(a*a+b*b*1.3+c*c<9.5+hash(u+a,b,w+c)*3-1.5)put(u+a,n+H+1+b,w+c,LEAVES)}}
/* ---------- 安特衛普中央車站 ----------
   鋼棚 186 × 66、高 43；圓頂 75；六條端點線在上層，-1 在地下 7 公尺，-2 在地下 18 公尺。大廳平面、塔樓、中庭大小為估 */
function rtrAnt(p){const S=(u,y,w)=>{const h=hash(u,y,w);return h<.72?SANDSTONE:h<.9?CSAND:BXCO+1},I=TERRA+2,W=BXCO,L=BXCO+1,vd=(u,w)=>Math.abs(u)<=9&&w>=-60&&w<=36;
  const yr=u=>6+37*Math.sqrt(Math.max(0,1-(u/33.4)**2));
  // 三層月台
  for(let u=-33;u<=33;u++)for(let w=-120;w<=66;w++){const a=Math.abs(u),e=a===33||w===-120||w===66,v=vd(u,w),cl=(a===11||a===23)&&rtrM(w,12)===0,s1=w<=38,tk=a>=13&&a<=15||a>=20&&a<=22,lp=rtrM(w,8)===4&&(a===17||a===28||a===5);
    for(let y=-20;y<=5;y++){let k=AIR;if(y===-20)k=BXCO+2;else if(e)k=y<0?(y%4===0?BXCO+2:BXCO+1):y===0||y===4?L:y<4&&w!==66&&rtrM(w,6)>1&&rtrM(w,6)<5?GLASS:S(u,y,w);else if(y===-19)k=tk?COBBLE:BXCO+2;else if(y===-18)k=tk?AIR:a===12||a===16||a===19||a===23?BXCO+6:BXCO+1;else if(y===-9)k=v?AIR:BXCO+2;else if(y===-8)k=v?AIR:tk&&s1?COBBLE:BXCO+2;else if(y===-7)k=v||tk&&s1?AIR:s1&&(a===12||a===16||a===19||a===23)?BXCO+6:BXCO+1;else if(y===-1)k=v?AIR:BXCO+2;else if(y===0)k=v?AIR:(u+w)&1?BXCO+1:CALCITE;else if(y===4)k=v?AIR:s1&&(tk||a>=24&&a<=26)?COBBLE:lp?GLOW:BXCO+2;else if(y===5)k=v?AIR:s1&&(tk||a>=24&&a<=26)?AIR:s1&&(a===12||a===16||a===19||a===23||a===27)?BXCO:(u>>1)+(w>>1)&1?BXCO+1:SANDSTONE;
      if(cl&&y!==-18&&k===AIR&&!v)k=BXCO+1;if(lp&&(y===-10&&!v||y===-2&&!v||y===-9&&false))k=GLOW;p(u,y,w,k)}}
  // 中庭欄杆
  for(const y of[-6,1,6]){for(let w=-61;w<=37;w++)for(const s of[-1,1])if(!(y===1&&s<0&&w>=29&&w<=31||y===-6&&s>0&&w>=27&&w<=29))p(s*10,y,w,BXPN);for(let u=-9;u<=9;u++){p(u,y,-61,BXPN);if(!(y===6&&u<=-5&&u>=-8||y===1&&u>=5&&u<=8))p(u,y,37,BXPN)}}
  const st=(u0,u1,y,w,n)=>{for(let i=0;i<n;i++)for(let u=u0;u<=u1;u++){p(u,y-i,w-i,BXCO+1);p(u,y-i-1,w-i,BXCO+2);if(u===u0||u===u1)p(u,y-i+1,w-i,BXPN)}};st(-9,-4,4,36,5);p.box(-9,0,29,-4,0,31,BXCO+1);for(let u=-9;u<=-4;u++)p(u,1,28,BXPN);for(let w=29;w<=31;w++)p(-4,1,w,BXPN);
  st(4,9,-1,36,7);p.box(4,-7,27,9,-7,29,BXCO+1);for(let w=27;w<=29;w++)p(4,-6,w,BXPN);st(4,9,-8,26,11);
  for(const s of[-1,1])for(const w of[44]){p.box(s*28,-17,w,s*28,7,w,GLIFT);for(const y of[-17,-6,1,6])for(const d of[-1,1])p(s*28+d,y+2,w,LANTERN)}
  // 商店：鑽石區就在旁邊
  for(const s of[-1,1])for(let w=-110;w<=20;w+=10){p.box(s*30,1,w,s*30,3,w+7,GLASS);p(s*30,3,w+3,GLOW);p(s*31,1,w+2,rtrM(w,20)?PRISM:GOLDL);p(s*31,1,w+5,BOOKSH)}
  // 側牆與鋼棚
  for(let w=-120;w<=66;w++)for(const s of[-1,1])for(let y=6;y<=13;y++){const q=rtrM(w,6);p(s*33,y,w,q===0||y===13||y===6?S(w,y,3):y<11||y===11&&q!==1&&q!==5||y===12&&q===3?GLASS:S(w,y,4))}
  for(let u=-33;u<=33;u++){const a=Math.abs(u),y1=Math.round(yr(a)),y0=Math.min(y1,Math.round(yr(a+1))+1);for(let w=-120;w<=66;w++){const rb=rtrM(w,6)===0,q=rtrM(w,12)===0;for(let y=Math.max(13,y0);y<=y1;y++)p(u,y,w,rb||rtrM(u,5)===0&&a>6?I:a>6&&a<12||a>22?(rtrM(w,2)&&a>22?BXCO+2:GLASS):GLASS);if(rb&&y0-1>13)p(u,y0-1,w,I);if(q&&y0-2>13)p(u,y0-2,w,I);if(a<=6){p(u,y1+3,w,a===6||rb?I:GLASS);if(a===6)for(let y=y1+1;y<y1+3;y++)p(u,y,w,rb?I:GLASS)}}
    // 北端的大扇窗、南端的石牆和時鐘
    for(let y=6;y<y1;y++){if(y>=15){const g=Math.atan2(y-14,u),r=Math.hypot(u,y-14);p(u,y,-120,y===15||rtrM(Math.round(g*9.55),5)===0&&r>9||Math.abs(r-9)<.6||Math.abs(r-19)<.6?I:GLASS)}else p(u,y,-120,a===11||a===18||a===31||a===32?I:AIR);const dc=Math.hypot(u,y-22),ar=a<=6&&y<13+Math.sqrt(Math.max(0,36-a*a))*.6||a>=14&&a<=20&&y<12||a>=25&&a<=30&&y<11,wi=y>24&&y<y1-4&&rtrM(u,7)>1&&a>7&&y<38;p(u,y,66,ar?AIR:dc<3.2?dc>2.4?GOLDL:u===0&&y>=22||y===22&&u>=0?BXCO+3:W:dc<4.4?GOLDL:wi?SGLASS+1:y%9===0?L:S(u,y,7))}}
  // 大廳與上層大廳相接：地面層走廊、上層地板
  for(let u=-33;u<=33;u++)for(let w=67;w<=111;w++){const a=Math.abs(u);p(u,0,w,a<=17&&w>=88?((u>>2)+(w>>2)&1?BXCO+3:CALCITE):BXCO+1);if(w<=86){for(let y=1;y<=4;y++)p(u,y,w,a>=12&&a<=15||a>19?(y===4?BXCO+2:AIR):S(u,y,w));p(u,5,w,(u+w)&1?CALCITE:BXCO+2);for(let y=6;y<=14;y++)p(u,y,w,AIR)}}
  for(const s of[-1,1]){p.box(s<0?-15:12,1,66,s<0?-12:15,3,66,AIR);p.box(s<0?-15:12,1,87,s<0?-12:15,3,87,AIR);for(const w of[70,76,82])p(s*13,4,w,GLOW)}
  // 中央大廳：牆高 36，圓頂 75
  const wl=(u,y,w,x,fr)=>{const a=Math.abs(x),r=Math.hypot(a,Math.max(0,y-18));if(y>=14&&y<=30&&r<=11.4)return r>10.4||y===14?GOLDL:a%4===0||y%5===0?W:rtrM(x+y,9)===0?SGLASS+1:GLASS;if(y===7||y===12||y===33||y===36)return fr&&y!==36&&a%4===2?GLOW:L;return a%6===5&&y>7?W:S(u,y,w)};
  for(let y=1;y<=36;y++)for(let t=-19;t<=19;t++){for(const d of[0,1]){p(t,y,111-d,wl(t,y,111,t,d));if(y>5||d)p(t,y,74+d,y>5?wl(t,y,74,t,d):S(t,y,74));for(const s of[-1,1])p(s*(19-d),y,92+Math.round(t*17/19),wl(s*19,y,92+t,t,d))}}
  p.box(-17,1,88,17,36,109,AIR);p.box(-17,6,76,17,36,87,AIR);p.box(-9,6,74,9,13,75,AIR);
  for(const c of[-9,0,9])for(let x=-2;x<=2;x++){for(let y=1;y<=(Math.abs(x)===2?5:6);y++)p.box(c+x,y,110,c+x,y,111,AIR);p(c+x,7,112,GOLDL)}
  for(let i=1;i<=4;i++)for(let u=-8;u<=8;u++){p(u,i,92-i,CALCITE);for(let y=1;y<i;y++)p(u,y,92-i,L)}for(let u=-8;u<=8;u++)p(u,5,87,CALCITE);for(const s of[-1,1]){for(let u=9;u<=17;u++)p(s*u,6,86,BXWA+3);for(let i=1;i<=4;i++){p(s*8,i+1,92-i,BXWA+3)}p.box(s*9,1,93,s*9,3,93,W);p(s*9,4,93,LPOST);p(s*9,5,93,LHEAD)}for(let u=-17;u<=17;u++)if(Math.abs(u)>8)for(let y=1;y<=5;y++)if(!(Math.abs(u)>=12&&Math.abs(u)<=15&&y<=3))p(u,y,87,y===5?CALCITE:W);
  for(const[u,w]of[[-16,90],[16,90],[-16,106],[16,106],[-16,78],[16,78]]){const y0=w<87?6:1;p.box(u,y0,w,u,30,w,CALCITE);p(u,31,w,GOLDL);for(const[a,b]of[[0,1],[0,-1],[u<0?1:-1,0]])p(u+a,y0,w+b,L)}
  // 圓頂：方座、有窗的鼓座、圓殼、燈籠頂。內側看得到 GLOW 格子
  const C=92;for(let u=-19;u<=19;u++)for(let w=74;w<=111;w++){const d=Math.hypot(u,w-C);if(d>15.4)p(u,37,w,d<16.6?GOLDL:W);if((Math.abs(u)===19||w===74||w===111)){p(u,38,w,(u+w)&1?W:BXWA+3)}}
  for(let y=37;y<=47;y++)p.disc(0,y,C,16.6,(a,c)=>{const g=Math.round((Math.atan2(c,a)+Math.PI)*16.6/1.55),m=rtrM(g,4);return y===38&&m===0||y===47&&m===2?GLOW:y===37||y===47?W:m>=2&&y>39&&y<46?GLASS:m===0?W:SANDSTONE},15.2);
  for(let a=-17;a<=17;a++)for(let c=-17;c<=17;c++){const d=Math.hypot(a,c);if(d>16.8)continue;const f=x=>x>=16.8?0:19*Math.sqrt(1-(x/16.8)**2),y1=Math.round(f(d)),y0=Math.min(y1,Math.round(f(d+1.2))),g=Math.atan2(c,a),rb=Math.abs(Math.sin(g*4))<.17;for(let y=y0;y<=y1;y++)p(a,48+y,C+c,rb?GOLDL:BXCO+2);if(d<15.6&&d>2.5)p(a,47+Math.round(f(d+1.2))-1,C+c,rtrM(Math.round(d),4)===0&&rtrM(Math.round(g*8),3)===0?GLOW:CALCITE)}
  for(let y=66;y<=70;y++)p.disc(0,y,C,2.2,(a,c)=>y===66||y===70?W:Math.abs(a)===Math.abs(c)?W:GLASS,1.2);p.disc(0,71,C,1.6,BXCO+2);p.box(0,72,C,0,73,C,BXCO+2);p(0,74,C,GOLDL);p(0,75,C,BXWA+3);for(let y=24;y<=64;y++)p(0,y,C,CHAIN);p.disc(0,23,C,2.4,GOLDL,1.4);p.disc(0,22,C,2.4,SEALAN,1.4);p(0,23,C,GOLDL);for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])p(a,23,C+c,GOLDL);
  // 正面的山牆、八座小塔、兩翼
  for(let u=-13;u<=13;u++){const h=36+Math.round(8*Math.pow(1-Math.abs(u)/14,.6));for(let y=37;y<=h;y++)p(u,y,111,y===h?GOLDL:Math.hypot(u,y-39)<2.3?W:S(u,y,111));p(u,h+1,111,Math.abs(u)<1?BXWA+3:L)}
  for(const[a,c]of[[-19,110],[19,110],[-19,75],[19,75]]){for(let y=1;y<=46;y++)p.disc(a,y,c,3.2,(i,j)=>y%9===0?L:y>38&&y<45&&(i===0||j===0)?GLASS:S(a+i,y,c+j),y>5&&(c<80)||c>80?2:-1);for(let i=0;i<=6;i++)p.disc(a,47+i,c,3.6*Math.sqrt(1-(i/6.6)**2),BXCO+2);p.box(a,54,c,a,56,c,GOLDL)}
  for(const s of[-1,1]){for(let x=20;x<=33;x++)for(let w=68;w<=108;w++){const e=x===33||w===68||w===108,m=Math.min(33-x,w-68,108-w),R=20+Math.min(6,m*2),u=s*x;p(u,0,w,(u+w)&1?BXCO+3:CALCITE);if(e)for(let y=1;y<=20;y++){const t=x===33?w-68:x-20,q=rtrM(t,5);p(u,y,w,y===20||y===7||y===13?L:(q===2||q===3)&&y%7>1&&y%7<6?GLASS:q===0?W:S(u,y,w))}else for(let y=1;y<=19;y++)p(u,y,w,y===7||y===13?(rtrM(x,5)===2&&rtrM(w,5)===2?GLOW:SANDSTONE):AIR);p(u,R,w,m>=3?BXCO+1:BXCO+2);if(m<3&&m>=0)p(u,R-1,w,BXCO+2)}
    // 側翼一樓開門通大廳；東翼是咖啡廳
    p.box(s<0?-20:18,1,98,s<0?-18:20,4,101,AIR);p.box(s<0?-31:22,1,108,s<0?-29:24,3,108,AIR);for(let w=72;w<=104;w+=5)for(const x of[24,29]){if(w>=96&&w<=102)continue;p(s*x,1,w,DTAB);p(s*x-1,1,w,BXWD+2,s<0?0:0);p(s*x,6,w,CHAIN);p(s*x,5,w,LANTERN)}}
  for(const s of[-1,1])for(let w=98;w<=101;w++)p(s*19,0,w,CALCITE);p.box(24,1,71,30,1,71,BXWD+9);p.box(24,1,69,30,4,69,BOOKSH);
  // 售票口與長椅
  for(const s of[-1,1]){for(let w=92;w<=96;w++){p(s*17,1,w,BXWD+9);p(s*17,2,w,BXPN+1);p(s*17,3,w,GOLDL)}for(const w of[103,105])for(let u=4;u<=8;u++)p(s*u,1,w,BXWD+2,w===103?3:2)}
  for(const s of[-1,1])for(let w=-104;w<=30;w+=12)for(const a of[17,29]){p(s*a,6,w,BXPN+1);p(s*a,7,w,BXPN+1);p(s*a,8,w,LANTERN);p(s*a,6,w+4,BXWD+10)}
  // 兩旁的街屋：荷蘭式階梯山牆（通用樣式）
  const HC=[SANDSTONE,BRICK,W,BXCO+1,TERRA+1,CSAND];for(const s of[-1,1])for(let n=0;n<28;n++){const w0=-118+n*8,H=13+(hash(n,s,5)*3|0)*3,K=HC[hash(n,s,9)*6|0];for(let i=0;i<8;i++)for(let x=47;x<=58;x++){const u=s*x,w=w0+i,f=x===47||x===58,e=i===0||i===7,q=Math.min(i,7-i);if(f)for(let y=1;y<=H;y++)p(u,y,w,y%4===0?L:e?K:(i===2||i===5)&&y%4!==1||y<4&&i===4&&x===47?(y<4&&i===4?BXWD+9:GLASS):K);else if(e)for(let y=1;y<=H;y++)p(u,y,w,K);const g=H+1+q*2;if(f)for(let y=H+1;y<=g+1;y++)p(u,y,w,y===g+1?L:K);else{p(u,H+1+q,w,BXCO+2);p(u,H+q,w,BXCO+2)}}if(n%2===0){p.box(s*45,1,w0,s*45,3,w0,LPOST);p(s*45,4,w0,LHEAD)}}
  p.chest(15,1,107,4,1);p.chest(-18,6,58,4,1);p.chest(0,-17,-50,5,2)}
/* ---------- 東方快車的月台（車站是想像的小站） ---------- */
function rtrOri(p){for(let u=-78;u<=78;u++)for(let w=2;w<=9;w++){p(u,1,w,w===2?BXCO:(u+w)&1?BXCO+1:SBRICK)}for(let u=-78;u<=78;u++)p(u,1,10,rtrM(u,8)<4?BXSL+9:AIR);
  for(let u=-70;u<=70;u+=10){p.box(u,2,6,u,6,6,BXPN+1);p(u,5,5,LANTERN)}for(let u=-74;u<=74;u++)for(let w=3;w<=9;w++)p(u,7+(w<6?0:0),w,rtrM(u,10)===0||w===3||w===9?BXWD+8:GLASS);for(let u=-74;u<=74;u++)p(u,6,3,u&1?BXWD+9:BXWA+3);
  rtrBl(p,-16,11,16,22,6,(u,y,w)=>y<2?SBRICK:hash(u,y,w)<.12?TERRA+2:BRICK,{fh:8,bay:4,k2:SANDSTONE,r:BXCO+2,ov:1,fl:BXCO+1,dr:[[-1,11],[-1,22]]});for(let u=-2;u<=2;u++)for(let y=8;y<=13;y++)for(let w=14;w<=18;w++)p(u,y,w,Math.abs(u)===2||w===14||w===18?(y===11&&(u===0||w===16)?BXCO:SANDSTONE):AIR);for(let i=0;i<4;i++)p.disc(0,14+i,16,3-i*.8,BXCO+2);p(0,18,16,GOLDL);
  for(const u of[-12,-8,8,12]){p(u,1,19,BXWD+2,2);p(u,1,16,DTAB)}p.box(-15,1,13,-10,1,13,BXWD+9);p.box(-15,2,13,-10,3,13,BXPN+1);for(const u of[-40,40])for(let i=0;i<4;i++)p(u+i,2,8,BXWD+2,2);for(const u of[-55,-25,28,58])p.box(u,2,8,u+1,2,8,BARREL);
  // 站前廣場
  for(let u=-26;u<=26;u++)for(let w=23;w<=36;w++)p(u,0,w,Math.hypot(u,w-30)<5?CALCITE:COBBLE);p.disc(0,1,30,3.4,rtrK1(BXCO+1),2.4);p.disc(0,1,30,2.3,WATER);p.box(0,1,30,0,3,30,CALCITE);for(const u of[-20,-10,10,20]){p.box(u,1,34,u,3,34,LPOST);p(u,4,34,LHEAD)}p.chest(12,1,13,4,1);p.chest(70,2,8,4,1)}
const rtrK1=k=>()=>k;
/* ---------- 布魯西奧：長 110、半徑 70、九拱各 10 公尺 ---------- */
function rtrBru(p){const P=rtrL1()[1].P,B=RTRB,K=(u,y,w)=>{const h=hash(u,y,w);return h<.5?BXCO+1:h<.75?STONE:h<.9?SBRICK:COBBLE};const g1=RTRG;
  for(let u=48;u<=76;u++)for(let w=-54;w<=54;w++){const r=Math.hypot(u,w+.478),d=r-70,f=Math.atan2(w+.478,u)*70;/* 路線往北挪半格，車站的直線才會對齊方塊 */if(Math.abs(d)>3.1||Math.abs(f)>57)continue;const s=67.2+f,q=rtrAt(P,s),t=Math.floor(q[1]+1e-6)-1-g1,m=rtrM(f+6.1,12.2)-6.1,pr=Math.abs(m)>5||Math.abs(f)>54.5,cr=t-3;p(u,t,w,Math.abs(d)>2.2?BXCO+1:COBBLE);if(Math.abs(d)>2.2)p(u,t+1,w,BXCO+1);for(let y=-2;y<t;y++){if(!pr&&y<=cr-5+Math.sqrt(Math.max(0,25-m*m))){continue}p(u,y,w,y===t-1&&Math.abs(d)>1.8?BXCO+1:!pr&&y<cr-4+Math.sqrt(Math.max(0,31-m*m))?BXCO+1:K(u,y,w))}}
  // 車站：外圈南邊的直線段
  const c=rtrAt(P,739),U=Math.round(c[0]-B[0]),Z=Math.round(c[2]-B[1]),q=rtrOf(p,U,1,Z);for(let u=-50;u<=50;u++){for(let w=2;w<=7;w++)q(u,1,w,w===2?BXCO:BXCO+1);for(let w=2;w<=9;w++)q(u,0,w,w<8?STONE:COBBLE)}
  rtrBl(q,-8,8,8,17,8,(u,y,w)=>y<2?STONE:y<5?BXCO:BXWD+1,{fh:5,bay:4,k2:BXWD+8,r:STONE,ov:2,fl:BXCO+1,dr:[[-1,8],[-1,17]]});for(const u of[-44,-24,24,44]){q.box(u,2,6,u,4,6,LPOST);q(u,5,6,LHEAD)}for(let i=0;i<3;i++){q(-16+i,2,6,BXWD+2,2);q(16+i,2,6,BXWD+2,2)}q.chest(6,1,14,4,1);
  // 圈裡的牧場石屋；高度跟著地形
  for(const[a,b,x,z]of[[14,-6,9,7],[30,14,7,8],[-22,4,8,6]]){const y=Math.max(...[[0,0],[x,0],[0,z],[x,z]].map(([i,j])=>Math.round(rtrN1(B[0]+a+i,B[1]+b+j))));const h=rtrOf(p,a,y,b);h.box(0,-4,0,x,0,z,STONE);rtrBl(h,0,0,x,z,4,rtrStn,{bay:4,k2:BXWD+8,r:STONE,ov:1,dr:[[x>>1,0]]})}
  p.chest(46,1+Math.round(rtrN1(B[0]+46,B[1]+4)),4,0,2)}
const rtrStn=(u,y,w)=>{const h=hash(u,y,w);return h<.5?STONE:h<.8?COBBLE:h<.95?SBRICK:BXCO+2};
/* ---------- 格倫芬南車站：1901 年的瑞士木屋式站房、兩座月台、信號樓 ---------- */
function rtrGln(p){for(let u=-64;u<=64;u++){for(let w=-8;w<=-2;w++)p(u,1,w,w===-2?BXCO:w===-8?COBBLE:BXCO+1);for(let w=2;w<=8;w++)p(u,1,w,w===2||w===8?BXCO:BXCO+1);if(rtrM(u,9)===0){p(u,2,-8,FENCE)}else if(Math.abs(u)>24)p(u,2,-8,FENCE)}
  // 站房：灰泥牆、大出簷、紅色木作
  rtrBl(p,-13,-18,13,-9,5,(u,y,w)=>y<2?COBBLE:y===4?TERRA+2:BXCO,{fh:8,bay:4,k2:TERRA+2,r:BXCO+2,ov:3,fl:BXWD+9,dr:[[-6,-9],[5,-9],[-1,-18]]});for(let u=-13;u<=13;u++)for(let w=-8;w<=-6;w++)if(w>-8)p(u,6-(w>-7?1:0),w,BXCO+2);for(const u of[-13,-6,0,7,13])p.box(u,2,-6,u,4,-6,TERRA+2);p(-4,2,-13,LANTERN);p.box(0,1,-17,0,5,-10,BXCO);p.box(0,1,-14,0,3,-13,AIR);
  for(let u=-12;u<=-3;u+=3)p(u,1,-16,DTAB);for(let u=3;u<=11;u++)p(u,1,-17,u%2?BOOKSH:BXWD+9);p(4,1,-12,BXWD+9);p(4,2,-12,LANTERN);
  // 信號樓：下層磚、上層玻璃，有十五支控制桿
  {const q=rtrOf(p,34,1,-15);q.box(0,0,0,8,3,5,(u,y,w)=>u===0||u===8||w===0||w===5?BRICK:AIR);q.box(0,4,0,8,4,5,BXWD+9);for(let u=0;u<=8;u++)for(let w=0;w<=5;w++){const e=u===0||u===8||w===0||w===5;for(let y=5;y<=8;y++)q(u,y,w,e?(y===5?TERRA+2:y===8?TERRA+2:u%8===0&&w%5===0?BXCO:GLASS):AIR);for(let y=0;y<3;y++);}for(let i=-1;i<=9;i++)for(let j=-1;j<=6;j++){const v=Math.min(j+1,6-j);q(i,9+v,j,BXCO+2)}for(let u=1;u<=7;u++)q(u,5,4,BXPN+1);q.box(1,1,1,1,8,1,GLIFT);q.box(-1,1,2,0,2,2,AIR);q(4,8,2,LANTERN)}
  for(const u of[-50,-30,-16,18,50])for(const w of[-7,5]){p.box(u,2,w,u,4,w,LPOST);p(u,5,w,LHEAD)}for(const u of[-40,-26,22])for(let i=0;i<3;i++)p(u+i,2,-7,BXWD+2,3);
  // 跨線木橋
  {const a=-34;for(let i=0;i<=5;i++){for(const x of[0,1]){p(a+x-0,2+i,-8-0+0,2+i<7?AIR:AIR)}}for(let i=0;i<6;i++)for(const x of[0,1]){p(a-6+i,2+i,-5+x,BXWD+9);p(a-6+i,2+i,4+x,BXWD+9)}for(let w=-5;w<=5;w++)for(const x of[0,1]){p(a+x,7,w,BXWD+9)}for(let w=-5;w<=5;w++){if(w<-3||w>3){p(a+2,8,w,FENCE);continue}p(a-1,8,w,FENCE);p(a+2,8,w,FENCE)}}
  p.chest(11,1,-11,0,1);p.chest(41,6,-14,0,2);
  for(let u=-3;u<=3;u++)for(let w=-34;w<=-19;w++)p(u,0,w,COBBLE)}
const RTRB1={antw:rtrAnt,orient:rtrOri,brusio:rtrBru,glenst:rtrGln};
const rtrW1=thmAdd({k:'train1',real:1,H:112,n:'真實比例・世界鐵道',sn:'環球火車票',d:'安特衛普中央車站、東方快車、瑞士的螺旋高架橋和蘇格蘭的蒸汽火車，三班車都能搭，1 格就是 1 公尺',in:'前面有圓頂的就是安特衛普中央車站；往東是東方快車，往西是瑞士，往南是蘇格蘭',R:760,G:RTRG,sp:[0,4,0,.12],fr:[8,2],fb:BXCO+4,pad:5,col:rtrC1,trees:rtrT1,spawn:rtrSp,tick(dt){rtrTick(rtrW1,rtrL1,dt)},clear(){rtrOff()},
 onStamp(n,N){if(n>=N)achieve('rtrone')},
 marks:[{k:'antw',n:'安特衛普中央車站',h:'圓頂 75 公尺、鋼棚長 186 公尺，中庭往下還有兩層月台',u:RTRA[0],w:RTRA[1],r:100,br:138,nf:1,lod:2,a:[0,126]},
  {k:'orient',n:'東方快車月台',h:'等車進站、車門打開就走進去；臥車、餐車和鋼琴酒吧都能逛',u:RTRO[0],w:RTRO[1]+90,r:30,br:84,nf:1,lod:2,a:[0,40]},
  {k:'brusio',n:'布魯西奧螺旋高架橋',h:'紅色列車繞一圈，從自己走過的橋下鑽出來',u:RTRB[0],w:RTRB[1],r:78,br:190,nf:1,lod:2,a:[-4,178]},
  {k:'glenst',n:'格倫芬南車站',h:'等蒸汽火車進站，或到側線的老車廂裡坐一下',u:RTRN[0],w:RTRN[1]-100,r:30,br:72,nf:1,lod:2,a:[0,-30]}],
 zone:(u,w)=>u<-150?'瑞士波斯基亞沃谷':w>150?'蘇格蘭高地':u>150?'東方快車沿線':'安特衛普',loot:rtrLT,
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#a8c8e0',0,0,120,72);R('#6a9a5a',0,50,120,22);g.fillStyle='#d8c898';g.fillRect(30,24,60,28);g.fillStyle='#6a6c74';g.beginPath();g.arc(60,24,15,Math.PI,0);g.fill();R('#d8b048',59,3,2,8);g.fillStyle='#4a5a6a';g.beginPath();g.arc(60,42,9,Math.PI,0);g.fill();R('#4a5a6a',51,42,18,10);for(const x of[32,82]){R('#c8b888',x,14,6,38);R('#6a6c74',x,10,6,5)}R('#1c2c5c',4,56,34,9);R('#1c2c5c',40,56,34,9);R('#d8b048',4,58,70,1);for(let i=0;i<8;i++)R('#f8e8b0',7+i*8.6,59,5,3);R('#4a3020',76,55,30,9);R('#181818',98,49,4,7);R('#3a3a3a',0,66,120,2);g.fillStyle='#fff';for(let i=0;i<4;i++){g.beginPath();g.arc(98-i*8,45-i*3,3+i,0,7);g.fill()}}});
for(const m of rtrW1.marks)m.build=RTRB1[m.k];
ACHV.push(['rtrone','環球鐵道迷','走遍世界鐵道的四個地標']);
/* ================= train2：約克車庫與 A4、大吉嶺小火車、新幹線 0 系、環貝加爾湖 ================= */
const RTR2G=32,RTRY=[0,-170],RTRYL=[0,-315],RTRD=[-390,-40],RTRK=[130,500],RTRI2=[480,-150];
/* 流線型的 A4：外殼是斜的車鼻，側裙蓋住汽缸。長 21.65 公尺（含煤水車） */
function rtrA4(c,o={}){const B=rtrBld(),l=10.825,k=0x18181a,t=7.4,cb=-l+t+.3;for(let i=0;i<14;i++){const x=l-.5-i*.19,h=.5+2.75*Math.pow(i/13,.62);B(.2,h,1.5+Math.min(1,i*.09),c,x,.75+h/2,0)}const x0=cb+2.2,x1=l-3.1;B(x1-x0,1.7,2.5,c,(x0+x1)/2,2.05,0);B.cy(1.02,x1-x0,c,(x0+x1)/2,2.75,0,'x',22);B(x1-x0-.4,.05,2.56,o.t||0xd8d0b0,(x0+x1)/2,1.22,0);B(x1-x0,.25,2.6,0x7a1a20,(x0+x1)/2,1.08,0);
  B(1.7,.5,.9,k,l-3.1,3.72,0,'o',.06);B(2.2,.7,.6,k,l-4.6,3.7,0);B(.05,.5,.05,0xd8b048,l-5.9,3.8,0);B(2.3,2.3,2.62,c,cb+1.1,2.3,0);for(const s of[-1,1]){B(1.3,.7,.03,0xbfe0f0,cb+1.2,3.1,s*1.32,'g');B(1.1,.28,.04,o.t||0xd8d0b0,x0+2.6,2.35,s*1.27);for(const x of[2.7,.6,-1.5]){const X=x-.2;B.cy(1.01,.13,0x8a1a20,X,1.01,s*.76,'z',22);B.cy(.8,.15,k,X,1.01,s*.76,'z',22);for(let a=0;a<5;a++)B(1.7,.07,.17,0x8a1a20,X,1.01,s*.76,'o',a*Math.PI/5)}B(4.6,.14,.07,0xc0c0c8,.4,.76,s*.98);for(const x of[l-1.6,l-3.4])B.cy(.48,.12,0x8a1a20,x,.48,s*.74,'z',14);B.cy(.55,.12,0x8a1a20,cb+1.1,.55,s*.74,'z',14);B.cy(.22,.4,0x303034,l-.1,1.05,s*.86,'x',10);B.cy(.22,.4,0x303034,-l+.1,1.05,s*.86,'x',10)}B(2.5,.14,2.7,k,cb+1.1,3.62,0);B(2.4,.2,1.8,k,cb+1.1,3.78,0);
  const T=-l+t/2-.05;B(t-.7,2.1,2.6,c,T,2.15,0);B(t-1.2,.4,2.1,0x0a0a0a,T,3.35,0);B(t-.7,.05,2.64,o.t||0xd8d0b0,T,1.22,0);for(const x of[-2.5,-.85,.85,2.5])for(const s of[-1,1])B.cy(.6,.12,0x8a1a20,T+x,.6,s*.74,'z',14);B(.08,.16,.3,0xfff4c8,l-.35,1.6,0,'i');
  return{L:21.65,hw:1.27,fl:1.2,dr:[],sol:[],chy:4.1,chx:l-4.1,mk:()=>{const g=B.end();g.D=[];return g}}}
/* 大吉嶺 B 型小蒸汽車：煤箱在鍋爐前面，車頂平台上可以站人（尺寸為估） */
function rtrBcl(){const B=rtrBld(),c=0x2a4a8a,k=0x18181a,r=0xb02820;B(5.4,.25,1.5,r,0,.75,0);B.cy(.48,2.4,c,.7,1.5,0,'x',16);B.cy(.5,.5,k,1.9,1.5,0,'x',16);B(2,.8,1.7,c,.6,1.15,0);B.cy(.16,.9,k,1.9,2.25,0,'y',12,.2);B.cy(.2,.3,0xc8a030,.6,2.1,0,'y',10);B(1.6,1.5,1.8,c,-1.5,1.6,0);B(2,.1,2,k,-1.5,2.75,0);for(const s of[-1,1])for(const x of[-2.2,-.8])B(.08,1.4,.08,k,x,2.05,s*.86);B(.9,.7,1.7,0x101010,2.7,1.2,0);B(.9,.08,1.6,k,2.7,1.6,0);for(const x of[-.7,.9])for(const s of[-1,1]){B.cy(.33,.1,r,x,.33,s*.32,'z',14);B(1.9,.08,.06,0xc0c0c8,.1,.33,s*.44)}B(.1,.24,.24,0xfff4c8,3.16,1.75,0,'i');B(.12,.3,1.5,r,3.2,.7,0);return{L:6.4,hw:.9,fl:.8,dr:[],sol:[],chy:2.8,chx:1.9,mk:()=>{const g=B.end();g.D=[];return g}}}
/* 新幹線 0 系：先頭車 25.15、中間車 25、寬 3.38。車鼻是橢球 */
const rtr0b=(B,o,hw,l,s)=>{const D=o.dr.map(x=>[x-.45,x+.45]);for(const[a,b]of rtrGapd(-l+.05,l-.05,D))B(b-a,.2,.03,0x1c4a98,(a+b)/2,1.9,s*(hw+.012));for(const[a,b]of rtrGapd(-l+.05,l-.05,D.concat(o.wn)))B(b-a,.65,.03,0x1c4a98,(a+b)/2,2.325,s*(hw+.012))};/* 藍帶只畫在窗戶之間 */
const rtr0c=(g={})=>rtrCar({L:25,W:3.38,H:3.98,fl:1.25,sl:.75,hd:2.65,ev:3.35,c:[0xf0efe6,0xf0efe6,0x1c4a98,0xe4e4dc],rf:0xd8d8d0,ci:0xe8e2d4,cf:0x6a6a70,bg:8.75,dr:[-11.4,11.4],wn:rtrWin(12.5,2.5,1.02,.8),f:(F,B,o,hw,l)=>{for(const s of[-1,1]){rtr0b(B,o,hw,l,s);B(o.L-.1,.35,.03,0x1c4a98,0,.95,s*(hw+.012));for(const d of o.dr)B(.02,.02,.02,0x1c4a98,d,1,s*hw)}rtrRow(0x3a5a8a,0x4a6a9a,.94)(F,B,o,hw,l)},gf:1,gb:1,...g});
function rtr0h(s){const base=rtrCar({L:20.4,W:3.38,H:3.98,fl:1.25,sl:.75,hd:2.65,ev:3.35,c:[0xf0efe6,0xf0efe6,0x1c4a98,0xe4e4dc],rf:0xd8d8d0,ci:0xe8e2d4,cf:0x6a6a70,bg:7.6,dr:[-s*9.1],wn:rtrWin(10.2,2.5,1.02,.8),gf:s<0?1:0,gb:s>0?1:0,f:(F,B,o,hw,l)=>{for(const z of[-1,1]){rtr0b(B,o,hw,l,z);B(o.L+2,.35,.03,0x1c4a98,s,.95,z*(hw+.012))}
    B.sp(4.75,1.9,1.69,0xf0efe6,s*l,2.05,0);B.sp(4.6,.75,1.71,0x1c4a98,s*l,2.2,0);B(4,.7,2.6,0x9a9a9c,s*(l+1.7),.75,0);B.sp(.42,.42,.42,0xe8e4d8,s*(l+4.45),2.0,0);for(const z of[-.72,.72])B.sp(.22,.2,.3,0xfff4c8,s*(l+3.85),1.78,z*1.05);for(const z of[-.55,.55])B(1.3,.06,.9,0x203040,s*(l+1.95),3.42,z,'o',-s*.5);rtrRow(0x3a5a8a,0x4a6a9a,.94)(F,B,o,hw,l)}});return rtrShf({...base,sol:base.sol},-s*2.375,25.15)}
const rtrL2=(()=>{let Q=null;return()=>{if(Q)return Q;const G1=RTR2G+1,Yk=RTRYL;
  const tk=(g={})=>rtrCar({L:18.7,W:2.8,H:3.9,fl:1.25,c:[0x8a5428,0x8a5428,0xd8b048,0x7a4820],rf:0xe8e8e4,tr:0xd8b048,cu:0x3a5a48,ci:0xa86c34,cf:0x3a4a3a,dr:[-8.5,8.5],wn:rtrWin(9.35,1.7,1.85,1.35),f:rtrTab(0x3a5a48,0xc89858,1.85),gf:1,gb:1,...g});
  const dh=(g={})=>rtrCar({L:8,W:2.1,H:2.95,fl:.8,sl:.75,hd:2.35,ev:2.62,c:[0x2a5aa0,0xe8e4d0,0xe8e4d0,0x2a5aa0],rf:0xc8c8c4,ci:0xd8c8a0,cf:0x5a4a3a,bg:2.6,wr:.24,gz:.32,wb:.5,dr:[-3.2,3.2],wn:rtrWin(4,1.4,1.32,1.15),t0:1.4,f:rtrTab(0x2a4a7a,0xb88850,1.7,.32),gf:1,gb:1,...g});
  const ru=(f,g={})=>rtrCar({L:23.6,W:3.05,H:4.2,fl:1.3,c:[0x2a5a3a,0x2a5a3a,0xd8c048,0x244e32],rf:0x8a8c8a,tr:0xe0d0a0,ci:0xb08048,cf:0x7a3028,dr:[-11,11],wn:rtrWin(11.8,2.3,1.96,1.1),f,gf:1,gb:1,...g});
  const y=RTRY,rad=(g,r0,r1,cars,n)=>{const a=g*Math.PI/180;return{k:'x',n,still:1,open:1,dk:1,P:rtrPath([y[0]-16+Math.cos(a)*r1,y[1]+Math.sin(a)*r1,g+180],[['l',r1-r0]],[[0,G1],[99,G1]],1),st:[{s:(r1-r0)/2,n}],sd:1,cars}};
  return Q=[
    {k:'a4',n:'A4 型快車',P:rtrOva(Yk,240,90,G1),st:[{s:120,n:'約克月台',pf:[Yk[0]-20,G1+1,Yk[1]+94]}],sd:1,sp:15,sm:1,wa:20,cars:()=>[rtrA4(0x2a5a9a),tk({gf:0}),tk(),tk(),tk(),tk({gb:0})]},
    {k:'dhr',n:'大吉嶺小火車',P:rtrSpi([RTRD[0],RTRD[1]-.1],.6857,[[0,G1+15],[8,G1+15],[300,G1+1],[575,G1+1],[895,G1+15],[910,G1+15]]),gg:.305,br:i=>i>=28&&i<=64,st:[{s:506.7,n:'巴塔西亞車站',pf:0}],sd:-1,sp:5.5,sm:1,wa:18,cars:()=>[rtrBcl(),dh({gf:0}),dh(),dh({gb:0})]},
    {k:'shk',n:'新幹線 0 系',P:rtrOva(RTRK,360,140,G1+8),el:1,sc:0xa8a8a4,st:[{s:360+Math.PI*140+180,n:'新幹線月台',pf:[RTRK[0]+20,G1+9,RTRK[1]-144]}],sd:1,sp:26,wa:22,cars:()=>[rtr0h(1),...Array.from({length:10},()=>rtr0c()),rtr0h(-1)]},
    {k:'bai',n:'環湖列車',P:rtrOva(RTRI2,300,100,G1+1),tw:4.5,th:8,st:[{s:150,n:'湖畔小站',pf:[RTRI2[0]-10,G1+2,RTRI2[1]+104]}],sd:1,sp:13,sm:1,wa:20,cars:()=>[rtrLoco({L:23.7,tl:9,c:0x1c2a22,b:0xc8a030,r:.75,wh:[4.9,3.3,1.7,.1,-1.5],w:0xb02018,R:.95,by:2.95,ln:0xb02018}),ru(rtrTab(0x3a5a48,0xc89858,1.95),{gf:0}),ru(rtrSlp),ru(rtrTab(0x7a3028,0xf4f0e4,1.95)),ru(rtrSlp,{gb:0})]},
    // 車庫裡的展示：Mallard 在正中央前面，其他圍著轉車盤
    {k:'mal',n:'Mallard',still:1,open:1,dk:1,P:rtrPath([y[0]+8,y[1]+17,0],[['l',44]],[[0,G1],[99,G1]],1),st:[{s:21,n:'Mallard'}],sd:1,cars:()=>[rtrA4(0x2060b0)]},
    rad(180,13,37,()=>[rtrLoco({L:19.4,tl:7,c:0x18181a,b:0x303034,r:.91,wh:[2,.1,-1.9],ln:0xb02020,R:.82})],'展示機車'),rad(225,13,37,()=>[rtrLoco({L:19,tl:6.8,c:0x2a6a3a,b:0xc8a030,r:1,wh:[2.2,.1,-2],ln:0xd8d0b0,R:.85})],'展示機車'),rad(135,13,37,()=>[rtrLoco({L:17.5,tl:6.4,c:0x7a1a24,b:0xc8a030,r:1,wh:[1.6,-.7],ln:0xd8b048,R:.75,by:2.5})],'展示機車'),rad(270,13,36,()=>[rtrLoco({L:16.5,tl:6,c:0x4a6a2a,b:0xc8a030,r:.95,wh:[1.4,-.7],ln:0xe8e0c0,R:.72,by:2.45})],'展示機車'),
    {k:'x',n:'約克的 0 系',still:1,open:1,dk:1,P:rtrPath([y[0]+8,y[1]-20,0],[['l',44]],[[0,G1],[99,G1]],1),st:[{s:22,n:'0 系'}],sd:1,cars:()=>[rtr0h(1)]}]}})();
/* 天然地形 */
function rtrN2(u,w){const f=Math.hypot(u,w),yb=Math.hypot(u/1.9,w+290),sb=Math.hypot((u-RTRK[0])/1.7,w-RTRK[1]),dd=Math.hypot(u-RTRD[0]+18,w-RTRD[1]-20);let h=(1.8*Math.sin(u/51)*Math.cos(w/43)+1.2*Math.sin((u-w)/67))*rtrS((f-60)/60)*rtrS((yb-140)/40)*rtrS((sb-195)/40)*rtrS((dd-140)/50);
  // 喜馬拉雅山腳：西邊一路往上；螺旋圈在一塊平台上
  h+=62*rtrS((dd-150)/210)*rtrS((-u-260)/140)*(.85+.15*Math.sin(u/27+w/39))+8*rtrS((-u+RTRD[0]+20)/60)*rtrS((130-dd)/60);
  // 貝加爾湖：北邊是山、南邊是湖，兩個岬角伸進湖裡
  const e=rtrS((u-205)/50)*rtrS((w+300)/60)*rtrS((150-w)/40);h+=rtrS((u-235)/60)*rtrS((-w-92)/60)*44*(.85+.15*Math.sin(u/33))*rtrS((w+470)/80);h+=rtrGs(u,w,378,-66,38,17,34)+rtrGs(u,w,590,-66,40,18,34);const lk=rtrS((w+41)/16)*e*(1-rtrC(rtrGs(u,w,378,-40,1.3,18,20)+rtrGs(u,w,590,-40,1.3,18,20)));if(lk>.05)h=h*(1-lk)-9*lk;return Math.min(h,72)}
let rtrG2=null;const rtrGd2=()=>rtrG2||(rtrG2=rtrGrid(rtrL2().filter(L=>!L.dk),860,(u,w)=>RTR2G+rtrN2(u,w)));
function rtrC2(u,w,set){const g=rtrGd2()(u,w),h=rtrN2(u,w),yk=Math.abs(u)<62&&Math.abs(w-RTRY[1])<48,ct=Math.abs(u-RTRK[0])<120&&w>300&&w<342;rtrCol(set,RTR2G+h,g,yk||Math.hypot(u,w)<16||Math.abs(u)<3&&w<0&&w>-126?((u>>1)+(w>>1)&1?SBRICK:BXCO+1):ct?(w>321&&w<331?(w===326&&rtrM(u,6)<3?ROADL:ROAD):SBRICK):h>58?SNOW:h>40&&hash(u,3,w)<.5?STONE:GRASS,RTR2G-2)}
function rtrT2(u,w,put){const q=hash(u,23,w);if(q>.012||Math.abs(u)<66&&w<20&&w>-222||Math.hypot(u,w)<24||w>296&&w<378&&Math.abs(u-RTRK[0])<180)return;const g=rtrGd2()(u,w);if(g&&g[0]<9)return;const n=Math.round(RTR2G+rtrN2(u,w));if(n<RTR2G-1||n>RTR2G+56||g&&g[0]<23&&!(g[1].L.el))return;if(Math.hypot(u-RTRD[0],w-RTRD[1])<40||Math.abs(u-480)<80&&w>-70&&w<-20||Math.abs(u)<90&&w>-226&&w<-200||Math.abs(u-RTRD[0]+14)<56&&Math.abs(w-RTRD[1]-120)<14)return;
  if(u<-200||u>210&&w<100){const H=8+(q*9e4%6|0);for(let y=1;y<=H;y++)put(u,n+y,w,LOG);for(let y=3;y<=H+2;y++){const r=Math.max(0,(H+2-y)*.32*(y&1?1:.7));for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++)if(Math.hypot(a,c)<=r+.2)put(u+a,n+y,w+c,PINE)}}
  else if(q<.005){const H=4+(q*9e4%3|0),pk=w>200&&q<.002?PINKLEAF:LEAVES;for(let y=1;y<=H;y++)put(u,n+y,w,LOG);for(let a=-3;a<=3;a++)for(let b=-2;b<=3;b++)for(let c=-3;c<=3;c++)if(a*a+b*b*1.3+c*c<9.5+hash(u+a,b,w+c)*3-1.5)put(u+a,n+H+1+b,w+c,pk)}}
/* 月台：路線在 w=0，月台往 s 方向，n 半長、d 寬 */
function rtrPl(q,n,d,s,o={}){for(let u=-n;u<=n;u++)for(let i=2;i<=d;i++)q(u,1,s*i,i===2?(o.e||BXCO):i===3&&o.y?BXCO+6:(u+i)&1?o.a||BXCO+1:o.b||BXCO+1);if(o.cn)for(let u=-o.cn;u<=o.cn;u++){for(let i=3;i<=d;i++)q(u,6,s*i,o.cn_||BXCO+2);if(rtrM(u,10)===0){q.box(u,2,s*(d-2),u,5,s*(d-2),o.po||BXWD+8);q(u,5,s*(d-3),LANTERN)}}for(const u of o.bn||[])for(let i=0;i<3;i++)q(u+i,2,s*(d-1),BXWD+2,s>0?2:3)}
/* ---------- 約克：舊機車庫改成的大展廳（平面為估）和戶外月台 ---------- */
function rtrYrk(p){const a=52,b=40,K=(u,y,w)=>y<2?SBRICK:hash(u,y,w)<.1?TERRA+2:BRICK;for(let u=-a;u<=a;u++)for(let w=-b;w<=b;w++){const eu=Math.abs(u)===a,ew=Math.abs(w)===b,m=rtrM(w+b,20),v=Math.min(m,20-m),R=10+Math.round(v*.55);p(u,0,w,(u>>2)+(w>>2)&1?BXCO+1:BXCO+2);if(eu||ew){const t=eu?w+b:u+a,q=rtrM(t,8);for(let y=1;y<=(eu?R:10);y++)p(u,y,w,q===0?SBRICK:y>3&&y<9&&q>1&&q<7?(q===4||y===6?BXCO:GLASS):K(u,y,w))}else for(let y=1;y<R;y++)p(u,y,w,AIR);p(u,R,w,v>=7&&!eu?GLASS:v===0?BXCO+1:BXCO+2);if(!eu&&!ew&&rtrM(u,12)===4){if(v<9)p(u,10,w,BXPN+1);p(u,R-1,w,TERRA+2);if(v===0&&rtrM(u,24)===4)for(let y=1;y<=9;y++)p(u,y,w,BXCO+1);if(v===5||v===10)p(u,9,w,LANTERN)}}
  for(const e of[-1,1])for(let u=-4;u<=4;u++)for(let y=1;y<=6;y++)p(u,y,e*b,y===6?SANDSTONE:Math.abs(u)>3?SANDSTONE:AIR);
  // 轉車盤：直徑沒查到，照 A4 放得下做 23
  for(let u=-13;u<=13;u++)for(let w=-13;w<=13;w++){const d=Math.hypot(u,w);if(d<=12.2)p(u-16,0,w,d>11.2?BXCO+6:Math.abs(w)<=2?BXWD+9:COBBLE)}p(-16,1,3,BXPN+1);for(let u=-26;u<=-6;u++)for(const s of[-3,3])if(u!==-16)p(u,1,s,rtrM(u,5)?AIR:BXPN+1);
  // Mallard 前面的欄杆和解說牌
  for(let u=8;u<=50;u+=3)p(u,1,21,BXWA+3);p.box(26,1,24,32,1,24,BXWD+9);for(let i=0;i<7;i++)p(26+i,2,24,i%2?SGLASS+2:BXCO);for(const u of[14,40])for(let i=0;i<3;i++)p(u+i,1,30,BXWD+2,2);for(let u=20;u<=36;u+=4){p.box(u,1,-34,u+2,2,-34,GLASS);p(u+1,1,-35,GOLDL)}
  p.chest(46,1,34,4,1);p.chest(-46,1,-34,5,1);
  const q=rtrOf(p,0,0,-55);rtrPl(q,62,8,1,{a:BXCO+1,b:SBRICK,cn:50,cn_:BXCO+2,po:BXPN+1,bn:[-30,-12,12,30]});for(let u=-3;u<=3;u++)q(u,0,9,SBRICK);q.box(-46,1,9,-3,2,9,BRICK);q.box(4,1,9,46,2,9,BRICK);q.chest(48,2,7,4,2)}
/* ---------- 大吉嶺：巴塔西亞圈 ---------- 半徑約 48（由一圈 304 公尺換算），圈裡是花園和紀念碑 */
function rtrDhr(p){const P=rtrL2()[1].P,B=RTRD,G=RTR2G,nt=(a,b)=>Math.round(rtrN2(B[0]+a,B[1]+b));
  for(let u=34;u<=54;u++)for(let w=-20;w<=20;w++){const r=Math.hypot(u,w),d=r-48,f=Math.atan2(w,u)*48;if(Math.abs(d)>2.9||Math.abs(f)>18.5)continue;const s=46+f,q=rtrAt(P,s),t=Math.floor(q[1]+1e-6)-1-G,pr=Math.abs(f)>7;p(u,t,w,Math.abs(d)>1.5?BXCO+1:COBBLE);for(let y=t+1;y<t+6;y++)p(u,y,w,AIR);if(Math.abs(d)>2)p(u,t+1,w,BXPN+1);p(u,t-1,w,BXCO+2);if(pr)for(let y=-2;y<t-1;y++)p(u,y,w,rtrStn(u,y,w))}
  // 花園：圈中央的圓形紀念碑，石碑加一位士兵像
  const X=-14,Z=12,y0=Math.max(1,nt(X,Z)+1);for(let y=-3;y<=y0;y++)p.disc(X,y,Z,13,(a,c)=>y<y0?STONE:Math.hypot(a,c)>12.2?BXCO:rtrM(a+c,2)?BXCO+1:CALCITE);for(let u=-13;u<=13;u++)for(let w=-13;w<=13;w++){const d=Math.hypot(u,w);if(d>7&&d<11&&Math.abs(u)>2&&Math.abs(w)>2)p(X+u,y0+1,Z+w,[FLOWER_R,FLOWER_Y,FLOWER_B][(Math.round(d)+(u>0))%3]),p(X+u,y0,Z+w,GRASS);if(d<=13)for(let y=y0+2;y<y0+14;y++)p(X+u,y,Z+w,AIR)}
  for(let i=0;i<3;i++)p.disc(X,y0+1+i,Z,3-i*.8,CALCITE);p.box(X,y0+4,Z,X,y0+11,Z,BXCO+3);p(X,y0+12,Z,BXWA+3);p.box(X+2,y0+2,Z,X+2,y0+3,Z,BXCO+7);p(X+2,y0+4,Z,TERRA+1);for(const[a,c,k]of[[-10,0,4],[0,-10,6],[0,10,8]]){p.box(X+a,y0+1,Z+c,X+a,y0+7,Z+c,BXPN+1);p(X+a,y0+7,Z+c+1,BXCO+k);p(X+a,y0+6,Z+c+1,BXCO+k)}for(const e of[[12,0],[0,12],[-12,0],[0,-12]])for(let k=1;k<7;k++){const a=X+e[0]+Math.sign(e[0])*k,c=Z+e[1]+Math.sign(e[1])*k,h=Math.max(nt(a,c),y0-k);for(const o of[-1,0,1]){const A=a+(e[0]?0:o),D=c+(e[0]?o:0);for(let y=nt(A,D);y<=h;y++)p(A,y,D,COBBLE);p(A,h+1,D,AIR);p(A,h+2,D,AIR)}}
  p.chest(X-6,y0+1,Z-1,0,1);
  // 車站：外圈南邊的直線
  const c=rtrAt(P,506.7),q=rtrOf(p,Math.round(c[0]-B[0]),1,Math.round(c[2]-B[1]));for(let u=-26;u<=26;u++)for(let w=2;w<=16;w++)for(let y=-6;y<=0;y++)q(u,y,w,y<0?STONE:COBBLE);rtrPl(q,26,6,-(-1),{a:BXCO+1,b:COBBLE,bn:[-20,16]});rtrBl(q,-9,7,9,14,4,(u,y,w)=>y<2?COBBLE:BXCO,{fh:8,bay:4,k2:BXCO+9,r:CU2,ov:2,dr:[[-1,7],[-1,14]]});for(const u of[-24,24]){q.box(u,2,5,u,4,5,LPOST);q(u,5,5,LHEAD)}for(let u=-6;u<=6;u+=3)q(u,1,12,DTAB);q.chest(7,1,9,3,1);
  // 山坡上的小鎮房子
  for(let i=0;i<14;i++){const a=-46+i*7+(i>6?6:0),z=c[2]-B[1]+22+(i%3)*9|0,y=nt(a+3,z+3),k=[BXCO+8,BXCO+11,BXCO+6,BXCO,BXCO+7][i%5],h=rtrOf(p,a,y,z);h.box(0,-5,0,5,0,5,STONE);rtrBl(h,0,0,5,5,3+(i%2)*3,k,{fh:4,bay:3,r:[CU2,TERRA+2,BXCO+9][i%3],ov:1})}}
/* ---------- 新幹線：高架車站，月台 300 公尺 ---------- */
function rtrShk(p){const q=rtrOf(p,0,8,0),n=152;for(let u=-n;u<=n;u++)for(let w=-15;w<=-4;w++){q(u,0,w,BXCO+1);if(rtrM(u,10)<2&&(w===-6||w===-13))for(let y=-8;y<0;y++)q(u,y,w,BXCO+1)}
  // 北側月台（白線、黃色導盲磚、頂棚）
  for(let u=-n;u<=n;u++)for(let w=-15;w<=-2;w++){q(u,1,w,w===-2?BXCO:w===-4?BXCO+6:w===-15?BXCO+1:BXCO+2);for(let y=2;y<=5;y++)if(w>-15)q(u,y,w,AIR);if(w===-15)for(let y=2;y<=5;y++)q(u,y,w,y===2||y===5?BXCO:rtrM(u,8)===0?BXCO+1:GLASS);if(w<=-3)q(u,6,w,w===-3?BXCO:BXCO+1);if(w===-9&&rtrM(u,12)===0)for(let y=2;y<=5;y++)q(u,y,w,BXCO);if(w===-6&&rtrM(u,6)===0)q(u,6,w,GLOW)}
  for(let u=-n+10;u<n-20;u+=24){q.box(u,5,-7,u+5,5,-7,BXCO+9);q.box(u+1,5,-7,u+4,5,-7,BXCO);for(let i=0;i<4;i++)q(u+8+i,2,-12,BXWD+2,2);q.box(u+15,2,-13,u+17,4,-12,BXCO+1);q.box(u+15,2,-11,u+17,3,-11,GLASS);q(u+16,3,-12,GLOW)}
  // 南側擋音牆已經在高架上；下面是剪票口大廳
  for(let u=-46;u<=46;u++)for(let w=-20;w<=-4;w++){const e=Math.abs(u)===46||w===-20||w===-4;p(u,0,w,(u+w)&1?BXCO:BXCO+1);for(let y=1;y<=7;y++)p(u,y,w,e?(y===7||y===1?BXCO+1:rtrM(u+w,6)===0?BXCO+1:GLASS):y===7?(rtrM(u,6)===0&&rtrM(w,6)===2?GLOW:BXCO):AIR);if(w<-15)p(u,8,w,BXCO+1)}
  for(let u=-3;u<=3;u++)for(let y=1;y<=5;y++)p(u,y,-20,y===5?BXCO+9:AIR);p.box(-10,8,-20,10,10,-20,BXCO+9);p.box(-9,9,-21,9,9,-21,BXCO);
  for(let u=-12;u<=12;u+=3){if(Math.abs(u)<=0)continue;p.box(u,1,-13,u,1,-11,BXCO+1);p(u,2,-12,SEALAN)}for(let i=0;i<3;i++){p.box(-40+i*9,1,-18,-36+i*9,3,-17,BXWD+1);p.box(-39+i*9,2,-17,-37+i*9,2,-17,GLASS);p(-38+i*9,3,-17,CHOJI)}
  // 樓梯和升降光柱
  for(const s of[-1,1]){for(let i=0;i<=8;i++)for(let w=-12;w<=-9;w++){const u=s*(20+i);for(let y=1;y<i+1;y++)p(u,y,w,BXCO+1);p(u,i+1,w,BXCO+2);for(let y=i+2;y<=i+5&&y<14;y++)p(u,y,w,AIR)}for(let u=19;u<=28;u++)for(const w of[-13,-8])if(u<28)p(s*u,10,w,BXPN);for(let w=-12;w<=-9;w++)p(s*19,10,w,BXPN);p.box(s*36,1,-10,s*36,10,-10,GLIFT)}
  // 站前街道
  for(let u=-100;u<=100;u+=14){p.box(u,1,-24,u,3,-24,LPOST);p(u,4,-24,LHEAD)}for(let i=0;i<14;i++){const a=-98+i*14,H=9+(hash(i,3,7)*4|0)*3,k=[BXCO,BXCO+1,SANDSTONE,BXCO+12][i%4];for(let u=0;u<11;u++)for(let w=0;w<10;w++){const e=u===0||u===10||w===0||w===9;for(let y=1;y<=H;y++)if(e)p(a+u,y,-54+w,y%3===0?BXCO+1:rtrM(u+w,4)===0?k:y<3&&w===9?(u%3?GLASS:BXWD+9):y%3===2?GLASS:k);p(a+u,H+1,-54+w,BXCO+1)}}
  q.chest(100,2,-13,5,2);p.chest(40,1,-17,3,1)}
/* ---------- 環貝加爾湖：隧道 9 × 8、石造明洞、湖畔小站 ---------- */
function rtrBai(p){const q=rtrOf(p,0,1,0);rtrPl(q,62,7,1,{a:BXCO+1,b:COBBLE,bn:[-36,30]});for(let u=-62;u<=62;u++)for(let w=2;w<=8;w++)for(let y=-9;y<=0;y++)q(u,y,w,w===8?SBRICK:STONE);for(let u=-62;u<=62;u++)if(rtrM(u,4)===0)q.box(u,1,8,u,2,8,BXWD+8);else q(u,2,8,BXWD+12);
  // 木造站房
  for(let u=-12;u<=12;u++)for(let w=9;w<=18;w++)for(let y=-9;y<=1;y++)q(u,y,w,rtrStn(u,y,w));rtrBl(rtrOf(p,0,2,0),-10,9,10,16,5,(u,y,w)=>y&1?BXWD+1:BXWD+9,{fh:8,bay:4,k2:BXCO+8,r:BXCO+7,ov:1,dr:[[-1,9]]});q(-1,2,8,AIR);q(0,2,8,AIR);for(let u=-1;u<=0;u++)q(u,1,8,BXCO+1);q.chest(8,2,14,3,1);p.box(-6,3,14,-5,6,15,BRICK);
  // 明洞：一排石拱，靠湖的一側開口
  const g=rtrOf(p,-75,1,0);for(let u=-12;u<=12;u++){for(let w=-6;w<=6;w++){for(let y=0;y<=11;y++){const o=Math.abs(w)<=4&&y<=8&&y>0&&!(y>6&&Math.abs(w)>10-y+1);let k=o?AIR:y===0?COBBLE:rtrStn(u,y,w);const m=rtrM(u,6);if(!o&&w>=5&&y>0&&y<7&&m>1&&!(y===6&&(m===2||m===5)))k=AIR;if(y<=11-(Math.abs(w)>5?1:0)||w<0)g(u,y,w,k)}for(let y=-9;y<0;y++)g(u,y,w,STONE)}}
  // 湖邊步道的階梯和小船
  for(const u of[24]){for(let i=0;i<5;i++)for(let x=0;x<3;x++){q(u+x,1-i,9+i,COBBLE);for(let y=-9;y<1-i;y++)q(u+x,y,9+i,STONE)}for(let w=14;w<=26;w++)for(let x=0;x<3;x++){p(u+x,-1,w,BXWD+9);if(w%6===0&&x!==1)p.box(u+x,-7,w,u+x,-2,w,BXWD+8)}q(u,2,8,AIR);q(u+1,2,8,AIR);q(u+2,2,8,AIR);for(let x=0;x<3;x++)q(u+x,1,8,BXCO+1)}p.chest(25,0,26,4,2)}
const RTRB2={york:rtrYrk,batasia:rtrDhr,shink:rtrShk,baikalr:rtrBai};
const rtrW2=thmAdd({k:'train2',real:1,H:112,n:'真實比例・世界鐵道 II',sn:'蒸汽與子彈列車車票',d:'約克車庫裡的 Mallard、大吉嶺小火車、300 公尺長的新幹線 0 系和環貝加爾湖隧道，四班車都能搭',in:'正前方是約克的機車庫；往西是大吉嶺，往南是新幹線，往東是貝加爾湖',R:860,G:RTR2G,sp:[0,4,0,.05],fr:[8,2],fb:BXCO+9,pad:5,col:rtrC2,trees:rtrT2,spawn:rtrSp,tick(dt){rtrTick(rtrW2,rtrL2,dt)},clear(){rtrOff()},
 onStamp(n,N){if(n>=N)achieve('rtrtwo')},
 marks:[{k:'york',n:'約克機車庫',h:'最快的蒸汽機車 Mallard 停在裡面；後門出去的月台可以搭同型的快車',u:RTRY[0],w:RTRY[1],r:44,br:88,nf:1,lod:2,a:[0,60]},
  {k:'batasia',n:'大吉嶺小火車',h:'鐵軌繞一圈從自己下面鑽過去；走到南邊的小站搭車',u:RTRD[0],w:RTRD[1],r:52,br:170,nf:1,lod:2,a:[6,127]},
  {k:'shink',n:'新幹線月台',h:'剪票口在高架下，走樓梯或光柱上月台，十二節車廂都能走',u:RTRK[0],w:RTRK[1]-140,r:50,br:156,nf:1,lod:2,a:[0,-28]},
  {k:'baikalr',n:'環貝加爾湖鐵路',h:'湖邊小站，列車會穿過兩個岬角隧道和一段石造明洞',u:RTRI2[0],w:RTRI2[1]+100,r:50,br:94,nf:1,lod:2,a:[-20,5]}],
 zone:(u,w)=>u<-180?'大吉嶺':w>230?'東海道':u>210?'貝加爾湖畔':'約克',loot:rtrLT,
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#b8d4e8',0,0,120,72);g.fillStyle='#f0f4f8';g.beginPath();g.moveTo(0,44);g.lineTo(30,12);g.lineTo(52,34);g.lineTo(78,14);g.lineTo(120,44);g.fill();R('#7aa860',0,42,120,30);R('#a8acb0',0,40,120,5);for(let i=0;i<8;i++)R('#a8acb0',6+i*15,45,3,8);R('#f0efe6',0,28,92,12);R('#1c4a98',0,31,88,4);g.fillStyle='#f0efe6';g.beginPath();g.ellipse(92,35,15,6,0,0,7);g.fill();g.fillStyle='#1c4a98';g.beginPath();g.ellipse(92,33,11,2,0,0,7);g.fill();R('#e8e4d8',104,33,3,3);R('#2060b0',14,56,50,10);g.fillStyle='#2060b0';g.beginPath();g.moveTo(64,56);g.lineTo(76,66);g.lineTo(64,66);g.fill();for(let i=0;i<4;i++){g.fillStyle='#8a1a20';g.beginPath();g.arc(28+i*9,67,4,0,7);g.fill()}R('#3a3a3a',0,70,120,2)}});
for(const m of rtrW2.marks)m.build=RTRB2[m.k];
ACHV.push(['rtrtwo','從蒸汽到子彈','走遍世界鐵道第二集的四個地標']);
