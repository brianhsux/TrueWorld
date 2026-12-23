'use strict';
/* 天氣：晴天、下雨（寒冷地區下雪）、雷雨；另外是釣魚 */
let weather=0,weatherT=300+Math.random()*300,rainAmt=0,flash=0,boltT=12,snowy=false,dryLand=false,bioT=0;
const RN=1600,rainPos=new Float32Array(RN*6),rdrops=[];
const rainGeo=new THREE.BufferGeometry();rainGeo.setAttribute('position',new THREE.BufferAttribute(rainPos,3));
const rainMat=new THREE.LineBasicMaterial({color:0xa8c4ee,transparent:true,opacity:.5,depthWrite:false});
const rainMesh=new THREE.LineSegments(rainGeo,rainMat);rainMesh.frustumCulled=false;rainMesh.visible=false;scene.add(rainMesh);
for(let i=0;i<RN;i++)rdrops.push({x:0,y:-999,z:0,g:0,s:0,ph:Math.random()*6});
const groundAt=(x,z)=>{const ch=chunks.get(K(x>>4,z>>4));return ch?ch.hmap[(x&15)+(z&15)*CS]:0};
function setWeather(w,quiet){weather=w;weatherT=w?120+Math.random()*240:300+Math.random()*420;dirtySave=true;
  if(!quiet)toast(w===2?'⛈️ 雷雨來了':w===1?(snowy?'❄️ 開始下雪了':'🌧️ 開始下雨了'):'☀️ 天氣放晴了')}
function tickWeather(dt){
  weatherT-=dt;if(weatherT<=0)setWeather(weather?0:(Math.random()<.3?2:1));
  bioT-=dt;if(bioT<=0){bioT=1;const c=column(Math.floor(P.p.x),Math.floor(P.p.z));snowy=c.bio==='taiga'||c.bio==='mount'||c.bio==='icespike';dryLand=c.bio==='desert'||c.bio==='badlands';if(season===3&&!dryLand&&c.bio!=='jungle')snowy=true}
  const target=weather&&!dryLand&&!inNether(P.p.x)&&!inVoid(P.p.x)?1:0;rainAmt+=(target-rainAmt)*Math.min(1,dt*.35);if(rainAmt<.01&&!target)rainAmt=0;
  const n=Math.floor(RN*rainAmt);rainMesh.visible=n>0;rainGeo.setDrawRange(0,n*2);
  if(n>0){const c=camera.position,len=snowy?.12:.7,sp=snowy?3:22;rainMat.color.setHex(snowy?0xffffff:0xa8c4ee);rainMat.opacity=snowy?.9:.5;
    for(let i=0;i<n;i++){const d=rdrops[i];d.y-=sp*(.8+d.s)*dt;
      if(d.y<d.g||d.y<c.y-18||Math.abs(d.x-c.x)>24||Math.abs(d.z-c.z)>24){d.x=c.x+(Math.random()-.5)*48;d.z=c.z+(Math.random()-.5)*48;d.y=c.y+6+Math.random()*16;d.s=Math.random()*.4;d.g=groundAt(Math.floor(d.x),Math.floor(d.z))}
      const wx=snowy?Math.sin(d.y*.8+d.ph)*.3:0,o=i*6;
      rainPos[o]=d.x+wx;rainPos[o+1]=d.y;rainPos[o+2]=d.z;rainPos[o+3]=d.x+wx+(snowy?.05:0);rainPos[o+4]=d.y+len;rainPos[o+5]=d.z}
    rainGeo.attributes.position.needsUpdate=true}
  // 雨聲：在屋簷下會小聲一點
  rainSound(rainAmt*(snowy?.25:1)*(groundAt(Math.floor(P.p.x),Math.floor(P.p.z))>P.p.y+2?.35:1));
  // 淋雨會把身上的火澆熄
  if(rainAmt>.5&&!snowy&&P.fire>0&&groundAt(Math.floor(P.p.x),Math.floor(P.p.z))<=P.p.y+1)P.fire=0;
  // 雷雨：閃電
  flash=Math.max(0,flash-dt*3);
  if(weather===2&&rainAmt>.6&&!inNether(P.p.x)&&!inVoid(P.p.x)){boltT-=dt;if(boltT<=0){boltT=6+Math.random()*18;lightning()}}}
