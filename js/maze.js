'use strict';
/* 沙漠地宮：沙漠底下 11×11 格的迷宮，佔 3×3 個區塊。地面有一座小石亭，順著梯子下去；死路有寶箱，地上有飛箭機關，
   中央是法老王的墓室。每 8×8 個區塊最多一座，形狀由種子決定。舊世界裡動過的區塊附近不會長出來（名單在 ST.maz0）。
   打倒法老王後三天會再出現，記在 ST.mz {區域:哪一天}。法老面具：戴著能夜視，在沙地上走得快 */
const MZR=8,MZY=12,MZN=11,MZO=2,MZW=MZN*4,mzCache=new Map(),mzKeep=new Set(),mzKeys=new Set();
let pharaoh=null,mzCur=null,mzT=0,mzSkill=0,mzCast=null,mzCall=0,mzDart=new Set();
const MZLOOT=[[()=>GINGOT,2,6,.7],[()=>EMERALD,1,4,.5],[()=>BONE,2,5,.5],[()=>DIAMOND,1,2,.25],[()=>PO_HEAL,1,1,.3],[()=>SHERD,1,2,.35],[()=>BREAD,2,4,.4],[()=>ARROW,6,14,.4],[()=>MAP,1,1,.12],[()=>NAMETAG,1,1,.15],[()=>TORCH,4,10,.5]];
function mazeMark(list){mzKeep.clear();for(const k of list||[]){const[a,b]=k.split(',').map(Number);for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)mzKeep.add((a+i)+','+(b+j))}mzCache.clear()}
{const sl=seaLoad;seaLoad=function(st,keys){if(!(st&&'maz0'in st))ST.maz0=keys.length?keys:0;mazeMark(ST.maz0);return sl(st,keys)};const sm=seaMark;seaMark=function(l){if(!l)mazeMark(0);return sm(l)}}
/* 這個區域的地宮：左上角的區塊、入口、每格開哪些牆。o[i] 的位元 1 往 +x 通、2 往 +z 通 */
function mazeAt(rx,rz){const key=rx+','+rz;if(mzCache.has(key))return mzCache.get(key);let m=null;const cx=rx*MZR+1+Math.floor(hash(rx,951,rz)*5),cz=rz*MZR+1+Math.floor(hash(rx,952,rz)*5),X=cx*CS,Z=cz*CS;
  const ok=()=>{if(hash(rx,953,rz)>=.85||inNether(X)||inVoid(X)||inMagic(X)||column(X+24,Z+24).bio!=='desert')return false;for(let a=0;a<3;a++)for(let b=0;b<3;b++){if(column(X+a*16+8,Z+b*16+8).h<=SEA||mzKeep.has((cx+a)+','+(cz+b)))return false;if(templeChunk(cx+a,cz+b)||isStrong(cx+a,cz+b)||trialChunk(cx+a,cz+b)||echoHall(cx+a,cz+b))return false}return column(X+MZO+22,Z+MZO+2).bio==='desert'};
  if(ok()){const o=new Uint8Array(MZN*MZN),seen=new Uint8Array(MZN*MZN),I=(a,b)=>a+b*MZN;let q=1;const R=()=>hash(X+q++,954,Z);for(let a=4;a<7;a++)for(let b=4;b<7;b++)seen[I(a,b)]=1;const st=[[5,0]];seen[I(5,0)]=1;
    while(st.length){const[a,b]=st[st.length-1],L=[[1,0],[-1,0],[0,1],[0,-1]].filter(([i,j])=>a+i>=0&&b+j>=0&&a+i<MZN&&b+j<MZN&&!seen[I(a+i,b+j)]);if(!L.length){st.pop();continue}const[i,j]=L[Math.floor(R()*L.length)];if(i)o[I(Math.min(a,a+i),b)]|=1;else o[I(a,Math.min(b,b+j))]|=2;seen[I(a+i,b+j)]=1;st.push([a+i,b+j])}
    // 多打通幾面牆，繞錯路時不用整段走回頭；墓室的門開在入口的對面
    for(let k=0;k<9;k++){const a=Math.floor(R()*(MZN-1)),b=Math.floor(R()*MZN);if(![a,a+1].some(v=>v>3&&v<7)||b<4||b>6)o[I(a,b)]|=1}o[I(5,6)]|=2;m={key,cx,cz,X:X+MZO,Z:Z+MZO,o}}
  mzCache.set(key,m);return m}
