'use strict';
/* 羽蛇神廟：叢林裡的階梯金字塔，佔 3×3 個區塊，每 6×6 個區塊最多一座。舊世界裡動過的地方附近不會長出來（名單在 ST.qz0）。
   從塔頂的小廟往下走：毒箭走廊 → 踩了會塌的石板 → 會追人的滾石 → 最底層的大廳。
   大廳裡是羽蛇神：鱗片很硬，要躲在石柱後面引牠撞上去，撞昏了才打得動。
   打倒後記在 ST.qzq {區域:哪一天}，三天後牠會再回來；大廳後面的捷徑打開後就一直開著。
   座標：u、w 是離神廟中心幾格，y 是離地面幾格（地底是負的） */
const QZLN=6,QZLY=-20,QZLH=43,qzlCache=new Map(),qzlKeep=new Set(),qzlKeys=new Set();
const QZLC=[[-3,13,-3,2],[-4,-5,-8,2],[4,1,-10,2],[14,-6,12,2],[0,-18,-9,2]],QZLP6=[[6,0],[3,5],[-3,5],[-6,0],[-3,-5],[3,-5]],QZLG=[[0,-18,-11],[0,-17,-11],[0,1,-15],[0,2,-15]],QZLV=[0,3,6];
const QZLR=['ccc.cccc.cL','.cc.cc.ccc.','.c...c..cc.','.cc.#cc....','..cc.cc.c..','...c..c.cc.','...........','.cc.c..cc..','.c#cc.c.cc.','..c...cc.c.','...........','cc.ccc.cc.c','ccccccccccc'];
const QZLL=[[()=>GINGOT,2,6,.7],[()=>EMERALD,1,5,.65],[()=>MELONS,3,8,.5],[()=>BAMBOO,4,10,.5],[()=>DIAMOND,1,2,.3],[()=>PO_JUMP,1,1,.35],[()=>PO_HEAL,1,1,.35],[()=>IINGOT,2,6,.5],[()=>QNEED,6,14,.5],[()=>BREAD,2,4,.45]];
let quetz=null,qzlCur=null,qzlT=0,qzlB=null,qzlBA=0,qzlBH=0,qzlV=[],qzlVT=0,qzlPo=[],qzlPh=0,qzlTip=0,qzlPat=4,qzlClk=0;
/* 滾石隧道的地面，往南一路下坡 */
const qzlF=w=>w>=12?-7:w<=-8?0:-Math.floor((w+8)/3);
/* 整座神廟的樣板：-1 是不管 */
const QZLM=new Map(),qzlI=(u,y,w)=>(y-QZLY)*1764+(w+20)*42+u+20;
const QZLD=(()=>{const D=new Int16Array(QZLH*1764).fill(-1),put=(u,y,w,b,m)=>{if(u<-20||u>21||w<-20||w>21||y<QZLY||y>=QZLY+QZLH)return;const i=qzlI(u,y,w);D[i]=b;if(m!=null)QZLM.set(i,m)},rn=(u,y,w)=>{let h=Math.imul(u+99,374761393)^Math.imul(y+99,668265263)^Math.imul(w+99,1442695041);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
  const st=(u,y,w)=>{const r=rn(u,y,w);return r<.2?MOSSY:r<.3?COBBLE:SBRICK},box=(a,b,c,d,e,f,g)=>{for(let y=b;y<=e;y++)for(let w=c;w<=f;w++)for(let u=a;u<=d;u++)put(u,y,w,g==null?st(u,y,w):g)};
  // 六層石階
  box(-17,0,-17,17,0,17);for(let t=0;t<6;t++){const h=17-2*t;for(let y=2*t+1;y<=2*t+2;y++)for(let w=-h;w<=h;w++)for(let u=-h;u<=h;u++){const m=Math.max(Math.abs(u),Math.abs(w)),k=Math.min(Math.abs(u),Math.abs(w));put(u,y,w,m===h&&y===2*t+2?(k===h||k%4===0?QZST:SBRICK):st(u,y,w));if(y===2*t+2&&t<5&&m>=h-1&&rn(u,y+50,w)<.07&&!(w>0&&Math.abs(u)<5))put(u,y+1,w,LEAVES)}}
  // 正面的大樓梯，兩側是蛇身，最底下是蛇頭
  for(let k=1;k<=12;k++){const w=19-k;for(let u=-3;u<=3;u++){for(let y=1;y<k;y++)put(u,y,w,st(u,y,w));if(Math.abs(u)===3){put(u,k,w,QZST);if(k%3===0)put(u,k+1,w,k%2?QZST:QZLA)}else put(u,k,w,BXST+1,3);if(Math.abs(u)<3)for(let y=k+1;y<k+4;y++)put(u,y,w,AIR)}}
  for(const u of[-3,3]){put(u,1,19,QZST);put(u,2,19,QZST);put(u,3,19,QZLA);put(u,1,20,QZST)}
  // 塔頂的小廟
  for(let y=13;y<=16;y++)for(let w=-4;w<=4;w++)for(let u=-4;u<=4;u++){const m=Math.max(Math.abs(u),Math.abs(w));put(u,y,w,m<4?AIR:w===4&&Math.abs(u)<2&&y<16?AIR:Math.abs(u)===4&&Math.abs(w)===4||y===16?QZST:(Math.abs(u)===4&&!w||Math.abs(w)===4&&Math.abs(u)===2)&&y===14?QZLA:st(u,y,w))}
  box(-5,17,-5,5,17,5);for(let u=-5;u<=5;u++)for(let w=-5;w<=5;w++)if(Math.max(Math.abs(u),Math.abs(w))===5)put(u,17,w,QZST);
  for(let y=18;y<=21;y++)for(let u=-4+(y>19?1:0);u<=4-(y>19?1:0);u++)put(u,y,0,(u+y)%2?QZST:y===21?QZLA:st(u,y,0));
  for(let w=-3;w<=3;w++)for(let u=-3;u<=3;u++)if((u+w)%2===0)put(u,12,w,QZST);
  const air=(...a)=>box(...a,AIR),lad=(u,a,b,w,m)=>{for(let y=a;y<=b;y++)put(u,y,w,LADDER,m)};
  // 毒箭走廊
  air(-1,7,-3,1,9,8);lad(0,7,12,-3,0);for(const w of QZLV)for(const u of[-2,2])put(u,8,w,QZST);put(0,6,-1,QZLA);put(0,6,2,QZLA);put(0,6,5,QZLA);for(const w of[-1,2,5,8])for(const u of[-1,1])put(u,10,w,QZLA);
  air(1,7,7,7,8,8);put(7,6,7,QZLA);air(-5,1,5,9,4,8);lad(6,1,6,8,2);for(const u of[-4,1,9])put(u,3,9,QZLA);
  // 會塌的石板，底下是坑
  air(-5,-5,-8,5,4,4);for(let i=0;i<13;i++)for(let j=0;j<11;j++){const c=QZLR[i][j],u=j-5,w=4-i;if(c==='#')box(u,-5,w,u,0,w);else if(c==='c')put(u,0,w,QZCR)}lad(5,-5,0,4,2);for(const w of[-6,-1,3])for(const u of[-6,6])put(u,3,w,QZLA);for(const u of[-3,0,3])for(const w of[-7,-4,-1,2,6])put(u,5,w,QZLA);put(-5,-3,-9,QZLA);put(5,-3,-9,QZLA);
  // 對岸和滾石隧道
  air(-5,1,-10,5,3,-9);air(-14,1,-11,-4,3,-9);for(const u of[-2,2])put(u,2,-11,QZLA);put(-9,2,-12,QZLA);
  for(let w=-8;w<=14;w++){const f=qzlF(w);air(-14,f+1,w,-12,Math.min(f+4,3),w);if(w%5===0)put(-15,f+2,w,QZLA)}for(const w of[-6,-2,2,6,10])put(-13,Math.min(qzlF(w)+5,4),w,QZLA);for(let w=2;w<4;w++)air(-11,qzlF(w)+1,w,-11,qzlF(w)+2,w);put(-13,0,-9,QZST);
  air(-11,-6,12,14,-3,14);for(const u of[-7,-1,5,11])put(u,-5,11,QZLA);for(const u of[-10,-4,2,8,13])put(u,-2,13,QZLA);
  // 大廳
  for(let w=-13;w<=13;w++)for(let u=-13;u<=13;u++){const r=Math.hypot(u,w);if(r>12.7)continue;for(let y=-19;y<=-9;y++){if(y===-19)put(u,y,w,r>10.4||Math.abs(r-7)<.55&&(u+w)%2===0?QZST:r<1.5?QZLA:st(u,y,w));else if(y===-9)put(u,y,w,Math.abs(r-8.6)<.5&&(u+w)%3===0||r<1.5?QZLA:st(u,y,w));else if(r<=11.3)put(u,y,w,AIR);else{const a=Math.atan2(w,u)*4/Math.PI;put(u,y,w,Math.abs(a-Math.round(a))<.07&&(y===-16||y===-12)?QZLA:y===-14?QZST:st(u,y,w))}}}
  for(const[u,w]of QZLP6)box(u,-18,w,u,-10,w,QZST),put(u,-15,w,QZLA),put(u,-12,w,QZLA);
  lad(8,-18,-7,14,2);air(7,-18,7,9,-16,13);air(7,-18,14,7,-16,14);air(9,-18,14,9,-16,14);put(6,-16,10,QZLA);put(10,-16,10,QZLA);
  // 大廳後面的捷徑：打倒羽蛇神之後才會打開
  box(-1,-18,-11,1,-10,-11);lad(0,-18,0,-12,0);air(0,1,-20,0,2,-12);for(const[u,y,w]of QZLG)put(u,y,w,QZST);
  // 地底的通道都要有外殼，不讓洞穴、水和岩漿灌進來
  const O=D.slice();for(let y=QZLY+1;y<=0;y++)for(let w=-19;w<=20;w++)for(let u=-19;u<=20;u++){if(O[qzlI(u,y,w)]!==-1)continue;let n=0;for(let a=-1;a<2&&!n;a++)for(let b=-1;b<2&&!n;b++)for(let c=-1;c<2&&!n;c++){if(y+b<QZLY)continue;const k=O[qzlI(u+a,y+b,w+c)];if(k===AIR||k===LADDER)n=1}if(n)put(u,y,w,st(u,y,w))}
  return D})();
const qzlAt3=(u,y,w)=>u<-20||u>21||w<-20||w>21||y<QZLY||y>=QZLY+QZLH?-1:QZLD[qzlI(u,y,w)];
function qzlMark(list){qzlKeep.clear();for(const k of list||[]){const[a,b]=k.split(',').map(Number);for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)qzlKeep.add((a+i)+','+(b+j))}qzlCache.clear()}
{const sl=seaLoad;seaLoad=function(st,keys){if(!(st&&'qz0'in st))ST.qz0=keys.length?keys:0;qzlMark(ST.qz0);return sl(st,keys)};const sm=seaMark;seaMark=function(l){if(!l)qzlMark(0);return sm(l)}}
/* 這個區域的神廟：地面以大樓梯前面的高度為準，四周的坡會修成緩坡 */
function qzlAt(rx,rz){const key=rx+','+rz;if(qzlCache.has(key))return qzlCache.get(key);let c=null;const wt=ST.wt|0,k0=Math.floor(hash(rx,971,rz)*16);if(!(wt===1||wt===2||hash(rx,973,rz)>=.9))for(let n=0;n<16&&!c;n++){const k=(k0+n*5)%16,cx=rx*QZLN+(k&3),cz=rz*QZLN+(k>>2),X=cx*CS+24,Z=cz*CS+24;
  const ok=()=>{if(inNether(X)||inVoid(X)||inMagic(X)||column(X,Z).bio!=='jungle')return 0;const g=Math.max(31,column(X,Z+21).h);if(g>54)return 0;
    for(let a=-21;a<=21;a+=7)for(let b=-21;b<=21;b+=7){const q=column(X+a,Z+b);if(q.h<=SEA&&(g<33||q.h<SEA-6)||q.h>g+11||q.h<g-11)return 0}
    for(let a=0;a<3;a++)for(let b=0;b<3;b++)if(qzlKeep.has((cx+a)+','+(cz+b))||villageAt(cx+a,cz+b)||postChunk(cx+a,cz+b)||isStrong(cx+a,cz+b)||trialChunk(cx+a,cz+b)||treeChunk(cx+a,cz+b))return 0;return g};
  const g=ok();if(g)c={key,cx,cz,X,Z,g}}qzlCache.set(key,c);return c}
