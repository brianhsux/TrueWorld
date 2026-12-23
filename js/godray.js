'use strict';
/* 林間光束：晴朗白天走在樹林裡，陽光會從樹冠縫隙斜斜灑下一道道半透明的金色光柱，隨時間緩緩明滅。
   每 0.25 秒在附近隨機找「上方有樹葉、底下是空地」的位置補兩道，最多 22 道；下雨、夜晚、地底或省電模式不顯示 */
const GR_LEAF=new Set([LEAVES,PINKLEAF,MPL,MPL+1,MPL+2,MLEAVES,PINE]),GR_N=22,grays=[];let grT=0;
const grMat=new THREE.ShaderMaterial({uniforms:{uA:{value:0},uC:{value:new THREE.Color(1,.92,.7)}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false,
  vertexShader:'varying vec2 vU;varying float vF;void main(){vU=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);vF=abs(dot(n,normalize(-mv.xyz)));gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform float uA;uniform vec3 uC;varying vec2 vU;varying float vF;void main(){float a=smoothstep(0.,.25,vU.y)*smoothstep(1.,.7,vU.y)*pow(vF,2.)*uA;gl_FragColor=vec4(uC*a,a);}'});
const grGeo=new THREE.CylinderGeometry(.6,.9,1,10,1,true);grGeo.translate(0,.5,0);
for(let i=0;i<GR_N;i++){const m=new THREE.Mesh(grGeo,grMat.clone());m.visible=false;m.frustumCulled=false;m.renderOrder=5;scene.add(m);grays.push({m,life:0,max:1,x:0,z:0})}
function grFind(){const px=Math.floor(P.p.x),pz=Math.floor(P.p.z);
  for(let t=0;t<6;t++){const x=px+((Math.random()*36|0)-18),z=pz+((Math.random()*36|0)-18),tp=topAt(x,z);if(!tp||!GR_LEAF.has(tp[0]))continue;
    let y=tp[1]-1;while(y>tp[1]-8&&GR_LEAF.has(getBlock(x,y,z)))y--;if(getBlock(x,y,z)!==AIR)continue;const top=y;
    while(y>top-14&&getBlock(x,y,z)===AIR)y--;if(top-y<2||!getBlock(x,y,z))continue;return{x:x+.5,z:z+.5,g:y+1,top:top+1}}
  return null}
function tickGodRay(dt){const dayK=clamp((sunDir.y-.12)*4,0,1)*(1-clamp(rainAmt*2,0,1)),on=gfxQ>0&&dayK>.01&&!inNether(P.p.x)&&!inVoid(P.p.x)&&P.p.y>SEA-6;
  if(!on){for(const r of grays)r.m.visible=false;return}
  grT-=dt;if(grT<=0){grT=.25;for(let k=0;k<2;k++){const r=grays.find(r=>r.life<=0);if(r){const f=grFind();if(f){r.life=r.max=5+Math.random()*5;r.x=f.x;r.z=f.z;
    const len=(f.top-f.g)/Math.max(.35,sunDir.y);r.m.position.set(f.x,f.g,f.z);r.m.scale.set(1,len,1);r.m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),sunDir);
    r.m.position.addScaledVector(sunDir,-.2)}}}}
  for(const r of grays){if(r.life<=0){r.m.visible=false;continue}r.life-=dt;const t=1-r.life/r.max,a=Math.sin(Math.PI*clamp(t,0,1));
    if(Math.abs(r.x-P.p.x)>26||Math.abs(r.z-P.p.z)>26)r.life=0;r.m.visible=r.life>0;r.m.material.uniforms.uA.value=a*.4*dayK}}
