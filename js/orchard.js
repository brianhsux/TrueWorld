'use strict';
/* 果園：四種果樹苗種在草地或泥土上，長大後果子會掛在樹葉下面，對著果子按使用鍵就能摘，過一陣子會再長。
   每種水果有盛產的季節，盛產時長得快很多。樹記在 ST.orch：s 是還沒長大的苗 {位置:種類}，t 是長好的樹 [x,y,z,種類,樹高] */
const ORCK=[{n:'蘋果',b:FRU,it:APPLE,sea:2,col:[214,48,40]},{n:'桃子',b:FRU+1,it:PEACH,sea:1,col:[255,160,130]},{n:'橘子',b:FRU+2,it:ORANGE,sea:3,col:[250,150,30]},{n:'櫻桃',b:FRU+3,it:CHERRY,sea:0,col:[200,20,50]}];
const orc=()=>ST.orch||(ST.orch={s:{},t:[]});let orcT=0,orcIdx=0;
const isFruit=b=>b>=FRU&&b<FRU+4;
function plantFruit(h,k){if(!h||h.n[1]!==1||h.b!==GRASS&&h.b!==DIRT){toast('果樹苗要種在草地或泥土上');return false}const x=h.x,y=h.y+1,z=h.z;if(getBlock(x,y,z)!==AIR)return false;
  if(!setBlock(x,y,z,SAPLING))return false;orc().s[MK(x,y,z)]=k;plants.set(MK(x,y,z),1);ST.placed++;dirtySave=true;if(survival())useSelected(1);snd('place');swing();achieve('fsap');return true}
/* 長成一棵：樹幹 3 到 4 格，圓圓的樹冠；空間不夠就等 */
function growFruit(x,y,z,k){const th=3+(Math.random()*2|0);for(let i=1;i<=th+2;i++){const b=getBlock(x,y+i,z);if(b!==AIR&&!isPlant(b)&&b!==LEAVES)return false}
  batch(()=>{for(let i=0;i<=th;i++)setBlock(x,y+i,z,LOG);for(let dy=0;dy<=3;dy++){const r=dy===3?1:dy===0?2:2.3;for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++){if(Math.hypot(a,c)>r||!a&&!c&&dy<1)continue;const b=getBlock(x+a,y+th-1+dy,z+c);if(b===AIR||isPlant(b)&&b!==TORCH)setBlock(x+a,y+th-1+dy,z+c,LEAVES)}}});
  delete orc().s[MK(x,y,z)];orc().t.push([x,y,z,k,th]);burst(x,y+2,z,LEAVES,18,2);dirtySave=true;for(let i=0;i<2;i++)growOne(orc().t[orc().t.length-1]);return true}
/* 果子掛在最下層樹葉的正下方 */
function growOne(t){const[x,y,z,k,th]=t,S=[];let n=0;for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++){if(!a&&!c)continue;const b=getBlock(x+a,y+th-2,z+c);if(isFruit(b))n++;else if(b===AIR&&getBlock(x+a,y+th-1,z+c)===LEAVES)S.push([x+a,y+th-2,z+c])}
  if(n>=6||!S.length)return false;const s=S[Math.random()*S.length|0];return setBlock(s[0],s[1],s[2],ORCK[k].b)}
/* 平均多久長一顆（秒）：盛產 25，其他季節 70 */
const orcRate=k=>season<0||season===ORCK[k].sea?25:70;
function pickFruit(h,far){const k=h.b-FRU,F=ORCK[k];if(!F)return;setBlock(h.x,h.y,h.z,AIR);const n=1+(Math.random()<(season===F.sea?.6:.25)?1:0)+(Math.random()<tal('crop')*.15?1:0);
  if(!far){const l=addItem(F.it,n);if(l>0)spawnItem(F.it,l,h.x+.5,h.y+.3,h.z+.5);snd('pop');swing();refreshHUD()}burst(h.x,h.y,h.z,h.b,5,.5);ST.fruitN=(ST.fruitN||0)+1;const G=ST.fruitK||(ST.fruitK={});G[k]=1;dirtySave=true;achieve('fruit1');if(ORCK.every((q,i)=>G[i]))achieve('orchard');return[F.it,n]}
function tickOrchard(dt){orcT-=dt;if(orcT>0||!ready)return;orcT=1;const T=orc().t;for(let i=T.length-1;i>=0;i--){const t=T[i],[x,y,z,k,th]=t;if(Math.hypot(x-P.p.x,z-P.p.z)>56||!loadedAt(x,z))continue;if(getBlock(x,y,z)!==LOG||getBlock(x,y+th-1,z)!==LOG){T.splice(i,1);dirtySave=true;continue}if(Math.random()<1/orcRate(k))growOne(t)}}
{const g=growTree;growTree=function(x,y,z){const k=orc().s[MK(x,y,z)];return k==null?g(x,y,z):growFruit(x,y,z,k)};
  const tp=tickPlants;tickPlants=function(dt){tp(dt);tickOrchard(dt)};
  // 苗被挖掉要還果樹苗；樹葉被挖掉時，下面的果子跟著掉
  const dr=drops;let orcKey=null;drops=function(b){if(b===SAPLING&&orcKey!=null&&orc().s[orcKey]!=null)return[[FSAP+orc().s[orcKey],1]];if(isFruit(b))return[[ORCK[b-FRU].it,1+(Math.random()<.3?1:0)]];if((b===LEAVES||b===PINKLEAF)&&Math.random()<.015)return[[FSAP+(b===PINKLEAF?Math.random()<.5?1:3:Math.random()*4|0),1]];return dr(b)};
  const bb=breakBlock;breakBlock=function(h){const k=MK(h.x,h.y,h.z);orcKey=k;try{bb(h)}finally{orcKey=null}if(getBlock(h.x,h.y,h.z)!==SAPLING&&orc().s[k]!=null){delete orc().s[k];dirtySave=true}
    if(h.b===LEAVES&&isFruit(getBlock(h.x,h.y-1,h.z))){const b=getBlock(h.x,h.y-1,h.z);setBlock(h.x,h.y-1,h.z,AIR);if(survival())spawnItem(ORCK[b-FRU].it,1,h.x+.5,h.y-.6,h.z+.5)}};
  // 收割機沒有作物可收時，也會摘四格內的水果
  const ho=harvestOne;harvestOne=function(x,y,z){if(ho(x,y,z))return true;for(let a=-FARMR;a<=FARMR;a++)for(let c=-FARMR;c<=FARMR;c++)for(let u=0;u<=5;u++){const b=getBlock(x+a,y+u,z+c);if(!isFruit(b))continue;const q=pickFruit({x:x+a,y:y+u,z:z+c,b},true),k=chestNear(x,y,z),ch=k&&getChest(k),l=ch?putInto(ch,q[0],q[1]):q[1];if(l>0)spawnItem(q[0],l,x+.5,y+1.2,z+.5,0,2,0);if(ch&&curChest===ch)renderInv();achieve('harvm');return true}return false};
  for(let k=0;k<4;k++){COMPOSTABLE.set(FSAP+k,.3);if(k)COMPOSTABLE.set(ORCK[k].it,.65)}}
