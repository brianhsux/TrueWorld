'use strict';
/* 畫質：渲染解析度等級（省電／標準／高／極致，高以上開啟抗鋸齒）與 HD 材質（把 16px 材質細分成 4 倍解析度，加上細節雜訊與方塊邊緣立體感） */
const GFX_PR=[.75,1.5,2,3];
function gfxPR(){const q=gfxQ;return q===0?Math.min(devicePixelRatio,1)*.75:q===3?Math.min(devicePixelRatio*1.5,3):Math.min(devicePixelRatio,GFX_PR[q])}
function applyGfx(){renderer.setPixelRatio(typeof touchMode!=='undefined'&&touchMode&&gfxQ<2?Math.min(gfxPR(),1.25):gfxPR());resize()}
const HDS=4;let hdAtlas=null;
function buildHD(){const W=atlas.width,Hh=atlas.height,src=actx.getImageData(0,0,W,Hh).data;
  if(!hdAtlas){hdAtlas=document.createElement('canvas');hdAtlas.width=W*HDS;hdAtlas.height=Hh*HDS}
  const c=hdAtlas.getContext('2d'),img=c.createImageData(W*HDS,Hh*HDS),d=img.data,HW=W*HDS;
  for(let y=0;y<Hh;y++)for(let x=0;x<W;x++){const o=(x+y*W)*4,r=src[o],g=src[o+1],b=src[o+2],a=src[o+3];
    // 鄰近像素用來做平滑過渡
    const tx=x&15,ty=y&15;
    for(let sy=0;sy<HDS;sy++)for(let sx=0;sx<HDS;sx++){const X=x*HDS+sx,Y=y*HDS+sy,q=(X+Y*HW)*4;
      let k=1+((hash(X,Y,7)-.5)*.09);
      // 每個像素內部輕微的立體感
      if(sx===0||sy===0)k*=1.04;if(sx===HDS-1||sy===HDS-1)k*=.96;
      // 方塊邊緣：上左亮、下右暗
      const ex=tx*HDS+sx,ey=ty*HDS+sy,L=16*HDS-1;if(ex===0||ey===0)k*=1.08;else if(ex===L||ey===L)k*=.86;else if(ex===L-1||ey===L-1)k*=.95;
      d[q]=Math.min(255,r*k);d[q+1]=Math.min(255,g*k);d[q+2]=Math.min(255,b*k);d[q+3]=a}}
  c.putImageData(img,0,0)}
function syncAtlasTex(){if(hdTex){buildHD();tex.image=hdAtlas}else tex.image=atlas;tex.needsUpdate=true}
{const q=$('#gfxq'),h=$('#hdtex');q.value=gfxQ;h.checked=hdTex;
  q.addEventListener('change',e=>{const old=gfxQ;gfxQ=+e.target.value;localStorage.setItem('gfxQ',gfxQ);applyGfx();
    if((old>=2)!==(gfxQ>=2))toast('抗鋸齒設定會在重新整理頁面後生效')});
  h.addEventListener('change',e=>{hdTex=e.target.checked;localStorage.setItem('hdTex',hdTex?1:0);syncAtlasTex();if(hdTex)achieve('hd')})}
applyGfx();if(hdTex)syncAtlasTex();
