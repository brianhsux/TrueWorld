'use strict';
/* 四季：每四天換一季。秋天樹葉轉成橘紅色，冬天草地泛白、下雨變下雪、作物長得很慢 */
const SEASONS=[['春','🌸 春天來了，萬物生長'],['夏','☀️ 夏天到了'],['秋','🍂 秋天到了，樹葉轉紅'],['冬','❄️ 冬天來了，作物長得很慢']];
let season=-1,seasonT=0;const seasonOrig=new Map(),seenSeasons=new Set();
const SEASON_TILES=[0,1,8,36];
function seasonTile(t,fn){if(!seasonOrig.has(t))seasonOrig.set(t,actx.getImageData((t%AW)*16,(t/AW|0)*16,16,16));
  const o=seasonOrig.get(t),img=actx.createImageData(16,16);
  for(let i=0;i<256;i++){const r=o.data[i*4],g=o.data[i*4+1],b=o.data[i*4+2],a=o.data[i*4+3];const green=a>0&&g>r+8&&g>b;
    const q=green?fn(r,g,b,i):[r,g,b];img.data[i*4]=q[0];img.data[i*4+1]=q[1];img.data[i*4+2]=q[2];img.data[i*4+3]=a}
  actx.putImageData(img,(t%AW)*16,(t/AW|0)*16)}
function applySeason(s){
  for(const t of SEASON_TILES){
    if(s===2&&t===8)seasonTile(t,(r,g,b,i)=>{const k=(i*7)%5;return k<2?[Math.min(255,g*1.35+40),g*.55,b*.3]:k<4?[Math.min(255,g*1.25+30),g*.8,b*.3]:[g*1.1,g*.35,b*.25]});
    else if(s===2)seasonTile(t,(r,g,b)=>[Math.min(255,r*.6+g*.55),g*.92,b*.7]);
    else if(s===3&&t!==8)seasonTile(t,(r,g,b)=>[r*.45+150,g*.45+150,b*.45+150]);
    else if(s===3)seasonTile(t,(r,g,b)=>[r*.7+g*.15+20,g*.75+10,b*.8+30]);
    else if(s===0&&t===8)seasonTile(t,(r,g,b)=>[Math.min(255,r*1.1+10),Math.min(255,g*1.12+12),b]);
    else seasonTile(t,(r,g,b)=>[r,g,b])}
  tex.needsUpdate=true}
function tickSeason(dt){seasonT-=dt;if(seasonT>0)return;seasonT=2;const s=Math.floor((ST.days||0)/4)%4;if(s===season)return;
  const first=season<0;season=s;applySeason(s);if(!first)toast(SEASONS[s][1],true);seenSeasons.add(s);if(seenSeasons.size>=4)achieve('seasons');
  const el=$('#season');if(el)el.textContent=SEASONS[s][0]}
