'use strict';
/* 銀河與閃爍星空：夜空多了一條傾斜的銀河光帶（幾千顆聚集在大圓附近的微弱星點），以及 300 顆帶冷暖色差、會閃爍的亮星。
   跟著原本星空的透明度淡入淡出；省電模式只保留原本的星星 */
const skyStars=(()=>{const r=rng(11),pos=[],col=[],sz=[],ph=[],C=[[1,1,1],[.75,.85,1],[1,.9,.7],[1,.75,.6],[.8,.8,1]];
  const ax=new THREE.Vector3(.3,1,.45).normalize(),u=new THREE.Vector3(1,0,0).cross(ax).normalize(),v=ax.clone().cross(u);
  for(let i=0;i<7000;i++){const a=r()*Math.PI*2,off=(r()+r()+r()-1.5)*.1,d=u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v,Math.sin(a)).addScaledVector(ax,off).normalize();
    pos.push(d.x*790,d.y*790,d.z*790);const b=.5+r()*.45,t=r();col.push(b*(.8+.2*t),b*(.8+.1*t),b);sz.push(1+r()*1.2);ph.push(r()*6.28)}
  for(let i=0;i<300;i++){let x=r()*2-1,y=r()*2-1,z=r()*2-1;const l=Math.hypot(x,y,z)||1;pos.push(x/l*790,y/l*790,z/l*790);const c=C[r()*C.length|0];col.push(...c);sz.push(2.2+r()*2.2);ph.push(r()*6.28)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  g.setAttribute('sz',new THREE.Float32BufferAttribute(sz,1));g.setAttribute('ph',new THREE.Float32BufferAttribute(ph,1));
  const m=new THREE.ShaderMaterial({uniforms:{uT:{value:0},uO:{value:0},uPR:{value:devicePixelRatio}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:'attribute float sz;attribute float ph;attribute vec3 color;uniform float uT;uniform float uPR;varying vec3 vC;varying float vA;void main(){vC=color;vA=.65+.35*sin(uT*(1.5+fract(ph)*2.)+ph*7.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=sz*uPR*(sz>2.?(.8+.4*vA):1.);}',
    fragmentShader:'uniform float uO;varying vec3 vC;varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,0.,d);gl_FragColor=vec4(vC*a*vA,a*uO);}'});
  const p=new THREE.Points(g,m);p.frustumCulled=false;p.renderOrder=-1;scene.add(p);return p})();
function tickMilkyWay(dt){const on=stars.visible&&gfxQ>0&&stars.material.opacity>.02;skyStars.visible=on;if(!on)return;skyStars.position.copy(stars.position);
  const u=skyStars.material.uniforms;u.uT.value+=dt;u.uO.value=stars.material.opacity;skyStars.material.opacity=1}
