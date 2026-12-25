'use strict';
/* 虛空外島：打倒虛空龍後，主島南邊會開出一道外島之門，通往漂浮的群島。
   島上有會發光的幽光花、星界礦和虛空泡泡，有些島立著虛空遺塔，塔頂寶箱可能放著星之翼。
   星界碎片可以做星界劍、星界鎬和星之翼；幽光果吃下去會瞬間移動一小段 */
const OGX=VX,OGZ=VZ+34,OAX=VX,OAZ=VZ+460,vtKeys=new Set();
/* 這個位置有多「厚」：0 以下沒有島 */
function outerAt(x,z){if(x>-40300||z>9000||z<-9000)return 0;const d=Math.hypot(x-VX,z-VZ);if(d<170)return 0;let v=N.c.n2(x/47+9,z/47)*.72+N.d.n2(x/18,z/18+5)*.28-.2;const a=Math.hypot(x-OAX,z-OAZ);if(a<26)v=Math.max(v,(1-a/26)*.6);return Math.min(v,.75)}
function outerTop(x,z){const a=clamp((Math.hypot(x-OAX,z-OAZ)-10)/24,0,1);return VTOP+Math.round(N.c.n2(x/130,z/130)*9*a)}
/* 門：3×3 黑曜石底座，兩根柱子夾著兩格高的傳送門 */
function gateBlocks(x,y,z){const L=[];for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++){L.push([x+a,y,z+c,Math.abs(a)===2||Math.abs(c)===2?VBRICK:OBSIDIAN]);for(let h=1;h<=5;h++)L.push([x+a,y+h,z+c,AIR])}
  for(let h=1;h<=3;h++)L.push([x-1,y+h,z,VBRICK],[x+1,y+h,z,VBRICK]);L.push([x,y+1,z,VPORTAL],[x,y+2,z,VPORTAL],[x,y+3,z,VBRICK],[x-1,y+4,z,VORE],[x+1,y+4,z,VORE]);return L}
const VTR=7,VTH=20;
function vtChunk(cx,cz){const X=cx*CS,Z=cz*CS;if(!inVoid(X)||Z>8900||Z<-9000)return null;const rx=Math.floor(cx/VTR),rz=Math.floor(cz/VTR);if(hash(rx,901,rz)>=.7)return null;
  if(cx!==rx*VTR+1+Math.floor(hash(rx,902,rz)*(VTR-2))||cz!==rz*VTR+1+Math.floor(hash(rx,903,rz)*(VTR-2)))return null;if(Math.hypot(X+7-OAX,Z+7-OAZ)<40)return null;
  let lo=99;for(const[a,b]of[[3,3],[11,3],[3,11],[11,11],[7,7]]){if(outerAt(X+a,Z+b)<.07)return null;lo=Math.min(lo,outerTop(X+a,Z+b))}return lo}
