'use strict';
/* 冰封城堡：雪原上的三層城堡，佔 3×3 個區塊，每 7×7 個區塊最多一座。舊世界裡動過的地方附近不會長出來（名單在 ST.frc0）。
   裡面很冷：寒氣（frcC，0～1）會慢慢累積，滿了就一直扣血；靠近點燃的火盆、營火之類的火源會退掉。
   一、二樓各有兩座火盆，旁邊站著結冰的守衛，火一點起來他們就醒了。四座都點著，通往塔頂的冰門才會融化。
   頂樓是冰霜女王：血剩三分之二和三分之一時吹熄大廳的火盆、架起冰盾，要重新點兩座火盆才打得動。
   打倒後記在 ST.frq {區域:哪一天}，三天內城堡不冷，之後她會回來。
   座標：u、w 是離城堡中心幾格，y 是離一樓地板幾格 */
const FRCN=7,FRCR=19,frcCache=new Map(),frcKeep=new Set(),frcKeys=new Set();
const FRCB=[[8,1,-6],[-8,1,-6],[8,9,0],[-8,9,0]],FRCT=[[8,17,0],[-8,17,0],[0,17,8],[0,17,-8]],FRCG=[[11,-11],[10,-11],[11,-10]],FRCC=[[9,1,9,2],[-9,1,9,2],[-9,9,8,2],[9,9,8,2],[-4,17,8,2]];
const FRCL=[[()=>IINGOT,2,7,.7],[()=>EMERALD,1,4,.6],[()=>COALI,4,10,.6],[()=>DIAMOND,1,2,.3],[()=>COCOA,1,2,.5],[()=>PO_HEAL,1,1,.35],[()=>BREAD,2,4,.5],[()=>GINGOT,2,5,.4],[()=>ARROW,6,14,.4],[()=>LEATHER,2,5,.4]];
let fqueen=null,frcCur=null,frcT=0,frcC=0,frcW=0,frcHot=0,frcHurt=0,frcSk=0,frcMk=[],frcSp=[],frcSh=null,frcPh=0,frcStun=0,frcSd=[],frcEl=null,frcTip=0,frcPat=0,frcShM=null,frcCd=0;
function frcMark(list){frcKeep.clear();for(const k of list||[]){const[a,b]=k.split(',').map(Number);for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)frcKeep.add((a+i)+','+(b+j))}frcCache.clear()}
{const sl=seaLoad;seaLoad=function(st,keys){if(!(st&&'frc0'in st))ST.frc0=keys.length?keys:0;frcMark(ST.frc0);return sl(st,keys)};const sm=seaMark;seaMark=function(l){if(!l)frcMark(0);return sm(l)}}
const frcCold=b=>b==='taiga'||b==='icespike';
/* 這個區域的城堡：左上角的區塊、中心、一樓地板的高度。地面高低差太大就不蓋 */
function frcAt(rx,rz){const key=rx+','+rz;if(frcCache.has(key))return frcCache.get(key);let c=null;const wt=ST.wt|0,cx=rx*FRCN+1+Math.floor(hash(rx,961,rz)*4),cz=rz*FRCN+1+Math.floor(hash(rx,962,rz)*4),X=cx*CS+24,Z=cz*CS+24;
  const ok=()=>{if(wt===1||wt===2||hash(rx,963,rz)>=.95||inNether(X)||inVoid(X)||inMagic(X)||!frcCold(column(X,Z).bio))return 0;let lo=H,hi=0;
    for(let a=-18;a<=18;a+=6)for(let b=-18;b<=18;b+=6){const q=column(X+a,Z+b);if(q.h<=SEA+1||!frcCold(q.bio)&&!['mount','plains','cherry'].includes(q.bio))return 0;lo=Math.min(lo,q.h);hi=Math.max(hi,q.h);if(hi-lo>12)return 0}
    if(hi>56||hi-column(X,Z+19).h>6)return 0;
    for(let a=0;a<3;a++)for(let b=0;b<3;b++){if(frcKeep.has((cx+a)+','+(cz+b))||villageAt(cx+a,cz+b)||iglooChunk(cx+a,cz+b)||postChunk(cx+a,cz+b)||isStrong(cx+a,cz+b)||trialChunk(cx+a,cz+b))return 0}return hi};
  const g=ok();if(g)c={key,cx,cz,X,Z,g};frcCache.set(key,c);return c}
