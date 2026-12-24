'use strict';
/* 手機瞄準輔助：
   1. 直接點畫面上的生物、箱子、門、工作台……就對它動作，不用先把準星移過去（手指粗，點在旁邊一點也算）
   2. 按住攻擊時，準星旁邊幾度內、伸手可及的怪物也打得到 */
const TAPR=24,ASSIST=Math.cos(13*Math.PI/180);let aimAsk=false;
/* 暫時把鏡頭轉向 dir 執行 f，再轉回來：射線、放置、使用都以鏡頭方向為準 */
function withDir(dir,f){const q=camera.quaternion.clone();camera.lookAt(camera.position.x+dir.x,camera.position.y+dir.y,camera.position.z+dir.z);camera.updateMatrixWorld();
  try{return f()}finally{camera.quaternion.copy(q);camera.updateMatrixWorld()}}
/* 第三人稱時畫面是從別的位置看出去的：先用那個鏡頭找到手指點著的東西，再換算成從眼睛看過去的方向 */
function screenDir(x,y){const r=canvas.getBoundingClientRect(),ex=camera.position.x,ey=camera.position.y,ez=camera.position.z;return withCam(on=>{camera.updateMatrixWorld();const d=new THREE.Vector3((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2,.5).unproject(camera).sub(camera.position).normalize();if(!on)return d;
  const t=withDir(d,()=>{const h=ray(16),m=mobRay(16);return Math.min(h?h.t+.05:16,m?m.t+.2:16)});return d.multiplyScalar(t).add(camera.position).sub(new THREE.Vector3(ex,ey,ez)).normalize()})}
/* 手指點到的生物：先看正下方，再看周圍一圈 */
function mobAtTap(x,y){const max=hitReach();for(let k=-1;k<8;k++){const a=k*Math.PI/4,d=screenDir(x+(k<0?0:Math.cos(a)*TAPR),y+(k<0?0:Math.sin(a)*TAPR));
    const m=withDir(d,()=>{const m=mobRay(max),h=m&&ray(reach());return m&&(!h||m.t<h.t)?m.mob:null});if(m)return{mob:m,dir:d}}return null}
const TAPBLOCK=new Set([CRAFT,FURNACE,FURNACE_LIT,CHEST,VCHEST,BARREL,DISP,DOOR,DOOR_TOP,FGATE,BXWD+5,BXWD+13,BXWD+21,BXWD+29,MAPLE+5,TRAPD,LEVER,GTR,CANNON,STARPJ,KEYPAD,COUNTR,PINSET,FWBOX,ARCAB,GASHA,DOLL,SOCG,PZOVEN,DSIGN,DTAB,HOOP,AUCT,WSLD,TENT,VNET,NMSB,NMSR,NMSF,NMSC,HURD,HJUD,GBHS,PSTG,KLNW,VASE,ZPST,DMNO,TCAP,LOOM,BRZ0,BRZ1,WWHEEL,WMILL,MILLB,GIFTB,STOCK,STOCKF,RDTX,RDRX,GTEE,BGTAB,PKW,PKC,PKS,BUTTON,BED,ENCHANT,ANVIL,GRIND,BREW,BELL,NOTE,JUKEBOX,BUSH_R,WAYST,BEACON,ALCH,COOKPOT,TROUGH,TOWNB,MUSEB,AUTOC,STALL,DEPOT,FRU,FRU+1,FRU+2,FRU+3]);
function tapAt(x,y){if(dead)return;const r=canvas.getBoundingClientRect(),off=Math.hypot(x-r.left-r.width/2,y-r.top-r.height/2)>TAPR;
  if(smartTouch&&off){const hit=mobAtTap(x,y);
    if(hit){const mb=tapTarget(hit.mob);if(mb){if(attackCool<=0)attackMob(mb)}else if(hit.mob!==P.riding)withDir(hit.dir,useAction);return}
    // 手上拿著要放的方塊時，照準星放，不搶
    const s=inv[slot];if(!(s&&isBlock(s.id))&&!holdUses()){const d=screenDir(x,y),h=withDir(d,()=>ray(reach()));if(h&&TAPBLOCK.has(h.b)){withDir(d,useAction);return}}}
  tapAction()}
addEventListener('load',()=>{const _ray=mobRay;mobRay=function(max){const b=_ray(max);if(b||!touchMode||!smartTouch||!aimAsk&&!breaking)return b;
    let best=null,bd=ASSIST;const o=camera.position,f=camera.getWorldDirection(new THREE.Vector3());
    for(const mb of mobs){if(mb.dead||!mb.D.hostile||mb.tame||mb.owned||mb===P.riding)continue;const d=new THREE.Vector3(mb.p.x-o.x,mb.p.y+mb.D.h*.6-o.y,mb.p.z-o.z),l=d.length();if(l-mb.D.w/2>max||l<.1)continue;d.divideScalar(l);const c=d.dot(f);if(c>bd){bd=c;best={mob:mb,t:Math.max(0,l-mb.D.w/2),d}}}
    if(!best)return null;const wall=withDir(best.d,()=>ray(best.t));return wall?null:{mob:best.mob,t:Math.min(best.t,.01)}}});
