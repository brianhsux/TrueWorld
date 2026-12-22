'use strict';
/* 幼龍：用龍蛋孵出的魔法小龍，會跟在你身後飛，自動對 16 格內的敵對生物吐出追蹤火球。
   每吐一次火就會累積經驗慢慢長大：幼龍 → 少年龍 → 成年龍，體型和火力都會變大。蹲下並按 G 可以讓龍休息（收起來），再按一次叫牠出來 */
const DRK=[{name:'幼龍',sc:.5,dmg:4,cd:1.6,need:30},{name:'少年龍',sc:.75,dmg:7,cd:1.3,need:120},{name:'成年龍',sc:1.05,dmg:11,cd:1}];
let drake=null;
function drk(){return ST.drake}
function makeDrake(){const g=new THREE.Group(),M=c=>new THREE.MeshLambertMaterial({color:c}),B=(w,h,d,c,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c));m.position.set(x,y,z);return m};
  const body=B(.7,.6,1.2,0x7a4ad0,0,0,0),belly=B(.5,.12,.9,0xe0c080,0,-.3,0),neck=B(.32,.32,.5,0x7a4ad0,0,.25,.7),head=new THREE.Group();head.position.set(0,.45,1.05);
  head.add(B(.46,.4,.5,0x8a5ae0,0,0,0),B(.3,.22,.3,0x8a5ae0,0,-.06,.35),B(.08,.08,.02,0xfff060,.16,.08,.26),B(.08,.08,.02,0xfff060,-.16,.08,.26),B(.07,.25,.07,0x60e0d0,.14,.3,-.12),B(.07,.25,.07,0x60e0d0,-.14,.3,-.12));
  const tail=new THREE.Group();tail.position.set(0,0,-.6);tail.add(B(.3,.3,.6,0x7a4ad0,0,0,-.3),B(.2,.2,.5,0x7a4ad0,0,.05,-.8),B(.3,.06,.25,0x60e0d0,0,.08,-1.1));
  const wl=new THREE.Group(),wr=new THREE.Group();wl.position.set(.35,.25,.1);wr.position.set(-.35,.25,.1);
  wl.add(B(1.2,.05,.8,0x60e0d0,.6,0,0),B(1.2,.08,.08,0x5a3aa0,.6,.03,.38));wr.add(B(1.2,.05,.8,0x60e0d0,-.6,0,0),B(1.2,.08,.08,0x5a3aa0,-.6,.03,.38));
  for(const sx of[.22,-.22])for(const sz of[.35,-.35])g.add(B(.14,.3,.14,0x5a3aa0,sx,-.42,sz));
  for(let i=0;i<4;i++)g.add(B(.08,.14,.12,0x60e0d0,0,.36,.45-i*.3));
  g.add(body,belly,neck,head,tail,wl,wr);scene.add(g);return{g,head,tail,wl,wr,t:0,shotT:1}}
function hatchDrake(){if(drk()){toast('你已經有一隻龍了');return}if(survival())useSelected(1);ST.drake={lv:0,xp:0,out:1};dirtySave=true;
  spawnDrake();const p=drake.g.position;for(let i=0;i<4;i++)glowBurst(p.x,p.y,p.z,[0xc080ff,0x60e0d0,0xfff060][i%3],8,1.4);snd('levelup');swing();achieve('drake');toast('🐉 龍蛋孵化了！一隻幼龍跟上了你')}
function spawnDrake(){if(drake)return;drake=makeDrake();const b=behindPos();drake.g.position.copy(b);drake.g.scale.setScalar(DRK[drk().lv].sc)}
function despawnDrake(){if(!drake)return;const p=drake.g.position;glowBurst(p.x,p.y,p.z,0xc080ff,10,1);scene.remove(drake.g);drake.g.traverse(o=>{if(o.geometry)o.geometry.dispose()});drake=null}
function behindPos(){const s=drk()?DRK[drk().lv].sc:.5;return new THREE.Vector3(P.p.x+Math.sin(P.yaw)*(2+s)-Math.cos(P.yaw)*1.2,P.p.y+2.6+s*.6,P.p.z+Math.cos(P.yaw)*(2+s)+Math.sin(P.yaw)*1.2)}
function drkToggle(){drk().out=drk().out?0:1;dirtySave=true;if(drk().out){spawnDrake();toast('🐉 '+DRK[drk().lv].name+'回到你身邊')}else{despawnDrake();toast('🐉 '+DRK[drk().lv].name+'去休息了')}}
addEventListener('keydown',e=>{if(e.code!=='KeyG'||e.repeat||ui!==null||!drk()||!sneaking())return;drkToggle()});
function tickDrake(dt){const D=drk();if(!D||!D.out||dead){if(drake)despawnDrake();return}if(!drake)spawnDrake();const d=drake,p=d.g.position,L=DRK[D.lv];d.t+=dt;
  const tg=behindPos();tg.y+=Math.sin(d.t*1.7)*.25;if(p.distanceTo(tg)>40)p.copy(tg);p.lerp(tg,Math.min(1,dt*2.5));
  let best=null,bd=16;for(const m of mobs)if(!m.dead&&(m.D.hostile||m.angry)&&!m.tame&&!m.owned){const q=m.p.distanceTo(p);if(q<bd){bd=q;best=m}}
  const look=best?new THREE.Vector3(best.p.x,best.p.y+best.D.h/2,best.p.z):new THREE.Vector3(P.p.x-Math.sin(P.yaw)*8,P.p.y+1.5,P.p.z-Math.cos(P.yaw)*8);
  const want=Math.atan2(look.x-p.x,look.z-p.z);let dy=want-d.g.rotation.y;dy=Math.atan2(Math.sin(dy),Math.cos(dy));d.g.rotation.y+=dy*Math.min(1,dt*5);
  const fl=Math.sin(d.t*(best?11:7))*.6;d.wl.rotation.z=fl;d.wr.rotation.z=-fl;d.tail.rotation.y=Math.sin(d.t*2.3)*.35;d.head.rotation.x=best?.15:Math.sin(d.t*.9)*.1;
  d.shotT-=dt;if(!best||d.shotT>0)return;d.shotT=L.cd;
  const hp=new THREE.Vector3(0,.45,1.4).multiplyScalar(L.sc).applyEuler(d.g.rotation).add(p);const v=look.clone().sub(hp).normalize().multiplyScalar(16);
  const g=new THREE.Group();g.add(new THREE.Mesh(new THREE.BoxGeometry(.16,.16,.16),new THREE.MeshBasicMaterial({color:0xffffa0})),new THREE.Mesh(new THREE.BoxGeometry(.3*L.sc+.1,.3*L.sc+.1,.3*L.sc+.1),new THREE.MeshBasicMaterial({color:0xff7020,transparent:true,opacity:.55})));
  g.position.copy(hp);scene.add(g);bolts.push({g,kind:WSPIRIT,v,life:2.5,S:Object.assign({},SPELLS[WSPIRIT],{col:0xff7020,dmg:L.dmg,speed:16})});snd('fire');
  if(L.need&&++D.xp>=L.need){D.lv++;D.xp=0;dirtySave=true;d.g.scale.setScalar(DRK[D.lv].sc);for(let i=0;i<3;i++)glowBurst(p.x,p.y+i*.3,p.z,0xfff060,10,1.5);snd('levelup');toast('🐉 你的龍長大了，成為'+DRK[D.lv].name+'！',true);if(D.lv===2)achieve('drake2')}}
