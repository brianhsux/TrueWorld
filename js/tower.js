'use strict';
/* 無盡之塔：使用塔之鑰進入，一層層往上打。每清完一層從三個祝福裡選一個（整趟有效、可以疊），或帶著獎勵離開。
   每五層有守層者。在塔裡倒下不會掉東西，但獎勵只剩一半。塔在虛空界的角落（z>=10000），十二個場地輪流用 */
const TWZ=20000,TWY=60,TWN=12,TWR=13;
const inTower=(x=P.p.x,z=P.p.z)=>x<=-40000&&z>=10000;
const TWTHEME=[[SBRICK,MOSSY,COBBLE],[SNOWB,PICE,SBRICK],[BASALT,OBSIDIAN,RSTEM],[PRISM,SBRICK,PRISM],[PALE,OBSIDIAN,PALE]];
let tower=null,towerPend=null,towerLoot=null;
const towerC=f=>[VX+8,TWZ+((f-1)%TWN)*256+8];
function towerFill(ch){const d=ch.data,X0=ch.cx*CS,Z0=ch.cz*CS,n=Math.round((Z0-TWZ)/256),cx=VX+8,cz=TWZ+n*256+8;if(n<0||n>=TWN||Math.abs(X0+8-cx)>32||Math.abs(Z0+8-cz)>32)return;
  const[A,B,C]=TWTHEME[n%5],lay=n%4;
  for(let z=0;z<CS;z++)for(let x=0;x<CS;x++){const wx=X0+x-cx,wz=Z0+z-cz,r=Math.hypot(wx,wz),S=(y,b)=>{d[x+z*CS+y*CSCS]=b};if(r>TWR+1.6)continue;
    const th=3+Math.round((1-r/(TWR+2))*9+hash(X0+x,77,Z0+z)*2);for(let y=TWY-th;y<=TWY;y++)S(y,y<TWY?C:hash(X0+x,78,Z0+z)<.22?B:A);
    if(r>1.5&&r<2.6)S(TWY,B);
    if(r>TWR-.2){const a=Math.atan2(wz,wx),seg=Math.round(a/(Math.PI/6)),near=Math.abs(a-seg*Math.PI/6)<.05;for(let y=1;y<=5;y++)S(TWY+y,hash(X0+x,y,Z0+z)<.25?B:A);if(near){S(TWY+6,B);S(TWY+7,LANTERN);if(r<TWR+.8)S(TWY+3,LAMP_ON)}}
    // 四種掩體排法
    const ax=Math.abs(wx),az=Math.abs(wz);
    if(lay===0&&(ax===6||ax===7)&&(az===5||az===6))for(let y=1;y<=4;y++)S(TWY+y,y===3?LAMP_ON:B);
    if(lay===1&&r>6.6&&r<7.8&&ax>2&&az>2)for(let y=1;y<=2;y++)S(TWY+y,A);
    if(lay===2&&ax<=1&&az<=1)for(let y=1;y<=4;y++)S(TWY+y,y===2?LAMP_ON:A);
    if(lay===3&&ax===4&&az<=3&&az>0)for(let y=1;y<=(az===3?4:2);y++)S(TWY+y,B)}}
/* 祝福：k 是代號，後面是名稱、說明、圖示物品、最多疊幾層 */
const TWBLESS={edge:['利刃','傷害 +20%',ISWORD,9],guard:['堅甲','受到的傷害 -12%',ARMOR+1,6],leech:['汲取','每打倒一隻回 1 點血',BERRY,4],swift:['疾風','走路快 10%',FEATHER,4],bolt:['連鎖雷','打中時有 20% 機會電擊旁邊的敵人',GLOWDUST,4],chill:['寒氣','敵人慢 12%',SNOWBALL,4],
  luck:['財富','獎勵 +25%',EMERALD,4],revive:['重生','倒下時站起來一次，回半血',TCORE,1],heal:['泉水','立刻補滿血和飽食',PO_HEAL,99],ammo:['補給','拿到 24 支箭和 4 塊牛排',ARROW,99]};
