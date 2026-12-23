'use strict';
/* 冒險夥伴：村莊裡會有想出門冒險的人，用綠寶石僱用，最多帶兩位。劍士擋在前面、弓手遠遠射箭、療癒師幫忙補血。
   可以給武器、盔甲和放東西的背袋；會升級；血量歸零只會倒下休息，不會消失。
   資料全在 ST.mates（跟著存檔走），世界裡的模型只是照資料生出來的：[{id,n 名字,c 職業,lk 外觀,x 經驗,hp,w 武器,ar[4],bg[9],st 1 等候,ag 1 主動,pk 1 撿東西,p 位置,dn 倒下剩幾秒}] */
const CPN_C=[{n:'劍士',t:'站在前面近身打怪，生命最多',hp:34,ic:ISWORD,d:4},{n:'弓手',t:'保持距離射箭，不用給箭',hp:24,ic:BOW,d:4},{n:'療癒師',t:'替你和夥伴補血，也會用光彈幫忙',hp:26,ic:PO_HEAL,d:3}],
  CPN_N=['阿凱','小梅','大山','青禾','老白','芽芽','石頭','雨晴','阿澤','沐沐','鐵柱','星河'],CPN_MAX=2,CPN_LV=10,CPN_DOWN=40;
MOBDEF.mate={name:'冒險夥伴',hp:26,w:.6,h:1.9,speed:3.7,body:0x3f8f8a,face:null,drops:[],sound:[320,260]};MOBDEF.mate.face=MOBDEF.villager.face;BCW.mate='村莊裡，付綠寶石就能一起冒險';
const cpnAll=()=>ST.mates||[],cpnLv=d=>{let l=1;while(l<CPN_LV&&(d.x||0)>=cpnNeed(l+1))l++;return l},cpnNeed=l=>(l-1)*(l+4)*3,cpnHp=d=>CPN_C[d.c].hp+(cpnLv(d)-1)*4,
  cpnDmg=d=>{const w=d.w&&IT[d.w.id];return(CPN_C[d.c].d+Math.max(0,((d.c===1?w&&w.art==='bow'?2:0:w&&w.dmg)||0)*.75)+(d.w?enchOf(d.w,d.c===1?'power':'sharp'):0))*(1+(cpnLv(d)-1)*.07)},
  cpnPts=d=>d.ar.reduce((a,s)=>a+(s&&IT[s.id].armor?IT[s.id].armor.pts:0),0),cpnPay=d=>[10,10,14][d.c];
/* ---- 模型：和玩家的角色同樣的比例，盔甲和手上的東西看得見 ---- */
let cpnBuild=null;const cpnFace=new Map();
function cpnFaceTex(k){if(!cpnFace.has(k)){const[s,h]=k;cpnFace.set(k,faceTex(x=>{const S=LKC.s[1][s],HR=LKC.h[1][h];px8(x,S,[[0,0,8,8]]);px8(x,HR,[[0,0,8,2],[0,2],[7,2]]);px8(x,'#fff',[[1,3],[6,3]]);px8(x,'#2a3a5a',[[2,3],[5,3]]);px8(x,'#8a4a3c',[[3,6,2,1]])}))}return cpnFace.get(k)}
{const bm=buildMob;buildMob=function(type){if(type!=='mate')return bm(type);const d=cpnBuild||{c:0,lk:[0,1,0,0]},L=d.lk,root=new THREE.Group(),mats=[],M=c=>{const m=mat(c);mats.push(m);return m},sh=M(LKC.t[1][L[2]]),sk=M(LKC.s[1][L[0]]),hr=M(LKC.h[1][L[1]]),pt=M(LKC.p[1][L[3]]),bt=M(0x4a3626);curMats=mats;
  const piv=(x,y)=>{const g=new THREE.Group();g.position.set(x,y,0);root.add(g);return g},A=[[],[],[],[]],am=[0,1,2,3].map(()=>M(0xffffff)),arm=(k,w,h,e,x,y,z,p)=>{const m=boxM(w,h,e,am[k],x,y,z,p);m.visible=false;A[k].push(m)};
  boxM(.5,.7,.26,sh,0,1.08,0,root);boxM(.51,.07,.27,bt,0,.76,0,root);arm(1,.56,.62,.32,0,1.13,0,root);
  if(d.c===2){const w=M(0xf4efe0);boxM(.54,.6,.3,w,0,.7,0,root);boxM(.12,.12,.03,M(0xe05a6a),0,1.2,.15,root)}else if(d.c===1){boxM(.2,.55,.16,bt,.12,1.12,-.22,root).rotation.z=.35}else boxM(.54,.12,.3,M(0xa83a34),0,1.38,0,root);
  const legs=[],arms=[];for(const s of[-1,1]){const l=piv(s*.13,.74);boxM(.23,.6,.24,pt,0,-.3,0,l);boxM(.24,.15,.27,bt,0,-.66,.01,l);arm(2,.27,.46,.28,0,-.24,0,l);arm(3,.28,.24,.31,0,-.62,.01,l);legs.push(l);const a=piv(s*.35,1.38);boxM(.19,.34,.22,sh,0,-.13,0,a);boxM(.17,.36,.2,sk,0,-.47,0,a);arm(1,.25,.26,.28,0,-.06,0,a);arms.push(a)}
  const head=piv(0,1.43);headM(.44,.44,.42,{face:cpnFaceTex(L.slice(0,2))},sk,0,.23,0,head);boxM(.47,.13,.45,hr,0,.42,-.01,head);boxM(.47,.34,.12,hr,0,.27,-.18,head);arm(0,.52,.28,.5,0,.39,0,head);const hold=new THREE.Group();hold.position.set(0,-.62,.1);arms[0].add(hold);return{root,legs,mats,head,mtArms:arms,A,am,hold}}}