const frcOf=(cx,cz)=>frcAt(Math.floor(cx/FRCN),Math.floor(cz/FRCN)),frcChunk=(cx,cz)=>{const c=frcOf(cx,cz);return!!c&&c.cx+1===cx&&c.cz+1===cz};
/* 角塔的門道：沿著對角線、三格寬；a 是離中心多遠 */
const frcLamp=(u,w)=>{const a=Math.abs(u),b=Math.abs(w);return(a===4||a===8)&&(b===4||b===9)||a===8&&!b||!a&&(b===6||b===9)};
const frcWay=(u,w)=>u>0&&w<0&&Math.abs(u+w)<=1?(u-w)/2:-1,frcTile=(u,w)=>BXCO+((u+w)&1?8:0);
/* 城堡裡 (u,y,w) 是什麼方塊；-1 是不管 */
function frcBlk(u,y,w){const au=Math.abs(u),aw=Math.abs(w),m=Math.max(au,aw),q=Math.hypot(au-13,aw-13),r=Math.hypot(u,w),way=frcWay(u,w);
  if(way>=9&&way<=13&&y>=9&&y<=11){if(u===13&&w===-14)return LADDER;return way===10.5||way===11?PICE:AIR}
  if(way>=6&&way<=13&&y>=17&&y<=19)return u===13&&w===-14&&y===17?LADDER:AIR;
  if(q<=4.3){if(y<=22){const lad=u>0&&w<0;if(lad&&u===13&&w===-14&&y>=9&&y<=17)return LADDER;if(lad&&q<=2.4&&y>=9&&y<22&&y!==16&&!(u===13&&w===-15))return AIR;
      return y%8===0||y===22?PICE:SNOWB}const R=4.8*(1-(y-23)/10);return q<=R?PICE:y<=24&&q>3.4&&q<=4.3&&(u+w)&1?SNOWB:-1}
  if(y<=16&&m<=12){
    if(y===0)return m>10?PICE:frcLamp(u,w)?ICELAMP:frcTile(u,w);
    if(m>=11){if(w>0&&w>=11&&(au<=2&&y<=4||au<=1&&y===5))return AIR;if(y===16||y===8)return PICE;const k=Math.min(au,aw);if(k%4===2&&k<10&&(y>=3&&y<=5||y>=11&&y<=13)&&!(w>0&&aw>=11&&k===2&&y<8))return m===12?SGLASS+2:AIR;return k%4===0?PICE:SNOWB}
    if(y===16)return r<1||(au===5||au===0)&&(aw===5||aw===0)?ICELAMP:frcTile(u,w);
    const k=6-w;if(au<=2&&k>=1&&k<=8&&y<=k&&y<8)return y<k?SNOWB:BXST+8;
    if(y===8)return au<=2&&w>=-1&&w<=3?AIR:frcLamp(u,w)||au===3&&w===-1?ICELAMP:frcTile(u,w);
    if(au===3&&y<8&&(w===3||w===-1)&&y<=k+1)return y===k+1?ICELAMP:PICE;
    if(y<8){if(au===6&&(aw===6||aw===1))return y===2||y===5?ICELAMP:PICE;return AIR}
    if(au===5&&!(aw<=1&&y<=11))return y===12?PICE:SNOWB;
    if(y===15&&(au===8&&aw===5||!au&&aw===6))return ICELAMP;
    if(u===-10&&aw>=3&&aw<=5&&y<=11)return y===10&&aw===4?ICELAMP:BOOKSH;if(au===3&&w===10&&y===9)return BARREL;if(au===3&&(w===3||w===-1||w===1)&&y===9)return PICE;return AIR}
  if(y===17&&m===12)return SNOWB;if(y===18&&m===12&&(u+w)&1)return PICE;
  if(y>=17&&y<=24&&r<=11){if(r>9.6){const a=Math.atan2(w,u)*6/Math.PI;return y>=19&&y<=22&&Math.abs(a-Math.round(a))<.13?SGLASS+2:y===17||y===24?PICE:SNOWB}
    if(u===-6&&w===6)return y===17?SNOWB:AIR;if(u<=-6&&w>=6&&u>=-7&&w<=7)return y<=(u===-7&&w===7?21:19)?PICE:AIR;return AIR}
  if(y>=25&&y<=36){const R=11.4*(1-(y-25)/12);if(r<=R)return r>R-1.7?PICE:r<.5&&y===27?ICELAMP:AIR}
  return -1}