const qzlOf=(cx,cz)=>qzlAt(Math.floor(cx/QZLN),Math.floor(cz/QZLN)),qzlChunk=(cx,cz)=>{const c=qzlOf(cx,cz);return!!c&&c.cx+1===cx&&c.cz+1===cz};
function qzlGen(ch){const c=qzlOf(ch.cx,ch.cz);if(!c||ch.cx<c.cx||ch.cx>c.cx+2||ch.cz<c.cz||ch.cz>c.cz+2)return;const d=ch.data,X0=ch.cx*CS,Z0=ch.cz*CS,g=c.g;
  for(let z=0;z<CS;z++)for(let x=0;x<CS;x++){const u=X0+x-c.X,w=Z0+z-c.Z,m=Math.max(Math.abs(u),Math.abs(w)),h=column(X0+x,Z0+z).h,S=(y,b)=>{if(y>0&&y<H)d[x+z*CS+y*CSCS]=b},s=Math.max(0,m-18),hi=g+s,lo=g-s,t=Math.min(hi,Math.max(lo,h));
    if(m>23)continue;if(t<h||m<21)for(let y=t+1;y<H;y++)S(y,AIR);if(t!==h){for(let y=h;y<t;y++)S(y,DIRT);S(t,GRASS)}
    for(let y=QZLY;y<QZLY+QZLH;y++){const b=qzlAt3(u,y,w);if(b<0)continue;if(b===AIR&&y>0&&y+g>t&&m>18)continue;S(g+y,b);const k=QZLM.get(qzlI(u,y,w));if(k!=null)meta.set(MK(X0+x,g+y,Z0+z),k)}}
  for(const[u,y,w,r]of QZLC){const x=c.X+u,z=c.Z+w;if(x>>4!==ch.cx||z>>4!==ch.cz)continue;d[(x&15)+(z&15)*CS+(g+y)*CSCS]=CHEST;const k=MK(x,g+y,z);qzlKeys.add(k);if(!meta.has(k))meta.set(k,r)}}
{const gc=getChest;getChest=function(k){const n=!chests.has(k),c=gc(k);if(n&&qzlKeys.has(k)){for(const[f,a,b,p]of QZLL)if(Math.random()<p){let i;do i=Math.random()*27|0;while(c.s[i]);c.s[i]={id:f(),n:a+Math.floor(Math.random()*(b-a+1))}}achieve('qzlbox')}return c}}
/* 站在哪座神廟裡；h 有給的話只算屋子裡面和地底 */
function qzlIn(p=P.p,h){const c=qzlOf(Math.floor(p.x)>>4,Math.floor(p.z)>>4);if(!c||p.y<c.g+QZLY||p.y>c.g+20)return null;const y=p.y-c.g,m=Math.max(Math.abs(p.x-c.X-.5),Math.abs(p.z-c.Z-.5));return m<(h?y>12?4.6:y>1?17-2*Math.floor((y-1)/2):18:18.6)?c:null}
const qzlCalm=c=>{const d=(ST.qzq||{})[c.key];return d!=null&&(ST.days||0)-d<3},qzlLoc=(c,p=P.p)=>[p.x-c.X-.5,p.y-c.g,p.z-c.Z-.5],qzlHelm=()=>!!armor[0]&&armor[0].id===QCRWN;
/* 鬆動的石板：踩上去半秒就塌，八秒後長回來。還沒長回來的記在 ST.qzc，存檔也不會少一塊 */
const QZLK=8;function tickCrumb(dt){const L=ST.qzc||(ST.qzc=[]);if(P.ground&&!P.fly&&!dead){const y=Math.floor(P.p.y-.06);for(const[a,b]of[[-.28,-.28],[.28,-.28],[-.28,.28],[.28,.28]]){const x=Math.floor(P.p.x+a),z=Math.floor(P.p.z+b);if(getBlock(x,y,z)===QZCR&&!L.some(q=>q[0]===x&&q[1]===y&&q[2]===z)){L.push([x,y,z,QZLK+.5]);snd('dig');burst(x,y+.6,z,COBBLE,4,.6)}}}
  for(let i=L.length-1;i>=0;i--){const q=L[i],[x,y,z,t]=q;if(!loadedAt(x,z))continue;q[3]=t-dt;if(t>QZLK&&q[3]<=QZLK){if(getBlock(x,y,z)!==QZCR){L.splice(i,1);continue}setBlock(x,y,z,AIR);burst(x,y,z,COBBLE,10,1.2);snd('break')}
    else if(q[3]<=0){if(Math.abs(P.p.x-x-.5)<.9&&Math.abs(P.p.z-z-.5)<.9&&P.p.y<y+1.02&&P.p.y>y-2)continue;if(getBlock(x,y,z)===AIR)setBlock(x,y,z,QZCR);L.splice(i,1)}}}
