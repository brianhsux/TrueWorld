'use strict';
/* 秘境天空城：漂浮在秘境高空的城堡。外圍有城牆和四座紫水晶尖頂的塔樓，中央的主堡裡放著藏書和天空寶箱。
   只能騎掃帚、閃現或搭方塊上去 */
const SCX=MX-70,SCZ=MZ+50,SCY=72,SCR=16;const cityKeys=new Set();
function skyCity(ch){const X0=ch.cx*CS,Z0=ch.cz*CS;if(X0+16<SCX-SCR-3||X0>SCX+SCR+3||Z0+16<SCZ-SCR-3||Z0>SCZ+SCR+3)return;const d=ch.data;
  const S=(x,y,z,b)=>{if(y>0&&y<H)d[x+z*CS+y*CSCS]=b},G=(x,y,z)=>d[x+z*CS+y*CSCS];
  const towers=[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>[SCX+a*10,SCZ+b*10]);
  for(let z=0;z<CS;z++)for(let x=0;x<CS;x++){const wx=X0+x,wz=Z0+z,dx=wx-SCX,dz=wz-SCZ,r=Math.hypot(dx,dz),R=SCR+Math.sin(Math.atan2(dz,dx)*5)*1.2;if(r>R+.5)continue;
    // 浮島
    const th=Math.floor((R-r)*.8)+2+Math.floor(hash(wx,7,wz)*3);for(let y=SCY-th;y<=SCY;y++)S(x,y,z,y===SCY?(Math.abs(dx)<=1||Math.abs(dz)<=1?COBBLE:MGRASS):y>SCY-3?DIRT:(hash(wx,y,wz)<.06?MCRYST:STONE));
    // 城牆
    if(r>=12.5&&r<13.5){const gate=dz<0&&Math.abs(dx)<=1.2;for(let y=SCY+1;y<=SCY+4;y++)S(x,y,z,gate&&y<=SCY+3?AIR:SBRICK);if(!gate&&(Math.floor(Math.atan2(dz,dx)*8)%2===0))S(x,SCY+5,z,SBRICK)}
    // 塔樓
    for(const[tx,tz]of towers){const tr=Math.hypot(wx-tx,wz-tz);if(tr<=2.3){for(let y=SCY+1;y<=SCY+11;y++)S(x,y,z,tr>1.4?((y-SCY)%4===2&&tr<2.3&&hash(wx,y,wz)<.4?GLASS:SBRICK):AIR);
        for(let k=0;k<4;k++)if(tr<=2.6-k*.7)S(x,SCY+12+k,z,AMETHYST);if(tr<.6){S(x,SCY+16,z,MCRYST);S(x,SCY+1,z,LANTERN)}}}
    // 主堡
    const ax=Math.abs(dx),az=Math.abs(dz);if(ax<=5&&az<=5){const wall=ax===5||az===5;
      for(let y=SCY+1;y<=SCY+8;y++){const door=dz===-5&&ax<=1&&y<=SCY+3,win=wall&&(y===SCY+3||y===SCY+6)&&(ax===2||az===2);S(x,y,z,wall?(door?AIR:win?GLASS:SBRICK):AIR)}
      S(x,SCY+9,z,ax<=4&&az<=4?AMETHYST:SBRICK);if(ax+az<=3)S(x,SCY+10,z,AMETHYST);if(ax+az<=1)S(x,SCY+11,z,AMETHYST);if(ax===0&&az===0){S(x,SCY+12,z,MCRYST);S(x,SCY+13,z,MCRYST)}
      if(!wall){S(x,SCY,z,(ax+az)%2?SBRICK:AMETHYST);if(az===4&&ax<=3)S(x,SCY+1,z,BOOKSH);if(az===4&&ax<=3&&ax%2)S(x,SCY+2,z,BOOKSH);if(ax===0&&az===0)S(x,SCY+4,z,LANTERN)}}}
  for(const[cx,cz,f]of[[SCX-3,SCZ+3,2],[SCX+3,SCZ+3,2],[SCX,SCZ+2,2]]){const lx=cx-X0,lz=cz-Z0;if(lx<0||lx>=CS||lz<0||lz>=CS)continue;S(lx,SCY+1,lz,CHEST);const key=MK(cx,SCY+1,cz);cityKeys.add(key);if(!meta.has(key))meta.set(key,f)}}
const CLOOT=[[DIAMOND,2,4,.7],[EMERALD,4,10,.8],[MANASHARD,6,14,.9],[MTOME,1,1,.6],[SUMCRYST,1,1,.3],[PO_ARC,1,2,.5],[PO_SLOW,1,2,.5],[GRIM,1,1,.2],[BROOM,1,1,.2],[WARCH,1,1,.1],[MSEED,3,6,.5],[MDEGG,1,1,.25]];
function fillCity(c){for(const[id,a,b,p]of CLOOT)if(Math.random()<p){let i;do i=Math.random()*27|0;while(c.s[i]);c.s[i]={id,n:a+Math.floor(Math.random()*(b-a+1))}}achieve('skycity')}
let cityT=0,citySeen=false;
function tickSkyCity(dt){cityT-=dt;if(cityT>0)return;cityT=2;if(!inMagic(P.p.x))return;const d=Math.hypot(P.p.x-SCX,P.p.z-SCZ);
  if(d<110&&!citySeen&&!(ST.citySeen)){citySeen=true;ST.citySeen=1;toast('☁️ 天空中好像漂著一座城堡……',true)}
  if(d<14&&Math.abs(P.p.y-SCY-1)<3)achieve('skycity_in');
  if(!ST.wardenDone&&survival()&&Math.abs(P.p.x-SCX-.5)<4.5&&Math.abs(P.p.z-SCZ-.5)<4.5&&Math.abs(P.p.y-SCY-1)<2.5)summonWarden()}
