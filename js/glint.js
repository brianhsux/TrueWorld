'use strict';
/* 水面粼光：白天的湖面與海面會浮現閃爍的陽光反光點，越朝著太陽的方向看越密越亮（像真的鏡面反射）；
   日落時反光偏橘。用 260 個粒子循環取樣玩家附近的水面，下雨、夜晚或省電模式關閉 */
const GL_N=260,glPos=new Float32Array(GL_N*3),glPh=new Float32Array(GL_N),glLife=new Float32Array(GL_N);let glK=0;
const glGeo=new THREE.BufferGeometry();glGeo.setAttribute('position',new THREE.BufferAttribute(glPos,3));glGeo.setAttribute('ph',new THREE.BufferAttribute(glPh,1));glGeo.setAttribute('life',new THREE.BufferAttribute(glLife,1));
const glMat=new THREE.ShaderMaterial({uniforms:{uT:{value:0},uA:{value:0},uSun:{value:new THREE.Vector3()},uCol:{value:new THREE.Color()},uPR:{value:devicePixelRatio}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  vertexShader:'attribute float ph;attribute float life;uniform float uT;uniform vec3 uSun;uniform float uPR;varying float vA;void main(){vec4 wp=modelMatrix*vec4(position,1.);vec3 v=normalize(wp.xyz-cameraPosition);vec3 r=reflect(v,vec3(0.,1.,0.));float s=pow(max(dot(r,uSun),0.),6.);float tw=max(0.,sin(uT*(3.+fract(ph*7.)*4.)+ph*20.));vA=(s*.9+.08)*tw*tw*sin(3.1416*clamp(life,0.,1.));vec4 mv=viewMatrix*wp;gl_Position=projectionMatrix*mv;gl_PointSize=uPR*(3.+6.*s)*(30./max(4.,-mv.z))*2.;}',
  fragmentShader:'uniform float uA;uniform vec3 uCol;varying float vA;void main(){vec2 p=gl_PointCoord-.5;float d=max(0.,1.-length(p)*2.);float star=max(0.,1.-abs(p.x)*14.)*max(0.,1.-abs(p.y)*2.)+max(0.,1.-abs(p.y)*14.)*max(0.,1.-abs(p.x)*2.);float a=(d*d+star*.6)*vA*uA;gl_FragColor=vec4(uCol*a,a);}'});
const glPts=new THREE.Points(glGeo,glMat);glPts.frustumCulled=false;glPts.renderOrder=6;scene.add(glPts);
const GL_DAY=new THREE.Color(1,.98,.9),GL_SET=new THREE.Color(1,.6,.3);
function glSpawn(i){const px=Math.floor(P.p.x),pz=Math.floor(P.p.z);for(let t=0;t<4;t++){const a=Math.random()*6.283,d=3+Math.random()*Math.random()*40,x=Math.floor(px+Math.cos(a)*d),z=Math.floor(pz+Math.sin(a)*d),tp=topAt(x,z);
    if(tp&&tp[0]===WATER&&getBlock(x,tp[1]+1,z)===AIR){glPos[i*3]=x+Math.random();glPos[i*3+1]=tp[1]+.92;glPos[i*3+2]=z+Math.random();glLife[i]=1;glPh[i]=Math.random()*10;return}}
  glLife[i]=0}
function tickGlint(dt){const dayK=clamp((sunDir.y+.02)*5,0,1)*(1-clamp(rainAmt*2,0,1)),on=gfxQ>0&&dayK>.01&&!inNether(P.p.x)&&!inVoid(P.p.x)&&!P.eyeWater;glPts.visible=on;if(!on)return;
  const u=glMat.uniforms;u.uT.value+=dt;u.uA.value=dayK;u.uSun.value.copy(sunDir);u.uCol.value.copy(GL_DAY).lerp(GL_SET,clamp(1-sunDir.y*3,0,1));
  // 生命值遞減製造淡入淡出；每幀最多重抽 20 個熄滅的粒子，避免沒有水的地方白白掃描太多
  for(let i=0;i<GL_N;i++)glLife[i]-=dt*.35;
  for(let k=0,n=0;k<GL_N&&n<20;k++){glK=(glK+1)%GL_N;if(glLife[glK]<=0){glSpawn(glK);n++}}
  glGeo.attributes.position.needsUpdate=true;glGeo.attributes.life.needsUpdate=true;glGeo.attributes.ph.needsUpdate=true}
