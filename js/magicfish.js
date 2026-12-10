'use strict';
/* 秘境釣魚：在魔法秘境的水裡釣魚會有專屬的漁獲——閃著星光的星光魚（吃了回復法力，烤過更好）、魔力水晶、月光花種子、法力藥水，運氣好還能釣到法杖或法力之書 */
SMELT[SFISH]=SFISH_C;
const MFISHLOOT=[[SFISH,.45],[FISH,.15],[MANASHARD,.15],[MSEED,.08],[PO_MANA,.06],[EMERALD,.05],[MTOME,.02],[WBLINK,.02],[MDEGG,.002]];
function magicCatch(){let r=Math.random();for(const[i,p]of MFISHLOOT){if(r<p){if(i===SFISH){ST.sfish=(ST.sfish||0)+1;if(ST.sfish>=10)achieve('sfish10')}achieve('mfish');return i}r-=p}return SFISH}
function eatMagicFish(id){if(id!==SFISH&&id!==SFISH_C)return;P.mana=Math.min(maxMana(),(P.mana||0)+(id===SFISH_C?8:4));glowBurst(P.p.x,P.p.y+1.2,P.p.z,0xffe8a0,8,.6);refreshHUD()}
