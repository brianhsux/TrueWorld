'use strict';
/* 真實大小的恐龍。dinor1 侏羅紀、dinor2 白堊紀。1 格 = 1 公尺，恐龍照推定的身長身高做。實際尺寸／遊戲尺寸寫在 NOTES.md。
   活著時候的顏色、叫聲和動作都不知道，遊戲裡是想像的 */
const rdnExtra=(T,X)=>{for(const m of X){m.T=T;m.done=0;T.all.unshift(m)}T.rdnx=X};
{const f=fvTick;let D=null;fvTick=function(){f();const T=fvT;if(T&&T.rdnx&&T.fvD!==D){D=T.fvD;for(const m of T.rdnx)fvJ.push([-1,()=>fvMark(T,m)]);for(const m of T.marks)if(m.pre)fvJ.push([-1,()=>fvMark(T,m)]);for(const m of[...T.all].reverse())if(m.build)fvJ.push([-1,()=>{if(!m.done)thmBuild(T,m)}])}}}// 先全部蓋好再取樣，遠景才不會缺一半；pre 的地標最先取樣，才會用自己的細緻度
const rdnLoot=()=>[[EMERALD,3,8,.6],[GINGOT,2,6,.5],[IINGOT,3,7,.5],[BREAD,2,4,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]];
/* ======== 恐龍的模型 ========
   每隻由幾個會動的部位組成：body 身體、neck 脖子、head 頭、jaw 下巴、tail/tail2 尾巴、l0~l3 大腿、k0~k3 小腿、w0/w1 翅膀、v0/v1 翅膀外段。
   部位是一串形狀：E 橢球 ['E',x,y,z,rx,ry,rz,色]、T 兩頭粗細不同的管子 ['T',x,y,z,r,x2,y2,z2,r2,色,橫向壓扁]、B 方塊 ['B',x0,y0,z0,x1,y1,z1,色]。
   座標是公尺：+z 是頭的方向，y=0 是腳底。先切成小方塊再只留外面的面，遠處改用粗很多的方塊合成一整塊 */
const RDN3=window.THREE,rdnMats=[],rdnGeo=new Map(),RDNSP={};
const rdnRgb=c=>[c>>16&255,c>>8&255,c&255];
/* 把形狀切成方塊；t 是這一格在形狀裡的上下位置（-1 底、1 頂），給背部和肚子上色用 */
function rdnVox(L,s,S,M=new Map()){const set=(i,j,k,c,t)=>{if(j<0&&!S.sea)return;const q=((i+512)*1024+j+512)*1024+k+512;M.set(q,[i,j,k,c,t])};
  for(const g of L){if(g[0]==='E'){const[,x,y,z,a,b,d,c]=g;for(let i=Math.floor((x-a)/s);i<=Math.ceil((x+a)/s);i++)for(let j=Math.floor((y-b)/s);j<=Math.ceil((y+b)/s);j++)for(let k=Math.floor((z-d)/s);k<=Math.ceil((z+d)/s);k++){const X=((i+.5)*s-x)/a,Y=((j+.5)*s-y)/b,Z=((k+.5)*s-z)/d;if(X*X+Y*Y+Z*Z<=1.02)set(i,j,k,c,Y)}}
    else if(g[0]==='B'){const[,x,y,z,a,b,d,c]=g;for(let i=Math.round(x/s);i<Math.max(Math.round(a/s),Math.round(x/s)+1);i++)for(let j=Math.round(y/s);j<Math.max(Math.round(b/s),Math.round(y/s)+1);j++)for(let k=Math.round(z/s);k<Math.max(Math.round(d/s),Math.round(z/s)+1);k++)set(i,j,k,c,0)}
    else{const[,x,y,z,r,x2,y2,z2,r2,c,f=1]=g,R=Math.max(r,r2,s*.5),dx=x2-x,dy=y2-y,dz=z2-z,l2=dx*dx+dy*dy+dz*dz||1e-6;
      for(let i=Math.floor((Math.min(x,x2)-R)/s);i<=Math.ceil((Math.max(x,x2)+R)/s);i++)for(let j=Math.floor((Math.min(y,y2)-R)/s);j<=Math.ceil((Math.max(y,y2)+R)/s);j++)for(let k=Math.floor((Math.min(z,z2)-R)/s);k<=Math.ceil((Math.max(z,z2)+R)/s);k++){const X=(i+.5)*s,Y=(j+.5)*s,Z=(k+.5)*s,h=clamp(((X-x)*dx+(Y-y)*dy+(Z-z)*dz)/l2,0,1),q=Math.max(r+(r2-r)*h,s*.72),a=(X-x-dx*h)/f,b=Y-y-dy*h,e=Z-z-dz*h;if(a*a+b*b+e*e<=q*q)set(i,j,k,c,b/q)}}}
  return M}
const rdnD6=[[1,0,0,.82],[-1,0,0,.82],[0,1,0,1],[0,-1,0,.62],[0,0,1,.74],[0,0,-1,.74]],RDNFC=[[1,0,0,1,1,0,1,1,1,1,0,1],[0,0,1,0,1,1,0,1,0,0,0,0],[0,1,1,1,1,1,1,1,0,0,1,0],[0,0,0,1,0,0,1,0,1,0,0,1],[1,0,1,1,1,1,0,1,1,0,0,1],[0,0,0,0,1,0,1,1,0,1,0,0]];
/* 方塊變成一個幾何體，o 是轉動的中心點 */
function rdnMesh(vox,s,S,o){const P0=[],N=[],C=[],I=[];for(const M of vox)for(const[i,j,k,c,t]of M.values())rdnD6.forEach(([a,b,d,sh],f)=>{if(M.has(((i+a+512)*1024+j+b+512)*1024+k+d+512))return;const n=P0.length/3,F=RDNFC[f];for(let v=0;v<4;v++){P0.push((i+F[v*3])*s-o[0],(j+F[v*3+1])*s-o[1],(k+F[v*3+2])*s-o[2]);N.push(a,b,d)}
    const q=S.col(c,(i+.5)*s,(j+.5)*s,(k+.5)*s,t),e=(sh*.75+.32)*(.93+hash(i,j*7+c,k)*.14);for(let v=0;v<4;v++)C.push(Math.min(1,q[0]/255*e),Math.min(1,q[1]/255*e),Math.min(1,q[2]/255*e));I.push(n,n+1,n+2,n,n+2,n+3)});
  const g=new RDN3.BufferGeometry();g.setAttribute('position',new RDN3.Float32BufferAttribute(P0,3));g.setAttribute('normal',new RDN3.Float32BufferAttribute(N,3));g.setAttribute('color',new RDN3.Float32BufferAttribute(C,3));g.setIndex(I);g.computeBoundingSphere();return g}
/* 一種恐龍的幾何體只做一次，大家共用；遠處的簡化模型和近處的細模型分開做，用到才做 */
function rdnGeoL(k){let G=rdnGeo.get(k);if(!G)rdnGeo.set(k,G={});if(!G.low){const S=RDNSP[k],M=new Map();for(const n in S.P)rdnVox(S.P[n][1],S.s*3.1,S,M);G.low=rdnMesh([M],S.s*3.1,S,[0,0,0])}return G}
/* 細模型一次只做幾個部位，分好幾格做完，才不會卡一下；還沒做完回傳 0 */
function rdnGeoH(k,slow){const G=rdnGeoL(k),S=RDNSP[k],H=G.hi||(G.hi={});for(const n in S.P){if(H[n])continue;if(slow())return 0;const[o,L]=S.P[n];H[n]=[rdnMesh([rdnVox(L,S.s,S)],S.s,S,o),o]}return H}
const RDNPA={head:'neck',jaw:'head',tail2:'tail',k0:'l0',k1:'l1',k2:'l2',k3:'l3',v0:'w0',v1:'w1'};
function rdnModel(k){if(!rdnMats[0])rdnMats[0]=new RDN3.MeshBasicMaterial({vertexColors:true});const root=new RDN3.Group(),R={root,low:new RDN3.Mesh(rdnGeoL(k).low,rdnMats[0])};root.add(R.low);return R}
function rdnFine(R,k,slow){const G=rdnGeoH(k,slow);if(!G)return;const hi=R.hi=new RDN3.Group();R.root.add(hi);for(const n in G){const q=R[n]=new RDN3.Mesh(G[n][0],rdnMats[0]),o=G[n][1];let a=RDNPA[n];while(a&&!G[a])a=RDNPA[a];const po=a?G[a][1]:[0,0,0];q.position.set(o[0]-po[0],o[1]-po[1],o[2]-po[2]);(a?R[a]:hi).add(q)}}
/* 左右各一份 */
const rdnBoth=f=>[...f(1),...f(-1)];
/* 花紋：背深、肚子淺，加上直條紋；c 1 皮膚 2 深色 3 肚子色 4 特別色 5 黑 6 骨白 7 眼睛 */
const rdnSkin=(p,st=0,fr=1,am=.5)=>{const A=p.map(rdnRgb),mix=(a,b,k)=>[0,1,2].map(i=>a[i]+(b[i]-a[i])*k);return(c,x,y,z,t)=>{if(c!==1)return A[c-1];if(t<-.5)return mix(A[0],A[2],clamp((-.35-t)*2.4,0,1));let k=clamp((t-.1)*.9,0,1)*am;if(st&&t>-.3&&Math.sin(z*fr+Math.sin(y*2.1+x)*.7)>st)k=Math.max(k,.75);return mix(A[0],A[1],k)}};
/* ======== 侏羅紀的動物 ======== 長度是鼻尖到尾尖，h 是平常站著的最高點 */
/* 腿：[側向, 前後, 臀高, 大腿半徑, 小腿半徑, 膝蓋前後偏移, 腳掌] */
const rdnLeg=(n,x,z,h,r,r2,kz,foot,c=1)=>{const ky=h*.48,o={};o['l'+n]=[[x,h,z],[['T',x,h,z,r,x,ky,z+kz,r*.72,c,.8]]];o['k'+n]=[[x,ky,z+kz],[['T',x,ky,z+kz,r*.72,x,r2*.8,z,r2,c,.9],...foot(x,z,r2)]];return o};
const rdnFtS=(x,z,r)=>[['T',x,r*.55,z,r*1.12,x,r*.3,z+r*.35,r*1.05,1],['B',x-r*.8,0,z+r*.9,x+r*.8,r*.4,z+r*1.35,6]],rdnFtT=L=>(x,z,r)=>[['T',x,r*.7,z-L*.2,r*.8,x,r*.45,z+L*.5,r*.5,2],['T',x,r*.4,z+L*.1,r*.45,x-L*.32,r*.35,z+L*.55,r*.3,2],['T',x,r*.4,z+L*.1,r*.45,x+L*.32,r*.35,z+L*.55,r*.3,2],['T',x,r*.3,z+L*.55,r*.3,x,.02,z+L*.72,.02,5]];
const rdnEye=(x,y,z,r)=>rdnBoth(s=>[['E',s*x,y,z,r,r,r,7],['E',s*(x+r*.6),y,z+r*.15,r*.6,r*.6,r*.6,5]]);
/* 腕龍：前腿比後腿長，背往後斜，脖子往上抬 */
RDNSP.brac={n:'腕龍',L:22,h:13,s:.24,sp:1.1,step:1,call:[70,42,2.4],st:26,txt:'腕龍：長 22 公尺，抬頭高 13 公尺，吃高處的針葉',col:rdnSkin([0x6e8a52,0x3e5636,0xc8bc8c,0xa85a40,0x16181a,0xd8d0b8,0xe0b040],.55,1.15,.6),P:{
  body:[[0,5,0],[['E',0,4.7,-.3,1.62,1.95,3.3,1],['E',0,5.3,1.5,1.45,1.75,2,1],['E',0,4.4,-2.2,1.35,1.6,1.7,1],['T',0,5.9,2.4,1.3,0,7.2,4,.95,1]]],
  neck:[[0,6.7,3.4],[['T',0,6.5,3.2,1.1,0,9.2,5.2,.72,1],['T',0,9.2,5.2,.72,0,12,6.6,.46,1],['E',0,12.25,7.15,.42,.46,.7,1],['T',0,12.05,7.4,.36,0,11.85,8.05,.28,1],['E',0,12.72,7.1,.24,.3,.42,4],['B',-.3,11.72,7.5,.3,11.8,8.2,5],...rdnEye(.36,12.35,7.2,.12)]],
  tail:[[0,4.6,-3.2],[['T',0,4.6,-2.8,1.15,0,3.9,-6.2,.62,1]]],tail2:[[0,3.9,-6.2],[['T',0,3.9,-6,.62,0,2.6,-10,.3,1],['T',0,2.6,-10,.3,0,1.9,-13.6,.14,1]]],
  ...rdnLeg(0,1.05,1.9,5,.72,.46,-.12,rdnFtS),...rdnLeg(1,-1.05,1.9,5,.72,.46,-.12,rdnFtS),...rdnLeg(2,1,-2.2,4.1,.82,.46,.3,rdnFtS),...rdnLeg(3,-1,-2.2,4.1,.82,.46,.3,rdnFtS)}};
