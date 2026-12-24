'use strict';
/* 手機遊玩操作：點一下該做什麼（放置、使用或攻擊）、按住鎬子按鈕挖掘並轉向、快捷欄左右滑動換物品，
   以及「智慧操作」開關。畫面手勢本身在 input.js */
let smartTouch=localStorage.getItem('smarttouch')!=='0',digId=null,digX=0,digY=0,barId=null;
document.body.classList.toggle('smart',smartTouch);
/* 按住時應該連續使用、而不是挖方塊的道具 */
function holdUses(){const s=inv[slot];return!!s&&(!!wandSpell(s.id)||[BOW,XBOW,QBLOW,TRIDENT,SNOWBALL,WGUN,SHIELD,BWAND].includes(s.id))}
/* 拿著這些東西時，點怪物或動物仍然是「使用」 */
function tapUses(s){const I=IT[s.id];return holdUses()||!!POTIONS[s.id]||!!(I&&I.food)||[DLVB,MAGN,LSTR,STLAMP,BOWL,FOOTB,BBALL,JIGB,PAVER,GRAP,RCTL,ECAM,GCLUB,BUCKET,BOTTLE,PEARL,EGG,MILK,FROD,SEEDS,WHEATI,SLIMEBALL,BONE,NAMETAG,PWING,SPYGLASS,ROCKET,FIRE,EDWAND,TDCORE].includes(s.id)}
/* 準星對準、而且比方塊近的生物 */
function aimMob(){aimAsk=true;let m;try{m=mobRay(hitReach())}finally{aimAsk=false}if(!m)return null;const h=ray(reach());return!h||m.t<h.t?m.mob:null}
/* 點一下會攻擊的生物；村民、坐騎、寵物和可以餵食交朋友的動物不打 */
const TAPFRIEND=new Set(['villager','mate','cat','parrot','squirrel','seal','monkey']);
function tapTarget(mb=aimMob()){if(!mb||mb===P.riding||mb.tame||TAPFRIEND.has(mb.type)||RIDE.has(mb.type))return null;const s=inv[slot];
  return s&&(tapUses(s)||isBlock(s.id)&&[CACTUS,BAMBOO].includes(s.id)&&!mb.D.hostile)?null:mb}
function tapAction(){if(dead)return;
  if(smartTouch){const mb=tapTarget();if(mb){if(attackCool<=0)attackMob(mb);return}}
  useAction()}
/* 鎬子按鈕：按住挖掘或攻擊，同一根手指滑動可以轉視角 */
function digDown(e){if(ui!==null||digId!==null)return;audioOn();digId=e.pointerId;digX=e.clientX;digY=e.clientY;const b=$('#bmode');try{b.setPointerCapture(e.pointerId)}catch(_){}b.classList.add('dig');syncDig()}
{const b=$('#bmode'),end=e=>{if(e.pointerId!==digId)return;digId=null;syncDig()};
  b.addEventListener('pointermove',e=>{if(e.pointerId!==digId)return;turnBy(e.clientX-digX,e.clientY-digY);digX=e.clientX;digY=e.clientY});
  b.addEventListener('pointerup',end);b.addEventListener('pointercancel',end)}
/* 快捷欄：按住後左右滑動換物品 */
function barDown(e){barId=e.pointerId;try{bar.setPointerCapture(e.pointerId)}catch(_){}}
addEventListener('load',()=>{
  bar.addEventListener('pointermove',e=>{if(e.pointerId!==barId||ui!==null)return;const i=[...bar.children].findIndex(c=>{const r=c.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right});if(i>=0&&i!==slot){pick(i);buzz(6)}});
  const end=e=>{if(e.pointerId===barId)barId=null};bar.addEventListener('pointerup',end);bar.addEventListener('pointercancel',end);
  const a=$('#hapline');if(a){const l=document.createElement('label');l.className='chk';l.id='smartline';
    l.innerHTML='<span>智慧操作：點一下放置或攻擊，長按挖掘（關閉後用按鈕切換挖／放）</span><input type="checkbox" id="smartchk">';a.before(l);
    const c=$('#smartchk');c.checked=smartTouch;c.addEventListener('change',()=>{smartTouch=c.checked;localStorage.setItem('smarttouch',smartTouch?1:0);document.body.classList.toggle('smart',smartTouch);looks.clear();digId=null;syncDig();touchUI()})}});
/* 剛開始玩的前三次才提示操作方式 */
function touchIntro(){if(coachStart())return;const n=+localStorage.getItem('touchintro')||0;if(n>=3)return;localStorage.setItem('touchintro',n+1);
  toast(smartTouch?'點一下放置或使用，長按挖掘':'左邊搖桿移動，右邊滑動轉視角')}
/* 準星對到會攻擊的生物時，鎬子按鈕換成劍 */
let aimT=0;
function tickTouchPlay(dt){if(!touchMode||ui!==null)return;const b=$('#bmode');if(digId===null)b.classList.remove('dig');
  if((aimT-=dt)>0)return;aimT=.12;b.classList.toggle('foe',smartTouch&&!!tapTarget())}
