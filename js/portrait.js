'use strict';
/* 生物肖像：用生物真正的模型在畫面外拍一張小照片，回傳圖片網址。face 是只拍頭；fix(R) 可以先改一下模型。
   同一張只拍一次。給通緝令和生物圖鑑用 */
const PTS=192,ptPics=new Map();let ptS=null,ptC=null,ptRT=null;
function mobPortrait(type,face,key='',fix){const k=type+'|'+(face?1:0)+'|'+key;if(ptPics.has(k))return ptPics.get(k);let url='';try{
  if(!ptS){ptS=new THREE.Scene();const l=new THREE.DirectionalLight(0xffffff,.75);l.position.set(1.5,3,4);ptS.add(new THREE.HemisphereLight(0xffffff,0x8a7a66,.75),l);ptC=new THREE.PerspectiveCamera(26,1,.05,80);ptRT=new THREE.WebGLRenderTarget(PTS,PTS)}
  const R=buildMob(type),D=MOBDEF[type];if(fix)fix(R);ptS.add(R.root);R.root.updateMatrixWorld(true);const hd=R.head||R.P2&&R.P2.head;let bx=new THREE.Box3().setFromObject(face&&hd?hd:R.root);const s=bx.getSize(new THREE.Vector3()),c=bx.getCenter(new THREE.Vector3()),r=Math.max(.12,Math.hypot(s.x,s.y,s.z)/2);
  const a=face?.42:.62,d=r/Math.sin(13*Math.PI/180)*(face?1.02:.9);ptC.position.set(c.x+Math.sin(a)*d*.96,c.y+d*.24,c.z+Math.cos(a)*d*.96);ptC.lookAt(c);
  const cc=renderer.getClearColor(new THREE.Color()),ca=renderer.getClearAlpha(),rt=renderer.getRenderTarget(),px=new Uint8Array(PTS*PTS*4);try{renderer.setClearColor(0,0);renderer.setRenderTarget(ptRT);renderer.clear();renderer.render(ptS,ptC);renderer.readRenderTargetPixels(ptRT,0,0,PTS,PTS,px)}finally{renderer.setRenderTarget(rt);renderer.setClearColor(cc,ca);ptS.remove(R.root);R.root.traverse(o=>{if(o.geometry)o.geometry.dispose()})}
  const cv=document.createElement('canvas'),o=document.createElement('canvas');cv.width=cv.height=PTS;o.width=o.height=96;const g=cv.getContext('2d'),im=g.createImageData(PTS,PTS);for(let y=0;y<PTS;y++)im.data.set(px.subarray((PTS-1-y)*PTS*4,(PTS-y)*PTS*4),y*PTS*4);g.putImageData(im,0,0);const q=o.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(cv,0,0,96,96);url=o.toDataURL()}catch(e){url=''}
  ptPics.set(k,url);return url}
