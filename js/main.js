'use strict';
/* 存檔、新世界、主迴圈 */
const SAVE='blockwild-save-v1';
function save(sync){if(!dirtySave)return;try{const ed={};for(const[k,m]of edits)ed[k]=[...m];
  if(persistSave(JSON.stringify({v:2,seed,ed,p:[P.p.x,P.p.y,P.p.z],yaw:P.yaw,pitch:P.pitch,fly:P.fly,time,R,sens,mode,pets:mobs.filter(m=>m.tame&&!m.dead).map(m=>[m.p.x,m.p.y,m.p.z,m.sit?1:0,Math.round(m.hp),m.type]),set:[volume,musicVol,baseFov],fx:P.fx,st:ST,diff,hon:[...honeyT],camp:[...camps],juke:[...jukes],dsn:[...dsens.values()],cau:[...cauls.values()],teg:[...teggs],ld:P.lastDeath||null,wax:[...waxed],ssn:[...seenSeasons],best:[...seenMobs],fox:mobs.filter(m=>m.type==='fox'&&m.trust&&!m.dead).map(m=>[m.p.x,m.p.y,m.p.z]),bcn:beaconSave(),qd:questsDone,nmd:nameSave(),drg:[dragonDone,[...crystalsGone]],expl:packExplored(),wps:wps.map(w=>[w.n,w.x,w.y,w.z,w.c]),wpN,igs:mobs.filter(m=>m.owned&&m.type==='irong'&&!m.dead).map(m=>[m.p.x,m.p.y,m.p.z,Math.round(m.hp)]),sgs:mobs.filter(m=>m.owned&&m.type==='snowg'&&!m.dead).map(m=>[m.p.x,m.p.y,m.p.z]),cgs:mobs.filter(m=>m.owned&&m.type==='cgolem'&&!m.dead).map(m=>[m.p.x,m.p.y,m.p.z,Math.round(m.hp)]),hrs:mobs.filter(m=>m.owned&&RIDE.has(m.type)&&!m.dead).map(m=>[m.p.x,m.p.y,m.p.z,Math.round(m.hp),m.type,m.wings?1:0]),tr:[P.treasure||null,[...treasureFound]],decor:decor.map(d=>[d.type,d.x,d.y,d.z,d.nx|0,d.nz|0,d.floor|0,d.rot|0,d.w|0,d.seed|0,d.text||'',d.ax,d.ay,d.az]),boss:[...bossDone],brews:[...brews].filter(([k,b])=>b.n>0),boats:boats.map(c=>[c.pos.x,c.pos.y,c.pos.z,c.yaw,c.balloon?'b':c.sled?'s':0]),carts:carts.map(c=>[c.x,c.y,c.z,c.from,c.t]),xp:[P.xp,P.lvl],wx:[weather,weatherT],
    inv:inv.map(s=>s&&(s.e?[s.id,s.n,s.d,s.e]:[s.id,s.n,s.d])),slot,hp:P.hp,food:P.food,sat:P.sat,spawn:P.spawn,
    achv:[...achieved],armor:armor.map(s=>s&&(s.e?[s.id,s.n,s.d,s.e]:[s.id,s.n,s.d])),meta:[...meta],chests:[...chests].map(([k,c])=>[k,c.s.map(s=>s&&(s.e?[s.id,s.n,s.d,s.e]:[s.id,s.n,s.d]))]),plants:[...plants.keys()],furn:[...furnaces].map(([k,f])=>[k,f.s.map(s=>s&&(s.e?[s.id,s.n,s.d,s.e]:[s.id,s.n,s.d])),f.burn,f.burnMax,f.prog])}),sync===true))dirtySave=false}catch(e){console.warn('存檔失敗',e)}}
