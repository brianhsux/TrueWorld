'use strict';
/* 大地圖加強：點一下地圖任何地方就能插路標，點已經有的路標可以刪除；另外標出重生點、自己的村莊和攤位。
   走過的地方也存得比較多（新格式每塊 128 位元組，最多 5000 塊，超過時先丟最早的） */
const WMMAX=5000;let wmTapS=null,wmPopAt=null;const wmImg=new Map();
/* 打包過的字串記在畫布上，存檔時不必每塊重讀一次；重畫會換新畫布，自然就更新 */
packExplored=function(){const out=[];let skip=explored.size-WMMAX;for(const[k,c]of explored){if(skip-->0)continue;if(!c._p){const d=c.getContext('2d').getImageData(0,0,16,16).data,b=new Uint8Array(128);
    for(let z=0;z<8;z++)for(let x=0;x<8;x++){const o=(x*2+z*2*16)*4,v=(d[o]>>3)<<11|(d[o+1]>>2)<<5|d[o+2]>>3,q=(x+z*8)*2;b[q]=v>>8;b[q+1]=v&255}c._p=btoa(String.fromCharCode(...b))}out.push([k,c._p])}return out};
{const old=unpackExplored;unpackExplored=function(a){const rest=[];for(const e of a||[]){if(!e||typeof e[1]!=='string')continue;if(e[1].length!==172){old([e]);continue}try{const b=atob(e[1]),c=document.createElement('canvas');c.width=c.height=16;const g=c.getContext('2d',{willReadFrequently:true}),img=g.createImageData(16,16);
    for(let i=0;i<256;i++){const q=(((i&15)>>1)+(i>>5)*8)*2,v=b.charCodeAt(q)<<8|b.charCodeAt(q+1),r=v>>11&31,gg=v>>5&63,l=v&31;img.data[i*4]=r<<3|r>>2;img.data[i*4+1]=gg<<2|gg>>4;img.data[i*4+2]=l<<3|l>>2;img.data[i*4+3]=255}g.putImageData(img,0,0);c._p=e[1];explored.set(e[0],c)}catch(_){}}}}
const wmSame=(x,y)=>inNether(x)===inNether(y)&&inMagic(x)===inMagic(y)&&inVoid(x)===inVoid(y);
const wmXY=(px,py)=>[wm.x+(px-wmc.clientWidth/2)/wm.zoom,wm.z+(py-wmc.clientHeight/2)/wm.zoom],wmPX=(x,z)=>[(x-wm.x)*wm.zoom+wmc.clientWidth/2,(z-wm.z)*wm.zoom+wmc.clientHeight/2];
function wmMarks(){const L=[[BED,'重生點',P.spawn[0],P.spawn[2]]],t=ST.town;if(t&&!t.off&&t.l)L.push([TOWNB,'我的村莊',t.x+.5,t.z+.5]);for(const k in ST.stall||{}){const[x,,z]=k.split(',').map(Number);L.push([STALL,'攤位',x+.5,z+.5])}return L.filter(m=>wmSame(m[2],wm.x))}
function wmDrawMarks(){const g=wmc.getContext('2d'),r=devicePixelRatio;g.textAlign='center';if(wmPopAt&&!wmPop.hidden){const[a,b]=wmPX(...wmPopAt);for(const[w,c]of[[5,'rgba(30,16,6,.85)'],[2.4,'#ffe27a']]){g.strokeStyle=c;g.lineWidth=w*r;g.beginPath();g.arc(a*r,b*r,8*r,0,7);g.stroke()}}
  for(const[id,n,x,z]of wmMarks()){const[a,b]=wmPX(x,z),X=a*r,Y=b*r;if(X<-40||Y<-40||X>wmc.width+40||Y>wmc.height+40)continue;let im=wmImg.get(id);if(!im){im=new Image();im.onload=()=>{if(ui==='wmap')drawWorldMap()};im.src=iconURL(id,48);wmImg.set(id,im)}
    g.beginPath();g.arc(X,Y,13*r,0,7);g.fillStyle='rgba(48,28,12,.85)';g.fill();g.lineWidth=1.6*r;g.strokeStyle='#ffe0a0';g.stroke();if(im.complete&&im.naturalWidth)g.drawImage(im,X-9*r,Y-9*r,18*r,18*r);g.font=`700 ${12*r}px sans-serif`;g.lineWidth=3*r;g.strokeStyle='rgba(30,16,6,.9)';g.strokeText(n,X,Y+26*r);g.fillStyle='#fff3d6';g.fillText(n,X,Y+26*r)}}
