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
// 雲影：在地形著色器裡用兩層移動的雜訊遮掉部分天光，看起來像雲飄過地面
matO.uniforms.uCloud={value:0};
matO.fragmentShader=matO.fragmentShader.replace('uniform sampler2D map;','uniform sampler2D map;uniform float uCloud;uniform float uT;\nfloat cH(vec2 i){return fract(sin(dot(i,vec2(127.1,311.7)))*43758.5453);}\nfloat cN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(cH(i),cH(i+vec2(1.0,0.0)),f.x),mix(cH(i+vec2(0.0,1.0)),cH(i+vec2(1.0,1.0)),f.x),f.y);}')
  .replace('l=max(l,vec3(0.03));','if(uCloud>0.0){vec2 q=mod(vW.xz,4096.0);float c=cN(q/46.0+uT*vec2(0.035,0.02))*0.65+cN(q/17.0+uT*vec2(0.05,0.03))*0.35;l*=1.0-uCloud*vS*smoothstep(0.5,0.68,c);}l=max(l,vec3(0.03));');
// 水下焦散：海平面以下、照得到天光的地形會映出流動的光紋（從水面上往下看也看得到）
matO.uniforms.uCaus={value:0};matO.uniforms.uSea={value:SEA};
matO.fragmentShader=matO.fragmentShader.replace('uniform float uCloud;','uniform float uCloud;uniform float uCaus;uniform float uSea;')
  .replace('l=max(l,vec3(0.03));for(','if(uCaus>0.0&&vW.y<uSea-0.2){vec2 q=mod(vW.xz,1024.0)*1.6;float a=sin(q.x+sin(q.y*0.8+uT*1.3)+uT*0.9),b=sin(q.y*1.2+sin(q.x*0.7-uT*1.1)-uT*0.7);float c=pow(1.0-abs(a*b),8.0);l+=vec3(0.35,0.5,0.55)*c*uCaus*vS*clamp(1.0-(uSea-vW.y)/14.0,0.0,1.0);}l=max(l,vec3(0.03));for(');
matO.needsUpdate=true;
function tickShimmer(dt){shimU.uT.value+=dt;matO.uniforms.uT.value=shimU.uT.value;matO.uniforms.uCloud.value=(gfxQ===0||inNether(P.p.x)||inVoid(P.p.x))?0:.4*daylight*(1-rainAmt*.8);matO.uniforms.uSea.value=inMagic(P.p.x)?MSEA+1:SEA+1;matO.uniforms.uCaus.value=(gfxQ===0||inNether(P.p.x)||inVoid(P.p.x))?0:(.25+.75*daylight)*(1-rainAmt*.5);matO.uniforms.uWind.value=(typeof gfxQ!=='undefined'&&gfxQ===0)?0:1+rainAmt*1.6;shimU.uShine.value=(typeof gfxQ!=='undefined'&&gfxQ===0)||inNether(P.p.x)?0:(.1+.35*daylight)*(1-rainAmt*.6)}
