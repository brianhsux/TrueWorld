'use strict';
/* 藤蔓法杖：對準地面或生物施法，目標周圍 4 格內所有敵對生物被藤蔓纏住 5 秒（無法移動）並受到少量傷害。
   如果被纏住的生物正在燃燒，藤蔓會一起著火，造成雙倍傷害（元素反應「野火」） */
function castVine(S,L){const mr=mobRay(24+6*L),br=ray(24+6*L);let c=null;
  if(mr&&mr.mob&&(!br||mr.t<=br.t))c=mr.mob.p.clone();else if(br)c=new THREE.Vector3(br.x+.5,br.y+1,br.z+.5);
  if(!c){toast('要對準地面或生物');return false}
  const R=4+L;let n=0;for(const m of mobs){if(m.dead||m.tame||m.owned||!m.D.hostile||m.p.distanceTo(c)>R)continue;
    let d=S.dmg;if(m.fireT>0){d*=2;if(typeof reactShow==='function')reactShow('wildfire',m,2);m.fireT+=3}
    m.rootT=m.D.boss?2:5+L;hurtMob(m,d,P.p);n++}
  for(let k=0;k<40;k++){const a=k/40*6.283,r=R*(.4+Math.random()*.6);glowBurst(c.x+Math.cos(a)*r,c.y,c.z+Math.sin(a)*r,k%2?S.col:S.col2,1,.5)}
  snd('dig');if(n){ST.rooted=(ST.rooted||0)+n;dirtySave=true;achieve('vine')}return true}
