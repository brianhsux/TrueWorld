'use strict';
/* 樹人：短時間內砍太多樹，森林會發怒——一個高大的樹人會從林子裡走出來找你算帳。打倒它能得到大量原木、樹苗和蘋果 */
const chops=[];
function treantChop(){if(!survival())return;const t=performance.now()/1000;chops.push(t);while(chops.length&&t-chops[0]>240)chops.shift();
  if(chops.length===18)toast('🍃 樹林裡沙沙作響，好像有什麼在注視著你…');
  if(chops.length>=26&&diff>0&&!mobs.some(m=>m.type==='treant'&&!m.dead)){chops.length=0;
    for(let k=0;k<14;k++){const a=Math.random()*6.28,x=Math.floor(P.p.x+Math.cos(a)*12),z=Math.floor(P.p.z+Math.sin(a)*12);if(!loadedAt(x,z))continue;let y=column(x,z).h+1;
      for(let j=0;j<10&&SOLID[getBlock(x,y,z)];j++)y++;if(SOLID[getBlock(x,y+1,z)]||SOLID[getBlock(x,y+2,z)])continue;const m=spawnMob('treant',x+.5,y+.05,z+.5);m.post=1;
      burst(x,y+1,z,LEAVES,30,2);if(ac)try{tone(90,50,1.6,'sawtooth',.08)}catch(e){}toast('🌳 森林發怒了！樹人朝你走來！');return}}}
