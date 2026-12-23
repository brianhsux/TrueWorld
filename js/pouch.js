'use strict';
/* 背包袋：拿在手上使用會打開 27 格空間，跟著物品走；死亡掉落、放進箱子都不會遺失內容。
   內容存在 ST.bags[編號]，編號寫在物品的 d 欄位（跟耐久同一欄，但這個物品沒有耐久）。
   背包滿了的時候，撿到的東西會自動放進身上的背包袋 */
function bagOf(s){if(!ST.bags)ST.bags={};if(s.d==null||!ST.bags[s.d]){s.d=ST.bagN=(ST.bagN||0)+1;ST.bags[s.d]=new Array(27).fill(null);dirtySave=true}return{s:ST.bags[s.d],bag:s.d}}
function openBag(s){swing();snd('pop');openInv(2,null,bagOf(s));achieve('pouch')}
/* 背包袋不能放進背包袋：不管用哪種方式放進去，都立刻退回身上，放不下就掉在腳邊 */
function ejectBags(){const C=curChest.s;for(let i=0;i<27;i++){const s=C[i];if(!s||s.id!==POUCH)continue;C[i]=null;
  if(addItem(s.id,1,s.d,s.e)>0)spawnItem(s.id,1,P.p.x,P.p.y+1.4,P.p.z,undefined,undefined,undefined,s.d,s.e);
  const t='背包袋不能放進背包袋',el=$('#invinfo');if(touchMode&&el)el.textContent=t;else toast(t)}}
addEventListener('load',()=>{const ai=addItem;addItem=function(id,n,d,ench){let l=ai(id,n,d,ench);
  // 開著背包時不自動放，免得從袋子拿出來又放回去
  if(l>0&&ui!=='inv'&&id!==POUCH)for(const s of inv)if(l>0&&s&&s.id===POUCH)l=putInto(bagOf(s),id,l,d,ench);
  return l};
  const ri=renderInv;renderInv=function(){if(curChest&&curChest.bag)ejectBags();return ri.apply(this,arguments)}});
