'use strict';
/* 施法魔法陣：每次成功施法，視線前方會浮現一個旋轉並漸漸消失的符文法陣，顏色跟著法術走。省電模式關閉 */
let ccT=null;const ccTex=()=>ccT||(ccT=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.translate(128,128);x.strokeStyle='#fff';x.fillStyle='#fff';x.shadowColor='#fff';x.shadowBlur=6;
  x.lineWidth=4;x.beginPath();x.arc(0,0,118,0,7);x.stroke();x.lineWidth=2;x.beginPath();x.arc(0,0,100,0,7);x.stroke();x.beginPath();x.arc(0,0,46,0,7);x.stroke();
  x.lineWidth=2.5;x.beginPath();for(let k=0;k<=6;k++){const a=k*2*Math.PI*2/6-Math.PI/2;k?x.lineTo(Math.cos(a)*100,Math.sin(a)*100):x.moveTo(Math.cos(a)*100,Math.sin(a)*100)}x.stroke();
  x.beginPath();for(let k=0;k<6;k++){const a=k*Math.PI/3+Math.PI/6;x.moveTo(Math.cos(a)*46,Math.sin(a)*46);x.lineTo(Math.cos(a)*100,Math.sin(a)*100)}x.stroke();
  x.font='bold 14px serif';x.textAlign='center';x.textBaseline='middle';const R='ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';for(let k=0;k<24;k++){const a=k/24*Math.PI*2;x.save();x.rotate(a);x.fillText(R[k],0,-109);x.restore()}
  return new THREE.CanvasTexture(c)})());
const ccList=[];
function castCircle(col){if(gfxQ===0)return;let o=ccList.find(c=>c.t<=0);
  if(!o){if(ccList.length>=4)return;const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:ccTex(),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.renderOrder=8;scene.add(m);o={m,t:0};ccList.push(o)}
  const d=new THREE.Vector3();camera.getWorldDirection(d);o.m.position.copy(camera.position).addScaledVector(d,1.6);o.m.position.y-=.12;o.m.quaternion.copy(camera.quaternion);o.m.material.color.setHex(col);o.t=.7;o.m.visible=true}
function tickCastCircle(dt){for(const o of ccList){if(o.t<=0){o.m.visible=false;continue}o.t-=dt;const k=1-o.t/.7;o.m.rotateZ(dt*3);const s=.5+k*.9;o.m.scale.set(s,s,s);o.m.material.opacity=Math.min(1,o.t/.35)*.9}}
addEventListener('load',()=>{const og=masteryGain;masteryGain=function(id,...r){const v=og(id,...r);const S=SPELLS[id];if(S)castCircle(S.col);return v}});
