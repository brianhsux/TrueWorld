'use strict';
/* 極光：晴朗的夜晚，在針葉林、冰刺平原或雪地高山上，天空會出現緩緩飄動的綠紫色光帘；魔法秘境則每晚都有紫粉色的極光 */
const AUR=(()=>{const grp=new THREE.Group(),bands=[];
  for(let b=0;b<3;b++){const N=80,pos=new Float32Array(N*2*3),col=new Float32Array(N*2*3),idx=[];
    for(let i=0;i<N-1;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}
    for(let i=0;i<N;i++){const t=i/(N-1);const g=b===1?[.5,.3,.9]:[.2,1,.55];col.set([g[0]*.9,g[1]*.9,g[2]*.9],i*6);col.set([g[0]*.05,g[1]*.05,g[2]*.12],i*6+3)}
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.setIndex(idx);
    const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,depthWrite:false,fog:false}));m.frustumCulled=false;grp.add(m);bands.push({m,N,off:b*2.1,z:-260-b*70,h:70+b*25})}
  grp.visible=false;scene.add(grp);return{grp,bands}})();
let aurA=0;
function tickAurora(dt){const bio=column(Math.floor(P.p.x),Math.floor(P.p.z)).bio,cold=bio==='taiga'||bio==='icespike'||(bio==='mount'&&P.p.y>SEA+30);
  const mag=inMagic(P.p.x);const want=(cold||mag)&&daylight<.2&&rainAmt<.2&&!inNether(P.p.x)&&!inVoid(P.p.x)?1:0;aurA+=(want-aurA)*Math.min(1,dt*.4);
  if(aurA<.01){AUR.grp.visible=false;return}AUR.grp.visible=true;if(aurA>.6)achieve('aurora');
  const t=performance.now()/1000,c=camera.position;AUR.grp.position.set(c.x,c.y,c.z);
  for(const B of AUR.bands){const p=B.m.geometry.attributes.position.array;
    for(let i=0;i<B.N;i++){const u=i/(B.N-1),x=(u-.5)*900,w=Math.sin(u*9+t*.25+B.off)*40+Math.sin(u*23-t*.4)*14,z=B.z+w,top=170+B.h+Math.sin(u*5+t*.3+B.off)*25,bot=150+Math.sin(u*7-t*.2)*12;
      p.set([x,top,z],i*6);p.set([x,bot,z],i*6+3)}
    B.m.geometry.attributes.position.needsUpdate=true;B.m.material.opacity=aurA*(.55+.25*Math.sin(t*.7+B.off));B.m.material.color.setRGB(mag?1.5:1,mag?.5:1,mag?1.4:1)}}
