'use strict';
/* 鑽地車：坐上去按住前進，前面的土石會挖成寬三格、高三格的隧道；抬頭往上鑽，低頭往下鑽。
   燒背包裡的煤炭，礦物收進車斗（下車時搬進背包），一般土石直接絞碎。只鑽得動天然的方塊，碰到蓋好的東西會停下來。
   車的燃料和車斗跟著船一起存檔：boats 的第六格 [燃料秒數, 車斗] */
const DRLDIG=new Set([1,2,3,4,6,7,10,12,14,15,16,17,19,28,36,39,41,51,60,61,63,64,73,84,87,88,107,110,111,112,113,114,118,119,120,134,135,136,141,142,143,146,150,151,153,182,201,202,203,204,231,232,233,234,235,241]),DRLKEEP=new Set([14,15,19,36,41,60,61,64,73,88,153,204,241]),DRLFUEL=45,DRLV=3;
const inDrill=()=>!!(P.riding&&P.riding.drill);let drlEl=null,drlTold=0;
function drillMesh(){const g=new THREE.Group(),M=c=>new THREE.MeshLambertMaterial({color:c}),o=M(0xd86a2a),d=M(0x3e3a38),s=M(0x9aa0a8),y=M(0xe8c040),l=new THREE.MeshBasicMaterial({color:0xfff4c0});
  const b=(W,h,D,x,Y,z,m,p=g)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(W,h,D),m);q.position.set(x,Y,z);p.add(q);return q};
  for(const x of[-.78,.78]){b(.36,.62,2.2,x,.31,.1,d);for(let i=0;i<5;i++)b(.4,.2,.2,x,.31,-.72+i*.41,s)}
  b(1.3,.5,1.9,0,.62,.15,o);b(1.34,.12,1.94,0,.5,.15,y);b(1.2,.3,.3,0,.98,-.7,o);for(const x of[-.6,.6])b(.12,.34,1.2,x,1,.35,o);b(1.3,.6,.7,0,1.1,1.0,d);b(1.36,.08,.76,0,1.42,1.0,y);b(.14,.5,.14,.45,1.6,1.1,d);for(const x of[-.42,.42])b(.2,.2,.08,x,1.02,-.88,l);
  const p=new THREE.Group();p.position.set(0,.72,-1);for(let i=0;i<6;i++){const w=1.02-i*.17,q=b(w,w,.2,0,0,-.1-i*.17,i%2?s:d,p);q.rotation.z=i*.5}g.add(p);g.userData.bit=p;scene.add(g);return g}
