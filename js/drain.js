'use strict';
/* 汲魂法杖：對準一隻敵對生物施法，射出一道暗紅光束吸取牠的生命，造成傷害並把一半的傷害量補回自己身上；
   目標若被冰凍或被藤蔓纏住（動彈不得），吸取量加倍。找不到目標時不消耗法力。強化等級越高距離越遠、吸得越多 */
function castDrain(S,L){const d=new THREE.Vector3();camera.getWorldDirection(d);const R=12+3*L,o=camera.position;let best=null,bs=.9;
  for(const m of mobs){if(m.dead||m.tame||m.owned||!m.D.hostile)continue;const to=new THREE.Vector3(m.p.x-o.x,m.p.y+m.D.h*.5-o.y,m.p.z-o.z),dist=to.length();if(dist>R||dist<.3)continue;
    const dot=to.normalize().dot(d);if(dot>bs){bs=dot;best=m}}
  if(!best)return false;
  const held=best.frozenT>0||best.rootT>0,dm=(S.dmg+L)*(held?2:1),heal=Math.ceil(dm*.5),hp0=P.hp;
  hurtMob(best,dm,P.p);P.hp=Math.min(20,P.hp+heal);statsDirty=true;
  // 光束：從目標流向施法者的暗紅與粉紅光點
  const a=new THREE.Vector3(best.p.x,best.p.y+best.D.h*.5,best.p.z),n=14;
  for(let k=0;k<n;k++){const t=k/n,x=a.x+(o.x-a.x)*t,y=a.y+(o.y-.4-a.y)*t+Math.sin(t*Math.PI)*.5,z=a.z+(o.z-a.z)*t;if(t>.85)break;glowBurst(x,y,z,k%2?S.col:S.col2,1,.15)}
  glowBurst(a.x,a.y,a.z,S.col,8,1.2);
  try{if(ac){tone(420,110,.45,'sawtooth',.12);tone(180,360,.35,'sine',.1,.12)}}catch(e){}
  ST.drained=(ST.drained||0)+(P.hp-hp0);dirtySave=true;achieve('drain');if(ST.drained>=50)achieve('drain50');
  if(held)toast('汲魂加倍！');return true}
