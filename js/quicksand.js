'use strict';
/* 流沙：沙漠裡有幾片看起來跟普通沙子差不多、顏色稍深的流沙。踩進去會慢慢往下陷、幾乎走不動，要一直按跳躍才能慢慢爬出來；整個頭陷進去就會窒息 */
const qsDiv=document.createElement('div');qsDiv.style.cssText='position:fixed;inset:0;pointer-events:none;background:rgba(150,118,60,.93);display:none';$('#hud').before(qsDiv);
const inQS=(dy)=>getBlock(Math.floor(P.p.x),Math.floor(P.p.y+dy),Math.floor(P.p.z))===QSAND;
let qsT=0;
function qsPhys(){P.qs=!P.fly&&(inQS(.1)||inQS(1.2));if(!P.qs)return;P.fallY=null;P.v.y=keys.Space||jumpHeld()?1.1:Math.max(-.45,Math.min(P.v.y,.1));achieve('quicksand')}
function jumpHeld(){return typeof touchJump!=='undefined'&&touchJump}
function tickQuicksand(dt){const eye=inQS(1.62)&&!P.fly;qsDiv.style.display=eye?'block':'none';
  if(eye&&survival()&&!dead){qsT-=dt;if(qsT<=0){qsT=1;damage(1,'陷進流沙裡窒息了')}}else qsT=.5}
function quicksand(ch){if(vstNew(ch.cx,ch.cz)||inNether(ch.cx*CS)||inVoid(ch.cx*CS)||hash(ch.cx,1001,ch.cz)>=.3)return;const X0=ch.cx*CS,Z0=ch.cz*CS,cx=3+Math.floor(hash(ch.cx,1002,ch.cz)*10),cz=3+Math.floor(hash(ch.cx,1003,ch.cz)*10);
  if(column(X0+cx,Z0+cz).bio!=='desert')return;const R=2+hash(ch.cx,1004,ch.cz)*2.5,d=ch.data;
  for(let x=0;x<CS;x++)for(let z=0;z<CS;z++){if(Math.hypot(x-cx,z-cz)>R+hash(X0+x,7,Z0+z)*.8)continue;const c=column(X0+x,Z0+z);if(c.bio!=='desert')continue;
    for(let y=c.h;y>c.h-4&&y>1;y--){const i=x+z*CS+y*CSCS;if(d[i]===SAND||d[i]===SANDSTONE)d[i]=QSAND}}}