/* 照資料換上盔甲和手上的武器 */
function cpnDress(R,d){for(let k=0;k<4;k++){const s=d.ar&&d.ar[k],c=s&&(IT[s.id].col||[190,190,200]);for(const m of R.A[k])m.visible=!!s;if(s)R.am[k].color.setRGB(c[0]/255,c[1]/255,c[2]/255)}while(R.hold.children.length){const o=R.hold.children[0];R.hold.remove(o);o.geometry.dispose();o.material.dispose()}
  const id=d.w?d.w.id:d.c===1?BOW:d.c===2?WHEAL:WSWORD;const o=new THREE.Mesh(new THREE.PlaneGeometry(.62,.62),new THREE.MeshBasicMaterial({map:itemTex(id),alphaTest:.5,side:THREE.DoubleSide}));o.rotation.set(0,-Math.PI/2-.9,0);o.position.set(-.18,.2,.14);R.hold.add(o)}
const cpnPic=d=>{cpnBuild=d;try{return mobPortrait('mate',0,JSON.stringify([d.c,d.lk,d.ar.map(s=>s&&s.id),d.w&&d.w.id]),R=>cpnDress(R,d))}finally{cpnBuild=null}};
function cpnSpawn(d,x,y,z){cpnBuild=d;const m=spawnMob('mate',x,y,z);cpnBuild=null;m.md=d;m.hp=d.hp??cpnHp(d);m.label=undefined;cpnDress(m.R,d);return m}
/* ---- 找人 ---- */
const cpnMake=(id,h)=>({id,n:CPN_N[Math.floor(h(1)*CPN_N.length)],c:Math.floor(h(2)*3),lk:[Math.floor(h(3)*5),Math.floor(h(4)*7),Math.floor(h(5)*8),Math.floor(h(6)*6)],x:(ST.mtMem||{})[id]||0,ar:[null,null,null,null],w:null,bg:Array(9).fill(null),ag:1,pk:1});
const cpnFree=(x,y,z)=>SOLID[getBlock(x,y-1,z)]&&!SOLID[getBlock(x,y,z)]&&!SOLID[getBlock(x,y+1,z)]&&!isLiq(getBlock(x,y,z))&&!isLiq(getBlock(x,y-1,z))&&getBlock(x,y-1,z)!==CACTUS;
function cpnSpot(cx,cy,cz,r){for(let i=0;i<24;i++){const a=i*2.4,q=1.5+(i/24)*r,x=Math.floor(cx+Math.sin(a)*q),z=Math.floor(cz+Math.cos(a)*q);if(!loadedAt(x,z))continue;for(let y=Math.floor(cy)+3;y>cy-4;y--)if(cpnFree(x,y,z))return[x+.5,y+.02,z+.5]}return null}
let cpnVT=0;function cpnVillages(dt){if((cpnVT-=dt)>0)return;cpnVT=2.5;for(const[key,c]of villages){const D=Math.hypot(c[0]-P.p.x,c[2]-P.p.z);if(D>50||!loadedAt(Math.floor(c[0]),Math.floor(c[2])))continue;const id='v'+key;if((ST.mtGone||[]).includes(id)||mobs.some(m=>m.type==='mate'&&m.md&&m.md.id===id))continue;const[a,b]=key.split(',').map(Number);if(hash(a,941,b)>.75)continue;const s=cpnSpot(c[0],c[1],c[2],9);if(!s)continue;const m=cpnSpawn(cpnMake(id,k=>hash(a*7+k,942,b*3+k)),...s);m.home=c}}
/* ---- 每幀 ---- */
const cpnOf=d=>mobs.find(m=>m.md===d&&!m.dead);
const cpnHide=()=>inTower()||P.drg||inSub();
function cpnNear(m){const s=cpnSpot(P.p.x,P.p.y,P.p.z,3.5);if(!s)return false;m.p.set(...s);m.v.set(0,0,0);m.tgt=null;return true}
function cpnSee(a,b){const n=Math.ceil(a.p.distanceTo(b.p)*2);for(let i=1;i<n;i++){const t=i/n;if(SOLID[getBlock(Math.floor(a.p.x+(b.p.x-a.p.x)*t),Math.floor(a.p.y+1.4+(b.p.y+b.D.h*.5-a.p.y-1.4)*t),Math.floor(a.p.z+(b.p.z-a.p.z)*t))])return false}return true}
let cpnT=0;
function tickMates(dt){if(!ready)return;cpnVillages(dt);const L=cpnAll();if(!L.length)return;const hide=cpnHide();
  for(const d of L){let m=cpnOf(d);if(d.dn>0){d.dn-=dt;if(d.dn<=0){d.dn=0;d.hp=Math.round(cpnHp(d)*.5);if(m){m.hp=d.hp;glowBurst(m.p.x,m.p.y+1,m.p.z,0x9cff9c,12,1)}toast(d.n+'休息好了，可以繼續走');dirtySave=true}}
    if(hide){if(m&&!d.st)removeMob(m);continue}
    if(!m){if(d.st&&d.p){if(!loadedAt(Math.floor(d.p[0]),Math.floor(d.p[2]))||Math.hypot(d.p[0]-P.p.x,d.p[2]-P.p.z)>70)continue;m=cpnSpawn(d,...d.p)}else{const s=cpnSpot(P.p.x,P.p.y,P.p.z,3.5);if(!s)continue;m=cpnSpawn(d,...s)}m.owned=true;continue}
    m.owned=true;d.hp=m.hp;d.p=[Math.round(m.p.x*100)/100,Math.round(m.p.y*100)/100,Math.round(m.p.z*100)/100];const dd=m.p.distanceTo(P.p);
    if(!d.st&&!dead&&(dd>24||m.p.y<1||Math.abs(m.p.y-P.p.y)>7&&P.ground||!loadedAt(Math.floor(m.p.x),Math.floor(m.p.z))||P.ground&&m.lost>4)){if((m.tpT=(m.tpT||0)-dt)<=0){m.tpT=1;if(cpnNear(m))m.lost=0}}
    m.lost=!d.st&&!m.tgt&&!d.dn&&dd>6?(m.lost||0)+dt:0;
    m.panic=0;m.R.root.rotation.z=d.dn>0?1.35:0;const A=m.R.mtArms,w=Math.sin(m.walk)*Math.min(1,Math.hypot(m.v.x,m.v.z))*.6;m.swT=Math.max(0,(m.swT||0)-dt);A[0].rotation.x=m.swT>0?-.4-Math.sin((1-m.swT/.3)*Math.PI)*1.5:-w-.3;A[1].rotation.x=w;
    // 怪物貼到身上會打夥伴
    if(!d.dn)for(const o of mobs)if(o.D.hostile&&!o.dead&&!o.owned&&o.atkT<=0&&Math.abs(o.p.y-m.p.y)<1.8&&Math.hypot(o.p.x-m.p.x,o.p.z-m.p.z)<o.D.w/2+.8){o.atkT=1.1;hurtMob(m,o.D.dmg||2,o.p)}
    if(!d.dn&&m.hp<cpnHp(d)&&m.hurtT<=0)m.hp=Math.min(cpnHp(d),m.hp+dt*(m.tgt?.05:.35));
    if(d.pk&&!d.dn&&(m.pkT=(m.pkT||0)-dt)<=0){m.pkT=.5;cpnPick(m,d)}
    if(d.c===2&&!d.dn&&(m.heT=(m.heT||0)-dt)<=0){m.heT=1;const lv=cpnLv(d),all=[...L.map(q=>q===d?null:cpnOf(q)).filter(q=>q&&!q.md.dn&&q.hp<cpnHp(q.md)*.7&&q.p.distanceTo(m.p)<12)];if(survival()&&!dead&&P.hp<15&&dd<12){P.hp=Math.min(20,P.hp+1.5+lv*.25);cpnGlow(m,P.p);m.heT=6-lv*.25;refreshHUD()}else if(all.length){all[0].hp=Math.min(cpnHp(all[0].md),all[0].hp+4+lv*.5);cpnGlow(m,all[0].p);m.heT=5}}}}