const tb=k=>tower&&tower.b[k]||0;
function useTowerKey(){if(P.riding||dead||towerPend)return;if(inTower())return;if(!survival()||diff===0){toast('要在生存模式、非和平難度才能挑戰');return}
  useSelected(1);refreshHUD();const s=ST.towerFrom=[P.p.x,P.p.y,P.p.z];dirtySave=true;tower={f:0,b:{},list:[],st:'move',max:1,got:0,from:s};snd('portal');glowBurst(P.p.x,P.p.y+1,P.p.z,0xc080ff,24,1.6);towerNext()}
function towerGo(x,y,z,cb){for(const m of[...mobs])if(!m.tame&&!m.owned&&!m.label&&!m.D.free)removeMob(m);clearArrows();towerPend={x,y,z,cb};P.p.set(x,y,z);P.v.set(0,0,0);P.fallY=null;P.fire=0;ready=false;tkey='';snd('portal')}
function towerNext(){tower.f++;const[x,z]=towerC(tower.f);tower.st='move';towerGo(x+.5,TWY+1.02,z+10.5,()=>{P.yaw=0;P.pitch=0;tower.st='wait';tower.wait=2.2;achieve('tower');toast(tower.f%5===0?'第 '+tower.f+' 層・守層者':'第 '+tower.f+' 層',true)})}
const TWMOBS=[['zombie',1,1],['skeleton',1,1],['spider',2,1],['cspider',3,1],['bandit',4,1.5],['slime',4,1.5],['ghoul',6,1.5],['redboar',7,2],['mslime',8,2],['witch',9,2],['shade',12,2.5]],TWBOSS=['chief','yeti','treant'];
function towerSpawn(type,big){const[cx,cz]=towerC(tower.f);for(let q=0;q<30;q++){const a=Math.random()*6.28,r=3+Math.random()*7.5,x=Math.floor(cx+Math.cos(a)*r),z=Math.floor(cz+Math.sin(a)*r);
    if(getBlock(x,TWY+1,z)!==AIR||getBlock(x,TWY+2,z)!==AIR||getBlock(x,TWY+3,z)!==AIR||Math.hypot(x-P.p.x,z-P.p.z)<6)continue;
    const m=spawnMob(type,x+.5,TWY+1.03,z+.5),f=tower.f;m.D=Object.assign({},m.D,{drops:[],dmg:Math.round((m.D.dmg||2)*(1+f*.035)*(big?1.2:1)),speed:m.D.speed*Math.pow(.88,tb('chill'))});m.hp=Math.round(m.D.hp*(1+(f-1)*.07)*(big?1.8:1));m.D.hp=m.hp;m.trial=1;m.atkT=1.2;m.boss5=big;tower.list.push(m);glowBurst(x+.5,TWY+2,z+.5,big?0xff5040:0xb080ff,big?24:8,1);return m}return null}
function towerWave(){const f=tower.f;tower.st='fight';tower.t=0;tower.list=[];let left=2.5+f*.75;const pool=TWMOBS.filter(m=>m[1]<=f);
  if(f%5===0){towerSpawn(TWBOSS[(f/5-1)%TWBOSS.length],1);left*=.45}
  for(let k=0;k<11&&left>=1;k++){const c=pool.filter(m=>m[2]<=left);if(!c.length)break;const m=c[Math.min(c.length-1,Math.floor(Math.pow(Math.random(),.7)*c.length))];if(towerSpawn(m[0]))left-=m[2]}
  if(!tower.list.length){tower.st='wait';tower.wait=.6;return}
  tower.max=tower.list.reduce((s,m)=>s+m.hp,0)||1;snd('portal');buzz(40)}
function towerClear(){const f=tower.f;tower.st='pick';tower.got=f;addXP(8+f*3);snd('levelup');if(f>(ST.towerBest||0)){ST.towerBest=f;dirtySave=true}if(f>=5)achieve('tower5');if(f>=10)achieve('tower10');if(f>=20)achieve('tower20');
  const L=Object.keys(TWBLESS).filter(k=>tb(k)<TWBLESS[k][3]&&(k!=='heal'||P.hp<16)&&(k!=='revive'||!tower.used));tower.opts=[];while(tower.opts.length<3&&L.length)tower.opts.push(L.splice(Math.random()*L.length|0,1)[0]);renderTower();setUI('tower')}
