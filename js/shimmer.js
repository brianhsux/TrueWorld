'use strict';
/* 植物搖曳：十字形的草、花、作物上半部會隨風擺動，下雨時擺得更大。
   水面波光：在半透明方塊材質裡加一段著色器，朝上且偏藍的面（水面、冰面）會隨時間閃爍細碎的反光；白天是陽光、晚上是淡淡的月光。畫質設為「低」時關閉 */
const shimU={uT:{value:0},uShine:{value:0}};
matW.onBeforeCompile=sh=>{sh.uniforms.uT=shimU.uT;sh.uniforms.uShine=shimU.uShine;
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;varying float vUp;')
    .replace('#include <begin_vertex>','#include <begin_vertex>\nvWP=(modelMatrix*vec4(transformed,1.0)).xyz;vUp=objectNormal.y;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uT;uniform float uShine;varying vec3 vWP;varying float vUp;')
    .replace('#include <tonemapping_fragment>','if(uShine>0.0&&vUp>0.9&&diffuseColor.b>diffuseColor.r+0.08){float n=sin(vWP.x*5.3+uT*2.1)*sin(vWP.z*4.7-uT*1.7)*sin((vWP.x-vWP.z)*3.1+uT*1.3);float s=pow(max(0.0,n),5.0)*1.1+0.12*max(0.0,sin(vWP.x*0.8-uT*0.6+sin(vWP.z*0.9+uT*0.5)*1.5));gl_FragColor.rgb+=vec3(1.0,0.97,0.9)*s*uShine;gl_FragColor.a=min(1.0,gl_FragColor.a+s*uShine*0.4);}\n#include <tonemapping_fragment>')};
matW.needsUpdate=true;
function tickShimmer(dt){shimU.uT.value+=dt;matO.uniforms.uT.value=shimU.uT.value;matO.uniforms.uWind.value=(typeof gfxQ!=='undefined'&&gfxQ===0)?0:1+rainAmt*1.6;shimU.uShine.value=(typeof gfxQ!=='undefined'&&gfxQ===0)||inNether(P.p.x)?0:(.1+.35*daylight)*(1-rainAmt*.6)}
