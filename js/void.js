'use strict';
/* 虛空界：漂浮在虛空中的蒼白石島，周圍立著黑曜石柱。掉下去就沒了 */
const VX=-60000,VZ=0,VTOP=50;const inVoid=x=>x<=-40000;
function voidPillars(){const r=[];for(let k=0;k<8;k++){const a=k*Math.PI/4+.3,x=Math.round(VX+Math.cos(a)*27),z=Math.round(VZ+Math.sin(a)*27);r.push([x,z,VTOP+10+((k*5)%4)*4])}return r}
function voidRadius(x,z){const a=Math.atan2(z-VZ,x-VX);return 42+Math.sin(a*3)*3+Math.cos(a*5)*2}
function voidFill(ch){if(ch.cz*CS>=10000){towerFill(ch);return}const d=ch.data,X0=ch.cx*CS,Z0=ch.cz*CS,pil=voidPillars();
  for(let z=0;z<CS;z++)for(let x=0;x<CS;x++){const wx=X0+x,wz=Z0+z,r=Math.hypot(wx-VX,wz-VZ),R=voidRadius(wx,wz);
    if(r<R){const f=1-(r/R)**2,top=VTOP+Math.round(hash(wx>>2,601,wz>>2)*1.5-(r/R)*2),th=Math.round(f*20+2);for(let y=top-th;y<=top;y++)d[x+z*CS+y*CSCS]=PALE}
    // 中央的回程傳送門（基岩盆）
    const cx=wx-VX,cz=wz-VZ;if(Math.abs(cx)<=2&&Math.abs(cz)<=2){const edge=Math.abs(cx)===2||Math.abs(cz)===2;d[x+z*CS+VTOP*CSCS]=BEDROCK;d[x+z*CS+(VTOP+1)*CSCS]=edge?BEDROCK:(voidExitOpen()?VPORTAL:AIR)}
    if(cx===0&&cz===0)for(let y=VTOP+1;y<=VTOP+4;y++)d[x+z*CS+y*CSCS]=BEDROCK;
    for(const[px,pz,ph]of pil)if((wx-px)**2+(wz-pz)**2<=5)for(let y=VTOP-4;y<=ph;y++)d[x+z*CS+y*CSCS]=OBSIDIAN}}
// Boss 還沒做之前，回程傳送門一直開著
function voidExitOpen(){return dragonDone}
function setExitPortal(on){batch(()=>{for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)if(dx||dz)setBlock(VX+dx,VTOP+1,VZ+dz,on?VPORTAL:AIR)})}
/* 進出虛空 */
let pendingVoid=null;
function tickVoidPortal(dt){
  if(pendingVoid&&ready){const{x,z}=pendingVoid;pendingVoid=null;let y=H-2;while(y>1&&!SOLID[getBlock(Math.floor(x),y-1,Math.floor(z))])y--;
    if(y<=1){y=VTOP+1;setBlock(Math.floor(x),VTOP,Math.floor(z),OBSIDIAN)}P.p.set(x,y+.01,z);P.v.set(0,0,0);P.fallY=null;P.portalCD=3;
    if(inVoid(x)){achieve('void');toast('你來到了虛空…別往下看',true);if(typeof onEnterVoid==='function')onEnterVoid()}else toast('回到主世界');return}
  if(P.portalCD>0||dead||ui!==null||P.riding)return;
  const b=getBlock(Math.floor(P.p.x),Math.floor(P.p.y+.2),Math.floor(P.p.z));if(b!==VPORTAL)return;
  const to=inVoid(P.p.x)?{x:P.spawn[0],z:P.spawn[2]}:{x:VX+.5,z:VZ-34.5};
  pendingVoid=to;P.p.set(to.x,H-6,to.z);P.v.set(0,0,0);P.fallY=null;P.fly=!survival()&&P.fly;ready=false;tkey='';snd('portal');
  for(const m of[...mobs])if(!m.tame&&!m.owned&&!m.label&&!m.D.free)removeMob(m);for(const m of mobs)if(m.tame&&!m.sit)m.p.set(to.x,H-6,to.z+1)}
// 虛空裡只會出現暗影行者
function voidSpawn(){if(inTower())return;if(!survival()||diff===0)return;let n=0;for(const m of mobs)if(m.type==='shade')n++;if(n>=5)return;
  const a=Math.random()*6.28,r=12+Math.random()*20,x=Math.floor(P.p.x+Math.sin(a)*r),z=Math.floor(P.p.z+Math.cos(a)*r);if(!loadedAt(x,z))return;
  for(let y=VTOP+6;y>VTOP-8;y--)if(getBlock(x,y-1,z)===PALE&&getBlock(x,y,z)===AIR&&getBlock(x,y+1,z)===AIR&&getBlock(x,y+2,z)===AIR){spawnMob('shade',x+.5,y+.02,z+.5);return}}
