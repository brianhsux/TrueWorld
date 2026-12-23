'use strict';
/* 村民的一天：早上和下午各做各的工作，中午到村子中央聊天，傍晚回家，晚上上床睡覺，下雨就躲進屋裡。
   路用 A* 找，門會自己開、走過去再關上。狀態放在 mb.vl：a 現在的作息、s 階段（pick 找地方、go 走過去、do 正在做）、w 路線；mb.lie 是躺著睡 */
const VLLN='阿明 小美 阿土 春嬌 志偉 阿珠 大牛 秋香 阿福 小蘭 金水 月娥 阿旺 素梅 石頭 小雨 阿海 翠花 老陳 阿嬌 天寶 靜宜 阿火 小滿'.split(' ');
const vllName=mb=>mb.nm||(mb.nm=mb.tk?vllNameId(mb.tk):VLLN[Math.random()*VLLN.length|0]),vllNameId=id=>VLLN[(id*7+(seed%24))%24];
const VLLTOOL={farmer:HOE,smith:IPICK,fletcher:BOW,fisher:FROD,scholar:BOOKI};
const vllMine=mb=>mb.type==='villager'&&!!mb.home&&!mb.shop&&(PROFS.includes(mb.prof)||mb.prof==='scholar');
/* ---- 找路 ---- */
const vllDoor=b=>b===DOOR||b===DOOR_TOP;
function vllOpen(x,y,z){const b=getBlock(x,y,z);return vllDoor(b)||b!==WATER&&b!==LAVA&&b!==CACTUS&&b!==FIRE&&!boxOf(x,y,z)}
function vllStand(x,y,z){if(!vllOpen(x,y,z)||!vllOpen(x,y+1,z)||vllDoor(getBlock(x,y-1,z)))return false;const q=boxOf(x,y-1,z);if(!q)return false;let t=-9;for(const b of q)t=Math.max(t,b[4]);return t<=y+.01&&t>y-.6}
/* 頭上有沒有屋頂 */
const vllRoof=(x,y,z)=>{for(let k=2;k<14;k++)if(SOLID[getBlock(x,y+k,z)])return true;return false};
function vllPath(x0,y0,z0,g,near,max=2600,roof=false){const id=(x,y,z)=>((x-x0+64)*128+(z-z0+64))*64+(y-y0+32),hh=(x,y,z)=>Math.max(0,Math.abs(x-g[0])+Math.abs(z-g[2])-near)+Math.abs(y-g[1])*.5,Q=[],G=new Map(),F=new Map();
  const push=(f,n)=>{let i=Q.length;Q.push([f,n]);while(i>0){const p=(i-1)>>1;if(Q[p][0]<=Q[i][0])break;[Q[p],Q[i]]=[Q[i],Q[p]];i=p}},pop=()=>{const r=Q[0],l=Q.pop();if(Q.length){Q[0]=l;let i=0;for(;;){let a=i*2+1;if(a>=Q.length)break;if(a+1<Q.length&&Q[a+1][0]<Q[a][0])a++;if(Q[i][0]<=Q[a][0])break;[Q[a],Q[i]]=[Q[i],Q[a]];i=a}}return r};
  let s=null;for(const d of[0,1,-1])if(vllStand(x0,y0+d,z0)){s=[x0,y0+d,z0];break}if(!s)return null;G.set(id(...s),0);push(hh(...s),s);
  while(Q.length&&max-->0){const c=pop()[1],[x,y,z]=c,k=id(x,y,z),gc=G.get(k);if(Math.abs(x-g[0])+Math.abs(z-g[2])<=near&&Math.abs(y-g[1])<=1&&(!roof||vllRoof(x,y,z))){const L=[c];let q=k;while(F.has(q)){const p=F.get(q);L.push(p);q=id(...p)}return L.reverse()}
    for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Z=z+b;if(Math.abs(X-x0)>50||Math.abs(Z-z0)>50)continue;let Y=null;if(vllStand(X,y,Z))Y=y;else if(vllStand(X,y+1,Z)&&vllOpen(x,y+2,z))Y=y+1;else if(vllOpen(X,y,Z)&&vllOpen(X,y+1,Z)){if(vllStand(X,y-1,Z))Y=y-1;else if(vllOpen(X,y-1,Z)&&vllStand(X,y-2,Z))Y=y-2}
      if(Y==null||Math.abs(Y-y0)>24)continue;const n=gc+1+Math.abs(Y-y)*.4+(isCrop(getBlock(X,Y,Z))?1.5:0),q=id(X,Y,Z);if(G.has(q)&&G.get(q)<=n)continue;G.set(q,n);F.set(q,c);push(n+hh(X,Y,Z),[X,Y,Z])}}return null}
