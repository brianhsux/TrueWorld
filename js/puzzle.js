'use strict';
/* 謎題遺跡：地底的石造遺跡，佔 1×3 個區塊，地面有小石亭，順著梯子下去。依序是：
   第一間數牆上的南瓜、西瓜、書架，當成密碼；第二間用鉤爪盪過深坑，順便看牆上五盞燈；第三間把拉桿調成一樣；最後是寶藏室。
   每 10×10 個區塊最多一座，題目由種子決定。舊世界裡動過的區塊附近不會長出來（名單在 ST.pzl0）。進度在 ST.pzl[區域]：1 第一道門、2 第二道門、4 走完 */
const PZLR=10,PZLY=13,pzlCache=new Map(),pzlKeep=new Set(),pzlKeys=new Set();let pzlT=0,pzlRoom='',pzlUp=0;
const PZLLOOT=[[()=>DIAMOND,2,3,1],[()=>EMERALD,3,6,1],[()=>GINGOT,3,6,.7],[()=>QUARTZ,4,8,.7],[()=>KEYPAD,1,2,.5],[()=>COUNTR,1,1,.5],[()=>STARPJ,1,1,.4],[()=>GRAP,1,1,.4],[()=>NAMETAG,1,1,.3],[()=>PO_HEAL,1,2,.4],[()=>ROCKET,4,8,.4]];
function pzlMark(list){pzlKeep.clear();for(const k of list||[]){const[a,b]=k.split(',').map(Number);for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)pzlKeep.add((a+i)+','+(b+j))}pzlCache.clear()}
{const sl=seaLoad;seaLoad=function(st,keys){if(!(st&&'pzl0'in st))ST.pzl0=keys.length?keys:0;pzlMark(ST.pzl0);return sl(st,keys)};const sm=seaMark;seaMark=function(l){if(!l)pzlMark(0);return sm(l)}}
function pzlAt(rx,rz){const key=rx+','+rz;if(pzlCache.has(key))return pzlCache.get(key);let m=null;const cx=rx*PZLR+Math.floor(hash(rx,961,rz)*PZLR),cz=rz*PZLR+Math.floor(hash(rx,962,rz)*(PZLR-3)),X=cx*CS+1,Z=cz*CS+1;
  const ok=()=>{if(hash(rx,963,rz)>=.8||(ST.wt|0)===2||inNether(X)||inVoid(X)||inMagic(X))return false;for(let b=0;b<3;b++){const h=column(X+6,Z+b*16+6).h;if(h<=SEA+2||h>H-20||pzlKeep.has(cx+','+(cz+b)))return false;const x=cx,z=cz+b;if(templeChunk(x,z)||isStrong(x,z)||trialChunk(x,z)||echoHall(x,z)||stChunk(x,z)!=null||wmChunk(x,z)!=null||hutChunk(x,z)!=null||postChunk(x,z)||treeChunk(x,z)||iglooChunk(x,z)||villageAt(x,z))return false;const q=mazeOf(x,z);if(q&&x>=q.cx&&x<=q.cx+2&&z>=q.cz&&z<=q.cz+2)return false}return column(X+6,Z+1).h>SEA+2};
  if(ok()){const R=k=>hash(X+k,964,Z);m={key,cx,cz,X,Z,n:[2+Math.floor(R(1)*6),2+Math.floor(R(2)*6),2+Math.floor(R(3)*6)],lv:1+Math.floor(R(4)*30)};
    // 三種東西散在兩面側牆：w 2–12、y 2–5
    const S=[];for(const u of[0,12])for(let w=2;w<=12;w++)for(let y=2;y<=5;y++)S.push([u,y,w]);for(let i=S.length-1;i>0;i--){const j=Math.floor(hash(X+i,965,Z)*(i+1));[S[i],S[j]]=[S[j],S[i]]}m.d=new Map();let i=0;[PUMPKIN,MELON,BOOKSH].forEach((b,k)=>{for(let q=0;q<m.n[k];q++)m.d.set(S[i++].join(),b)})}
  pzlCache.set(key,m);return m}