/* 毒箭走廊：牆上的蛇口輪流發亮，亮完就射 */
const QZLW='被神廟的毒箭射中了';function tickVent(dt,c){const[u,y,w]=qzlLoc(c);if(y<6.5||y>10.5||Math.abs(u)>3||w<-5||w>10){qzlVT=0;return}const o=qzlVT;qzlVT+=dt;QZLV.forEach((q,i)=>{const s=i%2?1:-1,t=(qzlVT+i*.75)%2.25,p=(o+i*.75)%2.25,x=c.X+.5+s*1.45,Y=c.g+8.4,z=c.Z+q+.5;if(t<.6&&Math.random()<dt*30)glowBurst(x,Y,z,0x70ff50,2,.5);if(p<.6&&t>=.6)shootArrow(new THREE.Vector3(x,Y,z),new THREE.Vector3(-s,0,0),13,{D:{dmg:3,why:QZLW},dead:true}),arrows[arrows.length-1].light=1})}
/* 滾石：走進隧道一段路就從後面滾下來，跑到底往左轉、或躲進中間的凹洞 */
const qzlBG=new THREE.IcosahedronGeometry(1.38,1),qzlBM=new THREE.MeshLambertMaterial({color:0x8c8878,flatShading:true});
function tickBoulder(dt,c){if(qzlBA>0)qzlBA-=dt;if(!qzlB){if(!c||qzlBA>0||!survival()||dead)return;const[u,y,w]=qzlLoc(c);if(u<-11.4&&u>-15&&w>-4&&w<6&&y<2&&y>-8){const e=new THREE.Mesh(qzlBG,qzlBM);scene.add(e);qzlB={e,c,w:-8,v:2.4,h:0};qzlBH=0;snd('boom');camShake=Math.max(camShake,.4);toast('後面有滾石！快往前跑！',true)}return}
  const b=qzlB,C=b.c;b.v=Math.min(5,b.v+1.4*dt);b.w+=b.v*dt;const k=b.w-Math.floor(b.w),f0=qzlF(Math.floor(b.w)),f1=qzlF(Math.floor(b.w)+1),x=C.X-12.5,z=C.Z+b.w+.5,Y=C.g+f0+(f1-f0)*k+2.36;b.e.position.set(x,Y,z);b.e.rotation.x+=b.v*dt/1.38;camShake=Math.max(camShake,.07);if(Math.random()<dt*20)burst(x-.5+(Math.random()-.5)*2,Y-1.3,z-1,COBBLE,2,.8);if((b.s=(b.s||0)-dt)<=0){b.s=.32;snd('dig')}
  const near=p=>Math.abs(p.x-x)<1.75&&Math.abs(p.z-z)<1.6&&Math.abs(p.y-Y+1)<2.2;if(!b.h&&near(P.p)&&!dead){b.h=1;damage(armorHit(9),'被神廟的滾石輾過去了');P.v.z=5;P.v.y=4}for(const m of mobs)if(m.type==='qwar'&&!m.dead&&!m.qbh&&near(m.p)){m.qbh=1;hurtMob(m,20,null)}
  if(b.w>=12.6){for(let i=0;i<4;i++)burst(x-.5,Y-1+i*.5,z-.5,COBBLE,10,2.6);snd('boom');camShake=Math.max(camShake,.45);scene.remove(b.e);qzlB=null;qzlBA=14;if(!b.h&&!dead&&qzlIn()===C)achieve('qzlrun')}}
