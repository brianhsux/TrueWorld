'use strict';
/* 玩家：移動物理、生命、飽食、氧氣、摔落傷害、死亡與重生 */
const P={p:new THREE.Vector3(),v:new THREE.Vector3(),yaw:0,pitch:-.2,ground:false,fly:false,water:false,eyeWater:false,
  hp:20,food:20,sat:5,exh:0,air:10,spawn:[.5,80,.5],fallY:null,hurtT:0,regenT:0,starveT:0,drownT:0,cactusT:0,fire:0,fireT:0,lava:false,sprint:false,xp:0,lvl:0};
let mode='survival',dead=false,sens=.002;
const keys={},joy={x:0,y:0,id:null,cx:0,cy:0};
const survival=()=>mode==='survival';

function spawn(){for(let i=0;i<1200;i++){const a=i*2.4,r=(i%600)*5,x=Math.round(Math.cos(a)*r),z=Math.round(Math.sin(a)*r),c=column(x,z);
  let tree=false;for(let dz=-3;dz<=3;dz++)for(let dx=-3;dx<=3;dx++)if(hash(x+dx,7,z+dz)<=.075)tree=true;
  if(!tree&&(i>=600||c.bio==='plains')&&c.h>SEA+1&&c.h<60&&!cave(x,c.h,z,c.h)){P.spawn=[x+.5,c.h+1.01,z+.5];break}}
  P.p.set(...P.spawn);P.v.set(0,0,0);P.fallY=null}
// 自動跳躍偏好：沒設定過時，觸控裝置開、桌面關
function autoJumpOn(){const v=localStorage.getItem('autojump');return v===null?document.body.classList.contains('touch'):v==='1'}
function move(a,d){if(!d)return false;const sx=P.p.x,sy=P.p.y,sz=P.p.z,hit=collideMove(P.p,.3,1.8,a,d,()=>{P.ground=true});
  // 走路時自動跨上半格高的台階與階梯
  if(hit&&a!==1&&P.canStep){const hx=P.p.x,hz=P.p.z;P.p.set(sx,sy,sz);
    if(!collideMove(P.p,.3,1.8,1,.55,null)&&!collideMove(P.p,.3,1.8,a,d,null)){collideMove(P.p,.3,1.8,1,-.56,()=>{P.ground=true});return false}
    P.p.set(hx,sy,hz);
    // 自動跳躍：前面是一格高的方塊、上方有空間時自動起跳（觸控預設開啟，可在設定切換；蹲下時不跳）
    if(autoJumpOn()&&!keys.ShiftLeft&&!P.water&&!P.ladder&&P.v.y<=0){P.p.set(sx,sy,sz);
      const ok=!collideMove(P.p,.3,1.8,1,1.1,null)&&!collideMove(P.p,.3,1.8,a,d,null);P.p.set(hx,sy,hz);
      if(ok){P.v.y=fxOn('jump')?11.6:8.7;P.canStep=false;P.exh+=.05}}}
  // 從水裡上岸：在水中往岸邊推、岸上有空間時往上一蹬（水中的上浮速度太慢，單靠游泳爬不上一格高的岸）
  // 找出岸頂比腳高多少（最多 2 格，跟游到水面時的高度差差不多），依高度給剛好夠的起跳速度；貼著岸壁時也會慢慢往上游
  if(hit&&a!==1&&P.water&&!(P.wexit>0)&&!P.fly&&!keys.ShiftLeft){const hx=P.p.x,hz=P.p.z;P.wallSwim=true;
    for(let up=.25;up<=2.01;up+=.25){P.p.set(sx,sy,sz);if(collideMove(P.p,.3,1.8,1,up,null))break;
      if(!collideMove(P.p,.3,1.8,a,d+Math.sign(d)*.15,null)){P.wexit=.5;P.v.y=Math.max(P.v.y,Math.sqrt(56*(up+.2)));break}}
    P.p.set(hx,sy,hz)}
  return hit}
