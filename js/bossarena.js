'use strict';
/* 首領再戰：在外面打倒過的首領，可以拿塔之鑰進競技場再打一次（不用掉鑰匙），分三顆星難度，記錄最快時間。
   場地是高塔第十三個位置，所以不能挖放方塊、倒下不掉東西的規則都和高塔一樣。
   ST.arn={代號:{s:最高星數,t:{星數:最快秒數},d:上次領綠寶石的日子}} */
const ARNN=12,ARNR=18,ARNX=VX+8,ARNZ=TWZ+ARNN*256+8;let arn=null,arnMarks=[],arnLoot=null;
const ARNB={treant:['樹人',LOG,140,'treant'],yeti:['雪怪',SNOWB,150,'yeti'],chief:['強盜頭目',ISWORD,160,'raid'],golem:['熔岩巨像',FIRE,200,'boss'],warden:['天空守衛者',WSTORM,200,'warden'],colossus:['水晶巨像',WARCH,240,'colossus'],lich:['巫妖',WGRAV,240,'lich'],pharaoh:['法老王',PMASK,240,'pharaoh']};
const arnOk=k=>achieved.has(ARNB[k][3]),arnS=k=>(ST.arn||0)[k]||0,arnMul=()=>[1,1.3,1.6][arn.lv-1];
{const f=towerFill;towerFill=function(ch){const X0=ch.cx*CS,Z0=ch.cz*CS;if(Math.abs(Z0+8-ARNZ)>40)return f(ch);const d=ch.data;
  for(let z=0;z<CS;z++)for(let x=0;x<CS;x++){const wx=X0+x-ARNX,wz=Z0+z-ARNZ,r=Math.hypot(wx,wz),S=(y,b)=>{d[x+z*CS+y*CSCS]=b};if(r>ARNR+3.6)continue;const h=hash(X0+x,79,Z0+z);
    for(let y=TWY-3-Math.round((1-r/(ARNR+4))*10+h*2);y<=TWY;y++)S(y,y<TWY?BASALT:r>ARNR-3&&r<ARNR-2||r<2.2?OBSIDIAN:Math.round(r)%6===0?SNOWB:h<.18?MOSSY:SBRICK);
    // 看台：一階一階往外升高，最外圈有燈柱
    if(r>ARNR-.2){const st=r<ARNR+1?4:5,a=Math.atan2(wz,wx),g=Math.round(a/(Math.PI/8));for(let y=1;y<=st;y++)S(TWY+y,y===st?SBRICK:BASALT);if(r>ARNR+2.2&&Math.abs(a-g*Math.PI/8)<.045){for(let y=6;y<=8;y++)S(TWY+y,BASALT);S(TWY+9,LANTERN)}if(r<ARNR+.8&&Math.abs(a-g*Math.PI/8)<.04)S(TWY+3,LAMP_ON)}
    // 四根矮柱可以擋子彈
    const ax=Math.abs(wx),az=Math.abs(wz);if(ax>=9&&ax<=10&&az>=9&&az<=10){for(let y=1;y<=3;y++)S(TWY+y,y===2?LAMP_ON:SBRICK)}}}}
/* 拿著塔之鑰：有打贏過的首領才會跳出選單，不然直接進塔 */
function arnOpen(){if(!survival()||diff===0||!Object.keys(ARNB).some(arnOk)){useTowerKey();return}if(P.riding||dead||towerPend)return;setUI('arn')}
function arnStart(k,lv){if(arn||tower||towerPend||P.riding||dead||inTower()||!arnOk(k)||lv>(arnS(k).s||0)+1)return;const s=ST.towerFrom=[P.p.x,P.p.y,P.p.z];dirtySave=true;arn={k,lv,st:'move',t:0,at:3,from:s,half:0};snd('portal');glowBurst(P.p.x,P.p.y+1,P.p.z,0xffa040,24,1.6);
  towerGo(ARNX+.5,TWY+1.02,ARNZ+13.5,()=>{P.yaw=0;P.pitch=0;arn.st='wait';arn.wait=2.5;toast(ARNB[k][0]+'　'+'★'.repeat(lv),true)})}
