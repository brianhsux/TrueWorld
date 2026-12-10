'use strict';
/* 太陽光暈：太陽從純色方塊改成明亮的圓盤加柔和的日冕光暈；日出日落時太陽會偏橘紅、光暈變大 */
const sunTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.22,'rgba(255,255,250,1)');g.addColorStop(.28,'rgba(255,240,200,.55)');g.addColorStop(.5,'rgba(255,220,150,.18)');g.addColorStop(1,'rgba(255,200,120,0)');
  x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
sun.material.map=sunTex;sun.material.color.setHex(0xffffff);sun.material.blending=THREE.AdditiveBlending;sun.material.needsUpdate=true;
const sunCol=new THREE.Color(),SUN_NOON=new THREE.Color(0xfff6dc),SUN_SET=new THREE.Color(0xff7a3c);
function tickSunGlow(){if(!sun.visible)return;const h=clamp((sun.position.y-camera.position.y)/(sun.position.distanceTo(camera.position)||1),-.1,1),k=clamp(1-h*3.2,0,1);
  sunCol.copy(SUN_NOON).lerp(SUN_SET,k);sun.material.color.copy(sunCol);const s=1.8+k*.7;sun.scale.set(s,s,s)}
