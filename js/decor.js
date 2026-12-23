'use strict';
/* 裝飾：告示牌（可以寫字）與掛畫（隨機生成的像素畫），掛在牆上或立在地上 */
const decor=[];let curSign=null;const frameBg=new THREE.MeshLambertMaterial({color:0x8a5a34});
const signMat=new THREE.MeshLambertMaterial({color:0xb48a52}),postMat=new THREE.MeshLambertMaterial({color:0x6e4a26});
function signTex(text){const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');
  x.fillStyle='#c49a62';x.fillRect(0,0,256,128);x.fillStyle='rgba(0,0,0,.08)';for(let i=0;i<128;i+=16)x.fillRect(0,i,256,2);
  x.fillStyle='#2a1a0c';x.font='bold 24px sans-serif';x.textAlign='center';x.textBaseline='middle';
  const L=String(text||'').split('\n').slice(0,4);L.forEach((l,i)=>x.fillText(l.slice(0,14),128,64+(i-(L.length-1)/2)*28));
  const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t}
// 像素畫：用種子產生風景、海景、夜空或抽象圖案
function paintTex(seed,w){const W=16*w,Hh=16,c=document.createElement('canvas');c.width=W;c.height=Hh;const x=c.getContext('2d'),r=rng(seed),kind=seed%4;
  const P2=(X,Y,col)=>{x.fillStyle=col;x.fillRect(X,Y,1,1)};
  for(let X=0;X<W;X++)for(let Y=0;Y<Hh;Y++){let col;
    if(kind===0){const hill=9+Math.sin(X*.4+seed)*2+Math.sin(X*.13)*2;col=Y<hill?`hsl(${200+Y*2},60%,${70-Y*2}%)`:Y<hill+2?'#4a9a3a':'#7a5a30'}
    else if(kind===1){col=Y<7?`hsl(${30+Y*4},80%,${70-Y*3}%)`:`hsl(210,60%,${30+((X+Y*3+seed)%5)*4}%)`}
    else if(kind===2){col=`hsl(240,40%,${8+Y}%)`}
    else{const v=Math.sin(X*.7+seed)+Math.cos(Y*.6+seed*.3);col=`hsl(${(seed*47+v*60)%360},55%,${45+v*12}%)`}
    P2(X,Y,col)}
  if(kind===0){const sx=2+(r()*(W-6)|0);x.fillStyle='#ffe070';x.fillRect(sx,2,2,2);const tx=2+(r()*(W-5)|0);x.fillStyle='#6a4a26';x.fillRect(tx+1,8,1,4);x.fillStyle='#2e7a2e';x.fillRect(tx,5,3,3)}
  if(kind===1){x.fillStyle='#ffd040';x.fillRect(W/2-1,5,3,2);x.fillStyle='#fff';x.fillRect(2+(r()*(W-6)|0),10,3,1)}
  if(kind===2){for(let k=0;k<10*w;k++)P2(r()*W|0,r()*12|0,'#fff');x.fillStyle='#f4f0c0';x.fillRect(W-5,2,3,3);x.fillStyle='#1a2a1a';for(let X=0;X<W;X++)x.fillRect(X,12+(Math.sin(X*.5)>0?0:1),1,4)}
  x.strokeStyle='#5a3a1a';x.lineWidth=1;x.strokeRect(.5,.5,W-1,Hh-1);
  const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestFilter;return t}
