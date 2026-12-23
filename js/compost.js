'use strict';
/* 堆肥桶：把植物丟進去慢慢堆滿，滿了（第 7 層）再右鍵就能拿到骨粉 */
const COMPOSTABLE=new Map([[SEEDS,.3],[LEAVES,.3],[PINE,.3],[PINKLEAF,.3],[MPL,.3],[MPL+1,.3],[MPL+2,.3],...WFLN.map((_,k)=>[WFL+k,.65]),...HYBN.map((_,k)=>[HYB+k,.85]),[SAPLING,.3],[TALLGRASS,.3],[WHEATI,.65],[APPLE,.65],[CARROT,.65],[POTATO,.65],[MELONS,.5],[PUMPKIN,.65],[CANE,.5],[BAMBOO,.3],[VINE,.5],[BERRY,.3],[CACTUS,.5],
  [MUSH_R,.65],[MUSH_B,.65],[FLOWER_R,.65],[FLOWER_Y,.65],[FLOWER_B,.65],[LILY,.65],[BREAD,.85],[PIE,1],[BPOTATO,.85],[CFAN,.65],[CFAN+1,.65],[CFAN+2,.65]]);
function useCompost(h,s){const k=MK(h.x,h.y,h.z),lv=meta.get(k)|0;
  if(lv>=7){meta.set(k,0);spawnItem(BONEMEAL,1,h.x+.5,h.y+1.1,h.z+.5);snd('pop');remeshAt(h.x,h.y,h.z);burst(h.x,h.y+.6,h.z,DIRT,6,.8);achieve('compost');return true}
  if(!s||!COMPOSTABLE.has(s.id)){toast(lv?`堆肥桶：${lv}/7`:'把種子、樹葉、作物或花草丟進來');return true}
  if(survival())useSelected(1);refreshHUD();swing();burst(h.x,h.y+.8,h.z,GRASS,3,.4);
  if(Math.random()<COMPOSTABLE.get(s.id)){meta.set(k,lv+1);remeshAt(h.x,h.y,h.z);snd('place');if(lv+1>=7){toast('堆肥完成了！再右鍵取出骨粉');glowBurst(h.x+.5,h.y+1,h.z+.5,0xc0ff60,8,.8)}}else snd('step');
  dirtySave=true;return true}
function remeshAt(x,y,z){const c=chunks.get(K(x>>4,z>>4));if(c&&!c.dirty)build(c)}