function cpnGlow(m,p){m.swT=.3;glowBurst(m.p.x,m.p.y+1.4,m.p.z,0x9cffb0,5,.6);glowBurst(p.x,p.y+1.2,p.z,0x9cffb0,12,1);snd('pop')}
/* 走路和打怪：回傳 [面向, 速度] */
function mateSteer(m,dt,dx,dz,dist){const d=m.md;if(!d)return null;if(!m.owned){return dist<5?[Math.atan2(dx,dz),0]:null}if(d.dn>0)return[m.yaw,0];const p=m.p;let t=m.tgt;
  if(t&&(t.dead||!mobs.includes(t)||t.p.distanceTo(p)>20||t.p.distanceTo(P.p)>22))t=m.tgt=null;
  if((m.scT=(m.scT||0)-dt)<=0){m.scT=.5;let bd=15,b=null;for(const o of mobs){if(!o.D.hostile||o.dead||o.owned||o.tame||o.type==='warden')continue;const q=o.p.distanceTo(p),e=o.p.distanceTo(P.p);if(q>=bd||e>(d.ag?14:6)&&!o.angry||!cpnSee(m,o))continue;bd=q;b=o}t=m.tgt=b||(t&&cpnSee(m,t)?t:null)}
  if(t){const tx=t.p.x-p.x,tz=t.p.z-p.z,q=Math.hypot(tx,tz),f=Math.atan2(tx,tz);
    if(d.c===0){if(q<t.D.w/2+1.5&&Math.abs(t.p.y-p.y)<2.2&&m.atkT<=0){m.atkT=.8;m.swT=.3;cpnHit(m,t,cpnDmg(d))}return[f,q>t.D.w/2+1.1?m.D.speed*1.2:0]}
    if(m.atkT<=0&&q<16){m.swT=.3;if(d.c===1){m.atkT=1.5;const from=new THREE.Vector3(p.x+Math.sin(f)*.6,p.y+1.45,p.z+Math.cos(f)*.6),dir=new THREE.Vector3(tx,t.p.y+t.D.h*.55-from.y+q*q*.0135,tz);shootArrow(from,dir,30,{disp:1,mate:m});const a=arrows[arrows.length-1];a.hit=new Set(mobs.filter(o=>!o.D.hostile||o.owned||o.tame));a.pow=cpnDmg(d)/6.2;a.lost=1}else{m.atkT=1.8;cpnHit(m,t,cpnDmg(d));for(let i=1;i<6;i++)glowBurst(p.x+tx*i/6,p.y+1.3+(t.p.y-p.y)*i/6,p.z+tz*i/6,0xfff0a0,2,.2)}}
    return[f,q>11?m.D.speed:q<5?-m.D.speed*.7:0]}
  if(d.st){const h=m.stay||(m.stay=[p.x,p.z]),hx=h[0]-p.x,hz=h[1]-p.z,q=Math.hypot(hx,hz);return q>2?[Math.atan2(hx,hz),m.D.speed*.7]:dist<4?[Math.atan2(dx,dz),0]:[m.yaw,0]}m.stay=null;
  const gap=2.6+cpnAll().indexOf(d)*1.1;return dist>gap?[Math.atan2(dx,dz),m.D.speed*(dist>9?1.7:dist>5?1.25:.8)]:[Math.atan2(dx,dz),0]}
