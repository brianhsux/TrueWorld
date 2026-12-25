'use strict';
/* 每種動物愛吃的東西 */
const BREED={duck:SEEDS,penguin:FISH,moosh:WHEATI,hedgehog:BERRY,goat:WHEATI,deer:APPLE,axolotl:FISH,camel:CACTUS,fox:BERRY,frog:SLIMEBALL,turtle:FISH,panda:BAMBOO,cow:WHEATI,pig:CARROT,sheep:WHEATI,chicken:SEEDS};
/* 與方塊互動：射線、挖掘進度、掉落、放置、使用 */
const rdir=new THREE.Vector3();
function ray(max,hitWater){
  camera.getWorldDirection(rdir);const o=camera.position,dir=rdir;
  let x=Math.floor(o.x),y=Math.floor(o.y),z=Math.floor(o.z);
  const sx=Math.sign(dir.x),sy=Math.sign(dir.y),sz=Math.sign(dir.z);
  const dx=sx?1/Math.abs(dir.x):Infinity,dy=sy?1/Math.abs(dir.y):Infinity,dz=sz?1/Math.abs(dir.z):Infinity;
  let tx=sx?(sx>0?x+1-o.x:o.x-x)*dx:Infinity,ty=sy?(sy>0?y+1-o.y:o.y-y)*dy:Infinity,tz=sz?(sz>0?z+1-o.z:o.z-z)*dz:Infinity,t=0,n=[0,0,0];
  while(t<=max){const b=getBlock(x,y,z);if(b&&(!isLiq(b)||hitWater))return{x,y,z,n,b,t,hy:o.y+dir.y*t-y};
    if(tx<ty&&tx<tz){x+=sx;t=tx;tx+=dx;n=[-sx,0,0]}else if(ty<tz){y+=sy;t=ty;ty+=dy;n=[0,-sy,0]}else{z+=sz;t=tz;tz+=dz;n=[0,0,-sz]}}
  return null}

function canHarvest(b){const B=BL[b];if(!B.need)return true;const t=toolOf(inv[slot]);return!!(t&&t.type===B.tool&&t.tier>=B.tier)}
function breakTime(b){
  const B=BL[b];if(!B||B.hard<0)return Infinity;if(!survival())return 0;
  const t=toolOf(inv[slot]),correct=!!(t&&B.tool===t.type);
  let s=B.hard*(canHarvest(b)?1.5:5)/(correct?t.speed*(1+enchOf(inv[slot],'eff')*.45):1)/(fxOn('haste')?1.35:1);
  if(P.water&&!P.ground)s*=3;
  return s}
function drops(b){b=rodDrop(b);if(b===STOCKF){const g=GIFTS[Math.random()*GIFTS.length|0];return[[STOCK,1],[g[0],g[1]]]}if(b===PHEAD||b===TEGG)return[];if(b===MCRYST)return[[MANASHARD,1+(Math.random()*2|0)]];if(b===MGRASS)return Math.random()<.1?[[DIRT,1],[MSEED,1]]:[[DIRT,1]];if(b===MOON2)return[[MPETAL,1+(Math.random()*2|0)],[MSEED,1+(Math.random()*2|0)]];if(b===MOON0||b===MOON1)return[[MSEED,1]];if(b===SPIKE)return[];if(b===MLEAVES){const r=Math.random();return r<.15?[[MANASHARD,1]]:r<.23?[[MSAPL,1]]:[]}if(isLog(b))treantChop();if(b===AMCLUSTER)achieve('geode');if(b>CANDLE&&b<=CANDLE+3)return[[CANDLE,b-CANDLE+1]];if(b===GLOWVINE)return[[GBERRY,1+(Math.random()*2|0)]];if(b===MOSS)return[[MOSS,1]];if(b===SUSSAND)return[[SAND,1]];if(b===METEOR){const r=[[IINGOT,2+(Math.random()*3|0)]];if(Math.random()<.5)r.push([GLOWDUST,2]);if(Math.random()<.25)r.push([DIAMOND,1]);return r}if(b===MCAP_R||b===MCAP_B)return Math.random()<.25?[[b===MCAP_R?MUSH_R:MUSH_B,1]]:[];

  switch(b){
    case GRASS:return[[DIRT,1]];
    case STONE:return[[COBBLE,1]];
    case COAL:return[[COALI,1]];
    case GLASS:return[];
    case FURNACE_LIT:return[[FURNACE,1]];
    case LEAVES:{const r=Math.random();return r<.06?[[APPLE,1]]:r<.12?[[STICK,1]]:r<.19?[[SAPLING,1]]:[]}
    case TALLGRASS:{const r=Math.random();return r<.3?[[SEEDS,1]]:r<.34?[[TOMATO,1]]:r<.38?[[CORN,1]]:[]}
    case FARMLAND:return[[DIRT,1]];
    case DOOR:case DOOR_TOP:return[[DOOR,1]];
    case DIAORE:return[[DIAMOND,1]];case HEL3:return[[MOONST,1+(Math.random()*2|0)]];case AMBO:return[[AMBER,1+(Math.random()*3|0)]];
    case SPAWNER:case BFIRE:return[];
    case RWART:return Math.random()<.12?[[RWART,1],[GLOWDUST,1]]:[[RWART,1]];
    case ICE:return[];
    case GLOW:return[[GLOWDUST,2+(Math.random()*3|0)]];
    case QORE:return[[QUARTZ,1]];
    case CAKE:return[];
    case COBWEB:return[[STRING,1]];
    case MELON:return[[MELONS,3+(Math.random()*5|0)]];
    case SNOW:return[[SNOWBALL,1+(Math.random()*3|0)],[DIRT,1]];
    case AMCLUSTER:return[[SHARD,2+(Math.random()*3|0)]];
    case MPL:case MPL+1:case MPL+2:{const r=Math.random();return r<.07?[[SAPLING,1]]:r<.16?[[STICK,1]]:[]}
    case PINKLEAF:return Math.random()<.1?[[STICK,1]]:[];
    case CHORE:return[[WIRE,4+(Math.random()*2|0)]];
    case WIRE_ON:return[[WIRE,1]];
    case LAMP_ON:return[[LAMP,1]];
    case SALTORE:return[[SALTP,1+(Math.random()*2|0)]];
    case EMORE:return[[EMERALD,1]];
    case VORE:return[[VSHD,1]];
    case VBLOOM:return[[VFRI,1+(Math.random()*2|0)]];
    case WHEAT3:return[[WHEATI,1],[SEEDS,1+(Math.random()*2|0)]];
    case WHEAT0:case WHEAT0+1:case WHEAT0+2:return[[SEEDS,1]];
    case TOMATO0+3:return[[TOMATO,2+(Math.random()*3|0)]];
    case TOMATO0:case TOMATO0+1:case TOMATO0+2:return[[TOMATO,1]];
    case CORN0+3:return[[CORN,2+(Math.random()*3|0)]];
    case CORN0:case CORN0+1:case CORN0+2:return[[CORN,1]];
    case CARROT0+3:return[[CARROT,2+(Math.random()*3|0)]];
    case CARROT0:case CARROT0+1:case CARROT0+2:return[[CARROT,1]];
    case POTATO0+3:return[[POTATO,2+(Math.random()*3|0)]];
    case POTATO0:case POTATO0+1:case POTATO0+2:return[[POTATO,1]];
    case PINE:return Math.random()<.08?[[STICK,1]]:[];
    default:return[[b,1]]}}
