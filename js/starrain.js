'use strict';
/* 星辰雨：魔法秘境晴朗的夜晚，有一半的機率會下星辰雨——發光的星星從天而降，落地後留下閃亮的星辰碎片。
   八片星辰碎片圍著一顆魔力水晶可以合成星辰護符，使用後永久提高 5 點法力上限（最多 4 次） */
let srNight=-1,srOn=false,srT=0;const fallStars=[];
function dropStar(){const a=Math.random()*6.28,r=6+Math.random()*26,x=Math.floor(P.p.x+Math.cos(a)*r),z=Math.floor(P.p.z+Math.sin(a)*r);if(!loadedAt(x,z))return;
  let y=H-2;while(y>1&&!SOLID[getBlock(x,y-1,z)])y--;const to=new THREE.Vector3(x+.5,y+.3,z+.5),from=to.clone().add(new THREE.Vector3(24,70,14));
  const g=new THREE.Group();g.add(new THREE.Mesh(new THREE.BoxGeometry(.3,.3,.3),new THREE.MeshBasicMaterial({color:0xffffff})),new THREE.Mesh(new THREE.BoxGeometry(.6,.6,.6),new THREE.MeshBasicMaterial({color:0xffe890,transparent:true,opacity:.5})));
  g.position.copy(from);scene.add(g);fallStars.push({g,to,v:to.clone().sub(from).normalize().multiplyScalar(38)})}
function tickStarRain(dt){for(let i=fallStars.length-1;i>=0;i--){const s=fallStars[i],p=s.g.position;p.addScaledVector(s.v,dt);s.g.rotation.x+=dt*5;s.g.rotation.y+=dt*4;
    if(Math.random()<dt*40)glowBurst(p.x,p.y,p.z,Math.random()<.5?0xffe890:0xffffff,1,.3);
    if(p.y<=s.to.y+.2){scene.remove(s.g);fallStars.splice(i,1);spawnItem(STARD,1+(Math.random()<.3?1:0),s.to.x,s.to.y+.4,s.to.z);for(let k=0;k<3;k++)glowBurst(s.to.x,s.to.y+.3+k*.2,s.to.z,[0xffe890,0xffffff,0xc0a0ff][k],8,1);
      if(Math.hypot(s.to.x-P.p.x,s.to.z-P.p.z)<30)snd('pop')}}
  if(!inMagic(P.p.x)){srOn=false;return}const night=Math.floor((time||0)+.5);
  if(daylight<.2&&night!==srNight){srNight=night;srOn=rainAmt<.2&&Math.random()<.5;if(srOn)toast('⭐ 今晚秘境下起了星辰雨！去撿掉落的星辰碎片吧',true)}
  if(!srOn||daylight>=.2)return;srT-=dt;if(srT<=0){srT=3+Math.random()*5;dropStar()}}
function useAmulet(){const n=ST.starUp||0;if(n>=4){toast('星辰護符的力量已經到達極限了');return}if(survival())useSelected(1);ST.starUp=n+1;dirtySave=true;
  for(let k=0;k<4;k++)glowBurst(P.p.x,P.p.y+.4+k*.4,P.p.z,[0xffe890,0xc0a0ff][k%2],10,1.2);snd('levelup');swing();refreshHUD();toast('⭐ 法力上限提高到 '+maxMana()+'！');achieve('starup');if(ST.starUp>=4)achieve('starmax')}