/* 梁龍：脖子和鞭子一樣的尾巴幾乎水平，背上一排尖棘 */
RDNSP.dipl={n:'梁龍',L:25,h:5.6,s:.2,sp:1.35,step:.8,call:[96,60,1.5],st:22,txt:'梁龍：長 25 公尺，將近一半是像鞭子的尾巴',col:rdnSkin([0xb08a4a,0x6a4a28,0xd8c8a0,0x4a3826,0x16181a,0xd8d0b8,0xe8b848],.45,1.7,.7),P:{
  body:[[0,3.6,0],[['E',0,3.45,-.3,1.2,1.35,2.6,1],['E',0,3.7,-1.5,1.1,1.25,1.5,1],['E',0,3.3,1.2,1.05,1.2,1.5,1],...[-2.6,-1.9,-1.2,-.5,.2,.9,1.6].map(z=>['T',0,4.6-Math.abs(z+1)*.08,z,.16,0,5.15-Math.abs(z+1)*.12,z-.1,.06,4])]],
  neck:[[0,3.6,2],[['T',0,3.5,1.7,.85,0,4.3,4.6,.45,1],['T',0,4.3,4.6,.45,0,4.9,7.6,.27,1],['E',0,4.95,8.05,.23,.26,.42,1],['T',0,4.85,8.2,.2,0,4.72,8.7,.17,1],['B',-.16,4.6,8.3,.16,4.66,8.8,5],...rdnEye(.2,5,8,.08),...[[3,4.4],[3.9,4.52],[4.8,4.68],[5.7,4.8],[6.6,4.94]].map(([z,y])=>['T',0,y-.15,z,.12,0,y+.24,z-.1,.05,4])]],
  tail:[[0,3.9,-2.6],[['T',0,3.8,-2.3,.9,0,3.6,-6.2,.46,1],...[-3.2,-4,-4.8,-5.6].map(z=>['T',0,4.45+(z+3.2)*.12,z,.12,0,4.85+(z+3.2)*.14,z-.1,.05,4])]],tail2:[[0,3.6,-6.2],[['T',0,3.6,-6,.46,0,3,-10.5,.2,1],['T',0,3,-10.5,.2,0,2.7,-16.2,.1,2]]],
  ...rdnLeg(0,.75,1.4,2.9,.5,.32,-.1,rdnFtS),...rdnLeg(1,-.75,1.4,2.9,.5,.32,-.1,rdnFtS),...rdnLeg(2,.78,-1.6,3.6,.66,.34,.28,rdnFtS),...rdnLeg(3,-.78,-1.6,3.6,.66,.34,.28,rdnFtS)}};
/* 劍龍：兩排錯開的骨板，尾巴末端四根刺，頭很低 */
const rdnPl=(x,y,z,h,w)=>{const L=[];for(let i=0;i<8;i++){const q=i/7,a=w*(q<.4?.55+q*1.1:1-(q-.4)*1.5);L.push(['B',x-.07,y+q*h,z-a/2-q*.12,x+.07,y+(q+.16)*h,z+a/2-q*.12,q>.72||i<1?2:4])}return L};
RDNSP.steg={n:'劍龍',L:7,h:3.6,s:.1,sp:.8,step:.35,call:[210,120,.7],st:11,txt:'劍龍：長 7 公尺，背上的骨板可能是用來展示和散熱',col:rdnSkin([0x788a3c,0x3e5224,0xc8b888,0xc06a34,0x16181a,0xe0d8c0,0xe8c040],.5,3.2,.7),P:{
  body:[[0,2,0],[['E',0,1.75,-.35,.72,.92,1.35,1],['E',0,1.45,.75,.55,.7,.95,1],['E',0,1.95,-.9,.62,.8,.8,1],...[[1.45,.45,.4],[1,.62,.55],[.5,.8,.7],[0,.95,.82],[-.5,1.05,.9],[-1,1,.88]].flatMap(([z,h,w],i)=>rdnPl(i%2?.14:-.14,1.95+Math.min(.7,(1.6-z)*.32)-(z<-.6?.05:0),z,h,w))]],
  neck:[[0,1.35,1.4],[['T',0,1.35,1.2,.42,0,1.15,2.1,.24,1],['E',0,1.12,2.4,.17,.18,.32,1],['T',0,1.08,2.6,.14,0,1,2.86,.09,2],...rdnEye(.14,1.2,2.42,.05),...rdnPl(.12,1.55,1.75,.3,.28),...rdnPl(-.12,1.42,2.05,.22,.22)]],
  tail:[[0,1.95,-1.5],[['T',0,1.9,-1.3,.58,0,1.65,-2.8,.28,1],...rdnPl(-.12,2.4,-1.65,.8,.7),...rdnPl(.12,2.15,-2.2,.6,.55),...rdnPl(-.1,1.95,-2.7,.42,.4)]],tail2:[[0,1.65,-2.8],[['T',0,1.65,-2.7,.28,0,1.6,-4.1,.1,1],...rdnBoth(s=>[['T',s*.1,1.65,-3.55,.08,s*.62,2,-3.95,.03,6],['T',s*.1,1.63,-3.85,.08,s*.6,1.9,-4.3,.03,6]])]],
  ...rdnLeg(0,.46,.95,1.15,.24,.15,-.06,rdnFtS),...rdnLeg(1,-.46,.95,1.15,.24,.15,-.06,rdnFtS),...rdnLeg(2,.46,-.8,1.85,.36,.17,.12,rdnFtS),...rdnLeg(3,-.46,-.8,1.85,.36,.17,.12,rdnFtS)}};
/* 異特龍：眼睛上面一對角冠，三根手指 */
RDNSP.allo={n:'異特龍',L:8.7,h:3.2,s:.1,sp:1.9,step:.4,two:1,call:[150,62,1.3],st:14,txt:'異特龍：長將近 9 公尺，侏羅紀這一帶最大的掠食者之一',col:rdnSkin([0xa06a3a,0x4a2c1c,0xdcc090,0xb83a28,0x16181a,0xf0e8d4,0xf0c830],.35,2.6,.75),P:{
  body:[[0,2.3,0],[['E',0,2.25,.35,.55,.78,1.25,1],['E',0,2.35,-.55,.5,.66,.85,1],['T',0,2.55,1.2,.5,0,2.8,1.6,.42,1],...rdnBoth(s=>[['T',s*.42,2.05,1.25,.14,s*.48,1.6,1.15,.1,1],['T',s*.48,1.6,1.15,.09,s*.44,1.5,1.55,.07,1],...[-.08,0,.08].map(d=>['T',s*.44+d,1.5,1.55,.04,s*.44+d*1.4,1.36,1.75,.03,5])])]],
  neck:[[0,2.7,1.5],[['T',0,2.7,1.4,.42,0,3.05,2.15,.32,1]]],head:[[0,3.05,2.15],[['E',0,3.02,2.45,.27,.34,.42,1],['T',0,3.05,2.6,.27,0,2.97,3.25,.18,1,.8],['T',0,3.2,2.7,.12,0,3.1,3.2,.07,2],...rdnBoth(s=>[['T',s*.16,3.3,2.62,.09,s*.17,3.42,2.52,.05,4],...[0,1,2,3,4].map(i=>['B',s*.15-.03,2.72,2.72+i*.12,s*.15+.03,2.83,2.78+i*.12,6])]),...rdnEye(.23,3.14,2.6,.06)]],
  jaw:[[0,2.85,2.35],[['T',0,2.74,2.35,.17,0,2.68,3.2,.1,1,1.1],['B',-.1,2.74,2.6,.1,2.79,3.2,4]]],
  tail:[[0,2.35,-1.1],[['T',0,2.35,-1,.5,0,2.3,-2.9,.24,1]]],tail2:[[0,2.3,-2.9],[['T',0,2.3,-2.8,.24,0,2.35,-5.35,.07,1]]],
  ...rdnLeg(2,.38,-.2,2.1,.4,.16,.32,rdnFtT(.75)),...rdnLeg(3,-.38,-.2,2.1,.4,.16,.32,rdnFtT(.75))}};
/* 彎龍：吃植物，多半四隻腳走路 */
RDNSP.camp={n:'彎龍',L:5.5,h:2,s:.09,sp:1,step:.12,call:[420,300,.5],st:9,txt:'彎龍：長 5.5 公尺，用嘴喙啃低矮的植物',col:rdnSkin([0x7a6a3c,0x4a4226,0xd8c898,0x8a5a30,0x16181a,0xd8d0b8,0xe8c040],.5,4,.6),P:{
  body:[[0,1.45,0],[['E',0,1.4,.1,.42,.52,.95,1],['E',0,1.5,-.4,.4,.5,.6,1]]],neck:[[0,1.5,.85],[['T',0,1.5,.75,.28,0,1.72,1.35,.17,1],['E',0,1.76,1.55,.15,.17,.26,1],['T',0,1.72,1.7,.12,0,1.66,1.95,.09,2],...rdnEye(.12,1.82,1.58,.04)]],
  tail:[[0,1.5,-.8],[['T',0,1.5,-.7,.36,0,1.4,-2,.17,1]]],tail2:[[0,1.4,-2],[['T',0,1.4,-1.9,.17,0,1.25,-3.5,.05,1]]],...rdnLeg(0,.28,.65,1.1,.13,.08,-.05,rdnFtS),...rdnLeg(1,-.28,.65,1.1,.13,.08,-.05,rdnFtS),...rdnLeg(2,.28,-.35,1.4,.27,.11,.18,rdnFtT(.36)),...rdnLeg(3,-.28,-.35,1.4,.27,.11,.18,rdnFtT(.36))}};
/* 美頜龍：跟雞差不多大的小掠食者 */
RDNSP.comp={n:'美頜龍',L:1,h:.45,s:.03,sp:1.1,step:0,two:1,call:[900,700,.15],st:5,txt:'美頜龍：長約 1 公尺，抓蜥蜴吃的小恐龍',col:rdnSkin([0x7a5a30,0x3a2818,0xe0d0a8,0x9a4a28,0x101010,0xe8e0d0,0xe8b830],.3,16,.7),P:{
  body:[[0,.29,0],[['E',0,.29,.02,.055,.075,.15,1],['T',.05,.25,.12,.018,.05,.18,.16,.012,2],['T',-.05,.25,.12,.018,-.05,.18,.16,.012,2]]],neck:[[0,.32,.13],[['T',0,.32,.12,.035,0,.4,.21,.025,1],['E',0,.41,.24,.028,.03,.045,1],['T',0,.4,.26,.02,0,.39,.31,.012,2],...rdnEye(.025,.42,.24,.012)]],tail:[[0,.3,-.12],[['T',0,.3,-.1,.045,0,.29,-.35,.02,1]]],tail2:[[0,.29,-.35],[['T',0,.29,-.33,.02,0,.3,-.68,.008,1]]],
  ...rdnLeg(2,.04,-.02,.27,.035,.015,.04,rdnFtT(.08)),...rdnLeg(3,-.04,-.02,.27,.035,.015,.04,rdnFtT(.08))}};
/* 始祖鳥：全長約半公尺，有牙齒、翅膀上有爪子、尾巴是長長的骨頭加羽毛 */
const rdnWg=(s,x,y,z,a,b,ch,c,c2)=>{const o={};const i=s>0?0:1;o['w'+i]=[[s*x,y,z],[['T',s*x,y,z,.02*ch*4,s*(x+a),y,z+ch*.2,.015*ch*4,c,1],...Array.from({length:6},(_,q)=>['B',Math.min(s*(x+a*q/6),s*(x+a*(q+1)/6)),y-.01,z-ch,Math.max(s*(x+a*q/6),s*(x+a*(q+1)/6)),y+.01,z+ch*.12,c])]];o['v'+i]=[[s*(x+a),y,z],Array.from({length:6},(_,q)=>['B',Math.min(s*(x+a+b*q/6),s*(x+a+b*(q+1)/6)),y-.01,z-ch*(1-q*.09)-q*ch*.1,Math.max(s*(x+a+b*q/6),s*(x+a+b*(q+1)/6)),y+.01,z+ch*(.12-q*.12),q>3?c2:c])];return o};
RDNSP.arch={n:'始祖鳥',L:.5,h:.3,s:.02,fly:1,bird:1,call:[1700,1300,.16],st:5,txt:'始祖鳥：連尾巴只有 50 公分長，跟烏鴉差不多大',col:rdnSkin([0x2a3040,0x14161e,0x8a8478,0xc8803a,0x101010,0xe8e0d0,0xe0a030],0,1,.6),P:{
  body:[[0,.16,0],[['E',0,.17,0,.05,.055,.1,1],['T',0,.19,.07,.035,0,.235,.12,.025,1],['E',0,.25,.145,.025,.026,.035,1],['T',0,.245,.16,.016,0,.24,.2,.01,4],['B',.02,.25,.14,.04,.27,.16,7],['B',-.04,.25,.14,-.02,.27,.16,7],['B',-.02,.15,-.32,.02,.17,-.08,1],['B',-.06,.15,-.3,.06,.17,-.14,2],...rdnBoth(s=>[['T',s*.03,.12,-.01,.016,s*.03,.01,.01,.008,4],['B',s*.03-.02,0,0,s*.03+.02,.02,.05,4]])]],
  ...rdnWg(1,.04,.2,.03,.12,.17,.11,1,2),...rdnWg(-1,.04,.2,.03,.12,.17,.11,1,2)}};
/* 喙嘴翼龍：翼展 1.8 公尺，尾巴末端有菱形的小片 */
RDNSP.rham={n:'喙嘴翼龍',L:1.2,h:.4,s:.05,fly:1,call:[1100,760,.3],st:9,txt:'喙嘴翼龍：翼展 1.8 公尺，在潟湖上抓魚',col:rdnSkin([0xa8906a,0x5a4a3a,0xe8dcc0,0xb05030,0x101010,0xf0e8d8,0xe0b030],0,1,.5),P:{
  body:[[0,.2,0],[['E',0,.2,0,.09,.09,.2,1],['T',0,.23,.15,.06,0,.27,.3,.05,1],['T',0,.27,.32,.055,0,.25,.52,.02,4],['T',0,.18,-.15,.04,0,.18,-.68,.015,2],['B',-.075,.17,-.8,.075,.2,-.66,4],['B',.05,.27,.32,.1,.32,.37,7],['B',-.1,.27,.32,-.05,.32,.37,7]]],...rdnWg(1,.08,.22,.06,.3,.52,.24,1,2),...rdnWg(-1,.08,.22,.06,.3,.52,.24,1,2)}};