function arnAdd(type,n){for(let i=0;i<n;i++){const a=Math.random()*6.28,x=arn.mob.p.x+Math.cos(a)*3,z=arn.mob.p.z+Math.sin(a)*3,r=Math.hypot(x-ARNX,z-ARNZ),q=r>ARNR-2?(ARNR-3)/r:1,m=spawnMob(type,ARNX+(x-ARNX)*q,TWY+1.05,ARNZ+(z-ARNZ)*q);if(!m)continue;m.D=Object.assign({},m.D,{drops:[]});m.trial=1;m.angry=1;m.arnA=1;glowBurst(m.p.x,m.p.y+1,m.p.z,0xb080ff,8,1)}}
function arnSpawn(){const B=ARNB[arn.k],m=spawnMob(arn.k,ARNX+.5,TWY+1.05+(arn.k==='warden'?5:0),ARNZ-6);m.hp=Math.round(B[2]*[1,2,3.4][arn.lv-1]);m.D=Object.assign({},m.D,{hp:m.hp,drops:[],speed:m.D.speed*(1+.07*(arn.lv-1))});m.trial=1;m.angry=1;m.post=1;m.atkT=1.2;arn.mob=m;arn.st='fight';arn.t=0;arn.at=3;
  if(arn.k==='colossus')colo=m;if(arn.k==='lich')lich=m;if(arn.k==='warden')warden=m;camShake=Math.max(camShake||0,.6);snd('boom');for(let i=0;i<20;i++)glowBurst(m.p.x,TWY+1+i*.2,m.p.z,0xffa040,3,1.6)}
/* 地面冒光一秒多後炸開：站在裡面會受傷 */
function arnMark(x,z,r,t,col,dmg,why){arnMarks.push({x,z,r,t,g:0,col,dmg,why})}
function arnTickMarks(dt){for(let i=arnMarks.length-1;i>=0;i--){const c=arnMarks[i];c.t-=dt;c.g-=dt;if(c.g<=0){c.g=.12;for(let k=0;k<9;k++){const a=k/9*6.283+c.t;glowBurst(c.x+Math.cos(a)*c.r,TWY+1.12,c.z+Math.sin(a)*c.r,c.col,1,.35)}}
    if(c.t>0)continue;arnMarks.splice(i,1);snd('boom');camShake=Math.max(camShake||0,.25);for(let k=0;k<3;k++)burst(c.x-.5,TWY+1+k*.5,c.z-.5,BASALT,8,2.2);if(Math.hypot(P.p.x-c.x,P.p.z-c.z)<c.r+.2&&P.p.y<TWY+3.5){damage(armorHit(c.dmg),c.why);P.v.y=7}}}
/* 每個首領的招式；血剩一半後更快，而且會多一招 */
const ARNA={
  treant(m,half){const n=half?4:2;for(let i=0;i<n;i++)arnMark(P.p.x+(i?(Math.random()-.5)*9:0),P.p.z+(i?(Math.random()-.5)*9:0),1.9,1.1+i*.18,0x70d050,7,'被竄出的樹根刺中了')},
  yeti(m,half){const n=half?4:2;for(let i=0;i<n;i++){const x=P.p.x+(Math.random()-.5)*(i?6:1)-m.p.x,z=P.p.z+(Math.random()-.5)*(i?6:1)-m.p.z;throwSnow(m,x,P.p.y-m.p.y,z,Math.hypot(x,z))}if(half)arnMark(m.p.x,m.p.z,4.2,1,0xd0f4ff,7,'被雪怪的重擊震飛了')},
  chief(m,half){const dx=P.p.x-m.p.x,dz=P.p.z-m.p.z,l=Math.hypot(dx,dz)||1;if(l>4){arnMark(P.p.x,P.p.z,2,.8,0xff6040,7,'被強盜頭目劈中了');m.v.set(dx/l*13,6,dz/l*13)}if(half&&mobs.filter(o=>o.arnA&&!o.dead).length<2){arnAdd('bandit',2);toast('頭目叫來了手下')}},
  golem(m,half){const o=new THREE.Vector3(m.p.x,m.p.y+2.5,m.p.z),d=new THREE.Vector3(P.p.x,P.p.y+1.2,P.p.z).sub(o).normalize(),s=new THREE.Vector3(-d.z,0,d.x),n=half?2:1;for(let i=-n;i<=n;i++)shootFireball(o,d.clone().addScaledVector(s,i*.17).normalize())},
  warden(m,half){const r=Math.random();if(half&&r<.25)wardenGust();else if(r<.6)wardenBolt();else wardenFeathers()},
  colossus(m,half){if(m.p.distanceTo(P.p)<7)coloSlam();else crystalRain();if(half&&mobs.filter(o=>o.type==='wisp'&&!o.dead).length<2)arnAdd('wisp',1)},
  lich(m,half){const r=Math.random();if(half&&r<.3)lichNova();else if(r<.5)lichSummon();else lichBolts();if(m.p.distanceTo(P.p)<3.5)lichBlink()},
  pharaoh(m,half){arnMark(P.p.x,P.p.z,2.2,half?1:1.25,0xffb040,8,'被法老王的流沙炸飛了');if(half){for(let i=0;i<3;i++)arnMark(P.p.x+(Math.random()-.5)*10,P.p.z+(Math.random()-.5)*10,2.2,1.3+i*.2,0xffb040,8,'被法老王的流沙炸飛了');if(mobs.filter(o=>o.arnA&&!o.dead).length<2)arnAdd('mummy',1)}}};