/* 毒池：先看到綠光，再落下一灘毒液，停留四秒 */
function qzlSpit(m,x,y,z,t){qzlPo.push({x,y,z,t,t0:t,l:4,g:0,h:0,o:new THREE.Vector3(m.p.x+Math.sin(m.yaw),m.p.y+1,m.p.z+Math.cos(m.yaw))})}
function tickPool(dt){for(let i=qzlPo.length-1;i>=0;i--){const q=qzlPo[i];q.g-=dt;if(q.t>0){q.t-=dt;const k=1-Math.max(0,q.t)/q.t0;if(q.g<=0){q.g=.07;glowBurst(q.o.x+(q.x-q.o.x)*k,q.o.y+(q.y-q.o.y)*k+Math.sin(k*3.14)*2.5,q.o.z+(q.z-q.o.z)*k,0x90ff40,2,.3);for(let j=0;j<4;j++){const a=Math.random()*6.283;glowBurst(q.x+Math.cos(a)*1.8,q.y+.12,q.z+Math.sin(a)*1.8,0x60e040,1,.2)}}if(q.t<=0){snd('splash');glowBurst(q.x,q.y+.3,q.z,0x80ff40,16,1.8)}continue}
    q.l-=dt;q.h-=dt;if(q.g<=0){q.g=.1;for(let j=0;j<4;j++){const a=Math.random()*6.283,r=Math.sqrt(Math.random())*1.8;glowBurst(q.x+Math.cos(a)*r,q.y+.1,q.z+Math.sin(a)*r,j%2?0x50c030:0xa0ff60,1,.35)}}if(q.h<=0&&qzlHit(q.x,q.y,q.z,1.85,3,'被羽蛇神的毒液腐蝕了',1)){q.h=.9;poisonP(4)}if(q.l<=0)qzlPo.splice(i,1)}}
