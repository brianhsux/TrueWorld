'use strict';
/* 潛水艇：放在水面上，看哪裡就往哪裡開，跳躍上浮、蹲下下潛；艇內有空氣、有頭燈，受到的傷害減半，按使用鍵發射魚雷。
   聲納每兩秒找一次附近的沉船、遺跡和海怪巢穴。浮到水面後再按一次跳躍就能離開 */
const inSub=()=>!!(P.riding&&P.riding.sub),wetB=b=>b===WATER||b===KELP,wetAt=(x,y,z)=>wetB(getBlock(Math.floor(x),Math.floor(y),Math.floor(z)));
function subMesh(){const g=new THREE.Group(),y=new THREE.MeshLambertMaterial({color:0xe0a828}),d=new THREE.MeshLambertMaterial({color:0x5a5248}),c=new THREE.MeshLambertMaterial({color:0xb86a3a}),w=new THREE.MeshBasicMaterial({color:0xa8f0ff}),l=new THREE.MeshBasicMaterial({color:0xfff4c0});
  const b=(W,h,D,x,Y,z,m)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(W,h,D),m);q.position.set(x,Y,z);g.add(q);return q};
  b(1.2,1,2.2,0,.7,0,y);b(1,.8,.3,0,.7,-1.2,y);b(.86,.7,.4,0,.7,1.25,y);b(1.26,.12,2.26,0,.7,0,c);b(.6,.4,.7,0,1.35,.05,y);b(.66,.08,.76,0,1.57,.05,c);b(.08,.5,.08,.16,1.8,.2,d);b(.08,.08,.24,.16,2.05,.12,d);
  b(.56,.5,.06,0,.78,-1.36,w);for(const s of[-1,1]){for(const z of[-.45,.35])b(.04,.32,.32,.61*s,.92,z,w);b(.5,.08,.5,.75*s,.5,.7,c);b(.16,.16,.14,.4*s,.38,-1.36,l)}b(.12,.6,.4,0,1.1,1.25,c);
  const p=new THREE.Group();p.position.set(0,.7,1.52);for(const r of[0,Math.PI/2]){const q=new THREE.Mesh(new THREE.BoxGeometry(.9,.14,.06),d);q.rotation.z=r;p.add(q)}g.add(p);g.userData.prop=p;scene.add(g);return g}
