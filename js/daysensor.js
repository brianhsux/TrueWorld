'use strict';
/* 日光感測器：白天會送出訊號，接上導線就能讓燈、門、活塞自動動作；右鍵切換成「夜間模式」，變成天黑才通電 */
const dsens=new Map();let dsT=0;
function addDaySensor(x,y,z){dsens.set(MK(x,y,z),[x,y,z]);dsT=0}
function toggleDaySensor(x,y,z){const k=MK(x,y,z),m=meta.get(k)|0;meta.set(k,m^2);addDaySensor(x,y,z);setBlock(x,y,z,DAYSEN);snd('click');swing();toast((m&2)?'☀️ 日光感測器：白天通電':'🌙 日光感測器：夜晚通電');dirtySave=true}
function tickDaySensors(dt){dsT-=dt;if(dsT>0)return;dsT=1;
  for(const[k,[x,y,z]]of dsens){const b=getBlock(x,y,z);if(!chunks.has(K(x>>4,z>>4)))continue;if(b!==DAYSEN){dsens.delete(k);continue}
    const inv=!!((meta.get(k)|0)&2),day=daylight>.45&&!inNether(x);const on=inv?!day:day;
    if(!!((meta.get(k)|0)&1)!==on){setSrc(x,y,z,on);if(on&&!inv)achieve('daysen')}}}