/* ======== 白堊紀的動物 ======== */
/* 暴龍：頭長一公尺多，前肢很小只有兩根手指 */
RDNSP.trex={n:'暴龍',L:12.3,h:4.6,s:.13,sp:1.7,step:.9,two:1,call:[84,36,1.9],st:16,txt:'暴龍：長 12.3 公尺，臀部高將近 4 公尺，牙齒像香蕉一樣大',col:rdnSkin([0x6a5a40,0x352c22,0xc0ae88,0x8a3a2a,0x141210,0xf0e8d0,0xf0b020],.4,1.9,.75),P:{
  body:[[0,3.7,0],[['E',0,3.5,.7,.98,1.32,1.9,1],['E',0,3.65,-.8,.82,1.08,1.4,1],['T',0,3.95,2,.85,0,4.25,2.6,.7,1],...rdnBoth(s=>[['T',s*.62,2.95,2.2,.15,s*.66,2.6,2.05,.11,1],['T',s*.66,2.6,2.05,.1,s*.6,2.45,2.4,.07,1],...[-.05,.05].map(d=>['T',s*.6+d,2.45,2.4,.05,s*.6+d*1.6,2.32,2.56,.04,5])])]],
  neck:[[0,4.1,2.4],[['T',0,4.05,2.3,.74,0,4.4,3.15,.6,1]]],head:[[0,4.4,3.15],[['E',0,4.42,3.6,.56,.52,.62,1],['T',0,4.38,3.8,.46,0,4.28,4.72,.3,1,.85],['T',0,4.62,3.9,.2,0,4.5,4.65,.12,2],...rdnBoth(s=>[['T',s*.3,4.86,3.72,.11,s*.32,4.88,3.98,.09,2],...[0,1,2,3,4,5,6].map(i=>['B',s*.29-.05,3.86-(i%3)*.05,3.86+i*.15,s*.29+.05,4.06,3.95+i*.15,6])]),...rdnBoth(s=>[['B',s*.12-.05,3.9,4.94,s*.12+.05,4.06,5.02,6]]),...rdnEye(.46,4.68,3.82,.08)]],
  jaw:[[0,3.98,3.4],[['T',0,3.82,3.4,.34,0,3.72,4.7,.2,1,1.05],['B',-.2,3.86,3.9,.2,3.93,4.8,4],...rdnBoth(s=>[0,1,2,3,4].map(i=>['B',s*.24-.04,3.88,3.95+i*.17,s*.24+.04,4,4.03+i*.17,6]))]],
  tail:[[0,3.75,-1.7],[['T',0,3.72,-1.5,.88,0,3.6,-4.3,.45,1]]],tail2:[[0,3.6,-4.3],[['T',0,3.6,-4.1,.45,0,3.55,-7.2,.11,1]]],
  ...rdnLeg(2,.6,-.3,3.4,.66,.25,.5,rdnFtT(1.1)),...rdnLeg(3,-.6,-.3,3.4,.66,.25,.5,rdnFtT(1.1))}};
/* 三角龍：頭盾、兩根長角、一根短角、鸚鵡一樣的嘴 */
RDNSP.tric={n:'三角龍',L:8.4,h:3.1,s:.115,sp:1,step:.55,call:[150,95,.9],st:12,eat:.42,txt:'三角龍：長 8.4 公尺，光是頭就有 2 公尺多',col:rdnSkin([0x7a6650,0x4a3c30,0xc8b490,0xb0502c,0x18140f,0xe8dcc0,0xe8b030],.6,2.4,.6),P:{
  body:[[0,2,0],[['E',0,1.85,-.5,1.05,1.1,1.75,1],['E',0,1.8,.6,.92,.98,1.2,1],['E',0,2.1,-1.1,.88,.9,1.1,1]]],
  neck:[[0,1.9,1.5],[['T',0,1.85,1.3,.72,0,1.8,2.1,.55,1],['E',0,1.72,2.55,.5,.5,.6,1],['T',0,1.6,2.8,.42,0,1.42,3.35,.26,1,.8],['T',0,1.42,3.35,.24,0,1.12,3.62,.1,2,.7],['T',0,1.86,3.2,.13,0,2.2,3.34,.05,6],
    ...Array.from({length:9},(_,i)=>{const a=(i-4)*.36;return['T',Math.sin(a)*.45,1.95+Math.cos(a)*.3,2.1,.34,Math.sin(a)*1.05,1.95+Math.cos(a)*1.02,1.72,.17,i%2?1:4]}),...Array.from({length:11},(_,i)=>{const a=(i-5)*.31;return['E',Math.sin(a)*1.2,1.95+Math.cos(a)*1.16,1.66,.1,.12,.1,6]}),
    ...rdnBoth(s=>[['T',s*.3,2.1,2.6,.15,s*.42,2.55,3.1,.1,6],['T',s*.42,2.55,3.1,.1,s*.5,2.72,3.6,.04,6]]),...rdnEye(.46,1.88,2.68,.06)]],
  tail:[[0,1.9,-2],[['T',0,1.85,-1.8,.62,0,1.4,-3.2,.3,1]]],tail2:[[0,1.4,-3.2],[['T',0,1.4,-3.1,.3,0,.95,-4.65,.08,1]]],
  ...rdnLeg(0,.68,.95,1.55,.36,.2,-.1,rdnFtS),...rdnLeg(1,-.68,.95,1.55,.36,.2,-.1,rdnFtS),...rdnLeg(2,.66,-1.15,1.85,.48,.22,.18,rdnFtS),...rdnLeg(3,-.66,-1.15,1.85,.48,.22,.18,rdnFtS)}};
/* 甲龍：背上一排排骨片，尾巴末端是骨錘 */
RDNSP.anky={n:'甲龍',L:7,h:1.8,s:.1,sp:.75,step:.4,call:[190,120,.6],st:10,eat:.2,txt:'甲龍：長約 7 公尺，尾巴末端是一塊骨錘',col:rdnSkin([0x7a5c3a,0x4a3622,0xc8ac7c,0x9a8058,0x18140f,0xe0d0a8,0xd8a030],.7,3,.5),P:{
  body:[[0,1.2,0],[['E',0,1.12,-.1,1.05,.66,1.75,1],['E',0,1.15,-1,.95,.62,1.1,1],...Array.from({length:7},(_,i)=>[-.75,-.35,0,.35,.75].map(x=>['T',x,1.62-x*x*.42,1.2-i*.48,.13,x*1.08,1.8-x*x*.42,1.12-i*.48,.06,6])).flat(),...rdnBoth(s=>Array.from({length:7},(_,i)=>['T',s*.95,1.15,1.1-i*.45,.13,s*1.28,1.2,1-i*.45,.05,6]))]],
  neck:[[0,1.15,1.5],[['T',0,1.12,1.3,.5,0,1.05,1.95,.36,1],['E',0,1.08,2.25,.36,.27,.36,4],['T',0,1,2.45,.24,0,.92,2.72,.16,2],...rdnBoth(s=>[['T',s*.26,1.2,2.05,.1,s*.45,1.28,1.9,.05,6],['T',s*.28,1,2.05,.1,s*.46,.96,1.92,.05,6]]),...rdnEye(.31,1.15,2.38,.05)]],
  tail:[[0,1.1,-1.9],[['T',0,1.08,-1.7,.55,0,.95,-2.9,.26,1]]],tail2:[[0,.95,-2.9],[['T',0,.95,-2.8,.26,0,.88,-4,.13,1],['E',0,.88,-4.05,.36,.16,.28,6]]],
  ...rdnLeg(0,.62,.9,.95,.26,.16,-.06,rdnFtS),...rdnLeg(1,-.62,.9,.95,.26,.16,-.06,rdnFtS),...rdnLeg(2,.62,-1,1.05,.34,.17,.1,rdnFtS),...rdnLeg(3,-.62,-1,1.05,.34,.17,.1,rdnFtS)}};
/* 埃德蒙頓龍：鴨嘴龍的一種 */
RDNSP.edmo={n:'埃德蒙頓龍',L:10,h:3.3,s:.13,sp:1.2,step:.5,call:[260,170,1.1],st:12,eat:.55,txt:'埃德蒙頓龍：長約 10 公尺的鴨嘴龍，成群吃植物',col:rdnSkin([0x6a7a5a,0x3a4634,0xccc098,0xa8683a,0x18140f,0xd8ccb0,0xe0a830],.5,1.7,.65),P:{
  body:[[0,2.5,0],[['E',0,2.4,.2,.8,1,1.7,1],['E',0,2.55,-.8,.75,.95,1.2,1]]],
  neck:[[0,2.5,1.6],[['T',0,2.5,1.4,.56,0,2.85,2.5,.34,1],['E',0,2.9,2.85,.28,.33,.48,1],['T',0,2.82,3.1,.24,0,2.72,3.6,.17,2,1.2],['B',-.26,2.62,3.45,.26,2.75,3.8,2],['E',0,3.24,2.7,.13,.16,.24,4],...rdnEye(.25,3,2.95,.06)]],
  tail:[[0,2.5,-1.6],[['T',0,2.5,-1.4,.72,0,2.45,-3.8,.38,1]]],tail2:[[0,2.45,-3.8],[['T',0,2.45,-3.6,.38,0,2.3,-6.2,.1,1]]],
  ...rdnLeg(0,.48,1.05,1.9,.22,.12,-.08,rdnFtS),...rdnLeg(1,-.48,1.05,1.9,.22,.12,-.08,rdnFtS),...rdnLeg(2,.5,-.6,2.4,.5,.2,.32,rdnFtT(.62)),...rdnLeg(3,-.5,-.6,2.4,.5,.2,.32,rdnFtT(.62))}};
/* 風神翼龍：在地上用四隻腳走，翅膀摺起來；站直跟長頸鹿差不多高 */
const RDNQC=rdnSkin([0xcab48c,0x6a4e38,0xf0e6cc,0xc03828,0x181410,0xe0c890,0xf0c030],0,1,.55);
RDNSP.quet={n:'風神翼龍',L:5,h:4.8,s:.09,sp:1.2,step:.1,call:[520,240,.9],st:14,eat:.5,txt:'風神翼龍：站著將近 5 公尺高，張開翅膀約 10 公尺，在地上用四隻腳走',col:RDNQC,P:{
  body:[[0,2,0],[['T',0,2.15,.45,.42,0,1.75,-.55,.26,1],['T',0,1.7,-.5,.14,0,1.5,-.85,.05,2]]],
  neck:[[0,2.35,.6],[['T',0,2.3,.5,.26,0,3.95,1.15,.15,1],['E',0,4.15,1.3,.18,.26,.36,1],['T',0,4.1,1.5,.17,0,3.55,3.25,.03,6,.7],['T',0,3.98,1.45,.12,0,3.45,3.1,.03,4,.7],['T',0,4.4,1.35,.1,0,4.72,.95,.05,4,.5],...rdnEye(.16,4.2,1.42,.05)]],
  // 前腳就是翅膀，第四指往後摺
  l0:[[.42,2.2,.4],[['T',.42,2.2,.4,.17,.55,1.1,.5,.1,1]]],k0:[[.55,1.1,.5],[['T',.55,1.1,.5,.1,.58,.05,.6,.06,1],['T',.55,1.05,.45,.09,.62,2.5,-1.5,.035,2],['T',.57,1.2,.35,.09,.6,1.75,-.75,.05,1],['T',.57,1.35,.3,.08,.6,1.95,-.8,.05,1],['B',.5,0,.5,.68,.08,.85,5]]],l1:[[-.42,2.2,.4],[['T',-.42,2.2,.4,.17,-.55,1.1,.5,.1,1]]],k1:[[-.55,1.1,.5],[['T',-.55,1.1,.5,.1,-.58,.05,.6,.06,1],['T',-.55,1.05,.45,.09,-.62,2.5,-1.5,.035,2],['T',-.57,1.2,.35,.09,-.6,1.75,-.75,.05,1],['T',-.57,1.35,.3,.08,-.6,1.95,-.8,.05,1],['B',-.68,0,.5,-.5,.08,.85,5]]],
  l2:[[.2,1.75,-.45],[['T',.2,1.75,-.45,.15,.24,.95,-.3,.08,1]]],k2:[[.24,.95,-.3],[['T',.24,.95,-.3,.08,.25,.06,-.45,.05,1],['B',.17,0,-.5,.33,.07,-.12,5]]],l3:[[-.2,1.75,-.45],[['T',-.2,1.75,-.45,.15,-.24,.95,-.3,.08,1]]],k3:[[-.24,.95,-.3],[['T',-.24,.95,-.3,.08,-.25,.06,-.45,.05,1],['B',-.33,0,-.5,-.17,.07,-.12,5]]]}};
