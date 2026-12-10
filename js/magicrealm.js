'use strict';
/* 魔法秘境：用「秘境之鑰」進出的另一個維度。紫色暮光的天空永遠掛著星星，地上長著紫晶草、銀白樹皮與會發光的水晶樹，天上漂著浮空島，地底藏著魔力水晶。在秘境裡法力回復速度是三倍 */
const MX=30000,MZ=0,MSEA=37;const inMagic=x=>x>=25000&&x<45000;
function magicH(x,z){return Math.floor(41+N.a.n3(x/52,3,z/52)*11+N.b.n3(x/17,5,z/17)*3)}
function magicFill(ch){const d=ch.data,X0=ch.cx*CS,Z0=ch.cz*CS,S=(x,y,z,b)=>{if(y>0&&y<H&&x>=0&&x<CS&&z>=0&&z<CS)d[x+z*CS+y*CSCS]=b};
  for(let z=0;z<CS;z++)for(let x=0;x<CS;x++){const wx=X0+x,wz=Z0+z,h=magicH(wx,wz);
    for(let y=0;y<=h;y++){let b;if(y===0)b=BEDROCK;else if(y<h-3){b=STONE;const r=hash(wx,y,wz);if(r<.014&&y<h-5)b=MCRYST;else if(r<.02&&y<40)b=AMETHYST}else if(y<h)b=DIRT;else b=h<=MSEA?SAND:MGRASS;d[x+z*CS+y*CSCS]=b}
    for(let y=h+1;y<=MSEA;y++)d[x+z*CS+y*CSCS]=WATER;
    // 浮空島
    const fi=Math.hypot(wx-MX+70,wz-MZ-50)<34?0:N.c.n3(wx/38,9,wz/38);if(fi>.42){const th=Math.floor((fi-.42)*40),top=74+Math.floor(N.d.n3(wx/30,2,wz/30)*6);for(let y=top-th;y<=top;y++)d[x+z*CS+y*CSCS]=y===top?MGRASS:y>top-2?DIRT:(hash(wx,y,wz)<.05?MCRYST:STONE)}
    // 地表裝飾
    if(h>MSEA){const r=hash(wx,51,wz);if(r<.005)S(x,h+1,z,MCRYST);else if(r<.011)S(x,h+1,z,GSHROOM);else if(r<.05)S(x,h+1,z,[FLOWER_B,FLOWER_Y,TALLGRASS,TALLGRASS][Math.floor(r*80)%4])}}
  // 水晶樹：鄰近區塊的樹也要畫進來，才不會被切掉
  for(let wz=Z0-3;wz<Z0+CS+3;wz++)for(let wx=X0-3;wx<X0+CS+3;wx++){if(hash(wx,77,wz)>=.011)continue;if(Math.hypot(wx-MX-24,wz-MZ-10)<10)continue;const h=magicH(wx,wz);if(h<=MSEA+1)continue;
    const th=5+Math.floor(hash(wx,78,wz)*3),lx=wx-X0,lz=wz-Z0;
    for(let dy=-2;dy<=2;dy++){const rad=dy===2?1:dy===-2?2:3;for(let dz=-rad;dz<=rad;dz++)for(let dx=-rad;dx<=rad;dx++){if(dx*dx+dz*dz+dy*dy>rad*rad+2)continue;const X=lx+dx,Y=h+th+dy,Z=lz+dz;if(X>=0&&X<CS&&Z>=0&&Z<CS&&d[X+Z*CS+Y*CSCS]===AIR)S(X,Y,Z,MLEAVES)}}
    for(let y=1;y<=th;y++)S(lx,h+y,lz,MLOG)}
  wizardTower(ch);vaultGen(ch);elfGen(ch);libGen(ch);skyCity(ch)}
/* 進出秘境 */
let pendingMagic=null;
function useRealmKey(){if(P.riding||dead)return;const back=inMagic(P.p.x);const to=back?{x:P.spawn[0]+.5,z:P.spawn[2]+.5}:{x:MX+.5,z:MZ+.5};
  for(let i=0;i<20;i++)glowBurst(P.p.x,P.p.y+i*.1,P.p.z,[0xc070ff,0x70e0ff,0xffffff][i%3],3,1.2);
  pendingMagic=to;P.p.set(to.x,H-4,to.z);P.v.set(0,0,0);P.fallY=null;ready=false;tkey='';snd('portal');swing();
  for(const m of[...mobs])if(!m.tame&&!m.owned&&!m.label&&!m.D.free)removeMob(m);for(const m of mobs)if(m.tame&&!m.sit)m.p.set(to.x,H-4,to.z+1)}
function tickMagicRealm(dt){P.manaRegen=inMagic(P.p.x)?2.4:0;
  if(pendingMagic&&ready){const{x,z}=pendingMagic;pendingMagic=null;let y=H-2;while(y>1&&!SOLID[getBlock(Math.floor(x),y-1,Math.floor(z))])y--;
    P.p.set(x,y+.01,z);P.v.set(0,0,0);P.fallY=null;P.portalCD=3;
    if(inMagic(x)){achieve('realm');toast('✨ 你來到了魔法秘境',true)}else toast('回到主世界')}
  // 星光粒子
  if(inMagic(P.p.x)&&Math.random()<dt*6){const a=Math.random()*6.28,r=4+Math.random()*14;glowBurst(P.p.x+Math.sin(a)*r,P.p.y+1+Math.random()*6,P.p.z+Math.cos(a)*r,[0xc8a0ff,0x90f0ff,0xffe0ff][Math.floor(Math.random()*3)],1,.15)}}
function useManaShard(){if(survival()){if(P.mana>=maxMana()-.5){toast('法力已經是滿的');return}useSelected(1)}P.mana=Math.min(maxMana(),(P.mana||0)+8);glowBurst(P.p.x,P.p.y+1,P.p.z,0x70c0ff,14,1.2);snd('xp');swing();refreshHUD()}
