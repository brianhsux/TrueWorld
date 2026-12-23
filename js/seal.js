'use strict';
/* 海豹：寒冷海岸的冰面和雪地上會有圓滾滾的海豹趴著曬太陽，偶爾抬頭「嗷嗷」叫。人一靠近就一彈一彈地爬回海裡，在水裡游得飛快。拿魚餵牠，牠會開心地拍鰭鼓掌 */
function sealWaterDir(mb){let best=null,bd=99;for(let k=0;k<16;k++){const a=k/16*6.28;for(let r=1;r<9;r++){const x=Math.floor(mb.p.x+Math.sin(a)*r),z=Math.floor(mb.p.z+Math.cos(a)*r);
    let w=false;for(let y=Math.floor(mb.p.y)+1;y>=Math.floor(mb.p.y)-3;y--)if(getBlock(x,y,z)===WATER){w=true;break}if(w){if(r<bd){bd=r;best=a}break}}}return best}
function sealSteer(mb,dt,dist,dx,dz){const t=performance.now()/1000,R=mb.R,inW=getBlock(Math.floor(mb.p.x),Math.floor(mb.p.y+.3),Math.floor(mb.p.z))===WATER;
  if(R.head)R.head.rotation.x=mb.clap>0?-.5:Math.sin(t*.7+mb.p.x)>.85?-.6:0;
  if(mb.clap>0){mb.clap-=dt;if(R.flip)R.flip.forEach((f,i)=>f.rotation.z=(i?1:-1)*(.3+Math.abs(Math.sin(t*14))*.9));return[Math.atan2(dx,dz),0]}
  if(R.flip)R.flip.forEach((f,i)=>f.rotation.z=(i?1:-1)*.3);
  mb.barkT=(mb.barkT??Math.random()*10)-dt;if(mb.barkT<=0){mb.barkT=6+Math.random()*12;if(dist<20)mobSound(mb,1)}
  if(inW){mb.v.y=Math.max(mb.v.y,(SEA-.35-mb.p.y)*2);if(dist<8){return[Math.atan2(-dx,-dz),mb.D.speed*3]}if(Math.random()<dt*.3)mb.swim=Math.random()*6.28;
    if(mb.out>0){mb.out-=dt}return[mb.swim??mb.yaw,mb.D.speed*1.6]}
  if(dist<7&&!(keys.ShiftLeft||keys.ShiftRight)&&!mb.fed){if(mb.wd===undefined||Math.random()<dt)mb.wd=sealWaterDir(mb);const a=mb.wd??Math.atan2(-dx,-dz);
    if(mb.ground&&Math.random()<dt*4)mb.v.y=2.6;R.root.rotation.x=Math.sin(t*12)*.12;return[a,mb.D.speed*1.6]}
  R.root.rotation.x=0;return[mb.yaw,0]}
function feedSeal(mb,s){if(!s||(!FISHY.has(s.id)&&s.id!==FISH_C))return false;if(survival())useSelected(1);refreshHUD();swing();snd('eat');mb.clap=2.5;mb.fed=true;mobSound(mb,1);
  glowBurst(mb.p.x,mb.p.y+.9,mb.p.z,0xff7090,6,.5);toast('🦭 海豹開心地拍鰭鼓掌！');achieve('seal');if(Math.random()<.3)spawnItem(PRISM,1,mb.p.x,mb.p.y+.6,mb.p.z);return true}