function frcGen(ch){const c=frcOf(ch.cx,ch.cz);if(!c||ch.cx<c.cx||ch.cx>c.cx+2||ch.cz<c.cz||ch.cz>c.cz+2)return;const d=ch.data,X0=ch.cx*CS,Z0=ch.cz*CS,g=c.g;
  for(let z=0;z<CS;z++)for(let x=0;x<CS;x++){const u=X0+x-c.X,w=Z0+z-c.Z,au=Math.abs(u),aw=Math.abs(w);if(au>FRCR||aw>FRCR)continue;const h=column(X0+x,Z0+z).h,S=(y,b)=>{if(y>0&&y<H)d[x+z*CS+y*CSCS]=b};
    for(let y=h+1;y<H;y++)S(y,AIR); // 樹和冰刺清掉
    const base=au<=12&&aw<=12||Math.hypot(au-13,aw-13)<=4.3;if(base)for(let y=Math.min(h,g)-1;y<g;y++)S(y,y%3?SNOWB:PICE);
    if(base)for(let y=0;y<=36;y++){const b=frcBlk(u,y,w);if(b>=0){S(g+y,b);if(b===LADDER)meta.set(MK(X0+x,g+y,Z0+z),0);else if(b===BXST+8)meta.set(MK(X0+x,g+y,Z0+z),3)}else if(g+y<=h)S(g+y,AIR)}
    // 正門外的台階，一路走到雪地上
    if(!base&&w>=13&&au<=3){const t=au===3?w===14?1:-99:-(w-13);if(t>-99&&g+t>=h){for(let y=h;y<g+t;y++)S(y,SNOWB);if(au===3){S(g+1,PICE);S(g+2,ICELAMP)}else if(w===13)S(g,PICE);else{S(g+t,BXST+8);meta.set(MK(X0+x,g+t,Z0+z),3)}}}}
  const put=([u,y,w],b,r)=>{const x=c.X+u,z=c.Z+w;if(x>>4!==ch.cx||z>>4!==ch.cz)return;d[(x&15)+(z&15)*CS+(g+y)*CSCS]=b;if(b===CHEST){const k=MK(x,g+y,z);frcKeys.add(k);if(!meta.has(k))meta.set(k,r)}};
  for(const q of[...FRCB,...FRCT])put(q,BRZ0);for(const q of FRCC)put(q,CHEST,q[3])}
{const gc=getChest;getChest=function(k){const n=!chests.has(k),c=gc(k);if(n&&frcKeys.has(k)){c.s[4]={id:TORCH,n:4+Math.floor(Math.random()*5)};for(const[f,a,b,p]of FRCL)if(Math.random()<p){let i;do i=Math.random()*27|0;while(c.s[i]);c.s[i]={id:f(),n:a+Math.floor(Math.random()*(b-a+1))}}achieve('frcbox')}return c}}
/* 站在哪座城堡裡 */
function frcIn(p=P.p){const c=frcOf(Math.floor(p.x)>>4,Math.floor(p.z)>>4);if(!c||p.y<c.g-.5||p.y>c.g+34)return null;const u=Math.abs(p.x-c.X-.5),w=Math.abs(p.z-c.Z-.5);return u<=12.6&&w<=12.6||Math.hypot(u-13,w-13)<=4.4?c:null}
const frcHall=(c,p,r=9.6)=>p.y>c.g+16.5&&p.y<c.g+25&&Math.hypot(p.x-c.X-.5,p.z-c.Z-.5)<r;
const frcCalm=c=>{const d=(ST.frq||{})[c.key];return d!=null&&(ST.days||0)-d<3},frcGet=(c,[u,y,w])=>getBlock(c.X+u,c.g+y,c.Z+w),frcLit=(c,L)=>L.filter(q=>frcGet(c,q)===BRZ1).length;
const frcCrown=()=>!!armor[0]&&armor[0].id===FCROWN;
/* 火盆：身上有火把、打火石或火焰法杖就點得起來 */
const brzParts=m=>[[.3,0,.3,.7,.1,.7,150],[.42,.1,.42,.58,.45,.58,150],[.16,.45,.16,.84,.58,.84,446],[.1,.58,.1,.9,.76,.2,446],[.1,.58,.8,.9,.76,.9,446],[.1,.58,.2,.2,.76,.8,446],[.8,.58,.2,.9,.76,.8,446],...(m?[[.2,.6,.2,.8,.8,.8,447],[.32,.8,.32,.68,1.02,.68,447],[.42,1.02,.42,.58,1.2,.58,447]]:[[.2,.58,.2,.8,.7,.8,448]])];
function brzUse(h){const x=h.x,y=h.y,z=h.z,c=frcIn({x:x+.5,y,z:z+.5});swing();
  if(h.b===BRZ1){if(c){toast('火盆燒得很旺，靠近一點可以取暖');return}setBlock(x,y,z,BRZ0);snd('break');return}
  if(survival()&&![TORCH,FIRE,WFIRE].some(i=>countItem(i))){toast('要有火把或打火石才點得起來');snd('click');return}
  setBlock(x,y,z,BRZ1);snd('fire');glowBurst(x+.5,y+1,z+.5,0xffa040,24,1.6);if(c)achieve('frclit')}
