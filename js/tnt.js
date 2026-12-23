'use strict';
/* 炸藥桶：打火器點燃，約 3 秒後爆炸，會連鎖引爆附近的炸藥桶 */
const lit=[];
const BLAST_SAFE=new Set([BEDROCK,OBSIDIAN,PORTAL,WATER,LAVA,CHEST,FURNACE,FURNACE_LIT,DOOR,DOOR_TOP,SPAWNER,BARREL,DISP,TROUGH,AUTOC,MILLB,STALL,KEYPAD,CANNON,GIFTB]);
function igniteTNT(x,y,z,fuse=3){
  setBlock(x,y,z,AIR);const m=new THREE.Mesh(blockGeo(TNT),entMat);m.scale.setScalar(1/.26);m.position.set(x+.5,y+.5,z+.5);scene.add(m);
  lit.push({x:x+.5,y,z:z+.5,v:0,fuse,m});snd('fuse')}
function tickTNT(dt){
  for(let i=lit.length-1;i>=0;i--){const t=lit[i];t.fuse-=dt;
    // 會往下掉
    t.v=Math.max(t.v-24*dt,-30);const ny=t.y+t.v*dt;if(SOLID[getBlock(Math.floor(t.x),Math.floor(ny),Math.floor(t.z))]){t.v=0;t.y=Math.floor(ny)+1}else t.y=ny;
    const blink=(t.fuse*(t.fuse<1?8:3))%1<.5;t.m.position.set(t.x,t.y+.5,t.z);t.m.scale.setScalar((1/.26)*(1+(t.fuse<.4?(.4-t.fuse)*.5:0)));t.m.visible=blink||t.fuse>2.6;
    if(t.fuse<=0){scene.remove(t.m);lit.splice(i,1);explode(t.x,t.y+.5,t.z,3.6)}}}
function clearTNT(){while(lit.length){scene.remove(lit[0].m);lit.shift()}}
function explode(cx,cy,cz,r){
  const wet=getBlock(Math.floor(cx),Math.floor(cy),Math.floor(cz))===WATER,gone=[];
  if(!wet)batch(()=>{const R=Math.ceil(r);
    for(let dy=-R;dy<=R;dy++)for(let dz=-R;dz<=R;dz++)for(let dx=-R;dx<=R;dx++){
      const x=Math.floor(cx)+dx,y=Math.floor(cy)+dy,z=Math.floor(cz)+dz;if(y<1||y>=H)continue;
      const d=Math.hypot(dx,dy,dz)+Math.random()*.9;if(d>r)continue;const b=getBlock(x,y,z);if(b===AIR||BLAST_SAFE.has(b))continue;
      if(b===TNT){igniteTNT(x,y,z,.4+Math.random()*.6);continue}
      const k=MK(x,y,z);plants.delete(k);meta.delete(k);setBlock(x,y,z,AIR);gone.push([x,y,z]);
      if(survival()&&Math.random()<.3)for(const[id,n]of drops(b))spawnItem(id,n,x+.5,y+.5,z+.5)}});
  for(const[x,y,z]of gone){waterCheck(x,y,z);checkFall(x,y+1,z)}
  // 粒子、聲音
  for(let k=0;k<6;k++)burst(cx-.5+(Math.random()-.5)*r,cy-.5+(Math.random()-.5)*r,cz-.5+(Math.random()-.5)*r,k%2?SNOW:ASH,14,2.4);
  snd('boom');
  // 傷害與擊退
  const from=new THREE.Vector3(cx,cy,cz),R2=r*2;
  const pd=Math.hypot(P.p.x-cx,P.p.y+.9-cy,P.p.z-cz);
  if(pd<R2){const f=1-pd/R2,dmg=Math.round(f*f*r*6);if(survival())damage(armorHit(dmg),'被炸飛了');
    const l=pd||1;P.v.x+=(P.p.x-cx)/l*f*14;P.v.z+=(P.p.z-cz)/l*f*14;P.v.y+=f*9;camShake=Math.max(camShake,f*1.2)}
  else if(pd<40)camShake=Math.max(camShake,.4*(1-pd/40));
  for(const m of mobs){if(m.dead)continue;const d=m.p.distanceTo(from);if(d<R2){const f=1-d/R2;hurtMob(m,Math.round(f*f*r*6),from)}}
  for(const c of[...carts,...boats])if(Math.hypot(c.px-cx,c.py-cy,c.pz-cz)<r)removeCart(c,true);
  achieve('boom')}

/* 骨粉：讓作物、樹苗、甘蔗立刻長大，在草地上長出花草 */
function boneMeal(h){
  const{x,y,z,b}=h;let ok=false;
  if(b===MUSH_R||b===MUSH_B){if(Math.random()<.4)growShroom(x,y,z,b);ok=true}
  else if(FLOWERS.has(b))ok=brdMeal(x,y,z);
  else if(b===SAPLING){if(Math.random()<.45){if(growTree(x,y,z)){plants.delete(MK(x,y,z));ok=true}}else ok=true}
  else if(isCrop(b)&&!cropRipe(b)){const top=cropBase(b)+3;setBlock(x,y,z,Math.min(top,b+1+(Math.random()*2|0)));ok=true}
  else if(b===CANE){let t=y;while(getBlock(x,t+1,z)===CANE)t++;let n=1;while(getBlock(x,y-n,z)===CANE)n++;if(getBlock(x,t+1,z)===AIR&&t-y+n<3){setBlock(x,t+1,z,CANE);ok=true}}
  else if(b===GRASS){batch(()=>{for(let k=0;k<14;k++){const ax=x+(Math.random()*7|0)-3,az=z+(Math.random()*7|0)-3;
      for(let ay=y+2;ay>=y-2;ay--)if(getBlock(ax,ay,az)===GRASS&&getBlock(ax,ay+1,az)===AIR){const r=Math.random();setBlock(ax,ay+1,az,r<.75?TALLGRASS:r<.84?FLOWER_R:r<.92?FLOWER_Y:FLOWER_B);break}}});ok=true}
  if(ok){burst(x,y+.6,z,LEAVES,8,1.2);snd('place')}
  return ok}
