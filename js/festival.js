'use strict';
/* 四季節慶：每一季的第二天是節日（春節、端午、中秋、跨年）；現實世界剛好過節的那幾天，遊戲裡每天都算。
   節日裡村莊會掛起燈籠，和村民說話會收到應景的禮物，晚上有煙火或特別大的月亮；當天吃應景的食物會精神飽滿。
   農曆節日 2027 到 2032 年查表（瀏覽器的農曆在朔日接近午夜的年份會差一天，例如 2027 年春節），之後才用瀏覽器換算。資料在 ST.fest{d:哪一天, n:當天收了幾份, got:{節日:1}, ate:{節日:1}} */
const FEST=[{n:'春節',t:'今天是春節！村民準備了紅包，晚上會放煙火',food:NIANGAO,gift:[REDENV,1],col:[0xe03028,0xffc840],say:'新年恭喜，這個紅包給你'},{n:'端午節',t:'今天是端午節！吃粽子、划船都很應景',food:ZONGZI,gift:[ZONGZI,2],col:[0x3f9a4a,0xf0d060],say:'剛蒸好的粽子，帶幾個走'},
  {n:'中秋節',t:'今天是中秋節！晚上的月亮特別大',food:MOONCAKE,gift:[MOONCAKE,2],col:[0xffb040,0xfff0b0],say:'一起吃月餅、看月亮吧'},{n:'跨年',t:'今天跨年！天黑之後記得抬頭看煙火',food:TANGYUAN,gift:[ROCKET,4],col:[0x50a0ff,0xff60c0],say:'這些煙火給你，一起倒數吧'}];
const FESTFMT=(()=>{try{const f=new Intl.DateTimeFormat('en-u-ca-chinese',{month:'numeric',day:'numeric'});return f.resolvedOptions().calendar==='chinese'?f:null}catch(e){return null}})();
/* [春節, 端午, 中秋]，寫成 月*100+日 */
const FESTDAY={2027:[206,609,915],2028:[126,528,1003],2029:[213,616,922],2030:[203,605,912],2031:[123,624,1001],2032:[211,612,919]};
/* 現實的日期是哪個節日；沒有就回傳 -1 */
function festReal(d=new Date()){const m=d.getMonth()+1,q=d.getDate();if(m===12&&q===31||m===1&&q===1)return 3;const T=FESTDAY[d.getFullYear()];if(T){const n=Math.round((new Date(d.getFullYear(),m-1,q)-new Date(d.getFullYear(),(T[0]/100|0)-1,T[0]%100))/864e5),v=m*100+q;return n>=0&&n<3?0:v===T[1]?1:v===T[2]?2:-1}if(!FESTFMT)return -1;const p={};for(const x of FESTFMT.formatToParts(d))p[x.type]=x.value;const L=p.month+'-'+p.day;return['1-1','1-2','1-3'].includes(L)?0:L==='5-5'?1:L==='8-15'?2:-1}
let festR=-1,festRT=0,festWas=-1,festT=0,festFw=0;const festDeco=new Map();
const festNow=()=>festR>=0?festR:(ST.days||0)%4===1&&season>=0?season:-1;
const festDay=()=>{const D=ST.fest||(ST.fest={d:-1,n:0,got:{},ate:{}});if(D.d!==(ST.days||0)){D.d=ST.days||0;D.n=0}return D};
function festGive(mb){const f=festNow();if(f<0||!survival()||!PROFS.includes(mb.prof))return;const D=festDay(),k=(ST.days||0)+1;if(mb.festD===k||D.n>=5)return;mb.festD=k;D.n++;D.got[f]=1;dirtySave=true;const F=FEST[f],l=addItem(...F.gift);if(l>0)spawnItem(F.gift[0],l,P.p.x,P.p.y+1,P.p.z);renderInv();toast('🎁 '+F.say+'：'+iname(F.gift[0])+(F.gift[1]>1?' ×'+F.gift[1]:''));achieve('fest1')}
function festEat(id){const f=FEST.findIndex(F=>F.food===id);if(f<0||f!==festNow())return;P.fx.rested=Math.max(P.fx.rested||0,420);fxKey='';const D=festDay();D.ate[f]=1;dirtySave=true;toast(FEST[f].n+'快樂！精神飽滿');achieve('festeat');if(FEST.every((q,i)=>D.ate[i]))achieve('festall')}
function openRedEnv(){const r=Math.random(),g=r<.1?[DIAMOND,1]:r<.4?[EMERALD,5]:[EMERALD,2+(Math.random()*2|0)];if(survival())useSelected(1);const l=addItem(...g);if(l>0)spawnItem(g[0],l,P.p.x,P.p.y+1,P.p.z);glowBurst(P.p.x,P.p.y+1.3,P.p.z,0xffd040,16,1.6);snd('levelup');swing();refreshHUD();toast('紅包裡有 '+iname(g[0])+' ×'+g[1])}
/* 村莊上空的燈籠：八根柱子圍一圈，柱子之間拉線掛燈籠。只是裝飾，不佔方塊 */
function festMesh(f,c){const g=new THREE.Group(),F=FEST[f],R=9,ph=new THREE.MeshLambertMaterial({color:0x6a4426}),wire=new THREE.LineBasicMaterial({color:0x3a2a1a}),pts=[],box=new THREE.BoxGeometry(.42,.5,.42),cap=new THREE.BoxGeometry(.26,.08,.26),pole=new THREE.BoxGeometry(.16,5,.16),M=F.col.map(v=>new THREE.MeshBasicMaterial({color:v})),cm=new THREE.MeshLambertMaterial({color:0x8a5a20});g.lamps=[];
  const P8=[];for(let i=0;i<8;i++){const a=(i+.5)/8*6.283,x=Math.sin(a)*R,z=Math.cos(a)*R;let y=0;for(let k=5;k>-6;k--)if(SOLID[getBlock(Math.floor(c[0]+x),Math.floor(c[1])+k,Math.floor(c[2]+z))]){y=k+1;break}const m=new THREE.Mesh(pole,ph);m.position.set(x,y+2.5,z);g.add(m);P8.push([x,y+4.9,z])}
  for(let i=0;i<8;i++){const a=P8[i],b=P8[(i+1)%8];let q=null;for(let k=0;k<=8;k++){const t=k/8,s=Math.sin(t*Math.PI)*.8,p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-s,a[2]+(b[2]-a[2])*t];if(q)pts.push(...q,...p);q=p;if(k%2===0&&k>0&&k<8){const m=new THREE.Mesh(box,M[(i+k/2)%2]);m.position.set(p[0],p[1]-.36,p[2]);const t1=new THREE.Mesh(cap,cm);t1.position.y=.28;const t2=t1.clone();t2.position.y=-.28;m.add(t1,t2);g.add(m);g.lamps.push(m)}}}
  const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));g.add(new THREE.LineSegments(lg,wire));g.position.set(c[0],Math.floor(c[1]),c[2]);g.f=f;scene.add(g);return g}
