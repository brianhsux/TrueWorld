'use strict';
/* 幽靈：連續三個晚上沒睡覺，夜空中就會出現半透明的幽靈，在你頭頂盤旋，然後俯衝下來撞你。睡一覺就不會再來；天亮時幽靈會消散 */
let ghostT=20;
function sleepless(){return (ST.days||0)-(ST.lastSleep??0)}
function ghostSteer(mb,dt,dist,dx,dy,dz){const t=performance.now()/1000;mb.gst=mb.gst||'circle';mb.gT=(mb.gT||0)+dt;mb.spd=1;
  if(mb.gst==='circle'){const a=t*.8+mb.seed,tx=P.p.x+Math.cos(a)*8-mb.p.x,tz=P.p.z+Math.sin(a)*8-mb.p.z,ty=P.p.y+10-mb.p.y;mb.dir=Math.atan2(tx,tz);mb.ty=Math.max(-3,Math.min(3,ty));
    if(mb.gT>5+mb.seed%3){mb.gst='dive';mb.gT=0;if(ac)try{tone(700,250,.6,'sine',.05)}catch(e){}}}
  else if(mb.gst==='dive'){mb.dir=Math.atan2(dx,dz);mb.ty=Math.max(-9,Math.min(4,(dy+.9)*3));mb.spd=2.6;const d3=Math.hypot(P.p.x-mb.p.x,P.p.y+.9-mb.p.y-.4,P.p.z-mb.p.z);
    if(d3<1.5&&!dead){if(survival()&&!shieldBlock(mb.p.x,mb.p.z)){damage(armorHit(mb.D.dmg),mb.D.why);const l=Math.hypot(dx,dz)||1;P.v.x+=dx/l*5;P.v.z+=dz/l*5}mb.gst='climb';mb.gT=0}
    else if(mb.gT>3.5){mb.gst='climb';mb.gT=0}}
  else{mb.dir=Math.atan2(-dx,-dz);mb.ty=5;if(mb.gT>1.6){mb.gst='circle';mb.gT=0}}
  mb.R.root.traverse(o=>{if(o.material&&o.material.transparent!==true){o.material.transparent=true;o.material.opacity=.72}})}
function tickGhosts(dt){
  for(const m of mobs)if(m.type==='ghost'&&!m.dead&&daylight>.5){glowBurst(m.p.x,m.p.y+.5,m.p.z,0xe8f0ff,8,1.5);removeMob(m)}
  ghostT-=dt;if(ghostT>0)return;ghostT=18+Math.random()*25;
  if(!survival()||daylight>.3||inNether(P.p.x)||inVoid(P.p.x)||sleepless()<3)return;
  const x=Math.floor(P.p.x),z=Math.floor(P.p.z);for(let y=Math.floor(P.p.y)+2;y<Math.min(H,P.p.y+20);y++)if(SOLID[getBlock(x,y,z)])return;
  if(mobs.filter(m=>m.type==='ghost'&&!m.dead).length>=3)return;
  const a=Math.random()*6.28,g=spawnMob('ghost',P.p.x+Math.cos(a)*10,Math.min(H-2,P.p.y+14),P.p.z+Math.sin(a)*10);g.seed=Math.random()*6;g.post=1;
  toast('👻 好幾天沒睡覺了…夜空中出現了幽靈！');achieve('ghost')}