function load(txt){try{const s=JSON.parse(txt);if(!s||typeof s.seed!=='number')return false;
  setSeed(s.seed);for(const k in s.ed)edits.set(k,new Map(s.ed[k]));P.p.set(...s.p);P.yaw=s.yaw||0;P.pitch=s.pitch||0;P.fly=!!s.fly;time=s.time||.08;for(const[x,y,z,sit,hp,t]of s.pets||[]){const m=spawnMob(t||'wolf',x,y,z);({cat:tameCat,parrot:tameParrot}[t]||tameWolf)(m,true);m.sit=!!sit;m.hp=hp||m.hp}
    if(s.fx)P.fx=s.fx;if(s.st)Object.assign(ST,s.st);if(s.cgs)for(const[x,y,z,hp]of s.cgs){const m=spawnCGolem(x,y,z);if(m)m.hp=hp||70}if(s.sgs)for(const[x,y,z]of s.sgs){const m=spawnMob('snowg',x,y,z);m.owned=true;m.home=[x,y,z]}if(s.igs)for(const[x,y,z,hp]of s.igs){const m=spawnMob('irong',x,y,z);m.owned=true;m.hp=hp||60;m.home=[x,y,z]}if(s.hrs)for(const[x,y,z,hp,t,wg]of s.hrs){const m=spawnMob(t||'horse',x,y,z);m.owned=true;if(wg)giveWings(m,true);m.hp=hp||15;m.D=Object.assign({},m.D,{name:t==='camel'?'你的駱駝':'你的馬'})}if(s.wps)for(const[n,x,y,z,c]of s.wps)addWaypoint(n,x,y,z,c);if(s.wpN)wpN=s.wpN;if(s.expl)unpackExplored(s.expl);if(s.drg){dragonDone=!!s.drg[0];for(const i of s.drg[1]||[])crystalsGone.add(i)}pendingNames=s.nmd||null;questsDone=s.qd|0;for(const[x,y,z,f]of s.bcn||[])addBeacon(x,y,z,f);if(s.fox)for(const[x,y,z]of s.fox){const m=spawnMob('fox',x,y,z);m.trust=1;m.owned=1}if(s.best)for(const t of s.best)seenMobs.add(t);renderBest();if(s.ssn)for(const q of s.ssn)seenSeasons.add(q);season=-1;seasonT=0;if(s.wax)for(const q of s.wax)waxed.add(q);P.lastDeath=s.ld||null;if(s.teg)for(const[k,t]of s.teg)teggs.set(k,t);if(s.cau)for(const p of s.cau)addCauldron(...p);if(s.dsn)for(const p of s.dsn)addDaySensor(...p);if(s.juke)for(const[k,v]of s.juke)jukes.set(k,v);if(s.camp)for(const[k,v]of s.camp)camps.set(k,v);if(s.hon)for(const[k,v]of s.hon)honeyT.set(k,v);if(s.diff!=null)setDiff(s.diff);if(s.tr){P.treasure=s.tr[0];for(const k of s.tr[1])treasureFound.add(k)}for(const[type,x,y,z,nx,nz,floor,rot,w,seed,text,ax,ay,az]of s.decor||[])addDecor({type,x,y,z,nx,nz,floor,rot,w:w||1,seed,text,ax,ay,az});for(const k of s.boss||[])bossDone.add(k);for(const[k,b]of s.brews||[])brews.set(k,b);
    if(s.set){[volume,musicVol,baseFov]=s.set;applySettings()}
    if(s.carts)setTimeout(()=>{for(const[x,y,z,yw,t]of s.boats||[])(t==='b'?spawnBalloon:t==='s'?spawnSled:spawnBoat)(x,y,z,yw);for(const[x,y,z,f,t]of s.carts)spawnCart(x,y,z,f,t)},0);if(s.xp){P.xp=s.xp[0]||0;P.lvl=s.xp[1]||0}if(s.wx){weather=s.wx[0]|0;weatherT=s.wx[1]||300;rainAmt=weather?1:0}
  if(s.R){R=s.R;savedR=true;$('#rd').value=R;$('#rdv').textContent=R}if(s.sens){sens=s.sens;$('#sens').value=Math.round(sens/.0004)}
  if(s.v>=2){mode=s.mode==='creative'?'creative':'survival';slot=s.slot|0;P.hp=s.hp??20;P.food=s.food??20;P.sat=s.sat??5;if(s.spawn)P.spawn=s.spawn;
    if(!(P.hp>0)){P.hp=20;P.food=20;P.sat=5;if(s.spawn)P.p.set(...s.spawn)}/* 死亡畫面時存的檔：直接重生 */
    (s.inv||[]).forEach((a,i)=>{if(a&&i<36&&(isBlock(a[0])||IT[a[0]])){inv[i]={id:a[0],n:a[1]};if(a[2]!=null)inv[i].d=a[2];if(a[3])inv[i].e=a[3]}});
    for(const k of s.achv||[])achieved.add(k);renderAchv();
    (s.armor||[]).forEach((a,k)=>{if(a&&IT[a[0]]&&IT[a[0]].armor){armor[k]={id:a[0],n:1,d:a[2]};if(a[3])armor[k].e=a[3]}});
    for(const[k,v]of s.meta||[])meta.set(k,v);
    for(const[k,sl]of s.chests||[])chests.set(k,{s:sl.map(a=>{if(!a||!(isBlock(a[0])||IT[a[0]]))return null;const t={id:a[0],n:a[1]};if(a[2]!=null)t.d=a[2];if(a[3])t.e=a[3];return t})});
    for(const k of s.plants||[])plants.set(k,1);
    for(const[k,sl,b,bm,pr]of s.furn||[])furnaces.set(k,{s:sl.map(a=>a&&(isBlock(a[0])||IT[a[0]])?(a[2]!=null?{id:a[0],n:a[1],d:a[2]}:{id:a[0],n:a[1]}):null),burn:b,burnMax:bm||1,prog:pr||0})}
  else{// 舊版存檔：保留原本的快捷列，以創造模式繼續
    mode='creative';(s.hot||[]).forEach((b,i)=>{if(i<9&&isBlock(b))inv[i]={id:b,n:64}});P.spawn=[...s.p];setTimeout(()=>msg('已載入舊世界（創造模式）。想體驗生存，請按上方「生存模式」。'),300)}
  if(survival())P.fly=false;
  return true}catch(e){console.warn(e);return false}}
