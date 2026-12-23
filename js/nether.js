'use strict';
/* 異界：用黑曜石框做傳送門，打火器點燃後進入。異界在世界座標 x ≥ 50000 的地方，距離是主世界的 1/8 */
const NETHER_X0=50000,NX=100000;
const inNether=x=>x>=NETHER_X0;
function netherFill(ch){
  const d=ch.data,X0=ch.cx*CS,Z0=ch.cz*CS;
  for(let z=0;z<CS;z++)for(let x=0;x<CS;x++){const wx=X0+x,wz=Z0+z,col=x+z*CS;
    for(let y=0;y<H;y++){let b;
      if(y===0||y>=H-2)b=BEDROCK;
      else if(y>=H-5)b=hash(wx,y,wz)<.5?BEDROCK:ASH;
      else{const n=N.a.n3(wx/36,y/22,wz/36)+N.b.n3(wx/14,y/12,wz/14)*.35,bias=y<22?(22-y)/22*.9:y>H-22?(y-(H-22))/22*.9:0;
        b=n+bias>.12?ASH:y<=26?LAVA:AIR;if(b===ASH&&hash(wx,y,wz)<.014)b=QORE}
      d[col+y*CSCS]=b}
    // 天花板垂下的螢石
    for(let y=H-6;y>40;y--)if(d[col+y*CSCS]===ASH&&d[col+(y-1)*CSCS]===AIR&&hash(wx,y+7,wz)<.035){d[col+(y-1)*CSCS]=GLOW;if(hash(wx,y+8,wz)<.5&&d[col+(y-2)*CSCS]===AIR)d[col+(y-2)*CSCS]=GLOW;break}}}

/* 打火器點燃黑曜石框：內部 2～4 寬、3～5 高，四周都是黑曜石 */
function lightPortal(h){
  const ax=h.x+h.n[0],ay=h.y+h.n[1],az=h.z+h.n[2];if(getBlock(ax,ay,az)!==AIR)return false;
  for(const axis of[0,1]){const ux=axis?0:1,uz=axis?1:0;
    let by=ay;for(let k=0;k<5&&getBlock(ax,by-1,az)===AIR;k++)by--;if(getBlock(ax,by-1,az)!==OBSIDIAN)continue;
    let x0=ax,z0=az;for(let k=0;k<4&&getBlock(x0-ux,by,z0-uz)===AIR;k++){x0-=ux;z0-=uz}if(getBlock(x0-ux,by,z0-uz)!==OBSIDIAN)continue;
    let w=0;while(w<5&&getBlock(x0+ux*w,by,z0+uz*w)===AIR)w++;if(w<2||w>4||getBlock(x0+ux*w,by,z0+uz*w)!==OBSIDIAN)continue;
    let hh=0;while(hh<6&&getBlock(x0,by+hh,z0)===AIR)hh++;if(hh<3||hh>5)continue;
    let ok=true;
    for(let i=0;i<w&&ok;i++){if(getBlock(x0+ux*i,by-1,z0+uz*i)!==OBSIDIAN||getBlock(x0+ux*i,by+hh,z0+uz*i)!==OBSIDIAN)ok=false;
      for(let j=0;j<hh&&ok;j++)if(getBlock(x0+ux*i,by+j,z0+uz*i)!==AIR)ok=false}
    for(let j=0;j<hh&&ok;j++)if(getBlock(x0-ux,by+j,z0-uz)!==OBSIDIAN||getBlock(x0+ux*w,by+j,z0+uz*w)!==OBSIDIAN)ok=false;
    if(!ok)continue;
    batch(()=>{for(let i=0;i<w;i++)for(let j=0;j<hh;j++){const x=x0+ux*i,y=by+j,z=z0+uz*i;meta.set(MK(x,y,z),axis);setBlock(x,y,z,PORTAL)}});
    snd('portal');return true}
  return false}
/* 框被破壞時，相連的傳送門一起消失 */
function breakPortalNear(x,y,z){
  const st=[];for(const[dx,dy,dz]of DIR6)if(getBlock(x+dx,y+dy,z+dz)===PORTAL)st.push([x+dx,y+dy,z+dz]);if(!st.length)return;
  const seen=new Set();batch(()=>{while(st.length&&seen.size<80){const[a,b,c]=st.pop(),k=MK(a,b,c);if(seen.has(k)||getBlock(a,b,c)!==PORTAL)continue;seen.add(k);
    setBlock(a,b,c,AIR);meta.delete(k);for(const[dx,dy,dz]of DIR6)st.push([a+dx,b+dy,c+dz])}});snd('break')}

/* 站在傳送門裡一段時間就會被傳送 */
let pendingPortal=null;
function tickPortal(dt){
  if(pendingPortal&&ready){arrive();return}
  P.portalCD=Math.max(0,(P.portalCD||0)-dt);
  const inP=!dead&&[P.p.y+.2,P.p.y+1.2].some(y=>getBlock(Math.floor(P.p.x),Math.floor(y),Math.floor(P.p.z))===PORTAL);
  if(inP&&P.portalCD<=0&&ui===null&&!P.riding){P.portalT=(P.portalT||0)+dt;if(P.portalT>=(survival()?1.6:.4))travel()}else P.portalT=Math.max(0,(P.portalT||0)-dt*2);
  $('#portalov').style.opacity=Math.min(1,(P.portalT||0)/1.6)*.85}
