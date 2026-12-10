'use strict';
/* 女巫小屋：沼澤裡架高在木樁上的小木屋，裡面有煉藥鍋、釀造台和一箱藥材。住在這裡的女巫會跟你保持距離，丟出會濺開的毒藥水 */
const hutKeys=new Set(),hutT=new Map();
const HUTLOOT=[[PO_HEAL,1,2,.5],[PO_NIGHT,1,1,.4],[PO_SPEED,1,1,.4],[PO_BREATH,1,1,.3],[GLOWDUST,2,6,.6],[SUGAR,2,6,.6],[BOTTLE,2,5,.7],[MUSH_R,1,4,.5],[SLIMEBALL,1,3,.4]];
function hutChunk(cx,cz){if(inNether(cx*CS)||inVoid(cx*CS))return null;const rx=Math.floor(cx/6),rz=Math.floor(cz/6);if(hash(rx,701,rz)>=.55)return null;
  if(cx!==rx*6+1+Math.floor(hash(rx,702,rz)*4)||cz!==rz*6+1+Math.floor(hash(rx,703,rz)*4))return null;
  const c=column(cx*16+8,cz*16+8);if(c.bio!=='swamp')return null;let mx=0;for(const[a,b]of[[4,5],[12,5],[4,11],[12,11],[8,8]])mx=Math.max(mx,column(cx*16+a,cz*16+b).h,SEA);return mx+3}
function witchHut(ch){const F=hutChunk(ch.cx,ch.cz);if(F==null)return;const d=ch.data,S=(x,y,z,b)=>{if(x>=0&&x<CS&&z>=0&&z<CS&&y>0&&y<H)d[x+z*CS+y*CSCS]=b};const X0=ch.cx*CS,Z0=ch.cz*CS;
  for(const[x,z]of[[4,5],[12,5],[4,11],[12,11]])for(let y=column(X0+x,Z0+z).h-2;y<F;y++)S(x,y,z,LOG);
  for(let x=4;x<=12;x++)for(let z=5;z<=11;z++){S(x,F,z,PLANKS);const edge=x===5||x===11||z===6||z===10,inner=x>=5&&x<=11&&z>=6&&z<=10;
    for(let y=F+1;y<=F+3;y++)S(x,y,z,inner?(edge?((x===5||x===11)&&(z===6||z===10)?LOG:PLANKS):AIR):AIR);
    S(x,F+4,z,SLAB_P)}
  // 門口（南）與窗戶
  S(8,F+1,10,AIR);S(8,F+2,10,AIR);S(5,F+2,8,GLASS);S(11,F+2,8,GLASS);S(8,F+2,6,GLASS);
  for(let z=11;z<=11;z++)S(8,F,z,PLANKS);
  S(6,F+1,7,CAUL);meta.set(MK(X0+6,F+1,Z0+7),3);S(10,F+1,7,BREW);S(6,F+1,9,CRAFT);S(10,F+1,9,CHEST);const k=MK(X0+10,F+1,Z0+9);hutKeys.add(k);if(!meta.has(k))meta.set(k,4);
  S(7,F+3,8,LANTERN)}
function fillHut(c){for(const[id,a,b,p]of HUTLOOT)if(Math.random()<p){let i;do i=Math.random()*27|0;while(c.s[i]);c.s[i]={id,n:a+Math.floor(Math.random()*(b-a+1))}}achieve('hut')}
/* 毒藥水投擲物 */
const potsF=[],potGeo=new THREE.BoxGeometry(.22,.3,.22),potMat=new THREE.MeshLambertMaterial({color:0x5a8a2a,emissive:0x203010});
function throwPotion(mb,dx,dy,dz,dist){const m=new THREE.Mesh(potGeo,potMat);m.position.set(mb.p.x,mb.p.y+1.6,mb.p.z);scene.add(m);const T=Math.max(.6,dist/9);
  potsF.push({m,v:new THREE.Vector3(dx/T,(dy+.8)/T+9*T,dz/T)});if(ac)try{tone(500,800,.2,'triangle',.05)}catch(e){}}
function tickWitch(dt){
  for(let i=potsF.length-1;i>=0;i--){const q=potsF[i],p=q.m.position;q.v.y-=18*dt;p.addScaledVector(q.v,dt);q.m.rotation.x+=dt*8;
    const nearP=Math.hypot(p.x-P.p.x,p.y-P.p.y-.9,p.z-P.p.z)<1.2;
    if(nearP||SOLID[getBlock(Math.floor(p.x),Math.floor(p.y),Math.floor(p.z))]||p.y<0){const sn=q.kind==='snow';glowBurst(p.x,p.y+.3,p.z,sn?0xffffff:0x7ac040,sn?20:14,2.5);snd(sn?'dig':'break');
      if(Math.hypot(p.x-P.p.x,p.y-P.p.y-.9,p.z-P.p.z)<(sn?1.8:2.4)&&survival()&&!dead){if(sn){damage(armorHit(3),'被雪怪的雪球砸中了');const l=Math.hypot(q.v.x,q.v.z)||1;P.v.x+=q.v.x/l*9;P.v.z+=q.v.z/l*9;P.v.y=Math.max(P.v.y,5);achieve('yeti')}else{damage(2,'被女巫的毒藥水潑到了');poisonP(5)}}scene.remove(q.m);potsF.splice(i,1)}}
  // 小屋附近沒有女巫就生一隻（每座小屋最多每 5 分鐘一次）
  const pcx=Math.floor(P.p.x)>>4,pcz=Math.floor(P.p.z)>>4;
  for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++){const cx=pcx+dx,cz=pcz+dz,F=hutChunk(cx,cz);if(F==null)continue;const key=cx+','+cz;if((hutT.get(key)||0)>performance.now())continue;
    const hx=cx*16+8.5,hz=cz*16+8.5;if(mobs.some(m=>m.type==='witch'&&!m.dead&&Math.hypot(m.p.x-hx,m.p.z-hz)<24))continue;if(!survival())continue;
    hutT.set(key,performance.now()+300000);const w=spawnMob('witch',hx,F+1.05,hz);w.post=1}}