const XPORE={[COAL]:1,[DIAORE]:5,[AMBO]:3,[HEL3]:3,[EMORE]:5,[SPAWNER]:18,[QORE]:3},FORTUNE=new Set([COAL,DIAORE,AMBO,HEL3,EMORE,QORE,GLOW]);
function breakBlock(h){
  const key=MK(h.x,h.y,h.z);ST.mined++;if(cropRipe(h.b))ST.harvN=(ST.harvN||0)+1;if(h.b===WAYST)wayBroken(h.x,h.y,h.z);if(h.b===BEENEST)angerBees(h.x+.5,h.y,h.z+.5,16);if(h.b===CAMPFIRE)campBroken(key,h.x,h.y,h.z);if(h.b===JUKEBOX)jukeBroken(key,h.x,h.y,h.z);
  if(h.b===CANNON)cnBroken(key,h);if(h.b===KEYPAD)kypBroken(key,h);if(h.b===COUNTR)delete kycSt()[key];if(h.b===GIFTB&&!copGuest())gftDrop(key,h.x,h.y,h.z);if(h.b===AUTOC)acBroken(key);if(pwgIs(h.b))pwgBroken(key,h);if(h.b===STALL)stlBroken(key);if(h.b===CHEST||h.b===BARREL||h.b===DISP||h.b===TROUGH||h.b===AUTOC||h.b===MILLB||h.b===STALL){const c=chests.get(key);if(c){for(const s of c.s)if(s)spawnItem(s.id,s.n,h.x+.5,h.y+.5,h.z+.5,undefined,undefined,undefined,s.d,s.e);chests.delete(key);if(curChest===c)setUI(null)}}
  plants.delete(key);
  // 門是上下兩格，一起拆
  if(h.b===DOOR||h.b===DOOR_TOP){const oy=h.b===DOOR?h.y+1:h.y-1,ob=getBlock(h.x,oy,h.z);if(ob===DOOR||ob===DOOR_TOP)setBlock(h.x,oy,h.z,AIR);meta.delete(MK(h.x,Math.min(h.y,oy),h.z))}
  if(h.b===FURNACE||h.b===FURNACE_LIT){const f=furnaces.get(key);if(f){for(const s of f.s)if(s)spawnItem(s.id,s.n,h.x+.5,h.y+.5,h.z+.5);furnaces.delete(key);if(curFurn===f)setUI(null)}}
  if(h.b===BREW)dropBrew(key,h.x,h.y,h.z);
  decorSupport(h.x,h.y,h.z);
  meta.delete(key);
  batch(()=>{
  if(h.b===FPOT){const pm=meta.get(MK(h.x,h.y,h.z))|0;if(pm&&survival())spawnItem(pm,1,h.x+.5,h.y+.5,h.z+.5)}
  setBlock(h.x,h.y,h.z,AIR);burst(h.x,h.y,h.z,h.b===TORCH?LOG:h.b,isPlant(h.b)?4:14);snd('break');
  // 底下被挖掉時，上面的火把與植物會掉下來
  // 甘蔗：上面整串一起掉
  if(h.b===SCAFF)for(let yy=h.y+1;getBlock(h.x,yy,h.z)===SCAFF;yy++){setBlock(h.x,yy,h.z,AIR);if(survival())spawnItem(SCAFF,1,h.x+.5,yy+.3,h.z+.5)}
  if(h.b===PISTON){const[dx,dy,dz]=(FD[meta.get(MK(h.x,h.y,h.z))]||FD[5]).n;if(getBlock(h.x+dx,h.y+dy,h.z+dz)===PHEAD)setBlock(h.x+dx,h.y+dy,h.z+dz,AIR)}
  if(h.b===KELP){for(let yy=h.y+1;getBlock(h.x,yy,h.z)===KELP;yy++){setBlock(h.x,yy,h.z,WATER);if(survival())spawnItem(KELP,1,h.x+.5,yy+.3,h.z+.5)}if(getBlock(h.x,h.y+1,h.z)===WATER||getBlock(h.x,h.y,h.z+1)===WATER)setBlock(h.x,h.y,h.z,WATER)}
  if(h.b===BAMBOO)for(let yy=h.y+1;getBlock(h.x,yy,h.z)===BAMBOO;yy++){setBlock(h.x,yy,h.z,AIR);plants.delete(MK(h.x,yy,h.z));if(survival())spawnItem(BAMBOO,1,h.x+.5,yy+.3,h.z+.5)}
  if(h.b===CANE)for(let yy=h.y+1;getBlock(h.x,yy,h.z)===CANE;yy++){setBlock(h.x,yy,h.z,AIR);plants.delete(MK(h.x,yy,h.z));if(survival())spawnItem(CANE,1,h.x+.5,yy+.3,h.z+.5)}
  // 冰打破後變回水（底下有東西時）
  if(h.b===ICE&&silky(ICE)&&survival());else if(h.b===ICE&&SOLID[getBlock(h.x,h.y-1,h.z)]||h.b===ICE&&getBlock(h.x,h.y-1,h.z)===WATER)setBlock(h.x,h.y,h.z,WATER);
  const up=getBlock(h.x,h.y+1,h.z);
  checkFall(h.x,h.y+1,h.z);waterCheck(h.x,h.y,h.z);if(h.b===OBSIDIAN)breakPortalNear(h.x,h.y,h.z);
  if(up===DOOR){setBlock(h.x,h.y+1,h.z,AIR);setBlock(h.x,h.y+2,h.z,AIR);meta.delete(MK(h.x,h.y+1,h.z));if(survival())spawnItem(DOOR,1,h.x+.5,h.y+1.3,h.z+.5)}
  if(CIRC.has(h.b)||isWire(up)||SRC.has(up))setTimeout(()=>recompute(h.x,h.y,h.z),0);
  if(isPlant(up)){const k2=MK(h.x,h.y+1,h.z);plants.delete(k2);setBlock(h.x,h.y+1,h.z,AIR);if(survival())for(const[id,n]of(up===TORCH?[[TORCH,1]]:drops(up)))spawnItem(id,n,h.x+.5,h.y+1.3,h.z+.5)}});
  if(survival()){
    if(canHarvest(h.b)){const sk=silky(h.b),fo=!sk&&FORTUNE.has(h.b)?enchOf(inv[slot],'luck'):0;
      if(sk)achieve('silk');for(const[id,n]of sk?[[h.b,1]]:drops(h.b))spawnItem(id,n+(fo?Math.floor(Math.random()*(fo+1)):0)+(!sk&&(FORTUNE.has(h.b)&&Math.random()<tal('ore')*.08||cropRipe(h.b)&&Math.random()<tal('crop')*.15)?1:0),h.x+.5,h.y+.4,h.z+.5);
      if(XPORE[h.b]&&!sk)spawnXP(h.x+.5,h.y+.5,h.z+.5,XPORE[h.b]+Math.random()*2)}
    if(BL[h.b].hard>0&&toolOf(inv[slot]))wearTool();
    P.exh+=.005}}