let grvK=1;// 重力倍率：月球 .3、月球靴 .6
function physics(dt){
  if(P.riding){if(P.riding.balloon||P.riding.sub)return;if(P.riding.wings){if((keys.ShiftLeft||keys.ShiftRight)&&P.riding.ground)dismount();return}if(keys.Space){keys.Space=false;const mv=ridingHorse()&&(keys.KeyW||joy.y<-.3);if(!(mv&&horseJump(P.riding)))dismount()}return}
  // 空中再按一次跳躍：展開滑翔翼
  if(keys.Space&&!P.spaceHeld&&!P.ground&&!P.fly&&!P.water&&!P.ladder&&!airJump()&&P.v.y<0)startGlide();P.spaceHeld=!!keys.Space;
  if(glidePhysics(dt))return;
  const sh=keys.ShiftLeft||keys.ShiftRight||Math.hypot(joy.x,joy.y)>.96;
  const fw=(keys.KeyW?1:0)-(keys.KeyS?1:0)-joy.y,st=(keys.KeyD?1:0)-(keys.KeyA?1:0)+joy.x,sy=Math.sin(P.yaw),cy=Math.cos(P.yaw);
  P.sprint=sh&&fw>.3&&(!survival()||P.food>6);
  const sp=P.broom||P.drg?(P.drg?(sh?22:14):sh?20:13):P.fly?(sh?26:11):(P.sprint?6.4:4.4)*(rodFoot()?1.15:1)*(P.water?(P.lava?.35:hasTide()?1.1:dolT>0?1.25:.6)*(ST.kheart&&!P.lava?1.3:1)*(mus('sea')?1.1:1):1)*(fxOn('speed')?1.35:1)*(fxOn('rested')&&!P.fly?1.05:1)*(diaDone()&&!P.fly?1.04:1)*(P.water?1:1+.08*wornEnch(3,'swift'))*(tower?1+.1*tb('swift'):1)*(P.fly||P.broom?1:(1+.04*tal('step'))*(setOn('leather')?1.08:1)*(mus('deep')?1.04:1)*(mzSand()?1.15:1))*(blocking()?.45:1)*(P.web?.18:1)*(P.qs?.22:1)*(P.ground&&getBlock(Math.floor(P.p.x),Math.floor(P.p.y-.05),Math.floor(P.p.z))===SOULS?.6:1)*(P.bush?.45:1)*(P.silkT>0?.45:1);
  let wx=-sy*fw+cy*st,wz=-cy*fw-sy*st;const l=Math.hypot(wx,wz);if(l){const m=Math.min(1,l)*sp/l;wx*=m;wz*=m}
  const onIce=P.ground&&[ICE,PICE].includes(getBlock(Math.floor(P.p.x),Math.floor(P.p.y-.05),Math.floor(P.p.z)));
  const k=Math.min(1,dt*(P.fly?8:onIce?1.6:P.ground?16:5));if(!iskV(dt,wx,wz,fw,onIce)&&!grpAir(dt,wx,wz)){P.v.x+=(wx-P.v.x)*k;P.v.z+=(wz-P.v.z)*k}
  const wasGround=P.ground;
  if(P.fly){const u=(keys.Space?1:0)-(keys.KeyC?1:0);let ty=u*sp;if((P.broom||P.drg)&&fw>0)ty+=Math.sin(P.pitch)*sp*fw;P.v.y+=(ty-P.v.y)*Math.min(1,dt*8)}
  else if(P.water&&!(P.wexit>0)){P.v.y-=10*dt;if(keys.Space||P.wallSwim)P.v.y+=24*dt;P.v.y=clamp(P.v.y,-3.5,4)}
  else{if(P.wexit>0)P.wexit-=dt;P.v.y-=28*grvK*dt;if(keys.Space&&P.ground){P.v.y=fxOn('jump')?11.6:8.7;P.exh+=P.sprint?.2:.05}P.v.y=Math.max(P.v.y,fxOn('slowfall')?-3:-55)}
  // 梯子：往前推或按跳躍往上爬，否則慢慢滑下
  {const b1=getBlock(Math.floor(P.p.x),Math.floor(P.p.y+.1),Math.floor(P.p.z)),b2=getBlock(Math.floor(P.p.x),Math.floor(P.p.y+1),Math.floor(P.p.z));P.ladder=!P.fly&&(b1===LADDER||b2===LADDER||b1===VINE||b2===VINE||b1===SCAFF||b2===SCAFF)}
  P.web=!P.fly&&inWeb();if(P.web){P.v.y=clamp(P.v.y,-1.2,1.5);P.fallY=null}qsPhys();
  if(P.ladder){if(fw>.2||keys.Space)P.v.y=3.2;else if(keys.KeyC||sh)P.v.y=0;else P.v.y=Math.max(P.v.y,-2.4);P.fallY=null}
  const ox=P.p.x,oz=P.p.z;
  const n=Math.ceil(Math.max(Math.abs(P.v.x),Math.abs(P.v.y),Math.abs(P.v.z))*dt/.35)||1,s=dt/n;P.canStep=wasGround&&!P.fly&&P.v.y<=0;P.ground=false;
  const vy0=P.v.y;P.wallSwim=false;
  for(let i=0;i<n;i++){if(move(0,P.v.x*s))P.v.x=0;if(move(1,P.v.y*s))P.v.y=0;if(move(2,P.v.z*s))P.v.z=0}
  // 黏液方塊：落下會彈起來，也不會摔傷
  if(P.ground&&!P.fly&&getBlock(Math.floor(P.p.x),Math.floor(P.p.y-.05),Math.floor(P.p.z))===SLIMEBLK){P.fallY=null;if(vy0<-3&&!keys.ShiftLeft){P.v.y=-vy0*.82;P.ground=false;snd('jumpslime')}}
  const fx=Math.floor(P.p.x),fz=Math.floor(P.p.z);
  const wasWater=P.water,fb=getBlock(fx,Math.floor(P.p.y+.4),fz);P.water=fb===WATER||fb===LAVA||fb===KELP;P.lava=fb===LAVA;
  if(P.water&&!wasWater&&P.v.y<-6)snd('splash');
  // 消耗：衝刺與游泳會更快餓
  const moved=Math.hypot(P.p.x-ox,P.p.z-oz);ST.walk+=moved;P.exh+=moved*(P.sprint?.1:P.water?.015:0);
  // 摔落傷害
  if(P.ground&&!wasGround&&P.fallY!==null&&!P.fly&&!P.water){const d=(P.fallY-P.p.y)*grvK-(fxOn('jump')?3:0)-(fxOn('slowfall')?999:0)-(P.windS?8:0);P.windS=0;const onDrip=getBlock(Math.floor(P.p.x),Math.floor(P.p.y-.05),Math.floor(P.p.z))===DRIPU;if(onDrip&&d>1.2)damage(Math.max(2,Math.floor(d*2-2)),'摔在石筍上');else if(d>3.4)damage(Math.floor((d-3)*(1-.2*wornEnch(3,'feather'))),'從高處摔落')}
  if(P.fly||P.water||P.ladder)P.fallY=null;else if(P.ground)P.fallY=P.p.y;else if(P.fallY===null||P.p.y>P.fallY)P.fallY=P.p.y;
  if(P.p.y<-30){if(survival())damage(999,'掉出了世界');else{P.p.set(...P.spawn);toast('你掉出世界了，已傳送回出生點')}}}
