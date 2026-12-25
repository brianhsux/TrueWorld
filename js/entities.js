'use strict';
/* 掉落物：會旋轉、受重力影響，靠近時被吸過來撿起 */
const ents=[];
const entGeo=new Map(),entTex=new Map();
const entMat=new THREE.MeshLambertMaterial({map:tex,alphaTest:.5});
function blockGeo(b){
  if(entGeo.has(b))return entGeo.get(b);
  const g=new THREE.BoxGeometry(.26,.26,.26),uv=g.attributes.uv,f=FACES[b];
  // BoxGeometry 面順序：+x -x +y -y +z -z，每面 4 個頂點
  for(let face=0;face<6;face++){const t=face===2?f[0]:face===3?f[2]:f[1],U=UV[t];
    for(let v=0;v<4;v++){const i=face*4+v;uv.setXY(i,U[0]+(U[2]-U[0])*uv.getX(i),U[1]+(U[3]-U[1])*uv.getY(i))}}
  uv.needsUpdate=true;entGeo.set(b,g);return g}
function itemTex(id){
  if(entTex.has(id))return entTex.get(id);
  const t=new THREE.CanvasTexture(itemArt(id));t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;entTex.set(id,t);return t}
function spawnItem(id,n,x,y,z,vx,vy,vz,d,ench){
  if(!id||n<=0||!IT[id]&&!isBlock(id))return;
  if(ents.length>220){const o=ents.shift();scene.remove(o.mesh)}
  let mesh;
  if(isBlock(id)&&!isPlant(id))mesh=new THREE.Mesh(blockGeo(id),entMat);
  else if(isBlock(id)){mesh=new THREE.Sprite(new THREE.SpriteMaterial({map:tileTex(FACES[id][0]),alphaTest:.5}));mesh.scale.set(.4,.4,.4)}
  else{mesh=new THREE.Sprite(new THREE.SpriteMaterial({map:itemTex(id),alphaTest:.5}));mesh.scale.set(.36,.36,.36)}
  const e={id,n,d,p:new THREE.Vector3(x,y,z),v:new THREE.Vector3(vx??(Math.random()-.5)*2.5,vy??3.5,vz??(Math.random()-.5)*2.5),age:0,mesh,spin:Math.random()*6};if(ench)e.e=ench;
  mesh.position.copy(e.p);scene.add(mesh);ents.push(e);return e}
function dropStack(s,x,y,z,throwDir){
  if(!s)return;
  if(throwDir)spawnItem(s.id,s.n,x,y,z,throwDir.x*6,throwDir.y*6+2,throwDir.z*6,s.d,s.e);
  else spawnItem(s.id,s.n,x,y,z,undefined,undefined,undefined,s.d,s.e)}
function stepEnts(dt){
  const px=P.p.x,py=P.p.y+.9,pz=P.p.z;
  for(let i=ents.length-1;i>=0;i--){const e=ents[i];e.age+=dt;
    if(e.age>300){scene.remove(e.mesh);ents.splice(i,1);continue}
    const dx=px-e.p.x,dy=py-e.p.y,dz=pz-e.p.z,dist=Math.hypot(dx,dy,dz);
    if(e.age>(e.thrown?1.2:.5)&&dist<1.8&&!dead){
      if(dist<.7){const left=addItem(e.id,e.n,e.d,e.e);if(left<e.n){snd('pop');refreshHUD();if(typeof pickFeed==='function')pickFeed(e.id,e.n-left)}
        if(left<=0){scene.remove(e.mesh);ents.splice(i,1);continue}e.n=left}
      else{const k=10*dt/dist;e.v.x+=dx*k*2;e.v.y+=dy*k*2;e.v.z+=dz*k*2}}
    e.v.y-=16*dt;e.v.x*=1-2*dt;e.v.z*=1-2*dt;
    const eb=getBlock(Math.floor(e.p.x),Math.floor(e.p.y),Math.floor(e.p.z)),inW=eb===WATER;
    // 掉進岩漿的東西會燒掉
    if(inW&&e.id===EMERALD&&e.age>.4&&wishAt(e)){scene.remove(e.mesh);ents.splice(i,1);continue}
    if(eb===LAVA&&e.id!==OBSIDIAN){burst(e.p.x-.5,e.p.y,e.p.z-.5,FURNACE_LIT,6,.6);if(e.p.distanceTo(P.p)<16)snd('fizz');scene.remove(e.mesh);ents.splice(i,1);continue}
    if(inW){e.v.y=Math.max(e.v.y,-1)+6*dt}
    for(const a of['x','y','z']){const old=e.p[a];e.p[a]+=e.v[a]*dt;
      if(SOLID[getBlock(Math.floor(e.p.x),Math.floor(e.p.y-.12),Math.floor(e.p.z))]){e.p[a]=old;if(a==='y'){e.v.y=0;e.v.x*=.6;e.v.z*=.6}else e.v[a]*=-.3}}
    // 合併附近同種掉落物
    if((i&7)===(uf&7))for(let j=0;j<ents.length;j++){const o=ents[j];if(o===e||o.id!==e.id||e.d!=null||o.d!=null)continue;
      if(Math.abs(o.p.x-e.p.x)+Math.abs(o.p.y-e.p.y)+Math.abs(o.p.z-e.p.z)<.8&&o.n+e.n<=maxStack(e.id)){o.n+=e.n;scene.remove(e.mesh);ents.splice(i,1);break}}
    if(!ents.includes(e))continue;
    e.spin+=dt*1.6;e.mesh.position.set(e.p.x,e.p.y+.08+Math.sin(e.age*2.4)*.05,e.p.z);
    if(e.mesh.isMesh)e.mesh.rotation.y=e.spin}}