/* 每幀呼叫：持續挖掘 */
const mine={active:false,x:0,y:0,z:0,prog:0,digT:0};let breaking=false,breakCool=0;
function stopMining(){if(mine.active){mine.active=false;setCrack(0,0,0,-1)}}
function tickMining(dt){
  breakCool=Math.max(0,breakCool-dt);
  attackCool=Math.max(0,attackCool-dt);
  if(ecoUp&&breaking){ecoLower();ecoLock=true}if(!breaking||ui||dead||ecoLock){stopMining();return}
  const h=inTower()?null:ray(reach()),m=mobRay(hitReach()),cr=cartRay(4);
  if(cr&&(!h||cr.t<h.t)&&(!m||cr.t<m.t)){stopMining();if(breakCool<=0){removeCart(cr.cart,true);snd('break');swing();breakCool=.3}return}
  if(m&&(!h||m.t<h.t)){stopMining();if(attackCool<=0)attackMob(m.mob);return}
  if(!h){stopMining();return}
  if(!mine.active||h.x!==mine.x||h.y!==mine.y||h.z!==mine.z){mine.active=true;mine.x=h.x;mine.y=h.y;mine.z=h.z;mine.prog=0;mine.digT=0}
  if(breakCool>0)return;
  const t=breakTime(h.b);if(t===Infinity){setCrack(0,0,0,-1);return}
  if(t<=.05){swing();breakBlock(h);mine.active=false;setCrack(0,0,0,-1);breakCool=survival()?.12:.22;return}
  mine.prog+=dt/t;mine.digT-=dt;
  if(mine.digT<=0){mine.digT=.25;snd('dig');burst(h.x,h.y,h.z,h.b,2);swing()}
  setCrack(h.x,h.y,h.z,Math.floor(mine.prog*8));
  if(mine.prog>=1){breakBlock(h);mine.active=false;setCrack(0,0,0,-1);breakCool=.15}}

