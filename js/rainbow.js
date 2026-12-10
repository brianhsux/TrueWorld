'use strict';
/* 彩虹：白天雨停之後，背對太陽的天空會出現一道彩虹，慢慢淡去 */
const rainbow=(()=>{const g=new THREE.RingGeometry(330,380,64,7,0,Math.PI),cols=[],pos=g.attributes.position,RB=[[.62,.2,.9],[.3,.3,1],[.2,.7,1],[.3,.9,.3],[1,.95,.2],[1,.6,.1],[1,.2,.2]];
  for(let i=0;i<pos.count;i++){const r=Math.hypot(pos.getX(i),pos.getY(i)),t=Math.min(6.999,Math.max(0,(r-330)/50*7)),c=RB[Math.floor(t)];cols.push(...c)}
  g.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false,fog:false}));m.visible=false;m.renderOrder=-1;scene.add(m);return m})();
let rbT=0,wasRain=0;
function tickRainbow(dt){if(rainAmt>.5)wasRain=1;
  if(wasRain&&rainAmt<.05){wasRain=0;if(daylight>.55&&!inNether(P.p.x)&&!inVoid(P.p.x)&&Math.random()<.7){rbT=90;toast('🌈 雨停了，天邊出現一道彩虹');achieve('rainbow')}}
  if(rbT>0){rbT-=dt;const c=camera.position,a=-sunDir.x>=0?1:-1;rainbow.visible=true;rainbow.position.set(c.x+a*0,c.y-60,c.z);rainbow.position.addScaledVector(new THREE.Vector3(-sunDir.x,0,-sunDir.z).normalize(),420);
    rainbow.lookAt(c.x,c.y-60,c.z);rainbow.material.opacity=Math.min(.45,rbT/20,(90-rbT)/6)*(daylight>.3?1:0)*(1-rainAmt)}
  else if(rainbow.visible){rainbow.visible=false;rainbow.material.opacity=0}}