function towerPick(k){if(!tower||tower.st!=='pick')return;tower.b[k]=tb(k)+1;if(k==='heal'){P.hp=20;P.food=20;P.sat=10;statsDirty=true}if(k==='ammo')for(const[i,n]of[[ARROW,24],[STEAK,4]]){const l=addItem(i,n);if(l>0)spawnItem(i,l,P.p.x,P.p.y+1,P.p.z)}
  tower.st='move';setUI(null,true);snd('xp');refreshHUD();towerNext()}
/* 獎勵：清掉的層數越多越好；每五層多一件附魔的鑽石裝備 */
function towerGear(f){const pool=[DTOOL,DTOOL+1,DTOOL+3,DARMOR,DARMOR+1,DARMOR+2,DARMOR+3,BOW],id=pool[Math.random()*pool.length|0],kd=enchKind(id),sl=IT[id].armor?IT[id].armor.slot:-1,K2=Object.keys(ENCH).filter(k=>ENCH[k].ok(kd,sl)),e={};
  for(let q=0;q<2+(f>=15?1:0)&&K2.length;q++){const k=K2.splice(Math.random()*K2.length|0,1)[0];if(ENCH[k].not&&e[ENCH[k].not])continue;e[k]=clamp(Math.round(ENCH[k].max*(.4+f/28)),1,ENCH[k].max)}return{id,n:1,d:IT[id].dur,e}}
function towerRewards(f,k){const m=k,L=[],A=(id,n)=>{n=Math.floor(n);if(n>0)L.push({id,n})};A(EMERALD,f*1.3*m);A(IINGOT,f*1.6*m);A(GINGOT,(f-2)*.9*m);A(DIAMOND,f/2.6*m);A(WINDB,(f-3)*m);if(f>=10)A(TCORE,Math.max(1,f/10*m));for(let q=5;q<=f*Math.min(1,k);q+=5)L.push(towerGear(q));return L}
function towerEnd(ko){if(!tower)return;const t=tower,k=(ko?.5:1)*(1+.25*(t.b.luck||0));for(const m of t.list)if(mobs.includes(m))removeMob(m);tower=null;$('#bossbar').hidden=true;if(ui==='tower')setUI(null,true);
  towerLoot={f:t.got,L:t.got?towerRewards(t.got,k):[],ko};if(ko){P.hp=10;P.food=Math.max(P.food,8);statsDirty=true}P.fallY=null;const s=t.from;if(inTower())towerGo(s[0],s[1]+.02,s[2],towerPay);else towerPay()}
function towerPay(){const w=towerLoot;towerLoot=null;unstick();if(!w)return;for(const s of w.L){const l=addItem(s.id,s.n,s.d,s.e);if(l>0)spawnItem(s.id,l,P.p.x,P.p.y+1,P.p.z,undefined,undefined,undefined,s.d,s.e)}refreshHUD();dirtySave=true;
  toast(w.f?(w.ko?'你在塔裡倒下了，帶回一半獎勵':'帶著獎勵離開高塔')+'・清掉 '+w.f+' 層（最高 '+(ST.towerBest||0)+' 層）':'你被送出高塔，這次沒有獎勵',true);if(w.f)snd('level')}
/* 在塔裡倒下：有重生祝福就站起來，不然送出去。回傳 true 表示不算死亡 */
function towerFall(){if(!tower||!inTower()&&!towerPend)return false;P.hurtT=1.5;
  if(tb('revive')){tower.b.revive=0;tower.used=1;P.hp=10;P.fire=0;statsDirty=true;const[x,z]=towerC(tower.f);if(P.p.y<TWY-2){P.p.set(x+.5,TWY+1.02,z+10.5);P.v.set(0,0,0)}P.fallY=null;glowBurst(P.p.x,P.p.y+1,P.p.z,0xffe080,30,2);snd('levelup');toast('重生！再撐一下',true);return true}
  P.hp=1;towerEnd(true);return true}
