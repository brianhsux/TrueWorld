'use strict';
/* 地震：偶爾大地會劇烈搖晃十幾秒，畫面跟著晃動並伴隨低沉的轟隆聲。在地底下時天花板會掉落碎石，砸到會受傷，但偶爾也會震出原本藏在岩壁裡的礦石 */
let quakeT=0,quakeCD=600+Math.random()*900,quakeRock=0;
function startQuake(){quakeT=12;quakeRock=0;toast('🌋 地面開始劇烈搖晃…地震了！');achieve('quake')}
function tickQuake(dt){
  if(quakeT<=0){quakeCD-=dt;if(quakeCD<=0){quakeCD=900+Math.random()*1200;if(!inVoid(P.p.x)&&!dead)startQuake()}return}
  quakeT-=dt;const k=Math.min(1,quakeT/3,(12-quakeT)/1.5+.2);camShake=Math.max(camShake,.55*k);
  quakeRock-=dt;if(quakeRock>0)return;quakeRock=.25;
  if(ac)try{noiseHit(.6,90+Math.random()*60,.22*k,.5)}catch(e){}
  const px=Math.floor(P.p.x),py=Math.floor(P.p.y),pz=Math.floor(P.p.z),under=py<column(px,pz).h-4;
  // 地面上：樹葉被搖下來、偶爾有沙土滑落的粒子
  if(!under){if(Math.random()<.5)glowBurst(P.p.x+(Math.random()-.5)*10,P.p.y+.2,P.p.z+(Math.random()-.5)*10,0x9a8060,6,.6);return}
  // 地底：天花板掉碎石
  for(let n=0;n<1;n++){const x=px+Math.round((Math.random()-.5)*12),z=pz+Math.round((Math.random()-.5)*12);let cy=-1;
    for(let y=py+1;y<py+10;y++){const b=getBlock(x,y,z);if(b!==AIR){if(getBlock(x,y-1,z)===AIR)cy=y;break}}if(cy<0)continue;const b=getBlock(x,cy,z);
    if(b===STONE||b===COBBLE||b===DIRT||b===DSTONE){if(Math.random()<.3){setBlock(x,cy,z,AIR);spawnItem(b===DSTONE?DSTONE:b===DIRT?DIRT:COBBLE,1,x+.5,cy-.3,z+.5,0,-2,0);snd('break');
        if(Math.abs(x+.5-P.p.x)<.9&&Math.abs(z+.5-P.p.z)<.9&&mode!=='creative'){damage(armorHit(3),'被地震落石砸中了')}
        // 震出藏在後面的礦石
        if(Math.random()<.15){const ores=[COAL,IRON,GOLD];setBlock(x,cy+1,z,ores[Math.random()*3|0])}}
      else glowBurst(x+.5,cy-.1,z+.5,0x777068,5,.3)}}}
