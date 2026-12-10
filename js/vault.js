'use strict';
/* 水晶地窖：秘境地底的魔法寶庫。地面上會看到四根發光水晶柱圍著一個石磚豎井，沿著梯子爬下去就是紫水晶砌成的大廳，
   廳裡有魔法寶箱。第一次走進大廳時，守護地窖的鬼火會現身 */
const vaultKeys=new Set();
function isVault(cx,cz){return hash(cx,501,cz)<.09&&Math.hypot(cx*16+8-MX-24,cz*16+8-MZ-10)>36&&magicH(cx*16+8,cz*16+8)>MSEA+2}
function vaultFloor(cx,cz){return 12+Math.floor(hash(cx,502,cz)*6)}
function vaultGen(ch){const cx=ch.cx,cz=ch.cz;if(!isVault(cx,cz))return;const d=ch.data,X0=cx*CS,Z0=cz*CS,h=magicH(X0+8,Z0+8),fy=vaultFloor(cx,cz);if(h<fy+12)return;
  const S=(x,y,z,b)=>{d[x+z*CS+y*CSCS]=b};
  for(let y=fy;y<=fy+6;y++)for(let z=2;z<=14;z++)for(let x=2;x<=14;x++){const wall=y===fy||y===fy+6||x===2||x===14||z===2||z===14;
    S(x,y,z,wall?(y===fy?((x+z)%2?AMETHYST:SBRICK):hash(X0+x,y,Z0+z)<.1?MCRYST:AMETHYST):AIR)}
  for(const[x,z]of[[4,4],[12,4],[4,12],[12,12]])for(let y=fy+1;y<=fy+5;y++)S(x,y,z,y===fy+3?MCRYST:SBRICK);
  // 豎井與梯子
  for(let y=fy+6;y<=h+1;y++)for(let z=6;z<=10;z++)for(let x=6;x<=10;x++){const ring=x===6||x===10||z===6||z===10;S(x,y,z,ring?(y>h-1&&(x+z)%4===0?MCRYST:SBRICK):AIR)}
  for(const[x,z]of[[6,6],[10,6],[6,10],[10,10]])for(let y=h+1;y<=h+4;y++)S(x,y,z,MCRYST);
  for(let y=fy+1;y<=h+1;y++){S(8,y,7,LADDER);meta.set(MK(X0+8,y,Z0+7),0)}
  for(const[x,z,f]of[[8,13,2],[13,8,1],[3,8,3]]){if(hash(cx,503+x,cz)<.35&&x===3)continue;S(x,fy+1,z,CHEST);const key=MK(X0+x,fy+1,Z0+z);vaultKeys.add(key);if(!meta.has(key))meta.set(key,f)}}
const VLOOT=[[MANASHARD,4,10,.9],[EMERALD,2,6,.7],[PO_MANA,1,2,.6],[PO_ARC,1,1,.4],[PO_INVIS,1,1,.3],[MTOME,1,1,.35],[DIAMOND,1,2,.3],[SUMCRYST,1,1,.15],[GRIM,1,1,.1]];
function fillVault(c){for(const[id,a,b,p]of VLOOT)if(Math.random()<p){let i;do i=Math.random()*27|0;while(c.s[i]);c.s[i]={id,n:a+Math.floor(Math.random()*(b-a+1))}}
  if(Math.random()<.5){const ws=[WFIRE,WFROST,WBLINK,WHEAL,WSPIRIT],w=ws[Math.random()*ws.length|0];let i;do i=Math.random()*27|0;while(c.s[i]);c.s[i]={id:w,n:1,e:{arcane:1+(Math.random()<.3?1:0)}}}
  achieve('vault')}
let vaultT=0;
function tickVaults(dt){vaultT-=dt;if(vaultT>0)return;vaultT=.5;if(!inMagic(P.p.x)||P.p.y>30)return;
  const cx=Math.floor(P.p.x/16),cz=Math.floor(P.p.z/16);if(!isVault(cx,cz))return;const fy=vaultFloor(cx,cz),lx=P.p.x-cx*16,lz=P.p.z-cz*16;
  if(P.p.y<fy+.5||P.p.y>fy+5.5||lx<3||lx>14||lz<3||lz>14)return;const key=cx+','+cz;ST.vaults=ST.vaults||[];if(ST.vaults.includes(key))return;
  ST.vaults.push(key);dirtySave=true;toast('💠 地窖的守護者醒來了！',true);snd('portal');
  if(survival()){for(const[x,z]of[[4.5,8.5],[12.5,8.5],[8.5,4.5]])spawnMob('wisp',cx*16+x,fy+3,cz*16+z);spawnMob('mspider',cx*16+8.5,fy+1.05,cz*16+11.5)}}
