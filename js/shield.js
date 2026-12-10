'use strict';
/* 盾牌：手持盾牌按住右鍵（手機長按放置）舉盾，擋下前方 120° 內的近戰、箭和火球 */
let blockT=0;
const blocking=()=>blockT>0&&inv[slot]&&inv[slot].id===SHIELD&&!dead&&ui===null;
function raiseShield(){blockT=.32}
function tickShield(dt){blockT=Math.max(0,blockT-dt)}
// 從 (sx,sz) 來的攻擊是否被擋下；擋下時扣盾牌耐久並播音效
function shieldBlock(sx,sz,cost){if(!blocking()||!survival())return false;
  const dx=sx-P.p.x,dz=sz-P.p.z;if(dx*dx+dz*dz<1e-4)return false;
  const a=Math.atan2(dx,-dz)+P.yaw,rel=Math.atan2(Math.sin(a),Math.cos(a));if(Math.abs(rel)>Math.PI/3)return false;
  const s=inv[slot];if(!unbSave(s)){s.d-=cost||1;if(s.d<=0){inv[slot]=null;snd('tool');toast('盾牌壞掉了');refreshHUD()}}
  snd('tool');camShake=Math.max(camShake,.08);statsKey='';achieve('shield');return true}
