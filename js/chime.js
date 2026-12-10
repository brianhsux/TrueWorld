'use strict';
/* 風鈴：掛在屋簷下或天花板上的小風鈴，有風的時候會叮叮噹噹地響，下雨颳風時響得更頻繁。用木板和鐵錠合成 */
const CHIMEF=[523,587,659,784,880,1047,1175];
let chimeScan=0,chimeList=[];
function tickChimes(dt){chimeScan-=dt;if(chimeScan<=0){chimeScan=2;chimeList=[];const x0=Math.floor(P.p.x),y0=Math.floor(P.p.y),z0=Math.floor(P.p.z);
    for(let x=x0-10;x<=x0+10;x++)for(let z=z0-10;z<=z0+10;z++)for(let y=Math.max(1,y0-5);y<=Math.min(H-1,y0+8);y++)if(getBlock(x,y,z)===CHIME){chimeList.push([x,y,z]);if(chimeList.length>=6)break}}
  if(!ac||!chimeList.length||inNether(P.p.x))return;const rate=.25+rainAmt*1.2;
  for(const[x,y,z]of chimeList){if(Math.random()>=dt*rate)continue;const d=Math.hypot(x+.5-P.p.x,y+.5-P.p.y,z+.5-P.p.z),v=.05*Math.max(0,1-d/14);if(v<=.004)continue;
    const n=1+(Math.random()*3|0);for(let i=0;i<n;i++){const f=CHIMEF[Math.random()*CHIMEF.length|0];setTimeout(()=>{try{tone(f,f*1.002,1.4,'sine',v)}catch(e){}},i*(90+Math.random()*120))}
    if(d<6)achieve('chime')}}
