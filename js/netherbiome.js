'use strict';
/* 異界地形：在原本的灰燼荒原之外，加上緋紅菌林、靈魂谷和玄武岩洲，各有自己的地表、植物、生物和天色。
   已經蓋過東西的舊區塊維持原樣（ST.nbk 記得哪些區塊用了新地形）
   灰燼住民：住在緋紅菌林的和平居民，給他金錠會丟回隨機的東西 */
const NBN={ash:'灰燼荒原',crim:'緋紅菌林',soul:'靈魂谷',bas:'玄武岩洲'};
function nbio(x,z){const b=N.b.n3(x/75,3.1,z/75);if(b>.42)return'bas';const a=N.a.n3(x/95,7.3,z/95);return a>.12?'crim':a<-.2?'soul':'ash'}
function netherDress(ch){const ck=K(ch.cx,ch.cz),L=ST.nbk||(ST.nbk={});if(!L[ck]){if(edits.get(ck))return;L[ck]=1}
  const d=ch.data,X0=ch.cx*CS,Z0=ch.cz*CS,I=(x,y,z)=>x+z*CS+y*CSCS;
  for(let z=0;z<CS;z++)for(let x=0;x<CS;x++){const wx=X0+x,wz=Z0+z,B=nbio(wx,wz);if(B==='ash')continue;
    for(let y=H-8;y>26;y--){if(d[I(x,y,z)]!==ASH||d[I(x,y+1,z)]!==AIR)continue;const r=hash(wx,y+61,wz),up=k=>d[I(x,y+k,z)]===AIR;
      if(B==='crim'){d[I(x,y,z)]=NYLIUM;
        if(r<.022&&x>1&&x<14&&z>1&&z<14){const th=4+Math.floor(hash(wx,y+62,wz)*4);let ok=true;for(let k=1;k<=th+2;k++)if(!up(k)){ok=false;break}
          if(ok){for(let k=1;k<=th;k++)d[I(x,y+k,z)]=RSTEM;for(let k=th-1;k<=th+1;k++){const R=k===th+1?1:2;for(let a=-R;a<=R;a++)for(let b=-R;b<=R;b++){if(Math.abs(a)===2&&Math.abs(b)===2||k===th-1&&Math.abs(a)<2&&Math.abs(b)<2)continue;const i=I(x+a,y+k,z+b);if(d[i]===AIR)d[i]=hash(wx+a,y+k,wz+b)<.09?GLOW:RWART}}}}
        else if(r<.11)d[I(x,y+1,z)]=RFUNG}
      else if(B==='soul'){for(let k=0;k<3;k++)if(d[I(x,y-k,z)]===ASH)d[I(x,y-k,z)]=SOULS;if(r<.018)d[I(x,y+1,z)]=BFIRE}
      else{for(let k=0;k<4;k++)if(d[I(x,y-k,z)]===ASH)d[I(x,y-k,z)]=BASALT;if(r<.07){const th=1+Math.floor(hash(wx,y+63,wz)*4);for(let k=1;k<=th&&up(k);k++)d[I(x,y+k,z)]=BASALT}}}}}
/* 天色和色調慢慢過渡 */
const NBC={ash:[0x3a0c08,1,.55,.42],crim:[0x5a1018,1.5,.95,.85],soul:[0x123a46,1.05,1.3,1.45],bas:[0x3a3036,1.35,1.15,1.1]},nbCol=new THREE.Color(0x3a0c08),nbTmp=new THREE.Color(),nbTint=[1,.55,.42];let nbCur='ash',nbT=0;
function netherSky(dt){nbT-=dt;if(nbT<=0){nbT=.5;nbCur=nbio(Math.floor(P.p.x),Math.floor(P.p.z))}const c=NBC[nbCur],k=Math.min(1,dt*1.2);nbCol.lerp(nbTmp.setHex(c[0]),k);for(let i=0;i<3;i++)nbTint[i]+=(c[i+1]-nbTint[i])*k;return nbCol}
/* 依地形挑怪物；回傳 [種類, 站的方塊] */
const NBG=new Set([ASH,NYLIUM,SOULS,BASALT]);
function netherMob(x,z){const B=nbio(x,z),r=Math.random();return B==='crim'?(r<.7?'redboar':'ghoul'):B==='soul'?(r<.75?'skeleton':'ghoul'):B==='bas'?(r<.7?'mslime':'ghoul'):'ghoul'}
let ashT=0;
function tickAshkin(dt){ashT-=dt;if(ashT>0)return;ashT=4;if(!inNether(P.p.x)||!ready)return;let n=0;for(const m of mobs)if(m.type==='ashkin')n++;if(n>=3)return;
  const a=Math.random()*6.28,r=14+Math.random()*20,x=Math.floor(P.p.x+Math.sin(a)*r),z=Math.floor(P.p.z+Math.cos(a)*r);if(!loadedAt(x,z)||nbio(x,z)!=='crim')return;
  for(let y=Math.min(H-8,Math.floor(P.p.y)+12);y>27;y--)if(getBlock(x,y-1,z)===NYLIUM&&!SOLID[getBlock(x,y,z)]&&getBlock(x,y+1,z)===AIR){spawnMob('ashkin',x+.5,y+.05,z+.5);return}}
const BARTER=[[PEARL,1,2,14],[GLOWDUST,3,8,14],[QUARTZ,2,6,14],[PO_FIRE,1,1,10],[OBSIDIAN,1,3,10],[STRING,3,8,10],[WINDB,2,5,9],[ARROW,6,14,10],[LEATHER,2,5,8],[RFUNG,2,5,8],[EMERALD,1,2,6],[CORE,1,1,2]];
/* 對灰燼住民使用金錠：他端詳一下，丟回隨機的東西 */
function barter(mb,s){if(mb.type!=='ashkin')return false;if(!s||s.id!==GINGOT){toast('灰燼住民喜歡金錠，拿著金錠點他看看');return true}
  if(mb.bartT>performance.now()){toast('他還在端詳上一塊金錠');return true}if(mb.panic>0){toast('他嚇到了，等他冷靜下來');return true}
  if(survival())useSelected(1);refreshHUD();swing();snd('pop');mb.bartT=performance.now()+1400;mb.wanderT=1.5;mb.move=false;mb.dir=Math.atan2(P.p.x-mb.p.x,P.p.z-mb.p.z);glowBurst(mb.p.x,mb.p.y+1.6,mb.p.z,0xffd040,6,.6);
  setTimeout(()=>{if(mb.dead||!mobs.includes(mb))return;let t=Math.random()*BARTER.reduce((a,b)=>a+b[3],0),g=BARTER[0];for(const b of BARTER){t-=b[3];if(t<0){g=b;break}}
    const dx=P.p.x-mb.p.x,dz=P.p.z-mb.p.z,l=Math.hypot(dx,dz)||1;spawnItem(g[0],g[1]+Math.floor(Math.random()*(g[2]-g[1]+1)),mb.p.x,mb.p.y+1.3,mb.p.z,dx/l*3,3,dz/l*3);snd('pop');achieve('barter');ST.barters=(ST.barters||0)+1;if(ST.barters>=20)achieve('barter20')},1300);return true}