/* ---- 附近有哪些地方：床、工作的地方、作物、水邊。每個村子 45 秒重看一次 ---- */
const vllSpots=new Map(),VLLWORK={smith:new Set([FURNACE,FURNACE_LIT,ANVIL,GRIND]),fletcher:new Set([CRAFT,TARGET]),scholar:new Set([BOOKSH,ENCHANT])};
function vllLook(home){const hx=Math.floor(home[0]),hy=Math.floor(home[1]),hz=Math.floor(home[2]),k=seed+'|'+hx+','+hz,now=performance.now();let S=vllSpots.get(k);if(S&&now-S.t<45000)return S;S={t:now,bed:[],smith:[],fletcher:[],scholar:[],farmer:[],fisher:[]};if(vllSpots.size>12)vllSpots.clear();vllSpots.set(k,S);const R=22;
  for(let x=hx-R;x<=hx+R;x++)for(let z=hz-R;z<=hz+R;z++){const c=chunks.get(K(x>>4,z>>4));if(!c||c.dirty){S.t=now-42000;continue}const i=(x&15)+(z&15)*CS;for(let y=Math.max(2,hy-6);y<=Math.min(H-3,hy+8);y++){const b=c.data[i+y*CSCS];if(b===AIR||b===GRASS||b===DIRT||b===STONE)continue;
    if(b===BED){let r=false;for(let q=1;q<=6&&!r;q++)r=!!SOLID[c.data[i+(y+q)*CSCS]];if(r)S.bed.push([x,y,z])}else if(isCrop(b))S.farmer.push([x,y,z]);else if(b===WATER){if(S.fisher.length<60&&c.data[i+(y+1)*CSCS]===AIR)for(const[a,d]of[[1,0],[-1,0],[0,1],[0,-1]])if(vllStand(x+a,y+1,z+d)){S.fisher.push([x+a,y+1,z+d,x,z]);break}}
    else if(c.data[i+(y-1)*CSCS]!==b)for(const p in VLLWORK)if(VLLWORK[p].has(b))S[p].push([x,y,z])}}return S}
/* ---- 作息 ---- */
const vllDay=()=>rainAmt>.5||bloodMoon?(time>.53&&time<.98?'sleep':'home'):time<.01||time>=.98?'home':time<.19?'work':time<.29?'chat':time<.46?'work':time<.53?'home':'sleep';
let vllBud=0;
function vllPick(mb,V){const S=vllLook(mb.home),p=mb.p,ds=q=>Math.hypot(q[0]-p.x,q[2]-p.z),used=(q,f)=>mobs.some(m=>m!==mb&&m.vl&&!m.dead&&(f?m.vl.bed:m.vl.g)&&(f?m.vl.bed:m.vl.g).slice(0,3).join()===q.slice(0,3).join());
  if(V.a==='sleep'||V.a==='home'){if(V.bed&&getBlock(...V.bed)!==BED)V.bed=null;if(!V.bed){const sp=P.spawn||[],L=S.bed.filter(q=>!used(q,1)&&!(Math.floor(sp[0])===q[0]&&Math.floor(sp[2])===q[2])).sort((a,b)=>ds(a)-ds(b));V.bed=L[0]||null}return V.bed?[V.bed,V.a==='home'?2:1]:null}
  if(V.a==='chat'){const a=Math.random()*6.28,r=3.4+Math.random()*1.6,x=Math.floor(mb.home[0]+Math.sin(a)*r),z=Math.floor(mb.home[2]+Math.cos(a)*r);for(let y=Math.floor(mb.home[1])+2;y>mb.home[1]-4;y--)if(vllStand(x,y,z))return[[x,y,z],0];return null}
  let L=S[mb.prof]||[];if(mb.prof==='farmer')L=L.filter(q=>!cropRipe(getBlock(...q))||Math.random()<.2);if(mb.prof==='fletcher'&&!L.length)L=S.smith;L=L.filter(q=>!used(q));if(!L.length)return null;const q=L[Math.random()*L.length|0];return[q,mb.prof==='fisher'||mb.prof==='farmer'?0:1]}
