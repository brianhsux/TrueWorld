'use strict';
/* 秘境圖書館：魔法秘境地表偶爾會出現一座石磚圖書館，四面牆排滿書架、屋頂是層層內縮的紫水晶，天花板掛著水晶吊燈。
   中央有附魔台，兩旁的寶箱裡放著法術書、法力之書、回城卷軸和附了奧術的法杖。走進館內時，書頁會在空中飄舞 */
const libKeys=new Set();
function isLib(cx,cz){if(hash(cx,711,cz)>=.03||isVault(cx,cz)||isElfV(cx,cz))return false;const x=cx*16+8,z=cz*16+8;
  return Math.hypot(x-MX,z-MZ)>40&&Math.hypot(x-WTX,z-WTZ)>40&&Math.hypot(x-SCX,z-SCZ)>44&&magicH(x,z)>MSEA+2}
function libGen(ch){const cx=ch.cx,cz=ch.cz;if(!isLib(cx,cz))return;const d=ch.data,X0=cx*CS,Z0=cz*CS,h=magicH(X0+8,Z0+8);if(h+16>=70)return;
  const S=(x,y,z,b)=>{d[x+z*CS+y*CSCS]=b};
  for(let z=1;z<=14;z++)for(let x=1;x<=14;x++){const g=magicH(X0+x,Z0+z);for(let y=Math.min(g,h)-1;y<h;y++)S(x,y,z,y===h-1&&(x<2||x>13||z<2||z>13)?MGRASS:STONE);for(let y=h;y<=h+16;y++)S(x,y,z,AIR);if(x<2||x>13||z<2||z>13)S(x,h,z,MGRASS)}
  for(let z=2;z<=13;z++)for(let x=2;x<=13;x++){S(x,h,z,(x+z)%2?SBRICK:PLANKS);
    const edge=x===2||x===13||z===2||z===13,corner=(x===2||x===13)&&(z===2||z===13),mid=(x>=6&&x<=9)||(z>=6&&z<=9);
    if(edge)for(let y=h+1;y<=h+9;y++)S(x,y,z,corner?MLOG:(mid&&(y===h+3||y===h+4||y===h+7))?GLASS:SBRICK);
    else if(x===3||x===12||z===3||z===12){for(let y=h+1;y<=h+6;y++)S(x,y,z,BOOKSH);S(x,h+7,z,y0(x,z))}
    S(x,h+9,z,SBRICK)}
  function y0(x,z){return(x+z)%3?BOOKSH:MCRYST}
  for(let k=0;k<5;k++){const a=2+k,b=13-k;for(let z=a;z<=b;z++)for(let x=a;x<=b;x++)if(x===a||x===b||z===a||z===b)S(x,h+10+k,z,AMETHYST)}
  for(const[x,z]of[[7,7],[8,7],[7,8],[8,8]]){S(x,h+8,z,MLAMP)}
  for(let y=h+1;y<=h+2;y++){S(7,y,2,AIR);S(8,y,2,AIR);S(7,y,3,AIR);S(8,y,3,AIR)}
  S(7,h+1,8,ENCHANT);S(8,h+1,8,ENCHANT);
  for(const[x,z]of[[5,10],[10,10]]){S(x,h+1,z,CHEST);const key=MK(X0+x,h+1,Z0+z);libKeys.add(key);if(!meta.has(key))meta.set(key,2)}}
const LLOOT=[[BOOKI,2,6,.8],[PAPER,4,10,.6],[MTOME,1,1,.5],[GRIM,1,1,.35],[RSCROLL,1,3,.6],[PO_MANA,1,2,.5],[EMERALD,2,5,.6],[MANASHARD,3,8,.7],[STARD,1,2,.2],[LPHYL,1,1,.15]];
function fillLib(c){for(const[id,a,b,p]of LLOOT)if(Math.random()<p){let i;do i=Math.random()*27|0;while(c.s[i]);c.s[i]={id,n:a+Math.floor(Math.random()*(b-a+1))}}
  if(Math.random()<.6){const ws=[WFIRE,WFROST,WBLINK,WHEAL,WSPIRIT,WEARTH,WSTORM,WGRAV,WPOLY,WTIME,WVINE,WGUST,WDRAIN,WMIASMA],w=ws[Math.random()*ws.length|0];let i;do i=Math.random()*27|0;while(c.s[i]);c.s[i]={id:w,n:1,e:{arcane:1+(Math.random()<.4?1:0)}}}}
let libT=0;
function tickLibrary(dt){libT-=dt;if(libT>0)return;libT=.25;if(!inMagic(P.p.x))return;const cx=Math.floor(P.p.x/16),cz=Math.floor(P.p.z/16);if(!isLib(cx,cz))return;
  const h=magicH(cx*16+8,cz*16+8),lx=P.p.x-cx*16,lz=P.p.z-cz*16;if(lx<3||lx>13||lz<3||lz>13||P.p.y<h||P.p.y>h+9)return;
  for(let k=0;k<3;k++){const x=cx*16+4+Math.random()*8,z=cz*16+4+Math.random()*8;glowBurst(x,h+2+Math.random()*5,z,Math.random()<.7?0xfff4d8:0xc0a0ff,1,.25)}
  const key=cx+','+cz;ST.libs=ST.libs||[];if(!ST.libs.includes(key)){ST.libs.push(key);dirtySave=true;toast('📚 你走進了一座古老的秘境圖書館',true);snd('levelup');achieve('library')}}
