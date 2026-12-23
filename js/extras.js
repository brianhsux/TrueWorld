'use strict';
/* ---------- 沙子重力 ---------- */
const falling=[];
function checkFall(x,y,z){
  for(let k=0;k<H;k++){const yy=y+k;if(getBlock(x,yy,z)!==SAND)break;const below=getBlock(x,yy-1,z);
    if(SOLID[below])break;
    setBlock(x,yy,z,AIR);const m=new THREE.Mesh(blockGeo(SAND),entMat);m.scale.setScalar(1/.26);m.position.set(x+.5,yy+.5,z+.5);scene.add(m);
    falling.push({x,z,y:yy,v:0,m});}}
function tickFalling(dt){
  for(let i=falling.length-1;i>=0;i--){const f=falling[i];f.v=Math.max(f.v-28*dt,-40);const ny=f.y+f.v*dt;
    const cell=Math.floor(ny),b=getBlock(f.x,cell,f.z);
    if(SOLID[b]||ny<1){let ty=cell+1;while(SOLID[getBlock(f.x,ty,f.z)]&&ty<H-1)ty++;const t=getBlock(f.x,ty,f.z);scene.remove(f.m);falling.splice(i,1);
      if(t===AIR||t===WATER||isPlant(t)){if(isPlant(t)&&t!==TORCH)plants.delete(MK(f.x,ty,f.z));setBlock(f.x,ty,f.z,SAND);burst(f.x,ty,f.z,SAND,6);snd('dig')}
      else if(survival())spawnItem(SAND,1,f.x+.5,ty+.5,f.z+.5);continue}
    f.y=ny;f.m.position.y=ny+.5}}

/* ---------- 小地圖 ---------- */
const mapc=$('#mapc'),mctx=mapc.getContext('2d'),mimg=mctx.createImageData(128,128);let mapT=0,mapOn=true;
const WATERCOL=[52,92,200];
function topAt(x,z){const ch=chunks.get(K(x>>4,z>>4));if(!ch)return null;const i=(x&15)+(z&15)*CS,h=ch.hmap[i];
  const top=inNether(x)?Math.min(H-6,Math.floor(P.p.y)+2):Math.min(H-1,h+8),bot=inNether(x)?Math.max(0,top-30):Math.max(0,h-1);
  for(let y=top;y>=bot;y--){const b=ch.data[i+y*CSCS];if(b&&b!==TORCH)return[b,y]}return[AIR,0]}
function drawMap(){
  const R2=64,cx=Math.floor(P.p.x),cz=Math.floor(P.p.z),d=mimg.data;let prev=null;
  for(let j=0;j<128;j++)for(let i=0;i<128;i++){const o=(j*128+i)*4,dx=i/2-32,dz=j/2-32;
    if(dx*dx+dz*dz>32*32){d[o+3]=0;continue}
    const x=cx+Math.floor(dx),z=cz+Math.floor(dz),t=topAt(x,z);
    if(!t){d[o]=d[o+1]=d[o+2]=20;d[o+3]=255;continue}
    const[b,y]=t;let c;
    if(b===AIR)c=ST.wt===2&&!inNether(x)&&!inVoid(x)&&!inMagic(x)?[150,196,232]:[14,8,22];else if(b===LAVA)c=[240,110,20];
    else if(b===WATER){const k=.75+Math.min(.25,(y-(topAt(x,z+1)||t)[1])*0);c=[WATERCOL[0]*k,WATERCOL[1]*k,WATERCOL[2]*k]}
    else{const tc=TCOL[FACES[b][0]],n=topAt(x,z-1),sh=n?clamp(1+(y-n[1])*.12,.7,1.25):1;c=[tc.r*255*sh,tc.g*255*sh,tc.b*255*sh]}
    d[o]=c[0];d[o+1]=c[1];d[o+2]=c[2];d[o+3]=255}
  mctx.putImageData(mimg,0,0);
  // 生物點
  for(const m of mobs){const dx=(m.p.x-P.p.x)*2+64,dz=(m.p.z-P.p.z)*2+64;if((dx-64)**2+(dz-64)**2>60*60)continue;
    mctx.fillStyle=m.D.hostile?'#ff3030':'#ffd0e0';mctx.fillRect(dx-1.5,dz-1.5,3,3)}
  mapMarker();wpMapDots();
  // 玩家箭頭：yaw=0 看向 -z（北方朝上）
  mctx.save();mctx.translate(64,64);mctx.rotate(-P.yaw);mctx.fillStyle='#fff';mctx.strokeStyle='#000';mctx.lineWidth=1;
  mctx.beginPath();mctx.moveTo(0,-6);mctx.lineTo(4,5);mctx.lineTo(0,3);mctx.lineTo(-4,5);mctx.closePath();mctx.fill();mctx.stroke();mctx.restore();
  mctx.fillStyle='#fff';mctx.font='bold 11px sans-serif';mctx.textAlign='center';mctx.fillText('北',64,12);
  $('#mapxy').textContent=`${cx}, ${Math.floor(P.p.y)}, ${cz}`}
function tickMap(dt){if(!mapOn||ui==='menu')return;mapT-=dt;if(mapT<=0){mapT=.35;drawMap()}}
function toggleMap(){mapOn=!mapOn;$('#map').hidden=!mapOn;toast(mapOn?'小地圖：開':'小地圖：關')}
$('#map').addEventListener('click',()=>openWorldMap());

/* ---------- 怪物生成籠：玩家靠近時每隔一段時間生出怪物 ---------- */
const spawnerT=new Map();let spawnerTick=0;
function tickSpawners(dt){
  spawnerTick-=dt;if(spawnerTick>0)return;spawnerTick=.5;
  const pcx=Math.floor(P.p.x)>>4,pcz=Math.floor(P.p.z)>>4;
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const ch=chunks.get(K(pcx+dx,pcz+dz));if(!ch||!ch.spawner)continue;
    const[x,y,z]=ch.spawner;if(getBlock(x,y,z)!==SPAWNER)continue;
    const dist=Math.hypot(x+.5-P.p.x,y-P.p.y,z+.5-P.p.z);if(dist>16)continue;
    if(Math.random()<.6)burst(x+.2,y+.3,z+.2,FURNACE_LIT,1,.4);
    if(!survival()||dead)continue;
    const key=MK(x,y,z);let t=spawnerT.get(key);if(t==null)t=3;t-=.5;
    if(t>0){spawnerT.set(key,t);continue}
    spawnerT.set(key,8+Math.random()*12);
    if(mobs.filter(m=>m.D.hostile&&!m.dead&&m.p.distanceTo(new THREE.Vector3(x,y,z))<10).length>=5)continue;
    const type=['zombie','skeleton','spider'][hash(x,y,z)*3|0],n=1+(Math.random()<.4?1:0);
    for(let k=0;k<n;k++)for(let tries=0;tries<8;tries++){const sx=x+Math.floor(Math.random()*7)-3,sz=z+Math.floor(Math.random()*7)-3;
      if(getBlock(sx,y,sz)===AIR&&getBlock(sx,y+1,sz)===AIR&&SOLID[getBlock(sx,y-1,sz)]){spawnMob(type,sx+.5,y+.05,sz+.5);burst(sx,y+.5,sz,COBBLE,10,1);break}}}}
