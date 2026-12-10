'use strict';
/* 法師塔：秘境出生點附近矗立著一座石磚高塔，塔頂是紫水晶尖頂與發光的魔力水晶。塔裡住著戴尖帽的秘境法師，
   可以用綠寶石和魔力水晶交換法杖、法力之書（永久提升法力上限）與只有他會做的星落法杖 */
const WTX=MX+24,WTZ=MZ+10,WTR=4,WTH=16;let wizMob=null,wizT=0;
function wizardTower(ch){const d=ch.data,X0=ch.cx*CS,Z0=ch.cz*CS;if(Math.abs(X0+8-WTX)>14||Math.abs(Z0+8-WTZ)>14)return;const g=magicH(WTX,WTZ);
  for(let z=0;z<CS;z++)for(let x=0;x<CS;x++){const wx=X0+x,wz=Z0+z,dx=wx-WTX,dz=wz-WTZ,r=Math.hypot(dx,dz),S=(y,b)=>{if(y>0&&y<H)d[x+z*CS+y*CSCS]=b};
    if(r>WTR+.5+3)continue;
    // 地基
    if(r<=WTR+1.5)for(let y=g-3;y<=g;y++)S(y,y===g?SBRICK:STONE);
    if(r<=WTR+.5){for(let y=g+1;y<=g+WTH;y++){const wall=r>WTR-.5;
        if(wall){const door=dz<-WTR+1.2&&Math.abs(dx)<1&&y<=g+2,win=(y-g)%5===3&&(Math.abs(dx)<1||Math.abs(dz)<1)&&!door;S(y,door?AIR:win?GLASS:(hash(wx,y,wz)<.12?COBBLE:SBRICK))}
        else{S(y,AIR);if((y-g)%8===0&&y>g+1&&r<WTR-1.5)S(y,PLANKS);if(y===g+1&&r>WTR-1.6&&Math.abs(dz)>1)S(y,BOOKSH);if(y===g+2&&r>WTR-1.6&&Math.abs(dz)>1&&hash(wx,y,wz)<.5)S(y,BOOKSH)}}
      S(g+3,r<.6?LANTERN:d[x+z*CS+(g+3)*CSCS]);
      // 尖頂
      for(let k=0;k<6;k++){const rr=WTR+.5-k*.85;if(r<=rr)S(g+WTH+1+k,AMETHYST)}if(r<.6){S(g+WTH+7,MCRYST);S(g+WTH+8,MCRYST)}}
    // 塔前小路
    if(dz<-WTR&&dz>=-WTR-3&&Math.abs(dx)<1.2){S(g,COBBLE);for(let y=g+1;y<=g+3;y++)S(y,AIR)}}}
function manaBonus(){return Math.min(30,(ST.manaUp||0)*5)+Math.min(20,(ST.starUp||0)*5)}
function useManaTome(){if((ST.manaUp||0)>=6){toast('你的法力已經修練到極限了');return}if(survival())useSelected(1);ST.manaUp=(ST.manaUp||0)+1;P.mana=maxMana();
  for(let i=0;i<4;i++)glowBurst(P.p.x,P.p.y+.5+i*.4,P.p.z,0x80b0ff,12,1.2);snd('levelup');swing();toast('📘 法力上限提升到 '+maxMana()+'！',true);achieve('tome');statsDirty=true;dirtySave=true;refreshHUD()}
