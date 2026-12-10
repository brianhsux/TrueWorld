'use strict';
/* 法術書：把法杖「銘刻」進書裡，之後一本書就能施放所有學會的咒語。
   背包裡有法術書時，拿著法杖蹲下右鍵＝銘刻（法杖會被吸進書裡，強化等級一併保留）；
   拿著法術書右鍵施法，按 R（或蹲下右鍵）切換咒語 */
function grim(){if(!ST.grim)ST.grim={};return ST.grim}
function grimList(){return Object.keys(grim()).map(Number).filter(id=>SPELLS[id])}
function sneaking(){return!!(keys.ShiftLeft||keys.ShiftRight)}
function inscribeWand(){const s=inv[slot];const lv=wandLv(s),g=grim(),had=g[s.id]!=null;
  if(had&&g[s.id]>=lv){toast('法術書裡已經有'+SPELLS[s.id].name+'了');return}
  g[s.id]=Math.max(g[s.id]||0,lv);inv[slot]=null;if(ST.grimSel==null)ST.grimSel=s.id;
  for(let i=0;i<3;i++)glowBurst(P.p.x,P.p.y+.6+i*.3,P.p.z,0xb090ff,10,1);snd('levelup');swing();
  toast('📖 '+SPELLS[s.id].name+(lv?' ★'+lv:'')+' 銘刻進法術書了（共 '+grimList().length+' 種）',true);achieve('grimoire');if(grimList().length>=10)achieve('grimall');dirtySave=true;refreshHUD()}
function grimCycle(){const L=grimList();if(!L.length){toast('法術書還是空白的：拿著法杖蹲下右鍵把咒語銘刻進來');return}
  const i=L.indexOf(ST.grimSel);ST.grimSel=L[(i+1)%L.length];grimShow();snd('click')}
function grimShow(){const id=ST.grimSel,lv=grim()[id]||0;if(SPELLS[id])toast('📖 '+SPELLS[id].name+(lv?' ★'+lv:'')+'（法力 '+Math.max(1,SPELLS[id].cost-lv)+'）')}
function useGrimoire(){if(sneaking()){grimCycle();return}const L=grimList();if(!L.length){grimCycle();return}
  if(!L.includes(ST.grimSel))ST.grimSel=L[0];castWand(ST.grimSel,grim()[ST.grimSel]||0)}
addEventListener('keydown',e=>{if(e.code==='KeyR'&&!e.repeat&&ui===null&&inv[slot]&&inv[slot].id===GRIM)grimCycle()});
