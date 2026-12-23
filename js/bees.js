'use strict';
/* 蜜蜂與蜂巢：平原和櫻花林的樹上有蜂巢，蜜蜂在附近飛；拿玻璃瓶裝蜂蜜，惹毛了會被叮 */
const honeyT=new Map();let beeT=0;const HONEY_FULL=240;
function honeyLv(key){const t=honeyT.get(key);return t==null?5:Math.min(5,Math.floor((ST.play-t)/(HONEY_FULL/5)))}
function useNest(h,s){const key=MK(h.x,h.y,h.z),lv=honeyLv(key);
  if(!s||s.id!==BOTTLE){toast(lv>=5?'蜂巢裡滴著蜂蜜，拿玻璃瓶來裝':'蜂巢的蜂蜜還沒滿（'+lv+'/5）');return true}
  if(lv<5){toast('蜂蜜還沒滿（'+lv+'/5）');return true}
  honeyT.set(key,ST.play);swing();snd('splash');dirtySave=true;
  if(survival()){useSelected(1);if(addItem(HONEY,1)>0)spawnItem(HONEY,1,P.p.x,P.p.y+1,P.p.z);refreshHUD()}
  // 沒有營火燻煙，附近的蜜蜂會不高興
  if(!nearCampfire(h.x,h.y,h.z))angerBees(h.x+.5,h.y,h.z+.5,10);else toast('營火的煙讓蜜蜂很平靜');
  achieve('honey');return true}
function nearCampfire(x,y,z){for(let dy=1;dy<=5;dy++){const b=getBlock(x,y-dy,z);if(b===FURNACE_LIT||b===TORCH||b===CAMPFIRE)return true}return false}
function angerBees(x,y,z,r){let n=0;for(const m of mobs)if(m.type==='bee'&&Math.hypot(m.p.x-x,m.p.y-y,m.p.z-z)<r){m.rage=25;n++}if(n&&survival())toast('蜜蜂生氣了！')}
// 每個已載入蜂巢附近維持兩隻蜜蜂
function tickBees(dt){beeT-=dt;if(beeT>0)return;beeT=2;if(inNether(P.p.x))return;
  const pcx=Math.floor(P.p.x)>>4,pcz=Math.floor(P.p.z)>>4,cnt=new Map();
  for(const m of mobs)if(m.type==='bee'&&m.home){const k=m.home.join();cnt.set(k,(cnt.get(k)||0)+1)}
  const night=daylight<.3||rainAmt>.5;
  for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){const ch=chunks.get(K(pcx+dx,pcz+dz));if(!ch||!ch.nests)continue;
    for(const n of ch.nests){if(getBlock(n[0],n[1],n[2])!==BEENEST)continue;const k=n.join(),c=cnt.get(k)||0;
      if(night){// 晚上回巢
        for(const m of mobs)if(m.type==='bee'&&m.home&&m.home.join()===k&&!m.rage&&Math.hypot(m.p.x-n[0]-.5,m.p.y-n[1],m.p.z-n[2]-.5)<2.2)removeMob(m);continue}
      if(c<2&&Math.hypot(n[0]-P.p.x,n[2]-P.p.z)<40){const m=spawnMob('bee',n[0]+.5+(Math.random()-.5)*2,n[1]-.8,n[2]+.5+(Math.random()-.5)*2);if(m)m.home=n}}}}
// 蜜蜂的飛行：生氣就追玩家，否則在巢附近繞；晚上回巢
function beeSteer(mb,dt,dist,dx,dy,dz){const p=mb.p;
  if(mb.rage>0&&survival()&&!dead){mb.rage-=dt;mb.dir=Math.atan2(dx,dz);mb.ty=clamp((dy+1)*2,-2,2);
    if(dist<1&&Math.abs(dy+.8)<1.4&&mb.atkT<=0){mb.atkT=1.2;if(!shieldBlock(p.x,p.z))damage(armorHit(1),'被蜜蜂叮死了');mb.stings=(mb.stings||0)+1;if(mb.stings>=3){mb.rage=0;hurtMob(mb,99,null)}}
    return}
  mb.rage=0;if(!mb.home)return;const hx=mb.home[0]+.5-p.x,hz=mb.home[2]+.5-p.z,hy=mb.home[1]-1-p.y;
  const night=daylight<.3||rainAmt>.5;
  if(night||hx*hx+hz*hz>49){mb.dir=Math.atan2(hx,hz);mb.ty=clamp(hy,-1.5,1.5)}}

/* 楓糖漿：每棵樹（同一個 x、z）一天可以裝一瓶 */
function tapMaple(h){const S=ST.syr||(ST.syr={}),k=h.x+','+h.z,d=ST.days||0;if(S[k]===d+1){toast('這棵樹今天裝過了，明天再來');return}let y=h.y,leaf=false;for(let q=1;q<9&&!leaf;q++)leaf=isMapleLeaf(getBlock(h.x+1,y+q,h.z))||isMapleLeaf(getBlock(h.x,y+q,h.z));if(!leaf){toast('要活的楓樹才有糖漿');return}
  for(const q in S)if(S[q]!==d+1)delete S[q];S[k]=d+1;dirtySave=true;if(survival())useSelected(1);if(addItem(SYRUP,1)>0)spawnItem(SYRUP,1,P.p.x,P.p.y+1,P.p.z);swing();snd('splash');refreshHUD();achieve('syrup')}
