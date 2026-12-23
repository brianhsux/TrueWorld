'use strict';
/* 鉤爪：射到方塊上把自己拉過去，到了就掛著；跳躍放開（會留著衝力），蹲下直接放手。射到小一點的生物會把牠拉過來 */
const GRPR=30;let grp=null,grpCD=0,grpG=null,grpT=0;
/* 射線：草、花、水都穿過去，只勾實心的方塊 */
function grpRay(){const d=camera.getWorldDirection(new THREE.Vector3()),o=camera.position,a=['x','y','z'],c=a.map(k=>Math.floor(o[k])),st=a.map(k=>Math.sign(d[k])),dl=a.map((k,i)=>st[i]?1/Math.abs(d[k]):Infinity),T0=a.map((k,i)=>st[i]?(st[i]>0?c[i]+1-o[k]:o[k]-c[i])*dl[i]:Infinity);let t=0,n=[0,0,0];while(t<=GRPR){const b=getBlock(...c);if(b&&SOLID[b])return{x:c[0],y:c[1],z:c[2],b,t,n};const i=T0[0]<T0[1]&&T0[0]<T0[2]?0:T0[1]<T0[2]?1:2;c[i]+=st[i];t=T0[i];T0[i]+=dl[i];n=[0,0,0];n[i]=-st[i]}return null}
function grpUse(){if(grpCD>0)return;if(P.riding||P.fly||P.broom||P.drg){toast('先下來才能用鉤爪');return}
  const h=grpRay(),m=copGuest()?null:mobRay(GRPR*.8);swing();grpCD=.35;if(ac)try{tone(520,1300,.12,'square',.05);noiseHit(.05,2600,.2,3)}catch(e){}
  if(m&&(!h||m.t<h.t)){const mb=m.mob,D=mb.D,o=camera.position,p=[mb.p.x,mb.p.y+D.h*.5,mb.p.z];grpEnd();grp={st:'mob',x:p[0],y:p[1],z:p[2],t:0,mb};if(D.boss||D.free||D.w>1.5||mb.type==='villager'){toast('太重了，拉不動');return}
    const dx=P.p.x-mb.p.x,dz=P.p.z-mb.p.z,l=Math.hypot(dx,dz)||1,s=Math.min(16,3+l*1.1);mb.v.x=dx/l*s;mb.v.z=dz/l*s;mb.v.y=5.5;return}
  if(!h){grpEnd();const d=camera.getWorldDirection(new THREE.Vector3());grp={st:'miss',x:camera.position.x+d.x*GRPR,y:camera.position.y+d.y*GRPR,z:camera.position.z+d.z*GRPR,t:0};return}
  const o=camera.position,d=camera.getWorldDirection(new THREE.Vector3());grpEnd();if(sneaking()&&!(h.n&&h.n[1]>0)&&h.y>P.p.y+2.5){const x=o.x+d.x*h.t,y=o.y+d.y*h.t,z=o.z+d.z*h.t,L=Math.hypot(x-P.p.x,y-P.p.y-1.1,z-P.p.z);grp={st:'swing',x,y,z,n:h.n||[0,-1,0],b:[h.x,h.y,h.z],sn:true,t:0,stk:0,far:h.t,L,L1:Math.max(2.4,L-2.6),gt:0,pk:0};buzz(10);if(!ST.grw){ST.grw=1;toast('前後推就會盪起來，蹲下收繩，跳躍飛出去')}return}
  grp={st:'pull',x:o.x+d.x*h.t,y:o.y+d.y*h.t,z:o.z+d.z*h.t,n:h.n||[0,1,0],b:[h.x,h.y,h.z],sn:!!(keys.ShiftLeft||keys.ShiftRight),t:0,stk:0,far:h.t};buzz(10)}