function newWorld(s){
  clearWorld();clearEnts();clearMobs();clearArrows();clearTridents();achieved.clear();renderAchv();clearOrbs();clearCarts();clearBoats();clearTNT();brews.clear();P.fx={};clearBoss();clearDecor();templeKeys.clear();trapKeys.clear();for(const k in ST)ST[k]=0;honeyT.clear();camps.clear();jukes.clear();jukeT.clear();clearWps();clearBalls();explored.clear();seenSeasons.clear();season=-1;seasonT=0;seenMobs.clear();renderBest();skyKeys.clear();ruinKeys.clear();treeKeys.clear();iglooKeys.clear();postKeys.clear();posts.clear();axPools.clear();waxed.clear();dsens.clear();cauls.clear();teggs.clear();lhKeys.clear();hutKeys.clear();stKeys.clear();clearWindmills();hutT.clear();vMemo.clear();clearCrows();isleMemo.clear();obsOn.clear();obsT.clear();obsQ.clear();springs.clear();clearBeacons();questsDone=0;pendingNames=null;bloodMoon=false;moon.material.color.setHex(0xdfe6f5);shipKeys.clear();dragonDone=false;crystalsGone.clear();clearDragon();wpN=1;treasureKeys.clear();treasureFound.clear();P.treasure=null;P.xp=0;P.lvl=0;setSeed(s);$('#seed').value=seed;
  inv.fill(null);cgrid.fill(null);held=null;slot=0;
  if(!survival())[GRASS,DIRT,COBBLE,PLANKS,LOG,BRICK,GLASS,TORCH,CRAFT].forEach((b,i)=>inv[i]={id:b,n:64});
  P.fly=false;P.hp=20;P.food=20;P.sat=5;P.air=10;P.exh=0;dead=false;spawn();time=.08;statsKey='';refreshHUD();dirtySave=true;save()}

/* 啟動：等 IndexedDB 的存檔讀回來才建立世界，之後才開始自動存檔、跑第一幀，並放行各功能檔的 load 監聽（見 boot.js） */
function bootGame(txt){if(!txt||!load(txt)){setSeed(Math.random()*4294967295);spawn()}
  $('#seed').value=seed;syncModeButtons();drawBar();
  if(matchMedia('(pointer:coarse)').matches&&!matchMedia('(pointer:fine)').matches)enableTouch();
  setInterval(save,4000);addEventListener('pagehide',()=>{dirtySave=true;save(true)});
  requestAnimationFrame(frame);BOOT.ready=true;bootRelease()}
bootSaveText().catch(e=>{console.warn(e);return readSaveText()}).then(bootGame);