function unstick(){let n=0;while(n++<H&&(SOLID[getBlock(Math.floor(P.p.x),Math.floor(P.p.y),Math.floor(P.p.z))]||SOLID[getBlock(Math.floor(P.p.x),Math.floor(P.p.y+1),Math.floor(P.p.z))]))P.p.y=Math.floor(P.p.y)+1.01}

/* ---------- 生存 ---------- */
/* 盔甲點數與減傷（只擋生物攻擊） */
function armorPts(){let p=0;for(const a of armor)if(a)p+=IT[a.id].armor.pts;return p}
function armorHit(n){n=n>0?Math.max(1,Math.round(n*DIFFK[diff])):0;const p=armorPts();if(!p)return n;let pr=0;for(const a of armor)pr+=enchOf(a,'prot');
  for(let k=0;k<4;k++){const a=armor[k];if(!a||unbSave(a))continue;a.d--;if(a.d<=0){armor[k]=null;snd('tool');toast(iname(a.id)+'壞掉了')}}
  statsKey='';return Math.max(1,Math.round(n*Math.max(.2,1-p*.04-pr*.03)))}
function damage(n,why){
  if(!survival()||dead||n<=0)return;
  if(P.hurtT>0&&n<999)return;
  if(n<999&&typeof wardAbsorb==='function'){n=wardAbsorb(n);if(n<=0){P.hurtT=.5;return}}
  if(n<999&&n>1&&fxOn('guard'))n=Math.max(1,Math.round(n*.7));
  P.hp=Math.max(0,P.hp-n);P.hurtT=.5;P.exh+=.1;snd('hurt');
  const h=$('#hurt');h.style.transition='none';h.style.opacity=1;requestAnimationFrame(()=>{h.style.transition='';h.style.opacity=0});
  const hs=$('#hearts');hs.classList.remove('shake');void hs.offsetWidth;hs.classList.add('shake');
  camShake=.25;statsDirty=true;
  if(P.hp<=0)die(why)}