function decorMesh(d){const g=new THREE.Group();
  if(d.type==='sign'){const board=new THREE.Mesh(new THREE.BoxGeometry(.9,.5,.06),signMat);g.add(board);
    d.tex=signTex(d.text);const face=new THREE.Mesh(new THREE.PlaneGeometry(.86,.46),new THREE.MeshLambertMaterial({map:d.tex}));face.position.z=.031;g.add(face);
    if(d.floor){const post=new THREE.Mesh(new THREE.BoxGeometry(.08,.55,.08),postMat);post.position.y=-.5;g.add(post)}}
  else if(d.type==='frame'){const fr=new THREE.Mesh(new THREE.BoxGeometry(.72,.72,.05),postMat);g.add(fr);
    const bg=new THREE.Mesh(new THREE.PlaneGeometry(.56,.56),frameBg);bg.position.z=.027;g.add(bg);
    if(d.seed){const id=d.seed;let it;
      if(isBlock(id)&&!isPlant(id)){it=new THREE.Mesh(blockGeo(id),entMat);it.scale.setScalar(1.5);it.rotation.set(.3,.6,0)}
      else{const t=isBlock(id)?tileTex(FACES[id][0]):itemTex(id);it=new THREE.Mesh(new THREE.PlaneGeometry(.5,.5),new THREE.MeshLambertMaterial({map:t,alphaTest:.5,side:THREE.DoubleSide}))}
      it.position.z=.1;it.rotation.z=(d.rot|0)*Math.PI/4;g.add(it)}}
  else if(d.type==='stand')standMesh(d,g);
  else if(d.type==='banner')bannerMesh(d,g);
  else if(d.type==='scare')scareMesh(d,g);
  else if(d.type==='furn')furnMesh(d,g);
  else{d.tex=paintTex(d.seed,d.w,d.text);const m=new THREE.Mesh(new THREE.PlaneGeometry(d.w,1),new THREE.MeshLambertMaterial({map:d.tex}));g.add(m);
    const back=new THREE.Mesh(new THREE.BoxGeometry(d.w,1,.04),postMat);back.position.z=-.025;g.add(back)}
  // 位置：牆上的貼在方塊面前；地上的立在格子中央
  if(d.floor){g.position.set(d.x+.5,d.y+.55,d.z+.5);g.rotation.y=d.rot*Math.PI/2}
  else{const off=d.type==='painting'||d.type==='banner'?.48:.47,ax=d.nx,az=d.nz;g.rotation.y=Math.atan2(ax,az);
    const rx=az,rz=-ax,shift=(d.w||1)>1?.5:0;g.position.set(d.x+.5-ax*off+rx*shift,d.y+.5,d.z+.5-az*off+rz*shift)}
  scene.add(g);d.m=g;
  d.px=g.position.x;d.py=g.position.y-.5;d.pz=g.position.z}
function addDecor(d){d.decor=true;decor.push(d);decorMesh(d);dirtySave=true;return d}
// 展示框：第一下先把物品打下來，再打一下才拆框
function removeDecor(d,drop,all){if(d.type==='frame'&&d.seed&&!all){if(drop!==false&&survival())spawnItem(d.seed,1,d.px,d.py+.5,d.pz);d.seed=0;d.rot=0;scene.remove(d.m);decorMesh(d);snd('pop');dirtySave=true;return}
  scene.remove(d.m);if(d.type==='frame'&&d.seed&&drop&&survival())spawnItem(d.seed,1,d.px,d.py+.5,d.pz);if(d.tex)d.tex.dispose();const i=decor.indexOf(d);if(i>=0)decor.splice(i,1);
  if(d.type==='furn'&&d.seed===6&&drop&&survival())for(const f of aquGet(d).f)spawnItem(f,1,d.px,d.py+.8,d.pz);
  if(d.type==='stand'&&drop&&survival())for(const q of standGear(d))if(q)spawnItem(q.id,1,d.px,d.py+.8,d.pz,undefined,undefined,undefined,q.d);
  if(drop&&survival())spawnItem(d.type==='furn'?FURN0+(d.seed|0):d.type==='scare'?SCARE:d.type==='banner'?BANNER+Math.floor((d.seed|0)/10):d.type==='stand'?STAND:d.type==='sign'?SIGN:d.type==='frame'?FRAME:PAINTING,1,d.px,d.py+.5,d.pz);dirtySave=true}