function vllSteer(mb,dt,dx,dz,dist){if(!vllMine(mb))return null;const V=mb.vl||(mb.vl={a:'',s:'pick',cd:Math.random()*4,t:0,st:0,ph:Math.random()*6});
  if(mb.panic>0||raid){if(mb.lie)vllUp(mb);V.s='pick';V.w=null;V.cd=1;return null}
  if(V.wake>0){V.wake-=dt;if(mb.lie)vllUp(mb);V.s='pick';V.w=null;return[Math.atan2(dx,dz),0]}
  const a=vllDay();if(a!==V.a){V.a=a;V.s='pick';V.w=null;V.g=null;if(mb.lie)vllUp(mb);V.cd=Math.random()*5}
  if(V.cd>0){V.cd-=dt;return null}
  if(V.s==='pick'){if(vllBud>0)return[mb.yaw,0];vllBud=.12;const q=vllPick(mb,V);if(!q){V.cd=12+Math.random()*8;return null}V.g=q[0];const w=vllPath(Math.floor(mb.p.x),Math.floor(mb.p.y+.1),Math.floor(mb.p.z),q[0],q[1],2600,/* 回家要進到屋裡，不能停在牆外；床在露天就沒辦法 */V.a==='home'&&vllRoof(...q[0]));if(!w){V.g=null;V.bad=(V.bad||0)+1;if(V.bad>2){V.bed=null;V.bad=0;if(dist>5)vllBack(mb)}V.cd=6+Math.random()*6;return null}V.w=w;V.i=0;V.st=0;V.s='go';V.bad=0}
  if(V.s==='go'){const w=V.w,c=w[V.i],ex=c[0]+.5-mb.p.x,ez=c[2]+.5-mb.p.z,d=Math.hypot(ex,ez);for(const n of[c,w[V.i+1]])if(n&&getBlock(n[0],n[1],n[2])===DOOR&&Math.hypot(n[0]+.5-mb.p.x,n[2]+.5-mb.p.z)<1.7)vllDoorOpen(n[0],n[1],n[2]);
    V.st+=dt;if(d<.28){V.i++;V.st=0;if(V.i>=w.length){V.s='do';V.t=a==='work'?14+Math.random()*12:a==='chat'?20+Math.random()*25:1e9;V.fx=1}return[mb.yaw,mb.D.speed*.3]}
    if(V.st>3.5){V.s='pick';V.w=null;V.cd=1+Math.random()*2}return[Math.atan2(ex,ez),mb.D.speed*(a==='home'||a==='sleep'?.75:.6)]}
  V.t-=dt;const g=V.g;if(V.t<0){V.s='pick';V.g=null;V.cd=2+Math.random()*7;return null}
  if(a==='sleep'){if(getBlock(...g)!==BED){V.bed=null;V.s='pick';return null}if(!mb.lie){mb.lie=true;mb.p.set(g[0]+.5,g[1]+.57,g[2]+.5)}mb.v.set(0,0,0);return[0,0]}
  let f=a==='chat'?[mb.home[0],mb.home[2]]:mb.prof==='fisher'&&g.length>3&&a==='work'?[g[3]+.5,g[4]+.5]:[g[0]+.5,g[2]+.5];if(a==='chat'){let o=null,od=5;for(const m of mobs)if(m!==mb&&m.vl&&m.vl.a==='chat'&&m.vl.s==='do'&&!m.dead){const q=m.p.distanceTo(mb.p);if(q<od){od=q;o=m}}if(o)f=[o.p.x,o.p.z]}
  if(a==='home')f=[mb.p.x+dx,mb.p.z+dz];if(a==='work'){V.fx-=dt;if(V.fx<=0){V.fx=mb.prof==='smith'?.9:2.6;vllFx(mb,g,dist)}}
  return[a==='home'&&dist>7||Math.hypot(f[0]-mb.p.x,f[1]-mb.p.z)<.2?mb.yaw:Math.atan2(f[0]-mb.p.x,f[1]-mb.p.z),0]}