const ARNT={treant:4,yeti:3.2,chief:4,golem:2.8,warden:3.4,colossus:4.6,lich:3.2,pharaoh:4.4};
function arnTime(t){return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')}
function arnWin(){const k=arn.k,lv=arn.lv,t=Math.round(arn.t*10)/10,A=ST.arn||(ST.arn={}),R=A[k]||(A[k]={s:0,t:{},d:-1}),L=[],first=lv>R.s,best=R.t[lv]==null||t<R.t[lv];if(best)R.t[lv]=t;
  if(first){R.s=lv;L.push({id:DIAMOND,n:[3,5,8][lv-1]});if(lv>1)L.push({id:TCORE,n:lv-1});if(lv>2)L.push(towerGear(15))}if(R.d!==(ST.days||0)){R.d=ST.days||0;L.push({id:EMERALD,n:4*lv})}
  arnLoot=L;arn.st='won';arn.wait=3;addXP(15*lv);dirtySave=true;snd('levelup');toast('打贏了'+ARNB[k][0]+'！'+arnTime(t)+(best&&!first?'・新紀錄':''),true);achieve('arn1');if(lv===3)achieve('arn3');if(Object.keys(ARNB).every(q=>(arnS(q).s||0)>=3))achieve('arnall');arnClean();for(let i=0;i<5;i++)glowBurst(P.p.x,P.p.y+i*.5,P.p.z,0xffd860,12,2)}
function arnClean(){for(const m of[...mobs])if(m.arnA||m.lichMin||m===arn.mob&&!m.dead)removeMob(m);colo=lich=warden=null;arnMarks=[];for(const f of fireballs)scene.remove(f.m);fireballs=[];for(const o of wispOrbs)scene.remove(o.m);wispOrbs.length=0;clearArrows()}
function arnEnd(ko){if(!arn)return;const s=arn.from,L=arnLoot||[],n=ARNB[arn.k][0];arnClean();arn=null;arnLoot=null;$('#bossbar').hidden=true;if(ko){P.hp=10;P.food=Math.max(P.food,8);P.fire=0;statsDirty=true}P.fallY=null;
  const pay=()=>{unstick();for(const q of L){const l=addItem(q.id,q.n,q.d,q.e);if(l>0)spawnItem(q.id,l,P.p.x,P.p.y+1,P.p.z,undefined,undefined,undefined,q.d,q.e)}refreshHUD();dirtySave=true;if(ko)toast('輸給了'+n+'，再練練看',true);else if(L.length)toast('獲得 '+L.map(q=>iname(q.id)+'×'+q.n).join('、'),true)};
  if(inTower())towerGo(s[0],s[1]+.02,s[2],pay);else pay()}
function tickArena(dt){if(!ready)return;if(!inTower()){arnEnd(false);return}if(P.p.y<TWY-14){damage(999,'掉下競技場');return}const bar=$('#bossbar'),B=ARNB[arn.k];bar.hidden=ui!==null;
  if(arn.st==='wait'){$('#bossname').textContent=B[0]+'　'+'★'.repeat(arn.lv);$('#bossfill').style.width='100%';if((arn.wait-=dt)<=0)arnSpawn();return}
  if(arn.st==='won'){bar.hidden=true;if((arn.wait-=dt)<=0)arnEnd(false);return}
  if(arn.st!=='fight')return;arn.t+=dt;arnTickMarks(dt);const m=arn.mob;if(m.dead||!mobs.includes(m)){if(m.hp<=0)arnWin();else arnEnd(false);return}
  $('#bossname').textContent=B[0]+'　'+'★'.repeat(arn.lv)+'　'+arnTime(arn.t);const f=Math.max(0,m.hp/m.D.hp);$('#bossfill').style.width=f*100+'%';const half=f<.5;
  // 不讓首領被打出場外或跳上看台
  const r=Math.hypot(m.p.x-ARNX,m.p.z-ARNZ);if(r>ARNR-1.6){const q=(ARNR-1.8)/r;m.p.x=ARNX+(m.p.x-ARNX)*q;m.p.z=ARNZ+(m.p.z-ARNZ)*q;if(m.p.y>TWY+3&&arn.k!=='warden')m.p.y=TWY+1.05}if(m.p.y<TWY-1)m.p.set(ARNX,TWY+1.05,ARNZ);
  if(half&&!arn.half){arn.half=1;toast(B[0]+'發怒了！');mobSound(m,1);camShake=Math.max(camShake||0,.4)}
  if((arn.at-=dt)<=0&&!fxOn('invis')){arn.at=ARNT[arn.k]*[1,.82,.68][arn.lv-1]*(half?.8:1);ARNA[arn.k](m,half)}}
{const t=tickTower;tickTower=function(dt){if(arn&&!towerPend)return tickArena(dt);return t(dt)};const c=tickColossus,l=tickLich,w=tickWarden;tickColossus=function(dt){if(!arn)c(dt)};tickLich=function(dt){if(!arn)l(dt)};tickWarden=function(dt){if(!arn)w(dt)};
  const x=die;die=function(why){if(arn&&(inTower()||towerPend)){if(arn.st==='won'){P.hp=Math.max(P.hp,1);return}arnLoot=null;P.hp=1;arnEnd(true);return}return x(why)};const d=damage;damage=function(n,why){return d(arn&&n<900?Math.max(1,Math.round(n*arnMul())):n,why)};
  const cb=clearTrial;clearTrial=function(){cb();arn=null;arnLoot=null;arnMarks=[]}}
function renderArn(){let st=0;const R=Object.entries(ARNB).map(([k,[n,ic,,]])=>{const ok=arnOk(k),r=arnS(k),s=r?r.s:0;st+=s;return[ok?0:1,`<div class="dish arn${ok?' ok':''}"><img src="${iconURL(ic,48)}" alt=""><div class="dinfo"><b>${ok?n:'？？？'}</b><small>${!ok?'先在外面打倒牠':s?[1,2,3].filter(i=>r.t[i]!=null).map(i=>'★'.repeat(i)+' '+arnTime(r.t[i])).join('　'):'還沒在這裡打贏過'}</small></div>${ok?`<div class="arnlv">${[1,2,3].map(i=>`<button type="button" data-ak="${k}" data-al="${i}" class="${s>=i?'got':''}"${i>s+1?' disabled':''} aria-label="${n} ${i} 星">${'★'.repeat(i)}</button>`).join('')}</div>`:''}</div>`]});
  $('#arnn').textContent='★ '+st+'／'+R.length*3;$('#arnlist').innerHTML=vlDish(TKEY,'無盡之塔','一層一層往上打，會用掉一把塔之鑰・最高 '+(ST.towerBest||0)+' 層','<button type="button" data-at>進塔</button>',true)+R.sort((a,b)=>a[0]-b[0]).map(q=>q[1]).join('')}
{const box=document.createElement('div');box.id='arnbox';box.className='ov';box.hidden=true;box.innerHTML='<div class="board"><div class="ckhead"><h2>首領再戰 <small id="arnn"></small></h2><button id="arnclose" type="button" aria-label="關閉">✕</button></div><div id="arnlist"></div></div>';$('#letterbox').after(box);$('#arnclose').addEventListener('click',()=>setUI(null,true));
  box.addEventListener('click',e=>{if(e.target===box){setUI(null);return}const b=e.target.closest('button');if(!b||b.disabled||b.id)return;if(b.hasAttribute('data-at')){setUI(null,true);if(inv[slot]&&inv[slot].id===TKEY)useTowerKey()}else if(b.dataset.ak){setUI(null,true);arnStart(b.dataset.ak,+b.dataset.al)}});
  addEventListener('load',()=>{const su=setUI;setUI=function(u,...r){if(u==='arn')renderArn();return su(u,...r)}})}
{const an=areaName;areaName=function(){return arn&&inTower()?'首領競技場':an()}}
