'use strict';
/* 水晶蝴蝶：魔法秘境的地面附近會有一群半透明的水晶蝴蝶，在你身邊的花草間忽高忽低地飛舞、偶爾停下來拍翅。
   顏色有藍、紫、粉三種；夜晚翅膀會發光並拖出光點。只是裝飾，不能捕捉 */
const CBFN=14,cbflies=[];
function mkCBfly(col){const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.75,side:THREE.DoubleSide,depthWrite:false});
  const wg=new THREE.PlaneGeometry(.22,.17);wg.translate(.11,0,0);const wl=new THREE.Mesh(wg,m),wr=new THREE.Mesh(wg,m);wr.rotation.y=Math.PI;
  const b=new THREE.Mesh(new THREE.BoxGeometry(.03,.03,.14),new THREE.MeshBasicMaterial({color:0x302040}));g.add(wl,wr,b);g.visible=false;scene.add(g);
  return{g,wl,wr,m,col,p:new THREE.Vector3(),tgt:new THREE.Vector3(),t:Math.random()*10,rest:0}}
for(let i=0;i<CBFN;i++)cbflies.push(mkCBfly([0x80d8ff,0xc8a0ff,0xffa0e0][i%3]));
let cbfOn=false;
function cbfSpot(v){const a=Math.random()*6.28,r=3+Math.random()*12,x=P.p.x+Math.cos(a)*r,z=P.p.z+Math.sin(a)*r,g=magicH(Math.floor(x),Math.floor(z));v.set(x,Math.max(g,MSEA)+1.3+Math.random()*1.8,z)}
function tickButterflies(dt){const on=inMagic(P.p.x)&&gfxQ>0&&P.p.y<70;if(on!==cbfOn){cbfOn=on;for(const b of cbflies){b.g.visible=on;if(on){cbfSpot(b.p);cbfSpot(b.tgt)}}}if(!on)return;
  const night=daylight<.3;for(const b of cbflies){b.t+=dt;if(b.p.distanceTo(P.p)>28){cbfSpot(b.p);cbfSpot(b.tgt)}
    if(b.rest>0){b.rest-=dt;const f=Math.sin(b.t*4)*.5+.3;b.wl.rotation.y=-f;b.wr.rotation.y=Math.PI+f}
    else{const d=b.tgt.clone().sub(b.p),l=d.length();if(l<.4){if(Math.random()<.35)b.rest=1+Math.random()*2.5;cbfSpot(b.tgt)}else{d.multiplyScalar(1/l);d.y+=Math.sin(b.t*5)*.8;b.p.addScaledVector(d,dt*2.2);b.g.rotation.y=Math.atan2(d.x,d.z)}
      const f=Math.sin(b.t*22)*1.1;b.wl.rotation.y=-f;b.wr.rotation.y=Math.PI+f}
    b.g.position.copy(b.p);b.m.opacity=night?.95:.7;if(night&&Math.random()<dt*2)glowBurst(b.p.x,b.p.y,b.p.z,b.col,1,.1)}}