addEventListener('load',()=>{const e=drawWorldMap;drawWorldMap=function(){e();wmDrawMarks();wmPlace()}});
/* 地圖上的小卡片：跟著地圖一起移動。瀏海的寬度寫在 scroll-margin 上，才能用程式讀到 */
const wmPop=document.createElement('div');wmPop.id='wmpop';wmPop.hidden=true;$('#wmap').appendChild(wmPop);
function wmPlace(){if(wmPop.hidden||!wmPopAt)return;const[x,y]=wmPX(wmPopAt[0],wmPopAt[1]),w=wmPop.offsetWidth,h=wmPop.offsetHeight,W=wmc.clientWidth,Hh=wmc.clientHeight;if(x<-20||y<-20||x>W+20||y>Hh+20){wmHide();return}const cs=getComputedStyle(wmPop),sl=8+(parseFloat(cs.scrollMarginLeft)||0),sr=8+(parseFloat(cs.scrollMarginRight)||0),st=8+(parseFloat(cs.scrollMarginTop)||0),up=y-h-16>st;
  wmPop.style.left=clamp(x-w/2,sl,Math.max(sl,W-w-sr))+'px';wmPop.style.top=clamp(up?y-h-16:y+16,st,Math.max(st,Hh-h-70))+'px'}
function wmHide(){wmPop.hidden=true;wmPopAt=null}
function wmShow(x,z,title,sub,btn){wmPopAt=[x,z];wmPop.innerHTML=`<b></b><small></small>${btn||''}`;wmPop.querySelector('b').textContent=title;wmPop.querySelector('small').textContent=sub;wmPop.hidden=false;drawWorldMap()}
const wmDist=(x,z)=>'離你 '+Math.round(Math.hypot(x-P.p.x,z-P.p.z))+' 格';
function wmTap(px,py){let best=null,bd=24;wps.forEach((w,i)=>{if(!wmSame(w.x,wm.x))return;const[a,b]=wmPX(w.x+.5,w.z+.5),d=Math.hypot(a-px,b-py);if(d<bd){bd=d;best=i}});
  if(best!=null){const w=wps[best];wmShow(w.x+.5,w.z+.5,w.n,wmDist(w.x,w.z),`<button type="button" class="bye" data-wd="${best}">刪除路標</button>`);return}
  if(!wmPop.hidden){wmHide();drawWorldMap();return}const[x,z]=wmXY(px,py),X=Math.floor(x),Z=Math.floor(z),seen=explored.has(K(X>>4,Z>>4)),over=!inNether(X)&&!inMagic(X)&&!inVoid(X);wmShow(X+.5,Z+.5,seen&&over?AREA_N[column(X,Z).bio]||'這裡':seen?'這裡':'還沒去過',X+', '+Z+'　'+wmDist(X,Z),wmSame(X,P.p.x)?'<button type="button" data-wa="1">插路標</button>':'')}
wmPop.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!wmPopAt)return;const[x,z]=wmPopAt;if(b.dataset.wa){const over=!inNether(x)&&!inMagic(x)&&!inVoid(x),y=over?Math.max(column(Math.floor(x),Math.floor(z)).h,SEA)+1:P.p.y,w=addWaypoint('路標 '+(wpN++),x,y,z);snd('pop');achieve('mapwp');wmHide();wmTap(...wmPX(w.x+.5,w.z+.5))}
  else if(b.dataset.wd!=null){if(!b.classList.contains('sure')){b.classList.add('sure');b.textContent='確定刪除？';return}removeWp(+b.dataset.wd);snd('pop');wmHide();drawWorldMap()}});
wmc.addEventListener('pointerdown',e=>{wmTapS=wmP.size>1?null:{x:e.clientX,y:e.clientY,t:performance.now()}});
wmc.addEventListener('pointermove',e=>{if(wmTapS&&Math.hypot(e.clientX-wmTapS.x,e.clientY-wmTapS.y)>9)wmTapS=null});
wmc.addEventListener('pointerup',e=>{const s=wmTapS;wmTapS=null;if(!s||performance.now()-s.t>600)return;const r=wmc.getBoundingClientRect();wmTap(e.clientX-r.left,e.clientY-r.top)});
{const o=openWorldMap;openWorldMap=function(){wmHide();o();if(ui==='wmap'&&!ST.wmHint&&!wps.length){ST.wmHint=1;dirtySave=true;const[x,z]=wmXY(wmc.clientWidth/2,wmc.clientHeight*.4);wmShow(x,z,'點一下地圖','想去的地方可以先插上路標')}}}