/* 附近有沒有火：火盆、營火、壁爐五格內，火把兩格內 */
function frcWarm(){const x=Math.floor(P.p.x),y=Math.floor(P.p.y+.5),z=Math.floor(P.p.z);let t=0;for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++)for(let c=-1;c<=2;c++){const k=getBlock(x+a,y+c,z+b);if(k===BRZ1||k===CAMPFIRE||k===FIREPL||k===FURNACE_LIT||k===LAVA)return 2;if(k===TORCH&&a*a+b*b<=5)t=1}return t}
function frcChill(dt,c){const cold=c&&!frcCalm(c)&&survival()&&!dead&&diff>0&&!frcCrown();
  if(frcW>0)frcW-=dt;if(!cold||P.fire>0||frcW>0)frcC=Math.max(0,frcC-dt*.25);
  else if(frcHot===2)frcC=Math.max(0,frcC-dt*.14);
  else if(frcHot<1){let k=1/80;for(const a of armor)if(a&&a.id>=LARMOR&&a.id<LARMOR+4)k*=.84;const s=inv[slot];if(s&&s.id===TORCH)k*=.6;if(frcSh)k*=2;const o=frcC;frcC=Math.min(1,frcC+dt*k);
    if(o<.5&&frcC>=.5&&frcTip<2){frcTip=2;toast('手腳開始發冷了，到點燃的火盆旁邊取暖')}}
  if(frcC>=1){P.silkT=Math.max(P.silkT||0,.15);if((frcHurt-=dt)<=0){frcHurt=2.5;damage(1,'凍僵了')}}else frcHurt=Math.min(frcHurt,1);
  if(!frcEl){if(frcC<=0)return;frcEl=document.createElement('div');frcEl.id='frcov';document.body.insertBefore(frcEl,$('#hud'))}
  const v=dead||ui==='menu'?0:frcC;frcEl.style.opacity=Math.min(1,v*1.1).toFixed(2);const hs=$('#hearts'),on=v>.6;if(hs.classList.contains('frcice')!==on)hs.classList.toggle('frcice',on)}
/* 結冰的守衛：外面包一層冰，站著不動；打他或把旁邊的火盆點著就醒 */
const frcIceG=new THREE.BoxGeometry(1.1,2.3,.95),frcIceM=new THREE.MeshLambertMaterial({color:0xa8e0ff,transparent:true,opacity:.42,depthWrite:false});
function frcKnight(x,y,z,i){const m=spawnMob('fknight',x,y,z);m.post=1;m.frc=1;if(i!=null){m.fcs=i+1;m.fyw=m.yaw=Math.atan2(-Math.sign(x-frcCur.X-.5)||0,1);const e=new THREE.Mesh(frcIceG,frcIceM);e.position.y=1.12;m.R.root.add(e);m.fce=e}return m}
function frcWake(m){if(!m.fcs)return;m.fcs=0;m.frozenT=0;if(m.fce){m.R.root.remove(m.fce);m.fce=null}m.angry=1;m.atkT=1;burst(m.p.x-.5,m.p.y+1,m.p.z-.5,PICE,14,2);snd('break');mobSound(m,1)}
{const t=tickMobs;tickMobs=function(dt){const L=mobs.filter(m=>m.fcs);for(const m of L){m.atkT=1;m.frozenT=0;m.v.x=m.v.z=0;m.fx0=m.p.x;m.fz0=m.p.z}t(dt);for(const m of L)if(m.fcs){m.p.x=m.R.root.position.x=m.fx0;m.p.z=m.R.root.position.z=m.fz0;m.yaw=m.R.root.rotation.y=m.fyw;m.walk=0;m.soundT=9;if(m.R.head)m.R.head.rotation.x=0}};
  const h=hurtMob;hurtMob=function(mb,n,from,...r){if(mb.fcs)frcWake(mb);
    if(mb===fqueen&&!mb.dead){if(frcSh){if(from){snd('click');glowBurst(mb.p.x,mb.p.y+1.4,mb.p.z,0xa8e0ff,8,1.4);if(!(frcSh.t>0)){frcSh.t=5;toast('冰盾擋住了！點燃大廳的火盆才能融化它')}}return}
      // 一下打太多也不會跳過冰盾的階段
      if(n<500){if(frcStun>0)n*=1.5;const s=mb.D.hp*(frcPh?1/3:2/3);if(frcPh<2&&mb.hp-n<s)n=Math.max(0,mb.hp-s+.1)}}
    return h(mb,n,from,...r)}}