/* 右鍵：使用工作台、吃東西、放置方塊 */
function useAction(){
  if(dead||vby&&vbyHit()||nmk&&nmkThrow()||ftbTap()||botTap())return;
  const h=ray(reach()),s=inv[slot];if(s&&s.id===EDWAND){useEditor();return}if(s&&s.id===ECAM){ecoUse();return}if(s&&s.id===GRAP){grpUse();return}if(s&&s.id===WGUN){wguTrig();return}if(s&&s.id===JIGB&&!(h&&TAPBLOCK.has(h.b)&&!sneaking())){jigUse();return}if(s&&s.id===PAVER){rodUse();return}if(s&&s.id===SGLB&&h&&sneaking()){sgbTake(h);return}if(s&&s.id===LSTR){sglUse(h);return}if(s&&s.id===STLAMP&&h&&!TAPBLOCK.has(h.b)&&slpPut(h))return;
  const mh=mobRay(4);
  if(mh&&(!h||mh.t<h.t)&&!(copGuest()&&mh.mob.type!=='villager')){const mb=mh.mob;
    if(s&&s.id===PWING){useWings(mb);return}
    if(s&&s.id===NAMETAG&&!mb.D.free){openNameTag(mb);return}
    if(mb.D.use&&mb.D.use(mb,s))return;
    if(mb.type==='villager'){openTrade(mb);return}if(mb.type==='mate'){useMate(mb,s);return}if(mb.tw){useBastion(mb);return}
    if(barter(mb,s))return;
    if(RIDE.has(mb.type)&&mb!==P.riding&&!mb.baby){if(s&&(useTack(mb,s)||feedHorse(mb,s)))return;mountHorse(mb);swing();return}
    if(mb.type==='cat'&&!mb.tame&&feedCat(mb,s))return;
    if(mb.type==='parrot'&&!mb.tame&&feedParrot(mb,s))return;
    if(mb.type==='squirrel'&&feedSquirrel(mb,s))return;
    if(mb.type==='seal'&&feedSeal(mb,s))return;
    if(mb.type==='monkey'&&feedMonkey(mb,s))return;
    if(mb.type==='wolf'&&!mb.tame&&s&&s.id===BONE){useSelected(1);swing();if(Math.random()<.34)tameWolf(mb);else burst(mb.p.x-.5,mb.p.y+.8,mb.p.z-.5,COBBLE,5,.6);return}
    if(mb.tame){if(!petUse(mb,s)){mb.sit=!mb.sit;mb.target=null;toast(petName(mb)+(mb.sit?'坐下了':'會跟著你走'))}swing();return}
    if(mb.type==='cow'&&milkCow(mb,s))return;
    if(mb.type==='moosh'&&s&&s.id===BOTTLE&&!(mb.baby>0)){useSelected(1);if(addItem(STEW,1)>0)spawnItem(STEW,1,P.p.x,P.p.y+1,P.p.z);refreshHUD();swing();snd('splash');achieve('moosh');return}
    if(s&&(BREED[mb.type]===s.id||BREED[mb.type]===FISH&&FISHY.has(s.id))){if(!mb.baby&&!(mb.loveCD>0)&&!(mb.love>0)){mb.love=30;useSelected(1);swing();burst(mb.p.x-.5,mb.p.y+mb.D.h,mb.p.z-.5,FLOWER_R,6,.8)}return}}
  const cr=cartRay(4);if(cr&&(!h||cr.t<h.t)){mountCart(cr.cart);return}
  if(s&&s.id===SHIELD){raiseShield();return}
  if(s&&s.id===SPYGLASS){if(sneaking()&&!(spyT>0))setUI('cst');else useSpy();return}
  if(s&&s.id===SNOWBALL){useSnowball();return}
  if(s&&s.id===BWAND){blowBubbles();return}
  if(s&&s.id===PLANE){throwPlane();return}
  if(s&&s.id===SKYLAN){releaseLantern();return}
  if(h&&h.b===WAYST&&!sneaking()){useWaystone(h);return}
  if(h&&h.b===ALCH&&!sneaking()){useAlchemy(h);return}
  if(s&&wandSpell(s.id)){if(h&&h.b===ARCANE){upgradeWand(h);return}if(sneaking()&&countItem(GRIM)>0){inscribeWand();return}castWand(s.id);return}
  if(s&&s.id===GRIM){useGrimoire();return}
  if(s&&s.id===BROOM){toggleBroom();return}
  if(s&&s.id===MDEGG){hatchDrake();return}
  if(s&&s.id===MPETAL){eatPetal();return}
  if(s&&s.id===STAMU){useAmulet();return}
  if(s&&s.id===RSCROLL){useRecall();return}
  if(s&&s.id===LPHYL){useLichCharm();return}
  if(s&&s.id===FBOTTLE){usePixie();return}
  if(s&&s.id===MSEED){if(h)plantMoon(h);return}
  if(s&&s.id===THBK){useAlbum();return}
  if(s&&s.id===GUMI){gumUse();return}
  if(s&&s.id===RVLVR){rvlUse();return}
  if(s&&s.id===LASSO){lasUse();return}
  if(s&&s.id===DYNM){dynUse();return}
  if(s&&s.id===KATNA){katUse();return}
  if(s&&s.id===SHURI){shuUse();return}
  if(s&&s.id===LASRG){gunUse();return}
  if(s&&s.id===CARPT){rugUse();return}
  if(s&&s.id===BOOMR){boomUse();return}
  if(!s&&h&&cdBite(h))return;
  if(s&&s.id===RKEY){useRealmKey();return}
  if(s&&s.id===MANASHARD){useManaShard();return}
  if(s&&s.id===MTOME){useManaTome();return}
  if(s&&s.id===SUMCRYST){summonColossus();return}
  if(s&&s.id===PEARL){usePearl();return}
  if(s&&s.id===WHISTLE){useWhistle();return}
  if(s&&s.id===WINDB){useWind();return}
  if(s&&s.id===POUCH){openBag(s);return}
  if(s&&s.id===SCYTHE&&h){useScythe(h);return}
  if(s&&s.id===XCOMP){useExplorer();return}
  if(s&&s.id===BPRINT&&!inTower()){useBlueprint();return}
  if(s&&s.id===TKEY&&!inTower()){arnOpen();swing();return}
  if(towerSolid(s)){toast('塔裡不能放東西');return}
  if(s&&s.id===TDCORE){twPlace(h);return}
  if(s&&s.id===RAIDS){useRaidScroll();return}
  if(s&&s.id===SEYE){useEye(h);return}
  if(s&&s.id===EGG){useEgg();return}
  if(s&&s.id===MILK){drinkMilk();return}
  if(h&&h.b===BEENEST&&useNest(h,s))return;
  if(h&&h.b===JUKEBOX&&useJuke(h,s))return;
  if(cgoR){cgoTake();return}if(h&&h.b===CAMPFIRE&&s&&s.id===MARSH){cgoRoast(h);return}
  if(h&&h.b===CAMPFIRE&&s&&s.id!==CAMPFIRE&&useCamp(h,s))return;
  if(s&&s.id===MAP){readMap();swing();return}
  if(s&&s.id===ROCKET){if(useRocket(h))swing();return}
  if(s&&(furnK(s.id)>=0||s.id===SIGN||s.id===PAINTING||s.id===FRAME||s.id===STAND||s.id===SCARE||(s.id>=BANNER&&s.id<BANNER+6))){if(h&&placeDecor(h,s.id)){useSelected(1);swing();snd('place')}return}
  if(s&&s.id===BALLOON){if(h&&placeBalloonAt(h)){useSelected(1);swing();snd('place');toast('坐進籃子：跳躍上升、蹲下下降，落地後蹲下離開')}return}
  if(s&&s.id===SLED){if(h&&placeSledAt(h)){useSelected(1);swing();snd('place');toast('坐上雪橇：在雪地或冰上按前進，下坡會越滑越快')}return}
  if(s&&s.id===BOAT){if(h&&placeBoatAt(h)){useSelected(1);swing();snd('place')}return}
  if(s&&(s.id===LOCO||s.id===WAGON)){trnPlace(h,s.id);return}
  if(s&&s.id===CART){if(h&&isRail(h.b)){spawnCart(h.x,h.y,h.z);useSelected(1);swing();snd('place')}return}
  if(h&&h.b===COOKPOT&&!sneaking()){openCook(h);swing();return}
  if(h&&h.b===TOWNB&&!sneaking()){useTown(h);swing();return}
  if(h&&h.b===DEPOT&&!sneaking()){useDepot(h);swing();return}
  if(h&&h.b===STALL&&!sneaking()){useStall(h);swing();return}
  if(h&&h.b===AUTOC&&!sneaking()){useAutoc(h);swing();return}
  if(h&&h.b===MUSEB&&!sneaking()){useMuseum();swing();return}
  if(h&&h.b===CRAFT){openInv(3);return}
  if(h&&h.b===ENCHANT){curEnch=true;enchPos=[h.x,h.y,h.z];openInv(2);$('#invtitle').textContent='附魔台';return}
  if(h&&(h.b===FURNACE||h.b===FURNACE_LIT)){openInv(2,MK(h.x,h.y,h.z));return}
  if(h&&h.b===CHEST&&tryMimic(h))return;
  if(h&&(h.b===CHEST||h.b===BARREL||h.b===DISP||h.b===TROUGH)){openInv(2,null,MK(h.x,h.y,h.z));if(h.b===BARREL)achieve('barrel');return}
  if(h&&h.b===VCHEST){openInv(2,null,'void');$('#invtitle').textContent='虛空箱（所有虛空箱共用）';snd('portal');glowBurst(h.x+.5,h.y+1,h.z+.5,0x60f0d0,6,.6);achieve('vchest');return}
  if(h&&h.b===TRAPD&&!(keys.ShiftLeft||keys.ShiftRight)){const k=MK(h.x,h.y,h.z),m=(meta.get(k)|0)^4;meta.set(k,m);setBlock(h.x,h.y,h.z,TRAPD);snd(m&4?'place':'dig');swing();return}
  if(h&&(h.b===DOOR||h.b===DOOR_TOP)){/* 開關門 */
    if(kypGuard(h.x,h.b===DOOR?h.y:h.y-1,h.z)){toast('這扇門要在旁邊的密碼盤輸入密碼');if(ac)try{noiseHit(.06,500,.12,3)}catch(e){}swing();return}
    const by=h.b===DOOR?h.y:h.y-1,k=MK(h.x,by,h.z),m=(meta.get(k)|0)^4;meta.set(k,m);
    batch(()=>{setBlock(h.x,by,h.z,DOOR);setBlock(h.x,by+1,h.z,DOOR_TOP)});snd(m&4?'place':'dig');swing();return}
  // 鐵桶：舀水／倒水
  // 空島世界：空桶可以把黑曜石收回成岩漿，免得唯一的一桶岩漿用掉就沒了
  if(s&&s.id===BUCKET&&inSky()&&h&&h.b===OBSIDIAN){setBlock(h.x,h.y,h.z,AIR);waterCheck(h.x,h.y,h.z);swapHeld(LBUCKET);snd('fizz');swing();return true}
  if(s&&s.id===BUCKET){const hw=ray(reach(),true);if(hw&&isLiq(hw.b)){const full=hw.b===LAVA?LBUCKET:WBUCKET;setBlock(hw.x,hw.y,hw.z,AIR);flowDist.delete(MK(hw.x,hw.y,hw.z));waterCheck(hw.x,hw.y,hw.z);
      if(survival()){if(s.n>1){s.n--;if(addItem(full,1)>0)spawnItem(full,1,P.p.x,P.p.y+1,P.p.z)}else inv[slot]={id:full,n:1}}snd(full===LBUCKET?'fizz':'splash');swing();refreshHUD()}return}
  if(s&&(s.id===WBUCKET||s.id===LBUCKET)){if(!h)return;let x=h.x+h.n[0],y=h.y+h.n[1],z=h.z+h.n[2];if(isPlant(h.b)&&h.b!==TORCH){x=h.x;y=h.y;z=h.z}
    const t=getBlock(x,y,z);if(t!==AIR&&!isPlant(t))return;if(isPlant(t))plants.delete(MK(x,y,z));
    pourLiquid(x,y,z,s.id===LBUCKET?LAVA:WATER);if(survival())inv[slot]={id:BUCKET,n:1};snd('splash');swing();refreshHUD();return}
  if(h&&h.b===BED){sleepIn(h.x,h.y,h.z);return}
  if(h&&h.b===BELL){ringBell(h);return}
  if(h&&h.b===GRIND&&!(keys.ShiftLeft||keys.ShiftRight)){useGrind(h);return}
  if(h&&h.b===ANVIL&&!(keys.ShiftLeft||keys.ShiftRight)){useAnvil(h);return}
  if(h&&h.b===SCAFF&&s&&s.id===SCAFF){let y=h.y;while(getBlock(h.x,y+1,h.z)===SCAFF)y++;if(y+1<H&&getBlock(h.x,y+1,h.z)===AIR){setBlock(h.x,y+1,h.z,SCAFF);if(survival())useSelected(1);snd('place');swing()}return}
  if(h&&isFruit(h.b)){pickFruit(h);return}
  if(s&&s.id>=FSAP&&s.id<FSAP+4){if(h)plantFruit(h,s.id-FSAP);return}
  if(h&&h.b===BUSH_R){pickBerries(h);return}
  if(s&&s.id===BERRY&&(keys.ShiftLeft||keys.ShiftRight)&&plantBerry(h))return;
  if(h&&h.b>=CANDLE&&h.b<CANDLE+3&&s&&s.id===CANDLE&&!(keys.ShiftLeft||keys.ShiftRight)){setBlock(h.x,h.y,h.z,h.b+1);useSelected(1);swing();snd('place');if(h.b+1===CANDLE+3)achieve('candle');return}
  if(h&&h.b>=CU0&&h.b<=CU3&&s&&!(keys.ShiftLeft||keys.ShiftRight)&&useCopper(h,s))return;
  if(h&&h.b===SUSSAND&&s&&s.id===BRUSH){useBrush(h);return}
  if(h&&h.b===FPOT&&!(keys.ShiftLeft||keys.ShiftRight)&&usePot(h,s))return;
  if(h&&h.b===COMPOSTER&&!(keys.ShiftLeft||keys.ShiftRight)&&useCompost(h,s))return;
  if(h&&h.b===BEACON&&!(keys.ShiftLeft||keys.ShiftRight)){useBeacon(h);return}
  if(h&&h.b===CAKE&&!(keys.ShiftLeft||keys.ShiftRight)){eatCake(h);return}
  if(h&&h.b===BREW){useBrew(h,s);return}
  if(s&&s.id===BOTTLE&&catchFirefly())return;
  if(s&&s.id===BOTTLE&&h&&h.b===MAPLE){tapMaple(h);return}
  if(s&&s.id===BOTTLE){const hw=ray(reach(),true);if(hw&&hw.b===WATER){swing();snd('splash');if(survival()){useSelected(1);if(addItem(WBOTTLE,1)>0)spawnItem(WBOTTLE,1,P.p.x,P.p.y+1,P.p.z);refreshHUD()}else{inv[slot]={id:WBOTTLE,n:1};refreshHUD()}}return}
  if(s&&POTIONS[s.id]){drink(s);swing();return}
  if(h&&h.b===CAUL&&useCauldron(h))return;
  if(h&&h.b===FOUNTAIN&&useWell(h))return;
  if(h&&h.b>=RWOOL&&h.b<RWOOL+5&&openGift(h))return;
  if(h&&h.b===NOTE&&!(keys.ShiftLeft||keys.ShiftRight)&&useNote(h))return;
  if(h&&h.b===DAYSEN){toggleDaySensor(h.x,h.y,h.z);return}
  if(h&&isPark(h.b)){pkBoard(MK(h.x,h.y,h.z),-1);swing();return}
  if(h&&h.b===SOCG&&!sneaking()){ftbUse(h);swing();return}if(h&&(h.b===HURD||h.b===HJUD)&&!sneaking()&&!(h.b===HURD&&s&&s.id===HURD)){hjpUse(h);swing();return}if(h&&(h.b===KLNW||h.b===VASE&&!(s&&s.id===VASE))&&!sneaking()){clwUse(h);swing();return}if(h&&h.b===DMNO&&!(s&&s.id===DMNO)){dmnUse(h,s);swing();return}if(h&&(h.b===BRZ0||h.b===BRZ1)&&!sneaking()){brzUse(h);return}if(h&&h.b===LOOM&&!sneaking()){setUI('wvn');swing();return}if(h&&h.b===WRUG&&sneaking()&&(!s||s.id===WRUG)){wvnCopy(h);swing();return}if(h&&h.b===TCAP&&!sneaking()){tcpUse(h);swing();return}if(h&&h.b===ZPST&&(!sneaking()||!s)){zplUse(h);swing();return}if(h&&h.b===PSTG&&!sneaking()){pssUse();swing();return}if(h&&h.b===GBHS&&!sneaking()){gbhUse(h);swing();return}if(h&&nmkIs(h.b)&&!sneaking()){nmkUse(h);swing();return}if(h&&h.b===VNET&&!sneaking()){vbyUse(h);swing();return}if(h&&h.b===TENT&&!sneaking()){cgoUse(h);swing();return}if(h&&h.b===WSLD&&(!sneaking()||s&&s.id===WSLD)){wslUse(h);swing();return}if(h&&h.b===AUCT&&!sneaking()){aucUse();swing();return}if(h&&h.b===HOOP&&!sneaking()){bkbUse(h);swing();return}if(s&&s.id===BBALL){toast(bkbM.size?'按住蓄力，指針到綠色區再放開':'附近沒有籃球架，按住再放開可以隨便丟');return}if(s&&s.id===FOOTB){ftbThrow();return}if(s&&s.id===BOWL){bwlThrow();return}if(h&&h.b===PINSET&&!sneaking()){bwlUse(h);return}if(h&&h.b===FWBOX&&!sneaking()){fwkUse(h);swing();return}if(h&&pwgIs(h.b)&&!sneaking()){pwgUse(h);swing();return}if(h&&h.b===MILLB&&!sneaking()){milUse(h);return}if(h&&h.b===DTAB&&!sneaking()){dinServe(h);return}if(h&&h.b===DSIGN&&!sneaking()){dinUse(h);swing();return}if(h&&h.b===PZOVEN&&!sneaking()){pzaUse(h);swing();return}if(h&&h.b===ARCAB&&!sneaking()){arcUse();swing();return}if(h&&h.b===GASHA&&!sneaking()){gshUse(h);swing();return}if(h&&h.b===DOLL&&!(sneaking()&&s&&isBlock(s.id))){dolUse(h);swing();return}
  if(s&&s.id===GCLUB){glfUse(h);return}if(h&&h.b===GTEE&&!(s&&isBlock(s.id))){toast('拿高爾夫球桿對發球台使用，就能開始');return}
  if(h&&h.b===BGTAB){bgmOpen();swing();return}
  if(h&&(h.b===KEYPAD||h.b===COUNTR)&&!sneaking()){kypUse(h);swing();return}if(h&&h.b===STARPJ&&!sneaking()){csjUse(h);swing();return}if(h&&h.b===GIFTB&&!sneaking()){gftUse(h,s);swing();return}if(h&&(h.b===STOCK||h.b===STOCKF)){sckUse(h);swing();return}
  if(h&&h.b===CANNON&&!(sneaking()&&s&&isBlock(s.id)&&s.id!==TNT)){if(copGuest()){toast('大砲只有開房間的人能操作');return}cnUse(h,s);swing();return}
  if(s&&s.id===RCTL){rdUse();return}if(h&&(h.b===RDTX||h.b===RDRX)&&!sneaking()){rdTurn(h);return}
  if(h&&h.b===GTR){turnGate(h);return}
  if(h&&h.b===LEVER){const on=!((meta.get(MK(h.x,h.y,h.z))|0)&1);setSrc(h.x,h.y,h.z,on);snd('click');swing();return}
  if(h&&h.b===BUTTON){pressButton(h.x,h.y,h.z);swing();return}
  if(h&&BL[h.b].shape==='gate'){const k=MK(h.x,h.y,h.z),m=(meta.get(k)|0)^2;meta.set(k,m);setBlock(h.x,h.y,h.z,h.b);snd(m&2?'dig':'place');swing();return}
  // 鋤頭：把草地／泥土翻成耕地
  if(h&&s&&IT[s.id]&&IT[s.id].art==='hoe'&&(h.b===GRASS||h.b===DIRT)&&(getBlock(h.x,h.y+1,h.z)===AIR||getBlock(h.x,h.y+1,h.z)===TALLGRASS)){
    batch(()=>{setBlock(h.x,h.y+1,h.z,AIR);setBlock(h.x,h.y,h.z,FARMLAND)});snd('dig');swing();if(survival())wearTool();return}
  // 種子：種在耕地上
  if(h&&s&&PLANTS_AS[s.id]&&h.b===FARMLAND&&getBlock(h.x,h.y+1,h.z)===AIR){setBlock(h.x,h.y+1,h.z,PLANTS_AS[s.id]);plants.set(MK(h.x,h.y+1,h.z),1);snd('place');swing();useSelected(1);return}
  if(h&&s&&s.id===SEEDS){if(h.b===FARMLAND&&getBlock(h.x,h.y+1,h.z)===AIR){setBlock(h.x,h.y+1,h.z,WHEAT0);plants.set(MK(h.x,h.y+1,h.z),1);snd('place');swing();useSelected(1)}return}
  if(s&&s.id===FIRE&&h&&h.b===TNT){swing();igniteTNT(h.x,h.y,h.z);if(survival())wearTool();return}
  if(s&&s.id===BONEMEAL){if(h&&boneMeal(h)){useSelected(1);swing()}return}
  if(s&&s.id===FIRE){if(h){swing();if(lightPortal(h)){achieve('portal');if(survival())wearTool()}else{snd('fire');burst(h.x+h.n[0],h.y+h.n[1],h.z+h.n[2],FURNACE_LIT,6,.6)}}return}
  if(s&&s.id===BOW){fireBow();return}
  if(s&&s.id===XBOW){fireXbow();return}if(s&&s.id===QBLOW){fireBlow();return}
  if(s&&s.id===TRIDENT){throwTrident();return}
  if(s&&s.id===KHEART){useHeart();return}
  if(s&&s.id===AIRPL){if(h&&placePlnAt(h)){useSelected(1);swing();snd('place')}return}
  if(s&&s.id===BUGGY){if(h&&placeBgyAt(h)){useSelected(1);swing();snd('place')}return}
  if(s&&s.id===DRILL){if(h&&placeDrillAt(h)){useSelected(1);swing();snd('place')}return}
  if(s&&s.id===SUB){if(h&&placeSubAt(h)){useSelected(1);swing();snd('splash')}return}
  if(s&&s.id===EHORN){useEchoHorn();return}
  if(s&&s.id===RFLAG){useRaceFlag();return}
  if(s&&s.id===DLVB){dlvUse();return}if(s&&s.id===MAGN){detUse();return}if(s&&s.id===ROBOT&&h&&!(TAPBLOCK.has(h.b)&&!sneaking())){botPlaceItem(h);return}
  if(s&&s.id===GHORN){useHorn();return}
  if(s&&s.id===REDENV){openRedEnv();return}
  if(s&&s.id===BOUNTY){if(survival())setUI('bnt');else toast('懸賞要在生存模式才能接');return}
  if(s&&s.id===DIARY){diaOpen(dia().n);return}
  if(s&&s.id===BOTTLEMSG){readBottle();return}
  if(s&&s.id===CLAW){useClaw();return}
  if(s&&s.id===FROD){if(bob)reelIn();else castRod();return}
  if(s&&IT[s.id]&&IT[s.id].armor&&survival()){const k=IT[s.id].armor.slot,old=armor[k];armor[k]=s;inv[slot]=old;snd('tool');statsKey='';refreshHUD();return}
  if(s&&IT[s.id]&&IT[s.id].food){if(eat(s)){useSelected(1);swing()}return}
  if(!h||!s||!isBlock(s.id))return;
  let x=h.x+h.n[0],y=h.y+h.n[1],z=h.z+h.n[2];
  /* 兩個同種台階合成整塊：疊在空著的那一半，或從旁邊放進同一格 */
  if(SLAB_FULL[s.id]){const up=meta.get(MK(h.x,h.y,h.z))&8,own=h.b===s.id&&(h.n[1]===(up?-1:1)||h.n[1]===0&&(up?h.hy<.5:h.hy>.5));if(own){x=h.x;y=h.y;z=h.z}if(own||getBlock(x,y,z)===s.id){if(x<P.p.x+.3&&x+1>P.p.x-.3&&y<P.p.y+1.8&&y+1>P.p.y+.01&&z<P.p.z+.3&&z+1>P.p.z-.3&&!(own&&!up&&P.p.y>=y+.5))return;meta.delete(MK(x,y,z));setBlock(x,y,z,SLAB_FULL[s.id]);if(own&&!up&&Math.floor(P.p.x)===x&&Math.floor(P.p.z)===z)unstick();snd('place');useSelected(1);swing();return}}
if(h.b===TALLGRASS){x=h.x;y=h.y;z=h.z}
  const t=getBlock(x,y,z),p=P.p;
  if(t!==AIR&&!isLiq(t)&&t!==TALLGRASS)return;if(isLiq(t))flowDist.delete(MK(x,y,z));
  if(s.id===ANVIL&&Math.abs(Math.sin(P.yaw))>Math.SQRT1_2)meta.set(MK(x,y,z),1);
  if(s.id===BEACON)setTimeout(()=>{if(getBlock(x,y,z)===BEACON){addBeacon(x,y,z,0);const b=beacons.get(MK(x,y,z));b.lv=beaconLevel(x,y,z);toast(b.lv?'信標亮起來了！右鍵切換效果':'信標要放在 3×3 鐵塊上才會亮')}},0);
  if(s.id===LANTERN&&(h.n[1]===-1||getBlock(x,y+1,z)===CHAIN))meta.set(MK(x,y,z),1);
  if(s.id>=CARPET&&s.id<CARPET+6){const bl=getBlock(x,y-1,z);if(bl===AIR||bl===WATER||(BL[bl].shape&&BL[bl].shape!=='slab'&&BL[bl].shape!=='stair')){toast('地毯要鋪在方塊上面');return}}
  if(s.id===GRIND){const fx=Math.sin(P.yaw),fz=Math.cos(P.yaw);meta.set(MK(x,y,z),Math.abs(fx)>Math.abs(fz)?1:0)}
  if(s.id===TRAPD){meta.set(MK(x,y,z),((Math.round(P.yaw/(Math.PI/2))%4+4)%4)|(h.n[1]===-1||(h.n[1]===0&&(h.hy!=null?h.hy>.5:false))?8:0))}
  if(s.id===LADDER||s.id===STOCK||s.id===KEYPAD){if(h.n[1]!==0)return;meta.set(MK(x,y,z),h.n[0]===1?3:h.n[0]===-1?1:h.n[2]===1?0:2)}
  if(s.id===DOOR){/* 門要兩格高、底下要有實心方塊 */
    if(getBlock(x,y+1,z)!==AIR||!SOLID[getBlock(x,y-1,z)])return;
    const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),sd=Math.abs(fz)>Math.abs(fx)?(fz<0?0:2):(fx>0?1:3);meta.set(MK(x,y,z),sd);
    let ok=false;batch(()=>{ok=setBlock(x,y,z,DOOR);if(ok)setBlock(x,y+1,z,DOOR_TOP)});if(ok){snd('place');useSelected(1);swing()}return}
  if(s.id===LILY&&getBlock(x,y-1,z)!==WATER)return;
  if(s.id===MSAPL&&![GRASS,DIRT,MGRASS].includes(getBlock(x,y-1,z)))return;
  const FLW=[SAPLING,TALLGRASS,FLOWER_R,FLOWER_Y,FLOWER_B];
  if((FLW.includes(s.id)||isWFlower(s.id))&&getBlock(x,y-1,z)!==GRASS&&getBlock(x,y-1,z)!==DIRT)return;
  if((s.id===MUSH_R||s.id===MUSH_B||isRail(s.id))&&!SOLID[getBlock(x,y-1,z)])return;
  if(s.id===CANE){const bl=getBlock(x,y-1,z);if(bl!==CANE){if(bl!==GRASS&&bl!==DIRT&&bl!==SAND)return;
    let wet=false;for(const[ax,az]of[[1,0],[-1,0],[0,1],[0,-1]])if(getBlock(x+ax,y-1,z+az)===WATER)wet=true;if(!wet){toast('甘蔗要種在水邊');return}}}
  if(s.id===VINE&&h.n[1]!==0&&getBlock(x,y+1,z)!==VINE)return;
  if(s.id===VINE&&h.n[1]===1)return;
  if(s.id===KELP){const bl=getBlock(x,y-1,z);if(getBlock(x,y,z)!==WATER||bl===WATER||bl===AIR){toast('海帶要種在水底');return}}
  if(s.id===BAMBOO){const bl=getBlock(x,y-1,z);if(bl!==BAMBOO&&bl!==GRASS&&bl!==DIRT&&bl!==SAND)return}
  if(isPlant(getBlock(x,y-1,z))&&!(s.id===CANE&&getBlock(x,y-1,z)===CANE))return;
  if(SOLID[s.id]&&x<p.x+.3&&x+1>p.x-.3&&y<p.y+1.8&&y+1>p.y&&z<p.z+.3&&z+1>p.z-.3)return;
  if(s.id===TORCH&&!SOLID[getBlock(x,y-1,z)]&&h.n[1]!==0)return;
  {const sm=shapeMeta(s.id,h);if(sm!=null)meta.set(MK(x,y,z),sm)}
  if(BL[s.id].front!=null){const fx=Math.sin(P.yaw),fz=Math.cos(P.yaw);meta.set(MK(x,y,z),Math.abs(fx)>Math.abs(fz)?(fx>0?1:0):(fz>0?5:4))}
  if(s.id===DMNO&&!SOLID[getBlock(x,y-1,z)]){toast('骨牌要排在平的地方');return}if(s.id===ZPST&&!zplRoom(x,y,z)){toast('滑索柱有三格高，上面要留空間');return}if(s.id===HURD&&!hjpRoom(x,y,z)){toast('跳欄有三格寬，左右要留空位');return}if(nmkIs(s.id)&&!nmkRoom(x,y,z)){toast('攤位有三格寬、三格高，這裡放不下');return}
  if(s.id===TENT&&!cgoRoom(x,y,z)){toast('帳篷要放在三格見方的平地上');return}
  if(isPark(s.id)&&!pkRoom(s.id,x,y,z,meta.get(MK(x,y,z))|0)){toast('放不下，要 '+PKSIZE[s.id-PKW]+' 的空地');return}
  if((s.id===WIRE||s.id===LEVER||isGate(s.id)||s.id===BUTTON||s.id===PLATE||s.id===RUNE_F||s.id===RUNE_I||s.id===RUNE_L)&&!SOLID[getBlock(x,y-1,z)])return;
  if(s.id===SPONGE&&setBlock(x,y,z,SPONGE)){ST.placed++;snd('place');useSelected(1);swing();soakSponge(x,y,z);return}
  if(setBlock(x,y,z,rodPlace(s.id))){ST.placed++;if(checkGolem(x,y,z,s.id)||checkSnowman(x,y,z,s.id)||checkCGolem(x,y,z,s.id)){useSelected(1);swing();return}snd('place');useSelected(1);swing();if(FLOWERS.has(s.id))plants.set(MK(x,y,z),1);{const L=rcL[s.id];if(L&&!L.some(q=>q[0]===x&&q[1]===y&&q[2]===z))L.push([x,y,z])}if(s.id===DMNO)dmnPlaced(x,y,z);if(s.id===WRUG)wvnPlaced(x,y,z);if(s.id===VASE){meta.set(MK(x,y,z),clwOk(clwSt().l)?clwSt().l:CLWDEF);setBlock(x,y,z,VASE);clwTk=0}if(s.id===RDRX){rdRx.add(MK(x,y,z));rdDirty=true}if(s.id===DAYSEN)addDaySensor(x,y,z);if(s.id===BELT)rcScan=0;if(s.id===OBSV){const k=MK(x,y,z);meta.set(k,(meta.get(k)|0)^1);setBlock(x,y,z,OBSV)}if(s.id===CAUL)addCauldron(x,y,z);if(CIRC.has(s.id))recompute(x,y,z);if(s.id===SAPLING||s.id===CANE||s.id===BAMBOO||s.id===VINE||s.id===MSAPL)plants.set(MK(x,y,z),1);if(s.id===SAND)checkFall(x,y,z)}}
function pickBlock(){
  if(survival())return;const h=ray(reach());if(!h||h.b===BEDROCK)return;
  const j=inv.findIndex((s,i)=>i<9&&s&&s.id===h.b);if(j>=0)slot=j;else inv[slot]=mkStack(h.b,64);refreshHUD();showLabel()}
function dropSelected(all){
  const s=inv[slot];if(!s)return;const n=all?s.n:1;camera.getWorldDirection(rdir);
  const e=spawnItem(s.id,n,P.p.x+rdir.x*.4,P.p.y+1.4,P.p.z+rdir.z*.4,rdir.x*6,rdir.y*6+2,rdir.z*6,s.d,s.e);if(e)e.thrown=true;
  s.n-=n;if(s.n<=0)inv[slot]=null;refreshHUD()}