const rdnWq=s=>{const i=s>0?0:1,x=(a,z0,z1,c)=>['B',Math.min(s*a,s*(a+.3)),2.02,z0,Math.max(s*a,s*(a+.3)),2.1,z1,c];return{['w'+i]:[[s*.25,2.1,.2],[['T',s*.25,2.1,.35,.13,s*2,2.1,.55,.09,1],...Array.from({length:6},(_,q)=>x(.25+q*.3,-.95+q*.06,.45,1))]],['v'+i]:[[s*2.05,2.1,.3],[['T',s*2,2.1,.55,.09,s*5.1,2.1,-.55,.03,2],...Array.from({length:10},(_,q)=>x(2.05+q*.3,-.6-q*.02,.5-q*.105,q>6?2:1))]]}};
RDNSP.quef={n:'風神翼龍',L:5,h:1,s:.09,fly:1,fq:2.2,call:[520,240,.9],st:30,txt:'風神翼龍：翼展約 10 公尺，跟小飛機一樣大',col:RDNQC,P:{
  body:[[0,2.1,0],[['T',0,2.1,.5,.36,0,2.05,-.7,.2,1],['T',0,2.15,.6,.22,0,2.3,2.1,.13,1],['E',0,2.35,2.3,.17,.22,.32,1],['T',0,2.3,2.5,.15,0,2.12,4.2,.03,6,.7],['T',0,2.5,2.2,.1,0,2.75,1.8,.05,4,.5],['T',.14,2,-.6,.07,.16,2,-1.7,.04,2],['T',-.14,2,-.6,.07,-.16,2,-1.7,.04,2],...rdnEye(.15,2.4,2.4,.05)]],...rdnWq(1),...rdnWq(-1)}};
/* 滄龍：四片鰭腳、尾巴末端往下彎的尾鰭 */
RDNSP.mosa={n:'滄龍',L:13,h:2,s:.13,sea:1,swim:1,call:[70,40,1.6],st:20,txt:'滄龍：長約 13 公尺，是海裡的爬行動物，不是恐龍',col:rdnSkin([0x4a7088,0x22384c,0xd0d4cc,0x6a3040,0x101418,0xf0ecdc,0xe8c850],.45,1.5,.7),P:{
  body:[[0,0,0],[['E',0,0,.6,.82,.86,2.5,1],['E',0,0,-1.4,.66,.74,1.9,1],['T',0,.05,2.4,.62,0,.1,3.4,.46,1],...rdnBoth(s=>[['T',s*.7,-.35,1.7,.26,s*1.95,-.75,.75,.1,2,1],['T',s*1.1,-.5,1.3,.24,s*1.8,-.75,.4,.1,2],['T',s*.5,-.35,-1.9,.2,s*1.35,-.65,-2.7,.08,2]])]],
  head:[[0,.1,3.4],[['E',0,.14,3.75,.46,.38,.6,1],['T',0,.14,3.9,.4,0,.06,5.25,.14,1,.9],...rdnBoth(s=>Array.from({length:8},(_,i)=>['B',s*(.33-i*.028)-.05,-.18+i*.006,4+i*.15,s*(.33-i*.028)+.05,-.04,4.08+i*.15,6])),...rdnEye(.38,.3,4,.08)]],jaw:[[0,-.12,3.6],[['T',0,-.22,3.6,.28,0,-.24,5.1,.1,1,1.1],['B',-.14,-.16,4,.14,-.1,5,4]]],
  tail:[[0,0,-2.8],[['T',0,0,-2.6,.6,0,-.05,-5,.34,1]]],tail2:[[0,-.05,-5],[['T',0,-.05,-4.9,.34,0,-.75,-7.7,.08,1],['T',0,-.15,-5.9,.26,0,.85,-7.1,.08,2,.6],['T',0,-.25,-6.2,.2,0,-.6,-7.4,.1,2,.6]]]}};
/* 菊石：會漂浮的螺旋殼 */
RDNSP.ammo={n:'菊石',L:.7,h:.6,s:.05,sea:1,swim:1,call:[900,700,.05],st:4,txt:'菊石：魷魚的遠親，住在螺旋殼的最外面一格',col:rdnSkin([0xc89058,0x7a4a2c,0xe8d0a0,0xe8a088,0x181410,0xf0e0c8,0xf0d060],.2,22,.6),P:{body:[[0,0,0],[...Array.from({length:26},(_,i)=>{const a=i*.42,r=.05+i*.0085;return['E',0,Math.sin(a)*r,-Math.cos(a)*r,.05+i*.0024,.035+i*.0026,.035+i*.0026,i%3?1:2]}),...[-.06,-.02,.02,.06].map(x=>['T',x,-.2,.1,.02,x*2.2,-.24,.36,.012,4])]]}};
/* 小魚群 */
RDNSP.fish={n:'硬骨魚',L:.9,h:.3,s:.06,sea:1,swim:1,call:[900,700,.02],st:0,txt:'一群硬骨魚：滄龍的食物',col:rdnSkin([0x9ab0b8,0x3a5868,0xeef2f0,0xc86040,0x101418,0xffffff,0x202830],0,1,.8),P:{body:[[0,0,0],[['E',0,0,.08,.08,.15,.36,1],['T',0,.12,0,.05,0,.22,-.12,.02,2],['B',.05,.02,.26,.1,.08,.32,5],['B',-.1,.02,.26,-.05,.08,.32,5]]],tail:[[0,0,-.24],[['T',0,0,-.22,.07,0,0,-.38,.03,1],['T',0,0,-.36,.04,0,.17,-.54,.02,2],['T',0,0,-.36,.04,0,-.17,-.54,.02,2]]]}};
/* 阿根廷龍：已知最大的恐龍之一，只有少數骨頭，整隻的樣子是推測的 */
RDNSP.argt={n:'阿根廷龍',L:35,h:13,s:.36,sp:1.1,step:1.4,call:[52,30,3],st:36,txt:'阿根廷龍：推定長 35 公尺、肩高 7 公尺，只找到少數骨頭，整隻的樣子是推測的',col:rdnSkin([0xa07c50,0x64462c,0xd8c49c,0xa87850,0x18181a,0xd8ccb8,0xe0a840],.5,.85,.6),P:{
  body:[[0,5.6,0],[['E',0,5.3,-.4,2.35,2.5,4.4,1],['E',0,5.6,1.9,2.05,2.1,2.6,1],['E',0,5.3,-2.9,1.95,2.1,2.3,1]]],
  neck:[[0,6.5,3.8],[['T',0,6.2,3.4,1.6,0,8.4,7.6,1,1],['T',0,8.4,7.6,1,0,11.3,12.2,.56,1],['E',0,11.6,12.9,.5,.5,.85,1],['T',0,11.4,13.2,.42,0,11.1,14,.32,1],['B',-.36,10.85,13.3,.36,11,14.2,5],...rdnEye(.44,11.75,12.9,.14)]],
  tail:[[0,5.6,-4.4],[['T',0,5.5,-4,1.55,0,4.5,-9.8,.78,1]]],tail2:[[0,4.5,-9.8],[['T',0,4.5,-9.4,.78,0,3,-15.5,.36,1],['T',0,3,-15.5,.36,0,2.4,-20.6,.16,1]]],
  ...rdnLeg(0,1.5,2.4,4.8,.95,.6,-.15,rdnFtS),...rdnLeg(1,-1.5,2.4,4.8,.95,.6,-.15,rdnFtS),...rdnLeg(2,1.45,-2.9,4.9,1.1,.62,.35,rdnFtS),...rdnLeg(3,-1.45,-2.9,4.9,1.1,.62,.35,rdnFtS)}};
/* 一窩泰坦巨龍的蛋：每顆 14 公分 */
RDNSP.nest={n:'恐龍蛋窩',L:1.2,h:.2,s:.028,sit:1,call:[1,1,0],st:3,txt:'泰坦巨龍的蛋窩：一窩 15 到 40 顆，每顆直徑約 14 公分',col:rdnSkin([0xe0d0b0,0xb8a484,0xf0e4cc,0x8a6a48,0x201a14,0xf0e8d8,0xe0a840],0,1,.4),P:{body:[[0,0,0],[...Array.from({length:26},(_,i)=>{const a=i*2.4,r=.09*Math.sqrt(i);return['E',Math.cos(a)*r,.07+(i<7?.09:0),Math.sin(a)*r,.07,.07,.07,1]}),...Array.from({length:18},(_,i)=>{const a=i*.35;return['T',Math.cos(a)*.6,.02,Math.sin(a)*.6,.05,Math.cos(a+.3)*.62,.05,Math.sin(a+.3)*.62,.03,4]})]]}};
/* ======== 恐龍怎麼動 ======== 不用引擎的生物系統：恐龍沒有碰撞，也不會攻擊，玩家擋在前面牠就停下來看。
   每個世界的 T.rdn 是一群一群的 {k 種類,p 走的路線（繞圈）,n 幾隻,at 從第幾段開始,gap 前後間隔,side 左右錯開,sc 大小}；飛的和游的是 {k,c:[u,w],r,y,n}；固定不動的是 {k,at0:[[u,w]…]}；停在枝頭的是 {k,perch:[[u,y,w]…],n} */