function travel(){
  const toN=!inNether(P.p.x),x=toN?NX+Math.floor(P.p.x/8):Math.floor((P.p.x-NX)*8),z=toN?Math.floor(P.p.z/8):Math.floor(P.p.z*8);
  pendingPortal={x,z,toN};P.p.set(x+.5,H-10,z+.5);P.v.set(0,0,0);P.fallY=null;P.fly=!survival()&&P.fly;P.portalT=0;ready=false;tkey='';snd('portal');
  clearMobsFar()}
function clearMobsFar(){for(const m of[...mobs])if(!m.tame&&!m.owned&&!m.label)removeMob(m);for(const m of mobs)if(m.tame&&!m.sit)m.p.set(pendingPortal.x+.5,H-10,pendingPortal.z+1.5)}
function arrive(){
  const{x,z,toN}=pendingPortal;pendingPortal=null;let best=null;
  for(let dx=-14;dx<=14;dx++)for(let dz=-14;dz<=14;dz++)for(let y=2;y<H-3;y++){if(getBlock(x+dx,y,z+dz)!==PORTAL||getBlock(x+dx,y-1,z+dz)===PORTAL)continue;
    const dd=dx*dx+dz*dz;if(!best||dd<best.d)best={x:x+dx,y,z:z+dz,d:dd}}
  if(!best)best=buildPortal(x,z,toN);
  // 站在傳送門前面（不要站在門裡）
  const ax=meta.get(MK(best.x,best.y,best.z))|0,cands=ax?[[1,0],[-1,0]]:[[0,1],[0,-1]];let px=best.x+.5+(ax?1:0),pz=best.z+.5+(ax?0:1);
  for(const[ox,oz]of cands){const tx=Math.floor(best.x+.5+ox),tz=Math.floor(best.z+.5+oz);if(!SOLID[getBlock(tx,best.y,tz)]&&!SOLID[getBlock(tx,best.y+1,tz)]){px=best.x+.5+ox;pz=best.z+.5+oz;break}}
  P.p.set(px,best.y,pz);P.v.set(0,0,0);P.fallY=null;P.portalCD=4;
  for(const m of mobs)if(m.tame&&!m.sit)m.p.set(px,best.y+.1,pz);
  if(toN){achieve('nether');toast('你來到了異界…小心岩漿',true)}else toast('回到主世界')}
function buildPortal(x,z,toN){
  let y=-1,bx=x,bz=z;
  const fits=(cx,cy,cz)=>{if(!SOLID[getBlock(cx,cy-1,cz)])return false;for(let dx=-1;dx<=2;dx++)for(let dy=0;dy<4;dy++)for(let dz=-1;dz<=1;dz++)if(getBlock(cx+dx,cy+dy,cz+dz)!==AIR)return false;return true};
  if(toN){outer:for(let r=0;r<=10;r++)for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++){if(Math.max(Math.abs(dx),Math.abs(dz))!==r)continue;
      for(let yy=30;yy<80;yy++)if(fits(x+dx,yy,z+dz)){bx=x+dx;bz=z+dz;y=yy;break outer}}
    if(y<0)y=44}
  else{for(let yy=H-2;yy>1;yy--){const b=getBlock(x,yy,z);if(SOLID[b]&&b!==LEAVES&&b!==PINE){y=yy+1;break}}if(y<0)y=SEA+2}
  batch(()=>{for(let dx=-2;dx<=3;dx++)for(let dz=-1;dz<=1;dz++){if(!SOLID[getBlock(bx+dx,y-1,bz+dz)]||toN)setBlock(bx+dx,y-1,bz+dz,dz===0&&dx>=-1&&dx<=2?OBSIDIAN:(toN?OBSIDIAN:getBlock(bx+dx,y-1,bz+dz)||COBBLE));
      for(let dy=0;dy<4;dy++)setBlock(bx+dx,y+dy,bz+dz,AIR)}
    for(let dy=-1;dy<=3;dy++){setBlock(bx-1,y+dy,bz,OBSIDIAN);setBlock(bx+2,y+dy,bz,OBSIDIAN)}
    setBlock(bx,y+3,bz,OBSIDIAN);setBlock(bx+1,y+3,bz,OBSIDIAN);setBlock(bx,y-1,bz,OBSIDIAN);setBlock(bx+1,y-1,bz,OBSIDIAN);
    for(let i=0;i<2;i++)for(let j=0;j<3;j++){meta.set(MK(bx+i,y+j,bz),0);setBlock(bx+i,y+j,bz,PORTAL)}});
  return{x:bx,y,z:bz}}

/* 異界怪物生成：在灰燼岩地面上，不管亮暗 */
function netherSpawn(){
  let hos=0;for(const m of mobs)if(m.D.hostile)hos++;if(hos>=7||!survival()||diff===0)return;
  const a=Math.random()*6.28,r=14+Math.random()*24,x=Math.floor(P.p.x+Math.sin(a)*r),z=Math.floor(P.p.z+Math.cos(a)*r);
  if(!loadedAt(x,z))return;
  for(let y=Math.min(H-8,Math.floor(P.p.y)+12);y>27;y--)if(!SOLID[getBlock(x,y,z)]&&getBlock(x,y,z)!==LAVA&&getBlock(x,y+1,z)===AIR&&NBG.has(getBlock(x,y-1,z))){spawnMob(netherMob(x,z),x+.5,y+.05,z+.5);return}}