function clearDecor(){while(decor.length)removeDecor(decor[0],false,true)}
// 放置：牆面（水平法線）或地面（只有告示牌）
function placeDecor(h,id){
  const ax=h.x+h.n[0],ay=h.y+h.n[1],az=h.z+h.n[2];if(getBlock(ax,ay,az)!==AIR)return false;
  if(decor.some(d=>d.x===ax&&d.y===ay&&d.z===az))return false;
  if(id>=FURN0&&id<FURN0+FURN.length)return h.n[1]===1&&placeFurn(ax,ay,az,h,id);
  if(h.n[1]===1&&id===SCARE){if(getBlock(ax,ay+1,az)!==AIR)return false;addDecor({type:'scare',x:ax,y:ay,z:az,floor:1,rot:Math.round(-P.yaw/(Math.PI/2))&3,ax:h.x,ay:h.y,az:h.z,text:''});achieve('scare');return true}
  if(h.n[1]===1&&id===STAND){const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),rot=Math.round(Math.atan2(-fx,-fz)/(Math.PI/2))&3;if(getBlock(ax,ay+1,az)!==AIR)return false;addDecor({type:'stand',x:ax,y:ay,z:az,floor:1,rot,ax:h.x,ay:h.y,az:h.z,text:''});return true}
  if(h.n[1]===1){if(id!==SIGN)return false;const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),rot=Math.round(Math.atan2(-fx,-fz)/(Math.PI/2))&3;
    const d=addDecor({type:'sign',x:ax,y:ay,z:az,floor:1,rot,ax:h.x,ay:h.y,az:h.z,text:''});openSign(d);return true}
  if(h.n[1]!==0)return false;const nx=h.n[0],nz=h.n[2];
  if(id===SIGN){const d=addDecor({type:'sign',x:ax,y:ay,z:az,nx,nz,ax:h.x,ay:h.y,az:h.z,text:''});openSign(d);return true}
  if(id>=BANNER&&id<BANNER+6){if(getBlock(ax,ay-1,az)!==AIR)return false;addDecor({type:'banner',x:ax,y:ay,z:az,nx,nz,w:1,seed:(id-BANNER)*10,ax:h.x,ay:h.y,az:h.z});achieve('decor');return true}
  if(id===FRAME){addDecor({type:'frame',x:ax,y:ay,z:az,nx,nz,w:1,seed:0,rot:0,ax:h.x,ay:h.y,az:h.z});achieve('decor');return true}
  // 掛畫：右邊還有空間就掛兩格寬的
  const rx=nz,rz=-nx;let w=1;if(SOLID[getBlock(h.x+rx,h.y,h.z+rz)]&&getBlock(ax+rx,ay,az+rz)===AIR&&!decor.some(d=>d.x===ax+rx&&d.y===ay&&d.z===az+rz))w=2;
  addDecor({type:'painting',x:ax,y:ay,z:az,nx,nz,w,seed:(Math.random()*1e6|0),ax:h.x,ay:h.y,az:h.z});achieve('decor');return true}
// 依附的方塊被挖掉時一起掉落
function decorSupport(x,y,z){for(const d of[...decor])if(d.ax===x&&d.ay===y&&d.az===z)removeDecor(d,true,true)}
function useFrame(d){const s=inv[slot];if(!d.seed){if(!s)return;d.seed=s.id;d.rot=0;if(survival())useSelected(1);refreshHUD();achieve('frame')}else d.rot=((d.rot|0)+1)&7;scene.remove(d.m);decorMesh(d);snd('place');dirtySave=true}
function decorRayHit(o,D,max){let best=null;
  for(const d of decor){const hw=d.floor?.45:((d.w||1)/2),lo=[d.px-hw,d.py+(d.floor?-.25:0),d.pz-hw],hi=[d.px+hw,d.py+(d.floor?.8:1),d.pz+hw];let t0=0,t1=max,ok=true;
    for(let a=0;a<3;a++){if(Math.abs(D[a])<1e-9){if(o[a]<lo[a]||o[a]>hi[a]){ok=false;break}continue}let ta=(lo[a]-o[a])/D[a],tb=(hi[a]-o[a])/D[a];if(ta>tb)[ta,tb]=[tb,ta];t0=Math.max(t0,ta);t1=Math.min(t1,tb);if(t0>t1){ok=false;break}}
    if(ok&&(!best||t0<best.t))best={cart:d,t:t0}}
  return best}
/* 告示牌文字編輯 */
function openSign(d){curSign=d;$('#signtext').value=d.text||'';setUI('sign');setTimeout(()=>$('#signtext').focus(),30)}
function closeSign(){if(curSign){curSign.text=$('#signtext').value.split('\n').slice(0,4).map(l=>l.slice(0,14)).join('\n');scene.remove(curSign.m);if(curSign.tex)curSign.tex.dispose();decorMesh(curSign);dirtySave=true;achieve('decor')}curSign=null;setUI(null)}
$('#signdone').addEventListener('click',closeSign);
$('#signtext').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&$('#signtext').value.split('\n').length>=4){e.preventDefault();closeSign()}if(e.key==='Escape'){e.preventDefault();closeSign()}});