/* 困在屋頂之類走不出來的地方：回到村子中央 */
function vllBack(mb){for(let i=0;i<40;i++){const a=Math.random()*6.28,r=3+i*.12,x=Math.floor(mb.home[0]+Math.sin(a)*r),z=Math.floor(mb.home[2]+Math.cos(a)*r),h=Math.floor(mb.home[1]);for(const d of[0,1,-1,2,-2])if(vllStand(x,h+d,z)){mb.p.set(x+.5,h+d+.02,z+.5);mb.v.set(0,0,0);return}}}
function vllFx(mb,g,dist){const near=dist<12&&ac,q=Math.max(0,1-dist/12);mb.vl.sw=.35;try{if(mb.prof==='smith'){burst(g[0],g[1]+.9,g[2],GLOW,2,.5);if(near)tone(1500,1100,.12,'triangle',.035*q)}
  else if(mb.prof==='farmer'){const b=getBlock(...g);if(isCrop(b)){burst(g[0],g[1]+.1,g[2],DIRT,3,.4);if(near)noiseHit(.08,700,.05*q,3);if(!cropRipe(b)&&Math.random()<.35)batchLate(()=>setBlock(g[0],g[1],g[2],b+1))}}
  else if(mb.prof==='fletcher'){burst(g[0],g[1]+.9,g[2],PLANKS,2,.4);if(near)noiseHit(.07,1500,.04*q,3)}
  else if(mb.prof==='fisher'&&Math.random()<.5){burst(g[3],g[1]-.2,g[4],WATER,4,.4);if(near)noiseHit(.1,900,.04*q,2)}}catch(e){}}
/* ---- 門：只關自己開的 ---- */
const vllDoors=new Map();
function vllDoorOpen(x,y,z){const k=MK(x,y,z),m=meta.get(k)|0;if(m&4){const d=vllDoors.get(k);if(d)d.t=.9;return}meta.set(k,m|4);batchLate(()=>{setBlock(x,y,z,DOOR);setBlock(x,y+1,z,DOOR_TOP)});vllDoors.set(k,{x,y,z,t:.9});if(Math.hypot(x-P.p.x,z-P.p.z)<14)snd('place')}
function vllDoorTick(dt){for(const[k,d]of vllDoors){d.t-=dt;if(d.t>0)continue;const by=q=>Math.abs(q.x-d.x-.5)<1.15&&Math.abs(q.z-d.z-.5)<1.15&&Math.abs(q.y-d.y)<2;if(by(P.p)||mobs.some(m=>!m.dead&&by(m.p))){d.t=.4;continue}vllDoors.delete(k);const m=meta.get(k)|0;if(getBlock(d.x,d.y,d.z)!==DOOR||!(m&4))continue;meta.set(k,m&~4);batchLate(()=>{setBlock(d.x,d.y,d.z,DOOR);setBlock(d.x,d.y+1,d.z,DOOR_TOP)});if(Math.hypot(d.x-P.p.x,d.z-P.p.z)<14)snd('dig')}}
/* ---- 樣子：躺下、手上的工具、轉頭看人 ---- */
function vllLie(mb){const R=mb.R.root,s=.64;mb.lay=true;R.rotation.order='YXZ';R.rotation.set(-Math.PI/2,0,0);R.scale.setScalar(s);R.position.set(mb.p.x,mb.p.y+.1,mb.p.z+.74);for(const l of mb.R.legs)l.visible=false}
function vllUp(mb){mb.lie=mb.lay=false;const R=mb.R.root;R.rotation.set(0,mb.yaw,0);R.scale.setScalar(mb.D.scale||1);for(const l of mb.R.legs)l.visible=true;const V=mb.vl;if(V&&V.w&&V.w.length){const c=V.w[V.w.length-1];mb.p.set(c[0]+.5,c[1]+.02,c[2]+.5)}}
const vllTG=new THREE.PlaneGeometry(.62,.62),vllTM=new Map();
function vllHold(mb,on){let h=mb.vl.h;if(!h){if(!on)return;const id=VLLTOOL[mb.prof];let m=vllTM.get(id);if(!m)vllTM.set(id,m=new THREE.MeshLambertMaterial({map:itemTexB(id),transparent:true,alphaTest:.4,side:THREE.DoubleSide}));h=mb.vl.h=new THREE.Mesh(vllTG,m);h.position.set(.08,1.3,.6);h.rotation.set(0,-1.2,0);mb.R.root.add(h)}h.visible=on;if(on)h.rotation.x=mb.vl.sw>0?Math.sin(mb.vl.sw/.35*Math.PI)*.9:0}
/* ---- 說話泡泡 ---- */
const VLLSAY=[['今天的天氣真好',()=>weather===0&&time<.45],['雨下好大，等一下再出門',()=>rainAmt>.5],['該睡了，明天還要早起',()=>time>.46&&time<.6],['早安！睡得好嗎？',()=>time<.08],['中午了，出來走走',()=>time>.19&&time<.29],
  ['聽說地底有會說話的石像'],['我奶奶見過海怪，真的'],['晚上別在外面待太久'],['昨晚又聽到殭屍在敲門'],['你走了好遠的路吧？'],['井水今天特別甜'],['對井丟綠寶石可以許願喔'],['聽說虛空裡有會飛的船'],['火山旁邊的石頭很漂亮'],
  ['春天到了，花都開了',()=>season===0],['夏天就是要去海邊',()=>season===1],['樹葉都變紅了',()=>season===2],['好冷，想喝熱可可',()=>season===3],
  ['這塊田快收成了',m=>m.prof==='farmer'],['種菜要有耐心',m=>m.prof==='farmer'],['番茄加蛋最好吃',m=>m.prof==='farmer'],['爐火要夠旺才行',m=>m.prof==='smith'],['好劍要慢慢敲',m=>m.prof==='smith'],['缺鐵，好缺鐵',m=>m.prof==='smith'],['羽毛要選直的',m=>m.prof==='fletcher'],['我能射中天上的蝙蝠',m=>m.prof==='fletcher'],['噓，魚會跑掉',m=>m.prof==='fisher'],['昨天釣到這麼大一條',m=>m.prof==='fisher'],['書裡什麼都有',m=>m.prof==='scholar'],
  ['大英雄來了！',()=>repRank()>=3],['謝謝你常常來幫忙',()=>repRank()>=2],['沒見過你，新來的？',()=>repRank()===0],['你身上的盔甲好閃亮',()=>armor.some(s=>s)],['你養的小狼好乖',()=>mobs.some(m=>m.tame&&m.type==='wolf')],['聽說你打敗了龍？',()=>dragonDone],['住在你的村子真好',m=>!!m.tk],['你彈的琴很好聽',()=>ST.pno&&ST.pno.d>0]];
