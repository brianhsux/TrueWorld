'use strict';
/* 旗幟：掛在牆上的長布條，有六種底色；對它右鍵可以換花紋（條紋、十字、菱形、邊框、斜紋、星星、素面） */
const BANC=['#eeeee6','#b8332e','#e8c23a','#3456b0','#4a8a3a','#26262c'],BANP=['條紋','十字','菱形','邊框','斜紋','星星','素面'];
function bannerTex(seed){const c=document.createElement('canvas');c.width=20;c.height=40;const x=c.getContext('2d'),col=Math.floor(seed/10)%6,pat=seed%10%BANP.length,fg=col===0||col===2?'#26262c':'#f2efe4';
  x.fillStyle=BANC[col];x.fillRect(0,0,20,40);x.fillStyle=fg;
  if(pat===0)for(let i=0;i<40;i+=10)x.fillRect(0,i+3,20,4);
  else if(pat===1){x.fillRect(8,4,4,32);x.fillRect(2,14,16,4)}
  else if(pat===2){x.beginPath();x.moveTo(10,6);x.lineTo(18,20);x.lineTo(10,34);x.lineTo(2,20);x.fill()}
  else if(pat===3){x.fillRect(0,0,20,3);x.fillRect(0,37,20,3);x.fillRect(0,0,3,40);x.fillRect(17,0,3,40)}
  else if(pat===4)for(let i=-20;i<40;i+=8){x.beginPath();x.moveTo(0,i);x.lineTo(20,i+12);x.lineTo(20,i+16);x.lineTo(0,i+4);x.fill()}
  else if(pat===5){x.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?3.5:8;x.lineTo(10+Math.cos(a)*r,18+Math.sin(a)*r)}x.fill()}
  x.fillStyle='rgba(0,0,0,.18)';x.fillRect(0,38,20,2);
  const t=new THREE.CanvasTexture(c);t.magFilter=t.minFilter=THREE.NearestFilter;return t}
function bannerMesh(d,g){d.tex=bannerTex(d.seed|0);const cloth=new THREE.Mesh(new THREE.PlaneGeometry(.8,1.75),new THREE.MeshLambertMaterial({map:d.tex,side:THREE.DoubleSide}));cloth.position.set(0,-.4,.02);g.add(cloth);
  const bar=new THREE.Mesh(new THREE.BoxGeometry(.9,.06,.06),postMat);bar.position.set(0,.47,.03);g.add(bar);d.cloth=cloth}
function useBanner(d){d.seed=Math.floor((d.seed|0)/10)*10+((d.seed|0)%10+1)%BANP.length;if(d.tex)d.tex.dispose();scene.remove(d.m);decorMesh(d);snd('place');swing();toast('旗幟花紋：'+BANP[d.seed%10]);achieve('banner');dirtySave=true}
function tickBanners(dt){const t=performance.now()/1000;for(const d of decor)if(d.type==='banner'&&d.cloth)d.cloth.rotation.x=Math.sin(t*1.6+d.x*.7+d.z*.3)*.06}
