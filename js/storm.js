'use strict';
/* 風暴法杖：對準方塊或怪物施法，從天上劈下一道落雷（不會打到自己），強化等級越高傷害越大。
   對著天空施法（抬頭、準心沒有對到東西）則會改變天氣：晴天轉雷雨、雨天轉晴 */
function castStorm(S){const look=new THREE.Vector3(0,0,-1).applyEuler(new THREE.Euler(P.pitch,P.yaw,0,'YXZ'));
  const h=ray(48),mr=mobRay(h?h.t:48);let x,z;
  if(mr&&mr.mob&&!mr.mob.tame){x=Math.floor(mr.mob.p.x);z=Math.floor(mr.mob.p.z)}
  else if(h){x=h.x;z=h.z}
  else if(P.pitch>.5){if(inNether(P.p.x)||inVoid(P.p.x)){toast('這裡沒有天空可以呼喚風暴');return false}
    setWeather(weather===2?0:2);toast(weather===2?'⛈️ 你呼喚了雷雨！':'☀️ 你驅散了烏雲');snd('portal');achieve('stormcall');return true}
  else{x=Math.floor(P.p.x+look.x*30);z=Math.floor(P.p.z+look.z*30)}
  if(Math.hypot(x+.5-P.p.x,z+.5-P.p.z)<2.5){toast('距離太近了，會劈到自己！');return false}
  lightning(x,z,S.dmg);return true}
