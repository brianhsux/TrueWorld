'use strict';
/* 法杖光芒：手持法杖時，第一人稱畫面裡的杖頭會亮起該法術顏色的光暈並緩緩脈動，
   冷卻中或法力不足時光芒會變暗 */
const wgTex=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),g=x.createRadialGradient(16,16,0,16,16,16);
  g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,32,32);return new THREE.CanvasTexture(c)})();
const wGlow=new THREE.Mesh(new THREE.PlaneGeometry(.11,.11),new THREE.MeshBasicMaterial({map:wgTex,transparent:true,blending:THREE.AdditiveBlending,depthTest:false,depthWrite:false,fog:false}));
wGlow.renderOrder=21;let wgObj=null,wgT=0;const wgV=new THREE.Vector3();
function tickWandGlow(dt){const s=inv[slot],S=s&&SPELLS[s.id];if(!S||!handObj){if(wGlow.parent)wGlow.parent.remove(wGlow);wgObj=null;return}
  if(wgObj!==handObj){if(wGlow.parent)wGlow.parent.remove(wGlow);handObj.add(wGlow);wGlow.position.set(.072,.07,.002);wgObj=handObj}
  wgT+=dt;const ready=(P.castCd||0)<=0&&(!survival()||(P.mana||0)>=S.cost),k=(ready?1:.35)*(1+.18*Math.sin(wgT*4));
  wGlow.material.color.setHex(S.col||0xffffff);wGlow.material.opacity=ready?.95:.5;wGlow.scale.setScalar(k);}