function grpEnd(){if(!grp)return;grp=null;if(grpG)grpG.visible=false}
/* 代替一般的移動；回傳 true 表示這一格已經處理完 */
function grpPhys(dt){const G=grp;if(G&&G.st==='swing')return grpSwing(dt,G);if(!G||G.st!=='pull'&&G.st!=='hang')return false;if(P.riding||P.fly||P.gliding||dead||!SOLID[getBlock(...G.b)]){grpEnd();return false}
  const sn=!!(keys.ShiftLeft||keys.ShiftRight);if(!sn)G.sn=false;else if(!G.sn){grpEnd();P.fallY=P.p.y;return false}if(keys.Space&&!P.spaceHeld){P.spaceHeld=true;if(G.st==='hang'){P.v.set(-Math.sin(P.yaw)*5,9.2,-Math.cos(P.yaw)*5)}else P.v.y=Math.max(P.v.y,5);grpEnd();P.fallY=P.p.y;return false}P.spaceHeld=!!keys.Space;
  P.fallY=P.p.y;if(G.st==='hang'){P.v.set(0,0,0);P.ground=false;return true}
  // 目標：掛在牆面外一點點，天花板就掛在下面，地面就站上去
  const tx=G.x+G.n[0]*.34-P.p.x,ty=(G.n[1]>0?G.y+.02:G.n[1]<0?G.y-1.85:G.y-1.1)-P.p.y,tz=G.z+G.n[2]*.34-P.p.z,d=Math.hypot(tx,ty,tz);G.t+=dt;
  if(d<.35){if(G.n[1]>0){P.v.multiplyScalar(.25);grpEnd();return false}return grpArrive(G)}
  const sp=Math.min(19,7+G.t*42)*Math.min(1,d/1.2+.25),k=Math.min(sp,d/dt)/d;P.v.set(tx*k,ty*k,tz*k);const ox=P.p.x,oy=P.p.y,oz=P.p.z,n=Math.ceil(sp*dt/.3)||1,s=dt/n;P.ground=false;P.canStep=true;for(let i=0;i<n;i++){move(0,P.v.x*s);move(1,P.v.y*s);move(2,P.v.z*s)}
  const mv=Math.hypot(P.p.x-ox,P.p.y-oy,P.p.z-oz);ST.walk+=mv;P.water=getBlock(Math.floor(P.p.x),Math.floor(P.p.y+.4),Math.floor(P.p.z))===WATER;if(mv<sp*dt*.22){G.stk+=dt;if(G.stk>.18){if(d<2.4&&!G.n[1])return grpArrive(G);grpEnd();return false}}else G.stk=0;if(G.t>5)grpEnd();return true}
/* 從繩子上飛出去之後，落地前保留衝力，只能稍微修正方向 */
let grpFl=false;function grpAir(dt,wx,wz){if(!grpFl)return false;if(P.ground||P.water||P.fly||P.ladder||P.gliding){grpFl=false;return false}const k=Math.min(1,dt*.7);if(wx||wz){P.v.x+=(wx*1.5-P.v.x)*k;P.v.z+=(wz*1.5-P.v.z)*k}return true}
/* 盪繩：掛點固定，繩子只會拉不會推。推的方向順著擺動會越盪越高；重新蹲下會收短，跳躍放開 */
function grpSwing(dt,G){if(P.riding||P.fly||P.gliding||dead||!SOLID[getBlock(...G.b)]){grpEnd();return false}G.t+=dt;P.fallY=P.p.y;const v=P.v,sn=!!(keys.ShiftLeft||keys.ShiftRight);
  if(keys.Space&&!P.spaceHeld){P.spaceHeld=true;const s=Math.hypot(v.x,v.z);v.y=Math.max(v.y,0)+5.5;if(s>1){const k=Math.min(1.25,(s+2.5)/s);v.x*=k;v.z*=k}if(s>7)achieve('swing');grpFl=s>3;grpEnd();return false}P.spaceHeld=!!keys.Space;
  if(!sn)G.sn=false;if(G.L1){G.L-=dt*7;if(G.L<=G.L1){G.L=G.L1;G.L1=0}}else if(sn&&!G.sn&&G.L>2)G.L-=dt*4;
  const fw=(keys.KeyW?1:0)-(keys.KeyS?1:0)-joy.y,st=(keys.KeyD?1:0)-(keys.KeyA?1:0)+joy.x,sy=Math.sin(P.yaw),cy=Math.cos(P.yaw),l=Math.max(1,Math.hypot(fw,st));v.x+=(-sy*fw+cy*st)/l*7.5*dt;v.z+=(-cy*fw-sy*st)/l*7.5*dt;v.y-=24*dt;const dr=1-dt*.12;v.x*=dr;v.z*=dr;
  const sp=v.length();if(sp>20)v.multiplyScalar(20/sp);const n=Math.ceil(Math.max(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z))*dt/.3)||1,s=dt/n;P.ground=false;P.canStep=false;
  for(let i=0;i<n;i++){if(move(0,v.x*s))v.x*=-.25;if(move(1,v.y*s))v.y=0;if(move(2,v.z*s))v.z*=-.25;const g=P.ground,dx=G.x-P.p.x,dy=G.y-P.p.y-1.1,dz=G.z-P.p.z,d=Math.hypot(dx,dy,dz);if(d>G.L){const ux=dx/d,uy=dy/d,uz=dz/d,e=Math.min(d-G.L,.5),r=v.x*ux+v.y*uy+v.z*uz;if(r<0){v.x-=r*ux;v.y-=r*uy;v.z-=r*uz}move(0,ux*e);move(1,uy*e);move(2,uz*e);P.ground=g&&uy*e<.02}}
  P.water=getBlock(Math.floor(P.p.x),Math.floor(P.p.y+.4),Math.floor(P.p.z))===WATER;ST.walk+=Math.hypot(v.x,v.z)*dt;if(P.water)v.multiplyScalar(1-dt*2);G.gt=P.ground&&!G.L1?G.gt+dt:0;const dd=Math.hypot(G.x-P.p.x,G.y-P.p.y-1.1,G.z-P.p.z);if(G.gt>.25||dd>G.L+3)grpEnd();return true}