function spawnSub(x,y,z,yaw=0){const c={boat:true,sub:true,pos:new THREE.Vector3(x,y,z),yaw,vx:0,vz:0,vy:0,m:subMesh()};boats.push(c);placeBoat(c);dirtySave=true;return c}
function placeSubAt(h){if(h.b!==WATER&&h.b!==KELP){toast('潛水艇要放在水面上');return false}spawnSub(h.x+.5,h.y+.1,h.z+.5,P.yaw);achieve('sub');return true}
function tickSub(c,dt){const rider=P.riding===c,inW=wetAt(c.pos.x,c.pos.y+.5,c.pos.z),deep=wetAt(c.pos.x,c.pos.y+1.3,c.pos.z),up=rider&&!!keys.Space,down=rider&&!!(keys.ShiftLeft||keys.ShiftRight||keys.KeyC);let fw=0;
  if(rider){c.yaw+=(((P.yaw-c.yaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI)*Math.min(1,dt*5);
    if(up&&!c.upH&&!deep){keys.Space=false;c.m.visible=true;dismount();return}c.upH=up;
    fw=(keys.KeyW?1:0)-(keys.KeyS?1:0)-joy.y;const st=(keys.KeyD?1:0)-(keys.KeyA?1:0)+joy.x,s=Math.sin(P.yaw),k=Math.cos(P.yaw),a=(inW?13:1)*dt,f=fw*Math.cos(P.pitch);c.vx+=(-s*f+k*st*.6)*a;c.vz+=(-k*f-s*st*.6)*a;
    if(inW)c.vy+=((up?1:0)-(down?1:0)+(Math.abs(P.pitch)>.15?fw*Math.sin(P.pitch)*1.2:0))*13*dt}
  // 水裡懸停；半浮出水面時停在水面，不會衝出去
  if(inW){c.vy*=Math.max(0,1-dt*(up||down||fw?2.4:4.5));if(!deep&&c.vy>0)c.vy=0}else c.vy=Math.max(c.vy-(wetAt(c.pos.x,c.pos.y+.2,c.pos.z)?3:22)*dt,-20);
  const fr=inW?1.7:6;c.vx*=Math.max(0,1-dt*fr);c.vz*=Math.max(0,1-dt*fr);const sp=Math.hypot(c.vx,c.vz);if(sp>7.5){c.vx*=7.5/sp;c.vz*=7.5/sp}c.vy=clamp(c.vy,-20,4.5);
  if(collideMove(c.pos,.6,1.5,0,c.vx*dt,null))c.vx*=-.2;if(collideMove(c.pos,.6,1.5,2,c.vz*dt,null))c.vz*=-.2;if(collideMove(c.pos,.6,1.5,1,c.vy*dt,null))c.vy=0;
  placeBoat(c);c.m.visible=!rider;c.m.userData.prop.rotation.z+=dt*(2+sp*5);if(sp>.05||Math.abs(c.vy)>.05)dirtySave=true;
  if(rider){P.p.set(c.pos.x,c.pos.y-.62,c.pos.z);P.v.set(0,0,0);P.fallY=null;P.water=false;P.air=10;if(sp>1&&inW&&Math.random()<dt*6)glowBurst(c.pos.x+Math.sin(c.yaw)*1.8,c.pos.y+.6,c.pos.z+Math.cos(c.yaw)*1.8,0xc0f0ff,2,.5);if(SEA-P.p.y>18)achieve('trench')}
  else if(c.pos.y<1)removeBoat(c,false)}
/* 魚雷 */
const torps=[];let torpT=0;
function fireTorp(){if(torpT>0)return;torpT=1.3;const d=new THREE.Vector3();camera.getWorldDirection(d);const m=new THREE.Mesh(new THREE.BoxGeometry(.18,.18,.7),new THREE.MeshBasicMaterial({color:0xffc060}));m.position.copy(camera.position).addScaledVector(d,1.4);m.position.y-=.35;m.lookAt(m.position.clone().add(d));scene.add(m);torps.push({m,v:d.multiplyScalar(17),t:2.6});snd('splash');buzz(20)}
function tickTorps(dt){torpT=Math.max(0,torpT-dt);for(let i=torps.length-1;i>=0;i--){const t=torps[i],p=t.m.position;t.t-=dt;let hit=t.t<=0;for(let k=0;k<3&&!hit;k++){p.addScaledVector(t.v,dt/3);if(SOLID[getBlock(Math.floor(p.x),Math.floor(p.y),Math.floor(p.z))])hit=true;else for(const m of mobs)if(!m.dead&&!m.tame&&!m.owned&&Math.hypot(m.p.x-p.x,m.p.z-p.z)<m.D.w/2+.45&&p.y>m.p.y-.4&&p.y<m.p.y+m.D.h+.4){hit=true;break}}
    glowBurst(p.x,p.y,p.z,0xd8f8ff,1,.3);if(!hit)continue;scene.remove(t.m);t.m.geometry.dispose();torps.splice(i,1);glowBurst(p.x,p.y,p.z,0xffc060,26,3);glowBurst(p.x,p.y,p.z,0xc0f0ff,18,2);snd('boom');
    for(const m of[...mobs])if(!m.dead&&!m.tame&&!m.owned&&m.type!=='villager'){const y=clamp(p.y,m.p.y,m.p.y+m.D.h);if(Math.hypot(m.p.x-p.x,y-p.y,m.p.z-p.z)<m.D.w/2+1.5)hurtMob(m,14,P.p)}}}
/* 聲納與儀表；舷窗外框放在 HUD 最底層，不會蓋住按鈕 */
const subWin=document.createElement('div');subWin.id='subwin';subWin.hidden=true;$('#hud').prepend(subWin);
let subEl=null,subT=0,sonar=null;const DIR8=['北','東北','東','東南','南','西南','西','西北'];
function sonarScan(){const cx=Math.floor(P.p.x)>>4,cz=Math.floor(P.p.z)>>4;sonar=null;for(let a=-6;a<=6;a++)for(let b=-6;b<=6;b++){const x=cx+a,z=cz+b,n=krakenLair(x,z)?'海怪巢穴':shipChunk(x,z)?'沉船':ruinChunk(x,z)?'海底遺跡':'';if(!n)continue;const X=x*CS+8,Z=z*CS+8,d=Math.hypot(X-P.p.x,Z-P.p.z);if(!sonar||d<sonar.d)sonar={n,X,Z,d}}}
function tickSubHud(dt){const on=inSub()&&ui===null&&!dead;if(subWin.hidden===on)subWin.hidden=!on;subT-=dt;if(!on){if(subEl)subEl.hidden=true;return}
  if(!subEl){subEl=document.createElement('div');subEl.id='subhud';subEl.innerHTML='<b></b><span></span>';hudCards().prepend(subEl)}subEl.hidden=false;const dp='深度 '+Math.max(0,Math.round(SEA+1-P.p.y-1.6))+' 格';if(subEl.firstChild.textContent!==dp)subEl.firstChild.textContent=dp;if(subT>0)return;subT=2;sonarScan();
  let t='聲納：附近沒有東西';if(sonar){const a=Math.atan2(sonar.X-P.p.x,-(sonar.Z-P.p.z));t='聲納：'+sonar.n+'，'+DIR8[(Math.round(a/(Math.PI/4))+8)%8]+'方 '+Math.round(sonar.d)+' 格'}subEl.lastChild.textContent=t}
{const an=areaName;areaName=function(){return(P.eyeWater||inSub())&&!inMagic(P.p.x)&&!inNether(P.p.x)&&!inVoid(P.p.x)&&P.p.y<SEA-5&&column(Math.floor(P.p.x),Math.floor(P.p.z)).h<=SEA-10?'深海溝':an()}}
addEventListener('load',()=>{const ua=useAction;useAction=function(){if(inSub()&&!dead){fireTorp();return}return ua()};const am=attackMob;attackMob=function(m){if(inSub()){fireTorp();return}return am(m)};
  const mc=mountCart;mountCart=function(c){mc(c);if(c&&c.sub&&P.riding===c){c.upH=true;toast(touchMode?'點畫面發射魚雷，浮到水面按跳躍離開':'空白鍵上浮，Shift 下潛，右鍵發射魚雷');if(touchMode)touchUI()}};
  const ah=armorHit;armorHit=function(n){const v=ah(n);return inSub()&&v>1?Math.max(1,Math.round(v*.5)):v}});
