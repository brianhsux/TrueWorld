'use strict';
/* 世界大地圖：記錄走過的區塊顏色，全螢幕檢視，可拖曳、縮放，顯示路標、村莊與玩家 */
const explored=new Map();let expT=0,wm={x:0,z:0,zoom:2,drag:null};
function colAt(x,z,ch){const i=(x&15)+(z&15)*CS,t=topAt(x,z);if(!t)return[20,20,20];const[b,y]=t;
  if(b===AIR)return ST.wt===2&&!inNether(x)&&!inVoid(x)&&!inMagic(x)?[150,196,232]:[20,20,20];if(b===LAVA)return[240,110,20];if(b===WATER){const k=clamp(.7+(y-SEA)*.02,.5,.9);return[WATERCOL[0]*k,WATERCOL[1]*k,WATERCOL[2]*k]}
  const tc=TCOL[FACES[b][0]],n=topAt(x,z-1),sh=n?clamp(1+(y-n[1])*.12,.7,1.25):1;return[tc.r*255*sh,tc.g*255*sh,tc.b*255*sh]}
function recordChunk(cx,cz){const ch=chunks.get(K(cx,cz));if(!ch||ch.dirty)return false;const c=document.createElement('canvas');c.width=c.height=16;const g=c.getContext('2d',{willReadFrequently:true}),img=g.createImageData(16,16);
  for(let z=0;z<16;z++)for(let x=0;x<16;x++){const[r,gg,b]=colAt(cx*16+x,cz*16+z,ch),o=(x+z*16)*4;img.data[o]=r;img.data[o+1]=gg;img.data[o+2]=b;img.data[o+3]=255}
  g.putImageData(img,0,0);explored.set(K(cx,cz),c);return true}
function tickExplore(dt){expT-=dt;if(expT>0)return;expT=.5;const pcx=Math.floor(P.p.x)>>4,pcz=Math.floor(P.p.z)>>4;let n=0;
  for(let r=0;r<=6&&n<6;r++)for(let dz=-r;dz<=r&&n<6;dz++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dz))!==r)continue;const k=K(pcx+dx,pcz+dz);if(explored.has(k))continue;if(recordChunk(pcx+dx,pcz+dz))n++;if(n>=6)break}
  // 所在區塊偶爾重畫，反映挖掘和建築
  if(Math.random()<.1)recordChunk(pcx,pcz)}
// 存檔：縮成 8×8 再 base64
function packExplored(){const out=[];let n=0;for(const[k,c]of explored){if(n++>1500)break;const d=c.getContext('2d').getImageData(0,0,16,16).data,b=new Uint8Array(192);
  for(let z=0;z<8;z++)for(let x=0;x<8;x++){const o=(x*2+z*2*16)*4,q=(x+z*8)*3;b[q]=d[o];b[q+1]=d[o+1];b[q+2]=d[o+2]}out.push([k,btoa(String.fromCharCode(...b))])}return out}
function unpackExplored(a){for(const[k,s]of a||[]){try{const b=atob(s),c=document.createElement('canvas');c.width=c.height=16;const g=c.getContext('2d',{willReadFrequently:true}),img=g.createImageData(16,16);
  for(let z=0;z<16;z++)for(let x=0;x<16;x++){const q=((x>>1)+(z>>1)*8)*3,o=(x+z*16)*4;img.data[o]=b.charCodeAt(q);img.data[o+1]=b.charCodeAt(q+1);img.data[o+2]=b.charCodeAt(q+2);img.data[o+3]=255}
  g.putImageData(img,0,0);explored.set(k,c)}catch(e){}}}