function clearEnts(){for(const e of ents)scene.remove(e.mesh);ents.length=0}

/* ---------- 第一人稱手持物品 ---------- */
scene.add(camera);
const hand=new THREE.Group();camera.add(hand);
const handMatB=new THREE.MeshBasicMaterial({map:tex,alphaTest:.5,depthTest:false,depthWrite:false,fog:false});
const skinMat=new THREE.MeshBasicMaterial({color:0xd8a37a,depthTest:false,depthWrite:false,fog:false});
const SKIN=new THREE.Color(0xd8a37a);
let handObj=null,handId=-1,swingT=0,bobT=0;
function swing(){if(swingT<=0)swingT=.28}
function updateHand(dt,moving){
  const s=inv[slot],id=s?s.id:0;
  if(id!==handId){handId=id;if(handObj){hand.remove(handObj);if(handObj.userData.own)handObj.geometry.dispose()}
    if(!id){handObj=new THREE.Mesh(new THREE.BoxGeometry(.13,.13,.42),skinMat);handObj.userData.own=1;handObj.position.set(.05,-.02,.02);handObj.rotation.set(.15,-.2,0)}
    else if(isBlock(id)&&!isPlant(id)){handObj=new THREE.Mesh(blockGeo(id),handMatB);handObj.scale.setScalar(.95);handObj.rotation.set(.15,.75,0);handObj.position.set(.04,-.03,0)}
    else{const t=isBlock(id)?tileTex(FACES[id][0]):itemTex(id);handObj=new THREE.Mesh(new THREE.PlaneGeometry(.3,.3),new THREE.MeshBasicMaterial({map:t,alphaTest:.5,side:THREE.DoubleSide,depthTest:false,depthWrite:false,fog:false}));
      handObj.userData.own=1;handObj.rotation.set(0,-.55,.2);handObj.position.set(0,.08,0)}
    handObj.renderOrder=20;hand.add(handObj)}
  bobT+=dt*(moving?9:0);
  swingT=Math.max(0,swingT-dt);const sw=swingT>0?Math.sin((1-swingT/.28)*Math.PI):0;
  const hw=.52*Math.tan(camera.fov*Math.PI/360)*camera.aspect;
  hand.position.set(Math.min(.36,hw*.62)+Math.cos(bobT)*.012*(moving?1:0),-.32+Math.abs(Math.sin(bobT))*.02*(moving?1:0)-sw*.08,-.52+sw*.06);
  hand.rotation.set(-sw*.9,sw*.3,0);if(blocking()){hand.position.x-=.2;hand.position.y+=.08;hand.position.z+=.08;hand.rotation.set(0,.5,0)}hand.visible=ui===null&&!dead&&!cgoR&&!vby&&!nmk&&!spying()&&!ecoOn()&&!document.body.classList.contains('photo');
  // 手持物亮度跟著日夜，拿火把就全亮
  const nb=Math.max(.3,nightDay()),br=id===TORCH?1:nb+(1-nb)*daylight;
  if(handObj.material===skinMat)skinMat.color.copy(SKIN).multiplyScalar(br);else handObj.material.color.setScalar(br)}
const _tileTex=new Map();
function tileTex(t){if(_tileTex.has(t))return _tileTex.get(t);const c=document.createElement('canvas');c.width=c.height=16;c.getContext('2d').drawImage(atlas,(t%AW)*16,(t/AW|0)*16,16,16,0,0,16,16);
  const x=new THREE.CanvasTexture(c);x.magFilter=x.minFilter=THREE.NearestFilter;x.generateMipmaps=false;_tileTex.set(t,x);return x}