let camShake=0;
function survivalTick(dt){
  P.hurtT=Math.max(0,P.hurtT-dt);
  if(!survival()){P.air=10;return}
  // 飢餓
  while(P.exh>=4*(1+.12*tal('belly'))){P.exh-=4*(1+.12*tal('belly'));if(P.sat>0)P.sat=Math.max(0,P.sat-1);else if(P.food>0){P.food--;statsDirty=true}}
  if(P.food>=18&&P.hp<20){P.regenT+=dt;if(P.regenT>=4){P.regenT=0;P.hp=Math.min(20,P.hp+1);P.exh+=3;statsDirty=true}}else P.regenT=0;
  if(P.food<=0){P.starveT+=dt;if(P.starveT>=4){P.starveT=0;if(P.hp>1)damage(1,'餓死了')}}else P.starveT=0;
  P.exh+=dt*.012;
  // 氧氣
  const vac=moonBreath(dt);if(vac&&!fxOn('breath')){const old=Math.ceil(P.air);P.air=Math.max(0,P.air-vac);if(Math.ceil(P.air)!==old)statsDirty=true;if(P.air<=0){P.drownT+=dt;if(P.drownT>=2){P.drownT=0;damage(1,'在真空裡缺氧了')}}}
  else if(P.eyeWater&&!fxOn('breath')&&!hasTide()&&!inSub()){const old=Math.ceil(P.air);P.air-=dt*(armor[0]&&armor[0].id===TSHELL?.3:1)/(1+wornEnch(0,'breath')+.25*tal('lung')+(ST.kheart?.6:0));if(Math.ceil(P.air)!==old)statsDirty=true;
    if(P.air<=0){P.air=0;P.drownT+=dt;if(P.drownT>=1){P.drownT=0;damage(2,'溺水了')}}}
  else if(P.air<10){P.air=Math.min(10,P.air+dt*4);statsDirty=true;P.drownT=0}
  // 岩漿與著火：碰到岩漿會燒 8 秒，跳進水裡才會熄
  const inLava=[P.p.y+.1,P.p.y+1,P.p.y+1.6].some(y=>getBlock(Math.floor(P.p.x),Math.floor(y),Math.floor(P.p.z))===LAVA);
  if(inLava){P.fire=8;if(!fxOn('fire'))damage(4,'掉進岩漿了')}
  else if(P.fire>0){P.fire-=dt;P.fireT-=dt;if(P.water||P.eyeWater)P.fire=0;else if(P.fireT<=0){P.fireT=1;if(!fxOn('fire'))damage(1,'被燒死了')}}
  // 仙人掌
  P.cactusT-=dt;
  if(P.cactusT<=0){const x0=Math.floor(P.p.x-.35),x1=Math.floor(P.p.x+.35),z0=Math.floor(P.p.z-.35),z1=Math.floor(P.p.z+.35),y0=Math.floor(P.p.y-.05),y1=Math.floor(P.p.y+1.7);
    outer:for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)if(getBlock(x,y,z)===CACTUS){damage(1,'被仙人掌刺死了');P.cactusT=.5;break outer}}}
