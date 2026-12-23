'use strict';
/* 鐵砧：拿著損壞的工具、武器或盔甲對鐵砧右鍵，用背包裡對應的材料修理（每份材料修 25%），每次花 1 級經驗 */
function repairMat(id){const it=IT[id];if(!it||!it.dur)return null;
  if(id===CSWORD)return CORE;if(id===TSHELL)return SCUTE;if(id===TRIDENT)return PRISM;if(id===MACE)return IRONBLK;if(id===GLIDER)return LEATHER;if(id===BOW||id===FROD)return STRING;if(id===SHIELD)return PLANKS;
  if(it.armor){if(id>=DARMOR&&id<DARMOR+4)return DIAMOND;if(id>=ARMOR&&id<ARMOR+4)return IINGOT;if(id>=ARMOR+4&&id<ARMOR+8)return GINGOT;return LEATHER}
  if(it.tool)return[PLANKS,COBBLE,IINGOT,DIAMOND][it.tool.tier]||IINGOT;return null}
function useAnvil(h){const s=inv[slot];swing();
  if(!s||!IT[s.id]||!IT[s.id].dur){toast('手上拿著損壞的工具、武器或盔甲，再對鐵砧右鍵修理');return}
  const max=IT[s.id].dur;if(s.d==null||s.d>=max){toast(iname(s.id)+'沒有損壞');return}
  const m=repairMat(s.id);if(!m){toast('這個東西沒辦法修');return}
  if(survival()&&P.lvl<1){toast('經驗不足：修理要花 1 級經驗');return}
  const need=Math.ceil((max-s.d)/(max*.25)),have=survival()?countItem(m):need,n=Math.min(need,have);
  if(n<=0){toast(`修理${iname(s.id)}需要${iname(m)}`);return}
  if(survival()){takeItem(m,n);P.lvl--;drawXP()}s.d=Math.min(max,s.d+Math.ceil(max*.25)*n);
  snd('anvil');burst(h.x,h.y+1,h.z,IRONBLK,8,.8);refreshHUD();achieve('anvil');dirtySave=true;
  toast(`用 ${n} 個${iname(m)}修好了${iname(s.id)}（${Math.round(s.d/max*100)}%）`)}