let rdnSrt=0,rdnT=null,rdnL=[],rdnSeen=new Set();
function rdnDrop(){for(const a of rdnL)if(a.M)scene.remove(a.M.root);rdnL=[];rdnT=null;for(const G of rdnGeo.values()){G.low.dispose();for(const n in G.hi||{})G.hi[n][0].dispose()}rdnGeo.clear()}
const rdnGo=(p,s)=>{let i=0;for(let q=0;q<999;q++){const a=p[i],b=p[(i+1)%p.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(s<=l)return[a[0]+(b[0]-a[0])*s/l,a[1]+(b[1]-a[1])*s/l,(i+1)%p.length,Math.atan2(b[0]-a[0],b[1]-a[1])];s-=l;i=(i+1)%p.length}return[p[0][0],p[0][1],1,0]};
const rdnRing=(u,w,a,b,n=16,ph=0)=>Array.from({length:n},(_,i)=>{const t=i/n*6.2832+ph;return[u+Math.cos(t)*a,w+Math.sin(t)*b]});
function rdnBorn(T){rdnT=T;rdnL=[];rdnSrt=0;for(const g of T.rdn)for(let i=0;i<g.n;i++){const S=RDNSP[g.k],a={S,k:g.k,g,sc:(g.sc?g.sc[i%g.sc.length]:1)*(.96+hash(i,3,g.n)*.08),ph:i*1.7,v:0,st:'go',stT:6+hash(i,5,7)*20,cT:5+hash(i,9,2)*25,nx:0,ny:0,jw:0,pt:0,sd:i*2.4};
  if(g.perch){const q=g.perch[(i*2)%g.perch.length];a.pi=(i*2)%g.perch.length;a.x=q[0];a.y=q[1];a.z=q[2];a.yaw=i*2;a.st='sit';a.stT=2+i*1.7}
  else if(g.at0){const q=g.at0[i];a.x=q[0];a.z=q[1];a.y=T.rdnY(q[0],q[1])+(g.y||0);a.yaw=i*1.3}
  else if(g.c){a.an=i/g.n*6.2832+(g.ph||0);a.rr=g.r*(.7+.3*hash(i,2,4));a.x=g.c[0]+Math.cos(a.an)*a.rr;a.z=g.c[1]+Math.sin(a.an)*a.rr;a.y=g.y;a.yaw=0}
  else{const L=g.p.reduce((s,q,j)=>s+Math.hypot(g.p[(j+1)%g.p.length][0]-q[0],g.p[(j+1)%g.p.length][1]-q[1]),0),q=rdnGo(g.p,(((g.at||0)*L-i*(g.gap||S.L*1.25))%L+L)%L),o=(i%2?1:-1)*(g.side||0);a.o=[Math.cos(q[3])*o,-Math.sin(q[3])*o];a.x=q[0]+a.o[0];a.z=q[1]+a.o[1];a.wp=q[2];a.yaw=q[3];a.y=T.rdnY(a.x,a.z)}
  rdnL.push(a)}}
const rdnTurn=(a,t,m)=>{const d=((t-a.yaw+Math.PI*3)%6.2832+6.2832)%6.2832-Math.PI;a.yaw+=clamp(d,-m,m);return d};
function rdnCall(a,d){if(!ac)return;const[f,g,l]=a.S.call,k=clamp(1-d/(60+a.S.L*8),0,1);if(k<=0)return;try{const q=.92+Math.random()*.16;if(a.S.L>4){tone(f*q,g*q,l,'sawtooth',.07*k);tone(f*1.5*q,g*1.4*q,l*.8,'triangle',.06*k,.08);noiseHit(l*.8,500,.1*k,1.4)}else tone(f*q,g*q,l,'triangle',.05*k)}catch(e){}}
function rdnStep(a,d){const w=a.S.step;if(!w||d>18+a.S.L*2)return;const k=(1-d/(18+a.S.L*2))*w*a.sc;if(ac)try{tone(62,34,.2,'sine',.2*k);noiseHit(.14,180,.3*k,2.5)}catch(e){}if(w>=.8&&P.ground&&d<24)camShake=Math.max(camShake,.05*k)}
function rdnMove(a,T,dt,d,pu,pw,py){const S=a.S,g=a.g,L=S.L*a.sc,fx=Math.sin(a.yaw),fz=Math.cos(a.yaw);
  // 有人或同伴在正前方就停下來
  const ahead=(x,z,e)=>{const X=x-a.x,Z=z-a.z,f=X*fx+Z*fz,s=X*fz-Z*fx;return f>0&&f<L*.45+e&&Math.abs(s)<L*.09+e*.5};
  let stop=!P.fly&&!dead&&Math.abs(py-a.y)<S.h*a.sc+2&&ahead(pu,pw,2.5+L*.12);if(!stop)for(const b of rdnL)if(b!==a&&b.g===g&&ahead(b.x,b.z,b.S.L*b.sc*.45+1)){stop=(a.jam=(a.jam||0)+dt)<9;if(a.jam>14)a.jam=0;break}
  a.stT-=dt;if(a.stT<=0){a.st=a.st==='go'?'eat':'go';a.stT=a.st==='eat'?5+Math.random()*8:14+Math.random()*24}
  const V=stop||a.st==='eat'?0:(g.sp||S.sp)*(.94+.06*Math.sin(a.sd));a.v+=clamp(V-a.v,-dt*.9,dt*.6);
  if(a.v>.02){let q=g.p[a.wp],X=q[0]+a.o[0]-a.x,Z=q[1]+a.o[1]-a.z;if(Math.hypot(X,Z)<Math.max(2,L*.55)){a.wp=(a.wp+1)%g.p.length}rdnTurn(a,Math.atan2(X,Z),a.v/Math.max(1.2,L*.5)*dt);a.x+=Math.sin(a.yaw)*a.v*dt;a.z+=Math.cos(a.yaw)*a.v*dt}
  const lg=S.P.l2[0][1]*a.sc,A=S.two?.42:.3,p0=a.ph;a.ph+=6.2832*a.v/(4*A*lg)*dt;if(Math.floor(a.ph/1.5708)!==Math.floor(p0/1.5708)&&(!S.two||Math.floor(a.ph/1.5708)%2===0))rdnStep(a,d);
  const zf=(S.P.l0?S.P.l0[0][2]:S.L*.09)*a.sc,zb=(S.P.l0?S.P.l2[0][2]:-S.L*.09)*a.sc,yf=T.rdnY(a.x+fx*zf,a.z+fz*zf),yb=T.rdnY(a.x+fx*zb,a.z+fz*zb),k=Math.min(1,dt*3);a.y+=((yf+yb)/2-a.y)*k;a.pt+=(-Math.atan2(yf-yb,zf-zb)*.8-a.pt)*k}
function rdnPose(a,dt,d,pu,pw,t){const M=a.M,S=a.S,amp=clamp(a.v/(S.sp*.5),0,1),A=(S.two?.42:.3)*amp;M.root.position.set(THX+a.x,a.y+(S.two?Math.abs(Math.sin(a.ph))*.03*S.h*amp:0),rdnT.Z+a.z);M.root.rotation.set(a.pt,a.yaw,0,'YXZ');
  for(const[n,o]of[[0,1.57],[1,4.71],[2,0],[3,3.14]]){if(!M['l'+n])continue;M['l'+n].rotation.x=A*Math.sin(a.ph+o);M['k'+n].rotation.x=(n<2?-.8:1)*amp*(S.two?.7:.45)*Math.max(0,-Math.cos(a.ph+o))}
  const near=d<S.L*1.6+8,f=near?clamp((((Math.atan2(pu-a.x,pw-a.z)-a.yaw+Math.PI*3)%6.2832+6.2832)%6.2832-Math.PI),-.55,.55):Math.sin(t*.23+a.sd)*.16,e=a.st==='eat'&&a.v<.3?(S.eat==null?.32:S.eat)+Math.sin(t*1.6+a.sd)*.035:Math.sin(a.ph*2)*.015,k=Math.min(1,dt*1.4);a.ny+=(f-a.ny)*k;a.nx+=(e-a.nx)*k;
  if(M.neck){M.neck.rotation.set(a.nx,a.ny*(M.head?.5:1),0)}if(M.head)M.head.rotation.set(a.nx*.4,a.ny*.6,0);a.jw=Math.max(0,a.jw-dt);if(M.jaw)M.jaw.rotation.x+=((a.jw>0?.5:.03+.03*Math.sin(t*1.1+a.sd))-M.jaw.rotation.x)*Math.min(1,dt*6);
  if(M.tail){const w=Math.sin(t*.8+a.sd)*.09+Math.sin(a.ph)*.05*amp;M.tail.rotation.y=w;if(M.tail2)M.tail2.rotation.y=Math.sin(t*.8+a.sd-.9)*.16}}
/* 會飛的：在天上繞圈，或者在枝頭之間飛來飛去 */
function rdnFly(a,dt,t){const M=a.M,g=a.g;let flap=.55,fq=a.S.fq||(a.S.bird?17:7);if(g.perch){if(a.st==='sit'){a.stT-=dt;flap=0;if((a.hp=(a.hp||0)-dt)<0){a.hp=.6+Math.random()*2.5;a.yaw+=(Math.random()-.5)*1.4}if(a.stT<=0){let n=a.pi;for(let q=0;q<8;q++){const c=Math.random()*g.perch.length|0;if(!rdnL.some(b=>b.g===g&&b.pi===c)){n=c;break}}if(n!==a.pi){a.pi=n;a.fr=[a.x,a.y,a.z];a.to=g.perch[n];a.ft=0;a.fl=Math.hypot(a.to[0]-a.x,a.to[1]-a.y,a.to[2]-a.z)/6+.3;a.st='fly'}else a.stT=2}}
    else{a.ft+=dt/a.fl;const q=Math.min(1,a.ft),e=q*q*(3-2*q);a.x=a.fr[0]+(a.to[0]-a.fr[0])*e;a.z=a.fr[2]+(a.to[2]-a.fr[2])*e;a.y=a.fr[1]+(a.to[1]-a.fr[1])*e+Math.sin(q*3.1416)*1.2;a.yaw=Math.atan2(a.to[0]-a.fr[0],a.to[2]-a.fr[2]);if(q>=1){a.st='sit';a.stT=4+Math.random()*9}}}
  else{const v=g.sp||7;a.an+=v/a.rr*dt;a.x=g.c[0]+Math.cos(a.an)*a.rr;a.z=g.c[1]+Math.sin(a.an)*a.rr;a.y=g.y+Math.sin(t*.4+a.sd)*3+a.sd%5;a.yaw=Math.atan2(-Math.sin(a.an),Math.cos(a.an));flap*=clamp(Math.sin(t*.5+a.sd)*2+.6,.06,1)}
  M.root.position.set(THX+a.x,a.y,rdnT.Z+a.z);M.root.rotation.set(0,a.yaw,g.perch?0:.3,'YXZ');const s=flap?Math.sin(t*fq+a.sd)*flap:0;for(const i of[0,1]){const q=i?1:-1;if(flap){M['w'+i].rotation.set(0,0,-q*s);M['v'+i].rotation.set(0,0,-q*s*.7)}else{M['w'+i].rotation.set(0,-q*-1.25,0);M['v'+i].rotation.set(0,-q*-.2,0)}}}
/* 水裡的：繞圈游，身體左右擺；滄龍只會從旁邊經過 */
function rdnSwim(a,dt,t){const M=a.M,g=a.g,S=a.S,v=g.sp||1.5;a.an+=v/a.rr*dt;a.x=g.c[0]+Math.cos(a.an)*a.rr;a.z=g.c[1]+Math.sin(a.an)*a.rr;const b=Math.sin(t*.21+a.sd);a.y=g.y+b*(g.dy||2);a.yaw=Math.atan2(-Math.sin(a.an),Math.cos(a.an));const w=v*2.4/Math.max(.8,Math.sqrt(S.L)),s=Math.sin(t*w+a.sd);M.root.position.set(THX+a.x,a.y,rdnT.Z+a.z);M.root.rotation.set(-Math.cos(t*.21+a.sd)*.06,a.yaw+s*.05,S.L>5?.12:0,'YXZ');
  if(M.tail)M.tail.rotation.y=-Math.sin(t*w+a.sd-.7)*.22;if(M.tail2)M.tail2.rotation.y=-Math.sin(t*w+a.sd-1.5)*.36;if(M.head)M.head.rotation.y=s*.07;a.jw=Math.max(0,a.jw-dt);if(M.jaw)M.jaw.rotation.x+=((a.jw>0?.45:.04)-M.jaw.rotation.x)*Math.min(1,dt*4)}
function rdnTick(dt){const T=thmAt();if(T!==rdnT){if(rdnT)rdnDrop();if(!T||!T.rdn)return;rdnBorn(T)}if(!T||!ready||thmPend)return;dt=Math.min(dt,.1);/* 亮度跟方塊一樣隨日夜變化 */if(rdnMats[0])rdnMats[0].color.copy(matO.uniforms.tint.value).multiplyScalar(Math.max(matO.uniforms.day.value,.1));const pu=P.p.x-THX,pw=P.p.z-T.Z,py=P.p.y,t=performance.now()/1000,NR=clamp(R*13,80,150),t0=performance.now(),slow=()=>performance.now()-t0>14;if((rdnSrt-=dt)<0){rdnSrt=2;for(const a of rdnL)a.d0=Math.hypot(a.x-pu,a.z-pw);rdnL.sort((a,b)=>a.d0-b.d0)}/* 近的先做 */
  for(const a of rdnL){const S=a.S,d=Math.hypot(a.x-pu,a.z-pw),big=clamp(S.L*S.L*2.2,S.fly&&!S.bird?120:60,700);if(d>big){if(a.M)a.M.root.visible=false;continue}
    if(!a.M){if(slow())continue;a.M=rdnModel(a.k);a.M.root.scale.setScalar(a.sc);scene.add(a.M.root);rdnPlace(a)}
    a.M.root.visible=true;let on=d<Math.min(NR,30+S.L*12);if(on&&!a.M.hi){if(!slow())rdnFine(a.M,a.k,slow);on=!!a.M.hi}if(a.M.hi)a.M.hi.visible=on;a.M.low.visible=!on;if(!on)continue;/* 離太遠就停著不更新 */
    if(S.sit)rdnPlace(a);else if(S.swim)rdnSwim(a,dt,t);else if(S.fly)rdnFly(a,dt,t);else{rdnMove(a,T,dt,d,pu,pw,py);rdnPose(a,dt,d,pu,pw,t)}
    if(S.call[2]&&(a.cT-=dt)<=0){a.cT=14+Math.random()*30;a.jw=S.call[2]+.2;rdnCall(a,d)}
    if(d<S.L*.9+5&&Math.abs(py-a.y)<S.L+8&&!rdnSeen.has(a.k)&&!dead){rdnSeen.add(a.k);toast(S.txt,true)}}}
const rdnPlace=a=>{a.M.root.position.set(THX+a.x,a.y,rdnT.Z+a.z);a.M.root.rotation.set(0,a.yaw,0,'YXZ')};
{const t=tickMaze;tickMaze=function(dt){t(dt);rdnTick(dt)};const ck=clearKraken;clearKraken=function(){ck();rdnDrop();rdnSeen.clear()}}
/* ======== 世界一：侏羅紀 ======== 約一億五千萬年前的北美西部（莫里森層），東邊接上歐洲的索倫霍芬潟湖。那時候還沒有草，也沒有花 */
const RDNG=24,RDNB=[110,260],RDND=[90,-175],RDNS=[-165,20],RDNK=[-140,-235],RDNH=[-140,300],RDNA=[600,-60];
const rdnRc=w=>-240+55*Math.sin(w/150)+25*Math.sin(w/61+1),RDNIL=[[600,-60,58,5],[705,70,34,3],[545,120,26,3],[690,-190,40,4],[590,-200,18,2]];
const rdnJh=new Map();
/* [高度, 種類, 水]：種類 0 平原、1 森林、2 河床、3 河邊、4 赤色崖、5 沙灘、6 潟湖底、7 小島、8 泥地 */
function rdnJ(u,w){const q=(u+1100)*2400+w+1100;let c=rdnJh.get(q);if(c)return c;const n=N.b.n2(u/90,w/90),f=N.b.n2(u/17,w/17);let h=7+Math.round(n*2.6),t=Math.hypot(u-RDNB[0],w-RDNB[1])+n*30<175||n+N.b.n2(u/60,w/60+9)*.6>.62?1:0;
  const r=rdnRc(w),d=u-r,hw=15+f*2;if(u<120){const a=Math.abs(d);if(a<hw){h=-1-Math.round(3*Math.sqrt(1-a/hw));t=2}else if(d>0){if(d<150){const k=sm(80,150,d);h=Math.round(h*k);if(k<.5)t=a<hw+5?8:3}}else if(a<72+f*6){h=0;t=a<hw+5?8:3}else{const k=a-72-f*6+N.b.n2(u/40,w/40)*14;h=Math.min(46,Math.floor(Math.max(0,k)/16)*11+Math.min(11,Math.round(Math.max(0,k)%16*2.2)));t=h<2?3:4}}
  const s=u-440-N.b.n2(w/80,3)*34;if(s>-90){const k=clamp(-s/90,0,1);if(s<=0){h=Math.round(h*k);if(s>-26)t=5;else if(t===1&&s>-50)t=0}else{let b=-1-Math.min(5,Math.round(s*.16+f*.8));t=6;for(const[a,z,R,e]of RDNIL){const l=Math.hypot(u-a,w-z)+f*5+N.b.n2(u/30,w/30)*8;if(l<R+22){const y=l<R?Math.min(e,Math.round((R-l)*.3)):-Math.ceil((l-R)*.28);if(y>b){b=y;t=y>=0?(y<1?5:7):6}}}const z=Math.abs(w-RDNA[1]-Math.sin(u/19)*5);if(u<RDNA[0]&&z<6){b=Math.max(b,z<3.5?0:-1);if(b===0&&t===6)t=5}h=b}}
  h=Math.round(thmFlat(rdnJu,u,w,h+RDNG,18))-RDNG;c=[h,t];if(rdnJh.size>220000)rdnJh.clear();rdnJh.set(q,c);return c}
const RDNBD=[TERRA,TERRA+1,SANDSTONE,TERRA+3,TERRA+1,DSTONE,SANDSTONE];
function rdnJc(u,w,set){const[h,t]=rdnJ(u,w),Y=RDNG+h,q=hash(u,51,w),p=N.b.n2(u/11,w/11);set(0,BEDROCK);for(let y=1;y<Y;y++)set(y,t===4?RDNBD[(y>>1)%7]:y>Y-3?(t>4&&t<8?SAND:DIRT):t>4&&t<8?CALCITE:STONE);
  set(Y,t===4?(h>40&&q<.5?MOSS:RDNBD[(Y>>1)%7]):t===2?(q<.3?COBBLE:SAND):t===8?DIRT:t===5?SAND:t===6?(p>.42&&q<.5?(q<.25?SPONGE:CORAL+(q*8|0)%3):SAND):t===7?(p>.2?MOSS:CALCITE):p>.45?DIRT:t===0&&p<-.55?TERRA+3:MOSS);
  if(h<0)for(let y=Y+1;y<RDNG;y++)set(y,WATER);if(thmNear(rdnJu,u,w,0)||h<0&&t!==6)return;
  if(t===6){if(h<-3&&q<.02)set(Y+1,KELP);return}if(t===1){if(q<.34)set(Y+1,FERN);else if(q<.342)set(Y+1,MUSH_B)}else if(t===0){if(q<.1+p*.16)set(Y+1,FERN)}else if(t===3){if(q<.14)set(Y+1,FERN)}else if(t===8){if(p>.1&&q<.5)for(let k=1;k<=1+q*5;k++)set(Y+k,CANE)}else if(t===7&&p>.2&&q<.16)set(Y+1,FERN)}
/* ---- 樹 ---- 高大的針葉樹先全部蓋好，遠處才看得到森林；蘇鐵和樹蕨跟著地面長 */
const rdnSeg=(u,w,p)=>{let m=1e9;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],X=b[0]-a[0],Z=b[1]-a[1],k=clamp(((u-a[0])*X+(w-a[1])*Z)/(X*X+Z*Z||1),0,1);m=Math.min(m,Math.hypot(u-a[0]-X*k,w-a[1]-Z*k))}return m};
const rdnFree=(T,u,w,e)=>!T.rdn.some(g=>g.p&&rdnSeg(u,w,g.p)<e*(RDNSP[g.k].L>9?1:.55)+(g.side||0))&&!thmNear(T,u,w,4);
/* 南洋杉：樹幹直，枝條一層一層，樹冠像傘 */
function rdnArau(p,u,y,w,th,s){const R=th>34?1:0;for(let i=1;i<=th;i++)for(let a=0;a<=(i<th*.75?R:0);a++)for(let c=0;c<=(i<th*.75?R:0);c++)p(u+a,y+i,w+c,LOG,1);if(R)for(const[a,c]of[[-1,0],[2,1],[0,-1],[1,2]])for(let i=0;i<=2+(a+c&1);i++)p(u+a,y+i,w+c,LOG,1);
  for(let i=Math.floor(th*.55);i<=th+2;i+=3){const r=(1-Math.abs((i/th-.86)/.42)**2)*6.2*(th/40)+1;for(let a=-7;a<=7;a++)for(let c=-7;c<=7;c++){const d=Math.hypot(a-.3,c-.3);if(d>r)continue;const g=Math.atan2(c,a)+i;if(d<1.6||Math.sin(g*6)>-.25-(d<r*.6?.5:0)){p(u+a,y+i+(d>r*.6?1:0),w+c,PINE);if(d<r*.7&&hash(u+a,i,w+c)<.6)p(u+a,y+i+1,w+c,PINE)}}}}