/* 打到玩家或一起玩的朋友 */
function frcHit(x,y,z,r,n,why,cold){const near=p=>Math.hypot(p.x-x,p.z-z)<r&&Math.abs(p.y-y)<2.4;if(near(P.p)&&!dead){damage(armorHit(n),why);if(survival())frcC=Math.min(1,frcC+cold);return true}if(copHost()&&copP&&near(copP.p)){copVic=fqueen||mobs[0];try{damage(n,why)}finally{copVic=null}return true}return false}
/* 冰刃：扇形射出，撞到牆就碎 */
const frcSdG=new THREE.OctahedronGeometry(.24),frcSdM=new THREE.MeshBasicMaterial({color:0xc8f0ff}),frcSpG=new THREE.ConeGeometry(.42,2.2,6),frcSpM=new THREE.MeshLambertMaterial({color:0xb8e8ff,emissive:0x204860});
function frcShards(m,n){const o=new THREE.Vector3(m.p.x,m.p.y+1.6,m.p.z),t=copHost()&&copP&&copP.p.distanceTo(m.p)<P.p.distanceTo(m.p)?copP.p:P.p,d=new THREE.Vector3(t.x-o.x,t.y+1-o.y,t.z-o.z).normalize(),a0=Math.atan2(d.x,d.z),l=Math.hypot(d.x,d.z);m.swing=.3;snd('glide');
  for(let i=0;i<n;i++){const a=a0+(i-(n-1)/2)*.2,e=new THREE.Mesh(frcSdG,frcSdM);e.scale.set(.7,.7,2.2);e.rotation.y=a;e.position.copy(o);scene.add(e);frcSd.push({e,v:new THREE.Vector3(Math.sin(a)*l,d.y,Math.cos(a)*l).multiplyScalar(12.5),t:2.4})}}
function tickShards(dt){for(let i=frcSd.length-1;i>=0;i--){const s=frcSd[i],p=s.e.position;s.t-=dt;p.addScaledVector(s.v,dt);let end=s.t<=0||SOLID[getBlock(Math.floor(p.x),Math.floor(p.y),Math.floor(p.z))];
    if(!end&&Math.hypot(P.p.x-p.x,P.p.z-p.z)<.6&&p.y>P.p.y-.2&&p.y<P.p.y+2&&shieldBlock(p.x-s.v.x,p.z-s.v.z))end=true;if(!end&&frcHit(p.x,p.y-1,p.z,.62,5,'被冰刃割傷了',.08))end=true;
    if(end){glowBurst(p.x,p.y,p.z,0xc8f0ff,5,1);scene.remove(s.e);frcSd.splice(i,1)}}
  for(let i=frcSp.length-1;i>=0;i--){const s=frcSp[i];s.t+=dt;s.e.position.y=s.y-1.1+Math.min(1,s.t*9)*2.1-Math.max(0,s.t-.7)*5;if(s.t>1.2){scene.remove(s.e);frcSp.splice(i,1)}}}
