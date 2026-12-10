'use strict';
/* 標靶：箭射中標靶會送出一秒的訊號（可以接導線開門、點燈）；正中紅心還會有額外的聲音和成就 */
const tgtT=new Map();
function hitTarget(x,y,z,p,owner){const cx=x+.5,cy=y+.5,cz=z+.5,o=[p.x-cx,p.y-cy,p.z-cz],ax=o.map(Math.abs),f=ax.indexOf(Math.max(...ax)),d=Math.hypot(...o.filter((_,i)=>i!==f));
  setSrc(x,y,z,true);tgtT.set(MK(x,y,z),1);
  if(owner==='player'){if(d<.14){if(ac)try{tone(880,1320,.25,'triangle',.12);tone(1320,1760,.3,'sine',.08,.12)}catch(e){}toast('🎯 正中紅心！');achieve('bullseye')}else snd('click');ST.targets=(ST.targets||0)+1}}
function tickTargets(dt){for(const[k,t]of tgtT){const r=t-dt;if(r>0){tgtT.set(k,r);continue}tgtT.delete(k);const[x,y,z]=k.split(',').map(Number);if(getBlock(x,y,z)===TARGET)setSrc(x,y,z,false)}}