const boltMat=new THREE.LineBasicMaterial({color:0xeef4ff});let bolt=null;
/* 避雷針：落雷點附近 28 格內有避雷針，閃電會改劈到針尖上 */
function rodNear(x,z){let best=null,bd=28*28;const cx0=x>>4,cz0=z>>4;
  for(let cx=cx0-2;cx<=cx0+2;cx++)for(let cz=cz0-2;cz<=cz0+2;cz++){const e=edits.get(K(cx,cz));if(!e)continue;
    for(const[i,b]of e){if(b!==LROD)continue;const lx=i%CS,lz=Math.floor(i/CS)%CS,y=Math.floor(i/CSCS),wx=cx*CS+lx,wz=cz*CS+lz,d=(wx-x)**2+(wz-z)**2;
      if(d<bd&&getBlock(wx,y,wz)===LROD){bd=d;best=[wx,y,wz]}}}return best}
function lightning(tx,tz,own){
  const a=Math.random()*6.28,r=8+Math.random()*50;let x=tx??Math.floor(P.p.x+Math.sin(a)*r),z=tz??Math.floor(P.p.z+Math.cos(a)*r),g=groundAt(x,z);if(!g)return;
  const rod=own?null:rodNear(x,z);if(rod){x=rod[0];z=rod[2];g=rod[1]+1;burst(x,rod[1]+.9,z,LROD,10,.8);if(Math.hypot(x-P.p.x,z-P.p.z)<40)achieve('rod')}
  const pts=[];let px=x+.5,pz=z+.5;for(let y=g+70;y>g;y-=4){pts.push(new THREE.Vector3(px,y,pz));px+=(Math.random()-.5)*2.2;pz+=(Math.random()-.5)*2.2}pts.push(new THREE.Vector3(x+.5,g,z+.5));
  if(bolt){scene.remove(bolt);bolt.geometry.dispose()}bolt=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),boltMat);scene.add(bolt);
  setTimeout(()=>{if(bolt){scene.remove(bolt);bolt.geometry.dispose();bolt=null}},220);
  flash=1;const dist=Math.hypot(x+.5-P.p.x,z+.5-P.p.z);setTimeout(()=>thunder(dist),Math.min(2500,dist*25));
  if(!own&&dist<(rod?1.2:3.5)&&Math.abs(g-P.p.y)<4)damage(6,'被閃電劈中了');
  let hit=0;for(const m of mobs)if(!m.dead&&!(own&&(m.tame||m.owned))&&Math.hypot(m.p.x-x-.5,m.p.z-z-.5)<(rod?1.2:own?3.5:3)&&Math.abs(m.p.y-g)<(own?6:4)){hurtMob(m,own?elemStorm(m,own):8,null);hit++}
  if(own&&hit>=3)achieve('storm3');
  burst(x,g,z,FURNACE_LIT,12,1.5)}
function thunder(dist){if(!ac)return;try{noiseHit(2.8,dist<20?400:180,dist<20?.7:.4,1.2);noiseHit(1.2,90,.5,1)}catch(e){}}
let rainNode=null,rainGain=null;
function rainSound(v){if(!ac)return;
  if(!rainNode){if(v<=0)return;try{const n=ac.sampleRate*2,buf=ac.createBuffer(1,n,ac.sampleRate),d=buf.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
    rainNode=ac.createBufferSource();rainNode.buffer=buf;rainNode.loop=true;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=1400;
    rainGain=ac.createGain();rainGain.gain.value=0;rainNode.connect(f).connect(rainGain).connect(outNode());rainNode.start()}catch(e){return}}
  rainGain.gain.value=v*.06}

/* ---------- 釣魚 ---------- */
let bob=null;
const bobMat1=new THREE.MeshLambertMaterial({color:0xd02020}),bobMat2=new THREE.MeshLambertMaterial({color:0xf4f4f4}),lineMat=new THREE.LineBasicMaterial({color:0x202020});
function castRod(){
  camera.getWorldDirection(rdir);const g=new THREE.Group(),a=new THREE.Mesh(new THREE.BoxGeometry(.14,.08,.14),bobMat1),b=new THREE.Mesh(new THREE.BoxGeometry(.14,.08,.14),bobMat2);
  a.position.y=.04;b.position.y=-.04;g.add(a,b);scene.add(g);
  const ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]),lineMat);ln.frustumCulled=false;scene.add(ln);
  bob={p:camera.position.clone().addScaledVector(rdir,.6),v:rdir.clone().multiplyScalar(13).add(new THREE.Vector3(0,2.5,0)),m:g,ln,wet:false,stuck:false,biteT:0,bite:0};
  snd('bow');swing()}