function frcSpike(x,y,z){for(let i=0;i<5;i++){const e=new THREE.Mesh(frcSpG,frcSpM),a=i*1.57,r=i?.95:0;e.position.set(x+Math.cos(a)*r,y-1.1,z+Math.sin(a)*r);e.scale.setScalar(i?.7:1.15);e.rotation.set(i?Math.sin(a)*.3:0,0,i?-Math.cos(a)*.3:0);scene.add(e);frcSp.push({e,y,t:i?-.04*i:0})}snd('break');glowBurst(x,y+.6,z,0xc8f0ff,14,2)}
function frcBoss(c){fqueen=spawnMob('fqueen',c.X-3.5,c.g+17.05,c.Z+4.5);fqueen.angry=1;fqueen.post=1;frcSk=3;frcPh=0;frcSh=null;frcStun=0;frcMk=[];camShake=.5;snd('boom');toast('冰霜女王從王座上站了起來！',true)}
function frcShield(c){frcPh++;frcSh={t:0};batch(()=>{for(const q of FRCT)if(frcGet(c,q)===BRZ1)setBlock(c.X+q[0],c.g+q[1],c.Z+q[2],BRZ0)});for(let k=0;k<2;k++){const a=Math.random()*6.28,m=frcKnight(c.X+.5+Math.cos(a+k*3)*5,c.g+17.05,c.Z+.5+Math.sin(a+k*3)*5);m.angry=1}
  frcMk=[];camShake=.5;snd('boom');mobSound(fqueen,1);toast('女王吹熄了火盆，架起冰盾！點燃兩座火盆融化它',true);if(!frcShM){frcShM=new THREE.Mesh(new THREE.IcosahedronGeometry(1.75,1),new THREE.MeshLambertMaterial({color:0x9adcff,emissive:0x2a6a90,transparent:true,opacity:.38,depthWrite:false,flatShading:true}))}scene.add(frcShM)}
function frcGone(back){if(fqueen&&back&&mobs.includes(fqueen))removeMob(fqueen);fqueen=null;frcSh=null;frcMk=[];if(frcShM)scene.remove(frcShM);if(back)for(const m of[...mobs])if(m.frc&&!m.fcs&&m.p.y>frcCur.g+16)removeMob(m);$('#bossbar').hidden=true}
function frcWin(){const p=fqueen.p,x=p.x,y=p.y,z=p.z;(ST.frq||(ST.frq={}))[frcCur.key]=ST.days||0;dirtySave=true;achieve('fqueen');toast('打倒了冰霜女王！城堡裡的寒氣散去了',true);snd('levelup');spawnXP(x,y+1,z,85);const N=ST.frn=(ST.frn||0)+1;spawnItem(FHRT,1,x,y+1,z);if(N===1||Math.random()<.3)spawnItem(FCROWN,1,x,y+1,z,0,0,0,IT[FCROWN].dur);spawnItem(DIAMOND,3,x,y+1,z);spawnItem(EMERALD,8,x,y+1,z);for(let i=0;i<5;i++)glowBurst(x,y+i*.5,z,0xa8e8ff,18,2.4)}
function frcFight(dt,c){const k=fqueen,p=k.p,bar=$('#bossbar');if(k.dead||!mobs.includes(k)){const won=k.hp<=0;if(won)frcWin();frcGone();return}
  k.awayT=c&&P.p.y>c.g+14?0:(k.awayT||0)+dt;if(dead||k.awayT>3||!survival()||diff===0){frcGone(true);if(!dead)toast('冰霜女王坐回王座上了');return}if(!c)c=frcCur;
  bar.hidden=ui!==null;$('#bossname').textContent=frcSh?'冰霜女王・冰盾':'冰霜女王';const f=Math.max(0,k.hp/k.D.hp);$('#bossfill').style.width=f*100+'%';
  // 不會被打出大廳
  const dx=p.x-c.X-.5,dz=p.z-c.Z-.5,r=Math.hypot(dx,dz);if(r>8.8){p.x=c.X+.5+dx/r*8.7;p.z=c.Z+.5+dz/r*8.7}if(p.y<c.g+16.5)p.y=c.g+17.05;
  if(!frcSh&&frcPh<2&&k.hp<=k.D.hp*(frcPh?1/3:2/3)+.2)frcShield(c);
  if(frcSh){if(frcSh.t>0)frcSh.t-=dt;frcShM.position.set(p.x,p.y+1.35,p.z);frcShM.rotation.y+=dt*.8;if(frcLit(c,FRCT)>=2){frcSh=null;scene.remove(frcShM);frcStun=3.5;frcSk=4.5;burst(p.x-.5,p.y+1,p.z-.5,PICE,30,3);snd('break');camShake=.4;toast('冰盾融化了，快趁現在！',true)}}
  if(frcStun>0){frcStun-=dt;k.v.x=k.v.z=0;k.atkT=.5;if(Math.random()<dt*14)glowBurst(p.x,p.y+2.4,p.z,0xffe080,1,.6)}
  for(let i=frcMk.length-1;i>=0;i--){const q=frcMk[i];q.t-=dt;q.g-=dt;if(q.g<=0){q.g=.12;for(let j=0;j<8;j++){const a=j/8*6.283+q.t;glowBurst(q.x+Math.cos(a)*1.7,q.y+.12,q.z+Math.sin(a)*1.7,0x60c8ff,1,.35)}}if(q.t<=0){frcMk.splice(i,1);frcSpike(q.x,q.y,q.z);frcHit(q.x,q.y,q.z,1.85,8,'被地上竄出的冰錐刺中了',.12)}}
  if(frcStun<=0&&(frcSk-=dt)<=0&&p.distanceTo(P.p)<22){const half=frcPh>0;frcSk=(half?2.6:3.4)*(frcSh?1.4:1);if(p.distanceTo(P.p)>5&&Math.random()<.6)frcShards(k,half?7:5);else for(let i=0;i<(half?4:3);i++)frcMk.push({x:P.p.x+(i?(Math.random()-.5)*7:0),y:c.g+17,z:P.p.z+(i?(Math.random()-.5)*7:0),t:1.05+i*.22,g:0})}}
