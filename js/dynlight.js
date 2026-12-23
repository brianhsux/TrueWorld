'use strict';
/* 動態光影：在地形著色器裡加入 6 個動態點光源。手上拿著火把、燈籠等會發光的方塊時，周圍的地形會跟著亮起來；
   法術飛彈、鬼火光球、光靈和龍的火球飛過時也會照亮牆面和地面。畫質設為「低」時關閉 */
const DLN=6;
(()=>{const u=matO.uniforms;u.dlP={value:[...Array(DLN)].map(()=>new THREE.Vector4(0,-999,0,0))};u.dlC={value:[...Array(DLN)].map(()=>new THREE.Vector3())};
  matO.vertexShader=matO.vertexShader.replace('varying vec2 vUv;','varying vec2 vUv;varying vec3 vW;').replace('void main(){vUv=uv;','void main(){vUv=uv;vW=(modelMatrix*vec4(position,1.0)).xyz;');
  matO.fragmentShader=matO.fragmentShader.replace('uniform sampler2D map;','uniform sampler2D map;uniform vec4 dlP['+DLN+'];uniform vec3 dlC['+DLN+'];varying vec3 vW;')
    .replace('l=max(l,vec3(0.86,0.93,1.0)*amb);','l=max(l,vec3(0.86,0.93,1.0)*amb);for(int i=0;i<'+DLN+';i++){float f=clamp(1.0-distance(vW,dlP[i].xyz)/max(dlP[i].w,0.001),0.0,1.0);l+=dlC[i]*f*f;}');
  matO.needsUpdate=true})();
const dlCand=[],dlTmp=new THREE.Color();
function dlAdd(x,y,z,col,r,k){dlTmp.setHex(col);dlCand.push([x,y,z,r,dlTmp.r*k,dlTmp.g*k,dlTmp.b*k])}
function tickDynLights(){dlCand.length=0;const P4=matO.uniforms.dlP.value,C3=matO.uniforms.dlC.value;
  if(typeof gfxQ==='undefined'||gfxQ>0){
    if(inSub()&&P.eyeWater){const d=new THREE.Vector3();camera.getWorldDirection(d);const c=camera.position;dlAdd(c.x+d.x*5,c.y+d.y*5,c.z+d.z*5,0xfff0c8,13,1.1)}
    const s=inv[slot];if(s&&s.id<NB&&LIGHT[s.id]>0&&!dead)dlAdd(P.p.x,P.p.y+1.3,P.p.z,s.id===MCRYST?0x90d8ff:s.id===ARCANE?0xc090ff:0xffd090,LIGHT[s.id]*.75,.9);
    for(const b of bolts)if(b.g)dlAdd(b.g.position.x,b.g.position.y,b.g.position.z,b.S&&b.S.col||0xffffff,7,1.1);
    for(const o of wispOrbs)if(o.m)dlAdd(o.m.position.x,o.m.position.y,o.m.position.z,0x80c8ff,4.5,.8);
    for(const sp of spirits)dlAdd(sp.g.position.x,sp.g.position.y,sp.g.position.z,sp.col,7,.7);
    furnLights();if(P.ward>0)dlAdd(P.p.x,P.p.y+.5,P.p.z,0x80d0ff,4,.35);
    if(dlCand.length>DLN){const c=camera.position;dlCand.sort((a,b)=>((a[0]-c.x)**2+(a[1]-c.y)**2+(a[2]-c.z)**2)-((b[0]-c.x)**2+(b[1]-c.y)**2+(b[2]-c.z)**2))}}
  for(let i=0;i<DLN;i++){const d=dlCand[i];if(d){P4[i].set(d[0],d[1],d[2],d[3]);C3[i].set(d[4],d[5],d[6])}else{P4[i].set(0,-999,0,0);C3[i].set(0,0,0)}}}