function qzlHit(x,y,z,r,n,why,v){const near=p=>Math.hypot(p.x-x,p.z-z)<r&&Math.abs(p.y-y)<(v||2.2);if(near(P.p)&&!dead){damage(armorHit(n),why);return true}if(copHost()&&copP&&near(copP.p)){copVic=quetz||mobs[0];try{damage(n,why)}finally{copVic=null}return true}return false}
/* 羽蛇神的動作：繞圈 → 瞄準（地上一道紅光）→ 直直衝過去；撞到石柱會昏倒，撞到牆就停下來 */
const qzlUp=(c,[u,w])=>getBlock(c.X+u,c.g-17,c.Z+w)===QZST;
function qzlHome(m){if(m===quetz&&qzlCur)return{x:qzlCur.X+.5,y:qzlCur.g-18,z:qzlCur.Z+.5,r:9.6,c:qzlCur};if(m.trial)return{x:ARNX+.5,y:TWY+1,z:ARNZ+.5,r:ARNR-3};m.hm=m.hm||{x:m.p.x,y:m.p.y,z:m.p.z,r:8};return m.hm}
function qzlMove(m,dt){const o=qzlHome(m),p=m.p,half=m.hp<m.D.hp/2,q=copHost()&&copP&&copP.p.distanceTo(p)<P.p.distanceTo(p)?copP.p:P.p,on=survival()&&!dead&&diff>0&&Math.hypot(q.x-o.x,q.z-o.z)<o.r+4&&Math.abs(q.y-o.y)<8;m.st=m.st||'fly';m.stT=(m.stT==null?2.2:m.stT)-dt;m.ang=m.ang==null?Math.atan2(p.z-o.z,p.x-o.x):m.ang;let ty=o.y+.35,turn=null;const tn=performance.now()/1000;
  if(m.st==='stun'){ty=o.y;if(Math.random()<dt*14)glowBurst(p.x,p.y+1.8,p.z,0xffe080,1,.6);if(m.stT<=0){m.st='fly';m.stT=1.2;snd('glide')}}
  else if(m.st==='aim'){const f=Math.atan2(q.x-p.x,q.z-p.z);if(m.stT>.35)turn=f;m.gT=(m.gT||0)-dt;if(m.gT<=0){m.gT=.09;const sx=Math.sin(m.yaw),sz=Math.cos(m.yaw);for(let i=1;i<18;i++){const x=p.x+sx*i,z=p.z+sz*i;if(Math.hypot(x-o.x,z-o.z)>o.r+1)break;glowBurst(x,o.y+.12,z,0xff4030,1,.15)}}if(m.stT<=0){m.st='dash';m.stT=2;m.hit=0;m.dx=Math.sin(m.yaw);m.dz=Math.cos(m.yaw);snd('glide');mobSound(m,1)}}
  else if(m.st==='dash'){const s=(half?19:16)*dt;p.x+=m.dx*s;p.z+=m.dz*s;if(!m.hit&&qzlHit(p.x,o.y,p.z,1.55,8,'被羽蛇神撞飛了')){m.hit=1;if(q===P.p){P.v.x+=m.dx*8;P.v.z+=m.dz*8;P.v.y=6}}
    const c=o.c,k=c&&QZLP6.find(v=>qzlUp(c,v)&&Math.hypot(p.x-c.X-v[0]-.5,p.z-c.Z-v[1]-.5)<1.35);if(k){qzlFell(c,k);m.st='stun';m.stT=4.5;m.n=0;toast('羽蛇神撞昏了，快趁現在！',true)}
    else if(Math.hypot(p.x-o.x,p.z-o.z)>o.r&&(p.x-o.x)*m.dx+(p.z-o.z)*m.dz>0){m.st='fly';m.stT=half?1.4:2.2;m.ang=Math.atan2(p.z-o.z,p.x-o.x);camShake=Math.max(camShake,.25);snd('dig')}else if(m.stT<=0){m.st='fly';m.stT=1}}
  else{m.ang+=dt*(half?.85:.62);const x=o.x+Math.cos(m.ang)*o.r*.86,z=o.z+Math.sin(m.ang)*o.r*.86,dx=x-p.x,dz=z-p.z,l=Math.hypot(dx,dz)||1,s=Math.min(l,(half?8:6.4)*dt);p.x+=dx/l*s;p.z+=dz/l*s;if(l>.3)turn=Math.atan2(dx,dz);ty=o.y+1+Math.sin(tn*2.2)*.45;
    if(on&&!m.sp&&m.stT<1&&!m.trial){m.sp=1;for(let i=0;i<(half?4:2);i++)qzlSpit(m,q.x+(i?(Math.random()-.5)*7:0),o.y,q.z+(i?(Math.random()-.5)*7:0),1.05+i*.2)}if(m.stT<=0){m.sp=0;if(on){m.st='aim';m.stT=half?.95:1.25;mobSound(m,1)}else m.stT=1}}
  p.y+=(ty-p.y)*Math.min(1,dt*5);if(turn!=null){const d=((turn-m.yaw+Math.PI*3)%6.2832+6.2832)%6.2832-Math.PI;m.yaw+=d*Math.min(1,dt*7)}qzlBody(m,tn)}