/* 圓錐形的針葉樹 */
function rdnCone(p,u,y,w,th){for(let i=1;i<=th;i++)p(u,y+i,w,LOG,1);for(let i=4;i<=th+2;i++){const r=(th+3-i)/(th)*4.6*(i%3?.72+.14*(i%3):.62)+.2;for(let a=-5;a<=5;a++)for(let c=-5;c<=5;c++){const d=Math.hypot(a,c);if(d<=r&&d>r-2.2&&!(d>r-.8&&hash(u+a,i,w+c)<.25))p(u+a,y+i,w+c,PINE)}}}
/* 銀杏：扇形葉、樹冠蓬鬆 */
function rdnGink(p,u,y,w,th){for(let i=1;i<=th;i++)p(u,y+i,w,BXWD+8,1);for(const[a,b,c,r]of[[0,th,0,3.4],[2.5,th-3,1,2.6],[-2.4,th-2.4,-1.2,2.7],[.6,th-4,-2.6,2.3]])for(let x=-4;x<=4;x++)for(let z=-4;z<=4;z++)for(let k=-3;k<=3;k++)if(x*x+z*z+k*k*1.3<r*r&&hash(u+x,k,w+z)>.14)p(u+Math.round(a)+x,y+Math.round(b)+k,w+Math.round(c)+z,LEAVES)}
/* 樹蕨和蘇鐵：一根樹幹，頂上一圈往外垂的大葉子 */
const rdnPalm=(put,u,y,w,th,n)=>{for(let i=1;i<=th;i++)put(u,y+i,w,LOG,1);put(u,y+th+1,w,LEAVES);for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]])for(let i=1;i<=(a&&c?n-1:n);i++)put(u+a*i,y+th+(i===n?0:1),w+c*i,LEAVES)};
function rdnJw(p){for(let a=-660;a<=520;a+=9)for(let b=-660;b<=660;b+=9){const q=hash(a,71,b),u=a+(hash(a,72,b)*6|0),w=b+(hash(a,73,b)*6|0);if(Math.hypot(u,w)>700)continue;const[h,t]=rdnJ(u,w);if(h<0||t>3&&!(t===4&&h>40)||q>(t===1?.6:t===3?.16:t===4?.35:.035)||Math.hypot(u-20,w-20)<16||!rdnFree(rdnJu,u,w,15)||Math.hypot((u-RDNB[0])/62,(w-RDNB[1])/56)<1&&q>.1)continue;const v=hash(a,74,b);if(t===3)rdnGink(p,u,h,w,9+(v*6|0));else if(t===4||v>.55)rdnCone(p,u,h,w,17+(v*11|0));else rdnArau(p,u,h,w,28+(v*32|0))}}
function rdnJt(u,w,put){const q=hash(u,7,w);if(q>.012)return;const[h,t]=rdnJ(u,w);if(h<0||t===4||t===5||t===2||q>(t===1?.012:t===7?.01:t===3?.006:.0022)||!rdnFree(rdnJu,u,w,13))return;const v=hash(u,3,w);if(v<.45&&t!==7)rdnPalm(put,u,RDNG+h,w,4+(v*9|0),4);else rdnPalm(put,u,RDNG+h,w,1+(v*2|0),2)}
/* ---- 地標 ---- */
const rdnBone=(p,u,y,w)=>p(u,y,w,BONEB);
/* 木頭觀察塔：平台高 h，梯子在南面 */
function rdnTow(p,U,W,h){const L=LOG,K=BXWD+1;for(const[a,c]of[[-3,-3],[3,-3],[-3,3],[3,3]])p.box(U+a,0,W+c,U+a,h+4,W+c,L);for(let y=4;y<h;y+=5)for(let a=-2;a<=2;a++){p(U+a,y,W-3,K);p(U-3,y,W+a,K);p(U+3,y,W+a,K)}p.box(U-4,h,W-4,U+4,h,W+4,K);for(let a=-4;a<=4;a++)for(const[x,z]of[[a,-4],[a,4],[-4,a],[4,a]])p(U+x,h+1,W+z,FENCE);for(let i=0;i<=4;i++)p.box(U-5+i,h+5+(i>>1),W-5+i,U+5-i,h+5+(i>>1),W+5-i,HAYR);p.box(U,1,W+3,U,h-1,W+3,K);p.lad(U,1,h,W+2,2);p(U,h+1,W+2,AIR);p(U+3,h+3,W,LANTERN)}
const RDNJB={
  /* 腕龍群：平台高 12 公尺，站上去剛好跟腕龍的頭一樣高 */
  brac(p){for(let a=-20;a<=20;a++)for(let c=-20;c<=20;c++){const d=Math.hypot(a,c)+hash(a,2,c)*3;if(d<20&&hash(a,3,c)<.3)p(a,0,c,DIRT);if(d>8&&d<20&&hash(a,4,c)<.16)p(a,1,c,FERN)}rdnTow(p,0,0,12);p.chest(-3,13,-1,3,2);p.chest(5,1,-3,5,0);
    // 倒下的巨木，中空可以走過去
    for(let x=-14;x<=14;x++)for(let y=0;y<=4;y++)for(let z=-2;z<=2;z++){const q=Math.hypot(y-2,z);if(q<2.6)p(x,y,z-13,q<1.6?(y>0?AIR:DIRT):y>3&&hash(x,1,z)<.4?MOSS:LOG,0)}},
  /* 梁龍遷徙：路線中間的小丘 */
  dipl(p){for(let a=-15;a<=15;a++)for(let c=-15;c<=15;c++){const h=Math.round(5.4*(1-Math.hypot(a,c)/15));for(let y=1;y<=h;y++)p(a,y,c,y===h?(hash(a,1,c)<.25?DIRT:MOSS):DIRT);if(h>0&&h<5&&hash(a,2,c)<.2)p(a,h+1,c,FERN)}p.box(-2,5,-2,2,5,2,SANDSTONE);p.box(-3,5,-1,-3,7,1,SANDSTONE);p(-3,8,0,SANDSTONE);p.chest(1,6,-1,5,1)},
  /* 劍龍河谷：岩石搭成的觀察屋，窗口對著河 */
  steg(p){const S=k=>(hash(k,3,1)<.4?MOSSY:COBBLE);for(let a=-5;a<=5;a++)for(let c=-4;c<=4;c++){const e=Math.max(Math.abs(a)/5.4,Math.abs(c)/4.4);p(a,0,c,DIRT);for(let y=1;y<=5;y++){const o=Math.hypot(a/5.6,c/4.6,Math.max(0,y-2)/3.6);if(o<1.05)p(a,y,c,o>.78&&!(a<-2&&y===2&&Math.abs(c)<3)&&!(Math.abs(c)<1&&a>2&&y<3)?S(a*7+y*3+c):AIR)}}p.chest(1,1,-2,2,1);p(1,1,2,LANTERN)},
  /* 腳印河床：乾掉的泥灘上留著蜥腳類和獸腳類的腳印 */
  trac(p){for(let a=-28;a<=28;a++)for(let c=-28;c<=28;c++)if(Math.hypot(a,c)<27+hash(a>>2,1,c>>2)*3)p(a,0,c,SANDSTONE);const dig=(a,c)=>{p(a,0,c,AIR);p(a,-1,c,TERRA+3)};
    // 蜥腳類：後腳印約 1 公尺，左右相隔 2 公尺多
    for(const[o,s]of[[-9,.12],[7,-.08]])for(let i=-9;i<=9;i++){const w=i*2.7,x=o+w*s+(i&1?1.4:-1.4);for(const[a,c]of[[0,0],[1,0],[0,1],[1,1]])dig(Math.round(x)+a,Math.round(w)+c)}
    // 獸腳類：三根腳趾
    for(let i=-7;i<=7;i++){const w=i*3.3,x=Math.round(-1+w*.1+(i&1?1:0)),z=Math.round(w);dig(x,z);dig(x,z+1);dig(x-1,z+1);dig(x+1,z+1)}
    p.box(-24,1,-3,-22,2,-1,COBBLE);p(-23,3,-2,MOSSY);p.chest(-20,1,-2,0,1)},
  /* 木賊溼地：淺水塘和木棧道 */
  mars(p){for(let a=-26;a<=26;a++)for(let c=-22;c<=22;c++){const d=Math.hypot(a/24,c/19)+N.b.n2(a/7,c/7)*.14;if(d<1){p(a,0,c,WATER);p(a,-1,c,d<.6?WATER:DIRT);p(a,-2,c,DIRT);}else if(d<1.3&&hash(a,3,c)<.55){p(a,0,c,DIRT);const h=2+hash(a,4,c)*4;for(let y=1;y<=h;y++)p(a,y,c,CANE)}}
    for(let a=-29;a<=29;a++)for(let c=-1;c<=1;c++){p(a,1,c,BXWD+3);p(a,2,c,AIR);p(a,3,c,AIR);p(a,4,c,AIR);p(a,5,c,AIR);if(a%6===0&&c)p(a,0,c,LOG)}p.box(-3,1,-4,3,1,4,BXWD+3);p(2,2,-3,LANTERN);p.chest(-2,2,-3,5,1)},
  /* 始祖鳥小島：矮灌木、枯枝，海邊有海綿礁 */
  arch(p){for(const[a,c,h]of RDNPK){for(let y=1;y<=h;y++)p(a,y,c,LOG,1);if(h>1)for(const[x,z]of[[1,0],[-1,0],[0,1],[0,-1]])if(hash(a+x,h,c+z)<.7)p(a+x,h-1,c+z,PINE)}for(let i=0;i<16;i++){const a=Math.round(Math.cos(i*1.9)*(14+i)),c=Math.round(Math.sin(i*1.9)*(12+i));if(RDNPK.some(q=>Math.hypot(q[0]-a,q[1]-c)<3)||Math.abs(c)<3&&a<0)continue;rdnPalm((u,y,w,b,m)=>p(u,y,w,b),a,0,c,1+i%2,2)}
    // 板狀石灰岩：始祖鳥化石就在這種一層層的石灰岩裡
    for(let a=8;a<=19;a++)for(let c=-20;c<=-9;c++){const h=Math.max(0,Math.round(4-Math.hypot(a-14,c+15)*.62));for(let y=1;y<=h;y++)p(a,y,c,y&1?CALCITE:SANDSTONE)}p.chest(9,1,-6,5,2);p.chest(-10,1,9,2,1)}
};
const RDNPK=[[-4,-5,2],[2,-7,3],[6,1,2],[-7,4,3],[3,7,2],[-1,11,3],[12,-2,2],[-12,-8,3],[10,9,2],[-9,-13,2]];
const RDNPB=rdnRing(RDNB[0],RDNB[1],46,40),RDNPD=rdnRing(RDND[0],RDND[1],230,50,28),RDNPS=Array.from({length:14},(_,i)=>{const w=(i<7?i:13-i)*17-32;return[rdnRc(w)+(i<7?48:27),w]}),RDNPL=Array.from({length:14},(_,i)=>{const s=i<7?1:-1,w=(i<7?i:13-i)*24-50;return[rdnRc(w)-46-s*9,w]});
const rdnJu=thmAdd({k:'dinor1',real:1,H:112,n:'真實比例・侏羅紀',sn:'恐龍觀察筆記',d:'22 公尺長的腕龍、排成一列遷徙的梁龍、河谷裡的劍龍和異特龍，還有始祖鳥的潟湖。恐龍都不會攻擊人',in:'一億五千萬年前。北邊有梁龍經過，南邊的森林裡是腕龍',R:820,G:RDNG,sp:[20,20,0,.02],fr:[26,22],fg:RDNG+6,fb:BXWD+1,pad:5,col:rdnJc,trees:rdnJt,
 rdnY:(u,w)=>{const h=rdnJ(Math.floor(u),Math.floor(w))[0];return RDNG+h+1},
 rdn:[{k:'brac',p:RDNPB,n:5,at:.2,gap:34,sc:[1,.95,.55,.9,1]},{k:'dipl',p:RDNPD,n:9,at:.36,gap:27,side:5,sc:[1,.94,.9,.5,1,.96,.55,.92,1]},{k:'steg',p:RDNPS,n:5,at:.42,gap:11,sc:[1,.9,.5,.95,1]},{k:'allo',p:RDNPL,n:2,at:.12,gap:22},{k:'camp',p:rdnRing(RDNH[0],RDNH[1],40,32),n:6,at:.9,gap:9,sc:[1,.9,.6]},{k:'allo',p:rdnRing(RDNK[0],RDNK[1],42,40),n:1,at:.3},{k:'arch',perch:RDNPK.map(q=>[RDNA[0]+q[0]+.5,RDNG+5+q[2]+1,RDNA[1]+q[1]+.5]),n:5},{k:'rham',c:[RDNA[0]+30,RDNA[1]+30],r:46,y:RDNG+16,n:6},{k:'rham',c:[520,0],r:36,y:RDNG+12,n:3,ph:1},{k:'comp',p:rdnRing(RDNA[0]+1,RDNA[1]+1,20,18,12),n:5,at:.35,gap:2.4,side:.6}],
 marks:[{k:'brac',n:'腕龍群',h:'南邊的針葉林裡，爬上 12 公尺高的觀察塔',u:RDNB[0],w:RDNB[1],r:22,br:26,lod:2,pre:1,g:RDNG+6,a:[0,14]},{k:'dipl',n:'梁龍遷徙',h:'北邊平原的小丘，梁龍排成一列繞著走',u:RDND[0],w:RDND[1],r:17,br:22,lod:2,pre:1,g:RDNG+7,a:[0,16]},{k:'steg',n:'劍龍河谷',h:'西邊河岸的石頭觀察屋，對岸有異特龍',u:RDNS[0]+22,w:RDNS[1],r:8,br:12,lod:2,pre:1,g:RDNG,a:[9,0]},{k:'trac',n:'腳印河床',h:'西北邊乾掉的泥灘，留著一公尺大的腳印',u:RDNK[0],w:RDNK[1],r:30,br:34,lod:2,pre:1,g:RDNG+1,a:[-16,-2]},{k:'mars',n:'木賊溼地',h:'西南邊的水塘，彎龍在岸邊吃植物',u:RDNH[0],w:RDNH[1],r:30,br:34,lod:2,pre:1,g:RDNG+1,a:[-29,0]},{k:'arch',n:'始祖鳥潟湖',h:'東邊的海上小島，沿著沙洲走過去',u:RDNA[0],w:RDNA[1],r:26,br:32,lod:2,pre:1,g:RDNG+5,a:[0,3]}],
 zone(u,w){const t=rdnJ(Math.floor(u),Math.floor(w))[1];return['蕨類平原','針葉林','河裡','河谷','赤色崖','沙灘','潟湖','石灰岩小島','河岸'][t]},loot:rdnLoot,onStamp(n,N){if(n===N)achieve('rdnju')},
 sky(day){matO.uniforms.tint.value.lerp(rdnWarm(),.3*day)},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#a8d4e8',0,0,120,72);R('#f8e8c0',0,34,120,14);R('#b8623c',0,36,34,14);R('#c88050',0,40,40,3);R('#4a7a3a',0,48,120,24);R('#3a6430',0,60,120,12);for(const x of[96,108,116]){R('#5a4028',x,14,2,38);for(let i=0;i<6;i++)R('#2a5a30',x-6+i%2,12+i*4,14-i%2*2,2)}const T='#7c8a72',D='#5a6656';R(T,46,32,28,14);R(T,70,28,8,10);R(T,75,20,5,12);R(T,78,12,5,12);R(T,81,8,9,5);R('#a85a40',82,6,4,2);R(T,34,37,14,6);R(T,22,41,14,4);R(T,12,45,12,2);R(D,48,44,6,16);R(D,57,44,6,14);R(D,68,42,5,18);R(D,74,42,4,15);R('#111',85,9,1,1);R('#fff',8,62,2,6)}});
let rdnWm=null;const rdnWarm=()=>rdnWm||(rdnWm=matO.uniforms.tint.value.clone().setRGB(1.06,1,.88));
const RDNJX=[{k:'_wood',u:0,w:0,r:0,nf:1,br:720,lod:4,g:RDNG,build:rdnJw},{k:'_log',u:0,w:0,r:0,nf:1,br:260,lod:2,g:RDNG,build(p){// 橫跨河面的倒木：長 44 公尺
  const W=92,c=Math.round(rdnRc(W));for(let x=-22;x<=22;x++)for(let y=-1;y<=2;y++)for(let z=-1;z<=2;z++)if(Math.hypot(y-.5,z-.5)<2)p(c+x,y,W+z,LOG,0);for(const s of[-23,-24])for(let y=0;y<=4;y++)for(let z=-2;z<=3;z++)if(hash(s,y,z)<.7)p(c+s,y,W+z,DIRT);for(const s of[-1,1]){const x=s<0?18:23;p.box(c+(s<0?-22:23),0,W,c+(s<0?-22:23),s<0?2:1,W+1,s<0?LOG:MOSS);if(s>0)p.box(c+24,0,W,c+24,0,W+1,MOSS)}}}];
rdnExtra(rdnJu,RDNJX);for(const m of rdnJu.marks)m.build=RDNJB[m.k];
/* 換存檔時地形的種子會變，算好的要丟掉 */
{const ck=clearKraken;clearKraken=function(){ck();rdnJh.clear()}}
ACHV.push(['rdnju','侏羅紀觀察家','在真實比例的侏羅紀走遍每個景點']);
/* ======== 世界二：白堊紀 ======== 主要是約六千六百萬年前的北美西部（地獄溪層）；西邊接上更早的南美阿根廷龍巢地，東邊是海 */
const RDMG=42,RDMR=[0,-190],RDMQ=[322,-60],RDMS=[470,70],RDMN=[-370,150],RDMW=[70,250];
const rdnCc=w=>345+24*Math.sin(w/63+2)+14*Math.sin(w/70),rdnCh=new Map();
/* [高度, 種類]：0 平原、1 闊葉林、2 河、3 溼地、4 乾泥灘、5 沙灘、6 海底、7 海崖 */
function rdnC(u,w){const q=(u+1100)*2400+w+1100;let c=rdnCh.get(q);if(c)return c;const n=N.b.n2(u/95+5,w/95),f=N.b.n2(u/15,w/15);let h=6+Math.round(n*2.4),t=Math.hypot((u-RDMW[0])/1.35,w-RDMW[1])+n*34<150||n+N.b.n2(u/55,w/55+3)*.6>.6?1:0;
  // 乾泥灘：阿根廷龍的巢地
  {const l=Math.hypot((u-RDMN[0])/1.25,w-RDMN[1])+n*26;if(l<150){t=l<128?4:0;const k=clamp((150-l)/30,0,1);h=Math.round(h*(1-k)+4*k)}}
  // 河：落羽杉生長的溼地
  const r=-165+40*Math.sin(w/120+1)+18*Math.sin(w/47),d=Math.abs(u-r);if(d<60){const k=sm(16,60,d);h=Math.round(h*k);if(d<11+f*2){h=-1-Math.round(2*(1-d/13));t=2}else if(d<30)t=3}
  const s=u-rdnCc(w);if(s>-70){if(s<=0){const k=clamp((-s-22)/48,0,1);h=s>-22?0:Math.round(h*k);if(s>-26)t=5;else if(t===1&&s>-40)t=0}else{t=6;h=-1-Math.round(Math.min(5,s*.12)+clamp((s-40)/60,0,1)*20+Math.max(0,f)*(s>60?2:0));if(s>95&&N.b.n2(u/26,w/26)>.45)h+=Math.round((N.b.n2(u/26,w/26)-.45)*22)}}
  h=Math.round(thmFlat(rdnCrT,u,w,h+RDMG,18))-RDMG;c=[h,t];if(rdnCh.size>220000)rdnCh.clear();rdnCh.set(q,c);return c}
function rdnCf(u,w,set){const[h,t]=rdnC(u,w),Y=RDMG+h,q=hash(u,51,w),p=N.b.n2(u/11,w/11);set(0,BEDROCK);for(let y=1;y<Y;y++)set(y,y>Y-3?(t===6||t===5?SAND:DIRT):STONE);
  set(Y,t===2?(q<.4?DIRT:SAND):t===5?SAND:t===6?(h<-14&&p>.35&&q<.4?(q<.2?COBBLE:CORAL+(q*10|0)%3):SAND):t===4?(p>.42?SANDSTONE:p<-.3?DIRT:q<.04?TERRA+3:TERRA):t===3?(q<.35?DIRT:MOSS):p>.5?DIRT:MOSS);
  if(h<0)for(let y=Y+1;y<RDMG;y++)set(y,WATER);if(thmNear(rdnCrT,u,w,0)||h<0&&t!==6)return;
  if(t===6){if(q<.03&&h<-4){const k=2+(hash(u,2,w)*Math.min(9,-h-3)|0);for(let y=1;y<=k;y++)set(Y+y,KELP)}else if(q>.985&&h<-6)set(Y+1,CFAN+(hash(u,4,w)*3|0));return}
  if(t===1){if(q<.24)set(Y+1,FERN);else if(q<.27)set(Y+1,BUSH);else if(q<.276)set(Y+1,FLOWER_Y)}else if(t===0){if(q<.1+p*.12)set(Y+1,FERN);else if(q>.985)set(Y+1,q>.992?FLOWER_Y:BUSH)}else if(t===3){if(q<.2)set(Y+1,FERN);else if(q>.94)for(let k=1;k<4;k++)set(Y+k,CANE)}else if(t===4&&q<.008)set(Y+1,FERN)}
/* 闊葉樹：樹幹分岔，樹冠一團一團 */
function rdnBroad(p,u,y,w,th){for(let i=1;i<=th;i++)p(u,y+i,w,LOG,1);const s=hash(u,8,w)*6.28;for(let b=0;b<5;b++){const a=s+b*1.2566,l=2.5+hash(u,b,w)*2.5,Y=th-1-(b%3)*2.2,X=Math.round(Math.cos(a)*l),Z=Math.round(Math.sin(a)*l),r=2.6+hash(w,b,u)*.9;for(let i=1;i<=3;i++)p(u+Math.round(X*i/3),y+Math.round(Y-2+i*.6),w+Math.round(Z*i/3),LOG,1);for(let x=-4;x<=4;x++)for(let z=-4;z<=4;z++)for(let k=-3;k<=3;k++)if(x*x+z*z+k*k*1.6<r*r&&hash(u+X+x,k+b,w+Z+z)>.1)p(u+X+x,y+Math.round(Y)+k,w+Z+z,LEAVES)}for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++)for(let k=0;k<=2;k++)if(x*x+z*z+k*k*2<9.5)p(u+x,y+th+k,w+z,LEAVES)}
/* 落羽杉：長在水邊，樹幹底部膨大 */
function rdnCyp(p,u,y,w,th){for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])for(let i=0;i<=2+hash(u+a,1,w+c)*3;i++)p(u+a,y+i,w+c,LOG,1);for(let i=0;i<=th;i++)p(u,y+i,w,LOG,1);for(let i=8;i<=th+1;i++){const r=(1-Math.abs(i/th-.72)/.45)*4.4*(i&1?1:.62)+.6;for(let a=-5;a<=5;a++)for(let c=-5;c<=5;c++){const d=Math.hypot(a,c);if(d<=r&&d>r-2.4&&hash(u+a,i,w+c)>.12)p(u+a,y+i,w+c,LEAVES)}}}
function rdnCw(p){for(let a=-660;a<=360;a+=10)for(let b=-660;b<=660;b+=10){const q=hash(a,81,b),u=a+(hash(a,82,b)*6|0),w=b+(hash(a,83,b)*6|0);if(Math.hypot(u,w)>700)continue;const[h,t]=rdnC(u,w);if(h<-1||t>3||t===2&&q>.12||q>(t===1?.82:t===3?.5:t===2?.12:.04)||Math.hypot(u-20,w-20)<16||!rdnFree(rdnCrT,u,w,11))continue;const v=hash(a,84,b);if(t===2||t===3)rdnCyp(p,u,h,w,20+(v*9|0));else if(v>.82)rdnCone(p,u,h,w,20+(v*30|0)%12);else rdnBroad(p,u,h,w,12+(v*11|0))}}
function rdnCt(u,w,put){const q=hash(u,7,w);if(q>.008)return;const[h,t]=rdnC(u,w);if(h<0||t===4||t===2||q>(t===1?.008:t===5?.0012:.0018)||!rdnFree(rdnCrT,u,w,7))return;rdnPalm(put,u,RDMG+h,w,2+(hash(u,3,w)*7|0),4)}
/* 巢地：每個坑裡一窩蛋 */
const RDMNE=Array.from({length:15},(_,i)=>{const a=i*2.4,r=9+Math.sqrt(i)*5.6;return[Math.round(Math.cos(a)*r),Math.round(Math.sin(a)*r)]});
const RDNCB={
  /* 暴龍與三角龍平原：裸露的砂岩小丘，頂上可以看四周 */
  rexp(p){for(let a=-17;a<=17;a++)for(let c=-17;c<=17;c++){const d=Math.hypot(a,c*1.1)+hash(a>>1,1,c>>1)*1.6,k=(17-d)/17,h=k<=0?0:Math.min(7,Math.round(k*10));for(let y=1;y<=h;y++)p(a,y,c,RDNBD[(y+3)%7]);if(h>0&&h<3&&hash(a,2,c)<.2)p(a,h+1,c,FERN)}for(const[a,c]of[[-3,-2],[3,2],[-2,3]])p(a,8,c,COBBLE);p.chest(0,8,0,5,2);
    // 三角龍的頭骨，長 2 公尺多
    for(let x=0;x<=2;x++)for(let z=-1;z<=1;z++)p(20+x,1,8+z,x<2||!z?BONEB:AIR);p.box(19,1,7,19,2,9,BONEB);p.box(19,3,8,19,3,8,BONEB);p(21,2,7,BONEB);p(21,2,9,BONEB);p.chest(24,1,8,0,1)},
  /* 風神翼龍海岸：漂流木搭的瞭望台 */
  quet(p){rdnTow(p,0,0,8);p.chest(-3,9,-1,3,1);for(const[a,b,c,d]of[[-14,8,-4,11],[9,-12,18,-9],[-16,-10,-9,-14]])for(let i=0;i<=10;i++)p(Math.round(a+(c-a)*i/10),1,Math.round(b+(d-b)*i/10),BXWD,0);p.chest(12,1,-6,5,0)},
  /* 滄龍海：棧橋通到海面的平台，走玻璃豎井的樓梯到海底觀察室 */
  mosa(p){const D=-24,W=BXWD+1,G=GLASS,I=IRONBLK;for(let u=-136;u<=-8;u++){for(let w=-1;w<=1;w++)p(u,0,w,W);if(((u%8)+8)%8===0)for(const w of[-2,2]){for(let y=-26;y<=1;y++)p(u,y,w,LOG,1);p(u,2,w,LANTERN)}for(let w=-1;w<=1;w++)for(let y=1;y<=3;y++)p(u,y,w,AIR)}
    p.disc(0,0,0,9,W);for(let i=0;i<40;i++){const a=i*.157;if(Math.abs(Math.sin(a))>.2||Math.cos(a)>0)p(Math.round(Math.cos(a)*9),1,Math.round(Math.sin(a)*9),FENCE)}
    // 玻璃豎井：內徑 7，螺旋樓梯繞著中心柱往下
    for(let y=D;y<=0;y++){for(let a=-5;a<=5;a++)for(let c=-5;c<=5;c++){const d=Math.hypot(a,c);if(d<=4.6)p(a,y,c,d>3.6?(y%6===0?I:G):AIR)}p(0,y,0,y%6===0?GLOW:I)}
    const S=[];for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++)if((a||c)&&Math.hypot(a,c)<=3.6)S.push([Math.atan2(c,a),a,c]);const N0=16;for(let i=0;i<=-D-1;i++){const t0=(i%N0)/N0*6.2832-3.1416;for(const[t,a,c]of S){const d=((t-t0)%6.2832+6.2832)%6.2832;if(d<6.2832/N0*1.35)p(a,-i,c,BXCO+1)}}
    // 海底觀察室：直徑 24 的玻璃圓頂
    for(let a=-13;a<=13;a++)for(let c=-13;c<=13;c++){const e=Math.hypot(a,c);if(e>12.8)continue;p(a,D-1,c,BXCO+2);p(a,D-2,c,STONE);for(let y=D;y<=D+9;y++){const q=Math.hypot(e/12.4,(y-D)/9.4);if(q>1.02||e<=4.6&&y>D+3)continue;p(a,y,c,q>.9?(Math.abs(a)===Math.abs(c)||a===0||c===0?I:G):AIR)}}
    for(let y=D;y<=D+9;y++)p(0,y,0,y%6===0?GLOW:I);for(let i=-D-4;i<=-D;i++){const t0=(i%N0)/N0*6.2832-3.1416;for(const[t,a,c]of S){const d=((t-t0)%6.2832+6.2832)%6.2832;if(d<6.2832/N0*1.35&&-i>=D)p(a,-i,c,BXCO+1)}}
    for(let k=0;k<8;k++){const a=k*.7854+.39;p(Math.round(Math.cos(a)*8),D-1,Math.round(Math.sin(a)*8),SEALAN)}for(const[a,c]of[[8,-3],[8,3],[-7,-5]])p.box(a,D,c,a,D,c+1,BXWD+1);p.chest(-8,D,3,0,2);p.chest(6,1,3,1,1)},
  /* 阿根廷龍巢地：一個個淺坑，裡面是一窩一窩的蛋 */
  argt(p){for(const[a,c]of RDMNE){for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++){const d=Math.hypot(x,z);if(d<1.5)p(a+x,0,c+z,AIR),p(a+x,-1,c+z,DIRT);else if(d<2.6)p(a+x,1,c+z,hash(a+x,1,c+z)<.5?DIRT:AIR)}}for(let i=0;i<9;i++){const a=i*.7,r=34+hash(i,1,2)*4;p(Math.round(Math.cos(a)*r),1,Math.round(Math.sin(a)*r),COBBLE)}p.box(-2,1,20,2,1,20,LOG);p.chest(4,1,20,2,1)},
  /* 闊葉林與甲龍：林間的小溪和倒木 */
  anky(p){for(let a=-18;a<=18;a++){const c=Math.round(3*Math.sin(a/5));for(let k=-1;k<=1;k++){p(a,0,c+k,WATER);p(a,-1,c+k,SAND)}}for(let i=-9;i<=9;i++)for(let y=0;y<=2;y++)for(let z=-1;z<=1;z++)if(!(y===0&&i<-6))p(i,1+y,z-9,y===2&&hash(i,1,z)<.5?MOSS:LOG,0);p.box(-9,1,-7,9,1,-7,MOSS);p.box(-1,1,-3,1,1,5,BXSL+9);p.chest(6,1,-6,2,1);p.chest(-12,1,8,2,0)}
};
const rdnCrT=thmAdd({k:'dinor2',real:1,H:112,n:'真實比例・白堊紀',sn:'恐龍觀察筆記',d:'暴龍和三角龍的平原、翼展 10 公尺的風神翼龍、可以潛水看的滄龍，還有 35 公尺長的阿根廷龍。牠們都不會攻擊人',in:'六千六百萬年前。北邊的平原上有三角龍，小心，暴龍也在附近',R:800,G:RDMG,sp:[20,20,0,.02],fr:[26,22],fg:RDMG+5,fb:BXWD+1,pad:5,col:rdnCf,trees:rdnCt,
 rdnY:(u,w)=>RDMG+rdnC(Math.floor(u),Math.floor(w))[0]+1,
 rdn:[{k:'tric',p:rdnRing(RDMR[0],RDMR[1],54,38,20),n:7,at:.35,gap:13,side:2.5,sc:[1,.95,.5,.92,1,.6,.97]},{k:'trex',p:rdnRing(RDMR[0],RDMR[1],98,82,24),n:2,at:.22,gap:26,sc:[1,.94]},{k:'edmo',p:rdnRing(-20,-80,210,24,30),n:8,at:.62,gap:15,side:3,sc:[1,.95,.9,.55]},{k:'quet',p:Array.from({length:16},(_,i)=>{const s=i<8?1:-1,w=(i<8?i:15-i)*14-110;return[rdnCc(w)-(i<8?6:16),w]}),n:5,at:.35,gap:11},{k:'quef',c:[RDMQ[0]+10,RDMQ[1]],r:60,y:RDMG+30,n:4,sp:11},{k:'mosa',c:RDMS,r:32,y:RDMG-15,dy:4,n:3,sp:3.2},{k:'ammo',c:RDMS,r:19,y:RDMG-17,dy:3,n:10,sp:.35},{k:'fish',c:[RDMS[0]+4,RDMS[1]],r:22,y:RDMG-13,dy:2,n:22,sp:2.2},
  {k:'argt',p:rdnRing(RDMN[0],RDMN[1],78,64,20),n:4,at:.2,gap:56,sc:[1,.95,1,.4]},{k:'nest',at0:RDMNE.map(q=>[RDMN[0]+q[0]+.5,RDMN[1]+q[1]+.5]),y:-1,n:15},{k:'anky',p:rdnRing(RDMW[0],RDMW[1],36,30,14),n:3,at:.6,gap:16,sc:[1,.9,.55]}],
 marks:[{k:'rexp',n:'暴龍與三角龍平原',h:'北邊平原上的砂岩小丘，爬上去看四周',u:RDMR[0],w:RDMR[1],r:20,br:28,lod:2,pre:1,g:RDMG+6,a:[0,18]},{k:'quet',n:'風神翼龍海岸',h:'東邊沙灘旁的瞭望台',u:RDMQ[0],w:RDMQ[1],r:14,br:20,lod:2,pre:1,g:RDMG+1,a:[0,8]},{k:'mosa',n:'滄龍海',h:'沿著棧橋走到底，下樓梯到海底觀察室，也可以直接跳進海裡',u:RDMS[0],w:RDMS[1],r:14,br:140,nf:1,lod:2,pre:1,g:RDMG,a:[-7,0]},{k:'argt',n:'阿根廷龍巢地',h:'西邊乾涸的泥灘，坑裡有一窩一窩的蛋',u:RDMN[0],w:RDMN[1],r:36,br:40,lod:2,pre:1,g:RDMG+4,a:[0,24]},{k:'anky',n:'闊葉林與甲龍',h:'南邊的森林，溪邊有倒木',u:RDMW[0],w:RDMW[1],r:19,br:24,lod:2,pre:1,g:RDMG+6,a:[0,12]}],
 zone(u,w){return['開闊的林地','闊葉林','河裡','落羽杉溼地','乾泥灘','沙灘','白堊紀的海'][rdnC(Math.floor(u),Math.floor(w))[1]]},loot:rdnLoot,onStamp(n,N){if(n===N)achieve('rdncr')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#90b8d8',0,0,120,72);R('#f0c890',0,30,120,14);R('#5a7a40',0,44,120,28);R('#3a5a2c',0,42,120,6);R('#486a34',0,60,120,12);const T='#6a5a40',D='#3c3226';R(T,30,26,30,14);R(T,14,28,18,7);R(T,4,30,12,3);R(T,56,20,12,12);R(T,64,16,18,10);R(D,66,16,12,3);R('#f0b020',70,18,2,2);R('#fff',70,26,12,2);R(T,66,28,14,3);R(T,38,38,8,14);R(T,40,50,5,8);R(T,40,57,9,2);R(D,48,38,7,12);R(D,49,49,4,8);R(D,49,56,8,2);R(D,60,34,3,4);R('#7a6650',92,48,18,10);R('#7a6650',86,46,9,9);R('#b0502c',88,40,7,8);R('#f0e4c8',80,45,7,1);R('#f0e4c8',81,48,3,1);R('#584838',94,57,3,6);R('#584838',104,57,3,6)}});
const RDNCX=[{k:'_wood2',u:0,w:0,r:0,nf:1,br:720,lod:4,g:RDMG,build:rdnCw}];rdnExtra(rdnCrT,RDNCX);for(const m of rdnCrT.marks)m.build=RDNCB[m.k];
/* 在白堊紀的海裡（包括海底觀察室）：四周是藍綠色，看得到五、六十公尺遠 */
{const sk=sky;sky=function(dt,a,b){sk(dt,a,b);if(b||thmAt()!==rdnCrT||P.p.y>RDMG-1.4||!a&&rdnC(Math.floor(P.p.x-THX),Math.floor(P.p.z-rdnCrT.Z))[1]!==6)return;const k=clamp(1-(RDMG-P.p.y)/60,.55,1);scene.background.setRGB(.07*k*daylight+.01,.36*k*daylight+.03,.48*k*daylight+.05);scene.fog.color.copy(scene.background);scene.fog.near=5;scene.fog.far=64;matO.uniforms.tint.value.setRGB(.62,.86,1);if(fvMat){const U=fvMat.uniforms;U.fc.value.copy(scene.background);U.fn.value=5;U.ff.value=64;U.tint.value.copy(matO.uniforms.tint.value)}sun.visible=moon.visible=stars.visible=clouds.visible=false}}
{const ck=clearKraken;clearKraken=function(){ck();rdnCh.clear()}}
ACHV.push(['rdncr','白堊紀觀察家','在真實比例的白堊紀走遍每個景點']);
