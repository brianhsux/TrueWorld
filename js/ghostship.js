'use strict';
/* 幽靈船：某些夜晚的海面上會漂來一艘發著綠光的半透明帆船，緩緩繞著圈航行。靠近到幾格內它就會消散，只留下漂在海上的寶物 */
let gship=null,gsNight=false,gsT=0;
function makeGhostShip(){const g=new THREE.Group(),M=(c,o,e)=>new THREE.MeshLambertMaterial({color:c,transparent:true,opacity:o,emissive:e||0,depthWrite:false,fog:false});
  const wood=M(0x3a5a48,.6,0x1f7a4a),sail=M(0xcfe8d8,.45,0x4aa880),glow=M(0x9affc0,.95,0x80ffb0);const mats=[wood,sail,glow];
  const B=(w,h,d,m,x,y,z,ry)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);if(ry)b.rotation.y=ry;g.add(b);return b};
  B(3.2,1.4,9,wood,0,.4,0);B(2.4,1,1.6,wood,0,.6,5.2);B(3.4,.4,9.2,wood,0,1.2,0);B(3.2,1.6,2.4,wood,0,1.9,-3.6);
  B(.25,9,.25,wood,0,5.5,.6);B(.2,6,.2,wood,0,4.4,-2.4);B(4.2,.15,.15,wood,0,8,.6);B(3.2,.15,.15,wood,0,6.4,-2.4);
  for(const[w,h,y,z]of[[3.8,3.6,6,.75],[2.8,2.6,4.8,-2.25]]){const s=B(w,h,.06,sail,0,y,z);s.scale.x=.95;for(let i=0;i<3;i++)B(.4+Math.random()*.4,.5,.07,sail,(Math.random()-.5)*w*.7,y-h/2-.2,z)}
  B(.3,.4,.3,glow,1.4,2,4);B(.3,.4,.3,glow,-1.4,2,4);B(.3,.4,.3,glow,0,3,-4.6);B(.5,.5,.5,glow,0,9.2,.6);
  g.userData.mats=mats;scene.add(g);return g}
function gsFindSea(){for(let t=0;t<24;t++){const a=Math.random()*6.28,r=40+Math.random()*25,x=P.p.x+Math.cos(a)*r,z=P.p.z+Math.sin(a)*r;let ok=true;
    for(const[dx,dz]of[[0,0],[12,0],[-12,0],[0,12],[0,-12]])if(column(Math.floor(x+dx),Math.floor(z+dz)).h>SEA-4){ok=false;break}if(ok)return[x,z]}return null}
function tickGhostShip(dt){const night=daylight<.2;
  if(night&&!gsNight&&!gship&&!inNether(P.p.x)&&!inVoid(P.p.x)&&Math.random()<.3){gsT=4}gsNight=night;
  if(gsT>0&&!gship){gsT-=dt;if(gsT<=0){const c=gsFindSea();if(c){gship={g:makeGhostShip(),cx:c[0],cz:c[1],a:Math.random()*6.28,fade:1,vanish:0};toast('👻 遠方的海面上漂來了一艘發光的船…')}}}
  if(!gship)return;const s=gship;s.a+=dt*.05;const x=s.cx+Math.cos(s.a)*18,z=s.cz+Math.sin(s.a)*18;s.g.position.set(x,SEA-.2+Math.sin(performance.now()/900)*.15,z);s.g.rotation.y=-s.a;s.g.rotation.z=Math.sin(performance.now()/1300)*.05;
  const d=Math.hypot(x-P.p.x,z-P.p.z);if(!s.vanish&&d<9){s.vanish=1;const loot=[[EMERALD,2,5],[GINGOT,2,5],[DIAMOND,1,2],[GLOWDUST,3,8],[PO_BREATH,1,1]];for(const[id,a,b]of loot)if(Math.random()<.7)spawnItem(id,a+Math.floor(Math.random()*(b-a+1)),x+(Math.random()-.5)*3,SEA+.5,z+(Math.random()-.5)*3);
    if(ac)try{tone(300,120,2.5,'sine',.08);tone(450,180,2.5,'triangle',.04)}catch(e){}toast('幽靈船消散了，海面上漂著它留下的寶物');achieve('ghostship')}
  if(s.vanish||daylight>.35)s.fade-=dt*(s.vanish?.5:.25);else if(d<25)s.fade=Math.max(.55,Math.min(1,(d-9)/16));else s.fade=Math.min(1,s.fade+dt*.5);
  const base=[.6,.45,.95];s.g.userData.mats.forEach((m,i)=>m.opacity=base[i]*Math.max(0,s.fade));
  if(s.fade<=0||Math.hypot(s.cx-P.p.x,s.cz-P.p.z)>160){scene.remove(s.g);s.g.traverse(o=>{if(o.geometry)o.geometry.dispose()});gship=null}}