/* 身體一節一節跟著頭走 */
function qzlBody(m,tn){const L=m.R.segs;if(!L)return;const p=m.p,k=m.D.scale||1,c=Math.cos(m.yaw),s=Math.sin(m.yaw);if(!m.sg||Math.hypot(m.sg[0].x-p.x,m.sg[0].z-p.z)>6)m.sg=L.map((e,i)=>new THREE.Vector3(p.x-s*(i+1)*.7,p.y,p.z-c*(i+1)*.7));let q=p;
  L.forEach((e,i)=>{const v=m.sg[i],G=.74*k;let dx=v.x-q.x,dy=v.y-q.y,dz=v.z-q.z,l=Math.hypot(dx,dy,dz)||1;if(l>G){v.set(q.x+dx/l*G,q.y+dy/l*G,q.z+dz/l*G)}const ax=v.x-p.x,az=v.z-p.z;e.position.set((ax*c-az*s)/k,(v.y-p.y)/k+(m.st==='stun'?0:Math.sin(tn*4-i*.7)*.12),(ax*s+az*c)/k);e.rotation.y=Math.atan2(q.x-v.x,q.z-v.z)-m.yaw;q=v})}
function qzlFell(c,[u,w]){batch(()=>{for(let y=-18;y<=-10;y++)if([QZST,QZLA].includes(getBlock(c.X+u,c.g+y,c.Z+w)))setBlock(c.X+u,c.g+y,c.Z+w,AIR)});for(let y=-18;y<-10;y+=2)burst(c.X+u,c.g+y,c.Z+w,SBRICK,8,2.4);snd('boom');camShake=Math.max(camShake,.5)}
function qzlRise(c){let n=0;batch(()=>{for(const[u,w]of QZLP6){if(Math.hypot(P.p.x-c.X-u-.5,P.p.z-c.Z-w-.5)<1.2&&P.p.y<c.g-9)continue;for(let y=-18;y<=-10;y++){const b=qzlAt3(u,y,w);if(getBlock(c.X+u,c.g+y,c.Z+w)!==b){setBlock(c.X+u,c.g+y,c.Z+w,b);n++}}}});return n}
function qzlBoss(c){qzlRise(c);quetz=spawnMob('quetz',c.X+.5,c.g-17.5,c.Z-6.5);quetz.angry=1;quetz.post=1;qzlPh=0;qzlPo=[];qzlClk=0;camShake=.6;snd('boom');toast('羽蛇神醒了！躲到石柱後面，引牠撞上去',true)}
function qzlGone(back){if(quetz&&back&&mobs.includes(quetz))removeMob(quetz);quetz=null;qzlPo=[];if(back){if(qzlCur&&loadedAt(qzlCur.X,qzlCur.Z))qzlRise(qzlCur);for(const m of[...mobs])if(m.qzh)removeMob(m)}$('#bossbar').hidden=true}
function qzlWin(){const p=quetz.p,x=p.x,y=p.y,z=p.z,c=qzlCur;(ST.qzq||(ST.qzq={}))[c.key]=ST.days||0;dirtySave=true;achieve('quetz');toast('打倒了羽蛇神！大廳北邊的捷徑打開了',true);snd('levelup');spawnXP(x,y+1,z,85);const N=ST.qzn=(ST.qzn||0)+1;spawnItem(QFTH,2,x,y+1,z);if(N===1||Math.random()<.3)spawnItem(QCRWN,1,x,y+1,z,0,0,0,IT[QCRWN].dur);spawnItem(DIAMOND,3,x,y+1,z);spawnItem(EMERALD,8,x,y+1,z);for(let i=0;i<5;i++)glowBurst(x,y+i*.5,z,0x60ffb0,18,2.4);
  batch(()=>{for(const[u,Y,w]of QZLG)if(getBlock(c.X+u,c.g+Y,c.Z+w)===QZST)setBlock(c.X+u,c.g+Y,c.Z+w,AIR)})}