function removeBob(){if(!bob)return;scene.remove(bob.m);scene.remove(bob.ln);bob.ln.geometry.dispose();bob=null}
const FISHLOOT=[[FISH,.72],[STRING,.08],[STICK,.06],[ROTTEN,.05],[EMERALD,.04],[BOW,.025],[DIAMOND,.015],[IINGOT,.02]];
function reelIn(){
  if(!bob)return;
  if(bob.bite>0){let r=Math.random(),id=FISH;for(const[i,p]of FISHLOOT){if(r<p){id=i;break}r-=p}if(inMagic(bob.p.x))id=magicCatch();else if(id===FISH)id=pickFish(fishCtx(bob.p));
    const lk=enchOf(inv[slot],'luck');if(lk&&Math.random()<lk*.07)id=[EMERALD,DIAMOND,IINGOT,GINGOT][Math.random()*4|0];spawnXP(bob.p.x,bob.p.y+.5,bob.p.z,1+Math.random()*3);
    const d=new THREE.Vector3(P.p.x-bob.p.x,P.p.y+1.2-bob.p.y,P.p.z-bob.p.z);
    spawnItem(id,1,bob.p.x,bob.p.y+.3,bob.p.z,d.x*1.1,d.y*1.1+4,d.z*1.1,id===BOW?IT[BOW].dur:undefined);
    if(FISHY.has(id)){achieve('fish');ST.fishN=(ST.fishN||0)+1}fishCaught(id);snd('pop');if(survival())wearTool()}
  removeBob();swing()}
function tickFishing(dt){
  if(!bob)return;const s=inv[slot];
  if(dead||!s||s.id!==FROD||bob.p.distanceTo(P.p)>32){removeBob();return}
  const p=bob.p,b=getBlock(Math.floor(p.x),Math.floor(p.y),Math.floor(p.z));
  if(b===WATER){bob.wet=true;let top=Math.floor(p.y);while(getBlock(Math.floor(p.x),top+1,Math.floor(p.z))===WATER)top++;
    bob.v.multiplyScalar(Math.max(0,1-dt*4));bob.v.y+=((top+.9)-p.y)*dt*30;
    if(!bob.biteT&&!bob.bite)bob.biteT=(5+Math.random()*20)*(rainAmt>.5?.6:1)*(1-enchOf(inv[slot],'lure')*.2);
    if(bob.bite>0){bob.bite-=dt;if(bob.bite<=0){bob.biteT=(5+Math.random()*20)*(rainAmt>.5?.6:1)*(1-enchOf(inv[slot],'lure')*.2)}}
    else{bob.biteT-=dt;if(bob.biteT<=0){bob.biteT=0;bob.bite=touchMode?1.5:1.1;snd('splash');buzz(40);toast(touchMode?'❗ 上鉤了，點一下收線！':'❗ 上鉤了，按右鍵收線！');burst(p.x-.5,p.y-.3,p.z-.5,WATER,10,1.2)}}}
  else if(b===LAVA){removeBob();return}
  else if(!bob.stuck){bob.v.y-=20*dt;bob.v.multiplyScalar(1-dt*.4)}
  if(!bob.stuck){const n=p.clone().addScaledVector(bob.v,dt);if(SOLID[getBlock(Math.floor(n.x),Math.floor(n.y),Math.floor(n.z))]){bob.stuck=true;bob.v.set(0,0,0)}else p.copy(n)}
  bob.m.position.set(p.x,p.y-(bob.bite>0?.25:0)+(bob.wet?Math.sin(performance.now()/400)*.03:0),p.z);
  // 釣線從畫面右下（手的位置）連到浮標
  camera.getWorldDirection(rdir);const right=new THREE.Vector3(-rdir.z,0,rdir.x).normalize(),tip=camera.position.clone().addScaledVector(rdir,.9).addScaledVector(right,.45).add(new THREE.Vector3(0,.15,0));
  const pa=bob.ln.geometry.attributes.position;pa.setXYZ(0,tip.x,tip.y,tip.z);pa.setXYZ(1,p.x,p.y+.05,p.z);pa.needsUpdate=true}