/* 城堡裡的燈是冷白色的；點燃的火盆周圍還是暖的 */
const frcLampA=new THREE.Color(1,.83,.62),frcLampB=new THREE.Color(.8,.95,1.1);let frcLk=0,frcNear=null;
function frcLamp2(dt,c){const o=frcLk;frcLk=clamp(frcLk+(c?dt:-dt)*1.6,0,1);if(o!==frcLk)matO.uniforms.lampC.value.copy(frcLampA).lerp(frcLampB,frcLk)}
{const f=furnLights;furnLights=function(){f();const c=frcIn();if(c)for(const q of P.p.y>c.g+16?FRCT:FRCB)if(frcGet(c,q)===BRZ1)dlAdd(c.X+q[0]+.5,c.g+q[1]+1.2,c.Z+q[2]+.5,0xff9a3c,8.5,1.1)}}
function tickFrc(dt){tickShards(dt);const c=frcIn(),guest=copGuest();if(c)frcCur=c;if(frcCd>0)frcCd-=dt;frcChill(dt,c);frcLamp2(dt,c||frcNear);if(fqueen)frcFight(dt,c);
  if((frcT-=dt)>0)return;frcT=.5;{const q=frcOf(Math.floor(P.p.x)>>4,Math.floor(P.p.z)>>4);frcNear=q&&Math.hypot(P.p.x-q.X,P.p.z-q.Z)<30?q:null}if(!c||dead){if(!c)frcTip=0;return}frcHot=frcWarm();if(!survival())return;achieve('frcin');if(frcTip<1&&!frcCalm(c)&&diff>0&&!frcCrown()){frcTip=1;toast('這裡冷得刺骨，記得找火盆取暖')}
  // 四座火盆都點著，冰門就融化
  if(FRCG.some(([u,w])=>getBlock(c.X+u,c.g+9,c.Z+w)===PICE)&&frcLit(c,FRCB)===4){batch(()=>{for(const[u,w]of FRCG)for(let y=9;y<12;y++){if(getBlock(c.X+u,c.g+y,c.Z+w)!==PICE)continue;setBlock(c.X+u,c.g+y,c.Z+w,AIR);burst(c.X+u,c.g+y,c.Z+w,PICE,6,1.4)}});snd('break');snd('levelup');toast('冰門融化了！二樓角落的梯子可以上塔頂',true)}
  if(guest||diff===0)return;const fl=P.p.y>c.g+16?2:P.p.y>c.g+7.5?1:0;let n=0;const st=new Set();
  for(const m of[...mobs]){if(m.fcs){st.add(m.fcs);if(frcGet(c,FRCB[m.fcs-1>>1])===BRZ1)frcWake(m);continue}if(m.type==='fknight')n++;else if(m.D.hostile&&m!==fqueen&&!m.tame&&!m.elite&&!m.bnt&&m.hp>=m.D.hp&&frcIn(m.p)===c)removeMob(m)}
  if(!frcCalm(c))FRCB.forEach((q,i)=>{if(frcGet(c,q)!==BRZ0)return;for(let k=0;k<2;k++)if(!st.has(i*2+k+1)){const x=c.X+q[0]+.5,z=c.Z+q[2]+(k?2.6:-1.6);if(loadedAt(Math.floor(x),Math.floor(z))&&Math.hypot(x-P.p.x,z-P.p.z)>2)frcKnight(x,c.g+q[1]+.05,z,i*2+k)}});
  // 走動的守衛，數量不多
  if(!frcCalm(c)&&fl<2&&!fqueen&&n<diff&&(frcPat-=.5)<=0){for(let i=0;i<20;i++){const u=Math.floor(Math.random()*19)-9,w=Math.floor(Math.random()*19)-9,x=c.X+u,y=c.g+(fl?9:1),z=c.Z+w;if(Math.hypot(x-P.p.x,z-P.p.z)<9||getBlock(x,y,z)!==AIR||getBlock(x,y+1,z)!==AIR||!SOLID[getBlock(x,y-1,z)])continue;frcKnight(x+.5,y+.05,z+.5);frcPat=14;break}}
  if(!fqueen&&frcHall(c,P.p,8.6)&&!frcCalm(c))frcBoss(c)}