function tickWizard(dt){wizT-=dt;if(wizT>0)return;wizT=3;if(!inMagic(P.p.x))return;
  const d=Math.hypot(P.p.x-WTX,P.p.z-WTZ);if(d>48)return;if(wizMob&&mobs.includes(wizMob)&&!wizMob.dead)return;
  const g=magicH(WTX,WTZ);if(!loadedAt(WTX,WTZ)||getBlock(WTX,g+1,WTZ)!==AIR)return;
  const mb=spawnMob('villager',WTX+.5,g+1.05,WTZ+1.5);mb.prof='wizard';mb.R.mats[0].color.setHex(PROF.wizard.col);mb.home=[WTX+.5,g+1,WTZ+.5];mb.wanderT=1e9;mb.move=false;wizMob=mb;
  const hm=new THREE.MeshLambertMaterial({color:0x3a1a7a}),st=new THREE.MeshLambertMaterial({color:0xffe070,emissive:0x806010});const hat=new THREE.Group();
  for(let i=0;i<4;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(.72-i*.17,.16,.72-i*.17),hm);b.position.y=i*.15;hat.add(b)}const brim=new THREE.Mesh(new THREE.BoxGeometry(.9,.05,.9),hm);brim.position.y=-.06;hat.add(brim);
  const star=new THREE.Mesh(new THREE.BoxGeometry(.1,.1,.03),st);star.position.set(0,.2,.3);hat.add(star);hat.position.y=(mb.R.head?.55:2.05);(mb.R.head||mb.R.root).add(hat)}
/* 星落法杖：在準心處降下五顆星星，範圍傷害 */
function castStarfall(S){S=S||SPELLS[WSTAR];const h=ray(32);let tx,ty,tz;
  if(h){tx=h.x+.5;ty=h.y+1;tz=h.z+.5}else{const d=new THREE.Vector3();camera.getWorldDirection(d);const p=camera.position.clone().addScaledVector(d,24);tx=p.x;ty=p.y;tz=p.z}
  for(let i=0;i<5;i++){const a=i/5*6.28,r=i?1.6:0,x=tx+Math.cos(a)*r,z=tz+Math.sin(a)*r;const g=new THREE.Group();
    const core=new THREE.Mesh(new THREE.BoxGeometry(.3,.3,.3),new THREE.MeshBasicMaterial({color:0xfff6c0}));const halo=new THREE.Mesh(new THREE.BoxGeometry(.5,.5,.5),new THREE.MeshBasicMaterial({color:0xffc040,transparent:true,opacity:.5}));g.add(core,halo);
    g.position.set(x+3,ty+14+i*2,z+2);scene.add(g);bolts.push({g,kind:WSTAR,v:new THREE.Vector3(-3,-18,-2).multiplyScalar(.9),life:3,S})}snd('rocket')}
function starImpact(p,dmg){for(const m of mobs)if(!m.dead&&m.p.distanceTo(p)<2.8)hurtMob(m,dmg||S_STAR_DMG,p);camShake=Math.max(camShake||0,.15)}
const S_STAR_DMG=5;
PROF.wizard={name:'秘境法師',col:0x5a2a9a,trades:[[[MANASHARD,5],[EMERALD,1]],[[EMERALD,1],[MANASHARD,2]],[[EMERALD,4],[MTOME,1]],[[EMERALD,2],[WFIRE,1]],[[EMERALD,2],[WFROST,1]],[[EMERALD,4],[WGRAV,1]],[[EMERALD,3],[WPOLY,1]],[[EMERALD,3],[WVINE,1]],[[EMERALD,3],[WGUST,1]],[[EMERALD,4],[WDRAIN,1]],[[EMERALD,3],[WMIASMA,1]],[[EMERALD,10],[LPHYL,1]],[[EMERALD,3],[WHEAL,1]],[[EMERALD,4],[WBLINK,1]],[[EMERALD,5],[WSPIRIT,1]],[[EMERALD,4],[WWARD,1]],[[EMERALD,6],[WSTORM,1]],[[EMERALD,4],[WEARTH,1]],[[EMERALD,6],[GRIM,1]],[[EMERALD,5],[BROOM,1]],[[EMERALD,1],[MSEED,4]],[[EMERALD,3],[WAYST,1]],[[EMERALD,3],[ALCH,1]],[[EMERALD,2],[RSCROLL,3]],[[EMERALD,20],[MDEGG,1]],[[MANASHARD,16],[WSTAR,1]],[[EMERALD,2],[RKEY,1]]]};
