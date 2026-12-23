'use strict';
/* 鐵軌與礦車：軌道會自動接成直線或彎道，礦車沿著軌道走 */
const isRail=b=>b===RAIL||b===PRAIL;
const SIDES={n:[0,-1],s:[0,1],e:[1,0],w:[-1,0]},OPP={n:'s',s:'n',e:'w',w:'e'};
const ENDS={ns:['n','s'],ew:['e','w'],ne:['n','e'],nw:['n','w'],se:['s','e'],sw:['s','w']};
function railShape(x,y,z){
  const c=k=>isRail(getBlock(x+SIDES[k][0],y,z+SIDES[k][1]));const N=c('n'),S=c('s'),E=c('e'),W=c('w');
  if(N&&S)return'ns';if(E&&W)return'ew';
  if(getBlock(x,y,z)===RAIL){if(N&&E)return'ne';if(N&&W)return'nw';if(S&&E)return'se';if(S&&W)return'sw'}
  return(E||W)&&!(N||S)?'ew':'ns'}
/* 鐵軌網格：材質上方朝北；直軌 0 度是南北向，彎道 0 度連接北與西 */
const RAILROT={ns:0,ew:1,nw:0,ne:1,se:2,sw:3};
function railGeo(O,x,y,z,b,shape,sk,lv){
  const t=b===PRAIL?70:(shape.length===2&&shape!=='ns'&&shape!=='ew')?71:69,U=UV[t],rot=RAILROT[shape];
  const W=[[0,0],[1,0],[1,1],[0,1]],T=[[0,0],[1,0],[1,1],[0,1]],base=O.p.length/3;
  for(let i=0;i<4;i++){const w=W[i],tc=T[(i-rot+4)%4];O.p.push(x+w[0],y+.0625,z+w[1]);O.u.push(U[0]+(U[2]-U[0])*tc[0],U[3]-(U[3]-U[1])*tc[1]);O.a.push(1);O.s.push(sk);O.l.push(lv)}
  O.i.push(base,base+1,base+2,base,base+2,base+3,base,base+2,base+1,base,base+3,base+2)}

/* ---------- 礦車 ---------- */
const carts=[];
const cartMat=new THREE.MeshLambertMaterial({color:0x8a8a92}),cartIn=new THREE.MeshLambertMaterial({color:0x55555c});
function cartMesh(){const g=new THREE.Group(),b=(w,h,d,x,y,z,m)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);q.position.set(x,y,z);g.add(q)};
  b(.9,.08,.7,0,.12,0,cartIn);b(.9,.45,.06,0,.36,.33,cartMat);b(.9,.45,.06,0,.36,-.33,cartMat);b(.06,.45,.7,.45,.36,0,cartMat);b(.06,.45,.7,-.45,.36,0,cartMat);
  for(const[x,z]of[[.3,.36],[-.3,.36],[.3,-.36],[-.3,-.36]])b(.18,.18,.04,x,.1,z,cartIn);scene.add(g);return g}
function spawnCart(x,y,z,from,t){const sh=railShape(x,y,z),c={x,y,z,from:from&&ENDS[sh].includes(from)?from:ENDS[sh][0],t:t??.5,v:0,m:cartMesh(),px:x+.5,py:y,pz:z+.5,dx:0,dz:1};
  carts.push(c);placeCart(c);dirtySave=true;return c}