function festDrop(k){const g=festDeco.get(k);if(!g)return;scene.remove(g);const S=new Set();g.traverse(o=>{if(o.geometry)S.add(o.geometry);if(o.material)S.add(o.material)});for(const s of S)s.dispose();festDeco.delete(k)}
/* 一發煙火；mz 是要不要離玩家遠一點 */
function festRocket(x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(.12,.4,.12),new THREE.MeshBasicMaterial({color:0xd04030}));m.position.set(x,y,z);scene.add(m);rockets.push({p:new THREE.Vector3(x,y,z),v:new THREE.Vector3((Math.random()-.5)*2,15+Math.random()*5,(Math.random()-.5)*2),t:1.2+Math.random()*.5,m,c:[FWCOL[Math.random()*8|0],FWCOL[Math.random()*8|0]]})}
function tickFest(dt){festRT-=dt;if(festRT<=0){festRT=60;festR=festReal()}const f=festNow(),out=!inNether(P.p.x)&&!inVoid(P.p.x)&&!inMagic(P.p.x);
  if(f!==festWas&&ready){festWas=f;if(f>=0&&survival())toast('🎆 '+FEST[f].t,true)}
  const big=f===2&&daylight<.45&&out&&!bloodMoon,ms=moon.scale.x+((big?3:1)-moon.scale.x)*Math.min(1,dt*.6);if(Math.abs(ms-moon.scale.x)>1e-4)moon.scale.setScalar(ms);
  if((f===0||f===3)&&daylight<.25&&out&&!bloodMoon&&!inTower()){festFw-=dt;if(festFw<=0){festFw=Math.random()<.25?.35:2.5+Math.random()*4;if(P.p.y>SEA-4&&rockets.length<8){const a=P.yaw+Math.PI+(Math.random()-.5)*2.6,r=16+Math.random()*14,x=P.p.x+Math.sin(a)*r,z=P.p.z+Math.cos(a)*r,g=groundAt(Math.floor(x),Math.floor(z));if(g)festRocket(x,Math.max(g,P.p.y)+2,z)}}}
  festT-=dt;if(festT<=0&&ready){festT=2;const T=ST.town,L=new Map();if(f>=0&&out){for(const[k,c]of villages)if(Math.hypot(c[0]-P.p.x,c[2]-P.p.z)<64&&loadedAt(Math.floor(c[0]),Math.floor(c[2])))L.set(k,c);if(T&&!T.off&&Math.hypot(T.x-P.p.x,T.z-P.p.z)<64&&loadedAt(T.x,T.z))L.set('own',[T.x+.5,T.y,T.z+.5])}
    for(const[k,g]of[...festDeco])if(!L.has(k)||g.f!==f)festDrop(k);for(const[k,c]of L)if(!festDeco.has(k))festDeco.set(k,festMesh(f,c))}
  if(festDeco.size){const t=performance.now()/1000;for(const g of festDeco.values())g.lamps.forEach((m,i)=>{m.rotation.z=Math.sin(t*1.6+i)*.12;m.rotation.x=Math.cos(t*1.3+i*2)*.08})}}
{const t=tickFurn;tickFurn=function(dt){t(dt);tickFest(dt)};const o=openTrade;openTrade=function(mb){o(mb);festGive(mb)};const e=dishEaten;dishEaten=function(id){const v=e(id);festEat(id);return v}}