const VLLTALK=[['你家的雞又跑來我家了','那是你家的吧？'],['晚上吃什麼？','麵包，還是麵包'],['昨天的流星你看到沒','我許願要一頭牛'],['最近生意好嗎','有人拿一堆樹枝來換'],['你有沒有聽到怪聲','那是我的肚子'],['我想去看海','帶我一起去'],['新來的那個人好忙','聽說他在蓋城堡']];
const vllB=[];let vllSayT=4,vllNext=null;
function vllTex(t){const c=document.createElement('canvas'),g=c.getContext('2d'),f='700 34px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';g.font=f;const w=Math.ceil(g.measureText(t).width)+44;c.width=w;c.height=78;g.font=f;g.fillStyle='rgba(255,250,235,.95)';g.strokeStyle='#4a3420';g.lineWidth=4;g.beginPath();if(g.roundRect)g.roundRect(3,3,w-6,56,16);else g.rect(3,3,w-6,56);g.fill();g.stroke();g.beginPath();g.moveTo(w/2-10,58);g.lineTo(w/2,75);g.lineTo(w/2+10,58);g.fill();g.stroke();g.fillRect(w/2-9,52,18,7);g.fillStyle='#3b2714';g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,32);const x=new THREE.CanvasTexture(c);x.minFilter=THREE.LinearFilter;x.generateMipmaps=false;return[x,w,78]}
function vllTalk(mb,t){for(let i=vllB.length-1;i>=0;i--)if(vllB[i].m===mb)vllDrop(i);const[x,w,h]=vllTex(t),s=new THREE.Sprite(new THREE.SpriteMaterial({map:x,transparent:true,depthWrite:false,fog:false}));s.scale.set(w*.0088,h*.0088,1);scene.add(s);vllB.push({m:mb,s,t:3.2+t.length*.09});mb.vl.look=4}
function vllDrop(i){const b=vllB[i];scene.remove(b.s);b.s.material.map.dispose();b.s.material.dispose();vllB.splice(i,1)}
function vllChat(dt){for(let i=vllB.length-1;i>=0;i--){const b=vllB[i];b.t-=dt;if(b.t<=0||b.m.dead||!mobs.includes(b.m)||b.m.lie){vllDrop(i);continue}b.s.position.set(b.m.p.x,b.m.p.y+2.62,b.m.p.z);b.s.material.opacity=Math.min(1,b.t*3)}
  if(vllNext&&(vllNext.t-=dt)<=0){const n=vllNext;vllNext=null;if(!n.m.dead&&!n.m.lie&&mobs.includes(n.m)&&n.m.vl)vllTalk(n.m,n.x)}
  if(ui!==null||(vllSayT-=dt)>0)return;vllSayT=7+Math.random()*7;const L=mobs.filter(m=>m.vl&&!m.dead&&!m.lie&&m.panic<=0&&m.p.distanceTo(P.p)<10&&Math.abs(m.p.y-P.p.y)<4);if(!L.length||vllNext)return;const m=L[Math.random()*L.length|0],o=m.vl.a==='chat'&&mobs.find(q=>q!==m&&q.vl&&q.vl.a==='chat'&&!q.dead&&q.p.distanceTo(m.p)<6);
  if(o&&Math.random()<.65){const q=VLLTALK[Math.random()*VLLTALK.length|0];vllTalk(m,q[0]);vllNext={m:o,x:q[1],t:2.4};return}const A=VLLSAY.filter(q=>q[0]!==vllLast&&(!q[1]||q[1](m))),sp=A.filter(q=>q[1]),q=(sp.length&&Math.random()<.6?sp:A);vllLast=q[Math.random()*q.length|0][0];vllTalk(m,vllLast)}