function removeCart(c,drop){if(c.decor){removeDecor(c,drop);return}if(c.boat){removeBoat(c,drop);return}if(P.riding===c)dismount();scene.remove(c.m);const i=carts.indexOf(c);if(i>=0)carts.splice(i,1);if(drop&&survival())spawnItem(CART,1,c.px,c.py+.5,c.pz);dirtySave=true}
function clearCarts(){while(carts.length){scene.remove(carts[0].m);carts.shift()}P.riding=null}
const exitOf=c=>{const e=ENDS[railShape(c.x,c.y,c.z)];if(!e.includes(c.from))c.from=e[0];return e[0]===c.from?e[1]:e[0]};
/* 依 from、t 算出礦車位置與目前前進方向 */
function placeCart(c){
  const ex=exitOf(c),a=SIDES[c.from],b=SIDES[ex],cx=c.x+.5,cz=c.z+.5;let px,pz,dx,dz;
  if(c.t<.5){const k=c.t*2;px=cx+a[0]*.5*(1-k);pz=cz+a[1]*.5*(1-k);dx=-a[0];dz=-a[1]}else{const k=(c.t-.5)*2;px=cx+b[0]*.5*k;pz=cz+b[1]*.5*k;dx=b[0];dz=b[1]}
  c.px=px;c.py=c.y+.06;c.pz=pz;c.dx=dx;c.dz=dz;
  c.m.position.set(px,c.py,pz);const want=Math.atan2(dx,dz);let d=((want-c.m.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI;if(Math.abs(d)>Math.PI/2)d=((want+Math.PI-c.m.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI;c.m.rotation.y+=d*.35}
function moveCart(c,dist){
  c.t+=dist;let guard=0;
  while(c.t>1&&guard++<8){const ex=exitOf(c),nx=c.x+SIDES[ex][0],nz=c.z+SIDES[ex][1];
    if(!isRail(getBlock(nx,c.y,nz))){c.t=1;c.v=0;snd('dig');break}
    c.x=nx;c.z=nz;c.from=OPP[ex];exitOf(c);c.t-=1}
  while(c.t<0&&guard++<8){const fr=c.from,nx=c.x+SIDES[fr][0],nz=c.z+SIDES[fr][1];
    if(!isRail(getBlock(nx,c.y,nz))){c.t=0;c.v=0;snd('dig');break}
    c.x=nx;c.z=nz;const e=ENDS[railShape(nx,c.y,nz)],en=OPP[fr];c.from=e[0]===en?e[1]:e[0];c.t+=1}}
let cartSndT=0;
function tickCarts(dt){
  for(let i=carts.length-1;i>=0;i--){const c=carts[i];
    if(!chunks.has(K(c.x>>4,c.z>>4)))continue;
    if(!isRail(getBlock(c.x,c.y,c.z))){removeCart(c,true);continue}
    const rider=P.riding===c;
    // 乘客往前推，或沒人坐時被玩家推動
    if(rider){const fw=(keys.KeyW?1:0)-(keys.KeyS?1:0)-joy.y;if(fw){const vx=-Math.sin(P.yaw),vz=-Math.cos(P.yaw);c.v+=(vx*c.dx+vz*c.dz)*fw*5*dt}}
    else{const dx=c.px-P.p.x,dz=c.pz-P.p.z;if(Math.hypot(dx,dz)<.85&&Math.abs(P.p.y-c.py)<1.2){c.v+=(P.v.x*c.dx+P.v.z*c.dz)*dt*3}}
    if(getBlock(c.x,c.y,c.z)===PRAIL){if(Math.abs(c.v)>.05)c.v+=Math.sign(c.v)*14*dt;else if(rider)c.v=.6}
    c.v*=1-dt*(rider?.12:.6);c.v=clamp(c.v,-11,11);if(Math.abs(c.v)<.02)c.v=0;
    if(c.v){const n=Math.ceil(Math.abs(c.v)*dt/.4);for(let k=0;k<n;k++)moveCart(c,c.v*dt/n);dirtySave=true}
    placeCart(c);
    // 撞到生物會把牠推開並受傷
    if(Math.abs(c.v)>4)for(const m of mobs){if(m.dead)continue;if(Math.hypot(m.p.x-c.px,m.p.z-c.pz)<.8&&Math.abs(m.p.y-c.py)<1){m.v.x+=c.dx*6;m.v.z+=c.dz*6;m.v.y=4;hurtMob(m,2,null)}}
    if(rider){P.p.set(c.px,c.py-.35,c.pz);P.v.set(0,0,0);P.fallY=null;
      if(Math.abs(c.v)>3){cartSndT-=dt;if(cartSndT<=0){cartSndT=.18;noiseHitSafe()}}}}}
function noiseHitSafe(){if(ac)try{noiseHit(.08,300+Math.random()*200,.08,2)}catch(e){}}
function mountCart(c){if(c.decor){if(c.type==='sign')openSign(c);else if(c.type==='frame')useFrame(c);else if(c.type==='stand')useStand(c);else if(c.type==='furn')useFurn(c);else if(c.type==='banner')useBanner(c);else if(c.type==='painting')openPaint(c);return}P.riding=c;P.fly=false;snd('place');if(touchMode)touchUI();if(!c.drill&&!c.sled&&!c.balloon)achieve(c.boat?'boat':'rail')}
function dismount(){const c=P.riding;if(!c)return;P.riding=null;if(touchMode)setTimeout(touchUI,0);P.p.set(c.px,c.py+(c.boat?.7:1.05),c.pz);P.v.set(0,0,0);P.fallY=null;unstick()}
function cartRay(max){
  camera.getWorldDirection(rdir);const o=camera.position;let best=null;
  for(const c of carts){if(P.riding===c)continue;const lo=[c.px-.5,c.py,c.pz-.5],hi=[c.px+.5,c.py+.6,c.pz+.5];let t0=0,t1=max,ok=true;const O=[o.x,o.y,o.z],D=[rdir.x,rdir.y,rdir.z];
    for(let a=0;a<3;a++){if(Math.abs(D[a])<1e-9){if(O[a]<lo[a]||O[a]>hi[a]){ok=false;break}continue}let ta=(lo[a]-O[a])/D[a],tb=(hi[a]-O[a])/D[a];if(ta>tb)[ta,tb]=[tb,ta];t0=Math.max(t0,ta);t1=Math.min(t1,tb);if(t0>t1){ok=false;break}}
    if(ok&&(!best||t0<best.t))best={cart:c,t:t0}}
  const bb=boatRay(max);if(bb&&(!best||bb.t<best.t))best=bb;
  const dd=decorRayHit([o.x,o.y,o.z],[rdir.x,rdir.y,rdir.z],max);if(dd&&(!best||dd.t<best.t))best=dd;
  return best}
