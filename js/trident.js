'use strict';
/* 三叉戟：右鍵擲出，命中生物或牆壁後會自己飛回手上；近戰也很痛。只能在海底遺跡找到 */
const tridents=[];
const tridentMat=new THREE.MeshLambertMaterial({color:0x5ac8c0}),tridentDark=new THREE.MeshLambertMaterial({color:0x2a6a70});
function tridentMesh(){const g=new THREE.Group();const b=(w,h,d,x,y,z,m)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);q.position.set(x,y,z);g.add(q)};
  b(.06,.06,1.3,0,0,-.1,tridentDark);b(.3,.06,.06,0,0,.55,tridentMat);for(const x of[-.13,0,.13])b(.05,.05,.3,x,0,.72,tridentMat);scene.add(g);return g}
let tridentCool=0;
function throwTrident(){if(tridentCool>0)return;const s=inv[slot];if(!s||s.id!==TRIDENT)return;tridentCool=.5;
  const d=new THREE.Vector3();camera.getWorldDirection(d);const p=camera.position.clone().addScaledVector(d,.6);
  if(survival()){s.d=(s.d==null?IT[TRIDENT].dur:s.d)-1;if(s.d<=0){inv[slot]=null;snd('tool');toast('三叉戟壞掉了');refreshHUD();return}}
  inv[slot]=null;refreshHUD();const m=tridentMesh();m.position.copy(p);tridents.push({p,v:d.multiplyScalar(30),m,s,ret:false,age:0,slot});swing();snd('bow')}
function tickTridents(dt){tridentCool=Math.max(0,tridentCool-dt);
  for(let i=tridents.length-1;i>=0;i--){const t=tridents[i];t.age+=dt;
    if(t.ret||t.age>6){t.ret=true;const tgt=P.p.clone().setY(P.p.y+1.2),to=tgt.sub(t.p),l=to.length();
      if(l<1.2||dead){if(!inv[t.slot])inv[t.slot]=t.s;else if(addItem(t.s.id,1,t.s.d,t.s.e)>0)spawnItem(t.s.id,1,P.p.x,P.p.y+1,P.p.z,undefined,undefined,undefined,t.s.d);
        scene.remove(t.m);tridents.splice(i,1);snd('pop');refreshHUD();continue}
      t.v.copy(to.multiplyScalar(Math.min(28,6+t.age*10)/l));t.p.addScaledVector(t.v,dt)}
    else{t.v.y-=14*dt;const steps=Math.ceil(t.v.length()*dt/.25);
      for(let k=0;k<steps&&!t.ret;k++){t.p.addScaledVector(t.v,dt/steps);
        if(SOLID[getBlock(Math.floor(t.p.x),Math.floor(t.p.y),Math.floor(t.p.z))]){t.ret=true;snd('dig');t.age=Math.max(t.age,.3);break}
        for(const mb of mobs){if(mb.dead)continue;const hw=mb.D.w/2+.15;
          if(Math.abs(t.p.x-mb.p.x)<hw&&Math.abs(t.p.z-mb.p.z)<hw&&t.p.y>mb.p.y-.1&&t.p.y<mb.p.y+mb.D.h+.1){
            hurtMob(mb,survival()?9:999,{x:t.p.x-t.v.x,z:t.p.z-t.v.z,arrow:true});t.ret=true;achieve('trident');break}}}}
    t.m.position.copy(t.p);t.m.lookAt(t.p.x+t.v.x,t.p.y+t.v.y,t.p.z+t.v.z)}}
function clearTridents(){for(const t of tridents){scene.remove(t.m);if(!inv[t.slot])inv[t.slot]=t.s}tridents.length=0}
