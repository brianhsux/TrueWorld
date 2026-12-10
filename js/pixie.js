'use strict';
/* 妖精夥伴：使用妖精之瓶召喚（再用一次收回）。小妖精會繞著你的肩膀飛，看到 10 格內的掉落物就飛過去把它叼回來給你。
   挖礦、打怪時就不用到處跑著撿東西了。會跟著你換世界，存檔後也會記得 */
let pixie=null;
function mkPixie(){const g=new THREE.Group(),body=new THREE.Mesh(new THREE.BoxGeometry(.14,.18,.14),new THREE.MeshBasicMaterial({color:0xfff0ff})),
    glow=new THREE.Mesh(new THREE.BoxGeometry(.3,.3,.3),new THREE.MeshBasicMaterial({color:0xff90e0,transparent:true,opacity:.35,depthWrite:false})),
    wm=new THREE.MeshBasicMaterial({color:0xd0f0ff,transparent:true,opacity:.7,side:THREE.DoubleSide,depthWrite:false}),
    wl=new THREE.Mesh(new THREE.PlaneGeometry(.22,.16),wm),wr=new THREE.Mesh(new THREE.PlaneGeometry(.22,.16),wm);
  wl.position.set(-.13,.05,-.04);wr.position.set(.13,.05,-.04);g.add(body,glow,wl,wr);g.position.set(P.p.x,P.p.y+1.8,P.p.z);scene.add(g);
  return{g,wl,wr,tgt:null,carry:null,t:0,scan:0}}
function usePixie(){if(pixie){scene.remove(pixie.g);if(pixie.carry)pixie.carry.v.set(0,0,0);pixie=null;ST.pixie=0;toast('小妖精回到瓶子裡了');snd('pop');return}
  pixie=mkPixie();ST.pixie=1;dirtySave=true;for(let i=0;i<14;i++)glowBurst(P.p.x,P.p.y+1.6,P.p.z,0xff90e0,1,.6);toast('🧚 小妖精跟著你了！牠會幫你撿東西');snd('levelup');achieve('pixie')}
function tickPixie(dt){if(!pixie&&ST.pixie&&ready)pixie=mkPixie();if(!pixie)return;const X=pixie,p=X.g.position;X.t+=dt;
  const f=Math.sin(X.t*30)*.7;X.wl.rotation.y=.5+f;X.wr.rotation.y=-.5-f;if(Math.random()<dt*8)glowBurst(p.x,p.y,p.z,Math.random()<.5?0xff90e0:0xfff0a0,1,.15);
  if(p.distanceTo(P.p)>30){p.set(P.p.x,P.p.y+1.8,P.p.z);X.tgt=X.carry=null}
  if(X.carry&&!ents.includes(X.carry))X.carry=null;if(X.tgt&&!ents.includes(X.tgt))X.tgt=null;
  X.scan-=dt;if(!X.tgt&&!X.carry&&X.scan<=0){X.scan=.4;let bd=10;for(const e of ents){if(e.age<1||e.thrown&&e.age<2)continue;const d=Math.hypot(e.p.x-P.p.x,e.p.y-P.p.y,e.p.z-P.p.z);if(d>2.2&&d<bd){bd=d;X.tgt=e}}X.tt=6}
  let goal;if(X.carry){goal=new THREE.Vector3(P.p.x,P.p.y+1.2,P.p.z);X.carry.p.copy(p).y-=.25;X.carry.v.set(0,0,0);if(p.distanceTo(goal)<1){X.carry=null}}
  else if(X.tgt){goal=X.tgt.p.clone();goal.y+=.3;X.tt-=dt;if(X.tt<=0)X.tgt=null;else if(p.distanceTo(goal)<.5){X.carry=X.tgt;X.tgt=null}}
  else{// 繞得高一點、遠一點，飛到視線正前方時往旁邊偏，避免貼著鏡頭擋住畫面
    let a=X.t*1.3;const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);if(Math.cos(a)*fx+Math.sin(a)*fz>.55)a+=.9;goal=new THREE.Vector3(P.p.x+Math.cos(a)*1.7,P.p.y+2.35+Math.sin(X.t*2.1)*.15,P.p.z+Math.sin(a)*1.7)}
  const d=goal.clone().sub(p),l=d.length(),sp=X.tgt||X.carry?10:6;if(l>.01)p.addScaledVector(d,Math.min(1,sp*dt/l));X.g.lookAt(goal.x,p.y,goal.z)}
