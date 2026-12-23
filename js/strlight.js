'use strict';
/* 路燈：物品放下去是三節燈柱加一個燈頭（LPOST、LHEAD），天黑自己亮（LHEAD+1）。拆任何一節會整支收回來。
   燈串：拿著燈串點兩個方塊，中間就掛起一條垂下來的燈泡；再點一次端點換亮法，蹲下點端點收回來。
   燈串存在 ST.sgl=[[ax,ay,az,bx,by,bz,亮法]]，兩端是掛的方塊；端點的方塊不見了就掉下來 */
const SGMAX=18,SGMODE=['暖白','彩色','輪流閃','跑馬燈'],SGC=[0xff5040,0xffc030,0x58d850,0x48a0ff,0xe070f0],sglM=new Map();
let sglA=null,sglG=null,sglT=0,sglP=0,sglF=0,sglBG=null,sglBM=null,sglLM=null,sglW=new THREE.Color(),slpT=0;
const sglL=()=>Array.isArray(ST.sgl)?ST.sgl:(ST.sgl=[]),sglK=q=>q.slice(0,6).join(),sglNight=()=>daylight<.42;
/* ---- 路燈 ---- */
const slpIs=b=>b===LPOST||b===LHEAD||b===LHEAD+1;
const slpPost=()=>[[.42,0,.42,.58,1,.58,410]],slpHead=(m,on)=>kyRot([[.42,0,.42,.58,.82,.58,410],[.44,.72,.44,.56,.82,.9,410],[.3,.62,.6,.7,.72,1,410],[.34,.42,.64,.66,.62,.96,on?411:412],[.4,.36,.7,.6,.42,.9,410]],m&3);
function slpPut(h){const x=h.x+h.n[0],y=h.y+h.n[1],z=h.z+h.n[2];if(y>H-6)return false;if(!SOLID[getBlock(x,y-1,z)]){toast('路燈要立在地上');return true}for(let k=0;k<4;k++){const b=getBlock(x,y+k,z);if(b!==AIR&&!(k===0&&isPlant(b))){toast('上面要有四格高的空間');return true}}if(Math.abs(P.p.x-x-.5)<.45&&Math.abs(P.p.z-z-.5)<.45){toast('往旁邊站一點');return true}
  const dx=P.p.x-x-.5,dz=P.p.z-z-.5,f=Math.abs(dx)>Math.abs(dz)?dx>0?3:1:dz>0?0:2,on=sglNight();batch(()=>{for(let k=0;k<3;k++){plants.delete(MK(x,y+k,z));meta.delete(MK(x,y+k,z));setBlock(x,y+k,z,LPOST)}meta.set(MK(x,y+3,z),f);setBlock(x,y+3,z,LHEAD+(on?1:0))});useSelected(1);snd('place');swing();dirtySave=true;achieve('slp');return true}