const mazeOf=(cx,cz)=>mazeAt(Math.floor(cx/MZR),Math.floor(cz/MZR)),mzRoom=(a,b)=>a>=4&&a<7&&b>=4&&b<7;
const mazeChunk=(cx,cz)=>{const m=mazeOf(cx,cz);return!!m&&m.cx+1===cx&&m.cz===cz};
/* 迷宮座標 (u,w) 這一格是不是牆 */
function mzWall(m,u,w){const a=u>>2,b=w>>2,r=u&3,s=w&3;if(u<=0||w<=0||u>=MZW||w>=MZW)return true;if(u>16&&u<28&&w>16&&w<28)return false;if(r&&s)return false;if(!r&&!s)return true;return r?!(m.o[a+(b-1)*MZN]&2):!(m.o[a-1+b*MZN]&1)}
const mzOpen=(m,a,b)=>[[2,0],[-2,0],[0,2],[0,-2]].filter(([i,j])=>!mzWall(m,a*4+2+i,b*4+2+j));
function mazeGen(ch){const m=mazeOf(ch.cx,ch.cz);if(!m||ch.cx<m.cx||ch.cx>m.cx+2||ch.cz<m.cz||ch.cz>m.cz+2)return;const d=ch.data,X0=ch.cx*CS,Z0=ch.cz*CS,S=(x,y,z,b)=>{x-=X0;z-=Z0;if(x>=0&&z>=0&&x<CS&&z<CS&&y>0&&y<H)d[x+z*CS+y*CSCS]=b};
  for(let z=0;z<CS;z++)for(let x=0;x<CS;x++){const u=X0+x-m.X,w=Z0+z-m.Z;if(u<0||w<0||u>MZW||w>MZW)continue;const wall=mzWall(m,u,w),room=u>16&&u<28&&w>16&&w<28,top=room||u>15&&u<29&&w>15&&w<29?MZY+7:MZY+4,X=X0+x,Z=Z0+z;
    S(X,MZY,Z,room&&(u+w)%2===0?CSAND:SANDSTONE);for(let y=MZY+1;y<top;y++)S(X,y,Z,wall?(y===MZY+2&&hash(X,955,Z)<.18?CSAND:SANDSTONE):AIR);S(X,top,Z,SANDSTONE)}
  for(let b=0;b<MZN;b++)for(let a=0;a<MZN;a++){if(mzRoom(a,b)||a===5&&b===0)continue;const X=m.X+a*4+2,Z=m.Z+b*4+2,O=mzOpen(m,a,b),h=hash(X,956,Z);
    if(O.length===1&&h<.55){S(X,MZY+1,Z,CHEST);const k=MK(X,MZY+1,Z);if(X>>4===ch.cx&&Z>>4===ch.cz){mzKeys.add(k);if(!meta.has(k))meta.set(k,O[0][0]>0?1:O[0][0]<0?3:O[0][1]>0?0:2)}}
    else if(h<.17)S(X,MZY+1,Z,PLATE);else if(h<.3)S(X-1,MZY+1,Z-1,TORCH);else if(h<.36)S(X+1,MZY+3,Z+1,COBWEB)}
  // 墓室：四根柱子、中央的石棺和四個寶箱
  const cx=m.X+22,cz=m.Z+22;for(const i of[-4,4])for(const j of[-4,4]){for(let y=1;y<7;y++)S(cx+i,MZY+y,cz+j,CSAND);S(cx+i-Math.sign(i),MZY+1,cz+j,LANTERN)}
  for(let i=-1;i<=1;i++)for(let j=-2;j<=2;j++)S(cx+i,MZY+1,cz+j,j===-2||j===2?CSAND:SANDSTONE);S(cx,MZY+2,cz-2,GLOW);
  for(const[i,j,r]of[[-5,0,1],[5,0,3]]){S(cx+i,MZY+1,cz+j,CHEST);if((cx+i)>>4===ch.cx&&(cz+j)>>4===ch.cz){const k=MK(cx+i,MZY+1,cz+j);mzKeys.add(k);if(!meta.has(k))meta.set(k,r)}}
  // 入口：從地面的石亭一路梯子到底，梯子背靠 -z 的石柱
  const ex=m.X+22,ez=m.Z+2,g=column(ex,ez).h;for(let y=MZY+4;y<=g;y++)for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)S(ex+i,y,ez+j,SANDSTONE);
  for(let y=MZY+1;y<=g;y++){S(ex,y,ez-1,SANDSTONE);S(ex,y,ez,LADDER);if(ex>>4===ch.cx&&ez>>4===ch.cz)meta.set(MK(ex,y,ez),0)}
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){for(let y=1;y<=4;y++)S(ex+i,g+y,ez+j,Math.abs(i)===2&&Math.abs(j)===2&&y<4?SANDSTONE:y===4?(i||j?SANDSTONE:CSAND):AIR);if(Math.max(Math.abs(i),Math.abs(j))===2)for(let y=0;y>-4;y--)S(ex+i,g+y,ez+j,SANDSTONE)}S(ex-1,g+1,ez+1,TORCH)}
{const gc=getChest;getChest=function(k){const n=!chests.has(k),c=gc(k);if(n&&mzKeys.has(k)){for(const[f,a,b,p]of MZLOOT)if(Math.random()<p){let i;do i=Math.random()*27|0;while(c.s[i]);c.s[i]={id:f(),n:a+Math.floor(Math.random()*(b-a+1))}}achieve('maze')}return c}}
/* 玩家在哪座地宮裡 */
function mazeIn(p=P.p){if(p.y<MZY||p.y>MZY+7)return null;const m=mazeOf(Math.floor(p.x)>>4,Math.floor(p.z)>>4);return m&&p.x>=m.X&&p.z>=m.Z&&p.x<=m.X+MZW+1&&p.z<=m.Z+MZW+1?m:null}
const mzMask=()=>!!armor[0]&&armor[0].id===PMASK,mzSand=()=>{if(!mzMask()||!P.ground)return false;const b=getBlock(Math.floor(P.p.x),Math.floor(P.p.y-.05),Math.floor(P.p.z));return b===SAND||b===RSAND||b===SANDSTONE||b===CSAND};
function mzTrap(){const x=Math.floor(P.p.x),y=Math.floor(P.p.y+.05),z=Math.floor(P.p.z),k=MK(x,y,z);if(getBlock(x,y,z)!==PLATE){mzDart.clear();return}if(mzDart.has(k))return;mzDart.add(k);
  const D=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>{let n=1;while(n<9&&!SOLID[getBlock(x+a*n,y+1,z+b*n)])n++;return[a,b,n]}).sort((p,q)=>q[2]-p[2])[0],[a,b,n]=D;snd('click');toast('踩到機關了！');for(let i=0;i<3;i++)shootArrow(new THREE.Vector3(x+.5+a*(n-.7),y+.5+i*.45,z+.5+b*(n-.7)),new THREE.Vector3(-a,.05,-b),20,{D:{dmg:4,why:'被地宮的飛箭射中了'},dead:true})}
