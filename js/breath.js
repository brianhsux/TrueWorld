'use strict';
/* 呼出白氣：在雪原、針葉林、高山等寒冷的地方（或夜晚待在高處），每隔幾秒會在眼前呼出一團慢慢擴散、往上飄的白氣。
   奔跑時呼吸更快；水下、地獄和秘境不會出現。省電模式關閉 */
const brTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');for(let k=0;k<7;k++){const px=20+Math.random()*24,py=20+Math.random()*24,g=x.createRadialGradient(px,py,0,px,py,18);
  g.addColorStop(0,'rgba(255,255,255,.7)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)}return new THREE.CanvasTexture(c)})();
const brPuffs=[0,1,2].map(()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:brTex,transparent:true,depthWrite:false,opacity:0}));s.visible=false;scene.add(s);return{s,t:0,v:new THREE.Vector3()}});
let brT=2,brI=0;
function tickBreath(dt){const cold=!P.eyeWater&&!inMagic(P.p.x)&&!inNether(P.p.x)&&!inVoid(P.p.x)&&(snowy||(daylight<.3&&P.p.y>95));
  if(cold&&gfxQ>0&&!dead){brT-=dt*(P.sprint?1.8:1);if(brT<=0){brT=2.6+Math.random();const b=brPuffs[brI];brI=(brI+1)%brPuffs.length;const d=new THREE.Vector3();camera.getWorldDirection(d);
      b.s.position.copy(camera.position).addScaledVector(d,.55);b.s.position.y-=.18;b.v.copy(d).multiplyScalar(.35);b.v.y+=.12;b.t=1.6;b.s.visible=true}}
  for(const b of brPuffs){if(b.t<=0)continue;b.t-=dt;if(b.t<=0){b.s.visible=false;continue}const k=1-b.t/1.6;b.s.position.addScaledVector(b.v,dt);const sc=.18+k*.5;b.s.scale.set(sc,sc,sc);b.s.material.opacity=Math.sin(Math.min(1,k*1.4)*Math.PI)*.75*(.6+.4*daylight)}}
