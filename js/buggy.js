'use strict';
/* 越野車：前後開、左右轉，一格高的坡直接開上去，從坡頂衝出去會飛起來。蹲下是甩尾，甩得夠久放開會噴一下加速。
   路面影響極速：鋪過的路最快，草地普通，沙子和雪慢，冰上會打滑。燒煤炭（跟鑽地車共用燃料的算法），
   跟船一起存檔：boats 的第六格 [燃料秒數, 顏色]。紀錄在 ST.bgy={j:飛最遠,d:開過幾格} */
const BGYCOL=[0xc83a2c,0xf0b428,0x2f7fd6,0x3fa65a,0x30343c],BGYROAD=new Set([BRICK,COBBLE,PLANKS,OBSIDIAN]),BGYSOFT=new Set([SAND,RSAND,SNOW,SNOWB,SOULS,FARMLAND]);
const inBgy=()=>!!(P.riding&&P.riding.bgy),bgySt=()=>ST.bgy&&typeof ST.bgy==='object'?ST.bgy:(ST.bgy={j:0,d:0});let bgyEl=null,bgyTold=0,bgySnd=0;
function bgyMesh(col=0){const g=new THREE.Group(),M=c=>new THREE.MeshLambertMaterial({color:c}),o=M(BGYCOL[col]),d=M(0x2c2a2c),s=M(0x9aa0a8),l=new THREE.MeshBasicMaterial({color:0xfff4c0}),r=new THREE.MeshBasicMaterial({color:0xff4030}),B=new THREE.Group(),C=new THREE.Group();g.add(B);B.add(C);
  const b=(W,h,D,x,Y,z,m,p=B)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(W,h,D),m);q.position.set(x,Y,z);p.add(q);return q};
  b(1,.16,2,0,.42,0,d);b(1.02,.3,.72,0,.62,-.72,o);b(.8,.06,.6,0,.79,-.74,d);b(.12,.34,1,-.5,.64,.12,o);b(.12,.34,1,.5,.64,.12,o);b(1.04,.42,.46,0,.68,.82,o);b(.7,.12,.5,0,.56,.3,d);b(.7,.55,.12,0,.86,.56,d);
  for(const x of[-.5,.5]){b(.07,.98,.07,x,1.25,.62,s);b(.07,.72,.07,x,1.1,-.36,s,C).rotation.x=.42;b(.07,.07,.95,x,1.72,.15,s,C);b(.16,.12,.05,x*.74,.64,-1.09,l);b(.14,.1,.05,x*.8,.72,1.06,r)}b(1.07,.07,.07,0,1.72,.62,s);b(1.07,.07,.07,0,1.72,-.3,s,C);b(.22,.22,.05,0,.9,-.3,d).rotation.x=-.5;
  const W=new THREE.CylinderGeometry(.33,.33,.26,12),H=new THREE.CylinderGeometry(.15,.15,.28,8),ws=[];W.rotateZ(Math.PI/2);H.rotateZ(Math.PI/2);for(const[x,z]of[[-.62,-.7],[.62,-.7],[-.62,.72],[.62,.72]]){const p=new THREE.Group(),q=new THREE.Group();q.add(new THREE.Mesh(W,d),new THREE.Mesh(H,s));b(.27,.06,.6,0,0,0,s,q);p.add(q);p.position.set(x,.33,z);g.add(p);ws.push([p,q])}
  g.rotation.order='YXZ';g.userData={ws,o,C};scene.add(g);return g}
