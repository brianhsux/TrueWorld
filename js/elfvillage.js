'use strict';
/* 精靈村落：秘境裡零星分布的小村子。三座紫晶樹幹搭成的圓頂小屋圍著一座月光花池，住著兩位尖耳朵的精靈，可以跟他們交易種子、藥水和魔力水晶 */
const elfMobs=new Map();
function isElfV(cx,cz){if(hash(cx,611,cz)>=.035||isVault(cx,cz))return false;const x=cx*16+8,z=cz*16+8;if(Math.hypot(x-MX-24,z-MZ-10)<=40||Math.hypot(x-SCX,z-SCZ)<=40||magicH(x,z)<=MSEA+2)return false;
  for(const[a,b]of[[-8,-8],[8,-8],[-8,8],[8,8],[0,0]])if(N.c.n3((x+a)/38,9,(z+b)/38)>.36)return false;return true}
function elfGen(ch){const cx=ch.cx,cz=ch.cz;if(!isElfV(cx,cz))return;const d=ch.data,X0=cx*CS,Z0=cz*CS,g=magicH(X0+8,Z0+8);if(g+12>=H)return;
  const S=(x,y,z,b)=>{if(x>=0&&x<CS&&z>=0&&z<CS&&y>0&&y<H)d[x+z*CS+y*CSCS]=b};
  for(let z=1;z<=14;z++)for(let x=1;x<=14;x++){for(let y=g-4;y<g;y++)S(x,y,z,DIRT);S(x,g,z,MGRASS);for(let y=g+1;y<=g+9;y++)S(x,y,z,AIR)}
  // 月光花池
  for(let z=6;z<=10;z++)for(let x=6;x<=10;x++){const r=Math.hypot(x-8,z-8);if(r<1.6)S(x,g,z,WATER);else if(r<2.9){S(x,g,z,MGRASS);S(x,g+1,z,MOON2)}}
  // 小屋
  for(const[hx,hz]of[[4,4],[12,4],[8,12]]){const dx0=8-hx,dz0=8-hz,dl=Math.hypot(dx0,dz0),fx=dx0/dl,fz=dz0/dl;
    for(let z=hz-3;z<=hz+3;z++)for(let x=hx-3;x<=hx+3;x++){const r=Math.hypot(x-hx,z-hz);if(r>3.2)continue;
      const door=((x-hx)*fx+(z-hz)*fz)>2&&Math.abs((x-hx)*fz-(z-hz)*fx)<.8;
      for(let y=g+1;y<=g+6;y++){const R=y<=g+3?2.6:2.6-(y-g-3)*.8;if(r<=R+.5&&r>R-.6){if(!(door&&y<=g+2))S(x,y,z,y<=g+3?MLOG:MLEAVES)}}
      if(r<2.2)S(x,g,z,PLANKS)}
    S(hx,g+5,hz,MCRYST);S(hx,g+6,hz,MLEAVES);S(hx-1,g+1,hz-1,BOOKSH)}
  for(const[x,z]of[[1,8],[14,8],[8,1]]){S(x,g+1,z,MLOG);S(x,g+2,z,MCRYST)}}
PROF.elf={name:'精靈',col:0x3aa870,trades:[[[EMERALD,1],[MSEED,6]],[[EMERALD,6],[FBOTTLE,1]],[[MPETAL,6],[EMERALD,1]],[[EMERALD,2],[PO_SLOW,1]],[[EMERALD,3],[PO_INVIS,1]],[[EMERALD,1],[MANASHARD,3]],[[EMERALD,2],[PO_MANA,2]],[[EMERALD,4],[WHEAL,1]],[[EMERALD,6],[PWING,1]],[[EMERALD,1],[MSAPL,2]]]};
let elfT=0;
function tickElves(dt){elfT-=dt;if(elfT>0)return;elfT=3;if(!inMagic(P.p.x))return;const pcx=Math.floor(P.p.x/16),pcz=Math.floor(P.p.z/16);
  for(let cz=pcz-2;cz<=pcz+2;cz++)for(let cx=pcx-2;cx<=pcx+2;cx++){if(!isElfV(cx,cz))continue;const key=cx+','+cz;let list=(elfMobs.get(key)||[]).filter(m=>mobs.includes(m)&&!m.dead);
    const X=cx*16+8,Z=cz*16+8,g=magicH(X,Z);if(!loadedAt(X,Z)){elfMobs.set(key,list);continue}if(typeof addPOI==='function')addPOI('🧝 精靈村',X,Z);if(!ST.elfSeen){ST.elfSeen=1;toast('🧝 你發現了一座精靈村落！',true);achieve('elfvillage')}
    while(list.length<2){const i=list.length,mb=spawnMob('villager',X+(i?2.5:-2.5)+.5,g+1.05,Z+3.5);if(!mb)break;mb.prof='elf';mb.R.mats[0].color.setHex(PROF.elf.col);mb.home=[X+.5,g+1,Z+.5];
      const em=new THREE.MeshLambertMaterial({color:0xf0c8a0}),hd=mb.R.head||mb.R.root,hy=mb.R.head?.25:1.8;for(const s of[-1,1]){const e=new THREE.Mesh(new THREE.BoxGeometry(.08,.1,.35),em);e.position.set(s*.3,hy+.08,-.02);e.rotation.set(.5,0,s*.5);hd.add(e)}
      const cap=new THREE.Mesh(new THREE.BoxGeometry(.56,.12,.56),new THREE.MeshLambertMaterial({color:0x2a7a50}));cap.position.y=mb.R.head?.55:2.05;hd.add(cap);list.push(mb)}
    elfMobs.set(key,list)}}