const pzlOf=(cx,cz)=>pzlAt(Math.floor(cx/PZLR),Math.floor(cz/PZLR)),pzlChunk=(cx,cz)=>{const m=pzlOf(cx,cz);return!!m&&m.cx===cx&&m.cz===cz};
function pzlGen(ch){const m=pzlOf(ch.cx,ch.cz);if(!m||ch.cx!==m.cx||ch.cz<m.cz||ch.cz>m.cz+2)return;const d=ch.data,X0=ch.cx*CS,Z0=ch.cz*CS,Y=PZLY,mine=z=>z>>4===ch.cz,S=(x,y,z,b)=>{x-=X0;z-=Z0;if(x>=0&&z>=0&&x<CS&&z<CS&&y>0&&y<H)d[x+z*CS+y*CSCS]=b},L=(u,y,w,b,q)=>{S(m.X+u,Y+y,m.Z+w,b);if(q!=null&&mine(m.Z+w)){const k=MK(m.X+u,Y+y,m.Z+w);if(!meta.has(k))meta.set(k,q)}};
  for(let w=0;w<46;w++){if(!mine(m.Z+w))continue;const pit=w>=14&&w<=32,lo=pit?-6:0,hi=pit?12:7;for(let u=0;u<13;u++){const wall=!u||u===12||w===0||w===14||w===32||w===40||w===45;for(let y=lo;y<=hi;y++){let b=AIR;if(wall||y===lo||y===hi||pit&&(w<=18||w>=28)&&y<=0)b=hash(m.X+u+y*7,966,m.Z+w)<.13?MOSSY:SBRICK;else if(pit&&y<=-4)b=WATER;L(u,y,w,b)}}}
  for(const[k,b]of m.d){const[u,y,w]=k.split(',').map(Number);L(u,y,w,b,b===PUMPKIN?(u?0:1):null)}
  // 門、照明、密碼盤
  for(let u=5;u<=7;u++)for(let y=1;y<=3;y++){L(u,y,14,OBSIDIAN);L(u,y,32,AIR);L(u,y,40,OBSIDIAN)}
  for(const w of[3,8,12,35,38,43])for(const u of[3,9])L(u,7,w,GLOW);for(const w of[16,30])for(const u of[2,10])L(u,12,w,GLOW);for(const[u,w]of[[2,3],[10,3],[2,7],[10,7],[2,11],[10,11],[4,13],[8,13],[2,17],[10,17],[2,29],[10,29],[6,30],[9,34],[9,36],[9,38],[3,35],[3,38],[2,42],[10,42]])L(u,0,w,GLOW);for(const u of[0,12])for(const w of[20,23,26])L(u,-2,w,GLOW);for(const u of[3,9])for(const y of[4])L(u,y,40,GLOW);
  L(9,2,13,KEYPAD,2);L(2,1,16,CHEST,1);if(mine(m.Z+16))pzlKeys.add(MK(m.X+2,Y+1,m.Z+16));for(let y=-5;y<=0;y++)L(6,y,19,LADDER,0);
  for(let i=0;i<5;i++){L(12,5,21+i,m.lv>>i&1?LAMP_ON:LAMP);L(12,1,34+i,LAMP);L(11,1,34+i,LEVER,0)}
  L(3,1,43,CHEST,4);L(9,1,43,CHEST,4);if(mine(m.Z+43))for(const u of[3,9])pzlKeys.add(MK(m.X+u,Y+1,m.Z+43));L(6,0,43,GLOW);for(const u of[2,4,8,10])L(u,1,44,GOLD);
  // 入口：小石亭和通到底的梯子
  const ex=m.X+6,ez=m.Z+1,g=column(ex,ez).h;for(let y=Y+7;y<=g;y++)for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)S(ex+i,y,ez+j,SBRICK);for(let y=Y+1;y<=g;y++){S(ex,y,ez-1,SBRICK);S(ex,y,ez,LADDER);if(ex>>4===ch.cx&&mine(ez))meta.set(MK(ex,y,ez),0)}
  for(let i=-5;i<=5;i++)for(let j=-4;j<=6;j++)for(let y=1;y<=16;y++){const x=ex+i-X0,z=ez+j-Z0,k=x+z*CS+(g+y)*CSCS;if(x<0||z<0||x>=CS||z>=CS||g+y>=H)continue;const b=d[k];if(isLog(b)||[LEAVES,PINE,PINKLEAF,VINE].includes(b)||isMapleLeaf(b))d[k]=AIR}// 石亭四周不留樹
  for(let i=-2;i<=2;i++)for(let j=-1;j<=3;j++){const c=(i===-2||i===2)&&(j===-1||j===3);for(let y=1;y<=4;y++)S(ex+i,g+y,ez+j,c&&y<4||y===4?(y===4&&!i&&j===1?GLOW:SBRICK):AIR);if(i||j)for(let y=0;y>-3;y--)S(ex+i,g+y,ez+j,SBRICK)}for(const i of[-2,2])S(ex+i,g+1,ez+1,PUMPKIN)}
{const gc=getChest;getChest=function(k){const n=!chests.has(k),c=gc(k);if(n&&pzlKeys.has(k)){const[x,,z]=k.split(',').map(Number),m=pzlOf(x>>4,z>>4);if(m&&z===m.Z+16){c.s[4]={id:GRAP,n:1};c.s[10]={id:BREAD,n:3};c.s[16]={id:TORCH,n:8}}else for(const[f,a,b,p]of PZLLOOT)if(Math.random()<p){let i;do i=Math.random()*27|0;while(c.s[i]);c.s[i]={id:f(),n:a+Math.floor(Math.random()*(b-a+1))}}}return c}}
/* 這個位置在哪座遺跡裡（含牆壁） */
function pzlIn(x,y,z){if(y<PZLY-6||y>PZLY+12)return null;const m=pzlOf(Math.floor(x)>>4,Math.floor(z)>>4);if(!m)return null;const u=Math.floor(x)-m.X,w=Math.floor(z)-m.Z;return u>=0&&u<13&&w>=0&&w<46&&(w>=14&&w<=32||y>=PZLY&&y<PZLY+8)?{m,u,w}:null}
const pzlSt=m=>((ST.pzl||{})[m.key]|0);function pzlDone(m,b){const S=ST.pzl&&typeof ST.pzl==='object'?ST.pzl:(ST.pzl={});S[m.key]=(S[m.key]|0)|b;dirtySave=true}
/* 牆壁受到保護：還沒走完之前不能直接挖過去 */
function pzlGuard(h){const q=pzlIn(h.x,h.y,h.z);if(!q||!survival()||pzlSt(q.m)&4)return false;const{u,w}=q,y=h.y-PZLY,pit=w>=14&&w<=32,own=u===0||u===12||[0,14,32,40,45].includes(w)||y===(pit?-6:0)||y===(pit?12:7)||pit&&(w<=18||w>=28)&&y<=0;return own||h.b===KEYPAD||h.b===LEVER||h.b===LADDER}
/* 密碼盤的密碼：三種東西的數量 */
function pzlCode(k){const[x,y,z]=k.split(',').map(Number),q=pzlIn(x,y,z);return q&&q.u===9&&q.w===13&&y===PZLY+2?{c:q.m.n.join(''),m:0,q:'南瓜、西瓜、書架，牆上各有幾個？'}:null}
function pzlOpen(m,w,bit){batch(()=>{for(let u=5;u<=7;u++)for(let y=1;y<=3;y++)setBlock(m.X+u,PZLY+y,m.Z+w,AIR)});pzlDone(m,bit);for(let u=5;u<=7;u++)burst(m.X+u,PZLY+2,m.Z+w,OBSIDIAN,8,1.4);snd('boom');camShake=Math.max(camShake,.25);toast('石門打開了',true)}
function pzlSolved(k){const[x,y,z]=k.split(',').map(Number),q=pzlIn(x,y,z);if(q&&getBlock(q.m.X+6,PZLY+2,q.m.Z+14)===OBSIDIAN)pzlOpen(q.m,14,1)}
function tickPzl(dt){if((pzlT-=dt)>0)return;pzlT=.3;const q=dead?null:pzlIn(P.p.x,P.p.y,P.p.z);if(!q){pzlRoom='';pzlUp=0;return}const{m,u,w}=q,r=w<14?'a':w<32?'b':w<40?'c':'d',st=pzlSt(m);
  for(const e of[...mobs])if(e.D.hostile&&!e.tame&&!e.elite&&e.hp>=e.D.hp&&pzlIn(e.p.x,e.p.y,e.p.z))removeMob(e);
  if(r!==pzlRoom){pzlRoom=r;if(!(st&4)){if(r==='a'&&!(st&1))toast('謎題遺跡：數一數牆上的南瓜、西瓜和書架');else if(r==='b')toast('箱子裡有鉤爪，蹲下對著天花板使用就能盪過去。記得看牆上的燈');else if(r==='c'&&!(st&2))toast('把五根拉桿調成和深坑牆上的燈一樣');achieve('pzl')}}
  if(r==='c'&&!copGuest()&&getBlock(m.X+6,PZLY+2,m.Z+40)===OBSIDIAN){let v=0;for(let i=0;i<5;i++)if((meta.get(MK(m.X+11,PZLY+1,m.Z+34+i))|0)&1)v|=1<<i;if(v===m.lv)pzlOpen(m,40,2)}
  if(r==='d'){if(!(st&4)){pzlDone(m,4);addXP(60);snd('levelup');toast('解開了遺跡的謎題！站在發光的地板上可以回到地面',true);achieve('pzl1');let n=0;for(const k in ST.pzl)if(ST.pzl[k]&4)n++;if(n>=3)achieve('pzl3');for(let i=0;i<4;i++)glowBurst(m.X+6.5,PZLY+1.5+i*.4,m.Z+43.5,0xffd060,14,2)}
    if(u===6&&w===43){pzlUp+=.3;if(pzlUp>1.4){pzlUp=0;const x=m.X+6,z=m.Z+3,g=column(m.X+6,m.Z+1).h;P.p.set(x+.5,g+1.05,z+.5);P.v.set(0,0,0);P.fallY=null;ready=false;tkey='';snd('portal')}}else pzlUp=0}}
addEventListener('load',()=>{const tf=tickFurn;tickFurn=function(dt){tf(dt);tickPzl(dt)};const bb=breakBlock;breakBlock=function(h){if(pzlGuard(h)){toast('古老的力量保護著這裡，挖不動');return}return bb(h)};const an=areaName;areaName=function(){return pzlIn(P.p.x,P.p.y,P.p.z)?'謎題遺跡':an()};const nw=newWorld;newWorld=function(...a){pzlKeys.clear();pzlCache.clear();return nw(...a)}});