let vllLast='';
const vllZ=[];let vllZT=null;
function vllZzz(L){const t=performance.now()/1000;L=L.filter(m=>m.p.distanceTo(P.p)<26).slice(0,6);while(vllZ.length<L.length*2){if(!vllZT){const c=document.createElement('canvas');c.width=c.height=48;const g=c.getContext('2d');g.font='900 42px sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=6;g.strokeStyle='#23304a';g.strokeText('z',24,24);g.fillStyle='#dff0ff';g.fillText('z',24,24);vllZT=new THREE.CanvasTexture(c)}const s=new THREE.Sprite(new THREE.SpriteMaterial({map:vllZT,transparent:true,depthWrite:false,fog:false}));scene.add(s);vllZ.push(s)}
  vllZ.forEach((s,i)=>{const m=L[i>>1];s.visible=!!m;if(!m)return;const f=(t*.45+(i&1)*.5+(i>>1)*.23)%1;s.position.set(m.p.x+.15+Math.sin(f*5)*.12,m.p.y+.45+f*.8,m.p.z-.3);s.scale.setScalar(.14+f*.2);s.material.opacity=Math.min(1,f*5,(1-f)*2.5)})}
function vllAfter(dt){vllBud=Math.max(0,vllBud-dt);vllDoorTick(dt);const L=[];for(const m of mobs){if(m.type!=='villager'||!m.vl)continue;const V=m.vl;V.sw=Math.max(0,(V.sw||0)-dt);V.look=Math.max(0,(V.look||0)-dt);if(m.dead){if(m.lay)vllUp(m);continue}if(m.lie){vllLie(m);L.push(m);if(V.h)V.h.visible=false;m.R.head.rotation.set(0,0,0);continue}
    vllHold(m,V.a==='work'&&V.s==='do'&&V.cd<=0&&!(V.wake>0));const dx=P.p.x-m.p.x,dz=P.p.z-m.p.z,d=Math.hypot(dx,dz);let y=0;if(d<(V.look>0?9:4.5)&&d>.3){y=((Math.atan2(dx,dz)-m.yaw+Math.PI*5)%(Math.PI*2))-Math.PI;y=Math.abs(y)>1.9?0:clamp(y,-1,1)}V.hy=(V.hy||0)+(y-(V.hy||0))*Math.min(1,dt*6);m.R.head.rotation.y=V.hy;if(V.sw>0)m.R.head.rotation.x=Math.sin(V.sw/.35*Math.PI)*.25}
  vllZzz(L);vllChat(dt)}
addEventListener('load',()=>{const tm=tickMobs;tickMobs=function(dt){tm(dt);if(ready)vllAfter(dt)};
  const ot=openTrade;openTrade=function(mb){if(mb&&mb.vl){const z=mb.lie;mb.vl.wake=z?20:6;if(z)vllUp(mb);vllDropOf(mb)}ot(mb);if(mb&&mb.lay===false&&time>.53)achieve('sleepy')};
  const cm=clearMobs;clearMobs=function(...a){for(let i=vllB.length-1;i>=0;i--)vllDrop(i);vllNext=null;vllDoors.clear();vllSpots.clear();return cm(...a)}});
function vllDropOf(mb){for(let i=vllB.length-1;i>=0;i--)if(vllB[i].m===mb)vllDrop(i)}