function spawnDrill(x,y,z,yaw=0,ex){const c={boat:true,drill:true,pos:new THREE.Vector3(x,y,z),yaw,vx:0,vz:0,vy:0,m:drillMesh(),fuel:ex&&+ex[0]||0,load:ex&&ex[1]&&typeof ex[1]==='object'?ex[1]:{},bite:0,spin:0};boats.push(c);placeBoat(c);dirtySave=true;return c}
function placeDrillAt(h){if(h.n[1]!==1){toast('鑽地車要放在平地上');return false}const x=h.x,y=h.y+1,z=h.z;for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++)for(let u=0;u<2;u++)if(SOLID[getBlock(x+a,y+u,z+c)]){toast('這裡太窄，放不下鑽地車');return false}spawnDrill(x+.5,y,z+.5,Math.round(P.yaw/(Math.PI/2))*Math.PI/2);achieve('drill');return true}
/* 自己放下的方塊（記在編輯紀錄裡）不挖；會自己長、自己落下的泥土、沙子、雪、冰和樹葉例外 */
const DRLSOFT=new Set([GRASS,DIRT,SAND,RSAND,SNOW,ICE,LEAVES,PINE]);
const drlOwn=(x,y,z,b)=>{if(DRLSOFT.has(b))return false;const e=edits.get(K(x>>4,z>>4));return!!e&&e.get((x&15)+(z&15)*CS+y*CSCS)===b};
const drlHave=()=>countItem(COALI)+countItem(CHARCOAL);
function drlBurn(c,dt){if(!survival())return true;if(c.fuel<=0){const id=countItem(COALI)?COALI:countItem(CHARCOAL)?CHARCOAL:0;if(!id)return false;takeItem(id,1);c.fuel+=DRLFUEL;refreshHUD()}c.fuel-=dt;return true}
/* 車頭要挖的範圍：從車身往前 2.1 格、左右各 1.4 格；抬頭時整個往上移一格，低頭往下移一格 */
function drlCells(c,up){const s=-Math.sin(c.yaw),k=-Math.cos(c.yaw),y0=Math.floor(c.pos.y+.05)+up,L=[],x0=Math.floor(c.pos.x),z0=Math.floor(c.pos.z);for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){const x=x0+a,z=z0+b,dx=x+.5-c.pos.x,dz=z+.5-c.pos.z,t=dx*s+dz*k,w=Math.abs(dx*k-dz*s);if(t<(up<0?-1.2:-.9)||t>2.1||w>1.42)continue;for(let u=0;u<3;u++)L.push([x,y0+u,z])}return L}
/* 咬一口；回傳 [挖了幾塊, 有沒有碰到鑽不動的] */
function drlBite(c,up){let n=0,hard=0;const D=[];for(const[x,y,z]of drlCells(c,up)){const b=getBlock(x,y,z);if(b===AIR||b===WATER||y<2)continue;if(b===LAVA||isPlant(b)){D.push([x,y,z,b]);continue}if(!SOLID[b])continue;if(!DRLDIG.has(b)||drlOwn(x,y,z,b)){hard=1;continue}D.push([x,y,z,b])}
  if(!D.length)return[0,hard];batch(()=>{for(const[x,y,z,b]of D)if(setBlock(x,y,z,AIR)){plants.delete(MK(x,y,z));if(!SOLID[b])continue;n++;if(!survival())continue;ST.mined++;if(DRLKEEP.has(b)){for(const[id,q]of drops(b))c.load[id]=(c.load[id]||0)+q;ST.drlOre=(ST.drlOre||0)+1;if(XPORE[b])addXP(1)}}});
  if(n){ST.drlN=(ST.drlN||0)+n;for(let i=0;i<3;i++){const q=D[Math.random()*D.length|0];burst(...q.slice(0,3),q[3],5,1.4)}snd('dig');dirtySave=true;if(ST.drlN>=2000)achieve('drill2')}return[n,hard]}