function eatSick(s){if(IT[s.id].sick&&Math.random()<.6){P.exh+=8;toast('腐肉讓你有點反胃…')}}
function eat(s){const it=IT[s.id];if(!it||!it.food||!survival())return false;if(P.food>=20&&!DISH[s.id]){toast('現在不餓');return false}
  P.food=Math.min(20,P.food+it.food+(mus('farm')?1:0));P.sat=Math.min(P.food,P.sat+it.sat);snd('eat');eatSick(s);eatMagicFish(s.id);dishEaten(s.id);if(s.id===GSTEW){P.fx.night=Math.max(P.fx.night||0,90);P.mana=Math.min(maxMana(),(P.mana||0)+5);glowBurst(P.p.x,P.p.y+1.2,P.p.z,0x80e8ff,10,.7);toast('🍄 眼前亮了起來，法力也回復了');achieve('gstew')}if(s.id===COCOA){const b=column(Math.floor(P.p.x),Math.floor(P.p.z)).bio,cold=snowy||b==='taiga'||b==='icespike'||season===3;P.fx.regen=Math.max(P.fx.regen||0,cold?12:5);toast(cold?'☕ 熱可可暖到心裡去了…':'☕ 好喝，但有點熱');if(cold)achieve('cocoa')}if(s.id===ICECREAM){P.fx.fire=Math.max(P.fx.fire||0,40);P.fx.speed=Math.max(P.fx.speed||0,25);toast('好冰！腦袋凍了一下…全身都涼快了');achieve('icecream')}if(s.id===HONEY&&addItem(BOTTLE,1)>0)spawnItem(BOTTLE,1,P.p.x,P.p.y+1,P.p.z);statsDirty=true;return true}

function die(why){if(typeof phoenixRevive==='function'&&phoenixRevive())return;P.lastDeath=[Math.floor(P.p.x),Math.floor(P.p.z),inNether(P.p.x)?1:0];
  const keep=rule('keep');dead=true;ST.deaths++;{const o=wps.findIndex(w=>w.n==='死亡地點');if(o>=0)removeWp(o);addWaypoint('死亡地點',P.p.x,P.p.y,P.p.z,'#a0a0a0')}$('#deathwhy').textContent=(why?`你${why}。\n`:'')+(keep?'東西都還在身上。':'東西掉在原地，已插上灰色路標。\n5 分鐘內回去撿，不然會消失。');
  const px=P.p.x,py=Math.max(P.p.y,1)+1,pz=P.p.z;
  if(!keep){
  for(let i=0;i<inv.length;i++){if(inv[i])spawnItem(inv[i].id,inv[i].n,px,py,pz,(Math.random()-.5)*5,3+Math.random()*3,(Math.random()-.5)*5,inv[i].d,inv[i].e);inv[i]=null}
  for(let i=0;i<cgrid.length;i++){if(cgrid[i])spawnItem(cgrid[i].id,cgrid[i].n,px,py,pz,undefined,undefined,undefined,cgrid[i].d,cgrid[i].e);cgrid[i]=null}
  if(held){spawnItem(held.id,held.n,px,py,pz,undefined,undefined,undefined,held.d,held.e);held=null}
  // 經驗值掉一部分在地上
  const lost=Math.min(P.lvl*7,100);P.xp=0;P.lvl=0;drawXP();setTimeout(()=>spawnXP(px,py,pz,lost),50);
  for(let k=0;k<4;k++)if(armor[k]){spawnItem(armor[k].id,1,px,py,pz,undefined,undefined,undefined,armor[k].d,armor[k].e);armor[k]=null}}
  refreshHUD();setUI('death')}
function respawn(){
  dead=false;P.fire=0;P.fx={};fxKey="";P.hp=20;P.food=20;P.sat=5;P.air=10;P.exh=0;P.p.set(...P.spawn);P.v.set(0,0,0);P.fallY=null;statsDirty=true;
  ready=false;tkey='';dirtySave=true}

/* 生命／飽食／氧氣列 */
let statsDirty=true,statsKey='';
function drawStats(){
  const st=$('#stats');st.hidden=!survival();if(!survival())return;
  const air=P.eyeWater&&!inSub()||P.air<10||!moonOx?Math.ceil(P.air):-1,ap=armorPts(),key=P.hp+'|'+P.food+'|'+air+'|'+ap;if(key===statsKey)return;statsKey=key;
  const row=(n,full,half,empty)=>{let s='';for(let i=0;i<10;i++){const v=n-i*2;s+=`<i style="background-image:url(${v>=2?full:v===1?half:empty})"></i>`}return s};
  $('#hearts').innerHTML=row(P.hp,STATIC.heart,STATIC.halfheart,STATIC.noheart);
  $('#armor').innerHTML=ap?row(ap,STATIC.armor,STATIC.halfarmor,STATIC.noarmor):'';
  $('#food').innerHTML=row(P.food,STATIC.food,STATIC.halffood,STATIC.nofood);
  let a='';if(air>=0)for(let i=0;i<air;i++)a+=`<i style="background-image:url(${STATIC.bubble})"></i>`;$('#air').innerHTML=a}