function tickTower(dt){
  if(towerPend){if(!ready)return;const t=towerPend;towerPend=null;P.p.set(t.x,t.y,t.z);P.v.set(0,0,0);P.fallY=null;P.portalCD=3;t.cb();return}
  if(!ready)return;
  // 讀檔後人還在塔裡：這趟不算，送回進來的地方
  if(!tower){if(inTower()&&!dead){const s=ST.towerFrom||[P.spawn[0]+.5,P.spawn[1],P.spawn[2]+.5];towerGo(s[0],s[1]+.02,s[2],()=>{unstick();toast('高塔把你送回來了')})}return}
  if(!inTower()){towerEnd(false);return}
  if(P.p.y<TWY-14){damage(999,'掉下高塔');return}
  const bar=$('#bossbar');if(tower.st==='pick'){bar.hidden=true;if(ui===null)setUI('tower');return}if(ui!==null&&ui!=='inv'){bar.hidden=true;return}
  bar.hidden=ui!==null;$('#bossname').textContent='無盡之塔・第 '+tower.f+' 層'+(tower.st==='fight'?'・剩 '+tower.list.length+' 隻':'');
  if(tower.st==='wait'){$('#bossfill').style.width='100%';if((tower.wait-=dt)<=0)towerWave();return}
  if(tower.st!=='fight')return;tower.t+=dt;
  for(const m of mobs)if(m.type==='slimelet'&&!m.dead&&!m.trial){m.trial=1;m.D=Object.assign({},m.D,{drops:[]});tower.list.push(m)}
  tower.list=tower.list.filter(m=>{if(m.p.y<TWY-6){removeMob(m);return false}if(!m.dead&&mobs.includes(m))return true;if(tb('leech')&&P.hp<20){P.hp=Math.min(20,P.hp+tb('leech'));statsDirty=true}return false});
  if(tower.t>40){tower.t=30;for(const m of tower.list)markMob(m,11)}
  $('#bossfill').style.width=Math.min(100,tower.list.reduce((s,m)=>s+Math.max(0,m.hp),0)/tower.max*100)+'%';if(!tower.list.length)towerClear()}
{const h0=hurtMob;hurtMob=function(mb,n,from,...r){if(tower&&from&&n<900){n*=1+.2*tb('edge');if(tb('bolt')&&!from.arc&&Math.random()<.2*tb('bolt')){const o=tower.list.find(m=>m!==mb&&!m.dead&&m.p.distanceTo(mb.p)<6);if(o){glowBurst(o.p.x,o.p.y+1,o.p.z,0xa0d8ff,12,1);h0(o,5+tower.f*.4,{x:mb.p.x,z:mb.p.z,arc:1})}}}return h0(mb,n,from,...r)};
  const d0=damage;damage=function(n,why){if(tower&&n<900&&tb('guard'))n=Math.max(1,Math.round(n*Math.pow(.88,tb('guard'))));return d0(n,why)};
  const x0=die;die=function(why){if(towerFall())return;return x0(why)};
  const m0=breakBlock;breakBlock=function(h){if(inTower())return;m0(h)}}
const towerSolid=s=>inTower()&&s&&(isBlock(s.id)||[WBUCKET,LBUCKET,BUCKET,TKEY,BPRINT].includes(s.id)||s.id>=FURN0&&s.id<FURN0+7);
function renderTower(){if(!tower)return;const f=tower.got;$('#towern').textContent='清掉第 '+f+' 層・最高 '+(ST.towerBest||0)+' 層';
  $('#towerlist').innerHTML=tower.opts.map(k=>{const[n,t,i]=TWBLESS[k],h=tb(k);return`<button type="button" class="twcard" data-b="${k}"><img src="${iconURL(i,48)}" alt=""><b>${n}${h&&TWBLESS[k][3]<90?' ×'+(h+1):''}</b><small>${t}</small></button>`}).join('');
  $('#towerout small').textContent=towerRewards(f,1+.25*tb('luck')).filter(s=>!s.e).map(s=>iname(s.id)+'×'+s.n).join('、')+(f>=5?'、附魔裝備×'+Math.floor(f/5):'')}
{const box=document.createElement('div');box.id='towerbox';box.className='ov';box.hidden=true;
  box.innerHTML='<div class="board"><div class="ckhead"><h2>選一個祝福</h2><span id="towern"></span></div><div id="towerlist"></div><button id="towerout" type="button" class="btn2"><b>帶著獎勵離開</b><small></small></button></div>';
  $('#letterbox').after(box);box.addEventListener('click',e=>{const b=e.target.closest('[data-b]');if(b)towerPick(b.dataset.b);else if(e.target.closest('#towerout')&&tower){setUI(null,true);towerEnd(false)}})}