function openWorldMap(){if(ui!==null||dead)return;wm.x=P.p.x;wm.z=P.p.z;wmP.clear();wm.drag=null;setUI('wmap');drawWorldMap()}
/* 羊皮紙底：斑點和纖維只畫一次做成花紋，跟著地圖一起移動；每 64 格一條淡淡的格線 */
let wmTex=null;
function wmPaper(g,W,H,x0,z0,z){const S=256;if(!wmTex){wmTex=document.createElement('canvas');wmTex.width=wmTex.height=S;const t=wmTex.getContext('2d');let n=7;const R=()=>(n=n*16807%2147483647)/2147483647;t.fillStyle='#d8bf8d';t.fillRect(0,0,S,S);
    // 靠近邊緣的斑點在對邊補畫一次，拼起來才沒有接縫
    const wrap=(x,y,r,f)=>{for(const a of[-S,0,S])for(const b of[-S,0,S])if(x+a>-r&&x+a<S+r&&y+b>-r&&y+b<S+r)f(x+a,y+b)};
    for(let i=0;i<26;i++){const r=18+R()*34,d=R()<.5;wrap(R()*S,R()*S,r,(x,y)=>{const q=t.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,d?'rgba(150,104,48,.13)':'rgba(255,240,200,.2)');q.addColorStop(1,d?'rgba(150,104,48,0)':'rgba(255,240,200,0)');t.fillStyle=q;t.fillRect(x-r,y-r,r*2,r*2)})}
    for(let i=0;i<500;i++){t.fillStyle=R()<.5?'rgba(110,70,28,.16)':'rgba(255,246,218,.25)';t.fillRect(R()*S,R()*S,1+R()*1.5,1)}}
  const ox=((-x0*z)%S+S)%S,oz=((-z0*z)%S+S)%S;for(let y=oz-S;y<H;y+=S)for(let x=ox-S;x<W;x+=S)g.drawImage(wmTex,Math.floor(x),Math.floor(y));
  let st=64;while(st*z<48*devicePixelRatio)st*=2;g.fillStyle='rgba(110,70,28,.2)';const w=Math.max(1,devicePixelRatio|0);
  for(let x=Math.ceil(x0/st)*st;(x-x0)*z<W;x+=st)g.fillRect(Math.round((x-x0)*z),0,w,H);for(let y=Math.ceil(z0/st)*st;(y-z0)*z<H;y+=st)g.fillRect(0,Math.round((y-z0)*z),W,w)}
function drawWorldMap(){const cv=$('#wmapc'),W=cv.width=cv.clientWidth*devicePixelRatio,Hh=cv.height=cv.clientHeight*devicePixelRatio,g=cv.getContext('2d'),z=wm.zoom*devicePixelRatio;
  g.imageSmoothingEnabled=false;
  const x0=wm.x-W/2/z,z0=wm.z-Hh/2/z,cx0=Math.floor(x0/16),cz0=Math.floor(z0/16),cx1=Math.floor((x0+W/z)/16),cz1=Math.floor((z0+Hh/z)/16);
  const sx=X=>(X-x0)*z,sz=Z=>(Z-z0)*z;
  wmPaper(g,W,Hh,x0,z0,z);
  // 走過的地方外圍畫一圈墨線和淡淡的暈染，和羊皮紙分開
  for(const[e,col]of[[7,'rgba(110,70,28,.22)'],[2,'#5b3a1a']]){const p=e*devicePixelRatio;g.fillStyle=col;g.beginPath();for(let cz=cz0-1;cz<=cz1+1;cz++)for(let cx=cx0-1;cx<=cx1+1;cx++)if(explored.has(K(cx,cz)))g.rect(sx(cx*16)-p,sz(cz*16)-p,16*z+p*2,16*z+p*2);g.fill()}
  for(let cz=cz0;cz<=cz1;cz++)for(let cx=cx0;cx<=cx1;cx++){const c=explored.get(K(cx,cz));if(c)g.drawImage(c,sx(cx*16),sz(cz*16),16*z+.5,16*z+.5)}
  g.font=`${12*devicePixelRatio}px sans-serif`;g.textAlign='center';
  for(const[,c]of villages){const X=sx(c[0]),Y=sz(c[2]);if(X<-20||Y<-20||X>W+20||Y>Hh+20)continue;uiText(g,'🏠 村莊',X,Y,12*devicePixelRatio,'#fff')}
  for(const w of wps){if(inNether(w.x)!==inNether(wm.x))continue;const X=sx(w.x+.5),Y=sz(w.z+.5);g.fillStyle=w.c;g.strokeStyle='#000';g.lineWidth=2;g.beginPath();g.arc(X,Y,5*devicePixelRatio,0,7);g.fill();g.stroke();
    g.fillStyle='#fff';g.strokeText(w.n,X,Y-9*devicePixelRatio);g.fillText(w.n,X,Y-9*devicePixelRatio)}
  if(P.treasure&&!inNether(wm.x)){const X=sx(P.treasure[0]),Y=sz(P.treasure[1]);g.strokeStyle='#ff2020';g.lineWidth=3;g.beginPath();g.moveTo(X-6,Y-6);g.lineTo(X+6,Y+6);g.moveTo(X+6,Y-6);g.lineTo(X-6,Y+6);g.stroke()}
  g.save();g.translate(sx(P.p.x),sz(P.p.z));g.rotate(-P.yaw);g.scale(devicePixelRatio,devicePixelRatio);g.fillStyle='#fff';g.strokeStyle='#000';g.lineWidth=1.5;
  g.beginPath();g.moveTo(0,-9);g.lineTo(6,7);g.lineTo(0,4);g.lineTo(-6,7);g.closePath();g.fill();g.stroke();g.restore();
  $('#wmapinfo').textContent=`中心 ${Math.round(wm.x)}, ${Math.round(wm.z)}　縮放 ×${+wm.zoom.toFixed(2)}　已探索 ${explored.size} 個區塊`}