function qzlFight(dt,c){const k=quetz,bar=$('#bossbar');if(k.dead||!mobs.includes(k)){if(k.hp<=0)qzlWin();qzlGone();return}
  k.awayT=c&&P.p.y<c.g-8?0:(k.awayT||0)+dt;if(dead||k.awayT>3||!survival()||diff===0){qzlGone(true);if(!dead)toast('羽蛇神又盤起來睡著了');return}
  bar.hidden=ui!==null;$('#bossname').textContent=k.st==='stun'?'羽蛇神・昏倒了':'羽蛇神';const f=Math.max(0,k.hp/k.D.hp);$('#bossfill').style.width=f*100+'%';
  if(qzlPh<2&&f<(qzlPh?.34:.67)){qzlPh++;for(let i=0;i<2;i++){const a=Math.random()*6.28,m=spawnMob('qwar',qzlCur.X+.5+Math.cos(a)*8,qzlCur.g-17.95,qzlCur.Z+.5+Math.sin(a)*8);m.angry=1;m.qzh=1}toast('羽蛇神叫來了豹紋戰士')}
  if(k.st!=='stun'&&k.st!=='dash'&&QZLP6.filter(v=>qzlUp(qzlCur,v)).length<2&&qzlRise(qzlCur)){snd('boom');camShake=Math.max(camShake,.4);toast('石柱又從地底升起來了')}}
/* 豹紋戰士：隔著一段距離會撲過來 */
function tickQwar(dt){for(const m of mobs){if(m.type!=='qwar'||m.dead||m.frozenT>0)continue;m.qj=(m.qj==null?1.5:m.qj)-dt;if(m.qj>0||!m.ground)continue;const dx=P.p.x-m.p.x,dz=P.p.z-m.p.z,l=Math.hypot(dx,dz);if(l<3||l>7||Math.abs(P.p.y-m.p.y)>2||dead||!survival()||!canSee(m)){m.qj=.4;continue}m.qj=3.6;m.v.set(dx/l*8,6,dz/l*8);mobSound(m,.8)}}
const QZLS=[[6,1,6],[-3,1,6],[-9,1,-10],[-4,-6,13],[4,-6,13],[11,-6,13]];
function tickQzl(dt){tickCrumb(dt);tickPool(dt);for(const m of mobs)if(m.qpo>0&&!m.dead){m.qpo-=dt;if((m.qpt=(m.qpt||0)-dt)<=0){m.qpt=.8;glowBurst(m.p.x,m.p.y+m.D.h*.7,m.p.z,0x80ff40,3,.6);hurtMob(m,1.5,null)}}
  if(qzlHelm()&&survival()&&!dead){if(P.fx.poison>0){P.fx.poison=0;fxKey=''}if(!P.ground&&P.fallY!=null&&P.v.y<0&&!P.fly)P.fallY+=P.v.y*dt*.5}
  const c=qzlIn(),guest=copGuest();if(c)qzlCur=c;qzlLight(dt,c);tickBoulder(dt,c);if(!guest)tickQwar(dt);if(quetz)qzlFight(dt,c);if(c&&survival()&&!dead)tickVent(dt,c);if((qzlT-=dt)>0)return;qzlT=.5;if(!c||dead){if(!c)qzlTip=0;return}if(!survival())return;achieve('qzlin');const[u,y,w]=qzlLoc(c);
  if(y<-1&&y>-5.6&&Math.abs(u)<5.5&&w>-8.6&&w<4.6){poisonP(3);glowBurst(P.p.x,P.p.y+.3,P.p.z,0x60e040,6,.8);if(qzlTip<2){qzlTip=2;toast('坑底都是毒氣，快從角落的梯子爬上去')}}
  else if(qzlTip<1&&y>0&&y<5&&w>3&&w<9){qzlTip=1;toast('前面的石板一踩就鬆，別停下來')}
  if(guest||diff===0)return;let n=0;for(const m of[...mobs]){if(m.type==='qwar')n++;else if(m.D.hostile&&m!==quetz&&!m.tame&&!m.elite&&!m.bnt&&m.hp>=m.D.hp&&qzlIn(m.p,1)===c)removeMob(m)}
  if(!qzlCalm(c)&&!quetz&&y<12&&n<diff+1&&(qzlPat-=.5)<=0){const L=QZLS.filter(([a,b,e])=>{const d=Math.hypot(a-u,b-y,e-w);return d>8&&d<26});if(L.length){const[a,b,e]=L[Math.random()*L.length|0];spawnMob('qwar',c.X+a+.5,c.g+b+.05,c.Z+e+.5);qzlPat=10}}
  if(!quetz&&y<-9&&Math.hypot(u,w)<9.5&&!qzlCalm(c))qzlBoss(c)}