/* 收掉同一支剩下的部分 */
function slpClear(x,y,z){batch(()=>{for(const d of[1,-1])for(let k=1;k<4;k++){const q=getBlock(x,y+k*d,z);if(!slpIs(q))break;if(d<0&&q!==LPOST)break;meta.delete(MK(x,y+k*d,z));setBlock(x,y+k*d,z,AIR);if(d>0&&q!==LPOST)break}})}
function slpTick(){if(copGuest())return;const on=sglNight()||weather>0&&daylight<.6;let n=0;const L=[];for(const[x,y,z]of rcL[on?LHEAD:LHEAD+1]){if(getBlock(x,y,z)!==(on?LHEAD:LHEAD+1))continue;L.push([x,y,z]);if(++n>=10)break}if(L.length)batchLate(()=>{for(const[x,y,z]of L){const k=MK(x,y,z),m=meta.get(k);setBlock(x,y,z,on?LHEAD+1:LHEAD);if(m!=null)meta.set(k,m)}})}
/* ---- 燈串 ---- */
function sglCurve(q){const a=new THREE.Vector3(q[0]+.5,q[1]+.5,q[2]+.5),b=new THREE.Vector3(q[3]+.5,q[4]+.5,q[5]+.5),d=b.clone().sub(a),l=d.length()||1;d.y=0;const h=d.length();if(h>.01){d.multiplyScalar(.52/h);a.add(d);b.sub(d)}const s=.25+l*.09,n=Math.max(8,Math.round(l*2.2)),L=[];for(let i=0;i<=n;i++){const t=i/n,p=a.clone().lerp(b,t);p.y-=s*4*t*(1-t);L.push(p)}return L}
function sglMake(q){if(!sglBG){sglBG=new THREE.OctahedronGeometry(.085,1);sglBM=new THREE.MeshBasicMaterial({color:0xffffff});sglLM=new THREE.LineBasicMaterial({color:0x2a3a2c})}const L=sglCurve(q),G=new THREE.Group(),g=new THREE.BufferGeometry().setFromPoints(L);G.add(new THREE.Line(g,sglLM));const B=L.slice(1,-1),m=new THREE.InstancedMesh(sglBG,sglBM,B.length),M=new THREE.Matrix4();B.forEach((p,i)=>{M.setPosition(p.x,p.y-.1,p.z);m.setMatrixAt(i,M);m.setColorAt(i,sglW)});m.frustumCulled=false;G.add(m);scene.add(G);const o={G,g,m,n:B.length,q,L};sglPaint(o,0);return o}
function sglFree(o){scene.remove(o.G);o.g.dispose();o.m.dispose()}
/* 燈泡的顏色；白天是暗暗的玻璃 */
function sglPaint(o,t){const nt=sglNight(),md=o.q[6]|0,s=Math.floor(t*(md===3?7:1.6));for(let i=0;i<o.n;i++){let v=1,c=md?SGC[i%5]:0xffd890;if(md===2)v=(i+s)%2?1:.16;else if(md===3){const k=((i-s)%6+6)%6;v=k===0?1:k===1?.6:.14}else if(!md)v=.86+.14*Math.sin(t*2+i*1.7);sglW.setHex(c).multiplyScalar(nt?v:.42);o.m.setColorAt(i,sglW)}o.m.instanceColor.needsUpdate=true}
function sglTell(q,md){if(copLive)copSend({k:'sl',a:q.slice(0,6),m:md})}
function sglSet(q,md,tell){const L=sglL(),k=sglK(q),i=L.findIndex(e=>sglK(e)===k);if(md<0){if(i>=0)L.splice(i,1)}else if(i>=0)L[i]=[...q.slice(0,6),md];else if(L.length<120)L.push([...q.slice(0,6),md]);else return false;const o=sglM.get(k);if(o){sglFree(o);sglM.delete(k)}sglP=0;dirtySave=true;if(tell)sglTell(q,md);return true}
function sglGot(m){if(!Array.isArray(m.a)||m.a.length!==6||!m.a.every(Number.isInteger)||!copXYZ(m.a.slice(0,3))||!copXYZ(m.a.slice(3))||!Number.isInteger(m.m)||m.m<-1||m.m>3||Math.hypot(m.a[0]-m.a[3],m.a[1]-m.a[4],m.a[2]-m.a[5])>SGMAX+1)return;sglSet(m.a,m.m,false)}
const sglAt=(x,y,z)=>sglL().filter(q=>q[0]===x&&q[1]===y&&q[2]===z||q[3]===x&&q[4]===y&&q[5]===z);
function sglUse(h){if(!h){if(sglA){sglA=null;toast('不掛了')}else toast('先點一個方塊，再點另一個方塊');return}const p=[h.x,h.y,h.z],on=sglAt(...p);
  if(sneaking()){sglA=null;if(!on.length){toast('這裡沒有掛燈串');return}for(const q of on){sglSet(q,-1,true);const l=survival()?addItem(LSTR,1):0;if(l>0)spawnItem(LSTR,l,P.p.x,P.p.y+1,P.p.z)}refreshHUD();snd('pop');swing();toast('收下 '+on.length+' 條燈串');return}
  if(!sglA){if(on.length){const q=on[0],md=((q[6]|0)+1)%4;for(const e of on)sglSet(e,md,true);snd('click');toast('亮法：'+SGMODE[md]);return}sglA=p;snd('click');swing();toast('再點另一頭，最遠 '+SGMAX+' 格');return}
  const a=sglA;if(a.join()===p.join()){sglA=null;toast('不掛了');return}const d=Math.hypot(a[0]-p[0],a[1]-p[1],a[2]-p[2]);if(d>SGMAX){toast('太遠了，最遠 '+SGMAX+' 格');return}if(d<2){toast('太近了，隔開一點');return}sglA=null;const q=[...a,...p];if(sglL().some(e=>sglK(e)===sglK(q)||sglK([...e.slice(3,6),...e.slice(0,3)])===sglK(q))){toast('這兩點已經有燈串了');return}if(!sglSet(q,1,true)){toast('燈串太多了，先收掉一些');return}useSelected(1);snd('place');swing();buzz(12);achieve('sgl');if(sglL().length>=10)achieve('sgl10')}
