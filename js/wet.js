'use strict';
/* 雨天濕地：下雨時，露天的地面和方塊會慢慢變暗、偏冷色，朝上的面還會閃著雨滴打出的細小漣漪亮點；雨停後大約一分鐘才完全乾。
   雪地生態系下雪時不會變濕。畫質設為「低」時關閉 */
matO.uniforms.uWet={value:0};
matO.fragmentShader=matO.fragmentShader.replace('uniform float uCloud;','uniform float uCloud;uniform float uWet;')
  .replace('#include <fog_fragment>','if(uWet>0.0&&vB<1.5){float w=uWet*smoothstep(0.55,0.95,vS);if(w>0.0){vec3 nn=normalize(cross(dFdx(vW),dFdy(vW)));gl_FragColor.rgb*=1.0-0.28*w;gl_FragColor.rgb=mix(gl_FragColor.rgb,gl_FragColor.rgb*vec3(0.9,0.95,1.08),w);\n'
   +'if(abs(nn.y)>0.9){vec2 q=mod(vW.xz,512.0)*3.0;vec2 c=floor(q);float h=fract(sin(dot(c,vec2(12.9898,78.233)))*43758.5453);float ph=fract(uT*0.9+h);float r=length(fract(q)-0.5)-ph*0.45;float ring=smoothstep(0.04,0.0,abs(r))*(1.0-ph)*step(0.55,h);gl_FragColor.rgb+=vec3(0.55,0.6,0.7)*ring*w*0.6*day;}}}\n#include <fog_fragment>');
matO.needsUpdate=true;
let wetAmt=0;
function tickWet(dt){const want=(gfxQ===0||snowy||inNether(P.p.x)||inVoid(P.p.x))?0:Math.min(1,rainAmt*1.2);wetAmt+=want>wetAmt?(want-wetAmt)*Math.min(1,dt*.15):-Math.min(wetAmt,dt/60);matO.uniforms.uWet.value=wetAmt}
