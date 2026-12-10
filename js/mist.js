'use strict';
/* 晨霧：主世界的清晨（和程度較淡的傍晚），海平面上方會浮著三層緩慢流動的薄霧，低窪的河谷和湖面看起來朦朧一片。
   太陽升高後霧會散去；下雨時霧比較濃。省電模式關閉 */
const mistTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');
  for(let k=0;k<70;k++){const px=Math.random()*128,py=Math.random()*128,r=10+Math.random()*26;for(const[ox,oy]of[[0,0],[128,0],[-128,0],[0,128],[0,-128]]){const g=x.createRadialGradient(px+ox,py+oy,0,px+ox,py+oy,r);g.addColorStop(0,'rgba(255,255,255,.18)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,3);return t})();
const mistL=[0,1,2].map(k=>{const t=mistTex.clone();t.needsUpdate=true;t.repeat.set(3+k,3+k);const m=new THREE.Mesh(new THREE.PlaneGeometry(220,220),new THREE.MeshBasicMaterial({map:t,color:0xe8eef5,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));
  m.rotation.x=-Math.PI/2;m.visible=false;m.renderOrder=5;scene.add(m);return m});
let mistAmt=0,mistY=SEA+2,mistT=0;
// 取周圍 25 個點的地形高度，用偏低的那幾個決定霧層高度：山丘會從霧裡冒出來，河谷被霧填滿
function mistBase(){const hs=[];for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const h=groundAt(Math.floor(P.p.x+i*14),Math.floor(P.p.z+j*14));if(h)hs.push(h)}if(!hs.length)return mistY;hs.sort((a,b)=>a-b);return Math.max(SEA,hs[Math.floor(hs.length*.3)])+1.6}
function tickMist(dt){const over=!inMagic(P.p.x)&&!inNether(P.p.x)&&!inVoid(P.p.x)&&gfxQ>0;let want=0;
  if(over){const dawn=Math.max(0,1-Math.abs(daylight-.4)/.4);want=dawn*(time<.5?1:.45)+rainAmt*.35;want=Math.min(1,want)}
  mistAmt+=(want-mistAmt)*Math.min(1,dt*.5);mistT-=dt;if(mistT<=0){mistT=2;mistY+=(mistBase()-mistY)*(mistAmt>.02?.3:1)}const vis=mistAmt>.02;
  mistL.forEach((m,k)=>{m.visible=vis;if(!vis)return;const sn=220/(3+k);m.position.set(Math.round(P.p.x/sn)*sn,mistY+k*1.4,Math.round(P.p.z/sn)*sn);
    m.material.opacity=mistAmt*(.55-k*.12);m.material.color.setRGB(.86+.1*daylight,.9+.08*daylight,.95);const o=m.material.map.offset;o.x+=dt*(.004+k*.002);o.y+=dt*(.002-k*.001)})}