/* 到了：牆頂上面有空位就順勢翻上去，不然掛著 */
function grpArrive(G){if(G.far>=12)achieve('grap');const[x,y,z]=G.b;if(!G.n[1]){for(let k=1;k<=2;k++){const Y=y+k;if(!SOLID[getBlock(x,Y,z)]&&!SOLID[getBlock(x,Y+1,z)]&&SOLID[getBlock(x,Y-1,z)]){const sx=P.p.x,sy=P.p.y,sz=P.p.z;P.p.set(sx,sy,sz);const up=Y+.05-sy;if(up>0&&!collideMove(P.p,.3,1.8,1,up,null)&&!collideMove(P.p,.3,1.8,0,x+.5-sx,null)&&!collideMove(P.p,.3,1.8,2,z+.5-sz,null)){P.v.set(0,0,0);P.fallY=P.p.y;snd('place');grpEnd();return true}P.p.set(sx,sy,sz)}}}
  G.st='hang';P.v.set(0,0,0);if(!ST.grh){ST.grh=1;toast('跳躍往上蹬，蹲下放手')}return true}
function tickGrap(dt){grpCD=Math.max(0,grpCD-dt);const hold=ui===null&&!dead&&inv[slot]&&inv[slot].id===GRAP;grpT-=dt;if(grpT<=0){grpT=.12;const h=hold&&!P.riding?grpRay():null;document.body.classList.toggle('gkin',!!(h&&!grp))}
  const G=grp;if(!G){return}G.a=(G.a||0)+dt;if(G.st==='mob'||G.st==='miss'){if(G.mb){G.x=G.mb.p.x;G.y=G.mb.p.y+G.mb.D.h*.5;G.z=G.mb.p.z}if(G.a>(G.mb?.5:.22)){grpEnd();return}}else if(!hold&&(G.st==='hang'||G.st==='swing')){grpEnd();return}
  if(!grpG){grpG=new THREE.Group();const r=new THREE.Mesh(new THREE.BoxGeometry(.022,.022,1),new THREE.MeshLambertMaterial({color:0x9c7c48})),k=new THREE.MeshLambertMaterial({color:0x9aa4b2});grpG.add(r);const hd=new THREE.Group();for(let i=0;i<4;i++){const c=new THREE.Mesh(new THREE.BoxGeometry(.05,.2,.05),k),a=i*Math.PI/2;c.position.set(Math.cos(a)*.08,Math.sin(a)*.08,-.05);c.rotation.z=a;hd.add(c)}grpG.add(hd);scene.add(grpG)}
  grpG.visible=true;const yw=P.yaw,ox=P.p.x+Math.cos(yw)*.3-Math.sin(yw)*.35,oy=P.p.y+1.15,oz=P.p.z-Math.sin(yw)*.3-Math.cos(yw)*.35,f=Math.min(1,G.a/.1),ex=ox+(G.x-ox)*f,ey=oy+(G.y-oy)*f,ez=oz+(G.z-oz)*f,L=Math.hypot(ex-ox,ey-oy,ez-oz)||.01,[r,hd]=grpG.children;r.position.set((ox+ex)/2,(oy+ey)/2,(oz+ez)/2);r.scale.z=L;r.lookAt(ex,ey,ez);hd.position.set(ex,ey,ez);hd.lookAt(ox,oy,oz)}
addEventListener('load',()=>{const ph=physics;physics=function(dt){if(grp&&grpPhys(dt))return;ph(dt)};const tf=tickFurn;tickFurn=function(dt){tf(dt);tickGrap(dt)};const nw=newWorld;newWorld=function(...a){grpEnd();return nw(...a)}});