function mzWake(m){pharaoh=spawnMob('pharaoh',m.X+22.5,MZY+3.05,m.Z+22.5);pharaoh.angry=1;mzSkill=4;mzCast=null;mzCall=0;camShake=.6;snd('boom');toast('法老王從石棺裡站起來了！',true)}
function mzMummy(m,n,near){let c=0;for(let i=0;i<40&&c<n;i++){const a=Math.random()*MZN|0,b=Math.random()*MZN|0,x=near?m.X+22.5+(Math.random()-.5)*8:m.X+a*4+2.5,z=near?m.Z+22.5+(Math.random()-.5)*8:m.Z+b*4+2.5;if(!near&&(mzRoom(a,b)||a===5&&b===0))continue;const d=Math.hypot(x-P.p.x,z-P.p.z);if(!near&&(d<9||d>26)||near&&d<2||getBlock(Math.floor(x),MZY+1,Math.floor(z))!==AIR)continue;const q=spawnMob('mummy',x,MZY+1.05,z);q.mz=1;c++}}
function mzEnd(){const p=pharaoh.p;(ST.mz||(ST.mz={}))[mzCur.key]=ST.days||0;dirtySave=true;achieve('pharaoh');toast('打倒了法老王！',true);snd('levelup');spawnXP(p.x,p.y+1,p.z,80);const N=ST.mzn=(ST.mzn||0)+1;if(N===1||Math.random()<.3)spawnItem(PMASK,1,p.x,p.y+1,p.z,0,0,0,IT[PMASK].dur);spawnItem(DIAMOND,2,p.x,p.y+1,p.z);spawnItem(GINGOT,8,p.x,p.y+1,p.z);spawnItem(EMERALD,6,p.x,p.y+1,p.z);for(let i=0;i<5;i++)glowBurst(p.x,p.y+i*.5,p.z,0xffd060,18,2.4)}
function tickMaze(dt){if(mzMask()&&survival()&&!dead&&(P.fx.night||0)<12)P.fx.night=20;const m=mazeIn();
  if(pharaoh)mzFight(dt,m);if(!m||dead){if(!pharaoh)mzCur=null;return}mzCur=m;if(!survival())return;mzTrap();mzT-=dt;if(mzT>0)return;mzT=1;if(diff===0)return;achieve('mazein');
  // 地宮裡只有木乃伊：一般的怪物換掉，數量維持在幾隻
  let n=0;for(const q of[...mobs])if(mazeIn(q.p)===m){if(q.type==='mummy')n++;else if(q.D.hostile&&q!==pharaoh&&!q.tame&&!q.elite&&q.hp>=q.D.hp)removeMob(q)}if(n<3+diff&&!pharaoh)mzMummy(m,1);
  if(!pharaoh&&Math.abs(P.p.x-m.X-22.5)<5.4&&Math.abs(P.p.z-m.Z-22.5)<5.4){const D=(ST.mz||{})[m.key];if(D==null||(ST.days||0)-D>=3)mzWake(m)}}