function spawnBgy(x,y,z,yaw=0,ex){const col=(ex&&ex[1])|0,c={boat:true,bgy:true,pos:new THREE.Vector3(x,y,z),yaw,vx:0,vz:0,vy:0,m:bgyMesh(clamp(col,0,BGYCOL.length-1)),col:clamp(col,0,BGYCOL.length-1),fuel:ex&&+ex[0]||0,vis:0,pit:0,rol:0,df:0,bo:0,air:0,up:0,gr:false,st:0};boats.push(c);bgyPlace(c);dirtySave=true;return c}
function bgyPlace(c){placeBoat(c);c.m.position.y-=c.vis;c.m.rotation.set(c.pit,c.yaw,c.rol)}
function placeBgyAt(h){if(h.n[1]!==1){toast('越野車要放在平地上');return false}const x=h.x,y=h.y+1,z=h.z;if(bgyHit(x+.5,y+.02,z+.5)){toast('這裡太窄，放不下越野車');return false}spawnBgy(x+.5,y,z+.5,P.yaw);achieve('bgy');return true}
/* 車身在這個位置會不會卡到 */
function bgyHit(px,py,pz){const w=.68;for(let y=Math.floor(py)-1;y<=Math.floor(py+1.3);y++)for(let z=Math.floor(pz-w);z<=Math.floor(pz+w);z++)for(let x=Math.floor(px-w);x<=Math.floor(px+w);x++){const Q=boxOf(x,y,z);if(Q)for(const q of Q)if(q[0]<px+w&&q[3]>px-w&&q[1]<py+1.3&&q[4]>py+1e-4&&q[2]<pz+w&&q[5]>pz-w)return true}return false}
/* 往一個方向走；卡住就試著爬半格或一格 */
function bgyGo(c,a,d){const p=c.pos,o=p.clone();if(!collideMove(p,.68,1.3,a,d,null))return false;if(!c.gr&&c.air>.15)return true;for(const u of[.52,1.02]){const q=o.clone();q.y+=u;q.setComponent(a,q.getComponent(a)+d);if(!bgyHit(o.x,o.y+u,o.z)&&!bgyHit(q.x,q.y,q.z)){p.copy(q);c.vis=Math.min(1.2,c.vis+u);c.up=.4;c.vy=0;return false}}return true}
function tickBgy(c,dt){const R=P.riding===c&&!dead,p=c.pos;let th=0,st=0,dr=false;
  if(R){th=(keys.KeyW?1:0)-(keys.KeyS?1:0)-joy.y;st=(keys.KeyD?1:0)-(keys.KeyA?1:0)+joy.x;if(Math.abs(th)<.2)th=0;if(Math.abs(st)<.15)st=0;st=clamp(st,-1,1);dr=sneaking();if(th&&!drlBurn(c,dt*Math.abs(th))){th=0;if(performance.now()-bgyTold>5000){bgyTold=performance.now();toast('沒有煤炭了，越野車開不動')}}}
  const bx=Math.floor(p.x),bz=Math.floor(p.z),bl=getBlock(bx,Math.floor(p.y-.08),bz),wet=boatWater(p.x,p.y+.4,p.z),ice=bl===ICE||bl===PICE;let fx=-Math.sin(c.yaw),fz=-Math.cos(c.yaw),s=c.vx*fx+c.vz*fz,l=c.vx*-fz+c.vz*fx;
  const M=(wet?2.5:BGYSOFT.has(bl)?8.5:isRoad(bl)?19:BGYROAD.has(bl)||bl>=1024?16:12)+(c.bo>0?5:0);c.bo=Math.max(0,c.bo-dt);
  if(c.gr||wet){if(th){if(th*s<0)s+=th*22*dt;else if(Math.abs(s)<(th>0?M:4.5))s+=th*(ice?4:c.bo>0?16:9)*(1.05-Math.abs(s)/(th>0?M:4.5))*dt}else s*=Math.max(0,1-dt*(R?.8:3));if(Math.abs(s)>M)s+=(Math.sign(s)*M-s)*Math.min(1,dt*2);
    const w=-st*2.3*clamp(Math.abs(s)/4.5,0,1)*(s<0?-1:1)/(1+Math.abs(s)/26)*(dr?1.35*clamp(1.25-Math.abs(l)/Math.max(1,Math.abs(s))*1.6,0,1):1)*dt;c.yaw+=w;if(R)P.yaw+=w;const vx=fx*s-fz*l,vz=fz*s+fx*l;fx=-Math.sin(c.yaw);fz=-Math.cos(c.yaw);s=vx*fx+vz*fz;l=vx*-fz+vz*fx;l*=Math.max(0,1-dt*(dr?2.1:ice?.8:8));
    if(dr&&Math.abs(l)>1.4&&s>4){c.df+=dt;if(Math.random()<dt*30)for(const k of[-.6,.6])glowBurst(p.x-fx*.8-fz*k,p.y+.15,p.z-fz*.8+fx*k,c.df>.8?0xffb040:0xd8d8d8,1,.5)}else if(c.df){if(c.df>.8&&R){c.bo=Math.min(1.5,c.df*.7);s+=3;snd('glide');achieve('bgydr')}c.df=0}}
  c.vx=fx*s-fz*l;c.vz=fz*s+fx*l;c.vy=wet?Math.max(c.vy-8*dt,-2):Math.max(c.vy-22*moonG*dt,-32);c.up=Math.max(0,c.up-dt);c.vis*=Math.max(0,1-dt*13);
  const sp=Math.hypot(c.vx,c.vz);let hit=0;const n=Math.max(1,Math.ceil(sp*dt/.35));for(let i=0;i<n;i++){if(bgyGo(c,0,c.vx*dt/n)){c.vx=0;hit=1}if(bgyGo(c,2,c.vz*dt/n)){c.vz=0;hit=1}}
  if(hit&&sp>5&&s>Math.hypot(c.vx,c.vz)+3){c.vx-=fx*s*.2;c.vz-=fz*s*.2;if(R){camShake=Math.max(camShake,.12);snd('break')}}
  const was=c.gr;c.gr=false;const vy=c.vy;if(collideMove(p,.68,1.3,1,c.vy*dt,null)){if(vy<0){c.gr=true;if(c.air>.5&&R)bgyLand(c)}c.vy=0}
  if(c.gr){c.air=0;c.jx=p.x;c.jz=p.z}else{c.air+=dt;// 爬坡之後腳下突然空了：飛出去
    if(was&&c.up>0&&sp>7&&!boxOf(Math.floor(p.x+fx*.5),Math.floor(p.y-.6),Math.floor(p.z+fz*.5))&&!boxOf(Math.floor(p.x+fx*.5),Math.floor(p.y-1.6),Math.floor(p.z+fz*.5))){c.vy=Math.min(9.5,sp*.62);c.up=0;if(R)snd('glide')}}
  const pt=c.gr?c.up>0?.22:0:clamp(c.vy*.045,-.4,.35);c.pit+=(pt-c.pit)*Math.min(1,dt*7);c.rol+=((c.gr?st*Math.min(1,sp/9)*.07:0)-c.rol)*Math.min(1,dt*6);c.st+=(-st*.45-c.st)*Math.min(1,dt*9);c.m.userData.ws.forEach(([a,b],i)=>{if(i<2)a.rotation.y=c.st;b.rotation.x-=s*dt/.33});c.m.userData.C.visible=!R;// 自己開的時候，前面的桿子不擋視線
  bgyPlace(c);if(sp>.05)dirtySave=true;
  if(sp>5&&R)for(const m of[...mobs]){if(m.dead||m.tame||m.owned||m===P.riding||Math.abs(m.p.y-p.y)>1.6||Math.hypot(m.p.x-p.x-fx*.6,m.p.z-p.z-fz*.6)>.9+m.D.w/2||m.hurtT>0)continue;m.v.x+=fx*sp*.7;m.v.z+=fz*sp*.7;m.v.y=5;if(m.D.hostile){hurtMob(m,3+Math.round(sp*.6),P.p);c.vx*=.8;c.vz*=.8}else m.hurtT=.4}
  if(R){const D=((c.yaw-P.yaw+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;if(sp>3)P.yaw+=D*Math.min(1,dt*1.1);P.p.set(p.x-fx*.12,p.y-c.vis-.02,p.z-fz*.12);P.v.set(0,0,0);P.fallY=null;P.water=false;bgySt().d+=sp*dt;if(ST.bgy.d>=5000)achieve('bgy5k');if(sp>1&&c.gr&&Math.random()<dt*sp*1.4)burst(p.x-fx-.5,p.y-.1,p.z-fz-.5,bl||DIRT,1,.8);
    if(ac&&(bgySnd-=dt)<=0){bgySnd=.11;try{const f=52+Math.abs(s)*7+(th?14:0);tone(f,f*1.06,.13,'sawtooth',th?.02:.011)}catch(e){}}}
  else if(p.y<1)removeBoat(c,false)}
function bgyLand(c){const d=Math.hypot(c.pos.x-c.jx,c.pos.z-c.jz);camShake=Math.max(camShake,.08);snd('dig');if(d<6)return;const S=bgySt(),best=d>S.j+.05;if(best){S.j=Math.round(d*10)/10;dirtySave=true}toast('飛了 '+d.toFixed(1)+' 格'+(best?'，新紀錄！':''),best);if(d>=12)achieve('bgyj')}
function tickBgyHud(){const c=inBgy()&&ui===null&&!dead?P.riding:null;if(!c){if(bgyEl)bgyEl.hidden=true;return}if(!bgyEl){bgyEl=document.createElement('div');bgyEl.id='bgyhud';bgyEl.innerHTML='<b></b><i><u></u></i><span></span>';hudCards().prepend(bgyEl)}bgyEl.hidden=false;
  const n=drlHave(),t='時速 '+Math.round(Math.hypot(c.vx,c.vz)*5)+' 公里',s=(survival()?'煤炭 '+n:'燃料無限')+(c.df>.8?'　放開就加速':''),[B,I,S]=bgyEl.children,w=(survival()?clamp(c.fuel/DRLFUEL,0,1)*100:100).toFixed(0)+'%';if(B.textContent!==t)B.textContent=t;if(S.textContent!==s)S.textContent=s;if(I.firstChild.style.width!==w)I.firstChild.style.width=w;bgyEl.classList.toggle('low',survival()&&!n&&c.fuel<10)}
{const f=furnLights;furnLights=function(){f();for(const c of boats)if(c.bgy&&P.riding===c&&daylight<.5)dlAdd(c.pos.x-Math.sin(c.yaw)*3.5,c.pos.y+1.2,c.pos.z-Math.cos(c.yaw)*3.5,0xfff0c0,15,1.1)};const t=tickFurn;tickFurn=function(dt){t(dt);tickBgyHud()}}
addEventListener('load',()=>{const mc=mountCart;mountCart=function(c){if(c&&c.bgy){const s=inv[slot];if(s&&s.id>=DYE&&s.id<DYE+5){if(c.col===s.id-DYE){toast('已經是這個顏色了');return}c.col=s.id-DYE;c.m.userData.o.color.setHex(BGYCOL[c.col]);useSelected(1);refreshHUD();snd('pop');swing();dirtySave=true;return}}mc(c);if(c&&c.bgy&&P.riding===c){P.yaw=c.yaw;P.pitch=0;toast('左右轉彎，蹲下甩尾，跳躍下車。開上坡再衝出去可以飛')}}});
