'use strict';
/* 飛機的彩色煙霧：在空中蹲下就從尾巴噴煙，留在天上一分多鐘，可以寫字畫圖。手上拿染料就噴那個顏色，拿煙火火箭噴彩虹，其他時候是白色。
   煙是一組 InstancedMesh，滿了就從最舊的開始蓋掉；只有正在長大或變小的才重算。兩人同玩時用 k:'sm' 分批送給對方 */
const SKSN=1500,SKSL=80,SKSC=[0xe8463a,0xffd23c,0x3f8ff0,0x4cc46a,0x3a3e4a],SKSW=0xf6f8ff,skq=[];
let sksM=null,sksI=0,sksLast=null,sksT=0,sksHue=0,sksLoop=null,sksOut=[];const sksMt=new THREE.Matrix4(),sksCo=new THREE.Color();
function sksMake(){if(sksM)return sksM;sksM=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),new THREE.MeshLambertMaterial({color:0xffffff,emissive:0x5a5e68,transparent:true,opacity:.86}),SKSN);sksM.frustumCulled=false;sksMt.makeScale(0,0,0);for(let i=0;i<SKSN;i++){sksM.setMatrixAt(i,sksMt);sksM.setColorAt(i,sksCo.setHex(SKSW))}scene.add(sksM);return sksM}
/* 放一團煙 */
function sksPuff(x,y,z,c){const m=sksMake(),i=sksI;sksI=(sksI+1)%SKSN;skq[i]={x:x+(Math.random()-.5)*.3,y:y+(Math.random()-.5)*.3,z:z+(Math.random()-.5)*.3,t:0,r:.95+Math.random()*.4};m.setColorAt(i,sksCo.setHex(c));m.instanceColor.needsUpdate=true}
const sksSize=q=>q.t<2.5?.35+q.t/2.5*.65:q.t>SKSL-9?Math.max(0,(SKSL-q.t)/9):1;
function tickSks(dt){if(!sksM)return;let ch=false,n=0;for(let i=0;i<skq.length;i++){const q=skq[i];if(!q)continue;n++;const a=q.t;q.t+=dt;if(q.t>=SKSL)skq[i]=null;if(a<2.5||q.t>SKSL-9){const s=skq[i]?sksSize(q)*q.r:0;sksMt.makeScale(s,s,s);sksMt.setPosition(q.x,q.y,q.z);sksM.setMatrixAt(i,sksMt);ch=true}}sksM.visible=n>0;if(ch)sksM.instanceMatrix.needsUpdate=true}
function sksClear(){skq.length=0;sksI=0;sksLast=null;sksLoop=null;sksOut=[];if(sksM){sksMt.makeScale(0,0,0);for(let i=0;i<SKSN;i++)sksM.setMatrixAt(i,sksMt);sksM.instanceMatrix.needsUpdate=true;sksM.visible=false}}
function sksColor(){const s=inv[slot];if(s&&s.id>=DYE&&s.id<DYE+5)return SKSC[s.id-DYE];if(s&&s.id===ROCKET){sksHue=(sksHue+.022)%1;return sksCo.setHSL(sksHue,.85,.6).getHex()}return SKSW}
/* 飛機每幀呼叫：每飛一格多噴一團，速度快慢都一樣密 */
function sksPlane(c){const on=P.riding===c&&!dead&&!c.gr&&c.air>.2&&sneaking();if(!on){if(sksLast)sksFlush();sksLast=null;sksLoop=null;return}
  const p=c.pos,h=Math.cos(c.pit),x=p.x+Math.sin(c.yaw)*h*2.4,y=p.y+.7-Math.sin(c.pit)*2.4,z=p.z+Math.cos(c.yaw)*h*2.4;if(!sksLast){sksLast=[x,y,z];sksLoop={x,z,a:c.yaw,s:0,d:0}}
  const L=sksLast,d=Math.hypot(x-L[0],y-L[1],z-L[2]);if(d>12){sksLast=[x,y,z];return}const n=Math.floor(d/1.15);for(let i=1;i<=n;i++){const f=i*1.15/d,q=[L[0]+(x-L[0])*f,L[1]+(y-L[1])*f,L[2]+(z-L[2])*f],k=sksColor();sksPuff(q[0],q[1],q[2],k);if(copLive){sksOut.push(+q[0].toFixed(1),+q[1].toFixed(1),+q[2].toFixed(1),k);if(sksOut.length>=32)sksFlush()}if(i===n)sksLast=q}
  if(n){achieve('sks');const o=sksLoop;o.s+=plnA(c.yaw-o.a);o.a=c.yaw;o.d+=n*1.15;if(Math.abs(o.s)>6&&o.d>40&&Math.hypot(x-o.x,z-o.z)<14){toast('在天空畫了一個圈！',true);snd('levelup');achieve('sksO');sksLoop={x,z,a:c.yaw,s:0,d:0}}else if(Math.abs(o.s)>9)sksLoop={x,z,a:c.yaw,s:0,d:0}}}
function sksFlush(){if(sksOut.length&&copLive)copFast({k:'sm',l:sksOut});sksOut=[]}
function sksGot(m){const l=m.l;if(!Array.isArray(l)||l.length>64||l.length%4||!l.every(Number.isFinite))return;for(let i=0;i<l.length;i+=4)if(Math.abs(l[i])<1e6&&Math.abs(l[i+2])<1e6&&Math.abs(l[i+1])<400)sksPuff(l[i],l[i+1],l[i+2],l[i+3]&0xffffff)}
addEventListener('load',()=>{const t=tickPln;tickPln=function(c,dt){t(c,dt);if(c===P.riding)sksPlane(c)};const f=tickFurn;tickFurn=function(dt){f(dt);if(sksLast&&!inPln()){sksLast=null;sksLoop=null}tickSks(dt)};const nw=newWorld;newWorld=function(...a){sksClear();return nw(...a)}});