/* ---------- 主迴圈 ---------- */
let last=performance.now(),fps=60,infoT=0;
function frame(now){
  requestAnimationFrame(frame);const rawDt=(now-last)/1000,rdt=Math.min(.05,rawDt);last=now;fps+=(1/Math.max(Math.min(rawDt,1),1e-3)-fps)*.05; // FPS 用實際幀間隔算（物理步長仍限制在 0.05 秒）
  // 打擊停頓：重擊瞬間遊戲時間放慢到 8%（見 hitstop.js）
  let dt=rdt;if(hitStopT>0){hitStopT-=rdt;dt=rdt*.08}
  stream();
  const live=ui===null&&ready&&!dead;
  if(live){
    const look=1.8*dt;if(keys.ArrowLeft)P.yaw+=look;if(keys.ArrowRight)P.yaw-=look;if(keys.ArrowUp)P.pitch=Math.min(1.55,P.pitch+look);if(keys.ArrowDown)P.pitch=Math.max(-1.55,P.pitch-look);
    physics(dt);touchTick();tickMining(dt);
    if(mouseHeld===2){holdT-=dt;if(holdT<=0){useAction();holdT=.22}}}
  else if(ui==='menu'&&!started){P.yaw+=dt*.05;P.pitch+=(-.18-P.pitch)*dt}
  if(ready&&!dead)survivalTick(live?dt:0);
  camShake=Math.max(0,camShake-dt);
  camera.position.set(P.p.x,P.p.y+1.62,P.p.z);camera.rotation.set(P.pitch+(camShake?Math.sin(now/20)*camShake*.08:0),P.yaw,camShake?Math.sin(now/27)*camShake*.1:0);
  const tf=spying()?baseFov/5:baseFov+(P.fly||P.sprint?9:0);if(Math.abs(camera.fov-tf)>.1){camera.fov+=(tf-camera.fov)*Math.min(1,dt*8);camera.updateProjectionMatrix()}
  {const eb=getBlock(Math.floor(camera.position.x),Math.floor(camera.position.y),Math.floor(camera.position.z));P.eyeWater=eb===WATER||eb===KELP}
  P.eyeLava=getBlock(Math.floor(camera.position.x),Math.floor(camera.position.y),Math.floor(camera.position.z))===LAVA;
  const wv=$('#water');wv.style.display=P.eyeWater||P.eyeLava?'block':'none';wv.classList.toggle('lava',P.eyeLava);
  $('#fire').style.opacity=survival()&&P.fire>0&&!dead?1:0;
  sky(dt,P.eyeWater,P.eyeLava);stepParts(dt);stepEnts(dt);drawStats();tickFurnaces(dt);if(uf%30===0)drawXP();if(ui!=='menu'){tickMobs(dt);tickPlants(dt);tickFalling(dt);tickMap(dt);tickArrows(dt);tickAchv(dt);tickWater(dt);tickSpawners(dt);tickVillages(dt);tickWeather(dt);tickFishing(dt);tickOrbs(dt);tickCarts(dt)}
  tickPortal(dt);tickBoats(dt);tickMusic(dt);tickTNT(dt);tickCircuit(dt);tickBrews(dt);tickEffects(dt);tickBoss(dt);tickRockets(dt);stepGlow(dt);tickCompass();tickStats(dt,live);tickFireflies(dt);tickShield(dt);tickBees(dt);tickSpy(dt);tickCamps(dt);tickTemple();rideSync();tickGolemVillages(dt);tickJukes(dt);tickWps();tickBalls(dt);tickExplore(dt);tickEyes(dt);tickVoidPortal(dt);tickDragon(dt);tickHens(dt);tickBloodMoon();tickNames();tickPoison(dt);tickCaveSpiders(dt);tickBells(dt);tickBeacons(dt);tickBears(dt);tickTrader(dt);tickBerry(dt);tickFoxes(dt);tickBestiary(dt);tickTridents(dt);tickSandstorm(dt);tickSprings(dt);tickMeteors(dt);tickHoppers(dt);tickSeason(dt);tickWildlife(dt);tickDolphins(dt);tickOutposts(dt);tickSquid(dt);tickAxolotl(dt);tickCopper(dt);tickGoat(dt);tickBanners(dt);tickRainbow(dt);tickAurora(dt);tickLeaffall(dt);tickDaySensors(dt);tickTargets(dt);tickCauldrons(dt);tickVolcano(dt);tickCrows(dt);tickObservers(dt);tickBottles(dt);tickIsle(dt);tickTurtleEggs(dt);tickLighthouse(dt);tickKite(dt);tickGhosts(dt);tickWitch(dt);tickWindmill(dt);tickChimes(dt);tickLizards(dt);tickEcho(dt);tickSnails(dt);tickRaccoon(dt);tickQuicksand(dt);tickGeyser(dt);tickGhostShip(dt);tickYeti(dt);tickFountains(dt);tickWhale(dt);tickOwls(dt);tickTumble(dt);tickTornado(dt);tickEclipse(dt);tickQuake(dt);tickDragonflies(dt);tickFireplace(dt);tickXmas(dt);tickSanta(dt);tickSnowfight(dt);tickShootStar(dt);tickHummingbirds(dt);tickBubbles(dt);tickPlanes(dt);tickSloths(dt);tickPhoenix(dt);tickUnicorn(dt);tickOtters(dt);tickLanterns(dt);tickMagic(dt);tickMagicRealm(dt);tickMagicLife(dt);tickWizard(dt);tickColossus(dt);tickArcane(dt);tickVaults(dt);tickBroom(dt);tickMoonFx(dt);tickSkyCity(dt);tickWaystones(dt);tickDrake(dt);tickWarden(dt);tickElves(dt);tickPegasus(dt);tickDynLights();tickShimmer(dt);tickSpellHud();tickStarRain(dt);tickQuests(dt);tickRecall(dt);tickCGolems(dt);tickTide(dt);tickWells(dt);tickPoly(dt);tickLibrary(dt);tickRunes(dt);tickMagSky(dt);tickLich(dt);tickRobe(dt);tickTimeField(dt);tickFlare(dt);tickPixie(dt);tickSplash(dt);tickWandGlow(dt);tickManaWell(dt);tickIslandDust(dt);tickDaily(dt);tickMist(dt);tickButterflies(dt);tickVignette(dt);tickCastCircle(dt);tickManaStorm(dt);tickMoon(dt);tickSunGlow(dt);tickMilkyWay(dt);tickFootprints(dt);tickBreath(dt);tickWet(dt);tickCdRing(dt);tickDmgNum(dt);tickMobBars(dt);tickLowHp(dt);tickHitDir(dt);tickPickFeed(dt);tickKillStreak(dt);tickAreaTitle(dt);tickNoMana(dt);tickTargetInfo(dt);tickComboHud(dt);tickTpFlash(dt);tickGodRay(dt);tickGlint(dt);tickOvercharge(dt);tickTouchMagic(dt);tickTrails(dt);tickMotes(dt);tickMiasma(dt);tickNightVision(dt);tickDuskTip();tickTouchPlay(dt);
  updateHand(dt,live&&P.ground&&Math.hypot(P.v.x,P.v.z)>1);
  const h=live?ray(reach()):null;sel.visible=!!h;if(h)sel.position.set(h.x+.5,h.y+.5,h.z+.5);
  renderFrame();
  if(now-infoT>250){infoT=now;
    if(ui==='menu'&&now>holdMsg)$('#status').textContent=pending?`正在生成地形… ${Math.round((1-pending/total)*100)}%`:'世界已就緒，隨時可以出發。';
    if($('#info').style.display==='block'){const c=column(Math.floor(P.p.x),Math.floor(P.p.z));const hh=(time*24+6)%24;
      $('#info').textContent=`FPS ${fps.toFixed(0)}\nXYZ ${P.p.x.toFixed(1)} ${P.p.y.toFixed(1)} ${P.p.z.toFixed(1)}\n區塊 ${Math.floor(P.p.x)>>4}, ${Math.floor(P.p.z)>>4}  已載入 ${chunks.size}  待生成 ${pending}  掉落物 ${ents.length}\n生態域 ${({plains:'平原',beach:'海灘',mount:'山地',desert:'沙漠',taiga:'針葉林',swamp:'沼澤',jungle:'叢林',cherry:'櫻花林',badlands:'紅土峽谷',icespike:'冰刺平原'})[c.bio]||c.bio}  時間 ${String(hh|0).padStart(2,'0')}:${String((hh%1)*60|0).padStart(2,'0')}\n種子 ${seed}  ${survival()?'生存':'創造'}  ${P.fly?'飛行':'步行'}${dragMode?'  拖曳視角':''}\n生命 ${P.hp}  飽食 ${P.food}  飽和 ${P.sat.toFixed(1)}  消耗 ${P.exh.toFixed(2)}`}}}