/* 法老王：平常追著打；每隔幾秒讓玩家腳下的沙子冒光，一秒多之後炸開，要趕快離開；血剩三分之二和三分之一時各叫兩隻木乃伊 */
function mzFight(dt,m){const k=pharaoh,p=k.p,bar=$('#bossbar');if(k.dead||!mobs.includes(k)){if(k.hp<=0)mzEnd();pharaoh=null;mzCast=null;bar.hidden=true;return}
  k.awayT=m?0:(k.awayT||0)+dt;if(dead||k.awayT>3||!survival()||diff===0){removeMob(k);pharaoh=null;mzCast=null;bar.hidden=true;for(const q of[...mobs])if(q.mz)removeMob(q);if(!dead)toast('法老王回到石棺裡了');return}
  bar.hidden=ui!==null;$('#bossname').textContent='法老王';const f=Math.max(0,k.hp/k.D.hp);$('#bossfill').style.width=f*100+'%';if(f<(mzCall?.34:.67)&&mzCall<2){mzCall++;mzMummy(mzCur,2,true);toast('法老王召喚了木乃伊');mobSound(k,.6)}
  if(mzCast){const c=mzCast;c.t-=dt;c.g-=dt;if(c.g<=0){c.g=.12;for(let i=0;i<9;i++){const a=i/9*6.283+c.t;glowBurst(c.x+Math.cos(a)*2.2,c.y+.12,c.z+Math.sin(a)*2.2,0xffb040,1,.35)}}
    if(c.t<=0){mzCast=null;mzSkill=f<.5?3:4.6;snd('boom');camShake=Math.max(camShake,.3);for(let i=0;i<4;i++)burst(c.x-.5,c.y+i*.5,c.z-.5,SAND,10,2.4);if(Math.hypot(P.p.x-c.x,P.p.z-c.z)<2.4&&Math.abs(P.p.y-c.y)<2.5){damage(armorHit(9),'被法老王的流沙炸飛了');P.v.y=8}}}
  else if((mzSkill-=dt)<=0&&p.distanceTo(P.p)<14)mzCast={x:P.p.x,y:P.p.y,z:P.p.z,t:f<.5?1:1.25,g:0}}
function clearMaze(){pharaoh=null;mzCast=null;mzCur=null;mzKeys.clear();mzCache.clear()}
{const ck=clearKraken;clearKraken=function(){ck();clearMaze()}}
{const an=areaName;areaName=function(){return mazeIn()?'沙漠地宮':an()}}
