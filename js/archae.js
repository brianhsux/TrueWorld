'use strict';
/* 考古：沙漠地表有「可疑的沙子」，拿刷子對它右鍵刷四下，就會刷出陶片或寶物（直接挖掉的話什麼都拿不到） */
const brushProg=new Map();
const DIGLOOT=[[SHERD,1,.42],[EMERALD,2,.2],[GINGOT,2,.12],[IINGOT,3,.1],[DIAMOND,1,.06],[BONE,3,.1]];
function sussand(ch){const c=column(ch.cx*16+8,ch.cz*16+8);if(c.bio!=='desert'||hash(ch.cx,231,ch.cz)>=.35)return;const d=ch.data,n=2+Math.floor(hash(ch.cx,232,ch.cz)*3);
  for(let i=0;i<n;i++){const x=3+Math.floor(hash(ch.cx*7+i,233,ch.cz)*10),z=3+Math.floor(hash(ch.cx,234,ch.cz*7+i)*10),h=column(ch.cx*16+x,ch.cz*16+z).h;
    if(h>SEA&&h<H-1&&d[x+z*CS+h*CSCS]===SAND)d[x+z*CS+h*CSCS]=SUSSAND}}
function useBrush(h){const k=MK(h.x,h.y,h.z),n=(brushProg.get(k)||0)+1;swing();snd('dig');burst(h.x,h.y+.6,h.z,SAND,6,.5);wearTool();
  if(n<4){brushProg.set(k,n);toast('刷呀刷… '+'▮'.repeat(n)+'▯'.repeat(4-n));return}
  brushProg.delete(k);setBlock(h.x,h.y,h.z,SAND);let r=Math.random(),got=DIGLOOT[0];for(const q of DIGLOOT){if(r<q[2]){got=q;break}r-=q[2]}
  spawnItem(got[0],got[1],h.x+.5,h.y+1.1,h.z+.5,0,2,0);snd('pop');toast('🏺 刷出了 '+iname(got[0])+(got[1]>1?' ×'+got[1]:''));achieve('archae')}