function clearFrc(){fqueen=null;frcCur=null;frcSh=null;frcMk=[];frcC=0;frcW=0;frcTip=0;for(const s of[...frcSd,...frcSp])scene.remove(s.e);frcSd=[];frcSp=[];if(frcShM)scene.remove(frcShM);frcKeys.clear();frcCache.clear()}
{const ck=clearKraken;clearKraken=function(){ck();clearFrc()};const t=tickMaze;tickMaze=function(dt){t(dt);tickFrc(dt)};const an=areaName;areaName=function(){return frcIn()?'冰封城堡':an()};
  // 熱可可：暖和一分半鐘
  const e=eat;eat=function(s){const id=s.id,v=e(s);if(v&&id===COCOA){frcC=0;frcW=90}return v};
  // 霜刃：同一隻打到第三下會結冰
  const am=attackMob;attackMob=function(mb){const s=inv[slot],on=s&&s.id===FBLADE;am(mb);if(!on||mb.dead)return;glowBurst(mb.p.x,mb.p.y+mb.D.h*.6,mb.p.z,0xb0e8ff,6,1);mb.fbn=(mb.fbn||0)+1;if(mb.fbn%3===0&&!mb.D.boss&&!mb.tame){mb.frozenT=2.5;mb.atkT=Math.max(mb.atkT,2.5);snd('break')}};
  // 冰晶王冠：被打中時凍住身邊的敵人，八秒一次
  const d=damage;damage=function(n,why){const h=P.hp,v=d(n,why);if(!copVic&&P.hp<h&&frcCrown()&&frcCd<=0){let c=0;for(const m of mobs)if(m.D.hostile&&!m.dead&&!m.tame&&m.p.distanceTo(P.p)<4){if(!m.D.boss){m.frozenT=2.5;m.atkT=Math.max(m.atkT,2.5)}c++}if(c){frcCd=8;snd('break');for(let i=0;i<16;i++)glowBurst(P.p.x+Math.cos(i*.39)*2.4,P.p.y+.3,P.p.z+Math.sin(i*.39)*2.4,0xb0e8ff,1,.8)}}return v};
  const rm=repairMat;repairMat=function(id){return id===FBLADE||id===FCROWN?DIAMOND:rm(id)};POLY_IMMUNE.add('fqueen');
  ARNB.fqueen=['冰霜女王',FCROWN,240,'fqueen'];ARNT.fqueen=3.4;ARNA.fqueen=(m,half)=>{if(m.p.distanceTo(P.p)>5&&Math.random()<.6)frcShards(m,half?7:5);else for(let i=0;i<(half?4:3);i++)arnMark(P.p.x+(i?(Math.random()-.5)*8:0),P.p.z+(i?(Math.random()-.5)*8:0),1.9,1.05+i*.2,0x60c8ff,8,'被地上竄出的冰錐刺中了');if(half&&mobs.filter(o=>o.arnA&&!o.dead).length<2)arnAdd('fknight',1)};
  const ac2=arnClean;arnClean=function(){ac2();for(const s of[...frcSd,...frcSp])scene.remove(s.e);frcSd=[];frcSp=[]}}