function cpnHit(m,t,n){hurtMob(t,n,m.p);if(m.md.w&&enchOf(m.md.w,'fire')&&!t.D.fire)t.fireT=4;t.mtBy=1}
/* 撿離玩家遠的掉落物，放進夥伴的背袋 */
function cpnPut(d,id,n,q,e){const mx=maxStack(id);for(let k=0;k<2&&n>0;k++)for(let i=0;i<9&&n>0;i++){const s=d.bg[i];if(k===0){if(s&&s.id===id&&s.n<mx&&q==null&&!e&&s.d==null&&!s.e){const t=Math.min(n,mx-s.n);s.n+=t;n-=t}}else if(!s){const t=Math.min(n,mx);d.bg[i]=mkStack(id,t);if(q!=null)d.bg[i].d=q;if(e)d.bg[i].e=e;n-=t}}return n}
function cpnPick(m,d){for(let i=ents.length-1;i>=0;i--){const e=ents[i];if(e.age<4||e.p.distanceTo(m.p)>3.2||e.p.distanceTo(P.p)<4)continue;const l=cpnPut(d,e.id,e.n,e.d,e.e);if(l===e.n)continue;dirtySave=true;snd('pop');if(l<=0){scene.remove(e.mesh);ents.splice(i,1)}else e.n=l;return}}
function cpnXP(n){for(const d of cpnAll()){if(d.dn>0)continue;const m=cpnOf(d);if(!m||m.p.distanceTo(P.p)>24)continue;const a=cpnLv(d);d.x=(d.x||0)+n;const b=cpnLv(d);if(b>a){m.hp=cpnHp(d);snd('level');glowBurst(m.p.x,m.p.y+1,m.p.z,0xffe070,18,1.2);toast(d.n+'升到 '+b+' 級');if(b>=CPN_LV)achieve('mate10')}dirtySave=true}}
{const h=hurtMob;hurtMob=function(mb,n,from,...r){if(mb.type!=='mate'){const was=mb.dead,v=h(mb,n,from,...r);if(mb.dead&&!was&&mb.D.hostile&&cpnAll().length)cpnXP(mb.D.boss?12:2);return v}
  const d=mb.md;if(!d||!mb.owned||from===P.p||d.dn>0||mb.dead)return;n*=Math.max(.25,1-cpnPts(d)*.038);mb.hp-=n;mb.hurtT=.35;if(from){const x=mb.p.x-from.x,z=mb.p.z-from.z,l=Math.hypot(x,z)||1;mb.v.x=x/l*3;mb.v.z=z/l*3}
  if(mb.hp<=0){mb.hp=1;d.hp=1;d.dn=CPN_DOWN;mb.tgt=null;snd('hurt');toast(d.n+'倒下了，休息一下就會起來；拿食物餵可以馬上站起來');dirtySave=true}}}