function outerFill(ch){const d=ch.data,X0=ch.cx*CS,Z0=ch.cz*CS;if(Z0>=10000)return;const S=(x,y,z,b)=>{if(x>=0&&x<CS&&z>=0&&z<CS&&y>0&&y<H)d[x+z*CS+y*CSCS]=b};
  for(let z=0;z<CS;z++)for(let x=0;x<CS;x++){const wx=X0+x,wz=Z0+z,v=outerAt(wx,wz);if(v<=0)continue;const top=outerTop(wx,wz),th=2+Math.floor(v*30);
    for(let y=Math.max(2,top-th);y<=top;y++)S(x,y,z,y<top-1&&hash(wx,y,wz)<.022?VORE:y<top-3&&hash(wx>>1,y>>1,wz>>1)<.02?AMETHYST:PALE);if(v>.05&&hash(wx,911,wz)<.02)S(x,top+1,z,VBLOOM)}
  const g=vtChunk(ch.cx,ch.cz);if(g!=null){const L=(x,z)=>Math.max(Math.abs(x-7),Math.abs(z-7));
    for(let x=2;x<=12;x++)for(let z=2;z<=12;z++){const r=L(x,z);for(let y=g-4;y<=g;y++)S(x,y,z,VBRICK);if(r===5){S(x,g+1,z,AIR);continue}
      for(let y=g+1;y<=g+VTH;y++){const wall=r===4,win=wall&&(y-g)%7===4&&(x===7||z===7)&&!(z===3),floor=(y-g)%7===0;S(x,y,z,wall?(win?SGLASS+2:VBRICK):floor?VBRICK:AIR)}
      if(r===4&&(x+z)%2===0)S(x,g+VTH+1,z,VBRICK);if(r===4)S(x,g+VTH,z,VBRICK)}
    for(const h of[1,2])for(const x of[7])S(x,g+h,11,AIR);for(let y=g+1;y<=g+14;y++){S(7,y,4,LADDER);meta.set(MK(X0+7,y,Z0+4),0)}S(7,g+15,4,AIR);
    for(const h of[1,8,15])for(const[a,b]of[[4,10],[10,10]])S(a,g+h,b,LANTERN);for(const[x,z]of[[3,3],[11,3],[3,11],[11,11]]){S(x,g+VTH+2,z,AMETHYST);S(x,g+VTH+3,z,VORE)}
    const put=(x,h,z)=>{S(x,g+h,z,CHEST);const k=MK(X0+x,g+h,Z0+z);vtKeys.add(k);if(!meta.has(k))meta.set(k,4)};put(7,15,9);if(hash(X0,904,Z0)<.6)put(5,8,9)}
  for(const[gx,gy,gz]of dragonDone?[[OGX,VTOP,OGZ],[OAX,VTOP,OAZ]]:[[OAX,VTOP,OAZ]])if(gx+3>=X0&&gx-3<X0+CS&&gz+3>=Z0&&gz-3<Z0+CS)for(const[x,y,z,b]of gateBlocks(gx,gy,gz))S(x-X0,y,z-Z0,b)}
const VTLOOT=[[()=>VSHD,3,8,1],[()=>DIAMOND,2,5,.7],[()=>EMERALD,4,10,.7],[()=>VFRI,3,8,.7],[()=>PEARL,2,4,.5],[()=>TKEY,1,2,.4],[()=>TCORE,1,1,.3],[()=>PO_HEAL,1,3,.5],[()=>VWING,1,1,.3]];
function fillVt(c){for(const[f,a,b,p]of VTLOOT)if(Math.random()<p){let i;do i=Math.random()*27|0;while(c.s[i]);const id=f();c.s[i]=IT[id].dur?{id,n:1,d:IT[id].dur}:{id,n:a+Math.floor(Math.random()*(b-a+1))}}achieve('vtow')}
const inOuter=()=>inVoid(P.p.x)&&P.p.z<9500&&Math.hypot(P.p.x-VX,P.p.z-VZ)>120;
/* 踏進外島之門 */
function outerGate(){if(P.portalCD>0||dead||ui!==null||P.riding||!ready||pendingVoid||!inVoid(P.p.x))return false;const x=Math.floor(P.p.x),y=Math.floor(P.p.y+.2),z=Math.floor(P.p.z);if(getBlock(x,y,z)!==VPORTAL)return false;
  const at=(a,b)=>Math.abs(x-a)<=1&&Math.abs(z-b)<=1;const to=at(OGX,OGZ)?{x:OAX+.5,z:OAZ+3.5,o:1}:at(OAX,OAZ)?{x:OGX+.5,z:OGZ-2.5,o:0}:null;if(!to)return false;
  pendingVoid=to;P.p.set(to.x,H-6,to.z);P.v.set(0,0,0);P.fallY=null;ready=false;tkey='';snd('portal');for(const m of[...mobs])if(!m.tame&&!m.owned&&!m.label&&!m.D.free)removeMob(m);for(const m of mobs)if(m.tame&&!m.sit)m.p.set(to.x,H-6,to.z+1);
  if(to.o){achieve('outer');setTimeout(()=>toast('虛空外島：小心腳下，島和島之間要自己搭橋或飛過去',true),2600)}return true}
