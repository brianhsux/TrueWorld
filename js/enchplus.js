'use strict';
/* 附魔擴充：十二種新附魔。說明寫在 desc，附魔台會顯示。not 是互斥的附魔，附上新的會蓋掉舊的 */
Object.assign(ENCH,{
  silk:{name:'絲綢之觸',max:1,ok:k=>k==='pick'||k==='axe'||k==='shovel',not:'luck'},
  vein:{name:'連鎖採集',max:3,ok:k=>k==='pick'||k==='axe'},
  leech:{name:'吸血',max:2,ok:k=>k==='sword'},
  knock:{name:'擊退',max:2,ok:k=>k==='sword'},
  loot:{name:'掠奪',max:3,ok:k=>k==='sword'},
  breath:{name:'水肺',max:3,ok:(k,sl)=>k==='armor'&&sl===0},
  thorns:{name:'荊棘',max:3,ok:(k,sl)=>k==='armor'&&sl===1},
  feather:{name:'輕落',max:4,ok:(k,sl)=>k==='armor'&&sl===3},
  swift:{name:'疾行',max:3,ok:(k,sl)=>k==='armor'&&sl===3},
  multi:{name:'多重箭',max:1,ok:k=>k==='bow'},
  flame:{name:'烈焰箭',max:1,ok:k=>k==='bow'},
  inf:{name:'無限',max:1,ok:k=>k==='bow'}});
ENCH.luck.not='silk';
Object.entries({eff:'挖得更快',sharp:'傷害更高',fire:'讓敵人著火',unb:'更耐用',prot:'受傷更少',power:'箭更痛',lure:'魚更快上鉤',luck:'多掉東西',arcane:'法術更強',
  silk:'挖到方塊原樣',vein:'相連的礦和樹一起採',leech:'打中有機會回血',knock:'把敵人打更遠',loot:'敵人多掉東西',breath:'水裡憋氣更久',thorns:'打你的會受傷',feather:'摔落傷害減少',swift:'走得更快',multi:'一次射三支箭',flame:'讓目標著火',inf:'有一支箭就射不完'}).forEach(([k,d])=>ENCH[k].desc=d);
const wornEnch=(sl,k)=>enchOf(armor[sl],k);
/* 絲綢之觸：這些方塊會原樣掉落 */
const SILK=new Set([GRASS,STONE,GLASS,LEAVES,PINE,PINKLEAF,MPL,MPL+1,MPL+2,MLEAVES,COAL,DIAORE,EMORE,QORE,SALTORE,CHORE,GLOW,ICE,BOOKSH,SNOW,MGRASS,MCRYST,AMCLUSTER,MELON,MCAP_R,MCAP_B]);
const silky=b=>SILK.has(b)&&enchOf(inv[slot],'silk')>0;
/* 連鎖採集：挖掉一塊後，相連的同種礦石或樹幹接著一塊塊掉。樹幹要連著樹葉才算，免得拆掉木屋 */
const VEINORE=new Set([COAL,IRON,GOLD,DIAORE,EMORE,QORE,SALTORE,CHORE,CUORE,MCRYST]),VEINLOG=new Set([LOG,MLOG,...Object.keys(WOODOF).map(Number).filter(isLog)]),VLEAF=new Set([LEAVES,PINE,PINKLEAF,MPL,MPL+1,MPL+2,MLEAVES]);
let veinQ=[],veinTool=null,veinT=0,veining=false;
function veinFind(x,y,z,b,max){const seen=new Set([MK(x,y,z)]),q=[[x,y,z]],out=[];let leaf=false;
  for(let i=0;i<q.length&&i<200;i++){const[cx,cy,cz]=q[i];for(let dy=-1;dy<=1;dy++)for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const nx=cx+dx,ny=cy+dy,nz=cz+dz,k=MK(nx,ny,nz);if(seen.has(k))continue;const n=getBlock(nx,ny,nz);if(VLEAF.has(n))leaf=true;if(n!==b)continue;seen.add(k);q.push([nx,ny,nz]);if(out.length<max)out.push([nx,ny,nz])}}
  return VEINLOG.has(b)&&!leaf?[]:out}
function veinStart(h){const s=inv[slot],l=enchOf(s,'vein');if(!l||veining||!(VEINORE.has(h.b)||VEINLOG.has(h.b))||!canHarvest(h.b))return;
  const t=toolOf(s);if(!t||VEINLOG.has(h.b)!==(t.type==='axe'))return;
  veinQ=veinFind(h.x,h.y,h.z,h.b,[0,4,9,20][l]).map(p=>[...p,h.b]);veinTool=s;veinT=.05;if(veinQ.length)achieve('vein')}
function tickVein(dt){if(!veinQ.length)return;if(inv[slot]!==veinTool||dead){veinQ=[];return}
  veinT-=dt;if(veinT>0)return;veinT=.06;const[x,y,z,b]=veinQ.shift();if(getBlock(x,y,z)!==b)return;veining=true;try{breakBlock({x,y,z,b})}finally{veining=false}}
/* 劍的三種新附魔都掛在 attackMob 上 */
function thornsHit(mb){const l=wornEnch(1,'thorns');if(!l||!survival()||dead||mb.dead||Math.random()>.2+l*.2)return;hurtMob(mb,1+l,P.p);burst(mb.p.x-.5,mb.p.y+mb.D.h*.5,mb.p.z-.5,CACTUS,5,.7)}
{const bb=breakBlock;breakBlock=function(h){bb(h);veinStart(h)};
  const am=attackMob;attackMob=function(mb){const s=inv[slot],hp=mb.hp,was=mb.dead,le=enchOf(s,'leech'),kn=enchOf(s,'knock'),lo=enchOf(s,'loot');am(mb);
    if(kn&&!mb.D.boss){mb.v.x*=1+kn*.45;mb.v.z*=1+kn*.45}
    if(le&&mb.hp<hp&&survival()&&P.hp<20&&Math.random()<.2+le*.15){P.hp=Math.min(20,P.hp+1);statsDirty=true;glowBurst(P.p.x,P.p.y+1,P.p.z,0xe04050,4,.4)}
    if(lo&&mb.dead&&!was&&survival()&&!mb.baby)for(const[id,,b]of mb.D.drops)if(id!==BOW&&b>0&&Math.random()<lo*.25)spawnItem(id,1,mb.p.x,mb.p.y+.5,mb.p.z)}}
/* 多重箭：左右各多一支，不能撿回 */
function bowExtras(s,dir){const first=arrows[arrows.length-1],fl=enchOf(s,'flame'),inf=enchOf(s,'inf'),L=[first];
  if(enchOf(s,'multi')){for(const a of[-.13,.13]){const d=dir.clone().applyAxisAngle(new THREE.Vector3(0,1,0),a);shootArrow(first.p.clone(),d,34,'player');const n=arrows[arrows.length-1];n.pow=first.pow;n.lost=true;L.push(n)}achieve('multi')}
  for(const a of L){if(fl)a.flame=true;if(inf)a.lost=true}}