function wmZoom(f){wm.zoom=clamp(wm.zoom*f,.25,8);drawWorldMap()}
const wmc=$('#wmapc');
/* 一指拖曳、兩指縮放（以兩指中間為中心）。放開其中一指時，從剩下那指重新開始拖曳，畫面不會跳 */
const wmP=new Map();
function wmGrab(){const p=[...wmP.values()];if(!p.length){wm.drag=null;return}const x=p.reduce((a,q)=>a+q.x,0)/p.length,y=p.reduce((a,q)=>a+q.y,0)/p.length;
  wm.drag={x,y,ox:wm.x,oz:wm.z,zoom:wm.zoom,d:p.length>1?Math.max(20,Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y)):0}}
wmc.addEventListener('pointerdown',e=>{wmP.set(e.pointerId,{x:e.clientX,y:e.clientY});try{wmc.setPointerCapture(e.pointerId)}catch(_){}wmGrab()});
wmc.addEventListener('pointermove',e=>{const D=wm.drag;if(!wmP.has(e.pointerId)||!D)return;wmP.set(e.pointerId,{x:e.clientX,y:e.clientY});const p=[...wmP.values()],x=p.reduce((a,q)=>a+q.x,0)/p.length,y=p.reduce((a,q)=>a+q.y,0)/p.length;
  if(D.d&&p.length>1)wm.zoom=clamp(D.zoom*Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y)/D.d,.25,8);
  const cx=wmc.clientWidth/2,cy=wmc.clientHeight/2;wm.x=D.ox+(D.x-cx)/D.zoom-(x-cx)/wm.zoom;wm.z=D.oz+(D.y-cy)/D.zoom-(y-cy)/wm.zoom;drawWorldMap()});
const wmUp=e=>{if(wmP.delete(e.pointerId))wmGrab()};
wmc.addEventListener('pointerup',wmUp);wmc.addEventListener('pointercancel',wmUp);
wmc.addEventListener('wheel',e=>{e.preventDefault();wmZoom(e.deltaY<0?1.25:.8)},{passive:false});
$('#wmin').onclick=()=>wmZoom(1.5);$('#wmout').onclick=()=>wmZoom(1/1.5);$('#wmme').onclick=()=>{wm.x=P.p.x;wm.z=P.p.z;drawWorldMap()};$('#wmclose').onclick=()=>setUI(null);
