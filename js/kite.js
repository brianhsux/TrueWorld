'use strict';
/* 風箏：拿在手上、站在露天的地方，風箏就會飛上天，用一條線拉著；站得越高、風越大（下雨天）飛得越高。屋簷下或洞穴裡飛不起來 */
const kite=(()=>{const g=new THREE.Group(),c=document.createElement('canvas');c.width=16;c.height=16;const x=c.getContext('2d');
  x.fillStyle='#e04a3a';x.beginPath();x.moveTo(8,0);x.lineTo(16,8);x.lineTo(8,16);x.lineTo(0,8);x.fill();x.fillStyle='#f2d24a';x.beginPath();x.moveTo(8,0);x.lineTo(16,8);x.lineTo(8,8);x.fill();x.beginPath();x.moveTo(8,16);x.lineTo(0,8);x.lineTo(8,8);x.fill();
  const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;const sail=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1.6),new THREE.MeshBasicMaterial({map:t,transparent:true,side:THREE.DoubleSide}));g.add(sail);
  const tail=[];for(let i=0;i<6;i++){const q=new THREE.Mesh(new THREE.PlaneGeometry(.25,.18),new THREE.MeshBasicMaterial({color:i%2?0xf2d24a:0x3a7ad8,side:THREE.DoubleSide}));scene.add(q);tail.push(q)}
  const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(3*12),3));const line=new THREE.Line(lg,new THREE.LineBasicMaterial({color:0xf0f0f0,transparent:true,opacity:.8}));line.frustumCulled=false;
  scene.add(g,line);g.visible=line.visible=false;tail.forEach(q=>q.visible=false);return{g,sail,tail,line,pos:new THREE.Vector3(),up:0}})();
let kiteT=0;
function tickKite(dt){const s=inv[slot],hold=s&&s.id===KITE&&!dead&&ui===null&&!inNether(P.p.x);
  const x=Math.floor(P.p.x),z=Math.floor(P.p.z);let open=hold;if(open)for(let y=Math.floor(P.p.y)+2;y<Math.floor(P.p.y)+14&&y<H;y++)if(SOLID[getBlock(x,y,z)]){open=false;break}
  kite.up+=((open?1:0)-kite.up)*Math.min(1,dt*(open?.8:2.5));
  const vis=kite.up>.02;kite.g.visible=kite.line.visible=vis;kite.tail.forEach(q=>q.visible=vis);if(!vis){kiteT=0;return}
  kiteT+=dt;const t=performance.now()/1000,wind=1+rainAmt*.8+Math.max(0,(P.p.y-SEA-20)/40),hgt=(6+wind*6)*kite.up,back=(5+wind*3)*kite.up,wa=.6+Math.sin(t*.07)*.5;
  const tgt=new THREE.Vector3(P.p.x+Math.sin(wa)*back+Math.sin(t*1.3)*1.2,P.p.y+2+hgt+Math.sin(t*2.1)*.8*wind,P.p.z+Math.cos(wa)*back+Math.cos(t*1.1)*1.2);
  if(kiteT<.1)kite.pos.set(P.p.x,P.p.y+1.5,P.p.z);kite.pos.lerp(tgt,Math.min(1,dt*2));kite.g.position.copy(kite.pos);kite.g.lookAt(P.p.x,P.p.y+1.4,P.p.z);kite.sail.rotation.z=Math.PI/4+Math.sin(t*3)*.15;
  for(let i=0;i<kite.tail.length;i++){const q=kite.tail[i];q.position.set(kite.pos.x+Math.sin(t*4+i)*.15*i*.3,kite.pos.y-.9-i*.32,kite.pos.z+Math.cos(t*3+i)*.1*i);q.lookAt(camera.position)}
  const a=kite.line.geometry.attributes.position.array,h=new THREE.Vector3(P.p.x,P.p.y+1.2,P.p.z);
  for(let i=0;i<12;i++){const u=i/11,p=h.clone().lerp(kite.pos,u);p.y-=Math.sin(u*Math.PI)*hgt*.12;a.set([p.x,p.y,p.z],i*3)}kite.line.geometry.attributes.position.needsUpdate=true;
  if(kite.up>.95&&kite.pos.y-P.p.y>13)achieve('kite')}