/* 吹箭筒：打得準、出手快，中的敵人會中毒 */
function fireBlow(){if(bowCool>0)return;const ai=inv.findIndex(x=>x&&x.id===QNEED);if(ai<0&&survival()){toast('沒有毒針了');return}bowCool=.42;camera.getWorldDirection(rdir);shootArrow(camera.position.clone().addScaledVector(rdir,.5),rdir,32,'player');const a=arrows[arrows.length-1];a.pow=.5;a.light=1;a.lost=1;a.qpo=1;a.m.scale.setScalar(.6);swing();if(survival()){inv[ai].n--;if(inv[ai].n<=0)inv[ai]=null;wearTool();refreshHUD()}}
function qzlVenom(m){if(m.dead||m.tame)return;m.qpo=m===quetz?0:6;if(m.D.hostile)achieve('qblow')}
/* 神廟裡的燈比外面亮一點 */
const qzlLA=new THREE.Color(1,.83,.62),qzlLB=new THREE.Color(1.5,1.42,1.05);let qzlLk=0;function qzlLight(dt,c){const o=qzlLk;qzlLk=clamp(qzlLk+(c?dt:-dt)*1.6,0,1);if(o!==qzlLk&&!frcLk)matO.uniforms.lampC.value.copy(qzlLA).lerp(qzlLB,qzlLk)}
function clearQzl(){quetz=null;qzlCur=null;qzlPo=[];qzlTip=0;qzlBA=0;if(qzlB)scene.remove(qzlB.e);qzlB=null;qzlKeys.clear();qzlCache.clear()}
{const ck=clearKraken;clearKraken=function(){ck();clearQzl()};const t=tickMaze;tickMaze=function(dt){t(dt);tickQzl(dt)};const an=areaName;areaName=function(){return qzlIn()?'羽蛇神廟':an()};const fm=freeMobTick;freeMobTick=function(m,dt,...r){return m.type==='quetz'?qzlMove(m,dt):fm(m,dt,...r)};
  // 鱗片很硬：沒撞昏的時候只剩四分之一的傷害
  const h=hurtMob;hurtMob=function(m,n,from,...r){if(m===quetz&&!m.dead&&n<500){if(m.st==='stun')n*=1.5;else{n*=.25;if(from){snd('click');glowBurst(m.p.x,m.p.y+.8,m.p.z,0xffe080,5,1.2);if(!qzlClk){qzlClk=1;toast('鱗片太硬了！引牠撞上石柱才打得動')}}}}return h(m,n,from,...r)};
  const d=damage;damage=function(n,why){const o=P.hp,v=d(n,why);if(why===QZLW&&P.hp<o&&!copVic)poisonP(4);return v};const pp=poisonP;poisonP=function(t){if(!qzlHelm())pp(t)};
  const rm=repairMat;repairMat=function(id){return id===QCRWN?EMERALD:id===QBLOW?BAMBOO:rm(id)};POLY_IMMUNE.add('quetz');
  ARNB.quetz=['羽蛇神',QCRWN,240,'quetz'];ARNT.quetz=3.6;ARNA.quetz=(m,half)=>{for(let i=0;i<(half?5:3);i++)arnMark(P.p.x+(i?(Math.random()-.5)*9:0),P.p.z+(i?(Math.random()-.5)*9:0),1.9,1.05+i*.2,0x70e040,7,'被羽蛇神的毒液腐蝕了');if(half&&mobs.filter(o=>o.arnA&&!o.dead).length<2)arnAdd('qwar',1)}}