let wingCD=0;
function outerSpawn(){if(!survival()||diff===0)return;const n=mobs.length;let k=0;for(const m of mobs)if(m.D.hostile)k++;if(k>=7)return;for(let t=0;t<4;t++){const a=Math.random()*6.28,r=14+Math.random()*22,x=Math.floor(P.p.x+Math.sin(a)*r),z=Math.floor(P.p.z+Math.cos(a)*r);if(!loadedAt(x,z)||outerAt(x,z)<.04)continue;const y=outerTop(x,z)+1;
    if(getBlock(x,y-1,z)!==PALE||SOLID[getBlock(x,y,z)]||getBlock(x,y+1,z)!==AIR||getBlock(x,y+2,z)!==AIR)continue;spawnMob(Math.random()<.7?'vslime':'shade',x+.5,y+.02,z+.5);break}eliteRoll(n)}
/* 幽光果：往附近站得住的地方瞬間移動 */
function fruitBlink(){for(let t=0;t<24;t++){const x=Math.floor(P.p.x+(Math.random()-.5)*16),z=Math.floor(P.p.z+(Math.random()-.5)*16);for(let y=Math.floor(P.p.y)+5;y>P.p.y-6&&y>2;y--){const f=getBlock(x,y-1,z);if(SOLID[f]&&f!==CACTUS&&!SOLID[getBlock(x,y,z)]&&!SOLID[getBlock(x,y+1,z)]&&getBlock(x,y,z)!==LAVA&&getBlock(x,y,z)!==WATER){
    glowBurst(P.p.x,P.p.y+1,P.p.z,0x9a7cff,16,2);P.p.set(x+.5,y+.02,z+.5);P.v.set(0,0,0);P.fallY=null;glowBurst(P.p.x,P.p.y+1,P.p.z,0x9a7cff,16,2);snd('portal');return true}}}return false}
{const vf=voidFill;voidFill=function(ch){vf(ch);outerFill(ch)};const vp=tickVoidPortal;tickVoidPortal=function(dt){if(outerGate())return;const b=pendingVoid&&ready?pendingVoid:null;vp(dt)};
  const vs=voidSpawn;voidSpawn=function(){if(inOuter())outerSpawn();else vs()};const dw=dragonWin;dragonWin=function(){dw();batch(()=>{for(const[x,y,z,b]of gateBlocks(OGX,VTOP,OGZ))setBlock(x,y,z,b)});setTimeout(()=>toast('主島南邊開出了一道外島之門！',true),6000)};
  const gc=getChest;getChest=function(k){const n=!chests.has(k),c=gc(k);if(n&&vtKeys.has(k))fillVt(c);return c};
  const es=eatSick;eatSick=function(s){es(s);if(s.id===VFRI)fruitBlink()};const rm=repairMat;repairMat=function(id){return id===VBLADE||id===VPICK||id===VWING?VSHD:id===SCYTHE?IINGOT:rm(id)};
  const cg=canGlide;canGlide=function(){return cg()||!!armor[1]&&armor[1].id===VWING};
  // 星之翼：滑翔中再按一次跳躍就能往前衝，每 6 秒一次，不用煙火
  const sg=startGlide;startGlide=function(){if(P.gliding&&armor[1]&&armor[1].id===VWING){if(performance.now()<wingCD)return false;wingCD=performance.now()+6000;P.boost=1.4;snd('rocket');glowBurst(P.p.x,P.p.y+.5,P.p.z,0xb9a4ff,24,3);achieve('vwing');return true}return sg()};
  FORTUNE.add(VORE);XPORE[VORE]=5}
