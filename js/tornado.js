'use strict';
/* 龍捲風：雷雨天的草原上偶爾會生成一道灰色的龍捲風，順著風向橫掃過大地。被捲進去會被抬上半空轉圈圈再甩出去，附近的生物也會被吸進去 */
let tornado=null,tornT=30;
function makeTornado(){const g=new THREE.Group();const N=700,geo=new THREE.BufferGeometry(),pos=new Float32Array(N*3);geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const pts=new THREE.Points(geo,new THREE.PointsMaterial({color:0x8a8e94,size:.55,transparent:true,opacity:.75,depthWrite:false}));pts.frustumCulled=false;g.add(pts);
  const cg=new THREE.CylinderGeometry(9,1.2,34,20,1,true);cg.translate(0,17,0);const cm=new THREE.MeshLambertMaterial({color:0x6a7078,transparent:true,opacity:.28,side:THREE.DoubleSide,depthWrite:false});const cone=new THREE.Mesh(cg,cm);g.add(cone);
  const st=[];for(let i=0;i<N;i++)st.push([Math.random()*6.28,Math.random()*34]);scene.add(g);return{g,pts,pos,st,cone,cm,N}}
function tickTornado(dt){
  if(!tornado){tornT-=dt;if(tornT>0)return;tornT=40;if(weather!==2||rainAmt<.6||dryLand||snowy||inNether(P.p.x)||inVoid(P.p.x)||Math.random()>.35)return;
    const c=column(Math.floor(P.p.x),Math.floor(P.p.z));if(c.bio!=='plains'&&c.bio!=='swamp')return;const a=(typeof windDir==='number'?windDir:Math.random()*6.28)+Math.PI;
    tornado=makeTornado();tornado.x=P.p.x+Math.sin(a)*45+(Math.random()-.5)*16;tornado.z=P.p.z+Math.cos(a)*45+(Math.random()-.5)*16;tornado.life=70;tornado.fade=0;toast('🌪️ 遠方出現了龍捲風！快找地方躲起來！');return}
  const T=tornado;T.life-=dt;T.fade=Math.min(1,T.fade+dt*.3);if(T.life<8)T.fade=Math.min(T.fade,T.life/8);
  const wd=typeof windDir==='number'?windDir:0;T.x+=Math.sin(wd)*3.2*dt+Math.sin(performance.now()/3000)*1.5*dt;T.z+=Math.cos(wd)*3.2*dt+Math.cos(performance.now()/3700)*1.5*dt;
  const gy=column(Math.floor(T.x),Math.floor(T.z)).h+1;T.g.position.set(T.x,gy,T.z);T.cone.rotation.y+=dt*3;T.cm.opacity=.28*T.fade;T.pts.material.opacity=.75*T.fade;
  for(let i=0;i<T.N;i++){const s=T.st[i];s[0]+=dt*(5-s[1]*.08);s[1]+=dt*(4+s[1]*.15);if(s[1]>34){s[1]=Math.random()*3}const r=1.2+s[1]*.23+Math.sin(s[0]*3+i)*.3;
    T.pos[i*3]=Math.cos(s[0])*r;T.pos[i*3+1]=s[1];T.pos[i*3+2]=Math.sin(s[0])*r}T.pts.geometry.attributes.position.needsUpdate=true;
  const suck=(ox,oy,oz,v,isP)=>{const dx=T.x-ox,dz=T.z-oz,d=Math.hypot(dx,dz);if(d>14||oy>gy+30||oy<gy-4)return false;const pull=(14-d)/14*T.fade;
    v.x+=(dx/d*6+(-dz/d)*9)*pull*dt;v.z+=(dz/d*6+(dx/d)*9)*pull*dt;if(d<4.5){v.y=Math.max(v.y,(oy<gy+16?9:2)*T.fade);return true}return false};
  if(!P.fly&&!dead){if(suck(P.p.x,P.p.y,P.p.z,P.v,true)){P.fallY=Math.min(P.fallY??P.p.y,P.p.y-6);achieve('tornado')}}
  for(const m of mobs)if(!m.dead&&!m.D.fly)suck(m.p.x,m.p.y,m.p.z,m.v);
  T.rumble=(T.rumble||0)-dt;if(T.rumble<=0&&ac){T.rumble=1.2;const d=Math.hypot(T.x-P.p.x,T.z-P.p.z);if(d<70)try{noiseHit(1.5,260,.18*(1-d/70)*T.fade,.4)}catch(e){}}
  if(T.life<=0||Math.hypot(T.x-P.p.x,T.z-P.p.z)>160){scene.remove(T.g);T.g.traverse(o=>{if(o.geometry)o.geometry.dispose()});tornado=null}}
