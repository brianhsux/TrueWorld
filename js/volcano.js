'use strict';
/* 火山：很少見的巨大圓錐山，山頂火山口積滿岩漿，山坡上有幾道岩漿流；每隔一陣子會轟隆隆噴發，丟出燃燒的熔岩彈 */
const VR=24,VREG=14;
const vMemo=new Map();
function volcanoAt(rx,rz){const k=rx+','+rz;if(vMemo.has(k))return vMemo.get(k);const v=volcanoAt0(rx,rz);if(vMemo.size>400)vMemo.clear();vMemo.set(k,v);return v}
function volcanoAt0(rx,rz){if(hash(rx,301,rz)>=.28)return null;const cx=rx*VREG+2+Math.floor(hash(rx,302,rz)*(VREG-4)),cz=rz*VREG+2+Math.floor(hash(rx,303,rz)*(VREG-4)),x=cx*CS+8,z=cz*CS+8;
  if(inNether(x)||inVoid(x))return null;const c=column(x,z);if(c.h<=SEA+2||c.bio==='swamp'||c.bio==='beach'||c.h+34>=H-2)return null;
  for(const[a,b]of[[12,0],[-12,0],[0,12],[0,-12]])if(column(x+a,z+b).h<=SEA)return null;
  return{x,z,y:c.h,top:c.h+30,seed:hash(rx,304,rz)}}
function volcanoesNear(x,z,pad){const r=[],rx0=Math.floor(Math.floor(x/CS)/VREG),rz0=Math.floor(Math.floor(z/CS)/VREG);
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const v=volcanoAt(rx0+a,rz0+b);if(v&&Math.hypot(v.x-x,v.z-z)<VR+pad)r.push(v)}return r}
function volcano(ch){const X0=ch.cx*CS,Z0=ch.cz*CS,vs=volcanoesNear(X0+8,Z0+8,14);if(!vs.length)return;const d=ch.data,S=(x,y,z,b)=>{if(y>0&&y<H)d[x+z*CS+y*CSCS]=b};
  for(const v of vs){const ang=[0,1,2].map(i=>v.seed*6.28+i*2.09);
    for(let x=0;x<CS;x++)for(let z=0;z<CS;z++){const wx=X0+x,wz=Z0+z,r=Math.hypot(wx-v.x,wz-v.z);if(r>=VR)continue;
      const g=column(wx,wz).h,h=Math.round(v.y+(v.top-v.y)*Math.pow(1-r/VR,1.15)+(hash(wx,305,wz)-.5)*1.2);
      if(h<g-1)continue;
      const crater=r<4.5,rim=r<6;
      for(let y=Math.min(g,h)-3;y<=h;y++){const n=hash(wx,y,wz);S(x,y,z,y>=h-1&&rim?(n<.5?OBSIDIAN:COBBLE):n<.12?COBBLE:n<.16?COAL:STONE)}
      for(let y=h+1;y<=h+14&&y<H;y++)S(x,y,z,AIR);
      if(crater){const fl=v.top-5;for(let y=fl;y<=h+1;y++)S(x,y,z,y<=v.top-3?LAVA:AIR)}
      else{const a=Math.atan2(wz-v.z,wx-v.x);for(const q of ang){let dd=Math.abs(((a-q+Math.PI*3)%(Math.PI*2))-Math.PI);if(dd*r<.8&&r<VR*.7){S(x,h,z,LAVA);S(x,h-1,z,OBSIDIAN)}}}}}}
/* 噴發 */
const bombs=[],bombGeo=new THREE.BoxGeometry(.4,.4,.4),bombMat=new THREE.MeshBasicMaterial({color:0xff7a20});
let vErT=30,vSmoke=0;
function tickVolcano(dt){
  for(let i=bombs.length-1;i>=0;i--){const b=bombs[i];b.v.y-=18*dt;b.m.position.addScaledVector(b.v,dt);b.m.rotation.x+=dt*5;const p=b.m.position;
    if(Math.random()<dt*20)glowBurst(p.x,p.y,p.z,0xff9030,1,.6);
    if(SOLID[getBlock(Math.floor(p.x),Math.floor(p.y),Math.floor(p.z))]||p.y<0){glowBurst(p.x,p.y+.5,p.z,0xff5010,10,3);
      if(p.distanceTo(P.p)<2.2&&!dead&&survival()){damage(4,'被火山的熔岩彈砸中');P.fire=Math.max(P.fire||0,4)}
      if(p.distanceTo(P.p)<16)snd('break');scene.remove(b.m);bombs.splice(i,1)}}
  if(inNether(P.p.x)||inVoid(P.p.x))return;
  const vs=volcanoesNear(P.p.x,P.p.z,110);if(!vs.length)return;const v=vs[0],dist=Math.hypot(v.x-P.p.x,v.z-P.p.z);
  vSmoke-=dt;if(vSmoke<=0){vSmoke=.25;glowBurst(v.x+(Math.random()-.5)*4,v.top+2,v.z+(Math.random()-.5)*4,0x5a5550,2,1.2)}
  vErT-=dt;if(vErT>0)return;vErT=50+Math.random()*60;
  const n=8+(Math.random()*8|0);for(let i=0;i<n;i++){const m=new THREE.Mesh(bombGeo,bombMat);m.position.set(v.x+(Math.random()-.5)*3,v.top+1,v.z+(Math.random()-.5)*3);scene.add(m);
    const a=Math.random()*6.28,s=4+Math.random()*9;bombs.push({m,v:new THREE.Vector3(Math.cos(a)*s,16+Math.random()*10,Math.sin(a)*s)})}
  glowBurst(v.x,v.top+2,v.z,0xff6020,30,6);
  if(dist<90){camShake=Math.max(camShake,.9*(1-dist/90)+.15);if(ac)try{tone(55,30,2.2,'sawtooth',.18*(1-dist/90)+.03);tone(80,40,1.8,'square',.06)}catch(e){}
    toast('🌋 火山噴發了！');if(dist<40)achieve('volcano')}}
