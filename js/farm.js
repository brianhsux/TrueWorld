'use strict';
/* 作物：小麥、胡蘿蔔、馬鈴薯、番茄、玉米，各四個生長階段 */
const CROPS=[WHEAT0,CARROT0,POTATO0,TOMATO0,CORN0];
/* 這種作物的第一階段；不是作物回傳 0 */
const cropBase=b=>{for(const c of CROPS)if(b>=c&&b<=c+3)return c;return 0};
const isCrop=b=>cropBase(b)>0,cropRipe=b=>{const c=cropBase(b);return c>0&&b===c+3};
/* 直接拿果實種的作物 */
const PLANTS_AS={[CARROT]:CARROT0,[POTATO]:POTATO0,[TOMATO]:TOMATO0,[CORN]:CORN0};
/* 箱子、作物與樹苗生長、睡覺 */
const chests=new Map(),plants=new Map();
function getChest(key){let c=chests.get(key);if(!c){c={s:new Array(27).fill(null)};chests.set(key,c);if(lootKeys.has(key)){fillLoot(c);achieve('dungeon')}else if(fortKeys.has(key))fillFortLoot(c);else if(templeKeys.has(key))fillTemple(c);else if(shipKeys.has(key))fillShip(c);else if(skyKeys.has(key))fillSky(c);else if(ruinKeys.has(key))fillRuin(c);else if(treeKeys.has(key))fillTree(c);else if(iglooKeys.has(key))fillIgloo(c);else if(postKeys.has(key))fillPost(c);else if(lhKeys.has(key))fillLH(c);else if(typeof vaultKeys!=='undefined'&&vaultKeys.has(key))fillVault(c);else if(typeof cityKeys!=='undefined'&&cityKeys.has(key))fillCity(c);else if(typeof arcKeys!=='undefined'&&arcKeys.has(key))fillArc(c);else if(typeof libKeys!=='undefined'&&libKeys.has(key))fillLib(c);else if(hutKeys.has(key))fillHut(c);else if(wmKeys.has(key))fillWM(c);else if(stKeys.has(key))fillStatue(c);else if(treasureKeys.has(key)){fillTreasure(c);const[x,,z]=key.split(',').map(Number);treasureFound.add(K(x>>4,z>>4));if(P.treasure&&P.treasure[2]===K(x>>4,z>>4))P.treasure=null}}return c}

/* 樹苗長成樹（一次重建） */
function growTree(x,y,z){
  const th=4+(Math.random()*3|0);for(let k=1;k<=th+1;k++){const b=getBlock(x,y+k,z);if(k>0&&b!==AIR&&!isPlant(b)&&b!==LEAVES)return false}
  const bio=column(x,z).bio,mp=bio==='plains'&&meadow(x,z)==='maple',tl=mp?MAPLE:treeLog(bio,x,z),lf=mp?mapleLeaf(x,z):bio==='taiga'?PINE:bio==='cherry'?PINKLEAF:LEAVES;batch(()=>{setBlock(x,y,z,tl);for(let k=1;k<th;k++)setBlock(x,y+k,z,tl);
    for(let dy=th-3;dy<=th;dy++){const rad=dy>=th-1?1:2;
      for(let dz=-rad;dz<=rad;dz++)for(let dx=-rad;dx<=rad;dx++){
        if(rad===2&&Math.abs(dx)===2&&Math.abs(dz)===2&&Math.random()<.6)continue;
        if(dy===th&&Math.abs(dx)+Math.abs(dz)>1)continue;
        const yy=y+dy,b=getBlock(x+dx,yy,z+dz);if(b===AIR||isPlant(b)&&b!==TORCH)setBlock(x+dx,yy,z+dz,lf)}}});
  burst(x,y+2,z,LEAVES,18,2);return true}

/* 每秒檢查已種下的作物與樹苗 */
let plantT=0;
function tickPlants(dt){
  plantT-=dt;if(plantT>0)return;plantT=1;
  for(const[key,t]of plants){const[x,y,z]=key.split(',').map(Number);
    if(!chunks.has(K(x>>4,z>>4)))continue;const b=getBlock(x,y,z);
    if(b>=MOON0&&b<=MOON2){growMoon(key,x,y,z,b);continue}
    if(b===CANE){let n=1;while(getBlock(x,y-n,z)===CANE)n++;
      if(n>=3||getBlock(x,y+1,z)!==AIR){plants.delete(key);continue}
      if(Math.random()<(1+rainAmt)/40){setBlock(x,y+1,z,CANE);plants.delete(key);plants.set(MK(x,y+1,z),1)}continue}
    if(b===BUSH){if(Math.random()<1/45){setBlock(x,y,z,BUSH_R);plants.delete(key)}continue}
    if(b===VINE){let n=1;while(getBlock(x,y+n,z)===VINE)n++;
      if(n>=10||getBlock(x,y-1,z)!==AIR){plants.delete(key);continue}
      if(Math.random()<1/30){setBlock(x,y-1,z,VINE);plants.delete(key);plants.set(MK(x,y-1,z),1)}continue}
    if(b===BAMBOO){let n=1;while(getBlock(x,y-n,z)===BAMBOO)n++;
      if(n>=12||getBlock(x,y+1,z)!==AIR){plants.delete(key);continue}
      if(Math.random()<1/10){setBlock(x,y+1,z,BAMBOO);plants.delete(key);plants.set(MK(x,y+1,z),1)}continue}
    if(b===SAPLING){if(Math.random()<1/70)if(growTree(x,y,z))plants.delete(key);continue}
    if(b===MSAPL){if(Math.random()<(inMagic(x)?1/35:1/60))if(growCrystalTree(x,y,z))plants.delete(key);continue}
    if(FLOWERS.has(b)){brdTick(x,y,z);continue}
    if(isCrop(b)&&!cropRipe(b)){if(getBlock(x,y-1,z)!==FARMLAND){plants.delete(key);continue}if(cropGrows(x,y,z))setBlock(x,y,z,b+1);continue}
    plants.delete(key)}}

/* 睡覺：晚上躺床會跳到早上，並設定重生點 */
function sleepIn(x,y,z,tent){if(bloodMoon){toast('血月下根本睡不著…');return}
  if(!tent)P.spawn=[x+.5,y+1,z+.5];dirtySave=true;
  if(!survival()){toast(tent?'躺在帳篷裡看星星真舒服':'重生點已設定在床邊');return}
  if(daylight>.35){toast(tent?'天還亮著，晚上再睡吧':'只能在晚上睡覺。重生點已設定在床邊');return}
  ST.lastSleep=ST.days||0;
  if(mobs.some(m=>m.D.hostile&&!m.dead&&m.p.distanceTo(P.p)<9)){toast('附近有怪物，現在不能睡！');return}
  const f=$('#sleep');f.style.opacity=1;ui='sleep';
  setTimeout(()=>{time=.02;for(const m of [...mobs])if(m.D.hostile)removeMob(m);f.style.opacity=0;if(ui!=='sleep')return;ui=null;toast(tent?'早安！在野外睡了一覺':'早安！重生點已設定在床邊');achieve('sleep');if(tent)cgoWake(x,y,z);dirtySave=true;sckMorning(x,y,z)},1500)}
