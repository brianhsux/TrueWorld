'use strict';
/* 海龜蛋：兩隻海龜繁殖後會在附近的沙灘上下 1～4 顆蛋，過幾分鐘（晚上比較快）孵出小海龜；走在蛋上（沒蹲下）可能會把蛋踩破 */
const teggs=new Map();
function layEggs(x,y,z){const X=Math.floor(x),Z=Math.floor(z),Y=Math.floor(y);
  for(let r=0;r<=6;r++)for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++){if(Math.max(Math.abs(dx),Math.abs(dz))!==r)continue;
    for(let yy=Y+3;yy>=Y-3;yy--){if(getBlock(X+dx,yy,Z+dz)===SAND&&getBlock(X+dx,yy+1,Z+dz)===AIR){const k=MK(X+dx,yy+1,Z+dz),n=1+(Math.random()*4|0);meta.set(k,n-1);setBlock(X+dx,yy+1,Z+dz,TEGG);teggs.set(k,240+Math.random()*120);toast('🐢 海龜在沙灘上下了 '+n+' 顆蛋');achieve('tegg');return true}}}
  return false}
function tickTurtleEggs(dt){const nightF=daylight<.35?2.5:1;
  for(const[k,t]of teggs){const[x,y,z]=k.split(',').map(Number);if(!chunks.has(K(x>>4,z>>4)))continue;if(getBlock(x,y,z)!==TEGG){teggs.delete(k);continue}
    const r=t-dt*nightF;if(r>0){teggs.set(k,r);continue}teggs.delete(k);const n=((meta.get(k)|0)&3)+1;setBlock(x,y,z,AIR);meta.delete(k);
    for(let i=0;i<n;i++){const b=spawnMob('turtle',x+.3+Math.random()*.4,y+.05,z+.3+Math.random()*.4);b.baby=300}
    glowBurst(x+.5,y+.3,z+.5,0xe8f0d0,8,1.2);if(Math.hypot(x-P.p.x,z-P.p.z)<24){snd('pop');toast('🐢 小海龜孵出來了！');achieve('hatch')}}
  // 踩蛋
  const fx=Math.floor(P.p.x),fy=Math.floor(P.p.y+.05),fz=Math.floor(P.p.z);
  if(!P.riding&&!P.fly&&survival()&&!(keys.ShiftLeft||keys.ShiftRight)&&getBlock(fx,fy,fz)===TEGG&&Math.random()<dt*.6){const k=MK(fx,fy,fz),m=(meta.get(k)|0)&3;snd('break');
    if(m>0){meta.set(k,m-1);setBlock(fx,fy,fz,TEGG)}else{setBlock(fx,fy,fz,AIR);meta.delete(k);teggs.delete(k)}toast('啪！踩破了一顆海龜蛋')}}