function tickSgl(dt){sglF+=dt;if((slpT-=dt)<=0){slpT=1.5;slpTick()}
  if((sglP-=dt)<=0){sglP=1;const see=new Set();for(const q of[...sglL()]){if(!Array.isArray(q)||q.length<6)continue;const mx=(q[0]+q[3])/2,mz=(q[2]+q[5])/2;if(Math.hypot(mx-P.p.x,mz-P.p.z)>70)continue;if(!copGuest()&&ready&&[0,3].some(i=>loadedAt(q[i],q[i+2])&&getBlock(q[i],q[i+1],q[i+2])===AIR)){sglSet(q,-1,true);spawnItem(LSTR,1,mx+.5,Math.min(q[1],q[4]),mz+.5);continue}const k=sglK(q);see.add(k);if(!sglM.has(k))sglM.set(k,sglMake(q))}for(const[k,o]of[...sglM])if(!see.has(k)){sglFree(o);sglM.delete(k)}}
  if((sglT-=dt)<=0){sglT=.1;for(const o of sglM.values())sglPaint(o,sglF)}
  /* 正在拉的那一條 */
  const s=inv[slot];if(sglA&&(!s||s.id!==LSTR||dead))sglA=null;if(sglG){scene.remove(sglG);sglG.geometry.dispose();sglG=null}if(sglA&&!ui){const h=ray(reach()),e=h?[h.x,h.y,h.z]:[P.p.x-Math.sin(P.yaw)*1.2-.5,P.p.y+.8,P.p.z-Math.cos(P.yaw)*1.2-.5];const q=[...sglA,...e];if(Math.hypot(q[0]-q[3],q[1]-q[4],q[2]-q[5])>.8){if(!sglLM)sglLM=new THREE.LineBasicMaterial({color:0x2a3a2c});sglG=new THREE.Line(new THREE.BufferGeometry().setFromPoints(sglCurve(q)),sglLM);sglG.frustumCulled=false;scene.add(sglG)}}}
/* 動態光源一次最多六盞；掛在路燈上的燈串不另外佔名額 */
function sglLights(){if(!sglNight())return;for(const o of sglM.values()){const p=o.L[o.L.length>>1];if(Math.hypot(p.x-P.p.x,p.z-P.p.z)<30&&!slpIs(getBlock(o.q[0],o.q[1],o.q[2]))&&!slpIs(getBlock(o.q[3],o.q[4],o.q[5])))dlAdd(p.x,p.y-.2,p.z,o.q[6]?0xffc0b0:0xffd890,7,.42)}
  for(const[x,y,z]of rcL[LHEAD+1]){const d=Math.hypot(x-P.p.x,z-P.p.z);if(d>34||getBlock(x,y,z)!==LHEAD+1)continue;const f=KYF[(meta.get(MK(x,y,z))|0)&3];dlAdd(x+.5+f[0]*.8,y-1.4,z+.5+f[1]*.8,0xffdc9c,6.5,.8)}}
rcL[LHEAD]=[];rcL[LHEAD+1]=[];
addEventListener('load',()=>{const tf=tickFurn;tickFurn=function(dt){tf(dt);tickSgl(dt)};const fl=furnLights;furnLights=function(){fl();sglLights()};const bb=breakBlock;breakBlock=function(h,...a){const l=slpIs(h.b);const r=bb(h,...a);if(l&&getBlock(h.x,h.y,h.z)===AIR)slpClear(h.x,h.y,h.z);return r};const nw=newWorld;newWorld=function(...a){for(const o of sglM.values())sglFree(o);sglM.clear();sglA=null;return nw(...a)}});
