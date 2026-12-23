'use strict';
/* 秘境生物：
   妖精——白天在秘境裡繞著花草飛舞的小光點，翅膀閃閃發亮。走近時會在你身邊灑下星粉回復法力，偶爾還會送你一顆魔力水晶。
   鬼火——秘境的夜晚會冒出藍白色的鬼火，在遠處飄忽不定，朝你發射會吸走法力的魔法光球。打倒會掉魔力水晶。
   秘境裡偶爾也能遇到獨角獸 */
const fairies=[],wispOrbs=[];let fairyScan=0;
function makeFairy(){const g=new THREE.Group(),hue=Math.random();const col=new THREE.Color().setHSL(hue,.8,.75);
  const body=new THREE.Mesh(new THREE.BoxGeometry(.12,.2,.12),new THREE.MeshBasicMaterial({color:0xfff6ff}));g.add(body);
  const wm=new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.65,side:THREE.DoubleSide});const wings=[];
  for(const s of[-1,1]){const p=new THREE.Group();p.position.set(s*.05,.04,0);const w=new THREE.Mesh(new THREE.PlaneGeometry(.26,.2),wm);w.position.x=s*.13;p.add(w);g.add(p);wings.push(p)}
  const L=new THREE.PointLight(col.getHex(),.7,5);g.add(L);scene.add(g);return{g,wings,col:col.getHex(),t:Math.random()*10,gift:Math.random()<.25,healT:0}}
function tickFairies(dt){fairyScan-=dt;const pp=P.p,here=inMagic(pp.x);
  if(fairyScan<=0){fairyScan=4;if(here&&fairies.length<6&&daylight>.3){const a=Math.random()*6.28,r=8+Math.random()*16,x=pp.x+Math.sin(a)*r,z=pp.z+Math.cos(a)*r;
      let y=H-2;while(y>1&&!SOLID[getBlock(Math.floor(x),y-1,Math.floor(z))])y--;const f=makeFairy();f.home=new THREE.Vector3(x,y+1.2,z);f.g.position.copy(f.home);fairies.push(f)}}
  for(let i=fairies.length-1;i>=0;i--){const f=fairies[i],p=f.g.position;f.t+=dt;const d=p.distanceTo(pp);
    if(!here||d>48||daylight<.15){scene.remove(f.g);fairies.splice(i,1);continue}
    // 好奇地靠近玩家
    const tgt=d<7?new THREE.Vector3(pp.x+Math.sin(f.t)*1.2,pp.y+1.7+Math.sin(f.t*1.7)*.3,pp.z+Math.cos(f.t)*1.2):f.home.clone().add(new THREE.Vector3(Math.sin(f.t*.7)*2.5,Math.sin(f.t*1.3)*.8,Math.cos(f.t*.9)*2.5));
    p.lerp(tgt,Math.min(1,dt*1.5));f.wings.forEach((w,j)=>w.rotation.y=Math.sin(f.t*30)*.9*(j?1:-1));f.g.rotation.y=f.t;
    if(Math.random()<dt*8)glowBurst(p.x,p.y,p.z,f.col,1,.15);
    if(d<2.5){f.healT-=dt;if(f.healT<=0){f.healT=4;P.mana=Math.min(maxMana(),(P.mana||0)+3);glowBurst(p.x,p.y,p.z,f.col,8,.8);glowBurst(pp.x,pp.y+.6,pp.z,f.col,6,.6);snd('xp');achieve('fairy');
        if(f.gift){f.gift=false;spawnItem(MANASHARD,1,p.x,p.y,p.z,0,1,0);toast('🧚 妖精送了你一顆魔力水晶！')}}}}}
/* 鬼火 */
function wispSteer(mb,dt,dist,dx,dy,dz){const t=performance.now()/1000;mb.shotT=(mb.shotT??2+Math.random()*2)-dt;
  const want=dist<7?-1:dist>11?1:0;mb.dir=Math.atan2(dx,dz)+(want===0?Math.PI/2:want<0?Math.PI:0);mb.ty=Math.max(-2,Math.min(2,(P.p.y+3+Math.sin(t+mb.seed)*1.5)-mb.p.y));mb.spd=want===0?.5:1;
  if(mb.R.orb){mb.R.orb.rotation.y+=dt*3;mb.R.orb.rotation.x+=dt*2}
  if(Math.random()<dt*10)glowBurst(mb.p.x,mb.p.y+.4,mb.p.z,0x9fe8ff,1,.2);
  if(mb.shotT<=0&&dist<20&&!dead&&!fxOn('invis')){mb.shotT=2.5+Math.random()*1.5;const o=new THREE.Vector3(mb.p.x,mb.p.y+.4,mb.p.z),v=new THREE.Vector3(P.p.x,P.p.y+1.2,P.p.z).sub(o).normalize().multiplyScalar(9);
    const m=new THREE.Mesh(new THREE.BoxGeometry(.25,.25,.25),new THREE.MeshBasicMaterial({color:0xa8f0ff}));m.position.copy(o);scene.add(m);wispOrbs.push({m,v,life:4});snd('glide')}}
function tickWispOrbs(dt){for(let i=wispOrbs.length-1;i>=0;i--){const o=wispOrbs[i],p=o.m.position;o.life-=dt;p.addScaledVector(o.v,dt);o.m.rotation.y+=dt*6;if(Math.random()<dt*20)glowBurst(p.x,p.y,p.z,0x70c8ff,1,.2);
    const hitP=Math.hypot(p.x-P.p.x,p.y-P.p.y-1,p.z-P.p.z)<.8,hitB=SOLID[getBlock(Math.floor(p.x),Math.floor(p.y),Math.floor(p.z))];
    if(hitP&&!dead){if(survival()&&!shieldBlock(p.x-o.v.x,p.z-o.v.z)){damage(armorHit(o.dmg??2),o.why||'被鬼火的光球擊中了');if(o.slow){P.silkT=o.slow;toast('被水晶絲纏住，動作變慢了！')}if((o.drain??4)>0){P.mana=Math.max(0,(P.mana||0)-(o.drain??4));toast('法力被吸走了！')}}glowBurst(p.x,p.y,p.z,0x70c8ff,10,1)}
    if(hitP||hitB||o.life<=0){wispOrbs.splice(i,1);scene.remove(o.m);o.m.traverse(q=>{if(q.geometry)q.geometry.dispose()})}}}
function magicSpawn(){if(mobs.length>40)return;const night=daylight<.25;
  const a=Math.random()*6.28,r=14+Math.random()*18,x=Math.floor(P.p.x+Math.sin(a)*r),z=Math.floor(P.p.z+Math.cos(a)*r);if(!loadedAt(x,z))return;
  let y=H-2;while(y>1&&!SOLID[getBlock(x,y-1,z)])y--;
  if(night&&survival()&&diff>0){let n=0;for(const m of mobs)if(m.type==='wisp')n++;if(n<4&&Math.random()<.5)spawnMob('wisp',x+.5,y+2.5,z+.5);else if(Math.random()<.25&&mobs.filter(m=>m.type==='mspider').length<3)spawnMob('mspider',x+.5,y+.05,z+.5);return}
  if(!night&&getBlock(x,y-1,z)===MGRASS&&Math.random()<.04&&!mobs.some(m=>m.type==='unicorn'))spawnMob('unicorn',x+.5,y+.05,z+.5)}
function tickMagicLife(dt){tickFairies(dt);tickWispOrbs(dt);tickSilk(dt)}
