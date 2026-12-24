'use strict';
/* 船：放在水面上，坐上去用前後鍵划、視角轉向；在陸地上幾乎推不動 */
const boats=[];
function boatMesh(){const g=new THREE.Group(),m=new THREE.MeshLambertMaterial({color:0x9a6a3a}),d=new THREE.MeshLambertMaterial({color:0x6e4a26});
  const b=(w,h,dd,x,y,z,mm)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,dd),mm);q.position.set(x,y,z);g.add(q)};
  b(1.1,.08,1.7,0,.04,0,d);b(.08,.36,1.7,-.55,.22,0,m);b(.08,.36,1.7,.55,.22,0,m);b(1.18,.36,.08,0,.22,.85,m);b(1.18,.36,.08,0,.22,-.85,m);b(1.1,.06,.26,0,.3,-.2,d);
  scene.add(g);return g}
function spawnBoat(x,y,z,yaw=0){const c={boat:true,pos:new THREE.Vector3(x,y,z),yaw,vx:0,vz:0,vy:0,m:boatMesh()};c.px=x;c.py=y;c.pz=z;boats.push(c);placeBoat(c);dirtySave=true;return c}
function placeBoat(c){c.px=c.pos.x;c.py=c.pos.y;c.pz=c.pos.z;c.m.position.copy(c.pos);c.m.rotation.y=c.yaw}
function removeBoat(c,drop){if(P.riding===c)dismount();scene.remove(c.m);const i=boats.indexOf(c);if(i>=0)boats.splice(i,1);if(drop&&survival())spawnItem(c.drill?DRILL:c.bgy?BUGGY:c.pln?AIRPL:c.sub?SUB:c.balloon?BALLOON:c.sled?SLED:BOAT,1,c.px,c.py+.5,c.pz);dirtySave=true}
function clearBoats(){while(boats.length){scene.remove(boats[0].m);boats.shift()}}
const boatWater=(x,y,z)=>getBlock(Math.floor(x),Math.floor(y),Math.floor(z))===WATER;
function tickBoats(dt){
  for(const c of[...boats]){if(!loadedAt(Math.floor(c.pos.x),Math.floor(c.pos.z)))continue;if(c.balloon){tickBalloon(c,dt);continue}if(c.sled){tickSled(c,dt);continue}if(c.bgy){tickBgy(c,dt);continue}if(c.pln){tickPln(c,dt);continue}if(c.sub){tickSub(c,dt);continue}if(c.drill){tickDrill(c,dt);continue}
    const rider=P.riding===c,inW=boatWater(c.pos.x,c.pos.y+.15,c.pos.z),onW=inW||boatWater(c.pos.x,c.pos.y-.05,c.pos.z);
    if(rider){c.yaw+=(((P.yaw-c.yaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI)*Math.min(1,dt*3);
      const fw=(keys.KeyW?1:0)-(keys.KeyS?1:0)-joy.y;if(fw){const a=(onW?festNow()===1?13:9:1.2)*fw*dt;c.vx-=Math.sin(c.yaw)*a;c.vz-=Math.cos(c.yaw)*a}}
    // 浮力：水裡往上浮到水面，水面上停住，陸地上受重力
    if(inW)c.vy=Math.min(c.vy+14*dt,1.6);else if(onW){c.vy=Math.max(c.vy,0)*.5}else c.vy=Math.max(c.vy-24*dt,-30);
    const fr=onW?.9:5;c.vx*=Math.max(0,1-dt*fr);c.vz*=Math.max(0,1-dt*fr);const sp=Math.hypot(c.vx,c.vz),mx=onW?festNow()===1?9.5:7:2;if(sp>mx){c.vx*=mx/sp;c.vz*=mx/sp}
    let hitH=false;
    collideMove(c.pos,.5,.5,0,c.vx*dt,null)&&(hitH=true);collideMove(c.pos,.5,.5,2,c.vz*dt,null)&&(hitH=true);
    if(collideMove(c.pos,.5,.5,1,c.vy*dt,null))c.vy=0;
    if(hitH){c.vx*=.3;c.vz*=.3}
    placeBoat(c);if(sp>.05)dirtySave=true;
    if(rider){P.p.set(c.pos.x,c.pos.y-.2,c.pos.z);P.v.set(0,0,0);P.fallY=null;P.water=false}
    else if(!onW&&c.pos.y<1)removeBoat(c,false)}}
function boatRay(max){
  camera.getWorldDirection(rdir);const o=camera.position;let best=null;
  for(const c of boats){if(P.riding===c)continue;const e=c.drill?.95:c.bgy?.85:c.pln?1.1:.6,lo=[c.px-e,c.py,c.pz-e],hi=[c.px+e,c.py+(c.drill?1.4:c.bgy||c.pln?1.2:.5),c.pz+e];let t0=0,t1=max,ok=true;const O=[o.x,o.y,o.z],D=[rdir.x,rdir.y,rdir.z];
    for(let a=0;a<3;a++){if(Math.abs(D[a])<1e-9){if(O[a]<lo[a]||O[a]>hi[a]){ok=false;break}continue}let ta=(lo[a]-O[a])/D[a],tb=(hi[a]-O[a])/D[a];if(ta>tb)[ta,tb]=[tb,ta];t0=Math.max(t0,ta);t1=Math.min(t1,tb);if(t0>t1){ok=false;break}}
    if(ok&&(!best||t0<best.t))best={cart:c,t:t0}}
  return best}
/* 把船放到看著的水面（或地面）上 */
function placeBoatAt(h){
  let x=h.x+.5,z=h.z+.5,y;
  if(h.b===WATER){y=h.y+.9}else{const ax=h.x+h.n[0],ay=h.y+h.n[1],az=h.z+h.n[2];if(SOLID[getBlock(ax,ay,az)])return false;x=ax+.5;z=az+.5;y=ay+(getBlock(ax,ay,az)===WATER?.9:0)}
  spawnBoat(x,y,z,P.yaw);return true}

/* ---------- 設定：音量、背景音樂、視野角度 ---------- */
let volume=.8,musicVol=.5,baseFov=75,outG=null,musicT=6;
function outNode(){if(!outG){outG=ac.createGain();outG.gain.value=volume;outG.connect(ac.destination)}return outG}
// 簡單的生成式背景音樂：五聲音階的柔和琶音，夜晚和異界換成低音
const SCALE=[0,2,4,7,9,12,14,16,19];
function tickMusic(dt){
  if(!ac||musicVol<=0||ac.state!=='running')return;musicT-=dt;if(musicT>0)return;
  if(typeof magicPhrase==='function'&&inMagic(P.p.x)){musicT=9+Math.random()*14;magicPhrase();return}
  musicT=18+Math.random()*30;const neth=inNether(P.p.x),root=neth?110:daylight<.3?147:196,n=4+(Math.random()*4|0);
  let t=0;for(let i=0;i<n;i++){const f=root*Math.pow(2,SCALE[Math.random()*SCALE.length|0]/12);pad(f,t,neth?2.6:2.2);t+=.6+Math.random()*.9}}
function pad(f,delay,len){const t=ac.currentTime+delay,o=ac.createOscillator(),o2=ac.createOscillator(),g=ac.createGain(),fl=ac.createBiquadFilter();
  o.type='triangle';o2.type='sine';o.frequency.value=f;o2.frequency.value=f*2.003;fl.type='lowpass';fl.frequency.value=1400;
  const v=.05*musicVol;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.3);g.gain.exponentialRampToValueAtTime(.0005,t+len);
  o.connect(fl);o2.connect(fl);fl.connect(g).connect(outNode());o.start(t);o2.start(t);o.stop(t+len+.05);o2.stop(t+len+.05)}
function applySettings(){if(outG)outG.gain.value=volume;$('#vol').value=Math.round(volume*10);$('#mus').value=Math.round(musicVol*10);$('#fov').value=baseFov;$('#fovv').textContent=baseFov}
$('#vol').addEventListener('input',e=>{volume=e.target.value/10;if(outG)outG.gain.value=volume;dirtySave=true});
$('#mus').addEventListener('input',e=>{musicVol=e.target.value/10;musicT=Math.min(musicT,1);dirtySave=true});
$('#fov').addEventListener('input',e=>{baseFov=+e.target.value;$('#fovv').textContent=baseFov;dirtySave=true});