function drlUnload(c){let left=0,got=0;for(const k in c.load){const n=c.load[k],l=addItem(+k,n);got+=n-l;if(l>0){c.load[k]=l;left+=l}else delete c.load[k]}if(got||left){refreshHUD();toast(left?'背包滿了，車斗裡還有 '+left+' 個':'車斗的 '+got+' 個礦物搬進背包了');dirtySave=true}}
function tickDrill(c,dt){const rider=P.riding===c;let fw=0;
  if(rider){fw=(keys.KeyW?1:0)-(keys.KeyS?1:0)-joy.y;if(Math.abs(fw)<.2)fw=0;c.yaw+=(((P.yaw-c.yaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI)*Math.min(1,dt*2.2)}
  let go=fw&&!dead;if(go&&!drlBurn(c,dt*Math.abs(fw))){go=0;if(performance.now()-drlTold>5000){drlTold=performance.now();toast('沒有煤炭了，鑽地車開不動')}}
  const up=P.pitch>.32?1:P.pitch<-.42?-1:0,s=-Math.sin(c.yaw),k=-Math.cos(c.yaw);c.bite-=dt;
  if(go&&fw>0&&c.bite<=0){c.bite=.26;const[n,hard]=drlBite(c,up);c.dig=n?.5:0;if(n)camShake=Math.max(camShake,.035);if(hard&&!n&&performance.now()-drlTold>4000){drlTold=performance.now();toast('前面的東西鑽不動')}
    if(n)for(const m of[...mobs])if(!m.dead&&!m.tame&&!m.owned&&m.type!=='villager'&&Math.hypot(m.p.x-c.pos.x-s*1.6,m.p.z-c.pos.z-k*1.6)<1.5&&Math.abs(m.p.y-c.pos.y)<2)hurtMob(m,7,P.p)}
  c.dig=Math.max(0,(c.dig||0)-dt);const v=go?fw*(c.dig>0?DRLV:4.6):0,q=Math.min(1,dt*6);c.vx+=(s*v-c.vx)*q;c.vz+=(k*v-c.vz)*q;c.vy=Math.max(c.vy-24*dt,boatWater(c.pos.x,c.pos.y+.4,c.pos.z)?-3:-24);
  let hit=collideMove(c.pos,.85,2,0,c.vx*dt,null);hit=collideMove(c.pos,.85,2,2,c.vz*dt,null)||hit;if(hit&&go&&c.gr)c.vy=8;c.gr=false;if(collideMove(c.pos,.85,2,1,c.vy*dt,null)){if(c.vy<0)c.gr=true;c.vy=0}
  placeBoat(c);c.spin+=((go&&fw>0?16:0)-c.spin)*Math.min(1,dt*4);c.m.userData.bit.rotation.z+=dt*c.spin;const sp=Math.hypot(c.vx,c.vz);if(sp>.05)dirtySave=true;
  if(rider){P.p.set(c.pos.x+Math.sin(c.yaw)*.35,c.pos.y+.42,c.pos.z+Math.cos(c.yaw)*.35);P.v.set(0,0,0);P.fallY=null;P.water=false;P.air=10;P.fire=0;if(sp>1&&Math.random()<dt*7)burst(c.pos.x+Math.sin(c.yaw)*1.1-.5,c.pos.y+1.7,c.pos.z+Math.cos(c.yaw)*1.1-.5,COAL,1,.4)}
  else if(c.pos.y<1)removeBoat(c,false)}
/* 儀表：燃料、車斗、高度 */
function tickDrillHud(){const c=inDrill()&&ui===null&&!dead?P.riding:null;if(!c){if(drlEl)drlEl.hidden=true;return}if(!drlEl){drlEl=document.createElement('div');drlEl.id='drlhud';drlEl.innerHTML='<b></b><i><u></u></i><span></span>';hudCards().prepend(drlEl)}drlEl.hidden=false;
  const n=drlHave(),t=survival()?'煤炭 '+n:'燃料無限',o=Object.values(c.load).reduce((a,b)=>a+b,0),s='車斗 '+o+' 個　高度 '+Math.round(c.pos.y),[B,I,S]=drlEl.children,w=(survival()?clamp(c.fuel/DRLFUEL,0,1)*100:100).toFixed(0)+'%';if(B.textContent!==t)B.textContent=t;if(S.textContent!==s)S.textContent=s;if(I.firstChild.style.width!==w)I.firstChild.style.width=w;drlEl.classList.toggle('low',survival()&&!n&&c.fuel<10)}
{const f=furnLights;furnLights=function(){f();for(const c of boats)if(c.drill&&(P.riding===c||c.spin>1))dlAdd(c.pos.x-Math.sin(c.yaw)*1.4,c.pos.y+1.2,c.pos.z-Math.cos(c.yaw)*1.4,0xfff0c0,15,1.1)};
  const t=tickFurn;tickFurn=function(dt){t(dt);tickDrillHud()};
  const rb=removeBoat;removeBoat=function(c,drop){if(c.drill&&drop)for(const k in c.load)spawnItem(+k,c.load[k],c.px,c.py+.6,c.pz);c.load=c.load&&{};return rb(c,drop)};
  const dm=dismount;dismount=function(){const c=P.riding;dm();if(c&&c.drill)drlUnload(c)}}
addEventListener('load',()=>{const mc=mountCart;mountCart=function(c){mc(c);if(c&&c.drill&&P.riding===c)toast('往前開就會挖隧道；抬頭往上，低頭往下。跳躍下車')};
  // 駕駛艙擋掉一半傷害，岩漿和窒息也不怕
  const d=damage;damage=function(n,why){if(inDrill()&&n<900){if(why&&/岩漿|熔岩|燒|悶|窒息|卡/.test(why))return;n=Math.max(1,Math.round(n*.5))}return d(n,why)}});
