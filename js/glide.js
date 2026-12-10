'use strict';
/* 滑翔翼：穿在胸甲欄，空中再按一次跳躍展開；低頭俯衝加速、抬頭減速。煙火：發射彩色煙火，滑翔時使用可以往前衝 */
const rockets=[];let glideWear=0;
function canGlide(){return armor[1]&&armor[1].id===GLIDER}
function startGlide(){if(P.gliding||P.ground||P.fly||P.water||P.riding||!canGlide())return false;P.gliding=true;P.glSpeed=Math.max(6,Math.hypot(P.v.x,P.v.y,P.v.z));snd('glide');achieve('glide');return true}
// 在 physics() 之前呼叫；回傳 true 表示這一幀由滑翔接管移動
function glidePhysics(dt){
  if(!P.gliding)return false;
  if(P.ground||P.water||P.fly||P.riding||!canGlide()||dead){P.gliding=false;return false}
  const cp=Math.cos(P.pitch),lx=-Math.sin(P.yaw)*cp,ly=Math.sin(P.pitch),lz=-Math.cos(P.yaw)*cp;
  let sp=P.glSpeed;sp+=(-ly*22-1.6)*dt;if(P.boost>0){P.boost-=dt;sp+=26*dt;glowBurst(P.p.x,P.p.y+.4,P.p.z,0xffb050,2,1.5)}
  sp=clamp(sp,3,P.boost>0?32:26);P.glSpeed=sp;
  const tvx=lx*sp,tvz=lz*sp,tvy=ly*sp-2.2+(sp<6?-(6-sp)*1.5:0),k=Math.min(1,dt*4);
  P.v.x+=(tvx-P.v.x)*k;P.v.z+=(tvz-P.v.z)*k;P.v.y+=(tvy-P.v.y)*k;
  const ox=P.v.x,oz=P.v.z,n=Math.ceil(Math.max(Math.abs(P.v.x),Math.abs(P.v.y),Math.abs(P.v.z))*dt/.35)||1,s=dt/n;
  let hitH=false;for(let i=0;i<n;i++){if(collideMove(P.p,.3,1.8,0,P.v.x*s,null)){hitH=true;P.v.x=0}if(collideMove(P.p,.3,1.8,1,P.v.y*s,()=>{P.ground=true})){P.v.y=0}if(collideMove(P.p,.3,1.8,2,P.v.z*s,null)){hitH=true;P.v.z=0}}
  const hs=Math.hypot(ox,oz);if(hitH&&hs>11){damage(Math.floor((hs-10)/2.2),'滑翔時撞上牆');P.glSpeed=2}
  P.fallY=P.p.y;
  if(survival()){glideWear+=dt;if(glideWear>=1){glideWear=0;const a=armor[1];if(a&&!unbSave(a)){a.d--;if(a.d<=0){armor[1]=null;snd('tool');toast('滑翔翼壞掉了');P.gliding=false}}}}
  if(P.ground){P.gliding=false}
  return true}
/* 煙火 */
const FWCOL=[0xff4050,0xffd040,0x50a0ff,0x60f070,0xff80d0,0x80ffff,0xffffff,0xff9030];
function useRocket(h){
  if(P.gliding){P.boost=1.6;snd('rocket');useSelected(1);return true}
  if(!h)return false;const x=h.x+h.n[0]+.5,y=h.y+h.n[1]+.1,z=h.z+h.n[2]+.5;
  const m=new THREE.Mesh(new THREE.BoxGeometry(.12,.4,.12),new THREE.MeshBasicMaterial({color:0xd04030}));m.position.set(x,y,z);scene.add(m);
  rockets.push({p:new THREE.Vector3(x,y,z),v:new THREE.Vector3((Math.random()-.5)*1.5,14+Math.random()*4,(Math.random()-.5)*1.5),t:1.1+Math.random()*.5,m,c:[FWCOL[Math.random()*8|0],FWCOL[Math.random()*8|0]]});
  snd('rocket');useSelected(1);return true}
function tickRockets(dt){
  for(let i=rockets.length-1;i>=0;i--){const r=rockets[i];r.t-=dt;r.p.addScaledVector(r.v,dt);r.v.y-=4*dt;r.m.position.copy(r.p);
    if(Math.random()<.8)glowBurst(r.p.x,r.p.y-.25,r.p.z,0xffb050,1,.8);
    if(r.t<=0||SOLID[getBlock(Math.floor(r.p.x),Math.floor(r.p.y),Math.floor(r.p.z))]){scene.remove(r.m);r.m.geometry.dispose();rockets.splice(i,1);
      glowBurst(r.p.x,r.p.y,r.p.z,r.c[0],60,9);glowBurst(r.p.x,r.p.y,r.p.z,r.c[1],30,5);snd('pop');noiseHitSafe();achieve('firework')}}}
