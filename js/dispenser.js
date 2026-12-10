'use strict';
/* 發射器：像木桶一樣可以放東西；每次通電（訊號由無到有）就從正面射出一樣東西——箭會射出去、水桶或岩漿桶會倒出來、空桶會把前面的水舀起來，其他東西直接吐出來 */
const DISPOWN={disp:true,D:{dmg:4,why:'被發射器射中了'}};
function dispUpdate(x,y,z){const k='d'+MK(x,y,z),on=powered(x,y,z),was=!!pwrMem.get(k);if(on===was)return;pwrMem.set(k,on);if(on)dispFire(x,y,z)}
function dispFire(x,y,z){const c=getChest(MK(x,y,z)),idx=c.s.map((s,i)=>s?i:-1).filter(i=>i>=0);if(!idx.length){snd('click');return}
  const i=idx[Math.random()*idx.length|0],s=c.s[i],m=meta.get(MK(x,y,z)),[dx,dy,dz]=FD[m==null?5:m].n,fx=x+dx,fy=y+dy,fz=z+dz,fb=getBlock(fx,fy,fz),take=()=>{s.n--;if(s.n<=0)c.s[i]=null};
  if(s.id===ARROW){take();shootArrow(new THREE.Vector3(x+.5+dx*.75,y+.5+dy*.75,z+.5+dz*.75),new THREE.Vector3(dx,dy+.08,dz),26,DISPOWN);achieve('disp')}
  else if((s.id===WBUCKET||s.id===LBUCKET)&&(fb===AIR||isPlant(fb))){if(isPlant(fb))plants.delete(MK(fx,fy,fz));pourLiquid(fx,fy,fz,s.id===LBUCKET?LAVA:WATER);c.s[i]={id:BUCKET,n:1};snd('splash')}
  else if(s.id===BUCKET&&isLiq(fb)){setBlock(fx,fy,fz,AIR);flowDist.delete(MK(fx,fy,fz));waterCheck(fx,fy,fz);take();const full={id:fb===LAVA?LBUCKET:WBUCKET,n:1};const j=c.s.findIndex(q=>!q);if(j>=0)c.s[j]=full;else spawnItem(full.id,1,fx+.5,fy+.5,fz+.5);snd('splash')}
  else{if(SOLID[fb]){snd('click');return}const id=s.id,d=s.d,e=s.e;take();spawnItem(id,1,fx+.5,fy+.3,fz+.5,dx*5,dy*5+1.5,dz*5,d,e);snd('pop')}
  glowBurst(fx+.5,fy+.5,fz+.5,0x999999,4,1);dirtySave=true;if(curChest===c)renderInv()}