/* ---- 互動 ---- */
let cpnCur=null,cpnSlot=null,cpnAsk=false,cpnMsg='';
function useMate(m,s){if(!m.md)return;if(m.owned&&s&&IT[s.id]&&IT[s.id].food&&(m.hp<cpnHp(m.md)||m.md.dn>0)){const f=IT[s.id].food;m.hp=Math.min(cpnHp(m.md),(m.md.dn>0?cpnHp(m.md)*.3:m.hp)+f*1.5);m.md.hp=m.hp;m.md.dn=0;useSelected(1);refreshHUD();snd('eat');swing();burst(m.p.x-.5,m.p.y+1.2,m.p.z-.5,FLOWER_R,4,.6);dirtySave=true;return}
  cpnCur=m.md;cpnSlot=null;cpnAsk=false;cpnMsg='';setUI('mate')}
function cpnHire(){const d=cpnCur,m=cpnOf(d),L=cpnAll();if(!m||L.includes(d))return;if(L.length>=CPN_MAX){cpnMsg='最多帶 '+CPN_MAX+' 位夥伴，先跟其中一位道別';return}if(survival()){if(countItem(EMERALD)<cpnPay(d)){cpnMsg='綠寶石不夠';return}takeItem(EMERALD,cpnPay(d))}ST.mates=[...L,d];ST.mtGone=[...(ST.mtGone||[]),d.id];m.owned=true;m.home=null;m.hp=d.hp=cpnHp(d);dirtySave=true;snd('level');glowBurst(m.p.x,m.p.y+1,m.p.z,0xffe070,16,1);achieve('mate');if(ST.mates.length>1)achieve('mate2');cpnMsg=d.n+'加入了！會跟著你走';refreshHUD()}
const cpnGive=s=>{if(!s)return;const l=addItem(s.id,s.n,s.d,s.e);if(l>0)spawnItem(s.id,l,P.p.x,P.p.y+1,P.p.z,undefined,undefined,undefined,s.d,s.e)};
function cpnBye(){const d=cpnCur,m=cpnOf(d);for(const s of[d.w,...d.ar,...d.bg])cpnGive(s);d.w=null;d.ar=[null,null,null,null];d.bg=Array(9).fill(null);ST.mates=cpnAll().filter(q=>q!==d);if(m)removeMob(m);ST.mtGone=(ST.mtGone||[]).filter(i=>i!==d.id);ST.mtMem={...(ST.mtMem||{}),[d.id]:d.x||0};dirtySave=true;refreshHUD();cpnCur=null;setUI(null,true);toast(d.n+'回村莊去了，東西都還給你了')}
/* 可以放進這一格的東西：武器（弓手只拿弓）、對應部位的盔甲 */
const cpnFits=(d,k,s)=>{const I=s&&IT[s.id];if(!I)return false;if(k==='w')return d.c===1?I.art==='bow':!!I.dmg&&I.dmg>1&&I.art!=='bow'&&(!!I.tool||s.d!=null||I.dur>0);return!!I.armor&&I.armor.slot===+k&&I.armor.pts>0};
function cpnSet(k,i){const d=cpnCur,s=inv[i];if(!cpnFits(d,k,s))return;const o=k==='w'?d.w:d.ar[k];inv[i]=o||null;if(k==='w')d.w=s;else d.ar[k]=s;cpnSlot=null;cpnAfter()}
function cpnTake(k){const d=cpnCur,o=k==='w'?d.w:d.ar[k];if(!o)return;if(k==='w')d.w=null;else d.ar[k]=null;cpnGive(o);cpnAfter()}
function cpnAfter(){const m=cpnOf(cpnCur);if(m)cpnDress(m.R,cpnCur);dirtySave=true;snd('pop');refreshHUD()}
function cpnCell(s,k,ph,on){return`<button type="button" class="mtc" data-k="${k}" aria-pressed="${!!on}" aria-label="${ph}${s?'：'+iname(s.id):''}" title="${s?iname(s.id):ph}">${s?stackHTML(s,36):`<small>${ph}</small>`}</button>`}
function renderMate(){const d=cpnCur;if(!d)return;const C=CPN_C[d.c],own=cpnAll().includes(d),lv=cpnLv(d),m=cpnOf(d),hp=m?m.hp:d.hp??cpnHp(d);$('#mtname').textContent=d.n;let h=`<div class="mth"><img src="${cpnPic(d)}" alt=""><div><b>${C.n}</b> <span>${lv} 級</span><small>${C.t}</small>${own?`<i class="petbar"><u style="width:${(hp/cpnHp(d)*100).toFixed(0)}%"></u></i><small>生命 ${Math.ceil(hp)}/${cpnHp(d)}・攻擊 ${cpnDmg(d).toFixed(0)}・防禦 ${cpnPts(d)}${lv<CPN_LV?`・再 ${cpnNeed(lv+1)-(d.x||0)} 點經驗升級`:'・最高級'}</small>`:''}</div></div>`+(cpnMsg?`<p role="status">${cpnMsg}</p>`:'');
  if(!own){h+=`<p>「帶我一起走吧，打怪、背東西都可以交給我。」</p><div class="mtb"><button type="button" class="go" data-a="hire">僱用<img src="${iconURL(EMERALD,40)}" alt="綠寶石">${cpnPay(d)}</button></div>`}
  else{h+=`<div class="mtb"><button type="button" data-a="stay" aria-pressed="${!d.st}">${d.st?'在這裡等':'跟著我'}</button><button type="button" data-a="ag" aria-pressed="${!!d.ag}">${d.ag?'主動打怪':'只保護我'}</button><button type="button" data-a="pk" aria-pressed="${!!d.pk}">${d.pk?'幫忙撿東西':'不撿東西'}</button></div>
    <h3>裝備</h3><div class="mtg">${cpnCell(d.w,'w','武器',cpnSlot==='w')}${['頭盔','胸甲','護腿','靴子'].map((n,k)=>cpnCell(d.ar[k],k,n,cpnSlot===''+k)).join('')}</div>`;
    if(cpnSlot!=null){const c=inv.map((s,i)=>[s,i]).filter(([s])=>cpnFits(d,cpnSlot,s)),o=cpnSlot==='w'?d.w:d.ar[cpnSlot];h+=`<div class="mtg pick">${c.map(([s,i])=>`<button type="button" class="mtc" data-i="${i}" aria-label="換上${iname(s.id)}" title="${iname(s.id)}">${stackHTML(s,36)}</button>`).join('')}${o?'<button type="button" class="mtx" data-a="off">拿回來</button>':''}${!c.length&&!o?`<p>背包裡沒有可以給的${cpnSlot==='w'?d.c===1?'弓':'武器':'盔甲'}</p>`:''}</div>`}
    h+=`<h3>${d.n}的背袋</h3><div class="mtg bag">${d.bg.map((s,i)=>s?`<button type="button" class="mtc" data-b="${i}" aria-label="拿走${iname(s.id)}" title="${iname(s.id)}">${stackHTML(s,36)}</button>`:'<i class="mtc"></i>').join('')}</div><div class="mtb"><button type="button" data-a="all"${d.bg.some(Boolean)?'':' disabled'}>全部拿走</button><button type="button" data-a="bye">${cpnAsk?'確定道別':'道別'}</button></div>`}
  $('#mtbody').innerHTML=h}
{const box=document.createElement('div');box.id='matebox';box.className='ov';box.hidden=true;box.innerHTML='<div class="board"><div class="ckhead"><h2 id="mtname"></h2><button id="mateclose" type="button" aria-label="關閉">✕</button></div><div id="mtbody"></div></div>';$('#letterbox').after(box);$('#mateclose').addEventListener('click',()=>setUI(null,true));
  box.addEventListener('click',e=>{if(e.target===box){setUI(null,true);return}const b=e.target.closest('button');if(!b||b.disabled||!cpnCur||b.id==='mateclose')return;const q=b.dataset,d=cpnCur,m=cpnOf(d);cpnMsg='';if(q.a!=='bye')cpnAsk=false;
    if(q.a==='hire')cpnHire();else if(q.a==='stay'){d.st=d.st?0:1;if(m)m.stay=null}else if(q.a==='ag')d.ag=d.ag?0:1;else if(q.a==='pk')d.pk=d.pk?0:1;else if(q.a==='all'){d.bg.forEach((s,i)=>{if(!s)return;const l=addItem(s.id,s.n,s.d,s.e);if(l<=0)d.bg[i]=null;else s.n=l});if(d.bg.some(Boolean))cpnMsg='背包滿了';refreshHUD()}
    else if(q.a==='bye'){if(cpnAsk){cpnBye();return}cpnAsk=true;cpnMsg='道別後會回村莊，裝備和背袋裡的東西都還你，等級不變'}else if(q.a==='off'){cpnTake(cpnSlot);cpnSlot=null}
    else if(q.k!=null)cpnSlot=cpnSlot===q.k?null:q.k;else if(q.i!=null)cpnSet(cpnSlot,+q.i);else if(q.b!=null){const s=d.bg[+q.b],l=addItem(s.id,s.n,s.d,s.e);if(l<=0)d.bg[+q.b]=null;else{s.n=l;cpnMsg='背包滿了'}refreshHUD()}else return;dirtySave=true;snd('pop');const t=$('#mtbody').scrollTop;renderMate();$('#mtbody').scrollTop=t});
  addEventListener('load',()=>{const su=setUI;setUI=function(u,...r){if(u==='mate')renderMate();return su(u,...r)};const f=tickFurn;tickFurn=function(dt){f(dt);tickMates(dt)}})}
