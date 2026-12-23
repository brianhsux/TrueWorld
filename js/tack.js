'use strict';
/* 馬具：鞍袋讓坐騎多 27 格空間（騎著時打開背包就是鞍袋）、馬鎧讓坐騎受到的傷害減半、馬哨把你的坐騎叫到身邊。
   鞍袋內容和背包袋一樣存在 ST.bags；坐騎倒下時，鞍袋、裡面的東西和馬鎧都會掉在原地 */
const realmOf=x=>inNether(x)?1:inVoid(x)?2:inMagic(x)?3:0;
/* 把馬具掛到模型上（讀檔時也用） */
function dressMount(mb){const camel=mb.type==='camel',R=mb.R,y=camel?1.55:1.15,w=camel?.92:.68;
  if(mb.bagD&&!R.bagM){const a=mat(0x9a5e34),b=mat(0x5c361c),g=mat(0xf0c850);R.mats.push(a,b,g);R.bagM=1;for(const s of[-1,1]){boxM(.16,.42,.46,a,s*(w/2+.05),y-.04,-.32,R.root);boxM(.18,.12,.48,b,s*(w/2+.05),y+.14,-.32,R.root);boxM(.05,.08,.08,g,s*(w/2+.15),y+.06,-.32,R.root)}}
  if(mb.bard&&!R.bardM){const a=mat(0xc8ccd6),b=mat(0x8a90a0);R.mats.push(a,b);R.bardM=1;boxM(w+.04,.5,.62,a,0,y+.09,.26,R.root);boxM(w+.06,.08,.64,b,0,y+.34,.26,R.root);if(R.head&&!camel){boxM(.36,.12,.5,a,0,.64,.34,R.head);boxM(.38,.5,.12,a,0,.22,.24,R.head)}}}
function mountBag(mb){if(!ST.bags)ST.bags={};if(!ST.bags[mb.bagD])ST.bags[mb.bagD]=new Array(27).fill(null);return{s:ST.bags[mb.bagD],saddle:1}}
/* 拿著馬具對坐騎使用；回傳 true 表示處理完了 */
function useTack(mb,s){if(s.id!==SBAG&&s.id!==BARD)return false;if(!mb.owned){toast('要先馴服牠才行');return true}
  if(s.id===SBAG){if(mb.bagD){toast('牠已經有鞍袋了');return true}mb.bagD=ST.bagN=(ST.bagN||0)+1;toast('裝上鞍袋了，騎著牠打開背包就能放東西');achieve('sbag')}
  else{if(mb.bard){toast('牠已經穿著馬鎧了');return true}mb.bard=1;toast('穿上馬鎧，受到的傷害減半')}
  if(survival())useSelected(1);dressMount(mb);swing();snd('tool');dirtySave=true;return true}
/* 馬哨：叫最近騎過的坐騎；沒有的話叫同一個世界裡最近的一匹 */
function useWhistle(){swing();if(ac)try{tone(1500,2300,.16,'sine',.09);setTimeout(()=>tone(1900,2600,.3,'sine',.09),170)}catch(e){}
  if(P.riding){toast('你正騎著呢');return}
  const L=mobs.filter(m=>m.owned&&RIDE.has(m.type)&&!m.dead&&!(m.baby>0));if(!L.length){toast('你還沒有馴服坐騎');return}
  const here=L.filter(m=>realmOf(m.p.x)===realmOf(P.p.x));if(!here.length){toast('坐騎在另一個世界，聽不到哨聲');return}
  here.sort((a,b)=>(b.rodeT||0)-(a.rodeT||0)||a.p.distanceTo(P.p)-b.p.distanceTo(P.p));const mb=here[0];
  if(P.eyeWater){toast('在水裡吹不響');return}
  if(mb.p.distanceTo(P.p)<4){toast(mb.D.name+'就在你旁邊');return}
  // 在身邊找一塊站得住、頭上有空間的地
  const y0=Math.floor(P.p.y);for(let k=0;k<60;k++){const a=Math.random()*6.28,r=2+Math.random()*3,x=Math.floor(P.p.x+Math.cos(a)*r),z=Math.floor(P.p.z+Math.sin(a)*r);if(!loadedAt(x,z))continue;
    for(let y=y0+2;y>=y0-3;y--)if(SOLID[getBlock(x,y-1,z)]&&[0,1,2].every(q=>{const b=getBlock(x,y+q,z);return!SOLID[b]&&b!==WATER&&b!==LAVA})){mb.p.set(x+.5,y+.02,z+.5);mb.v.set(0,0,0);mb.yaw=Math.atan2(P.p.x-mb.p.x,P.p.z-mb.p.z);glowBurst(x+.5,y+1,z+.5,0xffe8b0,14,1.4);toast(mb.D.name+'跑過來了');achieve('whistle');dirtySave=true;return}}
  toast('這裡太窄，坐騎過不來')}
function dropTack(mb){if(!mb.bagD&&!mb.bard)return;const p=mb.p,put=s=>spawnItem(s.id,s.n,p.x,p.y+.8,p.z,undefined,undefined,undefined,s.d,s.e);
  if(mb.bagD){for(const s of(ST.bags||{})[mb.bagD]||[])if(s)put(s);if(ST.bags)delete ST.bags[mb.bagD];put({id:SBAG,n:1});mb.bagD=0}if(mb.bard){put({id:BARD,n:1});mb.bard=0}dirtySave=true}
addEventListener('load',()=>{const h=hurtMob;hurtMob=function(mb,n,...r){const v=h(mb,mb&&mb.bard?n*.5:n,...r);if(mb&&mb.dead&&(mb.bagD||mb.bard)){if(curChest&&curChest.saddle&&P.riding===mb)setUI(null);dropTack(mb)}return v};
  const mh=mountHorse;mountHorse=function(mb){mh(mb);if(P.riding===mb)mb.rodeT=ST.play||1};
  // 騎著有鞍袋的坐騎時，打開背包直接看到鞍袋
  const oi=openInv;openInv=function(size,f,c){if(size===2&&!f&&!c&&!curTrade&&!curEnch&&ridingHorse()&&P.riding.bagD)c=mountBag(P.riding);return oi(size,f,c)}});
